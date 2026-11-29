// "Visual within a visual": close-up diagrams that play along with the 3D injury timeline.
// Each inset returns {svg, cap} for a time t (0 uninjured .. 1 full injury) and the active treatments.
const W = 320, H = 200;
const C = {bone:'#eadfc4', cortex:'#f3ead3', canc:'#d9c29b', marrow:'#c9604a', cart:'#9fd0dc', muscle:'#b8443b', muscle2:'#9a3530', tendon:'#efe7d4', blood:'#8c1a26',
  fluid:'#e8d26a', pus:'#c9bf53', nerve:'#f0c94a', myelin:'#f7f0dc', art:'#d8323f', vein:'#4a6fc4', ink:'#e8edf2', mute:'#9aa7b4', bg:'#11161c', callus:'#a9c3d6', dead:'#5b6170', crystal:'#ffffff', cyst:'#7fc7ae', tumor:'#9b7fd0'};
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const f1 = n => Math.round(n * 10) / 10;
const lab = (x, y, s, a = 'start', c = C.ink) => { const dark = /^#[3-6]/.test(c); return `<text x="${x}" y="${y}" fill="${c}" font-size="10.5" font-weight="${dark ? 600 : 400}" text-anchor="${a}" ${dark ? '' : 'paint-order="stroke" stroke="#0b0f14" stroke-width="3" stroke-opacity="0.75"'} font-family="Source Sans 3,system-ui,sans-serif">${s}</text>`; };
const rnd = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
const ttl = s => `<rect x="2" y="2" width="${Math.round(s.length * 6.3 + 14)}" height="19" rx="5" fill="#0b0f14" opacity="0.72"/><text x="8" y="15" fill="${C.ink}" font-size="12" font-weight="700" font-family="Source Sans 3,system-ui,sans-serif">${s}</text>`;
const arrow = (x1, y1, x2, y2, c = C.ink) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 5; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1"/><path d="M${x2} ${y2} L${f1(x2 - h * Math.cos(a - 0.5))} ${f1(y2 - h * Math.sin(a - 0.5))} L${f1(x2 - h * Math.cos(a + 0.5))} ${f1(y2 - h * Math.sin(a + 0.5))}Z" fill="${c}"/>`; };
const wrap = (body, id) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${id}">${DEFS}<rect width="${W}" height="${H}" fill="${C.bg}"/>${body}<rect width="${W}" height="${H}" fill="url(#gVig)" pointer-events="none"/></svg>`;
const DEFS = `<defs>
<radialGradient id="gBone" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fbf3dc"/><stop offset="0.6" stop-color="#e8d9b4"/><stop offset="1" stop-color="#c9b48a"/></radialGradient>
<linearGradient id="gCort" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8c79f"/><stop offset="0.2" stop-color="#f7efd8"/><stop offset="0.8" stop-color="#efe3c4"/><stop offset="1" stop-color="#c8b388"/></linearGradient>
<linearGradient id="gMarrow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8402f"/><stop offset="0.5" stop-color="#cf6a4d"/><stop offset="1" stop-color="#9a3a2b"/></linearGradient>
<pattern id="pTrab" width="24" height="22" patternUnits="userSpaceOnUse"><ellipse cx="5" cy="5" rx="3.6" ry="2.6" fill="#c98a66" opacity="0.55"/><ellipse cx="15" cy="4" rx="2.4" ry="3.2" fill="#c98a66" opacity="0.5"/><ellipse cx="20" cy="13" rx="3.2" ry="2.2" fill="#c98a66" opacity="0.55"/><ellipse cx="9" cy="14" rx="2.8" ry="3.6" fill="#c98a66" opacity="0.5"/><ellipse cx="3" cy="19" rx="2" ry="1.6" fill="#c98a66" opacity="0.45"/><ellipse cx="16" cy="20" rx="2.6" ry="1.5" fill="#c98a66" opacity="0.45"/></pattern>
<linearGradient id="gCart" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef8fb"/><stop offset="1" stop-color="#8fc3d1"/></linearGradient>
<radialGradient id="gFluid" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#fff3b0" stop-opacity="0.95"/><stop offset="1" stop-color="#d8b94a" stop-opacity="0.75"/></radialGradient>
<radialGradient id="gBlood" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#b3263a"/><stop offset="1" stop-color="#5a0b16"/></radialGradient>
<radialGradient id="gPus" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#e3dc8a"/><stop offset="1" stop-color="#a3a33c"/></radialGradient>
<radialGradient id="gBursa" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#d9ecff" stop-opacity="0.9"/><stop offset="1" stop-color="#6a9fd6" stop-opacity="0.8"/></radialGradient>
<linearGradient id="gCapsule" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9dcc8"/><stop offset="1" stop-color="#c4ae8f"/></linearGradient>
<pattern id="pMus" width="8" height="40" patternUnits="userSpaceOnUse"><rect width="8" height="40" fill="#b13c33"/><rect width="3" height="40" fill="#c4473c"/><rect x="5" width="1" height="40" fill="#8c2a25"/></pattern>
<linearGradient id="gMuscle" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e2c27"/><stop offset="0.5" stop-color="#c24a3e"/><stop offset="1" stop-color="#8e2c27"/></linearGradient>
<linearGradient id="gFibre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e07a6a"/><stop offset="0.35" stop-color="#c2463b"/><stop offset="1" stop-color="#7d2420"/></linearGradient>
<linearGradient id="gTendon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9ccb0"/><stop offset="0.5" stop-color="#f7f1e2"/><stop offset="1" stop-color="#cdbf9f"/></linearGradient>
<linearGradient id="gColl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#cdbd98"/></linearGradient>
<radialGradient id="gSoft" cx="50%" cy="50%" r="75%"><stop offset="0" stop-color="#3a2a28"/><stop offset="1" stop-color="#1a1416"/></radialGradient>
<radialGradient id="gVig" cx="50%" cy="50%" r="72%"><stop offset="0.7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/></radialGradient>
<radialGradient id="gSkin" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#f0dccb"/><stop offset="0.9" stop-color="#d3a98d"/><stop offset="1" stop-color="#b98a70"/></radialGradient>
<radialGradient id="gNerve" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff0a8"/><stop offset="1" stop-color="#d9a92e"/></radialGradient>
<linearGradient id="gMyelin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf5"/><stop offset="0.5" stop-color="#efe6cf"/><stop offset="1" stop-color="#cbbd98"/></linearGradient>
<filter id="fSoft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.2"/></filter>
</defs>`;
let uid = 0;

// ---------- long bone and fracture patterns ----------
function boneShape(id) {
  // a long bone lying horizontally: proximal end left, distal end right
  return `<g>
    <path d="M14 100 C14 62 66 64 74 86 L246 86 C256 66 306 66 306 100 C306 134 256 134 246 114 L74 114 C66 136 14 138 14 100Z" fill="url(#gCort)" stroke="#b9a57c" stroke-width="1.2"/>
    <ellipse cx="44" cy="100" rx="25" ry="25" fill="url(#pTrab)" opacity="0.9"/><ellipse cx="276" cy="100" rx="25" ry="23" fill="url(#pTrab)" opacity="0.9"/>
    <rect x="66" y="93" width="188" height="14" rx="7" fill="url(#gMarrow)" opacity="0.9"/>
    <path d="M20 86 C22 70 60 66 72 86 M248 86 C258 68 300 70 302 88" stroke="url(#gCart)" stroke-width="4" fill="none" opacity="0.8"/>
    <path d="M30 86 l10 8 m-14 4 l14 -6 m-6 18 l10 -10 m250 -16 l10 10 m-14 2 l14 -4 m-8 14 l10 -10" stroke="${C.cortex}" stroke-width="1.2" opacity="0.7"/>
  </g>`;
}
const FR = {
  transverse:{n:'Transverse fracture', why:'A direct blow or bending force snaps the bone straight across.', clips:[[0,0,160,0,160,200,0,200],[160,0,320,0,320,200,160,200]], line:'M160 82 L160 118'},
  oblique:{n:'Oblique fracture', why:'Bending plus compression breaks the bone on a slant, so the ends can slide and shorten.', clips:[[0,0,146,0,146,80,174,120,174,200,0,200],[146,0,320,0,320,200,174,200,174,120,146,80]], line:'M146 80 L174 120'},
  spiral:{n:'Spiral fracture', why:'A twisting force winds the break around the shaft, like a corkscrew. In a non-walking child it raises concern for abuse.', clips:[[0,0,136,0,136,84,150,90,160,100,170,110,186,116,186,200,0,200],[136,0,320,0,320,200,186,200,186,116,170,110,160,100,150,90,136,84]], line:'M136 84 C150 88,155 98,160 100 S172 112,186 116', extra:'<path d="M136 116 C150 112,170 92,186 84" stroke="#7a6a4a" stroke-dasharray="3 3" fill="none"/>'},
  comminuted:{n:'Comminuted fracture', why:'High energy shatters the bone into three or more pieces, which makes it unstable and slow to heal.', clips:[[0,0,140,0,140,84,146,96,138,106,144,116,144,200,0,200],[180,0,320,0,320,200,182,200,182,116,176,104,184,92,180,84]], frags:[[140,84,162,84,152,100,146,96],[146,96,152,100,160,116,144,116,138,106],[162,84,180,84,184,92,170,100],[152,100,170,100,176,104,182,116,160,116]], line:''},
  butterfly:{n:'Butterfly fragment', why:'Bending snaps the bone and a triangular wedge breaks away on the side under compression.', clips:[[0,0,146,0,146,84,160,116,160,200,0,200],[174,0,320,0,320,200,160,200,160,116,174,84]], frags:[[146,84,174,84,160,116]], line:''},
  segmental:{n:'Segmental fracture', why:'The bone breaks in two places, leaving a free middle segment that can lose its blood supply.', clips:[[0,0,118,0,118,200,0,200],[204,0,320,0,320,200,204,200]], frags:[[118,0,204,0,204,200,118,200]], line:''},
  greenstick:{n:'Greenstick fracture', why:'Children\'s bone is springy: it breaks on the stretched side and only bends on the other, like a green twig.', clips:[[0,0,160,0,160,200,0,200],[160,0,320,0,320,200,160,200]], line:'M160 116 L160 100', bend:true},
  buckle:{n:'Buckle (torus) fracture', why:'Compression along a child\'s bone makes the soft cortex crumple and bulge without a full break.', clips:null, line:''},
  avulsion:{n:'Avulsion fracture', why:'A tendon or ligament pulls hard and tears off the small piece of bone it attaches to.', clips:[[0,0,320,0,320,72,262,72,262,90,298,96,320,96,320,200,0,200]], frags:[[262,72,320,72,320,96,298,96,262,90]], line:'', pull:true},
  split2:{n:'Intra-articular fracture', why:'The break runs into the joint surface, so the cartilage is stepped. This raises the risk of later arthritis.', clips:[[0,0,320,0,320,100,236,100,236,200,0,200]], frags:[[236,0,320,0,320,100,236,100]], line:''},
};
export function fracture(t, o) {
  const P = FR[o.pattern] || FR.transverse; const id = 'b' + (++uid); const tx = o.tx || new Set();
  const red = tx.has('reduce') || tx.has('plate') || tx.has('nail') || tx.has('screws') || tx.has('kwire') || tx.has('exfix') ? 1 : 0;
  const k = sm(0.1, 0.9, t) * (1 - red);
  const dx = Math.max(-26, -(o.d?.prox || 0) * 7 * k + (o.d?.dist || 0) * 7 * k), dy = ((o.d?.post || 0) + (o.d?.med || 0) - (o.d?.ant || 0) - (o.d?.lat || 0) - (o.d?.up || 0) + (o.d?.down || 0)) * 7 * k;
  const ang = Math.min(25, o.ang || 0) * k * (o.pattern === 'greenstick' ? 0.6 : 1) * (o.angSign || 1);
  let body = `<defs>${(P.clips || []).map((c, i) => `<clipPath id="${id}c${i}"><polygon points="${c.join(' ')}"/></clipPath>`).join('')}${(P.frags || []).map((c, i) => `<clipPath id="${id}f${i}"><polygon points="${c.join(' ')}"/></clipPath>`).join('')}</defs>`;
  const hem = sm(0.15, 0.7, t) * (1 - 0.6 * red);
  if (hem > 0.02 && o.pattern !== 'buckle') body += `<ellipse cx="160" cy="100" rx="${f1(30 * hem + 4)}" ry="${f1(26 * hem + 3)}" fill="${C.blood}" opacity="${f1(0.55 * hem)}"/>`;
  if (!P.clips) { // buckle: crumple bumps
    body += boneShape(); const b = 6 * k;
    body += `<path d="M146 84 q7 ${-b} 14 0 q7 ${-b} 14 0 M146 116 q7 ${b} 14 0 q7 ${b} 14 0" stroke="${C.cortex}" stroke-width="4" fill="none"/>`;
  } else {
    P.clips.forEach((c, i) => {
      const last = i === P.clips.length - 1 && P.clips.length > 1;
      const tr = last ? (P.bend ? `rotate(${f1(-ang)} 160 84)` : `translate(${f1(dx)} ${f1(dy)}) rotate(${f1(ang)} 160 100)`) : '';
      body += `<g clip-path="url(#${id}c${i})" transform="${tr}">${boneShape()}</g>`;
    });
    (P.frags || []).forEach((c, i) => {
      const sc = o.pattern === 'segmental' ? `translate(${f1(dx * 0.5)} ${f1(dy * 0.6 + 6 * k)}) rotate(${f1(ang * 0.4)} 160 100)` : o.pattern === 'avulsion' ? `translate(${f1(14 * k)} ${f1(-16 * k)}) rotate(${f1(20 * k)} 290 84)` : o.pattern === 'split2' ? `translate(${f1(4 * k)} ${f1(-10 * k)})` : `translate(${f1((i % 2 ? 6 : -4) * k + dx * 0.4)} ${f1((i < 2 ? -14 : 12) * k)}) rotate(${f1((i % 2 ? 18 : -14) * k)} 160 100)`;
      body += `<g clip-path="url(#${id}f${i})" transform="${sc}">${boneShape()}</g>`;
    });
  }
  if (P.line && t > 0.05) body += `<path d="${P.line}" stroke="${C.blood}" stroke-width="2" fill="none" opacity="${f1(sm(0.05, 0.3, t))}"/>`;
  if (P.extra) body += P.extra;
  if (P.pull) body += `<path d="M${f1(300 + 14 * k)} ${f1(80 - 16 * k)} C 312 40, 300 24, 318 6" stroke="${C.tendon}" stroke-width="6" fill="none"/>` + lab(250, 30, 'Tendon pulls');
  if (red && t > 0.5) body += hardwareOverlay(tx);
  body += ttl(P.n) + lab(8, 192, 'Proximal', 'start', C.mute) + lab(312, 192, 'Distal', 'end', C.mute) + lab(60, 140, 'Cortex', 'middle', C.mute) + lab(210, 140, 'Marrow', 'middle', C.mute);
  const cap = t < 0.05 ? `Healthy long bone: a hard outer cortex around a marrow cavity, with spongy bone in the ends. Next: ${P.n.toLowerCase()}.`
    : red && t > 0.5 ? `Treatment holds the pieces in line so the bone can heal. ${P.why}`
    : t < 0.6 ? `${P.why} Blood vessels in the bone tear and a fracture haematoma forms (dark red).`
    : `${P.n}: ${dx || dy || ang ? 'the pieces are displaced, shortened or angled, as in the 3D view.' : 'the pieces stay close together.'} ${P.why}`;
  return {svg:wrap(body, P.n), cap};
}
function hardwareOverlay(tx) {
  let s = '';
  if (tx.has('plate')) { s += `<rect x="100" y="74" width="120" height="7" rx="2" fill="#c9ced6"/>`; for (let x = 110; x <= 210; x += 20) if (Math.abs(x - 160) > 8) s += `<rect x="${x - 1.5}" y="70" width="3" height="40" fill="#aeb4bd"/>`; }
  if (tx.has('nail')) s += `<rect x="40" y="97" width="236" height="6" rx="3" fill="#c9ced6"/>`;
  if (tx.has('screws')) s += `<rect x="150" y="72" width="3" height="56" fill="#aeb4bd" transform="rotate(30 151 100)"/><rect x="168" y="72" width="3" height="56" fill="#aeb4bd" transform="rotate(30 169 100)"/>`;
  if (tx.has('kwire')) s += `<line x1="130" y1="128" x2="190" y2="72" stroke="#c9ced6" stroke-width="1.5"/><line x1="190" y1="128" x2="130" y2="72" stroke="#c9ced6" stroke-width="1.5"/>`;
  if (tx.has('exfix')) { for (const x of [90, 120, 200, 230]) s += `<rect x="${x - 1.5}" y="40" width="3" height="66" fill="#c9ced6"/>`; s += `<rect x="80" y="34" width="160" height="7" rx="3" fill="#2b3440"/>`; }
  if (tx.has('cast') || tx.has('splint')) s += `<rect x="60" y="66" width="200" height="68" rx="20" fill="#3c79c9" opacity="0.25"/>`;
  return s;
}

// ---------- bone tissue (microstructure) ----------
export function bone(t, o) {
  const mode = o.mode || 'fracture'; const tx = o.tx || new Set(); const heal = tx.size > 0 && mode === 'fracture';
  let b = `<rect x="0" y="22" width="${W}" height="8" fill="#d48a6e"/>` + lab(316, 20, 'Periosteum (living outer layer)', 'end', C.mute);
  b += `<rect x="0" y="30" width="${W}" height="70" fill="${C.cortex}"/>`;
  for (let x = 14; x < W; x += 30) for (const y of [48, 80]) { const xx = x + (y === 80 ? 15 : 0); b += `<circle cx="${xx}" cy="${y}" r="12" fill="none" stroke="#d5c7a3" stroke-width="1"/><circle cx="${xx}" cy="${y}" r="7" fill="none" stroke="#d5c7a3" stroke-width="1"/><circle cx="${xx}" cy="${y}" r="2.2" fill="${C.art}"/>`; }
  b += `<rect x="0" y="100" width="${W}" height="100" fill="${C.marrow}" opacity="0.75"/>`;
  const thin = mode === 'osteoporosis' ? 1 - 0.65 * sm(0, 1, t) : 1;
  for (let i = 0; i < 16; i++) { const x = 10 + i * 20; b += `<path d="M${x} 102 L${x + 14} 140 L${x - 4} 176 M${x + 14} 140 L${x + 26} 196" stroke="${C.cortex}" stroke-width="${f1(4 * thin)}" fill="none" stroke-linecap="round"/>`; }
  b += lab(8, 118, 'Spongy (cancellous) bone and marrow', 'start', C.ink) + lab(8, 44, 'Cortical bone: osteons with a central blood vessel', 'start', '#5a4a2a');
  let cap;
  if (mode === 'fracture') {
    const k = sm(0.05, 0.6, t);
    if (k > 0) { b += `<path d="M150 22 L158 46 L148 66 L162 88 L154 100 L160 ${f1(100 + 90 * k)}" stroke="${C.bg}" stroke-width="${f1(3 + 6 * k)}" fill="none"/>`; b += `<ellipse cx="158" cy="${f1(110 + 30 * k)}" rx="${f1(40 * k)}" ry="${f1(30 * k)}" fill="${C.blood}" opacity="0.7"/>`; }
    if (k > 0.3) b += `<path d="M138 22 l10 -6 M170 22 l-8 -7" stroke="#d48a6e" stroke-width="3"/>`;
    if (heal && t > 0.5) b += `<path d="M120 22 Q158 -2 196 22 L196 100 Q158 112 120 100 Z" fill="${C.callus}" opacity="0.55"/>` + lab(158, 12, 'Callus bridges the gap', 'middle');
    cap = t < 0.05 ? 'Close-up of bone tissue. The cortex is built from osteons, tiny tubes of bone around a blood vessel. Inside is spongy bone and marrow.'
      : heal && t > 0.5 ? 'Healing: the haematoma becomes soft callus (cartilage and fibrous tissue), then hard woven bone, then remodels over months. Holding the bone still lets this happen.'
      : 'The crack runs through the cortex and spongy bone. The periosteum tears, vessels bleed, and a haematoma forms. Inflammation starts the healing process within hours.';
  } else if (mode === 'osteoporosis') {
    cap = 'Osteoporosis: the struts of spongy bone thin and disconnect, and the cortex gets thinner, so ordinary loads can break the bone.';
  } else if (mode === 'bruise') {
    b += `<ellipse cx="160" cy="130" rx="${f1(90 * sm(0, 0.8, t))}" ry="${f1(50 * sm(0, 0.8, t))}" fill="#6aa6d6" opacity="0.45"/>`;
    cap = 'Bone bruise: tiny breaks in the spongy bone struts fill with fluid and blood. It shows on MRI but not on X-ray and can take months to settle.';
  } else if (mode === 'infarct') {
    b += `<ellipse cx="160" cy="140" rx="${f1(100 * sm(0, 0.8, t))}" ry="${f1(48 * sm(0, 0.8, t))}" fill="${C.dead}" opacity="0.75"/>`;
    cap = 'Bone infarction or avascular necrosis: blood supply is cut off, bone cells and marrow die (grey), and the weakened bone can later collapse.';
  } else if (mode === 'tumor') {
    const k = sm(0, 0.9, t); b += `<path d="M${f1(160 - 90 * k)} 160 Q160 ${f1(160 - 140 * k)} ${f1(160 + 90 * k)} 160 Q160 ${f1(160 + 40 * k)} ${f1(160 - 90 * k)} 160Z" fill="${C.tumor}" opacity="0.8"/>`;
    for (let i = 0; i < 7; i++) b += `<line x1="${120 + i * 12}" y1="22" x2="${116 + i * 13}" y2="${f1(22 - 16 * k)}" stroke="#d48a6e" stroke-width="1.5"/>`;
    cap = 'Bone tumour: abnormal tissue (purple) replaces normal bone from the inside, thins the cortex and lifts the periosteum (spiky "sunburst" reaction). Weakened bone can break with little force.';
  } else if (mode === 'infection') {
    const k = sm(0, 0.9, t) * (tx.has('abx') || tx.has('drain') ? 0.35 : 1);
    b += `<ellipse cx="160" cy="140" rx="${f1(80 * k)}" ry="${f1(40 * k)}" fill="${C.pus}" opacity="0.85"/>`;
    for (let i = 0; i < 26 * k; i++) b += `<circle cx="${f1(110 + (i * 37) % 100)}" cy="${f1(125 + (i * 23) % 30)}" r="2" fill="#5c6b1f"/>`;
    if (k > 0.5) b += `<rect x="146" y="40" width="26" height="40" fill="${C.dead}"/>` + lab(176, 64, 'Dead bone (sequestrum)', 'start', C.bg);
    cap = 'Osteomyelitis: bacteria (dots) multiply in the marrow, pus builds up under pressure and cuts off blood flow, killing a piece of bone. Antibiotics and drainage clear it.';
  }
  return {svg:wrap(b + ttl(mode === 'fracture' ? 'Inside the bone' : 'Bone tissue close-up'), 'bone tissue'), cap};
}

// ---------- muscle fibres ----------
export function muscle(t, o) {
  const mode = o.mode || 'tear'; const g = o.grade || 2; const tx = o.tx || new Set();
  let b = `<rect width="${W}" height="${H}" fill="#2a1a1a"/>`; const N = 9; const k = sm(0.05, 0.9, t);
  const torn = mode === 'tear' ? Math.round(N * (g >= 3 ? 1 : g === 2 ? 0.5 : 0.15) * k) : 0;
  const swell = mode === 'swell' ? k * (tx.has('fasciotomy') ? 0.3 : 1) : 0, atro = mode === 'atrophy' ? k : 0;
  for (let i = 0; i < N; i++) {
    const y = 30 + i * (12 + 5 * swell); const h = 10 * (1 - 0.5 * atro); const brk = i >= Math.floor((N - torn) / 2) && i < Math.floor((N - torn) / 2) + torn;
    const col = mode === 'inflame' ? '#d65a4c' : 'url(#gFibre)';
    const fade = mode === 'necrosis' ? `opacity="${f1(1 - 0.55 * k)}"` : '';
    if (brk) { const gap = 14 + 26 * k * (g >= 3 ? 1 : 0.6); b += `<rect x="8" y="${f1(y)}" width="${f1(150 - gap / 2)}" height="${f1(h)}" rx="5" fill="${col}"/><rect x="${f1(162 + gap / 2)}" y="${f1(y)}" width="${f1(150 - gap / 2)}" height="${f1(h)}" rx="5" fill="${col}"/>`; }
    else b += `<rect x="8" y="${f1(y)}" width="304" height="${f1(h)}" rx="5" fill="${col}" ${fade}/>`;
    for (let x = 14; x < 310; x += 6) if (!brk || Math.abs(x - 160) > 20 + 13 * k) b += `<line x1="${x}" y1="${f1(y + 1)}" x2="${x}" y2="${f1(y + h - 1)}" stroke="#3a0d0b55" stroke-width="1.6"/><line x1="${x + 3}" y1="${f1(y + 1)}" x2="${x + 3}" y2="${f1(y + h - 1)}" stroke="#ffd0c440" stroke-width="0.8"/>`;
  }
  if (torn) b += `<ellipse cx="160" cy="95" rx="${f1(22 + 14 * k)}" ry="${f1(40 * k)}" fill="${C.blood}" opacity="0.55"/>`;
  if (swell) for (let i = 0; i < 40; i++) b += `<circle cx="${f1(10 + (i * 53) % 300)}" cy="${f1(44 + (i * 31) % (120 + 40 * swell))}" r="${f1(1.5 + 2.5 * swell)}" fill="#7fb2e6" opacity="0.7"/>`;
  if (mode === 'inflame' || mode === 'necrosis') for (let i = 0; i < 30 * k; i++) b += `<circle cx="${f1(14 + (i * 67) % 290)}" cy="${f1(40 + (i * 29) % 120)}" r="2.2" fill="${mode === 'necrosis' ? '#5a2a14' : '#f4f1e8'}" opacity="0.9"/>`;
  // sarcomere zoom
  const sx = 214, sy = 152, cz = mode === 'necrosis' || mode === 'contracture' ? 0.55 * k : 0;
  b += `<rect x="${sx - 4}" y="${sy - 8}" width="110" height="52" rx="6" fill="#0b0f14" stroke="#2c3640"/>`;
  const zl = sx + 6 + 20 * cz, zr = sx + 96 - 20 * cz;
  b += `<line x1="${f1(zl)}" y1="${sy - 4}" x2="${f1(zl)}" y2="${sy + 40}" stroke="${C.ink}" stroke-width="2"/><line x1="${f1(zr)}" y1="${sy - 4}" x2="${f1(zr)}" y2="${sy + 40}" stroke="${C.ink}" stroke-width="2"/>`;
  for (const yy of [sy + 4, sy + 14, sy + 24, sy + 34]) { b += `<line x1="${f1(zl)}" y1="${yy}" x2="${f1(zl + 36)}" y2="${yy}" stroke="#7fc7ae" stroke-width="1.5"/><line x1="${f1(zr - 36)}" y1="${yy}" x2="${f1(zr)}" y2="${yy}" stroke="#7fc7ae" stroke-width="1.5"/><line x1="${sx + 28}" y1="${yy + 5}" x2="${sx + 74}" y2="${yy + 5}" stroke="#e85c40" stroke-width="3"/>`; }
  b += lab(sx + 50, sy + 54, 'Sarcomere: actin (green), myosin (red)', 'middle', C.mute).replace('font-size="10.5"', 'font-size="8.5"');
  b += ttl(mode === 'swell' ? 'Muscle fibres swelling' : mode === 'atrophy' ? 'Muscle fibres wasting' : mode === 'necrosis' ? 'Muscle fibres breaking down' : mode === 'inflame' ? 'Inflamed muscle and tendon tissue' : 'Muscle fibres');
  const cap = t < 0.05 ? 'Close-up of muscle: long fibres (cells) packed in bundles. Each fibre is full of sarcomeres, where actin and myosin slide past each other to contract.'
    : mode === 'tear' ? `${g >= 3 ? 'Grade 3: all fibres tear and the ends pull apart' : g === 2 ? 'Grade 2: about half the fibres tear' : 'Grade 1: a few fibres tear'}, usually where muscle meets tendon. Torn vessels bleed into the gap (bruising). ${tx.size ? 'Treatment lets scar tissue bridge the gap, then rehab rebuilds strength.' : ''}`
    : mode === 'swell' ? `Fluid leaks out of injured fibres and capillaries (blue drops). Inside a tight fascial compartment the pressure rises until blood cannot get in. ${tx.has('fasciotomy') ? 'Fasciotomy opens the fascia so the swelling can escape.' : ''}`
    : mode === 'atrophy' ? 'Disuse, nerve damage or critical illness: fibres shrink as muscle proteins are broken down faster than they are made.'
    : mode === 'necrosis' ? 'Fibres are damaged and die. Their contents (myoglobin, potassium, CK) leak into the blood (brown), which can injure the kidneys and the heart rhythm.'
    : mode === 'contracture' ? 'Sarcomeres lock in a contracted state, generating heat and breaking down muscle.'
    : 'White blood cells (white dots) move in and the tissue becomes red, swollen and painful.';
  return {svg:wrap(b, 'muscle fibres'), cap};
}

// ---------- tendon or ligament collagen ----------
export function collagen(t, o) {
  const g = o.grade || 3; const isLig = o.kind === 'ligament'; const tx = o.tx || new Set(); const fixed = tx.has('repair');
  const k = sm(0.05, 0.9, t); const N = 10; let b = `<rect width="${W}" height="${H}" fill="url(#gSoft)"/>`;
  const stretch = sm(0, 0.4, t); const amp = 5 * (1 - stretch);
  const breakFrac = g >= 3 ? 1 : g === 2 ? 0.5 : 0.12; const nBreak = fixed ? 0 : Math.round(N * breakFrac * sm(0.35, 0.9, t));
  b += `<rect x="0" y="36" width="34" height="138" fill="url(#gBone)"/><rect x="0" y="36" width="34" height="138" fill="url(#pTrab)" opacity="0.5"/><rect x="286" y="36" width="34" height="138" fill="${isLig ? 'url(#gBone)' : 'url(#pMus)'}"/>`;
  // fascicles: groups of wavy fibrils wrapped in a thin sheath
  for (let fsc = 0; fsc < 3; fsc++) { const y0 = 46 + fsc * 42; b += `<rect x="34" y="${y0 - 3}" width="252" height="38" rx="14" fill="#efe3c6" opacity="0.35" stroke="#c9b48c" stroke-opacity="0.6"/>`; }
  const NF = 24;
  for (let j = 0; j < NF; j++) {
    const i = Math.floor(j * N / NF); const fsc = Math.floor(j / 8); const y = 48 + fsc * 42 + (j % 8) * 4.4;
    const brk = i >= Math.floor((N - nBreak) / 2) && i < Math.floor((N - nBreak) / 2) + nBreak;
    const off = ((j * 37) % 11) - 5; const gap = brk ? 12 + 34 * k * (g >= 3 ? 1 : 0.5) : 0; const ph = fsc * 1.3 + (j % 8) * 0.22; const a2 = Math.max(amp, 1.2);
    let d = '', pen = false;
    for (let x = 34; x <= 286; x += 4) {
      const inGap = brk && Math.abs(x - 160 - off) < gap / 2;
      if (inGap) { pen = false; continue; }
      const near = brk ? Math.max(0, 1 - Math.abs(Math.abs(x - 160 - off) - gap / 2) / 22) : 0; // fraying, recoiled ends
      const yy = y + Math.sin(x / 7 + ph) * a2 + near * near * (((j * 13) % 9) - 4) * 2.2 * k;
      d += `${pen ? ' L' : ' M'}${x} ${f1(yy)}`; pen = true;
    }
    b += `<path d="${d}" stroke="#7d6c4e" stroke-width="3.6" fill="none" stroke-linecap="round" opacity="0.45"/><path d="${d}" stroke="${fixed && j % 5 === 0 ? '#2347b5' : 'url(#gColl)'}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#ffffff" stroke-width="0.6" fill="none" opacity="0.55" transform="translate(0 -0.8)"/>`;
    if (j % 2 === 0) b += `<ellipse cx="${60 + (j * 53) % 200}" cy="${f1(y + 2.2)}" rx="4" ry="1" fill="#6a4b6e" opacity="0.55"/>`; // tenocytes between fibrils
  }
  if (nBreak) b += `<ellipse cx="160" cy="${50 + N * 6}" rx="${f1(20 + 10 * k)}" ry="${f1(30 * k + 6)}" fill="${C.blood}" opacity="0.45"/>`;
  if (fixed && t > 0.3) for (let i = 0; i < 5; i++) b += `<path d="M150 ${60 + i * 22} q10 -8 20 0" stroke="#2347b5" stroke-width="2" fill="none"/>`;
  b += ttl(isLig ? 'Ligament fibres (bone to bone)' : 'Tendon fibres (muscle to bone)') + lab(17, 186, 'Bone', 'middle', C.mute) + lab(303, 186, isLig ? 'Bone' : 'Muscle', 'middle', C.mute);
  const cap = t < 0.05 ? `Close-up of ${isLig ? 'ligament' : 'tendon'}: parallel bundles of collagen fibres with a gentle wave (crimp) that straightens first when it is pulled.`
    : t < 0.4 ? 'The load straightens the crimp. Past this point fibres start to fail.'
    : fixed ? `Repair: sutures (blue) or a graft hold the ends together while new collagen grows across. Full strength takes many months.`
    : `${g >= 3 ? 'Complete rupture: every fibre fails and the ends recoil and curl' : g === 2 ? 'Partial tear: some fibres fail and the rest are stretched, so the joint feels loose but has an end point' : 'Sprain or strain: a few fibres fail, the structure stays intact and stable'}. Bleeding causes swelling and bruising.`;
  return {svg:wrap(b, 'collagen'), cap};
}

// ---------- synovial joint ----------
export function joint(t, o) {
  const mode = o.mode || 'effusion'; const tx = o.tx || new Set(); const k = sm(0.05, 0.9, t);
  const calm = tx.has('drain') || tx.has('abx') || tx.has('inject') || tx.has('reduce') || tx.has('rest') || tx.has('arthro') || tx.has('tkr') ? 0.3 : 1;
  const out = mode === 'dislocation' ? k * (tx.has('reduce') ? 0 : 1) : 0;
  const fl = (mode === 'effusion' || mode === 'blood' || mode === 'pus' || mode === 'crystal' ? k : mode === 'synovitis' ? 0.6 * k : mode === 'arthritis' ? 0.3 * k : 0) * calm;
  const fcol = mode === 'blood' ? 'url(#gBlood)' : mode === 'pus' ? 'url(#gPus)' : 'url(#gFluid)';
  const cth = mode === 'arthritis' ? 1 - 0.85 * k : 1;
  const syn = mode === 'synovitis' || mode === 'pus' ? k : mode === 'effusion' || mode === 'blood' || mode === 'crystal' ? 0.4 * k : 0;
  // sagittal section of a knee: thigh above, shin below, front of the knee on the right
  let b = `<rect width="${W}" height="${H}" fill="url(#gSoft)"/>`;
  // quadriceps and its tendon, hamstrings behind
  b += `<path d="M150 0 L232 0 Q236 30 ${f1(248 + 6 * fl)} 48 L${f1(240 + 6 * fl)} 58 Q212 40 196 0Z" fill="url(#gMuscle)"/>`;
  b += `<path d="M232 0 Q238 30 ${f1(254 + 8 * fl)} ${f1(52 - 14 * fl)} L${f1(262 + 8 * fl)} ${f1(56 - 14 * fl)} Q246 26 242 0Z" fill="url(#gTendon)"/>`;
  b += `<path d="M20 0 L84 0 Q92 40 86 76 L70 92 Q36 70 20 40Z" fill="url(#gMuscle)" opacity="0.9"/>`;
  // femur with condyle
  const femur = `<path d="M110 0 L190 0 L194 40 Q236 64 226 102 Q214 132 168 128 Q120 132 98 106 Q80 80 104 56 Z" fill="url(#gBone)" stroke="#bfae87" stroke-width="1.2"/>
    <path d="M118 6 L184 6 L186 40 Q224 66 214 100 Q204 120 168 118 Q126 122 108 100 Q94 80 112 60Z" fill="url(#pTrab)" opacity="0.55"/>
    <path d="M100 104 Q120 ${f1(130 + 2 * (1 - cth))} 168 ${f1(129)} Q214 132 227 100" fill="none" stroke="url(#gCart)" stroke-width="${f1(7 * cth + 1)}" stroke-linecap="round"/>`;
  // tibia with plateau and menisci
  b += `<path d="M96 200 L100 152 Q110 140 168 141 Q228 140 238 150 L232 200Z" fill="url(#gBone)" stroke="#bfae87" stroke-width="1.2"/>
    <path d="M106 200 L108 158 Q118 150 168 150 Q222 150 228 158 L224 200Z" fill="url(#pTrab)" opacity="0.55"/>
    <path d="M100 147 Q168 ${f1(136 + 4 * (1 - cth))} 236 147" fill="none" stroke="url(#gCart)" stroke-width="${f1(7 * cth + 1)}" stroke-linecap="round"/>
    <path d="M104 136 L132 142 L104 148Z M232 136 L206 142 L232 148Z" fill="#dfe8ea" stroke="#b9c9cc" opacity="${f1(1 - 0.5 * (mode === 'arthritis' ? k : 0))}"/>`;
  if (mode === 'arthritis') b += `<path d="M96 150 l-9 -6 l9 -3Z M238 150 l9 -6 l-9 -3Z M100 104 l-10 4 l8 5Z M226 102 l10 3 l-8 6Z" fill="url(#gBone)" opacity="${f1(k)}"/><path d="M104 152 Q168 146 232 152" stroke="#a8977a" stroke-width="${f1(5 * k)}" fill="none" opacity="0.8"/>`;
  // joint cavity, suprapatellar pouch and fluid
  const pouchTop = 34 - 22 * fl, pouchFront = 236 + 18 * fl;
  b += `<path d="M196 36 Q${f1(pouchFront - 6)} ${f1(pouchTop)} ${f1(pouchFront)} ${f1(62)} Q${f1(pouchFront + 6)} 100 238 118 Q246 136 238 150 Q168 ${f1(136 - 4 * fl)} 98 148 Q86 128 96 108 Q${f1(78 - 14 * fl)} 80 104 60 Z" fill="${fcol}" opacity="${f1(0.18 + 0.75 * fl)}"/>`;
  // synovium (inflamed lining with villi)
  b += `<path d="M196 36 Q${f1(pouchFront - 6)} ${f1(pouchTop)} ${f1(pouchFront)} 62 Q${f1(pouchFront + 6)} 100 238 118" fill="none" stroke="#d9786e" stroke-width="${f1(1.5 + 4 * syn)}" stroke-dasharray="${syn > 0.2 ? '3 2' : '0'}"/>`;
  b += `<path d="M104 60 Q${f1(78 - 14 * fl)} 80 96 108 Q86 128 98 148" fill="none" stroke="#d9786e" stroke-width="${f1(1.5 + 4 * syn)}" stroke-dasharray="${syn > 0.2 ? '3 2' : '0'}"/>`;
  // fibrous capsule
  b += `<path d="M190 20 Q${f1(pouchFront + 4)} ${f1(pouchTop - 10)} ${f1(pouchFront + 10)} 62 Q${f1(pouchFront + 14)} 104 246 122 M100 50 Q${f1(70 - 14 * fl)} 80 88 112 Q78 134 94 156" fill="none" stroke="url(#gCapsule)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${out > 0.4 ? '9 6' : '0'}"/>`;
  b += `<g transform="translate(${f1(-60 * out)} ${f1(-40 * out)}) rotate(${f1(-10 * out)} 160 60)">${femur}</g>`;
  // patella, fat pad and patellar tendon (patella floats up on the fluid)
  const pl = 12 * fl;
  b += `<path d="M212 140 Q234 120 ${f1(246 + 6 * fl)} ${f1(104 - pl)} L${f1(256 + 6 * fl)} ${f1(106 - pl)} Q246 128 228 160 L226 200 L214 200Z" fill="url(#gTendon)"/>`;
  b += `<path d="M206 128 Q222 116 ${f1(236 + 4 * fl)} ${f1(110 - pl)} Q226 136 214 142Z" fill="#e8c46a" opacity="0.85"/>`;
  b += `<ellipse cx="${f1(250 + 8 * fl)}" cy="${f1(80 - pl)}" rx="15" ry="26" transform="rotate(12 ${f1(250 + 8 * fl)} ${f1(80 - pl)})" fill="url(#gBone)" stroke="#bfae87"/><path d="M${f1(238 + 8 * fl)} ${f1(62 - pl)} Q${f1(232 + 8 * fl)} ${f1(80 - pl)} ${f1(238 + 8 * fl)} ${f1(100 - pl)}" stroke="url(#gCart)" stroke-width="4" fill="none"/>`;
  if (mode === 'crystal') for (let i = 0; i < 34 * k * calm; i++) { const x = 198 + 42 * rnd(i + 7), y = 40 + 92 * rnd(i + 51); b += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + 6)}" y2="${f1(y + 2)}" stroke="#ffffff" stroke-width="1.3" opacity="0.9"/>`; }
  if (mode === 'pus') for (let i = 0; i < 40 * k * calm; i++) { const u = rnd(i), v = rnd(i + 99); b += `<circle cx="${f1(200 + 40 * u + 8 * Math.sin(i))}" cy="${f1(40 + 90 * v)}" r="${f1(1.3 + (i % 3) * 0.5)}" fill="#f4f0d8" stroke="#6f7a2a" stroke-width="0.6" opacity="0.85"/>`; }
  if (mode === 'bursa') b += `<ellipse cx="270" cy="${f1(84)}" rx="${f1(6 + 12 * k * calm)}" ry="${f1(16 + 14 * k * calm)}" fill="url(#gBursa)"/>` + lab(300, 128, 'Bursa', 'end', '#a9cff2');
  b += `<rect width="${W}" height="${H}" fill="url(#gVig)"/>`;
  b += ttl({dislocation:'Joint dislocating', effusion:'Knee effusion (water on the knee)', blood:'Bleeding into the joint', pus:'Infected joint', crystal:'Crystals in the joint fluid', arthritis:'Osteoarthritis', bursa:'Bursitis', synovitis:'Inflamed joint lining'}[mode] || 'Joint close-up');
  b += lab(150, 30, 'Femur', 'middle', '#5a4a2a') + lab(168, 186, 'Tibia', 'middle', '#5a4a2a') + lab(312, 54, 'Patella', 'end') + lab(8, 192, 'Back of knee', 'start', C.mute) + lab(312, 192, 'Front', 'end', C.mute);
  if (fl > 0.2) b += lab(244, f1(pouchTop + 6), mode === 'blood' ? 'Blood' : mode === 'pus' ? 'Pus' : 'Fluid', 'middle', '#fff6c8');
  const cap = t < 0.05 ? 'Side cut-through of a knee: the femur and tibia are capped with smooth cartilage (blue-white) and cushioned by the menisci. A capsule lined with synovium seals the joint and extends up behind the kneecap as the suprapatellar pouch.'
    : ({dislocation:tx.has('reduce') ? 'Reduction guides the bone end back into place. The torn capsule and ligaments then heal around it.' : 'The bone end is forced out of the joint, tearing the capsule and stretching the vessels and nerves behind the knee.',
      effusion:'The irritated synovium pours out extra fluid. It collects in the pouch above the kneecap, the capsule balloons and the patella floats up off the femur ("ballotable patella"). The knee feels tight and will not fully bend.',
      blood:'Blood fills the joint within an hour or two of injury (a haemarthrosis), usually from an ACL tear, a fracture into the joint or a patellar dislocation, or in haemophilia.',
      pus:'Bacteria multiply in the joint fluid. The lining swells and white-cell enzymes start dissolving cartilage within hours: an emergency needing washout.',
      crystal:'Needle-shaped crystals shed into the fluid and trigger intense inflammation, as in gout (urate) and pseudogout (calcium pyrophosphate).',
      arthritis:'Cartilage thins and cracks, the menisci wear, the bone underneath thickens and bony spurs (osteophytes) grow at the edges, narrowing the joint space.',
      bursa:'The bursa in front of the kneecap is a small fluid sac. Kneeling or friction makes it fill and swell, outside the joint itself.',
      synovitis:'The joint lining thickens into red, frond-like folds that make fluid and, over time, erode cartilage and bone at the joint edges.'})[mode] || '';
  return {svg:wrap(b, 'joint'), cap};
}

// ---------- compartment cross-section ----------
export function compartment(t, o) {
  const tx = o.tx || new Set(); const fas = tx.has('fasciotomy'); const k = sm(0.05, 0.9, t) * (fas ? 0.25 : 1);
  const P = Math.round(8 + 50 * k);
  let b = `<ellipse cx="160" cy="108" rx="${f1(112 + 6 * k)}" ry="${f1(82 + 4 * k)}" fill="url(#gSkin)"/><ellipse cx="160" cy="108" rx="${f1(104 + 6 * k)}" ry="${f1(74 + 4 * k)}" fill="#f2dc9a"/><ellipse cx="160" cy="108" rx="${f1(98 + 6 * k)}" ry="${f1(69 + 4 * k)}" fill="none" stroke="#efe6d6" stroke-width="2.5"/>`;
  const ant = `<path d="M118 50 Q160 ${f1(30 - 14 * k)} 196 50 L180 100 L132 100 Z" fill="url(#pMus)" opacity="${f1(1 - 0.25 * k)}" stroke="#efe6d6" stroke-width="2"/>`;
  b += ant + `<path d="M196 50 Q${f1(250 + 12 * k)} 70 240 118 L196 104 Z" fill="url(#pMus)" stroke="#efe6d6" stroke-width="2"/><path d="M80 120 Q160 ${f1(200 + 8 * k)} 240 120 L200 130 Q160 150 120 130 Z" fill="url(#pMus)" stroke="#efe6d6" stroke-width="2"/><path d="M120 130 Q160 150 200 130 L196 104 L180 100 L132 100 Z" fill="url(#pMus)" stroke="#efe6d6" stroke-width="2" opacity="0.85"/>`;
  b += `<ellipse cx="146" cy="96" rx="20" ry="16" fill="url(#gBone)" stroke="#bfae87" stroke-width="2"/><ellipse cx="146" cy="96" rx="11" ry="8" fill="url(#gMarrow)" opacity="0.7"/><circle cx="214" cy="112" r="9" fill="url(#gBone)" stroke="#bfae87"/><line x1="160" y1="104" x2="206" y2="110" stroke="#cdbf9c" stroke-width="2"/>`;
  const vflat = 1 - 0.85 * sm(0.2, 0.6, t) * (fas ? 0.2 : 1), aflat = 1 - 0.7 * sm(0.6, 1, t) * (fas ? 0.2 : 1);
  b += `<ellipse cx="170" cy="78" rx="5" ry="${f1(5 * vflat)}" fill="${C.vein}"/><circle cx="158" cy="78" r="${f1(4 * aflat)}" fill="${C.art}"/><circle cx="182" cy="78" r="3" fill="${C.nerve}" opacity="${f1(1 - 0.6 * k)}"/>`;
  if (fas) b += `<path d="M228 60 L262 140 M60 104 L84 160" stroke="#5a0d14" stroke-width="7" stroke-linecap="round"/>`;
  b += ttl('Leg cross-section: compartments') + lab(312, 34, `Pressure ${P} mmHg`, 'end', P > 30 ? '#ff8a6a' : C.ink) + lab(160, 196, 'Front compartment at top, calf compartments at bottom', 'middle', C.mute);
  const cap = t < 0.05 ? 'Cross-section of the lower leg: muscle groups sit in tight compartments wrapped by fascia that cannot stretch. Normal pressure is under 10 mmHg.'
    : fas ? 'Fasciotomy: long cuts through skin and fascia let the swollen muscle bulge out, pressure falls, and blood flow returns.'
    : t < 0.55 ? 'Swelling or bleeding raises the pressure. Thin-walled veins collapse first, so blood can get in but not out, and the swelling worsens.'
    : 'Pressure now blocks the capillaries. Nerves (yellow) and muscle starve of oxygen: pain out of proportion and pain on passive stretch. Pulses are often still present.';
  return {svg:wrap(b, 'compartment'), cap};
}

// ---------- nerve ----------
export function nerve(t, o) {
  const k = sm(0.05, 0.9, t) * ((o.tx || new Set()).size ? 0.3 : 1); const squeeze = 1 - 0.7 * k;
  let b = '';
  for (let x = 10; x < 310; x += 34) { const mid = Math.abs(x + 15 - 160) < 40; const hh = mid ? 22 * squeeze : 22; b += `<rect x="${x}" y="${f1(70 - hh / 2)}" width="30" height="${f1(hh)}" rx="10" fill="url(#gMyelin)" stroke="#b8a980" stroke-width="0.8"/>`; }
  b += `<path d="M10 70 L310 70" stroke="${C.nerve}" stroke-width="${f1(3)}"/>`;
  b += `<path d="M120 ${f1(70 - 30 + 14 * k)} L200 ${f1(70 - 30 + 14 * k)} M120 ${f1(70 + 30 - 14 * k)} L200 ${f1(70 + 30 - 14 * k)}" stroke="#8fa3b5" stroke-width="6" opacity="${f1(k)}"/>`;
  const pulses = [40, 90, 230, 280].filter(x => k < 0.5 || x < 140);
  for (const x of pulses) b += `<circle cx="${x}" cy="70" r="5" fill="#ffe66a"/>`;
  b += `<g transform="translate(160 150)"><ellipse rx="${f1(42 * (1 + 0.4 * k))}" ry="${f1(30 * squeeze)}" fill="#c9b78a"/>`;
  for (const [x, y] of [[-20, -8], [0, -10], [20, -6], [-14, 10], [8, 10], [26, 8]]) b += `<ellipse cx="${f1(x * (1 + 0.3 * k))}" cy="${f1(y * squeeze)}" rx="${f1(8 * (1 + 0.3 * k))}" ry="${f1(7 * squeeze)}" fill="url(#gNerve)" stroke="#f3e7c4" stroke-width="1.2"/>`;
  b += `</g>` + ttl('Nerve close-up') + lab(240, 140, 'Cross-section: fascicles', 'start', C.mute) + lab(10, 104, 'Myelin speeds the signal (yellow pulses)', 'start', C.mute);
  const cap = t < 0.05 ? 'A nerve is a cable of axons wrapped in myelin and grouped in fascicles. Signals jump quickly from gap to gap along the myelin.'
    : k < 0.5 ? 'Pressure or stretch first squeezes the small blood vessels of the nerve: tingling and numbness that come and go.'
    : 'Ongoing compression flattens the fascicles and damages myelin, so signals slow or stop: constant numbness, then weakness and muscle wasting.';
  return {svg:wrap(b, 'nerve'), cap};
}

// ---------- spine segment (side view) ----------
export function spine(t, o) {
  const mode = o.mode || 'wedge'; const tx = o.tx || new Set(); const k = sm(0.05, 0.9, t) * (tx.has('kypho') || tx.has('rods') ? 0.4 : 1);
  let b = '';
  const body = (y, h, mid) => {
    if (!mid) return `<rect x="70" y="${y}" width="90" height="${h}" rx="8" fill="url(#gBone)" stroke="#bfae87"/><rect x="76" y="${y + 5}" width="78" height="${h - 10}" rx="6" fill="url(#pTrab)" opacity="0.5"/>`;
    if (mode === 'wedge') return `<path d="M70 ${y} L160 ${f1(y + 30 * k)} L160 ${y + h} L70 ${y + h} Z" fill="${C.bone}"/>`;
    if (mode === 'burst') return `<path d="M${f1(70 - 10 * k)} ${f1(y + 14 * k)} L${f1(160 + 6 * k)} ${f1(y + 16 * k)} L${f1(166 + 18 * k)} ${f1(y + h / 2)} L${f1(160 + 6 * k)} ${y + h} L${f1(70 - 10 * k)} ${y + h} Z" fill="${C.bone}" stroke="${C.bg}" stroke-width="2"/><path d="M160 ${y + 20} l${f1(22 * k)} 6 l-4 12 l${f1(-20 * k)} -4Z" fill="${C.bone}"/>`;
    return `<rect x="70" y="${y}" width="90" height="${h}" rx="8" fill="url(#gBone)" stroke="#bfae87"/><rect x="76" y="${y + 5}" width="78" height="${h - 10}" rx="6" fill="url(#pTrab)" opacity="0.5"/>`;
  };
  const slip = mode === 'listhesis' ? 22 * k : mode === 'facet' ? 30 * k : 0;
  b += `<g transform="translate(${f1(-slip)} 0)">${body(16, 44, false)}<path d="M160 26 L196 22 L230 40 L200 52 L160 50Z" fill="url(#gBone)" stroke="#bfae87"/></g>`;
  b += `<rect x="72" y="60" width="86" height="12" rx="4" fill="${C.cart}"/>`;
  b += body(72, 48, true) + `<path d="M160 82 L196 78 L${f1(230 + (mode === 'chance' ? 20 * k : 0))} ${f1(96 - (mode === 'chance' ? 16 * k : 0))} L200 108 L160 106Z" fill="${C.cortex}"/>`;
  const disc = mode === 'disc' ? k : 0;
  b += `<path d="M72 120 L158 120 Q${f1(170 + 34 * disc)} 126 158 132 L72 132 Z" fill="${C.cart}"/><ellipse cx="${f1(126 + 30 * disc)}" cy="126" rx="${f1(14 + 8 * disc)}" ry="4" fill="#e6c9a8"/>`;
  b += body(132, 44, false) + `<path d="M160 142 L196 138 L230 156 L200 168 L160 166Z" fill="${C.cortex}"/>`;
  const sten = mode === 'stenosis' ? 7 * k : 0, retro = mode === 'burst' ? 14 * k : 0;
  b += `<path d="M${f1(172 + sten + retro * 0.3)} 0 L${f1(172 + sten + retro)} 98 L${f1(172 + sten)} 200 L${f1(190 - sten)} 200 L${f1(190 - sten)} 0 Z" fill="${C.nerve}" opacity="0.9"/>`;
  if (mode === 'disc') b += `<path d="M190 126 Q212 ${f1(132 + 10 * k)} 236 ${f1(150 + 6 * k)}" stroke="${C.nerve}" stroke-width="4" fill="none"/>`;
  if (tx.has('rods')) b += `<rect x="208" y="30" width="6" height="140" rx="3" fill="#c9ced6"/>` + [36, 92, 152].map(y => `<rect x="160" y="${y}" width="54" height="4" fill="#aeb4bd"/>`).join('');
  if (tx.has('kypho') && mode === 'wedge') b += `<ellipse cx="115" cy="98" rx="30" ry="14" fill="#f4f4f0"/>`;
  b += ttl({wedge:'Vertebral compression', burst:'Burst fracture', chance:'Flexion-distraction (Chance)', disc:'Disc herniation', listhesis:'Spondylolisthesis', facet:'Facet dislocation', stenosis:'Spinal stenosis'}[mode] || 'Spine close-up');
  b += lab(116, 196, 'Front (vertebral bodies)', 'middle', C.mute) + lab(250, 16, 'Spinal canal', 'start', C.nerve);
  const cap = t < 0.05 ? 'Side view of three vertebrae: bodies in front carry load, discs cushion them, and the spinal cord or nerve roots (yellow) run in the canal behind.'
    : ({wedge:'Bending forward crushes the front of the vertebral body into a wedge. The back wall stays intact, so the cord is usually safe.',
      burst:'Axial load explodes the whole body. Fragments of the back wall are pushed into the canal and can compress the cord.',
      chance:'Flexion over a seatbelt pulls the back of the spine apart. These are unstable and often hide bowel injuries.',
      disc:'The soft centre of the disc squeezes through a tear in its outer ring and presses on a nerve root, causing leg or arm pain.',
      listhesis:'One vertebra slips forward on the one below, narrowing the canal and stretching nerve roots.',
      facet:'The joints at the back lock out of place and the upper vertebra jumps forward, often injuring the cord.',
      stenosis:'Thickened ligaments, bulging discs and arthritic joints narrow the canal, squeezing the nerves when standing and walking.'})[mode] || '';
  return {svg:wrap(b, 'spine'), cap};
}

// ---------- growth plate ----------
export function physis(t, o) {
  const mode = o.mode || 'salter'; const k = sm(0.05, 0.9, t);
  let b = `<path d="M60 200 L60 96 Q160 84 260 96 L260 200 Z" fill="${C.bone}"/><rect x="60" y="80" width="200" height="16" fill="#6fb6c9" opacity="0.85"/>`;
  const sl = mode === 'scfe' ? 34 * k : mode === 'salter' ? 18 * k : 0; const up = mode === 'apophysis' ? 26 * k : 0;
  b += `<g transform="translate(${f1(sl)} ${f1(-up)})"><path d="M60 80 L60 40 Q160 0 260 40 L260 80 Z" fill="${C.bone}"/><path d="M64 40 Q160 4 256 40" stroke="${C.cart}" stroke-width="8" fill="none"/></g>`;
  if (mode === 'apophysis') b += `<path d="M160 ${f1(24 - up)} L160 0" stroke="${C.tendon}" stroke-width="10"/>`;
  b += ttl(mode === 'scfe' ? 'Slipped growth plate (SCFE)' : mode === 'apophysis' ? 'Traction on a growth centre' : 'Growth plate injury') + lab(300, 92, 'Growth plate', 'end', '#6fb6c9');
  const cap = t < 0.05 ? 'In children the growth plate (blue) is a layer of cartilage between the end of the bone and the shaft. It is weaker than the bone or ligaments around it.'
    : mode === 'scfe' ? 'The femoral head (top) slides off the neck through the weak growth plate, usually in a growth spurt. Pinning in place stops it slipping further.'
    : mode === 'apophysis' ? 'Repeated pulling by a strong tendon irritates its growth centre, causing pain and a bump (Osgood-Schlatter, Sever).'
    : 'The fracture runs through the growth plate (Salter-Harris). Injuries that cross the plate can stop growth or cause angulation.';
  return {svg:wrap(b, 'physis'), cap};
}

export const KINDS = {fracture, bone, muscle, collagen, joint, compartment, nerve, spine, physis};
export const MODE_N = {dislocation:'Dislocation', effusion:'Joint fluid', blood:'Bleeding in joint', pus:'Infected joint', crystal:'Crystals', arthritis:'Cartilage wear', bursa:'Bursa', synovitis:'Joint lining', fracture:'Inside the bone', osteoporosis:'Bone density', bruise:'Bone bruise', infarct:'Dead bone', tumor:'Bone tumour', infection:'Bone infection', tear:'Muscle fibres tearing', swell:'Muscle swelling', atrophy:'Muscle wasting', necrosis:'Muscle breakdown', inflame:'Inflamed tissue', wedge:'Vertebra', burst:'Burst vertebra', chance:'Spine pulled apart', disc:'Disc and nerve root', listhesis:'Slipped vertebra', facet:'Facet dislocation', stenosis:'Narrow canal', scfe:'Growth plate slip', salter:'Growth plate', apophysis:'Growth centre'};
export const NAMES = {fracture:'Fracture type', bone:'Inside the bone', muscle:'Muscle fibres', collagen:'Tendon or ligament fibres', joint:'Joint close-up', compartment:'Compartment pressure', nerve:'Nerve', spine:'Spine close-up', physis:'Growth plate'};

// Pick the close-ups that explain a scenario
export const tabName = x => x.k === 'fracture' ? 'Fracture type' : x.k === 'collagen' ? (x.o.kind === 'ligament' ? 'Ligament fibres' : 'Tendon fibres') : (MODE_N[x.o.mode] || NAMES[x.k]);
export function insetsFor(s) {
  const out = []; const add = (k, o = {}) => { if (!out.some(x => x.k === k && x.o.mode === o.mode)) out.push({k, o}); };
  const fx = s.fx || []; const id = s.id || ''; const txt = (s.t + ' ' + (s.syn || '')).toLowerCase();
  if (/salter|scfe|osgood|sever|apophys/.test(id + txt)) add('physis', {mode:/scfe|slipped/.test(id + txt) ? 'scfe' : /osgood|sever|apophys/.test(id + txt) ? 'apophysis' : 'salter'});
  for (const e of fx) {
    if (e.fr) { const ang = e.ang ? e.ang[0] : 0; add('fracture', {pattern:e.p || 'transverse', d:e.d || {}, ang, angSign:e.ang && /post|down|med/.test(e.ang[1]) ? 1 : -1}); add('bone', {mode:'fracture'}); }
    else if (e.dis) { if (/vertebra|atlas|axis/.test(e.dis)) add('spine', {mode:/spondylolisthesis/.test(id) ? 'listhesis' : 'facet'}); else if (s.k === 'dislocation' || s.k2?.includes('dislocation')) add('joint', {mode:'dislocation'}); }
    else if (e.wedge) add('spine', {mode:e.burst ? 'burst' : e.chance ? 'chance' : 'wedge'});
    else if (e.lig) { const g = Math.max(...Object.values(e.lig)); add('collagen', {kind:'ligament', grade:g}); }
    else if (e.tear) { const isT = /tendon|tendo/.test(e.tear) || s.k === 'tendon'; if (isT) add('collagen', {kind:'tendon', grade:e.partial ? 2 : 3}); else add('muscle', {mode:'tear', grade:e.partial ? 2 : 3}); }
    else if (e.swell) add(s.k === 'compartment' || /compartment|crush/.test(id) ? 'compartment' : 'muscle', {mode:e.a < 0 ? 'atrophy' : /rhabdo|crush|necro/.test(id + txt) ? 'necrosis' : 'swell'});
    else if (e.col) add(/tendin|tendon|epicondyl|fasci|bursitis|tenosyn/.test(txt) ? 'collagen' : 'muscle', /tendin|tendon|epicondyl|fasci|tenosyn/.test(txt) ? {kind:'tendon', grade:1} : {mode:/hyperthermia|nms|rhabdo/.test(id) ? 'necrosis' : 'inflame'});
    else if (e.nv) add('nerve');
    else if (e.mark) {
      const m = e.k;
      if (m === 'effusion') add('joint', {mode:/rheumat|ra-|synov/.test(id + txt) ? 'synovitis' : /haemo|hemo/.test(txt) ? 'blood' : 'effusion'});
      else if (m === 'crystal') add('joint', {mode:'crystal'});
      else if (m === 'pus') add(/septic|joint|arthritis/.test(txt) ? 'joint' : 'bone', /septic|joint|arthritis/.test(txt) ? {mode:'pus'} : {mode:'infection'});
      else if (m === 'bursa') add('joint', {mode:'bursa'});
      else if (m === 'heat') add(s.k === 'joint' ? 'joint' : 'collagen', s.k === 'joint' ? {mode:/oa|osteoarth|wear/.test(id + txt) ? 'arthritis' : 'synovitis'} : {kind:'tendon', grade:1});
      else if (m === 'ischemia') add('bone', {mode:'infarct'});
      else if (m === 'tumor') add('bone', {mode:'tumor'});
      else if (m === 'blood') { if (s.k === 'joint') add('joint', {mode:'blood'}); else if (fx.some(q => q.fr || q.wedge)) add('bone', {mode:'fracture'}); else if (s.k !== 'muscle' && s.k !== 'tendon') add('bone', {mode:'bruise'}); }
      else if (m === 'edema') add(/disc|radicul|sciatica|herniat/.test(id + txt) ? 'spine' : 'bone', /disc|radicul|sciatica|herniat/.test(id + txt) ? {mode:'disc'} : {mode:'bruise'});
      else if (m === 'cyst') add(/disc|radicul|herniat/.test(id + txt) ? 'spine' : /stenosis/.test(id + txt) ? 'spine' : 'joint', /disc|radicul|herniat/.test(id + txt) ? {mode:'disc'} : /stenosis/.test(id + txt) ? {mode:'stenosis'} : {mode:'effusion'});
    }
  }
  if (/osteopor|fragility|insufficiency/.test(id + txt)) add('bone', {mode:'osteoporosis'});
  if (/osteomyelitis|discitis|abscess/.test(id + txt)) add('bone', {mode:'infection'});
  if (/oa$|osteoarthritis/.test(id + txt)) add('joint', {mode:'arthritis'});
  if (!out.length) add(/spine/.test(s.r) ? 'spine' : 'muscle', /spine/.test(s.r) ? {mode:'disc'} : {mode:'inflame'});
  return out;
}
