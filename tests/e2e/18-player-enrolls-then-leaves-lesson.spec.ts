import { test, expect } from '@playwright/test'
import { PlayerPage } from '../pages/PlayerPage'
import { playerUrl } from '../helpers/urls'

/**
 * E2E 18 — Player enrols in a lesson and then leaves it.
 *
 * Demo seed: lesson-1 "Beginner Drills" (capacity 4, 2 enrolled) — player-5
 * is not enrolled, so they can join. The seats-left label must change when
 * enrolling and return to its original text after leaving.
 */
test('player can enrol in a lesson and leave it again', async ({ page }) => {
  const player = new PlayerPage(page)

  await page.goto(playerUrl('', { seed: 'demo', as: 'player-5', reset: true }))
  await player.goToLessons()

  const seats = player.lessonSeatsLeft('lesson-1')
  await expect(seats).toBeVisible()
  const seatsBefore = (await seats.textContent())?.trim()

  // Enrol → the button becomes "Leave" and the seats label changes
  await player.enrollInLesson('lesson-1')
  await expect(seats).not.toHaveText(seatsBefore!)

  // Leave → enrol is offered again and the seats label is restored
  await page.getByTestId('lesson-leave-lesson-1').click()
  await expect(page.getByTestId('lesson-enroll-lesson-1')).toBeVisible()
  await expect(seats).toHaveText(seatsBefore!)
})
