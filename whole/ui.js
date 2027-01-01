// Whole-patient simulator: the page. The body (stage.js), the bedside monitor, the step player and the side menu.
// Everything shown is computed: cases.js lists problems, sim.js runs them through the shared physiology.
import {Stage, VIEWS} from './stage.js?v=1191';
import {THREE} from './body.js?v=475';
import {Monitor} from './monitor.js?v=1032';
import {panes} from './ui2.js?v=903';
import {SHOT, PV, turn, sig} from './shots.js?v=1032';
import {READ, table, tidy, pictures, hasPictures} from './tests.js?v=1191';
import {MORE} from './more.js?v=1191';
import {TX as DTX, PB as DPB} from './moreinfo.js?v=1191';
import {info as scnInfo, open as openScene} from './scenes.js?v=800';
const WB = window.WB, P = WB.P, T = WB.T, INFO = window.WB_INFO, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])), r0 = Math.round, f1 = x => (+x).toFixed(1);
const A = window.__wb = {c: null, w: null, steps: [], i: 0, lab: true, s: null, focus: null, L: {skin: 1, muscle: 0, bone: 2, organ: 2, vessel: 2}, auto: 0};
const BY = {}; for (const c of WB.CASES) BY[c.id] = c;
window.__simCases = () => WB.CASES.map(c => [c.id, c.n]);
const pname = id => P[id] ? (P[id].short || P[id].n) : id, sysOf = id => WB.SYS[P[id].sys] || WB.SYS.msk;
const sideTxt = p => p.side && /side/.test(JSON.stringify(P[p.id].opt || {})) ? (p.side === 'R' ? ', right' : ', left') : '';
const sevTxt = p => { const o = (P[p.id].opt || {}).sev; return Array.isArray(o) && p.sev ? ' (' + o[p.sev - 1] + ')' : ''; };
A.plabel = p => pname(p.id) + sideTxt(p) + (p.id === 'burn' ? `, ${p.tbsa}% of the body` : p.id === 'preg' ? `, ${p.weeks} weeks` : p.id === 'stemi' ? (p.wall === 2 ? ', lower wall and right ventricle' : ', front wall') : '') + sevTxt(p);

// ---------------------------------------------------------------- the body
let S = null;
try { S = window.__stage = new Stage($('#cv'), {onLabels: drawLabels, onPick: partCard, onLoad: (on, p) => { if (typeof on === 'number') { p = on; on = on < 1; } $('#load').style.display = on === false ? 'none' : 'flex'; if (p) $('#load i').style.setProperty('--p', r0(p * 100) + '%'); }}); S.init('?m=1').then(() => { $('#load').style.display = 'none'; S.setSex(A.c ? A.c.pt.sex : 'M'); S.layers(A.L); A.redraw && A.redraw(true); }).catch(e => { console.error(e); $('#load').innerHTML = '<span>The 3D body did not load. Check the connection and reload the page.</span>'; }); }
catch (e) { $('#load').innerHTML = '<span>This device cannot show 3D graphics. The cases, steps and numbers still work.</span>'; console.error(e); }
const mon = new Monitor($('#mon'));
const padMon = () => { const m = $('#mon'), wide = innerWidth > 860; if (S) S.pad(wide && !m.hidden && !m.classList.contains('off') ? m.offsetWidth + 10 : 0, wide || A.mode !== 'steps' ? 0 : $('#hud').offsetTop + 62); $('#hud').style.maxWidth = wide && !m.hidden ? `calc(100% - ${m.offsetWidth + 30}px)` : ''; };
$('#mon .mn').onclick = () => { if (innerWidth <= 860) { $('#mon').classList.toggle('big'); mon.size(); } };
$('#mBig').onclick = () => { $('#mon').classList.toggle('big'); mon.size(); padMon(); }; $('#mOff').onclick = () => { const o = $('#mon').classList.toggle('off'); $('#mOff').textContent = o ? '+' : '–'; padMon(); };
// views and layers
const VMAIN = ['whole', 'head', 'chest', 'abdomen', 'pelvis'], VMORE = ['brain', 'neck', 'heart', 'chestR', 'chestL', 'ruq', 'luq', 'flank', 'legR', 'legL', 'armR', 'armL', 'spine', 'back', 'side'];
$('#views .vv').innerHTML = VMAIN.map(v => `<button type="button" class="btn sm" data-v="${v}">${VIEWS[v].n}</button>`).join('') + VMORE.filter(v => VIEWS[v]).map(v => `<button type="button" class="btn sm mv more" data-v="${v}" hidden>${VIEWS[v].n}</button>`).join('') + '<button type="button" class="btn sm mv" id="bV2" aria-expanded="false">More views ▾</button>';
$('#bV2').onclick = e => { const o = e.target.getAttribute('aria-expanded') !== 'true'; e.target.setAttribute('aria-expanded', o); $$('#views .more').forEach(b => b.hidden = !o); };
$('#bMore').onclick = e => { const o = $('#views').classList.toggle('all'); e.target.setAttribute('aria-expanded', o); };
$('#views .vv').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b && S) { S.go(b.dataset.v); markView(b.dataset.v); } });
function markView(v) { $$('#views [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); }
const LY = [['skin', 'Skin'], ['muscle', 'Muscle'], ['bone', 'Bones'], ['organ', 'Organs'], ['vessel', 'Vessels']], LVN = ['off', 'see-through', 'solid'];
function drawLayers() { $('#views .ll').innerHTML = LY.map(([k, n]) => `<button type="button" class="btn sm ly mv" data-l="${k}" data-v="${A.L[k]}" title="${n}: ${LVN[A.L[k]]}. Tap to change.">${n}: ${LVN[A.L[k]]}</button>`).join(''); }
$('#views .ll').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; const k = b.dataset.l; A.L[k] = (A.L[k] + 2) % 3; A.userL = true; drawLayers(); S && S.layers(A.L); });
drawLayers();
$('#bLab').onclick = e => { A.lab = !A.lab; e.target.setAttribute('aria-pressed', A.lab); S && S.labels(); };
$('#bBig').onclick = e => { const o = document.body.classList.toggle('big'); e.target.setAttribute('aria-pressed', o); e.target.textContent = o ? '⤡ Smaller' : '⤢ Bigger'; boxSet(); setTimeout(() => { S && S.size(); mon.size(); }, 60); };
$('#cv').addEventListener('dblclick', () => { A.L.skin = A.L.skin ? 0 : 1; A.userL = true; drawLayers(); S && S.layers(A.L); });
// labels with leader lines, kept apart
const LB = new Map();
function drawLabels(L) {
  const box = $('#lay'), svg = box.firstElementChild, W = box.clientWidth, H = box.clientHeight, small = W < 520; if (!A.lab) L = []; L = L.slice(0, small ? 3 : 8); const seen = new Set(), rows = [];
  for (const l of L) { seen.add(l.txt); let e = LB.get(l.txt); if (!e) { const d = document.createElement('div'); d.className = 'lb'; d.textContent = l.txt; d.onclick = () => partCard({id: l.key, name: l.txt}); box.append(d); e = {d, w: d.offsetWidth, h: d.offsetHeight}; LB.set(l.txt, e); } if (!e.w || e.W !== W) { e.w = e.d.offsetWidth; e.h = e.d.offsetHeight; e.W = W; e.side = null; } if (e.side == null || Math.abs(l.x - W / 2) > W * .14) e.side = l.x < W / 2 ? -1 : 1; rows.push({l, e}); }
  for (const [k, e] of LB) if (!seen.has(k)) { e.d.remove(); LB.delete(k); }
  const monR = $('#mon').hidden ? 0 : $('#mon').offsetHeight + 14, hudH = $('#hud').offsetTop + $('#hud').offsetHeight + 6; let g = '';
  for (const sd of [-1, 1]) { const top = sd < 0 || small ? hudH : Math.max(monR, 10); let R = rows.filter(r => r.e.side === sd).sort((a, b) => a.l.y - b.l.y), y = top; for (const r of R) { r.y = Math.max(y, r.l.y - r.e.h / 2); y = r.y + r.e.h + 5; } let ov = y - H + 8; for (let k = R.length - 1; k >= 0 && ov > 0; k--) { const mv = Math.min(ov, R[k].y - top); R[k].y -= mv; ov = k ? R[k - 1].y + R[k - 1].e.h + 5 - R[k].y : 0; }
    for (const r of R) { const x = sd < 0 ? 8 : W - r.e.w - 8; r.e.d.style.transform = `translate(${r0(x)}px,${r0(r.y)}px)`; const ax = sd < 0 ? x + r.e.w : x, ay = r.y + r.e.h / 2; if (r.l.x > x && r.l.x < x + r.e.w && r.l.y > r.y && r.l.y < r.y + r.e.h) continue; g += `<path d="M${r0(ax)} ${r0(ay)}L${r0(r.l.x)} ${r0(r.l.y)}" stroke="#061016" stroke-opacity=".6" stroke-width="3.4"/><path d="M${r0(ax)} ${r0(ay)}L${r0(r.l.x)} ${r0(r.l.y)}" stroke="#dff" stroke-opacity=".9" stroke-width="1.3"/><circle cx="${r0(r.l.x)}" cy="${r0(r.l.y)}" r="3.2" fill="#dff" stroke="#061016"/>`; } }
  if (svg.__g !== g) { svg.innerHTML = g; svg.__g = g; }
}
// ---------------------------------------------------------------- movable card
const pop = $('#popI'); pop.querySelector('.ex').onclick = () => pop.classList.remove('on'); pop.querySelector('.emin').onclick = () => pop.classList.toggle('min');
function card(t, h) { pop.classList.remove('min'); pop.querySelector('.et').textContent = t; pop.querySelector('.eb').innerHTML = h; pop.querySelector('.eb').scrollTop = 0; pop.classList.add('on'); }
A.card = card;
{ let d = null; const eh = pop.querySelector('.eh'), rz = pop.querySelector('.rsz');
  eh.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const b = pop.getBoundingClientRect(); d = {x: e.clientX - b.left, y: e.clientY - b.top, m: 'mv'}; eh.setPointerCapture(e.pointerId); });
  rz.addEventListener('pointerdown', e => { const b = pop.getBoundingClientRect(); d = {x: e.clientX, y: e.clientY, w: b.width, h: b.height, m: 'rz'}; rz.setPointerCapture(e.pointerId); pop.style.left = b.left + 'px'; pop.style.top = b.top + 'px'; pop.style.right = 'auto'; pop.style.bottom = 'auto'; });
  const mv = e => { if (!d) return; if (d.m === 'mv') { const w = pop.offsetWidth; pop.style.left = Math.max(4 - w + 80, Math.min(innerWidth - 80, e.clientX - d.x)) + 'px'; pop.style.top = Math.max(4, Math.min(innerHeight - 44, e.clientY - d.y)) + 'px'; pop.style.right = 'auto'; pop.style.bottom = 'auto'; } else { pop.style.width = Math.max(240, d.w + e.clientX - d.x) + 'px'; pop.style.height = Math.max(150, d.h + e.clientY - d.y) + 'px'; pop.style.maxHeight = 'none'; } };
  eh.addEventListener('pointermove', mv); rz.addEventListener('pointermove', mv); const up = () => { d = null; }; eh.addEventListener('pointerup', up); rz.addEventListener('pointerup', up); eh.addEventListener('pointercancel', up); rz.addEventListener('pointercancel', up); }
const SIMN = {'brain-sim': 'Brain', heart: 'Heart', lungs: 'Lungs and ventilator', renal: 'Kidney', blood: 'Blood and labs', 'nervous-system': 'Nerves', vascular: 'Vessels', digestive: 'Digestive', endocrine: 'Endocrine', musculoskeletal: 'Bones and muscles', reproductive: 'Reproductive', surgery: 'Surgery', senses: 'Skin, eyes and ENT'};
const deep = (sim, q) => sim && SIMN[sim] ? `<p><a class="btn sm" href="../${sim}/${q ? '?find=' + encodeURIComponent(q) : ''}">Go deeper in the ${esc(SIMN[sim])} simulator →</a></p>` : '';
A.deep = deep;
function infoOf(id) { if (!id) return null; return INFO[id] || INFO[id.replace(/[RLM]$/, '')] || (/^m[A-Z]/.test(id) ? INFO.m : null) || (/^(rml|rll|lul|lll)$/.test(id) ? INFO.rul : null); }
function partCard(u) {
  if (!u) return; if (u.fx || u.kind) return fxCard(u); const id = u.id, inf = infoOf(id), name = u.name || (S && S.P[id] && S.P[id].n) || id; if (!inf) { if (u.name && A.s) return fxCard({fx: id, name: u.name}); return; }
  const sys = WB.SYS[inf[0]], now = A.s ? A.s.probs.filter(p => !p.gone && partsOf(p).includes(id)) : [];
  card(name, `<p class="small">${sys[1]} ${esc(sys[0])}</p><h3>What it does for the whole body</h3><p>${esc(inf[1])}</p>${inf[2] ? `<h3>When it fails</h3><p>${esc(inf[2])}</p>` : ''}${now.length ? `<h3>In this patient</h3>${now.map(p => `<p><b>${esc(A.plabel(p))}.</b> ${esc(P[p.id].what)}</p>`).join('')}` : ''}<div class="chips"><button type="button" class="btn sm" data-solo="${esc(id)}">Best view</button><button type="button" class="btn sm" data-alone="${esc(id)}">Show it alone</button></div>${deep(inf[3], inf[4])}`);
}
const partsOf = p => { const v = WB.viewOf(A.s, p.id); return v ? v.lb.map(l => l[1]) : []; };
function fxCard(u) { const own = A.scene && (A.scene.fx.find(x => x.id === u.fx) || {}); const pid = own && own.own, tx = own && own.tx; if (tx) return card(T[tx].n, `<p>${esc(T[tx].txt)}</p>`); if (pid) return probCard(pid); if (u.name) card(u.name, '<p class="small">Part of what is shown for this patient.</p>'); }
function probCard(pid) {
  const d = P[pid], p = A.s && A.s.probs.find(q => q.id === pid), sys = sysOf(pid), find = p ? WB.find(A.s, pid) : [];
  card(p ? A.plabel(p) : d.n, `<p class="small">${sys[1]} ${esc(sys[0])}${d.chronic ? ' · long-term condition' : ''}</p><h3>What is happening</h3><p>${esc(d.what)}</p>${find.length ? `<h3>What you find now</h3><ul>${find.filter(Boolean).map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}${(d.tx || []).length ? `<h3>What it needs</h3><ul>${d.tx.map(([id, ph, note]) => T[id] ? `<li>${esc(T[id].n)}${note ? ' <span class="small">(' + esc(note) + ')</span>' : ''}</li>` : '').join('')}</ul>` : ''}<div class="chips"><button type="button" class="btn sm" data-pv="${pid}">Show on the body</button></div>${A.probMore(pid)}${deep(d.link && d.link[0], d.link && d.link[1])}`);
}
A.probCard = probCard;
document.addEventListener('click', e => { const b = e.target.closest('[data-solo],[data-alone],[data-pv],[data-prob]'); if (!b) return; if (b.dataset.solo && S) { S.focus([b.dataset.solo]); } else if (b.dataset.alone && S) { const id = b.dataset.alone; const hide = Object.keys(S.P).filter(k => k !== id && S.P[k].mesh.userData.layer !== 'space'); S.layers(A.L, [], hide); S.focus([id]); A.alone = true; } else if (b.dataset.pv) { focusProb(b.dataset.pv); } else if (b.dataset.prob) { focusProb(b.dataset.prob); probCard(b.dataset.prob); } });
// ---------------------------------------------------------------- showing a state on the body and the monitor
// make see-through whatever solid part stands between the camera and the things the labels point at
function reveal(vw, L, see, hide, lb, sc) {
  const ps = S.pose(vw); if (!ps) return []; S.anch = new Map(); const block = new Set(), keep = new Set(), skinOn = L.skin === 2, rows = [], devN = new Map();
  for (const l of lb) { const key = l[1]; let pt, slack = 1.2, own = null; const isPart = typeof key === 'string' && S.P[key];
    if (isPart) { if (S.P[key].v === 0 || S.P[key].mesh.userData.layer === 'space') { rows.push({l, drop: 1}); continue; } pt = S.surf(key, ps.p); S.anch.set(key, pt); keep.add(key); slack = .8; }
    else { pt = S.point(key); if (!pt) continue; const f = typeof key === 'string' && sc.fx.find(x => x.id === key); if (f && f.k === 'les') { slack = Math.min(Math.max(1.2, (f.r || 2) * .8), 5); own = f.on && f.on.length ? f.on : ['organ', 'bone', 'muscle', 'skin']; } else if (f) slack = 2.2; }
    const H = S.hits(pt, ps.p, typeof key === 'string' ? key : null), B = []; for (const h of H) if (h.ly === 'dev') devN.set(h.id, h.n);
    // a painted injury belongs to the nearest surface of its own layer in front of it: the label ends there and that part stays solid
    if (own) { const o = H.filter(h => own.includes(h.ly) && h.d < 9).sort((a, b) => a.d - b.d)[0]; if (o) { keep.add(o.id); if (o.d > .3) S.anch.set(key, o.pt.clone()); for (const h of H) if (h.d > o.d + .3) B.push(h.id); } else for (const h of H) if (h.d > slack) B.push(h.id); }
    else for (const h of H) if (h.d > slack) B.push(h.id);
    rows.push({l, B}); }
  // a label whose target sits behind another label's own part cannot be shown honestly in this view: leave it out
  const out = []; for (const r of rows) { if (r.drop || r.B.some(id => keep.has(id))) continue; out.push(r.l); r.B.forEach(id => block.add(id)); }
  if (out.length) lb.splice(0, lb.length, ...out, ...lb.filter(l => !rows.some(r => r.l === l)));
  const all = [...block].filter(id => !keep.has(id) && !(skinOn && (id === 'skin' || id === 'breast'))), add = all.filter(id => S.P[id]), dev = all.filter(id => !S.P[id]); if (add.length) S.layers(L, [...see, ...add], hide); S.fx.mute(dev); A.revDev = dev.map(id => devN.get(id) || '').filter(Boolean); return add;
}
function revNote(hide) { const e = $('#rev'); if (!e) return; const ids = [...new Set([...(A.rev || []), ...(hide || [])])].filter(id => S.P[id] && S.P[id].mesh.userData.name), n = [...(A.revDev || []), ...ids.map(id => S.P[id].mesh.userData.name.split(' (')[0])]; e.hidden = !n.length && !A.noRev; if (innerWidth <= 860) { e.innerHTML = A.noRev ? '<u>Clear the view again</u>' : `${n.length} part${n.length > 1 ? 's' : ''} moved aside · <u>Show</u>`; return; } e.innerHTML = A.noRev ? 'All parts shown. <u>Clear the view again</u>' : `Out of the way for this view: ${esc(n.slice(0, 4).join(', '))}${n.length > 4 ? ' and ' + (n.length - 4) + ' more' : ''}. <u>Show them</u>`; }
function show(s, o = {}) {
  A.s = s; if (!s) { $('#mon').hidden = true; padMon(); return; } const sc = A.scene = WB.scene(s);
  const hp = sc.fx.filter(x => x.k === 'hperit'); if (hp.length > 1) { const big = hp.reduce((a, b) => (b.ml > a.ml ? b : a)); big.ml = hp.reduce((a, b) => a + (b.ml || 0), 0); sc.fx = sc.fx.filter(x => x.k !== 'hperit' || x === big); }
  if (S && S.ready) { S.setSex(s.pt.sex); S.apply(sc.fx, o.now); S.phys(sc.phys); const v = o.pid ? WB.viewOf(s, o.pid) : null, sh = o.shot || {}, L = {...A.L, ...(v && v.layers && !A.userL ? v.layers : {}), ...(sh.L && !A.userL ? sh.L : {})}; let see = [...(sh.tx ? [] : v ? v.see : []), ...(sh.see || [])], hide = [...(sh.tx ? [] : v ? v.hide : []), ...(sh.hide || [])]; const pv = !sh.tx && o.pid ? PV(o.pid, s.probs.find(q => q.id === o.pid)) : null; if (pv && pv.see) see.push(...pv.see); if (A.noRev) { see = []; hide = []; } S.layers(L, see, hide); A.alone = false;
    const lb = sh.lb ? sh.lb.slice() : v ? v.lb.slice() : []; for (const x of sc.fx) if (x.k === 'dev' && x.tx && (!o.pid && !sh.lb || o.tx === x.tx)) lb.push([T[x.tx].n.split(' (')[0], x.id]); if (!o.pid && !sh.lb) for (const p of s.probs) { if (P[p.id].chronic && s.probs.length > 4) continue; const w = WB.viewOf(s, p.id); if (w && w.lb[0]) lb.push([pname(p.id), w.lb[0][1]]); }
    if (!lb.length) for (const p of s.probs) { if (p.gone || P[p.id].chronic) continue; const w = WB.viewOf(s, p.id); if (w && w.lb[0]) lb.push([pname(p.id), w.lb[0][1]]); }
    S.lab = lb; S.anch = null; S.fx.mute([]); A.revDev = []; let vw = o.view === false ? null : sh.view || o.view || (v && (pv || v.view)) || 'whole';
    if (vw && sh.dev) { const at = S.point(sh.dev); if (at) { const sd = at.x < -2 ? -1 : at.x > 2 ? 1 : .35; vw = turn({c: [at.x, at.y, at.z * .7 + 3], w: 30, h: 32, d: [sd * .75, .18, at.z < 4 ? -1 : 1]}, sh.n || 0); } }
    const need = vw && sh.rev !== false && !(typeof vw === 'object' && vw.h > 100 && !(sh.L && sh.L.skin === 2)) && (o.pid || sh.lb || sh.dev) && !A.noRev, ck = need && o.shot ? [S.w, S.h, S.padR, S.padT, JSON.stringify(L), s.t].join() : '';
    if (ck && sh.memo && sh.memo.k === ck) { const m = sh.memo; A.rev = m.add; A.revDev = m.revDev; S.anch = new Map(m.anch); lb.splice(0, lb.length, ...m.lb); if (m.add.length) S.layers(L, [...see, ...m.add], hide); S.fx.mute(m.dev); }
    else { A.rev = need ? reveal(vw, L, see, hide, lb, sc) : []; if (ck) sh.memo = {k: ck, add: A.rev, revDev: A.revDev, anch: [...S.anch], lb: lb.slice(), dev: [...(S.fx.muted || [])]}; }
    revNote([...hide, ...see]);
    if (vw && !o.stay) { S.go(vw, o.now); markView(typeof vw === 'string' ? vw : ''); } }
  $('#mon').hidden = false; mon.set(s); padMon();
}
A.show = show;
function focusProb(pid) { if (!A.s) return; A.focus = pid; show(A.s, {pid}); const p = A.s.probs.find(q => q.id === pid); $('#hud b').textContent = p ? A.plabel(p) : ''; if (innerWidth < 861) $('#stage').scrollIntoView({behavior: 'smooth', block: 'start'}); }
A.redraw = now => { if (A.s) show(A.s, {pid: A.focus, now}); };
// ---------------------------------------------------------------- tabs
function tab(p) { $$('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.p === p)); $$('.pane').forEach(x => x.classList.toggle('on', x.id === 'p-' + p)); A.tab = p; A.onTab && A.onTab(p); }
A.tab_ = tab; $$('.tab').forEach(t => t.onclick = () => tab(t.dataset.p));
// ---------------------------------------------------------------- cases
function caseList(q) {
  let L = WB.CASES; if (q) { const hay = c => [c.n, c.who, ...c.hx.map(h => pname(Array.isArray(h) ? h[0] : h)), ...c.pr.map(p => pname(p[0]) + ' ' + (P[p[0]].al || []).join(' '))].join(' '); L = window.SMARTFIND ? SMARTFIND.rank(q, L, hay) : L.filter(c => hay(c).toLowerCase().includes(q.toLowerCase())); }
  const G = Object.entries(WB.GROUPS).map(([g, [n, d]]) => { const X = L.filter(c => c.g === g); return X.length ? `<details class="grp" ${q || g === 'tc' ? 'open' : ''}><summary>${esc(n)}<i>${X.length}</i></summary><p class="small">${esc(d)}</p><div class="list">${X.map(c => `<button type="button" class="btn" data-c="${c.id}">${esc(c.n)}<small>${c.pt.age}-year-old ${c.pt.sex === 'F' ? 'woman' : 'man'} · ${[...c.hx.map(h => pname(Array.isArray(h) ? h[0] : h)), ...c.pr.map(p => pname(p[0]))].map(esc).join(' · ')}</small></button>`).join('')}</div></details>` : ''; }).join('');
  $('#caselist').innerHTML = G || '<p class="small">No case matches. Try another word, or build your own patient in the 🧱 Build tab.</p>';
}
caseList(''); $('#cq').oninput = e => caseList(e.target.value.trim()); $('#caselist').onclick = e => { const b = e.target.closest('[data-c]'); if (b) openCase(BY[b.dataset.c]); };
const who = c => `${c.pt.age}-year-old ${c.pt.sex === 'F' ? 'woman' : 'man'}, ${c.pt.kg} kg (${r0(c.pt.kg * 2.205)} lb)`;
A.vline = o => `Heart rate ${o.hr}, blood pressure ${o.sbp}/${o.dbp}, breathing ${o.rr}, saturation ${r0(o.spo2)}%${o.vent ? ' on the ventilator' : o.o2 && o.o2 !== 'room air' ? ' on ' + o.o2 : ' on room air'}, temperature ${f1(o.temp * 1.8 + 32)} °F (${f1(o.temp)} °C), Glasgow Coma Scale ${o.gcs}`;
function openCase(c, step) {
  if (!c) return; A.c = c; stopAuto(); let w; try { w = WB.walk(c); } catch (e) { console.error(e); return; } A.w = w; A.focus = null; A.userL = false;
  // the step list: the patient, each problem on the body, then the plan
  const s0 = w.steps[0].s, st = [{...w.steps[0]}]; const chron = s0.probs.filter(p => P[p.id].chronic), acute = s0.probs.filter(p => !P[p.id].chronic);
  if (chron.length) st.push({kind: 'hx', n: 'Before today: ' + chron.map(p => pname(p.id)).join(', '), ph: -1, s: s0, o: w.steps[0].o, rules: [], pid: chron[0].id, chron});
  for (const p of acute) st.push({kind: 'prob', n: A.plabel(p), ph: -1, s: s0, o: w.steps[0].o, rules: [], pid: p.id});
  st.push({kind: 'link', n: 'How the problems act on each other', ph: -1, s: s0, o: w.steps[0].o, rules: w.steps[0].rules});
  A.steps = st.concat(w.steps.slice(1)); A.nIntro = st.length;
  const o = w.steps[0].o, pr = s0.probs;
  $('#casebox').innerHTML = `<h2>${esc(c.n)}</h2><p class="small">${esc(who(c))}</p><p>${esc(c.who)}</p>
  <div class="chips"><button type="button" class="btn go" id="cStep">▶ Play step by step</button><button type="button" class="btn" id="cTreat">🎯 Treat this patient yourself</button><button type="button" class="btn" id="cSys">🧩 How the systems affect each other</button><button type="button" class="btn sm" id="cShare">🔗 Copy link</button></div>
  <h3>On arrival</h3><p>${esc(A.vline(o))}.</p>
  <h3>Long-term conditions</h3><div class="prob">${chron.length ? chron.map(p => `<button type="button" class="btn sm ch" data-prob="${p.id}"><i>${sysOf(p.id)[1]}</i>${esc(A.plabel(p))}</button>`).join('') : '<span class="small">None known.</span>'}</div>
  <h3>What has happened now</h3><div class="prob">${acute.map(p => `<button type="button" class="btn sm" data-prob="${p.id}"><i>${sysOf(p.id)[1]}</i>${esc(A.plabel(p))}</button>`).join('')}</div><p class="small">Tap a problem to see it on the body.</p>
  <h3>What this case teaches</h3><ul>${(c.t || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
  <h3>The plan for this patient, in order</h3><ol class="stp">${A.steps.map((x, i) => i < A.nIntro ? '' : `<li><button type="button" data-i="${i}" style="--c:${PHC[x.ph] || '#888'}"><em>${i - A.nIntro + 1}</em><span>${x.kind === 'avoid' || x.kind === 'hold' ? '🚫 ' : ''}${esc(x.n)}</span></button></li>`).join('')}</ol>`;
  $('#cStep').onclick = () => { stopAuto(); go(0); $('#bPlay').click(); const pl = $('#play'); pl.classList.remove('flash'); void pl.offsetWidth; pl.classList.add('flash'); if (innerWidth < 861) $('#stage').scrollIntoView({behavior: 'smooth'}); }; $('#cTreat').onclick = () => { tab('treat'); A.startTreat && A.startTreat(c); }; $('#cSys').onclick = () => tab('sys');
  $('#cShare').onclick = e => { const u = new URL(location.href); u.search = c.built ? '?build=' + c.built : '?case=' + c.id; navigator.clipboard && navigator.clipboard.writeText(u.href); e.target.textContent = '✓ Link copied'; };
  $$('#casebox .stp button').forEach(b => b.onclick = () => go(+b.dataset.i));
  planShots(); $('#play').hidden = false; A.mode = 'steps'; tab('cases'); go(step || 0, true); $('#casebox').scrollIntoView({block: 'start'}); A.onCase && A.onCase(c);
  if (!c.built) { const u = new URL(location.href); u.search = '?case=' + c.id; history.replaceState(null, '', u); }
}
A.openCase = openCase;
// ---------------------------------------------------------------- step by step
const PHC = {'-1': '#8fa3ae', 0: '#ef5a46', 1: '#f2a33a', 2: '#2bc4e0', 3: '#b48cf0', 4: '#4fcf86', 5: '#e7edf3'}, PHN = {'-1': 'The patient', 0: 'First minutes', 1: 'Resuscitation', 2: 'Find everything', 3: 'Definitive care', 4: 'Intensive care', 5: 'Outcome'};
const tclock = t => { const m = r0(t); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
const dl = d => d && d.length ? `<div class="dl">${d.map(x => `<div class="${x.up ? 'up' : 'dn2'}"><span>${esc(x.n)}</span><b>${esc(x.a)}</b><s>→</s><b>${esc(x.b)}</b></div>`).join('')}</div>` : '';
A.dl = dl;
const rulesH = R => R && R.length ? `<p class="small" style="margin-top:8px">Systems acting on each other now:</p>${R.map(r => `<div class="rule" style="--c:${WB.SYS[r.a][2]}"><span class="ab">${WB.SYS[r.a][1]} ${esc(WB.SYS[r.a][0])} → ${WB.SYS[r.b][1]} ${esc(WB.SYS[r.b][0])}</span><b>${esc(r.n)}</b><p>${esc(r.txt)}</p><em>${esc(r.fix)}</em></div>`).join('')}` : '';
A.rulesH = rulesH;
const TVIEW = {cxr: 'chest', ecg: 'heart', echo: 'heart', cthead: 'head', cthead2: 'head', pxr: 'pelvis', fast: 'abdomen', iapmon: 'abdomen', rug: 'pelvis', fhr: 'pelvis', cta: 'chest', tele: 'heart', devcheck: 'heart', pads: 'heart', tcpace: 'heart', amio: 'heart', leadrev: 'heart', ablate: 'heart', mcs: 'heart', digifab: 'heart', hdline: 'neck', crrtfix: 'neck', hob: 'side', collar: 'neck'};
function stepFocus(st) {
  const Tx = st.id && T[st.id]; let focus = st.pid || (st.for && st.for[0]) || null, pid = st.kind === 'start' || st.kind === 'link' || st.kind === 'end' || st.kind === 'time' ? null : focus, view;
  if (!pid && (st.kind === 'tx' || st.kind === 'test' || st.kind === 'avoid' || st.kind === 'hold')) { const tv = TVIEW[st.id]; if (tv) view = tv; else if (Tx && st.kind !== 'test') { const live = st.s.probs.filter(p => !p.gone && !P[p.id].chronic), bl = live.filter(p => (p.rate || 0) > 0).sort((x, y) => y.rate - x.rate)[0]; pid = (['blood', 'fluid'].includes(Tx.cat) || ['txa', 'calcium', 'warm', 'permbp'].includes(st.id)) && bl ? bl.id : (live.sort((x, y) => 'ABCDE'.indexOf(P[x.id].pri) - 'ABCDE'.indexOf(P[y.id].pri))[0] || {}).id; focus = pid || null; } }
  if (pid && P[pid].chronic && Tx) { const live = st.s.probs.filter(p => !p.gone && !P[p.id].chronic), brainB = live.find(p => ['sdh', 'edh', 'ich', 'sah', 'contusion'].includes(p.id)), bl = live.filter(p => (p.rate || 0) > 0).sort((x, y) => y.rate - x.rate)[0], top = live.slice().sort((x, y) => 'ABCDE'.indexOf(P[x.id].pri) - 'ABCDE'.indexOf(P[y.id].pri))[0]; const alt = P[pid].sys === 'blood' ? (brainB || bl || top) : P[pid].sys === P[(top || {id: pid}).id].sys ? top : null; if (alt) pid = alt.id; }
  return {pid, view, focus};
}
// one picture per step: its own shot for every treatment and test, the problem's own view otherwise, and a new angle whenever a picture would repeat
const WHOLE = {start: [.12, .08, 1], link: [-.55, .15, 1], time: [.6, .14, 1], end: [-.14, .12, 1], arrest: [.3, .3, 1]};
function planShots() {
  const used = new Map(); A.shots = A.steps.map(st => {
    const fo = stepFocus(st), isTx = ['tx', 'test', 'avoid', 'hold'].includes(st.kind), sh = {pid: fo.pid}; let base, key;
    if (WHOLE[st.kind]) { base = {...VIEWS.whole, d: WHOLE[st.kind]}; sh.rev = false; sh.pid = null; }
    else if (isTx && st.kind !== 'avoid' && st.kind !== 'hold' && T[st.id].dev && WB.scene(st.s).fx.some(x => x.tx === st.id)) { const x = WB.scene(st.s).fx.find(x => x.tx === st.id); sh.dev = x.id; sh.tx = 1; sh.lb = []; key = 'dev:' + x.id; }
    else if (isTx && SHOT[st.id]) { const q = SHOT[st.id]; base = {c: q.c, w: q.w, h: q.h, d: q.d}; sh.L = q.L; sh.see = q.see; sh.hide = q.hide; sh.lb = q.lb; sh.tx = 1; sh.pid = null; }
    else if (fo.view) base = VIEWS[fo.view];
    else if (fo.pid) { const v = WB.viewOf(st.s, fo.pid); base = v && (PV(fo.pid, st.s.probs.find(q => q.id === fo.pid)) || v.view); if (typeof base === 'string') base = VIEWS[base]; }
    if (!base && !sh.dev) { base = VIEWS.whole; sh.rev = false; }
    key = key || sig(base) + JSON.stringify(sh.L || 0); let n = used.get(key) || 0; used.set(key, n + 1);
    if (sh.dev) sh.n = n; else { let v = turn(base, n, VIEWS), g = 0; while (used.has('v' + sig(v) + JSON.stringify(sh.L || 0)) && g++ < 9) v = turn(base, ++n, VIEWS); used.set('v' + sig(v) + JSON.stringify(sh.L || 0), 1); sh.view = v; }
    return sh; });
}
function go(i, now) {
  const n = A.steps.length; i = Math.max(0, Math.min(n - 1, i)); A.i = i; const st = A.steps[i], c = A.c, Tx = st.id && T[st.id];
  const fo = stepFocus(st); A.focus = fo.focus; const pid = fo.pid, view = fo.view;
  A.noRev = false; const sh = A.shots && A.shots[i]; A.vpid = undefined;
  const acute = q => q && P[q] && !P[q].chronic && WB.viewOf(st.s, q), finds = [...new Set([...(st.res || []).map(r => r.p), ...(st.for || []), st.pid])].filter(acute).slice(0, 4), fv = st.kind === 'test' && FINDV.has(st.id) && (st.res || []).map(r => r.p).find(acute);
  if (fv) { A.vpid = fv; let tv; try { const pv = PV(fv, st.s.probs.find(q => q.id === fv)); tv = turn(pv || WB.viewOf(st.s, fv).view, 1 + (i % 2), VIEWS); } catch (e) { } show(st.s, {pid: fv, now, view: tv || undefined}); } else show(st.s, {pid: sh ? sh.pid : pid, tx: st.id, now, view, shot: sh});
  chips(st, finds, fv, sh, {pid: sh ? sh.pid : pid, tx: st.id, view, shot: sh});
  let h = `<h2><span class="ph" style="--c:${PHC[st.ph]}">${PHN[st.ph]}</span>${st.kind === 'avoid' ? 'Not for this patient: ' : st.kind === 'hold' ? 'Not yet: ' : ''}${esc(st.n)}</h2>`;
  const more = stepExtra(st); h += more[0];
  if (st.kind === 'start') h += `<p>${esc(who(c))}. ${esc(c.who)}</p><p><b>On arrival:</b> ${esc(A.vline(st.o))}.</p><p class="small">The next steps show each problem on the body, then the care in the order it should happen, with this patient’s own numbers at every step.</p>`;
  else if (st.kind === 'hx') h += st.chron.map(p => `<p><b>${esc(A.plabel(p))}.</b> ${esc(P[p.id].what)}</p>`).join('') + `<div class="prob">${st.chron.map(p => `<button type="button" class="btn sm ch" data-prob="${p.id}"><i>${sysOf(p.id)[1]}</i>${esc(pname(p.id))}</button>`).join('')}</div>`;
  else if (st.kind === 'prob') { const d = P[st.pid], f = WB.find(st.s, st.pid).filter(Boolean); h += `<p>${esc(d.what)}</p>${f.length ? `<p class="why"><b>What you find:</b> ${f.map(esc).join('. ')}.</p>` : ''}${deep(d.link && d.link[0], d.link && d.link[1])}`; }
  else if (st.kind === 'link') h += (st.rules.length ? '<p>These problems do not sit side by side. Right now:</p>' : '<p>At this moment the problems are not yet acting on each other in a way the numbers show. Watch what the treatments do.</p>') + rulesH(st.rules) + `<p class="small">The 🧩 Systems tab shows this as a map at every step.</p>`;
  else if (st.kind === 'avoid' || st.kind === 'hold') h += `<div class="no"><b>${st.kind === 'avoid' ? 'The usual treatment is wrong here.' : 'Right treatment, wrong moment.'}</b> ${esc(st.no)}</div>${st.why && st.why.length ? `<p class="small">Normally given for: ${st.for.map(pname).map(esc).join(', ')}.</p>` : ''}${st.alt && T[st.alt] ? `<p class="why"><b>Instead:</b> ${esc(T[st.alt].n)}.</p>` : ''}<p>${esc(Tx.txt)}</p>`;
  else if (st.kind === 'tx' || st.kind === 'test') {
    h += `<p class="small">${tclock(st.o.t)} after arrival${st.for && st.for.length ? ' · for ' + [...new Set(st.for)].map(pname).map(esc).join(', ') : ''}${Tx.wait ? ` · takes about ${Tx.wait} minutes` : ''}</p><p>${esc(Tx.txt)}</p>`;
    if (st.kind === 'tx' && MORE[st.id]) h += `<p class="more"><b>How:</b> ${esc(MORE[st.id][0])}</p><p class="more"><b>Watch for:</b> ${esc(MORE[st.id][1])}</p>`;
    if (st.kind === 'test' && READ[st.id]) h += `<details class="read" open><summary>How to read it</summary><p>${esc(READ[st.id])}</p></details>`;
    if (st.why && st.why.length) h += `<p class="why"><b>Here:</b> ${[...new Set(st.why)].map(esc).join('; ').replace(/([^.?!])$/, '$1.')}</p>`;
    if (st.note) h += `<div class="warn">${esc(st.note)}</div>`;
    if (st.warn && st.warn.length) h += `<div class="warn"><b>Because of this patient’s other problems:</b><ul>${st.warn.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div>`;
    if (st.res && st.res.length) h += `<div class="res"><p class="small" style="margin:0 0 4px">In this patient:</p>${st.res.map(r => `<p><b>${esc(r.n)}:</b> ${esc(tidy(r.txt))}</p>`).join('')}</div>`; else if (st.kind === 'test') h += `<div class="res"><p>Nothing abnormal in this patient at this moment. A normal result still counts: it rules out what the test was done for.</p></div>`;
    if (st.kind === 'test') h += table(st.id, st.o) + (hasPictures(st.id) ? `<div id="scans" class="scans"><p class="small">Making the picture from this patient’s body…</p></div>` : '');
    if (st.d && st.d.length) h += `<p class="small" style="margin:8px 0 0">What changed:</p>${dl(st.d)}`; else if (st.kind === 'tx') h += `<p class="small">No large change in the numbers from this step alone.</p>`;
  } else if (st.kind === 'time' || st.kind === 'end') { const s = st.s, o = st.o; h += `<p>${esc(A.vline(o))}.</p>${dl(st.d)}<p>${st.kind === 'end' ? outcome(s, o) : 'The bleeding and breathing problems are dealt with. Now the organs that went without blood, and the fluid that was given, show what they cost.'}</p>`; }
  else if (st.kind === 'arrest') h += `<div class="no">The heart stopped: ${esc((st.s.arrest.why || []).join(', '))}.</div>`;
  if (st.rules && st.rules.length && !['link'].includes(st.kind)) h += rulesH(st.rules);
  h += more[1];
  $('#nar').innerHTML = h; $('#nar').scrollTop = 0; fitOpen(); clearTimeout(A.scanT); if (st.kind === 'test' && hasPictures(st.id) && S && S.ready) A.scanT = setTimeout(() => { const host = $('#scans'); if (!host || A.steps[A.i] !== st) return; try { if (!pictures(st.id, st, S, A.scene, host)) host.remove(); } catch (e) { console.warn(e); host.remove(); } }, now ? 60 : 1500); $('#hud small').textContent = c.n; $('#hud b').textContent = `${i + 1}/${n} · ${st.n}`;
  $('#segs').innerHTML = A.steps.map((x, k) => `<button type="button" data-i="${k}" class="${k === i ? 'on' : ''}${x.kind === 'avoid' || x.kind === 'hold' ? ' av' : ''}" style="--c:${PHC[x.ph]};--f:${k <= i ? 100 : 0}%" aria-label="Step ${k + 1}: ${esc(x.n)}"></button>`).join('');
  $$('.stp button').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); $('#bUn').hidden = !(st.kind === 'tx' && !T[st.id].test && i > 0);
  $('#bPrev').disabled = i === 0; $('#bNext').disabled = i === n - 1; A.onStep && A.onStep(st);
  if (!c.built) { const u = new URL(location.href); u.search = '?case=' + c.id + (i ? '&step=' + (i + 1) : ''); history.replaceState(null, '', u); }
}
A.go = go;
// ---------------------------------------------------------------- More info and cutaway scenes under every step (text: moreinfo.js, scenes: scenes.js)
const XO = A.open2 = {info: false, cut: false};
const scnBtns = refs => `<div class="scn">${refs.map(scnInfo).filter(Boolean).map(s => s.href ? `<a class="btn" href="${s.href}"><i>${s.icon}</i><span><b>${esc(s.t)}</b><small>${esc(s.sub)}</small></span></a>` : `<button type="button" class="btn" data-scn="${esc(s.ref)}"><i>${s.icon}</i><span><b>${esc(s.t)}</b><small>${esc(s.sub)}</small></span></button>`).join('')}</div>`;
const infoH = (e, isP) => `<p><b>${isP ? 'Why the body reacts this way' : 'Why it works'}:</b> ${esc(e[0])}</p><p><b>Numbers to know:</b> ${esc(e[1])}</p><p class="dn"><b>${isP ? 'Easy to miss' : 'Easy mistakes'}:</b> ${esc(e[2])}</p>`;
A.probMore = pid => DPB[pid] ? `<h3>More info</h3>${infoH(DPB[pid], 1)}<h3>Cutaway scenes</h3>${scnBtns(DPB[pid][3].split(' '))}` : '';
// what belongs to a step: [heading, entry, is a problem]. A treatment also brings the problem it is given for.
function stepParts(st) {
  const L = [], prob = (id, n) => { if (DPB[id] && !L.some(x => x[1] === DPB[id])) L.push([n || pname(id), DPB[id], 1]); };
  if (st.id && DTX[st.id]) { L.push([st.n, DTX[st.id], 0]); const why = (st.for || []).concat((st.res || []).map(r => r.p)).filter(id => DPB[id]); if (why[0]) prob(why[0]); }
  else if (st.kind === 'prob') prob(st.pid); else if (st.kind === 'hx') st.chron.forEach(p => prob(p.id));
  else st.s.probs.filter(p => !P[p.id].chronic && (!p.gone || st.kind === 'end')).slice(0, 5).forEach(p => prob(p.id));
  return L;
}
function stepExtra(st) {
  const L = stepParts(st); if (!L.length) return ['', '']; const refs = [...new Set(L.flatMap(x => x[1][3].split(' ')))].slice(0, 8);
  return [`<div class="nx"><button type="button" class="btn sm" data-x="info" aria-expanded="${XO.info}">ⓘ More info</button><button type="button" class="btn sm" data-x="cut" aria-expanded="${XO.cut}">✂️ Cutaway scenes (${refs.length})</button></div>`,
  `<div class="nxb" data-xb="info"${XO.info ? '' : ' hidden'}>${L.map(([n, e, isP], i) => (L.length > 1 ? `<h3>${i && st.id ? 'The problem behind it: ' : ''}${esc(n)}</h3>` : '') + infoH(e, isP)).join('')}</div>
  <div class="nxb" data-xb="cut"${XO.cut ? '' : ' hidden'}>${scnBtns(refs)}</div>`];
}
$('#nar').addEventListener('click', e => {
  const b = e.target.closest('[data-x]'); if (!b) return; const k = b.dataset.x, o = XO[k] = !XO[k]; stopAuto();
  b.setAttribute('aria-expanded', o); $(`#nar [data-xb="${k}"]`).hidden = !o; fitOpen(); if (o) { const n = $('#nar'), x = $(`#nar [data-xb="${k}"]`); if (n.scrollHeight > n.clientHeight + 4) n.scrollTop += x.getBoundingClientRect().top - n.getBoundingClientRect().top - 50; }
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-scn]'); if (!b) return; stopAuto(); b.classList.add('wait');
  try { await openScene(b.dataset.scn); } catch (err) { console.error(err); card('Cutaway scene', '<p>This scene did not load. Check the connection and tap it again.</p>'); } b.classList.remove('wait');
});
// ---------------------------------------------------------------- the text box at the bottom moves up and down
// Drag the bar over it, or use its arrows. Beside the menu and in the full view the text box gets taller and the 3D view
// shorter; on a phone, where the page scrolls, the 3D view gets shorter and everything below it moves up. The place is kept.
const BOX = {key: 'wb:box', nar: 0, st: 0, auto: 0}; try { Object.assign(BOX, JSON.parse(localStorage.getItem(BOX.key) || '{}'), {auto: 0}); } catch (e) { }
const boxFlow = () => innerWidth <= 860 && !document.body.classList.contains('big');
const boxLim = () => { if (boxFlow()) return [150, Math.round(innerHeight * .75)]; const n = $('#nar'), s = $('#stage'); return [46, Math.max(46, n.offsetHeight + s.offsetHeight - 150)]; };
function boxSet() {
  const n = $('#nar'), s = $('#stage'), fl = boxFlow(); n.style.height = n.style.maxHeight = n.style.minHeight = s.style.height = s.style.minHeight = '';
  if (fl) { if (BOX.st) { s.style.minHeight = '0'; s.style.height = Math.min(BOX.st, Math.round(innerHeight * .75)) + 'px'; } return; }
  const all = n.offsetHeight + s.offsetHeight, h = Math.max(BOX.nar, Math.min(BOX.auto, all - 285)); if (h < 46) return;   // opening text by itself leaves the monitor and the picture whole
  s.style.minHeight = '150px'; const [a, b] = boxLim(); n.style.minHeight = '0'; n.style.maxHeight = 'none'; n.style.height = Math.max(a, Math.min(b, h)) + 'px';
}
// up = pixels to move the box up from where it was when the drag began (from = the size at that moment)
function boxMove(up, from) { const [a, b] = boxLim(), v = Math.max(a, Math.min(b, from + (boxFlow() ? -up : up))); BOX.auto = 0; if (boxFlow()) BOX.st = v; else BOX.nar = v; boxSet(); }
const boxNow = () => boxFlow() ? $('#stage').offsetHeight : $('#nar').offsetHeight, boxSave = () => { try { localStorage.setItem(BOX.key, JSON.stringify({nar: BOX.nar, st: BOX.st})); } catch (e) { } };
// opened text needs room: the box grows to under half of the screen for as long as it is open
function fitOpen() { const o = (XO.info || XO.cut) && !!$('#nar .nx') && !boxFlow(), v = o ? Math.round(innerHeight * .44) : 0; if (v !== BOX.auto && !(o && BOX.held)) { BOX.auto = v; boxSet(); } if (!o) BOX.held = 0; }
{ const g = $('#narg'); let d = null;
  g.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); d = {y: e.clientY, from: boxNow()}; g.setPointerCapture(e.pointerId); g.classList.add('on'); });
  g.addEventListener('pointermove', e => { if (d) { BOX.held = 1; boxMove(d.y - e.clientY, d.from); } });
  const up = () => { if (d) { d = null; g.classList.remove('on'); boxSave(); } }; g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
  const by = v => { BOX.held = 1; boxMove(v, boxNow()); boxSave(); }; $('#nUp').onclick = () => by(90); $('#nDn').onclick = () => by(-90);
  g.addEventListener('dblclick', e => { if (e.target.closest('button')) return; BOX.nar = BOX.st = BOX.auto = 0; boxSet(); boxSave(); });
  g.addEventListener('keydown', e => { const k = {ArrowUp: 40, ArrowDown: -40}[e.key]; if (k && e.target === g) { e.preventDefault(); by(k); } });
  // a low 3D view keeps the monitor's numbers and drops its traces
  new ResizeObserver(() => { const s = $('#stage'); s.classList.toggle('short', innerWidth > 860 && s.offsetHeight < 275); }).observe($('#stage'));
  addEventListener('resize', boxSet); boxSet(); }
// imaging steps open on the finding itself; every step offers the other findings and the wider views as buttons
const FINDV = new Set(['cxr', 'pxr', 'xr', 'ctpan', 'cthead', 'cthead2', 'cta', 'fast', 'rug']);
function chips(st, finds, cur, sh, base) {
  const el = $('#vch'); if (!el) return; const own = sh && sh.pid, L = [];
  if (!cur || (sh && !finds.includes(own))) L.push(['step', st.kind === 'test' ? 'Test area' : 'This step']);
  for (const q of finds) L.push([q, pname(q)]); L.push(['whole', 'Whole body']);
  const on = cur || (finds.includes(own) && sh && !sh.tx && !sh.lb ? own : 'step');
  el.classList.remove('open'); el.innerHTML = L.length > 2 || cur ? `<button type="button" class="tg" data-tg="1">Views (${L.length})</button>` + L.map(([k, n]) => `<button type="button" class="${k === on ? 'on' : ''}" data-v="${k}">${esc(n)}</button>`).join('') : ''; el.hidden = !el.innerHTML;
  el.onclick = e => { if (e.target.closest('[data-tg]')) { el.classList.toggle('open'); return; } const b = e.target.closest('[data-v]'); if (!b) return; el.classList.remove('open'); stopAuto(); const k = b.dataset.v; A.noRev = false; if (k === 'step') show(st.s, {...base, now: false}); else if (k === 'whole') show(st.s, {now: false, view: 'whole'}); else show(st.s, {pid: k, now: false}); el.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('on', x === b)); };
}
$('#rev').onclick = () => { A.noRev = !A.noRev; const st = A.mode === 'steps' && A.steps && A.steps[A.i], sh = st && A.shots && A.shots[A.i]; if (st) show(st.s, {pid: sh ? sh.pid : A.focus, tx: st.id, now: true, shot: sh, stay: true}); else if (A.s) show(A.s, {pid: A.focus, now: true, stay: true}); };
function outcome(s, o) { const L = []; if (s.sbi > 12) L.push('The brain went short of blood or oxygen for long enough to leave lasting damage.'); else if (s.tbi) L.push('The injured brain was kept supplied throughout.'); if (s.aki > .5 && s.gfr0 > .1) L.push('The kidneys were injured and may need dialysis for days to weeks.'); if (s.water > .25) L.push('The lungs are still wet.'); if (s.edema > 4) L.push(`About ${r0(s.edema)} liters of fluid sit in the tissues and have to come off over the next days.`); if (o.lact < 2 && o.map >= 65) L.push('The circulation has recovered: lactate is normal.'); else L.push('The circulation has not fully recovered.'); L.push(`Given in total: ${f1(s.given.cryst / 1000)} L of salt solution, ${s.given.prbc + s.given.wb} units of red cells, ${s.given.ffp} of plasma, ${s.given.plt} of platelets. Blood lost: about ${f1(s.lost / 1000)} L.`); return L.map(esc).join(' '); }
A.outcome = outcome;
$('#segs').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { stopAuto(); go(+b.dataset.i); } };
$('#bPrev').onclick = () => { stopAuto(); go(A.i - 1); }; $('#bNext').onclick = () => { stopAuto(); go(A.i + 1); };
function stopAuto() { clearTimeout(A.auto); A.auto = 0; $('#bPlay').textContent = '▶ Auto'; }
$('#bPlay').onclick = () => { if (A.auto) return stopAuto(); $('#bPlay').textContent = '❚❚ Pause'; const tick = () => { if (A.i >= A.steps.length - 1) return stopAuto(); go(A.i + 1); A.auto = setTimeout(tick, 6500); }; A.auto = setTimeout(tick, 400); };
// what if this step is left out: the same patient, the same minutes, with and without
$('#bUn').onclick = () => {
  const st = A.steps[A.i], prev = A.steps[A.i - 1], Tx = T[st.id]; if (!prev) return; const mins = Math.max(30, (Tx.wait || 0) + 30), a = WB.clone(prev.s), b = WB.clone(prev.s); a.hist = []; b.hist = [];
  WB.give(b, st.id, {}); WB.run(a, mins); WB.run(b, mins); const oa = WB.snap(a), ob = WB.snap(b);
  const rows = [['Blood pressure', o => o.sbp + '/' + o.dbp, 'map', 1], ['Heart rate', o => o.hr, 'hr', 0], ['Saturation', o => r0(o.spo2) + '%', 'spo2', 1], ['Glasgow Coma Scale', o => o.gcs, 'gcs', 1], ['Pressure in the skull', o => r0(o.icp), 'icp', -1], ['Filling pressure of the heart', o => r0(o.pcwp), 'pcwp', 0], ['Lactate', o => f1(o.lact), 'lact', -1], ['Hemoglobin', o => f1(o.hb), 'hb', 1], ['Potassium', o => f1(o.k), 'k', 0], ['Bleeding, mL/min', o => r0(o.bleed), 'bleed', -1], ['Temperature °F', o => f1(o.temp * 1.8 + 32), 'temp', 0], ['Urine, mL/h', o => r0(o.uo), 'uo', 1], ['pH', o => o.ph.toFixed(2), 'ph', 1]].filter(([, f]) => f(oa) !== f(ob));
  card('Without: ' + Tx.n, `<p>The same patient ${mins} minutes later, with and without this step. Nothing else is changed.</p>${a.arrest ? `<div class="note bad"><b>Without it the heart stops</b> after ${r0(a.arrest.t - prev.s.t)} minutes: ${esc(a.arrest.why.join(', '))}.</div>` : ''}${b.arrest ? `<div class="note bad">Even with it the heart stops: other steps are needed as well.</div>` : ''}${rows.length ? `<table class="cmp"><tr><th></th><th>With</th><th>Without</th></tr>${rows.map(([n, f, k, g]) => { const better = g ? (ob[k] - oa[k]) * g > 0 : null; return `<tr><td>${n}</td><td class="${better ? 'g' : ''}">${f(ob)}</td><td class="${better ? 'w' : ''}">${f(oa)}</td></tr>`; }).join('')}</table>` : '<p class="small">No difference in the numbers within this time. Its value comes later, or it prevents a complication.</p>'}${(() => { const ra = WB.rules(a).filter(r => !WB.rules(b).some(q => q.id === r.id)); return ra.length ? '<p class="small">Without it, these appear:</p>' + rulesH(ra) : ''; })()}`);
};
// ---------------------------------------------------------------- the other panes
panes({A, WB, P, T, S: () => S, $, $$, esc, r0, f1, tab, card, show, openCase, pname, sysOf, mon, go, deep, VIEWS, focusProb});
// ---------------------------------------------------------------- start
const Q = new URLSearchParams(location.search);
if (BY[Q.get('case')]) openCase(BY[Q.get('case')], Math.max(0, (+Q.get('step') || 1) - 1)); else if (Q.get('build') && A.fromCode) { const c = A.fromCode(Q.get('build')); if (c) openCase(c); else tab('build'); } else { $('#nar').innerHTML = '<h2>One body, many problems</h2><p>A patient with a head injury, a broken thigh and a weak heart is not three patients. The blood that is lost, the fluid that is given, the oxygen and the pressure are shared by every organ.</p><p>Pick a case on the right, or build your own patient. The body is see-through at the start: tap any part to read what it does for the whole patient.</p>'; }
window.__sen = {A, show, openCase, tab};
// the travel bar up and down the body and double-tap on the skin (shared ../bodyctl.js)
if (S) window.__simAd = {THREE, camera: S.cam, stage: S, scene: S.scene, canvas: S.r.domElement, getY: () => S.ctl.target.y, range: () => [2, 164],
  shiftY(dy) { S.fly = null; S.user = true; S.cam.position.y += dy; S.ctl.target.y += dy; S.ctl.update(); markView(''); },
  isCover: o => o.userData.layer === 'skin', coverOff: () => { A.L.skin = 0; A.userL = true; drawLayers(); S.layers(A.L); return 'Skin'; }};
// home page search and ?find= links (deeplink.js): the parts of the 3D body by name
window.PartFocus = {index: () => S && S.ready ? Object.values(S.P).map(p => ({label: p.n, id: p.id})) : [], focus: name => { if (!S || !S.ready) return false; const q = String(name).toLowerCase(), L = Object.values(S.P), p = L.find(x => x.n.toLowerCase() === q) || L.find(x => x.n.toLowerCase().includes(q)); if (!p) return false; try { S.focus([p.id]); } catch (e) { } partCard({id: p.id}); return true; }};
