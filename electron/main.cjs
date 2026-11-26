const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');
const {
  APP_USER_MODEL_ID,
  CACHE_FILE_NAME,
  DEV_PORT,
  LEGACY_APP_FOLDER,
  WINDOW_TITLE,
  channels,
} = require('./constants.cjs');

// Widget pequeño: la composición por software ahorra ~20 % de RAM frente al proceso GPU.
app.disableHardwareAcceleration();

// Evita servicios de Chromium que este widget no necesita.
for (const sw of [
  'disable-background-networking',
  'disable-component-update',
  'disable-default-apps',
  'disable-sync',
  'disable-translate',
  'metrics-recording-only',
  'no-first-run',
]) {
  app.commandLine.appendSwitch(sw);
}

function getCachePath() {
  return path.join(app.getPath('userData'), CACHE_FILE_NAME);
}

// El cambio de nombre de la app cambió userData; se lee el caché anterior una sola vez.
function getLegacyCachePath() {
  return path.join(app.getPath('appData'), LEGACY_APP_FOLDER, CACHE_FILE_NAME);
}

function readPendingCache() {
  try {
    const currentPath = getCachePath();
    const legacyPath = getLegacyCachePath();
    const filePath = fs.existsSync(currentPath) ? currentPath : legacyPath;
    if (!fs.existsSync(filePath)) return [];
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) => item && typeof item.id === 'string' && typeof item.text === 'string'
    );
  } catch {
    return [];
  }
}

function nonNegativeSeconds(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}

function writePendingCache(tasks) {
  try {
    const pendingOnly = Array.isArray(tasks)
      ? tasks
          .filter((item) => item && !item.completed)
          .map((item) => ({
            id: String(item.id),
            text: String(item.text),
            durationSeconds: nonNegativeSeconds(item.durationSeconds),
            remainingSeconds: nonNegativeSeconds(item.remainingSeconds),
          }))
      : [];
    fs.writeFileSync(getCachePath(), JSON.stringify(pendingOnly, null, 2), 'utf8');
    const legacyPath = getLegacyCachePath();
    if (fs.existsSync(legacyPath)) fs.rmSync(legacyPath, { force: true });
    return true;
  } catch {
    return false;
  }
}

let mainWindow = null;

function createWidgetWindow() {
  mainWindow = new BrowserWindow({
    width: 390,
    height: 580,
    minWidth: 340,
    minHeight: 420,
    frame: false,
    resizable: true,
    maximizable: false,
    backgroundColor: '#FFFFFF',
    icon: path.join(__dirname, '../public/icon-512.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      // El preload necesita require() de un módulo local con los canales IPC;
      // el sandbox de Chromium no lo permite. El renderer sigue sin acceso a Node.
      sandbox: false,
      spellcheck: false,
    },
  });

  // La URL de desarrollo se ignora en la app empaquetada: allí solo se carga file://.
  const devUrl = app.isPackaged
    ? null
    : process.env.ELECTRON_START_URL || `http://localhost:${DEV_PORT}`;
  const distIndex = path.join(__dirname, '../dist/index.html');

  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else if (fs.existsSync(distIndex)) {
    mainWindow.loadFile(distIndex);
  } else {
    dialog.showErrorBox(
      WINDOW_TITLE,
      'No se encontraron los archivos de la aplicación. Vuelve a descargar el ejecutable.'
    );
  }

  // La app no abre nada fuera de su propia ventana ni navega a sitios remotos.
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!app.isPackaged) return;
    if (!url.startsWith('file://')) event.preventDefault();
  });
}

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId(APP_USER_MODEL_ID);
  }

  ipcMain.handle(channels.LOAD_TASKS, () => readPendingCache());
  ipcMain.handle(channels.SAVE_TASKS, (_event, tasks) => writePendingCache(tasks));
  ipcMain.handle(channels.GET_ALWAYS_ON_TOP, () =>
    mainWindow ? mainWindow.isAlwaysOnTop() : false
  );
  ipcMain.handle(channels.SET_ALWAYS_ON_TOP, (_event, value) => {
    if (!mainWindow) return false;
    mainWindow.setAlwaysOnTop(Boolean(value), 'floating');
    return mainWindow.isAlwaysOnTop();
  });
  ipcMain.on(channels.MINIMIZE, () => {
    if (mainWindow) mainWindow.minimize();
  });
  ipcMain.on(channels.CLOSE, () => {
    if (mainWindow) mainWindow.close();
  });

  createWidgetWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWidgetWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
