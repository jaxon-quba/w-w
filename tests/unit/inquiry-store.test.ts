import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { InquiryRecord } from '#shared/inquiry'
import { isRateLimited } from '../../server/utils/inquiry/guard'
import type { D1Like, D1Statement } from '../../server/utils/inquiry/settings'
import { INQUIRY_SCHEMA, recordDelivery, storeInD1 } from '../../server/utils/inquiry/store'

const record: InquiryRecord = {
  id: 'YBX-7F3K2Q',
  type: 'contact',
  createdAt: '2026-12-09T22:30:00.000Z',
  contact: { name: 'Asha Verma', email: 'asha@example.com', company: undefined, phone: undefined },
  details: { message: 'Hello there, we need an audit.', services: undefined, product: undefined, stage: undefined, engagement: undefined, timeline: undefined, role: undefined },
  source: { page: '/contact-us', referrer: undefined },
}

/** A stand-in for D1 that records what it is asked to run. */
function fakeD1(options: { tableExists: boolean }) {
  let tableExists = options.tableExists
  const ran: { query: string, values: unknown[] }[] = []
  const batches: string[][] = []

  const prepare = (query: string): D1Statement & { query: string, values: unknown[] } => {
    const statement = {
      query,
      values: [] as unknown[],
      bind(...values: unknown[]) {
        statement.values = values
        return statement
      },
      async run() {
        if (/^(INSERT|UPDATE)/.test(query) && !tableExists) throw new Error('D1_ERROR: no such table: inquiries')
        ran.push({ query, values: statement.values })
        return {}
      },
    }
    return statement
  }

  const database: D1Like = {
    prepare,
    async batch(statements) {
      batches.push((statements as unknown as { query: string }[]).map(statement => statement.query))
      tableExists = true
      return []
    },
  }
  return { database, ran, batches }
}

describe('storing an inquiry in D1', () => {
  it('inserts one row with the details as JSON', async () => {
    const { database, ran, batches } = fakeD1({ tableExists: true })
    await storeInD1(database, record)
    expect(batches).toHaveLength(0)
    expect(ran).toHaveLength(1)
    expect(ran[0]!.values.slice(0, 5)).toEqual(['YBX-7F3K2Q', 'contact', '2026-12-09T22:30:00.000Z', 'Asha Verma', 'asha@example.com'])
    expect(JSON.parse(String(ran[0]!.values[8]))).toMatchObject({ message: 'Hello there, we need an audit.' })
    expect(ran[0]!.values[7]).toBe('/contact-us')
  })

  it('creates the table on first use, then stores the inquiry', async () => {
    const { database, ran, batches } = fakeD1({ tableExists: false })
    await storeInD1(database, record)
    expect(batches).toEqual([INQUIRY_SCHEMA])
    expect(ran).toHaveLength(1)
  })

  it('passes on errors that are not about a missing table', async () => {
    const database: D1Like = {
      prepare: () => ({ bind() { return this }, run: async () => { throw new Error('D1_ERROR: disk full') } }),
      batch: async () => [],
    }
    await expect(storeInD1(database, record)).rejects.toThrow('disk full')
  })

  it('records which deliveries worked', async () => {
    const { database, ran } = fakeD1({ tableExists: true })
    await recordDelivery(database, 'YBX-7F3K2Q', { email: 'ok', webhook: 'skipped' })
    expect(ran[0]!.values).toEqual(['{"email":"ok","webhook":"skipped"}', 'YBX-7F3K2Q'])
  })

  it('uses the same statements as the migration file', () => {
    const migration = readFileSync(new URL('../../migrations/0001_inquiries.sql', import.meta.url), 'utf8')
    const statements = migration
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n')
      .split(';')
      .map(statement => statement.trim())
      .filter(Boolean)
    expect(statements).toEqual(INQUIRY_SCHEMA)
  })
})

describe('the rate limit', () => {
  it('uses the Cloudflare binding when there is one', async () => {
    const keys: string[] = []
    const limiter = { limit: async ({ key }: { key: string }) => { keys.push(key); return { success: keys.length <= 2 } } }
    expect(await isRateLimited('inquiry:1.2.3.4', limiter)).toBe(false)
    expect(await isRateLimited('inquiry:1.2.3.4', limiter)).toBe(false)
    expect(await isRateLimited('inquiry:1.2.3.4', limiter)).toBe(true)
    expect(keys).toEqual(['inquiry:1.2.3.4', 'inquiry:1.2.3.4', 'inquiry:1.2.3.4'])
  })

  it('allows five a minute per visitor without the binding', async () => {
    const results: boolean[] = []
    for (let attempt = 0; attempt < 7; attempt++) results.push(await isRateLimited('inquiry:test-visitor'))
    expect(results).toEqual([false, false, false, false, false, true, true])
    expect(await isRateLimited('inquiry:another-visitor')).toBe(false)
  })
})
