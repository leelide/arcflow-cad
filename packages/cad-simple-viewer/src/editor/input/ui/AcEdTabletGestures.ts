/**
 * Multi-finger tap gesture detector for tablet CAD navigation and editing
 * shortcuts (two-finger tap = Undo, three-finger tap = Redo).
 *
 * Uses passive touch listeners so native pinch-to-zoom and two-finger pan
 * remain completely uninterrupted whenever fingers travel past the tap radius.
 */

export interface AcEdTabletGestureHost {
  /** Element receiving touch events (typically the CAD canvas). */
  element: HTMLElement
  /**
   * Optional predicate evaluated at gesture start and end; returning `false`
   * suppresses callbacks (e.g. desktop mode, active command, or open modal).
   */
  shouldTrigger?: () => boolean
  /** Invoked on a clean two-finger tap. */
  onTwoFingerTap?: () => void
  /** Invoked on a clean three-finger tap. */
  onThreeFingerTap?: () => void
  /** Maximum gesture duration (ms) counted as a tap. Defaults to 340 ms. */
  maxTapDurationMs?: number
  /** Maximum per-finger travel (CSS px) counted as a tap. Defaults to 18 px. */
  maxMovePx?: number
}

const DEFAULT_MAX_TAP_DURATION_MS = 340
const DEFAULT_MAX_MOVE_PX = 18

/**
 * Attaches passive multi-finger tap recognition to `host.element`.
 *
 * @returns Dispose function removing all attached touch listeners.
 */
export function acedAttachTabletMultiFingerGestures(
  host: AcEdTabletGestureHost
): () => void {
  const maxTapDurationMs = host.maxTapDurationMs ?? DEFAULT_MAX_TAP_DURATION_MS
  const maxMovePx = host.maxMovePx ?? DEFAULT_MAX_MOVE_PX

  const starts = new Map<number, { x: number; y: number }>()
  let startTime = 0
  let maxFingers = 0
  let movedTooFar = false
  let eligible = false

  const reset = () => {
    starts.clear()
    startTime = 0
    maxFingers = 0
    movedTooFar = false
    eligible = false
  }

  const onTouchStart = (e: TouchEvent) => {
    if (starts.size === 0) {
      eligible = !host.shouldTrigger || host.shouldTrigger()
      startTime = Date.now()
      maxFingers = e.touches.length
      movedTooFar = false
    } else {
      maxFingers = Math.max(maxFingers, e.touches.length)
    }

    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i]
      if (!starts.has(touch.identifier)) {
        starts.set(touch.identifier, { x: touch.clientX, y: touch.clientY })
      }
    }

    if (maxFingers > 3) {
      movedTooFar = true
    }
  }

  const onTouchMove = (e: TouchEvent) => {
    if (!eligible || movedTooFar) return
    for (let i = 0; i < e.touches.length; i++) {
      const touch = e.touches[i]
      const origin = starts.get(touch.identifier)
      if (!origin) continue
      if (
        Math.hypot(touch.clientX - origin.x, touch.clientY - origin.y) >
        maxMovePx
      ) {
        movedTooFar = true
        return
      }
    }
  }

  const onTouchEnd = (e: TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      starts.delete(e.changedTouches[i].identifier)
    }
    if (e.touches.length > 0) return

    const fingers = maxFingers
    const canFire =
      eligible &&
      !movedTooFar &&
      startTime > 0 &&
      Date.now() - startTime <= maxTapDurationMs &&
      (!host.shouldTrigger || host.shouldTrigger())
    reset()

    if (!canFire) return
    if (fingers === 2) {
      host.onTwoFingerTap?.()
    } else if (fingers === 3) {
      host.onThreeFingerTap?.()
    }
  }

  const onTouchCancel = () => {
    reset()
  }

  const passiveOpts: AddEventListenerOptions = { passive: true }
  host.element.addEventListener('touchstart', onTouchStart, passiveOpts)
  host.element.addEventListener('touchmove', onTouchMove, passiveOpts)
  host.element.addEventListener('touchend', onTouchEnd, passiveOpts)
  host.element.addEventListener('touchcancel', onTouchCancel, passiveOpts)

  return () => {
    reset()
    host.element.removeEventListener('touchstart', onTouchStart)
    host.element.removeEventListener('touchmove', onTouchMove)
    host.element.removeEventListener('touchend', onTouchEnd)
    host.element.removeEventListener('touchcancel', onTouchCancel)
  }
}
