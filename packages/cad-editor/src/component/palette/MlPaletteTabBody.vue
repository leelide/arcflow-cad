<template>
  <div v-if="activeTab === 'layerManager'" class="ml-layer-list-wrapper">
    <ml-layer-list :editor="editor" />
  </div>
  <div
    v-else-if="activeTab === 'entityProperties'"
    class="ml-entity-properties-wrapper"
  >
    <ml-entity-properties
      :entity-props-list="properties"
      :entity-locked="propertyEntityLocked"
      :editable="propertiesEditable"
      :layer-names="propertyLayerNames"
      :line-type-options="lineTypeOptions"
      :block-actions="selectedBlockActions"
      @update-property="emit('update-property', $event)"
      @block-action="emit('block-action', $event)"
    />
  </div>
  <div v-else-if="activeTab === 'countList'" class="ml-count-list-wrapper">
    <ml-count-list />
  </div>
  <div v-else-if="activeTab === 'find'" class="ml-find-palette-wrapper">
    <ml-find-palette />
  </div>
  <div
    v-else-if="activeTab === 'designReview'"
    class="ml-design-review-wrapper"
  >
    <ml-design-review-palette />
  </div>
  <div
    v-else-if="activeTab === 'measurements'"
    class="ml-measurement-palette-wrapper"
  >
    <ml-measurement-palette />
  </div>
  <div
    v-else-if="activeTab === 'missingResources'"
    class="ml-missing-resources-wrapper"
  >
    <ml-missing-resources />
  </div>
  <div
    v-else-if="activeTab === 'memoryProfile'"
    class="ml-memory-profile-wrapper"
  >
    <ml-memory-profile />
  </div>
  <div
    v-else-if="activeTab === 'openFileProfile'"
    class="ml-open-file-profile-wrapper"
  >
    <ml-open-file-profile />
  </div>
  <div v-else-if="activeTab === 'blocks'" class="ml-blocks-palette-wrapper">
    <ml-blocks-palette />
  </div>
  <div v-else-if="activeTab === 'bdetect'" class="ml-bdetect-palette-wrapper">
    <ml-b-detect-palette />
  </div>
  <div v-else-if="activeTab === 'bsearch'" class="ml-bsearch-palette-wrapper">
    <ml-b-search-palette />
  </div>
  <div
    v-else-if="activePluginPalette"
    :key="activePluginPalette.id"
    class="ml-agent-palette-wrapper"
  >
    <ml-plugin-palette :palette="activePluginPalette" />
  </div>
  <div
    v-else-if="activeHostedPanel"
    :key="activeHostedPanel.tab"
    class="ml-hosted-panel-wrapper"
  >
    <ml-hosted-panel :element="activeHostedPanel.element" />
  </div>
</template>

<script setup lang="ts">
import type { AcApDocManager } from '@mlightcad/cad-simple-viewer'
import { AcApUiRegistry } from '@mlightcad/cad-simple-viewer'
import type { AcDbEntityProperties } from '@mlightcad/data-model'

import type { MlHostedPanel as MlHostedPanelEntry } from '../../app'
import type { LineTypeOption } from '../common/lineTypeOptions'
import type {
  MlBlockQuickActionKind,
  MlBlockQuickActions
} from './blockQuickActions'
import type { MlEntityPropertyUpdate } from './entityPropertyEdit'
import MlBDetectPalette from './MlBDetectPalette.vue'
import MlBlocksPalette from './MlBlocksPalette.vue'
import MlBSearchPalette from './MlBSearchPalette.vue'
import MlCountList from './MlCountList.vue'
import MlDesignReviewPalette from './MlDesignReviewPalette.vue'
import MlEntityProperties from './MlEntityProperties.vue'
import MlFindPalette from './MlFindPalette.vue'
import MlHostedPanel from './MlHostedPanel.vue'
import MlLayerList from './MlLayerList.vue'
import MlMeasurementPalette from './MlMeasurementPalette.vue'
import MlMemoryProfile from './MlMemoryProfile.vue'
import MlMissingResources from './MlMissingResources.vue'
import MlOpenFileProfile from './MlOpenFileProfile.vue'
import MlPluginPalette from './MlPluginPalette.vue'

type ActivePluginPalette = NonNullable<
  ReturnType<typeof AcApUiRegistry.palette>
>

defineProps<{
  activeTab: string
  editor: AcApDocManager
  properties: AcDbEntityProperties[]
  propertyEntityLocked: boolean[]
  propertiesEditable: boolean
  propertyLayerNames: string[]
  lineTypeOptions: LineTypeOption[]
  selectedBlockActions: MlBlockQuickActions | null
  activePluginPalette?: ActivePluginPalette
  activeHostedPanel?: MlHostedPanelEntry
}>()

const emit = defineEmits<{
  (e: 'update-property', payload: MlEntityPropertyUpdate): void
  (e: 'block-action', action: MlBlockQuickActionKind): void
}>()
</script>

<style scoped>
.ml-bdetect-palette-wrapper,
.ml-bsearch-palette-wrapper,
.ml-layer-list-wrapper,
.ml-entity-properties-wrapper,
.ml-count-list-wrapper,
.ml-find-palette-wrapper,
.ml-design-review-wrapper,
.ml-measurement-palette-wrapper,
.ml-missing-resources-wrapper,
.ml-memory-profile-wrapper,
.ml-open-file-profile-wrapper,
.ml-blocks-palette-wrapper,
.ml-agent-palette-wrapper,
.ml-hosted-panel-wrapper {
  overflow: hidden;
  width: 100%;
  height: 100%;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.ml-agent-palette-wrapper :deep(.cad-agent-panel-root) {
  flex: 1;
  min-height: 0;
}
</style>
