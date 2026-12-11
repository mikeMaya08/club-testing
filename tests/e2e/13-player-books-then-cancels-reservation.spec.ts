import { test, expect } from '@playwright/test'
import { PlayerPage } from '../pages/PlayerPage'
import { PlayerBookingPage } from '../pages/PlayerBookingPage'
import { playerUrl, FIXED_NOW } from '../helpers/urls'

/**
 * E2E 13 — Player books a court and then cancels it
 *
 * The slot is booked on the NEXT day relative to the fixed clock
 * (FIXED_NOW = 2026-10-10T10:00) so it is well outside the cancellation
 * window (cancelHoursLimit); otherwise the Cancel button is disabled
 * (see E2E 08, which covers that rule).
 *
 * Journey:
 *  1. Player opens the Book page on an empty seed, moves to the next day,
 *     and books the first free slot through the 3-step modal.
 *  2. The reservation shows up in Upcoming as "booked" with the court,
 *     time and price from the booking summary, and its Cancel button is enabled.
 *  3. Player cancels it through the confirmation dialog.
 *  4. The reservation leaves Upcoming and appears in History as "cancelled".
 *  5. Back on the grid, the same slot is free (available) again.
 */
test('player books a court and cancels it, releasing the slot', async ({ page }) => {
  const player = new PlayerPage(page)
  const booking = new PlayerBookingPage(page)

  // ── Step 1: Book the first free slot on the next day ──────────────────────
  // Empty seed + fixed clock keep the test deterministic.
  await page.goto(playerUrl('', { seed: 'empty', as: 'player-1', reset: true, now: FIXED_NOW }))
  await player.goToAvailability()
  await booking.goToNextDay()

  const slotTestId = await booking.openFirstAvailableSlot()
  const booked = await booking.completeBooking(slotTestId)

  // ── Step 2: Reservation is listed as booked and is cancellable ────────────
  await player.goToReservations()
  await player.selectTab('upcoming')

  const resId = await booking.firstReservationId('upcoming')
  await expect(booking.reservationStatus(resId)).toHaveText('booked')
  await expect(booking.reservationCourt(resId)).toHaveText(booked.courtName)
  await expect(booking.reservationWhen(resId)).toContainText(booked.start)
  await expect(booking.reservationPrice(resId)).toContainText(booked.total)
  await expect(booking.cancelButton(resId)).toBeEnabled()

  // ── Step 3: Cancel through the confirmation dialog ────────────────────────
  await player.cancelReservation(resId)

  // ── Step 4: Gone from Upcoming, present in History as cancelled ───────────
  await expect(booking.reservationRow(resId)).toHaveCount(0)
  await expect(page.getByTestId('upcoming-empty')).toBeVisible()

  await player.selectTab('history')
  await expect(booking.reservationRow(resId)).toBeVisible()
  await expect(booking.reservationStatus(resId)).toHaveText('cancelled')

  // ── Step 5: The slot is released and bookable again ───────────────────────
  await player.goToAvailability()
  await booking.goToNextDay()
  await expect(booking.slot(booked.slotTestId)).toHaveAttribute('data-state', 'available')
})
