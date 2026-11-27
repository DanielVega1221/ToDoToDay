const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { BUILD, KEEP_LOCALES } = require('./constants.cjs');

const projectDir = path.resolve(__dirname, '..');
const electronDist = path.join(projectDir, 'node_modules', 'electron', 'dist');
const unpackedDir = path.join(projectDir, 'release', BUILD.unpackedDirName);
const outDir = path.join(projectDir, 'release', BUILD.outputDirName);
const appAsar = path.join(unpackedDir, 'resources', 'app.asar');

if (!fs.existsSync(appAsar)) {
  throw new Error(`Falta ${appAsar}. Ejecutá electron-builder con --dir antes de este script.`);
}

// Electron 45 ya no descarga el binario en npm ci: lo hace de forma diferida
// cuando se usa require('electron'). En CI hace falta forzar esa descarga para
// copiar el dist original sin parchear y conservar el hash aceptado por SAC.
if (!fs.existsSync(path.join(electronDist, 'electron.exe'))) {
  const installScript = path.join(projectDir, 'node_modules', 'electron', 'install.js');
  const result = spawnSync(process.execPath, [installScript], { stdio: 'inherit' });
  if (result.status !== 0) {
    throw new Error('No se pudo descargar el Electron original desde node_modules/electron.');
  }
}

// El binario original de Electron conserva su hash, por lo que Smart App Control
// lo reconoce y permite ejecutarlo sin firma ni instalación.
fs.rmSync(outDir, {
  recursive: true,
  force: true,
  maxRetries: 12,
  retryDelay: 500,
});
fs.cpSync(electronDist, outDir, { recursive: true });
fs.copyFileSync(appAsar, path.join(outDir, 'resources', 'app.asar'));

const localesDir = path.join(outDir, 'locales');
for (const file of fs.readdirSync(localesDir)) {
  if (file.endsWith('.pak') && !KEEP_LOCALES.includes(file)) {
    fs.rmSync(path.join(localesDir, file), { force: true });
  }
}

fs.copyFileSync(
  path.join(outDir, 'electron.exe'),
  path.join(outDir, BUILD.executableName)
);
fs.rmSync(path.join(outDir, 'electron.exe'), { force: true });

console.log(`Listo: release/${BUILD.outputDirName}/${BUILD.executableName}`);
