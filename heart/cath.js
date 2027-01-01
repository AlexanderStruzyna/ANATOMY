// 🎞 Cath lab: a fluoroscopy-style coronary angiogram of the case on screen.
// Inject contrast and watch it fill the left system (RAO caudal) or the right coronary (LAO). Blocked arteries stop
// the dye (TIMI 0), tight narrowings fill slowly (TIMI 2). Wire, balloon and stent the culprit and the case's PCI
// treatment is applied to the 3D heart. Spasm (cocaine) melts with intracoronary nitroglycerin. Teaching drawing.
(function () {
  'use strict';
  const H = window.__hbox; if (!H) return;
  const {el} = H;
  // vessels in canvas fractions; parent = branch it comes off (start point lies on the parent)
  const TREE = {
    lca:[
      {id:'LM', n:'Left main', art:'lm', w:[0.024, 0.021], p:[[0.40, 0.29], [0.45, 0.33], [0.48, 0.36]]},
      {id:'LAD', n:'LAD', art:'lad', par:'LM', w:[0.018, 0.007], p:[[0.48, 0.36], [0.55, 0.345], [0.63, 0.345], [0.71, 0.38], [0.78, 0.45], [0.83, 0.55], [0.855, 0.65], [0.85, 0.71]]},
      {id:'D1', n:'1st diagonal', art:'lad', par:'LAD', w:[0.011, 0.005], p:[[0.6, 0.345], [0.635, 0.42], [0.66, 0.5], [0.68, 0.58]]},
      {id:'D2', n:'2nd diagonal', art:'lad', par:'LAD', w:[0.009, 0.004], p:[[0.74, 0.405], [0.765, 0.49], [0.78, 0.57]]},
      {id:'S1', n:'Septal', art:'lad', par:'LAD', w:[0.007, 0.003], p:[[0.55, 0.345], [0.565, 0.4], [0.58, 0.46]]},
      {id:'S2', n:'', art:'lad', par:'LAD', w:[0.006, 0.003], p:[[0.67, 0.36], [0.685, 0.42], [0.695, 0.47]]},
      {id:'LCX', n:'Circumflex', art:'lcx', par:'LM', w:[0.016, 0.008], p:[[0.48, 0.36], [0.475, 0.44], [0.48, 0.53], [0.5, 0.63], [0.54, 0.72], [0.58, 0.78]]},
      {id:'OM1', n:'1st obtuse marginal', art:'lcx', par:'LCX', w:[0.011, 0.005], p:[[0.477, 0.47], [0.53, 0.52], [0.58, 0.58], [0.62, 0.66]]},
      {id:'OM2', n:'2nd obtuse marginal', art:'lcx', par:'LCX', w:[0.009, 0.004], p:[[0.5, 0.63], [0.57, 0.68], [0.62, 0.75]]},
    ],
    rca:[
      {id:'RCA', n:'Right coronary', art:'rca', w:[0.02, 0.011], p:[[0.43, 0.3], [0.37, 0.35], [0.32, 0.44], [0.3, 0.54], [0.32, 0.64], [0.38, 0.72], [0.46, 0.765], [0.52, 0.775]]},
      {id:'CON', n:'Conus', art:'rca', par:'RCA', w:[0.006, 0.003], p:[[0.405, 0.32], [0.43, 0.26], [0.46, 0.23]]},
      {id:'SAN', n:'SA nodal', art:'rca', par:'RCA', w:[0.006, 0.003], p:[[0.36, 0.36], [0.33, 0.3], [0.34, 0.24]]},
      {id:'AM', n:'Acute marginal', art:'rca', par:'RCA', w:[0.009, 0.004], p:[[0.3, 0.55], [0.37, 0.57], [0.44, 0.6], [0.5, 0.6]]},
      {id:'PDA', n:'Posterior descending', art:'rca', par:'RCA', w:[0.01, 0.004], p:[[0.52, 0.775], [0.56, 0.82], [0.63, 0.86], [0.7, 0.87]]},
      {id:'PLV', n:'Posterolateral', art:'rca', par:'RCA', w:[0.009, 0.004], p:[[0.52, 0.775], [0.59, 0.76], [0.65, 0.72], [0.69, 0.67]]},
      {id:'AVN', n:'AV nodal', art:'rca', par:'RCA', w:[0.005, 0.002], p:[[0.5, 0.772], [0.52, 0.72], [0.53, 0.68]]},
    ]};
  const VIEW = {lca:{n:'Left coronary · RAO caudal', s:'LCA'}, rca:{n:'Right coronary · LAO', s:'RCA'}};
  // where a culprit sits on each artery (vessel id, fraction along it)
  const SITE = {lad:['LAD', 0.17], lcx:['LCX', 0.25], rca:['RCA', 0.2]};
  let view = 'lca', R0, bg, bgKey = '', inj = -99, labels = true, proc = null, fixed = {}, nitro = false, caseId = '', info, vb = {}, actRow, lastSig = '';
  for (const t of Object.values(TREE)) prep(t);
  function prep(list) {
    const by = {};
    for (const v of list) { by[v.id] = v; v.len = [0]; for (let i = 1; i < v.p.length; i++) v.len.push(v.len[i - 1] + Math.hypot(v.p[i][0] - v.p[i - 1][0], v.p[i][1] - v.p[i - 1][1])); v.L = v.len[v.len.length - 1]; }
    for (const v of list) { if (!v.par) { v.d0 = 0; continue; } const P = by[v.par]; let best = 0, bd = 1e9;
      for (let i = 0; i < 60; i++) { const s = i / 59 * P.L, q = at(P, s), d = Math.hypot(q[0] - v.p[0][0], q[1] - v.p[0][1]); if (d < bd) { bd = d; best = s; } }
      v.bs = best; v.d0 = (P.d0 || 0) + best; }
    list.by = by;
  }
  function at(v, s) { s = Math.max(0, Math.min(v.L, s)); let i = 1; while (i < v.len.length - 1 && v.len[i] < s) i++; const f = (s - v.len[i - 1]) / ((v.len[i] - v.len[i - 1]) || 1); return [v.p[i - 1][0] + (v.p[i][0] - v.p[i - 1][0]) * f, v.p[i - 1][1] + (v.p[i][1] - v.p[i - 1][1]) * f]; }
  // ------------------------------------------------------------ lesions for the case on screen
  function lesions() {
    const S = H.sim(), id = S.cur?.id || '', vis = S.st?.vis || {}, L = {};
    for (const a of vis.clot || []) if (SITE[a]) L[a] = {type:'occ', sev:1};
    const M = {wellens:{lad:{type:'sten', sev:0.92}}, dewinter:{lad:{type:'occ', sev:1}}, nstemi:{lcx:{type:'sten', sev:0.85}}, scad:{lad:{type:'scad', sev:0.99, at:0.42}},   // a long smooth taper, 79% narrower, starting in the middle of the LAD
      cocaine:{lad:{type:'spasm', sev:0.85}, rca:{type:'spasm', sev:0.7}}, prinz:{rca:{type:'spasm', sev:0.95, at:0.38}},   // smooth arteries with a small plaque, and the spasm sits on that spot: it melts with nitroglycerin vsr:{lad:{type:'occ', sev:1, old:true}}, lvaneur:{lad:{type:'occ', sev:1, old:true}}, rupture:{lad:{type:'occ', sev:1}},
      mrpap:{rca:{type:'occ', sev:1}}, pmvt:{lad:{type:'sten', sev:0.95}}, wenck:{rca:{type:'sten', sev:0.9}}, rosc:{lad:{type:'occ', sev:1}}, sgarb:{lad:{type:'occ', sev:1}}, aivr:{}};
    Object.assign(L, M[id] || {});
    for (const a of vis.stent || []) if (L[a]) delete L[a];
    for (const a of Object.keys(fixed)) delete L[a];
    for (const a of Object.keys(L)) { if (L[a].type === 'spasm' && nitro) delete L[a]; }
    const stents = new Set([...(vis.stent || []), ...Object.keys(fixed)].filter(a => SITE[a] && !(L[a])));
    return {L, stents, id};
  }
  // ------------------------------------------------------------ build
  function build(b) {
    R0 = H.canvas('min(56vh,430px)'); R0.c.setAttribute('aria-label', 'Coronary angiogram');
    const vr = el('div', {class:'hrow'});
    for (const [k, v] of Object.entries(VIEW)) { const bt = el('button', {class:'hb', 'aria-pressed':String(k === view), on:{click:() => { view = k; Object.entries(vb).forEach(([kk, x]) => x.setAttribute('aria-pressed', kk === k)); inj = -99; proc = null; lastSig = ''; }}}, v.n); vb[k] = bt; vr.append(bt); }
    const lb = el('button', {class:'hb', 'aria-pressed':'true', on:{click:() => { labels = !labels; lb.setAttribute('aria-pressed', labels); }}}, 'Labels');
    actRow = el('div', {class:'hrow'});
    b.append(vr, R0.c, el('div', {class:'hrow'}, el('button', {class:'hb go', on:{click:inject}}, '💉 Inject contrast'), lb), actRow, info = el('div', {class:'hnote'}),
      el('h4', {}, 'Reading an angiogram'), el('ul', {},
        el('li', {}, 'Contrast is dark on fluoroscopy. The left system is filmed from several angles; RAO caudal opens up the left main, circumflex and the proximal LAD. The RCA is a "C" in the LAO view.'),
        el('li', {}, 'TIMI flow: 0 = no flow past the blockage, 1 = dye seeps past but does not fill the distal vessel, 2 = fills, but slowly, 3 = normal brisk flow.'),
        el('li', {}, 'A stenosis of 70% or more (50% in the left main) is usually significant; borderline lesions are tested with pressure wire FFR or iFR.'),
        el('li', {}, 'Primary PCI: wire across the clot, balloon (or aspirate), then a drug-eluting stent. Dual antiplatelet therapy after stenting (aspirin plus a P2Y12 inhibitor) usually for 12 months after an ACS.'),
        el('li', {}, 'Normal coronaries with a big wall motion problem: think Takotsubo, myocarditis, spasm, embolism or SCAD (young women, pregnancy, fibromuscular dysplasia).')),
      el('p', {class:'hsm'}, 'Teaching drawing of typical anatomy (right-dominant circulation), not a real angiogram.'));
    setTimeout(inject, 400);
  }
  function inject() { inj = H.sim().eng.t; }
  function actions(les) {
    const arts = Object.keys(les.L).filter(a => (view === 'rca') === (a === 'rca'));
    const key = arts.join(',') + '|' + view + '|' + (proc ? 1 : 0) + '|' + caseId; if (actRow.dataset.k === key) return; actRow.dataset.k = key; actRow.innerHTML = '';
    for (const a of arts) { const l = les.L[a];
      if (l.type === 'spasm') actRow.append(el('button', {class:'hb', on:{click:() => { nitro = true; inject(); }}}, '💊 Intracoronary nitroglycerin'));
      else actRow.append(el('button', {class:'hb go', ...(proc ? {disabled:''} : {}), on:{click:() => pci(a)}}, `🎈 Wire, balloon and stent the ${a.toUpperCase()}`)); }
    if (!arts.length) { const other = Object.keys(les.L).filter(a => (view === 'rca') !== (a === 'rca')); if (other.length) actRow.append(el('span', {class:'hsm'}, `The culprit is in the ${other.map(a => a.toUpperCase()).join(' and ')}: switch views.`)); }
  }
  function pci(a) {
    inject();
    proc = {a, t0:performance.now() / 1000}; actRow.dataset.k = '';
    setTimeout(() => { fixed[a] = true; proc = null; inject(); lastSig = '';
      const S = H.sim(), sc = S.cur; const i = sc?.tx?.findIndex(x => /PCI|stent|angioplasty|reperfus/i.test(x.label)); if (i >= 0) S.applyTx(i); }, 5200);
  }
  // ------------------------------------------------------------ background: spine, ribs, diaphragm, heart shadow
  function background(W, Hh) {
    const key = W + 'x' + Hh + view; if (bgKey === key) return bg; bgKey = key;
    bg = document.createElement('canvas'); bg.width = R0.c.width; bg.height = R0.c.height; const g = bg.getContext('2d'), d = bg.width / W; g.setTransform(d, 0, 0, d, 0, 0);
    const gr = g.createRadialGradient(W * 0.5, Hh * 0.5, 10, W * 0.5, Hh * 0.5, Math.max(W, Hh) * 0.75); gr.addColorStop(0, '#b9b9b9'); gr.addColorStop(1, '#6f6f6f'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    g.fillStyle = 'rgba(60,60,60,.18)'; g.beginPath(); g.ellipse(W * 0.56, Hh * 0.6, W * 0.32, Hh * 0.3, -0.3, 0, 7); g.fill();   // heart shadow
    const sx = view === 'lca' ? 0.3 : 0.72; g.fillStyle = 'rgba(50,50,50,.22)'; g.fillRect(W * sx - W * 0.05, 0, W * 0.1, Hh);  // spine
    for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(40,40,40,.18)'; g.fillRect(W * sx - W * 0.055, Hh * (0.05 + i * 0.11), W * 0.11, Hh * 0.018); }
    g.strokeStyle = 'rgba(70,70,70,.22)'; g.lineWidth = Hh * 0.018; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(W * sx, Hh * (0.1 + i * 0.16), W * 0.55, Hh * 0.09, view === 'lca' ? 0.15 : -0.15, Math.PI * 0.05, Math.PI * 0.95); g.stroke(); }
    g.fillStyle = 'rgba(40,40,40,.25)'; g.beginPath(); g.moveTo(0, Hh); g.quadraticCurveTo(W * 0.5, Hh * 0.72, W, Hh * 0.95); g.lineTo(W, Hh); g.fill();   // diaphragm
    const im = g.getImageData(0, 0, bg.width, bg.height); for (let i = 0; i < im.data.length; i += 4) { const n = (Math.random() - 0.5) * 26; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; } g.putImageData(im, 0, 0);
    return bg;
  }
  // ------------------------------------------------------------ frame
  function draw() {
    const S = H.sim(); if (!S?.st || !R0.size()) return; const W = R0.W, Hh = R0.H, ctx = R0.ctx, e = S.eng, t = e.t;
    if ((S.cur?.id || '') !== caseId) { caseId = S.cur?.id || ''; fixed = {}; nitro = false; proc = null; inj = t; lastSig = ''; }
    const les = lesions(); actions(les);
    ctx.drawImage(background(W, Hh), 0, 0, W, Hh);
    const mc = e.mech ? e.mech(t) : {V:0}, sc = 1 - 0.045 * (mc.V || 0);
    const cx = W * 0.58, cy = Hh * 0.55, X = p => [cx + (p[0] * W - cx) * sc, cy + (p[1] * Hh - cy) * sc];
    const k = Math.min(W, Hh);
    // guide catheter from below to the ostium
    const root = TREE[view][0].p[0], o = X(root);
    ctx.strokeStyle = 'rgba(25,25,25,.85)'; ctx.lineWidth = 0.013 * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(W * (view === 'lca' ? 0.36 : 0.5), Hh + 5);
    ctx.bezierCurveTo(W * (view === 'lca' ? 0.28 : 0.6), Hh * 0.6, o[0] - 0.12 * W, o[1] - 0.12 * Hh, o[0], o[1]); ctx.stroke();
    // contrast front
    const since = t - inj, speed = 0.75, front = since * speed, wash = since < 1.7 ? 1 : Math.max(0, 1 - (since - 1.7) / 2.2);
    const list = TREE[view];
    for (const v of list) {
      const les1 = les.L[v.art]; const site = les1 && SITE[v.art];
      // where the lesion is in this vessel's path, as a distance from the ostium
      let dl = null; if (site) { const sv = list.by[site[0]]; dl = sv.d0 + (les1.at ?? site[1]) * sv.L; }   // a lesion can name its own place along the vessel
      const step = 0.004; let prev = null, labOk = false;
      for (let s = 0; s <= v.L; s += step) {
        const d = v.d0 + s, q = X(at(v, s)); let w = (v.w[0] + (v.w[1] - v.w[0]) * s / v.L) * k;
        let reach = front, alpha = 1;
        if (dl != null && (v.id === site[0] || (v.d0 >= dl - 0.001 && isDist(list, v, site[0])))) {
          const near = Math.abs(d - dl);
          if (les1.type === 'occ') { if (d > dl) reach = -1; if (d > dl - 0.02) w *= Math.max(0.15, (dl - d) / 0.02 + 0.15); }
          else if (les1.type === 'sten') { if (near < 0.012) w *= 1 - les1.sev * (1 - near / 0.012); if (d > dl) reach = dl + (front - dl) * 0.32; }
          else if (les1.type === 'scad') { if (d > dl && d < dl + 0.18) w *= 1 - les1.sev * Math.sin(Math.PI * (d - dl) / 0.18) * 0.8; if (d > dl + 0.05) reach = dl + (front - dl) * 0.6; }
          else if (les1.type === 'spasm') { if (d > dl - 0.05) w *= 1 - les1.sev * (0.5 + 0.5 * Math.sin(d * 90)) * 0.6; }
        }
        if (les1?.type === 'spasm') w *= 0.85;
        const filled = d <= reach; const a = filled ? wash : 0; if (filled && s >= v.L * 0.6) labOk = true;
        if (prev && a > 0.02) { ctx.strokeStyle = `rgba(18,18,18,${0.9 * a})`; ctx.lineWidth = Math.max(1, w); ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
        prev = q;
      }
      // occluded stump and thrombus haze
      if (site && v.id === site[0] && les1.type === 'occ' && front > site[1] * v.L + v.d0 && wash > 0.05) { const q = X(at(v, site[1] * v.L)); ctx.fillStyle = `rgba(40,40,40,${0.35 * wash})`; ctx.beginPath(); ctx.arc(q[0], q[1], 0.012 * k, 0, 7); ctx.fill(); }
      if (labels && v.n && wash > 0.2 && labOk) { const q = X(at(v, v.L * 0.62)); ctx.font = '600 11.5px system-ui,sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.fillStyle = '#ffe28a'; ctx.textAlign = 'left'; ctx.strokeText(v.n, q[0] + 7, q[1]); ctx.fillText(v.n, q[0] + 7, q[1]); }
    }
    // stents: fine radio-opaque mesh at the old culprit
    for (const a of les.stents) { const site = SITE[a]; if ((view === 'rca') !== (a === 'rca')) continue; const v = list.by[site[0]];
      for (let s = site[1] * v.L - 0.03; s < site[1] * v.L + 0.03; s += 0.006) { const q = X(at(v, s)), q2 = X(at(v, s + 0.006)); ctx.strokeStyle = 'rgba(240,240,240,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(q[0] - 4, q[1] - 4); ctx.lineTo(q2[0] + 4, q2[1] + 4); ctx.moveTo(q[0] + 4, q[1] - 4); ctx.lineTo(q2[0] - 4, q2[1] + 4); ctx.stroke(); } }
    // PCI in progress: wire, then balloon, then stent
    if (proc && (view === 'rca') === (proc.a === 'rca')) { const site = SITE[proc.a], v = list.by[site[0]], el2 = performance.now() / 1000 - proc.t0; const sp = site[1] * v.L;
      const wireTo = Math.min(1, el2 / 1.6);
      ctx.strokeStyle = 'rgba(30,30,30,.95)'; ctx.lineWidth = 1.4; ctx.beginPath();
      const path = []; const chain = []; let cur = v; while (cur) { chain.unshift(cur); cur = cur.par ? list.by[cur.par] : null; }
      chain.forEach((c, i) => { const s1 = i < chain.length - 1 ? chain[i + 1].bs : c.L; for (let s = 0; s <= s1; s += 0.005) path.push(X(at(c, s))); });
      const nUse = Math.floor(path.length * wireTo); path.slice(0, nUse).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
      if (el2 > 1.8) { const inf = Math.min(1, (el2 - 1.8) / 0.8) * (el2 < 3.6 ? 1 : Math.max(0, 1 - (el2 - 3.6) / 0.5)); const a = X(at(v, sp - 0.025)), b2 = X(at(v, sp + 0.025));
        ctx.strokeStyle = `rgba(30,30,30,${0.4 + 0.5 * inf})`; ctx.lineWidth = 0.006 * k + inf * 0.016 * k; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b2[0], b2[1]); ctx.stroke();
        ctx.fillStyle = '#111'; [a, b2].forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, 7); ctx.fill(); }); }
    }
    // overlay text
    ctx.font = '600 12px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 3;
    const tl = VIEW[view].n; ctx.strokeText(tl, 8, 6); ctx.fillText(tl, 8, 6);
    const ecgY = Hh - 14; ctx.strokeStyle = '#3cff6a'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const tt = t - 3 + 3 * i / 120, y = ecgY - e.ecg(tt, 'II') * 7, x = 8 + (W * 0.4) * i / 120; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    if (proc) { ctx.fillStyle = '#ffde59'; ctx.textAlign = 'right'; const pe = performance.now() / 1000 - proc.t0, ph = pe < 1.8 ? 'Wire crossing the lesion…' : pe < 3.6 ? 'Balloon inflated: lesion opened…' : 'Stent deployed. Re-injecting…'; ctx.strokeText(ph, W - 8, 6); ctx.fillText(ph, W - 8, 6); }
    const sig = JSON.stringify([view, les.L, [...les.stents], caseId]); if (sig !== lastSig) { lastSig = sig; text(les); }
  }
  function isDist(list, v, siteId) { let c = v; while (c) { if (c.id === siteId) return true; c = c.par ? list.by[c.par] : null; } return false; }
  function text(les) {
    const S = H.sim(), id = les.id, out = [];
    const nm = {lad:'proximal LAD', lcx:'proximal circumflex', rca:'proximal RCA'};
    for (const [a, l] of Object.entries(les.L)) {
      if (l.type === 'occ') out.push(`<b>${nm[a]}: 100% occlusion, TIMI 0 flow.</b> The dye stops in a stump; everything beyond is starved.` + (id === 'vsr' ? ' Five days old and never opened. She grew no collaterals around it, which is why the septum tore rather than held.' : id === 'dewinter' ? ' And his chest leads never lifted: the line sank at the J point and climbed into tall T waves instead. The pattern, not the ST segment, is what sent him here.' : l.old ? ' Old occlusion: collaterals may fill the far vessel faintly.' : ' Fresh thrombus: this is the culprit. Open it now.'));
      if (l.type === 'sten') out.push(`<b>${nm[a]}: about ${Math.round(l.sev * 100)}% narrowing, TIMI 2 flow</b> (fills slowly). ` + (id === 'wellens' ? 'Wellens pattern: the artery has opened again, but it will close: stent it before a stress test does harm.' : 'Culprit for the NSTEMI: early invasive strategy within 24 hours for high-risk patients.'));
      if (l.type === 'scad') out.push('<b>Long, smooth tapering narrowing</b> of the mid-distal LAD with no plaque: spontaneous coronary artery dissection (blood between the layers of the wall). Most heal by themselves: conservative care unless there is ongoing ischemia or the left main is involved; stenting can spread the tear.');
      if (l.type === 'spasm') out.push('<b>Diffuse, beaded narrowing</b> that changes from one picture to the next: coronary vasospasm. Give intracoronary nitroglycerin and watch it open. Treat cocaine chest pain with benzodiazepines, nitrates and calcium channel blockers; avoid beta-blockers in acute intoxication.');
    }
    if (!Object.keys(les.L).length) {
      if (les.stents.size) out.push(`Stented ${[...les.stents].map(a => a.toUpperCase()).join(', ')}: the artery is open with brisk <b>TIMI 3 flow</b>. Dual antiplatelet therapy keeps the stent from clotting.`);
      else if (id === 'takotsubo') out.push('<b>Normal coronary arteries</b> despite ST elevation and a big apical wall motion problem: that is the key to Takotsubo cardiomyopathy. Diagnosis needs angiography first.');
      else if (/myocarditis|peripartum|hfref/.test(id)) out.push('<b>Normal coronary arteries</b>: the weak muscle is not from blocked arteries (non-ischemic cardiomyopathy).');
      else out.push('<b>Smooth arteries with brisk TIMI 3 flow</b>: no significant narrowing. Right-dominant circulation: the RCA gives the posterior descending artery and the AV nodal branch.');
    }
    info.innerHTML = out.join('<br><br>');
  }
  H.add({id:'cathbox', icon:'🎞', label:'Cath lab angiogram', title:'Cath lab: coronary angiogram', tip:'Inject dye, see blocked or narrowed coronary arteries, then wire, balloon and stent the culprit',
    w:640, h:720, build, draw, onOpen:o => { lastSig = ''; const les = lesions(); const a = Object.keys(les.L)[0] || [...les.stents][0]; if (a) { view = a === 'rca' ? 'rca' : 'lca'; Object.entries(vb).forEach(([k, x]) => x.setAttribute('aria-pressed', k === view)); } inject(); },
    fits:sc => !sc || sc.g === 'Acute coronary syndromes' || /cshock|takotsubo|vsr|rosc|pmvt|normal|cabg|mrpap|wenck|myocarditis|vf$/.test(sc.id)});
})();
