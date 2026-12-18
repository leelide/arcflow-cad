import {
  acapCanRefEditBlock,
  AcApDocManager,
  acapResolveEditableBlockName
} from '@mlightcad/cad-simple-viewer'
import {
  AcDbAttribute,
  AcDbBlockReference,
  type AcDbDatabase,
  type AcDbEntity,
  type AcDbObjectId
} from '@mlightcad/data-model'

export type MlBlockQuickActionKind = 'attedit' | 'refedit' | 'bedit' | 'explode'

export interface MlBlockQuickActions {
  targetObjectId: AcDbObjectId
  hasAttributes: boolean
  canRefEdit: boolean
  editableBlockName?: string
  canExplode: boolean
}

export interface MlBlockActionCommandLookup {
  lookupGlobalCmd(cmdName: string): unknown
}

function resolveOwningBlockReference(
  db: AcDbDatabase,
  entity: AcDbEntity
): AcDbBlockReference | undefined {
  if (entity instanceof AcDbBlockReference) {
    return entity
  }
  if (
    (entity instanceof AcDbAttribute ||
      entity.type === 'Attrib' ||
      entity.type === 'Attribute') &&
    entity.ownerId
  ) {
    const owner = db.tables.blockTable.getEntityById(entity.ownerId)
    if (owner instanceof AcDbBlockReference) {
      return owner
    }
  }
  return undefined
}

/**
 * Resolves quick block-editing actions for a selected INSERT or ATTRIB.
 */
export function mlResolveBlockQuickActions(
  db: AcDbDatabase,
  entity: AcDbEntity,
  commandLookup: MlBlockActionCommandLookup = AcApDocManager.instance
): MlBlockQuickActions | undefined {
  const blockRef = resolveOwningBlockReference(db, entity)
  if (!blockRef) return undefined

  const hasAttributes =
    blockRef.attributeIterator().count > 0 &&
    Boolean(commandLookup.lookupGlobalCmd('attedit'))
  const drawableName =
    blockRef.drawableBlockTableRecord?.name?.trim() ||
    blockRef.blockName?.trim()
  const canRefEdit = Boolean(
    drawableName &&
    acapCanRefEditBlock(db, drawableName).ok &&
    commandLookup.lookupGlobalCmd('refedit')
  )
  const rawEditableName = acapResolveEditableBlockName(db, blockRef)
  const canRunBEdit = Boolean(
    commandLookup.lookupGlobalCmd('bedit') ||
    commandLookup.lookupGlobalCmd('-bedit')
  )
  const editableBlockName = canRunBEdit ? rawEditableName : undefined
  const canExplode =
    blockRef.isExplodable && Boolean(commandLookup.lookupGlobalCmd('explode'))

  if (!hasAttributes && !canRefEdit && !editableBlockName && !canExplode) {
    return undefined
  }

  return {
    targetObjectId: blockRef.objectId,
    hasAttributes,
    canRefEdit,
    editableBlockName,
    canExplode
  }
}
