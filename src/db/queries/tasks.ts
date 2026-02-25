import type { SQLiteDatabase } from 'expo-sqlite';
import type { Task } from '@/lib/types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export async function getTasksForSession(
  db: SQLiteDatabase,
  sessionId: string
): Promise<Task[]> {
  return db.getAllAsync<Task>(
    'SELECT * FROM tasks WHERE session_id = ? ORDER BY priority DESC, created_at ASC',
    [sessionId]
  );
}

export async function getAllTasks(
  db: SQLiteDatabase,
  filter: 'all' | 'open' | 'completed' = 'all'
): Promise<Task[]> {
  const where =
    filter === 'open'
      ? 'WHERE t.completed = 0'
      : filter === 'completed'
        ? 'WHERE t.completed = 1'
        : '';

  return db.getAllAsync<Task>(
    `SELECT t.* FROM tasks t JOIN sessions s ON t.session_id = s.id ${where} ORDER BY s.date DESC, t.created_at DESC`
  );
}

export async function insertTask(
  db: SQLiteDatabase,
  sessionId: string,
  text: string,
  priority: number = 0
): Promise<string> {
  const id = generateId();
  await db.runAsync(
    'INSERT INTO tasks (id, session_id, text, completed, priority, created_at) VALUES (?, ?, ?, 0, ?, ?)',
    [id, sessionId, text, priority, Date.now()]
  );
  return id;
}

export async function toggleTask(
  db: SQLiteDatabase,
  id: string
): Promise<void> {
  const task = await db.getFirstAsync<Task>(
    'SELECT * FROM tasks WHERE id = ?',
    [id]
  );
  if (!task) return;

  const newCompleted = task.completed ? 0 : 1;
  const completedAt = newCompleted ? Date.now() : null;

  await db.runAsync(
    'UPDATE tasks SET completed = ?, completed_at = ? WHERE id = ?',
    [newCompleted, completedAt, id]
  );
}

export async function deleteTask(
  db: SQLiteDatabase,
  id: string
): Promise<void> {
  await db.runAsync('DELETE FROM tasks WHERE id = ?', [id]);
}

export async function getOpenTaskCount(
  db: SQLiteDatabase
): Promise<number> {
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM tasks WHERE completed = 0'
  );
  return result?.count ?? 0;
}
