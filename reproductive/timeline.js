// Step through every case over time (added 2026-12-09; animated 2026-12-20): "this happens, then this, which causes this".
// Each stage morphs the 3D model (pregnancy state, bleeding and findings growing or settling), plays animations on the
// model (stepfx.js: blood flowing, instruments going in, medicines arriving, the uterus contracting, arrows with captions),
// updates the monitor (vitals and fetal heart) and shows labs. After the presentation the path forks: "If untreated" and
// "With treatment". A floating step bar over the model lets you step through with the menu closed (phones).
// Stage: {t, h, d, br:'u'|'t', preg:{...merged over the case's preg}, k, v, fhr, lab, cam, w, fx:[acts], cell:'sceneId'}
//   k: how far the case's findings have developed: 0 none, 1 as at presentation, >1 worse (bleeding grows, flows faster)
//   preg: null = not pregnant; cam: a view key, 'case' (frame the problem) or omitted (camera stays); w: "Watch:" cue
//   fx: animations (see stepfx.js); when a stage has none, they are worked out from the case and the stage's words.
import * as C from './core.js?v=995';
import {TL} from './tlrep.js?v=1036';
import {TL2} from './tlrep2.js?v=1036';
import {TL3} from './tlrep3.js?v=995';
import {TX} from './tx.js?v=1036';
import * as FX from './stepfx.js?v=995';
import * as CUT from './cutview.js?v=995';
const {S} = C;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[ch]);
const NORMAL = {hr:78, sbp:118, dbp:72, spo2:98, rr:16, t:37.0};
const ALL = {...TL, ...TL2, ...TL3};
let UI, cur = null, playT = 0, lastK = 0;

// split into sentences without breaking "e.g.", "i.e.", "vs." or decimals, and keep a last part without a full stop
const sentences = s => { s = String(s || '').replace(/\b(e\.g|i\.e|vs|approx|Dr|St)\./gi, m => m.replace(/\./g, '\u2024'));
  const out = s.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g) || [s]; return out.map(x => x.replace(/\u2024/g, '.').trim()).filter(Boolean); };
const cut = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
// a timeline for any case without a written one, built from its mechanism, findings, tests and its own treatment steps
function autoTL(c) {
  const ps = sentences(c.patho), n3 = ps.length >= 4 ? 3 : ps.length >= 2 ? 2 : 1, per = Math.ceil(ps.length / n3);
  const sick = c.v && (c.v.hr > 100 || c.v.sbp < 100 || c.v.t >= 38.3 || c.v.spo2 < 94), g2 = {...NORMAL, ...(c.g2 || {})};
  const chunks = []; for (let i = 0; i < ps.length; i += per) chunks.push(ps.slice(i, i + per).join(' '));
  const heads = ['How it starts', 'What happens inside the tissue', 'How it causes the symptoms'];
  const st = chunks.map((d, i) => ({t:i === 0 ? 'Before' : 'Then', h:heads[i] || 'What happens next', d, k:chunks.length === 1 ? 0.3 : i / (chunks.length - 1) * 0.6, kind:i === 0 ? 'start' : 'inside', cam:i === 0 ? 'case' : undefined,
    v:i === 0 ? {...NORMAL} : mid(NORMAL, c.v, i / chunks.length), w:i === 0 ? 'The glowing part: this is where the problem starts.' : 'The findings appearing and growing on the model.'}));
  st.push({t:'Presentation', h:'What you find', d:c.story + ' ' + (c.find || []).slice(0, 2).join('. ') + '.', k:1, cam:'case', v:c.v, kind:'present', w:'The labeled findings: compare them with the story.'});
  if ((c.dx || []).length) st.push({t:'Diagnosis', h:'How it is confirmed', d:(c.dx || []).slice(0, 3).join('. ') + '.', k:1, v:c.v, kind:'dx'});
  st.push({t:'Later', h:'If nothing is done', br:'u', k:1.4, kind:'worse', d:sick ? 'Without treatment the process keeps going: compensation fails, and the patient moves toward shock, organ injury and death or permanent harm. ' + (c.pearl || '') : 'Without treatment it keeps progressing and complications build. ' + (c.pearl || ''), v:sick ? {...c.v, hr:Math.min(160, (c.v.hr || 90) + 22), sbp:Math.max(60, (c.v.sbp || 110) - 24), dbp:Math.max(32, (c.v.dbp || 70) - 14)} : c.v});
  const steps = c.tx?.steps || []; const n = steps.length;
  const fit = window.RTXFIT?.[c.id] || {}, nOf = k => fit[k]?.[0] || TX[k]?.n || k, wOf = k => fit[k]?.[1] || TX[k]?.why || '';   // txfit.js: this patient's own words
  steps.forEach((s, i) => { const tx = TX[s[0]]; if (!tx) return; const f = (i + 1) / n;
    st.push({t:`Step ${i + 1}`, h:s.map(nOf).join(' or '), d:wOf(s[0]) + (s.length > 1 && TX[s[1]] ? ' Or: ' + wOf(s[1]) : ''), br:'t', k:Math.max(0, 1 - f * 1.05), v:mid(c.v, g2, f), kind:'tx', tx:s[0]}); });
  if (!n) st.push({t:'Treatment', h:'Management', br:'t', d:(c.mgmt || []).join('. ') + '.', k:0.2, v:g2, kind:'tx'});
  st.push({t:'After', h:'Recovery', br:'t', d:(c.mgmt || []).slice(-1)[0] || 'Follow-up and prevention.', k:0, v:g2, kind:'after'});
  return {st, auto:true};
}
function mid(a, b, f) { const o = {}; for (const k of Object.keys(NORMAL)) { const x = a?.[k] ?? NORMAL[k], y = b?.[k] ?? NORMAL[k]; o[k] = k === 't' ? +(x + (y - x) * f).toFixed(1) : Math.round(x + (y - x) * f); } return o; }

// ---------- animations worked out from the case when a stage has none written ----------
const PREGID = new Set(['gravid', 'placenta', 'fetus', 'ucord', 'clot', 'cervix_lab']);
function mainPart(c) { const h = (c.hl || []).find(x => !/^ln_/.test(x)) || (c.hl || [])[0]; if (h) return h; return c.sex === 'M' ? 'FMA9600' : 'uterus'; }
function uterusId() { return C.pregInfo() ? 'gravid' : 'uterus'; }
const TOOLS = [
  [/tvus|transvaginal/i, {kind:'probe', from:'vag', txt:'Transvaginal ultrasound'}],
  [/ultrasound|doppler|usOB|dopp|echo|ctg|monitor|cardiotoc/i, {kind:'probe', from:'skin', txt:'Ultrasound probe'}],
  [/speculum|colpo|biopsy|smear|swab|cultur|NAAT|wet mount|pap\b|hpv/i, {kind:'scope', from:'vag', to:'cervix', txt:'Speculum and swab'}],
  [/bakri|balloon|tamponade/i, {kind:'balloon', from:'vag', to:'@ut', txt:'Balloon tamponade'}],
  [/suction|d&c|evacuat|curett|aspiration|mva\b|\bdc\b/i, {kind:'suction', from:'vag', to:'@ut', txt:'Suction curette'}],
  [/\biud\b|lng-ius|coil|intrauterine device/i, {kind:'iud', from:'vag', to:'@ut', txt:'IUD going in'}],
  [/catheter|foley|urethral cath/i, {kind:'catheter', from:'perineum', to:'@bl', txt:'Urinary catheter'}],
  [/suture|repair|cerclage|stitch|closure/i, {kind:'suture', txt:'Repair stitch by stitch'}],
  [/laparoscop|hysteroscop|cystoscop|endoscop/i, {kind:'scope', from:'abd', txt:'Camera (scope)'}],
  [/drain|aspirat|injection|inject|block|needle|amnio|irrigat/i, {kind:'needle', from:'skin', txt:'Needle'}],
  [/massage|bimanual|compress|maneuver|maneuver|mcroberts|suprapubic|tilt|left lateral|knee|position|elevat|pressure on/i, {kind:'press', txt:'Hands-on'}],
  [/ectomy|cesarean|c-section|section|laparotomy|surgery|surgical|excision|orchi|myomect|repair|reduction|detorsion|exploration|resection|incision|circumcis|debride/i, {kind:'scalpel', from:'abd', txt:'Surgery'}],
];
function txFx(key, c) {
  const tx = TX[key] || {}, name = (tx.n || key) + ' ' + key, cat = tx.cat || '', P = mainPart(c), out = [];
  const sub = to => to === '@ut' ? uterusId() : to === '@bl' ? (S.sex === 'M' ? 'FMA15900' : 'bladder_f') : to;
  if (cat === 'Resuscitation' || /^(abc|fluids|mtp|blood|transf)/i.test(key)) {
    const blood = /blood|transf|mtp|prbc|plasma/i.test(name);
    out.push({a:'flow', on:['FMA18886', 'FMA21388', 'FMA10951'], col:blood ? FX.COL.blood : FX.COL.fluid, r:0.3, sp:1.4}, {a:'flow', on:['FMA18885', 'FMA21387', 'FMA10951'], col:blood ? FX.COL.blood : FX.COL.fluid, r:0.3, sp:1.4});
    out.push({a:'arrow', at:P, txt:blood ? 'Blood refills the circulation' : 'Fluids and oxygen restore flow', col:'#9fe6f4'}); return out;
  }
  if (cat === 'Assess') {
    const t = TOOLS.find(([re]) => re.test(name));
    if (t && t[1].kind === 'probe') out.push({a:'tool', ...t[1], to:P}); else if (t && t[1].kind !== 'press') out.push({a:'tool', ...t[1], to:sub(t[1].to || P)});
    else out.push({a:'arrow', at:P, txt:cut(tx.n || 'Tests', 40), col:'#9fe6f4'});
    out.push({a:'glow', on:[P], col:'#40c8ff', a:0.22}); return out;
  }
  if (cat === 'Procedures') {
    const t = TOOLS.find(([re]) => re.test(name));
    if (!t) out.push({a:'arrow', at:P, txt:cut(tx.n || 'Procedure', 44), col:'#9fe6f4'});
    else if (t[1].kind === 'press') out.push({a:'ring', at:P, col:'#9fe6f4'}, {a:'arrow', at:P, txt:cut(tx.n, 44), col:'#9fe6f4'}, {a:'beat', on:/uter|massage|bimanual/i.test(name) ? uterusId() : P, amp:0.07, per:1.6});
    else out.push({a:'tool', ...t[1], to:sub(t[1].to || P), txt:cut(tx.n || t[1].txt, 44)});
    if (/uterotonic|massage/i.test(name)) out.push({a:'beat', on:uterusId(), amp:0.08});
    return out;
  }
  // medicines arrive through the arteries
  const col = cat === 'Antibiotics' ? FX.COL.abx : /uterotonic|oxytoc|misopro|carbopro|ergo|methylerg/i.test(cat + name) ? FX.COL.utero : /estr|estr|progest|testost|gnrh|letroz|clomi|hormon|contracep|\bcoc\b|cabergol|bromocr|thyro/i.test(name) ? FX.COL.hormone : FX.COL.drug;
  out.push({a:'drug', to:P, col, txt:cut(tx.n || 'Medicine', 40)});
  if (col === FX.COL.utero) out.push({a:'beat', on:uterusId(), amp:0.09, per:2});
  if (/tocoly|nifedip|indometh|terbutal|magnes/i.test(name) && C.pregInfo()) out.push({a:'beat', on:'gravid', amp:-0.02, per:4});
  return out;
}
// words in a stage that suggest movement worth showing
function wordFx(s, c) {
  const d = (s.h + ' ' + s.d).toLowerCase(), P = mainPart(c), out = [], F = c.sex !== 'M' || S.sex === 'F';
  if (/bleed|hemorrh|hemorrh|blood loss|pours/.test(d) && F && (s.k ?? 1) > 0.2) out.push({a:'flow', line:'uta_L', col:FX.COL.blood, sp:1.6}, {a:'flow', line:'uta_R', col:FX.COL.blood, sp:1.6});
  if (/contract|oxytocin|labor|labor/.test(d) && C.pregInfo()) out.push({a:'beat', on:'gravid', amp:0.05, per:3});
  if (/infect|pus|abscess|sepsis|bacteri|inflam/.test(d) && (s.k ?? 1) > 0.3) out.push({a:'ring', at:P, col:FX.COL.pus});
  if (/pain|tender|cramp|ischem|ischem|twist|torsion/.test(d) && (s.k ?? 1) > 0.3) out.push({a:'ring', at:P, col:FX.COL.pain});
  if (/spread|metasta|lymph node|nodes/.test(d) && (c.hl || []).some(h => /^ln_/.test(h))) out.push({a:'spread', from:P, to:(c.hl || []).filter(h => /^ln_/.test(h)), col:FX.COL.cancer});
  if (/sperm|ejaculat/.test(d) && S.sex === 'M') out.push({a:'flow', line:'ejd_L', col:FX.COL.sperm, r:0.12});
  return out;
}
// written treatment stages: find which of the case's own treatments the words name (first two)
const STOP = new Set(['with', 'and', 'the', 'for', 'from', 'into', 'iv', 'im', 'oral', 'urgent', 'early', 'start', 'call', 'give', 'high', 'dose', 'low']);
function guessTx(s, c) {
  const d = (s.h + ' ' + s.d).toLowerCase(), keys = [...new Set((c.tx?.steps || []).flat().concat(Object.keys(TX)))], hit = [];
  for (const k of keys) { const n = (TX[k]?.n || '').toLowerCase(); const w = n.split(/[^a-z0-9]+/).filter(x => x.length > 3 && !STOP.has(x)); if (w.length && w.slice(0, 2).some(x => d.includes(x)) && !hit.includes(k)) hit.push(k); if (hit.length >= 2) break; }
  return hit;
}
function autoFx(s, c) {
  const P = mainPart(c), out = [], kind = s.kind || (s.br === 't' ? 'tx' : s.br === 'u' ? 'worse' : (s.k ?? 1) >= 1 ? 'present' : 'inside');
  if (kind === 'start') out.push({a:'glow', on:[P], col:'#40c8ff', a:0.26}, {a:'arrow', at:P, txt:cut(partName(P) || 'Here', 34), col:'#9fe6f4'});
  else if (kind === 'inside') out.push({a:'glow', on:[P], col:'#ffb020', a:0.3});
  else if (kind === 'present') out.push({a:'glow', on:(c.hl || [P]).filter(x => !/^ln_/.test(x)).slice(0, 3), col:FX.COL.blood, a:0.3});
  else if (kind === 'dx') out.push({a:'arrow', at:P, txt:'Confirm it', col:'#9fe6f4'});
  else if (kind === 'worse') out.push({a:'glow', on:[P], col:'#7a1020', a:0.45}, {a:'ring', at:P, col:'#ff3040'});
  else if (kind === 'tx' && s.tx) out.push(...txFx(s.tx, c));
  else if (kind === 'tx') {
    // written treatment stage: an instrument named in the words first, then the medicines it names
    const d = s.h + ' ' + s.d, t = TOOLS.find(([re]) => re.test(d)), sub = to => to === '@ut' ? uterusId() : to === '@bl' ? (S.sex === 'M' ? 'FMA15900' : 'bladder_f') : to;
    if (t && t[1].kind === 'press') out.push({a:'ring', at:P, col:'#9fe6f4'}, {a:'beat', on:/uter|massage|bimanual/i.test(d) ? uterusId() : P, amp:0.07, per:1.6});
    else if (t) out.push({a:'tool', ...t[1], to:sub(t[1].to || P), txt:cut(s.h, 44)});
    for (const key of guessTx(s, c)) if (TX[key]?.cat !== 'Procedures' && TX[key]?.cat !== 'Assess') out.push(...txFx(key, c));
    if (!out.some(f => f.txt)) out.push({a:'arrow', at:P, txt:cut(s.h, 44), col:'#3ddc84'});
  }
  else if (kind === 'after') out.push({a:'glow', on:[P], col:FX.COL.ok, a:0.22});
  out.push(...wordFx(s, c));
  // every stage moves something on the model and says what it is showing (2026-12-21): quiet stages get a pulse and a caption
  if (kind === 'inside' || kind === 'worse' || kind === 'present') { if (!out.some(f => f.a === 'ring')) out.push({a:'ring', at:P, col:kind === 'present' ? FX.COL.blood : kind === 'worse' ? '#ff3040' : FX.COL.pain}); }
  if (kind === 'after' && !out.some(f => f.a === 'beat' || f.a === 'flow')) out.push({a:'ring', at:P, col:FX.COL.ok});
  if (!out.some(f => f.txt)) out.push({a:'arrow', at:P, txt:cut(s.h, 44), col:kind === 'after' ? '#3ddc84' : '#9fe6f4'});
  // at most one caption from words + tools, so the view stays readable
  return out;
}
function partName(id) { return S.byId[id]?.n || S.lineK[id]?.n || {gravid:'Uterus (pregnant)', placenta:'Placenta', fetus:'Fetus', ucord:'Umbilical cord', clot:'Clot behind the placenta', cervix_lab:'Cervix'}[id]; }

export function initTimeline(ui) { UI = ui; UI.tlStop = stop; UI.tlStart = start; }
export function hasTL(id) { return !!ALL[id]; }
// the stage "Cut through at the problem" (cutview.js) comes right after the picture of the illness is complete
function withCut(tl, c) {
  const p = CUT.plan(c), st = tl.st.slice(); if (!p) return tl; let i = st.findIndex(s => !s.br && (s.k ?? 1) >= 1); if (i < 0) i = st.map(s => !s.br).lastIndexOf(true); if (i < 0) return tl; const s = st[i];
  const x = {t:'Cut open', h:'Cut through at the problem', d:p.d, key:p.key, k:s.k, v:s.v, fx:[], cut3:true, kind:'cut'}; for (const q of ['preg', 'ov', 'add', 'nob', 'fhr']) if (q in s) x[q] = s[q]; st.splice(i + 1, 0, x); return {...tl, st};
}
function stop() { CUT.off(UI); clearInterval(playT); playT = 0; cur = null; FX.clear(); bar(false); }

export function render(c) {
  const box = $('#tlbox'); if (!box) return; stop();
  const tl = withCut(ALL[c.id] || autoTL(c), c);
  cur = {c, tl, br:'t', i:-1};
  const hasBr = tl.st.some(s => s.br);
  box.innerHTML = `<div class="tl"><div class="tlhd"><b>🎬 Step by step: what happens, then what that causes</b><span class="small"> ${tl.st.filter(s => !s.br).length} stages${hasBr ? ', then two endings' : ''}. At each step the model animates (blood flow, instruments, medicines arriving, contractions), and the monitor and labs change.</span></div>
    ${hasBr ? `<div class="seg"><button class="btn sm" data-br="t" aria-pressed="true">With treatment</button><button class="btn sm" data-br="u" aria-pressed="false">If untreated</button></div>` : ''}
    <div class="tlchips" id="tlChips"></div><div class="tlcard" id="tlCard"></div>
    <div class="bar tlnav"><button class="btn" id="tlPrev">◀ Back</button><button class="btn go" id="tlNext">Start ▶</button><button class="btn sm" id="tlPlay">▶ Auto</button></div></div>`;
  box.querySelectorAll('[data-br]').forEach(b => b.onclick = () => setBr(b.dataset.br));
  $('#tlPrev').onclick = () => { pause(); go(Math.max(0, cur.i - 1)); };
  $('#tlNext').onclick = () => { pause(); go(Math.min(stages().length - 1, cur.i + 1)); };
  $('#tlPlay').onclick = () => playT ? pause() : play();
  chips(); $('#tlCard').innerHTML = `<p class="small">Tap <b>Start ▶</b> to watch this case from the very beginning. Each <b>Next</b> shows what happens next and what it causes, animated on the model.</p>`;
}
function setBr(br) {
  if (!cur) return; cur.br = br; document.querySelectorAll('#tlbox [data-br],#tlbar [data-br]').forEach(x => x.setAttribute('aria-pressed', x.dataset.br === br)); chips();
  const st = stages(); if (cur.i >= 0) { const f = st.findIndex(s => s.br === cur.br); go(f >= 0 ? f : Math.min(cur.i, st.length - 1)); }
}
export function start() { if (!cur) return; pause(); go(0); }
// for the guided lessons (institution/drive.js): the stages of the open case, both endings, and a way to go to one
window.__tl = {id: () => cur && cur.c.id, name: () => cur && cur.c.n, all: () => cur ? cur.tl.st : [], stages: () => cur ? stages() : [], branch(b) { if (cur) { pause(); cur.br = b; } }, go: i => { if (cur) { pause(); go(i); } }, scene: s => cur && sceneFor(cur.c, s)};
function stages() { return cur.tl.st.filter(s => !s.br || s.br === cur.br); }
function chips() { const el = $('#tlChips'); if (!el) return; el.innerHTML = stages().map((s, i) => `<button class="btn sm tlc ${s.br === 'u' ? 'u' : s.br === 't' ? 't' : ''}" data-i="${i}" aria-pressed="${i === cur.i}">${esc(s.t)}</button>`).join(''); el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { pause(); go(+b.dataset.i); }); }
function play() { if (cur.i >= stages().length - 1) cur.i = -1; go(cur.i + 1); playT = setInterval(() => { if (!cur || cur.i >= stages().length - 1) return pause(); go(cur.i + 1); }, 9000); syncPlay(); }
function pause() { clearInterval(playT); playT = 0; syncPlay(); }
function syncPlay() { const b = $('#tlPlay'); if (b) b.textContent = playT ? '⏸ Pause' : '▶ Auto'; const p = document.querySelector('#tlbar [data-a=play]'); if (p) { p.textContent = playT ? '⏸' : '⏯'; p.setAttribute('aria-pressed', !!playT); } }

function go(i) {
  if (!cur) return; const st = stages(); i = Math.max(0, Math.min(st.length - 1, i)); const prevI = cur.i; if (prevI < 0) UI.look?.(''); cur.i = i; const s = st[i], c = cur.c; if (CUT.is()) { CUT.off(UI); UI.caseView?.(c); }
  // pregnancy state: the case's own, with the stage's changes on top (null = not pregnant at this point)
  if ('preg' in s) C.setPreg(s.preg === null ? null : {...(c.preg || {}), ...s.preg}); else C.setPreg(c.preg ? {...c.preg} : null);
  // findings: scale bleeding and flows with k; hide all at k = 0
  const k = s.k ?? 1; C.clearOverlays();
  if (k > 0.02) for (const o of (s.ov || c.ov || [])) {
    if (s.nob && (o.t === 'blood' || o.t === 'stream')) continue;
    if (o.t === 'blood') C.addOverlay({...o, r:o.r.map(x => x * Math.min(1.6, Math.max(0.35, k)))});
    else if (o.t === 'stream') C.addOverlay({...o, rate:(o.rate || 1) * k});
    else if (k >= 0.45) C.addOverlay(o);
  }
  for (const o of s.add || []) C.addOverlay(o);
  if (S.cut) C.setCut(S.cut);
  // grow or shrink the findings smoothly from where the last step left them
  FX.easeOverlays(s.cut3 ? k : prevI < 0 ? 0 : lastK, k); lastK = k;      // (the cut is laid through the finding at its full size)
  UI.setLabels?.(c.hl || []);
  // treatment stages with no vitals written move the monitor toward the case's recovery values as the findings settle
  UI.vit = {...NORMAL, ...(s.v || (s.br === 't' ? mid(c.v, {...NORMAL, ...(c.g2 || {})}, Math.min(1, Math.max(0.25, 1 - k))) : c.v))}; UI.vitNow = null;
  UI.fhr = s.fhr !== undefined ? s.fhr : (C.pregInfo() && S.preg && !S.preg.pp && S.preg.week >= 24 ? (k >= 0.9 ? c.fhr || 'normal' : 'normal') : null);
  if (s.cam === 'case') UI.caseView?.(c); else if (s.cam) C.view(s.cam);
  if (s.cut3) CUT.on(c, UI);
  FX.play(s.fx || autoFx(s, c));
  const nxt = st[i + 1];
  $('#tlCard').innerHTML = `<div class="tlh"><span class="tlt ${s.br || ''}">${esc(s.t)}</span> <b>${esc(s.h)}</b></div><p>${esc(s.d)}</p>${s.key && window.CutStep ? `<p class="small">${window.CutStep.key(s.key)}</p>` : ''}
    ${s.w ? `<p class="small">👁 Watch: ${esc(s.w)}</p>` : ''}
    <div class="kv"><div><b>${UI.vit.hr}</b><span>HR</span></div><div><b>${UI.vit.sbp}/${UI.vit.dbp}</b><span>BP</span></div><div><b>${UI.vit.spo2}%</b><span>SpO₂</span></div><div><b>${UI.vit.rr}</b><span>RR</span></div><div><b>${(+UI.vit.t).toFixed(1)}</b><span>Temp</span></div></div>
    ${s.lab ? `<table class="hd">${Object.entries(s.lab).map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>` : ''}
    ${nxt ? `<p class="small" style="margin-top:6px">Next: <b>${esc(nxt.h)}</b> (${esc(nxt.t)})</p>` : `<p class="small" style="margin-top:6px">End of this path.${cur.tl.st.some(x => x.br) ? ' Switch the ending above to compare.' : ''}</p>`}`;
  $('#tlNext').textContent = nxt ? 'Next ▶' : 'Done'; $('#tlPrev').disabled = i === 0;
  chips();
  bar(true, s, i, st.length); if (s.cut3) CUT.frame();
}

// ---------- the floating step bar over the model ----------
function sceneFor(c, s) {
  if (!window.CellView || s.cut3) return null; const txt = c.n + ' ' + (c.sum || '') + ' ' + s.h + ' ' + s.d;
  if (s.cell) return s.cell;
  if (c.id === 'ec' || c.id === 'contramig') return 'contra';
  let best = null, bn = 0; for (const sc of CellView.scenes()) { if (!sc.kw || sc.own) continue; const m = txt.match(new RegExp(sc.kw.source, 'gi')); if (m && m.length > bn) { bn = m.length; best = sc.id; } }
  return best;
}
let cellAuto = {c:'', sc:''};
function cellOff() { if (!cellAuto.sc) return; cellAuto = {c:'', sc:''}; const x = document.querySelector('#cvpan.on [aria-label^="Close"]'); if (x) x.click(); }
function bar(on, s, i, n) {
  let b = $('#tlbar');
  document.body.classList.toggle('tlon', !!on);
  if (!on) { try { window.CWSPLIT && window.CWSPLIT.unpin('pin'); } catch (e) {} if (b) { b.classList.remove('on'); cellOff(); } return; }
  if (!b) {
    b = document.createElement('div'); b.id = 'tlbar';
    b.innerHTML = `<div class="tbh"><span class="tbg" title="Drag to move">⠿</span><span class="tbt"></span><span class="tbsp"></span>
      <button class="btn sm" data-a="prev" aria-label="Back one step">◀</button><button class="btn sm go" data-a="next" aria-label="Next step">Next ▶</button><button class="btn sm" data-a="play" aria-label="Play the steps automatically">⏯</button>
      <button class="btn sm" data-a="cell" aria-label="Close-up of the cells">🔬</button><button class="btn sm" data-a="min" aria-label="Fold the step text">–</button><button class="btn sm" data-a="x" aria-label="Close the step bar">✕</button></div>
      <div class="tbb"><div class="tbbr"></div><b class="tbhd"></b><p class="tbd"></p><p class="tbk small"></p><p class="tbw small"></p></div>`;
    $('#stage').appendChild(b);
    b.querySelector('[data-a=prev]').onclick = () => { if (!cur) return; pause(); go(Math.max(0, cur.i - 1)); };
    b.querySelector('[data-a=next]').onclick = () => { if (!cur) return; pause(); if (cur.i >= stages().length - 1) return stop(); go(cur.i + 1); };
    b.querySelector('[data-a=play]').onclick = () => { if (!cur) return; playT ? pause() : play(); };
    b.querySelector('[data-a=min]').onclick = () => { b.classList.toggle('min'); b.querySelector('[data-a=min]').textContent = b.classList.contains('min') ? '+' : '–'; CUT.frame(); };
    b.querySelector('[data-a=x]').onclick = () => { try { window.CWSPLIT && window.CWSPLIT.unpin('pin'); } catch (e) {} pause(); if (CUT.is()) { CUT.off(UI); UI.caseView?.(cur.c); } FX.clear(); b.classList.remove('on'); document.body.classList.remove('tlon'); cellOff(); };
    b.querySelector('[data-a=cell]').onclick = () => { const id = b.dataset.cell; if (id && window.CellView) CellView.open(id); };
    // drag by the header (mouse and touch); size by the corner (CSS resize)
    const hd = b.querySelector('.tbh'); let sx, sy, ox, oy, dr = false;
    hd.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; dr = true; const r = b.getBoundingClientRect(), pr = b.parentElement.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left - pr.left; oy = r.top - pr.top; hd.setPointerCapture(e.pointerId); });
    hd.addEventListener('pointermove', e => { if (!dr) return; const pr = b.parentElement.getBoundingClientRect(); b.style.left = Math.max(0, Math.min(pr.width - 60, ox + e.clientX - sx)) + 'px'; b.style.top = Math.max(0, Math.min(pr.height - 30, oy + e.clientY - sy)) + 'px'; b.style.right = 'auto'; });
    hd.addEventListener('pointerup', () => { dr = false; });
  }
  b.classList.add('on'); /* phones held upright: the 3D stays at the top of the screen with this bar right under it */ try { const SP = window.CWSPLIT; if (SP && SP.phone() && !SP.off) SP.pin(b, {h: 44}); } catch (e) {};
  b.querySelector('.tbt').innerHTML = `<b>${i + 1}/${n}</b> <span class="tlt ${s.br || ''}">${esc(s.t)}</span>`;
  b.querySelector('.tbhd').textContent = s.h;
  b.querySelector('.tbd').textContent = innerWidth > 740 ? s.d : sentences(s.d).slice(0, s.cut3 ? 3 : 2).join(' ');   // in its own column (tidyall.js) there is room for the whole text
  b.querySelector('.tbk').innerHTML = s.key && window.CutStep ? window.CutStep.key(s.key) : '';
  b.querySelector('.tbw').textContent = s.w ? '👁 ' + s.w : '';
  const hasBr = cur.tl.st.some(x => x.br) && s.br;
  b.querySelector('.tbbr').innerHTML = hasBr ? `<span class="seg"><button class="btn sm" data-br="t" aria-pressed="${cur.br === 't'}">With treatment</button><button class="btn sm" data-br="u" aria-pressed="${cur.br === 'u'}">If untreated</button></span>` : '';
  b.querySelectorAll('.tbbr [data-br]').forEach(x => x.onclick = () => setBr(x.dataset.br));
  b.querySelector('[data-a=next]').textContent = i >= n - 1 ? 'Done ✓' : 'Next ▶';
  b.querySelector('[data-a=prev]').disabled = i === 0;
  const sc = sceneFor(cur.c, s); b.dataset.cell = sc || ''; b.querySelector('[data-a=cell]').style.display = sc ? '' : 'none';
  // on computers and tablets the magnified picture of this step plays right under the text, in the same column; closed by hand it stays closed for this case
  if (sc && innerWidth > 740 && innerHeight > 480 && window.CellView) { const cv = document.getElementById('cvpan'), up = cv && cv.classList.contains('on'); if (cellAuto.c !== cur.c.id) cellAuto = {c:cur.c.id, sc:''}; if (cellAuto.sc !== sc && (up || !cellAuto.sc)) { cellAuto.sc = sc; CellView.open(sc); } }
  syncPlay();
}
