import type { InquiryRecord } from '#shared/inquiry'
import type { D1Like } from './settings'

/**
 * Stores inquiries in D1.
 *
 * The table is created on first use, so a fresh deploy (including one made
 * with the "Deploy to Cloudflare" button) needs no migration step. The
 * statements are the same as migrations/0001_inquiries.sql; a unit test keeps
 * the two in step.
 */
export const INQUIRY_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS inquiries (id TEXT PRIMARY KEY, type TEXT NOT NULL, created_at TEXT NOT NULL, name TEXT, email TEXT NOT NULL, company TEXT, phone TEXT, page TEXT, details TEXT NOT NULL, source TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', delivery TEXT)`,
  `CREATE INDEX IF NOT EXISTS inquiries_created_at ON inquiries (created_at)`,
  `CREATE INDEX IF NOT EXISTS inquiries_type ON inquiries (type)`,
  `CREATE INDEX IF NOT EXISTS inquiries_email ON inquiries (email)`,
]

const INSERT = `INSERT INTO inquiries (id, type, created_at, name, email, company, phone, page, details, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`

function insert(database: D1Like, record: InquiryRecord) {
  return database.prepare(INSERT).bind(
    record.id,
    record.type,
    record.createdAt,
    record.contact.name ?? null,
    record.contact.email,
    record.contact.company ?? null,
    record.contact.phone ?? null,
    record.source.page,
    JSON.stringify(record.details),
    JSON.stringify(record.source),
  ).run()
}

export async function storeInD1(database: D1Like, record: InquiryRecord): Promise<void> {
  try {
    await insert(database, record)
  }
  catch (error) {
    if (!/no such table/i.test(String((error as Error)?.message ?? error))) throw error
    await database.batch(INQUIRY_SCHEMA.map(statement => database.prepare(statement)))
    await insert(database, record)
  }
}

/** Records which of the deliveries worked, next to the stored inquiry. Best effort. */
export async function recordDelivery(database: D1Like, id: string, delivery: Record<string, string>): Promise<void> {
  await database.prepare(`UPDATE inquiries SET delivery = ? WHERE id = ?`).bind(JSON.stringify(delivery), id).run()
}

/** Development only: append the inquiry to a local file so the forms can be tried without any service. */
export async function storeInFile(record: InquiryRecord): Promise<void> {
  const { appendFile, mkdir } = await import('node:fs/promises')
  await mkdir('.data', { recursive: true })
  await appendFile('.data/inquiries.jsonl', `${JSON.stringify(record)}\n`, 'utf8')
}
