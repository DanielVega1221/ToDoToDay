import {
  ALARM_MAX_REPEATS,
  ALARM_REPEAT_INTERVAL_MS,
  CHIME_AMPLITUDE,
  CHIME_ATTACK_SEC,
  CHIME_DECAY,
  CHIME_DURATION_SEC,
  CHIME_FALLBACK_VOLUME,
  CHIME_NOTES,
  CHIME_OVERTONES_GAIN,
  CHIME_SAMPLE_RATE,
  CHIME_WEB_AUDIO,
  NOTIFICATION_TITLE,
} from '../constants';

let sharedAudioCtx: AudioContext | null = null;
let alarmIntervalId: number | null = null;
let alarmRepeatCount = 0;
let cachedWavUrl: string | null = null;
let reusableAudio: HTMLAudioElement | null = null;
const activeOscillators = new Set<OscillatorNode>();

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const legacyWindow = window as Window & { webkitAudioContext?: typeof AudioContext };
  const AudioCtx = window.AudioContext ?? legacyWindow.webkitAudioContext;
  if (!AudioCtx) return null;
  sharedAudioCtx ??= new AudioCtx();
  return sharedAudioCtx;
}

/**
 * Genera una campana PCM de 16 bits en memoria para sonar sin archivos externos.
 * El resultado se cachea durante toda la sesión.
 */
function getChimeWavUrl(): string {
  if (cachedWavUrl) return cachedWavUrl;

  const numSamples = Math.floor(CHIME_SAMPLE_RATE * CHIME_DURATION_SEC);
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, CHIME_SAMPLE_RATE, true);
  view.setUint32(28, CHIME_SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / CHIME_SAMPLE_RATE;
    let sample = 0;

    for (const note of CHIME_NOTES) {
      const localT = t - note.startSec;
      if (localT < 0 || localT > note.durationSec) continue;
      const attack = Math.min(1, localT / CHIME_ATTACK_SEC);
      const decay = Math.exp(-localT * CHIME_DECAY);
      const fundamental = Math.sin(2 * Math.PI * note.frequency * localT);
      const overtone =
        CHIME_OVERTONES_GAIN * Math.sin(2 * Math.PI * note.frequency * 2 * localT);
      sample += (fundamental + overtone) * attack * decay * CHIME_AMPLITUDE;
    }

    view.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, sample)) * 32767), true);
  }

  cachedWavUrl = URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
  return cachedWavUrl;
}

export function unlockAudio(): void {
  const ctx = getAudioContext();
  if (ctx?.state === 'suspended') void ctx.resume().catch(() => {});
  if (typeof window !== 'undefined' && !reusableAudio) {
    reusableAudio = new Audio(getChimeWavUrl());
    reusableAudio.preload = 'auto';
  }
}

export async function playAlarmChime(): Promise<boolean> {
  const ctx = getAudioContext();
  if (ctx) {
    try {
      if (ctx.state === 'suspended') await ctx.resume();
      if (ctx.state === 'running') {
        const now = ctx.currentTime + CHIME_WEB_AUDIO.preRollSec;

        for (const note of CHIME_NOTES) {
          const start = now + note.startSec;
          const end = start + note.durationSec;
          const osc = ctx.createOscillator();
          const overtone = ctx.createOscillator();
          const overtoneGain = ctx.createGain();
          const gain = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(note.frequency, start);
          overtone.type = 'sine';
          overtone.frequency.setValueAtTime(note.frequency * 2, start);
          overtoneGain.gain.setValueAtTime(CHIME_WEB_AUDIO.overtoneGain, start);

          gain.gain.setValueAtTime(CHIME_WEB_AUDIO.minGain, start);
          gain.gain.linearRampToValueAtTime(CHIME_WEB_AUDIO.peakGain, start + CHIME_WEB_AUDIO.attackSec);
          gain.gain.exponentialRampToValueAtTime(CHIME_WEB_AUDIO.minGain, end);

          osc.connect(gain);
          overtone.connect(overtoneGain);
          overtoneGain.connect(gain);
          gain.connect(ctx.destination);

          activeOscillators.add(osc);
          osc.onended = () => {
            activeOscillators.delete(osc);
            osc.disconnect();
            overtone.disconnect();
            overtoneGain.disconnect();
            gain.disconnect();
          };

          osc.start(start);
          overtone.start(start);
          osc.stop(end + CHIME_WEB_AUDIO.tailSec);
          overtone.stop(end + CHIME_WEB_AUDIO.tailSec);
        }
        return true;
      }
    } catch {
      // Web Audio no disponible: se usa el respaldo WAV.
    }
  }

  try {
    reusableAudio ??= new Audio(getChimeWavUrl());
    reusableAudio.currentTime = 0;
    reusableAudio.volume = CHIME_FALLBACK_VOLUME;
    await reusableAudio.play();
    return true;
  } catch {
    return false;
  }
}

export function startAlarmLoop(): void {
  stopAlarmLoop();
  void playAlarmChime();

  alarmIntervalId = window.setInterval(() => {
    alarmRepeatCount += 1;
    if (alarmRepeatCount >= ALARM_MAX_REPEATS) {
      stopAlarmLoop();
      return;
    }
    void playAlarmChime();
  }, ALARM_REPEAT_INTERVAL_MS);
}

export function stopAlarmLoop(): void {
  if (alarmIntervalId !== null) {
    window.clearInterval(alarmIntervalId);
    alarmIntervalId = null;
  }
  for (const osc of activeOscillators) {
    try {
      osc.stop();
    } catch {
      // Ya había terminado; no hay nada que detener.
    }
  }
  activeOscillators.clear();
  if (reusableAudio) {
    reusableAudio.pause();
    reusableAudio.currentTime = 0;
  }
  alarmRepeatCount = 0;
}

export function requestNotificationPermission(): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'default') {
    void Notification.requestPermission().catch(() => {});
  }
}

export function sendTimerFinishedNotification(taskText: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  try {
    new Notification(NOTIFICATION_TITLE, { body: taskText, silent: true });
  } catch {
    // Notificaciones restringidas: la alarma sonora sigue funcionando.
  }
}
