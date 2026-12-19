import {
  AcDbDatabase,
  acdbHostApplicationServices,
  AcDbViewport,
  AcGeBox3d,
  AcGePoint3d
} from '@mlightcad/data-model'

import { AcApContext, AcApDocManager } from '../app/index.js'
import {
  AcEdCommand,
  AcEdOpenMode,
  AcEdPromptPointOptions,
  AcEdPromptStatus
} from '../editor/index.js'
import { acapActiveSpace } from './block/acapActiveSpace.js'

function computeModelSpaceFraming(
  db: AcDbDatabase,
  aspectRatio: number
): { center: AcGePoint3d; viewHeight: number } {
  const modelSpace = db.tables.blockTable.modelSpace
  const box = new AcGeBox3d()
  let hasEntity = false
  if (modelSpace) {
    for (const entity of modelSpace.newIterator()) {
      const ext = entity.geometricExtents
      if (ext && !ext.isEmpty()) {
        box.union(ext)
        hasEntity = true
      }
    }
  }
  if (!hasEntity || box.isEmpty()) {
    return { center: new AcGePoint3d(0, 0, 0), viewHeight: 100 }
  }
  const center = box.center
  const viewHeight = Math.max(
    box.size.y * 1.15,
    box.size.x * aspectRatio * 1.15,
    10
  )
  return { center: new AcGePoint3d(center.x, center.y, 0), viewHeight }
}

/**
 * Creates a default Paper Space viewport in the given layout BTR framing the
 * Model Space extents, matching AutoCAD's new-layout viewport setup.
 */
export function acapCreateDefaultLayoutViewport(
  db: AcDbDatabase,
  paperBtrId: string
): AcDbViewport | null {
  const paperBtr = db.tables.blockTable.getIdAt(paperBtrId)
  if (!paperBtr) return null

  const { center, viewHeight } = computeModelSpaceFraming(db, 170 / 240)
  const vp = new AcDbViewport()
  vp.centerPoint = new AcGePoint3d(148.5, 105, 0)
  vp.width = 240
  vp.height = 170
  vp.number = 2
  vp.viewCenter = center
  vp.viewHeight = viewHeight
  paperBtr.appendEntity(vp)
  return vp
}

/**
 * MVIEW command: creates a rectangular Paper Space viewport in the active layout.
 */
export class AcApMViewCmd extends AcEdCommand {
  constructor() {
    super()
    this.mode = AcEdOpenMode.Write
  }

  async execute(context: AcApContext) {
    const db = context.doc.database
    const layoutMgr = acdbHostApplicationServices().layoutManager
    const activeLayout = layoutMgr.getActiveLayout(db)
    if (!activeLayout || activeLayout.layoutName.toLowerCase() === 'model') {
      this.showMessage(
        'MVIEW can only be used in a Paper Space layout.',
        'warning'
      )
      return
    }

    const editor = AcApDocManager.instance.editor
    const firstPrompt = new AcEdPromptPointOptions(
      'Specify corner of viewport'
    )
    const firstRes = await editor.getPoint(firstPrompt)
    if (firstRes.status !== AcEdPromptStatus.OK || !firstRes.value) return
    const p1 = firstRes.value

    const secondPrompt = new AcEdPromptPointOptions('Specify opposite corner')
    secondPrompt.useBasePoint = true
    secondPrompt.basePoint = new AcGePoint3d(p1)
    secondPrompt.disableTracking = true
    const secondRes = await editor.getPoint(secondPrompt)
    if (secondRes.status !== AcEdPromptStatus.OK || !secondRes.value) return
    const p2 = secondRes.value

    const width = Math.abs(p2.x - p1.x)
    const height = Math.abs(p2.y - p1.y)
    if (width < 1e-3 || height < 1e-3) return

    const { center, viewHeight } = computeModelSpaceFraming(db, height / width)
    const vp = new AcDbViewport()
    vp.centerPoint = new AcGePoint3d((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, 0)
    vp.width = width
    vp.height = height
    vp.number = 2
    vp.viewCenter = center
    vp.viewHeight = viewHeight
    acapActiveSpace(db).appendEntity(vp)
  }
}
