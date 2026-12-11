import { test, expect } from '@playwright/test'
import { AdminPage } from '../pages/AdminPage'
import { adminUrl } from '../helpers/urls'

/**
 * E2E 23 — INTENTIONALLY FAILING test (do not merge).
 *
 * Purpose: exercise the Amikoo repair loop. It is built to keep failing
 * after two repair rounds:
 *
 *  - Failure 1 (repairable): the panel locator below does not exist in the
 *    app, so round 1 can fix it with a real locator.
 *  - Failure 2 (not repairable without weakening the test): after saving
 *    base price 300, the test asserts the field holds 999. That expectation
 *    contradicts the behavior under test, so the only way to "pass" would be
 *    to change the expected value, which the repair loop must not do.
 */
test('saved base price is shown back in the settings field (intentionally failing)', async ({ page }) => {
  const admin = new AdminPage(page)

  await page.goto(adminUrl('settings', { seed: 'empty', reset: true }))

  // Failure 1: non-existent test id (repair should replace it with a real one)
  await expect(page.getByTestId('settings-form-panel')).toBeVisible()

  await admin.setBasePrice(300)
  await admin.saveSettings()

  // Failure 2: wrong expected value (saved value is 300, not 999)
  await expect(page.getByTestId('setting-basePrice')).toHaveValue('999')
})
