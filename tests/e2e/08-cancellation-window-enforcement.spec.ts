import { test, expect } from '@playwright/test'
import { AdminPage } from '../pages/AdminPage'
import { PlayerPage } from '../pages/PlayerPage'
import { adminUrl, playerUrl, FIXED_NOW } from '../helpers/urls'

/**
 * E2E 08 — Player cannot cancel within the 4-hour window; admin can still cancel
 *
 * The demo seed's upcoming reservation dates move with the clock, so the seed
 * cannot be used to get a reservation inside the window. Instead the player
 * books the first available slot on an empty seed at the fixed clock
 * (FIXED_NOW = 2026-10-10T10:00), which is the soonest slot on the grid, and we
 * check that its Cancel button is disabled.
 *
 * Scope note: Player and Admin apps are on different origins with separate
 * localStorage, so the admin cannot act on the player's new reservation. The
 * admin check therefore uses a booked reservation from the admin's own demo
 * seed, at the same clock.
 *
 * Journey:
 *  1. Player books the first available slot and opens Upcoming reservations.
 *  2. That reservation's Cancel button is disabled (inside the 4-hour window).
 *  3. Admin opens Reservations, a booked reservation has an enabled Cancel
 *     button, and cancelling it sets its status to "canceled".
 */
test('player cancel is blocked inside the window; admin can still force-cancel', async ({ page }) => {
  // ── Step 1: Player books the soonest available slot ───────────────────────
  const player = new PlayerPage(page)
  await page.goto(playerUrl('', { seed: 'empty', as: 'player-1', reset: true, now: FIXED_NOW }))
  await player.goToAvailability()
  await player.clickFirstAvailableSlot()
  await player.confirmBooking()

  await player.goToReservations()
  await player.selectTab('upcoming')

  const firstRow = player.reservationRows('upcoming').first()
  await expect(firstRow).toBeVisible()
  const resTestId = await firstRow.getAttribute('data-testid') // e.g. "reservation-res-1"
  const playerResId = resTestId!.replace('reservation-', '')

  // ── Step 2: Cancel is disabled inside the 4-hour window ───────────────────
  // The button element itself must be disabled (native or aria-disabled)
  await expect(
    page.locator(`[data-testid="cancel-btn-${playerResId}"]:is([disabled], [aria-disabled="true"])`),
  ).toBeVisible()

  // ── Step 3: Admin can still cancel a booked reservation ───────────────────
  const admin = new AdminPage(page)
  await page.goto(adminUrl('reservations', { seed: 'demo', reset: true, now: FIXED_NOW }))
  await admin.filterByStatus('booked')

  const adminRow = admin.firstRowWithStatus('booked')
  await expect(adminRow).toBeVisible()
  const adminResId = await admin.resIdFromRow(adminRow)

  await expect(page.getByTestId(`res-cancel-${adminResId}`)).toBeEnabled()
  await admin.cancelReservation(adminResId)

  // The "booked" filter hides the row once cancelled; clear it before reading the status
  await page.getByTestId('filter-clear').click()
  await expect(page.getByTestId(`res-status-${adminResId}`)).toHaveText('canceled')
})
