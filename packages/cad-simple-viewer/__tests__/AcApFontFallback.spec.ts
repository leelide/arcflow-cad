import { acapBuildDefaultFallbackChain } from '../src/app/acapDefaultFallbackChain'
import { AcApSettingManager } from '../src/app/AcApSettingManager'

describe('CJK font auto-fallback settings', () => {
  it('defaults defaultFallbackFont to simsun and expands CJK mappings', () => {
    const settings = AcApSettingManager.instance
    expect(settings.defaultFallbackFont).toBe('simsun')
    expect(settings.fontMapping['SimHei']).toBe('msyh')
    expect(settings.fontMapping['宋体']).toBe('simsun')
    expect(settings.fontMapping['楷體']).toBe('simkai')
    expect(settings.fontMapping['微軟正黑體']).toBe('msyh')
    expect(settings.fontMapping['msjh']).toBe('msyh')
    expect(settings.fontMapping['Microsoft JhengHei Bold']).toBe('msyh')
    expect(settings.fontMapping['chineset']).toBe('chineset')
  })

  it('builds a deduped fallback chain starting with the configured default font', () => {
    const chain = acapBuildDefaultFallbackChain('msyh')
    expect(chain).toEqual(['msyh', 'chineset', 'gbcbig', 'hztxt'])

    const defaultChain = acapBuildDefaultFallbackChain()
    expect(defaultChain[0]).toBe('simsun')
    expect(defaultChain).toEqual(['simsun', 'chineset', 'gbcbig', 'hztxt'])
  })
})
