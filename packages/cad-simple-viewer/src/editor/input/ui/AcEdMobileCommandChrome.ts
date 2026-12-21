import {
  ACAP_DOCS_PATH_MAGNIFIER,
  acapDocsUrl
} from '../../../app/AcApDocsUrl.js'
import { AcApSettingManager } from '../../../app/AcApSettingManager.js'
import { AcApI18n } from '../../../i18n/AcApI18n.js'
import {
  type AcUiMobileNumpadPromptKind,
  type AcUiMobileSessionMetricTexts,
  AcUiMobileSessionPanel,
  type AcUiMobileSessionPanelLabels
} from '../../../ui/AcUiMobileSessionPanel.js'
import {
  acedIsMobileUiLayout,
  acedSubscribeUiLayout
} from '../../global/AcEdUiLayout.js'
import { acedInteractionStrategy } from './AcEdInteractionStrategy.js'
import type { AcEdMobileSessionMetrics } from './AcEdMobileSessionMetrics.js'

/** Keyword chip shown on the mobile session panel. */
export interface AcEdMobileKeywordChip {
  /** Text shown on the chip. */
  displayName: string
  /** Canonical keyword token passed to {@link AcEdMobileCommandChromeCallbacks.onKeyword}. */
  globalName: string
  /** When false the chip is visible but not tappable. */
  enabled: boolean
}

/** Formatted metric strings ready to display. */
export type AcEdMobileMetricTexts = AcUiMobileSessionMetricTexts

/**
 * Callbacks for the mobile command chrome.
 *
 * For point / actions sessions, `onConfirm` is empty-Enter / `allowNone`
 * (panel ✓). Typed coordinate commit is a separate future path (numeric
 * keypad) and must not use `onConfirm`.
 *
 * For string sessions (`showStringInput`), `onConfirm` commits the typed
 * value from {@link AcEdMobileCommandChrome.getStringValue}.
 */
export interface AcEdMobileCommandChromeCallbacks {
  /** Panel ✓ — empty Enter / None, or commit string input. */
  onConfirm: () => void
  /** Panel × — Escape. */
  onCancel: () => void
  /** Keyword chip tap. */
  onKeyword: (globalName: string) => void
  /** Submit typed numeric / coordinate value from the mobile keypad. */
  onSubmitInput?: (value: string) => boolean
}

/** Session content pushed into {@link AcEdMobileCommandChrome.show}. */
export interface AcEdMobileCommandChromeState {
  /** Prompt text (without `[keywords]`). */
  prompt: string
  /** Visible keyword chips. */
  keywords: AcEdMobileKeywordChip[]
  /** Enables the ✓ button (maps to empty Enter). Ignored when string input is shown. */
  allowNone: boolean
  /** When false, the metric row is hidden (typed-only numeric prompts). */
  showMetrics: boolean
  /** Enables the compact CAD numeric pad toggle for distance/point/angle entry. */
  allowNumericPad?: boolean
  /** Contextual kind of numeric input (`'point'` vs scalar distance/angle/factor). */
  numpadPromptKind?: AcUiMobileNumpadPromptKind
  /** Whether a base point is active for relative/polar numpad modes. */
  hasBasePoint?: boolean
  /** When true, preserves current keypad open state and mode across prompts. */
  preserveNumpadState?: boolean
  /** Replace the metric row with a text field for {@link AcEdInputManager.getString}. */
  showStringInput?: boolean
  /** Initial value for the string field. */
  stringValue?: string
  /** Placeholder for the string field. */
  stringPlaceholder?: string
}

/**
 * Phone/pad replacement for the desktop command line and Dynamic Input.
 *
 * Thin editor-facing wrapper around {@link AcUiMobileSessionPanel}.
 */
export class AcEdMobileCommandChrome {
  private readonly host: HTMLElement
  private readonly panel: AcUiMobileSessionPanel
  private localeUnsub?: () => void
  private settingUnsub?: () => void

  /**
   * @param host - View container that receives the overlay (and CSS variables).
   */
  constructor(host: HTMLElement) {
    this.host = host
    this.panel = new AcUiMobileSessionPanel({
      host,
      isPhoneLayout: acedIsMobileUiLayout,
      subscribeLayout: acedSubscribeUiLayout,
      helpDocsUrl: () =>
        acapDocsUrl(ACAP_DOCS_PATH_MAGNIFIER, AcApI18n.currentLocale),
      labels: () => chromeLabels(),
      panelSide: () => AcApSettingManager.instance.tabletSessionPanelSide,
      onCyclePanelSide: () => {
        const cur = AcApSettingManager.instance.tabletSessionPanelSide
        const next =
          cur === 'right' ? 'left' : cur === 'left' ? 'bottom' : 'right'
        AcApSettingManager.instance.tabletSessionPanelSide = next
      }
    })
    AcApI18n.events.localeChanged.addEventListener(this.boundRelabel)
    this.localeUnsub = () => {
      AcApI18n.events.localeChanged.removeEventListener(this.boundRelabel)
    }
    const onSettingsModified = (args: { key?: string }) => {
      if (!args?.key || args.key === 'tabletSessionPanelSide') {
        this.panel.refreshPanelSide()
      }
    }
    AcApSettingManager.instance.events.modified.addEventListener(
      onSettingsModified
    )
    this.settingUnsub = () => {
      AcApSettingManager.instance.events.modified.removeEventListener(
        onSettingsModified
      )
    }
  }

  private readonly boundRelabel = () => this.panel.refreshLabels()

  /** Whether the chrome is currently shown. */
  get isOpen(): boolean {
    return this.panel.isOpen
  }

  /** Whether the mobile numeric keypad drawer is open for distance/angle entry. */
  get isNumpadOpen(): boolean {
    return this.panel.isNumpadOpen
  }

  /** Whether the current mobile session prompt accepts CAD keypad distance/coord input. */
  get canOpenNumericPad(): boolean {
    return this.panel.canOpenNumericPad
  }

  /** Opens the CAD numeric keypad drawer for the active point/distance prompt. */
  openNumericPad(): boolean {
    return this.panel.openNumericPad()
  }

  /**
   * Shows the chrome for an input session. No-op on desktop layouts.
   *
   * @param state - Prompt, keywords, and metric visibility for the session.
   * @param callbacks - Confirm / cancel / keyword handlers.
   */
  show(
    state: AcEdMobileCommandChromeState,
    callbacks: AcEdMobileCommandChromeCallbacks
  ): void {
    if (!acedInteractionStrategy().point.usesSessionChrome) {
      this.hide()
      return
    }
    this.panel.show(
      {
        prompt: state.prompt,
        allowNone: state.allowNone,
        showMetrics: state.showMetrics,
        allowNumericPad: state.allowNumericPad,
        numpadPromptKind: state.numpadPromptKind,
        hasBasePoint: state.hasBasePoint,
        preserveNumpadState: state.preserveNumpadState,
        showStringInput: state.showStringInput,
        stringValue: state.stringValue,
        stringPlaceholder: state.stringPlaceholder,
        keywords: state.keywords.map(kw => ({
          displayName: kw.displayName,
          id: kw.globalName,
          enabled: kw.enabled
        }))
      },
      {
        onConfirm: callbacks.onConfirm,
        onCancel: callbacks.onCancel,
        onKeyword: callbacks.onKeyword,
        onSubmitInput: callbacks.onSubmitInput
      }
    )
    this.notifyChromeStateChanged()
  }

  /**
   * Updates prompt / keywords / ✓ without tearing down the session.
   *
   * @param partial - Fields to update; omitted fields keep their current values.
   */
  update(partial: Partial<AcEdMobileCommandChromeState>): void {
    this.panel.update({
      prompt: partial.prompt,
      allowNone: partial.allowNone,
      showMetrics: partial.showMetrics,
      allowNumericPad: partial.allowNumericPad,
      showStringInput: partial.showStringInput,
      stringValue: partial.stringValue,
      stringPlaceholder: partial.stringPlaceholder,
      keywords: partial.keywords?.map(kw => ({
        displayName: kw.displayName,
        id: kw.globalName,
        enabled: kw.enabled
      }))
    })
    this.notifyChromeStateChanged()
  }

  /**
   * Pushes live metric values. Phase 1 displays them read-only; the metric
   * buttons stay disabled as a hook for the numeric keypad.
   *
   * @param metrics - Live numeric metrics including base-point state.
   * @param texts - Formatted strings for display.
   */
  setMetrics(metrics: AcEdMobileSessionMetrics, texts: AcEdMobileMetricTexts) {
    this.panel.setMetrics(metrics.hasBasePoint, texts)
  }

  /** Current session string field value. */
  getStringValue(): string {
    return this.panel.getStringValue()
  }

  /** Focuses the session string field when string input mode is active. */
  focusStringInput(): void {
    this.panel.focusStringInput()
  }

  /** Hides the chrome and clears session callbacks. */
  hide(): void {
    this.panel.hide()
    this.notifyChromeStateChanged()
  }

  private notifyChromeStateChanged(): void {
    if (typeof CustomEvent === 'undefined') return
    this.host.dispatchEvent(
      new CustomEvent('ml-mobile-chrome-change', {
        detail: {
          isOpen: this.isOpen,
          canOpenNumericPad: this.canOpenNumericPad
        }
      })
    )
  }

  /** Removes DOM and locale listeners. */
  dispose(): void {
    this.localeUnsub?.()
    this.settingUnsub?.()
    this.panel.dispose()
  }

  /** Mount slot for custom session accessories (left of the help icon). */
  get accessoryHost(): HTMLElement {
    return this.panel.accessoryHost
  }

  /** Shows the mobile accessory row (custom content slot + help). */
  prepareAccessory(): void {
    this.panel.prepareAccessory()
  }

  /**
   * Clears custom session accessory content without removing the help icon.
   * The row stays visible while the panel is open.
   */
  clearAccessory(): void {
    this.panel.clearAccessory()
  }
}

function chromeLabels(): AcUiMobileSessionPanelLabels {
  const t = (key: string) => AcApI18n.t(key)
  return {
    length: t('main.mobileCommand.length'),
    angle: t('main.mobileCommand.angle'),
    dx: t('main.mobileCommand.dx'),
    dy: t('main.mobileCommand.dy'),
    x: t('main.mobileCommand.x'),
    y: t('main.mobileCommand.y'),
    confirm: t('main.mobileCommand.confirm'),
    cancel: t('main.mobileCommand.cancel'),
    help: t('main.mobileCommand.help'),
    back: t('main.mobileCommand.back'),
    collapse: t('main.mobileCommand.collapse'),
    expand: t('main.mobileCommand.expand'),
    numpad: t('main.mobileCommand.numpad'),
    numpadPlaceholder: t('main.mobileCommand.numpadPlaceholder'),
    numpadDirectionHint: t('main.mobileCommand.numpadDirectionHint'),
    numpadPointHint: t('main.mobileCommand.numpadPointHint'),
    numpadModeDist: t('main.mobileCommand.numpadModeDist'),
    numpadModeAngle: t('main.mobileCommand.numpadModeAngle'),
    numpadModeScalar: t('main.mobileCommand.numpadModeScalar'),
    numpadModePolar: t('main.mobileCommand.numpadModePolar'),
    numpadModeCoords: t('main.mobileCommand.numpadModeCoords'),
    numpadDistLabel: t('main.mobileCommand.numpadDistLabel'),
    numpadAngleLabel: t('main.mobileCommand.numpadAngleLabel'),
    numpadXLabel: t('main.mobileCommand.numpadXLabel'),
    numpadYLabel: t('main.mobileCommand.numpadYLabel'),
    numpadRelative: t('main.mobileCommand.numpadRelative'),
    numpadAbsolute: t('main.mobileCommand.numpadAbsolute'),
    numpadDistPreview: t('main.mobileCommand.numpadDistPreview'),
    numpadPolarPreview: t('main.mobileCommand.numpadPolarPreview'),
    numpadCoordsPreview: t('main.mobileCommand.numpadCoordsPreview'),
    numpadSwapField: t('main.mobileCommand.numpadSwapField'),
    numpadInvalidInput: t('main.mobileCommand.numpadInvalidInput'),
    send: t('main.mobileCommand.send')
  }
}
