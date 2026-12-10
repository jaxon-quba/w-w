import { film as copy, listProducts, listServices } from '../../content'
import { appStarted, expect, test, visit } from './support/helpers'

const products = listProducts()
const services = listServices()

/**
 * The home page. Without the world it is seven plain sections, each a
 * question and its answer. With the world it is a film: chapters are held
 * on screen while the page scrolls, and the answer arrives part of the way
 * through each.
 */
test.describe('the home page, as plain sections', () => {
  test('asks its seven questions in order, each with its line and its way on', async ({ page }) => {
    await visit(page, '/')
    const chapters = page.locator('.chapter')
    await expect(chapters).toHaveCount(7)
    await expect(chapters.nth(0).locator('h1')).toHaveText(copy.arrival.ask)
    for (const [index, product] of products.entries()) {
      const chapter = chapters.nth(index + 1)
      await expect(chapter.locator('h2')).toHaveText(product.ask)
      await expect(chapter).toContainText(copy.products[product.slug]!)
      await expect(chapter.getByRole('link', { name: product.name, exact: true })).toHaveAttribute('href', `/products/${product.slug}`)
    }
    await expect(chapters.nth(5).locator('h2')).toHaveText(copy.build.ask)
    await expect(chapters.nth(6).locator('h2')).toHaveText(copy.start.ask)
    // Nothing is held or hidden: every answer is on the page.
    for (let index = 0; index < 6; index++) await expect(chapters.nth(index).locator('.yes')).toHaveText('Yes.')
    await expect(page.locator('html')).not.toHaveClass(/(^| )film( |$)/)
  })

  test('says "Live" only of products that are, and links to them', async ({ page }) => {
    await visit(page, '/')
    for (const product of products) {
      const out = page.locator(`#${product.slug}`).locator('a[target="_blank"]')
      if (product.url) await expect(out).toHaveAttribute('href', product.url)
      else await expect(out).toHaveCount(0)
    }
  })

  test('lists the four services, each leading to its page', async ({ page }) => {
    await visit(page, '/')
    const items = page.locator('#build .build-item')
    await expect(items).toHaveCount(4)
    for (const [index, service] of services.entries()) {
      await expect(items.nth(index)).toHaveAttribute('href', `/services/${service.slug}`)
      await expect(items.nth(index)).toContainText(service.short)
    }
    await expect(page.locator('#build')).not.toContainText(/Consulting|Workshops/)
  })
})

test.describe('the things to touch', () => {
  test('FlavorAI: asking again sets a different model aside', async ({ page }) => {
    await visit(page, '/products/flavorai')
    const answers = page.locator('.verify-answers li')
    await expect(answers).toHaveCount(5)
    await expect(page.locator('.verify-answers li[data-out]')).toHaveCount(1)
    const before = await page.locator('.verify-answers li[data-out] .t-label').textContent()
    await page.getByRole('button', { name: 'Ask again' }).click()
    await expect(page.locator('.verify-answers li[data-out]')).toHaveCount(1)
    await expect(page.locator('.verify-answers li[data-out] .t-label')).not.toHaveText(before!)
    await expect(page.locator('.verify-answers li[data-out]')).toContainText(copy.touch.verify.dissent)
  })

  test('FlavorAI API: choosing a model changes one line of the request', async ({ page }) => {
    await visit(page, '/products/flavorai-api')
    const code = page.locator('.router-code')
    await expect(code).toContainText('/v1/chat/completions')
    for (const model of copy.touch.router.models) {
      await page.getByRole('button', { name: model, exact: true }).click()
      await expect(code).toContainText(`"model": "${model}"`)
      await expect(page.getByRole('button', { name: model, exact: true })).toHaveAttribute('aria-pressed', 'true')
    }
  })

  test('FlavorGPT: each tab shows a real screen of the product, and all three are shown flat below', async ({ page }) => {
    await visit(page, '/products/flavorgpt')
    const screens = products.find(product => product.slug === 'flavorgpt')!.screens!
    expect(screens.length).toBe(3)
    const still = page.locator('.one-screen .still img')
    for (const [index, screen] of screens.entries()) {
      await page.getByRole('button', { name: screen.label, exact: true }).click()
      await expect(page.getByRole('button', { name: screen.label, exact: true })).toHaveAttribute('aria-pressed', 'true')
      // A screen reader is told what the screen shows; the picture itself is the still frame behind the page.
      await expect(page.locator('.screen-touch [role="status"]')).toHaveText(screen.alt)
      const frame = index ? `flavorgpt-${index}` : 'flavorgpt'
      await expect.poll(() => still.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0 ? image.currentSrc : '')).toContain(`/world/${frame}-`)
    }
    const flat = page.locator('.screens img')
    await expect(flat).toHaveCount(3)
    for (const [index, screen] of screens.entries()) {
      await flat.nth(index).scrollIntoViewIfNeeded()
      await expect(flat.nth(index)).toHaveAttribute('alt', screen.alt)
      await expect.poll(() => flat.nth(index).evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true)
    }
  })

  test('Sayso: a signature drawn on the pad seals into its own fingerprint', async ({ page }) => {
    await visit(page, '/products/sayso')
    const pad = page.getByLabel('Signature pad. Draw your signature here.')
    await pad.scrollIntoViewIfNeeded()

    const sign = async (wave: number) => {
      const box = (await pad.boundingBox())!
      await page.mouse.move(box.x + 20, box.y + box.height / 2)
      await page.mouse.down()
      for (let step = 1; step <= 24; step++) {
        const t = step / 24
        await page.mouse.move(box.x + 20 + t * (box.width - 40), box.y + box.height / 2 + Math.sin(t * wave) * 22)
      }
      await page.mouse.up()
    }

    await sign(9)
    await page.getByRole('button', { name: 'Seal it' }).click()
    const fingerprint = page.getByTestId('sign-fingerprint')
    await expect(fingerprint).toHaveText(/^([0-9a-f]{4} ){3}[0-9a-f]{4}$/)
    const first = await fingerprint.textContent()

    // A different signature gets a different fingerprint.
    await page.getByRole('button', { name: 'Again' }).click()
    await sign(14)
    await page.getByRole('button', { name: 'Seal it' }).click()
    await expect(fingerprint).toHaveText(/^([0-9a-f]{4} ){3}[0-9a-f]{4}$/)
    expect(await fingerprint.textContent()).not.toBe(first)
  })
})

test('Sayso on a phone: a thumb moving up across the pad scrolls the page; a tap arms the pad', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'touch only')
  await visit(page, '/products/sayso')
  const pad = page.getByLabel('Signature pad. Draw your signature here.')
  await pad.scrollIntoViewIfNeeded()
  const box = (await pad.boundingBox())!
  const before = await page.evaluate(() => window.scrollY)
  const session = await page.context().newCDPSession(page)
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  for (let step = 1; step <= 14; step++) {
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - step * 14 }] })
    await page.waitForTimeout(16)
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 60)
  // Nothing was signed, so there is nothing to do "again".
  await expect(page.getByRole('button', { name: 'Again' })).toHaveCount(0)

  // A tap arms the pad; after that a stroke signs, even one that sets off straight up.
  await pad.scrollIntoViewIfNeeded()
  const now = (await pad.boundingBox())!
  const middle = { x: now.x + now.width / 2, y: now.y + now.height / 2 }
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [middle] })
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(pad).toHaveAttribute('data-armed', '')
  const held = await page.evaluate(() => window.scrollY)
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: now.x + 20, y: now.y + now.height - 10 }] })
  for (let step = 1; step <= 20; step++) {
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: now.x + 20 + step * 6, y: now.y + now.height - 10 - Math.min(step, 8) * 6 + Math.max(0, step - 8) * 3 }] })
    await page.waitForTimeout(16)
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(page.getByRole('button', { name: 'Again' })).toBeVisible()
  expect(await page.evaluate(() => window.scrollY)).toBe(held)
})

test.describe('the home page, as a film', () => {
  test('gives the first answer by itself, and the others as the page is scrolled', async ({ page }) => {
    await visit(page, '/', { world: 1 })
    await expect(page.locator('html')).toHaveAttribute('data-world', 'live', { timeout: 20_000 })
    await expect(page.locator('html')).toHaveClass(/(^| )film( |$)/)
    await expect(page.locator('.chapter-held')).toHaveCount(6)

    // The first chapter: the mark is held, then it breaks and the answer is given.
    const arrival = page.locator('#arrival')
    await expect(arrival).toHaveAttribute('data-answered', '', { timeout: 10_000 })
    await expect(arrival.locator('.yes')).toHaveText('Yes.')
    await expect(arrival.getByRole('link', { name: /Start a project/ })).toBeVisible()

    // A later chapter: held on screen, asked first, answered part of the way through.
    const chapter = page.locator('#flavorai-api')
    const scrollTo = (fraction: number) => chapter.evaluate((element, at) => {
      const top = element.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: top + (element.getBoundingClientRect().height - window.innerHeight) * at, behavior: 'instant' })
    }, fraction)

    await scrollTo(0.15)
    await expect(chapter).toHaveAttribute('data-asked', '')
    await expect(chapter).not.toHaveAttribute('data-answered', '')
    expect(await chapter.locator('.chapter-stage').evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(0)

    await scrollTo(0.6)
    await expect(chapter).toHaveAttribute('data-answered', '')
    await expect(chapter.locator('.chapter-because')).toBeVisible()
    expect(await chapter.locator('.chapter-stage').evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(0)

    // Near its end everything has left, before the camera flies on.
    await scrollTo(0.96)
    await expect(chapter).toHaveAttribute('data-leaving', '')
  })

  test('fits each chapter into the screen, whatever its height', async ({ page, isMobile }) => {
    // A low laptop window, and a phone with its address bar showing.
    await page.setViewportSize(isMobile ? { width: 390, height: 664 } : { width: 1280, height: 620 })
    await visit(page, '/', { world: 1 })
    await expect(page.locator('html')).toHaveClass(/(^| )film( |$)/)
    await expect(page.locator('.chapter-held')).toHaveCount(6)
    const height = page.viewportSize()!.height
    for (const id of ['arrival', 'flavorai', 'flavorai-api', 'flavorgpt', 'sayso', 'build']) {
      const chapter = page.locator(`#${id}`)
      await chapter.evaluate((element) => {
        const top = element.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top: top + (element.getBoundingClientRect().height - window.innerHeight) * 0.6, behavior: 'instant' })
      })
      await expect(chapter).toHaveAttribute('data-answered', '')
      await page.waitForTimeout(900)
      const parts = await chapter.locator('.chapter-frame > *').evaluateAll(elements => elements
        .filter(element => getComputedStyle(element).display !== 'none')
        .map((element) => {
          const rect = element.getBoundingClientRect()
          return { part: element.className, top: Math.round(rect.top), bottom: Math.round(rect.bottom) }
        }))
      expect(parts.length, id).toBeGreaterThan(0)
      for (const part of parts) {
        // Under the header, and above the foot of the window.
        expect(part.top, `${id} ${part.part}`).toBeGreaterThanOrEqual(56)
        expect(part.bottom, `${id} ${part.part}`).toBeLessThanOrEqual(height + 1)
      }
      if (isMobile) {
        // On a phone the top of the screen is the formation's: the words start below it.
        const reserve = await chapter.evaluate(element => Number.parseFloat(getComputedStyle(element).getPropertyValue('--reserve')))
        expect(Math.min(...parts.map(part => part.top)), id).toBeGreaterThanOrEqual(Math.floor(height * reserve) - 2)
        // And the question is never squeezed small to make room.
        const size = await chapter.locator('.chapter-ask').evaluate(element => Number.parseFloat(getComputedStyle(element).fontSize))
        expect(size, id).toBeGreaterThanOrEqual(28)
      }
    }
  })

  test('puts what can be touched under the formation on a wide screen, and under the words on a phone', async ({ page, isMobile }) => {
    await visit(page, '/', { world: 1 })
    const chapter = page.locator('#flavorai')
    await chapter.evaluate((element) => {
      const top = element.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: top + (element.getBoundingClientRect().height - window.innerHeight) * 0.6, behavior: 'instant' })
    })
    await expect(chapter).toHaveAttribute('data-answered', '')
    await expect(chapter.getByRole('button', { name: 'Ask again' })).toBeVisible()
    const words = (await chapter.locator('.chapter-words').boundingBox())!
    const touch = (await chapter.locator('.chapter-touch').boundingBox())!
    if (isMobile) expect(touch.y).toBeGreaterThanOrEqual(words.y + words.height - 1)
    else expect(touch.x).toBeGreaterThan(words.x + words.width)
  })

  test('can be walked with the keyboard: a chapter reached by Tab shows itself whole', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a keyboard')
    await visit(page, '/', { world: 1 })
    const arrival = page.locator('#arrival')
    await expect(arrival).toHaveAttribute('data-answered', '', { timeout: 10_000 })
    await arrival.getByRole('link', { name: /Start a project/ }).focus()
    // The next stops are in the next chapter, which has not been scrolled to.
    await page.keyboard.press('Tab')
    const again = page.locator('#flavorai').getByRole('button', { name: 'Ask again' })
    await expect(again).toBeFocused()
    await expect(page.locator('#flavorai .chapter-touch')).toHaveCSS('opacity', '1')
    await expect(page.locator('#flavorai .chapter-ask')).toHaveCSS('opacity', '1')
    const box = (await again.boundingBox())!
    expect(box.y).toBeGreaterThan(0)
    expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height)
    // And it works from there.
    await page.keyboard.press('Enter')
    await expect(page.locator('#flavorai .verify-answers li[data-out]')).toHaveCount(1)
  })

  test('with reduced motion there is no film: plain sections and still frames', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await appStarted(page)
    await expect(page.locator('html')).toHaveAttribute('data-world', 'still')
    await expect(page.locator('html')).not.toHaveClass(/(^| )film( |$)/)
    await expect(page.locator('#arrival .yes')).toHaveText('Yes.')
    const still = page.locator('#arrival .still img')
    await expect.poll(() => still.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true)
  })
})
