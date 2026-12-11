import { test, expect } from '@playwright/test'
import { AdminPage } from '../pages/AdminPage'
import { adminUrl } from '../helpers/urls'

/**
 * E2E 14 — Admin filters the Reservations table by status.
 *
 * With the "booked" filter applied, no row of another status may remain.
 */
test('status filter shows only booked reservations', async ({ page }) => {
  const admin = new AdminPage(page)

  await page.goto(adminUrl('reservations', { seed: 'demo', reset: true }))
  await expect(page.getByTestId('reservations-page')).toBeVisible()

  await admin.filterByStatus('booked')

  // At least one booked row is listed...
  await expect(admin.firstRowWithStatus('booked')).toBeVisible()

  // ...and nothing else is
  await expect(
    page.locator('[data-testid^="res-row-"]:not([data-status="booked"])'),
  ).toHaveCount(0)
})
