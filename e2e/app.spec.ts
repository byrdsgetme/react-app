import { expect, test, type Page } from '@playwright/test'

async function resetApp(page: Page) {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await expect(page.getByText('Your list is wide open')).toBeVisible()
}

async function createItem(
  page: Page,
  options: {
    title: string
    type?: 'task' | 'fun'
    description?: string
    steps?: string[]
  },
) {
  await page.getByRole('button', { name: 'Add something' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add something new' })
  await dialog.getByLabel(/Title/).fill(options.title)

  if (options.description) {
    await dialog.getByLabel(/Description/).fill(options.description)
  }

  if (options.type === 'fun') {
    await dialog.getByLabel('Type').selectOption('fun')
  }

  for (const [index, step] of (options.steps ?? []).entries()) {
    await dialog.getByRole('button', { name: /Add step/ }).click()
    await dialog
      .getByRole('textbox', { name: `Step ${index + 1}`, exact: true })
      .fill(step)
  }

  await dialog.getByRole('button', { name: 'Create item' }).click()
  await expect(page.getByRole('heading', { name: options.title })).toBeVisible()
}

function itemCard(page: Page, title: string) {
  return page.getByRole('article').filter({ hasText: title })
}

test.beforeEach(async ({ page }) => {
  await resetApp(page)
})

test('complete task lifecycle survives a reload', async ({ page }) => {
  await createItem(page, {
    title: 'Ship a tiny React project',
    description: 'Learn by finishing something small.',
    steps: ['Sketch the idea', 'Build the UI', 'Test the flow'],
  })

  let card = itemCard(page, 'Ship a tiny React project')
  await card.getByLabel('Sketch the idea').check()
  await expect(card.getByText('In progress')).toBeVisible()
  await expect(
    card.getByRole('progressbar', { name: 'Ship a tiny React project progress' }),
  ).toHaveAttribute('aria-valuenow', '33')

  await card.getByRole('button', { name: 'Edit Ship a tiny React project' }).click()
  const dialog = page.getByRole('dialog', { name: 'Edit item' })
  await dialog.getByLabel(/Title/).fill('Celebrate a tiny React project')
  await dialog.getByLabel('Type').selectOption('fun')
  await dialog.getByRole('button', { name: 'Save changes' }).click()

  await page.reload()
  card = itemCard(page, 'Celebrate a tiny React project')
  await expect(card).toBeVisible()
  await expect(card.getByText('Fun')).toBeVisible()
  await expect(card.getByLabel('Sketch the idea')).toBeChecked()

  await card.getByLabel('Build the UI').check()
  await card.getByLabel('Test the flow').check()
  await expect(card.getByText('Completed')).toBeVisible()
  await expect(
    card.getByRole('progressbar', {
      name: 'Celebrate a tiny React project progress',
    }),
  ).toHaveAttribute('aria-valuenow', '100')
})

test('checklist-free fun item can be completed and reopened', async ({ page }) => {
  await createItem(page, { title: 'Watch a comedy', type: 'fun' })

  let card = itemCard(page, 'Watch a comedy')
  await card.getByRole('button', { name: 'Mark complete' }).click()
  await expect(card.getByText('Completed')).toBeVisible()

  await page.reload()
  card = itemCard(page, 'Watch a comedy')
  await expect(card.getByRole('button', { name: 'Reopen item' })).toBeVisible()
  await expect(card.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')

  await card.getByRole('button', { name: 'Reopen item' }).click()
  await expect(card.getByText('Todo')).toBeVisible()
  await expect(card.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
})

test('type and status filters combine and clear correctly', async ({ page }) => {
  await createItem(page, { title: 'Write TypeScript notes' })
  await createItem(page, { title: 'Go stargazing', type: 'fun' })
  await createItem(page, { title: 'Bake cookies', type: 'fun' })
  await itemCard(page, 'Bake cookies').getByRole('button', { name: 'Mark complete' }).click()

  await page.getByRole('combobox', { name: 'Type' }).selectOption('fun')
  await page.getByRole('combobox', { name: 'Status' }).selectOption('completed')

  await expect(itemCard(page, 'Bake cookies')).toBeVisible()
  await expect(itemCard(page, 'Go stargazing')).toHaveCount(0)
  await expect(itemCard(page, 'Write TypeScript notes')).toHaveCount(0)
  await expect(page.getByText('1 item')).toBeVisible()

  await page.getByRole('combobox', { name: 'Status' }).selectOption('todo')
  await expect(itemCard(page, 'Go stargazing')).toBeVisible()
  await expect(itemCard(page, 'Bake cookies')).toHaveCount(0)

  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByRole('article')).toHaveCount(3)
})

test('validation and cancellation never make unintended changes', async ({ page }) => {
  await page.getByRole('button', { name: 'Add something' }).click()
  let dialog = page.getByRole('dialog', { name: 'Add something new' })
  await dialog.getByLabel(/Title/).fill('   ')
  await dialog.getByRole('button', { name: 'Create item' }).click()
  await expect(dialog.getByRole('alert')).toContainText('Give this item a short title')
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByText('Your list is wide open')).toBeVisible()

  await createItem(page, { title: 'Keep this idea' })
  let card = itemCard(page, 'Keep this idea')
  await card.getByRole('button', { name: 'Edit Keep this idea' }).click()
  dialog = page.getByRole('dialog', { name: 'Edit item' })
  await dialog.getByLabel(/Title/).fill('Do not save')
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(itemCard(page, 'Keep this idea')).toBeVisible()
  await expect(itemCard(page, 'Do not save')).toHaveCount(0)

  card = itemCard(page, 'Keep this idea')
  await card.getByRole('button', { name: 'Delete Keep this idea' }).click()
  await page.getByRole('button', { name: 'Keep it' }).click()
  await expect(card).toBeVisible()

  await card.getByRole('button', { name: 'Delete Keep this idea' }).click()
  await page.getByRole('button', { name: 'Delete item' }).click()
  await expect(card).toHaveCount(0)
  await page.reload()
  await expect(page.getByText('Your list is wide open')).toBeVisible()
})

test('mobile layout remains usable without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await createItem(page, {
    title: 'Plan a picnic',
    type: 'fun',
    steps: ['Choose a park', 'Pack snacks'],
  })

  const card = itemCard(page, 'Plan a picnic')
  await expect(card).toBeVisible()
  await expect(card.getByLabel('Choose a park')).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Type' })).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Status' })).toBeVisible()

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  expect(hasHorizontalOverflow).toBe(false)

  await card.getByRole('button', { name: 'Edit Plan a picnic' }).click()
  await expect(page.getByRole('dialog', { name: 'Edit item' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeVisible()
})
