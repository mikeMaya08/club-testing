import { test, expect } from '@playwright/test'
import { AdminPage } from '../pages/AdminPage'
import { adminUrl } from '../helpers/urls'

/**
 * E2E 17 — The admin reaches Reservations, Users, Settings and Calendar
 * by clicking the navigation links, and each lands on its own route.
 */
test('admin reaches every main section through the navigation', async ({ page }) => {
  const admin = new AdminPage(page)

  await page.goto(adminUrl('', { seed: 'demo', reset: true }))

  await admin.goToReservations()
  await expect(page).toHaveURL(/\/admin\/reservations/)

  await admin.goToUsers()
  await expect(page).toHaveURL(/\/admin\/users/)

  await admin.goToSettings()
  await expect(page).toHaveURL(/\/admin\/settings/)

  await admin.goToCalendar()
  await expect(page).toHaveURL(/\/admin\/calendar/)
})
