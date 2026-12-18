import {
  AcApSettingManager,
  type AcApUiMode,
  acedGetEffectiveUiMode,
  ML_UI_COARSE_POINTER_MEDIA_QUERY,
  ML_UI_COMPACT_MEDIA_QUERY,
  ML_UI_MOBILE_MEDIA_QUERY
} from '@mlightcad/cad-simple-viewer'
import { useMediaQuery } from '@vueuse/core'
import { computed, onMounted, ref } from 'vue'

import { useSettings } from './useSettings'

// Heuristic mobile detection combining viewport, touch capability, and user agent
export function useIsMobile() {
  const settings = useSettings()
  const isSmallViewport = useMediaQuery(ML_UI_MOBILE_MEDIA_QUERY)
  const isCompactViewport = useMediaQuery(ML_UI_COMPACT_MEDIA_QUERY)
  const isCoarsePointer = useMediaQuery(ML_UI_COARSE_POINTER_MEDIA_QUERY)

  const hasTouchCapability = ref(false)
  const isMobileUserAgent = ref(false)

  onMounted(() => {
    try {
      const nav = window.navigator as Navigator & { msMaxTouchPoints?: number }
      const maxTouchPoints = nav.maxTouchPoints ?? nav.msMaxTouchPoints ?? 0
      const coarsePointer =
        window.matchMedia?.(ML_UI_COARSE_POINTER_MEDIA_QUERY).matches ?? false
      hasTouchCapability.value =
        maxTouchPoints > 0 || coarsePointer || 'ontouchstart' in window

      const ua = nav.userAgent || ''
      isMobileUserAgent.value =
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          ua
        )
    } catch {
      hasTouchCapability.value = false
      isMobileUserAgent.value = false
    }
  })

  const uiMode = computed<AcApUiMode>(() => settings.uiMode)

  const isMobile = computed(() => {
    if (settings.uiMode === 'desktop') return false
    // Treat as mobile when small viewport and likely mobile input/UA
    return (
      !!isSmallViewport.value &&
      (hasTouchCapability.value || isMobileUserAgent.value)
    )
  })

  const isMobileOrPad = computed(() => {
    // Track reactive dependencies so changes trigger re-evaluation cleanly.
    void settings.uiMode
    void isCompactViewport.value
    void isCoarsePointer.value
    return acedGetEffectiveUiMode() === 'tablet'
  })

  const setUiMode = (mode: AcApUiMode) => {
    AcApSettingManager.instance.uiMode = mode
  }

  const toggleUiMode = () => {
    setUiMode(isMobileOrPad.value ? 'desktop' : 'tablet')
  }

  return {
    isMobile,
    isMobileOrPad,
    isTabletMode: isMobileOrPad,
    isSmallViewport,
    uiMode,
    setUiMode,
    toggleUiMode
  }
}
