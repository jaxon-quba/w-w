import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, scrollThrough, test, visit } from './support/helpers'

/**
 * Automated accessibility checks (axe-core, WCAG 2.1 A and AA). They catch
 * what a machine can: contrast, names, roles, labels, landmarks. A page is
 * scrolled through first so that everything has animated in.
 */
const PAGES = [
  '/',
  '/products',
  '/products/flavorai-api',
  '/products/sayso',
  '/services',
  '/services/ai-ml',
  '/about-us',
  '/careers',
  '/careers/ai-ml-engineer',
  '/engagement-models',
  '/trust',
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
    // Let entrance animations finish, so colours are measured at rest.
    await page.waitForTimeout(1600)
    expect(await violations(page)).toEqual([])
  })
}

test('the overlays pass the automated accessibility checks', async ({ page, isMobile }) => {
  await visit(page, '/')

  await page.locator('main [data-brief-open]').first().click()
  await expect(page.getByRole('dialog', { name: 'Start a project' })).toBeVisible()
  await page.waitForTimeout(900)
  expect(await violations(page, '.brief-modal')).toEqual([])
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Search the site' })).toBeVisible()
  await page.waitForTimeout(600)
  expect(await violations(page, '.palette')).toEqual([])
  await page.keyboard.press('Escape')

  if (isMobile) {
    await page.getByRole('button', { name: 'Open menu' }).click()
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible()
    await page.waitForTimeout(900)
    expect(await violations(page, '.mobile-nav')).toEqual([])
  }
  else {
    await page.getByRole('button', { name: 'Company' }).click()
    await page.waitForTimeout(600)
    expect(await violations(page, '.site-header')).toEqual([])
  }
})

test('the 404 page passes the automated accessibility checks', async ({ page }) => {
  await page.goto('/nothing-here')
  await page.waitForTimeout(1200)
  expect(await violations(page)).toEqual([])
})
