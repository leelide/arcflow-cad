<template>
  <div
    v-if="!suppressed"
    class="ml-tablet-quick-wrap"
    :class="`is-${dockPosition}`"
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

    <!-- Unified compact context-aware action bar (left rail or top strip) -->
    <aside
      v-else
      class="ml-tablet-quick-dock"
      :class="[`is-${dockPosition}`, `is-ctx-${dockContext}`]"
      data-testid="tablet-quick-dock"
      :data-context="dockContext"
      :aria-label="t('main.tablet.dockTitle')"
      @pointerdown.stop
    >
      <div class="ml-tablet-dock-head">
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
        <!-- Context A: Active command aids (Confirm, Cancel, Precision Toggles) -->
        <template v-if="dockContext === 'command'">
          <div class="ml-tablet-dock-group">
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
          </div>

          <span class="ml-tablet-dock-sep" aria-hidden="true" />

          <div class="ml-tablet-dock-group">
            <button
              v-for="item in precisionItems"
              :key="item.id"
              type="button"
              class="ml-tablet-dock-item"
              :class="{ 'is-active': item.active }"
              :data-testid="`tablet-dock-${item.id}`"
              :title="item.label"
              :aria-pressed="item.active"
              @click="item.run"
            >
              <span class="ml-tablet-dock-icon" aria-hidden="true">
                <component :is="item.svg" v-if="item.svg" />
              </span>
              <span class="ml-tablet-dock-label">{{ item.label }}</span>
            </button>
          </div>
        </template>

        <!-- Context B: Entity selected -> direct Modify / Props / Deselect -->
        <template v-else-if="dockContext === 'selection'">
          <div v-if="isWriteMode" class="ml-tablet-dock-group">
            <button
              v-for="item in selectionModifyItems"
              :key="item.id"
              type="button"
              class="ml-tablet-dock-item"
              :class="{ 'is-danger': item.danger }"
              :data-testid="`tablet-dock-${item.id}`"
              :title="item.label"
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
              <span class="ml-tablet-dock-label">{{ item.label }}</span>
            </button>
          </div>

          <span v-if="isWriteMode" class="ml-tablet-dock-sep" aria-hidden="true" />

          <div class="ml-tablet-dock-group">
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
        </template>

        <!-- Context C: Idle -> Mode, Pen Guards, Quick Draw, Layer/Fit -->
        <template v-else>
          <div class="ml-tablet-dock-group" role="group">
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
          </div>

          <span class="ml-tablet-dock-sep" aria-hidden="true" />

          <!-- Stylus workflow 1-tap controls -->
          <div class="ml-tablet-dock-group">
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
                  <path
                    d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"
                  />
                </svg>
              </span>
              <span class="ml-tablet-dock-label">{{
                t('main.tablet.penOnlyShort')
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

          <span
            v-if="isWriteMode"
            class="ml-tablet-dock-sep"
            aria-hidden="true"
          />

          <!-- Common Draw commands (Write mode) -->
          <div v-if="isWriteMode" class="ml-tablet-dock-group">
            <button
              v-for="item in drawItems"
              :key="item.id"
              type="button"
              class="ml-tablet-dock-item"
              :class="{ 'is-active': isCommandRunning(item.command) }"
              :data-testid="`tablet-dock-${item.id}`"
              :title="item.label"
              @click="runCommand(item.command)"
            >
              <span class="ml-tablet-dock-icon" aria-hidden="true">
                <component :is="item.svg" v-if="item.svg" />
              </span>
              <span class="ml-tablet-dock-label">{{ item.label }}</span>
            </button>
          </div>

          <span class="ml-tablet-dock-sep" aria-hidden="true" />

          <!-- View / Measure / Layer -->
          <div class="ml-tablet-dock-group">
            <button
              type="button"
              class="ml-tablet-dock-item"
              :class="{ 'is-active': isCommandRunning('measure') }"
              data-testid="tablet-dock-measure"
              :title="t('main.tablet.actions.measureDist')"
              @click="runCommand('measure distance')"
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
                  <path d="M21 7 7 21 3 17 17 3z" />
                  <path d="m14 6 2 2M11 9l2 2M8 12l2 2" />
                </svg>
              </span>
              <span class="ml-tablet-dock-label">{{
                t('main.tablet.measureShort')
              }}</span>
            </button>

            <button
              type="button"
              class="ml-tablet-dock-item"
              data-testid="tablet-dock-layer"
              :title="t('main.tablet.actions.layer')"
              @click="runCommand('layer')"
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
                  <path d="m12 3 9 4.5-9 4.5-9-4.5Z" />
                  <path d="m3 12 9 4.5 9-4.5" />
                  <path d="m3 16.5 9 4.5 9-4.5" />
                </svg>
              </span>
              <span class="ml-tablet-dock-label">{{
                t('main.tablet.layerShort')
              }}</span>
            </button>

            <button
              type="button"
              class="ml-tablet-dock-item"
              data-testid="tablet-dock-fit"
              :title="t('main.tablet.actions.zoomExtents')"
              @click="runCommand('zoom\nall')"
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
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                  <rect x="9" y="9" width="6" height="6" rx="1" />
                </svg>
              </span>
              <span class="ml-tablet-dock-label">{{
                t('main.tablet.actions.zoomExtents')
              }}</span>
            </button>
          </div>
        </template>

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
    </aside>

    <!-- Live Adjust Popover (position, pen pick workflow, palm rejection, sheet density, radial disc) -->
    <section
      v-if="adjustOpen && !collapsed"
      class="ml-tablet-adjust-popover"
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
          <div class="ml-tablet-adjust-label">
            {{ t('main.tablet.dockPosition') }}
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
        </div>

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
      </div>
    </section>

    <!-- Built-in Beginner Tablet Guide Card -->
    <section
      v-if="guideOpen && !collapsed"
      class="ml-tablet-guide-card"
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
</template>

<script setup lang="ts">
import {
  AcApDocManager,
  AcApSettingManager,
  type AcApTabletDockPosition,
  type AcApTabletPenPickMode,
  acapToggleGridEnabled,
  AcEdOpenMode,
  AcEdViewMode,
  POLARMODE_POLAR_TRACKING,
  togglePolarTracking as togglePolarTrackingSysVar
} from '@mlightcad/cad-simple-viewer'
import {
  acdbHasOsnapMode,
  AcDbOsnapMode,
  AcDbSystemVariables,
  AcDbSysVarManager,
  acdbToggleOsnapMode
} from '@mlightcad/data-model'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useSettings, useSystemVars } from '../../composable'
import { markComponentConfigRaw } from '../../composable/markComponentConfigRaw'
import {
  circle,
  grid,
  line,
  mirror,
  move,
  orthoMode,
  osnap,
  polarTracking,
  polyline,
  properties,
  rect,
  scale,
  trim
} from '../../svg'

interface DockItem {
  id: string
  command: string
  label: string
  svg?: ReturnType<typeof markComponentConfigRaw>
  paths?: string[]
  danger?: boolean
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

const { t } = useI18n()
const features = useSettings()
const systemVars = useSystemVars(AcApDocManager.instance)

const rawIcons = {
  line: markComponentConfigRaw(line),
  polyline: markComponentConfigRaw(polyline),
  rect: markComponentConfigRaw(rect),
  circle: markComponentConfigRaw(circle),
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

const collapsed = ref(
  typeof window !== 'undefined' ? window.innerWidth <= 520 : false
)
const guideOpen = ref(false)
const adjustOpen = ref(false)
const viewMode = ref<AcEdViewMode>(AcEdViewMode.SELECTION)
const activeCommand = ref('')
const activeCommandCount = ref(0)
const selectionCount = ref(0)
const hasTransientSelection = ref(false)
const hasStagedPoint = ref(false)
const canOpenDistancePad = ref(false)

const isWriteMode = computed(() => props.openMode >= AcEdOpenMode.Write)
const dockPosition = computed<AcApTabletDockPosition>(
  () => features.tabletDockPosition
)
const penPickMode = computed<AcApTabletPenPickMode>(
  () => features.tabletPenPickMode
)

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
  }
])

const selectionModifyItems = computed<DockItem[]>(() => [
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

const precisionItems = computed(() => [
  {
    id: 'osnap',
    label: t('main.tablet.actions.osnap'),
    svg: rawIcons.osnap,
    active: hasAnyOsnap.value,
    run: toggleOsnap
  },
  {
    id: 'ortho',
    label: t('main.tablet.actions.ortho'),
    svg: rawIcons.orthoMode,
    active: isOrthoOn.value,
    run: () =>
      toggleSysVarFlag(AcDbSystemVariables.ORTHOMODE, isOrthoOn.value)
  },
  {
    id: 'polar',
    label: t('main.tablet.actions.polar'),
    svg: rawIcons.polarTracking,
    active: isPolarOn.value,
    run: () => {
      const db = AcApDocManager.instance.curDocument?.database
      if (db) togglePolarTrackingSysVar(db)
    }
  },
  {
    id: 'grid',
    label: t('main.tablet.actions.grid'),
    svg: rawIcons.grid,
    active: features.gridEnabled,
    run: () => {
      const db = AcApDocManager.instance.curDocument?.database
      acapToggleGridEnabled(db)
    }
  }
])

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
  AcDbSysVarManager.instance().setVar(name, currentlyOn ? 0 : 1, db)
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
  }
}

function toggleGuide() {
  adjustOpen.value = false
  guideOpen.value = !guideOpen.value
}

function toggleAdjust() {
  guideOpen.value = false
  adjustOpen.value = !adjustOpen.value
}

function setDockPosition(pos: AcApTabletDockPosition) {
  AcApSettingManager.instance.tabletDockPosition = pos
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
}

function onPenStageChange(e: Event) {
  const detail = (e as CustomEvent<{ staged?: boolean }>).detail
  hasStagedPoint.value = Boolean(detail?.staged)
}

function onMobileChromeChange(e: Event) {
  const detail = (e as CustomEvent<{ canOpenNumericPad?: boolean }>).detail
  canOpenDistancePad.value = Boolean(detail?.canOpenNumericPad)
}

function onCommandWillStart(args?: { command?: { globalName?: string } }) {
  activeCommandCount.value += 1
  activeCommand.value = args?.command?.globalName ?? ''
  syncViewMode()
}

function onCommandEnded() {
  activeCommandCount.value = Math.max(0, activeCommandCount.value - 1)
  if (activeCommandCount.value === 0) {
    activeCommand.value = ''
    hasStagedPoint.value = false
    canOpenDistancePad.value = false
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
    hasStagedPoint.value = Boolean(view.editor.hasStagedPenPoint)
    canOpenDistancePad.value = Boolean(view.editor.canOpenNumericPad)
    syncViewMode()
    syncSelection()
  } catch {
    // View may still be mounting
  }
}

onMounted(() => {
  AcApDocManager.instance.events.documentActivated.addEventListener(
    bindViewEvents
  )
  bindViewEvents()
})

watch(
  () => props.suppressed,
  hidden => {
    if (hidden) {
      guideOpen.value = false
      adjustOpen.value = false
    }
  }
)

watch(
  () => props.closeGuideTick,
  () => {
    guideOpen.value = false
    adjustOpen.value = false
  }
)

onUnmounted(() => {
  AcApDocManager.instance.events.documentActivated.removeEventListener(
    bindViewEvents
  )
  unbindViewEvents()
})
</script>

<style scoped>
.ml-tablet-quick-wrap {
  position: absolute;
  left: 10px;
  top: calc(54px + env(safe-area-inset-top, 0px));
  bottom: calc(48px + env(safe-area-inset-bottom, 0px));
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
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  width: 54px;
  max-height: 100%;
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
  height: 40px;
  border-radius: 20px;
}

.ml-tablet-dock-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2px;
  padding: 4px 4px 3px 6px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
}

.ml-tablet-quick-dock.is-top .ml-tablet-dock-head {
  flex: 0 0 auto;
  height: 100%;
  padding: 0 4px 0 8px;
  border-bottom: 0;
  border-right: 1px solid rgba(148, 163, 184, 0.16);
}

.ml-tablet-context-badge {
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.1;
  padding: 2px 4px;
  border-radius: 6px;
  color: #7dd3fc;
  background: rgba(56, 189, 248, 0.16);
  white-space: nowrap;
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
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 2px;
  padding: 4px;
  overflow-y: auto;
  scrollbar-width: none;
}

.ml-tablet-quick-dock.is-top .ml-tablet-dock-scroll {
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
  min-height: 36px;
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
  min-height: 30px;
  height: 30px;
  padding: 0 8px;
  gap: 4px;
  border-radius: 15px;
  white-space: nowrap;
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
  width: 17px;
  height: 17px;
}

.ml-tablet-dock-icon svg {
  width: 16px;
  height: 16px;
}

.ml-tablet-dock-label {
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1.1;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ml-tablet-quick-dock.is-top .ml-tablet-dock-label {
  font-size: 11px;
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
