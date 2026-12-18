<template>
  <el-popover
    v-model:visible="popoverVisible"
    placement="top-end"
    trigger="click"
    :width="264"
    @show="syncStateFromView"
  >
    <template #reference>
      <el-button
        class="ml-bg-color-button"
        :title="t('main.statusBar.bgColor.tooltip')"
      >
        <span
          class="ml-bg-color-button__swatch"
          :style="{ backgroundColor: activeSwatchHex }"
        />
      </el-button>
    </template>

    <div class="ml-bg-color-popover">
      <div class="ml-bg-color-popover__tabs">
        <el-button
          size="small"
          :type="targetSpace === 'model' ? 'primary' : 'default'"
          @click="targetSpace = 'model'"
        >
          {{ t('main.statusBar.bgColor.modelSpace') }}
        </el-button>
        <el-button
          size="small"
          :type="targetSpace === 'paper' ? 'primary' : 'default'"
          @click="targetSpace = 'paper'"
        >
          {{ t('main.statusBar.bgColor.paperSpace') }}
        </el-button>
      </div>

      <div class="ml-bg-color-popover__presets">
        <button
          v-for="preset in presets"
          :key="preset"
          type="button"
          class="ml-bg-color-popover__chip"
          :class="{ 'is-active': selectedRgb === preset }"
          :style="{ backgroundColor: rgbToHex(preset) }"
          :title="rgbToHex(preset)"
          @click="applyColor(preset)"
        />
      </div>

      <div class="ml-bg-color-popover__custom">
        <input
          type="color"
          class="ml-bg-color-popover__picker"
          :value="selectedHex"
          :aria-label="t('main.statusBar.bgColor.custom')"
          @input="onCustomColorInput"
        />
        <span class="ml-bg-color-popover__hex">{{ selectedHex }}</span>
        <el-button size="small" @click="applyColor(null)">
          {{ t('main.statusBar.bgColor.reset') }}
        </el-button>
      </div>

      <el-button
        size="small"
        class="ml-bg-color-popover__options"
        @click="openDisplayOptions"
      >
        {{ t('main.statusBar.bgColor.moreOptions') }}
      </el-button>
    </div>
  </el-popover>
</template>

<script lang="ts" setup>
import {
  AcApDocManager,
  AcApSettingManager,
  ACGI_MODEL_SPACE_BACKGROUND,
  ACGI_PAPER_SPACE_BACKGROUND,
  AcUiOptionsDialog,
  isModelSpaceDatabase,
  layoutBackgroundColorFromRgb,
  readLayoutBackgroundColor
} from '@mlightcad/cad-simple-viewer'
import { AcDbSystemVariables, AcDbSysVarManager } from '@mlightcad/data-model'
import { ElButton, ElPopover } from 'element-plus'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useLayouts, useSettings } from '../../composable'

type SpaceTarget = 'model' | 'paper'

const { t } = useI18n()
const features = useSettings()
const layouts = useLayouts(AcApDocManager.instance)

const presets = [0x000000, 0x212830, 0x2b2b2b, 0x1a2332, 0xf5f5f5, 0xffffff]

const popoverVisible = ref(false)
const targetSpace = ref<SpaceTarget>('model')
const modelLiveRgb = ref<number>(
  features.modelSpaceBgColor ?? ACGI_MODEL_SPACE_BACKGROUND
)
const paperLiveRgb = ref<number>(
  features.paperSpaceBgColor ?? ACGI_PAPER_SPACE_BACKGROUND
)
const activeIsModel = ref(true)

const rgbToHex = (rgb: number) =>
  `#${(rgb & 0xffffff).toString(16).padStart(6, '0')}`

const parseHex = (hex: string) => {
  const parsed = Number.parseInt(hex.replace(/^#/, ''), 16)
  return Number.isFinite(parsed) ? parsed & 0xffffff : 0
}

const selectedRgb = computed(() =>
  targetSpace.value === 'model' ? modelLiveRgb.value : paperLiveRgb.value
)
const selectedHex = computed(() => rgbToHex(selectedRgb.value))
const activeSwatchHex = computed(() =>
  rgbToHex(activeIsModel.value ? modelLiveRgb.value : paperLiveRgb.value)
)

const readCurrentColors = () => {
  const db = AcApDocManager.instance.curDocument?.database
  if (db) {
    activeIsModel.value = isModelSpaceDatabase(db)
    modelLiveRgb.value = readLayoutBackgroundColor(db, true)
    paperLiveRgb.value = readLayoutBackgroundColor(db, false)
  } else {
    modelLiveRgb.value =
      features.modelSpaceBgColor ?? ACGI_MODEL_SPACE_BACKGROUND
    paperLiveRgb.value =
      features.paperSpaceBgColor ?? ACGI_PAPER_SPACE_BACKGROUND
  }
}

const syncStateFromView = () => {
  readCurrentColors()
  targetSpace.value = activeIsModel.value ? 'model' : 'paper'
}

const applyColor = (rgb: number | null) => {
  const isModel = targetSpace.value === 'model'
  const fallback = isModel
    ? ACGI_MODEL_SPACE_BACKGROUND
    : ACGI_PAPER_SPACE_BACKGROUND
  const resolved = rgb ?? fallback

  if (isModel) {
    AcApSettingManager.instance.modelSpaceBgColor = rgb
    modelLiveRgb.value = resolved
  } else {
    AcApSettingManager.instance.paperSpaceBgColor = rgb
    paperLiveRgb.value = resolved
  }

  const db = AcApDocManager.instance.curDocument?.database
  if (db) {
    const sysVarName = isModel
      ? AcDbSystemVariables.MODELBKCOLOR
      : AcDbSystemVariables.PAPERBKCOLOR
    AcDbSysVarManager.instance().setVar(
      sysVarName,
      layoutBackgroundColorFromRgb(resolved),
      db
    )
  }
}

const onCustomColorInput = (event: Event) => {
  const target = event.target as HTMLInputElement | null
  if (!target) return
  applyColor(parseHex(target.value))
}

const openDisplayOptions = async () => {
  popoverVisible.value = false
  const db = AcApDocManager.instance.curDocument?.database
  if (!db) return
  const host = AcApDocManager.instance.curView?.container ?? document.body
  await AcUiOptionsDialog.open(host, db, 'display')
}

const handleSysVarChanged = (args: { name: string }) => {
  const lower = args.name.toLowerCase()
  if (
    lower === AcDbSystemVariables.MODELBKCOLOR.toLowerCase() ||
    lower === AcDbSystemVariables.PAPERBKCOLOR.toLowerCase()
  ) {
    readCurrentColors()
  }
}

watch(
  () => layouts,
  () => {
    readCurrentColors()
  },
  { deep: true }
)

onMounted(() => {
  readCurrentColors()
  AcDbSysVarManager.instance().events.sysVarChanged.addEventListener(
    handleSysVarChanged
  )
  AcApDocManager.instance.events.documentActivated.addEventListener(
    readCurrentColors
  )
})

onUnmounted(() => {
  AcDbSysVarManager.instance().events.sysVarChanged.removeEventListener(
    handleSysVarChanged
  )
  AcApDocManager.instance.events.documentActivated.removeEventListener(
    readCurrentColors
  )
})
</script>

<style scoped>
.ml-bg-color-button {
  border: none;
  padding: 0;
  cursor: pointer;
  width: 30px;
}

.ml-bg-color-button__swatch {
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 3px;
  border: 1px solid var(--el-text-color-secondary);
  box-sizing: border-box;
}

.ml-bg-color-popover {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ml-bg-color-popover__tabs {
  display: flex;
  gap: 6px;
}

.ml-bg-color-popover__tabs :deep(.el-button) {
  flex: 1;
  margin-left: 0;
}

.ml-bg-color-popover__presets {
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.ml-bg-color-popover__chip {
  width: 28px;
  height: 28px;
  border-radius: 4px;
  border: 1px solid var(--el-border-color-darker);
  cursor: pointer;
  padding: 0;
}

.ml-bg-color-popover__chip.is-active {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.ml-bg-color-popover__custom {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ml-bg-color-popover__picker {
  width: 36px;
  height: 26px;
  padding: 1px;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  background: transparent;
  cursor: pointer;
}

.ml-bg-color-popover__hex {
  flex: 1;
  font-size: 12px;
  font-family: monospace;
  color: var(--el-text-color-regular);
}

.ml-bg-color-popover__options {
  width: 100%;
  margin-left: 0;
}
</style>
