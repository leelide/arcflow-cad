import { acedIsPenOnlyTouchGuard } from '../../global/AcEdUiLayout.js'
import { acedClearDomSelection } from './AcEdCanvasTouchCalloutGuard.js'
import {
  ACED_TOUCH_POINT_LONG_PRESS_MS,
  acedArmTouchMouseGuard,
  acedShouldIgnoreCompatMouse,
  acedSinkFollowingClick,
  AcEdTouchPointSession
} from './AcEdTouchPointSession.js'

/**
 * Host callbacks for {@link acedAttachMobileBoxGesture}.
 *
 * Gesture: hold still past {@link ACED_TOUCH_POINT_LONG_PRESS_MS} to lock the
 * first corner, drag the rubber band, release to commit the second corner.
 * Movement before the timer aborts into pan. A short tap never starts a box.
 */
export interface AcEdMobileBoxGestureHost {
  /** Element that receives pointer / touch events (usually the canvas). */
  element: HTMLElement
  /**
   * When provided, pointer-down is ignored unless this returns true
   * (for example idle selection, or pan mode on phone/pad).
   */
  shouldStart?: () => boolean
  /**
   * Long-press fired: first corner is locked at this client sample.
   * Caller should disable navigation and show the preview rect.
   */
  onActivate: (clientX: number, clientY: number) => void
  /** Finger moved while the box is active. */
  onMove: (clientX: number, clientY: number) => void
  /**
   * Finger up after activate.
   *
   * @param moved - False when the release is still within the click threshold
   *   of the first corner (degenerate box).
   */
  onBoxEnd: (clientX: number, clientY: number, moved: boolean) => void
  /** Short tap (no long-press). Optional; omit when taps should be ignored. */
  onTap?: (clientX: number, clientY: number) => void
  /** Double tap (two consecutive short taps within 350ms and 24px). */
  onDoubleTap?: (clientX: number, clientY: number) => void
  /** Called when an active box is aborted (`pointercancel` after activate). */
  onAbort?: () => void
  /** Enable / disable view navigation (OrbitControls) during the box drag. */
  setNavigationEnabled?: (enabled: boolean) => void
  /**
   * Client-pixel distance treated as a click rather than a box.
   * Defaults to 8 CSS pixels.
   */
  clickThresholdPx?: number
  /**
   * Long-press delay (ms) before box selection activates; defaults to
   * {@link ACED_TOUCH_POINT_LONG_PRESS_MS}.
   */
  longPressMs?: () => number
  /**
   * When returning true, dragging >= 6 CSS px activates box selection
   * immediately without waiting for long-press.
   */
  immediateBox?: () => boolean
}

const DOUBLE_TAP_MAX_DELAY_MS = 260
const DOUBLE_TAP_MAX_DISTANCE_PX = 16

/**
 * Attaches a mobile long-press → drag → release box gesture to `host.element`.
 *
 * @returns Dispose function that removes listeners and cancels any in-flight
 *   gesture.
 */
export function acedAttachMobileBoxGesture(
  host: AcEdMobileBoxGestureHost
): () => void {
  const session = new AcEdTouchPointSession()
  const clickThreshold = host.clickThresholdPx ?? 8
  let activated = false
  let immediateActive = false
  let startClientX = 0
  let startClientY = 0
  let downClientX = 0
  let downClientY = 0
  let capturePointerId: number | null = null
  let lastTapTime = 0
  let lastTapClientX = 0
  let lastTapClientY = 0

  const restoreNavigation = () => {
    host.setNavigationEnabled?.(true)
  }

  const clearCapture = () => {
    if (capturePointerId == null) return
    try {
      if (host.element.hasPointerCapture(capturePointerId)) {
        host.element.releasePointerCapture(capturePointerId)
      }
    } catch {
      // Pointer may already be released.
    }
    capturePointerId = null
  }

  const finishCompat = () => {
    acedArmTouchMouseGuard()
    acedSinkFollowingClick()
  }

  const resetGesture = () => {
    const wasActivated = activated
    activated = false
    immediateActive = false
    lastTapTime = 0
    session.cancel()
    clearCapture()
    restoreNavigation()
    if (wasActivated) host.onAbort?.()
  }

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== 'touch' || e.button !== 0) return
    if (acedIsPenOnlyTouchGuard()) return
    if (session.phase !== 'idle') {
      resetGesture()
      return
    }
    if (host.shouldStart && !host.shouldStart()) return
    e.preventDefault()
    acedArmTouchMouseGuard()
    activated = false
    immediateActive = host.immediateBox?.() === true
    downClientX = e.clientX
    downClientY = e.clientY
    const longPressDelay = host.longPressMs?.() ?? ACED_TOUCH_POINT_LONG_PRESS_MS
    session.start(
      e.pointerId,
      e.clientX,
      e.clientY,
      () => {
        activated = true
        startClientX = session.x
        startClientY = session.y
        acedClearDomSelection()
        host.setNavigationEnabled?.(false)
        capturePointerId = e.pointerId
        try {
          host.element.setPointerCapture(e.pointerId)
        } catch {
          capturePointerId = null
        }
        host.onActivate(session.x, session.y)
      },
      longPressDelay
    )
  }

  const applyMove = (clientX: number, clientY: number) => {
    if (immediateActive && !activated) {
      if (Math.hypot(clientX - downClientX, clientY - downClientY) >= 6) {
        session.promoteToLoupe()
        if (activated) {
          host.onMove(clientX, clientY)
        }
        return 'continue' as const
      }
      session.move(clientX, clientY, false)
      return 'continue' as const
    }
    const moved = session.move(clientX, clientY, true)
    if (moved === 'panning') {
      clearCapture()
      restoreNavigation()
      return 'panning' as const
    }
    if (!activated || !session.isLoupe) return 'continue' as const
    host.onMove(clientX, clientY)
    return 'continue' as const
  }

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return
    if (e.pointerId !== session.pointerId) return
    applyMove(e.clientX, e.clientY)
  }

  const complete = (
    clientX: number,
    clientY: number,
    commit: boolean,
    pointerId: number
  ) => {
    if (session.phase === 'idle') return
    if (pointerId !== session.pointerId) return

    const wasActivated = activated
    const startX = startClientX
    const startY = startClientY
    const action = commit
      ? session.end()
      : (session.cancel(), 'ignore' as const)
    activated = false
    immediateActive = false
    clearCapture()
    restoreNavigation()
    finishCompat()

    if (!commit || action === 'ignore') {
      lastTapTime = 0
      if (wasActivated) host.onAbort?.()
      return
    }

    if (wasActivated) {
      lastTapTime = 0
      const dx = clientX - startX
      const dy = clientY - startY
      const moved = Math.hypot(dx, dy) >= clickThreshold
      host.onBoxEnd(clientX, clientY, moved)
      return
    }
    const now = Date.now()
    const isDoubleTap =
      lastTapTime > 0 &&
      now - lastTapTime <= DOUBLE_TAP_MAX_DELAY_MS &&
      Math.hypot(clientX - lastTapClientX, clientY - lastTapClientY) <=
        DOUBLE_TAP_MAX_DISTANCE_PX
    host.onTap?.(clientX, clientY)
    if (isDoubleTap) {
      lastTapTime = 0
      host.onDoubleTap?.(clientX, clientY)
    } else {
      lastTapTime = now
      lastTapClientX = clientX
      lastTapClientY = clientY
    }
  }

  const onPointerUp = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return
    complete(e.clientX, e.clientY, true, e.pointerId)
  }

  const onPointerCancel = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return
    if (session.phase === 'idle') return
    if (e.pointerId !== session.pointerId) return
    // Still waiting for long-press: keep the gesture alive (Chrome/Safari
    // synthesize pointercancel for OS long-press). After activate, cancel.
    if (!activated && session.isPicking) {
      clearCapture()
      finishCompat()
      return
    }
    complete(e.clientX, e.clientY, false, e.pointerId)
  }

  const onTouchStart = (e: TouchEvent) => {
    if (session.phase === 'idle') return
    if (e.touches.length !== 1) {
      resetGesture()
      return
    }
    e.preventDefault()
  }

  const onTouchMove = (e: TouchEvent) => {
    if (!session.isPicking) return
    if (e.touches.length !== 1) {
      resetGesture()
      return
    }
    const touch = e.touches[0] ?? e.changedTouches[0]
    if (!touch) return
    const result = applyMove(touch.clientX, touch.clientY)
    if (result === 'panning') return
    if (!session.isLoupe) return
    e.preventDefault()
  }

  const onTouchEnd = (e: TouchEvent) => {
    if (session.phase === 'idle') return
    if (e.touches.length > 0) return
    const touch = e.changedTouches[0]
    if (!touch) return
    complete(touch.clientX, touch.clientY, true, session.pointerId)
  }

  const onContextMenu = (e: MouseEvent) => {
    if (session.phase === 'idle' && !acedShouldIgnoreCompatMouse()) return
    e.preventDefault()
    e.stopImmediatePropagation()
  }

  const touchListenerOptions: AddEventListenerOptions = { passive: false }
  host.element.addEventListener('pointerdown', onPointerDown)
  host.element.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerCancel)
  host.element.addEventListener(
    'touchstart',
    onTouchStart,
    touchListenerOptions
  )
  window.addEventListener('touchmove', onTouchMove, touchListenerOptions)
  window.addEventListener('touchend', onTouchEnd)
  host.element.addEventListener('contextmenu', onContextMenu, true)

  return () => {
    resetGesture()
    host.element.removeEventListener('pointerdown', onPointerDown)
    host.element.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerCancel)
    host.element.removeEventListener('touchstart', onTouchStart)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('touchend', onTouchEnd)
    host.element.removeEventListener('contextmenu', onContextMenu, true)
  }
}

/** Re-export so callers can document the long-press delay without a second import. */
export { ACED_TOUCH_POINT_LONG_PRESS_MS }
