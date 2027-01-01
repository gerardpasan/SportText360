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
  'TVG': 'https://www.crtvg.es/'
};
const VERSION = 'v3', FECHA = '01/01/2027', WEB = 'https://sporttext360.appsis360.com/';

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
  return { rev: Date.parse(j.revisado), list: j.eventos.slice(0, 5000).filter(ok).map((e) => ({ id: e.id, sp: e.sp, ms: Date.parse(e.ini), dur: e.dur, a: e.a, b: e.b, c: e.c, tv: e.tv })) };
};

class Component extends Logic {
  copy(ev) {
    const v = this.renderVals(), t = ev ? v.ev.title + '\n' + v.ev.when + '\n' + (v.ev.plats.map((p) => p.name + (p.free ? ' (gratis)' : '')).join(', ') || v.ev.tbcText) + '\n\nVisto en SportText360:\n' + WEB : 'SportText360: qué deporte hay y dónde verlo\n' + WEB;
    const ok = (msg) => this.setState({ msg });
    try { navigator.clipboard.writeText(t).then(() => ok('Copiado. Pégalo en WhatsApp.'), () => ok('Tu navegador no deja copiar aquí.')); } catch (e) { ok('Tu navegador no deja copiar aquí.'); }
  }
  constructor(props) {
    super(props);
    this.state = { screen: null, sport: 'futbol', day: 0, ev: null, from: null, country: 'ES', query: '', favs: ['futbol', 'basket', 'f1'], find: '', onlyToday: false, sback: 'inicio', follow: {}, lead: 30, msg: '', data: null, fail: false };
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
    // dibujos de bloques, como los del teletexto
    const px = (rows, x0 = 0) => rows.map((row, y) => row.split('').map((c, x) => c === '#' ? 'M' + (x + x0) + ' ' + y + 'h1.02v1.02h-1.02z' : '').join('')).join('');
    const IC = {
      futbol: '....####.../..#.####.#./.##..##..##/###.......#/####.....##/#.##...##.#/#..#...#..#/#..#####..#/.##.###.##./.#...#...#./...#####...',
      basket: '...##.##.../.#.##.##.#./##..#.#..##/###.#.#.###/###.#.#.###/.........../###.#.#.###/###.#.#.###/##..#.#..##/.#.##.##.#./...##.##...',
      balon: '...#####.../.##.####.#./.###.##.##./####.#.####/#####.#####/.....#...../####.######/###.##.####/.#.####.##./.#.####.##./...#####...',
      costura: '...#####.../.#.#####.#./.##.###.##./###.###.###/####.#.####/####.#.####/####.#.####/###.###.###/.##.###.##./.#.#####.#./...#####...',
      oval: '......#####/....#######/...####.###/..####.####/.####.#####/.###.#####./##.#.####../###.####.../########.../#######..../#####......',
      raqueta: '....#####../...#.#.#.#./..##.#.#.##/..#########/..##.#.#.##/..#########/...#.#.#.#./....#####../...##....../.###......./###........',
      casco: '...######../..########./.##########/.###......./###......../###......../####......./###########/###########/.#########./..#######..',
      rueda: '...#####.../.##..#..##./.#.#.#.#.#./#...###...#/#..##.##..#/####...####/#..##.##..#/#...###...#/.#.#.#.#.#./.##..#..##./...#####...',
      pista: '..#######../.#.......#./#..#####..#/#.#.....#.#/#.#.....#.#/#.#.....#.#/#.#.....#.#/#.#.....#.#/#..#####..#/.#.......#./..#######..',
      guante: '..#######../.#########./###########/###########/####....###/##########./##########./.########../.........../..#######../..#######..',
      agua: '.........../.##...##.../####.####.#/#..###..###/.........../.##...##.../####.####.#/#..###..###/.........../####.####.#/#..###..###',
      nieve: '.....#...../....#.#..../...#...#.../...##.##.../..#######../..#######../.#########./.#########./###########/###########/...........',
      stick: '##........./.##......../.##......../..##......./..##......./...##....../...##....../....##...../....#######/###..######/###........',
      bandera: '...###...../...#####.../...#######./...#####.../...###...../...#......./...#......./...#......./...#......./.#########./###########',
      diana: '...#####.../.##.....##./.#..###..#./#..#...#..#/#.#..#..#.#/#.#.###.#.#/#.#..#..#.#/#..#...#..#/.#..###..#./.##.....##./...#####...',
      herradura: '...#####.../..#######../.###...###./###.....###/###.....###/###.....###/###.....###/.###...###./.###...###./..##...##../.###...###.',
      medalla: '##.......##/.##.....##./..##...##../...#####.../..##...##../..#..#..#../..#.###.#../..#..#..#../..##...##../...#####.../...........',
      mando: '.........../..#.....#../.#########./###########/##.######.#/#...#######/##.######.#/###########/####...####/###.....###/.#.......#.'
    };
    Object.keys(IC).forEach((k) => { IC[k] = px(IC[k].split('/')); });
    const ABC = { A: '0E11111F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101711110F', H: '1111111F111111', I: '0E04040404040E', J: '0702020202120C', K: '11121418141211', L: '1010101010101F', M: '111B1515111111', N: '11191513111111', O: '0E11111111110E', P: '1E11111E101010', Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404', U: '0E11111111110E'.replace('0E', '11'), V: '11111111110A04', W: '1111111515150A', X: '11110A040A1111', Y: '11110A04040404', Z: '1F01020408101F', 3: '1F02040201110E', 6: '0608101E11110E', 0: '0E11131519110E' };
    const word = (w, x0) => w.toUpperCase().split('').map((ch, i) => px((ABC[ch] || '00000000000000').match(/../g).map((h) => parseInt(h, 16).toString(2).padStart(5, '0').replace(/1/g, '#')), x0 + i * 6)).join('');
    const brand = this.props.brand ?? 'SportText';
    const COL = ['#3DFF6E', '#3FE0FF', '#FF7BF5', '#FFFFFF', '#FF6B5E'];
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
    FAM.forEach((f) => f.ids.forEach(([id, name, ic], i) => { SP[id] = { name, icon: IC[ic], col: COL[i % 5], page: ++pg, size: name.length > 9 ? '34px' : '48px' }; }));
    const E = (s.data ? s.data.list : []).filter((e) => Object.hasOwn(SP, e.sp) && e.ms + e.dur * 6e4 > ms).map((e) => {
      const l = local(e.ms, cc.tz), tv = Array.isArray(e.tv[s.country]) ? e.tv[s.country] : [];
      // Lo que empezó ayer y sigue en directo se ve en el día de hoy
      return { ...e, d: Math.max(0, l.day - here.day), t: l.t, live: e.ms <= ms, p: tv.map((x) => String(x)).map((x) => ({ name: x.replace(/\*$/, ''), free: x.endsWith('*') })).filter((x) => Object.hasOwn(URLS, x.name)) };
    }).filter((e) => e.d < 7);
    const go = (o) => () => { this.setState({ msg: '', ...o }); if (this.sc) this.sc.scrollTop = 0; };
    const say = (msg) => () => this.setState({ msg });
    const leadName = { 10: '10 minutos', 30: '30 minutos', 60: '1 hora' };
    const view = (e, withSport) => {
      const on = !!s.follow[e.id], min = Math.max(1, Math.ceil((e.ms - ms) / 6e4));
      const left = min >= 60 ? Math.floor(min / 60) + ' h ' + (min % 60 ? (min % 60) + ' min' : '') : min + ' min';
      return {
        time: e.t, live: !!e.live, soon: !e.live, tbc: !e.p.length, tbcText: 'Canal por confirmar',
        noTitle: s.country === 'ES' ? 'Canal por confirmar' : 'Aún no tenemos los canales de ' + cc.name.split(' (')[0],
        noText: s.country === 'ES' ? 'No hemos encontrado una fuente fiable que diga dónde se ve.' : 'El horario sí está en la hora de tu país.', follow: on, icon: SP[e.sp].icon,
        title: e.b ? e.a + ' – ' + e.b : e.a,
        big: e.b ? e.a + '\n' + e.b : e.a,
        sub: withSport ? SP[e.sp].name + ' · ' + e.c : e.c,
        when: (e.d === 0 ? 'Hoy' : e.d === 1 ? 'Mañana' : full(e.d)[0].toUpperCase() + full(e.d).slice(1) + ' ' + num(e.d)) + ', ' + e.t,
        status: e.live ? 'En directo' : e.d === 0 ? 'Empieza en ' + left : e.d === 1 ? 'Falta 1 día' : 'Faltan ' + e.d + ' días',
        open: go({ screen: 'evento', ev: e.id, from: screen }),
        bell: () => this.setState({ follow: { ...s.follow, [e.id]: !on } }),
        bellBg: on ? '#FFCC00' : '#2E2E2E', bellFg: on ? '#000000' : '#FFFFFF',
        stBg: e.live ? '#C4001A' : '#FFCC00', stFg: e.live ? '#FFFFFF' : '#000000',
        bellLabel: (on ? 'Quitar de guardados ' : 'Guardar ') + e.a,
        bellText: on ? 'Guardado: ' + leadName[s.lead] + ' antes.' : 'Guarda el evento para tenerlo marcado.',
        swBg: on ? '#3DFF6E' : '#000000', swFg: on ? '#000000' : '#3DFF6E', swText: on ? 'SÍ' : 'NO',
        plats: e.p.map((p) => ({ ...p, url: URLS[p.name], tag: p.free ? 'GRATIS' : 'DE PAGO', tagBg: p.free ? '#3DFF6E' : '#FFFFFF', go: say('Se abre la portada de ' + p.name + '. Busca allí el evento.') }))
      };
    };
    const cur = E.find((e) => e.id === s.ev);
    if (screen === 'evento' && !cur) screen = s.screen = 'inicio'; // el evento ya ha terminado
    const isHome = screen === 'inicio', isSport = screen === 'deporte', isEvent = screen === 'evento', isCountry = screen === 'pais', isAll = screen === 'deportes';
    const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const found = Object.keys(C).filter((k) => plain(C[k].name).includes(plain(s.query.trim())));
    const dayEv = (sp, d) => E.filter((e) => e.sp === sp && e.d === d);
    const isFav = (k) => s.favs.includes(k), byTime = (a, b) => a.ms - b.ms;
    const star = (k) => () => this.setState({ favs: isFav(k) ? s.favs.filter((x) => x !== k) : [...s.favs, k] });
    const starLabel = (k) => (isFav(k) ? 'Quitar del inicio ' : 'Poner en el inicio ') + SP[k].name;
    const favFirst = (l) => [...l.filter((e) => isFav(e.sp)), ...l.filter((e) => !isFav(e.sp))];
    const pickTop = (l, n) => favFirst(l.sort(byTime)).slice(0, n).sort(byTime);
    const list = isHome ? E.filter((e) => e.d === 0) : dayEv(s.sport, s.day).sort(byTime);
    const lv = list.filter((e) => e.live), nx = list.filter((e) => !e.live);
    const live = (isHome ? pickTop(lv, 3) : lv).map((e) => view(e, isHome));
    const rest = (isHome ? pickTop(nx, 5) : nx).map((e) => view(e, isHome));
    const info = (k) => {
      const t = dayEv(k, 0), n = t.filter((e) => e.live).length, w = E.filter((e) => e.sp === k).sort(byTime)[0];
      if (t.length) return t.length + (t.length === 1 ? ' evento hoy' : ' eventos hoy') + (n ? ' · ' + n + ' en directo' : '');
      return w ? 'Próximo: ' + (w.d === 1 ? 'mañana' : full(w.d) + ' ' + num(w.d)) + ', ' + w.t : 'Sin eventos esta semana';
    };
    const openSport = (k) => go({ screen: 'deporte', sport: k, day: E.filter((e) => e.sp === k).sort(byTime)[0]?.d ?? 0, sback: screen });
    const groups = [];
    if (live.length) groups.push({ title: 'En directo', live: true, bg: '#C4001A', items: live });
    if (rest.length) groups.push({ title: isHome ? 'Más tarde hoy' : s.day === 0 ? 'Después' : 'El ' + full(s.day) + ' ' + num(s.day), live: false, bg: '#0A35B8', items: rest });
    const withEv = week.filter((i) => dayEv(s.sport, i).length);
    const next = withEv.find((i) => i > s.day) ?? withEv[0];
    const families = FAM.map((f) => ({ name: f.name, items: f.ids.map((x) => x[0])
      .filter((k) => (plain(SP[k].name).includes(plain(s.find.trim())) || String(SP[k].page).startsWith(s.find.trim())) && (!s.onlyToday || dayEv(k, 0).length))
      .map((k) => ({ ...SP[k], info: info(k), open: openSport(k), fav: isFav(k), star: star(k), starLabel: starLabel(k), starBg: isFav(k) ? '#FFCC00' : '#8A8A8A' })) })).filter((f) => f.items.length);
    return {
      h: this.props.h ?? 1625, scroller: (n) => { this.sc = n; },
      isHome, isSport, isEvent, isList: isHome || isSport, isCountry, showBar: !isCountry, country: cc, placeName: cc.name.split(' (')[0], nowText: here.t, checked: !s.data ? '' : (() => { const l = local(s.data.rev, cc.tz), d = new Date(l.day * 864e5); return d.getUTCDate() + ' de ' + MON[d.getUTCMonth()] + ', ' + l.t; })(),
      old: !!s.data && ms - s.data.rev > 2 * 864e5,
      openCountry: go({ screen: 'pais', before: screen, query: '' }), closeCountry: go({ screen: s.before || 'inicio' }),
      query: s.query, onQuery: (e) => this.setState({ query: e.target.value }), noCountry: !found.length,
      countries: found.map((k) => ({ name: C[k].name, time: local(ms, C[k].tz).t, on: k === s.country, bg: k === s.country ? '#FFCC00' : '#000000', fg: k === s.country ? '#000000' : '#FFFFFF', pick: go({ country: k, day: 0, screen: s.before || 'inicio' }) })), groups, isEmpty: (isHome || isSport) && !groups.length,
      emptyTitle: s.fail ? 'No se ha podido cargar la agenda' : !s.data ? 'Cargando la agenda…' : isHome ? 'No quedan eventos hoy' : next === undefined ? 'No hay eventos de ' + SP[s.sport].name.toLowerCase() + ' esta semana' : 'No hay ' + SP[s.sport].name.toLowerCase() + ' el ' + full(s.day),
      emptyBtn: s.fail ? 'Probar otra vez' : isHome || !s.data ? 'Ver todos los deportes' : next === undefined ? 'Ver todos los deportes' : 'Ver el ' + full(next) + ' ' + num(next), emptyGo: s.fail ? () => cargar() : isHome || !s.data ? go({ screen: 'deportes', find: '' }) : next === undefined ? go({ screen: 'deportes', find: '' }) : go({ day: next }),
      brand, version: VERSION + ' · ' + FECHA, logo: { box: '0 0 ' + ((brand.length + 3) * 6 - 1) + ' 7', a: word(brand, 0), b: word('360', brand.length * 6) },
      page: isHome ? 100 : isAll ? 200 : isCountry ? 700 : isSport ? SP[s.sport].page : 801 + Math.max(0, E.filter((e) => e.d === cur?.d).findIndex((e) => e.id === s.ev)),
      dateText: wd(0) + ' ' + two(num(0)) + ' ' + mon(0)[0].toUpperCase() + mon(0).slice(1, 3),
      keys: [['Inicio', '#FF6B5E', go({ screen: 'inicio' })], ['Deportes', '#3DFF6E', go({ screen: 'deportes', find: '' })], ['País', '#FFCC00', isCountry ? () => {} : go({ screen: 'pais', before: screen, query: '' })], ['Enviar', '#3FE0FF', () => this.copy(isEvent)]].map(([label, bg, f]) => ({ label, bg, go: f })),
      isAll, goHome: go({ screen: 'inicio' }), openAll: go({ screen: 'deportes', find: '' }),
      allText: Object.keys(SP).length + ' deportes · ' + E.filter((e) => e.d === 0).length + ' eventos hoy',
      find: s.find, onFind: (e) => this.setState({ find: e.target.value }),
      filters: [[false, 'Todos'], [true, 'Con eventos hoy']].map(([v, label]) => ({ label, on: s.onlyToday === v, bd: s.onlyToday === v ? '#FFCC00' : '#FFFFFF', bg: s.onlyToday === v ? '#FFCC00' : '#000000', fg: s.onlyToday === v ? '#000000' : '#FFFFFF', pick: () => this.setState({ onlyToday: v }) })),
      families, noSport: !families.length,
      sport: { ...SP[s.sport], fav: isFav(s.sport), star: star(s.sport), starLabel: starLabel(s.sport), starBg: isFav(s.sport) ? '#FFCC00' : '#8A8A8A' },
      sports: s.favs.map((k) => ({ ...SP[k], count: info(k), open: openSport(k) })),
      days: week.map((i) => ({ wd: i === 0 ? 'Hoy' : wd(i), num: num(i), on: s.day === i, label: full(i) + ' ' + num(i) + ' de ' + mon(i) + (dayEv(s.sport, i).length ? '' : ', sin eventos'),
        bg: s.day === i ? '#FFCC00' : '#000000', fg: s.day === i ? '#000000' : '#FFFFFF',
        dot: dayEv(s.sport, i).length ? (s.day === i ? '#000000' : '#3DFF6E') : 'transparent', pick: go({ day: i }) })),
      ev: cur ? view(cur, true) : {},
      leads: [10, 30, 60].map((m) => ({ label: m === 60 ? '1 hora' : m + ' min', on: s.lead === m, bd: s.lead === m ? '#FFCC00' : '#FFFFFF', bg: s.lead === m ? '#FFCC00' : '#000000', fg: s.lead === m ? '#000000' : '#FFFFFF', pick: () => this.setState({ lead: m }) })),
      back: isEvent && s.from !== 'deporte' && s.from ? go({ screen: s.from }) : go({ screen: isEvent ? 'deporte' : s.sback }),
      share: () => this.copy(isEvent),
      foot: [['Manual', 'El manual aún no está hecho.'], ['Recorrido', 'El recorrido aún no está hecho.'], ['Instalar', 'Android: menú del navegador, Instalar. iPhone: Compartir, Añadir a inicio.']].map(([label, m]) => ({ label, go: say(m) })),
      hasMsg: !!s.msg, msg: s.msg, closeMsg: say('')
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
// La agenda va en eventos.json; en la copia de prueba viene dentro de la página
const cargar = () => {
  const dentro = document.getElementById('agenda');
  app.setState({ fail: false });
  (dentro ? Promise.resolve(JSON.parse(dentro.textContent)) : fetch('eventos.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }))
    .then((j) => app.setState({ data: leer(j), fail: false }), () => { throw 0; }).catch(() => app.setState({ fail: !app.state.data }));
};
cargar();
// El reloj avanza sin molestar mientras se toca la pantalla
let toque = 0;
addEventListener('touchmove', () => { toque = Date.now(); }, { passive: true });
setInterval(() => { if (!document.hidden && Date.now() - toque > 3000) app.paint(); }, 30000);
let vista = Date.now();
document.addEventListener('visibilitychange', () => { if (document.hidden) return; app.paint(); if (Date.now() - vista > 18e5) { vista = Date.now(); cargar(); } });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
