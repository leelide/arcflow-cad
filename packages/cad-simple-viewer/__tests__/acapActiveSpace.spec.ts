import { AcDbBlockTableRecord, AcDbDatabase } from '@mlightcad/data-model'

import {
  acapActiveSpace,
  acapSetModelSpaceViewportActive
} from '../src/command/block/acapActiveSpace'

describe('acapActiveSpace with MSPACE viewport activation', () => {
  afterEach(() => {
    acapSetModelSpaceViewportActive(null, false)
  })

  it('routes new entities to modelSpace while MSPACE viewport is active on a paper layout', () => {
    const modelSpace = Object.create(
      AcDbBlockTableRecord.prototype
    ) as AcDbBlockTableRecord
    const paperSpace = Object.create(
      AcDbBlockTableRecord.prototype
    ) as AcDbBlockTableRecord

    const db = {
      currentSpaceId: 'paper-btr',
      getObjectById: (id: string) =>
        id === 'paper-btr' ? paperSpace : modelSpace,
      tables: {
        blockTable: {
          modelSpace
        }
      }
    } as unknown as AcDbDatabase

    expect(acapActiveSpace(db)).toBe(paperSpace)

    acapSetModelSpaceViewportActive(db, true)
    expect(acapActiveSpace(db)).toBe(modelSpace)

    acapSetModelSpaceViewportActive(db, false)
    expect(acapActiveSpace(db)).toBe(paperSpace)
  })
})
