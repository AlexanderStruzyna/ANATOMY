// Pregnancy body changes on the 3D model (added 2026-12-09).
// The growing uterus pushes the organs around it: bowel loops and the appendix rise and move to the flanks, the bladder
// flattens, the adnexa ride up beside the uterus, the ureters dilate above the pelvic brim (right more than left) and the
// kidneys enlarge. Lying flat after ~20 weeks the uterus presses the IVC flat against the spine and partly compresses the
// aorta (aortocaval compression); a left tilt or manual left uterine displacement lifts it off. Blood-flow particles show
// arterial flow down the aorta and iliacs and venous return up the iliac veins and IVC, slowing and detouring through the
// paravertebral / azygos veins when the IVC is compressed.
import * as C from './core.js?v=1110';
const {S, THREE} = C;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ramp = (w, a, b) => clamp((w - a) / (b - a), 0, 1);
const sm = t => t * t * (3 - 2 * t);

export const POS = {
  supine:{s:'Flat on her back', n:'Lying flat (supine)', c:1, dx:0},
  tilt:{s:'Wedge: tilt left 15–30°', n:'Tilted 15–30° to the left', c:0.4, dx:2.2},
  lud:{s:'Push the uterus left (hand)', n:'Manual left uterine displacement', c:0.15, dx:3.2},
  left:{s:'Full left side', n:'Full left side', c:0, dx:4.2},
};
S.pos = S.pos || 'supine';
S.flow = !!S.flow;

const REST = {};
function rest(id) { const p = S.byId[id]; if (!p) return null; const a = p.geo.attributes.position; return REST[id] ||= a.array.slice(); }
function reset(id) { const p = S.byId[id], R = rest(id); if (!p || !R) return; p.geo.attributes.position.array.set(R); fin(p); }
function fin(p) { p.geo.attributes.position.needsUpdate = true; p.geo.computeVertexNormals(); p.geo.computeBoundingBox(); p.geo.computeBoundingSphere(); }

// how hard the uterus presses on the great vessels now: 0 (none) to 1 (term, supine)
export function compression() {
  const P = S.preg; if (!P || P.pp || !C.pregInfo()) return 0;
  return sm(ramp(P.week, 18, 34)) * POS[S.pos].c;
}

const PUSH = ['FMA7208', 'FMA7207', 'FMA14543nsn', 'bladder_f', 'tube_L', 'tube_R', 'ovary_L', 'ovary_R', 'broad_L', 'broad_R'];
const MOVE = ['FMA14542'];   // appendix moves as a whole
const URET = {FMA15571:0.95, FMA15572:0.4};   // right ureter dilates more (dextrorotated uterus, right ovarian vein crossing)
const KID = ['FMA7204', 'FMA7205'];
const IVC = ['FMA10951', 'FMA21387', 'FMA21388'], AO = ['FMA3784', 'FMA14765', 'FMA14766'];

function ellipsoid() {
  const fr = C.pregInfo(); if (!fr) return null; const off = C.pregGroup().g.position;
  const cen = fr.I.clone().addScaledVector(fr.ax, fr.H * 0.52).add(off);
  return {cen, fr, a:fr.rx + 0.9, b:fr.H * 0.54 + 0.9, c:fr.rz + 0.9};
}
function local(e, v) { const d = v.clone().sub(e.cen); return [d.dot(e.fr.X) / e.a, d.dot(e.fr.ax) / e.b, d.dot(e.fr.Z) / e.c]; }

export function update() {
  const P = S.preg, on = !!(P && C.pregInfo());
  const pg = C.pregGroup(); if (!pg) return;
  // the uterus falls to the left when she is tilted
  const pos = POS[S.pos], big = on && !P.pp ? sm(ramp(P.week, 16, 30)) : 0;
  pg.g.position.x = pos.dx * big; pg.g.rotation.z = 0;
  const e = on ? ellipsoid() : null, wk = on ? P.week : 0, d = on && !P.pp ? ramp(wk, 10, 26) : on ? 0.4 : 0;
  const v = new THREE.Vector3();
  // organs pushed out of the way
  for (const id of PUSH) {
    const p = S.byId[id], R = rest(id); if (!p || !R) continue;
    const a = p.geo.attributes.position.array; a.set(R);
    if (e && wk >= 12) for (let i = 0; i < a.length; i += 3) {
      v.set(R[i], R[i + 1], R[i + 2]); const [lx, ly, lz] = local(e, v), k = Math.hypot(lx, ly, lz);
      if (k >= 1.04) continue;
      let dir = new THREE.Vector3().addScaledVector(e.fr.X, lx * e.a).addScaledVector(e.fr.ax, ly * e.b).addScaledVector(e.fr.Z, lz * e.c);
      if (lz < 0) { dir.addScaledVector(e.fr.Z, -dir.dot(e.fr.Z)); dir.y += 0.4 * e.b; }   // behind it is the spine: go to the side and up instead
      if (dir.lengthSq() < 1e-6) dir.set(Math.sign(R[i]) || 1, 0.3, 0); dir.normalize();
      // step out along dir until just outside the ellipsoid
      let lo = 0, hi = 30; for (let it = 0; it < 18; it++) { const m = (lo + hi) / 2, q = v.clone().addScaledVector(dir, m), [x, y, z] = local(e, q); if (Math.hypot(x, y, z) < 1.04) lo = m; else hi = m; }
      const q = v.clone().addScaledVector(dir, hi); a[i] = q.x; a[i + 1] = q.y; a[i + 2] = q.z;
    }
    fin(p);
  }
  for (const id of MOVE) {
    const p = S.byId[id]; if (!p) continue; reset(id); p.mesh.position.set(0, 0, 0);
    if (e && wk >= 12) {   // the appendix rises toward the right flank: above the iliac crest by ~5 months, near the liver at term
      const t = ramp(wk, 12, 36); p.mesh.position.set(-1.5 * t, 14 * t, -1.5 * t);
    }
  }
  // ureters: dilate above the pelvic brim (y > ~89), the part the uterus and iliac vessels compress below
  for (const [id, f0] of Object.entries(URET)) {
    const p = S.byId[id], R = rest(id); if (!p || !R) continue; const a = p.geo.attributes.position.array; a.set(R);
    const f = f0 * d; if (f > 0.01) {
      const bins = {}; for (let i = 0; i < R.length; i += 3) { const b = Math.round(R[i + 1] / 0.7); (bins[b] ||= [0, 0, 0])[0] += R[i]; bins[b][1] += R[i + 2]; bins[b][2]++; }
      for (let i = 0; i < R.length; i += 3) { const y = R[i + 1], b = bins[Math.round(y / 0.7)], s = 1 + f * sm(ramp(y, 88, 93)) * (1 - 0.3 * ramp(y, 104, 110)); const cx = b[0] / b[2], cz = b[1] / b[2]; a[i] = cx + (R[i] - cx) * s; a[i + 2] = cz + (R[i + 2] - cz) * s; }
    }
    fin(p);
  }
  for (const id of KID) {   // kidneys grow ~1 cm in length; the right renal pelvis dilates
    const p = S.byId[id], R = rest(id); if (!p || !R) continue; const a = p.geo.attributes.position.array; a.set(R);
    const s = 1 + 0.08 * d; if (s > 1.001) { const b = p.geo.boundingBox ? null : null; let cx = 0, cy = 0, cz = 0, n = R.length / 3; for (let i = 0; i < R.length; i += 3) { cx += R[i]; cy += R[i + 1]; cz += R[i + 2]; } cx /= n; cy /= n; cz /= n; for (let i = 0; i < R.length; i += 3) { a[i] = cx + (R[i] - cx) * s; a[i + 1] = cy + (R[i + 1] - cy) * s; a[i + 2] = cz + (R[i + 2] - cz) * s; } }
    fin(p);
  }
  // aortocaval compression: the IVC flattens against the spine under the uterus; the aorta is stiffer and narrows a little
  const c = compression(), fy = e ? e.cen.y + e.b * 0.85 : 0, lowY = e ? e.cen.y - e.b * 0.6 : 0;
  for (const [ids, k] of [[IVC, 0.78], [AO, 0.28]]) for (const id of ids) {
    const p = S.byId[id], R = rest(id); if (!p || !R) continue; const a = p.geo.attributes.position.array; a.set(R);
    if (c > 0.01) {
      const bins = {}; for (let i = 0; i < R.length; i += 3) { const b = Math.round(R[i + 1] / 0.8); const q = bins[b] ||= [0, 1e9, 0, 0]; q[0] += R[i]; q[1] = Math.min(q[1], R[i + 2]); q[2] += R[i + 2]; q[3]++; }
      for (let i = 0; i < R.length; i += 3) {
        const y = R[i + 1], w = sm(ramp(y, lowY - 2, lowY + 2)) * (1 - sm(ramp(y, fy - 4, fy + 1))); if (w <= 0) continue;
        const b = bins[Math.round(y / 0.8)], cx = b[0] / b[3], zb = b[1], s = c * k * w;
        a[i + 2] = zb + (R[i + 2] - zb) * (1 - s); a[i] = cx + (R[i] - cx) * (1 + 0.45 * s);
      }
    }
    fin(p);
  }
  S.aorto = c;
  if (S.flow) buildFlow();
  C.emit('pregfx', c);
}

// ---------------- blood flow particles ----------------
let flow = null;
function centre(id, desc) {
  const p = S.byId[id]; if (!p) return []; const a = p.geo.attributes.position.array, bins = {};
  for (let i = 0; i < a.length; i += 3) { const b = Math.round(a[i + 1] / 0.9); const q = bins[b] ||= [0, 0, 0, 0]; q[0] += a[i]; q[1] += a[i + 1]; q[2] += a[i + 2]; q[3]++; }
  const pts = Object.values(bins).filter(q => q[3] > 3).map(q => new THREE.Vector3(q[0] / q[3], q[1] / q[3], q[2] / q[3])).sort((u, w) => u.y - w.y);
  return desc ? pts.reverse() : pts;
}
function chain(segs, desc) {   // join segment centrelines, dropping points that double back
  const out = [];
  for (const s of segs) for (const q of s) { const last = out[out.length - 1]; if (last && (desc ? q.y > last.y - 0.2 : q.y < last.y + 0.2)) continue; out.push(q); }
  return out.length > 1 ? new THREE.CatmullRomCurve3(out) : null;
}
function dotTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
}
function buildFlow() {
  const R = C.get().root;
  if (!flow) {
    const N = 360, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({size:0.55, map:dotTex(), vertexColors:true, transparent:true, depthTest:false, depthWrite:false, blending:THREE.AdditiveBlending}));
    pts.renderOrder = 20; pts.frustumCulled = false; R.add(pts);
    flow = {pts, N, ph:Float32Array.from({length:N}, () => Math.random()), lane:new Uint8Array(N), off:Float32Array.from({length:N * 2}, () => (Math.random() - 0.5) * 0.5)};
    C.on('frame', dt => tick(dt));
  }
  const a = (id, d) => centre(id, d);
  flow.paths = [
    chain([a('FMA3784', 1), a('FMA14765', 1), a('FMA18806', 1)], true), chain([a('FMA3784', 1), a('FMA14766', 1), a('FMA18807', 1)], true),   // 0,1 arterial
    chain([a('FMA18885'), a('FMA21387'), a('FMA10951')]), chain([a('FMA18886'), a('FMA21388'), a('FMA10951')]),   // 2,3 venous
  ];
  // paravertebral / ascending lumbar to azygos detour, in front of the vertebral bodies beside the psoas
  const civ = a('FMA21387'); const st = civ[Math.floor(civ.length / 2)] || new THREE.Vector3(-2, 94, 10);
  flow.paths[4] = new THREE.CatmullRomCurve3([st, new THREE.Vector3(-2.6, st.y + 2, 7.4), new THREE.Vector3(-2.3, 104, 6.9), new THREE.Vector3(-1.8, 112, 6.8), new THREE.Vector3(-1.2, 121, 7.2)]);
  for (let i = 0; i < flow.N; i++) flow.lane[i] = i % 10 < 4 ? (i % 2) : 2 + (i % 2);
  flow.pts.visible = true;
}
function tick(dt) {
  if (!flow || !flow.pts.visible || !flow.paths) return;
  const c = S.aorto || 0, pos = flow.pts.geometry.attributes.position, col = flow.pts.geometry.attributes.color;
  const vSpeed = 0.16 * (1 - 0.72 * c), aSpeed = 0.32 * (1 - 0.18 * c), share = 0.55 * c;
  for (let i = 0; i < flow.N; i++) {
    let L = flow.lane[i]; const ven = L >= 2;
    // a share of venous blood detours through the collaterals while the IVC is squeezed
    const det = ven && (i % 20) / 20 < share; const path = flow.paths[det ? 4 : L]; if (!path) { pos.setXYZ(i, 0, -999, 0); continue; }
    flow.ph[i] = (flow.ph[i] + dt * (ven ? (det ? 0.1 : vSpeed) : aSpeed) * (0.8 + 0.4 * ((i * 7919) % 13) / 13)) % 1;
    const p = path.getPoint(flow.ph[i]); pos.setXYZ(i, p.x + flow.off[i * 2] * 0.6, p.y, p.z + flow.off[i * 2 + 1] * 0.6);
    if (!ven) col.setXYZ(i, 1, 0.25, 0.18); else if (det) col.setXYZ(i, 0.75, 0.45, 1); else col.setXYZ(i, 0.3, 0.45, 1 - 0.3 * c);
  }
  pos.needsUpdate = true; col.needsUpdate = true;
}
export function setFlow(on) { S.flow = on; if (on) buildFlow(); else if (flow) flow.pts.visible = false; }
export function setPos(k) { S.pos = k; update(); }

// ---------------- maternal physiology by week ----------------
// Values are typical changes from the non-pregnant baseline (Williams Obstetrics 26e; ACOG; Soma-Pillay 2016 Cardiovasc J Afr).
export function physio(w) {
  const co = w <= 8 ? 20 * ramp(w, 5, 8) : w <= 30 ? 20 + 25 * ramp(w, 8, 30) : 45;
  return {
    co, hr:Math.round(15 * sm(ramp(w, 5, 32))), sv:Math.round(25 * sm(ramp(w, 5, 20))),
    svr:Math.round(-25 * sm(ramp(w, 5, 20)) + 10 * ramp(w, 24, 40)),
    dbp:Math.round(-8 * sm(ramp(w, 6, 22)) + 8 * ramp(w, 24, 40)),
    pv:Math.round(45 * sm(ramp(w, 6, 34))), rbc:Math.round(25 * ramp(w, 8, 40)),
    gfr:Math.round(50 * sm(ramp(w, 4, 14))), mv:Math.round(40 * sm(ramp(w, 6, 22))),
    frc:Math.round(-20 * sm(ramp(w, 16, 38))), diaph:(4 * sm(ramp(w, 12, 38))).toFixed(1),
  };
}
export function pregVitals(w) {   // resting vitals for a healthy pregnancy at week w, before position effects
  const f = physio(w); return {hr:78 + f.hr, sbp:Math.round(116 + f.dbp * 0.5), dbp:72 + f.dbp, rr:16 + (w > 20 ? 2 : w > 10 ? 1 : 0), spo2:99, t:37.0};
}
C.on('preg', update);
