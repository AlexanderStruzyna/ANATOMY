// Whole-patient simulator: the body scans on real films and slices (realbuild.js). The findings are the ones this patient
// has at this step, in today's amounts. Anything a real slice cannot show returns null and tests.js uses the 3D body.
const RS = () => window.RealScan;
export const bodyReady = () => !!(RS() && RS().ready && RS().trunk && window.SCANMARK);
const live = (s, ...ids) => s.probs.find(p => !p.gone && ids.includes(p.id));
const side = p => (p && p.side) || 'L', ml = v => 'about ' + (v >= 1000 ? (v / 1000).toFixed(1) + ' liters' : Math.max(50, Math.round(v / 50) * 50) + ' mL');
const word = s => s === 'R' ? 'right' : 'left', bleeding = p => p && (p.rate || 0) > 0 && !p.ctrl;
// a canvas with the slice, R and L, and numbered arrows. list: [[anchor, text]]
function sheet(h, draw, list, dir = 1, tag = 'added') {
  const cv = document.createElement('canvas'), W = 640, SM = window.SCANMARK; cv.width = W; cv.height = h; const c = cv.getContext('2d'), f = h / 360; c.fillStyle = '#000'; c.fillRect(0, 0, W, h); c.save(); c.scale(1, f);
  const A = draw(c); c.restore(); if (!A) return null; cv.marks = [];
  const L = list.filter(m => A[m[0]]), k = window.innerWidth < 600 ? 1.4 : 1, R = 15 * k, tip = L.map(m => [A[m[0]][0], A[m[0]][1] * f]), at = tip.map(([x, y]) => [x + (x < W / 2 ? -60 : 60), y - 24]), put = SM.place(tip, at, L.map(() => false), W, h, R);
  tip.forEach((t, i) => SM.arrow(c, put[i][0], put[i][1], t[0], t[1], {lw: 2.4 * k, head: 12 * k}));
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${18 * k}px system-ui,sans-serif`; put.forEach(([x, y], i) => { c.fillStyle = '#ffd34d'; c.strokeStyle = '#10151a'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#10151a'; c.fillText(String(i + 1), x, y + 1); cv.marks.push(L[i][1]); });
  if (dir) { SM.letter(c, 'R', 18, 22, 20); SM.letter(c, 'L', W - 18, 22, 20); } cv.added = L.length > 0 && tag === 'added'; return cv;
}
const dev = (sc, d) => sc.fx.filter(x => x.k === 'dev' && x.d === d);
const seedOf = s => 'w' + (s.kg || 80);

export function film(id, s, sc) {
  if (!bodyReady()) return null; const L = [], seed = seedOf(s);
  if (id === 'pxr') { const p = live(s, 'pelvis'); if (live(s, 'preg')) return null; const gap = p && p.sev > 1 ? 4.5 * (1 - .75 * (p.bind || 0)) : 0;
    if (p) p.sev > 1 ? L.push(['gap', `Pubic bones pulled apart, ${gap.toFixed(1)} cm`], ['si', 'Sacroiliac joint widened'], ['hema', 'Blood in the pelvis pushes the bowel gas away']) : L.push(['rami', 'Broken pubic bone, upper part'], ['rami2', 'Broken pubic bone, lower part']);
    return sheet(560, c => RS().pxr(c, {seed, gap, rami: p && p.sev === 1, blood: p ? p.lost : 0}), L); }
  if (id !== 'cxr' || dev(sc, 'trach').length) return null;
  const o = {seed, cons: [], eff: [], tube: []}, px = live(s, 'tptx', 'ptx'), fl = live(s, 'flail'), rb = live(s, 'ribfx'), pc = live(s, 'pcont'), pn = live(s, 'pna'), ar = live(s, 'ards'), he = live(s, 'htx');
  if (px && px.size > .06) { const ten = (px.ten || 0) > .3; o.ptx = {s: side(px), pct: Math.min(90, px.size * 100), tension: ten}; L.push(['edge', 'Edge of the collapsed lung'], ['ptx', 'Black air with no lung markings']); if (ten) L.push(['trachea', 'Windpipe and heart pushed to the other side']); }
  for (const q of ['R', 'L']) { const v = s.col['pl' + q] || 0; if (v > 80) { o.eff.push({s: q, ml: v, flat: 1}); L.push(['eff' + q, `Blood behind the lung makes this side white: ${ml(v)}`]); } }
  if (fl) { o.ribs = side(fl); L.push(['ribs', 'Ribs 4 to 8 broken in two places']); } else if (rb) { o.ribs = side(rb); L.push(['ribs', 'Broken ribs']); }
  if (fl || pc) { const p = fl || pc; o.cons.push({s: side(p), z: 'm', a: .5 + 3 * (p.cont || .1)}); L.push(['cons', 'Bruised lung']); }
  if (pn) { o.cons.push({s: side(pn), z: 'l', a: 1.2}); if (pn.sev > 2) o.cons.push({s: side(pn), z: 'm', a: .7}); L.push(['cons', 'White lung full of pus, with air-filled airways in it']); }
  if (rb && rb.atel > .08) { o.cons.push({s: side(rb), z: 'l', a: .6}); L.push(['cons', 'Collapsed lung base']); }
  if (ar) { o.ards = 1; L.push(['ards', 'Both lungs white, patchy']); }
  const wet = live(s, 'adhf', 'cshock', 'uremia') || live(s, 'cardiorenal'), big = live(s, 'hfref', 'adhf', 'cshock', 'cardiorenal', 'icdstorm', 'crtfail');
  if (wet) { o.edema = wet.id === 'adhf' ? .8 : .45; L.push(['edemaL', 'Fluid in the lungs, worst near the center']); if (o.edema > .3) L.push(['kerleyR', 'Short lines at the edge: swollen walls between lobules']); }
  if (big) { o.cardio = .75; L.push(['heartL', 'Large heart']); } if (live(s, 'copd') && !o.ptx) { o.hyper = 1; L.push(['domeR', 'Flat diaphragm, overfilled lungs']); }
  if (live(s, 'aorta')) { o.wide = 1; o.shift = -8; L.push(['knob', 'Wide upper chest shadow, blurred aortic knob']); }
  if (live(s, 'icdstorm', 'crtfail')) { o.pacer = 1; L.push(['pacer', 'Implanted device'], ['lead', 'Lead tip']); }
  if (dev(sc, 'ett').length) { o.ett = 'ok'; L.push(['ett', 'Breathing tube above the split of the windpipe']); }
  if (dev(sc, 'cvc').some(x => x.site !== 'fem') || dev(sc, 'hd').length) { o.cvc = true; L.push(['cvc', 'Line tip in the great vein']); }
  for (const x of dev(sc, 'ctube')) { o.tube.push(x.side); L.push(['tube' + x.side, 'Chest tube']); }
  // several patches: each one gets its own arrow
  const K = L.filter(m => m[0] === 'cons'), n = o.cons.map((q, i) => i);
  return sheet(470, c => { const A = RS().cxr(c, o); if (!A) return null; if (A.cons) { const by = {}; o.cons.forEach((q, i) => (by[q.s] = by[q.s] || []).push(i)); const ord = [...(by.R || []), ...(by.L || [])]; ord.forEach((i, j) => A['c' + i] = A.cons[j]); K.forEach((m, i) => m[0] = 'c' + (n[i] === 1 && pn && pn.sev > 2 && !fl && !pc ? 2 : i)); } if (Array.isArray(A.ribs)) A.ribs = A.ribs[0]; return A; }, L);
}
export function limb(m, s, sc) { // m: a mark on a broken thigh or shin
  if (!bodyReady()) return null; const x = sc.fx.find(f => f.k === 'fx' && f.own === m.own && /^(fem|tib)/.test(f.bone)); if (!x) return null; const part = x.bone.slice(0, 3), L = [['brk', part === 'fem' ? 'Broken thigh bone, the ends have slipped past each other' : 'Broken shin bone']];
  if (part === 'tib') L.push(['fib', 'Broken fibula']); if (x.open) L.push(['air', 'Air in the wound']); const cv = sheet(560, c => RS().limb(c, {seed: seedOf(s), part, side: x.bone.slice(3), short: x.short, open: x.open}), L, 0); if (cv) cv.side = x.bone.slice(3); return cv; }

// the slices of a CT of the trunk: [[canvas, caption, tag]]
export function trunk(s, sc, id) {
  if (!bodyReady()) return null; const out = [], seed = seedOf(s), col = s.col || {}, T = (h, o, L) => sheet(360, c => RS().trunk(c, {seed, ...o}), L);
  const px = live(s, 'tptx', 'ptx'), fl = live(s, 'flail', 'pcont'), rb = live(s, 'flail', 'ribfx'), pn = live(s, 'pna'), ar = live(s, 'ards'), tp = live(s, 'tamp'), ao = live(s, 'aorta'), pe = live(s, 'pe'), wet = live(s, 'adhf', 'cshock');
  const air = px && px.size > .06, bl = {R: col.plR || 0, L: col.plL || 0}, blood = bl.R > 80 || bl.L > 80, tubes = dev(sc, 'ctube').map(x => x.side);
  const base = {level: 'chest', ptx: air ? {[side(px)]: px.size} : null, cont: fl ? {[side(fl)]: fl.cont || .1} : null, pna: pn ? {[side(pn)]: pn.sev || 2} : null, ards: ar ? 1 : 0, edema: wet ? .8 : 0, blood: bl, ribs: rb ? [side(rb)] : null, tube: tubes, tamp: tp ? tp.ml : 0, aorta: ao ? 1.2 : 0, pe: pe ? 1 : 0};
  const common = []; if (blood) for (const q of ['R', 'L']) if (bl[q] > 80) common.push(['blood' + q, `Blood pooled behind the ${word(q)} lung, ${ml(bl[q])}`]); for (const q of tubes) common.push(['tube' + q, 'Chest tube']);
  if (air || fl || pn || ar || wet) { const L = []; if (air) L.push(['air' + side(px), 'Air outside the lung'], ['lung' + side(px), 'Collapsed lung']); if (fl) L.push(['cont' + side(fl), 'Bruised lung']); if (pn) L.push(['pna' + side(pn), 'Lung full of pus, airways still open in it']); if (ar) L.push(['ardsR', 'Flooded lung, heaviest at the back'], ['ardsL', 'Same on the other side']); if (wet) L.push(['edemaR', 'Fluid in the lung tissue']); if (rb) L.push(['rib' + side(rb), 'Broken rib']); out.push([T(360, {...base, lung: 1}, [...L, ...common]), 'Slice through the chest, set to show the lungs.']); }
  if (tp || ao || pe || (blood && !out.length) || (rb && !out.length)) { const L = []; if (tp) L.push(['tamp', `Blood in the heart sac, ${ml(tp.ml)}`]); if (ao) L.push(['aorta', 'Tear in the aorta held by its outer layer'], ['mhem', 'Blood around the aorta']); if (pe) L.push(['pe', 'Clot lying across the split of the lung artery'], ['peR', 'Clot in the right lung artery']); if (rb) L.push(['rib' + side(rb), 'Broken rib']); out.push([T(360, base, [...L, ...common]), 'Slice through the chest, set to show the vessels and blood.']); }
  if (id === 'cta') return out.filter(q => q[0]);
  const sp = live(s, 'spleen'), lv = live(s, 'liver'), ci = live(s, 'cirr'), pa = live(s, 'panc'), kl = live(s, 'kidlac'), bo = live(s, 'bowel'), pv = live(s, 'pelvis'), free = col.perit || 0;
  if (live(s, 'preg')) return out.filter(q => q[0]);   // no real slice with a pregnancy: the 3D body shows the belly
  if (sp || lv || ci || free > 200) { const L = [], b = bleeding(sp) ? 'spleen' : bleeding(lv) ? 'liver' : null; if (sp) L.push(['spleen', `Torn spleen, ${['grade II', 'grade III to IV', 'grade V'][(sp.sev || 2) - 1]}`]); if (lv) L.push(['liver', `Torn liver, ${['grade II', 'grade III to IV', 'grade V'][(lv.sev || 2) - 1]}`]); if (b) L.push(['leak', 'Contrast leaking out: bleeding right now']); if (ci) L.push(['cirr', 'Small, knobbly liver']); if (ci || free > 120) L.push(['free', ci ? 'Fluid around the liver (ascites)' : `Free blood, ${ml(free)} in the belly`]);
    out.push([T(360, {level: 'upper', spleen: sp && (sp.sev || 2), liver: lv && (lv.sev || 2), cirr: ci, asc: ci ? 1 : 0, free, bleed: b}, L), 'Slice through the upper belly.']); }
  if (pa) out.push([sheet(360, c => RS().ctax(c, {seed, contrast: 1, panc: {sw: 1, strand: 1, nec: pa.sev > 2 ? .4 : 0}}), [['panc', 'Swollen pancreas'], ['strand', 'Inflamed fat around it'], ['nec', 'Part with no blood supply']]), 'Slice through the upper belly.']);
  if (kl || bo) { const L = []; if (kl) L.push(['kid', 'Torn kidney'], ['hema', `Blood around the kidney, ${ml(kl.lost || 100)}`]); if (kl && bleeding(kl)) L.push(['leak', 'Contrast leaking out: bleeding right now']); if (bo) L.push(['air', 'Air outside the bowel'], ['bowel', 'Cloudy fat and fluid beside the hole']); const f2 = Math.max(free, bo ? 300 + 900 * (bo.sep || 0) : 0); if (f2 > 120) L.push(['free', bo && free < 200 ? 'Leaked bowel fluid' : 'Free fluid in the belly']);
    out.push([T(360, {level: 'mid', kid: kl && {s: side(kl), sev: kl.sev || 2, ml: kl.lost || 100}, bowel: bo ? (bo.sep || 0) : null, free: f2, fluid: bo && free < 200 ? 'pus' : 'blood', bleed: bleeding(kl) ? 'kidlac' : null}, L), 'Slice through the kidneys.']); }
  if (pv) { const L = [['fx', 'Break in the pelvic ring'], ['hema', `Blood along the side wall, ${ml(pv.lost || 100)}`]]; if (bleeding(pv)) L.push(['leak', 'Contrast leaking out: bleeding right now']); if (free > 120) L.push(['free', 'Free blood between the bowel loops']); out.push([T(360, {level: 'pelvis', fx: pv.sev || 2, ml: pv.lost || 0, free, bleed: bleeding(pv) ? 'pelvis' : null}, L), 'Slice through the pelvis.']); }
  if (!out.length && !s.probs.some(p => !p.gone && ['ur', 'abruption'].includes(p.id))) out.push([T(360, {level: 'chest'}, []), 'Slice through the chest. No injury seen.'], [T(360, {level: 'upper'}, []), 'Slice through the upper belly. No injury seen.']);
  return out.filter(q => q[0]);
}
