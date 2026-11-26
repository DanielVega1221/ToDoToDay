import { describe, expect, it } from 'vitest';
import type { Task } from '../types/task';
import {
  appendTask,
  createTask,
  removeTask,
  resetTaskTimer,
  setTaskDuration,
  silenceTaskAlarm,
  tickTasks,
  toggleTaskCompletion,
  toggleTaskTimer,
} from './taskTransitions';

const sampleTask = (overrides: Partial<Task> = {}): Task => ({
  id: 't1',
  text: 'Escribir informe',
  completed: false,
  durationSeconds: 600,
  remainingSeconds: 600,
  isRunning: false,
  targetEndTime: null,
  alarming: false,
  ...overrides,
});

describe('transiciones de tareas', () => {
  it('agrega la tarea nueva al principio con el estado inicial limpio', () => {
    const previous = [sampleTask({ id: 'old' })];
    const next = appendTask(previous, 'Nueva', 60, 'new');
    expect(next[0]).toEqual(createTask('Nueva', 60, 'new'));
    expect(next[1]).toBe(previous[0]);
  });

  it('completar una tarea detiene su temporizador', () => {
    const running = sampleTask({ isRunning: true, targetEndTime: 1000 });
    const [result] = toggleTaskCompletion([running], 't1');
    expect(result.completed).toBe(true);
    expect(result.isRunning).toBe(false);
    expect(result.targetEndTime).toBeNull();
  });

  it('inicia, pausa y reanuda un temporizador desde su fecha objetivo', () => {
    const started = toggleTaskTimer([sampleTask()], 't1', 1000)[0];
    expect(started.isRunning).toBe(true);
    expect(started.targetEndTime).toBe(601000);

    const paused = toggleTaskTimer([started], 't1', 600500)[0];
    expect(paused.isRunning).toBe(false);
    expect(paused.remainingSeconds).toBe(1);

    const resumed = toggleTaskTimer([paused], 't1', 2000000)[0];
    expect(resumed.targetEndTime).toBe(2001000);
  });

  it('reinicia la alarma al activar un temporizador en estado de aviso', () => {
    const alarming = sampleTask({ alarming: true, remainingSeconds: 0 });
    const [result] = toggleTaskTimer([alarming], 't1', 0);
    expect(result.alarming).toBe(false);
    expect(result.remainingSeconds).toBe(600);
  });

  it('tickTasks mantiene la referencia cuando no hay cambios', () => {
    const tasks = [sampleTask()];
    expect(tickTasks(tasks, 1234)).toBe(tasks);
  });

  it('tickTasks marca como alarming al vencer el tiempo', () => {
    const running = sampleTask({ isRunning: true, targetEndTime: 5000 });
    const [result] = tickTasks([running], 5000);
    expect(result.remainingSeconds).toBe(0);
    expect(result.isRunning).toBe(false);
    expect(result.alarming).toBe(true);
  });

  it('cambiar la duración y silenciar dejan el timer en un estado válido', () => {
    const running = sampleTask({ isRunning: true, targetEndTime: 9999, alarming: true });
    const [withDuration] = setTaskDuration([running], 't1', 120);
    expect(withDuration).toMatchObject({
      durationSeconds: 120,
      remainingSeconds: 120,
      isRunning: false,
      alarming: false,
    });

    const [silenced] = silenceTaskAlarm([running], 't1');
    expect(silenced.alarming).toBe(false);

    const [reset] = resetTaskTimer([running], 't1');
    expect(reset).toMatchObject({ remainingSeconds: 600, isRunning: false });
  });

  it('elimina solo la tarea indicada', () => {
    const other = sampleTask({ id: 't2' });
    expect(removeTask([sampleTask(), other], 't1')).toEqual([other]);
  });
});
