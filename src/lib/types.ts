export type SessionSlot = 'morning' | 'noon' | 'evening';
export type SessionStatus = 'pending' | 'active' | 'completed' | 'skipped';
export type SortMethod = 'apple' | 'rules' | 'cloud';
export type ThoughtCategory = 'idea' | 'reflection' | 'note';

export interface Session {
  id: string;
  date: string;
  slot: SessionSlot;
  status: SessionStatus;
  transcript: string;
  started_at: number | null;
  ended_at: number | null;
  sorted_at: number | null;
  sort_method: SortMethod | null;
  created_at: number;
}

export interface Task {
  id: string;
  session_id: string;
  text: string;
  completed: number;
  priority: number;
  completed_at: number | null;
  created_at: number;
}

export interface Thought {
  id: string;
  session_id: string;
  text: string;
  category: ThoughtCategory | null;
  created_at: number;
}

export interface Setting {
  key: string;
  value: string;
}

export interface SortResult {
  tasks: Array<{ text: string; priority: number }>;
  thoughts: Array<{ text: string; category?: ThoughtCategory }>;
  method: SortMethod;
}
