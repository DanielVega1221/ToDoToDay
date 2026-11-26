const fs = require('fs');
const path = require('path');
const { KEEP_LOCALES } = require('./constants.cjs');

// La interfaz ya viene en español y solo necesita el idioma de Chromium como respaldo.
// El resto de paquetes de idioma son recursos sin uso en este widget.
module.exports = async (context) => {
  const localesDir = path.join(context.appOutDir, 'locales');
  if (!fs.existsSync(localesDir)) return;

  for (const file of fs.readdirSync(localesDir)) {
    if (file.endsWith('.pak') && !KEEP_LOCALES.includes(file)) {
      fs.rmSync(path.join(localesDir, file), { force: true });
    }
  }
};
