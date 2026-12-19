import {
  AcDbDatabase,
  acdbHostApplicationServices,
  AcDbSysVarManager,
  type AcDbSysVarType
} from '@mlightcad/data-model'

/**
 * Sets an AutoCAD system variable and notifies {@link AcDbSysVarManager}
 * listeners immediately even while a command transaction is recording.
 *
 * `@mlightcad/data-model` records sysvar edits during active command
 * transactions without dispatching `sysVarChanged` (nor replaying it on
 * commit). Transparent drafting-aid toggles (such as ORTHO, POLAR, GRID,
 * DYNMODE, and LWDISPLAY) toggled mid-command must broadcast immediately so
 * toolbars, status indicators, and live snap/rubber-band previews update.
 */
export function acedSetLiveSysVar(
  name: string,
  value: AcDbSysVarType,
  database?: AcDbDatabase
): void {
  const db = database ?? acdbHostApplicationServices().workingDatabase
  if (!db) return

  const manager = AcDbSysVarManager.instance()
  const oldVal = manager.getVar(name, db)
  const recording = Boolean(db.transactionManager?.isRecording?.())
  manager.setVar(name, value, db)

  if (!recording) return

  const newVal = manager.getVar(name, db)
  if (newVal !== undefined && newVal !== oldVal) {
    manager.events.sysVarChanged.dispatch({
      database: db,
      name: name.toLowerCase(),
      newVal,
      oldVal
    })
  }
}
