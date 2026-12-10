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

  test('the desktop menu stays open when a mouse rests on its button and then clicks it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop only')
    await visit(page, '/')

    const trigger = page.getByRole('button', { name: 'Services' })
    await trigger.hover()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await page.waitForTimeout(400)

    // The click a person makes after hovering must not close the menu.
    await page.mouse.down()
    await page.mouse.up()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')

    // A second click does close it.
    await page.mouse.down()
    await page.mouse.up()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')

    // And a third opens it again, ready to use.
    await page.mouse.down()
    await page.mouse.up()
    await page.locator('#header-mega').getByRole('link', { name: /^Web3/ }).click()
    await expect(page).toHaveURL(/\/services\/web3$/)
  })

  test('a pointer can cross the other menu buttons on its way into an open menu', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop only')
    await visit(page, '/')

    const trigger = page.getByRole('button', { name: 'Products' })
    await trigger.hover()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const link = page.locator('#header-mega').getByRole('link', { name: /^FlavorGPT/ })
    await expect(link).toBeVisible()

    // Straight from the button to the link: this passes over "Services" and "Company".
    const from = (await trigger.boundingBox())!
    const to = (await link.boundingBox())!
    const start = { x: from.x + from.width / 2, y: from.y + from.height / 2 }
    const end = { x: to.x + to.width / 2, y: to.y + to.height / 2 }
    for (let step = 1; step <= 12; step++) {
      await page.mouse.move(start.x + (end.x - start.x) * (step / 12), start.y + (end.y - start.y) * (step / 12))
      await page.waitForTimeout(15)
    }
    await page.waitForTimeout(350)

    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await page.mouse.click(end.x, end.y)
    await expect(page).toHaveURL(/\/products\/flavorgpt$/)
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
    await visit(page, '/engagement-models')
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

test.describe('the header', () => {
  test('is drawn for the surface under it from the first paint, and follows it between pages', async ({ page, request, isMobile }) => {
    // Before any script runs: a policy page opens on paper, the others on ink.
    expect(await (await request.get('/privacy-policy')).text()).toMatch(/<header class="site-header[^"]*" data-surface="paper"/)
    expect(await (await request.get('/contact-us')).text()).toMatch(/<header class="site-header[^"]*" data-surface="ink"/)

    await visit(page, '/privacy-policy')
    const header = page.locator('header.site-header')
    await expect(header).toHaveAttribute('data-surface', 'paper')

    // Going to a page that opens on ink, without a full page load.
    if (isMobile) {
      await page.getByRole('button', { name: 'Open menu' }).click()
      await page.getByRole('dialog', { name: 'Menu' }).locator('a.mobile-group-trigger', { hasText: 'Contact' }).click()
    }
    else {
      await header.getByRole('link', { name: 'Contact', exact: true }).click()
    }
    await expect(page).toHaveURL(/\/contact-us$/)
    await expect(header).toHaveAttribute('data-surface', 'ink')
  })
})

test.describe('addresses', () => {
  const moved: [from: string, to: string, status: number][] = [
    ['/services/flavorai', '/products/flavorai', 301],
    ['/services/flavorai-api', '/products/flavorai-api', 301],
    ['/services/web3.0', '/services/web3', 301],
    ['/pricing', '/engagement-models', 301],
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
