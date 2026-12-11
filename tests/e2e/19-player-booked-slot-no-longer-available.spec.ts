import { test, expect } from '@playwright/test'
import { PlayerPage } from '../pages/PlayerPage'
import { playerUrl } from '../helpers/urls'

/**
 * E2E 19 — After a player books a slot, the availability grid no longer
 * offers that same slot as "available".
 */
test('a booked slot is no longer available on the grid', async ({ page }) => {
  const player = new PlayerPage(page)

  await page.goto(playerUrl('', { seed: 'empty', as: 'player-1', reset: true }))
  await player.goToAvailability()

  const slotTestId = await player.clickFirstAvailableSlot()
  await player.confirmBooking()

  // The same slot must not be in the "available" state any more
  await expect(
    page.locator(`[data-testid="${slotTestId}"][data-state="available"]`),
  ).toHaveCount(0)
})
