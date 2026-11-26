import { DATE_LOCALE, MAX_TIMER_SECONDS, SECONDS_PER_MINUTE } from '../constants';
import type { Task } from '../types/task';

export function formatCountdown(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / SECONDS_PER_MINUTE);
  const seconds = safe % SECONDS_PER_MINUTE;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatShortToday(now: Date = new Date()): string {
  const formatted = new Intl.DateTimeFormat(DATE_LOCALE, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(now);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

/** Acepta coma o punto decimal y acota el resultado al rango del widget. */
export function parseMinutesToSeconds(input: string): number {
  const parsed = Number.parseFloat(input.replace(',', '.'));
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.min(MAX_TIMER_SECONDS, Math.round(parsed * SECONDS_PER_MINUTE));
}

export function formatMinutesForEdit(seconds: number): string {
  if (seconds <= 0) return '';
  return String(Math.round((seconds / SECONDS_PER_MINUTE) * 10) / 10);
}

export function getProgressPercent(
  task: Pick<Task, 'durationSeconds' | 'remainingSeconds'>
): number {
  if (task.durationSeconds <= 0) return 0;
  const elapsed = task.durationSeconds - task.remainingSeconds;
  return Math.max(0, Math.min(100, (elapsed / task.durationSeconds) * 100));
}
