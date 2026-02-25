export const SPEECH_RESTART_INTERVAL_MS = 55_000;
export const SPEECH_RESTART_DELAY_MS = 100;
export const DEFAULT_LOCALE = 'de-DE';

export const SUPPORTED_LOCALES = [
  { code: 'de-DE', label: 'Deutsch' },
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'fr-FR', label: 'Francais' },
  { code: 'es-ES', label: 'Espanol' },
] as const;
