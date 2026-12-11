import { test, expect } from '@playwright/test'
import { AdminPage } from '../pages/AdminPage'
import { adminUrl } from '../helpers/urls'

/**
 * E2E 13 — Admin deactivates a user and then reactivates them.
 *
 * Complements E2E 03 (deactivation only): the user row must go back to the
 * active state after the second confirmation.
 */
test('admin can reactivate a previously deactivated user', async ({ page }) => {
  const admin = new AdminPage(page)

  await page.goto(adminUrl('users', { seed: 'demo', reset: true }))
  await expect(page.getByTestId('users-page')).toBeVisible()

  // Deactivate player-1
  await admin.setUserActive('player-1', false)
  await expect(page.getByTestId('user-status-player-1')).toHaveText('Inactive')
  await expect(page.getByTestId('user-row-player-1')).toHaveAttribute('data-active', 'false')

  // Reactivate player-1 (same checkbox + confirm dialog)
  await admin.setUserActive('player-1', true)
  await expect(page.getByTestId('user-row-player-1')).toHaveAttribute('data-active', 'true')
  await expect(page.getByTestId('user-status-player-1')).not.toHaveText('Inactive')
})
