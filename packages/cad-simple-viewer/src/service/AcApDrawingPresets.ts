import {
  AcCmColor,
  AcCmColorMethod,
  type AcDbDatabase,
  AcDbDimStyleTableRecord,
  AcDbLayerTableRecord,
  AcDbLinetypeTableRecord,
  type AcGiLineWeight,
  DEFAULT_TEXT_STYLE
} from '@mlightcad/data-model'

import { acapRunServiceEdit } from './AcApServiceEdit.js'

/**
 * Built-in CAD linetype preset definition for populating `AcDbLinetypeTable`.
 */
export interface AcApLinetypePreset {
  name: string
  description: string
  /** Positive = dash, negative = gap, 0 = dot. */
  dashes: readonly number[]
}

/**
 * Standard AutoCAD/ISO linetype presets ready to load into any drawing.
 */
export const ACAP_LINETYPE_PRESETS: readonly AcApLinetypePreset[] = [
  {
    name: 'CENTER',
    description: 'Center ____ _ ____ _ ____',
    dashes: [31.75, -6.35, 6.35, -6.35]
  },
  {
    name: 'CENTER2',
    description: 'Center (.5x) ___ _ ___ _ ___',
    dashes: [19.05, -3.175, 3.175, -3.175]
  },
  {
    name: 'DASHED',
    description: 'Dashed __ __ __ __ __ __ __',
    dashes: [12.7, -6.35]
  },
  {
    name: 'DASHED2',
    description: 'Dashed (.5x) _ _ _ _ _ _ _',
    dashes: [6.35, -3.175]
  },
  {
    name: 'HIDDEN',
    description: 'Hidden _ _ _ _ _ _ _ _ _ _',
    dashes: [6.35, -3.175]
  },
  {
    name: 'HIDDEN2',
    description: 'Hidden (.5x) _ _ _ _ _ _ _',
    dashes: [3.175, -1.5875]
  },
  {
    name: 'DASHDOT',
    description: 'Dash dot __ . __ . __ . __',
    dashes: [12.7, -6.35, 0, -6.35]
  },
  {
    name: 'PHANTOM',
    description: 'Phantom ____ _ _ ____ _ _',
    dashes: [31.75, -6.35, 6.35, -6.35, 6.35, -6.35]
  },
  {
    name: 'DOT',
    description: 'Dot . . . . . . . . . . . .',
    dashes: [0, -6.35]
  },
  {
    name: 'BORDER',
    description: 'Border __ __ . __ __ . __ __',
    dashes: [12.7, -6.35, 12.7, -6.35, 0, -6.35]
  }
]

/**
 * Built-in interior design layer preset definition.
 */
export interface AcApLayerPreset {
  id: string
  nameZh: string
  nameEn: string
  colorIndex: number
  linetype: string
  lineWeight: AcGiLineWeight
  descZh: string
  descEn: string
}

/**
 * Concise set of practical interior design layers (牆體 / 門窗 / 家具 / 天花 / 水電 / 中心線 / 隱藏線 / 標註 / 填充).
 */
export const ACAP_INTERIOR_LAYER_PRESETS: readonly AcApLayerPreset[] = [
  {
    id: 'wall',
    nameZh: '牆體',
    nameEn: 'A-WALL',
    colorIndex: 7,
    linetype: 'Continuous',
    lineWeight: 35 as AcGiLineWeight,
    descZh: '結構牆與隔間牆',
    descEn: 'Walls & Partitions'
  },
  {
    id: 'doorWin',
    nameZh: '門窗',
    nameEn: 'A-DOOR-WIN',
    colorIndex: 4,
    linetype: 'Continuous',
    lineWeight: 18 as AcGiLineWeight,
    descZh: '門片、窗框與開口',
    descEn: 'Doors & Windows'
  },
  {
    id: 'furn',
    nameZh: '家具',
    nameEn: 'A-FURN',
    colorIndex: 3,
    linetype: 'Continuous',
    lineWeight: 15 as AcGiLineWeight,
    descZh: '系統櫃與活動家具',
    descEn: 'Furniture & Cabinetry'
  },
  {
    id: 'ceil',
    nameZh: '天花',
    nameEn: 'A-CEIL',
    colorIndex: 6,
    linetype: 'DASHED',
    lineWeight: 15 as AcGiLineWeight,
    descZh: '天花板造型與燈槽',
    descEn: 'Ceiling Plan'
  },
  {
    id: 'elec',
    nameZh: '水電',
    nameEn: 'A-ELEC',
    colorIndex: 1,
    linetype: 'Continuous',
    lineWeight: 18 as AcGiLineWeight,
    descZh: '燈具迴路、開關與給排水',
    descEn: 'Electrical & Plumbing'
  },
  {
    id: 'center',
    nameZh: '中心線',
    nameEn: 'A-AXIS',
    colorIndex: 8,
    linetype: 'CENTER',
    lineWeight: 13 as AcGiLineWeight,
    descZh: '基準軸線與中心線',
    descEn: 'Center & Axis Lines'
  },
  {
    id: 'hidden',
    nameZh: '隱藏線',
    nameEn: 'A-HIDDEN',
    colorIndex: 9,
    linetype: 'HIDDEN',
    lineWeight: 13 as AcGiLineWeight,
    descZh: '上方投影與隱藏線',
    descEn: 'Hidden & Overhead Lines'
  },
  {
    id: 'dim',
    nameZh: '標註',
    nameEn: 'A-DIM',
    colorIndex: 2,
    linetype: 'Continuous',
    lineWeight: 15 as AcGiLineWeight,
    descZh: '尺寸標註與說明文字',
    descEn: 'Dimensions & Notes'
  },
  {
    id: 'hatch',
    nameZh: '填充',
    nameEn: 'A-HATCH',
    colorIndex: 8,
    linetype: 'Continuous',
    lineWeight: 9 as AcGiLineWeight,
    descZh: '地坪材質與剖面填充',
    descEn: 'Hatches & Finishes'
  }
]

function hasLinetypeCaseInsensitive(db: AcDbDatabase, name: string): boolean {
  const target = name.trim().toLowerCase()
  for (const record of db.tables.linetypeTable.newIterator()) {
    if ((record.name || '').trim().toLowerCase() === target) {
      return true
    }
  }
  return false
}

function resolveExistingLayerNameCaseInsensitive(
  db: AcDbDatabase,
  name: string
): string | undefined {
  const target = name.trim().toLowerCase()
  for (const record of db.tables.layerTable.newIterator()) {
    if ((record.name || '').trim().toLowerCase() === target) {
      return record.name
    }
  }
  return undefined
}

/**
 * Returns preset linetypes not yet present in `db.tables.linetypeTable`.
 */
export function listMissingPresetLinetypes(
  db: AcDbDatabase
): AcApLinetypePreset[] {
  return ACAP_LINETYPE_PRESETS.filter(
    preset => !hasLinetypeCaseInsensitive(db, preset.name)
  )
}

/**
 * Ensures the requested (or all) standard preset linetypes exist in `db`.
 */
export function ensurePresetLinetypes(
  db: AcDbDatabase,
  names?: readonly string[]
): { added: string[]; existed: string[] } {
  const filter = names
    ? new Set(names.map(n => n.trim().toUpperCase()).filter(Boolean))
    : null
  const targets = filter
    ? ACAP_LINETYPE_PRESETS.filter(preset =>
        filter.has(preset.name.toUpperCase())
      )
    : [...ACAP_LINETYPE_PRESETS]

  const added: string[] = []
  const existed: string[] = []

  acapRunServiceEdit(db, 'Linetype', () => {
    for (const preset of targets) {
      if (hasLinetypeCaseInsensitive(db, preset.name)) {
        existed.push(preset.name)
        continue
      }
      const totalPatternLength = preset.dashes.reduce(
        (sum, seg) => sum + Math.abs(seg),
        0
      )
      const record = new AcDbLinetypeTableRecord({
        name: preset.name,
        standardFlag: 0,
        description: preset.description,
        totalPatternLength,
        pattern: preset.dashes.map(elementLength => ({
          elementLength,
          elementTypeFlag: 0
        }))
      })
      db.tables.linetypeTable.add(record)
      added.push(preset.name)
    }
  })

  return { added, existed }
}

export interface AcApEnsureLayerPresetsOptions {
  /** Optional preset ids to create; defaults to all interior presets. */
  ids?: readonly string[]
  /** UI locale (`zh` uses Chinese layer names, others use architectural English codes). */
  locale?: string
}

/**
 * Ensures concise interior design preset layers exist in `db`, automatically
 * seeding any required preset linetypes (`CENTER`, `DASHED`, `HIDDEN`) first.
 */
export function ensureInteriorLayerPresets(
  db: AcDbDatabase,
  options: AcApEnsureLayerPresetsOptions = {}
): { created: string[]; existed: string[] } {
  const isZh = String(options.locale ?? 'zh')
    .toLowerCase()
    .startsWith('zh')
  const filter = options.ids ? new Set(options.ids) : null
  const presets = filter
    ? ACAP_INTERIOR_LAYER_PRESETS.filter(p => filter.has(p.id))
    : [...ACAP_INTERIOR_LAYER_PRESETS]

  const neededLinetypes = [
    ...new Set(
      presets
        .map(p => p.linetype)
        .filter(lt => lt.toLowerCase() !== 'continuous')
    )
  ]
  if (neededLinetypes.length > 0) {
    ensurePresetLinetypes(db, neededLinetypes)
  }

  const created: string[] = []
  const existed: string[] = []

  acapRunServiceEdit(db, 'Layer', () => {
    for (const preset of presets) {
      const layerName = isZh ? preset.nameZh : preset.nameEn
      const existing =
        resolveExistingLayerNameCaseInsensitive(db, layerName) ??
        resolveExistingLayerNameCaseInsensitive(
          db,
          isZh ? preset.nameEn : preset.nameZh
        )
      if (existing) {
        existed.push(existing)
        continue
      }

      const color = new AcCmColor(AcCmColorMethod.ByACI, preset.colorIndex)
      const record = new AcDbLayerTableRecord({
        name: layerName,
        standardFlags: 0,
        color,
        linetype: preset.linetype,
        lineWeight: preset.lineWeight,
        isOff: false,
        isPlottable: true,
        description: isZh ? preset.descZh : preset.descEn
      })
      db.tables.layerTable.add(record)
      created.push(layerName)
    }
  })

  return { created, existed }
}

/**
 * Ensures the AutoCAD `ISO-25` dimension style exists in `db` (or creates it),
 * optionally applying it as the drawing's current `$DIMSTYLE`.
 */
export function ensureIsoDimStylePreset(
  db: AcDbDatabase,
  options: { name?: string; overallScale?: number; setCurrent?: boolean } = {}
): AcDbDimStyleTableRecord {
  const styleName = (options.name ?? 'ISO-25').trim() || 'ISO-25'
  const existing = db.tables.dimStyleTable.getAt(styleName)
  if (existing) {
    if (options.setCurrent) {
      db.dimstyle = styleName
    }
    return existing
  }

  const overallScale =
    options.overallScale != null &&
    Number.isFinite(options.overallScale) &&
    options.overallScale > 0
      ? options.overallScale
      : 1

  const textStyle = db.tables.textStyleTable.getAt(DEFAULT_TEXT_STYLE)
    ? DEFAULT_TEXT_STYLE
    : (Array.from(db.tables.textStyleTable.newIterator())[0]?.name ??
      DEFAULT_TEXT_STYLE)

  let record!: AcDbDimStyleTableRecord
  acapRunServiceEdit(db, 'DimStyle', () => {
    record = new AcDbDimStyleTableRecord({
      name: styleName,
      dimtxsty: textStyle,
      dimscale: overallScale,
      dimtxt: 2.5,
      dimasz: 2.5,
      dimdli: 3.75,
      dimexe: 1.25,
      dimexo: 0.625,
      dimgap: 0.625,
      dimcen: 2.5,
      dimtsz: 0,
      dimdle: 0,
      dimtih: 0,
      dimtoh: 0,
      dimtad: 1,
      dimjust: 0,
      dimtix: 0,
      dimtofl: 1,
      dimatfit: 3,
      dimtmove: 0,
      dimlunit: 2,
      dimdec: 2,
      dimdsep: '.',
      dimzin: 8,
      dimaunit: 0,
      dimadec: 0,
      dimazin: 2,
      dimblk: '',
      dimblk1: '',
      dimblk2: '',
      dimsah: 0,
      dimldrblk: ''
    })
    db.tables.dimStyleTable.add(record)
  })
  if (options.setCurrent) {
    db.dimstyle = styleName
  }

  return record
}
