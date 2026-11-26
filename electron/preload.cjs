const { contextBridge, ipcRenderer } = require('electron');
const { channels } = require('./constants.cjs');

/** Único puente entre el renderer y el proceso principal. */
contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  loadPendingTasks: () => ipcRenderer.invoke(channels.LOAD_TASKS),
  savePendingTasks: (tasks) => ipcRenderer.invoke(channels.SAVE_TASKS, tasks),
  getAlwaysOnTop: () => ipcRenderer.invoke(channels.GET_ALWAYS_ON_TOP),
  setAlwaysOnTop: (value) => ipcRenderer.invoke(channels.SET_ALWAYS_ON_TOP, value),
  minimizeWidget: () => ipcRenderer.send(channels.MINIMIZE),
  closeWidget: () => ipcRenderer.send(channels.CLOSE),
});
