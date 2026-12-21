import {
  type AcDbDatabase,
  AcDbHatch,
  AcDbHatchPatternType,
  AcGeLine2d,
  AcGeLoop2d,
  AcGePolyline2d
} from '@mlightcad/data-model'

export interface AcApHatchRepairSummary {
  inspected: number
  repaired: number
}

function getPolylineClosingTolerance(polyline: AcGePolyline2d): number {
  const vertices = polyline.vertices
  if (vertices.length === 0) return 1
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const v of vertices) {
    if (v.x < minX) minX = v.x
    if (v.y < minY) minY = v.y
    if (v.x > maxX) maxX = v.x
    if (v.y > maxY) maxY = v.y
  }
  const diag = Math.hypot(maxX - minX, maxY - minY)
  return Math.max(1.0, diag * 0.05)
}

function repairPolylineLoop(loop: AcGePolyline2d): boolean {
  if (loop.closed) return false
  const verts = loop.vertices
  if (!verts || verts.length < 2) return false

  if (verts.length === 2) {
    const hasBulge = verts.some(v => Math.abs(v.bulge ?? 0) > 1e-6)
    if (!hasBulge) return false
    loop.closed = true
    return true
  }

  const first = verts[0]
  const last = verts[verts.length - 1]
  const gap = Math.hypot(first.x - last.x, first.y - last.y)
  const tol = getPolylineClosingTolerance(loop)

  // Any 3+ vertex polyline inside an AcDbHatch boundary represents a closed region;
  // close it when endpoints are within tolerance or when it is an unflagged DWG import loop.
  if (gap <= tol || verts.length >= 3) {
    if (gap <= 1e-6 && verts.length > 3) {
      // Remove duplicate closing vertex cleanly if present so loop area stays valid.
      loop.removeVertexAt(verts.length - 1)
    }
    loop.closed = true
    return true
  }
  return false
}

function repairEdgeLoop(loop: AcGeLoop2d): AcGeLoop2d | null {
  const curves = loop.curves
  if (!curves || curves.length === 0) return null
  if (AcGeLoop2d.edgesFormClosedCycle(curves, 1.0)) {
    return null
  }

  // Re-run assembly in case edges arrived out of sequence or reversed in DWG/DXF.
  const assembled = AcGeLoop2d.assembleHatchBoundaryLoops(curves)
  if (
    assembled.length === 1 &&
    AcGeLoop2d.edgesFormClosedCycle(assembled[0].curves, 1.0)
  ) {
    return assembled[0]
  }

  // Check if closing the gap between last curve end and first curve start seals the loop.
  const firstStart = curves[0]?.startPoint
  const lastEnd = curves[curves.length - 1]?.endPoint
  if (firstStart && lastEnd) {
    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity
    for (const edge of curves) {
      for (const pt of [edge.startPoint, edge.endPoint]) {
        if (!pt) continue
        if (pt.x < minX) minX = pt.x
        if (pt.y < minY) minY = pt.y
        if (pt.x > maxX) maxX = pt.x
        if (pt.y > maxY) maxY = pt.y
      }
    }
    const diag = Math.hypot(maxX - minX, maxY - minY)
    const gap = Math.hypot(
      firstStart.x - lastEnd.x,
      firstStart.y - lastEnd.y
    )
    const maxGap = Math.max(2.0, diag * 0.05)
    if (gap > 1e-6 && gap <= maxGap) {
      const closedCurves = [
        ...curves,
        new AcGeLine2d(lastEnd, firstStart)
      ]
      if (AcGeLoop2d.edgesFormClosedCycle(closedCurves, 1.0)) {
        const rebuilt = new AcGeLoop2d()
        for (const edge of closedCurves) {
          rebuilt.add(edge)
        }
        return rebuilt
      }
    }
  }
  return null
}

/**
 * Repairs common DWG/DXF `AcDbHatch` import defects before initial rendering:
 * - normalizes zero/negative `patternScale` to `1`
 * - normalizes predefined/SOLID pattern names when `definitionLines` failed to expand
 * - closes unflagged hatch `AcGePolyline2d` loops and near-closed `AcGeLoop2d` edge cycles
 */
export function acapRepairDatabaseHatches(
  db: AcDbDatabase
): AcApHatchRepairSummary {
  let inspected = 0
  let repaired = 0

  for (const block of db.tables.blockTable.newIterator()) {
    for (const entity of block.newIterator()) {
      if (!(entity instanceof AcDbHatch)) continue
      inspected += 1
      let entityRepaired = false

      const rawName = (entity.patternName ?? '').trim()
      const upperName = rawName.toUpperCase()
      if (upperName === 'SOLID') {
        if (!entity.isSolidFill || rawName !== 'SOLID') {
          entity.isSolidFill = true
          entity.patternName = 'SOLID'
          entity.patternType = AcDbHatchPatternType.Predefined
          entityRepaired = true
        }
      } else {
        if (
          !Number.isFinite(entity.patternScale) ||
          entity.patternScale <= 0
        ) {
          entity.patternScale = 1
          entityRepaired = true
        }
        if (
          !entity.isSolidFill &&
          rawName &&
          entity.patternType === AcDbHatchPatternType.Predefined &&
          entity.definitionLines.length === 0 &&
          rawName !== upperName
        ) {
          entity.patternName = upperName
          entityRepaired = true
        }
      }

      const loops = entity.loops
      if (loops.length > 0) {
        let loopsChanged = false
        const nextLoops = loops.map(loop => {
          if (loop instanceof AcGePolyline2d) {
            if (repairPolylineLoop(loop)) {
              loopsChanged = true
            }
            return loop
          }
          if (loop instanceof AcGeLoop2d) {
            const replacement = repairEdgeLoop(loop)
            if (replacement) {
              loopsChanged = true
              return replacement
            }
            return loop
          }
          return loop
        })

        if (loopsChanged) {
          entity.setLoops(nextLoops)
          entityRepaired = true
        }
      }

      if (entityRepaired) {
        repaired += 1
      }
    }
  }

  return { inspected, repaired }
}
