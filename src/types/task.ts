/** Estado completo de una tarea en memoria. */
export interface Task {
  id: string;
  text: string;
  completed: boolean;
  durationSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  targetEndTime: number | null;
  alarming: boolean;
}

/** Subconjunto persistido: el estado del temporizador se reconstruye al abrir. */
export interface PendingTask {
  id: string;
  text: string;
  durationSeconds: number;
  remainingSeconds: number;
}
