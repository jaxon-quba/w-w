import type { H3Event } from 'h3'

/**
 * Where inquiries go, read from the environment at request time.
 *
 * Every name is accepted as it is and with a NUXT_ prefix. On Cloudflare the
 * values are Worker secrets and variables; elsewhere they are ordinary
 * environment variables. Nothing here has a secret default.
 */

/** The parts of the Cloudflare bindings this site uses. See wrangler.jsonc. */
export interface D1Statement {
  bind: (...values: unknown[]) => D1Statement
  run: () => Promise<unknown>
}

export interface D1Like {
  prepare: (query: string) => D1Statement
  batch: (statements: D1Statement[]) => Promise<unknown>
}

export interface RateLimitLike {
  limit: (options: { key: string }) => Promise<{ success: boolean }>
}

interface Bindings {
  DB?: D1Like
  INQUIRY_LIMITER?: RateLimitLike
  [name: string]: unknown
}

export function getBindings(event: H3Event): Bindings {
  const cloudflare = (event.context as { cloudflare?: { env?: Bindings } }).cloudflare
  return cloudflare?.env ?? {}
}

/** Reads a setting from the process environment or, on Cloudflare, from the Worker's bindings. */
export function readSetting(event: H3Event, ...names: string[]): string | undefined {
  const bindings = getBindings(event)
  for (const name of names) {
    for (const key of [name, `NUXT_${name}`]) {
      const value = process.env[key] ?? bindings[key]
      if (typeof value === 'string' && value.trim()) return value.trim()
    }
  }
  return undefined
}

export interface InquirySettings {
  database?: D1Like
  rateLimiter?: RateLimitLike
  resendApiKey?: string
  emailTo: string
  emailFrom: string
  webhookUrl?: string
  webhookSecret?: string
  turnstileSecret?: string
  /** In development, inquiries are also written to .data/inquiries.jsonl so the forms can be tried without any service. */
  devFileStore: boolean
}

export function getInquirySettings(event: H3Event): InquirySettings {
  const config = useRuntimeConfig(event)
  const bindings = getBindings(event)
  return {
    database: bindings.DB,
    rateLimiter: bindings.INQUIRY_LIMITER,
    resendApiKey: readSetting(event, 'RESEND_API_KEY'),
    emailTo: readSetting(event, 'CONTACT_EMAIL_TO') ?? 'hello@ybxlabs.com',
    emailFrom: readSetting(event, 'CONTACT_EMAIL_FROM') ?? 'website@ybxlabs.com',
    webhookUrl: readSetting(event, 'BACKEND_WEBHOOK_URL'),
    webhookSecret: readSetting(event, 'BACKEND_WEBHOOK_SECRET'),
    turnstileSecret: readSetting(event, 'TURNSTILE_SECRET_KEY') ?? (config.turnstile?.secretKey || undefined),
    devFileStore: import.meta.dev || readSetting(event, 'INQUIRY_FILE_STORE') === 'true',
  }
}
