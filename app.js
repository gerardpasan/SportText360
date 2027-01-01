const URLS = { 'DAZN': 'https://www.dazn.com/', 'Movistar Plus+': 'https://www.movistarplus.es/', 'Prime Video': 'https://www.primevideo.com/', 'RTVE Play': 'https://www.rtve.es/play/', 'Disney+': 'https://www.disneyplus.com/', 'TNT Sports': 'https://www.tntsports.co.uk/', 'TV Pública': 'https://www.tvpublica.com.ar/', 'ESPN': 'https://www.espn.com/', 'Peacock': 'https://www.peacocktv.com/', 'Tubi': 'https://tubitv.com/', 'U-NEXT': 'https://video.unext.jp/', 'TVer': 'https://tver.jp/', 'ViX': 'https://vix.com/', 'Canal 5': 'https://www.televisa.com/canal5', 'Sky Sports': 'https://www.skysports.com/', 'BBC iPlayer': 'https://www.bbc.co.uk/iplayer' };

const VERSION = 'v1', FECHA = '01/01/2027';

class Component extends Logic {
  copy(ev) {
    const v = this.renderVals(), t = ev ? v.ev.title + '\n' + v.ev.when + '\n' + (v.ev.plats.map((p) => p.name + (p.free ? ' (gratis)' : '')).join(', ') || v.ev.tbcText) + '\n(Ejemplo de SportText360)' : 'SportText360: qué deporte hay y dónde verlo';
    const ok = (msg) => this.setState({ msg });
    try { navigator.clipboard.writeText(t).then(() => ok('Copiado. Pégalo en WhatsApp.'), () => ok('Tu navegador no deja copiar aquí.')); } catch (e) { ok('Tu navegador no deja copiar aquí.'); }
  }
  constructor(props) {
    super(props);
    this.state = { screen: null, sport: 'futbol', day: 0, ev: 'f2', from: null, country: 'ES', query: '', favs: ['futbol', 'basket', 'f1'], find: '', onlyToday: false, sback: 'inicio', follow: { f2: true }, lead: 30, msg: '' };
  }
  renderVals() {
    const s = this.state, screen = s.screen ?? this.props.screen ?? 'inicio';
    // dif = horas respecto a Madrid en enero; p = plataformas de ejemplo de cada país
    const C = {
      ES: { name: 'España', dif: 0, p: ['DAZN', 'Movistar Plus+', 'Prime Video', 'RTVE Play'] },
      AR: { name: 'Argentina', dif: -4, p: ['Disney+', 'TNT Sports', 'Prime Video', 'TV Pública'] },
      US: { name: 'Estados Unidos (Este)', dif: -6, p: ['ESPN', 'Peacock', 'Prime Video', 'Tubi'] },
      JP: { name: 'Japón', dif: 8, p: ['DAZN', 'U-NEXT', 'Prime Video', 'TVer'] },
      MX: { name: 'México (Centro)', dif: -7, p: ['ViX', 'Disney+', 'Prime Video', 'Canal 5'] },
      GB: { name: 'Reino Unido', dif: -1, p: ['Sky Sports', 'TNT Sports', 'Prime Video', 'BBC iPlayer'] }
    };
    const cc = C[s.country], two = (n) => String(n).padStart(2, '0');
    const clock = (m) => { const x = ((m % 1440) + 1440) % 1440; return two(Math.floor(x / 60)) + ':' + two(x % 60); };
    const MAD = 18 * 60 + 40, abs = MAD + cc.dif * 60, today = Math.floor(abs / 1440), NOW = abs - today * 1440;
    const at = (a, i) => a[(i + today) % 7], num = (i) => i + today + 1;
    const wd = ['Vie', 'Sáb', 'Dom', 'Lun', 'Mar', 'Mié', 'Jue'];
    const full = ['viernes', 'sábado', 'domingo', 'lunes', 'martes', 'miércoles', 'jueves'];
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
    const P = {};
    ['dazn', 'mov', 'prime', 'rtve'].forEach((k, i) => { P[k] = { name: cc.p[i], url: URLS[cc.p[i]], ini: cc.p[i][0], free: i === 3 }; });
    const E = [
      { id: 'f1', sp: 'futbol', d: 0, t: '18:00', a: 'CD Marina', b: 'Atlético Sierra', c: 'Liga, jornada 18', p: ['mov', 'dazn'], live: true },
      { id: 'b2', sp: 'basket', d: 0, t: '18:15', a: 'CB Norte', b: 'Básquet Ribera', c: 'Copa, cuartos', p: ['rtve'], live: true },
      { id: 'b1', sp: 'basket', d: 0, t: '20:30', a: 'Básquet Bahía', b: 'CB Meseta', c: 'Liga, jornada 14', p: ['dazn'], no: ['US', 'JP'] },
      { id: 'f2', sp: 'futbol', d: 0, t: '21:00', a: 'Real Puerto', b: 'Unión Llanera', c: 'Copa, octavos', p: ['rtve', 'mov'] },
      { id: 'm1', sp: 'f1', d: 0, t: '22:00', a: 'Entrenamientos libres', c: 'Gran Premio de la Costa', p: ['dazn'] },
      { id: 'f5', sp: 'futbol', d: 0, t: '22:15', a: 'Racing del Valle', b: 'CF Poniente', c: 'Liga, jornada 18', p: ['dazn'] },
      { id: 'f3', sp: 'futbol', d: 1, t: '16:15', a: 'Sporting Duna', b: 'CD Faro', c: 'Liga, jornada 18', p: ['dazn'] },
      { id: 'f4', sp: 'futbol', d: 1, t: '21:00', a: 'Real Puerto', b: 'Olímpic Nord', c: 'Copa continental', p: ['prime'] },
      { id: 'b3', sp: 'basket', d: 1, t: '18:00', a: 'CB Lago', b: 'Básquet Ribera', c: 'Liga, jornada 14', p: ['dazn'] },
      { id: 'm2', sp: 'f1', d: 1, t: '15:00', a: 'Clasificación', c: 'Gran Premio de la Costa', p: ['dazn'] },
      { id: 'f6', sp: 'futbol', d: 2, t: '18:30', a: 'Unión Llanera', b: 'CD Marina', c: 'Liga, jornada 19', p: [] },
      { id: 'm3', sp: 'moto', d: 2, t: '13:00', a: 'Carrera', c: 'Gran Premio del Sur', p: ['dazn'] },
      { id: 'm4', sp: 'f1', d: 2, t: '15:00', a: 'Carrera', c: 'Gran Premio de la Costa', p: ['dazn'] },
      { id: 'b4', sp: 'basket', d: 3, t: '20:00', a: 'CB Meseta', b: 'CB Norte', c: 'Liga, jornada 15', p: ['mov'] },
      { id: 'f7', sp: 'futbol', d: 5, t: '19:00', a: 'Atlético Sierra', b: 'Sporting Duna', c: 'Copa, octavos', p: ['mov'] },
      { id: 'x0', sp: 'tenis', d: 0, t: '17:30', a: 'Clara Montes', b: 'Ivana Petrel', c: 'Abierto del Mar, semifinal', p: ['mov'], live: true },
      { id: 'x1', sp: 'dardos', d: 0, t: '18:30', a: 'Tom Aldery', b: 'Nick Farlow', c: 'Torneo de Invierno, cuartos', p: ['dazn'], live: true },
      { id: 'x2', sp: 'rugby', d: 0, t: '20:45', a: 'RC Costa Verde', b: 'Toros XV', c: 'Liga, jornada 11', p: ['mov'] },
      { id: 'x3', sp: 'famer', d: 0, t: '22:30', a: 'Halcones del Norte', b: 'Lobos Grises', c: 'Liga, semana 17', p: ['dazn'] },
      { id: 'x4', sp: 'hhielo', d: 0, t: '21:30', a: 'Osos Polares', b: 'Glaciar HC', c: 'Liga, temporada regular', p: ['dazn'] },
      { id: 'x5', sp: 'alpino', d: 1, t: '10:15', a: 'Eslalon femenino', c: 'Copa de Invierno', p: ['rtve'] },
      { id: 'x6', sp: 'alpino', d: 2, t: '10:30', a: 'Gigante masculino', c: 'Copa de Invierno', p: ['rtve'] },
      { id: 'x7', sp: 'nordico', d: 0, t: '19:00', a: 'Saltos, trampolín grande', c: 'Gira de Año Nuevo', p: ['rtve'] },
      { id: 'x8', sp: 'biat', d: 3, t: '14:30', a: 'Persecución', c: 'Copa de Invierno', p: ['rtve'] },
      { id: 'x9', sp: 'tenis', d: 1, t: '11:00', a: 'Marta Solano', b: 'Yui Arakawa', c: 'Abierto del Mar, final', p: ['mov'] },
      { id: 'x10', sp: 'padel', d: 1, t: '18:00', a: 'Final femenina', c: 'Circuito Indoor', p: ['prime'] },
      { id: 'x11', sp: 'ciclismo', d: 2, t: '12:30', a: 'Ciclocross, élite', c: 'Trofeo de Año Nuevo', p: ['rtve'] },
      { id: 'x12', sp: 'balonmano', d: 1, t: '20:15', a: 'BM Ribera', b: 'BM Altavista', c: 'Liga, jornada 15', p: ['rtve'] },
      { id: 'x13', sp: 'voley', d: 2, t: '17:00', a: 'CV Albor', b: 'Voley Lago', c: 'Superliga, jornada 12', p: ['mov'] },
      { id: 'x14', sp: 'fsala', d: 1, t: '13:00', a: 'Sala Poniente', b: 'Inter Faro', c: 'Liga, jornada 14', p: ['rtve'] },
      { id: 'x15', sp: 'cricket', d: 1, t: '06:00', a: 'Tigres del Este', b: 'Reyes del Sur', c: 'Liga T20', p: ['prime'] },
      { id: 'x16', sp: 'golf', d: 3, t: '15:00', a: 'Primera jornada', c: 'Abierto de las Islas', p: ['mov'] },
      { id: 'x17', sp: 'boxeo', d: 1, t: '22:30', a: 'Leo Santamar', b: 'Dan Crowder', c: 'Peso medio', p: ['dazn'] },
      { id: 'x18', sp: 'mma', d: 2, t: '03:00', a: 'Velada estelar', c: 'Noche de Campeones', p: ['prime'] },
      { id: 'x19', sp: 'rally', d: 2, t: '08:00', a: 'Etapa 1', c: 'Rally del Desierto', p: ['rtve'] },
      { id: 'x20', sp: 'atle', d: 4, t: '19:30', a: 'Mitin en pista cubierta', c: 'Circuito de Invierno', p: ['rtve'] },
      { id: 'x21', sp: 'maraton', d: 3, t: '09:00', a: 'Maratón de la Bahía', c: 'Calendario mundial', p: ['rtve'] },
      { id: 'x22', sp: 'nat', d: 5, t: '18:00', a: 'Finales, primera sesión', c: 'Copa en piscina corta', p: ['rtve'] },
      { id: 'x23', sp: 'wpolo', d: 5, t: '20:00', a: 'CN Puerto', b: 'CN Levante', c: 'Liga, jornada 13', p: ['mov'] },
      { id: 'x24', sp: 'esports', d: 0, t: '19:30', a: 'Nova Five', b: 'Team Orion', c: 'Liga Digital, final', p: ['rtve'] },
      { id: 'x25', sp: 'badm', d: 4, t: '12:00', a: 'Octavos de final', c: 'Abierto de Asia', p: ['prime'] },
      { id: 'x26', sp: 'tmesa', d: 3, t: '11:00', a: 'Cuartos de final', c: 'Copa del Mundo', p: ['prime'] },
      { id: 'x27', sp: 'snooker', d: 2, t: '20:00', a: 'Ray Colton', b: 'Li Wenhao', c: 'Trofeo de Maestros, final', p: ['dazn'] },
      { id: 'x28', sp: 'hipica', d: 1, t: '16:00', a: 'Salto, gran premio', c: 'Copa de Invierno', p: ['rtve'] },
      { id: 'x29', sp: 'vela', d: 3, t: '13:00', a: 'Regata 4', c: 'Vuelta Oceánica', p: ['mov'] },
      { id: 'x30', sp: 'surf', d: 4, t: '21:00', a: 'Ronda 1', c: 'Circuito Mundial', p: ['prime'] },
      { id: 'x31', sp: 'judo', d: 5, t: '16:00', a: 'Bloque final', c: 'Grand Slam', p: ['rtve'] },
      { id: 'x32', sp: 'gim', d: 6, t: '18:00', a: 'Final por aparatos', c: 'Copa del Mundo', p: ['rtve'] },
      { id: 'x33', sp: 'patin', d: 4, t: '17:30', a: 'Programa libre', c: 'Campeonato continental', p: ['rtve'] },
      { id: 'x34', sp: 'hpat', d: 2, t: '12:00', a: 'HC Mirador', b: 'CP Sauce', c: 'Liga, jornada 12', p: ['rtve'] },
      { id: 'x35', sp: 'wec', d: 6, t: '14:00', a: 'Carrera de 6 horas', c: 'Mundial de Resistencia', p: ['dazn'] },
      { id: 'x36', sp: 'beisbol', d: 1, t: '01:30', a: 'Caimanes', b: 'Estrellas del Golfo', c: 'Liga de Invierno', p: ['prime'] },
      { id: 'x37', sp: 'curling', d: 2, t: '19:00', a: 'Final mixta', c: 'Copa Europea', p: ['rtve'] }
    ].map((e) => {
      const m = e.d * 1440 + +e.t.slice(0, 2) * 60 + +e.t.slice(3) + cc.dif * 60, off = !!e.no && e.no.includes(s.country);
      return { ...e, d: Math.floor(m / 1440) - today, t: clock(m), off, p: off ? [] : e.p };
    }).filter((e) => e.d >= 0 && e.d < 7);
    const go = (o) => () => { this.setState({ msg: '', ...o }); if (this.sc) this.sc.scrollTop = 0; };
    const say = (msg) => () => this.setState({ msg });
    const leadName = { 10: '10 minutos', 30: '30 minutos', 60: '1 hora' };
    const view = (e, withSport) => {
      const on = !!s.follow[e.id], min = +e.t.slice(0, 2) * 60 + +e.t.slice(3) - NOW;
      const left = min >= 60 ? Math.floor(min / 60) + ' h ' + (min % 60 ? (min % 60) + ' min' : '') : min + ' min';
      return {
        time: e.t, live: !!e.live, soon: !e.live, tbc: !e.p.length, tbcText: e.off ? 'Sin emisión en tu país' : 'Plataforma por confirmar',
        noTitle: e.off ? 'No se emite en ' + cc.name.split(' (')[0] : 'Aún no se sabe qué plataforma lo emite',
        noText: e.off ? 'Ninguna plataforma lo ha anunciado en este país.' : 'Activa el aviso y te lo diremos en cuanto se confirme.', follow: on, icon: SP[e.sp].icon,
        title: e.b ? e.a + ' – ' + e.b : e.a,
        big: e.b ? e.a + '\n' + e.b : e.a,
        sub: withSport ? SP[e.sp].name + ' · ' + e.c : e.c,
        when: (e.d === 0 ? 'Hoy' : e.d === 1 ? 'Mañana' : at(full, e.d)[0].toUpperCase() + at(full, e.d).slice(1) + ' ' + num(e.d)) + ', ' + e.t,
        status: e.live ? 'En directo' : e.d === 0 ? 'Empieza en ' + left : e.d === 1 ? 'Falta 1 día' : 'Faltan ' + e.d + ' días',
        open: go({ screen: 'evento', ev: e.id, from: screen }),
        bell: () => this.setState({ follow: { ...s.follow, [e.id]: !on } }),
        bellBg: on ? '#FFCC00' : '#2E2E2E', bellFg: on ? '#000000' : '#FFFFFF',
        stBg: e.live ? '#C4001A' : '#FFCC00', stFg: e.live ? '#FFFFFF' : '#000000',
        bellLabel: (on ? 'Quitar aviso de ' : 'Avisarme de ') + e.a,
        bellText: on ? 'Te avisamos ' + leadName[s.lead] + ' antes.' : 'Recibe un aviso antes de que empiece.',
        swBg: on ? '#3DFF6E' : '#000000', swFg: on ? '#000000' : '#3DFF6E', swText: on ? 'SÍ' : 'NO',
        plats: e.p.map((k) => {
          const p = P[k];
          return { ...p, free: !!p.free, tag: p.free ? 'GRATIS' : 'DE PAGO', tagBg: p.free ? '#3DFF6E' : '#FFFFFF',
            note: p.free ? 'Sin suscripción' : 'Necesitas suscripción', go: say('Se abre la portada de ' + p.name + '. El partido es inventado.') };
        })
      };
    };
    const isHome = screen === 'inicio', isSport = screen === 'deporte', isEvent = screen === 'evento', isCountry = screen === 'pais', isAll = screen === 'deportes';
    const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const found = Object.keys(C).filter((k) => plain(C[k].name).includes(plain(s.query.trim())));
    const dayEv = (sp, d) => E.filter((e) => e.sp === sp && e.d === d);
    const isFav = (k) => s.favs.includes(k), byTime = (a, b) => (a.d - b.d) || a.t.localeCompare(b.t);
    const star = (k) => () => this.setState({ favs: isFav(k) ? s.favs.filter((x) => x !== k) : [...s.favs, k] });
    const starLabel = (k) => (isFav(k) ? 'Quitar del inicio ' : 'Poner en el inicio ') + SP[k].name;
    const favFirst = (l) => [...l.filter((e) => isFav(e.sp)), ...l.filter((e) => !isFav(e.sp))];
    const pickTop = (l, n) => favFirst(l.sort(byTime)).slice(0, n).sort(byTime);
    const list = isHome ? E.filter((e) => e.d === 0) : dayEv(s.sport, s.day).sort(byTime);
    const lv = list.filter((e) => e.live), nx = list.filter((e) => !e.live && !(e.d === 0 && +e.t.slice(0, 2) * 60 + +e.t.slice(3) < NOW));
    const live = (isHome ? pickTop(lv, 3) : lv).map((e) => view(e, isHome));
    const rest = (isHome ? pickTop(nx, 5) : nx).map((e) => view(e, isHome));
    const info = (k) => {
      const t = dayEv(k, 0), n = t.filter((e) => e.live).length, w = E.filter((e) => e.sp === k).sort(byTime)[0];
      if (t.length) return t.length + (t.length === 1 ? ' evento hoy' : ' eventos hoy') + (n ? ' · ' + n + ' en directo' : '');
      return w ? 'Próximo: ' + (w.d === 1 ? 'mañana' : at(full, w.d) + ' ' + num(w.d)) + ', ' + w.t : 'Sin eventos esta semana';
    };
    const openSport = (k) => go({ screen: 'deporte', sport: k, day: E.filter((e) => e.sp === k).sort(byTime)[0]?.d ?? 0, sback: screen });
    const groups = [];
    if (live.length) groups.push({ title: 'En directo', live: true, bg: '#C4001A', items: live });
    if (rest.length) groups.push({ title: isHome ? 'Más tarde hoy' : s.day === 0 ? 'Después' : 'El ' + at(full, s.day) + ' ' + num(s.day), live: false, bg: '#0A35B8', items: rest });
    const withEv = wd.map((_, i) => i).filter((i) => dayEv(s.sport, i).length);
    const next = withEv.find((i) => i > s.day) ?? withEv[0];
    const families = FAM.map((f) => ({ name: f.name, items: f.ids.map((x) => x[0])
      .filter((k) => (plain(SP[k].name).includes(plain(s.find.trim())) || String(SP[k].page).startsWith(s.find.trim())) && (!s.onlyToday || dayEv(k, 0).length))
      .map((k) => ({ ...SP[k], info: info(k), open: openSport(k), fav: isFav(k), star: star(k), starLabel: starLabel(k), starBg: isFav(k) ? '#FFCC00' : '#8A8A8A' })) })).filter((f) => f.items.length);
    return {
      h: this.props.h ?? 1625, scroller: (n) => { this.sc = n; },
      isHome, isSport, isEvent, isList: isHome || isSport, isCountry, showBar: !isCountry, country: cc, placeName: cc.name.split(' (')[0], nowText: clock(NOW), checked: clock(NOW - 70),
      openCountry: go({ screen: 'pais', before: screen, query: '' }), closeCountry: go({ screen: s.before || 'inicio' }),
      query: s.query, onQuery: (e) => this.setState({ query: e.target.value }), noCountry: !found.length,
      countries: found.map((k) => ({ name: C[k].name, time: clock(MAD + C[k].dif * 60), on: k === s.country, bg: k === s.country ? '#FFCC00' : '#000000', fg: k === s.country ? '#000000' : '#FFFFFF', pick: go({ country: k, day: 0, screen: s.before || 'inicio' }) })), groups, isEmpty: isSport && !groups.length,
      emptyTitle: next === undefined ? 'No hay eventos de ' + SP[s.sport].name.toLowerCase() + ' esta semana' : 'No hay ' + SP[s.sport].name.toLowerCase() + ' el ' + at(full, s.day),
      emptyBtn: next === undefined ? 'Ver todos los deportes' : 'Ver el ' + at(full, next) + ' ' + num(next), emptyGo: next === undefined ? go({ screen: 'deportes', find: '' }) : go({ day: next }),
      brand, version: VERSION + ' · ' + FECHA, logo: { box: '0 0 ' + ((brand.length + 3) * 6 - 1) + ' 7', a: word(brand, 0), b: word('360', brand.length * 6) },
      page: isHome ? 100 : isAll ? 200 : isCountry ? 700 : isSport ? SP[s.sport].page : 801 + E.findIndex((e) => e.id === s.ev),
      dateText: at(wd, 0) + ' ' + two(num(0)) + ' Ene',
      keys: [['Inicio', '#FF6B5E', go({ screen: 'inicio' })], ['Deportes', '#3DFF6E', go({ screen: 'deportes', find: '' })], ['País', '#FFCC00', isCountry ? () => {} : go({ screen: 'pais', before: screen, query: '' })], ['Enviar', '#3FE0FF', () => this.copy(isEvent)]].map(([label, bg, f]) => ({ label, bg, go: f })),
      isAll, goHome: go({ screen: 'inicio' }), openAll: go({ screen: 'deportes', find: '' }),
      allText: Object.keys(SP).length + ' deportes · ' + E.filter((e) => e.d === 0).length + ' eventos hoy',
      find: s.find, onFind: (e) => this.setState({ find: e.target.value }),
      filters: [[false, 'Todos'], [true, 'Con eventos hoy']].map(([v, label]) => ({ label, on: s.onlyToday === v, bd: s.onlyToday === v ? '#FFCC00' : '#FFFFFF', bg: s.onlyToday === v ? '#FFCC00' : '#000000', fg: s.onlyToday === v ? '#000000' : '#FFFFFF', pick: () => this.setState({ onlyToday: v }) })),
      families, noSport: !families.length,
      sport: { ...SP[s.sport], fav: isFav(s.sport), star: star(s.sport), starLabel: starLabel(s.sport), starBg: isFav(s.sport) ? '#FFCC00' : '#8A8A8A' },
      sports: s.favs.map((k) => ({ ...SP[k], count: info(k), open: openSport(k) })),
      days: wd.map((_, i) => ({ wd: i === 0 ? 'Hoy' : at(wd, i), num: num(i), on: s.day === i, label: at(full, i) + ' ' + num(i) + ' de enero' + (dayEv(s.sport, i).length ? '' : ', sin eventos'),
        bg: s.day === i ? '#FFCC00' : '#000000', fg: s.day === i ? '#000000' : '#FFFFFF',
        dot: dayEv(s.sport, i).length ? (s.day === i ? '#000000' : '#3DFF6E') : 'transparent', pick: go({ day: i }) })),
      ev: view(E.find((e) => e.id === s.ev), true),
      leads: [10, 30, 60].map((m) => ({ label: m === 60 ? '1 hora' : m + ' min', on: s.lead === m, bd: s.lead === m ? '#FFCC00' : '#FFFFFF', bg: s.lead === m ? '#FFCC00' : '#000000', fg: s.lead === m ? '#000000' : '#FFFFFF', pick: () => this.setState({ lead: m }) })),
      back: isEvent && s.from !== 'deporte' && s.from ? go({ screen: s.from }) : go({ screen: isEvent ? 'deporte' : s.sback }),
      share: () => this.copy(isEvent),
      report: say('Gracias. Revisaremos la plataforma de este evento.'),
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
app.paint();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
