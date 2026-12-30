import { AcApContext } from '../app/index.js'
import { AcEdCommand, AcEdOpenMode, eventBus } from '../editor/index.js'
import { AcApI18n } from '../i18n/index.js'

/**
 * MSPACE — enters Model Space inside a Paper Space viewport so drawing,
 * dimensioning, panning, and zooming operate on the model shown in that viewport.
 */
export class AcApMspaceCmd extends AcEdCommand {
  constructor() {
    super()
    this.mode = AcEdOpenMode.Read
  }

  async execute(context: AcApContext) {
    const view = context.view
    if (view.isModelSpaceViewportActive) {
      return
    }
    if (!view.hasPaperViewports) {
      const msg = AcApI18n.t('main.message.noActiveLayoutViewport')
      this.showMessage(msg, 'warning')
      eventBus.emit('message', { message: msg, type: 'warning' })
      return
    }
    if (view.enterViewport()) {
      const msg = AcApI18n.t('main.message.enteredViewportModelSpace')
      this.showMessage(msg, 'info')
    }
  }
}

/**
 * PSPACE — exits an active Paper Space viewport back to Paper Space.
 */
export class AcApPspaceCmd extends AcEdCommand {
  constructor() {
    super()
    this.mode = AcEdOpenMode.Read
  }

  async execute(context: AcApContext) {
    const view = context.view
    if (!view.isModelSpaceViewportActive) {
      return
    }
    if (view.exitViewport()) {
      const msg = AcApI18n.t('main.message.exitedToPaperSpace')
      this.showMessage(msg, 'info')
    }
  }
}
