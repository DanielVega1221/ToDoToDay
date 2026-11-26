const channels = require('./ipc-channels.json');

module.exports = {
  channels,
  CACHE_FILE_NAME: 'pending-tasks.json',
  LEGACY_APP_FOLDER: 'hoy-lista-de-tareas',
  APP_USER_MODEL_ID: 'com.todotoday.widget.tareas',
  WINDOW_TITLE: 'ToDoToDay — Lista de tareas',
  DEV_PORT: 3000,
  KEEP_LOCALES: ['en-US.pak', 'es.pak', 'es-419.pak'],
  BUILD: {
    unpackedDirName: 'win-unpacked',
    outputDirName: 'ToDoToDay',
    executableName: 'ToDoToDay.exe',
  },
};
