import {
  AcDbDatabase,
  acdbHostApplicationServices,
  AcDbSysVarDescriptor,
  AcDbSysVarManager
} from '@mlightcad/data-model'

import {
  type AcApGridStyle,
  AcApSettingManager
} from '../app/AcApSettingManager.js'
import { acedSetLiveSysVar } from '../editor/input/AcEdLiveSysVar.js'

/**
 * AutoCAD-compatible system variable names driving drawing grid visibility
 * (`GRIDMODE`) and cell spacing (`GRIDUNIT`).
 */
export const AcApGridSysVars = {
  GRIDMODE: 'GRIDMODE',
  GRIDUNIT: 'GRIDUNIT'
} as const

/** Complete runtime configuration for rendering the drawing grid. */
export interface AcApGridConfig {
  enabled: boolean
  spacingX: number
  spacingY: number
  majorInterval: number
  style: AcApGridStyle
  color: number | null
  showInPaperSpace: boolean
}

function clampSpacing(value: number, fallback = 10): number {
  if (!Number.isFinite(value) || value <= 0) return fallback
  return Math.min(1e6, Math.max(1e-4, value))
}

/**
 * Formats `(x, y)` spacing as an AutoCAD `GRIDUNIT` string (`"x,y"`).
 */
export function acapFormatGridUnitString(x: number, y: number): string {
  const sx = Number(clampSpacing(x).toFixed(6))
  const sy = Number(clampSpacing(y).toFixed(6))
  return `${sx},${sy}`
}

/**
 * Parses a `GRIDUNIT` value (`"10"`, `"10,20"`, or `{ x, y }`) into positive
 * X/Y grid spacings, returning `undefined` for invalid input.
 */
export function acapParseGridUnitValue(
  raw: unknown
): { x: number; y: number } | undefined {
  if (raw == null) return undefined
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw <= 0) return undefined
    const clamped = clampSpacing(raw)
    return { x: clamped, y: clamped }
  }
  if (typeof raw === 'object' && 'x' in raw && 'y' in raw) {
    const obj = raw as { x?: unknown; y?: unknown }
    const x = Number(obj.x)
    const y = Number(obj.y)
    if (!Number.isFinite(x) || x <= 0 || !Number.isFinite(y) || y <= 0) {
      return undefined
    }
    return { x: clampSpacing(x), y: clampSpacing(y) }
  }
  if (typeof raw === 'string') {
    const parts = raw
      .trim()
      .split(/[\s,;]+/)
      .filter(Boolean)
    if (parts.length === 0) return undefined
    const x = Number(parts[0])
    const y = parts.length > 1 ? Number(parts[1]) : x
    if (!Number.isFinite(x) || x <= 0 || !Number.isFinite(y) || y <= 0) {
      return undefined
    }
    return { x: clampSpacing(x), y: clampSpacing(y) }
  }
  return undefined
}

/**
 * Registers `GRIDMODE` and `GRIDUNIT` in {@link AcDbSysVarManager} using the
 * current persisted preferences from {@link AcApSettingManager} as defaults.
 */
export function acapRegisterGridSysVars(): void {
  const manager = AcDbSysVarManager.instance()
  const settings = AcApSettingManager.instance

  if (!manager.getDescriptor(AcApGridSysVars.GRIDMODE)) {
    const modeDesc: AcDbSysVarDescriptor = {
      name: AcApGridSysVars.GRIDMODE,
      type: 'number',
      isDbVar: false,
      description: 'Controls display of the drawing grid: 1 = On, 0 = Off.',
      defaultValue: settings.gridEnabled ? 1 : 0
    }
    manager.registerVar(modeDesc)
  }

  if (!manager.getDescriptor(AcApGridSysVars.GRIDUNIT)) {
    const unitDesc: AcDbSysVarDescriptor = {
      name: AcApGridSysVars.GRIDUNIT,
      type: 'string',
      isDbVar: false,
      description: 'Grid spacing (X,Y) in drawing units.',
      defaultValue: acapFormatGridUnitString(
        settings.gridSpacingX,
        settings.gridSpacingY
      )
    }
    manager.registerVar(unitDesc)
  }
}

/**
 * Reads the current drawing grid configuration from {@link AcApSettingManager}
 * and synchronizes any external `GRIDMODE` / `GRIDUNIT` sysvar overrides.
 */
export function acapReadGridConfig(): AcApGridConfig {
  const settings = AcApSettingManager.instance
  return {
    enabled: Boolean(settings.gridEnabled),
    spacingX: clampSpacing(settings.gridSpacingX),
    spacingY: clampSpacing(settings.gridSpacingY),
    majorInterval: Math.max(1, Math.round(settings.gridMajorInterval || 5)),
    style: settings.gridStyle,
    color: settings.gridColor,
    showInPaperSpace: Boolean(settings.gridShowInPaperSpace)
  }
}

function resolveTargetDb(db?: AcDbDatabase): AcDbDatabase | null {
  return db ?? acdbHostApplicationServices().workingDatabase
}

/**
 * Updates grid visibility across both {@link AcApSettingManager} and `GRIDMODE`.
 */
export function acapSetGridEnabled(
  enabled: boolean,
  db?: AcDbDatabase,
  persist = true
): void {
  acapRegisterGridSysVars()
  AcApSettingManager.instance.set('gridEnabled', enabled, { persist })
  const targetDb = resolveTargetDb(db)
  if (!targetDb) return
  const manager = AcDbSysVarManager.instance()
  const target = enabled ? 1 : 0
  if (manager.getVar(AcApGridSysVars.GRIDMODE, targetDb) !== target) {
    acedSetLiveSysVar(AcApGridSysVars.GRIDMODE, target, targetDb)
  }
}

/**
 * Toggles drawing grid visibility and returns the new enabled state.
 */
export function acapToggleGridEnabled(db?: AcDbDatabase): boolean {
  const next = !AcApSettingManager.instance.gridEnabled
  acapSetGridEnabled(next, db, true)
  return next
}

/**
 * Updates grid X/Y spacing across {@link AcApSettingManager} and `GRIDUNIT`.
 */
export function acapSetGridSpacing(
  spacingX: number,
  spacingY: number = spacingX,
  db?: AcDbDatabase,
  persist = true
): void {
  acapRegisterGridSysVars()
  const x = clampSpacing(spacingX)
  const y = clampSpacing(spacingY)
  AcApSettingManager.instance.apply(
    { gridSpacingX: x, gridSpacingY: y },
    { persist }
  )
  const targetDb = resolveTargetDb(db)
  if (!targetDb) return
  const manager = AcDbSysVarManager.instance()
  const formatted = acapFormatGridUnitString(x, y)
  if (manager.getVar(AcApGridSysVars.GRIDUNIT, targetDb) !== formatted) {
    acedSetLiveSysVar(AcApGridSysVars.GRIDUNIT, formatted, targetDb)
  }
}

/**
 * Keeps `GRIDMODE` and `GRIDUNIT` sysvars aligned with persisted preferences
 * when a document opens or sysvars synchronize.
 */
export function acapSyncGridSysVarsFromSettings(db?: AcDbDatabase): void {
  acapRegisterGridSysVars()
  const targetDb = resolveTargetDb(db)
  if (!targetDb) return
  const cfg = acapReadGridConfig()
  const manager = AcDbSysVarManager.instance()
  const expectedMode = cfg.enabled ? 1 : 0
  if (manager.getVar(AcApGridSysVars.GRIDMODE, targetDb) !== expectedMode) {
    acedSetLiveSysVar(AcApGridSysVars.GRIDMODE, expectedMode, targetDb)
  }
  const expectedUnit = acapFormatGridUnitString(cfg.spacingX, cfg.spacingY)
  if (manager.getVar(AcApGridSysVars.GRIDUNIT, targetDb) !== expectedUnit) {
    acedSetLiveSysVar(AcApGridSysVars.GRIDUNIT, expectedUnit, targetDb)
  }
}
