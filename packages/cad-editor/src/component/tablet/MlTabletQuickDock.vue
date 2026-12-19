<template>
  <div
    v-if="!suppressed"
    ref="wrapRef"
    class="ml-tablet-quick-wrap"
    :class="[`is-${dockPosition}`, { 'is-free-pos': hasCustomPosition }]"
    :style="wrapStyle"
    data-tablet-ui="quick-dock"
  >
    <!-- Collapsed compact pill to restore quick CAD toolbar -->
    <button
      v-if="collapsed"
      type="button"
      class="ml-tablet-dock-restore"
      data-testid="tablet-dock-restore"
      :aria-label="t('main.tablet.dockExpand')"
      @pointerdown.stop
      @click.stop="collapsed = false"
    >
      <svg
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
        <path v-if="dockPosition === 'top'" d="m6 9 6 6 6-6" />
        <path v-else d="m9 18 6-6-6-6" />
      </svg>
      <span>{{ t('main.tablet.dockExpand') }}</span>
    </button>

    <!-- Unified always-visible category dock (free drag + scale + live context) -->
    <aside
      v-else
      ref="dockRef"
      class="ml-tablet-quick-dock"
      :class="[
        `is-${dockPosition}`,
        `is-ctx-${dockContext}`,
        { 'is-dragging': isDraggingDock, 'is-resizing': isResizingDock }
      ]"
      data-testid="tablet-quick-dock"
      :data-context="dockContext"
      :aria-label="t('main.tablet.dockTitle')"
      @pointerdown.stop
    >
      <div class="ml-tablet-dock-head">
        <button
          type="button"
          class="ml-tablet-dock-drag"
          data-testid="tablet-dock-drag-handle"
          :title="t('main.tablet.dragHandleHint')"
          :aria-label="t('main.tablet.dragHandleHint')"
          @pointerdown.stop.prevent="onDockDragStart"
        >
          <svg
            viewBox="0 0 24 24"
            width="12"
            height="12"
            fill="currentColor"
            aria-hidden="true"
          >
            <circle cx="9" cy="6" r="1.5" />
            <circle cx="15" cy="6" r="1.5" />
            <circle cx="9" cy="12" r="1.5" />
            <circle cx="15" cy="12" r="1.5" />
            <circle cx="9" cy="18" r="1.5" />
            <circle cx="15" cy="18" r="1.5" />
          </svg>
        </button>
        <span
          class="ml-tablet-context-badge"
          :class="`is-${dockContext}`"
          data-testid="tablet-dock-context-badge"
        >
          {{ contextBadgeLabel }}
        </span>
        <button
          type="button"
          class="ml-tablet-dock-collapse"
          data-testid="tablet-dock-collapse"
          :title="t('main.tablet.dockCollapse')"
          :aria-label="t('main.tablet.dockCollapse')"
          @click.stop="toggleCollapsed"
        >
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path v-if="dockPosition === 'top'" d="m18 15-6-6-6 6" />
            <path v-else d="m15 18-6-6 6-6" />
          </svg>
        </button>
      </div>

      <div class="ml-tablet-dock-scroll">
        <!-- Pinned Contextual Quick Controls (always reachable even across category switches) -->
        <div
          v-if="dockContext === 'command'"
          class="ml-tablet-dock-group ml-tablet-dock-pinned"
        >
          <button
            type="button"
            class="ml-tablet-dock-item is-confirm"
            :class="{ 'is-staged': hasStagedPoint }"
            data-testid="tablet-dock-confirm"
            :title="t('main.tablet.actions.confirm')"
            @click="confirmCommand"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M5 13l4 4L19 7" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.confirmShort')
            }}</span>
          </button>

          <button
            v-if="canOpenDistancePad"
            type="button"
            class="ml-tablet-dock-item is-active"
            data-testid="tablet-dock-distance"
            :title="t('main.tablet.actions.inputDistance')"
            @click="openDistancePad"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M4 7h16v10H4z" />
                <path d="M8 7v4m4-4v3m4-3v4" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.inputDistanceShort')
            }}</span>
          </button>

          <button
            v-if="hasUndoKeyword"
            type="button"
            class="ml-tablet-dock-item"
            data-testid="tablet-dock-undo-step"
            :title="t('main.tablet.undoStepShort')"
            @click="triggerUndoStep"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M9 14 4 9l5-5" />
                <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.undoStepShort')
            }}</span>
          </button>

          <button
            type="button"
            class="ml-tablet-dock-item is-danger"
            data-testid="tablet-dock-cancel"
            :title="t('main.tablet.actions.cancel')"
            @click="cancelCommand"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.cancelShort')
            }}</span>
          </button>

          <button
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': hasAnyOsnap }"
            data-testid="tablet-dock-osnap"
            :title="t('main.tablet.actions.osnap')"
            :aria-pressed="hasAnyOsnap"
            @click="toggleOsnap"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <component :is="rawIcons.osnap" />
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.osnapShort')
            }}</span>
          </button>

          <button
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': isOrthoOn }"
            data-testid="tablet-dock-ortho"
            :title="t('main.tablet.actions.ortho')"
            :aria-pressed="isOrthoOn"
            @click="
              toggleSysVarFlag(AcDbSystemVariables.ORTHOMODE, isOrthoOn)
            "
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <component :is="rawIcons.orthoMode" />
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.orthoShort')
            }}</span>
          </button>

          <button
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': isPolarOn }"
            data-testid="tablet-dock-polar"
            :title="t('main.tablet.actions.polar')"
            :aria-pressed="isPolarOn"
            @click="togglePolar"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <component :is="rawIcons.polarTracking" />
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.polarShort')
            }}</span>
          </button>

          <button
            v-if="isWriteMode"
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': penPickMode === 'two-step' }"
            data-testid="tablet-dock-pen-mode"
            :aria-pressed="penPickMode === 'two-step'"
            :title="t('main.tablet.penPickMode')"
            @click="togglePenPickMode"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="8" />
                <circle cx="12" cy="12" r="2.5" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              penPickMode === 'two-step'
                ? t('main.tablet.penTwoStepShort')
                : t('main.tablet.penDragReleaseShort')
            }}</span>
          </button>
        </div>

        <div
          v-else-if="dockContext === 'selection'"
          class="ml-tablet-dock-group ml-tablet-dock-pinned"
        >
          <button
            v-if="isWriteMode"
            type="button"
            class="ml-tablet-dock-item"
            data-testid="tablet-dock-sel-move"
            :title="t('main.tablet.actions.move')"
            @click="runCommand('move')"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <component :is="rawIcons.move" />
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.moveShort')
            }}</span>
          </button>

          <button
            v-if="isWriteMode"
            type="button"
            class="ml-tablet-dock-item"
            data-testid="tablet-dock-sel-copy"
            :title="t('main.tablet.actions.copy')"
            @click="runCommand('copy')"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M8 8m0 2a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z" />
                <path d="M16 8v-2a2 2 0 0 0 -2 -2h-8a2 2 0 0 0 -2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.copyShort')
            }}</span>
          </button>

          <button
            v-if="isWriteMode"
            type="button"
            class="ml-tablet-dock-item"
            data-testid="tablet-dock-sel-rotate"
            :title="t('main.tablet.actions.rotate')"
            @click="runCommand('rotate')"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <path d="M21 3v6h-6" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.rotateShort')
            }}</span>
          </button>

          <button
            v-if="isWriteMode"
            type="button"
            class="ml-tablet-dock-item is-danger"
            data-testid="tablet-dock-sel-erase"
            :title="t('main.tablet.actions.erase')"
            @click="runCommand('erase')"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M4 7h16" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
                <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" />
                <path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.eraseShort')
            }}</span>
          </button>

          <button
            type="button"
            class="ml-tablet-dock-item"
            data-testid="tablet-dock-properties"
            :title="t('main.tablet.actions.properties')"
            @click="runCommand('properties')"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <component :is="rawIcons.properties" />
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.propertiesShort')
            }}</span>
          </button>

          <button
            type="button"
            class="ml-tablet-dock-item is-danger"
            data-testid="tablet-dock-deselect"
            :title="t('main.tablet.actions.deselect')"
            @click="clearSelection"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.deselectShort')
            }}</span>
          </button>
        </div>

        <div v-else class="ml-tablet-dock-group ml-tablet-dock-pinned">
          <template v-if="navPlacement === 'docked'">
            <button
              type="button"
              class="ml-tablet-dock-item"
              :class="{ 'is-active': viewMode === AcEdViewMode.SELECTION }"
              data-testid="tablet-mode-select"
              :aria-pressed="viewMode === AcEdViewMode.SELECTION"
              :title="t('main.tablet.selectMode')"
              @click="switchMode(AcEdViewMode.SELECTION)"
            >
              <span class="ml-tablet-dock-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.9"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="m4 4 7 16 2.5-6.5L20 11 4 4z" />
                </svg>
              </span>
              <span class="ml-tablet-dock-label">{{
                t('main.tablet.selectMode')
              }}</span>
            </button>

            <button
              type="button"
              class="ml-tablet-dock-item"
              :class="{ 'is-active': viewMode === AcEdViewMode.PAN }"
              data-testid="tablet-mode-pan"
              :aria-pressed="viewMode === AcEdViewMode.PAN"
              :title="t('main.tablet.panMode')"
              @click="switchMode(AcEdViewMode.PAN)"
            >
              <span class="ml-tablet-dock-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.9"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M18 11V6a2 2 0 0 0-4 0" />
                  <path d="M14 10V4a2 2 0 0 0-4 0v6" />
                  <path d="M10 10.5V6a2 2 0 0 0-4 0v8" />
                  <path
                    d="M6 14v-1a2 2 0 0 0-4 0v2c0 4.4 3.6 8 8 8h2c3.3 0 6-2.7 6-6v-6a2 2 0 0 0-4 0"
                  />
                </svg>
              </span>
              <span class="ml-tablet-dock-label">{{
                t('main.tablet.panMode')
              }}</span>
            </button>
          </template>

          <button
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': features.tabletPenOnlyMode }"
            data-testid="tablet-dock-pen-only"
            :aria-pressed="features.tabletPenOnlyMode"
            :title="t('main.tablet.actions.penOnly')"
            @click="togglePenOnlyMode"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.penOnlyShort')
            }}</span>
          </button>

          <button
            v-if="isWriteMode && navPlacement === 'docked'"
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': penPickMode === 'two-step' }"
            data-testid="tablet-dock-pen-mode"
            :aria-pressed="penPickMode === 'two-step'"
            :title="t('main.tablet.penPickMode')"
            @click="togglePenPickMode"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="8" />
                <circle cx="12" cy="12" r="2.5" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              penPickMode === 'two-step'
                ? t('main.tablet.penTwoStepShort')
                : t('main.tablet.penDragReleaseShort')
            }}</span>
          </button>
        </div>

        <span class="ml-tablet-dock-sep" aria-hidden="true" />

        <!-- Long-press + 4-way swipe Category Switcher (tap opens full category picker) -->
        <button
          type="button"
          class="ml-tablet-dock-cat-trigger"
          :class="{
            'is-holding': catHoldActive,
            'is-menu-open': catMenuOpen
          }"
          data-testid="tablet-dock-category-switcher"
          :title="t('main.tablet.catHoldSwipeHint')"
          :aria-expanded="catMenuOpen"
          @pointerdown.stop.prevent="onCategoryPointerDown"
          @keydown.left.prevent="stepCategory(-1)"
          @keydown.up.prevent="stepCategory(-1)"
          @keydown.right.prevent="stepCategory(1)"
          @keydown.down.prevent="stepCategory(1)"
        >
          <span class="ml-tablet-dock-cat-name">{{ activeCategoryLabel }}</span>
          <span class="ml-tablet-dock-cat-dots" aria-hidden="true">
            <span
              v-for="tab in categoryTabs"
              :key="tab.id"
              class="ml-tablet-dock-cat-dot"
              :class="{ 'is-active': activeCategory === tab.id }"
            />
          </span>
        </button>

        <button
          v-if="isWriteMode"
          type="button"
          class="ml-tablet-dock-cat-swap"
          :class="{ 'is-modify': activeCategory === 'modify' }"
          data-testid="tablet-dock-quick-swap"
          :title="t('main.tablet.quickSwapDrawModify')"
          @click.stop="toggleDrawModifyCategory"
        >
          {{ t('main.tablet.quickSwapDrawModify') }}
        </button>

        <!-- Active Category Tool Buttons -->
        <div class="ml-tablet-dock-group">
          <button
            v-for="item in activeCategoryItems"
            :key="item.id"
            type="button"
            class="ml-tablet-dock-item"
            :class="{
              'is-active': item.active ?? (item.command ? isCommandRunning(item.command) : false),
              'is-danger': item.danger
            }"
            :data-testid="item.testId ?? `tablet-dock-${item.id}`"
            :title="item.label"
            :aria-pressed="item.active"
            @click="item.run()"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <component :is="item.svg" v-if="item.svg" />
              <svg
                v-else
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path v-for="(d, idx) in item.paths ?? []" :key="idx" :d="d" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{ item.shortLabel ?? item.label }}</span>
          </button>
        </div>

        <!-- Bar customization & Guide (always accessible at bar end) -->
        <span class="ml-tablet-dock-sep" aria-hidden="true" />

        <div class="ml-tablet-dock-group">
          <button
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': adjustOpen }"
            data-testid="tablet-dock-adjust"
            :aria-expanded="adjustOpen"
            :title="t('main.tablet.adjustTitle')"
            @click="toggleAdjust"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="18" x2="20" y2="18" />
                <circle cx="9" cy="6" r="2.2" fill="currentColor" />
                <circle cx="15" cy="12" r="2.2" fill="currentColor" />
                <circle cx="10" cy="18" r="2.2" fill="currentColor" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.adjust')
            }}</span>
          </button>

          <button
            type="button"
            class="ml-tablet-dock-item"
            :class="{ 'is-active': guideOpen }"
            data-testid="tablet-dock-guide"
            :aria-expanded="guideOpen"
            :title="t('main.tablet.dockGuide')"
            @click="toggleGuide"
          >
            <span class="ml-tablet-dock-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M9.6 9.5a2.6 2.6 0 0 1 4.9.9c0 1.6-2.5 2-2.5 3.3" />
                <path d="M12 17.2h.01" />
              </svg>
            </span>
            <span class="ml-tablet-dock-label">{{
              t('main.tablet.dockGuide')
            }}</span>
          </button>
        </div>
      </div>

      <!-- Bottom-right corner resize grip -->
      <button
        type="button"
        class="ml-tablet-dock-resizer"
        data-testid="tablet-dock-resize-handle"
        :title="t('main.tablet.resizeHandleHint')"
        :aria-label="t('main.tablet.resizeHandleHint')"
        @pointerdown.stop.prevent="onDockResizeStart"
      >
        <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
          <path
            d="M11 3L3 11M11 7L7 11"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          />
        </svg>
      </button>
    </aside>

    <!-- Live Hold+Swipe Category Feedback HUD -->
    <div
      v-if="catHoldActive"
      class="ml-tablet-cat-swipe-hud"
      :style="popoverStyle"
      data-testid="tablet-category-swipe-hud"
      role="status"
      @pointerdown.stop
    >
      <span class="ml-tablet-cat-swipe-arrow" aria-hidden="true">{{
        catSwipePreviewArrow
      }}</span>
      <span class="ml-tablet-cat-swipe-target">{{
        catSwipePreviewLabel
      }}</span>
    </div>

    <!-- Quick Tap Category Menu Popover -->
    <section
      v-if="catMenuOpen && !collapsed"
      class="ml-tablet-cat-popover"
      :style="popoverStyle"
      data-testid="tablet-category-menu"
      role="menu"
      @pointerdown.stop
    >
      <div class="ml-tablet-guide-head">
        <span class="ml-tablet-guide-title">{{
          t('main.tablet.catSwipeLabel')
        }}</span>
        <button
          type="button"
          class="ml-tablet-guide-close"
          :aria-label="t('main.tablet.close')"
          @click="catMenuOpen = false"
        >
          <svg
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div class="ml-tablet-cat-grid">
        <button
          v-for="tab in categoryTabs"
          :key="tab.id"
          type="button"
          role="menuitemradio"
          class="ml-tablet-cat-option"
          :class="{ 'is-active': activeCategory === tab.id }"
          :data-testid="`tablet-tab-${tab.id}`"
          :aria-checked="activeCategory === tab.id"
          @click="selectCategoryFromMenu(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>
      <p class="ml-tablet-adjust-hint">
        {{ t('main.tablet.catHoldSwipeHint') }}
      </p>
    </section>

    <!-- Live Adjust Popover (dock drag/scale, nav pod, delete gesture, line staging, pen pick, sheet density) -->
    <section
      v-if="adjustOpen && !collapsed"
      class="ml-tablet-adjust-popover"
      :style="popoverStyle"
      data-testid="tablet-adjust-popover"
      role="dialog"
      :aria-label="t('main.tablet.adjustTitle')"
      @pointerdown.stop
    >
      <div class="ml-tablet-guide-head">
        <span class="ml-tablet-guide-title">{{
          t('main.tablet.adjustTitle')
        }}</span>
        <button
          type="button"
          class="ml-tablet-guide-close"
          :aria-label="t('main.tablet.close')"
          @click="adjustOpen = false"
        >
          <svg
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="ml-tablet-adjust-body">
        <div class="ml-tablet-adjust-row">
          <div class="ml-tablet-adjust-head-inline">
            <span class="ml-tablet-adjust-label">
              {{ t('main.tablet.dockPosition') }}
            </span>
            <button
              type="button"
              class="ml-tablet-mini-reset"
              data-testid="tablet-adjust-dock-reset"
              @click="resetDockLayout"
            >
              {{ t('main.tablet.dockScaleReset') }}
            </button>
          </div>
          <div class="ml-tablet-segmented">
            <button
              type="button"
              class="ml-tablet-seg-btn"
              :class="{ 'is-active': dockPosition === 'left' }"
              data-testid="tablet-adjust-dock-left"
              @click="setDockPosition('left')"
            >
              {{ t('main.tablet.dockLeft') }}
            </button>
            <button
              type="button"
              class="ml-tablet-seg-btn"
              :class="{ 'is-active': dockPosition === 'top' }"
              data-testid="tablet-adjust-dock-top"
              @click="setDockPosition('top')"
            >
              {{ t('main.tablet.dockTop') }}
            </button>
          </div>
          <p class="ml-tablet-adjust-hint">
            {{ t('main.tablet.dockDragTip') }}
          </p>
        </div>

        <div class="ml-tablet-adjust-row">
          <div class="ml-tablet-adjust-head-inline">
            <span class="ml-tablet-adjust-label">
              {{
                t('main.tablet.dockScale', {
                  pct: Math.round(dockScale * 100)
                })
              }}
            </span>
            <div class="ml-tablet-scale-btns">
              <button
                type="button"
                class="ml-tablet-scale-step"
                data-testid="tablet-adjust-scale-down"
                :aria-label="t('main.tablet.resizeHandleHint')"
                @click="nudgeScale(-0.1)"
              >
                <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                  <path d="M3 8h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                </svg>
              </button>
              <button
                type="button"
                class="ml-tablet-scale-step"
                data-testid="tablet-adjust-scale-up"
                :aria-label="t('main.tablet.resizeHandleHint')"
                @click="nudgeScale(0.1)"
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
            :value="dockScale"
            class="ml-tablet-scale-slider"
            data-testid="tablet-adjust-scale-slider"
            @input="onScaleSliderInput"
          />
        </div>

        <div class="ml-tablet-adjust-row">
          <div class="ml-tablet-adjust-label">
            {{ t('main.tablet.deleteGesture') }}
          </div>
          <div class="ml-tablet-segmented ml-tablet-segmented-quad">
            <button
              v-for="opt in deleteGestureOptions"
              :key="opt.value"
              type="button"
              class="ml-tablet-seg-btn"
              :class="{ 'is-active': features.tabletDeleteGesture === opt.value }"
              :data-testid="`tablet-adjust-delete-${opt.value}`"
              @click="setDeleteGesture(opt.value)"
            >
              {{ opt.label }}
            </button>
          </div>
          <p class="ml-tablet-adjust-hint">
            {{ t('main.tablet.deleteGestureHint') }}
          </p>
        </div>

        <button
          type="button"
          class="ml-tablet-adjust-toggle"
          :class="{ 'is-active': features.tabletStageDirectionOnBasePoint }"
          data-testid="tablet-adjust-line-stage"
          :aria-pressed="features.tabletStageDirectionOnBasePoint"
          @click="toggleLineStage"
        >
          <div class="ml-tablet-adjust-toggle-text">
            <span class="ml-tablet-adjust-toggle-title">{{
              t('main.tablet.lineStageToggle')
            }}</span>
            <span class="ml-tablet-adjust-toggle-sub">{{
              t('main.tablet.lineStageHint')
            }}</span>
          </div>
          <span class="ml-tablet-switch-pill" aria-hidden="true">
            <span class="ml-tablet-switch-knob" />
          </span>
        </button>

        <div class="ml-tablet-adjust-row">
          <div class="ml-tablet-adjust-label">
            {{ t('main.tablet.penPickMode') }}
          </div>
          <div class="ml-tablet-segmented">
            <button
              type="button"
              class="ml-tablet-seg-btn"
              :class="{ 'is-active': penPickMode === 'drag-release' }"
              data-testid="tablet-adjust-pen-drag"
              @click="setPenPickMode('drag-release')"
            >
              {{ t('main.tablet.penDragRelease') }}
            </button>
            <button
              type="button"
              class="ml-tablet-seg-btn"
              :class="{ 'is-active': penPickMode === 'two-step' }"
              data-testid="tablet-adjust-pen-twostep"
              @click="setPenPickMode('two-step')"
            >
              {{ t('main.tablet.penTwoStep') }}
            </button>
          </div>
          <p class="ml-tablet-adjust-hint">
            {{
              penPickMode === 'two-step'
                ? t('main.tablet.penTwoStepHint')
                : t('main.tablet.penDragReleaseHint')
            }}
          </p>
        </div>

        <div class="ml-tablet-adjust-row">
          <div class="ml-tablet-adjust-label">
            {{ t('main.tablet.sheetSize') }}
          </div>
          <div class="ml-tablet-segmented">
            <button
              type="button"
              class="ml-tablet-seg-btn"
              :class="{ 'is-active': features.tabletSheetCompact }"
              data-testid="tablet-adjust-sheet-compact"
              @click="setSheetCompact(true)"
            >
              {{ t('main.tablet.sheetCompact') }}
            </button>
            <button
              type="button"
              class="ml-tablet-seg-btn"
              :class="{ 'is-active': !features.tabletSheetCompact }"
              data-testid="tablet-adjust-sheet-standard"
              @click="setSheetCompact(false)"
            >
              {{ t('main.tablet.sheetStandard') }}
            </button>
          </div>
        </div>

        <button
          type="button"
          class="ml-tablet-adjust-toggle"
          :class="{ 'is-active': features.tabletPenOnlyMode }"
          data-testid="tablet-adjust-pen-only"
          :aria-pressed="features.tabletPenOnlyMode"
          @click="togglePenOnlyMode"
        >
          <div class="ml-tablet-adjust-toggle-text">
            <span class="ml-tablet-adjust-toggle-title">{{
              t('main.tablet.actions.penOnly')
            }}</span>
            <span class="ml-tablet-adjust-toggle-sub">{{
              t('main.tablet.penOnlyHint')
            }}</span>
          </div>
          <span class="ml-tablet-switch-pill" aria-hidden="true">
            <span class="ml-tablet-switch-knob" />
          </span>
        </button>

        <div class="ml-tablet-adjust-row">
          <div class="ml-tablet-adjust-head-inline">
            <span class="ml-tablet-adjust-label">
              {{ t('main.tablet.navPlacementLabel') }}
            </span>
            <button
              v-if="navPlacement === 'floating'"
              type="button"
              class="ml-tablet-mini-reset"
              data-testid="tablet-adjust-nav-reset"
              @click="resetNavLayout"
            >
              {{ t('main.tablet.navReset') }}
            </button>
          </div>
          <div class="ml-tablet-segmented">
            <button
              type="button"
              class="ml-tablet-seg-btn"
              :class="{ 'is-active': navPlacement === 'floating' }"
              data-testid="tablet-adjust-nav-floating"
              @click="setNavPlacement('floating')"
            >
              {{ t('main.tablet.navPlacementFloating') }}
            </button>
            <button
              type="button"
              class="ml-tablet-seg-btn"
              :class="{ 'is-active': navPlacement === 'docked' }"
              data-testid="tablet-adjust-nav-docked"
              @click="setNavPlacement('docked')"
            >
              {{ t('main.tablet.navPlacementDocked') }}
            </button>
          </div>
          <div
            v-if="navPlacement === 'floating'"
            class="ml-tablet-segmented"
          >
            <button
              type="button"
              class="ml-tablet-seg-btn"
              :class="{ 'is-active': navOrientation === 'horizontal' }"
              data-testid="tablet-adjust-nav-horizontal"
              @click="setNavOrientation('horizontal')"
            >
              {{ t('main.tablet.navOrientHorizontal') }}
            </button>
            <button
              type="button"
              class="ml-tablet-seg-btn"
              :class="{ 'is-active': navOrientation === 'vertical' }"
              data-testid="tablet-adjust-nav-vertical"
              @click="setNavOrientation('vertical')"
            >
              {{ t('main.tablet.navOrientVertical') }}
            </button>
          </div>
        </div>

        <button
          type="button"
          class="ml-tablet-adjust-toggle"
          :class="{ 'is-active': features.tabletRadialDiscEnabled }"
          data-testid="tablet-adjust-radial-disc"
          :aria-pressed="features.tabletRadialDiscEnabled"
          @click="toggleRadialDisc"
        >
          <div class="ml-tablet-adjust-toggle-text">
            <span class="ml-tablet-adjust-toggle-title">{{
              t('main.tablet.radialDiscBackup')
            }}</span>
          </div>
          <span class="ml-tablet-switch-pill" aria-hidden="true">
            <span class="ml-tablet-switch-knob" />
          </span>
        </button>

        <button
          type="button"
          class="ml-tablet-open-hub-btn"
          data-testid="tablet-adjust-open-settings"
          @click="openAllSettings"
        >
          {{ t('main.tablet.openFullSettings') }}
        </button>
      </div>
    </section>

    <!-- Built-in Beginner Tablet Guide Card -->
    <section
      v-if="guideOpen && !collapsed"
      class="ml-tablet-guide-card"
      :style="popoverStyle"
      data-testid="tablet-guide-card"
      role="dialog"
      :aria-label="t('main.tablet.guideTitle')"
      @pointerdown.stop
    >
      <div class="ml-tablet-guide-head">
        <span class="ml-tablet-guide-title">{{
          t('main.tablet.guideTitle')
        }}</span>
        <button
          type="button"
          class="ml-tablet-guide-close"
          :aria-label="t('main.tablet.close')"
          @click="guideOpen = false"
        >
          <svg
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div class="ml-tablet-guide-list">
        <div class="ml-tablet-guide-item">
          <div class="ml-tablet-guide-item-title">
            {{ t('main.tablet.guideModeLabel') }}
          </div>
          <p class="ml-tablet-guide-item-desc">
            {{ t('main.tablet.guideModeDesc') }}
          </p>
        </div>
        <div class="ml-tablet-guide-item">
          <div class="ml-tablet-guide-item-title">
            {{ t('main.tablet.guideDrawLabel') }}
          </div>
          <p class="ml-tablet-guide-item-desc">
            {{ t('main.tablet.guideDrawDesc') }}
          </p>
        </div>
        <div class="ml-tablet-guide-item">
          <div class="ml-tablet-guide-item-title">
            {{ t('main.tablet.guideGestureLabel') }}
          </div>
          <p class="ml-tablet-guide-item-desc">
            {{ t('main.tablet.guideGestureDesc') }}
          </p>
        </div>
        <div class="ml-tablet-guide-item">
          <div class="ml-tablet-guide-item-title">
            {{ t('main.tablet.guidePwaLabel') }}
          </div>
          <p class="ml-tablet-guide-item-desc">
            {{ t('main.tablet.guidePwaDesc') }}
          </p>
        </div>
      </div>
    </section>
  </div>

  <!-- Independent Repositionable Interaction Pod (Select / Pan / Pen Drop Mode) -->
  <div
    v-if="!suppressed && navPlacement === 'floating'"
    ref="navPodRef"
    class="ml-tablet-nav-pod"
    :class="`is-${navOrientation}`"
    data-testid="tablet-nav-pod"
    :style="navPodStyle"
    @pointerdown.stop
  >
    <button
      type="button"
      class="ml-tablet-nav-drag"
      data-testid="tablet-nav-drag-handle"
      :title="t('main.tablet.navDragHint')"
      :aria-label="t('main.tablet.navDragHint')"
      @pointerdown.stop.prevent="onNavDragStart"
    >
      <svg
        viewBox="0 0 24 24"
        width="12"
        height="12"
        fill="currentColor"
        aria-hidden="true"
      >
        <circle cx="9" cy="6" r="1.5" />
        <circle cx="15" cy="6" r="1.5" />
        <circle cx="9" cy="12" r="1.5" />
        <circle cx="15" cy="12" r="1.5" />
        <circle cx="9" cy="18" r="1.5" />
        <circle cx="15" cy="18" r="1.5" />
      </svg>
    </button>

    <button
      type="button"
      class="ml-tablet-nav-btn"
      :class="{ 'is-active': viewMode === AcEdViewMode.SELECTION }"
      data-testid="tablet-mode-select"
      :aria-pressed="viewMode === AcEdViewMode.SELECTION"
      :title="t('main.tablet.selectMode')"
      @click="switchMode(AcEdViewMode.SELECTION)"
    >
      <svg
        viewBox="0 0 24 24"
        width="15"
        height="15"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m4 4 7 16 2.5-6.5L20 11 4 4z" />
      </svg>
      <span>{{ t('main.tablet.selectMode') }}</span>
    </button>

    <button
      type="button"
      class="ml-tablet-nav-btn"
      :class="{ 'is-active': viewMode === AcEdViewMode.PAN }"
      data-testid="tablet-mode-pan"
      :aria-pressed="viewMode === AcEdViewMode.PAN"
      :title="t('main.tablet.panMode')"
      @click="switchMode(AcEdViewMode.PAN)"
    >
      <svg
        viewBox="0 0 24 24"
        width="15"
        height="15"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M18 11V6a2 2 0 0 0-4 0" />
        <path d="M14 10V4a2 2 0 0 0-4 0v6" />
        <path d="M10 10.5V6a2 2 0 0 0-4 0v8" />
        <path
          d="M6 14v-1a2 2 0 0 0-4 0v2c0 4.4 3.6 8 8 8h2c3.3 0 6-2.7 6-6v-6a2 2 0 0 0-4 0"
        />
      </svg>
      <span>{{ t('main.tablet.panMode') }}</span>
    </button>

    <button
      type="button"
      class="ml-tablet-nav-btn"
      :class="{ 'is-active': additiveSelection }"
      data-testid="tablet-nav-additive"
      :aria-pressed="additiveSelection"
      :title="t('main.tablet.additiveSelectHint')"
      @click="toggleAdditiveSelection"
    >
      <svg
        viewBox="0 0 24 24"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
      <span>{{ t('main.tablet.additiveSelect') }}</span>
    </button>

    <button
      type="button"
      class="ml-tablet-nav-btn"
      :class="{ 'is-active': boxOnceMode }"
      data-testid="tablet-nav-box-once"
      :aria-pressed="boxOnceMode"
      :title="t('main.tablet.boxOnceHint')"
      @click="toggleBoxOnceMode"
    >
      <svg
        viewBox="0 0 24 24"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-dasharray="3 2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <rect x="4" y="4" width="16" height="16" rx="1.5" />
      </svg>
      <span>{{ t('main.tablet.boxOnce') }}</span>
    </button>

    <button
      v-if="isWriteMode"
      type="button"
      class="ml-tablet-nav-btn"
      :class="{ 'is-active': penPickMode === 'two-step' }"
      data-testid="tablet-dock-pen-mode"
      :aria-pressed="penPickMode === 'two-step'"
      :title="t('main.tablet.penPickMode')"
      @click="togglePenPickMode"
    >
      <svg
        viewBox="0 0 24 24"
        width="15"
        height="15"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="2.5" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      </svg>
      <span>{{
        penPickMode === 'two-step'
          ? t('main.tablet.penTwoStepShort')
          : t('main.tablet.penDragReleaseShort')
      }}</span>
    </button>

    <button
      type="button"
      class="ml-tablet-nav-orient"
      data-testid="tablet-nav-orient-toggle"
      :title="t('main.tablet.navOrientationLabel')"
      :aria-label="t('main.tablet.navOrientationLabel')"
      @click="toggleNavOrientation"
    >
      <svg
        viewBox="0 0 24 24"
        width="13"
        height="13"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M7 16V4m0 0L3 8m4-4 4 4" />
        <path d="M17 8v12m0 0 4-4m-4 4-4-4" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import {
  AcApDocManager,
  AcApSettingManager,
  type AcApTabletDeleteGesture,
  type AcApTabletDockPosition,
  type AcApTabletNavOrientation,
  type AcApTabletNavPlacement,
  type AcApTabletPenPickMode,
  acapToggleGridEnabled,
  AcEdOpenMode,
  acedIsTabletAdditiveSelection,
  acedIsTabletBoxOnceMode,
  acedSetLiveSysVar,
  acedSetTabletAdditiveSelection,
  acedSetTabletBoxOnceMode,
  acedSubscribeTabletSelectionState,
  AcEdViewMode,
  POLARMODE_POLAR_TRACKING,
  togglePolarTracking as togglePolarTrackingSysVar
} from '@mlightcad/cad-simple-viewer'
import {
  acdbHasOsnapMode,
  AcDbOsnapMode,
  AcDbSystemVariables,
  acdbToggleOsnapMode
} from '@mlightcad/data-model'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useSettings, useSystemVars } from '../../composable'
import { markComponentConfigRaw } from '../../composable/markComponentConfigRaw'
import {
  arc,
  circle,
  dimAligned,
  dimLinear,
  extend,
  fillet,
  grid,
  line,
  mirror,
  move,
  mtext,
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

type DockCategory = 'draw' | 'modify' | 'measure' | 'view'

interface DockItem {
  id: string
  command?: string
  testId?: string
  label: string
  shortLabel?: string
  svg?: ReturnType<typeof markComponentConfigRaw>
  paths?: string[]
  danger?: boolean
  active?: boolean
  run: () => void
}

const DEFAULT_OSNAP_MASK =
  AcDbOsnapMode.EndPoint |
  AcDbOsnapMode.MidPoint |
  AcDbOsnapMode.Center |
  AcDbOsnapMode.Intersection

const props = withDefaults(
  defineProps<{
    openMode: AcEdOpenMode
    suppressed?: boolean
    closeGuideTick?: number
  }>(),
  {
    suppressed: false,
    closeGuideTick: 0
  }
)

const emit = defineEmits<{
  'open-settings': []
}>()

const { t } = useI18n()
const features = useSettings()
const systemVars = useSystemVars(AcApDocManager.instance)

const rawIcons = {
  arc: markComponentConfigRaw(arc),
  line: markComponentConfigRaw(line),
  polyline: markComponentConfigRaw(polyline),
  rect: markComponentConfigRaw(rect),
  circle: markComponentConfigRaw(circle),
  dimAligned: markComponentConfigRaw(dimAligned),
  dimLinear: markComponentConfigRaw(dimLinear),
  extend: markComponentConfigRaw(extend),
  fillet: markComponentConfigRaw(fillet),
  mtext: markComponentConfigRaw(mtext),
  offset: markComponentConfigRaw(offset),
  move: markComponentConfigRaw(move),
  scale: markComponentConfigRaw(scale),
  mirror: markComponentConfigRaw(mirror),
  trim: markComponentConfigRaw(trim),
  properties: markComponentConfigRaw(properties),
  osnap: markComponentConfigRaw(osnap),
  orthoMode: markComponentConfigRaw(orthoMode),
  polarTracking: markComponentConfigRaw(polarTracking),
  grid: markComponentConfigRaw(grid)
}

const wrapRef = ref<HTMLElement | null>(null)
const dockRef = ref<HTMLElement | null>(null)
const navPodRef = ref<HTMLElement | null>(null)
const collapsed = ref(
  typeof window !== 'undefined' ? window.innerWidth <= 520 : false
)
const guideOpen = ref(false)
const adjustOpen = ref(false)
const catMenuOpen = ref(false)
const catHoldActive = ref(false)
const catSwipeDir = ref<-1 | 0 | 1>(0)
const catSwipeArrow = ref<'↑' | '↓' | '←' | '→' | '⇄'>('⇄')
const viewMode = ref<AcEdViewMode>(AcEdViewMode.SELECTION)
const activeCommand = ref('')
const lastEndedCommand = ref('')
const activeCommandCount = ref(0)
const selectionCount = ref(0)
const hasTransientSelection = ref(false)
const hasStagedPoint = ref(false)
const canOpenDistancePad = ref(false)
const hasUndoKeyword = ref(false)
const additiveSelection = ref(acedIsTabletAdditiveSelection())
const boxOnceMode = ref(acedIsTabletBoxOnceMode())
const activeCategory = ref<DockCategory>('draw')
const viewportW = ref(
  typeof window !== 'undefined' ? window.innerWidth : 1280
)
const viewportH = ref(
  typeof window !== 'undefined' ? window.innerHeight : 720
)
const measuredDock = ref<{ w: number; h: number }>({ w: 58, h: 260 })
const measuredNav = ref<{ w: number; h: number }>({ w: 220, h: 38 })
const liveDockPos = ref<{ x: number; y: number } | null>(null)
const liveNavPos = ref<{ x: number; y: number } | null>(null)
const liveDockScale = ref<number | null>(null)
const isDraggingDock = ref(false)
const isResizingDock = ref(false)

const isWriteMode = computed(() => props.openMode >= AcEdOpenMode.Write)
const dockPosition = computed<AcApTabletDockPosition>(
  () => features.tabletDockPosition
)
const penPickMode = computed<AcApTabletPenPickMode>(
  () => features.tabletPenPickMode
)
const dockScale = computed(() => liveDockScale.value ?? features.tabletDockScale)
const navPlacement = computed<AcApTabletNavPlacement>(
  () => features.tabletNavPlacement
)
const navOrientation = computed<AcApTabletNavOrientation>(
  () => features.tabletNavOrientation
)
const effectiveDockPos = computed<{ x: number; y: number } | null>(() => {
  if (liveDockPos.value) return liveDockPos.value
  if (features.tabletDockX != null && features.tabletDockY != null) {
    return { x: features.tabletDockX, y: features.tabletDockY }
  }
  return null
})
const effectiveNavPos = computed<{ x: number; y: number } | null>(() => {
  if (liveNavPos.value) return liveNavPos.value
  if (features.tabletNavX != null && features.tabletNavY != null) {
    return { x: features.tabletNavX, y: features.tabletNavY }
  }
  return null
})
const hasCustomPosition = computed(() => effectiveDockPos.value !== null)

function clampDockCoords(x: number, y: number): { x: number; y: number } {
  const dockEl = dockRef.value
  const scale = dockScale.value
  const baseW =
    dockPosition.value === 'top'
      ? Math.round(360 * scale)
      : Math.round(58 * scale)
  const baseH =
    dockPosition.value === 'top'
      ? Math.round(44 * scale)
      : Math.round(410 * scale)
  const rect = dockEl?.getBoundingClientRect()
  const w = Math.min(
    viewportW.value - 16,
    Math.max(rect?.width ?? 0, measuredDock.value.w, baseW)
  )
  const h = Math.min(
    viewportH.value - 62,
    Math.max(rect?.height ?? 0, measuredDock.value.h, baseH)
  )
  const maxX = Math.max(8, viewportW.value - w - 8)
  const maxY = Math.max(52, viewportH.value - h - 8)
  return {
    x: Math.round(Math.min(maxX, Math.max(6, x))),
    y: Math.round(Math.min(maxY, Math.max(52, y)))
  }
}

function clampNavCoords(x: number, y: number): { x: number; y: number } {
  const el = navPodRef.value
  const rect = el?.getBoundingClientRect()
  const fallbackW = navOrientation.value === 'vertical' ? 68 : 220
  const fallbackH = navOrientation.value === 'vertical' ? 160 : 38
  const w = Math.min(
    viewportW.value - 16,
    Math.max(rect?.width ?? 0, measuredNav.value.w, fallbackW)
  )
  const h = Math.min(
    viewportH.value - 62,
    Math.max(rect?.height ?? 0, measuredNav.value.h, fallbackH)
  )
  const maxX = Math.max(6, viewportW.value - w - 6)
  const maxY = Math.max(52, viewportH.value - h - 6)
  return {
    x: Math.round(Math.min(maxX, Math.max(6, x))),
    y: Math.round(Math.min(maxY, Math.max(52, y)))
  }
}

const wrapStyle = computed<Record<string, string>>(() => {
  const styles: Record<string, string> = {
    '--ml-dock-scale': String(dockScale.value)
  }
  const pos = effectiveDockPos.value
  if (pos) {
    const clamped = clampDockCoords(pos.x, pos.y)
    styles.left = `${clamped.x}px`
    styles.top = `${clamped.y}px`
    styles.right = 'auto'
    styles.bottom = 'auto'
    styles.maxWidth = `calc(100vw - ${clamped.x + 8}px)`
    styles.maxHeight = `calc(100vh - ${clamped.y + 8}px)`
    styles['--ml-dock-max-h'] = `calc(100vh - ${clamped.y + 8}px)`
  }
  return styles
})

const navPodStyle = computed<Record<string, string>>(() => {
  const pos = effectiveNavPos.value
  const styles: Record<string, string> = pos
    ? (() => {
        const clamped = clampNavCoords(pos.x, pos.y)
        return {
          left: `${clamped.x}px`,
          top: `${clamped.y}px`,
          right: 'auto',
          bottom: 'auto',
          maxWidth: `calc(100vw - ${clamped.x + 8}px)`,
          maxHeight: `calc(100vh - ${clamped.y + 8}px)`
        }
      })()
    : {
        top: dockPosition.value === 'top' ? '100px' : '54px',
        right: '12px'
      }
  return styles
})

const popoverStyle = computed<Record<string, string>>(() => {
  const pos = effectiveDockPos.value
  if (!pos) return {}
  const clamped = clampDockCoords(pos.x, pos.y)
  const nearRight = clamped.x > viewportW.value * 0.52
  const nearBottom = clamped.y > viewportH.value * 0.62
  const style: Record<string, string> = { position: 'fixed', zIndex: '44' }
  if (dockPosition.value === 'top') {
    style.left = `${Math.max(10, Math.min(viewportW.value - 340, clamped.x))}px`
    if (nearBottom) {
      style.bottom = `${Math.max(12, viewportH.value - clamped.y + 8)}px`
    } else {
      style.top = `${Math.min(viewportH.value - 180, clamped.y + 52 * dockScale.value)}px`
    }
  } else {
    const dockW = dockRef.value?.offsetWidth ?? Math.round(56 * dockScale.value)
    if (nearRight) {
      style.right = `${Math.max(10, viewportW.value - clamped.x + 8)}px`
    } else {
      style.left = `${Math.min(viewportW.value - 260, clamped.x + dockW + 8)}px`
    }
    style.top = `${Math.max(54, Math.min(viewportH.value - 320, clamped.y))}px`
  }
  return style
})

const dockContext = computed<'command' | 'selection' | 'idle'>(() => {
  if (activeCommandCount.value > 0 || Boolean(activeCommand.value)) {
    return 'command'
  }
  if (selectionCount.value > 0 || hasTransientSelection.value) {
    return 'selection'
  }
  return 'idle'
})

const contextBadgeLabel = computed(() => {
  if (dockContext.value === 'command') return t('main.tablet.contextCommand')
  if (dockContext.value === 'selection') return t('main.tablet.contextSelection')
  return t('main.tablet.contextIdle')
})

const hasAnyOsnap = computed(() => {
  const mask = features.osnapModes
  return (
    acdbHasOsnapMode(mask, AcDbOsnapMode.EndPoint) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.MidPoint) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Center) ||
    acdbHasOsnapMode(mask, AcDbOsnapMode.Intersection)
  )
})

const isOrthoOn = computed(() => Number(systemVars.orthomode ?? 0) !== 0)
const isPolarOn = computed(
  () => (Number(systemVars.polarmode ?? 0) & POLARMODE_POLAR_TRACKING) !== 0
)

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

const drawItems = computed<DockItem[]>(() => [
  {
    id: 'line',
    command: 'line',
    label: t('main.tablet.actions.line'),
    svg: rawIcons.line,
    run: () => runCommand('line')
  },
  {
    id: 'pline',
    command: 'pline',
    label: t('main.tablet.actions.pline'),
    svg: rawIcons.polyline,
    run: () => runCommand('pline')
  },
  {
    id: 'rectang',
    command: 'rectang',
    label: t('main.tablet.actions.rectang'),
    svg: rawIcons.rect,
    run: () => runCommand('rectang')
  },
  {
    id: 'circle',
    command: 'circle',
    label: t('main.tablet.actions.circle'),
    svg: rawIcons.circle,
    run: () => runCommand('circle')
  },
  {
    id: 'arc',
    command: 'arc',
    label: t('main.tablet.actions.arc'),
    svg: rawIcons.arc,
    run: () => runCommand('arc')
  },
  {
    id: 'dimlinear',
    command: 'dimlinear',
    label: t('main.tablet.actions.dimlinear'),
    svg: rawIcons.dimLinear,
    run: () => runCommand('dimlinear')
  },
  {
    id: 'dimaligned',
    command: 'dimaligned',
    label: t('main.tablet.actions.dimaligned'),
    shortLabel: t('main.tablet.dimAlignedShort'),
    svg: rawIcons.dimAligned,
    run: () => runCommand('dimaligned')
  },
  ...(lastEndedCommand.value === 'dimlinear' ||
  lastEndedCommand.value === 'dimaligned'
    ? [
        {
          id: 'dimcontinue',
          command: 'dimcontinue',
          label: t('main.tablet.actions.dimcontinue'),
          shortLabel: t('main.tablet.dimContinueShort'),
          svg: rawIcons.dimLinear,
          run: () => runCommand('dimcontinue')
        }
      ]
    : []),
  {
    id: 'mtext',
    command: 'mtext',
    label: t('main.tablet.actions.mtext'),
    svg: rawIcons.mtext,
    run: () => runCommand('mtext')
  }
])

const modifyItems = computed<DockItem[]>(() => [
  {
    id: 'move',
    command: 'move',
    label: t('main.tablet.actions.move'),
    svg: rawIcons.move,
    run: () => runCommand('move')
  },
  {
    id: 'copy',
    command: 'copy',
    label: t('main.tablet.actions.copy'),
    paths: [
      'M8 8m0 2a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z',
      'M16 8v-2a2 2 0 0 0 -2 -2h-8a2 2 0 0 0 -2 2v8a2 2 0 0 0 2 2h2'
    ],
    run: () => runCommand('copy')
  },
  {
    id: 'rotate',
    command: 'rotate',
    label: t('main.tablet.actions.rotate'),
    paths: [
      'M21 12a9 9 0 1 1-2.64-6.36',
      'M21 3v6h-6'
    ],
    run: () => runCommand('rotate')
  },
  {
    id: 'scale',
    command: 'scale',
    label: t('main.tablet.actions.scale'),
    svg: rawIcons.scale,
    run: () => runCommand('scale')
  },
  {
    id: 'mirror',
    command: 'mirror',
    label: t('main.tablet.actions.mirror'),
    svg: rawIcons.mirror,
    run: () => runCommand('mirror')
  },
  {
    id: 'trim',
    command: 'trim',
    label: t('main.tablet.actions.trim'),
    svg: rawIcons.trim,
    run: () => runCommand('trim')
  },
  {
    id: 'extend',
    command: 'extend',
    label: t('main.tablet.actions.extend'),
    svg: rawIcons.extend,
    run: () => runCommand('extend')
  },
  {
    id: 'offset',
    command: 'offset',
    label: t('main.tablet.actions.offset'),
    svg: rawIcons.offset,
    run: () => runCommand('offset')
  },
  {
    id: 'fillet',
    command: 'fillet',
    label: t('main.tablet.actions.fillet'),
    svg: rawIcons.fillet,
    run: () => runCommand('fillet')
  },
  {
    id: 'erase',
    command: 'erase',
    label: t('main.tablet.actions.erase'),
    danger: true,
    paths: [
      'M4 7h16',
      'M10 11v6',
      'M14 11v6',
      'M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12',
      'M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3'
    ],
    run: () => runCommand('erase')
  }
])

const measureItems = computed<DockItem[]>(() => [
  {
    id: 'measure',
    command: 'measure distance',
    label: t('main.tablet.actions.measureDist'),
    shortLabel: t('main.tablet.measureShort'),
    paths: [
      'M21 7 7 21 3 17 17 3z',
      'M14 6 16 8',
      'M11 9 13 11',
      'M8 12 10 14'
    ],
    run: () => runCommand('measure distance')
  },
  {
    id: 'measure-area',
    command: 'measure area',
    label: t('main.tablet.actions.measureArea'),
    paths: ['M4 6h16v12H4z', 'M4 12h16M12 6v12'],
    run: () => runCommand('measure area')
  },
  {
    id: 'measure-angle',
    command: 'measure angle',
    label: t('main.tablet.actions.measureAngle'),
    paths: ['M4 19h16', 'M4 19 16 5', 'M10 19a7 7 0 0 0-2.5-5.3'],
    run: () => runCommand('measure angle')
  },
  {
    id: 'markup-cloud',
    command: 'markupcloud',
    label: t('main.tablet.actions.markupCloud'),
    shortLabel: t('main.tablet.markupCloudShort'),
    paths: [
      'M6 16a3 3 0 0 1-.5-5.9A4.5 4.5 0 0 1 14 7a4 4 0 0 1 4 4 3 3 0 0 1-.5 5.9Z'
    ],
    run: () => runCommand('markupcloud')
  },
  {
    id: 'markup-freehand',
    command: 'markupfreehand',
    label: t('main.tablet.actions.markupFreehand'),
    shortLabel: t('main.tablet.markupFreeShort'),
    paths: ['M3 17c3-6 6 2 9-4s5 2 9-4'],
    run: () => runCommand('markupfreehand')
  },
  {
    id: 'clear-measures',
    command: 'measure clear',
    label: t('main.tablet.actions.clearMeasures'),
    shortLabel: t('main.tablet.clearMeasShort'),
    danger: true,
    paths: ['M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14'],
    run: () => runCommand('measure clear')
  }
])

const viewAssistItems = computed<DockItem[]>(() => [
  {
    id: 'fit',
    command: 'zoom\nall',
    label: t('main.tablet.actions.zoomExtents'),
    paths: [
      'M4 9V4h5',
      'M20 9V4h-5',
      'M4 15v5h5',
      'M20 15v5h-5',
      'M9 9h6v6H9z'
    ],
    run: () => runCommand('zoom\nall')
  },
  {
    id: 'zoom-window',
    command: 'zoom\nwindow',
    label: t('main.tablet.actions.zoomWindow'),
    shortLabel: t('main.tablet.zoomWinShort'),
    paths: ['M4 4h11v11H4z', 'm15 15 5 5'],
    run: () => runCommand('zoom\nwindow')
  },
  {
    id: 'zoom-prev',
    command: 'zoom\nprevious',
    label: t('main.tablet.actions.zoomPrev'),
    shortLabel: t('main.tablet.zoomPrevShort'),
    paths: ['M9 14 4 9l5-5', 'M4 9h10a5 5 0 0 1 5 5v2'],
    run: () => runCommand('zoom\nprevious')
  },
  {
    id: 'layer',
    command: 'layer',
    label: t('main.tablet.actions.layer'),
    shortLabel: t('main.tablet.layerShort'),
    paths: ['m12 3 9 4.5-9 4.5-9-4.5Z', 'm3 12 9 4.5 9-4.5', 'm3 16.5 9 4.5 9-4.5'],
    run: () => runCommand('layer')
  },
  {
    id: 'osnap-tab',
    testId: 'tablet-cat-osnap',
    label: t('main.tablet.actions.osnap'),
    shortLabel: t('main.tablet.osnapShort'),
    svg: rawIcons.osnap,
    active: hasAnyOsnap.value,
    run: toggleOsnap
  },
  {
    id: 'ortho-tab',
    testId: 'tablet-cat-ortho',
    label: t('main.tablet.actions.ortho'),
    shortLabel: t('main.tablet.orthoShort'),
    svg: rawIcons.orthoMode,
    active: isOrthoOn.value,
    run: () =>
      toggleSysVarFlag(AcDbSystemVariables.ORTHOMODE, isOrthoOn.value)
  },
  {
    id: 'polar-tab',
    testId: 'tablet-cat-polar',
    label: t('main.tablet.actions.polar'),
    shortLabel: t('main.tablet.polarShort'),
    svg: rawIcons.polarTracking,
    active: isPolarOn.value,
    run: togglePolar
  },
  {
    id: 'grid-tab',
    testId: 'tablet-cat-grid',
    label: t('main.tablet.actions.grid'),
    shortLabel: t('main.tablet.gridShort'),
    svg: rawIcons.grid,
    active: features.gridEnabled,
    run: () => {
      const db = AcApDocManager.instance.curDocument?.database
      acapToggleGridEnabled(db)
    }
  }
])

const categoryTabs = computed<Array<{ id: DockCategory; label: string }>>(() => {
  const list: Array<{ id: DockCategory; label: string }> = []
  if (isWriteMode.value) {
    list.push({ id: 'draw', label: t('main.tablet.catDraw') })
    list.push({ id: 'modify', label: t('main.tablet.catModify') })
  }
  list.push({ id: 'measure', label: t('main.tablet.catMeasure') })
  list.push({ id: 'view', label: t('main.tablet.catView') })
  return list
})

const activeCategoryItems = computed<DockItem[]>(() => {
  if (!isWriteMode.value && (activeCategory.value === 'draw' || activeCategory.value === 'modify')) {
    return measureItems.value
  }
  switch (activeCategory.value) {
    case 'modify':
      return modifyItems.value
    case 'measure':
      return measureItems.value
    case 'view':
      return viewAssistItems.value
    default:
      return drawItems.value
  }
})

function togglePolar() {
  const db = AcApDocManager.instance.curDocument?.database
  if (db) togglePolarTrackingSysVar(db)
}

function toggleOsnap() {
  if (hasAnyOsnap.value) {
    AcApSettingManager.instance.osnapModes = 0
    features.osnapModes = 0
  } else {
    let next = DEFAULT_OSNAP_MASK
    if (!acdbHasOsnapMode(next, AcDbOsnapMode.EndPoint)) {
      next = acdbToggleOsnapMode(next, AcDbOsnapMode.EndPoint)
    }
    AcApSettingManager.instance.osnapModes = next
    features.osnapModes = next
  }
}

function toggleSysVarFlag(name: string, currentlyOn: boolean) {
  const db = AcApDocManager.instance.curDocument?.database
  if (!db) return
  acedSetLiveSysVar(name, currentlyOn ? 0 : 1, db)
}

function isCommandRunning(command: string): boolean {
  const cur = activeCommand.value.toLowerCase()
  if (!cur) return false
  const head = command.split(/[\s\n]+/)[0].toLowerCase()
  return cur === head || cur.startsWith(head)
}

function toggleCollapsed() {
  collapsed.value = !collapsed.value
  if (collapsed.value) {
    guideOpen.value = false
    adjustOpen.value = false
    catMenuOpen.value = false
  }
}

function toggleGuide() {
  adjustOpen.value = false
  catMenuOpen.value = false
  guideOpen.value = !guideOpen.value
}

function toggleAdjust() {
  guideOpen.value = false
  catMenuOpen.value = false
  adjustOpen.value = !adjustOpen.value
}

const activeCategoryLabel = computed(() => {
  return (
    categoryTabs.value.find(tab => tab.id === activeCategory.value)?.label ??
    categoryTabs.value[0]?.label ??
    ''
  )
})

function stepCategory(delta: -1 | 1): DockCategory {
  const tabs = categoryTabs.value
  if (tabs.length === 0) return activeCategory.value
  const currentIdx = Math.max(
    0,
    tabs.findIndex(tab => tab.id === activeCategory.value)
  )
  const nextIdx = (currentIdx + delta + tabs.length) % tabs.length
  const next = tabs[nextIdx].id
  activeCategory.value = next
  return next
}

const catSwipePreviewArrow = computed(() => {
  if (catSwipeDir.value === 0) return '⇄'
  return catSwipeArrow.value
})

const catSwipePreviewLabel = computed(() => {
  const tabs = categoryTabs.value
  if (tabs.length === 0) return ''
  if (catSwipeDir.value === 0) return activeCategoryLabel.value
  const idx = Math.max(
    0,
    tabs.findIndex(tab => tab.id === activeCategory.value)
  )
  const targetIdx = (idx + catSwipeDir.value + tabs.length) % tabs.length
  return tabs[targetIdx].label
})

function selectCategoryFromMenu(id: DockCategory) {
  activeCategory.value = id
  catMenuOpen.value = false
}

let catHoldTimer: ReturnType<typeof setTimeout> | null = null

function onCategoryPointerDown(e: PointerEvent) {
  if (e.button !== 0 && e.button !== -1) return
  const pointerId = e.pointerId
  const startX = e.clientX
  const startY = e.clientY
  let lastDx = 0
  let lastDy = 0
  catHoldActive.value = false
  catSwipeDir.value = 0

  if (catHoldTimer) clearTimeout(catHoldTimer)
  catHoldTimer = setTimeout(() => {
    catHoldTimer = null
    catHoldActive.value = true
    catMenuOpen.value = false
  }, 180)

  const onMove = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return
    lastDx = ev.clientX - startX
    lastDy = ev.clientY - startY
    const dist = Math.hypot(lastDx, lastDy)
    if (!catHoldActive.value && dist >= 16) {
      // Allow deliberate slide even slightly before 180ms when finger drags cleanly
      if (catHoldTimer) {
        clearTimeout(catHoldTimer)
        catHoldTimer = null
      }
      catHoldActive.value = true
      catMenuOpen.value = false
    }
    if (!catHoldActive.value || dist < 16) {
      catSwipeDir.value = 0
      return
    }
    if (Math.abs(lastDx) >= Math.abs(lastDy)) {
      catSwipeDir.value = lastDx >= 0 ? 1 : -1
      catSwipeArrow.value = lastDx >= 0 ? '→' : '←'
    } else {
      catSwipeDir.value = lastDy >= 0 ? 1 : -1
      catSwipeArrow.value = lastDy >= 0 ? '↓' : '↑'
    }
  }

  const cleanup = () => {
    if (catHoldTimer) {
      clearTimeout(catHoldTimer)
      catHoldTimer = null
    }
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onCancel)
  }

  const onUp = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return
    lastDx = ev.clientX - startX
    lastDy = ev.clientY - startY
    const dist = Math.hypot(lastDx, lastDy)
    const dir = catSwipeDir.value
    const wasHold = catHoldActive.value
    cleanup()
    catHoldActive.value = false
    catSwipeDir.value = 0
    if (dir !== 0) {
      stepCategory(dir)
      return
    }
    if (!wasHold && dist < 14) {
      guideOpen.value = false
      adjustOpen.value = false
      catMenuOpen.value = !catMenuOpen.value
    }
  }

  const onCancel = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return
    cleanup()
    catHoldActive.value = false
    catSwipeDir.value = 0
  }

  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onCancel)
}

function setNavPlacement(mode: AcApTabletNavPlacement) {
  AcApSettingManager.instance.tabletNavPlacement = mode
}

function setNavOrientation(mode: AcApTabletNavOrientation) {
  AcApSettingManager.instance.tabletNavOrientation = mode
  void nextTick(reclampStoredLayouts)
}

function toggleNavOrientation() {
  setNavOrientation(
    navOrientation.value === 'vertical' ? 'horizontal' : 'vertical'
  )
}

function resetNavLayout() {
  liveNavPos.value = null
  AcApSettingManager.instance.tabletNavX = null
  AcApSettingManager.instance.tabletNavY = null
  AcApSettingManager.instance.tabletNavOrientation = 'horizontal'
}

function onNavDragStart(e: PointerEvent) {
  const el = navPodRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const offsetX = e.clientX - rect.left
  const offsetY = e.clientY - rect.top
  const pointerId = e.pointerId

  const onMove = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return
    liveNavPos.value = clampNavCoords(ev.clientX - offsetX, ev.clientY - offsetY)
  }
  const onEnd = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onEnd)
    window.removeEventListener('pointercancel', onEnd)
    const finalPos = clampNavCoords(ev.clientX - offsetX, ev.clientY - offsetY)
    liveNavPos.value = null
    AcApSettingManager.instance.tabletNavX = finalPos.x
    AcApSettingManager.instance.tabletNavY = finalPos.y
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onEnd)
  window.addEventListener('pointercancel', onEnd)
}

function openAllSettings() {
  adjustOpen.value = false
  guideOpen.value = false
  catMenuOpen.value = false
  emit('open-settings')
}

function setDockPosition(pos: AcApTabletDockPosition) {
  AcApSettingManager.instance.tabletDockPosition = pos
}

function resetDockLayout() {
  liveDockPos.value = null
  liveDockScale.value = null
  AcApSettingManager.instance.tabletDockX = null
  AcApSettingManager.instance.tabletDockY = null
  AcApSettingManager.instance.tabletDockScale = 1
}

function setDockScale(next: number) {
  const clamped = Math.min(1.35, Math.max(0.75, Math.round(next * 100) / 100))
  liveDockScale.value = null
  AcApSettingManager.instance.tabletDockScale = clamped
}

function nudgeScale(delta: number) {
  setDockScale(dockScale.value + delta)
}

function onScaleSliderInput(e: Event) {
  const value = Number((e.target as HTMLInputElement).value)
  if (Number.isFinite(value)) setDockScale(value)
}

function setDeleteGesture(mode: AcApTabletDeleteGesture) {
  AcApSettingManager.instance.tabletDeleteGesture = mode
}

function toggleLineStage() {
  AcApSettingManager.instance.tabletStageDirectionOnBasePoint =
    !features.tabletStageDirectionOnBasePoint
}

function onDockDragStart(e: PointerEvent) {
  const wrap = wrapRef.value
  if (!wrap) return
  const rect = wrap.getBoundingClientRect()
  const offsetX = e.clientX - rect.left
  const offsetY = e.clientY - rect.top
  const pointerId = e.pointerId
  isDraggingDock.value = true

  const onMove = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return
    liveDockPos.value = clampDockCoords(ev.clientX - offsetX, ev.clientY - offsetY)
  }
  const onEnd = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onEnd)
    window.removeEventListener('pointercancel', onEnd)
    isDraggingDock.value = false
    const finalPos = clampDockCoords(ev.clientX - offsetX, ev.clientY - offsetY)
    liveDockPos.value = null
    AcApSettingManager.instance.tabletDockX = finalPos.x
    AcApSettingManager.instance.tabletDockY = finalPos.y
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onEnd)
  window.addEventListener('pointercancel', onEnd)
}

function onDockResizeStart(e: PointerEvent) {
  const startX = e.clientX
  const startY = e.clientY
  const startScale = dockScale.value
  const pointerId = e.pointerId
  isResizingDock.value = true

  const computeNextScale = (clientX: number, clientY: number) => {
    const delta = (clientX - startX + (clientY - startY)) / 240
    return Math.min(1.35, Math.max(0.75, Math.round((startScale + delta) * 100) / 100))
  }
  const onMove = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return
    liveDockScale.value = computeNextScale(ev.clientX, ev.clientY)
  }
  const onEnd = (ev: PointerEvent) => {
    if (ev.pointerId !== pointerId) return
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onEnd)
    window.removeEventListener('pointercancel', onEnd)
    isResizingDock.value = false
    const next = computeNextScale(ev.clientX, ev.clientY)
    liveDockScale.value = null
    AcApSettingManager.instance.tabletDockScale = next
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onEnd)
  window.addEventListener('pointercancel', onEnd)
}

function setPenPickMode(mode: AcApTabletPenPickMode) {
  AcApSettingManager.instance.tabletPenPickMode = mode
}

function togglePenPickMode() {
  setPenPickMode(penPickMode.value === 'two-step' ? 'drag-release' : 'two-step')
}

function togglePenOnlyMode() {
  AcApSettingManager.instance.tabletPenOnlyMode = !features.tabletPenOnlyMode
}

function setSheetCompact(compact: boolean) {
  AcApSettingManager.instance.tabletSheetCompact = compact
}

function toggleRadialDisc() {
  AcApSettingManager.instance.tabletRadialDiscEnabled =
    !features.tabletRadialDiscEnabled
}

function switchMode(mode: AcEdViewMode) {
  guideOpen.value = false
  adjustOpen.value = false
  viewMode.value = mode
  AcApDocManager.instance.sendStringToExecute(
    mode === AcEdViewMode.PAN ? 'pan' : 'select'
  )
}

function runCommand(command: string) {
  guideOpen.value = false
  adjustOpen.value = false
  AcApDocManager.instance.sendStringToExecute(command)
}

function confirmCommand() {
  guideOpen.value = false
  adjustOpen.value = false
  AcApDocManager.instance.curView.editor.confirmActiveInput()
}

function cancelCommand() {
  guideOpen.value = false
  adjustOpen.value = false
  AcApDocManager.instance.curView.editor.cancelActiveInput()
}

function openDistancePad() {
  guideOpen.value = false
  adjustOpen.value = false
  AcApDocManager.instance.curView.editor.openNumericPad()
}

function triggerUndoStep() {
  guideOpen.value = false
  adjustOpen.value = false
  AcApDocManager.instance.curView.editor.triggerActiveUndoKeyword()
}

function toggleDrawModifyCategory() {
  if (!isWriteMode.value) return
  activeCategory.value = activeCategory.value === 'draw' ? 'modify' : 'draw'
}

function toggleAdditiveSelection() {
  acedSetTabletAdditiveSelection(!additiveSelection.value)
}

function toggleBoxOnceMode() {
  if (viewMode.value !== AcEdViewMode.SELECTION) {
    switchMode(AcEdViewMode.SELECTION)
  }
  acedSetTabletBoxOnceMode(!boxOnceMode.value)
}

function clearSelection() {
  guideOpen.value = false
  adjustOpen.value = false
  try {
    const view = AcApDocManager.instance.curView
    view.selectionSet.clear()
    view.htmlTransientManager?.deselectAll?.()
  } catch {
    // ignore
  }
  syncSelection()
}

let boundView: AcApDocManager['curView'] | null = null

function syncViewMode() {
  try {
    viewMode.value = AcApDocManager.instance.curView.mode
  } catch {
    viewMode.value = AcEdViewMode.SELECTION
  }
}

function syncSelection() {
  const hadSelection = selectionCount.value > 0 || hasTransientSelection.value
  try {
    const view = AcApDocManager.instance.curView
    selectionCount.value = view.selectionSet.count
    hasTransientSelection.value = Boolean(
      view.htmlTransientManager?.hasSelection?.()
    )
  } catch {
    selectionCount.value = 0
    hasTransientSelection.value = false
  }
  const hasSelectionNow =
    selectionCount.value > 0 || hasTransientSelection.value
  if (!hadSelection && hasSelectionNow && isWriteMode.value) {
    activeCategory.value = 'modify'
  } else if (hadSelection && !hasSelectionNow && activeCategory.value === 'modify') {
    activeCategory.value = isWriteMode.value ? 'draw' : 'measure'
  }
}

function onPenStageChange(e: Event) {
  const detail = (e as CustomEvent<{ staged?: boolean }>).detail
  hasStagedPoint.value = Boolean(detail?.staged)
}

function onMobileChromeChange(e: Event) {
  const detail = (e as CustomEvent<{ canOpenNumericPad?: boolean }>).detail
  canOpenDistancePad.value = Boolean(detail?.canOpenNumericPad)
}

function onUndoKeywordChange(e: Event) {
  const detail = (e as CustomEvent<{ available?: boolean }>).detail
  hasUndoKeyword.value = Boolean(detail?.available)
}

function onCommandWillStart(args?: { command?: { globalName?: string } }) {
  activeCommandCount.value += 1
  activeCommand.value = args?.command?.globalName ?? ''
  syncViewMode()
}

function onCommandEnded() {
  const ended = activeCommand.value
  activeCommandCount.value = Math.max(0, activeCommandCount.value - 1)
  if (activeCommandCount.value === 0) {
    if (ended) {
      lastEndedCommand.value = ended
    }
    activeCommand.value = ''
    hasStagedPoint.value = false
    canOpenDistancePad.value = false
    hasUndoKeyword.value = false
  }
  syncViewMode()
  syncSelection()
}

function unbindViewEvents() {
  if (!boundView) return
  boundView.selectionSet.events.selectionAdded.removeEventListener(syncSelection)
  boundView.selectionSet.events.selectionRemoved.removeEventListener(
    syncSelection
  )
  boundView.editor.events.commandWillStart.removeEventListener(
    onCommandWillStart
  )
  boundView.editor.events.commandEnded.removeEventListener(onCommandEnded)
  boundView.container?.removeEventListener(
    'ml-pen-stage-change',
    onPenStageChange
  )
  boundView.container?.removeEventListener(
    'ml-mobile-chrome-change',
    onMobileChromeChange
  )
  boundView.container?.removeEventListener(
    'ml-undo-keyword-change',
    onUndoKeywordChange
  )
  boundView = null
}

function bindViewEvents() {
  unbindViewEvents()
  try {
    const view = AcApDocManager.instance.curView
    boundView = view
    view.selectionSet.events.selectionAdded.addEventListener(syncSelection)
    view.selectionSet.events.selectionRemoved.addEventListener(syncSelection)
    view.editor.events.commandWillStart.addEventListener(onCommandWillStart)
    view.editor.events.commandEnded.addEventListener(onCommandEnded)
    view.container?.addEventListener('ml-pen-stage-change', onPenStageChange)
    view.container?.addEventListener(
      'ml-mobile-chrome-change',
      onMobileChromeChange
    )
    view.container?.addEventListener(
      'ml-undo-keyword-change',
      onUndoKeywordChange
    )
    hasStagedPoint.value = Boolean(view.editor.hasStagedPenPoint)
    canOpenDistancePad.value = Boolean(view.editor.canOpenNumericPad)
    hasUndoKeyword.value = Boolean(view.editor.hasActiveUndoKeyword)
    syncViewMode()
    syncSelection()
  } catch {
    // View may still be mounting
  }
}

function reclampStoredLayouts() {
  const dockEl = dockRef.value
  if (dockEl) {
    const r = dockEl.getBoundingClientRect()
    measuredDock.value = { w: Math.round(r.width), h: Math.round(r.height) }
  }
  const navEl = navPodRef.value
  if (navEl) {
    const r = navEl.getBoundingClientRect()
    measuredNav.value = { w: Math.round(r.width), h: Math.round(r.height) }
  }
  if (features.tabletDockX != null && features.tabletDockY != null) {
    const clamped = clampDockCoords(features.tabletDockX, features.tabletDockY)
    if (clamped.x !== features.tabletDockX) {
      AcApSettingManager.instance.tabletDockX = clamped.x
    }
    if (clamped.y !== features.tabletDockY) {
      AcApSettingManager.instance.tabletDockY = clamped.y
    }
  }
  if (features.tabletNavX != null && features.tabletNavY != null) {
    const clampedNav = clampNavCoords(features.tabletNavX, features.tabletNavY)
    if (clampedNav.x !== features.tabletNavX) {
      AcApSettingManager.instance.tabletNavX = clampedNav.x
    }
    if (clampedNav.y !== features.tabletNavY) {
      AcApSettingManager.instance.tabletNavY = clampedNav.y
    }
  }
}

function syncViewportBounds() {
  if (typeof window === 'undefined') return
  viewportW.value = window.innerWidth
  viewportH.value = window.innerHeight
  void nextTick(reclampStoredLayouts)
}

let sizeObserver: ResizeObserver | undefined
let unsubscribeSelectionState: (() => void) | undefined

onMounted(() => {
  unsubscribeSelectionState = acedSubscribeTabletSelectionState(() => {
    additiveSelection.value = acedIsTabletAdditiveSelection()
    boxOnceMode.value = acedIsTabletBoxOnceMode()
  })
  AcApDocManager.instance.events.documentActivated.addEventListener(
    bindViewEvents
  )
  window.addEventListener('resize', syncViewportBounds)
  syncViewportBounds()
  bindViewEvents()
  if (typeof ResizeObserver !== 'undefined') {
    sizeObserver = new ResizeObserver(() => {
      reclampStoredLayouts()
    })
    if (dockRef.value) sizeObserver.observe(dockRef.value)
    if (navPodRef.value) sizeObserver.observe(navPodRef.value)
  }
})

watch(
  () => [dockScale.value, dockPosition.value, activeCategory.value, dockContext.value],
  () => {
    void nextTick(reclampStoredLayouts)
  },
  { flush: 'post' }
)

watch(
  () => props.suppressed,
  hidden => {
    if (hidden) {
      guideOpen.value = false
      adjustOpen.value = false
      catMenuOpen.value = false
    }
  }
)

watch(
  () => props.closeGuideTick,
  () => {
    guideOpen.value = false
    adjustOpen.value = false
    catMenuOpen.value = false
  }
)

onUnmounted(() => {
  if (catHoldTimer) {
    clearTimeout(catHoldTimer)
    catHoldTimer = null
  }
  unsubscribeSelectionState?.()
  unsubscribeSelectionState = undefined
  sizeObserver?.disconnect()
  sizeObserver = undefined
  AcApDocManager.instance.events.documentActivated.removeEventListener(
    bindViewEvents
  )
  window.removeEventListener('resize', syncViewportBounds)
  unbindViewEvents()
})
</script>

<style scoped>
.ml-tablet-quick-wrap {
  position: absolute;
  left: 10px;
  top: calc(54px + env(safe-area-inset-top, 0px));
  bottom: calc(48px + env(safe-area-inset-bottom, 0px));
  max-width: calc(100vw - 16px);
  max-height: calc(100vh - 106px);
  z-index: 33;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  pointer-events: none;
}

.ml-tablet-quick-wrap.is-top {
  left: 10px;
  right: 10px;
  bottom: auto;
  max-width: calc(100vw - 20px);
  max-height: calc(100vh - 106px);
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.ml-tablet-dock-restore {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  padding: 0 10px;
  border-radius: 15px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: var(--ml-tablet-glass, rgba(22, 26, 36, 0.94));
  color: #f1f5f9;
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.32);
  cursor: pointer;
}

.ml-tablet-quick-dock {
  position: relative;
  pointer-events: auto;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: calc(56px * var(--ml-dock-scale, 1));
  max-width: 100%;
  max-height: var(--ml-dock-max-h, 100%);
  border-radius: 15px;
  background: var(--ml-tablet-glass, rgba(22, 26, 36, 0.95));
  border: 1px solid rgba(148, 163, 184, 0.24);
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.36);
  color: #e5e7eb;
  overflow: hidden;
}

.ml-tablet-quick-dock.is-top {
  flex-direction: row;
  align-items: center;
  width: auto;
  max-width: 100%;
  max-height: 100%;
  height: calc(42px * var(--ml-dock-scale, 1));
  border-radius: 21px;
}

.ml-tablet-dock-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2px;
  padding: 4px 3px 3px 3px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
}

.ml-tablet-quick-dock.is-top .ml-tablet-dock-head {
  flex: 0 0 auto;
  height: 100%;
  padding: 0 4px 0 6px;
  border-bottom: 0;
  border-right: 1px solid rgba(148, 163, 184, 0.16);
}

.ml-tablet-dock-drag {
  width: 16px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #94a3b8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  touch-action: none;
  flex-shrink: 0;
}

.ml-tablet-dock-drag:hover,
.ml-tablet-quick-dock.is-dragging .ml-tablet-dock-drag {
  background: rgba(148, 163, 184, 0.2);
  color: #f1f5f9;
  cursor: grabbing;
}

.ml-tablet-context-badge {
  font-size: calc(9px * var(--ml-dock-scale, 1));
  font-weight: 700;
  line-height: 1.1;
  padding: 2px 3px;
  border-radius: 5px;
  color: #7dd3fc;
  background: rgba(56, 189, 248, 0.16);
  white-space: nowrap;
  max-width: calc(28px * var(--ml-dock-scale, 1));
  overflow: hidden;
  text-overflow: ellipsis;
}

.ml-tablet-context-badge.is-selection {
  color: #fbbf24;
  background: rgba(245, 158, 11, 0.18);
}

.ml-tablet-context-badge.is-command {
  color: #34d399;
  background: rgba(16, 185, 129, 0.2);
}

.ml-tablet-dock-collapse {
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: #cbd5e1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.ml-tablet-dock-collapse:hover {
  background: rgba(148, 163, 184, 0.18);
}

.ml-tablet-dock-scroll {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 2px;
  padding: 4px;
  overflow-y: auto;
  scrollbar-width: none;
}

.ml-tablet-quick-dock.is-top .ml-tablet-dock-scroll {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  flex-direction: row;
  align-items: center;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 3px 6px;
  gap: 3px;
}

.ml-tablet-dock-scroll::-webkit-scrollbar {
  display: none;
}

.ml-tablet-dock-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ml-tablet-quick-dock.is-top .ml-tablet-dock-group {
  flex-direction: row;
  align-items: center;
  gap: 3px;
}

.ml-tablet-dock-sep {
  height: 1px;
  margin: 2px 3px;
  background: rgba(148, 163, 184, 0.18);
}

.ml-tablet-quick-dock.is-top .ml-tablet-dock-sep {
  width: 1px;
  height: 20px;
  margin: 0 3px;
  flex: 0 0 auto;
}

.ml-tablet-dock-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  width: 100%;
  min-height: calc(36px * var(--ml-dock-scale, 1));
  padding: 3px 2px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: #e2e8f0;
  font: inherit;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.ml-tablet-quick-dock.is-top .ml-tablet-dock-item {
  flex-direction: row;
  width: auto;
  min-height: calc(30px * var(--ml-dock-scale, 1));
  height: calc(30px * var(--ml-dock-scale, 1));
  padding: 0 calc(8px * var(--ml-dock-scale, 1));
  gap: 4px;
  border-radius: 15px;
  white-space: nowrap;
}

.ml-tablet-dock-cat-trigger {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  width: 100%;
  min-height: calc(34px * var(--ml-dock-scale, 1));
  padding: 4px 2px;
  border: 1px solid rgba(56, 189, 248, 0.34);
  border-radius: 10px;
  background: rgba(8, 165, 222, 0.16);
  color: #e0f2fe;
  font: inherit;
  cursor: pointer;
  touch-action: none;
  flex-shrink: 0;
  user-select: none;
  transition:
    transform 0.12s ease,
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.ml-tablet-dock-cat-trigger.is-holding {
  transform: scale(1.05);
  border-color: #38bdf8;
  background: rgba(8, 165, 222, 0.36);
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.3);
}

.ml-tablet-dock-cat-trigger.is-menu-open {
  border-color: #7dd3fc;
}

.ml-tablet-quick-dock.is-top .ml-tablet-dock-cat-trigger {
  flex-direction: row;
  width: auto;
  min-height: calc(28px * var(--ml-dock-scale, 1));
  padding: 0 calc(9px * var(--ml-dock-scale, 1));
  gap: 5px;
  border-radius: 14px;
}

.ml-tablet-dock-cat-name {
  font-size: calc(10px * var(--ml-dock-scale, 1));
  font-weight: 700;
  line-height: 1.1;
  white-space: nowrap;
}

.ml-tablet-dock-cat-dots {
  display: inline-flex;
  align-items: center;
  gap: 2.5px;
}

.ml-tablet-dock-cat-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: rgba(148, 163, 184, 0.45);
}

.ml-tablet-dock-cat-dot.is-active {
  width: 6px;
  background: #38bdf8;
}

.ml-tablet-dock-cat-swap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: calc(20px * var(--ml-dock-scale, 1));
  padding: 0 3px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 7px;
  background: rgba(15, 23, 42, 0.55);
  color: #94a3b8;
  font: inherit;
  font-size: calc(9px * var(--ml-dock-scale, 1));
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
  white-space: nowrap;
}

.ml-tablet-dock-cat-swap.is-modify {
  border-color: rgba(56, 189, 248, 0.45);
  color: #7dd3fc;
}

.ml-tablet-quick-dock.is-top .ml-tablet-dock-cat-swap {
  width: auto;
  height: calc(26px * var(--ml-dock-scale, 1));
  padding: 0 8px;
  border-radius: 13px;
}

.ml-tablet-cat-swipe-hud {
  pointer-events: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(56, 189, 248, 0.65);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
  color: #f8fafc;
  font-size: 13px;
  font-weight: 700;
}

.ml-tablet-cat-swipe-arrow {
  font-size: 16px;
  color: #38bdf8;
}

.ml-tablet-cat-popover {
  pointer-events: auto;
  width: min(240px, calc(100vw - 90px));
  padding: 12px;
  border-radius: 15px;
  background: rgba(15, 23, 42, 0.97);
  border: 1px solid rgba(148, 163, 184, 0.28);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.48);
  color: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ml-tablet-cat-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.ml-tablet-cat-option {
  min-height: 36px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid rgba(148, 163, 184, 0.22);
  background: rgba(30, 41, 59, 0.72);
  color: #e2e8f0;
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.ml-tablet-cat-option.is-active {
  background: var(--el-color-primary, #08a5de);
  border-color: transparent;
  color: #fff;
}

.ml-tablet-open-hub-btn {
  width: 100%;
  min-height: 34px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(56, 189, 248, 0.45);
  background: rgba(8, 165, 222, 0.16);
  color: #7dd3fc;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.ml-tablet-nav-pod {
  position: absolute;
  z-index: 34;
  pointer-events: auto;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 3px;
  padding: 4px;
  border-radius: 18px;
  background: var(--ml-tablet-glass, rgba(22, 26, 36, 0.94));
  border: 1px solid rgba(148, 163, 184, 0.24);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.34);
  color: #e5e7eb;
  max-width: calc(100vw - 16px);
  max-height: calc(100vh - 64px);
}

.ml-tablet-nav-pod.is-vertical {
  flex-direction: column;
  border-radius: 15px;
}

.ml-tablet-nav-drag,
.ml-tablet-nav-orient {
  width: 24px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: #94a3b8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  touch-action: none;
  flex-shrink: 0;
}

.ml-tablet-nav-orient {
  cursor: pointer;
}

.ml-tablet-nav-drag:hover,
.ml-tablet-nav-orient:hover {
  background: rgba(148, 163, 184, 0.18);
  color: #f8fafc;
}

.ml-tablet-nav-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  padding: 0 9px;
  border-radius: 13px;
  border: 1px solid transparent;
  background: transparent;
  color: #cbd5e1;
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.ml-tablet-nav-pod.is-vertical .ml-tablet-nav-btn {
  flex-direction: column;
  width: 54px;
  height: auto;
  min-height: 36px;
  padding: 4px 2px;
  gap: 2px;
  font-size: 9.5px;
}

.ml-tablet-nav-btn.is-active {
  background: rgba(8, 165, 222, 0.24);
  border-color: rgba(8, 200, 255, 0.55);
  color: #7dd3fc;
}

.ml-tablet-dock-resizer {
  position: absolute;
  right: 1px;
  bottom: 1px;
  width: 14px;
  height: 14px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: #64748b;
  display: inline-flex;
  align-items: flex-end;
  justify-content: flex-end;
  cursor: nwse-resize;
  touch-action: none;
  z-index: 2;
}

.ml-tablet-dock-resizer:hover,
.ml-tablet-quick-dock.is-resizing .ml-tablet-dock-resizer {
  color: #38bdf8;
}

.ml-tablet-dock-item:active {
  transform: scale(0.96);
}

.ml-tablet-dock-item.is-active {
  background: rgba(8, 165, 222, 0.24);
  border-color: rgba(8, 200, 255, 0.55);
  color: #7dd3fc;
}

.ml-tablet-dock-item.is-confirm {
  background: rgba(16, 185, 129, 0.2);
  border-color: rgba(52, 211, 153, 0.5);
  color: #6ee7b7;
}

.ml-tablet-dock-item.is-confirm.is-staged {
  background: rgba(245, 158, 11, 0.26);
  border-color: rgba(251, 191, 36, 0.88);
  color: #fde68a;
  box-shadow: 0 0 0 2px rgba(251, 191, 36, 0.24);
}

.ml-tablet-dock-item.is-danger {
  color: #fda4af;
}

.ml-tablet-dock-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: calc(17px * var(--ml-dock-scale, 1));
  height: calc(17px * var(--ml-dock-scale, 1));
}

.ml-tablet-dock-icon svg {
  width: calc(16px * var(--ml-dock-scale, 1));
  height: calc(16px * var(--ml-dock-scale, 1));
}

.ml-tablet-dock-label {
  font-size: calc(9.5px * var(--ml-dock-scale, 1));
  font-weight: 600;
  line-height: 1.1;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ml-tablet-quick-dock.is-top .ml-tablet-dock-label {
  font-size: calc(11px * var(--ml-dock-scale, 1));
}

.ml-tablet-guide-card,
.ml-tablet-adjust-popover {
  pointer-events: auto;
  width: min(330px, calc(100vw - 84px));
  max-height: min(460px, calc(100vh - 120px));
  overflow-y: auto;
  padding: 12px 14px;
  border-radius: 15px;
  background: rgba(15, 23, 42, 0.97);
  border: 1px solid rgba(148, 163, 184, 0.28);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.48);
  color: #f8fafc;
}

.ml-tablet-guide-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.ml-tablet-guide-title {
  font-size: 13.5px;
  font-weight: 700;
}

.ml-tablet-guide-close {
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 13px;
  background: rgba(148, 163, 184, 0.16);
  color: #e2e8f0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.ml-tablet-adjust-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ml-tablet-adjust-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.ml-tablet-adjust-label {
  font-size: 11.5px;
  font-weight: 600;
  color: #94a3b8;
}

.ml-tablet-adjust-head-inline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ml-tablet-mini-reset,
.ml-tablet-scale-step {
  height: 24px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: rgba(30, 41, 59, 0.8);
  color: #cbd5e1;
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.ml-tablet-mini-reset:hover,
.ml-tablet-scale-step:hover {
  border-color: rgba(56, 189, 248, 0.6);
  color: #f8fafc;
}

.ml-tablet-scale-btns {
  display: inline-flex;
  gap: 4px;
}

.ml-tablet-scale-slider {
  width: 100%;
  accent-color: #08a5de;
  cursor: pointer;
}

.ml-tablet-segmented-quad {
  grid-template-columns: 1fr 1fr;
}

.ml-tablet-segmented {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 3px;
  border-radius: 10px;
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.18);
}

.ml-tablet-seg-btn {
  min-height: 30px;
  padding: 4px 8px;
  border: 0;
  border-radius: 8px;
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

.ml-tablet-adjust-hint {
  margin: 0;
  font-size: 11px;
  line-height: 1.4;
  color: #94a3b8;
}

.ml-tablet-adjust-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 8px 10px;
  border-radius: 11px;
  border: 1px solid rgba(148, 163, 184, 0.22);
  background: rgba(30, 41, 59, 0.56);
  color: #e2e8f0;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.ml-tablet-adjust-toggle.is-active {
  border-color: rgba(8, 165, 222, 0.55);
  background: rgba(8, 165, 222, 0.14);
}

.ml-tablet-adjust-toggle-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.ml-tablet-adjust-toggle-title {
  font-size: 12px;
  font-weight: 600;
}

.ml-tablet-adjust-toggle-sub {
  font-size: 10.5px;
  line-height: 1.35;
  color: #94a3b8;
}

.ml-tablet-switch-pill {
  flex: 0 0 auto;
  position: relative;
  width: 34px;
  height: 20px;
  border-radius: 10px;
  background: rgba(148, 163, 184, 0.35);
  transition: background-color 0.15s ease;
}

.ml-tablet-adjust-toggle.is-active .ml-tablet-switch-pill {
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

.ml-tablet-adjust-toggle.is-active .ml-tablet-switch-knob {
  transform: translateX(14px);
}

.ml-tablet-guide-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.ml-tablet-guide-item-title {
  font-size: 12px;
  font-weight: 700;
  color: #38bdf8;
  margin-bottom: 2px;
}

.ml-tablet-guide-item-desc {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.45;
  color: #cbd5e1;
}
</style>
