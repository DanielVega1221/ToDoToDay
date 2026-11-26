import { useCallback, useEffect, useRef, useState } from 'react';
import { SOUND_TEST_FEEDBACK_MS } from '../constants';
import { playAlarmChime, unlockAudio } from '../utils/alarmSound';

/** Controles de la ventana y del sonido de prueba: dependen del bridge de Electron. */
export function useWidgetControls() {
  const [alwaysOnTop, setAlwaysOnTop] = useState(false);
  const [isTestingSound, setIsTestingSound] = useState(false);
  const soundTestTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;
    if (window.electronAPI) {
      void window.electronAPI
        .getAlwaysOnTop()
        .then((pinned) => {
          if (mounted) setAlwaysOnTop(pinned);
        })
        .catch(() => {});
    }
    return () => {
      mounted = false;
      if (soundTestTimerRef.current !== null) window.clearTimeout(soundTestTimerRef.current);
    };
  }, []);

  const toggleAlwaysOnTop = useCallback(async () => {
    if (!window.electronAPI) return;
    try {
      setAlwaysOnTop(await window.electronAPI.setAlwaysOnTop(!alwaysOnTop));
    } catch {
      // Si falla el IPC se conserva el estado anterior.
    }
  }, [alwaysOnTop]);

  const testSound = useCallback(async () => {
    unlockAudio();
    setIsTestingSound(true);
    if (soundTestTimerRef.current !== null) window.clearTimeout(soundTestTimerRef.current);
    soundTestTimerRef.current = window.setTimeout(() => {
      setIsTestingSound(false);
      soundTestTimerRef.current = null;
    }, SOUND_TEST_FEEDBACK_MS);
    await playAlarmChime();
  }, []);

  return { alwaysOnTop, isTestingSound, toggleAlwaysOnTop, testSound };
}
