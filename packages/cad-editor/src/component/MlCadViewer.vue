<!--
  MlCadViewer - Main CAD Viewer Component
  
  This is the primary component for displaying and interacting with CAD files (DWG, DXF, etc.).
  It provides a complete CAD viewing experience with file loading, layer management, 
  command execution, and various viewing tools.
  
  USAGE EXAMPLE:
  MlCadViewer with locale="en", url="path/to/file.dwg"
  
  FEATURES:
  - File loading from local files (drag & drop or file dialog) or remote URLs
  - Layer management and visibility control
  - Command line interface for CAD operations
  - Toolbars with common CAD tools (zoom, pan, select, etc.)
  - Entity information display
  - Multi-language support (English/Chinese)
  - Dark/light theme support
  - Status bar with progress and settings
  - Customizable base URL for fonts, templates, and example files
  
  COMPONENTS INCLUDED:
  - Ribbon with CAD commands and language selector
  - Toolbars with CAD commands
  - Layer manager for controlling entity visibility
  - Command line for text-based commands
  - Status bar with various controls
  - File reader for local file uploads (supports drag & drop and file dialog)
  - Entity info panel for object details
  
  EVENTS HANDLED:
  - File loading and error handling
  - Font loading notifications
  - General message display
  - File opening failures
  
  DEPENDENCIES:
  - @mlightcad/cad-simple-viewer: Core CAD functionality
  - @mlightcad/data-model: File format support
  - Element Plus: UI components
  - Vue 3 Composition API
-->

<script setup lang="ts">
/**
 * MlCadViewer Component
 *
 * A comprehensive CAD viewer component that provides a complete interface for viewing
 * and interacting with CAD files (DWG, DXF, etc.). This component integrates multiple
 * sub-components to deliver a full-featured CAD viewing experience.
 *
 * @example
 * ```vue
 * // Basic usage with remote file
 * <MlCadViewer
 *   :locale="'en'"
 *   :url="'https://example.com/drawing.dwg'"
 * />
 *
 * // Basic usage with local file (File object)
 * <MlCadViewer
 *   :locale="'en'"
 *   :local-file="selectedFile"
 * />
 *
 * // Basic usage for manual file loading (no URL or localFile needed)
 * <MlCadViewer
 *   :locale="'en'"
 * />
 *
 * // Usage with custom baseUrl for fonts and templates
 * <MlCadViewer
 *   :locale="'en'"
 *   :base-url="'https://my-cdn.com/cad-data/'"
 * />
 *
 * // Usage with a self-hosted user-guide root
 * <MlCadViewer
 *   :locale="'zh'"
 *   :docs-base-url="'https://example.com/my-product/docs/'"
 * />
 *
 * // Import statement
 * import { MlCadViewer } from '@mlightcad/cad-editor'
 * ```
 *
 * @see {@link https://github.com/mlightcad/mlightcad | Project Repository}
 * @see {@link https://github.com/mlightcad/mlightcad/blob/main/packages/cad-editor/src/component/MlCadViewer.vue | Source Code}
 */
import {
  acapClearDraft,
  acapConsumeFileBuffer,
  AcApDocManager,
  AcApOpenDatabaseOptions,
  AcApOpenViewMode,
  AcApSettingManager,
  AcApTextLoadingMode,
  AcEdMTextEditor,
  AcEdOpenMode,
  eventBus,
  layoutBackgroundColorFromRgb
} from '@mlightcad/cad-simple-viewer'
import {
  ACDB_DRAW_CIRCLE_SIDES_DRAFT,
  ACGI_PAPER_SPACE_BACKGROUND,
  log
} from '@mlightcad/data-model'
import {
  isMlLocaleName,
  type MlLocaleId,
  provideLocale
} from '@mlightcad/ui-components'
import { ElButton, ElConfigProvider, ElDialog, ElMessage } from 'element-plus'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  initializeCadViewer,
  store,
  unregisterCadViewerNotificationCenter
} from '../app'
import {
  isFindShortcut,
  isFindShortcutInViewer,
  openFindPalette
} from '../command/AcApFindCmd'
import {
  ensureColorThemeSync,
  isDark,
  provideViewerRect,
  setColorTheme,
  toggleDark,
  useDocument,
  useDocumentDirtyState,
  useIsMobile,
  useLocale,
  useSettings
} from '../composable'
import { LocaleProp, syncViewerAcApI18n } from '../locale'
import { resolveOpenFileErrorToastMessage } from '../util/openFileErrorMessage'
import { MlDialogManager, MlFontFileReader } from './common'
import { MlEntityInfo, MlToolBars } from './layout'
import { MlNotificationCenter } from './notification'
import { MlPaletteManager } from './palette'
import { MlRibbonCommands } from './ribbon'
import { MlStatusBar } from './statusBar'
import { MlTabletWorkspace } from './tablet'

const emit = defineEmits<{
  /**
   * Fired after CAD viewer is fully created and ready to use
   */
  (e: 'create'): void

  /**
   * Fired right before CAD viewer is destroyed
   */
  (e: 'destroy'): void

  /**
   * Fired when user requests returning to the home/file-selection screen
   */
  (e: 'return-home'): void
}>()

// Define component props with their purposes
interface Props {
  /** Language locale for internationalization ('en', 'zh', or 'default') */
  locale?: LocaleProp
  /** Optional URL to automatically load a CAD file on component mount */
  url?: string
  /** Optional local File object to automatically load a CAD file on component mount */
  localFile?: File
  /** Background color as 24-bit hexadecimal RGB number (e.g., 0x000000) */
  background?: number
  /** Base URL for loading fonts, templates, and example files (e.g., 'https://example.com/cad-data/') */
  baseUrl?: string
  /**
   * Absolute root URL for localized user-guide pages (trailing slash optional).
   * Forwarded to {@link AcApDocManagerOptions.docsBaseUrl} for in-app help links
   * (e.g. mobile magnifier). Defaults to the public mlightcad docs site.
   */
  docsBaseUrl?: string
  /**
   * When true, drawing export commands are not registered and the File menu
   * Export submenu is hidden. Forwarded to {@link AcApDocManagerOptions.disableExport}.
   * Defaults to false (export remains enabled).
   */
  disableExport?: boolean
  /**
   * URL of the offline HTML viewer runtime (`viewer-runtime.iife.js`).
   * Used only for File menu “Export to HTML”. Copy the file from
   * `@mlightcad/cad-html-plugin` into your app assets when you need HTML export.
   * Not required to open or view DXF/DWG.
   */
  htmlViewerRuntimeUrl?: string | URL
  /**
   * The flag whether to use main thread or webwork to render drawing.
   * - true: use main thread
   * - false: use web worker
   */
  useMainThreadDraw?: boolean
  /** Initial theme of the viewer */
  theme?: 'light' | 'dark'
  /**
   * Access mode for opening CAD files.
   * - Read (0): Read-only access
   * - Review (4): Review access, compatible with Read
   * - Write (8): Full read/write access, compatible with Review and Read
   */
  mode?: AcEdOpenMode
  /**
   * Whether entities on non-plottable ("no-plot") layers are drawn.
   * When omitted, {@link AcApDocManager} defaults to `false` (web viewer semantics).
   */
  drawNoPlotLayers?: boolean
  /**
   * Whether opening a drawing is progressive.
   *
   * Controls both stages: mid-open paints during entity convert, and overlay
   * policy. When `false` (default), the overlay stays until entities and
   * deferred text geometry are idle. When `true`, the overlay locks the UI
   * until parse/conversion finish, then hides so pan/zoom work while scene
   * convert continues (status bar clears at CONVERSION end). Deprecated
   * `waitForTextGeometry` is ignored.
   */
  progressiveRendering?: boolean
  /**
   * Whether the open overlay waits for text.
   *
   * `'background'` (default) hides the overlay once linework is drawn so the
   * drawing can be panned and zoomed while text, which may still be waiting
   * for font downloads, streams in (the status bar shows "Loading text").
   * `'blocking'` keeps the overlay up until text is drawn too.
   */
  textLoading?: AcApTextLoadingMode
  /**
   * @deprecated Ignored. Both stages of progressive rendering are controlled
   * by {@link progressiveRendering}. Kept so existing templates still compile.
   */
  waitForTextGeometry?: boolean
  /**
   * How to frame the view when the document finishes opening.
   * When omitted, Read and Review use {@link AcApOpenViewMode.Extents};
   * Write uses {@link AcApOpenViewMode.Saved}.
   */
  openViewMode?: AcApOpenViewMode
  /**
   * Maximum segments used to tessellate a full circle when drawing.
   * Lower values save memory; higher values look smoother.
   * When omitted, {@link ACDB_DRAW_CIRCLE_SIDES_DRAFT} (50) is used,
   * matching the data-model default for {@link AcApOpenDatabaseOptions.circleSides}.
   */
  circleSides?: number
  /**
   * Paper-space (layout) canvas background as packed 24-bit RGB
   * (e.g. `0xffffff` white, `0x000000` black). Defaults to white.
   * Mapped to open options as `sysVars.paperbkcolor`.
   */
  paperSpaceBackground?: number
}

const props = withDefaults(defineProps<Props>(), {
  locale: 'default',
  url: undefined,
  localFile: undefined,
  background: undefined,
  baseUrl: undefined,
  docsBaseUrl: undefined,
  disableExport: false,
  htmlViewerRuntimeUrl: './assets/viewer-runtime.iife.js',
  useMainThreadDraw: true,
  theme: 'dark',
  mode: AcEdOpenMode.Write,
  progressiveRendering: false,
  textLoading: 'background',
  openViewMode: undefined,
  circleSides: ACDB_DRAW_CIRCLE_SIDES_DRAFT,
  paperSpaceBackground: ACGI_PAPER_SPACE_BACKGROUND
})

const buildOpenOptions = (): AcApOpenDatabaseOptions => {
  const savedSettings = AcApSettingManager.instance
  const paperBg = savedSettings.paperSpaceBgColor ?? props.paperSpaceBackground
  return {
    minimumChunkSize: 1000,
    mode: props.mode,
    drawNoPlotLayers: props.drawNoPlotLayers,
    progressiveRendering: props.progressiveRendering,
    textLoading: props.textLoading,
    circleSides: props.circleSides,
    sysVars: {
      paperbkcolor: layoutBackgroundColorFromRgb(paperBg),
      ...(savedSettings.modelSpaceBgColor != null
        ? {
            modelbkcolor: layoutBackgroundColorFromRgb(
              savedSettings.modelSpaceBgColor
            )
          }
        : {})
    },
    ...(props.openViewMode != null ? { openViewMode: props.openViewMode } : {})
  }
}

const { t } = useI18n()
const { currentLocale, effectiveLocale, elementPlusLocale } = useLocale(
  props.locale
)
// Bridge landing-page AcApI18n → full-viewer singleton before plugins load.
syncViewerAcApI18n()
// Narrow AcApLocale → MlLocaleId (ui-components packs: en/zh/tr/cs/ar).
provideLocale(
  computed(
    (): MlLocaleId =>
      isMlLocaleName(currentLocale.value) ? currentLocale.value : 'en'
  )
)
// Canvas element reference
const containerRef = ref<HTMLDivElement>()
const layoutRef = ref<HTMLDivElement>()
const headerRef = ref<HTMLElement>()

// Referenence to the root element used to switch theme
// Editor reference that gets updated after initialization
const editorRef = ref<AcApDocManager | null>(null)

// Computed property to ensure proper typing
const editor = computed(() => editorRef.value as AcApDocManager)

// Notification center visibility
const showNotificationCenter = ref(false)

const viewerThemeClass = computed(() =>
  isDark.value ? 'ml-theme-dark' : 'ml-theme-light'
)

const features = useSettings()
const { isTabletMode } = useIsMobile()

/**
 * Tablet Mode hides the desktop chrome (ribbon, toolbars, status bar,
 * shortcut toolbar) and only shows the command line when the user opens the
 * backup CLI. Session overrides keep desktop preferences in storage intact.
 */
const syncTabletSessionOverrides = () => {
  const settings = AcApSettingManager.instance
  if (isTabletMode.value) {
    settings.set('isShowShortCutToolbar', false, { persist: false })
    settings.set('isShowCommandLine', features.tabletFallbackCommandLine, {
      persist: false
    })
  } else {
    settings.clearSessionOverride('isShowShortCutToolbar')
    settings.clearSessionOverride('isShowCommandLine')
  }
}

watch(
  [isTabletMode, () => features.tabletFallbackCommandLine],
  syncTabletSessionOverrides,
  { immediate: true }
)

const {
  beginDocumentOpening,
  endDocumentOpening,
  isDocumentOpening,
  openMode: docOpenMode
} = useDocument()
const { hasUnsavedChanges, flushDraftBackup } = useDocumentDirtyState()
const showUnsavedLeaveDialog = ref(false)
const BACK_GUARD_KEY = '__mlCadBackGuard'
let allowLeaveOnce = false

watch(hasUnsavedChanges, dirty => {
  if (!dirty) {
    showUnsavedLeaveDialog.value = false
    return
  }
  if (
    typeof window !== 'undefined' &&
    !(window.history.state as Record<string, unknown> | null)?.[BACK_GUARD_KEY]
  ) {
    window.history.pushState(
      {
        ...((window.history.state as Record<string, unknown> | null) ?? {}),
        [BACK_GUARD_KEY]: true
      },
      ''
    )
  }
})

const onBeforeUnload = (e: BeforeUnloadEvent) => {
  if (allowLeaveOnce || !hasUnsavedChanges.value) return
  void flushDraftBackup()
  e.preventDefault()
  e.returnValue = ''
}

const onPopState = () => {
  if (allowLeaveOnce || !hasUnsavedChanges.value) return
  void flushDraftBackup()
  if (typeof window !== 'undefined') {
    window.history.pushState(
      {
        ...((window.history.state as Record<string, unknown> | null) ?? {}),
        [BACK_GUARD_KEY]: true
      },
      ''
    )
  }
  showUnsavedLeaveDialog.value = true
}

const handleStayInDrawing = () => {
  showUnsavedLeaveDialog.value = false
}

const handleSaveDxfAndStay = () => {
  showUnsavedLeaveDialog.value = false
  if (!AcApDocManager.instance.disableExport) {
    AcApDocManager.instance.sendStringToExecute('cdxf')
  }
}

const handleDiscardAndLeave = () => {
  allowLeaveOnce = true
  showUnsavedLeaveDialog.value = false
  void acapClearDraft()
  if (typeof window !== 'undefined' && window.history.length > 2) {
    window.history.go(-2)
    return
  }
  if (AcApDocManager.instance.commandManager.lookupGlobalCmd('quit')) {
    AcApDocManager.instance.sendStringToExecute('quit')
    return
  }
  window.history.back()
}
const pendingOpenMode = ref<AcEdOpenMode>()
const effectiveOpenMode = computed(
  () => pendingOpenMode.value ?? docOpenMode.value
)
const isWriteMode = computed(
  () => effectiveOpenMode.value === AcEdOpenMode.Write
)
const headerHeightPx = ref(0)

watch(
  isWriteMode,
  value => {
    AcEdMTextEditor.setDefaultToolbarEnabled(!value)
  },
  { immediate: true }
)

provideViewerRect(containerRef)

let headerResizeObserver: ResizeObserver | undefined

const updateHeaderHeight = () => {
  headerHeightPx.value = headerRef.value?.getBoundingClientRect().height ?? 0
}

const bindHeaderObserver = () => {
  if (!headerRef.value) {
    headerHeightPx.value = 0
    return
  }
  headerResizeObserver?.disconnect()
  if (typeof ResizeObserver !== 'undefined') {
    headerResizeObserver = new ResizeObserver(() => {
      updateHeaderHeight()
    })
    headerResizeObserver.observe(headerRef.value)
  }
  updateHeaderHeight()
}

const beginPendingOpen = (mode: AcEdOpenMode) => {
  pendingOpenMode.value = mode
}

const endPendingOpen = () => {
  pendingOpenMode.value = undefined
}

watch(isDocumentOpening, (opening, wasOpening) => {
  if (wasOpening && !opening) {
    endPendingOpen()
  }
})

/**
 * Fetches and opens a CAD file from a remote URL
 * Used when the url prop is provided to automatically load files
 *
 * @param url - Remote URL to the CAD file
 */
const openFileFromUrl = async (url: string) => {
  const options = buildOpenOptions()
  beginDocumentOpening()
  beginPendingOpen(options.mode ?? AcEdOpenMode.Read)
  try {
    await AcApDocManager.instance.openUrl(url, options)
  } catch (error) {
    log.error('Failed to open file from URL:', error)
    ElMessage({
      message: resolveOpenFileErrorToastMessage(t, { fileName: url }),
      grouping: true,
      type: 'error',
      showClose: true
    })
  } finally {
    endDocumentOpening()
    endPendingOpen()
  }
}

/**
 * Opens a local CAD file from a File object
 * Used when the localFile prop is provided to automatically load files
 *
 * @param file - Local File object containing the CAD file
 */
const openLocalFile = async (file: File) => {
  const options = buildOpenOptions()
  beginDocumentOpening()
  beginPendingOpen(options.mode ?? AcEdOpenMode.Read)
  let fileContent: ArrayBuffer | null = null
  try {
    fileContent = await acapConsumeFileBuffer(file)

    // Open the file using the document manager
    const success = await AcApDocManager.instance.openDocument(
      file.name,
      fileContent,
      options
    )
    if (!success) {
      return
    }
  } catch {
    ElMessage({
      message: resolveOpenFileErrorToastMessage(t, { fileName: file.name }),
      grouping: true,
      type: 'error',
      showClose: true
    })
  } finally {
    fileContent = null
    endDocumentOpening()
    endPendingOpen()
  }
}

// Watch for URL changes and automatically open new files
// This allows dynamic loading of different CAD files without component remounting
watch(
  () => props.url,
  async newUrl => {
    if (newUrl) {
      openFileFromUrl(newUrl)
    }
  }
)

// Watch for local file changes and automatically open new files
// This allows dynamic loading of different local CAD files without component remounting
watch(
  () => props.localFile,
  async newFile => {
    if (newFile) {
      openLocalFile(newFile)
    }
  }
)

// Watch for background color changes and apply to the view
watch(
  () => props.background,
  newBg => {
    if (newBg != null) {
      AcApDocManager.instance.curView.backgroundColor = newBg
    }
  }
)

watch(
  () => [
    props.mode,
    props.drawNoPlotLayers,
    props.progressiveRendering,
    props.textLoading,
    props.openViewMode,
    props.circleSides,
    props.paperSpaceBackground
  ],
  () => {
    if (editorRef.value) {
      AcApDocManager.instance.setOpenDocumentDefaults(buildOpenOptions)
    }
  }
)

// Watch for theme changes and apply to the view
watch(
  () => props.theme,
  newTheme => {
    setColorTheme(newTheme)
  }
)

/**
 * Ctrl/Cmd+F opens the Find palette. The browser's own page search cannot
 * find text drawn on the canvas, so it is only left alone while the user is
 * typing in a field outside the viewer or editing MText.
 */
const onViewerKeydown = (e: KeyboardEvent) => {
  if (
    (e.ctrlKey || e.metaKey) &&
    !e.altKey &&
    !e.shiftKey &&
    e.key.toLowerCase() === 's' &&
    !e.defaultPrevented &&
    !AcEdMTextEditor.getActiveInputBox() &&
    isFindShortcutInViewer(e.target, layoutRef.value) &&
    !AcApDocManager.instance.disableExport
  ) {
    e.preventDefault()
    e.stopPropagation()
    AcApDocManager.instance.sendStringToExecute('cdxf')
    return
  }
  if (!isFindShortcut(e) || e.defaultPrevented) return
  if (AcEdMTextEditor.getActiveInputBox()) return
  if (!isFindShortcutInViewer(e.target, layoutRef.value)) return
  e.preventDefault()
  e.stopPropagation()
  openFindPalette()
}

// Component lifecycle: Initialize and load initial file if URL or localFile is provided
onMounted(async () => {
  window.addEventListener('keydown', onViewerKeydown, true)
  window.addEventListener('beforeunload', onBeforeUnload)
  window.addEventListener('popstate', onPopState)
  beginPendingOpen(props.mode)

  if (props.url || props.localFile) {
    beginDocumentOpening()
  }

  // Initialize the CAD viewer with the internal canvas
  if (containerRef.value && layoutRef.value) {
    initializeCadViewer({
      container: containerRef.value,
      busyIndicatorHost: layoutRef.value,
      baseUrl: props.baseUrl,
      docsBaseUrl: props.docsBaseUrl,
      disableExport: props.disableExport,
      htmlViewerRuntimeUrl: props.htmlViewerRuntimeUrl,
      autoResize: true,
      useMainThreadDraw: props.useMainThreadDraw,
      openDocumentDefaults: buildOpenOptions
    })
    // AcApDocManager.instance is guaranteed only after viewer initialization.
    editorRef.value = AcApDocManager.instance
    ensureColorThemeSync()
  } else {
    log.warn('MlCadViewer: containerRef is unavailable on mount')
  }

  await nextTick()
  bindHeaderObserver()

  // If URL prop is provided, automatically load the file on mount
  if (props.url) {
    openFileFromUrl(props.url)
  }
  // If localFile prop is provided, automatically load the file on mount
  else if (props.localFile) {
    openLocalFile(props.localFile)
  }

  // Apply initial background color if provided
  if (props.background != null) {
    AcApDocManager.instance.curView.backgroundColor = props.background
  }

  // Set initial theme from props
  setColorTheme(props.theme)

  // FINAL STEP: viewer is now ready
  emit('create')
})

// Destroy the CAD viewer when the component is unmounted
onUnmounted(() => {
  // Notify consumers first
  emit('destroy')

  window.removeEventListener('keydown', onViewerKeydown, true)
  window.removeEventListener('beforeunload', onBeforeUnload)
  window.removeEventListener('popstate', onPopState)

  AcEdMTextEditor.setDefaultToolbarEnabled(true)
  AcApSettingManager.instance.clearSessionOverride('isShowShortCutToolbar')
  AcApSettingManager.instance.clearSessionOverride('isShowCommandLine')
  headerResizeObserver?.disconnect()
  unregisterCadViewerNotificationCenter()
  AcApDocManager.instance.destroy()
})

watch(
  [
    editorRef,
    isWriteMode,
    isTabletMode,
    () => features.isShowRibbon,
    () => features.isShowToolbar
  ],
  async () => {
    await nextTick()
    bindHeaderObserver()
  },
  { immediate: true }
)

// Toast-only listeners. Notification center entries are written by the shared
// AcApNotificationEventBridge in cad-simple-viewer.
eventBus.on('message', params => {
  ElMessage({
    message: params.message,
    grouping: true,
    type: params.type,
    showClose: true
  })
})

eventBus.on('failed-to-get-avaiable-fonts', params => {
  ElMessage({
    message: t('main.message.failedToGetAvaiableFonts', { url: params.url }),
    grouping: true,
    type: 'error',
    showClose: true
  })
})

// Restore pending open mode for files opened through the built-in OPEN dialog
eventBus.on('open-local-file-started', ({ mode }) => {
  beginPendingOpen(mode)
})

// Handle file opening failures with user-friendly error messages
eventBus.on('failed-to-open-file', params => {
  endPendingOpen()
  ElMessage({
    message: resolveOpenFileErrorToastMessage(t, params),
    grouping: true,
    type: 'error',
    showClose: true,
    duration: 8000
  })
})

const handleReturnHome = () => {
  if (hasUnsavedChanges.value) {
    void flushDraftBackup()
  }
  emit('return-home')
}

// Mirror AutoCAD's LAYERCLOSE behavior: only close when the layer tab is open.
eventBus.on('close-layer-manager', () => {
  if (!store.dialogs.layerManager) return
  if (store.dialogs.activePaletteTab !== 'layerManager') return
  store.dialogs.layerManager = false
})

// Toggle notification center visibility
const toggleNotificationCenter = () => {
  showNotificationCenter.value = !showNotificationCenter.value
}

// Close notification center
const closeNotificationCenter = () => {
  showNotificationCenter.value = false
}
</script>

<template>
  <!-- Main CAD viewer container with complete UI layout -->
  <div
    :class="viewerThemeClass"
    :style="{ '--ml-header-height': `${headerHeightPx}px` }"
    class="ml-cad-viewer-container"
  >
    <!-- Element Plus configuration provider for internationalization -->
    <el-config-provider :locale="elementPlusLocale">
      <div
        ref="layoutRef"
        class="ml-cad-layout"
        :class="{ 'is-tablet-mode': isTabletMode }"
      >
        <!-- Header section with command ribbon -->
        <header
          v-if="editorRef && !isTabletMode"
          ref="headerRef"
          class="ml-cad-header"
        >
          <ml-ribbon-commands
            v-if="features.isShowRibbon"
            :current-locale="effectiveLocale"
          />
        </header>

        <!-- Main content area with CAD viewing tools and controls -->
        <main class="ml-cad-main">
          <!-- Canvas element for CAD rendering -->
          <div
            :class="viewerThemeClass"
            ref="containerRef"
            class="ml-cad-container"
          ></div>

          <!-- Toolbar with common CAD operations (zoom, pan, select, etc.) -->
          <ml-tool-bars v-if="editorRef && !isTabletMode" />

          <!-- Tablet workspace: capsule bar, radial disc, tools drawer -->
          <ml-tablet-workspace
            v-if="editorRef && isTabletMode"
            :open-mode="effectiveOpenMode"
            @return-home="handleReturnHome"
          />

          <!-- Layer manager palette and entity properties palette for controlling entity visibility and properties -->
          <ml-palette-manager v-if="editorRef" :editor="editor" />

          <!-- Dialog manager for modal dialogs and settings -->
          <ml-dialog-manager v-if="editorRef" />

          <!-- Notification center (anchored to the canvas / main area) -->
          <ml-notification-center
            v-if="editorRef && showNotificationCenter"
            @close="closeNotificationCenter"
          />
        </main>

        <!-- Footer section with command line and status information -->
        <footer v-if="editorRef && !isTabletMode" class="ml-cad-footer">
          <!-- Status bar with progress, settings, and theme controls -->
          <ml-status-bar
            :is-dark="isDark"
            :toggle-dark="toggleDark"
            @toggle-notification-center="toggleNotificationCenter"
          />
        </footer>
      </div>

      <!-- Hidden components for file handling and entity information -->
      <ml-font-file-reader v-if="editorRef" />

      <!-- Entity info panel for displaying object properties -->
      <ml-entity-info v-if="editorRef" />

      <!-- Tablet accidental back-swipe confirmation when unsaved edits exist -->
      <el-dialog
        v-model="showUnsavedLeaveDialog"
        class="ml-unsaved-leave-dialog"
        :title="t('main.unsavedGuard.title')"
        width="min(420px, calc(100vw - 32px))"
        :close-on-click-modal="false"
        align-center
      >
        <p class="ml-unsaved-leave-dialog__body">
          {{ t('main.unsavedGuard.message') }}
        </p>
        <template #footer>
          <div class="ml-unsaved-leave-dialog__actions">
            <el-button type="danger" text @click="handleDiscardAndLeave">
              {{ t('main.unsavedGuard.discardLeave') }}
            </el-button>
            <el-button @click="handleStayInDrawing">
              {{ t('main.unsavedGuard.stay') }}
            </el-button>
            <el-button
              v-if="!AcApDocManager.instance.disableExport"
              type="primary"
              @click="handleSaveDxfAndStay"
            >
              {{ t('main.unsavedGuard.saveDxf') }}
            </el-button>
          </div>
        </template>
      </el-dialog>
    </el-config-provider>
  </div>
</template>

<!-- Component-specific styles -->
<style>
/* Container element styling */
.ml-cad-container {
  position: absolute;
  inset: 0;
  display: block;
  outline: none;
  z-index: 1; /* Canvas below UI overlays inside main */
  pointer-events: auto; /* Ensure container can receive mouse events */
  touch-action: none;
  overscroll-behavior: none;
}

/* Main CAD viewer container styling */
.ml-cad-viewer-container {
  position: fixed;
  inset: 0;
  z-index: 2;
  pointer-events: auto;
  overflow: hidden;
  overscroll-behavior: none;
  overscroll-behavior-x: none;
}

.ml-unsaved-leave-dialog__body {
  margin: 0;
  line-height: 1.6;
}

.ml-unsaved-leave-dialog__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.ml-cad-layout {
  position: relative;
  width: 100%;
  height: 100%;
}

.ml-cad-viewer-container > .el-config-provider {
  display: block;
  height: 100%;
}

.ml-cad-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 6;
}

.ml-cad-main {
  position: absolute;
  top: var(--ml-header-height);
  left: 0;
  right: 0;
  /* Collapse to the viewport bottom when STATUSBAR hides the footer. */
  bottom: 0;
  min-height: 0;
}

.ml-cad-layout:has(.ml-status-bar) .ml-cad-main {
  bottom: var(--ml-status-bar-height);
}

.ml-cad-footer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 6;
}

/* Mobile command chrome is position:fixed over the canvas; hide the
   status-bar footer so ✓ / × receive taps instead of the footer. */
.ml-cad-layout:has(.ml-mobile-cmd-active) .ml-cad-footer {
  visibility: hidden;
  pointer-events: none;
}

.ml-cad-layout.is-tablet-mode:has(.ml-mobile-cmd-active)
  .ml-tablet-layout-switcher {
  display: none;
}
</style>
