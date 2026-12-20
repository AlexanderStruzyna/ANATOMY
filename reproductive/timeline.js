// Step through every case over time (added 2026-12-09): "this happens, then this, which causes this".
// Each stage morphs the 3D model (pregnancy state, bleeding and findings growing or settling), the monitor (vitals and
// fetal heart) and shows labs. After the presentation the path forks: "If untreated" and "With treatment".
// Stage: {t, h, d, br:'u'|'t', preg:{...merged over the case's preg}, k, v, fhr, lab, cam, w}
//   k: how far the case's findings have developed: 0 none, 1 as at presentation, >1 worse (bleeding grows, flows faster)
//   preg: null = not pregnant; cam: a view key, 'case' (frame the problem) or omitted (camera stays); w: "Watch:" cue
import * as C from './core.js?v=175';
import {TL} from './tlrep.js?v=175';
import {TX} from './tx.js?v=175';
const {S} = C;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[ch]);
const NORMAL = {hr:78, sbp:118, dbp:72, spo2:98, rr:16, t:37.0};
let UI, cur = null, playT = 0;

const sentences = s => (s || '').match(/[^.!?]+[.!?]+(\s|$)/g)?.map(x => x.trim()) || [s];
// a timeline for any case without a written one, built from its mechanism, findings, and its own treatment steps
function autoTL(c) {
  const ps = sentences(c.patho), half = Math.max(1, Math.ceil(ps.length / 2));
  const sick = c.v && (c.v.hr > 100 || c.v.sbp < 100 || c.v.t >= 38.3 || c.v.spo2 < 94), g2 = {...NORMAL, ...(c.g2 || {})};
  const st = [
    {t:'Before', h:'How it starts', d:ps.slice(0, half).join(' '), k:0, cam:'case', v:{...NORMAL}},
    ...(ps.length > 1 ? [{t:'Then', h:'What happens inside', d:ps.slice(half).join(' '), k:0.5, v:mid(NORMAL, c.v, 0.5)}] : []),
    {t:'Presentation', h:'What you find', d:c.story + ' ' + (c.find || []).slice(0, 2).join('. ') + '.', k:1, cam:'case', v:c.v},
    {t:'Later', h:'If nothing is done', br:'u', k:1.4, d:sick ? 'Without treatment the process keeps going: compensation fails, and the patient moves toward shock, organ injury and death or permanent harm. ' + (c.pearl || '') : 'Without treatment it keeps progressing and complications build. ' + (c.pearl || ''), v:sick ? {...c.v, hr:Math.min(160, (c.v.hr || 90) + 22), sbp:Math.max(60, (c.v.sbp || 110) - 24), dbp:Math.max(32, (c.v.dbp || 70) - 14)} : c.v},
  ];
  const steps = c.tx?.steps || []; const n = steps.length;
  steps.forEach((s, i) => { const tx = TX[s[0]]; if (!tx) return; const f = (i + 1) / n;
    st.push({t:`Step ${i + 1}`, h:s.map(k => TX[k]?.n || k).join(' or '), d:tx.why, br:'t', k:Math.max(0, 1 - f * 1.05), v:mid(c.v, g2, f)}); });
  if (!n) st.push({t:'Treatment', h:'Management', br:'t', d:(c.mgmt || []).join('. ') + '.', k:0.2, v:g2});
  st.push({t:'After', h:'Recovery', br:'t', d:(c.mgmt || []).slice(-1)[0] || 'Follow-up and prevention.', k:0, v:g2});
  return {st, auto:true};
}
function mid(a, b, f) { const o = {}; for (const k of Object.keys(NORMAL)) { const x = a?.[k] ?? NORMAL[k], y = b?.[k] ?? NORMAL[k]; o[k] = k === 't' ? +(x + (y - x) * f).toFixed(1) : Math.round(x + (y - x) * f); } return o; }

export function initTimeline(ui) { UI = ui; UI.tlStop = stop; }
export function hasTL(id) { return !!TL[id]; }
function stop() { clearInterval(playT); playT = 0; cur = null; }

export function render(c) {
  const box = $('#tlbox'); if (!box) return; stop();
  const tl = TL[c.id] || autoTL(c);
  cur = {c, tl, br:'t', i:-1};
  const hasBr = tl.st.some(s => s.br);
  box.innerHTML = `<div class="tl"><div class="tlhd"><b>⏱ Step through it: what happens, then what that causes</b><span class="small"> ${tl.st.filter(s => !s.br).length} stages${hasBr ? ', then two endings' : ''}. The model, monitor and labs change at each step.</span></div>
    ${hasBr ? `<div class="seg"><button class="btn sm" data-br="t" aria-pressed="true">With treatment</button><button class="btn sm" data-br="u" aria-pressed="false">If untreated</button></div>` : ''}
    <div class="tlchips" id="tlChips"></div><div class="tlcard" id="tlCard"></div>
    <div class="bar tlnav"><button class="btn" id="tlPrev">◀ Back</button><button class="btn go" id="tlNext">Start ▶</button><button class="btn sm" id="tlPlay">▶ Auto</button></div></div>`;
  box.querySelectorAll('[data-br]').forEach(b => b.onclick = () => { cur.br = b.dataset.br; box.querySelectorAll('[data-br]').forEach(x => x.setAttribute('aria-pressed', x === b)); chips(); const st = stages(); if (cur.i >= 0) { const f = st.findIndex(s => s.br === cur.br); go(f >= 0 ? f : Math.min(cur.i, st.length - 1)); } });
  $('#tlPrev').onclick = () => { pause(); go(Math.max(0, cur.i - 1)); };
  $('#tlNext').onclick = () => { pause(); go(Math.min(stages().length - 1, cur.i + 1)); };
  $('#tlPlay').onclick = () => playT ? pause() : play();
  chips(); $('#tlCard').innerHTML = `<p class="small">Tap <b>Start ▶</b> to watch this case from the very beginning. Each <b>Next</b> shows what happens next and what it causes.</p>`;
}
function stages() { return cur.tl.st.filter(s => !s.br || s.br === cur.br); }
function chips() { const el = $('#tlChips'); if (!el) return; el.innerHTML = stages().map((s, i) => `<button class="btn sm tlc ${s.br === 'u' ? 'u' : s.br === 't' ? 't' : ''}" data-i="${i}" aria-pressed="${i === cur.i}">${esc(s.t)}</button>`).join(''); el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { pause(); go(+b.dataset.i); }); }
function play() { if (cur.i >= stages().length - 1) cur.i = -1; go(cur.i + 1); playT = setInterval(() => { if (!cur || cur.i >= stages().length - 1) return pause(); go(cur.i + 1); }, 8000); $('#tlPlay').textContent = '⏸ Pause'; }
function pause() { clearInterval(playT); playT = 0; const b = $('#tlPlay'); if (b) b.textContent = '▶ Auto'; }

function go(i) {
  if (!cur) return; const st = stages(); i = Math.max(0, Math.min(st.length - 1, i)); cur.i = i; const s = st[i], c = cur.c;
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
  UI.vit = {...NORMAL, ...(s.v || c.v)}; UI.vitNow = null;
  UI.fhr = s.fhr !== undefined ? s.fhr : (C.pregInfo() && S.preg && !S.preg.pp && S.preg.week >= 24 ? (k >= 0.9 ? c.fhr || 'normal' : 'normal') : null);
  if (s.cam === 'case') UI.caseView?.(c); else if (s.cam) C.view(s.cam);
  const nxt = st[i + 1];
  $('#tlCard').innerHTML = `<div class="tlh"><span class="tlt ${s.br || ''}">${esc(s.t)}</span> <b>${esc(s.h)}</b></div><p>${esc(s.d)}</p>
    ${s.w ? `<p class="small">👁 Watch: ${esc(s.w)}</p>` : ''}
    <div class="kv"><div><b>${UI.vit.hr}</b><span>HR</span></div><div><b>${UI.vit.sbp}/${UI.vit.dbp}</b><span>BP</span></div><div><b>${UI.vit.spo2}%</b><span>SpO₂</span></div><div><b>${UI.vit.rr}</b><span>RR</span></div><div><b>${(+UI.vit.t).toFixed(1)}</b><span>Temp</span></div></div>
    ${s.lab ? `<table class="hd">${Object.entries(s.lab).map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>` : ''}
    ${nxt ? `<p class="small" style="margin-top:6px">Next: <b>${esc(nxt.h)}</b> (${esc(nxt.t)})</p>` : `<p class="small" style="margin-top:6px">End of this path.${cur.tl.st.some(x => x.br) ? ' Switch the ending above to compare.' : ''}</p>`}`;
  $('#tlNext').textContent = nxt ? 'Next ▶' : 'Done'; $('#tlPrev').disabled = i === 0;
  chips(); $('#tlChips [aria-pressed=true]')?.scrollIntoView?.({block:'nearest', inline:'center'});
}
