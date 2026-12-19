<template>
  <div id="app-root">
    <!-- Upload screen when no drawing is open -->
    <div v-if="!showViewer" class="upload-screen">
      <FileUpload
        :landing-manager="landingDataSources"
        @file-select="handleFileSelect"
        @new-drawing="handleNewDrawing"
        @url-select="handleUrlSelect"
      />
    </div>

    <!-- CAD viewer when a file is selected or a new drawing is created -->
    <div v-else-if="viewerPrepared">
      <MlCadViewer
        locale="default"
        :url="store.selectedUrl ?? undefined"
        :local-file="store.selectedFile ?? undefined"
        :mode="selectedMode"
        :use-main-thread-draw="useMainThreadDraw"
        :draw-no-plot-layers="drawNoPlotLayers"
        :progressive-rendering="progressiveRendering"
        :open-view-mode="openViewMode"
        :circle-sides="circleSides"
        :paper-space-background="paperSpaceBackground"
        :theme="viewerTheme"
        :disable-export="disableExport"
        @create="onViewerCreate"
        @return-home="handleReturnHome"
        :base-url="BASE_URL"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  AcApMouseBindingError,
  acapResolveMouseBindings,
  AcApSettingManager,
  type AcApSettings
} from '@mlightcad/cad-simple-viewer'
import {
  AcApDataSourceManager,
  AcApOpenViewMode,
  acapPreloadFileBuffer,
  AcEdOpenMode,
  acuiAttachDataSources
} from '@mlightcad/cad-simple-viewer/file-open-panel'
import {
  ACDB_DRAW_CIRCLE_SIDES_DRAFT,
  ACGI_PAPER_SPACE_BACKGROUND,
  log
} from '@mlightcad/data-model'
import { computed, defineAsyncComponent, nextTick, onMounted, ref } from 'vue'

import FileUpload from './components/FileUpload.vue'
import {
  getGoogleDriveEnvConfig,
  registerGoogleDriveFromEnv
} from './googleDriveEnv'
import type { LandingOpenOptions } from './landing/openOptions'
import { initializeLocale } from './locale'
import { getOneDriveEnvConfig, registerOneDriveFromEnv } from './onedriveEnv'
import {
  registerLibreDwgConverter,
  warmupLibreDwgConverter
} from './registerLibreDwg'
import { store } from './store'

let mlCadViewerModulePromise: Promise<
  typeof import('@mlightcad/cad-editor')
> | null = null

const preloadMlCadViewer = () => {
  if (!mlCadViewerModulePromise) {
    mlCadViewerModulePromise = import('@mlightcad/cad-editor').catch(error => {
      mlCadViewerModulePromise = null
      throw error
    })
  }
  return mlCadViewerModulePromise
}

const MlCadViewer = defineAsyncComponent(() =>
  preloadMlCadViewer().then(m => m.MlCadViewer)
)

initializeLocale()

const oneDriveEnv = getOneDriveEnvConfig()
const googleDriveEnv = getGoogleDriveEnvConfig()

/**
 * Landing-page registry used before DocManager exists.
 * Outlives the upload screen so the same cloud source instances can be
 * attached to DocManager after the viewer mounts.
 */
const landingDataSources = new AcApDataSourceManager()

const setupLandingCloudSources = async () => {
  if (oneDriveEnv) {
    try {
      const { AcApOneDriveDataSource } =
        await import('@mlightcad/cad-onedrive-plugin')
      if (!landingDataSources.get('onedrive')) {
        const source = new AcApOneDriveDataSource(
          oneDriveEnv,
          landingDataSources
        )
        landingDataSources.register(source)
        await source.restoreSession()
      }
    } catch (error) {
      log.warn('Landing OneDrive data source unavailable:', error)
    }
  }

  if (googleDriveEnv) {
    try {
      const { AcApGoogleDriveDataSource } =
        await import('@mlightcad/cad-google-drive-plugin')
      if (!landingDataSources.get('googledrive')) {
        const source = new AcApGoogleDriveDataSource(
          googleDriveEnv,
          landingDataSources
        )
        landingDataSources.register(source)
        await source.restoreSession()
      }
    } catch (error) {
      log.warn('Landing Google Drive data source unavailable:', error)
    }
  }
}

void setupLandingCloudSources()

let oneDriveRegistered = false
let googleDriveRegistered = false
let viewerRuntimeReady = false

const viewerPrepared = ref(false)

const settingsDefaults: Partial<AcApSettings> = {}
const navigationQuality = (
  import.meta.env.VITE_NAVIGATION_QUALITY as string | undefined
)
  ?.trim()
  .toLowerCase()
if (
  navigationQuality === 'performance' ||
  navigationQuality === 'balanced' ||
  navigationQuality === 'quality'
) {
  settingsDefaults.navigationQuality = navigationQuality
} else if (navigationQuality) {
  throw new Error(
    'VITE_NAVIGATION_QUALITY must be performance, balanced, or quality.'
  )
}
const mouseBindingsEnv = (
  import.meta.env.VITE_MOUSE_BINDINGS as string | undefined
)?.trim()
if (mouseBindingsEnv) {
  try {
    settingsDefaults.mouseBindings = acapResolveMouseBindings(
      JSON.parse(mouseBindingsEnv)
    )
  } catch (error) {
    if (
      error instanceof SyntaxError ||
      error instanceof AcApMouseBindingError
    ) {
      throw new Error(`Invalid VITE_MOUSE_BINDINGS: ${error.message}`)
    }
    throw error
  }
}

// Configure before FileUpload reads preferences for the opening screen.
AcApSettingManager.configure({
  storageKey: 'mlightcad.settings.cad-viewer',
  defaults: settingsDefaults
})

let viewerRuntimePromise: Promise<void> | null = null

const ensureViewerRuntime = async () => {
  if (viewerRuntimeReady) {
    viewerPrepared.value = true
    return
  }
  if (!viewerRuntimePromise) {
    viewerRuntimePromise = (async () => {
      const { LIBREDWG_PARSER_WORKER_FILE } =
        await import('@mlightcad/cad-simple-viewer')
      registerLibreDwgConverter(`./assets/${LIBREDWG_PARSER_WORKER_FILE}`)
      viewerRuntimeReady = true
      viewerPrepared.value = true
    })().catch(error => {
      viewerRuntimePromise = null
      throw error
    })
  }
  await viewerRuntimePromise
}

const registerOneDriveIfConfigured = async (
  pluginManager: import('@mlightcad/cad-simple-viewer').AcApPluginManager
) => {
  if (oneDriveRegistered || !oneDriveEnv) return
  try {
    const registered = await registerOneDriveFromEnv(pluginManager)
    oneDriveRegistered = registered
    if (registered) {
      log.info('[example] OneDrive data source registered')
    }
  } catch (error) {
    log.warn('OneDrive plugin not available:', error)
  }
}

const registerGoogleDriveIfConfigured = async (
  pluginManager: import('@mlightcad/cad-simple-viewer').AcApPluginManager
) => {
  if (googleDriveRegistered || !googleDriveEnv) return
  try {
    const registered = await registerGoogleDriveFromEnv(pluginManager)
    googleDriveRegistered = registered
    if (registered) {
      log.info('[example] Google Drive data source registered')
    }
  } catch (error) {
    log.warn('Google Drive plugin not available:', error)
  }
}

const initialize = async () => {
  const { AcApDocManager, AcEdCommandStack } =
    await import('@mlightcad/cad-simple-viewer')
  const { AcApQuitCmd } = await import('./commands')
  if (import.meta.env.DEV) {
    ;(
      window as Window & { AcApDocManager?: typeof AcApDocManager }
    ).AcApDocManager = AcApDocManager
  }
  const register = AcApDocManager.instance.commandManager
  register.addCommand(
    AcEdCommandStack.SYSTEMT_COMMAND_GROUP_NAME,
    'quit',
    'quit',
    new AcApQuitCmd()
  )
  register.addCommand(
    AcEdCommandStack.SYSTEMT_COMMAND_GROUP_NAME,
    'exit',
    'exit',
    new AcApQuitCmd()
  )
}

const BASE_URL = 'https://cdn.jsdelivr.net/gh/mlightcad/cad-data@main/'

const showViewer = computed(
  () =>
    store.selectedFile != null ||
    store.selectedUrl != null ||
    store.isNewDrawing
)

const selectedMode = ref<AcEdOpenMode>(AcEdOpenMode.Write)
const useMainThreadDraw = ref(true)
const drawNoPlotLayers = ref(false)
const progressiveRendering = ref(false)
const openViewMode = ref<AcApOpenViewMode | undefined>(undefined)
const circleSides = ref(ACDB_DRAW_CIRCLE_SIDES_DRAFT)
const paperSpaceBackground = ref(ACGI_PAPER_SPACE_BACKGROUND)
const disableExport = ref(false)
const viewerTheme = ref<LandingOpenOptions['theme']>('dark')

const createNewDrawing = async () => {
  const { AcApDocManager, layoutBackgroundColorFromRgb } =
    await import('@mlightcad/cad-simple-viewer')
  const success = await AcApDocManager.instance.newDocument({
    mode: selectedMode.value,
    drawNoPlotLayers: drawNoPlotLayers.value,
    progressiveRendering: progressiveRendering.value,
    circleSides: circleSides.value,
    sysVars: {
      paperbkcolor: layoutBackgroundColorFromRgb(paperSpaceBackground.value)
    },
    ...(openViewMode.value != null ? { openViewMode: openViewMode.value } : {})
  })
  if (!success) {
    log.error('Failed to create new drawing')
  }
}

const onViewerCreate = async () => {
  await initialize()
  const { AcApDocManager } = await import('@mlightcad/cad-simple-viewer')
  // Reuse landing MSAL / GIS clients — a second client for the same app id
  // splits the cache and can block interactive login.
  acuiAttachDataSources(
    landingDataSources,
    AcApDocManager.instance.dataSourceManager
  )
  if (landingDataSources.get('onedrive')) oneDriveRegistered = true
  if (landingDataSources.get('googledrive')) googleDriveRegistered = true
  await registerOneDriveIfConfigured(AcApDocManager.instance.pluginManager)
  await registerGoogleDriveIfConfigured(AcApDocManager.instance.pluginManager)
  if (store.isNewDrawing) {
    await nextTick()
    await createNewDrawing()
  }
}

const applyOpenOptions = (options: LandingOpenOptions) => {
  selectedMode.value = options.mode
  useMainThreadDraw.value = options.useMainThreadDraw
  drawNoPlotLayers.value = options.drawNoPlotLayers
  progressiveRendering.value = options.progressiveRendering
  openViewMode.value = options.openViewMode
  circleSides.value = options.circleSides
  paperSpaceBackground.value = options.paperSpaceBackground
  disableExport.value = options.disableExport
  viewerTheme.value = options.theme
}

const openViewer = async (apply: () => void) => {
  await ensureViewerRuntime()
  apply()
}

const handleFileSelect = (file: File, options: LandingOpenOptions) => {
  void acapPreloadFileBuffer(file)
  void openViewer(() => {
    store.isNewDrawing = false
    store.selectedUrl = null
    store.selectedFile = file
    applyOpenOptions(options)
  })
}

const handleUrlSelect = (url: string, options: LandingOpenOptions) => {
  void openViewer(() => {
    store.isNewDrawing = false
    store.selectedFile = null
    store.selectedUrl = url
    applyOpenOptions(options)
  })
}

const handleNewDrawing = (options: LandingOpenOptions) => {
  void openViewer(() => {
    store.selectedFile = null
    store.selectedUrl = null
    store.isNewDrawing = true
    applyOpenOptions(options)
  })
}

const handleReturnHome = () => {
  store.selectedFile = null
  store.selectedUrl = null
  store.isNewDrawing = false
}

onMounted(() => {
  const prewarm = () => {
    void ensureViewerRuntime()
      .then(() => warmupLibreDwgConverter())
      .catch(() => {})
    void preloadMlCadViewer().catch(() => {})
    void fetch(`${BASE_URL}fonts/fonts.json`).catch(() => {})
  }
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(prewarm, { timeout: 1500 })
  } else {
    window.setTimeout(prewarm, 150)
  }
})
</script>

<style scoped>
#app-root {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  background: #070c16;
}

.upload-screen {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  overflow-x: hidden;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  background: #070c16;
  z-index: 1000;
  pointer-events: auto;
}
</style>
