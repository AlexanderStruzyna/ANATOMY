// "🧬 3D molecules": cinematic 3D animations of the molecular machines behind the clinical stories (a kinesin motor
// walking a mitochondrion along a microtubule, the sodium-potassium pump, the actin-myosin power stroke, ATP synthase,
// a clot forming, a beta receptor switching on its G protein). Proteins are drawn the way molecular illustrators draw
// them: clusters of atoms-sized beads with soft studio light, rim light and fog for depth.
// Shared copy (root mol3d.js + mol3dscn.js, copied into each simulator folder). Loaded as
//   <script type="module" src="mol3d.js?v=1191" data-sim="<folder>" [data-three="../nervous-system/"]>
// three.js loads only when the player first opens. window.Mol3D = {open(id), list(), close()}; ?mol=<id> opens one.
// Adds a "🧬 3D molecules" button to the study dock and to the What's happening panel. The 🎞 Realistic / ◻ Simple
// switch (animlook.js) also applies: Simple shows flat, clearly colored diagram shapes with no fog or reflections.
import {SCENES as S1, SUGGEST} from './mol3dscn.js?v=260';
// mol3dscn2.js / mol3dscn3.js (17 more scenes) are held back until they are rebuilt in the real-structure style
import {NAK} from './mol3dnak.js?v=260';
import {KIDNEY} from './mol3dkid.js?v=1191';   // real-structure kidney scenes (engine: mol3dreal.js)
import {ALL, SUGGEST2} from './mol3dall.js?v=1191';   // real-structure scenes for every simulator (template: mol3dtpl.js)
import {ALL2, SUGGEST3} from './mol3dall2.js?v=1191';   // batch 3
import {ALL4, SUGGEST4, KW4} from './mol3dall4.js?v=1191';   // batch 4: KPC, PBP2a, neuraminidase, KATP, transthyretin
import {ALL5, SUGGEST5, KW5} from './mol3dall5.js?v=1191';   // batch 5: more everyday US medicines
import {PHYS, SUGGEST_PHYS} from './mol3dphys.js?v=1191';   // physiology scenes: the cardiac action potential and EKG
const SCENES = [NAK, ...KIDNEY, ...PHYS, ...ALL, ...ALL2, ...ALL4, ...ALL5, ...S1.filter(s => s.id !== 'nak')];
for (const k in SUGGEST2) SUGGEST[k] = [...new Set([...SUGGEST2[k], ...(SUGGEST3[k] || []), ...(SUGGEST[k] || [])])];
for (const k in SUGGEST4) SUGGEST[k] = [...new Set([...(SUGGEST[k] || []).slice(0, 4), ...SUGGEST4[k], ...(SUGGEST[k] || [])])];
for (const k in SUGGEST3) if (!SUGGEST2[k]) SUGGEST[k] = [...new Set([...(SUGGEST[k] || []).slice(0, 7), ...SUGGEST3[k], ...(SUGGEST[k] || [])])];
for (const k in SUGGEST5) SUGGEST[k] = [...new Set([...(SUGGEST[k] || []).slice(0, 3), ...SUGGEST5[k], ...(SUGGEST[k] || [])])];
for (const k in SUGGEST_PHYS) SUGGEST[k] = [...new Set([...(k === 'heart' ? SUGGEST_PHYS[k] : []), ...(SUGGEST[k] || []), ...SUGGEST_PHYS[k]])];
const ME = document.querySelector('script[src*="mol3d.js"]'), SIM = ME?.dataset.sim || '';
let THREE, OrbitControls;
async function libs() {
  if (THREE) return;
  // one shared copy of three.js (and its post-processing passes) for every simulator, so the passes match it
  THREE = await import(BASE + 'three.module.min.js'); ({OrbitControls} = await import(BASE + 'OrbitControls.js'));
}
const BASE = new URL('../nervous-system/', import.meta.url).href;
let PP = null;   // post-processing modules, loaded for scenes that ask for them (post: true)
async function ppLibs() {
  if (PP) return PP;
  const m = await Promise.all(['EffectComposer', 'RenderPass', 'GTAOPass', 'BokehPass', 'OutputPass'].map(n => import(BASE + 'pp/' + n + '.js')));
  PP = Object.assign({}, ...m); return PP;
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const REAL = () => true;   // 3D molecules always use the realistic look (Alex, 2026-12-21)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => (u = clamp(u), u * u * (3 - 2 * u));

// ---------------------------------------------------------------- building kit handed to every scene
function kit(R) {
  const T = THREE, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const real = REAL();
  const mat = (col, o = {}) => real
    ? new T.MeshPhysicalMaterial({color: col, roughness: o.rough ?? .55, metalness: 0, clearcoat: o.coat ?? .25, clearcoatRoughness: .5, sheen: o.sheen ?? .6, sheenRoughness: .6, sheenColor: new T.Color(o.sheenCol ?? 0xffffff),
      transparent: o.op != null && o.op < 1, opacity: o.op ?? 1, depthWrite: o.op == null || o.op >= .6, emissive: new T.Color(o.glow ?? 0x000000), emissiveIntensity: o.glowI ?? 1, side: o.side ?? T.FrontSide, envMapIntensity: o.env ?? .7})
    : new T.MeshLambertMaterial({color: col, transparent: o.op != null && o.op < 1, opacity: o.op ?? 1, depthWrite: o.op == null || o.op >= .6, emissive: new T.Color(o.glow ?? 0x000000), side: o.side ?? T.FrontSide});
  const S = real ? 14 : 8;
  const sph = new T.SphereGeometry(1, S + 4, S);
  const K = {T, V, rnd, real, mat, seed: s => { seed = s; },
    // a protein as a smooth, sculpted molecular surface: bead centers fill an ellipsoid (crowding the surface), then a
    // gaussian "blobby" surface is wrapped around them (the solvent-excluded look of molecular illustration), with
    // fine bumps and patchy color from the beads underneath. o.beads:true keeps the older bead-cluster look.
    blob(n, size, col, o = {}) {
      const g = new T.Group(), [sx, sy, sz] = size, rb = o.bead ?? Math.cbrt(sx * sy * sz / n) * .85, C = [], RR = [], CC = [], base = new T.Color(col), tmp = new T.Color();
      for (let i = 0; i < n; i++) {
        let x, y, z; do { x = rnd() * 2 - 1; y = rnd() * 2 - 1; z = rnd() * 2 - 1; } while (x * x + y * y + z * z > 1);
        const shell = o.solid ? 1 : .55 + .45 * Math.sqrt(x * x + y * y + z * z);
        C.push(x * sx * shell, y * sy * shell, z * sz * shell); RR.push(rb * (.75 + rnd() * .5));
        tmp.copy(base).offsetHSL((rnd() - .5) * .03, (rnd() - .5) * .08, (rnd() - .5) * (o.var ?? .12)); CC.push(tmp.r, tmp.g, tmp.b);
      }
      if (o.beads) {
        const im = new T.InstancedMesh(sph, mat(col, o), n), m4 = new T.Matrix4(), q = new T.Quaternion();
        for (let i = 0; i < n; i++) { const r = RR[i]; m4.compose(V(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]), q, V(r, r, r)); im.setMatrixAt(i, m4); im.setColorAt(i, tmp.setRGB(CC[i * 3], CC[i * 3 + 1], CC[i * 3 + 2])); }
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; g.add(im); g.userData.mesh = im; return g;
      }
      const geo = new T.SphereGeometry(1, real ? 56 : 36, real ? 40 : 26), P = geo.attributes.position, cols = new Float32Array(P.count * 3);
      const iso = .37, inv = RR.map(r => 1 / (r * r * 1.35)), tmax = Math.max(sx, sy, sz) * 1.15 + rb * 2.2, amp = real ? rb * .16 : 0;
      const F = (px, py, pz, wantCol) => { let f = 0, cr = 0, cg = 0, cb = 0;
        for (let i = 0; i < n; i++) { const dx = px - C[i * 3], dy = py - C[i * 3 + 1], dz = pz - C[i * 3 + 2], e = dx * dx + dy * dy + dz * dz; if (e * inv[i] > 9) continue; const w = Math.exp(-e * inv[i]); f += w; if (wantCol) { cr += w * CC[i * 3]; cg += w * CC[i * 3 + 1]; cb += w * CC[i * 3 + 2]; } }
        if (wantCol) { const k = 1 / Math.max(1e-6, f); tmp.setRGB(cr * k, cg * k, cb * k); } return f; };
      for (let v = 0; v < P.count; v++) {
        let dx = P.getX(v), dy = P.getY(v), dz = P.getZ(v); const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L;
        let hi = tmax, lo = 0, stp = tmax / 26, t = tmax;
        while (t > 0 && F(dx * t, dy * t, dz * t) < iso) t -= stp;
        if (t <= 0) t = 0; else { lo = t; hi = Math.min(tmax, t + stp); for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (F(dx * m, dy * m, dz * m) >= iso) lo = m; else hi = m; } t = lo; }
        const bump = amp * (Math.sin(dx * 23 + dy * 7) * Math.sin(dy * 19 + dz * 11) * Math.sin(dz * 17 + dx * 13));
        const x = dx * (t + bump), y = dy * (t + bump), z = dz * (t + bump); P.setXYZ(v, x, y, z);
        F(x, y, z, true); if (!real) tmp.lerp(base, .6); cols[v * 3] = tmp.r; cols[v * 3 + 1] = tmp.g; cols[v * 3 + 2] = tmp.b;
      }
      geo.setAttribute('color', new T.BufferAttribute(cols, 3)); geo.computeVertexNormals();
      const m = mat(0xffffff, {sheen: .9, sheenCol: o.sheenCol ?? 0xdfefff, rough: .5, coat: .35, ...o}); m.vertexColors = true;
      const mesh = new T.Mesh(geo, m); g.add(mesh); g.userData.mesh = mesh; return g;
    },
    // a chain of beads along points (alpha helices, strands, filaments)
    beads(pts, r, col, o = {}) {
      const im = new T.InstancedMesh(sph, mat(col, o), pts.length), m4 = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(col), tmp = new T.Color();
      pts.forEach((p, i) => { const rr = Array.isArray(r) ? r[i] : r; m4.compose(p, q, V(rr, rr, rr)); im.setMatrixAt(i, m4); tmp.copy(o.cols ? new T.Color(o.cols[i]) : c).offsetHSL(0, 0, (rnd() - .5) * (o.var ?? .08)); im.setColorAt(i, tmp); });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; return im;
    },
    tube(pts, r, col, o = {}) { const cu = new T.CatmullRomCurve3(pts); return new T.Mesh(new T.TubeGeometry(cu, Math.max(8, pts.length * 8), r, real ? 14 : 8, !!o.closed), mat(col, o)); },
    ball(r, col, o = {}) { const m = new T.Mesh(sph, mat(col, o)); m.scale.setScalar(r); return m; },
    // small molecule / ion with a glow so it reads against the fog
    ion(r, col, o = {}) { const m = new T.Mesh(sph, mat(col, {glow: col, glowI: .55, rough: .3, ...o})); m.scale.setScalar(r); return m; },
    // a lipid bilayer patch: two leaflets of head beads (instanced) over a darker tail slab; wob() makes the heads jostle
    membrane(w, d, o = {}) {
      const g = new T.Group(), sp = o.sp ?? 1.6, heads = [], cols = [];
      for (const side of [1, -1]) for (let x = -w / 2; x <= w / 2; x += sp) for (let z = -d / 2; z <= d / 2; z += sp) { if (o.hole && o.hole(x, z)) continue; heads.push(V(x + (rnd() - .5) * .4, side * (o.th ?? 2.2), z + (rnd() - .5) * .4)); cols.push(side > 0 ? (o.out ?? 0xd9b45a) : (o.in ?? 0xd9a84a)); }
      const im = K.beads(heads, .78, 0xd9b45a, {cols, var: .1, rough: .45}); g.add(im);
      const slab = new T.Mesh(new T.BoxGeometry(w, (o.th ?? 2.2) * 2 - 1.2, d), mat(o.tail ?? 0xe9d9a8, {op: real ? .8 : .9, rough: .8, sheen: .2})); g.add(slab);
      const base = heads.map(p => p.clone()), m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(.78, .78, .78);
      g.userData.wob = t => { if (!real) return; for (let i = 0; i < base.length; i += 1) { const b = base[i]; m4.compose(V(b.x + Math.sin(t * 2.1 + i) * .12, b.y + Math.sin(t * 3.3 + i * .7) * .1, b.z + Math.cos(t * 1.7 + i * 1.3) * .12), q, sc); im.setMatrixAt(i, m4); } im.instanceMatrix.needsUpdate = true; };
      return g;
    },
    label(text, at, o = {}) { R.labels.push({text, at, o}); },
  };
  return K;
}

// ---------------------------------------------------------------- player
// the scene's explainer: what it is, where it sits, why it matters, how it works (open on the first step, folded after)
const ABK = [['what', 'What it is'], ['where', 'Where it is'], ['why', 'Why it matters'], ['how', 'How it works'], ['wrong', 'When it goes wrong'], ['drugs', 'Drugs that act here']];
function about(s, step) { const a = s.about; if (!a) return ''; return `<details class="ab"${step === 0 ? ' open' : ''}><summary>📖 What, where, why, how</summary>${ABK.filter(([k]) => a[k]).map(([k, t]) => `<p><b>${t}.</b> ${a[k]}</p>`).join('')}</details>`; }
const CSS = `#m3pan .nar .ab{margin-top:7px;background:#16212b;border:1px solid #2b3d4d;border-radius:6px;padding:5px 9px}#m3pan .nar .ab summary{cursor:pointer;font-weight:600;color:#9fd0ff;font-size:13.5px}#m3pan .nar .ab p{margin:5px 0 0;font-size:13.5px}#m3pan .nar .ab b{font-size:13.5px;color:#ffd9a0}
#m3pan{position:fixed;z-index:9997;left:60px;top:50px;width:min(820px,calc(100vw - 20px));height:min(680px,calc(100vh - 60px));height:min(680px,calc(100dvh - 60px));min-width:280px;min-height:320px;
display:none;flex-direction:column;background:rgba(7,11,16,.98);color:#e6eef4;border:1px solid #3a5566;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.6);font:14px/1.45 system-ui,-apple-system,sans-serif;overflow:hidden;resize:both}
#m3pan.on{display:flex}
#m3pan .hd{display:flex;align-items:center;gap:6px;padding:7px 9px;background:#13222d;border-bottom:1px solid #253542;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}
#m3pan .hd select{flex:1;min-width:0;background:#0c151c;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:5px 6px;font:600 14px system-ui,sans-serif}
#m3pan button{background:#1c2c38;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:5px 10px;font:13.5px system-ui,sans-serif;cursor:pointer;white-space:nowrap}
#m3pan button.on{background:#14394a;border-color:#2bc4e0}#m3pan button:disabled{opacity:.4;cursor:default}
#m3pan .tag{font:700 11px system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#0a1218;background:#c9a0ff;border-radius:6px;padding:2px 6px;flex:none}
#m3pan .vw{position:relative;flex:1 1 auto;min-height:160px;background:#04070b;touch-action:none}
#m3pan .vw.vig::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(0,0,0,.55) 100%)}
#m3pan .hud{position:absolute;right:8px;top:36px;width:min(46%,330px);pointer-events:none}#m3pan .hud:empty{display:none}@media(max-width:600px){#m3pan .hud{width:72%;top:4px;right:4px}}#m3pan .hud svg{display:block;width:100%;height:auto;background:rgba(4,8,14,.8);border:1px solid rgba(201,160,255,.4);border-radius:10px}
#m3pan .cap{position:absolute;left:10px;right:10px;bottom:28px;pointer-events:none;display:flex;justify-content:center}
#m3pan .cap div{max-width:640px;background:rgba(4,8,14,.78);border:1px solid rgba(201,160,255,.45);border-radius:10px;padding:7px 12px;font:600 15px/1.35 system-ui,sans-serif;color:#f2ecff;text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.5)}
#m3pan .cap div:empty{display:none}#m3pan .cap b{color:#ffd27a}
#m3pan .cyc{position:absolute;left:8px;top:8px;pointer-events:none;font:600 11.5px/1.2 system-ui,sans-serif;color:#9fb3c2;display:flex;flex-wrap:wrap;gap:3px;max-width:calc(100% - 16px)}
#m3pan .cyc span{background:rgba(6,14,20,.75);border:1px solid #2a3d4a;border-radius:6px;padding:2px 6px}#m3pan .cyc span.on{color:#0a1218;background:#ffd27a;border-color:#ffd27a}
#m3pan .ld{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#9fb3c2;font:600 14px system-ui,sans-serif;pointer-events:none}
#m3pan canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#m3pan .lab{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#m3pan .lab div{position:absolute;transform:translate(-50%,-100%);font:600 12px/1.15 system-ui,sans-serif;color:#eaf6ff;background:rgba(6,14,20,.8);border:1px solid rgba(201,160,255,.6);border-radius:6px;padding:2px 6px;white-space:nowrap}
#m3pan .lab div::after{content:'';position:absolute;left:var(--x,50%);top:var(--t,100%);width:1px;height:var(--h,8px);transform-origin:0 0;transform:rotate(var(--r,0deg));background:rgba(201,160,255,.75)}
#m3pan .scale{position:absolute;left:10px;bottom:8px;font:600 11.5px system-ui,sans-serif;color:#9fb3c2;pointer-events:none}
#m3pan .ctl{display:flex;gap:6px;align-items:center;padding:7px 9px;border-top:1px solid #1e2d38;flex-wrap:wrap}
#m3pan .dots{display:flex;gap:4px;flex:1;justify-content:center;min-width:60px}#m3pan .dots i{width:9px;height:9px;border-radius:50%;background:#2a3d4a;cursor:pointer}#m3pan .dots i.on{background:#c9a0ff}#m3pan .dots i.done{background:#6f5a90}
#m3pan .nar{padding:8px 11px 11px;overflow-y:auto;max-height:32%;flex:none;border-top:1px solid #1e2d38;overscroll-behavior:contain}
#m3pan .nar b{color:#d8c0ff;font-size:15px}#m3pan .nar p{margin:4px 0 0}#m3pan .nar .cl{margin-top:6px;background:#1f1830;border-left:3px solid #c9a0ff;padding:5px 8px;border-radius:4px}
#m3pan .grip{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#3a5566 50%,#3a5566 60%,transparent 60%,transparent 70%,#3a5566 70%,#3a5566 80%,transparent 80%)}
.sdock button.m3,.studyrow button.m3{border-color:#c9a0ff}
@media(max-width:600px){#m3pan{left:4px!important;right:4px;width:auto!important;top:auto!important;bottom:4px;height:min(84vh,680px)!important;height:min(84dvh,680px)!important;resize:none}
#m3pan .vw{flex:none;aspect-ratio:1/1;max-height:52vh;min-height:0}#m3pan .nar{max-height:none;flex:1 1 auto}#m3pan button{padding:6px 9px}#m3pan .lab div{font-size:11px}}`;

let pan, R = null, cur = null, step = 0, stepT0 = 0, play = false, raf = 0, t0 = performance.now(), showLab = true;
const scenes = () => SCENES;
const byId = id => SCENES.find(s => s.id === id);
function build() {
  if (pan) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  pan = document.createElement('div'); pan.id = 'm3pan'; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', '3D molecules');
  pan.innerHTML = `<div class="hd"><span class="tag">3D</span><select aria-label="Choose an animation"></select><button type="button" class="x" aria-label="Close" title="Close">✕</button></div>
<div class="vw"><canvas></canvas><div class="lab"></div><div class="cyc"></div><div class="cap"><div></div></div><div class="hud"></div><div class="scale"></div><div class="ld"></div></div>
<div class="ctl"><button type="button" class="bk">◀ Back</button><button type="button" class="pl" title="Play the steps automatically">▶ Auto</button><span class="dots"></span>
<button type="button" class="lb on" title="Show or hide labels">Labels</button><span class="alh"></span><button type="button" class="nx">Next ▶</button></div>
<div class="nar" aria-live="polite"></div><div class="grip" aria-hidden="true"></div>`;
  document.body.appendChild(pan);
  const q = s => pan.querySelector(s);
  q('.x').onclick = close; q('select').onchange = e => load(e.target.value);
  q('.bk').onclick = () => go(step - 1); q('.nx').onclick = () => go(step + 1);
  q('.pl').onclick = () => { play = !play; stepT0 = performance.now(); q('.pl').classList.toggle('on', play); q('.pl').textContent = play ? '⏸ Pause' : '▶ Auto'; };
  q('.lb').onclick = () => { showLab = !showLab; q('.lb').classList.toggle('on', showLab); };
  pan.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(step + 1); else if (e.key === 'ArrowLeft') go(step - 1); else if (e.key === 'Escape') close(); });
  drag();
}
function ensureR() {
  const cv = pan.querySelector('canvas'); if (R && R.cv === cv) return;
  const renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true}); renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const camera = new THREE.PerspectiveCamera(38, 1, .5, 4000), controls = new OrbitControls(camera, cv); controls.enableDamping = true; controls.dampingFactor = .08;
  R = {cv, renderer, camera, controls, scene: null, labels: [], env: null};
  new ResizeObserver(size).observe(pan.querySelector('.vw'));
}
function size() { if (!R) return; const r = pan.querySelector('.vw').getBoundingClientRect(); if (!r.width) return; R.renderer.setSize(r.width, r.height, false); R.camera.aspect = r.width / r.height; R.camera.updateProjectionMatrix(); if (R.comp) { R.comp.setPixelRatio(R.renderer.getPixelRatio()); R.comp.setSize(r.width, r.height); } }
function stage() {
  const T = THREE, real = REAL(), sc = new T.Scene();
  sc.background = new T.Color(real ? 0x060a12 : 0x0c141c);
  if (real) { sc.fog = new T.FogExp2(0x060a12, cur.fog ?? .006); R.renderer.toneMapping = T.ACESFilmicToneMapping; R.renderer.toneMappingExposure = 1.15;
    if (window.AnimLook?.env3) sc.environment = window.AnimLook.env3(T, R.renderer); }
  else R.renderer.toneMapping = T.NoToneMapping;
  // key light (warm, upper left), cool rim light from behind, soft fill from below: the "molecular cinema" lighting
  sc.add(new T.HemisphereLight(0xcfe4ff, 0x20141a, real ? .55 : 1.1));
  const key = new T.DirectionalLight(0xfff0dc, real ? 2.2 : 1.4); key.position.set(-60, 90, 80); sc.add(key);
  if (real) { const rim = new T.DirectionalLight(0x7fc8ff, 1.8); rim.position.set(40, 30, -120); sc.add(rim); const fill = new T.PointLight(0xc9a0ff, 1.2, 0, 0); fill.position.set(0, -80, 40); sc.add(fill); }
  // floating specks in the cytoplasm give depth and scale
  if (real) { const n = 260, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 500; p[i * 3 + 1] = (Math.random() - .5) * 300; p[i * 3 + 2] = (Math.random() - .5) * 400; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const pts = new T.Points(g, new T.PointsMaterial({color: 0x8fb8ff, size: 1.6, transparent: true, opacity: .35, depthWrite: false})); sc.add(pts); R.specks = pts; }
  return sc;
}
function load(id, keepStep = 0) {
  const s = byId(id) || SCENES[0]; cur = s; ensureR();
  R.labels = []; R.scene = stage(); const K = kit(R); K.seed(7); K.base = BASE; K.url = f => new URL(f, import.meta.url).href;
  R.camera.near = s.near ?? .5; R.camera.far = s.far ?? 4000; R.camera.updateProjectionMatrix();
  R.api = s.build(K, R.scene, R) || {};
  R.comp = null; R.controls.autoRotate = false; pan.querySelector('.vw').classList.toggle('vig', REAL());
  pan.querySelector('.cyc').innerHTML = ''; pan.querySelector('.cap div').innerHTML = ''; R.capK = R.cycK = ''; { const h = pan.querySelector('.hud'); h.innerHTML = ''; delete h.dataset.k; }
  const ex = pan.querySelector('.alh'); ex.innerHTML = '';
  (R.api.buttons || []).forEach(b => { const el = document.createElement('button'); el.type = 'button'; el.textContent = b.t; el.title = b.title || ''; const sync = () => el.classList.toggle('on', !!b.get()); el.onclick = () => { b.set(!b.get()); sync(); }; b.sync = sync; sync(); ex.appendChild(el); });
  R.renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); if (s.post && REAL()) postFX(s);
  step = clamp(keepStep, 0, s.steps.length - 1); stepT0 = performance.now(); t0 = performance.now();
  const c = s.cam || {pos: [0, 30, 160], at: [0, 0, 0]}; R.camera.position.set(...c.pos); R.controls.target.set(...c.at); R.controls.update(); R.camTo = null;
  fill(); ui(); size();
  pan.querySelector('.scale').textContent = s.scale || '';
}
async function postFX(s) {
  const P = await ppLibs(), T = THREE, me = R.scene; if (R.scene !== me) return;
  const r = pan.querySelector('.vw').getBoundingClientRect(), w = Math.max(2, r.width), h = Math.max(2, r.height);
  const comp = new P.EffectComposer(R.renderer); comp.addPass(new P.RenderPass(me, R.camera));
  const ao = new P.GTAOPass(me, R.camera, w, h); ao.output = P.GTAOPass.OUTPUT.Default;
  ao.updateGtaoMaterial({radius: s.post.ao ?? 6, distanceExponent: 1.5, thickness: s.post.aoT ?? 3, scale: 1.1, samples: 16, screenSpaceRadius: false});
  ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 3, rings: 2, samples: 16}); ao.blendIntensity = s.post.aoI ?? 1; comp.addPass(ao);
  let bk = null; if (s.post.dof) { bk = new P.BokehPass(me, R.camera, {focus: 200, aperture: s.post.aperture ?? .00012, maxblur: s.post.maxblur ?? .006}); comp.addPass(bk); }
  comp.addPass(new P.OutputPass()); comp.setPixelRatio(R.renderer.getPixelRatio()); comp.setSize(w, h);
  R.comp = comp; R.bokeh = bk; R.ao = ao;
}
function fill() {
  const sel = pan.querySelector('select'), sug = (SUGGEST[SIM] || []).map(byId).filter(Boolean), rest = SCENES.filter(s => !sug.includes(s));
  sel.innerHTML = (sug.length ? `<optgroup label="For this simulator">${sug.map(s => `<option value="${s.id}">${esc(s.title)}</option>`).join('')}</optgroup><optgroup label="More">` : '<optgroup label="Molecular machines">') + rest.map(s => `<option value="${s.id}">${esc(s.title)}</option>`).join('') + '</optgroup>';
  sel.value = cur.id;
}
function go(i) {
  if (!cur) return; i = clamp(i, 0, cur.steps.length - 1); if (i === step) return; step = i; stepT0 = performance.now();
  const c = cur.steps[i].cam; if (c) R.camTo = {p0: R.camera.position.clone(), t0: R.controls.target.clone(), p: new THREE.Vector3(...c.pos), t: new THREE.Vector3(...c.at), s: performance.now()};
  ui();
}
function ui() {
  const q = s => pan.querySelector(s), s = cur, st = s.steps[step];
  q('.dots').innerHTML = s.steps.map((x, i) => `<i class="${i === step ? 'on' : i < step ? 'done' : ''}" title="${esc(x.t)}"></i>`).join('');
  q('.dots').querySelectorAll('i').forEach((el, i) => el.onclick = () => go(i));
  q('.bk').disabled = step === 0; q('.nx').disabled = step === s.steps.length - 1;
  q('.scale').style.display = step ? 'none' : '';   // the source and scale note shows on the first step only (it collided with captions)
  q('.nar').innerHTML = `<b>${step + 1}/${s.steps.length} · ${esc(st.t)}</b><p>${st.d}</p>` + (st.cl ? `<div class="cl"><b style="font-size:13.5px">At the bedside:</b> ${st.cl}</div>` : '') + about(s, step);
}
function loop() {
  cancelAnimationFrame(raf);
  const fr = now => {
    if (!pan.classList.contains('on') || document.hidden || !cur) return;
    const t = (now - t0) / 1000, lt = (now - stepT0) / 1000;
    if (play && lt > (cur.steps[step].dur || 9)) { if (step < cur.steps.length - 1) go(step + 1); else { play = false; const b = pan.querySelector('.pl'); b.classList.remove('on'); b.textContent = '▶ Auto'; } }
    if (R.camTo) { const k = ease((now - R.camTo.s) / 1600); R.camera.position.lerpVectors(R.camTo.p0, R.camTo.p, k); R.controls.target.lerpVectors(R.camTo.t0, R.camTo.t, k); if (k >= 1) R.camTo = null; }
    try { R.api.update && R.api.update(t, step, lt); } catch (e) { console.warn('mol3d', cur.id, e); }
    if (R.specks) R.specks.rotation.y = t * .01;
    R.controls.update();
    if (R.comp) { if (R.bokeh) R.bokeh.uniforms.focus.value = R.camera.position.distanceTo(R.api.focus ? R.api.focus() : R.controls.target); R.comp.render(); } else R.renderer.render(R.scene, R.camera);
    labels(); overlay(); (R.api.buttons || []).forEach(b => b.sync && b.sync());
    raf = requestAnimationFrame(fr);
  };
  raf = requestAnimationFrame(fr);
}
function overlay() {
  const c = R.api.caption ? R.api.caption(step) || '' : '', y = R.api.cycle ? R.api.cycle(step) || '' : '';
  if (c !== R.capK) { R.capK = c; pan.querySelector('.cap div').innerHTML = c; }
  R.api.hud?.(pan.querySelector('.hud'), step);
  if (y !== R.cycK) { R.cycK = y; pan.querySelector('.cyc').innerHTML = y; }
  const ld = R.api.loading ? R.api.loading() : ''; const el = pan.querySelector('.ld'); if (el.textContent !== ld) el.textContent = ld;
}
function labels() {
  const el = pan.querySelector('.lab'), W = el.clientWidth, H = el.clientHeight, list = showLab ? R.labels.filter(l => !l.o.when || l.o.when(step)) : [];
  const tx = l => typeof l.text === 'function' ? l.text() : l.text, texts = list.map(tx);   // a label's text may be live (a voltage, a count)
  if (el.childElementCount !== list.length || el.dataset.k !== texts.join('|')) { el.dataset.k = texts.join('|'); el.innerHTML = texts.map(t => `<div>${esc(t)}</div>`).join(''); }
  // every label gets a free place near its point: above it first, then higher, below or beside, with a line back to the point. No free place: hidden
  const used = [], hh = W < 480 ? 19 : 21, free = b => !used.some(u => b[0] < u[2] + 2 && b[2] > u[0] - 2 && b[1] < u[3] + 1 && b[3] > u[1] - 1);
  list.forEach((l, i) => { const d = el.children[i]; const p = (typeof l.at === 'function' ? l.at() : l.at).clone().project(R.camera);
    if (p.z > 1 || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.05) { d.style.display = 'none'; return; }
    d.style.display = ''; const x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H, w = d._w || (d._w = d.offsetWidth || texts[i].length * 6.6 + 14), sx = w / 2 + 14;
    const at = c => { const bx = clamp(x + c[0], w / 2 + 2, W - w / 2 - 2), by = clamp(y + c[1], hh + 2, H - 3); return [bx - w / 2, by - hh, bx + w / 2, by]; }, C = [[0, -9], [0, -31], [0, hh + 10], [sx, hh / 2], [-sx, hh / 2], [0, -53], [0, hh + 32], [sx, -20], [-sx, -20], [sx, hh + 20], [-sx, hh + 20], [0, -75], [0, hh + 54], [0, -97], [0, hh + 76]];
    let c = l._c && free(at(l._c)) && (l._n = (l._n || 0) + 1) % 90 ? l._c : C.find(q => free(at(q))); if (!c) { d.style.display = 'none'; l._c = null; return; } l._c = c;
    const b = at(c), mx = (b[0] + b[2]) / 2, below = b[1] > y, ey = below ? b[1] : b[3], side = !below && b[3] > y + 1, dx = x - mx, dy = side ? 0 : y - ey; used.push(b); d.style.left = mx + 'px'; d.style.top = b[3] + 'px';
    d.style.setProperty('--h', Math.max(0, side ? Math.abs(dx) - w / 2 : Math.hypot(dx, dy)) + 'px'); d.style.setProperty('--r', (side ? dx > 0 ? -90 : 90 : Math.atan2(-dx, dy) * 180 / Math.PI) + 'deg'); d.style.setProperty('--t', side ? '50%' : below ? '0%' : '100%'); d.style.setProperty('--x', side ? dx > 0 ? '100%' : '0%' : '50%'); });
}
function drag() {
  const hd = pan.querySelector('.hd'), grip = pan.querySelector('.grip'); let sx, sy, ox, oy, ow, oh, mode = '';
  const down = (e, m) => { if (innerWidth <= 600 && m === 'move') return; if (e.target.closest('select,button')) return; mode = m; const r = pan.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; ow = r.width; oh = r.height; e.target.setPointerCapture?.(e.pointerId); e.preventDefault(); };
  addEventListener('pointermove', e => { if (!mode) return; const dx = e.clientX - sx, dy = e.clientY - sy;
    if (mode === 'move') { pan.style.left = clamp(ox + dx, 80 - ow, innerWidth - 80) + 'px'; pan.style.top = clamp(oy + dy, 0, innerHeight - 40) + 'px'; } else { pan.style.width = Math.max(280, ow + dx) + 'px'; pan.style.height = Math.max(320, oh + dy) + 'px'; } });
  addEventListener('pointerup', () => { mode = ''; });
  hd.addEventListener('pointerdown', e => down(e, 'move')); grip.addEventListener('pointerdown', e => down(e, 'size'));
}
export async function open(id) {
  await libs(); build(); pan.classList.add('on');
  load(id || cur?.id || (SUGGEST[SIM] || [])[0] || SCENES[0].id); loop();
}
export function close() { pan?.classList.remove('on'); cancelAnimationFrame(raf); play = false; }
window.Mol3D = {open, close, list: () => SCENES.map(s => [s.id, s.title])};

// Which scene belongs to what is on screen: keywords per scene, matched against the title and text of the animation panel the
// 🧬 button sits in. No match = no button there (it used to open the last or first scene, which had nothing to do with the topic).
const KW = {nak: /na\+?\s*\/\s*k|sodium.potassium|digoxin|na.?k.?atpase/gi, sglt2: /sglt|gliflozin|glucosuria/gi, nkcc: /nkcc|loop diuretic|furosemide|bumetanide|torsemide|thick ascending/gi,
  ncc: /thiazide|\bncc\b|distal convoluted|chlorthalidone|gitelman/gi, enac: /enac|amiloride|liddle/gi, aqp2: /aquaporin|aqp2|diabetes insipidus/gi, v2r: /vasopressin|\badh\b|desmopressin|tolvaptan|siadh/gi,
  b1ar: /beta.?1\b|β1|beta.?blocker|metoprolol|dobutamine|esmolol/gi, cav: /action potential and contraction|calcium channel|verapamil|diltiazem|amlodipine|nicardipine|l-type/gi, nav15: /sodium channel|nav1|flecainide|lidocaine/gi,
  b2ar: /asthma|copd|beta.?2\b|β2|albuterol|bronchodilat|bronchospasm/gi, mor: /opioid|fentanyl|morphine|naloxone|hydromorphone/gi, gabaa: /gaba|benzodiazepine|midazolam|lorazepam|propofol|status epilepticus/gi,
  nmda: /nmda|ketamine|excitotox/gi, nachr: /nicotinic|neuromuscular junction|rocuronium|succinylcholine|myasthenia|neuromuscular block/gi, ache: /acetylcholinesterase|neostigmine|organophosph|donepezil|pyridostigmine/gi,
  hgb: /gas exchange|hemoglobin|oxygen dissociation|oxyhemoglobin|sickle|carbon monoxide|methemoglobin/gi, fxa: /factor xa|rivaroxaban|apixaban|\bdoac/gi, thrombin: /thrombin|dabigatran|argatroban|bivalirudin/gi,
  ace: /ace inhibitor|lisinopril|angiotensin.converting|bradykinin/gi, at1r: /angiotensin ii|\barbs?\b|losartan|valsartan|at1 receptor/gi, hmgcr: /statin|hmg.coa|cholesterol synthesis/gi,
  hkatp: /proton pump|\bppis?\b|omeprazole|pantoprazole|parietal cell|gastric acid|stomach acid/gi, glp1r: /glp-?1|semaglutide|liraglutide|incretin/gi, insr: /insulin receptor|insulin signal/gi,
  otr: /oxytocin|uterine atony|uterine contraction/gi, er: /estrogen receptor|tamoxifen|raloxifene/gi, cox2: /\bcox\b|cox-?[12]|nsaid|prostaglandin|ibuprofen|ketorolac|celecoxib/gi,
  p2y12: /plaque rupture|stent thrombosis|p2y12|clopidogrel|ticagrelor|prasugrel/gi, myosin: /cardiac myosin|hypertrophic cardiomyopathy|mavacamten/gi, pde5: /pde-?5|sildenafil|tadalafil|cgmp/gi,
  m3r: /muscarinic|tiotropium|ipratropium|atropine|anticholinergic|glycopyrrolate/gi, cftr: /cftr|cystic fibrosis|ivacaftor/gi, at3: /antithrombin|heparin|enoxaparin|fondaparinux/gi,
  gp2b3a: /iib\s*\/\s*iiia|gpiib|tirofiban|eptifibatide|platelet aggregation/gi, vkor: /warfarin|vitamin k\b/gi, d2r: /dopamine|antipsychotic|haloperidol|metoclopramide|neuroleptic/gi,
  sert: /serotonin (transporter|reuptake|syndrome)|ssri|sertraline|escitalopram/gi, ht3: /5-?ht3|ondansetron|antiemetic/gi, h2r: /histamine|famotidine|h2 (blocker|receptor)/gi,
  renin: /\brenin\b|aliskiren|juxtaglomerular/gi, mr: /aldosterone|spironolactone|mineralocorticoid|eplerenone|finerenone/gi, ca2: /carbonic anhydrase|acetazolamide/gi,
  gr: /glucocorticoid|cortisol|dexamethasone|hydrocortisone|prednisone|methylprednisolone/gi, dpp4: /dpp-?4|gliptin/gi, pparg: /ppar|pioglitazone|glitazone/gi, glut4: /glut4|glucose uptake|insulin resistance/gi,
  pr: /progesterone|progestin|mifepristone/gi, ar: /androgen|testosterone|finasteride|enzalutamide/gi, arom: /aromatase|letrozole|anastrozole/gi, fpps: /bisphosphonate|alendronate|zoledron|osteoclast/gi,
  xo: /xanthine|uric acid|\bgout|allopurinol|febuxostat|tumor lysis/gi, vdr: /vitamin d\b|calcitriol|rickets|osteomalacia/gi,
  kinesin: /kinesin|microtubule|axonal transport/gi, actomyosin: /actin|cross.?bridge|sarcomere|power stroke/gi, atpsyn: /atp synthase|oxidative phosphorylation|electron transport chain/gi, clot: /platelet plug|fibrin mesh|clot form/gi, gpcr: /g protein/gi};
Object.assign(KW, KW4, KW5);
const count = (re, t) => (t.match(re) || []).length;
function related(panel) {   // the scene that best fits an animation panel, or null
  const c = panel.cloneNode(true); c.querySelectorAll('select,button,.ctl,canvas').forEach(e => e.remove());
  const title = [...panel.querySelectorAll('select')].map(s => s.selectedOptions[0]?.textContent || '').join(' ') + ' ' + [...c.querySelectorAll('h3,h4,.title,.ti,.nm,b.st')].map(e => e.textContent).join(' ');
  if (/\bthrombolysis\b|thrombectomy|tenecteplase|alteplase/i.test(title)) return null;   // no scene shows a clot being dissolved; the text only mentions heparin and warfarin as reasons not to give it
  const body = c.textContent || '', pref = SUGGEST[SIM] || []; let best = null, bs = 0;
  for (const s of SCENES) { const re = KW[s.id]; if (!re) continue; let sc = count(re, title) * 4 + Math.min(4, count(re, body)) + (pref.includes(s.id) ? .5 : 0); { const at = body.search(new RegExp(re.source, 'i')); if (sc && at >= 0) sc += 1.5 * (1 - Math.min(1, at / 400)); }   // what the text names first counts more
    if (sc >= 1 && sc > bs) { bs = sc; best = s; } }
  return best;
}
const SHORT = {ap: 'Action potential and EKG', a2d: 'Gabapentin target (α2δ)', txa: 'Tranexamic acid target', cn: 'Calcineurin and tacrolimus', tr: 'Thyroid hormone receptor', cyslt1: 'Leukotriene receptor', h1r: 'Histamine H1 receptor', v2r: 'V2 receptor', ncc: 'Thiazide target (NCC)', nak: 'Sodium-potassium pump', kinesin: 'Kinesin', actomyosin: 'Actin and myosin', atpsyn: 'ATP synthase', clot: 'A clot forming', gpcr: 'Beta receptor'};
const short = s => { if (SHORT[s.id]) return SHORT[s.id]; const t = s.title.replace(/ \(real structure\)$/, ''), i = t.indexOf(':'), u = i > 0 ? t.slice(0, i) : t; if (u.length <= 30) return u; /* a long name is cut between words and the loose small words go too: it used to stop inside a word ("...at the neur") */ return u.slice(0, 31).replace(/\s+\S*$/, '').replace(/(\s+(at|the|of|and|in|on|for|to|a|an|with|by|its|their|from|into|as|or))+$/i, '') + '…'; };
// buttons: study dock / heart study row (opens the list), and the animation panels (only when a scene fits what is showing)
function tick() {
  for (const row of document.querySelectorAll('.sdock,.studyrow')) { if (row.querySelector('.m3')) continue;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'm3'; b.textContent = '🧬 3D molecules'; b.title = 'Cinematic 3D animations of the molecular machines behind this system: transporters, channels, receptors, motors, enzymes';
    b.onclick = () => open(); row.appendChild(b); }
  for (const c of document.querySelectorAll('#cvpan .ctl, #cwpan .ctl')) {
    let b = c.querySelector('.m3b'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'm3b'; c.insertBefore(b, c.querySelector('.nx')); }
    const p = c.closest('#cvpan,#cwpan'); if (!p || !p.getClientRects().length) { b.style.display = 'none'; continue; }
    const s = related(p); b.style.display = s ? '' : 'none';
    if (s && b.dataset.id !== s.id) { b.dataset.id = s.id; b.textContent = '🧬 3D: ' + short(s); b.title = 'See this in 3D from the real structure: ' + s.title; b.onclick = () => open(b.dataset.id); }
  }
}
// "🧬 3D" chip on the simulator's own floating info cards (a drug, a treatment, a part) when a scene covers what the card is about
const HEADS = 'h2,h3,h4,.title,.ttl,.hd b,.card-title,b.name,strong.name,.et,[class$="title"],[class*="-title"],[class$="ttl"]';
const floating = el => { for (let p = el; p && p !== document.body; p = p.parentElement) { const ps = getComputedStyle(p).position; if (ps === 'fixed' || ps === 'absolute') return true; } return false; };
function byTitle(tx) { const pref = SUGGEST[SIM] || []; let best = null, bs = 0; for (const s of SCENES) { const re = KW[s.id]; if (!re) continue; const n = count(re, tx) + (pref.includes(s.id) ? .5 : 0); if (n >= 1 && n > bs) { bs = n; best = s; } } return best; }
function chips() {
  for (const h of document.querySelectorAll(HEADS)) {
    if (h.closest('#m3pan,#cvpan,#cwpan,#oppanel,#exam-x,#expanel,.sdock,.studyrow,select') || !h.offsetParent) continue;
    const tx = h.textContent.trim(); if (h.dataset.m3t === tx) continue; h.dataset.m3t = tx;
    const par = h.parentElement, ps = par && getComputedStyle(par), row = ps && /flex/.test(ps.display) && !/column/.test(ps.flexDirection) && par.children.length > 1, host = row ? par : h;
    let nx = host.nextElementSibling; if (nx && nx.classList.contains('cvchip')) nx = nx.nextElementSibling; if (nx && nx.classList.contains('m3chip')) nx.remove();
    if (!tx || tx.length > 120 || !floating(h)) continue;
    const s = byTitle(tx); if (!s) continue;
    const c = document.createElement('button'); c.type = 'button'; c.className = 'm3chip'; c.textContent = '🧬 3D: ' + short(s); c.title = 'See this in 3D from the real structure: ' + s.title;
    c.onclick = e => { e.stopPropagation(); open(s.id); };
    const after = host.nextElementSibling && host.nextElementSibling.classList.contains('cvchip') ? host.nextElementSibling : host; after.insertAdjacentElement('afterend', c);
  }
}
if (!document.getElementById('m3chipcss')) { const st = document.createElement('style'); st.id = 'm3chipcss'; st.textContent = '.m3chip{display:block;width:max-content;max-width:100%;margin:4px 4px 2px 0;background:#1a1530;color:#efe6ff;border:1px solid #c9a0ff;border-radius:14px;padding:3px 10px;font:600 12.5px system-ui,sans-serif;cursor:pointer;white-space:normal;text-align:left}.m3chip:hover{background:#2a2050}#m3hint{position:fixed;left:8px;bottom:46px;z-index:9000;display:none;gap:0;max-width:min(92vw,380px);background:#1a1530;border:1px solid #c9a0ff;border-radius:16px;box-shadow:0 6px 20px rgba(0,0,0,.55);overflow:hidden}#m3hint button{background:none;border:0;color:#efe6ff;font:600 13.5px system-ui,sans-serif;padding:9px 12px;cursor:pointer;text-align:left}#m3hint .x{border-left:1px solid rgba(201,160,255,.35);color:#b9a8d8}#m3hint button:hover{background:#2a2050}'; document.head.appendChild(st); }
// tap a medicine, treatment or case anywhere in the simulator: if a scene covers it, offer it for a few seconds (bottom left, out of the way)
let hintT = 0;
function hint(s) {
  let h = document.getElementById('m3hint'); if (!h) { h = document.createElement('div'); h.id = 'm3hint'; h.innerHTML = '<button type="button" class="go"></button><button type="button" class="x" aria-label="Dismiss">✕</button>'; document.body.appendChild(h);
    h.querySelector('.x').onclick = () => { h.style.display = 'none'; }; h.querySelector('.go').onclick = () => { h.style.display = 'none'; open(h.dataset.id); }; }
  h.dataset.id = s.id; h.querySelector('.go').textContent = '🧬 See it in 3D: ' + short(s); h.querySelector('.go').title = s.title; h.style.display = 'flex';
  clearTimeout(hintT); hintT = setTimeout(() => { h.style.display = 'none'; }, 14000);
}
addEventListener('click', e => { try {
  const el = e.target.closest && e.target.closest('button,li,[role="option"],.medrow,summary'); if (!el || el.closest('#m3pan,#m3hint,#cvpan,#cwpan,.sdock,.studyrow,nav,#simnav') || el.matches('.m3,.m3b,.m3chip,.cvchip')) return;
  const tx = el.textContent.trim(); if (tx.length < 3 || tx.length > 220) return;
  const s = byTitle(tx); if (s && !(pan && pan.style.display !== 'none' && cur && cur.id === s.id)) hint(s);
} catch (err) {} }, true);
setInterval(() => { tick(); try { chips(); } catch (e) {} }, 1300); tick();
if (/[?&]mol=/.test(location.search)) { const go = () => setTimeout(() => open(new URLSearchParams(location.search).get('mol')), 800); document.readyState === 'complete' ? go() : addEventListener('load', go); }
