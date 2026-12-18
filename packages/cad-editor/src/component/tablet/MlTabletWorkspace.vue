<template>
  <div class="ml-tablet-workspace">
    <!-- Floating top capsule bar -->
    <div class="ml-tablet-topbar">
      <div class="ml-tablet-capsule ml-tablet-capsule-left">
        <button
          type="button"
          class="ml-tablet-btn ml-tablet-btn-primary"
          data-testid="tablet-all-tools"
          @click="openToolsDrawer"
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
            aria-hidden="true"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <span>{{ t('main.tablet.allTools') }}</span>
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

    <!-- Compact layout tabs (only when the drawing has paper layouts) -->
    <div v-if="layouts.length > 1" class="ml-tablet-layouts">
      <button
        v-for="layout in layouts"
        :key="layout.blockTableRecordId"
        type="button"
        class="ml-tablet-layout-tab"
        :class="{ 'is-active': layout.isActive }"
        @click="activateLayout(layout.blockTableRecordId)"
      >
        {{ layout.name }}
      </button>
    </div>

    <!-- Selection hint chip -->
    <div v-if="selectionCount > 0" class="ml-tablet-selection-chip">
      {{ t('main.tablet.selectedCount', { count: selectionCount }) }}
    </div>

    <!-- Gesture feedback toast -->
    <transition name="ml-tablet-toast">
      <div v-if="gestureToast" class="ml-tablet-gesture-toast" role="status">
        {{ gestureToast }}
      </div>
    </transition>

    <ml-tablet-radial-disc
      :open-mode="openMode"
      :dismiss-tick="discDismissTick"
    />
    <ml-tablet-tools-drawer v-model="drawerOpen" :open-mode="openMode" />
  </div>
</template>

<script setup lang="ts">
import {
  acapActivateLayoutByBtrId,
  AcApDocManager,
  AcApSettingManager,
  AcEdOpenMode,
  eventBus
} from '@mlightcad/cad-simple-viewer'
import type { AcDbObjectId } from '@mlightcad/data-model'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  useDocument,
  useDocumentDirtyState,
  useIsMobile,
  useLayers,
  useLayouts,
  useSettings,
  useUndoRedo
} from '../../composable'
import MlTabletRadialDisc from './MlTabletRadialDisc.vue'
import MlTabletToolsDrawer from './MlTabletToolsDrawer.vue'

withDefaults(defineProps<{ openMode?: AcEdOpenMode }>(), {
  openMode: AcEdOpenMode.Write
})

const { t } = useI18n()
const features = useSettings()
const { setUiMode } = useIsMobile()
const { displayName } = useDocument()
const { hasUnsavedChanges } = useDocumentDirtyState()
const { canUndo, canRedo } = useUndoRedo()
const { currentLayerName, currentLayerInfo } = useLayers(
  AcApDocManager.instance
)
const layouts = useLayouts(AcApDocManager.instance)

const drawerOpen = ref(false)
const discDismissTick = ref(0)
const gestureToast = ref('')
const selectionCount = ref(0)
const exportDisabled = computed(() => AcApDocManager.instance.disableExport)

function openToolsDrawer() {
  discDismissTick.value += 1
  drawerOpen.value = true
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
  const db = AcApDocManager.instance.curDocument?.database
  if (db) acapActivateLayoutByBtrId(db, id)
}

const gestureMessages: Record<'undo' | 'redo' | 'zoomExtents', () => string> = {
  undo: () => t('main.tablet.gesture.undo'),
  redo: () => t('main.tablet.gesture.redo'),
  zoomExtents: () => t('main.tablet.gesture.zoomExtents')
}

let toastTimer: ReturnType<typeof setTimeout> | undefined
function onGestureFeedback(args: {
  action: 'undo' | 'redo' | 'zoomExtents'
}) {
  gestureToast.value = gestureMessages[args.action]()
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    gestureToast.value = ''
  }, 1100)
}

let boundSelection: AcApDocManager['curView']['selectionSet'] | null = null
function syncSelection() {
  try {
    selectionCount.value = AcApDocManager.instance.curView.selectionSet.count
  } catch {
    selectionCount.value = 0
  }
}
function bindSelection() {
  unbindSelection()
  try {
    boundSelection = AcApDocManager.instance.curView.selectionSet
    boundSelection.events.selectionAdded.addEventListener(syncSelection)
    boundSelection.events.selectionRemoved.addEventListener(syncSelection)
  } catch {
    boundSelection = null
  }
  syncSelection()
}
function unbindSelection() {
  if (!boundSelection) return
  boundSelection.events.selectionAdded.removeEventListener(syncSelection)
  boundSelection.events.selectionRemoved.removeEventListener(syncSelection)
  boundSelection = null
}

onMounted(() => {
  eventBus.on('tablet-gesture-feedback', onGestureFeedback)
  AcApDocManager.instance.events.documentActivated.addEventListener(
    bindSelection
  )
  bindSelection()
})

onUnmounted(() => {
  eventBus.off('tablet-gesture-feedback', onGestureFeedback)
  AcApDocManager.instance.events.documentActivated.removeEventListener(
    bindSelection
  )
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
  top: calc(10px + env(safe-area-inset-top, 0px));
  left: 12px;
  right: 12px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  pointer-events: none;
}

.ml-tablet-capsule {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  height: 46px;
  padding: 0 6px;
  border-radius: 23px;
  background: var(--ml-tablet-glass, rgba(22, 26, 36, 0.82));
  border: 1px solid rgba(148, 163, 184, 0.22);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(14px);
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
  height: 34px;
  padding: 0 14px;
  border-radius: 17px;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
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
  gap: 6px;
  height: 30px;
  max-width: 140px;
  padding: 0 10px;
  border-radius: 15px;
  border: 1px solid rgba(148, 163, 184, 0.3);
  font-size: 12px;
}

.ml-tablet-layer-swatch {
  flex: 0 0 auto;
  width: 10px;
  height: 10px;
  border-radius: 3px;
  border: 1px solid rgba(0, 0, 0, 0.3);
}

.ml-tablet-layer-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ml-tablet-icon-btn {
  min-width: 36px;
  height: 36px;
  padding: 0 8px;
  border-radius: 18px;
  font-size: 17px;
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

.ml-tablet-layouts {
  position: absolute;
  left: 12px;
  bottom: calc(14px + env(safe-area-inset-bottom, 0px));
  display: flex;
  gap: 4px;
  max-width: calc(100% - 120px);
  overflow-x: auto;
  padding: 4px;
  border-radius: 18px;
  background: rgba(22, 26, 36, 0.78);
  border: 1px solid rgba(148, 163, 184, 0.2);
  backdrop-filter: blur(12px);
  pointer-events: auto;
  scrollbar-width: none;
}

.ml-tablet-layout-tab {
  flex: 0 0 auto;
  height: 28px;
  padding: 0 12px;
  border-radius: 14px;
  font-size: 12px;
  color: #cbd5e1;
  white-space: nowrap;
}

.ml-tablet-layout-tab.is-active {
  background: var(--el-color-primary, #08a5de);
  color: #fff;
}

.ml-tablet-selection-chip {
  position: absolute;
  top: calc(66px + env(safe-area-inset-top, 0px));
  left: 50%;
  transform: translateX(-50%);
  padding: 4px 12px;
  border-radius: 12px;
  background: rgba(245, 158, 11, 0.9);
  color: #111827;
  font-size: 12px;
  font-weight: 700;
  pointer-events: none;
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
