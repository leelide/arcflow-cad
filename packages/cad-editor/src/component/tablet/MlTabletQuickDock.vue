<template>
  <div v-if="!suppressed" class="ml-tablet-quick-wrap">
    <!-- Collapsed compact pill to restore quick CAD toolbar -->
    <button
      v-if="collapsed"
      type="button"
      class="ml-tablet-dock-restore"
      data-testid="tablet-dock-restore"
      :aria-label="t('main.tablet.dockExpand')"
      @pointerdown.stop
      @click.stop="collapsed = false"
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
        <path d="M9 18l6-6-6-6" />
      </svg>
      <span>{{ t('main.tablet.dockExpand') }}</span>
    </button>

    <!-- Familiar docked CAD rail on the left edge (desktop-aligned muscle memory) -->
    <aside
      v-else
      class="ml-tablet-quick-dock"
      data-testid="tablet-quick-dock"
      :aria-label="t('main.tablet.dockTitle')"
      @pointerdown.stop
    >
      <div class="ml-tablet-dock-head">
        <span class="ml-tablet-dock-title">{{ t('main.tablet.dockTitle') }}</span>
        <button
          type="button"
          class="ml-tablet-dock-collapse"
          data-testid="tablet-dock-collapse"
          :title="t('main.tablet.dockCollapse')"
          :aria-label="t('main.tablet.dockCollapse')"
          @click.stop="toggleCollapsed"
        >
          <svg
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      </div>

      <div class="ml-tablet-dock-scroll">
        <!-- Mode: Select vs Pan (matching desktop CAD vertical toolbar) -->
        <div class="ml-tablet-dock-group" role="group">
          <button
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': viewMode === AcEdViewMode.SELECTION }"
            data-testid="tablet-mode-select"
            :aria-pressed="viewMode === AcEdViewMode.SELECTION"
            :title="t('main.tablet.selectMode')"
            @click="switchMode(AcEdViewMode.SELECTION)"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="m4 4 7 16 2.5-6.5L20 11 4 4z" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.selectMode')
            }}</span>
          </button>

          <button
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': viewMode === AcEdViewMode.PAN }"
            data-testid="tablet-mode-pan"
            :aria-pressed="viewMode === AcEdViewMode.PAN"
            :title="t('main.tablet.panMode')"
            @click="switchMode(AcEdViewMode.PAN)"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M18 11V6a2 2 0 0 0-4 0" />
                <path d="M14 10V4a2 2 0 0 0-4 0v6" />
                <path d="M10 10.5V6a2 2 0 0 0-4 0v8" />
                <path d="M6 14v-1a2 2 0 0 0-4 0v2c0 4.4 3.6 8 8 8h2c3.3 0 6-2.7 6-6v-6a2 2 0 0 0-4 0" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{ t('main.tablet.panMode') }}</span>
          </button>
        </div>

        <span v-if="isWriteMode" class="ml-tablet-dock-sep" aria-hidden="true" />

        <!-- Common Draw commands (Write mode) -->
        <div v-if="isWriteMode" class="ml-tablet-dock-group">
          <button
            v-for="item in drawItems"
            :key="item.id"
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': isCommandRunning(item.command) }"
            :data-testid="`tablet-dock-${item.id}`"
            :title="item.label"
            @click="runCommand(item.command)"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <component :is="item.svg" v-if="item.svg" />
            </span>
            <span class="ml-tablet-dock-label">{{ item.label }}</span>
          </button>
        </div>

        <span v-if="isWriteMode" class="ml-tablet-dock-sep" aria-hidden="true" />

        <!-- Common Modify commands (Write mode) -->
        <div v-if="isWriteMode" class="ml-tablet-dock-group">
          <button
            v-for="item in modifyItems"
            :key="item.id"
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': isCommandRunning(item.command) }"
            :data-testid="`tablet-dock-${item.id}`"
            :title="item.label"
            @click="runCommand(item.command)"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <component :is="item.svg" v-if="item.svg" />
              <svg
                v-else
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path v-for="(d, idx) in item.paths ?? []" :key="idx" :d="d" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{ item.label }}</span>
          </button>
        </div>

        <span class="ml-tablet-dock-sep" aria-hidden="true" />

        <!-- View / Measure / Help (always available) -->
        <div class="ml-tablet-dock-group">
          <button
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': isCommandRunning('measure') }"
            data-testid="tablet-dock-measure"
            :title="t('main.tablet.actions.measureDist')"
            @click="runCommand('measure distance')"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M21 7 7 21 3 17 17 3z" />
                <path d="m14 6 2 2M11 9l2 2M8 12l2 2" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.measureShort')
            }}</span>
          </button>

          <button
            type="button"
            class="ml-tablet-dock-item"
            data-testid="tablet-dock-layer"
            :title="t('main.tablet.actions.layer')"
            @click="runCommand('layer')"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="m12 3 9 4.5-9 4.5-9-4.5Z" />
                <path d="m3 12 9 4.5 9-4.5" />
                <path d="m3 16.5 9 4.5 9-4.5" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.actions.layer')
            }}</span>
          </button>

          <button
            type="button"
            class="ml-tablet-dock-item"
            data-testid="tablet-dock-fit"
            :title="t('main.tablet.actions.zoomExtents')"
            @click="runCommand('zoom\nall')"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                <rect x="9" y="9" width="6" height="6" rx="1" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.actions.zoomExtents')
            }}</span>
          </button>

          <button
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': guideOpen }"
            data-testid="tablet-dock-guide"
            :aria-expanded="guideOpen"
            :title="t('main.tablet.dockGuide')"
            @click="guideOpen = !guideOpen"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M9.6 9.5a2.6 2.6 0 0 1 4.9.9c0 1.6-2.5 2-2.5 3.3" />
                <path d="M12 17.2h.01" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.dockGuide')
            }}</span>
          </button>
        </div>
      </div>
    </aside>

    <!-- Non-blocking Quick Start guide card -->
    <div
      v-if="guideOpen"
      class="ml-tablet-guide-card"
      data-testid="tablet-guide-card"
      role="dialog"
      :aria-label="t('main.tablet.guideTitle')"
      @pointerdown.stop
    >
      <div class="ml-tablet-guide-head">
        <span class="ml-tablet-guide-title">{{
          t('main.tablet.guideTitle')
        }}</span>
        <button
          type="button"
          class="ml-tablet-guide-close"
          :aria-label="t('main.tablet.close')"
          @click="guideOpen = false"
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div class="ml-tablet-guide-list">
        <div class="ml-tablet-guide-row">
          <div class="ml-tablet-guide-item-title">
            {{ t('main.tablet.guideModeLabel') }}
          </div>
          <p class="ml-tablet-guide-item-desc">
            {{ t('main.tablet.guideModeDesc') }}
          </p>
        </div>
        <div class="ml-tablet-guide-row">
          <div class="ml-tablet-guide-item-title">
            {{ t('main.tablet.guideDrawLabel') }}
          </div>
          <p class="ml-tablet-guide-item-desc">
            {{ t('main.tablet.guideDrawDesc') }}
          </p>
        </div>
        <div class="ml-tablet-guide-row">
          <div class="ml-tablet-guide-item-title">
            {{ t('main.tablet.guideGestureLabel') }}
          </div>
          <p class="ml-tablet-guide-item-desc">
            {{ t('main.tablet.guideGestureDesc') }}
          </p>
        </div>
        <div class="ml-tablet-guide-row">
          <div class="ml-tablet-guide-item-title">
            {{ t('main.tablet.guidePwaLabel') }}
          </div>
          <p class="ml-tablet-guide-item-desc">
            {{ t('main.tablet.guidePwaDesc') }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  AcApDocManager,
  AcEdOpenMode,
  AcEdViewMode
} from '@mlightcad/cad-simple-viewer'
import {
  type Component,
  computed,
  onMounted,
  onUnmounted,
  ref,
  watch
} from 'vue'
import { useI18n } from 'vue-i18n'

import { markComponentConfigRaw } from '../../composable/markComponentConfigRaw'
import { circle, line, move, polyline, rect, trim } from '../../svg'

interface DockItem {
  id: string
  command: string
  label: string
  svg?: Component
  paths?: string[]
}

const props = withDefaults(
  defineProps<{
    openMode?: AcEdOpenMode
    suppressed?: boolean
    closeGuideTick?: number
  }>(),
  {
    openMode: AcEdOpenMode.Write,
    suppressed: false,
    closeGuideTick: 0
  }
)

const { t } = useI18n()

const rawIcons = {
  circle: markComponentConfigRaw(circle),
  line: markComponentConfigRaw(line),
  move: markComponentConfigRaw(move),
  polyline: markComponentConfigRaw(polyline),
  rect: markComponentConfigRaw(rect),
  trim: markComponentConfigRaw(trim)
}

const collapsed = ref(
  typeof window !== 'undefined' ? window.innerWidth <= 600 : false
)
const guideOpen = ref(false)
const viewMode = ref<AcEdViewMode>(AcEdViewMode.SELECTION)
const activeCommand = ref('')

const isWriteMode = computed(() => props.openMode >= AcEdOpenMode.Write)

const drawItems = computed<DockItem[]>(() => [
  {
    id: 'line',
    command: 'line',
    label: t('main.tablet.actions.line'),
    svg: rawIcons.line
  },
  {
    id: 'pline',
    command: 'pline',
    label: t('main.tablet.actions.pline'),
    svg: rawIcons.polyline
  },
  {
    id: 'rectang',
    command: 'rectang',
    label: t('main.tablet.actions.rectang'),
    svg: rawIcons.rect
  },
  {
    id: 'circle',
    command: 'circle',
    label: t('main.tablet.actions.circle'),
    svg: rawIcons.circle
  }
])

const modifyItems = computed<DockItem[]>(() => [
  {
    id: 'move',
    command: 'move',
    label: t('main.tablet.actions.move'),
    svg: rawIcons.move
  },
  {
    id: 'copy',
    command: 'copy',
    label: t('main.tablet.actions.copy'),
    paths: [
      'M8 8m0 2a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z',
      'M16 8v-2a2 2 0 0 0 -2 -2h-8a2 2 0 0 0 -2 2v8a2 2 0 0 0 2 2h2'
    ]
  },
  {
    id: 'trim',
    command: 'trim',
    label: t('main.tablet.actions.trim'),
    svg: rawIcons.trim
  },
  {
    id: 'erase',
    command: 'erase',
    label: t('main.tablet.actions.erase'),
    paths: [
      'M4 7h16',
      'M10 11v6',
      'M14 11v6',
      'M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12',
      'M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3'
    ]
  }
])

function isCommandRunning(command: string): boolean {
  const cur = activeCommand.value.toLowerCase()
  if (!cur) return false
  const head = command.split(/[\s\n]+/)[0].toLowerCase()
  return cur === head || cur.startsWith(head)
}

function toggleCollapsed() {
  collapsed.value = !collapsed.value
  if (collapsed.value) {
    guideOpen.value = false
  }
}

function switchMode(mode: AcEdViewMode) {
  guideOpen.value = false
  viewMode.value = mode
  AcApDocManager.instance.sendStringToExecute(
    mode === AcEdViewMode.PAN ? 'pan' : 'select'
  )
}

function runCommand(command: string) {
  guideOpen.value = false
  AcApDocManager.instance.sendStringToExecute(command)
}

let boundView: AcApDocManager['curView'] | null = null

function syncViewMode() {
  try {
    viewMode.value = AcApDocManager.instance.curView.mode
  } catch {
    viewMode.value = AcEdViewMode.SELECTION
  }
}

function onCommandWillStart(args?: { command?: { globalName?: string } }) {
  activeCommand.value = args?.command?.globalName ?? ''
  syncViewMode()
}

function onCommandEnded() {
  activeCommand.value = ''
  syncViewMode()
}

function unbindViewEvents() {
  if (!boundView) return
  boundView.editor.events.commandWillStart.removeEventListener(
    onCommandWillStart
  )
  boundView.editor.events.commandEnded.removeEventListener(onCommandEnded)
  boundView = null
}

function bindViewEvents() {
  unbindViewEvents()
  try {
    const view = AcApDocManager.instance.curView
    boundView = view
    view.editor.events.commandWillStart.addEventListener(onCommandWillStart)
    view.editor.events.commandEnded.addEventListener(onCommandEnded)
    syncViewMode()
  } catch {
    // View may still be mounting
  }
}

onMounted(() => {
  AcApDocManager.instance.events.documentActivated.addEventListener(
    bindViewEvents
  )
  bindViewEvents()
})

watch(
  () => props.suppressed,
  hidden => {
    if (hidden) guideOpen.value = false
  }
)

watch(
  () => props.closeGuideTick,
  () => {
    guideOpen.value = false
  }
)

onUnmounted(() => {
  AcApDocManager.instance.events.documentActivated.removeEventListener(
    bindViewEvents
  )
  unbindViewEvents()
})
</script>

<style scoped>
.ml-tablet-quick-wrap {
  position: absolute;
  left: 12px;
  top: calc(66px + env(safe-area-inset-top, 0px));
  bottom: calc(56px + env(safe-area-inset-bottom, 0px));
  z-index: 33;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  pointer-events: none;
}

.ml-tablet-dock-restore {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 0 12px;
  border-radius: 17px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: var(--ml-tablet-glass, rgba(22, 26, 36, 0.86));
  color: #f1f5f9;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.32);
  backdrop-filter: blur(14px);
  cursor: pointer;
}

.ml-tablet-quick-dock {
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  width: 68px;
  max-height: 100%;
  border-radius: 18px;
  background: var(--ml-tablet-glass, rgba(22, 26, 36, 0.86));
  border: 1px solid rgba(148, 163, 184, 0.24);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(14px);
  color: #e5e7eb;
  overflow: hidden;
}

.ml-tablet-dock-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 6px 4px 10px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
}

.ml-tablet-dock-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: #94a3b8;
}

.ml-tablet-dock-collapse {
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: #cbd5e1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.ml-tablet-dock-collapse:hover {
  background: rgba(148, 163, 184, 0.18);
}

.ml-tablet-dock-scroll {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
  padding: 6px;
  overflow-y: auto;
  scrollbar-width: none;
}

.ml-tablet-dock-scroll::-webkit-scrollbar {
  display: none;
}

.ml-tablet-dock-group {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.ml-tablet-dock-sep {
  height: 1px;
  margin: 2px 4px;
  background: rgba(148, 163, 184, 0.18);
}

.ml-tablet-dock-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  width: 100%;
  min-height: 44px;
  padding: 4px 2px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  color: #e2e8f0;
  font: inherit;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.ml-tablet-dock-item:active {
  transform: scale(0.96);
}

.ml-tablet-dock-item.is-active {
  background: rgba(8, 165, 222, 0.24);
  border-color: rgba(8, 200, 255, 0.55);
  color: #7dd3fc;
}

.ml-tablet-dock-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
}

.ml-tablet-dock-icon svg {
  width: 18px;
  height: 18px;
}

.ml-tablet-dock-label {
  font-size: 10px;
  font-weight: 600;
  line-height: 1.15;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ml-tablet-guide-card {
  pointer-events: auto;
  width: min(330px, calc(100vw - 108px));
  max-height: 100%;
  overflow-y: auto;
  padding: 14px;
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.94);
  border: 1px solid rgba(148, 163, 184, 0.26);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(16px);
  color: #f8fafc;
}

.ml-tablet-guide-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.ml-tablet-guide-title {
  font-size: 14px;
  font-weight: 700;
}

.ml-tablet-guide-close {
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 14px;
  background: rgba(148, 163, 184, 0.16);
  color: #e2e8f0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.ml-tablet-guide-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ml-tablet-guide-item-title {
  font-size: 12px;
  font-weight: 700;
  color: #38bdf8;
  margin-bottom: 2px;
}

.ml-tablet-guide-item-desc {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: #cbd5e1;
}
</style>
