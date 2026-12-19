import {
  AcDbDatabase,
  acdbHostApplicationServices,
  AcDbSystemVariables,
  AcDbSysVarManager,
  AcGePoint2dLike
} from '@mlightcad/data-model'

import { AcApUcsService } from '../../service/AcApUcsService.js'

/**
 * Returns whether orthogonal cursor locking is enabled for the given database.
 */
export function isOrthoModeEnabled(database?: AcDbDatabase): boolean {
  const db = database ?? acdbHostApplicationServices().workingDatabase
  const raw = AcDbSysVarManager.instance().getVar(
    AcDbSystemVariables.ORTHOMODE,
    db
  )
  return Number(raw) !== 0
}

const ORTHO_INCREMENT_RAD = (15 * Math.PI) / 180

function snapPointTo15Deg(
  dx: number,
  dy: number,
  originX: number,
  originY: number
): { x: number; y: number } {
  const len = Math.hypot(dx, dy)
  if (len < 1e-10) {
    return { x: originX, y: originY }
  }
  const rawAngle = Math.atan2(dy, dx)
  const snappedAngle =
    Math.round(rawAngle / ORTHO_INCREMENT_RAD) * ORTHO_INCREMENT_RAD
  return {
    x: originX + len * Math.cos(snappedAngle),
    y: originY + len * Math.sin(snappedAngle)
  }
}

/**
 * Constrains a point to 15-degree angular increments relative to a reference
 * point in the current UCS.
 */
export function constrainToOrtho(
  point: AcGePoint2dLike,
  reference: AcGePoint2dLike,
  database?: AcDbDatabase
): AcGePoint2dLike {
  const frame = AcApUcsService.getActiveFrame(database)
  if (AcApUcsService.isWorldFrame(frame)) {
    return snapPointTo15Deg(
      point.x - reference.x,
      point.y - reference.y,
      reference.x,
      reference.y
    )
  }

  const pU = AcApUcsService.wcsToUcs(
    { x: point.x, y: point.y, z: 0 },
    frame,
    database
  )
  const rU = AcApUcsService.wcsToUcs(
    { x: reference.x, y: reference.y, z: 0 },
    frame,
    database
  )
  const snapped = snapPointTo15Deg(pU.x - rU.x, pU.y - rU.y, rU.x, rU.y)
  const wcs = AcApUcsService.ucsToWcs(
    { x: snapped.x, y: snapped.y, z: 0 },
    frame,
    database
  )
  return { x: wcs.x, y: wcs.y }
}
