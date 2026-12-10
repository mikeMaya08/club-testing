import { test, expect } from '@playwright/test'
import { AdminPage } from '../pages/AdminPage'
import { PlayerPage } from '../pages/PlayerPage'
import { adminUrl, playerUrl } from '../helpers/urls'

/**
 * E2E 08 — Player cannot cancel within the 4-hour window; admin can force-cancel
 *
 * The demo seed's only upcoming reservation for player-1 starts on 2026-10-13
 * at 21:00. We pin the clock to 2026-10-13T18:00 so it is 3 h away, inside the
 * 4-hour cancellation window.
 *
 * Scope note: Player and Admin apps are on different origins with separate
 * localStorage, so the player's view after an admin cancellation is not
 * checked. Each app is verified on its own origin using the same seed and clock.
 *
 * Journey:
 *  1. Player opens Upcoming and the Cancel button of that reservation is disabled.
 *  2. Admin opens Reservations (same seed and clock) and the Cancel button for
 *     the same reservation is enabled.
 *  3. Admin force-cancels it and its status becomes "canceled".
 */
const NOW_IN_WINDOW = '2026-10-13T18:00:00'

test('player cancel is blocked inside the window; admin can still force-cancel', async ({ page }) => {
  // ── Step 1: Player sees a disabled Cancel button ──────────────────────────
  const player = new PlayerPage(page)
  await page.goto(playerUrl('reservations', { seed: 'demo', as: 'player-1', reset: true, now: NOW_IN_WINDOW }))
  await player.selectTab('upcoming')

  // The button element itself must be disabled (native or aria-disabled)
  const disabledCancelBtn = page
    .locator('[data-testid^="cancel-btn-"]:is([disabled], [aria-disabled="true"])')
    .first()
  await expect(disabledCancelBtn).toBeVisible()

  const btnTestId = await disabledCancelBtn.getAttribute('data-testid')
  const resId = btnTestId!.replace('cancel-btn-', '')

  // ── Steps 2 & 3: Admin force-cancels the same reservation ─────────────────
  const admin = new AdminPage(page)
  await page.goto(adminUrl('reservations', { seed: 'demo', reset: true, now: NOW_IN_WINDOW }))
  await admin.filterByStatus('booked')

  await expect(page.getByTestId(`res-cancel-${resId}`)).toBeEnabled()
  await admin.cancelReservation(resId)
  await expect(page.getByTestId(`res-status-${resId}`)).toHaveText('canceled')
})
