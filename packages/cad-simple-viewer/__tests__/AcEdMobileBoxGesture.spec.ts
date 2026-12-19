/**
 * @jest-environment jsdom
 */
import { acedAttachMobileBoxGesture } from '../src/editor/input/ui/AcEdMobileBoxGesture'
import { acedResetTouchMouseGuard } from '../src/editor/input/ui/AcEdTouchPointSession'

class TestPointerEvent extends MouseEvent {
  readonly pointerId: number
  readonly pointerType: string

  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init)
    this.pointerId = init.pointerId ?? 1
    this.pointerType = init.pointerType ?? 'mouse'
  }
}

Object.assign(globalThis, { PointerEvent: TestPointerEvent })

function dispatchPointer(
  target: EventTarget,
  type: string,
  init: PointerEventInit
) {
  target.dispatchEvent(
    new TestPointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerType: 'touch',
      button: 0,
      buttons: type === 'pointerup' || type === 'pointercancel' ? 0 : 1,
      ...init
    })
  )
}

describe('acedAttachMobileBoxGesture', () => {
  let element: HTMLElement
  let dispose: () => void

  beforeEach(() => {
    jest.useFakeTimers()
    element = document.createElement('div')
    Object.assign(element, {
      setPointerCapture: jest.fn(),
      releasePointerCapture: jest.fn(),
      hasPointerCapture: jest.fn(() => false)
    })
    document.body.appendChild(element)
  })

  afterEach(() => {
    dispose?.()
    element.remove()
    acedResetTouchMouseGuard()
    jest.useRealTimers()
  })

  it('does not start a box on a short tap', () => {
    const onActivate = jest.fn()
    const onBoxEnd = jest.fn()
    const onTap = jest.fn()
    dispose = acedAttachMobileBoxGesture({
      element,
      onActivate,
      onMove: jest.fn(),
      onBoxEnd,
      onTap
    })

    dispatchPointer(element, 'pointerdown', {
      pointerId: 1,
      clientX: 10,
      clientY: 20
    })
    dispatchPointer(window, 'pointerup', {
      pointerId: 1,
      clientX: 10,
      clientY: 20
    })

    expect(onActivate).not.toHaveBeenCalled()
    expect(onBoxEnd).not.toHaveBeenCalled()
    expect(onTap).toHaveBeenCalledWith(10, 20)
  })

  it('locks the first corner after 1s and commits on release', () => {
    const onActivate = jest.fn()
    const onMove = jest.fn()
    const onBoxEnd = jest.fn()
    const setNavigationEnabled = jest.fn()
    dispose = acedAttachMobileBoxGesture({
      element,
      onActivate,
      onMove,
      onBoxEnd,
      setNavigationEnabled
    })

    dispatchPointer(element, 'pointerdown', {
      pointerId: 7,
      clientX: 40,
      clientY: 50
    })
    jest.advanceTimersByTime(500)
    expect(onActivate).toHaveBeenCalledWith(40, 50)
    expect(setNavigationEnabled).toHaveBeenCalledWith(false)

    dispatchPointer(element, 'pointermove', {
      pointerId: 7,
      clientX: 120,
      clientY: 80
    })
    expect(onMove).toHaveBeenCalledWith(120, 80)

    dispatchPointer(window, 'pointerup', {
      pointerId: 7,
      clientX: 120,
      clientY: 80
    })
    expect(onBoxEnd).toHaveBeenCalledWith(120, 80, true)
    expect(setNavigationEnabled).toHaveBeenCalledWith(true)
  })

  it('aborts to pan when the finger moves before the long-press', () => {
    const onActivate = jest.fn()
    dispose = acedAttachMobileBoxGesture({
      element,
      onActivate,
      onMove: jest.fn(),
      onBoxEnd: jest.fn()
    })

    dispatchPointer(element, 'pointerdown', {
      pointerId: 2,
      clientX: 0,
      clientY: 0
    })
    dispatchPointer(element, 'pointermove', {
      pointerId: 2,
      clientX: 30,
      clientY: 0
    })
    jest.advanceTimersByTime(500)
    expect(onActivate).not.toHaveBeenCalled()
  })

  it('triggers onDoubleTap for two quick nearby short taps only', () => {
    const onTap = jest.fn()
    const onDoubleTap = jest.fn()
    dispose = acedAttachMobileBoxGesture({
      element,
      onActivate: jest.fn(),
      onMove: jest.fn(),
      onBoxEnd: jest.fn(),
      onTap,
      onDoubleTap
    })

    // First quick tap
    dispatchPointer(element, 'pointerdown', {
      pointerId: 3,
      clientX: 50,
      clientY: 60
    })
    dispatchPointer(window, 'pointerup', {
      pointerId: 3,
      clientX: 51,
      clientY: 61
    })
    expect(onTap).toHaveBeenCalledTimes(1)
    expect(onDoubleTap).not.toHaveBeenCalled()

    // Second quick tap within 350ms and 24px
    jest.advanceTimersByTime(150)
    dispatchPointer(element, 'pointerdown', {
      pointerId: 4,
      clientX: 54,
      clientY: 63
    })
    dispatchPointer(window, 'pointerup', {
      pointerId: 4,
      clientX: 54,
      clientY: 63
    })
    expect(onTap).toHaveBeenCalledTimes(2)
    expect(onDoubleTap).toHaveBeenCalledTimes(1)
    expect(onDoubleTap).toHaveBeenCalledWith(54, 63)

    // Third tap starts a fresh sequence, does not fire double-tap immediately
    jest.advanceTimersByTime(100)
    dispatchPointer(element, 'pointerdown', {
      pointerId: 5,
      clientX: 54,
      clientY: 63
    })
    dispatchPointer(window, 'pointerup', {
      pointerId: 5,
      clientX: 54,
      clientY: 63
    })
    expect(onDoubleTap).toHaveBeenCalledTimes(1)

    // Far away tap (> 24px) does not count as double-tap
    jest.advanceTimersByTime(100)
    dispatchPointer(element, 'pointerdown', {
      pointerId: 6,
      clientX: 120,
      clientY: 63
    })
    dispatchPointer(window, 'pointerup', {
      pointerId: 6,
      clientX: 120,
      clientY: 63
    })
    expect(onDoubleTap).toHaveBeenCalledTimes(1)

    // Slow second tap (> 350ms) does not count as double-tap
    jest.advanceTimersByTime(400)
    dispatchPointer(element, 'pointerdown', {
      pointerId: 7,
      clientX: 120,
      clientY: 63
    })
    dispatchPointer(window, 'pointerup', {
      pointerId: 7,
      clientX: 120,
      clientY: 63
    })
    expect(onDoubleTap).toHaveBeenCalledTimes(1)
  })

  it('activates box immediately on drag when immediateBox is true without waiting for long-press', () => {
    const onActivate = jest.fn()
    const onMove = jest.fn()
    const onBoxEnd = jest.fn()
    dispose = acedAttachMobileBoxGesture({
      element,
      immediateBox: () => true,
      onActivate,
      onMove,
      onBoxEnd
    })

    dispatchPointer(element, 'pointerdown', {
      pointerId: 9,
      clientX: 30,
      clientY: 40
    })
    expect(onActivate).not.toHaveBeenCalled()

    dispatchPointer(element, 'pointermove', {
      pointerId: 9,
      clientX: 90,
      clientY: 85
    })
    expect(onActivate).toHaveBeenCalledWith(30, 40)
    expect(onMove).toHaveBeenCalledWith(90, 85)

    dispatchPointer(window, 'pointerup', {
      pointerId: 9,
      clientX: 90,
      clientY: 85
    })
    expect(onBoxEnd).toHaveBeenCalledWith(90, 85, true)
  })
})
