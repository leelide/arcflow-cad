import {
  AcCmColor,
  AcCmColorMethod,
  AcDbAlignedDimension,
  AcDbDatabase,
  AcDbDimArrowType,
  AcDbDimStyleTableRecord,
  acdbHostApplicationServices,
  acdbReadDimStyleOverrides
} from '@mlightcad/data-model'

import { enrichEntityProperties } from '../src/service/AcApDimAnnotationService'
import { AcApEntityService } from '../src/service/AcApEntityService'

describe('AcApDimAnnotationService', () => {
  function createDrawingWithAlignedDim() {
    const db = new AcDbDatabase()
    acdbHostApplicationServices().workingDatabase = db
    db.createDefaultData()

    const iso = new AcDbDimStyleTableRecord({
      name: 'ISO-25',
      dimtxt: 2.5,
      dimasz: 2.5,
      dimscale: 1
    })
    db.tables.dimStyleTable.add(iso)

    const dim = new AcDbAlignedDimension(
      { x: 0, y: 0, z: 0 },
      { x: 100, y: 0, z: 0 },
      { x: 50, y: 20, z: 0 }
    )
    dim.dimensionStyleName = 'Standard'
    db.tables.blockTable.modelSpace.appendEntity(dim)
    dim.recomputeDimBlock()

    const service = new AcApEntityService(db)
    return { db, dim, service }
  }

  it('upgrades dimensionStyleName to enum options and exposes AutoCAD override groups', () => {
    const { db, dim } = createDrawingWithAlignedDim()
    const props = enrichEntityProperties(db, dim)

    const dimGroup = props.groups.find(g => g.groupName === 'dimension')
    const styleProp = dimGroup?.properties.find(
      p => p.name === 'dimensionStyleName'
    )
    expect(styleProp?.type).toBe('enum')
    expect(styleProp?.options?.map(o => o.value)).toContain('ISO-25')

    const linesGroup = props.groups.find(
      g => g.groupName === 'dimensionLinesAndArrows'
    )
    const textGroup = props.groups.find(
      g => g.groupName === 'dimensionTextStyle'
    )
    const fitGroup = props.groups.find(
      g => g.groupName === 'dimensionFitAndUnits'
    )
    expect(linesGroup?.properties.map(p => p.name)).toEqual(
      expect.arrayContaining(['dimblk1', 'dimblk2', 'dimasz', 'dimclrd', 'dimse1'])
    )
    expect(textGroup?.properties.map(p => p.name)).toEqual(
      expect.arrayContaining(['dimtxsty', 'dimtxt', 'dimclrt', 'dimtad', 'dimgap'])
    )
    expect(fitGroup?.properties.map(p => p.name)).toEqual(
      expect.arrayContaining(['dimscale', 'dimlunit', 'dimdec', 'dimpost', 'dimlfac'])
    )
  })

  it('writes ACAD/DSTYLE XData overrides and updates entity properties cleanly', () => {
    const { dim, service } = createDrawingWithAlignedDim()

    expect(
      service.setEntityProperty(
        [dim.objectId],
        'dimension',
        'dimensionStyleName',
        'ISO-25'
      )
    ).toBe(1)
    expect(dim.dimensionStyleName).toBe('ISO-25')

    expect(
      service.setEntityProperty(
        [dim.objectId],
        'dimensionTextStyle',
        'dimtxt',
        5.5
      )
    ).toBe(1)
    expect(dim.dimensionStyle.dimtxt).toBe(5.5)

    expect(
      service.setEntityProperty(
        [dim.objectId],
        'dimensionLinesAndArrows',
        'dimblk1',
        AcDbDimArrowType.ArchTick
      )
    ).toBe(1)
    expect(dim.dimensionStyle.dimblk1).toBe(AcDbDimArrowType.ArchTick)

    expect(
      service.setEntityProperty(
        [dim.objectId],
        'dimensionLinesAndArrows',
        'dimclrd',
        new AcCmColor(AcCmColorMethod.ByACI, 1)
      )
    ).toBe(1)
    expect(dim.dimensionStyle.dimclrd).toBe(1)

    const rawOverrides = acdbReadDimStyleOverrides(dim)
    expect(rawOverrides.length).toBeGreaterThan(0)
  })
})
