import type { Task } from '../types/task';

export function createTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createTask(text: string, durationSeconds: number, id: string): Task {
  return {
    id,
    text,
    completed: false,
    durationSeconds,
    remainingSeconds: durationSeconds,
    isRunning: false,
    targetEndTime: null,
    alarming: false,
  };
}

export function appendTask(tasks: Task[], text: string, durationSeconds: number, id: string): Task[] {
  return [createTask(text, durationSeconds, id), ...tasks];
}

export function toggleTaskCompletion(tasks: Task[], id: string): Task[] {
  return tasks.map((task) =>
    task.id === id
      ? {
          ...task,
          completed: !task.completed,
          isRunning: false,
          targetEndTime: null,
          alarming: false,
        }
      : task
  );
}

export function removeTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}

export function toggleTaskTimer(tasks: Task[], id: string, now: number): Task[] {
  return tasks.map((task) => {
    if (task.id !== id || task.completed || task.durationSeconds <= 0) return task;

    if (task.alarming) {
      return {
        ...task,
        alarming: false,
        remainingSeconds: task.durationSeconds,
        isRunning: false,
        targetEndTime: null,
      };
    }

    if (task.isRunning) {
      const left =
        task.targetEndTime !== null
          ? Math.max(0, Math.ceil((task.targetEndTime - now) / 1000))
          : task.remainingSeconds;
      return { ...task, isRunning: false, targetEndTime: null, remainingSeconds: left };
    }

    const startSeconds = task.remainingSeconds > 0 ? task.remainingSeconds : task.durationSeconds;
    return {
      ...task,
      remainingSeconds: startSeconds,
      isRunning: true,
      targetEndTime: now + startSeconds * 1000,
      alarming: false,
    };
  });
}

export function resetTaskTimer(tasks: Task[], id: string): Task[] {
  return tasks.map((task) =>
    task.id === id
      ? {
          ...task,
          isRunning: false,
          targetEndTime: null,
          remainingSeconds: task.durationSeconds,
          alarming: false,
        }
      : task
  );
}

export function silenceTaskAlarm(tasks: Task[], id: string): Task[] {
  return tasks.map((task) => (task.id === id ? { ...task, alarming: false } : task));
}

export function setTaskDuration(tasks: Task[], id: string, durationSeconds: number): Task[] {
  return tasks.map((task) =>
    task.id === id
      ? {
          ...task,
          durationSeconds,
          remainingSeconds: durationSeconds,
          isRunning: false,
          targetEndTime: null,
          alarming: false,
        }
      : task
  );
}

/**
 * Recalcula los temporizadores en marcha desde `targetEndTime` (no acumula deriva).
 * Devuelve la misma referencia cuando nada cambió para no disparar renderizados ni escrituras.
 */
export function tickTasks(tasks: Task[], now: number): Task[] {
  let changed = false;
  const next = tasks.map((task) => {
    if (!task.isRunning || task.targetEndTime === null) return task;

    const remaining = Math.max(0, Math.ceil((task.targetEndTime - now) / 1000));
    if (remaining === 0) {
      changed = true;
      return {
        ...task,
        remainingSeconds: 0,
        isRunning: false,
        targetEndTime: null,
        alarming: true,
      };
    }
    if (remaining !== task.remainingSeconds) {
      changed = true;
      return { ...task, remainingSeconds: remaining };
    }
    return task;
  });
  return changed ? next : tasks;
}
