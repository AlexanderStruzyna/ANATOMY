// Surgery simulator: wiring. Holds the open operation and step, plays it, and fills the side menu:
// Cases (the patient and the steps), Explore (find any structure or incision), Instruments, Operate (do it yourself), About.
import * as THREE from './three.module.min.js';
import {Stage, nameIndex, studio} from './stage.js?v=5';
import {makeTool} from './tools3d.js?v=4';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const OPS = window.SURG_OPS, CASES = window.SURG_CASES, TI = window.SURG_TOOLS, BY = Object.fromEntries(OPS.map(o => [o.id, o]));
const PH = {'Set up':'#7f93a3', Open:'#e0a03a', Expose:'#c9c04a', Control:'#ef6a55', Dissect:'#5fb4e8', Resect:'#b58af0', Repair:'#4fcf9a', Rebuild:'#4fcf9a', Check:'#2bc4e0', Close:'#8fd06a', After:'#7f93a3'};
const phone = () => innerWidth <= 860;
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
window.__simCases = () => OPS.map(o => [o.id, o.n + ': ' + o.dx]);
window.CASEFIND_TEXT = id => { const o = BY[id], c = CASES[id]; return [o.n, o.dx, o.g, c.story, c.why].join(' '); };

// ---------------------------------------------------------------- the operation on screen
const A = {op:null, i:0, t:0, play:false, auto:get('surg:auto') === '1', spd:1, lab:true, wait:0, om:null, ready:false};
let S = null;
try { S = window.__stage = new Stage($('#cv'), {onLabels:drawLabels, onTick:tick, onScope:x => { $('#stage').classList.toggle('scope', x); vig(); }}); }
catch (e) { $('#load').innerHTML = '<span>This device cannot show 3D graphics. The steps and texts still work in the side menu.</span>'; console.error(e); }
const vig = () => { const r = $('#stage').getBoundingClientRect(), d = Math.hypot(r.width, r.height) / 2; $('#sv').style.setProperty('--sr', Math.min(96, Math.max(r.height, Math.min(r.width, r.height * 1.25)) * .53 / d * 100) + '%'); };
addEventListener('resize', vig);
const dur = s => (s.dur || 7) * 1.35;
let tok = 0;
async function openOp(id, i = 0, o = {}) {
  const op = BY[id]; if (!op) return false; const my = ++tok; stop(); A.t = 0;
  if (A.op !== op || !A.ready) { A.op = op; A.i = i; A.ready = false; segs(); if (!S) { A.ready = true; show(i, 1); return true; } $('#load').style.display = 'flex'; $('#load').style.setProperty('--p', '4%'); $('#load span').textContent = 'Preparing: ' + op.n;
    await new Promise(r => setTimeout(r, 30));
    try { const ok = await S.load(op, x => $('#load i').style.setProperty('--p', Math.round(4 + x * 90) + '%')); if (!ok || my !== tok) return false; } catch (e) { if (my === tok) { $('#load').style.display = 'flex'; $('#load').innerHTML = '<span>The 3D model did not load. Check the connection and try again.</span><i></i>'; } console.error(e); return false; }
    S.see = $('#bSee').getAttribute('aria-pressed') === 'true'; $('#load').style.display = 'none'; A.ready = true; segs(); }
  show(i, o.t ?? 0, true); if (o.play) play(); return true;
}
function show(i, t = 0, now) {
  const op = A.op, n = op.steps.length; i = Math.max(0, Math.min(n - 1, i)); const ch = i !== A.i || A.shown !== op.id + i; A.i = i; A.t = t; A.wait = 0;
  if (S && A.ready) { S.playing = false; if (ch) for (const b of $$('#views [data-cam]')) b.setAttribute('aria-pressed', 'false'); S.seek(i, t, now); }
  if (ch) { A.shown = op.id + i; narrate(); marks(); vitals(); if (!A.om) url(); } bar();
}
const url = () => { const u = new URL(location.href); u.searchParams.set('case', A.op.id); if (A.i) u.searchParams.set('step', A.i + 1); else u.searchParams.delete('step'); history.replaceState(null, '', u); };
function play() { if (A.om && A.om.ask) return; if (A.t >= 1) A.t = 0; A.play = true; A.wait = 0; if (S) S.playing = true; bar(); speak(); }
function stop() { A.play = false; if (S) S.playing = false; bar(); if (window.speechSynthesis) speechSynthesis.cancel(); }
function tick(dt) {
  if (!A.play || !A.ready) return; const s = A.op.steps[A.i];
  if (A.t < 1) { A.t = Math.min(1, A.t + dt * A.spd / dur(s)); S.seek(A.i, A.t); bar(); if (A.t >= 1) { S.playing = false; A.wait = Math.max(1.6, ((s.d + (s.w || '')).length / 17 - dur(s)) / A.spd); if (A.om) { A.play = false; bar(); omPlayed(); } else if (!A.auto) stop0(); } return; }
  if (A.auto) { if (A.read && window.speechSynthesis && speechSynthesis.speaking) return; A.wait -= dt; if (A.wait <= 0) { if (A.i < A.op.steps.length - 1) { show(A.i + 1); play(); } else stop0(); } }
}
function stop0() { A.play = false; bar(); }
function step(d) { if (!A.op) return; if (A.om) return; const was = A.play || d > 0; if (d > 0 && A.i >= A.op.steps.length - 1) return; const n = A.i + d; if (d < 0 && A.t > .12 && A.i >= 0) { show(A.i, 0); return; } stop(); show(n); if (was) play(); }
function segs() { $('#segs').innerHTML = A.op.steps.map((s, i) => `<button type="button" data-i="${i}" class="${s.key ? 'k' : ''}" style="--c:${PH[s.ph] || '#5fb4e8'}" title="${i + 1}. ${esc(s.t)}" aria-label="Step ${i + 1}: ${esc(s.t)}"></button>`).join(''); }
function marks() { $$('#segs button').forEach((b, i) => { b.classList.toggle('on', i === A.i); b.style.setProperty('--f', i < A.i ? '100%' : '0%'); }); $$('.stp button[data-i]').forEach(b => b.classList.toggle('on', +b.dataset.i === A.i && b.dataset.o === A.op.id)); }
function bar() {
  const b = $('#bPlay'); const t = A.play && A.t < 1 ? '⏸ Pause' : A.t >= 1 ? '↻ Again' : '▶ Play'; if (b.textContent !== t) b.textContent = t; b.disabled = !A.op; $('#bPrev').disabled = !A.op || !!A.om || (!A.i && A.t === 0); $('#bNext').disabled = !A.op || !!A.om || A.i >= A.op.steps.length - 1;
  if (document.activeElement !== $('#scrub') || A.play) $('#scrub').value = Math.round(A.t * 1000); $('#scrub').disabled = !!(A.om && A.om.ask); const sg = $$('#segs button')[A.i]; if (sg) sg.style.setProperty('--f', Math.round(A.t * 100) + '%');
}
const vAt = i => { const v = {...{bp:'122/74', hr:76, spo2:99, co:36}, ...((CASES[A.op.id] || {}).v || {})}; for (let k = 0; k <= i; k++) { const x = A.op.steps[k].v; if (x) { for (const [a, b] of Object.entries(x)) v[a === 'o2' ? 'spo2' : a === 'etco2' ? 'co' : a] = b; } } return v; };
const AWAKE = {ctr:1, inguinal:1, csection:1};
function vitals() {
  const v = vAt(A.i), sys = parseInt(v.bp), box = $('#vit'); box.style.display = $('#bVit').getAttribute('aria-pressed') === 'true' ? '' : 'none';
  box.innerHTML = `<div class="hr ${v.hr > 110 || v.hr < 50 ? 'al' : ''}"><span>HR</span><b>${v.hr}</b></div><div class="bp ${sys < 95 || sys > 170 ? 'al' : ''}"><span>BP</span><b>${esc(v.bp)}</b></div><div class="sp ${v.spo2 < 92 ? 'al' : ''}"><span>SpO₂</span><b>${v.spo2}%</b></div>` + (AWAKE[A.op.id] || A.i < 1 || A.op.steps[A.i].ph === 'After' ? '' : `<div class="co"><span>EtCO₂</span><b>${v.co}</b></div>`);
}
const thumb = k => `<img alt="" data-th="${k}">`;
const toolChip = k => TI[k] && k !== 'none' ? `<button type="button" class="tool" data-tool="${k}">${thumb(k)}<span>${esc(TI[k][0])}</span></button>` : '';
function narrate() {
  const s = A.op.steps[A.i], n = A.op.steps.length; $('#hud small').textContent = `${s.ph} · step ${A.i + 1} of ${n}`; $('#key').style.display = s.key ? 'block' : 'none';
  if (A.om) { $('#hud b').textContent = A.om.ask ? 'What next?' : s.t; return; }
  $('#hud b').textContent = s.t; const tools = [...new Set([s.i, ...(s.u || []).map(u => u[0])])].filter(k => k && TI[k]);
  $('#nar').style.setProperty('--c', PH[s.ph] || '#35b8a0');
  $('#nar').innerHTML = `<h2><span class="ph">${esc(s.ph)}</span>${A.i + 1}. ${esc(s.t)}</h2><p>${esc(s.d)}</p>${s.w ? `<p class="why"><b>Why:</b> ${esc(s.w)}</p>` : ''}${s.dn ? `<p class="dn"><b>Watch out:</b> ${esc(s.dn)}</p>` : ''}${proNote(s)}<div>${tools.map(toolChip).join('')}</div>`; const pd = $('#nar details.pro'); if (pd) pd.addEventListener('toggle', () => { try { localStorage.setItem('surgery:pro', pd.open ? '1' : '0'); } catch (e) {} });
  $('#nar').scrollTop = 0; thumbs($('#nar'));
}
// read aloud: the most natural voice the device offers (neural and enhanced voices first), spoken one sentence at a time with short pauses
const VRANK = [/natural|neural/i, /premium|enhanced|siri/i, /^Google US English/i, /\b(Ava|Evan|Zoe|Joelle|Nathan|Allison|Samantha|Aria|Jenny|Guy|Michelle)\b/i, /Google/i];
function voices() { return (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(v => /^en/i.test(v.lang)); }
function bestVoice() { const L = voices(), want = get('surgery:voice'); if (!L.length) return null; const w = want && L.find(v => v.name === want); if (w) return w; const sc = v => { let s = 0; VRANK.forEach((r, i) => { if (r.test(v.name)) s = Math.max(s, 50 - i * 8); }); if (/en[-_]US/i.test(v.lang)) s += 6; if (/compact|eloquence|espeak|Albert|Bad News|Bells|Boing|Bubbles|Cellos|Jester|Organ|Trinoids|Whisper|Zarvox|Fred|Junior|Ralph|Kathy|Superstar|Wobble|Good News|Rocko|Grandma|Grandpa|Eddy|Flo|Reed|Sandy|Shelley/i.test(v.name)) s -= 40; return s; }; return L.slice().sort((a, b) => sc(b) - sc(a))[0]; }
const sayText = t => t.replace(/\bmm Hg\b/g, 'millimeters of mercury').replace(/(\d)\s*cm\b/g, '$1 centimeters').replace(/(\d)\s*mm\b/g, '$1 millimeters').replace(/(\d)\s*mL\b/g, '$1 milliliters').replace(/\bmg\/dL\b/g, 'milligrams per deciliter').replace(/(\d)\s*mg\b/g, '$1 milligrams').replace(/(\d) to (\d)/g, '$1 to $2').replace(/\bIV\b/g, 'I V').replace(/\bICU\b/g, 'I C U').replace(/\bCT\b/g, 'C T').replace(/\s*\(([^)]{1,60})\)/g, ', $1,');
let sayN = 0;
// extra technical detail for one step (notes.js), folded state remembered
function proNote(s) { const N = (window.SURG_NOTES || {})[A.op.id], t = N && N[s.t]; if (!t) return ''; let open = true; try { open = localStorage.getItem('surgery:pro') !== '0'; } catch (e) {} return `<details class="pro"${open ? ' open' : ''}><summary>🔬 In detail</summary><p>${esc(t)}</p></details>`; }
function speak() { if (!A.read || !window.speechSynthesis || A.om) return; speechSynthesis.cancel(); const s = A.op.steps[A.i], v = bestVoice(), id = ++sayN, parts = [s.t + '.', ...sayText(`${s.d} ${s.w || ''} ${s.dn ? 'Caution. ' + s.dn : ''}`).match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []].map(x => x.trim()).filter(Boolean);
  parts.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US'; u.rate = +(get('surgery:rate') || .96); u.pitch = 1; if (i === 0) u.rate *= .94; speechSynthesis.speak(u); }); }
function voicePick() { const el = $('#bVoice'); if (!el) return; const L = voices(), b = bestVoice(); el.hidden = !A.read || L.length < 2; el.innerHTML = L.map(v => `<option value="${esc(v.name)}"${b && v.name === b.name ? ' selected' : ''}>${esc(v.name.replace(/Microsoft |Online \(Natural\) - .*| \(.*?\)$/g, m => /Natural/.test(m) ? ' (natural)' : m.startsWith('Microsoft') ? '' : m))}</option>`).join(''); }
if (window.speechSynthesis) speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', voicePick);

// ---------------------------------------------------------------- labels: a name beside each part, a line to the exact spot, never on top of each other
const LB = new Map(); let lastL = [], HID = new Set(), hidT = 0;
// once the picture rests, names of things that lie behind something else get a dashed line and a hollow dot
const rest = () => { clearTimeout(hidT); hidT = setTimeout(() => { if (!S || !A.ready || A.play || S.tw || document.hidden) return; try { HID = S.hidden(); } catch (e) { console.error(e); } S.dirty = 1; }, 380); };
function drawLabels(L) {
  lastL = L; const sig = L.map(l => l.name + (l.x | 0) + ',' + (l.y | 0)).join(); if (sig !== drawLabels.s) { drawLabels.s = sig; if (HID.size) HID = new Set(); rest(); } const box = $('#lay'), svg = box.firstElementChild, on = A.lab && A.ready && !(A.om && (A.om.ask || A.om.tap)); if (!on) L = [];
  const W = box.clientWidth, H = box.clientHeight, small = W < 520, use = L.slice(0, small ? 5 : 9), seen = new Set(), rows = [];
  for (const l of use) { const id = l.name + (typeof l.ref === 'string' ? l.ref : ''); if (seen.has(id)) continue; seen.add(id); let e = LB.get(id); if (!e) { const d = document.createElement('div'); d.className = 'lb'; d.textContent = l.name; d.onclick = () => partCard(l.name, l.ref); box.append(d); e = {d, w:d.offsetWidth, h:d.offsetHeight}; LB.set(id, e); } if (!e.w) { e.w = e.d.offsetWidth; e.h = e.d.offsetHeight; } if (e.side == null || Math.abs(l.x - W / 2) > W * .12) e.side = l.x < W / 2 ? -1 : 1; rows.push({l, e}); }
  for (const [id, e] of LB) if (!seen.has(id)) { e.d.remove(); LB.delete(id); }
  const top = small ? 92 : 100, out = []; for (const sd of [-1, 1]) { const R = rows.filter(r => r.e.side === sd).sort((a, b) => a.l.y - b.l.y); let y = 0; for (const r of R) { const gap = small ? 18 : 54; let x = sd < 0 ? r.l.x - gap - r.e.w : r.l.x + gap; x = Math.max(6, Math.min(W - r.e.w - 6, x)); let yy = Math.max(r.l.y - r.e.h / 2 - (small ? 14 : 18), y, x + r.e.w > W - 118 || x < 300 ? top : 8); r.x = x; r.y = yy; y = yy + r.e.h + 4; } let ov = y - H + 6; if (ov > 0) for (let k = R.length - 1; k >= 0 && ov > 0; k--) { R[k].y -= ov; if (k && R[k - 1].y + R[k - 1].e.h + 4 > R[k].y) ov = R[k - 1].y + R[k - 1].e.h + 4 - R[k].y; else ov = 0; } out.push(...R); }
  // the two sides may still meet in the middle on a narrow screen
  for (let k = 0; k < 3; k++) for (const a of out) for (const b of out) if (a !== b && a.y <= b.y && a.x < b.x + b.e.w + 4 && b.x < a.x + a.e.w + 4 && b.y < a.y + a.e.h + 3) b.y = a.y + a.e.h + 4;
  let g = ''; for (const r of out) { r.e.d.style.transform = `translate(${Math.round(r.x)}px,${Math.round(r.y)}px)`; const ax = Math.max(r.x, Math.min(r.x + r.e.w, r.l.x)), ay = r.l.y < r.y ? r.y : r.l.y > r.y + r.e.h ? r.y + r.e.h : r.y + r.e.h / 2; g += `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)}L${r.l.x.toFixed(1)} ${r.l.y.toFixed(1)}" stroke="#dff" stroke-opacity=".85" stroke-width="1.3" fill="none"${HID.has(r.l.name) ? ' stroke-dasharray="4 4"' : ''}/><circle cx="${r.l.x.toFixed(1)}" cy="${r.l.y.toFixed(1)}" r="3.4" ${HID.has(r.l.name) ? 'fill="rgba(6,20,24,.7)" stroke="#fff"' : 'fill="#fff" stroke="#0a2a30"'} stroke-width="1.2"/>`; }
  if (svg.__g !== g) { svg.innerHTML = g; svg.__g = g; }
}

// ---------------------------------------------------------------- floating card (movable, resizable)
const pop = $('#popI'); let onClose = null;
(function () { const hd = pop.querySelector('.eh'), rz = pop.querySelector('.rsz'); let m = null, sx, sy, r;
  const dn = k => e => { if (e.target.closest('button')) return; m = k; sx = e.clientX; sy = e.clientY; r = pop.getBoundingClientRect(); Object.assign(pop.style, {left:r.left + 'px', top:r.top + 'px', right:'auto', bottom:'auto', width:r.width + 'px'}); e.currentTarget.setPointerCapture(e.pointerId); e.preventDefault(); };
  const mv = e => { if (!m) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (m === 'm') { pop.style.left = Math.max(60 - r.width, Math.min(innerWidth - 60, r.left + dx)) + 'px'; pop.style.top = Math.max(2, Math.min(innerHeight - 40, r.top + dy)) + 'px'; } else { pop.style.width = Math.max(230, r.width + dx) + 'px'; pop.style.height = Math.max(140, r.height + dy) + 'px'; pop.style.maxHeight = 'none'; } };
  for (const [e, k] of [[hd, 'm'], [rz, 'r']]) { e.addEventListener('pointerdown', dn(k)); e.addEventListener('pointermove', mv); e.addEventListener('pointerup', () => m = null); e.addEventListener('pointercancel', () => m = null); }
  pop.querySelector('.ex').onclick = closeCard; pop.querySelector('.emin').onclick = () => pop.classList.toggle('min'); })();
function closeCard() { pop.classList.remove('on'); if (onClose) onClose(); onClose = null; if (S && S.op) S.glow(null); }
function card(t, html, off) { if (onClose) onClose(); onClose = off || null; pop.classList.remove('min'); pop.querySelector('.et').textContent = t; const b = pop.querySelector('.eb'); b.innerHTML = html; b.scrollTop = 0; pop.style.height = ''; pop.classList.add('on'); thumbs(b); return b; }
let NI = null; nameIndex(OPS).then(m => { NI = m; explore(); }).catch(e => console.error(e));
const info = n => window.SURG_PINFO.find(x => x[0].test(n));
function partCard(name, key) {
  if (A.om && A.om.tap) return; const f = info(name), isL = typeof key === 'string' && key.startsWith('L:'), k = typeof key === 'string' ? key : null, L = isL && A.op.layers.find(x => 'L:' + x.k === key), here = [];
  if (k && A.op) A.op.steps.forEach((s, i) => { if ((s.lb || []).some(l => (Array.isArray(l) ? l[1] : l) === k)) here.push(i); }); const oth = NI && NI.get(name) ? NI.get(name).filter(x => x[0] !== A.op.id).slice(0, 8) : [];
  const b = card(name, (f ? `<h3>What it is</h3><p>${esc(f[1])}</p><h3>Why it matters here</h3><p>${esc(f[2])}</p>` : `<p>Part of this operation: ${esc(A.op.n.toLowerCase())}.</p>`) + (L ? `<h3>Layer</h3><p>Number ${A.op.layers.indexOf(L) + 1} of ${A.op.layers.length} from the skin inward in this operation.</p>` : '') +
    (k && !isL ? `<p><button type="button" class="btn sm" data-look>🎯 Best view</button></p>` : '') + (here.length ? `<h3>In this operation</h3><div class="list">${here.slice(0, 6).map(i => `<button type="button" class="btn sm" data-go="${A.op.id}|${i}">${i + 1}. ${esc(A.op.steps[i].t)}</button>`).join('')}</div>` : '') + (oth.length ? `<h3>Also seen in</h3><div class="list">${oth.map(x => `<button type="button" class="btn sm" data-go="${x[0]}|${x[1]}">${esc(BY[x[0]].n)}: ${esc(BY[x[0]].steps[x[1]].t)}</button>`).join('')}</div>` : ''));
  if (k && !isL && S) S.glow(k); const lk = b.querySelector('[data-look]'); if (lk) lk.onclick = () => lookAt(k);
}
function lookAt(k) { if (!S || !A.ready) return; let p = null; try { const o = S.obj[k]; p = o ? (o.grp ? o.grp.position.clone() : o.c && o.c.getPointAt(.5)) : S.parts[k] ? S.anchor(k) : null; } catch (e) {} const c = S.op.steps[A.i].cam, inside = S.inside; if (!p) { S.setCam(c); return; } if (inside) { S.ctl.target.copy(p); S.dirty = 2; } else S.goCam({at:p, d:Math.max(9, S.op.f.L * .75), el:72}); S.glow(k); }
// a tap that is not a drag: name what was touched
(function () { const c = $('#cv'); let x, y, t; c.addEventListener('pointerdown', e => { x = e.clientX; y = e.clientY; t = Date.now(); }); c.addEventListener('pointerup', e => { if (!S || !A.ready || Math.hypot(e.clientX - x, e.clientY - y) > 7 || Date.now() - t > 600) return; const r = c.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
  if (A.om && A.om.tap) return omTap(px, py); if (A.om && A.om.ask) return; let h = null; try { h = S.pick(px, py); } catch (er) { console.error(er); }
  const near = lastL.map(l => [Math.hypot(l.x - px, l.y - py), l]).sort((a, b) => a[0] - b[0])[0]; if (near && near[0] < 14) return partCard(near[1].name, near[1].ref);
  if (!h) return closeCard(); if (h.layer) return partCard(h.layer.n, 'L:' + h.layer.k); const P = h.part; if (P && P.name) partCard(P.name, P.k); }); })();

// ---------------------------------------------------------------- instrument pictures: every tool drawn once from its 3D shape
let TR = null; const TH = {};
function toolRig() { if (TR) return TR; const r = new THREE.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true}); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; const s = new THREE.Scene(), g = new THREE.PMREMGenerator(r); s.environment = g.fromScene(studio(), .03).texture; g.dispose(); const k = new THREE.DirectionalLight('#fff', 1.6); k.position.set(4, 8, 6); s.add(k, new THREE.AmbientLight('#cfe0ea', .35)); return TR = {r, s, c:new THREE.PerspectiveCamera(24, 1.5, .1, 500)}; }
function toolScene(k) { const T = toolRig(), g = new THREE.Group(), t = makeTool(k); if (t.userData.jaw) t.userData.jaw(.35); t.rotation.set(0, Math.PI / 2, 0); g.add(t); const b = new THREE.Box3().setFromObject(t), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()); t.position.sub(c); g.userData.r = Math.max(z.x / 2, z.y * .8, z.z * .8, 1); T.s.add(g); return g; }
function drawTool(g, w, h, rx, ry, zoom = 1) { const T = toolRig(); T.r.setSize(w, h, false); T.c.aspect = w / h; g.rotation.set(rx, ry, 0); const d = g.userData.r / Math.tan(12 * Math.PI / 180) / Math.min(1.45, T.c.aspect) * 1.08 / zoom; T.c.position.set(0, 0, d + g.userData.r * .25); T.c.lookAt(0, 0, 0); T.c.updateProjectionMatrix(); T.r.render(T.s, T.c); }
let thQ = []; function thumbs(root) { for (const im of root.querySelectorAll('img[data-th]:not([src])')) { const k = im.dataset.th; if (TH[k]) im.src = TH[k]; else thQ.push(im); } if (thQ.length && !thumbs.on) { thumbs.on = 1; requestAnimationFrame(pump); } }
function pump() { const t0 = performance.now(); while (thQ.length && performance.now() - t0 < 12) { const im = thQ.shift(), k = im.dataset.th; if (!im.isConnected && !TH[k]) continue; if (!TH[k]) try { const g = toolScene(k); drawTool(g, 192, 128, .45, -.35); TH[k] = toolRig().r.domElement.toDataURL('image/png'); TR.s.remove(g); } catch (e) { TH[k] = 'data:,'; console.error(e); } if (TH[k] !== 'data:,') im.src = TH[k]; } if (thQ.length) requestAnimationFrame(pump); else thumbs.on = 0; }
function toolCard(k) {
  const t = TI[k]; if (!t) return; const used = []; for (const o of OPS) o.steps.forEach((s, i) => { if ((s.i === k || (s.u || []).some(u => u[0] === k)) && !used.some(u => u[0] === o.id)) used.push([o.id, i]); }); let g = null, run = true;
  const b = card(t[0], `<canvas class="tv" width="760" height="380" aria-label="3D view of the instrument"></canvas><h3>What it does</h3><p>${esc(t[2])}</p><h3>How to know it</h3><p>${esc(t[3])}</p><h3>What can go wrong</h3><p>${esc(t[4])}</p>${used.length ? `<h3>See it at work</h3><div class="list">${used.slice(0, 7).map(u => `<button type="button" class="btn sm" data-go="${u[0]}|${u[1]}">${esc(BY[u[0]].n)}: ${esc(BY[u[0]].steps[u[1]].t)}</button>`).join('')}</div>` : ''}`, () => { run = false; if (g) TR.s.remove(g); });
  const cv = b.querySelector('canvas'), q = cv.getContext('2d'); if (k === 'none') { cv.remove(); return; } try { g = toolScene(k); } catch (e) { cv.remove(); return; } let rx = .45, ry = -.35, zm = 1, drag = null, idle = 0, dirty = true; const ptr = new Map();
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); drag = 1; }; cv.onpointermove = e => { const p = ptr.get(e.pointerId); if (!p) return; const two = [...ptr.values()]; if (ptr.size === 2) { const o = two.find(x => x !== p), a = Math.hypot(p[0] - o[0], p[1] - o[1]), n = Math.hypot(e.clientX - o[0], e.clientY - o[1]); zm = Math.max(.7, Math.min(5, zm * n / Math.max(a, 1))); } else { ry += (e.clientX - p[0]) * .01; rx += (e.clientY - p[1]) * .01; } p[0] = e.clientX; p[1] = e.clientY; dirty = true; idle = 0; }; cv.onpointerup = cv.onpointercancel = e => ptr.delete(e.pointerId); cv.onwheel = e => { e.preventDefault(); zm = Math.max(.7, Math.min(5, zm * (e.deltaY < 0 ? 1.1 : .9))); dirty = true; };
  let last = 0; (function fr(now) { if (!run || !cv.isConnected) return; requestAnimationFrame(fr); if (document.hidden || now - last < 30) return; last = now; if (!drag) { ry += .006; dirty = true; } if (!dirty) return; dirty = false; const w = Math.min(1100, cv.clientWidth * Math.min(2, devicePixelRatio || 1)) | 0, h = (w * cv.clientHeight / Math.max(1, cv.clientWidth)) | 0; if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const vis = TR.s.children.filter(c => c.isGroup && c !== g); vis.forEach(c => c.visible = false); drawTool(g, w, h, rx, ry, zm); vis.forEach(c => c.visible = true); q.clearRect(0, 0, w, h); q.drawImage(TR.r.domElement, 0, 0, w, h); })(0);
}

// ---------------------------------------------------------------- side menu
function tab(p) { $$('.tab[data-p]').forEach(t => t.setAttribute('aria-selected', t.dataset.p === p)); $$('.pane').forEach(x => x.classList.toggle('on', x.id === 'p-' + p)); if (p === 'tools') toolsPane(); if (p === 'treat') omPane(); }
$$('.tab[data-p]').forEach(t => t.onclick = () => tab(t.dataset.p));
const groups = () => { const m = new Map(); for (const o of OPS) { if (!m.has(o.g)) m.set(o.g, []); m.get(o.g).push(o); } return m; };
function caseList() { $('#caselist').innerHTML = [...groups()].map(([g, l], i) => `<details class="grp"${i < 3 ? ' open' : ''}><summary>${esc(g)}<i>${l.length}</i></summary><div class="list">${l.map(o => `<button type="button" class="btn" data-c="${o.id}">${esc(o.n)}<small>${esc(o.dx)}</small></button>`).join('')}</div></details>`).join(''); }
const kv = v => `<div class="kv">${[['HR', v.hr], ['BP', v.bp], ['SpO₂', v.spo2 + '%']].map(x => `<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>`;
const stepList = o => `<ol class="stp">${o.steps.map((s, i) => `<li><button type="button" data-o="${o.id}" data-i="${i}" data-go="${o.id}|${i}" style="--c:${PH[s.ph] || '#5fb4e8'}"><em>${i + 1}</em><span>${esc(s.t)}</span>${s.key ? '<span class="kf">⚠ Safety</span>' : ''}</button></li>`).join('')}</ol>`;
// the deeper layer (deep.js): disease mechanism, physiology on the table, anatomy, technique, trouble
const DEEP = window.SURG_DEEP || {};
const DSEC = [['p', '🧬 What went wrong in the body'], ['ph', '🫀 Physiology on the table'], ['an', '🧠 Anatomy the surgeon must know'], ['te', '🔪 Technique in detail'], ['ba', '⚠ Trouble on the table']];
function deepPart(d, k) { const v = d[k]; if (!v) return ''; if (k === 'p') return `<ol class="chain">${v.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`; if (k === 'ph') return `<p>${esc(v)}</p>`; if (k === 'te') return `<ol class="chain">${v.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`; return v.map(r => `<div class="rk"><b>${esc(r[0])}</b><br>${k === 'ba' ? '<span class="small">What to do:</span> ' : ''}${esc(r[1])}</div>`).join(''); }
function deepHtml(id, open) { const d = DEEP[id]; if (!d) return ''; return DSEC.map(([k, n], i) => `<details class="grp dp"${open === k || (open === undefined && i === 0) ? ' open' : ''}><summary>${n}</summary>${deepPart(d, k)}</details>`).join(''); }
function deepCard(k) { if (!A.op || !DEEP[A.op.id]) return; card('Deeper: ' + A.op.n, deepHtml(A.op.id, k || 'te')); }
function openCase(id, i, t) {
  const o = BY[id], c = CASES[id]; if (!o) return; if (A.om) omQuit(); setTimeout(() => window.CrossSim && window.CrossSim.open(id), 0);
  $('#casebox').innerHTML = `<h2>${esc(o.n)}</h2><button type="button" class="cwbtn" id="goSteps">🎬 Step by step</button><button type="button" class="btn jumptx" id="goOm">🎯 Operate it yourself</button><p><b>${esc(c.pt)}</b><br>${esc(o.dx)}</p>${kv(c.v)}<p>${esc(c.story)}</p><h3>On examination</h3><ul>${c.find.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>Tests</h3><ul>${c.tests.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${deepHtml(id)}<h3>Why operate</h3><p>${esc(c.why)}</p><h3>Other choices</h3><p>${esc(c.alt)}</p><h3>The operation</h3>${stepList(o)}<h3>What can go wrong afterward</h3>${c.risk.map(r => `<div class="rk"><b>${esc(r[0])}</b><br>${esc(r[1])}<br><span class="small">What to do:</span> ${esc(r[2])}</div>`).join('')}`;
  document.title = o.n + ' \u2013 Surgery simulator'; tab('cases'); return openOp(id, i || 0, {t});
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-c]'), g = e.target.closest('[data-go]'), t = e.target.closest('[data-tool]');
  if (c && c.closest('#caselist')) return void openCase(c.dataset.c); if (t) return toolCard(t.dataset.tool);
  if (g) { const [o, i] = g.dataset.go.split('|'); if (A.om) omQuit(); const same = A.op && A.op.id === o && A.ready && $('#casebox').firstChild; if (!same) openCase(o, +i).then(ok => { if (ok) play(); }); else { stop(); show(+i); play(); } if (phone()) { if (g.closest('.pop')) closeCard(); up(); } return; }
  if (e.target.closest('#goSteps')) { stop(); show(0); A.auto = true; auto(); play(); up(); }
  if (e.target.closest('#goOm')) { tab('treat'); omStart(A.op.id); }
});
const up = () => { if (phone()) $('.stagecol').scrollIntoView({behavior:'smooth', block:'start'}); };

// Explore: incisions, and every structure the steps point at
const INC = [['Midline laparotomy', 'splenectomy', 'Xiphoid to pubis through the white line. Fast, bloodless, reaches everything.'], ['Four small ports', 'lapchole', 'Gas lifts the wall, a camera looks in.'], ['McBurney (gridiron)', 'openappy', 'Splits three muscles along their fibers.'], ['Groin', 'inguinal', 'Above and parallel to the inguinal ligament.'], ['Pfannenstiel', 'csection', 'Low and curved, muscles parted and not cut.'], ['Under the ribs (subcostal)', 'nephrectomy', 'Straight onto liver, spleen or kidney.'], ['Curved cut above the groin', 'kidtx', 'Reaches the iliac vessels without entering the belly.'], ['Median sternotomy', 'cabg', 'Splits the breastbone to reach the heart.'], ['Thoracotomy', 'lobectomy', 'Between the ribs, on top of the lower rib.'], ['Along the neck muscle', 'cea', 'Leads to the carotid artery.'], ['Neck crease (collar)', 'thyroid', 'Hidden in a fold, strap muscles parted.'], ['Question-mark scalp cut', 'sdh', 'Room for a bone flap of 12 by 15 cm.'], ['Low back', 'disc', '3 cm beside the midline, under a microscope.'], ['Back of the hip', 'tha', 'Splits the gluteus maximus.'], ['Front of the knee', 'tka', 'Straight down the middle, joint opened beside the kneecap.'], ['Four-compartment', 'fasc', 'Two long cuts free all four compartments.'], ['Groin over the artery', 'embol', 'Up and down over the femoral pulse.'], ['Palm', 'ctr', 'In line with the ring finger.']];
function explore() {
  const p = $('#p-exp'); p.innerHTML = `<h2>Explore</h2><p class="small">Tap anything on the 3D body for a card. Or find it here: every structure opens at a step where you can see it.</p><input type="search" id="xq" placeholder="Search a structure: ureter, carotid, omentum" aria-label="Search a structure" autocomplete="off"><div id="xr" class="list"></div><h3>Incisions and their layers</h3>${INC.map(([n, o, d]) => `<details class="grp"><summary>${esc(n)}</summary><p>${esc(d)}</p><ol>${(BY[o].layers || []).map(l => `<li>${esc(l.n)}</li>`).join('')}</ol><p><button type="button" class="btn sm" data-go="${o}|2">▶ Watch it: ${esc(BY[o].n)}</button></p></details>`).join('')}`;
  const inp = $('#xq'), names = NI ? [...NI.keys()].sort((a, b) => a.localeCompare(b)) : []; const draw = () => { const q = inp.value.trim().toLowerCase(); let l = names; if (q) l = window.SMARTFIND ? [...SMARTFIND.rank(q, names, n => n, n => n)] : names.filter(n => n.toLowerCase().includes(q));
    const max = q ? 30 : 8; $('#xr').innerHTML = l.slice(0, max).map(n => { const e = NI.get(n)[0]; return `<button type="button" class="btn sm" data-x="${esc(n)}">${esc(n)}<small>${esc(BY[e[0]].n)}, step ${e[1] + 1}</small></button>`; }).join('') + (l.length > max ? `<span class="small">${l.length - max} more. Type a name to narrow the list.</span>` : !l.length ? '<span class="small">Nothing found. Try another word.</span>' : ''); };
  inp.oninput = draw; draw(); $('#xr').onclick = e => { const b = e.target.closest('[data-x]'); if (b) findPart(b.dataset.x); };
}
async function findPart(n) { const e = NI && NI.get(n); if (!e) return false; const [o, i, k] = e[0]; if (A.om) omQuit(); if (!A.op || A.op.id !== o || !A.ready) { const pane = $('.tab[aria-selected=true]')?.dataset.p; await openCase(o, i, 1); if (pane === 'exp') setTimeout(() => tab('exp'), 60); } else { stop(); show(i, 1); } if (phone()) up(); setTimeout(() => partCard(n, k), 250); return true; }
window.PartFocus = {index:() => NI ? [...NI.keys()].map(n => ({label:n})) : [], focus:findPart};

function toolsPane() { const p = $('#p-tools'); if (p.firstChild) return; const F = new Map(); for (const [k, t] of Object.entries(TI)) { if (k === 'none') continue; if (!F.has(t[1])) F.set(t[1], []); F.get(t[1]).push(k); }
  const T = {Cut:'Cutting and sealing', Hold:'Holding tissue', Clamp:'Clamps', Staple:'Staplers and clips', Sew:'Sewing', Clear:'Clearing the field', Retract:'Retractors', Laparoscopic:'Laparoscopic and robotic', Bone:'Bone, joint and skull', Vessel:'Vessels and heart', Airway:'Airway', Implant:'Implants'};
  p.innerHTML = `<h2>Instruments</h2><p class="small">Tap one to turn it around in 3D and see where it is used.</p><input type="search" id="tq" placeholder="Search instruments: clamp, Kelly, retractor" aria-label="Search instruments">` + [...F].map(([f, l]) => `<section><h3>${T[f] || f}</h3><div class="grid">${l.map(k => `<button type="button" data-tool="${k}" data-s="${esc((TI[k].join(' ')).toLowerCase())}">${thumb(k)}<span>${esc(TI[k][0])}</span></button>`).join('')}</div></section>`).join('');
  $('#tq').oninput = e => { const w = e.target.value.toLowerCase().split(/\s+/).filter(Boolean); p.querySelectorAll('section').forEach(s => { let n = 0; s.querySelectorAll('button').forEach(b => { const ok = w.every(x => b.dataset.s.includes(x)); b.style.display = ok ? '' : 'none'; n += ok; }); s.style.display = n ? '' : 'none'; }); }; thumbs(p); }

// ---------------------------------------------------------------- Operate: do the operation yourself
// For each step: a decision if the case has one there, then choose the instrument or the next move, watch it happen, and now and then tap a structure.
const best = () => { try { return JSON.parse(get('surg:best') || '{}'); } catch (e) { return {}; } };
function omPane() {
  const p = $('#p-treat'), o = A.om, B = best();
  if (!o) { p.innerHTML = `<h2>🎯 Operate</h2><p>You are the surgeon. Choose the next move, pick the right instrument, decide when things go wrong, and tap the structures on the 3D body. The questions appear under the picture.</p><h3>Operation</h3><select id="omsel" aria-label="Operation">${[...groups()].map(([g, l]) => `<optgroup label="${esc(g)}">${l.map(x => `<option value="${x.id}"${A.op === x ? ' selected' : ''}>${esc(x.n)}${B[x.id] ? ' (best ' + B[x.id] + '%)' : ''}</option>`).join('')}</optgroup>`).join('')}</select><h3>Level</h3><div class="kv"><button type="button" class="btn" data-lv="g" aria-pressed="${omLv() === 'g'}">Guided<br><span class="small">The name of each step is given</span></button><button type="button" class="btn" data-lv="x" aria-pressed="${omLv() === 'x'}">Expert<br><span class="small">No help, you name the next move</span></button></div><p><button type="button" class="btn go" id="omgo">Scrub in and start</button></p>`;
    p.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { put('surg:lv', b.dataset.lv); mlv = b.dataset.lv; omPane(); }); $('#omgo').onclick = () => omStart($('#omsel').value); return; }
  const pc = o.n ? Math.round(o.ok / o.n * 100) : 100; p.innerHTML = `<h2>${esc(A.op.n)}</h2><div class="score"><b>${o.ok} of ${o.n}</b><span>right at the first try (${pc}%)</span></div><p class="small">Step ${A.i + 1} of ${A.op.steps.length}. Answer under the picture.</p><p><button type="button" class="btn sm" id="omx">Stop operating</button></p>${o.miss.length ? `<h3>To look at again</h3>${o.miss.map(m => `<div class="rk">${esc(m[0])}<br><span class="small">Answer:</span> ${esc(m[1])}</div>`).join('')}` : ''}`; $('#omx').onclick = () => { omQuit(); omPane(); };
}
let mlv = null; const omLv = () => mlv || get('surg:lv') || 'g';
async function omStart(id) { closeCard(); if (A.om) omQuit(); tab('treat'); if (!A.op || A.op.id !== id || !$('#casebox').firstChild) { await openCase(id); setTimeout(() => tab('treat'), 60); tab('treat'); } else { stop(); show(0); } A.om = {id, i:0, ok:0, n:0, miss:[], ask:null, tap:null, q:[]}; omStep(0); up(); }
function omQuit() { A.om = null; if (A.op) { A.shown = null; show(A.i, A.t); } }
const letters = 'ABCD'; let turn = Math.floor(Math.random() * 4);
function omAsk(q, right, wrong, o = {}) { // right: text or tool key; wrong: [[text or key, why]]; the right answer moves around evenly
  const om = A.om, w = shuf(wrong).slice(0, 3), all = w.map(x => ({t:x[0], y:x[1]})); turn = (turn + 1 + (Math.random() < .5 ? 0 : 2)) % 4; all.splice(Math.min(turn, all.length), 0, {t:right, ok:1}); om.ask = {q, first:true}; narrate(); omPane(); bar();
  const N = $('#nar'); N.innerHTML = `<h2>${esc(q)}</h2>${o.sub ? `<p class="small">${esc(o.sub)}</p>` : ''}<div class="opt ${o.tool ? '' : 'one'}">${all.map((a, i) => `<button type="button" data-a="${i}">${o.tool ? thumb(a.t) + `<span>${esc(TI[a.t][0])}</span>` : `<b>${letters[i]}</b><span>${esc(a.t)}</span>`}</button>`).join('')}</div><div class="fb"></div>`; N.scrollTop = 0; thumbs(N);
  N.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = all[+b.dataset.a], F = N.querySelector('.fb'); if (!om.ask) return; if (a.ok) { b.classList.add('good'); om.n++; if (om.ask.first) om.ok++; else om.miss.push([q, o.tool ? TI[right][0] : right]); om.ask = null; F.innerHTML = `<p class="why"><b>Right.</b> ${esc(o.why || '')}</p><p><button type="button" class="btn go" data-on>${o.next || 'Go on'} ▶</button></p>`; N.querySelectorAll('[data-a]').forEach(x => x.disabled = true); F.querySelector('[data-on]').onclick = () => omNext(); F.scrollIntoView({block:'nearest'}); omPane(); } else { b.classList.add('bad'); b.disabled = true; om.ask.first = false; F.innerHTML = `<p class="dn"><b>Not this one.</b> ${esc(a.y)}</p>`; F.scrollIntoView({block:'nearest'}); } });
}
function omStep(i) {
  const om = A.om, op = A.op, s = op.steps[i], c = CASES[op.id]; om.i = i; om.q = []; for (const a of c.ask.filter(a => a.s === i)) om.q.push(() => omAsk(a.q, a.a, a.w, {why:a.why}));
  const gen = s.ph === 'Set up' || s.ph === 'After';
  if (!gen) { const byTool = s.i && s.i !== 'none' && TI[s.i] && (omLv() === 'g' || i % 2 === 0);
    if (byTool) om.q.push(() => { const fam = TI[s.i][1], pool = [...new Set(OPS.flatMap(o => o.steps.map(x => x.i)))].filter(k => k && k !== s.i && k !== 'none' && TI[k] && !(s.u || []).some(u => u[0] === k)), lap = op.lap ? pool.filter(k => TI[k][1] === 'Laparoscopic') : [], w = shuf(lap).slice(0, 2).concat(shuf(pool.filter(k => !lap.includes(k) && TI[k][1] !== fam))).slice(0, 3); omAsk(omLv() === 'g' ? `${s.t}: which instrument?` : 'Which instrument do you ask for now?', s.i, w.map(k => [k, `${TI[k][0]}: ${TI[k][2]}`]), {tool:1, sub:omLv() === 'g' ? '' : `Phase: ${s.ph}. ${i ? 'Done so far: ' + op.steps[i - 1].t + '.' : ''}`, why:TI[s.i][2], next:'Do it'}); });
    else om.q.push(() => { const l = op.steps.map((x, j) => [x, j]).filter(([x, j]) => j > i && x.ph !== 'After' && x.t !== s.t), e = op.steps.map((x, j) => [x, j]).filter(([x, j]) => j < i && x.ph !== 'Set up' && x.t !== s.t), w = shuf(l).slice(0, 3).concat(shuf(e)).slice(0, 3); omAsk('What is the next move?', s.t, w.map(([x, j]) => [x.t, j > i ? 'That comes later. Something has to happen first.' : 'That has been done already.']), {sub:i ? 'Done so far: ' + op.steps[i - 1].t + '.' : '', why:s.w, next:'Do it'}); }); }
  om.q.push(() => { om.ask = om.tap = null; A.shown = null; show(i, 0); const N = $('#nar'); N.innerHTML = `<h2><span class="ph" style="--c:${PH[s.ph]}">${esc(s.ph)}</span>${i + 1}. ${esc(s.t)}</h2><p>${esc(s.d)}</p><p class="why"><b>Why:</b> ${esc(s.w || '')}</p><p><button type="button" class="btn sm" data-skip>Skip ahead ▶</button></p>`; N.querySelector('[data-skip]').onclick = () => { if (A.t < 1) { A.t = 1; S && S.seek(i, 1); } A.play = false; bar(); omPlayed(); }; omPane(); if (S) play(); else omPlayed(); });
  omNext();
}
function omNext() { const om = A.om; if (!om) return; const f = om.q.shift(); if (f) return f(); if (om.i < A.op.steps.length - 1) omStep(om.i + 1); else omEnd(); }
function omPlayed() {
  const om = A.om, s = A.op.steps[om.i]; if (!om || om.done === om.i) return; om.done = om.i; const pts = S ? S.labelPts().filter(l => typeof l.ref === 'string' && !l.ref.startsWith('L:') && (S.parts[l.ref] || S.obj[l.ref])) : [];
  let H0 = new Set(); try { H0 = S.hidden(); } catch (e) {} const far = pts.filter(p => !H0.has(p.name) && pts.every(q => q === p || Math.hypot(p.x - q.x, p.y - q.y) > 34)); const N = $('#nar');
  if (far.length && om.i % 3 && pts.length > 1) { const p = far[om.i % far.length]; om.tap = {p, first:true}; S.render(); $('#hud b').textContent = 'Tap: ' + p.name; N.innerHTML = `<h2>Tap the ${esc(p.name.charAt(0).toLowerCase() === p.name.charAt(0) || /^[A-Z][a-z]/.test(p.name) ? p.name.charAt(0).toLowerCase() + p.name.slice(1) : p.name)} on the 3D picture</h2><p class="small">You can turn and zoom first.</p><div class="fb"></div><p><button type="button" class="btn sm" data-sh>Show me</button></p>`; N.querySelector('[data-sh]').onclick = () => tapDone(false); omPane(); return; }
  goOn();
}
function goOn() { const N = $('#nar'); if (N.querySelector('[data-on]')) return; const last = A.om.i >= A.op.steps.length - 1; N.querySelector('[data-skip]')?.closest('p').remove(); N.insertAdjacentHTML('beforeend', `<p><button type="button" class="btn go" data-on>${last ? 'Finish' : 'Next'} ▶</button></p>`); const b = N.querySelector('[data-on]'); b.onclick = () => omNext(); b.scrollIntoView({block:'nearest'}); }
function omTap(x, y) { const T = A.om.tap, p = S.labelPts().find(l => l.ref === T.p.ref); let h = null; try { h = S.pick(x, y); } catch (e) {} const ok = (h && h.part && h.part.k === T.p.ref) || (p && Math.hypot(p.x - x, p.y - y) < 26); if (ok) return tapDone(true); const n = h && (h.layer ? h.layer.n : h.part && h.part.name); T.first = false; $('#nar .fb').innerHTML = `<p class="dn"><b>Not there.</b> ${n ? 'That is: ' + esc(n) + '.' : 'Nothing to name there.'}</p>`; }
function tapDone(ok) { const om = A.om, T = om.tap; om.tap = null; om.n++; if (ok && T.first) om.ok++; else om.miss.push(['Find on the body: ' + T.p.name, 'Step ' + (om.i + 1) + ', ' + A.op.steps[om.i].t]); S.glow(T.p.ref); S.dirty = 2; setTimeout(() => S.glow(null), 2200); const f = info(T.p.name); $('#hud b').textContent = A.op.steps[om.i].t; $('#nar').innerHTML = `<h2>${ok ? 'Right' : 'Here it is'}: ${esc(T.p.name)}</h2>${f ? `<p>${esc(f[1])}</p><p class="why"><b>Why it matters:</b> ${esc(f[2])}</p>` : ''}`; omPane(); goOn(); }
function omEnd() { const om = A.om, pc = Math.round(om.ok / Math.max(1, om.n) * 100), B = best(); if (!(B[om.id] >= pc)) { B[om.id] = pc; put('surg:best', JSON.stringify(B)); } const miss = om.miss; A.om = null; A.shown = A.op.id + A.i; bar();
  $('#nar').innerHTML = `<h2>${pc >= 85 ? 'Well done' : pc >= 60 ? 'Good work, a few things to review' : 'Watch it once more, then try again'}: ${om.ok} of ${om.n} right at the first try</h2><p><button type="button" class="btn go" data-re>Operate again</button> <button type="button" class="btn" data-w>🎬 Watch step by step</button></p>${miss.length ? `<p><b>To look at again</b></p>${miss.map(m => `<div class="rk">${esc(m[0])}<br><span class="small">Answer:</span> ${esc(m[1])}</div>`).join('')}` : ''}`; $('#nar [data-re]').onclick = () => omStart(om.id); $('#nar [data-w]').onclick = () => { A.shown = null; show(0); play(); }; omPane(); }

$('#p-about').innerHTML = `<h2>About</h2><p>${OPS.length} whole operations with ${OPS.reduce((a, o) => a + o.steps.length, 0)} animated steps, on a real 3D body. Every step shows what is done, why, what can go wrong and which instruments are used.</p><h3>How to use it</h3><ul><li><b>Cases:</b> pick a patient, read the story, then press <b>🎬 Step by step</b>.</li><li><b>Under the picture:</b> play, pause, or drag the slider to run a step forward and back by hand. The colored bar jumps to any step. An orange line under a part of the bar marks a safety step.</li><li><b>On the picture:</b> drag to turn, pinch or scroll to zoom, tap anything for a card. A dashed line means the part lies behind something in this view.</li><li><b>🎯 Operate:</b> do the operation yourself.</li><li><b>See through:</b> takes the drapes and the wall of the body away.</li></ul><h3>Keep in mind</h3><p>Surgeons differ in the details, and each hospital has its own protocols. Bodies differ too. Some steps are shown with the wound held wider open than in real life so that you can see. This is for learning and not a guide for doing surgery.</p><h3>Sources</h3><p class="small">Body model: BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan. Bones and muscles of the limbs come from the same source as in the bones simulator. Instruments, implants and tissue looks were made for this simulator. Medical content follows common surgical teaching and guidelines, including the critical view of safety (SAGES), the STITCH trial for closing the abdomen, RESCUE-ASDH for subdural hematoma, the AAOS hip fracture guideline, and CDC vaccine advice after splenectomy.</p>`;

// ---------------------------------------------------------------- controls
$('#bPlay').onclick = () => { if (!A.op) return; if (A.play && A.t < 1) stop(); else { play(); } };
$('#bPrev').onclick = () => step(-1); $('#bNext').onclick = () => step(1);
$('#segs').onclick = e => { const b = e.target.closest('[data-i]'); if (b && !A.om) { stop(); show(+b.dataset.i); play(); } };
$('#scrub').oninput = e => { if (!A.op) return; A.play = false; if (S) S.playing = false; A.t = e.target.value / 1000; if (S && A.ready) S.seek(A.i, A.t); bar(); };
$('#scrub').onchange = e => e.target.blur();
$('#spd').onchange = e => { A.spd = +e.target.value; };
const auto = () => { $('#bAuto').setAttribute('aria-pressed', A.auto); put('surg:auto', A.auto ? '1' : '0'); }; auto(); $('#bAuto').onclick = () => { A.auto = !A.auto; auto(); if (A.auto && !A.play) play(); };
$('#bDeep').onclick = () => deepCard();
$('#bVoice').onchange = e => { put('surgery:voice', e.target.value); speak(); };
$('#bRead').onclick = e => { A.read = !A.read; e.currentTarget.setAttribute('aria-pressed', !!A.read); voicePick(); if (A.read) speak(); else if (window.speechSynthesis) speechSynthesis.cancel(); }; if (!window.speechSynthesis) { $('#bRead').remove(); $('#bVoice').remove(); }
$('#views').onclick = e => { const b = e.target.closest('[data-cam]'); if (!b || !S || !A.ready) return; const c = b.dataset.cam; $$('#views [data-cam]').forEach(x => x.setAttribute('aria-pressed', x === b && !!c)); if (c) S.goCam(c); else { S.setCam(A.op.steps[A.i].cam); S.user = false; } };
$('#bMore').onclick = e => { const v = $('#views').classList.toggle('all'); e.currentTarget.setAttribute('aria-expanded', v); };
const tog = (id, f) => { const b = $(id); b.onclick = () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); f(v); }; };
tog('#bSee', v => { if (S) { S.see = v; if (A.ready) S.apply(); S.dirty = 2; } }); tog('#bLab', v => { A.lab = v; if (S) S.dirty = 2; }); tog('#bVit', () => A.op && vitals()); tog('#bBig', v => { document.body.classList.toggle('big', v); $('#bBig').textContent = v ? '⤡ Smaller' : '⤢ Bigger'; setTimeout(vig, 60); });
addEventListener('keydown', e => { if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.id !== 'scrub') return; if (document.querySelector('#gdcard.on')) return; if (e.key === ' ' && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); $('#bPlay').click(); } else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'Escape') { if (pop.classList.contains('on')) closeCard(); else if (document.body.classList.contains('big')) $('#bBig').click(); } });

caseList(); explore(); vig(); omPane();
const Q = new URLSearchParams(location.search), first = BY[Q.get('case')];
window.__surg = {A, S, openCase, openOp, show, play, stop, omStart, omNext, toolCard, partCard, findPart};
if (first) openCase(first.id, Math.max(0, (+Q.get('step') || 1) - 1)); else { // no case picked: show an operation in progress so the first screen is the real thing
  A.op = BY.splenectomy; openOp('splenectomy', 7, {t:1}); }
