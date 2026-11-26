import { Minus, Pin, PinOff, Volume2, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { IconButton } from './IconButton';

interface WidgetHeaderProps {
  isElectron: boolean;
  todayLabel: string;
  taskCount: number;
  pendingCount: number;
  alwaysOnTop: boolean;
  isTestingSound: boolean;
  onTestSound: () => void;
  onToggleAlwaysOnTop: () => void;
  onMinimize: () => void;
  onClose: () => void;
}

const dragRegion: CSSProperties = { WebkitAppRegion: 'drag' };
const noDragRegion: CSSProperties = { WebkitAppRegion: 'no-drag' };

export function WidgetHeader({
  isElectron,
  todayLabel,
  taskCount,
  pendingCount,
  alwaysOnTop,
  isTestingSound,
  onTestSound,
  onToggleAlwaysOnTop,
  onMinimize,
  onClose,
}: WidgetHeaderProps) {
  return (
    <header
      style={isElectron ? dragRegion : undefined}
      className="flex select-none items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5"
    >
      <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500">
        <span className="font-display whitespace-nowrap text-sm font-bold tracking-tight text-slate-900">
          ToDoToDay
        </span>
        <span className="text-slate-300" aria-hidden="true">
          ·
        </span>
        <span className="truncate whitespace-nowrap">{todayLabel}</span>
        {taskCount > 0 && (
          <>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="whitespace-nowrap tabular-nums">
              {pendingCount === 1 ? '1 pendiente' : `${pendingCount} pendientes`}
            </span>
          </>
        )}
      </div>

      <div
        style={isElectron ? noDragRegion : undefined}
        className="flex shrink-0 items-center gap-1"
      >
        <IconButton
          label="Probar sonido de alerta"
          icon={<Volume2 className="h-4 w-4" aria-hidden="true" />}
          active={isTestingSound}
          onClick={onTestSound}
        />

        {isElectron && (
          <>
            <IconButton
              label={alwaysOnTop ? 'Soltar ventana' : 'Fijar siempre visible'}
              icon={
                alwaysOnTop ? (
                  <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                )
              }
              active={alwaysOnTop}
              aria-pressed={alwaysOnTop}
              onClick={onToggleAlwaysOnTop}
            />
            <IconButton
              label="Minimizar"
              icon={<Minus className="h-4 w-4" aria-hidden="true" />}
              onClick={onMinimize}
            />
            <IconButton
              label="Cerrar"
              icon={<X className="h-4 w-4" aria-hidden="true" />}
              danger
              onClick={onClose}
            />
          </>
        )}
      </div>
    </header>
  );
}
