/** @jest-environment jsdom */

jest.mock('../src/i18n/AcApI18n', () => ({
  AcApI18n: {
    t: (key: string) => key,
    currentLocale: 'en',
    events: {
      localeChanged: {
        addEventListener: jest.fn(),
        removeEventListener: jest.fn()
      }
    }
  }
}))

jest.mock('../src/app/AcApDocsUrl', () => ({
  ACAP_DOCS_PATH_MAGNIFIER: 'guide/magnifier.html',
  acapDocsUrl: jest.fn(() => 'https://example.com/docs/guide/magnifier.html')
}))

jest.mock('../src/ui/AcUiHelpPanel', () => ({
  AcUiHelpPanel: jest.fn().mockImplementation(() => ({
    showDocs: jest.fn(),
    setLabels: jest.fn(),
    dispose: jest.fn(),
    isOpen: false
  }))
}))

import {
  ML_UI_COMPACT_MEDIA_QUERY,
  ML_UI_MOBILE_MEDIA_QUERY,
  ML_UI_SESSION_PANEL_WIDTH
} from '../src/editor/global/AcEdUiLayout'
import { AcEdMobileCommandChrome } from '../src/editor/input/ui/AcEdMobileCommandChrome'

function installMatchMedia(matches: (query: string) => boolean) {
  const descriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia')
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({
      matches: matches(query),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined
    })
  })
  return {
    restore() {
      if (descriptor) {
        Object.defineProperty(window, 'matchMedia', descriptor)
      }
    }
  }
}

describe('AcEdMobileCommandChrome', () => {
  let host: HTMLElement
  let chrome: AcEdMobileCommandChrome

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    chrome = new AcEdMobileCommandChrome(host)
  })

  afterEach(() => {
    chrome.dispose()
    host.remove()
  })

  it('stays hidden on desktop layouts', () => {
    const media = installMatchMedia(() => false)
    const onConfirm = jest.fn()
    chrome.show(
      {
        prompt: 'Specify first point:',
        keywords: [],
        allowNone: true,
        showMetrics: false
      },
      { onConfirm, onCancel: jest.fn(), onKeyword: jest.fn() }
    )
    expect(chrome.isOpen).toBe(false)
    expect((host.querySelector('.ml-mobile-cmd') as HTMLElement).hidden).toBe(
      true
    )
    expect(onConfirm).not.toHaveBeenCalled()
    media.restore()
  })

  it('shows the in-panel prompt, disables ✓ when allowNone is false, and maps × to cancel', () => {
    const media = installMatchMedia(
      query =>
        query === ML_UI_MOBILE_MEDIA_QUERY ||
        query === ML_UI_COMPACT_MEDIA_QUERY
    )
    const onConfirm = jest.fn()
    const onCancel = jest.fn()
    chrome.show(
      {
        prompt: 'Specify next point:',
        keywords: [{ displayName: 'Undo', globalName: 'Undo', enabled: true }],
        allowNone: false,
        showMetrics: true
      },
      { onConfirm, onCancel, onKeyword: jest.fn() }
    )

    expect(chrome.isOpen).toBe(true)
    expect(host.classList.contains('ml-mobile-cmd-active')).toBe(true)
    expect(host.querySelector('.ml-mobile-cmd-prompt')?.textContent).toBe(
      'Specify next point'
    )
    const panel = host.querySelector('.ml-mobile-cmd-panel') as HTMLElement
    expect(
      panel.querySelector('.ml-mobile-cmd-accessory')
    ).toBeTruthy()
    expect(
      (panel.querySelector('.ml-mobile-cmd-accessory') as HTMLElement).hidden
    ).toBe(false)
    expect(panel.querySelector('.ml-mobile-cmd-help')).toBeTruthy()
    expect(panel.querySelector('.ml-mobile-cmd-collapse')).toBeTruthy()
    expect(panel.querySelector('.ml-mobile-cmd-prompt-row')).toBeTruthy()
    expect(panel.querySelector('.ml-mobile-cmd-chip')?.textContent).toBe('Undo')

    const confirm = host.querySelector(
      '.ml-mobile-cmd-confirm'
    ) as HTMLButtonElement
    expect(confirm.disabled).toBe(true)
    confirm.click()
    expect(onConfirm).not.toHaveBeenCalled()

    host.querySelector('.ml-mobile-cmd-cancel')?.dispatchEvent(
      new MouseEvent('click', { bubbles: true })
    )
    expect(onCancel).toHaveBeenCalledTimes(1)

    const abs = host.querySelector('.ml-mobile-cmd-group-abs') as HTMLElement
    expect(abs.hidden).toBe(false)
    expect(abs.querySelector('[data-metric="x"]')).toBeTruthy()
    expect(abs.querySelector('[data-metric="y"]')).toBeTruthy()
    expect(abs.querySelector('.ml-mobile-cmd-cancel')).toBeTruthy()
    expect(abs.querySelector('.ml-mobile-cmd-confirm')).toBeTruthy()
    expect(
      (host.querySelector('.ml-mobile-cmd-group-polar') as HTMLElement).hidden
    ).toBe(true)

    chrome.setMetrics(
      {
        hasBasePoint: true,
        length: 10,
        angleDeg: 0,
        dx: 10,
        dy: 0,
        x: 10,
        y: 0
      },
      {
        length: '10',
        angle: '0',
        dx: '10',
        dy: '0',
        x: '10',
        y: '0'
      }
    )
    const polar = host.querySelector(
      '.ml-mobile-cmd-group-polar'
    ) as HTMLElement
    expect(polar.hidden).toBe(false)
    expect(polar.querySelector('[data-metric="length"]')).toBeTruthy()
    expect(polar.querySelector('.ml-mobile-cmd-cancel')).toBeTruthy()
    expect(
      host
        .querySelector('.ml-mobile-cmd-group-delta')
        ?.querySelector('.ml-mobile-cmd-confirm')
    ).toBeTruthy()
    expect(abs.hidden).toBe(true)
    media.restore()
  })

  it('keeps cancel and confirm together in the pad session card', () => {
    const media = installMatchMedia(
      query => query === ML_UI_COMPACT_MEDIA_QUERY
    )
    chrome.show(
      {
        prompt: 'Specify next point:',
        keywords: [],
        allowNone: false,
        showMetrics: true
      },
      { onConfirm: jest.fn(), onCancel: jest.fn(), onKeyword: jest.fn() }
    )
    chrome.setMetrics(
      {
        hasBasePoint: true,
        length: 10,
        angleDeg: 0,
        dx: 10,
        dy: 0,
        x: 10,
        y: 0
      },
      {
        length: '10',
        angle: '0',
        dx: '10',
        dy: '0',
        x: '10',
        y: '0'
      }
    )
    const shared = host.querySelector(
      '.ml-mobile-cmd-actions-shared'
    ) as HTMLElement
    expect(shared.querySelector('.ml-mobile-cmd-cancel')).toBeTruthy()
    expect(shared.querySelector('.ml-mobile-cmd-confirm')).toBeTruthy()
    expect(
      host
        .querySelector('.ml-mobile-cmd-group-polar')
        ?.querySelector('.ml-mobile-cmd-cancel')
    ).toBeNull()
    expect(
      (host.querySelector('.ml-mobile-cmd-group-polar') as HTMLElement).hidden
    ).toBe(false)
    media.restore()
  })

  it('enables ✓ for allowNone and fires onConfirm', () => {
    const media = installMatchMedia(
      query => query === ML_UI_MOBILE_MEDIA_QUERY
    )
    const onConfirm = jest.fn()
    chrome.show(
      {
        prompt: 'Select objects',
        keywords: [],
        allowNone: true,
        showMetrics: false
      },
      { onConfirm, onCancel: jest.fn(), onKeyword: jest.fn() }
    )
    const confirm = host.querySelector(
      '.ml-mobile-cmd-confirm'
    ) as HTMLButtonElement
    expect(confirm.disabled).toBe(false)
    confirm.click()
    expect(onConfirm).toHaveBeenCalledTimes(1)
    media.restore()
  })

  it('lets accessory children receive pointerdown while sinking bubbles to the host', () => {
    const media = installMatchMedia(
      query => query === ML_UI_MOBILE_MEDIA_QUERY
    )
    const childHit = jest.fn()
    const hostHit = jest.fn()
    host.addEventListener('pointerdown', hostHit)

    chrome.show(
      {
        prompt: 'Specify point',
        keywords: [],
        allowNone: true,
        showMetrics: false
      },
      { onConfirm: jest.fn(), onCancel: jest.fn(), onKeyword: jest.fn() }
    )
    chrome.prepareAccessory()
    const mountHost = chrome.accessoryHost
    const child = document.createElement('button')
    child.type = 'button'
    child.addEventListener('pointerdown', childHit)
    mountHost.appendChild(child)

    child.dispatchEvent(new Event('pointerdown', { bubbles: true }))

    expect(childHit).toHaveBeenCalledTimes(1)
    expect(hostHit).not.toHaveBeenCalled()
    host.removeEventListener('pointerdown', hostHit)
    media.restore()
  })

  it('hides the overlay and clears the host class', () => {
    const media = installMatchMedia(
      query => query === ML_UI_MOBILE_MEDIA_QUERY
    )
    chrome.show(
      {
        prompt: 'Specify point',
        keywords: [],
        allowNone: true,
        showMetrics: false
      },
      { onConfirm: jest.fn(), onCancel: jest.fn(), onKeyword: jest.fn() }
    )
    chrome.hide()
    expect(chrome.isOpen).toBe(false)
    expect(host.classList.contains('ml-mobile-cmd-active')).toBe(false)
    expect((host.querySelector('.ml-mobile-cmd') as HTMLElement).hidden).toBe(
      true
    )
    media.restore()
  })

  it('keeps the last metric readout after hide/show until new live values arrive', () => {
    const media = installMatchMedia(
      query =>
        query === ML_UI_MOBILE_MEDIA_QUERY ||
        query === ML_UI_COMPACT_MEDIA_QUERY
    )
    const show = (prompt: string) =>
      chrome.show(
        {
          prompt,
          keywords: [],
          allowNone: false,
          showMetrics: true
        },
        { onConfirm: jest.fn(), onCancel: jest.fn(), onKeyword: jest.fn() }
      )
    show('Specify first point:')
    chrome.setMetrics(
      {
        hasBasePoint: true,
        length: 25,
        angleDeg: 45,
        dx: 10,
        dy: 10,
        x: 10,
        y: 10
      },
      {
        length: '25',
        angle: '45',
        dx: '10',
        dy: '10',
        x: '10',
        y: '10'
      }
    )
    chrome.hide()
    show('Specify next point:')
    const panel = host.querySelector('.ml-mobile-cmd-panel') as HTMLElement
    expect(
      panel.querySelector('[data-metric="length"] .ml-mobile-cmd-metric-value')
        ?.textContent
    ).toBe('25')
    expect(
      panel.querySelector('[data-metric="angle"] .ml-mobile-cmd-metric-value')
        ?.textContent
    ).toBe('45')
    expect(
      panel.querySelector('[data-metric="dx"] .ml-mobile-cmd-metric-value')
        ?.textContent
    ).toBe('10')
    expect(
      (host.querySelector('.ml-mobile-cmd-group-polar') as HTMLElement).hidden
    ).toBe(false)
    media.restore()
  })

  it('exposes an accessory host and keeps widgets across hide/show', () => {
    const media = installMatchMedia(
      query => query === ML_UI_MOBILE_MEDIA_QUERY
    )
    chrome.show(
      {
        prompt: 'Specify point',
        keywords: [],
        allowNone: true,
        showMetrics: false
      },
      { onConfirm: jest.fn(), onCancel: jest.fn(), onKeyword: jest.fn() }
    )
    chrome.prepareAccessory()
    const row = host.querySelector('.ml-mobile-cmd-accessory') as HTMLElement
    const content = chrome.accessoryHost
    expect(row.hidden).toBe(false)
    expect(row.querySelector('.ml-mobile-cmd-help')).toBeTruthy()
    content.appendChild(document.createElement('span'))
    expect(content.firstElementChild?.tagName).toBe('SPAN')

    // Prompt transitions call hide/show; accessory widgets must survive so the
    // next prompt keeps draw-style on the title row.
    chrome.hide()
    expect(row.hidden).toBe(true)
    expect(content.childElementCount).toBe(1)
    expect(row.querySelector('.ml-mobile-cmd-help')).toBeTruthy()

    chrome.show(
      {
        prompt: 'Specify next point:',
        keywords: [],
        allowNone: true,
        showMetrics: true
      },
      { onConfirm: jest.fn(), onCancel: jest.fn(), onKeyword: jest.fn() }
    )
    const panel = host.querySelector('.ml-mobile-cmd-panel') as HTMLElement
    expect(content.childElementCount).toBe(1)
    expect(panel.classList.contains('is-prompt-in-title')).toBe(false)
    expect(
      host.querySelector('.ml-mobile-cmd-prompt-row .ml-mobile-cmd-prompt')
        ?.textContent
    ).toBe('Specify next point')
    media.restore()
  })

  it('clears accessory widgets only via clearAccessory', () => {
    const media = installMatchMedia(
      query => query === ML_UI_MOBILE_MEDIA_QUERY
    )
    chrome.show(
      {
        prompt: 'Specify point',
        keywords: [],
        allowNone: true,
        showMetrics: false
      },
      { onConfirm: jest.fn(), onCancel: jest.fn(), onKeyword: jest.fn() }
    )
    chrome.accessoryHost.appendChild(document.createElement('span'))
    chrome.clearAccessory()
    expect(chrome.accessoryHost.childElementCount).toBe(0)
    media.restore()
  })

  it('collapses to a compact bar that keeps prompt and confirm/cancel', () => {
    const media = installMatchMedia(
      query => query === ML_UI_MOBILE_MEDIA_QUERY
    )
    chrome.show(
      {
        prompt: 'Specify next point:',
        keywords: [],
        allowNone: true,
        showMetrics: true
      },
      { onConfirm: jest.fn(), onCancel: jest.fn(), onKeyword: jest.fn() }
    )
    const panel = host.querySelector('.ml-mobile-cmd-panel') as HTMLElement
    // Empty accessory → prompt lives in the title; chips stay on the message row.
    expect(panel.classList.contains('is-prompt-in-title')).toBe(true)
    expect(
      host.querySelector('.ml-mobile-cmd-accessory > .ml-mobile-cmd-prompt')
        ?.textContent
    ).toBe('Specify next point')
    expect(
      host.querySelector('.ml-mobile-cmd-accessory .ml-mobile-cmd-prompt-row')
    ).toBeNull()
    expect(
      (host.querySelector('.ml-mobile-cmd-prompt-row') as HTMLElement).hidden
    ).toBe(true)

    const collapseBtn = host.querySelector(
      '.ml-mobile-cmd-collapse'
    ) as HTMLButtonElement
    collapseBtn.click()
    expect(panel.classList.contains('is-collapsed')).toBe(true)
    expect(
      (host.querySelector('.ml-mobile-cmd-help') as HTMLButtonElement).hidden
    ).toBe(true)
    expect(
      (host.querySelector('.ml-mobile-cmd-group-abs') as HTMLElement).hidden
    ).toBe(true)
    expect(
      host.querySelector(
        '.ml-mobile-cmd-actions-compact .ml-mobile-cmd-confirm'
      )
    ).toBeTruthy()
    expect(
      host.querySelector('.ml-mobile-cmd-accessory .ml-mobile-cmd-prompt')
        ?.textContent
    ).toBe('Specify next point')
    collapseBtn.click()
    expect(panel.classList.contains('is-collapsed')).toBe(false)
    expect(
      (host.querySelector('.ml-mobile-cmd-help') as HTMLButtonElement).hidden
    ).toBe(false)
    media.restore()
  })

  it('moves prompt and chips to the message row when an accessory is mounted', async () => {
    const media = installMatchMedia(
      query => query === ML_UI_MOBILE_MEDIA_QUERY
    )
    chrome.show(
      {
        prompt: 'Specify next point:',
        keywords: [
          { displayName: 'Undo', globalName: 'U', enabled: true },
          { displayName: 'Close', globalName: 'C', enabled: true }
        ],
        allowNone: true,
        showMetrics: false
      },
      { onConfirm: jest.fn(), onCancel: jest.fn(), onKeyword: jest.fn() }
    )
    const panel = host.querySelector('.ml-mobile-cmd-panel') as HTMLElement
    // No accessory yet → prompt in title; chips on the message row.
    expect(panel.classList.contains('is-prompt-in-title')).toBe(true)
    expect(
      host.querySelector('.ml-mobile-cmd-accessory > .ml-mobile-cmd-prompt')
    ).toBeTruthy()
    const messageRow = host.querySelector(
      '.ml-mobile-cmd-prompt-row'
    ) as HTMLElement
    expect(messageRow.hidden).toBe(false)
    expect(messageRow.querySelector('.ml-mobile-cmd-chips')?.childElementCount).toBe(
      2
    )
    expect(messageRow.contains(host.querySelector('.ml-mobile-cmd-prompt')!)).toBe(
      false
    )

    chrome.accessoryHost.appendChild(document.createElement('span'))
    await Promise.resolve()
    expect(panel.classList.contains('is-prompt-in-title')).toBe(false)
    expect(
      host.querySelector('.ml-mobile-cmd-accessory > .ml-mobile-cmd-prompt')
    ).toBeNull()
    expect(messageRow.hidden).toBe(false)
    expect(
      messageRow.querySelector('.ml-mobile-cmd-prompt')?.textContent
    ).toBe('Specify next point')
    expect(messageRow.querySelector('.ml-mobile-cmd-chips')?.childElementCount).toBe(
      2
    )
    media.restore()
  })

  it('keeps accessory widgets in compact mode and still shows the prompt', async () => {
    const media = installMatchMedia(
      query => query === ML_UI_MOBILE_MEDIA_QUERY
    )
    chrome.show(
      {
        prompt: 'Specify next point:',
        keywords: [
          { displayName: 'Undo', globalName: 'U', enabled: true },
          { displayName: 'Close', globalName: 'C', enabled: true }
        ],
        allowNone: true,
        showMetrics: false
      },
      { onConfirm: jest.fn(), onCancel: jest.fn(), onKeyword: jest.fn() }
    )
    chrome.accessoryHost.appendChild(document.createElement('span'))
    await Promise.resolve()
    const panel = host.querySelector('.ml-mobile-cmd-panel') as HTMLElement
    expect(panel.classList.contains('is-prompt-in-title')).toBe(false)
    expect(
      host.querySelector('.ml-mobile-cmd-accessory > .ml-mobile-cmd-prompt')
    ).toBeNull()
    expect(
      (host.querySelector('.ml-mobile-cmd-prompt-row') as HTMLElement).hidden
    ).toBe(false)

    host.querySelector('.ml-mobile-cmd-collapse')?.dispatchEvent(
      new MouseEvent('click', { bubbles: true })
    )
    expect(panel.classList.contains('is-collapsed')).toBe(true)
    expect(
      host.querySelector('.ml-mobile-cmd-accessory-content')?.childElementCount
    ).toBe(1)
    const accessory = host.querySelector(
      '.ml-mobile-cmd-accessory'
    ) as HTMLElement
    const prompt = host.querySelector(
      '.ml-mobile-cmd-accessory > .ml-mobile-cmd-prompt'
    ) as HTMLElement
    const expand = host.querySelector(
      '.ml-mobile-cmd-collapse'
    ) as HTMLElement
    expect(prompt?.textContent).toBe('Specify next point')
    // Order: accessory content → prompt → expand (title actions).
    const kids = [...accessory.children]
    expect(kids.indexOf(host.querySelector('.ml-mobile-cmd-accessory-content')!)).toBeLessThan(
      kids.indexOf(prompt)
    )
    expect(kids.indexOf(prompt)).toBeLessThan(
      kids.indexOf(host.querySelector('.ml-mobile-cmd-title-actions')!)
    )
    expect(expand).toBeTruthy()
    // Keyword chips never appear in compact mode.
    expect(
      (host.querySelector('.ml-mobile-cmd-chips') as HTMLElement).hidden
    ).toBe(true)
    expect(
      (host.querySelector('.ml-mobile-cmd-help') as HTMLButtonElement).hidden
    ).toBe(true)
    media.restore()
  })

  it('hides the compact prompt when less than one third of the text fits', async () => {
    const media = installMatchMedia(
      query => query === ML_UI_MOBILE_MEDIA_QUERY
    )
    chrome.show(
      {
        prompt: 'Specify next point for a very long command message:',
        keywords: [],
        allowNone: true,
        showMetrics: false
      },
      { onConfirm: jest.fn(), onCancel: jest.fn(), onKeyword: jest.fn() }
    )
    chrome.accessoryHost.appendChild(document.createElement('span'))
    await Promise.resolve()

    host.querySelector('.ml-mobile-cmd-collapse')?.dispatchEvent(
      new MouseEvent('click', { bubbles: true })
    )

    const prompt = host.querySelector(
      '.ml-mobile-cmd-accessory > .ml-mobile-cmd-prompt'
    ) as HTMLElement
    expect(prompt).toBeTruthy()

    // jsdom has no real layout — stub intrinsic text width vs leftover slot.
    const gbcr = jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        if (
          this instanceof HTMLSpanElement &&
          (this as HTMLSpanElement).style.visibility === 'hidden'
        ) {
          return {
            width: 120,
            height: 14,
            top: 0,
            left: 0,
            bottom: 14,
            right: 120,
            x: 0,
            y: 0,
            toJSON: () => ({})
          } as DOMRect
        }
        return {
          width: 0,
          height: 0,
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
          x: 0,
          y: 0,
          toJSON: () => ({})
        } as DOMRect
      })
    Object.defineProperty(prompt, 'clientWidth', {
      configurable: true,
      get: () => 30 // < 120/3 → hide
    })

    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

    expect(prompt.hidden).toBe(true)
    expect(
      host
        .querySelector('.ml-mobile-cmd-panel')
        ?.classList.contains('is-compact-prompt-hidden')
    ).toBe(true)
    gbcr.mockRestore()
    media.restore()
  })

  it('keeps the compact prompt when at least one third of the text fits', async () => {
    const media = installMatchMedia(
      query => query === ML_UI_MOBILE_MEDIA_QUERY
    )
    chrome.show(
      {
        prompt: 'Specify next point:',
        keywords: [],
        allowNone: true,
        showMetrics: false
      },
      { onConfirm: jest.fn(), onCancel: jest.fn(), onKeyword: jest.fn() }
    )
    chrome.accessoryHost.appendChild(document.createElement('span'))
    await Promise.resolve()

    host.querySelector('.ml-mobile-cmd-collapse')?.dispatchEvent(
      new MouseEvent('click', { bubbles: true })
    )

    const prompt = host.querySelector(
      '.ml-mobile-cmd-accessory > .ml-mobile-cmd-prompt'
    ) as HTMLElement

    const gbcr = jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        if (
          this instanceof HTMLSpanElement &&
          (this as HTMLSpanElement).style.visibility === 'hidden'
        ) {
          return {
            width: 90,
            height: 14,
            top: 0,
            left: 0,
            bottom: 14,
            right: 90,
            x: 0,
            y: 0,
            toJSON: () => ({})
          } as DOMRect
        }
        return {
          width: 0,
          height: 0,
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
          x: 0,
          y: 0,
          toJSON: () => ({})
        } as DOMRect
      })
    Object.defineProperty(prompt, 'clientWidth', {
      configurable: true,
      get: () => 40 // >= 90/3 → show (ellipsis ok)
    })

    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

    expect(prompt.hidden).toBe(false)
    expect(
      host
        .querySelector('.ml-mobile-cmd-panel')
        ?.classList.contains('is-compact-prompt-hidden')
    ).toBe(false)
    gbcr.mockRestore()
    media.restore()
  })

  it('uses shared session panel styles with 440px metric-row breakpoint', () => {
    const css = document.getElementById('ml-mobile-cmd-styles')?.textContent ?? ''
    expect(css).toContain('flex: 0 0 36px')
    expect(css).toContain('width: 36px')
    expect(css).toContain('height: 36px')
    expect(css).toContain(`min-width: ${ML_UI_SESSION_PANEL_WIDTH}px`)
    expect(css).toContain('.ml-mobile-cmd-panel.is-collapsed')
    expect(css).toContain('.ml-mobile-cmd-prompt-row')
    expect(css).toContain(
      '.ml-mobile-cmd-panel.is-collapsed .ml-mobile-cmd-accessory-content'
    )
    expect(css).toContain('text-overflow: ellipsis')
    expect(css).toContain('is-compact-prompt-hidden')
  })

  it('replaces the metric row with a string field and commits via ✓', () => {
    const media = installMatchMedia(
      query =>
        query === ML_UI_MOBILE_MEDIA_QUERY ||
        query === ML_UI_COMPACT_MEDIA_QUERY
    )
    const onConfirm = jest.fn()
    chrome.show(
      {
        prompt: 'Enter markup text',
        keywords: [],
        allowNone: false,
        showMetrics: false,
        showStringInput: true,
        stringValue: 'Note'
      },
      { onConfirm, onCancel: jest.fn(), onKeyword: jest.fn() }
    )

    const panel = host.querySelector('.ml-mobile-cmd-panel') as HTMLElement
    expect(panel.classList.contains('is-string-input')).toBe(true)
    expect(
      (host.querySelector('.ml-mobile-cmd-group-abs') as HTMLElement).hidden
    ).toBe(true)
    const input = host.querySelector(
      '.ml-mobile-cmd-string-input'
    ) as HTMLTextAreaElement
    expect(input).toBeTruthy()
    expect(input.tagName).toBe('TEXTAREA')
    expect(input.rows).toBe(1)
    expect(input.value).toBe('Note')
    expect(chrome.getStringValue()).toBe('Note')

    input.value = 'Line one\nLine two'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    const confirm = host.querySelector(
      '.ml-mobile-cmd-confirm'
    ) as HTMLButtonElement
    expect(confirm.disabled).toBe(false)
    confirm.click()
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(chrome.getStringValue()).toBe('Line one\nLine two')
    media.restore()
  })

  it('opens keypad from clickable Length/Angle pills and tracks live direction hint', () => {
    const media = installMatchMedia(
      query =>
        query === ML_UI_MOBILE_MEDIA_QUERY ||
        query === ML_UI_COMPACT_MEDIA_QUERY
    )
    const onSubmitInput = jest.fn(() => true)
    chrome.show(
      {
        prompt: 'Specify next point:',
        keywords: [],
        allowNone: false,
        showMetrics: true,
        allowNumericPad: true
      },
      {
        onConfirm: jest.fn(),
        onCancel: jest.fn(),
        onKeyword: jest.fn(),
        onSubmitInput
      }
    )
    chrome.setMetrics(
      {
        hasBasePoint: true,
        length: 40,
        angleDeg: 35,
        dx: 32.77,
        dy: 22.94,
        x: 32.77,
        y: 22.94
      },
      {
        length: '40',
        angle: '35°',
        dx: '32.77',
        dy: '22.94',
        x: '32.77',
        y: '22.94'
      }
    )

    const lengthBtn = host.querySelector(
      '[data-metric="length"]'
    ) as HTMLButtonElement
    expect(lengthBtn.disabled).toBe(false)
    expect(chrome.isNumpadOpen).toBe(false)

    lengthBtn.click()
    expect(chrome.isNumpadOpen).toBe(true)
    const hint = host.querySelector('.ml-mobile-cmd-numpad-hint') as HTMLElement
    expect(hint.textContent).toContain('main.mobileCommand.numpadDirectionHint')

    const key5 = Array.from(
      host.querySelectorAll('.ml-mobile-cmd-numpad-key')
    ).find(el => el.textContent === '5') as HTMLButtonElement
    key5.click()
    ;(host.querySelector('.ml-mobile-cmd-numpad-send') as HTMLButtonElement).click()
    expect(onSubmitInput).toHaveBeenCalledWith('5')
    media.restore()
  })

  it('composes @d<a in Len+Ang mode and [@]x,y in Coords mode', () => {
    const media = installMatchMedia(
      query =>
        query === ML_UI_MOBILE_MEDIA_QUERY ||
        query === ML_UI_COMPACT_MEDIA_QUERY
    )
    const onSubmitInput = jest.fn(() => true)

    chrome.show(
      {
        prompt: 'Specify next point:',
        keywords: [],
        allowNone: false,
        showMetrics: true,
        allowNumericPad: true
      },
      {
        onConfirm: jest.fn(),
        onCancel: jest.fn(),
        onKeyword: jest.fn(),
        onSubmitInput
      }
    )
    chrome.setMetrics(
      {
        hasBasePoint: true,
        length: 40,
        angleDeg: 35,
        dx: 32.77,
        dy: 22.94,
        x: 32.77,
        y: 22.94
      },
      {
        length: '40',
        angle: '35°',
        dx: '32.77',
        dy: '22.94',
        x: '32.77',
        y: '22.94'
      }
    )

    // Open numpad via length metric, switch to Len+Ang ('polar') mode
    ;(host.querySelector('[data-metric="length"]') as HTMLButtonElement).click()
    const polarModeBtn = host.querySelector(
      '[data-numpad-mode="polar"]'
    ) as HTMLButtonElement
    polarModeBtn.click()

    const pressKey = (label: string) => {
      const btn = Array.from(
        host.querySelectorAll('.ml-mobile-cmd-numpad-key')
      ).find(el => el.textContent === label) as HTMLButtonElement
      expect(btn).toBeTruthy()
      btn.click()
    }

    pressKey('2')
    pressKey('5')
    const chip45 = Array.from(
      host.querySelectorAll('.ml-mobile-cmd-numpad-chip')
    ).find(el => el.textContent === '45°') as HTMLButtonElement
    expect(chip45).toBeTruthy()
    chip45.click()

    const preview = host.querySelector('.ml-mobile-cmd-numpad-preview') as HTMLElement
    expect(preview.hidden).toBe(false)
    expect(preview.textContent).toContain('main.mobileCommand.numpadPolarPreview')

    ;(host.querySelector('.ml-mobile-cmd-numpad-send') as HTMLButtonElement).click()
    expect(onSubmitInput).toHaveBeenLastCalledWith('@25<45')

    // Switch to Coords X,Y mode (relative starts enabled because hasBasePoint=true)
    ;(
      host.querySelector('[data-numpad-mode="coords"]') as HTMLButtonElement
    ).click()
    const relBtn = host.querySelector(
      '.ml-mobile-cmd-numpad-fn.is-rel'
    ) as HTMLButtonElement
    expect(relBtn.getAttribute('aria-pressed')).toBe('true')

    pressKey('1')
    pressKey('2')
    pressKey('main.mobileCommand.numpadSwapField')
    pressKey('3')
    pressKey('4')
    ;(host.querySelector('.ml-mobile-cmd-numpad-send') as HTMLButtonElement).click()
    expect(onSubmitInput).toHaveBeenLastCalledWith('@12,34')

    // Toggle Relative off -> sends absolute '12,34'
    relBtn.click()
    expect(relBtn.getAttribute('aria-pressed')).toBe('false')
    pressKey('1')
    pressKey('2')
    pressKey('main.mobileCommand.numpadSwapField')
    pressKey('3')
    pressKey('4')
    ;(host.querySelector('.ml-mobile-cmd-numpad-send') as HTMLButtonElement).click()
    expect(onSubmitInput).toHaveBeenLastCalledWith('12,34')

    media.restore()
  })

  it('keeps single-value mode for scalar/distance/angle prompts without a base point and evaluates arithmetic', () => {
    const media = installMatchMedia(
      query =>
        query === ML_UI_MOBILE_MEDIA_QUERY ||
        query === ML_UI_COMPACT_MEDIA_QUERY
    )
    const onSubmitInput = jest.fn(() => true)

    chrome.show(
      {
        prompt: 'Specify offset distance:',
        keywords: [],
        allowNone: false,
        showMetrics: false,
        allowNumericPad: true,
        numpadPromptKind: 'distance'
      },
      {
        onConfirm: jest.fn(),
        onCancel: jest.fn(),
        onKeyword: jest.fn(),
        onSubmitInput
      }
    )

    expect(chrome.openNumericPad()).toBe(true)
    const distTab = host.querySelector(
      '[data-numpad-mode="dist"]'
    ) as HTMLButtonElement
    const coordsTab = host.querySelector(
      '[data-numpad-mode="coords"]'
    ) as HTMLButtonElement
    expect(distTab.hidden).toBe(false)
    expect(coordsTab.hidden).toBe(true)

    const pressKey = (label: string) => {
      const btn = Array.from(
        host.querySelectorAll('.ml-mobile-cmd-numpad-key')
      ).find(el => el.textContent === label) as HTMLButtonElement
      expect(btn).toBeTruthy()
      btn.click()
    }

    pressKey('1')
    pressKey('0')
    pressKey('0')
    pressKey('/')
    pressKey('2')
    ;(host.querySelector('.ml-mobile-cmd-numpad-send') as HTMLButtonElement).click()
    expect(onSubmitInput).toHaveBeenLastCalledWith('50')

    // Preserving numpad state across consecutive sub-prompts keeps keypad open
    chrome.show(
      {
        prompt: 'Specify width:',
        keywords: [],
        allowNone: false,
        showMetrics: false,
        allowNumericPad: true,
        numpadPromptKind: 'distance',
        preserveNumpadState: true
      },
      {
        onConfirm: jest.fn(),
        onCancel: jest.fn(),
        onKeyword: jest.fn(),
        onSubmitInput
      }
    )
    expect(chrome.isNumpadOpen).toBe(true)

    media.restore()
  })

  it('preserves numpad across hide/show, swaps polar fields, blocks duplicate dots, and shows error on rejected submit', () => {
    const media = installMatchMedia(
      query =>
        query === ML_UI_MOBILE_MEDIA_QUERY ||
        query === ML_UI_COMPACT_MEDIA_QUERY
    )
    let shouldReject = true
    const onSubmitInput = jest.fn(() => !shouldReject)

    chrome.show(
      {
        prompt: 'Specify next point:',
        keywords: [],
        allowNone: false,
        showMetrics: true,
        allowNumericPad: true,
        hasBasePoint: true
      },
      {
        onConfirm: jest.fn(),
        onCancel: jest.fn(),
        onKeyword: jest.fn(),
        onSubmitInput
      }
    )

    const distTab = host.querySelector(
      '[data-numpad-mode="dist"]'
    ) as HTMLButtonElement
    const polarTab = host.querySelector(
      '[data-numpad-mode="polar"]'
    ) as HTMLButtonElement
    expect(distTab.disabled).toBe(false)
    expect(polarTab.disabled).toBe(false)

    // Open numpad, then simulate hide() -> show({ preserveNumpadState: true })
    ;(host.querySelector('[data-metric="length"]') as HTMLButtonElement).click()
    expect(chrome.isNumpadOpen).toBe(true)
    chrome.hide()
    expect(chrome.isNumpadOpen).toBe(false)

    chrome.show(
      {
        prompt: 'Specify next point or [Undo]:',
        keywords: [],
        allowNone: false,
        showMetrics: true,
        allowNumericPad: true,
        hasBasePoint: true,
        preserveNumpadState: true
      },
      {
        onConfirm: jest.fn(),
        onCancel: jest.fn(),
        onKeyword: jest.fn(),
        onSubmitInput
      }
    )
    expect(chrome.isNumpadOpen).toBe(true)

    const pressKey = (label: string) => {
      const btn = Array.from(
        host.querySelectorAll('.ml-mobile-cmd-numpad-key')
      ).find(el => el.textContent === label) as HTMLButtonElement
      expect(btn).toBeTruthy()
      btn.click()
    }

    // Duplicate dot should be ignored
    pressKey('1')
    pressKey('.')
    pressKey('.')
    pressKey('5')
    const primaryReadout = host.querySelector(
      '.ml-mobile-cmd-numpad-display'
    ) as HTMLInputElement
    expect(primaryReadout.value).toBe('1.5')

    // Rejected submission keeps keypad open and reveals inline error banner
    const errorEl = host.querySelector('.ml-mobile-cmd-numpad-error') as HTMLElement
    expect(errorEl.hidden).toBe(true)
    ;(host.querySelector('.ml-mobile-cmd-numpad-send') as HTMLButtonElement).click()
    expect(onSubmitInput).toHaveBeenLastCalledWith('1.5')
    expect(errorEl.hidden).toBe(false)
    expect(chrome.isNumpadOpen).toBe(true)

    // Switching to polar & swapping fields edits angle, and valid submit clears error
    shouldReject = false
    polarTab.click()
    expect(errorEl.hidden).toBe(true)
    pressKey('AC')
    pressKey('2')
    pressKey('5')
    pressKey('main.mobileCommand.numpadSwapField')
    pressKey('6')
    pressKey('0')
    ;(host.querySelector('.ml-mobile-cmd-numpad-send') as HTMLButtonElement).click()
    expect(onSubmitInput).toHaveBeenLastCalledWith('@25<60')
    expect(errorEl.hidden).toBe(true)

    media.restore()
  })
})
