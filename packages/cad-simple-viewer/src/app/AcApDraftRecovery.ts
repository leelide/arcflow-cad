const DRAFT_DB_NAME = 'mlightcad.drafts.cad-viewer'
const DRAFT_STORE_NAME = 'drafts'
const LATEST_DRAFT_KEY = 'latest'

/** Maximum DXF draft payload size persisted automatically in IndexedDB (16 MB). */
export const ACAP_MAX_AUTO_DRAFT_LENGTH = 16 * 1024 * 1024

/**
 * Persisted local DXF draft snapshot used to recover unsaved edits after an
 * accidental back gesture, reload, or browser tab termination on tablets.
 */
export interface AcApDraftRecord {
  id: string
  fileName: string
  dxfContent: string | Uint8Array
  savedAt: number
}

/**
 * Normalizes a drawing title or filename into a valid `.dxf` draft name.
 */
export function acapNormalizeDraftFileName(fileName?: string): string {
  const trimmed = fileName?.trim() || 'drawing'
  const base = trimmed.replace(/\.[^.]+$/, '') || 'drawing'
  return `${base}.dxf`
}

function runDraftTransaction<T>(
  mode: IDBTransactionMode,
  execute: (store: IDBObjectStore) => IDBRequest<T> | void
): Promise<T | undefined> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(undefined)
  }
  return new Promise(resolve => {
    try {
      const openReq = indexedDB.open(DRAFT_DB_NAME, 1)
      openReq.onupgradeneeded = () => {
        if (!openReq.result.objectStoreNames.contains(DRAFT_STORE_NAME)) {
          openReq.result.createObjectStore(DRAFT_STORE_NAME)
        }
      }
      openReq.onerror = () => resolve(undefined)
      openReq.onsuccess = () => {
        const db = openReq.result
        try {
          const tx = db.transaction(DRAFT_STORE_NAME, mode)
          const store = tx.objectStore(DRAFT_STORE_NAME)
          const req = execute(store)
          let result: T | undefined
          if (req) {
            req.onsuccess = () => {
              result = req.result
            }
          }
          tx.oncomplete = () => {
            db.close()
            resolve(result)
          }
          tx.onerror = () => {
            db.close()
            resolve(undefined)
          }
          tx.onabort = () => {
            db.close()
            resolve(undefined)
          }
        } catch {
          db.close()
          resolve(undefined)
        }
      }
    } catch {
      resolve(undefined)
    }
  })
}

/**
 * Saves an automatic local DXF draft snapshot in IndexedDB when within the
 * safe size threshold.
 *
 * @returns `true` if persisted; `false` if skipped or IndexedDB is unavailable.
 */
export async function acapSaveDraft(draft: {
  fileName?: string
  dxfContent: string | Uint8Array
  savedAt?: number
}): Promise<boolean> {
  const payloadLength =
    typeof draft.dxfContent === 'string'
      ? draft.dxfContent.length
      : draft.dxfContent.byteLength
  if (!payloadLength || payloadLength > ACAP_MAX_AUTO_DRAFT_LENGTH) {
    return false
  }
  const record: AcApDraftRecord = {
    id: LATEST_DRAFT_KEY,
    fileName: acapNormalizeDraftFileName(draft.fileName),
    dxfContent: draft.dxfContent,
    savedAt: draft.savedAt ?? Date.now()
  }
  await runDraftTransaction('readwrite', store =>
    store.put(record, LATEST_DRAFT_KEY)
  )
  return true
}

/**
 * Loads the latest persisted local DXF draft from IndexedDB, or `null` when
 * no valid draft exists.
 */
export async function acapLoadLatestDraft(): Promise<AcApDraftRecord | null> {
  const raw = await runDraftTransaction<unknown>('readonly', store =>
    store.get(LATEST_DRAFT_KEY)
  )
  if (!raw || typeof raw !== 'object') return null
  const record = raw as Partial<AcApDraftRecord>
  const isValidContent =
    typeof record.dxfContent === 'string'
      ? record.dxfContent.length > 0
      : record.dxfContent instanceof Uint8Array &&
        record.dxfContent.byteLength > 0
  if (
    typeof record.fileName !== 'string' ||
    !isValidContent ||
    typeof record.savedAt !== 'number'
  ) {
    return null
  }
  return {
    id: LATEST_DRAFT_KEY,
    fileName: record.fileName,
    dxfContent: record.dxfContent as string | Uint8Array,
    savedAt: record.savedAt
  }
}

/**
 * Removes any stored auto-save DXF draft from IndexedDB.
 */
export async function acapClearDraft(): Promise<void> {
  await runDraftTransaction('readwrite', store =>
    store.delete(LATEST_DRAFT_KEY)
  )
}
