import { AcDbMText, AcGePoint3d } from '@mlightcad/data-model'

import { AcApContext, AcApDocManager } from '../../app/index.js'
import {
  AcEdCommand,
  AcEdMTextEditor,
  AcEdOpenMode,
  AcEdPromptPointOptions,
  AcEdPromptStatus
} from '../../editor/index.js'
import { AcApI18n } from '../../i18n/index.js'
import { AcTrView2d } from '../../view/index.js'
import { acapActiveSpace } from '../block/acapActiveSpace.js'

/**
 * Command to create one mtext entity.
 */
export class AcApMTextCmd extends AcEdCommand {
  private readonly mtextEditor = new AcEdMTextEditor()

  constructor() {
    super()
    this.mode = AcEdOpenMode.Write
  }

  async execute(context: AcApContext) {
    const editor = AcApDocManager.instance.editor
    const firstPrompt = new AcEdPromptPointOptions(
      AcApI18n.t('main.inputManager.firstCorner')
    )
    const firstResult = await editor.getPoint(firstPrompt)
    if (firstResult.status !== AcEdPromptStatus.OK || !firstResult.value) return
    const firstPt = firstResult.value

    const secondPrompt = new AcEdPromptPointOptions(
      AcApI18n.t('main.inputManager.secondCorner')
    )
    secondPrompt.allowNone = true
    secondPrompt.useBasePoint = true
    secondPrompt.useDashedLine = true
    secondPrompt.basePoint = new AcGePoint3d(firstPt)
    const secondResult = await editor.getPoint(secondPrompt)
    if (secondResult.status === AcEdPromptStatus.Cancel) return

    const view = context.view as AcTrView2d
    const defaultWidth = this.pixelsToWorldX(view, 260)
    let width = defaultWidth
    let location = { x: firstPt.x, y: firstPt.y, z: 0 }
    if (secondResult.status === AcEdPromptStatus.OK && secondResult.value) {
      const dx = Math.abs(secondResult.value.x - firstPt.x)
      width = dx > 1e-4 ? dx : defaultWidth
      location = {
        x: Math.min(firstPt.x, secondResult.value.x),
        y: Math.max(firstPt.y, secondResult.value.y),
        z: 0
      }
    }

    const textHeight = this.pixelsToWorldY(view, 24)
    const availableFonts =
      (await AcApDocManager.instance.getAvaiableFonts()) ?? []
    const toolbarFontFamilies = Array.from(
      new Set(
        availableFonts
          .flatMap(fontInfo => fontInfo.name)
          .map(fontName => fontName.trim())
          .filter(fontName => fontName.length > 0)
      )
    )
    const result = await this.mtextEditor.open({
      view,
      location,
      width,
      textHeight,
      toolbarFontFamilies
    })
    if (!result) return

    const contents = result.contents.trim()
    if (!contents) return

    const mtext = new AcDbMText()
    mtext.location = result.location
    mtext.contents = result.contents
    mtext.width = result.width
    mtext.height = result.height
    mtext.lineSpacingFactor = result.lineSpacingFactor
    mtext.attachmentPoint = result.attachmentPoint

    acapActiveSpace(context.doc.database).appendEntity(mtext)
  }

  private pixelsToWorldX(view: AcTrView2d, pixels: number) {
    const p0 = view.screenToWorld({ x: 0, y: 0 })
    const p1 = view.screenToWorld({ x: pixels, y: 0 })
    return Math.max(Math.abs(p1.x - p0.x), 1e-4)
  }

  private pixelsToWorldY(view: AcTrView2d, pixels: number) {
    const p0 = view.screenToWorld({ x: 0, y: 0 })
    const p1 = view.screenToWorld({ x: 0, y: pixels })
    return Math.max(Math.abs(p1.y - p0.y), 1e-4)
  }
}
