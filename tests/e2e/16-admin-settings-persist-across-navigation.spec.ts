import { test, expect } from '@playwright/test'
import { AdminPage } from '../pages/AdminPage'
import { adminUrl } from '../helpers/urls'

/**
 * E2E 16 — A saved base price is still there after the admin leaves the
 * Settings page and comes back through the navigation menu.
 */
test('saved base price persists after navigating away and back', async ({ page }) => {
  const admin = new AdminPage(page)
  const NEW_PRICE = 300

  await page.goto(adminUrl('settings', { seed: 'empty', reset: true }))
  await admin.setBasePrice(NEW_PRICE)
  await admin.saveSettings()

  // Leave Settings and return using the nav links (no reload, no reset)
  await admin.goToReservations()
  await admin.goToSettings()

  await expect(page.getByTestId('setting-basePrice')).toHaveValue(String(NEW_PRICE))
})
