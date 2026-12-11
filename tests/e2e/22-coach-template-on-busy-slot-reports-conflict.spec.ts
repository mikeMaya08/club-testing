import { test, expect } from '@playwright/test'
import { CoachPage } from '../pages/CoachPage'
import { coachUrl } from '../helpers/urls'

/**
 * E2E 22 — Applying a template onto an already-occupied slot reports the
 * conflict live.
 *
 * Demo seed: template "Beginner evening" is 17:00–18:00. On 2026-10-11,
 * Court 1 already hosts "Beginner Drills" 17:00–18:00 (see E2E 12).
 */
test('template applied on an occupied slot shows the overlap conflict', async ({ page }) => {
  const coach = new CoachPage(page)

  await page.goto(coachUrl('', { seed: 'demo', as: 'coach-1', reset: true }))
  await coach.goToCreateLesson()

  await coach.chooseTemplate('Beginner evening')
  await expect(coach.startInput()).toHaveValue('17:00')
  await expect(coach.endInput()).toHaveValue('18:00')

  // Pick the court and the date that already have a lesson at that time
  await coach.chooseCourt('Court 1')
  await coach.dateInput().fill('2026-10-11')

  await expect(coach.conflictAlert()).toContainText(
    'Another lesson ("Beginner Drills") runs 17:00–18:00.',
  )
  await expect(coach.slotFreeBanner()).toBeHidden()
})
