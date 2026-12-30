import { AcGeBox2d, type AcGePoint3dLike } from '@mlightcad/data-model'
import {
  AcTrBaseView,
  AcTrCamera,
  acTrCssRectToWcsBox,
  acTrIntersectCssRects,
  AcTrOverlayViewport,
  AcTrRenderer,
  AcTrViewportView,
  acTrWcsBoxToCssRect
} from '@mlightcad/three-renderer'
import * as THREE from 'three'

import {
  acapMatchesMouseSelection,
  acapResolveMouseNavigation
} from '../app/AcApMouseBindings.js'
import {
  type AcApNavigationQuality,
  AcApSettingManager
} from '../app/AcApSettingManager.js'
import {
  acedIsHandheldDevice,
  acedIsMobileOrPadUi
} from '../editor/global/AcEdUiLayout.js'
import { AcEdViewMode } from '../editor/view/AcEdBaseView.js'
import type { AcApLayoutPaperSheet } from '../util/AcApLayoutPaperSheet.js'
import {
  acapBuildThreeGridGroup,
  acapDisposeThreeGridGroup,
  type AcApGridBounds2d
} from './AcApGridHelper.js'
import type { AcApGridConfig } from './AcApGridSysVars.js'
import { AcTrLayout } from './AcTrLayout.js'
import { AcTrScene } from './AcTrScene.js'

/**
 * Interface for database entity event arguments.
 * Provides context information for entity-related events.
 */
export interface AcDbEntityEventArgs {
  /** The layout view associated with the event */
  view: AcTrLayoutView
}

/**
 * Each layout has its own camera and camera control. This class represents view associated with one layout.
 *
 * A layout view manages the visual representation and interaction for a specific AutoCAD layout.
 * It provides:
 * - Camera and view controls specific to the layout
 * - Viewport management for paper space layouts
 * - View mode switching (selection, pan, etc.)
 * - Rendering coordination with viewports
 *
 * The layout view coordinates between the layout's data (entities, layers) and the visual
 * presentation, handling camera positioning, user interaction modes, and multi-viewport
 * rendering for paper space layouts.
 *
 * @example
 * ```typescript
 * const layoutView = new AcTrLayoutView(renderer, layoutId, 800, 600);
 * layoutView.mode = AcEdViewMode.PAN;
 * layoutView.render(scene);
 * ```
 */
export class AcTrLayoutView extends AcTrBaseView {
  /** The block table record ID associated with this layout */
  private _layoutBtrId: string
  /** The current view mode (selection, pan, etc.) */
  private _mode: AcEdViewMode
  private _freeOrbitEnabled = false
  private _orbitPivotPending = false
  /** Shift/Ctrl/Cmd + pan orbit while sticky free-orbit mode is off. */
  private _transientOrbitGesture = false
  /**
   * Modal 3DORBIT command session: left-drag rotates until
   * {@link endOrbitCommandSession}. Keeps the camera pose on exit.
   */
  private _orbitCommandSession = false
  /** AutoCAD-style dark target sphere shown while orbiting in a session. */
  private _orbitTargetSphere: THREE.Mesh | null = null
  private _orbitTargetSphereVisible = false
  /** Map of viewport views indexed by viewport ID */
  private _viewportViews: Map<string, AcTrViewportView>
  /** Active viewport ID when MSPACE is entered inside a Paper Space layout. */
  private _activeViewportId: string | null = null
  /** Cached Paper Space border highlight scene for the active MSPACE viewport. */
  private _activeViewportOutlineGroup: THREE.Group | null = null
  private _activeViewportOutlineKey = ''
  /** Screen-fixed overlay viewport (snap loupe, etc.). */
  private readonly _overlayViewport: AcTrOverlayViewport
  private static readonly DRAG_LOD_MIN_PX: Record<
    AcApNavigationQuality,
    number
  > = {
    performance: 6,
    balanced: 3,
    quality: 0
  }
  private static readonly MIN_DRAWING_PX = 100
  /** Screen-space radius of the 3DORBIT target sphere (CSS pixels). */
  private static readonly ORBIT_TARGET_SPHERE_PX = 8
  private static readonly _lodDirection = new THREE.Vector3()
  private static readonly _zPlaneNormal = new THREE.Vector3(0, 0, 1)
  private static readonly _clipBoxScratch = new THREE.Box3()
  /** Optional hook invoked when interactive pan/zoom/orbit starts or ends. */
  public onNavigationStateChange?: (navigating: boolean) => void
  private _dragging = false
  private _lodScene: THREE.Scene | undefined
  private _lodHidden: THREE.Object3D[] = []
  private _lodZoom = 0
  private _lodMinPixels = 0
  private _paperSheet: AcApLayoutPaperSheet | undefined
  private _paperColor = 0xffffff
  private _paperSheetGroup: THREE.Group | null = null
  private _paperSheetDirty = true
  private _gridConfig: AcApGridConfig | undefined
  private _gridIsPaperSpace = false
  private _gridBackgroundColor = 0x000000
  private _gridGroup: THREE.Group | null = null
  private _gridCacheKey = ''

  /**
   * Construct one instance of this class.
   *
   * @param renderer - Input renderer for this view
   * @param layoutBtrId - Input the id of the block table record associated the layout
   * @param width - Input width of this view in pixels
   * @param height - Input height of this view in pixels
   */
  constructor(
    renderer: AcTrRenderer,
    layoutBtrId: string,
    width: number,
    height: number
  ) {
    super(renderer, width, height)
    this._layoutBtrId = layoutBtrId
    this._mode = AcEdViewMode.SELECTION
    this._viewportViews = new Map()
    this._overlayViewport = new AcTrOverlayViewport(renderer)
    this._cameraControls.addEventListener('start', this.beginNavigation)
    this._cameraControls.addEventListener('end', this.endNavigation)
  }

  /**
   * Gets the block table record ID associated with this layout.
   *
   * @returns The layout's block table record ID
   */
  get layoutBtrId() {
    return this._layoutBtrId
  }

  /**
   * The view mode of the current layout view.
   * Controls how mouse interactions are interpreted (selection vs pan mode).
   */
  get mode() {
    return this._mode
  }
  set mode(value: AcEdViewMode) {
    this._mode = value
    this.updateCameraControls()
  }

  get freeOrbitEnabled(): boolean {
    return this._freeOrbitEnabled
  }

  /** Whether a modal 3DORBIT command session is active. */
  get orbitCommandSessionActive(): boolean {
    return this._orbitCommandSession
  }

  /**
   * Enables free orbit around an optional selection center. Disabling it
   * restores the XY plane while preserving the current XY center and zoom.
   */
  setFreeOrbitEnabled(enabled: boolean, pivot?: AcGePoint3dLike): void {
    if (this._freeOrbitEnabled === enabled) return
    this.endNavigation()
    if (enabled) {
      this.beginOrbitView()
    } else {
      this.endOrbitView()
    }
    this._freeOrbitEnabled = enabled
    this.updateCameraControls()
    this._orbitPivotPending = enabled && !pivot
    this.applyOrbitPivot(pivot)
  }

  /**
   * Starts a modal AutoCAD-style 3DORBIT session: left-drag rotates around
   * the target with world-Z constrained orbit. Does not toggle sticky
   * free-orbit mode. Call {@link endOrbitCommandSession} on Enter/Esc; the
   * camera pose is preserved.
   *
   * @param pivot - Optional orbit target (selection center).
   */
  beginOrbitCommandSession(pivot?: AcGePoint3dLike): void {
    if (this._orbitCommandSession) return
    this._orbitCommandSession = true
    this.beginOrbitView()
    this.applyOrbitPivot(pivot)
    this.ensureOrbitTargetSphere()
    this.updateCameraControls()
  }

  /**
   * Ends a 3DORBIT command session. Restores sticky or 2D mouse bindings
   * without calling {@link AcTrBaseView.endOrbitView}, so a tilted view stays.
   */
  endOrbitCommandSession(): void {
    if (!this._orbitCommandSession) return
    this._orbitCommandSession = false
    this._orbitTargetSphereVisible = false
    this.detachOrbitTargetSphere()
    this.updateCameraControls()
  }

  private updateCameraControls(): void {
    const controls = this._cameraControls
    if (this._orbitCommandSession) {
      controls.enableRotate = true
      controls.mouseButtons = {
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.PAN
      }
      controls.touches = {
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN
      }
      controls.update()
      return
    }
    controls.enableRotate = this._freeOrbitEnabled
    if (this._mode === AcEdViewMode.SELECTION) {
      controls.mouseButtons = this._freeOrbitEnabled
        ? { MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.ROTATE }
        : { MIDDLE: THREE.MOUSE.PAN }
    } else {
      controls.mouseButtons = this._freeOrbitEnabled
        ? {
            LEFT: THREE.MOUSE.PAN,
            MIDDLE: THREE.MOUSE.PAN,
            RIGHT: THREE.MOUSE.ROTATE
          }
        : { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.PAN }
    }
    this.configureTouchDown()
    controls.update()
  }

  /** Applies current touch settings before a gesture reaches OrbitControls. */
  configureTouchDown(): void {
    // Keep touch pinch 1:1 with finger spread (desktop wheel uses zoomSpeed = 5).
    this._cameraControls.zoomSpeed = 1.0
    this._cameraControls.panSpeed = 0.85
    this._cameraControls.rotateSpeed = 0.75
    if (this._orbitCommandSession) {
      this._cameraControls.touches = {
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN
      }
      return
    }
    if (!this._freeOrbitEnabled) {
      this._cameraControls.touches = {
        ONE: THREE.TOUCH.PAN,
        TWO: THREE.TOUCH.DOLLY_PAN
      }
      return
    }
    const navigation = AcApSettingManager.instance.get('touchNavigation3d')
    this._cameraControls.touches = {
      ONE:
        navigation.oneFinger === 'pan' ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE,
      TWO:
        navigation.twoFinger === 'dolly-rotate'
          ? THREE.TOUCH.DOLLY_ROTATE
          : THREE.TOUCH.DOLLY_PAN
    }
  }

  /** Restores snappy mouse-wheel zoom speed after touch interactions. */
  configureWheelZoomSpeed(): void {
    this._cameraControls.zoomSpeed = 5
    this._cameraControls.panSpeed = 1
    this._cameraControls.rotateSpeed = 1
  }

  /**
   * Selects the OrbitControls action before a mouse pointer-down reaches it.
   *
   * When the resolved action is orbit and sticky free-orbit is off, starts a
   * transient AutoCAD-style orbit gesture (beginOrbitView + enableRotate)
   * without enabling sticky mode. Call {@link endTransientOrbitGesture} on
   * pointer-up so rotate is disabled again while keeping the camera pose.
   *
   * @param event - Mouse or pen pointer-down event.
   * @param options - Model-space gate and optional selection orbit pivot.
   */
  configureMouseDown(
    event: MouseEvent,
    options?: { canOrbit?: boolean; pivot?: AcGePoint3dLike }
  ): void {
    const controls = this._cameraControls
    controls.zoomSpeed = 5
    controls.panSpeed = 1
    controls.rotateSpeed = 1
    // 3DORBIT session: left = constrained orbit, middle = pan (AutoCAD).
    if (this._orbitCommandSession) {
      controls.mouseButtons = {}
      if (event.button === 0) {
        controls.mouseButtons.LEFT = THREE.MOUSE.ROTATE
      } else if (event.button === 1) {
        controls.mouseButtons.MIDDLE = THREE.MOUSE.PAN
      }
      return
    }

    const canOrbit = options?.canOrbit !== false
    const mode = this._freeOrbitEnabled ? '3d' : '2d'
    const bindings = AcApSettingManager.instance.get('mouseBindings')
    let action = acapResolveMouseNavigation(bindings, mode, event)
    if (
      !action &&
      this._mode === AcEdViewMode.PAN &&
      acapMatchesMouseSelection(bindings, mode, event)
    ) {
      const swapped = event.ctrlKey || event.metaKey || event.shiftKey
      action = swapped ? 'orbit' : 'pan'
    }

    // Paper / non–model-space layouts cannot orbit; keep pan so Shift+pan
    // does not become a dead gesture.
    if (action === 'orbit' && !canOrbit) {
      action = 'pan'
    }

    controls.mouseButtons = {}
    if (!action) return

    if (action === 'orbit' && !this._freeOrbitEnabled) {
      this.beginTransientOrbit(options?.pivot)
    }

    const swapped = event.ctrlKey || event.metaKey || event.shiftKey
    const controlAction =
      action === 'zoom'
        ? THREE.MOUSE.DOLLY
        : (action === 'pan') !== swapped
          ? THREE.MOUSE.PAN
          : THREE.MOUSE.ROTATE
    switch (event.button) {
      case 0:
        controls.mouseButtons.LEFT = controlAction
        break
      case 1:
        controls.mouseButtons.MIDDLE = controlAction
        break
      case 2:
        controls.mouseButtons.RIGHT = controlAction
        break
    }
  }

  /**
   * Ends a transient Shift+pan orbit gesture. Keeps the camera orientation and
   * does not toggle sticky free-orbit mode.
   */
  endTransientOrbitGesture = (): void => {
    if (!this._transientOrbitGesture) return
    this._transientOrbitGesture = false
    if (typeof window !== 'undefined') {
      window.removeEventListener(
        'pointerup',
        this.endTransientOrbitGesture,
        true
      )
      window.removeEventListener(
        'pointercancel',
        this.endTransientOrbitGesture,
        true
      )
    }
    if (this._freeOrbitEnabled || this._orbitCommandSession) return
    this.updateCameraControls()
  }

  private beginTransientOrbit(pivot?: AcGePoint3dLike): void {
    this.beginOrbitView()
    this._cameraControls.enableRotate = true
    if (!this._transientOrbitGesture) {
      this._transientOrbitGesture = true
      // Release may happen outside the canvas; OrbitControls listens on
      // document, so mirror that with capture listeners on window.
      if (typeof window !== 'undefined') {
        window.addEventListener(
          'pointerup',
          this.endTransientOrbitGesture,
          true
        )
        window.addEventListener(
          'pointercancel',
          this.endTransientOrbitGesture,
          true
        )
      }
    }
    this.applyOrbitPivot(pivot)
  }

  private applyOrbitPivot(pivot?: AcGePoint3dLike): void {
    if (!pivot) return
    const target = this.orbitTarget
    const shift = new THREE.Vector3(pivot.x, pivot.y, pivot.z ?? 0).sub(target)
    target.add(shift)
    this.internalCamera.position.add(shift)
    this._cameraControls.update()
  }

  private ensureOrbitTargetSphere(): void {
    if (this._orbitTargetSphere) return
    const geometry = new THREE.SphereGeometry(1, 16, 12)
    const material = new THREE.MeshBasicMaterial({
      color: 0x222222,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      opacity: 0.92
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.name = 'ml-orbit-target'
    mesh.renderOrder = 999
    mesh.visible = false
    mesh.frustumCulled = false
    this._orbitTargetSphere = mesh
  }

  private detachOrbitTargetSphere(): void {
    const sphere = this._orbitTargetSphere
    if (!sphere) return
    sphere.visible = false
    sphere.parent?.remove(sphere)
  }

  /**
   * Parents / scales the 3DORBIT target sphere at {@link orbitTarget} while a
   * drag is active during a command session.
   */
  private syncOrbitTargetSphere(scene: AcTrScene): void {
    const sphere = this._orbitTargetSphere
    if (!sphere || !this._orbitCommandSession) return
    if (!sphere.parent) {
      scene.internalScene.add(sphere)
    }
    if (!this._orbitTargetSphereVisible) {
      sphere.visible = false
      return
    }
    const target = this.orbitTarget
    sphere.position.copy(target)
    const camera = this._camera.internalCamera
    const worldPerPixel =
      (camera.top - camera.bottom) / camera.zoom / Math.max(this._height, 1)
    const radius =
      AcTrLayoutView.ORBIT_TARGET_SPHERE_PX * Math.max(worldPerPixel, 1e-9)
    sphere.scale.setScalar(radius)
    sphere.visible = true
  }

  /**
   * The number of viewports in this layout view.
   * Paper space layouts can contain multiple viewports showing different views of model space.
   */
  get viewportCount() {
    return this._viewportViews.size
  }

  /**
   * All viewport views in this layout. Exposed so the editor's pick pipeline
   * can iterate viewports to implement paper-space → model-space
   * drill-through selection without having to know how this view stores its
   * viewports internally.
   *
   * Returns an iterable over `AcTrViewportView` instances (the value side
   * of the underlying `Map`); the order is insertion order, which matches
   * the order viewports were emitted by the converter. Callers that need a
   * specific viewport should resolve it via `viewportView.viewport.id`.
   */
  get viewportViews(): Iterable<AcTrViewportView> {
    return this._viewportViews.values()
  }

  /**
   * Screen-fixed overlay viewport drawn after the layout and paper viewports.
   *
   * @returns The overlay used for the snap loupe and similar HUD viewports.
   */
  get overlayViewport(): AcTrOverlayViewport {
    return this._overlayViewport
  }

  /**
   * The internal THREE camera used by this layout view.
   */
  get internalCamera() {
    return this._camera.internalCamera
  }

  /**
   * Paper-space bounding box enclosing all viewport borders in this layout.
   * Returns undefined when the layout has no viewports.
   */
  get viewportsBoundingBox(): AcGeBox2d | undefined {
    if (this._viewportViews.size === 0) return undefined
    const box = new AcGeBox2d()
    this._viewportViews.forEach(vp => {
      const vpBox = vp.viewport.box
      box.expandByPoint(vpBox.min)
      box.expandByPoint(vpBox.max)
    })
    return box.isEmpty() ? undefined : box
  }

  /**
   * Add one viewport view instance to this layout view.
   * Viewports are used in paper space layouts to show different views of the model.
   *
   * @param viewportView - Input one viewport instance to add
   */
  addViewport(viewportView: AcTrViewportView) {
    this._viewportViews.set(viewportView.viewport.id, viewportView)
  }

  /**
   * Active viewport ID when MSPACE is entered inside a Paper Space layout.
   */
  get activeViewportId(): string | null {
    return this._activeViewportId
  }

  set activeViewportId(id: string | null) {
    const next = id && this._viewportViews.has(id) ? id : null
    if (this._activeViewportId === next) return
    this._activeViewportId = next
    if (!next) {
      this.disposeActiveViewportOutline()
    }
  }

  /**
   * Active {@link AcTrViewportView} when MSPACE is entered on this layout.
   */
  get activeViewportView(): AcTrViewportView | undefined {
    return this._activeViewportId
      ? this._viewportViews.get(this._activeViewportId)
      : undefined
  }

  /**
   * Enables or disables outer Paper Space OrbitControls (disabled when navigating
   * an unlocked MSPACE viewport so only the viewport's model camera moves).
   */
  setOuterNavigationEnabled(enabled: boolean): void {
    this._cameraControls.enabled = enabled
  }

  /**
   * Remove the specified viewport view by its id from this layout view.
   *
   * @param id - Input the id of one viewport instance to remove
   */
  removeViewport(id: string) {
    if (this._activeViewportId === id) {
      this._activeViewportId = null
      this.disposeActiveViewportOutline()
    }
    this._viewportViews.delete(id)
  }

  /**
   * Resize this layout view.
   * Updates the view dimensions and notifies all viewports of the size change.
   *
   * @param width - Input new width of the layout view in pixels
   * @param height - Input new height of the layout view in pixels
   */
  resize(width: number, height: number) {
    this._height = height
    this._width = width
    this._frustum = height / 2
    this.updateCameraFrustum()
    this._viewportViews.forEach(viewportView => {
      viewportView.update()
    })
  }

  /**
   * Renders the scene in this layout view.
   * Performs the main rendering pass and then renders any viewports if present.
   *
   * @param scene - The scene containing the layout data to render
   */
  render(scene: AcTrScene) {
    this.fitDepthToScene(scene)
    this.syncOrbitTargetSphere(scene)
    const quality = AcApSettingManager.instance.get('navigationQuality')
    const configuredMinPixels = AcTrLayoutView.DRAG_LOD_MIN_PX[quality]
    if (configuredMinPixels === undefined) {
      throw new Error(`Invalid navigation quality: ${quality}`)
    }
    const useTabletBalancedFallback =
      (acedIsMobileOrPadUi() || acedIsHandheldDevice()) &&
      quality === 'quality'
    const minPixels = useTabletBalancedFallback
      ? AcTrLayoutView.DRAG_LOD_MIN_PX.balanced
      : configuredMinPixels
    if (this._dragging && minPixels > 0) {
      this.simplifyForNavigation(scene, minPixels)
    } else if (this._lodScene) {
      this.restoreAfterNavigation()
    }
    const needsRedraw = this.renderPaperAndViewports(scene)
    this.drawOverlay(scene)
    return needsRedraw
  }

  /**
   * Configures the Paper Space sheet and printable margin overlay drawn behind
   * layout entities. Pass `undefined` for Model Space or non-paper views.
   */
  setPaperSheet(
    sheet: AcApLayoutPaperSheet | undefined,
    paperColor?: number
  ): void {
    this._paperSheet = sheet
    if (paperColor != null) {
      this._paperColor = paperColor
    }
    this._paperSheetDirty = true
    if (!sheet) {
      this.disposePaperSheetVisuals()
    }
  }

  /**
   * Updates the paper surface fill color (derived from `PAPERBKCOLOR`) without
   * altering the physical sheet dimensions.
   */
  setPaperColor(paperColor: number): void {
    if (this._paperColor === paperColor) return
    this._paperColor = paperColor
    this._paperSheetDirty = true
  }

  private disposePaperSheetVisuals(): void {
    if (!this._paperSheetGroup) return
    this._paperSheetGroup.traverse(obj => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
        obj.geometry?.dispose()
        if (Array.isArray(obj.material)) {
          obj.material.forEach(mat => mat.dispose())
        } else {
          obj.material?.dispose()
        }
      }
    })
    this._paperSheetGroup = null
  }

  /**
   * Configures drawing grid rendering for this layout view.
   */
  setGridConfig(
    config: AcApGridConfig | undefined,
    isPaperSpace: boolean,
    backgroundColor?: number
  ): void {
    this._gridConfig = config ? { ...config } : undefined
    this._gridIsPaperSpace = isPaperSpace
    if (backgroundColor != null) {
      this._gridBackgroundColor = backgroundColor
    }
    this._gridCacheKey = ''
    if (
      !this._gridConfig?.enabled ||
      (isPaperSpace && !this._gridConfig.showInPaperSpace)
    ) {
      this.disposeGridVisuals()
    }
  }

  /**
   * Updates the background contrast reference for automatic grid coloring.
   */
  setGridBackgroundColor(backgroundColor: number): void {
    if (this._gridBackgroundColor === backgroundColor) return
    this._gridBackgroundColor = backgroundColor
    this._gridCacheKey = ''
  }

  private disposeGridVisuals(): void {
    if (!this._gridGroup) return
    acapDisposeThreeGridGroup(this._gridGroup)
    this._gridGroup = null
    this._gridCacheKey = ''
  }

  private resolveGridBounds(): AcApGridBounds2d | null {
    const w = this._width
    const h = this._height
    if (!(w > 0) || !(h > 0) || !this._camera) return null

    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity

    const corners = [
      { x: 0, y: 0 },
      { x: w, y: 0 },
      { x: w, y: h },
      { x: 0, y: h }
    ]

    if (this.isPlanView()) {
      for (const corner of corners) {
        const pt = this.screenToWorld(corner)
        if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) continue
        minX = Math.min(minX, pt.x)
        minY = Math.min(minY, pt.y)
        maxX = Math.max(maxX, pt.x)
        maxY = Math.max(maxY, pt.y)
      }
    } else {
      const cam = this._camera.internalCamera
      const zoom = Math.max(cam.zoom || 1, 1e-9)
      const frustumW = Math.abs(cam.right - cam.left) / zoom
      const frustumH = Math.abs(cam.top - cam.bottom) / zoom
      const maxHalf = Math.max(frustumW, frustumH, 1) * 3
      const target = this._cameraControls.target
      const origin = { x: 0, y: 0, z: 0 }
      for (const corner of corners) {
        const pt = this.screenToPlane(
          corner,
          origin,
          AcTrLayoutView._zPlaneNormal
        )
        if (
          !pt ||
          !Number.isFinite(pt.x) ||
          !Number.isFinite(pt.y) ||
          Math.abs(pt.x - target.x) > maxHalf ||
          Math.abs(pt.y - target.y) > maxHalf
        ) {
          continue
        }
        minX = Math.min(minX, pt.x)
        minY = Math.min(minY, pt.y)
        maxX = Math.max(maxX, pt.x)
        maxY = Math.max(maxY, pt.y)
      }
      if (!Number.isFinite(minX)) {
        const fallbackHalf = Math.max(frustumW, frustumH, 1)
        minX = target.x - fallbackHalf
        maxX = target.x + fallbackHalf
        minY = target.y - fallbackHalf
        maxY = target.y + fallbackHalf
      }
    }

    if (
      !Number.isFinite(minX) ||
      !Number.isFinite(minY) ||
      !Number.isFinite(maxX) ||
      !Number.isFinite(maxY)
    ) {
      return null
    }

    if (this._gridIsPaperSpace && this._paperSheet) {
      const { sheetBox } = this._paperSheet
      minX = Math.max(minX, sheetBox.min.x)
      minY = Math.max(minY, sheetBox.min.y)
      maxX = Math.min(maxX, sheetBox.max.x)
      maxY = Math.min(maxY, sheetBox.max.y)
      if (maxX - minX <= 1e-6 || maxY - minY <= 1e-6) {
        return null
      }
    }

    return { minX, minY, maxX, maxY }
  }

  private syncGridVisuals(): THREE.Group | null {
    const cfg = this._gridConfig
    if (!cfg?.enabled) return null
    if (this._gridIsPaperSpace && !cfg.showInPaperSpace) return null

    const bounds = this.resolveGridBounds()
    if (!bounds) return null

    const effectiveBg =
      this._gridIsPaperSpace && this._paperSheet
        ? this._paperColor
        : this._gridBackgroundColor
    const showOriginAxes = !this._gridIsPaperSpace
    const cacheKey = [
      bounds.minX.toPrecision(6),
      bounds.minY.toPrecision(6),
      bounds.maxX.toPrecision(6),
      bounds.maxY.toPrecision(6),
      this._width,
      this._height,
      cfg.spacingX,
      cfg.spacingY,
      cfg.majorInterval,
      cfg.style,
      cfg.color ?? 'auto',
      effectiveBg,
      showOriginAxes ? 1 : 0
    ].join('|')

    if (this._gridCacheKey === cacheKey && this._gridGroup) {
      return this._gridGroup
    }

    this.disposeGridVisuals()
    const nextGroup = acapBuildThreeGridGroup({
      bounds,
      viewportWidthPx: this._width,
      viewportHeightPx: this._height,
      spacingX: cfg.spacingX,
      spacingY: cfg.spacingY,
      majorInterval: cfg.majorInterval,
      style: cfg.style,
      backgroundColor: effectiveBg,
      customColor: cfg.color,
      showOriginAxes
    })
    this._gridCacheKey = cacheKey
    this._gridGroup = nextGroup
    return nextGroup
  }

  private resolvePaperDeskColor(): number {
    const color = new THREE.Color(this._paperColor)
    const luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b
    return luminance > 0.5 ? 0x8c8c8c : 0x1e2024
  }

  private syncPaperSheetVisuals(): THREE.Group | null {
    const sheet = this._paperSheet
    if (!sheet) return null
    if (!this._paperSheetDirty && this._paperSheetGroup) {
      return this._paperSheetGroup
    }

    this.disposePaperSheetVisuals()
    this._paperSheetDirty = false

    const { sheetBox, printableBox } = sheet
    const sheetW = Math.max(sheetBox.max.x - sheetBox.min.x, 1e-6)
    const sheetH = Math.max(sheetBox.max.y - sheetBox.min.y, 1e-6)
    const minDim = Math.min(sheetW, sheetH)
    const cx = (sheetBox.min.x + sheetBox.max.x) / 2
    const cy = (sheetBox.min.y + sheetBox.max.y) / 2

    const color = new THREE.Color(this._paperColor)
    const isLightPaper =
      0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b > 0.5
    const shadowColor = isLightPaper ? 0x4f4f4f : 0x050507
    const borderColor = isLightPaper ? 0x2f2f2f : 0x828995
    const marginColor = isLightPaper ? 0x64748b : 0x94a3b8

    const group = new THREE.Group()
    group.name = 'LayoutPaperSheetBackdrop'

    const shadowOffset = minDim * 0.015
    const shadowGeo = new THREE.PlaneGeometry(sheetW, sheetH)
    const shadowMat = new THREE.MeshBasicMaterial({
      color: shadowColor,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    })
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat)
    shadowMesh.position.set(cx + shadowOffset, cy - shadowOffset, -2)
    shadowMesh.renderOrder = -30
    group.add(shadowMesh)

    const paperGeo = new THREE.PlaneGeometry(sheetW, sheetH)
    const paperMat = new THREE.MeshBasicMaterial({
      color: this._paperColor,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    })
    const paperMesh = new THREE.Mesh(paperGeo, paperMat)
    paperMesh.position.set(cx, cy, -1)
    paperMesh.renderOrder = -20
    group.add(paperMesh)

    const borderPoints = [
      new THREE.Vector3(sheetBox.min.x, sheetBox.min.y, 0),
      new THREE.Vector3(sheetBox.max.x, sheetBox.min.y, 0),
      new THREE.Vector3(sheetBox.max.x, sheetBox.max.y, 0),
      new THREE.Vector3(sheetBox.min.x, sheetBox.max.y, 0),
      new THREE.Vector3(sheetBox.min.x, sheetBox.min.y, 0)
    ]
    const borderGeo = new THREE.BufferGeometry().setFromPoints(borderPoints)
    const borderMat = new THREE.LineBasicMaterial({
      color: borderColor,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    })
    const borderLine = new THREE.Line(borderGeo, borderMat)
    borderLine.renderOrder = -10
    group.add(borderLine)

    const printW = printableBox.max.x - printableBox.min.x
    const printH = printableBox.max.y - printableBox.min.y
    if (printW > 1e-6 && printH > 1e-6) {
      const marginPoints = [
        new THREE.Vector3(printableBox.min.x, printableBox.min.y, 0),
        new THREE.Vector3(printableBox.max.x, printableBox.min.y, 0),
        new THREE.Vector3(printableBox.max.x, printableBox.max.y, 0),
        new THREE.Vector3(printableBox.min.x, printableBox.max.y, 0),
        new THREE.Vector3(printableBox.min.x, printableBox.min.y, 0)
      ]
      const marginGeo = new THREE.BufferGeometry().setFromPoints(marginPoints)
      const marginMat = new THREE.LineDashedMaterial({
        color: marginColor,
        dashSize: minDim * 0.016,
        gapSize: minDim * 0.01,
        depthTest: false,
        depthWrite: false,
        toneMapped: false
      })
      const marginLine = new THREE.Line(marginGeo, marginMat)
      marginLine.computeLineDistances()
      marginLine.renderOrder = -5
      group.add(marginLine)
    }

    this._paperSheetGroup = group
    return group
  }

  /**
   * Offscreen export pass: paper-space content plus paper viewports.
   *
   * Matches the interactive paper pass without navigation LOD or HUD
   * overlays. Raster export must use this instead of
   * {@link AcTrBaseView.renderObject}, which only draws the active layout
   * object and leaves model space (shown through viewports) blank.
   *
   * Depth fit still runs so elevated model geometry is not clipped, but the
   * pending free-orbit pivot is left untouched — export must not consume it
   * or shift {@link AcTrBaseView.orbitTarget} while the convertor only
   * restores the orthographic frustum.
   *
   * @param scene - Scene with the active paper layout and model-space layout
   */
  renderForExport(scene: AcTrScene) {
    const pendingOrbitPivot = this._orbitPivotPending
    this._orbitPivotPending = false
    try {
      this.fitDepthToScene(scene)
    } finally {
      this._orbitPivotPending = pendingOrbitPivot
    }
    if (this._lodScene) {
      this.restoreAfterNavigation()
    }
    this.renderPaperAndViewports(scene, false)
  }

  /**
   * Clears, draws the active layout, then scissor-renders model space through
   * each paper-space viewport.
   */
  private renderPaperAndViewports(scene: AcTrScene, drawPaperBackdrop = true) {
    const backdrop = drawPaperBackdrop ? this.syncPaperSheetVisuals() : null
    const gridGroup = drawPaperBackdrop ? this.syncGridVisuals() : null
    if (!backdrop && !gridGroup) {
      this._renderer.clear()
      return this.renderSceneAndViewports(scene)
    }

    const prevAutoClear = this._renderer.autoClear
    const prevClearColor =
      backdrop && typeof this._renderer.getClearColor === 'function'
        ? this._renderer.getClearColor()
        : undefined
    try {
      if (backdrop) {
        this._renderer.setClearColor?.(this.resolvePaperDeskColor())
      }
      this._renderer.clear()
      this._renderer.autoClear = false
      if (backdrop) {
        this._renderer.render(backdrop, this._camera)
      }
      if (gridGroup) {
        this._renderer.render(gridGroup, this._camera)
      }
      return this.renderSceneAndViewports(scene)
    } finally {
      this._renderer.autoClear = prevAutoClear
      if (prevClearColor !== undefined) {
        this._renderer.setClearColor?.(prevClearColor)
      }
    }
  }

  private disposeActiveViewportOutline(): void {
    if (!this._activeViewportOutlineGroup) return
    this._activeViewportOutlineGroup.traverse(obj => {
      if (obj instanceof THREE.Line || obj instanceof THREE.Mesh) {
        obj.geometry?.dispose()
        if (Array.isArray(obj.material)) {
          obj.material.forEach(mat => mat.dispose())
        } else {
          obj.material?.dispose()
        }
      }
    })
    this._activeViewportOutlineGroup = null
    this._activeViewportOutlineKey = ''
  }

  private syncActiveViewportOutline(): THREE.Group | null {
    const vpView = this.activeViewportView
    if (!vpView) {
      this.disposeActiveViewportOutline()
      return null
    }
    const box = vpView.viewport.box
    const zoom = Math.max(this._camera.internalCamera.zoom || 1, 1e-6)
    const worldPerPx =
      (this._camera.top - this._camera.bottom) /
      zoom /
      Math.max(this._height, 1)
    const inset = worldPerPx * 2.5
    const key = [
      box.min.x.toPrecision(8),
      box.min.y.toPrecision(8),
      box.max.x.toPrecision(8),
      box.max.y.toPrecision(8),
      inset.toPrecision(4)
    ].join('|')
    if (this._activeViewportOutlineGroup && this._activeViewportOutlineKey === key) {
      return this._activeViewportOutlineGroup
    }
    this.disposeActiveViewportOutline()
    const group = new THREE.Group()
    const makeRectLoop = (
      minX: number,
      minY: number,
      maxX: number,
      maxY: number,
      color: number,
      opacity: number
    ) => {
      const pts = [
        new THREE.Vector3(minX, minY, 0),
        new THREE.Vector3(maxX, minY, 0),
        new THREE.Vector3(maxX, maxY, 0),
        new THREE.Vector3(minX, maxY, 0)
      ]
      const geom = new THREE.BufferGeometry().setFromPoints(pts)
      const mat = new THREE.LineBasicMaterial({
        color,
        transparent: opacity < 1,
        opacity,
        depthTest: false
      })
      return new THREE.LineLoop(geom, mat)
    }
    group.add(makeRectLoop(box.min.x, box.min.y, box.max.x, box.max.y, 0x38bdf8, 1))
    if (
      box.max.x - box.min.x > inset * 4 &&
      box.max.y - box.min.y > inset * 4
    ) {
      group.add(
        makeRectLoop(
          box.min.x + inset,
          box.min.y + inset,
          box.max.x - inset,
          box.max.y - inset,
          0x7dd3fc,
          0.9
        )
      )
    }
    this._activeViewportOutlineGroup = group
    this._activeViewportOutlineKey = key
    return group
  }

  private renderSceneAndViewports(scene: AcTrScene) {
    const modelSpaceLayout = scene.modelSpaceLayout
    const hasLiveViewports = (this._viewportViews?.size ?? 0) > 0
    const activeVpView = this.activeViewportView
    const transientGroup = activeVpView
      ? scene.internalScene.getObjectByName('Transient_Object_Group')
      : undefined
    const outlineGroup = this.syncActiveViewportOutline()
    const prevAutoClear = this._renderer.autoClear
    if (hasLiveViewports || outlineGroup) {
      this._renderer.autoClear = false
    }
    try {
      if (modelSpaceLayout) {
        this.drawViewports(modelSpaceLayout, transientGroup)
        if (hasLiveViewports) {
          this._renderer.clearDepth?.()
        }
      }
      if (transientGroup) {
        const prevVisible = transientGroup.visible
        transientGroup.visible = false
        try {
          const result = this._renderer.render(scene.internalScene, this._camera)
          if (outlineGroup) {
            this._renderer.render(outlineGroup, this._camera)
          }
          return result
        } finally {
          transientGroup.visible = prevVisible
        }
      }
      const result = this._renderer.render(scene.internalScene, this._camera)
      if (outlineGroup) {
        this._renderer.render(outlineGroup, this._camera)
      }
      return result
    } finally {
      this._renderer.autoClear = prevAutoClear
    }
  }

  /** Marks a ViewCube-driven camera gesture as active. */
  beginNavigation = () => {
    this._dragging = true
    this.onNavigationStateChange?.(true)
    if (this._orbitCommandSession) {
      this._orbitTargetSphereVisible = true
    }
  }

  /** Restores full scene detail after a camera gesture ends. */
  endNavigation = () => {
    this.endTransientOrbitGesture()
    if (this._orbitCommandSession) {
      this._orbitTargetSphereVisible = false
    }
    if (!this._dragging && !this._lodScene) return
    this._dragging = false
    this.onNavigationStateChange?.(false)
    this.restoreAfterNavigation()
    this.events.viewChanged.dispatch({ view: this })
  }

  private simplifyForNavigation(scene: AcTrScene, minPixels: number): void {
    const root = scene.internalScene
    const camera = this._camera.internalCamera
    if (
      this._lodScene === root &&
      this._lodZoom === camera.zoom &&
      this._lodMinPixels === minPixels
    ) {
      return
    }
    this.restoreAfterNavigation()

    root.updateMatrixWorld(true)
    root.matrixWorldAutoUpdate = false
    this._lodScene = root
    this._lodZoom = camera.zoom
    this._lodMinPixels = minPixels

    const worldPerPixel =
      (camera.top - camera.bottom) / camera.zoom / Math.max(this._height, 1)
    const box = scene.activeLayout?.box
    const drawingPixels = box?.isEmpty()
      ? 0
      : (box?.getSize(AcTrLayoutView._lodDirection).length() ?? 0) /
        worldPerPixel
    const minDiameter =
      drawingPixels < AcTrLayoutView.MIN_DRAWING_PX
        ? 0
        : minPixels * worldPerPixel
    root.traverse(object => {
      if (!object.visible || !(object as THREE.Mesh).geometry) return
      const drawable = object as THREE.Mesh & {
        isLine?: boolean
        isInstancedMesh?: boolean
        instanceMatrix?: THREE.InstancedBufferAttribute
        count?: number
      }
      if (!(drawable.isMesh || drawable.isLine)) return
      const geometry = drawable.geometry
      if (!geometry.attributes.position) return
      if (!geometry.boundingSphere) geometry.computeBoundingSphere()
      const sphere = geometry.boundingSphere
      if (!sphere || !Number.isFinite(sphere.radius)) return

      let scale = drawable.matrixWorld.getMaxScaleOnAxis()
      if (drawable.isInstancedMesh && drawable.instanceMatrix) {
        scale *= AcTrLayoutView.maxInstanceScale(
          drawable.instanceMatrix.array,
          drawable.count ?? 0
        )
      }
      if (sphere.radius * 2 * scale < minDiameter) {
        drawable.visible = false
        this._lodHidden.push(drawable)
      }
    })
  }

  private static maxInstanceScale(
    matrices: ArrayLike<number>,
    count: number
  ): number {
    let max = 0
    for (let i = 0; i < count; i++) {
      const offset = i * 16
      const x = Math.hypot(
        matrices[offset],
        matrices[offset + 1],
        matrices[offset + 2]
      )
      const y = Math.hypot(
        matrices[offset + 4],
        matrices[offset + 5],
        matrices[offset + 6]
      )
      const z = Math.hypot(
        matrices[offset + 8],
        matrices[offset + 9],
        matrices[offset + 10]
      )
      max = Math.max(max, x, y, z)
    }
    return max
  }

  private restoreAfterNavigation(): void {
    for (const object of this._lodHidden) object.visible = true
    this._lodHidden.length = 0
    if (this._lodScene) this._lodScene.matrixWorldAutoUpdate = true
    this._lodScene = undefined
  }

  /**
   * Fits every camera used by this view (main, paper-space viewports, snap
   * loupe) to the scene AABB so elevated geometry and tilted ViewCube views
   * of large flat drawings are not clipped by the near/far planes.
   */
  private fitDepthToScene(scene: AcTrScene) {
    const clipBox = AcTrLayoutView._clipBoxScratch.makeEmpty()
    let minZ = Infinity
    let maxZ = -Infinity
    for (const layout of [scene.activeLayout, scene.modelSpaceLayout]) {
      if (!layout) continue
      const box = layout.box
      if (box && !box.isEmpty()) {
        clipBox.union(box)
      }
      const range = layout.depthRange
      if (!range || range.isEmpty) continue
      minZ = Math.min(minZ, range.min)
      maxZ = Math.max(maxZ, range.max)
    }
    if (Number.isFinite(minZ) && Number.isFinite(maxZ)) {
      if (clipBox.isEmpty()) {
        const half = 500
        clipBox.min.set(-half, -half, minZ)
        clipBox.max.set(half, half, maxZ)
      } else {
        clipBox.min.z = Math.min(clipBox.min.z, minZ)
        clipBox.max.z = Math.max(clipBox.max.z, maxZ)
      }
    }
    if (!clipBox.isEmpty()) {
      if (
        this._orbitPivotPending &&
        AcTrCamera.isUsableDepthZ(clipBox.min.z) &&
        AcTrCamera.isUsableDepthZ(clipBox.max.z)
      ) {
        this._orbitPivotPending = false
        const centerZ = (clipBox.min.z + clipBox.max.z) / 2
        const shiftZ = centerZ - this.orbitTarget.z
        this.orbitTarget.z = centerZ
        this.internalCamera.position.z += shiftZ
        this._cameraControls.update()
      }
      this.fitSceneClipBox(clipBox)
    } else {
      this.fitDepthRange(minZ, maxZ)
    }
    this._viewportViews.forEach(view => view.fitDepthRange(minZ, maxZ))
    this._overlayViewport.fitDepthRange(minZ, maxZ)
  }

  /**
   * Draw viewports into the current rendering context.
   * Handles the complex rendering process for paper space layouts that contain
   * multiple viewports, each with their own view of model space.
   *
   * @param modelSpaceLayout - Model-space layout whose scene graph is drawn in each viewport
   */
  private drawViewports(
    modelSpaceLayout: AcTrLayout,
    activeTransientGroup?: THREE.Object3D
  ) {
    if (this._viewportViews.size > 0) {
      const scene = modelSpaceLayout.internalObject
      // Store autoClear flag value
      const autoClear = this._renderer.autoClear
      this._renderer.autoClear = false

      const oldViewport = new THREE.Vector4()
      this._renderer.getViewport(oldViewport)
      this._renderer.clearDepth()

      const visibility = scene.visible
      scene.visible = true
      const activeVpView = this.activeViewportView
      this._viewportViews.forEach(viewportView => {
        modelSpaceLayout.withViewportFrozenInsertsHidden(
          viewportView.viewport.frozenLayers,
          () => {
            viewportView.render(
              scene,
              viewportView === activeVpView ? activeTransientGroup : undefined
            )
          }
        )
      })
      scene.visible = visibility

      this._renderer.setViewport(
        oldViewport.x,
        oldViewport.y,
        oldViewport.z,
        oldViewport.w
      )

      // Restore autoClear flag vlaue
      this._renderer.autoClear = autoClear
    }
  }

  /**
   * Draws the screen-fixed overlay viewport (magnified snap loupe) on top of
   * the main layout. Nested paper-space viewports that intersect the overlay
   * are scissor-clipped so model content stays visible inside the loupe.
   *
   * @param scene - Scene containing the active layout and model-space layout.
   */
  private drawOverlay(scene: AcTrScene) {
    const overlay = this._overlayViewport
    if (!overlay.visible) return
    overlay.render(scene.internalScene, this._height)
    const modelSpaceLayout = scene.modelSpaceLayout
    if (!modelSpaceLayout || this._viewportViews.size === 0) return
    this.drawOverlayViewports(modelSpaceLayout, overlay)
  }

  /**
   * For each paper-space viewport that intersects the overlay, draws the
   * corresponding model-space content into the overlap with a nested scissor.
   *
   * @param modelSpaceLayout - Model-space layout drawn inside nested viewports.
   * @param overlay - Overlay whose screen rect and view box define the loupe.
   */
  private drawOverlayViewports(
    modelSpaceLayout: AcTrLayout,
    overlay: AcTrOverlayViewport
  ) {
    const modelScene = modelSpaceLayout.internalObject
    const loupe = overlay.screenRect
    const viewBox = overlay.viewBox
    const visibility = modelScene.visible
    modelScene.visible = true
    this._viewportViews.forEach(viewportView => {
      const magRect = acTrWcsBoxToCssRect(
        viewportView.viewport.box,
        viewBox,
        loupe
      )
      const hit = acTrIntersectCssRects(magRect, loupe)
      if (!hit) return
      const paperHit = acTrCssRectToWcsBox(hit, viewBox, loupe)
      const modelBox = new AcGeBox2d()
      modelBox.expandByPoint(
        viewportView.paperPointToModel({ x: paperHit.minX, y: paperHit.minY })
      )
      modelBox.expandByPoint(
        viewportView.paperPointToModel({ x: paperHit.maxX, y: paperHit.minY })
      )
      modelBox.expandByPoint(
        viewportView.paperPointToModel({ x: paperHit.maxX, y: paperHit.maxY })
      )
      modelBox.expandByPoint(
        viewportView.paperPointToModel({ x: paperHit.minX, y: paperHit.maxY })
      )
      if (modelBox.isEmpty()) return
      modelSpaceLayout.withViewportFrozenInsertsHidden(
        viewportView.viewport.frozenLayers,
        () => {
          viewportView.withFrozenLayersHidden(modelScene, () => {
            overlay.renderNested(
              modelScene,
              modelBox,
              hit,
              hit,
              this._height,
              viewportView.viewport.viewTwistAngle
            )
          })
        }
      )
    })
    modelScene.visible = visibility
  }
}
