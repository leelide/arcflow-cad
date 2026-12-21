<template>
  <el-config-provider :size="isTabletMode ? 'default' : 'small'">
    <!-- Desktop floating / dockable CAD palette -->
    <ml-tool-palette
      v-if="!isTabletMode"
      class="ml-layer-manager"
      :style="paletteStyle"
      v-model="store.dialogs.layerManager"
      :title="activeTabTitle"
      :left-offset="paletteOffsets.left"
      :right-offset="paletteOffsets.right"
      :top-offset="paletteOffsets.top"
      :bottom-offset="paletteOffsets.bottom"
    >
      <ml-overflow-tabs v-model="store.dialogs.activePaletteTab" :tabs="tabs">
        <ml-palette-tab-body
          :active-tab="store.dialogs.activePaletteTab"
          :editor="props.editor"
          :properties="properties"
          :property-entity-locked="propertyEntityLocked"
          :properties-editable="propertiesEditable"
          :property-layer-names="propertyLayerNames"
          :line-type-options="propertyLineTypeOptions"
          :selected-block-actions="selectedBlockActions"
          :active-plugin-palette="activePluginPalette"
          :active-hosted-panel="activeHostedPanel"
          @update-property="handleUpdateProperty"
          @block-action="handleBlockQuickAction"
        />
      </ml-overflow-tabs>
    </ml-tool-palette>

    <!-- Tablet touch-native side/bottom sheet (always above floating controls) -->
    <div
      v-else-if="store.dialogs.layerManager"
      class="ml-tablet-palette-host"
      @click.self="closePalette"
    >
      <aside
        class="ml-tablet-palette-sheet"
        :class="{
          'is-compact': features.tabletSheetCompact,
          'has-top-dock': features.tabletDockPosition === 'top'
        }"
        data-testid="tablet-palette-sheet"
        role="region"
        :aria-label="activeTabTitle"
        @pointerdown.stop
      >
        <div class="ml-tablet-sheet-grabber" aria-hidden="true" />
        <header class="ml-tablet-sheet-header">
          <div class="ml-tablet-sheet-tabs-wrap">
            <button
              v-if="tabScrollState.left"
              type="button"
              class="ml-tablet-sheet-tab-nav is-left"
              :aria-label="t('main.tablet.catPrevLabel')"
              @click="scrollTabsBy(-120)"
            >
              ‹
            </button>
            <div
              ref="tabletTabsRef"
              class="ml-tablet-sheet-tabs"
              role="tablist"
              @scroll="updateTabScrollState"
            >
              <button
                v-for="tab in tabs"
                :key="tab.name"
                type="button"
                role="tab"
                class="ml-tablet-sheet-tab"
                :class="{
                  'is-active': store.dialogs.activePaletteTab === tab.name
                }"
                :aria-selected="store.dialogs.activePaletteTab === tab.name"
                :data-testid="`tablet-palette-tab-${tab.name}`"
                @click="selectTabletTab(tab.name, $event)"
              >
                {{ tab.label }}
              </button>
            </div>
            <button
              v-if="tabScrollState.right"
              type="button"
              class="ml-tablet-sheet-tab-nav is-right"
              :aria-label="t('main.tablet.catNextLabel')"
              @click="scrollTabsBy(120)"
            >
              ›
            </button>
          </div>
          <button
            type="button"
            class="ml-tablet-sheet-close"
            data-testid="tablet-palette-close"
            :aria-label="t('main.tablet.close')"
            @click="closePalette"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </header>
        <div class="ml-tablet-sheet-body">
          <ml-palette-tab-body
            :active-tab="store.dialogs.activePaletteTab"
            :editor="props.editor"
            :properties="properties"
            :property-entity-locked="propertyEntityLocked"
            :properties-editable="propertiesEditable"
            :property-layer-names="propertyLayerNames"
            :line-type-options="propertyLineTypeOptions"
            :selected-block-actions="selectedBlockActions"
            :active-plugin-palette="activePluginPalette"
            :active-hosted-panel="activeHostedPanel"
            @update-property="handleUpdateProperty"
            @block-action="handleBlockQuickAction"
          />
        </div>
      </aside>
    </div>
  </el-config-provider>
</template>

<script setup lang="ts">
import {
  acapBlockEditSession,
  AcApDocManager,
  AcApLayerService,
  AcApUiRegistry,
  AcEdOpenMode,
  enrichEntityProperties
} from '@mlightcad/cad-simple-viewer'
import {
  AcDbDatabase,
  AcDbEntityProperties,
  AcDbObjectId
} from '@mlightcad/data-model'
import {
  type MlOverflowTab,
  MlOverflowTabs,
  MlToolPalette
} from '@mlightcad/ui-components'
import { ElConfigProvider } from 'element-plus'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { store } from '../../app'
import {
  mlPluginPaletteHeader,
  mlPluginPaletteTitle,
  pluginUiRevision
} from '../../app/pluginUi'
import {
  useDocument,
  useIsMobile,
  useSelectionSet,
  useSettings,
  useViewerRect
} from '../../composable'
import { toolPaletteTabName, toolPaletteTitle } from '../../locale'
import {
  buildLineTypeOptions,
  type LineTypeOption
} from '../common/lineTypeOptions'
import {
  type MlBlockQuickActionKind,
  type MlBlockQuickActions,
  mlResolveBlockQuickActions
} from './blockQuickActions'
import {
  type MlEntityPropertyUpdate,
  mlResolvePropertyEditTargets
} from './entityPropertyEdit'
import MlPaletteTabBody from './MlPaletteTabBody.vue'

/**
 * Properties of palette manager component
 */
interface Props {
  /**
   * Current editor
   */
  editor: AcApDocManager
}

const props = defineProps<Props>()
const { t, locale } = useI18n()
const { isTabletMode } = useIsMobile()
const features = useSettings()
const containerRect = useViewerRect()

const tabletTabsRef = ref<HTMLElement | null>(null)
const tabScrollState = ref<{ left: boolean; right: boolean }>({
  left: false,
  right: false
})

function updateTabScrollState() {
  const el = tabletTabsRef.value
  if (!el) {
    tabScrollState.value = { left: false, right: false }
    return
  }
  const maxScroll = el.scrollWidth - el.clientWidth
  tabScrollState.value = {
    left: el.scrollLeft > 4,
    right: maxScroll > 4 && el.scrollLeft < maxScroll - 4
  }
}

function scrollTabsBy(delta: number) {
  const el = tabletTabsRef.value
  if (!el) return
  el.scrollBy({ left: delta, behavior: 'smooth' })
}

function selectTabletTab(name: string, event: Event) {
  store.dialogs.activePaletteTab = name
  const btn = event.currentTarget as HTMLElement | null
  btn?.scrollIntoView?.({
    behavior: 'smooth',
    inline: 'nearest',
    block: 'nearest'
  })
}

watch(
  () => [store.dialogs.layerManager, isTabletMode.value, tabs.value.length],
  async () => {
    await nextTick()
    updateTabScrollState()
  },
  { immediate: true }
)

function closePalette() {
  store.dialogs.layerManager = false
}

const DEFAULT_WIDTH = 520
const DEFAULT_HEIGHT = 500
const FLOATING_LEFT_OFFSET = 2
const FLOATING_TOP_OFFSET = 2

const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max)
}

const paletteOffsets = computed(() => {
  const { top, left, width, height } = containerRect.value
  const right = left + width
  const bottom = top + height

  return {
    top,
    left,
    right: Math.max(0, window.innerWidth - right),
    bottom: Math.max(0, window.innerHeight - bottom)
  }
})

const paletteStyle = computed(() => {
  const { top, left, width, height } = containerRect.value
  const safeWidth = width > 0 ? width : DEFAULT_WIDTH
  const safeHeight = height > 0 ? height : DEFAULT_HEIGHT
  return {
    '--ml-palette-left': `${left + FLOATING_LEFT_OFFSET}px`,
    '--ml-palette-top': `${top + FLOATING_TOP_OFFSET}px`,
    '--ml-palette-width': `${Math.min(DEFAULT_WIDTH, safeWidth)}px`,
    '--ml-palette-height': `${Math.min(DEFAULT_HEIGHT, safeHeight)}px`,
    '--ml-palette-max-width': `${safeWidth}px`,
    '--ml-palette-max-height': `${safeHeight}px`
  }
})

const syncPaletteToContainer = () => {
  if (isTabletMode.value || !store.dialogs.layerManager) return

  const paletteElement =
    document.querySelector<HTMLElement>('.ml-layer-manager')
  if (!paletteElement) return

  const {
    top,
    left,
    width: containerWidth,
    height: containerHeight
  } = containerRect.value
  if (containerWidth <= 0 || containerHeight <= 0) return

  const right = left + containerWidth
  const bottom = top + containerHeight
  const rect = paletteElement.getBoundingClientRect()
  const width = Math.min(rect.width || DEFAULT_WIDTH, containerWidth)
  const height = Math.min(rect.height || DEFAULT_HEIGHT, containerHeight)
  const isDockedLeft = rect.left <= left + 1
  const isDockedRight = rect.right >= right - 1
  // Geometric proximity alone is not enough: a floating palette sits only a
  // couple of pixels inside the viewer edge. Only stretch when already at
  // docked (full) height so Undock cannot be overwritten back to full-size.
  const isSideDocked =
    (isDockedLeft || isDockedRight) && height >= containerHeight - 1

  const nextLeft = isDockedLeft
    ? left
    : isDockedRight
      ? Math.max(left, right - width)
      : clamp(rect.left, left, Math.max(left, right - width))
  const nextTop = isSideDocked
    ? top
    : clamp(rect.top, top, Math.max(top, bottom - height))
  const nextHeight = isSideDocked ? containerHeight : height

  paletteElement.style.left = `${nextLeft}px`
  paletteElement.style.top = `${nextTop}px`
  paletteElement.style.width = `${width}px`
  paletteElement.style.height = `${nextHeight}px`
  paletteElement.style.maxHeight = `${containerHeight}px`
  paletteElement.style.maxWidth = `${containerWidth}px`
}

const baseTabNames = [
  'layerManager',
  'entityProperties',
  'countList',
  'find',
  'designReview',
  'measurements',
  'blocks',
  'missingResources',
  'memoryProfile'
] as const
const tabNames = computed((): readonly string[] => {
  const names: string[] = [...baseTabNames]
  // Revealed by OPENPERF only — keep out of the default palette chrome.
  if (store.dialogs.openFileProfileTabVisible) {
    names.push('openFileProfile')
  }
  // Only while BDETECT runs: the list belongs to that command.
  if (store.dialogs.bdetectTabVisible) {
    names.push('bdetect')
  }
  // Only while BSEARCH reviews its instances.
  if (store.dialogs.bsearchTabVisible) {
    names.push('bsearch')
  }
  pluginUiRevision.value
  for (const palette of AcApUiRegistry.palettes()) names.push(palette.id)
  for (const panel of store.dialogs.hostedPanels) names.push(panel.tab)
  return names
})

/** Command panel of the active tab, if that tab is a hosted panel. */
const activeHostedPanel = computed(() =>
  store.dialogs.hostedPanels.find(
    panel => panel.tab === store.dialogs.activePaletteTab
  )
)

const tabs = computed<MlOverflowTab[]>(() => {
  locale.value
  pluginUiRevision.value
  return tabNames.value.map(name => {
    const hosted = store.dialogs.hostedPanels.find(panel => panel.tab === name)
    const palette = AcApUiRegistry.palette(name)
    return {
      name,
      label: hosted
        ? hosted.title
        : palette
          ? mlPluginPaletteTitle(palette)
          : toolPaletteTabName(name)
    }
  })
})

/** Plugin palette for the active tab, when one is registered. */
const activePluginPalette = computed(() => {
  pluginUiRevision.value
  return AcApUiRegistry.palette(store.dialogs.activePaletteTab)
})

const activeTabTitle = computed(() => {
  locale.value
  pluginUiRevision.value
  const palette = AcApUiRegistry.palette(store.dialogs.activePaletteTab)
  if (palette) return mlPluginPaletteHeader(palette)
  if (activeHostedPanel.value) return activeHostedPanel.value.title
  return toolPaletteTitle(store.dialogs.activePaletteTab)
})

watch(
  [() => store.dialogs.activePaletteTab, tabNames],
  ([activeTab, names]) => {
    if (!names.includes(activeTab)) {
      store.dialogs.activePaletteTab = names[0]
    }
  },
  { immediate: true }
)

watch(
  () => [containerRect.value, store.dialogs.layerManager],
  async () => {
    await nextTick()
    syncPaletteToContainer()
  },
  { immediate: true, deep: true }
)

const { selectionSet } = useSelectionSet()
const { openMode } = useDocument()

/**
 * Bumped when entities or layers change (palette edits, commands, undo) so
 * the property list re-reads the live values.
 */
const databaseRevision = ref(0)
let observedDatabase: AcDbDatabase | undefined
const bumpDatabaseRevision = () => {
  databaseRevision.value++
}

function observeDatabase(db?: AcDbDatabase) {
  if (observedDatabase === db) return
  if (observedDatabase) {
    const events = observedDatabase.events
    events.entityModified.removeEventListener(bumpDatabaseRevision)
    events.entityErased.removeEventListener(bumpDatabaseRevision)
    events.layerAppended.removeEventListener(bumpDatabaseRevision)
    events.layerModified.removeEventListener(bumpDatabaseRevision)
  }
  observedDatabase = db
  if (!db) return
  db.events.entityModified.addEventListener(bumpDatabaseRevision)
  db.events.entityErased.addEventListener(bumpDatabaseRevision)
  db.events.layerAppended.addEventListener(bumpDatabaseRevision)
  db.events.layerModified.addEventListener(bumpDatabaseRevision)
}

const handleDocumentActivated = () => {
  observeDatabase(AcApDocManager.instance.curDocument?.database)
  bumpDatabaseRevision()
}

onMounted(() => {
  AcApDocManager.instance.events.documentActivated.addEventListener(
    handleDocumentActivated
  )
  handleDocumentActivated()
})

onUnmounted(() => {
  AcApDocManager.instance.events.documentActivated.removeEventListener(
    handleDocumentActivated
  )
  observeDatabase(undefined)
})

const propertyRows = computed(() => {
  databaseRevision.value
  const list: AcDbEntityProperties[] = []
  const locked: boolean[] = []
  const ids: AcDbObjectId[] = []
  const db = AcApDocManager.instance.curDocument?.database
  if (!db) return { list, locked, ids }
  const blockTable = db.tables.blockTable
  for (const id of selectionSet.value) {
    // Use getEntityById which works for entities in any layout (model space or paper space)
    const entity = blockTable.getEntityById(id)
    if (!entity) continue
    list.push(enrichEntityProperties(db, entity))
    locked.push(AcApLayerService.isEntityOnLockedLayer(db, entity))
    ids.push(id)
  }
  return { list, locked, ids }
})
const properties = computed(() => propertyRows.value.list)
const propertyEntityLocked = computed(() => propertyRows.value.locked)
const selectedBlockActions = computed<MlBlockQuickActions | null>(() => {
  databaseRevision.value
  if (propertyRows.value.ids.length !== 1) return null
  const db = AcApDocManager.instance.curDocument?.database
  if (!db) return null
  const entity = db.tables.blockTable.getEntityById(propertyRows.value.ids[0])
  if (!entity) return null
  return mlResolveBlockQuickActions(db, entity) ?? null
})

/** Editing follows the document mode, like grips. */
const propertiesEditable = computed(() => openMode.value === AcEdOpenMode.Write)

const propertyLayerNames = computed(() => {
  databaseRevision.value
  const db = AcApDocManager.instance.curDocument?.database
  if (!db) return []
  return Array.from(db.tables.layerTable.newIterator(), layer => layer.name)
})

/**
 * Line types of the drawing plus the symbolic ByLayer/ByBlock values (and
 * Continuous, which a new drawing may not list yet).
 */
const propertyLineTypeOptions = computed<LineTypeOption[]>(() => {
  databaseRevision.value
  const options = buildLineTypeOptions(
    AcApDocManager.instance.curDocument?.database
  )
  const existing = new Set(options.map(option => option.value.toLowerCase()))
  const specials = ['ByLayer', 'ByBlock', 'Continuous']
    .filter(name => !existing.has(name.toLowerCase()))
    .map(name => ({ value: name, label: name }))
  return [...specials, ...options]
})

/**
 * Applies a palette edit to the selected entities as one undoable edit.
 */
function handleUpdateProperty(update: MlEntityPropertyUpdate) {
  if (!propertiesEditable.value) return
  const doc = AcApDocManager.instance.curDocument
  if (!doc) return
  const ids = mlResolvePropertyEditTargets(propertyRows.value.ids, update)
  if (ids.length === 0) return
  doc.entityService.setEntityProperty(
    ids,
    update.groupName,
    update.propertyName,
    update.newValue
  )
  // Values the entity rejected or normalized must show as stored.
  bumpDatabaseRevision()
}

/**
 * Executes a block-editing quick action for the selected INSERT or ATTRIB.
 */
function handleBlockQuickAction(action: MlBlockQuickActionKind) {
  if (!propertiesEditable.value || propertyEntityLocked.value[0]) return
  const actions = selectedBlockActions.value
  const view = AcApDocManager.instance.curView
  if (!actions || !view) return

  view.selectionSet.clear()
  view.selectionSet.add(actions.targetObjectId)

  if (action === 'attedit') {
    AcApDocManager.instance.sendStringToExecute('attedit')
    return
  }
  if (action === 'refedit') {
    AcApDocManager.instance.sendStringToExecute('refedit')
    return
  }
  if (action === 'bedit') {
    if (!actions.editableBlockName) return
    acapBlockEditSession.setPreferredBlockName(actions.editableBlockName)
    if (AcApDocManager.instance.lookupGlobalCmd('bedit')) {
      AcApDocManager.instance.sendStringToExecute('bedit')
    } else {
      AcApDocManager.instance.sendStringToExecute('-bedit')
    }
    return
  }
  if (action === 'explode') {
    AcApDocManager.instance.sendStringToExecute('explode')
  }
}
</script>

<style scoped>
.ml-layer-manager {
  left: var(--ml-palette-left);
  top: var(--ml-palette-top);
  width: var(--ml-palette-width);
  height: var(--ml-palette-height);
  max-width: var(--ml-palette-max-width);
  max-height: var(--ml-palette-max-height);
  z-index: 7;
}

.ml-tablet-palette-host {
  position: absolute;
  inset: 0;
  z-index: 44;
  pointer-events: none;
}

.ml-tablet-palette-sheet {
  pointer-events: auto;
  position: absolute;
  top: calc(54px + env(safe-area-inset-top, 0px));
  right: 12px;
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  width: min(440px, calc(100vw - 24px));
  max-width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 18px;
  background: var(--el-bg-color-overlay, #1d1e1f);
  color: var(--el-text-color-primary, #e5eaf3);
  border: 1px solid var(--el-border-color, #4c4d4f);
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.42);
}

.ml-tablet-palette-sheet.is-compact {
  width: min(340px, calc(100vw - 24px));
}

.ml-tablet-palette-sheet.has-top-dock {
  top: calc(var(--ml-tablet-top-dock-bottom, 100px) + env(safe-area-inset-top, 0px));
}

.ml-tablet-sheet-grabber {
  display: none;
}

.ml-tablet-sheet-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 10px 8px 10px;
  border-bottom: 1px solid var(--el-border-color-lighter, rgba(255, 255, 255, 0.1));
  flex-shrink: 0;
}

.ml-tablet-sheet-tabs-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.ml-tablet-sheet-tabs {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 0 2px;
  overflow-x: auto;
  scrollbar-width: none;
}

.ml-tablet-sheet-tabs::-webkit-scrollbar {
  display: none;
}

.ml-tablet-sheet-tab {
  flex: 0 0 auto;
  height: 32px;
  padding: 0 11px;
  border: 1px solid var(--el-border-color-light, rgba(148, 163, 184, 0.25));
  border-radius: 16px;
  background: transparent;
  color: var(--el-text-color-regular, #cfd3dc);
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.ml-tablet-sheet-tab-nav {
  flex: 0 0 auto;
  width: 24px;
  height: 30px;
  padding: 0;
  border: 1px solid var(--el-border-color-light, rgba(148, 163, 184, 0.28));
  border-radius: 10px;
  background: var(--el-fill-color-light, rgba(148, 163, 184, 0.14));
  color: var(--el-text-color-primary, #e5eaf3);
  font-size: 16px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.ml-tablet-sheet-tab.is-active {
  background: var(--el-color-primary, #409eff);
  border-color: transparent;
  color: #fff;
}

.ml-tablet-sheet-close {
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 19px;
  background: var(--el-fill-color, rgba(148, 163, 184, 0.16));
  color: var(--el-text-color-primary, #e5eaf3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.ml-tablet-sheet-body {
  flex: 1;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

@media (max-width: 767px) {
  .ml-tablet-palette-host {
    pointer-events: auto;
    background: rgba(2, 6, 23, 0.42);
  }

  .ml-tablet-palette-sheet {
    top: auto;
    left: 8px;
    right: 8px;
    bottom: calc(8px + env(safe-area-inset-bottom, 0px));
    width: auto;
    height: min(68vh, calc(100% - 64px));
    border-radius: 20px;
  }

  .ml-tablet-palette-sheet.has-top-dock,
  .ml-tablet-palette-sheet.is-compact {
    top: auto;
    width: auto;
  }

  .ml-tablet-palette-sheet.is-compact {
    height: min(52vh, calc(100% - 64px));
  }

  .ml-tablet-sheet-grabber {
    display: block;
    width: 40px;
    height: 4px;
    border-radius: 2px;
    background: rgba(148, 163, 184, 0.4);
    margin: 8px auto 0;
    flex-shrink: 0;
  }
}
</style>
