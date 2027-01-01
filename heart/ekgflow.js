// When does the wave pass each part of the heart? From the beats of the rhythm engine (rhythm.js) this works out, for every beat,
// the passes through the atria, the two entrances of the AV node, the node, the bundle of His, the bundle branches and the
// ventricles. The electrical map (ekgmap.js) and the wiring (ekgwire.js) draw them. No three.js in here.
//
// A pass of a line: {a: time it enters at the end toward the atria, b: time it enters at the other end, d: seconds for the way,
// stop: the share of the way after which it dies out, apd: seconds the line then stays asleep}. A pass of muscle: {t, w: seconds, map: name}.
import {EXTRA} from './rhythm.js?v=1028';

const HV = 0.045, FROM = {1:'ra', 2:'la', 3:'hira', 4:'vein'};   // from the bundle of His to the first muscle of the ventricles: 45 thousandths of a second
/** Where the wave of a beat with a P wave starts: sa = the sinus node, or a spot in the atria. */
export const fromOf = b => b.aspike != null ? 'hira' : FROM[b.pv] || (b.ect && b.pv == null ? 'ra' : 'sa');
/** All passes of one rhythm. x: the entry of the rhythm library, qrs(b): width of a beat in seconds, qt: length of the QT interval */
export function passes(eng, x, qrs, qt) {
  const o = {A:[], V:[], atr:[], bach:[], fast:[], slow:[], node:[], his:[], lbb:[], rbb:[], path:[]}, K = eng.kind, m = eng.mods, f = x.f || {}, put = (k, v) => o[k].push(v);
  const L = eng.beats.filter(b => !b.mute).sort((a, b) => (a.p ?? a.q ?? a.spike ?? 0) - (b.p ?? b.q ?? b.spike ?? 0)), Q = L.filter(b => b.q != null).sort((a, b) => a.q - b.q);
  const down = (q, from) => { put('his', {a:q - HV, d:0.015, apd:qt * 0.8}); if (from !== 'rbbb') put('rbb', {a:q, d:1, apd:qt * 0.85}); if (from !== 'lbbb') put('lbb', {a:q, d:1, apd:qt * 0.85}); };
  const kindV = b => b.biv ? 'biv' : b.pace || b.tcp ? 'rva' : b.wide ? b.tdp ? ['lv', 'rvot', 'rva', 'low'][Math.floor(b.q * 7.3) & 3] : b.u === 'pvc' || x.id === 'pvc' || f.src === 'rvot' || m.rvot ? 'rvot' : b.u === 'wpw' ? 'wpw' : b.u === 'rvp' || m.rvlow ? 'rva' : b.esc || f.esc || K === 'chb' ? 'low' : 'lv' : m.delta || b.pre ? 'wpw' : m.lbbb ? 'lbbb' : m.rbbb || b.rb ? 'rbbb' : 'his';
  let was = null;   // the last beat of the ventricles
  for (const b of L) {
    if (b.shock) { const t = b.spike; put('A', {t, w:0.02, map:'all'}); put('V', {t, w:0.02, map:'allv'}); for (const k of ['atr', 'bach', 'fast', 'slow', 'node', 'his', 'lbb', 'rbb']) put(k, {a:t, d:0.012, apd:0.34}); continue; }   // a shock switches on every cell in the same moment
    const q = b.q, map = q != null ? kindV(b) : '', own = !b.wide || b.pre;   // own: this beat came down the wiring
    if (q != null) { put('V', {t:q, w:b.tdp ? 0.2 : qrs(b), map}); if (own) down(q, map); }
    const loop = b.loop || K === 'svt' && b.p == null && own;
    if (b.p != null || b.aspike != null) { const p = b.p ?? b.aspike + 0.015, src = fromOf(b), near = src === 'sa' ? 0.045 : 0.03; put('A', {t:p, w:0.1, map:src}); if (src === 'sa') { put('atr', {a:p, d:1, apd:0.2}); put('bach', {a:p, d:1, apd:0.2}); }
      const nIn = p + near + 0.03;
      if (b.via === 'slow') {   // an early beat finds the fast entrance asleep and comes down the slow one
        put('fast', {a:p + near, d:0.03, stop:0.16, apd:0.12}); put('slow', {a:p + near + 0.01, d:q - 0.075 - p - near - 0.01, apd:0.24}); put('node', {a:q - 0.075, d:0.03, apd:0.2}); if (b.echo) { put('fast', {b:q - 0.03, d:0.05, apd:0.2}); put('A', {t:q + 0.02, w:0.085, map:'avn'}); } }
      else if (q != null && own) { put('fast', {a:p + near, d:0.03, apd:b.apd || 0.4}); put('slow', {a:p + near + 0.01, b:nIn + 0.005, d:0.2, apd:0.26}); put('node', {a:nIn, d:Math.max(0.02, q - HV - nIn), apd:0.24}); }
      else if (q == null || b.wide) { const low = f.block === 'his' || f.block === 'lbb', clash = Q.some(c => c.wide && c.q > p - 0.25 && c.q < p + 0.2); put('fast', {a:p + near, d:0.03, apd:0.3}); put('slow', {a:p + near + 0.01, b:nIn + 0.005, d:0.2, apd:0.26}); if (low && !clash) { put('node', {a:nIn, d:0.05, apd:0.24}); put('his', {a:nIn + 0.05, d:0.03, stop:0.55, apd:0.25}); } else put('node', {a:nIn, d:0.1, stop:clash ? 0.35 : 0.6, apd:0.24}); } }
    else if (loop) {   // round and round: down the slow entrance, through the node, up the fast one, across the wall of the atrium
      if (x.f?.loop === 'avrt') { const u = q + (b.rp || 0.14) - 0.03; put('path', {b:u - 0.03, d:0.03, apd:0.2}); put('A', {t:u, w:0.1, map:'ap'}); const n = Q.find(c => c.q > q + 0.05), z = n ? n.q : q + 60 / Math.max(eng.hr, 60); put('fast', {a:u + 0.05, d:0.03, apd:0.2}); put('slow', {a:u + 0.06, b:u + 0.085, d:0.16, apd:0.2}); put('node', {a:u + 0.08, d:Math.max(0.02, z - HV - u - 0.08), apd:0.2}); }
      else { const z = was && q - was.q < 0.6 ? was.q + 0.045 : q - 0.3; put('slow', {a:z, d:Math.max(0.05, q - 0.075 - z), apd:0.2}); put('node', {a:q - 0.075, d:0.03, apd:0.18}); put('fast', {b:q - 0.03, d:0.05, apd:0.2}); put('A', {t:q + 0.02, w:0.085, map:'avn'}); if (b.last) put('slow', {a:q + 0.045, d:0.25, stop:0.55, apd:0.2}); } }
    else if (q != null && own && K === 'junc' && eng.mods?.pdis) put('node', {b:q - HV, d:0.05, apd:0.2});   // the atria keep their own rate: nothing goes up
    else if (q != null && own && (K === 'junc' || b.rp)) { put('node', {b:q - HV, d:0.05, apd:0.24}); put('fast', {b:q - 0.005, d:0.04, apd:0.3}); put('slow', {b:q - 0.005, d:0.2, apd:0.26}); put('A', {t:q + 0.05, w:0.085, map:'avn'}); }
    else if (q != null && own && (b.afib || ['af', 'flutter'].includes(K))) { put('fast', {a:q - HV - 0.085, d:0.03, apd:0.12}); put('node', {a:q - HV - 0.055, d:0.055, apd:0.24}); }
    if (q != null) was = b;
  }
  // many more waves reach the AV node than it can pass on. Those that come while it is asleep run into it and die there
  const lost = (t, stop, way) => { if (Q.some(b => b.q > t - 0.03 && b.q < t + 0.17)) return; put(way, {a:t - 0.03, d:0.03, apd:0.1}); put('node', {a:t, d:0.08, stop, apd:0.1}); }, fibs = K === 'af' ? [{a:eng.t - 12, z:eng.t + 2}] : eng.fib || [];
  for (const w of fibs) for (let k = Math.ceil(w.a / 0.17); k * 0.17 < w.z; k++) { const r = Math.sin(k * 12.99) * 0.5 + 0.5; lost(k * 0.17 + 0.07 * r, 0.2 + 0.4 * r, k % 3 ? 'fast' : 'slow'); }
  if (K === 'flutter') { const per = 60 / (EXTRA[eng.rhythm]?.fr || 300), z = eng.flOff || 0; o.A = [{t:z, w:per, map:'flutter', cyc:per}]; for (let k = Math.ceil((eng.t - 12 - z) / per); z + k * per < eng.t + 2; k++) lost(z + k * per, 0.5, 'fast'); }
  for (const w of eng.fib || []) o.A.push({t:w.a, z:w.z, w:0.17, map:'rotor', cyc:0.17, wob:0.9});
  if (K === 'af' || eng.rhythm === 'sss' && (((eng.t % 16) + 16) % 16) < 6.2) o.A = [{t:0, w:0.17, map:'rotor', cyc:0.17, wob:0.9}];
  if (K === 'vf') { o.V = [{t:0, w:0.2, map:'rotorv', cyc:0.2, wob:0.9}]; }
  return o;
}
/** The last two passes of a part that have started at time t. */
export function lastTwo(l, t) { let a = null, b = null; const s = p => p.t ?? Math.min(p.a ?? 1e9, p.b ?? 1e9); for (const p of l) { if (p.cyc) { if (p.z == null || t >= p.t && t < p.z) return [p, null]; continue; } if (s(p) > t) continue; if (!a || s(p) >= s(a)) { b = a; a = p; } else if (!b || s(p) > s(b)) b = p; } return [a, b]; }
