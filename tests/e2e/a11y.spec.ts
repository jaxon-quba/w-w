import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { productPaths, servicePaths } from '../catalog'
import { expect, tabTo, test, visit } from './support/helpers'
import { annotationQuestion, expectWorkspaceScreen, workspaceAnnotation } from './support/workspace'

async function checkAccessibility(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze()
  expect(violations.map(({ id, impact, help, nodes }) => ({
    id, impact, help, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
  }))).toEqual([])
}

for (const path of [
  '/', ...productPaths, ...servicePaths, '/about-us', '/careers', '/careers/ai-ml-engineer',
  '/contact-us', '/start', '/privacy-policy', '/payment', '/payment/gateway-selection?amount=2500&currency=INR', '/payment/150USD',
]) {
  test(`accessibility: ${path}`, async ({ page }) => {
    await visit(page, path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await checkAccessibility(page)
  })
}

test('accessibility: the open workspace annotation', async ({ page }) => {
  await visit(page, '/')
  const { summary } = workspaceAnnotation(page)
  await expect(summary).toHaveText(annotationQuestion)
  await summary.click()
  await expectWorkspaceScreen(page, 'admin')
  await checkAccessibility(page)
})

test('accessibility: the open phone menu', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone disclosure')
  await visit(page, '/')
  await page.locator('details.phone-nav > summary').click()
  await expect(page.getByRole('navigation', { name: 'Mobile', exact: true })).toBeVisible()
  await checkAccessibility(page)
})

test('accessibility: a brief with validation messages', async ({ page }) => {
  await visit(page, '/start')
  await page.getByTestId('brief-send').click()
  await expect(page.getByRole('textbox', { name: /email/i })).toHaveAttribute('aria-invalid', 'true')
  await checkAccessibility(page)
})

test('accessibility: the actual error document', async ({ page }) => {
  expect((await page.goto('/nothing-here'))?.status()).toBe(404)
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
  await checkAccessibility(page)
})

test('reduced motion keeps the directories, annotation and project path usable from the keyboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit(page, '/')
  await expect(page.locator('html')).not.toHaveCSS('scroll-behavior', 'smooth')
  const main = page.getByRole('main')
  for (const section of ['services', 'products']) {
    const directory = main.locator(`[data-section="${section}"]`)
    await expect(directory).toBeVisible()
    await expect(directory.locator('a').first()).toBeVisible()
  }
  const { summary } = workspaceAnnotation(page)
  await tabTo(page, summary)
  await page.keyboard.press('Enter')
  const moving = await main.evaluate(element => element.getAnimations({ subtree: true }).filter((animation) => {
    if (animation.playState !== 'running' || !(animation.effect instanceof KeyframeEffect)) return false
    const { duration, iterations } = animation.effect.getComputedTiming()
    return iterations === Infinity || (Number(duration) > 1 && animation.effect.getKeyframes().some(frame =>
      'transform' in frame || 'translate' in frame || 'rotate' in frame || 'scale' in frame))
  }).map(animation => animation.id || animation.effect?.getTiming()))
  expect(moving, 'no continuous or spatial animation under reduced motion').toEqual([])
  await expectWorkspaceScreen(page, 'admin')

  const discuss = main.getByRole('link', { name: 'Discuss a project', exact: true }).last()
  await tabTo(page, discuss)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(url => url.pathname === '/start')
  await expect(page.getByTestId('brief-send')).toBeVisible()
})
