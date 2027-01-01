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
import('./tx.js?v=1032').then(m => { TX = m.TX || {}; }).catch(() => {});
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
    if (window.CutStep) st.push({k:'cut', t:'Cut through at the problem', txt:cutSay(c, l) + ' ' + window.CutStep.key(cutKey(c, l)), anim:'cut3d', l, cam:'cut'});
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
// the drawing kit shared with "What's happening" (cellview.js): real cells, clots and tissue. FX: this picture gets the tissue finish; words wait until it is done
let K = null, FX = false, WAIT = [];
const kd = f => { if (!K) return; ctx.save(); ctx.scale(.6, .6); try { f(K); } finally { ctx.restore(); } };
const tissue = () => { FX = !!(K && window.TissueFX && window.TissueFX.on); };
const sheet = {}, cached = (key, w, h, draw) => { let c = sheet[key]; if (!c) { c = sheet[key] = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); } return c; };
// packed fat cells and collagen around a vessel
const fatCv = () => cached('fat', 1200, 680, (d, w, h) => { d.fillStyle = '#3a2416'; d.fillRect(0, 0, w, h);
  for (let j = 0; j < 9; j++) for (let i = 0; i < 15; i++) { const x = i * 86 + (j % 2) * 43 + (hash(i + j * 17) - .5) * 30, y = j * 78 + (hash(i * 3 + j) - .5) * 26, R = 44 + hash(i * 7 + j * 5) * 10, n = 9; d.beginPath(); for (let q = 0; q <= n; q++) { const a = q / n * TAU, rr = R * (.93 + .12 * hash(q % n + i * 13 + j * 7)); q ? d.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .92) : d.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .92); } d.closePath(); const g = d.createRadialGradient(x - R * .3, y - R * .35, 3, x, y, R); g.addColorStop(0, '#d8b068'); g.addColorStop(.75, '#b08440'); g.addColorStop(1, '#7a5426'); d.fillStyle = g; d.fill(); d.strokeStyle = '#e4c890'; d.lineWidth = 2.5; d.lineJoin = 'round'; d.stroke(); const a = hash(i + j) * TAU; d.fillStyle = '#5a3070'; d.beginPath(); d.ellipse(x + Math.cos(a) * R * .86, y + Math.sin(a) * R * .8, 8, 4, a + 1.57, 0, TAU); d.fill(); }
  d.lineCap = 'round'; for (let i = 0; i < 40; i++) { const x = hash(i) * w, y = hash(i * 3) * h; d.strokeStyle = i % 3 ? 'rgba(236,206,186,.35)' : 'rgba(168,40,48,.6)'; d.lineWidth = i % 3 ? 2 : 3; d.beginPath(); d.moveTo(x, y); d.bezierCurveTo(x + 60, y + 30 * (hash(i + 5) - .5), x + 110, y + 60 * (hash(i + 7) - .5), x + 180, y + 40 * (hash(i + 9) - .5)); d.stroke(); }
  d.fillStyle = 'rgba(16,8,8,.42)'; d.fillRect(0, 0, w, h); });
// clot: packed red cells in a fibrin net; pathFn makes the outline
const clotCv = () => cached('clot', 900, 520, (d, w, h) => { d.fillStyle = '#4a0a12'; d.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const X = hash(i) * w, Y = hash(i * 3 + 1) * h, r = 11 + hash(i * 7) * 5, g = d.createRadialGradient(X, Y, 1, X, Y, r); g.addColorStop(0, '#6a0e18'); g.addColorStop(.55, '#a01c28'); g.addColorStop(1, '#540a14'); d.fillStyle = g; d.beginPath(); d.ellipse(X, Y, r, r * (.55 + hash(i * 5) * .45), hash(i * 9) * 3, 0, TAU); d.fill(); d.strokeStyle = 'rgba(30,2,8,.5)'; d.lineWidth = 1; d.stroke(); } for (let i = 0; i < 170; i++) { d.strokeStyle = `rgba(244,220,196,${.16 + hash(i) * .3})`; d.lineWidth = .8 + hash(i * 3) * 1.6; const X = hash(i) * w, Y = hash(i * 5) * h; d.beginPath(); d.moveTo(X, Y); d.quadraticCurveTo(X + (hash(i * 2) - .5) * 180, Y + (hash(i * 4) - .5) * 120, X + (hash(i * 6) - .5) * 260, Y + (hash(i * 8) - .5) * 180); d.stroke(); } });
function clotFill(pathFn, ox = 0, oy = 0) { ctx.save(); pathFn(); ctx.fillStyle = '#5a0a14'; ctx.fill(); ctx.save(); ctx.clip(); ctx.drawImage(clotCv(), ox - 30, oy - 20, 600, 347); ctx.restore(); pathFn(); ctx.strokeStyle = 'rgba(255,190,170,.45)'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore(); }
// a vessel cut across: coat, muscle in rings with its nuclei, elastic line and lining
function ring(x, y, r, wt, lum = '#3a0c14', c = 1) { const cs = [[1, '#7a5648'], [.86, '#d8b09a'], [.68, '#a83a46'], [.2, '#f0d8c4'], [.12, '#e8a49c'], [0, lum]]; ctx.save(); for (const [f, q] of cs) { ctx.fillStyle = q; ctx.beginPath(); ctx.arc(x, y, r + wt * f, 0, TAU); ctx.fill(); }
  const rows = wt > 14 ? 3 : wt > 8 ? 2 : 1; for (let q = 0; q < rows; q++) { const R = r + wt * (.3 + (q + .5) * .36 / rows), n = Math.round(R * TAU / 22); for (let i = 0; i < n; i++) { const a = (i + q * .5) / n * TAU; ctx.fillStyle = 'rgba(60,16,60,.7)'; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * R, y + Math.sin(a) * R, 6, Math.max(1, wt * .055), a + 1.57, 0, TAU); ctx.fill(); } }
  const n = Math.round(r * TAU / 26); for (let i = 0; i < n; i++) { const a = i / n * TAU; ctx.fillStyle = 'rgba(96,50,130,.85)'; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, 5, 1.8, a + 1.57, 0, TAU); ctx.fill(); } const g = ctx.createRadialGradient(x, y - r * .2, r * .2, x, y, r); g.addColorStop(0, 'rgba(150,40,44,.35)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); }
// the patient's own body from the 3D model, seen from the front: skin and bones drawn once, the vessels on top of them live
const BK = 14, BX = -36, BY = 167;
const bodyCv = () => cached('body', 72 * BK, 172 * BK, d => {
  const tri = (geo, light, col, dark, rim) => { const P = geo.attributes.position.array, I = geo.index ? geo.index.array : null, n = I ? I.length : P.length / 3, L = []; for (let i = 0; i < n; i += 3) { const a = (I ? I[i] : i) * 3, b = (I ? I[i + 1] : i + 1) * 3, e = (I ? I[i + 2] : i + 2) * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[e] - P[a], vy = P[e + 1] - P[a + 1], vz = P[e + 2] - P[a + 2], nz = ux * vy - uy * vx; if (nz <= 0) continue; const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, l = Math.hypot(nx, ny, nz) || 1; L.push([(P[a + 2] + P[b + 2] + P[e + 2]) / 3, a, b, e, nz / l, (nx * -.35 + ny * .5 + nz * .8) / l]); } return {P, L, col, dark, rim}; };
  const paint = (T, a) => { const o = document.createElement('canvas'); o.width = 72 * BK; o.height = 172 * BK; const q = o.getContext('2d'); let all = []; for (const t of T) for (const l of t.L) all.push([l, t]); all.sort((x, y) => x[0][0] - y[0][0]); for (const [[, A, B, E, nz, li], t] of all) { const P = t.P, u = clamp(li), f = t.rim ? 1 - nz : 0, c = t.dark.map((v, i) => Math.round(lerp(v, t.col[i], clamp(.15 + .85 * u)) + (t.rim ? f * 60 : 0))); q.fillStyle = q.strokeStyle = `rgb(${c})`; q.lineWidth = .8; q.beginPath(); for (const j of [A, B, E]) q.lineTo((P[j] - BX) * BK, (BY - P[j + 1]) * BK); q.closePath(); q.fill(); q.stroke(); } d.globalAlpha = a; d.drawImage(o, 0, 0); d.globalAlpha = 1; };
  if (S.skin && S.skin.geo) paint([tri(S.skin.geo, 0, [196, 134, 112], [70, 38, 34], 1)], .62);
  const B = S.parts.filter(p => p.c === 'bone' && p.geo && p.geo.attributes.position); if (B.length) paint(B.map(p => tri(p.geo, 0, [232, 220, 196], [96, 82, 66], 0)), .5);
});
// v: {x, y, h} center and height in body units shown in the rectangle R = [X, Y, w, h] of the picture
const mapOf = (v, R) => { const k = R[3] / v.h; return {k, X: x => R[0] + R[2] / 2 + (x - v.x) * k, Y: y => R[1] + R[3] / 2 - (y - v.y) * k}; };
const VIEWS = new Map();
function vline(ob, m, i0 = 0, i1 = ob.n - 1, c = ctx) { const st = Math.max(1, Math.floor((i1 - i0) / 60)); c.beginPath(); for (let i = i0; i < i1; i += st) c.lineTo(m.X(ob.P[i * 3]), m.Y(ob.P[i * 3 + 1])); c.lineTo(m.X(ob.P[i1 * 3]), m.Y(ob.P[i1 * 3 + 1])); }
function bodyView(v, R, o = {}) {
  const m = mapOf(v, R), z = cv ? cv.width / W : 2, key = [v.x, v.y, v.h, R, o.kind, z].join(); let L0 = VIEWS.get(key);
  if (!L0) { if (VIEWS.size > 5) VIEWS.delete(VIEWS.keys().next().value); L0 = document.createElement('canvas'); L0.width = Math.ceil(R[2] * z); L0.height = Math.ceil(R[3] * z); VIEWS.set(key, L0); const c = L0.getContext('2d'); c.scale(z, z); c.translate(-R[0], -R[1]);
    const g = c.createRadialGradient(R[0] + R[2] / 2, R[1] + R[3] / 2, 20, R[0] + R[2] / 2, R[1] + R[3] / 2, R[3]); g.addColorStop(0, '#182630'); g.addColorStop(1, '#05090c'); c.fillStyle = g; c.fillRect(...R);
  const cvb = bodyCv(); c.drawImage(cvb, m.X(BX), m.Y(BY), 72 * m.k, 172 * m.k); c.lineCap = c.lineJoin = 'round';
  const x0 = v.x - R[2] / m.k / 2 - 2, x1 = v.x + R[2] / m.k / 2 + 2, y0 = v.y - v.h / 2 - 2, y1 = v.y + v.h / 2 + 2, L = S.ves.filter(b => b.P && (!o.kind || (b.kind === 'a') === (o.kind === 'a')) && (b.P[0] > x0 && b.P[0] < x1 && b.P[1] > y0 && b.P[1] < y1 || b.P[b.n * 3 - 3] > x0 && b.P[b.n * 3 - 3] < x1 && b.P[b.n * 3 - 2] > y0 && b.P[b.n * 3 - 2] < y1));
  for (const pass of [0, 1, 2]) for (const b of L) { const w = Math.max(1, b.R[b.n >> 1] * 2 * m.k), a = b.kind === 'a'; c.strokeStyle = pass === 0 ? 'rgba(10,4,8,.8)' : pass === 1 ? a ? '#a02a34' : '#4a5aa8' : a ? 'rgba(255,170,160,.55)' : 'rgba(190,200,255,.5)'; c.lineWidth = pass === 0 ? w + 1.6 : pass === 1 ? w : w * .25; if (pass === 2 && w < 3) continue; vline(b, m, 0, b.n - 1, c); c.stroke(); }
  }
  ctx.save(); ctx.beginPath(); ctx.rect(...R); ctx.clip(); ctx.drawImage(L0, R[0], R[1], R[2], R[3]);
  o.over && o.over(m); ctx.restore(); return m;
}
// the way from the heart to a point of a vessel, as body points: each branch joins its parent at the nearest place
function wayTo(ob, u) { const out = []; let cur = ob, at0 = Math.round(clamp(u) * (ob.n - 1)), n = 0; const pt = (o, i) => [o.P[i * 3], o.P[i * 3 + 1], o.P[i * 3 + 2]], d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2, heart = [1.5, 121, 12];
  while (cur && n++ < 14) { const par = cur.p && cur.p.P ? cur.p : null, ends = [0, cur.n - 1]; let e = 0, j = 0, bd = 1e9; for (const q of ends) { if (par) { for (let i = 0; i < par.n; i++) { const d = d2(pt(cur, q), pt(par, i)); if (d < bd) { bd = d; e = q; j = i; } } } else { const d = d2(pt(cur, q), heart); if (d < bd) { bd = d; e = q; } } }
    const dir = e < at0 ? -1 : 1; for (let i = at0; dir < 0 ? i >= e : i <= e; i += dir * Math.min(3, Math.max(1, Math.abs(e - i)))) { out.push(pt(cur, i)); if (i === e) break; } cur = par; at0 = j; }
  return out.reverse(); }
function rbc(x, y, r, ang, col = '#c8242c', a = 1) {
  if (K) { ctx.save(); ctx.translate(x, y); ctx.scale(.6, .6); K.rbc(0, 0, r * 1.35, ang + x * .013, col, a); ctx.restore(); return; }
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.42, 0, 0, TAU); ctx.fill(); ctx.restore();
}
function plt(x, y, r, act, a = 1) {
  if (K) { ctx.save(); ctx.translate(x, y); ctx.scale(.6, .6); K.platelet(0, 0, r * 1.5, act ? .9 : .1, a); ctx.restore(); return; }
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = act ? '#e9d38a' : '#d9c7a0'; ctx.beginPath();
  if (act) { for (let i = 0; i < 10; i++) { const an = i / 10 * TAU, rr = i % 2 ? r * 0.55 : r * 1.25; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } ctx.closePath(); }
  else ctx.ellipse(x, y, r, r * 0.6, 0.4, 0, TAU);
  ctx.fill(); ctx.restore();
}
// Words always fit the picture: a line wider than the room (o.mw, or the picture) takes two or three lines, then gets a little
// smaller; words near an edge move in instead of being cut off by it.
function text(x, y, s, o = {}) { s = String(s); if (!s) return; if (FX) { const ga = ctx.globalAlpha; WAIT.push(() => { ctx.globalAlpha = ga; text(x, y, s, o); }); return; } ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.fillStyle = o.col || '#e8eef5'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const room = Math.min(o.mw || W - 12, W - 12); let fs = o.fs || 21, L, w;
  for (;; fs--) { ctx.font = `${o.w || 700} ${fs}px system-ui,-apple-system,sans-serif`; L = ['']; for (const q of s.split(' ')) { const l = L[L.length - 1], t = l ? l + ' ' + q : q; if (l && ctx.measureText(t).width > room) L.push(q); else L[L.length - 1] = t; }
    w = Math.max(...L.map(l => ctx.measureText(l).width)); if (fs <= 11 || (w <= room && L.length <= (o.ml || 3))) break; }
  const lh = fs * 1.2, pad = o.bg ? 6 : 0, h = (L.length - 1) * lh + fs + (o.bg ? 8 : 0); if (o.up) y -= h / 2; if (o.dn) y += h / 2; let x0 = o.al === 'left' ? x : o.al === 'right' ? x - w : x - w / 2; x0 = clamp(x0, 3 + pad, Math.max(3 + pad, W - 3 - pad - w)); y = clamp(y, h / 2 + 1, H - h / 2 - 1);
  if (o.bg) { ctx.fillStyle = o.bg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0 - 6, y - h / 2, w + 12, h, 6) : ctx.rect(x0 - 6, y - h / 2, w + 12, h); ctx.fill(); ctx.fillStyle = o.col || '#e8eef5'; }
  L.forEach((l, i) => { const lw = ctx.measureText(l).width; ctx.fillText(l, x0 + (o.al === 'left' ? 0 : o.al === 'right' ? w - lw : (w - lw) / 2), y + (i - (L.length - 1) / 2) * lh); }); ctx.restore(); }
function label(x, y, s, tx, ty, o = {}) {   // text at (x,y) with a leader to (tx,ty)
  if (!LAB) return; if (FX) { const ga = ctx.globalAlpha; WAIT.push(() => { ctx.globalAlpha = ga; label(x, y, s, tx, ty, o); }); return; } ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.strokeStyle = o.lc || 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.fillStyle = o.lc || '#fff'; ctx.beginPath(); ctx.arc(tx, ty, 3, 0, TAU); ctx.fill(); ctx.restore();
  text(x, y, s, {fs:o.fs || 19, bg:'rgba(6,12,18,.82)', col:o.col || '#f2f6fa', a:o.a, al:o.al, mw:o.mw});
}
function glow(x, y, r, col, a = 0.5) { ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function arrow(x1, y1, x2, y2, col = '#fff', w = 3, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const an = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(an - 0.45) * 11, y2 - Math.sin(an - 0.45) * 11); ctx.lineTo(x2 - Math.cos(an + 0.45) * 11, y2 - Math.sin(an + 0.45) * 11); ctx.fill(); ctx.restore(); }
function bg(c1 = '#1a0f14', c2 = '#07060a') { const g = ctx.createRadialGradient(W / 2, H * 0.45, 20, W / 2, H / 2, 420); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function title(s) { text(10, 18, s, {al:'left', fs:17, w:700, col:'#9fd8ea', bg:'rgba(6,12,18,.7)'}); }
// heartbeat phase helpers
let HR = 76;
const beat = t => C && C.beatPh ? C.beatPh(t * HR / 60) : (t * HR / 60) % 1;   // uneven in atrial fibrillation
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
  tissue(); ctx.drawImage(fatCv(), 0, 0, W, H);
  // wall: outer coat with collagen, muscle with its nuclei, elastic line, lining (veins: thin muscle); the wall thins over an aneurysm
  const thin = x => ty === 'aneur' ? 1 - 0.55 * g * Math.exp(-(((x - LX) / 120) ** 2)) : 1, sq = x => ty === 'spasm' ? 1 + 0.8 * g * Math.exp(-(((x - LX) / 170) ** 2)) : 1;
  const mt = ven ? 9 : 20, at_ = ven ? 11 : 13;
  for (const [arr, sg] of [[P.top, 1], [P.bot, -1]]) {
    const band = (a, b, col) => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < P.N; i++) ctx.lineTo(P.xs[i], arr[i] - sg * a(P.xs[i])); for (let i = P.N - 1; i >= 0; i--) ctx.lineTo(P.xs[i], arr[i] - sg * b(P.xs[i])); ctx.closePath(); ctx.fill(); };
    const M = x => (3 + mt * sq(x)) * thin(x), O = x => (3 + mt * sq(x) + at_) * thin(x); ctx.save();
    band(x => O(x) + 2.5, M, ven ? '#3a2c48' : '#4a2620'); band(O, M, ven ? '#a896b4' : '#d0a08c'); band(M, x => 2, ven ? '#6a5d98' : ty === 'spasm' ? '#b83444' : '#a23642'); band(x => M(x) * .62, x => M(x) * .3, ven ? '#8074ac' : '#bc5058'); band(x => 5, x => 2.6, '#ecd4bc'); band(x => 2.8, x => -1.5, ven ? '#c4b0dc' : '#eeb0a6');
    ctx.lineWidth = 1; for (let k = 0; k < 3; k++) { ctx.strokeStyle = 'rgba(255,236,214,.4)'; ctx.beginPath(); for (let x = -10; x <= 610; x += 8) { const a = M(x), b = O(x); ctx.lineTo(x, at(P, arr, x) - sg * (lerp(a, b, (k + .5) / 3) + Math.sin(x / 13 + k * 2) * 1.2)); } ctx.stroke(); }
    const rows = ven ? 1 : 2; for (let q = 0; q < rows; q++) for (let i = 0; i < 24; i++) { const x = i * 26 + q * 13 + (sg > 0 ? 5 : 11), d = M(x) * (rows > 1 ? .4 + q * .32 : .6), z = 1 / sq(x), y = at(P, arr, x) - sg * d, an = Math.atan2(at(P, arr, x + 6) - at(P, arr, x - 6), 12); ctx.fillStyle = 'rgba(44,10,44,.65)'; ctx.beginPath(); ctx.ellipse(x, y, 7.5 * z, (ven ? 1.5 : 2) / z, an, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 16; i++) { const x = i * 40 + (sg > 0 ? 9 : 27), an = Math.atan2(at(P, arr, x + 6) - at(P, arr, x - 6), 12); ctx.fillStyle = 'rgba(98,52,134,.9)'; ctx.beginPath(); ctx.ellipse(x, at(P, arr, x) - sg * .5, 7, 2.2, an, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  // lumen
  ctx.save(); { const lg = ctx.createLinearGradient(0, VY - R0, 0, VY + R0); lg.addColorStop(0, ven ? '#1a0a18' : '#24060c'); lg.addColorStop(.5, ven ? '#3e1a34' : '#5a141e'); lg.addColorStop(1, ven ? '#1a0a18' : '#24060c'); ctx.fillStyle = lg; } ctx.beginPath(); for (let i = 0; i < P.N; i++) ctx.lineTo(P.xs[i], P.top[i] + 1.5); for (let i = P.N - 1; i >= 0; i--) ctx.lineTo(P.xs[i], P.bot[i] - 1.5); ctx.closePath(); ctx.fill(); ctx.restore();
  // venous valves
  if (ven) for (const vx of [140, 470]) { ctx.save(); ctx.fillStyle = 'rgba(176,186,230,.85)'; for (const s of [-1, 1]) { const yw = s < 0 ? at(P, P.top, vx) : at(P, P.bot, vx); ctx.beginPath(); ctx.moveTo(vx - 14, yw); ctx.quadraticCurveTo(vx + 26, yw - s * (-30), vx + 50, VY + s * 8); ctx.quadraticCurveTo(vx + 14, yw - s * (-16), vx - 2, yw); ctx.fill(); } ctx.restore(); }
  // ---- lesion drawing (under the cells) ----
  let block = null;   // x range where cells cannot pass
  if (ty === 'sten' || ty === 'occl') {
    // plaque: fibrous cap over a yellow lipid core with cholesterol clefts, under the intima
    const pg = g * (1 - (o.open || 0) * 0.85); ctx.save(); const out = (m = 0) => { ctx.beginPath(); for (let i = 0; i < P.N; i++) ctx.lineTo(P.xs[i], VY - R0 - 1); for (let i = P.N - 1; i >= 0; i--) ctx.lineTo(P.xs[i], Math.max(VY - R0 - 1, P.top[i] - m)); ctx.closePath(); };
    out(); ctx.fillStyle = '#ecd8c0'; ctx.fill(); if (pg > .12) { out(9 * pg); const pgd = ctx.createLinearGradient(0, VY - R0, 0, VY - R0 + 70 * pg); pgd.addColorStop(0, '#c89030'); pgd.addColorStop(1, '#f0d480'); ctx.fillStyle = pgd; ctx.fill(); ctx.save(); out(9 * pg); ctx.clip();
      for (let k = 0; k < 90; k++) { const x = LX + (hash(k) - .5) * 280, y = VY - R0 + hash(k * 3) * 72 * pg, rr = 3 + hash(k * 7) * 5; if (k % 4) { ctx.fillStyle = 'rgba(255,240,190,.75)'; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(140,90,30,.5)'; ctx.lineWidth = .8; ctx.stroke(); if (k % 3 === 0) { ctx.fillStyle = 'rgba(80,40,110,.8)'; ctx.beginPath(); ctx.arc(x + 1, y, rr * .35, 0, TAU); ctx.fill(); } } else { ctx.strokeStyle = 'rgba(255,255,250,.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 13, y + (hash(k * 5) - .5) * 9); ctx.stroke(); } } ctx.restore(); }
    ctx.restore();
    if (o.labels && pg > 0.4) { label(LX - 150, 44, 'Plaque: lipid core', LX - 10, VY - R0 + 28 * pg); label(LX + 150, 44, 'Fibrous cap', LX + 40, at(P, P.top, LX + 40) - 2); }
    if (ty === 'occl') {   // thrombus on the plaque closes the remaining lumen
      const th = clamp((g - 0.35) / 0.65) * (1 - (o.clear || 0));
      if (th > 0) { const x0 = LX - 70, x1 = LX - 70 + 160 * th; clotFill(() => { ctx.beginPath(); ctx.moveTo(x0, at(P, P.top, x0)); for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, at(P, P.top, x)); for (let x = x1; x >= x0; x -= 8) ctx.lineTo(x, lerp(at(P, P.top, x), at(P, P.bot, x), th) + 2.5 * Math.sin(x / 9)); ctx.closePath(); }); if (th > 0.9) block = [x0, x1]; if (o.labels && th > 0.5) label(LX + 120, H - 26, 'Thrombus (clot)', LX + 20, lerp(at(P, P.top, LX + 20), at(P, P.bot, LX + 20), 0.6)); }
    }
  }
  if (ty === 'clotV') {
    const len = 30 + 330 * g * (1 - (o.clear || 0)), x0 = 150, th = 0.72 * Math.min(1, g * 1.4) * (1 - (o.clear || 0));
    if (len > 32 && th > 0.02) { clotFill(() => { ctx.beginPath(); ctx.moveTo(x0, at(P, P.bot, x0)); for (let x = x0; x <= x0 + len; x += 6) ctx.lineTo(x, at(P, P.bot, x) - (at(P, P.bot, x) - at(P, P.top, x)) * th * Math.min(1, Math.sqrt(Math.max(0, x0 + len - x) / 60), Math.sqrt((x - x0) / 14 + .05)) + 2.5 * Math.sin(x / 11)); for (let x = x0 + len; x >= x0; x -= 8) ctx.lineTo(x, at(P, P.bot, x)); ctx.closePath(); });
      if (o.labels) label(330, 30, 'Red (fibrin) clot', x0 + len * 0.5, at(P, P.bot, x0 + len * 0.5) - 20 * th); }
    if (o.embolus) { const u = ((t * 0.18) % 1), ex = x0 + len + u * (620 - x0 - len); kd(G => G.clot(ex / .6, (VY + 8 * Math.sin(t * 2)) / .6, 58, 27, 1, 4)); if (o.labels) label(ex > 420 ? ex - 90 : ex + 80, H - 24, 'Embolus to the lungs', ex, VY + 12); }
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
    const a = g * (1 - (o.open || 0)); const nm = o.compName || '', cy = VY - R0 - 70 + 52 * a; ctx.save(); if (/artery|SMA/.test(nm)) ring(LX, cy, 40, 20); else { const mus = /muscle|compartment|scalene|ligament|uterus/i.test(nm), el = () => { ctx.beginPath(); ctx.ellipse(LX, cy, 110, 62, 0, 0, TAU); }; el(); ctx.fillStyle = '#5a2a2a'; ctx.fill(); ctx.save(); ctx.beginPath(); ctx.ellipse(LX, cy, 106, 58, 0, 0, TAU); ctx.clip(); if (/hematoma/i.test(nm)) ctx.drawImage(clotCv(), LX - 150, cy - 80, 420, 243); else if (mus) { ctx.fillStyle = '#7a2a30'; ctx.fillRect(LX - 110, cy - 62, 220, 124); for (let k = 0; k < 70; k++) { const x = LX - 104 + (k % 10) * 23 + (Math.floor(k / 10) % 2) * 11, y = cy - 56 + Math.floor(k / 10) * 19; ctx.fillStyle = k % 4 ? '#c25a5c' : '#b04c50'; ctx.beginPath(); ctx.ellipse(x, y, 10.5, 9, hash(k), 0, TAU); ctx.fill(); ctx.fillStyle = '#5a2a70'; ctx.beginPath(); ctx.ellipse(x + 8, y + 4, 2.6, 1.4, 1, 0, TAU); ctx.fill(); } } else kd(G => { for (let k = 0; k < 60; k++) { const q = Math.sqrt(k / 60), b = k * 2.4; G.cell(LX / .6 + Math.cos(b) * q * 176, cy / .6 + Math.sin(b) * q * 96, 19, 15, {fill: k % 5 ? '#b088bc' : '#c494b4', edge: '#4a2a58', nr: .5, seed: k, wob: .12, org: 0}); } }); ctx.restore(); } ctx.restore();
    if (o.labels) label(LX + 190, 30, o.compName || 'Structure pressing on it', LX + 70, VY - R0 - 40 + 52 * a);
  }
  if (ty === 'spasm' && o.labels && g > 0.3) label(LX + 170, 30, 'Smooth muscle contracted', LX + 60, at(P, P.top, LX + 60) - 14);
  let hole = 0;
  if (ty === 'bleed') {
    hole = g * (1 - (o.open || 0)); const hx = LX;
    // haematoma outside the wall
    clotFill(() => { const A = 40 + 130 * g, B = 18 + 36 * g; ctx.beginPath(); for (let q = 0; q <= 40; q++) { const a = q / 40 * TAU, w = 1 + .05 * Math.sin(a * 5) + .04 * Math.sin(a * 3 + 1); ctx.lineTo(hx + 10 + Math.cos(a) * A * w, VY - R0 - 54 + Math.sin(a) * B * w); } ctx.closePath(); });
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
    if (bal > 0 && bal < 1 || (fx > 0.33 && fx < 0.7)) { const r = lerp(6, R0 * 0.9, Math.sin(Math.min(1, bal) * Math.PI)); ctx.save(); { const bg_ = ctx.createLinearGradient(0, VY - r, 0, VY + r); bg_.addColorStop(0, 'rgba(210,236,255,.85)'); bg_.addColorStop(.4, 'rgba(110,180,230,.55)'); bg_.addColorStop(1, 'rgba(40,90,140,.75)'); ctx.fillStyle = bg_; } ctx.beginPath(); ctx.ellipse(LX, VY, 110, r, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(230,246,255,.8)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); if (o.labels) label(LX - 170, H - 24, 'Balloon', LX - 70, VY + r * 0.6); }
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
    if (fx > 0.3) { ctx.save(); ctx.strokeStyle = '#d8e0ea'; ctx.lineWidth = 1.6; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.ellipse(x - 30 + k * 10, VY, 6, R0 * 0.5, 0, 0, TAU); ctx.stroke(); } if (pull > 0) { kd(G => G.clot(x / .6, VY / .6, 84, 44, 1, 5)); } ctx.restore(); if (o.labels) label(x + 60 > 560 ? 470 : x + 110, H - 24, 'Clot pulled out', x, VY + 10); }
  }
  if (c === 'bypass') {
    const d = clamp(fx * 1.6), a0 = LX - 200, a1 = LX + 200; ctx.save(); for (const [gc, gw] of [['#6a4a3e', 33], ['#e0c4b0', 30], ['#b04a54', 25], ['#4a1018', 17]]) { ctx.strokeStyle = gc; ctx.lineWidth = gw; ctx.lineCap = 'round'; ctx.beginPath();
    for (let k = 0; k <= 40 * d; k++) { const u = k / 40, x = lerp(a0, a1, u), y = VY - R0 - 10 - Math.sin(u * Math.PI) * 70; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } ctx.restore();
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
  const ecg = (p, tt) => (S && S.af ? 0.03 * Math.sin(tt * 41) + 0.025 * Math.sin(tt * 57 + 1) : 0.12 * Math.exp(-(((p - 0.1) / 0.03) ** 2))) - 0.12 * Math.exp(-(((p - 0.185) / 0.008) ** 2)) + Math.exp(-(((p - 0.2) / 0.012) ** 2)) - 0.25 * Math.exp(-(((p - 0.215) / 0.01) ** 2)) + 0.25 * Math.exp(-(((p - 0.42) / 0.05) ** 2));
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
  text(440, 284, `RR ${v.rr ?? '–'}   T ${v.t ? (v.t * 1.8 + 32).toFixed(1) : '–'} °F`, {al:'left', fs:16, col:'#d8e6ee'}); text(440, 306, `Lactate ${v.lac ?? '–'}`, {al:'left', fs:16, col:v.lac > 2 ? '#ffb347' : '#d8e6ee'}); text(440, 326, `Urine ${v.uop ?? '–'} mL/h`, {al:'left', fs:16, col:v.uop < 30 ? '#ffb347' : '#d8e6ee'});
  if (ph < 0.08) glow(560, 50, 20, '#5fe08a', 0.5);
}
function chainOf(ob) { const ch = []; let o = ob, n = 0; while (o && n++ < 12) { ch.unshift(o); o = o.p; } return ch; }
function drawRoute(st, t) {
  const ob = S.vk[st.l.v], ven = ob.kind !== 'a', way = st._way || (st._way = wayTo(ob, st.l.u ?? .5)), at0 = C.vPoint(st.l.v, st.l.u ?? .5);
  bg('#0c1418', '#040608'); tissue();
  let ch = chainOf(ob); if (ch.length > 5) ch = [ch[0], ...ch.slice(-4)];
  const ys = way.map(p => p[1]).concat(at0.y), y0 = Math.min(...ys), y1 = Math.max(...ys), h = clamp((y1 - y0) * 1.35 + 14, 46, 172), LW = 330;
  const flow = (m, w) => { ctx.lineCap = ctx.lineJoin = 'round'; for (const [q, lw] of [[ven ? '#1a2050' : '#4a0a10', w + 3], [ven ? '#7a8cf0' : '#ff4a50', w], ['rgba(255,255,255,.55)', w * .25]]) { ctx.strokeStyle = q; ctx.lineWidth = lw; ctx.beginPath(); for (const p of way) ctx.lineTo(m.X(p[0]), m.Y(p[1])); ctx.stroke(); }
    let L = 0; const D = [0]; for (let i = 1; i < way.length; i++) D.push(L += Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1])); for (let i = 0; i < 9; i++) { let u = (i / 9 + t * .11) % 1; if (ven) u = 1 - u; const d = u * L; let j = 1; while (j < D.length - 1 && D[j] < d) j++; const f = (d - D[j - 1]) / ((D[j] - D[j - 1]) || 1), a = way[j - 1], b = way[j] || a; rbc(m.X(lerp(a[0], b[0], f)), m.Y(lerp(a[1], b[1], f)), clamp(w * 1.1, 5, 13), t * 2 + i, ven ? '#8a2a5a' : '#e0303a'); }
    const X = m.X(at0.x), Y = m.Y(at0.y), pu = 12 + 3 * Math.sin(t * 4); glow(X, Y, 34, '#ffd166', .5); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X, Y, pu, 0, TAU); ctx.stroke(); };
  const xs = way.map(p => p[0]), cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const bodyX = cx + 46 / (H / h), m1 = bodyView({x: bodyX, y: (y0 + y1) / 2, h}, [0, 0, LW, H], {kind: ven ? 'v' : 'a', over: m => { kd(G => { G.art && G.art('heart', m.X(1.5) / .6, m.Y(121) / .6, 13 * m.k / .6, {a: .9}); }); flow(m, clamp(H / h * 1.1, 3, 7)); }});
  const zh = clamp(vR(ob) * 60, 15, 34); bodyView({x: at0.x, y: at0.y, h: zh}, [LW + 6, 0, W - LW - 6, H], {kind: ven ? 'v' : 'a', over: m => flow(m, clamp(vR(ob) * 2 * m.k, 5, 24))});
  // the names along the way, in the order the blood passes them
  const names = [[ven ? 'Heart (right atrium)' : 'Heart (left ventricle)', [1.5, 121]], ...ch.map((o, i) => { const i2 = o === ob ? null : o.n >> 1; return [short(o.name), i2 == null ? [at0.x, at0.y] : [o.P[i2 * 3], o.P[i2 * 3 + 1]], o === ob]; })]; const n = names.length, down = names[n - 1][1][1] < 121, step = Math.min(62, (H - 66) / Math.max(1, n - 1));
  names.forEach(([nm, p, les], i) => { const y = down ? 48 + i * step : H - 30 - i * step; label(250, y, nm, clamp(m1.X(p[0]), 4, LW - 4), clamp(m1.Y(p[1]), 4, H - 4), {fs: 15, col: les ? '#ffe9b0' : '#e8eef5', lc: les ? '#ffd166' : 'rgba(255,255,255,.6)', mw: 150}); });
  const kids = (ob.children || []).slice(0, 3).map(c => short(c.name)); if (kids.length && !ven) text(LW + (W - LW) / 2, H - 16, 'Beyond: ' + kids.join(', '), {fs: 14, col: '#b8c8d2', bg: 'rgba(6,12,18,.85)', mw: W - LW - 24});
  text(LW + 14, 18, 'Close up', {al: 'left', fs: 15, col: '#9fd8ea', bg: 'rgba(6,12,18,.7)'}); title(ven ? 'Route back to the heart' : 'Route from the heart');
}
const vR = ob => ob.R[ob.n >> 1] || .3;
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
  tissue();
  // striated muscle fibers between the capillaries: pink when perfused, pale and grey-blue when starved; pushed apart by edema
  // the tissue is the one this vessel feeds: brain above the neck, muscle in the limbs, organ cells in the trunk
  const vp = st.l && S.vk[st.l.v] ? C.vPoint(st.l.v, st.l.u ?? .5) : null, kindT = !vp ? 'limb' : vp.y > 146 ? 'brain' : vp.y < 84 || Math.abs(vp.x) > 13 ? 'limb' : 'organ';
  kd(G => { if (kindT === 'brain') { ctx.fillStyle = '#5a3444'; ctx.fillRect(0, 0, 1000, 600); for (let i = 0; i < 90; i++) { const x = hash(i) * 1000, y = hash(i * 3) * 600; ctx.strokeStyle = 'rgba(236,190,206,.2)'; ctx.lineWidth = 1 + hash(i * 5) * 4; ctx.beginPath(); ctx.moveTo(x - 90, y - 20); ctx.quadraticCurveTo(x, y + 20, x + 90, y + (hash(i * 7) - .5) * 80); ctx.stroke(); } } for (let j = 0; j < 6; j++) { const y = 4 + j * 97 - cg * 6 + (j ? 0 : -20), h = 62 - cg * 14; if (kindT === 'brain') { for (let q = 0; q < 5; q++) G.neuron(150 + q * 172 + (j % 2) * 80, y + h / 2, 21, {n: 7, len: 2.1, col: q % 3 === 2 ? '#8a9cc8' : '#e0a8c4', sick: isch ? 1 - qq : 0, seed: j * 5 + q, rot: q + j}); continue; } if (kindT === 'organ') { for (let q = 0; q < 12; q++) G.cell(120 + q * 72 + (j % 2) * 30, y + h / 2, 38, 28 - cg * 4, {fill: '#d8948c', edge: '#7a3a40', seed: j * 12 + q, wob: .08, org: 0, nr: .38}); continue; } G.stripes(-10, y, 1020, h, 0, j); for (let q = 0; q < 6; q++) { ctx.fillStyle = '#4a2468'; ctx.beginPath(); ctx.ellipse(120 + q * 160 + j * 37 % 90, y + (q % 2 ? 4 : h - 4), 17, 4.5, 0, 0, TAU); ctx.fill(); } } if (isch) { ctx.fillStyle = `rgba(118,120,150,${.62 * (1 - qq)})`; ctx.fillRect(0, 0, 1000, 600); } if (cg > .1) { ctx.fillStyle = `rgba(110,170,235,${.16 * cg})`; ctx.fillRect(0, 0, 1000, 600); } });
  const caps = 5; for (let j = 0; j < caps; j++) { const y = 54 + j * 58, yy = u => y + Math.sin(u * Math.PI * 2) * 6; kd(G => G.pipe([0, .125, .25, .375, .5, .625, .75, .875, 1].map(u => [lerp(60, 540, u) / .6, yy(u) / .6]), 15, isch ? G.mix('#d8848a', '#8a8098', 1 - qq) : '#d8848a', '#4a1018'));
    for (let q = 0; q < 6; q++) { const u = (q + .5) / 6; ctx.fillStyle = 'rgba(98,52,134,.9)'; ctx.beginPath(); ctx.ellipse(lerp(60, 540, u), yy(u) + (q % 2 ? 8 : -8), 7, 2, 0, 0, TAU); ctx.fill(); }
    const n = Math.round(6 * qq + (cg > 0 ? 3 : 0)); for (let m = 0; m < n; m++) { const u = (hash(j * 9 + m) + t * 0.22 * qq * (1 - 0.7 * cg)) % 1; rbc(lerp(60, 540, u), yy(u), 6.5, 0, u < .5 ? '#c8242c' : '#8a2a4a'); }
    if (cg > 0.2) for (let m = 0; m < 4; m++) { const u = (hash(j * 4 + m) + t * 0.3) % 1; ctx.save(); ctx.fillStyle = 'rgba(150,210,255,.85)'; ctx.beginPath(); ctx.arc(lerp(180, 480, hash(j + m * 3)), yy(.5) + 8 + u * 24 * cg, 3.5, 0, TAU); ctx.fill(); ctx.restore(); }
  }
  kd(G => { G.pipe([[84, -30], [84, 630]], 34, '#b8404a', '#4a0e16'); G.pipe([[916, -30], [916, 630]], 40 + 12 * cg, '#6a68a8', '#24143a'); }); for (let i = 0; i < 8; i++) { const u = (i / 8 + t * .15 * Math.max(.15, qq)) % 1; rbc(50 + (i % 2 ? 5 : -5), u * 350, 8, i, '#c8242c', isch && i / 8 > qq + .1 ? .15 : 1); rbc(550 + (i % 2 ? 6 : -6), 340 - u * 350, 8, i, '#7a1a3a'); }
  text(51, 326, 'Arteriole', {fs:15, bg:'rgba(6,12,18,.8)', col:'#ffb3b3'}); text(549, 326, 'Venule', {fs:15, bg:'rgba(6,12,18,.8)', col:'#b7b9ff'});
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
  tissue(); ctx.drawImage(fatCv(), 0, 0, W, H); ctx.fillStyle = 'rgba(12,8,14,.5)'; ctx.fillRect(0, 0, W, H); const tx = st.anim === 'tx', k = ease(clamp(((st.tt ?? stT) - 0.6) / 4)), comp = tx && (st.keys || []).includes('compr'), abl = tx && (st.keys || []).includes('ablate');
  const ph = (t % 2.4) / 2.4, up = ph < 0.35, sq = up ? Math.sin(ph / 0.35 * Math.PI) : 0;
  const one = (x, w, bad, name, col) => {
    const wv = y => w * (1 + (bad ? 0.16 * Math.sin(y / 22) : 0)), mid = y => x + (bad ? 14 * Math.sin(y / 40) * (w / 40) : 0);
    ctx.save(); ctx.lineJoin = 'round'; for (const [ex, c] of [[15, '#3a2c48'], [13, '#a896b4'], [8, '#6a5d98'], [5, '#8074ac'], [2, '#d4c0e4'], [0, '#1c1430']]) { ctx.fillStyle = c; ctx.beginPath(); for (let y = 44; y <= 300; y += 6) ctx.lineTo(mid(y) - wv(y) - ex, y); for (let y = 300; y >= 44; y -= 6) ctx.lineTo(mid(y) + wv(y) + ex, y); ctx.closePath(); ctx.fill(); } for (let y = 56, q = 0; y < 296; y += 21, q++) for (const sg of [-1, 1]) { ctx.fillStyle = q % 2 ? 'rgba(50,20,70,.75)' : 'rgba(110,60,150,.9)'; ctx.beginPath(); ctx.ellipse(mid(y) + sg * (wv(y) + (q % 2 ? 7 : 1)), y, 1.8, 7, 0, 0, TAU); ctx.fill(); } ctx.restore();
    const shut = abl && bad ? k : 0;
    for (let i = 0; i < 26 * (1 - shut); i++) { const net = bad ? (up ? 1 : -0.85) : (up ? 1 : 0), trav = bad ? 46 * (up ? Math.sin(ph / 0.35 * Math.PI / 2) : 1 - (ph - 0.35) / 0.65) : 64 * (up ? Math.sin(ph / 0.35 * Math.PI / 2) : 1) + 64 * Math.floor(t / 2.4); const y = 300 - ((hash(i) * 256 + trav) % 256), u = (hash(i + 7) - 0.5) * 1.5; rbc(mid(y) + u * wv(y), y, 6, i + net * 0.2, '#7a2a5a'); }
    for (const y of [110, 180, 250]) { const op = up ? 0.75 * sq + 0.15 : bad ? 0.55 - (comp ? 0.4 * k : 0) : 0; ctx.save(); ctx.strokeStyle = bad && !comp ? '#ffb347' : '#f0e2c8'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mid(y) + s * wv(y), y + 16); ctx.quadraticCurveTo(mid(y) + s * wv(y) * 0.6, y - 4, mid(y) + s * wv(y) * op, y - 12); ctx.stroke(); } ctx.restore(); }
    for (const s of [-1, 1]) { ctx.save(); ctx.beginPath(); ctx.ellipse(x + s * (w + 50 - 12 * sq), 240, 26 + 5 * sq, 76 - 8 * sq, 0, 0, TAU); ctx.clip(); ctx.translate(x + s * (w + 50 - 12 * sq), 240); ctx.rotate(Math.PI / 2); kd(G => { for (let q = -3; q < 3; q++) G.stripes(-140, q * 19, 280, 17.5, .6 * sq, q + 5); }); ctx.restore(); }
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
  bg('#2a1a18', '#0a0606'); tissue(); const tx = st.anim === 'tx', k = ease(clamp(((st.tt ?? stT) - 0.6) / 4)), done = tx ? st.frac[0] : 0, fluid = tx ? 1 - 0.75 * lerp(st.frac[0], st.frac[1], k) : st.anim === 'down' ? 0.5 + 0.5 * k : 0.15 + 0.6 * k, firm = st.anim === 'down' ? k : 0.4;
  ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = hash(i) * W, y = 40 + hash(i * 3) * 280; ctx.strokeStyle = i % 3 ? 'rgba(236,200,180,.22)' : 'rgba(200,120,110,.25)'; ctx.lineWidth = 1 + hash(i * 5) * 3; ctx.beginPath(); ctx.moveTo(x - 60, y); ctx.quadraticCurveTo(x, y + (hash(i * 7) - .5) * 50, x + 70, y + (hash(i * 9) - .5) * 30); ctx.stroke(); } ctx.fillStyle = `rgba(110,170,235,${0.06 + 0.24 * fluid})`; ctx.fillRect(0, 40, W, 270); ctx.restore();
  for (let i = 0; i < 20; i++) { const x = 40 + (i % 5) * 76 + (i / 5 | 0) % 2 * 22 + (hash(i) - 0.5) * 26 * fluid, y = 92 + (i / 5 | 0) * 58 + (hash(i + 4) - 0.5) * 18 * fluid; kd(G => { ctx.save(); ctx.translate(x / .6, y / .6); ctx.rotate(hash(i) * .6 - .3); G.cell(0, 0, 44, 24, {fill: '#d89a86', edge: '#7a4034', seed: i, wob: .08, org: 0}); ctx.restore(); }); }
  if (st.anim === 'down') { ctx.save(); ctx.strokeStyle = `rgba(240,225,190,${0.7 * firm})`; ctx.lineWidth = 2.5; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 32, 66 + (i % 3) * 20); ctx.bezierCurveTo(40 + i * 28, 140, i * 34, 210, 30 + i * 30, 292); ctx.stroke(); } ctx.restore(); }
  // blood capillary leaking fluid and protein
  kd(G => G.pipe([[-20, 100], [120, 90], [300, 104], [450, 108], [640, 97]], 25, '#c04a54', '#4a0e16')); for (let i = 0; i < 10; i++) { const u = (hash(i) + t * 0.12) % 1; rbc(u * 390, 60 + 6 * Math.sin(u * 6), 7, 0, '#c8242c'); }
  for (let i = 0; i < 10 + 26 * fluid; i++) { const u = (hash(i + 3) + t * 0.05) % 1, x = 20 + hash(i * 3) * 350, y = 78 + (i % 4 ? hash(i + 8) * 215 : u * 200); ctx.save(); ctx.fillStyle = i % 4 ? 'rgba(140,200,255,.8)' : '#ffd166'; ctx.beginPath(); ctx.arc(x + 3 * Math.sin(t + i), y + 3 * Math.cos(t * 0.8 + i), i % 4 ? 3 : 4.5, 0, TAU); ctx.fill(); ctx.restore(); }
  // lymph vessel, green, with valves; nodes beyond it
  const flow = tx ? 0.15 + 0.6 * lerp(st.frac[0], st.frac[1], k) : 0.12; ctx.save(); ctx.lineCap = 'round'; const P = () => { ctx.beginPath(); ctx.moveTo(110, 300); ctx.bezierCurveTo(180, 230, 300, 236, 430, 206); }; for (const [q, lw] of [['#1c4028', 35], ['#a8d8b0', 32], ['#5a9a6c', 28], ['#cfeed4', 22], ['#16382a', 19]]) { P(); ctx.strokeStyle = q; ctx.lineWidth = lw; ctx.stroke(); } ctx.restore();
  const at2 = u => { const a = [110, 300], b = [180, 230], c = [300, 236], d = [430, 206], m = 1 - u; return [0, 1].map(j => m * m * m * a[j] + 3 * m * m * u * b[j] + 3 * m * u * u * c[j] + u * u * u * d[j]); };
  for (let i = 0; i < 12; i++) { const u = (hash(i + 5) + t * 0.12 * (flow + 0.05)) % 1, [x, y] = at2(u); ctx.save(); ctx.fillStyle = i % 3 ? '#bfeccb' : '#ffd166'; ctx.beginPath(); ctx.arc(x, y + (hash(i) - 0.5) * 10, 4, 0, TAU); ctx.fill(); ctx.restore(); }
  for (const u of [0.35, 0.65, 0.9]) { const [x, y] = at2(u); ctx.save(); ctx.strokeStyle = '#e4f4e4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 6, y - 10); ctx.lineTo(x + 6, y - 2); ctx.moveTo(x - 6, y + 11); ctx.lineTo(x + 6, y + 4); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = '#ff9a8a'; ctx.lineWidth = 3; for (const [x, y] of [[476, 190], [520, 226], [512, 164]]) { ctx.beginPath(); ctx.ellipse(x, y, 24, 17, 0.4, 0, TAU); ctx.stroke(); } ctx.setLineDash([]); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(436, 184); ctx.lineTo(456, 226); ctx.moveTo(456, 184); ctx.lineTo(436, 226); ctx.stroke(); ctx.restore();
  if (tx) { // detour over the shoulder to working nodes
    const a = (st.keys || []).includes('cdt7') ? k : 1; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#4f8f62'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(400, 214); ctx.bezierCurveTo(420, 100, 470, 90, 540, 84); ctx.stroke(); for (const [q, z] of [['#2a5a38', 1.12], ['#8fcf9a', 1], ['#c8b0dc', .8]]) { ctx.fillStyle = q; ctx.beginPath(); ctx.ellipse(560, 84, 28 * z, 20 * z, 0.3, 0, TAU); ctx.fill(); } for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#7a50a0' : '#9a70c0'; ctx.beginPath(); ctx.arc(560 + Math.cos(i * .9) * (i ? 14 : 0), 84 + Math.sin(i * .9) * (i ? 9 : 0), 4.6, 0, TAU); ctx.fill(); } ctx.restore(); for (let i = 0; i < 6; i++) { const u = (i / 6 + t * 0.2) % 1, m = 1 - u, q = j => m * m * m * [400, 214][j] + 3 * m * m * u * [420, 100][j] + 3 * m * u * u * [470, 90][j] + u * u * u * [540, 84][j]; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#e4ffe8'; ctx.beginPath(); ctx.arc(q(0), q(1), 4, 0, TAU); ctx.fill(); ctx.restore(); }
    if (!(st.keys || []).includes('skin7')) { const pr = 6 * Math.sin(t * 2.4); ctx.save(); ctx.fillStyle = 'rgba(95,224,184,.35)'; ctx.fillRect(0, 296 - pr, 390, 20); ctx.fillStyle = '#5fe0b8'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(30 + i * 64, 292 - pr); ctx.lineTo(42 + i * 64, 292 - pr); ctx.lineTo(36 + i * 64, 278 - pr); ctx.fill(); } ctx.restore(); } }
  if (LAB) { label(190, 26, 'Blood capillary leaks a little all day', 190, 52); label(470, 256, 'Nodes removed: road closed', 480, 206); label(250, 322, 'Lymph vessel', 250, 240); if (tx) label(520, 52, 'Detour to working nodes', 548, 74); else if (st.anim === 'down') label(490, 300, 'Trapped protein turns into scar', 340, 250); else label(490, 300, 'Yellow: protein that stays behind', 350, 180);
    text(500, 128, `Arm volume +${Math.round(4 + 24 * fluid)}%`, {fs:18, w:700, col:fluid < 0.5 ? '#5fe08a' : '#ffb347', bg:'rgba(6,12,18,.85)'}); }
}
function drawVolume(st, t) {
  bg('#241418', '#070406'); tissue(); const v0 = st.vit || {}, k = ease(clamp(st.tt / 5));
  const vol = lerp(100, 62, k), hr = Math.round(lerp(78, Math.max(110, v0.hr || 120), k)), sbp = Math.round(lerp(124, Math.min(96, v0.sbp || 85), k));
  // the blood left in the body
  kd(G => G.man(175, 306, .9, {inside: c => { const y = lerp(-250, 235, 1 - vol / 100), g = c.createLinearGradient(0, y, 0, 235); g.addColorStop(0, '#c0303a'); g.addColorStop(1, '#6a0c16'); c.save(); c.globalAlpha = .82; c.fillStyle = g; c.beginPath(); c.moveTo(-100, y + 4 * Math.sin(t * 2)); c.quadraticCurveTo(0, y - 6 * Math.sin(t * 2), 100, y + 4 * Math.sin(t * 2)); c.lineTo(100, 240); c.lineTo(-100, 240); c.fill(); c.restore(); }}));
  for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i / 6) % 1; rbc(125 + u * 26 + Math.sin(i * 2) * 4, 226 + u * 70, 6, 1.5, '#d8202c', 1 - u); }
  text(105, 324, `Blood volume ${Math.round(vol)}%`, {fs:17, bg:'rgba(6,12,18,.85)'});
  // heart beating faster, arteriole clamping
  const ph = (t * hr / 60) % 1, sq = 1 - 0.12 * Math.exp(-(((ph - 0.15) / 0.08) ** 2));
  kd(G => G.art('heart', 320 / .6, 140 / .6, 190 * sq));
  text(320, 236, `HR ${hr}`, {fs:22, col:hr > 100 ? '#ffb347' : '#5fe08a'}); text(320, 266, `BP ${sbp}`, {fs:22, col:sbp < 90 ? '#ffb347' : '#ff8a8a'});
  const cl = lerp(1, 0.4, k); kd(G => { ctx.save(); ctx.beginPath(); ctx.rect(722, 100, 260, 240); ctx.clip(); ctx.drawImage(fatCv(), 700, 60, 500, 290); G.tube(722, 982, 217, 50 * cl, {wt: 24 + 8 * (1 - cl), wall: '#b8404a'}); ctx.restore(); });
  for (let i = 0; i < 5; i++) { const u = (t * 0.5 * cl + i / 5) % 1; rbc(440 + u * 140, 130 + (hash(i) - 0.5) * 30 * cl, 7, 0, '#c8242c'); }
  text(510, 46, 'Skin arterioles clamp', {fs:16, bg:'rgba(6,12,18,.85)'}); text(510, 226, 'Cold, pale, mottled', {fs:16, col:'#c8d4dc'});
  title('Losing blood: how the body compensates');
}
function drawLaplace(st, t) {
  tissue(); ctx.drawImage(fatCv(), 0, 0, W, H); ctx.fillStyle = 'rgba(8,4,6,.72)'; ctx.fillRect(360, 0, 240, H); const k = 0.5 + 0.5 * Math.sin(t * 0.7), r = lerp(40, 120, k), ph = beat(t), pr = 1 + 0.05 * Math.exp(-(((ph - 0.15) / 0.08) ** 2));
  ring(190, 180, r * pr, lerp(26, 8, k)); for (let i = 0; i < 26; i++) { const a = hash(i) * TAU + t * .25, q = Math.sqrt(hash(i * 3)) * (r * pr - 10); rbc(190 + Math.cos(a) * q, 180 + Math.sin(a) * q, 7, i + t, '#c8242c'); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; arrow(190 + Math.cos(a) * (r - 20), 180 + Math.sin(a) * (r - 20), 190 + Math.cos(a) * (r + 22), 180 + Math.sin(a) * (r + 22), '#ffd166', 2 + 3 * k, 0.85); }
  const cm = lerp(3, 7.5, k); text(470, 90, `Diameter ${cm.toFixed(1)} cm`, {fs:22}); text(470, 140, `Wall tension ∝ P × r`, {fs:20, col:'#ffd166'});
  const risk = cm < 5.5 ? 'Rupture risk low (<1%/yr)' : cm < 7 ? 'Rupture risk 5–15%/yr: repair' : 'Rupture risk >20%/yr';
  text(470, 200, risk, {fs:18, col:cm >= 5.5 ? '#ffb347' : '#5fe08a', bg:'rgba(6,12,18,.85)'}); text(470, 250, 'Thinner wall, same pressure,', {fs:16, col:'#c8d4dc'}); text(470, 274, 'more stress: it grows faster', {fs:16, col:'#c8d4dc'});
  title("Laplace's law: why big aneurysms burst");
}
function drawMalperf(st, t) {
  tissue(); ctx.drawImage(fatCv(), 0, 0, W, H); ctx.fillStyle = 'rgba(8,4,6,.72)'; ctx.fillRect(372, 0, 228, H); const ph = beat(t), sw = 0.5 + 0.5 * Math.sin(ph * TAU - 1), cx = 210, cy = 180, R = 104;
  const fy = lerp(110, 330, sw);   // the flap bows down toward the branch opening in diastole
  const oa = 0.75, ox = cx + Math.cos(oa) * R, oy = cy + Math.sin(oa) * R;
  ctx.save(); ring(cx, cy, R, 22); kd(G => G.pipe([[(ox - 4) / .6, (oy - 3) / .6], [(ox + 150) / .6, (oy + 70) / .6]], 24, '#b5515a', '#3a0c14')); ctx.fillStyle = '#3a0c14'; ctx.beginPath(); ctx.arc(cx, cy, R - 1, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip(); ctx.fillStyle = '#5a1024'; ctx.beginPath(); ctx.moveTo(cx - R - 5, cy - 30); ctx.quadraticCurveTo(cx, fy, cx + R + 5, cy - 30); ctx.lineTo(cx + R + 5, cy - R - 5); ctx.lineTo(cx - R - 5, cy - R - 5); ctx.closePath(); ctx.fill(); ctx.restore();
  for (const [q, w] of [['#7a2a34', 9], ['#b84a54', 6.5], ['#f3c8c8', 2]]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(cx - R + 2, cy - 30); ctx.quadraticCurveTo(cx, fy, cx + R - 2, cy - 30); ctx.stroke(); } ctx.restore(); for (let i = 0; i < 16; i++) { const a = hash(i) * TAU, q = hash(i * 3) * 60; rbc(cx + Math.cos(a + t * .4) * q, cy + 62 + Math.sin(a + t * .4) * 22 * (1 - sw * .3), 7, i, '#c8242c'); }
  const blocked = sw > 0.62;
  for (let i = 0; i < 6; i++) { const u = (t * 0.8 + i / 6) % 1; if (!blocked || u > 0.7) rbc(lerp(ox, ox + 150, u), lerp(oy, oy + 70, u), 8, 0.42, '#c8242c', blocked ? 0.3 : 1); }
  for (let k = 0; k < 8; k++) rbc(cx + Math.cos(t * 0.5 + k) * 60, cy - 60 + Math.sin(t * 0.5 + k * 2) * 20, 7, k, '#8a1a2c', 0.8);
  text(470, 300, blocked ? 'Flap covers the branch: no flow' : 'Branch filling', {fs:17, col:blocked ? '#ffb347' : '#5fe08a', bg:'rgba(6,12,18,.85)'});
  label(470, 60, 'False lumen (big, slow)', cx + 30, cy - 70); label(470, 110, 'True lumen (squeezed)', cx + 20, cy + 60);
  text(486, 170, 'Gut, kidneys, legs,', {fs:16, col:'#c8d4dc'}); text(470, 194, 'spinal cord or brain', {fs:16, col:'#c8d4dc'}); text(470, 218, 'can be starved', {fs:16, col:'#c8d4dc'});
  title('Dynamic obstruction: the flap covers a branch');
}
function drawSteal(st, t) {
  bg('#0c1418', '#040608'); const ex = 0.5 + 0.5 * Math.sin(t * 0.6);
  tissue(); kd(G => { const z = L => L.map(p => [p[0] / .6, p[1] / .6]); if (G.vert) { ctx.save(); ctx.globalAlpha *= .35; for (let i = 0; i < 4; i++) G.vert(500, 170 + i * 82, .55, {}); ctx.restore(); } G.pipe(z([[190, 228], [205, 180], [222, 120], [240, 74], [300, 44]]), 9, '#c04a52', '#4a0e16'); G.pipe(z([[410, 228], [395, 180], [378, 120], [360, 74], [300, 44]]), 9, '#c04a52', '#4a0e16'); G.pipe(z([[300, 44], [300, 4]]), 10, '#c04a52', '#4a0e16'); G.pipe(z([[300, 330], [300, 262], [230, 236], [160, 222], [40, 242]]), 16, '#b8404a', '#3a0c14'); G.pipe(z([[300, 330], [300, 262], [370, 236], [440, 222], [560, 242]]), 16, '#b8404a', '#3a0c14'); });
  ctx.save(); for (const sg of [-1, 1]) { const pg = ctx.createLinearGradient(0, 221 + sg * 12, 0, 221); pg.addColorStop(0, '#c89030'); pg.addColorStop(1, '#f4e0a0'); ctx.fillStyle = pg; ctx.beginPath(); ctx.moveTo(92, 230 + sg * 10); ctx.quadraticCurveTo(121, 226 + sg * 1, 150, 223 + sg * 10); ctx.closePath(); ctx.fill(); } ctx.restore(); label(90, 300, 'Tight narrowing', 121, 230);
  for (let i = 0; i < 5; i++) { const u = (t * (0.4 + ex * 0.4) + i / 5) % 1; rbc(lerp(360, 410, u), lerp(70, 228, u), 7, 1.2, '#c8242c'); rbc(lerp(240, 190, u), lerp(70, 228, u), 7, 1.9, '#c8242c'); rbc(lerp(190, 50, u), lerp(228, 240, u), 7, 0, '#c8242c'); }
  text(300, 22, 'Blood runs UP one vertebral, across the basilar,', {fs:16}); text(300, 44 + 0, '', {}); text(150, 120, 'and DOWN the other', {fs:16, col:'#ffd166', bg:'rgba(6,12,18,.85)'});
  text(80, 330 - 0, `Arm exercise: ${Math.round(ex * 100)}%`, {fs:15, col:'#9fd8ea', al:'left'});
}
// pulses on a body outline, with Doppler traces of the worst one against the other side
const P2 = {carotid:[22, 112], temporal:[30, 50], facial:[20, 80], axillary:[64, 150], brachial:[82, 205], radial:[104, 278], ulnar:[92, 282], femoral:[30, 300], popliteal:[36, 382], pt:[30, 468], dp:[40, 474]};
function drawPulses(st, t) {
  bg('#0c1418', '#040608'); tissue();
  const ph = beat(t); let worst = null; const m0 = bodyView({x: 0, y: 81.5, h: 171}, [0, 0, 284, 318], {kind: 'a'}); ctx.save();
  for (const pl of C.PULSES) for (const s of ['R', 'L']) { const g = C.pulseGrade(pl.k, s); if (!P2[pl.k] || !S.vk[pl.v + '_' + s]) continue; const q = C.vPoint(pl.v + '_' + s, pl.u), x = m0.X(q.x), y = m0.Y(q.y);
    const amp = g ? 1 + 0.3 * g * Math.exp(-(((ph - 0.12) / 0.08) ** 2)) : 1; const col = g === 0 ? '#ff4b3a' : g === 1 ? '#ffc04a' : g === 3 ? '#ff7af0' : '#2bc4e0';
    if (g < 2) glow(x, y, 20, col, .7); ctx.fillStyle = col; ctx.strokeStyle = '#04141b'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, (g < 2 ? 6 : 4.6) * amp, 0, TAU); ctx.fill(); ctx.stroke();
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
const usCv = () => cached('us', 1200, 408, (d, w, h) => { const im = d.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = y / h, wav = Math.sin(x / 170 + 1) * 9 + Math.sin(x / 71) * 4, Y = y + wav; let b = u < .06 ? 170 : u < .3 ? 58 : 84; b *= 1 - .35 * u; const str = Math.sin(Y / (u < .3 ? 17 : 7.5) + Math.sin(x / 90) * 1.6); b *= .72 + .42 * str * str; for (const f of [.055, .3, .72, .93]) b += 150 * Math.exp(-(((Y / h - f) / .009) ** 2)) * (.6 + .4 * Math.sin(x / 40 + f * 30)); const n = Math.sqrt(-Math.log(1 - Math.random() * .98)); const i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = Math.min(255, b * n); im.data[i + 3] = 255; } d.putImageData(im, 0, 0); d.globalAlpha = .55; d.filter = 'blur(1.4px)'; d.drawImage(d.canvas, 0, 0); d.filter = 'none'; });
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
    bg('#0c1418', '#040608'); tissue(); if (st.l && S.vk[st.l.v]) { const q = C.vPoint(st.l.v, st.l.u ?? .5); bodyView({x: q.x, y: q.y, h: 48}, [400, 0, 200, H], {kind: st.kind === 'v' ? 'v' : 'a', over: m => { glow(m.X(q.x), m.Y(q.y), 34, '#ffd166', .5); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(m.X(q.x), m.Y(q.y), 13 + 3 * Math.sin(t * 4), 0, TAU); ctx.stroke(); }}); } title('Tests for this patient');
    const rows = []; for (const s of (st.list || [])) { const w = String(s).split(' '); let ln = ''; const part = []; for (const x of w) { if ((ln + ' ' + x).length > 40) { part.push(ln); ln = x; } else ln = ln ? ln + ' ' + x : x; } if (ln) part.push(ln); part.slice(0, 3).forEach((p, i) => rows.push([i ? '' : '•', p + (i === 2 && part.length > 3 ? ' …' : '')])); }
    const n = Math.min(rows.length, 10), k = clamp((t - 0.2) * 3, 0, n);
    for (let i = 0; i < n; i++) { if (i > k) break; const y = 56 + i * 28; if (rows[i][0]) text(26, y, '•', {al:'left', fs:18, col:'#ffd166'}); text(44, y, rows[i][1], {al:"left", fs:16, mw:350, col:rows[i][0] ? '#e8eef5' : '#b8c6d0'}); }
    if (!n) text(300, 170, 'The diagnosis is made at the bedside', {fs:18});
    return;
  }
  if (m === 'duplex') {
    // gray-scale picture: skin line, fat, fascia and muscle in speckle, then the vessel with its bright double wall line and the shadow or shine under it
    const press = ven ? 0.5 + 0.5 * Math.sin(t * 1.4) : 0, clot = ty === 'clotV' || ty === 'occl';
    bg('#000', '#000'); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 204); ctx.clip(); ctx.translate(0, press * 5); ctx.drawImage(usCv(), 0, 0, W, 204); ctx.restore();
    const hgt = ven ? lerp(46, clot ? 40 : 4, press) : ty === 'spasm' ? 18 : 44, nar = x => (ty === 'sten' || ty === 'compress') ? 1 - 0.7 * Math.exp(-(((x - 300) / 42) ** 2)) : ty === 'aneur' ? 1 + 2.1 * Math.exp(-(((x - 300) / 80) ** 2)) : 1, tilt = x => (x - 300) * .035, hh = x => hgt / 2 * nar(x), out = f => { ctx.beginPath(); for (let x = -4; x <= 604; x += 8) ctx.lineTo(x, 100 + tilt(x) - f(x)); for (let x = 604; x >= -4; x -= 8) ctx.lineTo(x, 100 + tilt(x) + f(x)); ctx.closePath(); }, W0 = x => ty === 'aneur' ? hh(x) : hgt / 2;
    ctx.save(); out(x => W0(x) + 9); ctx.fillStyle = 'rgba(200,200,200,.22)'; ctx.fill(); out(W0); ctx.fillStyle = '#060606'; ctx.fill(); ctx.lineWidth = 2.4; out(x => W0(x) + 7); ctx.strokeStyle = 'rgba(235,235,235,.75)'; ctx.stroke(); ctx.lineWidth = 1.3; out(x => W0(x) + 1); ctx.strokeStyle = 'rgba(225,225,225,.7)'; ctx.stroke();
    const spk = (path, a) => { ctx.save(); path(); ctx.clip(); ctx.globalAlpha = a; ctx.drawImage(getSpeckle(), 0, 40, W, 130); ctx.fillStyle = 'rgba(190,190,190,.28)'; ctx.fillRect(0, 0, W, 204); ctx.restore(); };
    if (clot) spk(() => { ctx.beginPath(); for (let x = 130; x <= 420; x += 10) ctx.lineTo(x, 100 + tilt(x) - (hgt / 2 - 3) * Math.min(1, Math.sqrt((x - 128) / 26), Math.sqrt((424 - x) / 40))); for (let x = 420; x >= 130; x -= 10) ctx.lineTo(x, 100 + tilt(x) + hgt / 2 - 2); ctx.closePath(); }, .8);
    if (ty === 'sten') { for (const q of [-1, 1]) { spk(() => { ctx.beginPath(); for (let x = 190; x <= 410; x += 8) ctx.lineTo(x, 100 + tilt(x) + q * hgt / 2); for (let x = 410; x >= 190; x -= 8) ctx.lineTo(x, 100 + tilt(x) + q * hh(x)); ctx.closePath(); }, .95); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(272, 100 + q * (hh(272) + 4)); ctx.lineTo(320, 100 + q * (hh(320) + 4)); ctx.stroke(); } const sh = ctx.createLinearGradient(0, 124, 0, 204); sh.addColorStop(0, 'rgba(0,0,0,.75)'); sh.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = sh; ctx.fillRect(270, 124, 54, 80); }
    if (ty === 'aneur') for (const q of [-1, 1]) spk(() => { ctx.beginPath(); for (let x = 200; x <= 400; x += 8) ctx.lineTo(x, 100 + tilt(x) + q * hh(x)); for (let x = 400; x >= 200; x -= 8) ctx.lineTo(x, 100 + tilt(x) + q * Math.min(hh(x), 24 + 14 * Math.cos((x - 300) / 60))); ctx.closePath(); }, .75);
    ctx.restore();
    // color box: fastest in the middle, mixed colors where the flow is turbulent
    const ph = beat(t), fl = ven ? (clot ? 0 : 0.6) : (ty === 'occl' ? 0 : artV(ph));
    ctx.save(); out(x => Math.max(1, (ty === 'aneur' ? Math.min(hh(x), 26 + 14 * Math.cos(clamp((x - 300) / 60, -3, 3))) : hh(x)) - 2)); ctx.clip(); ctx.beginPath(); ctx.moveTo(74, 30); ctx.lineTo(560, 30); ctx.lineTo(526, 178); ctx.lineTo(40, 178); ctx.clip();
    if (Math.abs(fl) > .04) for (let x = 40; x < 560; x += 5) { if (ty === 'occl' && x > 130) break; const h = Math.max(3, hh(x)); for (let y = -h; y < h; y += 5) { const v = Math.abs(fl) * (1 - .75 * (y / h) ** 2) * (.85 + .3 * hash(Math.floor(x / 5) * 7 + Math.floor(y / 5) + Math.floor(t * 9))), mix = ty === 'sten' && x > 280 && x < 390, sw = ty === 'aneur' && ((x - 300) / 84) ** 2 + ((y - 34) / 26) ** 2 < 1; ctx.fillStyle = mix ? ['#ffe95a', '#36d0ff', '#ff5a30', '#2a5aff', '#ffffff'][Math.floor(hash(Math.floor(x / 5) + Math.floor(y / 5) * 9 + Math.floor(t * 12)) * 5)] : ven || sw || fl < 0 ? `rgb(${Math.round(20 + 60 * v)},${Math.round(60 + 130 * v)},${Math.round(170 + 85 * Math.min(1, v))})` : `rgb(${Math.round(150 + 105 * Math.min(1, v))},${Math.round(10 + 170 * Math.max(0, v - .35))},${Math.round(20 + 30 * v)})`; ctx.fillRect(x, 100 + tilt(x) + y, 5.4, 5.4); } }
    ctx.restore(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.5; ctx.beginPath(); { const z = Math.max(34, ty === 'aneur' ? 78 : 40); ctx.moveTo(56 + 12, 100 - z); ctx.lineTo(548 + 12, 100 - z); ctx.lineTo(548 - 12, 100 + z); ctx.lineTo(56 - 12, 100 + z); ctx.closePath(); } ctx.stroke();
    if (ven) { ctx.save(); const pg = ctx.createLinearGradient(0, 0, 0, 24); pg.addColorStop(0, '#f4f7f8'); pg.addColorStop(1, '#8c989e'); ctx.fillStyle = pg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(236, -10 + press * 14, 128, 26, 9) : ctx.rect(236, -10 + press * 14, 128, 26); ctx.fill(); ctx.restore(); text(300, 34 + press * 14, clot ? 'Probe presses: the vein will NOT collapse' : 'Probe presses: the vein collapses (no clot)', {fs:16, col:clot ? '#ffb347' : '#5fe08a', bg:'rgba(0,0,0,.75)'}); }
    // spectral trace
    ctx.fillStyle = '#05080a'; ctx.fillRect(0, 206, W, 134); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(W, 300); ctx.stroke();
    const psv = ty === 'sten' ? 340 : ty === 'occl' ? 0 : 95;
    for (let i = 0; i < W; i += 2) { const p = beat(t - (W - i) / W * 2.6); let v = ven ? (clot ? 0 : 0.25 + 0.1 * Math.sin((t - (W - i) / W * 2.6) * 1.3)) : ty === 'occl' ? 0 : ty === 'spasm' ? 0.18 + 0.25 * Math.exp(-(((p - 0.24) / 0.18) ** 2)) : ty === 'sten' ? 0.5 + 0.9 * Math.exp(-(((p - 0.18) / 0.12) ** 2)) : artV(p); if (Math.abs(v) < 0.02) continue; const top = 300 - v * 70; const n = Math.max(2, Math.round(Math.abs(v) * 14)); for (let q = 0; q < n; q++) { const e = q / n, a = (ty === 'sten' ? .35 + .5 * e : e > .55 ? .9 : .12) * (.55 + .45 * hash(i * 3 + q * 7 + Math.floor(t * 20))); ctx.fillStyle = `rgba(255,255,250,${a})`; const y = v > 0 ? 300 - (300 - top) * (e + 1 / n) : 300 + -v * 70 * e; ctx.fillRect(i, y, 2, Math.abs(v) * 70 / n + .6); } }
    text(10, 222, ven ? (clot ? 'No flow, no compression: DVT' : 'Phasic venous flow') : ty === 'occl' ? 'No flow: occluded' : ty === 'spasm' ? 'Thin vessel, damped low flow: vasospasm' : ty === 'sten' ? `PSV ${psv} cm/s: severe stenosis (>70%)` : 'PSV 95 cm/s, triphasic', {al:'left', fs:17, col:'#ffd166', bg:'rgba(0,0,0,.8)'});
    text(10, 190, 'Duplex ultrasound: ' + vname, {al:'left', fs:15, w:700, col:'#9fd8ea', bg:'rgba(6,12,18,.8)'}); return;
  }
  if (m === 'dsa') {
    const ra = realAngio(st); if (ra) { const A = window.Angio, u = (st.tt || 0) % A.CYC, n = Math.floor((st.tt || 0) / A.CYC), T = A.TREES[ra.tree]; A.paint(ctx, 0, 0, W, H, {...A.strip(ra), t: u, clock: st.tt, open: !!ra.open && n % 2 === 1, names: LAB, fs: 15, yaw: (ra.yaw ?? T.yaw) + Math.sin((st.tt || 0) * .35) * .3, res: 460}); text(10, 18, (n % 2 && ra.open ? 'After treatment' : 'Angiogram') + ', arteries from a real scan', {al: 'left', fs: 16, col: '#202020'}); return; }
    const ob = st.l && S.vk[st.l.v]; { const g = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 380); g.addColorStop(0, '#dcdedc'); g.addColorStop(1, '#a4a8a8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (ob) { const T = (st.tt ?? t) % 7, u0 = st.l.u ?? .5, p = C.vPoint(st.l.v, u0), h = clamp(ob.len * 1.15, 16, 46), m = mapOf({x: p.x, y: p.y, h}, [0, 0, W, H]), fade = clamp((7 - T) / 1.6), cutAt = ty === 'occl' || ty === 'clotV', li = Math.round(u0 * (ob.n - 1)); const src = ob.p || ob, s0 = [src.P[0], src.P[1]];
      const under = o => { for (let q = o, n = 0; q && n++ < 14; q = q.p) { if (q.p === ob) return (q.tpc || 0) / (ob.len || 1); } return -1; }; const kin = new Set(); for (let q = ob, n = 0; q && n++ < 3; q = q.p) kin.add(q);
      ctx.save(); ctx.lineCap = 'round'; for (const o of S.ves) { if (!o.P || (o.kind === 'a') !== (ob.kind === 'a')) continue; const k = under(o); let near = kin.has(o) || k >= 0; for (let q = o.p, n = 0; q && n++ < 3 && !near; q = q.p) near = kin.has(q); if (!near || (cutAt && k > u0 + .02)) continue; const sz = Math.max(1, Math.floor(o.n / 50)), e = o === ob && cutAt ? li : o.n - 1;
        for (let i = 0; i < e; i += sz) { const j = Math.min(e, i + sz), x = o.P[i * 3], y = o.P[i * 3 + 1], X = m.X(x), Y = m.Y(y); if (X < -40 || X > W + 40 || Y < -40 || Y > H + 40) continue; const d = Math.hypot(x - s0[0], y - s0[1]), a = clamp(T * 1.1 - d / h * 1.7) * fade; if (a <= 0) continue; let w = Math.max(1.3, o.R[i] * 2 * m.k); if (o === ob) { const g = Math.exp(-(((i - li) / Math.max(2, ob.n * .06)) ** 2)); if (ty === 'sten' || ty === 'compress') w *= 1 - .72 * g; if (ty === 'spasm') w *= .55 + .15 * Math.sin(i * .9); if (ty === 'aneur') w *= 1 + 2.2 * g; } ctx.strokeStyle = `rgba(16,18,20,${(o === ob ? .9 : .72) * a})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(m.X(o.P[j * 3]), m.Y(o.P[j * 3 + 1])); ctx.stroke(); } }
      const X = m.X(p.x), Y = m.Y(p.y); if (ty === 'bleed' && T > 1.6) for (let q = 0; q < 14; q++) { const a = hash(q) * TAU, z = hash(q * 3) * 30 * clamp((T - 1.6) / 2.5); glow(X + 16 + Math.cos(a) * z, Y + Math.sin(a) * z * .7, 20, '#141618', .3 * fade); }
      ctx.restore(); if (T > 1.4) { ctx.save(); ctx.strokeStyle = '#d65c14'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(X, Y, 24 + 2 * Math.sin(t * 5), 0, TAU); ctx.stroke(); ctx.restore(); text(X, Y > H - 90 ? Y - 44 : Y + 44, {occl: 'Dye stops here', clotV: 'Dye stops here', sten: 'Narrow waist', compress: 'Squeezed from outside', spasm: 'Thin, beaded artery', aneur: 'Aneurysm', bleed: 'Dye leaks out', dissect: 'Flap'}[ty] || 'The problem is here', {fs: 16, col: '#fff', bg: 'rgba(16,20,24,.8)'}); } }
    text(10, 18, 'Angiogram (digital subtraction): ' + vname, {al:'left', fs:16, col:'#202020'}); return;
  }
  if (m === 'abi') {
    bg('#0c1418', '#040608'); const q = clamp(st.q ?? 0.6, 0, 1); const arm = 140, ank = Math.round(arm * (st.abi || lerp(0.35, 1.1, q))); const abi = ank / arm;
    tissue(); const pf = 0.5 + 0.5 * Math.sin(t), mm = bodyView({x: 0, y: 81.5, h: 171}, [0, 0, 190, H], {kind: 'a', over: m => { for (const [v, u, w] of [['brach_L', .45, 9], ['pta_L', .8, 7]]) { const q = S.vk[v] && C.vPoint(v, u); if (!q) continue; const X = m.X(q.x), Y = m.Y(q.y), hw = (w / 2 + pf) * m.k, g = ctx.createLinearGradient(X - hw, 0, X + hw, 0); g.addColorStop(0, '#1c3a5a'); g.addColorStop(.4, '#5a9ad8'); g.addColorStop(1, '#1c3a5a'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X - hw, Y - 11, hw * 2, 22, 5) : ctx.rect(X - hw, Y - 11, hw * 2, 22); ctx.fill(); ctx.strokeStyle = '#0c1c2c'; ctx.stroke(); } }});
    text(290, 60, `Arm ${arm} mmHg`, {fs:19, mw:190}); text(290, 96, `Ankle ${ank} mmHg`, {fs:19, mw:190});
    text(290, 160, `ABI ${abi.toFixed(2)}`, {fs:32, col:abi < 0.9 || abi > 1.4 ? '#ffb347' : '#5fe08a'});
    const band = [[1.4, '>1.4 non-compressible (calcified)'], [1.0, '1.0–1.4 normal'], [0.9, '0.9–1.0 borderline'], [0.5, '0.5–0.9 PAD (claudication)'], [0, '<0.5 severe, limb at risk']];
    band.forEach(([v, s], i) => text(488, 60 + i * 50, s, {fs:15, mw:190, col:(abi >= v && (i === 0 || abi < band[i - 1][0])) ? '#ffd166' : '#8fa2ad', bg:'rgba(6,12,18,.8)'}));
    text(290, 230, 'Cuffs on the arm and ankle, with a hand-held Doppler', {fs:15, mw:180, col:'#9fb3bf'});
    title('Ankle-brachial index'); return;
  }
  // CT angiogram axial slice: a real one when there is one for this vessel
  const rc = realCT(st); if (rc && rc.cv) { bg('#000', '#000'); const k = H / 300, dx = W / 2 - 210 * k, dy = H / 2 - 205 * k; ctx.drawImage(rc.cv, dx, dy, 420 * k, 420 * k); const X = dx + rc.fx * k, Y = dy + rc.fy * k; const SM = window.SCANMARK; if (SM) { const ol = rc.cv.ol; SM.outline(ctx, ol, x => dx + x * k, y => dy + y * k, {lw: 2.2, off: -t * 10}); const e = ol && ol.length ? SM.edge(ol, 420, 60) : null; SM.arrow(ctx, Math.min(W - 20, X + 120), Math.max(40, Y - 70), e ? dx + e[0] * k : X, e ? dy + e[1] * k : Y, {lw: 2.6}); SM.letter(ctx, 'R', dx + 22 * k, H / 2, 17); SM.letter(ctx, 'L', dx + 398 * k, H / 2, 17); } else { ctx.save(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X, Y, 34, 0, TAU); ctx.stroke(); ctx.restore(); } text(W / 2, H - 16, rc.lab, {fs: 15, col: '#ffe3a0', bg: 'rgba(0,0,0,.75)'}); text(10, 18, rc.src ? 'CT, real scan' : 'CT, real scan, finding added', {al: 'left', fs: 15, col: '#c6d4de', bg: 'rgba(0,0,0,.6)'}); return; }
  bg('#000', '#000'); { const q = st.l && S.vk[st.l.v] ? C.vPoint(st.l.v, st.l.u ?? .5) : null, side = q && Math.abs(q.x) > 14, key = !q || side ? null : q.y > 148 ? 'ct|head' : q.y > 113 && q.y < 134 ? 'ct|chest' : q.y > 96 && q.y <= 113 ? 'ct|abd' : q.y > 80 && q.y <= 96 ? 'ct|pelvis' : null, sl = key && window.RealScan && window.RealScan.get(key);
    if (sl && sl.cv) { ctx.save(); ctx.beginPath(); ctx.rect(0, 30, 318, 290); ctx.clip(); ctx.drawImage(sl.cv, -8, 14, 330, 330); ctx.restore(); text(159, H - 14, 'Real slice at this level', {fs: 14, col: '#ffe3a0', bg: 'rgba(0,0,0,.75)'}); }
    else if (q) { bodyView({x: q.x, y: q.y, h: 44}, [0, 30, 318, 310], {kind: st.kind, over: m => { ctx.fillStyle = 'rgba(120,210,255,.28)'; ctx.fillRect(0, m.Y(q.y) - 5, 318, 10); ctx.strokeStyle = '#9fd8ea'; ctx.lineWidth = 1.4; ctx.strokeRect(-4, m.Y(q.y) - 5, 326, 10); }}); text(159, H - 14, 'Where the slice is taken', {fs: 14, col: '#9fd8ea', bg: 'rgba(0,0,0,.75)'}); }
    ctx.save(); ctx.beginPath(); ctx.rect(326, 30, 274, 290); ctx.clip(); ctx.fillStyle = '#565656'; ctx.fillRect(326, 30, 274, 290); ctx.globalAlpha = .28; ctx.drawImage(getSpeckle(), 326, 30, 274, 290); ctx.globalAlpha = 1; for (const [x, y, a, b, c] of [[360, 90, 60, 44, '#6e6e6e'], [560, 100, 56, 60, '#707070'], [380, 270, 70, 50, '#6a6a6a'], [560, 280, 60, 46, '#727272']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, a, b, .4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 4; ctx.stroke(); } ctx.fillStyle = '#353535'; ctx.beginPath(); ctx.arc(463, 190, 92, 0, TAU); ctx.fill(); ctx.translate(463, 190); ctx.scale(1.55, 1.55); ctx.translate(-290, -200); }
  const cx = 290, cy = 200, clab = (x, y, w, tx, ty) => label(463, x < 300 ? H - 14 : 48, w, 463 + (tx - 290) * 1.55, 190 + (ty - 200) * 1.55, {fs: 16, mw: 260}); const fill = clamp((t % 6) / 2);
  const lumR = 26, con = `rgba(250,250,250,${0.3 + 0.7 * fill})`;
  if (ty === 'aneur') { ctx.fillStyle = '#8a8a8a'; ctx.beginPath(); ctx.arc(cx, cy, 70, 0, TAU); ctx.fill(); ctx.fillStyle = con; ctx.beginPath(); ctx.arc(cx + 12, cy - 6, 32, 0, TAU); ctx.fill(); ctx.restore(); clab(470, 60, 'Mural clot in the sac', cx - 50, cy + 20); clab(140, 50, 'Contrast in the lumen', cx + 12, cy - 6); }
  else if (ty === 'dissect') { ctx.fillStyle = con; ctx.beginPath(); ctx.arc(cx, cy, 40, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(170,170,170,1)'; ctx.beginPath(); ctx.arc(cx, cy, 40, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 40, cy + 3); ctx.quadraticCurveTo(cx, cy - 10, cx + 40, cy - 3); ctx.stroke(); ctx.restore(); clab(470, 60, 'Intimal flap', cx + 10, cy - 6); clab(130, 60, 'False lumen fills late', cx - 10, cy - 24); }
  else if (ty === 'occl' || ty === 'clotV') { ctx.fillStyle = '#6a6a6a'; ctx.beginPath(); ctx.arc(cx, cy, lumR, 0, TAU); ctx.fill(); ctx.restore(); clab(470, 60, 'No contrast: filling defect', cx, cy); }
  else if (ty === 'bleed') { ctx.fillStyle = con; ctx.beginPath(); ctx.arc(cx, cy, lumR, 0, TAU); ctx.fill(); ctx.fillStyle = '#7e7e7e'; ctx.beginPath(); ctx.ellipse(cx + 80, cy - 30, 70, 46, 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(250,250,250,${0.8 * fill})`; ctx.beginPath(); ctx.ellipse(cx + 50, cy - 18, 14 + 20 * fill, 8 + 6 * fill, 0.4, 0, TAU); ctx.fill(); ctx.restore(); clab(480, 60, 'Contrast blush: active bleeding', cx + 52, cy - 18); clab(130, 60, 'Hematoma', cx + 90, cy - 50); }
  else if (ty === 'compress') { ctx.fillStyle = '#8c8c8c'; ctx.beginPath(); for (let q = 0; q <= 30; q++) { const a = q / 30 * TAU, z = 1 + .1 * Math.sin(a * 5) + .06 * Math.cos(a * 3); ctx.lineTo(cx + 22 + Math.cos(a) * 44 * z, cy - 26 + Math.sin(a) * 34 * z); } ctx.fill(); ctx.fillStyle = '#707070'; ctx.beginPath(); ctx.ellipse(cx + 28, cy - 30, 18, 12, .4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#b8b8b8'; ctx.lineWidth = 2; ctx.fillStyle = con; ctx.beginPath(); ctx.ellipse(cx - 8, cy + 14, 30, 7, .35, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); clab(470, 60, 'Pressed flat from outside', cx - 8, cy + 14); }
  else if (ty === 'sten' || ty === 'spasm') { ctx.fillStyle = '#e6e0c0'; ctx.beginPath(); ctx.arc(cx, cy, lumR, 0, TAU); ctx.fill(); ctx.fillStyle = con; ctx.beginPath(); ctx.arc(cx + 9, cy - 8, 9, 0, TAU); ctx.fill(); ctx.restore(); clab(470, 60, 'Narrowed lumen', cx + 9, cy - 8); }
  else { ctx.fillStyle = con; ctx.beginPath(); ctx.arc(cx, cy, lumR, 0, TAU); ctx.fill(); ctx.restore(); }
  title('CT angiogram: slice through the ' + vname);
}
function drawTxScene(st, t) {
  const c = st.cat, fx = st.fxv;
  if (c === 'support' || (!st.l && c !== 'fasc')) { const v = st.vit || {}, w = st.vit2 || v, k = fx; drawMonitor({hr:Math.round(lerp(v.hr, w.hr, k)), sbp:Math.round(lerp(v.sbp, w.sbp, k)), dbp:Math.round(lerp(v.dbp, w.dbp, k)), spo2:Math.round(lerp(v.spo2, w.spo2, k)), rr:Math.round(lerp(v.rr, w.rr, k)), t:v.t, lac:+lerp(v.lac || 1, w.lac || 1, k).toFixed(1), uop:Math.round(lerp(v.uop || 40, w.uop || 40, k))}, t); return; }
  if (c === 'fasc') { bg('#1a1014', '#050304'); tissue(); const open = ease(clamp((st.tt - 1) / 3)), sw = 1 - open; kd(G => { const X = 500, Y = 322, oval = (rx, ry, col) => { ctx.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, q = 1 + .05 * Math.cos(a * 3 + 1); ctx.lineTo(X + Math.cos(a) * rx * q, Y + Math.sin(a) * ry * q); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
      oval(352, 252, '#7a4a3a'); oval(346, 246, '#e0ac90'); oval(336, 236, '#e8c070'); ctx.save(); ctx.beginPath(); ctx.ellipse(X, Y, 330, 232, 0, 0, TAU); ctx.clip(); ctx.globalAlpha = .75; ctx.drawImage(fatCv(), 140, 60, 720, 520); ctx.restore(); oval(300 + 8 * open, 202 + 6 * open, '#f0e6d4'); oval(294 + 8 * open, 196 + 6 * open, '#4a1a20');
      const col = q => G.mix('#c04a48', '#8a5a78', sw * q), M = [[415, 205, 150, 84, -.42, .9], [672, 232, 98, 112, .2, .8], [492, 336, 128, 52, .06, .9], [508, 440, 238, 82, 0, .7]]; M.forEach(([x, y, a, b, an, q], i) => { const z = 1 + .05 * sw, d = 6 * open; G.muscut(x + (x - X) / 300 * d, y + (y - Y) / 200 * d, a * z, b * z, an, {col: col(q), seed: i + 2}); });
      G.bonering(330, 300, 66, 1); G.bonering(652, 335, 32, 1); for (const [x, y] of [[560, 296], [586, 372], [440, 388]]) { ctx.save(); ctx.scale(1 / .6, 1 / .6); ring(x * .6, y * .6, 5 + 3 * open, 3.4); ctx.restore(); G.dot(x + 24, y + 6, 9, '#4a4a90', 0); G.dot(x - 20, y + 8, 7, '#ecd890', 0); }
      if (open > .05) for (const [an, len] of [[-2.55, 1], [-.62, 1], [2.7, .8]]) { ctx.save(); ctx.translate(X + Math.cos(an) * 322, Y + Math.sin(an) * 226); ctx.rotate(Math.atan2(Math.sin(an) * 322, Math.cos(an) * 226)); ctx.fillStyle = '#1a0a0c'; ctx.beginPath(); ctx.moveTo(44, -34 * open); ctx.lineTo(-46 * len, 0); ctx.lineTo(44, 34 * open); ctx.fill(); ctx.strokeStyle = '#d06060'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(40, -32 * open); ctx.lineTo(-44 * len, 0); ctx.lineTo(40, 32 * open); ctx.stroke(); ctx.restore(); } });
    if (LAB) { label(86, 312, open > .3 ? 'Skin and fascia opened' : 'Tight fascia', 138, 250, {fs: 16}); label(520, 312, 'Calf muscles', 380, 268, {fs: 16}); label(70, 60, 'Tibia', 196, 172, {fs: 16}); }
    text(300, 22, `Compartment pressure ${Math.round(lerp(55, 12, open))} mmHg`, {fs:19, col:open > 0.6 ? '#5fe08a' : '#ffb347', bg:'rgba(6,12,18,.85)'}); title(''); return; }
  if (['ct', 'duplex', 'abi', 'dsa'].includes(c)) return drawTest({...st, mod:c}, t);
  const ty = st.type, healed = st.fx ? ease(clamp((fx - 0.55) / 0.4)) : 0;
  const o = {type:ty, kind:st.kind, g:1, labels:LAB, mode:'tx', compName:compName(cs), cat:c, fx, cath:c === 'lysis' && /cdt/.test(st.t), open:0, clear:0, flow:1};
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

// ---------------- the step "Cut through at the problem" (../cutstep.js) ----------------
// the body is cut straight across at the lesion; everything is solid for that moment, and the muscles come from ../cutmuscle.js (this model has none)
let cut0 = null;
function zoneOf(p) { const x = Math.abs(p.x); return p.y > 146 ? 'head' : p.y > 133 && x < 9 ? 'neck' : x > 19 ? (p.y > 126 ? 'shoulder' : p.y > 88 ? 'arm' : 'hand') : p.y > 118 ? 'chest' : p.y > 94 ? 'belly' : p.y > 78 ? 'pelvis' : p.y > 48 ? 'thigh' : p.y > 8 ? 'lower leg' : 'foot'; }
// the place of the cut: the worst spot of the main lesion; in a pulmonary embolism the biggest clot in the lung arteries
const bigEmb = c => (c.emb || []).slice().sort((a, b) => b.r - a.r)[0];
function cutAt(c, l) { const e = bigEmb(c), ob = S.vk[l.v], p = C.vPoint(l.v, l.u), s = CL && ob.sick ? CL.spot(ob, l) : null; if (e) p.fromArray(e.p[e.p.length >> 1]); else if (s) p.fromArray(s.p); return p; }
const cutZone = (c, l) => zoneOf(cutAt(c, l)), vname = (ob, y) => ob.k === 'desc' ? (y < 111 ? 'Abdominal aorta' : 'Descending thoracic aorta') : ob.name.replace(/\s*\(.*\)$/, '');
const CUTTXT = {head:'You see the skull, the brain in it and the vessels that run on and between the folds.', neck:'You see the spine at the back, the airway in front, and on each side the carotid artery with the jugular vein beside it.', shoulder:'You see the shoulder with its muscles, the bone, and the vessels on their way to the arm.', arm:'You see the bone, the muscles around it, and the vessels that run between them.',
  hand:'You see the ends of the forearm bones or the small bones of the wrist and hand, the tendons, and the small arteries between them.',
  chest:'You see the lungs, the heart and the great vessels in front of the spine.', belly:'You see the aorta and the big vein (vena cava) right in front of the spine, with the bowel and the organs in front of them.', pelvis:'You see the hip bones, the bladder and bowel, and the vessels to the legs along the side walls.', thigh:'You see the thigh bone, the muscle groups around it, and the main artery and vein lying together between them.', 'lower leg':'You see the shin bone and the calf bone, the muscles in their compartments, and the small arteries that run between them.', foot:'You see the bones of the foot and the vessels between them.'};
const cutKey = (c, l) => { const z = cutZone(c, l); return z === 'head' ? ['fat', 'bone', 'brain', 'artery', 'veinb'] : /chest|belly|pelvis/.test(z) ? ['fat', 'muscle', 'bone', z === 'chest' ? 'lung' : 'organ', ...(z === 'chest' ? [] : ['gut']), 'artery', 'veinb'] : ['fat', 'muscle', 'bone', 'artery', 'veinb']; };
function cutSay(c, l) { const ob = S.vk[l.v], e = bigEmb(c), n = esc(vname(ob, cutAt(c, l).y).toLowerCase()), close = !ob.sick ? '' : e ? ` Then the picture goes close to the ${n}, where the clot came from, cut across and enlarged.` : ' Then the picture goes close to the vessel itself, cut across and enlarged.';
  return `The 3D body is cut straight across at the ${e ? 'lung arteries, where the clot is stuck' : n + ', where the problem is'}, and seen from above, front of the body at the bottom of the picture. ` + CUTTXT[cutZone(c, l)] + ' This is how the vessel lies on a CT slice.' + close + ' Turn the body to look from other angles.'; }
let CL = null, near = null; import('./cutlook.js?v=995').then(m => { CL = m; }).catch(e => console.warn('cutlook', e));
function cutOn(st) {
  const X = window.__X3D, T = X.THREE, l = st.l, foc = !!UI.focus; if (foc && UI.unfocus) UI.unfocus(true); const p = cutAt(cs, l), at = p.y, z = zoneOf(p), root = C.get().root;
  if (!cut0) cut0 = {foc, layer:{...S.layer}, see:S.see, mats:new Map(), obs:[], sw:C.U.uSwell.value}; C.U.uSwell.value = 0;      // (a swollen skin is moved by its shader, the painted face is not)
  for (const k of Object.keys(S.layer)) S.layer[k] = true; S.see = 0;
  S.cutThru = () => { for (const q of S.parts) { const m = q.mesh && q.mesh.material; if (!m || q.c === 'ves') continue; if (!cut0.mats.has(m)) cut0.mats.set(m, [m.opacity, m.depthWrite, m.side]); m.opacity = 1; m.depthWrite = true; if (m.side !== T.FrontSide) { m.side = T.FrontSide; m.needsUpdate = true; } } };
  C.applyLayers(); if (cut0.face) CL.drop(cut0.face); for (const ob of cut0.obs) ob.mesh.userData.nocap = false; cut0.obs = [];
  if (CL) { cut0.face = CL.faces(S, at, cs.emb); root.add(cut0.face); cut0.obs = [...cut0.face.userData.obs]; for (const ob of cut0.obs) ob.mesh.userData.nocap = true; }
  X.renderer.clippingPlanes = [new T.Plane(new T.Vector3(0, -1, 0), at)]; window.CutCap?.set(true);
  const d = ({head:36, neck:40, shoulder:40, arm:26, hand:19, chest:54, belly:50, pelvis:50, thigh:38, 'lower leg':30, foot:28})[z] * (X.camera.aspect < 1.1 ? 1.3 : 1), t = new T.Vector3(p.x * ({head:0.2, neck:0.3, chest:0.15, belly:0.15, pelvis:0.15, thigh:0.85, foot:0.9})[z], at, /chest|belly|pelvis/.test(z) ? 7 : z === 'head' ? 8 + Math.max(0, p.z - 11) * 0.6 : p.z);
  if (!isFinite(t.x)) t.x = p.x; C.flyTo(t.toArray(), t.clone().add(new T.Vector3(0, 0.9, 0.52).normalize().multiplyScalar(d)).toArray(), 900);
  const pools = S.les.filter(q => q.t === 'bleed' && S.vk[q.v]).map(q => { const b = C.vPoint(q.v, q.u).add(new T.Vector3(...(q.off || [0, 0, 0]))), r = (q.size || [2, 2, 2])[1]; return Math.abs(b.y - at) < r * 0.8 ? ['Leaked blood', new T.Vector3(b.x, at, b.z)] : null; }).filter(Boolean).slice(0, 1);
  const wide = /chest|belly|pelvis/.test(z), ves = S.ves.map(v => ({c:v.kind === 'a' ? 'art' : 'vein', n:vname(v, at), mesh:v.mesh}));
  window.CutStep.show({id:cs.id, ax:'y', at, p:[p.x, at, p.z], R:wide ? 12 : z === 'head' ? 9 : 8, marks:[[cs.emb ? 'Clot in the lung artery' : vname(S.vk[l.v], at), new T.Vector3(p.x, at, p.z)], ...pools], parts:() => S.parts.filter(q => q.c !== 'ves').concat(ves)});
  if (z !== 'head') window.CutMuscle?.show({unpack:() => import('./meshpack.js?v=995'), root, ax:'y', at}).catch(e => console.warn('muscles', e));
}
function cutOff() {
  if (!cut0) return; const o = cut0; cut0 = null; S.cutThru = null; window.CutStep?.off(); window.CutMuscle?.hide(); window.__X3D.renderer.clippingPlanes = []; window.CutCap?.set(false);
  C.U.uSwell.value = o.sw; if (o.face) CL.drop(o.face); for (const ob of o.obs) ob.mesh.userData.nocap = false;
  for (const [m, [a, w, s]] of o.mats) { m.opacity = a; m.depthWrite = w; if (m.side !== s) { m.side = s; m.needsUpdate = true; } } Object.assign(S.layer, o.layer); S.see = o.see; C.applyLayers(); if (o.foc && UI.case && UI.focusProblem) UI.focusProblem(); }      // back to the close view of the case it was in
const BRAINV = /^(mca|aca|acom|pcom|achor|pca|lstr|thal|heub|icerv|bvr|galen|strs|iss|sss|cma|acb|scb|sca_|sca\d|pcb|mcb|basilar|aica|pica|sig|trs|cort)/;      // these run in clear fluid, not in fat
// the picture of this step: the body with its names, then the diseased vessel itself, enlarged
function drawCut(st, t) {
  const ob = S.vk[st.l.v]; if (!near || near.id !== cs.id || near.l !== st.l) near = {id:cs.id, l:st.l, b:CL && ob && ob.sick ? CL.big(ob, st.l) : null, ok:!!CL};
  const b = near.b, on = follow && window.CutStep.on(), u = !b ? 0 : !on ? 1 : (stT % 20) < 8 ? 0 : ease(clamp((stT % 20 - 8) / 1.2)) * (1 - ease(clamp((stT % 20 - 19.2) / 0.8)));
  if (u < 1) { if (!window.CutStep.paint(ctx, W, H, cs.id, stT, LAB && stT > 1.4 && u < 0.05 ? (x, y, s, lx, ly) => label(lx, ly, s, x, y, {fs:15}) : null)) text(W / 2, H / 2, follow ? 'Cutting the 3D body…' : 'Switch on "3D follows" to see the cut on the body', {fs:17}); }
  if (u <= 0) return; const D = (H - 74) * (0.35 + 0.65 * u), cx = W / 2, cy = H / 2 + 12;
  ctx.save(); ctx.globalAlpha = u; if (BRAINV.test(ob.k)) { const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, W * 0.6); g.addColorStop(0, '#3b5468'); g.addColorStop(1, '#16222c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } else ctx.drawImage(fatCv(), 0, 0, W, H); ctx.translate(cx, cy); const p = 1 + 0.012 * Math.sin(t * HR / 60 * TAU) * (ob.kind === 'a' ? 1 : 0); ctx.scale(p, p); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 14; ctx.drawImage(b.cv, -D / 2, -D / 2, D, D); ctx.restore();
  if (u < 0.98) return; text(W / 2, 16, short(vname(ob, C.vPoint(st.l.v, st.l.u).y)) + ', cut across and enlarged', {fs:18, bg:'rgba(6,12,18,.82)'});
  const L = b.labs.slice().sort((p, q) => p[1] - q[1]), h = Math.ceil(L.length / 2); [L.slice(0, h), L.slice(h)].forEach((S1, s) => S1.sort((p, q) => p[2] - q[2]).forEach((o, i) => label(s ? W - 88 : 88, 58 + (i + 0.5) * (H - 90) / S1.length, o[0], cx + o[1] * D, cy + o[2] * D, {fs:16, mw:150})));
  let cm = 5; for (const v of [0.05, 0.1, 0.2, 0.5, 1, 2, 5]) if (v * b.k * D > 34) { cm = v; break; } const w = cm * b.k * D; ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W - 14 - w, H - 12); ctx.lineTo(W - 14, H - 12); ctx.stroke(); ctx.restore(); text(W - 14 - w / 2, H - 25, cm < 1 ? cm * 10 + ' mm' : cm + ' cm', {fs:14, bg:'rgba(6,12,18,.7)'});
}
window.__CUTCAP = {kind:m => { if (m.name === 'embolus') return false; if (m.name === 'hematoma') return ['organ', 0x6a0f18, 0x2c0408]; const p = m.userData.part, v = m.userData.ves; if (v) return v.kind === 'a' ? ['hollow', 0xe0b0a0, 0x8a0f14] : v.kind === 'p' ? ['hollow', 0xa98ab8, 0x3a1038] : ['hollow', 0x8a90c0, 0x3a1038]; if (!p) return null; const n = p.n || ''; if (p.c === 'pa') return ['hollow', 0xa9a4d0, 0x4a3078]; if (p.c === 'pv') return ['hollow', 0xe0b0a0, 0x8a0f14];
  return p.c === 'ves' || p.c === 'cor' || p.c === 'cv' ? false : p.c === 'organ' ? (/kidney/i.test(n) ? ['kidney', 0x9a4a38, 0x6a2220] : /liver/i.test(n) ? ['organ', 0x7c2f24, 0x4a1a16] : /spleen/i.test(n) ? ['organ', 0x5a2238, 0x3a1424] : /pancreas/i.test(n) ? ['lob', 0xe0b98c, 0xb98a5a] : /gallbladder/i.test(n) ? ['hollow', 0x7d9a45, 0x33501a] : /bladder/i.test(n) ? ['hollow', 0xd8b0a0, 0xd4c58a] : ['hollow', 0xd9938c, 0x5a2326]) : null; }};
{ const w = setInterval(() => { if (window.CutCap) { clearInterval(w); if (!cut0) window.CutCap.set(false); } }, 200); }   // painted cut faces belong to this step only

// ---------------- 3D follow ----------------
let saved = null;
function save3D() { if (saved) return; saved = {les:S.les.map(l => l._full ? l._full.slice() : null), hl:[...S.hl], pulses:!!S.showPulses}; }
function restore3D() {
  cutOff();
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
  if (!follow || st.cam !== 'cut') cutOff(); if (!follow || !cs) return; if (st.cam === 'cut') { window.PulseSite?.hide(); if (S.showPulses) C.showPulses(false); cutOn(st); return; } const c = cs, l = st.l || mainLesion(c);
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
  q('.vfo').onchange = e => { follow = e.target.checked; if (!follow) cutOff(); if (follow) camFor(steps[cur]); else if (window.Walk3D) window.Walk3D.stop(); };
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
  try { if (follow && window.Walk3D) window.Walk3D.step({t: st.t, sy: {k: i === 0 ? 'wide' : st.anim === 'tx' || st.k === 'tx' ? 'tx' : st.k === 'mech' ? 'cause' : st.k === 'cut' ? 'cut' : i === steps.length - 1 ? 'after' : /test|imaging|scan|doppler|exam/i.test(st.t) ? 'test' : 'organ'}}, i, steps.length, cs.n); } catch (e) {}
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
  if (!K && window.CellView && window.CellView.kit) K = window.CellView.kit(ctx);
  if (K) { K.scene = 'vs' + cur; K.fx = false; K.lab = false; K.rows = null; K.begin('vs' + cur); K.t = t; K.lt = stT; K.k = (a, b) => ease((stT - a) / (b - a)); K.fk = 1; }
  FX = false; WAIT = [];
  try {
    if (st.anim === 'cut3d') drawCut(st, t);
    else if (st.anim === 'own') { ctx.save(); ctx.scale(W / 640, H / 363); st.draw(ctx, 640, 363, t); ctx.restore(); }
    else if (st.anim === 'monitor') drawMonitor(st.vit, t);
    else if (st.anim === 'route') drawRoute(st, t);
    else if (st.scene && ['vessel', 'down', 'tx'].includes(st.anim) && drawOwn(st, t)) { if (st.anim === 'tx' && follow && st.scene === 'valve') { const [a, b] = st.frac; lesionScale(1 - lerp(a, b, ease(clamp((stT - 0.6) / 5))) * 0.96); } }
    else if (st.anim === 'vessel') { const g = ease(clamp(stT / 5)); drawVessel({type:st.type, kind:st.kind, g, labels:LAB, embolus:st.type === 'clotV' && g > 0.95, compName:compName(cs)}, t, paused ? 0 : dt); if (follow) lesionScale(0.05 + 0.95 * g); }
    else if (st.anim === 'down') { if (st.type === 'clotV' || (st.dk === 'cong' && lesType(st.l) === 'clotV')) {} drawDown(st, t); }
    else if (st.anim === 'pulses') drawPulses(st, t);
    else if (st.anim === 'test') drawTest(st, t);
    else if (st.anim === 'tx') { st.fxv = ease(clamp((stT - 0.6) / 5)); drawTxScene(st, t); if (follow && st.fx) { const [a, b] = st.frac; lesionScale(1 - lerp(a, b, st.fxv) * 0.96); } }
    if (FX) { FX = false; const box = {x: 0, y: 0, w: cv.width, h: cv.height}; ctx.save(); K.fx = true; K.finish(box); K.fx = false; ctx.restore(); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); for (const f of WAIT.splice(0)) f(); ctx.globalAlpha = 1; }
  } catch (e) { FX = false; ctx.setTransform(1, 0, 0, 1, 0, 0); console.warn('vsteps', e); }
  if (autoAdv && !paused && stT > 9 + ((st.txt || '').length + (st.list || []).join('').length) * 0.025 && cur < steps.length - 1) go(cur + 1);
}
function compName(c) {
  const s = [c.n, c.story, ...(c.find || [])].join(' ');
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
window.VSteps = {open, close, steps:() => steps, go:i => go(i), cur:() => cur, seek:t => { stT = t; }};      // seek: tests jump to a moment of the step
// deep link: ?steps=<case id>
const qs = new URLSearchParams(location.search).get('steps');
if (qs) { const w = () => { if (window.ready && window.__sim) { const UIx = window.__sim.UI; UIx.loadCase && UIx.loadCase(qs); setTimeout(() => open(UIx.case), 300); } else setTimeout(w, 300); }; w(); }
})();

// labels on the real lesions of the 3D body while Step by step plays (drawn by ../walkact.js)
{ const SAY = {occl:'Blocked: little or no blood gets past this point', sten:'Narrowed: less blood gets through', aneur:'Aneurysm: the wall is weak and bulges outward', dissect:'Dissection: blood has split the layers of the wall',
    clot:'Clot inside the vessel', clotA:'Clot blocking the artery', bleed:'Bleeding from the vessel', spasm:'Spasm: the vessel wall has clamped down', dil:'Widened vessel', comp:'Squeezed from the outside', compress:'Squeezed from the outside', rev:'Blood flows backward here'};
  window.__WALKACT = {labels:kind => { if (kind === 'cut') return window.CutStep ? window.CutStep.labels() : []; const X = window.__X3D, S0 = X && X.S, out = []; if (!S0 || !S0.les) return out; const seen = new Set();
    for (const l of S0.les) { const ob = S0.vk[l.v], say = l.say || (l.t === 'aneur' && /^(gsv|ssv|perfv)/.test(l.v) ? 'Varicose vein: stretched, its valves leak' : SAY[l.t]); if (!ob || !say || !ob.P || seen.has(l.v + l.t)) continue; seen.add(l.v + l.t);
      const c = Math.round((l.u || 0) * (ob.n - 1)), p = new X.THREE.Vector3(ob.P[c * 3], ob.P[c * 3 + 1], ob.P[c * 3 + 2]);
      out.push({name:ob.name || 'Vessel', say, col:/clot|occl/.test(l.t) ? '#b48aff' : '#ff6a5a', at:() => (ob.mesh ? ob.mesh.localToWorld(p.clone()) : p)}); }
    return out; }}; }
