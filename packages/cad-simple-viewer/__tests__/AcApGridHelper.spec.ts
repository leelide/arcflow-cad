/**
 * @jest-environment jsdom
 */
import { AcDbDatabase, AcDbSysVarManager } from '@mlightcad/data-model'
import * as THREE from 'three'

import { AcApSettingManager } from '../src/app/AcApSettingManager'
import {
  acapBuildThreeGridGroup,
  acapComputeAdaptiveGridStep,
  acapComputeGridLines,
  acapDisposeThreeGridGroup,
  acapResolveGridColors
} from '../src/view/AcApGridHelper'
import {
  AcApGridSysVars,
  acapFormatGridUnitString,
  acapParseGridUnitValue,
  acapReadGridConfig,
  acapRegisterGridSysVars,
  acapSetGridEnabled,
  acapSetGridSpacing,
  acapToggleGridEnabled
} from '../src/view/AcApGridSysVars'

describe('AcApGridHelper', () => {
  it('keeps base spacing when pixel gap and line count are in range, and adapts when zoomed out', () => {
    expect(acapComputeAdaptiveGridStep(100, 1000, 10, 5, 12, 220)).toBe(10)
    // Zoomed way out: 100,000 units over 500 px -> 0.05 px for step 10 -> scales by 5^n
    const zoomedOutStep = acapComputeAdaptiveGridStep(
      100000,
      500,
      10,
      5,
      12,
      220
    )
    expect(zoomedOutStep).toBe(31250 / 5) // 10 * 5^4 = 6250 (6250 * 0.005 = 31.25 px >= 12, 16 lines <= 220)
    expect(100000 / zoomedOutStep).toBeLessThanOrEqual(220)
  })

  it('classifies minor, major, and origin axes in model vs paper mode', () => {
    const modelSpec = acapComputeGridLines(
      { minX: -12, minY: -12, maxX: 12, maxY: 12 },
      800,
      800,
      2,
      2,
      5,
      true
    )!
    expect(modelSpec.hasOriginX).toBe(true)
    expect(modelSpec.hasOriginY).toBe(true)
    expect(modelSpec.majorXs).toEqual([-10, 10])
    expect(modelSpec.minorXs).toContain(2)

    const paperSpec = acapComputeGridLines(
      { minX: -12, minY: -12, maxX: 12, maxY: 12 },
      800,
      800,
      2,
      2,
      5,
      false
    )!
    expect(paperSpec.hasOriginX).toBe(false)
    expect(paperSpec.hasOriginY).toBe(false)
    expect(paperSpec.majorXs).toEqual([-10, 0, 10])
  })

  it('resolves distinct contrasting colors on dark and light backgrounds', () => {
    const onBlack = acapResolveGridColors(0x000000, null)
    const onWhite = acapResolveGridColors(0xffffff, null)
    expect(onBlack.majorColor).toBeGreaterThan(onBlack.minorColor)
    expect(onWhite.majorColor).toBeLessThan(onWhite.minorColor)

    const custom = acapResolveGridColors(0x000000, 0x00ff00)
    expect(custom.majorColor).toBe(0x00ff00)
    expect(custom.dotColor).toBe(0x00ff00)
  })

  it('builds and disposes both line and dot Three.js grid groups', () => {
    const linesGroup = acapBuildThreeGridGroup({
      bounds: { minX: -20, minY: -20, maxX: 20, maxY: 20 },
      viewportWidthPx: 800,
      viewportHeightPx: 600,
      spacingX: 5,
      spacingY: 5,
      majorInterval: 4,
      style: 'lines',
      backgroundColor: 0x000000,
      customColor: null,
      showOriginAxes: true
    })!
    expect(linesGroup).toBeTruthy()
    expect(
      linesGroup.children.some(child => child instanceof THREE.LineSegments)
    ).toBe(true)
    acapDisposeThreeGridGroup(linesGroup)

    const dotsGroup = acapBuildThreeGridGroup({
      bounds: { minX: -20, minY: -20, maxX: 20, maxY: 20 },
      viewportWidthPx: 800,
      viewportHeightPx: 600,
      spacingX: 10,
      spacingY: 10,
      majorInterval: 5,
      style: 'dots',
      backgroundColor: 0xffffff,
      customColor: null,
      showOriginAxes: false
    })!
    expect(dotsGroup).toBeTruthy()
    expect(
      dotsGroup.children.some(child => child instanceof THREE.Points)
    ).toBe(true)
    acapDisposeThreeGridGroup(dotsGroup)
  })
})

describe('AcApGridSysVars', () => {
  beforeEach(() => {
    localStorage.clear()
    AcApSettingManager.resetInstanceForTesting()
  })

  it('parses and formats GRIDUNIT strings and points', () => {
    expect(acapParseGridUnitValue('25')).toEqual({ x: 25, y: 25 })
    expect(acapParseGridUnitValue('10, 20')).toEqual({ x: 10, y: 20 })
    expect(acapParseGridUnitValue({ x: 5, y: 15 })).toEqual({ x: 5, y: 15 })
    expect(acapParseGridUnitValue('-5')).toBeUndefined()
    expect(acapFormatGridUnitString(12.5, 25)).toBe('12.5,25')
  })

  it('synchronizes GRIDMODE and GRIDUNIT with AcApSettingManager', () => {
    const db = new AcDbDatabase()
    acapRegisterGridSysVars()

    expect(acapReadGridConfig().enabled).toBe(false)
    expect(acapToggleGridEnabled(db)).toBe(true)
    expect(AcApSettingManager.instance.gridEnabled).toBe(true)
    expect(
      AcDbSysVarManager.instance().getVar(AcApGridSysVars.GRIDMODE, db)
    ).toBe(1)

    acapSetGridSpacing(50, 25, db)
    expect(acapReadGridConfig().spacingX).toBe(50)
    expect(acapReadGridConfig().spacingY).toBe(25)
    expect(
      AcDbSysVarManager.instance().getVar(AcApGridSysVars.GRIDUNIT, db)
    ).toBe('50,25')

    acapSetGridEnabled(false, db)
    expect(
      AcDbSysVarManager.instance().getVar(AcApGridSysVars.GRIDMODE, db)
    ).toBe(0)
  })
})
