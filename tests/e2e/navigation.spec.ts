import type { Locator, Page } from '@playwright/test'
import { legalLinks, listPages, site } from '../../content'
import { productPaths, products, servicePaths } from '../catalog'
import { expect, expectNoSidewaysScroll, tabTo, test, visit } from './support/helpers'

const destinations = [
  ['Services', '/#build'], ['Products', '/#products'], ['Company', '/about-us'],
  ['Careers', '/careers'], ['Contact', '/contact-us'],
] as const

async function checkNavigation(nav: Locator) {
  await expect(nav).toBeVisible()
  for (const [name, href] of destinations) {
    const link = nav.getByRole('link', { name, exact: true })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', href)
  }
}

async function expectLanding(page: Page, id: string) {
  await expect(page).toHaveURL(url => url.pathname === '/' && url.hash === `#${id}`)
  const target = page.locator(`[id="${id}"]`)
  await expect(target).toHaveCount(1)
  // An old link may land on a zero-height anchor just before its content.
  // Do not scroll it into view here: that would conceal a broken landing.
  await expect.poll(() => target.evaluate((node) => {
    const rect = node.getBoundingClientRect()
    return node.getClientRects().length > 0 && rect.top < innerHeight && rect.bottom >= 0
  }), { message: `the browser landed on #${id}` }).toBe(true)
}

test('the header has named destinations, a project CTA, and a way home', async ({ page, isMobile }) => {
  await visit(page, '/careers')
  const header = page.getByRole('banner')
  const primary = header.getByRole('navigation', { name: 'Primary', exact: true })
  const mobile = header.getByRole('navigation', { name: 'Mobile', exact: true })
  const menu = header.locator('details.phone-nav > summary')
  if (isMobile) {
    await expect(primary).toBeHidden()
    await expect(mobile).toBeHidden()
    await expect(menu).toHaveText('Menu')
    await menu.click()
    await checkNavigation(mobile)
    await expectNoSidewaysScroll(page)
    await tabTo(page, mobile.getByRole('link', { name: 'Services', exact: true }))
    await page.keyboard.press('Escape')
    await expect(mobile).toBeHidden()
    await expect(menu).toBeFocused()
    await page.keyboard.press('Enter')
  }
  else {
    await expect(menu).toBeHidden()
    await checkNavigation(primary)
  }
  const discuss = header.getByRole('link', { name: 'Discuss a project', exact: true })
  await expect(discuss.first()).toBeVisible()
  for (const link of await discuss.all()) await expect(link).toHaveAttribute('href', '/start')
  await discuss.first().click()
  await expect(page).toHaveURL(url => url.pathname === '/start')
  await expect(page.getByTestId('brief-send')).toBeVisible()
  const home = header.locator('a[href="/"]').first()
  await expect(home).toHaveAccessibleName(/YBX Labs/i)
  await home.click()
  await expect(page).toHaveURL(url => url.pathname === '/' && !url.hash)
})

test('the first tab skips the header to the main content', async ({ page }) => {
  await visit(page, '/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: /skip to (?:main )?content/i })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
})

test('a keyboard can reach the home services from another page', async ({ page, isMobile }) => {
  await visit(page, '/about-us')
  const header = page.getByRole('banner')
  if (isMobile) {
    const opener = header.locator('details.phone-nav > summary')
    await tabTo(page, opener)
    await page.keyboard.press('Enter')
  }
  const nav = header.getByRole('navigation', { name: isMobile ? 'Mobile' : 'Primary', exact: true })
  const services = nav.getByRole('link', { name: 'Services', exact: true })
  await tabTo(page, services)
  await expect(services).toBeInViewport()
  await page.keyboard.press('Enter')
  await expectLanding(page, 'build')
  await expect(page.locator('[data-section="services"]')).toBeInViewport()
})

test.describe('native phone navigation', () => {
  test.use({ javaScriptEnabled: false })
  test('opens, closes and follows links without any client script', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone disclosure')
    await page.goto('/about-us')
    const details = page.locator('details.phone-nav')
    const summary = details.locator(':scope > summary')
    const nav = details.getByRole('navigation', { name: 'Mobile', exact: true })
    await expect(summary).toHaveText('Menu')
    await tabTo(page, summary)
    await page.keyboard.press('Enter')
    await expect(details).toHaveJSProperty('open', true)
    await checkNavigation(nav)
    await page.keyboard.press('Space')
    await expect(nav).toBeHidden()
    await expect(summary).toBeFocused()
    await page.keyboard.press('Enter')
    const link = nav.getByRole('link', { name: 'Products', exact: true })
    await tabTo(page, link)
    await page.keyboard.press('Enter')
    await expectLanding(page, 'products')
  })
})

const moved = [
  ['/pricing', '/start'], ['/engagement-models', '/start'], ['/trust', '/about-us'], ['/security', '/about-us'],
  ['/products', '/#flavorai'], ['/services', '/#build'], ['/services/development', '/#build'],
  ['/services/consulting', '/#build'], ['/services/corporate-workshops-and-trainings', '/#build'],
  ['/services/flavorai', '/products/flavorai'], ['/services/flavorai-api', '/products/flavorai-api'],
  ['/services/web3.0', '/services/web3'], ['/contact', '/contact-us'], ['/about', '/about-us'],
  ['/privacy', '/privacy-policy'], ['/terms', '/terms-conditions'],
] as const

test('moved addresses return real redirects, including the legacy fragments', async ({ request }) => {
  for (const [from, to] of moved) {
    const response = await request.get(from, { maxRedirects: 0 })
    expect(response.status(), from).toBe(301)
    expect(response.headers().location, from).toBe(to)
  }
  const pay = await request.get('/pay', { maxRedirects: 0 })
  expect(pay.status()).toBe(302)
  expect(pay.headers().location).toBe('/payment')
})

test('bookmarked home fragments and redirected directories land on existing content', async ({ page }) => {
  for (const id of ['arrival', ...products.map(product => product.slug), 'build', 'start', 'products']) {
    await page.goto('about:blank') // Exercise first load, not only same-document hash navigation.
    await visit(page, `/#${id}`)
    await expectLanding(page, id)
  }
  for (const [from, hash] of [['/products', 'flavorai'], ['/services', 'build'], ['/services/consulting', 'build']] as const) {
    await visit(page, from)
    await expectLanding(page, hash)
  }
})

test('sitemap, robots, assistant index and security contact keep the right addresses', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()
  for (const { path } of listPages()) expect(sitemap).toContain(`${path}</loc>`)
  for (const [from] of moved) expect(sitemap).not.toContain(`${from}</loc>`)
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toMatch(/^Disallow: \/$/m)
  const llms = await (await request.get('/llms.txt')).text()
  expect(llms).toMatch(/^# YBX Labs/)
  for (const path of [...productPaths, ...servicePaths]) expect(llms).toContain(path)
  expect(llms).not.toMatch(/\/(?:services\/consulting|services\/corporate-workshops-and-trainings|pricing)\b/i)
  const security = await (await request.get('/.well-known/security.txt')).text()
  expect(security).toContain('Contact: mailto:hi@ybxlabs.com')
})

test('the footer links to the policies, mailbox and public profiles', async ({ page }) => {
  await visit(page, '/about-us')
  const foot = page.getByRole('contentinfo')
  await expect(foot.getByRole('link', { name: site.contact.email })).toHaveAttribute('href', `mailto:${site.contact.email}`)
  for (const { href, label } of legalLinks) {
    const link = foot.locator(`a[href="${href}"]`)
    await expect(link).toBeVisible()
    await expect(link).toHaveAccessibleName(label)
  }
  for (const { name, url } of site.social) {
    const link = foot.locator(`a[href="${url}"]`)
    await expect(link).toHaveAccessibleName(new RegExp(name, 'i'))
    if (await link.getAttribute('target') === '_blank') await expect(link).toHaveAttribute('rel', /\bnoopener\b/)
  }
  await expect(foot).not.toContainText(/\+91|Gujarat/)
})
