import {
  ML_UI_MOBILE_MAX_WIDTH,
  ML_UI_SESSION_PANEL_MAX_WIDTH,
  ML_UI_SESSION_PANEL_WIDTH
} from '../editor/global/AcEdUiLayout.js'
import { AcUiHelpPanel } from './AcUiHelpPanel.js'

/** Keyword / action chip on the mobile session panel. */
export interface AcUiMobileSessionKeyword {
  /** Text shown on the chip. */
  displayName: string
  /** Token passed to {@link AcUiMobileSessionPanelCallbacks.onKeyword}. */
  id: string
  /** When false the chip is visible but not tappable. */
  enabled: boolean
}

/** Formatted metric strings ready to display. */
export interface AcUiMobileSessionMetricTexts {
  length: string
  angle: string
  dx: string
  dy: string
  x: string
  y: string
}

/** Localized chrome strings for the session panel. */
export interface AcUiMobileSessionPanelLabels {
  length: string
  angle: string
  dx: string
  dy: string
  x: string
  y: string
  confirm: string
  cancel: string
  help: string
  back: string
  collapse: string
  expand: string
  numpad?: string
  numpadPlaceholder?: string
  numpadDirectionHint?: string
  numpadPointHint?: string
  numpadModeDist?: string
  numpadModeAngle?: string
  numpadModeScalar?: string
  numpadModePolar?: string
  numpadModeCoords?: string
  numpadDistLabel?: string
  numpadAngleLabel?: string
  numpadXLabel?: string
  numpadYLabel?: string
  numpadRelative?: string
  numpadAbsolute?: string
  numpadDistPreview?: string
  numpadPolarPreview?: string
  numpadCoordsPreview?: string
  numpadSwapField?: string
  numpadInvalidInput?: string
  send?: string
}

/** Numeric prompt context determining which keypad modes and presets appear. */
export type AcUiMobileNumpadPromptKind = 'point' | 'distance' | 'angle' | 'scalar'

/**
 * Callbacks for the mobile session panel.
 *
 * `onConfirm` is empty-Enter / `allowNone` (panel ✓).
 */
export interface AcUiMobileSessionPanelCallbacks {
  onConfirm: () => void
  onCancel: () => void
  onKeyword: (id: string) => void
  onSubmitInput?: (value: string) => boolean
}

/** Session content pushed into {@link AcUiMobileSessionPanel.show}. */
export interface AcUiMobileSessionPanelState {
  prompt: string
  keywords: AcUiMobileSessionKeyword[]
  allowNone: boolean
  /** When false, the metric row is hidden (actions-only). */
  showMetrics: boolean
  /** When true, exposes the compact tablet numeric keypad during input. */
  allowNumericPad?: boolean
  /** Contextual kind of numeric input (`'point'` vs scalar distance/angle/factor). */
  numpadPromptKind?: AcUiMobileNumpadPromptKind
  /** Whether a base point is active for relative/polar numpad modes. */
  hasBasePoint?: boolean
  /** When true, keeps current keypad open/closed state and mode across prompts. */
  preserveNumpadState?: boolean
  /**
   * When true, the third row shows a text field instead of X/Y (or relative)
   * metrics. Confirm commits the typed string via the same ✓ control.
   */
  showStringInput?: boolean
  /** Initial / current value for {@link showStringInput}. */
  stringValue?: string
  /** Placeholder for the string field. */
  stringPlaceholder?: string
}

/** Construction options for {@link AcUiMobileSessionPanel}. */
export interface AcUiMobileSessionPanelOptions {
  /** View / canvas host that receives the overlay and CSS variables. */
  host: HTMLElement
  /** Class toggled on `host` while the panel is open. */
  activeClass?: string
  /** Phone layout detector (≤600px). */
  isPhoneLayout: () => boolean
  /** Optional layout-change subscription used to re-place ✓/×. */
  subscribeLayout?: (cb: () => void) => () => void
  /** Resolves the magnifier help docs URL for the current locale. */
  helpDocsUrl: () => string
  /** Optional host for the full-screen help panel. */
  helpHost?: HTMLElement | (() => HTMLElement | null)
  /** Supplies localized labels (called on show / refreshLabels). */
  labels: () => AcUiMobileSessionPanelLabels
  /** Optional side placement on tablet (`'right' | 'left' | 'bottom'`). */
  panelSide?: () => 'left' | 'right' | 'bottom'
  /** Optional callback when user cycles side placement via header button. */
  onCyclePanelSide?: () => void
}

/** DOM id of the injected stylesheet. */
const STYLE_ID = 'ml-mobile-cmd-styles'

/** Zeroed metric texts used when no frozen readout is available. */
const ZERO_TEXTS: AcUiMobileSessionMetricTexts = {
  length: '0',
  angle: '0',
  dx: '0',
  dy: '0',
  x: '0',
  y: '0'
}

/**
 * Shared phone/pad session chrome: bottom panel with title bar (session
 * accessory or prompt + help + collapse), message row (prompt + keyword chips
 * when an accessory owns the title), live metrics or a string field, and ✓/×.
 *
 * Compact (collapsed) mode is a single row:
 * accessory (if any), command message in leftover space, expand, ✓/×.
 * Metrics, string field, and keyword chips stay hidden.
 */
export class AcUiMobileSessionPanel {
  private readonly host: HTMLElement
  private readonly activeClass: string
  private readonly isPhoneLayout: () => boolean
  private readonly subscribeLayout?: (cb: () => void) => () => void
  private readonly helpDocsUrl: () => string
  private readonly helpHostOpt?: HTMLElement | (() => HTMLElement | null)
  private readonly labelsFn: () => AcUiMobileSessionPanelLabels
  private readonly panelSideFn?: () => 'left' | 'right' | 'bottom'
  private readonly onCyclePanelSide?: () => void

  private readonly root: HTMLDivElement
  private readonly panel: HTMLDivElement
  private readonly accessoryEl: HTMLDivElement
  private readonly accessoryContentEl: HTMLDivElement
  private readonly sideBtn: HTMLButtonElement
  private readonly helpBtn: HTMLButtonElement
  private readonly collapseBtn: HTMLButtonElement
  private readonly numpadBtn: HTMLButtonElement
  private readonly numpadSection: HTMLDivElement
  private readonly numpadInput: HTMLInputElement
  private readonly numpadSendBtn: HTMLButtonElement
  private numpadHintEl!: HTMLDivElement
  private numpadModeTabs: Record<'dist' | 'polar' | 'coords', HTMLButtonElement> =
    {} as Record<'dist' | 'polar' | 'coords', HTMLButtonElement>
  private numpadMode: 'dist' | 'polar' | 'coords' = 'dist'
  private numpadDistWrap!: HTMLDivElement
  private numpadPolarWrap!: HTMLDivElement
  private numpadCoordsWrap!: HTMLDivElement
  private numpadPolarDistInput!: HTMLInputElement
  private numpadPolarAngleInput!: HTMLInputElement
  private numpadPolarPresetsRow!: HTMLDivElement
  private numpadDistPresetsRow!: HTMLDivElement
  private numpadXInput!: HTMLInputElement
  private numpadYInput!: HTMLInputElement
  private numpadRelBtn!: HTMLButtonElement
  private numpadRelCoords = false
  private numpadSwapBtn!: HTMLButtonElement
  private numpadPreviewEl!: HTMLDivElement
  private numpadErrorEl!: HTMLDivElement
  private activeFieldInput!: HTMLInputElement
  private numpadPromptKind: AcUiMobileNumpadPromptKind = 'point'
  private recentDistances: string[] = []
  private readonly promptEl: HTMLDivElement
  private readonly promptRow: HTMLDivElement
  private readonly compactActions: HTMLDivElement
  private readonly titleActions: HTMLDivElement
  private readonly chipsEl: HTMLDivElement
  private readonly absGroup: HTMLDivElement
  private readonly polarGroup: HTMLDivElement
  private readonly deltaGroup: HTMLDivElement
  private readonly stringGroup: HTMLDivElement
  private readonly stringInput: HTMLTextAreaElement
  private readonly stringActions: HTMLDivElement
  private readonly absStack: HTMLDivElement
  private readonly polarStack: HTMLDivElement
  private readonly deltaStack: HTMLDivElement
  private readonly absActions: HTMLDivElement
  private readonly polarActions: HTMLDivElement
  private readonly deltaActions: HTMLDivElement
  private readonly sharedActions: HTMLDivElement
  private readonly cancelBtn: HTMLButtonElement
  private readonly confirmBtn: HTMLButtonElement
  private readonly metricButtons: Record<
    keyof AcUiMobileSessionMetricTexts,
    HTMLButtonElement
  >

  private helpPanel: AcUiHelpPanel | null = null
  private callbacks: AcUiMobileSessionPanelCallbacks | null = null
  private open = false
  private collapsed = false
  private showMetrics = false
  private showStringInput = false
  private allowNumericPad = false
  private numpadOpen = false
  private numpadOpenBeforeHide = false
  private hasBasePoint = false
  private frozenTexts: AcUiMobileSessionMetricTexts | null = null
  private frozenHasBasePoint = false
  private layoutUnsub?: () => void
  private accessoryObserver?: MutationObserver
  private compactPromptObserver?: ResizeObserver
  private compactPromptRaf = 0

  constructor(options: AcUiMobileSessionPanelOptions) {
    this.host = options.host
    this.activeClass = options.activeClass ?? 'ml-mobile-cmd-active'
    this.isPhoneLayout = options.isPhoneLayout
    this.subscribeLayout = options.subscribeLayout
    this.helpDocsUrl = options.helpDocsUrl
    this.helpHostOpt = options.helpHost
    this.labelsFn = options.labels
    this.panelSideFn = options.panelSide
    this.onCyclePanelSide = options.onCyclePanelSide

    AcUiMobileSessionPanel.injectCss()

    this.root = document.createElement('div')
    this.root.className = 'ml-mobile-cmd'
    this.root.hidden = true
    this.root.setAttribute('aria-hidden', 'true')

    this.panel = document.createElement('div')
    this.panel.className = 'ml-mobile-cmd-panel'
    this.applyPanelSideClass()

    this.metricButtons = {
      length: this.makeMetricButton('length'),
      angle: this.makeMetricButton('angle'),
      dx: this.makeMetricButton('dx'),
      dy: this.makeMetricButton('dy'),
      x: this.makeMetricButton('x'),
      y: this.makeMetricButton('y')
    }

    this.absStack = document.createElement('div')
    this.absStack.className = 'ml-mobile-cmd-metric-stack'
    this.absStack.append(this.metricButtons.x, this.metricButtons.y)

    this.polarStack = document.createElement('div')
    this.polarStack.className = 'ml-mobile-cmd-metric-stack'
    this.polarStack.append(this.metricButtons.length, this.metricButtons.angle)

    this.deltaStack = document.createElement('div')
    this.deltaStack.className = 'ml-mobile-cmd-metric-stack'
    this.deltaStack.append(this.metricButtons.dx, this.metricButtons.dy)

    this.accessoryEl = document.createElement('div')
    this.accessoryEl.className = 'ml-mobile-cmd-accessory'
    this.accessoryEl.hidden = true
    this.sinkPointer(this.accessoryEl)
    this.accessoryEl.addEventListener('click', e => {
      if (!this.collapsed) return
      const target = e.target as HTMLElement | null
      if (target?.closest('button')) return
      this.setCollapsed(false)
    })

    this.accessoryContentEl = document.createElement('div')
    this.accessoryContentEl.className = 'ml-mobile-cmd-accessory-content'

    this.helpBtn = document.createElement('button')
    this.helpBtn.type = 'button'
    this.helpBtn.className = 'ml-mobile-cmd-help'
    this.helpBtn.innerHTML = helpIcon()
    this.helpBtn.addEventListener('click', e => {
      e.preventDefault()
      e.stopPropagation()
      this.openHelpPanel()
    })
    this.sinkPointer(this.helpBtn)

    this.collapseBtn = document.createElement('button')
    this.collapseBtn.type = 'button'
    this.collapseBtn.className = 'ml-mobile-cmd-collapse'
    this.collapseBtn.innerHTML = collapseIcon()
    this.collapseBtn.addEventListener('click', e => {
      e.preventDefault()
      e.stopPropagation()
      this.setCollapsed(!this.collapsed)
    })
    this.sinkPointer(this.collapseBtn)

    this.titleActions = document.createElement('div')
    this.titleActions.className = 'ml-mobile-cmd-title-actions'
    this.numpadBtn = document.createElement('button')
    this.numpadBtn.type = 'button'
    this.numpadBtn.className = 'ml-mobile-cmd-numpad-toggle'
    this.numpadBtn.textContent = '123'
    this.numpadBtn.hidden = true
    this.numpadBtn.setAttribute('aria-expanded', 'false')
    this.numpadBtn.addEventListener('click', e => {
      e.preventDefault()
      e.stopPropagation()
      this.setNumpadOpen(!this.numpadOpen)
    })
    this.sinkPointer(this.numpadBtn)

    this.sideBtn = document.createElement('button')
    this.sideBtn.type = 'button'
    this.sideBtn.className = 'ml-mobile-cmd-side-toggle'
    this.sideBtn.setAttribute('data-testid', 'mobile-cmd-side-toggle')
    this.sideBtn.textContent = '⇄'
    this.sideBtn.hidden = !this.onCyclePanelSide
    this.sideBtn.addEventListener('click', e => {
      e.preventDefault()
      e.stopPropagation()
      this.onCyclePanelSide?.()
      this.applyPanelSideClass()
    })
    this.sinkPointer(this.sideBtn)

    this.titleActions.append(
      this.numpadBtn,
      this.sideBtn,
      this.helpBtn,
      this.collapseBtn
    )
    this.accessoryEl.append(this.accessoryContentEl, this.titleActions)

    this.promptEl = document.createElement('div')
    this.promptEl.className = 'ml-mobile-cmd-prompt'
    this.promptEl.setAttribute('role', 'status')

    this.compactActions = document.createElement('div')
    this.compactActions.className = 'ml-mobile-cmd-actions-compact'

    this.promptRow = document.createElement('div')
    this.promptRow.className = 'ml-mobile-cmd-prompt-row'
    this.chipsEl = document.createElement('div')
    this.chipsEl.className = 'ml-mobile-cmd-chips'
    this.promptRow.append(this.promptEl, this.chipsEl)

    this.accessoryObserver = new MutationObserver(() => {
      if (this.open) this.applyMetricVisibility()
    })
    this.accessoryObserver.observe(this.accessoryContentEl, {
      childList: true
    })
    if (typeof ResizeObserver !== 'undefined') {
      this.compactPromptObserver = new ResizeObserver(() => {
        this.scheduleCompactPromptVisibility()
      })
      this.compactPromptObserver.observe(this.accessoryEl)
    }

    this.cancelBtn = document.createElement('button')
    this.cancelBtn.type = 'button'
    this.cancelBtn.className = 'ml-mobile-cmd-cancel'
    this.cancelBtn.innerHTML = cancelIcon()
    this.cancelBtn.addEventListener('click', e => {
      e.preventDefault()
      e.stopPropagation()
      this.callbacks?.onCancel()
    })
    this.sinkPointer(this.cancelBtn)

    this.confirmBtn = document.createElement('button')
    this.confirmBtn.type = 'button'
    this.confirmBtn.className = 'ml-mobile-cmd-confirm'
    this.confirmBtn.innerHTML = confirmIcon()
    this.confirmBtn.addEventListener('click', e => {
      e.preventDefault()
      e.stopPropagation()
      if (this.confirmBtn.disabled) return
      this.callbacks?.onConfirm()
    })
    this.sinkPointer(this.confirmBtn)

    this.absActions = document.createElement('div')
    this.absActions.className = 'ml-mobile-cmd-actions'
    this.polarActions = document.createElement('div')
    this.polarActions.className = 'ml-mobile-cmd-actions'
    this.deltaActions = document.createElement('div')
    this.deltaActions.className = 'ml-mobile-cmd-actions'
    this.sharedActions = document.createElement('div')
    this.sharedActions.className =
      'ml-mobile-cmd-actions ml-mobile-cmd-actions-shared'

    this.absGroup = document.createElement('div')
    this.absGroup.className = 'ml-mobile-cmd-group ml-mobile-cmd-group-abs'
    this.absGroup.append(this.absStack, this.absActions)

    this.polarGroup = document.createElement('div')
    this.polarGroup.className = 'ml-mobile-cmd-group ml-mobile-cmd-group-polar'
    this.polarGroup.append(this.polarStack, this.polarActions)

    this.deltaGroup = document.createElement('div')
    this.deltaGroup.className = 'ml-mobile-cmd-group ml-mobile-cmd-group-delta'
    this.deltaGroup.append(this.deltaStack, this.deltaActions)

    this.stringInput = document.createElement('textarea')
    this.stringInput.className = 'ml-mobile-cmd-string-input'
    this.stringInput.rows = 1
    this.stringInput.autocomplete = 'off'
    this.stringInput.spellcheck = false
    this.stringInput.addEventListener('input', () => {
      this.syncStringInputHeight()
    })
    this.stringInput.addEventListener('keydown', e => {
      // Enter inserts a newline. Ctrl/Cmd+Enter commits (same as ✓).
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        e.stopPropagation()
        if (this.confirmBtn.disabled) return
        this.callbacks?.onConfirm()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        this.callbacks?.onCancel()
      }
    })
    this.sinkPointer(this.stringInput)

    this.stringActions = document.createElement('div')
    this.stringActions.className = 'ml-mobile-cmd-actions'

    this.stringGroup = document.createElement('div')
    this.stringGroup.className = 'ml-mobile-cmd-group ml-mobile-cmd-group-string'
    this.stringGroup.hidden = true
    this.stringGroup.append(this.stringInput, this.stringActions)

    const { section, input, sendBtn } = this.createNumpadSection()
    this.numpadSection = section
    this.numpadInput = input
    this.numpadSendBtn = sendBtn

    this.panel.append(
      this.accessoryEl,
      this.promptRow,
      this.absGroup,
      this.polarGroup,
      this.deltaGroup,
      this.stringGroup,
      this.sharedActions,
      this.numpadSection
    )
    this.root.appendChild(this.panel)
    this.sinkPointer(this.panel)

    this.host.appendChild(this.root)
    this.refreshLabels()
  }

  /** Whether the panel is currently shown. */
  get isOpen(): boolean {
    return this.open
  }

  /** Whether the panel is in compact (collapsed) mode. */
  get isCollapsed(): boolean {
    return this.collapsed
  }

  /** Whether the tablet numeric keypad drawer is open for typing distance/angles. */
  get isNumpadOpen(): boolean {
    return this.open && this.numpadOpen
  }

  /** Whether the current prompt supports opening the CAD numeric keypad. */
  get canOpenNumericPad(): boolean {
    return this.open && !this.showStringInput && this.allowNumericPad
  }

  /** Expands the panel if collapsed and opens the numeric keypad drawer. */
  openNumericPad(): boolean {
    if (!this.canOpenNumericPad) return false
    if (this.collapsed) {
      this.setCollapsed(false)
    }
    this.setNumpadOpen(true)
    return true
  }

  /** Mount slot for custom session accessories (left of help / collapse). */
  get accessoryHost(): HTMLElement {
    return this.accessoryContentEl
  }

  /**
   * Shows the panel for an input session.
   *
   * @param state - Prompt, keywords, and metric visibility.
   * @param callbacks - Confirm / cancel / keyword handlers.
   */
  show(
    state: AcUiMobileSessionPanelState,
    callbacks: AcUiMobileSessionPanelCallbacks
  ): void {
    this.callbacks = callbacks
    const wasOpen = this.open
    this.open = true
    this.showStringInput = state.showStringInput === true
    this.allowNumericPad = !this.showStringInput && state.allowNumericPad === true
    this.numpadPromptKind = state.numpadPromptKind ?? 'point'
    this.showMetrics = this.showStringInput ? false : state.showMetrics
    const hasExplicitBase = state.hasBasePoint !== undefined
    const initialHasBase = state.hasBasePoint === true
    if (
      this.showMetrics &&
      this.frozenTexts &&
      (!hasExplicitBase || initialHasBase === this.frozenHasBasePoint)
    ) {
      this.setMetricTexts(this.frozenTexts, this.frozenHasBasePoint)
    } else {
      this.setMetricTexts(ZERO_TEXTS, initialHasBase)
    }
    const keepPadState =
      state.preserveNumpadState === true && this.allowNumericPad && !this.showStringInput
    const prevOpen = wasOpen ? this.numpadOpen : this.numpadOpenBeforeHide
    this.numpadOpenBeforeHide = false
    this.setNumpadError('')
    this.resetNumpadInputs(keepPadState)
    this.setNumpadOpen(keepPadState ? prevOpen : false)
    this.root.hidden = false
    this.root.setAttribute('aria-hidden', 'false')
    this.host.classList.add(this.activeClass)
    this.promptEl.textContent = stripPromptColon(state.prompt)
    // String mode: ✓ commits typed text (always enabled). Point / actions:
    // ✓ is empty-Enter / allowNone.
    this.confirmBtn.disabled = this.showStringInput ? false : !state.allowNone
    this.stringInput.value = state.stringValue ?? ''
    this.stringInput.placeholder = state.stringPlaceholder ?? ''
    this.prepareAccessory()
    this.renderChips(state.keywords)
    this.layoutUnsub?.()
    this.layoutUnsub = this.subscribeLayout?.(() => {
      if (this.open) {
        this.applyMetricVisibility()
        if (this.showStringInput) this.syncStringInputHeight()
      }
    })
    this.applyMetricVisibility()
    this.refreshLabels()
    if (this.showStringInput) {
      this.syncStringInputHeight()
      // Defer so the soft keyboard opens after the panel paints.
      requestAnimationFrame(() => {
        if (this.open && this.showStringInput) {
          this.syncStringInputHeight()
          this.stringInput.focus()
        }
      })
    }
  }

  /**
   * Updates prompt / keywords / ✓ without tearing down the session.
   *
   * @param partial - Fields to update; omitted fields keep current values.
   */
  update(partial: Partial<AcUiMobileSessionPanelState>): void {
    if (!this.open) return
    if (partial.prompt != null) {
      this.promptEl.textContent = stripPromptColon(partial.prompt)
      if (this.collapsed) this.scheduleCompactPromptVisibility()
    }
    if (partial.showStringInput != null) {
      this.showStringInput = partial.showStringInput
      if (this.showStringInput) {
        this.showMetrics = false
        this.allowNumericPad = false
        this.setNumpadOpen(false)
      }
      this.confirmBtn.disabled = this.showStringInput
        ? false
        : partial.allowNone != null
          ? !partial.allowNone
          : this.confirmBtn.disabled
      this.applyMetricVisibility()
    }
    if (partial.allowNumericPad != null && !this.showStringInput) {
      this.allowNumericPad = partial.allowNumericPad
      if (!this.allowNumericPad) {
        this.setNumpadOpen(false)
      }
      this.applyMetricVisibility()
    }
    if (partial.allowNone != null && !this.showStringInput) {
      this.confirmBtn.disabled = !partial.allowNone
    }
    if (partial.stringValue != null) {
      this.stringInput.value = partial.stringValue
      this.syncStringInputHeight()
    }
    if (partial.stringPlaceholder != null) {
      this.stringInput.placeholder = partial.stringPlaceholder
    }
    if (partial.keywords) {
      this.renderChips(partial.keywords)
      this.applyMetricVisibility()
    }
    if (partial.showMetrics != null && !this.showStringInput) {
      this.showMetrics = partial.showMetrics
      this.applyMetricVisibility()
    }
  }

  /** Current value of the session string field (empty when not in string mode). */
  getStringValue(): string {
    return this.stringInput.value
  }

  /** Focuses the session string field when string input mode is active. */
  focusStringInput(): void {
    if (!this.open || !this.showStringInput) return
    this.stringInput.focus()
  }

  /**
   * Sizes the string field from 1 to 3 lines of content. Taller content
   * scrolls inside a 3-line viewport so the right-hand actions/divider stay
   * matched to the visible field height.
   */
  private syncStringInputHeight(): void {
    if (!this.open || !this.showStringInput) return
    const el = this.stringInput
    const style = getComputedStyle(el)
    const fontSize = parseFloat(style.fontSize) || 14
    const lineHeight = parseFloat(style.lineHeight) || fontSize * 1.35
    const padY =
      (parseFloat(style.paddingTop) || 0) +
      (parseFloat(style.paddingBottom) || 0)
    const borderY =
      (parseFloat(style.borderTopWidth) || 0) +
      (parseFloat(style.borderBottomWidth) || 0)
    const minH = lineHeight + padY + borderY
    const maxH = lineHeight * 3 + padY + borderY

    // Collapse first so scrollHeight reflects the current value.
    el.style.height = `${minH}px`
    el.style.overflowY = 'hidden'
    const contentH = el.scrollHeight
    const next = Math.min(Math.max(contentH, minH), maxH)
    el.style.height = `${next}px`
    el.style.overflowY = contentH > maxH + 0.5 ? 'auto' : 'hidden'
  }

  /**
   * Pushes live metric values (read-only; buttons stay disabled for keypad hook).
   *
   * @param hasBasePoint - Whether relative metrics apply.
   * @param texts - Formatted strings for display.
   */
  setMetrics(hasBasePoint: boolean, texts: AcUiMobileSessionMetricTexts): void {
    if (!this.open) return
    const prevBase = this.hasBasePoint
    this.hasBasePoint = hasBasePoint
    this.frozenTexts = { ...texts }
    this.frozenHasBasePoint = hasBasePoint
    this.setMetricTexts(texts, hasBasePoint)
    this.refreshNumpadHint()
    if (hasBasePoint !== prevBase) {
      this.numpadRelCoords = hasBasePoint
      this.refreshNumpadModeUI()
    } else if (this.numpadOpen) {
      this.refreshNumpadPreview()
    }
    this.applyMetricVisibility()
  }

  /** Expands or collapses the panel into compact mode. */
  setCollapsed(collapsed: boolean): void {
    if (this.collapsed === collapsed) return
    this.collapsed = collapsed
    this.panel.classList.toggle('is-collapsed', collapsed)
    this.collapseBtn.innerHTML = collapsed ? expandIcon() : collapseIcon()
    this.refreshCollapseLabel()
    if (this.open) this.applyMetricVisibility()
  }

  /** Shows the accessory / title row (custom content slot + help + collapse). */
  prepareAccessory(): void {
    this.accessoryEl.hidden = false
    // Remounts can restore widgets after `show()` already ran placement against
    // an empty slot — re-sync so the prompt stays on the message row.
    if (this.open) this.applyMetricVisibility()
  }

  /** Clears custom accessory content; help / collapse stay while open. */
  clearAccessory(): void {
    this.accessoryContentEl.replaceChildren()
    if (this.open) this.applyMetricVisibility()
  }

  /**
   * Hides the panel without clearing accessory widgets.
   *
   * Draw-style (and other) session accessories outlive individual prompts —
   * `endMobilePrompt` / `beginMobilePrompt` pairs between picks must not wipe
   * them. Ownership stays with the accessory mount lifecycle
   * ({@link clearAccessory} via the session-accessory controller).
   */
  hide(): void {
    this.numpadOpenBeforeHide = this.numpadOpen
    this.open = false
    this.callbacks = null
    this.showStringInput = false
    this.allowNumericPad = false
    this.hasBasePoint = false
    this.setNumpadError('')
    this.resetNumpadInputs()
    this.setNumpadOpen(false)
    this.stringInput.value = ''
    this.stringInput.placeholder = ''
    this.stringInput.style.height = ''
    this.stringInput.style.overflowY = ''
    this.accessoryEl.hidden = true
    if (this.compactPromptRaf) {
      cancelAnimationFrame(this.compactPromptRaf)
      this.compactPromptRaf = 0
    }
    this.setCollapsed(false)
    this.layoutUnsub?.()
    this.layoutUnsub = undefined
    this.root.hidden = true
    this.root.setAttribute('aria-hidden', 'true')
    this.host.classList.remove(this.activeClass)
  }

  /** Re-applies metric / action aria labels from {@link labels}. */
  refreshLabels(): void {
    const t = this.labelsFn()
    this.metricButtons.length.querySelector(
      '.ml-mobile-cmd-metric-label'
    )!.textContent = t.length
    this.metricButtons.angle.querySelector(
      '.ml-mobile-cmd-metric-label'
    )!.textContent = t.angle
    this.metricButtons.dx.querySelector(
      '.ml-mobile-cmd-metric-label'
    )!.textContent = t.dx
    this.metricButtons.dy.querySelector(
      '.ml-mobile-cmd-metric-label'
    )!.textContent = t.dy
    this.metricButtons.x.querySelector(
      '.ml-mobile-cmd-metric-label'
    )!.textContent = t.x
    this.metricButtons.y.querySelector(
      '.ml-mobile-cmd-metric-label'
    )!.textContent = t.y
    this.confirmBtn.setAttribute('aria-label', t.confirm)
    this.cancelBtn.setAttribute('aria-label', t.cancel)
    this.helpBtn.setAttribute('aria-label', t.help)
    const numpadLabel = t.numpad ?? '123'
    this.numpadBtn.setAttribute('aria-label', numpadLabel)
    this.numpadBtn.title = numpadLabel
    this.numpadInput.placeholder =
      this.numpadPromptKind === 'angle'
        ? t.numpadAngleLabel ?? 'Angle (°)'
        : t.numpadPlaceholder ?? 'Length'
    this.numpadSendBtn.textContent = t.send ?? 'Apply'
    this.numpadModeTabs.dist.textContent =
      this.numpadPromptKind === 'angle'
        ? t.numpadModeAngle ?? 'Angle'
        : this.numpadPromptKind === 'scalar'
          ? t.numpadModeScalar ?? 'Value'
          : t.numpadModeDist ?? 'Distance'
    this.numpadModeTabs.polar.textContent = t.numpadModePolar ?? 'Len + Ang'
    this.numpadModeTabs.coords.textContent = t.numpadModeCoords ?? 'Coords X,Y'
    this.numpadPolarDistInput.placeholder = t.numpadDistLabel ?? 'Length'
    this.numpadPolarAngleInput.placeholder = t.numpadAngleLabel ?? 'Angle (°)'
    this.numpadXInput.placeholder = t.numpadXLabel ?? 'X'
    this.numpadYInput.placeholder = t.numpadYLabel ?? 'Y'
    this.numpadRelBtn.textContent = this.numpadRelCoords
      ? t.numpadRelative ?? 'Rel Δ'
      : t.numpadAbsolute ?? 'Abs 0,0'
    this.numpadSwapBtn.textContent = t.numpadSwapField ?? '⇄'
    this.renderDistPresetChips()
    this.refreshNumpadHint()
    this.refreshNumpadPreview()
    this.refreshCollapseLabel()
    this.helpPanel?.setLabels({ title: t.help, back: t.back })
  }

  /** Removes DOM. */
  dispose(): void {
    this.hide()
    if (this.compactPromptRaf) {
      cancelAnimationFrame(this.compactPromptRaf)
      this.compactPromptRaf = 0
    }
    this.compactPromptObserver?.disconnect()
    this.compactPromptObserver = undefined
    this.accessoryObserver?.disconnect()
    this.accessoryObserver = undefined
    this.helpPanel?.dispose()
    this.helpPanel = null
    this.root.remove()
  }

  /** True when custom session widgets are mounted in the accessory slot. */
  private hasAccessoryWidgets(): boolean {
    return this.accessoryContentEl.childElementCount > 0
  }

  /**
   * Places the command prompt vs session accessory on the title row.
   *
   * Expanded:
   * - No accessory widgets → title shows the prompt; chips stay on the message
   *   row (second row) when present.
   * - With accessory widgets → title always shows the accessory; the message
   *   row shows the prompt and keyword chips together.
   *
   * Compact mode keeps a single row:
   * `[accessory?] [prompt (remaining space)] [expand] [✓ ×]`.
   * Keyword chips never appear. The prompt uses leftover space only (ellipsis
   * on overflow) and is hidden when less than one third of the text fits.
   */
  private syncPromptPlacement(collapsed: boolean): void {
    const hasWidgets = this.hasAccessoryWidgets()
    const promptInTitle = !hasWidgets
    const hasChips = this.chipsEl.childElementCount > 0
    this.panel.classList.toggle('is-prompt-in-title', promptInTitle)
    this.helpBtn.hidden = collapsed

    this.accessoryEl.hidden = false
    this.accessoryEl.appendChild(this.titleActions)
    this.chipsEl.hidden = collapsed || !hasChips
    this.promptRow.classList.remove('is-in-title')

    if (collapsed) {
      // Compact: prompt sits after accessory content, before expand / actions.
      this.promptEl.hidden = false
      this.accessoryEl.insertBefore(this.promptEl, this.titleActions)
      this.promptRow.appendChild(this.chipsEl)
      if (this.promptRow.parentElement === this.accessoryEl) {
        this.panel.insertBefore(this.promptRow, this.absGroup)
      }
      this.promptRow.hidden = true
      this.accessoryEl.appendChild(this.compactActions)
      this.compactActions.append(this.cancelBtn, this.confirmBtn)
      this.scheduleCompactPromptVisibility()
      return
    }

    this.promptEl.hidden = false
    this.compactActions.replaceChildren()
    if (this.compactActions.parentElement === this.accessoryEl) {
      this.compactActions.remove()
    }
    this.panel.classList.remove('is-compact-prompt-hidden')

    // Message row always sits below the title bar as a panel child.
    if (this.promptRow.parentElement === this.accessoryEl) {
      this.panel.insertBefore(this.promptRow, this.absGroup)
    }

    if (promptInTitle) {
      // Title: prompt + help/collapse. Chips (if any) stay on the message row.
      this.accessoryEl.insertBefore(this.promptEl, this.titleActions)
      this.promptRow.appendChild(this.chipsEl)
      this.promptRow.hidden = !hasChips
    } else {
      // Title: accessory widgets + help/collapse. Message row: prompt + chips.
      this.promptRow.append(this.promptEl, this.chipsEl)
      this.promptRow.hidden = false
    }
  }

  /** Defers compact prompt show/hide until after flex layout settles. */
  private scheduleCompactPromptVisibility(): void {
    if (!this.collapsed || !this.open) return
    if (this.compactPromptRaf) cancelAnimationFrame(this.compactPromptRaf)
    this.compactPromptRaf = requestAnimationFrame(() => {
      this.compactPromptRaf = 0
      this.syncCompactPromptVisibility()
    })
  }

  /**
   * In compact mode the prompt only uses leftover width after accessory,
   * expand, and ✓/×. Hide it when that width is under one third of the full
   * message text width (partial text uses CSS ellipsis). When hidden, the
   * accessory stays left-aligned and expand / ✓/× stay right-aligned.
   *
   * Avoids temporarily unhiding the prompt to measure — that would thrash
   * layout and re-enter via {@link ResizeObserver} every frame.
   */
  private syncCompactPromptVisibility(): void {
    if (!this.collapsed || !this.open) {
      this.panel.classList.remove('is-compact-prompt-hidden')
      return
    }

    const text = this.promptEl.textContent?.trim() ?? ''
    if (!text) {
      this.applyCompactPromptHidden(true)
      return
    }

    const fullWidth = this.measurePromptTextWidth()
    if (fullWidth <= 0) {
      this.applyCompactPromptHidden(false)
      return
    }
    const available = this.measureCompactPromptAvailableWidth()
    this.applyCompactPromptHidden(available < fullWidth / 3)
  }

  /** Applies compact prompt visibility only when the decision changes. */
  private applyCompactPromptHidden(hide: boolean): void {
    if (
      this.promptEl.hidden === hide &&
      this.panel.classList.contains('is-compact-prompt-hidden') === hide
    ) {
      return
    }
    this.promptEl.hidden = hide
    this.panel.classList.toggle('is-compact-prompt-hidden', hide)
  }

  /**
   * Leftover width for the compact prompt. Uses the live flex slot when the
   * prompt is visible; otherwise infers space from the row minus siblings so
   * we never flash the prompt back on just to measure.
   */
  private measureCompactPromptAvailableWidth(): number {
    if (!this.promptEl.hidden) {
      return this.promptEl.clientWidth
    }
    const rowWidth = this.accessoryEl.clientWidth
    const rowStyle = getComputedStyle(this.accessoryEl)
    const gap = parseFloat(rowStyle.columnGap || rowStyle.gap || '0') || 0
    const siblings = Array.from(this.accessoryEl.children).filter(
      (el): el is HTMLElement => el !== this.promptEl && !(el as HTMLElement).hidden
    )
    let used = 0
    for (const el of siblings) {
      used += el.getBoundingClientRect().width
    }
    // Showing the prompt inserts one more flex item → one extra gap.
    return Math.max(0, rowWidth - used - gap * siblings.length)
  }

  /** Intrinsic single-line width of the current prompt text. */
  private measurePromptTextWidth(): number {
    const probe = document.createElement('span')
    const style = getComputedStyle(this.promptEl)
    probe.textContent = this.promptEl.textContent
    // Prefer longhand font props — `font` shorthand is empty in some engines.
    const font =
      style.font ||
      `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`.trim()
    probe.style.cssText = [
      'position:absolute',
      'visibility:hidden',
      'pointer-events:none',
      'white-space:nowrap',
      `font:${font}`,
      `letter-spacing:${style.letterSpacing}`,
      `text-transform:${style.textTransform}`
    ].join(';')
    document.body.appendChild(probe)
    const width = probe.getBoundingClientRect().width
    probe.remove()
    return width
  }

  private refreshCollapseLabel(): void {
    const t = this.labelsFn()
    this.collapseBtn.setAttribute(
      'aria-label',
      this.collapsed ? t.expand : t.collapse
    )
    this.collapseBtn.setAttribute('aria-expanded', String(!this.collapsed))
  }

  private makeMetricButton(
    id: keyof AcUiMobileSessionMetricTexts
  ): HTMLButtonElement {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'ml-mobile-cmd-metric'
    btn.dataset.metric = id
    btn.disabled = true
    const label = document.createElement('span')
    label.className = 'ml-mobile-cmd-metric-label'
    const value = document.createElement('span')
    value.className = 'ml-mobile-cmd-metric-value'
    value.textContent = '0'
    btn.append(label, value)
    btn.addEventListener('click', e => {
      e.preventDefault()
      e.stopPropagation()
      if (btn.disabled || !this.allowNumericPad) return
      if (id === 'length') {
        this.setNumpadMode('dist', this.numpadInput)
      } else if (id === 'angle') {
        const curAng = this.frozenTexts?.angle?.replace(/[^\d.-]/g, '') ?? ''
        const curDist = this.numpadInput.value.trim()
        if (curDist && !this.numpadPolarDistInput.value) {
          this.numpadPolarDistInput.value = curDist
        }
        if (!this.numpadPolarAngleInput.value && curAng) {
          this.numpadPolarAngleInput.value = curAng
        }
        this.setNumpadMode('polar', this.numpadPolarAngleInput)
      } else if (id === 'dx' || id === 'dy') {
        this.numpadRelCoords = true
        this.setNumpadMode(
          'coords',
          id === 'dx' ? this.numpadXInput : this.numpadYInput
        )
      } else {
        this.numpadRelCoords = false
        this.setNumpadMode(
          'coords',
          id === 'x' ? this.numpadXInput : this.numpadYInput
        )
      }
      this.setNumpadOpen(true)
    })
    this.sinkPointer(btn)
    return btn
  }

  private refreshNumpadHint(): void {
    if (!this.numpadHintEl) return
    const t = this.labelsFn()
    if (this.hasBasePoint && this.frozenTexts) {
      const tpl =
        t.numpadDirectionHint ?? 'Aimed {angle} · Type distance and Apply'
      this.numpadHintEl.textContent = tpl.replace(
        '{angle}',
        this.frozenTexts.angle
      )
    } else {
      this.numpadHintEl.textContent =
        t.numpadPointHint ??
        'Tap/drag on canvas to aim, then type distance or coords'
    }
  }

  private isSingleNumericPrompt(): boolean {
    return this.numpadPromptKind !== 'point'
  }

  private setNumpadOpen(open: boolean): void {
    const next = open && this.allowNumericPad && !this.showStringInput
    const wasOpen = this.numpadOpen
    this.numpadOpen = next
    this.numpadBtn.setAttribute('aria-expanded', String(next))
    this.numpadBtn.classList.toggle('is-active', next)
    if (next && !wasOpen) {
      if (this.isSingleNumericPrompt() && !this.hasBasePoint) {
        this.setNumpadMode('dist', this.numpadInput)
      } else if (!this.hasBasePoint && this.numpadMode === 'dist') {
        this.numpadRelCoords = false
        this.setNumpadMode('coords', this.numpadXInput)
      } else if (
        this.hasBasePoint &&
        this.numpadMode === 'coords' &&
        !this.numpadXInput.value &&
        !this.numpadYInput.value
      ) {
        this.setNumpadMode('dist', this.numpadInput)
      }
    }
    if (this.numpadSection) {
      this.numpadSection.hidden = this.collapsed || !next
    }
    this.refreshNumpadHint()
    this.refreshNumpadModeUI()
  }

  private resetNumpadInputs(preserveMode = false): void {
    this.numpadInput.value = ''
    this.numpadPolarDistInput.value = ''
    this.numpadPolarAngleInput.value = ''
    this.numpadXInput.value = ''
    this.numpadYInput.value = ''
    const preferSingle = this.hasBasePoint || this.isSingleNumericPrompt()
    if (!preserveMode) {
      this.numpadRelCoords = this.hasBasePoint
      this.numpadMode = preferSingle ? 'dist' : 'coords'
      this.activeFieldInput = preferSingle
        ? this.numpadInput
        : this.numpadXInput
      return
    }
    if (this.isSingleNumericPrompt() && !this.hasBasePoint) {
      this.numpadMode = 'dist'
      this.activeFieldInput = this.numpadInput
    }
    this.setNumpadMode(this.numpadMode)
  }

  private setNumpadMode(
    mode: 'dist' | 'polar' | 'coords',
    focusField?: HTMLInputElement
  ): void {
    const prevMode = this.numpadMode
    this.numpadMode = mode
    this.setNumpadError('')
    if (
      prevMode === 'dist' &&
      mode === 'polar' &&
      this.numpadInput.value.trim() &&
      !this.numpadPolarDistInput.value.trim()
    ) {
      this.numpadPolarDistInput.value = this.numpadInput.value
    } else if (
      prevMode === 'polar' &&
      mode === 'dist' &&
      this.numpadPolarDistInput.value.trim() &&
      !this.numpadInput.value.trim()
    ) {
      this.numpadInput.value = this.numpadPolarDistInput.value
    }
    if (focusField) {
      this.activeFieldInput = focusField
    } else if (mode === 'dist') {
      this.activeFieldInput = this.numpadInput
    } else if (mode === 'polar') {
      this.activeFieldInput = this.numpadPolarDistInput
    } else {
      this.activeFieldInput = this.numpadXInput
    }
    this.refreshNumpadModeUI()
  }

  private setActiveField(input: HTMLInputElement): void {
    this.activeFieldInput = input
    for (const el of [
      this.numpadInput,
      this.numpadPolarDistInput,
      this.numpadPolarAngleInput,
      this.numpadXInput,
      this.numpadYInput
    ]) {
      el.classList.toggle('is-focused-field', el === input)
    }
  }

  private swapActiveField(): void {
    if (this.numpadMode === 'polar') {
      this.setActiveField(
        this.activeFieldInput === this.numpadPolarDistInput
          ? this.numpadPolarAngleInput
          : this.numpadPolarDistInput
      )
    } else if (this.numpadMode === 'coords') {
      this.setActiveField(
        this.activeFieldInput === this.numpadXInput
          ? this.numpadYInput
          : this.numpadXInput
      )
    } else if (this.hasBasePoint) {
      this.setNumpadMode('polar', this.numpadPolarAngleInput)
    }
  }

  private refreshNumpadModeUI(): void {
    if (!this.numpadDistWrap) return
    const singleNumeric = this.isSingleNumericPrompt()
    const allowDist = this.hasBasePoint || singleNumeric
    this.numpadModeTabs.dist.hidden = !allowDist
    this.numpadModeTabs.polar.hidden = !this.hasBasePoint
    this.numpadModeTabs.coords.hidden = singleNumeric && !this.hasBasePoint
    if (!allowDist && this.numpadMode !== 'coords') {
      this.numpadMode = 'coords'
      this.activeFieldInput = this.numpadXInput
    } else if (singleNumeric && !this.hasBasePoint && this.numpadMode !== 'dist') {
      this.numpadMode = 'dist'
      this.activeFieldInput = this.numpadInput
    }
    for (const id of ['dist', 'polar', 'coords'] as const) {
      const btn = this.numpadModeTabs[id]
      const active = this.numpadMode === id
      btn.classList.toggle('is-active', active)
      btn.setAttribute('aria-pressed', String(active))
    }
    this.numpadDistWrap.hidden = this.numpadMode !== 'dist'
    this.numpadPolarWrap.hidden = this.numpadMode !== 'polar'
    this.numpadCoordsWrap.hidden = this.numpadMode !== 'coords'
    this.numpadDistPresetsRow.hidden = this.numpadMode !== 'dist'
    this.numpadPolarPresetsRow.hidden = this.numpadMode !== 'polar'
    this.numpadRelBtn.hidden = !this.hasBasePoint
    const t = this.labelsFn()
    this.numpadRelBtn.textContent = this.numpadRelCoords
      ? t.numpadRelative ?? 'Rel Δ'
      : t.numpadAbsolute ?? 'Abs 0,0'
    this.numpadRelBtn.classList.toggle('is-active', this.numpadRelCoords)
    this.numpadRelBtn.setAttribute('aria-pressed', String(this.numpadRelCoords))
    this.setActiveField(this.activeFieldInput ?? this.numpadInput)
    this.refreshNumpadPreview()
  }

  private resolveScalarValue(raw: string): string {
    const trimmed = raw.trim()
    if (!trimmed) return ''
    return evaluateSimpleArithmetic(trimmed) ?? trimmed
  }

  private composeNumpadSubmission(): string {
    if (this.numpadMode === 'dist') {
      return this.resolveScalarValue(this.numpadInput.value)
    }
    if (this.numpadMode === 'polar') {
      const d = this.resolveScalarValue(this.numpadPolarDistInput.value)
      const a = this.resolveScalarValue(this.numpadPolarAngleInput.value)
      if (!d && !a) return ''
      if (d && !a) return d
      const effectiveD = d || this.frozenTexts?.length?.trim() || ''
      if (!effectiveD) return ''
      return `@${effectiveD}<${a}`
    }
    const xRaw = this.resolveScalarValue(this.numpadXInput.value)
    const yRaw = this.resolveScalarValue(this.numpadYInput.value)
    if (!xRaw && !yRaw) return ''
    const x = xRaw || '0'
    const y = yRaw || '0'
    const prefix = this.numpadRelCoords && this.hasBasePoint ? '@' : ''
    return `${prefix}${x},${y}`
  }

  private refreshNumpadPreview(): void {
    if (!this.numpadPreviewEl) return
    const t = this.labelsFn()
    if (this.numpadMode === 'dist') {
      const raw = this.numpadInput.value.trim()
      if (!raw) {
        this.numpadPreviewEl.hidden = true
        return
      }
      const resolved = this.resolveScalarValue(raw)
      if (!this.hasBasePoint && this.isSingleNumericPrompt()) {
        this.numpadPreviewEl.textContent =
          resolved !== raw ? `${raw} = ${resolved}` : resolved
        this.numpadPreviewEl.hidden = false
        return
      }
      const angle = this.frozenTexts?.angle ?? '0°'
      const tpl = t.numpadDistPreview ?? 'Along {angle} · Length {dist}'
      this.numpadPreviewEl.textContent = tpl
        .replace('{angle}', angle)
        .replace('{dist}', resolved)
      this.numpadPreviewEl.hidden = false
      return
    }
    if (this.numpadMode === 'polar') {
      const d = this.resolveScalarValue(this.numpadPolarDistInput.value)
      const a = this.resolveScalarValue(this.numpadPolarAngleInput.value)
      if (!d && !a) {
        this.numpadPreviewEl.hidden = true
        return
      }
      const tpl = t.numpadPolarPreview ?? 'At {angle}° · Length {dist}'
      this.numpadPreviewEl.textContent = tpl
        .replace('{angle}', a || '?')
        .replace('{dist}', d || this.frozenTexts?.length || '?')
      this.numpadPreviewEl.hidden = false
      return
    }
    const composed = this.composeNumpadSubmission()
    if (!composed) {
      this.numpadPreviewEl.hidden = true
      return
    }
    const tpl = t.numpadCoordsPreview ?? 'Target: {coords}'
    this.numpadPreviewEl.textContent = tpl.replace('{coords}', composed)
    this.numpadPreviewEl.hidden = false
  }

  private recordRecentDistance(value: string): void {
    if (this.numpadPromptKind !== 'distance' && this.numpadPromptKind !== 'point') {
      return
    }
    if (!/^-?\d+(?:\.\d+)?$/.test(value)) return
    const next = [value, ...this.recentDistances.filter(v => v !== value)].slice(0, 3)
    this.recentDistances = next
    this.renderDistPresetChips()
  }

  private setNumpadError(message: string): void {
    if (!this.numpadErrorEl) return
    this.numpadErrorEl.textContent = message
    this.numpadErrorEl.hidden = !message
  }

  private submitNumpadValue(): void {
    const raw = this.composeNumpadSubmission()
    if (!raw) {
      if (!this.confirmBtn.disabled) {
        this.callbacks?.onConfirm()
      }
      return
    }
    const accepted = this.callbacks?.onSubmitInput?.(raw) ?? false
    if (accepted) {
      this.setNumpadError('')
      if (this.numpadMode === 'dist') {
        this.recordRecentDistance(raw)
      }
      this.resetNumpadInputs(true)
    } else {
      const t = this.labelsFn()
      this.setNumpadError(
        t.numpadInvalidInput ?? 'Invalid value — check number or enter > 0'
      )
    }
  }

  private appendNumpadToken(token: string): void {
    const target = this.activeFieldInput ?? this.numpadInput
    this.setNumpadError('')
    if (token === '.') {
      const segment = target.value.split(/[+\-*/<,]/).pop() ?? ''
      if (segment.includes('.')) {
        return
      }
    }
    if (token.startsWith('<')) {
      const current = target.value
      const idx = current.lastIndexOf('<')
      if (idx >= 0) {
        target.value = current.slice(0, idx) + token
      } else {
        target.value = current + token
      }
      this.refreshNumpadPreview()
      return
    }
    target.value += token
    this.refreshNumpadPreview()
  }

  private createNumpadSection(): {
    section: HTMLDivElement
    input: HTMLInputElement
    sendBtn: HTMLButtonElement
  } {
    const section = document.createElement('div')
    section.className = 'ml-mobile-cmd-numpad'
    section.hidden = true

    const modeTabsRow = document.createElement('div')
    modeTabsRow.className = 'ml-mobile-cmd-numpad-modes'
    for (const modeId of ['dist', 'polar', 'coords'] as const) {
      const tab = document.createElement('button')
      tab.type = 'button'
      tab.className = 'ml-mobile-cmd-numpad-mode'
      tab.dataset.numpadMode = modeId
      tab.addEventListener('click', e => {
        e.preventDefault()
        e.stopPropagation()
        this.setNumpadMode(modeId)
      })
      this.sinkPointer(tab)
      this.numpadModeTabs[modeId] = tab
      modeTabsRow.appendChild(tab)
    }

    const hintEl = document.createElement('div')
    hintEl.className = 'ml-mobile-cmd-numpad-hint'
    this.numpadHintEl = hintEl

    const makeFieldInput = (aria: string, fieldClass = ''): HTMLInputElement => {
      const el = document.createElement('input')
      el.type = 'text'
      el.readOnly = true
      el.inputMode = 'none'
      el.className = `ml-mobile-cmd-numpad-display ${fieldClass}`.trim()
      el.setAttribute('aria-label', aria)
      el.addEventListener('click', e => {
        e.preventDefault()
        e.stopPropagation()
        this.setActiveField(el)
      })
      this.sinkPointer(el)
      return el
    }

    const input = makeFieldInput('Numeric pad value')
    this.activeFieldInput = input

    const distWrap = document.createElement('div')
    distWrap.className = 'ml-mobile-cmd-numpad-fields'
    distWrap.appendChild(input)
    this.numpadDistWrap = distWrap

    const polarDist = makeFieldInput('Length value')
    const polarAng = makeFieldInput('Angle value')
    this.numpadPolarDistInput = polarDist
    this.numpadPolarAngleInput = polarAng
    const polarSep = document.createElement('span')
    polarSep.className = 'ml-mobile-cmd-numpad-sep'
    polarSep.textContent = '∠'
    const polarWrap = document.createElement('div')
    polarWrap.className = 'ml-mobile-cmd-numpad-fields is-dual'
    polarWrap.hidden = true
    polarWrap.append(polarDist, polarSep, polarAng)
    this.numpadPolarWrap = polarWrap

    const coordX = makeFieldInput('X coordinate')
    const coordY = makeFieldInput('Y coordinate')
    this.numpadXInput = coordX
    this.numpadYInput = coordY
    const relBtn = document.createElement('button')
    relBtn.type = 'button'
    relBtn.className = 'ml-mobile-cmd-numpad-fn is-rel'
    relBtn.textContent = 'Δ'
    relBtn.addEventListener('click', e => {
      e.preventDefault()
      e.stopPropagation()
      this.numpadRelCoords = !this.numpadRelCoords
      this.refreshNumpadModeUI()
    })
    this.sinkPointer(relBtn)
    this.numpadRelBtn = relBtn
    const coordSep = document.createElement('span')
    coordSep.className = 'ml-mobile-cmd-numpad-sep'
    coordSep.textContent = ','
    const coordsWrap = document.createElement('div')
    coordsWrap.className = 'ml-mobile-cmd-numpad-fields is-dual'
    coordsWrap.hidden = true
    coordsWrap.append(relBtn, coordX, coordSep, coordY)
    this.numpadCoordsWrap = coordsWrap

    const sendBtn = document.createElement('button')
    sendBtn.type = 'button'
    sendBtn.className = 'ml-mobile-cmd-numpad-send'
    sendBtn.textContent = 'Send'
    sendBtn.addEventListener('click', e => {
      e.preventDefault()
      e.stopPropagation()
      this.submitNumpadValue()
    })

    const bar = document.createElement('div')
    bar.className = 'ml-mobile-cmd-numpad-bar'
    bar.append(distWrap, polarWrap, coordsWrap, sendBtn)

    const previewEl = document.createElement('div')
    previewEl.className = 'ml-mobile-cmd-numpad-preview'
    previewEl.hidden = true
    this.numpadPreviewEl = previewEl

    const errorEl = document.createElement('div')
    errorEl.className = 'ml-mobile-cmd-numpad-error'
    errorEl.setAttribute('role', 'alert')
    errorEl.hidden = true
    this.numpadErrorEl = errorEl

    const distPresetsRow = document.createElement('div')
    distPresetsRow.className = 'ml-mobile-cmd-numpad-chips'
    this.numpadDistPresetsRow = distPresetsRow
    this.renderDistPresetChips()

    const polarPresetsRow = document.createElement('div')
    polarPresetsRow.className = 'ml-mobile-cmd-numpad-chips'
    polarPresetsRow.hidden = true
    for (const deg of [
      '0',
      '15',
      '30',
      '45',
      '60',
      '90',
      '120',
      '135',
      '180',
      '225',
      '270',
      '315'
    ]) {
      const chip = document.createElement('button')
      chip.type = 'button'
      chip.className = 'ml-mobile-cmd-numpad-chip'
      chip.textContent = `${deg}°`
      chip.addEventListener('click', e => {
        e.preventDefault()
        e.stopPropagation()
        this.numpadPolarAngleInput.value = deg
        this.setActiveField(this.numpadPolarDistInput)
        this.refreshNumpadPreview()
      })
      this.sinkPointer(chip)
      polarPresetsRow.appendChild(chip)
    }
    this.numpadPolarPresetsRow = polarPresetsRow

    const swapBtn = document.createElement('button')
    swapBtn.type = 'button'
    swapBtn.className = 'ml-mobile-cmd-numpad-key is-fn'
    swapBtn.textContent = '⇄'
    swapBtn.addEventListener('click', e => {
      e.preventDefault()
      e.stopPropagation()
      this.swapActiveField()
    })
    this.sinkPointer(swapBtn)
    this.numpadSwapBtn = swapBtn

    const grid = document.createElement('div')
    grid.className = 'ml-mobile-cmd-numpad-grid'
    const keys = [
      '±',
      '+',
      '/',
      'AC',
      '7',
      '8',
      '9',
      '⌫',
      '4',
      '5',
      '6',
      'C',
      '1',
      '2',
      '3',
      'SWAP',
      '0',
      '.',
      '-',
      '⏎'
    ]
    for (const key of keys) {
      if (key === 'SWAP') {
        grid.appendChild(swapBtn)
        continue
      }
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className =
        key === '⏎'
          ? 'ml-mobile-cmd-numpad-key is-enter'
          : key === '⌫' ||
              key === 'C' ||
              key === 'AC' ||
              key === '±' ||
              key === '+' ||
              key === '/'
            ? 'ml-mobile-cmd-numpad-key is-fn'
            : 'ml-mobile-cmd-numpad-key'
      btn.textContent = key
      btn.addEventListener('click', e => {
        e.preventDefault()
        e.stopPropagation()
        const target = this.activeFieldInput ?? this.numpadInput
        if (key === '⏎') {
          this.submitNumpadValue()
        } else if (key === '⌫') {
          this.setNumpadError('')
          target.value = target.value.slice(0, -1)
          this.refreshNumpadPreview()
        } else if (key === 'C') {
          this.setNumpadError('')
          target.value = ''
          this.refreshNumpadPreview()
        } else if (key === 'AC') {
          this.setNumpadError('')
          this.resetNumpadInputs(true)
          this.refreshNumpadPreview()
        } else if (key === '±') {
          this.setNumpadError('')
          target.value = target.value.startsWith('-')
            ? target.value.slice(1)
            : `-${target.value}`
          this.refreshNumpadPreview()
        } else {
          this.appendNumpadToken(key)
        }
      })
      this.sinkPointer(btn)
      grid.appendChild(btn)
    }

    this.sinkPointer(sendBtn)
    this.sinkPointer(section)
    section.append(
      modeTabsRow,
      hintEl,
      bar,
      errorEl,
      previewEl,
      distPresetsRow,
      polarPresetsRow,
      grid
    )
    return { section, input, sendBtn }
  }

  private setMetricTexts(
    texts: AcUiMobileSessionMetricTexts,
    hasBasePoint: boolean
  ): void {
    this.metricButtons.length.querySelector(
      '.ml-mobile-cmd-metric-value'
    )!.textContent = texts.length
    this.metricButtons.angle.querySelector(
      '.ml-mobile-cmd-metric-value'
    )!.textContent = texts.angle
    this.metricButtons.dx.querySelector(
      '.ml-mobile-cmd-metric-value'
    )!.textContent = texts.dx
    this.metricButtons.dy.querySelector(
      '.ml-mobile-cmd-metric-value'
    )!.textContent = texts.dy
    this.metricButtons.x.querySelector(
      '.ml-mobile-cmd-metric-value'
    )!.textContent = texts.x
    this.metricButtons.y.querySelector(
      '.ml-mobile-cmd-metric-value'
    )!.textContent = texts.y
    this.hasBasePoint = hasBasePoint
  }

  refreshPanelSide(): void {
    this.applyPanelSideClass()
  }

  private applyPanelSideClass(): void {
    const side = this.panelSideFn?.() ?? 'right'
    const isPhone = this.isPhoneLayout()
    this.panel.classList.toggle('is-side-right', !isPhone && side === 'right')
    this.panel.classList.toggle('is-side-left', !isPhone && side === 'left')
    if (this.sideBtn) {
      this.sideBtn.hidden = isPhone || !this.onCyclePanelSide
      this.sideBtn.textContent =
        side === 'right' ? '◨' : side === 'left' ? '◧' : '⬓'
    }
  }

  private applyMetricVisibility(): void {
    const stringMode = this.showStringInput
    const relative = !stringMode && this.showMetrics && this.hasBasePoint
    const absolute = !stringMode && this.showMetrics && !this.hasBasePoint
    const phone = this.isPhoneLayout()
    const collapsed = this.collapsed
    const showNumpadButton = !collapsed && !stringMode && this.allowNumericPad

    this.metricButtons.length.hidden = !relative
    this.metricButtons.angle.hidden = !relative
    this.metricButtons.dx.hidden = !relative
    this.metricButtons.dy.hidden = !relative
    this.metricButtons.x.hidden = !absolute
    this.metricButtons.y.hidden = !absolute

    const metricDisabled = !this.allowNumericPad
    for (const metricBtn of Object.values(this.metricButtons)) {
      metricBtn.disabled = metricDisabled
    }

    this.numpadBtn.hidden = !showNumpadButton
    this.numpadSection.hidden = !showNumpadButton || !this.numpadOpen
    this.refreshNumpadModeUI()

    this.panel.classList.toggle('is-relative', relative && !collapsed)
    this.panel.classList.toggle('is-absolute', absolute && !collapsed)
    this.panel.classList.toggle(
      'is-string-input',
      stringMode && !collapsed
    )
    this.panel.classList.toggle(
      'is-actions-only',
      !collapsed && !relative && !absolute && !stringMode
    )
    this.panel.classList.toggle('is-collapsed', collapsed)

    this.polarGroup.hidden = collapsed || !relative
    this.deltaGroup.hidden = collapsed || !relative
    this.absStack.hidden = !absolute
    this.absGroup.hidden = collapsed
      ? true
      : stringMode
        ? true
        : phone
          ? relative
          : !absolute
    this.stringGroup.hidden = collapsed || !stringMode
    this.chipsEl.hidden = collapsed || this.chipsEl.childElementCount === 0

    this.syncPromptPlacement(collapsed)

    if (collapsed) {
      // Actions already placed by syncPromptPlacement.
    } else if (stringMode) {
      if (phone) {
        this.stringActions.append(this.cancelBtn, this.confirmBtn)
      } else {
        this.sharedActions.append(this.cancelBtn, this.confirmBtn)
      }
    } else if (phone && relative) {
      this.polarActions.appendChild(this.cancelBtn)
      this.deltaActions.appendChild(this.confirmBtn)
    } else if (phone) {
      this.absActions.append(this.cancelBtn, this.confirmBtn)
    } else {
      this.sharedActions.append(this.cancelBtn, this.confirmBtn)
    }
  }

  private renderDistPresetChips(): void {
    if (!this.numpadDistPresetsRow) return
    const presets =
      this.numpadPromptKind === 'angle'
        ? ['90', '-90', '180', '45', '-45', '30']
        : this.numpadPromptKind === 'scalar'
          ? ['0.5', '2', '0.1', '10', '25.4', '0.03937']
          : Array.from(
              new Set([
                ...this.recentDistances,
                '1',
                '5',
                '10',
                '20',
                '50',
                '100',
                '200',
                '500',
                '1000'
              ])
            )
    this.numpadDistPresetsRow.replaceChildren()
    for (const preset of presets) {
      const chip = document.createElement('button')
      chip.type = 'button'
      chip.className = 'ml-mobile-cmd-numpad-chip'
      chip.textContent = preset
      let holdTimer: number | null = null
      let didLongPress = false
      const clearHold = () => {
        if (holdTimer !== null) {
          window.clearTimeout(holdTimer)
          holdTimer = null
        }
      }
      chip.addEventListener('pointerdown', () => {
        didLongPress = false
        clearHold()
        holdTimer = window.setTimeout(() => {
          holdTimer = null
          didLongPress = true
          this.numpadInput.value = preset
          this.setActiveField(this.numpadInput)
          this.refreshNumpadPreview()
          this.submitNumpadValue()
        }, 420)
      })
      chip.addEventListener('pointerup', clearHold)
      chip.addEventListener('pointercancel', clearHold)
      chip.addEventListener('pointerleave', clearHold)
      chip.addEventListener('click', e => {
        e.preventDefault()
        e.stopPropagation()
        clearHold()
        if (didLongPress) {
          didLongPress = false
          return
        }
        this.numpadInput.value = preset
        this.setActiveField(this.numpadInput)
        this.refreshNumpadPreview()
      })
      this.sinkPointer(chip)
      this.numpadDistPresetsRow.appendChild(chip)
    }
  }

  private renderChips(keywords: AcUiMobileSessionKeyword[]): void {
    this.chipsEl.replaceChildren()
    this.chipsEl.hidden = this.collapsed || keywords.length === 0
    for (const kw of keywords) {
      const chip = document.createElement('button')
      chip.type = 'button'
      chip.className = 'ml-mobile-cmd-chip'
      chip.textContent = kw.displayName
      chip.disabled = !kw.enabled
      chip.addEventListener('click', e => {
        e.preventDefault()
        e.stopPropagation()
        if (!kw.enabled) return
        this.callbacks?.onKeyword(kw.id)
      })
      this.sinkPointer(chip)
      this.chipsEl.appendChild(chip)
    }
  }

  private openHelpPanel(): void {
    if (!this.helpPanel) {
      const host =
        typeof this.helpHostOpt === 'function'
          ? this.helpHostOpt()
          : this.helpHostOpt
      this.helpPanel = new AcUiHelpPanel(host ? { host } : undefined)
    }
    const t = this.labelsFn()
    this.helpPanel.showDocs({
      url: this.helpDocsUrl(),
      labels: { title: t.help, back: t.back }
    })
  }

  private sinkPointer(el: HTMLElement): void {
    el.addEventListener('pointerdown', e => {
      e.stopPropagation()
    })
  }

  private static injectCss(): void {
    if (typeof document === 'undefined') return
    let style = document.getElementById(STYLE_ID) as HTMLStyleElement | null
    if (!style) {
      style = document.createElement('style')
      style.id = STYLE_ID
      document.head.appendChild(style)
    }
    style.textContent = MOBILE_CMD_CSS
  }
}
/** Strips a trailing colon from prompt text. */
function stripPromptColon(message: string): string {
  return message.trim().replace(/[：:]\s*$/, '')
}

function helpIcon(): string {
  return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 15.2a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4zm1.6-5.35c-.62.36-1 .9-1 1.55h-1.5c0-1.18.6-2.05 1.45-2.55.62-.36.95-.7.95-1.25 0-.7-.55-1.2-1.4-1.2-.9 0-1.45.5-1.55 1.3H8.9C9.1 7.95 10.35 7 12.1 7c1.85 0 3.15 1.05 3.15 2.55 0 .95-.5 1.7-1.65 2.3z"/></svg>'
}

function collapseIcon(): string {
  return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg>'
}

function expandIcon(): string {
  return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M7.41 15.41 12 10.83l4.59 4.58L18 14l-6-6-6 6z"/></svg>'
}

function cancelIcon(): string {
  return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7a1 1 0 0 0-1.41 1.42L10.59 12l-4.9 4.89a1 1 0 1 0 1.42 1.42L12 13.41l4.89 4.9a1 1 0 0 0 1.42-1.42L13.41 12l4.9-4.89a1 1 0 0 0-.01-1.4z"/></svg>'
}

function confirmIcon(): string {
  return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M9.55 18.2 3.8 12.45l1.4-1.4 4.35 4.36 9.25-9.26 1.4 1.41z"/></svg>'
}

/**
 * Evaluates simple numeric arithmetic expressions (`+`, `-`, `*`, `/`) without
 * `eval`, returning `null` if the string is not a valid expression.
 */
function evaluateSimpleArithmetic(expr: string): string | null {
  if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(expr)) return expr
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[+\-*/][+-]?(?:\d+\.?\d*|\.\d+))+$/.test(expr)) {
    return null
  }
  const tokens: string[] = []
  let i = 0
  while (i < expr.length) {
    const ch = expr[i]
    if (
      (ch === '+' || ch === '-' || ch === '*' || ch === '/') &&
      tokens.length > 0 &&
      !/^[+\-*/]$/.test(tokens[tokens.length - 1])
    ) {
      tokens.push(ch)
      i++
      continue
    }
    let num = ''
    if (ch === '+' || ch === '-') {
      num += ch
      i++
    }
    while (i < expr.length && /[\d.]/.test(expr[i])) {
      num += expr[i]
      i++
    }
    const parsed = Number(num)
    if (!Number.isFinite(parsed)) return null
    tokens.push(num)
  }
  if (tokens.length < 3) return null
  const mdStack: Array<number | string> = [Number(tokens[0])]
  for (let k = 1; k < tokens.length; k += 2) {
    const op = tokens[k]
    const rhs = Number(tokens[k + 1])
    if (!Number.isFinite(rhs)) return null
    if (op === '*') {
      mdStack[mdStack.length - 1] = Number(mdStack[mdStack.length - 1]) * rhs
    } else if (op === '/') {
      if (rhs === 0) return null
      mdStack[mdStack.length - 1] = Number(mdStack[mdStack.length - 1]) / rhs
    } else {
      mdStack.push(op, rhs)
    }
  }
  let acc = Number(mdStack[0])
  for (let k = 1; k < mdStack.length; k += 2) {
    const op = mdStack[k]
    const rhs = Number(mdStack[k + 1])
    acc = op === '+' ? acc + rhs : acc - rhs
  }
  if (!Number.isFinite(acc)) return null
  return String(Number(acc.toFixed(6)))
}

/** CSS for the shared mobile session panel. */
const MOBILE_CMD_CSS = `
  .ml-mobile-cmd {
    pointer-events: none;
  }
  .ml-mobile-cmd-panel {
    pointer-events: auto;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 40;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px));
    background: var(--ml-ui-bg, rgba(28, 30, 34, 0.96));
    color: var(--ml-ui-text, #e8eaed);
    border-top: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.12));
    box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.35);
    box-sizing: border-box;
  }
  .ml-mobile-cmd-panel.is-collapsed {
    height: calc(
      var(--ml-mobile-cmd-collapsed-height, 56px) + env(safe-area-inset-bottom, 0px)
    );
    min-height: calc(
      var(--ml-mobile-cmd-collapsed-height, 56px) + env(safe-area-inset-bottom, 0px)
    );
    padding: 0 12px env(safe-area-inset-bottom, 0px);
    gap: 0;
    justify-content: center;
  }
  .ml-mobile-cmd-panel.is-collapsed .ml-mobile-cmd-accessory {
    padding-bottom: 0;
    border-bottom: 0;
    flex: 1;
    min-width: 0;
    flex-wrap: nowrap;
  }
  /* Accessory keeps intrinsic width; prompt may not steal space from it. */
  .ml-mobile-cmd-panel.is-collapsed .ml-mobile-cmd-accessory-content {
    flex: 0 0 auto;
    min-width: 0;
  }
  .ml-mobile-cmd-prompt-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .ml-mobile-cmd-prompt-row[hidden] {
    display: none;
  }
  .ml-mobile-cmd-prompt-row:not([hidden]) {
    box-sizing: border-box;
    min-height: 32px;
    padding-top: 4px;
    padding-bottom: 4px;
    border-bottom: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.12));
  }
  .ml-mobile-cmd-prompt {
    flex: 1 1 10em;
    min-width: min(100%, 8em);
    box-sizing: border-box;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: var(--ml-ui-text, #e8eaed);
    font-size: 12px;
    font-weight: 500;
    line-height: 1.4;
    white-space: normal;
    overflow-wrap: anywhere;
    word-break: break-word;
  }
  .ml-mobile-cmd-accessory > .ml-mobile-cmd-prompt {
    flex: 1 1 auto;
    min-width: 0;
  }
  /* Compact: fill leftover space only; ellipsis when truncated. */
  .ml-mobile-cmd-panel.is-collapsed .ml-mobile-cmd-prompt {
    flex: 1 1 0;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    overflow-wrap: normal;
    word-break: normal;
  }
  .ml-mobile-cmd-panel.is-collapsed .ml-mobile-cmd-prompt[hidden] {
    display: none;
  }
  .ml-mobile-cmd-panel.is-collapsed .ml-mobile-cmd-chips {
    display: none !important;
  }
  .ml-mobile-cmd-actions-compact {
    display: none;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 8px;
    flex: 0 0 auto;
    margin-left: 8px;
    padding-left: 0;
    border-left: 0;
  }
  .ml-mobile-cmd-panel.is-collapsed .ml-mobile-cmd-actions-compact {
    display: flex;
  }
  .ml-mobile-cmd-panel.is-collapsed .ml-mobile-cmd-help[hidden] {
    display: none;
  }
  .ml-mobile-cmd-panel.is-collapsed .ml-mobile-cmd-title-actions {
    margin-left: 0;
    flex: 0 0 auto;
  }
  /* No prompt: accessory left, expand + ✓/× right. */
  .ml-mobile-cmd-panel.is-collapsed.is-compact-prompt-hidden .ml-mobile-cmd-title-actions {
    margin-left: auto;
  }
  .ml-mobile-cmd-group {
    display: flex;
    align-items: stretch;
    gap: 8px;
    min-width: 0;
  }
  .ml-mobile-cmd-group[hidden] {
    display: none;
  }
  .ml-mobile-cmd-string-input {
    flex: 1;
    min-width: 0;
    box-sizing: border-box;
    margin: 0;
    padding: 8px 10px;
    border: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.16));
    border-radius: 8px;
    background: var(--ml-ui-bg-elevated, rgba(255, 255, 255, 0.06));
    color: var(--ml-ui-text, #e8eaed);
    font: inherit;
    font-size: 14px;
    line-height: 1.35;
    outline: none;
    resize: none;
    overflow-y: hidden;
    white-space: pre-wrap;
    word-break: break-word;
    /* 1-line floor; JS grows up to 3 lines via syncStringInputHeight. */
    height: calc(1.35em + 16px + 2px);
  }
  .ml-mobile-cmd-string-input:focus {
    border-color: var(--ml-ui-accent, #08e8de);
  }
  .ml-mobile-cmd-string-input::placeholder {
    color: var(--ml-ui-muted, #9aa0a6);
  }
  .ml-mobile-cmd-panel.is-relative .ml-mobile-cmd-group-polar {
    border-bottom: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.12));
    padding-bottom: 0;
  }
  .ml-mobile-cmd-group:not(.ml-mobile-cmd-group-string):not(
      :has(.ml-mobile-cmd-metric-stack:not([hidden]))
    ) {
    justify-content: flex-end;
  }
  .ml-mobile-cmd-group-string {
    align-items: stretch;
  }
  .ml-mobile-cmd-group-string .ml-mobile-cmd-actions {
    align-self: stretch;
    align-items: center;
    border-left: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.12));
    padding-left: 12px;
  }
  .ml-mobile-cmd-metric-stack {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
  }
  .ml-mobile-cmd-metric-stack[hidden] {
    display: none;
  }
  .ml-mobile-cmd-actions {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 10px;
    flex: 0 0 auto;
    align-self: stretch;
    padding-left: 12px;
    border-left: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.12));
  }
  .ml-mobile-cmd-group:not(.ml-mobile-cmd-group-string):not(
      :has(.ml-mobile-cmd-metric-stack:not([hidden]))
    )
    .ml-mobile-cmd-actions {
    border-left: 0;
    padding-left: 0;
  }
  .ml-mobile-cmd-metric {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 2px 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    min-height: 28px;
    min-width: 0;
    width: 100%;
  }
  .ml-mobile-cmd-metric:not(:disabled) {
    cursor: pointer;
    padding: 3px 7px;
    border-radius: 7px;
    border: 1px solid rgba(56, 189, 248, 0.28);
    background: rgba(56, 189, 248, 0.08);
  }
  .ml-mobile-cmd-metric[hidden] {
    display: none;
  }
  .ml-mobile-cmd-metric-label {
    flex: 0 0 auto;
    color: var(--ml-ui-muted, #9aa0a6);
    font-size: 12px;
  }
  .ml-mobile-cmd-metric-value {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: right;
    font-variant-numeric: tabular-nums;
    font-size: 13px;
  }
  .ml-mobile-cmd-accessory {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    min-height: 32px;
  }
  .ml-mobile-cmd-accessory:not([hidden]) {
    padding-bottom: 8px;
    border-bottom: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.12));
  }
  .ml-mobile-cmd-accessory[hidden] {
    display: none;
  }
  .ml-mobile-cmd-accessory-content {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .ml-mobile-cmd-accessory-content:empty {
    display: none;
  }
  .ml-mobile-cmd-title-actions {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    gap: 0;
    margin-left: auto;
  }
  .ml-mobile-cmd-numpad-toggle {
    box-sizing: border-box;
    flex: 0 0 auto;
    height: 28px;
    padding: 0 9px;
    border-radius: 14px;
    border: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.16));
    background: var(--ml-ui-bg-elevated, rgba(255, 255, 255, 0.06));
    color: var(--ml-ui-text, #e8eaed);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .ml-mobile-cmd-numpad-toggle[hidden] {
    display: none;
  }
  .ml-mobile-cmd-numpad-toggle.is-active {
    border-color: var(--ml-ui-accent, #08e8de);
    color: var(--ml-ui-accent, #08e8de);
    background: rgba(8, 232, 222, 0.12);
  }
  .ml-mobile-cmd-numpad {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 8px;
    border-top: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.12));
  }
  .ml-mobile-cmd-numpad[hidden] {
    display: none;
  }
  .ml-mobile-cmd-numpad-modes {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 4px;
    padding: 3px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.1));
  }
  .ml-mobile-cmd-numpad-mode {
    height: 28px;
    padding: 0 6px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: var(--ml-ui-muted, #9aa0a6);
    font: inherit;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }
  .ml-mobile-cmd-numpad-mode[hidden] {
    display: none;
  }
  .ml-mobile-cmd-numpad-mode.is-active {
    background: var(--ml-ui-accent, #1a8cff);
    color: #fff;
  }
  .ml-mobile-cmd-numpad-bar {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .ml-mobile-cmd-numpad-fields {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .ml-mobile-cmd-numpad-fields[hidden] {
    display: none;
  }
  .ml-mobile-cmd-numpad-sep {
    flex: 0 0 auto;
    color: var(--ml-ui-muted, #9aa0a6);
    font-size: 13px;
    font-weight: 700;
  }
  .ml-mobile-cmd-numpad-preview {
    font-size: 11.5px;
    font-weight: 600;
    color: #6ee7b7;
    background: rgba(16, 185, 129, 0.12);
    border: 1px solid rgba(52, 211, 153, 0.3);
    border-radius: 7px;
    padding: 3px 8px;
  }
  .ml-mobile-cmd-numpad-preview[hidden] {
    display: none;
  }
  .ml-mobile-cmd-numpad-error {
    font-size: 11.5px;
    font-weight: 600;
    color: #fca5a5;
    background: rgba(239, 68, 68, 0.14);
    border: 1px solid rgba(248, 113, 113, 0.42);
    border-radius: 7px;
    padding: 4px 8px;
  }
  .ml-mobile-cmd-numpad-error[hidden] {
    display: none;
  }
  .ml-mobile-cmd-numpad-hint {
    font-size: 11px;
    line-height: 1.3;
    color: var(--ml-ui-accent, #08e8de);
    padding: 0 2px;
  }
  .ml-mobile-cmd-numpad-display {
    flex: 1;
    min-width: 0;
    height: 36px;
    padding: 0 10px;
    border-radius: 8px;
    border: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.16));
    background: var(--ml-ui-bg-elevated, rgba(255, 255, 255, 0.06));
    color: var(--ml-ui-text, #e8eaed);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 14px;
    font-weight: 600;
  }
  .ml-mobile-cmd-numpad-display.is-focused-field {
    border-color: var(--ml-ui-accent, #38bdf8);
    box-shadow: inset 0 0 0 1px rgba(56, 189, 248, 0.35);
    background: rgba(56, 189, 248, 0.08);
  }
  .ml-mobile-cmd-numpad-fn,
  .ml-mobile-cmd-numpad-send {
    height: 36px;
    padding: 0 10px;
    border-radius: 8px;
    border: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.16));
    background: var(--ml-ui-bg-elevated, rgba(255, 255, 255, 0.08));
    color: var(--ml-ui-text, #e8eaed);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .ml-mobile-cmd-numpad-fn.is-rel {
    flex: 0 0 auto;
    padding: 0 8px;
    font-size: 11.5px;
  }
  .ml-mobile-cmd-numpad-fn.is-rel.is-active {
    background: rgba(56, 189, 248, 0.2);
    border-color: rgba(56, 189, 248, 0.6);
    color: #7dd3fc;
  }
  .ml-mobile-cmd-numpad-fn[hidden] {
    display: none;
  }
  .ml-mobile-cmd-numpad-send {
    flex: 0 0 auto;
    background: var(--ml-ui-accent, #1a8cff);
    border-color: transparent;
    color: #fff;
    padding: 0 16px;
  }
  .ml-mobile-cmd-numpad-chips {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
  }
  .ml-mobile-cmd-numpad-chips[hidden] {
    display: none;
  }
  .ml-mobile-cmd-numpad-chip {
    height: 28px;
    padding: 0 10px;
    border-radius: 14px;
    border: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.16));
    background: rgba(255, 255, 255, 0.04);
    color: var(--ml-ui-accent, #08e8de);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .ml-mobile-cmd-numpad-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
  }
  .ml-mobile-cmd-numpad-key {
    height: 38px;
    border-radius: 8px;
    border: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.12));
    background: var(--ml-ui-bg-elevated, rgba(255, 255, 255, 0.06));
    color: var(--ml-ui-text, #e8eaed);
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
  }
  .ml-mobile-cmd-numpad-key.is-fn {
    background: rgba(148, 163, 184, 0.14);
    font-size: 13px;
  }
  .ml-mobile-cmd-numpad-key:active {
    background: rgba(8, 232, 222, 0.18);
  }
  .ml-mobile-cmd-numpad-key.is-enter {
    background: var(--ml-ui-accent, #1a8cff);
    border-color: transparent;
    color: #fff;
  }
  .ml-mobile-cmd-help,
  .ml-mobile-cmd-collapse {
    box-sizing: border-box;
    flex: 0 0 auto;
    margin: 0;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    color: var(--ml-ui-muted, #9aa0a6);
    cursor: pointer;
    line-height: 0;
  }
  .ml-mobile-cmd-help:hover,
  .ml-mobile-cmd-help:focus-visible,
  .ml-mobile-cmd-collapse:hover,
  .ml-mobile-cmd-collapse:focus-visible {
    color: var(--ml-ui-accent, #08e8de);
  }
  .ml-mobile-cmd-help svg,
  .ml-mobile-cmd-collapse svg {
    display: block;
    width: 18px;
    height: 18px;
  }
  .ml-mobile-cmd-chips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    flex: 0 1 auto;
    min-width: 0;
  }
  .ml-mobile-cmd-chips:not([hidden]) {
    padding: 0;
    border: 0;
  }
  .ml-mobile-cmd-chips[hidden] {
    display: none;
  }
  .ml-mobile-cmd-chip {
    min-height: 32px;
    padding: 4px 10px;
    border-radius: 16px;
    border: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.16));
    background: var(--ml-ui-bg-elevated, rgba(255, 255, 255, 0.06));
    color: var(--ml-ui-accent, #08e8de);
    font-size: 13px;
  }
  .ml-mobile-cmd-chip:disabled {
    opacity: 0.45;
  }
  .ml-mobile-cmd-cancel,
  .ml-mobile-cmd-confirm {
    box-sizing: border-box;
    flex: 0 0 36px;
    align-self: center;
    margin: 0;
    width: 36px;
    height: 36px;
    padding: 0;
    border-radius: 50%;
    border: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 0;
    cursor: pointer;
    color: #fff;
  }
  .ml-mobile-cmd-cancel svg,
  .ml-mobile-cmd-confirm svg {
    display: block;
    width: 18px;
    height: 18px;
  }
  .ml-mobile-cmd-cancel {
    background: #5c6370;
  }
  .ml-mobile-cmd-confirm {
    background: var(--ml-ui-accent, #1a8cff);
  }
  .ml-mobile-cmd-confirm:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .ml-mobile-cmd-actions-shared {
    display: none;
  }
  .ml-mobile-cmd-panel.is-collapsed .ml-mobile-cmd-actions-shared {
    display: none !important;
  }
  @media (min-width: ${ML_UI_SESSION_PANEL_WIDTH}px) {
    .ml-mobile-cmd-metric-stack {
      flex-direction: row;
      align-items: center;
      gap: 16px;
    }
    .ml-mobile-cmd-metric {
      flex: 1;
    }
  }
  @media (min-width: ${ML_UI_MOBILE_MAX_WIDTH + 1}px) {
    .ml-mobile-cmd-panel {
      left: 50%;
      right: auto;
      width: ${ML_UI_SESSION_PANEL_WIDTH}px;
      max-width: ${ML_UI_SESSION_PANEL_MAX_WIDTH};
      transform: translateX(-50%);
      border-radius: 12px 12px 0 0;
      border: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.12));
      border-bottom: 0;
    }
    .ml-mobile-cmd-panel.is-collapsed {
      width: ${ML_UI_SESSION_PANEL_WIDTH}px;
      max-width: ${ML_UI_SESSION_PANEL_MAX_WIDTH};
    }
    .ml-mobile-cmd-group .ml-mobile-cmd-actions {
      display: none;
    }
    .ml-mobile-cmd-actions-shared {
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: center;
    }
    .ml-mobile-cmd-panel.is-absolute .ml-mobile-cmd-group-abs {
      align-items: center;
    }
    .ml-mobile-cmd-panel.is-absolute .ml-mobile-cmd-actions-shared {
      align-self: center;
    }
    .ml-mobile-cmd-panel.is-relative:not([hidden]),
    .ml-mobile-cmd-panel.is-absolute:not([hidden]) {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: stretch;
      row-gap: 0;
      column-gap: 8px;
    }
    .ml-mobile-cmd-panel.is-relative {
      grid-template-areas:
        'accessory accessory'
        'prompt prompt'
        'polar shared'
        'delta shared'
        'numpad numpad';
    }
    .ml-mobile-cmd-panel.is-absolute {
      grid-template-areas:
        'accessory accessory'
        'prompt prompt'
        'abs shared'
        'numpad numpad';
    }
    .ml-mobile-cmd-panel.is-string-input {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: stretch;
      row-gap: 0;
      column-gap: 8px;
      grid-template-areas:
        'accessory accessory'
        'prompt prompt'
        'string shared';
    }
    .ml-mobile-cmd-group-polar { grid-area: polar; }
    .ml-mobile-cmd-group-delta { grid-area: delta; }
    .ml-mobile-cmd-group-abs { grid-area: abs; }
    .ml-mobile-cmd-group-string { grid-area: string; }
    .ml-mobile-cmd-actions-shared { grid-area: shared; }
    .ml-mobile-cmd-accessory { grid-area: accessory; }
    .ml-mobile-cmd-prompt-row { grid-area: prompt; }
    .ml-mobile-cmd-numpad { grid-area: numpad; }
    .ml-mobile-cmd-panel.is-string-input .ml-mobile-cmd-group-string {
      align-items: stretch;
    }
    .ml-mobile-cmd-panel.is-string-input .ml-mobile-cmd-actions-shared {
      align-self: stretch;
      align-items: center;
    }
    .ml-mobile-cmd-panel.is-relative .ml-mobile-cmd-group-polar {
      padding-bottom: 6px;
    }
    .ml-mobile-cmd-panel.is-relative .ml-mobile-cmd-group-delta {
      padding-top: 6px;
    }
    .ml-mobile-cmd-panel.is-actions-only {
      display: flex;
      flex-direction: column;
    }
    .ml-mobile-cmd-panel.is-actions-only .ml-mobile-cmd-actions-shared {
      border-left: 0;
      padding-left: 0;
      justify-content: flex-end;
      align-self: flex-end;
    }
    .ml-mobile-cmd-panel.is-collapsed {
      display: flex !important;
      flex-direction: row;
      align-items: center;
      transform: translateX(-50%);
    }
    .ml-mobile-cmd-panel.is-side-right,
    .ml-mobile-cmd-panel.is-side-left {
      top: auto;
      bottom: 68px;
      width: min(312px, calc(100vw - 24px));
      max-width: calc(100vw - 24px);
      max-height: calc(100vh - 144px);
      overflow-y: auto;
      transform: none;
      border-radius: 14px;
      border: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.14));
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42);
    }
    .ml-mobile-cmd-panel.is-side-right {
      left: auto;
      right: 12px;
    }
    .ml-mobile-cmd-panel.is-side-left {
      left: max(12px, var(--ml-tablet-left-dock-offset, 12px));
      max-width: calc(
        100vw - max(12px, var(--ml-tablet-left-dock-offset, 12px)) - 12px
      );
      right: auto;
    }
    .ml-mobile-cmd-panel.is-side-right.is-collapsed,
    .ml-mobile-cmd-panel.is-side-left.is-collapsed {
      transform: none;
      width: min(312px, calc(100vw - 24px));
    }
    .ml-mobile-cmd-panel.is-side-right .ml-mobile-cmd-metric-stack,
    .ml-mobile-cmd-panel.is-side-left .ml-mobile-cmd-metric-stack {
      flex-direction: row;
      gap: 8px;
    }
  }
  .ml-mobile-cmd-side-toggle {
    box-sizing: border-box;
    flex: 0 0 auto;
    margin: 0;
    width: 30px;
    height: 30px;
    padding: 0;
    border: 1px solid var(--ml-ui-border, rgba(255, 255, 255, 0.16));
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.05);
    color: var(--ml-ui-text, #e8eaed);
    font-size: 13px;
    cursor: pointer;
  }
  .ml-mobile-cmd-side-toggle[hidden] {
    display: none;
  }
`
