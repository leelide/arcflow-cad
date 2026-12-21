<template>
  <el-tooltip :content="t('main.statusBar.cannoscale.tooltip')" :hide-after="0">
    <el-dropdown
      class="ml-cannoscale-dropdown"
      trigger="click"
      @command="handleCommand"
    >
      <el-button class="ml-cannoscale-button" text>
        {{ currentScale }}
      </el-button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item
            v-for="scale in scaleOptions"
            :key="scale"
            :command="scale"
            :icon="scale === currentScale ? Check : undefined"
          >
            {{ scale }}
          </el-dropdown-item>
          <el-dropdown-item divided command="__manage__">
            {{ t('main.statusBar.cannoscale.manageCustom') }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </el-tooltip>

  <el-dialog
    v-model="customDialogOpen"
    :title="t('main.statusBar.cannoscale.dialogTitle')"
    width="400px"
    append-to-body
  >
    <div class="ml-cannoscale-dialog">
      <div class="ml-cannoscale-form">
        <el-input
          v-model="newScaleName"
          size="small"
          :placeholder="t('main.statusBar.cannoscale.scaleName')"
          @input="syncUnitsFromName"
        />
        <div class="ml-cannoscale-ratio-row">
          <label>
            <span>{{ t('main.statusBar.cannoscale.paperUnits') }}</span>
            <el-input-number
              v-model="newPaperUnits"
              size="small"
              :min="0.001"
              :precision="3"
              controls-position="right"
            />
          </label>
          <span class="ml-cannoscale-colon">:</span>
          <label>
            <span>{{ t('main.statusBar.cannoscale.drawingUnits') }}</span>
            <el-input-number
              v-model="newDrawingUnits"
              size="small"
              :min="0.001"
              :precision="3"
              controls-position="right"
            />
          </label>
          <el-button type="primary" size="small" @click="addCustomScale">
            {{ t('main.statusBar.cannoscale.addScale') }}
          </el-button>
        </div>
      </div>

      <ul class="ml-cannoscale-list">
        <li
          v-for="scale in scaleOptions"
          :key="scale"
          class="ml-cannoscale-list-item"
          :class="{ 'is-active': scale === currentScale }"
        >
          <span class="ml-cannoscale-list-name" @click="selectAndClose(scale)">
            {{ scale }}
          </span>
          <el-button
            v-if="scale !== '1:1' && scale !== currentScale"
            text
            type="danger"
            size="small"
            @click="deleteScale(scale)"
          >
            {{ t('main.statusBar.cannoscale.deleteScale') }}
          </el-button>
        </li>
      </ul>
    </div>
  </el-dialog>
</template>

<script lang="ts" setup>
import { Check } from '@element-plus/icons-vue'
import { AcApDocManager, acapRunDatabaseEdit } from '@mlightcad/cad-simple-viewer'
import {
  acdbEnsureNamedScale,
  acdbListAnnotationScales,
  AcDbSystemVariables,
  AcDbSysVarManager
} from '@mlightcad/data-model'
import {
  ElButton,
  ElDialog,
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
  ElInput,
  ElInputNumber,
  ElMessage,
  ElTooltip
} from 'element-plus'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useSystemVars } from '../../composable/useSystemVars'

const { t } = useI18n()
const systemVars = useSystemVars(AcApDocManager.instance)
const scaleOptions = ref<string[]>(['1:1'])

const refreshScales = () => {
  const db = AcApDocManager.instance.curDocument.database
  scaleOptions.value = acdbListAnnotationScales(db).map(s => s.scaleName)
  if (
    systemVars.cannoscale &&
    !scaleOptions.value.includes(systemVars.cannoscale)
  ) {
    scaleOptions.value = [systemVars.cannoscale, ...scaleOptions.value]
  }
}

refreshScales()

watch(
  () => AcApDocManager.instance.curDocument,
  () => refreshScales()
)

AcApDocManager.instance.events.documentActivated.addEventListener(() => {
  refreshScales()
})

const currentScale = computed(() => systemVars.cannoscale || '1:1')
const customDialogOpen = ref(false)
const newScaleName = ref('')
const newPaperUnits = ref(1)
const newDrawingUnits = ref(25)

const handleCommand = (scaleName: string) => {
  if (scaleName === '__manage__') {
    refreshScales()
    customDialogOpen.value = true
    return
  }
  const database = AcApDocManager.instance.curDocument.database
  AcDbSysVarManager.instance().setVar(
    AcDbSystemVariables.CANNOSCALE,
    scaleName,
    database
  )
}

function syncUnitsFromName(value: string) {
  const match = /^\s*(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)\s*$/.exec(value)
  if (!match) return
  const paper = Number(match[1])
  const drawing = Number(match[2])
  if (paper > 0 && drawing > 0) {
    newPaperUnits.value = paper
    newDrawingUnits.value = drawing
  }
}

function addCustomScale() {
  const db = AcApDocManager.instance.curDocument?.database
  const name = newScaleName.value.trim()
  const paper = Number(newPaperUnits.value)
  const drawing = Number(newDrawingUnits.value)
  if (
    !db ||
    !name ||
    !Number.isFinite(paper) ||
    !Number.isFinite(drawing) ||
    paper <= 0 ||
    drawing <= 0
  ) {
    ElMessage.warning(t('main.statusBar.cannoscale.invalidScale'))
    return
  }

  acapRunDatabaseEdit(db, 'AnnotationScale', () => {
    const scale = acdbEnsureNamedScale(db, name, drawing)
    scale.paperUnits = paper
    scale.drawingUnits = drawing
  })
  AcDbSysVarManager.instance().setVar(
    AcDbSystemVariables.CANNOSCALE,
    name,
    db
  )
  newScaleName.value = ''
  refreshScales()
  ElMessage.success(t('main.statusBar.cannoscale.addedScale', { name }))
}

function deleteScale(scaleName: string) {
  const db = AcApDocManager.instance.curDocument?.database
  if (!db || scaleName === '1:1' || scaleName === currentScale.value) return
  acapRunDatabaseEdit(db, 'AnnotationScale', () => {
    db.objects.scale.remove(scaleName)
  })
  refreshScales()
}

function selectAndClose(scaleName: string) {
  handleCommand(scaleName)
  customDialogOpen.value = false
}
</script>

<style scoped>
.ml-cannoscale-dropdown {
  display: inline-flex;
  vertical-align: middle;
  height: var(--ml-status-bar-height, 30px);
}

.ml-cannoscale-button {
  border: none;
  padding: 0 8px;
  cursor: pointer;
  min-width: 40px;
  width: auto;
  height: var(--ml-status-bar-height, 30px);
  background-color: transparent;
  border-radius: 0;
  font-variant-numeric: tabular-nums;
  font-size: 12px;
  color: var(--el-text-color-regular);
}

.ml-cannoscale-button:hover,
.ml-cannoscale-button:focus,
.ml-cannoscale-button:focus-visible {
  background-color: transparent !important;
  border-color: transparent !important;
  color: var(--el-color-primary);
}

.ml-cannoscale-dialog {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ml-cannoscale-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ml-cannoscale-ratio-row {
  display: flex;
  align-items: flex-end;
  gap: 6px;
}

.ml-cannoscale-ratio-row label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  flex: 1;
  min-width: 0;
}

.ml-cannoscale-ratio-row :deep(.el-input-number) {
  width: 100%;
}

.ml-cannoscale-colon {
  padding-bottom: 6px;
  font-weight: 600;
}

.ml-cannoscale-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  max-height: 200px;
  overflow: auto;
}

.ml-cannoscale-list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 10px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.ml-cannoscale-list-item:last-child {
  border-bottom: 0;
}

.ml-cannoscale-list-item.is-active {
  background: var(--el-color-primary-light-9);
  font-weight: 600;
}

.ml-cannoscale-list-name {
  flex: 1;
  cursor: pointer;
}
</style>
