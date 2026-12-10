import { expect, expectWebhook, pauseLikeAPerson, REFERENCE, test, uniqueEmail, visit } from './support/helpers'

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

    await expect(page.getByTestId('contact-reference')).toHaveText(REFERENCE)

    const { body } = await expectWebhook(email)
    expect(body).toMatchObject({
      type: 'contact',
      contact: { name: 'Jonas Weber', email, company: 'Weber GmbH' },
      details: { message: 'We would like a technical audit of our platform this quarter.' },
      source: { page: expect.stringContaining('/contact-us') },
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
  test('the careers page lists every open role, and each leads to its own page', async ({ page }) => {
    await visit(page, '/careers')
    const rows = page.locator('.role-row')
    await expect(rows).toHaveCount(6)
    await rows.filter({ hasText: 'AI/ML Engineer' }).click()
    await expect(page).toHaveURL(/\/careers\/ai-ml-engineer$/)
    await expect(page.locator('h1')).toHaveText('AI/ML Engineer')
  })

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
    await expect(form.getByTestId('application-reference')).toHaveText(REFERENCE)

    const { body } = await expectWebhook(email)
    expect(body).toMatchObject({
      type: 'career',
      contact: { name: 'Priya Raman', email },
      details: {
        role: 'AI/ML Engineer',
        links: {
          linkedin: 'https://www.linkedin.com/in/priya-raman',
          x: 'https://x.com/priya',
          github: 'https://github.com/priya-raman',
        },
      },
    })
  })
})
