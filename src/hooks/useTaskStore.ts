import { useCallback, useEffect, useRef, useState } from 'react';
import { TICK_INTERVAL_MS } from '../constants';
import type { Task } from '../types/task';
import {
  requestNotificationPermission,
  sendTimerFinishedNotification,
  startAlarmLoop,
  stopAlarmLoop,
  unlockAudio,
} from '../utils/alarmSound';
import { loadPendingTasksFromCache, savePendingTasksToCache } from '../utils/taskCache';
import {
  appendTask,
  createTaskId,
  removeTask,
  resetTaskTimer,
  setTaskDuration,
  silenceTaskAlarm,
  tickTasks,
  toggleTaskCompletion,
  toggleTaskTimer,
} from '../utils/taskTransitions';
import { formatMinutesForEdit, parseMinutesToSeconds } from '../utils/time';

/** Estado del dominio, persistencia y temporizadores: sin JSX y sin Electron. */
export function useTaskStore() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [minutesInput, setMinutesInput] = useState('');
  const [editingTimerId, setEditingTimerId] = useState<string | null>(null);
  const [editingMinutes, setEditingMinutes] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const prevAlarmingIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let mounted = true;
    void loadPendingTasksFromCache().then((cached) => {
      if (!mounted) return;
      setTasks(cached);
      setIsLoaded(true);
    });
    return () => {
      mounted = false;
      stopAlarmLoop();
    };
  }, []);

  useEffect(() => {
    if (isLoaded) savePendingTasksToCache(tasks);
  }, [tasks, isLoaded]);

  useEffect(() => {
    const alarmingIds = new Set(tasks.filter((task) => task.alarming).map((task) => task.id));
    if (alarmingIds.size === 0) {
      stopAlarmLoop();
    } else {
      const justFinished = tasks.filter(
        (task) => task.alarming && !prevAlarmingIdsRef.current.has(task.id)
      );
      if (justFinished.length > 0) {
        startAlarmLoop();
        for (const task of justFinished) sendTimerFinishedNotification(task.text);
      }
    }
    prevAlarmingIdsRef.current = alarmingIds;
  }, [tasks]);

  const hasRunningTimer = tasks.some((task) => task.isRunning);

  useEffect(() => {
    if (!hasRunningTimer) return;
    const interval = window.setInterval(() => {
      const now = Date.now();
      setTasks((prev) => tickTasks(prev, now));
    }, TICK_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [hasRunningTimer]);

  const addTask = useCallback(() => {
    const text = textInput.trim();
    if (!text) return;
    unlockAudio();
    requestNotificationPermission();

    const durationSeconds = parseMinutesToSeconds(minutesInput);
    setTasks((prev) => appendTask(prev, text, durationSeconds, createTaskId()));
    setTextInput('');
    setMinutesInput('');
    inputRef.current?.focus();
  }, [textInput, minutesInput]);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) => toggleTaskCompletion(prev, id));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => removeTask(prev, id));
    setEditingTimerId((current) => (current === id ? null : current));
  }, []);

  const toggleTimer = useCallback((id: string) => {
    unlockAudio();
    requestNotificationPermission();
    const now = Date.now();
    setTasks((prev) => toggleTaskTimer(prev, id, now));
  }, []);

  const resetTimer = useCallback((id: string) => {
    setTasks((prev) => resetTaskTimer(prev, id));
  }, []);

  const silenceAlarm = useCallback((id: string) => {
    setTasks((prev) => silenceTaskAlarm(prev, id));
  }, []);

  const startEditTimer = useCallback((task: Task) => {
    setEditingTimerId(task.id);
    setEditingMinutes(formatMinutesForEdit(task.durationSeconds));
  }, []);

  const cancelEditTimer = useCallback(() => {
    setEditingTimerId(null);
    setEditingMinutes('');
  }, []);

  const saveInlineTimer = useCallback(
    (id: string) => {
      unlockAudio();
      setTasks((prev) => setTaskDuration(prev, id, parseMinutesToSeconds(editingMinutes)));
      cancelEditTimer();
    },
    [editingMinutes, cancelEditTimer]
  );

  return {
    tasks,
    isLoaded,
    textInput,
    minutesInput,
    editingTimerId,
    editingMinutes,
    inputRef,
    setTextInput,
    setMinutesInput,
    setEditingMinutes,
    addTask,
    toggleTask,
    deleteTask,
    toggleTimer,
    resetTimer,
    silenceAlarm,
    startEditTimer,
    cancelEditTimer,
    saveInlineTimer,
  };
}
