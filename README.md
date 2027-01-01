# SportText360

Qué deporte hay, a qué hora y en qué plataforma verlo, con aspecto de teletexto. No emite partidos: lleva a la plataforma. Dirección prevista: [sporttext360.appsis360.com](https://sporttext360.appsis360.com/)

**Estado: versión de prueba.** Los eventos y las plataformas asignadas son ficticios.

## Archivos

- `index.html`: las pantallas, como plantilla. `app.css`: estilos comunes y letra.
- `motor.js`: dibuja la plantilla (`{{valor}}`, `<sc-if>` y `<sc-for>`) y guarda las preferencias. Los textos entran siempre como texto, nunca como código.
- `app.js`: deportes, países, eventos de ejemplo y navegación.
- `sw.js`: funcionamiento sin conexión. `aviso360.js`: aviso de versión nueva, común a las apps 360.
- `fonts/vt323.woff2`: letra VT323 (SIL Open Font License 1.1).

Páginas: 100 inicio, 200 todos los deportes, desde 301 cada deporte, 700 país, desde 801 eventos.

Al publicar, sube a la vez `VERSION` y `FECHA` en `app.js`, `VERSION` en `sw.js`, los `?v=` y `data-version` de `index.html` y `novedades.json`.

## Seguridad y datos

- Sin cuentas, sin servidor y sin claves. País, deportes favoritos y avisos se guardan solo en el dispositivo.
- El primer país sale de la zona horaria del dispositivo. No se pide la ubicación.
- Política de contenido estricta: sin código en línea ni recursos de otras webs.

## Pendiente

- Datos reales de eventos y canales por país.
- Avisos de verdad: ahora solo se marcan.
- Recorrido inicial, guía de instalación con pestañas y manual.
- Ficha en la web, privacidad y contador de uso (`uso360.js`).
- Quitar `noindex` de `index.html` cuando haya datos reales.

## Historial de versiones

- **v1 · 01/01/2027:** primera versión de prueba, con datos ficticios.
