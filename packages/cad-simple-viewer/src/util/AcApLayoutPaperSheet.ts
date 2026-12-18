import {
  type AcDbDatabase,
  type AcDbLayout,
  type AcDbObjectId,
  AcDbPlotPaperUnits,
  AcDbPlotRotation,
  AcGeBox2d
} from '@mlightcad/data-model'

/**
 * Paper-space sheet and printable area boxes in Paper Space drawing units.
 */
export interface AcApLayoutPaperSheet {
  /** Outer physical paper rectangle in Paper Space coordinates. */
  sheetBox: AcGeBox2d
  /** Inner printable-area boundary (unprintable margins inset). */
  printableBox: AcGeBox2d
  /** True when at least one unprintable margin is strictly positive. */
  hasMargins: boolean
}

/**
 * Resolves the paper sheet and printable-area geometry for `layout` using
 * AutoCAD `Layout` coordinates (printable lower-left at `(0, 0)` shifted by
 * `-plotOrigin`, converted to inches when `plotPaperUnits === kInches`).
 *
 * Returns `undefined` when `layout` has no positive paper size.
 */
export function acapResolveLayoutPaperSheet(
  layout: AcDbLayout | undefined | null
): AcApLayoutPaperSheet | undefined {
  if (!layout) return undefined
  const size = layout.plotPaperSize
  const rawWidthMm = size?.x ?? 0
  const rawHeightMm = size?.y ?? 0
  if (
    !Number.isFinite(rawWidthMm) ||
    !Number.isFinite(rawHeightMm) ||
    !(rawWidthMm > 0) ||
    !(rawHeightMm > 0)
  ) {
    return undefined
  }

  const unitScale =
    layout.plotPaperUnits === AcDbPlotPaperUnits.kInches ? 1 / 25.4 : 1
  const plotScale = resolvePlotScaleRatio(layout)
  const toDrawing = unitScale / plotScale
  const width = rawWidthMm * toDrawing
  const height = rawHeightMm * toDrawing

  const margins = layout.plotPaperMargins
  const mL = Math.max(0, margins?.left ?? 0) * toDrawing
  const mB = Math.max(0, margins?.bottom ?? 0) * toDrawing
  const mR = Math.max(0, margins?.right ?? 0) * toDrawing
  const mT = Math.max(0, margins?.top ?? 0) * toDrawing

  const ox =
    (Number.isFinite(layout.plotOrigin?.x) ? layout.plotOrigin.x : 0) *
    toDrawing
  const oy =
    (Number.isFinite(layout.plotOrigin?.y) ? layout.plotOrigin.y : 0) *
    toDrawing

  let sheetWidth = width
  let sheetHeight = height
  let lowerMarginX = mL
  let lowerMarginY = mB
  let upperMarginX = mR
  let upperMarginY = mT

  switch (layout.plotRotation) {
    case AcDbPlotRotation.k90degrees:
      sheetWidth = height
      sheetHeight = width
      lowerMarginX = mB
      lowerMarginY = mL
      upperMarginX = mT
      upperMarginY = mR
      break
    case AcDbPlotRotation.k180degrees:
      sheetWidth = width
      sheetHeight = height
      lowerMarginX = mR
      lowerMarginY = mT
      upperMarginX = mL
      upperMarginY = mB
      break
    case AcDbPlotRotation.k270degrees:
      sheetWidth = height
      sheetHeight = width
      lowerMarginX = mT
      lowerMarginY = mR
      upperMarginX = mB
      upperMarginY = mL
      break
    default:
      break
  }

  const sheetMinX = -lowerMarginX - ox
  const sheetMinY = -lowerMarginY - oy
  const sheetBox = new AcGeBox2d(
    { x: sheetMinX, y: sheetMinY },
    { x: sheetMinX + sheetWidth, y: sheetMinY + sheetHeight }
  )

  const printableW = Math.max(0, sheetWidth - lowerMarginX - upperMarginX)
  const printableH = Math.max(0, sheetHeight - lowerMarginY - upperMarginY)
  const printMinX = -ox
  const printMinY = -oy
  const printableBox = new AcGeBox2d(
    { x: printMinX, y: printMinY },
    { x: printMinX + printableW, y: printMinY + printableH }
  )

  const hasMargins =
    lowerMarginX > 0 || lowerMarginY > 0 || upperMarginX > 0 || upperMarginY > 0

  return { sheetBox, printableBox, hasMargins }
}

function resolvePlotScaleRatio(layout: AcDbLayout): number {
  if (layout.useStandardScale) {
    const stdScale = layout.stdScale
    if (Number.isFinite(stdScale) && stdScale > 0) {
      return stdScale
    }
    return 1
  }
  const num = layout.customPrintScale?.numerator
  const den = layout.customPrintScale?.denominator
  if (
    Number.isFinite(num) &&
    Number.isFinite(den) &&
    num > 0 &&
    den > 0
  ) {
    return num / den
  }
  return 1
}

/**
 * Finds the {@link AcDbLayout} bound to `layoutBtrId` and resolves its paper
 * sheet specification, or returns `undefined` for Model / non-paper blocks.
 */
export function acapResolvePaperSheetForLayoutBtr(
  db: AcDbDatabase | undefined | null,
  layoutBtrId: AcDbObjectId | undefined | null
): AcApLayoutPaperSheet | undefined {
  if (!db || !layoutBtrId) return undefined
  const modelId = db.tables.blockTable.modelSpace?.objectId
  if (modelId && layoutBtrId === modelId) return undefined
  const btr = db.tables.blockTable.getIdAt(layoutBtrId)
  if (!btr || btr.isModelSapce || !btr.isPaperSapce) return undefined

  const layouts = db.objects.layout
  if (!layouts) return undefined
  const direct = layouts.getBtrIdAt?.(layoutBtrId)
  if (direct) return acapResolveLayoutPaperSheet(direct)
  for (const layout of layouts.newIterator()) {
    if (String(layout.blockTableRecordId) === String(layoutBtrId)) {
      return acapResolveLayoutPaperSheet(layout)
    }
  }
  return undefined
}
