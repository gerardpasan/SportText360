// Canales que la app conoce y su portada. Lo que no esté aquí no se muestra.
const URLS = {
  'DAZN': 'https://www.dazn.com/',
  'Movistar Plus+': 'https://www.movistarplus.es/',
  'Orange TV': 'https://www.orange.es/orange-tv',
  'HBO Max': 'https://www.hbomax.com/',
  'Eurosport': 'https://www.eurosport.es/',
  'NBA League Pass': 'https://www.nba.com/watch/league-pass-stream',
  'RTVE Play': 'https://www.rtve.es/play/',
  'La 1': 'https://www.rtve.es/play/',
  'La 2': 'https://www.rtve.es/play/',
  'Teledeporte': 'https://www.rtve.es/play/',
  'TV3': 'https://www.3cat.cat/',
  'TVG': 'https://www.crtvg.es/',
  'Mediaset': 'https://www.mediasetinfinity.es/',
  'Cuatro': 'https://www.mediasetinfinity.es/',
  'Telecinco': 'https://www.mediasetinfinity.es/',
  'Be Mad': 'https://www.mediasetinfinity.es/'
};
const VERSION = 'v15', FECHA = '02/01/2027', WEB = 'https://sporttext360.appsis360.com/';

// Fecha y hora de un instante en una zona horaria
const FMT = {};
const local = (ms, tz) => {
  FMT[tz] ??= new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const o = {}; FMT[tz].formatToParts(ms).forEach((p) => { o[p.type] = p.value; });
  return { day: Date.UTC(+o.year, o.month - 1, +o.day) / 864e5, t: o.hour + ':' + o.minute };
};
// Los datos llegan de un archivo: se comprueba cada campo antes de usarlo
const txt = (x, n) => typeof x === 'string' && x.length > 0 && x.length <= n;
const leer = (j) => {
  const ok = (e) => e && /^e[0-9a-f]{10}$/.test(e.id) && txt(e.sp, 10) && Number.isFinite(Date.parse(e.ini)) && e.dur > 0 && e.dur <= 1440 && txt(e.a, 60) && (e.b === undefined || txt(e.b, 60)) && txt(e.c, 60) && e.tv && typeof e.tv === 'object';
  if (!j || !Array.isArray(j.eventos) || !Number.isFinite(Date.parse(j.revisado))) throw new Error('agenda no válida');
  const des = (Array.isArray(j.destacados) ? j.destacados : []).slice(0, 100).filter((d) => d && /^e[0-9a-f]{10}$/.test(d.id) && txt(d.t, 40) && txt(d.x, 90) && d.dias >= 0 && d.dias <= 60).map((d) => ({ id: d.id, t: d.t, x: d.x, dias: d.dias }));
  return { rev: Date.parse(j.revisado), des, list: j.eventos.slice(0, 5000).filter(ok).map((e) => ({ id: e.id, sp: e.sp, ms: Date.parse(e.ini), dur: e.dur, a: e.a, b: e.b, c: e.c, tv: e.tv })) };
};

// La competición es lo que va antes de la coma: «LaLiga, jornada 18» → «LaLiga»
const torneo = (e) => e.c.split(',')[0].trim();
// Otras formas de llamarlas al buscar
const ALIAS = { __proto__: null, 'LaLiga': 'primera division liga espanola', 'LaLiga Hypermotion': 'segunda division', 'Champions League': 'liga campeones ucl', 'Premier League': 'liga inglesa', 'Serie A': 'liga italiana calcio', 'Ligue 1': 'liga francesa', 'Bundesliga': 'liga alemana', 'Liga Endesa': 'acb', 'Primera Federación': 'rfef', 'Euroliga': 'euroleague' };

// Botón Actualizar: pide la agenda a la web sin usar la copia guardada y cuenta qué ha cambiado
const cuando = (ms) => new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(ms);
const actualizar = async () => {
  if (app.state.busy) return;
  if (document.getElementById('agenda')) return app.setState({ msg: 'Esta copia de prueba no se actualiza. Usa ' + WEB.slice(8, -1) + '.' });
  app.setState({ busy: true, msg: '' });
  try {
    const res = await fetch('eventos.json', { cache: 'reload', signal: AbortSignal.timeout?.(12000) });
    if (!res.ok) throw new Error(res.status);
    const data = leer(await res.json()), old = app.state.data;
    const antes = new Set((old ? old.list : []).map((e) => JSON.stringify(e))), n = data.list.filter((e) => !antes.has(JSON.stringify(e))).length;
    vista = Date.now();
    app.setState({ data, fail: false, busy: false, msg: (old && old.rev === data.rev && !n ? 'Ya tienes la última agenda' : 'Agenda actualizada' + (n ? ': ' + n + (n === 1 ? ' evento nuevo o cambiado' : ' eventos nuevos o cambiados') : '')) + '. Revisada el ' + cuando(data.rev) + '.' });
  } catch (e) {
    app.setState({ busy: false, msg: navigator.onLine === false ? 'No tienes conexión. Sigues viendo la agenda guardada.' : 'No se ha podido actualizar. Prueba dentro de un momento.' });
  }
};

// Mensajes para compartir. WhatsApp pone en negrita lo que va entre asteriscos; en el resto se quitan
const EMO = { futbol: '⚽', fsala: '⚽', fplaya: '⚽', basket: '🏀', balonmano: '🤾', voley: '🏐', vplaya: '🏐', rugby: '🏉', famer: '🏈', beisbol: '⚾', tenis: '🎾', dardos: '🎯', hipica: '🏇', ciclismo: '🚴', alpino: '⛷️', nordico: '⛷️', biat: '⛷️', f1: '🏎️' };
const GRUPO = { casco: '🏁', rueda: '🚴', raqueta: '🎾', agua: '🌊', nieve: '❄️', guante: '🥊', bandera: '⛳', diana: '🎯', herradura: '🏇', mando: '🎮' };
const enlace = (e) => WEB + (e ? '#' + e.id.slice(1, 7) : '');
const mensajeApp = () => ['📺 *SportText360*', 'Qué deporte dan y dónde verlo, en segundos.', '', '⚽ 🏀 🎾 🏈 🏎️ y mucho más', '🆓 Te marca lo que es gratis', '🙌 Sin registro', '', '👉 ' + enlace()].join('\n');
const mensajeEvento = (e, dibujo, cuando, zona) => [
  (EMO[e.sp] || GRUPO[dibujo] || '🏅') + ' *' + e.a + (e.b ? ' – ' + e.b : '') + '*', '🏆 ' + e.c,
  e.live ? '🔴 *¡En directo!*' : '🗓️ ' + cuando + ' h' + zona,
  '📺 ' + (e.p.map((p) => p.name + (p.free ? ' (gratis)' : '')).join(' · ') || 'Canal por confirmar'), '',
  e.live ? '¡Corre, que ya ha empezado! 🏃' : e.d === 0 ? '¿Lo vemos hoy? 👀' : '¿Te apuntas? 🍿', '👉 ' + enlace(e)
].join('\n');

class Component extends Logic {
  setState(o) { super.setState(o); Avisos.cambio(); }
  copiar(t) {
    const ok = (msg) => this.setState({ msg, share: null });
    try { navigator.clipboard.writeText(t).then(() => ok('Copiado. Pégalo donde quieras.'), () => ok('Tu navegador no deja copiar aquí.')); } catch (e) { ok('Tu navegador no deja copiar aquí.'); }
  }
  constructor(props) {
    super(props);
    this.state = { screen: null, sport: 'futbol', day: 0, ev: null, from: null, country: 'ES', query: '', favs: ['futbol', 'basket', 'f1'], find: '', onlyToday: false, sback: 'inicio', follow: {}, lead: 30, msg: '', share: null, guia: false, car: 0, avisos: false, avBusy: false, parado: matchMedia('(prefers-reduced-motion: reduce)').matches, hday: 0, hsport: '', hcomp: '', hfree: false, q: '', max: 25, data: null, fail: false };
  }
  renderVals() {
    const s = this.state; let screen = s.screen ?? this.props.screen ?? 'inicio';
    const C = {
      ES: { name: 'España', tz: 'Europe/Madrid' },
      AR: { name: 'Argentina', tz: 'America/Argentina/Buenos_Aires' },
      US: { name: 'Estados Unidos (Este)', tz: 'America/New_York' },
      JP: { name: 'Japón', tz: 'Asia/Tokyo' },
      MX: { name: 'México (Centro)', tz: 'America/Mexico_City' },
      GB: { name: 'Reino Unido', tz: 'Europe/London' }
    };
    const cc = C[s.country], two = (n) => String(n).padStart(2, '0'), ms = Date.now(), here = local(ms, cc.tz);
    const date = (i) => new Date((here.day + i) * 864e5), num = (i) => date(i).getUTCDate();
    const WD = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], FULL = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    const MON = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const week = [0, 1, 2, 3, 4, 5, 6], wd = (i) => WD[date(i).getUTCDay()], full = (i) => FULL[date(i).getUTCDay()], mon = (i) => MON[date(i).getUTCMonth()];
    // dibujos de línea, en una cuadrícula de 24 × 24
    const O = (x, y, r) => 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0z';
    const B = O(12, 12, 9.5), wave = (y) => 'M2.5 ' + y + 'c2-2 4.300-2 6.300 0s4.300 2 6.400 0 4.300-2 6.300 0';
    const IC = {
      futbol: B + 'M12 8l3.800 2.800-1.500 4.500H9.700l-1.500-4.500zM12 8V2.500M15.800 10.800l5.200-1.700M14.300 15.300l3.300 4.400M9.700 15.300l-3.300 4.400M8.200 10.800L3 9.100',
      basket: B + 'M2.500 12h19M12 2.500v19M5.300 5.300c3.600 3.600 3.600 9.800 0 13.400M18.700 5.300c-3.600 3.600-3.600 9.800 0 13.400',
      balon: B + 'M12 12c-3-3-3-7-1-9.400M12 12c4-1.200 7.500.300 9.300 2.700M12 12c-1 4-4.300 6.200-7.300 6',
      costura: B + 'M6.500 4.300c2.600 4.400 2.600 11 0 15.400M17.500 4.300c-2.600 4.400-2.600 11 0 15.400',
      oval: 'M4 20C2.500 11 11 2.500 20 4c1.500 9-7 17.500-16 16zM8.500 15.500l7-7M9.700 12.200l2.100 2.100M12.200 9.700l2.100 2.100',
      raqueta: O(14.5, 9.5, 6.5) + 'M9.900 14.100l-6.400 6.400M14.500 3v13M8 9.500h13',
      casco: 'M3 15a9 9 0 0 1 18-1v4.500H9L3 17zM21 11.500h-8a2.800 2.800 0 0 0 0 5.600h8',
      rueda: O(6, 16, 4) + O(18, 16, 4) + 'M6 16l4-7h6l2 7M10 9l3 7H6M13 16l3-7-.700-3h2.200M8.500 9h3',
      pista: 'M8 5.500h8a6.500 6.500 0 0 1 0 13H8a6.500 6.500 0 0 1 0-13zM8.500 9.500h7a2.500 2.500 0 0 1 0 5h-7a2.500 2.500 0 0 1 0-5z',
      guante: 'M7 20.500V16c-2-1-3-3-3-6 0-4 3-6.500 7-6.500h3c4 0 6 2.500 6 6 0 3-1.300 5.300-3 6.500v4.500zM7 16h10M4.300 11.500H12a2.200 2.200 0 0 0 0-4.400',
      agua: wave(7) + wave(12.5) + wave(18),
      nieve: 'M2.500 19.500l7-14 4.200 7.500 1.800-3 6 9.500zM6.800 11l2.700 1.600 2.400-2.700',
      stick: 'M16 3l-5.500 13.500H5.300a2.200 2.200 0 0 0 0 4.500h8L20 4.600zM17.500 20.500h4',
      bandera: 'M8 21V3l10.500 4L8 11M4 21h9',
      diana: B + O(12, 12, 5.5) + O(12, 12, 1.5),
      herradura: 'M7.300 20.500H4.500C2 11 5 3.500 12 3.500s10 7.500 7.500 17h-2.800C18.300 14 17.500 8 12 8s-6.300 6-4.700 12.500z',
      medalla: O(12, 15.5, 5.5) + 'M8.500 11L4.500 3h5L12 9l2.500-6h5l-4 8',
      mando: 'M7 7h10c3.200 0 5.200 10 3.500 11s-3.500-3-5-3h-7c-1.500 0-3.300 4-5 3S3.800 7 7 7zM8 9.300v4M6 11.300h4M15 12.300h.010M17.500 10.300h.010'
    };
    const brand = this.props.brand ?? 'SportText';
    const COL = ['#6BE092', '#86D9F0', '#F0A8E4', '#FFFFFF', '#FF8D80'];
    const FAM = [
      ['Balón y pelota', 'futbol|Fútbol|futbol;basket|Baloncesto|basket;fsala|Fútbol sala|futbol;fplaya|Fútbol playa|futbol;balonmano|Balonmano|balon;voley|Voleibol|balon;vplaya|Vóley playa|balon;rugby|Rugby|oval;famer|Fútbol americano|oval;faus|Fútbol australiano|oval;fgae|Fútbol gaélico|balon;beisbol|Béisbol|costura;softbol|Sóftbol|costura;cricket|Críquet|costura;hhierba|Hockey hierba|stick;hpat|Hockey patines|stick;lacrosse|Lacrosse|stick;netball|Netball|balon'],
      ['Raqueta y pala', 'tenis|Tenis|raqueta;padel|Pádel|raqueta;tmesa|Tenis de mesa|raqueta;badm|Bádminton|raqueta;squash|Squash|raqueta;pickle|Pickleball|raqueta;vasca|Pelota vasca|costura'],
      ['Motor', 'f1|Fórmula 1|casco;moto|Motociclismo|casco;rally|Rally|casco;wec|Resistencia|casco;fe|Fórmula E|casco;nascar|NASCAR e IndyCar|casco;cross|Motocross|casco'],
      ['Combate', 'boxeo|Boxeo|guante;mma|Artes marciales mixtas|guante;judo|Judo|medalla;karate|Kárate|medalla;taek|Taekwondo|medalla;lucha|Lucha|medalla;esgrima|Esgrima|medalla'],
      ['Ciclismo, atletismo y fondo', 'ciclismo|Ciclismo|rueda;btt|Ciclismo de montaña|rueda;atle|Atletismo|pista;maraton|Maratón y ruta|pista;trail|Carreras de montaña|nieve;tri|Triatlón|rueda'],
      ['Agua', 'nat|Natación|agua;wpolo|Waterpolo|agua;saltos|Saltos|agua;vela|Vela|agua;surf|Surf|agua;remo|Remo|agua;pira|Piragüismo|agua'],
      ['Nieve y hielo', 'hhielo|Hockey sobre hielo|stick;alpino|Esquí alpino|nieve;nordico|Esquí nórdico|nieve;biat|Biatlón|nieve;snow|Snowboard|nieve;patin|Patinaje sobre hielo|medalla;curling|Curling|diana'],
      ['Precisión y mesa', 'golf|Golf|bandera;dardos|Dardos|diana;snooker|Snooker y billar|diana;arco|Tiro con arco|diana;bolos|Bolos|diana;ajedrez|Ajedrez|medalla'],
      ['Otros', 'esports|Esports|mando;hipica|Hípica|herradura;polo|Polo|herradura;gim|Gimnasia|medalla;halter|Halterofilia|medalla;escalada|Escalada|nieve;skate|Skateboard|medalla']
    ].map(([name, t]) => ({ name, ids: t.split(';').map((x) => x.split('|')) }));
    const SP = {};
    let pg = 300;
    FAM.forEach((f) => f.ids.forEach(([id, name, ic], i) => { SP[id] = { name, ic, icon: IC[ic], col: COL[i % 5], page: ++pg, size: name.length > 9 ? '24px' : '30px' }; }));
    const ALL = (s.data ? s.data.list : []).filter((e) => Object.hasOwn(SP, e.sp) && e.ms + e.dur * 6e4 > ms).map((e) => {
      const l = local(e.ms, cc.tz), tv = Array.isArray(e.tv[s.country]) ? e.tv[s.country] : [];
      // Lo que empezó ayer y sigue en directo se ve en el día de hoy
      return { ...e, d: Math.max(0, l.day - here.day), t: l.t, live: e.ms <= ms, p: tv.map((x) => String(x)).map((x) => ({ name: x.replace(/\*$/, ''), free: x.endsWith('*') })).filter((x) => Object.hasOwn(URLS, x.name)) };
    });
    const E = ALL.filter((e) => e.d < 7);
    const cont = {}, pagina = {};
    (s.data ? s.data.list : []).filter((e) => Object.hasOwn(SP, e.sp)).map((e) => ({ id: e.id, ms: e.ms, d: local(e.ms, cc.tz).day - here.day })).filter((e) => e.d >= 0).sort((a, b) => a.ms - b.ms || (a.id < b.id ? -1 : 1))
      .forEach((e) => { cont[e.d] = (cont[e.d] || 0) + 1; if (cont[e.d] < 100) pagina[e.id] = 800 + cont[e.d]; });
    E.filter((e) => !pagina[e.id] && !e.d && e.live).forEach((e) => { cont[0] = (cont[0] || 0) + 1; if (cont[0] < 100) pagina[e.id] = 800 + cont[0]; }); // empezó ayer y sigue
    const go = (o) => () => { this.setState({ msg: '', share: null, avisos: false, ...o }); if (this.sc) this.sc.scrollTop = 0; };
    const say = (msg) => () => this.setState({ msg });
    const av = Avisos.estado(), avOn = av === 'on';
    const leadName = { 10: '10 minutos', 30: '30 minutos', 60: '1 hora' };
    const cuandoEs = (e) => e.d === 0 ? 'Hoy' : e.d === 1 ? 'Mañana' : full(e.d)[0].toUpperCase() + full(e.d).slice(1) + ' ' + num(e.d) + (e.d > 6 ? ' de ' + mon(e.d) : '');
    const view = (e, withSport) => {
      const on = !!s.follow[e.id], min = Math.max(1, Math.ceil((e.ms - ms) / 6e4));
      const left = min >= 60 ? Math.floor(min / 60) + ' h ' + (min % 60 ? (min % 60) + ' min' : '') : min + ' min';
      return {
        time: e.t, live: !!e.live, soon: !e.live, tbc: !e.p.length, tbcText: 'Canal por confirmar',
        noTitle: s.country === 'ES' ? 'Canal por confirmar' : 'Aún no tenemos los canales de ' + cc.name.split(' (')[0],
        noText: s.country === 'ES' ? 'No hemos encontrado una fuente fiable que diga dónde se ve.' : 'El horario sí está en la hora de tu país.', follow: on, icon: SP[e.sp].icon,
        title: e.b ? e.a + ' – ' + e.b : e.a,
        big: e.b ? e.a + '\n' + e.b : e.a,
        page: e.d < 7 && pagina[e.id] || '',
        sub: withSport ? SP[e.sp].name + ' · ' + e.c : e.c,
        when: cuandoEs(e) + ', ' + e.t,
        status: e.live ? 'En directo' : e.d === 0 ? 'Empieza en ' + left : e.d === 1 ? 'Falta 1 día' : 'Faltan ' + e.d + ' días',
        open: () => { this.pos = this.sc ? this.sc.scrollTop : 0; go({ screen: 'evento', ev: e.id, from: screen })(); },
        bell: () => {
          const av = Avisos.estado(); this.setState({ follow: { ...s.follow, [e.id]: !on }, msg: on ? 'Quitado de tus eventos.' : av === 'on' ? 'Te aviso ' + leadName[s.lead] + ' antes.' : '' });
          if (!on && av !== 'on') { this.setState({ avisos: true }); document.getElementById('sg-avisos')?.focus(); }
        },
        bellBg: on ? '#FFCC00' : '#232C42', bellFg: on ? '#0B0F19' : '#FFFFFF',
        stBg: e.live ? '#B3263A' : '#FFCC00', stFg: e.live ? '#FFFFFF' : '#0B0F19',
        bellLabel: (on ? 'Quitar de guardados ' : 'Guardar ') + e.a,
        bellText: !on ? 'Guárdalo y te aviso antes de que empiece.' : avOn ? 'Te aviso ' + leadName[s.lead] + ' antes.' : 'Guardado. ¿Quieres que te avise?',
        swBg: on ? '#6BE092' : '#0B0F19', swFg: on ? '#0B0F19' : '#6BE092', swText: on ? 'SÍ' : 'NO',
        plats: e.p.map((p) => ({ ...p, url: URLS[p.name], tag: p.free ? 'GRATIS' : 'DE PAGO', tagBg: p.free ? '#6BE092' : '#FFFFFF', go: () => setTimeout(say('Se abre la portada de ' + p.name + '. Busca allí el evento.'), 300) }))
      };
    };
    const cur = ALL.find((e) => e.id === s.ev);
    if (screen === 'evento' && !cur) screen = s.screen = 'inicio'; // el evento ya ha terminado
    const isHome = screen === 'inicio', isSport = screen === 'deporte', isEvent = screen === 'evento', isCountry = screen === 'pais', isAll = screen === 'deportes';
    const openShare = (x) => () => { this.setState({ share: x, msg: '' }); document.getElementById('sg-compartir')?.focus(); };
    const text = screen === 'evento' && s.share === 'evento' ? mensajeEvento(cur, SP[cur.sp].ic, cuandoEs(cur) + ', ' + cur.t, s.country === 'ES' ? '' : ' (hora de ' + cc.name.split(' (')[0] + ')') : mensajeApp();
    const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const found = Object.keys(C).filter((k) => plain(C[k].name).includes(plain(s.query.trim())));
    const dayEv = (sp, d) => E.filter((e) => e.sp === sp && e.d === d);
    const isFav = (k) => s.favs.includes(k), byTime = (a, b) => a.ms - b.ms;
    const star = (k) => () => this.setState({ favs: isFav(k) ? s.favs.filter((x) => x !== k) : [...s.favs, k] });
    const starLabel = (k) => (isFav(k) ? 'Quitar de primeros en el inicio ' : 'Poner primero en el inicio ') + SP[k].name;

    // Inicio: día, deporte, gratis y texto se combinan
    const codigo = (q) => /^\s*p?\s*(\d{1,3})\s*$/i.exec(q)?.[1] || '', code = isHome ? codigo(s.q) : '', dia = s.hday ?? 0;
    const nomDia = dia === 0 ? 'hoy' : dia === 1 ? 'mañana' : 'el ' + full(dia) + ' ' + num(dia);
    const words = code ? [] : plain(s.q).replace(/\bla liga\b/g, 'laliga').split(/[^a-z0-9+]+/).filter(Boolean);
    const hay = (e) => {
      const x = plain([e.a, e.b || '', e.c, SP[e.sp].name, full(e.d), e.d === 0 ? 'hoy' : e.d === 1 ? 'mañana' : '', ...e.p.map((p) => p.name), e.p.some((p) => p.free) ? 'gratis' : ''].join(' '));
      return x + ' ' + (ALIAS[torneo(e)] || '') + (/barcelona/.test(x) ? ' barca' : /barca/.test(x) ? ' barcelona' : '') + (/saint-germain/.test(x) ? ' psg' : '') + (e.sp === 'f1' ? ' f1' : '');
    };
    const casa = (e) => { if (!words.length) return true; const l = hay(e).split(/[^a-z0-9+]+/); return words.every((w) => l.some((y) => y.startsWith(w))); };
    // Al buscar, o al elegir competición, entran también las grandes citas lejanas
    const todos = isHome ? ALL.filter(casa) : [], hits = words.length || s.hcomp ? todos : isHome ? E : [];
    const free = (e) => !s.hfree || e.p.some((p) => p.free), inDay = (e) => s.hday === null || e.d === s.hday, ofSport = (e) => !s.hsport || e.sp === s.hsport, clave = (e) => e.sp + '|' + torneo(e), ofComp = (e) => !s.hcomp || clave(e) === s.hcomp;
    const all = isHome ? hits.filter((e) => free(e) && inDay(e) && ofSport(e) && ofComp(e)).sort(byTime) : dayEv(s.sport, s.day).sort(byTime);
    const list = code ? [] : isHome ? all.slice(0, s.max) : all;
    const live = list.filter((e) => e.live).map((e) => view(e, isHome)), nx = list.filter((e) => !e.live);
    const has = (i) => isHome ? hits.some((e) => e.d === i && free(e) && ofSport(e) && ofComp(e)) : dayEv(s.sport, i).length > 0;
    const sel = isHome ? s.hday : s.day, filtered = !!(words.length || s.hsport || s.hcomp || s.hfree);
    const clear = { q: '', hsport: '', hcomp: '', hfree: false, hday: 0, max: 25 };
    // Competiciones: primero las de tus deportes y, dentro, las que más partidos tienen
    const cuenta = new Map();
    todos.filter((e) => ofSport(e) && free(e)).forEach((e) => cuenta.set(clave(e), (cuenta.get(clave(e)) || 0) + 1));
    if (s.hcomp && !cuenta.has(s.hcomp)) cuenta.set(s.hcomp, 0);
    const comps = [...cuenta].map(([k, n]) => ({ k, n, sp: k.split('|')[0], name: k.split('|')[1] })).sort((a, b) => isFav(b.sp) - isFav(a.sp) || b.n - a.n || a.name.localeCompare(b.name));
    const info = (k) => {
      const t = dayEv(k, 0), n = t.filter((e) => e.live).length, w = E.filter((e) => e.sp === k).sort(byTime)[0];
      if (t.length) return t.length + (t.length === 1 ? ' evento hoy' : ' eventos hoy') + (n ? ' · ' + n + ' en directo' : '');
      return w ? 'Próximo: ' + (w.d === 1 ? 'mañana' : full(w.d) + ' ' + num(w.d)) + ', ' + w.t : 'Sin eventos esta semana';
    };
    const openSport = (k) => go({ screen: 'deporte', sport: k, day: E.filter((e) => e.sp === k).sort(byTime)[0]?.d ?? 0, sback: screen });
    // Páginas a las que se puede ir con un número
    const paginas = () => [
      { n: 100, name: 'Inicio', go: go({ screen: 'inicio', ...clear }) }, { n: 200, name: 'Todos los deportes', go: go({ screen: 'deportes', find: '', q: '' }) },
      ...Object.keys(SP).map((k) => ({ n: SP[k].page, name: SP[k].name, k, go: () => { this.setState({ q: '' }); openSport(k)(); } })),
      { n: 700, name: 'Cambiar de país', go: go({ screen: 'pais', before: 'inicio', query: '', q: '' }) },
      ...E.filter((e) => e.d === dia && pagina[e.id]).map((e) => ({ n: pagina[e.id], name: e.t + '  ' + e.a + (e.b ? ' – ' + e.b : ''), go: () => { this.setState({ q: '' }); this.pos = 0; go({ screen: 'evento', ev: e.id, from: 'inicio' })(); } })).sort((a, b) => a.n - b.n)
    ];
    const conEventos = new Set(E.map((e) => e.sp)), PG = isHome && (code || s.guia) ? paginas() : [];
    const guia = code ? PG.filter((p) => String(p.n).startsWith(code)) : PG.filter((p) => p.n < 300 || p.n === 700 || (p.k && (conEventos.has(p.k) || isFav(p.k))));
    // Carrusel: mensajes vigentes, por orden de fecha
    const vig = (s.data ? s.data.des : []).map((d) => ({ ...d, e: ALL.find((e) => e.id === d.id) })).filter((d) => d.e && d.e.d <= d.dias);
    // Como mucho siete cercanos (primero lo de hoy y lo más importante) y dos grandes citas lejanas
    const lejos = (d) => d.e.d > 6, peso = (d) => (d.e.d === 0 ? 100 : 0) + d.dias;
    const car = [...vig.filter((d) => !lejos(d)).sort((a, b) => peso(b) - peso(a) || a.e.ms - b.e.ms).slice(0, 7), ...vig.filter(lejos).sort((a, b) => a.e.ms - b.e.ms).slice(0, 2)].sort((a, b) => a.e.ms - b.e.ms);
    const ic = car.length ? s.car % car.length : 0, sl = car[ic];
    this.hayCarrusel = isHome && car.length > 1 && !filtered && !code && !s.guia;
    const groups = [];
    if (live.length) groups.push({ title: 'En directo', live: true, bg: '#B3263A', items: live });
    [...new Set([...week, ...nx.map((e) => e.d)])].sort((a, b) => a - b).forEach((i) => {
      const l = nx.filter((e) => e.d === i).map((e) => view(e, isHome));
      if (l.length) groups.push({ title: i === 0 ? (live.length ? 'Más tarde hoy' : 'Hoy') : (i === 1 ? 'Mañana, ' + full(i) : full(i)[0].toUpperCase() + full(i).slice(1)) + ' ' + num(i) + (i > 6 ? ' de ' + mon(i) : ''), live: false, bg: '#17357E', items: l });
    });
    const withEv = week.filter(has);
    const next = withEv.find((i) => i > sel) ?? withEv[0];
    const families = FAM.map((f) => ({ name: f.name, items: f.ids.map((x) => x[0])
      .filter((k) => (plain(SP[k].name).includes(plain(s.find.trim())) || String(SP[k].page).startsWith(s.find.trim())) && (!s.onlyToday || dayEv(k, 0).length))
      .map((k) => ({ ...SP[k], info: info(k), open: openSport(k), fav: isFav(k), star: star(k), starLabel: starLabel(k), starBg: isFav(k) ? '#FFCC00' : '#8A8A8A' })) })).filter((f) => f.items.length);
    return {
      h: this.props.h ?? 1625, scroller: (n) => { this.sc = n; },
      isHome, isSport, isEvent, isList: isHome || isSport, isCountry, showBar: !isCountry, country: cc, placeName: cc.name.split(' (')[0], nowText: here.t, checked: !s.data ? '' : (() => { const l = local(s.data.rev, cc.tz), d = new Date(l.day * 864e5); return d.getUTCDate() + ' de ' + MON[d.getUTCMonth()] + ', ' + l.t; })(),
      old: !!s.data && ms - s.data.rev > 2 * 864e5,
      openCountry: go({ screen: 'pais', before: screen, query: '' }), closeCountry: go({ screen: s.before || 'inicio' }),
      query: s.query, onQuery: (e) => this.setState({ query: e.target.value }), noCountry: !found.length,
      countries: found.map((k) => ({ name: C[k].name, time: local(ms, C[k].tz).t, on: k === s.country, bg: k === s.country ? '#FFCC00' : '#0B0F19', fg: k === s.country ? '#0B0F19' : '#FFFFFF', pick: go({ country: k, day: 0, screen: s.before || 'inicio' }) })), groups, isEmpty: (isHome || isSport) && !groups.length && !code,
      emptyTitle: s.fail ? 'No se ha podido cargar la agenda' : !s.data ? 'Cargando la agenda…' : isHome ? (words.length ? 'No encontramos «' + s.q.trim() + '»' : 'No quedan eventos ' + (s.hday === null ? 'esta semana' : s.hday ? 'el ' + full(s.hday) : 'hoy') + (filtered ? ' con ese filtro' : '')) : next === undefined ? 'No hay eventos de ' + SP[s.sport].name.toLowerCase() + ' esta semana' : 'No hay ' + SP[s.sport].name.toLowerCase() + ' el ' + full(s.day),
      emptyBtn: s.fail ? 'Probar otra vez' : isHome && filtered ? 'Quitar filtros' : isHome && next !== undefined ? 'Ver el ' + full(next) + ' ' + num(next) : isHome || !s.data ? 'Ver todos los deportes' : next === undefined ? 'Ver todos los deportes' : 'Ver el ' + full(next) + ' ' + num(next), emptyGo: s.fail ? () => cargar() : isHome && filtered ? go(clear) : isHome && next !== undefined ? go({ hday: next }) : isHome || !s.data ? go({ screen: 'deportes', find: '' }) : next === undefined ? go({ screen: 'deportes', find: '' }) : go({ day: next }),
      brand, version: VERSION + ' · ' + FECHA,
      page: isHome ? 100 : isAll ? 200 : isCountry ? 700 : isSport ? SP[s.sport].page : pagina[s.ev] || 800,
      dateText: wd(0) + ' ' + two(num(0)) + ' ' + mon(0)[0].toUpperCase() + mon(0).slice(1, 3),
      keys: [['Inicio', '#FF8D80', go({ screen: 'inicio', ...clear })], ['Deportes', '#6BE092', go({ screen: 'deportes', find: '' })], ['País', '#FFCC00', isCountry ? () => {} : go({ screen: 'pais', before: screen, query: '' })], ['Compartir', '#86D9F0', openShare(isEvent ? 'evento' : 'app')]].map(([label, bg, f]) => ({ label, bg, go: f })),
      showCar: isHome && !!sl && !filtered && !code && !s.guia, carMany: car.length > 1, carText: s.parado ? 'Reanudar mensajes' : 'Parar mensajes', carIcon: s.parado ? 'M8 5l11 7-11 7z' : 'M7 5h3v14H7zM14 5h3v14h-3z',
      carStop: () => this.setState({ parado: !s.parado }), car: sl ? { t: sl.t, x: sl.x, icon: SP[sl.e.sp].icon, live: sl.e.live, when: sl.e.live ? 'En directo' : cuandoEs(sl.e) + ', ' + sl.e.t, tv: sl.e.p.map((p) => p.name).join(' · '), free: sl.e.p.some((p) => p.free), open: view(sl.e).open, whenBg: sl.e.live ? '#B3263A' : '#0B0F19', whenFg: sl.e.live ? '#FFFFFF' : '#FFCC00' } : {},
      dots: car.map((_, i) => ({ on: i === ic, label: 'Mensaje ' + (i + 1) + ' de ' + car.length, w: i === ic ? '20px' : '8px', bg: i === ic ? '#FFCC00' : '#8FA0C4', go: () => this.setState({ car: i }) })),
      avisos: s.avisos, avOn, avLabel: avOn ? 'Te aviso' : '¿Te aviso?', avTitle: avOn ? 'Te aviso' : '¿Te aviso?', avOff: av === 'off', avNoOn: !avOn, avInst: av === 'instalar', avBtnBg: avOn ? '#86D9F0' : '#0B0F19', avBtnFg: avOn ? '#0B0F19' : '#86D9F0',
      openAvisos: () => { this.setState({ avisos: true, share: null, msg: '' }); document.getElementById('sg-avisos')?.focus(); }, closeAvisos: () => this.setState({ avisos: false }),
      avText: { on: 'Activado. Te aviso de tus eventos guardados y de las grandes citas.', off: 'Te aviso antes de que empiecen los eventos que guardes con la campana y, si quieres, de las grandes citas: una al día como mucho, a las 10 de la mañana.',
        instalar: 'Los avisos llegan a la app instalada. Instálala en un minuto, ábrela desde su icono y vuelve aquí para activarlos.', viejo: 'Este dispositivo no admite avisos. En iPhone hace falta iOS 16.4 o posterior.',
        bloqueado: 'Tienes bloqueados los avisos de SportText360. Permítelos en los ajustes de notificaciones de tu móvil y vuelve a entrar.' }[av],
      avGo: () => Avisos.activar(), avStop: () => Avisos.desactivar(), avInstalar: () => { this.setState({ avisos: false }); window.SportGuia?.guia(); }, avGoText: s.avBusy ? 'Un momento…' : 'Sí, avísame', avStopText: s.avBusy ? 'Un momento…' : 'No me avises más',
      avOps: [['todos', 'Todas'], ['favs', 'Mis favoritos'], ['no', 'Ninguna']].map(([k, label]) => { const on = Avisos.grandes() === k; return { label, on, bg: on ? '#FFCC00' : '#0B0F19', fg: on ? '#0B0F19' : '#FFFFFF', pick: () => Avisos.elige(k) }; }),
      avSaved: (() => { const n = ALL.filter((e) => s.follow[e.id]).length; return n ? 'Tienes ' + n + (n === 1 ? ' evento guardado' : ' eventos guardados') + ': te aviso ' + leadName[s.lead] + ' antes.' : 'Aún no has guardado ningún evento: toca su campana.'; })(),
      isAll, goHome: go({ screen: 'inicio' }), openAll: go({ screen: 'deportes', find: '' }),
      allText: Object.keys(SP).length + ' deportes · ' + E.filter((e) => e.d === 0).length + ' eventos hoy',
      find: s.find, onFind: (e) => this.setState({ find: e.target.value }),
      filters: [[false, 'Todos'], [true, 'Con eventos hoy']].map(([v, label]) => ({ label, on: s.onlyToday === v, bd: s.onlyToday === v ? '#FFCC00' : '#FFFFFF', bg: s.onlyToday === v ? '#FFCC00' : '#0B0F19', fg: s.onlyToday === v ? '#0B0F19' : '#FFFFFF', pick: () => this.setState({ onlyToday: v }) })),
      families, noSport: !families.length,
      sport: { ...SP[s.sport], fav: isFav(s.sport), star: star(s.sport), starLabel: starLabel(s.sport), starBg: isFav(s.sport) ? '#FFCC00' : '#8A8A8A' },
      q: s.q, hasQ: !!s.q, clearQ: () => { this.setState({ q: '', hday: s.hcomp ? null : 0, max: 25 }); document.getElementById('sg-q')?.focus(); },
      // Al buscar se mira toda la semana; al borrar se vuelve a hoy
onQ: (e) => {
        const v = e.target.value.slice(0, 60), n = codigo(v);
        // Tres cifras: se abre la página, como en el teletexto
        const p = n.length === 3 && paginas().find((x) => String(x.n) === n);
        if (p) { document.activeElement?.blur(); return p.go(); }
        this.setState({ q: v, max: 25, hday: n ? dia : v.trim() ? (s.q.trim() && !code ? s.hday : null) : s.hcomp ? null : dia, hcomp: n ? '' : s.hcomp });
      },
      guia, showGuia: isHome && !!(code || s.guia), noPage: !!code && !guia.length, guiaOn: s.guia, guiaBg: s.guia ? '#FFCC00' : '#0B0F19', guiaFg: s.guia ? '#0B0F19' : '#FFCC00', toggleGuia: () => this.setState({ guia: !s.guia }),
      guiaTitle: !code ? 'Guía de páginas' : code[0] === '8' ? 'Eventos ' + (dia > 1 ? 'del ' + full(dia) + ' ' + num(dia) : 'de ' + nomDia) : 'Páginas que empiezan por ' + code,
      guiaNote: code ? (guia.length ? '' : Object.values(pagina).length && dia === 0 && +code > 800 && +code <= 800 + (cont[0] || 0) ? 'El evento ' + code + ' ya ha terminado.' : 'La página ' + code + ' no existe' + (code[0] === '8' ? ' ' + nomDia : '') + '. Abre la guía para ver los números.') : 'Escribe el número en el buscador y se abre sola. Los eventos van del 801 en adelante y cambian cada día: su número sale debajo de la hora.',
      chips: [['', 'Todos'], ...Object.keys(SP).filter((k) => k === s.hsport || hits.some((e) => e.sp === k && inDay(e) && free(e))).sort((a, b) => isFav(b) - isFav(a)).map((k) => [k, SP[k].name, SP[k].page])].map(([k, label, n]) => {
        const on = s.hsport === k; return { label, n, on, nfg: on ? '#0B0F19' : '#FFCC00', bg: on ? '#FFCC00' : '#0B0F19', fg: on ? '#0B0F19' : '#FFFFFF', bd: on ? '#FFCC00' : '#8FA0C4', pick: () => this.setState({ hsport: on ? '' : k, hcomp: '', hday: s.hcomp && !words.length ? 0 : s.hday, max: 25 }) };
      }),
      showComps: isHome && !code && !s.guia && (comps.length > 1 || !!s.hcomp), compsKey: 'c' + s.hsport + '/' + words.join(' '),
      comps: comps.map(({ k, name, sp }) => {
        const on = s.hcomp === k, doble = comps.some((x) => x.name === name && x.sp !== sp);
        // Al elegir una competición se ven todos sus próximos partidos
        return { label: name + (doble ? ' · ' + SP[sp].name : ''), on, bg: on ? '#86D9F0' : 'transparent', fg: on ? '#0B0F19' : '#86D9F0', pick: () => this.setState({ hcomp: on ? '' : k, hday: on && !words.length ? 0 : null, max: 25 }) };
      }),
      freeOn: s.hfree, freeBg: s.hfree ? '#6BE092' : '#0B0F19', freeFg: s.hfree ? '#0B0F19' : '#6BE092', toggleFree: () => this.setState({ hfree: !s.hfree, max: 25 }),
      found: all.length + (all.length === 1 ? ' evento' : ' eventos') + (s.hday === null ? ' en total' : ''), showFound: isHome && filtered && all.length > 0, clearAll: go(clear),
      more: isHome && !code && all.length > s.max, moreText: 'Ver ' + Math.min(25, all.length - s.max) + ' más', showMore: () => this.setState({ max: s.max + 25 }),
      days: week.map((i) => { const on = sel === i, h = has(i); return { wd: i === 0 ? 'Hoy' : wd(i), num: num(i), on, label: full(i) + ' ' + num(i) + ' de ' + mon(i) + (h ? '' : ', sin eventos'),
        bg: on ? '#FFCC00' : '#0B0F19', fg: on ? '#0B0F19' : '#FFFFFF', dot: h ? (on ? '#0B0F19' : '#6BE092') : 'transparent',
        // Con una búsqueda en marcha, tocar otra vez el día vuelve a toda la semana
        pick: isHome ? () => this.setState({ hday: on && (words.length || s.hcomp) ? null : i, max: 25 }) : go({ day: i }) }; }),
      ev: cur ? view(cur, true) : {},
      leads: [10, 30, 60].map((m) => ({ label: m === 60 ? '1 hora' : m + ' min', on: s.lead === m, bd: s.lead === m ? '#FFCC00' : '#FFFFFF', bg: s.lead === m ? '#FFCC00' : '#0B0F19', fg: s.lead === m ? '#0B0F19' : '#FFFFFF', pick: () => this.setState({ lead: m }) })),
      back: isEvent ? () => { go({ screen: s.from || 'inicio' })(); if (this.sc) this.sc.scrollTop = this.pos || 0; } : go({ screen: s.sback }),
      shareEv: openShare('evento'), shareApp: openShare('app'), sharing: !!s.share, closeShare: () => this.setState({ share: null }), stop: (e) => e.stopPropagation(),
      shareTabs: isEvent ? [['evento', 'Este evento'], ['app', 'Toda la app']].map(([k, label]) => ({ label, on: s.share === k, bg: s.share === k ? '#FFCC00' : '#0B0F19', fg: s.share === k ? '#0B0F19' : '#FFFFFF', pick: () => this.setState({ share: k }) })) : [],
      shareTitle: isEvent ? 'Compartir' : 'Compartir la app', shareText: text.replaceAll('*', ''), shareWa: 'https://wa.me/?text=' + encodeURIComponent(text), sharedWa: () => setTimeout(() => this.setState({ share: null }), 300),
      canShare: !!navigator.share, shareMore: () => navigator.share({ text: text.replaceAll('*', '') }).then(() => this.setState({ share: null }), (e) => { if (e.name !== 'AbortError') this.copiar(text.replaceAll('*', '')); }), shareCopy: () => this.copiar(text.replaceAll('*', '')),
      foot: [['Manual', 'manual'], ['Recorrido', 'tour'], ['Instalar', 'guia']].map(([label, k]) => ({ label, go: () => window.SportGuia?.[k]() })),
      update: actualizar, updating: !!s.busy, updateText: s.busy ? 'Buscando…' : 'Actualizar',
      hasMsg: !!s.msg && !s.avisos, avMsg: !!s.msg, msg: s.msg, closeMsg: say('')
    };
  }
}
const app = new Component({});
try {
  const z = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  app.state.country = { 'America/Mexico_City': 'MX', 'America/New_York': 'US', 'Asia/Tokyo': 'JP', 'Europe/London': 'GB' }[z] || (/Argentina|Buenos_Aires/.test(z) ? 'AR' : 'ES');
  const old = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (old) { const ok = { country: /^(ES|AR|US|JP|MX|GB)$/.test(old.country), favs: Array.isArray(old.favs) && old.favs.every((x) => /^[a-z0-9]{1,10}$/.test(x)), follow: old.follow && typeof old.follow === 'object', lead: [10, 30, 60].includes(old.lead) }; KEEP.forEach((k) => { if (ok[k]) app.state[k] = old[k]; }); }
} catch (e) {}
let vista = Date.now();
// Enlace corto de un evento: sporttext360.appsis360.com/#3fa9c1
const abrirEnlace = () => {
  const x = /^#([0-9a-f]{6})$/.exec(location.hash), st = app.state;
  if (!x || !st.data) return;
  history.replaceState(null, '', location.pathname + location.search);
  const e = st.data.list.find((y) => y.id.slice(1, 7) === x[1]);
  if (e && e.ms + e.dur * 6e4 > Date.now()) app.setState({ screen: 'evento', ev: e.id, from: 'inicio', share: null, msg: '' });
  else app.setState({ screen: 'inicio', share: null, msg: 'Ese evento ya ha terminado o ya no está en la agenda.' });
  if (app.sc) app.sc.scrollTop = 0;
};
addEventListener('hashchange', abrirEnlace);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && (app.state.share || app.state.avisos)) app.setState({ share: null, avisos: false }); });
// La agenda va en eventos.json; en la copia de prueba viene dentro de la página
const cargar = () => {
  const dentro = document.getElementById('agenda');
  app.setState({ fail: false });
  (dentro ? Promise.resolve(JSON.parse(dentro.textContent)) : fetch('eventos.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }))
    .then((j) => { app.setState({ data: leer(j), fail: false }); abrirEnlace(); }).catch(() => app.setState({ fail: !app.state.data }));
};
cargar();
// El reloj avanza sin molestar mientras se toca la pantalla
let toque = 0;
addEventListener('touchmove', () => { toque = Date.now(); }, { passive: true });
setInterval(() => { if (!document.hidden && Date.now() - toque > 3000) app.paint(); }, 30000);
document.addEventListener('visibilitychange', () => { if (document.hidden) return; app.paint(); if (Date.now() - vista > 18e5) { vista = Date.now(); cargar(); } });
// Carrusel: cambia cada 6 segundos, o deslizando el dedo
const mueve = (n) => app.setState({ car: (app.state.car + n + 840) % 840 });
addEventListener('pointerdown', () => { toque = Date.now(); }, { passive: true });
setInterval(() => { if (app.hayCarrusel && !app.state.parado && !app.state.share && !app.state.avisos && !document.hidden && !document.querySelector('dialog[open]') && Date.now() - toque > 5000 && !(app.sc && app.sc.scrollTop > 250) && document.activeElement?.id !== 'sg-q') mueve(1); }, 6000);
let x0 = null, y0 = 0;
addEventListener('touchstart', (e) => { x0 = e.target.closest?.('[data-car]') ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) && app.hayCarrusel) mueve(dx < 0 ? 1 : -1); }, { passive: true });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
