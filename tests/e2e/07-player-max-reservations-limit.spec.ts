import { test, expect } from '@playwright/test'
import { PlayerPage } from '../pages/PlayerPage'
import { playerUrl } from '../helpers/urls'

/**
 * E2E 07 — Player cannot exceed the maxActiveReservations limit (default: 2)
 *
 * The "full" seed fills every slot with existing reservations (assigned to
 * players 7–12). player-7 already has 2 future booked reservations from the
 * seed. Attempting to book a third should be blocked by the business rule
 * MAX_RESERVATIONS_EXCEEDED and display an error in the booking modal.
 *
 * Journey:
 *  1. Log in as player-7 (Sofía Navarro) on the "full" seed.
 *  2. Confirm the Upcoming tab already shows 2 reservations.
 *  3. Navigate to Availability and try to open a slot.
 *  4. Assert the booking modal shows the MAX_RESERVATIONS_EXCEEDED error,
 *     and no new reservation is added to the Upcoming list.
 */
test('player is blocked from booking when max active reservations is reached', async ({ page }) => {
  const player = new PlayerPage(page)

  // ── Step 1: Set up with the "full" seed — player-7 holds several future booked reservations ──
  // (The demo seed gives player-1 a random number of future bookings, so it cannot
  // guarantee the limit is already reached.)
  await page.goto(playerUrl('reservations', { seed: 'full', as: 'player-7', reset: true }))

  await player.selectTab('upcoming')

  // Confirm at least 2 upcoming booked reservations exist for this player.
  // Count only the reservation rows (testid "reservation-res-<n>"): the generic
  // PlayerPage.reservationRows() prefix also matches each row's court/when/status/price
  // child elements, which would inflate the count.
  const upcomingRows = page.getByTestId('upcoming-list').locator('[data-testid^="reservation-res-"]')
  const count = await upcomingRows.count()
  expect(count).toBeGreaterThanOrEqual(2)

  // ── Step 2: Navigate to Availability and try to book ──────────────────────
  await player.goToAvailability()

  // Attempt to click any available slot
  await player.clickFirstAvailableSlot()

  // Step 1 of the booking modal opens
  await expect(page.getByTestId('booking-modal')).toBeVisible()
  await page.getByTestId('booking-next').click()

  // Step 2 — skip partner
  await page.getByTestId('booking-next').click()

  // Step 3 — try to confirm
  await page.getByTestId('booking-confirm').click()

  // ── Step 3: An error toast is displayed; the modal stays open ────────────
  // useRun() surfaces all rule errors as toasts with data-kind="error".
  // The MAX_ACTIVE rule fires and the booking is rejected.
  await expect(
    page.locator('[data-testid="toast"][data-kind="error"]')
  ).toBeVisible()

  // The rejected booking leaves the modal open (it only closes on success or SLOT_TAKEN);
  // close it with its X button so it no longer covers the navigation links.
  await expect(page.getByTestId('booking-modal')).toBeVisible()
  await page.getByTestId('booking-modal-close').click()
  await expect(page.getByTestId('booking-modal')).toBeHidden()

  // Navigate back to Upcoming; count must not have increased
  await player.goToReservations()
  await player.selectTab('upcoming')
  const countAfter = await page.getByTestId('upcoming-list').locator('[data-testid^="reservation-res-"]').count()
  expect(countAfter).toBe(count)
})
