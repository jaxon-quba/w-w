import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, scrollThrough, test, visit } from './support/helpers'

/**
 * Automated accessibility checks (axe-core, WCAG 2.1 A and AA). They catch
 * what a machine can: contrast, names, roles, labels, landmarks. A page is
 * scrolled through first so that everything has arrived.
 */
const PAGES = [
  '/',
  '/products/flavorai',
  '/products/flavorai-api',
  '/products/flavorgpt',
  '/products/sayso',
  '/services/ai-ml',
  '/services/web3',
  '/about-us',
  '/careers',
  '/careers/ai-ml-engineer',
  '/contact-us',
  '/start',
  '/privacy-policy',
]

async function violations(page: Page, include?: string) {
  let builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
  if (include) builder = builder.include(include)
  const results = await builder.analyze()
  return results.violations.map(violation => ({
    rule: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.slice(0, 5).map(node => `${node.target.join(' ')}  ${node.failureSummary?.split('\n')[1]?.trim() ?? ''}`),
  }))
}

for (const path of PAGES) {
  test(`${path} passes the automated accessibility checks`, async ({ page }) => {
    await visit(page, path)
    await scrollThrough(page)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    // Let everything finish arriving, so colors are measured at rest.
    await page.waitForTimeout(1600)
    expect(await violations(page)).toEqual([])
  })
}

test('the home page passes the checks while the film is running', async ({ page }) => {
  await visit(page, '/', { world: 1 })
  await page.waitForTimeout(4500)
  expect(await violations(page)).toEqual([])
})

test('the menu passes the automated accessibility checks', async ({ page }) => {
  await visit(page, '/')
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible()
  // Let the flaps settle.
  await page.waitForTimeout(2200)
  expect(await violations(page, '.board')).toEqual([])
})

test('the 404 page passes the automated accessibility checks', async ({ page }) => {
  await page.goto('/nothing-here')
  await page.waitForTimeout(1200)
  expect(await violations(page)).toEqual([])
})
