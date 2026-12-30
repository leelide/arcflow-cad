<template>
  <div
    class="ml-tablet-workspace"
    :class="{ 'has-top-dock': features.tabletDockPosition === 'top' }"
  >
    <!-- Floating top capsule bar -->
    <div class="ml-tablet-topbar">
      <div class="ml-tablet-capsule ml-tablet-capsule-left">
        <button
          type="button"
          class="ml-tablet-btn ml-tablet-btn-primary"
          data-testid="tablet-home-btn"
          @click="returnToHome"
        >
          <svg
            class="ml-tablet-svg"
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5 10v10h14V10" />
          </svg>
          <span>{{ t('main.tablet.home') }}</span>
        </button>
        <div class="ml-tablet-doc" :title="displayName">
          <span class="ml-tablet-doc-name">{{ displayName }}</span>
          <span
            v-if="hasUnsavedChanges"
            class="ml-tablet-dirty-dot"
            aria-hidden="true"
          />
        </div>
        <button
          v-if="currentLayerName"
          type="button"
          class="ml-tablet-layer-pill"
          :title="t('main.tablet.currentLayer', { name: currentLayerName })"
          @click="run('layer')"
        >
          <span
            class="ml-tablet-layer-swatch"
            :style="{ background: currentLayerColor }"
          />
          <span class="ml-tablet-layer-name">{{ currentLayerName }}</span>
        </button>
      </div>

      <div class="ml-tablet-capsule ml-tablet-capsule-right">
        <button
          type="button"
          class="ml-tablet-icon-btn"
          :disabled="!canUndo"
          :title="t('main.tablet.undo')"
          :aria-label="t('main.tablet.undo')"
          @click="run('undo')"
        >
          <svg
            viewBox="0 0 24 24"
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
          </svg>
        </button>
        <button
          type="button"
          class="ml-tablet-icon-btn"
          :disabled="!canRedo"
          :title="t('main.tablet.redo')"
          :aria-label="t('main.tablet.redo')"
          @click="run('redo')"
        >
          <svg
            viewBox="0 0 24 24"
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m15 14 5-5-5-5" />
            <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
          </svg>
        </button>
        <span class="ml-tablet-divider" aria-hidden="true" />
        <button
          type="button"
          class="ml-tablet-icon-btn ml-tablet-mono"
          :class="{ 'is-on': features.tabletFallbackCommandLine }"
          :title="t('main.tablet.backupCliTooltip')"
          :aria-label="t('main.tablet.backupCli')"
          :aria-pressed="features.tabletFallbackCommandLine"
          @click="toggleCli"
        >
          <svg
            viewBox="0 0 24 24"
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m5 7 5 5-5 5" />
            <path d="M12 19h7" />
          </svg>
        </button>
        <button
          type="button"
          class="ml-tablet-icon-btn"
          data-testid="tablet-open-settings"
          :title="t('main.tablet.openSettings')"
          :aria-label="t('main.tablet.openSettings')"
          @click="openToolsDrawer('settings')"
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" />
            <path
              d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
            />
          </svg>
        </button>
        <button
          v-if="!exportDisabled"
          type="button"
          class="ml-tablet-icon-btn ml-tablet-save"
          :title="t('main.tablet.actions.saveDxf')"
          :aria-label="t('main.tablet.save')"
          @click="run('cdxf')"
        >
          {{ t('main.tablet.save') }}
          <span
            v-if="hasUnsavedChanges"
            class="ml-tablet-dirty-dot is-inline"
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          class="ml-tablet-btn ml-tablet-mode-btn"
          data-testid="tablet-switch-desktop"
          @click="setUiMode('desktop')"
        >
          {{ t('main.tablet.desktopMode') }}
        </button>
      </div>
    </div>

    <!-- Compact bottom-left layout switcher (popover instead of long tab strip) -->
    <div v-if="showLayoutSwitcher" class="ml-tablet-layout-switcher">
      <div
        v-if="layoutMenuOpen"
        class="ml-tablet-layout-backdrop"
        @pointerdown.stop.prevent="layoutMenuOpen = false"
      />
      <div v-if="layoutMenuOpen" class="ml-tablet-layout-popover" role="menu">
        <button
          v-for="layout in layouts"
          :key="layout.blockTableRecordId"
          type="button"
          role="menuitem"
          class="ml-tablet-layout-option"
          :class="{ 'is-active': layout.isActive }"
          @click="activateLayout(layout.blockTableRecordId)"
        >
          <span class="ml-tablet-layout-option-name">{{
            formatLayoutName(layout.name)
          }}</span>
          <span v-if="layout.isActive" class="ml-tablet-layout-dot" />
        </button>
        <div class="ml-tablet-layout-divider" />
        <button
          type="button"
          role="menuitem"
          class="ml-tablet-layout-option"
          data-testid="tablet-layout-new"
          @click="createNewLayout"
        >
          <span class="ml-tablet-layout-option-name"
            >+ {{ t('main.tablet.newLayout') }}</span
          >
        </button>
        <button
          v-if="!isModelLayoutActive"
          type="button"
          role="menuitem"
          class="ml-tablet-layout-option"
          data-testid="tablet-layout-mview"
          @click="createLayoutViewport"
        >
          <span class="ml-tablet-layout-option-name">{{
            t('main.tablet.createViewport')
          }}</span>
        </button>
        <button
          v-if="!isModelLayoutActive"
          type="button"
          role="menuitem"
          class="ml-tablet-layout-option"
          data-testid="tablet-layout-rename"
          @click="renameActiveLayout"
        >
          <span class="ml-tablet-layout-option-name">{{
            t('main.tablet.renameLayout')
          }}</span>
        </button>
        <button
          v-if="!isModelLayoutActive && layouts.length > 1"
          type="button"
          role="menuitem"
          class="ml-tablet-layout-option is-danger"
          data-testid="tablet-layout-delete"
          @click="deleteActiveLayout"
        >
          <span class="ml-tablet-layout-option-name">{{
            t('main.tablet.deleteLayout')
          }}</span>
        </button>
      </div>
      <button
        type="button"
        class="ml-tablet-layout-trigger"
        data-testid="tablet-layout-trigger"
        :aria-expanded="layoutMenuOpen"
        @click="layoutMenuOpen = !layoutMenuOpen"
      >
        <span class="ml-tablet-layout-trigger-name">{{
          formatLayoutName(activeLayoutName)
        }}</span>
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m6 15 6-6 6 6" />
        </svg>
      </button>
      <button
        v-if="!isModelLayoutActive && (hasPaperViewports || isViewportModelActive)"
        type="button"
        class="ml-tablet-viewport-toggle"
        :class="{ 'is-active': isViewportModelActive }"
        data-testid="tablet-viewport-space-toggle"
        @click="toggleViewportModelSpace"
      >
        <span class="ml-tablet-viewport-dot" aria-hidden="true" />
        <span v-if="isViewportModelActive">
          {{ t('main.tablet.viewportModelActive')
          }}<template v-if="isViewportLocked">
            ({{ t('main.tablet.viewportLockedShort') }})</template
          >
          · {{ t('main.tablet.exitViewport') }}
        </span>
        <span v-else>{{ t('main.tablet.enterViewport') }}</span>
      </button>
    </div>

    <!-- Contextual selection pill: 1-tap Properties + 1-tap Deselect -->
    <div
      v-if="showSelectionChip"
      class="ml-tablet-selection-chip"
      data-testid="tablet-selection-chip"
    >
      <button
        type="button"
        class="ml-tablet-selection-action ml-tablet-selection-props"
        data-testid="tablet-selection-properties"
        @click="openProperties"
      >
        <span>
          {{
            t('main.tablet.selectedCount', {
              count: selectionCount > 0 ? selectionCount : 1
            })
          }}
        </span>
        <span class="ml-tablet-selection-divider" aria-hidden="true" />
        <span>{{ t('main.tablet.actions.properties') }}</span>
      </button>
      <span class="ml-tablet-selection-divider" aria-hidden="true" />
      <button
        type="button"
        class="ml-tablet-selection-action ml-tablet-selection-clear"
        data-testid="tablet-deselect-chip"
        @click="clearSelection"
      >
        <span>{{ t('main.tablet.actions.deselect') }}</span>
        <svg
          viewBox="0 0 24 24"
          width="13"
          height="13"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Gesture feedback toast -->
    <transition name="ml-tablet-toast">
      <div v-if="gestureToast" class="ml-tablet-gesture-toast" role="status">
        {{ gestureToast }}
      </div>
    </transition>

    <ml-tablet-quick-dock
      :open-mode="openMode"
      :suppressed="hideQuickDock"
      :close-guide-tick="closeGuideTick"
      @open-settings="openToolsDrawer('settings')"
    />
    <ml-tablet-radial-disc
      :open-mode="openMode"
      :dismiss-tick="discDismissTick"
      :suppressed="hideRadialDisc"
    />
    <ml-tablet-tools-drawer
      v-model="drawerOpen"
      :open-mode="openMode"
      :initial-tab="drawerInitialTab"
      :open-tick="drawerOpenTick"
    />
  </div>
</template>

<script setup lang="ts">
import {
  acapActivateLayoutByBtrId,
  acapActivateLayoutByName,
  acapCreateDefaultLayoutViewport,
  AcApDocManager,
  acapRunServiceEdit,
  AcApSettingManager,
  AcEdOpenMode,
  eventBus
} from '@mlightcad/cad-simple-viewer'
import {
  type AcDbDatabase,
  acdbHostApplicationServices,
  type AcDbObjectId
} from '@mlightcad/data-model'
import { ElMessageBox } from 'element-plus'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { store } from '../../app'
import {
  useDialogManager,
  useDocument,
  useDocumentDirtyState,
  useIsMobile,
  useLayers,
  useLayouts,
  useSettings,
  useUndoRedo
} from '../../composable'
import MlTabletQuickDock from './MlTabletQuickDock.vue'
import MlTabletRadialDisc from './MlTabletRadialDisc.vue'
import MlTabletToolsDrawer from './MlTabletToolsDrawer.vue'

withDefaults(defineProps<{ openMode?: AcEdOpenMode }>(), {
  openMode: AcEdOpenMode.Write
})

const emit = defineEmits<{
  'return-home': []
}>()

const { t } = useI18n()
const features = useSettings()
const { setUiMode } = useIsMobile()
const { dialogs } = useDialogManager()
const { displayName } = useDocument()
const { hasUnsavedChanges } = useDocumentDirtyState()
const { canUndo, canRedo } = useUndoRedo()
const { currentLayerName, currentLayerInfo } = useLayers(
  AcApDocManager.instance
)
const layouts = useLayouts(AcApDocManager.instance)

const drawerOpen = ref(false)
const drawerInitialTab = ref<
  | 'file'
  | 'draw'
  | 'modify'
  | 'blocksLayers'
  | 'viewMeasure'
  | 'settings'
  | 'plugins'
>('draw')
const drawerOpenTick = ref(0)
const layoutMenuOpen = ref(false)
const discDismissTick = ref(0)
const closeGuideTick = ref(0)
const gestureToast = ref('')
const selectionCount = ref(0)
const hasTransientSelection = ref(false)
const activeCommandCount = ref(0)
const isViewportModelActive = ref(false)
const isViewportLocked = ref(false)
const hasPaperViewports = ref(false)
const hasDomModalOpen = ref(false)
const viewportWidth = ref(
  typeof window !== 'undefined' ? window.innerWidth : 1280
)
const exportDisabled = computed(() => AcApDocManager.instance.disableExport)

const isPaletteOpen = computed(() => store.dialogs.layerManager)
const hasVueDialogOpen = computed(() => dialogs.value.some(d => d.visible))
const isCommandActive = computed(() => activeCommandCount.value > 0)
const hasBlockingOverlay = computed(
  () => drawerOpen.value || hasVueDialogOpen.value || hasDomModalOpen.value
)
const hideRadialDisc = computed(
  () =>
    isPaletteOpen.value ||
    hasBlockingOverlay.value ||
    (isCommandActive.value && viewportWidth.value < 700)
)
const hideQuickDock = computed(
  () =>
    hasBlockingOverlay.value ||
    (isPaletteOpen.value && viewportWidth.value < 600)
)
const showLayoutSwitcher = computed(
  () =>
    !hasBlockingOverlay.value &&
    !(isPaletteOpen.value && viewportWidth.value < 768)
)
const showSelectionChip = computed(
  () =>
    (selectionCount.value > 0 || hasTransientSelection.value) &&
    !hasBlockingOverlay.value &&
    !isPaletteOpen.value &&
    !isCommandActive.value
)

watch(
  () => [isPaletteOpen.value, hasBlockingOverlay.value, isCommandActive.value],
  ([palette, blocking, cmd]) => {
    if (palette || blocking || cmd) {
      layoutMenuOpen.value = false
      closeGuideTick.value += 1
    }
  }
)

function openProperties() {
  layoutMenuOpen.value = false
  run('properties')
}

const activeLayoutName = computed(
  () => layouts.find(layout => layout.isActive)?.name ?? layouts[0]?.name ?? 'Model'
)

const isModelLayoutActive = computed(
  () => activeLayoutName.value.toLowerCase() === 'model'
)

function formatLayoutName(name: string): string {
  return name.toLowerCase() === 'model' ? t('main.tablet.modelSpace') : name
}

function returnToHome() {
  layoutMenuOpen.value = false
  emit('return-home')
}

function openToolsDrawer(
  tab:
    | 'file'
    | 'draw'
    | 'modify'
    | 'blocksLayers'
    | 'viewMeasure'
    | 'settings'
    | 'plugins' = 'draw'
) {
  layoutMenuOpen.value = false
  discDismissTick.value += 1
  drawerInitialTab.value = tab
  drawerOpenTick.value += 1
  drawerOpen.value = true
}

function clearSelection() {
  try {
    const view = AcApDocManager.instance.curView
    view.selectionSet.clear()
    view.htmlTransientManager?.deselectAll?.()
  } catch {
    // Ignore when view is unavailable
  }
  syncSelection()
}

const currentLayerColor = computed(() => {
  const info = currentLayerInfo.value as
    | { color?: { cssColor?: string; toString?: () => string } }
    | undefined
  const color = info?.color
  const css = color?.cssColor
  return typeof css === 'string' && css ? css : '#e5e7eb'
})

function run(command: string) {
  AcApDocManager.instance.sendStringToExecute(command)
}

function toggleCli() {
  AcApSettingManager.instance.tabletFallbackCommandLine =
    !features.tabletFallbackCommandLine
}

function activateLayout(id: AcDbObjectId) {
  layoutMenuOpen.value = false
  const db = AcApDocManager.instance.curDocument?.database
  if (db) acapActivateLayoutByBtrId(db, id)
}

function createNewLayout() {
  layoutMenuOpen.value = false
  const db = AcApDocManager.instance.curDocument?.database
  if (!db) return
  const layoutMgr = acdbHostApplicationServices().layoutManager
  let idx = 1
  while (layoutMgr.layoutExists(`Layout${idx}`, db)) {
    idx++
  }
  const name = `Layout${idx}`
  const created = layoutMgr.createLayout(name, db)
  if (created?.btr?.objectId) {
    acapCreateDefaultLayoutViewport(db, created.btr.objectId)
  }
  acapActivateLayoutByName(db, name)
}

function createLayoutViewport() {
  layoutMenuOpen.value = false
  run('mview')
}

function toggleViewportModelSpace() {
  layoutMenuOpen.value = false
  if (isViewportModelActive.value) {
    run('pspace')
  } else {
    run('mspace')
  }
}

function syncViewportSpaceState() {
  try {
    const view = AcApDocManager.instance.curView
    isViewportModelActive.value = Boolean(view?.isModelSpaceViewportActive)
    isViewportLocked.value = Boolean(view?.isActiveViewportLocked)
    hasPaperViewports.value = Boolean(view?.hasPaperViewports)
  } catch {
    isViewportModelActive.value = false
    isViewportLocked.value = false
    hasPaperViewports.value = false
  }
}

function findLayoutDictKey(
  db: AcDbDatabase,
  btrId: AcDbObjectId,
  fallbackName: string
): string | undefined {
  for (const [key, layout] of db.objects.layout.entries()) {
    if (layout.blockTableRecordId === btrId) return key
  }
  return db.objects.layout.getAt(fallbackName) ? fallbackName : undefined
}

async function renameActiveLayout() {
  layoutMenuOpen.value = false
  const db = AcApDocManager.instance.curDocument?.database
  const activeLayout = layouts.find(layout => layout.isActive)
  const oldName = activeLayout?.name ?? activeLayoutName.value
  if (!db || !activeLayout || !oldName || oldName.toLowerCase() === 'model') return
  try {
    const res = await ElMessageBox.prompt(
      t('main.tablet.renameLayout'),
      oldName,
      {
        inputValue: oldName,
        confirmButtonText: t('main.tablet.confirmShort'),
        cancelButtonText: t('main.tablet.cancelShort')
      }
    )
    const nextName = res.value.trim()
    if (!nextName || nextName === oldName) return
    const dictKey = findLayoutDictKey(db, activeLayout.blockTableRecordId, oldName)
    if (!dictKey) return
    acapRunServiceEdit(db, 'Rename Layout', () => {
      acdbHostApplicationServices().layoutManager.renameLayout(
        dictKey,
        nextName,
        db
      )
    })
  } catch {
    // User cancelled
  }
}

function deleteActiveLayout() {
  layoutMenuOpen.value = false
  const db = AcApDocManager.instance.curDocument?.database
  const activeLayout = layouts.find(layout => layout.isActive)
  const name = activeLayout?.name ?? activeLayoutName.value
  if (!db || !activeLayout || !name || name.toLowerCase() === 'model') return
  const dictKey = findLayoutDictKey(db, activeLayout.blockTableRecordId, name)
  acapActivateLayoutByName(db, 'Model')
  if (!dictKey) return
  acapRunServiceEdit(db, 'Delete Layout', () => {
    acdbHostApplicationServices().layoutManager.deleteLayout(dictKey, db)
  })
}

const gestureMessages: Record<
  'undo' | 'redo' | 'zoomExtents' | 'delete',
  () => string
> = {
  undo: () => t('main.tablet.gesture.undo'),
  redo: () => t('main.tablet.gesture.redo'),
  zoomExtents: () => t('main.tablet.gesture.zoomExtents'),
  delete: () => t('main.tablet.gesture.delete')
}

let toastTimer: ReturnType<typeof setTimeout> | undefined
function onGestureFeedback(args: {
  action: 'undo' | 'redo' | 'zoomExtents' | 'delete'
}) {
  gestureToast.value = gestureMessages[args.action]()
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    gestureToast.value = ''
  }, 1100)
}

let boundView: AcApDocManager['curView'] | null = null
let domModalObserver: MutationObserver | undefined
let domModalRaf = 0

function isVisibleModalElement(el: Element): boolean {
  if (!(el instanceof HTMLElement)) return false
  if (el.hidden || el.getAttribute('aria-hidden') === 'true') return false
  const overlay = el.closest<HTMLElement>('.el-overlay')
  if (overlay && overlay.style.display === 'none') return false
  if (overlay && getComputedStyle(overlay).display === 'none') return false
  const cs = getComputedStyle(el)
  if (cs.display === 'none' || cs.visibility === 'hidden') return false
  const rect = el.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0
}

function syncDomModals() {
  if (typeof document === 'undefined') return
  const nodes = document.querySelectorAll(
    '.ml-ui-dialog-backdrop, .el-overlay-dialog, .ml-ex-ui-fullscreen'
  )
  hasDomModalOpen.value = Array.from(nodes).some(isVisibleModalElement)
}

const MODAL_OVERLAY_SELECTOR =
  '.el-overlay, .el-overlay-dialog, .ml-ui-dialog-backdrop, .ml-ex-ui-fullscreen'

function isModalOverlayClass(el: HTMLElement): boolean {
  const cl = el.classList
  return (
    cl.contains('el-overlay') ||
    cl.contains('el-overlay-dialog') ||
    cl.contains('ml-ui-dialog-backdrop') ||
    cl.contains('ml-ex-ui-fullscreen')
  )
}

function hasModalOverlayNode(nodes: NodeList): boolean {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    if (
      node instanceof HTMLElement &&
      (isModalOverlayClass(node) ||
        (node.childElementCount > 0 &&
          Boolean(node.querySelector(MODAL_OVERLAY_SELECTOR))))
    ) {
      return true
    }
  }
  return false
}

function scheduleSyncDomModals(mutations: MutationRecord[]) {
  const relevant = mutations.some(mutation => {
    if (mutation.type === 'attributes') {
      const target = mutation.target
      return target instanceof HTMLElement && isModalOverlayClass(target)
    }
    return (
      hasModalOverlayNode(mutation.addedNodes) ||
      hasModalOverlayNode(mutation.removedNodes)
    )
  })
  if (!relevant) return
  if (domModalRaf) cancelAnimationFrame(domModalRaf)
  domModalRaf = requestAnimationFrame(() => {
    domModalRaf = 0
    syncDomModals()
  })
}

function syncViewportWidth() {
  if (typeof window !== 'undefined') {
    viewportWidth.value = window.innerWidth
  }
}

function syncSelection() {
  try {
    const view = AcApDocManager.instance.curView
    selectionCount.value = view.selectionSet.count
    hasTransientSelection.value = Boolean(
      view.htmlTransientManager?.hasSelection?.()
    )
  } catch {
    selectionCount.value = 0
    hasTransientSelection.value = false
  }
}
function onCommandWillStart() {
  activeCommandCount.value += 1
}
function onCommandEnded() {
  activeCommandCount.value = Math.max(0, activeCommandCount.value - 1)
  syncSelection()
  syncViewportSpaceState()
}
function bindSelection() {
  unbindSelection()
  try {
    const view = AcApDocManager.instance.curView
    boundView = view
    view.selectionSet.events.selectionAdded.addEventListener(syncSelection)
    view.selectionSet.events.selectionRemoved.addEventListener(syncSelection)
    view.editor.events.commandWillStart.addEventListener(onCommandWillStart)
    view.editor.events.commandEnded.addEventListener(onCommandEnded)
  } catch {
    boundView = null
  }
  syncSelection()
  syncViewportSpaceState()
}
function unbindSelection() {
  if (!boundView) return
  boundView.selectionSet.events.selectionAdded.removeEventListener(syncSelection)
  boundView.selectionSet.events.selectionRemoved.removeEventListener(syncSelection)
  boundView.editor.events.commandWillStart.removeEventListener(onCommandWillStart)
  boundView.editor.events.commandEnded.removeEventListener(onCommandEnded)
  boundView = null
}

onMounted(() => {
  eventBus.on('tablet-gesture-feedback', onGestureFeedback)
  eventBus.on('active-viewport-changed', syncViewportSpaceState)
  AcApDocManager.instance.events.documentActivated.addEventListener(
    bindSelection
  )
  window.addEventListener('resize', syncViewportWidth)
  syncViewportWidth()
  bindSelection()
  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    domModalObserver = new MutationObserver(scheduleSyncDomModals)
    domModalObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'hidden', 'class', 'aria-hidden']
    })
    syncDomModals()
  }
})

onUnmounted(() => {
  eventBus.off('tablet-gesture-feedback', onGestureFeedback)
  eventBus.off('active-viewport-changed', syncViewportSpaceState)
  AcApDocManager.instance.events.documentActivated.removeEventListener(
    bindSelection
  )
  window.removeEventListener('resize', syncViewportWidth)
  domModalObserver?.disconnect()
  domModalObserver = undefined
  if (domModalRaf) cancelAnimationFrame(domModalRaf)
  unbindSelection()
  if (toastTimer) clearTimeout(toastTimer)
})
</script>

<style scoped>
.ml-tablet-workspace {
  position: absolute;
  inset: 0;
  z-index: 30;
  pointer-events: none;
}

.ml-tablet-topbar {
  position: absolute;
  z-index: 40;
  top: calc(8px + env(safe-area-inset-top, 0px));
  left: 10px;
  right: 10px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
  pointer-events: none;
}

.ml-tablet-capsule {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  height: 38px;
  padding: 0 5px;
  border-radius: 19px;
  background: var(--ml-tablet-glass, rgba(22, 26, 36, 0.94));
  border: 1px solid rgba(148, 163, 184, 0.22);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28);
  color: #e5e7eb;
  pointer-events: auto;
}

.ml-tablet-capsule-left {
  flex: 1 1 auto;
  max-width: 60%;
}

.ml-tablet-btn,
.ml-tablet-icon-btn,
.ml-tablet-layer-pill,
.ml-tablet-layout-tab {
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.ml-tablet-btn {
  height: 28px;
  padding: 0 11px;
  border-radius: 14px;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}

.ml-tablet-btn-primary {
  background: var(--el-color-primary, #08a5de);
  color: #fff;
}

.ml-tablet-svg {
  flex: 0 0 auto;
}

.ml-tablet-mode-btn {
  border: 1px solid rgba(148, 163, 184, 0.35);
}

.ml-tablet-doc {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: 0 6px;
}

.ml-tablet-doc-name {
  font-size: 13px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ml-tablet-dirty-dot {
  flex: 0 0 auto;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #f59e0b;
}

.ml-tablet-dirty-dot.is-inline {
  margin-left: 4px;
}

.ml-tablet-layer-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 26px;
  max-width: 96px;
  padding: 0 8px;
  border-radius: 13px;
  border: 1px solid rgba(148, 163, 184, 0.3);
  font-size: 11px;
}

.ml-tablet-layer-swatch {
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  border-radius: 2px;
  border: 1px solid rgba(0, 0, 0, 0.3);
}

.ml-tablet-layer-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ml-tablet-icon-btn {
  min-width: 30px;
  height: 28px;
  padding: 0 6px;
  border-radius: 14px;
  font-size: 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ml-tablet-icon-btn:disabled {
  opacity: 0.35;
  cursor: default;
}

.ml-tablet-icon-btn.is-on {
  background: rgba(8, 165, 222, 0.22);
  color: var(--el-color-primary, #08a5de);
}

.ml-tablet-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  font-weight: 700;
}

.ml-tablet-save {
  font-size: 13px;
  font-weight: 600;
}

.ml-tablet-divider {
  width: 1px;
  height: 20px;
  background: rgba(148, 163, 184, 0.3);
}

.ml-tablet-layout-switcher {
  position: absolute;
  left: 12px;
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  z-index: 34;
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.ml-tablet-viewport-toggle {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(22, 26, 36, 0.94);
  color: #e2e8f0;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28);
  cursor: pointer;
}

.ml-tablet-viewport-toggle.is-active {
  background: rgba(14, 116, 144, 0.95);
  border-color: rgba(56, 189, 248, 0.72);
  color: #f0f9ff;
}

.ml-tablet-viewport-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #94a3b8;
}

.ml-tablet-viewport-toggle.is-active .ml-tablet-viewport-dot {
  background: #38bdf8;
  box-shadow: 0 0 8px #38bdf8;
}

.ml-tablet-layout-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1;
}

.ml-tablet-layout-trigger {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  max-width: 148px;
  padding: 0 12px;
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(22, 26, 36, 0.94);
  color: #f1f5f9;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28);
  cursor: pointer;
}

.ml-tablet-layout-trigger-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ml-tablet-layout-popover {
  position: absolute;
  left: 0;
  bottom: 40px;
  z-index: 3;
  min-width: 150px;
  max-width: 240px;
  max-height: 220px;
  overflow-y: auto;
  padding: 4px;
  border-radius: 14px;
  background: rgba(22, 26, 36, 0.96);
  border: 1px solid rgba(148, 163, 184, 0.26);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.4);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ml-tablet-layout-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  min-height: 34px;
  padding: 0 10px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: #cbd5e1;
  font: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}

.ml-tablet-layout-option.is-active {
  background: var(--el-color-primary, #08a5de);
  color: #fff;
  font-weight: 600;
}

.ml-tablet-layout-option.is-danger {
  color: #f87171;
}

.ml-tablet-layout-divider {
  height: 1px;
  margin: 4px 0;
  background: rgba(148, 163, 184, 0.22);
}

.ml-tablet-layout-option-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ml-tablet-layout-dot {
  flex: 0 0 auto;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.ml-tablet-selection-chip {
  position: absolute;
  z-index: 35;
  top: calc(52px + env(safe-area-inset-top, 0px));
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 32px;
  padding: 0 6px;
  border-radius: 16px;
  background: rgba(245, 158, 11, 0.94);
  color: #111827;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28);
  pointer-events: auto;
}

.ml-tablet-workspace.has-top-dock .ml-tablet-selection-chip {
  top: calc(var(--ml-tablet-top-dock-bottom, 98px) + env(safe-area-inset-top, 0px));
}

.ml-tablet-selection-action {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 26px;
  padding: 0 7px;
  border: 0;
  border-radius: 13px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.ml-tablet-selection-action:active {
  background: rgba(17, 24, 39, 0.14);
}

.ml-tablet-selection-divider {
  width: 1px;
  height: 12px;
  background: rgba(17, 24, 39, 0.3);
}

.ml-tablet-selection-clear {
  font-weight: 700;
}

.ml-tablet-gesture-toast {
  position: absolute;
  top: 42%;
  left: 50%;
  transform: translate(-50%, -50%);
  padding: 10px 18px;
  border-radius: 20px;
  background: rgba(15, 23, 42, 0.86);
  color: #f8fafc;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  pointer-events: none;
}

.ml-tablet-toast-enter-active,
.ml-tablet-toast-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.ml-tablet-toast-enter-from,
.ml-tablet-toast-leave-to {
  opacity: 0;
  transform: translate(-50%, -40%);
}

@media (max-width: 720px) {
  .ml-tablet-doc,
  .ml-tablet-layer-pill {
    display: none;
  }
  .ml-tablet-capsule-left {
    max-width: none;
    flex: 0 0 auto;
  }
}
</style>
