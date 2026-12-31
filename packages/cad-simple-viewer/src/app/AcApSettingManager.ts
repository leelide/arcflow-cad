import {
  AcCmEventManager,
  AcDbOsnapMode,
  acdbOsnapModesToMask,
  log
} from '@mlightcad/data-model'

import {
  acapDefaultMouseBindings,
  AcApMouseBindingError,
  AcApMouseBindings,
  acapResolveMouseBindings
} from './AcApMouseBindings.js'
import {
  acapDefaultTouchNavigation3d,
  acapResolveTouchNavigation3d,
  type AcApTouchNavigation3d,
  AcApTouchNavigationError
} from './AcApTouchNavigation.js'

/**
 * Font mappings for CAD text rendering.
 *
 * Maps original font names to replacement font names when the original
 * font is not available in the system.
 *
 * @example
 * ```typescript
 * const fontMapping: AcApFontMapping = {
 *   'AutoCAD Font': 'Arial',
 *   'SimSun': 'Microsoft YaHei'
 * };
 * ```
 */
export type AcApFontMapping = Record<string, string>

/** Rendering detail retained while the view is moving. */
export type AcApNavigationQuality = 'performance' | 'balanced' | 'quality'

/** Visual style of the drawing grid. */
export type AcApGridStyle = 'lines' | 'dots'

/** Preferred UI layout / interaction mode (`'auto'` follows device/viewport). */
export type AcApUiMode = 'auto' | 'desktop' | 'tablet'

/** Preferred placement of the unified compact tablet action bar. */
export type AcApTabletDockPosition = 'left' | 'top'

/** Preferred dock side of the tablet command/dimension input session panel. */
export type AcApTabletSessionPanelSide = 'left' | 'right' | 'bottom'

/** Preferred stylus point-commit workflow in tablet mode. */
export type AcApTabletPenPickMode = 'drag-release' | 'two-step'

/** Preferred gesture for quick-deleting selected objects on tablet. */
export type AcApTabletDeleteGesture =
  | 'both'
  | 'three-finger-swipe-down'
  | 'pen-scribble'
  | 'off'

/** Preferred placement of the Tablet Select/Pan/Pen-Mode quick strip. */
export type AcApTabletNavPlacement = 'floating' | 'docked'

/** Preferred layout direction of the independent Tablet Select/Pan/Pen-Mode strip. */
export type AcApTabletNavOrientation = 'horizontal' | 'vertical'

/** Preferred action when pressing the stylus barrel/side button on tablet. */
export type AcApTabletPenBarrelAction =
  | 'none'
  | 'confirm'
  | 'toggle-ortho'
  | 'toggle-osnap'

/**
 * Configuration settings for the CAD application.
 *
 * Contains various UI and rendering preferences that can be persisted
 * and modified during runtime.
 */
export interface AcApSettings {
  /** Whether debug mode is enabled for development features */
  isDebug: boolean
  /** Whether the command line interface is visible */
  isShowCommandLine: boolean
  /** Whether coordinate display is visible */
  isShowCoordinate: boolean
  /** Whether entity info card is visible */
  isShowEntityInfo: boolean
  /** Whether language selector is visible */
  isShowLanguageSelector: boolean
  /** Whether the command ribbon is visible */
  isShowRibbon: boolean
  /** Whether the toolbar is visible */
  isShowToolbar: boolean
  /**
   * Whether the floating shortcut toolbar (undo/redo/erase) is preferred.
   * Displayed only on handheld devices; desktop browsers ignore this flag
   * regardless of viewport width.
   */
  isShowShortCutToolbar: boolean
  /**
   * Whether the ViewCube compass overlay is preferred in model space
   * (AutoCAD-style NAVVCUBE / Show Compass preference). Displayed only on
   * desktop browsers; handheld devices ignore this flag regardless of
   * viewport width.
   */
  isShowViewCubeCompass: boolean
  /** Whether performance statistics are displayed */
  isShowStats: boolean
  /**
   * Detail retained while panning and orbiting. Defaults to `quality` so
   * annotations stay visible during middle-button pan; choose `performance`
   * or `balanced` to temporarily hide small objects while gesturing.
   */
  navigationQuality: AcApNavigationQuality
  /** Mouse gestures for selecting, navigating and confirming commands. */
  mouseBindings: AcApMouseBindings
  /** Independent one- and two-finger gestures while orbiting in 3D. */
  touchNavigation3d: AcApTouchNavigation3d
  /** Font mapping configuration for text rendering */
  fontMapping: AcApFontMapping
  /**
   * Automatic default fallback font used when a CAD font is missing or left
   * unselected (defaults to `'simsun'` for Traditional & Simplified CJK).
   */
  defaultFallbackFont: string
  /** Object snap modes */
  osnapModes: number
  /** When true, never show the mobile precise point-pick tutorial again. */
  hideTouchPointTutorial: boolean
  /**
   * ISO date (`YYYY-MM-DD`) for which the tutorial is snoozed via
   * "don't remind me today". Cleared automatically when the date passes.
   */
  touchPointTutorialSnoozeDate: string | null
  /**
   * When true (default), touch long-press point picks use a simulated mouse
   * crosshair above the finger so the fingertip does not obscure the sample.
   * When false, the pick sample is the finger contact. In both modes a long
   * press still shows the magnifier loupe around the active sample.
   */
  useSimulatedMouseOnTouch: boolean
  /**
   * Custom 24-bit RGB (`0xRRGGBB`) background color for model space, or
   * `null` to use the drawing / default color (`0x000000`).
   */
  modelSpaceBgColor: number | null
  /**
   * Custom 24-bit RGB (`0xRRGGBB`) background color for paper space sheets, or
   * `null` to use the drawing / default color (`0xffffff`).
   */
  paperSpaceBgColor: number | null
  /** Whether the drawing grid is displayed. */
  gridEnabled: boolean
  /** Primary grid spacing along X in drawing units. */
  gridSpacingX: number
  /** Primary grid spacing along Y in drawing units. */
  gridSpacingY: number
  /** Interval (in grid cells) between major grid lines. */
  gridMajorInterval: number
  /** Visual rendering style of the drawing grid. */
  gridStyle: AcApGridStyle
  /** Custom grid color (`0xRRGGBB`), or `null` for automatic contrast. */
  gridColor: number | null
  /** Whether the grid is also displayed in Paper Space layouts. */
  gridShowInPaperSpace: boolean
  /**
   * UI workspace mode (`'auto'`, `'desktop'`, or `'tablet'`).
   * `'tablet'` enables the clean touch/stylus workspace with Radial Disc.
   */
  uiMode: AcApUiMode
  /** Whether the context-aware floating Radial Disc is shown in tablet mode. */
  tabletRadialDiscEnabled: boolean
  /**
   * Whether multi-finger/double-tap tablet shortcut gestures (2-finger tap
   * Undo, 3-finger tap Redo, double-tap empty canvas Zoom Extents) are active.
   */
  tabletGestureShortcuts: boolean
  /**
   * When true in tablet mode, touch fingers only pan/zoom while stylus (`pen`)
   * handles drawing and selection.
   */
  tabletPenOnlyMode: boolean
  /**
   * Whether the backup command line is visible inside tablet mode.
   */
  tabletFallbackCommandLine: boolean
  /**
   * Preferred position of the unified tablet action bar (`'left'` rail or
   * `'top'` slim horizontal strip).
   */
  tabletDockPosition: AcApTabletDockPosition
  /**
   * Stylus pick commit workflow:
   * - `'drag-release'`: pen down shows centered crosshair & rubber-band,
   *   drag snaps live, pen up commits (dragging off-canvas cancels).
   * - `'two-step'`: first pen tap/drag stages a target reticle at the snapped
   *   point; tapping near it again or pressing Confirm commits it.
   */
  tabletPenPickMode: AcApTabletPenPickMode
  /**
   * When true, tablet floating palettes (Layers / Properties) open in an
   * ultra-compact single-row card layout with narrower drawer width.
   */
  tabletSheetCompact: boolean
  /**
   * When true in tablet mode, point picks after a base point (e.g. LINE next
   * point) stage direction/angle first instead of committing immediately on lift,
   * so users can toggle OSNAP/ORTHO or type exact distance before drawing.
   */
  tabletStageDirectionOnBasePoint: boolean
  /** Gesture shortcut for quick-deleting selected objects in tablet mode. */
  tabletDeleteGesture: AcApTabletDeleteGesture
  /** Free-dragged X offset (CSS px) for the tablet dock, or null for docked anchor. */
  tabletDockX: number | null
  /** Free-dragged Y offset (CSS px) for the tablet dock, or null for docked anchor. */
  tabletDockY: number | null
  /** Scale multiplier (`0.75`..`1.35`) applied to the tablet quick dock. */
  tabletDockScale: number
  /** Whether Select/Pan/Drop-Mode lives on a movable pod or docked in the toolbar. */
  tabletNavPlacement: AcApTabletNavPlacement
  /** Orientation (`'horizontal'` or `'vertical'`) of the movable Select/Pan/Drop pod. */
  tabletNavOrientation: AcApTabletNavOrientation
  /** Free-dragged X coordinate (CSS px) for the Select/Pan/Drop pod, or null for default anchor. */
  tabletNavX: number | null
  /** Free-dragged Y coordinate (CSS px) for the Select/Pan/Drop pod, or null for default anchor. */
  tabletNavY: number | null
  /** Whether double-tapping empty canvas triggers Zoom Extents on tablet. */
  tabletDoubleTapZoomEnabled: boolean
  /** Long-press delay (ms) for touch box selection and snap loupe (`200`..`600`). */
  tabletBoxLongPressMs: number
  /** When true, drag-release stylus picks with an active OSNAP point commit directly instead of staging direction. */
  tabletDirectCommitOnOsnap: boolean
  /** When true, recent stylus activity temporarily suppresses single-finger canvas picks/points. */
  tabletAutoPenLock: boolean
  /** Action bound to the stylus barrel/side button during commands. */
  tabletPenBarrelAction: AcApTabletPenBarrelAction
  /** Whether unsaved drawings are periodically backed up to IndexedDB as recoverable drafts. */
  tabletAutoDraftEnabled: boolean
  /** Whether non-plotting (No-Plot) layers are drawn by default when opening drawings. */
  tabletDrawNoPlotLayers: boolean
  /** Preferred side of the tablet command & dimension input panel (`'right' | 'left' | 'bottom'`). */
  tabletSessionPanelSide: AcApTabletSessionPanelSide
}

/**
 * Options for {@link AcApSettingManager.set} and {@link AcApSettingManager.apply}.
 */
export interface AcApSettingWriteOptions {
  /**
   * When `true` (default), the change is stored as a user preference and
   * written to localStorage. When `false`, the change is a session-only
   * override that does not touch localStorage (use for host layout / scene
   * defaults such as hiding the command line on mobile).
   */
  persist?: boolean
}

/**
 * Options for {@link AcApSettingManager.configure}.
 */
export interface AcApSettingManagerConfigureOptions {
  /** Host-provided defaults, overridden by user and session settings. */
  defaults?: Partial<AcApSettings>
  /**
   * localStorage key used for user preferences. Defaults to `'settings'`.
   * Call before the first settings read/write so products on the same origin
   * do not share preferences.
   */
  storageKey?: string
}

const DEFAULT_CJK_FONT_MAPPING: AcApFontMapping = {
  pmingliu: 'simsun',
  PMingLiU: 'simsun',
  PMINGLIU: 'simsun',
  'pmingliu.ttc': 'simsun',
  新細明體: 'simsun',
  mingliu: 'simsun',
  MingLiU: 'simsun',
  MINGLIU: 'simsun',
  'mingliu.ttc': 'simsun',
  細明體: 'simsun',
  mingliu_hkscs: 'simsun',
  'pmingliu-extb': 'simsun',
  'mingliu-extb': 'simsun',
  'dfkai-sb': 'simsun',
  'DFKai-SB': 'simsun',
  'DFKAI-SB': 'simsun',
  標楷體: 'simsun',
  kaiu: 'simsun',
  KaiU: 'simsun',
  'PMingLiU-ExtB': 'simsun',
  'MingLiU-ExtB': 'simsun',
  細明體_HKSCS: 'simsun',
  新細明體_HKSCS: 'simsun',
  simsun: 'simsun',
  SimSun: 'simsun',
  SIMSUN: 'simsun',
  nsimsun: 'simsun',
  NSimSun: 'simsun',
  NSIMSUN: 'simsun',
  'simsun.ttc': 'simsun',
  新宋體: 'simsun',
  新宋体: 'simsun',
  宋體: 'simsun',
  宋体: 'simsun',
  stsong: 'simsun',
  STSong: 'simsun',
  'songti tc': 'simsun',
  'songti sc': 'simsun',
  'arial unicode ms': 'simsun',
  'microsoft jhenghei': 'msyh',
  'Microsoft JhengHei': 'msyh',
  'microsoft jhenghei ui': 'msyh',
  'Microsoft JhengHei UI': 'msyh',
  'microsoft jhenghei bold': 'msyh',
  'Microsoft JhengHei Bold': 'msyh',
  'microsoft jhenghei light': 'msyh',
  'Microsoft JhengHei Light': 'msyh',
  'microsoft jhenghei ui bold': 'msyh',
  'microsoft jhenghei ui light': 'msyh',
  microsoftjhenghei: 'msyh',
  msjh: 'msyh',
  MSJH: 'msyh',
  'msjh.ttc': 'msyh',
  'msjh.ttf': 'msyh',
  msjhbd: 'msyh',
  'msjhbd.ttc': 'msyh',
  msjhl: 'msyh',
  'msjhl.ttc': 'msyh',
  微軟正黑體: 'msyh',
  '微軟正黑體 Bold': 'msyh',
  '微軟正黑體 Light': 'msyh',
  '微軟正黑體 UI': 'msyh',
  微軟正黑: 'msyh',
  正黑體: 'msyh',
  正黑: 'msyh',
  msyhbd: 'msyh',
  msyhl: 'msyh',
  'microsoft yahei': 'msyh',
  'Microsoft YaHei': 'msyh',
  'microsoft yahei bold': 'msyh',
  'Microsoft YaHei Bold': 'msyh',
  'microsoft yahei light': 'msyh',
  微軟雅黑: 'msyh',
  微软雅黑: 'msyh',
  dfkaisb: 'simsun',
  biaukai: 'simsun',
  BiauKai: 'simsun',
  標楷: 'simsun',
  '新細明體-ExtB': 'simsun',
  '細明體-ExtB': 'simsun',
  simhei: 'msyh',
  SimHei: 'msyh',
  SIMHEI: 'msyh',
  黑體: 'msyh',
  黑体: 'msyh',
  heiti: 'msyh',
  'heiti tc': 'msyh',
  'heiti sc': 'msyh',
  'pingfang tc': 'msyh',
  'pingfang sc': 'msyh',
  'noto sans tc': 'msyh',
  'noto sans sc': 'msyh',
  'noto sans cjk tc': 'msyh',
  'noto sans cjk sc': 'msyh',
  'noto serif tc': 'simsun',
  'noto serif sc': 'simsun',
  'noto serif cjk tc': 'simsun',
  'noto serif cjk sc': 'simsun',
  'source han sans tc': 'msyh',
  'source han sans sc': 'msyh',
  思源黑體: 'msyh',
  思源黑体: 'msyh',
  思源宋體: 'simsun',
  思源宋体: 'simsun',
  simkai: 'simkai',
  SimKai: 'simkai',
  kaiti: 'simkai',
  KaiTi: 'simkai',
  'kaiti tc': 'simkai',
  'kaiti sc': 'simkai',
  楷體: 'simkai',
  楷体: 'simkai',
  simfang: 'simfang',
  SimFang: 'simfang',
  fangsong: 'simfang',
  FangSong: 'simfang',
  stfangso: 'simfang',
  仿宋: 'simfang',
  仿宋體: 'simfang',
  仿宋体: 'simfang',
  chineset: 'chineset',
  CHINESET: 'chineset',
  'chineset.shx': 'chineset',
  tpe: 'chineset',
  TPE: 'chineset',
  taipei: 'chineset',
  TAIPEI: 'chineset',
  taipeis: 'chineset',
  taipeiw: 'chineset',
  china: 'chineset',
  CHINA: 'chineset',
  chinesebig: 'chineset',
  etcad: 'chineset',
  big5: 'chineset',
  BIG5: 'chineset',
  hztxt1: 'gbcbig',
  HZTXT1: 'gbcbig',
  hzdx: 'gbcbig',
  HZDX: 'gbcbig',
  gbhzfs: 'gbcbig',
  GBHZFS: 'gbcbig',
  tssdchn: 'gbcbig',
  TSSDCHN: 'gbcbig',
  hztxtb: 'gbcbig',
  HZTXTB: 'gbcbig',
  gbeitc: 'gbcbig',
  GBEITC: 'gbcbig',
  'gbcbig.shx': 'gbcbig',
  'hztxt.shx': 'hztxt'
}

/** Default values for all application settings */
const DEFAULT_VALUES: AcApSettings = {
  isDebug: false,
  isShowCommandLine: true,
  isShowCoordinate: true,
  isShowEntityInfo: false,
  isShowLanguageSelector: true,
  isShowRibbon: true,
  isShowToolbar: true,
  isShowShortCutToolbar: true,
  isShowViewCubeCompass: true,
  isShowStats: false,
  navigationQuality: 'quality',
  mouseBindings: acapDefaultMouseBindings(),
  touchNavigation3d: acapDefaultTouchNavigation3d(),
  fontMapping: { ...DEFAULT_CJK_FONT_MAPPING },
  defaultFallbackFont: 'simsun',
  osnapModes: acdbOsnapModesToMask([
    AcDbOsnapMode.EndPoint,
    AcDbOsnapMode.MidPoint,
    AcDbOsnapMode.Center,
    AcDbOsnapMode.Quadrant,
    AcDbOsnapMode.Intersection,
    AcDbOsnapMode.Nearest
  ]),
  hideTouchPointTutorial: false,
  touchPointTutorialSnoozeDate: null,
  useSimulatedMouseOnTouch: true,
  modelSpaceBgColor: null,
  paperSpaceBgColor: null,
  gridEnabled: false,
  gridSpacingX: 10,
  gridSpacingY: 10,
  gridMajorInterval: 5,
  gridStyle: 'lines',
  gridColor: null,
  gridShowInPaperSpace: false,
  uiMode: 'auto',
  tabletRadialDiscEnabled: false,
  tabletGestureShortcuts: true,
  tabletPenOnlyMode: false,
  tabletFallbackCommandLine: false,
  tabletDockPosition: 'left',
  tabletPenPickMode: 'drag-release',
  tabletSheetCompact: true,
  tabletStageDirectionOnBasePoint: true,
  tabletDeleteGesture: 'both',
  tabletDockX: null,
  tabletDockY: null,
  tabletDockScale: 1,
  tabletNavPlacement: 'floating',
  tabletNavOrientation: 'horizontal',
  tabletNavX: null,
  tabletNavY: null,
  tabletDoubleTapZoomEnabled: true,
  tabletBoxLongPressMs: 320,
  tabletDirectCommitOnOsnap: true,
  tabletAutoPenLock: false,
  tabletPenBarrelAction: 'confirm',
  tabletAutoDraftEnabled: true,
  tabletDrawNoPlotLayers: false,
  tabletSessionPanelSide: 'right'
}

function normalizeGridSpacingValue(value: unknown, fallback = 10): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n) || n <= 0) return fallback
  return Math.min(1e6, Math.max(1e-4, n))
}

function normalizeGridMajorIntervalValue(value: unknown, fallback = 5): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n) || n < 1) return fallback
  return Math.min(100, Math.max(1, Math.round(n)))
}

function normalizeGridStyleValue(value: unknown): AcApGridStyle {
  return value === 'dots' ? 'dots' : 'lines'
}

function normalizeOptionalRgbColor(value: unknown): number | null {
  if (value == null) return null
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return null
  return Math.trunc(n) & 0xffffff
}

function normalizeUiModeValue(value: unknown): AcApUiMode {
  if (value === 'desktop' || value === 'tablet') return value
  return 'auto'
}

function normalizeTabletDockPositionValue(
  value: unknown
): AcApTabletDockPosition {
  return value === 'top' ? 'top' : 'left'
}

function normalizeTabletSessionPanelSide(
  value: unknown
): AcApTabletSessionPanelSide {
  if (value === 'left' || value === 'bottom') return value
  return 'right'
}

function normalizeTabletPenPickModeValue(value: unknown): AcApTabletPenPickMode {
  return value === 'two-step' ? 'two-step' : 'drag-release'
}

function normalizeTabletDeleteGestureValue(
  value: unknown
): AcApTabletDeleteGesture {
  if (
    value === 'three-finger-swipe-down' ||
    value === 'pen-scribble' ||
    value === 'off'
  ) {
    return value
  }
  return 'both'
}

function normalizeTabletDockCoord(value: unknown): number | null {
  if (value == null) return null
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return null
  return Math.max(0, Math.round(n))
}

function normalizeTabletDockScale(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return 1
  return Math.min(1.35, Math.max(0.75, Math.round(n * 100) / 100))
}

function normalizeTabletNavPlacement(value: unknown): AcApTabletNavPlacement {
  return value === 'docked' ? 'docked' : 'floating'
}

function normalizeTabletNavOrientation(
  value: unknown
): AcApTabletNavOrientation {
  return value === 'vertical' ? 'vertical' : 'horizontal'
}

function normalizeTabletBoxLongPressMs(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return 320
  return Math.min(600, Math.max(200, Math.round(n)))
}

function normalizeTabletPenBarrelAction(
  value: unknown
): AcApTabletPenBarrelAction {
  if (
    value === 'none' ||
    value === 'toggle-ortho' ||
    value === 'toggle-osnap'
  ) {
    return value
  }
  return 'confirm'
}

/** Default localStorage key for persisting user preferences */
const DEFAULT_SETTINGS_LS_KEY = 'settings'

/**
 * Maps the pre-ribbon `isShowMainMenu` key onto `isShowRibbon`, and drops
 * obsolete keys such as `isShowFileName` (filename is always shown on the
 * ribbon header now).
 *
 * Older builds persisted `isShowMainMenu`. After the main menu was replaced
 * by the command ribbon, that preference should keep hiding (or showing)
 * the ribbon for the same users.
 *
 * @param stored - Parsed localStorage object; not mutated.
 * @returns A copy with `isShowRibbon` filled in and obsolete keys removed.
 */
export function migrateStoredSettings(stored: Record<string, unknown>): {
  settings: Record<string, unknown>
  migrated: boolean
} {
  const next = { ...stored }
  let migrated = false
  if (!('isShowRibbon' in next) && typeof next.isShowMainMenu === 'boolean') {
    next.isShowRibbon = next.isShowMainMenu
    migrated = true
  }
  if ('isShowMainMenu' in next) {
    delete next.isShowMainMenu
    migrated = true
  }
  if ('isShowFileName' in next) {
    delete next.isShowFileName
    migrated = true
  }
  if ('navigationPerformance' in next) {
    if (
      !('navigationQuality' in next) &&
      typeof next.navigationPerformance === 'boolean'
    ) {
      next.navigationQuality = next.navigationPerformance
        ? 'performance'
        : 'quality'
    }
    delete next.navigationPerformance
    migrated = true
  }
  for (const key of [
    'ucsIconVisible',
    'ucsIconOpacity',
    // Brief preview flag superseded by navigationQuality alone.
    'isNavigationLodEnabled'
  ]) {
    if (key in next) {
      delete next[key]
      migrated = true
    }
  }
  return { settings: next, migrated }
}

/**
 * Event arguments for settings modification events.
 *
 * @template T - The settings type, defaults to AcApSettings
 */
export interface AcApSettingManagerEventArgs<
  T extends AcApSettings = AcApSettings
> {
  /** The setting key that was modified */
  key: keyof T
  /** The new value of the setting */
  value: unknown
}

/**
 * Singleton settings manager for the CAD application.
 *
 * Settings resolve in four layers (later wins):
 * 1. Built-in defaults
 * 2. Host defaults supplied through `configure`
 * 3. User preferences from localStorage
 * 4. Session overrides (host layout; not persisted)
 *
 * Only the user layer is written to localStorage. Use
 * `{ persist: false }` for scene-specific layout so it does not leak into
 * other products or later visits on the same origin.
 *
 * @template T - The settings interface type, defaults to AcApSettings
 *
 * @example
 * ```typescript
 * // Isolate this product's preferences on a shared origin
 * AcApSettingManager.configure({
 *   storageKey: 'mlightcad.settings.mobile-embed'
 * })
 *
 * // Host layout: hide command line for this session only
 * AcApSettingManager.instance.apply(
 *   { isShowCommandLine: false },
 *   { persist: false }
 * )
 *
 * // User preference: persists across visits
 * AcApSettingManager.instance.set('isShowToolbar', false)
 * ```
 */
export class AcApSettingManager<T extends AcApSettings = AcApSettings> {
  /** Singleton instance */
  private static _instance?: AcApSettingManager

  /** localStorage key for the user preference layer */
  private static _storageKey = DEFAULT_SETTINGS_LS_KEY
  private static _defaults: Partial<AcApSettings> = {}

  /** Events fired when settings are modified */
  public readonly events = {
    /** Fired when any setting is modified */
    modified: new AcCmEventManager<AcApSettingManagerEventArgs<T>>()
  }

  /** User preferences loaded from / written to localStorage */
  private _user: Partial<T> = {}

  /** Session-only overrides (host layout); never written to localStorage */
  private _session: Partial<T> = {}

  /**
   * Configures the settings manager before the first read/write.
   *
   * Prefer calling this at host startup so each product on the same origin
   * can use its own localStorage key. If an instance already exists, user
   * prefs are reloaded from the new key and session overrides are cleared.
   *
   * @param options - Configuration options
   */
  static configure(options: AcApSettingManagerConfigureOptions): void {
    if (options.defaults != null) {
      const defaults = { ...options.defaults }
      if (defaults.mouseBindings !== undefined) {
        defaults.mouseBindings = acapResolveMouseBindings(
          defaults.mouseBindings
        )
      }
      if (defaults.touchNavigation3d !== undefined) {
        defaults.touchNavigation3d = acapResolveTouchNavigation3d(
          defaults.touchNavigation3d
        )
      }
      this._defaults = defaults
    }
    if (options.storageKey != null && options.storageKey !== '') {
      this._storageKey = options.storageKey
    }
    if (this._instance) {
      this._instance.reloadFromStorage()
    }
  }

  /**
   * Gets the singleton instance of the settings manager.
   *
   * Creates a new instance if one doesn't exist yet.
   *
   * @returns The singleton settings manager instance
   */
  static get instance() {
    if (!this._instance) {
      this._instance = new AcApSettingManager()
    }
    return this._instance
  }

  /**
   * Resets singleton state for unit tests.
   *
   * @internal
   */
  static resetInstanceForTesting(): void {
    this._instance = undefined
    this._storageKey = DEFAULT_SETTINGS_LS_KEY
    this._defaults = {}
  }

  private constructor() {
    this.reloadFromStorage()
  }

  /**
   * Reloads the user preference layer from localStorage and clears session
   * overrides.
   */
  private reloadFromStorage(): void {
    this._user = this.readUserFromStorage()
    this._session = {}
  }

  /**
   * Reads and migrates user preferences from the configured storage key.
   *
   * @returns Partial user settings (may be empty)
   */
  private readUserFromStorage(): Partial<T> {
    if (typeof localStorage === 'undefined') {
      return {}
    }
    const raw = localStorage.getItem(AcApSettingManager._storageKey)
    if (raw == null) {
      return {}
    }
    let stored: Record<string, unknown>
    try {
      stored = JSON.parse(raw) as Record<string, unknown>
    } catch {
      return {}
    }
    const migration = migrateStoredSettings(stored)
    const migrated = migration.settings
    let didMigrate = migration.migrated
    if (migrated.mouseBindings !== undefined) {
      try {
        migrated.mouseBindings = acapResolveMouseBindings(
          migrated.mouseBindings
        )
      } catch (error) {
        if (!(error instanceof AcApMouseBindingError)) throw error
        log.warn(
          'Invalid saved mouse bindings; using the configured defaults',
          error
        )
        delete migrated.mouseBindings
        didMigrate = true
      }
    }
    if (migrated.touchNavigation3d !== undefined) {
      try {
        migrated.touchNavigation3d = acapResolveTouchNavigation3d(
          migrated.touchNavigation3d
        )
      } catch (error) {
        if (!(error instanceof AcApTouchNavigationError)) throw error
        log.warn(
          'Invalid saved 3D touch navigation; using the configured defaults',
          error
        )
        delete migrated.touchNavigation3d
        didMigrate = true
      }
    }
    if (migrated.uiMode !== undefined) {
      const normalized = normalizeUiModeValue(migrated.uiMode)
      if (migrated.uiMode !== normalized) {
        migrated.uiMode = normalized
        didMigrate = true
      }
    }
    if (migrated.tabletDockPosition !== undefined) {
      const normalized = normalizeTabletDockPositionValue(
        migrated.tabletDockPosition
      )
      if (migrated.tabletDockPosition !== normalized) {
        migrated.tabletDockPosition = normalized
        didMigrate = true
      }
    }
    if (migrated.tabletPenPickMode !== undefined) {
      const normalized = normalizeTabletPenPickModeValue(
        migrated.tabletPenPickMode
      )
      if (migrated.tabletPenPickMode !== normalized) {
        migrated.tabletPenPickMode = normalized
        didMigrate = true
      }
    }
    if (migrated.tabletBoxLongPressMs !== undefined) {
      const normalized = normalizeTabletBoxLongPressMs(
        migrated.tabletBoxLongPressMs
      )
      if (migrated.tabletBoxLongPressMs !== normalized) {
        migrated.tabletBoxLongPressMs = normalized
        didMigrate = true
      }
    }
    if (migrated.tabletPenBarrelAction !== undefined) {
      const normalized = normalizeTabletPenBarrelAction(
        migrated.tabletPenBarrelAction
      )
      if (migrated.tabletPenBarrelAction !== normalized) {
        migrated.tabletPenBarrelAction = normalized
        didMigrate = true
      }
    }
    if (didMigrate) {
      localStorage.setItem(
        AcApSettingManager._storageKey,
        JSON.stringify(migrated)
      )
    }
    return migrated as Partial<T>
  }

  /**
   * Writes only the user preference layer to localStorage.
   */
  private persistUser(): void {
    if (typeof localStorage === 'undefined') {
      return
    }
    localStorage.setItem(
      AcApSettingManager._storageKey,
      JSON.stringify(this._user)
    )
  }

  /**
   * Merges defaults, user prefs, and session overrides into effective settings.
   *
   * @returns A new effective settings object
   */
  private computeEffective(): T {
    const effective = {
      ...DEFAULT_VALUES,
      ...AcApSettingManager._defaults,
      ...this._user,
      ...this._session
    } as T
    effective.fontMapping = {
      ...DEFAULT_VALUES.fontMapping,
      ...(AcApSettingManager._defaults.fontMapping ?? {}),
      ...(this._user.fontMapping ?? {}),
      ...(this._session.fontMapping ?? {})
    }
    return effective
  }

  /**
   * Sets a setting value.
   *
   * By default the change is persisted as a user preference. Pass
   * `{ persist: false }` for a session-only override that does not touch
   * localStorage.
   *
   * Fires a modified event after the setting is updated.
   *
   * @template K - The setting key type
   * @param key - The setting key to modify
   * @param value - The new value for the setting
   * @param options - Optional write options (`persist` defaults to `true`)
   *
   * @example
   * ```typescript
   * settings.set('isShowToolbar', false);
   * settings.set('isShowCommandLine', false, { persist: false });
   * ```
   */
  set<K extends keyof T>(
    key: K,
    value: T[K],
    options?: AcApSettingWriteOptions
  ) {
    const resolvedValue =
      key === 'mouseBindings'
        ? (acapResolveMouseBindings(value) as T[K])
        : key === 'touchNavigation3d'
          ? (acapResolveTouchNavigation3d(value) as T[K])
          : key === 'gridSpacingX' || key === 'gridSpacingY'
            ? (normalizeGridSpacingValue(value) as T[K])
            : key === 'gridMajorInterval'
              ? (normalizeGridMajorIntervalValue(value) as T[K])
              : key === 'gridStyle'
                ? (normalizeGridStyleValue(value) as T[K])
                : key === 'modelSpaceBgColor' ||
                    key === 'paperSpaceBgColor' ||
                    key === 'gridColor'
                  ? (normalizeOptionalRgbColor(value) as T[K])
                  : key === 'uiMode'
                    ? (normalizeUiModeValue(value) as T[K])
                    : key === 'tabletBoxLongPressMs'
                      ? (normalizeTabletBoxLongPressMs(value) as T[K])
                      : key === 'tabletPenBarrelAction'
                        ? (normalizeTabletPenBarrelAction(value) as T[K])
                        : value
    const persist = options?.persist !== false
    this._session[key] = resolvedValue
    if (persist) {
      this._user[key] = resolvedValue
      this.persistUser()
    }
    this.events.modified.dispatch({
      key: key,
      value: resolvedValue
    })
  }

  /**
   * Applies multiple setting values at once.
   *
   * Each changed key fires a separate `modified` event so existing listeners
   * keep working without a batch API.
   *
   * @param partial - Settings to update
   * @param options - Optional write options (`persist` defaults to `true`)
   *
   * @example
   * ```typescript
   * settings.apply(
   *   { isShowCommandLine: false, isShowCoordinate: false },
   *   { persist: false }
   * )
   * ```
   */
  apply(partial: Partial<T>, options?: AcApSettingWriteOptions) {
    for (const key of Object.keys(partial) as Array<keyof T>) {
      const value = partial[key]
      if (value !== undefined) {
        this.set(key, value as T[keyof T], options)
      }
    }
  }

  /**
   * Removes a session-only override so the effective value falls back to
   * user preferences / defaults.
   *
   * @template K - The setting key type
   * @param key - The setting key whose session override should be cleared
   */
  clearSessionOverride<K extends keyof T>(key: K): void {
    if (!Object.prototype.hasOwnProperty.call(this._session, key)) {
      return
    }
    delete this._session[key]
    this.events.modified.dispatch({
      key,
      value: this.get(key)
    })
  }

  /**
   * Gets a setting value.
   *
   * Returns the effective value (defaults ← user ← session).
   *
   * @template K - The setting key type
   * @param key - The setting key to retrieve
   * @returns The setting value
   *
   * @example
   * ```typescript
   * const isDebug = settings.get('isDebug');
   * const fontMapping = settings.get('fontMapping');
   * ```
   */
  get<K extends keyof T>(key: K) {
    return this.settings[key]
  }

  /**
   * Toggles a boolean setting value.
   *
   * Only works with boolean settings. The caller should ensure the setting is boolean.
   * The toggle is persisted as a user preference.
   *
   * @template K - The setting key type
   * @param key - The boolean setting key to toggle
   *
   * @example
   * ```typescript
   * settings.toggle('isDebug');        // false -> true
   * settings.toggle('isShowToolbar');  // true -> false
   * ```
   */
  toggle<K extends keyof T>(key: K) {
    const value = this.get(key)
    // @ts-expect-error The caller should guarantee the correct feature name passed to this function
    this.set(key, !value)
  }

  /**
   * Gets whether debug mode is enabled.
   *
   * @returns True if debug mode is enabled
   */
  get isDebug() {
    return this.get('isDebug')
  }

  /**
   * Sets whether debug mode is enabled.
   *
   * @param value - True to enable debug mode
   */
  set isDebug(value: boolean) {
    this.set('isDebug', value)
  }

  /**
   * Gets whether the command line is visible.
   *
   * @returns True if command line should be shown
   */
  get isShowCommandLine() {
    return this.get('isShowCommandLine')
  }

  /**
   * Sets whether the command line is visible.
   *
   * @param value - True to show the command line
   */
  set isShowCommandLine(value: boolean) {
    this.set('isShowCommandLine', value)
  }

  /**
   * Gets whether coordinate display is visible.
   *
   * @returns True if coordinates should be displayed
   */
  get isShowCoordinate() {
    return this.get('isShowCoordinate')
  }

  /**
   * Sets whether coordinate display is visible.
   *
   * @param value - True to show coordinates
   */
  set isShowCoordinate(value: boolean) {
    this.set('isShowCoordinate', value)
  }

  /**
   * Gets whether entity info card is visible.
   *
   * @returns True if entity info card should be displayed
   */
  get isShowEntityInfo() {
    return this.get('isShowEntityInfo')
  }

  /**
   * Sets whether entity info card is visible.
   *
   * @param value - True to show entity info card
   */
  set isShowEntityInfo(value: boolean) {
    this.set('isShowEntityInfo', value)
  }

  /**
   * Gets whether language selector is visible.
   *
   * @returns True if language selector should be displayed
   */
  get isShowLanguageSelector() {
    return this.get('isShowLanguageSelector')
  }

  /**
   * Sets whether language selector is visible.
   *
   * @param value - True to show language selector
   */
  set isShowLanguageSelector(value: boolean) {
    this.set('isShowLanguageSelector', value)
  }

  /**
   * Gets whether the command ribbon is visible.
   *
   * @returns True if the ribbon should be shown
   */
  get isShowRibbon() {
    return this.get('isShowRibbon')
  }

  /**
   * Sets whether the command ribbon is visible.
   *
   * @param value - True to show the ribbon
   */
  set isShowRibbon(value: boolean) {
    this.set('isShowRibbon', value)
  }

  /**
   * Gets whether the toolbar is visible.
   *
   * @returns True if toolbar should be shown
   */
  get isShowToolbar() {
    return this.get('isShowToolbar')
  }

  /**
   * Sets whether the toolbar is visible.
   *
   * @param value - True to show the toolbar
   */
  set isShowToolbar(value: boolean) {
    this.set('isShowToolbar', value)
  }

  /**
   * Gets the shortcut-toolbar preference (honored only on handheld devices).
   *
   * @returns True if the shortcut toolbar preference is on
   */
  get isShowShortCutToolbar() {
    return this.get('isShowShortCutToolbar')
  }

  /**
   * Sets the shortcut-toolbar preference (honored only on handheld devices).
   *
   * @param value - True to prefer showing the shortcut toolbar on handhelds
   */
  set isShowShortCutToolbar(value: boolean) {
    this.set('isShowShortCutToolbar', value)
  }

  /**
   * Gets the ViewCube compass preference (honored only on desktop browsers).
   *
   * @returns True if the compass preference is on
   */
  get isShowViewCubeCompass() {
    return this.get('isShowViewCubeCompass')
  }

  /**
   * Sets the ViewCube compass preference (honored only on desktop browsers).
   *
   * @param value - True to prefer showing the compass on desktop
   */
  set isShowViewCubeCompass(value: boolean) {
    this.set('isShowViewCubeCompass', value)
  }

  /**
   * Gets whether performance statistics are displayed.
   *
   * @returns True if stats should be shown
   */
  get isShowStats() {
    return this.get('isShowStats')
  }

  /**
   * Sets whether performance statistics are displayed.
   *
   * @param value - True to show stats
   */
  set isShowStats(value: boolean) {
    this.set('isShowStats', value)
  }

  /**
   * Gets the retained rendering detail during pan and orbit.
   *
   * @returns The selected navigation quality
   */
  get navigationQuality() {
    return this.get('navigationQuality')
  }

  /**
   * Sets the retained rendering detail during pan and orbit.
   *
   * @param value - The selected navigation quality
   */
  set navigationQuality(value: AcApNavigationQuality) {
    this.set('navigationQuality', value)
  }

  /**
   * Gets the font mapping configuration.
   *
   * @returns The current font mapping
   */
  get fontMapping() {
    return this.get('fontMapping')
  }

  /**
   * Sets the font mapping configuration.
   *
   * @param value - The new font mapping
   */
  set fontMapping(value: AcApFontMapping) {
    this.set('fontMapping', value)
  }

  /**
   * Sets a single font mapping entry.
   *
   * @param originalFont - The original font name
   * @param mappedFont - The replacement font name
   */
  setFontMapping(originalFont: string, mappedFont: string) {
    const mapping = {
      ...(this.get('fontMapping') as AcApFontMapping)
    }
    mapping[originalFont] = mappedFont
    this.set('fontMapping', mapping)
  }

  /**
   * Default automatic fallback font used when a drawing font is missing
   * or left unselected (`'simsun'` by default).
   */
  get defaultFallbackFont(): string {
    const raw = this.get('defaultFallbackFont')
    const trimmed = typeof raw === 'string' ? raw.trim() : ''
    return trimmed || 'simsun'
  }

  set defaultFallbackFont(value: string) {
    const trimmed = typeof value === 'string' ? value.trim() : ''
    this.set('defaultFallbackFont', trimmed || 'simsun')
  }

  /**
   * Gets the object snapping configuration.
   *
   * @returns The current object snapping configuration.
   */
  get osnapModes() {
    return this.get('osnapModes')
  }

  /**
   * Sets the object snapping configuration.
   *
   * @param value - The new object snapping configuration.
   */
  set osnapModes(value: number) {
    this.set('osnapModes', value)
  }

  /** Gets custom model space background RGB color (`null` = default). */
  get modelSpaceBgColor() {
    return this.get('modelSpaceBgColor')
  }

  /** Sets custom model space background RGB color (`null` = default). */
  set modelSpaceBgColor(value: number | null) {
    this.set('modelSpaceBgColor', value)
  }

  /** Gets custom paper space background RGB color (`null` = default). */
  get paperSpaceBgColor() {
    return this.get('paperSpaceBgColor')
  }

  /** Sets custom paper space background RGB color (`null` = default). */
  set paperSpaceBgColor(value: number | null) {
    this.set('paperSpaceBgColor', value)
  }

  /** Gets whether the drawing grid is enabled. */
  get gridEnabled() {
    return this.get('gridEnabled')
  }

  /** Sets whether the drawing grid is enabled. */
  set gridEnabled(value: boolean) {
    this.set('gridEnabled', value)
  }

  /** Gets primary X spacing of the drawing grid. */
  get gridSpacingX() {
    return this.get('gridSpacingX')
  }

  /** Sets primary X spacing of the drawing grid. */
  set gridSpacingX(value: number) {
    this.set('gridSpacingX', value)
  }

  /** Gets primary Y spacing of the drawing grid. */
  get gridSpacingY() {
    return this.get('gridSpacingY')
  }

  /** Sets primary Y spacing of the drawing grid. */
  set gridSpacingY(value: number) {
    this.set('gridSpacingY', value)
  }

  /** Gets major grid line interval. */
  get gridMajorInterval() {
    return this.get('gridMajorInterval')
  }

  /** Sets major grid line interval. */
  set gridMajorInterval(value: number) {
    this.set('gridMajorInterval', value)
  }

  /** Gets grid display style (`'lines'` or `'dots'`). */
  get gridStyle() {
    return this.get('gridStyle')
  }

  /** Sets grid display style (`'lines'` or `'dots'`). */
  set gridStyle(value: AcApGridStyle) {
    this.set('gridStyle', value)
  }

  /** Gets custom grid RGB color (`null` = auto contrast). */
  get gridColor() {
    return this.get('gridColor')
  }

  /** Sets custom grid RGB color (`null` = auto contrast). */
  set gridColor(value: number | null) {
    this.set('gridColor', value)
  }

  /** Gets whether the grid is displayed in Paper Space layouts. */
  get gridShowInPaperSpace() {
    return this.get('gridShowInPaperSpace')
  }

  /** Sets whether the grid is displayed in Paper Space layouts. */
  set gridShowInPaperSpace(value: boolean) {
    this.set('gridShowInPaperSpace', value)
  }

  /** Gets preferred UI workspace mode (`'auto' | 'desktop' | 'tablet'`). */
  get uiMode() {
    return this.get('uiMode')
  }

  /** Sets preferred UI workspace mode (`'auto' | 'desktop' | 'tablet'`). */
  set uiMode(value: AcApUiMode) {
    this.set('uiMode', value)
  }

  /** Gets whether the floating Radial Disc is enabled in tablet mode. */
  get tabletRadialDiscEnabled() {
    return this.get('tabletRadialDiscEnabled')
  }

  /** Sets whether the floating Radial Disc is enabled in tablet mode. */
  set tabletRadialDiscEnabled(value: boolean) {
    this.set('tabletRadialDiscEnabled', value)
  }

  /** Gets whether multi-finger/double-tap tablet gestures are active. */
  get tabletGestureShortcuts() {
    return this.get('tabletGestureShortcuts')
  }

  /** Sets whether multi-finger/double-tap tablet gestures are active. */
  set tabletGestureShortcuts(value: boolean) {
    this.set('tabletGestureShortcuts', value)
  }

  /** Gets whether touch fingers only pan/zoom while stylus draws. */
  get tabletPenOnlyMode() {
    return this.get('tabletPenOnlyMode')
  }

  /** Sets whether touch fingers only pan/zoom while stylus draws. */
  set tabletPenOnlyMode(value: boolean) {
    this.set('tabletPenOnlyMode', value)
  }

  /** Gets whether the backup command line is open in tablet mode. */
  get tabletFallbackCommandLine() {
    return this.get('tabletFallbackCommandLine')
  }

  /** Sets whether the backup command line is open in tablet mode. */
  set tabletFallbackCommandLine(value: boolean) {
    this.set('tabletFallbackCommandLine', value)
  }

  /** Gets the unified tablet action bar placement (`'left'` or `'top'`). */
  get tabletDockPosition() {
    return this.get('tabletDockPosition')
  }

  /** Sets the unified tablet action bar placement (`'left'` or `'top'`). */
  set tabletDockPosition(value: AcApTabletDockPosition) {
    this.set('tabletDockPosition', normalizeTabletDockPositionValue(value))
  }

  /** Gets the stylus point-pick commit mode (`'drag-release'` or `'two-step'`). */
  get tabletPenPickMode() {
    return this.get('tabletPenPickMode')
  }

  /** Sets the stylus point-pick commit mode (`'drag-release'` or `'two-step'`). */
  set tabletPenPickMode(value: AcApTabletPenPickMode) {
    this.set('tabletPenPickMode', normalizeTabletPenPickModeValue(value))
  }

  /** Gets whether tablet floating palettes use ultra-compact sizing. */
  get tabletSheetCompact() {
    return this.get('tabletSheetCompact')
  }

  /** Sets whether tablet floating palettes use ultra-compact sizing. */
  set tabletSheetCompact(value: boolean) {
    this.set('tabletSheetCompact', Boolean(value))
  }

  /** Gets whether post-base-point picks stage direction/distance before commit on tablet. */
  get tabletStageDirectionOnBasePoint() {
    return this.get('tabletStageDirectionOnBasePoint')
  }

  /** Sets whether post-base-point picks stage direction/distance before commit on tablet. */
  set tabletStageDirectionOnBasePoint(value: boolean) {
    this.set('tabletStageDirectionOnBasePoint', Boolean(value))
  }

  /** Gets the active tablet quick-delete selection gesture mode. */
  get tabletDeleteGesture() {
    return this.get('tabletDeleteGesture')
  }

  /** Sets the active tablet quick-delete selection gesture mode. */
  set tabletDeleteGesture(value: AcApTabletDeleteGesture) {
    this.set('tabletDeleteGesture', normalizeTabletDeleteGestureValue(value))
  }

  /** Gets the custom free-dragged dock X coordinate (`null` = docked). */
  get tabletDockX() {
    return this.get('tabletDockX')
  }

  /** Sets the custom free-dragged dock X coordinate (`null` = docked). */
  set tabletDockX(value: number | null) {
    this.set('tabletDockX', normalizeTabletDockCoord(value))
  }

  /** Gets the custom free-dragged dock Y coordinate (`null` = docked). */
  get tabletDockY() {
    return this.get('tabletDockY')
  }

  /** Sets the custom free-dragged dock Y coordinate (`null` = docked). */
  set tabletDockY(value: number | null) {
    this.set('tabletDockY', normalizeTabletDockCoord(value))
  }

  /** Gets the tablet dock scale (`0.75`..`1.35`). */
  get tabletDockScale() {
    return this.get('tabletDockScale')
  }

  /** Sets the tablet dock scale (`0.75`..`1.35`). */
  set tabletDockScale(value: number) {
    this.set('tabletDockScale', normalizeTabletDockScale(value))
  }

  /** Gets placement of the Select/Pan/Drop controls (`'floating'` or `'docked'`). */
  get tabletNavPlacement() {
    return this.get('tabletNavPlacement')
  }

  /** Sets placement of the Select/Pan/Drop controls (`'floating'` or `'docked'`). */
  set tabletNavPlacement(value: AcApTabletNavPlacement) {
    this.set('tabletNavPlacement', normalizeTabletNavPlacement(value))
  }

  /** Gets orientation of the movable Select/Pan/Drop pod. */
  get tabletNavOrientation() {
    return this.get('tabletNavOrientation')
  }

  /** Sets orientation of the movable Select/Pan/Drop pod. */
  set tabletNavOrientation(value: AcApTabletNavOrientation) {
    this.set('tabletNavOrientation', normalizeTabletNavOrientation(value))
  }

  /** Gets free-dragged X coordinate (CSS px) for the Select/Pan/Drop pod. */
  get tabletNavX() {
    return this.get('tabletNavX')
  }

  /** Sets free-dragged X coordinate (CSS px) for the Select/Pan/Drop pod. */
  set tabletNavX(value: number | null) {
    this.set('tabletNavX', normalizeTabletDockCoord(value))
  }

  /** Gets free-dragged Y coordinate (CSS px) for the Select/Pan/Drop pod. */
  get tabletNavY() {
    return this.get('tabletNavY')
  }

  /** Sets free-dragged Y coordinate (CSS px) for the Select/Pan/Drop pod. */
  set tabletNavY(value: number | null) {
    this.set('tabletNavY', normalizeTabletDockCoord(value))
  }

  /** Gets whether double-tapping empty canvas triggers Zoom Extents on tablet. */
  get tabletDoubleTapZoomEnabled() {
    return this.get('tabletDoubleTapZoomEnabled')
  }

  /** Sets whether double-tapping empty canvas triggers Zoom Extents on tablet. */
  set tabletDoubleTapZoomEnabled(value: boolean) {
    this.set('tabletDoubleTapZoomEnabled', Boolean(value))
  }

  /** Gets the long-press delay (ms) for touch box selection and snap loupe. */
  get tabletBoxLongPressMs() {
    return this.get('tabletBoxLongPressMs')
  }

  /** Sets the long-press delay (ms) for touch box selection and snap loupe. */
  set tabletBoxLongPressMs(value: number) {
    this.set('tabletBoxLongPressMs', normalizeTabletBoxLongPressMs(value))
  }

  /** Gets whether drag-release stylus picks with OSNAP active commit directly. */
  get tabletDirectCommitOnOsnap() {
    return this.get('tabletDirectCommitOnOsnap')
  }

  /** Sets whether drag-release stylus picks with OSNAP active commit directly. */
  set tabletDirectCommitOnOsnap(value: boolean) {
    this.set('tabletDirectCommitOnOsnap', Boolean(value))
  }

  /** Gets whether recent stylus input temporarily guards against finger picks. */
  get tabletAutoPenLock() {
    return this.get('tabletAutoPenLock')
  }

  /** Sets whether recent stylus input temporarily guards against finger picks. */
  set tabletAutoPenLock(value: boolean) {
    this.set('tabletAutoPenLock', Boolean(value))
  }

  /** Gets the action bound to the stylus barrel/side button. */
  get tabletPenBarrelAction() {
    return this.get('tabletPenBarrelAction')
  }

  /** Sets the action bound to the stylus barrel/side button. */
  set tabletPenBarrelAction(value: AcApTabletPenBarrelAction) {
    this.set('tabletPenBarrelAction', normalizeTabletPenBarrelAction(value))
  }

  /** Gets whether automatic IndexedDB draft backup is enabled. */
  get tabletAutoDraftEnabled() {
    return this.get('tabletAutoDraftEnabled')
  }

  /** Sets whether automatic IndexedDB draft backup is enabled. */
  set tabletAutoDraftEnabled(value: boolean) {
    this.set('tabletAutoDraftEnabled', Boolean(value))
  }

  /** Gets whether non-plotting layers are drawn when opening drawings. */
  get tabletDrawNoPlotLayers() {
    return this.get('tabletDrawNoPlotLayers')
  }

  /** Sets whether non-plotting layers are drawn when opening drawings. */
  set tabletDrawNoPlotLayers(value: boolean) {
    this.set('tabletDrawNoPlotLayers', Boolean(value))
  }

  /** Gets the preferred side of the tablet command & dimension input panel. */
  get tabletSessionPanelSide() {
    return this.get('tabletSessionPanelSide')
  }

  /** Sets the preferred side of the tablet command & dimension input panel. */
  set tabletSessionPanelSide(value: AcApTabletSessionPanelSide) {
    this.set('tabletSessionPanelSide', normalizeTabletSessionPanelSide(value))
  }

  /**
   * Gets the current effective settings object.
   *
   * Merges built-in defaults, user preferences, and session overrides.
   *
   * @returns The current settings object
   */
  get settings() {
    return this.computeEffective()
  }
}
