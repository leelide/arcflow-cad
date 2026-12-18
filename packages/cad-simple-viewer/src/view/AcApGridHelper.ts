import * as THREE from 'three'

import { type AcApGridStyle } from '../app/AcApSettingManager.js'

export interface AcApGridBounds2d {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

export interface AcApGridGeometrySpec {
  stepX: number
  stepY: number
  minorXs: number[]
  majorXs: number[]
  minorYs: number[]
  majorYs: number[]
  hasOriginX: boolean
  hasOriginY: boolean
}

export interface AcApGridColors {
  minorColor: number
  majorColor: number
  dotColor: number
  axisXColor: number
  axisYColor: number
}

export interface AcApBuildThreeGridOptions {
  bounds: AcApGridBounds2d
  viewportWidthPx: number
  viewportHeightPx: number
  spacingX: number
  spacingY: number
  majorInterval: number
  style: AcApGridStyle
  backgroundColor: number
  customColor: number | null
  showOriginAxes: boolean
}

const MAX_GRID_LINES_PER_AXIS = 220
const LINE_MIN_PIXEL_GAP = 12
const DOT_MIN_PIXEL_GAP = 18

/**
 * Computes an adaptive grid step starting from `baseSpacing` so adjacent
 * lines stay at least `minPixelGap` CSS pixels apart and total lines never
 * exceed `maxLines`. Multiplies by `majorInterval` (or `2` when 1) so zoomed
 * major lines remain exact multiples of `baseSpacing`.
 */
export function acapComputeAdaptiveGridStep(
  worldSpan: number,
  pxSpan: number,
  baseSpacing: number,
  majorInterval: number,
  minPixelGap = LINE_MIN_PIXEL_GAP,
  maxLines = MAX_GRID_LINES_PER_AXIS
): number {
  const safeBase =
    Number.isFinite(baseSpacing) && baseSpacing > 0 ? baseSpacing : 10
  if (
    !Number.isFinite(worldSpan) ||
    worldSpan <= 0 ||
    !Number.isFinite(pxSpan) ||
    pxSpan <= 0
  ) {
    return safeBase
  }
  const pxPerUnit = pxSpan / worldSpan
  const factor = majorInterval >= 2 ? Math.round(majorInterval) : 2
  let step = safeBase
  for (let iter = 0; iter < 32; iter++) {
    const pixelGap = step * pxPerUnit
    const lineCount = worldSpan / step
    if (pixelGap >= minPixelGap && lineCount <= maxLines) {
      break
    }
    const next = step * factor
    if (!Number.isFinite(next) || next <= step) break
    step = next
  }
  return step
}

/**
 * Computes minor, major, and origin-axis positions inside `bounds`.
 */
export function acapComputeGridLines(
  bounds: AcApGridBounds2d,
  viewportWidthPx: number,
  viewportHeightPx: number,
  spacingX: number,
  spacingY: number,
  majorInterval: number,
  showOriginAxes: boolean,
  style: AcApGridStyle = 'lines'
): AcApGridGeometrySpec | undefined {
  const spanX = bounds.maxX - bounds.minX
  const spanY = bounds.maxY - bounds.minY
  if (
    !Number.isFinite(spanX) ||
    !Number.isFinite(spanY) ||
    spanX <= 1e-9 ||
    spanY <= 1e-9
  ) {
    return undefined
  }

  const minPx = style === 'dots' ? DOT_MIN_PIXEL_GAP : LINE_MIN_PIXEL_GAP
  const safeMajor = Math.max(1, Math.round(majorInterval || 5))
  const stepX = acapComputeAdaptiveGridStep(
    spanX,
    viewportWidthPx,
    spacingX,
    safeMajor,
    minPx
  )
  const stepY = acapComputeAdaptiveGridStep(
    spanY,
    viewportHeightPx,
    spacingY,
    safeMajor,
    minPx
  )

  const ixStart = Math.ceil(bounds.minX / stepX - 1e-9)
  const ixEnd = Math.floor(bounds.maxX / stepX + 1e-9)
  const iyStart = Math.ceil(bounds.minY / stepY - 1e-9)
  const iyEnd = Math.floor(bounds.maxY / stepY + 1e-9)

  const minorXs: number[] = []
  const majorXs: number[] = []
  const minorYs: number[] = []
  const majorYs: number[] = []
  let hasOriginX = false
  let hasOriginY = false

  for (let ix = ixStart; ix <= ixEnd; ix++) {
    const coord = ix * stepX
    if (ix === 0 && showOriginAxes) {
      hasOriginY = true
    } else if (ix % safeMajor === 0) {
      majorXs.push(coord)
    } else {
      minorXs.push(coord)
    }
  }

  for (let iy = iyStart; iy <= iyEnd; iy++) {
    const coord = iy * stepY
    if (iy === 0 && showOriginAxes) {
      hasOriginX = true
    } else if (iy % safeMajor === 0) {
      majorYs.push(coord)
    } else {
      minorYs.push(coord)
    }
  }

  return {
    stepX,
    stepY,
    minorXs,
    majorXs,
    minorYs,
    majorYs,
    hasOriginX,
    hasOriginY
  }
}

/**
 * Resolves grid minor/major/dot/axis colors contrasting against `backgroundColor`.
 */
export function acapResolveGridColors(
  backgroundColor: number,
  customColor: number | null
): AcApGridColors {
  const bg = new THREE.Color(backgroundColor & 0xffffff)
  const luminance = 0.2126 * bg.r + 0.7152 * bg.g + 0.0722 * bg.b
  const isLight = luminance > 0.5
  const contrastTarget = new THREE.Color(isLight ? 0x000000 : 0xffffff)
  const axisXColor = isLight ? 0xc0392b : 0xb94a48
  const axisYColor = isLight ? 0x2e7d32 : 0x4caf50

  if (customColor == null) {
    return {
      minorColor: bg
        .clone()
        .lerp(contrastTarget, isLight ? 0.08 : 0.1)
        .getHex(),
      majorColor: bg
        .clone()
        .lerp(contrastTarget, isLight ? 0.18 : 0.22)
        .getHex(),
      dotColor: bg
        .clone()
        .lerp(contrastTarget, isLight ? 0.34 : 0.38)
        .getHex(),
      axisXColor,
      axisYColor
    }
  }

  const userColor = new THREE.Color(customColor & 0xffffff)
  return {
    minorColor: bg.clone().lerp(userColor, 0.42).getHex(),
    majorColor: userColor.getHex(),
    dotColor: userColor.getHex(),
    axisXColor,
    axisYColor
  }
}

function addLineSegmentsObject(
  group: THREE.Group,
  positions: number[],
  color: number,
  opacity: number,
  renderOrder: number
): void {
  if (positions.length === 0) return
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  const mat = new THREE.LineBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    depthTest: false,
    depthWrite: false,
    toneMapped: false
  })
  const lines = new THREE.LineSegments(geo, mat)
  lines.renderOrder = renderOrder
  lines.frustumCulled = false
  group.add(lines)
}

function addPointsObject(
  group: THREE.Group,
  positions: number[],
  color: number,
  sizePx: number,
  opacity: number,
  renderOrder: number
): void {
  if (positions.length === 0) return
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  const mat = new THREE.PointsMaterial({
    color,
    size: sizePx,
    sizeAttenuation: false,
    transparent: opacity < 1,
    opacity,
    depthTest: false,
    depthWrite: false,
    toneMapped: false
  })
  const points = new THREE.Points(geo, mat)
  points.renderOrder = renderOrder
  points.frustumCulled = false
  group.add(points)
}

/**
 * Builds a disposable Three.js `Group` containing the drawing grid on the
 * WCS XY plane (`Z = 0`), or `null` when no visible grid items fall inside
 * `options.bounds`.
 */
export function acapBuildThreeGridGroup(
  options: AcApBuildThreeGridOptions
): THREE.Group | null {
  const { bounds, style, showOriginAxes } = options
  const spec = acapComputeGridLines(
    bounds,
    options.viewportWidthPx,
    options.viewportHeightPx,
    options.spacingX,
    options.spacingY,
    options.majorInterval,
    showOriginAxes,
    style
  )
  if (!spec) return null

  const colors = acapResolveGridColors(
    options.backgroundColor,
    options.customColor
  )
  const group = new THREE.Group()
  group.name = 'DrawingGridOverlay'

  if (style === 'dots') {
    const allXs = [
      ...spec.minorXs,
      ...spec.majorXs,
      ...(spec.hasOriginY ? [0] : [])
    ]
    const allYs = [
      ...spec.minorYs,
      ...spec.majorYs,
      ...(spec.hasOriginX ? [0] : [])
    ]
    if (allXs.length > 0 && allYs.length > 0) {
      const minorDots: number[] = []
      const majorDots: number[] = []
      const majorXSet = new Set(spec.majorXs)
      const majorYSet = new Set(spec.majorYs)
      if (spec.hasOriginY) majorXSet.add(0)
      if (spec.hasOriginX) majorYSet.add(0)
      for (const x of allXs) {
        for (const y of allYs) {
          if (majorXSet.has(x) && majorYSet.has(y)) {
            majorDots.push(x, y, 0)
          } else {
            minorDots.push(x, y, 0)
          }
        }
      }
      addPointsObject(group, minorDots, colors.dotColor, 2, 0.72, -4)
      addPointsObject(group, majorDots, colors.majorColor, 3, 0.92, -3)
    }
  } else {
    const minorPositions: number[] = []
    for (const x of spec.minorXs) {
      minorPositions.push(x, bounds.minY, 0, x, bounds.maxY, 0)
    }
    for (const y of spec.minorYs) {
      minorPositions.push(bounds.minX, y, 0, bounds.maxX, y, 0)
    }
    addLineSegmentsObject(group, minorPositions, colors.minorColor, 0.85, -4)

    const majorPositions: number[] = []
    for (const x of spec.majorXs) {
      majorPositions.push(x, bounds.minY, 0, x, bounds.maxY, 0)
    }
    for (const y of spec.majorYs) {
      majorPositions.push(bounds.minX, y, 0, bounds.maxX, y, 0)
    }
    addLineSegmentsObject(group, majorPositions, colors.majorColor, 0.92, -3)
  }

  if (showOriginAxes) {
    if (spec.hasOriginX) {
      addLineSegmentsObject(
        group,
        [bounds.minX, 0, 0, bounds.maxX, 0, 0],
        colors.axisXColor,
        0.55,
        -2
      )
    }
    if (spec.hasOriginY) {
      addLineSegmentsObject(
        group,
        [0, bounds.minY, 0, 0, bounds.maxY, 0],
        colors.axisYColor,
        0.55,
        -2
      )
    }
  }

  return group.children.length > 0 ? group : null
}

/**
 * Disposes all geometries and materials inside a grid group built by
 * {@link acapBuildThreeGridGroup}.
 */
export function acapDisposeThreeGridGroup(group: THREE.Group | null): void {
  if (!group) return
  group.traverse(obj => {
    if (obj instanceof THREE.LineSegments || obj instanceof THREE.Points) {
      obj.geometry?.dispose()
      if (Array.isArray(obj.material)) {
        obj.material.forEach(mat => mat.dispose())
      } else {
        obj.material?.dispose()
      }
    }
  })
}
