CREATE TABLE wishes (
  id INTEGER PRIMARY KEY,
  body TEXT NOT NULL,
  file_key TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_wishes_created ON wishes (created_at DESC);
