import { listPages } from '../../content'
import { expect, expectNoSidewaysScroll, scrollThrough, test, visit, watchForProblems } from './support/helpers'

/**
 * Every page of the site, on a desktop and on a phone: it loads, it is
 * described for search engines, nothing fails behind the scenes, nothing
 * overflows sideways, and everything that animates in has appeared by the
 * time a reader has scrolled past it.
 */
for (const entry of listPages()) {
  test(`${entry.path} loads cleanly`, async ({ page }) => {
    const problems = watchForProblems(page)
    const response = await visit(page, entry.path)
    expect(response?.status()).toBe(200)

    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('main')).toHaveCount(1)
    await expect(page.locator('header.site-header')).toBeVisible()

    await expect(page).toHaveTitle(/YBX Labs/)
    const description = await page.locator('meta[name="description"]').getAttribute('content')
    expect(description?.length ?? 0).toBeGreaterThan(50)
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    expect(canonical).toMatch(new RegExp(`^https?://[^/]+${entry.path === '/' ? '/' : entry.path}$`))
    // Only the production site may be indexed; this is a staging build.
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    expect(await page.locator('script[type="application/ld+json"]').count()).toBeGreaterThan(0)

    await expectNoSidewaysScroll(page)
    await scrollThrough(page)
    await expectNoSidewaysScroll(page)

    await expect.poll(
      () => page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main [data-reveal], main [data-split]')]
          .filter(element => element.offsetParent !== null && !element.hasAttribute('data-in')).length),
      { message: 'everything that animates in should have appeared' },
    ).toBe(0)

    await expect(page.locator('footer.site-footer')).toBeVisible()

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

test('every picture has a text alternative and loads', async ({ page }) => {
  for (const path of ['/', '/products/flavorgpt', '/services/web3', '/about-us']) {
    await visit(page, path)
    await scrollThrough(page)
    const pictures = await page.evaluate(() =>
      [...document.querySelectorAll('main img')].map(image => ({
        src: (image as HTMLImageElement).currentSrc,
        alt: image.getAttribute('alt'),
        loaded: (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0,
        lazy: (image as HTMLImageElement).loading === 'lazy',
        visible: (image as HTMLElement).offsetParent !== null,
      })))
    for (const picture of pictures) {
      expect(picture.alt, `${path}: ${picture.src}`).not.toBeNull()
      if (picture.visible) expect(picture.loaded, `${path}: ${picture.src}`).toBe(true)
    }
  }
})
