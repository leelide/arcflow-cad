/**
 * @jest-environment jsdom
 */
import { acedAttachTabletMultiFingerGestures } from '../src/editor/input/ui/AcEdTabletGestures'

function makeTouch(id: number, x: number, y: number): Touch {
  return {
    identifier: id,
    clientX: x,
    clientY: y
  } as Touch
}

function dispatchTouch(
  target: EventTarget,
  type: string,
  touches: Touch[],
  changedTouches: Touch[]
) {
  const event = new Event(type, { bubbles: true, cancelable: true }) as TouchEvent
  Object.defineProperty(event, 'touches', { value: touches })
  Object.defineProperty(event, 'changedTouches', { value: changedTouches })
  target.dispatchEvent(event)
}

describe('acedAttachTabletMultiFingerGestures', () => {
  let element: HTMLElement
  let dispose: () => void

  beforeEach(() => {
    jest.useFakeTimers()
    element = document.createElement('div')
    document.body.appendChild(element)
  })

  afterEach(() => {
    dispose?.()
    element.remove()
    jest.useRealTimers()
  })

  it('fires onTwoFingerTap on a quick two-finger tap', () => {
    const onTwo = jest.fn()
    const onThree = jest.fn()
    dispose = acedAttachTabletMultiFingerGestures({
      element,
      onTwoFingerTap: onTwo,
      onThreeFingerTap: onThree
    })

    const t1 = makeTouch(1, 100, 100)
    const t2 = makeTouch(2, 160, 110)
    dispatchTouch(element, 'touchstart', [t1, t2], [t1, t2])
    jest.advanceTimersByTime(100)
    dispatchTouch(element, 'touchend', [], [t1, t2])

    expect(onTwo).toHaveBeenCalledTimes(1)
    expect(onThree).not.toHaveBeenCalled()
  })

  it('fires onThreeFingerTap on a quick three-finger tap', () => {
    const onTwo = jest.fn()
    const onThree = jest.fn()
    dispose = acedAttachTabletMultiFingerGestures({
      element,
      onTwoFingerTap: onTwo,
      onThreeFingerTap: onThree
    })

    const t1 = makeTouch(1, 100, 100)
    const t2 = makeTouch(2, 160, 110)
    const t3 = makeTouch(3, 210, 115)
    dispatchTouch(element, 'touchstart', [t1, t2], [t1, t2])
    dispatchTouch(element, 'touchstart', [t1, t2, t3], [t3])
    jest.advanceTimersByTime(120)
    dispatchTouch(element, 'touchend', [t3], [t1, t2])
    dispatchTouch(element, 'touchend', [], [t3])

    expect(onTwo).not.toHaveBeenCalled()
    expect(onThree).toHaveBeenCalledTimes(1)
  })

  it('ignores pinch/pan when fingers move past threshold', () => {
    const onTwo = jest.fn()
    dispose = acedAttachTabletMultiFingerGestures({
      element,
      onTwoFingerTap: onTwo
    })

    const t1 = makeTouch(1, 100, 100)
    const t2 = makeTouch(2, 160, 100)
    dispatchTouch(element, 'touchstart', [t1, t2], [t1, t2])
    dispatchTouch(
      element,
      'touchmove',
      [makeTouch(1, 100, 100), makeTouch(2, 200, 100)],
      [makeTouch(2, 200, 100)]
    )
    dispatchTouch(element, 'touchend', [], [t1, t2])

    expect(onTwo).not.toHaveBeenCalled()
  })

  it('ignores slow holds past maxTapDurationMs', () => {
    const onTwo = jest.fn()
    dispose = acedAttachTabletMultiFingerGestures({
      element,
      onTwoFingerTap: onTwo
    })

    const t1 = makeTouch(1, 100, 100)
    const t2 = makeTouch(2, 160, 100)
    dispatchTouch(element, 'touchstart', [t1, t2], [t1, t2])
    jest.advanceTimersByTime(500)
    dispatchTouch(element, 'touchend', [], [t1, t2])

    expect(onTwo).not.toHaveBeenCalled()
  })

  it('respects shouldTrigger predicate', () => {
    const onTwo = jest.fn()
    dispose = acedAttachTabletMultiFingerGestures({
      element,
      shouldTrigger: () => false,
      onTwoFingerTap: onTwo
    })

    const t1 = makeTouch(1, 100, 100)
    const t2 = makeTouch(2, 160, 100)
    dispatchTouch(element, 'touchstart', [t1, t2], [t1, t2])
    dispatchTouch(element, 'touchend', [], [t1, t2])

    expect(onTwo).not.toHaveBeenCalled()
  })
})
