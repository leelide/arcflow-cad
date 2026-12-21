import {
  AcCmColor,
  AcCmColorMethod,
  type AcDbDatabase,
  AcDbDataGenerator,
  acdbDecodeDimStyleColor,
  AcDbDimArrowType,
  AcDbDimension,
  type AcDbDimStyleOverride,
  type AcDbDimStyleTableRecord,
  type AcDbEntity,
  type AcDbEntityProperties,
  type AcDbEntityPropertyGroup,
  type AcDbEntityRuntimeProperty,
  acdbReadDimStyleOverrides,
  acdbResolveDimStyleOverrides,
  acdbWriteDimStyleOverrides
} from '@mlightcad/data-model'

const DIM_COLOR_TYPE_RGB = 0xc2

const HANDLE_REFERENCE_CODES = new Set<number>([340, 341, 342, 343, 344])

/**
 * All 20 standard AutoCAD arrowhead types paired with `entity.enum` keys.
 */
export const ACAP_DIM_ARROW_OPTIONS: readonly { label: string; value: string }[] = [
  { label: 'ClosedFilled', value: AcDbDimArrowType.ClosedFilled },
  { label: 'Closed', value: AcDbDimArrowType.Closed },
  { label: 'ClosedBlank', value: AcDbDimArrowType.ClosedBlank },
  { label: 'Open', value: AcDbDimArrowType.Open },
  { label: 'Open90', value: AcDbDimArrowType.Open90 },
  { label: 'Open30', value: AcDbDimArrowType.Open30 },
  { label: 'Small', value: AcDbDimArrowType.Small },
  { label: 'Dot', value: AcDbDimArrowType.Dot },
  { label: 'DotSmall', value: AcDbDimArrowType.DotSmall },
  { label: 'DotBlank', value: AcDbDimArrowType.DotBlank },
  { label: 'Box', value: AcDbDimArrowType.Box },
  { label: 'BoxFilled', value: AcDbDimArrowType.BoxFilled },
  { label: 'ArchTick', value: AcDbDimArrowType.ArchTick },
  { label: 'Oblique', value: AcDbDimArrowType.Oblique },
  { label: 'Origin', value: AcDbDimArrowType.Origin },
  { label: 'Origin2', value: AcDbDimArrowType.Origin2 },
  { label: 'DatumBlank', value: AcDbDimArrowType.DatumBlank },
  { label: 'DatumFilled', value: AcDbDimArrowType.DatumFilled },
  { label: 'Integral', value: AcDbDimArrowType.Integral },
  { label: 'None', value: AcDbDimArrowType.None }
]

const DIM_LUNIT_OPTIONS: { label: string; value: number }[] = [
  { label: 'Scientific', value: 1 },
  { label: 'Decimal', value: 2 },
  { label: 'Engineering', value: 3 },
  { label: 'Architectural', value: 4 },
  { label: 'Fractional', value: 5 },
  { label: 'WindowsDesktop', value: 6 }
]

const DIM_TAD_OPTIONS: { label: string; value: number }[] = [
  { label: 'Centered', value: 0 },
  { label: 'Above', value: 1 },
  { label: 'Outside', value: 2 },
  { label: 'JIS', value: 3 },
  { label: 'Below', value: 4 }
]

const DIM_DEC_OPTIONS: { label: string; value: number }[] = Array.from(
  { length: 9 },
  (_, value) => ({
    label: value === 0 ? '0' : `0.${'0'.repeat(value)}`,
    value
  })
)

function encodeDimStyleColorNumber(color: AcCmColor): number {
  if (color.isByBlock) return 0
  if (color.isByLayer) return 256
  const aci = color.colorIndex
  if (color.isByACI && aci != null && aci > 0 && aci < 256) return aci
  const rgb = color.RGB
  if (typeof rgb === 'number') {
    return ((DIM_COLOR_TYPE_RGB << 24) | (rgb & 0xffffff)) >> 0
  }
  return 0
}

function getBaseDimStyleRecord(
  db: AcDbDatabase,
  dim: AcDbDimension
): AcDbDimStyleTableRecord | undefined {
  const name = dim.dimensionStyleName || db.dimstyle
  if (!name) return undefined
  return db.tables.dimStyleTable.getAt(name)
}

function resolveHandleForStyleOrArrow(
  db: AcDbDatabase,
  code: number,
  nameValue: string
): string | undefined {
  const trimmed = nameValue.trim()
  if (code === 340) {
    if (!trimmed) return undefined
    const style = db.tables.textStyleTable.getAt(trimmed)
    return style?.objectId
  }
  if (!trimmed) {
    // AutoCAD stores ClosedFilled (`""`) as null handle `'0'`.
    return '0'
  }
  let block = db.tables.blockTable.getAt(trimmed)
  if (!block) {
    try {
      new AcDbDataGenerator(db).ensureArrowBlock(trimmed)
      block = db.tables.blockTable.getAt(trimmed)
    } catch {
      block = undefined
    }
  }
  return block?.objectId ?? undefined
}

function setOverridesMap(
  db: AcDbDatabase,
  dim: AcDbDimension,
  updates: Map<number, number | string | null>
) {
  const existing = acdbReadDimStyleOverrides(dim)
  const byCode = new Map<number, number | string>()
  for (const item of existing) {
    byCode.set(item.code, item.value)
  }

  for (const [code, raw] of updates.entries()) {
    if (raw == null) {
      byCode.delete(code)
      continue
    }
    if (HANDLE_REFERENCE_CODES.has(code)) {
      const handle = resolveHandleForStyleOrArrow(db, code, String(raw))
      if (handle != null) {
        byCode.set(code, handle)
      } else {
        byCode.delete(code)
      }
    } else {
      byCode.set(code, raw)
    }
  }

  const nextOverrides: AcDbDimStyleOverride[] = Array.from(
    byCode.entries()
  ).map(([code, value]) => ({ code, value }))

  acdbWriteDimStyleOverrides(dim, nextOverrides)
  // Clear cached `_dimStyle` so `dim.dimensionStyle` & `recomputeDimBlock()` re-resolve XData.
  const styleName = dim.dimensionStyleName
  dim.dimensionStyleName = styleName
}

function writeSingleOverride(
  db: AcDbDatabase,
  dim: AcDbDimension,
  code: number,
  fieldKey: keyof AcDbDimStyleTableRecord,
  value: number | string
) {
  const base = getBaseDimStyleRecord(db, dim)
  const baseValue = base?.[fieldKey]
  const map = new Map<number, number | string | null>()
  if (baseValue !== undefined && String(baseValue) === String(value)) {
    map.set(code, null)
  } else {
    map.set(code, value)
  }
  setOverridesMap(db, dim, map)
}

function getEffectiveArrow(style: AcDbDimStyleTableRecord, index: 1 | 2): string {
  if (style.dimsah) {
    return (index === 1 ? style.dimblk1 : style.dimblk2) || ''
  }
  return style.dimblk || ''
}

function setEffectiveArrow(
  db: AcDbDatabase,
  dim: AcDbDimension,
  index: 1 | 2,
  arrowValue: string
) {
  const current = dim.dimensionStyle
  const base = getBaseDimStyleRecord(db, dim)
  const arrow1 = index === 1 ? arrowValue : getEffectiveArrow(current, 1)
  const arrow2 = index === 2 ? arrowValue : getEffectiveArrow(current, 2)
  const same = arrow1 === arrow2

  const updates = new Map<number, number | string | null>()
  if (same) {
    const baseSame =
      base &&
      base.dimsah === 0 &&
      (base.dimblk || '') === arrow1
    if (baseSame) {
      updates.set(173, null)
      updates.set(342, null)
      updates.set(343, null)
      updates.set(344, null)
    } else {
      updates.set(173, 0)
      updates.set(342, arrow1)
      updates.set(343, arrow1)
      updates.set(344, arrow2)
    }
  } else {
    updates.set(173, 1)
    updates.set(342, arrow1)
    updates.set(343, arrow1)
    updates.set(344, arrow2)
  }
  setOverridesMap(db, dim, updates)
}

function makeOverrideNumberProp(
  db: AcDbDatabase,
  dim: AcDbDimension,
  name: string,
  code: number,
  fieldKey: keyof AcDbDimStyleTableRecord,
  options?: { min?: number; booleanFlag?: boolean }
): AcDbEntityRuntimeProperty {
  if (options?.booleanFlag) {
    return {
      name,
      type: 'boolean',
      editable: true,
      accessor: {
        get: () => Number(dim.dimensionStyle[fieldKey] ?? 0) !== 0,
        set: (v: unknown) => {
          writeSingleOverride(db, dim, code, fieldKey, v ? 1 : 0)
        }
      }
    }
  }
  return {
    name,
    type: 'float',
    editable: true,
    accessor: {
      get: () => {
        const val = Number(dim.dimensionStyle[fieldKey] ?? 0)
        return Number.isFinite(val) ? val : 0
      },
      set: (v: unknown) => {
        const num = Number(v)
        if (!Number.isFinite(num)) return
        const bounded =
          options?.min != null ? Math.max(options.min, num) : num
        writeSingleOverride(db, dim, code, fieldKey, bounded)
      }
    }
  }
}

function makeOverrideColorProp(
  db: AcDbDatabase,
  dim: AcDbDimension,
  name: string,
  code: number,
  fieldKey: keyof AcDbDimStyleTableRecord
): AcDbEntityRuntimeProperty {
  return {
    name,
    type: 'color',
    editable: true,
    accessor: {
      get: () => acdbDecodeDimStyleColor(dim.dimensionStyle[fieldKey]),
      set: (v: unknown) => {
        if (!(v instanceof AcCmColor)) return
        writeSingleOverride(db, dim, code, fieldKey, encodeDimStyleColorNumber(v))
      }
    }
  }
}

function buildDimStyleOptions(db: AcDbDatabase, dim: AcDbDimension) {
  const names: string[] = []
  const seen = new Set<string>()
  for (const record of db.tables.dimStyleTable.newIterator()) {
    const n = record.name?.trim()
    if (!n || n.startsWith('*') || seen.has(n)) continue
    seen.add(n)
    names.push(n)
  }
  const current = dim.dimensionStyleName?.trim()
  if (current && !seen.has(current)) {
    names.unshift(current)
  }
  return names.map(name => ({ label: name, value: name }))
}

function buildTextStyleOptions(db: AcDbDatabase, dim: AcDbDimension) {
  const names: string[] = []
  const seen = new Set<string>()
  for (const record of db.tables.textStyleTable.newIterator()) {
    const n = record.name?.trim()
    if (!n || n.startsWith('*') || seen.has(n)) continue
    seen.add(n)
    names.push(n)
  }
  const current = dim.dimensionStyle.dimtxsty?.trim()
  if (current && !seen.has(current)) {
    names.unshift(current)
  }
  return names.map(name => ({ label: name, value: name }))
}

/**
 * Returns AutoCAD-compatible annotation & per-dimension `ACAD`/`DSTYLE` override
 * property groups for `dim`.
 */
export function buildDimensionAnnotationPropertyGroups(
  db: AcDbDatabase,
  dim: AcDbDimension
): AcDbEntityPropertyGroup[] {
  const textStyleOptions = buildTextStyleOptions(db, dim)
  const arrowOptions = ACAP_DIM_ARROW_OPTIONS.map(o => ({ ...o }))

  // Ensure resolved XData stays consistent when inspected directly.
  void acdbResolveDimStyleOverrides

  return [
    {
      groupName: 'dimensionLinesAndArrows',
      properties: [
        {
          name: 'dimblk1',
          type: 'enum',
          editable: true,
          options: arrowOptions,
          accessor: {
            get: () => getEffectiveArrow(dim.dimensionStyle, 1),
            set: (v: unknown) => setEffectiveArrow(db, dim, 1, String(v ?? ''))
          }
        },
        {
          name: 'dimblk2',
          type: 'enum',
          editable: true,
          options: arrowOptions,
          accessor: {
            get: () => getEffectiveArrow(dim.dimensionStyle, 2),
            set: (v: unknown) => setEffectiveArrow(db, dim, 2, String(v ?? ''))
          }
        },
        makeOverrideNumberProp(db, dim, 'dimasz', 41, 'dimasz', { min: 0 }),
        makeOverrideColorProp(db, dim, 'dimclrd', 176, 'dimclrd'),
        makeOverrideColorProp(db, dim, 'dimclre', 177, 'dimclre'),
        makeOverrideNumberProp(db, dim, 'dimexe', 44, 'dimexe', { min: 0 }),
        makeOverrideNumberProp(db, dim, 'dimexo', 42, 'dimexo', { min: 0 }),
        makeOverrideNumberProp(db, dim, 'dimsd1', 281, 'dimsd1', {
          booleanFlag: true
        }),
        makeOverrideNumberProp(db, dim, 'dimsd2', 282, 'dimsd2', {
          booleanFlag: true
        }),
        makeOverrideNumberProp(db, dim, 'dimse1', 75, 'dimse1', {
          booleanFlag: true
        }),
        makeOverrideNumberProp(db, dim, 'dimse2', 76, 'dimse2', {
          booleanFlag: true
        })
      ]
    },
    {
      groupName: 'dimensionTextStyle',
      properties: [
        {
          name: 'dimtxsty',
          type: 'enum',
          editable: true,
          options: textStyleOptions,
          accessor: {
            get: () => dim.dimensionStyle.dimtxsty || 'Standard',
            set: (v: unknown) =>
              writeSingleOverride(db, dim, 340, 'dimtxsty', String(v ?? ''))
          }
        },
        makeOverrideNumberProp(db, dim, 'dimtxt', 140, 'dimtxt', { min: 0.01 }),
        makeOverrideColorProp(db, dim, 'dimclrt', 178, 'dimclrt'),
        makeOverrideNumberProp(db, dim, 'dimgap', 147, 'dimgap'),
        {
          name: 'dimtad',
          type: 'enum',
          editable: true,
          options: DIM_TAD_OPTIONS,
          accessor: {
            get: () => Number(dim.dimensionStyle.dimtad ?? 0),
            set: (v: unknown) =>
              writeSingleOverride(db, dim, 77, 'dimtad', Math.trunc(Number(v) || 0))
          }
        },
        makeOverrideNumberProp(db, dim, 'dimtih', 73, 'dimtih', {
          booleanFlag: true
        }),
        makeOverrideNumberProp(db, dim, 'dimtoh', 74, 'dimtoh', {
          booleanFlag: true
        })
      ]
    },
    {
      groupName: 'dimensionFitAndUnits',
      properties: [
        makeOverrideNumberProp(db, dim, 'dimscale', 40, 'dimscale', { min: 0 }),
        {
          name: 'dimlunit',
          type: 'enum',
          editable: true,
          options: DIM_LUNIT_OPTIONS,
          accessor: {
            get: () => Number(dim.dimensionStyle.dimlunit ?? 2),
            set: (v: unknown) =>
              writeSingleOverride(db, dim, 277, 'dimlunit', Math.trunc(Number(v) || 2))
          }
        },
        {
          name: 'dimdec',
          type: 'enum',
          editable: true,
          options: DIM_DEC_OPTIONS,
          accessor: {
            get: () =>
              Math.min(8, Math.max(0, Math.round(Number(dim.dimensionStyle.dimdec ?? 2)))),
            set: (v: unknown) =>
              writeSingleOverride(db, dim, 271, 'dimdec', Math.trunc(Number(v) || 0))
          }
        },
        {
          name: 'dimpost',
          type: 'string',
          editable: true,
          accessor: {
            get: () => String(dim.dimensionStyle.dimpost ?? ''),
            set: (v: unknown) =>
              writeSingleOverride(db, dim, 3, 'dimpost', String(v ?? ''))
          }
        },
        makeOverrideNumberProp(db, dim, 'dimlfac', 144, 'dimlfac')
      ]
    }
  ]
}

/**
 * Enhances entity runtime properties for CAD inspection & editing:
 * for `AcDbDimension`, turns `dimensionStyleName` into a DimStyle selector
 * and exposes AutoCAD-like per-dimension `ACAD`/`DSTYLE` override groups.
 */
export function enrichEntityProperties(
  db: AcDbDatabase | undefined,
  entity: AcDbEntity
): AcDbEntityProperties {
  const baseProps = entity.properties
  if (!db || !(entity instanceof AcDbDimension)) {
    return baseProps
  }

  const dimStyleOptions = buildDimStyleOptions(db, entity)
  const groups: AcDbEntityPropertyGroup[] = baseProps.groups.map(group => {
    if (group.groupName !== 'dimension') return group
    return {
      ...group,
      properties: group.properties.map(prop => {
        if (prop.name !== 'dimensionStyleName') return prop
        return {
          ...prop,
          type: 'enum',
          options: dimStyleOptions,
          accessor: {
            get: () => entity.dimensionStyleName ?? db.dimstyle ?? 'Standard',
            set: (v: unknown) => {
              const next = String(v ?? '').trim()
              entity.dimensionStyleName = next === '' ? null : next
            }
          }
        }
      })
    }
  })

  return {
    ...baseProps,
    groups: [...groups, ...buildDimensionAnnotationPropertyGroups(db, entity)]
  }
}

export { AcCmColorMethod }
