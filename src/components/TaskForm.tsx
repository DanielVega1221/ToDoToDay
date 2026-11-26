import { Clock, Plus } from 'lucide-react';
import type { FormEvent, RefObject } from 'react';

interface TaskFormProps {
  inputRef: RefObject<HTMLInputElement | null>;
  text: string;
  minutes: string;
  onTextChange: (value: string) => void;
  onMinutesChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function TaskForm({
  inputRef,
  text,
  minutes,
  onTextChange,
  onMinutesChange,
  onSubmit,
}: TaskFormProps) {
  return (
    <form onSubmit={onSubmit} className="flex items-center gap-2 border-b border-slate-100 px-3.5 py-3">
      <label htmlFor="widget-task-input" className="sr-only">
        Nueva tarea
      </label>
      <input
        ref={inputRef}
        id="widget-task-input"
        type="text"
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
        placeholder="Nueva tarea..."
        autoComplete="off"
        autoFocus
        className="min-h-[42px] min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-brand focus:bg-white focus:outline-none"
      />

      <div
        className="flex min-h-[42px] items-center rounded-xl border border-slate-200 bg-slate-50/70 px-2 focus-within:border-brand focus-within:bg-white"
        title="Duración en minutos (opcional)"
      >
        <Clock className="mr-1 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        <label htmlFor="widget-minutes-input" className="sr-only">
          Minutos del temporizador
        </label>
        <input
          id="widget-minutes-input"
          type="number"
          min="0"
          max="999"
          step="any"
          value={minutes}
          onChange={(event) => onMinutesChange(event.target.value)}
          placeholder="0"
          className="w-9 bg-transparent text-center font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <span className="select-none text-[11px] text-slate-400">m</span>
      </div>

      <button
        type="submit"
        disabled={text.trim().length === 0}
        aria-label="Agregar tarea"
        className="flex h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-xl bg-brand text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
      </button>
    </form>
  );
}
