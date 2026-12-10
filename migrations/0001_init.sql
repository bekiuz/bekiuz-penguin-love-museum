CREATE TABLE IF NOT EXISTS museums (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS museum_memories (
  museum_id TEXT NOT NULL,
  position INTEGER NOT NULL,
  file_name TEXT NOT NULL,
  data_url TEXT NOT NULL,
  PRIMARY KEY (museum_id, position),
  FOREIGN KEY (museum_id) REFERENCES museums(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_museum_memories_museum_id
ON museum_memories(museum_id);
