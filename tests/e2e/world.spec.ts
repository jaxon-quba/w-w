import sharp from 'sharp'
import { expect, test, visit } from './support/helpers'

/**
 * The world itself: that it starts, draws something, says so in the status
 * line, and gives way to still frames where it should. How it looks is
 * judged by eye, from the still frames in public/world/.
 */
test.describe('the world', () => {
  test('starts, draws, and reports itself in the status line', async ({ page, isMobile }) => {
    await visit(page, '/', { world: 1 })
    await expect(page.locator('html')).toHaveAttribute('data-world', 'live', { timeout: 20_000 })
    await expect(page.locator('.world')).toHaveCSS('opacity', '1', { timeout: 5000 })
    await page.waitForTimeout(1200)

    // The canvas is not one flat colour: the floor, its markings and the flock are on it.
    const shot = await page.locator('.world-canvas').screenshot()
    const { channels } = await sharp(shot).stats()
    expect(Math.max(...channels.map(channel => channel.stdev))).toBeGreaterThan(2)

    if (!isMobile) {
      const status = page.locator('.status').first()
      await expect(status).toContainText('Live')
      await expect(status).toContainText(/\d+ darts/)
      await expect(status).toContainText(/Light \d+°/)
    }
  })

  test('is not started when asked not to be; still frames stand in', async ({ page }) => {
    await visit(page, '/products/flavorai-api')
    await expect(page.locator('html')).toHaveAttribute('data-world', 'still')
    const still = page.locator('.still img').first()
    await expect.poll(() => still.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true)
    await expect(page.locator('.still').first()).toHaveCSS('opacity', '1')
  })

  test('stays behind the home page, and scrolls away with the first screen of any other', async ({ page }) => {
    await visit(page, '/', { world: 1 })
    await expect(page.locator('html')).toHaveAttribute('data-world', 'live', { timeout: 20_000 })
    await expect(page.locator('.world')).toHaveCSS('position', 'fixed')

    await visit(page, '/products/sayso', { world: 1 })
    await expect(page.locator('html')).toHaveAttribute('data-world', 'live', { timeout: 20_000 })
    await expect(page.locator('.world')).toHaveCSS('position', 'absolute')
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
    const top = await page.locator('.world').evaluate(element => element.getBoundingClientRect().bottom)
    expect(top).toBeLessThan(await page.evaluate(() => window.innerHeight))
  })

  test('is not drawn behind a policy, and comes back afterwards', async ({ page }) => {
    await visit(page, '/about-us', { world: 1 })
    await expect(page.locator('html')).toHaveAttribute('data-world', 'live', { timeout: 20_000 })
    await page.locator('footer.foot').getByRole('link', { name: 'Privacy' }).click()
    await expect(page).toHaveURL(/\/privacy-policy$/)
    await expect(page.locator('html')).toHaveAttribute('data-covered', '')
    await expect(page.locator('.world')).toBeHidden()
    await page.goBack()
    await expect(page.locator('html')).not.toHaveAttribute('data-covered', '')
    await expect(page.locator('.world')).toBeVisible()
  })

  test('the sound switch turns sound on and off, and is off to begin with', async ({ page, isMobile }) => {
    await visit(page, '/')
    if (isMobile) await page.getByRole('button', { name: 'Menu' }).click()
    const sound = page.getByRole('button', { name: /^Sound/ }).first()
    await expect(sound).toHaveAttribute('aria-pressed', 'false')
    await expect(sound).toContainText('Sound off')
    await sound.click()
    await expect(sound).toHaveAttribute('aria-pressed', 'true')
    await expect(sound).toContainText('Sound on')
    expect(await page.evaluate(() => localStorage.getItem('ybx:sound'))).toBe('1')
    await sound.click()
    await expect(sound).toHaveAttribute('aria-pressed', 'false')
  })
})
