import {
  AcApSettingManager,
  type AcApSettingManagerEventArgs
} from '../../app/AcApSettingManager.js'

/**
 * Viewport-based UI layout detection for responsive viewer chrome.
 *
 * Breakpoints: phone ≤ {@link ML_UI_MOBILE_MAX_WIDTH}px, pad up to
 * {@link ML_UI_COMPACT_MAX_WIDTH}px, desktop above compact max.
 */

/** Max viewport width (px) treated as mobile/narrow UI layout (phones). */
export const ML_UI_MOBILE_MAX_WIDTH = 600
/** Media query matching {@link ML_UI_MOBILE_MAX_WIDTH}. */
export const ML_UI_MOBILE_MEDIA_QUERY = `(max-width: ${ML_UI_MOBILE_MAX_WIDTH}px)`

/**
 * Width (px) of the bottom command/session panel on pad layouts.
 * Phone uses full viewport width (`left: 0; right: 0`).
 *
 * Keep in sync with `.ml-mobile-cmd-panel` in {@link AcUiMobileSessionPanel}.
 */
export const ML_UI_SESSION_PANEL_WIDTH = 440

/**
 * Horizontal inset (px) so the pad session panel does not touch the
 * viewport edges (`max-width: calc(100vw - inset)`).
 */
export const ML_UI_SESSION_PANEL_INSET = 24

/** CSS `max-width` for the pad session panel and layout-width dialogs. */
export const ML_UI_SESSION_PANEL_MAX_WIDTH = `calc(100vw - ${ML_UI_SESSION_PANEL_INSET}px)`

/**
 * Z-index for screen-space stroke canvases (measure / markup lines, arcs,
 * fills). Kept below capsule labels; see {@link ML_UI_Z_CANVAS_HTML_OVERLAY}.
 *
 * Must match `.ml-html-canvas` in `@mlightcad/three-renderer`.
 */
export const ML_UI_Z_CANVAS_HTML_STROKE = 1

/**
 * Z-index for world-anchored HTML labels (CSS2D measure / markup capsules)
 * and the UCS triad overlay.
 *
 * Above stroke canvases ({@link ML_UI_Z_CANVAS_HTML_STROKE}); below command
 * line, mobile chrome, draw-style toolbar, and modal dialogs.
 */
export const ML_UI_Z_CANVAS_HTML_OVERLAY = 2

/**
 * Z-index for the desktop floating command line.
 *
 * Above canvas HTML overlays ({@link ML_UI_Z_CANVAS_HTML_OVERLAY}) so the UCS
 * triad never paints over the command bar; below mobile chrome / session
 * accessories (`40`+).
 */
export const ML_UI_Z_COMMAND_LINE = 5

/**
 * Z-index for the desktop draw-style toolbar overlay.
 *
 * Above mobile command chrome (`40`); below modal dialogs (`10050`).
 */
export const ML_UI_Z_DRAW_STYLE_TOOLBAR = 45

/**
 * Z-index for the floating shortcut toolbar (undo/redo/erase + selection extensions).
 *
 * Above draw-style session chrome; below modal dialogs.
 */
export const ML_UI_Z_SHORTCUT_TOOLBAR = 46

/**
 * Z-index for the mobile entity-pick cancel button (below message / status bar).
 */
export const ML_UI_Z_ENTITY_PICK_CANCEL = 47

/**
 * Z-index for the built-in notification bell / panel.
 *
 * Above shortcut / entity-pick chrome; below modal dialogs (~10050).
 */
export const ML_UI_Z_NOTIFICATION = 48

/** Whether the current viewport matches the narrow mobile UI layout. */
export function acedIsMobileUiLayout(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.(ML_UI_MOBILE_MEDIA_QUERY).matches ?? false
}

/** Max viewport width (px) for compact app-shell layout (e.g. collapsible sidebars). */
export const ML_UI_COMPACT_MAX_WIDTH = 960

/** Media query matching {@link ML_UI_COMPACT_MEDIA_QUERY}. */
export const ML_UI_COMPACT_MEDIA_QUERY = `(max-width: ${ML_UI_COMPACT_MAX_WIDTH}px)`

/** Whether the current viewport matches the compact app-shell layout. */
export function acedIsCompactUiLayout(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.(ML_UI_COMPACT_MEDIA_QUERY).matches ?? false
}

/**
 * Media query matching a coarse *primary* pointer (typical phones and pads).
 *
 * Uses `pointer`, not `any-pointer`, so a mouse-first laptop with a touch
 * screen (`pointer: fine` + `any-pointer: coarse`) stays desktop.
 */
export const ML_UI_COARSE_POINTER_MEDIA_QUERY = '(pointer: coarse)'

const MOBILE_OR_PAD_UA =
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i

/**
 * Whether the browser looks like a phone or pad, independent of viewport width.
 *
 * Covers landscape / wide tablets that exceed {@link ML_UI_COMPACT_MAX_WIDTH},
 * including iPadOS which reports as Macintosh with a touch screen.
 * Coarse-pointer detection uses the primary pointer only; see
 * {@link ML_UI_COARSE_POINTER_MEDIA_QUERY}.
 */
export function acedIsHandheldDevice(): boolean {
  if (typeof navigator === 'undefined') return false
  const nav = navigator as Navigator & { msMaxTouchPoints?: number }
  if (MOBILE_OR_PAD_UA.test(nav.userAgent || '')) return true
  if (nav.platform === 'MacIntel' && (nav.maxTouchPoints ?? 0) > 1) return true
  if (typeof window === 'undefined') return false
  return window.matchMedia?.(ML_UI_COARSE_POINTER_MEDIA_QUERY).matches ?? false
}

/**
 * Coarse UI layout kind derived from viewport width.
 *
 * - `phone`: {@link ML_UI_MOBILE_MAX_WIDTH} and below
 * - `pad`: between mobile and {@link ML_UI_COMPACT_MAX_WIDTH}
 * - `desktop`: above compact max width
 */
export type AcEdUiLayoutKind = 'phone' | 'pad' | 'desktop'

/**
 * Returns the current UI layout kind from viewport width media queries.
 *
 * @returns `'phone'`, `'pad'`, or `'desktop'`.
 */
export function acedGetUiLayout(): AcEdUiLayoutKind {
  if (acedIsMobileUiLayout()) return 'phone'
  if (acedIsCompactUiLayout()) return 'pad'
  return 'desktop'
}

/**
 * Effective UI workspace mode (`'desktop'` or `'tablet'`), honoring any
 * explicit user override in {@link AcApSettingManager.uiMode}.
 */
export function acedGetEffectiveUiMode(): 'desktop' | 'tablet' {
  const override = AcApSettingManager.instance.uiMode
  if (override === 'tablet') return 'tablet'
  if (override === 'desktop') return 'desktop'
  return acedGetUiLayout() !== 'desktop' || acedIsHandheldDevice()
    ? 'tablet'
    : 'desktop'
}

/**
 * Whether the UI should behave as phone or pad: explicit `'tablet'` mode,
 * or in `'auto'` mode a compact viewport / handheld touch device.
 */
export function acedIsMobileOrPadUi(): boolean {
  return acedGetEffectiveUiMode() === 'tablet'
}

const AUTO_PEN_LOCK_DURATION_MS = 2000
let lastPenActivityAt = -Infinity
let tabletAdditiveSelection = false
let tabletBoxOnceMode = false
const tabletSelectionStateListeners = new Set<() => void>()

function notifyTabletSelectionStateListeners(): void {
  for (const listener of tabletSelectionStateListeners) {
    listener()
  }
}

/**
 * Records recent stylus (`pen`) input so `tabletAutoPenLock` can temporarily
 * guard against accidental palm/finger touches.
 */
export function acedNotifyPenActivity(): void {
  lastPenActivityAt =
    typeof performance !== 'undefined' ? performance.now() : Date.now()
}

/**
 * Whether `tabletAutoPenLock` is currently suppressing single-finger picks
 * because the stylus was active recently.
 */
export function acedIsAutoPenTouchGuard(): boolean {
  if (acedGetEffectiveUiMode() !== 'tablet') return false
  if (!AcApSettingManager.instance.tabletAutoPenLock) return false
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
  return now - lastPenActivityAt <= AUTO_PEN_LOCK_DURATION_MS
}

/**
 * Whether tablet pure-pen guard is active: fingers only pan/zoom while stylus
 * (`pen`) draws and picks (includes explicit `tabletPenOnlyMode` and timed
 * `tabletAutoPenLock`).
 */
export function acedIsPenOnlyTouchGuard(): boolean {
  return (
    acedGetEffectiveUiMode() === 'tablet' &&
    (AcApSettingManager.instance.tabletPenOnlyMode || acedIsAutoPenTouchGuard())
  )
}

/** Whether tablet additive/toggle multi-selection mode is active. */
export function acedIsTabletAdditiveSelection(): boolean {
  return tabletAdditiveSelection
}

/** Toggles tablet additive/toggle multi-selection mode. */
export function acedSetTabletAdditiveSelection(enabled: boolean): void {
  const next = Boolean(enabled)
  if (tabletAdditiveSelection === next) return
  tabletAdditiveSelection = next
  notifyTabletSelectionStateListeners()
}

/** Whether single-shot immediate touch box selection mode is armed. */
export function acedIsTabletBoxOnceMode(): boolean {
  return tabletBoxOnceMode
}

/** Arms or clears single-shot immediate touch box selection mode. */
export function acedSetTabletBoxOnceMode(enabled: boolean): void {
  const next = Boolean(enabled)
  if (tabletBoxOnceMode === next) return
  tabletBoxOnceMode = next
  notifyTabletSelectionStateListeners()
}

/** Subscribes to transient tablet selection-mode changes (`additive` / `boxOnce`). */
export function acedSubscribeTabletSelectionState(
  listener: () => void
): () => void {
  tabletSelectionStateListeners.add(listener)
  return () => {
    tabletSelectionStateListeners.delete(listener)
  }
}

/**
 * Whether the desktop floating command line should be hidden.
 *
 * Phone layouts always hide it (commands start from the toolbar). Pad and
 * other handheld UIs hide it while an input session is active; explicit
 * `'tablet'` mode hides it unless `tabletFallbackCommandLine` is toggled on.
 *
 * @param sessionActive - True while {@link AcEdInputManager} is acquiring input.
 */
export function acedShouldHideDesktopCommandLine(
  sessionActive: boolean
): boolean {
  const override = AcApSettingManager.instance.uiMode
  if (override === 'desktop') return false
  if (override === 'tablet') {
    if (sessionActive) return true
    return !AcApSettingManager.instance.tabletFallbackCommandLine
  }
  if (acedIsMobileUiLayout()) return true
  return sessionActive && acedIsMobileOrPadUi()
}

let lastPointerType = ''
let pointerTrackerAttached = false

function ensurePointerTrackerAttached(): void {
  if (pointerTrackerAttached || typeof window === 'undefined') return
  pointerTrackerAttached = true
  window.addEventListener(
    'pointerdown',
    event => {
      if (event.pointerType) {
        lastPointerType = event.pointerType
      }
    },
    { capture: true, passive: true }
  )
}

if (typeof window !== 'undefined') {
  ensurePointerTrackerAttached()
}

/**
 * Records the active pointer type explicitly (for synthetic pointer dispatches
 * or view-level listeners that run without window capture propagation).
 */
export function acedSetLastPointerType(pointerType: string): void {
  lastPointerType = pointerType
}

/**
 * Whether programmatic focus onto `<input>` fields should be suppressed so OS
 * virtual keyboards do not pop up repeatedly during drawing commands on touch
 * or stylus devices.
 */
export function acedShouldSuppressSoftKeyboardFocus(): boolean {
  ensurePointerTrackerAttached()
  if (acedIsMobileOrPadUi()) return true
  return lastPointerType === 'touch' || lastPointerType === 'pen'
}

/**
 * Subscribes to viewport layout-kind changes (media queries and `uiMode` setting).
 *
 * @param listener - Invoked whenever {@link acedGetUiLayout} or effective mode changes.
 * @returns Unsubscribe function; no-op when `matchMedia` is unavailable.
 */
export function acedSubscribeUiLayout(
  listener: (kind: AcEdUiLayoutKind) => void
): () => void {
  const hasMatchMedia = typeof window.matchMedia === 'function'
  const mobileQuery = hasMatchMedia
    ? window.matchMedia(ML_UI_MOBILE_MEDIA_QUERY)
    : null
  const compactQuery = hasMatchMedia
    ? window.matchMedia(ML_UI_COMPACT_MEDIA_QUERY)
    : null
  let current = hasMatchMedia ? acedGetUiLayout() : 'desktop'
  let currentEffective = acedGetEffectiveUiMode()

  const notify = () => {
    const next = hasMatchMedia ? acedGetUiLayout() : 'desktop'
    const nextEffective = acedGetEffectiveUiMode()
    if (next === current && nextEffective === currentEffective) return
    current = next
    currentEffective = nextEffective
    listener(next)
  }

  const onSettingModified = (args: AcApSettingManagerEventArgs) => {
    if (args.key === 'uiMode') notify()
  }

  mobileQuery?.addEventListener('change', notify)
  compactQuery?.addEventListener('change', notify)
  AcApSettingManager.instance.events.modified.addEventListener(onSettingModified)

  return () => {
    mobileQuery?.removeEventListener('change', notify)
    compactQuery?.removeEventListener('change', notify)
    AcApSettingManager.instance.events.modified.removeEventListener(
      onSettingModified
    )
  }
}
