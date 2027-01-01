// Avisos push: solo para quien los activa, con la app instalada.
// Se envían la dirección de aviso del móvil, el país, los deportes y los eventos guardados. Nada más.
const Avisos = (() => {
  const API = 'https://tvfcohlmputcscmqyllw.supabase.co/rest/v1/rpc/', CLAVE = 'sb_publishable_QvPHDQ6dEvkTzUUj3Rru7Q_FiFBjKiL'; // clave pública
  const LS = 'sporttext360:avisos', GR = ['todos', 'favs', 'no'];
  let g = { on: false, grandes: 'todos', firma: '' }, reloj = 0;
  try { const x = JSON.parse(localStorage.getItem(LS) || 'null'); if (x) g = { on: x.on === true, grandes: GR.includes(x.grandes) ? x.grandes : 'todos', firma: typeof x.firma === 'string' ? x.firma : '' }; } catch (e) {}
  const guarda = () => { try { localStorage.setItem(LS, JSON.stringify(g)); } catch (e) {} };
  const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const puede = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const rpc = async (f, body) => {
    const x = await fetch(API + f, { method: 'POST', headers: { apikey: CLAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout?.(12000) });
    if (!x.ok) throw new Error(f + ' ' + x.status);
    return x.json();
  };
  const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const suscribe = async () => {
    const reg = await navigator.serviceWorker.ready, ya = await reg.pushManager.getSubscription();
    return ya || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(await rpc('st360_push_vapid', {})) });
  };
  const datos = () => {
    const s = app.state, vivos = s.data ? new Set(s.data.list.filter((e) => e.ms > Date.now()).map((e) => e.id)) : null;
    return { p_pais: s.country, p_grandes: g.grandes !== 'no', p_deportes: g.grandes === 'favs' ? s.favs.slice(0, 80) : [],
      p_marcados: Object.keys(s.follow).filter((k) => s.follow[k] && /^e[0-9a-f]{10}$/.test(k) && (!vivos || vivos.has(k))).slice(0, 60).map((e) => ({ e, m: s.lead })) };
  };
  const envia = async () => {
    const d = datos(), firma = new Date().toDateString() + JSON.stringify(d);
    if (firma === g.firma) return;
    await rpc('st360_push_alta', { p_sub: (await suscribe()).toJSON(), ...d });
    g.firma = firma; guarda();
  };
  return {
    estado: () => !instalada() ? 'instalar' : !puede() ? 'viejo' : Notification.permission === 'denied' ? 'bloqueado' : g.on ? 'on' : 'off',
    grandes: () => g.grandes,
    // Con cada cambio, y al menos una vez al día, se manda el estado completo
    cambio() { if (!g.on || !puede() || Notification.permission !== 'granted' || !app.state.data) return; clearTimeout(reloj); reloj = setTimeout(() => envia().catch(() => {}), 1200); },
    elige(x) { if (GR.includes(x)) { g.grandes = x; guarda(); app.setState({}); } },
    async activar() {
      app.setState({ avBusy: true });
      try {
        if (await Notification.requestPermission() !== 'granted') { app.setState({ avBusy: false, msg: 'No has dado permiso. Puedes activarlos cuando quieras.' }); return; }
        g.firma = ''; await envia(); g.on = true; guarda();
        app.setState({ avBusy: false, msg: 'Avisos activados. En un minuto te llegará uno de prueba.' });
      } catch (e) { app.setState({ avBusy: false, msg: 'No se han podido activar. Revisa la conexión y prueba otra vez.' }); }
    },
    async desactivar() {
      clearTimeout(reloj); app.setState({ avBusy: true });
      try {
        const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
        if (sub) { const j = sub.toJSON(); await rpc('st360_push_baja', { p_endpoint: j.endpoint, p_auth: j.keys.auth }).catch(() => {}); await sub.unsubscribe(); }
        g.on = false; g.firma = ''; guarda(); app.setState({ avBusy: false, msg: 'Avisos desactivados.' });
      } catch (e) { app.setState({ avBusy: false, msg: 'No se han podido desactivar. Prueba otra vez.' }); }
    }
  };
})();
