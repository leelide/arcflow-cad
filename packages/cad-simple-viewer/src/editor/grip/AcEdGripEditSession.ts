import {
  AcDbAssocArrayActionBody,
  AcDbDimension,
  AcDbEntity,
  AcDbObjectId,
  AcGePoint3dLike
} from '@mlightcad/data-model'

import { isEntityOnLockedLayer } from '../../service/AcApLockedLayer.js'
import { acapRunDatabaseEdit } from '../../util/AcApDatabaseEdit.js'
import { AcEdOsnapResolver } from '../input/AcEdOsnapResolver.js'
import { AcEdMarkerManager } from '../input/marker/index.js'
import {
  acedHidePenCrosshair,
  acedRefreshPenCrosshair
} from '../input/ui/AcEdStylusHud.js'
import { AcEdBaseView } from '../view/AcEdBaseView.js'
import { AcEdGripPreviewJig } from './AcEdGripPreviewJig.js'

export interface AcEdGripEditTarget {
  entityId: AcDbObjectId
  gripIndex: number
  /** Grip base in the entity's native WCS (model space through a viewport). */
  gripBaseWcs: AcGePoint3dLike
  /**
   * Paper-space viewport the entity was selected through. When set, cursor
   * and osnap points are converted paper↔model around this viewport.
   */
  viewportId?: AcDbObjectId
}

/**
 * Handles an in-progress grip drag: preview on move, commit or cancel on end.
 */
export class AcEdGripEditSession {
  private readonly _view: AcEdBaseView
  private readonly _entity: AcDbEntity
  private readonly _target: AcEdGripEditTarget
  private readonly _jig: AcEdGripPreviewJig
  private readonly _onEnd: () => void
  private readonly _osnapMarkerManager: AcEdMarkerManager
  private readonly _mouseButton: number

  private _finished = false
  private _pendingMoveClient: {
    x: number
    y: number
    isPen: boolean
    isPressed: boolean
  } | null = null
  private _moveRafId: number | null = null

  private _boundMouseMove = (e: MouseEvent) => this.onMouseMove(e)
  private _boundMouseUp = (e: MouseEvent) => this.onMouseUp(e)
  private _boundPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return
    if (e.pointerType === 'pen') {
      this.scheduleMoveSample(
        e.clientX,
        e.clientY,
        true,
        (e.buttons & 1) !== 0
      )
      return
    }
    this.scheduleMoveSample(e.clientX, e.clientY, false, false)
  }
  private _boundPointerUp = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return
    this.commitAt(e)
  }
  private _boundPointerCancel = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return
    this.cancel()
  }
  private _boundKeyDown = (e: KeyboardEvent) => this.onKeyDown(e)

  constructor(
    view: AcEdBaseView,
    entity: AcDbEntity,
    target: AcEdGripEditTarget,
    onEnd: () => void,
    mouseButton = 0
  ) {
    this._view = view
    this._entity = entity
    this._target = target
    this._onEnd = onEnd
    this._mouseButton = mouseButton
    this._osnapMarkerManager = new AcEdMarkerManager(view)
    this._jig = new AcEdGripPreviewJig(
      view,
      entity,
      target.gripIndex,
      target.gripBaseWcs
    )

    document.addEventListener('mousemove', this._boundMouseMove)
    document.addEventListener('mouseup', this._boundMouseUp)
    document.addEventListener('pointermove', this._boundPointerMove)
    document.addEventListener('pointerup', this._boundPointerUp)
    document.addEventListener('pointercancel', this._boundPointerCancel)
    document.addEventListener('keydown', this._boundKeyDown)
  }

  onMouseMove(e: MouseEvent) {
    this.scheduleMoveSample(e.clientX, e.clientY, false, false)
  }

  private scheduleMoveSample(
    clientX: number,
    clientY: number,
    isPen: boolean,
    isPressed: boolean
  ) {
    if (this._finished) return
    this._pendingMoveClient = { x: clientX, y: clientY, isPen, isPressed }
    if (typeof requestAnimationFrame !== 'function') {
      this.flushPendingMoveSample()
      return
    }
    if (this._moveRafId != null) return
    this._moveRafId = requestAnimationFrame(() => {
      this._moveRafId = null
      this.flushPendingMoveSample()
    })
  }

  private flushPendingMoveSample() {
    const sample = this._pendingMoveClient
    this._pendingMoveClient = null
    if (!sample || this._finished) return
    if (sample.isPen) {
      acedRefreshPenCrosshair(
        this._view,
        sample.x,
        sample.y,
        sample.isPressed
      )
    }
    const wcs = this.resolveWcs({
      clientX: sample.x,
      clientY: sample.y
    } as MouseEvent)
    this._jig.update(wcs)
    // Viewport-drilled entities live in model WCS; a paper-layout transient
    // would draw at the wrong place. Skip live preview and commit on mouseup.
    if (this._target.viewportId == null) {
      this._jig.render()
    }
  }

  private cancelPendingMoveSample() {
    if (this._moveRafId != null) {
      cancelAnimationFrame(this._moveRafId)
      this._moveRafId = null
    }
    this._pendingMoveClient = null
  }

  private onMouseUp(e: MouseEvent) {
    if (e.button !== this._mouseButton) return
    this.commitAt(e)
  }

  private commitAt(e: MouseEvent) {
    if (this._finished) return
    this.cancelPendingMoveSample()
    const wcs = this.resolveWcs(e)
    const offset = this._jig.computeOffset(wcs)
    const db = this._entity.database
    if (isEntityOnLockedLayer(db, this._entity)) {
      this.finish()
      return
    }
    acapRunDatabaseEdit(db, 'Grip Edit', () => {
      const entity = db.openEntityForWrite(this._entity)
      if (!entity || isEntityOnLockedLayer(db, entity)) return
      entity.subMoveGripPointsAt([this._target.gripIndex], offset)
      // Dimensions draw from an anonymous block; regenerate it so the edited
      // definition points, text and measurement show up (and undo restores
      // the previous block reference).
      if (entity instanceof AcDbDimension) entity.recomputeDimBlock()
    })
    // Associative-array grips rebuild anonymous-block contents; refresh the
    // drawable so the new item count / spacing appears immediately.
    if (AcDbAssocArrayActionBody.isAssociativeArray(this._entity, db)) {
      this._view.removeEntity(this._entity)
      this._view.addEntity(this._entity)
    }
    this.finish()
  }

  private onKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Escape') return
    e.preventDefault()
    this.cancel()
  }

  cancel() {
    this.finish()
  }

  private finish() {
    if (this._finished) return
    this._finished = true
    this.cancelPendingMoveSample()
    this._jig.end()
    this._osnapMarkerManager.clear()
    this._view.osnapResolver.clearAcquiredCenters()
    acedHidePenCrosshair(this._view)
    document.removeEventListener('mousemove', this._boundMouseMove)
    document.removeEventListener('mouseup', this._boundMouseUp)
    document.removeEventListener('pointermove', this._boundPointerMove)
    document.removeEventListener('pointerup', this._boundPointerUp)
    document.removeEventListener('pointercancel', this._boundPointerCancel)
    document.removeEventListener('keydown', this._boundKeyDown)
    this._onEnd()
  }

  /**
   * Resolves the drag point in the entity's native WCS.
   *
   * The active layout camera yields paper WCS. For viewport drill-through
   * grips that must be compared against a model-space grip base, convert
   * paper→model (and feed osnap paper coords so its own mapper stays coherent).
   */
  private resolveWcs(e: MouseEvent): AcGePoint3dLike {
    const canvasPos = this._view.viewportToCanvas({
      x: e.clientX,
      y: e.clientY
    })
    const paper =
      this._target.viewportId == null && !this._view.isPlanView()
        ? this._view.screenToPlane(canvasPos, this._target.gripBaseWcs)
        : undefined
    const flatPaper = this._view.screenToWorld(canvasPos)
    const cursorPaper = paper ?? { x: flatPaper.x, y: flatPaper.y, z: 0 }

    const mapper =
      this._target.viewportId != null
        ? this._view.getViewportCoordinateMapper(this._target.viewportId)
        : undefined

    const lastPaper = mapper
      ? (() => {
          const p = mapper.modelToPaper(this._target.gripBaseWcs)
          return { x: p.x, y: p.y, z: this._target.gripBaseWcs.z ?? 0 }
        })()
      : this._target.gripBaseWcs

    const snapPoint = this._view.osnapResolver.resolve({
      cursorWcs: cursorPaper,
      lastPoint: lastPaper
    })
    this._osnapMarkerManager.setHintMarkers(
      AcEdOsnapResolver.displayCenterMarks(
        this._view.osnapResolver.acquiredCenterMarks,
        snapPoint
      )
    )

    let paperResult: AcGePoint3dLike
    if (snapPoint) {
      this._osnapMarkerManager.showOrRepositionMarker(
        snapPoint,
        AcEdOsnapResolver.osnapModeToMarkerType(snapPoint.type)
      )
      paperResult = { x: snapPoint.x, y: snapPoint.y, z: snapPoint.z ?? 0 }
    } else {
      this._osnapMarkerManager.hideMarker()
      paperResult = paper ?? { x: cursorPaper.x, y: cursorPaper.y, z: 0 }
    }

    if (!mapper) return paperResult
    const model = mapper.paperToModel(paperResult)
    return { x: model.x, y: model.y, z: paperResult.z ?? 0 }
  }
}
