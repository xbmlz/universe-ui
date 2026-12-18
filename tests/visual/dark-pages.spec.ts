import { expect, test } from '@playwright/test'

const pages = [
  ['table', '/components/table'],
  ['dialog', '/components/dialog'],
  ['drawer', '/components/drawer'],
  ['dropdown', '/components/dropdown'],
  ['navigation-menu', '/components/navigation-menu'],
  ['input', '/components/input'],
  ['form', '/components/form'],
  ['tabs', '/components/tabs'],
  ['tag', '/components/tag'],
  ['upload', '/components/upload'],
] as const

for (const [name, path] of pages) {
  test(`dark ${name}`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('vitepress-theme-appearance', 'dark'))
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(path)
    await page.evaluate(() => document.documentElement.classList.add('dark'))
    await page.waitForTimeout(300)
    // Cross-runner font rasterisation differs by a few percent; the check is a
    // smoke test for gross dark-theme regressions, not pixel-perfect typography.
    await expect(page).toHaveScreenshot(`${name}.png`, {
      animations: 'disabled',
      maxDiffPixelRatio: 0.06,
    })
  })
}
