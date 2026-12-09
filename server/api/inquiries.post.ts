import type { H3Event } from 'h3'
import { fieldErrors, inquirySchema, type InquiryRecord, type InquiryResponse } from '#shared/inquiry'
import { createEmailSink, createWebhookSink, deliverInquiry, isAllowedWebhookUrl, type InquirySinks } from '../utils/inquiry/deliver'
import { clientKey, isRateLimited, passesTurnstile } from '../utils/inquiry/guard'
import { createReference } from '../utils/inquiry/reference'
import { getInquirySettings } from '../utils/inquiry/settings'
import { recordDelivery, storeInD1, storeInFile } from '../utils/inquiry/store'

/**
 * POST /api/inquiries
 *
 * The one intake for every form on the site: project briefs, contact
 * messages, product requests, job applications and callbacks. The body is
 * described by `shared/inquiry.ts`.
 *
 * An inquiry is stored (D1), emailed to the team (Resend) and forwarded to the
 * backend (signed webhook). It is accepted when at least one of those works.
 */

const MAX_BODY_BYTES = 64 * 1024

function log(entry: Record<string, unknown>) {
  console.log(JSON.stringify({ service: 'inquiries', ...entry }))
}

function respond(event: H3Event, status: number, body: InquiryResponse): InquiryResponse {
  setResponseStatus(event, status)
  return body
}

export default defineEventHandler(async (event): Promise<InquiryResponse> => {
  const length = Number(getRequestHeader(event, 'content-length') ?? 0)
  if (length > MAX_BODY_BYTES) {
    return respond(event, 413, { ok: false, error: 'validation', message: 'That message is too long.' })
  }

  const settings = getInquirySettings(event)

  if (await isRateLimited(`inquiry:${clientKey(event)}`, settings.rateLimiter)) {
    setResponseHeader(event, 'Retry-After', 60)
    return respond(event, 429, { ok: false, error: 'rate_limited', message: 'Too many messages in a short time. Please try again in a minute.' })
  }

  const raw = await readBody(event).catch(() => null)
  const parsed = inquirySchema.safeParse(raw)
  if (!parsed.success) {
    return respond(event, 400, {
      ok: false,
      error: 'validation',
      message: 'Some details are missing or not valid.',
      fields: fieldErrors(parsed.error),
    })
  }
  const inquiry = parsed.data

  // A filled-in hidden field, or a form sent faster than a person can type,
  // is a bot. Answer as if it worked and deliver nothing.
  if (inquiry.website || (inquiry.elapsedMs !== undefined && inquiry.elapsedMs < 800)) {
    log({ level: 'info', event: 'inquiry.dropped', reason: inquiry.website ? 'honeypot' : 'too_fast' })
    return { ok: true, id: createReference() }
  }

  if (!await passesTurnstile(event, inquiry.token, settings.turnstileSecret)) {
    return respond(event, 403, { ok: false, error: 'verification', message: 'The security check did not pass. Please try again.' })
  }

  const record: InquiryRecord = {
    id: createReference(),
    type: inquiry.type,
    createdAt: new Date().toISOString(),
    contact: inquiry.contact,
    details: inquiry.details,
    source: inquiry.source,
  }

  const { database } = settings
  const sinks: InquirySinks = {}
  if (database) sinks.store = item => storeInD1(database, item)
  else if (settings.devFileStore) sinks.store = storeInFile
  if (settings.resendApiKey) {
    sinks.email = createEmailSink({ apiKey: settings.resendApiKey, from: settings.emailFrom, to: settings.emailTo })
  }
  if (settings.webhookUrl && isAllowedWebhookUrl(settings.webhookUrl)) {
    sinks.webhook = createWebhookSink({ url: settings.webhookUrl, secret: settings.webhookSecret })
  }

  const report = await deliverInquiry(record, sinks, log)
  log({ level: report.accepted ? 'info' : 'error', event: 'inquiry.received', id: record.id, type: record.type, page: record.source.page, ...report })

  if (database && report.store === 'ok') {
    await recordDelivery(database, record.id, { email: report.email, webhook: report.webhook }).catch(() => {})
  }

  if (!report.accepted) {
    return respond(event, 503, {
      ok: false,
      error: 'unavailable',
      message: 'We could not receive your message just now. Please contact us directly.',
    })
  }

  return { ok: true, id: record.id }
})
