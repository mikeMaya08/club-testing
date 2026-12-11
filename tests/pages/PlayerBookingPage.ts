import { type Page, type Locator, expect } from '@playwright/test'

export interface BookedSlot {
  /** data-testid of the grid cell that was clicked, e.g. "slot-court-1-08:00" */
  slotTestId: string
  /** Court name as shown on the booking summary (step 3) */
  courtName: string
  /** Start time of the slot, e.g. "08:00" */
  start: string
  /** Total price text shown on the booking summary, e.g. "20 EUR" */
  total: string
}

/**
 * Page object for the extra Player-app interactions needed by the
 * "book a court, then cancel it" journey. It complements PlayerPage
 * (navigation, cancelReservation, ...) without modifying it.
 */
export class PlayerBookingPage {
  readonly page: Page

  constructor(page: Page) {
    this.page = page
  }

  // ─── Availability grid ─────────────────────────────────────────────────────

  /** Move the availability grid to the next day (outside the cancellation window). */
  async goToNextDay() {
    const before = await this.page.getByTestId('date-input').inputValue()
    await this.page.getByTestId('date-next').click()
    await expect(this.page.getByTestId('date-input')).not.toHaveValue(before)
  }

  slot(slotTestId: string): Locator {
    return this.page.getByTestId(slotTestId)
  }

  /**
   * Open the booking modal on the first free slot of the displayed day.
   * Returns the clicked cell's data-testid.
   */
  async openFirstAvailableSlot(): Promise<string> {
    const slot = this.page.locator('[data-testid^="slot-"][data-state="available"]').first()
    await expect(slot).toBeVisible()
    const testId = await slot.getAttribute('data-testid')
    await slot.click()
    await expect(this.page.getByTestId('booking-modal')).toBeVisible()
    return testId!
  }

  // ─── Booking modal ─────────────────────────────────────────────────────────

  /**
   * Walk the 3-step modal (no partner, single session) and confirm.
   * Captures the summary details so the spec can assert on them later.
   */
  async completeBooking(slotTestId: string): Promise<BookedSlot> {
    const modal = this.page.getByTestId('booking-modal')

    // Step 1 — court / date / time
    await expect(this.page.getByTestId('booking-step')).toHaveAttribute('data-step', '1')
    const timeText = (await this.page.getByTestId('booking-time').textContent()) ?? ''
    const start = timeText.split('–')[0].trim()
    await this.page.getByTestId('booking-next').click()

    // Step 2 — optional partner: skip
    await expect(this.page.getByTestId('booking-step')).toHaveAttribute('data-step', '2')
    await this.page.getByTestId('booking-next').click()

    // Step 3 — summary and confirm
    await expect(this.page.getByTestId('booking-step')).toHaveAttribute('data-step', '3')
    const courtName = ((await this.page.getByTestId('summary-court').textContent()) ?? '').trim()
    const total = ((await this.page.getByTestId('summary-total').textContent()) ?? '').trim()
    await this.page.getByTestId('booking-confirm').click()

    await expect(modal).not.toBeVisible()
    return { slotTestId, courtName, start, total }
  }

  // ─── Reservations list ─────────────────────────────────────────────────────

  reservationRow(resId: string): Locator {
    return this.page.getByTestId(`reservation-${resId}`)
  }

  /** Id of the first reservation in the given tab (e.g. "res-1"). */
  async firstReservationId(tab: 'upcoming' | 'history'): Promise<string> {
    const row = this.page.getByTestId(`${tab}-list`).locator('[data-testid^="reservation-res"]').first()
    await expect(row).toBeVisible()
    const testId = await row.getAttribute('data-testid')
    return testId!.replace('reservation-', '')
  }

  cancelButton(resId: string): Locator {
    return this.page.getByTestId(`cancel-btn-${resId}`)
  }

  reservationStatus(resId: string): Locator {
    return this.page.getByTestId(`reservation-status-${resId}`)
  }

  reservationCourt(resId: string): Locator {
    return this.page.getByTestId(`reservation-court-${resId}`)
  }

  reservationWhen(resId: string): Locator {
    return this.page.getByTestId(`reservation-when-${resId}`)
  }

  reservationPrice(resId: string): Locator {
    return this.page.getByTestId(`reservation-price-${resId}`)
  }
}
