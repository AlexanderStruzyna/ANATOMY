// The cut-open heart of the EKG section: the real model with the electrical map on its muscle (ekgmap.js) and the wiring on its
// inner surface (ekgwire.js), at the moment that the strip shows (ekgflow.js), seen from one of a few fixed places, with names
// beside the heart and thin lines to the places they mean.
import {THREE, S, U, get, project, setCut, applyVis, flyTo, stopFly, flying} from './core.js?v=1041';
import * as EM from './ekgmap.js?v=1184';
import * as EW from './ekgwire.js?v=1041';
import {passes, lastTwo} from './ekgflow.js?v=1184';
import * as SN from './ekgnode.js?v=1184';
import * as FLOW from './flow.js?v=1041';

const V = (x, y, z) => new THREE.Vector3(x, y, z), un = v => v.clone().normalize(), L = k => V(...S.lmk[k]), sn = () => un(U.sn.value), AVN = V(-1.27, -0.69, -0.83);
const plane = (a, b, c, up) => { const n = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize(); return n.dot(up) > 0 ? n.negate() : n; };
const TRI = ['FMA7234'];   // the tricuspid valve: a cut this close to the wall leaves only shreds of it
const AP = () => L('aL').add(V(2.0, -0.3, 0.6));   // where an extra pathway lies, on the left side of the groove between atria and ventricles
// where the camera stands. n + p: the cut (the half on the side of n stays), to: what it looks at, dir: from where, d: how far
const VIEW = {
  front:() => ({to:V(0.5, -0.6, 0.3), dir:V(0.12, 0.14, 1), d:23}),
  // all four chambers: the cut through the tip and both valves, as in the four-chamber view of an echo
  four:() => { const n = plane(L('apex'), L('aL'), L('aR'), V(0.3, 0.9, 0.5)), p = L('apex').add(L('aL')).add(L('aR')).divideScalar(3).addScaledVector(n, 0.6); return {n, p, to:p.clone().add(V(-0.35, 0.35, 0)), dir:n.clone().negate().add(V(0, 0, 0.75)), d:19.5}; },
  // the right heart opened: right atrium, tricuspid valve, right ventricle and the wall between the two sides
  right:() => ({hide:TRI, n:sn(), p:AVN.clone().addScaledVector(sn(), -0.8), to:V(0.55, -0.35, 0), dir:sn().negate(), d:19.5}),
  // the same cut from close by: the AV node with its two entrances
  node:() => ({hide:TRI, n:sn(), p:AVN.clone().addScaledVector(sn(), -0.8), to:V(-1.62, -0.1, -1.05), dir:V(-0.75, 0.2, 0.62), d:9.6}),
  // the outside of the right atrium from close by: the sinus node under the surface, where the large upper vein enters
  sa:() => ({to:V(-4.0, 3.75, 0.45), dir:V(-0.86, 0.2, 0.56), d:8.6}),
  // the left heart opened: left atrium, mitral valve, left ventricle and the left side of the wall between the ventricles
  left:() => ({n:sn().negate(), p:AVN.clone().addScaledVector(sn(), 2.3), to:V(1.9, -1.0, -0.6), dir:V(0.62, 0.16, -0.77), d:20}),
  // both atria from below: the look through the ring of the tricuspid valve, with the ventricles taken away
  ring:() => { const n = L('nR').normalize(); return {n:n.clone().negate(), p:L('aR').addScaledVector(n, -0.6), to:L('aR').add(V(-0.3, 0.9, 0)), dir:n.clone().add(V(-0.25, 0.1, 0)), d:14}; },
  // from behind: the left atrium with its four lung veins
  back:() => ({hide:['FMA3784', 'FMA3768', 'FMA66326'], to:V(-0.7, 0.9, -3.2), dir:V(0.16, 0.24, -1), d:16}),   // without the large artery that runs down behind the heart and the lung arteries
  // from above, with the roof of the atria taken away: the left atrium and its pouch, where clots form
  pouch:() => ({n:V(0.05, -1, -0.12), p:V(0, 2.0, 0), to:V(1.9, 1.2, -1.0), dir:V(0.2, 1, 0.42), d:13.5}),
  // four chambers again, turned so that the cut runs along the extra pathway
  path:() => { const n = plane(L('apex'), AP(), L('aR'), V(0.3, 0.9, 0.5)); return {hide:['FMA66326', 'FMA66643'], n, p:AP().addScaledVector(n, 0.04), to:V(0.85, -1.05, -0.4), dir:n.clone().negate().add(V(0, 0, 0.75)), d:21}; }};   // without the lung vessels, of which this cut leaves only scraps
export const views = Object.keys(VIEW);
/** The view that shows best where a rhythm is made (x: entry of the rhythm library). */
export const viewOf = x => { const f = x?.f || {}; return f.loop === 'flutter' ? 'ring' : f.loop === 'avrt' || f.path ? 'path' : f.loop === 'avnrt' || f.block === 'avn' || f.slow ? 'right' : f.pace && x.id !== 'tcp' || f.block === 'his' || ['sa', 'ra', 'avn', 'wander'].includes(f.src) || f.block === 'sa' ? 'right' : 'four'; };

// ------------------------------------------------------------ names and marks
/** The names and marks that show what makes this rhythm. */
export function namesOf(x) {
  const f = x?.f || {}, l = [], put = (...a) => l.push(a), ect = f.ect ? 'Early beat starts here' : '';
  if (f.src === 'sa' && f.block !== 'sa') put('sa', 'Sinus node', 'spark'); if (f.block === 'sa') put('sa', x.id === 'saexit' ? 'The way out is closed' : 'The sinus node falls silent', 'block');
  if (f.src === 'ra') put(x.id === 'pacnc' ? 'hira' : 'low', ect || 'This spot fires fast', 'spark'); if (f.src === 'avn') put('his', ect || 'The beat starts here', 'spark'); if (f.src === 'rvot') put('rvot', ect || 'The beat starts here', 'spark'); if (f.src === 'lv') put('wall', ect || 'The beat starts here', 'spark');
  if (f.src === 'wander') { put('sa', 'Sinus node', 'spark'); put('low', 'Second spot', 'spark'); put('lefta', 'Third spot', 'spark'); } if (f.src === 'multi') { put('rvot', 'First spot', 'spark'); put('wall', 'Second spot', 'spark'); } if (f.src === 'spin') put('wall', 'The source keeps moving');
  if (f.block && f.block !== 'sa') { const t = {avn:f.loop === 'flutter' ? 'AV node: lets only some waves through' : 'Blocked in the AV node', his:'Blocked below the AV node', lbb:'Left bundle branch blocked', rbb:'Right bundle branch blocked'}[f.block]; put(f.block === 'avn' ? 'node' : f.block, t, f.loop === 'flutter' ? '' : 'block'); }
  if (f.esc) put(f.esc === 'his' ? 'his' : 'rvs', f.esc === 'his' ? 'Backup beat from the junction' : 'Backup beat from the ventricle', 'spark'); if (f.slow) put('node', 'Slow through the AV node'); if (f.path || f.loop === 'avrt') put('ap', 'Extra pathway');
  if (f.pace) { const w = {apace:['wa'], ddd:['wa', 'wv'], biv:['wi', 'wl']}[x.id] || (x.id === 'tcp' ? [] : ['wv']), t = {wa:'Wire in the right atrium', wv:'Wire in the right ventricle', wi:'Wire in the right ventricle', wl:'Wire to the left ventricle'}; for (const k of w) put(k, t[k]); }
  if (f.loop === 'avnrt') { put('fast', 'Fast way'); put('slow', 'Slow way'); } if (f.loop === 'flutter') put('tv', 'One wave circles around this ring'); if (f.loop === 'vt') put('wall', 'The wave circles around a scar'); if (f.chaos) put(f.chaos === 'a' ? 'ra' : 'lv', f.chaos === 'a' ? 'The atria quiver' : 'The ventricles quiver'); return l;
}
const WHERE = {sa:() => V(-3.75, 4.0, 0.1), node:() => EW.at('node'), avn:() => EW.at('node'), fast:() => EW.at('fast'), slow:() => EW.at('slow'), his:() => EW.at('his'), cs:() => EW.at('cs'), ra:() => L('cRA').add(V(0.2, 1.4, 0)), la:() => L('cLA').add(V(0.3, 0.5, 0)), rv:() => L('cRV').add(V(0.4, -1.6, -0.4)), lv:() => L('cLV'),
  exit:() => EW.at('exit'), vagus:() => EW.at('vagus'), symp:() => EW.at('symp'), artery:() => EW.at('artery'), coat:() => EW.at('sa'), hira:() => V(-3.0, 1.8, 0.7), low:() => L('aR').add(V(-0.9, -0.5, 0.1)), lefta:() => L('cLA').add(V(0.8, 0.6, -0.4)), rvot:() => V(0.35, 1.7, 2.5), wall:() => L('cLV').add(V(1.5, 0.5, 0.2)), apex:() => L('apex'), tv:() => L('aR'), mv:() => L('aL'), ap:AP, svc:() => L('SVC'),
  vein:() => V(2.0, 2.75, -3.5), pouch:() => V(3.55, 2.0, -0.35), clot:() => V(3.62, 1.92, 0.55), isth:() => V(-3.1, -2.45, -0.5),
  wa:() => tip('ppmA'), wv:() => tip('ppmV'), wi:() => tip('rv'), wl:() => tip('lv'),
  sept:() => EW.at('his').lerp(L('apex'), 0.45), rvs:() => EW.at('his').lerp(L('apex'), 0.55).addScaledVector(sn(), -0.75), rbb:() => EW.at('his').lerp(L('apex'), 0.3).addScaledVector(sn(), -0.6), lbb:() => EW.at('his').lerp(L('apex'), 0.3).addScaledVector(sn(), 0.65)};
const OV = () => window.__ex?.OV || {}, tip = k => OV().tips?.[k]?.clone();   // the devices of the simulator (extras.js) and the tips of the pacing wires
export const spot = k => WHERE[k]?.() || null;
let hid = []; const hide = l => { for (const i of hid) S.hidden.delete(i); hid = l.filter(i => !S.hidden.has(i)); for (const i of hid) S.hidden.add(i); };   // parts that this view leaves out
// the drawn band of muscle in the right ventricle (more3d.js) has no electrical map: it stays out of the picture
const band = v => get().scene.traverse(o => { if (o.isMesh && /^Moderator band/.test(o.userData?.name || o.name || '')) o.layers.mask = v ? 1 : 0; });
let want = 0, on = false, view = '', tags = [], back = null, x = null, tex = {}, G = null;
function dot(kind) {
  if (tex[kind]) return tex[kind]; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  if (kind === 'x') { g.lineCap = 'round'; for (const [col, w] of [['rgba(20,4,4,.9)', 17], ['#ff4b3e', 10]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(16, 16); g.lineTo(48, 48); g.moveTo(48, 16); g.lineTo(16, 48); g.stroke(); } }
  else { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,225,150,.8)'); r.addColorStop(0.6, 'rgba(255,170,60,.22)'); r.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
  return tex[kind] = new THREE.CanvasTexture(c);
}
// Pacing wires lie in the hollow of the opened heart: the cut must not take them away. The flash at the tip is drawn here as a small spark.
let sparks = {};
function wires() {
  const list = ['ppm', 'icd', 'pacer', 'epi'].map(k => OV()[k]).filter(g => g?.visible); if (!list.length) return;
  for (const g of list) g.traverse(o => { if (o.isMesh && o.material.clippingPlanes?.length) { o.material.clippingPlanes = null; o.material.needsUpdate = true; } });
}
function flashes() {
  for (const [k, f] of Object.entries(OV().flash || {})) { const o = f.material.opacity; f.material.opacity = 0; let m = sparks[k]; if (!m) { if (!o || !G) continue; m = sparks[k] = new THREE.Sprite(new THREE.SpriteMaterial({map:dot('o'), transparent:true, depthTest:false, depthWrite:false, toneMapped:false})); m.renderOrder = 32; m.raycast = () => {}; G.add(m); } m.visible = o > 0; m.position.copy(f.position); m.material.opacity = o; m.scale.setScalar(1.7); }
}
function wipe() { sparks = {}; for (const t of tags) { t.e.remove(); t.line?.remove(); } tags = []; if (G) { G.traverse(o => o.material?.dispose?.()); G.removeFromParent(); G = null; } }
// l: [place or point, name, kind]. kind: '' = a name, 'spark' = a beat starts here, 'block' = the way is closed here
// the names have a layer of their own: the shared tidying of labels (nav.js) would hide the long ones
const layer = () => { let e = document.getElementById('ektags'); const l = document.getElementById('labels'); if (!e && l) { e = document.createElement('div'); e.id = 'ektags'; l.after(e); } return e; };
// a clot as it forms in the pouch of the left atrium: a dark, lumpy ball
function clot(p) {
  const g = new THREE.SphereGeometry(1, 48, 32), a = g.attributes.position, q = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { q.fromBufferAttribute(a, i); const k = 1 + 0.12 * Math.sin(q.x * 4 + q.y * 3) * Math.cos(q.z * 5) + 0.05 * Math.sin(q.x * 11 + q.z * 13) * Math.cos(q.y * 10); q.multiplyScalar(k); a.setXYZ(i, q.x * 0.27, q.y * 0.34, q.z * 0.62); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({color:0x5c0d12, roughness:0.42, emissive:0x1c0203})); m.position.copy(p); m.raycast = () => {}; G.add(m);
}
const NEAR = {sa:() => EW.at('sa'), ra:() => V(-4.75, 1.9, 1.25), svc:() => V(-3.9, 5.75, 0.5)};   // from close by: places on the outside of the right atrium
const CHAMBER = {la:'cLA'};   // its name points to the middle of the chamber on the cut face
function mark(l) {
  const box = layer(), v = VIEW[view](); if (!box || l[0] === 'sa' && !['right', 'front', 'sa'].includes(view)) return; const [k, s, kind] = l, near = view === 'sa';   // the sinus node is cut away in the other views
  let p = Array.isArray(k) ? V(...k) : near && NEAR[k] ? NEAR[k]() : spot(k); if (!p) return;
  if (CHAMBER[k] && v.n) { const n = un(v.n); p = L(CHAMBER[k]); p.addScaledVector(n, -p.clone().sub(v.p).dot(n)); }
  if (k === 'clot') clot(p);
  const sign = (q, size) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({map:dot(kind === 'block' ? 'x' : 'o'), transparent:true, depthTest:false, depthWrite:false, toneMapped:false})); m.position.copy(q); m.scale.setScalar(size); m.renderOrder = 31; m.raycast = () => {}; G.add(m); return m; };
  if (near && k === 'exit' && kind === 'block') shut = EW.lines().filter(l => l.k === 'exit' && !l.d).map(l => sign(V(...l.p.slice(9, 12).map(c => c / 100)), 0.4));   // on every way out, but only while a wave is stopped there
  else if (kind && !(near && ['sa', 'vagus', 'symp'].includes(k) && kind === 'spark')) sign(p, kind === 'block' ? near ? 0.6 : 0.95 : 1.1);
  if (!s) return; const e = document.createElement('div'), line = document.createElement('i'); e.className = 'ektag ' + (kind === 'block' ? 'bad' : kind || ''); e.textContent = box.clientWidth < 520 ? s.split(':')[0] : s;   // "Fast way: short, from above" is only "Fast way" on a phone
  line.className = 'eklead'; box.append(line, e); tags.push({p, e, line, w:0});
}
// the names stand in two columns, left and right of the heart, at the height of their place, and never on each other
function layout() {
  const box = layer(), fly = flying(); if (box) box.classList.toggle('ekfly', fly); if (fly) { for (const t of tags) t.side = ''; return; }   // while the camera moves there are no names
  const cv = get().renderer.domElement, W = cv.clientWidth, H = cv.clientHeight, side = {l:[], r:[]}, top = 44, low = H - 40;
  for (const t of tags) { const s = project(t.p); t.s = s; if (!t.w || t.W !== W) { t.w = t.e.offsetWidth; t.h = t.e.offsetHeight; t.W = W; } t.side ||= s.x < W * 0.5 ? 'l' : 'r'; side[t.side].push(t); }
  if (!box) return; for (const [k, l] of Object.entries(side)) { l.sort((a, b) => a.s.y - b.s.y); let y = top; for (const t of l) { t.y = Math.max(y, Math.min(low, t.s.y) - t.h / 2); y = t.y + t.h + 5; } let z = low + 14; for (const t of [...l].reverse()) { if (t.y + t.h > z) t.y = Math.max(4, z - t.h); z = t.y - 5; }
    for (const t of l) { const gap = Math.min(70, W * 0.1), edge = W < 520 ? 6 : 34, a = k === 'l' ? Math.max(6, Math.min(t.s.x - gap - t.w, W * 0.24 - t.w * 0.5)) : Math.min(W - t.w - edge, Math.max(t.s.x + gap, W * 0.76 - t.w * 0.5)), x0 = k === 'l' ? a + t.w : a, y0 = t.y + t.h / 2, dx = t.s.x - x0, dy = t.s.y - y0, gone = t.s.behind; t.e.style.display = t.line.style.display = gone ? 'none' : ''; t.e.style.left = a + 'px'; t.e.style.top = t.y + 'px'; t.line.style.left = x0 + 'px'; t.line.style.top = y0 + 'px'; t.line.style.width = Math.hypot(dx, dy) + 'px'; t.line.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`; } }
}

/** Opens the cut heart. o: {view, labels: [[place, name, kind]…], path: true for the extra pathway, now: without a flight} */
export async function open(entry, o) {
  const my = ++want, [a, b] = await Promise.all([EM.ready(), EW.load()]); if (!a || !b) return false; if (my !== want) return true; const sim = window.__sim;   // a later call, or close, has taken over
  if (!on) { on = true; document.body.classList.add('ekcut'); back = {node:S.layer.node, flow:FLOW.isOn()}; if (back.flow) FLOW.setOn(false); S.layer.node = false; if (S.see) sim.toggleSee(false); sim.setCond(false); EM.show(true); }
  x = entry; pk = ''; const k = VIEW[o.view] ? o.view : 'four', v = VIEW[k](), portrait = get().camera.aspect < 1.05; hide(v.hide || []); if (v.n) { const n = un(v.n); setCut(true, n, -n.dot(v.p), 'EKG'); } else setCut(false);
  const same = view === k; view = k; EW.build(o.path ? wayOf() : null); EW.ghost(k !== 'sa'); document.body.classList.toggle('eksa', k === 'sa'); SN.drop(); nerve = {}; shut = []; if (k === 'sa' || k === 'front') SN.build(EW.lines(), new Set((o.labels || []).map(l => l[0]))); for (const [p, , kind] of o.labels || []) { nerve[p] = kind === 'spark' ? 1 : kind === 'block' ? -1 : 0; } wipe(); G = new THREE.Group(); get().scene.add(G); for (const l of o.labels || []) mark(l);
  if (!same || o.now) { stopFly(); flyTo(v.to, v.dir, v.d * (portrait ? 1.16 : 1), o.now); } return true;
}
// from the wall of the left atrium over the groove into the wall of the left ventricle
const wayOf = () => { const p = AP(), up = un(L('aL').sub(L('apex'))), o = p.clone().sub(L('cLV')), out = un(o.addScaledVector(up, -o.dot(up))), at = (a, b) => p.clone().addScaledVector(up, a).addScaledVector(out, b); return [at(0.95, 0.02), at(0.45, 0.2), at(0, 0.26), at(-0.45, 0.32), at(-0.95, 0.5)]; };
export function close() { want++; if (!on) return; on = false; document.body.classList.remove('ekcut'); EM.show(false); band(true); EW.drop(); SN.drop(); S.layer.node = back.node; wipe(); view = ''; hide([]); setCut(false); applyVis(); if (back.flow) FLOW.setOn(true); }
export const isOn = () => on;
/** Puts the camera back to its place, for example after the picture got a new size. */
export function aim(now) { if (!on) return; const v = VIEW[view](); stopFly(); flyTo(v.to, v.dir, v.d * (get().camera.aspect < 1.05 ? 1.16 : 1), now); }

let P = null, C = null, pk = '', n1 = 0, nerve = {}, shut = [];
/** One frame: the heart at time t of the beat list. qrs(b): width of a beat, qt: length of the QT interval, both in seconds. */
export function frame(eng, t, qrs, qt) {
  if (!on || !x) return; const key = eng.rhythm + eng.gen + '|' + eng.beats.length + '|' + (eng.beats[eng.beats.length - 1]?.q ?? 0); if (key !== pk || !P) { P = passes(eng, x, qrs, qt); C = SN.clock(eng, x); pk = key; }
  const inner = qt * 0.78 + 0.07, grad = Math.min(0.14, qt * 0.35), A = lastTwo(P.A, t), Q = lastTwo(P.V, t);
  EM.frame(t, {a:A, v:Q}, A[0]?.cyc ? A[0].cyc * 0.62 : Math.min(0.2, 0.5 * 60 / Math.max(eng.hr, 40)), Q[0]?.cyc ? Q[0].cyc * 0.68 : inner, Q[0]?.cyc ? 0 : grad);
  for (const k of EW.SEG) { const [a, b] = lastTwo(P[k], t); EW.time(k, t, a, b); }
  SN.frame(C, t, nerve); if (shut.length) { const c = SN.charge(C, t); for (const m of shut) m.visible = !c.out && c.age < 0.8; }
  U.uPaceA.value.w = U.uPaceV.value.w = 99;   // the older wave of light of this section stays dark
  if (n1++ % 90 === 0) { band(false); if (FLOW.isOn()) { FLOW.setOn(false); back.flow = true; } }   // the band may be loaded later than this section, and a case may switch the blood cells on: they would cover the wave
  wires(); flashes(); layout();
}
