import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { createError, createEvent, getRequestHeader, getRequestIP } from 'h3'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { passesTurnstile } from '../../server/utils/inquiry/guard'
import { verifyTurnstileToken } from '../../server/utils/turnstile'

const endpoint = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const address = '192.0.2.10'
function eventFor(host: string) {
  const request = new IncomingMessage(new Socket())
  request.headers = { host, 'cf-connecting-ip': address }
  return createEvent(request, new ServerResponse(request))
}

// Nitro supplies these H3 functions as auto-imports in the running server.
beforeEach(() => {
  vi.stubGlobal('getRequestHeader', getRequestHeader)
  vi.stubGlobal('getRequestIP', getRequestIP)
  vi.stubGlobal('createError', createError)
})
afterEach(() => vi.unstubAllGlobals())

describe('inquiry verification', () => {
  it('requires a token when enabled, and does not contact the provider when disabled or local', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    expect(await passesTurnstile(eventFor('ybxlabs.com'), undefined, 'test-secret')).toBe(false)
    expect(await passesTurnstile(eventFor('ybxlabs.com'), undefined, undefined)).toBe(true)
    expect(await passesTurnstile(eventFor('localhost:4173'), undefined, 'test-secret')).toBe(true)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('requires an affirmative Siteverify result, including after a network failure', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json({ success: false }))
      .mockRejectedValueOnce(new Error('verification temporarily unavailable'))
      .mockResolvedValueOnce(Response.json({ success: true }))
    vi.stubGlobal('fetch', fetch)
    const event = eventFor('ybxlabs.com')
    for (const expected of [false, false, true]) {
      expect(await passesTurnstile(event, 'test-token', 'test-secret')).toBe(expected)
    }
    expect(fetch).toHaveBeenCalledTimes(3)
    const [url, options] = fetch.mock.calls[0]!
    expect(url).toBe(endpoint)
    expect(options.method).toBe('POST')
    expect(JSON.parse(options.body)).toEqual({ secret: 'test-secret', response: 'test-token', remoteip: address })
  })
})

describe('payment verification', () => {
  it('rejects a missing or rejected token, and verifies a fresh token before allowing payment', async () => {
    const fetch = vi.fn().mockResolvedValueOnce({ success: false }).mockResolvedValueOnce({ success: true })
    vi.stubGlobal('$fetch', fetch)
    await expect(verifyTurnstileToken({ secretKey: 'test-secret' })).rejects.toMatchObject({ statusCode: 403 })
    expect(fetch).not.toHaveBeenCalled()
    await expect(verifyTurnstileToken({ token: 'expired', secretKey: 'test-secret' })).rejects.toMatchObject({ statusCode: 403 })
    await expect(verifyTurnstileToken({ token: 'fresh', remoteip: address, secretKey: 'test-secret' })).resolves.toBeUndefined()
    expect(fetch).toHaveBeenLastCalledWith(endpoint, {
      method: 'POST', body: { secret: 'test-secret', response: 'fresh', remoteip: address },
    })
  })
})
