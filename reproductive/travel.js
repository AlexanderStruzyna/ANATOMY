// Travel up and down the body, and ride two journeys (added 2026-12-09).
// Travel: ▲ / ▼ glide the camera between named levels (breasts down to the perineum), the slider scrubs anywhere between
// them, and ▶ Tour plays every stop with its note. Journeys: an egg from ovulation to implantation (fertilisation,
// cleavage, morula, blastocyst) and sperm from the testis to the urethral meatus (rete, epididymis, vas, ampulla,
// seminal vesicle, ejaculatory duct, prostatic urethra). The path is traced through the real tubes of the model:
// centre points of each tube are chained end to end, so the traveller stays inside the duct while the camera follows.
import * as C from './core.js?v=1112';
const {S, THREE} = C;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// levels: y = height on the body (cm), t = look-at point, d = camera distance, side = camera from her right (-1) / front (0)
const LEVELS = {
  F:[
    {n:'Breasts and chest wall', y:122, t:[0, 122, 18], d:46, txt:'Breast tissue sits on pectoralis major from the 2nd to 6th rib. Lymph drains mostly to the axillary nodes (about 75%), the rest to internal mammary nodes. In pregnancy the breasts grow and the areolae darken.'},
    {n:'Upper abdomen: liver, kidneys, adrenals', y:108, t:[0, 108, 10], d:40, txt:'The kidneys sit at T12–L3, right a little lower than left (the liver is above it). The left renal vein crosses in front of the aorta and receives the left gonadal vein.'},
    {n:'Gonadal vessels arise (L2)', y:101, t:[0, 101, 10], d:30, txt:'Ovarian (or testicular) arteries leave the aorta just below the renal arteries, because the gonads first form here and descend. They run down on psoas to the pelvic brim.'},
    {n:'Aortic bifurcation and IVC (L4)', y:96, t:[0, 96, 11], d:28, txt:'The aorta divides at L4 (level of the iliac crests), the IVC forms at L5 slightly lower and to the right. This is where a pregnant uterus presses when she lies flat.'},
    {n:'Pelvic brim: ureter crosses the iliac vessels', y:90, t:[0, 90, 10], d:26, txt:'The ureter crosses the common iliac bifurcation at the pelvic brim, beside the ovarian vessels in the infundibulopelvic ligament: a classic place to injure it at surgery.'},
    {n:'Ovaries, tubes and uterus', y:85, t:[0, 85, 9], d:22, txt:'The uterus is usually anteverted and anteflexed over the bladder. Ovaries hang from the back of the broad ligament in the ovarian fossa; tubes reach out to them with their fimbriae.'},
    {n:'Inguinal canal and thigh', y:82, t:[-5, 82, 14], d:22, txt:'The round ligament runs through the inguinal canal to the labium majus. Femoral vessels exit under the inguinal ligament: NAVEL (nerve, artery, vein, empty space, lymphatics) from lateral to medial.'},
    {n:'Cervix, bladder base and pouch of Douglas', y:80.5, t:[0, 80.5, 8], d:20, cut:1, side:1, txt:'The cervix projects into the vaginal vault. The pouch of Douglas behind it is the lowest point of the peritoneal cavity: blood and pus collect here.'},
    {n:'Pelvic floor', y:78, t:[0, 78, 7], d:22, below:1, txt:'Levator ani (pubococcygeus, puborectalis, iliococcygeus) and coccygeus form the pelvic diaphragm; puborectalis slings around the anorectal junction for continence.'},
    {n:'Vulva and perineum', y:73.5, t:[0, 73.5, 10], d:20, below:1, txt:'Labia, clitoris, vestibule with the urethral and vaginal openings, Bartholin glands at 4 and 8 o\'clock, and the perineal body: the central tendon torn in obstetric injury.'},
  ],
  M:[
    {n:'Chest wall and male breast', y:122, t:[0, 122, 16], d:46, txt:'Men have a small amount of ductal breast tissue under the areola. Gynecomastia is a rubbery disc under the areola; a hard, eccentric lump is cancer until proven otherwise.'},
    {n:'Upper abdomen: liver, kidneys, adrenals', y:108, t:[0, 108, 10], d:40, txt:'The kidneys sit at T12–L3. The left renal vein crosses in front of the aorta and receives the left testicular vein at a right angle.'},
    {n:'Testicular vessels arise (L2)', y:101, t:[0, 101, 10], d:30, txt:'The testes form next to the kidneys and descend, dragging their vessels with them: testicular pain is referred to the loin and loin pain to the testis (T10–T11).'},
    {n:'Aortic bifurcation and IVC (L4)', y:96, t:[0, 96, 11], d:28, txt:'The aorta divides at L4. Para-aortic nodes here receive testicular lymph: testicular cancer spreads to the para-aortic nodes, not the inguinal ones.'},
    {n:'Deep inguinal ring and vas deferens', y:86, t:[4, 86, 12], d:22, txt:'The vas leaves the spermatic cord at the deep ring (midpoint of the inguinal ligament), hooks round the inferior epigastric vessels and runs down the pelvic side wall, crossing over the ureter.'},
    {n:'Bladder, seminal vesicles and prostate', y:80, t:[0, 80, 7.5], d:20, cut:1, side:1, txt:'Seminal vesicles lie behind the bladder; their ducts join the vas ampullae to form the ejaculatory ducts, which pierce the prostate to open on the verumontanum.'},
    {n:'Pelvic floor and urogenital diaphragm', y:76.5, t:[0, 76.5, 8], d:20, below:1, txt:'The membranous urethra passes through the external sphincter: the weakest point of the male urethra, torn in pelvic fractures (high-riding prostate, blood at the meatus).'},
    {n:'Penis', y:74, t:[0, 74, 14], d:22, txt:'Two corpora cavernosa (erection) and the corpus spongiosum around the urethra, ending in the glans. Buck\'s fascia limits a penile fracture hematoma to the shaft.'},
    {n:'Scrotum and testes', y:70.5, t:[0, 70.5, 15], d:20, txt:'The left testis usually hangs lower. Each sits in the tunica vaginalis with the epididymis behind; torsion twists the cord and needs surgery at once, best within 6 hours.'},
  ],
};

let bar = null, idx = 3, tour = 0, ride = null;
function levels() { return LEVELS[S.sex === 'M' ? 'M' : 'F']; }
function camFor(L) {
  const t = V(...L.t), d = L.d * (innerWidth < 700 ? 1.35 : 1);
  const dir = L.below ? V(0, -0.85, 0.55) : L.side ? V(-0.8, 0.2, 0.55) : V(-0.18, 0.16, 1);
  return [t, t.clone().addScaledVector(dir.normalize(), d)];
}
function goLevel(i, ms = 1300) {
  const Ls = levels(); idx = Math.max(0, Math.min(Ls.length - 1, i)); const L = Ls[idx];
  C.setFocus(null); C.setCut(L.cut || 0);
  if (L.y > 100 && L.y < 115) { S.layer.bowel = false; }
  C.applyLayers();
  const [t, p] = camFor(L); C.flyTo(t.toArray(), p.toArray(), ms);
  const sl = $('#travY'); if (sl) sl.value = L.y;
  caption(`<b>${idx + 1}/${Ls.length} · ${esc(L.n)}</b><br>${esc(L.txt)}`);
}
function scrub(y) {   // move the camera's height, keeping its angle and distance
  const g = C.get(), dy = y - g.controls.target.y; g.controls.target.y += dy; g.camera.position.y += dy;
  const Ls = levels(); let best = 0; Ls.forEach((L, i) => { if (Math.abs(L.y - y) < Math.abs(Ls[best].y - y)) best = i; }); idx = best;
  $('#travN').textContent = Ls[best].n;
}
function caption(h) { const c = $('#travC'); if (c) { c.innerHTML = h; c.style.display = h ? 'block' : 'none'; } }

function buildBar() {
  if (bar) return bar;
  bar = document.createElement('div'); bar.id = 'trav';
  bar.innerHTML = `<div class="trow"><button class="btn sm" id="travUp" title="Up the body">▲</button><button class="btn sm" id="travDn" title="Down the body">▼</button>
    <span id="travN" class="tn"></span><button class="btn sm" id="travTour">▶ Tour</button><button class="btn sm" id="travX" aria-label="Close travel">✕</button></div>
    <div class="trow"><span class="small">Head</span><input type="range" id="travY" min="68" max="128" step="0.5" aria-label="Height on the body" style="direction:rtl"><span class="small">Feet</span></div>
    <div class="trow"><button class="btn sm" id="jEgg">🥚 Egg's journey</button><button class="btn sm" id="jSp">Sperm's journey</button></div>
    <div id="travC" class="tc"></div>`;
  $('#stage').appendChild(bar);
  const st = document.createElement('style'); st.textContent = `#trav{position:absolute;left:10px;bottom:10px;z-index:7;width:min(360px,calc(100% - 20px));background:rgba(8,12,16,.92);border:1px solid #2f6f80;border-radius:12px;padding:6px 8px;display:none;font-size:13px}
    #trav.on{display:block}#trav .trow{display:flex;gap:6px;align-items:center;margin:3px 0}#trav .tn{flex:1;font-weight:600;line-height:1.2;font-size:13px}#trav input{flex:1}
    #trav .tc{max-height:22vh;overflow:auto;line-height:1.4;padding:4px 2px 0;border-top:1px solid #22303b;margin-top:4px;display:none}#trav .tc b{color:#9fe6f4}
    body.travel #look{display:none!important}@media (max-width:520px){#trav{font-size:12px}#trav .tc{max-height:16vh}}`;
  document.head.appendChild(st);
  $('#travUp').onclick = () => { stopAll(); stopRide(); goLevel(idx - 1); }; $('#travDn').onclick = () => { stopAll(); stopRide(); goLevel(idx + 1); };
  $('#travY').oninput = e => { stopAll(); stopRide(); scrub(+e.target.value); };
  $('#travX').onclick = () => toggle(false);
  $('#travTour').onclick = () => { if (tour) return stopAll(); stopRide(); $('#travTour').textContent = '⏸ Stop'; goLevel(0); tour = setInterval(() => { if (idx >= levels().length - 1) return stopAll(); goLevel(idx + 1); }, 5200); };
  $('#jEgg').onclick = () => startRide('egg'); $('#jSp').onclick = () => startRide('sperm');
  return bar;
}
function stopAll() { clearInterval(tour); tour = 0; const b = $('#travTour'); if (b) b.textContent = '▶ Tour'; }
export function toggle(on) {
  buildBar(); on = on ?? !bar.classList.contains('on'); bar.classList.toggle('on', on); document.body.classList.toggle('travel', on);
  const tb = $('#tTrav'); if (tb) tb.setAttribute('aria-pressed', on);
  if (on) { const y = C.get().controls.target.y; scrub(y); $('#travY').value = y; goLevel(idx); } else { stopAll(); stopRide(); caption(''); }
}

// ---------------- journeys ----------------
function verts(id) { const p = S.byId[id]; if (!p || !p.mesh) return []; const a = p.geo.attributes.position.array, o = p.mesh.position, out = []; for (let i = 0; i < a.length; i += 3) out.push(V(a[i] + o.x, a[i + 1] + o.y, a[i + 2] + o.z)); return out; }
// centre line of a tube-shaped part: voxel centroids chained nearest-first from the end closest to `from`
function centreline(id, from, vox = 0.55, maxStep = 1.6) {
  const vs = verts(id); if (!vs.length) return [];
  const cells = new Map(); for (const v of vs) { const k = `${Math.round(v.x / vox)},${Math.round(v.y / vox)},${Math.round(v.z / vox)}`; const c = cells.get(k) || {s:V(0, 0, 0), n:0}; c.s.add(v); c.n++; cells.set(k, c); }
  let pts = [...cells.values()].map(c => c.s.multiplyScalar(1 / c.n));
  // pull each centroid toward the local middle of the tube (average of verts within ~0.9)
  pts = pts.map(p => { const near = vs.filter(v => v.distanceToSquared(p) < 0.8); if (!near.length) return p; const m = V(0, 0, 0); near.forEach(v => m.add(v)); return m.multiplyScalar(1 / near.length); });
  const F = V(...from); let cur = pts.reduce((b, p) => p.distanceTo(F) < b.distanceTo(F) ? p : b, pts[0]); const out = [cur], used = new Set([cur]);
  for (;;) { let nb = null, nd = maxStep; for (const p of pts) { if (used.has(p)) continue; const d = p.distanceTo(cur); if (d < nd) { nd = d; nb = p; } } if (!nb) break;
    for (const p of pts) if (!used.has(p) && p.distanceTo(cur) < nd * 1.05) used.add(p);   // swallow the ring of cells around this step
    used.add(nb); out.push(nb); cur = nb; }
  // smooth
  return out.map((p, i) => { const a = out[Math.max(0, i - 2)], b = out[Math.min(out.length - 1, i + 2)]; return p.clone().add(a).add(b).multiplyScalar(1 / 3); });
}
const JOURNEY = {
  egg:{sex:'F', n:"The egg's journey", stops:[
    [0, 'Day 14 · Ovulation', 'The LH surge ruptures the dominant (Graafian) follicle on the ovary surface. Out comes a secondary oocyte, paused in metaphase II, wrapped in the zona pellucida and the corona radiata cells. It can be fertilized for only about 12–24 hours.'],
    [0.1, 'Captured by the fimbriae', 'The finger-like fimbriae sweep over the ovary and cilia beat the egg into the infundibulum. If they miss (adhesions from PID or endometriosis), the egg is lost in the pelvis.'],
    [0.38, 'Day 14–15 · Fertilization in the ampulla', 'Sperm that survived the cervix, uterus and tube (a few hundred of the ~200 million ejaculated) arrive, capacitated. One binds the zona (acrosome reaction), the membranes fuse, the zona hardens to block others (cortical reaction), and the egg finishes meiosis II. Two pronuclei fuse: a zygote (46 chromosomes).'],
    [0.55, 'Day 15–16 · Cleavage: 2 then 4 cells', 'The zygote divides without growing (cleavage): 2 cells at ~30 h, 4 at ~40 h. Cilia and gentle muscle waves move it toward the uterus; progesterone relaxes the isthmus to let it through.'],
    [0.75, 'Day 17 · Morula in the isthmus', 'About 16 cells, like a mulberry, still inside the zona. A tube damaged by infection or surgery can hold it back here: ectopic pregnancy (95% are tubal, most in the ampulla).'],
    [0.92, 'Day 18–19 · Blastocyst in the uterus', 'Fluid fills a cavity (blastocoel). The inner cell mass will become the embryo; the outer trophoblast will become the placenta. The endometrium is secretory now, under progesterone from the corpus luteum.'],
    [1, 'Day 20–21 · Hatching and implantation', 'The blastocyst hatches from the zona and attaches, usually high on the back wall. Syncytiotrophoblast invades the decidua and starts making hCG, which rescues the corpus luteum. hCG shows in blood ~8–11 days after ovulation; a urine test turns positive around the missed period.'],
  ]},
  sperm:{sex:'M', n:"Sperm's journey", stops:[
    [0, 'Seminiferous tubules · ~64–74 days', 'Spermatogonia divide on the basement membrane; Sertoli cells (driven by FSH and high local testosterone from Leydig cells, driven by LH) nurse them through meiosis into spermatids and then spermatozoa. Needs ~3.6–5.4 °F (2–3 °C) below body temperature.'],
    [0.03, 'Rete testis', 'Straight tubules drain into the rete testis in the mediastinum, then 10–15 efferent ductules carry sperm (still immotile) into the epididymal head.'],
    [0.07, 'Epididymis · ~2 weeks', 'A 6-meter coiled duct. Sperm gain forward motility and the ability to fertilize; they are stored in the tail. Epididymitis makes this swollen and tender (Prehn sign: lifting may ease the pain).'],
    [0.18, 'Vas deferens up the spermatic cord', 'A thick muscular tube (feels like a cord of string in the scrotum: cut at vasectomy). At emission, sympathetic nerves (T10–L2, hypogastric) fire peristaltic waves that move sperm up through the inguinal canal into the pelvis.'],
    [0.62, 'Ampulla and seminal vesicles', 'Behind the bladder the vas widens into the ampulla. The seminal vesicles add 60–70% of semen volume: fructose for energy, prostaglandins and semenogelin (the gel).'],
    [0.72, 'Ejaculatory duct and prostate', 'The ejaculatory ducts pierce the prostate and open on the verumontanum. Prostate fluid (20–30%) adds PSA, which liquefies the gel in 15–30 minutes, plus zinc and citrate. The bladder neck closes (sympathetic) so semen does not go backward: alpha-blockers and TURP can cause retrograde ejaculation.'],
    [1, 'Urethra and ejaculation', 'Rhythmic contractions of bulbospongiosus (pudendal nerve, S2–S4) expel ~2–5 mL with 15 million or more sperm per mL. Pre-ejaculate from the bulbourethral (Cowper) glands lubricates and neutralizes the urethra first.'],
  ]},
};
function buildPath(kind) {
  const P = [];
  if (kind === 'egg') {
    const ov = S.byId.ovary_L; const oc = ov ? ov.geo.boundingBox.getCenter(V(0, 0, 0)) : V(4.35, 85.4, 7.5);
    const tl = centreline('tube_L', [5.6, 86.5, 7.6]);
    P.push(oc.clone().add(V(0.3, 0.4, 0.3)), ...tl);
    const ed = S.byId.endometrium; const ec = ed ? ed.geo.boundingBox.getCenter(V(0, 0, 0)) : V(0, 84, 10);
    P.push(ec.clone().add(V(0.8, 0.6, 0)), ec.clone().add(V(0.1, 0.9, -0.6)));
  } else {
    const tc = S.byId.FMA7212?.geo.boundingBox.getCenter(V(0, 0, 0)) || V(1.8, 70.4, 15.1);
    const ep = centreline('FMA18257', [2.0, 72.4, 14.6], 0.45, 1.2);
    const vas = centreline('FMA19236', [2.0, 69.6, 14.0], 0.6, 3);
    let ur = centreline('FMA19667', [0, 71, 19.5], 0.6, 3).reverse();   // traced from the meatus, then run bladder neck -> meatus
    const vm = V(0.1, 78.4, 8.0); let k = 0; ur.forEach((p, i) => { if (p.distanceTo(vm) < ur[k].distanceTo(vm)) k = i; }); ur = ur.slice(k);
    P.push(tc, V(1.95, 70.6, 14.3), ...ep, ...vas, V(0.5, 79.2, 7.0), ...ur);
  }
  // drop backtracking jitter
  const out = [P[0]]; for (const p of P.slice(1)) if (p.distanceTo(out[out.length - 1]) > 0.25) out.push(p);
  return new THREE.CatmullRomCurve3(out, false, 'centripetal');
}
function mkMat(col, op = 1) { return new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:op, depthTest:false, depthWrite:false}); }
function traveller(kind) {
  const g = new THREE.Group(); g.renderOrder = 30;
  if (kind === 'egg') {
    const egg = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), mkMat(0xfff1d6)); egg.renderOrder = 31; g.add(egg);
    const zona = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), mkMat(0x9fe6f4, 0.35)); zona.renderOrder = 30; g.add(zona);
    const corona = new THREE.Group(); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), mkMat(0xffd166, 0.8)); const a = i * 2.4, b = Math.acos(1 - 2 * (i + 0.5) / 26); m.position.set(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)).multiplyScalar(0.44); corona.add(m); } g.add(corona);
    const cells = new THREE.Group(); g.add(cells); g.userData = {egg, zona, corona, cells, kind};
  } else {
    const mk = () => { const s = new THREE.Group(); const h = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mkMat(0xe8f6ff)); h.scale.set(1, 0.7, 1.5); s.add(h);
      const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(16 * 3), 3)); const tl = new THREE.Line(tg, new THREE.LineBasicMaterial({color:0xcfefff, transparent:true, depthTest:false})); tl.renderOrder = 31; s.add(tl); s.userData.tail = tl; return s; };
    const sw = []; for (let i = 0; i < 7; i++) { const s = mk(); s.userData.o = V((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5); s.userData.ph = Math.random() * 6; g.add(s); sw.push(s); }
    g.userData = {sw, kind};
  }
  return g;
}
function cellsFor(g, n, blast) {
  const c = g.userData.cells; while (c.children.length) c.remove(c.children[0]);
  if (blast) { for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), mkMat(0xffc9a8, 0.85)); const a = i * 2.4, b = Math.acos(1 - 2 * (i + 0.5) / 40); m.position.set(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)).multiplyScalar(0.27); c.add(m); }
    const icm = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mkMat(0xff9a7a)); icm.position.set(0, 0.15, 0); c.add(icm); return; }
  const r = n <= 1 ? 0 : n <= 4 ? 0.1 : 0.13, sz = n <= 1 ? 0.24 : n <= 2 ? 0.15 : n <= 4 ? 0.12 : 0.085;
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(sz, 12, 9), mkMat(0xffe0c8)); const a = i * 2.4, b = Math.acos(1 - 2 * (i + 0.5) / n); if (n > 1) m.position.set(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)).multiplyScalar(r); c.add(m); }
}
function stopRide() { if (!ride) return; C.get().root.remove(ride.obj); ride = null; C.setFocus(null); }
export function startRide(kind) {
  stopAll(); stopRide(); buildBar(); if (!bar.classList.contains('on')) { bar.classList.add('on'); document.body.classList.add('travel'); }
  const J = JOURNEY[kind]; if (S.sex !== J.sex) window.__sim?.UI?.setSexExt?.(J.sex);
  if (kind === 'egg') { C.setPreg(null); C.setCycle(21); }
  C.setCut(0); for (const l of ['repro', 'ext', 'urinary']) S.layer[l] = true; C.applyLayers();
  const path = buildPath(kind), obj = traveller(kind); C.get().root.add(obj);
  const ctx = (kind === 'egg' ? ['ovary_L', 'tube_L', 'uterus', 'endometrium'] : ['FMA7212', 'FMA18257', 'FMA19236', 'FMA19388', 'FMA9600', 'FMA19667']).map(i => S.byId[i]?.mesh).filter(Boolean);
  C.setFocus(ctx, 'ghost');
  ride = {kind, J, path, obj, u:0, stop:-1, len:path.getLength(), pause:0};
  const g = C.get(); g.controls.target.copy(path.getPoint(0));
}
C.on('frame', dt => {
  if (!ride) return; const R = ride, g = C.get();
  const stops = R.J.stops, nx = stops[R.stop + 1];
  if (R.pause > 0) R.pause -= dt;
  else {
    const speed = (R.kind === 'egg' ? 1.0 : 2.4) / R.len;   // cm/s along the path, slowed so each stop can be read
    R.u = Math.min(1, R.u + dt * speed);
    if (nx && R.u >= nx[0]) { R.stop++; R.pause = 5.5; caption(`<b>${esc(R.J.n)} · ${esc(nx[1])}</b><br>${esc(nx[2])}<br><span class="small">Shown enlarged. ▲▼ or ✕ to leave the journey.</span>`); }
  }
  const p = R.path.getPoint(R.u), tg = R.path.getTangent(R.u); R.obj.position.copy(p);
  const ud = R.obj.userData;
  if (R.kind === 'egg') {
    const st = R.stop; ud.corona.visible = st < 2; ud.egg.visible = st < 2; ud.zona.visible = st < 6;
    const want = st < 2 ? 0 : st < 3 ? 1 : st < 4 ? (R.u < 0.65 ? 2 : 4) : st < 5 ? 16 : 99;
    if (ud.n !== want) { ud.n = want; if (want) cellsFor(R.obj, want === 99 ? 0 : want, want === 99); else cellsFor(R.obj, 0); }
    R.obj.rotation.y += dt * 0.6;
  } else {
    for (const s of ud.sw) { s.userData.ph += dt * 9; const dir = tg.clone().normalize(); s.position.copy(s.userData.o).addScaledVector(dir, Math.sin(s.userData.ph * 0.3) * 0.1);
      const a = s.userData.tail.geometry.attributes.position; const side = V(0, 1, 0).cross(dir).normalize();
      for (let k = 0; k < 16; k++) { const q = s.position.clone().addScaledVector(dir, -0.06 - k * 0.035).addScaledVector(side, Math.sin(s.userData.ph - k * 0.6) * 0.03 * (k / 16)); a.setXYZ(k, q.x - s.position.x, q.y - s.position.y, q.z - s.position.z); }
      a.needsUpdate = true; s.userData.tail.position.set(0, 0, 0); s.children[0].lookAt(s.position.clone().add(dir)); }
  }
  // camera follows: look at the traveller from the front-left and a little above
  const want = p.clone().add(V(R.kind === 'egg' ? 4.5 : -4.5, 3, 9).multiplyScalar(innerWidth < 700 ? 1.3 : 1));
  g.controls.target.lerp(p, Math.min(1, dt * 3)); g.camera.position.lerp(want, Math.min(1, dt * 1.6));
  if (R.u >= 1 && R.pause <= 0 && !R.done) { R.done = true; }
});

// add the Travel button to the tools row once the UI exists
(function hook() {
  const t = $('#tools'); if (!t || !$('#tReset')) return setTimeout(hook, 300);
  const b = document.createElement('button'); b.className = 'btn'; b.id = 'tTrav'; b.textContent = '🧭 Travel'; b.title = 'Travel up and down the body, or ride the egg or sperm journey'; b.setAttribute('aria-pressed', 'false');
  b.onclick = () => toggle(); t.insertBefore(b, $('#tReset'));
})();
export {LEVELS, JOURNEY};
window.__trav = {get ride() { return ride; }, centreline};
