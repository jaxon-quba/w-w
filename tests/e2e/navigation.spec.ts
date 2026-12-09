import { expect, test, visit } from './support/helpers'

test.describe('finding your way', () => {
  test('the menu leads to a product', async ({ page, isMobile }) => {
    await visit(page, '/')

    if (isMobile) {
      await page.getByRole('button', { name: 'Open menu' }).click()
      const menu = page.getByRole('dialog', { name: 'Menu' })
      await expect(menu).toBeVisible()
      await expect(menu.getByRole('button', { name: /Products/ })).toHaveAttribute('aria-expanded', 'true')
      await menu.getByRole('link', { name: /^Sayso/ }).click()
      await expect(page).toHaveURL(/\/products\/sayso$/)
      await expect(menu).toBeHidden()
    }
    else {
      const trigger = page.getByRole('button', { name: 'Products' })
      await trigger.click()
      await expect(trigger).toHaveAttribute('aria-expanded', 'true')
      await page.locator('#header-mega').getByRole('link', { name: /^Sayso/ }).click()
      await expect(page).toHaveURL(/\/products\/sayso$/)
      await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    }

    await expect(page.locator('h1')).toBeVisible()
    await expect(page).toHaveTitle(/Sayso/)
  })

  test('the phone menu opens the group you are in and closes with Escape', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phones and tablets only')
    await visit(page, '/services/web3')

    const opener = page.getByRole('button', { name: 'Open menu' })
    await opener.click()
    const menu = page.getByRole('dialog', { name: 'Menu' })
    await expect(menu.getByRole('button', { name: /Services/ })).toHaveAttribute('aria-expanded', 'true')
    await expect(menu.getByRole('link', { name: /^Web3/ })).toHaveAttribute('aria-current', 'page')

    // The page behind must not scroll while the menu is open.
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden')

    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(opener).toBeFocused()
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden')
  })

  test('the desktop menu works from the keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop only')
    await visit(page, '/')

    const trigger = page.getByRole('button', { name: 'Services' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('#header-mega')).toBeVisible()
    await expect(page.locator('#header-mega').getByRole('link')).toHaveCount(8)

    await page.keyboard.press('Escape')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(trigger).toBeFocused()
  })

  test('search finds a page and opens it', async ({ page, isMobile }) => {
    await visit(page, '/')

    if (isMobile) await page.getByRole('button', { name: 'Search', exact: true }).click()
    else await page.keyboard.press('Control+k')

    const palette = page.getByRole('dialog', { name: 'Search the site' })
    const input = palette.getByRole('combobox')
    await expect(input).toBeFocused()

    await input.fill('refund')
    await expect(palette.getByRole('option')).toHaveCount(1)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/refund-policy$/)
    await expect(palette).toBeHidden()

    // It can also start the brief.
    if (isMobile) await page.getByRole('button', { name: 'Search', exact: true }).click()
    else await page.keyboard.press('Control+k')
    await palette.getByRole('combobox').fill('start a project')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog', { name: 'Start a project' })).toBeVisible()
  })

  test('search says so when nothing matches, and Escape closes it', async ({ page }) => {
    await visit(page, '/pricing')
    const opener = page.getByRole('button', { name: 'Search', exact: true })
    await opener.click()
    const palette = page.getByRole('dialog', { name: 'Search the site' })
    await palette.getByRole('combobox').fill('zzzz')
    await expect(palette.getByText('Nothing matches')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(palette).toBeHidden()
    await expect(opener).toBeFocused()
  })

  test('the skip link jumps to the content', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard users')
    await visit(page, '/about-us')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Skip to content' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main$/)
  })
})

test.describe('addresses', () => {
  const moved: [from: string, to: string, status: number][] = [
    ['/services/flavorai', '/products/flavorai', 301],
    ['/services/flavorai-api', '/products/flavorai-api', 301],
    ['/services/web3.0', '/services/web3', 301],
    ['/contact', '/contact-us', 301],
    ['/about', '/about-us', 301],
    ['/privacy', '/privacy-policy', 301],
    ['/terms', '/terms-conditions', 301],
    ['/security', '/trust', 301],
    ['/pay', '/payment', 302],
  ]

  for (const [from, to, status] of moved) {
    test(`${from} moves to ${to}`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 })
      expect(response.status()).toBe(status)
      expect(response.headers().location).toBe(to)
    })
  }

  test('an address that does not exist gets a helpful 404 page', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('leads nowhere')
    await expect(page).toHaveTitle(/Page not found/)
    await page.getByRole('link', { name: /Back to the home page/i }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('h1')).toBeVisible()
  })

  test('pages are sent with security headers', async ({ request }) => {
    const headers = (await request.get('/')).headers()
    expect(headers['strict-transport-security']).toContain('max-age=63072000')
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['x-frame-options']).toBe('SAMEORIGIN')
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
    expect(headers['permissions-policy']).toContain('camera=()')
  })

  test('search engines and AI agents get their files', async ({ request }) => {
    const sitemap = await request.get('/sitemap.xml')
    expect(sitemap.headers()['content-type']).toContain('xml')
    const xml = await sitemap.text()
    expect(xml).toContain('/products/sayso</loc>')
    expect(xml).not.toContain('/payment')
    expect(xml.match(/<url>/g)?.length).toBeGreaterThanOrEqual(28)

    // A staging build asks not to be indexed at all.
    expect(await (await request.get('/robots.txt')).text()).toMatch(/Disallow: \/\s/)

    const llms = await (await request.get('/llms.txt')).text()
    expect(llms).toMatch(/^# YBX Labs/)
    expect(llms).toContain('/products/flavorai-api')

    expect(await (await request.get('/.well-known/security.txt')).text()).toContain('Contact: mailto:')
  })

  test('the health check reports what is configured', async ({ request }) => {
    const health = await (await request.get('/api/health')).json()
    expect(health).toMatchObject({ ok: true, service: 'ybxlabs-website', environment: 'staging' })
    expect(health.features.inquiries).toMatchObject({ webhook: true, webhookSigned: true })
  })
})
