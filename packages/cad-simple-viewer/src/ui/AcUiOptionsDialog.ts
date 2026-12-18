/**
 * AutoCAD-like Options dialog (Display, Selection, and Mouse tabs).
 *
 * Binds to registry system variables: COLORTHEME, LAYOUTTAB, CURSORSIZE,
 * PICKBOX, GRIPSIZE, SELECTIONEFFECTCOLOR, GRIPOBJLIMIT, ROLLOVERTIPS, plus
 * the app-level `navigationQuality`, `isShowEntityInfo`, and `mouseBindings`
 * settings. Rollover ToolTips map to {@link AcApSettingManager.isShowEntityInfo}
 * and stay mirrored on `ROLLOVERTIPS`.
 *
 * @module AcUiOptionsDialog
 * @packageDocumentation
 */

import {
  ACDB_CURSORSIZE_DEFAULT,
  ACDB_CURSORSIZE_MAX,
  ACDB_CURSORSIZE_MIN,
  ACDB_GRIPOBJLIMIT_MAX,
  ACDB_GRIPOBJLIMIT_MIN,
  ACDB_GRIPSIZE_DEFAULT,
  ACDB_GRIPSIZE_MAX,
  ACDB_GRIPSIZE_MIN,
  ACDB_PICKBOX_DEFAULT,
  ACDB_PICKBOX_MAX,
  ACDB_PICKBOX_MIN,
  AcDbDatabase,
  AcDbSystemVariables,
  AcDbSysVarManager
} from '@mlightcad/data-model'
import { BUILTIN_HIGHLIGHT_SELECT_COLOR } from '@mlightcad/three-renderer'

import {
  type AcApMouseBindings,
  acapResolveMouseBindings
} from '../app/AcApMouseBindings.js'
import { acapSetEntityInfoVisible } from '../app/AcApRolloverTips.js'
import { type AcApNavigationQuality } from '../app/AcApSettingManager.js'
import {
  type AcApGridStyle,
  AcApSettingManager
} from '../app/AcApSettingManager.js'
import { resolveSelectionEffectColor } from '../editor/global/AcEdSelectionEffectColor.js'
import {
  ACGI_MODEL_SPACE_BACKGROUND,
  ACGI_PAPER_SPACE_BACKGROUND,
  isLightColorTheme,
  layoutBackgroundColorFromRgb,
  readLayoutBackgroundColor
} from '../editor/global/AcEdUiColor.js'
import { AcApI18n } from '../i18n/AcApI18n.js'
import {
  acapSetGridEnabled,
  acapSetGridSpacing
} from '../view/AcApGridSysVars.js'
import { AcUiAciColorDialog } from './AcUiAciColorDialog.js'
import { AcUiDialog } from './AcUiDialog.js'
import {
  acuiEnsureFormStyles,
  acuiFormButton,
  acuiFormNumber,
  acuiFormSection,
  acuiFormSelect,
  acuiFormSlider,
  acuiFormSplit,
  acuiFormStack,
  acuiFormToggle
} from './acuiFormControls.js'
import { AcUiMouseBindingsPanel } from './AcUiMouseBindingsPanel.js'
import { AcUiTabs } from './AcUiTabs.js'

const STYLE_ID = 'ml-ui-options-dialog-styles'

const DIALOG_CSS = `
.ml-ui-dialog.ml-ui-options-dialog {
  width: min(760px, calc(100vw - 32px));
  max-width: none;
}
.ml-ui-options-dialog .ml-ui-options-size-preview {
  box-sizing: border-box;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--ml-ui-border, #dcdfe6);
  border-radius: 2px;
  background: var(--ml-ui-bg-muted, rgba(127, 127, 127, 0.08));
  flex: 0 0 auto;
}
.ml-ui-options-dialog .ml-ui-options-size-preview-box {
  box-sizing: border-box;
  border: 1px solid var(--ml-ui-text, #303133);
  background: transparent;
}
.ml-ui-options-dialog .ml-ui-options-size-preview-box--grip {
  background: var(--ml-ui-accent, #0b84ff);
  border-color: var(--ml-ui-accent, #0b84ff);
}
.ml-ui-options-dialog .ml-ui-options-color-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.ml-ui-options-dialog .ml-ui-options-color-label {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}
.ml-ui-options-dialog .ml-ui-options-color-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ml-ui-options-dialog .ml-ui-options-swatch {
  width: 36px;
  height: 24px;
  border: 1px solid var(--ml-ui-border, #dcdfe6);
  border-radius: 4px;
  cursor: pointer;
  padding: 0;
}
.ml-ui-options-dialog .ml-ui-options-color-name {
  font-size: 12px;
  color: var(--ml-ui-text-muted, #606266);
  min-width: 64px;
}
.ml-ui-options-dialog .ml-ui-options-color-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ml-ui-options-dialog .ml-ui-options-color-input {
  width: 36px;
  height: 26px;
  padding: 1px;
  border: 1px solid var(--ml-ui-border, #dcdfe6);
  border-radius: 4px;
  background: transparent;
  cursor: pointer;
}
.ml-ui-options-dialog .ml-ui-options-presets {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.ml-ui-options-dialog .ml-ui-options-preset-chip {
  width: 22px;
  height: 22px;
  padding: 0;
  border-radius: 4px;
  border: 1px solid var(--ml-ui-border, #9ca3af);
  cursor: pointer;
}
.ml-ui-options-dialog .ml-ui-options-preset-chip.is-active {
  outline: 2px solid var(--ml-ui-accent, #0b84ff);
  outline-offset: 1px;
}
`

type ThemeValue = 'dark' | 'light'

/** Identifier of a tab in {@link AcUiOptionsDialog}. */
export type AcUiOptionsTabId = 'display' | 'selection' | 'grid' | 'mouse'

const MODEL_BG_PRESETS = [0x000000, 0x212830, 0x2b2b2b, 0xffffff]
const PAPER_BG_PRESETS = [0xffffff, 0xf5f5f5, 0x212830, 0x000000]
const GRID_COLOR_PRESETS = [0x4b5563, 0x64748b, 0x2563eb, 0x16a34a]
const GRID_SPACING_PRESETS = [1, 5, 10, 50, 100, 500, 1000]

interface OptionsDraft {
  colorTheme: ThemeValue
  showRolloverToolTips: boolean
  layoutTab: boolean
  cursorSize: number
  navigationQuality: AcApNavigationQuality
  modelSpaceBgColor: number | null
  paperSpaceBgColor: number | null
  pickbox: number
  gripSize: number
  selectionEffectColor: number
  gripObjLimit: number
  gridEnabled: boolean
  gridShowInPaperSpace: boolean
  gridStyle: AcApGridStyle
  gridSpacingX: number
  gridSpacingY: number
  gridMajorInterval: number
  gridColor: number | null
}

function t(key: string): string {
  return AcApI18n.t(`main.optionsDlg.${key}`)
}

function buttonLabel(key: 'ok' | 'cancel' | 'apply' | 'close'): string {
  return AcApI18n.t(`main.optionsDlg.${key}`)
}

function readNumber(
  database: AcDbDatabase,
  name: string,
  fallback: number
): number {
  const raw = AcDbSysVarManager.instance().getVar(name, database)
  const value = typeof raw === 'number' ? raw : Number(raw)
  return Number.isFinite(value) ? value : fallback
}

function readDraft(database: AcDbDatabase): OptionsDraft {
  const settings = AcApSettingManager.instance
  const themeRaw = AcDbSysVarManager.instance().getVar(
    AcDbSystemVariables.COLORTHEME,
    database
  )
  return {
    colorTheme: isLightColorTheme(themeRaw) ? 'light' : 'dark',
    // Entity-info card is driven by the app setting; keep ROLLOVERTIPS in sync
    // on apply so the AutoCAD-named sysvar matches what the UI shows.
    showRolloverToolTips: settings.isShowEntityInfo,
    layoutTab: readNumber(database, AcDbSystemVariables.LAYOUTTAB, 1) !== 0,
    cursorSize: readNumber(
      database,
      AcDbSystemVariables.CURSORSIZE,
      ACDB_CURSORSIZE_DEFAULT
    ),
    navigationQuality: settings.get('navigationQuality'),
    modelSpaceBgColor: settings.modelSpaceBgColor,
    paperSpaceBgColor: settings.paperSpaceBgColor,
    pickbox: readNumber(
      database,
      AcDbSystemVariables.PICKBOX,
      ACDB_PICKBOX_DEFAULT
    ),
    gripSize: readNumber(
      database,
      AcDbSystemVariables.GRIPSIZE,
      ACDB_GRIPSIZE_DEFAULT
    ),
    selectionEffectColor: readNumber(
      database,
      AcDbSystemVariables.SELECTIONEFFECTCOLOR,
      0
    ),
    gripObjLimit: readNumber(database, AcDbSystemVariables.GRIPOBJLIMIT, 100),
    gridEnabled: settings.gridEnabled,
    gridShowInPaperSpace: settings.gridShowInPaperSpace,
    gridStyle: settings.gridStyle,
    gridSpacingX: settings.gridSpacingX,
    gridSpacingY: settings.gridSpacingY,
    gridMajorInterval: settings.gridMajorInterval,
    gridColor: settings.gridColor
  }
}

function rgbToHex(rgb: number): string {
  return `#${(rgb & 0xffffff).toString(16).padStart(6, '0')}`
}

function parseHexToRgb(hex: string): number {
  const parsed = Number.parseInt(hex.replace(/^#/, ''), 16)
  return Number.isFinite(parsed) ? parsed & 0xffffff : 0
}

function rgbToCss(rgb: number): string {
  const r = (rgb >> 16) & 0xff
  const g = (rgb >> 8) & 0xff
  const b = rgb & 0xff
  return `rgb(${r}, ${g}, ${b})`
}

/**
 * Modal Options dialog with Display and Selection tabs.
 */
export class AcUiOptionsDialog extends AcUiDialog {
  private static openInstance: AcUiOptionsDialog | null = null

  private readonly dialogHost: HTMLElement
  private readonly database: AcDbDatabase
  private draft: OptionsDraft
  private appliedSnapshot: OptionsDraft
  private appliedMouseBindings: AcApMouseBindings

  private readonly tabs: AcUiTabs
  private readonly mousePanel: AcUiMouseBindingsPanel

  private readonly pickboxPreviewBox: HTMLDivElement
  private readonly gripPreviewBox: HTMLDivElement
  private readonly selectionSwatch: HTMLButtonElement
  private readonly selectionColorName: HTMLSpanElement

  private constructor(
    host: HTMLElement,
    database: AcDbDatabase,
    initialTab: AcUiOptionsTabId = 'display'
  ) {
    super({
      host,
      title: t('title'),
      closeLabel: buttonLabel('close'),
      dialogClassName: 'ml-ui-options-dialog',
      layoutWidth: false
    })

    this.dialogHost = host
    this.database = database
    AcUiOptionsDialog.ensureOptionsDialogStyles()
    acuiEnsureFormStyles()

    this.draft = readDraft(database)
    this.appliedSnapshot = { ...this.draft }
    this.appliedMouseBindings = acapResolveMouseBindings(
      AcApSettingManager.instance.get('mouseBindings')
    )

    this.pickboxPreviewBox = document.createElement('div')
    this.pickboxPreviewBox.className = 'ml-ui-options-size-preview-box'
    this.gripPreviewBox = document.createElement('div')
    this.gripPreviewBox.className =
      'ml-ui-options-size-preview-box ml-ui-options-size-preview-box--grip'

    this.selectionSwatch = document.createElement('button')
    this.selectionSwatch.type = 'button'
    this.selectionSwatch.className = 'ml-ui-options-swatch'
    this.selectionSwatch.addEventListener('click', () => {
      void this.pickSelectionColor()
    })

    this.selectionColorName = document.createElement('span')
    this.selectionColorName.className = 'ml-ui-options-color-name'

    this.mousePanel = new AcUiMouseBindingsPanel({
      value: this.appliedMouseBindings,
      showReset: true,
      layout: 'split'
    })

    this.tabs = new AcUiTabs({
      tabs: [
        {
          id: 'display',
          label: t('tabDisplay'),
          panel: this.buildDisplay()
        },
        {
          id: 'selection',
          label: t('tabSelection'),
          panel: this.buildSelection()
        },
        {
          id: 'grid',
          label: t('tabGrid'),
          panel: this.buildGrid()
        },
        {
          id: 'mouse',
          label: AcApI18n.t('main.mouseBindings.title'),
          panel: this.mousePanel.root
        }
      ],
      initialId: initialTab
    })
    this.bodyEl.append(this.tabs.root)

    const okBtn = acuiFormButton(buttonLabel('ok'), 'primary', () => {
      if (this.applyDraft()) this.close()
    })
    this.footerEl.append(
      okBtn,
      acuiFormButton(buttonLabel('cancel'), 'secondary', () => this.close()),
      acuiFormButton(buttonLabel('apply'), 'secondary', () => {
        this.applyDraft()
      })
    )

    this.refreshSelectionColorUi()
    this.refreshSizePreviews()
    this.focusAfterOpen(okBtn)
  }

  /**
   * Opens the Options dialog for the given drawing database.
   *
   * @param host - Element that receives the backdrop
   * @param database - Active drawing whose registry sysvars are edited
   */
  static async open(
    host: HTMLElement,
    database: AcDbDatabase,
    initialTab: AcUiOptionsTabId = 'display'
  ): Promise<void> {
    AcUiOptionsDialog.openInstance?.close()
    const dialog = new AcUiOptionsDialog(host, database, initialTab)
    AcUiOptionsDialog.openInstance = dialog
    await dialog.show()
  }

  override close(): void {
    if (AcUiOptionsDialog.openInstance === this) {
      AcUiOptionsDialog.openInstance = null
    }
    super.close()
  }

  private buildDisplay(): HTMLElement {
    const windowSection = acuiFormSection(t('windowElements'))
    const theme = acuiFormSelect<ThemeValue>({
      label: t('colorTheme'),
      value: this.draft.colorTheme,
      options: [
        { value: 'dark', label: t('themeDark') },
        { value: 'light', label: t('themeLight') }
      ],
      onChange: value => {
        this.draft.colorTheme = value
      }
    })
    const rolloverTips = acuiFormToggle({
      label: t('showRolloverToolTips'),
      hint: t('showRolloverToolTipsHint'),
      checked: this.draft.showRolloverToolTips,
      yes: t('on'),
      no: t('off'),
      onChange: checked => {
        this.draft.showRolloverToolTips = checked
      }
    })
    windowSection.body.append(theme.root, rolloverTips.root)

    const layoutSection = acuiFormSection(t('layoutElements'))
    const layoutTabs = acuiFormToggle({
      label: t('displayLayoutTabs'),
      checked: this.draft.layoutTab,
      yes: t('on'),
      no: t('off'),
      onChange: checked => {
        this.draft.layoutTab = checked
      }
    })
    layoutSection.body.append(layoutTabs.root)

    const crosshairSection = acuiFormSection(t('crosshairSize'))
    const crosshair = acuiFormSlider({
      label: t('crosshairSize'),
      value: this.draft.cursorSize,
      min: ACDB_CURSORSIZE_MIN,
      max: ACDB_CURSORSIZE_MAX,
      onChange: value => {
        this.draft.cursorSize = value
      }
    })
    crosshairSection.body.append(crosshair.root)

    const navigationSection = acuiFormSection(t('navigationPerformance'))
    const navigationQuality = acuiFormSelect<AcApNavigationQuality>({
      label: t('navigationQuality'),
      value: this.draft.navigationQuality,
      options: [
        {
          value: 'performance',
          label: t('navigationQualityPerformance')
        },
        {
          value: 'balanced',
          label: t('navigationQualityBalanced')
        },
        {
          value: 'quality',
          label: t('navigationQualityQuality')
        }
      ],
      onChange: value => {
        this.draft.navigationQuality = value
      }
    })
    navigationSection.body.append(navigationQuality.root)

    const colorsSection = acuiFormSection(t('drawingColors'))
    const modelColorRow = this.createRgbColorControl({
      label: t('modelSpaceBgColor'),
      getValue: () => this.draft.modelSpaceBgColor,
      fallbackRgb: readLayoutBackgroundColor(this.database, true),
      presets: MODEL_BG_PRESETS,
      resetLabel: t('colorDefault'),
      onChange: value => {
        this.draft.modelSpaceBgColor = value
      }
    })
    const paperColorRow = this.createRgbColorControl({
      label: t('paperSpaceBgColor'),
      getValue: () => this.draft.paperSpaceBgColor,
      fallbackRgb: readLayoutBackgroundColor(this.database, false),
      presets: PAPER_BG_PRESETS,
      resetLabel: t('colorDefault'),
      onChange: value => {
        this.draft.paperSpaceBgColor = value
      }
    })
    colorsSection.body.append(modelColorRow.root, paperColorRow.root)

    // AutoCAD Options → Display uses two columns: window/layout on the left,
    // colors / crosshair / performance-style groups on the right.
    return acuiFormSplit(
      acuiFormStack(windowSection.root, layoutSection.root),
      acuiFormStack(
        colorsSection.root,
        crosshairSection.root,
        navigationSection.root
      )
    )
  }

  private createRgbColorControl(options: {
    label: string
    getValue: () => number | null
    fallbackRgb: number
    presets: number[]
    resetLabel: string
    onChange: (value: number | null) => void
  }): { root: HTMLDivElement; refresh: () => void } {
    const root = document.createElement('div')
    root.className = 'ml-ui-options-color-block'

    const row = document.createElement('div')
    row.className = 'ml-ui-options-color-row'

    const label = document.createElement('span')
    label.className = 'ml-ui-options-color-label'
    label.textContent = options.label

    const actions = document.createElement('div')
    actions.className = 'ml-ui-options-color-actions'

    const colorInput = document.createElement('input')
    colorInput.type = 'color'
    colorInput.className = 'ml-ui-options-color-input'
    colorInput.setAttribute('aria-label', options.label)

    const caption = document.createElement('span')
    caption.className = 'ml-ui-options-color-name'

    const presetChips = options.presets.map(preset => {
      const chip = document.createElement('button')
      chip.type = 'button'
      chip.className = 'ml-ui-options-preset-chip'
      chip.style.background = rgbToHex(preset)
      chip.title = rgbToHex(preset)
      chip.setAttribute('aria-label', `${options.label} ${rgbToHex(preset)}`)
      chip.addEventListener('click', () => {
        options.onChange(preset)
        refresh()
      })
      return { preset, chip }
    })

    const resetBtn = acuiFormButton(options.resetLabel, 'secondary', () => {
      options.onChange(null)
      refresh()
    })

    const presetsRow = document.createElement('div')
    presetsRow.className = 'ml-ui-options-presets'
    presetChips.forEach(item => presetsRow.append(item.chip))

    colorInput.addEventListener('input', () => {
      options.onChange(parseHexToRgb(colorInput.value))
      refresh()
    })

    const refresh = () => {
      const current = options.getValue()
      const displayRgb = current ?? options.fallbackRgb
      const hex = rgbToHex(displayRgb)
      colorInput.value = hex
      caption.textContent = current == null ? options.resetLabel : hex
      presetChips.forEach(({ preset, chip }) => {
        chip.classList.toggle('is-active', current === preset)
      })
    }

    actions.append(colorInput, caption, resetBtn)
    row.append(label, actions)
    root.append(row, presetsRow)
    refresh()
    return { root, refresh }
  }

  private buildGrid(): HTMLElement {
    const displaySection = acuiFormSection(t('gridDisplay'))
    const enabledToggle = acuiFormToggle({
      label: t('gridEnabled'),
      hint: t('gridEnabledHint'),
      checked: this.draft.gridEnabled,
      yes: t('on'),
      no: t('off'),
      onChange: checked => {
        this.draft.gridEnabled = checked
      }
    })
    const paperToggle = acuiFormToggle({
      label: t('gridShowInPaperSpace'),
      checked: this.draft.gridShowInPaperSpace,
      yes: t('on'),
      no: t('off'),
      onChange: checked => {
        this.draft.gridShowInPaperSpace = checked
      }
    })
    const styleSelect = acuiFormSelect<AcApGridStyle>({
      label: t('gridStyle'),
      value: this.draft.gridStyle,
      options: [
        { value: 'lines', label: t('gridStyleLines') },
        { value: 'dots', label: t('gridStyleDots') }
      ],
      onChange: value => {
        this.draft.gridStyle = value
      }
    })
    const gridColorControl = this.createRgbColorControl({
      label: t('gridColor'),
      getValue: () => this.draft.gridColor,
      fallbackRgb: 0x64748b,
      presets: GRID_COLOR_PRESETS,
      resetLabel: t('gridColorAuto'),
      onChange: value => {
        this.draft.gridColor = value
      }
    })
    displaySection.body.append(
      enabledToggle.root,
      paperToggle.root,
      styleSelect.root,
      gridColorControl.root
    )

    const spacingSection = acuiFormSection(t('gridSpacing'))
    const xSpacing = acuiFormNumber({
      label: t('gridSpacingX'),
      value: this.draft.gridSpacingX,
      min: 0.001,
      max: 100000,
      step: 1,
      onChange: value => {
        this.draft.gridSpacingX = value
      }
    })
    const ySpacing = acuiFormNumber({
      label: t('gridSpacingY'),
      value: this.draft.gridSpacingY,
      min: 0.001,
      max: 100000,
      step: 1,
      onChange: value => {
        this.draft.gridSpacingY = value
      }
    })
    const presetRow = document.createElement('div')
    presetRow.className = 'ml-ui-options-presets'
    for (const preset of GRID_SPACING_PRESETS) {
      const btn = acuiFormButton(String(preset), 'secondary', () => {
        this.draft.gridSpacingX = preset
        this.draft.gridSpacingY = preset
        xSpacing.input.value = String(preset)
        ySpacing.input.value = String(preset)
      })
      presetRow.append(btn)
    }
    const majorInterval = acuiFormNumber({
      label: t('gridMajorInterval'),
      hint: t('gridMajorIntervalHint'),
      value: this.draft.gridMajorInterval,
      min: 1,
      max: 100,
      step: 1,
      onChange: value => {
        this.draft.gridMajorInterval = value
      }
    })
    spacingSection.body.append(
      xSpacing.root,
      ySpacing.root,
      presetRow,
      majorInterval.root
    )

    return acuiFormSplit(displaySection.root, spacingSection.root)
  }

  private buildSelection(): HTMLElement {
    const pickboxPreview = document.createElement('div')
    pickboxPreview.className = 'ml-ui-options-size-preview'
    pickboxPreview.append(this.pickboxPreviewBox)

    const pickboxSection = acuiFormSection(t('pickboxSize'))
    const pickbox = acuiFormSlider({
      label: t('pickboxSize'),
      value: this.draft.pickbox,
      min: ACDB_PICKBOX_MIN,
      max: ACDB_PICKBOX_MAX,
      leading: pickboxPreview,
      onChange: value => {
        this.draft.pickbox = value
        this.refreshSizePreviews()
      }
    })
    pickboxSection.body.append(pickbox.root)

    const gripPreview = document.createElement('div')
    gripPreview.className = 'ml-ui-options-size-preview'
    gripPreview.append(this.gripPreviewBox)

    const gripSection = acuiFormSection(t('gripSize'))
    const gripSize = acuiFormSlider({
      label: t('gripSize'),
      value: this.draft.gripSize,
      min: ACDB_GRIPSIZE_MIN,
      max: ACDB_GRIPSIZE_MAX,
      leading: gripPreview,
      onChange: value => {
        this.draft.gripSize = value
        this.refreshSizePreviews()
      }
    })
    gripSection.body.append(gripSize.root)

    const selectionModes = acuiFormSection(t('selectionModes'))
    const colorRow = document.createElement('div')
    colorRow.className = 'ml-ui-options-color-row'
    const colorLabel = document.createElement('span')
    colorLabel.className = 'ml-ui-options-color-label'
    colorLabel.textContent = t('selectionEffectColor')
    const colorActions = document.createElement('div')
    colorActions.className = 'ml-ui-options-color-actions'
    const defaultBtn = acuiFormButton(t('colorDefault'), 'secondary', () => {
      this.draft.selectionEffectColor = 0
      this.refreshSelectionColorUi()
    })
    colorActions.append(
      this.selectionSwatch,
      this.selectionColorName,
      defaultBtn
    )
    colorRow.append(colorLabel, colorActions)
    selectionModes.body.append(colorRow)

    const gripsSection = acuiFormSection(t('grips'))
    const gripLimit = acuiFormNumber({
      label: t('gripObjLimit'),
      value: this.draft.gripObjLimit,
      min: ACDB_GRIPOBJLIMIT_MIN,
      max: ACDB_GRIPOBJLIMIT_MAX,
      onChange: value => {
        this.draft.gripObjLimit = value
      }
    })
    gripsSection.body.append(gripLimit.root)

    return acuiFormStack(
      acuiFormSplit(pickboxSection.root, gripSection.root),
      selectionModes.root,
      gripsSection.root
    )
  }

  private refreshSizePreviews() {
    // Preview box is 28×28; scale PICKBOX (0–50) so the full range is visible.
    const pickboxPx =
      this.draft.pickbox <= 0
        ? 0
        : Math.max(1, Math.round((this.draft.pickbox / ACDB_PICKBOX_MAX) * 24))
    this.pickboxPreviewBox.style.width = `${pickboxPx}px`
    this.pickboxPreviewBox.style.height = `${pickboxPx}px`

    // GRIPSIZE is usually small; show 1:1 until the preview box fills.
    const gripPx = Math.max(
      ACDB_GRIPSIZE_MIN,
      Math.min(24, this.draft.gripSize)
    )
    this.gripPreviewBox.style.width = `${gripPx}px`
    this.gripPreviewBox.style.height = `${gripPx}px`
  }

  private refreshSelectionColorUi() {
    const index = this.draft.selectionEffectColor
    const rgb = resolveSelectionEffectColor(index)
    this.selectionSwatch.style.background = rgbToCss(
      index === 0 ? BUILTIN_HIGHLIGHT_SELECT_COLOR : rgb
    )
    this.selectionColorName.textContent =
      index === 0 ? t('colorDefault') : String(index)
  }

  private async pickSelectionColor() {
    const initial =
      this.draft.selectionEffectColor > 0
        ? this.draft.selectionEffectColor
        : null
    const result = await AcUiAciColorDialog.open({
      host: this.dialogHost,
      initialIndex: initial,
      labels: {
        title: AcApI18n.t('main.colorPicker.title'),
        close: AcApI18n.t('main.colorPicker.close'),
        ok: AcApI18n.t('main.colorPicker.ok'),
        cancel: AcApI18n.t('main.colorPicker.cancel'),
        index: AcApI18n.t('main.colorPicker.index'),
        rgb: AcApI18n.t('main.colorPicker.rgb'),
        input: AcApI18n.t('main.colorPicker.input'),
        inputPlaceholder: AcApI18n.t('main.colorPicker.inputPlaceholder')
      }
    })
    if (result == null) return
    this.draft.selectionEffectColor = result
    this.refreshSelectionColorUi()
  }

  private applyDraft(): boolean {
    const conflict = this.mousePanel.findConflict()
    if (conflict) {
      this.mousePanel.showConflict(conflict)
      this.tabs.select('mouse')
      return false
    }

    const manager = AcDbSysVarManager.instance()
    const db = this.database
    const next = this.draft

    if (next.colorTheme !== this.appliedSnapshot.colorTheme) {
      manager.setVar(
        AcDbSystemVariables.COLORTHEME,
        next.colorTheme === 'light' ? 1 : 0,
        db
      )
    }
    if (next.layoutTab !== this.appliedSnapshot.layoutTab) {
      manager.setVar(AcDbSystemVariables.LAYOUTTAB, next.layoutTab ? 1 : 0, db)
    }
    if (
      next.showRolloverToolTips !== this.appliedSnapshot.showRolloverToolTips
    ) {
      acapSetEntityInfoVisible(next.showRolloverToolTips, db)
    }
    if (next.cursorSize !== this.appliedSnapshot.cursorSize) {
      manager.setVar(AcDbSystemVariables.CURSORSIZE, next.cursorSize, db)
    }
    if (next.navigationQuality !== this.appliedSnapshot.navigationQuality) {
      AcApSettingManager.instance.set(
        'navigationQuality',
        next.navigationQuality
      )
    }
    if (next.pickbox !== this.appliedSnapshot.pickbox) {
      manager.setVar(AcDbSystemVariables.PICKBOX, next.pickbox, db)
    }
    if (next.gripSize !== this.appliedSnapshot.gripSize) {
      manager.setVar(AcDbSystemVariables.GRIPSIZE, next.gripSize, db)
    }
    if (
      next.selectionEffectColor !== this.appliedSnapshot.selectionEffectColor
    ) {
      manager.setVar(
        AcDbSystemVariables.SELECTIONEFFECTCOLOR,
        next.selectionEffectColor,
        db
      )
    }
    if (next.gripObjLimit !== this.appliedSnapshot.gripObjLimit) {
      manager.setVar(AcDbSystemVariables.GRIPOBJLIMIT, next.gripObjLimit, db)
    }
    if (next.modelSpaceBgColor !== this.appliedSnapshot.modelSpaceBgColor) {
      AcApSettingManager.instance.modelSpaceBgColor = next.modelSpaceBgColor
      const rgb = next.modelSpaceBgColor ?? ACGI_MODEL_SPACE_BACKGROUND
      manager.setVar(
        AcDbSystemVariables.MODELBKCOLOR,
        layoutBackgroundColorFromRgb(rgb),
        db
      )
    }
    if (next.paperSpaceBgColor !== this.appliedSnapshot.paperSpaceBgColor) {
      AcApSettingManager.instance.paperSpaceBgColor = next.paperSpaceBgColor
      const rgb = next.paperSpaceBgColor ?? ACGI_PAPER_SPACE_BACKGROUND
      manager.setVar(
        AcDbSystemVariables.PAPERBKCOLOR,
        layoutBackgroundColorFromRgb(rgb),
        db
      )
    }
    if (next.gridEnabled !== this.appliedSnapshot.gridEnabled) {
      acapSetGridEnabled(next.gridEnabled, db, true)
    }
    if (
      next.gridSpacingX !== this.appliedSnapshot.gridSpacingX ||
      next.gridSpacingY !== this.appliedSnapshot.gridSpacingY
    ) {
      acapSetGridSpacing(next.gridSpacingX, next.gridSpacingY, db, true)
    }
    if (next.gridMajorInterval !== this.appliedSnapshot.gridMajorInterval) {
      AcApSettingManager.instance.gridMajorInterval = next.gridMajorInterval
    }
    if (next.gridStyle !== this.appliedSnapshot.gridStyle) {
      AcApSettingManager.instance.gridStyle = next.gridStyle
    }
    if (next.gridColor !== this.appliedSnapshot.gridColor) {
      AcApSettingManager.instance.gridColor = next.gridColor
    }
    if (
      next.gridShowInPaperSpace !== this.appliedSnapshot.gridShowInPaperSpace
    ) {
      AcApSettingManager.instance.gridShowInPaperSpace =
        next.gridShowInPaperSpace
    }

    const mouseBindings = this.mousePanel.value
    if (
      JSON.stringify(mouseBindings) !==
      JSON.stringify(this.appliedMouseBindings)
    ) {
      AcApSettingManager.instance.set('mouseBindings', mouseBindings)
    }

    this.appliedSnapshot = { ...next }
    this.appliedMouseBindings = mouseBindings
    return true
  }

  private static ensureOptionsDialogStyles() {
    if (document.getElementById(STYLE_ID)) return
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = DIALOG_CSS
    document.head.appendChild(style)
  }
}
