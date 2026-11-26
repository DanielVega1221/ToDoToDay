import { EmptyState } from './components/EmptyState';
import { TaskForm } from './components/TaskForm';
import { TaskRow } from './components/TaskRow';
import { WidgetHeader } from './components/WidgetHeader';
import { useTaskStore } from './hooks/useTaskStore';
import { useWidgetControls } from './hooks/useWidgetControls';
import { formatShortToday } from './utils/time';

export default function App() {
  const store = useTaskStore();
  const controls = useWidgetControls();
  const isElectron = typeof window !== 'undefined' && Boolean(window.electronAPI?.isElectron);
  const pendingCount = store.tasks.filter((task) => !task.completed).length;
  const todayLabel = formatShortToday();

  return (
    <div
      className={
        isElectron
          ? 'flex h-screen w-screen flex-col overflow-hidden bg-white text-slate-900'
          : 'flex min-h-screen items-center justify-center bg-canvas p-4 sm:p-6'
      }
    >
      <div
        className={
          isElectron
            ? 'flex h-full w-full flex-col bg-white'
            : 'flex h-[620px] max-h-[calc(100vh-2rem)] w-full max-w-[430px] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_20px_48px_-14px_rgba(15,23,42,0.14)]'
        }
      >
        <WidgetHeader
          isElectron={isElectron}
          todayLabel={todayLabel}
          taskCount={store.tasks.length}
          pendingCount={pendingCount}
          alwaysOnTop={controls.alwaysOnTop}
          isTestingSound={controls.isTestingSound}
          onTestSound={() => void controls.testSound()}
          onToggleAlwaysOnTop={() => void controls.toggleAlwaysOnTop()}
          onMinimize={() => window.electronAPI?.minimizeWidget()}
          onClose={() => window.electronAPI?.closeWidget()}
        />

        <TaskForm
          inputRef={store.inputRef}
          text={store.textInput}
          minutes={store.minutesInput}
          onTextChange={store.setTextInput}
          onMinutesChange={store.setMinutesInput}
          onSubmit={(event) => {
            event.preventDefault();
            store.addTask();
          }}
        />

        <main className="flex-1 overflow-y-auto">
          {!store.isLoaded ? null : store.tasks.length === 0 ? (
            <EmptyState />
          ) : (
            <ul className="divide-y divide-slate-100">
              {store.tasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  isEditingTimer={store.editingTimerId === task.id}
                  editingMinutes={store.editingMinutes}
                  onToggleComplete={store.toggleTask}
                  onDelete={store.deleteTask}
                  onToggleTimer={store.toggleTimer}
                  onResetTimer={store.resetTimer}
                  onSilenceAlarm={store.silenceAlarm}
                  onStartEditTimer={store.startEditTimer}
                  onSaveInlineTimer={store.saveInlineTimer}
                  onCancelEditTimer={store.cancelEditTimer}
                  onEditingMinutesChange={store.setEditingMinutes}
                />
              ))}
            </ul>
          )}
        </main>

        <footer className="border-t border-slate-100 bg-slate-50/50 px-4 py-2 text-[11px] text-slate-400">
          En caché solo se guardan las tareas sin marcar.
        </footer>
      </div>
    </div>
  );
}
