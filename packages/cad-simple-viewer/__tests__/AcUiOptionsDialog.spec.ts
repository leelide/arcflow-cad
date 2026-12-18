/**
 * @jest-environment jsdom
 */

import {
  AcDbDatabase,
  AcDbSystemVariables,
  AcDbSysVarManager
} from '@mlightcad/data-model'

import { acapDefaultMouseBindings } from '../src/app/AcApMouseBindings'
import { AcApSettingManager } from '../src/app/AcApSettingManager'
import { readLayoutBackgroundColor } from '../src/editor/global/AcEdUiColor'
import { AcApI18n } from '../src/i18n/AcApI18n'
import enMain from '../src/i18n/en/main'
import { AcUiOptionsDialog } from '../src/ui/AcUiOptionsDialog'
import { AcApGridSysVars } from '../src/view/AcApGridSysVars'

function select(dialog: HTMLElement, mode: string, action: string) {
  return dialog.querySelector<HTMLSelectElement>(
    `[data-mode="${mode}"][data-action="${action}"] select`
  )!
}

function button(dialog: HTMLElement, text: string) {
  return Array.from(dialog.querySelectorAll('button')).find(
    element => element.textContent === text
  )!
}

function toggleByLabel(
  dialog: HTMLElement,
  label: string
): HTMLInputElement | null {
  const labelEl = Array.from(
    dialog.querySelectorAll('.ml-ui-form-toggle-label')
  ).find(element => element.textContent === label)
  return (
    labelEl
      ?.closest('label')
      ?.querySelector<HTMLInputElement>('input[type="checkbox"]') ?? null
  )
}

describe('Options dialog', () => {
  beforeAll(() => {
    AcApI18n.mergeLocaleMessage('en', { main: enMain })
    AcApI18n.setCurrentLocale('en')
  })

  beforeEach(() => {
    localStorage.clear()
    AcApSettingManager.resetInstanceForTesting()
    document.body.replaceChildren()
  })

  it('saves mouse bindings when the dialog is confirmed', async () => {
    const database = new AcDbDatabase()
    const opened = AcUiOptionsDialog.open(document.body, database)
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!

    const tab = Array.from(dialog.querySelectorAll('[role="tab"]')).find(
      element => element.textContent === 'Mouse bindings'
    )!
    tab.dispatchEvent(new MouseEvent('click'))
    const pan = select(dialog, '2d', 'pan')
    pan.value = 'right'
    pan.dispatchEvent(new Event('change'))
    button(dialog, 'OK').click()

    await opened
    expect(AcApSettingManager.instance.get('mouseBindings')['2d'].pan).toBe(
      'right'
    )
  })

  it('keeps the dialog open and shows the conflict when bindings collide', async () => {
    const database = new AcDbDatabase()
    const opened = AcUiOptionsDialog.open(document.body, database)
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!

    const pan = select(dialog, '2d', 'pan')
    pan.value = 'left'
    pan.dispatchEvent(new Event('change'))
    button(dialog, 'OK').click()

    expect(dialog.querySelector('[role="alert"]')?.textContent).toContain(
      'Select / pick'
    )
    expect(AcApSettingManager.instance.get('mouseBindings')).toEqual(
      acapDefaultMouseBindings()
    )
    expect(dialog.isConnected).toBe(true)

    button(dialog, 'Cancel').click()
    await opened
  })

  it('applies Show rollover ToolTips to isShowEntityInfo and ROLLOVERTIPS', async () => {
    const database = new AcDbDatabase()
    expect(AcApSettingManager.instance.isShowEntityInfo).toBe(false)

    const opened = AcUiOptionsDialog.open(document.body, database)
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    expect(dialog.querySelector('.ml-ui-form-split')).not.toBeNull()

    const toggle = toggleByLabel(dialog, 'Show rollover ToolTips')
    expect(toggle).toBeTruthy()
    expect(toggle!.checked).toBe(false)
    toggle!.checked = true
    toggle!.dispatchEvent(new Event('change'))
    button(dialog, 'OK').click()
    await opened

    expect(AcApSettingManager.instance.isShowEntityInfo).toBe(true)
    expect(
      AcDbSysVarManager.instance().getVar(
        AcDbSystemVariables.ROLLOVERTIPS,
        database
      )
    ).toBe(1)
  })

  it('persists model and paper background colors onto sysvars and settings', async () => {
    const database = new AcDbDatabase()
    const opened = AcUiOptionsDialog.open(document.body, database, 'display')
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!

    const modelInput = dialog.querySelector<HTMLInputElement>(
      'input[type="color"][aria-label="Model space background"]'
    )!
    const paperInput = dialog.querySelector<HTMLInputElement>(
      'input[type="color"][aria-label="Paper space background"]'
    )!
    expect(modelInput).toBeTruthy()
    expect(paperInput).toBeTruthy()

    modelInput.value = '#212830'
    modelInput.dispatchEvent(new Event('input'))
    paperInput.value = '#f5f5f5'
    paperInput.dispatchEvent(new Event('input'))
    button(dialog, 'OK').click()
    await opened

    expect(AcApSettingManager.instance.modelSpaceBgColor).toBe(0x212830)
    expect(AcApSettingManager.instance.paperSpaceBgColor).toBe(0xf5f5f5)
    expect(readLayoutBackgroundColor(database, true)).toBe(0x212830)
    expect(readLayoutBackgroundColor(database, false)).toBe(0xf5f5f5)
  })

  it('opens on the Grid tab and updates GRIDMODE, GRIDUNIT, and grid settings', async () => {
    const database = new AcDbDatabase()
    const opened = AcUiOptionsDialog.open(document.body, database, 'grid')
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!

    const gridToggle = toggleByLabel(dialog, 'Show drawing grid (F7)')!
    expect(gridToggle).toBeTruthy()
    gridToggle.checked = true
    gridToggle.dispatchEvent(new Event('change'))

    const xLabel = Array.from(
      dialog.querySelectorAll('.ml-ui-form-toggle-label')
    ).find(el => el.textContent === 'Grid X spacing')!
    const xInput = xLabel
      .closest('.ml-ui-form-number')!
      .querySelector<HTMLInputElement>('input[type="number"]')!
    xInput.value = '50'
    xInput.dispatchEvent(new Event('input'))

    button(dialog, 'OK').click()
    await opened

    expect(AcApSettingManager.instance.gridEnabled).toBe(true)
    expect(AcApSettingManager.instance.gridSpacingX).toBe(50)
    expect(
      AcDbSysVarManager.instance().getVar(AcApGridSysVars.GRIDMODE, database)
    ).toBe(1)
    expect(
      AcDbSysVarManager.instance().getVar(AcApGridSysVars.GRIDUNIT, database)
    ).toBe('50,10')
  })
})
