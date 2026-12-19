import {
  acapClearDraft,
  AcApDocManager,
  acapSaveDraft,
  AcApSettingManager,
  eventBus
} from '@mlightcad/cad-simple-viewer'
import { computed, type ComputedRef, ref, type Ref } from 'vue'

import { useDocument } from './useDocument'

export interface UseDocumentDirtyStateReturn {
  /** Whether the active drawing has edits that have not been exported/saved yet. */
  hasUnsavedChanges: ComputedRef<boolean>
  /** Timestamp (ms) of the last IndexedDB auto-draft save, or `null` if none. */
  lastDraftSavedAt: Ref<number | null>
  /** Immediately writes a local DXF draft snapshot to IndexedDB when dirty. */
  flushDraftBackup: () => Promise<boolean>
  /** Clears any persisted local DXF draft snapshot in IndexedDB. */
  clearDraftBackup: () => Promise<void>
  /** Marks the active drawing clean (e.g., after an explicit save). */
  markDocumentSaved: () => void
}

const DEFAULT_AUTOSAVE_DEBOUNCE_MS = 2500
const SLOW_AUTOSAVE_DEBOUNCE_MS = 10_000
const SLOW_SERIALIZE_THRESHOLD_MS = 250

const mutationVersion = ref(0)
const savedMutationVersion = ref(0)
const lastDraftSavedAt = ref<number | null>(null)
const hasUnsavedChanges = computed(
  () => mutationVersion.value !== savedMutationVersion.value
)

let boundManager: AcApDocManager | null = null
let retryTimer: ReturnType<typeof setInterval> | undefined
let retryCount = 0
let autoSaveTimer: ReturnType<typeof setTimeout> | undefined
let autoSaveDebounceMs = DEFAULT_AUTOSAVE_DEBOUNCE_MS
let docListenersAttached = false

const clearAutoSaveTimer = () => {
  if (autoSaveTimer != null) {
    clearTimeout(autoSaveTimer)
    autoSaveTimer = undefined
  }
}

async function flushDraftBackup(): Promise<boolean> {
  clearAutoSaveTimer()
  if (!hasUnsavedChanges.value) return false

  let manager: AcApDocManager | undefined
  try {
    manager = AcApDocManager.instance
  } catch {
    return false
  }
  const doc = manager?.curDocument
  if (!doc?.database) return false

  try {
    const start = performance.now()
    const dxfContent = doc.database.dxfOut(undefined, 6)
    const elapsed = performance.now() - start
    autoSaveDebounceMs =
      elapsed > SLOW_SERIALIZE_THRESHOLD_MS
        ? SLOW_AUTOSAVE_DEBOUNCE_MS
        : DEFAULT_AUTOSAVE_DEBOUNCE_MS
    const saved = await acapSaveDraft({
      fileName: doc.fileName || doc.docTitle,
      dxfContent
    })
    if (saved) {
      lastDraftSavedAt.value = Date.now()
    }
    return saved
  } catch {
    return false
  }
}

async function clearDraftBackup(): Promise<void> {
  clearAutoSaveTimer()
  await acapClearDraft()
  lastDraftSavedAt.value = null
}

function markDocumentSaved() {
  clearAutoSaveTimer()
  savedMutationVersion.value = mutationVersion.value
  autoSaveDebounceMs = DEFAULT_AUTOSAVE_DEBOUNCE_MS
  lastDraftSavedAt.value = null
  void acapClearDraft()
}

function scheduleAutoSaveDraft() {
  clearAutoSaveTimer()
  if (!hasUnsavedChanges.value) return
  if (!AcApSettingManager.instance.tabletAutoDraftEnabled) return
  autoSaveTimer = setTimeout(() => {
    autoSaveTimer = undefined
    void flushDraftBackup()
  }, autoSaveDebounceMs)
}

function onDrawingEdited() {
  const { isDocumentOpening } = useDocument()
  if (isDocumentOpening.value) return
  mutationVersion.value++
  scheduleAutoSaveDraft()
}

function onDocumentActivated() {
  clearAutoSaveTimer()
  mutationVersion.value = 0
  savedMutationVersion.value = 0
  autoSaveDebounceMs = DEFAULT_AUTOSAVE_DEBOUNCE_MS
}

function onVisibilityOrPageHide() {
  if (
    typeof document !== 'undefined' &&
    document.visibilityState === 'hidden' &&
    hasUnsavedChanges.value
  ) {
    void flushDraftBackup()
  }
}

function onPageHide() {
  if (hasUnsavedChanges.value) {
    void flushDraftBackup()
  }
}

function stopRetry() {
  if (retryTimer != null) {
    clearInterval(retryTimer)
    retryTimer = undefined
    retryCount = 0
  }
}

function tryBind(): boolean {
  let manager: AcApDocManager
  try {
    manager = AcApDocManager.instance
  } catch {
    return false
  }

  if (!docListenersAttached) {
    eventBus.on('session-db-edit-committed', onDrawingEdited)
    eventBus.on('undo-stack-changed', onDrawingEdited)
    eventBus.on('document-saved', markDocumentSaved)
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibilityOrPageHide)
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', onPageHide)
    }
    docListenersAttached = true
  }

  if (boundManager !== manager) {
    boundManager?.events.documentActivated.removeEventListener(
      onDocumentActivated
    )
    boundManager = manager
    manager.events.documentActivated.addEventListener(onDocumentActivated)
  }

  stopRetry()
  return true
}

function ensureBound() {
  if (tryBind() || retryTimer != null) return
  retryTimer = setInterval(() => {
    retryCount++
    if (tryBind() || retryCount >= 100) {
      stopRetry()
    }
  }, 50)
}

/**
 * Tracks whether the active CAD drawing has unsaved modifications and
 * automatically backs up recoverable DXF drafts in IndexedDB.
 */
export function useDocumentDirtyState(): UseDocumentDirtyStateReturn {
  ensureBound()
  return {
    hasUnsavedChanges,
    lastDraftSavedAt,
    flushDraftBackup,
    clearDraftBackup,
    markDocumentSaved
  }
}
