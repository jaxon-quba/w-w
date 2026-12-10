import { expect, test, visit } from './support/helpers'

test.describe('the product scenes', () => {
  test('FlavorAI API: a task chooses its own route, and a model can be pinned', async ({ page }) => {
    await visit(page, '/products/flavorai-api')
    const scene = page.locator('.router')
    await scene.scrollIntoViewIfNeeded()
    const code = scene.locator('pre code')

    await scene.getByRole('button', { name: 'Answer a customer' }).click()
    await expect(scene.locator('.router-result')).toContainText('llama-3 via Azure AI')
    await expect(scene.locator('.router-result')).toContainText('routed for latency')
    await expect(code).toContainText('"model": "llama-3"')
    await expect(code).toContainText('Where is my order #48213?')

    await scene.getByRole('button', { name: 'Review a contract' }).click()
    await expect(code).toContainText('"model": "gpt-5.5"')

    await scene.getByRole('button', { name: 'Tag 10,000 tickets' }).click()
    await expect(scene.locator('.router-result')).toContainText('routed for cost')
    await expect(code).toContainText('"model": "deepseek-r1"')

    await scene.getByRole('button', { name: /^mistral/ }).click()
    await expect(scene.locator('.router-result')).toContainText('Pinned by you')
    await expect(code).toContainText('"model": "mistral"')
    await expect(scene.locator('.router-result')).toContainText('(simulated)')
  })

  test('FlavorAI: the answer that disagrees is held back', async ({ page }) => {
    await visit(page, '/products/flavorai')
    const scene = page.locator('.scene').first()
    await scene.scrollIntoViewIfNeeded()
    await expect(scene.getByText('60 days\' written notice').last()).toBeVisible({ timeout: 15_000 })
    await expect(scene.getByText(/2 of 3 models agree/)).toBeVisible({ timeout: 15_000 })
  })

  test('FlavorGPT: the workspace tabs show real screens, by click and by keyboard', async ({ page }) => {
    await visit(page, '/products/flavorgpt')
    const tabs = page.getByRole('tablist', { name: 'Parts of the FlavorGPT workspace' })
    await tabs.scrollIntoViewIfNeeded()
    const panel = page.getByRole('tabpanel')

    await expect(tabs.getByRole('tab', { name: 'Chat' })).toHaveAttribute('aria-selected', 'true')
    await tabs.getByRole('tab', { name: 'Knowledge' }).click()
    await expect(tabs.getByRole('tab', { name: 'Knowledge' })).toHaveAttribute('aria-selected', 'true')
    await expect(panel.getByRole('img', { name: /Create Knowledge base/ })).toBeVisible()

    await page.keyboard.press('ArrowRight')
    await expect(tabs.getByRole('tab', { name: 'Your models' })).toHaveAttribute('aria-selected', 'true')
    await expect(tabs.getByRole('tab', { name: 'Your models' })).toBeFocused()
    await expect(panel.getByRole('img', { name: /Create Model/ })).toBeVisible()
  })

  test('Sayso: a signature drawn on the pad seals into its own fingerprint', async ({ page }) => {
    await visit(page, '/products/sayso')
    const scene = page.locator('.sayso')
    await scene.scrollIntoViewIfNeeded()

    await scene.getByRole('button', { name: /Sign$/ }).click()
    const pad = scene.getByLabel('Signature pad. Draw your signature here.')
    await expect(pad).toBeVisible()
    await expect(scene.getByRole('button', { name: 'Clear' })).toBeDisabled()

    // The pad's own picture is as sharp as the screen, not a stretched default.
    const inkedPixels = () => pad.evaluate((canvas: HTMLCanvasElement) => {
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
      let inked = 0
      for (let index = 3; index < data.length; index += 4) if (data[index]! > 0) inked++
      return inked
    })
    await expect.poll(() => pad.evaluate((canvas: HTMLCanvasElement) => canvas.width / canvas.getBoundingClientRect().width)).toBeGreaterThanOrEqual(0.99)
    expect(await inkedPixels()).toBe(0)

    // Hovering first waits until the pad has stopped moving into place.
    await pad.hover({ position: { x: 30, y: 60 } })
    const box = (await pad.boundingBox())!
    await page.mouse.down()
    for (let step = 1; step <= 12; step++) {
      await page.mouse.move(
        box.x + 30 + step * ((box.width - 60) / 12),
        box.y + 60 + Math.sin(step * 1.3) * 25,
      )
    }
    await page.mouse.up()
    await expect(scene.getByRole('button', { name: 'Clear' })).toBeEnabled()
    expect(await inkedPixels()).toBeGreaterThan(200)

    await scene.getByRole('button', { name: 'Seal it' }).click()
    await expect(scene.getByText('Signed 09:14')).toBeVisible()
    const fingerprint = scene.locator('.phone-fingerprint code')
    await expect(fingerprint).toHaveText(/^[0-9a-f]{4}( [0-9a-f]{4}){3}$/)
    await expect(fingerprint).not.toHaveText('c555 4fb2 45db 7840')
    await expect(scene.getByRole('list', { name: 'What one signature leaves behind' })).toBeVisible()

    await scene.getByRole('button', { name: 'Replay' }).click()
    await expect(scene.locator('.sayso-step.is-active')).toContainText('Send')
  })
})

test.describe('the home page', () => {
  test('draws the hero in WebGL, with the poster underneath', async ({ page, isMobile }) => {
    await visit(page, '/')
    const hero = page.locator('.hero')
    await expect(hero.locator('.hero-poster path').first()).toBeAttached()
    await expect(hero.locator('.hero-scene')).toHaveClass(/is-live/)
    expect(await hero.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.width)).toBeGreaterThan(300)

    await expect(hero.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(hero.locator('[data-brief-open]')).toBeVisible()
    if (!isMobile) await expect(hero.locator('[data-brief-open]')).toBeInViewport()
  })

  test('with reduced motion: no WebGL, no smooth scrolling, everything visible at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await visit(page, '/')

    await expect(page.locator('.hero-scene')).not.toHaveClass(/is-live/)
    await expect(page.locator('.hero-poster path').first()).toBeAttached()
    expect(await page.evaluate(() => document.documentElement.classList.contains('lenis'))).toBe(false)

    // Nothing waits for an animation: content far down the page is already at full opacity.
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('main [data-reveal], main [data-split] .split-word > span')]
        .filter(element => Number(getComputedStyle(element).opacity) < 1 || getComputedStyle(element).transform !== 'none').length)
    expect(hidden).toBe(0)
  })

  test('the line is drawn as the page is read', async ({ page }) => {
    await visit(page, '/')
    const line = page.locator('.spine path.spine-path')
    await expect(line).toBeAttached()
    const drawn = () => line.evaluate(path => Number(path.getAttribute('stroke-dasharray')?.split(' ')[0] ?? 0))
    const before = await drawn()
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight * 0.5, behavior: 'instant' }))
    await expect.poll(drawn).toBeGreaterThan(before + 500)
    expect(await page.locator('[data-spine-node].is-reached').count()).toBeGreaterThan(0)
  })

  test('shows live products as proof, each with the public page to check it on', async ({ page }) => {
    await visit(page, '/')
    const cards = page.locator('.proof-live .proof-card')
    await expect(cards).toHaveCount(2)
    await expect(cards.nth(0).getByRole('link', { name: /Check it at sayso\.ybxlabs\.com/ })).toHaveAttribute('href', 'https://sayso.ybxlabs.com/')
    await expect(cards.nth(1).getByRole('link', { name: /Check it at flavor-ai\.tech/ })).toHaveAttribute('href', 'https://flavor-ai.tech/')
    await expect(cards.nth(0).getByRole('link', { name: 'About Sayso' })).toHaveAttribute('href', '/products/sayso')

    // Nothing on the page is a placeholder.
    await expect(page.getByText(/\bSample\b|Placeholder name/)).toHaveCount(0)
  })
})
