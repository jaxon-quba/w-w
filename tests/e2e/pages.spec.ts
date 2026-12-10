import { listPages } from '../../content'
import { expect, expectNoSidewaysScroll, scrollThrough, test, visit, watchForProblems } from './support/helpers'

/**
 * Every page of the site, on a desktop and on a phone: it loads, it is
 * described for search engines, nothing fails behind the scenes, nothing
 * overflows sideways, and everything that arrives has arrived by the time a
 * reader has scrolled past it.
 */
for (const entry of listPages()) {
  test(`${entry.path} loads cleanly`, async ({ page }) => {
    const problems = watchForProblems(page)
    const response = await visit(page, entry.path)
    expect(response?.status()).toBe(200)

    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('main')).toHaveCount(1)
    await expect(page.locator('header.top')).toBeVisible()

    await expect(page).toHaveTitle(/YBX Labs/)
    const description = await page.locator('meta[name="description"]').getAttribute('content')
    expect(description?.length ?? 0).toBeGreaterThan(50)
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    expect(canonical).toMatch(new RegExp(`^https?://[^/]+${entry.path === '/' ? '/' : entry.path}$`))
    // Only the production site may be indexed; this is a staging build.
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    expect(await page.locator('script[type="application/ld+json"]').count()).toBeGreaterThan(0)
    // The share image named by the page exists.
    const image = await page.locator('meta[property="og:image"]').getAttribute('content')
    const shared = await page.request.get(new URL(image!).pathname)
    expect(shared.status(), image!).toBe(200)

    await expectNoSidewaysScroll(page)
    await scrollThrough(page)
    await expectNoSidewaysScroll(page)

    await expect.poll(
      () => page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main [data-rise]')]
          .filter(element => element.offsetParent !== null && !element.hasAttribute('data-in')).length),
      { message: 'everything that arrives should have arrived' },
    ).toBe(0)

    await expect(page.locator('footer.foot')).toBeVisible()

    // The site speaks to a global audience: no prices and no local-market
    // details, in the text or in the data for search engines. Two places must
    // carry them and are left out: the registered office in the small print of
    // the contact page, and the policies, which are word for word.
    const published = await page.evaluate(() => {
      const copy = document.documentElement.cloneNode(true) as HTMLElement
      copy.querySelectorAll('#company, .legal-body, style, script:not([type="application/ld+json"])').forEach(node => node.remove())
      return copy.outerHTML
    })
    expect(published).not.toMatch(/UDYAM|MSME|₹|\bINR\b|\+91|Gujarat|Ahmedabad|\.co\.in\b/)
    expect(published.replace(/<[^>]+>/g, ' ')).not.toMatch(/[$₹€£]\s?\d/)

    expect(problems).toEqual([])
  })
}

test('every picture loads, and says what it shows or that it is decoration', async ({ page }) => {
  for (const path of ['/', '/products/flavorgpt', '/services/web3', '/about-us', '/start']) {
    await visit(page, path)
    await scrollThrough(page)
    await page.waitForLoadState('networkidle')
    const pictures = await page.evaluate(() => [...document.querySelectorAll('img')].map(image => ({
      source: image.currentSrc || image.src,
      described: image.hasAttribute('alt'),
      loaded: image.complete && image.naturalWidth > 0,
    })))
    expect(pictures.length, path).toBeGreaterThan(0)
    for (const picture of pictures) {
      expect(picture.described, `${path}: ${picture.source}`).toBe(true)
      expect(picture.loaded, `${path}: ${picture.source}`).toBe(true)
    }
  }
})

test('a page that does not exist says "No." and offers the way back', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist')
  expect(response?.status()).toBe(404)
  await expect(page.locator('.yes')).toHaveText('No.')
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeAttached()
  await page.getByRole('link', { name: 'Back to the start' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('h1')).toContainText('Can one team')
})

test('fits every width from 320 to 1920 pixels', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the widths are set by hand here')
  test.setTimeout(120_000)
  for (const width of [320, 360, 414, 600, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: width < 700 ? 640 : 800 })
    for (const path of ['/', '/products/flavorai-api', '/services/web3', '/careers', '/start']) {
      await visit(page, path)
      const where = `${path} at ${width} px`
      await expectNoSidewaysScroll(page)
      // The header's two controls are on screen.
      for (const control of [page.locator('header.top [data-start]'), page.getByRole('button', { name: 'Menu' })]) {
        const box = (await control.boundingBox())!
        expect(box.x, where).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width, where).toBeLessThanOrEqual(width)
      }
      // Nothing a reader needs reaches past either edge of the window.
      const reach = await page.evaluate(() => {
        const boxes = [...document.querySelectorAll('main h1, main h2, main p, main a, main button, main .sheet, footer a')]
          .filter(element => (element as HTMLElement).offsetParent !== null && !element.closest('.sr-only'))
          .map(element => element.getBoundingClientRect())
        return { left: Math.min(...boxes.map(box => box.left)), right: Math.max(...boxes.map(box => box.right)) }
      })
      expect(reach.left, where).toBeGreaterThanOrEqual(0)
      expect(reach.right, where).toBeLessThanOrEqual(width + 1)
    }
  }
})

test('a product or a service is one screen on a laptop: nothing of it is under the fold', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone scrolls')
  for (const size of [{ width: 1366, height: 643 }, { width: 1536, height: 739 }, { width: 1920, height: 955 }]) {
    await page.setViewportSize(size)
    for (const path of ['/products/flavorai', '/products/flavorai-api', '/products/flavorgpt', '/products/sayso', '/services/ai-ml', '/services/web3']) {
      await visit(page, path)
      await page.evaluate(() => document.fonts.ready)
      await expect.poll(
        () => page.locator('.one-screen').evaluate(element => Math.round(element.getBoundingClientRect().height)),
        { message: `${path} at ${size.width} by ${size.height}` },
      ).toBeLessThanOrEqual(size.height + 1)
      // The buttons are on that screen, and so is the thing to touch where there is one (a product).
      const parts = page.locator('.one-more, .one-aside')
      expect(await parts.count(), path).toBe(path.startsWith('/products/') ? 2 : 1)
      for (const box of await parts.evaluateAll(elements => elements.map(element => element.getBoundingClientRect().bottom))) {
        expect(box, `${path} at ${size.width} by ${size.height}`).toBeLessThanOrEqual(size.height)
      }
    }
  }
})

test('every page keeps to one answer: "Yes." appears once per question', async ({ page }) => {
  await visit(page, '/')
  // Seven chapters; the last answer is the visitor's, given by sending the brief.
  await expect(page.locator('.chapter')).toHaveCount(7)
  await expect(page.locator('.chapter .yes')).toHaveCount(7)
  for (const path of ['/products/sayso', '/services/open-source', '/about-us', '/careers', '/contact-us']) {
    await visit(page, path)
    await expect(page.locator('main .yes')).toHaveCount(1)
    await expect(page.locator('main .yes')).toHaveText('Yes.')
    await expect(page.locator('h1')).toContainText('?')
  }
})
