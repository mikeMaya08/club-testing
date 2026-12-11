import { test, expect } from '@playwright/test'
import { AdminPage } from '../pages/AdminPage'
import { adminUrl } from '../helpers/urls'

/**
 * E2E 15 — Clearing the Reservations filters restores the full list.
 */
test('clearing filters restores the unfiltered reservations list', async ({ page }) => {
  const admin = new AdminPage(page)
  const rows = page.locator('[data-testid^="res-row-"]')

  await page.goto(adminUrl('reservations', { seed: 'demo', reset: true }))
  await expect(rows.first()).toBeVisible()
  const totalBefore = await rows.count()

  // Narrow the list by status and player
  await admin.filterByStatus('booked')
  await page.getByTestId('filter-player').selectOption('player-1')
  await expect(admin.firstRowWithStatus('booked')).toBeVisible()
  expect(await rows.count()).toBeLessThanOrEqual(totalBefore)

  // Clear → the original list comes back
  await page.getByTestId('filter-clear').click()
  await expect(rows).toHaveCount(totalBefore)
})
