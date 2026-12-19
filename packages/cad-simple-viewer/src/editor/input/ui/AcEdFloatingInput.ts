import {
  acdbHostApplicationServices,
  AcDbOsnapMode,
  acdbOsnapModesToMask,
  AcDbSystemVariables,
  AcDbSysVarManager,
  AcGePoint2d,
  AcGePoint2dLike
} from '@mlightcad/data-model'

import { AcApSettingManager } from '../../../app/AcApSettingManager.js'
import {
  acedIsPenOnlyTouchGuard,
  acedNotifyPenActivity,
  acedSetLastPointerType,
  acedShouldSuppressSoftKeyboardFocus
} from '../../global/AcEdUiLayout.js'
import { AcEdBaseView } from '../../view/index.js'
import { acedSetLiveSysVar } from '../AcEdLiveSysVar.js'
import { AcEdOsnapPoint, AcEdOsnapResolver } from '../AcEdOsnapResolver.js'
import { constrainToTracking } from '../AcEdPolarTracking.js'
import { AcEdMarkerManager } from '../marker/index.js'
import { acedClearDomSelection } from './AcEdCanvasTouchCalloutGuard.js'
import { AcEdFloatingInputBoxes } from './AcEdFloatingInputBoxes.js'
import {
  AcEdFloatingInputCancelCallback,
  AcEdFloatingInputChangeCallback,
  AcEdFloatingInputCommitCallback,
  AcEdFloatingInputDrawPreviewCallback,
  AcEdFloatingInputDynamicValueCallback,
  AcEdFloatingInputNoneCallback,
  AcEdFloatingInputOptions,
  AcEdFloatingInputValidationCallback
} from './AcEdFloatingInputTypes.js'
import { AcEdFloatingMessage } from './AcEdFloatingMessage.js'
import { acedInteractionStrategy } from './AcEdInteractionStrategy.js'
import { AcEdRubberBand } from './AcEdRubberBand.js'
import {
  acedHideSimulatedMouseCursor,
  acedRefreshSimulatedMouseCursor
} from './AcEdSimulatedMouseCursor.js'
import {
  acedHidePenCrosshair,
  acedHidePenHud,
  acedHidePenStagedTarget,
  acedIsClientPointOverCanvas,
  acedRefreshPenCrosshair,
  acedRefreshPenStagedTarget
} from './AcEdStylusHud.js'
import {
  type AcEdTouchPickHudHost,
  acedTouchPickStrategy
} from './AcEdTouchPickStrategy.js'
import {
  ACED_TOUCH_MOUSE_GUARD_MS,
  acedArmTouchMouseGuard,
  acedIsGhostClientOrigin,
  acedIsTouchDerivedMouseEvent,
  acedIsTouchLongPressContextMenu,
  acedShouldIgnoreCompatMouse,
  acedSinkFollowingClick,
  AcEdTouchPointSession
} from './AcEdTouchPointSession.js'

const DEFAULT_BARREL_OSNAP_MASK = acdbOsnapModesToMask([
  AcDbOsnapMode.EndPoint,
  AcDbOsnapMode.MidPoint,
  AcDbOsnapMode.Center,
  AcDbOsnapMode.Intersection
])
let savedBarrelOsnapMask = DEFAULT_BARREL_OSNAP_MASK

/**
 * A UI component providing a small floating input box used inside CAD editing
 * workflows. It supports both single-input (distance, angle, etc.) and
 * double-input (coordinate entry) modes.
 *
 * The component is responsible for:
 *
 * - Creating, styling, and destroying its HTML structure
 * - Handling keyboard events (Enter, Escape)
 * - Managing live validation (via built-in or custom callback)
 * - Emitting commit/change/cancel events
 * - Ensuring no memory leaks via `dispose()`
 *
 * This abstraction allows higher-level objects such as AcEdInputManager to
 * remain clean and free from DOM-handling logic.
 */
export class AcEdFloatingInput<T> extends AcEdFloatingMessage {
  /** Stores last confirmed WCS point */
  lastPoint: AcGePoint2d | null = null

  /** Inject styles only once */
  private static inputStylesInjected = false

  /** Input box container (single or double input) */
  private inputs?: AcEdFloatingInputBoxes<T>

  /** Provides a temporary CAD-style rubber-band preview. */
  private rubberBand?: AcEdRubberBand

  /** OSNAP marker manager to display and hide OSNAP marker */
  private osnapMarkerManager?: AcEdMarkerManager

  /** Stores last confirmed osnap point */
  private lastOsnapPoint?: AcEdOsnapPoint
  /** Stores last dynamic WCS point used for preview updates */
  private lastDynamicPoint?: AcGePoint2dLike
  /** Raw client sample corresponding to {@link lastDynamicPoint} for ORTHO/OSNAP refresh. */
  private lastRawClientPoint: AcGePoint2dLike | null = null

  /** Reference point for ORTHOMODE cursor locking */
  private orthoReferencePoint?: AcGePoint2dLike

  /** Callbacks */
  private onCommit?: AcEdFloatingInputCommitCallback<T>
  private onChange?: AcEdFloatingInputChangeCallback<T>
  private onCancel?: AcEdFloatingInputCancelCallback
  private onNone?: AcEdFloatingInputNoneCallback
  private allowNone = false
  private onStageChanged?: (staged: boolean) => void
  private onAimChanged?: (pos: AcGePoint2dLike) => void
  private isAimDirectionOnly?: () => boolean

  /** Validation and dynamic value providers */
  private validateFn: AcEdFloatingInputValidationCallback<T>
  private getDynamicValue: AcEdFloatingInputDynamicValueCallback<T>
  private drawPreview?: AcEdFloatingInputDrawPreviewCallback

  /** Cached click handler */
  private boundOnClick: (e: MouseEvent) => void
  /** Cached touch `pointerdown` handler for delayed pick / snap loupe. */
  private boundOnPointerDown: (e: PointerEvent) => void
  /** Cached touch `pointermove` handler for pick preview and loupe tracking. */
  private boundOnPointerMove: (e: PointerEvent) => void
  /** Cached touch `pointerup` handler that commits the pick. */
  private boundOnPointerUp: (e: PointerEvent) => void
  /** Cached `pointercancel` handler that aborts a pan or keeps a long-press. */
  private boundOnPointerCancel: (e: PointerEvent) => void
  /** Cached one-finger `touchstart` so the OS long-press menu does not win. */
  private boundOnTouchStart: (e: TouchEvent) => void
  /** Cached `touchmove` used after `pointercancel` while the finger is down. */
  private boundOnTouchMove: (e: TouchEvent) => void
  /** Cached `touchend` that commits when `pointerup` was swallowed. */
  private boundOnTouchEnd: (e: TouchEvent) => void
  /** Cached `contextmenu` handler that blocks touch long-press Enter. */
  private boundOnContextMenu: (e: MouseEvent) => void
  /** Long-press / short-tap state for one-finger point picking. */
  private readonly touchSession = new AcEdTouchPointSession()
  /**
   * Latest finger sample waiting for the next animation frame during precise
   * touch pick. Coalesces high-frequency touchmove into one osnap resolve per
   * frame so expensive INT tests cannot pile up on the main thread.
   */
  private pendingTouchPreciseFinger: { x: number; y: number } | null = null
  /** `requestAnimationFrame` id for {@link pendingTouchPreciseFinger}, or null. */
  private touchPreciseRafId: number | null = null
  /** Pending mouse/pen client sample coalesced to one update per animation frame. */
  private pendingPointerSample: {
    x: number
    y: number
    isPen: boolean
    isPressed: boolean
  } | null = null
  /** `requestAnimationFrame` id for {@link pendingPointerSample}, or null. */
  private pointerSampleRafId: number | null = null
  /**
   * When true, the configured mouse/pen selection gesture landed on this
   * prompt's canvas, so the following click may commit. Touch never sets this:
   * phone/pad hide dynamic input, so a leftover compatibility `click` would
   * otherwise hit the canvas and commit the next point prompt.
   */
  private mouseClickArmed = false
  private mouseClickButton: number | null = null
  /** Active stylus pointer id when picking a point via PointerEvents. */
  private activePenPointerId = -1
  /** Suppresses duplicate compatibility mouse/click events synthesized after pen pick. */
  private penPickGuardUntil = 0
  /** Client coordinates where the current stylus stroke started. */
  private penDownClient: AcGePoint2dLike | null = null
  /** Staged WCS point waiting for confirmation tap / ✓ in two-step pen mode. */
  private stagedPenPoint: AcGePoint2d | null = null
  /** Clears stylus hover crosshair when the pen leaves the canvas. */
  private boundOnPointerLeave: (e: PointerEvent) => void
  /**
   * Set once typed letters were handed to the command line: preview refreshes
   * must not pull focus back into the fields for the rest of this prompt, or
   * the next mouse move would split the user's text between two inputs.
   */
  private typingMovedToCommandLine = false
  /** Whether to suppress UI display while keeping input active */
  private suppressDisplay: boolean = false
  /** When false, click / touch pick must not commit (string prompts). */
  private allowPickCommit = true
  /** Cached sysvar handler */
  private boundOnInputSysVarChanged: (args: {
    name: string
    database: unknown
  }) => void
  /** Cached view change handler */
  private boundOnViewChanged: () => void
  /** Cached settings handler (re-evaluates live OSNAP toggles mid-command). */
  private boundOnSettingsModified: (args: {
    key: string
    value: unknown
  }) => void

  // ---------------------------------------------------------------------------
  // CONSTRUCTOR
  // ---------------------------------------------------------------------------

  /**
   * Constructs a new floating input widget with the given options.
   *
   * @param view - The view associated with the floating input
   * @param options Configuration object controlling behavior, callbacks,
   *                validation, and display mode.
   */
  constructor(view: AcEdBaseView, options: AcEdFloatingInputOptions<T>) {
    super(view, options)

    this.allowPrompt = options.allowPrompt !== false
    this.allowPickCommit = options.allowPickCommit !== false
    this.allowNone = options.allowNone === true
    this.suppressDisplay = !this.isDynamicInputEnabled()
    this.orthoReferencePoint = options.disableTracking
      ? undefined
      : (options.orthoReferencePoint ?? options.basePoint ?? undefined)

    // -----------------------------
    // OSNAP
    // -----------------------------
    if (!options.disableOSnap) {
      this.osnapMarkerManager = new AcEdMarkerManager(view)
    }

    // -----------------------------
    // Rubber band
    // -----------------------------
    if (options.basePoint) {
      this.rubberBand = new AcEdRubberBand(view)
      this.rubberBand.start(options.basePoint, {
        color: 'var(--ml-ui-canvas-line, #0f0)',
        showBaseLineOnly: options.showBaseLineOnly,
        baseAngle: options.baseAngle
      })
    }

    // -----------------------------
    // Callbacks
    // -----------------------------
    this.validateFn = options.validate
    this.getDynamicValue = options.getDynamicValue
    this.drawPreview = options.drawPreview

    this.onCommit = options.onCommit
    this.onChange = options.onChange
    this.onCancel = options.onCancel
    this.onNone = options.onNone

    // -----------------------------
    // Input boxes
    // -----------------------------
    if (options.inputCount !== 0) {
      const onLetter = options.onLetter
      this.inputs = new AcEdFloatingInputBoxes<T>({
        parent: this.container,
        twoInputs: options.inputCount === 2,
        validate: this.validateFn,
        onCancel: this.onCancel,
        onNone: this.onNone,
        onLetter: onLetter
          ? char => {
              if (!onLetter(char)) return false
              this.typingMovedToCommandLine = true
              return true
            }
          : undefined,
        spaceCommits: options.spaceCommits,
        onCommit: this.onCommit,
        onChange: this.onChange,
        autoFocus:
          this.isDynamicInputEnabled() &&
          !acedShouldSuppressSoftKeyboardFocus(),
        allowNone: options.allowNone,
        useDefaultValue: options.useDefaultValue,
        defaultValue: options.defaultValue
      })
    }

    // -----------------------------
    // Click commit
    // -----------------------------
    this.boundOnClick = e => this.handleClick(e)
    this.parent.addEventListener('click', this.boundOnClick)
    this.parent.addEventListener('auxclick', this.boundOnClick)
    this.boundOnPointerDown = e => this.handlePointerDown(e)
    this.boundOnPointerMove = e => this.handlePointerMove(e)
    this.boundOnPointerUp = e => this.handlePointerUp(e)
    this.boundOnPointerCancel = e => this.handlePointerCancel(e)
    this.boundOnPointerLeave = e => this.handlePointerLeave(e)
    this.boundOnTouchStart = e => this.handleTouchStart(e)
    this.boundOnTouchMove = e => this.handleTouchMove(e)
    this.boundOnTouchEnd = e => this.handleTouchEnd(e)
    this.boundOnContextMenu = e => this.handleContextMenu(e)
    // Capture + non-passive: run before OrbitControls and keep the browser
    // from turning a still finger into scroll / context-menu `pointercancel`.
    this.parent.addEventListener('pointerdown', this.boundOnPointerDown, {
      passive: false,
      capture: true
    })
    this.parent.addEventListener('pointermove', this.boundOnPointerMove)
    this.parent.addEventListener('pointerleave', this.boundOnPointerLeave)
    this.parent.addEventListener('touchstart', this.boundOnTouchStart, {
      passive: false,
      capture: true
    })
    this.parent.addEventListener('contextmenu', this.boundOnContextMenu, true)
    // Release / leftover touch tracking can happen off-canvas.
    window.addEventListener('pointerup', this.boundOnPointerUp)
    window.addEventListener('pointercancel', this.boundOnPointerCancel)
    window.addEventListener('touchmove', this.boundOnTouchMove, {
      passive: false
    })
    window.addEventListener('touchend', this.boundOnTouchEnd)

    // -----------------------------
    // Dynamic input settings listener
    // -----------------------------
    this.boundOnInputSysVarChanged = args => {
      const name = args.name?.toLowerCase()
      if (
        name === AcDbSystemVariables.DYNMODE.toLowerCase() ||
        name === AcDbSystemVariables.DYNPROMPT.toLowerCase()
      ) {
        this.updateDynamicInputDisplay()
      } else if (
        name === AcDbSystemVariables.ORTHOMODE.toLowerCase() ||
        name === AcDbSystemVariables.POLARMODE.toLowerCase() ||
        name === AcDbSystemVariables.POLARANG.toLowerCase() ||
        name === AcDbSystemVariables.POLARADDANG.toLowerCase()
      ) {
        this.requestPreviewRefresh()
      }
    }
    AcDbSysVarManager.instance().events.sysVarChanged.addEventListener(
      this.boundOnInputSysVarChanged
    )
    this.boundOnSettingsModified = args => {
      if (args.key === 'osnapModes') {
        this.requestPreviewRefresh(true)
      }
    }
    AcApSettingManager.instance.events.modified.addEventListener(
      this.boundOnSettingsModified
    )
    this.boundOnViewChanged = () => {
      this.repositionStagedPenTarget()
      this.requestPreviewRefresh(false)
    }
    this.onStageChanged = options.onStageChanged
    this.onAimChanged = options.onAimChanged
    this.isAimDirectionOnly = options.isAimDirectionOnly
    this.view.events.viewChanged.addEventListener(this.boundOnViewChanged)
    this.view.events.viewResize.addEventListener(this.boundOnViewChanged)
    this.updateDynamicInputDisplay()

    this.injectInputCSS()
  }

  override showAt(pos: AcGePoint2dLike) {
    if (this.disposed) return
    this.updateDynamicInputDisplay()
    if (!this.suppressDisplay) {
      super.showAt(pos)
    } else {
      this.visible = true
      this.container.style.display = 'none'
      this.setPosition(pos)
      this.parent.addEventListener('mousemove', this.boundOnMouseMove)
    }
    // Phone/pad have no hover. Do not seed the measure jig from a dummy
    // canvas-(0,0) or leftover finger sample; wait for a real pointer.
    if (!this.view.hasCursorPos) return
    if (acedShouldIgnoreCompatMouse()) return
    const wcsPos = this.view.screenToWorld(this.view.viewportToCanvas(pos))
    // Seed rubber-band / input fields only — never drawPreview/jig here.
    // showAt often runs with a stale canvas cursor (ribbon-started HATCH), and
    // a following viewResize would requestPreviewRefresh the same point into
    // HPQUICKPREVIEW if we recorded lastDynamicPoint.
    const defaults = this.getDynamicValue(wcsPos)
    this.inputs?.setValue(defaults.raw)
    this.rubberBand?.update(wcsPos)
  }

  private injectInputCSS() {
    if (AcEdFloatingInput.inputStylesInjected) return
    AcEdFloatingInput.inputStylesInjected = true

    const style = document.createElement('style')
    style.textContent = `
      .ml-floating-input input {
        font-size: 12px;
        padding: 2px 4px;
        margin-left: 6px;
        height: 22px;
        width: 90px;
        background: var(--ml-ui-bg, #888);
        border: 1px solid var(--ml-ui-border, #666);
        color: var(--ml-ui-text, #fff);
        border-radius: 2px;
      }
  
      .ml-floating-input input.invalid {
        border-color: var(--ml-ui-danger, red);
        color: var(--ml-ui-danger, red);
      }
    `
    document.head.appendChild(style)
  }

  // ---------------------------------------------------------------------------
  // Overrides
  // ---------------------------------------------------------------------------

  override dispose() {
    if (this.disposed) return
    this.cancelTouchPreciseSchedule()
    const hadFocus = !!this.inputs?.focused
    super.dispose()

    this.parent.removeEventListener('click', this.boundOnClick)
    this.parent.removeEventListener('auxclick', this.boundOnClick)
    this.parent.removeEventListener(
      'pointerdown',
      this.boundOnPointerDown,
      true
    )
    this.parent.removeEventListener('pointermove', this.boundOnPointerMove)
    this.parent.removeEventListener('touchstart', this.boundOnTouchStart, true)
    this.parent.removeEventListener(
      'contextmenu',
      this.boundOnContextMenu,
      true
    )
    window.removeEventListener('pointerup', this.boundOnPointerUp)
    window.removeEventListener('pointercancel', this.boundOnPointerCancel)
    window.removeEventListener('touchmove', this.boundOnTouchMove)
    window.removeEventListener('touchend', this.boundOnTouchEnd)
    this.releaseTouchCapture()
    this.cancelTouchPreciseSchedule()
    this.cancelPendingPointerSample()
    this.activePenPointerId = -1
    this.touchSession.cancel()
    this.hideTouchPreciseHud()
    this.view.setNavigationEnabled(true)
    AcDbSysVarManager.instance().events.sysVarChanged.removeEventListener(
      this.boundOnInputSysVarChanged
    )
    AcApSettingManager.instance.events.modified.removeEventListener(
      this.boundOnSettingsModified
    )
    this.view.events.viewChanged.removeEventListener(this.boundOnViewChanged)
    this.view.events.viewResize.removeEventListener(this.boundOnViewChanged)
    this.parent.removeEventListener('pointerleave', this.boundOnPointerLeave)
    this.clearStagedPenPoint()
    acedHidePenHud(this.view)
    this.inputs?.dispose()
    this.rubberBand?.dispose()
    this.osnapMarkerManager?.clear()
    this.view.osnapResolver.clearAcquiredCenters()
    // Removing the focused field would drop focus to <body>, where the view's
    // shortcuts (type-to-command, Space, Delete, Ctrl+Z) no longer see keys.
    if (hadFocus) this.view.container.focus({ preventScroll: true })
  }

  /**
   * Mouse move handler.
   * Updates dynamic input values, rubber-band preview, OSNAP marker,
   * and optional preview drawing.
   */
  protected override handleMouseMove(e: MouseEvent) {
    if (!this.visible) return
    if (this.touchSession.isPicking) return
    if (performance.now() < this.penPickGuardUntil) return
    if (acedShouldIgnoreCompatMouse()) return
    if (acedIsGhostClientOrigin(e) || acedIsTouchDerivedMouseEvent(e)) return

    this.schedulePointerSample(e.clientX, e.clientY, false, false)
  }

  /**
   * Re-render the current preview using the most recent cursor position.
   * Useful when modifier keys or OSNAP/ORTHO toggles change without pointer movement.
   */
  requestPreviewRefresh(recomputeFromRaw = true) {
    if (!this.visible) return
    if (recomputeFromRaw && this.lastRawClientPoint) {
      const hadStaged = this.stagedPenPoint !== null
      const wcsPos = this.getPosition(this.lastRawClientPoint)
      this.updateDynamicPreview(wcsPos)
      if (hadStaged) {
        this.setStagedPenPoint(new AcGePoint2d(wcsPos.x, wcsPos.y))
      }
      if (!this.suppressDisplay && this.view.curMousePos) {
        this.setPosition(this.view.canvasToViewport(this.view.curMousePos))
      }
      return
    }
    if (!this.lastDynamicPoint) return
    this.updateDynamicPreview(this.lastDynamicPoint)

    if (this.osnapMarkerManager && this.lastOsnapPoint) {
      this.osnapMarkerManager.repositionTop(this.lastOsnapPoint)
    }
    this.osnapMarkerManager?.repositionHints()

    if (!this.suppressDisplay && this.view.curMousePos) {
      this.setPosition(this.view.canvasToViewport(this.view.curMousePos))
    }
  }

  private shouldStageCurrentPick(): boolean {
    if (AcApSettingManager.instance.tabletPenPickMode === 'two-step') {
      return true
    }
    if (this.isAimDirectionOnly?.()) {
      return true
    }
    return (
      Boolean(this.rubberBand) &&
      acedInteractionStrategy().point.usesSessionChrome &&
      AcApSettingManager.instance.tabletStageDirectionOnBasePoint
    )
  }

  // ---------------------------------------------------------------------------
  // Click / Commit
  // ---------------------------------------------------------------------------

  private handleClick(e: MouseEvent) {
    if (!this.visible) return
    if (!this.allowPickCommit) return
    // Mouse/pen: commit only after this prompt saw a canvas pointerdown.
    // Touch commits on pointerup. Compatibility mouse events after a long-press
    // (including while the finger is still moving the loupe) must not commit
    // a second nearby point on the next prompt.
    if (this.touchSession.isPicking) return
    if (performance.now() < this.penPickGuardUntil) return
    if (acedShouldIgnoreCompatMouse()) return
    if (!this.mouseClickArmed || e.button !== this.mouseClickButton) return
    this.mouseClickArmed = false
    this.mouseClickButton = null
    if (acedIsGhostClientOrigin(e) || acedIsTouchDerivedMouseEvent(e)) return

    this.cancelPendingPointerSample()
    const wcsPos = this.getPosition({ x: e.clientX, y: e.clientY })
    const defaults = this.getDynamicValue(wcsPos)
    const committed = this.onCommit?.(defaults.value, wcsPos) ?? true
    if (committed) {
      this.lastPoint = wcsPos
    }
  }

  /**
   * Starts a one-finger pick on touch, or arms a mouse/pen click commit.
   *
   * Pointer type, not layout: a pad with a mouse still clicks; a desktop
   * with a touch screen still long-presses. Session chrome / marks are
   * {@link acedInteractionStrategy} point policy. Loupe vs simulated mouse
   * is {@link acedTouchPickStrategy}.
   *
   * @param e - Touch, mouse or pen pointer event.
   */
  private handlePointerDown(e: PointerEvent) {
    if (e.pointerType) {
      acedSetLastPointerType(e.pointerType)
    }
    if (!this.allowPickCommit) return
    if (e.pointerType === 'pen') {
      acedNotifyPenActivity()
      if (!this.visible) return
      if (e.button === 2 || e.button === 5) {
        e.preventDefault()
        e.stopPropagation()
        this.handlePenBarrelAction()
        return
      }
      if (e.button !== 0 && e.button !== -1) return
      if (!acedIsClientPointOverCanvas(this.view, e.clientX, e.clientY)) return
      e.preventDefault()
      this.mouseClickArmed = false
      this.mouseClickButton = null
      this.activePenPointerId = e.pointerId
      this.penDownClient = { x: e.clientX, y: e.clientY }
      this.penPickGuardUntil = performance.now() + ACED_TOUCH_MOUSE_GUARD_MS
      acedArmTouchMouseGuard()
      this.view.setNavigationEnabled(false)
      this.cancelPendingPointerSample()
      acedRefreshPenCrosshair(this.view, e.clientX, e.clientY, true)
      this.applyClientSample(e.clientX, e.clientY)
      return
    }
    if (e.pointerType !== 'touch') {
      if (!this.visible) return
      // Long-press (and finger move while the loupe is open) must not arm a
      // mouse click. Compatibility `pointerdown` after touch `pointerup` also
      // must not clear the click sink — that was committing a second nearby
      // point on the next measure-distance prompt.
      if (this.touchSession.isPicking) return
      if (performance.now() < this.penPickGuardUntil) return
      if (acedShouldIgnoreCompatMouse()) return
      if (acedIsGhostClientOrigin(e) || acedIsTouchDerivedMouseEvent(e)) {
        return
      }
      if (!this.view.isMouseSelectionGesture(e)) {
        this.mouseClickArmed = false
        this.mouseClickButton = null
        return
      }
      this.mouseClickArmed = true
      this.mouseClickButton = e.button
      return
    }
    if (e.button !== 0) return
    if (acedIsPenOnlyTouchGuard()) return
    e.preventDefault()
    this.mouseClickArmed = false
    acedArmTouchMouseGuard()
    // A leftover precise HUD from a previous pointercancel must not stay on
    // screen when a new finger-down starts.
    this.hideTouchPreciseHud()
    this.touchSession.start(
      e.pointerId,
      e.clientX,
      e.clientY,
      () => {
        // Precise capture only: disable pan and start the jig / HUD.
        // Before the long-press, one-finger drag is navigation — no rubber-band.
        // Drop any iOS selection handles that appeared before touchstart won.
        acedClearDomSelection()
        this.view.setNavigationEnabled(false)
        this.applyTouchPreciseSample(this.touchSession.x, this.touchSession.y)
        this.refreshTouchPreciseHud()
      },
      AcApSettingManager.instance.tabletBoxLongPressMs
    )
    try {
      this.parent.setPointerCapture(e.pointerId)
    } catch {
      // Ignore synthetic PointerEvents without active browser capture state.
    }
  }

  /**
   * Updates the pick preview while the finger is down. Movement past the
   * cancel threshold before the long-press fires is treated as a pan.
   * Jig / rubber-band updates wait until precise capture opens.
   *
   * @param e - Pointer event for the active touch session.
   */
  private handlePointerMove(e: PointerEvent) {
    if (e.pointerType === 'pen') {
      acedNotifyPenActivity()
      if (!this.visible) return
      const isPressed = this.activePenPointerId === e.pointerId
      if (isPressed) {
        this.penPickGuardUntil = performance.now() + ACED_TOUCH_MOUSE_GUARD_MS
      }
      this.schedulePointerSample(e.clientX, e.clientY, true, isPressed)
      return
    }
    if (e.pointerType !== 'touch') return
    if (e.pointerId !== this.touchSession.pointerId) return
    const moved = this.touchSession.move(e.clientX, e.clientY, true)
    if (moved === 'panning') {
      this.cancelTouchPreciseSchedule()
      return
    }
    if (!this.touchSession.isLoupe) return
    this.scheduleTouchPreciseSample(e.clientX, e.clientY)
  }

  /**
   * Ends the touch pick. A short tap or loupe release commits the point;
   * a pan-aborted gesture does not. The following `click` is swallowed.
   *
   * @param e - Pointer event that ended the gesture.
   */
  private handlePointerUp(e: PointerEvent) {
    if (e.pointerType === 'pen') {
      if (e.pointerId !== this.activePenPointerId) return
      this.activePenPointerId = -1
      const downClient = this.penDownClient
      this.penDownClient = null
      this.mouseClickArmed = false
      this.mouseClickButton = null
      this.view.setNavigationEnabled(true)
      this.penPickGuardUntil = performance.now() + ACED_TOUCH_MOUSE_GUARD_MS
      acedSinkFollowingClick()
      this.cancelPendingPointerSample()
      acedRefreshPenCrosshair(this.view, e.clientX, e.clientY, false)
      // Sliding the stylus off-canvas or onto toolbars/docks cancels cleanly.
      if (!acedIsClientPointOverCanvas(this.view, e.clientX, e.clientY)) {
        acedHidePenCrosshair(this.view)
        return
      }
      if (this.shouldStageCurrentPick()) {
        const dragDist = downClient
          ? Math.hypot(e.clientX - downClient.x, e.clientY - downClient.y)
          : 0
        if (
          this.stagedPenPoint &&
          dragDist < 18 &&
          !this.isAimDirectionOnly?.()
        ) {
          const canvasPt = this.view.worldToScreen(this.stagedPenPoint)
          const stagedClient = this.view.canvasToViewport(canvasPt)
          if (
            Math.hypot(e.clientX - stagedClient.x, e.clientY - stagedClient.y) <=
            24
          ) {
            this.commitStagedPoint()
            return
          }
        }
        this.applyClientSample(e.clientX, e.clientY)
        const wcsPos = this.lastDynamicPoint
          ? new AcGePoint2d(this.lastDynamicPoint.x, this.lastDynamicPoint.y)
          : this.getPosition({ x: e.clientX, y: e.clientY })
        // Smart P07: in drag-release mode with an active OSNAP point, commit
        // directly instead of forcing a redundant second tap on the reticle.
        if (
          AcApSettingManager.instance.tabletPenPickMode === 'drag-release' &&
          AcApSettingManager.instance.tabletDirectCommitOnOsnap &&
          this.lastOsnapPoint != null &&
          !this.stagedPenPoint &&
          !this.isAimDirectionOnly?.()
        ) {
          this.clearStagedPenPoint()
          const defaults = this.getDynamicValue(wcsPos)
          const committed = this.onCommit?.(defaults.value, wcsPos) ?? true
          if (committed) {
            this.lastPoint = wcsPos
          }
          return
        }
        this.setStagedPenPoint(wcsPos)
        return
      }
      this.clearStagedPenPoint()
      this.applyClientSample(e.clientX, e.clientY)
      const wcsPos = this.lastDynamicPoint
        ? new AcGePoint2d(this.lastDynamicPoint.x, this.lastDynamicPoint.y)
        : this.getPosition({ x: e.clientX, y: e.clientY })
      const defaults = this.getDynamicValue(wcsPos)
      const committed = this.onCommit?.(defaults.value, wcsPos) ?? true
      if (committed) {
        this.lastPoint = wcsPos
      }
      return
    }
    if (e.pointerType !== 'touch') return
    if (this.touchSession.phase === 'idle') return
    if (e.pointerId !== this.touchSession.pointerId) return
    this.completeTouchPick(e.clientX, e.clientY)
  }

  /**
   * Aborts a pan-converted gesture. A still-finger OS long-press also fires
   * `pointercancel`; keep that pick alive so `touchend` can commit.
   *
   * @param e - Pointer event; only `touch` is handled.
   */
  private handlePointerCancel(e: PointerEvent) {
    if (e.pointerType === 'pen') {
      this.cancelPendingPointerSample()
      if (e.pointerId === this.activePenPointerId) {
        this.activePenPointerId = -1
        this.view.setNavigationEnabled(true)
      }
      return
    }
    if (e.pointerType !== 'touch') return
    if (this.touchSession.phase === 'idle') return
    if (e.pointerId !== this.touchSession.pointerId) return
    this.mouseClickArmed = false
    acedSinkFollowingClick()
    this.releaseTouchCapture()
    if (this.touchSession.isPicking) return
    this.cancelTouchPreciseSchedule()
    this.touchSession.cancel()
    this.view.setNavigationEnabled(true)
    this.hideTouchPreciseHud()
    this.view.clearCursorPos()
  }

  /**
   * Blocks the OS long-press callout so it does not scroll the canvas or
   * synthesize a leftover mouse click.
   *
   * @param e - Touch start; one-finger picks only.
   */
  private handleTouchStart(e: TouchEvent) {
    if (e.touches.length !== 1) return
    e.preventDefault()
  }

  /**
   * Continues the pick after `pointercancel` (Chrome/Safari long-press) when
   * pointer events stop arriving.
   *
   * @param e - Window-level touch move.
   */
  private handleTouchMove(e: TouchEvent) {
    if (!this.touchSession.isPicking) return
    const touch = e.touches[0] ?? e.changedTouches[0]
    if (!touch) return
    const moved = this.touchSession.move(touch.clientX, touch.clientY, true)
    if (moved === 'panning') {
      this.cancelTouchPreciseSchedule()
      return
    }
    if (!this.touchSession.isLoupe) return
    e.preventDefault()
    this.scheduleTouchPreciseSample(touch.clientX, touch.clientY)
  }

  /**
   * Commits the pick when `pointerup` was lost after `pointercancel`.
   *
   * @param e - Window-level touch end.
   */
  private handleTouchEnd(e: TouchEvent) {
    if (this.touchSession.phase === 'idle') return
    if (e.touches.length > 0) return
    const touch = e.changedTouches[0]
    if (!touch) return
    this.completeTouchPick(touch.clientX, touch.clientY)
  }

  /**
   * Stops touch long-press `contextmenu` from reaching the prompt's
   * right-click-Enter handler.
   *
   * @param e - Context-menu event on the canvas.
   */
  private handleContextMenu(e: MouseEvent) {
    if (
      !acedIsTouchLongPressContextMenu(e) &&
      !acedInteractionStrategy().point.swallowsPromptContextMenu
    ) {
      return
    }
    e.preventDefault()
    e.stopImmediatePropagation()
  }

  /**
   * Ends the active touch session: commit a short tap / loupe release, or
   * ignore a pan.
   *
   * @param clientX - Sample X in client CSS pixels.
   * @param clientY - Sample Y in client CSS pixels.
   */
  private completeTouchPick(clientX: number, clientY: number) {
    this.mouseClickArmed = false
    acedSinkFollowingClick()
    this.releaseTouchCapture()
    const wasPrecise = this.touchSession.isLoupe
    const action = this.touchSession.end()
    this.view.setNavigationEnabled(true)
    this.cancelTouchPreciseSchedule()
    this.hideTouchPreciseHud()
    // Finger-up coords must not seed the next prompt's jig preview.
    this.view.clearCursorPos()
    if (action !== 'commit') return
    if (wasPrecise) {
      this.applyTouchPreciseSample(clientX, clientY)
    } else {
      this.applyClientSample(clientX, clientY)
    }
    const wcsPos = this.lastDynamicPoint
      ? new AcGePoint2d(this.lastDynamicPoint.x, this.lastDynamicPoint.y)
      : this.getPosition({ x: clientX, y: clientY })
    if (this.shouldStageCurrentPick()) {
      if (this.stagedPenPoint && !this.isAimDirectionOnly?.()) {
        const canvasPt = this.view.worldToScreen(this.stagedPenPoint)
        const stagedClient = this.view.canvasToViewport(canvasPt)
        if (
          Math.hypot(clientX - stagedClient.x, clientY - stagedClient.y) <= 28
        ) {
          this.commitStagedPoint()
          return
        }
      }
      this.setStagedPenPoint(new AcGePoint2d(wcsPos.x, wcsPos.y))
      return
    }
    const defaults = this.getDynamicValue(wcsPos)
    const committed = this.onCommit?.(defaults.value, wcsPos) ?? true
    if (committed) {
      this.lastPoint = wcsPos
    }
  }

  /**
   * Releases pointer capture taken in {@link handlePointerDown}, if any.
   */
  private releaseTouchCapture() {
    const pointerId = this.touchSession.pointerId
    if (pointerId === -1) return
    if (this.parent.hasPointerCapture(pointerId)) {
      this.parent.releasePointerCapture(pointerId)
    }
  }

  /**
   * Converts a client sample to WCS (with OSNAP) and refreshes the dynamic
   * preview / rubber band.
   *
   * @param clientX - Sample X in client CSS pixels.
   * @param clientY - Sample Y in client CSS pixels.
   */
  private applyClientSample(clientX: number, clientY: number) {
    const wcsPos = this.getPosition({ x: clientX, y: clientY })
    this.updateDynamicPreview(wcsPos)
  }

  /**
   * Applies the active {@link acedTouchPickStrategy} finger→sample mapping
   * during precise capture (loupe or simulated mouse).
   *
   * @param fingerX - Finger X in client CSS pixels.
   * @param fingerY - Finger Y in client CSS pixels.
   */
  private applyTouchPreciseSample(fingerX: number, fingerY: number) {
    const sample = acedTouchPickStrategy().mapFingerToSample(fingerX, fingerY)
    this.applyClientSample(sample.x, sample.y)
  }

  /**
   * Coalesces finger samples to one osnap / HUD update per animation frame.
   * Touchmove can fire faster than a single INT resolve finishes; running every
   * event synchronously freezes the UI on dense geometry.
   */
  private scheduleTouchPreciseSample(fingerX: number, fingerY: number) {
    this.pendingTouchPreciseFinger = { x: fingerX, y: fingerY }
    if (this.touchPreciseRafId != null) return
    this.touchPreciseRafId = requestAnimationFrame(() => {
      this.touchPreciseRafId = null
      const finger = this.pendingTouchPreciseFinger
      this.pendingTouchPreciseFinger = null
      if (!finger || this.disposed) return
      if (!this.touchSession.isLoupe) return
      this.applyTouchPreciseSample(finger.x, finger.y)
      this.refreshTouchPreciseHud()
    })
  }

  /** Drops any pending coalesced touch sample without applying it. */
  private cancelTouchPreciseSchedule() {
    if (this.touchPreciseRafId != null) {
      cancelAnimationFrame(this.touchPreciseRafId)
      this.touchPreciseRafId = null
    }
    this.pendingTouchPreciseFinger = null
  }

  /**
   * Coalesces high-rate pen/mouse pointer moves (up to 240Hz on styluses) to at
   * most one OSNAP + preview + jig update per animation frame.
   */
  private schedulePointerSample(
    clientX: number,
    clientY: number,
    isPen: boolean,
    isPressed: boolean
  ) {
    const prev = this.pendingPointerSample
    if (
      prev &&
      prev.isPen === isPen &&
      prev.isPressed === isPressed &&
      Math.abs(prev.x - clientX) < 0.25 &&
      Math.abs(prev.y - clientY) < 0.25
    ) {
      return
    }
    this.pendingPointerSample = {
      x: clientX,
      y: clientY,
      isPen,
      isPressed
    }
    if (typeof requestAnimationFrame !== 'function') {
      this.flushPendingPointerSample()
      return
    }
    if (this.pointerSampleRafId != null) return
    this.pointerSampleRafId = requestAnimationFrame(() => {
      this.pointerSampleRafId = null
      this.flushPendingPointerSample()
    })
  }

  private flushPendingPointerSample() {
    const sample = this.pendingPointerSample
    this.pendingPointerSample = null
    if (!sample || this.disposed || !this.visible) return
    if (sample.isPen) {
      acedRefreshPenCrosshair(this.view, sample.x, sample.y, sample.isPressed)
      // In two-step pen mode, air hover keeps the staged preview undisturbed
      // unless the stylus is actively dragging to re-aim.
      if (
        !sample.isPressed &&
        this.stagedPenPoint &&
        AcApSettingManager.instance.tabletPenPickMode === 'two-step'
      ) {
        return
      }
    }
    this.applyClientSample(sample.x, sample.y)
  }

  private cancelPendingPointerSample() {
    if (this.pointerSampleRafId != null) {
      cancelAnimationFrame(this.pointerSampleRafId)
      this.pointerSampleRafId = null
    }
    this.pendingPointerSample = null
  }

  /** HUD host wiring loupe / simulated-mouse helpers to this view. */
  private readonly touchPickHudHost: AcEdTouchPickHudHost = {
    refreshSnapLoupe: (clientX, clientY, snap) => {
      this.view.refreshMobileSnapLoupe(clientX, clientY, snap)
    },
    hideSnapLoupe: () => {
      this.view.hideMobileSnapLoupe()
    },
    refreshSimulatedCursor: (clientX, clientY) => {
      acedRefreshSimulatedMouseCursor(this.view, clientX, clientY)
    },
    hideSimulatedCursor: () => {
      acedHideSimulatedMouseCursor(this.view)
    }
  }

  /**
   * Positions the active touch-pick HUD (loupe or simulated mouse) around the
   * mapped pick sample, including an OSNAP glyph when a snap is active.
   */
  private refreshTouchPreciseHud() {
    const strategy = acedTouchPickStrategy()
    const sample = strategy.mapFingerToSample(
      this.touchSession.x,
      this.touchSession.y
    )
    strategy.showPreciseHud(
      this.touchPickHudHost,
      sample.x,
      sample.y,
      this.lastOsnapPoint ?? null
    )
  }

  /** Hides both touch precise HUDs (safe if the setting toggled mid-gesture). */
  private hideTouchPreciseHud() {
    this.view.hideMobileSnapLoupe()
    acedHideSimulatedMouseCursor(this.view)
    acedHidePenHud(this.view)
  }

  /** Attaches or replaces the stage-change callback after construction. */
  setOnStageChanged(handler?: (staged: boolean) => void) {
    this.onStageChanged = handler
  }

  /** Attaches direction-aiming callbacks used by direct-distance entry. */
  setAimCallbacks(
    onAimChanged?: (pos: AcGePoint2dLike) => void,
    isAimDirectionOnly?: () => boolean
  ) {
    this.onAimChanged = onAimChanged
    this.isAimDirectionOnly = isAimDirectionOnly
  }

  /** Commits the staged two-step stylus point if one is waiting. */
  commitStagedPoint(): boolean {
    if (this.disposed || !this.stagedPenPoint) return false
    const wcsPos = new AcGePoint2d(
      this.stagedPenPoint.x,
      this.stagedPenPoint.y
    )
    this.clearStagedPenPoint()
    this.updateDynamicPreview(wcsPos)
    const defaults = this.getDynamicValue(wcsPos)
    const committed = this.onCommit?.(defaults.value, wcsPos) ?? true
    if (committed) {
      this.lastPoint = wcsPos
    }
    return true
  }

  private setStagedPenPoint(wcsPos: AcGePoint2d) {
    this.stagedPenPoint = new AcGePoint2d(wcsPos.x, wcsPos.y)
    acedRefreshPenStagedTarget(this.view, this.stagedPenPoint)
    this.onStageChanged?.(true)
  }

  private clearStagedPenPoint() {
    const hadStage = this.stagedPenPoint !== null
    this.stagedPenPoint = null
    acedHidePenStagedTarget(this.view)
    if (hadStage) {
      this.onStageChanged?.(false)
    }
  }

  private repositionStagedPenTarget() {
    if (this.disposed || !this.stagedPenPoint) return
    acedRefreshPenStagedTarget(this.view, this.stagedPenPoint)
  }

  private handlePenBarrelAction() {
    const action = AcApSettingManager.instance.tabletPenBarrelAction
    if (action === 'none') return
    if (action === 'confirm') {
      if (!this.commitStagedPoint() && this.allowNone) {
        this.onNone?.()
      }
      return
    }
    if (action === 'toggle-ortho') {
      const db = acdbHostApplicationServices().workingDatabase
      if (!db) return
      const cur = AcDbSysVarManager.instance().getVar(
        AcDbSystemVariables.ORTHOMODE,
        db
      )
      acedSetLiveSysVar(AcDbSystemVariables.ORTHOMODE, cur ? 0 : 1, db)
      this.requestPreviewRefresh()
      return
    }
    if (action === 'toggle-osnap') {
      const cur = AcApSettingManager.instance.osnapModes
      if (cur !== 0) {
        savedBarrelOsnapMask = cur
        AcApSettingManager.instance.osnapModes = 0
      } else {
        AcApSettingManager.instance.osnapModes =
          savedBarrelOsnapMask || DEFAULT_BARREL_OSNAP_MASK
      }
      this.requestPreviewRefresh()
    }
  }

  private handlePointerLeave(e: PointerEvent) {
    if (e.pointerType !== 'pen') return
    if (this.activePenPointerId === e.pointerId) return
    this.cancelPendingPointerSample()
    acedHidePenCrosshair(this.view)
  }

  /**
   * Rubber-band origin after the prompt has started, if any.
   * Used by the mobile session panel for length / angle / Δ metrics.
   */
  get sessionBasePoint(): AcGePoint2dLike | undefined {
    return this.rubberBand ? this.orthoReferencePoint : undefined
  }

  /**
   * Starts rubber-band preview from a base point after the prompt has already begun.
   * Used by two-point distance acquisition when the first point is picked by click.
   */
  setBasePoint(
    basePoint: AcGePoint2dLike,
    options?: {
      color?: string
      showBaseLineOnly?: boolean
      baseAngle?: number
    }
  ) {
    if (this.disposed || this.rubberBand) return
    this.rubberBand = new AcEdRubberBand(this.view)
    this.rubberBand.start(basePoint, {
      color: options?.color ?? 'var(--ml-ui-canvas-line, #0f0)',
      showBaseLineOnly: options?.showBaseLineOnly,
      baseAngle: options?.baseAngle
    })
    this.orthoReferencePoint = basePoint
    this.requestPreviewRefresh()
  }

  private updateDynamicPreview(wcsPos: AcGePoint2dLike) {
    this.lastDynamicPoint = { x: wcsPos.x, y: wcsPos.y }
    this.onAimChanged?.(wcsPos)
    const defaults = this.getDynamicValue(wcsPos)

    this.inputs?.setValue(defaults.raw)

    // Ensure focus stays in input boxes (suppressed for touch/pen to avoid OS keyboard popups)
    if (
      this.inputs &&
      !this.inputs.focused &&
      !this.suppressDisplay &&
      !this.typingMovedToCommandLine &&
      !acedShouldSuppressSoftKeyboardFocus()
    ) {
      this.inputs.focus()
    }

    this.rubberBand?.update(wcsPos)
    this.drawPreview?.(wcsPos)
  }

  // ---------------------------------------------------------------------------
  // Position & OSNAP
  // ---------------------------------------------------------------------------

  /**
   * Gets the current cursor position in WCS, considering OSNAP.
   */
  private getPosition(e: AcGePoint2dLike) {
    this.lastRawClientPoint = { x: e.x, y: e.y }
    // Update floating UI position (screen space)
    const mousePos = super.setPosition(e)

    // Convert cursor to WCS
    const wcsPos = this.view.screenToWorld(mousePos)

    // Apply OSNAP
    if (this.osnapMarkerManager) {
      this.lastOsnapPoint = this.view.osnapResolver.resolve({
        cursorWcs: wcsPos,
        lastPoint: this.lastPoint
          ? { x: this.lastPoint.x, y: this.lastPoint.y, z: 0 }
          : undefined
      })
      this.osnapMarkerManager.setHintMarkers(
        AcEdOsnapResolver.displayCenterMarks(
          this.view.osnapResolver.acquiredCenterMarks,
          this.lastOsnapPoint
        )
      )

      if (this.lastOsnapPoint) {
        wcsPos.x = this.lastOsnapPoint.x
        wcsPos.y = this.lastOsnapPoint.y

        this.osnapMarkerManager.showOrRepositionMarker(
          this.lastOsnapPoint,
          AcEdOsnapResolver.osnapModeToMarkerType(this.lastOsnapPoint.type)
        )
      } else {
        this.osnapMarkerManager.hideMarker()
      }
    }

    if (this.orthoReferencePoint) {
      const constrained = constrainToTracking(wcsPos, this.orthoReferencePoint)
      wcsPos.x = constrained.x
      wcsPos.y = constrained.y
    }

    return wcsPos
  }

  // ---------------------------------------------------------------------------
  // Dynamic Input Settings
  // ---------------------------------------------------------------------------

  private updateDynamicInputDisplay() {
    const dynamicEnabled = this.isDynamicInputEnabled()
    const promptEnabled = this.isDynamicPromptEnabled()

    this.setSuppressDisplay(!dynamicEnabled)
    this.setPromptVisible(this.allowPrompt && dynamicEnabled && promptEnabled)
  }

  private setSuppressDisplay(suppress: boolean) {
    if (this.suppressDisplay === suppress) return
    this.suppressDisplay = suppress

    if (!this.visible) return

    if (this.suppressDisplay) {
      this.container.style.display = 'none'
      this.inputs?.blur()
    } else {
      this.container.style.display = 'flex'
      if (
        this.inputs &&
        !this.inputs.focused &&
        !this.typingMovedToCommandLine &&
        !acedShouldSuppressSoftKeyboardFocus()
      ) {
        this.inputs.focus()
      }
    }
  }

  private setPromptVisible(show: boolean) {
    const hasMessage = !!this.label.textContent?.trim()
    if (!hasMessage) {
      this.label.style.display = 'none'
      return
    }
    this.label.style.display = show ? 'inline' : 'none'
  }
}
