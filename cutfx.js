// What / Why / How / When / Complications under the insertion cutaways, and the complication animations.
// Text and animation recipes are in cutwhy.js. Used by the shared cutaway.js and renal/cutaway.js.
//   const W = makeWhy({THREE, R3, key, host, esc, go, spec, body});
//   W.steps() back to the How tab (Next, Back, dots); W.tick(dt) and W.labels(project) every frame; W.clear() before a rebuild.
// A complication = {n, w what happens, s signs, d what to do, at step to show it on, fx:[[type, options]...]}. Types (block units):
//   blood {at, s:[w,h]} collection grows · spurt {p:[points]} pulsing arterial jet · air {p} bubbles travel · gas {at, s} trapped air grows
//   clot {at, s} · germs {p} bacteria crawl along a track, red glow at the end · leak {p, c} droplets · shock {p} nerve flashes
//   block {at} blocked, flow stops · dusk {at, s} tissue goes dark · stray {p, r, c} device takes a wrong path · slip {d:[x,y]} device slides
//   swell {at, s, c} soft swelling. Every one takes l: a label.
import {WHY} from './cutwhy.js?v=1191';
const TABS = [['what', 'What'], ['why', 'Why'], ['how', 'How'], ['when', 'When'], ['comp', '⚠ Complications']];
const para = (t, esc) => { const ls = (Array.isArray(t) ? t : [t]); return ls.length > 1 ? `<ul>${ls.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(ls[0])}</p>`; };

export function makeWhy({THREE, R3, key, host, esc, go, spec, body}) {
  const W = WHY[key] || spec.why, box = host.querySelector('#cutwhy'), how = host.querySelector('#cuthow');
  let tab = 'how', cur = -1, group = null, parts = [], t = 0, labEl = null;
  if (!document.getElementById('cutwhycss')) { const c = document.createElement('style'); c.id = 'cutwhycss'; c.textContent = `
.cwtabs{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 6px}.cwtabs button{flex:1 1 auto;font:600 13.5px/1.2 system-ui,sans-serif;color:#dfeaf2;background:#16242e;border:1px solid #2c4452;border-radius:9px;padding:8px 10px;cursor:pointer}
.cwtabs button[aria-selected=true]{background:#1d4a5a;border-color:#ffd166;color:#fff3c4}.cwtabs button[data-t=comp]{border-color:#8a4a4a}.cwtabs button[data-t=comp][aria-selected=true]{background:#4a2020;border-color:#ff8a7a;color:#ffe3de}
.cwbody{font-size:14px;line-height:1.5}.cwbody p{margin:4px 0}.cwbody ul{margin:4px 0;padding-left:18px}.cwbody li{margin:3px 0}.cwbody h4{margin:10px 0 2px;font-size:14px;color:#ffd166}
.cwc{display:block;width:100%;text-align:left;font:600 14px/1.3 system-ui,sans-serif;color:#ffe3de;background:#241618;border:1px solid #6a3a3a;border-radius:9px;padding:9px 10px;margin:5px 0;cursor:pointer}.cwc:hover{border-color:#ff8a7a}.cwc[aria-expanded=true]{border-color:#ff8a7a;background:#3a1d1f}.cwc small{float:right;font-weight:600;color:#ffb4a8;font-size:13px;margin-left:8px}
.cwd{border-left:3px solid #ff8a7a;padding:4px 10px;margin:0 0 8px;font-size:14px;line-height:1.5}.cwd p{margin:4px 0}
.cwfx{position:absolute;transform:translate(-50%,-50%);font:700 12.5px/1.2 system-ui,sans-serif;color:#fff;background:rgba(150,28,28,.95);border:1px solid #ffb4a8;border-radius:7px;padding:3px 8px;z-index:2;pointer-events:none;width:max-content;max-width:min(70%,240px);text-align:center}`; document.head.appendChild(c); }
  if (!W) { box.remove(); return {steps() {}, tick() {}, labels() {}, clear() {}}; }
  box.innerHTML = `<div class="cwtabs" role="tablist" aria-label="About this procedure">${TABS.map(([k, n]) => `<button type="button" role="tab" data-t="${k}">${n}</button>`).join('')}</div><div class="cwbody" role="tabpanel"></div>`;
  const pane = box.querySelector('.cwbody');
  function draw() {
    box.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.t === tab)));
    how.hidden = tab !== 'how'; pane.hidden = tab === 'how';
    if (tab === 'what') pane.innerHTML = para(W.what, esc);
    else if (tab === 'why') pane.innerHTML = para(W.why, esc);
    else if (tab === 'when') pane.innerHTML = `<h4>Use it when</h4>${para(W.when, esc)}<h4>Avoid it or think twice when</h4>${para(W.not, esc)}${W.out ? `<h4>Take it out when</h4>${para(W.out, esc)}` : ''}`;
    else if (tab === 'comp') pane.innerHTML = `<p>Tap one to watch it happen in the cutaway.</p>${W.comp.map((c, i) => `<button type="button" class="cwc" data-i="${i}" aria-expanded="${i === cur}"><small>${i === cur ? '■ Stop' : '▶ Show'}</small>${esc(c.n)}</button>${i === cur ? `<div class="cwd"><p><b>What happens:</b> ${esc(c.w)}</p><p><b>Signs:</b> ${esc(c.s)}</p><p><b>What to do:</b> ${esc(c.d)}</p></div>` : ''}`).join('')}`;
  }
  box.onclick = e => {
    const b = e.target.closest('[data-t]'); if (b) { const was = tab; tab = b.dataset.t; if (was === 'comp' && tab !== 'comp') clear(); draw(); return; }
    const c = e.target.closest('.cwc'); if (!c) return; const i = +c.dataset.i; if (i === cur) { clear(); draw(); return; }
    clear(); cur = i; draw(); if (body && body.active()) body.hide(); play(W.comp[i]);
    host.querySelector('.cutwrap').scrollIntoView({block:'nearest', behavior:'smooth'});
  };
  function clear() {
    if (group) { R3.root && R3.root.remove(group); group.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); group = null; }
    const m = R3.dev?.meshes || {}; for (const o of Object.values(m)) if (o) { o.position.set(0, 0, 0); } if (m.bal && spec.balAt) m.bal.position.set(spec.balAt[0], spec.balAt[1], spec.balAt[2] ?? -0.35);
    parts = []; cur = -1; if (labEl) { labEl.remove(); labEl = null; }
  }

  // ---------- animations ----------
  const V = (p, z = 0.3) => new THREE.Vector3(p[0], p[1], p[2] ?? z), ramp = x => Math.max(0, Math.min(1, x)), ease = x => x * x * (3 - 2 * x);
  const mat = (col, op = 1, o = {}) => new THREE.MeshStandardMaterial({color:col, roughness:0.35, transparent:true, opacity:op, depthTest:false, depthWrite:false, ...o});
  const add = (geo, m, ro = 12) => { const o = new THREE.Mesh(geo, m); o.renderOrder = ro; group.add(o); return o; };
  const curve = p => p.length > 1 ? new THREE.CatmullRomCurve3(p.map(q => V(q)), false, 'centripetal') : new THREE.LineCurve3(V(p[0]), V([p[0][0], p[0][1] - 1]));
  // a lumpy collection made of overlapping blobs, so blood and clot do not look like a perfect ball
  function lumps(at, s, col, op, n = 13) { const g = new THREE.Group(), m = mat(col, op); g.position.copy(V(at, 0.1)); for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt(i / n) * 0.72, o = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), m); o.position.set(Math.cos(a) * r * s[0], Math.sin(a) * r * s[1], 0); o.scale.set(s[0] * (0.42 + 0.12 * Math.sin(i * 7)), s[1] * (0.42 + 0.12 * Math.cos(i * 5)), 0.25); o.renderOrder = 12; g.add(o); } group.add(g); return {g, m}; }
  const FX = {
    blood(o) { const {g, m} = lumps(o.at, o.s || [1.6, 1], o.c || 0x7a0b12, 0.86); const drops = Array.from({length:10}, (_, i) => { const d = add(new THREE.SphereGeometry(0.11, 10, 8), mat(0xc01822), 13); d.userData.u = i / 10; return d; });
      return (p, dt) => { g.scale.setScalar(0.12 + 0.88 * ease(p)); m.opacity = 0.86; drops.forEach((d, i) => { d.userData.u = (d.userData.u + dt * 0.7) % 1; const a = i * 2.1, u = d.userData.u; d.position.copy(V(o.at)).add(new THREE.Vector3(Math.cos(a) * u * (o.s || [1.6, 1])[0] * p, Math.sin(a) * u * (o.s || [1.6, 1])[1] * p, 0)); d.material.opacity = 1 - u; }); }; },
    spurt(o) { const c = curve(o.p), ds = Array.from({length:34}, (_, i) => { const d = add(new THREE.SphereGeometry(0.12, 10, 8), mat(o.c || 0xe0202a), 13); d.userData = {u:i / 34, a:i * 2.4}; return d; }); let q = 0;
      return (p, dt) => { q += dt; const ph = q * 1.25 % 1, b = ph < 0.3 ? 1 : 0.18; ds.forEach(d => { d.userData.u = (d.userData.u + dt * 0.55 * (0.25 + 1.7 * b)) % 1; const u = d.userData.u, w = u * u * 0.45; d.position.copy(c.getPointAt(u)).add(new THREE.Vector3(Math.cos(d.userData.a) * w, Math.sin(d.userData.a) * w, 0)); d.scale.setScalar(0.8 + 0.5 * b); d.material.opacity = 1 - u * 0.5; }); }; },
    air(o) { const c = curve(o.p), ds = Array.from({length:o.n || 16}, (_, i) => { const d = add(new THREE.SphereGeometry(0.13 + 0.12 * (i % 3) / 2, 14, 10), mat(0xe8f8ff, 0.8, {roughness:0.05}), 13); d.userData = {u:i / (o.n || 16), a:i * 2.4}; return d; });
      return (p, dt) => ds.forEach(d => { d.userData.u = (d.userData.u + dt * (o.v || 0.16)) % 1; const u = d.userData.u; d.position.copy(c.getPointAt(u)).add(new THREE.Vector3(0, Math.sin(d.userData.a + u * 12) * 0.18, 0)); d.material.opacity = 0.85 * Math.min(1, u * 8, (1 - u) * 8); }); },
    gas(o) { const m = mat(0xd8f1ff, 0.6, {roughness:0.1, emissive:0x4a7a90, emissiveIntensity:0.5}), g = add(new THREE.SphereGeometry(1, 36, 22), m); g.position.copy(V(o.at, 0.1)); return p => { const k = 0.08 + 0.92 * ease(p); g.scale.set(o.s[0] * k, o.s[1] * k, 0.3); m.opacity = 0.62; }; },
    swell(o) { const m = mat(o.c || 0xe58a7a, 0.5), g = add(new THREE.SphereGeometry(1, 32, 20), m); g.position.copy(V(o.at, 0.1)); return p => { const k = 0.1 + 0.9 * ease(p); g.scale.set(o.s[0] * k, o.s[1] * k, 0.3); }; },
    clot(o) { const {g} = lumps(o.at, o.s || [1.1, 0.5], 0x4a0a18, 0.96, 11); return p => { const k = 0.1 + 0.9 * ease(p); g.scale.set(k, k, 1); }; },
    germs(o) { const c = curve(o.p), ds = Array.from({length:26}, (_, i) => { const d = add(new THREE.CapsuleGeometry(0.07, 0.17, 4, 8), mat(i % 3 ? 0xb8e04a : 0xe8d43a, 1, {emissive:0x3a5a00, emissiveIntensity:0.6}), 14); d.userData = {i, a:i * 2.4}; return d; });
      const gl = add(new THREE.SphereGeometry(1, 24, 16), mat(0xff5a3a, 0.3), 11); gl.position.copy(c.getPointAt(1)); let q = 0;
      return (p, dt) => { q += dt; ds.forEach(d => { const {i, a} = d.userData, u = Math.min(1, Math.max(0, p * 1.5 - i * 0.02)) * (0.35 + 0.65 * ((i * 7) % 26) / 25); d.position.copy(c.getPointAt(Math.min(1, u))).add(new THREE.Vector3(Math.cos(a) * (0.2 + 0.25 * u), Math.sin(a + q) * (0.2 + 0.25 * u), 0)); d.rotation.z = a + Math.sin(q * 3 + i) * 0.5; }); gl.scale.setScalar(0.01 + 1.5 * ease(ramp(p * 1.4 - 0.4)) * (1 + 0.06 * Math.sin(q * 5))); }; },
    leak(o) { const c = curve(o.p), ds = Array.from({length:22}, (_, i) => { const d = add(new THREE.SphereGeometry(0.11, 10, 8), mat(o.c || 0x9fd8ff, 0.95), 13); d.userData = {u:i / 22, a:i * 2.4}; return d; }), pool = add(new THREE.SphereGeometry(1, 24, 14), mat(o.c || 0x9fd8ff, 0.45), 11); pool.position.copy(c.getPointAt(1));
      return (p, dt) => { ds.forEach(d => { d.userData.u = (d.userData.u + dt * 0.35) % 1; const u = d.userData.u; d.position.copy(c.getPointAt(u)).add(new THREE.Vector3(Math.cos(d.userData.a) * 0.22 * u, Math.sin(d.userData.a) * 0.22 * u, 0)); d.material.opacity = 1 - u * 0.5; }); const k = ease(p); pool.scale.set(0.05 + (o.r || 1.1) * k, 0.03 + (o.r || 1.1) * 0.45 * k, 0.2); }; },
    shock(o) { const c = curve(o.p), ds = Array.from({length:4}, (_, i) => { const pts = []; for (let j = 0; j <= 6; j++) pts.push(new THREE.Vector3((j - 3) * 0.17, j % 2 ? 0.24 : -0.24, 0)); const d = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), 24, 0.055, 6), mat(0xffe94a, 1, {emissive:0xffd000, emissiveIntensity:1}), 14); d.userData.u = i / 4; return d; });
      return (p, dt) => ds.forEach(d => { d.userData.u = (d.userData.u + dt * 0.4) % 1; const u = d.userData.u, g = c.getTangentAt(u); d.position.copy(c.getPointAt(u)); d.rotation.z = Math.atan2(g.y, g.x); d.material.opacity = Math.min(1, u * 6, (1 - u) * 6); }); },
    block(o) { const g = new THREE.Group(), m = mat(0xff4a3a, 1, {emissive:0xc01000, emissiveIntensity:0.7}); g.position.copy(V(o.at)); for (const a of [0.785, -0.785]) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 1.1, 4, 10), m); b.rotation.z = a; b.renderOrder = 15; g.add(b); } const r = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.09, 10, 40), m); r.renderOrder = 15; g.add(r); group.add(g); let q = 0; return (p, dt) => { q += dt; g.scale.setScalar((o.k || 0.8) * (1 + 0.1 * Math.sin(q * 5))); R3.dev?.flowP?.forEach(f => { f.visible = false; }); }; },
    dusk(o) { const m = mat(0x3a2446, 0), g = add(new THREE.SphereGeometry(1, 32, 20), m, 11); g.position.copy(V(o.at, 0.1)); g.scale.set(o.s[0], o.s[1], 0.3); return p => { m.opacity = 0.72 * ease(p); }; },
    stray(o) { const c = curve(o.p), n = 60, a = add(new THREE.TubeGeometry(c, n, (o.r || 0.17) * 1.9, 10, false), mat(0xff4a3a, 0.28), 12), b = add(new THREE.TubeGeometry(c, n, o.r || 0.17, 10, false), mat(o.c || 0xffb0a0, 1, {emissive:0x801000, emissiveIntensity:0.5}), 13); return p => { const k = Math.round(ease(ramp(p * 1.3)) * n) * 60; a.geometry.setDrawRange(0, k); b.geometry.setDrawRange(0, k); }; },
    slip(o) { return p => { const k = ease(p), m = R3.dev?.meshes || {}; for (const q of ['cath', 'cath2', 'cuff']) if (m[q]) m[q].position.set(o.d[0] * k, o.d[1] * k, 0); if (m.bal && spec.balAt) m.bal.position.set(spec.balAt[0] + o.d[0] * k, spec.balAt[1] + o.d[1] * k, spec.balAt[2] ?? -0.35); }; },
  };
  const spot = o => o.la ? V(o.la) : o.at ? V(o.at) : o.p ? curve(o.p).getPointAt(o.lu ?? 0.85) : null;
  function play(c) {
    go(Math.min(spec.steps.length - 1, c.at ?? spec.steps.length - 1), true); group = new THREE.Group(); R3.root.add(group); t = 0; parts = [];
    labEl = document.createElement('div'); labEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden'; R3.wrap.appendChild(labEl);
    for (const [k, o] of c.fx || []) { if (!FX[k]) continue; const run = FX[k](o); let e = null; if (o.l) { e = document.createElement('div'); e.className = 'cwfx'; e.textContent = o.l; labEl.appendChild(e); } parts.push({run, o, e, q:spot(o)}); }
  }
  // each complication builds up over 5 s, holds, then starts again
  function tick(dt) { if (!group) return; t += dt; const c = t % 9, p = ramp((c - 1) / 5); for (const x of parts) x.run(p, dt, t); }
  // screen box [x, y, width, height] of a collection centered at `at` with half sizes `s`
  function area(at, s, project) { const [x, y] = project(V(at)), [bx, by] = project(V([at[0] + s[0], at[1] + s[1]])); return [x, y, Math.abs(bx - x) * 2, Math.abs(by - y) * 2]; }
  function labels(project) {
    if (!group) return; const done = []; for (const {e, q} of parts) { if (!e || !q) continue; const [x, y] = project(q), w = e.offsetWidth, h = e.offsetHeight; let cy = Math.max(h / 2 + 46, Math.min(R3.h - h / 2 - 24, y - h / 2 - 20)); const cx = Math.max(w / 2 + 4, Math.min(R3.w - w / 2 - 4, x)); while (done.some(d => Math.abs(d[0] - cx) < (d[2] + w) / 2 && Math.abs(d[1] - cy) < h + 3)) cy += h + 4; done.push([cx, cy, w, h]); e.style.left = cx + 'px'; e.style.top = cy + 'px'; }
    // the ordinary layer names step aside where they would cover the complication or its label
    const boxes = done.concat(parts.flatMap(({o}) => o.at ? [area(o.at, o.s || [0.9, 0.9], project)] : (o.p || []).map(p => [...project(V(p)).slice(0, 2), 12, 12])));
    for (const d of R3.labEl?.children || []) { if (d.style.display === 'none') continue; const x = parseFloat(d.style.left), y = parseFloat(d.style.top), w = d.offsetWidth, h = d.offsetHeight; if (boxes.some(r => Math.abs(r[0] - x) < (r[2] + w) / 2 && Math.abs(r[1] - y) < (r[3] + h) / 2)) d.style.display = 'none'; }
  }
  draw();
  return {steps() { const had = cur >= 0; if (had) clear(); if (tab !== 'how') { tab = 'how'; draw(); } }, tick, labels, clear() { if (cur >= 0) { clear(); draw(); } }};
}
