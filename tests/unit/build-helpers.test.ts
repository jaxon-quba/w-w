import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { orderHeaderRules, parseHeadersFile } from '../../modules/cloudflare-headers'
import { createThreads, HERO_FOCUS, threadPath } from '../../app/utils/threads'

describe('ordering _headers rules for Cloudflare', () => {
  const source = [
    '/_nuxt/builds/*',
    '  cache-control: public, max-age=1, immutable',
    '/_nuxt/*',
    '  cache-control: public, max-age=31536000, immutable',
    '/*',
    '  X-Frame-Options: SAMEORIGIN',
    '/payment',
    '  X-Robots-Tag: noindex',
  ].join('\n')

  it('reads rules and their headers', () => {
    expect(parseHeadersFile(source)).toEqual([
      { path: '/_nuxt/builds/*', headers: [['cache-control', 'public, max-age=1, immutable']] },
      { path: '/_nuxt/*', headers: [['cache-control', 'public, max-age=31536000, immutable']] },
      { path: '/*', headers: [['X-Frame-Options', 'SAMEORIGIN']] },
      { path: '/payment', headers: [['X-Robots-Tag', 'noindex']] },
    ])
  })

  it('puts general rules first and lets specific rules replace their values', () => {
    const ordered = orderHeaderRules(source)
    const paths = parseHeadersFile(ordered).map(rule => rule.path)
    expect(paths).toEqual(['/*', '/_nuxt/*', '/payment', '/_nuxt/builds/*'])
    expect(ordered).toContain('/_nuxt/builds/*\n  ! cache-control\n  cache-control: public, max-age=1, immutable')
  })

  it('gives the same result when run on its own output', () => {
    expect(orderHeaderRules(orderHeaderRules(source))).toBe(orderHeaderRules(source))
  })
})

describe('the hero threads', () => {
  it('are the same on the server and in the browser', () => {
    expect(createThreads('wide')).toEqual(createThreads('wide'))
    expect(createThreads('tall')).toEqual(createThreads('tall'))
  })

  it('all end at the point where the mark sits', () => {
    for (const variant of ['wide', 'tall'] as const) {
      const layout = createThreads(variant)
      expect(layout.focus).toEqual(HERO_FOCUS[variant])
      expect(layout.threads.length).toBeGreaterThanOrEqual(8)
      for (const thread of layout.threads) {
        expect(threadPath(thread, layout.focus).endsWith(`${layout.focus[0].toFixed(4)} ${layout.focus[1].toFixed(4)}`)).toBe(true)
        expect(thread.c2[1]).toBeLessThan(layout.focus[1])
      }
    }
  })
})

describe('the Worker configuration shared by staging and production', () => {
  // Every comment in wrangler.jsonc is on a line of its own.
  const source = readFileSync(new URL('../../wrangler.jsonc', import.meta.url), 'utf8')
  const config = JSON.parse(source.split('\n').filter(line => !line.trim().startsWith('//')).join('\n'))

  it('names no database, so each Worker gets and keeps its own', () => {
    expect(config.d1_databases).toEqual([{ binding: 'DB', migrations_dir: 'migrations' }])
  })

  it('attaches no domain: going live is a deliberate command, never a side effect of a deploy', () => {
    expect(config.routes).toBeUndefined()
    expect(config.route).toBeUndefined()
    expect(config.env).toBeUndefined()
  })

  it('keeps the workers.dev address, which the smoke test uses', () => {
    expect(config.workers_dev).toBe(true)
  })
})
