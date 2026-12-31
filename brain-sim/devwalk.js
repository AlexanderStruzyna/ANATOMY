// Brain devices, one step at a time (loaded after walkbrain.js, stage3d.js and devinfo.js).
// Every device has two kinds of walk in the 🎬 Step by step window: 'dev:<id>' = how it goes in, 'dev:<id>:<problem>' = one thing that can go wrong.
// THE RULE: a step has one state of the device at each moment (keyframes in `s`), and both the 3D model and the drawn close-up read that same state.
// So they can never show two different events. A device file calls DEVWALK.add(id, {...}); see devevd.js for the pattern.
//   step: {t title, d text, li list, tip, warn, pic: name of a picture, lb: {anchor: words}, view: name of a 3D view, l3: {anchor: [title, note]},
//          s: [start, [from, to, {what changes}], ...], say: [[seconds, caption], ...]}
(() => {
  'use strict';
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ez = k => { k = cl(k); return k * k * (3 - 2 * k); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
  const DV = {}, ORDER = [];
  const PIC = {};   // drawn close-ups, shared by all devices: (G, state, step) => {anchor: [x, y]}

  // the state at a moment: start values, then each keyframe eases its values in between its two times. Words change at the end of the ease.
  function at(k, lt) {
    const o = Object.assign({}, k[0]);
    for (let i = 1; i < k.length; i++) { const [a, b, to] = k[i], u = ez((lt - a) / Math.max(.01, b - a)); if (u <= 0) continue;
      for (const q in to) o[q] = typeof to[q] === 'number' ? (o[q] || 0) + (to[q] - (o[q] || 0)) * u : u >= .5 ? to[q] : o[q]; }
    return o;
  }
  const state = (d, st, lt) => { const k = st.s || [{}], s = at([Object.assign({}, d.s0, k[0]), ...k.slice(1)], lt);   // a value that a step does not name starts from the normal one
     return d.norm ? d.norm(s) : s; };

  // ---------------------------------------------------------------- the walks
  const parse = id => { const [, d, p] = String(id).split(':'); return {d: DV[d], did: d, p: p && DV[d] ? DV[d].probs.find(x => x.id === p) : null, pid: p}; };
  function build(id) {
    const q = parse(id); if (!q.d) return null; const w = q.p || q.d.ins; if (!w) return null;
    const lv = q.p ? ['What goes wrong', 'How you spot it', 'The fix'] : [];
    return {ownAngio: 1, title: q.p ? q.p.n : q.d.n, steps: w.steps.map((st, i) => ({t: st.t, lv: st.lv || lv[i] || 'Going in', d: st.d, li: st.li, tip: st.tip, warn: st.warn, dev: q.did, src: st, anim: 'device', p: {dev: q.did, st}}))};
  }
  // names that stay clear of each other: left column for points on the left half, right column for the rest, joined to their point by a line
  function names(G, lb, A) {
    if (!lb || !G.lab) return; const fk = G.fk || 1, L = [], R = []; const mid = lb._mid || 500;
    for (const k in lb) { if (k === '_mid') continue; const [t, from] = [].concat(lb[k]), a = A[k]; if (!a || (from && G.lt < from)) continue; (a[0] < mid ? L : R).push({t, a}); }
    for (const [col, x, al] of [[L, 14, 'left'], [R, 986, 'right']]) {
      const fs = Math.min(27, Math.round(17 * fk)), wrap = t => { const m = Math.max(12, Math.round(24 / Math.max(1, fk * .82))), o = ['']; for (const w of t.split(' ')) { if ((o[o.length - 1] + ' ' + w).trim().length > m && o[o.length - 1]) o.push(w); else o[o.length - 1] = (o[o.length - 1] + ' ' + w).trim(); } return o; };
      col.forEach(e => { e.w = wrap(e.t); e.h = e.w.length * (fs + 4) + 12; }); col.sort((p, q) => p.a[1] - q.a[1]);
      let y = G.top || 62; for (const e of col) { e.y = Math.max(y, e.a[2] || 0, e.a[1] - e.h / 2 - 14); y = e.y + e.h + 8; }
      let lim = Math.min(G.bot || 592, al === 'right' && fk > 1.2 ? 494 : 592); for (let i = col.length - 1; i >= 0; i--) { if (col[i].y + col[i].h > lim) col[i].y = lim - col[i].h; lim = col[i].y - 8; }
      G.later(() => { const c = G.ctx; for (const e of col) { c.save(); c.font = `700 ${fs}px system-ui,sans-serif`; const w = Math.max(...e.w.map(t => c.measureText(t).width)) + 18, bx = al === 'left' ? x - 6 : x - w + 6, ex = al === 'left' ? bx + w : bx, ey = e.y + e.h / 2;
        c.strokeStyle = 'rgba(5,10,14,.75)'; c.lineWidth = 5; for (let q = 0; q < 2; q++) { c.beginPath(); c.moveTo(ex, ey); c.lineTo(e.a[0], e.a[1]); c.stroke(); c.strokeStyle = '#dff3ff'; c.lineWidth = 2; }
        c.fillStyle = '#dff3ff'; c.beginPath(); c.arc(e.a[0], e.a[1], 5, 0, 7); c.fill(); c.fillStyle = 'rgba(8,14,20,.88)'; c.strokeStyle = '#46697d'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(bx, e.y, w, e.h, 8); c.fill(); c.stroke();
        c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; e.w.forEach((t, i) => c.fillText(t, bx + 9, e.y + 6 + (fs + 4) * (i + .5))); c.restore(); } });
    }
  }
  function draw(G, p) {
    const d = DV[p.dev], st = p.st; if (!d) return; const s = state(d, st, G.lt); G.s = s;
    const A = PIC[st.pic](G, s, st) || {}; G.title(typeof st.h === 'function' ? st.h(s) : st.h || ''); names(G, st.lb, A);
  }
  // ---------------------------------------------------------------- the 3D side
  function sync(step) { { const w = document.getElementById('cwpan'); if (w) w.scrollTop = 0; }
    const S3 = window.STAGE3D, d = DV[step.dev], st = step.src; if (!S3 || !d) return false; const V3 = S3.kit.V, vw = d.views[st.view](V3);
    const act = {view: vw, segs: (st.say || [[8, '']]).map(([sec, say]) => ({d: sec, say})), noanat: 1, S: d.S, side: d.side || 0,
      mass: lt => d.mass(state(d, st, lt)), nums: lt => d.nums ? d.nums(state(d, st, lt), st) : [], labels: [], fx: null};
    let rig = null; act.fx = () => { rig = d.rig(S3.kit, st); return [(lt, dt) => rig.tick(state(d, st, lt), lt, dt)]; };
    let i = 0; for (const k in st.l3 || {}) { const [n, t, o] = [].concat(st.l3[k]); act.labels.push(Object.assign({n, title: n, t, at: 1 + i++ * .5, cut: false, p: () => rig && rig.at[k] ? (typeof rig.at[k] === 'function' ? rig.at[k]() : rig.at[k]) : null}, o)); }
    S3.demo(act); return true;
  }

  // ---------------------------------------------------------------- the window: How it goes in | What can go wrong | About
  const css = document.createElement('style'); css.textContent = `
#cwpan .dvb{display:none}#cwpan.isdev .dvb{display:block;border-bottom:1px solid #253542;background:#0f1d27;padding:6px 8px}
#cwpan .dvb .r{display:flex;gap:5px;flex-wrap:wrap;align-items:center}#cwpan .dvb .r button{flex:1 1 auto;white-space:normal;padding:6px 8px;font-weight:600}#cwpan .dvb .r button.on{background:#1fb6d6;color:#04151c;border-color:transparent}
#cwpan .dvb .r .pn{flex:0 0 auto;min-width:36px}
#cwpan .dvb .bk2{display:none;margin-top:6px;gap:6px;align-items:center;flex-wrap:wrap}#cwpan.dvprob .dvb .bk2{display:flex}#cwpan .dvb .bk2 b{flex:1 1 150px;font:600 13.5px/1.25 system-ui,sans-serif}
#cwpan .dvl{display:none}#cwpan.isdev.dvlist .dvl,#cwpan.isdev.dvabout .dvl{display:block;flex:1 1 0;min-height:0;overflow-y:auto;padding:10px;overscroll-behavior:contain;font-size:14.5px;line-height:1.5}
#cwpan.dvlist .cww,#cwpan.dvlist .ctl,#cwpan.dvlist .nar,#cwpan.dvabout .cww,#cwpan.dvabout .ctl,#cwpan.dvabout .nar,#cwpan.dvlist .vm,#cwpan.dvabout .vm,#cwpan.isdev.fold .dvl,#cwpan.isdev.fold .dvb{display:none!important}
#cwpan .dvl p{margin:0 0 8px;color:#c9d6df}#cwpan .dvl button{display:flex;gap:10px;width:100%;text-align:left;white-space:normal;margin:0 0 6px;padding:9px 11px;align-items:flex-start;line-height:1.35}
#cwpan .dvl button i{font-style:normal;font-size:18px;flex:none;width:24px;text-align:center}#cwpan .dvl button b{display:block;font-size:14.5px}#cwpan .dvl button small{display:block;color:#a9bcc8;font-size:13px;margin-top:2px}
#cwpan .dvl .k{display:block;color:#7fd6e8;font-weight:700;margin:12px 0 2px}#cwpan .dvl a{color:#8fdcf0}#cwpan.isdev .cww{max-height:52%}#cwpan.isdev .vm .vt{display:none!important}
@media(max-width:600px){#cwpan .dvb .r{flex-wrap:nowrap}#cwpan .dvb .r .pn{display:none}#cwpan .dvb .r button{font-size:13px;padding:7px 4px}#cwpan.isdev .dvb{padding:4px 6px}#cwpan .dvb .bk2{margin-top:4px}#cwpan.isdev .ctl .slo,#cwpan.isdev .ctl .pl{display:none}#cwpan.isdev .vm{display:none!important}#cwpan.isdev.nopic:not(.dvlist):not(.dvabout) .cww{display:block!important}#cwpan.isdev:not(.dvlist):not(.dvabout){overflow-y:auto!important;overscroll-behavior:contain}#cwpan.isdev .hd{position:sticky;top:0;z-index:3;flex:none}#cwpan.isdev .dvb{flex:none}#cwpan.isdev .cww{max-height:none!important;flex:none!important}#cwpan.isdev .ctl .dots{order:2!important;flex:1 1 60px!important;min-width:0;gap:5px;flex-wrap:nowrap}#cwpan.isdev .ctl .m3b{order:6!important;flex:1 1 100%!important}#cwpan.isdev .ctl .rp{order:4!important}#cwpan.isdev .ctl .nx{order:5!important}#cwpan.isdev .ctl::before{display:none}#cwpan.isdev .ctl{position:sticky;top:46px;z-index:3;background:#0c151c;flex:none}#cwpan.isdev .nar{flex:none!important;overflow:visible!important;max-height:none!important;padding-bottom:24px}}`;
  document.head.appendChild(css);
  let pan = null, cur = null, tab = 'in';
  function bar() {
    pan = document.getElementById('cwpan'); if (!pan || pan.querySelector('.dvb')) return;
    const b = document.createElement('div'); b.className = 'dvb'; b.innerHTML = `<div class="r"><button type="button" class="pn" data-v="prev" aria-label="Previous device" title="Previous device">◀</button><button type="button" data-v="in">How it goes in</button><button type="button" data-v="bad">What can go wrong</button><button type="button" data-v="info">About</button><button type="button" class="pn" data-v="next" aria-label="Next device" title="Next device">▶</button></div><div class="bk2"><button type="button" data-v="bad">‹ All problems</button><b></b></div>`;
    const l = document.createElement('div'); l.className = 'dvl'; pan.querySelector('.hd').after(b, l);
    b.addEventListener('click', e => { const q = e.target.closest('button'); if (!q) return; const v = q.dataset.v; if (v === 'prev' || v === 'next') { const I = window.DEVINFO, L = I ? I.devices.map(d => d.id) : ORDER, id = L[(L.indexOf(cur) + (v === 'next' ? 1 : L.length - 1)) % L.length]; if (DV[id]) open(id, tab === 'prob' ? 'bad' : tab); else { window.CaseWalk.close(); if (I.devices.find(d => d.id === id).d3) I.show(id); I.open(id); } } else open(cur, v); });
    l.addEventListener('click', e => { const q = e.target.closest('button[data-p]'); if (q) open(cur, 'prob', q.dataset.p); });
    new MutationObserver(() => { const w = window.CaseWalk.cur, on = pan.classList.contains('on'), dv = on && w && /^dev:/.test(w.id); if (!dv && pan.classList.contains('isdev') && !busy) { pan.classList.remove('isdev', 'dvlist', 'dvabout', 'dvprob'); mark(null); } }).observe(pan, {attributes: true, attributeFilter: ['class']});
  }
  let busy = false;
  const mark = id => document.querySelectorAll('#devsec .dl button').forEach(b => b.classList.toggle('on', b.dataset.dv === id));
  // tab: 'in' how it goes in, 'bad' the list of problems, 'prob' one problem, 'info' the facts
  function open(id, t = 'in', p) {
    const d = DV[id]; if (!d || !window.CaseWalk) return false; if (window.DEVINFO) window.DEVINFO.close(); cur = id; tab = t; busy = true;
    const W = window.CaseWalk, key = 'dev:' + id + (t === 'prob' ? ':' + p : ''); if (W.cur && !/^dev:/.test(W.cur.id)) W.close();
    if (t === 'in' || t === 'prob' || !W.cur || !/^dev:/.test(W.cur.id) || parse(W.cur.id).did !== id) W.open(key);
    bar(); pan.classList.add('isdev'); pan.classList.toggle('dvlist', t === 'bad'); pan.classList.toggle('dvabout', t === 'info'); pan.classList.toggle('dvprob', t === 'prob');
    pan.querySelectorAll('.dvb .r button').forEach(b => { const on = b.dataset.v === (t === 'prob' ? 'bad' : t); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    pan.querySelector('.tt').textContent = (d.i || '🧰') + ' ' + d.n; const pr = d.probs.find(x => x.id === p); pan.querySelector('.bk2 b').textContent = pr ? pr.ic + ' ' + pr.n : '';
    const l = pan.querySelector('.dvl');
    if (t === 'bad') l.innerHTML = `<p>${esc(d.badIntro || 'Pick a problem. The 3D model and the close-up then show that problem in this device: what goes wrong, how you spot it, and the fix.')}</p>` + d.probs.map(x => `<button type="button" data-p="${x.id}"><i>${x.ic}</i><span><b>${esc(x.n)}</b><small>${esc(x.sign)}</small></span></button>`).join('');
    if (t === 'info') { const D = (window.DEVINFO ? window.DEVINFO.devices : []).find(x => x.id === id); l.innerHTML = (D ? `<p>${esc(D.t)}</p>` + D.s.map(([k, v]) => `<span class="k">${esc(k)}</span>${esc(v)}`).join('') : '') + (d.src ? `<span class="k">Sources</span>` + d.src.map(([n, u]) => `<div><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></div>`).join('') : ''); }
    l.scrollTop = 0; mark(id); busy = false; return true;
  }
  window.DEVWALK = {ORDER, add: (id, d) => { DV[id] = Object.assign({id, probs: []}, d); ORDER.push(id); }, has: id => !!DV[id], build, sync, open, state, at, PIC, DV, util: {cl, ez}};
  // the player's picture for a device step
  { const t = setInterval(() => { if (window.CaseWalk && window.CaseWalk.anims) { window.CaseWalk.anims.device = draw; clearInterval(t); } }, 200); if (window.CaseWalk) window.CaseWalk.anims.device = draw; }
})();
