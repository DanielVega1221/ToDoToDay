import { describe, expect, it } from 'vitest';
import type { Task } from '../types/task';
import { sanitizeCachedItems, toPendingCachePayload } from './taskCache';

describe('sanitizeCachedItems', () => {
  it('conserva un resto de cero en vez de reponer la duración', () => {
    const [task] = sanitizeCachedItems([
      { id: 't1', text: 'Vencida', durationSeconds: 60, remainingSeconds: 0 },
    ]);
    expect(task.remainingSeconds).toBe(0);
  });

  it('acota los valores y descarta entradas inválidas', () => {
    const tasks = sanitizeCachedItems([
      { id: 't1', text: 'Exceso', durationSeconds: -5, remainingSeconds: 999 },
      { id: 't2', text: 'Sin datos', durationSeconds: 'abc', remainingSeconds: 'abc' },
      { id: 42, text: 'ID inválido' },
      null,
    ]);

    expect(tasks).toHaveLength(2);
    expect(tasks[0]).toMatchObject({ durationSeconds: 0, remainingSeconds: 0 });
    expect(tasks[1]).toMatchObject({ durationSeconds: 0, remainingSeconds: 0 });
    expect(tasks.every((task) => !task.isRunning && !task.alarming && !task.completed)).toBe(true);
  });

  it('devuelve una lista vacía si el caché no es un arreglo', () => {
    expect(sanitizeCachedItems({ id: 't1' })).toEqual([]);
  });
});

describe('toPendingCachePayload', () => {
  it('guarda solo las tareas sin completar y sin estado de ejecución', () => {
    const completed: Task = {
      id: 't1',
      text: 'Hecha',
      completed: true,
      durationSeconds: 60,
      remainingSeconds: 0,
      isRunning: false,
      targetEndTime: null,
      alarming: false,
    };
    const pending: Task = { ...completed, id: 't2', text: 'Pendiente', completed: false };
    expect(toPendingCachePayload([completed, pending])).toEqual([
      { id: 't2', text: 'Pendiente', durationSeconds: 60, remainingSeconds: 0 },
    ]);
  });
});
