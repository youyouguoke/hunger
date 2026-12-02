-- 0002_events: the site's own event store (owner-accounts.md). Aggregate
-- pages run with no session id, so sid stays NULL and no device identifier
-- is stored.

CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT,
  props TEXT,
  occurred_at TEXT NOT NULL,
  sid TEXT
);
CREATE INDEX IF NOT EXISTS idx_events_occurred_at ON shipsite_events (occurred_at);
