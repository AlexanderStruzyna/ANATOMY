// partfocus.js: tapping a part in the "🔬 Anatomy and physiology" panel lights the same part up on the 3D model.
// Shared by every 3D simulator (loaded as ../partfocus.js after organparts.js). It sets window.OrganPartsFocus,
// the hook organparts.js calls when a part is opened or its 🎯 is pressed.
// How a part is found: every mesh in the scene carries a name (userData.name, .label, .part.n, .p.n, .ves.name and so on).
// The part's name is matched word by word against those names (abbreviations in brackets, plural and British
// spellings forgiven). Left and right copies both light up unless the part names a side. When the model has no
// separate mesh for a part (cells, layers, physiology), the organ it belongs to lights up instead and a note says so.
// The brain sets window.__brainParts (brain-sim/partwire.js) so its own structure explorer does the selecting.
(() => {
  if (window.PartFocus) return;
  const SIDE = {left: 'l', right: 'r', l: 'l', r: 'r', lt: 'l', rt: 'r'};
  const STOP = new Set('a an the of and or in on at to for with by from its their into via part parts whole region area structure structures system main'.split(' '));
  const SYN = {kidney: 'renal', renal: 'kidney', heart: 'cardiac', cardiac: 'heart', lung: 'pulmonary', liver: 'hepatic', hepatic: 'liver', stomach: 'gastric', gastric: 'stomach',
    sa: 'sinoatrial', av: 'atrioventricular', lad: 'anterior descending', lcx: 'circumflex', rca: 'right coronary', ivc: 'inferior vena cava', svc: 'superior vena cava',
    gb: 'gallbladder', cbd: 'common bile duct', acl: 'anterior cruciate', pcl: 'posterior cruciate', mcl: 'medial collateral', lcl: 'lateral collateral',
    ica: 'internal carotid', eca: 'external carotid', mca: 'middle cerebral', aca: 'anterior cerebral', pca: 'posterior cerebral', csf: 'cerebrospinal fluid'};
  const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/'s\b/g, 's')
    .replace(/heme/g, 'hem').replace(/esoph/g, 'esoph').replace(/edem/g, 'edem').replace(/([a-z])ae\b/g, '$1a').replace(/[^a-z0-9]+/g, ' ').trim();
  // plural to singular: arteries -> artery, vertebrae -> vertebra, nuclei -> nucleus, valves -> valve (not nucleus, pelvis)
  const stem = w => w.length > 4 && /ies$/.test(w) ? w.slice(0, -3) + 'y' : w.length > 4 && /ae$/.test(w) ? w.slice(0, -1) : w.length > 4 && /[^i]i$/.test(w) ? w.slice(0, -1) + 'us' : w.length > 3 && /[^sui]s$/.test(w) ? w.slice(0, -1) : w;
  function toks(s) {
    const out = [], side = new Set();
    for (let w of norm(s).split(' ')) {
      if (!w || STOP.has(w)) continue;
      if (SIDE[w]) { side.add(SIDE[w]); continue; }
      if (SYN[w] && SYN[w].includes(' ')) { for (const x of SYN[w].split(' ')) out.push(stem(x)); continue; }
      out.push(stem(w));
    }
    return {w: [...new Set(out)], side};
  }
  // same word: exact, a synonym, or another form of it (bronchial/bronchus, epicardial/epicardium): a shared start of
  // 6+ letters that is most of the shorter word (cardiomyocyte is not cardiopulmonary)
  const pre = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
  const same = (a, b) => a === b || (SYN[a] && stem(SYN[a]) === b) || (SYN[b] && stem(SYN[b]) === a) || (a.length >= 6 && b.length >= 6 && pre(a, b) >= Math.max(6, 0.7 * Math.min(a.length, b.length)));
  // fraction of the query words found in the label, nudged by how much of the label they cover
  function score(Q, L) {
    if (!Q.w.length || !L.w.length) return 0;
    let hit = 0; for (const q of Q.w) if (L.w.some(l => same(q, l))) hit++;
    if (!hit) return 0;
    let back = 0; for (const l of L.w) if (Q.w.some(q => same(q, l))) back++;
    if (Q.side.size && L.side.size && ![...Q.side].some(s => L.side.has(s))) return 0;
    return hit / Q.w.length * 0.75 + back / L.w.length * 0.25;
  }

  // ---------- what the 3D scene holds ----------
  function adapter() {
    const C = window.__simC, g = C && C.get && C.get();
    if (g && g.scene) return {THREE: C.THREE, camera: g.camera, controls: g.controls, scene: g.scene, C};
    return window.__simAd || null;
  }
  function labelOf(o) {
    const u = o.userData || {};
    const pick = x => x && (x.n || x.name || x.label);
    const s = u.name || u.label || pick(u.part) || pick(u.p) || pick(u.ves) || pick(u.nerve) || pick(u.info) || (typeof u.part === 'string' ? '' : '') || o.name;
    return typeof s === 'string' && s.length > 1 && !/^(mesh|object|group|geometry)\d*$/i.test(s) ? s : '';
  }
  let IDX = null, idxKey = '';
  function index() {
    if (window.__brainParts) {
      const it = window.__brainParts.items(); if (!it || !it.length) return [];
      if (IDX && idxKey === 'b' + it.length) return IDX;
      idxKey = 'b' + it.length; return IDX = it.map(([label, sel], i) => ({label, t: toks(label), sel, i}));
    }
    const A = adapter(); if (!A || !A.scene) return [];
    const by = new Map(); let n = 0;
    A.scene.traverse(o => {
      if (!(o.isMesh || o.isLine) || (o.userData && (o.userData.selglowOv || o.userData.fx))) return;
      n++; const l = labelOf(o); if (!l || /^skin$/i.test(l)) return;
      for (const k of [l, ...(o.userData.also || [])]) { if (!by.has(k)) by.set(k, []); by.get(k).push(o); }      // also: names of smaller parts that belong to the same mesh (the tendon cords of a heart valve)
    });
    if (IDX && idxKey === 's' + n) return IDX;
    idxKey = 's' + n;
    return IDX = [...by].map(([label, meshes]) => ({label, t: toks(label), meshes}));
  }
  const OVERLAY = /vegetation|defect|pacemaker|pacing|wire|transcatheter|tavr|device|clot|thromb|stent|cathet|\blead\b|tube|drain|tumou?r|mass\b|lesion|aneurysm|plaque|stone|calcul|cyst|polyp|ulcer|fracture|tear|rupture|dissection|occlu|infarct|bleed|hemat|abscess|graft|screw|plate|implant|prosthe|balloon|sheath|needle|electrode|pump|filter|shunt|valve replacement|mechanical|scope|bypass|cannul|cardioplegia|clamp|suture|incision|port\b|ostomy|airway device|mask|ventilat|bioprosthe|embol|fistula|varice|hernia|effusion|edema|fluid collection/i;
  const GENERIC = /^(arter(y|ies)|veins?|nerves?|muscles?|bones?|blood|cells?|glands?|vessels?|ducts?|ligaments?|tissues?|organs?|layers?|wall)$/i;
  const vis = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  // best labels for a query (ties within a small margin all count, so left and right light up together)
  function best(q, min) {
    const Q = toks(q); if (!Q.w.length) return null;
    let top = 0; const sc = [];
    const qn = norm(q);
    for (const e of index()) {
      let s = score(Q, e.t); if (s <= 0) continue;
      // devices, disease overlays and case extras share words with normal parts ("aortic valve" vs "vegetation on the
      // aortic valve"): they count only when the part itself is one of those
      if (OVERLAY.test(e.label) && !OVERLAY.test(qn)) s -= 0.35;
      if (e.meshes && e.meshes.some(vis)) s += 0.03;
      if (s > 0) { sc.push([s, e]); if (s > top) top = s; }
    }
    if (top < min) return null;
    const keep = sc.filter(([s]) => s >= top - 0.04).map(x => x[1]);
    // all the query words must be found; a label that only shares a generic word is not a match
    const full = Q.w.every(w => keep.some(e => e.t.w.some(l => same(w, l))));
    return full || Q.w.length >= 3 ? {top, items: keep.slice(0, 40)} : null;
  }
  function find(organ, part) {
    const D = window.ORGAN_PARTS || {}, o = D[organ] || {};
    const tries = [];
    if (part) {
      const bare = part.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim(), ab = (part.match(/\(([^)]+)\)/) || [])[1];
      tries.push([part, 0.7], [bare, 0.7]);
      if (ab && ab.length < 25) tries.push([ab, 0.7]);
      if (bare.includes(',')) tries.push([bare.split(',')[0], 0.75]);
      // "Mitral valve leaflets" -> "Mitral valve": drop the last word once
      const ws = bare.split(' '); if (ws.length > 2) tries.push([ws.slice(0, -1).join(' '), 0.8]);
    }
    // a short, generic part name ("Body", "Right lobe", "Fundus") must match exactly or name its organ too, so the
    // stomach's body does not light up the body of the sternum
    const OW = toks(organ + ' ' + (o.aka || []).join(' ')).w;
    for (const [q, min] of tries) {
      if (GENERIC.test(q.trim()) || /^cells?$/i.test(q.trim())) continue;
      const r = best(q, min); if (!r) continue;
      if (toks(q).w.length <= 2 && r.top < 0.99) { r.items = r.items.filter(e => e.t.w.some(l => OW.some(w => same(w, l)))); if (!r.items.length) continue; }
      return Object.assign(r, {exact: true, q});
    }
    if (o.kind === 'phys' && !part) return null;
    const al = (window.PARTFOCUS_ALIAS || {})[organ];
    for (const q of [al, organ, ...(o.aka || [])]) {
      if (!q || GENERIC.test(q.trim())) continue;   // "arteries" alone would light up any artery
      const r = best(q, 0.7); if (r) return Object.assign(r, {exact: !part, q: q === al ? organ : q});
    }
    return null;
  }

  // ---------- light it up and fly to it ----------
  function glow() {
    if (window.__selglow) return window.__selglow;
    const A = adapter(); if (A && window.SelGlow && A.THREE) try { return window.SelGlow(A.THREE, {}); } catch (_) {}
    return null;
  }
  function kick(A) { if (A.C && A.C.S) A.C.S.dirty = true; if (A.controls && A.controls.dispatchEvent) A.controls.dispatchEvent({type: 'change'}); }
  function frame(meshes) {
    const A = adapter(); if (!A || !A.camera || !A.controls || !A.controls.target) return;
    const T = A.THREE || window.THREE; if (!T) return;
    const box = new T.Box3(), bb = new T.Box3();
    for (const m of meshes) { const g = m.geometry; if (!g) continue; if (!g.boundingBox) g.computeBoundingBox(); m.updateWorldMatrix(true, false); bb.copy(g.boundingBox).applyMatrix4(m.matrixWorld); box.union(bb); }
    if (box.isEmpty()) return;
    const sp = box.getBoundingSphere(new T.Sphere()), cam = A.camera, ctl = A.controls;
    const fov = (cam.fov || 45) * Math.PI / 360, r = Math.max(sp.radius, 0.5);
    // small parts (AV node, a nucleus) are not framed so close that the organ around them is lost: stay at least
    // 40% of the way the camera already is
    const dist = Math.max(r / Math.tan(fov) * 1.5 / Math.min(1, Math.max(0.55, cam.aspect || 1)), r * 2.2, (cam.near || 0.1) * 4, 0.4 * cam.position.distanceTo(ctl.target));
    const dir = cam.position.clone().sub(ctl.target).normalize();
    const p0 = cam.position.clone(), t0 = ctl.target.clone(), p1 = sp.center.clone().addScaledVector(dir, dist), s0 = performance.now();
    if (A.C && A.C.stopFly) try { A.C.stopFly(); } catch (_) {}
    const step = () => {
      const k = Math.min(1, (performance.now() - s0) / 700), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ctl.target.lerpVectors(t0, sp.center, e); cam.position.lerpVectors(p0, p1, e); ctl.update(); kick(A);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  let toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.id = 'pftoast'; toastEl.setAttribute('role', 'status');
      toastEl.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(12px + env(safe-area-inset-top,0px));z-index:10006;background:rgba(10,18,24,.95);color:#e6eef4;border:1px solid #3ff0ff;border-radius:14px;padding:6px 12px;font:600 13.5px system-ui,sans-serif;max-width:calc(100vw - 30px);text-align:center;pointer-events:none;transition:opacity .4s';
      document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.style.opacity = '1'; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.style.opacity = '0'; }, 3200);
  }
  // on a phone the panel covers most of the model: lower it to a strip so the lit part shows above it
  function peek() {
    const P = document.getElementById('oppanel'); if (!P) return;
    if (innerWidth > 600) {   // computer: if the panel sits over the middle of the 3D view, slide it to the side that hides less
      const A = adapter(), cv = A && (A.canvas || (A.C && A.C.get && A.C.get().renderer && A.C.get().renderer.domElement)) || document.querySelector('canvas');
      if (!cv) return; const c = cv.getBoundingClientRect(), r = P.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2;
      if (r.left < cx && r.right > cx && r.top < cy && r.bottom > cy) {
        const room = [[8, c.left - 8 - r.width], [innerWidth - r.width - 8, innerWidth - 8 - c.right - r.width]].sort((a, b) => b[1] - a[1])[0];
        const toLeft = cx > innerWidth / 2 ? 8 : innerWidth - r.width - 8;
        P.style.left = (room[1] > -r.width * 0.5 ? room[0] : toLeft) + 'px';
      }
      return;
    }
    P.classList.add('pfpeek');
    if (!document.getElementById('pfcss')) { const s = document.createElement('style'); s.id = 'pfcss';
      s.textContent = '@media(max-width:600px){#oppanel.pfpeek{height:min(40vh,330px)!important;height:min(40dvh,330px)!important}}'; document.head.appendChild(s); }
  }
  function focus(organ, part, opt) {
    opt = opt || {};
    const r = find(organ, part), what = part || organ;
    if (!r) { if (!opt.quiet) toast(`${what}: no separate 3D part for this in this model`); return false; }
    if (window.__brainParts) {
      try { window.__brainParts.select(r.items[0].i); } catch (e) { console.warn('[partfocus]', e); return false; }
    } else {
      let ms = []; for (const e of r.items) ms.push(...e.meshes);
      const shown = ms.filter(vis);
      if (shown.length) ms = shown;
      else for (const m of ms) for (let q = m; q; q = q.parent) q.visible = true;   // its layer was off: show it
      const G = glow(); if (G) G.show(ms.slice(0, 60), {xray: 0.6, fill: 0.75});
      frame(ms.slice(0, 60)); const A = adapter(); if (A) kick(A);
    }
    peek();
    const name = r.items[0].label, more = r.items.length > 1 ? ` (+${r.items.length - 1})` : '';
    toast(r.exact ? `🎯 ${name.charAt(0).toUpperCase() + name.slice(1)}${more}` : `No separate 3D ${what.toLowerCase()}: showing the ${String(r.q).toLowerCase()} it belongs to`);
    return true;
  }
  window.PartFocus = {find, focus, index, toks, score};
  window.OrganPartsFocus = (organ, part, opt) => focus(organ, part, opt);
  // the panel was built before this file ran: redraw it so the 🎯 buttons appear
  if (window.OrganParts && window.OrganParts.refresh) try { window.OrganParts.refresh(); } catch (_) {}
})();
