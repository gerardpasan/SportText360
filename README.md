# SportText360

Qué deporte hay, a qué hora y en qué plataforma verlo, con aspecto de teletexto. No emite partidos: lleva a la plataforma. Dirección: [sporttext360.appsis360.com](https://sporttext360.appsis360.com/)

Agenda real de España, revisada cada mañana. Otros países ven los horarios en su hora, todavía sin canales.

## Archivos

- `index.html`: las pantallas, como plantilla. `app.css`: estilos comunes y letra.
- `motor.js`: dibuja la plantilla (`{{valor}}`, `<sc-if>` y `<sc-for>`) y guarda las preferencias. Los textos entran siempre como texto, nunca como código.
- `app.js`: deportes, países, eventos de ejemplo y navegación.
- `datos/agenda.txt`: la agenda, una línea por evento, con sus fuentes. `datos/generar.py` la comprueba y crea `eventos.json`, que es lo que lee la app.
- `guia.js`: recorrido inicial y guía para instalar. `uso360.js`: contador de uso, común a las apps 360.
- `datos/destacados.txt`: mensajes del carrusel. Cada uno apunta a un evento de la agenda y desaparece al terminar. `datos/derbis.txt`: derbis y clásicos que se detectan solos.
- `avisos.js`: alta, cambios y baja de los avisos push. El envío está en Supabase (función `st360-push`, tablas `st360_`): copia `eventos.json` dos veces por hora y revisa cada minuto si toca avisar.
- `sw.js`: funcionamiento sin conexión. `aviso360.js`: aviso de versión nueva, común a las apps 360.
- `fonts/`: letras IBM Plex Sans Condensed y Plex Mono (SIL Open Font License 1.1).

Páginas: 100 inicio, 200 todos los deportes, desde 301 cada deporte, 700 país, desde 801 eventos.

Al publicar, sube a la vez `VERSION` y `FECHA` en `app.js`, `VERSION` en `sw.js`, los `?v=` y `data-version` de `index.html` y `novedades.json`.

### Actualizar la agenda

1. Edita `datos/agenda.txt` (hora peninsular) y la línea `@revisado`. Un canal con `*` es gratis en ese evento; sin canal, sale «por confirmar».
2. Ejecuta `python3 datos/generar.py`. Si hay un canal, un deporte o una fecha mal, avisa y no cambia nada.
3. Sube los dos archivos. No hace falta cambiar la versión de la app.

Cada mañana, una tarea programada revisa la agenda y sube solo estos dos archivos.

## Seguridad y datos

- Sin cuentas y sin claves. Solo el contador de uso envía un número sin datos personales (se desactiva con `?nocontar=1`). País, deportes favoritos y eventos guardados se quedan en el dispositivo. Si alguien activa los avisos, se guardan en Supabase la dirección de aviso, el país, los deportes elegidos y los eventos marcados; se borran al desactivarlos o tras seis meses sin abrir la app.
- El primer país sale de la zona horaria del dispositivo. No se pide la ubicación.
- Cada campo de `eventos.json` se comprueba antes de usarlo, y solo se enlaza a los canales escritos en `app.js`.
- Política de contenido estricta: sin código en línea ni recursos de otras webs.

## Pendiente

- Actualizar la agenda sin hacerlo a mano.
- Canales de otros países.

## Historial de versiones

- **v15 · 02/01/2027:** filtro por competición en la portada y otros nombres de las ligas en el buscador.
- **v14 · 01/01/2027:** el botón de avisos pasa a llamarse «¿Te aviso?», con campana.
- **v13 · 01/01/2027:** pie y botones más compactos: caben más eventos en la pantalla.
- **v12 · 01/01/2027:** los derbis salen solos en los mensajes y en los avisos (`datos/derbis.txt`).
- **v11 · 01/01/2027:** avisos push con la app instalada: eventos guardados y una gran cita al día.
- **v10 · 01/01/2027:** carrusel con los eventos que no te puedes perder (`datos/destacados.txt`), grandes citas de enero y febrero y canales de Mediaset.
- **v9 · 01/01/2027:** el recorrido explica cómo ir por número de página.
- **v8 · 01/01/2027:** se puede ir a una página escribiendo su número (301, fútbol), con guía de páginas en el inicio y el número de cada evento debajo de la hora.
- **v7 · 01/01/2027:** recorrido inicial (no sale a quien llega por el enlace de un evento), guía de instalación con pestañas, manual en la web y contador de uso. Publicada: sin `noindex`.
- **v6 · 01/01/2027:** botón Actualizar en el inicio: descarga la última agenda publicada y dice si hay cambios. Compartir la app o un evento, con enlace corto (`/#3fa9c1`, las seis primeras cifras del identificador) y vista previa (`portada.png`).
- **v5 · 01/01/2027:** el inicio filtra por día, deporte, gratis y texto (equipo, competición o canal).
- **v4 · 01/01/2027:** aspecto más limpio: letra normal, dibujos de línea y colores más suaves. Ajustes para iPhone y menú de compartir.
- **v3 · 01/01/2027:** dirección de la app en el pie y en lo que se envía.
- **v2 · 01/01/2027:** primera agenda real de España, reloj real, directo calculado por la hora y aviso si la agenda es antigua.
- **v1 · 01/01/2027:** primera versión de prueba, con datos ficticios.
