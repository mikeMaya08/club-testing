import { test, expect } from '@playwright/test'
import { AdminPage } from '../pages/AdminPage'
import { adminUrl } from '../helpers/urls'

/**
 * E2E 02 — Admin cancels a player's reservation (admin app)
 *
 * Scope note: the Admin and Player apps are deployed on different origins and
 * keep separate localStorage, so an admin action cannot be observed from the
 * Player app in a test. This test therefore verifies the admin side only.
 *
 * Journey:
 *  1. Admin opens Reservations (demo seed) and filters to booked reservations
 *     of player-1 (Lucía Fernández).
 *  2. Admin cancels one of them.
 *  3. The row's status updates to "canceled" (the label the UI renders).
 */
test('admin cancels a booked reservation and its status updates', async ({ page }) => {
  const admin = new AdminPage(page)

  // Step 1: open Reservations already logged in as admin-1 (?as=admin-1)
  await page.goto(adminUrl('reservations', { seed: 'demo', reset: true }))

  await page.getByTestId('filter-status').selectOption('booked')
  await page.getByTestId('filter-player').selectOption('player-1')

  const row = admin.firstRowWithStatus('booked')
  await expect(row).toBeVisible()
  const resId = await admin.resIdFromRow(row)

  // Step 2: cancel it
  await admin.cancelReservation(resId)

  // Step 3: the "booked" filter hides the row once cancelled; clear it first
  await page.getByTestId('filter-clear').click()
  await expect(page.getByTestId(`res-status-${resId}`)).toHaveText('canceled')
})
