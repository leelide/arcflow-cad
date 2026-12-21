import {
  AcDbDatabase,
  AcDbHatch,
  AcDbHatchPatternType,
  acdbHostApplicationServices,
  AcGeLine2d,
  AcGeLoop2d,
  AcGePolyline2d
} from '@mlightcad/data-model'

import { acapRepairDatabaseHatches } from '../src/service/AcApHatchRepair'

describe('AcApHatchRepair', () => {
  it('closes unflagged polyline loops, normalizes scale, and seals near-closed edge loops', () => {
    const db = new AcDbDatabase()
    acdbHostApplicationServices().workingDatabase = db
    db.createDefaultData()

    const hatch = new AcDbHatch()
    hatch.patternName = 'ansi31'
    hatch.patternType = AcDbHatchPatternType.Predefined
    hatch.patternScale = 0

    const openPoly = new AcGePolyline2d([
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 50 },
      { x: 0, y: 50 }
    ])
    openPoly.closed = false
    hatch.add(openPoly)

    const nearClosedEdgeLoop = new AcGeLoop2d()
    nearClosedEdgeLoop.add(
      new AcGeLine2d({ x: 10, y: 10 }, { x: 40, y: 10 })
    )
    nearClosedEdgeLoop.add(
      new AcGeLine2d({ x: 40, y: 10 }, { x: 40, y: 30 })
    )
    nearClosedEdgeLoop.add(
      new AcGeLine2d({ x: 40, y: 30 }, { x: 10, y: 30 })
    )
    nearClosedEdgeLoop.add(
      new AcGeLine2d({ x: 10, y: 30 }, { x: 10, y: 11.5 })
    )
    hatch.add(nearClosedEdgeLoop)

    db.tables.blockTable.modelSpace.appendEntity(hatch)

    const summary = acapRepairDatabaseHatches(db)
    expect(summary.inspected).toBe(1)
    expect(summary.repaired).toBe(1)
    expect(hatch.patternScale).toBe(1)
    expect(hatch.definitionLines.length).toBeGreaterThan(0)
    expect((hatch.loops[0] as AcGePolyline2d).closed).toBe(true)
    expect(
      AcGeLoop2d.edgesFormClosedCycle(
        (hatch.loops[1] as AcGeLoop2d).curves,
        1.0
      )
    ).toBe(true)
  })
})
