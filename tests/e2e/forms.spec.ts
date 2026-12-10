import { expect, expectWebhook, pauseLikeAPerson, receivedFrom, REFERENCE, test, uniqueEmail, visit } from './support/helpers'

test.describe('the contact form', () => {
  test('says what is missing', async ({ page }) => {
    await visit(page, '/contact-us')
    await page.getByRole('button', { name: 'Send message' }).click()
    await expect(page.getByText('Tell us your name.')).toBeVisible()
    await expect(page.getByText('Enter a valid email address.')).toBeVisible()
    await expect(page.getByText('Tell us a little more, at least a sentence.')).toBeVisible()
    await expect(page.getByRole('textbox', { name: 'Message' })).toHaveAttribute('aria-invalid', 'true')
  })

  test('sends a message and gives a reference', async ({ page }) => {
    const email = uniqueEmail('contact')
    await visit(page, '/contact-us')

    await page.getByLabel('Name').fill('Jonas Weber')
    await page.getByLabel('Email', { exact: true }).fill(email)
    await page.getByLabel(/Company/).fill('Weber GmbH')
    await page.getByRole('textbox', { name: 'Message' }).fill('We would like a technical audit of our platform this quarter.')
    await pauseLikeAPerson(page)
    await page.getByRole('button', { name: 'Send message' }).click()

    await expect(page.getByRole('heading', { name: 'Message received.' })).toBeVisible()
    await expect(page.getByTestId('contact-reference')).toHaveText(REFERENCE)

    const { body } = await expectWebhook(email)
    expect(body).toMatchObject({
      type: 'contact',
      contact: { name: 'Jonas Weber', email, company: 'Weber GmbH' },
      details: { message: 'We would like a technical audit of our platform this quarter.' },
      source: { page: '/contact-us' },
    })

    await page.getByRole('button', { name: 'Send another message' }).click()
    await expect(page.getByRole('textbox', { name: 'Message' })).toHaveValue('')
  })

  test('shows the ways to reach a person', async ({ page }) => {
    await visit(page, '/contact-us')
    const main = page.locator('main')
    await expect(main.locator('a[href="mailto:hi@ybxlabs.com"]').first()).toBeVisible()
    await expect(main.locator('a[href*="t.me/"]').first()).toBeVisible()

    // The registered office is published once, in small print at the end of the page.
    const office = main.locator('#company')
    await expect(office).toContainText('Registered office')
    await expect(office.locator('a[href^="tel:+"]')).toBeVisible()
    await expect(main.locator('a[href^="tel:"]')).toHaveCount(1)
  })
})

test.describe('applying for a role', () => {
  test('asks for the required profiles, then takes the application', async ({ page }) => {
    const email = uniqueEmail('career')
    await visit(page, '/careers/ai-ml-engineer')
    const form = page.locator('.application')
    await form.scrollIntoViewIfNeeded()

    await form.getByRole('button', { name: /Send application/ }).click()
    await expect(form.getByText('Add your LinkedIn profile.')).toBeVisible()
    await expect(form.getByText('Add your X profile.')).toBeVisible()
    await expect(form.getByLabel('Name')).toBeFocused()

    await form.getByLabel('Name').fill('Priya Raman')
    await form.getByLabel('Email', { exact: true }).fill(email)
    await form.getByLabel('LinkedIn profile').fill('https://www.linkedin.com/in/priya-raman')
    await form.getByLabel('X profile').fill('x.com/priya')
    await form.getByLabel(/GitHub profile/).fill('https://github.com/priya-raman')
    await form.getByRole('button', { name: /Send application/ }).click()
    await expect(form.getByText('Enter a full link, starting with https://')).toBeVisible()

    await form.getByLabel('X profile').fill('https://x.com/priya')
    await pauseLikeAPerson(page)
    await form.getByRole('button', { name: /Send application/ }).click()
    await expect(form.getByRole('heading', { name: 'Application received.' })).toBeVisible()
    await expect(form.getByTestId('application-reference')).toHaveText(REFERENCE)

    const { body } = await expectWebhook(email)
    expect(body).toMatchObject({
      type: 'career',
      contact: { name: 'Priya Raman', email },
      details: {
        role: 'AI/ML Engineer',
        links: { linkedin: 'https://www.linkedin.com/in/priya-raman', x: 'https://x.com/priya', github: 'https://github.com/priya-raman' },
      },
      source: { page: '/careers/ai-ml-engineer' },
    })
  })
})

test.describe('the inquiry address itself', () => {
  const address = () => ({ 'x-forwarded-for': `10.9.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}` })

  test('answers a bot as if it worked, and delivers nothing', async ({ request }) => {
    const trapped = uniqueEmail('trap')
    const hasty = uniqueEmail('hasty')
    const headers = address()

    const first = await request.post('/api/inquiries', {
      headers,
      data: { type: 'callback', contact: { email: trapped }, website: 'https://spam.example', elapsedMs: 6000 },
    })
    expect(first.status()).toBe(200)
    expect((await first.json()).id).toMatch(REFERENCE)

    const second = await request.post('/api/inquiries', {
      headers,
      data: { type: 'callback', contact: { email: hasty }, elapsedMs: 120 },
    })
    expect(second.status()).toBe(200)

    // A real one from the same visitor, to prove the webhook is working at this moment.
    const real = uniqueEmail('real')
    await request.post('/api/inquiries', { headers, data: { type: 'callback', contact: { email: real }, elapsedMs: 6000 } })
    await expectWebhook(real)
    expect(await receivedFrom(trapped)).toHaveLength(0)
    expect(await receivedFrom(hasty)).toHaveLength(0)
  })

  test('explains what is wrong with a bad request', async ({ request }) => {
    const response = await request.post('/api/inquiries', {
      headers: address(),
      data: { type: 'contact', contact: { email: 'nope' }, details: { message: 'hi' } },
    })
    expect(response.status()).toBe(400)
    expect(await response.json()).toMatchObject({
      ok: false,
      error: 'validation',
      fields: { 'contact.email': expect.any(String), 'contact.name': expect.any(String), 'details.message': expect.any(String) },
    })

    const notJson = await request.post('/api/inquiries', { headers: address(), data: 'not json', failOnStatusCode: false })
    expect(notJson.status()).toBe(400)
  })

  test('refuses the sixth message in a minute from one visitor', async ({ request }) => {
    const headers = address()
    const statuses: number[] = []
    for (let attempt = 0; attempt < 6; attempt++) {
      const response = await request.post('/api/inquiries', {
        headers,
        data: { type: 'callback', contact: { email: uniqueEmail('burst') }, elapsedMs: 5000 },
      })
      statuses.push(response.status())
      if (attempt === 5) {
        expect(response.headers()['retry-after']).toBe('60')
        expect(await response.json()).toMatchObject({ ok: false, error: 'rate_limited' })
      }
    }
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429])
  })

  test('is not cached and not indexed', async ({ request }) => {
    const headers = (await request.get('/api/health')).headers()
    expect(headers['cache-control']).toContain('no-store')
    expect(headers['x-robots-tag']).toContain('noindex')
  })
})
