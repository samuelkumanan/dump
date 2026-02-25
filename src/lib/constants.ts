export const DEFAULT_SESSION_DURATION = 300; // 5 minutes in seconds

export const DEFAULT_SESSION_TIMES = {
  morning: '08:00',
  noon: '13:00',
  evening: '20:00',
} as const;

export const DEFAULT_LANGUAGE = 'de-DE';

export const SETTINGS_KEYS = {
  MORNING_TIME: 'morning_time',
  NOON_TIME: 'noon_time',
  EVENING_TIME: 'evening_time',
  LANGUAGE: 'language',
  LLM_STRATEGY: 'llm_strategy',
  SESSION_DURATION: 'session_duration',
} as const;
