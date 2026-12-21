import {
  AcDbDatabase,
  acdbHostApplicationServices
} from '@mlightcad/data-model'

import {
  ACAP_INTERIOR_LAYER_PRESETS,
  ACAP_LINETYPE_PRESETS,
  ensureInteriorLayerPresets,
  ensureIsoDimStylePreset,
  ensurePresetLinetypes,
  listMissingPresetLinetypes
} from '../src/service/AcApDrawingPresets'

describe('AcApDrawingPresets', () => {
  it('loads standard preset linetypes idempotently', () => {
    const db = new AcDbDatabase()
    acdbHostApplicationServices().workingDatabase = db
    db.createDefaultData()

    const missingBefore = listMissingPresetLinetypes(db)
    expect(missingBefore.length).toBe(ACAP_LINETYPE_PRESETS.length)

    const first = ensurePresetLinetypes(db)
    expect(first.added).toHaveLength(ACAP_LINETYPE_PRESETS.length)
    expect(db.tables.linetypeTable.getAt('CENTER')).toBeDefined()
    expect(db.tables.linetypeTable.getAt('DASHED')).toBeDefined()
    expect(db.tables.linetypeTable.getAt('HIDDEN')).toBeDefined()

    expect(listMissingPresetLinetypes(db)).toHaveLength(0)

    const second = ensurePresetLinetypes(db)
    expect(second.added).toHaveLength(0)
    expect(second.existed).toHaveLength(ACAP_LINETYPE_PRESETS.length)
  })

  it('creates concise interior layers and seeds required linetypes', () => {
    const db = new AcDbDatabase()
    acdbHostApplicationServices().workingDatabase = db
    db.createDefaultData()

    const first = ensureInteriorLayerPresets(db, { locale: 'zh-TW' })
    expect(first.created).toHaveLength(ACAP_INTERIOR_LAYER_PRESETS.length)
    expect(db.tables.layerTable.getAt('牆體')).toBeDefined()
    expect(db.tables.layerTable.getAt('天花')?.linetype).toBe('DASHED')
    expect(db.tables.layerTable.getAt('中心線')?.linetype).toBe('CENTER')
    expect(db.tables.layerTable.getAt('隱藏線')?.linetype).toBe('HIDDEN')
    expect(db.tables.linetypeTable.getAt('CENTER')).toBeDefined()

    // Case/locale deduplication: calling with English skips already-created presets.
    const second = ensureInteriorLayerPresets(db, { locale: 'en' })
    expect(second.created).toHaveLength(0)
    expect(second.existed).toHaveLength(ACAP_INTERIOR_LAYER_PRESETS.length)
  })

  it('creates ISO-25 dimstyle preset with metric defaults and sets current', () => {
    const db = new AcDbDatabase()
    acdbHostApplicationServices().workingDatabase = db
    db.createDefaultData()

    const record = ensureIsoDimStylePreset(db, {
      overallScale: 10,
      setCurrent: true
    })
    expect(record.name).toBe('ISO-25')
    expect(record.dimscale).toBe(10)
    expect(record.dimtxt).toBe(2.5)
    expect(record.dimasz).toBe(2.5)
    expect(record.dimtad).toBe(1)
    expect(db.dimstyle).toBe('ISO-25')
  })
})
