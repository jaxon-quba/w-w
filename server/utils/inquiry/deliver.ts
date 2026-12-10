import type { InquiryRecord } from '#shared/inquiry'
import { signBody } from './reference'

/**
 * The three places an inquiry is sent: a store, an email to the team, and the
 * backend webhook. Each is optional. An inquiry counts as received when at
 * least one of them succeeds; if none does, the visitor is told to contact us
 * directly so the lead is never silently lost.
 */

export type SinkResult = 'ok' | 'failed' | 'skipped'

export interface InquirySinks {
  store?: (record: InquiryRecord) => Promise<void>
  email?: (record: InquiryRecord) => Promise<void>
  webhook?: (record: InquiryRecord) => Promise<void>
}

export interface DeliveryReport {
  store: SinkResult
  email: SinkResult
  webhook: SinkResult
  accepted: boolean
}

const TIMEOUT_MS = 8000

function withTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${TIMEOUT_MS} ms`)), TIMEOUT_MS)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

export async function deliverInquiry(
  record: InquiryRecord,
  sinks: InquirySinks,
  log: (entry: Record<string, unknown>) => void = () => {},
): Promise<DeliveryReport> {
  const run = async (name: keyof InquirySinks): Promise<SinkResult> => {
    const sink = sinks[name]
    if (!sink) return 'skipped'
    try {
      await withTimeout(sink(record), name)
      return 'ok'
    }
    catch (error) {
      log({ level: 'error', event: 'inquiry.sink_failed', sink: name, id: record.id, message: (error as Error)?.message ?? String(error) })
      return 'failed'
    }
  }

  const [store, email, webhook] = await Promise.all([run('store'), run('email'), run('webhook')])
  return { store, email, webhook, accepted: store === 'ok' || email === 'ok' || webhook === 'ok' }
}

/* Email --------------------------------------------------------------------- */

const TYPE_LABELS: Record<InquiryRecord['type'], string> = {
  project: 'Project brief',
  contact: 'Contact message',
  product: 'Product request',
  career: 'Job application',
  callback: 'Callback request',
}

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

/** The rows of an inquiry as label and value, shared by the HTML and the plain-text email. */
export function inquiryRows(record: InquiryRecord): [label: string, value: string][] {
  const { contact, details, source } = record
  const rows: [string, string | undefined][] = [
    ['Reference', record.id],
    ['Type', TYPE_LABELS[record.type]],
    ['Name', contact.name],
    ['Email', contact.email],
    ['Company', contact.company],
    ['Phone', contact.phone],
    ['Role', details.role],
    ['Product', details.product],
    ['Interested in', details.services?.join(', ')],
    ['Stage', details.stage],
    ['Engagement', details.engagement],
    ['Timeline', details.timeline],
    ...Object.entries(details.links ?? {}).map(([name, url]): [string, string | undefined] => [`Link: ${name}`, url]),
    ['Message', details.message],
    ['Sent from', source.page],
    ['Came from', source.referrer],
    ['Campaign', source.utm && Object.keys(source.utm).length ? Object.entries(source.utm).map(([key, value]) => `${key}=${value}`).join(', ') : undefined],
    ['Received', record.createdAt],
  ]
  return rows.filter((row): row is [string, string] => typeof row[1] === 'string' && row[1].length > 0)
}

export function buildEmail(record: InquiryRecord): { subject: string, html: string, text: string } {
  const rows = inquiryRows(record)
  const who = [record.contact.name ?? record.contact.email, record.contact.company].filter(Boolean).join(', ')
  const subject = `[${record.id}] ${TYPE_LABELS[record.type]}: ${who}`

  const text = rows.map(([label, value]) => `${label}: ${value}`).join('\n')
  const html = [
    '<div style="font-family:-apple-system,Segoe UI,sans-serif;max-width:640px;color:#111">',
    `<h2 style="margin:0 0 12px">${escapeHtml(TYPE_LABELS[record.type])} <span style="color:#0f766e">${escapeHtml(record.id)}</span></h2>`,
    '<table style="width:100%;border-collapse:collapse">',
    ...rows.map(([label, value]) =>
      `<tr><td style="padding:8px 12px 8px 0;color:#666;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td>`
      + `<td style="padding:8px 0;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`),
    '</table>',
    '<p style="color:#666;font-size:13px;margin-top:16px">Reply to this email to answer the sender directly.</p>',
    '</div>',
  ].join('')

  return { subject, html, text }
}

export function createEmailSink(options: { apiKey: string, from: string, to: string }) {
  return async (record: InquiryRecord): Promise<void> => {
    const { subject, html, text } = buildEmail(record)
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${options.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: options.from,
        to: options.to.split(',').map(address => address.trim()).filter(Boolean),
        reply_to: record.contact.email,
        subject,
        html,
        text,
      }),
    })
    if (!response.ok) throw new Error(`Resend answered ${response.status}`)
  }
}

/* Webhook ------------------------------------------------------------------- */

export function isAllowedWebhookUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'https:') return true
    // Plain HTTP only for a backend on the same machine, as in development and tests.
    return parsed.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname)
  }
  catch {
    return false
  }
}

export function createWebhookSink(options: { url: string, secret?: string }) {
  return async (record: InquiryRecord): Promise<void> => {
    const body = JSON.stringify(record)
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': 'ybxlabs-website',
      'X-YBX-Event': 'inquiry.created',
      'X-YBX-Id': record.id,
    }
    if (options.secret) headers['X-YBX-Signature'] = `sha256=${await signBody(body, options.secret)}`

    // A redirect is never followed: the signed body must not be sent on to
    // another address. ("manual" rather than "error", which Workers rejects.)
    const response = await fetch(options.url, { method: 'POST', headers, body, redirect: 'manual' })
    if (!response.ok) throw new Error(`Webhook answered ${response.status}`)
  }
}
