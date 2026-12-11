-- 0003_mail_messages: the Worker's email() handler stores a copy of each mail to
-- hello@ in shipsite_contact_messages next to the contact form's messages, as
-- (id, path = 'mail:<to>', payload JSON, created_at). email/topic/message were
-- NOT NULL for contact-form rows; a mail row has no such named fields, so the
-- columns become nullable. The table is rebuilt to keep every existing row.
DROP TABLE IF EXISTS shipsite_contact_messages_new;

CREATE TABLE shipsite_contact_messages_new (
  id TEXT PRIMARY KEY,
  path TEXT,
  payload TEXT,
  name TEXT,
  email TEXT,
  topic TEXT,
  message TEXT,
  ip_hash TEXT,
  created_at TEXT NOT NULL
);

INSERT INTO shipsite_contact_messages_new (id, path, payload, name, email, topic, message, ip_hash, created_at)
  SELECT id, path, payload, name, email, topic, message, ip_hash, created_at FROM shipsite_contact_messages;

DROP TABLE shipsite_contact_messages;
ALTER TABLE shipsite_contact_messages_new RENAME TO shipsite_contact_messages;

CREATE INDEX IF NOT EXISTS idx_contact_created_at
  ON shipsite_contact_messages (created_at);
