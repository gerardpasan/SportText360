/* SportText360: recorrido inicial y guía para instalar. Los textos son fijos, nunca datos de fuera. */
(function () {
  'use strict';
  var SVG = 'http://www.w3.org/2000/svg', CLAVE = 'sporttext360:recorrido', pwa = null, dlg = null;
  var Y = '#FFCC00', G = '#6BE092', C = '#86D9F0', W = '#FFFFFF', A = '#17357E', R = '#B3263A', N = '#0B0F19';

  // Dibujos sencillos, como una pantalla de teletexto (300 × 170)
  var DI = [
    // 1. Qué hay hoy
    '<rect x="20" y="14" width="260" height="22" fill="' + A + '"/><text x="30" y="30" fill="' + Y + '" font-family="PlexMono" font-size="13">P100</text><text x="206" y="30" fill="' + Y + '" font-family="PlexMono" font-size="13">19:42</text>' +
    '<rect x="20" y="46" width="260" height="18" fill="' + R + '"/><text x="30" y="59" fill="' + W + '" font-family="Plex" font-weight="600" font-size="12">En directo</text>' +
    [74, 102, 130].map(function (y, i) { return '<text x="30" y="' + (y + 12) + '" fill="' + Y + '" font-family="PlexMono" font-size="13">' + ['19:30', '21:00', '22:15'][i] + '</text><rect x="84" y="' + (y + 2) + '" width="' + [150, 120, 170][i] + '" height="8" rx="2" fill="' + W + '"/><rect x="84" y="' + (y + 14) + '" width="' + [70, 90, 60][i] + '" height="6" rx="2" fill="' + G + '"/>'; }).join(''),
    // 2. Busca y filtra
    '<rect x="20" y="16" width="260" height="32" rx="6" fill="' + N + '" stroke="#8FA0C4"/><circle cx="40" cy="31" r="7" fill="none" stroke="' + Y + '" stroke-width="2"/><path d="M45 36l6 6" stroke="' + Y + '" stroke-width="2" stroke-linecap="round"/><text x="58" y="37" fill="' + Y + '" font-family="PlexMono" font-size="16">301</text><path d="M96 32h16M107 27l5 5-5 5" fill="none" stroke="' + C + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><text x="122" y="37" fill="' + W + '" font-family="Plex" font-weight="600" font-size="14">Fútbol</text>' +
    [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<rect x="' + (20 + i * 37.5) + '" y="60" width="34" height="40" fill="' + (i === 1 ? Y : N) + '" stroke="#2A3550"/><rect x="' + (29 + i * 37.5) + '" y="92" width="16" height="3" fill="' + (i === 1 ? N : G) + '"/>'; }).join('') +
    '<rect x="20" y="114" width="70" height="28" rx="6" fill="' + Y + '"/><rect x="98" y="114" width="80" height="28" rx="6" fill="' + N + '" stroke="' + Y + '"/><text x="119" y="133" fill="' + Y + '" font-family="Plex" font-weight="600" font-size="12">P Guía</text><rect x="186" y="114" width="94" height="28" rx="6" fill="' + G + '"/><text x="216" y="133" fill="' + N + '" font-family="Plex" font-weight="600" font-size="12">Gratis</text>',
    // 3. Dónde verlo
    '<rect x="20" y="12" width="260" height="62" fill="' + A + '"/><rect x="32" y="24" width="130" height="12" rx="2" fill="' + Y + '"/><rect x="32" y="42" width="100" height="12" rx="2" fill="' + Y + '"/><rect x="200" y="42" width="66" height="16" rx="4" fill="' + Y + '"/>' +
    '<rect x="32" y="86" width="90" height="12" rx="2" fill="' + W + '"/><rect x="226" y="86" width="54" height="14" rx="4" fill="' + G + '"/><text x="232" y="97" fill="' + N + '" font-family="Plex" font-weight="600" font-size="10">GRATIS</text>' +
    '<rect x="20" y="110" width="260" height="38" fill="' + Y + '"/><text x="104" y="134" fill="' + N + '" font-family="Plex" font-weight="600" font-size="15">Ver en RTVE Play</text>',
    // 4. Tus deportes y tu país
    '<path d="M80 30l10 21 23 3-17 16 4 23-20-11-20 11 4-23-17-16 23-3z" fill="' + Y + '"/>' +
    '<circle cx="215" cy="62" r="36" fill="none" stroke="' + C + '" stroke-width="3"/><path d="M179 62h72M215 26c-16 20-16 52 0 72M215 26c16 20 16 52 0 72" fill="none" stroke="' + C + '" stroke-width="2.5"/>' +
    '<rect x="20" y="120" width="120" height="30" fill="' + A + '"/><text x="32" y="140" fill="' + W + '" font-family="Plex" font-size="13">Fútbol ★</text><rect x="160" y="120" width="120" height="30" fill="' + A + '"/><text x="172" y="140" fill="' + Y + '" font-family="PlexMono" font-size="13">México 12:42</text>',
    // 5. Envíalo y listo
    '<rect x="40" y="20" width="160" height="50" rx="10" fill="' + W + '"/><rect x="56" y="34" width="110" height="7" rx="2" fill="' + N + '"/><rect x="56" y="48" width="80" height="7" rx="2" fill="' + G + '"/>' +
    '<rect x="110" y="84" width="160" height="40" rx="10" fill="' + G + '"/><rect x="126" y="98" width="100" height="7" rx="2" fill="' + N + '"/>' +
    '<rect x="20" y="140" width="65" height="22" fill="#FF8D80"/><rect x="85" y="140" width="65" height="22" fill="' + G + '"/><rect x="150" y="140" width="65" height="22" fill="' + Y + '"/><rect x="215" y="140" width="65" height="22" fill="' + C + '"/><text x="226" y="155" fill="' + N + '" font-family="Plex" font-weight="600" font-size="10">Compartir</text>'
  ];
  var PASOS = [
    ['Qué hay hoy, de un vistazo', 'Nada más abrir ves lo que está en directo y lo que empieza después, con la hora de tu país. Como el teletexto de siempre.'],
    ['Busca, o ve por número', 'Escribe un equipo, una liga, un canal o un número de página: 301 abre Fútbol, como en el teletexto. Los números están en «P Guía». También puedes elegir el día, el deporte, la competición o «Gratis».'],
    ['Dónde verlo', 'Toca un evento para ver en qué plataforma se emite y si es gratis. SportText360 no emite nada: te lleva a la plataforma.'],
    ['Tus deportes y tus avisos', 'Con la estrella, tus deportes salen antes en el inicio. En «País» cambias los horarios. Toca la campana de un partido y, con la app instalada, te avisamos antes de que empiece.'],
    ['Compártelo con quien quieras', 'Con «Compartir» mandas el evento por WhatsApp con la hora, el canal y un enlace que lo abre directo. Tus ajustes se quedan solo en este móvil.']
  ];

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function btn(txt, cls, fn) { var b = el('button', 'g-b ' + (cls || ''), txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function abre(nodos, etiqueta) {
    if (!dlg) {
      dlg = el('dialog', 'g-d'); document.body.appendChild(dlg);
      dlg.addEventListener('cancel', function () { if (dlg.dataset.tour) fin(); });
    }
    dlg.replaceChildren.apply(dlg, nodos); dlg.setAttribute('aria-label', etiqueta);
    if (!dlg.open) dlg.showModal();
  }
  function cierra() { if (dlg && dlg.open) dlg.close(); }
  function instalada() { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
  function guardar() { try { localStorage.setItem(CLAVE, '1'); } catch (e) {} }
  function fin() { guardar(); if (dlg) delete dlg.dataset.tour; if (instalada()) cierra(); else guia('', true); }

  function tour(i) {
    i = i || 0;
    var p = PASOS[i], ult = i === PASOS.length - 1;
    var cab = el('div', 'g-r'); cab.append(el('span', 'g-m', (i + 1) + ' de ' + PASOS.length), btn('Saltar', 'g-lk', fin));
    var svg = document.createElementNS(SVG, 'svg'); svg.setAttribute('viewBox', '0 0 300 170'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = DI[i];
    var pts = el('div', 'g-pts'); pts.setAttribute('aria-hidden', 'true');
    PASOS.forEach(function (_, j) { pts.append(el('i', j === i ? 'on' : '')); });
    var pie = el('div', 'g-2');
    pie.append(i ? btn('Anterior', 'g-s', function () { tour(i - 1); }) : el('span'), ult ? btn('Empezar', '', fin) : btn('Siguiente', '', function () { tour(i + 1); }));
    abre([cab, svg, el('h2', '', p[0]), el('p', '', p[1]), pts, pie], 'Recorrido');
    dlg.dataset.tour = '1';
  }

  var SO = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 'i' : /android/i.test(navigator.userAgent) ? 'a' : 'o';
  var T = {
    a: ['Android', ['Abre esta página en Chrome.', 'Pulsa «Instalar». Si no sale, toca el menú ⋮ y elige «Instalar app» o «Añadir a pantalla de inicio».', 'Busca el icono de SportText360 en tu móvil.']],
    i: ['iPhone', ['Abre esta página en Safari.', 'Toca «Compartir», el cuadrado con la flecha hacia arriba.', 'Elige «Añadir a pantalla de inicio» y pulsa «Añadir».']],
    o: ['Ordenador', ['Abre esta página en Chrome o Edge.', 'Pulsa el icono de instalar, a la derecha de la barra de direcciones.', 'En Safari de Mac: menú «Archivo» y «Añadir al Dock».']]
  };
  function guia(s, tras) {
    s = T[s] ? s : SO;
    var tabs = el('div', 'g-ch'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Tu dispositivo');
    Object.keys(T).forEach(function (k) { var b = btn(T[k][0], '', function () { guia(k, tras); }); b.setAttribute('aria-pressed', k === s ? 'true' : 'false'); tabs.append(b); });
    var ol = el('ol'); T[s][1].forEach(function (t) { ol.append(el('li', '', t)); });
    var n = [el('h2', '', 'Instala SportText360'), el('p', 'g-m', 'Gratis y en menos de un minuto, sin tienda de apps. Así la tienes a mano como cualquier otra app.'), tabs, ol];
    if (instalada()) n.splice(2, 2, el('p', '', 'Ya la tienes instalada. ¡Listo!'));
    else if (pwa && s !== 'i') n.push(btn('Instalar ahora', '', instalar));
    n.push(btn(tras ? 'Empezar' : 'Cerrar', 'g-s', cierra));
    abre(n, 'Instalar');
  }
  function instalar() {
    if (!pwa) return guia();
    pwa.prompt();
    pwa.userChoice.then(function (r) { if (r.outcome === 'accepted') { pwa = null; cierra(); } });
  }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pwa = e; });
  addEventListener('appinstalled', function () { pwa = null; });

  window.SportGuia = {
    tour: function () { tour(0); }, guia: function () { guia(); },
    manual: function () { window.open('https://appsis360.com/apps/sporttext360/manual/', '_blank', 'noopener'); }
  };
  var visto = false; try { visto = !!localStorage.getItem(CLAVE); } catch (e) {}
  if (/^#[0-9a-f]{6}$/.test(location.hash)) visto = true;
  if (!visto) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { tour(0); }); else tour(0); }
})();
