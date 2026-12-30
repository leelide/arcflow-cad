import {
  AcGeBox2d,
  AcGePoint3d,
  AcGiViewport
} from '@mlightcad/data-model'
import * as THREE from 'three'

import { AcTrRenderer } from '../src/renderer'
import { AcTrBaseView } from '../src/viewport/AcTrBaseView'
import { AcTrViewportView } from '../src/viewport/AcTrViewportView'

function createMockRenderer(): AcTrRenderer {
  return {
    domElement: {} as HTMLCanvasElement,
    setViewport: jest.fn(),
    setScissor: jest.fn(),
    setScissorTest: jest.fn(),
    clearDepth: jest.fn(),
    render: jest.fn()
  } as unknown as AcTrRenderer
}

function createViewport(twist = 0): AcGiViewport {
  const gi = new AcGiViewport()
  gi.id = 'vp-1'
  gi.centerPoint = new AcGePoint3d(10, 10, 0)
  gi.width = 20
  gi.height = 10
  gi.viewCenter = new AcGePoint3d(0, 0, 0)
  gi.viewTarget = new AcGePoint3d(100, 200, 0)
  gi.viewHeight = 100
  gi.viewTwistAngle = twist
  return gi
}

describe('AcTrViewportView MSPACE navigation & transient overlay', () => {
  it('pans viewCenter inversely to paper drag delta', () => {
    const parent = new AcTrBaseView(createMockRenderer(), 800, 600)
    const view = new AcTrViewportView(
      parent,
      createViewport(0),
      createMockRenderer()
    )

    // Viewport width=20, height=10 -> viewWidth=200, viewHeight=100 (scale=10).
    // Dragging paper +2 in X and +1 in Y shifts viewCenter by -20, -10.
    view.panByPaperDelta(2, 1)
    expect(view.viewport.viewCenter.x).toBeCloseTo(-20)
    expect(view.viewport.viewCenter.y).toBeCloseTo(-10)
  })

  it('zooms around an anchor paper point while keeping its model point fixed', () => {
    const parent = new AcTrBaseView(createMockRenderer(), 800, 600)
    const view = new AcTrViewportView(
      parent,
      createViewport(Math.PI / 4),
      createMockRenderer()
    )
    const anchorPaper = { x: 15, y: 12 }
    const beforeModel = view.paperPointToModel(anchorPaper)

    view.zoomAtPaperPoint(0.5, anchorPaper)
    expect(view.viewport.viewHeight).toBeCloseTo(50)

    const afterModel = view.paperPointToModel(anchorPaper)
    expect(afterModel.x).toBeCloseTo(beforeModel.x)
    expect(afterModel.y).toBeCloseTo(beforeModel.y)
  })

  it('frames a model box inside the viewport (accounting for twist)', () => {
    const parent = new AcTrBaseView(createMockRenderer(), 800, 600)
    const view = new AcTrViewportView(
      parent,
      createViewport(Math.PI / 2),
      createMockRenderer()
    )
    const box = new AcGeBox2d({ x: 200, y: 300 }, { x: 240, y: 320 })
    view.zoomToModelBox(box, 1.0)

    // Target is (100, 200), box center is (220, 310) -> delta=(120, 110).
    // Un-rotated by -90 deg -> DCS center=(110, -120).
    expect(view.viewport.viewCenter.x).toBeCloseTo(110)
    expect(view.viewport.viewCenter.y).toBeCloseTo(-120)
    expect(view.viewport.viewHeight).toBeCloseTo(20)
  })

  it('renders transient overlay inside the active viewport scissor when provided', () => {
    const renderer = createMockRenderer()
    const parent = new AcTrBaseView(renderer, 800, 600)
    parent.zoomTo(new AcGeBox2d({ x: 0, y: 0 }, { x: 20, y: 20 }), 1.0)
    const view = new AcTrViewportView(parent, createViewport(0), renderer)
    const scene = new THREE.Scene()
    const transient = new THREE.Group()
    transient.add(new THREE.Mesh())

    view.render(scene, transient)

    expect(renderer.render).toHaveBeenCalledTimes(2)
    expect((renderer.render as jest.Mock).mock.calls[0][0]).toBe(scene)
    expect((renderer.render as jest.Mock).mock.calls[1][0]).toBe(transient)
  })
})
