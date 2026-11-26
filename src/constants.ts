/** Valores compartidos por la lógica del widget. */

export const SECONDS_PER_MINUTE = 60;
export const MAX_TIMER_MINUTES = 999;
export const MAX_TIMER_SECONDS = MAX_TIMER_MINUTES * SECONDS_PER_MINUTE;

export const TICK_INTERVAL_MS = 250;
export const ALARM_REPEAT_INTERVAL_MS = 2400;
export const ALARM_MAX_REPEATS = 7;
export const SOUND_TEST_FEEDBACK_MS = 900;

export const DATE_LOCALE = 'es-ES';
export const NOTIFICATION_TITLE = 'Tiempo terminado';
export const BROWSER_CACHE_KEY = 'todotoday_widget_pending_v1';

/** Campana A5 → C#6 → E6. La usan tanto Web Audio como el respaldo WAV. */
export const CHIME_NOTES = [
  { frequency: 880, startSec: 0, durationSec: 0.28 },
  { frequency: 1108.73, startSec: 0.14, durationSec: 0.3 },
  { frequency: 1318.51, startSec: 0.28, durationSec: 0.55 },
] as const;

export const CHIME_SAMPLE_RATE = 44100;
export const CHIME_DURATION_SEC = 0.9;
export const CHIME_ATTACK_SEC = 0.012;
export const CHIME_DECAY = 6.5;
export const CHIME_OVERTONES_GAIN = 0.3;
export const CHIME_AMPLITUDE = 0.42;
export const CHIME_FALLBACK_VOLUME = 0.85;

export const CHIME_WEB_AUDIO = {
  preRollSec: 0.01,
  attackSec: 0.015,
  peakGain: 0.45,
  overtoneGain: 0.25,
  tailSec: 0.03,
  minGain: 0.0001,
} as const;
