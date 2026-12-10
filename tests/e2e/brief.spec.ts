import type { Page } from '@playwright/test'
import { expect, expectWebhook, pauseLikeAPerson, receivedFrom, REFERENCE, test, uniqueEmail, visit } from './support/helpers'

/** The brief, wherever it is shown: in the overlay or on the /start page. */
const briefIn = (page: Page) => page.locator('.brief')

test.describe('starting a project', () => {
  test('a brief sent from a service page reaches the backend, signed', async ({ page }) => {
    const email = uniqueEmail('brief')
    await visit(page, '/services/web3?utm_source=newsletter&utm_campaign=launch')

    await page.locator('main [data-brief-open]').first().click()
    const dialog = page.getByRole('dialog', { name: 'Start a project' })
    await expect(dialog).toBeVisible()
    const brief = briefIn(page)

    // Step 1: the page's own service is already chosen.
    await expect(brief.getByRole('button', { name: 'Web3', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await brief.getByRole('button', { name: 'AI and ML', exact: true }).click()
    await brief.getByTestId('brief-next').click()

    // Step 2
    await expect(brief.getByRole('heading', { name: 'Where are you now?' })).toBeFocused()
    await brief.getByText('Planned and specified', { exact: true }).click()
    await brief.getByLabel(/What are you building/).fill('A settlement contract with an audit before mainnet.')
    await brief.getByTestId('brief-next').click()

    // Step 3
    await expect(brief.getByRole('heading', { name: 'Engagement and timing' })).toBeFocused()
    await brief.getByText('A dedicated team', { exact: true }).click()
    await brief.getByText('Within 1 to 3 months', { exact: true }).click()
    await brief.getByTestId('brief-next').click()

    // Step 4
    await brief.getByLabel('Name').fill('Asha Verma')
    await brief.getByLabel('Work email').fill(email)
    await brief.getByLabel(/Company/).fill('Northwind Logistics')
    await pauseLikeAPerson(page)
    await brief.getByRole('button', { name: 'Send brief' }).click()

    const reference = brief.getByTestId('brief-reference')
    await expect(reference).toHaveText(REFERENCE)
    await expect(brief.getByRole('heading', { name: 'We have your brief.' })).toBeVisible()
    await expect(brief.getByRole('link', { name: /Message us on Telegram/ })).toHaveAttribute('href', /t\.me\/.+YBX-/)
    await expect(brief.getByRole('link', { name: 'Email us' })).toHaveAttribute('href', /^mailto:hi@ybxlabs\.com\?subject=Project%20brief%20YBX-/)

    const { body } = await expectWebhook(email)
    expect(body.id).toBe(await reference.textContent())
    expect(body).toMatchObject({
      type: 'project',
      contact: { name: 'Asha Verma', email, company: 'Northwind Logistics' },
      details: {
        services: ['web3', 'ai-ml'],
        stage: 'Planned and specified',
        engagement: 'A dedicated team',
        timeline: 'Within 1 to 3 months',
        message: 'A settlement contract with an audit before mainnet.',
      },
      source: { page: '/services/web3?utm_source=newsletter&utm_campaign=launch', utm: { source: 'newsletter', campaign: 'launch' } },
    })

    // The draft is gone once the brief is sent.
    expect(await page.evaluate(() => localStorage.getItem('ybx:brief:v1'))).toBeNull()
  })

  test('a product button sends a request for that product', async ({ page }) => {
    const email = uniqueEmail('product')
    await visit(page, '/products/flavorai-api')

    await page.locator('main').getByRole('link', { name: 'Request access' }).first().click()
    const brief = briefIn(page)
    await expect(brief.getByRole('button', { name: 'FlavorAI API', exact: true })).toHaveAttribute('aria-pressed', 'true')

    for (let step = 0; step < 3; step++) await brief.getByTestId('brief-next').click()
    await brief.getByLabel('Name').fill('Kofi Mensah')
    await brief.getByLabel('Work email').fill(email)
    await pauseLikeAPerson(page)
    await brief.getByRole('button', { name: 'Send brief' }).click()
    await expect(brief.getByTestId('brief-reference')).toHaveText(REFERENCE)

    const { body } = await expectWebhook(email)
    expect(body).toMatchObject({ type: 'product', details: { product: 'flavorai-api', services: ['flavorai-api'] } })
  })

  test('the brief asks for what is missing, one step at a time', async ({ page }) => {
    await visit(page, '/start')
    const brief = briefIn(page)

    await brief.getByTestId('brief-next').click()
    await expect(brief.getByRole('alert')).toContainText('Choose at least one')
    await expect(brief.getByText('Step 1 of 4')).toBeVisible()

    await brief.getByRole('button', { name: 'Not sure yet', exact: true }).click()
    await expect(brief.getByRole('alert')).toHaveCount(0)
    for (let step = 0; step < 3; step++) await brief.getByTestId('brief-next').click()

    await brief.getByLabel('Work email').fill('not-an-address')
    await brief.getByRole('button', { name: 'Send brief' }).click()
    await expect(brief.getByText('Tell us your name.')).toBeVisible()
    await expect(brief.getByText('Enter a valid email address.')).toBeVisible()
    await expect(brief.getByLabel('Name')).toHaveAttribute('aria-invalid', 'true')

    // Going back keeps the answers.
    await brief.getByRole('button', { name: 'Back' }).click()
    await brief.getByRole('button', { name: /Step 1/ }).click()
    await expect(brief.getByRole('button', { name: 'Not sure yet', exact: true })).toHaveAttribute('aria-pressed', 'true')
  })

  test('a draft is kept if the visitor leaves and comes back', async ({ page }) => {
    await visit(page, '/start')
    const brief = briefIn(page)

    await brief.getByRole('button', { name: 'Consulting', exact: true }).click()
    await brief.getByTestId('brief-next').click()
    await brief.getByLabel(/What are you building/).fill('A second opinion on our architecture.')
    await expect.poll(() => page.evaluate(() => localStorage.getItem('ybx:brief:v1') ?? '')).toContain('second opinion')

    await visit(page, '/start')
    await expect(brief.getByText('We kept your draft from last time.')).toBeVisible()
    await expect(brief.getByRole('button', { name: 'Consulting', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await brief.getByTestId('brief-next').click()
    await expect(brief.getByLabel(/What are you building/)).toHaveValue('A second opinion on our architecture.')

    await brief.getByRole('button', { name: 'Back' }).click()
    await brief.getByRole('button', { name: 'Start over' }).click()
    await expect(brief.getByRole('button', { name: 'Consulting', exact: true })).toHaveAttribute('aria-pressed', 'false')
  })

  test('if the server cannot take a brief, the visitor is given other ways to send it', async ({ page }) => {
    const email = uniqueEmail('offline')
    await page.route('**/api/inquiries', route => route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ ok: false, error: 'unavailable', message: 'We could not receive your message just now. Please contact us directly.' }),
    }))
    await visit(page, '/start?interest=development')
    const brief = briefIn(page)

    await expect(brief.getByRole('button', { name: 'Development', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await brief.getByTestId('brief-next').click()
    await brief.getByLabel(/What are you building/).fill('A customer portal.')
    await brief.getByTestId('brief-next').click()
    await brief.getByTestId('brief-next').click()
    await brief.getByLabel('Name').fill('Mina Okafor')
    await brief.getByLabel('Work email').fill(email)
    await brief.getByRole('button', { name: 'Send brief' }).click()

    const failure = brief.getByRole('alert').filter({ hasText: 'could not receive' })
    await expect(failure).toBeVisible()
    await expect(failure.getByRole('link', { name: 'Send by email' })).toHaveAttribute('href', /^mailto:.+A%20customer%20portal/)
    await expect(failure.getByRole('link', { name: 'Send on Telegram' })).toHaveAttribute('href', /t\.me/)

    // Nothing the visitor typed is lost.
    await expect(brief.getByLabel('Name')).toHaveValue('Mina Okafor')
    await expect(brief.getByLabel('Work email')).toHaveValue(email)
    expect(await receivedFrom(email)).toHaveLength(0)
  })

  test('the overlay closes with Escape and hands focus back', async ({ page, isMobile }) => {
    await visit(page, '/engagement-models')
    const opener = isMobile
      ? page.locator('main [data-brief-open]').first()
      : page.locator('header').getByRole('link', { name: 'Start a project' })
    await opener.click()

    const dialog = page.getByRole('dialog', { name: 'Start a project' })
    await expect(dialog).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.classList.contains('scroll-locked'))).toBe(true)

    // Focus stays inside the overlay.
    for (let presses = 0; presses < 25; presses++) {
      await page.keyboard.press('Tab')
      expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.classList.contains('scroll-locked'))).toBe(false)
  })

  test('on a phone, the action bar keeps the brief within reach', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phones only')
    await visit(page, '/products/flavorgpt')
    const bar = page.locator('.action-bar')
    await expect(bar).not.toHaveClass(/is-visible/)

    // Past the first screen, in a stretch of the page with no brief button of its own.
    await page.evaluate(() => {
      const target = document.querySelector('.scene')!
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: 'instant' })
    })
    await expect(bar).toHaveClass(/is-visible/)
    await expect(bar.getByRole('link', { name: 'Email us' })).toHaveAttribute('href', 'mailto:hi@ybxlabs.com')

    await bar.getByRole('link', { name: 'Start a project' }).click()
    await expect(page.getByRole('dialog', { name: 'Start a project' })).toBeVisible()
    await expect(bar).not.toHaveClass(/is-visible/)
  })

  test('the brief buttons are real links, so they work before scripts load', async ({ request }) => {
    const html = await (await request.get('/services/ai-ml')).text()
    expect(html).toMatch(/<a[^>]+href="\/start\?type=project&amp;interest=ai-ml"[^>]+data-brief-open/)
  })
})

test('on a phone, the action bar stays out of the way of a form', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phones only')
  await visit(page, '/contact-us')
  const bar = page.locator('.action-bar')

  await page.getByRole('textbox', { name: 'Message' }).scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: 'Send message' }).scrollIntoViewIfNeeded()
  await expect(bar).not.toHaveClass(/is-visible/)

  // Nothing covers the button that sends the form.
  const covered = await page.getByRole('button', { name: 'Send message' }).evaluate((button) => {
    const box = button.getBoundingClientRect()
    const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
    return !(top === button || button.contains(top))
  })
  expect(covered).toBe(false)
})

test('on a phone, the action bar starts afresh on each page', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phones only')
  await visit(page, '/')
  const bar = page.locator('.action-bar')

  // Leave the home page while one of its own brief buttons is on screen (so the bar is hidden).
  // The header hides while scrolling down, so nudge back up to bring the menu button out.
  const header = page.locator('header.site-header')
  await page.locator('main [data-brief-open]').nth(1).evaluate(button => button.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(header).toHaveClass(/is-hidden/)
  await page.evaluate(() => window.scrollBy({ top: -40, behavior: 'instant' }))
  await expect(header).not.toHaveClass(/is-hidden/)
  await expect(bar).not.toHaveClass(/is-visible/)
  await page.getByRole('button', { name: 'Open menu' }).click()
  const menu = page.getByRole('dialog', { name: 'Menu' })
  await menu.getByRole('button', { name: /Services/ }).click()
  await menu.getByRole('link', { name: /^Web3/ }).click()
  await expect(page).toHaveURL(/\/services\/web3$/)
  // The address changes before the page does; wait for the new page itself.
  await expect(page.locator('.service-figure')).toBeVisible()
  await expect(menu).toBeHidden()

  // On the new page, well below its own buttons, the bar is back.
  await expect.poll(async () => {
    await page.evaluate(() => window.scrollTo({ top: 1400, behavior: 'instant' }))
    return bar.getAttribute('class')
  }).toMatch(/is-visible/)

  // And it knows which page it is on: the brief opens with this service already chosen.
  await bar.getByRole('link', { name: 'Start a project' }).click()
  await expect(page.locator('.brief').getByRole('button', { name: 'Web3', exact: true })).toHaveAttribute('aria-pressed', 'true')
})
