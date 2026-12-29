CREATE TABLE submissions (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  korean TEXT NOT NULL,
  map_term TEXT NOT NULL,
  area TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  type TEXT NOT NULL,
  safety TEXT NOT NULL,
  order_tip TEXT NOT NULL,
  note TEXT NOT NULL,
  hours TEXT NOT NULL,
  reservation TEXT NOT NULL,
  source_url TEXT NOT NULL,
  lat REAL,
  lng REAL,
  submitter TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  review_note TEXT,
  created_at TEXT NOT NULL,
  reviewed_at TEXT
);
CREATE INDEX submissions_status_created ON submissions (status, created_at DESC);
