import {
  AcDbDatabase,
  AcDbSystemVariables,
  type AcDbSysVarEventArgs,
  AcDbSysVarManager
} from '@mlightcad/data-model'

import { acedSetLiveSysVar } from '../src/editor/input/AcEdLiveSysVar'

describe('acedSetLiveSysVar', () => {
  it('updates and dispatches sysVarChanged normally when not recording', () => {
    const db = new AcDbDatabase()
    const events: AcDbSysVarEventArgs[] = []
    const listener = (args: AcDbSysVarEventArgs) => events.push(args)
    AcDbSysVarManager.instance().events.sysVarChanged.addEventListener(listener)
    try {
      acedSetLiveSysVar(AcDbSystemVariables.ORTHOMODE, 1, db)
      expect(db.orthomode).toBe(1)
      expect(events.some(e => e.name === 'orthomode' && e.newVal === 1)).toBe(
        true
      )
    } finally {
      AcDbSysVarManager.instance().events.sysVarChanged.removeEventListener(
        listener
      )
    }
  })

  it('dispatches sysVarChanged immediately even while a transaction is recording', () => {
    const db = new AcDbDatabase()
    const events: AcDbSysVarEventArgs[] = []
    const listener = (args: AcDbSysVarEventArgs) => events.push(args)
    AcDbSysVarManager.instance().events.sysVarChanged.addEventListener(listener)
    db.transactionManager.startTransaction()
    try {
      expect(db.transactionManager.isRecording()).toBe(true)
      acedSetLiveSysVar(AcDbSystemVariables.ORTHOMODE, 1, db)
      expect(db.orthomode).toBe(1)
      const orthoEvents = events.filter(e => e.name === 'orthomode')
      expect(orthoEvents).toHaveLength(1)
      expect(orthoEvents[0]).toMatchObject({
        database: db,
        name: 'orthomode',
        oldVal: 0,
        newVal: 1
      })

      // Calling with identical value must not re-dispatch
      acedSetLiveSysVar(AcDbSystemVariables.ORTHOMODE, 1, db)
      expect(events.filter(e => e.name === 'orthomode')).toHaveLength(1)
    } finally {
      db.transactionManager.abortTransaction()
      AcDbSysVarManager.instance().events.sysVarChanged.removeEventListener(
        listener
      )
    }
  })
})
