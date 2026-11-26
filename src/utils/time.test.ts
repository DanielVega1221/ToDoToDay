import { describe, expect, it } from 'vitest';
import { MAX_TIMER_SECONDS } from '../constants';
import {
  formatCountdown,
  formatMinutesForEdit,
  getProgressPercent,
  parseMinutesToSeconds,
} from './time';

describe('formatCountdown', () => {
  it('muestra minutos y segundos con dos dígitos', () => {
    expect(formatCountdown(65)).toBe('01:05');
  });

  it('añade horas cuando hace falta', () => {
    expect(formatCountdown(3661)).toBe('1:01:01');
  });

  it('nunca muestra valores negativos', () => {
    expect(formatCountdown(-5)).toBe('00:00');
    expect(formatCountdown(Number.NaN)).toBe('00:00');
  });
});

describe('parseMinutesToSeconds', () => {
  it('acepta coma decimal y redondea a segundos', () => {
    expect(parseMinutesToSeconds('1,5')).toBe(90);
    expect(parseMinutesToSeconds('0,4')).toBe(24);
  });

  it('descarta entradas vacías o negativas', () => {
    expect(parseMinutesToSeconds('')).toBe(0);
    expect(parseMinutesToSeconds('-2')).toBe(0);
    expect(parseMinutesToSeconds('abc')).toBe(0);
  });

  it('acota el valor al límite del widget', () => {
    expect(parseMinutesToSeconds('1000')).toBe(MAX_TIMER_SECONDS);
  });
});

describe('formatMinutesForEdit', () => {
  it('representa los segundos en minutos con un decimal', () => {
    expect(formatMinutesForEdit(90)).toBe('1.5');
    expect(formatMinutesForEdit(0)).toBe('');
  });
});

describe('getProgressPercent', () => {
  it('calcula el porcentaje transcurrido', () => {
    expect(getProgressPercent({ durationSeconds: 100, remainingSeconds: 25 })).toBe(75);
  });

  it('acota entre 0 y 100 y tolera tareas sin temporizador', () => {
    expect(getProgressPercent({ durationSeconds: 0, remainingSeconds: 0 })).toBe(0);
    expect(getProgressPercent({ durationSeconds: 100, remainingSeconds: 150 })).toBe(0);
    expect(getProgressPercent({ durationSeconds: 100, remainingSeconds: -20 })).toBe(100);
  });
});
