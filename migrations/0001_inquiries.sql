-- Inquiries sent from the website: project briefs, contact messages,
-- product requests, job applications and callbacks.
--
-- The Worker creates this table by itself the first time it stores an
-- inquiry (see server/utils/inquiry/store.ts, which runs these same
-- statements), so a deploy needs no separate migration step. The file is the
-- canonical schema and can also be applied with:
--   npx wrangler d1 migrations apply DB --remote

CREATE TABLE IF NOT EXISTS inquiries (id TEXT PRIMARY KEY, type TEXT NOT NULL, created_at TEXT NOT NULL, name TEXT, email TEXT NOT NULL, company TEXT, phone TEXT, page TEXT, details TEXT NOT NULL, source TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', delivery TEXT);

CREATE INDEX IF NOT EXISTS inquiries_created_at ON inquiries (created_at);

CREATE INDEX IF NOT EXISTS inquiries_type ON inquiries (type);

CREATE INDEX IF NOT EXISTS inquiries_email ON inquiries (email);
