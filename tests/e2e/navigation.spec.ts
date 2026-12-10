import { departuresBoard, listProducts } from '../../content'
import { expect, test, visit } from './support/helpers'

const rows = departuresBoard()

test.describe('the header', () => {
  test('leads home, to the brief, and to the menu', async ({ page }) => {
    await visit(page, '/about-us')
    const header = page.locator('header.top')
    await expect(header.getByRole('link', { name: 'YBX Labs home' })).toHaveAttribute('href', '/')
    await header.getByRole('link', { name: /^Start/ }).click()
    await expect(page).toHaveURL(/\/start$/)
    await expect(page.locator('.brief')).toBeVisible()
    await header.getByRole('link', { name: 'YBX Labs home' }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  test('has a skip link as the first stop for a keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a keyboard test')
    await visit(page, '/')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Skip to content' })
    await expect(skip).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('#main')).toBeFocused()
  })
})

test.describe('the departures board', () => {
  test('opens as a dialog, holds the keyboard, and closes with Escape', async ({ page }) => {
    await visit(page, '/')
    const opener = page.getByRole('button', { name: 'Menu' })
    await opener.click()
    const board = page.getByRole('dialog', { name: 'Menu' })
    await expect(board).toBeVisible()
    await expect(opener).toHaveAttribute('aria-expanded', 'true')
    await expect(board.getByRole('button', { name: 'Close' })).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.classList.contains('scroll-locked'))).toBe(true)

    // Shift+Tab from the first control wraps to the last, inside the board.
    await page.keyboard.press('Shift+Tab')
    expect(await page.evaluate(() => document.activeElement?.closest('.board') !== null)).toBe(true)

    await page.keyboard.press('Escape')
    await expect(board).toBeHidden()
    await expect(opener).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.classList.contains('scroll-locked'))).toBe(false)
  })

  test('has a row for everything, each with its true status', async ({ page }) => {
    await visit(page, '/')
    await page.getByRole('button', { name: 'Menu' }).click()
    const board = page.getByRole('dialog', { name: 'Menu' })
    const links = board.locator('.board-link')
    await expect(links).toHaveCount(rows.length)
    for (const [index, row] of rows.entries()) {
      await expect(links.nth(index)).toHaveAttribute('href', row.to)
      await expect(links.nth(index)).toHaveAccessibleName(`${row.name}. ${row.remark}. ${row.status}.`)
    }
    // Once the flaps have settled, each row spells its own name.
    await expect.poll(async () => (await links.nth(2).locator('.flaps').nth(1).textContent())?.replace(/\s+$/, '')).toBe(rows[2]!.name.toUpperCase())

    // Products with a public site of their own are "Live" and link out.
    const live = listProducts().filter(product => product.url)
    await expect(board.locator('.board-out')).toHaveCount(live.length)
    for (const product of live) {
      const out = board.locator(`.board-out[href="${product.url}"]`)
      await expect(out).toHaveAttribute('target', '_blank')
      await expect(out).toHaveAttribute('rel', /noopener/)
    }
  })

  test('goes where a row says, and closes behind it', async ({ page }) => {
    await visit(page, '/')
    await page.getByRole('button', { name: 'Menu' }).click()
    const board = page.getByRole('dialog', { name: 'Menu' })
    await board.getByRole('link', { name: /^Sayso\./ }).click()
    await expect(page).toHaveURL(/\/products\/sayso$/)
    await expect(board).toBeHidden()
    await expect(page.locator('h1')).toContainText('rental agreement')

    await page.getByRole('button', { name: 'Menu' }).click()
    await expect(board.locator('.board-link[aria-current="page"]')).toHaveAttribute('href', '/products/sayso')
    await board.getByRole('link', { name: /^Careers\./ }).click()
    await expect(page).toHaveURL(/\/careers$/)
  })

  test('fits a phone without scrolling sideways', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'a phone test')
    await visit(page, '/')
    await page.getByRole('button', { name: 'Menu' }).click()
    const board = page.getByRole('dialog', { name: 'Menu' })
    await expect(board).toBeVisible()
    await page.waitForTimeout(600)
    expect(await board.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
    // The remark column is left out on a phone; name and status stay.
    await expect(board.locator('.board-link').first().locator('.flaps.board-wide')).toBeHidden()
    await expect(board.locator('.board-link').first().locator('.board-status')).toBeVisible()
  })
})

test.describe('addresses', () => {
  test('pages and services that are gone lead somewhere that answers', async ({ request }) => {
    const moved: [string, string][] = [
      ['/pricing', '/start'],
      ['/engagement-models', '/start'],
      ['/trust', '/about-us'],
      ['/products', '/#flavorai'],
      ['/services', '/#build'],
      ['/services/development', '/#build'],
      ['/services/consulting', '/#build'],
      ['/services/corporate-workshops-and-trainings', '/#build'],
      ['/services/flavorai', '/products/flavorai'],
      ['/services/web3.0', '/services/web3'],
      ['/contact', '/contact-us'],
      ['/about', '/about-us'],
    ]
    for (const [from, to] of moved) {
      const response = await request.get(from, { maxRedirects: 0 })
      expect(response.status(), from).toBe(301)
      expect(response.headers().location, from).toBe(to)
    }
    const pay = await request.get('/pay', { maxRedirects: 0 })
    expect(pay.status()).toBe(302)
    expect(pay.headers().location).toBe('/payment')
  })

  test('a link to a chapter of the home page lands on that chapter', async ({ page }) => {
    await visit(page, '/services/consulting')
    await expect(page).toHaveURL(/\/#build$|\/\?world=0#build$|#build/)
    await expect(page.locator('#build')).toBeInViewport()
  })

  test('the files for search engines and assistants are in order', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text()
    for (const path of ['/products/sayso', '/services/ai-ml', '/about-us', '/careers', '/start', '/privacy-policy']) expect(sitemap).toContain(`${path}</loc>`)
    for (const gone of ['/trust', '/engagement-models', '/services/consulting', '/pricing']) expect(sitemap).not.toContain(`${gone}</loc>`)

    const robots = await (await request.get('/robots.txt')).text()
    expect(robots).toMatch(/^Disallow: \/$/m)

    const llms = await (await request.get('/llms.txt')).text()
    expect(llms).toMatch(/^# YBX Labs/)
    expect(llms).toContain('/products/flavorgpt')
    expect(llms).not.toMatch(/Consulting|Workshops|pricing/i)

    const security = await (await request.get('/.well-known/security.txt')).text()
    expect(security).toContain('Contact: mailto:hi@ybxlabs.com')
  })
})

test.describe('the foot of the page', () => {
  test('links to the policies, the mailbox and the public profiles', async ({ page }) => {
    await visit(page, '/about-us')
    const foot = page.locator('footer.foot')
    await expect(foot.getByRole('link', { name: 'hi@ybxlabs.com' })).toHaveAttribute('href', 'mailto:hi@ybxlabs.com')
    for (const [name, href] of [['Privacy', '/privacy-policy'], ['Terms', '/terms-conditions'], ['Refunds', '/refund-policy']] as const) {
      await expect(foot.getByRole('link', { name, exact: true })).toHaveAttribute('href', href)
    }
    await expect(foot.getByRole('link', { name: /GitHub/ })).toHaveAttribute('rel', /noopener/)
    await expect(foot).not.toContainText(/\+91|Gujarat/)
  })
})
