import type { SQLiteDatabase } from 'expo-sqlite';
import type { Thought, ThoughtCategory } from '@/lib/types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export async function getThoughtsForSession(
  db: SQLiteDatabase,
  sessionId: string
): Promise<Thought[]> {
  return db.getAllAsync<Thought>(
    'SELECT * FROM thoughts WHERE session_id = ? ORDER BY created_at ASC',
    [sessionId]
  );
}

export async function insertThought(
  db: SQLiteDatabase,
  sessionId: string,
  text: string,
  category?: ThoughtCategory
): Promise<string> {
  const id = generateId();
  await db.runAsync(
    'INSERT INTO thoughts (id, session_id, text, category, created_at) VALUES (?, ?, ?, ?, ?)',
    [id, sessionId, text, category ?? null, Date.now()]
  );
  return id;
}

export async function deleteThought(
  db: SQLiteDatabase,
  id: string
): Promise<void> {
  await db.runAsync('DELETE FROM thoughts WHERE id = ?', [id]);
}
