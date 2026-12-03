# Audios propios en Árabe Egipcio (`/public/audio/`)

`audioService.js` busca primero cualquier archivo `.mp3` referenciado en `src/data/levels.js` (por ejemplo `lvl1_greet_01_mm.mp3`).
- Si el archivo existe aquí en `public/audio/`, se reproduce con prioridad (soportando velocidad `1.0x` y `0.75x`).
- Si aún no existe, hace *fallback* automático a `Web Speech API` (`lang = 'ar-EG'`).
