import {
  AcDbAttribute,
  AcDbBlockReference,
  AcDbBlockTableRecord,
  AcDbDatabase,
  acdbHostApplicationServices,
  AcDbLine,
  AcDbResultBuffer,
  AcGePoint3d
} from '@mlightcad/data-model'

import { mlResolveBlockQuickActions } from '../src/component/palette/blockQuickActions'

jest.mock('@mlightcad/cad-simple-viewer', () => {
  const { acapResolveEditableBlockName } = jest.requireActual(
    '../../cad-simple-viewer/src/command/block/AcApBlockEditSession'
  )
  const { acapCanRefEditBlock } = jest.requireActual(
    '../../cad-simple-viewer/src/command/block/AcApRefEditSession'
  )
  return {
    AcApDocManager: { instance: { lookupGlobalCmd: () => undefined } },
    acapCanRefEditBlock,
    acapResolveEditableBlockName
  }
})

function createTestDb(): AcDbDatabase {
  const db = new AcDbDatabase()
  db.createDefaultData()
  acdbHostApplicationServices().workingDatabase = db
  return db
}

function seedBlock(
  db: AcDbDatabase,
  name: string,
  explodability?: number
): AcDbBlockTableRecord {
  const btr = new AcDbBlockTableRecord()
  btr.name = name
  btr.origin = new AcGePoint3d(0, 0, 0)
  if (explodability !== undefined) {
    btr.explodability = explodability
  }
  db.tables.blockTable.add(btr)
  btr.appendEntity(
    new AcDbLine(new AcGePoint3d(0, 0, 0), new AcGePoint3d(10, 0, 0))
  )
  return btr
}

describe('mlResolveBlockQuickActions', () => {
  it('returns undefined for non-block entities without an owning INSERT', () => {
    const db = createTestDb()
    const line = new AcDbLine(
      new AcGePoint3d(0, 0, 0),
      new AcGePoint3d(5, 0, 0)
    )
    db.tables.blockTable.modelSpace.appendEntity(line)

    const lookup = { lookupGlobalCmd: () => ({}) }
    expect(mlResolveBlockQuickActions(db, line, lookup)).toBeUndefined()
  })

  it('resolves named attributed block and maps selected ATTRIB back to owning INSERT', () => {
    const db = createTestDb()
    seedBlock(db, 'TitleBlock', 1)

    const insert = new AcDbBlockReference('TitleBlock')
    const attrib = new AcDbAttribute()
    attrib.tag = 'TITLE'
    attrib.textString = 'Plan'
    insert.appendAttributes(attrib)
    db.tables.blockTable.modelSpace.appendEntity(insert)

    const lookup = { lookupGlobalCmd: () => ({}) }
    const fromInsert = mlResolveBlockQuickActions(db, insert, lookup)
    expect(fromInsert).toEqual({
      targetObjectId: insert.objectId,
      hasAttributes: true,
      canRefEdit: true,
      editableBlockName: 'TitleBlock',
      canExplode: true
    })

    const fromAttrib = mlResolveBlockQuickActions(db, attrib, lookup)
    expect(fromAttrib).toEqual(fromInsert)
  })

  it('supports *U anonymous dynamic block instances for REFEDIT, BEDIT, and EXPLODE', () => {
    const db = createTestDb()
    const baseBtr = seedBlock(db, 'DynamicTitleFrame', 1)
    const anonBtr = seedBlock(db, '*U12', 1)
    anonBtr.setXData(
      new AcDbResultBuffer([
        { code: 1001, value: 'AcDbBlockRepBTag' },
        { code: 1005, value: baseBtr.objectId }
      ])
    )

    const insert = new AcDbBlockReference(anonBtr.name)
    db.tables.blockTable.modelSpace.appendEntity(insert)

    const lookup = { lookupGlobalCmd: () => ({}) }
    const actions = mlResolveBlockQuickActions(db, insert, lookup)
    expect(actions).toEqual({
      targetObjectId: insert.objectId,
      hasAttributes: false,
      canRefEdit: true,
      editableBlockName: 'DynamicTitleFrame',
      canExplode: true
    })
  })

  it('respects non-explodable blocks', () => {
    const db = createTestDb()
    seedBlock(db, 'LockedExplodeBlock', 0)

    const insert = new AcDbBlockReference('LockedExplodeBlock')
    db.tables.blockTable.modelSpace.appendEntity(insert)

    const lookup = { lookupGlobalCmd: () => ({}) }
    const actions = mlResolveBlockQuickActions(db, insert, lookup)
    expect(actions).toEqual({
      targetObjectId: insert.objectId,
      hasAttributes: false,
      canRefEdit: true,
      editableBlockName: 'LockedExplodeBlock',
      canExplode: false
    })
  })
})
