-- 0001_init: the tables the site's Worker needs (backend contract).
--
-- shipsite_contact_messages keeps one row per contact-form message. The
-- id/path/payload columns follow the shape the owner's Studio inbox reads
-- (id = 'msg_' + 16 lowercase hex chars); the named columns carry the same
-- fields for the backend contract's readers. ip_hash is used only for rate
-- limiting and is never shown.
--
-- shipsite_facts mirrors the home ledger (fact, value, status
-- verified|unconfirmed, source, observed date) so the owner can update a
-- fact in D1; the rendered ledger ships in content/home.json.

CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT,
  payload TEXT,
  name TEXT,
  email TEXT NOT NULL,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  ip_hash TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_created_at
  ON shipsite_contact_messages (created_at);

CREATE TABLE IF NOT EXISTS shipsite_facts (
  fact TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('verified', 'unconfirmed')),
  source_url TEXT NOT NULL,
  observed_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
