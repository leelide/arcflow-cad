<template>
  <div
    class="ml-entity-properties"
    :class="{
      'is-tablet-properties': isTabletMode,
      'is-compact': isTabletMode && features.tabletSheetCompact
    }"
  >
    <!-- Dropdown for multiple entities -->
    <div
      v-if="entityPropsList && entityPropsList.length > 1"
      class="ml-entity-selector"
    >
      <el-select
        v-model="selectedIndex"
        placeholder="Select Entity"
        style="width: 100%; margin-bottom: 0.5rem"
      >
        <el-option
          :label="
            t(
              'main.toolPalette.entityProperties.propertyPanel.multipleEntitySelected',
              { count: entityPropsList.length }
            )
          "
          :value="-1"
        />
        <el-option
          v-for="(item, idx) in entityPropsList"
          :key="idx"
          :label="item.type"
          :value="idx"
        />
      </el-select>
    </div>

    <!-- Quick Block Actions -->
    <div v-if="blockActions" class="ml-entity-block-actions">
      <el-button
        v-if="blockActions.hasAttributes"
        size="small"
        :disabled="!props.editable || editsLocked"
        @click="emit('block-action', 'attedit')"
      >
        {{ t('main.toolPalette.entityProperties.blockActions.editAttributes') }}
      </el-button>
      <el-button
        v-if="blockActions.canRefEdit"
        size="small"
        :disabled="!props.editable || editsLocked"
        @click="emit('block-action', 'refedit')"
      >
        {{ t('main.toolPalette.entityProperties.blockActions.editReference') }}
      </el-button>
      <el-button
        v-if="blockActions.editableBlockName"
        size="small"
        :disabled="!props.editable || editsLocked"
        @click="emit('block-action', 'bedit')"
      >
        {{ t('main.toolPalette.entityProperties.blockActions.editBlock') }}
      </el-button>
      <el-button
        v-if="blockActions.canExplode"
        size="small"
        :disabled="!props.editable || editsLocked"
        @click="emit('block-action', 'explode')"
      >
        {{ t('main.toolPalette.entityProperties.blockActions.explode') }}
      </el-button>
    </div>

    <!-- Properties Table -->
    <el-table
      v-if="tableRows.length"
      :data="tableRows"
      row-key="id"
      border
      default-expand-all
      :tree-props="{ children: 'children', hasChildren: 'children' }"
      :show-header="false"
      :span-method="spanMethod"
      class="ml-entity-properties-table"
    >
      <!-- Label -->
      <el-table-column
        prop="name"
        :show-overflow-tooltip="{ placement: 'top-start', showAfter: 2000 }"
      >
        <template #default="{ row }">
          <div class="ml-cell-container">
            <div :class="['ml-cell-label', { 'ml-group-row': row.isGroup }]">
              <strong v-if="row.isGroup">{{ entityPropName(row.name) }}</strong>
              <span v-else>{{ getPropertyName(row) }}</span>
            </div>
          </div>
        </template>
      </el-table-column>

      <!-- Value -->
      <el-table-column>
        <template #default="{ row }">
          <div
            class="ml-cell-value"
            v-if="!row.isGroup"
            :key="`${row.id}:${commitVersion}`"
          >
            <!-- ===== Readonly ===== -->
            <!-- Plain text only: no dropdown/editors (incl. disabled color). -->
            <template v-if="!isRowEditable(row)">
              <span
                :title="formatDisplayValue(row)"
                class="ml-readonly-value"
                @click="isTabletMode && copyReadonlyValue(row)"
                @dblclick="copyReadonlyValue(row)"
              >
                {{ formatDisplayValue(row) }}
              </span>
            </template>

            <!-- ===== Editable ===== -->
            <template v-else>
              <ml-hatch-pattern-dropdown
                v-if="isHatchPatternField(row)"
                :model-value="String(row.accessor.get() ?? '')"
                @update:modelValue="(v: string) => onPropertyChange(row, v)"
              />

              <el-select
                v-else-if="row.type === 'enum'"
                :model-value="row.accessor.get()"
                @change="(v: string | number) => onPropertyChange(row, v)"
              >
                <el-option
                  v-for="opt in row.options || []"
                  :key="String(opt.value)"
                  :label="formatEnumOptionLabel(opt.label)"
                  :value="opt.value"
                />
              </el-select>

              <div v-else-if="row.type === 'color'" class="ml-prop-color-wrap">
                <ml-color-dropdown
                  :model-value="row.accessor.get()"
                  @update:modelValue="
                    (v: AcCmColor | undefined) => onPropertyChange(row, v)
                  "
                />
                <div
                  v-if="isTabletMode"
                  class="ml-prop-color-swatches"
                  data-testid="prop-color-swatches"
                >
                  <button
                    v-for="sw in TABLET_COLOR_SWATCHES"
                    :key="sw.label"
                    type="button"
                    class="ml-prop-color-swatch"
                    :title="sw.label"
                    :style="{ background: sw.css }"
                    @click="applyColorSwatch(row, sw.aci)"
                  />
                </div>
              </div>

              <el-select
                v-else-if="row.type === 'layer'"
                :model-value="row.accessor.get()"
                filterable
                @change="(v: string) => onPropertyChange(row, v)"
              >
                <el-option
                  v-for="name in layerNames"
                  :key="name"
                  :label="name"
                  :value="name"
                />
              </el-select>

              <ml-line-type-select
                v-else-if="row.type === 'linetype'"
                :model-value="row.accessor.get()"
                :options="lineTypeOptions"
                @change="(v: string) => onPropertyChange(row, v)"
              />

              <ml-line-weight-select
                v-else-if="row.type === 'lineweight'"
                :model-value="row.accessor.get()"
                @change="(v: AcGiLineWeight) => onPropertyChange(row, v)"
              />

              <el-select
                v-else-if="row.type === 'transparency'"
                :model-value="transparencyKey(row.accessor.get())"
                filterable
                allow-create
                default-first-option
                @change="(v: string) => onTransparencyChange(row, v)"
              >
                <el-option
                  v-for="opt in transparencyOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>

              <el-switch
                v-else-if="row.type === 'boolean'"
                :model-value="!!row.accessor.get()"
                @change="
                  (v: string | number | boolean) => onPropertyChange(row, !!v)
                "
              />

              <template v-else-if="row.type === 'int'">
                <button
                  v-if="isTabletMode"
                  type="button"
                  class="ml-prop-num-trigger"
                  :data-testid="`prop-num-trigger-${row.name}`"
                  @click="openPropNumpad(row, true)"
                >
                  {{ formatDisplayValue(row) }}
                </button>
                <el-input-number
                  v-else
                  controls-position="right"
                  :model-value="row.accessor.get()"
                  :min="row.__min"
                  :max="row.__max"
                  :step="1"
                  :precision="0"
                  @change="
                    (v: number | undefined) => {
                      if (v == null) return
                      if (row.__isArrayIndex) {
                        row.accessor.set?.(v)
                      } else {
                        onPropertyChange(row, v)
                      }
                    }
                  "
                />
              </template>

              <template v-else-if="row.type === 'float'">
                <button
                  v-if="isTabletMode"
                  type="button"
                  class="ml-prop-num-trigger"
                  :data-testid="`prop-num-trigger-${row.name}`"
                  @click="openPropNumpad(row, false)"
                >
                  {{ formatDisplayValue(row) }}
                </button>
                <el-input-number
                  v-else
                  controls-position="right"
                  :model-value="row.accessor.get()"
                  :step="0.1"
                  :precision="3"
                  @change="
                    (v: number | undefined) => {
                      if (v != null) onPropertyChange(row, v)
                    }
                  "
                />
              </template>

              <!-- Commit on Enter/blur so one edit is one undo step. -->
              <el-input
                v-else
                :model-value="
                  drafts[row.id] ?? String(row.accessor.get() ?? '')
                "
                @update:modelValue="(v: string) => (drafts[row.id] = v)"
                @change="(v: string) => onPropertyChange(row, v)"
              />
            </template>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <div v-else class="ml-no-entity-selected">
      {{
        t('main.toolPalette.entityProperties.propertyPanel.noEntitySelected')
      }}
    </div>

    <!-- Built-in Tablet Visual Numpad for numeric property fields -->
    <div
      v-if="isTabletMode && activeNumpadRow"
      class="ml-prop-numpad"
      data-testid="prop-visual-numpad"
    >
      <div class="ml-prop-numpad-head">
        <span class="ml-prop-numpad-title">{{
          getPropertyName(activeNumpadRow)
        }}</span>
        <span class="ml-prop-numpad-display">{{ numpadBuffer || '0' }}</span>
        <button
          type="button"
          class="ml-prop-numpad-close"
          @click="closePropNumpad"
        >
          ✕
        </button>
      </div>
      <div class="ml-prop-numpad-grid">
        <button
          v-for="k in ['7', '8', '9', '⌫', '4', '5', '6', 'AC', '1', '2', '3', '±', '0', '.', '✓']"
          :key="k"
          type="button"
          class="ml-prop-numpad-key"
          :class="{
            'is-confirm': k === '✓',
            'is-fn': k === '⌫' || k === 'AC' || k === '±'
          }"
          @click="pressPropNumpadKey(k)"
        >
          {{ k }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  AcCmColor,
  AcCmColorMethod,
  AcCmTransparency,
  AcDbEntityProperties,
  AcDbEntityPropertyGroup,
  AcDbEntityRuntimeProperty,
  AcGiLineWeight,
  log
} from '@mlightcad/data-model'
import {
  ElButton,
  ElInput,
  ElInputNumber,
  ElMessage,
  ElOption,
  ElSelect,
  ElSwitch,
  ElTable,
  ElTableColumn
} from 'element-plus'
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useIsMobile, useSettings } from '../../composable'
import { colorName, entityPropEnum, entityPropName } from '../../locale'
import {
  MlColorDropdown,
  MlHatchPatternDropdown,
  MlLineTypeSelect,
  MlLineWeightSelect
} from '../common'
import type { LineTypeOption } from '../common/lineTypeOptions'
import type {
  MlBlockQuickActionKind,
  MlBlockQuickActions
} from './blockQuickActions'
import type { MlEntityPropertyUpdate } from './entityPropertyEdit'

const { t, te } = useI18n()
const { isTabletMode } = useIsMobile()
const features = useSettings()

/* ================= props / emits ================= */

const props = defineProps<{
  entityPropsList?: AcDbEntityProperties[] | null
  /** Whether properties may be edited at all (the document is writable). */
  editable?: boolean
  /**
   * Lock state aligned with `entityPropsList`.
   * The common row is read-only when any entry is locked. A single entity row
   * follows that entity.
   */
  entityLocked?: boolean[]
  /** Layer names offered by the layer editor. */
  layerNames?: string[]
  /** Line types offered by the linetype editor. */
  lineTypeOptions?: LineTypeOption[]
  /** Quick block-editing actions shown when a block or attribute is selected. */
  blockActions?: MlBlockQuickActions | null
}>()

const emit = defineEmits<{
  (e: 'update-property', payload: MlEntityPropertyUpdate): void
  (e: 'block-action', action: MlBlockQuickActionKind): void
}>()

/* ================= state ================= */

const selectedIndex = ref(-1)
const arrayIndexMap = ref<Record<string, number>>({})

/**
 * 🔑 Forces rebuild of array property rows
 */
const arrayRebuildVersion = ref(0)

/**
 * Bumped after every committed edit so value editors remount and show what
 * the entity really holds (an edit may be rejected or normalized).
 */
const commitVersion = ref(0)

/** Uncommitted text of string editors, keyed by row id. */
const drafts = reactive<Record<string, string | undefined>>({})

const layerNames = computed(() => props.layerNames ?? [])
const lineTypeOptions = computed(() => props.lineTypeOptions ?? [])

const editsLocked = computed(() => {
  const flags = props.entityLocked
  if (!flags?.length) return false
  const count = props.entityPropsList?.length ?? 0
  if (count <= 1) return !!flags[0]
  if (selectedIndex.value >= 0) return !!flags[selectedIndex.value]
  return flags.some(Boolean)
})

const activeEntityProperties = computed<AcDbEntityProperties | null>(() => {
  const list = props.entityPropsList
  if (!list?.length) return null

  return list.length === 1
    ? list[0]
    : selectedIndex.value >= 0
      ? list[selectedIndex.value]
      : findCommonProperties(list)
})

watch(
  () => props.entityPropsList?.length ?? 0,
  count => {
    if (selectedIndex.value >= count) selectedIndex.value = -1
  }
)

// Drafts belong to the rows of the entity they were typed for.
watch([activeEntityProperties, selectedIndex], () => {
  for (const key of Object.keys(drafts)) delete drafts[key]
})

/* ================= row types ================= */

interface MlDisplayRowBase {
  id: string
  name: string
  isGroup: boolean
}

type MlDisplayPropertyRow = MlDisplayRowBase &
  AcDbEntityRuntimeProperty & {
    __groupName?: string
    __min?: number
    __max?: number
    __isArrayIndex?: boolean
    /** Set on rows that edit one field of one array item. */
    __arrayItem?: {
      property: AcDbEntityRuntimeProperty
      index: number
    }
  }

type MlDisplayGroupRow = MlDisplayRowBase & {
  isGroup: true
  children: MlDisplayPropertyRow[]
}

type MlDisplayRow = MlDisplayGroupRow | MlDisplayPropertyRow

/* ================= helpers ================= */

function isArrayProperty(p: AcDbEntityRuntimeProperty): boolean {
  return p.type === 'array' && !!p.itemSchema
}

function arrayKey(group: string, prop: string) {
  return `${group}.${prop}`
}

/**
 * Whether a row shows an editor. Array index rows only page through items,
 * so they stay usable even when editing is not allowed.
 */
function isRowEditable(row: MlDisplayPropertyRow): boolean {
  if (row.__isArrayIndex) return true
  return (
    !!props.editable &&
    !editsLocked.value &&
    row.editable !== false &&
    (row.__arrayItem != null || row.accessor.set != null)
  )
}

/** Stable comparison key used to find values shared by all entities. */
function valueKey(value: unknown): unknown {
  return value != null && typeof value === 'object' ? String(value) : value
}

/* ================= transparency ================= */

const TRANSPARENCY_BY_LAYER = 'ByLayer'
const TRANSPARENCY_BY_BLOCK = 'ByBlock'

const transparencyOptions = computed(() => [
  { value: TRANSPARENCY_BY_LAYER, label: colorName(TRANSPARENCY_BY_LAYER) },
  { value: TRANSPARENCY_BY_BLOCK, label: colorName(TRANSPARENCY_BY_BLOCK) },
  ...[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map(value => ({
    value: String(value),
    label: String(value)
  }))
])

/** Editor value of a transparency: ByLayer, ByBlock or a 0–90 percentage. */
function transparencyKey(value: unknown): string {
  const transparency = value as AcCmTransparency | undefined
  if (!transparency || transparency.isByLayer) return TRANSPARENCY_BY_LAYER
  if (transparency.isByBlock) return TRANSPARENCY_BY_BLOCK
  return String(transparency.percentage ?? 0)
}

function onTransparencyChange(row: MlDisplayPropertyRow, value: string) {
  const text = String(value).trim()
  if (text === TRANSPARENCY_BY_LAYER || text === TRANSPARENCY_BY_BLOCK) {
    onPropertyChange(row, AcCmTransparency.fromString(text))
    return
  }
  const percentage = Number(text)
  // AutoCAD accepts 0–90 percent.
  if (!Number.isFinite(percentage) || percentage < 0 || percentage > 90) {
    commitVersion.value++
    return
  }
  const transparency = new AcCmTransparency()
  transparency.percentage = Math.round(percentage)
  onPropertyChange(row, transparency)
}

/* ================= formatting ================= */

function getPropertyName(row: MlDisplayPropertyRow): string {
  return row.skipTranslation ? row.name : entityPropName(row.name)
}

function formatEnumOptionLabel(label: string): string {
  if (!label) return ''
  return te(`entity.enum.${label}`) ? entityPropEnum(label) : label
}

function formatDisplayValue(row: MlDisplayPropertyRow): string {
  const v = row.accessor.get()
  switch (row.type) {
    case 'boolean':
      return v ? 'True' : 'False'
    case 'enum':
      return formatEnumOptionLabel(
        row.options?.find(o => o.value === v)?.label ?? ''
      )
    case 'color':
      return v ? (v as AcCmColor).toString() : ''
    case 'lineweight':
      return AcGiLineWeight[v as number]
    case 'transparency': {
      const key = transparencyKey(v)
      return key === TRANSPARENCY_BY_LAYER || key === TRANSPARENCY_BY_BLOCK
        ? colorName(key)
        : key
    }
    default:
      return v != null ? String(v) : ''
  }
}

async function copyReadonlyValue(row: MlDisplayPropertyRow) {
  const value = formatDisplayValue(row)

  try {
    await navigator.clipboard.writeText(value)
    ElMessage({
      message: t(
        'main.toolPalette.entityProperties.propertyPanel.propValCopied'
      ),
      grouping: true,
      type: 'success'
    })
  } catch (e) {
    log.error(e)
    ElMessage({
      message: t(
        'main.toolPalette.entityProperties.propertyPanel.failedToCopyPropVal'
      ),
      grouping: true,
      type: 'error'
    })
  }
}

/* ================= rows ================= */

const tableRows = computed<MlDisplayRow[]>(() => {
  // 🔑 dependency to force rebuild when array index changes
  arrayRebuildVersion.value

  const entity = activeEntityProperties.value
  if (!entity) return []
  return expandEntity(entity)
})

function isHatchPatternField(row: MlDisplayPropertyRow) {
  if (row.__isArrayIndex) return false
  if (activeEntityProperties.value?.type.toLowerCase() !== 'hatch') return false
  const propertyName = row.name.toLowerCase()
  return propertyName === 'patternname' || propertyName === 'pattern'
}

function expandEntity(entity: AcDbEntityProperties): MlDisplayRow[] {
  return entity.groups.map((group, gi) => {
    const children: MlDisplayPropertyRow[] = []

    group.properties.forEach((prop, pi) => {
      if (!isArrayProperty(prop)) {
        children.push({
          ...prop,
          id: `g-${gi}-p-${pi}`,
          isGroup: false,
          __groupName: group.groupName
        })
        return
      }

      const arr = prop.accessor.get() as unknown[]
      const key = arrayKey(group.groupName, prop.name)

      if (!arrayIndexMap.value[key]) arrayIndexMap.value[key] = 1

      arrayIndexMap.value[key] = Math.min(
        Math.max(1, arrayIndexMap.value[key]),
        arr.length
      )

      /* ===== index row (always editable) ===== */
      children.push({
        id: `g-${gi}-p-${pi}-index`,
        name: prop.name,
        type: 'int',
        editable: true,
        isGroup: false,
        __groupName: group.groupName,
        __isArrayIndex: true,
        __min: 1,
        __max: arr.length,
        accessor: {
          get: () => arrayIndexMap.value[key],
          set: (v: number) => {
            const newIndex = Math.min(Math.max(1, v), arr.length)
            if (arrayIndexMap.value[key] !== newIndex) {
              arrayIndexMap.value[key] = newIndex
              arrayRebuildVersion.value++ // 🔥 force rebuild
            }
          }
        }
      } as MlDisplayPropertyRow)

      const itemIndex = arrayIndexMap.value[key] - 1
      const element = arr[itemIndex] as Record<string, unknown>
      if (!element) return

      /* ===== element property rows ===== */
      if (prop.itemSchema) {
        for (const itemProp of prop.itemSchema.properties) {
          children.push({
            id: `g-${gi}-p-${pi}-${itemProp.name}`,
            name: itemProp.name,
            type: itemProp.type,
            options: itemProp.options,
            editable: !!prop.accessor.set && itemProp.editable !== false,
            isGroup: false,
            __groupName: group.groupName,
            __arrayItem: { property: prop, index: itemIndex },
            accessor: {
              get: () => element[itemProp.name]
            }
          })
        }
      }
    })

    return {
      id: `group-${gi}`,
      name: group.groupName,
      isGroup: true,
      children
    }
  })
}

/* ================= common props ================= */

function findCommonProperties(
  list: AcDbEntityProperties[]
): AcDbEntityProperties {
  const first = list[0]
  const groups: AcDbEntityPropertyGroup[] = []

  for (const g of first.groups) {
    const props: AcDbEntityRuntimeProperty[] = []

    for (const p of g.properties) {
      // Arrays are per entity; editing them for a selection makes no sense.
      if (p.type === 'array') continue
      const value = valueKey(p.accessor.get())
      const shared = list.every(ent => {
        const gp = ent.groups
          .find(x => x.groupName === g.groupName)
          ?.properties.find(x => x.name === p.name)
        return (
          gp &&
          gp.type === p.type &&
          (gp.editable !== false) === (p.editable !== false) &&
          valueKey(gp.accessor.get()) === value
        )
      })
      if (shared) props.push(p)
    }

    if (props.length) groups.push({ groupName: g.groupName, properties: props })
  }

  return { type: first.type, groups }
}

/**
 * span-method for group rows
 */
const spanMethod = ({
  row,
  columnIndex
}: {
  row: MlDisplayRow
  columnIndex: number
}) => {
  if (row.isGroup) {
    return columnIndex === 0 ? [1, 2] : [0, 0]
  }
  return [1, 1]
}

/**
 * Emits an edit. The palette never writes to entities itself: the owner
 * applies the change inside an undoable database edit.
 */
function onPropertyChange(row: MlDisplayPropertyRow, newValue: unknown) {
  delete drafts[row.id]
  commitVersion.value++
  if (!isRowEditable(row) || row.__isArrayIndex) return

  const entityIndex =
    (props.entityPropsList?.length ?? 0) > 1 ? selectedIndex.value : 0

  const arrayItem = row.__arrayItem
  if (arrayItem) {
    const items = (arrayItem.property.accessor.get() as unknown[]).map(item =>
      item != null && typeof item === 'object' ? { ...item } : item
    ) as Record<string, unknown>[]
    if (!items[arrayItem.index]) return
    items[arrayItem.index][row.name] = newValue
    emit('update-property', {
      groupName: row.__groupName ?? '',
      propertyName: arrayItem.property.name,
      newValue: items,
      entityIndex
    })
    return
  }

  emit('update-property', {
    groupName: row.__groupName ?? '',
    propertyName: row.name,
    newValue,
    entityIndex
  })
}

const TABLET_COLOR_SWATCHES: Array<{ label: string; aci: number | 'bylayer'; css: string }> = [
  { label: 'ByLayer', aci: 'bylayer', css: 'linear-gradient(135deg,#fff 50%,#475569 50%)' },
  { label: 'Red', aci: 1, css: '#ef4444' },
  { label: 'Yellow', aci: 2, css: '#eab308' },
  { label: 'Green', aci: 3, css: '#22c55e' },
  { label: 'Cyan', aci: 4, css: '#06b6d4' },
  { label: 'Blue', aci: 5, css: '#3b82f6' },
  { label: 'Magenta', aci: 6, css: '#d946ef' },
  { label: 'White', aci: 7, css: '#f8fafc' }
]

function applyColorSwatch(row: MlDisplayPropertyRow, aci: number | 'bylayer') {
  const color =
    aci === 'bylayer'
      ? new AcCmColor(AcCmColorMethod.ByLayer)
      : new AcCmColor(AcCmColorMethod.ByACI, aci)
  onPropertyChange(row, color)
}

const activeNumpadRow = ref<MlDisplayPropertyRow | null>(null)
const activeNumpadIsInt = ref(false)
const numpadBuffer = ref('')

function openPropNumpad(row: MlDisplayPropertyRow, isInt: boolean) {
  activeNumpadRow.value = row
  activeNumpadIsInt.value = isInt
  const raw = row.accessor.get()
  numpadBuffer.value =
    typeof raw === 'number' && Number.isFinite(raw) ? String(raw) : ''
}

function closePropNumpad() {
  activeNumpadRow.value = null
  numpadBuffer.value = ''
}

function pressPropNumpadKey(key: string) {
  if (key === 'AC') {
    numpadBuffer.value = ''
    return
  }
  if (key === '⌫') {
    numpadBuffer.value = numpadBuffer.value.slice(0, -1)
    return
  }
  if (key === '±') {
    if (numpadBuffer.value.startsWith('-')) {
      numpadBuffer.value = numpadBuffer.value.slice(1)
    } else if (numpadBuffer.value.length > 0) {
      numpadBuffer.value = `-${numpadBuffer.value}`
    } else {
      numpadBuffer.value = '-'
    }
    return
  }
  if (key === '.') {
    if (activeNumpadIsInt.value || numpadBuffer.value.includes('.')) return
    numpadBuffer.value = numpadBuffer.value ? `${numpadBuffer.value}.` : '0.'
    return
  }
  if (key === '✓') {
    const row = activeNumpadRow.value
    if (!row) return
    const parsed = Number(numpadBuffer.value)
    if (Number.isFinite(parsed)) {
      const value = activeNumpadIsInt.value ? Math.round(parsed) : parsed
      if (row.__isArrayIndex) {
        row.accessor.set?.(value)
      } else {
        onPropertyChange(row, value)
      }
    }
    closePropNumpad()
    return
  }
  numpadBuffer.value += key
}
</script>

<style scoped>
::v-deep(.el-table__placeholder) {
  width: 0px;
}

::v-deep(.el-table .cell) {
  display: flex;
}

::v-deep(.ml-cell-value > *) {
  width: 100%;
}

.ml-entity-properties {
  padding: 5px;
  flex: 1;
  min-height: 0;
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
  overflow-y: auto;
}

.ml-entity-properties-table {
  width: 100%;
  max-width: 100%;
}

.ml-entity-block-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.ml-entity-block-actions ::v-deep(.el-button + .el-button) {
  margin-left: 0;
}

.ml-entity-properties-table ::v-deep(.el-scrollbar__wrap) {
  overflow-x: hidden;
}

.ml-entity-properties-table ::v-deep(.el-scrollbar__bar.is-horizontal) {
  display: none;
}

.ml-cell-container {
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;
  line-height: 1;
}

.ml-cell-label {
  font-weight: normal;
  width: 100%;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ml-group-row {
  font-weight: 600;
}

.ml-cell-value {
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ml-readonly-value {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ml-no-entity-selected {
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
  font-style: italic;
  font-size: 0.875rem;
  padding: 0.5rem;
}

.ml-entity-properties.is-tablet-properties {
  padding: 10px 12px 18px;
}

.ml-entity-properties.is-tablet-properties .ml-entity-block-actions {
  gap: 8px;
  margin-bottom: 12px;
}

.ml-entity-properties.is-tablet-properties
  .ml-entity-block-actions
  :deep(.el-button) {
  min-height: 36px;
  padding: 0 12px;
  border-radius: 10px;
}

.ml-entity-properties.is-tablet-properties
  .ml-entity-properties-table
  :deep(.el-table__cell) {
  padding: 8px 6px;
}

.ml-entity-properties.is-tablet-properties .ml-cell-label {
  white-space: normal;
  line-height: 1.35;
  overflow-wrap: anywhere;
  font-size: 13px;
}

.ml-entity-properties.is-tablet-properties .ml-cell-value {
  font-size: 13px;
  white-space: normal;
}

.ml-entity-properties.is-tablet-properties
  .ml-cell-value
  :deep(.el-input__wrapper),
.ml-entity-properties.is-tablet-properties
  .ml-cell-value
  :deep(.el-select__wrapper),
.ml-entity-properties.is-tablet-properties
  .ml-cell-value
  :deep(.ml-lineweight-select__trigger) {
  min-height: 34px;
}

.ml-entity-properties.is-tablet-properties.is-compact {
  padding: 6px 8px 12px;
}

.ml-entity-properties.is-tablet-properties.is-compact
  .ml-entity-properties-table
  :deep(.el-table__cell) {
  padding: 5px 5px;
}

.ml-entity-properties.is-tablet-properties.is-compact .ml-cell-label,
.ml-entity-properties.is-tablet-properties.is-compact .ml-cell-value {
  font-size: 12px;
}

.ml-entity-properties.is-tablet-properties.is-compact
  .ml-cell-value
  :deep(.el-input__wrapper),
.ml-entity-properties.is-tablet-properties.is-compact
  .ml-cell-value
  :deep(.el-select__wrapper),
.ml-entity-properties.is-tablet-properties.is-compact
  .ml-cell-value
  :deep(.ml-lineweight-select__trigger) {
  min-height: 28px;
}

.ml-entity-properties.is-tablet-properties .ml-no-entity-selected {
  padding: 28px 16px;
  font-size: 14px;
}

.ml-prop-color-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.ml-prop-color-swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.ml-prop-color-swatch {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1px solid rgba(148, 163, 184, 0.55);
  cursor: pointer;
  padding: 0;
}

.ml-prop-num-trigger {
  width: 100%;
  min-height: 36px;
  padding: 4px 10px;
  text-align: left;
  border-radius: 6px;
  border: 1px solid var(--el-border-color, #4c4d4f);
  background: var(--el-fill-color-blank, transparent);
  color: var(--el-text-color-primary, inherit);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}

.ml-prop-numpad {
  position: sticky;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 20;
  margin-top: 8px;
  padding: 10px;
  border-radius: 12px;
  background: var(--el-bg-color-overlay, #1e2430);
  border: 1px solid var(--el-border-color, rgba(148, 163, 184, 0.3));
  box-shadow: 0 -6px 20px rgba(0, 0, 0, 0.28);
}

.ml-prop-numpad-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.ml-prop-numpad-title {
  font-size: 12px;
  color: var(--el-text-color-secondary, #94a3b8);
}

.ml-prop-numpad-display {
  flex: 1;
  text-align: right;
  font-size: 16px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.ml-prop-numpad-close {
  border: none;
  background: transparent;
  color: var(--el-text-color-secondary, #94a3b8);
  font-size: 15px;
  padding: 4px 6px;
  cursor: pointer;
}

.ml-prop-numpad-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}

.ml-prop-numpad-key {
  min-height: 38px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: rgba(148, 163, 184, 0.12);
  color: var(--el-text-color-primary, #f1f5f9);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}

.ml-prop-numpad-key.is-fn {
  background: rgba(148, 163, 184, 0.22);
}

.ml-prop-numpad-key.is-confirm {
  grid-column: span 2;
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}
</style>
