/**
 * @jest-environment jsdom
 */
import type { AcGePoint2dLike } from '@mlightcad/data-model'

import {
  acedHidePenCrosshair,
  acedHidePenHud,
  acedHidePenStagedTarget,
  acedIsClientPointOverCanvas,
  acedRefreshPenCrosshair,
  acedRefreshPenStagedTarget
} from '../src/editor/input/ui/AcEdStylusHud'
import type { AcEdBaseView } from '../src/editor/view/AcEdBaseView'

function createMockView() {
  const container = document.createElement('div')
  const canvas = document.createElement('canvas')
  container.appendChild(canvas)
  document.body.appendChild(container)

  jest.spyOn(container, 'getBoundingClientRect').mockReturnValue({
    left: 10,
    top: 20,
    right: 810,
    bottom: 620,
    width: 800,
    height: 600,
    x: 10,
    y: 20,
    toJSON: () => ({})
  })
  jest.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
    left: 10,
    top: 20,
    right: 810,
    bottom: 620,
    width: 800,
    height: 600,
    x: 10,
    y: 20,
    toJSON: () => ({})
  })

  const view = {
    container,
    canvas,
    viewportToContainer(pt: AcGePoint2dLike) {
      return { x: pt.x - 10, y: pt.y - 20 }
    },
    worldToScreen(pt: AcGePoint2dLike) {
      return { x: pt.x * 2, y: pt.y * 2 }
    },
    canvasToContainer(pt: AcGePoint2dLike) {
      return { x: pt.x, y: pt.y }
    }
  } as unknown as AcEdBaseView

  return { view, container, canvas }
}

describe('AcEdStylusHud', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    jest.restoreAllMocks()
  })

  it('positions and toggles the zero-offset stylus crosshair overlay', () => {
    const { view, container } = createMockView()

    acedRefreshPenCrosshair(view, 150, 220, true)
    const crosshair = container.querySelector<HTMLElement>(
      '[data-testid="ml-stylus-crosshair"]'
    )
    expect(crosshair).not.toBeNull()
    expect(crosshair?.style.display).toBe('block')
    expect(crosshair?.style.left).toBe('140px')
    expect(crosshair?.style.top).toBe('200px')
    expect(crosshair?.getAttribute('data-pressed')).toBe('true')

    acedHidePenCrosshair(view)
    expect(crosshair?.style.display).toBe('none')
    expect(crosshair?.getAttribute('data-pressed')).toBe('false')
  })

  it('projects staged two-step target reticle from WCS and hides cleanly', () => {
    const { view, container } = createMockView()

    acedRefreshPenStagedTarget(view, { x: 45, y: 75 })
    const target = container.querySelector<HTMLElement>(
      '[data-testid="ml-stylus-staged-target"]'
    )
    expect(target).not.toBeNull()
    expect(target?.style.display).toBe('block')
    expect(target?.style.left).toBe('90px')
    expect(target?.style.top).toBe('150px')

    acedHidePenStagedTarget(view)
    expect(target?.style.display).toBe('none')

    acedRefreshPenCrosshair(view, 100, 100, false)
    acedRefreshPenStagedTarget(view, { x: 20, y: 30 })
    acedHidePenHud(view)
    expect(
      container.querySelector<HTMLElement>(
        '[data-testid="ml-stylus-crosshair"]'
      )?.style.display
    ).toBe('none')
    expect(target?.style.display).toBe('none')
  })

  it('treats off-canvas and floating dock overlays as cancel drop targets', () => {
    const { view, canvas } = createMockView()
    const dock = document.createElement('aside')
    dock.className = 'ml-tablet-quick-dock'
    const btn = document.createElement('button')
    dock.appendChild(btn)
    document.body.appendChild(dock)

    const origElementsFromPoint = document.elementsFromPoint
    try {
      Object.defineProperty(document, 'elementsFromPoint', {
        configurable: true,
        value: (x: number) => (x < 60 ? [btn, dock, canvas] : [canvas])
      })

      expect(acedIsClientPointOverCanvas(view, 2, 100)).toBe(false)
      expect(acedIsClientPointOverCanvas(view, 30, 100)).toBe(false)
      expect(acedIsClientPointOverCanvas(view, 300, 200)).toBe(true)
    } finally {
      Object.defineProperty(document, 'elementsFromPoint', {
        configurable: true,
        value: origElementsFromPoint
      })
    }
  })
})
