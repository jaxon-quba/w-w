import { createHmac } from 'node:crypto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { InquiryRecord } from '#shared/inquiry'
import { buildEmail, createEmailSink, createWebhookSink, deliverInquiry, isAllowedWebhookUrl } from '../../server/utils/inquiry/deliver'
import { createReference, safeEqual, signBody } from '../../server/utils/inquiry/reference'

const record: InquiryRecord = {
  id: 'YBX-7F3K2Q',
  type: 'project',
  createdAt: '2026-12-09T22:30:00.000Z',
  contact: { name: 'Asha <b>Verma</b>', email: 'asha@example.com', company: 'Northwind', phone: undefined },
  details: { services: ['web3', 'ai-ml'], engagement: 'A dedicated team', message: 'Line one\n<script>alert(1)</script>', product: undefined, stage: undefined, timeline: undefined, role: undefined },
  source: { page: '/services/web3', referrer: undefined, utm: { source: 'newsletter' } },
}

const ok = async () => {}
const fail = async () => { throw new Error('down') }

afterEach(() => vi.unstubAllGlobals())

describe('delivering an inquiry', () => {
  it('is accepted when at least one of store, email and webhook works', async () => {
    expect(await deliverInquiry(record, { store: ok, email: fail, webhook: fail }))
      .toEqual({ store: 'ok', email: 'failed', webhook: 'failed', accepted: true })
    expect(await deliverInquiry(record, { email: ok }))
      .toEqual({ store: 'skipped', email: 'ok', webhook: 'skipped', accepted: true })
    expect(await deliverInquiry(record, { webhook: ok, store: fail }))
      .toMatchObject({ webhook: 'ok', accepted: true })
  })

  it('is refused when nothing works, or nothing is configured', async () => {
    const log = vi.fn()
    expect(await deliverInquiry(record, { store: fail, email: fail, webhook: fail }, log)).toMatchObject({ accepted: false })
    expect(log).toHaveBeenCalledTimes(3)
    expect(await deliverInquiry(record, {})).toEqual({ store: 'skipped', email: 'skipped', webhook: 'skipped', accepted: false })
  })
})

describe('the email to the team', () => {
  it('names the sender and carries the reference', () => {
    const email = buildEmail(record)
    expect(email.subject).toBe('[YBX-7F3K2Q] Project brief: Asha <b>Verma</b>, Northwind')
    expect(email.text).toContain('Interested in: web3, ai-ml')
    expect(email.text).toContain('Engagement: A dedicated team')
    expect(email.text).toContain('Campaign: source=newsletter')
  })

  it('never puts what a visitor typed into the HTML unescaped', () => {
    const { html } = buildEmail(record)
    expect(html).not.toContain('<script>')
    expect(html).not.toContain('<b>Verma</b>')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
  })

  it('is sent through Resend with the sender as reply-to', async () => {
    const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    await createEmailSink({ apiKey: 'key', from: 'website@ybxlabs.com', to: 'a@ybxlabs.com, b@ybxlabs.com' })(record)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.resend.com/emails')
    const body = JSON.parse(String(init.body))
    expect(body.to).toEqual(['a@ybxlabs.com', 'b@ybxlabs.com'])
    expect(body.reply_to).toBe('asha@example.com')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer key')
  })

  it('counts as failed when Resend refuses it', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 422 })))
    await expect(createEmailSink({ apiKey: 'key', from: 'a@b.co', to: 'c@d.co' })(record)).rejects.toThrow('422')
  })
})

describe('the backend webhook', () => {
  it('posts the record with a signature the backend can check', async () => {
    const fetchMock = vi.fn(async () => new Response('ok', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    await createWebhookSink({ url: 'https://backend.example/hooks/inquiries', secret: 'shared-secret' })(record)

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    const headers = init.headers as Record<string, string>
    expect(url).toBe('https://backend.example/hooks/inquiries')
    expect(JSON.parse(String(init.body))).toEqual(JSON.parse(JSON.stringify(record)))
    expect(headers['X-YBX-Event']).toBe('inquiry.created')
    expect(headers['X-YBX-Id']).toBe('YBX-7F3K2Q')
    const expected = createHmac('sha256', 'shared-secret').update(String(init.body)).digest('hex')
    expect(headers['X-YBX-Signature']).toBe(`sha256=${expected}`)
  })

  it('sends no signature without a secret, and fails on a bad answer', async () => {
    const fetchMock = vi.fn(async () => new Response('no', { status: 500 }))
    vi.stubGlobal('fetch', fetchMock)
    await expect(createWebhookSink({ url: 'https://backend.example/hook' })(record)).rejects.toThrow('500')
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(init.headers).not.toHaveProperty('X-YBX-Signature')
  })

  it('does not follow a redirect, and counts it as a failure', async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 302, headers: { Location: 'https://elsewhere.example/' } }))
    vi.stubGlobal('fetch', fetchMock)
    await expect(createWebhookSink({ url: 'https://backend.example/hook', secret: 's' })(record)).rejects.toThrow('302')
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    // "error" is not accepted by the Workers runtime; "manual" is accepted everywhere.
    expect(init.redirect).toBe('manual')
  })

  it('only goes to HTTPS, or to this machine', () => {
    expect(isAllowedWebhookUrl('https://backend.example/hook')).toBe(true)
    expect(isAllowedWebhookUrl('http://localhost:4010/hook')).toBe(true)
    expect(isAllowedWebhookUrl('http://127.0.0.1:4010/hook')).toBe(true)
    expect(isAllowedWebhookUrl('http://backend.example/hook')).toBe(false)
    expect(isAllowedWebhookUrl('ftp://backend.example/hook')).toBe(false)
    expect(isAllowedWebhookUrl('not a url')).toBe(false)
  })
})

describe('references and signatures', () => {
  it('makes references like YBX-7F3K2Q without look-alike characters', () => {
    const references = new Set(Array.from({ length: 200 }, createReference))
    for (const reference of references) expect(reference).toMatch(/^YBX-[2-9A-HJKMNP-Z]{6}$/)
    expect(references.size).toBeGreaterThan(195)
  })

  it('signs a body with HMAC-SHA256', async () => {
    expect(await signBody('{"a":1}', 'secret')).toBe(createHmac('sha256', 'secret').update('{"a":1}').digest('hex'))
  })

  it('compares secrets', async () => {
    expect(await safeEqual('token-123', 'token-123')).toBe(true)
    expect(await safeEqual('token-123', 'token-124')).toBe(false)
    expect(await safeEqual('short', 'a much longer value')).toBe(false)
  })
})
