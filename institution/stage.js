// The picture frame of the lessons for everything that is not a whole simulator: any animated close-up ("heart/hf-neuro") and any insertion
// cutaway ("c:chest", "k:foley") of any simulator, one step at a time. The words are in scenes.js, so only the picture is shown here.
//   GStage.show(ref, step, treated, file)   file: the simulator file the close-up is in (`f` in scenes.js)
// The versions of cutlib.js and cutlib2.js must be the ones whole/cutaway.js asks for (tools/institution/build.mjs --check), because its list of
// scenes for each simulator is extended here: this page may open them all.
import { CUT } from '../whole/cutlib.js?v=384';
import { CUT2, MAP2 } from '../whole/cutlib2.js?v=384';
MAP2.institution = Object.fromEntries(Object.keys({ ...CUT, ...CUT2 }).map(k => [k, k]));
const V = '?v=546', got = {}, $ = s => document.querySelector(s);
const script = (src, attrs = {}) => got[src] ||= new Promise((ok, no) => { const s = Object.assign(document.createElement('script'), { src, onload: ok, onerror: () => { delete got[src]; s.remove(); no(Error('did not load: ' + src)); } }); for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v); document.head.append(s); });
const press = (el, n = 1) => { for (let i = 0; el && i < n; i++) el.click(); };
function kidneyBox(id) {
  let p = document.getElementById(id);
  if (!p) { p = Object.assign(document.createElement('div'), { id, className: 'pop', innerHTML: '<div class="eh"><span class="et"></span></div><div class="eb"></div>' }); document.body.append(p); }
  p.classList.add('on'); return p.querySelector('.eb');
}
let turn = 0, open = '', busy = Promise.resolve();
const shut = () => { window.CellView?.close(); for (const id of ['popCut', 'popK']) document.getElementById(id)?.classList.remove('on'); open = ''; };
async function load(ref, file) {
  const [, kind, key] = /^([ck]):(.+)$/.exec(ref) || [];
  if (kind === 'c') { await script('../whole/cutaway.js?v=546', { type: 'module', 'data-sim': 'institution', 'data-three': '../surgery/' }); shut(); await window.__cut.open(key); }
  else if (kind === 'k') { const K = await import('../renal/cutaway.js?v=646'); shut(); K.openCut(key, kidneyBox); }
  else {
    const sim = ref.split('/')[0];
    window.CellScenes ||= []; await script(`../${file || sim + '/cellscn.js'}${V}`);
    for (const s of window.CellScenes) if (!s.gs) { s.gs = 1; s.sim = ''; s.id = sim + '/' + s.id; delete s.zin; delete s.zout; }
    await script('../cellview.js' + V); shut(); window.CellView.open(ref);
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
  close: shut,
};
