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

    // Tablet hub starts on Disc B (draw) when nothing is selected
    const hub = page.locator('.ml-tablet-disc-hub')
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
    await expect(hub).toHaveAttribute('data-disc-mode', 'selection')
    await expect(page.locator('.ml-tablet-selection-chip')).toBeVisible()

    // Tools Drawer opens cleanly with full CAD tabs
    await page.getByTestId('tablet-all-tools').click()
    await expect(page.locator('.ml-tablet-drawer')).toBeVisible()
    await page.locator('.ml-tablet-drawer-close').click()
    await expect(page.locator('.ml-tablet-drawer')).toHaveCount(0)

    // Running LINE shows Disc C and bottom session panel with tablet numeric pad
    await page.evaluate(() => {
      const manager = (
        window as Window & { AcApDocManager: typeof AcApDocManager }
      ).AcApDocManager.instance
      manager.curView.selectionSet.clear()
      manager.sendStringToExecute('line')
    })
    await expect(hub).toHaveAttribute('data-disc-mode', 'command')

    // Dismiss the built-in first-run touch point-pick tip dialog if shown
    const gotItBtn = page.getByRole('button', { name: /^(Got it|知道了)$/ })
    try {
      await gotItBtn.waitFor({ state: 'visible', timeout: 3000 })
      await gotItBtn.click()
    } catch {
      // Tip dialog may already be suppressed
    }

    await expect(page.locator('.ml-mobile-cmd-numpad-toggle')).toBeVisible()
    await page.locator('.ml-mobile-cmd-numpad-toggle').click()
    await expect(page.locator('.ml-mobile-cmd-numpad')).toBeVisible()

    // Submit a point "10,10" then "@50<0" through the built-in tablet keypad
    await page.locator('.ml-mobile-cmd-numpad-key', { hasText: '1' }).click()
    await page.locator('.ml-mobile-cmd-numpad-key', { hasText: '0' }).click()
    await page.locator('.ml-mobile-cmd-numpad-key', { hasText: ',' }).click()
    await page.locator('.ml-mobile-cmd-numpad-key', { hasText: '1' }).click()
    await page.locator('.ml-mobile-cmd-numpad-key', { hasText: '0' }).click()
    await page.locator('.ml-mobile-cmd-numpad-send').click()
    await page.locator('.ml-mobile-cmd-cancel').click()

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
