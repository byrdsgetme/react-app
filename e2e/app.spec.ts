import { expect, test } from '@playwright/test'

test('renders the learning scaffold', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('button', { name: 'My Button' })).toBeVisible()
})
