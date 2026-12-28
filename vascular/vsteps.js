// ▶ Step by step: a guided walkthrough of any vascular case (2026-12-20).
// Every case is turned into steps: the patient, where the problem is, what is going wrong, what it does downstream,
// the bedside exam, the tests, each treatment step, and the outcome. Each step has its own animation (a living
// cutaway of the vessel wall with flowing red cells, the monitor, a route map, a capillary bed, a pulse map with
// Doppler traces, CT / duplex / angiogram / ABI views, and the treatment being done), and the 3D model follows:
// it flies to the lesion, grows the lesion during "what is going wrong", shows pulses and the local anatomy at the
// bedside step, and shrinks the lesion as a fixing treatment works. Closing restores the case exactly as it was.
// Needs window.__sim = {C, UI} (ui.js). Panel is movable and resizable; on phones it docks as a bottom sheet.
(() => {
'use strict';
const W = 600, H = 340, TAU = Math.PI * 2;
let TX = {};
import('./tx.js?v=627').then(m => { TX = m.TX || {}; }).catch(() => {});
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const short = n => String(n || '').replace(/^(Right|Left) /, '').replace(/ \(.*\)/, '').replace(/^./, c => c.toUpperCase());

// ---------------- treatment categories ----------------
const CAT = {pta:'endo', pci:'endo', venstent:'endo', tips:'endo', evar:'graft', tevar:'graft', tpa:'lysis', cdt:'lysis', embolect:'retrieve', mt:'retrieve', aspirate:'retrieve',
  heparin:'anticoag', lmwh:'anticoag', argatroban:'anticoag', antiplt:'anticoag', cilostazol:'anticoag', bypass:'bypass', cea:'cea', surgA:'repair', repair:'repair', lap:'repair', amput:'repair',
  coil:'coil', emboliz:'coil', thrombin:'coil', ablate:'coil', pressure:'press', tourniquet:'press', band:'press', compr:'press', binder:'press', reboa:'press', ivcf:'filter',
  vasodil:'relax', ccb:'relax', nimod:'relax', iloprost:'relax', phentol:'relax', rewarm:'relax', warm7:'relax', stopInf:'relax', weanPress:'relax', stopTrig:'relax', fasciotomy:'fasc',
  ctA:'ct', ctHead:'ct', mra:'ct', duplex:'duplex', doppler:'duplex', abi:'abi', comp:'duplex'};
const APPLIES = {endo:['sten', 'occl', 'compress', 'clotV', 'dissect', 'spasm'], graft:['aneur', 'dissect', 'bleed'], lysis:['occl', 'clotV'], retrieve:['occl', 'clotV'], bypass:['sten', 'occl', 'compress', 'aneur'], cea:['sten', 'occl'], repair:['bleed', 'aneur', 'dissect', 'compress', 'sten', 'occl'], coil:['aneur', 'bleed', 'clotV'], press:['bleed'], relax:['spasm', 'compress'], fasc:['occl', 'clotV', 'sten', 'compress', 'spasm', 'bleed', 'aneur', 'dissect', 'none']};
const FIXES = new Set(['endo', 'graft', 'lysis', 'retrieve', 'bypass', 'cea', 'repair', 'coil', 'press', 'relax', 'fasc']);
const CAT_TXT = {
  endo:'A wire crosses the lesion, a balloon opens it and a metal stent holds it open.',
  graft:'A fabric-covered stent graft is unfolded inside the vessel: blood runs through the graft and the diseased wall outside it is sealed off.',
  lysis:'A clot-dissolving drug (a plasminogen activator) turns plasminogen into plasmin, which cuts the fibrin mesh holding the clot together.',
  retrieve:'A catheter reaches the clot and pulls or sucks it out, opening the vessel in one go.',
  anticoag:'Anticoagulants and antiplatelets stop the clot growing and new clot forming. They do not dissolve it: the body\'s own plasmin does that slowly over weeks.',
  bypass:'A vein or synthetic graft is sewn in above and below the blocked segment so blood goes around it.',
  cea:'The artery is opened and the plaque is peeled out with the inner layer, then the artery is closed, often with a patch.',
  repair:'The damaged segment is repaired directly: the hole is sewn, or the segment is replaced with a graft.',
  coil:'Coils, plugs, glue or thrombin fill the vessel or sac so it clots off and stops bleeding or filling.',
  press:'Pressure from outside (or a balloon inside) stops the bleeding until it can be fixed.',
  filter:'A filter in the inferior vena cava catches large clots before they reach the lungs.',
  relax:'Removing the trigger and relaxing the smooth muscle lets the artery open up again.',
  fasc:'Long cuts through the tight fascia let the swollen muscles expand, so pressure falls and blood flows back in.',
  support:'Supporting the circulation buys time and protects the organs.',
};

// ---------------- mechanism and downstream text ----------------
const MECH = {
  sten:'Plaque builds up under the inner lining (intima): LDL cholesterol enters the wall, macrophages swallow it and become foam cells, and smooth muscle cells lay a fibrous cap over a soft lipid core. Flow at rest falls only once the diameter is narrowed by about 70% (a critical stenosis). Blood speeds up through the narrowing and tumbles just after it, which you hear as a bruit.',
  occl:'The artery is blocked completely. A sudden block (an embolus from the heart or a clot on a ruptured plaque) has no collateral vessels ready, so the tissue beyond becomes ischemic within minutes to hours. A slow block on top of old narrowing has had time to grow collaterals around it, so symptoms are milder.',
  clotV:'A venous clot starts in the slow eddy behind a valve cusp. Virchow\'s triad drives it: stasis, injury to the vein wall, and blood that clots too easily. Fibrin traps red cells into a red clot that grows along the vein toward the heart; its loose tail can break off as an embolus.',
  aneur:'The wall loses elastin and collagen (inflammation, enzymes called matrix metalloproteinases, smoking, genetics) and balloons out. By Laplace\'s law wall tension equals pressure times radius, so the bigger it gets the faster it grows. Slow, swirling blood lays down layered (laminated) clot on the inside of the sac.',
  dissect:'A tear in the intima lets blood force its way into the middle layer (media) and split it, making a second channel, the false lumen. The torn inner layer (the flap) separates the true and false lumens. Each heartbeat drives the split further; the false lumen can squeeze the true lumen, cover branch openings or rupture outward.',
  spasm:'The smooth muscle in the media contracts hard and the vessel narrows although the wall is otherwise normal. Triggers include cold, vasopressors, cocaine, ergots, blood breakdown products after a brain bleed, and emotion in Raynaud\'s. Spasm reverses if relieved in time.',
  varix:'The vein wall has weakened and stretched, so the cusps of its valves no longer meet. Blood falls back down with gravity between muscle squeezes, the pressure below stays high, and the vein becomes wide and twisted. This is not an arterial aneurysm: the danger is skin damage, ulcers, bleeding from the skin and surface clots, not rupture inside the body.',
  none:'The vessel itself is normal.',
  bleed:'The wall is breached (trauma, a needle, erosion or rupture) and blood escapes with each heartbeat. Arterial bleeding pulses and is bright red; venous bleeding wells up steadily and is darker. A hematoma forms, and in a closed space it presses on everything around it.',
  compress:'The vessel itself is normal, but something outside squeezes it: a ligament, muscle, bone, another artery, a tumor or a swollen compartment. The narrowing may appear only in certain positions or with exercise.',
  rev:'A tight narrowing at the start of a vessel drops the pressure beyond it, so blood is stolen backward from a neighboring circulation, for example down the vertebral artery from the brain to the arm in subclavian steal.',
};
const DOWN = {
  isch:'Beyond the block, pressure and flow fall. Cells switch to anaerobic metabolism: lactate builds up, cells swell and, if flow is not restored, nerve and muscle start to die (nerve first, within about 4 to 6 hours of complete ischemia). Pulses beyond are weak or absent and the Doppler signal turns dampened and monophasic.',
  cong:'Blood cannot get out, so pressure in the veins and capillaries rises. Starling forces push fluid out into the tissue: swelling, aching, warmth and dilated surface veins. Arterial pulses stay normal unless the swelling becomes extreme (phlegmasia, compartment syndrome).',
  aneur:'Most aneurysms are silent until they leak, rupture, throw clot downstream or press on their neighbors. Flow beyond is normal, so pulses are normal or even prominent. The danger rises steeply with size.',
  dissect:'The false lumen can bulge across branch openings (dynamic obstruction) or run into a branch (static obstruction), starving whatever that branch supplies. Pulses and blood pressure can differ between the arms or legs.',
  bleed:'Losing circulating volume drops venous return and stroke volume. The body fights back: the heart speeds up, arterioles clamp down (cold, pale, mottled skin) and the kidneys hold salt and water. Blood pressure falls late, after about 30% of the blood volume is lost.',
  rev:'With exercise the arm\'s muscles dilate and steal even more blood backward from the brain\'s circulation: dizziness, blurred vision or drop attacks while using the arm, with a weak pulse and lower pressure on that side.',
};

// ---------------- build steps from a case ----------------
function mainLesion(c) { const L = (c.les || []).filter(l => SIM && S.vk[l.v]); return L.find(l => l.t !== 'rev' && l.t !== 'bleed') || L[0] || null; }
function lesType(l) {
  if (!l) return 'none'; const ob = S.vk[l.v], ven = ob && ob.kind !== 'a';
  if (l.t === 'clot') return ven ? 'clotV' : 'occl';
  if (l.t === 'clotA') return 'occl';
  if (l.t === 'comp') return 'compress';
  return l.t;
}
// a widened surface vein of the leg is a varicose vein, not an aneurysm
const leg = l => !!l && l.t === 'aneur' && /^(gsv|ssv|perfv)/.test(l.v);
function downKind(c, l) {
  const t = lesType(l); const ven = l && S.vk[l.v] && S.vk[l.v].kind !== 'a';
  if ((c.les || []).some(x => x.t === 'bleed') && (t === 'bleed' || (c.v && c.v.sbp < 100))) return 'bleed';
  if ((c.les || []).some(x => x.t === 'rev')) return 'rev';
  if (leg(l)) return 'cong'; if (t === 'aneur') return 'aneur'; if (t === 'dissect') return 'dissect'; if (t === 'rev') return 'rev';
  if (t === 'clotV' || ven) return 'cong'; if (t === 'bleed') return 'bleed';
  return 'isch';
}
function build(c) {
  const l = mainLesion(c), ty = lesType(l), ob = l ? S.vk[l.v] : null, kind = ob ? (ob.kind === 'a' ? 'a' : 'v') : 'a';
  const st = [];
  const vit = c.v || {};
  st.push({k:'pt', t:'The patient', txt:c.story, anim:'monitor', vit, cam:'focus'});
  for (const x of c.xsteps || []) st.push({k:'own', t:x.t, txt:x.txt, list:x.list, anim:'own', draw:x.draw, cam:'focus'});   // a built case's own drawings (buildkit.js)
  if (l) {
    const others = (c.les || []).filter(x => x !== l && S.vk[x.v]).map(x => `${leg(x) ? 'widened vein' : {sten:'narrowing', occl:'block', clot:'clot', aneur:'aneurysm', dissect:'dissection', spasm:'spasm', bleed:'bleeding', compress:'compression', comp:'compression', rev:'reversed flow'}[x.t] || x.t} in the ${short(S.vk[x.v].name).toLowerCase()}`);
    st.push({k:'where', t:'Where the problem is', txt:`The main problem is in the ${esc(ob.name.toLowerCase())}.` + (others.length > 4 ? ` The same happens in ${others.length} other vessels.` : others.length ? ` Also: ${esc(others.join('; '))}.` : '') + ' The route shows how blood gets there' + (kind === 'a' ? ' from the heart.' : ' and back to the heart.'), anim:'route', l, cam:'lesion'});
    st.push({k:'mech', t:'What is going wrong', txt:c.mech || window.VMECH?.[c.id]?.m || (leg(l) ? MECH.varix : MECH[ty]) || MECH.occl, scene:c.scene, list:(c.find || []).slice(0, 1), anim:'vessel', type:ty, kind, l, grow:true, cam:'lesion'});
    const dk = downKind(c, l);
    st.push({k:'down', t:'What it does downstream', txt:c.down || window.VMECH?.[c.id]?.d || DOWN[dk], scene:c.scene, list:(c.find || []).slice(1, 3), anim:'down', dk, l, cam:'pulse'});
  }
  st.push({k:'exam', t:'At the bedside', list:(c.find || []).slice(l ? 3 : 0).concat(c.find && c.find.length <= 3 ? c.find.slice(-1) : []), txt:'Pulses on both sides, with the Doppler trace of the most affected one next to the normal side.', anim:'pulses', cam:'pulse', diff:/(different|unequal|lower|higher)[^.;]*(BP|pressure)|(BP|pressure)[^.;]*(differ|unequal|lower in|higher in)/i.test((c.find || []).join('; '))});
  { const q = {k:'tests', t:'Tests', l, list:c.dx || [], anim:'test', mod:pickModality((c.dx || []).join(' '), ob, ty), type:ty, kind, cam:'lesion'};
    // The drawn CT slice is a slice of the trunk. Use it only for a vessel in the trunk; a head, neck or limb case, and a case whose
    // tests are bedside or blood tests, gets the list of tests instead of a picture that does not fit it.
    const nm = l ? S.vk[l.v]?.name || '' : '';
    if (q.mod === 'ct' && !CTBY[c.id] && (ty === 'none' || !/aort|iliac|mesenter|renal|celiac|hepatic|splen|portal|cava|ovarian|gastr|epigastric|lumbar|pulmonary|bronchial|colic|uterine|pudendal|gluteal|obturator|sacral|azygos|intercostal/i.test(nm) || NOSCAN.test(c.id))) q.mod = 'list';
    if (q.mod === 'duplex' && (ty === 'none' || /^(varices|tension)$/.test(c.id))) q.mod = 'list';
    const am = (c.dx || []).join(' ').match(/(?:ABI|ankle.brachial)[^.;:]*?(under |below |about )?(\d\.\d+)/i); if (am) q.abi = +am[2] - (/under|below/.test(am[1] || '') ? 0.1 : 0); if (c.id === 'cli') q.abi = 1.45;
    st.push(q); }
  // the catheter angiogram as its own step, when one fits this case (../angio.js)
  if (st[st.length - 1].mod !== 'dsa') { const q = {k:'tests', l, anim:'test', mod:'dsa', type:ty, kind, cam:'lesion'}, m = realAngio(q, c); if (m) st.push({...q, t:m.title, list:[], txt:esc(m.say) + (m.open ? ' The second run shows the vessel after treatment.' : '')}); }
  const groups = c.tx && c.tx.steps ? c.tx.steps : null;
  let tn = 0; const tot = groups ? groups.length : 0;
  if (groups) for (const g of groups) {
    tn++; const keys = g.filter(k => TX[k] || CAT[k]);
    let cat = keys.map(k => CAT[k] || 'support').sort((a, b) => (FIXES.has(b) ? 1 : 0) - (FIXES.has(a) ? 1 : 0))[0] || 'support';
    const fit = window.VTXFIT?.[c.id] || {}, nOf = k => fit[k]?.[0] || TX[k]?.n || k, wOf = k => fit[k]?.[1] || TX[k]?.why || '';   // txfit.js: this patient's own words
    const names = keys.map(nOf);
    // draw the treatment on the lesion it actually treats (a thrombectomy acts on the clot, not on the web behind it)
    let tl = l, tty = ty, tkind = kind;
    if (FIXES.has(cat) && !(APPLIES[cat] || []).includes(ty)) { const alt = (c.les || []).find(x => S.vk[x.v] && (APPLIES[cat] || []).includes(lesType(x))); if (alt) { tl = alt; tty = lesType(alt); tkind = S.vk[alt.v].kind === 'a' ? 'a' : 'v'; } else cat = 'support'; }
    st.push({k:'tx', t:`Treat ${tn} of ${tot}: ${names.join(' + ')}`, list:keys.map(k => `${nOf(k)}: ${wOf(k)}`), txt:c.scene || (cat === 'support' && keys.some(k => TX[k]?.why)) ? '' : CAT_TXT[cat] || '', anim:'tx', cat, type:tty, kind:tkind, l:tl, fx:FIXES.has(cat), scene:c.scene, keys, cam:'lesion', vit, vit2:{...vit, ...(c.g2 || {})}, frac:[(tn - 1) / tot, tn / tot]});
  }
  else st.push({k:'tx', t:'Management', list:c.mgmt || [], txt:'', anim:'tx', cat:guessCat((c.mgmt || []).join(' ')), type:ty, kind, l, fx:true, cam:'lesion', vit, vit2:{...vit, ...(c.g2 || {})}, frac:[0, 1]});
  st.push({k:'out', t:'Outcome and pearl', txt:c.pearl ? '<b>Pearl:</b> ' + esc(c.pearl) : '', list:groups ? (c.mgmt || []).slice(0, 3) : [], anim:'monitor', vit:{...vit, ...(c.g2 || {})}, cam:'focus', healed:true});
  return st;
}
function guessCat(s) {
  for (const [re, c] of [[/stent graft|evar|tevar/i, 'graft'], [/angioplast|stent/i, 'endo'], [/thrombolys|alteplase|tenecteplase|catheter-directed/i, 'lysis'], [/thrombectomy|embolectomy|aspirat/i, 'retrieve'], [/bypass/i, 'bypass'], [/endarterectomy/i, 'cea'], [/emboli[sz]/i, 'coil'], [/fasciotomy/i, 'fasc'], [/repair|surgery|ligat/i, 'repair'], [/heparin|anticoag|apixaban|rivaroxaban|aspirin|antiplatelet/i, 'anticoag'], [/vasodilat|calcium channel|nimodipine|prostacyclin|iloprost|warm/i, 'relax'], [/pressure|tourniquet|compress/i, 'press']]) if (re.test(s)) return c;
  return 'support';
}
function pickModality(s, ob, ty) {
  const cands = [[/\bCT\b|CT angio|CTA|computed tomog/i, 'ct'], [/duplex|ultrasound|doppler|compression/i, 'duplex'], [/angiogra|DSA|catheter angio/i, 'dsa'], [/ankle.brachial|\bABI\b|toe pressure/i, 'abi'], [/\bMR[IA]?\b|magnetic/i, 'ct']];
  let best = null, bi = 1e9; for (const [re, m] of cands) { const i = s.search(re); if (i >= 0 && i < bi) { bi = i; best = m; } }
  if (best) return best;
  return 'list';
}

// ---------------- drawing kit ----------------
let ctx = null, LAB = true;
function rbc(x, y, r, ang, col = '#c8242c', a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.42, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.45, r * 0.18, 0, 0, TAU); ctx.fill(); ctx.restore();
}
function plt(x, y, r, act, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = act ? '#e9d38a' : '#d9c7a0'; ctx.beginPath();
  if (act) { for (let i = 0; i < 10; i++) { const an = i / 10 * TAU, rr = i % 2 ? r * 0.55 : r * 1.25; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } ctx.closePath(); }
  else ctx.ellipse(x, y, r, r * 0.6, 0.4, 0, TAU);
  ctx.fill(); ctx.restore();
}
// Words always fit the picture: a line wider than the room (o.mw, or the picture) takes two or three lines, then gets a little
// smaller; words near an edge move in instead of being cut off by it.
function text(x, y, s, o = {}) { s = String(s); if (!s) return; ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.fillStyle = o.col || '#e8eef5'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const room = Math.min(o.mw || W - 12, W - 12); let fs = o.fs || 21, L, w;
  for (;; fs--) { ctx.font = `${o.w || 700} ${fs}px system-ui,-apple-system,sans-serif`; L = ['']; for (const q of s.split(' ')) { const l = L[L.length - 1], t = l ? l + ' ' + q : q; if (l && ctx.measureText(t).width > room) L.push(q); else L[L.length - 1] = t; }
    w = Math.max(...L.map(l => ctx.measureText(l).width)); if (fs <= 11 || (w <= room && L.length <= (o.ml || 3))) break; }
  const lh = fs * 1.2, pad = o.bg ? 6 : 0, h = (L.length - 1) * lh + fs + (o.bg ? 8 : 0); if (o.up) y -= h / 2; if (o.dn) y += h / 2; let x0 = o.al === 'left' ? x : o.al === 'right' ? x - w : x - w / 2; x0 = clamp(x0, 3 + pad, Math.max(3 + pad, W - 3 - pad - w)); y = clamp(y, h / 2 + 1, H - h / 2 - 1);
  if (o.bg) { ctx.fillStyle = o.bg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0 - 6, y - h / 2, w + 12, h, 6) : ctx.rect(x0 - 6, y - h / 2, w + 12, h); ctx.fill(); ctx.fillStyle = o.col || '#e8eef5'; }
  L.forEach((l, i) => { const lw = ctx.measureText(l).width; ctx.fillText(l, x0 + (o.al === 'left' ? 0 : o.al === 'right' ? w - lw : (w - lw) / 2), y + (i - (L.length - 1) / 2) * lh); }); ctx.restore(); }
function label(x, y, s, tx, ty, o = {}) {   // text at (x,y) with a leader to (tx,ty)
  if (!LAB) return; ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.strokeStyle = o.lc || 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.fillStyle = o.lc || '#fff'; ctx.beginPath(); ctx.arc(tx, ty, 3, 0, TAU); ctx.fill(); ctx.restore();
  text(x, y, s, {fs:o.fs || 19, bg:'rgba(6,12,18,.82)', col:o.col || '#f2f6fa', a:o.a, al:o.al});
}
function glow(x, y, r, col, a = 0.5) { ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function arrow(x1, y1, x2, y2, col = '#fff', w = 3, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const an = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(an - 0.45) * 11, y2 - Math.sin(an - 0.45) * 11); ctx.lineTo(x2 - Math.cos(an + 0.45) * 11, y2 - Math.sin(an + 0.45) * 11); ctx.fill(); ctx.restore(); }
function bg(c1 = '#1a0f14', c2 = '#07060a') { const g = ctx.createRadialGradient(W / 2, H * 0.45, 20, W / 2, H / 2, 420); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function title(s) { text(10, 18, s, {al:'left', fs:17, w:700, col:'#9fd8ea', bg:'rgba(6,12,18,.7)'}); }
// heartbeat phase helpers
let HR = 76;
const beat = t => (t * HR / 60) % 1;
const artV = (ph, mono) => mono ? 0.35 + 0.65 * Math.exp(-(((ph - 0.2) / 0.16) ** 2)) : 0.18 + 1.25 * Math.exp(-(((ph - 0.13) / 0.07) ** 2)) - 0.35 * Math.exp(-(((ph - 0.3) / 0.05) ** 2)) + 0.12 * Math.exp(-(((ph - 0.42) / 0.06) ** 2));

// ---------------- the vessel cutaway (longitudinal) ----------------
// lumen top/bottom profiles depend on the lesion type, its stage g (0..1) and the treatment fx (0..1)
const VY = 178, R0 = 64, LX = 300;
function profile(o) {
  const N = 61, top = new Float32Array(N), bot = new Float32Array(N), xs = new Float32Array(N);
  const g = o.g, fx = o.fx || 0, ty = o.type, open = o.open ?? 0;
  for (let i = 0; i < N; i++) {
    const x = -10 + i * 10.4; xs[i] = x; const b = w => Math.exp(-(((x - LX) / w) ** 2));
    let t = VY - R0, bt = VY + R0;
    if (ty === 'sten' || ty === 'occl') { const p = R0 * (ty === 'occl' ? 1.1 : 1.45) * 0.72 * g * b(95) * (1 - open * 0.85); t += p; }
    if (ty === 'aneur') { const a = R0 * 1.45 * g * b(120) * (1 - open * 0.0); t = Math.max(28, t - a); bt = Math.min(H - 26, bt + a * 0.9); }
    if (ty === 'spasm') { const a = R0 * 0.58 * g * b(170) * (1 - open); t += a; bt -= a; }
    if (ty === 'compress') { const a = R0 * 0.78 * g * b(90) * (1 - open); t += a; }
    if (ty === 'dissect') { const a = R0 * 0.55 * g * clamp((x - 240) / 40) * clamp((240 + 330 * g - x) / 40 + 0.5) * (1 - open * 0.9); t += a; }
    top[i] = t; bot[i] = bt;
  }
  return {N, xs, top, bot};
}
const at = (P, arr, x) => { const f = clamp((x + 10) / 10.4, 0, P.N - 1.001), i = Math.floor(f), u = f - i; return arr[i] * (1 - u) + arr[i + 1] * u; };
function wallBand(P, arr, sgn, d0, d1, col, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < P.N; i++) ctx.lineTo(P.xs[i], arr[i] - sgn * d0); for (let i = P.N - 1; i >= 0; i--) ctx.lineTo(P.xs[i], arr[i] - sgn * d1); ctx.closePath(); ctx.fill(); ctx.restore();
}
const PART = {x:[], l:[], s:[], n:0};
function initParts(n) { PART.n = n; PART.x = []; PART.l = []; PART.s = []; for (let i = 0; i < n; i++) { PART.x.push(-10 + hash(i * 3.1) * 620); PART.l.push(hash(i * 7.7) * 2 - 1); PART.s.push(hash(i * 1.3)); } }
initParts(90);
let lastT = 0;
function drawVessel(o, t, dt) {
  // o: {type, kind:'a'|'v', g, fx, cat, open, mono, labels:true}
  const P = profile(o), ven = o.kind === 'v', g = o.g, ty = o.type; const L0 = o.labels; o = {...o, labels:o.labels && o.mode !== 'tx'};
  bg(ven ? '#11101c' : '#1b0e12', '#060507');
  // connective tissue with fat lobules
  ctx.save(); for (let i = 0; i < 26; i++) { const x = hash(i) * W, y = hash(i + 9) < 0.5 ? hash(i + 3) * 70 + 4 : H - hash(i + 5) * 66 - 4; ctx.fillStyle = 'rgba(233,194,90,.10)'; ctx.beginPath(); ctx.ellipse(x, y, 22 + hash(i + 2) * 18, 14 + hash(i + 4) * 10, hash(i) * 3, 0, TAU); ctx.fill(); } ctx.restore();
  // wall: adventitia, media, intima (veins: thin media); the wall thins over an aneurysm
  const thin = x => ty === 'aneur' ? 1 - 0.55 * g * Math.exp(-(((x - LX) / 120) ** 2)) : 1;
  const mt = ven ? 9 : 20, at_ = ven ? 11 : 13;
  for (const [arr, sg] of [[P.top, 1], [P.bot, -1]]) {
    const pts = P.xs.map((x, i) => thin(x));
    ctx.save(); ctx.fillStyle = ven ? '#8c7a9a' : '#c48a7c'; ctx.beginPath();
    for (let i = 0; i < P.N; i++) ctx.lineTo(P.xs[i], arr[i] - sg * (3 + mt + at_) * pts[i]); for (let i = P.N - 1; i >= 0; i--) ctx.lineTo(P.xs[i], arr[i] - sg * (3 + mt) * pts[i]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = ven ? '#6a5d98' : (ty === 'spasm' ? '#c23848' : '#a83a46'); ctx.beginPath();
    for (let i = 0; i < P.N; i++) ctx.lineTo(P.xs[i], arr[i] - sg * (3 + mt * (ty === 'spasm' ? 1 + 0.8 * g * Math.exp(-(((P.xs[i] - LX) / 170) ** 2)) : 1)) * pts[i]); for (let i = P.N - 1; i >= 0; i--) ctx.lineTo(P.xs[i], arr[i] - sg * 3); ctx.closePath(); ctx.fill();
    // smooth muscle nuclei in the media
    ctx.fillStyle = 'rgba(40,10,30,.45)'; for (let i = 0; i < 34; i++) { const x = (i * 17.3 + (sg > 0 ? 5 : 11)) % 610, k = clamp((x + 10) / 10.4, 0, P.N - 1.001) | 0; const sq = ty === 'spasm' ? 1 - 0.5 * g * Math.exp(-(((x - LX) / 170) ** 2)) : 1; ctx.beginPath(); ctx.ellipse(x, arr[k] - sg * (3 + mt * 0.5) * pts[k], 6 * sq, 2.2 / sq, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#f3c8c8'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < P.N; i++) ctx.lineTo(P.xs[i], arr[i]); ctx.stroke(); ctx.restore();
  }
  // lumen
  ctx.save(); ctx.fillStyle = ven ? '#26101e' : '#3a0c14'; ctx.beginPath(); for (let i = 0; i < P.N; i++) ctx.lineTo(P.xs[i], P.top[i] + 1.5); for (let i = P.N - 1; i >= 0; i--) ctx.lineTo(P.xs[i], P.bot[i] - 1.5); ctx.closePath(); ctx.fill(); ctx.restore();
  // venous valves
  if (ven) for (const vx of [140, 470]) { ctx.save(); ctx.fillStyle = 'rgba(176,186,230,.85)'; for (const s of [-1, 1]) { const yw = s < 0 ? at(P, P.top, vx) : at(P, P.bot, vx); ctx.beginPath(); ctx.moveTo(vx - 14, yw); ctx.quadraticCurveTo(vx + 26, yw - s * (-30), vx + 50, VY + s * 8); ctx.quadraticCurveTo(vx + 14, yw - s * (-16), vx - 2, yw); ctx.fill(); } ctx.restore(); }
  // ---- lesion drawing (under the cells) ----
  let block = null;   // x range where cells cannot pass
  if (ty === 'sten' || ty === 'occl') {
    // plaque: fibrous cap over a yellow lipid core with cholesterol clefts, under the intima
    const pg = g * (1 - (o.open || 0) * 0.85); ctx.save(); ctx.fillStyle = '#e6cf86'; ctx.beginPath();
    for (let i = 0; i < P.N; i++) ctx.lineTo(P.xs[i], VY - R0); for (let i = P.N - 1; i >= 0; i--) ctx.lineTo(P.xs[i], P.top[i]); ctx.closePath(); ctx.fill();
    if (pg > 0.2) { ctx.fillStyle = '#f0e2a6'; ctx.beginPath(); ctx.ellipse(LX - 6, VY - R0 + 30 * pg, 58 * pg, 14 * pg, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; for (let k = 0; k < 6; k++) { const x = LX - 40 * pg + k * 14 * pg; ctx.beginPath(); ctx.moveTo(x, VY - R0 + 24 * pg); ctx.lineTo(x + 8, VY - R0 + 34 * pg); ctx.stroke(); } }
    ctx.restore();
    if (o.labels && pg > 0.4) { label(LX - 150, 44, 'Plaque: lipid core', LX - 10, VY - R0 + 28 * pg); label(LX + 150, 44, 'Fibrous cap', LX + 40, at(P, P.top, LX + 40) - 2); }
    if (ty === 'occl') {   // thrombus on the plaque closes the remaining lumen
      const th = clamp((g - 0.35) / 0.65) * (1 - (o.clear || 0));
      if (th > 0) { ctx.save(); ctx.fillStyle = '#5c0a18'; ctx.beginPath(); const x0 = LX - 70, x1 = LX - 70 + 160 * th; ctx.moveTo(x0, at(P, P.top, x0)); for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, at(P, P.top, x)); for (let x = x1; x >= x0; x -= 8) ctx.lineTo(x, lerp(at(P, P.top, x), at(P, P.bot, x), th)); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(240,232,216,.55)'; ctx.lineWidth = 1.2; for (let k = 0; k < 12; k++) { const x = x0 + hash(k) * (x1 - x0); ctx.beginPath(); ctx.moveTo(x, at(P, P.top, x) + 6); ctx.lineTo(x + 18 * (hash(k + 4) - 0.5), lerp(at(P, P.top, x), at(P, P.bot, x), th) - 6); ctx.stroke(); }
        ctx.restore(); if (th > 0.9) block = [x0, x1]; if (o.labels && th > 0.5) label(LX + 120, H - 26, 'Thrombus (clot)', LX + 20, lerp(at(P, P.top, LX + 20), at(P, P.bot, LX + 20), 0.6)); }
    }
  }
  if (ty === 'clotV') {
    const len = 30 + 330 * g * (1 - (o.clear || 0)), x0 = 150, th = 0.72 * Math.min(1, g * 1.4) * (1 - (o.clear || 0));
    if (len > 32 && th > 0.02) { ctx.save(); ctx.fillStyle = '#5a0a1a'; ctx.beginPath(); ctx.moveTo(x0, at(P, P.bot, x0)); for (let x = x0; x <= x0 + len; x += 8) ctx.lineTo(x, at(P, P.bot, x) - (at(P, P.bot, x) - at(P, P.top, x)) * th * Math.min(1, (x0 + len - x) / 60 + 0.25)); for (let x = x0 + len; x >= x0; x -= 8) ctx.lineTo(x, at(P, P.bot, x)); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(240,232,216,.5)'; ctx.lineWidth = 1.2; for (let k = 0; k < 14; k++) { const x = x0 + hash(k) * len; ctx.beginPath(); ctx.moveTo(x, at(P, P.bot, x) - 4); ctx.lineTo(x + 14, at(P, P.bot, x) - 40 * th); ctx.stroke(); } ctx.restore();
      if (o.labels) label(330, 30, 'Red (fibrin) clot', x0 + len * 0.5, at(P, P.bot, x0 + len * 0.5) - 20 * th); }
    if (o.embolus) { const u = ((t * 0.18) % 1), ex = x0 + len + u * (620 - x0 - len); ctx.save(); ctx.fillStyle = '#6a0c1e'; ctx.beginPath(); ctx.ellipse(ex, VY + 8 * Math.sin(t * 2), 34, 15, 0.1 * Math.sin(t), 0, TAU); ctx.fill(); ctx.restore(); if (o.labels) label(ex > 420 ? ex - 90 : ex + 80, H - 24, 'Embolus to the lungs', ex, VY + 12); }
  }
  if (ty === 'aneur' && g > 0.4) {
    // laminated mural thrombus lining the sac
    ctx.save(); for (let k = 0; k < 3; k++) { ctx.strokeStyle = ['#7a3a3a', '#8e4a40', '#6a2a30'][k]; ctx.lineWidth = 7 * g; ctx.beginPath(); for (let x = LX - 120; x <= LX + 120; x += 6) ctx.lineTo(x, at(P, P.top, x) + 5 + k * 6 * g); ctx.stroke(); ctx.beginPath(); for (let x = LX - 110; x <= LX + 110; x += 6) ctx.lineTo(x, at(P, P.bot, x) - 5 - k * 6 * g); ctx.stroke(); } ctx.restore();
    if (o.labels) label(LX + 170, 36, 'Thin, stretched wall', LX + 70, at(P, P.top, LX + 70) - 10); label(LX - 160, H - 22, 'Laminated clot', LX - 70, at(P, P.bot, LX - 70) - 12);
  }
  if (ty === 'dissect') {
    // false lumen inside the media of the top wall, from the entry tear
    const e = 240, len = 330 * g; const fh = x => Math.max(0, at(P, P.top, x) - (VY - R0) - 4);
    if (len > 6) { ctx.save(); ctx.fillStyle = '#4a0c1c'; ctx.beginPath(); for (let x = e; x <= e + len + 20; x += 6) ctx.lineTo(x, VY - R0 - 6); for (let x = e + len + 20; x >= e; x -= 6) ctx.lineTo(x, at(P, P.top, x) - 3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#f3c8c8'; ctx.lineWidth = 3.5; ctx.beginPath(); for (let x = e + 8; x <= e + len + 20; x += 6) ctx.lineTo(x, at(P, P.top, x) - 1); ctx.stroke(); ctx.restore();
      // swirling cells in the false lumen
      for (let k = 0; k < 14; k++) { const u = (hash(k) + t * 0.12) % 1, x = e + 10 + u * len, h2 = fh(x); if (h2 < 10) continue; const y = VY - R0 - 4 + h2 * (0.3 + 0.4 * hash(k + 5)) + Math.sin(t * 3 + k) * h2 * 0.15; rbc(x, y, 7, 0.4 + Math.sin(t + k), '#8a1a2c', 0.9); }
      if (o.labels) { label(e - 80, 34, 'Entry tear', e + 4, at(P, P.top, e) - 3); label(e + len * 0.6 + 40, 26, 'False lumen', e + len * 0.6, (VY - R0 + at(P, P.top, e + len * 0.6)) / 2); label(e + 150, H - 26, 'True lumen (squeezed)', e + 150, VY + 20); }
    }
  }
  if (ty === 'compress') {
    const a = g * (1 - (o.open || 0)); ctx.save(); ctx.fillStyle = '#9a5a4a'; ctx.beginPath(); ctx.ellipse(LX, VY - R0 - 70 + 52 * a, 110, 62, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(LX - 90 + k * 28, VY - R0 - 120 + 52 * a); ctx.lineTo(LX - 80 + k * 28, VY - R0 - 30 + 52 * a); ctx.stroke(); } ctx.restore();
    if (o.labels) label(LX + 190, 30, o.compName || 'Structure pressing on it', LX + 70, VY - R0 - 40 + 52 * a);
  }
  if (ty === 'spasm' && o.labels && g > 0.3) label(LX + 170, 30, 'Smooth muscle contracted', LX + 60, at(P, P.top, LX + 60) - 14);
  let hole = 0;
  if (ty === 'bleed') {
    hole = g * (1 - (o.open || 0)); const hx = LX;
    // haematoma outside the wall
    ctx.save(); ctx.fillStyle = 'rgba(110,12,28,.85)'; ctx.beginPath(); ctx.ellipse(hx + 10, VY - R0 - 54, 40 + 130 * g, 18 + 36 * g, 0, 0, TAU); ctx.fill(); ctx.restore();
    if (hole > 0.05) { ctx.save(); ctx.fillStyle = ven ? '#26101e' : '#3a0c14'; ctx.fillRect(hx - 14 * hole, VY - R0 - 40, 28 * hole, 42); ctx.restore(); }
    if (o.labels) { label(hx + 200, H - 26, ven ? 'Dark blood welling out' : 'Bright blood spurting with each beat', hx + 8, VY - R0 - 8); label(hx - 190, 30, 'Hematoma', hx - 40, VY - R0 - 54); }
  }
  // ---- treatment overlays ----
  drawTx({...o, labels:L0}, P, t);
  // ---- red cells and platelets ----
  const ph = beat(t), rev = ty === 'rev';
  const pv = ven ? 0.75 + 0.25 * Math.sin(t * 1.3) : artV(ph, o.mono);
  for (let i = 0; i < PART.n; i++) {
    let x = PART.x[i]; const ln = PART.l[i];
    const tp = at(P, P.top, x), bt = at(P, P.bot, x), hgt = Math.max(1, bt - tp);
    const cont = clamp((2 * R0) / hgt, 0.35, 3.4) ** 2 / (1 + (clamp((2 * R0) / hgt, 0.35, 3.4) ** 2 - 1) * 0.35);   // continuity, softened for display
    let v = (ven ? 70 : 120) * pv * (1.25 - 0.8 * ln * ln) * Math.min(cont, 4) * (o.flow ?? 1);
    if (rev) v = -Math.abs(v) * 0.7;
    let nx = x + v * dt;
    if (block && nx > block[0] - 8 && x < block[0]) nx = Math.min(nx, block[0] - 8 - hash(i) * 30);   // cells pile up against the block
    if (block && x >= block[0] - 1 && x < block[1]) nx = block[1] + 2;
    if (hgt < 10 && !block) nx = x + Math.min(v * dt, 0.5);
    if (nx > 620) nx = -10 - hash(i + t) * 20; if (nx < -20) nx = 610;
    if (block && x > block[1] && hash(i * 5.1) < 0.75) { if (nx > 610) { nx = -10; } }
    PART.x[i] = nx; x = nx;
    const tp2 = at(P, P.top, x), bt2 = at(P, P.bot, x);
    let y = (tp2 + bt2) / 2 + ln * (bt2 - tp2) / 2 * 0.82;
    // post-stenotic turbulence
    if ((ty === 'sten' || ty === 'compress') && g > 0.5 && x > LX + 50 && x < LX + 260) y += Math.sin(t * 9 + i * 1.7) * 18 * (g - 0.4) * (1 - (o.open || 0));
    // aneurysm: cells near the wall swirl slowly in the sac
    if (ty === 'aneur' && Math.abs(x - LX) < 120 && Math.abs(ln) > 0.55) { const s = Math.sign(ln); y += s * Math.sin(t * 1.5 + i) * 16 * g; }
    if (block && x > block[1] && hash(i * 5.1) < 0.75) continue;   // few cells beyond a complete block
    // bleeding: cells leave through the hole in systole
    if (hole > 0.05 && Math.abs(x - LX) < 20 && ln < -0.4 && (ven || ph < 0.3)) { const u = ((t * 1.6 + hash(i)) % 1); rbc(LX + (hash(i + 2) - 0.5) * 40 * u, VY - R0 - u * 70, 8, 1.4, ven ? '#6a1a3a' : '#d8202c', 1 - u * 0.6); continue; }
    if (y < tp2 + 4 || y > bt2 - 4) continue;
    if (i % 11 === 0) plt(x, y, 4.5, ty === 'occl' && Math.abs(x - LX) < 90 && g > 0.3); else rbc(x, y, 9, 0.2 + ln * 0.5 + Math.sin(t + i) * 0.2, ven ? '#7a1a3a' : '#c8242c');
  }
  if (rev) { for (let k = 0; k < 3; k++) arrow(470 - k * 140, VY, 400 - k * 140, VY, '#ffd166', 4, 0.8); if (o.labels) label(LX, 30, 'Flow reversed', LX, VY - 20); }
  if (o.labels) { label(120, H - 22, 'Media (smooth muscle)', 70, at(P, P.bot, 70) + 10); if (!ven && ty !== 'bleed' && ty !== 'compress' && ty !== 'dissect' && ty !== 'aneur' && ty !== 'spasm') label(540, 30, 'Intima', 540, at(P, P.top, 540)); }
}

// treatment overlays on the vessel cutaway
function drawTx(o, P, t) {
  const c = o.cat, fx = o.fx || 0; if (!c || o.mode !== 'tx') return;
  const wireIn = clamp(fx * 3), x1 = lerp(-10, 560, wireIn);
  const wire = (col = '#cfd8e0') => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-10, VY + 4); for (let x = -10; x <= x1; x += 10) ctx.lineTo(x, (at(P, P.top, x) + at(P, P.bot, x)) / 2 + 4); ctx.stroke(); ctx.restore(); };
  if (c === 'endo') {
    wire(); const bal = clamp((fx - 0.33) * 3), st = clamp((fx - 0.55) * 2.5);
    if (bal > 0 && bal < 1 || (fx > 0.33 && fx < 0.7)) { const r = lerp(6, R0 * 0.9, Math.sin(Math.min(1, bal) * Math.PI)); ctx.save(); ctx.fillStyle = 'rgba(120,200,255,.55)'; ctx.beginPath(); ctx.ellipse(LX, VY, 110, r, 0, 0, TAU); ctx.fill(); ctx.restore(); if (o.labels) label(LX - 170, H - 24, 'Balloon', LX - 70, VY + r * 0.6); }
    if (st > 0) { ctx.save(); ctx.strokeStyle = 'rgba(220,230,240,.9)'; ctx.lineWidth = 2; for (let x = LX - 110; x < LX + 110; x += 14) { const a = at(P, P.top, x) + 3, b = at(P, P.bot, x) - 3; ctx.globalAlpha = st; ctx.beginPath(); ctx.moveTo(x, a); ctx.lineTo(x + 14, b); ctx.moveTo(x + 14, a); ctx.lineTo(x, b); ctx.stroke(); } ctx.restore(); if (o.labels) label(LX + 170, 30, 'Stent holds it open', LX + 60, at(P, P.top, LX + 60) + 6); }
  }
  if (c === 'graft') {
    wire(); const dep = clamp((fx - 0.3) * 2);
    if (dep > 0) { ctx.save(); ctx.fillStyle = 'rgba(230,235,245,.85)'; const x0 = LX - 170, x1g = lerp(x0, LX + 170, dep); ctx.fillRect(x0, VY - R0 * 0.82, x1g - x0, 7); ctx.fillRect(x0, VY + R0 * 0.82 - 7, x1g - x0, 7); ctx.strokeStyle = 'rgba(150,160,175,.9)'; ctx.lineWidth = 2; for (let x = x0; x < x1g; x += 16) { ctx.beginPath(); ctx.moveTo(x, VY - R0 * 0.82); ctx.lineTo(x + 8, VY - R0 * 0.82 + 7); ctx.stroke(); } ctx.restore();
      if (o.labels && dep > 0.6) { label(LX + 170, H - 22, 'Stent graft', LX + 100, VY + R0 * 0.8); if (o.type === 'aneur') label(LX - 170, 30, 'Sac sealed off', LX - 30, VY - R0 - 30); } }
  }
  if (c === 'lysis') {
    if (o.cath) wire('#e0c070');
    for (let k = 0; k < 28; k++) { const u = (hash(k) + t * 0.25) % 1, x = LX - 120 + u * 240, y = VY + (hash(k + 3) - 0.5) * R0 * 1.4; ctx.save(); ctx.globalAlpha = 0.85 * clamp(fx * 3) * (1 - clamp((fx - 0.85) * 6)); glow(x, y, 9, '#5fe08a', 0.9); ctx.restore(); }
    if (o.labels) label(LX + 150, 30, 'Clot-dissolving drug', LX + 60, VY - 20);
  }
  if (c === 'retrieve') {
    wire(); const pull = clamp((fx - 0.4) * 2.2), x = lerp(LX + 60, -40, pull);
    if (fx > 0.3) { ctx.save(); ctx.strokeStyle = '#d8e0ea'; ctx.lineWidth = 1.6; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.ellipse(x - 30 + k * 10, VY, 6, R0 * 0.5, 0, 0, TAU); ctx.stroke(); } if (pull > 0) { ctx.fillStyle = '#5c0a18'; ctx.beginPath(); ctx.ellipse(x, VY, 50, 26, 0, 0, TAU); ctx.fill(); } ctx.restore(); if (o.labels) label(x + 60 > 560 ? 470 : x + 110, H - 24, 'Clot pulled out', x, VY + 10); }
  }
  if (c === 'bypass') {
    const d = clamp(fx * 1.6); ctx.save(); ctx.strokeStyle = 'rgba(232,212,190,.95)'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); const a0 = LX - 200, a1 = LX + 200;
    for (let k = 0; k <= 40 * d; k++) { const u = k / 40, x = lerp(a0, a1, u), y = VY - R0 - 10 - Math.sin(u * Math.PI) * 70; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
    if (d >= 1) { for (let k = 0; k < 9; k++) { const u = (hash(k) + t * 0.6) % 1, x = lerp(a0, a1, u), y = VY - R0 - 10 - Math.sin(u * Math.PI) * 70; rbc(x, y, 8, Math.cos(u * Math.PI) * -0.8, '#c8242c'); } if (o.labels) label(LX, 22, 'Bypass graft carries blood around', LX, VY - R0 - 75); }
  }
  if (c === 'cea') { const lift = clamp((fx - 0.2) * 1.8); if (lift > 0 && lift < 1) { ctx.save(); ctx.fillStyle = '#e6cf86'; ctx.beginPath(); ctx.ellipse(LX, VY - R0 - 30 - 80 * lift, 100, 20, 0, 0, TAU); ctx.fill(); ctx.restore(); if (o.labels) label(LX + 180, 30, 'Plaque peeled out', LX + 60, VY - R0 - 30 - 80 * lift); } }
  if (c === 'repair' || (c === 'press' && o.type === 'bleed')) {
    if (c === 'repair' && fx > 0.3) { ctx.save(); ctx.strokeStyle = '#2bc4e0'; ctx.lineWidth = 2.5; for (let k = 0; k < Math.floor(clamp((fx - 0.3) * 2) * 6); k++) { const x = LX - 25 + k * 10; ctx.beginPath(); ctx.moveTo(x, VY - R0 - 22); ctx.lineTo(x + 5, VY - R0 + 8); ctx.stroke(); } ctx.restore(); if (o.labels) label(LX + 170, 30, 'Sutured repair', LX + 20, VY - R0 - 8); }
    if (c === 'press') { const d = clamp(fx * 2); ctx.save(); ctx.fillStyle = 'rgba(230,220,210,.92)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(LX - 80, lerp(-40, VY - R0 - 100, d), 160, 60, 12) : ctx.rect(LX - 80, lerp(-40, VY - R0 - 100, d), 160, 60); ctx.fill(); ctx.restore(); if (o.labels) label(LX + 190, 26, 'Firm pressure', LX + 70, VY - R0 - 70); }
  }
  if (c === 'press' && o.type !== 'bleed') { const d = clamp(fx * 2); ctx.save(); ctx.fillStyle = 'rgba(120,200,255,.55)'; ctx.beginPath(); ctx.ellipse(LX - 180, VY, 50, R0 * 0.9 * d, 0, 0, TAU); ctx.fill(); ctx.restore(); if (o.labels) label(LX - 130, H - 22, 'Occlusion balloon / pressure', LX - 180, VY + R0 * 0.6); }
  if (c === 'coil') { const n = Math.floor(clamp(fx * 1.5) * 9); ctx.save(); ctx.strokeStyle = '#d8dde4'; ctx.lineWidth = 2.2; for (let k = 0; k < n; k++) { const cx = LX - 60 + (k % 5) * 30, cy = VY - 20 + Math.floor(k / 5) * 40; ctx.beginPath(); for (let a = 0; a < TAU * 3; a += 0.3) ctx.lineTo(cx + Math.cos(a) * 14 + a * 1.2, cy + Math.sin(a) * 14); ctx.stroke(); } ctx.restore(); if (o.labels && n > 3) label(LX + 180, 30, 'Coils: the vessel clots off', LX + 40, VY - 20); }
  if (c === 'filter') { ctx.save(); ctx.strokeStyle = '#d8dde4'; ctx.lineWidth = 2.2; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(470, VY); ctx.lineTo(400, VY + k * 18); ctx.stroke(); } ctx.restore(); if (o.labels) label(470, 30, 'IVC filter catches clot', 470, VY - 6); }
  if (c === 'anticoag') { for (let k = 0; k < 6; k++) { const x = 160 + k * 60, y = VY + R0 + 30 + Math.sin(t * 2 + k) * 4; text(x, y, k % 2 ? 'Xa' : 'IIa', {fs:16, col:'#9aa8b4'}); ctx.save(); ctx.strokeStyle = '#ff6a5a'; ctx.lineWidth = 3; ctx.globalAlpha = clamp(fx * 2); ctx.beginPath(); ctx.moveTo(x - 14, y - 10); ctx.lineTo(x + 14, y + 10); ctx.stroke(); ctx.restore(); } if (o.labels) label(LX + 150, 28, o.type === 'clotV' || o.type === 'occl' ? 'Clot stops growing' : 'Fewer platelet clots on the wall', LX + 60, VY + 30); }
}

// ---------------- other scenes ----------------
function drawMonitor(v, t) {
  bg('#06100c', '#020403'); HR = v.hr || 76;
  const ph = beat(t), sweep = (t * 0.22) % 1;
  const trace = (y, h, fn, col, lab) => {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.beginPath();
    for (let i = 0; i <= 200; i++) { const u = i / 200; if (Math.abs(u - sweep) < 0.02) { ctx.stroke(); ctx.beginPath(); continue; } const tt = t - (sweep - u + (u > sweep ? 1 : 0)) * 4.5; const yy = y - fn(beat(tt), tt) * h; i ? ctx.lineTo(20 + u * 390, yy) : ctx.moveTo(20 + u * 390, yy); }
    ctx.stroke(); ctx.restore(); text(22, y - h - 6, lab, {al:'left', fs:15, col});
  };
  const ecg = p => 0.12 * Math.exp(-(((p - 0.1) / 0.03) ** 2)) - 0.12 * Math.exp(-(((p - 0.185) / 0.008) ** 2)) + Math.exp(-(((p - 0.2) / 0.012) ** 2)) - 0.25 * Math.exp(-(((p - 0.215) / 0.01) ** 2)) + 0.25 * Math.exp(-(((p - 0.42) / 0.05) ** 2));
  const art = p => { const up = p < 0.12 ? p / 0.12 : 0; const s = p < 0.12 ? up : Math.exp(-(p - 0.12) * 3.2) * (1 + 0.08 * Math.exp(-(((p - 0.36) / 0.03) ** 2))) - (p > 0.32 && p < 0.35 ? 0.06 : 0); return clamp(s, 0, 1.1); };
  const sp = p => Math.max(0, Math.sin(clamp((p - 0.16) / 0.45) * Math.PI)) * (0.6 + 0.4 * Math.exp(-(((p - 0.3) / 0.08) ** 2)));
  trace(90, 60, ecg, '#5fe08a', 'II');
  const pp = clamp((v.sbp - v.dbp) / 50, 0.2, 1.4);
  trace(200, 64 * pp, art, '#ff5a5a', 'ART');
  trace(300, 44 * clamp(v.spo2 / 98, 0.4, 1), sp, '#5ad0ff', 'SpO₂');
  const map = Math.round(v.dbp + (v.sbp - v.dbp) / 3);
  const box = (y, lab, val, col, bad) => { text(440, y, lab, {al:'left', fs:15, col:'#9fb3bf'}); text(590, y + 26, val, {al:'right', fs:34, col:bad ? '#ffb347' : col}); };
  box(30, 'HR', String(v.hr), '#5fe08a', v.hr > 110 || v.hr < 50);
  box(110, 'ABP (MAP ' + map + ')', `${v.sbp}/${v.dbp}`, '#ff5a5a', map < 65 || v.sbp > 180);
  box(190, 'SpO₂', v.spo2 + '%', '#5ad0ff', v.spo2 < 92);
  text(440, 284, `RR ${v.rr ?? '–'}   T ${v.t ?? '–'}°`, {al:'left', fs:16, col:'#d8e6ee'}); text(440, 306, `Lactate ${v.lac ?? '–'}`, {al:'left', fs:16, col:v.lac > 2 ? '#ffb347' : '#d8e6ee'}); text(440, 326, `Urine ${v.uop ?? '–'} mL/h`, {al:'left', fs:16, col:v.uop < 30 ? '#ffb347' : '#d8e6ee'});
  if (ph < 0.08) glow(560, 50, 20, '#5fe08a', 0.5);
}
function chainOf(ob) { const ch = []; let o = ob, n = 0; while (o && n++ < 12) { ch.unshift(o); o = o.p; } return ch; }
function drawRoute(st, t) {
  bg('#0c1418', '#040608'); const ob = S.vk[st.l.v], ven = ob.kind !== 'a';
  let ch = chainOf(ob); if (ch.length > 6) ch = [ch[0], {name:'…'}, ...ch.slice(-4)];
  const nodes = ven ? [...ch.slice().reverse().map(o => o.name), 'Heart (right atrium)'] : ['Heart (left ventricle)', ...ch.map(o => o.name)];
  const kids = (ob.children || []).slice(0, 3).map(c => short(c.name));
  const n = nodes.length, li = ven ? 0 : n - 1;
  const pos = nodes.map((_, i) => { const cols = Math.min(n, 4); const r = Math.floor(i / cols), cI = i % cols, x = r % 2 ? W - 80 - cI * ((W - 160) / Math.max(1, cols - 1)) : 80 + cI * ((W - 160) / Math.max(1, cols - 1)); return [cols === 1 ? W / 2 : x, 88 + r * 120]; });
  ctx.save(); ctx.strokeStyle = ven ? '#5a6ab8' : '#b8323c'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pos.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore();
  // a drop of blood travelling the route, stopping at the lesion
  const tot = pos.length - 1, u = Math.min(tot, (t * 0.8) % (tot + 1.5)); const i0 = Math.min(tot - 1, Math.floor(u)), f = u - i0;
  const dp = tot > 0 ? [lerp(pos[i0][0], pos[i0 + 1][0], Math.min(1, f)), lerp(pos[i0][1], pos[i0 + 1][1], Math.min(1, f))] : pos[0];
  pos.forEach((p, i) => { const les = i === li; if (les) glow(p[0], p[1], 46, '#ffd166', 0.35 + 0.25 * Math.sin(t * 4)); ctx.save(); ctx.fillStyle = les ? '#ffd166' : '#1c2a33'; ctx.strokeStyle = '#9fd8ea'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], les ? 13 : 9, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
    const nm = short(nodes[i]); text(p[0], p[1] + (i % 2 ? -17 : 17), nm, {fs:16, up:i % 2, dn:!(i % 2), mw:nodes.length > 4 ? 150 : 200, bg:'rgba(6,12,18,.85)', col:les ? '#ffe9b0' : '#e8eef5'}); });
  rbc(dp[0], dp[1], 11, t * 2, ven ? '#7a1a3a' : '#e0303a');
  if (kids.length && !ven) text(W / 2, H - 16, 'Branches beyond: ' + kids.join(', '), {fs:15, col:'#b8c8d2', bg:'rgba(6,12,18,.85)'});
  title(ven ? 'Route back to the heart' : 'Route from the heart');
}
function drawDown(st, t) {
  const dk = st.dk;
  if (dk === 'isch' || dk === 'cong') return drawBed(st, t);
  if (dk === 'bleed') return drawVolume(st, t);
  if (dk === 'aneur') return drawLaplace(st, t);
  if (dk === 'dissect') return drawMalperf(st, t);
  if (dk === 'rev') return drawSteal(st, t);
  return drawBed(st, t);
}
function drawBed(st, t) {
  // capillary bed: arteriole on the left, venule on the right, muscle cells around; q = how much blood still arrives
  bg('#160c10', '#050304'); const isch = st.dk === 'isch';
  const q = isch ? clamp(st.q ?? 0.2, 0.02, 1) : 1, cong = isch ? 0 : clamp(st.cong ?? 0.8, 0, 1);
  const k = ease(clamp(st.tt / 4));   // time course
  const qq = lerp(1, q, k), cg = cong * k;
  // tissue cells: pink when perfused, pale then grey-blue and swollen when ischaemic; spread apart by oedema
  for (let i = 0; i < 30; i++) { const cx = 70 + (i % 6) * 92 + (Math.floor(i / 6) % 2) * 40, cy = 50 + Math.floor(i / 6) * 62; const sw = 1 + (1 - qq) * 0.18 + cg * 0.05; const spread = cg * 10 * (hash(i) - 0.5);
    const col = isch ? `rgb(${Math.round(lerp(120, 150, 1 - qq))},${Math.round(lerp(50, 120, 1 - qq))},${Math.round(lerp(64, 150, 1 - qq))})` : 'rgb(130,56,70)';
    ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx + spread, cy, 38 * sw, 20 * sw, 0.15, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(30,10,40,.5)'; ctx.beginPath(); ctx.ellipse(cx + spread, cy, 7, 5, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  // capillaries
  const caps = 5;
  for (let j = 0; j < caps; j++) { const y = 54 + j * 58; ctx.save(); ctx.strokeStyle = 'rgba(200,70,80,.55)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(60, y); ctx.bezierCurveTo(200, y + 20, 400, y - 20, 540, y); ctx.stroke(); ctx.restore();
    const n = Math.round(6 * qq + (cg > 0 ? 3 : 0)); for (let m = 0; m < n; m++) { const u = (hash(j * 9 + m) + t * 0.22 * qq * (1 - 0.7 * cg)) % 1; const x = lerp(60, 540, u), y2 = y + Math.sin(u * Math.PI * 2) * 6; rbc(x, y2, 6, 0, lerp(1, 0, u) > 0.5 ? '#c8242c' : '#7a1a3a'); }
    if (cg > 0.2) for (let m = 0; m < 4; m++) { const u = (hash(j * 4 + m) + t * 0.3) % 1; ctx.save(); ctx.fillStyle = 'rgba(120,190,255,.75)'; ctx.beginPath(); ctx.arc(lerp(180, 480, hash(j + m * 3)), y + 8 + u * 24 * cg, 3.5, 0, TAU); ctx.fill(); ctx.restore(); }
  }
  ctx.save(); ctx.fillStyle = '#b8323c'; ctx.fillRect(40, 30, 22, 280); ctx.fillStyle = '#4a4ea0'; ctx.fillRect(538, 30, 22, 280); ctx.restore();
  text(51, 326, 'Arteriole', {fs:15, col:'#ffb3b3'}); text(549, 326, 'Venule', {fs:15, col:'#b7b9ff'});
  if (isch) { const lac = lerp(1, 1 + 7 * (1 - q), k); text(300, 22, `Blood arriving: ${Math.round(qq * 100)}%   Lactate ↑ ${lac.toFixed(1)}`, {fs:18, bg:'rgba(6,12,18,.85)', col:qq < 0.5 ? '#ffb347' : '#e8eef5'}); }
  else text(300, 22, 'Venous pressure ↑: fluid leaks into the tissue (edema)', {fs:18, bg:'rgba(6,12,18,.85)', col:'#9fd8ff'});
}
// ---------------- drawings for single cases: leaking vein valves and lymph vessels ----------------
function drawOwn(st, t) {
  const keys = st.keys || [];
  if (keys.some(k => ['duplex', 'abi', 'doppler'].includes(k))) return false;
  if (st.scene === 'valve') { drawValves(st, t); return true; }
  if (st.scene === 'lymph') { drawLymph(st, t); return true; }
  return false;
}
function drawValves(st, t) {
  // two upright veins: working valves on the left, this patient on the right; the calf squeezes once every 2.4 s
  bg('#14121e', '#050508'); const tx = st.anim === 'tx', k = ease(clamp(((st.tt ?? stT) - 0.6) / 4)), comp = tx && (st.keys || []).includes('compr'), abl = tx && (st.keys || []).includes('ablate');
  const ph = (t % 2.4) / 2.4, up = ph < 0.35, sq = up ? Math.sin(ph / 0.35 * Math.PI) : 0;
  const one = (x, w, bad, name, col) => {
    const wv = y => w * (1 + (bad ? 0.16 * Math.sin(y / 22) : 0)), mid = y => x + (bad ? 14 * Math.sin(y / 40) * (w / 40) : 0);
    ctx.save(); ctx.lineJoin = 'round'; for (const [ex, c] of [[8, '#8c7a9a'], [3, '#5b4f92'], [0, '#1c1838']]) { ctx.fillStyle = c; ctx.beginPath(); for (let y = 44; y <= 300; y += 6) ctx.lineTo(mid(y) - wv(y) - ex, y); for (let y = 300; y >= 44; y -= 6) ctx.lineTo(mid(y) + wv(y) + ex, y); ctx.closePath(); ctx.fill(); } ctx.restore();
    const shut = abl && bad ? k : 0;
    for (let i = 0; i < 26 * (1 - shut); i++) { const net = bad ? (up ? 1 : -0.85) : (up ? 1 : 0), trav = bad ? 46 * (up ? Math.sin(ph / 0.35 * Math.PI / 2) : 1 - (ph - 0.35) / 0.65) : 64 * (up ? Math.sin(ph / 0.35 * Math.PI / 2) : 1) + 64 * Math.floor(t / 2.4); const y = 300 - ((hash(i) * 256 + trav) % 256), u = (hash(i + 7) - 0.5) * 1.5; rbc(mid(y) + u * wv(y), y, 6, i + net * 0.2, '#7a2a5a'); }
    for (const y of [110, 180, 250]) { const op = up ? 0.75 * sq + 0.15 : bad ? 0.55 - (comp ? 0.4 * k : 0) : 0; ctx.save(); ctx.strokeStyle = bad && !comp ? '#ffb347' : '#f0e2c8'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mid(y) + s * wv(y), y + 16); ctx.quadraticCurveTo(mid(y) + s * wv(y) * 0.6, y - 4, mid(y) + s * wv(y) * op, y - 12); ctx.stroke(); } ctx.restore(); }
    ctx.save(); ctx.fillStyle = 'rgba(190,80,80,' + (0.25 + 0.5 * sq) + ')'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * (w + 44 - 12 * sq), 262, 22, 44, 0, 0, TAU); ctx.fill(); } ctx.restore();
    text(x, 322, name, {fs:16, w:700, col}); };
  const w = 40 - (comp ? 12 * k : 0) - (abl ? 27 * k : 0);
  one(140, 24, false, 'Working valves', '#5fe08a'); one(400, w, true, abl ? 'Closed by heat' : comp ? 'With a stocking' : 'Leaking valves', '#ffb347');
  if (comp) { ctx.save(); ctx.strokeStyle = 'rgba(95,224,184,.85)'; ctx.lineWidth = 7; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(400 + s * (w + 62 - 6 * k), 60); ctx.lineTo(400 + s * (w + 62 - 6 * k), 300); ctx.stroke(); } ctx.restore(); }
  if (abl) { const y = lerp(60, 292, k); ctx.save(); ctx.strokeStyle = '#dfe6ea'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(400 + 14 * Math.sin(1), 304); ctx.lineTo(402, y); ctx.stroke(); const g = ctx.createRadialGradient(402, y, 1, 402, y, 34); g.addColorStop(0, 'rgba(255,190,90,.95)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(402, y, 34, 0, TAU); ctx.fill(); ctx.restore(); }
  const p = Math.round(up ? 60 - 20 * sq : 0); if (LAB) { text(400, 42, abl ? 'Blood now goes up the healthy deep veins' : up ? 'Calf squeezes: blood goes up' : bad2(comp, k), {fs:17, bg:'rgba(6,12,18,.85)', col:'#ffd166'}); text(554, 150, 'Ankle', {fs:15, col:'#cfe0ec'}); text(554, 172, `${Math.round(comp ? lerp(82, 52, k) : abl ? lerp(82, 30, k) : 82)} mmHg`, {fs:19, w:700, col:(comp || abl) && k > 0.6 ? '#5fe08a' : '#ff9a8a'}); text(554, 194, 'when walking', {fs:14, col:'#cfe0ec'}); text(40, 172, '28', {fs:19, w:700, col:'#5fe08a'}); }
}
function bad2(comp, k) { return comp && k > 0.6 ? 'Narrower vein: the cusps meet better' : 'Then it falls back through the open cusps'; }
function drawLymph(st, t) {
  // tissue with a blood capillary, first lymph vessels with their flap openings, a collecting vessel and the armpit nodes
  bg('#17130f', '#060505'); const tx = st.anim === 'tx', k = ease(clamp(((st.tt ?? stT) - 0.6) / 4)), done = tx ? st.frac[0] : 0, fluid = tx ? 1 - 0.75 * lerp(st.frac[0], st.frac[1], k) : st.anim === 'down' ? 0.5 + 0.5 * k : 0.15 + 0.6 * k, firm = st.anim === 'down' ? k : 0.4;
  ctx.save(); ctx.fillStyle = `rgba(110,170,235,${0.08 + 0.3 * fluid})`; ctx.fillRect(0, 40, 390, 270); ctx.restore();
  for (let i = 0; i < 20; i++) { const x = 40 + (i % 5) * 76 + (i / 5 | 0) % 2 * 22 + (hash(i) - 0.5) * 26 * fluid, y = 92 + (i / 5 | 0) * 58 + (hash(i + 4) - 0.5) * 18 * fluid; ctx.save(); ctx.fillStyle = '#c98a78'; ctx.beginPath(); ctx.ellipse(x, y, 25, 14, hash(i) * 0.6 - 0.3, 0, TAU); ctx.fill(); ctx.fillStyle = '#6a3a48'; ctx.beginPath(); ctx.ellipse(x, y, 7, 5, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  if (st.anim === 'down') { ctx.save(); ctx.strokeStyle = `rgba(240,225,190,${0.7 * firm})`; ctx.lineWidth = 2.5; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 32, 66 + (i % 3) * 20); ctx.bezierCurveTo(40 + i * 28, 140, i * 34, 210, 30 + i * 30, 292); ctx.stroke(); } ctx.restore(); }
  // blood capillary leaking fluid and protein
  ctx.save(); ctx.strokeStyle = '#a83a46'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(0, 60); ctx.bezierCurveTo(140, 44, 250, 76, 390, 58); ctx.stroke(); ctx.strokeStyle = '#3a0c12'; ctx.lineWidth = 16; ctx.stroke(); ctx.restore(); for (let i = 0; i < 10; i++) { const u = (hash(i) + t * 0.12) % 1; rbc(u * 390, 60 + 6 * Math.sin(u * 6), 7, 0, '#c8242c'); }
  for (let i = 0; i < 10 + 26 * fluid; i++) { const u = (hash(i + 3) + t * 0.05) % 1, x = 20 + hash(i * 3) * 350, y = 78 + (i % 4 ? hash(i + 8) * 215 : u * 200); ctx.save(); ctx.fillStyle = i % 4 ? 'rgba(140,200,255,.8)' : '#ffd166'; ctx.beginPath(); ctx.arc(x + 3 * Math.sin(t + i), y + 3 * Math.cos(t * 0.8 + i), i % 4 ? 3 : 4.5, 0, TAU); ctx.fill(); ctx.restore(); }
  // lymph vessel, green, with valves; nodes beyond it
  const flow = tx ? 0.15 + 0.6 * lerp(st.frac[0], st.frac[1], k) : 0.12; ctx.save(); ctx.lineCap = 'round'; const P = () => { ctx.beginPath(); ctx.moveTo(110, 300); ctx.bezierCurveTo(180, 230, 300, 236, 430, 206); }; P(); ctx.strokeStyle = '#4f8f62'; ctx.lineWidth = 30; ctx.stroke(); P(); ctx.strokeStyle = '#123020'; ctx.lineWidth = 20; ctx.stroke(); ctx.restore();
  const at2 = u => { const a = [110, 300], b = [180, 230], c = [300, 236], d = [430, 206], m = 1 - u; return [0, 1].map(j => m * m * m * a[j] + 3 * m * m * u * b[j] + 3 * m * u * u * c[j] + u * u * u * d[j]); };
  for (let i = 0; i < 12; i++) { const u = (hash(i + 5) + t * 0.12 * (flow + 0.05)) % 1, [x, y] = at2(u); ctx.save(); ctx.fillStyle = i % 3 ? '#bfeccb' : '#ffd166'; ctx.beginPath(); ctx.arc(x, y + (hash(i) - 0.5) * 10, 4, 0, TAU); ctx.fill(); ctx.restore(); }
  for (const u of [0.35, 0.65, 0.9]) { const [x, y] = at2(u); ctx.save(); ctx.strokeStyle = '#e4f4e4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 6, y - 10); ctx.lineTo(x + 6, y - 2); ctx.moveTo(x - 6, y + 11); ctx.lineTo(x + 6, y + 4); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = '#ff9a8a'; ctx.lineWidth = 3; for (const [x, y] of [[476, 190], [520, 226], [512, 164]]) { ctx.beginPath(); ctx.ellipse(x, y, 24, 17, 0.4, 0, TAU); ctx.stroke(); } ctx.setLineDash([]); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(436, 184); ctx.lineTo(456, 226); ctx.moveTo(456, 184); ctx.lineTo(436, 226); ctx.stroke(); ctx.restore();
  if (tx) { // detour over the shoulder to working nodes
    const a = (st.keys || []).includes('cdt7') ? k : 1; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#4f8f62'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(400, 214); ctx.bezierCurveTo(420, 100, 470, 90, 540, 84); ctx.stroke(); ctx.fillStyle = '#7fc08a'; ctx.beginPath(); ctx.ellipse(560, 84, 26, 18, 0.3, 0, TAU); ctx.fill(); ctx.restore(); for (let i = 0; i < 6; i++) { const u = (i / 6 + t * 0.2) % 1, m = 1 - u, q = j => m * m * m * [400, 214][j] + 3 * m * m * u * [420, 100][j] + 3 * m * u * u * [470, 90][j] + u * u * u * [540, 84][j]; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#e4ffe8'; ctx.beginPath(); ctx.arc(q(0), q(1), 4, 0, TAU); ctx.fill(); ctx.restore(); }
    if (!(st.keys || []).includes('skin7')) { const pr = 6 * Math.sin(t * 2.4); ctx.save(); ctx.fillStyle = 'rgba(95,224,184,.35)'; ctx.fillRect(0, 296 - pr, 390, 20); ctx.fillStyle = '#5fe0b8'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(30 + i * 64, 292 - pr); ctx.lineTo(42 + i * 64, 292 - pr); ctx.lineTo(36 + i * 64, 278 - pr); ctx.fill(); } ctx.restore(); } }
  if (LAB) { label(190, 26, 'Blood capillary leaks a little all day', 190, 52); label(470, 256, 'Nodes removed: road closed', 480, 206); label(250, 322, 'Lymph vessel', 250, 240); if (tx) label(520, 52, 'Detour to working nodes', 548, 74); else if (st.anim === 'down') label(490, 300, 'Trapped protein turns into scar', 340, 250); else label(490, 300, 'Yellow: protein that stays behind', 350, 180);
    text(500, 128, `Arm volume +${Math.round(4 + 24 * fluid)}%`, {fs:18, w:700, col:fluid < 0.5 ? '#5fe08a' : '#ffb347', bg:'rgba(6,12,18,.85)'}); }
}
function drawVolume(st, t) {
  bg('#170a0e', '#050304'); const v0 = st.vit || {}, k = ease(clamp(st.tt / 5));
  const vol = lerp(100, 62, k), hr = Math.round(lerp(78, Math.max(110, v0.hr || 120), k)), sbp = Math.round(lerp(124, Math.min(96, v0.sbp || 85), k));
  // tank of circulating blood
  ctx.save(); ctx.strokeStyle = '#9fb3bf'; ctx.lineWidth = 3; ctx.strokeRect(50, 60, 110, 240); ctx.fillStyle = '#a3121e'; ctx.fillRect(52, 60 + 240 * (1 - vol / 100), 106, 240 * vol / 100 - 2); ctx.restore();
  for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i / 6) % 1; rbc(105 + Math.sin(i * 2) * 30, 300 - 4 + u * 40, 7, 1.5, '#d8202c', 1 - u); }
  text(105, 40, `Blood volume ${Math.round(vol)}%`, {fs:17, bg:'rgba(6,12,18,.85)'});
  // heart beating faster, arteriole clamping
  const ph = (t * hr / 60) % 1, sq = 1 - 0.12 * Math.exp(-(((ph - 0.15) / 0.08) ** 2));
  ctx.save(); ctx.translate(320, 150); ctx.scale(sq, sq); ctx.fillStyle = '#a8303a'; ctx.beginPath(); ctx.moveTo(0, 60); ctx.bezierCurveTo(-80, 0, -50, -60, 0, -25); ctx.bezierCurveTo(50, -60, 80, 0, 0, 60); ctx.fill(); ctx.restore();
  text(320, 236, `HR ${hr}`, {fs:22, col:hr > 100 ? '#ffb347' : '#5fe08a'}); text(320, 266, `BP ${sbp}`, {fs:22, col:sbp < 90 ? '#ffb347' : '#ff8a8a'});
  const cl = lerp(1, 0.4, k); ctx.save(); ctx.fillStyle = '#a83a46'; ctx.fillRect(440, 130 - 30 * cl - 14, 140, 14); ctx.fillRect(440, 130 + 30 * cl, 140, 14); ctx.fillStyle = '#3a0c14'; ctx.fillRect(440, 130 - 30 * cl, 140, 60 * cl); ctx.restore();
  for (let i = 0; i < 5; i++) { const u = (t * 0.5 * cl + i / 5) % 1; rbc(440 + u * 140, 130 + (hash(i) - 0.5) * 30 * cl, 7, 0, '#c8242c'); }
  text(510, 80, 'Skin arterioles clamp', {fs:16, bg:'rgba(6,12,18,.85)'}); text(510, 200, 'Cold, pale, mottled', {fs:16, col:'#c8d4dc'});
  title('Losing blood: how the body compensates');
}
function drawLaplace(st, t) {
  bg('#120c10', '#050304'); const k = 0.5 + 0.5 * Math.sin(t * 0.7), r = lerp(40, 120, k), ph = beat(t), pr = 1 + 0.05 * Math.exp(-(((ph - 0.15) / 0.08) ** 2));
  ctx.save(); ctx.strokeStyle = '#c48a7c'; ctx.lineWidth = lerp(14, 5, k); ctx.beginPath(); ctx.arc(220, 180, r * pr, 0, TAU); ctx.stroke(); ctx.fillStyle = '#3a0c14'; ctx.beginPath(); ctx.arc(220, 180, r * pr - 6, 0, TAU); ctx.fill(); ctx.restore();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; arrow(220 + Math.cos(a) * (r - 20), 180 + Math.sin(a) * (r - 20), 220 + Math.cos(a) * (r + 22), 180 + Math.sin(a) * (r + 22), '#ffd166', 2 + 3 * k, 0.85); }
  const cm = lerp(3, 7.5, k); text(470, 90, `Diameter ${cm.toFixed(1)} cm`, {fs:22}); text(470, 140, `Wall tension ∝ P × r`, {fs:20, col:'#ffd166'});
  const risk = cm < 5.5 ? 'Rupture risk low (<1%/yr)' : cm < 7 ? 'Rupture risk 5–15%/yr: repair' : 'Rupture risk >20%/yr';
  text(470, 200, risk, {fs:18, col:cm >= 5.5 ? '#ffb347' : '#5fe08a', bg:'rgba(6,12,18,.85)'}); text(470, 250, 'Thinner wall, same pressure,', {fs:16, col:'#c8d4dc'}); text(470, 274, 'more stress: it grows faster', {fs:16, col:'#c8d4dc'});
  title("Laplace's law: why big aneurysms burst");
}
function drawMalperf(st, t) {
  bg('#120c10', '#050304'); const ph = beat(t), sw = 0.5 + 0.5 * Math.sin(ph * TAU - 1), cx = 210, cy = 180, R = 104;
  const fy = lerp(110, 330, sw);   // the flap bows down toward the branch opening in diastole
  const oa = 0.75, ox = cx + Math.cos(oa) * R, oy = cy + Math.sin(oa) * R;
  ctx.save(); ctx.fillStyle = '#c48a7c'; ctx.beginPath(); ctx.arc(cx, cy, R + 16, 0, TAU); ctx.fill();
  // branch leaving the lower right
  ctx.strokeStyle = '#c48a7c'; ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(ox - 10, oy - 6); ctx.lineTo(ox + 150, oy + 70); ctx.stroke(); ctx.strokeStyle = '#3a0c14'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(ox - 14, oy - 8); ctx.lineTo(ox + 150, oy + 70); ctx.stroke();
  ctx.fillStyle = '#3a0c14'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip(); ctx.fillStyle = '#5a1024'; ctx.beginPath(); ctx.moveTo(cx - R - 5, cy - 30); ctx.quadraticCurveTo(cx, fy, cx + R + 5, cy - 30); ctx.lineTo(cx + R + 5, cy - R - 5); ctx.lineTo(cx - R - 5, cy - R - 5); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.strokeStyle = '#f3c8c8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - R + 4, cy - 30); ctx.quadraticCurveTo(cx, fy, cx + R - 4, cy - 30); ctx.stroke(); ctx.restore();
  const blocked = sw > 0.62;
  for (let i = 0; i < 6; i++) { const u = (t * 0.8 + i / 6) % 1; if (!blocked || u > 0.7) rbc(lerp(ox, ox + 150, u), lerp(oy, oy + 70, u), 8, 0.42, '#c8242c', blocked ? 0.3 : 1); }
  for (let k = 0; k < 8; k++) rbc(cx + Math.cos(t * 0.5 + k) * 60, cy - 60 + Math.sin(t * 0.5 + k * 2) * 20, 7, k, '#8a1a2c', 0.8);
  text(470, 300, blocked ? 'Flap covers the branch: no flow' : 'Branch filling', {fs:17, col:blocked ? '#ffb347' : '#5fe08a', bg:'rgba(6,12,18,.85)'});
  label(470, 60, 'False lumen (big, slow)', cx + 30, cy - 70); label(470, 110, 'True lumen (squeezed)', cx + 20, cy + 60);
  text(470, 170, 'Gut, kidneys, legs,', {fs:16, col:'#c8d4dc'}); text(470, 194, 'spinal cord or brain', {fs:16, col:'#c8d4dc'}); text(470, 218, 'can be starved', {fs:16, col:'#c8d4dc'});
  title('Dynamic obstruction: the flap covers a branch');
}
function drawSteal(st, t) {
  bg('#0c1418', '#040608'); const ex = 0.5 + 0.5 * Math.sin(t * 0.6);
  ctx.save(); ctx.strokeStyle = '#b8323c'; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(300, 320); ctx.lineTo(300, 260); ctx.lineTo(160, 220); ctx.lineTo(40, 240); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(300, 260); ctx.lineTo(440, 220); ctx.lineTo(560, 240); ctx.stroke();
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(190, 228); ctx.lineTo(240, 70); ctx.stroke(); ctx.beginPath(); ctx.moveTo(410, 228); ctx.lineTo(360, 70); ctx.stroke(); ctx.beginPath(); ctx.moveTo(240, 70); ctx.lineTo(300, 40); ctx.lineTo(360, 70); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.fillStyle = '#e6cf86'; ctx.fillRect(110, 208, 22, 26); ctx.restore(); label(90, 300, 'Tight narrowing', 121, 230);
  for (let i = 0; i < 5; i++) { const u = (t * (0.4 + ex * 0.4) + i / 5) % 1; rbc(lerp(360, 410, u), lerp(70, 228, u), 7, 1.2, '#c8242c'); rbc(lerp(240, 190, u), lerp(70, 228, u), 7, 1.9, '#c8242c'); rbc(lerp(190, 50, u), lerp(228, 240, u), 7, 0, '#c8242c'); }
  text(300, 22, 'Blood runs UP one vertebral, across the basilar,', {fs:16}); text(300, 44 + 0, '', {}); text(150, 120, 'and DOWN the other', {fs:16, col:'#ffd166', bg:'rgba(6,12,18,.85)'});
  text(80, 330 - 0, `Arm exercise: ${Math.round(ex * 100)}%`, {fs:15, col:'#9fd8ea', al:'left'});
}
// pulses on a body outline, with Doppler traces of the worst one against the other side
const P2 = {carotid:[22, 112], temporal:[30, 50], facial:[20, 80], axillary:[64, 150], brachial:[82, 205], radial:[104, 278], ulnar:[92, 282], femoral:[30, 300], popliteal:[36, 382], pt:[30, 468], dp:[40, 474]};
function drawPulses(st, t) {
  bg('#0c1418', '#040608');
  ctx.save(); ctx.translate(130, 6); ctx.scale(0.64, 0.64); ctx.strokeStyle = 'rgba(160,190,205,.55)'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(0, 60, 36, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 96); ctx.lineTo(0, 290); ctx.moveTo(-54, 135); ctx.lineTo(54, 135); ctx.moveTo(-54, 135); ctx.lineTo(-88, 210); ctx.lineTo(-108, 290); ctx.moveTo(54, 135); ctx.lineTo(88, 210); ctx.lineTo(108, 290); ctx.moveTo(-30, 290); ctx.lineTo(30, 290); ctx.moveTo(-30, 290); ctx.lineTo(-36, 385); ctx.lineTo(-34, 470); ctx.lineTo(-46, 480); ctx.moveTo(30, 290); ctx.lineTo(36, 385); ctx.lineTo(34, 470); ctx.lineTo(46, 480); ctx.stroke();
  const ph = beat(t); let worst = null;
  for (const pl of C.PULSES) for (const s of ['R', 'L']) { const g = C.pulseGrade(pl.k, s), p = P2[pl.k]; if (!p) continue; const x = (s === 'R' ? -1 : 1) * p[0], y = p[1];
    const amp = g ? 1 + 0.35 * g * Math.exp(-(((ph - 0.12) / 0.08) ** 2)) : 1; const col = g === 0 ? '#ff4b3a' : g === 1 ? '#ffc04a' : g === 3 ? '#ff7af0' : '#2bc4e0';
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 8 * amp, 0, TAU); ctx.fill();
    if (g < 2 && (!worst || g < worst.g)) worst = {pl, s, g}; }
  ctx.restore();
  text(10, 330, 'Pt right', {al:'left', fs:14, col:'#9fb3bf'}); text(250, 330, 'left', {al:'right', fs:14, col:'#9fb3bf'});
  text(300, 330, '● 0', {al:'left', fs:15, col:'#ff4b3a'}); text(350, 330, '● 1+', {al:'left', fs:15, col:'#ffc04a'}); text(410, 330, '● 2+', {al:'left', fs:15, col:'#2bc4e0'}); text(470, 330, '● 3+', {al:'left', fs:15, col:'#ff7af0'});
  // Doppler spectra
  const spec = (x, y, w, h, kind, lab) => {
    ctx.save(); ctx.fillStyle = '#05080a'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.moveTo(x, y + h * 0.7); ctx.lineTo(x + w, y + h * 0.7); ctx.stroke();
    for (let i = 0; i < w; i += 2) { const tt = t - (w - i) / w * 2.4, p = beat(tt); let v = kind === 'tri' ? artV(p) : kind === 'mono' ? 0.25 + 0.3 * Math.exp(-(((p - 0.24) / 0.18) ** 2)) : 0; v *= 0.9 + 0.1 * hash(i + Math.floor(t * 30));
      if (Math.abs(v) < 0.02) continue; const top = y + h * 0.7 - v * h * 0.5; const grd = ctx.createLinearGradient(0, top, 0, y + h * 0.7); grd.addColorStop(0, 'rgba(255,255,255,.95)'); grd.addColorStop(1, 'rgba(255,255,255,.15)'); ctx.fillStyle = grd; if (v > 0) ctx.fillRect(x + i, top, 2, y + h * 0.7 - top); else ctx.fillRect(x + i, y + h * 0.7, 2, -v * h * 0.5); }
    ctx.restore(); text(x + 4, y - 12, lab, {al:'left', fs:15, col:'#d8e6ee'});
  };
  if (worst) {
    const o = worst.s === 'R' ? 'L' : 'R', go = C.pulseGrade(worst.pl.k, o);
    spec(300, 40, 290, 110, go >= 2 ? 'tri' : go === 1 ? 'mono' : 'none', `${o === 'R' ? 'Right' : 'Left'} ${worst.pl.n.toLowerCase()}: ${go >= 2 ? 'triphasic (normal)' : go ? 'damped' : 'absent'}`);
    spec(300, 200, 290, 110, worst.g === 1 ? 'mono' : 'none', `${worst.s === 'R' ? 'Right' : 'Left'} ${worst.pl.n.toLowerCase()}: ${worst.g ? 'monophasic, damped' : 'no signal'}`);
  } else { spec(300, 40, 290, 110, 'tri', 'Doppler: triphasic in every limb'); const T2 = st.diff ? ['Pulses can be felt in every limb, but', 'the pressure differs: cuff both arms and a leg'] : ['Pulses are equal: the problem', 'is not a limb artery block']; text(445, 250, T2[0], {fs:15}); text(445, 274, T2[1], {fs:15}); }
  st._worst = worst;
}
// test views
let speckle = null;
function getSpeckle() { if (speckle) return speckle; const c = document.createElement('canvas'); c.width = 300; c.height = 170; const x = c.getContext('2d'), d = x.createImageData(300, 170); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() ** 2 * 150; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return speckle = c; }
// a real angiogram or a real CT slice for the vessel in this case, when there is one (../angio.js, ../realscan.js)
const REALV = [[/abdominal aorta/i, {aneur: 'abdominal aortic aneurysm', occl: 'leriche'}], [/superior mesenteric artery/i, {occl: 'acute mesenteric ischemia', sten: 'chronic mesenteric ischemia', dissect: 'sma dissection'}], [/(right|left) renal artery/i, {occl: 'SIDE renal artery occlusion', sten: 'SIDE renal artery stenosis'}], [/(right|left) (common|external) iliac artery/i, {occl: 'SIDE acute iliac occlusion', sten: 'SIDE iliac stenosis'}],
  [/(right|left) (internal|common) carotid/i, {occl: 'SIDE carotid occlusion', sten: 'SIDE carotid stenosis', dissect: 'SIDE carotid dissection'}], [/(right|left) middle cerebral/i, {occl: 'SIDE mca stroke', spasm: 'vasospasm'}], [/basilar/i, {occl: 'basilar occlusion', sten: 'basilar stenosis'}]];
function realAngio(st, c = cs) {
  if (st._ra !== undefined) return st._ra; const A = window.Angio; if (!A) return null; const nm = st.l ? S.vk[st.l.v]?.name || '' : '';
  let m = null; for (const [re, k] of REALV) { const q = nm.match(re); if (q && k[st.type]) { m = A.match(k[st.type].replace('SIDE', (q[1] || '').toLowerCase())); break; } } if (!m && c) m = A.match(c.title || c.t || c.n || ''); if (m) A.load(m.tree).catch(() => {}); return st._ra = m || null;
}
// a real slice chosen for the case itself; and cases whose first-line "test" is clinical, so no scan picture is shown
const CTBY = {sdhbridge:'ct|sdh', csdhemb:'ct|sdh', mca:'ct|infarct', hyperperf:'ct|head', rp:'ct|bleed', spontrp:'ct|bleed', wunderlich:'ct|bleed', saa:'ct|bleed', iliacan:'ct|bleed'};
const NOSCAN = /^(hypo|pph|postepi|ceahaem|zone2|iliacspine|bluetoe|calciphyl|aps|scitevar|extrav|raynaud|compart)$/;
function realCT(st) {
  if (cs && CTBY[cs.id] && window.RealScan) return window.RealScan.get(CTBY[cs.id]);
  const R = window.RealScan, nm = st.l ? S.vk[st.l.v]?.name || '' : '', ty = st.type, ti = String(cs && (cs.title || cs.t) || ''); if (!R) return null; let k = null;
  if (/aorta/i.test(nm)) { const ab = /abdom/i.test(nm); if (ty === 'aneur') k = ab ? (/rupture/i.test(ti) ? 'ct|aaar' : 'ct|aaa') : /descend/i.test(nm) ? 'ct|taa' : null; else if (ty === 'dissect' && !ab) k = /ascend/i.test(nm) || /type a/i.test(ti) ? 'ct|dissA' : 'ct|dissB'; }
  else if (/pulmonary (artery|trunk)/i.test(nm) && /occl|clotV/.test(ty)) k = 'ct|pe'; else if (/superior mesenteric artery/i.test(nm) && ty === 'occl') k = 'ct|isch';
  return k && R.get(k);
}
function drawTest(st, t) {
  const m = st.mod, ty = st.type, ven = st.kind === 'v', vname = st.l ? short(S.vk[st.l.v]?.name).toLowerCase() : 'vessel';
  if (m === 'list') {
    bg('#0c1418', '#040608'); title('Tests for this patient');
    const rows = []; for (const s of (st.list || [])) { const w = String(s).split(' '); let ln = ''; const part = []; for (const x of w) { if ((ln + ' ' + x).length > 58) { part.push(ln); ln = x; } else ln = ln ? ln + ' ' + x : x; } if (ln) part.push(ln); part.slice(0, 2).forEach((p, i) => rows.push([i ? '' : '•', p + (i === 1 && part.length > 2 ? ' …' : '')])); }
    const n = Math.min(rows.length, 9), k = clamp((t - 0.2) * 3, 0, n);
    for (let i = 0; i < n; i++) { if (i > k) break; const y = 58 + i * 30; if (rows[i][0]) text(26, y, '•', {al:'left', fs:18, col:'#ffd166'}); text(44, y, rows[i][1], {al:'left', fs:16, col:rows[i][0] ? '#e8eef5' : '#b8c6d0'}); }
    if (!n) text(300, 170, 'The diagnosis is made at the bedside', {fs:18});
    return;
  }
  if (m === 'duplex') {
    bg('#000', '#000'); ctx.drawImage(getSpeckle(), 0, 0, W, 200); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, 200);
    // vessel in B-mode, with a compression test for veins
    const press = ven ? 0.5 + 0.5 * Math.sin(t * 1.4) : 0, clot = ty === 'clotV' || ty === 'occl';
    const hgt = ven ? lerp(46, clot ? 40 : 4, press) : (ty === 'sten' || ty === 'compress' ? 24 : ty === 'spasm' ? 16 : 44);
    ctx.save(); ctx.fillStyle = 'rgba(230,230,230,.75)'; ctx.fillRect(40, 100 - hgt / 2 - 5, 520, 4); ctx.fillRect(40, 100 + hgt / 2 + 1, 520, 4); ctx.fillStyle = '#050505'; ctx.fillRect(40, 100 - hgt / 2, 520, hgt); if (clot) { ctx.fillStyle = 'rgba(120,120,120,.6)'; ctx.fillRect(140, 100 - hgt / 2 + 2, 260, hgt - 4); } ctx.restore();
    if (ty === 'aneur') { ctx.save(); ctx.fillStyle = '#050505'; ctx.beginPath(); ctx.ellipse(300, 100, 120, 70, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(150,150,150,.6)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(300, 100, 108, 58, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    // colour box
    const ph = beat(t), fl = ven ? (clot ? 0 : 0.6) : (ty === 'occl' ? 0 : artV(ph));
    ctx.save(); ctx.globalAlpha = 0.7; for (let x = 60; x < 540; x += 6) { if (fl < 0.05 && !(ty === 'sten' && x < 300)) break; const sten = (ty === 'sten' || ty === 'compress') && Math.abs(x - 300) < 60; ctx.fillStyle = sten ? (Math.floor(x / 6 + t * 20) % 2 ? '#ffe35a' : '#3ad0ff') : ven ? '#3a6aff' : '#ff3030'; ctx.fillRect(x, 100 - hgt / 2 + 2, 6, hgt - 4); } ctx.restore();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.5; ctx.strokeRect(50, 100 - Math.max(hgt, 50) / 2 - 8, 500, Math.max(hgt, 50) + 16);
    if (ven) { ctx.save(); ctx.fillStyle = '#dfe6ea'; ctx.fillRect(250, 6 + press * 14, 100, 16); ctx.restore(); text(300, 44 + press * 14, clot ? 'Probe presses: the vein will NOT collapse' : 'Probe presses: the vein collapses (no clot)', {fs:16, col:clot ? '#ffb347' : '#5fe08a', bg:'rgba(0,0,0,.75)'}); }
    // spectral trace
    ctx.fillStyle = '#05080a'; ctx.fillRect(0, 206, W, 134); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(W, 300); ctx.stroke();
    const psv = ty === 'sten' ? 340 : ty === 'occl' ? 0 : 95;
    for (let i = 0; i < W; i += 2) { const p = beat(t - (W - i) / W * 2.6); let v = ven ? (clot ? 0 : 0.25 + 0.1 * Math.sin((t - (W - i) / W * 2.6) * 1.3)) : ty === 'occl' ? 0 : ty === 'spasm' ? 0.18 + 0.25 * Math.exp(-(((p - 0.24) / 0.18) ** 2)) : ty === 'sten' ? 0.5 + 0.9 * Math.exp(-(((p - 0.18) / 0.12) ** 2)) : artV(p); if (Math.abs(v) < 0.02) continue; const top = 300 - v * 70; ctx.fillStyle = 'rgba(255,255,255,.8)'; v > 0 ? ctx.fillRect(i, top, 2, 300 - top) : ctx.fillRect(i, 300, 2, -v * 70); }
    text(10, 222, ven ? (clot ? 'No flow, no compression: DVT' : 'Phasic venous flow') : ty === 'occl' ? 'No flow: occluded' : ty === 'spasm' ? 'Thin vessel, damped low flow: vasospasm' : ty === 'sten' ? `PSV ${psv} cm/s: severe stenosis (>70%)` : 'PSV 95 cm/s, triphasic', {al:'left', fs:17, col:'#ffd166', bg:'rgba(0,0,0,.8)'});
    text(10, 190, 'Duplex ultrasound: ' + vname, {al:'left', fs:15, w:700, col:'#9fd8ea', bg:'rgba(6,12,18,.8)'}); return;
  }
  if (m === 'dsa') {
    const ra = realAngio(st); if (ra) { const A = window.Angio, u = (st.tt || 0) % A.CYC, n = Math.floor((st.tt || 0) / A.CYC), T = A.TREES[ra.tree]; A.paint(ctx, 0, 0, W, H, {...A.strip(ra), t: u, clock: st.tt, open: !!ra.open && n % 2 === 1, names: LAB, fs: 15, yaw: (ra.yaw ?? T.yaw) + Math.sin((st.tt || 0) * .35) * .3, res: 460}); text(10, 18, (n % 2 && ra.open ? 'After treatment' : 'Angiogram') + ', arteries from a real scan', {al: 'left', fs: 16, col: '#202020'}); return; }
    ctx.fillStyle = '#d8d8d4'; ctx.fillRect(0, 0, W, H); const fill = clamp((t % 5) / 2.2);
    const path = u => [lerp(40, 560, u), 170 + Math.sin(u * 3) * 30];
    ctx.save(); ctx.strokeStyle = '#151515'; ctx.lineCap = 'round';
    const cut = ty === 'occl' || ty === 'clotV' ? 0.5 : 1;
    for (let k = 0; k <= 60 * Math.min(fill, cut); k++) { const u = k / 60, p = path(u); let w = 24; if (ty === 'sten' || ty === 'compress' || ty === 'spasm') w *= 1 - 0.7 * Math.exp(-(((u - 0.5) / 0.06) ** 2)); if (ty === 'aneur') w *= 1 + 2.4 * Math.exp(-(((u - 0.5) / 0.1) ** 2)); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...path(Math.max(0, u - 1 / 60))); ctx.lineTo(...p); ctx.stroke(); }
    if (fill > 0.3) for (let b = 0; b < 4; b++) { const u0 = 0.15 + b * 0.22; if (u0 > Math.min(fill, cut)) continue; const p = path(u0); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(p[0] + 40, p[1] + (b % 2 ? 70 : -70)); ctx.stroke(); }
    if (ty === 'bleed' && fill > 0.6) { ctx.fillStyle = 'rgba(20,20,20,.6)'; ctx.beginPath(); ctx.ellipse(310, 110, 40 * fill, 22 * fill, 0.3, 0, TAU); ctx.fill(); }
    if (cut < 1 && fill > 0.5) { ctx.restore(); text(320, 300, 'Abrupt cut-off: no contrast beyond the block', {fs:17, col:'#202020'}); }
    else ctx.restore();
    text(10, 18, 'Angiogram (digital subtraction): ' + vname, {al:'left', fs:16, col:'#202020'}); return;
  }
  if (m === 'abi') {
    bg('#0c1418', '#040608'); const q = clamp(st.q ?? 0.6, 0, 1); const arm = 140, ank = Math.round(arm * (st.abi || lerp(0.35, 1.1, q))); const abi = ank / arm;
    text(150, 70, `Arm systolic ${arm}`, {fs:22}); text(150, 120, `Ankle systolic ${ank}`, {fs:22});
    text(150, 190, `ABI = ${abi.toFixed(2)}`, {fs:34, col:abi < 0.9 || abi > 1.4 ? '#ffb347' : '#5fe08a'});
    const band = [[1.4, '>1.4 non-compressible (calcified)'], [1.0, '1.0–1.4 normal'], [0.9, '0.9–1.0 borderline'], [0.5, '0.5–0.9 PAD (claudication)'], [0, '<0.5 severe, limb at risk']];
    band.forEach(([v, s], i) => text(440, 60 + i * 44, s, {fs:16, col:(abi >= v && (i === 0 || abi < band[i - 1][0])) ? '#ffd166' : '#8fa2ad', bg:'rgba(6,12,18,.8)'}));
    const ph = beat(t); ctx.save(); ctx.fillStyle = '#2a3a46'; ctx.fillRect(60, 250, 180, 34); ctx.fillStyle = '#5ad0ff'; ctx.fillRect(60, 250, 180 * (0.5 + 0.5 * Math.sin(t)), 34); ctx.restore(); text(150, 300, 'Cuff and hand-held Doppler', {fs:15, col:'#9fb3bf'});
    title('Ankle-brachial index'); return;
  }
  // CT angiogram axial slice: a real one when there is one for this vessel
  const rc = realCT(st); if (rc && rc.cv) { bg('#000', '#000'); const k = H / 300, dx = W / 2 - 210 * k, dy = H / 2 - 205 * k; ctx.drawImage(rc.cv, dx, dy, 420 * k, 420 * k); const X = dx + rc.fx * k, Y = dy + rc.fy * k; const SM = window.SCANMARK; if (SM) { const ol = rc.cv.ol; SM.outline(ctx, ol, x => dx + x * k, y => dy + y * k, {lw: 2.2, off: -t * 10}); const e = ol && ol.length ? SM.edge(ol, 420, 60) : null; SM.arrow(ctx, Math.min(W - 20, X + 120), Math.max(40, Y - 70), e ? dx + e[0] * k : X, e ? dy + e[1] * k : Y, {lw: 2.6}); SM.letter(ctx, 'R', dx + 22 * k, H / 2, 17); SM.letter(ctx, 'L', dx + 398 * k, H / 2, 17); } else { ctx.save(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X, Y, 34, 0, TAU); ctx.stroke(); ctx.restore(); } text(W / 2, H - 16, rc.lab, {fs: 15, col: '#ffe3a0', bg: 'rgba(0,0,0,.75)'}); text(10, 18, rc.src ? 'CT, real scan' : 'CT, real scan, finding added', {al: 'left', fs: 15, col: '#c6d4de', bg: 'rgba(0,0,0,.6)'}); return; }
  bg('#000', '#000'); ctx.save(); ctx.fillStyle = '#5a5a5a'; ctx.beginPath(); ctx.ellipse(300, 180, 250, 150, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#3c3c3c'; ctx.beginPath(); ctx.ellipse(300, 180, 236, 136, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e8e8e8'; ctx.beginPath(); ctx.ellipse(300, 268, 40, 32, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#7a7a7a'; ctx.beginPath(); ctx.arc(300, 268, 16, 0, TAU); ctx.fill();
  const cx = 290, cy = 200; const fill = clamp((t % 6) / 2);
  const lumR = 26, con = `rgba(250,250,250,${0.3 + 0.7 * fill})`;
  if (ty === 'aneur') { ctx.fillStyle = '#8a8a8a'; ctx.beginPath(); ctx.arc(cx, cy, 70, 0, TAU); ctx.fill(); ctx.fillStyle = con; ctx.beginPath(); ctx.arc(cx + 12, cy - 6, 32, 0, TAU); ctx.fill(); ctx.restore(); label(470, 60, 'Mural clot in the sac', cx - 50, cy + 20); label(140, 50, 'Contrast in the lumen', cx + 12, cy - 6); }
  else if (ty === 'dissect') { ctx.fillStyle = con; ctx.beginPath(); ctx.arc(cx, cy, 40, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(170,170,170,1)'; ctx.beginPath(); ctx.arc(cx, cy, 40, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 40, cy + 3); ctx.quadraticCurveTo(cx, cy - 10, cx + 40, cy - 3); ctx.stroke(); ctx.restore(); label(470, 60, 'Intimal flap', cx + 10, cy - 6); label(130, 60, 'False lumen fills late', cx - 10, cy - 24); }
  else if (ty === 'occl' || ty === 'clotV') { ctx.fillStyle = '#6a6a6a'; ctx.beginPath(); ctx.arc(cx, cy, lumR, 0, TAU); ctx.fill(); ctx.restore(); label(470, 60, 'No contrast: filling defect', cx, cy); }
  else if (ty === 'bleed') { ctx.fillStyle = con; ctx.beginPath(); ctx.arc(cx, cy, lumR, 0, TAU); ctx.fill(); ctx.fillStyle = '#7e7e7e'; ctx.beginPath(); ctx.ellipse(cx + 80, cy - 30, 70, 46, 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(250,250,250,${0.8 * fill})`; ctx.beginPath(); ctx.ellipse(cx + 50, cy - 18, 14 + 20 * fill, 8 + 6 * fill, 0.4, 0, TAU); ctx.fill(); ctx.restore(); label(480, 60, 'Contrast blush: active bleeding', cx + 52, cy - 18); label(130, 60, 'Hematoma', cx + 90, cy - 50); }
  else if (ty === 'sten' || ty === 'compress' || ty === 'spasm') { ctx.fillStyle = '#e6e0c0'; ctx.beginPath(); ctx.arc(cx, cy, lumR, 0, TAU); ctx.fill(); ctx.fillStyle = con; ctx.beginPath(); ctx.arc(cx + 9, cy - 8, 9, 0, TAU); ctx.fill(); ctx.restore(); label(470, 60, 'Narrowed lumen', cx + 9, cy - 8); }
  else { ctx.fillStyle = con; ctx.beginPath(); ctx.arc(cx, cy, lumR, 0, TAU); ctx.fill(); ctx.restore(); }
  title('CT angiogram: slice through the ' + vname);
}
function drawTxScene(st, t) {
  const c = st.cat, fx = st.fxv;
  if (c === 'support' || (!st.l && c !== 'fasc')) { const v = st.vit || {}, w = st.vit2 || v, k = fx; drawMonitor({hr:Math.round(lerp(v.hr, w.hr, k)), sbp:Math.round(lerp(v.sbp, w.sbp, k)), dbp:Math.round(lerp(v.dbp, w.dbp, k)), spo2:Math.round(lerp(v.spo2, w.spo2, k)), rr:Math.round(lerp(v.rr, w.rr, k)), t:v.t, lac:+lerp(v.lac || 1, w.lac || 1, k).toFixed(1), uop:Math.round(lerp(v.uop || 40, w.uop || 40, k))}, t); return; }
  if (c === 'fasc') { bg('#160c10', '#050304'); const open = ease(clamp((st.tt - 1) / 3)); ctx.save(); ctx.strokeStyle = '#e9e2cf'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(300, 180, 230 + 30 * open, 120 + 26 * open, 0, 0, TAU); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; ctx.save(); ctx.fillStyle = '#a8433d'; ctx.beginPath(); ctx.ellipse(300 + Math.cos(a) * 110 * (1 + open * 0.15), 180 + Math.sin(a) * 55, 90 + 12 * open, 44 + 8 * open, a, 0, TAU); ctx.fill(); ctx.restore(); }
    if (open > 0.1) { ctx.save(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(70, 180); ctx.lineTo(110, 180); ctx.moveTo(490, 180); ctx.lineTo(530, 180); ctx.stroke(); ctx.restore(); }
    text(300, 22, `Compartment pressure ${Math.round(lerp(55, 12, open))} mmHg`, {fs:19, col:open > 0.6 ? '#5fe08a' : '#ffb347', bg:'rgba(6,12,18,.85)'}); title(''); return; }
  if (['ct', 'duplex', 'abi', 'dsa'].includes(c)) return drawTest({...st, mod:c}, t);
  const ty = st.type, healed = st.fx ? ease(clamp((fx - 0.55) / 0.4)) : 0;
  const o = {type:ty, kind:st.kind, g:1, labels:LAB, mode:'tx', cat:c, fx, cath:c === 'lysis' && /cdt/.test(st.t), open:0, clear:0, flow:1};
  if (['endo', 'relax', 'press', 'graft', 'cea'].includes(c)) o.open = (c === 'press' ? 0 : healed);
  if (c === 'graft' && ty === 'dissect') o.open = healed;
  if (['lysis', 'retrieve'].includes(c)) { o.clear = healed; if (ty === 'sten') o.open = healed * 0.5; if (ty === 'occl') o.clear = healed; }
  if (c === 'cea') o.open = healed;
  if (c === 'bypass') o.g = 1;
  if (c === 'coil' && ty === 'aneur') o.flow = 1 - healed * 0.7;
  if ((c === 'repair' || c === 'press') && ty === 'bleed') o.open = healed;
  if (c === 'anticoag') o.g = ty === 'clotV' || ty === 'occl' ? 1 - healed * 0.12 : 1;
  if (ty === 'none') o.type = 'sten';
  drawVessel(o, t, st._dt || 0.016);
}

// ---------------- 3D follow ----------------
let saved = null;
function save3D() { if (saved) return; saved = {les:S.les.map(l => l._full ? l._full.slice() : null), hl:[...S.hl], pulses:!!S.showPulses}; }
function restore3D() {
  if (!saved) return; S.les.forEach((l, i) => { if (l._full && saved.les[i]) l._full = saved.les[i]; });
  if (!saved.pulses && S.showPulses) C.showPulses(false); window.PulseSite?.hide(); saved = null;
}
function lesionScale(k) { if (!saved) return; S.les.forEach((l, i) => { if (l._full && saved.les[i]) l._full = saved.les[i].map(x => x * Math.max(0.04, k)); }); }
function flyNear(p, dist) {
  const X = window.__X3D; if (!X) return; const cam = X.camera.position.clone(), tg = X.controls.target.clone(); const dir = cam.sub(tg).normalize();
  // when the panel covers part of the 3D view, aim beside it so the target is not hidden
  let f = 0; const sg = document.getElementById('stage');
  if (sg && pan && innerWidth > 640) { const a = sg.getBoundingClientRect(), b = pan.getBoundingClientRect(); if (b.right > a.left && b.left < a.left + a.width * 0.5) { const free = (Math.max(a.left, b.right) + a.right) / 2; f = (free - (a.left + a.width / 2)) / a.width; } }
  const right = new X.camera.position.constructor().setFromMatrixColumn(X.camera.matrixWorld, 0);
  const halfW = Math.tan((X.camera.fov || 40) * Math.PI / 360) * dist * (X.camera.aspect || 1.5);
  const tgt = p.clone().sub(right.multiplyScalar(f * 2 * halfW));
  const pos = tgt.clone().add(dir.multiplyScalar(dist)); C.flyTo(tgt.toArray(), pos.toArray(), 900);
}
function lesionDist(l) { const ob = S.vk[l.v]; const r = ob && ob.R ? ob.R[0] : 0.4; return clamp(10 + r * 14, 10, 34); }
function camFor(st) {
  if (!follow || !cs) return; const c = cs, l = st.l || mainLesion(c);
  window.PulseSite?.hide();
  if (st.cam === 'focus') { if (!UI.focusProblem || !UI.focusProblem()) UI.goView && UI.goView(c.view || 'body'); return; }
  if (st.cam === 'lesion' && l) { if (!UI.focus) UI.focusProblem && UI.focusProblem(); setTimeout(() => flyNear(C.vPoint(l.v, l.u), lesionDist(l)), UI.focus ? 0 : 950); C.setHighlight(c.hl || [l.v]); return; }
  if (st.cam === 'pulse') {
    if (!S.showPulses) C.showPulses(true);
    // worst pulse: lowest grade
    let best = null; for (const r of S.pulseMarks) { const g = C.pulseGrade(r.userData.pulse.k, r.userData.pulse.side); if (g < 2 && (!best || g < best.g)) best = {r, g}; }
    if (best) { if (UI.focus) UI.unfocus && UI.unfocus(true); const q = best.r.position; setTimeout(() => { flyNear(q.clone(), 15); window.PulseSite?.show(best.r.userData.pulse.k, best.r.userData.pulse.side, false); }, 60); }
  }
}

// ---------------- panel ----------------
let pan = null, cv = null, steps = [], cur = 0, stT = 0, raf = 0, paused = false, follow = true, autoAdv = false, lastNow = 0, cs = null, SIM = null, C = null, S = null, UI = null;
function css() {
  if (document.getElementById('vstpcss')) return;
  const s = document.createElement('style'); s.id = 'vstpcss';
  s.textContent = `#vstp{position:fixed;z-index:60;left:12px;top:64px;width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 80px);display:none;flex-direction:column;background:#0e1a22;color:#e6eef4;border:1px solid #2bc4e0;border-radius:12px;box-shadow:0 10px 34px rgba(0,0,0,.6);font:14px/1.45 system-ui,-apple-system,sans-serif;overflow:hidden}
#vstp.on{display:flex}#vstp .vh{display:flex;align-items:center;gap:6px;padding:7px 9px;background:#13222d;border-bottom:1px solid #253542;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}
#vstp .vh b{flex:1;min-width:0;font-size:14px;overflow-wrap:anywhere}#vstp .vh button{background:#1c2f3b;color:#e6eef4;border:1px solid #33505f;border-radius:7px;min-width:32px;min-height:30px;font-size:15px;cursor:pointer}
#vstp .vb{overflow:auto;padding:8px 10px 6px;flex:1;min-height:0;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}#vstp canvas{width:100%;aspect-ratio:600/340;display:block;border-radius:8px;background:#000;touch-action:manipulation;cursor:pointer}
#vstp .vdots{display:flex;flex-wrap:wrap;gap:4px;margin:7px 0 4px}#vstp .vdots button{min-width:28px;min-height:28px;border-radius:14px;border:1px solid #33505f;background:#13222d;color:#cfe3ec;font-size:13px;cursor:pointer;padding:0 6px}
#vstp .vdots button.on{background:#2bc4e0;color:#04141b;border-color:#2bc4e0;font-weight:700}#vstp .vdots button.done{background:#1b3a46}
#vstp h3{margin:6px 0 4px;font-size:16px;color:#9fe6f5;overflow-wrap:anywhere}#vstp .vtx{font-size:14px}#vstp .vtx p{margin:4px 0}#vstp .vtx ul{margin:4px 0;padding-left:18px}#vstp .vtx li{margin:3px 0}
#vstp .vc{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:7px 9px;border-top:1px solid #253542;background:#0b151c}#vstp .vc button{background:#1c2f3b;color:#e6eef4;border:1px solid #33505f;border-radius:8px;min-height:34px;padding:0 11px;font-size:14px;cursor:pointer}
#vstp .vc button.pri{background:#2bc4e0;color:#04141b;border-color:#2bc4e0;font-weight:700}#vstp .vc label{display:flex;align-items:center;gap:4px;font-size:13px;color:#b8cbd6}
#vstp .vrz{position:absolute;right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#2bc4e0 50%)}
#vstp.min .vb,#vstp.min .vc,#vstp.min .vrz{display:none}
.stepgo{margin:0 0 8px;padding:.35em .8em;font-size:.9em;background:#2bc4e0!important;color:#04141b!important;border-color:#2bc4e0!important;font-weight:700}
@media (max-width:640px){#vstp{left:6px!important;right:6px!important;width:auto!important;top:auto!important;bottom:6px;max-height:62vh}#vstp .vh b{font-size:13px}}
html.cwsplit #vstp.cwdock{left:0!important;right:0!important;top:var(--cwtop)!important;bottom:0!important;width:auto!important;max-height:none!important;border-radius:0;z-index:9995;overflow-y:auto}`;
  document.head.appendChild(s);
}
function makePanel() {
  css(); pan = document.createElement('div'); pan.id = 'vstp'; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', 'Step by step');
  pan.innerHTML = `<div class="vh"><b class="vt">Step by step</b><button class="vlb" title="Labels in the animation on or off" aria-label="Animation labels">🏷</button><button class="vmn" aria-label="Minimize">–</button><button class="vx" aria-label="Close">✕</button></div>
  <div class="vb"><canvas width="600" height="340" title="Tap to replay this step"></canvas><div class="vdots"></div><h3 class="vst"></h3><div class="vtx"></div></div>
  <div class="vc"><button class="vpr">◀ Back</button><button class="vpl" aria-label="Pause">⏸</button><button class="vnx pri">Next ▶</button><label title="The 3D model flies to each step"><input type="checkbox" class="vfo" checked> 3D follows</label><label title="Move to the next step by itself"><input type="checkbox" class="vau"> Auto</label></div><div class="vrz" aria-hidden="true"></div>`;
  document.body.appendChild(pan); cv = pan.querySelector('canvas'); ctx = cv.getContext('2d');
  const q = s => pan.querySelector(s);
  q('.vx').onclick = close; q('.vmn').onclick = () => pan.classList.toggle('min');
  q('.vlb').onclick = () => { LAB = !LAB; q('.vlb').style.opacity = LAB ? 1 : 0.5; };
  q('.vpr').onclick = () => go(cur - 1); q('.vnx').onclick = () => go(cur + 1);
  q('.vpl').onclick = () => { paused = !paused; q('.vpl').textContent = paused ? '▶' : '⏸'; q('.vpl').setAttribute('aria-label', paused ? 'Play' : 'Pause'); };
  q('.vfo').onchange = e => { follow = e.target.checked; if (follow) camFor(steps[cur]); else if (window.Walk3D) window.Walk3D.stop(); };
  q('.vau').onchange = e => { autoAdv = e.target.checked; };
  cv.onclick = () => { stT = 0; initParts(90); };
  // drag and resize
  const hd = q('.vh'); let d = null;
  hd.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = pan.getBoundingClientRect(); d = [e.clientX - r.left, e.clientY - r.top]; hd.setPointerCapture(e.pointerId); });
  hd.addEventListener('pointermove', e => { if (!d) return; pan.style.left = clamp(e.clientX - d[0], 0, innerWidth - 80) + 'px'; pan.style.top = clamp(e.clientY - d[1], 0, innerHeight - 40) + 'px'; pan.style.right = 'auto'; pan.style.bottom = 'auto'; pan.dataset.moved = 1; });
  hd.addEventListener('pointerup', () => { d = null; });
  const rz = q('.vrz'); let r0 = null;
  rz.addEventListener('pointerdown', e => { const r = pan.getBoundingClientRect(); r0 = [e.clientX, e.clientY, r.width, r.height]; rz.setPointerCapture(e.pointerId); e.preventDefault(); });
  rz.addEventListener('pointermove', e => { if (!r0) return; pan.style.width = clamp(r0[2] + e.clientX - r0[0], 280, innerWidth - 10) + 'px'; pan.style.maxHeight = 'none'; pan.style.height = clamp(r0[3] + e.clientY - r0[1], 200, innerHeight - 10) + 'px'; });
  rz.addEventListener('pointerup', () => { r0 = null; });
}
function go(i) {
  if (!steps.length) return; i = clamp(i, 0, steps.length - 1); cur = i; stT = 0; const st = steps[i];
  const q = s => pan.querySelector(s);
  q('.vt').textContent = `${cs.n}: step ${i + 1} of ${steps.length}`;
  q('.vst').textContent = `${i + 1}. ${st.t}`;
  q('.vtx').innerHTML = (st.txt ? `<p>${st.txt.includes('<b>') ? st.txt : esc(st.txt)}</p>` : '') + (st.list && st.list.length ? `<ul>${st.list.filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
  q('.vdots').innerHTML = steps.map((s, j) => `<button class="${j === i ? 'on' : j < i ? 'done' : ''}" title="${esc(s.t)}" aria-label="Step ${j + 1}: ${esc(s.t)}">${j + 1}</button>`).join('');
  [...q('.vdots').children].forEach((b, j) => b.onclick = () => go(j));
  q('.vpr').disabled = i === 0; q('.vnx').textContent = i === steps.length - 1 ? '✓ Done' : 'Next ▶';
  q('.vnx').onclick = i === steps.length - 1 ? close : () => go(cur + 1);
  q('.vb').scrollTop = 0;
  // downstream perfusion for the scene, read from the live model
  if (st.l) { const ob = S.vk[st.l.v]; try { st.q = clamp(C.minFlow(st.l.v, st.l.u)); } catch (e) { st.q = 0.3; } st.cong = 0.8; }
  if (st.anim === 'vessel' || st.anim === 'tx') initParts(90);
  lesionScale(st.k === 'mech' ? 0.05 : st.k === 'out' ? 1 : 1);
  camFor(st);
  // the shared 3D stage plays the step at the lesion (walk3d.js)
  try { if (follow && window.Walk3D) window.Walk3D.step({t: st.t, sy: {k: i === 0 ? 'wide' : st.anim === 'tx' || st.k === 'tx' ? 'tx' : st.k === 'mech' ? 'cause' : i === steps.length - 1 ? 'after' : /test|imaging|scan|doppler|exam/i.test(st.t) ? 'test' : 'organ'}}, i, steps.length, cs.n); } catch (e) {}
}
function frame(now) {
  raf = requestAnimationFrame(frame); if (!pan || !pan.classList.contains('on') || pan.classList.contains('min')) return;
  const dt = Math.min(0.1, (now - (lastNow || now)) / 1000); lastNow = now; if (!paused) stT += dt;
  const st = steps[cur]; if (!st) return;
  // size the canvas to its box
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), cw = Math.round(r.width * dpr), ch = Math.round(r.height * dpr);
  if (cw > 0 && (cv.width !== cw || cv.height !== ch)) { cv.width = cw; cv.height = ch; }
  ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  const t = performance.now() / 1000 * (paused ? 0 : 1) + (paused ? (st._tp ||= performance.now() / 1000) : 0); if (!paused) st._tp = 0;
  HR = (cs.v && cs.v.hr) || 76; st.tt = stT; st._dt = paused ? 0 : dt;
  try {
    if (st.anim === 'own') { ctx.save(); ctx.scale(W / 640, H / 363); st.draw(ctx, 640, 363, t); ctx.restore(); }
    else if (st.anim === 'monitor') drawMonitor(st.vit, t);
    else if (st.anim === 'route') drawRoute(st, t);
    else if (st.scene && ['vessel', 'down', 'tx'].includes(st.anim) && drawOwn(st, t)) { if (st.anim === 'tx' && follow && st.scene === 'valve') { const [a, b] = st.frac; lesionScale(1 - lerp(a, b, ease(clamp((stT - 0.6) / 5))) * 0.96); } }
    else if (st.anim === 'vessel') { const g = ease(clamp(stT / 5)); drawVessel({type:st.type, kind:st.kind, g, labels:LAB, embolus:st.type === 'clotV' && g > 0.95, compName:compName(cs)}, t, paused ? 0 : dt); if (follow) lesionScale(0.05 + 0.95 * g); }
    else if (st.anim === 'down') { if (st.type === 'clotV' || (st.dk === 'cong' && lesType(st.l) === 'clotV')) {} drawDown(st, t); }
    else if (st.anim === 'pulses') drawPulses(st, t);
    else if (st.anim === 'test') drawTest(st, t);
    else if (st.anim === 'tx') { st.fxv = ease(clamp((stT - 0.6) / 5)); drawTxScene(st, t); if (follow && st.fx) { const [a, b] = st.frac; lesionScale(1 - lerp(a, b, st.fxv) * 0.96); } }
  } catch (e) { ctx.setTransform(1, 0, 0, 1, 0, 0); console.warn('vsteps', e); }
  if (autoAdv && !paused && stT > 9 + ((st.txt || '').length + (st.list || []).join('').length) * 0.025 && cur < steps.length - 1) go(cur + 1);
}
function compName(c) {
  const s = [c.story, ...(c.find || [])].join(' ');
  for (const [re, n] of [[/median arcuate/i, 'Median arcuate ligament'], [/superior mesenteric artery|\bSMA\b/i, 'SMA pressing on the vein'], [/right common iliac artery|iliac artery/i, 'Right common iliac artery'], [/gastrocnemius/i, 'Gastrocnemius muscle'], [/cervical rib|first rib|scalene/i, 'Rib and scalene muscle'], [/uterus|pregnan/i, 'Pregnant uterus'], [/tumou?r|mass|cancer|lymphoma/i, 'Tumor'], [/hematoma|hematoma/i, 'Hematoma'], [/compartment/i, 'Swollen compartment']]) if (re.test(s)) return n;
  return 'Structure pressing on it';
}
function open(c) {
  SIM = window.__sim; if (!SIM || !c) return; C = SIM.C; S = C.S; UI = SIM.UI;
  if (!pan) makePanel();
  if (UI.caseId !== c.id && UI.loadCase) UI.loadCase(c.id);
  restore3D(); cs = UI.case || c; steps = build(cs); save3D();
  pan.classList.add('on'); pan.classList.remove('min'); document.getElementById('look')?.classList.remove('on');
  if (innerWidth > 640) { const sg = document.getElementById('stage'); if (sg && !pan.dataset.moved) { const r = sg.getBoundingClientRect(); pan.style.left = (r.left + 10) + 'px'; pan.style.top = (r.top + 56) + 'px'; } }
  // phones held upright: 3D body on the top part of the screen, this box on the rest
  try { const SP = window.CWSPLIT; if (SP && SP.phone()) { SP.unpin(); if (SP.pin(pan, {mode: 'walk'})) pan.classList.add('cwdock'); } } catch (e) {}
  go(0); if (!raf) raf = requestAnimationFrame(frame);
}
function close() { try { window.CWSPLIT && window.CWSPLIT.unpin('walk'); } catch (e) {} if (pan) pan.classList.remove('on', 'cwdock'); restore3D(); try { window.Walk3D && window.Walk3D.stop(); } catch (e) {} if (raf) { cancelAnimationFrame(raf); raf = 0; } lastNow = 0; }
document.addEventListener('case', e => { if (pan && pan.classList.contains('on') && (!e.detail || e.detail.id !== cs?.id)) close(); });
window.VSteps = {open, close, steps:() => steps, go:i => go(i), cur:() => cur};
// deep link: ?steps=<case id>
const qs = new URLSearchParams(location.search).get('steps');
if (qs) { const w = () => { if (window.ready && window.__sim) { const UIx = window.__sim.UI; UIx.loadCase && UIx.loadCase(qs); setTimeout(() => open(UIx.case), 300); } else setTimeout(w, 300); }; w(); }
})();

// labels on the real lesions of the 3D body while Step by step plays (drawn by ../walkact.js)
{ const SAY = {occl:'Blocked: little or no blood gets past this point', sten:'Narrowed: less blood gets through', aneur:'Aneurysm: the wall is weak and bulges outward', dissect:'Dissection: blood has split the layers of the wall',
    clot:'Clot inside the vessel', clotA:'Clot blocking the artery', bleed:'Bleeding from the vessel', spasm:'Spasm: the vessel wall has clamped down', dil:'Widened vessel', comp:'Squeezed from the outside', compress:'Squeezed from the outside', rev:'Blood flows backward here'};
  window.__WALKACT = {labels:() => { const X = window.__X3D, S0 = X && X.S, out = []; if (!S0 || !S0.les) return out; const seen = new Set();
    for (const l of S0.les) { const ob = S0.vk[l.v], say = l.say || (l.t === 'aneur' && /^(gsv|ssv|perfv)/.test(l.v) ? 'Varicose vein: stretched, its valves leak' : SAY[l.t]); if (!ob || !say || !ob.P || seen.has(l.v + l.t)) continue; seen.add(l.v + l.t);
      const c = Math.round((l.u || 0) * (ob.n - 1)), p = new X.THREE.Vector3(ob.P[c * 3], ob.P[c * 3 + 1], ob.P[c * 3 + 2]);
      out.push({name:ob.name || 'Vessel', say, col:/clot|occl/.test(l.t) ? '#b48aff' : '#ff6a5a', at:() => (ob.mesh ? ob.mesh.localToWorld(p.clone()) : p)}); }
    return out; }}; }
