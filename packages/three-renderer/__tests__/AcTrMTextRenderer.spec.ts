const mockRendererInstances: Array<{
  setFontUrl: jest.Mock
  setDefaultMode: jest.Mock
  setDefaultFonts: jest.Mock
  setStyleManager: jest.Mock
  loadFonts: jest.Mock
  destroy: jest.Mock
}> = []

const mockUnifiedRenderer = jest.fn().mockImplementation(() => {
  const renderer = {
    setFontUrl: jest.fn(),
    setDefaultMode: jest.fn(),
    setDefaultFonts: jest.fn(() => Promise.resolve()),
    setStyleManager: jest.fn(),
    loadFonts: jest.fn(() => Promise.resolve({ loaded: [] })),
    destroy: jest.fn()
  }
  mockRendererInstances.push(renderer)
  return renderer
})

jest.mock('@mlightcad/mtext-renderer', () => ({
  UnifiedRenderer: mockUnifiedRenderer,
  createDefaultColorSettings: jest.fn(() => ({}))
}))

import { AcTrMTextRenderer } from '../src/renderer/AcTrMTextRenderer'

describe('AcTrMTextRenderer', () => {
  beforeEach(() => {
    ;(AcTrMTextRenderer as unknown as { _instance: unknown })._instance = null
    mockRendererInstances.length = 0
    mockUnifiedRenderer.mockClear()
  })

  it('applies a custom font URL to the renderer when initialized later', () => {
    const renderer = AcTrMTextRenderer.getInstance()
    const fontUrl = 'https://cdn.example.com/cad/fonts/'

    renderer.setFontUrl(fontUrl)
    renderer.initialize('https://cdn.example.com/workers/mtext.js')

    expect(mockUnifiedRenderer).toHaveBeenCalledWith('worker', {
      workerUrl: 'https://cdn.example.com/workers/mtext.js'
    })
    expect(mockRendererInstances[0].setFontUrl).toHaveBeenCalledWith(fontUrl)
  })

  it('creates the unified renderer in main mode without eagerly spawning workers', () => {
    const renderer = AcTrMTextRenderer.getInstance()

    renderer.setRenderMode('main')
    renderer.initialize('./assets/mtext-renderer-worker.js')

    expect(mockUnifiedRenderer).toHaveBeenCalledWith('main', {
      workerUrl: './assets/mtext-renderer-worker.js'
    })
    expect(mockRendererInstances[0].setDefaultMode).toHaveBeenCalledWith('main')
  })

  it('creates the unified renderer in worker mode when requested', () => {
    const renderer = AcTrMTextRenderer.getInstance()

    renderer.setRenderMode('worker')
    expect(renderer.getRenderMode()).toBe('worker')
    renderer.initialize('./assets/mtext-renderer-worker.js')

    expect(mockUnifiedRenderer).toHaveBeenCalledWith('worker', {
      workerUrl: './assets/mtext-renderer-worker.js'
    })
    expect(mockRendererInstances[0].setDefaultMode).toHaveBeenCalledWith(
      'worker'
    )
  })

  it('destroys the previous unified renderer before re-initializing', () => {
    const renderer = AcTrMTextRenderer.getInstance()

    renderer.initialize('./assets/mtext-renderer-worker.js')
    renderer.initialize('./assets/mtext-renderer-worker.js')

    expect(mockRendererInstances).toHaveLength(2)
    expect(mockRendererInstances[0].destroy).toHaveBeenCalledTimes(1)
  })

  it('applies a pending custom font URL after restoring the render mode', () => {
    const renderer = AcTrMTextRenderer.getInstance()
    const fontUrl = 'https://cdn.example.com/cad/fonts/'

    renderer.setRenderMode('main')
    renderer.setFontUrl(fontUrl)
    renderer.initialize('./assets/mtext-renderer-worker.js')

    const rendererInstance = mockRendererInstances[0]
    expect(mockUnifiedRenderer).toHaveBeenCalledWith('main', {
      workerUrl: './assets/mtext-renderer-worker.js'
    })
    expect(rendererInstance.setFontUrl).toHaveBeenCalledWith(fontUrl)
  })

  it('forwards a custom font URL to an initialized renderer immediately', () => {
    const renderer = AcTrMTextRenderer.getInstance()
    const fontUrl = 'https://cdn.example.com/cad/fonts/'

    renderer.initialize('./assets/mtext-renderer-worker.js')
    renderer.setFontUrl(fontUrl)

    expect(mockRendererInstances[0].setFontUrl).toHaveBeenCalledWith(fontUrl)
  })

  it('reapplies the custom font URL when switching render modes', () => {
    const renderer = AcTrMTextRenderer.getInstance()
    const fontUrl = 'https://cdn.example.com/cad/fonts/'

    renderer.initialize('./assets/mtext-renderer-worker.js')
    renderer.setFontUrl(fontUrl)
    mockRendererInstances[0].setFontUrl.mockClear()

    renderer.setRenderMode('main')

    expect(mockRendererInstances[0].setDefaultMode).toHaveBeenCalledWith('main')
    expect(mockRendererInstances[0].setFontUrl).toHaveBeenCalledWith(fontUrl)
  })

  it('applies a pending default fonts preset when initialized later', async () => {
    const renderer = AcTrMTextRenderer.getInstance()

    await renderer.setDefaultFonts('modern')
    renderer.initialize('./assets/mtext-renderer-worker.js')

    expect(mockRendererInstances[0].setDefaultFonts).toHaveBeenCalledWith(
      'modern'
    )
  })

  it('forwards default fonts preset to an initialized renderer immediately', async () => {
    const renderer = AcTrMTextRenderer.getInstance()

    renderer.initialize('./assets/mtext-renderer-worker.js')
    await renderer.setDefaultFonts('r12r14')

    expect(mockRendererInstances[0].setDefaultFonts).toHaveBeenCalledWith(
      'r12r14'
    )
  })

  it('skips loadFonts for faces already synced into the renderer session', async () => {
    const renderer = AcTrMTextRenderer.getInstance()
    renderer.initialize('./assets/mtext-renderer-worker.js')

    const first = await renderer.loadFonts(['simsun', 'hztxt'], { scope: 'one' })
    expect(first).toEqual(['simsun', 'hztxt'])
    expect(mockRendererInstances[0].loadFonts).toHaveBeenCalledTimes(1)
    expect(mockRendererInstances[0].loadFonts).toHaveBeenCalledWith(
      ['simsun', 'hztxt'],
      { scope: 'one' }
    )

    mockRendererInstances[0].loadFonts.mockClear()
    const second = await renderer.loadFonts(['SimSun.ttf', 'amgdt'])
    expect(second).toEqual(['amgdt'])
    expect(mockRendererInstances[0].loadFonts).toHaveBeenCalledTimes(1)
    expect(mockRendererInstances[0].loadFonts).toHaveBeenCalledWith(
      ['amgdt'],
      undefined
    )
    expect(renderer.getRendererLoadedFontCount()).toBe(3)
  })

  it('resolves style and inline RTF font mappings before dispatching to workers', async () => {
    const mockAsyncRenderMText = jest.fn(
      async (_payload: { text: string }, _style: { font: string }) =>
        ({}) as never
    )
    mockRendererInstances.length = 0
    const renderer = AcTrMTextRenderer.getInstance()
    renderer.initialize('./assets/mtext-renderer-worker.js')
    ;(
      mockRendererInstances[0] as unknown as {
        asyncRenderMText: jest.Mock
      }
    ).asyncRenderMText = mockAsyncRenderMText

    renderer.setFontMapping({
      PMingLiU: 'simsun',
      新細明體: 'simsun'
    })

    await renderer.asyncRenderMText(
      { text: '{\\f新細明體|b0;內湖陳公館}' } as never,
      { font: 'pmingliu.ttc', bigFont: '' } as never
    )

    expect(mockAsyncRenderMText).toHaveBeenCalledTimes(1)
    const [payload, style] = mockAsyncRenderMText.mock.calls[0]
    expect(payload.text).toBe('{\\fsimsun|b0;內湖陳公館}')
    expect(style.font).toBe('simsun')
  })

  it('awaits async config sync before loadFonts and retries failed scope:all loads', async () => {
    const events: string[] = []
    let releaseSetFontUrl!: () => void
    const setFontUrlGate = new Promise<void>(resolve => {
      releaseSetFontUrl = () => {
        events.push('setFontUrl:done')
        resolve()
      }
    })
    mockRendererInstances.length = 0
    mockUnifiedRenderer.mockImplementationOnce(() => {
      const renderer = {
        setFontUrl: jest.fn(() => setFontUrlGate),
        setDefaultMode: jest.fn(),
        setDefaultFonts: jest.fn(() => Promise.resolve()),
        setStyleManager: jest.fn(),
        loadFonts: jest.fn(async () => {
          events.push('loadFonts:called')
          return { loaded: [] }
        }),
        destroy: jest.fn()
      }
      mockRendererInstances.push(renderer)
      return renderer
    })

    const renderer = AcTrMTextRenderer.getInstance()
    renderer.setFontUrl('https://cdn.example.com/cad/fonts/')
    renderer.initialize('./assets/mtext-renderer-worker.js')

    const pendingLoad = renderer.loadFonts(['simsun', 'chineset'], {
      scope: 'all'
    })
    await Promise.resolve()
    expect(events).toEqual([])

    releaseSetFontUrl()
    const firstLoaded = await pendingLoad
    expect(events).toEqual(['setFontUrl:done', 'loadFonts:called'])
    // Empty `loaded` under `scope: 'all'` must not poison retry cache.
    expect(firstLoaded).toEqual([])
    expect(renderer.getRendererLoadedFontCount()).toBe(0)

    mockRendererInstances[0].loadFonts.mockResolvedValueOnce({
      loaded: ['simsun']
    })
    const retryLoaded = await renderer.loadFonts(['simsun', 'chineset'], {
      scope: 'all'
    })
    expect(retryLoaded).toEqual(['simsun'])
    expect(renderer.getRendererLoadedFontCount()).toBe(1)
  })

  it('resolves @ vertical font prefixes and comma-separated inline font pairs', async () => {
    const mockAsyncRenderMText = jest.fn(
      async (_payload: { text: string }, _style: { font: string; bigFont?: string }) =>
        ({}) as never
    )
    mockRendererInstances.length = 0
    const renderer = AcTrMTextRenderer.getInstance()
    renderer.initialize('./assets/mtext-renderer-worker.js')
    ;(
      mockRendererInstances[0] as unknown as {
        asyncRenderMText: jest.Mock
      }
    ).asyncRenderMText = mockAsyncRenderMText

    renderer.setFontMapping({
      新細明體: 'simsun',
      tssdeng: 'simplex',
      hztxt: 'hztxt'
    })

    await renderer.asyncRenderMText(
      { text: '{\\f@新細明體|b0;縱向}{\\Ftssdeng,hztxt|c134;工程}' } as never,
      { font: '@新細明體', bigFont: '' } as never
    )

    const [payload, style] = mockAsyncRenderMText.mock.calls[0]
    expect(payload.text).toBe('{\\fsimsun|b0;縱向}{\\Fsimplex,hztxt|c134;工程}')
    expect(style.font).toBe('simsun')
  })

  it('decodes Unicode escapes, directory prefixes, and style weights inside inline \\f and style fonts', async () => {
    const mockAsyncRenderMText = jest.fn(
      async (
        _payload: { text: string },
        _style: { font: string; extendedFont?: string }
      ) => ({}) as never
    )
    mockRendererInstances.length = 0
    const renderer = AcTrMTextRenderer.getInstance()
    renderer.initialize('./assets/mtext-renderer-worker.js')
    ;(
      mockRendererInstances[0] as unknown as {
        asyncRenderMText: jest.Mock
      }
    ).asyncRenderMText = mockAsyncRenderMText

    renderer.setFontMapping({
      微軟正黑體: 'msyh',
      'Microsoft JhengHei': 'msyh',
      msjh: 'msyh'
    })

    await renderer.asyncRenderMText(
      {
        text: '{\\f\\U+5FAE\\U+8EDF\\U+6B63\\U+9ED1\\U+9AD4|b0|i0|c136;標註}{\\fC:\\Windows\\Fonts\\msjh.ttc|b1;詳圖}{\\fMicrosoft JhengHei Bold|c136;大標題}'
      } as never,
      {
        font: 'Microsoft JhengHei Light',
        bigFont: '',
        extendedFont: '微軟正黑體 Bold'
      } as never
    )

    const [payload, style] = mockAsyncRenderMText.mock.calls[0]
    expect(payload.text).toBe(
      '{\\fmsyh|b0|i0|c136;標註}{\\fmsyh|b1;詳圖}{\\fmsyh|c136;大標題}'
    )
    expect(style.font).toBe('msyh')
    expect(style.extendedFont).toBe('msyh')
  })
})
