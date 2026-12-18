<template>
  <el-button-group class="ml-grid-button">
    <el-tooltip :content="tooltip" :hide-after="0">
      <el-button
        class="ml-grid-button__toggle"
        :icon="grid"
        :style="{ color: iconColor }"
        @click="toggleGrid"
      />
    </el-tooltip>
    <el-dropdown
      trigger="click"
      popper-class="ml-grid-button-popper"
      @command="handleCommand"
    >
      <el-button class="ml-grid-button__arrow">
        <el-icon>
          <ArrowDown />
        </el-icon>
      </el-button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item
            v-for="spacing in spacingPresets"
            :key="spacing"
            :command="`spacing:${spacing}`"
            :icon="isActiveSpacing(spacing) ? Check : undefined"
          >
            {{ formatSpacingLabel(spacing) }}
          </el-dropdown-item>
          <el-dropdown-item
            divided
            command="style:lines"
            :icon="features.gridStyle === 'lines' ? Check : undefined"
          >
            {{ t('main.statusBar.grid.styleLines') }}
          </el-dropdown-item>
          <el-dropdown-item
            command="style:dots"
            :icon="features.gridStyle === 'dots' ? Check : undefined"
          >
            {{ t('main.statusBar.grid.styleDots') }}
          </el-dropdown-item>
          <el-dropdown-item
            divided
            command="togglePaper"
            :icon="features.gridShowInPaperSpace ? Check : undefined"
          >
            {{ t('main.statusBar.grid.showInPaper') }}
          </el-dropdown-item>
          <el-dropdown-item divided command="settings">
            {{ t('main.statusBar.grid.settings') }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </el-button-group>
</template>

<script lang="ts" setup>
import { ArrowDown, Check } from '@element-plus/icons-vue'
import {
  AcApDocManager,
  acapSetGridSpacing,
  AcApSettingManager,
  acapToggleGridEnabled,
  AcUiOptionsDialog
} from '@mlightcad/cad-simple-viewer'
import {
  ElButton,
  ElButtonGroup,
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
  ElIcon,
  ElTooltip
} from 'element-plus'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useSettings } from '../../composable'
import { grid } from '../../svg'

const { t } = useI18n()
const features = useSettings()

const spacingPresets = [1, 5, 10, 50, 100, 500, 1000]

const iconColor = computed(() =>
  features.gridEnabled
    ? 'var(--el-color-primary)'
    : 'var(--el-text-color-regular)'
)

const tooltip = computed(() =>
  features.gridEnabled
    ? t('main.statusBar.grid.on')
    : t('main.statusBar.grid.off')
)

const isActiveSpacing = (spacing: number) =>
  Math.abs(features.gridSpacingX - spacing) < 1e-6 &&
  Math.abs(features.gridSpacingY - spacing) < 1e-6

const formatSpacingLabel = (spacing: number) =>
  t('main.statusBar.grid.spacingItem', { value: spacing })

const toggleGrid = () => {
  const db = AcApDocManager.instance.curDocument?.database
  acapToggleGridEnabled(db)
}

const handleCommand = async (command: string) => {
  const doc = AcApDocManager.instance.curDocument
  const db = doc?.database
  if (command.startsWith('spacing:')) {
    const val = Number(command.slice('spacing:'.length))
    if (Number.isFinite(val) && val > 0) {
      acapSetGridSpacing(val, val, db, true)
    }
    return
  }
  if (command === 'style:lines') {
    AcApSettingManager.instance.gridStyle = 'lines'
    return
  }
  if (command === 'style:dots') {
    AcApSettingManager.instance.gridStyle = 'dots'
    return
  }
  if (command === 'togglePaper') {
    AcApSettingManager.instance.gridShowInPaperSpace =
      !AcApSettingManager.instance.gridShowInPaperSpace
    return
  }
  if (command === 'settings') {
    if (!db) return
    const host = AcApDocManager.instance.curView?.container ?? document.body
    await AcUiOptionsDialog.open(host, db, 'grid')
  }
}
</script>

<style scoped>
.ml-grid-button {
  display: inline-flex;
  vertical-align: middle;
}

.ml-grid-button__toggle {
  border: none;
  padding: 0;
  cursor: pointer;
  width: 26px;
  height: var(--ml-status-bar-height, 30px);
}

.ml-grid-button__arrow {
  border: none;
  padding: 0;
  cursor: pointer;
  width: 10px;
  height: var(--ml-status-bar-height, 30px);
  min-width: 10px;
}

.ml-grid-button__arrow :deep(.el-icon) {
  font-size: 10px;
}
</style>
