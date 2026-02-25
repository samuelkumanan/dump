import type { SQLiteDatabase } from 'expo-sqlite';
import type { Session, SessionSlot, SessionStatus } from '@/lib/types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export async function getSessionsForDate(
  db: SQLiteDatabase,
  date: string
): Promise<Session[]> {
  return db.getAllAsync<Session>(
    'SELECT * FROM sessions WHERE date = ? ORDER BY CASE slot WHEN \'morning\' THEN 1 WHEN \'noon\' THEN 2 WHEN \'evening\' THEN 3 END',
    [date]
  );
}

export async function getSessionById(
  db: SQLiteDatabase,
  id: string
): Promise<Session | null> {
  return db.getFirstAsync<Session>(
    'SELECT * FROM sessions WHERE id = ?',
    [id]
  );
}

export async function ensureTodaySessions(
  db: SQLiteDatabase,
  date: string
): Promise<Session[]> {
  const existing = await getSessionsForDate(db, date);
  if (existing.length === 3) return existing;

  const slots: SessionSlot[] = ['morning', 'noon', 'evening'];
  const existingSlots = new Set(existing.map((s) => s.slot));

  for (const slot of slots) {
    if (!existingSlots.has(slot)) {
      await db.runAsync(
        'INSERT OR IGNORE INTO sessions (id, date, slot, status, transcript, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [generateId(), date, slot, 'pending', '', Date.now()]
      );
    }
  }

  return getSessionsForDate(db, date);
}

export async function startSession(
  db: SQLiteDatabase,
  id: string
): Promise<void> {
  await db.runAsync(
    'UPDATE sessions SET status = ?, started_at = ? WHERE id = ?',
    ['active', Date.now(), id]
  );
}

export async function completeSession(
  db: SQLiteDatabase,
  id: string,
  transcript: string
): Promise<void> {
  await db.runAsync(
    'UPDATE sessions SET status = ?, ended_at = ?, transcript = ? WHERE id = ?',
    ['completed', Date.now(), transcript, id]
  );
}

export async function updateTranscript(
  db: SQLiteDatabase,
  id: string,
  transcript: string
): Promise<void> {
  await db.runAsync(
    'UPDATE sessions SET transcript = ? WHERE id = ?',
    [transcript, id]
  );
}

export async function markSessionSorted(
  db: SQLiteDatabase,
  id: string,
  method: string
): Promise<void> {
  await db.runAsync(
    'UPDATE sessions SET sorted_at = ?, sort_method = ? WHERE id = ?',
    [Date.now(), method, id]
  );
}

export async function updateSessionStatus(
  db: SQLiteDatabase,
  id: string,
  status: SessionStatus
): Promise<void> {
  await db.runAsync(
    'UPDATE sessions SET status = ? WHERE id = ?',
    [status, id]
  );
}

export async function getRecentSessions(
  db: SQLiteDatabase,
  limit: number = 30
): Promise<Session[]> {
  return db.getAllAsync<Session>(
    'SELECT * FROM sessions WHERE status = ? ORDER BY date DESC, CASE slot WHEN \'morning\' THEN 1 WHEN \'noon\' THEN 2 WHEN \'evening\' THEN 3 END LIMIT ?',
    ['completed', limit]
  );
}
