import { createHmac } from 'node:crypto'
import type { Page } from '@playwright/test'
import { test as base, expect } from '@playwright/test'

export { expect }

export const BACKEND = 'http://127.0.0.1:4010'
export const WEBHOOK_SECRET = 'e2e-webhook-secret'
export const REFERENCE = /^YBX-[2-9A-HJKMNP-Z]{6}$/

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

/**
 * Opens a page and waits until the app has started, so clicks are handled by it.
 *
 * `world` chooses how much of the three-dimensional world runs. Most tests
 * ask for none (0): pages then show their still frames and lay out as plain
 * sections, which is also what a visitor with reduced motion gets, and is
 * the same on every machine. Tests of the world itself ask for it (1).
 */
export async function visit(page: Page, path: string, options: { world?: 0 | 1 } = {}) {
  const separator = path.includes('?') ? '&' : '?'
  const [before, hash] = path.split('#')
  const address = `${before}${separator}world=${options.world ?? 0}${hash ? `#${hash}` : ''}`
  const response = await page.goto(address)
  await appStarted(page)
  return response
}

/** Waits until the app has taken over the page it was sent, so clicks are handled by it. */
export async function appStarted(page: Page) {
  await page.waitForFunction(() => (window as Window & { __ybxStarted?: boolean }).__ybxStarted === true)
}

export async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow, 'the page should not scroll sideways').toBeLessThanOrEqual(1)
}

/** Scrolls from the top of the page to the bottom, one screen at a time, as a reader would. */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
    for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(window.innerHeight * 0.8)) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await pause(60)
    }
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
    await pause(120)
  })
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
