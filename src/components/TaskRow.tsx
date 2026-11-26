import { Bell, Check, Clock, Pause, Play, RotateCcw, Trash2 } from 'lucide-react';
import { memo } from 'react';
import type { Task } from '../types/task';
import { formatCountdown, getProgressPercent } from '../utils/time';

interface TaskRowProps {
  task: Task;
  isEditingTimer: boolean;
  editingMinutes: string;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleTimer: (id: string) => void;
  onResetTimer: (id: string) => void;
  onSilenceAlarm: (id: string) => void;
  onStartEditTimer: (task: Task) => void;
  onSaveInlineTimer: (id: string) => void;
  onCancelEditTimer: () => void;
  onEditingMinutesChange: (value: string) => void;
}

function TaskRowComponent({
  task,
  isEditingTimer,
  editingMinutes,
  onToggleComplete,
  onDelete,
  onToggleTimer,
  onResetTimer,
  onSilenceAlarm,
  onStartEditTimer,
  onSaveInlineTimer,
  onCancelEditTimer,
  onEditingMinutesChange,
}: TaskRowProps) {
  const hasTimer = task.durationSeconds > 0;
  const progressPct = getProgressPercent(task);

  return (
    <li
      className={`relative transition-colors ${
        task.alarming ? 'bg-amber-50/90' : 'hover:bg-slate-50/80'
      }`}
    >
      <div className="flex min-h-[54px] items-center gap-1 px-2 py-1.5">
        <button
          type="button"
          onClick={() => onToggleComplete(task.id)}
          aria-label={task.completed ? `Desmarcar "${task.text}"` : `Completar "${task.text}"`}
          aria-pressed={task.completed}
          className="flex h-11 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg"
        >
          <span
            className={`flex h-[20px] w-[20px] items-center justify-center rounded-full border-2 transition-colors ${
              task.completed
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-slate-300 bg-white hover:border-slate-400'
            }`}
          >
            {task.completed && <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />}
          </span>
        </button>

        <div className="min-w-0 flex-1 py-1">
          <button
            type="button"
            onClick={() => onToggleComplete(task.id)}
            className={`w-full cursor-pointer break-words text-left text-[14px] leading-snug ${
              task.completed ? 'text-slate-400 line-through' : 'text-slate-800'
            }`}
          >
            {task.text}
          </button>

          {!task.completed && isEditingTimer && (
            <div className="mt-1.5 flex items-center gap-1.5">
              <input
                type="number"
                min="0"
                max="999"
                step="any"
                value={editingMinutes}
                onChange={(event) => onEditingMinutesChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    onSaveInlineTimer(task.id);
                  } else if (event.key === 'Escape') {
                    onCancelEditTimer();
                  }
                }}
                placeholder="Min"
                autoFocus
                className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-800 focus:border-brand focus:outline-none tabular-nums"
              />
              <button
                type="button"
                onClick={() => onSaveInlineTimer(task.id)}
                className="cursor-pointer rounded-lg bg-brand px-2.5 py-1 text-[11px] font-medium text-white hover:bg-brand-hover"
              >
                Listo
              </button>
              <button
                type="button"
                onClick={onCancelEditTimer}
                className="cursor-pointer rounded-lg px-2 py-1 text-[11px] text-slate-500 hover:bg-slate-200/70"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {!task.completed && task.alarming && (
            <button
              type="button"
              onClick={() => onSilenceAlarm(task.id)}
              className="mr-1 inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-600 px-2.5 text-xs font-medium text-white transition-colors hover:bg-amber-700"
            >
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              Tiempo · Parar
            </button>
          )}

          {!task.completed && hasTimer && !task.alarming && (
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => onStartEditTimer(task)}
                title="Cambiar minutos"
                className={`cursor-pointer rounded-md px-1.5 py-1 font-mono text-xs tabular-nums transition-colors ${
                  task.isRunning
                    ? 'font-semibold text-brand'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                {formatCountdown(task.remainingSeconds)}
              </button>

              <button
                type="button"
                onClick={() => onToggleTimer(task.id)}
                aria-label={task.isRunning ? 'Pausar timer' : 'Iniciar timer'}
                title={task.isRunning ? 'Pausar' : 'Iniciar'}
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                  task.isRunning
                    ? 'bg-blue-50 text-brand hover:bg-blue-100'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                {task.isRunning ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              {task.remainingSeconds < task.durationSeconds && (
                <button
                  type="button"
                  onClick={() => onResetTimer(task.id)}
                  aria-label="Reiniciar timer"
                  title="Reiniciar"
                  className="flex h-9 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {!task.completed && !hasTimer && !isEditingTimer && (
            <button
              type="button"
              onClick={() => onStartEditTimer(task)}
              aria-label="Asignar temporizador"
              title="Asignar minutos"
              className="flex h-10 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-slate-100 hover:text-slate-600"
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onDelete(task.id)}
            aria-label={`Eliminar "${task.text}"`}
            title="Borrar tarea"
            className="flex h-10 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {hasTimer && !task.completed && (task.isRunning || progressPct > 0) && (
        <div className="h-[2px] w-full bg-slate-100">
          <div
            className={`h-full transition-[width] duration-300 ${
              task.alarming ? 'bg-amber-500' : 'bg-brand'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
    </li>
  );
}

/** Evita repintar todas las filas cuando cambia el segundo de un solo temporizador. */
export const TaskRow = memo(TaskRowComponent);
