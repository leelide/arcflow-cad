import {
  AcDbBlockTableRecord,
  AcDbDatabase,
  AcDbLayout,
  AcDbPlotPaperUnits,
  AcDbPlotRotation,
  AcGePoint2d
} from '@mlightcad/data-model'

import {
  acapResolveLayoutPaperSheet,
  acapResolvePaperSheetForLayoutBtr
} from '../src/util/AcApLayoutPaperSheet'

function createLayout(opts: {
  paperWidthMm?: number
  paperHeightMm?: number
  marginsMm?: { left: number; bottom: number; right: number; top: number }
  units?: AcDbPlotPaperUnits
  rotation?: AcDbPlotRotation
  origin?: { x: number; y: number }
  btrId?: string
}): AcDbLayout {
  const layout = new AcDbLayout()
  layout.plotPaperSize = new AcGePoint2d(
    opts.paperWidthMm ?? 420,
    opts.paperHeightMm ?? 297
  )
  layout.plotPaperMargins = opts.marginsMm ?? {
    left: 10,
    bottom: 10,
    right: 10,
    top: 10
  }
  layout.plotPaperUnits = opts.units ?? AcDbPlotPaperUnits.kMillimeters
  layout.plotRotation = opts.rotation ?? AcDbPlotRotation.k0degrees
  layout.plotOrigin = new AcGePoint2d(opts.origin?.x ?? 0, opts.origin?.y ?? 0)
  if (opts.btrId != null) {
    layout.blockTableRecordId = opts.btrId
  }
  return layout
}

describe('acapResolveLayoutPaperSheet', () => {
  it('returns undefined when layout is nullish or paper size is non-positive', () => {
    expect(acapResolveLayoutPaperSheet(undefined)).toBeUndefined()
    expect(
      acapResolveLayoutPaperSheet(createLayout({ paperWidthMm: 0 }))
    ).toBeUndefined()
    expect(
      acapResolveLayoutPaperSheet(createLayout({ paperHeightMm: -5 }))
    ).toBeUndefined()
  })

  it('computes 0-degree millimeter sheet and printable boxes around plotOrigin', () => {
    const layout = createLayout({
      paperWidthMm: 420,
      paperHeightMm: 297,
      marginsMm: { left: 10, bottom: 5, right: 15, top: 8 },
      rotation: AcDbPlotRotation.k0degrees,
      origin: { x: 20, y: 10 }
    })

    const resolved = acapResolveLayoutPaperSheet(layout)
    expect(resolved).toBeDefined()
    expect(resolved!.hasMargins).toBe(true)
    expect(resolved!.sheetBox.min).toMatchObject({ x: -30, y: -15 })
    expect(resolved!.sheetBox.max).toMatchObject({ x: 390, y: 282 })
    expect(resolved!.printableBox.min).toMatchObject({ x: -20, y: -10 })
    expect(resolved!.printableBox.max).toMatchObject({ x: 375, y: 274 })
  })

  it('handles 90, 180, and 270 degree plot rotations', () => {
    const margins = { left: 5, bottom: 10, right: 15, top: 20 }

    const rot90 = acapResolveLayoutPaperSheet(
      createLayout({
        paperWidthMm: 200,
        paperHeightMm: 100,
        marginsMm: margins,
        rotation: AcDbPlotRotation.k90degrees
      })
    )!
    expect(rot90.sheetBox.min).toMatchObject({ x: -10, y: -5 })
    expect(rot90.sheetBox.max).toMatchObject({ x: 90, y: 195 })
    expect(rot90.printableBox.max).toMatchObject({ x: 70, y: 180 })

    const rot180 = acapResolveLayoutPaperSheet(
      createLayout({
        paperWidthMm: 200,
        paperHeightMm: 100,
        marginsMm: margins,
        rotation: AcDbPlotRotation.k180degrees
      })
    )!
    expect(rot180.sheetBox.min).toMatchObject({ x: -15, y: -20 })
    expect(rot180.sheetBox.max).toMatchObject({ x: 185, y: 80 })
    expect(rot180.printableBox.max).toMatchObject({ x: 180, y: 70 })

    const rot270 = acapResolveLayoutPaperSheet(
      createLayout({
        paperWidthMm: 200,
        paperHeightMm: 100,
        marginsMm: margins,
        rotation: AcDbPlotRotation.k270degrees
      })
    )!
    expect(rot270.sheetBox.min).toMatchObject({ x: -20, y: -15 })
    expect(rot270.sheetBox.max).toMatchObject({ x: 80, y: 185 })
    expect(rot270.printableBox.max).toMatchObject({ x: 70, y: 180 })
  })

  it('converts mm paper size and margins to inches when plotPaperUnits is kInches', () => {
    const layout = createLayout({
      paperWidthMm: 254,
      paperHeightMm: 508,
      marginsMm: { left: 25.4, bottom: 25.4, right: 25.4, top: 25.4 },
      units: AcDbPlotPaperUnits.kInches,
      origin: { x: 25.4, y: 50.8 }
    })

    const resolved = acapResolveLayoutPaperSheet(layout)!
    expect(resolved.sheetBox.min.x).toBeCloseTo(-2, 6)
    expect(resolved.sheetBox.min.y).toBeCloseTo(-3, 6)
    expect(resolved.sheetBox.max.x).toBeCloseTo(8, 6)
    expect(resolved.sheetBox.max.y).toBeCloseTo(17, 6)
    expect(resolved.printableBox.min.x).toBeCloseTo(-1, 6)
    expect(resolved.printableBox.min.y).toBeCloseTo(-2, 6)
    expect(resolved.printableBox.max.x).toBeCloseTo(7, 6)
    expect(resolved.printableBox.max.y).toBeCloseTo(16, 6)
  })

  it('scales paper sheet dimensions using explicit customPrintScale', () => {
    const layout = createLayout({
      paperWidthMm: 420,
      paperHeightMm: 297,
      marginsMm: { left: 10, bottom: 10, right: 10, top: 10 }
    })
    layout.useStandardScale = false
    layout.customPrintScale = { numerator: 10, denominator: 1 }

    const resolved = acapResolveLayoutPaperSheet(layout)!
    expect(resolved.sheetBox.min.x).toBeCloseTo(-1, 6)
    expect(resolved.sheetBox.min.y).toBeCloseTo(-1, 6)
    expect(resolved.sheetBox.max.x).toBeCloseTo(41, 6)
    expect(resolved.sheetBox.max.y).toBeCloseTo(28.7, 6)
  })
})

describe('acapResolvePaperSheetForLayoutBtr', () => {
  it('returns undefined for Model space and resolves matching Paper space layout', () => {
    const db = new AcDbDatabase()
    const ps = new AcDbBlockTableRecord()
    ps.name = '*PAPER_SPACE10'
    ps.objectId = 'PS_BTR_10'
    db.tables.blockTable.add(ps)

    const layout = createLayout({
      paperWidthMm: 420,
      paperHeightMm: 297,
      marginsMm: { left: 0, bottom: 0, right: 0, top: 0 },
      btrId: ps.objectId
    })
    layout.layoutName = 'Layout1'
    db.objects.layout.setAt(layout.layoutName, layout)

    expect(
      acapResolvePaperSheetForLayoutBtr(
        db,
        db.tables.blockTable.modelSpace.objectId
      )
    ).toBeUndefined()

    const resolved = acapResolvePaperSheetForLayoutBtr(db, ps.objectId)
    expect(resolved).toBeDefined()
    expect(resolved!.hasMargins).toBe(false)
    expect(resolved!.sheetBox.max).toMatchObject({ x: 420, y: 297 })
  })
})
