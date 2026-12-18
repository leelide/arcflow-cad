/** @jest-environment jsdom */

jest.mock('element-plus/es/locale/lang/en', () => ({}), { virtual: true })
jest.mock('element-plus/es/locale/lang/zh-tw', () => ({}), { virtual: true })

jest.mock('@mlightcad/cad-simple-viewer/file-open-panel', () => {
  const i18nMod = jest.requireActual(
    '../../cad-simple-viewer/src/i18n/AcApI18n'
  )
  return {
    AcApI18n: i18nMod.AcApI18n
  }
})

jest.mock('@mlightcad/cad-simple-viewer', () => {
  const settingsMod = jest.requireActual(
    '../../cad-simple-viewer/src/app/AcApSettingManager'
  )
  const layoutMod = jest.requireActual(
    '../../cad-simple-viewer/src/editor/global/AcEdUiLayout'
  )
  const i18nMod = jest.requireActual(
    '../../cad-simple-viewer/src/i18n/AcApI18n'
  )
  return {
    AcApSettingManager: settingsMod.AcApSettingManager,
    acedIsMobileOrPadUi: layoutMod.acedIsMobileOrPadUi,
    acedGetEffectiveUiMode: layoutMod.acedGetEffectiveUiMode,
    acedSubscribeUiLayout: layoutMod.acedSubscribeUiLayout,
    AcApI18n: i18nMod.AcApI18n
  }
})

import { AcApSettingManager } from '@mlightcad/cad-simple-viewer'

import { useIsMobile } from '../src/composable/useIsMobile'
import { isSupportedLocale, LOCALE_OPTIONS } from '../src/composable/useLocale'

describe('Tablet Mode & Dual-Locale configuration', () => {
  beforeEach(() => {
    localStorage.clear()
    AcApSettingManager.instance.uiMode = 'auto'
  })

  it('offers only Traditional Chinese and English in LOCALE_OPTIONS', () => {
    expect(LOCALE_OPTIONS.map(o => o.locale)).toEqual(['zh', 'en'])
    expect(isSupportedLocale('zh')).toBe(true)
    expect(isSupportedLocale('en')).toBe(true)
    expect(isSupportedLocale('ja')).toBe(false)
    expect(isSupportedLocale('es')).toBe(false)
  })

  it('switches uiMode reactively between desktop and tablet', () => {
    const { uiMode, isTabletMode, setUiMode, toggleUiMode } = useIsMobile()

    setUiMode('tablet')
    expect(uiMode.value).toBe('tablet')
    expect(isTabletMode.value).toBe(true)

    toggleUiMode()
    expect(uiMode.value).toBe('desktop')
    expect(isTabletMode.value).toBe(false)

    setUiMode('auto')
    expect(uiMode.value).toBe('auto')
  })
})
