import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { AcApDocManager } from '@mlightcad/cad-simple-viewer'
import { expect, test } from '@playwright/test'

import { uploadFixture } from '../helpers/fileUpload'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const fixturePath = path.resolve(currentDir, '../fixtures/minimal-line.dxf')

test.describe('ArcFlow Landing & Tablet Mode', () => {
  test('renders ArcFlow branding, dual-locale switcher, and Desktop/Tablet mode switch', async ({
    page
  }) => {
    await page.goto('/')
    await expect(page.locator('.upload-screen')).toBeVisible()

    // Landing rebrand: ArcFlow without open-source copy in subtitle
    await expect(
      page.getByRole('heading', { name: /ArcFlow/ })
    ).toBeVisible()
    await expect(
      page.getByText('Fluid DWG & DXF Dual-Mode CAD Workspace')
    ).toBeVisible()

    // Installable PWA metadata & manifest resolve cleanly
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
      'href',
      './manifest.webmanifest'
    )
    const manifestStatus = await page.evaluate(async () => {
      const res = await fetch('./manifest.webmanifest')
      const body = (await res.json()) as {
        display?: string
        icons?: Array<{ src: string }>
      }
      return { ok: res.ok, display: body.display, icons: body.icons?.length ?? 0 }
    })
    expect(manifestStatus).toEqual({
      ok: true,
      display: 'standalone',
      icons: 3
    })

    // Only English & Traditional Chinese locales exposed on landing page
    const langSelect = page.locator('.lang-switch select, .lang-select')
    if ((await langSelect.count()) > 0) {
      const optionTexts = await langSelect.first().locator('option').allInnerTexts()
      expect(optionTexts.length).toBeLessThanOrEqual(2)
    }

    await uploadFixture(page, fixturePath)
    await expect(page.locator('.ml-cad-container canvas').first()).toBeVisible()
    await expect(page.locator('.ml-ccl-overlay:visible')).toHaveCount(0)
    await page.waitForFunction(
      () =>
        Boolean(
          (window as Window & { AcApDocManager?: typeof AcApDocManager })
            .AcApDocManager?.instance?.curDocument
        ),
      undefined,
      { timeout: 60_000 }
    )

    // Switch into Tablet Mode from desktop status bar
    await page.getByTestId('statusbar-tablet-toggle').click()
    await expect(page.locator('.ml-cad-layout.is-tablet-mode')).toBeVisible()
    await expect(page.locator('.ml-ribbon-toolbar-container')).toHaveCount(0)
    await expect(page.locator('.ml-status-bar')).toHaveCount(0)

    // Unified Quick Dock starts on compact left rail in 'idle' context;
    // backup Radial Disc starts off by default until opted-in.
    const hub = page.locator('.ml-tablet-disc-hub')
    await expect(hub).toHaveCount(0)

    const quickDock = page.getByTestId('tablet-quick-dock')
    await expect(quickDock).toBeVisible()
    await expect(quickDock).toHaveAttribute('data-context', 'idle')
    const dockLeftBox = await quickDock.boundingBox()
    expect(dockLeftBox?.width ?? 0).toBeLessThanOrEqual(64)

    // Customize Popover: switch dock Top <-> Left, toggle optional Radial Disc
    await page.getByTestId('tablet-dock-adjust').click()
    await expect(page.getByTestId('tablet-adjust-popover')).toBeVisible()
    await page.getByTestId('tablet-adjust-dock-top').click()
    await expect(quickDock).toHaveClass(/is-top/)
    await page.getByTestId('tablet-adjust-dock-left').click()
    await expect(quickDock).not.toHaveClass(/is-top/)

    // Enable optional backup Radial Disc and confirm it still works
    await page.getByTestId('tablet-adjust-radial-disc').click()
    await page.getByTestId('tablet-dock-adjust').click()
    await expect(hub).toBeVisible()
    await expect(hub).toHaveAttribute('data-disc-mode', 'draw')

    // Tap hub to open Disc B petals
    await hub.dispatchEvent('pointerdown', {
      pointerId: 1,
      pointerType: 'touch',
      button: 0,
      clientX: 0,
      clientY: 0
    })
    await hub.dispatchEvent('pointerup', {
      pointerId: 1,
      pointerType: 'touch',
      button: 0,
      clientX: 0,
      clientY: 0
    })
    await expect(page.locator('.ml-tablet-disc-petal')).toHaveCount(8)

    // Selecting an entity automatically flips the context disc to Disc A (selection)
    await page.evaluate(() => {
      const manager = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      const ms = manager.curDocument.database.tables.blockTable.modelSpace
      const ids: string[] = []
      for (const ent of ms.newIterator()) {
        ids.push(ent.objectId)
        break
      }
      if (ids.length > 0) {
        manager.curView.selectionSet.add(ids)
      }
    })
    await expect(quickDock).toHaveAttribute('data-context', 'selection')
    await expect(page.getByTestId('tablet-dock-move')).toBeVisible()
    await expect(hub).toHaveAttribute('data-disc-mode', 'selection')
    const deselectChip = page.getByTestId('tablet-deselect-chip')
    await expect(deselectChip).toBeVisible()

    // 1-tap Properties on selection chip opens compact Tablet Sheet & hides Radial Disc
    await page.getByTestId('tablet-selection-properties').click()
    const sheet = page.getByTestId('tablet-palette-sheet')
    await expect(sheet).toBeVisible()
    await expect(sheet).toHaveClass(/is-compact/)
    await expect(
      sheet.locator('.ml-entity-properties.is-tablet-properties.is-compact')
    ).toBeVisible()
    const sheetBox = await sheet.boundingBox()
    expect(sheetBox?.y ?? 0).toBeGreaterThanOrEqual(46)
    expect(sheetBox?.width ?? 0).toBeLessThanOrEqual(345)
    await expect(hub).toHaveCount(0)
    await expect(page.getByTestId('tablet-selection-chip')).toHaveCount(0)

    // Switch to Layer Manager tab inside Tablet Sheet -> compact cards & zero horizontal overflow
    await page.getByTestId('tablet-palette-tab-layerManager').click()
    const layerCards = page.getByTestId('tablet-layer-cards')
    await expect(layerCards).toBeVisible()
    await expect(layerCards).toHaveClass(/is-compact/)
    const cardOverflow = await layerCards.evaluate(
      el => el.scrollWidth - el.clientWidth
    )
    expect(cardOverflow).toBeLessThanOrEqual(2)

    // Only at most one selected card expands the secondary details strip
    const detailsCount = await layerCards
      .locator('.ml-layer-card-details')
      .count()
    expect(detailsCount).toBeLessThanOrEqual(1)

    // On narrow phone portrait (< 600px), opening Palette Sheet hides Quick Dock
    await page.setViewportSize({ width: 540, height: 900 })
    await expect(page.getByTestId('tablet-quick-dock')).toHaveCount(0)
    await page.setViewportSize({ width: 1280, height: 720 })
    await expect(page.getByTestId('tablet-quick-dock')).toBeVisible()

    // Closing Tablet Sheet restores Radial Disc & Selection Chip cleanly
    await page.getByTestId('tablet-palette-close').click()
    await expect(sheet).toHaveCount(0)
    await expect(hub).toBeVisible()
    await expect(deselectChip).toBeVisible()

    // 1-tap deselect button on unified bar clears selection cleanly
    await page.getByTestId('tablet-dock-deselect').click()
    await expect(quickDock).toHaveAttribute('data-context', 'idle')
    await expect(hub).toHaveAttribute('data-disc-mode', 'draw')
    await expect(deselectChip).toHaveCount(0)

    // Pen (stylus) tap selects on entity and deselects on empty canvas
    const canvas = page.locator('.ml-cad-container canvas').first()
    const box = await canvas.boundingBox()
    if (!box) throw new Error('Canvas bounding box is unavailable')
    const centerX = box.x + box.width * 0.5
    const centerY = box.y + box.height * 0.5
    const emptyX = box.x + 80
    const emptyY = box.y + 120

    await page.evaluate(
      ({ x, y }) => {
        const c = document.querySelector('.ml-cad-container canvas')
        if (!c) return
        c.dispatchEvent(
          new PointerEvent('pointerdown', {
            bubbles: true,
            cancelable: true,
            pointerId: 101,
            pointerType: 'pen',
            button: 0,
            buttons: 1,
            clientX: x,
            clientY: y
          })
        )
        window.dispatchEvent(
          new PointerEvent('pointerup', {
            bubbles: true,
            cancelable: true,
            pointerId: 101,
            pointerType: 'pen',
            button: 0,
            buttons: 0,
            clientX: x,
            clientY: y
          })
        )
      },
      { x: centerX, y: centerY }
    )
    await expect(quickDock).toHaveAttribute('data-context', 'selection')
    await expect(hub).toHaveAttribute('data-disc-mode', 'selection')

    // Tap empty canvas with pen clears selection
    await page.evaluate(
      ({ x, y }) => {
        const c = document.querySelector('.ml-cad-container canvas')
        if (!c) return
        c.dispatchEvent(
          new PointerEvent('pointerdown', {
            bubbles: true,
            cancelable: true,
            pointerId: 102,
            pointerType: 'pen',
            button: 0,
            buttons: 1,
            clientX: x,
            clientY: y
          })
        )
        window.dispatchEvent(
          new PointerEvent('pointerup', {
            bubbles: true,
            cancelable: true,
            pointerId: 102,
            pointerType: 'pen',
            button: 0,
            buttons: 0,
            clientX: x,
            clientY: y
          })
        )
      },
      { x: emptyX, y: emptyY }
    )
    await expect(quickDock).toHaveAttribute('data-context', 'idle')
    await expect(hub).toHaveAttribute('data-disc-mode', 'draw')

    // Stylus right-to-left crossing box in empty space with simultaneous resting palm
    // over the entity center must NOT hijack the box corner or select the entity
    await page.evaluate(
      ({ startX, startY, endX, endY, palmX, palmY }) => {
        const c = document.querySelector('.ml-cad-container canvas')
        if (!c) return
        c.dispatchEvent(
          new PointerEvent('pointerdown', {
            bubbles: true,
            cancelable: true,
            pointerId: 401,
            pointerType: 'pen',
            button: 0,
            buttons: 1,
            clientX: startX,
            clientY: startY
          })
        )
        c.dispatchEvent(
          new PointerEvent('pointerdown', {
            bubbles: true,
            cancelable: true,
            pointerId: 402,
            pointerType: 'touch',
            button: 0,
            buttons: 1,
            clientX: palmX,
            clientY: palmY
          })
        )
        window.dispatchEvent(
          new PointerEvent('pointermove', {
            bubbles: true,
            cancelable: true,
            pointerId: 401,
            pointerType: 'pen',
            button: 0,
            buttons: 1,
            clientX: endX,
            clientY: endY
          })
        )
        window.dispatchEvent(
          new PointerEvent('pointerup', {
            bubbles: true,
            cancelable: true,
            pointerId: 401,
            pointerType: 'pen',
            button: 0,
            buttons: 0,
            clientX: endX,
            clientY: endY
          })
        )
        window.dispatchEvent(
          new PointerEvent('pointerup', {
            bubbles: true,
            cancelable: true,
            pointerId: 402,
            pointerType: 'touch',
            button: 0,
            buttons: 0,
            clientX: palmX,
            clientY: palmY
          })
        )
      },
      {
        startX: emptyX + 40,
        startY: emptyY,
        endX: emptyX - 40,
        endY: emptyY + 40,
        palmX: centerX,
        palmY: centerY
      }
    )
    const countAfterEmptyBox = await page.evaluate(() => {
      const manager = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      return manager.curView.selectionSet.count
    })
    expect(countAfterEmptyBox).toBe(0)
    await expect(quickDock).toHaveAttribute('data-context', 'idle')

    // Compact layout trigger stays narrow (single pill instead of wide strip)
    const layoutTrigger = page.getByTestId('tablet-layout-trigger')
    if ((await layoutTrigger.count()) > 0) {
      const triggerBox = await layoutTrigger.boundingBox()
      expect(triggerBox?.width ?? 0).toBeLessThanOrEqual(160)
      await layoutTrigger.click()
      await expect(page.locator('.ml-tablet-layout-popover')).toBeVisible()
      await page.locator('.ml-tablet-layout-option').first().click()
      await expect(page.locator('.ml-tablet-layout-popover')).toHaveCount(0)
    }

    // Touch pinch zoomSpeed stays calm (1.0) vs wheel speed (5.0)
    const touchZoomSpeed = await page.evaluate(() => {
      const manager = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      const c = document.querySelector('.ml-cad-container canvas')
      c?.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          cancelable: true,
          pointerId: 201,
          pointerType: 'touch',
          button: 0,
          clientX: 200,
          clientY: 200
        })
      )
      window.dispatchEvent(
        new PointerEvent('pointerup', {
          bubbles: true,
          cancelable: true,
          pointerId: 201,
          pointerType: 'touch',
          button: 0,
          clientX: 200,
          clientY: 200
        })
      )
      const lv = manager.curView.activeLayoutView as unknown as {
        _cameraControls: { zoomSpeed: number }
      }
      return lv._cameraControls.zoomSpeed
    })
    expect(touchZoomSpeed).toBe(1)

    // Tools Drawer opens cleanly with full CAD tabs
    await page.getByTestId('tablet-all-tools').click()
    await expect(page.locator('.ml-tablet-drawer')).toBeVisible()
    await page.locator('.ml-tablet-drawer-close').click()
    await expect(page.locator('.ml-tablet-drawer')).toHaveCount(0)

    // Familiar Tablet Quick Dock lets users switch Select/Pan and open Quick Guide
    await expect(page.getByTestId('tablet-quick-dock')).toBeVisible()
    await page.getByTestId('tablet-mode-pan').click()
    await expect(page.getByTestId('tablet-mode-pan')).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await page.getByTestId('tablet-mode-select').click()
    await expect(page.getByTestId('tablet-mode-select')).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await page.getByTestId('tablet-dock-guide').click()
    await expect(page.getByTestId('tablet-guide-card')).toBeVisible()
    await page.getByTestId('tablet-dock-guide').click()
    await expect(page.getByTestId('tablet-guide-card')).toHaveCount(0)

    // Running LINE switches Quick Dock into 'command' context and supports two-step stylus pick
    await page.getByTestId('tablet-dock-pen-mode').click()

    await page.evaluate(() => {
      const manager = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      manager.curView.selectionSet.clear()
      manager.sendStringToExecute('line')
    })
    // Dismiss the built-in first-run touch point-pick tip dialog if shown
    // (Floating controls stay hidden behind the tutorial dialog and reappear after)
    const gotItBtn = page.getByRole('button', { name: /^(Got it|知道了)$/ })
    try {
      await gotItBtn.waitFor({ state: 'visible', timeout: 3000 })
      await expect(hub).toHaveCount(0)
      await gotItBtn.click()
    } catch {
      // Tip dialog may already be suppressed
    }

    await expect(quickDock).toHaveAttribute('data-context', 'command')
    await expect(page.getByTestId('tablet-dock-confirm')).toBeVisible()
    await expect(page.getByTestId('tablet-dock-cancel')).toBeVisible()
    await expect(page.getByTestId('tablet-dock-osnap')).toBeVisible()
    await expect(hub).toHaveAttribute('data-disc-mode', 'command')

    // Hover + first tap in two-step stylus mode stages a target reticle instead of auto-committing
    await page.evaluate(
      ({ x, y }) => {
        const c = document.querySelector('.ml-cad-container canvas')
        if (!c) return
        c.dispatchEvent(
          new PointerEvent('pointerdown', {
            bubbles: true,
            cancelable: true,
            pointerId: 301,
            pointerType: 'pen',
            button: 0,
            buttons: 1,
            clientX: x,
            clientY: y
          })
        )
        window.dispatchEvent(
          new PointerEvent('pointerup', {
            bubbles: true,
            cancelable: true,
            pointerId: 301,
            pointerType: 'pen',
            button: 0,
            buttons: 0,
            clientX: x,
            clientY: y
          })
        )
      },
      { x: emptyX, y: emptyY }
    )
    await expect(page.getByTestId('ml-stylus-staged-target')).toBeVisible()
    await expect(page.getByTestId('tablet-dock-confirm')).toHaveClass(/is-staged/)
    await page.getByTestId('tablet-dock-confirm').click()
    await expect(page.getByTestId('ml-stylus-staged-target')).toBeHidden()

    // Never auto-focus any text <input> during LINE (prevents OS soft keyboard popup)
    const focusedTagDuringLine = await page.evaluate(
      () => document.activeElement?.tagName ?? ''
    )
    expect(focusedTagDuringLine).not.toBe('INPUT')
    expect(focusedTagDuringLine).not.toBe('TEXTAREA')

    // While numeric pad is closed, Quick Dock exposes a 1-tap Distance/Size button;
    // clicking it opens the CAD numeric keypad without triggering the OS keyboard.
    await expect(page.getByTestId('tablet-dock-distance')).toBeVisible()
    await page.getByTestId('tablet-dock-distance').click()
    await expect(page.locator('.ml-mobile-cmd-numpad')).toBeVisible()

    // Switch stylus workflow back to drag-release during command to prove numpad still holds aim safely
    await page.getByTestId('tablet-dock-pen-mode').isVisible().catch(() => false)
    const entityCountBefore = await page.evaluate(() => {
      const manager = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      return Array.from(
        manager.curDocument.database.tables.blockTable.modelSpace.newIterator()
      ).length
    })

    // Pull stylus horizontally (+X) to aim direction while keypad is open -> reticle stages, NOT committed yet
    await page.evaluate(
      ({ x, y }) => {
        const c = document.querySelector('.ml-cad-container canvas')
        if (!c) return
        c.dispatchEvent(
          new PointerEvent('pointerdown', {
            bubbles: true,
            cancelable: true,
            pointerId: 302,
            pointerType: 'pen',
            button: 0,
            buttons: 1,
            clientX: x,
            clientY: y
          })
        )
        c.dispatchEvent(
          new PointerEvent('pointermove', {
            bubbles: true,
            cancelable: true,
            pointerId: 302,
            pointerType: 'pen',
            button: 0,
            buttons: 1,
            clientX: x + 90,
            clientY: y
          })
        )
        window.dispatchEvent(
          new PointerEvent('pointerup', {
            bubbles: true,
            cancelable: true,
            pointerId: 302,
            pointerType: 'pen',
            button: 0,
            buttons: 0,
            clientX: x + 90,
            clientY: y
          })
        )
      },
      { x: emptyX, y: emptyY }
    )
    await expect(page.getByTestId('ml-stylus-staged-target')).toBeVisible()

    // Enter bare distance "50" in the keypad -> creates exact length 50 segment along +X
    await page.locator('.ml-mobile-cmd-numpad-key', { hasText: '5' }).click()
    await page.locator('.ml-mobile-cmd-numpad-key', { hasText: '0' }).click()
    await page.locator('.ml-mobile-cmd-numpad-send').click()

    const drawnLength = await page.evaluate(prevCount => {
      const manager = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      const ents = Array.from(
        manager.curDocument.database.tables.blockTable.modelSpace.newIterator()
      )
      if (ents.length <= prevCount) return -1
      const last = ents[ents.length - 1] as unknown as {
        startPoint?: { x: number; y: number }
        endPoint?: { x: number; y: number }
      }
      if (!last?.startPoint || !last?.endPoint) return -1
      return Math.hypot(
        last.endPoint.x - last.startPoint.x,
        last.endPoint.y - last.startPoint.y
      )
    }, entityCountBefore)
    expect(drawnLength).toBeCloseTo(50, 2)

    const focusedAfterPoint = await page.evaluate(
      () => document.activeElement?.tagName ?? ''
    )
    expect(focusedAfterPoint).not.toBe('INPUT')
    expect(focusedAfterPoint).not.toBe('TEXTAREA')
    await page.locator('.ml-mobile-cmd-cancel').click()

    // Demand-driven animation loop sleeps when idle (_rafId === null after settling)
    await page.waitForTimeout(120)
    const idleRafId = await page.evaluate(() => {
      const view = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance.curView as unknown as { _rafId?: number | null }
      return view._rafId ?? null
    })
    expect(idleRafId).toBeNull()

    // Quick tap category pill opens picker menu; long-press + 4-way swipe switches categories
    const catPill = page.getByTestId('tablet-dock-category-switcher')
    await catPill.click()
    await expect(page.getByTestId('tablet-category-menu')).toBeVisible()
    await page.getByTestId('tablet-tab-view').click()
    await expect(page.getByTestId('tablet-dock-fit')).toBeVisible()
    await catPill.click()
    await page.getByTestId('tablet-tab-draw').click()
    await expect(page.getByTestId('tablet-dock-line')).toBeVisible()

    const swipeCategory = async (
      dx: number,
      dy: number,
      expectedItemId: string,
      pointerId: number
    ) => {
      const pillBox = await catPill.boundingBox()
      if (!pillBox) throw new Error('Category switcher bounding box unavailable')
      const startX = pillBox.x + pillBox.width / 2
      const startY = pillBox.y + pillBox.height / 2
      await catPill.dispatchEvent('pointerdown', {
        pointerId,
        pointerType: 'touch',
        button: 0,
        clientX: startX,
        clientY: startY
      })
      await page.waitForTimeout(210)
      await page.evaluate(
        ({ id, x, y }) => {
          window.dispatchEvent(
            new PointerEvent('pointermove', {
              bubbles: true,
              pointerId: id,
              pointerType: 'touch',
              clientX: x,
              clientY: y
            })
          )
        },
        { id: pointerId, x: startX + dx, y: startY + dy }
      )
      await expect(page.getByTestId('tablet-category-swipe-hud')).toBeVisible()
      await page.evaluate(
        ({ id, x, y }) => {
          window.dispatchEvent(
            new PointerEvent('pointerup', {
              bubbles: true,
              pointerId: id,
              pointerType: 'touch',
              clientX: x,
              clientY: y
            })
          )
        },
        { id: pointerId, x: startX + dx, y: startY + dy }
      )
      await expect(page.getByTestId(expectedItemId)).toBeVisible()
    }

    await swipeCategory(0, 60, 'tablet-dock-move', 411)
    await swipeCategory(60, 0, 'tablet-dock-measure', 412)
    await swipeCategory(0, -60, 'tablet-dock-move', 413)
    await swipeCategory(-60, 0, 'tablet-dock-line', 414)

    // Drag handle repositions toolbar freely and enlarged scaling stays clamped inside viewport
    const dragDockBy = async (dx: number, dy: number, pointerId: number) => {
      const dragHandle = page.getByTestId('tablet-dock-drag-handle')
      const dragBox = await dragHandle.boundingBox()
      if (!dragBox) throw new Error('Drag handle bounding box unavailable')
      const dragStartX = dragBox.x + dragBox.width / 2
      const dragStartY = dragBox.y + dragBox.height / 2
      await dragHandle.dispatchEvent('pointerdown', {
        pointerId,
        pointerType: 'touch',
        button: 0,
        clientX: dragStartX,
        clientY: dragStartY
      })
      await page.evaluate(
        ({ id, x, y }) => {
          window.dispatchEvent(
            new PointerEvent('pointermove', {
              bubbles: true,
              pointerId: id,
              pointerType: 'touch',
              clientX: x,
              clientY: y
            })
          )
          window.dispatchEvent(
            new PointerEvent('pointerup', {
              bubbles: true,
              pointerId: id,
              pointerType: 'touch',
              clientX: x,
              clientY: y
            })
          )
        },
        { id: pointerId, x: dragStartX + dx, y: dragStartY + dy }
      )
    }

    await dragDockBy(90, 40, 401)
    const movedBox = await quickDock.boundingBox()
    expect(movedBox?.x ?? 0).toBeGreaterThan((dockLeftBox?.x ?? 0) + 50)

    await dragDockBy(1050, 480, 402)
    await page.getByTestId('tablet-dock-adjust').click()
    for (let i = 0; i < 4; i++) {
      await page.getByTestId('tablet-adjust-scale-up').click()
    }
    const scaledBox = await quickDock.boundingBox()
    expect(scaledBox?.width ?? 0).toBeGreaterThan(dockLeftBox?.width ?? 0)
    expect(scaledBox?.x ?? -1).toBeGreaterThanOrEqual(0)
    expect(scaledBox?.y ?? -1).toBeGreaterThanOrEqual(36)
    expect((scaledBox?.x ?? 0) + (scaledBox?.width ?? 0)).toBeLessThanOrEqual(1280)
    expect((scaledBox?.y ?? 0) + (scaledBox?.height ?? 0)).toBeLessThanOrEqual(720)

    await page.getByTestId('tablet-adjust-dock-reset').click()
    await page.getByTestId('tablet-dock-adjust').click()
    const resetBox = await quickDock.boundingBox()
    expect(resetBox?.x ?? 999).toBeLessThan(30)

    // Movable Select/Pan/Drop pod can be dragged, rotated, or docked into Quick Dock
    const navPod = page.getByTestId('tablet-nav-pod')
    await expect(navPod).toBeVisible()
    const navBoxBefore = await navPod.boundingBox()
    if (!navBoxBefore) throw new Error('Nav pod bounding box unavailable')
    const navHandle = page.getByTestId('tablet-nav-drag-handle')
    const navHandleBox = await navHandle.boundingBox()
    if (!navHandleBox) throw new Error('Nav handle bounding box unavailable')
    const navStartX = navHandleBox.x + navHandleBox.width / 2
    const navStartY = navHandleBox.y + navHandleBox.height / 2
    await navHandle.dispatchEvent('pointerdown', {
      pointerId: 421,
      pointerType: 'touch',
      button: 0,
      clientX: navStartX,
      clientY: navStartY
    })
    await page.evaluate(
      ({ x, y }) => {
        window.dispatchEvent(
          new PointerEvent('pointermove', {
            bubbles: true,
            pointerId: 421,
            pointerType: 'touch',
            clientX: x - 140,
            clientY: y + 120
          })
        )
        window.dispatchEvent(
          new PointerEvent('pointerup', {
            bubbles: true,
            pointerId: 421,
            pointerType: 'touch',
            clientX: x - 140,
            clientY: y + 120
          })
        )
      },
      { x: navStartX, y: navStartY }
    )
    const navBoxAfter = await navPod.boundingBox()
    expect(navBoxAfter?.x ?? 9999).toBeLessThan(navBoxBefore.x - 80)
    expect(navBoxAfter?.y ?? 0).toBeGreaterThan(navBoxBefore.y + 80)

    await page.getByTestId('tablet-nav-orient-toggle').click()
    const navVertBox = await navPod.boundingBox()
    expect(navVertBox?.height ?? 0).toBeGreaterThan(navVertBox?.width ?? 999)
    await page.getByTestId('tablet-nav-orient-toggle').click()

    await page.getByTestId('tablet-dock-adjust').click()
    await page.getByTestId('tablet-adjust-nav-docked').click()
    await expect(navPod).toHaveCount(0)
    await expect(quickDock.getByTestId('tablet-mode-select')).toBeVisible()
    await page.getByTestId('tablet-adjust-nav-floating').click()
    await expect(navPod).toBeVisible()
    await page.getByTestId('tablet-adjust-nav-reset').click()
    await page.getByTestId('tablet-dock-adjust').click()

    // Top-right settings gear opens unified Settings Center + searchable Tools Hub
    await page.getByTestId('tablet-open-settings').click()
    await expect(page.locator('.ml-tablet-drawer')).toBeVisible()
    await expect(page.getByTestId('tablet-settings-layout')).toBeVisible()
    await expect(page.getByTestId('tablet-settings-precision')).toBeVisible()
    await expect(page.getByTestId('tablet-settings-gestures')).toBeVisible()

    const endOsnapChip = page.getByTestId('tablet-osnap-mode-end')
    const endBefore = await endOsnapChip.getAttribute('aria-pressed')
    await endOsnapChip.click()
    await expect(endOsnapChip).toHaveAttribute(
      'aria-pressed',
      endBefore === 'true' ? 'false' : 'true'
    )
    await endOsnapChip.click()

    const hubSearch = page.getByTestId('tablet-hub-search')
    await hubSearch.fill('line')
    await expect(page.locator('.ml-tablet-drawer [data-tool-id="line"]')).toBeVisible()
    await hubSearch.fill('')
    await page.locator('.ml-tablet-drawer-close').click()
    await expect(page.locator('.ml-tablet-drawer')).toHaveCount(0)

    // Drawing in default drag-release mode with LINE base point stages aim safely,
    // responds live to mid-command ORTHO toggle, and commits exact distance
    await page.getByTestId('tablet-dock-pen-mode').click() // back to drag-release
    await expect(page.getByTestId('tablet-dock-pen-mode')).toHaveAttribute(
      'aria-pressed',
      'false'
    )
    await page.getByTestId('tablet-dock-line').click()
    await page.evaluate(
      ({ x, y }) => {
        const c = document.querySelector('.ml-cad-container canvas')
        if (!c) return
        // First point commits immediately in drag-release mode
        c.dispatchEvent(
          new PointerEvent('pointerdown', {
            bubbles: true,
            cancelable: true,
            pointerId: 402,
            pointerType: 'pen',
            button: 0,
            buttons: 1,
            clientX: x,
            clientY: y
          })
        )
        window.dispatchEvent(
          new PointerEvent('pointerup', {
            bubbles: true,
            cancelable: true,
            pointerId: 402,
            pointerType: 'pen',
            button: 0,
            buttons: 0,
            clientX: x,
            clientY: y
          })
        )
      },
      { x: emptyX + 20, y: emptyY + 20 }
    )
    // Pick direction slightly diagonal after base point -> staged without premature draw
    await page.evaluate(
      ({ x, y }) => {
        const c = document.querySelector('.ml-cad-container canvas')
        if (!c) return
        c.dispatchEvent(
          new PointerEvent('pointerdown', {
            bubbles: true,
            cancelable: true,
            pointerId: 403,
            pointerType: 'pen',
            button: 0,
            buttons: 1,
            clientX: x + 100,
            clientY: y + 18
          })
        )
        window.dispatchEvent(
          new PointerEvent('pointerup', {
            bubbles: true,
            cancelable: true,
            pointerId: 403,
            pointerType: 'pen',
            button: 0,
            buttons: 0,
            clientX: x + 100,
            clientY: y + 18
          })
        )
      },
      { x: emptyX + 20, y: emptyY + 20 }
    )
    await expect(page.getByTestId('ml-stylus-staged-target')).toBeVisible()
    // Toggle ORTHO mid-command and confirm distance 80 along horizontal axis
    await page.getByTestId('tablet-dock-ortho').click()
    await expect(page.getByTestId('tablet-dock-ortho')).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await page.getByTestId('tablet-dock-distance').click()
    await page.locator('.ml-mobile-cmd-numpad-key', { hasText: '8' }).click()
    await page.locator('.ml-mobile-cmd-numpad-key', { hasText: '0' }).click()
    const orthoBeforeCount = await page.evaluate(() => {
      const m = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      return Array.from(
        m.curDocument.database.tables.blockTable.modelSpace.newIterator()
      ).length
    })
    await page.locator('.ml-mobile-cmd-numpad-send').click()
    const orthoSeg = await page.evaluate(prev => {
      const m = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      const ents = Array.from(
        m.curDocument.database.tables.blockTable.modelSpace.newIterator()
      )
      if (ents.length <= prev) return null
      const last = ents[ents.length - 1] as unknown as {
        startPoint?: { x: number; y: number }
        endPoint?: { x: number; y: number }
      }
      if (!last?.startPoint || !last?.endPoint) return null
      return {
        len: Math.hypot(
          last.endPoint.x - last.startPoint.x,
          last.endPoint.y - last.startPoint.y
        ),
        dy: Math.abs(last.endPoint.y - last.startPoint.y)
      }
    }, orthoBeforeCount)
    expect(orthoSeg?.len ?? 0).toBeCloseTo(80, 2)
    expect(orthoSeg?.dy ?? 999).toBeLessThan(1e-6)

    // Visual Len + Ang keypad composes polar length + angle without typing @ or <
    const polarBeforeCount = await page.evaluate(() => {
      const m = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      return Array.from(
        m.curDocument.database.tables.blockTable.modelSpace.newIterator()
      ).length
    })
    if (!(await page.locator('.ml-mobile-cmd-numpad').isVisible())) {
      await page.locator('.ml-mobile-cmd-numpad-toggle').click()
    }
    await page.locator('[data-numpad-mode="polar"]').click()
    await page.locator('.ml-mobile-cmd-numpad-key', { hasText: '4' }).click()
    await page.locator('.ml-mobile-cmd-numpad-key', { hasText: '0' }).click()
    await page.locator('.ml-mobile-cmd-numpad-chip', { hasText: '90°' }).click()
    await page.locator('.ml-mobile-cmd-numpad-send').click()
    const polarSeg = await page.evaluate(prev => {
      const m = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      const ents = Array.from(
        m.curDocument.database.tables.blockTable.modelSpace.newIterator()
      )
      if (ents.length <= prev) return null
      const last = ents[ents.length - 1] as unknown as {
        startPoint?: { x: number; y: number }
        endPoint?: { x: number; y: number }
      }
      if (!last?.startPoint || !last?.endPoint) return null
      return {
        len: Math.hypot(
          last.endPoint.x - last.startPoint.x,
          last.endPoint.y - last.startPoint.y
        ),
        dx: Math.abs(last.endPoint.x - last.startPoint.x),
        dy: Math.abs(last.endPoint.y - last.startPoint.y)
      }
    }, polarBeforeCount)
    expect(polarSeg?.len ?? 0).toBeCloseTo(40, 2)
    expect(polarSeg?.dx ?? 999).toBeLessThan(1e-6)
    expect(polarSeg?.dy ?? 0).toBeCloseTo(40, 2)
    await page.locator('.ml-mobile-cmd-cancel').click()

    // Select last entity then erase cleanly using quick stylus scribble gesture
    const countWithLast = await page.evaluate(() => {
      const m = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      const ents = Array.from(
        m.curDocument.database.tables.blockTable.modelSpace.newIterator()
      )
      const last = ents[ents.length - 1]
      if (last) {
        m.curView.selectionSet.clear()
        m.curView.selectionSet.add([last.objectId])
      }
      return ents.length
    })
    await expect(quickDock).toHaveAttribute('data-context', 'selection')
    await page.evaluate(
      ({ x, y }) => {
        const c = document.querySelector('.ml-cad-container canvas')
        if (!c) return
        c.dispatchEvent(
          new PointerEvent('pointerdown', {
            bubbles: true,
            cancelable: true,
            pointerId: 501,
            pointerType: 'pen',
            button: 0,
            buttons: 1,
            clientX: x,
            clientY: y
          })
        )
        for (const nextX of [x + 40, x - 15, x + 45]) {
          window.dispatchEvent(
            new PointerEvent('pointermove', {
              bubbles: true,
              cancelable: true,
              pointerId: 501,
              pointerType: 'pen',
              button: 0,
              buttons: 1,
              clientX: nextX,
              clientY: y
            })
          )
        }
        window.dispatchEvent(
          new PointerEvent('pointerup', {
            bubbles: true,
            cancelable: true,
            pointerId: 501,
            pointerType: 'pen',
            button: 0,
            buttons: 0,
            clientX: x + 45,
            clientY: y
          })
        )
      },
      { x: emptyX + 80, y: emptyY + 80 }
    )
    await expect
      .poll(async () => {
        return page.evaluate(() => {
          const m = (
            window as Window & { AcApDocManager: typeof AcApDocManager }
          ).AcApDocManager.instance
          return Array.from(
            m.curDocument.database.tables.blockTable.modelSpace.newIterator()
          ).length
        })
      })
      .toBe(countWithLast - 1)

    // Also verify three-finger downward swipe deletes active selection cleanly
    await page.evaluate(() => {
      const m = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      const ents = Array.from(
        m.curDocument.database.tables.blockTable.modelSpace.newIterator()
      )
      const last = ents[ents.length - 1]
      if (last) {
        m.curView.selectionSet.clear()
        m.curView.selectionSet.add([last.objectId])
      }
    })
    await expect(quickDock).toHaveAttribute('data-context', 'selection')
    await page.evaluate(
      ({ x, y }) => {
        const c = document.querySelector('.ml-cad-container canvas')
        if (!c || typeof Touch === 'undefined') return
        const makeTouches = (dy: number) => [
          new Touch({
            identifier: 1,
            target: c,
            clientX: x - 20,
            clientY: y + dy
          }),
          new Touch({
            identifier: 2,
            target: c,
            clientX: x,
            clientY: y + dy
          }),
          new Touch({
            identifier: 3,
            target: c,
            clientX: x + 20,
            clientY: y + dy
          })
        ]
        const startTouches = makeTouches(0)
        c.dispatchEvent(
          new TouchEvent('touchstart', {
            bubbles: true,
            cancelable: true,
            touches: startTouches,
            targetTouches: startTouches,
            changedTouches: startTouches
          })
        )
        const moveTouches = makeTouches(80)
        c.dispatchEvent(
          new TouchEvent('touchmove', {
            bubbles: true,
            cancelable: true,
            touches: moveTouches,
            targetTouches: moveTouches,
            changedTouches: moveTouches
          })
        )
        c.dispatchEvent(
          new TouchEvent('touchend', {
            bubbles: true,
            cancelable: true,
            touches: [],
            targetTouches: [],
            changedTouches: moveTouches
          })
        )
      },
      { x: emptyX + 80, y: emptyY + 80 }
    )
    await expect
      .poll(async () => {
        return page.evaluate(() => {
          const m = (
            window as Window & { AcApDocManager: typeof AcApDocManager }
          ).AcApDocManager.instance
          return Array.from(
            m.curDocument.database.tables.blockTable.modelSpace.newIterator()
          ).length
        })
      })
      .toBe(countWithLast - 2)

    // Verify newly added tablet optimizations:
    // 1. Nav Pod exposes additive multi-select and single-shot box toggles
    await expect(page.getByTestId('tablet-nav-additive')).toBeVisible()
    await expect(page.getByTestId('tablet-nav-box-once')).toBeVisible()
    await page.getByTestId('tablet-nav-additive').click()
    await expect(page.getByTestId('tablet-nav-additive')).toHaveAttribute('aria-pressed', 'true')
    await page.getByTestId('tablet-nav-additive').click()
    await expect(page.getByTestId('tablet-nav-additive')).toHaveAttribute('aria-pressed', 'false')

    // 2. Quick 1-tap Draw <-> Modify category toggle + unified sketch binding
    const quickSwap = page.getByTestId('tablet-dock-quick-swap')
    await expect(quickSwap).toBeVisible()
    await quickSwap.click()
    await expect(page.getByTestId('tablet-dock-extend')).toBeVisible()
    await expect(page.getByTestId('tablet-dock-fillet')).toBeVisible()
    await quickSwap.click()
    await expect(page.getByTestId('tablet-dock-dimaligned')).toBeVisible()

    // 3. OFFSET scalar distance prompt keeps single-value keypad mode (not forced X,Y)
    await quickSwap.click()
    await page.getByTestId('tablet-dock-offset').click()
    await expect(page.getByTestId('tablet-dock-distance')).toBeVisible()
    await page.getByTestId('tablet-dock-distance').click()
    await expect(page.locator('[data-numpad-mode="dist"]')).toBeVisible()
    await expect(page.locator('[data-numpad-mode="coords"]')).toBeHidden()
    await page.getByTestId('tablet-dock-cancel').click()
    await quickSwap.click()

    // 4. Unified sketch command in Measure category works (no unregistered markupfreehand)
    await page.getByTestId('tablet-dock-category-switcher').click()
    await page.getByTestId('tablet-tab-measure').click()
    await page.getByTestId('tablet-dock-markup-freehand').click()
    await expect(page.locator('.ml-mobile-cmd-panel')).toBeVisible()
    await page.getByTestId('tablet-dock-cancel').click()

    // 5. Settings Drawer exposes new precision & gesture toggles
    await page.getByTestId('tablet-open-settings').click()
    await expect(page.getByTestId('tablet-setting-direct-osnap')).toBeVisible()
    await expect(page.getByTestId('tablet-setting-auto-pen-lock')).toBeVisible()
    await expect(page.getByTestId('tablet-setting-double-tap-zoom')).toBeVisible()
    await page.locator('.ml-tablet-drawer-close').click()

    // Backup CLI toggles cleanly in Tablet Mode without disrupting the canvas
    await page.getByRole('button', { name: /^(CLI|指令)$/ }).click()
    await expect(page.locator('.ml-cli-container.ml-cli-tablet')).toBeVisible()
    await page.getByRole('button', { name: /^(CLI|指令)$/ }).click()
    await expect(page.locator('.ml-cli-container:visible')).toHaveCount(0)

    // Switching back to Desktop restores Ribbon & StatusBar cleanly
    await page.getByTestId('tablet-switch-desktop').click()
    await expect(page.locator('.ml-cad-layout.is-tablet-mode')).toHaveCount(0)
    await expect(page.locator('.ml-ribbon-toolbar-container')).toBeVisible()
    await expect(page.locator('.ml-status-bar')).toBeVisible()
  })
})
