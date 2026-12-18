import type { AcGePoint2dLike } from '@mlightcad/data-model'

import type { AcEdBaseView } from '../../view/AcEdBaseView.js'

const STYLE_ID = 'ml-stylus-hud-style'

const BLOCKING_UI_SELECTOR = [
  '[data-tablet-ui]',
  '.ml-mobile-cmd',
  '.ml-tablet-topbar',
  '.ml-tablet-quick-dock',
  '.ml-tablet-adjust-popover',
  '.ml-tablet-palette-sheet',
  '.ml-tablet-disc-hub',
  '.ml-tablet-radial-overlay',
  '.el-drawer',
  '.el-dialog',
  '.el-popover',
  'button'
].join(',')

interface PenHudNodes {
  crosshair: HTMLDivElement
  stagedTarget: HTMLDivElement
}

const hudCache = new WeakMap<AcEdBaseView, PenHudNodes>()

function ensureStyles(): void {
  if (typeof document === 'undefined') return
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = `
.ml-stylus-crosshair,
.ml-stylus-staged-target {
  position: absolute;
  left: 0;
  top: 0;
  transform: translate(-50%, -50%);
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
  display: none;
}

.ml-stylus-crosshair {
  width: 36px;
  height: 36px;
  z-index: 42;
}

.ml-stylus-crosshair svg,
.ml-stylus-staged-target svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.ml-stylus-crosshair .ml-stylus-nib-ring {
  opacity: 0.35;
  transform-origin: center;
  transition: opacity 90ms ease, transform 90ms ease;
}

.ml-stylus-crosshair[data-pressed='true'] .ml-stylus-nib-ring {
  opacity: 0.95;
  transform: scale(1.18);
}

.ml-stylus-staged-target {
  width: 34px;
  height: 34px;
  z-index: 41;
  animation: ml-stylus-target-pulse 1.6s ease-in-out infinite;
}

@keyframes ml-stylus-target-pulse {
  0%, 100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.96;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.12);
    opacity: 1;
  }
}
`
  document.head.appendChild(style)
}

function createCrosshairNode(): HTMLDivElement {
  const el = document.createElement('div')
  el.className = 'ml-stylus-crosshair'
  el.setAttribute('data-testid', 'ml-stylus-crosshair')
  el.setAttribute('aria-hidden', 'true')
  el.innerHTML = `
<svg viewBox="0 0 36 36" fill="none">
  <g stroke="#0b1120" stroke-width="2.6" stroke-linecap="round" stroke-opacity="0.72">
    <line x1="2" y1="18" x2="13" y2="18" />
    <line x1="23" y1="18" x2="34" y2="18" />
    <line x1="18" y1="2" x2="18" y2="13" />
    <line x1="18" y1="23" x2="18" y2="34" />
  </g>
  <g stroke="#38bdf8" stroke-width="1.35" stroke-linecap="round">
    <line x1="2" y1="18" x2="13" y2="18" />
    <line x1="23" y1="18" x2="34" y2="18" />
    <line x1="18" y1="2" x2="18" y2="13" />
    <line x1="18" y1="23" x2="18" y2="34" />
  </g>
  <rect x="14.5" y="14.5" width="7" height="7" rx="1" stroke="#38bdf8" stroke-width="1.15" />
  <circle class="ml-stylus-nib-ring" cx="18" cy="18" r="11" stroke="#f59e0b" stroke-width="1.25" stroke-dasharray="3 2.5" />
  <circle cx="18" cy="18" r="1.5" fill="#22d3ee" />
</svg>`
  return el
}

function createStagedTargetNode(): HTMLDivElement {
  const el = document.createElement('div')
  el.className = 'ml-stylus-staged-target'
  el.setAttribute('data-testid', 'ml-stylus-staged-target')
  el.setAttribute('aria-hidden', 'true')
  el.innerHTML = `
<svg viewBox="0 0 34 34" fill="none">
  <circle cx="17" cy="17" r="13.5" stroke="#0b1120" stroke-width="3" stroke-opacity="0.65" />
  <circle cx="17" cy="17" r="13.5" stroke="#f59e0b" stroke-width="1.8" />
  <circle cx="17" cy="17" r="7.5" stroke="#22d3ee" stroke-width="1.4" />
  <g stroke="#f59e0b" stroke-width="1.6" stroke-linecap="round">
    <line x1="17" y1="1.5" x2="17" y2="6.5" />
    <line x1="17" y1="27.5" x2="17" y2="32.5" />
    <line x1="1.5" y1="17" x2="6.5" y2="17" />
    <line x1="27.5" y1="17" x2="32.5" y2="17" />
  </g>
  <circle cx="17" cy="17" r="2.2" fill="#f59e0b" />
</svg>`
  return el
}

function ensureNodes(view: AcEdBaseView): PenHudNodes | null {
  const container = view.container
  if (!container) return null
  ensureStyles()
  let nodes = hudCache.get(view)
  if (!nodes) {
    nodes = {
      crosshair: createCrosshairNode(),
      stagedTarget: createStagedTargetNode()
    }
    hudCache.set(view, nodes)
  }
  if (nodes.crosshair.parentElement !== container) {
    container.appendChild(nodes.crosshair)
  }
  if (nodes.stagedTarget.parentElement !== container) {
    container.appendChild(nodes.stagedTarget)
  }
  return nodes
}

/**
 * Displays or moves the zero-offset stylus precision crosshair over the canvas.
 */
export function acedRefreshPenCrosshair(
  view: AcEdBaseView,
  clientX: number,
  clientY: number,
  pressed = false
): void {
  const nodes = ensureNodes(view)
  if (!nodes) return
  const pos = view.viewportToContainer({ x: clientX, y: clientY })
  nodes.crosshair.style.left = `${pos.x}px`
  nodes.crosshair.style.top = `${pos.y}px`
  nodes.crosshair.style.display = 'block'
  nodes.crosshair.setAttribute('data-pressed', pressed ? 'true' : 'false')
}

/**
 * Hides the stylus precision crosshair overlay.
 */
export function acedHidePenCrosshair(view: AcEdBaseView): void {
  const nodes = hudCache.get(view)
  if (!nodes) return
  nodes.crosshair.style.display = 'none'
  nodes.crosshair.setAttribute('data-pressed', 'false')
}

/**
 * Displays or repositions the two-step staged target reticle at a WCS point.
 */
export function acedRefreshPenStagedTarget(
  view: AcEdBaseView,
  wcsPoint: AcGePoint2dLike
): void {
  const nodes = ensureNodes(view)
  if (!nodes) return
  const canvasPt = view.worldToScreen(wcsPoint)
  const containerPt = view.canvasToContainer(canvasPt)
  nodes.stagedTarget.style.left = `${containerPt.x}px`
  nodes.stagedTarget.style.top = `${containerPt.y}px`
  nodes.stagedTarget.style.display = 'block'
}

/**
 * Hides the two-step staged target reticle overlay.
 */
export function acedHidePenStagedTarget(view: AcEdBaseView): void {
  const nodes = hudCache.get(view)
  if (!nodes) return
  nodes.stagedTarget.style.display = 'none'
}

/**
 * Hides all stylus overlays (crosshair and staged target reticle) for a view.
 */
export function acedHidePenHud(view: AcEdBaseView): void {
  acedHidePenCrosshair(view)
  acedHidePenStagedTarget(view)
}

/**
 * Returns `true` when `(clientX, clientY)` lies inside the view canvas and is
 * not covered by interactive tablet/dialog UI overlays (allowing drag-off cancel).
 */
export function acedIsClientPointOverCanvas(
  view: AcEdBaseView,
  clientX: number,
  clientY: number
): boolean {
  const canvas = view.canvas
  if (!canvas) return true
  const rect = canvas.getBoundingClientRect()
  if (
    rect.width > 0 &&
    rect.height > 0 &&
    (clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom)
  ) {
    return false
  }
  if (typeof document !== 'undefined' && typeof document.elementsFromPoint === 'function') {
    const stack = document.elementsFromPoint(clientX, clientY)
    if (stack.length > 0) {
      for (const el of stack) {
        if (el === canvas) return true
        if (el.closest(BLOCKING_UI_SELECTOR)) {
          return false
        }
      }
    }
  }
  return true
}
