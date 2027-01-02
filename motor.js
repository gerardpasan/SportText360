// Dibuja la plantilla: {{valor}}, <sc-if> y <sc-for>. Los textos entran siempre como texto.
const SVG = 'http://www.w3.org/2000/svg', HOLE = /\{\{\s*([\w.$]+)\s*\}\}/g, ONE = /^\{\{\s*([\w.$]+)\s*\}\}$/;
const get = (sc, p) => p === 'true' ? true : p === 'false' ? false : p.split('.').reduce((o, k) => o == null ? o : o[k], sc);
const fill = (t, sc) => t.replace(HOLE, (_, p) => { const v = get(sc, p); return v == null ? '' : v; });
function draw(node, sc, out) {
  if (node.nodeType === 3) { if (node.data.trim() || /^ +$/.test(node.data)) out.append(fill(node.data, sc)); return; }
  if (node.nodeType !== 1) return;
  const tag = node.localName, kids = (s, o) => node.childNodes.forEach((c) => draw(c, s, o));
  if (tag === 'sc-if') { if (get(sc, node.getAttribute('value').match(ONE)[1])) kids(sc, out); return; }
  if (tag === 'sc-for') { (get(sc, node.getAttribute('list').match(ONE)[1]) || []).forEach((it) => kids({ ...sc, [node.getAttribute('as')]: it }, out)); return; }
  const el = node.namespaceURI === SVG ? document.createElementNS(SVG, tag) : document.createElement(tag);
  for (const { name, value } of node.attributes) {
    const m = value.match(ONE), v = m ? get(sc, m[1]) : fill(value, sc);
    if (name === 'ref') v(el);
    else if (name === 'onclick') el.addEventListener('click', v);
    else if (name === 'onchange') el.addEventListener('input', v);
    else if (name === 'value') el.value = v;
    else if (name.startsWith('aria-') || (v !== false && v != null)) el.setAttribute(name, v);
  }
  kids(sc, el); out.append(el);
}
const root = document.getElementById('app'), tpl = document.getElementById('tpl').content, KEY = 'sporttext360';
const KEEP = ['country', 'favs', 'follow', 'lead'];
class Logic {
  constructor(props) { this.props = props; }
  setState(o) { Object.assign(this.state, o); this.paint(); try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(KEEP.map((k) => [k, this.state[k]])))); } catch (e) {} }
  paint() {
    const a = document.activeElement, id = a && a.id, pos = id && a.selectionStart, top = this.sc ? this.sc.scrollTop : 0, lados = [...root.querySelectorAll('[data-lado]')].map((n) => [n.dataset.lado, n.scrollLeft]);
    const idx = a && root.contains(a) ? [...root.querySelectorAll('button,a,input')].indexOf(a) : -1;
    const f = document.createDocumentFragment(), sc = this.renderVals();
    tpl.childNodes.forEach((n) => draw(n, sc, f));
    root.replaceChildren(f);
    if (this.sc) this.sc.scrollTop = top;
    // Cada fila conserva su posición mientras siga siendo la misma
    root.querySelectorAll('[data-lado]').forEach((n) => { const v = lados.find((x) => x[0] === n.dataset.lado); if (v) n.scrollLeft = v[1]; });
    const back = id ? document.getElementById(id) : root.querySelectorAll('button,a,input')[idx];
    if (back) { back.focus({ preventScroll: true }); if (id && back.setSelectionRange) back.setSelectionRange(pos, pos); }
  }
}
