import { test, expect } from '@playwright/test'
import { CoachPage } from '../pages/CoachPage'
import { coachUrl } from '../helpers/urls'

/**
 * E2E 21 — Coach creates a lesson filling the form manually (no template).
 *
 * 2026-11-16 is outside the seeded activity window, so the slot is free.
 * After saving, the coach lands on the lesson detail with no students.
 */
test('coach creates a lesson from scratch and lands on its detail', async ({ page }) => {
  const coach = new CoachPage(page)

  await page.goto(coachUrl('', { seed: 'demo', as: 'coach-1', reset: true }))
  await coach.goToCreateLesson()

  await coach.titleInput().fill('Volley Workshop')
  await coach.chooseCourt('Court 1')
  await coach.fillSchedule({ date: '2026-11-16', start: '10:00', end: '11:00' })
  await coach.capacityInput().fill('3')

  await expect(coach.slotFreeBanner()).toBeVisible()
  await page.getByRole('button', { name: 'Create lesson' }).click()

  await expect(page).toHaveURL(/\/lessons\/lesson-/)
  await expect(page.getByRole('heading', { name: 'Volley Workshop' })).toBeVisible()
  await expect(coach.enrolledCount()).toHaveText('Enrolled: 0 of 3')
})
