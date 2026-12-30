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
        @pointerdown.stop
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

          <div class="ml-tablet-search-wrap">
            <svg
              class="ml-tablet-search-icon"
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              v-model="searchQuery"
              type="search"
              class="ml-tablet-search-input"
              data-testid="tablet-hub-search"
              :placeholder="t('main.tablet.hubSearchPlaceholder')"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="ml-tablet-search-clear"
              :aria-label="t('main.tablet.close')"
              @click="searchQuery = ''"
            >
              <svg
                viewBox="0 0 16 16"
                width="11"
                height="11"
                aria-hidden="true"
              >
                <path
                  d="M4 4l8 8M12 4l-8 8"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                />
              </svg>
            </button>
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

        <!-- Quick Live Precision Strip (Always Visible) -->
        <div class="ml-tablet-hub-status-bar">
          <span class="ml-tablet-hub-status-label">{{
            t('main.tablet.hubStatusSummary')
          }}</span>
          <div class="ml-tablet-hub-status-chips">
            <button
              type="button"
              class="ml-tablet-hub-pill"
              :class="{ 'is-on': osnapOn }"
              @click="toggleOsnap"
            >
              {{ a('osnap') }}
            </button>
            <button
              type="button"
              class="ml-tablet-hub-pill"
              :class="{ 'is-on': isOrthoOn }"
              @click="
                setSysVar(AcDbSystemVariables.ORTHOMODE, isOrthoOn ? 0 : 1)
              "
            >
              {{ a('ortho') }}
            </button>
            <button
              type="button"
              class="ml-tablet-hub-pill"
              :class="{ 'is-on': isPolarOn }"
              @click="togglePolar"
            >
              {{ a('polar') }}
            </button>
            <button
              type="button"
              class="ml-tablet-hub-pill"
              :class="{ 'is-on': features.gridEnabled }"
              @click="acapToggleGridEnabled(currentDb())"
            >
              {{ a('grid') }}
            </button>
            <button
              type="button"
              class="ml-tablet-hub-pill"
              :class="{ 'is-on': features.tabletPenOnlyMode }"
              @click="togglePenOnly"
            >
              {{ a('penOnly') }}
            </button>
          </div>
        </div>

        <nav v-if="!trimmedQuery" class="ml-tablet-drawer-tabs" role="tablist">
          <button
            v-for="tab in visibleTabs"
            :key="tab.id"
            type="button"
            role="tab"
            class="ml-tablet-drawer-tab"
            :class="{ 'is-active': activeTab === tab.id }"
            :data-testid="`tablet-hub-tab-${tab.id}`"
            :aria-selected="activeTab === tab.id"
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </nav>

        <div class="ml-tablet-drawer-body">
          <!-- Filtered Search Results Across All Categories & Settings -->
          <template v-if="trimmedQuery">
            <div
              v-if="filteredCommandGroups.length === 0 && filteredSettingMatches.length === 0"
              class="ml-tablet-hub-empty"
            >
              {{ t('main.tablet.hubSearchEmpty', { query: searchQuery }) }}
            </div>

            <section
              v-for="group in filteredCommandGroups"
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
                  <span class="ml-tablet-drawer-item-icon" aria-hidden="true">
                    <component :is="item.svg" v-if="item.svg" />
                    <svg
                      v-else
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path
                        v-for="(d, idx) in item.paths ?? defaultToolPaths(item)"
                        :key="idx"
                        :d="d"
                      />
                    </svg>
                  </span>
                  <span class="ml-tablet-drawer-item-meta">
                    <span class="ml-tablet-drawer-item-label">{{
                      item.label
                    }}</span>
                    <span v-if="item.command" class="ml-tablet-drawer-item-cmd">{{
                      formatCmdBadge(item.command)
                    }}</span>
                  </span>
                  <span
                    v-if="item.active !== undefined"
                    class="ml-tablet-drawer-item-dot"
                    aria-hidden="true"
                  />
                  <span
                    v-else-if="item.command"
                    role="button"
                    tabindex="0"
                    class="ml-tablet-drawer-star"
                    :class="{ 'is-starred': isFavorite(item.id) }"
                    :data-testid="`tablet-hub-star-${item.id}`"
                    @click.stop="toggleFavorite(item.id)"
                  >
                    {{ isFavorite(item.id) ? '★' : '☆' }}
                  </span>
                </button>
              </div>
            </section>

            <section
              v-if="filteredSettingMatches.length > 0"
              class="ml-tablet-drawer-group"
            >
              <div class="ml-tablet-drawer-group-title">
                {{ t('main.tablet.tabs.settings') }}
              </div>
              <div class="ml-tablet-drawer-grid">
                <button
                  v-for="item in filteredSettingMatches"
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
                  <span class="ml-tablet-drawer-item-meta">
                    <span class="ml-tablet-drawer-item-label">{{
                      item.label
                    }}</span>
                  </span>
                  <span
                    v-if="item.active !== undefined"
                    class="ml-tablet-drawer-item-dot"
                    aria-hidden="true"
                  />
                  <span
                    v-else-if="item.command"
                    role="button"
                    tabindex="0"
                    class="ml-tablet-drawer-star"
                    :class="{ 'is-starred': isFavorite(item.id) }"
                    :data-testid="`tablet-hub-star-${item.id}`"
                    @click.stop="toggleFavorite(item.id)"
                  >
                    {{ isFavorite(item.id) ? '★' : '☆' }}
                  </span>
                </button>
              </div>
            </section>
          </template>

          <!-- Unified Detailed Settings & Workspace Hub -->
          <template v-else-if="activeTab === 'settings'">
            <div class="ml-tablet-settings-cards">
              <!-- Card 1: Layout, Toolbar & Movable Select/Pan/Drop Pod -->
              <section
                class="ml-tablet-setting-card"
                data-testid="tablet-settings-layout"
              >
                <div class="ml-tablet-setting-card-title">
                  {{ t('main.tablet.settingsLayoutTitle') }}
                </div>

                <div class="ml-tablet-setting-row">
                  <div class="ml-tablet-setting-row-head">
                    <span class="ml-tablet-setting-label">{{
                      t('main.tablet.dockPosition')
                    }}</span>
                    <button
                      type="button"
                      class="ml-tablet-mini-btn"
                      @click="resetDockLayout"
                    >
                      {{ t('main.tablet.dockScaleReset') }}
                    </button>
                  </div>
                  <div class="ml-tablet-segmented">
                    <button
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{ 'is-active': features.tabletDockPosition === 'left' }"
                      @click="setDockPosition('left')"
                    >
                      {{ t('main.tablet.dockLeft') }}
                    </button>
                    <button
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{ 'is-active': features.tabletDockPosition === 'top' }"
                      @click="setDockPosition('top')"
                    >
                      {{ t('main.tablet.dockTop') }}
                    </button>
                  </div>
                </div>

                <div class="ml-tablet-setting-row">
                  <span class="ml-tablet-setting-label">{{
                    t('main.tablet.sessionPanelSide')
                  }}</span>
                  <div class="ml-tablet-segmented">
                    <button
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{
                        'is-active': features.tabletSessionPanelSide === 'right'
                      }"
                      @click="setSessionPanelSide('right')"
                    >
                      {{ t('main.tablet.sideRight') }}
                    </button>
                    <button
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{
                        'is-active': features.tabletSessionPanelSide === 'left'
                      }"
                      @click="setSessionPanelSide('left')"
                    >
                      {{ t('main.tablet.sideLeft') }}
                    </button>
                    <button
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{
                        'is-active': features.tabletSessionPanelSide === 'bottom'
                      }"
                      @click="setSessionPanelSide('bottom')"
                    >
                      {{ t('main.tablet.sideBottom') }}
                    </button>
                  </div>
                </div>

                <div class="ml-tablet-setting-row">
                  <div class="ml-tablet-setting-row-head">
                    <span class="ml-tablet-setting-label">
                      {{
                        t('main.tablet.dockScale', {
                          pct: Math.round(features.tabletDockScale * 100)
                        })
                      }}
                    </span>
                    <div class="ml-tablet-inline-btns">
                      <button
                        type="button"
                        class="ml-tablet-mini-btn"
                        :aria-label="t('main.tablet.resizeHandleHint')"
                        @click="setDockScale(features.tabletDockScale - 0.1)"
                      >
                        <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                          <path d="M3 8h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        class="ml-tablet-mini-btn"
                        :aria-label="t('main.tablet.resizeHandleHint')"
                        @click="setDockScale(features.tabletDockScale + 0.1)"
                      >
                        <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                          <path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="0.75"
                    max="1.35"
                    step="0.05"
                    :value="features.tabletDockScale"
                    class="ml-tablet-range"
                    @input="onDockScaleInput"
                  />
                </div>

                <div class="ml-tablet-setting-row">
                  <div class="ml-tablet-setting-row-head">
                    <span class="ml-tablet-setting-label">{{
                      t('main.tablet.navPlacementLabel')
                    }}</span>
                    <button
                      v-if="features.tabletNavPlacement === 'floating'"
                      type="button"
                      class="ml-tablet-mini-btn"
                      @click="resetNavPodLayout"
                    >
                      {{ t('main.tablet.navReset') }}
                    </button>
                  </div>
                  <div class="ml-tablet-segmented">
                    <button
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{ 'is-active': features.tabletNavPlacement === 'floating' }"
                      @click="setNavPlacement('floating')"
                    >
                      {{ t('main.tablet.navPlacementFloating') }}
                    </button>
                    <button
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{ 'is-active': features.tabletNavPlacement === 'docked' }"
                      @click="setNavPlacement('docked')"
                    >
                      {{ t('main.tablet.navPlacementDocked') }}
                    </button>
                  </div>
                  <div
                    v-if="features.tabletNavPlacement === 'floating'"
                    class="ml-tablet-segmented"
                  >
                    <button
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{ 'is-active': features.tabletNavOrientation === 'horizontal' }"
                      @click="setNavOrientation('horizontal')"
                    >
                      {{ t('main.tablet.navOrientHorizontal') }}
                    </button>
                    <button
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{ 'is-active': features.tabletNavOrientation === 'vertical' }"
                      @click="setNavOrientation('vertical')"
                    >
                      {{ t('main.tablet.navOrientVertical') }}
                    </button>
                  </div>
                </div>

                <div class="ml-tablet-setting-row">
                  <span class="ml-tablet-setting-label">{{
                    t('main.tablet.sheetSize')
                  }}</span>
                  <div class="ml-tablet-segmented">
                    <button
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{ 'is-active': features.tabletSheetCompact }"
                      @click="setSheetCompact(true)"
                    >
                      {{ t('main.tablet.sheetCompact') }}
                    </button>
                    <button
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{ 'is-active': !features.tabletSheetCompact }"
                      @click="setSheetCompact(false)"
                    >
                      {{ t('main.tablet.sheetStandard') }}
                    </button>
                  </div>
                </div>

                <div class="ml-tablet-drawer-grid">
                  <button
                    v-for="item in layoutSettingToggles"
                    :key="item.id"
                    type="button"
                    class="ml-tablet-drawer-item"
                    :class="{
                      'is-on': item.active === true,
                      'is-toggle': item.active !== undefined
                    }"
                    :data-tool-id="item.id"
                    @click="runItem(item)"
                  >
                    <span class="ml-tablet-drawer-item-label">{{
                      item.label
                    }}</span>
                    <span
                      v-if="item.active !== undefined"
                      class="ml-tablet-drawer-item-dot"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </section>

              <!-- Card 2: Precision, Object Snaps & Stylus Controls -->
              <section
                class="ml-tablet-setting-card"
                data-testid="tablet-settings-precision"
              >
                <div class="ml-tablet-setting-card-title">
                  {{ t('main.tablet.settingsPrecisionTitle') }}
                </div>

                <div class="ml-tablet-drawer-grid">
                  <button
                    v-for="item in precisionAidItems"
                    :key="item.id"
                    type="button"
                    class="ml-tablet-drawer-item"
                    :class="{ 'is-on': item.active === true, 'is-toggle': true }"
                    :data-tool-id="item.id"
                    @click="runItem(item)"
                  >
                    <span class="ml-tablet-drawer-item-label">{{
                      item.label
                    }}</span>
                    <span class="ml-tablet-drawer-item-dot" aria-hidden="true" />
                  </button>
                </div>

                <div class="ml-tablet-setting-row">
                  <span class="ml-tablet-setting-label">{{
                    t('main.tablet.osnapModesTitle')
                  }}</span>
                  <div class="ml-tablet-osnap-chips">
                    <button
                      v-for="mode in osnapModeOptions"
                      :key="mode.bit"
                      type="button"
                      class="ml-tablet-osnap-chip"
                      :class="{
                        'is-active': acdbHasOsnapMode(features.osnapModes, mode.bit)
                      }"
                      :aria-pressed="acdbHasOsnapMode(features.osnapModes, mode.bit)"
                      :data-testid="`tablet-osnap-mode-${mode.key}`"
                      @click="toggleOsnapModeBit(mode.bit)"
                    >
                      {{ mode.label }}
                    </button>
                  </div>
                </div>

                <div class="ml-tablet-setting-row">
                  <span class="ml-tablet-setting-label">{{
                    t('main.tablet.annotationScaleLabel')
                  }}</span>
                  <div class="ml-tablet-osnap-chips">
                    <button
                      v-for="scale in tabletAnnotationScales"
                      :key="scale"
                      type="button"
                      class="ml-tablet-osnap-chip"
                      :class="{ 'is-active': currentCannoScale === scale }"
                      :data-testid="`tablet-cannoscale-${scale}`"
                      @click="setSysVar(AcDbSystemVariables.CANNOSCALE, scale)"
                    >
                      {{ scale }}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  class="ml-tablet-switch-row"
                  :class="{ 'is-active': isAnnoAllVisible }"
                  data-testid="tablet-setting-annoallvisible"
                  @click="
                    setSysVar(
                      AcDbSystemVariables.ANNOALLVISIBLE,
                      isAnnoAllVisible ? 0 : 1
                    )
                  "
                >
                  <span class="ml-tablet-switch-text">{{
                    t('main.tablet.annoAllVisibleToggle')
                  }}</span>
                  <span class="ml-tablet-switch-pill" aria-hidden="true">
                    <span class="ml-tablet-switch-knob" />
                  </span>
                </button>

                <div class="ml-tablet-setting-row">
                  <span class="ml-tablet-setting-label">{{
                    t('main.tablet.penPickMode')
                  }}</span>
                  <div class="ml-tablet-segmented">
                    <button
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{ 'is-active': features.tabletPenPickMode === 'drag-release' }"
                      @click="setPenPickMode('drag-release')"
                    >
                      {{ t('main.tablet.penDragRelease') }}
                    </button>
                    <button
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{ 'is-active': features.tabletPenPickMode === 'two-step' }"
                      @click="setPenPickMode('two-step')"
                    >
                      {{ t('main.tablet.penTwoStep') }}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  class="ml-tablet-switch-row"
                  :class="{ 'is-active': features.tabletStageDirectionOnBasePoint }"
                  @click="toggleLineStage"
                >
                  <span class="ml-tablet-switch-text">{{
                    t('main.tablet.lineStageToggle')
                  }}</span>
                  <span class="ml-tablet-switch-pill" aria-hidden="true">
                    <span class="ml-tablet-switch-knob" />
                  </span>
                </button>

                <button
                  type="button"
                  class="ml-tablet-switch-row"
                  :class="{ 'is-active': features.tabletDirectCommitOnOsnap }"
                  data-testid="tablet-setting-direct-osnap"
                  @click="toggleDirectOsnapCommit"
                >
                  <span class="ml-tablet-switch-text">{{
                    t('main.tablet.directOsnapCommit')
                  }}</span>
                  <span class="ml-tablet-switch-pill" aria-hidden="true">
                    <span class="ml-tablet-switch-knob" />
                  </span>
                </button>

                <button
                  type="button"
                  class="ml-tablet-switch-row"
                  :class="{ 'is-active': features.tabletAutoPenLock }"
                  data-testid="tablet-setting-auto-pen-lock"
                  @click="toggleAutoPenLock"
                >
                  <span class="ml-tablet-switch-text">{{
                    t('main.tablet.autoPenLock')
                  }}</span>
                  <span class="ml-tablet-switch-pill" aria-hidden="true">
                    <span class="ml-tablet-switch-knob" />
                  </span>
                </button>

                <div class="ml-tablet-setting-row">
                  <span class="ml-tablet-setting-label">{{
                    t('main.tablet.penBarrelAction')
                  }}</span>
                  <div class="ml-tablet-segmented">
                    <button
                      v-for="opt in penBarrelOptions"
                      :key="opt.value"
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{
                        'is-active': features.tabletPenBarrelAction === opt.value
                      }"
                      @click="setPenBarrelAction(opt.value)"
                    >
                      {{ opt.label }}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  class="ml-tablet-switch-row"
                  :class="{ 'is-active': features.tabletPenOnlyMode }"
                  @click="togglePenOnly"
                >
                  <span class="ml-tablet-switch-text">{{
                    t('main.tablet.actions.penOnly')
                  }}</span>
                  <span class="ml-tablet-switch-pill" aria-hidden="true">
                    <span class="ml-tablet-switch-knob" />
                  </span>
                </button>
              </section>

              <!-- Card 3: Gestures & Shortcuts -->
              <section
                class="ml-tablet-setting-card"
                data-testid="tablet-settings-gestures"
              >
                <div class="ml-tablet-setting-card-title">
                  {{ t('main.tablet.settingsGesturesTitle') }}
                </div>

                <div class="ml-tablet-setting-row">
                  <span class="ml-tablet-setting-label">{{
                    t('main.tablet.deleteGesture')
                  }}</span>
                  <div class="ml-tablet-segmented">
                    <button
                      v-for="opt in deleteGestureOptions"
                      :key="opt.value"
                      type="button"
                      class="ml-tablet-seg-btn"
                      :class="{
                        'is-active': features.tabletDeleteGesture === opt.value
                      }"
                      @click="setDeleteGesture(opt.value)"
                    >
                      {{ opt.label }}
                    </button>
                  </div>
                  <p class="ml-tablet-setting-note">
                    {{ t('main.tablet.deleteGestureHint') }}
                  </p>
                </div>

                <button
                  type="button"
                  class="ml-tablet-switch-row"
                  :class="{ 'is-active': features.tabletGestureShortcuts }"
                  @click="toggleGestureShortcuts"
                >
                  <span class="ml-tablet-switch-text">{{
                    a('gestureShortcuts')
                  }}</span>
                  <span class="ml-tablet-switch-pill" aria-hidden="true">
                    <span class="ml-tablet-switch-knob" />
                  </span>
                </button>

                <button
                  type="button"
                  class="ml-tablet-switch-row"
                  :class="{ 'is-active': features.tabletDoubleTapZoomEnabled }"
                  data-testid="tablet-setting-double-tap-zoom"
                  @click="toggleDoubleTapZoom"
                >
                  <span class="ml-tablet-switch-text">{{
                    t('main.tablet.doubleTapZoomToggle')
                  }}</span>
                  <span class="ml-tablet-switch-pill" aria-hidden="true">
                    <span class="ml-tablet-switch-knob" />
                  </span>
                </button>

                <button
                  type="button"
                  class="ml-tablet-switch-row"
                  :class="{ 'is-active': features.tabletAutoDraftEnabled }"
                  data-testid="tablet-setting-auto-draft"
                  @click="toggleAutoDraft"
                >
                  <span class="ml-tablet-switch-text">{{
                    t('main.tablet.autoDraftToggle')
                  }}</span>
                  <span class="ml-tablet-switch-pill" aria-hidden="true">
                    <span class="ml-tablet-switch-knob" />
                  </span>
                </button>

                <div class="ml-tablet-setting-row">
                  <div class="ml-tablet-setting-row-head">
                    <button
                      type="button"
                      class="ml-tablet-mini-btn"
                      data-testid="tablet-draft-save-now"
                      @click="saveDraftNow"
                    >
                      {{ t('main.tablet.saveDraftNow') }}
                    </button>
                    <button
                      type="button"
                      class="ml-tablet-mini-btn"
                      data-testid="tablet-draft-clear-now"
                      @click="clearDraftNow"
                    >
                      {{ t('main.tablet.clearDraftNow') }}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  class="ml-tablet-switch-row"
                  :class="{ 'is-active': features.tabletDrawNoPlotLayers }"
                  data-testid="tablet-setting-draw-no-plot"
                  @click="toggleDrawNoPlotLayers"
                >
                  <span class="ml-tablet-switch-text">{{
                    t('main.tablet.drawNoPlotLayersToggle')
                  }}</span>
                  <span class="ml-tablet-switch-pill" aria-hidden="true">
                    <span class="ml-tablet-switch-knob" />
                  </span>
                </button>

                <div class="ml-tablet-setting-row">
                  <div class="ml-tablet-setting-row-head">
                    <span class="ml-tablet-setting-label">
                      {{
                        t('main.tablet.longPressSensitivity', {
                          ms: features.tabletBoxLongPressMs
                        })
                      }}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="200"
                    max="600"
                    step="20"
                    :value="features.tabletBoxLongPressMs"
                    class="ml-tablet-range"
                    @input="onBoxLongPressInput"
                  />
                </div>

                <div class="ml-tablet-drawer-guide">
                  <div class="ml-tablet-drawer-group-title">
                    {{ t('main.tablet.gestureGuideTitle') }}
                  </div>
                  <p>{{ t('main.tablet.guideGestureDesc') }}</p>
                </div>
              </section>
            </div>
          </template>

          <!-- Standard Category Tool Grid -->
          <template v-else>
            <section
              v-if="activeTab === 'draw' && favoriteItems.length > 0"
              class="ml-tablet-drawer-group"
              data-testid="tablet-hub-favorites-group"
            >
              <div class="ml-tablet-drawer-group-title">
                ★ {{ t('main.tablet.favoritesGroup') }}
              </div>
              <div class="ml-tablet-drawer-grid">
                <button
                  v-for="item in favoriteItems"
                  :key="`fav-${item.id}`"
                  type="button"
                  class="ml-tablet-drawer-item"
                  :disabled="item.disabled"
                  :data-tool-id="item.id"
                  @click="runItem(item)"
                >
                  <span class="ml-tablet-drawer-item-icon" aria-hidden="true">
                    <component :is="item.svg" v-if="item.svg" />
                    <svg
                      v-else
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path
                        v-for="(d, idx) in item.paths ?? defaultToolPaths(item)"
                        :key="idx"
                        :d="d"
                      />
                    </svg>
                  </span>
                  <span class="ml-tablet-drawer-item-meta">
                    <span class="ml-tablet-drawer-item-label">{{
                      item.label
                    }}</span>
                    <span v-if="item.command" class="ml-tablet-drawer-item-cmd">{{
                      formatCmdBadge(item.command)
                    }}</span>
                  </span>
                  <span
                    role="button"
                    tabindex="0"
                    class="ml-tablet-drawer-star is-starred"
                    :data-testid="`tablet-hub-star-${item.id}`"
                    @click.stop="toggleFavorite(item.id)"
                  >
                    ★
                  </span>
                </button>
              </div>
            </section>

            <section
              v-if="activeTab === 'draw' && recentItems.length > 0"
              class="ml-tablet-drawer-group"
              data-testid="tablet-hub-recent-group"
            >
              <div class="ml-tablet-drawer-group-title">
                {{ t('main.tablet.recentGroup') }}
              </div>
              <div class="ml-tablet-drawer-grid">
                <button
                  v-for="item in recentItems"
                  :key="`rec-${item.id}`"
                  type="button"
                  class="ml-tablet-drawer-item"
                  :disabled="item.disabled"
                  :data-tool-id="item.id"
                  @click="runItem(item)"
                >
                  <span class="ml-tablet-drawer-item-icon" aria-hidden="true">
                    <component :is="item.svg" v-if="item.svg" />
                    <svg
                      v-else
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path
                        v-for="(d, idx) in item.paths ?? defaultToolPaths(item)"
                        :key="idx"
                        :d="d"
                      />
                    </svg>
                  </span>
                  <span class="ml-tablet-drawer-item-meta">
                    <span class="ml-tablet-drawer-item-label">{{
                      item.label
                    }}</span>
                    <span v-if="item.command" class="ml-tablet-drawer-item-cmd">{{
                      formatCmdBadge(item.command)
                    }}</span>
                  </span>
                  <span
                    v-if="item.active !== undefined"
                    class="ml-tablet-drawer-item-dot"
                    aria-hidden="true"
                  />
                  <span
                    v-else-if="item.command"
                    role="button"
                    tabindex="0"
                    class="ml-tablet-drawer-star"
                    :class="{ 'is-starred': isFavorite(item.id) }"
                    :data-testid="`tablet-hub-star-${item.id}`"
                    @click.stop="toggleFavorite(item.id)"
                  >
                    {{ isFavorite(item.id) ? '★' : '☆' }}
                  </span>
                </button>
              </div>
            </section>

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
                  <span class="ml-tablet-drawer-item-icon" aria-hidden="true">
                    <component :is="item.svg" v-if="item.svg" />
                    <svg
                      v-else
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path
                        v-for="(d, idx) in item.paths ?? defaultToolPaths(item)"
                        :key="idx"
                        :d="d"
                      />
                    </svg>
                  </span>
                  <span class="ml-tablet-drawer-item-meta">
                    <span class="ml-tablet-drawer-item-label">{{
                      item.label
                    }}</span>
                    <span v-if="item.command" class="ml-tablet-drawer-item-cmd">{{
                      formatCmdBadge(item.command)
                    }}</span>
                  </span>
                  <span
                    v-if="item.active !== undefined"
                    class="ml-tablet-drawer-item-dot"
                    aria-hidden="true"
                  />
                  <span
                    v-else-if="item.command"
                    role="button"
                    tabindex="0"
                    class="ml-tablet-drawer-star"
                    :class="{ 'is-starred': isFavorite(item.id) }"
                    :data-testid="`tablet-hub-star-${item.id}`"
                    @click.stop="toggleFavorite(item.id)"
                  >
                    {{ isFavorite(item.id) ? '★' : '☆' }}
                  </span>
                </button>
              </div>
            </section>
          </template>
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
  type AcApTabletDeleteGesture,
  type AcApTabletDockPosition,
  type AcApTabletNavOrientation,
  type AcApTabletNavPlacement,
  type AcApTabletPenBarrelAction,
  type AcApTabletPenPickMode,
  type AcApTabletSessionPanelSide,
  acapToggleGridEnabled,
  AcApUiRegistry,
  type AcApUiRibbonItem,
  AcEdOpenMode,
  acedSetLiveSysVar,
  POLARMODE_POLAR_TRACKING,
  togglePolarTracking
} from '@mlightcad/cad-simple-viewer'
import {
  acdbHasOsnapMode,
  acdbListAnnotationScales,
  AcDbOsnapMode,
  AcDbSystemVariables,
  acdbToggleOsnapMode
} from '@mlightcad/data-model'
import { useFullscreen } from '@vueuse/core'
import { ElMessage } from 'element-plus'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { mlTranslatePluginText } from '../../app/pluginRibbon'
import {
  isDark,
  LOCALE_OPTIONS,
  toggleDark,
  useDocumentDirtyState,
  useIsMobile,
  useLocale,
  useSettings,
  useSystemVars
} from '../../composable'
import { markComponentConfigRaw } from '../../composable/markComponentConfigRaw'
import {
  arc,
  circle,
  dimLinear,
  line,
  mirror,
  move,
  mtext,
  offset,
  polyline,
  properties,
  rect,
  scale,
  trim
} from '../../svg'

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
  command?: string
  action?: () => void
  write?: boolean
  export?: boolean
  active?: boolean
  keepOpen?: boolean
  disabled?: boolean
  svg?: ReturnType<typeof markComponentConfigRaw>
  paths?: string[]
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
    initialTab?: TabId
    openTick?: number
  }>(),
  {
    openMode: AcEdOpenMode.Write,
    initialTab: 'draw',
    openTick: 0
  }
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
const { hasUnsavedChanges, flushDraftBackup, clearDraftBackup } =
  useDocumentDirtyState()

const FAVORITES_STORAGE_KEY = 'ml.tablet.favoriteTools'
const RECENT_STORAGE_KEY = 'ml.tablet.recentTools'

function loadStoredIds(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === 'string')
      : []
  } catch {
    return []
  }
}

const favoriteIds = ref<string[]>(loadStoredIds(FAVORITES_STORAGE_KEY))
const recentIds = ref<string[]>(loadStoredIds(RECENT_STORAGE_KEY))

function isFavorite(id: string): boolean {
  return favoriteIds.value.includes(id)
}

function toggleFavorite(id: string) {
  const next = isFavorite(id)
    ? favoriteIds.value.filter(v => v !== id)
    : [id, ...favoriteIds.value].slice(0, 12)
  favoriteIds.value = next
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore storage errors
  }
}

function recordRecentTool(id: string) {
  const next = [id, ...recentIds.value.filter(v => v !== id)].slice(0, 8)
  recentIds.value = next
  try {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore storage errors
  }
}

function toggleAutoDraft() {
  AcApSettingManager.instance.tabletAutoDraftEnabled =
    !features.tabletAutoDraftEnabled
}

function toggleDrawNoPlotLayers() {
  AcApSettingManager.instance.tabletDrawNoPlotLayers =
    !features.tabletDrawNoPlotLayers
}

async function saveDraftNow() {
  if (!hasUnsavedChanges.value) {
    ElMessage.info(t('main.tablet.saveDraftNoChanges'))
    return
  }
  const saved = await flushDraftBackup()
  if (saved) {
    ElMessage.success(t('main.tablet.saveDraftSuccess'))
  } else {
    ElMessage.warning(t('main.tablet.saveDraftFailed'))
  }
}

function clearDraftNow() {
  void clearDraftBackup()
}

const activeTab = ref<TabId>(props.initialTab)
const searchQuery = ref('')
const trimmedQuery = computed(() => searchQuery.value.trim().toLowerCase())
const isWriteMode = computed(() => props.openMode === AcEdOpenMode.Write)
const exportDisabled = computed(() => AcApDocManager.instance.disableExport)

watch(
  () => [props.modelValue, props.openTick, props.initialTab] as const,
  ([open, , nextTab]) => {
    if (open) {
      activeTab.value = nextTab
      searchQuery.value = ''
    }
  }
)

const rawIcons = {
  arc: markComponentConfigRaw(arc),
  line: markComponentConfigRaw(line),
  polyline: markComponentConfigRaw(polyline),
  rect: markComponentConfigRaw(rect),
  circle: markComponentConfigRaw(circle),
  dimLinear: markComponentConfigRaw(dimLinear),
  mtext: markComponentConfigRaw(mtext),
  offset: markComponentConfigRaw(offset),
  move: markComponentConfigRaw(move),
  scale: markComponentConfigRaw(scale),
  mirror: markComponentConfigRaw(mirror),
  trim: markComponentConfigRaw(trim),
  properties: markComponentConfigRaw(properties)
}

const iconById: Partial<Record<string, ReturnType<typeof markComponentConfigRaw>>> = {
  arc: rawIcons.arc,
  line: rawIcons.line,
  pline: rawIcons.polyline,
  rectang: rawIcons.rect,
  circle: rawIcons.circle,
  dimlinear: rawIcons.dimLinear,
  dimaligned: rawIcons.dimLinear,
  mtext: rawIcons.mtext,
  offset: rawIcons.offset,
  move: rawIcons.move,
  scale: rawIcons.scale,
  mirror: rawIcons.mirror,
  trim: rawIcons.trim,
  properties: rawIcons.properties
}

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
  zoomPrev: () => t('main.tablet.actions.zoomPrev'),
  zoomWindow: () => t('main.tablet.actions.zoomWindow'),
  orbit3d: () => t('main.tablet.actions.orbit3d'),
  view: () => t('main.tablet.actions.view'),
  ucs: () => t('main.tablet.actions.ucs'),
  ucsman: () => t('main.tablet.actions.ucsman'),
  readingMode: () => t('main.tablet.actions.readingMode'),
  switchBg: () => t('main.tablet.actions.switchBg'),
  measureDist: () => t('main.tablet.actions.measureDist'),
  measureContinuous: () => t('main.verticalToolbar.measureContinuous.text'),
  measureArea: () => t('main.tablet.actions.measureArea'),
  measureAngle: () => t('main.tablet.actions.measureAngle'),
  measureArc: () => t('main.tablet.actions.measureArc'),
  measurePoint: () => t('main.verticalToolbar.measurePoint.text'),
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
): DrawerItem => ({
  id,
  label: a(id),
  command,
  svg: iconById[id],
  ...extra
})

const close = () => emit('update:modelValue', false)

const currentDb = () => AcApDocManager.instance.curDocument?.database

function setSysVar(name: string, value: number | string) {
  const db = currentDb()
  if (db) acedSetLiveSysVar(name, value, db)
}

const osnapOn = computed(() => {
  const mask = features.osnapModes
  return (
    acdbHasOsnapMode(mask, AcDbOsnapMode.EndPoint) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.MidPoint) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Center) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Node) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Quadrant) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Intersection) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Perpendicular) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Tangent)
  )
})
const isOrthoOn = computed(() => Number(systemVars.orthomode ?? 0) !== 0)
const isPolarOn = computed(
  () => (Number(systemVars.polarmode ?? 0) & POLARMODE_POLAR_TRACKING) !== 0
)
const currentCannoScale = computed(() => systemVars.cannoscale || '1:1')
const isAnnoAllVisible = computed(
  () => Number(systemVars.annoallvisible ?? 1) !== 0
)
const tabletAnnotationScales = computed(() => {
  const db = currentDb()
  const scales = db ? acdbListAnnotationScales(db).map(s => s.scaleName) : []
  const merged = scales.length > 0 ? scales : ['1:1', '1:10', '1:20', '1:50', '1:100']
  if (currentCannoScale.value && !merged.includes(currentCannoScale.value)) {
    return [currentCannoScale.value, ...merged]
  }
  return merged
})

const osnapModeOptions = computed(() => [
  { key: 'end', bit: AcDbOsnapMode.EndPoint, label: t('main.tablet.osnapEnd') },
  { key: 'mid', bit: AcDbOsnapMode.MidPoint, label: t('main.tablet.osnapMid') },
  { key: 'cen', bit: AcDbOsnapMode.Center, label: t('main.tablet.osnapCen') },
  { key: 'nod', bit: AcDbOsnapMode.Node, label: t('main.tablet.osnapNod') },
  { key: 'qua', bit: AcDbOsnapMode.Quadrant, label: t('main.tablet.osnapQua') },
  {
    key: 'int',
    bit: AcDbOsnapMode.Intersection,
    label: t('main.tablet.osnapInt')
  },
  {
    key: 'per',
    bit: AcDbOsnapMode.Perpendicular,
    label: t('main.tablet.osnapPer')
  },
  { key: 'tan', bit: AcDbOsnapMode.Tangent, label: t('main.tablet.osnapTan') }
])

function toggleOsnapModeBit(bit: AcDbOsnapMode) {
  const next = acdbToggleOsnapMode(features.osnapModes, bit)
  AcApSettingManager.instance.osnapModes = next
  features.osnapModes = next
}

let lastOsnapMask = DEFAULT_OSNAP_MASK
function toggleOsnap() {
  if (osnapOn.value) {
    lastOsnapMask = features.osnapModes || DEFAULT_OSNAP_MASK
    AcApSettingManager.instance.osnapModes = 0
  } else {
    AcApSettingManager.instance.osnapModes = lastOsnapMask || DEFAULT_OSNAP_MASK
  }
}

function togglePolar() {
  const db = currentDb()
  if (db) togglePolarTracking(db)
}

function togglePenOnly() {
  AcApSettingManager.instance.tabletPenOnlyMode = !features.tabletPenOnlyMode
}

function toggleLineStage() {
  AcApSettingManager.instance.tabletStageDirectionOnBasePoint =
    !features.tabletStageDirectionOnBasePoint
}

function toggleGestureShortcuts() {
  AcApSettingManager.instance.tabletGestureShortcuts =
    !features.tabletGestureShortcuts
}

function toggleDoubleTapZoom() {
  AcApSettingManager.instance.tabletDoubleTapZoomEnabled =
    !features.tabletDoubleTapZoomEnabled
}

function onBoxLongPressInput(e: Event) {
  const value = Number((e.target as HTMLInputElement).value)
  if (Number.isFinite(value)) {
    AcApSettingManager.instance.tabletBoxLongPressMs = value
  }
}

function toggleDirectOsnapCommit() {
  AcApSettingManager.instance.tabletDirectCommitOnOsnap =
    !features.tabletDirectCommitOnOsnap
}

function toggleAutoPenLock() {
  AcApSettingManager.instance.tabletAutoPenLock = !features.tabletAutoPenLock
}

function setPenBarrelAction(action: AcApTabletPenBarrelAction) {
  AcApSettingManager.instance.tabletPenBarrelAction = action
}

const penBarrelOptions = computed<
  Array<{ value: AcApTabletPenBarrelAction; label: string }>
>(() => [
  { value: 'none', label: t('main.tablet.barrelNone') },
  { value: 'confirm', label: t('main.tablet.barrelConfirm') },
  { value: 'toggle-ortho', label: t('main.tablet.barrelOrtho') },
  { value: 'toggle-osnap', label: t('main.tablet.barrelOsnap') }
])

function setDockPosition(pos: AcApTabletDockPosition) {
  AcApSettingManager.instance.tabletDockX = null
  AcApSettingManager.instance.tabletDockY = null
  AcApSettingManager.instance.tabletDockPosition = pos
}

function setSessionPanelSide(side: AcApTabletSessionPanelSide) {
  AcApSettingManager.instance.tabletSessionPanelSide = side
}

function setDockScale(next: number) {
  const clamped = Math.min(1.35, Math.max(0.75, Math.round(next * 100) / 100))
  AcApSettingManager.instance.tabletDockScale = clamped
}

function onDockScaleInput(e: Event) {
  const value = Number((e.target as HTMLInputElement).value)
  if (Number.isFinite(value)) setDockScale(value)
}

function resetDockLayout() {
  AcApSettingManager.instance.tabletDockX = null
  AcApSettingManager.instance.tabletDockY = null
  AcApSettingManager.instance.tabletDockScale = 1
  AcApSettingManager.instance.tabletDockPosition = 'left'
}

function setNavPlacement(mode: AcApTabletNavPlacement) {
  AcApSettingManager.instance.tabletNavPlacement = mode
}

function setNavOrientation(mode: AcApTabletNavOrientation) {
  AcApSettingManager.instance.tabletNavOrientation = mode
}

function resetNavPodLayout() {
  AcApSettingManager.instance.tabletNavX = null
  AcApSettingManager.instance.tabletNavY = null
  AcApSettingManager.instance.tabletNavOrientation = 'horizontal'
}

function setSheetCompact(compact: boolean) {
  AcApSettingManager.instance.tabletSheetCompact = compact
}

function setPenPickMode(mode: AcApTabletPenPickMode) {
  AcApSettingManager.instance.tabletPenPickMode = mode
}

function setDeleteGesture(mode: AcApTabletDeleteGesture) {
  AcApSettingManager.instance.tabletDeleteGesture = mode
}

const deleteGestureOptions = computed<
  Array<{ value: AcApTabletDeleteGesture; label: string }>
>(() => [
  { value: 'both', label: t('main.tablet.deleteGestureBoth') },
  {
    value: 'three-finger-swipe-down',
    label: t('main.tablet.deleteGestureSwipe')
  },
  { value: 'pen-scribble', label: t('main.tablet.deleteGestureScribble') },
  { value: 'off', label: t('main.tablet.deleteGestureOff') }
])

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
      cmd('zoomPrev', 'zoom\nprevious'),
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
      cmd('measureContinuous', 'measurecontinuous'),
      cmd('measureArea', 'measurearea'),
      cmd('measureAngle', 'measureangle'),
      cmd('measureArc', 'measurearc'),
      cmd('measurePoint', 'measurepoint'),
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
      cmd('markupFreehand', 'markupfreehand', { write: true }),
      cmd('markupText', 'markuptext'),
      cmd('clearMarkups', 'clearmarkups')
    ]
  }
])

const precisionAidItems = computed<DrawerItem[]>(() => [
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
    active: isOrthoOn.value,
    keepOpen: true,
    action: () => setSysVar(AcDbSystemVariables.ORTHOMODE, isOrthoOn.value ? 0 : 1)
  },
  {
    id: 'polar',
    label: a('polar'),
    active: isPolarOn.value,
    keepOpen: true,
    action: togglePolar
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
])

const layoutSettingToggles = computed<DrawerItem[]>(() => [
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
])

const searchableSettingItems = computed<DrawerItem[]>(() => [
  ...precisionAidItems.value,
  ...layoutSettingToggles.value,
  {
    id: 'penOnly',
    label: a('penOnly'),
    active: features.tabletPenOnlyMode,
    keepOpen: true,
    action: togglePenOnly
  },
  {
    id: 'gestureShortcuts',
    label: a('gestureShortcuts'),
    active: features.tabletGestureShortcuts,
    keepOpen: true,
    action: toggleGestureShortcuts
  }
])

const filteredSettingMatches = computed(() => {
  const q = trimmedQuery.value
  if (!q) return []
  return searchableSettingItems.value.filter(
    item =>
      item.label.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      (item.command?.toLowerCase().includes(q) ?? false)
  )
})

function pluginItemLabel(item: AcApUiRibbonItem): string {
  if (item.label) return item.label
  if (item.labelKey) return translatePluginKey(item.labelKey)
  return item.id
}

const pluginGroups = computed<DrawerGroup[]>(() => {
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
    case 'plugins':
      return decorate(pluginGroups.value)
    default:
      return decorate(drawGroups.value)
  }
})

const allCommandGroups = computed<DrawerGroup[]>(() =>
  decorate([
    ...drawGroups.value,
    ...modifyGroups.value,
    ...blocksLayerGroups.value,
    ...viewMeasureGroups.value,
    ...fileGroups.value,
    ...pluginGroups.value
  ])
)

const ZH_SEARCH_ALIASES: Record<string, string[]> = {
  修剪: ['trim'],
  延伸: ['extend'],
  圓角: ['fillet'],
  倒角: ['chamfer'],
  偏移: ['offset'],
  陣列: ['array'],
  鏡射: ['mirror'],
  拉伸: ['stretch'],
  聚合線: ['pline', 'polyline'],
  多段線: ['pline', 'polyline'],
  文字: ['mtext', 'text'],
  標註: ['dim'],
  圖塊: ['block', 'insert'],
  圖層: ['layer'],
  填充: ['hatch'],
  剖面線: ['hatch'],
  批註: ['markup'],
  量測: ['measure'],
  連續量距: ['measurecontinuous'],
  座標點: ['measurepoint'],
  縮放: ['zoom'],
  復原: ['undo'],
  重做: ['redo']
}

const allItemsById = computed(() => {
  const map = new Map<string, DrawerItem>()
  for (const g of allCommandGroups.value) {
    for (const item of g.items) {
      if (!map.has(item.id)) map.set(item.id, item)
    }
  }
  return map
})

const favoriteItems = computed<DrawerItem[]>(() =>
  favoriteIds.value
    .map(id => allItemsById.value.get(id))
    .filter((item): item is DrawerItem => Boolean(item))
)

const recentItems = computed<DrawerItem[]>(() =>
  recentIds.value
    .map(id => allItemsById.value.get(id))
    .filter((item): item is DrawerItem => Boolean(item))
)

const filteredCommandGroups = computed<DrawerGroup[]>(() => {
  const q = trimmedQuery.value
  if (!q) return []
  const aliasTokens = Object.entries(ZH_SEARCH_ALIASES)
    .filter(([zh]) => zh.includes(q) || q.includes(zh))
    .flatMap(([, cmds]) => cmds)
  return allCommandGroups.value
    .map(group => ({
      ...group,
      items: group.items.filter(item => {
        const label = item.label.toLowerCase()
        const id = item.id.toLowerCase()
        const cmd = item.command?.toLowerCase() ?? ''
        if (label.includes(q) || id.includes(q) || cmd.includes(q)) return true
        return aliasTokens.some(tok => id.includes(tok) || cmd.includes(tok))
      })
    }))
    .filter(group => group.items.length > 0)
})

function defaultToolPaths(item: DrawerItem): string[] {
  if (item.id.startsWith('dim')) {
    return ['M4 17h16', 'M7 13v4M17 13v4', 'm4 8 16 0']
  }
  if (item.id.startsWith('measure')) {
    return ['M21 7 7 21 3 17 17 3z', 'M14 6 16 8', 'M11 9 13 11']
  }
  if (item.id.startsWith('markup')) {
    return ['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z']
  }
  if (item.id === 'erase' || item.id.startsWith('clear')) {
    return ['M4 7h16', 'M9 7V5h6v2', 'M6 7l1 12h10l1-12']
  }
  if (item.id === 'layer' || item.id.includes('block') || item.id === 'insert') {
    return ['m12 3 9 4.5-9 4.5-9-4.5Z', 'm3 12 9 4.5 9-4.5', 'm3 16.5 9 4.5 9-4.5']
  }
  if (item.id === 'zoomExtents' || item.id === 'zoomWindow' || item.id === 'view') {
    return ['M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5']
  }
  return ['M5 12h14', 'M12 5v14']
}

function formatCmdBadge(command: string): string {
  return command.replace(/\s+/g, ' ').toUpperCase()
}

function runItem(item: DrawerItem) {
  if (item.disabled) return
  if (item.command) {
    recordRecentTool(item.id)
  }
  if (!item.keepOpen) close()
  if (item.action) {
    item.action()
    return
  }
  if (item.command) {
    AcApDocManager.instance.sendStringToExecute(item.command)
  }
}

function onDrawerKeyDown(e: KeyboardEvent) {
  if (!props.modelValue || e.key !== 'Escape') return
  e.preventDefault()
  e.stopPropagation()
  close()
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onDrawerKeyDown, true)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onDrawerKeyDown, true)
  }
})
</script>

<style scoped>
.ml-tablet-drawer-scrim {
  position: absolute;
  inset: 0;
  z-index: 60;
  background: rgba(6, 10, 18, 0.52);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  pointer-events: auto;
}

.ml-tablet-drawer {
  width: min(820px, 94vw);
  height: min(640px, 88vh);
  display: flex;
  flex-direction: column;
  border-radius: 20px;
  background: var(--el-bg-color-overlay, rgba(20, 25, 36, 0.98));
  color: var(--el-text-color-primary, #e5e7eb);
  border: 1px solid var(--el-border-color-light, rgba(148, 163, 184, 0.24));
  box-shadow: 0 24px 56px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}

.ml-tablet-drawer-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 14px 18px 10px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.14);
}

.ml-tablet-drawer-titles {
  flex: 1 1 200px;
  min-width: 0;
}

.ml-tablet-drawer-title {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.ml-tablet-drawer-subtitle {
  margin-top: 2px;
  font-size: 12px;
  color: var(--el-text-color-secondary, #94a3b8);
}

.ml-tablet-search-wrap {
  position: relative;
  flex: 1 1 240px;
  min-width: 180px;
  display: flex;
  align-items: center;
}

.ml-tablet-search-icon {
  position: absolute;
  left: 11px;
  color: #94a3b8;
  pointer-events: none;
}

.ml-tablet-search-input {
  width: 100%;
  height: 36px;
  padding: 0 30px 0 34px;
  border-radius: 18px;
  border: 1px solid rgba(148, 163, 184, 0.26);
  background: rgba(15, 23, 42, 0.65);
  color: #f8fafc;
  font: inherit;
  font-size: 13px;
  outline: none;
}

.ml-tablet-search-input:focus {
  border-color: var(--el-color-primary, #08a5de);
}

.ml-tablet-search-clear {
  position: absolute;
  right: 8px;
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 50%;
  background: rgba(148, 163, 184, 0.2);
  color: #e2e8f0;
  font-size: 14px;
  cursor: pointer;
}

.ml-tablet-drawer-close {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--el-border-color, rgba(148, 163, 184, 0.3));
  background: transparent;
  color: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.ml-tablet-hub-status-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px 18px;
  background: rgba(15, 23, 42, 0.45);
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
}

.ml-tablet-hub-status-label {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
}

.ml-tablet-hub-status-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ml-tablet-hub-pill {
  height: 26px;
  padding: 0 10px;
  border-radius: 13px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(30, 41, 59, 0.6);
  color: #cbd5e1;
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}

.ml-tablet-hub-pill.is-on {
  border-color: rgba(56, 189, 248, 0.7);
  background: rgba(8, 165, 222, 0.22);
  color: #7dd3fc;
}

.ml-tablet-drawer-tabs {
  display: flex;
  gap: 6px;
  padding: 10px 18px 8px;
  overflow-x: auto;
  scrollbar-width: none;
  flex-shrink: 0;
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
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 8px 18px calc(22px + env(safe-area-inset-bottom, 0px));
  -webkit-overflow-scrolling: touch;
}

.ml-tablet-hub-empty {
  padding: 36px 16px;
  text-align: center;
  color: #94a3b8;
  font-size: 13.5px;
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
  grid-template-columns: repeat(auto-fill, minmax(144px, 1fr));
  gap: 8px;
}

.ml-tablet-drawer-item {
  position: relative;
  min-height: 48px;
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
  gap: 9px;
  transition:
    background-color 0.14s ease,
    border-color 0.14s ease;
}

.ml-tablet-drawer-item-icon {
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: rgba(56, 189, 248, 0.12);
  color: #7dd3fc;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ml-tablet-drawer-item-icon svg {
  width: 17px;
  height: 17px;
}

.ml-tablet-drawer-item-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.ml-tablet-drawer-item-cmd {
  font-size: 9.5px;
  color: #94a3b8;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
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

.ml-tablet-settings-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 12px;
}

.ml-tablet-setting-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.56);
  border: 1px solid rgba(148, 163, 184, 0.2);
}

.ml-tablet-setting-card-title {
  font-size: 13px;
  font-weight: 700;
  color: #38bdf8;
}

.ml-tablet-setting-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.ml-tablet-setting-row-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ml-tablet-setting-label {
  font-size: 12px;
  font-weight: 600;
  color: #cbd5e1;
}

.ml-tablet-setting-note {
  margin: 2px 0 0;
  font-size: 11px;
  line-height: 1.4;
  color: #94a3b8;
}

.ml-tablet-inline-btns {
  display: inline-flex;
  gap: 4px;
}

.ml-tablet-mini-btn {
  height: 24px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: rgba(30, 41, 59, 0.8);
  color: #cbd5e1;
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}

.ml-tablet-range {
  width: 100%;
  accent-color: #08a5de;
}

.ml-tablet-segmented {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 3px;
  border-radius: 10px;
  background: rgba(30, 41, 59, 0.78);
  border: 1px solid rgba(148, 163, 184, 0.18);
}

.ml-tablet-seg-btn {
  min-height: 30px;
  padding: 4px 6px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #cbd5e1;
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}

.ml-tablet-seg-btn.is-active {
  background: var(--el-color-primary, #08a5de);
  color: #fff;
}

.ml-tablet-osnap-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ml-tablet-osnap-chip {
  height: 28px;
  padding: 0 10px;
  border-radius: 14px;
  border: 1px solid rgba(148, 163, 184, 0.26);
  background: rgba(30, 41, 59, 0.65);
  color: #cbd5e1;
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}

.ml-tablet-osnap-chip.is-active {
  border-color: rgba(56, 189, 248, 0.7);
  background: rgba(8, 165, 222, 0.24);
  color: #7dd3fc;
}

.ml-tablet-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(30, 41, 59, 0.56);
  color: #e2e8f0;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.ml-tablet-switch-row.is-active {
  border-color: rgba(8, 165, 222, 0.55);
  background: rgba(8, 165, 222, 0.14);
}

.ml-tablet-switch-pill {
  flex: 0 0 auto;
  position: relative;
  width: 34px;
  height: 20px;
  border-radius: 10px;
  background: rgba(148, 163, 184, 0.35);
}

.ml-tablet-switch-row.is-active .ml-tablet-switch-pill {
  background: var(--el-color-primary, #08a5de);
}

.ml-tablet-switch-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.15s ease;
}

.ml-tablet-switch-row.is-active .ml-tablet-switch-knob {
  transform: translateX(14px);
}

.ml-tablet-drawer-guide {
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--el-fill-color-light, rgba(255, 255, 255, 0.04));
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--el-text-color-regular, #cbd5e1);
}

.ml-tablet-drawer-guide p {
  margin: 0;
}

.ml-tablet-drawer-fade-enter-active,
.ml-tablet-drawer-fade-leave-active {
  transition: opacity 0.16s ease;
}

.ml-tablet-drawer-fade-enter-active .ml-tablet-drawer,
.ml-tablet-drawer-fade-leave-active .ml-tablet-drawer {
  transition: transform 0.2s ease;
}

.ml-tablet-drawer-fade-enter-from,
.ml-tablet-drawer-fade-leave-to {
  opacity: 0;
}

.ml-tablet-drawer-fade-enter-from .ml-tablet-drawer,
.ml-tablet-drawer-fade-leave-to .ml-tablet-drawer {
  transform: scale(0.96);
}

.ml-tablet-drawer-star {
  margin-left: auto;
  padding: 4px 6px;
  font-size: 14px;
  line-height: 1;
  color: rgba(148, 163, 184, 0.55);
  border-radius: 6px;
  cursor: pointer;
}

.ml-tablet-drawer-star.is-starred {
  color: #f59e0b;
}
</style>
