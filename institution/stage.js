// The picture frame of the lessons for everything that is not a whole simulator: any animated close-up ("heart/hf-neuro") and any insertion
// cutaway ("c:chest", "k:foley") of any simulator, one step at a time. The words are in scenes.js, so only the picture is shown here.
//   GStage.show(ref, step, treated, file)   file: the simulator file the close-up is in (`f` in scenes.js)
// The versions of cutlib.js and cutlib2.js must be the ones whole/cutaway.js asks for (tools/institution/build.mjs --check), because its list of
// scenes for each simulator is extended here: this page may open them all.
import { CUT } from '../whole/cutlib.js?v=1191';
import { CUT2, MAP2 } from '../whole/cutlib2.js?v=1036';
MAP2.institution = Object.fromEntries(Object.keys({ ...CUT, ...CUT2 }).map(k => [k, k]));
const V = '?v=1245', got = {}, $ = s => document.querySelector(s);
const script = (src, attrs = {}) => got[src] ||= new Promise((ok, no) => { const s = Object.assign(document.createElement('script'), { src, onload: ok, onerror: () => { delete got[src]; s.remove(); no(Error('did not load: ' + src)); } }); for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v); document.head.append(s); });
const press = (el, n = 1) => { for (let i = 0; el && i < n; i++) el.click(); };
function kidneyBox(id) {
  let p = document.getElementById(id);
  if (!p) { p = Object.assign(document.createElement('div'), { id, className: 'pop', innerHTML: '<div class="eh"><span class="et"></span></div><div class="eb"></div>' }); document.body.append(p); }
  p.classList.add('on'); return p.querySelector('.eb');
}
// A cutaway is drawn from one side for all its steps. Here every step gets a camera of its own that goes after the part that moves: close to the needle, wider for the catheter,
// each time a little from another side, and the whole block again at the end.
const TURN = [[0, 0], [15, 5], [-13, 8], [20, 2], [-18, 5], [9, 11], [-22, 1], [14, 8]], NEAR = { needle: .62, flash: .56, wire: .72, dil: .62, cath: .76, cath2: .76, bal: .62, bal2: .66, cuff: .7, probe: .8, scope: .8, fill: .7 };
function along(path, u) {   // the point at part u of a line of points
  const d = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])), all = d.reduce((a, b) => a + b, 0); let left = Math.max(0, Math.min(1, u)) * all;
  for (let i = 0; i < d.length; i++) { if (left <= d[i] || i === d.length - 1) { const k = d[i] ? Math.min(1, left / d[i]) : 0; return [0, 1].map(j => path[i][j] + (path[i + 1][j] - path[i][j]) * k); } left -= d[i]; }
}
function aim(spec) {
  if (spec.aimed) return; spec.aimed = true;
  const home = spec.cam || { pos: [3, 4, 24], at: [0, -4, -1] }, off = home.pos.map((x, i) => x - home.at[i]), far = Math.hypot(...off), th = Math.atan2(off[0], off[2]), up = Math.asin(off[1] / far), v = {}, end = spec.steps.length - 1;
  let tip = null;
  const where = { needle: x => along(spec.npath || spec.path.slice(0, 2), x), flash: () => along(spec.npath || spec.path.slice(0, 2), v.needle || 1), wire: x => along(spec.path, x), dil: x => along(spec.path, x), cath: x => along(spec.path, x), cath2: x => spec.path2 && along(spec.path2, x), bal: () => spec.balAt, bal2: () => spec.bal2At, probe: () => spec.probe && [spec.probe[0], spec.probe[1] - 2.5] };
  spec.steps.forEach((s, i) => {
    let near = i === 0 || i === end ? 1 : .8, moved = 0, long = false;   // long: a wire or a catheter, whose way in should stay in the picture too
    for (const [k, x] of Object.entries(s.s || {})) if (typeof x === 'number' && x > .01 && x !== v[k]) { v[k] = x; const p = where[k]?.(x); if (p) { tip = tip && moved ? [(tip[0] + p[0]) / 2, (tip[1] + p[1]) / 2] : p; moved++; long ||= /^(wire|cath)/.test(k); near = i === 0 || i === end ? .94 : Math.max(NEAR[k], moved > 1 ? near : 0); } } else v[k] = x;
    if (s.cam) return;
    const [a, b] = TURN[i % TURN.length], pull = i === 0 || i === end ? .2 : long ? .45 : .7, r = far * near, t = th + (i === end && i ? -11 : a) * Math.PI / 180, e = Math.max(-.5, Math.min(.9, up + (i === end && i ? 9 : b) * Math.PI / 180));
    const at = tip ? [home.at[0] + (tip[0] - home.at[0]) * pull, home.at[1] + (tip[1] - home.at[1]) * pull, home.at[2]] : home.at;
    s.cam = { at, pos: [at[0] + r * Math.cos(e) * Math.sin(t), at[1] + r * Math.sin(e), at[2] + r * Math.cos(e) * Math.cos(t)] };
  });
}
const engine = {};   // the open cutaway of each of the two cutaway files; both use the same name for it
let turn = 0, open = '', busy = Promise.resolve();
const shut = () => { window.CellView?.close(); for (const id of ['popCut', 'popK']) document.getElementById(id)?.classList.remove('on'); open = ''; };
async function load(ref, file) {
  const [, kind, key] = /^([ck]):(.+)$/.exec(ref) || [];
  if (kind === 'c') { await script('../whole/cutaway.js?v=1191', { type: 'module', 'data-sim': 'institution', 'data-three': '../surgery/' }); engine.c ||= window.__cutst; shut(); await window.__cut.open(key); aim(engine.c().spec); }
  else if (kind === 'k') { const K = await import('../renal/cutaway.js?v=1191'); engine.k ||= window.__cutst; shut(); K.openCut(key, kidneyBox); aim(engine.k().spec); }
  else {
    const sim = ref.split('/')[0];
    window.CellScenes ||= []; await script(`../${file || sim + '/cellscn.js'}${V}`);
    for (const s of window.CellScenes) if (!s.gs) { s.gs = 1; s.sim = ''; s.id = sim + '/' + s.id; delete s.zin; delete s.zout; }
    await script('../cellview.js' + V); shut(); if (window.CellView.words) window.CellView.clean = true; window.CellView.open(ref);
  }
  open = ref;
}
window.GStage = {
  /** Shows one step of a scene. When a newer picture was asked for meanwhile, the older one is dropped. */
  show(ref, step = 0, treated = false, file = '') {
    const mine = ++turn;
    return busy = busy.catch(() => {}).then(async () => {
      if (mine !== turn) return; if (open !== ref) await load(ref, file);
      if (/^[ck]:/.test(ref)) press($(`${ref[0] === 'c' ? '#popCut' : '#popK'} #cutdots [data-i="${step}"]`));
      else { const dots = document.querySelectorAll('#cvpan .dots i'); press(dots[step]); const tx = $('#cvpan button.tx'); if (tx && !tx.disabled && tx.offsetParent !== undefined && (tx.classList.contains('on') || tx.getAttribute('aria-pressed') === 'true') !== treated) press(tx); }
      dispatchEvent(new Event('resize'));
    });
  },
  /** What the close-up on screen says, for the text under it: {title, rows}. */
  words: () => open && !/^[ck]:/.test(open) && window.CellView?.words?.() || null,
  close: shut,
};
