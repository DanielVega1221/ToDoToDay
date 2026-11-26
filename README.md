# ToDoToDay

A small desktop widget for daily tasks, with optional timers. Everything stays local: no accounts, no internet.

Un widget chico para anotar las tareas del día, con temporizadores opcionales. Lo uso yo para organizarme; todo se guarda en la PC, sin cuentas ni internet.

**React 19 · TypeScript · Vite · Electron · Tailwind CSS 4**

![Ventana de ToDoToDay con tareas de ejemplo](docs/screenshot.png)

*Captura con tareas de ejemplo. Las tareas reales viven solo en tu equipo.*

## Qué hace

- Lista de tareas con duración opcional en minutos (acepta coma decimal).
- Temporizador por tarea: iniciar, pausar y reiniciar, con cuenta regresiva y barra de progreso.
- Alerta sonora y notificación del sistema al vencerse el tiempo.
- Ventana compacta sin bordes: fijar siempre visible, minimizar y cerrar.
- Las tareas pendientes se conservan al cerrar la app.
- 100 % local: sin backend, sin servicios externos y sin recursos remotos.

## Ejecutar en desarrollo

Requiere Node.js 24 (versión fijada en `.nvmrc`).

```bash
npm install
npm run dev        # interfaz en http://localhost:3000
npm run electron   # ventana de escritorio (con npm run dev en otra terminal)
```

## Generar la app de escritorio

```bash
npm run dist:win
```

El script compila la interfaz, empaqueta el `app.asar` y arma **`release/ToDoToDay/ToDoToDay.exe`** con el binario de Electron sin modificar. Para usarla, abrí ese archivo directamente: no necesita instalación, no extrae nada en cada arranque y lee los archivos desde su propia carpeta (unos 310 MB en disco). Para llevarla a otro equipo, copiá la carpeta `ToDoToDay` completa.

El motivo de usar el binario original en vez de uno generado por electron-builder está en [Decisiones](#decisiones-y-tradeoffs).

## Arquitectura

```
Renderer (React)
  components/  presentación pura (header, formulario, fila, estados vacíos)
  hooks/       estado del dominio, temporizadores y controles de la ventana
  utils/       lógica pura: transiciones, tiempo, caché y sonido
  types/       contratos de tareas y del bridge de Electron
       │  window.electronAPI (contextBridge)
       ▼
preload.cjs         bridge único, canales definidos en ipc-channels.json
       │  IPC
       ▼
main.cjs            ventana, persistencia y ciclo de vida del proceso
       │  fs
       ▼
%APPDATA%/todotoday/pending-tasks.json
```

En el navegador no existe el bridge: la misma interfaz usa `localStorage`. La persistencia y la sanitización de datos están en `utils/taskCache.ts`, así que el renderer no sabe dónde se guarda la información. Si venías usando la versión anterior, las tareas se migran automáticamente la primera vez que abrís la app.

### Decisiones y tradeoffs

Al ser una herramienta de uso personal, prioricé que fuera simple de mantener y que abriera rápido antes que sumar funciones. Estas son las decisiones que implican:

| Decisión | Motivo | Tradeoff asumido |
| --- | --- | --- |
| Carpeta con archivos sueltos en vez de un `.exe` autocontenedor | Arranque rápido: no descomprime ~300 MB en cada inicio y Windows no bloquea el binario sin firma. | Ocupa más disco (~310 MB) y hay que copiar la carpeta entera para distribuirla. |
| Binario de Electron original, sin parchear | Conserva su hash: Smart App Control lo reconoce y lo ejecuta sin desactivar la seguridad de Windows. | No incluye el fuse de integridad del `app.asar` que añade electron-builder. En otra PC, al ser un ejecutable sin firmar, podría ser bloqueado igual. |
| Icono genérico de Electron en `ToDoToDay.exe` | Cambiar el icono exige parchear el binario, altera el hash y vuelve al bloqueo anterior. | El acceso directo puede usar `public/icon-512.png` como icono sin tocar el ejecutable. |
| Composición por software (`disableHardwareAcceleration`) | Reduce el consumo de RAM de unos 340 MB a unos 270 MB. | Un leve aumento de CPU, imperceptible en un widget de este tamaño. |
| Temporizadores calculados desde `targetEndTime` | El tiempo transcurrido no acumula deriva aunque el tick sea de 250 ms. | El estado se recalcula una vez por segundo; la persistencia se escribe como máximo una vez por segundo por temporizador activo. |
| Solo se guardan las tareas pendientes | Al reabrir aparece el día limpio, sin acumular tareas tachadas de sesiones anteriores. | No hay historial de tareas completadas. |
| Campana generada en memoria (Web Audio + respaldo WAV) | Funciona sin archivos de audio ni conexión, con una sola definición de las notas. | El sonido depende de un gesto previo del usuario, según la política de autoplay del navegador. |
| `localStorage` solo en el navegador | En Electron el archivo en disco es la única fuente: evita dos copias que puedan divergir. | Si se usa la interfaz web y la de escritorio, cada una conserva su propia lista. |
| `contextIsolation`, `nodeIntegration: false` y bloqueo de navegación | El renderer no tiene acceso a Node y la app empaquetada no puede cargar páginas remotas. | El preload se ejecuta sin sandbox porque necesita leer el módulo local de canales IPC; es código propio y no procesa contenido externo. Sin CSP estricta: todo se sirve desde `file://`. |
| Lógica de dominio separada de React | `taskTransitions` y `time` son funciones puras, testeables sin DOM ni Electron. | Algo más de archivos y de importaciones frente a un único componente grande. |

Las cifras de RAM y tamaño son orientativas, medidas en Windows 11 con el Administrador de tareas (proceso con título «ToDoToDay - Lista de tareas») y pueden variar según el equipo.

## Comandos

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo de Vite |
| `npm run electron` | Abre la ventana de escritorio |
| `npm run build` | Compila la interfaz en `dist/` |
| `npm run dist:win` | Genera `release/ToDoToDay/ToDoToDay.exe` |
| `npm run typecheck` | Comprueba tipos con `strict` activado |
| `npm test` | Ejecuta los tests unitarios (Vitest) |
| `npm run test:watch` | Tests en modo observación |
| `npm run clean` | Borra `dist/` |

## Verificación

- TypeScript con `strict` para evitar errores de tipos silenciosos.
- Tests unitarios de la lógica de tiempo, transiciones de tareas y sanitización del caché.
- CI en GitHub Actions: chequeo de tipos, tests y build en Linux, y generación del ejecutable en Windows.

## Limitaciones conocidas

- Al cerrar se descartan las tareas completadas: solo se conservan las pendientes.
- Las notificaciones requieren permiso del sistema; la alarma sonora funciona igual sin él.
- El ejecutable no está firmado digitalmente. Dentro de este equipo abre sin cambiar la configuración de Windows; para distribuirlo a otros equipos lo correcto sería firmarlo con un certificado.

## Autor

Gonzalo Daniel Vega — [@DanielVega1221](https://github.com/DanielVega1221)

## Licencia

[MIT](LICENSE)
