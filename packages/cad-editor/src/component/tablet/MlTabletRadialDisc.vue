<template>
  <div
    v-if="enabled"
    ref="hostRef"
    class="ml-tablet-disc-layer"
    :class="{ 'is-expanded': isExpanded }"
  >
    <!-- Scrim to close expanded wheel cleanly when tapping outside -->
    <div
      v-if="isExpanded"
      class="ml-tablet-disc-backdrop"
      @pointerdown.stop.prevent="closeDisc"
    />

    <!-- Anchored container positioned safely inside canvas viewport -->
    <div
      class="ml-tablet-disc-anchor"
      :class="[`is-mode-${activeDisc}`, { 'is-expanded': isExpanded }]"
      :style="anchorStyle"
    >
      <!-- Expanded radial petals -->
      <div v-if="isExpanded" class="ml-tablet-disc-ring" role="menu">
        <button
          v-for="(item, index) in visibleItems"
          :key="item.id"
          type="button"
          class="ml-tablet-disc-petal"
          :class="{
            'is-highlighted': hoveredIndex === index,
            'is-active': item.active === true,
            'is-danger': item.danger === true,
            'is-disabled': item.disabled === true
          }"
          :style="petalStyle(index, visibleItems.length)"
          :disabled="item.disabled"
          :data-petal-index="index"
          @click.stop="handlePetalClick(item)"
        >
          <span class="ml-tablet-disc-petal-icon" aria-hidden="true">
            <component :is="item.svgComponent" v-if="item.svgComponent" />
            <svg
              v-else
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path v-for="(d, idx) in item.paths ?? []" :key="idx" :d="d" />
            </svg>
          </span>
          <span class="ml-tablet-disc-petal-label">{{ item.label }}</span>
        </button>

        <!-- Manual A / B disc peek switch when idle or inspecting -->
        <button
          v-if="activeDisc !== 'command'"
          type="button"
          class="ml-tablet-disc-flip"
          :title="t('main.tablet.discToggleTitle')"
          @click.stop="toggleManualDisc"
        >
          {{ flipButtonLabel }}
        </button>
      </div>

      <!-- Floating center hub (tap = expand/collapse, drag = move, hold = mark menu) -->
      <button
        type="button"
        class="ml-tablet-disc-hub"
        :aria-expanded="isExpanded"
        :aria-label="t('main.tablet.discLabel')"
        :data-disc-mode="activeDisc"
        @pointerdown="onHubPointerDown"
        @pointermove="onHubPointerMove"
        @pointerup="onHubPointerUp"
        @pointercancel="onHubPointerCancel"
        @click.stop.prevent
      >
        <span class="ml-tablet-disc-hub-code">{{ hubCode }}</span>
        <span class="ml-tablet-disc-hub-caption">{{ hubCaption }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  AcApDocManager,
  AcApSettingManager,
  acapToggleGridEnabled,
  AcEdOpenMode,
  POLARMODE_POLAR_TRACKING,
  togglePolarTracking as togglePolarTrackingSysVar
} from '@mlightcad/cad-simple-viewer'
import {
  acdbHasOsnapMode,
  AcDbOsnapMode,
  AcDbSystemVariables,
  AcDbSysVarManager,
  acdbToggleOsnapMode
} from '@mlightcad/data-model'
import {
  type Component,
  computed,
  onMounted,
  onUnmounted,
  ref,
  watch
} from 'vue'
import { useI18n } from 'vue-i18n'

import { useSettings, useSystemVars } from '../../composable'
import { markComponentConfigRaw } from '../../composable/markComponentConfigRaw'
import {
  circle,
  commandLine,
  dynamicInput,
  grid,
  line,
  mirror,
  move,
  offset,
  orthoMode,
  osnap,
  polarTracking,
  polyline,
  properties,
  rect,
  scale,
  trim
} from '../../svg'
import { mlResolveBlockQuickActions } from '../palette/blockQuickActions'

export type MlTabletDiscMode = 'selection' | 'draw' | 'command'

interface DiscActionItem {
  id: string
  label: string
  svgComponent?: Component
  paths?: string[]
  active?: boolean
  danger?: boolean
  disabled?: boolean
  run: () => void
}

interface DiscPosition {
  x: number
  y: number
}

const props = withDefaults(
  defineProps<{
    openMode?: AcEdOpenMode
    dismissTick?: number
    suppressed?: boolean
  }>(),
  {
    openMode: AcEdOpenMode.Write,
    dismissTick: 0,
    suppressed: false
  }
)

const STORAGE_KEY = 'arcflow:tabletDiscPos:v1'
const HUB_SIZE = 56
const PETAL_RADIUS = 104
const EDGE_MARGIN_COLLAPSED = 16
const EDGE_MARGIN_EXPANDED = 148
const DRAG_THRESHOLD_PX = 8
const MARK_HOLD_MS = 230
const DEFAULT_OSNAP_MASK =
  AcDbOsnapMode.EndPoint |
  AcDbOsnapMode.MidPoint |
  AcDbOsnapMode.Center |
  AcDbOsnapMode.Intersection

const rawIcons = {
  circle: markComponentConfigRaw(circle),
  commandLine: markComponentConfigRaw(commandLine),
  dynamicInput: markComponentConfigRaw(dynamicInput),
  grid: markComponentConfigRaw(grid),
  line: markComponentConfigRaw(line),
  mirror: markComponentConfigRaw(mirror),
  move: markComponentConfigRaw(move),
  offset: markComponentConfigRaw(offset),
  orthoMode: markComponentConfigRaw(orthoMode),
  osnap: markComponentConfigRaw(osnap),
  polarTracking: markComponentConfigRaw(polarTracking),
  polyline: markComponentConfigRaw(polyline),
  properties: markComponentConfigRaw(properties),
  rect: markComponentConfigRaw(rect),
  scale: markComponentConfigRaw(scale),
  trim: markComponentConfigRaw(trim)
}

const ICON_PATHS: Record<string, string[]> = {
  copy: [
    'M8 8m0 2a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z',
    'M16 8v-2a2 2 0 0 0 -2 -2h-8a2 2 0 0 0 -2 2v8a2 2 0 0 0 2 2h2'
  ],
  rotate: ['M21 12a9 9 0 1 1 -3 -6.7l3 2.7', 'M21 4v4h-4'],
  erase: [
    'M4 7h16',
    'M10 11v6',
    'M14 11v6',
    'M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12',
    'M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3'
  ],
  deselect: ['M18 6L6 18', 'M6 6l12 12'],
  blockEdit: [
    'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z',
    'M12 12l8-4.5',
    'M12 12v9',
    'M12 12L4 7.5'
  ],
  measure: ['M3 16l10 -10l5 5l-10 10z', 'M9 10l2 2', 'M12 7l2 2'],
  zoomExtents: [
    'M4 9V4h5',
    'M20 9V4h-5',
    'M4 15v5h5',
    'M20 15v5h-5',
    'M9 9h6v6H9z'
  ],
  confirm: ['M5 13l4 4L19 7'],
  cancel: ['M18 6L6 18', 'M6 6l12 12']
}

const { t } = useI18n()
const features = useSettings()
const systemVars = useSystemVars(AcApDocManager.instance)

const hostRef = ref<HTMLElement | null>(null)
const isExpanded = ref(false)
const selectionCount = ref(0)
const transientSelected = ref(false)
const activeCommandCount = ref(0)
const manualDisc = ref<'selection' | 'draw' | null>(null)
const hoveredIndex = ref<number | null>(null)
const hubPosition = ref<DiscPosition>({ x: 0, y: 0 })
const hasCustomPosition = ref(false)

const enabled = computed(
  () => features.tabletRadialDiscEnabled && !props.suppressed
)
const isWriteMode = computed(() => props.openMode === AcEdOpenMode.Write)
const isCommandActive = computed(() => activeCommandCount.value > 0)
const effectiveSelectedCount = computed(() =>
  selectionCount.value > 0
    ? selectionCount.value
    : transientSelected.value
      ? 1
      : 0
)

const activeDisc = computed<MlTabletDiscMode>(() => {
  if (isCommandActive.value) return 'command'
  if (manualDisc.value) return manualDisc.value
  return effectiveSelectedCount.value > 0 ? 'selection' : 'draw'
})

const hubCode = computed(() => {
  if (activeDisc.value === 'selection') {
    return effectiveSelectedCount.value > 0
      ? `A·${effectiveSelectedCount.value}`
      : 'A'
  }
  if (activeDisc.value === 'command') return 'C'
  return 'B'
})

const hubCaption = computed(() => {
  if (activeDisc.value === 'selection') return t('main.tablet.discSelection')
  if (activeDisc.value === 'command') return t('main.tablet.discCommand')
  return t('main.tablet.discDraw')
})

const flipButtonLabel = computed(() =>
  activeDisc.value === 'selection'
    ? t('main.tablet.discBadgeB')
    : t('main.tablet.discBadgeA')
)

const hasAnyOsnap = computed(() => {
  const mask = features.osnapModes
  return (
    acdbHasOsnapMode(mask, AcDbOsnapMode.EndPoint) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.MidPoint) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Center) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Node) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Quadrant) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Intersection) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Insertion) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Nearest)
  )
})

const isOrthoOn = computed(() => Number(systemVars.orthomode ?? 0) !== 0)
const isPolarOn = computed(
  () => (Number(systemVars.polarmode ?? 0) & POLARMODE_POLAR_TRACKING) !== 0
)
const isDynOn = computed(() => Number(systemVars.dynmode ?? 0) > 0)

let cachedOsnapMask = DEFAULT_OSNAP_MASK

function executeCommand(cmd: string) {
  closeDisc()
  AcApDocManager.instance.sendStringToExecute(cmd)
}

function clearSelection() {
  closeDisc()
  const view = AcApDocManager.instance.curView
  view.selectionSet.clear()
  view.htmlTransientManager?.deselectAll?.()
  syncSelectionState()
}

function resolveSelectedBlockCommand(): {
  id: string
  label: string
  command: string
} | null {
  try {
    const doc = AcApDocManager.instance.curDocument
    const ids = AcApDocManager.instance.curView.selectionSet.ids
    if (!doc?.database || ids.length !== 1) return null
    const entity = doc.database.tables.blockTable.getEntityById(ids[0])
    if (!entity) return null
    const quick = mlResolveBlockQuickActions(doc.database, entity)
    if (!quick) return null
    if (quick.hasAttributes) {
      return {
        id: 'attedit',
        label: t('main.tablet.actions.attedit'),
        command: 'attedit'
      }
    }
    if (quick.editableBlockName) {
      return {
        id: 'bedit',
        label: t('main.tablet.actions.bedit'),
        command: 'bedit'
      }
    }
    if (quick.canRefEdit) {
      return {
        id: 'refedit',
        label: t('main.tablet.actions.refedit'),
        command: 'refedit'
      }
    }
  } catch {
    // Ignore when document is transitioning
  }
  return null
}

function toggleOsnap() {
  if (hasAnyOsnap.value) {
    cachedOsnapMask = features.osnapModes || DEFAULT_OSNAP_MASK
    features.osnapModes = 0
  } else {
    let next = cachedOsnapMask || DEFAULT_OSNAP_MASK
    if (next === 0) next = DEFAULT_OSNAP_MASK
    // Ensure Endpoint is toggled if mask had zero known flags
    if (!acdbHasOsnapMode(next, AcDbOsnapMode.EndPoint)) {
      next = acdbToggleOsnapMode(next, AcDbOsnapMode.EndPoint)
    }
    features.osnapModes = next
  }
  AcApSettingManager.instance.osnapModes = features.osnapModes
}

function toggleSysVarFlag(name: string, currentOn: boolean) {
  const db = AcApDocManager.instance.curDocument?.database
  if (!db) return
  AcDbSysVarManager.instance().setVar(name, currentOn ? 0 : 1, db)
}

const selectionDiscItems = computed<DiscActionItem[]>(() => {
  const writable = isWriteMode.value
  const blockAction = resolveSelectedBlockCommand()
  const items: DiscActionItem[] = [
    {
      id: 'move',
      label: t('main.tablet.actions.move'),
      svgComponent: rawIcons.move,
      disabled: !writable,
      run: () => executeCommand('move')
    },
    {
      id: 'copy',
      label: t('main.tablet.actions.copy'),
      paths: ICON_PATHS.copy,
      disabled: !writable,
      run: () => executeCommand('copy')
    },
    {
      id: 'rotate',
      label: t('main.tablet.actions.rotate'),
      paths: ICON_PATHS.rotate,
      disabled: !writable,
      run: () => executeCommand('rotate')
    },
    {
      id: 'scale',
      label: t('main.tablet.actions.scale'),
      svgComponent: rawIcons.scale,
      disabled: !writable,
      run: () => executeCommand('scale')
    },
    {
      id: 'mirror',
      label: t('main.tablet.actions.mirror'),
      svgComponent: rawIcons.mirror,
      disabled: !writable,
      run: () => executeCommand('mirror')
    },
    {
      id: 'properties',
      label: t('main.tablet.actions.properties'),
      svgComponent: rawIcons.properties,
      run: () => executeCommand('properties')
    },
    {
      id: 'erase',
      label: t('main.tablet.actions.erase'),
      paths: ICON_PATHS.erase,
      danger: true,
      disabled: !writable,
      run: () => executeCommand('erase')
    }
  ]

  if (blockAction && writable) {
    items.push({
      id: blockAction.id,
      label: blockAction.label,
      paths: ICON_PATHS.blockEdit,
      run: () => executeCommand(blockAction.command)
    })
  } else {
    items.push({
      id: 'deselect',
      label: t('main.tablet.actions.deselect'),
      paths: ICON_PATHS.deselect,
      run: () => clearSelection()
    })
  }

  return items
})

const drawDiscItems = computed<DiscActionItem[]>(() => {
  const writable = isWriteMode.value
  return [
    {
      id: 'line',
      label: t('main.tablet.actions.line'),
      svgComponent: rawIcons.line,
      disabled: !writable,
      run: () => executeCommand('line')
    },
    {
      id: 'pline',
      label: t('main.tablet.actions.pline'),
      svgComponent: rawIcons.polyline,
      disabled: !writable,
      run: () => executeCommand('pline')
    },
    {
      id: 'rectang',
      label: t('main.tablet.actions.rectang'),
      svgComponent: rawIcons.rect,
      disabled: !writable,
      run: () => executeCommand('rectang')
    },
    {
      id: 'circle',
      label: t('main.tablet.actions.circle'),
      svgComponent: rawIcons.circle,
      disabled: !writable,
      run: () => executeCommand('circle')
    },
    {
      id: 'trim',
      label: t('main.tablet.actions.trim'),
      svgComponent: rawIcons.trim,
      disabled: !writable,
      run: () => executeCommand('trim')
    },
    {
      id: 'offset',
      label: t('main.tablet.actions.offset'),
      svgComponent: rawIcons.offset,
      disabled: !writable,
      run: () => executeCommand('offset')
    },
    {
      id: 'measuredistance',
      label: t('main.tablet.actions.measureDist'),
      paths: ICON_PATHS.measure,
      run: () => executeCommand('measuredistance')
    },
    {
      id: 'zoom-extents',
      label: t('main.tablet.actions.zoomExtents'),
      paths: ICON_PATHS.zoomExtents,
      run: () => executeCommand('zoom\nall')
    }
  ]
})

const commandDiscItems = computed<DiscActionItem[]>(() => [
  {
    id: 'confirm',
    label: t('main.tablet.actions.confirm'),
    paths: ICON_PATHS.confirm,
    active: true,
    run: () => {
      closeDisc()
      AcApDocManager.instance.curView.editor.submitPromptText('')
    }
  },
  {
    id: 'osnap',
    label: t('main.tablet.actions.osnap'),
    svgComponent: rawIcons.osnap,
    active: hasAnyOsnap.value,
    run: () => toggleOsnap()
  },
  {
    id: 'ortho',
    label: t('main.tablet.actions.ortho'),
    svgComponent: rawIcons.orthoMode,
    active: isOrthoOn.value,
    run: () =>
      toggleSysVarFlag(AcDbSystemVariables.ORTHOMODE, isOrthoOn.value)
  },
  {
    id: 'polar',
    label: t('main.tablet.actions.polar'),
    svgComponent: rawIcons.polarTracking,
    active: isPolarOn.value,
    run: () => {
      const db = AcApDocManager.instance.curDocument?.database
      if (db) togglePolarTrackingSysVar(db)
    }
  },
  {
    id: 'grid',
    label: t('main.tablet.actions.grid'),
    svgComponent: rawIcons.grid,
    active: features.gridEnabled,
    run: () => {
      const db = AcApDocManager.instance.curDocument?.database
      acapToggleGridEnabled(db)
    }
  },
  {
    id: 'dynmode',
    label: t('main.tablet.actions.dynInput'),
    svgComponent: rawIcons.dynamicInput,
    active: isDynOn.value,
    run: () => {
      const db = AcApDocManager.instance.curDocument?.database
      if (!db) return
      AcDbSysVarManager.instance().setVar(
        AcDbSystemVariables.DYNMODE,
        isDynOn.value ? 0 : 3,
        db
      )
    }
  },
  {
    id: 'backup-cli',
    label: t('main.tablet.actions.commandLine'),
    svgComponent: rawIcons.commandLine,
    active: features.tabletFallbackCommandLine,
    run: () => {
      AcApSettingManager.instance.tabletFallbackCommandLine =
        !AcApSettingManager.instance.tabletFallbackCommandLine
      closeDisc()
    }
  },
  {
    id: 'cancel',
    label: t('main.tablet.actions.cancel'),
    paths: ICON_PATHS.cancel,
    danger: true,
    run: () => {
      closeDisc()
      AcApDocManager.instance.curView.editor.cancelActiveInput()
    }
  }
])

const visibleItems = computed<DiscActionItem[]>(() => {
  if (activeDisc.value === 'command') return commandDiscItems.value
  if (activeDisc.value === 'selection') return selectionDiscItems.value
  return drawDiscItems.value
})

function toggleManualDisc() {
  manualDisc.value = activeDisc.value === 'selection' ? 'draw' : 'selection'
}

function getViewportBounds(): { width: number; height: number } {
  const el = hostRef.value
  if (el && el.clientWidth > 0 && el.clientHeight > 0) {
    return { width: el.clientWidth, height: el.clientHeight }
  }
  return {
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768
  }
}

function clampPosition(pos: DiscPosition, margin: number): DiscPosition {
  const { width, height } = getViewportBounds()
  const minX = margin
  const maxX = Math.max(minX, width - margin - HUB_SIZE)
  const minY = margin
  const maxY = Math.max(minY, height - margin - HUB_SIZE)
  return {
    x: Math.round(Math.min(maxX, Math.max(minX, pos.x))),
    y: Math.round(Math.min(maxY, Math.max(minY, pos.y)))
  }
}

const displayPosition = computed<DiscPosition>(() => {
  const margin = isExpanded.value ? EDGE_MARGIN_EXPANDED : EDGE_MARGIN_COLLAPSED
  return clampPosition(hubPosition.value, margin)
})

const anchorStyle = computed(() => ({
  transform: `translate3d(${displayPosition.value.x}px, ${displayPosition.value.y}px, 0)`
}))

function petalStyle(index: number, total: number) {
  const angleDeg = -90 + (360 / Math.max(1, total)) * index
  const angleRad = (angleDeg * Math.PI) / 180
  const dx = Math.round(Math.cos(angleRad) * PETAL_RADIUS)
  const dy = Math.round(Math.sin(angleRad) * PETAL_RADIUS)
  return {
    '--ml-petal-x': `${dx}px`,
    '--ml-petal-y': `${dy}px`
  } as Record<string, string>
}

function loadSavedPosition() {
  const { width, height } = getViewportBounds()
  const fallback: DiscPosition = {
    x: Math.max(EDGE_MARGIN_COLLAPSED, width - HUB_SIZE - 24),
    y: Math.max(EDGE_MARGIN_COLLAPSED, height - HUB_SIZE - 104)
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DiscPosition>
      if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
        hubPosition.value = clampPosition(
          { x: parsed.x, y: parsed.y },
          EDGE_MARGIN_COLLAPSED
        )
        hasCustomPosition.value = true
        return
      }
    }
  } catch {
    // Ignore storage read issues
  }
  hubPosition.value = fallback
}

function savePosition(pos: DiscPosition) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pos))
  } catch {
    // Ignore quota failures
  }
}

function closeDisc() {
  isExpanded.value = false
  hoveredIndex.value = null
}

function handlePetalClick(item: DiscActionItem) {
  if (item.disabled) return
  item.run()
}

// Pointer drag / tap / press-drag mark-menu state
let activePointerId: number | null = null
let startClientX = 0
let startClientY = 0
let startHubX = 0
let startHubY = 0
let movedPastThreshold = false
let markMenuArmed = false
let markHoldTimer: ReturnType<typeof setTimeout> | null = null

function clearHoldTimer() {
  if (markHoldTimer != null) {
    clearTimeout(markHoldTimer)
    markHoldTimer = null
  }
}

function hitTestPetal(clientX: number, clientY: number): number | null {
  const { x, y } = displayPosition.value
  const hostRect = hostRef.value?.getBoundingClientRect()
  const originX = (hostRect?.left ?? 0) + x + HUB_SIZE / 2
  const originY = (hostRect?.top ?? 0) + y + HUB_SIZE / 2
  const dx = clientX - originX
  const dy = clientY - originY
  const dist = Math.hypot(dx, dy)
  if (dist < 46) return null

  const items = visibleItems.value
  if (items.length === 0) return null
  const step = 360 / items.length
  let deg = (Math.atan2(dy, dx) * 180) / Math.PI
  // Offset so -90 deg (top) maps to index 0
  deg = ((deg + 90 + step / 2) % 360 + 360) % 360
  return Math.floor(deg / step) % items.length
}

function onHubPointerDown(e: PointerEvent) {
  if (e.button !== 0 && e.pointerType === 'mouse') return
  e.preventDefault()
  e.stopPropagation()

  activePointerId = e.pointerId
  startClientX = e.clientX
  startClientY = e.clientY
  startHubX = hubPosition.value.x
  startHubY = hubPosition.value.y
  movedPastThreshold = false
  markMenuArmed = false
  hoveredIndex.value = null

  try {
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  } catch {
    // Ignore synthetic test events without capture
  }

  clearHoldTimer()
  if (!isExpanded.value) {
    markHoldTimer = setTimeout(() => {
      markHoldTimer = null
      if (activePointerId === e.pointerId && !movedPastThreshold) {
        markMenuArmed = true
        isExpanded.value = true
      }
    }, MARK_HOLD_MS)
  }
}

function onHubPointerMove(e: PointerEvent) {
  if (activePointerId !== e.pointerId) return
  const dx = e.clientX - startClientX
  const dy = e.clientY - startClientY
  if (!movedPastThreshold && Math.hypot(dx, dy) > DRAG_THRESHOLD_PX) {
    movedPastThreshold = true
    clearHoldTimer()
  }
  if (markMenuArmed) {
    hoveredIndex.value = hitTestPetal(e.clientX, e.clientY)
    return
  }
  if (movedPastThreshold && !isExpanded.value) {
    hasCustomPosition.value = true
    hubPosition.value = clampPosition(
      { x: startHubX + dx, y: startHubY + dy },
      EDGE_MARGIN_COLLAPSED
    )
  }
}

function finishPointerInteraction(e: PointerEvent, cancelled: boolean) {
  if (activePointerId !== e.pointerId) return
  clearHoldTimer()
  try {
    ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
  } catch {
    // Ignore synthetic events
  }

  const wasMarkMenu = markMenuArmed
  const wasDrag = movedPastThreshold
  const pickedIdx = hoveredIndex.value
  activePointerId = null
  markMenuArmed = false
  hoveredIndex.value = null

  if (cancelled) {
    if (wasMarkMenu) closeDisc()
    return
  }

  if (wasMarkMenu) {
    if (pickedIdx != null) {
      const target = visibleItems.value[pickedIdx]
      if (target && !target.disabled) {
        target.run()
        return
      }
    }
    closeDisc()
    return
  }

  if (wasDrag) {
    savePosition(hubPosition.value)
    return
  }

  // Clean tap on hub toggles expanded ring
  isExpanded.value = !isExpanded.value
}

function onHubPointerUp(e: PointerEvent) {
  finishPointerInteraction(e, false)
}

function onHubPointerCancel(e: PointerEvent) {
  finishPointerInteraction(e, true)
}

// Track CAD selection & active commands reactively
let boundView: AcApDocManager['curView'] | null = null
let resizeObserver: ResizeObserver | undefined

function syncSelectionState() {
  try {
    const view = AcApDocManager.instance.curView
    const count = view.selectionSet.count
    const hasHtmlSel = Boolean(view.htmlTransientManager?.hasSelection?.())
    const prevNonZero = effectiveSelectedCount.value > 0
    selectionCount.value = count
    transientSelected.value = hasHtmlSel
    const nextNonZero = count > 0 || hasHtmlSel
    if (prevNonZero !== nextNonZero) {
      manualDisc.value = null
    }
  } catch {
    selectionCount.value = 0
    transientSelected.value = false
  }
}

function onCommandWillStart() {
  activeCommandCount.value += 1
  manualDisc.value = null
  closeDisc()
}

function onCommandEnded() {
  activeCommandCount.value = Math.max(0, activeCommandCount.value - 1)
  syncSelectionState()
}

function unbindViewListeners() {
  if (!boundView) return
  boundView.selectionSet.events.selectionAdded.removeEventListener(
    syncSelectionState
  )
  boundView.selectionSet.events.selectionRemoved.removeEventListener(
    syncSelectionState
  )
  boundView.editor.events.commandWillStart.removeEventListener(onCommandWillStart)
  boundView.editor.events.commandEnded.removeEventListener(onCommandEnded)
  boundView = null
}

function bindViewListeners() {
  unbindViewListeners()
  try {
    const view = AcApDocManager.instance.curView
    boundView = view
    view.selectionSet.events.selectionAdded.addEventListener(syncSelectionState)
    view.selectionSet.events.selectionRemoved.addEventListener(syncSelectionState)
    view.editor.events.commandWillStart.addEventListener(onCommandWillStart)
    view.editor.events.commandEnded.addEventListener(onCommandEnded)
    syncSelectionState()
  } catch {
    // View may not be ready yet
  }
}

function handleDocumentActivated() {
  activeCommandCount.value = 0
  manualDisc.value = null
  closeDisc()
  bindViewListeners()
}

function handleWindowResize() {
  if (!hasCustomPosition.value) {
    loadSavedPosition()
    return
  }
  hubPosition.value = clampPosition(hubPosition.value, EDGE_MARGIN_COLLAPSED)
}

watch(
  () => props.dismissTick,
  () => closeDisc()
)

watch(
  () => props.suppressed,
  hidden => {
    if (hidden) closeDisc()
  }
)

onMounted(() => {
  loadSavedPosition()
  bindViewListeners()
  AcApDocManager.instance.events.documentActivated.addEventListener(
    handleDocumentActivated
  )
  window.addEventListener('resize', handleWindowResize)
  if (typeof ResizeObserver !== 'undefined' && hostRef.value) {
    resizeObserver = new ResizeObserver(handleWindowResize)
    resizeObserver.observe(hostRef.value)
  }
})

onUnmounted(() => {
  clearHoldTimer()
  unbindViewListeners()
  AcApDocManager.instance.events.documentActivated.removeEventListener(
    handleDocumentActivated
  )
  window.removeEventListener('resize', handleWindowResize)
  resizeObserver?.disconnect()
})
</script>

<style scoped>
.ml-tablet-disc-layer {
  position: absolute;
  inset: 0;
  z-index: 32;
  pointer-events: none;
  overflow: hidden;
}

.ml-tablet-disc-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: auto;
  background: rgba(8, 12, 20, 0.16);
  backdrop-filter: blur(1px);
}

.ml-tablet-disc-anchor {
  position: absolute;
  left: 0;
  top: 0;
  width: 56px;
  height: 56px;
  pointer-events: auto;
  touch-action: none;
}

.ml-tablet-disc-hub {
  position: relative;
  z-index: 3;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 1.5px solid rgba(8, 232, 222, 0.65);
  background: rgba(20, 24, 34, 0.88);
  color: #f1f5f9;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42);
  backdrop-filter: blur(14px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  user-select: none;
  -webkit-user-select: none;
  transition:
    transform 0.16s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.ml-tablet-disc-anchor.is-mode-selection .ml-tablet-disc-hub {
  border-color: rgba(245, 158, 11, 0.88);
  box-shadow:
    0 8px 24px rgba(0, 0, 0, 0.42),
    0 0 0 3px rgba(245, 158, 11, 0.18);
}

.ml-tablet-disc-anchor.is-mode-command .ml-tablet-disc-hub {
  border-color: rgba(56, 189, 248, 0.88);
  box-shadow:
    0 8px 24px rgba(0, 0, 0, 0.42),
    0 0 0 3px rgba(56, 189, 248, 0.18);
}

.ml-tablet-disc-anchor.is-expanded .ml-tablet-disc-hub {
  transform: scale(0.94);
}

.ml-tablet-disc-hub-code {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1.1;
  color: #08e8de;
}

.ml-tablet-disc-anchor.is-mode-selection .ml-tablet-disc-hub-code {
  color: #fbbf24;
}

.ml-tablet-disc-anchor.is-mode-command .ml-tablet-disc-hub-code {
  color: #38bdf8;
}

.ml-tablet-disc-hub-caption {
  margin-top: 2px;
  font-size: 9px;
  font-weight: 600;
  line-height: 1;
  color: rgba(226, 232, 240, 0.86);
  max-width: 48px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ml-tablet-disc-ring {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 0;
  height: 0;
  z-index: 2;
}

.ml-tablet-disc-ring::before {
  content: '';
  position: absolute;
  left: -136px;
  top: -136px;
  width: 272px;
  height: 272px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(15, 23, 42, 0.56) 28%,
    rgba(15, 23, 42, 0.34) 100%
  );
  border: 1px solid rgba(148, 163, 184, 0.2);
  pointer-events: none;
}

.ml-tablet-disc-petal {
  position: absolute;
  left: 0;
  top: 0;
  width: 60px;
  height: 54px;
  transform: translate(
    calc(-50% + var(--ml-petal-x, 0px)),
    calc(-50% + var(--ml-petal-y, 0px))
  );
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(22, 28, 40, 0.92);
  color: #e2e8f0;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.34);
  backdrop-filter: blur(12px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 4px;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  transition:
    transform 0.14s ease,
    border-color 0.14s ease,
    background-color 0.14s ease;
}

.ml-tablet-disc-petal:hover:not(:disabled),
.ml-tablet-disc-petal.is-highlighted:not(:disabled) {
  transform: translate(
      calc(-50% + var(--ml-petal-x, 0px)),
      calc(-50% + var(--ml-petal-y, 0px))
    )
    scale(1.1);
  border-color: rgba(8, 232, 222, 0.85);
  background: rgba(8, 232, 222, 0.2);
  color: #ffffff;
}

.ml-tablet-disc-petal.is-active {
  border-color: rgba(8, 232, 222, 0.85);
  background: rgba(8, 232, 222, 0.22);
  color: #08e8de;
}

.ml-tablet-disc-petal.is-danger {
  color: #fca5a5;
}

.ml-tablet-disc-petal.is-danger.is-highlighted,
.ml-tablet-disc-petal.is-danger:hover:not(:disabled) {
  border-color: rgba(248, 113, 113, 0.85);
  background: rgba(239, 68, 68, 0.24);
  color: #fecaca;
}

.ml-tablet-disc-petal.is-disabled,
.ml-tablet-disc-petal:disabled {
  opacity: 0.36;
  cursor: not-allowed;
}

.ml-tablet-disc-petal-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
}

.ml-tablet-disc-petal-icon svg {
  width: 18px;
  height: 18px;
}

.ml-tablet-disc-petal-label {
  font-size: 10px;
  font-weight: 600;
  line-height: 1.1;
  max-width: 56px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ml-tablet-disc-flip {
  position: absolute;
  left: 0;
  top: 44px;
  transform: translateX(-50%);
  height: 24px;
  padding: 0 9px;
  border-radius: 12px;
  border: 1px solid rgba(148, 163, 184, 0.32);
  background: rgba(15, 23, 42, 0.94);
  color: #cbd5e1;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  z-index: 4;
}

.ml-tablet-disc-flip:hover {
  border-color: rgba(8, 232, 222, 0.72);
  color: #08e8de;
}
</style>
