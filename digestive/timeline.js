// "Over time" player for every digestive case (added 2026-12-06).
// Each case gets a sequence of stages (hours, days, weeks) that morph the 3D model: gut findings fade in and darken,
// organs swell, scar or necrose, ascites rises, jaundice deepens, lesions appear and grow, devices go in after treatment,
// and the monitor and labs change. The path forks at the end: "If untreated" and "With treatment".
// Stage: {t, h, d, k, v, lab, show, add, grow, bleed, fx, org, asc, jaund, peri, dev, hide, cam, br:'u'|'t', w}
//   k: how far the case's own findings have developed (0 = normal, 1 = as at presentation, >1 = worse; fx and organ changes scale with it)
//   show: case lesion keys visible (default: all once k >= 0.5); add: extra lesion specs; grow: {lesion key: size multiplier}
//   cam: 'where' (frame the problem), 'close', 'slice', 'wide' or a view id; w: short "Watch:" cue for the 3D view.
import * as C from './core.js?v=978';
import {TL} from './tl1.js?v=978';
import {TL2} from './tl2.js?v=1036';
import {TL3} from './tl3.js?v=978';
import {TL4} from './tl4.js?v=978';

const ALL = {...TL, ...TL2, ...TL3, ...TL4};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[ch]);
const NORMAL = {hr:76, sbp:122, dbp:74, spo2:98, rr:15, t:36.9};
const ORG0 = {uA:0, uB:0, uC:0, uD:0, uE:0, uSc:1};
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
let UI, cur = null, playT = 0, anim = 0;

// a timeline for any case without a written one: built from the case's own findings, mechanism and plan
function autoTL(c, depth) {
  const sick = c.v && (c.v.hr > 100 || c.v.sbp < 100);
  return {st:[
    {t:'Before', h:'Normal anatomy', d:'The organs before the disease starts.', k:0, cam:'where'},
    {t:'Early', h:'The process begins', d:depth?.p || c.sum, k:0.4},
    {t:'Presentation', h:'What you find', d:c.find.slice(0, 3).join('. ') + '.', k:1, cam:'close'},
    {t:'Later', h:'If untreated', d:sick ? 'Without treatment the findings progress and the patient moves toward shock and organ failure.' : 'Without treatment the disease keeps progressing and complications build.', k:1.3, br:'u', v:sick ? {hr:Math.min(150, (c.v.hr || 90) + 18), sbp:Math.max(70, (c.v.sbp || 110) - 18)} : null},
    {t:'After treatment', h:'With treatment', d:c.mgmt.slice(0, 3).join('. ') + '.', k:0.25, br:'t', v:c.g2 || null},
  ]};
}

export function initTimeline(ui, depthOf) {
  UI = ui;
  UI.tlStop = () => { cancelAnimationFrame(anim); clearTimeout(playT); playT = 0; cur = null; UI.labOverride = null; };
  UI.tlRender = c => render(c, depthOf(c.id));
  UI.tlHas = id => !!ALL[id];
}

function stagesOf(br) { return cur.tl.st.filter(s => !s.br || s.br === br); }

function render(c, depth) {
  const box = $('#tlbox'); if (!box) return;
  const tl = ALL[c.id] || autoTL(c, depth);
  cur = {c, tl, br:'u', i:-1, applied:{fx:(c.fx || []).map(f => ({...f})), org:{}, asc:c.asc || 0, jaund:c.jaund || 0, v:{...NORMAL, ...(c.v || {})}, les:null, dev:null, grow:{}}};
  const hasBr = tl.st.some(s => s.br);
  box.innerHTML = `<div class="tl"><div class="tlhd"><b>⏱ Watch it unfold over time</b><span class="small">${tl.st.filter(s => !s.br).length} stages${hasBr ? ', then two endings: untreated or treated' : ''}. The model, monitor and labs change at each one.</span></div>
    <div class="bar tlctl"><button class="btn sm go" id="tlPlay">▶ Play</button>${hasBr ? `<span class="tlfork"><button class="btn sm" data-br="u" aria-pressed="true">If untreated</button><button class="btn sm" data-br="t" aria-pressed="false">With treatment</button></span>` : ''}</div>
    <div class="tlchips" id="tlChips"></div><div class="tlcard" id="tlCard"><p class="small">Tap ▶ Play, or a stage, to watch this case develop on the model.</p></div><div id="tlTrend"></div></div>`;
  $('#tlPlay').onclick = () => playT ? pause() : play();
  box.querySelectorAll('[data-br]').forEach(b => b.onclick = () => { cur.br = b.dataset.br; box.querySelectorAll('[data-br]').forEach(x => x.setAttribute('aria-pressed', x === b)); chips();
    const st = stagesOf(cur.br), first = st.findIndex(s => s.br === cur.br); go(first >= 0 ? first : st.length - 1); });
  chips(); trend();
}

function chips() {
  const st = stagesOf(cur.br), el = $('#tlChips'); if (!el) return;
  el.innerHTML = st.map((s, i) => `<button class="tlchip${s.br ? ' br' + s.br : ''}" data-i="${i}" aria-pressed="${i === cur.i}"><b>${esc(s.t)}</b><span>${esc(s.h)}</span></button>`).join('');
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { pause(); go(+b.dataset.i); });
  trend();
}

function play() {
  const st = stagesOf(cur.br); if (cur.i < 0 || cur.i >= st.length - 1) go(0); else go(cur.i + 1);
  $('#tlPlay').textContent = '⏸ Pause';
  const tick = () => { const s = stagesOf(cur.br); if (cur.i >= s.length - 1) { pause(); return; }
    playT = setTimeout(() => { go(cur.i + 1); tick(); }, Math.max(6500, 3500 + (s[cur.i].d || '').length * 28)); };
  playT = 1; tick();
}
function pause() { clearTimeout(playT); playT = 0; const b = $('#tlPlay'); if (b) b.textContent = '▶ Play'; }

// what the stage looks like: targets for the model, monitor and labs
function target(s) {
  const c = cur.c, k = s.k ?? 1, kk = Math.min(k, 1);
  const fx = (s.fx || (c.fx || []).map(f => ({...f, amt:(f.amt ?? 1) * k}))).map(f => ({...f, amt:Math.max(0, f.amt ?? 1)}));
  const org = {};
  for (const [o, vals] of Object.entries(c.org || {})) { org[o] = {}; for (const [n, x] of Object.entries(vals)) org[o][n] = n === 'uSc' ? 1 + (x - 1) * k : Math.min(1, x * k); }
  for (const [o, vals] of Object.entries(s.org || {})) org[o] = {...(org[o] || {}), ...vals};
  const base = {}; for (const [n, x] of Object.entries(NORMAL)) base[n] = lerp(x, c.v?.[n] ?? x, kk);
  const v = {...base, ...(s.br === 't' && !s.v ? c.g2 || {} : {}), ...(s.v || {})};
  const les = (c.les || []).filter(l => s.show ? s.show.includes(l.key || l.t) : k >= 0.5).concat(s.add || []);
  return {fx, org, v, les, asc:s.asc ?? (c.asc || 0) * kk, jaund:s.jaund ?? Math.min(1, (c.jaund || 0) * k), grow:s.grow || {}, dev:s.dev || c.dev || []};
}

function rebuildLesions(T, s) {
  const key = JSON.stringify(T.les) + '|' + s.bleed;
  if (cur.applied.les === key) return false;
  cur.applied.les = key; C.clearLesions(); C.S.jet = null;
  for (const l of T.les) C.addLesion(s.bleed === false ? {...l, bleed:false} : s.bleed && l.t === 'ulcer' ? {...l, bleed:true} : l);
  cur.applied.grow = {}; return true;
}
function lesionMeshes(key) { const out = []; C.get().root.traverse(o => { if (o.userData?.lesion && o.userData.key === key) out.push(o); }); return out; }

function go(i) {
  const st = stagesOf(cur.br), s = st[i]; if (!s) return; const c = cur.c; cur.i = i;
  $('#tlChips')?.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
  $('#tlChips')?.querySelector(`[data-i="${i}"]`)?.scrollIntoView({block:'nearest', inline:'center', behavior:'smooth'});
  const T = target(s), A = cur.applied;
  // devices and lesions change at once; everything else morphs
  const dk = JSON.stringify(T.dev); if (A.dev !== dk) { A.dev = dk; C.clearDevices(); for (const d of T.dev) if (UI.DEV[d]) C.addDevice(d, UI.DEV[d]); }
  const fresh = rebuildLesions(T, s);
  C.S.peri = s.peri ?? c.peri ?? 0.6;
  // fx: match entries by position and type; new ones grow from 0, missing ones fade to 0
  const kf = f => `${f.from}|${f.to}|${f.type}`, from = new Map(A.fx.map(f => [kf(f), f.amt ?? 1])), keys = new Set([...A.fx.map(kf), ...T.fx.map(kf)]);
  const fxPlan = [...keys].slice(0, 8).map(kk => { const t = T.fx.find(f => kf(f) === kk), a = A.fx.find(f => kf(f) === kk); return {f:{...(t || a)}, a:from.get(kk) ?? 0, b:t ? t.amt : 0}; });
  const orgKeys = new Set([...Object.keys(A.org), ...Object.keys(T.org)]);
  const orgPlan = [...orgKeys].map(o => { const a = {...ORG0, ...(A.org[o] || {})}, b = {...ORG0, ...(T.org[o] || {})}; return {o, a, b}; });
  const growPlan = Object.keys({...A.grow, ...T.grow}).map(kk => ({k:kk, a:fresh ? 1 : A.grow[kk] ?? 1, b:T.grow[kk] ?? 1, m:lesionMeshes(kk)}));
  const v0 = {...A.v}, asc0 = A.asc, j0 = A.jaund, t0 = performance.now(), ms = 1600;
  cancelAnimationFrame(anim);
  const step = () => {
    const p = ease(Math.min(1, (performance.now() - t0) / ms));
    C.setFx(fxPlan.map(x => ({...x.f, amt:lerp(x.a, x.b, p)})).filter(f => f.amt > 0.005));
    for (const {o, a, b} of orgPlan) { const vals = {}; for (const n of Object.keys(ORG0)) vals[n] = lerp(a[n], b[n], p); C.setOrgan(o, vals); }
    const asc = lerp(asc0, T.asc, p); C.setAscites(asc < 0.01 ? 0 : asc); C.GU.uJaund.value = lerp(j0, T.jaund, p);
    for (const g of growPlan) { const sc = lerp(g.a, g.b, p); for (const m of g.m) m.scale.setScalar(sc); }
    const v = {}; for (const n of Object.keys(NORMAL)) v[n] = lerp(v0[n] ?? NORMAL[n], T.v[n] ?? NORMAL[n], p); UI.setVitals(v, false);
    if (p < 1) anim = requestAnimationFrame(step);
    else { A.fx = T.fx.map(f => ({...f})); A.org = T.org; A.asc = T.asc; A.jaund = T.jaund; A.v = T.v; A.grow = T.grow; }
  };
  UI.labOverride = s.lab || (s.k >= 0.9 && !s.br ? c.lab : {}) || {}; step();
  // camera: refocus on what is involved; move only when the stage asks (or the first time)
  const cam = s.cam || (i === 0 ? 'where' : null);
  UI.lesLab = C.lesionSpots();
  if (cam === 'close') { UI.caseFocus(c, false, {outline:false}); UI.caseTour(1); }
  else if (cam === 'slice') { UI.caseFocus(c, false, {outline:false}); UI.caseTour(2); }
  else if (cam && cam !== 'where' && cam !== 'wide' && UI.VIEWS[cam]) { UI.goView(cam); UI.caseFocus(c, false); }
  else if (cam === 'wide') { UI.goView('abd'); UI.caseFocus(c, false); C.frameBox([-13, 80, 2], [13, 120, 20], [0, 0.05, 1], 1.0); }
  else UI.caseFocus(c, cam === 'where');
  if (s.hide) { for (const o of s.hide) C.S.hidden.add(o); C.applyLayers(); }
  C.highlight([], c.keys || []);   // no cyan region tint while the timeline runs, so the true tissue colour shows
  // caption over the 3D view and the card in the panel
  const br = s.br === 'u' ? '<span class="tlb u">If untreated</span> ' : s.br === 't' ? '<span class="tlb t">With treatment</span> ' : '';
  UI.look(`${br}<b>${esc(s.t)}: ${esc(s.h)}.</b> ${esc(s.d)}${s.w ? ` <span class="tlw">${esc(s.w)}</span>` : ''}`);
  const labs = Object.entries(UI.labOverride || {});
  const map = Math.round(T.v.dbp + (T.v.sbp - T.v.dbp) / 3);
  $('#tlCard').innerHTML = `<div class="tlt">${br}<b>${esc(s.t)}</b> · ${esc(s.h)}</div><p>${esc(s.d)}</p>${s.w ? `<p class="tlw"><b>Watch on the model:</b> ${esc(s.w)}</p>` : ''}
    <div class="tlv"><span>HR <b>${Math.round(T.v.hr)}</b></span><span>BP <b>${Math.round(T.v.sbp)}/${Math.round(T.v.dbp)}</b></span><span>MAP <b>${map}</b></span><span>SpO₂ <b>${Math.round(T.v.spo2)}%</b></span><span>RR <b>${Math.round(T.v.rr)}</b></span><span>T <b>${T.v.t.toFixed(1)}</b></span></div>
    ${labs.length ? `<div class="tll">${labs.map(([a, b]) => `<span><b>${esc(a)}</b> ${esc(b)}</span>`).join('')}</div>` : ''}
    <div class="bar" style="margin-top:6px"><button class="btn sm" id="tlPrev" ${i ? '' : 'disabled'}>◀ Earlier</button><button class="btn sm" id="tlNext" ${i < st.length - 1 ? '' : 'disabled'}>Later ▶</button></div>`;
  $('#tlPrev').onclick = () => { pause(); go(i - 1); }; $('#tlNext').onclick = () => { pause(); go(i + 1); };
  trend();
}

// heart rate and MAP across the stages of the chosen path, with the current stage marked
function trend() {
  const el = $('#tlTrend'); if (!el || !cur) return;
  const st = stagesOf(cur.br), pts = st.map(s => target(s).v), n = pts.length; if (n < 2) { el.innerHTML = ''; return; }
  const W = 320, H = 92 + 9, slot = (W - 30) / (n - 1), fit = Math.max(6, Math.floor(slot / 4.5));
  // stage names under the axis: whole words on up to two lines, inside the picture at both ends
  const name = s => { const L = ['']; for (const w of String(s).split(' ')) { const q = L[L.length - 1]; if (!q || (q + ' ' + w).length <= fit) L[L.length - 1] = q ? q + ' ' + w : w; else L.push(w); } return L.length > 2 ? [L[0], L.slice(1).join(' ')] : L; };
  const x = i => 18 + i * (W - 30) / (n - 1), y = val => H - 23 - (Math.max(30, Math.min(170, val)) - 30) / 140 * (H - 35);
  const line = (f, col) => `<polyline fill="none" stroke="${col}" stroke-width="2" points="${pts.map((p, i) => `${x(i).toFixed(1)},${y(f(p)).toFixed(1)}`).join(' ')}"/>` + pts.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(f(p)).toFixed(1)}" r="${i === cur.i ? 4.5 : 2.5}" fill="${col}"/>`).join('');
  const mapOf = p => p.dbp + (p.sbp - p.dbp) / 3;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="tlsvg" role="img" aria-label="Heart rate and MAP over time"><line x1="12" x2="${W - 6}" y1="${y(65)}" y2="${y(65)}" stroke="#ff6a5a" stroke-dasharray="3 4" opacity=".45"/><text x="${W - 8}" y="${y(65) - 3}" fill="#ff8a7a" font-size="9" text-anchor="end">MAP 65</text>
    ${cur.i >= 0 ? `<line x1="${x(cur.i)}" x2="${x(cur.i)}" y1="6" y2="${H - 21}" stroke="#ffd166" opacity=".5"/>` : ''}${line(p => p.hr, '#3ef07a')}${line(mapOf, '#ff6a5a')}
    ${st.map((s, i) => { const e = i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle', px = i === 0 ? 2 : i === n - 1 ? W - 2 : x(i); return name(s.t).map((l, j) => `<text x="${px.toFixed(1)}" y="${H - 11 + j * 9}" fill="#94a3b2" font-size="8" text-anchor="${e}"${l.length > fit + 1 ? ` textLength="${(slot - 4).toFixed(0)}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(l)}</text>`).join(''); }).join('')}</svg>
    <div class="legend"><span><i style="background:#3ef07a"></i>Heart rate</span><span><i style="background:#ff6a5a"></i>MAP</span></div>`;
}
