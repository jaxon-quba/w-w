import type { Locator, Page } from '@playwright/test'
import { confirmedReference, expect, expectWebhook, pauseLikeAPerson, receivedFrom, test, uniqueEmail, visit } from './support/helpers'

function brief(page: Page) {
  const main = page.getByRole('main')
  return {
    main,
    send: main.getByTestId('brief-send'),
    name: main.getByRole('textbox', { name: 'Name', exact: true }),
    email: main.getByRole('textbox', { name: 'Work email', exact: true }),
    company: main.getByRole('textbox', { name: /company/i }),
    message: main.getByRole('textbox', { name: /describe your project/i }),
  }
}

function choice(main: Locator, name: string | RegExp) {
  return main.getByRole('button', { name, exact: true })
}

async function expectSelected(main: Locator, name: string | RegExp, selected: boolean) {
  const control = choice(main, name)
  await expect(control).toBeVisible()
  await expect(control).toHaveAttribute('aria-pressed', String(selected))
}

test('validates the brief, sends the chosen work and attribution, and labels a matching reference', async ({ page }) => {
  const email = uniqueEmail('brief')
  await visit(page, '/start?utm_source=newsletter&utm_campaign=launch')
  const form = brief(page)
  await form.send.click()
  await expect(form.main.getByText('Choose at least one.')).toBeVisible()
  await expect(form.name).toHaveAttribute('aria-invalid', 'true')
  await expect(form.email).toHaveAttribute('aria-invalid', 'true')
  await expect(form.main.getByText('Tell us your name.')).toBeVisible()
  await expect(form.main.getByText('Enter a valid email address.')).toBeVisible()

  await choice(form.main, /^Web3\b/i).click()
  await choice(form.main, 'FlavorAI').click()
  await expectSelected(form.main, /^Web3\b/i, true)
  await expectSelected(form.main, 'FlavorAI', true)
  const message = 'A settlement contract with an audit before mainnet.'
  await expect(form.message).toHaveAccessibleName(/\S/)
  await form.message.fill(message)
  await form.name.fill('Asha Verma')
  await form.email.fill(email)
  await form.company.fill('Northwind Logistics')
  await pauseLikeAPerson(page)
  await form.send.click()
  const id = await confirmedReference(page, 'brief')
  const receipt = form.main.getByRole('status').filter({ hasText: id })
  await expect(receipt).toContainText(email)
  const mail = new URL((await receipt.getByRole('link', { name: 'Email us' }).getAttribute('href'))!)
  expect(mail.protocol + mail.pathname).toBe('mailto:hi@ybxlabs.com')
  expect(mail.searchParams.get('subject')).toBe(`Project brief ${id}`)
  const telegram = new URL((await receipt.getByRole('link', { name: /Telegram/ }).getAttribute('href'))!)
  expect(telegram.origin).toBe('https://t.me')
  expect(telegram.searchParams.get('text')).toContain(id)

  const { body } = await expectWebhook(email)
  expect(body).toMatchObject({
    id, type: 'project', contact: { name: 'Asha Verma', email, company: 'Northwind Logistics' },
    details: { message }, source: { page: expect.stringMatching(/^\/start\b/), utm: { source: 'newsletter', campaign: 'launch' } },
  })
  expect([...(body.details.services as string[])].sort()).toEqual(['flavorai', 'web3'])
})

test('a direct load restores valid repeated and comma-separated interests; the visitor can edit them', async ({ page }) => {
  const email = uniqueEmail('preset')
  await visit(page, '/start?interest=flavorai-api,unknown&interest=open-source,flavorai-api')
  const form = brief(page)
  await expectSelected(form.main, 'FlavorAI API', true)
  await expectSelected(form.main, /^Open[- ]source\b/i, true)
  await expectSelected(form.main, 'Sayso', false)
  await choice(form.main, 'FlavorAI API').click()
  await expectSelected(form.main, 'FlavorAI API', false)
  await form.name.fill('Jo Rivers')
  await form.email.fill(email)
  await pauseLikeAPerson(page)
  await form.send.click()
  const id = await confirmedReference(page, 'brief')
  expect((await expectWebhook(email)).body).toMatchObject({ id, type: 'project', details: { services: ['open-source'] } })
})

for (const [from, interest, name] of [
  ['/products/flavorai-api', 'flavorai-api', 'FlavorAI API'], ['/services/open-source', 'open-source', /^Open[- ]source\b/i],
] as const) {
  test(`client navigation from ${from} presets ${interest}`, async ({ page }) => {
    await visit(page, from)
    const documentStart = await page.evaluate(() => performance.timeOrigin)
    const href = `/start?interest=${interest}`
    await page.getByRole('main').locator(`a[href="${href}"]`).first().click()
    await expect(page).toHaveURL(url => url.pathname === '/start' && url.searchParams.get('interest') === interest)
    expect(await page.evaluate(() => performance.timeOrigin), 'the document did not reload').toBe(documentStart)
    const { main } = brief(page)
    await expectSelected(main, name, true)
    await expectSelected(main, 'Sayso', false)
  })
}

test('returning to the brief uses the new link, not the original document’s interest', async ({ page, isMobile }) => {
  await visit(page, '/start?interest=sayso&utm_source=partner')
  const form = brief(page)
  await expectSelected(form.main, 'Sayso', true)
  const documentStart = await page.evaluate(() => performance.timeOrigin)
  const header = page.getByRole('banner')
  if (isMobile) await header.locator('details.phone-nav > summary').click()
  await header.getByRole('link', { name: 'Services', exact: true }).click()
  await page.locator('[data-section="services"] a[href="/services/web3"]').click()
  await page.getByRole('main').locator('a[href="/start?interest=web3"]').first().click()
  await expect(page).toHaveURL(url => url.pathname === '/start' && url.searchParams.get('interest') === 'web3')
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(documentStart)
  await expectSelected(form.main, 'Web3', true)
  await expectSelected(form.main, 'Sayso', false)
  const email = uniqueEmail('return')
  await form.name.fill('Erin Lee')
  await form.email.fill(email)
  await pauseLikeAPerson(page)
  await form.send.click()
  const id = await confirmedReference(page, 'brief')
  expect((await expectWebhook(email)).body).toMatchObject({
    id, details: { services: ['web3'] }, source: { utm: { source: 'partner' } },
  })
})

test('an unavailable brief retains its contents, offers direct contact and succeeds on a real retry', async ({ page }) => {
  // Fail just the first POST. The retry must go through the running intake
  // and signed webhook; a canned success would not prove it can recover.
  await page.route('**/api/inquiries', route => route.fulfill({
    status: 503, json: { ok: false, error: 'unavailable', message: 'We could not take your message just now.' },
  }), { times: 1 })
  const email = uniqueEmail('retry')
  const message = 'An assistant over our contracts.'
  await visit(page, '/start')
  const form = brief(page)
  await choice(form.main, /not sure/i).click()
  await form.message.fill(message)
  await form.name.fill('Mira Chen')
  await form.email.fill(email)
  await pauseLikeAPerson(page)
  await form.send.click()

  const alert = form.main.getByRole('alert')
  await expect(alert).toBeVisible()
  await expect(alert).toContainText('We could not take your brief just now.')
  await expect(form.name).toHaveValue('Mira Chen')
  await expect(form.email).toHaveValue(email)
  await expect(form.message).toHaveValue(message)
  await expectSelected(form.main, /not sure/i, true)
  for (const prefix of ['mailto:hi@ybxlabs.com', 'https://t.me/']) {
    const link = alert.locator(`a[href^="${prefix}"]`)
    await expect(link).toBeVisible()
    const destination = new URL((await link.getAttribute('href'))!)
    const draft = destination.searchParams.get(prefix.startsWith('mailto:') ? 'body' : 'text')
    for (const original of [message, email, 'Mira Chen', 'Not sure yet']) expect(draft).toContain(original)
  }
  await expect(form.main.getByTestId('brief-reference')).toHaveCount(0)
  expect(await receivedFrom(email)).toEqual([])
  await form.send.click()
  const id = await confirmedReference(page, 'brief')
  expect((await expectWebhook(email)).body).toMatchObject({
    id, type: 'project', contact: { name: 'Mira Chen', email }, details: { services: ['not-sure'], message },
  })
})

test('the honeypot returns an ordinary receipt but delivers nothing', async ({ page }) => {
  const email = uniqueEmail('trap')
  await visit(page, '/start')
  const form = brief(page)
  await choice(form.main, /^Web3\b/i).click()
  await form.name.fill('Crawler')
  await form.email.fill(email)
  await form.main.getByLabel('Website', { exact: true }).evaluate((input: HTMLInputElement) => {
    input.value = 'https://example.com'
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await pauseLikeAPerson(page)
  await form.send.click()
  await confirmedReference(page, 'brief')
  expect(await receivedFrom(email)).toEqual([])
})
