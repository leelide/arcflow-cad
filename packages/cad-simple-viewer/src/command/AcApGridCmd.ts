import type { AcApContext } from '../app/AcApContext.js'
import { AcEdCommand } from '../editor/command/AcEdCommand.js'
import { AcEdPromptKeywordOptions } from '../editor/input/prompt/AcEdPromptKeywordOptions.js'
import { AcEdPromptStatus } from '../editor/input/prompt/AcEdPromptStatus.js'
import { AcEdOpenMode } from '../editor/view/AcEdOpenMode.js'
import { AcApI18n } from '../i18n/AcApI18n.js'
import {
  acapParseGridUnitValue,
  acapReadGridConfig,
  acapSetGridEnabled,
  acapSetGridSpacing
} from '../view/AcApGridSysVars.js'

/**
 * Controls drawing grid visibility, spacing, or opens grid settings.
 */
export class AcApGridCmd extends AcEdCommand {
  constructor() {
    super()
    this.mode = AcEdOpenMode.Review
    this.recordsUndoStack = false
  }

  async execute(context: AcApContext) {
    const db = context.doc?.database
    const editor = context.view?.editor
    if (!editor) return

    const cfg = acapReadGridConfig()
    const spacingText = `${cfg.spacingX}${cfg.spacingY !== cfg.spacingX ? `x${cfg.spacingY}` : ''}`
    const stateText = cfg.enabled
      ? AcApI18n.t('main.optionsDlg.on')
      : AcApI18n.t('main.optionsDlg.off')
    const opt = new AcEdPromptKeywordOptions(
      AcApI18n.t('main.commandLine.gridPrompt')
        .replace('{state}', stateText)
        .replace('{spacing}', spacingText)
    )
    opt.allowArbitraryInput = true
    opt.keywords.add('ON', 'ON', 'ON')
    opt.keywords.add('OFF', 'OFF', 'OFF')
    opt.keywords.add('Settings', 'Settings', 'S')

    const res = await editor.getKeywords(opt)
    if (res.status !== AcEdPromptStatus.OK) return

    const raw = (res.stringResult ?? '').trim()
    const upper = raw.toUpperCase()
    if (upper === 'ON') {
      acapSetGridEnabled(true, db)
      return
    }
    if (upper === 'OFF') {
      acapSetGridEnabled(false, db)
      return
    }
    if (upper === 'SETTINGS' || upper === 'S') {
      const host = context.view?.container ?? document.body
      const { AcUiOptionsDialog } = await import('../ui/AcUiOptionsDialog.js')
      await AcUiOptionsDialog.open(host, db, 'grid')
      return
    }
    const parsed = acapParseGridUnitValue(raw)
    if (parsed) {
      acapSetGridSpacing(parsed.x, parsed.y, db)
      acapSetGridEnabled(true, db)
    }
  }
}
