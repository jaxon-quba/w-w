import { expect, expectWebhook, pauseLikeAPerson, receivedFrom, REFERENCE, test, uniqueEmail, visit } from './support/helpers'

/**
 * The brief: one sheet. It is the last chapter of the home page and the
 * /start page; every "Start a project" button leads to it.
 */
test.describe('the brief', () => {
  test('says what is missing, then goes to the backend, signed, and leaves a reference', async ({ page }) => {
    const email = uniqueEmail('brief')
    await visit(page, '/start?utm_source=newsletter&utm_campaign=launch')
    const brief = page.locator('.brief')
    const send = brief.getByTestId('brief-send')

    await send.click()
    await expect(brief.getByText('Choose at least one.')).toBeVisible()
    await expect(brief.getByText('Tell us your name.')).toBeVisible()
    await expect(brief.getByText('Enter a valid email address.')).toBeVisible()

    await brief.getByRole('button', { name: 'Web3', exact: true }).click()
    await brief.getByRole('button', { name: 'FlavorAI', exact: true }).click()
    await brief.getByLabel(/In a sentence or two/).fill('A settlement contract with an audit before mainnet.')
    await brief.getByLabel('Name').fill('Asha Verma')
    await brief.getByLabel('Work email').fill(email)
    await brief.getByLabel(/Company/).fill('Northwind Logistics')
    await pauseLikeAPerson(page)
    await send.click()

    const reference = brief.getByTestId('brief-reference')
    await expect(reference).toHaveText(REFERENCE, { timeout: 15_000 })
    // The answer on this page is the visitor's: it is given when the sheet is sent.
    await expect(page.locator('main .yes')).toHaveAttribute('data-said', '')
    await expect(brief.getByRole('link', { name: /Message us on Telegram/ })).toHaveAttribute('href', /t\.me\/.+YBX-/)
    await expect(brief.getByRole('link', { name: 'Email us' })).toHaveAttribute('href', /^mailto:hi@ybxlabs\.com\?subject=Project%20brief%20YBX-/)

    const { body } = await expectWebhook(email)
    expect(body.id).toBe(await reference.textContent())
    expect(body).toMatchObject({
      type: 'project',
      contact: { name: 'Asha Verma', email, company: 'Northwind Logistics' },
      details: { services: ['web3', 'flavorai'], message: 'A settlement contract with an audit before mainnet.' },
      source: { page: expect.stringContaining('/start'), utm: { source: 'newsletter', campaign: 'launch' } },
    })

    // The visitor now has a dart of their own, remembered for the next visit.
    const remembered = await page.evaluate(() => JSON.parse(localStorage.getItem('ybx:dart') ?? 'null'))
    expect(remembered?.reference).toBe(body.id)
  })

  test('opens with a product or service already chosen when the link says so', async ({ page }) => {
    await visit(page, '/products/flavorai-api')
    await page.locator('main').getByRole('link', { name: 'Request access' }).click()
    await expect(page).toHaveURL(/\/start\?interest=flavorai-api$/)
    const brief = page.locator('.brief')
    await expect(brief.getByRole('button', { name: 'FlavorAI API', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(brief.getByRole('button', { name: 'Sayso', exact: true })).toHaveAttribute('aria-pressed', 'false')

    await visit(page, '/services/open-source')
    await page.locator('main').getByRole('link', { name: /Start a project/ }).click()
    await expect(page).toHaveURL(/\/start\?interest=open-source$/)
    await expect(page.locator('.brief').getByRole('button', { name: 'Open source', exact: true })).toHaveAttribute('aria-pressed', 'true')
  })

  test('is the last chapter of the home page, and works from there', async ({ page }) => {
    const email = uniqueEmail('home')
    await visit(page, '/')
    const brief = page.locator('#start .brief')
    await brief.scrollIntoViewIfNeeded()
    await brief.getByRole('button', { name: 'Not sure yet', exact: true }).click()
    await brief.getByLabel('Name').fill('Kofi Mensah')
    await brief.getByLabel('Work email').fill(email)
    await pauseLikeAPerson(page)
    await brief.getByTestId('brief-send').click()
    await expect(brief.getByTestId('brief-reference')).toHaveText(REFERENCE, { timeout: 15_000 })
    const { body } = await expectWebhook(email)
    expect(body).toMatchObject({ type: 'project', details: { services: ['not-sure'] }, source: { page: expect.stringMatching(/^\//) } })
  })

  test('folds and flies when the world is running, and still leaves the reference', async ({ page, isMobile }) => {
    const email = uniqueEmail('fold')
    await visit(page, '/start', { world: 1 })
    const brief = page.locator('.brief')
    await brief.getByRole('button', { name: 'Sayso', exact: true }).click()
    await brief.getByLabel('Name').fill('Lena Fischer')
    await brief.getByLabel('Work email').fill(email)
    await pauseLikeAPerson(page)
    await brief.getByTestId('brief-send').click()
    // The sheet becomes blank paper in pieces, folds, and is gone.
    await expect(brief.locator('.fold')).toBeAttached({ timeout: 15_000 })
    await expect(brief.getByTestId('brief-reference')).toHaveText(REFERENCE, { timeout: 15_000 })
    await expect(brief.locator('.fold')).toHaveCount(0)
    await expectWebhook(email)

    // The sender's dart stays in the flock: a later visit finds it, and the readings name it.
    const reference = (await brief.getByTestId('brief-reference').textContent())!.trim()
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('ybx:dart') ?? '{}').reference)).toBe(reference)
    await visit(page, '/about-us', { world: 1 })
    // On a phone the readings are in the menu.
    if (isMobile) await page.getByRole('button', { name: 'Menu' }).click()
    const readings = isMobile ? page.getByRole('dialog', { name: 'Menu' }) : page.getByRole('complementary', { name: 'Readings' })
    await expect(readings.getByText(`Your dart ${reference}`)).toBeVisible()
  })

  test('keeps what was typed and offers direct contact when the server cannot take it', async ({ page }) => {
    await page.route('**/api/inquiries', route => route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ ok: false, error: 'unavailable', message: 'We could not take your message just now.' }),
    }))
    await visit(page, '/start')
    const brief = page.locator('.brief')
    await brief.getByRole('button', { name: 'AI and ML', exact: true }).click()
    await brief.getByLabel(/In a sentence or two/).fill('An assistant over our contracts.')
    await brief.getByLabel('Name').fill('Mira Chen')
    await brief.getByLabel('Work email').fill('mira@example.com')
    await pauseLikeAPerson(page)
    await brief.getByTestId('brief-send').click()

    await expect(brief.getByRole('alert')).toContainText('We could not take your brief just now.')
    await expect(brief.getByLabel('Name')).toHaveValue('Mira Chen')
    const mail = brief.getByRole('link', { name: /Email it/ })
    await expect(mail).toHaveAttribute('href', /^mailto:hi@ybxlabs\.com\?subject=Project%20brief&body=.*An%20assistant%20over%20our%20contracts/)
    await expect(brief.getByRole('link', { name: /Telegram/ })).toHaveAttribute('href', /t\.me\/.+An%20assistant/)
    await expect(brief.getByTestId('brief-reference')).toHaveCount(0)
  })

  test('drops what a bot sends, without saying so', async ({ page }) => {
    const email = uniqueEmail('bot')
    await visit(page, '/start')
    const brief = page.locator('.brief')
    await brief.getByRole('button', { name: 'Web3', exact: true }).click()
    await brief.getByLabel('Name').fill('Crawler')
    await brief.getByLabel('Work email').fill(email)
    // The field no person sees.
    await brief.locator('#brief-website').evaluate((input: HTMLInputElement) => {
      input.value = 'https://spam.example'
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await pauseLikeAPerson(page)
    await brief.getByTestId('brief-send').click()
    await expect(brief.getByTestId('brief-reference')).toHaveText(REFERENCE, { timeout: 15_000 })
    await page.waitForTimeout(800)
    expect(await receivedFrom(email)).toEqual([])
  })
})
