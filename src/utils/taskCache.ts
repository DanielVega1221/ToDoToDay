import { BROWSER_CACHE_KEY } from '../constants';
import type { PendingTask, Task } from '../types/task';

function isPendingTask(value: unknown): value is PendingTask {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && typeof item.text === 'string';
}

function nonNegativeNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}

/** Convierte datos no confiables del caché en tareas válidas y sin estado activo. */
export function sanitizeCachedItems(raw: unknown): Task[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isPendingTask).map((item) => {
    const durationSeconds = nonNegativeNumber(item.durationSeconds);
    const parsedRemaining = Number(item.remainingSeconds);
    const remainingSeconds = Number.isFinite(parsedRemaining)
      ? Math.max(0, Math.min(durationSeconds, parsedRemaining))
      : durationSeconds;

    return {
      id: item.id,
      text: item.text,
      completed: false,
      durationSeconds,
      remainingSeconds,
      isRunning: false,
      targetEndTime: null,
      alarming: false,
    };
  });
}

export function toPendingCachePayload(tasks: Task[]): PendingTask[] {
  return tasks
    .filter((task) => !task.completed)
    .map((task) => ({
      id: task.id,
      text: task.text,
      durationSeconds: task.durationSeconds,
      remainingSeconds: task.remainingSeconds,
    }));
}

export async function loadPendingTasksFromCache(): Promise<Task[]> {
  if (typeof window !== 'undefined' && window.electronAPI) {
    try {
      return sanitizeCachedItems(await window.electronAPI.loadPendingTasks());
    } catch {
      return [];
    }
  }

  try {
    const raw = localStorage.getItem(BROWSER_CACHE_KEY);
    return raw ? sanitizeCachedItems(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export function savePendingTasksToCache(tasks: Task[]): void {
  const pendingOnly = toPendingCachePayload(tasks);

  if (typeof window !== 'undefined' && window.electronAPI) {
    void window.electronAPI.savePendingTasks(pendingOnly).catch(() => {});
    return;
  }

  // En el navegador no hay bridge IPC: localStorage es la única fuente.
  try {
    localStorage.setItem(BROWSER_CACHE_KEY, JSON.stringify(pendingOnly));
  } catch {
    // Modo privado o cuota agotada: la app sigue funcionando en memoria.
  }
}
