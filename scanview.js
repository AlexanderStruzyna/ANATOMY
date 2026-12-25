// scanview.js: "🩻 Real scans", a window with angiograms you can inject, turn and treat, CT and MRI you can scroll through
// in three planes, and X-rays. The pictures are real scans (scans/*.stk, scans/*.ang, scans/base.bin); a clot, a tight spot
// or a leak on an angiogram is added by the simulator and labeled.
//   ScanView.open({tab: 'angio', m: Angio.match(title)})   ScanView.open({tab: 'ct', id: 'abdomen', organ: 'Liver'})   ScanView.close()
(() => {
  if (window.ScanView) return;
  const HERE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, ''), V = 1;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const SIM = location.pathname.split('/').filter(Boolean).reverse().find(s => !/\./.test(s)) || '';
  // window presets in scanner units (HU): center, width
  const WIN = {brain: ['Brain', 40, 90], soft: ['Soft tissue', 45, 380], lung: ['Lung', -550, 1500], bone: ['Bone', 420, 1700], vessel: ['Vessels', 190, 520]};
  const CT = {
    head: {n: 'Head', w: ['brain', 'soft', 'bone'], at: .5, d: 'CT of the head without contrast. Bone and fresh blood look white, water in the ventricles looks dark. In the brain window, gray matter is a little brighter than white matter.'},
    neck: {n: 'Neck', w: ['soft', 'bone', 'vessel'], at: .45, d: 'CT of the neck with contrast. The bright round dots on both sides are the carotid arteries and jugular veins. The thyroid is bright because it holds iodine.'},
    chest: {n: 'Chest', w: ['lung', 'soft', 'vessel', 'bone'], at: .55, d: 'CT of the chest with contrast. In the lung window the vessels are white branches on gray air. In the vessel window look for dark clot inside bright arteries. A few hazy patches in this patient’s lungs are real.'},
    abdomen: {n: 'Belly', w: ['soft', 'vessel', 'bone', 'lung'], at: .5, d: 'CT of the belly with contrast, in the phase when the portal vein is bright. This patient had a scan for liver tumors, so a few darker spots in the liver are real.'}};
  const MR = {
    'mr-t1': {n: 'Brain T1', at: .5, d: 'T1 shows anatomy: white matter bright, gray matter gray, fluid black.'},
    'mr-flair': {n: 'Brain FLAIR', at: .5, d: 'FLAIR turns off the signal from normal fluid, so swelling and old damage stand out as bright areas.'},
    'mr-dwi': {n: 'Stroke: DWI', at: .5, pair: 'mr-adc', d: 'A real stroke. Diffusion imaging lights up where water is trapped in dying cells, within minutes to an hour. Check the ADC map: a true fresh stroke is dark there.'},
    'mr-adc': {n: 'Stroke: ADC', at: .5, pair: 'mr-dwi', d: 'The same patient. The area that is bright on DWI is dark here, which confirms trapped water: a fresh stroke.'},
    'mr-tumor-t1': {n: 'Tumor: T1 + contrast', at: .5, d: 'A real glioblastoma after gadolinium contrast. The rim lights up where the blood-brain barrier leaks. The dark center is dead tissue.'},
    'mr-tumor-flair': {n: 'Tumor: FLAIR', at: .5, d: 'A real glioblastoma. The bright area around the tumor is swelling mixed with spreading tumor cells.'},
    'mr-cervical': {n: 'Neck spine', sag: 1, at: .5, d: 'The neck spine from the side. Fluid around the cord is bright on this T2 picture, and the cord is the gray band inside it.'},
    'mr-thoracic': {n: 'Mid spine', sag: 1, at: .5, d: 'The chest part of the spine from the side.'},
    'mr-lumbar': {n: 'Low spine', sag: 1, at: .5, d: 'The low back from the side. Healthy discs have bright, wet centers; worn discs turn dark and thin.'}};
  const XR = {xch: ['Chest', 'Air is black, bone is white. Trace the airway, the bones, the heart border, both diaphragms and the lung edges, in that order.'], xab: ['Belly', 'Look at the gas pattern: small bowel in the middle, colon as a frame around it.'], xsh: ['Shoulder', 'The ball of the humerus should sit centered in its socket.'], xhu: ['Upper arm', 'Follow the outer edge of the bone all the way: a step or gap is a break.'], xel: ['Elbow', 'Look for a dark fat pad lifted off the bone: it means fluid in the joint.'], xfo: ['Forearm', 'Two bones: when one is broken, check the other one and both joints.'], xpe: ['Pelvis and hips', 'Compare left and right: the ring, both hip sockets and the curved line under each femoral neck.'], xfe: ['Thigh', 'The strongest bone in the body. A break here can hide a liter or more of blood.'], xkn: ['Knee', 'Check the joint space on both sides and the top surface of the shin bone.'], xti: ['Lower leg', 'Follow both bones from knee to ankle.'], xls: ['Low back, side view', 'The front and back edges of the vertebrae should form smooth lines.'], xsk: ['Skull', 'A break is a sharp, dark, straight line. Sutures are wavy.']};
  const PRE = {brain: [['Open arteries', {}], ['Right MCA stroke', 'right mca stroke'], ['Left MCA stroke', 'left mca stroke'], ['Basilar stroke', 'basilar occlusion'], ['Carotid narrowing', 'carotid stenosis'], ['Aneurysm', 'berry aneurysm'], ['Vasospasm', 'vasospasm']],
    heart: [['Open arteries', {}], ['Anterior STEMI (LAD)', 'anterior stemi'], ['Inferior STEMI (RCA)', 'inferior stemi'], ['Lateral STEMI (circumflex)', 'lateral circumflex stemi'], ['Left main', 'left main'], ['Three vessels', 'three-vessel coronary'], ['Spasm', 'prinzmetal angina']],
    lung: [['Open arteries', {}], ['Lobar embolism', 'pulmonary embolism'], ['Large embolism', 'massive pulmonary embolism']],
    body: [['Open arteries', {}], ['Aortic aneurysm', 'abdominal aortic aneurysm'], ['Ruptured aneurysm', 'ruptured abdominal aortic aneurysm'], ['Bowel artery blocked', 'acute mesenteric ischemia'], ['Renal artery narrowed', 'left renal artery stenosis'], ['Iliac artery blocked', 'right acute iliac occlusion'], ['Aorta blocked', 'leriche'], ['Colon bleeding', 'diverticular bleed'], ['Ulcer bleeding', 'bleeding ulcer']]};
  const START = {'brain-sim': ['ct', 'head', 'brain'], heart: ['angio', 'chest', 'heart'], lungs: ['ct', 'chest', 'lung'], renal: ['ct', 'abdomen', 'body'], digestive: ['ct', 'abdomen', 'body'], endocrine: ['ct', 'neck', 'body'], vascular: ['angio', 'abdomen', 'body'], 'nervous-system': ['mri', 'head', 'brain'], musculoskeletal: ['xr', 'abdomen', 'body'], reproductive: ['ct', 'abdomen', 'body'], surgery: ['ct', 'abdomen', 'body'], senses: ['ct', 'head', 'brain']}[SIM] || ['angio', 'chest', 'lung'];

  // ------------------------------------------------------------ scan stacks
  const VOL = {}, WAIT = {}; let VKEEP = [];
  async function stack(id, tell) {
    if (VOL[id]) return VOL[id];
    return WAIT[id] || (WAIT[id] = (async () => {
      const r = await fetch(HERE + 'scans/' + id + '.stk?v=' + V); if (!r.ok) throw new Error(r.status);
      const b = await r.arrayBuffer(), hn = new Uint32Array(b, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hn))), {w, h, n} = H, a = new Uint8Array(w * h * n);
      const cv = Object.assign(document.createElement('canvas'), {width: w, height: h}), x = cv.getContext('2d', {willReadFrequently: true}); let done = 0;
      const one = async i => { const [o, l] = H.off[i], im = await window.RealScan.decode(new Uint8Array(b, 4 + hn + o, l)); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, w, h).data; for (let q = i * w * h, m = 0; m < d.length; q++, m += 4) a[q] = d[m]; if (++done % 8 === 0 && tell) tell(done / n); };
      for (let i = 0; i < n; i += 6) await Promise.all([...Array(Math.min(6, n - i)).keys()].map(k => one(i + k)));
      let lab = null; if (H.lab) { try { const s = new Blob([new Uint8Array(b, 4 + hn + H.lab[0], H.lab[1])]).stream().pipeThrough(new DecompressionStream('gzip')); lab = new Uint8Array(await new Response(s).arrayBuffer()); } catch (e) { lab = null; } }
      VKEEP.push(id); if (VKEEP.length > 3) delete VOL[VKEEP.shift()];   // phones have little memory: keep three
      return VOL[id] = {H, a, lab, w, h, n};
    })().finally(() => { delete WAIT[id]; }));
  }
  const lutOf = (H, win) => { const L = new Uint8ClampedArray(256), [x, y] = H.map, W = win && WIN[win]; for (let v = 0; v < 256; v++) { if (!W || H.t === 'lin') { L[v] = v; continue; } let i = 0; while (i < y.length - 2 && v > y[i + 1]) i++; const u = x[i] + (v - y[i]) / (y[i + 1] - y[i]) * (x[i + 1] - x[i]); L[v] = 255 * (u - (W[1] - W[2] / 2)) / W[2]; } return L; };

  // ------------------------------------------------------------ the window
  const CSS = `#scpan{position:fixed;z-index:9997;left:60px;top:50px;width:min(860px,calc(100vw - 20px));height:min(720px,calc(100vh - 60px));height:min(720px,calc(100dvh - 60px));min-width:280px;min-height:340px;display:none;flex-direction:column;background:rgba(7,11,16,.98);color:#e6eef4;border:1px solid #3a5566;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.6);font:14px/1.45 system-ui,-apple-system,sans-serif;overflow:hidden;resize:both;box-sizing:border-box}
#scpan.on{display:flex}#scpan *{box-sizing:border-box}
#scpan .hd{display:flex;align-items:center;gap:6px;padding:7px 9px;background:#13222d;border-bottom:1px solid #253542;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}
#scpan .hd b{flex:1;min-width:0;font-size:15px}
#scpan button{background:#1c2c38;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:6px 10px;font:13.5px system-ui,sans-serif;cursor:pointer}
#scpan button.on{background:#14394a;border-color:#2bc4e0;color:#fff}#scpan button.go{background:#5a2320;border-color:#ff9a8a;font-weight:700}#scpan button.tx.on{background:#12402a;border-color:#5fd08a}
#scpan .tabs{display:flex;flex-wrap:wrap;gap:5px;padding:7px 9px 0}#scpan .tabs button{flex:1 1 auto;font-weight:600}
#scpan .pick{display:flex;flex-wrap:wrap;gap:5px;padding:7px 9px}#scpan .pick select{flex:1 1 150px;min-width:0;max-width:100%;background:#0c151c;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:6px;font:600 14px system-ui,sans-serif}
#scpan .vw{position:relative;flex:1 1 auto;min-height:170px;background:#000;touch-action:none;cursor:grab;overflow:hidden}
#scpan .vw canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#scpan .tag{position:absolute;left:8px;bottom:7px;pointer-events:none;font:600 13px/1.3 system-ui,sans-serif;color:#dfe9ef;background:rgba(4,8,12,.72);border-radius:6px;padding:2px 7px;max-width:calc(100% - 16px)}
#scpan .org{position:absolute;left:50%;top:8px;transform:translateX(-50%);pointer-events:none;font:700 14px/1.3 system-ui,sans-serif;color:#0a1218;background:#ffd27a;border-radius:8px;padding:3px 10px;max-width:92%;text-align:center}#scpan .org:empty{display:none}
#scpan .ctl{display:flex;gap:6px;align-items:center;padding:7px 9px;border-top:1px solid #1e2d38;flex-wrap:wrap}#scpan .ctl:empty{display:none}
#scpan .ctl input[type=range]{flex:1 1 160px;min-width:110px;accent-color:#2bc4e0;height:26px}
#scpan .nar{padding:8px 11px 12px;overflow-y:auto;max-height:26%;flex:none;border-top:1px solid #1e2d38;overscroll-behavior:contain}#scpan .nar p{margin:0 0 4px}#scpan .nar b{color:#8fdcf0}#scpan .nar small{font-size:13px;color:#a9bac6}
.sdock button.scb,.studyrow button.scb{border-color:#8fdcf0}
.scchip{display:block;width:max-content;max-width:100%;margin:4px 4px 2px 0;background:#2a1716;color:#ffe9e4;border:1px solid #ff9a8a;border-radius:14px;padding:3px 10px;font:600 13px system-ui,sans-serif;cursor:pointer;white-space:normal;text-align:left}.scchip.ct{background:#10222b;color:#e2f4fb;border-color:#8fdcf0}
@media(max-width:600px){#scpan{left:4px!important;right:4px;width:auto!important;top:auto!important;bottom:4px;height:min(88vh,740px)!important;height:min(88dvh,740px)!important;resize:none}#scpan .nar{max-height:24%}#scpan button{padding:6px 8px}#scpan .pick,#scpan .ctl,#scpan .tabs{padding-left:7px;padding-right:7px}}
#scpan.winbig .nar{max-height:18%}`;
  { const st = document.createElement('style'); st.id = 'scpancss'; st.textContent = CSS; document.head.appendChild(st); }
  const S = {tab: START[0], ct: START[1], mri: SIM === 'musculoskeletal' ? 'mr-lumbar' : 'mr-t1', xr: 'xch', tree: START[2], pre: 0, m: null, look: 'dsa', open: false, names: true, yaw: null, pitch: null, zoom: 1, px: 0, py: 0, t: 0, run: true, pl: 'ax', pos: {}, win: {}, organ: 0, inv: 0};
  let pan, cv, ctx, raf = 0, last = 0, dirty = 1, vol = null, seq = 0, map = null, buf = null, load = '';
  const q = s => pan.querySelector(s), kids = k => (k === 'ct' ? CT : MR);
  function build() {
    if (pan) return; pan = document.createElement('div'); pan.id = 'scpan'; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', 'Real scans');
    pan.innerHTML = `<div class="hd"><b>🩻 Real scans</b><button type="button" class="x" aria-label="Close" title="Close">✕</button></div><div class="tabs" role="tablist">${[['angio', 'Angiogram'], ['ct', 'CT'], ['mri', 'MRI'], ['xr', 'X-ray']].map(([k, n]) => `<button type="button" role="tab" data-t="${k}">${n}</button>`).join('')}</div><div class="pick"></div><div class="vw"><canvas tabindex="0" aria-label="Scan picture"></canvas><div class="org" aria-live="polite"></div><div class="tag"></div></div><div class="ctl"></div><div class="nar"></div>`;
    document.body.appendChild(pan); cv = q('canvas'); ctx = cv.getContext('2d'); q('.x').onclick = close;
    q('.tabs').onclick = e => { const t = e.target.dataset.t; if (t) { S.tab = t; view0(); ui(); } };
    pan.addEventListener('keydown', e => { if (e.key === 'Escape') close(); else if (e.target === cv && /^Arrow(Up|Down)$/.test(e.key) && (S.tab === 'ct' || S.tab === 'mri')) { move(e.key === 'ArrowUp' ? 1 : -1); e.preventDefault(); } });
    new ResizeObserver(() => { dirty = 1; }).observe(q('.vw')); pointer(); addEventListener('realscan', () => { dirty = 1; });
  }
  const view0 = () => { S.yaw = S.pitch = null; S.zoom = 1; S.px = S.py = 0; S.organ = 0; };
  const btn = (host, txt, on, fn, cls = '', title = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; if (cls) b.className = cls; b.classList.toggle('on', !!on); if (on != null) b.setAttribute('aria-pressed', String(!!on)); if (title) b.title = title; b.onclick = fn; host.appendChild(b); return b; };
  const pickSel = (host, label, list, val, fn) => { const s = document.createElement('select'); s.setAttribute('aria-label', label); s.innerHTML = list.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join(''); s.value = val; s.onchange = () => fn(s.value); host.appendChild(s); };
  const problem = () => S.m || (() => { const p = PRE[S.tree][S.pre]; return typeof p[1] === 'string' ? window.Angio.match(p[1]) : {tree: S.tree, title: 'Open arteries', say: 'Normal arteries. Watch the order: the big trunk fills first, then the branches, then the dye washes out through the veins.'}; })();
  let PM = null, PK = '';
  const cur = () => { const k = S.m ? 'm' + S.m.title + S.m.tree : S.tree + S.pre; if (k !== PK) { PK = k; PM = problem(); } return PM; };
  function ui() {
    pan.querySelectorAll('.tabs button').forEach(b => { b.classList.toggle('on', b.dataset.t === S.tab); b.setAttribute('aria-selected', String(b.dataset.t === S.tab)); });
    const p = q('.pick'), c = q('.ctl'), n = q('.nar'); p.innerHTML = c.innerHTML = ''; q('.org').textContent = ''; dirty = 1;
    if (S.tab === 'angio') {
      pickSel(p, 'Which arteries', Object.entries(window.Angio.TREES).map(([k, t]) => [k, t.n + ' arteries']), S.tree, v => { S.tree = v; S.pre = 0; S.m = null; S.open = false; S.t = 0; S.run = true; view0(); ui(); });
      pickSel(p, 'Which problem', [...(S.m ? [['m', 'This case: ' + S.m.title]] : []), ...PRE[S.tree].map((x, i) => [i, x[0]])], S.m ? 'm' : S.pre, v => { if (v !== 'm') { S.m = null; S.pre = +v; } S.open = false; S.t = 0; S.run = true; view0(); ui(); });
      const m = cur(), T = window.Angio.TREES[S.tree];
      btn(c, '💉 Inject dye', null, () => { S.t = 0; S.run = true; }, 'go'); if (m.open) btn(c, S.open ? '✓ Treated' : 'Treat it', S.open, () => { S.open = !S.open; S.t = 0; S.run = true; ui(); }, 'tx');
      btn(c, S.look === 'dsa' ? 'See in 3D' : 'See as angiogram', null, () => { S.look = S.look === 'dsa' ? '3d' : 'dsa'; ui(); }); btn(c, S.run ? '⏸ Hold' : '▶ Play', null, e => { S.run = !S.run; e.target.textContent = S.run ? '⏸ Hold' : '▶ Play'; }, 'hold'); btn(c, 'Names', S.names, () => { S.names = !S.names; ui(); }); btn(c, '⟲', null, () => { view0(); dirty = 1; }, '', 'Back to the first view');
      n.innerHTML = `<p><b>${esc(S.open ? 'After treatment' : m.title)}.</b> ${esc(S.open ? m.open : m.say)}</p><p><small>Drag to turn, pinch or scroll to zoom. Real arteries: ${esc(T.real)}.${(m.les && m.les.length) || m.aneu || m.sac || m.bleed ? ' The problem is added by the simulator.' : ''}</small></p>`; return;
    }
    if (S.tab === 'xr') { pickSel(p, 'Which X-ray', Object.entries(XR).map(([k, x]) => [k, x[0]]), S.xr, v => { S.xr = v; view0(); ui(); }); btn(c, 'Black on white', S.inv, () => { S.inv = !S.inv; ui(); }); btn(c, '⟲', null, () => { view0(); dirty = 1; }, '', 'Back to the first view'); n.innerHTML = `<p><b>${XR[S.xr][0]}.</b> ${XR[S.xr][1]}</p><p><small>A real X-ray without an added problem. Drag to move, pinch or scroll to zoom.</small></p>`; return; }
    const K = kids(S.tab), id = S[S.tab], I = K[id]; pickSel(p, 'Which scan', Object.entries(K).map(([k, x]) => [k, x.n]), id, v => { S[S.tab] = v; view0(); S.pl = 'ax'; ui(); });
    const thin = !I.sag && !/dwi|adc/.test(id); if (thin) for (const [k, t] of [['ax', 'Across'], ['co', 'Front'], ['sa', 'Side']]) btn(p, t, S.pl === k, () => { S.pl = k; S.px = S.py = 0; S.zoom = 1; ui(); }, '', {ax: 'Axial: cut across the body, seen from the feet', co: 'Coronal: seen from the front', sa: 'Sagittal: seen from the side'}[k]); else S.pl = 'ax';
    const r = document.createElement('input'); r.type = 'range'; r.className = 'sl'; r.min = 0; r.max = 1000; r.value = 1000 * at(); r.setAttribute('aria-label', 'Slice'); r.oninput = () => { S.pos[id + S.pl] = r.value / 1000; dirty = 1; }; btn(c, '−', null, () => move(-1), '', 'One slice back'); c.appendChild(r); btn(c, '+', null, () => move(1), '', 'One slice on');
    if (I.w) for (const w of I.w) btn(c, WIN[w][0], (S.win[id] || I.w[0]) === w, () => { S.win[id] = w; ui(); }); if (I.pair) btn(c, 'Compare: ' + K[I.pair].n.replace('Stroke: ', ''), null, () => { S.pos[I.pair + 'ax'] = at(); S[S.tab] = I.pair; ui(); });
    n.innerHTML = `<p>${esc(I.d)}</p><p><small>A real patient scan. ${S.tab === 'ct' && id !== 'head' ? 'Tap an organ to see its name. ' : ''}Drag up or down to go through the slices, pinch or Ctrl + scroll to zoom.</small></p>`;
    const me = ++seq; vol = VOL[id] || null; if (!vol) { load = 'Loading the scan…'; stack(id, f => { if (me === seq) { load = `Loading the scan… ${Math.round(f * 100)}%`; dirty = 1; } }).then(v => { if (me !== seq) return; vol = v; load = ''; if (S.want) { find(S.want); S.want = ''; } dirty = 1; }).catch(() => { if (me === seq) { load = 'The scan could not be loaded. Check the connection and try again.'; dirty = 1; } }); } else { load = ''; if (S.want) { find(S.want); S.want = ''; } }
  }
  const at = () => { const id = S[S.tab], k = id + S.pl; return S.pos[k] == null ? (S.pl === 'ax' ? kids(S.tab)[id].at : .5) : S.pos[k]; };
  const count = () => !vol ? 1 : S.pl === 'ax' ? vol.n : S.pl === 'co' ? vol.h : vol.w;
  function move(d) { const id = S[S.tab], n = count(); S.pos[id + S.pl] = clamp((Math.round(at() * (n - 1)) + d) / (n - 1 || 1), 0, 1); const r = q('.sl'); if (r) r.value = S.pos[id + S.pl] * 1000; dirty = 1; }
  // go to the slice where an organ is largest
  function find(name) { if (!vol || !vol.lab) return; const N = vol.H.names, id = +Object.keys(N).find(k => N[k].toLowerCase() === name.toLowerCase()) || +Object.keys(N).find(k => N[k].toLowerCase().includes(name.toLowerCase())); if (!id) return; const m = vol.H.lw * vol.H.lh; let b = -1, bi = 0; for (let z = 0; z < vol.n; z++) { let c = 0; for (let i = z * m; i < (z + 1) * m; i++) if (vol.lab[i] === id) c++; if (c > b) { b = c; bi = z; } } S.pl = 'ax'; S.organ = id; S.pos[S[S.tab] + 'ax'] = bi / (vol.n - 1); const r = q('.sl'); if (r) r.value = 1000 * bi / (vol.n - 1); q('.org').textContent = N[id]; dirty = 1; }

  // ------------------------------------------------------------ drawing
  function slice() {
    const {a, w, h, n, H, lab} = vol, i = Math.round(at() * (count() - 1)), L = lutOf(H, S.tab === 'ct' ? S.win[S.ct] || CT[S.ct].w[0] : null), [dz, dy, dx] = H.sp, lw = H.lw, m = lw * H.lh; let W, HH, mmx, mmy, get, gl;
    if (S.pl === 'ax') { W = w; HH = h; mmx = dx; mmy = dy; const o = i * w * h; get = (x, y) => a[o + y * w + x]; gl = (x, y) => lab[i * m + (y / 3 | 0) * lw + (x / 3 | 0)]; }
    else { const up = dz / (S.pl === 'co' ? dx : dy), z1 = y => { const v = (HH - 1 - y) / up, z = Math.min(n - 1, v | 0); return [z, Math.min(n - 1, z + 1), v - z]; }; HH = Math.max(2, Math.round((n - 1) * up)); W = S.pl === 'co' ? w : h; mmx = mmy = S.pl === 'co' ? dx : dy; let ly = -1, zz;
      const p = S.pl === 'co' ? (x, z) => a[(z * h + i) * w + x] : (x, z) => a[(z * h + x) * w + i]; get = (x, y) => { if (y !== ly) { ly = y; zz = z1(y); } const f = Math.min(1, zz[2]); return p(x, zz[0]) * (1 - f) + p(x, zz[1]) * f; };
      gl = (x, y) => { const z = Math.round(Math.min(n - 1, (HH - 1 - y) / up)); return S.pl === 'co' ? lab[z * m + (i / 3 | 0) * lw + (x / 3 | 0)] : lab[z * m + (x / 3 | 0) * lw + (i / 3 | 0)]; }; }
    if (!buf || buf.width !== W || buf.height !== HH) buf = Object.assign(document.createElement('canvas'), {width: W, height: HH}); const c = buf.getContext('2d'), I = c.createImageData(W, HH), d = I.data, og = lab && S.organ;
    for (let y = 0, k = 0; y < HH; y++) for (let x = 0; x < W; x++, k += 4) { const v = L[get(x, y) | 0]; d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255; if (og && gl(Math.min(x, lw * 3 - 1), y) === og) { d[k] = v * .72 + 72; d[k + 1] = v * .74 + 52; d[k + 2] = v * .7; } }
    c.putImageData(I, 0, 0); return {W, HH, mmx, mmy, gl, i};
  }
  function draw(now) {
    const r = q('.vw').getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr); if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const fs = 13.5 * dpr, tag = q('.tag'); map = null;
    if (S.tab === 'angio') {
      const m = cur(), A = window.Angio, T = A.TREES[S.tree], s = A.strip(m) || {}, end = T.T + T.hold + 1.9, t = S.t >= end || S.look === '3d' && S.t > T.T + .6 ? null : S.t;   // after the run the full picture stays
      A.paint(ctx, 0, 0, W, H, {...s, tree: S.tree, t, clock: now / 1000, look: S.look, open: S.open, names: S.names, fs, yaw: S.yaw ?? s.yaw, pitch: S.pitch ?? s.pitch, zoom: (s.zoom || 1) * S.zoom, px: (s.px || 0) + S.px, py: (s.py || 0) + S.py, res: S.fast ? 340 : r.width > 620 ? 520 : 420});
      tag.textContent = !A.ready(S.tree) ? 'Loading…' : S.look === '3d' ? '3D view from the scan' : S.t < .15 ? 'Catheter in place' : S.t < T.T + .3 ? 'Dye going in' : S.t < T.T + T.hold ? 'Arteries full' : S.t < end - .4 ? 'Dye washing out' : 'All arteries shown'; tag.style.display = ''; return;
    }
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; const say = s => { ctx.fillStyle = '#c6d4de'; ctx.font = `600 ${15 * dpr}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.fillText(s, W / 2, H / 2, W - 20); tag.style.display = 'none'; };
    if (S.tab === 'xr') { const R = window.RealScan; if (!R.ready) { R.load(); say('Loading the X-ray…'); setTimeout(() => { dirty = 1; }, 400); return; } const im = R.make(S.xr, {}); if (!im) return say('This X-ray is not available.'); const k = Math.min(W / im.width, H / im.height) * S.zoom, w = im.width * k, h = im.height * k; ctx.filter = S.inv ? 'invert(1)' : 'none'; ctx.drawImage(im, W / 2 - w / 2 + S.px * W, H / 2 - h / 2 + S.py * H, w, h); ctx.filter = 'none'; tag.textContent = 'X-ray · real scan'; tag.style.display = ''; return; }
    if (!vol) return say(load || 'Loading the scan…');
    const s = slice(), k = Math.min(W / (s.W * s.mmx), H / (s.HH * s.mmy)) * .98 * S.zoom, w = s.W * s.mmx * k, h = s.HH * s.mmy * k, x0 = W / 2 - w / 2 + S.px * W, y0 = H / 2 - h / 2 + S.py * H; ctx.drawImage(buf, x0, y0, w, h);
    map = (px, py) => { const x = Math.floor((px * dpr - x0) / (s.mmx * k)), y = Math.floor((py * dpr - y0) / (s.mmy * k)); return x < 0 || y < 0 || x >= s.W || y >= s.HH || !vol.lab ? 0 : s.gl(x, y); };
    const sag = kids(S.tab)[S[S.tab]].sag || S.pl === 'sa', P = (t, x, y) => { ctx.font = `700 ${15 * dpr}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3 * dpr; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.strokeText(t, x, y); ctx.fillStyle = '#8fdcf0'; ctx.fillText(t, x, y); }; P(sag ? 'Front' : 'R', (sag ? 26 : 14) * dpr, H / 2); P(sag ? 'Back' : 'L', W - (sag ? 26 : 14) * dpr, H / 2);
    tag.textContent = `${S.tab === 'ct' ? 'CT' : 'MRI'} · slice ${s.i + 1} of ${count()}${sag ? '' : ' · R = patient’s right'}`; tag.style.display = '';
  }
  function loop() { cancelAnimationFrame(raf); last = performance.now(); let ms = 0, lp = 0; const fr = now => { raf = 0; if (!pan.classList.contains('on')) return; raf = requestAnimationFrame(fr); if (document.hidden || !pan.getClientRects().length) { last = now; return; } const dt = Math.min(.1, (now - last) / 1000); last = now;
      const A = S.tab === 'angio', T = A && window.Angio.TREES[S.tree], end = A ? T.T + T.hold + 2.4 : 0, live = A && S.run && window.Angio.ready(S.tree) && S.t < end; if (live) S.t += dt; if (A && !window.Angio.ready(S.tree)) dirty = 1;
      if (!(dirty || live) || now - lp < ms * 1.4) return; dirty = 0; lp = now; const t0 = performance.now(); try { draw(now); } catch (e) { console.warn('scan view', e); } ms = ms * .7 + (performance.now() - t0) * .3; S.fast = ms > 45 ? 1 : ms < 18 ? 0 : S.fast; }; raf = requestAnimationFrame(fr); }
  function pointer() {
    const P = new Map(); let d0 = 0, z0 = 1, moved = 0, acc = 0; const el = q('.vw');
    el.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); moved = acc = 0; if (P.size === 2) { const [a, b] = [...P.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = S.zoom; moved = 99; } });
    el.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1], r = el.getBoundingClientRect(); P.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
      if (P.size === 2) { const [a, b] = [...P.values()]; S.zoom = clamp(z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / (d0 || 1), 1, 6); S.px += dx / r.width / 2; S.py += dy / r.height / 2; dirty = 1; return; }
      if (S.tab === 'angio') { const m = cur(), T = window.Angio.TREES[S.tree]; S.yaw = (S.yaw ?? m.yaw ?? T.yaw) - dx * .009; S.pitch = clamp((S.pitch ?? m.pitch ?? T.pitch) + dy * .007, -1.3, 1.3); dirty = 1; }
      else if (S.tab === 'xr' || e.shiftKey || e.buttons === 4 || S.zoom > 1.05 && Math.abs(dx) > Math.abs(dy) * 1.5) { S.px += dx / r.width; S.py += dy / r.height; dirty = 1; }
      else { acc -= dy; const st = Math.max(3, Math.min(9, 420 / count())); while (Math.abs(acc) >= st) { move(Math.sign(acc)); acc -= Math.sign(acc) * st; } } });
    const up = e => { const p = P.get(e.pointerId); P.delete(e.pointerId); if (e.type === 'pointerup' && p && moved < 6 && map) { const r = el.getBoundingClientRect(), id = map(e.clientX - r.left, e.clientY - r.top); S.organ = id === S.organ ? 0 : id; q('.org').textContent = S.organ ? vol.H.names[id] || '' : ''; dirty = 1; } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); if ((S.tab === 'ct' || S.tab === 'mri') && !e.ctrlKey) { acc += e.deltaY; if (Math.abs(acc) > 24) { move(acc > 0 ? -1 : 1); acc = 0; } } else { S.zoom = clamp(S.zoom * Math.exp(-e.deltaY * .0015), 1, 6); dirty = 1; } }, {passive: false});
    // move the window by its title bar on a computer
    const hd = q('.hd'); let g = null; hd.addEventListener('pointerdown', e => { if (innerWidth <= 600 || e.target.closest('button') || window.__moveAny) return; const r = pan.getBoundingClientRect(); g = [e.clientX - r.left, e.clientY - r.top]; hd.setPointerCapture(e.pointerId); }); hd.addEventListener('pointermove', e => { if (!g) return; pan.style.left = clamp(e.clientX - g[0], 80 - pan.offsetWidth, innerWidth - 80) + 'px'; pan.style.top = clamp(e.clientY - g[1], 0, innerHeight - 40) + 'px'; }); hd.addEventListener('pointerup', () => { g = null; });
  }
  function open(o = {}) {
    build(); pan.classList.add('on'); if (o.tab) { if (o.tab !== S.tab) view0(); S.tab = o.tab; }
    if (o.m) { S.m = o.m; S.tree = o.m.tree; S.open = false; S.t = 0; S.run = true; PK = ''; view0(); } else if (o.tree) { S.tree = o.tree; S.m = null; S.pre = 0; S.t = 0; view0(); } if (o.id) { S[S.tab] = o.id; S.pl = 'ax'; } S.want = o.organ || ''; if (S.tab === 'angio') window.Angio.load(S.tree).catch(() => {}); ui(); loop();
  }
  const close = () => { if (pan) { pan.classList.remove('on'); cancelAnimationFrame(raf); raf = 0; } };
  window.ScanView = {open, close, state: S, stack, match: proc};

  // ------------------------------------------------------------ where it is offered
  // the angiogram for a procedure or an animation title (a case title goes through Angio.match first)
  function proc(t) {
    const A = window.Angio; if (!A) return null; const m = A.match(t); if (m) return m; const s = ' ' + t.toLowerCase() + ' ', has = r => r.test(s);
    if (has(/percutaneous coronary|\bpci\b|coronary (stent|angio)|angioplasty.*(heart|coronary)|plaque rupture|atherosclerotic plaque|heart catheter|left heart cath|what an infarct does/)) return A.match('anterior stemi');
    if (has(/(stroke|brain|cerebral).*(clot|thromb)|(clot|thromb).*(stroke|brain)|mechanical thrombectomy|penumbra/) && !has(/vein|venous|sinus/)) return A.match('left mca stroke');
    if (has(/aneurysm (clip|coil)|coil(ing)?\b.*aneurysm/)) return A.match('berry aneurysm'); if (has(/endovascular aortic|\bevar\b|aortic stent.?graft/)) return A.match('abdominal aortic aneurysm');
    if (has(/how a plaque is built/)) return A.match('unstable angina');
    if (has(/impella|balloon pump|femoral arterial sheath|ecmo cannulas/)) return {tree: 'body', title: 'The way up from the groin', say: 'A sheath in the femoral artery leads into the iliac artery and up the aorta. Look for narrow or twisted iliac arteries first: they decide whether a large tube can pass.', zoom: 1.25, py: -.12};
    return null;
  }
  // the scan that shows where a device or needle goes (insertion cutaways)
  const DEV = [[/chest drain|thoracostomy|pigtail|thoracentesis/, 'ct', 'chest', ''], [/endotracheal|tracheostomy|feeding tube|bronchosc/, 'ct', 'chest', 'Trachea'], [/cholecystostomy/, 'ct', 'abdomen', 'Gallbladder'], [/liver (abscess|biopsy)|\btips\b/, 'ct', 'abdomen', 'Liver'], [/nephrostomy|kidney biopsy/, 'ct', 'abdomen', 'Left kidney'], [/gastric balloon|gastrostomy|\bpeg\b/, 'ct', 'abdomen', 'Stomach'], [/pericardio/, 'ct', 'chest', 'Heart'], [/ventricular drain|\bevd\b|icp bolt|burr hole/, 'ct', 'head', ''], [/jugular|interscalene|cricothyro/, 'ct', 'neck', ''], [/epidural|lumbar (puncture|drain)|spinal tap/, 'mri', 'mr-lumbar', '']];
  const dev = t => { const s = t.toLowerCase(), d = DEV.find(x => x[0].test(s)); return d && {tab: d[1], id: d[2], organ: d[3]}; };
  const ORG = [[/^(the )?liver\b/, 'abdomen', 'Liver'], [/^(the )?spleen\b/, 'abdomen', 'Spleen'], [/^(the )?gallbladder\b/, 'abdomen', 'Gallbladder'], [/^(the )?pancreas\b/, 'abdomen', 'Pancreas'], [/^(the )?stomach\b/, 'abdomen', 'Stomach'], [/^(the )?duodenum\b/, 'abdomen', 'Duodenum'], [/^(the )?left kidney\b/, 'abdomen', 'Left kidney'], [/^(the )?(right )?kidneys?\b/, 'abdomen', 'Right kidney'], [/^(the )?(left )?adrenal gland/, 'abdomen', 'Left adrenal gland'], [/^right adrenal gland/, 'abdomen', 'Right adrenal gland'], [/^(the )?thyroid( gland)?$/, 'neck', 'Thyroid gland'], [/^(the )?trachea\b/, 'chest', 'Trachea'], [/^(the )?esophagus\b/, 'chest', 'Esophagus'], [/^(the )?heart$/, 'chest', 'Heart'], [/^inferior vena cava\b/, 'abdomen', 'Inferior vena cava'], [/^portal vein\b/, 'abdomen', 'Portal and splenic veins']];
  const HEADS = 'h2,h3,h4,.title,.ttl,.hd b,.card-title,b.name,strong.name,.et,[class$="title"],[class*="-title"],[class$="ttl"]';
  const floating = el => { for (let p = el; p && p !== document.body; p = p.parentElement) { const ps = getComputedStyle(p).position; if (ps === 'fixed' || ps === 'absolute') return true; } return false; };
  function chips() {
    for (const row of document.querySelectorAll('.sdock,.studyrow')) { if (row.querySelector('.scb')) continue; const b = document.createElement('button'); b.type = 'button'; b.className = 'scb'; b.textContent = '🩻 Real scans'; b.title = 'Angiograms you can inject, turn and treat, plus real CT, MRI and X-rays to scroll through'; b.onclick = () => open(); row.appendChild(b); }
    for (const c of document.querySelectorAll('#cvpan .ctl')) { let b = c.querySelector('.scv'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'scv'; b.textContent = '🩻 Angiogram'; c.insertBefore(b, c.querySelector('.nx')); } const s = c.closest('#cvpan').querySelector('select'), t = s && s.selectedOptions[0] ? s.selectedOptions[0].textContent : ''; if (b.dataset.t === t) continue; b.dataset.t = t; const m = proc(t); b.style.display = m ? '' : 'none'; b.onclick = () => open({tab: 'angio', m}); }
    { const h = document.querySelector('#popCut .cpt'); if (h && h.dataset.sct !== h.textContent) { h.dataset.sct = h.textContent; const box = h.closest('#popCut').querySelector('.cpb'), old = box && box.querySelector('.scchip'); if (old) old.remove(); const m = proc(h.textContent.replace(/^.*?:/, '')); const d = !m && dev(h.textContent.replace(/^.*?:/, '')); if ((m || d) && box) box.insertAdjacentElement('afterbegin', m ? chip('🩻 See the angiogram', '', () => open({tab: 'angio', m})) : chip(d.tab === 'mri' ? '🩻 See it on a real MRI' : '🩻 See it on a real CT', ' ct', () => open(d))); } }
    for (const h of document.querySelectorAll(HEADS)) {
      if (h.closest('#scpan,#m3pan,#cvpan,#cwpan,#popCut,#oppanel,#exam-x,#expanel,#vstp,.sdock,.studyrow,select,button') || !h.offsetParent) continue; const tx = h.textContent.trim(); if (h.dataset.sct === tx) continue; h.dataset.sct = tx;
      const par = h.parentElement, ps = par && getComputedStyle(par), row = ps && /flex/.test(ps.display) && !/column/.test(ps.flexDirection) && par.children.length > 1; let host = row ? par : h, nx = host.nextElementSibling; while (nx && /\b(cvchip|m3chip)\b/.test(nx.className)) { host = nx; nx = nx.nextElementSibling; } if (nx && nx.classList.contains('scchip')) nx.remove(); if (!tx || tx.length > 120 || !floating(h)) continue;
      const m = proc(tx), low = tx.toLowerCase().replace(/^[^a-z]+/, ''), o = !m && ORG.find(x => x[0].test(low) && low.length < 34); if (!m && !o) continue;
      host.insertAdjacentElement('afterend', m ? chip('🩻 Angiogram', '', () => open({tab: 'angio', m})) : chip('🩻 See it on a real CT', ' ct', () => open({tab: 'ct', id: o[1], organ: o[2]}))); }
  }
  const chip = (t, c, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'scchip' + c; b.textContent = t; b.onclick = e => { e.stopPropagation(); fn(); }; return b; };
  setInterval(() => { try { chips(); } catch (e) {} }, 1300);
  { const s = new URLSearchParams(location.search).get('scan'); if (s) { const go = () => setTimeout(() => { const [t, id] = s.split(':'); open(t === 'angio' ? {tab: t, tree: id} : {tab: ['ct', 'mri', 'xr'].includes(t) ? t : 'ct', id}); }, 900); document.readyState === 'complete' ? go() : addEventListener('load', go); } }
})();
