<template>
  <transition name="ml-tablet-drawer-fade">
    <div
      v-if="modelValue"
      class="ml-tablet-drawer-scrim"
      @pointerdown.self.prevent="close"
    >
      <aside
        class="ml-tablet-drawer"
        role="dialog"
        :aria-label="t('main.tablet.drawerTitle')"
      >
        <header class="ml-tablet-drawer-head">
          <div class="ml-tablet-drawer-titles">
            <div class="ml-tablet-drawer-title">
              {{ t('main.tablet.drawerTitle') }}
            </div>
            <div class="ml-tablet-drawer-subtitle">
              {{
                isWriteMode
                  ? t('main.tablet.drawerSubtitle')
                  : t('main.tablet.readOnlyHint')
              }}
            </div>
          </div>
          <button
            type="button"
            class="ml-tablet-drawer-close"
            :aria-label="t('main.tablet.close')"
            @click="close"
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
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </header>

        <nav class="ml-tablet-drawer-tabs" role="tablist">
          <button
            v-for="tab in visibleTabs"
            :key="tab.id"
            type="button"
            role="tab"
            class="ml-tablet-drawer-tab"
            :class="{ 'is-active': activeTab === tab.id }"
            :aria-selected="activeTab === tab.id"
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </nav>

        <div class="ml-tablet-drawer-body">
          <section
            v-for="group in activeGroups"
            :key="group.id"
            class="ml-tablet-drawer-group"
          >
            <div v-if="group.title" class="ml-tablet-drawer-group-title">
              {{ group.title }}
            </div>
            <div class="ml-tablet-drawer-grid">
              <button
                v-for="item in group.items"
                :key="item.id"
                type="button"
                class="ml-tablet-drawer-item"
                :class="{
                  'is-on': item.active === true,
                  'is-toggle': item.active !== undefined
                }"
                :disabled="item.disabled"
                :data-tool-id="item.id"
                @click="runItem(item)"
              >
                <span class="ml-tablet-drawer-item-label">{{ item.label }}</span>
                <span
                  v-if="item.active !== undefined"
                  class="ml-tablet-drawer-item-dot"
                  aria-hidden="true"
                />
              </button>
            </div>
          </section>

          <section
            v-if="activeTab === 'settings'"
            class="ml-tablet-drawer-guide"
          >
            <div class="ml-tablet-drawer-group-title">
              {{ t('main.tablet.gestureGuideTitle') }}
            </div>
            <p>{{ t('main.tablet.gestureGuideBody') }}</p>
          </section>
        </div>
      </aside>
    </div>
  </transition>
</template>

<script setup lang="ts">
import {
  AcApConvertToDxfCmd,
  AcApDocManager,
  AcApSettingManager,
  acapToggleGridEnabled,
  AcApUiRegistry,
  type AcApUiRibbonItem,
  AcEdOpenMode,
  POLARMODE_POLAR_TRACKING,
  togglePolarTracking
} from '@mlightcad/cad-simple-viewer'
import {
  acdbHasOsnapMode,
  AcDbOsnapMode,
  AcDbSystemVariables,
  AcDbSysVarManager
} from '@mlightcad/data-model'
import { useFullscreen } from '@vueuse/core'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { mlTranslatePluginText } from '../../app/pluginRibbon'
import {
  isDark,
  LOCALE_OPTIONS,
  toggleDark,
  useIsMobile,
  useLocale,
  useSettings,
  useSystemVars
} from '../../composable'

type TabId =
  | 'file'
  | 'draw'
  | 'modify'
  | 'blocksLayers'
  | 'viewMeasure'
  | 'settings'
  | 'plugins'

interface DrawerItem {
  id: string
  label: string
  /** Command string sent to {@link AcApDocManager.sendStringToExecute}. */
  command?: string
  /** Custom handler; takes precedence over {@link command}. */
  action?: () => void
  /** Requires Write open mode. */
  write?: boolean
  /** Hidden/disabled when export is disabled. */
  export?: boolean
  /** Toggle state; `undefined` means a normal action button. */
  active?: boolean
  /** Keep the drawer open after running (used by toggles). */
  keepOpen?: boolean
  disabled?: boolean
}

interface DrawerGroup {
  id: string
  title?: string
  items: DrawerItem[]
}

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    openMode?: AcEdOpenMode
  }>(),
  { openMode: AcEdOpenMode.Write }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const { t } = useI18n()
const features = useSettings()
const systemVars = useSystemVars(AcApDocManager.instance)
const { setUiMode } = useIsMobile()
const { currentLocale, setLocale } = useLocale()
const { isFullscreen, toggle: toggleFullscreen } = useFullscreen()

const activeTab = ref<TabId>('draw')
const isWriteMode = computed(() => props.openMode === AcEdOpenMode.Write)
const exportDisabled = computed(() => AcApDocManager.instance.disableExport)

const DEFAULT_OSNAP_MASK =
  AcDbOsnapMode.EndPoint |
  AcDbOsnapMode.MidPoint |
  AcDbOsnapMode.Center |
  AcDbOsnapMode.Intersection

const translatePluginKey = (key: string) => mlTranslatePluginText(key)

const actionLabels: Record<string, () => string> = {
  move: () => t('main.tablet.actions.move'),
  copy: () => t('main.tablet.actions.copy'),
  rotate: () => t('main.tablet.actions.rotate'),
  scale: () => t('main.tablet.actions.scale'),
  mirror: () => t('main.tablet.actions.mirror'),
  erase: () => t('main.tablet.actions.erase'),
  properties: () => t('main.tablet.actions.properties'),
  deselect: () => t('main.tablet.actions.deselect'),
  bedit: () => t('main.tablet.actions.bedit'),
  refedit: () => t('main.tablet.actions.refedit'),
  attedit: () => t('main.tablet.actions.attedit'),
  line: () => t('main.tablet.actions.line'),
  pline: () => t('main.tablet.actions.pline'),
  rectang: () => t('main.tablet.actions.rectang'),
  circle: () => t('main.tablet.actions.circle'),
  arc: () => t('main.tablet.actions.arc'),
  ellipse: () => t('main.tablet.actions.ellipse'),
  polygon: () => t('main.tablet.actions.polygon'),
  spline: () => t('main.tablet.actions.spline'),
  hatch: () => t('main.tablet.actions.hatch'),
  revcloud: () => t('main.tablet.actions.revcloud'),
  xline: () => t('main.tablet.actions.xline'),
  ray: () => t('main.tablet.actions.ray'),
  mline: () => t('main.tablet.actions.mline'),
  point: () => t('main.tablet.actions.point'),
  mtext: () => t('main.tablet.actions.mtext'),
  mleader: () => t('main.tablet.actions.mleader'),
  dimlinear: () => t('main.tablet.actions.dimlinear'),
  dimaligned: () => t('main.tablet.actions.dimaligned'),
  dimangular: () => t('main.tablet.actions.dimangular'),
  dimarc: () => t('main.tablet.actions.dimarc'),
  dimradius: () => t('main.tablet.actions.dimradius'),
  dimdiameter: () => t('main.tablet.actions.dimdiameter'),
  dimordinate: () => t('main.tablet.actions.dimordinate'),
  dimcontinue: () => t('main.tablet.actions.dimcontinue'),
  dimbaseline: () => t('main.tablet.actions.dimbaseline'),
  trim: () => t('main.tablet.actions.trim'),
  extend: () => t('main.tablet.actions.extend'),
  offset: () => t('main.tablet.actions.offset'),
  fillet: () => t('main.tablet.actions.fillet'),
  chamfer: () => t('main.tablet.actions.chamfer'),
  stretch: () => t('main.tablet.actions.stretch'),
  join: () => t('main.tablet.actions.join'),
  explode: () => t('main.tablet.actions.explode'),
  arrayrect: () => t('main.tablet.actions.arrayrect'),
  arraypolar: () => t('main.tablet.actions.arraypolar'),
  arraypath: () => t('main.tablet.actions.arraypath'),
  copyclip: () => t('main.tablet.actions.copyclip'),
  copybase: () => t('main.tablet.actions.copybase'),
  cutclip: () => t('main.tablet.actions.cutclip'),
  pasteclip: () => t('main.tablet.actions.pasteclip'),
  pasteblock: () => t('main.tablet.actions.pasteblock'),
  pasteorig: () => t('main.tablet.actions.pasteorig'),
  qnew: () => t('main.tablet.actions.qnew'),
  open: () => t('main.tablet.actions.open'),
  saveDxf: () => t('main.tablet.actions.saveDxf'),
  exportPdf: () => t('main.tablet.actions.exportPdf'),
  exportPng: () => t('main.tablet.actions.exportPng'),
  convert: () => t('main.tablet.actions.convert'),
  units: () => t('main.tablet.actions.units'),
  about: () => t('main.tablet.actions.about'),
  layer: () => t('main.tablet.actions.layer'),
  insert: () => t('main.tablet.actions.insert'),
  block: () => t('main.tablet.actions.block'),
  blocksPalette: () => t('main.tablet.actions.blocksPalette'),
  attdef: () => t('main.tablet.actions.attdef'),
  bsearch: () => t('main.tablet.actions.bsearch'),
  bdetect: () => t('main.tablet.actions.bdetect'),
  xref: () => t('main.tablet.actions.xref'),
  find: () => t('main.tablet.actions.find'),
  qselect: () => t('main.tablet.actions.qselect'),
  count: () => t('main.tablet.actions.count'),
  style: () => t('main.tablet.actions.style'),
  dimstyle: () => t('main.tablet.actions.dimstyle'),
  mleaderstyle: () => t('main.tablet.actions.mleaderstyle'),
  pan: () => t('main.tablet.actions.pan'),
  zoomExtents: () => t('main.tablet.actions.zoomExtents'),
  zoomWindow: () => t('main.tablet.actions.zoomWindow'),
  orbit3d: () => t('main.tablet.actions.orbit3d'),
  view: () => t('main.tablet.actions.view'),
  ucs: () => t('main.tablet.actions.ucs'),
  ucsman: () => t('main.tablet.actions.ucsman'),
  readingMode: () => t('main.tablet.actions.readingMode'),
  switchBg: () => t('main.tablet.actions.switchBg'),
  measureDist: () => t('main.tablet.actions.measureDist'),
  measureArea: () => t('main.tablet.actions.measureArea'),
  measureAngle: () => t('main.tablet.actions.measureAngle'),
  measureArc: () => t('main.tablet.actions.measureArc'),
  measurements: () => t('main.tablet.actions.measurements'),
  clearMeasures: () => t('main.tablet.actions.clearMeasures'),
  markup: () => t('main.tablet.actions.markup'),
  markupCloud: () => t('main.tablet.actions.markupCloud'),
  markupRect: () => t('main.tablet.actions.markupRect'),
  markupFreehand: () => t('main.tablet.actions.markupFreehand'),
  markupText: () => t('main.tablet.actions.markupText'),
  clearMarkups: () => t('main.tablet.actions.clearMarkups'),
  confirm: () => t('main.tablet.actions.confirm'),
  cancel: () => t('main.tablet.actions.cancel'),
  osnap: () => t('main.tablet.actions.osnap'),
  ortho: () => t('main.tablet.actions.ortho'),
  polar: () => t('main.tablet.actions.polar'),
  grid: () => t('main.tablet.actions.grid'),
  lineWidth: () => t('main.tablet.actions.lineWidth'),
  dynInput: () => t('main.tablet.actions.dynInput'),
  darkTheme: () => t('main.tablet.actions.darkTheme'),
  fullscreen: () => t('main.tablet.actions.fullscreen'),
  options: () => t('main.tablet.actions.options'),
  commandLine: () => t('main.tablet.actions.commandLine'),
  radialDisc: () => t('main.tablet.actions.radialDisc'),
  gestureShortcuts: () => t('main.tablet.actions.gestureShortcuts'),
  penOnly: () => t('main.tablet.actions.penOnly')
}

const a = (key: string) => actionLabels[key]?.() ?? key

const cmd = (
  id: string,
  command: string,
  extra: Partial<DrawerItem> = {}
): DrawerItem => ({ id, label: a(id), command, ...extra })

const close = () => emit('update:modelValue', false)

const currentDb = () => AcApDocManager.instance.curDocument?.database

function setSysVar(name: string, value: number) {
  const db = currentDb()
  if (db) AcDbSysVarManager.instance().setVar(name, value, db)
}

const osnapOn = computed(() => {
  const mask = features.osnapModes
  return [
    AcDbOsnapMode.EndPoint,
    AcDbOsnapMode.MidPoint,
    AcDbOsnapMode.Center,
    AcDbOsnapMode.Node,
    AcDbOsnapMode.Quadrant,
    AcDbOsnapMode.Intersection,
    AcDbOsnapMode.Insertion,
    AcDbOsnapMode.Nearest
  ].some(mode => acdbHasOsnapMode(mask, mode))
})

let lastOsnapMask = DEFAULT_OSNAP_MASK
function toggleOsnap() {
  if (osnapOn.value) {
    lastOsnapMask = features.osnapModes || DEFAULT_OSNAP_MASK
    AcApSettingManager.instance.osnapModes = 0
  } else {
    AcApSettingManager.instance.osnapModes = lastOsnapMask || DEFAULT_OSNAP_MASK
  }
}

const fileGroups = computed<DrawerGroup[]>(() => [
  {
    id: 'file',
    items: [
      cmd('qnew', 'qnew'),
      cmd('open', 'open'),
      cmd('saveDxf', 'cdxf', { export: true }),
      cmd('exportPdf', 'cpdf', { export: true }),
      cmd('exportPng', 'pngout', { export: true }),
      {
        id: 'convert',
        label: a('convert'),
        export: true,
        action: () =>
          new AcApConvertToDxfCmd().trigger(AcApDocManager.instance.context)
      },
      cmd('units', 'units'),
      cmd('about', 'about')
    ]
  }
])

const drawGroups = computed<DrawerGroup[]>(() => [
  {
    id: 'draw',
    title: t('main.tablet.tabs.draw'),
    items: [
      'line',
      'pline',
      'rectang',
      'circle',
      'arc',
      'ellipse',
      'polygon',
      'spline',
      'hatch',
      'revcloud',
      'xline',
      'ray',
      'mline',
      'point'
    ].map(id => cmd(id, id, { write: true }))
  },
  {
    id: 'annotate',
    items: [
      cmd('mtext', 'mtext', { write: true }),
      cmd('mleader', 'mleader', { write: true }),
      ...[
        'dimlinear',
        'dimaligned',
        'dimangular',
        'dimarc',
        'dimradius',
        'dimdiameter',
        'dimordinate',
        'dimcontinue',
        'dimbaseline'
      ].map(id => cmd(id, id, { write: true })),
      cmd('style', 'style', { write: true }),
      cmd('dimstyle', 'dimstyle', { write: true }),
      cmd('mleaderstyle', 'mleaderstyle', { write: true })
    ]
  }
])

const modifyGroups = computed<DrawerGroup[]>(() => [
  {
    id: 'modify',
    items: [
      'move',
      'copy',
      'rotate',
      'scale',
      'mirror',
      'erase',
      'trim',
      'extend',
      'offset',
      'fillet',
      'chamfer',
      'stretch',
      'join',
      'explode',
      'arrayrect',
      'arraypolar',
      'arraypath'
    ].map(id => cmd(id, id, { write: true }))
  },
  {
    id: 'clipboard',
    items: [
      cmd('copyclip', 'copyclip'),
      cmd('copybase', 'copybase'),
      cmd('cutclip', 'cutclip', { write: true }),
      cmd('pasteclip', 'pasteclip', { write: true }),
      cmd('pasteblock', 'pasteblock', { write: true }),
      cmd('pasteorig', 'pasteorig', { write: true }),
      cmd('properties', 'properties')
    ]
  }
])

const blocksLayerGroups = computed<DrawerGroup[]>(() => [
  {
    id: 'blocks',
    items: [
      cmd('layer', 'layer'),
      cmd('blocksPalette', 'blockspalette'),
      cmd('insert', 'insert', { write: true }),
      cmd('block', 'block', { write: true }),
      cmd('bedit', 'bedit', { write: true }),
      cmd('refedit', 'refedit', { write: true }),
      cmd('attdef', 'attdef', { write: true }),
      cmd('attedit', 'attedit', { write: true }),
      cmd('bsearch', 'bsearch'),
      cmd('bdetect', 'bdetect'),
      cmd('xref', 'xref'),
      cmd('find', 'find'),
      cmd('qselect', 'qselect'),
      cmd('count', 'countlist')
    ]
  }
])

const viewMeasureGroups = computed<DrawerGroup[]>(() => [
  {
    id: 'view',
    title: t('main.tablet.tabs.viewMeasure'),
    items: [
      cmd('pan', 'pan'),
      cmd('zoomExtents', 'zoom\nall'),
      cmd('zoomWindow', 'zoom\nw'),
      cmd('orbit3d', '3dorbit'),
      cmd('view', 'view'),
      cmd('ucs', 'ucs'),
      cmd('ucsman', 'ucsman'),
      cmd('readingMode', 'readingmode'),
      cmd('switchBg', 'switchbg')
    ]
  },
  {
    id: 'measure',
    items: [
      cmd('measureDist', 'measuredistance'),
      cmd('measureArea', 'measurearea'),
      cmd('measureAngle', 'measureangle'),
      cmd('measureArc', 'measurearc'),
      cmd('measurements', 'measurementpanel'),
      cmd('clearMeasures', 'clearmeasurements')
    ]
  },
  {
    id: 'markup',
    items: [
      cmd('markup', 'markuppanel'),
      cmd('markupCloud', 'markupcloud'),
      cmd('markupRect', 'markuprect'),
      cmd('markupFreehand', 'sketch', { write: true }),
      cmd('markupText', 'markuptext'),
      cmd('clearMarkups', 'clearmarkups')
    ]
  }
])

const settingsGroups = computed<DrawerGroup[]>(() => [
  {
    id: 'aids',
    title: t('main.tablet.sectionPrecision'),
    items: [
      {
        id: 'osnap',
        label: a('osnap'),
        active: osnapOn.value,
        keepOpen: true,
        action: toggleOsnap
      },
      {
        id: 'ortho',
        label: a('ortho'),
        active: Number(systemVars.orthomode ?? 0) !== 0,
        keepOpen: true,
        action: () =>
          setSysVar(
            AcDbSystemVariables.ORTHOMODE,
            Number(systemVars.orthomode ?? 0) !== 0 ? 0 : 1
          )
      },
      {
        id: 'polar',
        label: a('polar'),
        active:
          (Number(systemVars.polarmode ?? 0) & POLARMODE_POLAR_TRACKING) !== 0,
        keepOpen: true,
        action: () => {
          const db = currentDb()
          if (db) togglePolarTracking(db)
        }
      },
      {
        id: 'grid',
        label: a('grid'),
        active: features.gridEnabled,
        keepOpen: true,
        action: () => acapToggleGridEnabled(currentDb())
      },
      {
        id: 'lineWidth',
        label: a('lineWidth'),
        active: Number(systemVars.lwdisplay ?? 0) !== 0,
        keepOpen: true,
        action: () =>
          setSysVar(
            AcDbSystemVariables.LWDISPLAY,
            Number(systemVars.lwdisplay ?? 0) !== 0 ? 0 : 1
          )
      },
      {
        id: 'dynInput',
        label: a('dynInput'),
        active: Number(systemVars.dynmode ?? 0) > 0,
        keepOpen: true,
        action: () =>
          setSysVar(
            AcDbSystemVariables.DYNMODE,
            Number(systemVars.dynmode ?? 0) > 0 ? 0 : 3
          )
      }
    ]
  },
  {
    id: 'tablet',
    title: t('main.tablet.sectionQuickToggles'),
    items: [
      {
        id: 'radialDisc',
        label: a('radialDisc'),
        active: features.tabletRadialDiscEnabled,
        keepOpen: true,
        action: () => {
          AcApSettingManager.instance.tabletRadialDiscEnabled =
            !features.tabletRadialDiscEnabled
        }
      },
      {
        id: 'gestureShortcuts',
        label: a('gestureShortcuts'),
        active: features.tabletGestureShortcuts,
        keepOpen: true,
        action: () => {
          AcApSettingManager.instance.tabletGestureShortcuts =
            !features.tabletGestureShortcuts
        }
      },
      {
        id: 'penOnly',
        label: a('penOnly'),
        active: features.tabletPenOnlyMode,
        keepOpen: true,
        action: () => {
          AcApSettingManager.instance.tabletPenOnlyMode =
            !features.tabletPenOnlyMode
        }
      },
      {
        id: 'twoStepPick',
        label: a('twoStepPick'),
        active: features.tabletPenPickMode === 'two-step',
        keepOpen: true,
        action: () => {
          AcApSettingManager.instance.tabletPenPickMode =
            features.tabletPenPickMode === 'two-step'
              ? 'drag-release'
              : 'two-step'
        }
      },
      {
        id: 'topDockBar',
        label: a('topDockBar'),
        active: features.tabletDockPosition === 'top',
        keepOpen: true,
        action: () => {
          AcApSettingManager.instance.tabletDockPosition =
            features.tabletDockPosition === 'top' ? 'left' : 'top'
        }
      },
      {
        id: 'compactSheets',
        label: a('compactSheets'),
        active: features.tabletSheetCompact,
        keepOpen: true,
        action: () => {
          AcApSettingManager.instance.tabletSheetCompact =
            !features.tabletSheetCompact
        }
      },
      {
        id: 'commandLine',
        label: a('commandLine'),
        active: features.tabletFallbackCommandLine,
        action: () => {
          AcApSettingManager.instance.tabletFallbackCommandLine =
            !features.tabletFallbackCommandLine
        }
      },
      {
        id: 'darkTheme',
        label: a('darkTheme'),
        active: isDark.value,
        keepOpen: true,
        action: () => toggleDark()
      },
      {
        id: 'fullscreen',
        label: a('fullscreen'),
        active: isFullscreen.value,
        keepOpen: true,
        action: () => void toggleFullscreen()
      },
      ...LOCALE_OPTIONS.map(option => ({
        id: `locale-${option.locale}`,
        label: option.label,
        active: currentLocale.value === option.locale,
        keepOpen: true,
        action: () => setLocale(option.locale)
      })),
      cmd('options', 'options'),
      {
        id: 'desktopMode',
        label: t('main.tablet.desktopMode'),
        action: () => setUiMode('desktop')
      }
    ]
  }
])

function pluginItemLabel(item: AcApUiRibbonItem): string {
  if (item.label) return item.label
  if (item.labelKey) return translatePluginKey(item.labelKey)
  return item.id
}

const pluginGroups = computed<DrawerGroup[]>(() => {
  // Re-evaluate when the locale changes so labels stay translated.
  void currentLocale.value
  const groups: DrawerGroup[] = []
  for (const group of AcApUiRegistry.ribbonGroups()) {
    const items: DrawerItem[] = []
    const collect = (item: AcApUiRibbonItem) => {
      const children = [
        ...(item.children ?? []),
        ...(item.childrenProvider?.() ?? [])
      ]
      if (item.command || item.invoke) {
        items.push({
          id: `plugin-${item.id}`,
          label: pluginItemLabel(item),
          command: item.command,
          action: item.invoke ? () => void item.invoke?.() : undefined
        })
      }
      children.forEach(collect)
    }
    group.items.forEach(collect)
    if (items.length > 0) {
      groups.push({
        id: `plugin-group-${group.id}`,
        title: group.titleKey ? translatePluginKey(group.titleKey) : group.id,
        items
      })
    }
  }
  return groups
})

const visibleTabs = computed(() => {
  const tabs: { id: TabId; label: string }[] = [
    { id: 'draw', label: t('main.tablet.tabs.draw') },
    { id: 'modify', label: t('main.tablet.tabs.modify') },
    { id: 'blocksLayers', label: t('main.tablet.tabs.blocksLayers') },
    { id: 'viewMeasure', label: t('main.tablet.tabs.viewMeasure') },
    { id: 'file', label: t('main.tablet.tabs.file') },
    { id: 'settings', label: t('main.tablet.tabs.settings') }
  ]
  if (pluginGroups.value.length > 0) {
    tabs.push({ id: 'plugins', label: t('main.tablet.tabs.plugins') })
  }
  return tabs
})

function decorate(groups: DrawerGroup[]): DrawerGroup[] {
  return groups
    .map(group => ({
      ...group,
      items: group.items
        .filter(item => !(item.export && exportDisabled.value))
        .map(item => ({
          ...item,
          disabled: item.disabled || (item.write === true && !isWriteMode.value)
        }))
    }))
    .filter(group => group.items.length > 0)
}

const activeGroups = computed<DrawerGroup[]>(() => {
  switch (activeTab.value) {
    case 'file':
      return decorate(fileGroups.value)
    case 'modify':
      return decorate(modifyGroups.value)
    case 'blocksLayers':
      return decorate(blocksLayerGroups.value)
    case 'viewMeasure':
      return decorate(viewMeasureGroups.value)
    case 'settings':
      return decorate(settingsGroups.value)
    case 'plugins':
      return decorate(pluginGroups.value)
    default:
      return decorate(drawGroups.value)
  }
})

function runItem(item: DrawerItem) {
  if (item.disabled) return
  if (!item.keepOpen) close()
  if (item.action) {
    item.action()
    return
  }
  if (item.command) {
    AcApDocManager.instance.sendStringToExecute(item.command)
  }
}
</script>

<style scoped>
.ml-tablet-drawer-scrim {
  position: absolute;
  inset: 0;
  z-index: 60;
  background: rgba(6, 10, 18, 0.38);
  pointer-events: auto;
}

.ml-tablet-drawer {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: min(420px, 92vw);
  display: flex;
  flex-direction: column;
  background: var(--el-bg-color-overlay, rgba(22, 26, 36, 0.98));
  color: var(--el-text-color-primary, #e5e7eb);
  border-right: 1px solid var(--el-border-color-light, rgba(148, 163, 184, 0.2));
  box-shadow: 12px 0 32px rgba(0, 0, 0, 0.34);
  padding-top: env(safe-area-inset-top, 0px);
}

.ml-tablet-drawer-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 18px 18px 10px;
}

.ml-tablet-drawer-titles {
  flex: 1;
  min-width: 0;
}

.ml-tablet-drawer-title {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.ml-tablet-drawer-subtitle {
  margin-top: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary, #94a3b8);
}

.ml-tablet-drawer-close {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid var(--el-border-color, rgba(148, 163, 184, 0.3));
  background: transparent;
  color: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.ml-tablet-drawer-tabs {
  display: flex;
  gap: 6px;
  padding: 4px 18px 12px;
  overflow-x: auto;
  scrollbar-width: none;
}

.ml-tablet-drawer-tabs::-webkit-scrollbar {
  display: none;
}

.ml-tablet-drawer-tab {
  flex: 0 0 auto;
  height: 34px;
  padding: 0 14px;
  border-radius: 17px;
  border: 1px solid var(--el-border-color, rgba(148, 163, 184, 0.28));
  background: transparent;
  color: var(--el-text-color-regular, #cbd5e1);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.ml-tablet-drawer-tab.is-active {
  border-color: transparent;
  background: var(--el-color-primary, #08a5de);
  color: #fff;
}

.ml-tablet-drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 0 18px calc(24px + env(safe-area-inset-bottom, 0px));
  -webkit-overflow-scrolling: touch;
}

.ml-tablet-drawer-group + .ml-tablet-drawer-group {
  margin-top: 16px;
}

.ml-tablet-drawer-group-title {
  margin-bottom: 8px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--el-text-color-secondary, #94a3b8);
}

.ml-tablet-drawer-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: 8px;
}

.ml-tablet-drawer-item {
  position: relative;
  min-height: 46px;
  padding: 8px 10px;
  border-radius: 12px;
  border: 1px solid var(--el-border-color-lighter, rgba(148, 163, 184, 0.2));
  background: var(--el-fill-color-light, rgba(255, 255, 255, 0.04));
  color: inherit;
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition:
    background-color 0.14s ease,
    border-color 0.14s ease;
}

.ml-tablet-drawer-item:active:not(:disabled) {
  background: var(--el-color-primary-light-9, rgba(8, 165, 222, 0.16));
  border-color: var(--el-color-primary, #08a5de);
}

.ml-tablet-drawer-item:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

.ml-tablet-drawer-item-label {
  flex: 1;
  min-width: 0;
  line-height: 1.25;
}

.ml-tablet-drawer-item-dot {
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--el-border-color, rgba(148, 163, 184, 0.5));
}

.ml-tablet-drawer-item.is-on {
  border-color: var(--el-color-primary, #08a5de);
}

.ml-tablet-drawer-item.is-on .ml-tablet-drawer-item-dot {
  background: var(--el-color-primary, #08a5de);
  box-shadow: 0 0 0 3px rgba(8, 165, 222, 0.22);
}

.ml-tablet-drawer-guide {
  margin-top: 18px;
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--el-fill-color-light, rgba(255, 255, 255, 0.04));
  font-size: 12px;
  line-height: 1.6;
  color: var(--el-text-color-regular, #cbd5e1);
}

.ml-tablet-drawer-guide p {
  margin: 0;
}

.ml-tablet-drawer-fade-enter-active,
.ml-tablet-drawer-fade-leave-active {
  transition: opacity 0.18s ease;
}

.ml-tablet-drawer-fade-enter-active .ml-tablet-drawer,
.ml-tablet-drawer-fade-leave-active .ml-tablet-drawer {
  transition: transform 0.22s ease;
}

.ml-tablet-drawer-fade-enter-from,
.ml-tablet-drawer-fade-leave-to {
  opacity: 0;
}

.ml-tablet-drawer-fade-enter-from .ml-tablet-drawer,
.ml-tablet-drawer-fade-leave-to .ml-tablet-drawer {
  transform: translateX(-100%);
}
</style>
