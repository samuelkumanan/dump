import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'braindump.db';

const SCHEMA_SQL = `
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY NOT NULL,
  date TEXT NOT NULL,
  slot TEXT NOT NULL CHECK(slot IN ('morning', 'noon', 'evening')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'active', 'completed', 'skipped')),
  transcript TEXT NOT NULL DEFAULT '',
  started_at INTEGER,
  ended_at INTEGER,
  sorted_at INTEGER,
  sort_method TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
  UNIQUE(date, slot)
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY NOT NULL,
  session_id TEXT NOT NULL,
  text TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  priority INTEGER NOT NULL DEFAULT 0,
  completed_at INTEGER,
  created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS thoughts (
  id TEXT PRIMARY KEY NOT NULL,
  session_id TEXT NOT NULL,
  text TEXT NOT NULL,
  category TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions(date);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);
CREATE INDEX IF NOT EXISTS idx_tasks_session ON tasks(session_id);
CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
CREATE INDEX IF NOT EXISTS idx_thoughts_session ON thoughts(session_id);
`;

export async function initDatabase(db: SQLiteDatabase) {
  await db.execAsync(SCHEMA_SQL);

  const existing = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM settings'
  );
  if (!existing || existing.count === 0) {
    await db.execAsync(`
      INSERT OR IGNORE INTO settings (key, value) VALUES ('morning_time', '08:00');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('noon_time', '13:00');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('evening_time', '20:00');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('language', 'de-DE');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('llm_strategy', 'auto');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('session_duration', '300');
    `);
  }
}
