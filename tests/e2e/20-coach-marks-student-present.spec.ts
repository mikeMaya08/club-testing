import { test, expect } from '@playwright/test'
import { CoachPage } from '../pages/CoachPage'
import { coachUrl } from '../helpers/urls'

/**
 * E2E 20 — Coach marks an enrolled student as "Present".
 *
 * Demo seed: lesson-1 "Beginner Drills" has player-1 (Lucía Fernández)
 * enrolled. Complements E2E 09, which covers the "No-show" path.
 */
test('coach marks an enrolled student as present', async ({ page }) => {
  const coach = new CoachPage(page)

  await page.goto(coachUrl('', { seed: 'demo', as: 'coach-1', reset: true }))
  await page.getByText('Beginner Drills').first().click()
  await expect(page.getByRole('heading', { name: 'Beginner Drills' })).toBeVisible()

  // markAttendance waits until the "Present" pill is aria-pressed="true"
  await coach.markAttendance('Lucía Fernández', 'present')

  // The opposite state must not be active at the same time
  const noShowBtn = coach.studentRow('Lucía Fernández').getByRole('button', { name: 'No-show' })
  await expect(noShowBtn).not.toHaveAttribute('aria-pressed', 'true')
})
