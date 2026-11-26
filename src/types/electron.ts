import type { PendingTask } from './task';

/**
 * Contrato expuesto por `electron/preload.cjs` mediante `contextBridge`.
 * Los nombres de los canales IPC viven en `electron/ipc-channels.json`.
 */
export interface ElectronWidgetAPI {
  isElectron: boolean;
  loadPendingTasks: () => Promise<PendingTask[]>;
  savePendingTasks: (tasks: PendingTask[]) => Promise<boolean>;
  getAlwaysOnTop: () => Promise<boolean>;
  setAlwaysOnTop: (value: boolean) => Promise<boolean>;
  minimizeWidget: () => void;
  closeWidget: () => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronWidgetAPI;
  }
}
