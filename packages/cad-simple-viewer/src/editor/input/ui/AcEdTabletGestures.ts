/**
 * Multi-finger tap and swipe gesture detector for tablet CAD navigation and
 * editing shortcuts (2-finger tap = Undo, 3-finger tap = Redo,
 * 3-finger swipe down = Quick Delete selected objects).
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
  /** Invoked on a coordinated three-finger downward swipe. */
  onThreeFingerSwipeDown?: () => void
  /** Maximum gesture duration (ms) counted as a tap. Defaults to 230 ms. */
  maxTapDurationMs?: number
  /** Maximum per-finger travel (CSS px) counted as a tap. Defaults to 10 px. */
  maxMovePx?: number
  /** Minimum downward average travel (CSS px) for 3-finger swipe-down. Defaults to 52 px. */
  swipeDownThresholdPx?: number
  /** Maximum swipe duration (ms) for 3-finger swipe-down. Defaults to 650 ms. */
  maxSwipeDurationMs?: number
}

const DEFAULT_MAX_TAP_DURATION_MS = 230
const DEFAULT_MAX_MOVE_PX = 10
const DEFAULT_SWIPE_DOWN_THRESHOLD_PX = 52
const DEFAULT_MAX_SWIPE_DURATION_MS = 650

/**
 * Attaches passive multi-finger tap & swipe recognition to `host.element`.
 *
 * @returns Dispose function removing all attached touch listeners.
 */
export function acedAttachTabletMultiFingerGestures(
  host: AcEdTabletGestureHost
): () => void {
  const maxTapDurationMs = host.maxTapDurationMs ?? DEFAULT_MAX_TAP_DURATION_MS
  const maxMovePx = host.maxMovePx ?? DEFAULT_MAX_MOVE_PX
  const swipeDownThresholdPx =
    host.swipeDownThresholdPx ?? DEFAULT_SWIPE_DOWN_THRESHOLD_PX
  const maxSwipeDurationMs =
    host.maxSwipeDurationMs ?? DEFAULT_MAX_SWIPE_DURATION_MS

  const history = new Map<
    number,
    { startX: number; startY: number; endX: number; endY: number }
  >()
  let startTime = 0
  let maxFingers = 0
  let movedTooFar = false
  let eligible = false

  const reset = () => {
    history.clear()
    startTime = 0
    maxFingers = 0
    movedTooFar = false
    eligible = false
  }

  const onTouchStart = (e: TouchEvent) => {
    if (history.size === 0) {
      eligible = !host.shouldTrigger || host.shouldTrigger()
      startTime = Date.now()
      maxFingers = e.touches.length
      movedTooFar = false
    } else {
      maxFingers = Math.max(maxFingers, e.touches.length)
    }

    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i]
      if (!history.has(touch.identifier)) {
        history.set(touch.identifier, {
          startX: touch.clientX,
          startY: touch.clientY,
          endX: touch.clientX,
          endY: touch.clientY
        })
      }
    }

    if (maxFingers > 3) {
      movedTooFar = true
    }
  }

  const onTouchMove = (e: TouchEvent) => {
    if (!eligible) return
    for (let i = 0; i < e.touches.length; i++) {
      const touch = e.touches[i]
      const record = history.get(touch.identifier)
      if (!record) continue
      record.endX = touch.clientX
      record.endY = touch.clientY
      if (
        !movedTooFar &&
        Math.hypot(
          touch.clientX - record.startX,
          touch.clientY - record.startY
        ) > maxMovePx
      ) {
        movedTooFar = true
      }
    }
  }

  const onTouchEnd = (e: TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i]
      const record = history.get(touch.identifier)
      if (record) {
        record.endX = touch.clientX
        record.endY = touch.clientY
      }
    }
    if (e.touches.length > 0) return

    const fingers = maxFingers
    const didMoveTooFar = movedTooFar
    const elapsed = startTime > 0 ? Date.now() - startTime : Infinity
    const canEval =
      eligible &&
      startTime > 0 &&
      (!host.shouldTrigger || host.shouldTrigger())
    const records = Array.from(history.values())
    reset()

    if (!canEval) return
    if (!didMoveTooFar && elapsed <= maxTapDurationMs) {
      if (fingers === 2) {
        host.onTwoFingerTap?.()
      } else if (fingers === 3) {
        host.onThreeFingerTap?.()
      }
      return
    }

    if (
      fingers === 3 &&
      records.length === 3 &&
      elapsed <= maxSwipeDurationMs &&
      host.onThreeFingerSwipeDown
    ) {
      let sumDx = 0
      let sumDy = 0
      for (const item of records) {
        sumDx += item.endX - item.startX
        sumDy += item.endY - item.startY
      }
      const avgDx = sumDx / 3
      const avgDy = sumDy / 3
      if (avgDy >= swipeDownThresholdPx && avgDy >= Math.abs(avgDx) * 1.35) {
        host.onThreeFingerSwipeDown()
      }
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
