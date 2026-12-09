import type { H3Event } from 'h3'
import type { RateLimitLike } from './settings'

/**
 * Protection against automated abuse of the inquiry form: a rate limit per
 * visitor and the Turnstile check.
 */

const WINDOW_MS = 60_000
const LIMIT = 5

// Used only where the Cloudflare rate limit binding is not available (local
// development, other hosts). It counts requests, holds no request data, and
// is a best effort: each server instance counts on its own.
const recent = new Map<string, number[]>()

export async function isRateLimited(key: string, limiter?: RateLimitLike): Promise<boolean> {
  if (limiter) {
    const { success } = await limiter.limit({ key })
    return !success
  }

  const now = Date.now()
  const hits = (recent.get(key) ?? []).filter(time => now - time < WINDOW_MS)
  hits.push(now)
  recent.set(key, hits)
  if (recent.size > 5000) {
    for (const [storedKey, times] of recent) {
      if (!times.some(time => now - time < WINDOW_MS)) recent.delete(storedKey)
    }
  }
  return hits.length > LIMIT
}

/**
 * The visitor's address. Cloudflare sets `CF-Connecting-IP` itself and
 * replaces anything the visitor sent under that name, so it is preferred over
 * `X-Forwarded-For`, which a visitor can add to.
 */
function visitorAddress(event: H3Event): string | undefined {
  return getRequestHeader(event, 'cf-connecting-ip') || getRequestIP(event, { xForwardedFor: true })
}

export function clientKey(event: H3Event): string {
  return visitorAddress(event) ?? 'unknown'
}

function isLocalRequest(event: H3Event): boolean {
  const host = getRequestHeader(event, 'host') ?? ''
  return /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host)
}

/**
 * Checks the Turnstile token. Returns true when the visitor passed, or when
 * the check does not apply: in development, on localhost, and when no secret
 * key is configured (the health endpoint reports that, so it is not missed).
 */
export async function passesTurnstile(event: H3Event, token: string | undefined, secretKey: string | undefined): Promise<boolean> {
  if (import.meta.dev || isLocalRequest(event) || !secretKey) return true
  if (!token) return false

  const body: Record<string, string> = { secret: secretKey, response: token }
  const ip = visitorAddress(event)
  if (ip) body.remoteip = ip

  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const result = await response.json() as { success?: boolean }
    return result.success === true
  }
  catch {
    return false
  }
}
