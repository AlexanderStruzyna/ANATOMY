// The color key that stands on the 3D view while a case is open (stage3d.js). It lists only what is on the screen right now:
// muscle power grades, sick nerves, signal lines, blood, pus, tumor, metal, and the feeling map on the skin.
const hex = n => '#' + n.toString(16).padStart(6, '0');
const css = c => `rgb(${c.map(x => Math.round(x * 255)).join(',')})`;
const GRADE = ['no contraction', 'flicker only', 'moves with gravity removed', 'lifts against gravity', 'weak against resistance'];
const MUSW = {d8261e:'Inflamed muscle', c8b4a4:'Wasted or weak muscle', '6a7aa8':'Muscle that cannot fire'};
const LINE = {'39d2ff':'Motor signal, going down', ffc53a:'Vibration and position, going up', ff6fae:'Pain and temperature, going up'};
const THING = {'7d0c14':'Blood', e8d68a:'Pus', b58a92:'Tumor', c48f86:'Meningioma', e0c478:'Schwannoma', f0c850:'Fat', c4ced8:'Metal: implants and instruments', d9c9b4:'Disc material', '7cc4f0':'Spinal fluid', c42a26:'Artery', '4a62b4':'Vein', '6fd8ff':'Drug', cfc4b4:'Scar', e2503c:'Swollen, sick stretch of nerve', e0402c:'Torn or inflamed tissue'};
// what a painted nerve color says. The builders use a handful of colors; this reads them by hue so that a new shade still gets the right word.
export function nerveWord(c, fire) {
  const [r, g, b] = c, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  if (mx - mn < 0.12) return ['dead', 'Nerve cut off or dying'];
  if (b > r) return ['quiet', 'Nerve that gets no orders from above'];
  if (mx < 0.75 && b > g) return ['back', 'Nerve ends dying back'];
  if (b > g + 0.1) return ['demy', 'Myelin lost: the signal is blocked'];
  if (g >= 0.45) return fire ? ['fire', 'Overactive nerve'] : ['press', 'Squeezed, stretched or irritated nerve'];
  return ['hurt', 'Injured stretch of nerve'];
}
// o: {MRC, D, tint (muscles carry their grade colors), max}
export function keyItems(ST, S, o) {
  const out = [], add = (c, t, s) => { if (!out.some(x => x.t === t)) out.push({c, t, s: s || 'sq'}); };
  const mus = (ST.shown || []).some(p => p.mesh.visible) || [...(ST.mus || [])].some(p => p.mesh.visible);
  if (mus && !S.stageMap) {
    if (ST.musCol) { const h = ST.musCol().toString(16).padStart(6, '0'); if (o.D > 0.2) add('#' + h, MUSW[h] || 'Sick muscle'); }
    else if (o.tint && o.D > 0.2) { const seen = new Set(); for (const w of ST.weak) if (w.p.mesh.visible) seen.add(Math.max(0, Math.min(4, Math.floor(w.g)))); for (const g of [...seen].sort()) add(hex(o.MRC[g]), o.short ? `Power ${g}/5` : `Power ${g}/5: ${GRADE[g]}`); }
    if (out.length) add('#8e3b32', 'Normal muscle');
  }
  let hero = 0; const sick = new Map();
  for (const ob of S.nerveList) { if (!ob.hero || !ob.mesh.visible) continue; hero++; if (ob.state && o.D > 0.15) for (const s of ob.state) { const [k, t] = nerveWord(s.col, ST.fire); if (!sick.has(k)) sick.set(k, [s.col, t]); } }
  for (const [c, t] of sick.values()) add(css(c), o.short ? t.split(':')[0] : t, 'tb');
  if (hero) add('#ffc233', sick.size ? 'Healthy nerve' : 'Nerve in this case', 'tb');
  const lines = new Set(), things = new Set();
  if (!o.far) ST.g.traverse(q => { const m = q.material; if (!m || !q.visible || q.isSprite) return; for (let p = q.parent; p && p !== ST.g; p = p.parent) if (!p.visible) return;
    if (m.uniforms?.uC) lines.add(m.uniforms.uC.value.getHexString()); else if (m.color && !(m.transparent && m.opacity < 0.08) && q.scale.x > 0.02) things.add(m.color.getHexString()); });
  for (const h in LINE) if (lines.has(h)) add('#' + h, LINE[h], 'dot');
  if ([...lines].some(h => LINE[h]) && o.D > 0.15) add('#666b85', o.short ? 'Signal stopped' : 'Gray line: the signal has stopped', 'dot');
  for (const h in THING) if (things.has(h)) add('#' + h, THING[h]);
  if (o.cut) { add('#e8c77a', 'Cut face: fat under the skin'); add('#9c3f38', 'Cut face: muscle'); add('#e9dcc0', 'Cut face: bone and marrow'); }
  if (ST.map) { add('#e51a14', 'Skin: feeling absent'); add('#ff9e1a', 'Skin: feeling reduced'); }
  if (!out.length) {   // nothing sick is colored in this view: name what is there
    const on = l => S.parts.some(p => p.layer === l && p.mesh?.visible); if (mus || on('muscle')) add('#8e3b32', 'Muscle'); if (on('bone')) add('#ddd3c1', 'Bone'); if (S.nerveList.some(b => b.mesh.visible)) add('#e3b24a', 'Nerve', 'tb'); if (on('skin') && !out.length) add('#d9a58c', 'Skin'); }
  if (o.space && out.length) out.splice((o.max || 9) - 1), add('#5b616d', o.short ? 'Organs not drawn here' : 'Cut face: organs this model does not draw');
  return out.slice(0, o.max || 9);
}
