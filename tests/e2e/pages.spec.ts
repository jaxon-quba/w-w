import { listLegalDocuments, listPages } from '../../content'
import { expect, expectNoSidewaysScroll, tabTo, test, visit, watchForProblems } from './support/helpers'

const policies = new Set(listLegalDocuments().map(policy => `/${policy.slug}`))

for (const { path } of listPages()) {
  test(`${path} loads cleanly and publishes its own canonical and share JPEG in the HTML`, async ({ page }) => {
    const problems = watchForProblems(page)
    const response = await visit(page, path)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('main')).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('contentinfo')).toBeVisible()
    await expect(page).toHaveTitle(/YBX Labs/)

    // Crawlers and link previews see the response, not the hydrated head or
    // the serialized Nuxt payload. Inspect that HTML even in the JS-on tests.
    const html = await response!.text()
    const published = await page.evaluate(({ html, path, policy }) => {
      const doc = new DOMParser().parseFromString(html, 'text/html')
      const meta = (selector: string) => doc.querySelector(`meta[${selector}]`)?.getAttribute('content')
      const head = {
        title: doc.title,
        canonical: Array.from(doc.querySelectorAll('link[rel="canonical"]'), link => link.getAttribute('href')),
        description: meta('name="description"'),
        robots: meta('name="robots"'),
        ogUrl: meta('property="og:url"'),
        image: meta('property="og:image"'),
        imageType: meta('property="og:image:type"'),
        twitterImage: meta('name="twitter:image"'),
        structured: Array.from(doc.querySelectorAll('script[type="application/ld+json"]'), node => JSON.parse(node.textContent!)),
      }
      if (path === '/contact-us') doc.querySelector('#company')?.remove()
      if (policy) doc.querySelector('.legal-body')?.remove()
      doc.querySelectorAll('style, script:not([type="application/ld+json"])').forEach(node => node.remove())
      const copy = [doc.documentElement.textContent]
      for (const [selector, attribute] of [['a[href]', 'href'], ['meta[content]', 'content'], ['[aria-label]', 'aria-label'], ['img[alt]', 'alt'], ['[title]', 'title']] as const) {
        copy.push(...Array.from(doc.querySelectorAll(selector), el => el.getAttribute(attribute) ?? ''))
      }
      return { head, copy: copy.join('\n') }
    }, { html, path, policy: policies.has(path) })

    const { head } = published
    expect(head.title).toMatch(/YBX Labs/)
    expect(head.description?.length).toBeGreaterThanOrEqual(50)
    expect(head.description?.length).toBeLessThanOrEqual(160)
    expect(head.canonical).toHaveLength(1)
    const canonical = new URL(head.canonical[0]!)
    expect(canonical.protocol).toMatch(/^https?:$/)
    expect(canonical.href).toBe(`${canonical.origin}${path}`)
    expect(head.ogUrl).toBe(canonical.href)
    expect(head.robots).toMatch(/noindex/) // The browser suite uses the staging build.
    expect(head.structured.length).toBeGreaterThan(0)
    const imagePath = `/og/${path.slice(1).replaceAll('/', '-') || 'home'}.jpg`
    expect(head.image).toBe(`${canonical.origin}${imagePath}`)
    expect(head.twitterImage).toBe(head.image)
    expect(head.imageType).toBe('image/jpeg')
    const shared = await page.request.get(imagePath)
    expect(shared.status(), imagePath).toBe(200)
    expect(shared.headers()['content-type']).toMatch(/^image\/jpeg\b/)
    expect([...(await shared.body()).subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff])

    // Other than the policy text and Contact's registered-office block,
    // neither the displayed copy nor its structured data publish prices or
    // local-market details.
    expect(published.copy).not.toMatch(/UDYAM|MSME|₹|\bINR\b|\+91|Gujarat|Ahmedabad|\.co\.in\b/i)
    expect(published.copy).not.toMatch(/[$₹€£]\s?\d/)

    await expectNoSidewaysScroll(page)
    for (const image of await page.locator('img').all()) {
      await expect(image).toHaveAttribute('alt', /.*/)
      if (!await image.isVisible()) continue // The alternate workspace screen is exercised open separately.
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
    }
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded()
    await expectNoSidewaysScroll(page)
    expect(problems).toEqual([])
  })
}

for (const path of ['/this-page-does-not-exist', '/products/not-a-product', '/services/not-a-service', '/careers/not-a-role']) {
  test(`${path} is a real 404 with a usable route home`, async ({ page }) => {
    expect((await page.goto(path))?.status()).toBe(404)
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { level: 1 })).toHaveAccessibleName(/not found|couldn.t find|does not exist/i)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    const home = main.locator('a[href="/"]').first()
    await expect(home).toBeVisible()
    await expect(home).toHaveAccessibleName(/\S/)
    await home.click()
    await expect(page).toHaveURL(url => url.pathname === '/' && !url.search && !url.hash)
    await expect(page.locator('main [data-section="services"]')).toBeVisible()
  })
}

for (const width of [320, 360, 414, 600, 768, 1024, 1280, 1920]) {
  test(`reading and controls fit at ${width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'Explicit viewport matrix; phone emulation also runs every route above.')
    await page.setViewportSize({ width, height: width < 700 ? 640 : 800 })
    for (const path of ['/', '/products/flavorgpt', '/products/flavorai-api', '/services/web3', '/careers', '/start']) {
      await visit(page, path)
      await page.evaluate(() => document.fonts.ready)
      if (path === '/') {
        // A breakpoint where both navigation patterns disappear is a failure
        // even if the remaining page has no horizontal overflow.
        const header = page.getByRole('banner')
        const summary = header.locator('details.phone-nav > summary')
        if (await summary.isVisible()) {
          await expect(header.getByRole('navigation', { name: 'Primary', exact: true })).toBeHidden()
          await tabTo(page, summary)
          await page.keyboard.press('Enter')
        }
        const services = header.getByRole('link', { name: 'Services', exact: true })
        await tabTo(page, services)
        await expect(services).toBeInViewport()
      }
      await expectNoSidewaysScroll(page)
      const clipped = await page.evaluate(() => {
        const viewport = document.documentElement.clientWidth
        const selector = 'header a, header summary, main :is(h1,h2,h3,p,a,button,summary,input,textarea,img), footer a'
        return Array.from(document.querySelectorAll<HTMLElement>(selector)).flatMap((element) => {
          if (!element.checkVisibility() || element.closest('[aria-hidden="true"], .sr-only')) return []
          const box = element.getBoundingClientRect()
          return box.width && (box.left < -1 || box.right > viewport + 1)
            ? [`${element.tagName}: ${(element.innerText || element.id).slice(0, 70)} [${Math.round(box.left)}, ${Math.round(box.right)}]`]
            : []
        })
      })
      expect(clipped, `${path} at ${width}px`).toEqual([])
    }
  })
}
