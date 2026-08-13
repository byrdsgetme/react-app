import { expect, test, type Page } from '@playwright/test'

async function activateServiceWorker(page: Page) {
  await page.goto('./')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
    .toBe(true)
}

test('manifest and install assets are valid under the Pages base path', async ({
  page,
  request,
}) => {
  await page.goto('./')

  const manifestLink = page.locator('link[rel="manifest"]')
  await expect(manifestLink).toHaveAttribute(
    'href',
    '/react-app/manifest.webmanifest',
  )

  const manifestResponse = await request.get(
    'http://127.0.0.1:4174/react-app/manifest.webmanifest',
  )
  expect(manifestResponse.ok()).toBe(true)
  const manifest = await manifestResponse.json()
  expect(manifest).toMatchObject({
    name: 'Do & Enjoy',
    short_name: 'Do & Enjoy',
    start_url: '/react-app/',
    scope: '/react-app/',
    display: 'standalone',
  })

  for (const icon of manifest.icons) {
    const response = await request.get(
      new URL(icon.src, 'http://127.0.0.1:4174/react-app/').toString(),
    )
    expect(response.ok()).toBe(true)
  }

  expect((await request.get('http://127.0.0.1:4174/react-app/sw.js')).ok()).toBe(
    true,
  )
})

test('the installed app can create and persist items while offline', async ({
  context,
  page,
}) => {
  await activateServiceWorker(page)
  await page.evaluate(() => localStorage.clear())
  await page.reload()

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText('Your list is wide open')).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('offline')))
  await expect(page.getByText('Offline')).toBeVisible()

  await page.getByRole('button', { name: 'Add something' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add something new' })
  await dialog.getByLabel(/Title/).fill('Write without Wi-Fi')
  await dialog.getByRole('button', { name: 'Create item' }).click()
  await expect(page.getByRole('heading', { name: 'Write without Wi-Fi' })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Write without Wi-Fi' })).toBeVisible()

  await context.setOffline(false)
})

test('the offline app remains usable at an Android-sized viewport', async ({
  context,
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await activateServiceWorker(page)
  await context.setOffline(true)
  await page.reload()

  await expect(page.getByRole('button', { name: 'Add something' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Export backup' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Import backup' })).toBeVisible()

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true)

  await context.setOffline(false)
})
