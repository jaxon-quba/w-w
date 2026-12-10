import { expect, expectNoSidewaysScroll, test, visit, watchForProblems } from './support/helpers'

/**
 * The payment pages keep the logic they had on the previous site; only their
 * look changed. These tests check that they still load and still behave at
 * the edges that need no gateway account. Real payments are not tested here.
 */
test.describe('the payment pages', () => {
  test('the payment page loads with the amount form, and is kept out of search', async ({ page }) => {
    const problems = watchForProblems(page)
    const response = await visit(page, '/payment')
    expect(response?.status()).toBe(200)
    expect(response?.headers()['x-robots-tag']).toContain('noindex')

    await expect(page.getByRole('heading', { name: 'Create Payment' })).toBeVisible()
    const amount = page.getByRole('spinbutton', { name: 'Amount' })
    await expect(amount).toBeVisible()
    const proceed = page.getByRole('button', { name: 'Proceed to Payment' })
    await expect(proceed).toBeDisabled()
    await amount.fill('1500')
    await expect(amount).toHaveValue('1500')
    await expect(proceed).toBeEnabled()

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await expect(page.getByRole('link', { name: /Refund/ }).first()).toBeVisible()
    // The form opens in US dollars, and offers no shortcut amounts.
    await expect(page.locator('.currency-symbol').first()).toHaveText('$')
    await expect(page.locator('.quick-amounts')).toBeHidden()
    await expectNoSidewaysScroll(page)
    expect(problems.filter(problem => !problem.includes('challenges.cloudflare.com'))).toEqual([])
  })

  test('/pay still leads to the payment page', async ({ page }) => {
    await page.goto('/pay')
    await expect(page).toHaveURL(/\/payment$/)
    await expect(page.getByRole('heading', { name: 'Create Payment' })).toBeVisible()
  })

  test('the amount, currency picker and preview fit a 320px phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 690 })
    await visit(page, '/payment')
    await page.evaluate(() => document.fonts.ready)
    await expectNoSidewaysScroll(page)
    await page.locator('.currency-select-display').click()
    await expect(page.locator('.currency-search-input')).toBeVisible()
    await expectNoSidewaysScroll(page)
    await page.locator('.currency-search-input').fill('USD')
    await page.locator('.currency-option').filter({ hasText: 'USD' }).click()
    await page.getByRole('spinbutton', { name: 'Amount' }).fill('125')
    await expect(page.locator('.preview-amount')).toContainText('125')
    await expectNoSidewaysScroll(page)
  })

  test('a payment link with an amount opens the gateway choice', async ({ page }) => {
    await page.goto('/payment/2500')
    await expect(page).toHaveURL(/\/payment\/(2500|gateway-selection)/)
    await expect(page.locator('body.payment-page')).toBeVisible()
    await expect(page.locator('body')).toContainText(/2,?500/)
  })

  // The payment pages keep their own older styles underneath. If the class that restyles them
  // arrived after the page was drawn, the pay button would show in its old blue and fade to the
  // site's color, which Safari makes visible.
  test('the payment pages are restyled before they are first drawn', async ({ page }) => {
    await page.addInitScript(() => {
      new MutationObserver((_, observer) => {
        if (!document.querySelector('.payment-layout')) return
        Object.assign(window, { paymentStyledAtFirstRender: document.body.classList.contains('payment-page') })
        observer.disconnect()
      }).observe(document, { childList: true, subtree: true })
    })
    await page.goto('/payment/150USD')
    const pay = page.getByRole('button', { name: /^Pay / })
    await expect(pay).toBeVisible()
    expect(await page.evaluate(() => (window as { paymentStyledAtFirstRender?: boolean }).paymentStyledAtFirstRender)).toBe(true)
    await expect(pay).toHaveCSS('background-color', 'rgb(107, 26, 42)')
  })

  test('the payment routes refuse to work without gateway keys, without leaking why', async ({ request }) => {
    const response = await request.post('/api/payment/create-order', { data: { amount: 100, currency: 'INR' }, failOnStatusCode: false })
    expect(response.status()).toBeGreaterThanOrEqual(400)
    const text = await response.text()
    expect(text).not.toMatch(/at .+\.(m?js|ts):\d+/)
  })
})
