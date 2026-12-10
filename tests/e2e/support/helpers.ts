import { createHmac } from 'node:crypto'
import type { Locator, Page } from '@playwright/test'
import { test as base, expect } from '@playwright/test'

export { expect }

export const BACKEND = 'http://127.0.0.1:4010'
export const WEBHOOK_SECRET = 'e2e-webhook-secret'
export const REFERENCE = /^YBX-[2-9A-HJKMNP-Z]{6}$/

/** Match the receipt a person sees to the reference delivered to the team. */
export async function confirmedReference(page: Page, form: 'brief' | 'contact' | 'application') {
  const number = page.getByTestId(`${form}-reference`)
  await expect(number).toBeVisible()
  await expect(number).toHaveText(REFERENCE)
  const id = (await number.innerText()).trim()
  const receipt = page.getByRole('status').filter({ hasText: id })
  await expect(receipt.getByText('Your reference', { exact: true })).toBeVisible()
  await expect(receipt).toBeFocused()
  return id
}

const part = () => 1 + Math.floor(Math.random() * 250)

/**
 * Every test visits from its own address, so the inquiry rate limit (five a
 * minute per visitor) counts each test on its own.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.setExtraHTTPHeaders({ 'x-forwarded-for': `10.${part()}.${part()}.${part()}` })
    await use(page)
  },
})

/** Collects problems a visitor would not see but a developer should: script errors and failed requests. */
export function watchForProblems(page: Page): string[] {
  const problems: string[] = []
  page.on('pageerror', error => problems.push(`script error: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`console error: ${message.text()}`)
  })
  page.on('response', (response) => {
    if (response.status() >= 400 && response.url().startsWith('http://127.0.0.1:4173')) {
      problems.push(`HTTP ${response.status()}: ${response.url()}`)
    }
  })
  return problems
}

/** Visit the actual address, including any query/fragment, and wait for hydration. */
export async function visit(page: Page, path: string) {
  const response = await page.goto(path)
  await expect(page.locator('html[data-app-ready]')).toBeAttached()
  return response
}

/** Reach a control using the document's tab order, not a programmatic focus(). */
export async function tabTo(page: Page, target: Locator) {
  for (let stop = 0; stop < 80; stop++) {
    if (await target.evaluate(element => element === document.activeElement)) return
    await page.keyboard.press('Tab')
  }
  await expect(target, 'reachable with Tab').toBeFocused()
}

export async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow, 'the page should not scroll sideways').toBeLessThanOrEqual(1)
}

/**
 * A form sent within a second of appearing is taken for a bot and silently
 * dropped (see server/api/inquiries.post.ts). Tests fill forms far faster than
 * people do, so they pause before sending.
 */
export async function pauseLikeAPerson(page: Page) {
  await page.waitForTimeout(1000)
}

/** A unique address per test, so a test can find its own inquiry in the mock backend. */
export function uniqueEmail(label: string): string {
  return `${label}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`
}

export interface Received {
  raw: string
  body: {
    id: string
    type: string
    createdAt: string
    contact: { name?: string, email: string, company?: string, phone?: string }
    details: Record<string, unknown>
    source: { page: string, referrer?: string, utm?: Record<string, string> }
  }
  headers: Record<string, string>
}

/** What the mock backend received from one sender. */
export async function receivedFrom(email: string): Promise<Received[]> {
  const response = await fetch(`${BACKEND}/received?email=${encodeURIComponent(email)}`)
  return await response.json() as Received[]
}

/** Waits for the webhook from one sender and checks its signature, as the real backend must. */
export async function expectWebhook(email: string): Promise<Received> {
  await expect.poll(async () => (await receivedFrom(email)).length, { message: `a webhook for ${email}` }).toBe(1)
  const [received] = await receivedFrom(email)
  const expected = createHmac('sha256', WEBHOOK_SECRET).update(received!.raw).digest('hex')
  expect(received!.headers['x-ybx-signature']).toBe(`sha256=${expected}`)
  expect(received!.headers['x-ybx-event']).toBe('inquiry.created')
  expect(received!.headers['x-ybx-id']).toBe(received!.body.id)
  return received!
}
