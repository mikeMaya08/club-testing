import { test, expect } from '@playwright/test'
import { CoachPage } from '../pages/CoachPage'
import { coachUrl } from '../helpers/urls'

/**
 * E2E 13 — Coach types free text into the Create lesson "Title" input
 *
 * Uses the empty seed so the state is deterministic and isolated.
 */
test.describe('coach create-lesson title input', () => {
  test('coach can type free text into the title input', async ({ page }) => {
    const coach = new CoachPage(page)
    // Random suffix so the text is unique per run (generated in the test, not an env var)
    const text = `Clinic de saque ${Math.floor(Math.random() * 10_000)}`

    await page.goto(coachUrl('', { seed: 'empty', as: 'coach-1', reset: true }))
    await coach.goToCreateLesson()

    // The input starts empty, then reflects what the coach types
    await expect(coach.titleInput()).toHaveValue('')
    await coach.titleInput().fill(text)
    await expect(coach.titleInput()).toHaveValue(text)
  })
})
