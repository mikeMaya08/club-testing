import { test, expect } from '@playwright/test'
import { CoachPage } from '../pages/CoachPage'
import { coachUrl } from '../helpers/urls'

/**
 * E2E 04 — Coach creates a lesson (coach app)
 *
 * Scope note: the Coach and Player apps are deployed on different origins and
 * keep separate localStorage, so a lesson created by the coach cannot be seen
 * from the Player availability grid in a test. This test verifies the coach
 * side only.
 *
 * Journey:
 *  1. Coach (coach-1 / Carlos Coach) opens the Create lesson form via the nav.
 *  2. Creates a lesson on Court 2 for the day after the fixed "now"
 *     (2026-10-11) at 14:00–15:00. The form shows "This slot is free".
 *  3. The app redirects to the lesson detail page showing the new lesson.
 */
test('coach creates a lesson and sees its detail page', async ({ page }) => {
  const coach = new CoachPage(page)

  // Step 1: load the coach app (already logged in via ?as=coach-1), use the nav link
  await page.goto(coachUrl('', { seed: 'empty', as: 'coach-1', reset: true }))
  await coach.goToCreateLesson()

  // Step 2: create the lesson (waits for the "slot is free" banner and the redirect)
  await coach.createLesson({
    title: 'Test Serve Clinic',
    courtName: 'Court 2',
    date: '2026-10-11', // one day after FIXED_NOW
    start: '14:00',
    end: '15:00',
    capacity: 4,
  })

  // Step 3: lesson detail page shows the new lesson with no students yet
  await expect(page.getByRole('heading', { name: 'Test Serve Clinic' })).toBeVisible()
  await expect(page.getByText('Enrolled: 0 of 4')).toBeVisible()
})
