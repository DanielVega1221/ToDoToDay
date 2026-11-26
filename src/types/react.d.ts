import 'react';

declare module 'react' {
  interface CSSProperties {
    /** Región arrastrable de la ventana sin bordes de Electron. */
    WebkitAppRegion?: 'drag' | 'no-drag';
  }
}
