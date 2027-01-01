// "Visual within a visual": close-up diagrams that play along with the 3D injury timeline.
// Each inset returns {svg, cap} for a time t (0 uninjured .. 1 full injury) and the active treatments.
import {EXTRA, EXTRA_NAMES, applyClose, extraKey, setup} from './closeups.js?v=1223';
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
<linearGradient id="gYMar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c4a2c"/><stop offset="0.5" stop-color="#d29454"/><stop offset="1" stop-color="#8e3f26"/></linearGradient>
<pattern id="pFat" width="9" height="7" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="2" fill="#f6dc8e" opacity="0.7"/><circle cx="7" cy="5.5" r="1.5" fill="#f6dc8e" opacity="0.6"/><circle cx="6" cy="1" r="0.6" fill="#a8322a"/></pattern>
<linearGradient id="gShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.18"/><stop offset="0.45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a2810" stop-opacity="0.35"/></linearGradient>
<clipPath id="cpCan"><path d="M30 62 C20 64 15 74 16 84 C14 92 14 108 16 116 C14 126 20 136 30 138 C46 142 62 136 74 126 C84 117 92 110 104 108 L104 92 C92 90 84 83 74 74 C62 64 46 58 30 62Z M302 74 C293 64 276 64 264 71 C250 80 238 88 222 92 L222 108 C238 112 250 120 264 129 C276 136 293 136 302 126 C308 116 308 84 302 74Z"/></clipPath>
<filter id="fDrop" x="-10%" y="-20%" width="120%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.4" flood-color="#000" flood-opacity="0.55"/></filter>
<filter id="fBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
<pattern id="pVert" width="6" height="10" patternUnits="userSpaceOnUse"><path d="M1 0 Q2.5 5 1 10 M4 0 Q2.6 5 4 10" stroke="#c49a6c" stroke-width="0.8" fill="none" opacity="0.7"/><path d="M0 5 H6" stroke="#c49a6c" stroke-width="0.4" opacity="0.5"/></pattern>
<linearGradient id="gShadeH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2810" stop-opacity="0.25"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.08"/><stop offset="1" stop-color="#3a2810" stop-opacity="0.2"/></linearGradient>
<linearGradient id="gDisc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7d9dd"/><stop offset="0.5" stop-color="#eaf2f3"/><stop offset="1" stop-color="#b9ced3"/></linearGradient>
<radialGradient id="gNuc" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9ec4d2"/></radialGradient>
<linearGradient id="gCsf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2e4152"/><stop offset="0.5" stop-color="#3f5a70"/><stop offset="1" stop-color="#2e4152"/></linearGradient>
<linearGradient id="gPhys" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd6e6"/><stop offset="1" stop-color="#5aa6bf"/></linearGradient>
<pattern id="pCol" width="5" height="12" patternUnits="userSpaceOnUse"><ellipse cx="2.5" cy="2" rx="1.6" ry="1" fill="#e8f6fa"/><ellipse cx="2.5" cy="5.5" rx="1.8" ry="1.3" fill="#e8f6fa"/><ellipse cx="2.5" cy="9.5" rx="2" ry="1.8" fill="#e8f6fa"/></pattern>
<clipPath id="cpMeta"><path d="M68 108 Q100 112 130 107 T190 107 T252 108 C248 140 214 150 204 170 L200 200 L120 200 L116 170 C106 150 72 140 68 108Z"/></clipPath>
<linearGradient id="gRedMar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c2f2c"/><stop offset="1" stop-color="#6e1c1e"/></linearGradient>
<pattern id="pFat2" width="22" height="18" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="4" fill="#f3d98c" opacity="0.55"/><circle cx="15" cy="12" r="3" fill="#f3d98c" opacity="0.5"/><circle cx="11" cy="3" r="1" fill="#e46b5d"/><circle cx="3" cy="14" r="1" fill="#e46b5d"/><circle cx="19" cy="4" r="0.9" fill="#e46b5d"/></pattern>
<linearGradient id="gPeri" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3a08a"/><stop offset="1" stop-color="#c27461"/></linearGradient>
<clipPath id="cpCortex"><rect x="0" y="30" width="320" height="70"/></clipPath><clipPath id="cpCortexT"><rect x="0" y="30" width="320" height="44"/></clipPath>
<radialGradient id="gTum" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#c3a6e8"/><stop offset="1" stop-color="#6d4fa6"/></radialGradient>
<pattern id="pCallus" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#bcd3e0"/><path d="M0 5 Q5 0 10 5 M5 10 Q8 6 10 10" stroke="#e8dcc0" stroke-width="1.6" fill="none"/></pattern>
<pattern id="pStri" width="3" height="10" patternUnits="userSpaceOnUse"><rect width="1.3" height="10" fill="#4a0f0c" opacity="0.55"/><rect x="1.8" width="0.6" height="10" fill="#ffd8cc" opacity="0.5"/></pattern>
<linearGradient id="gFibreI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0907e"/><stop offset="0.35" stop-color="#d65a4c"/><stop offset="1" stop-color="#9a3028"/></linearGradient>
<linearGradient id="gEpi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7ecd3"/><stop offset="0.5" stop-color="#eadbb7"/><stop offset="1" stop-color="#c8b088"/></linearGradient>
<linearGradient id="gFasc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset="0.5" stop-color="#f2cf62"/><stop offset="1" stop-color="#c79a2c"/></linearGradient>
<pattern id="pAxon" width="12" height="2.4" patternUnits="userSpaceOnUse"><path d="M0 1.2 H12" stroke="#fff8d8" stroke-width="0.6"/></pattern>
<filter id="fSoft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.2"/></filter>
</defs>`;
let uid = 0;

// ---------- long bone and fracture patterns ----------
const SIL = 'M30 58 C16 60 10 72 12 84 C10 92 10 108 12 116 C10 128 16 140 30 142 C48 146 66 140 78 128 C90 118 100 116 116 115 L214 115 C232 116 246 122 262 132 C276 140 296 140 306 128 C312 118 312 82 306 72 C296 60 276 60 262 68 C246 78 232 85 214 85 L116 85 C100 84 90 82 78 72 C66 60 48 54 30 58Z';
const CANP = 'M30 62 C20 64 15 74 16 84 C14 92 14 108 16 116 C14 126 20 136 30 138 C46 142 62 136 74 126 C84 117 92 110 104 108 L104 92 C92 90 84 83 74 74 C62 64 46 58 30 62Z';
const CAND = 'M302 74 C293 64 276 64 264 71 C250 80 238 88 222 92 L222 108 C238 112 250 120 264 129 C276 136 293 136 302 126 C308 116 308 84 302 74Z';
function trabLines() {
  let d = '';
  for (let i = 0; i <= 20; i++) { const y0 = 62 + i * 3.8 + (rnd(i) - 0.5) * 3; const y1 = y0 < 100 ? 92 + rnd(i + 5) * 3 : 105 + rnd(i + 5) * 3; const c = 50 + rnd(i + 9) * 25;
    d += `M14 ${f1(y0)} Q${f1(c)} ${f1(y0 + (y1 - y0) * (0.1 + 0.2 * rnd(i + 3)))} ${f1(100 + rnd(i + 11) * 10)} ${f1(y1)} `;
    const z0 = 66 + i * 3.4 + (rnd(i + 40) - 0.5) * 3, z1 = z0 < 100 ? 92 + rnd(i + 45) * 3 : 105 + rnd(i + 45) * 3;
    d += `M308 ${f1(z0)} Q${f1(270 - rnd(i + 49) * 20)} ${f1(z0 + (z1 - z0) * (0.1 + 0.2 * rnd(i + 43)))} ${f1(226 - rnd(i + 51) * 8)} ${f1(z1)} `; }
  for (let j = 0; j < 9; j++) { const x = 22 + j * 8 + rnd(j + 70) * 4; d += `M${f1(x)} 50 Q${f1(x + 10 + rnd(j + 80) * 8)} 100 ${f1(x)} 150 `; const x2 = 300 - j * 8 - rnd(j + 90) * 4; d += `M${f1(x2)} 56 Q${f1(x2 - 10 - rnd(j + 99) * 8)} 100 ${f1(x2)} 144 `; }
  return d;
}
const TRAB = trabLines();
function boneShape() {
  // longitudinal cut through a long bone (tibia-like): knee end left, ankle end right
  return `<g>
    <path d="${SIL}" fill="url(#gCort)"/>
    <path d="M100 87.5 L230 87.5 M100 90 L230 90 M100 110 L230 110 M100 112.5 L230 112.5" stroke="#d2bf96" stroke-width="0.6" opacity="0.8"/>
    <path d="${CANP}" fill="#ead7b0"/><path d="${CAND}" fill="#ead7b0"/>
    <g clip-path="url(#cpCan)"><path d="${TRAB}" stroke="#c29468" stroke-width="0.9" fill="none" opacity="0.7"/><rect width="320" height="200" fill="url(#pTrab)" opacity="0.55"/></g>
    <path d="M38 64 Q32 100 38 136 M284 66 Q290 100 284 134" stroke="#d8c39a" stroke-width="1.6" fill="none" opacity="0.9"/>
    <path d="M96 95 C106 92.5 112 92 120 92 L210 92 C222 92 230 93.5 236 96 L236 104 C230 106.5 222 108 210 108 L120 108 C112 108 106 107.5 96 105Z" fill="url(#gYMar)"/>
    <rect x="104" y="92" width="128" height="16" fill="url(#pFat)" opacity="0.4"/>
    <path d="M150 115 L156 108 L196 104" stroke="#c4313c" stroke-width="1.1" fill="none" opacity="0.85"/>
    <path d="${SIL}" fill="url(#gShade)"/>
    <path d="M30 58 C16 60 10 72 12 84 C10 92 10 108 12 116 C10 128 16 140 30 142 M262 68 C276 60 296 60 306 72 C312 82 312 118 306 128 C296 140 276 140 262 132" stroke="url(#gCart)" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path d="M78 72 C90 82 100 84 116 85 L214 85 C232 85 246 78 262 68 M78 128 C90 118 100 116 116 115 L214 115 C232 116 246 122 262 132" stroke="#d98a78" stroke-width="1.1" fill="none" opacity="0.8"/>
  </g>`;
}
// make the clip edges of a fracture rough, identically on both sides of each break
function jag(poly) {
  const pts = []; const n = poly.length / 2;
  for (let i = 0; i < n; i++) {
    const ax = poly[2 * i], ay = poly[2 * i + 1], bx = poly[(2 * i + 2) % poly.length], by = poly[(2 * i + 3) % poly.length];
    pts.push(ax, ay);
    const frame = (ax === bx && (ax === 0 || ax === 320)) || (ay === by && (ay === 0 || ay === 200));
    const L = Math.hypot(bx - ax, by - ay); if (frame || L < 6) continue;
    const fwd = ax < bx || (ax === bx && ay < by); const [px, py, qx, qy] = fwd ? [ax, ay, bx, by] : [bx, by, ax, ay];
    const m = Math.floor(L / 3.5), nx = -(qy - py) / L, ny = (qx - px) / L; const seg = [];
    for (let j = 1; j < m; j++) { const u = j / m; const e = (rnd(px * 7.1 + py * 3.3 + qx * 1.7 + qy * 0.9 + j * 13.7) - 0.5) * 3.6; seg.push(f1(px + (qx - px) * u + nx * e), f1(py + (qy - py) * u + ny * e)); }
    if (!fwd) { const r = []; for (let j = seg.length - 2; j >= 0; j -= 2) r.push(seg[j], seg[j + 1]); pts.push(...r); } else pts.push(...seg);
  }
  return pts;
}
const blob = (cx, cy, rx, ry, seed) => { let d = ''; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, r = 0.75 + 0.35 * rnd(seed + (i % 16)); d += `${i ? 'L' : 'M'}${f1(cx + Math.cos(a) * rx * r)} ${f1(cy + Math.sin(a) * ry * r)}`; } return d + 'Z'; };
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
  stress:{n:'Stress fracture', why:'Repeated loading (marching, running) makes tiny cracks faster than the bone can repair them, until a hairline crack forms. It often shows on X-ray only once healing callus appears, 2 to 3 weeks later.', clips:[[0,0,160,0,160,200,0,200],[160,0,320,0,320,200,160,200]], line:'M160 116 L160 92'},
  split2:{n:'Intra-articular fracture', why:'The break runs into the joint surface, so the cartilage is stepped. This raises the risk of later arthritis.', clips:[[0,0,320,0,320,100,236,100,236,200,0,200]], frags:[[236,0,320,0,320,100,236,100]], line:''},
};

// ---------- bone-specific shapes for the fracture close-up ----------
// Long bones are drawn from a width profile along their length; u = 0 proximal end, 1 distal end. The break always sits at x = 160.
// s: shaft half-width, P/D: proximal/distal end half-width, a/b: length of each flared end (fraction), pe/de: end shape, L: length in px
const LB = {
  femur:{n:'Femur (thigh bone)', L:560, s:17, P:30, a:0.14, pe:'round', D:46, b:0.16, de:'condyles', ends:['Hip end', 'Knee end'], next:[null, 'Tibia'], bow:-6},
  tibia:{n:'Tibia (shin bone)', L:520, s:17, P:44, a:0.16, pe:'flat', D:27, b:0.12, de:'malleolus', ends:['Knee end', 'Ankle end'], next:['Femur', 'Talus']},
  fibula:{n:'Fibula', L:500, s:8, P:13, a:0.06, pe:'round', D:15, b:0.12, de:'point', ends:['Knee end', 'Ankle end'], next:[null, 'Talus']},
  humerus:{n:'Humerus (upper arm bone)', L:470, s:14, P:32, a:0.12, pe:'round', D:36, b:0.12, de:'condyles', ends:['Shoulder end', 'Elbow end'], next:['Shoulder socket', 'Forearm bones']},
  radius:{n:'Radius', L:360, s:10, P:12, a:0.08, pe:'flat', D:27, b:0.16, de:'flat', ends:['Elbow end', 'Wrist end'], next:['Humerus', 'Wrist bones']},
  ulna:{n:'Ulna', L:380, s:10, P:20, a:0.12, pe:'round', D:11, b:0.06, de:'round', ends:['Elbow end', 'Wrist end'], next:['Humerus', 'Wrist bones']},
  clavicle:{n:'Clavicle (collarbone)', L:300, s:11, P:16, a:0.15, pe:'round', D:18, b:0.18, de:'flat', ends:['Breastbone end', 'Shoulder end'], next:['Sternum', 'Acromion'], bow:10},
  metacarpal:{n:'Metacarpal', L:230, s:8, P:14, a:0.16, pe:'flat', D:14, b:0.16, de:'round', ends:['Wrist end', 'Knuckle end'], next:['Wrist bones', 'Finger bone']},
  metatarsal:{n:'Metatarsal', L:250, s:7, P:14, a:0.14, pe:'flat', D:12, b:0.14, de:'round', ends:['Midfoot end', 'Toe end'], next:['Midfoot bones', 'Toe bone']},
  rib:{n:'Rib', L:520, s:9, P:9, a:0, pe:'round', D:9, b:0, de:'round', ends:['Spine end', 'Breastbone end'], flat:true, bow:-14},
};
function lbKey(bone) {
  const b = String(bone || '').toLowerCase();
  if (/metacarpal/.test(b)) return 'metacarpal'; if (/metatarsal/.test(b)) return 'metatarsal'; if (/rib$/.test(b)) return 'rib';
  for (const k of Object.keys(LB)) if (b.includes(k)) return k; return null;
}
function longBone(spec, f) {
  const Z = Math.max(1, 19 / spec.s); const L = spec.L * Z; const sc = v => v * Z;
  const X = u => 160 + (u - f) * L; const U = x => f + (x - 160) / L;
  const u0 = Math.max(0, U(-12)), u1 = Math.min(1, U(332));
  const ease = (e, x) => { const k = Math.min(1, Math.max(0, 1 - x / Math.max(e, 1e-3))); return k * k * (3 - 2 * k); };
  const hw = u => sc(spec.s + (spec.P - spec.s) * (spec.a ? ease(spec.a, u) : 0) + (spec.D - spec.s) * (spec.b ? ease(spec.b, 1 - u) : 0));
  const cy = u => 100 + (spec.bow || 0) * Math.sin(Math.PI * u) - (spec.bow || 0) * Math.sin(Math.PI * f);
  const cort = u => { const ends = Math.max(spec.a ? ease(spec.a * 1.3, u) : 0, spec.b ? ease(spec.b * 1.3, 1 - u) : 0); return spec.flat ? sc(1.6) : sc(spec.s * 0.32) * (1 - ends) + sc(1.4) * ends; };
  const N = 70, top = [], bot = [], itop = [], ibot = [];
  for (let i = 0; i <= N; i++) { const u = u0 + (u1 - u0) * i / N, x = X(u), w = hw(u), c = cy(u), k = cort(u);
    top.push([x, c - w]); bot.push([x, c + w]); itop.push([x, c - w + k]); ibot.push([x, c + w - k]); }
  const P = p => `${f1(p[0])} ${f1(p[1])}`;
  // end caps: shape of the joint end
  const cap = (end, at, sgn, inner) => { // at: [topPt, botPt]; sgn +1 for distal (bulge right), -1 proximal
    const [t, b] = at; const A = t[1], B = b[1], s2 = B >= A ? 1 : -1; const w = Math.abs(B - A) / 2, m = (A + B) / 2, x = t[0]; const d = inner ? 0.75 : 1;
    if (end === 'round') return `C${f1(x + sgn * w * 0.75 * d)} ${f1(A)} ${f1(x + sgn * w * 1.05 * d)} ${f1(m - s2 * w * 0.5)} ${f1(x + sgn * w * 1.05 * d)} ${f1(m)} C${f1(x + sgn * w * 1.05 * d)} ${f1(m + s2 * w * 0.5)} ${f1(x + sgn * w * 0.75 * d)} ${f1(B)} ${P(b)}`;
    if (end === 'condyles') return `C${f1(x + sgn * w * 0.5 * d)} ${f1(A)} ${f1(x + sgn * w * 0.55 * d)} ${f1(m - s2 * w * 0.2)} ${f1(x + sgn * w * 0.32 * d)} ${f1(m)} C${f1(x + sgn * w * 0.55 * d)} ${f1(m + s2 * w * 0.2)} ${f1(x + sgn * w * 0.5 * d)} ${f1(B)} ${P(b)}`;
    if (end === 'point') return `C${f1(x + sgn * w * 0.6 * d)} ${f1(A + s2 * w * 0.2)} ${f1(x + sgn * w * 1.4 * d)} ${f1(m + s2 * w * 0.3)} ${f1(x + sgn * w * 1.5 * d)} ${f1(m + s2 * w * 0.6)} C${f1(x + sgn * w * 1.0 * d)} ${f1(B)} ${f1(x + sgn * w * 0.3)} ${f1(B)} ${P(b)}`;
    if (end === 'malleolus') return `C${f1(x + sgn * w * 0.2 * d)} ${f1(A)} ${f1(x + sgn * w * 0.25 * d)} ${f1(m)} ${f1(x + sgn * w * 0.2 * d)} ${f1(m + s2 * w * 0.4)} C${f1(x + sgn * w * 0.5 * d)} ${f1(m + s2 * w * 0.6)} ${f1(x + sgn * w * 0.7 * d)} ${f1(B + s2 * w * 0.05)} ${P(b)}`;
    if (end === 'hook') return `C${f1(x + sgn * w * 0.9 * d)} ${f1(A - s2 * w * 0.15)} ${f1(x + sgn * w * 1.1 * d)} ${f1(A + s2 * w * 0.6)} ${f1(x + sgn * w * 0.5 * d)} ${f1(m + s2 * w * 0.1)} C${f1(x + sgn * w * 0.5 * d)} ${f1(m + s2 * w * 0.5)} ${f1(x + sgn * w * 0.4 * d)} ${f1(B)} ${P(b)}`;
    return `C${f1(x + sgn * w * 0.22 * d)} ${f1(A)} ${f1(x + sgn * w * 0.25 * d)} ${f1(m - s2 * w * 0.5)} ${f1(x + sgn * w * 0.25 * d)} ${f1(m)} C${f1(x + sgn * w * 0.25 * d)} ${f1(m + s2 * w * 0.5)} ${f1(x + sgn * w * 0.22 * d)} ${f1(B)} ${P(b)}`; };
  const shape = (T, B, inner) => { let d = `M${P(T[0])}`; for (const p of T.slice(1)) d += ` L${P(p)}`;
    const Bt = B.slice().reverse();
    d += u1 >= 1 ? ' ' + cap(spec.de, [T[T.length - 1], B[B.length - 1]], 1, inner) : ` L${P(Bt[0])}`; for (const p of Bt.slice(1)) d += ` L${P(p)}`;
    d += u0 <= 0 ? ' ' + cap(spec.pe, [B[0], T[0]], -1, inner) : ''; return d + 'Z'; };
  const outer = shape(top, bot, false), inner = shape(itop, ibot, true);
  // marrow cavity (shaft only)
  const ma = Math.max(u0, (spec.a || 0.05) * 1.25), mb = Math.min(u1, 1 - (spec.b || 0.05) * 1.25); let marrow = '';
  if (mb > ma && !spec.flat) { const mt = [], mbt = []; for (let i = 0; i <= 30; i++) { const u = ma + (mb - ma) * i / 30, w = hw(u) - cort(u) - sc(1), c = cy(u); const taper = Math.min(1, Math.min(u - ma, mb - u) / 0.04 + 0.25); mt.push([X(u), c - w * Math.min(1, taper)]); mbt.push([X(u), c + w * Math.min(1, taper)]); }
    marrow = `M${P(mt[0])}` + mt.slice(1).map(p => ` L${P(p)}`).join('') + mbt.reverse().map(p => ` L${P(p)}`).join('') + 'Z'; }
  // joint cartilage along visible ends, and neighbouring bones across the joint
  let extra = '', cart = '', nlab = '';
  const endAt = (u, sgn, which) => { const x = X(u), w = hw(u), c = cy(u); const nm = (spec.next || [])[which];
    cart += `<path d="M${f1(x)} ${f1(c - w)} ${cap(which ? spec.de : spec.pe, [[x, c - w], [x, c + w]], sgn, false)}" stroke="url(#gCart)" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (nm) { const gx = x + sgn * (w * (which ? (/round|point/.test(spec.de) ? 1.15 : 0.45) : (/round|hook/.test(spec.pe) ? 1.15 : 0.45)) + 8); const bw = Math.max(40, w * 1.3);
      const x0 = sgn > 0 ? gx : gx - bw * 1.6, x1 = sgn > 0 ? gx + bw * 1.6 : gx;
      extra += `<path d="M${f1(sgn > 0 ? x0 + 6 : x1 - 6)} ${f1(c - bw * 0.9)} Q${f1(sgn > 0 ? x0 - 4 : x1 + 4)} ${f1(c)} ${f1(sgn > 0 ? x0 + 6 : x1 - 6)} ${f1(c + bw * 0.9)} L${f1(sgn > 0 ? 340 : -20)} ${f1(c + bw)} L${f1(sgn > 0 ? 340 : -20)} ${f1(c - bw)}Z" fill="url(#gBone)" opacity="0.5" stroke="#d8c7a0" stroke-opacity="0.7"/>`; nlab +=
        lab(sgn > 0 ? 314 : 6, f1(c - bw * 0.95 < 30 ? Math.min(180, c + bw * 0.95 + 6) : c - bw * 0.95), nm, sgn > 0 ? 'end' : 'start', C.mute); } };
  if (u0 <= 0) endAt(0, -1, 0); if (u1 >= 1) endAt(1, 1, 1);
  const id = 'lb' + (++uid);
  const svg = `<g><defs><clipPath id="${id}i"><path d="${inner}"/></clipPath></defs>
    <path d="${outer}" fill="#f6eedb" stroke="#b49c6e" stroke-width="0.8"/><path d="${outer}" fill="url(#pVert)" opacity="0.25"/>
    <path d="${inner}" fill="${spec.flat ? '#b5523f' : '#d9bd8c'}" opacity="${spec.flat ? 0.55 : 1}" stroke="#c4a571" stroke-width="0.8"/>
    <g clip-path="url(#${id}i)"><rect width="320" height="200" fill="url(#pTrab)" opacity="0.6"/></g>
    ${marrow ? `<path d="${marrow}" fill="url(#gYMar)"/><path d="${marrow}" fill="url(#pFat)" opacity="0.35"/>` : ''}
    <path d="${outer}" fill="url(#gShade)"/>${cart}
    <path d="${outer}" fill="none" stroke="#d98a78" stroke-width="1" opacity="0.6"/></g>`;
  const w0 = hw(f), c0 = cy(f);
  const near = Math.min(f, 1 - f) * L < 70 ? (f < 0.5 ? 0 : 1) : -1;
  return {svg, extra, top:c0 - w0, bot:c0 + w0, hw:w0, ends:spec.ends, name:spec.n, flat:!!spec.flat, near,
    labels:nlab + (spec.flat ? lab(160, c0 - w0 - 8, 'Thin cortex over spongy bone and red marrow', 'middle', C.mute)
      : lab(Math.max(10, Math.min(250, 70)), f1(Math.max(30, cy(U(70)) - hw(Math.max(0, Math.min(1, U(70)))) - 6)), 'Cortex', 'start', C.mute) +
        (() => { if (!marrow) return ''; const xa = Math.max(0, X(ma)), xb = Math.min(320, X(mb)); const left = 150 - xa, right = xb - 170; if (Math.max(left, right) < 70) return ''; const xm = left > right ? (xa + 150) / 2 : (170 + xb) / 2; return lab(f1(xm), f1(cy(U(xm)) + 3.5), 'Marrow cavity', 'middle', '#3a2a18'); })() +
        (near >= 0 ? lab(near ? f1(Math.min(300, X(1) - 18)) : f1(Math.max(20, X(0) + 18)), f1(c0 + w0 + 14 > 186 ? c0 - w0 - 8 : cy(near) + hw(near) + 13), 'Spongy bone', 'middle', C.mute) : ''))};
}
// irregular and flat bones, each drawn around its usual break at x = 160
function shortBone(bone) {
  const b = String(bone || '').toLowerCase(); const cs = 'fill="url(#gCort)" stroke="#b49c6e" stroke-width="0.8"';
  const body = (d, nm, ends, extra = '', top = 60, bot = 140) => ({svg:`<g><path d="${d}" ${cs}/><path d="${d}" fill="url(#pTrab)" opacity="0.55" transform="translate(160 100) scale(0.9) translate(-160 -100)"/><path d="${d}" fill="url(#gShade)"/>${extra}</g>`, extra:'', top, bot, hw:(bot - top) / 2, ends, name:nm, labels:lab(160, Math.min(178, bot + 16), 'Thin cortex around spongy bone', 'middle', C.mute)});
  if (/femur/.test(b)) { // proximal femur: head and neck at left, shaft runs down to the right
    const d = 'M62 70 C40 74 32 98 40 118 C48 138 72 146 92 136 C104 130 112 124 124 120 L168 118 C182 120 194 128 204 140 C214 158 226 176 232 206 L286 206 C280 178 276 150 280 122 C286 96 296 80 290 64 C284 50 266 48 252 56 C238 64 226 74 206 80 L176 84 C158 84 140 82 126 80 C112 78 98 70 84 68 C76 67 68 68 62 70Z';
    const r = body(d, 'Femur (hip end)', ['Ball (head)', 'Shaft'], `<path d="M62 70 C40 74 32 98 40 118 C48 138 72 146 92 136" stroke="url(#gCart)" stroke-width="4.5" fill="none"/><path d="M228 206 C222 176 214 150 222 120 L250 104 C262 120 262 160 268 206Z" fill="url(#gYMar)" opacity="0.85"/>`, 80, 120);
    r.extra = `<path d="M34 50 C14 70 14 128 36 150 L0 170 L0 30Z" fill="url(#gBone)" opacity="0.3"/>` + lab(6, 26, 'Hip socket', 'start', C.mute) + lab(254, 48, 'Greater trochanter', 'middle', C.mute);
    r.labels = lab(140, 74, 'Femoral neck', 'middle', C.mute); return r; }
  if (/patella/.test(b)) { const r = body('M104 64 C132 46 190 46 218 64 C232 78 226 110 204 128 C186 142 170 150 160 152 C150 150 134 142 116 128 C94 110 90 78 104 64Z', 'Patella (kneecap)', ['Thigh side', 'Shin side'], '<path d="M112 130 C134 146 186 146 208 130" stroke="url(#gCart)" stroke-width="4.5" fill="none"/>', 52, 150);
    r.extra = `<path d="M132 22 L188 22 L184 50 L136 50Z" fill="${C.tendon}" opacity="0.8"/><path d="M146 150 L174 150 L178 196 L142 196Z" fill="${C.tendon}" opacity="0.8"/>` + lab(196, 34, 'Quadriceps tendon', 'start', C.mute) + lab(184, 182, 'Patellar tendon', 'start', C.mute); return r; }
  if (/scaphoid/.test(b)) { const r = body('M64 92 C60 66 92 54 118 66 C134 74 146 84 160 86 C176 86 190 74 214 70 C246 66 268 90 262 116 C256 140 226 148 200 140 C184 134 172 120 160 120 C146 120 132 134 108 138 C84 142 68 120 64 92Z', 'Scaphoid (wrist bone)', ['Thumb side', 'Forearm side'], '<path d="M214 70 C246 66 268 90 262 116" stroke="url(#gCart)" stroke-width="4" fill="none"/><path d="M200 52 Q218 60 236 56" stroke="#d8323f" stroke-width="2" fill="none"/>', 66, 134);
    r.extra = lab(236, 46, 'Blood enters this end only', 'middle', '#ff9a8a'); return r; }
  if (/talus/.test(b)) return body('M40 110 C34 84 56 60 92 56 C120 54 138 66 150 80 L176 84 C196 82 214 78 238 84 C270 92 284 116 270 134 C256 150 222 150 196 140 L150 136 C120 146 76 150 52 136 C44 130 42 120 40 110Z', 'Talus (ankle bone)', ['Ankle joint', 'Foot side'], '<path d="M52 72 C70 56 120 52 146 70" stroke="url(#gCart)" stroke-width="4.5" fill="none"/>', 80, 136);
  const nm = /hip bone|acetab|pelvi/.test(b) ? 'Pelvis (hip bone)' : /sacrum/.test(b) ? 'Sacrum' : /sternum/.test(b) ? 'Sternum (breastbone)' : /scapula/.test(b) ? 'Scapula (shoulder blade)' : /mandible/.test(b) ? 'Mandible (jaw)' : /maxilla/.test(b) ? 'Maxilla and orbital floor' : /atlas|axis|vertebra/.test(b) ? 'Vertebra' : 'Flat bone';
  const r = body('M10 74 C60 64 110 70 160 68 C210 66 260 60 312 70 L312 130 C260 140 210 134 160 132 C110 130 60 136 10 126Z', nm, ['', ''], '<path d="M10 84 C60 76 110 80 160 78 C210 76 260 72 312 80 M10 116 C60 124 110 120 160 122 C210 124 260 128 312 120" stroke="#f3ead3" stroke-width="3" fill="none" opacity="0.8"/>', 70, 130);
  r.labels = lab(160, 156, 'Flat bone: two thin plates of cortex with spongy bone between', 'middle', C.mute); return r;
}
function boneModel(bone, f, scnId) {
  const k = lbKey(bone);
  if (k === 'femur' && (f ?? 0.5) < 0.16 || /nof|neck-of-femur|intertroch|femoral-neck/.test(scnId || '') && k === 'femur') { const r = shortBone('femur'); if (/intertroch/.test(scnId || '')) r.shift = -46; return r; }
  if (k) return longBone(LB[k], Math.min(0.985, Math.max(0.015, f ?? 0.5)));
  return shortBone(bone);
}
export function fracture(t, o) {
  const P = FR[o.pattern] || FR.transverse; const id = 'b' + (++uid); const tx = o.tx || new Set();
  const BM = boneModel(o.bone, o.f, o.scn); const shapeB = () => BM.shift ? `<g transform="translate(${BM.shift} 0)">${BM.svg}</g>` : BM.svg;
  const red = tx.has('cast') || tx.has('splint') || tx.has('reduce') || tx.has('plate') || tx.has('nail') || tx.has('screws') || tx.has('kwire') || tx.has('exfix') ? 1 : 0;
  const k = sm(0.1, 0.9, t) * (1 - red);
  const dx = Math.max(-26, -(o.d?.prox || 0) * 7 * k + (o.d?.dist || 0) * 7 * k), dy = ((o.d?.post || 0) + (o.d?.med || 0) - (o.d?.ant || 0) - (o.d?.lat || 0) - (o.d?.up || 0) + (o.d?.down || 0)) * 7 * k;
  const ang = Math.min(25, o.ang || 0) * k * (o.pattern === 'greenstick' ? 0.6 : 1) * (o.angSign || 1);
  let body = `<rect width="${W}" height="${H}" fill="url(#gSoft)"/><defs>${(P.clips || []).map((c, i) => `<clipPath id="${id}c${i}"><polygon points="${jag(c).join(' ')}"/></clipPath>`).join('')}${(P.frags || []).map((c, i) => `<clipPath id="${id}f${i}"><polygon points="${jag(c).join(' ')}"/></clipPath>`).join('')}</defs>`;
  const hem = sm(0.15, 0.7, t) * (1 - 0.6 * red);
  if (hem > 0.02 && o.pattern !== 'buckle') body += `<path d="${blob(160, 100, 34 * hem + 4, 30 * hem + 3, 3)}" fill="url(#gBlood)" opacity="${f1(0.75 * hem)}" filter="url(#fBlur)"/>`;
  if (!P.clips) { // buckle: crumple bumps
    body += BM.extra + shapeB(); const b = 6 * k; const yT = f1(BM.top), yB = f1(BM.bot);
    body += `<path d="M144 85 q8 ${f1(-b)} 16 0 q8 ${f1(-b)} 16 0 M144 115 q8 ${f1(b)} 16 0 q8 ${f1(b)} 16 0" stroke="#f3ead3" stroke-width="4" fill="none"/><path d="M144 85 q8 ${f1(-b)} 16 0 q8 ${f1(-b)} 16 0 M144 115 q8 ${f1(b)} 16 0 q8 ${f1(b)} 16 0" stroke="#b39d73" stroke-width="1" fill="none"/>`;
  } else {
    body += BM.extra;
    P.clips.forEach((c, i) => {
      const last = i === P.clips.length - 1 && P.clips.length > 1;
      const tr = last ? (P.bend ? `rotate(${f1(-ang)} 160 84)` : `translate(${f1(dx)} ${f1(dy)}) rotate(${f1(ang)} 160 100)`) : '';
      body += `<g transform="${tr}" filter="url(#fDrop)"><g clip-path="url(#${id}c${i})">${shapeB()}</g></g>`;
    });
    (P.frags || []).forEach((c, i) => {
      const sc = o.pattern === 'segmental' ? `translate(${f1(dx * 0.5)} ${f1(dy * 0.6 + 6 * k)}) rotate(${f1(ang * 0.4)} 160 100)` : o.pattern === 'avulsion' ? `translate(${f1(14 * k)} ${f1(-16 * k)}) rotate(${f1(20 * k)} 290 84)` : o.pattern === 'split2' ? `translate(${f1(4 * k)} ${f1(-10 * k)})` : `translate(${f1((i % 2 ? 6 : -4) * k + dx * 0.4)} ${f1((i < 2 ? -14 : 12) * k)}) rotate(${f1((i % 2 ? 18 : -14) * k)} 160 100)`;
      body += `<g transform="${sc}" filter="url(#fDrop)"><g clip-path="url(#${id}f${i})">${shapeB()}</g></g>`;
    });
  }
  if (P.line && t > 0.05) body += `<path d="${P.line}" stroke="#3b0d12" stroke-width="1.3" fill="none" stroke-dasharray="4 1.5 2 1" opacity="${f1(0.8 * sm(0.05, 0.3, t))}"/>`;
  if (P.extra) body += P.extra;
  if (P.pull) body += `<path d="M${f1(300 + 14 * k)} ${f1(80 - 16 * k)} C 312 40, 300 24, 318 6" stroke="${C.tendon}" stroke-width="6" fill="none"/>` + lab(250, 30, 'Tendon pulls');
  if (red && t > 0.5) body += `<g transform="translate(${BM.shift || 0} ${f1(BM.top)}) scale(1 ${f1(Math.max(0.6, Math.min(2.2, BM.hw / 15)))}) translate(0 -85)">${hardwareOverlay(tx, o.txp ?? 1)}</g>`;
  body += BM.labels + ttl(`${P.n}: ${BM.name}`) + (BM.ends[0] ? lab(8, 192, BM.ends[0], 'start', C.mute) : '') + (BM.ends[1] ? lab(312, 192, BM.ends[1], 'end', C.mute) : '');
  const cap = t < 0.05 ? `Healthy ${BM.name.replace(/ \(.*/, '').toLowerCase()}: hard outer cortex${BM.flat || !lbKey(o.bone) ? ' around spongy bone' : ' around a marrow cavity, with spongy bone in the ends'}. Next: ${P.n.toLowerCase()}.`
    : red && t > 0.5 ? `Treatment holds the pieces in line so the bone can heal. ${P.why}`
    : t < 0.6 ? `${P.why} Blood vessels in the bone tear and a fracture hematoma forms (dark red).`
    : `${P.n}: ${dx || dy || ang ? 'the pieces are displaced, shortened or angled, as in the 3D view.' : 'the pieces stay close together.'} ${P.why}`;
  return {svg:wrap(body, P.n), cap};
}
function hardwareOverlay(tx, p = 1) {
  let s = `<defs><linearGradient id="gMet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f5"/><stop offset=".45" stop-color="#b6bcc5"/><stop offset="1" stop-color="#7d848e"/></linearGradient>
    <linearGradient id="gMetV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d848e"/><stop offset=".5" stop-color="#eef1f5"/><stop offset="1" stop-color="#8d949e"/></linearGradient>
    <pattern id="pThr" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 3 L3 0" stroke="#6c737c" stroke-width=".8"/></pattern></defs>`;
  const ap = (k, d) => Math.max(0, Math.min(1, (p - k) / d)); const e = x => 1 - Math.pow(1 - x, 3);
  const scr = (x, y0, len, ang, k) => { const q = e(ap(k, 0.2)); if (!q) return ''; const dy = (1 - q) * -26;
    return `<g transform="rotate(${ang} ${x} ${y0 + len / 2}) translate(0 ${dy})" opacity="${Math.min(1, q * 2)}"><rect x="${x - 2.2}" y="${y0}" width="4.4" height="${len}" fill="url(#gMetV)"/><rect x="${x - 2.2}" y="${y0 + 6}" width="4.4" height="${len - 8}" fill="url(#pThr)"/><path d="M${x - 2.2} ${y0 + len} L${x} ${y0 + len + 4} L${x + 2.2} ${y0 + len}Z" fill="#9aa1aa"/><rect x="${x - 5}" y="${y0 - 3}" width="10" height="4" rx="1.5" fill="url(#gMet)" stroke="#6c737c" stroke-width=".5"/></g>`; };
  if (tx.has('plate')) { const q = e(ap(0, 0.25)); s += `<g transform="translate(0 ${(1 - q) * -30})" opacity="${q}" filter="url(#fDrop)"><rect x="96" y="77" width="128" height="8" rx="3.5" fill="url(#gMet)" stroke="#6c737c" stroke-width=".6"/>${[108, 124, 140, 180, 196, 212].map(x => `<ellipse cx="${x}" cy="81" rx="3.2" ry="2" fill="#5d646d"/>`).join('')}</g>`;
    [108, 124, 140, 180, 196, 212].forEach((x, i) => s += scr(x, 80, 38, 0, 0.25 + i * 0.1)); }
  if (tx.has('nail')) { const q = e(ap(0, 0.5)); s += `<g clip-path="url(#cpCanalN)"><rect x="${40 - (1 - q) * 240}" y="96" width="236" height="8" rx="4" fill="url(#gMet)" stroke="#6c737c" stroke-width=".5"/></g>`;
    s += `<defs><clipPath id="cpCanalN"><rect x="30" y="90" width="260" height="20"/></clipPath></defs>`; [70, 92, 228, 250].forEach((x, i) => s += scr(x, 68, 64, 90 * 0, 0.55 + i * 0.1)); }
  if (tx.has('screws')) { s += scr(150, 70, 58, 30, 0.1) + scr(170, 70, 58, 30, 0.4); }
  if (tx.has('kwire')) { const w = (x1, y1, x2, y2, k) => { const q = e(ap(k, 0.35)); return q ? `<line x1="${x1}" y1="${y1}" x2="${x1 + (x2 - x1) * q}" y2="${y1 + (y2 - y1) * q}" stroke="url(#gMet)" stroke-width="2.4" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x1 + (x2 - x1) * q}" y2="${y1 + (y2 - y1) * q}" stroke="#eef1f5" stroke-width=".8" opacity=".7"/>` : ''; };
    s += w(124, 134, 196, 66, 0.1) + w(196, 134, 124, 66, 0.5); }
  if (tx.has('exfix')) { [90, 120, 200, 230].forEach((x, i) => { const q = e(ap(i * 0.12, 0.25)); s += `<rect x="${x - 2}" y="${40 + (1 - q) * -20}" width="4" height="${q * 66}" fill="url(#gMetV)"/><rect x="${x - 2}" y="${46 + (1 - q) * -20}" width="4" height="${q * 60}" fill="url(#pThr)" opacity=".7"/>`; });
    const q = e(ap(0.55, 0.3)); s += `<g opacity="${q}" transform="translate(0 ${(1 - q) * -14})"><rect x="78" y="30" width="164" height="8" rx="4" fill="#20262e"/><rect x="78" y="31" width="164" height="2" rx="1" fill="#59626e"/>${[90, 120, 200, 230].map(x => `<rect x="${x - 6}" y="27" width="12" height="14" rx="2" fill="#b6bcc5" stroke="#6c737c" stroke-width=".6"/>`).join('')}</g>`; }
  if (tx.has('cast') || tx.has('splint')) { const q = e(ap(0, 0.9)); const full = tx.has('cast');
    s += `<defs><clipPath id="cpWrap"><rect x="50" y="50" width="${q * 220}" height="100"/></clipPath><pattern id="pCast" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="8" height="8" fill="${full ? '#4d86d1' : '#e9e2d2'}"/><path d="M0 4 H8" stroke="${full ? '#3a6fb6' : '#d4cbb6'}" stroke-width="1.2"/></pattern></defs>
      <g clip-path="url(#cpWrap)" opacity=".55"><rect x="56" y="${full ? 58 : 110}" width="208" height="${full ? 84 : 30}" rx="${full ? 24 : 10}" fill="url(#pCast)"/>${full ? `<rect x="62" y="64" width="196" height="72" rx="20" fill="none" stroke="#f4f1ea" stroke-width="3" stroke-dasharray="2 3" opacity=".8"/>` : ''}</g>`; }
  return s;
}


// ---------- bone tissue (microstructure) ----------
function osteons(y0, y1, seed) {
  let g = '';
  const rows = Math.max(1, Math.round((y1 - y0) / 17)); for (let i = 0; i < 19 * rows; i++) { const row = Math.floor(i / 19), x = (i % 19) * 17.5 + (row % 2) * 8.7 + (rnd(seed + i) - 0.5) * 5, y = y0 + 9 + row * 17 + (rnd(seed + i + 50) - 0.5) * 5, r = 7 + rnd(seed + i + 90) * 2.5;
    g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#efe4c8" stroke="#cdb88f" stroke-width="0.8"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.66)}" fill="none" stroke="#d8c7a0" stroke-width="0.6"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.36)}" fill="none" stroke="#d8c7a0" stroke-width="0.6"/><circle cx="${f1(x)}" cy="${f1(y)}" r="1.8" fill="#b8323a"/>`;
    for (let j = 0; j < 4; j++) { const a = rnd(seed + i * 4 + j) * 6.28, rr = r * (0.5 + 0.3 * (j % 2)); g += `<ellipse cx="${f1(x + Math.cos(a) * rr)}" cy="${f1(y + Math.sin(a) * rr)}" rx="0.9" ry="0.5" fill="#8d7752"/>`; } }
  return g;
}
function trabNet(thin, seed) {
  // an irregular lattice of struts with marrow in between
  const P = []; for (let i = 0; i < 46; i++) P.push([6 + (i % 12) * 28 + (rnd(seed + i) - 0.5) * 18, 108 + Math.floor(i / 12) * 26 + (rnd(seed + i + 70) - 0.5) * 14]);
  let g = '';
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d < 34 && rnd(seed + i * 7 + j) < 0.62 + 0.2 * thin) { const w = (3.2 + rnd(i + j) * 2.4) * thin; if (w < 0.7) continue; const mx = (P[i][0] + P[j][0]) / 2 + (rnd(i * j + 3) - 0.5) * 6, my = (P[i][1] + P[j][1]) / 2 + (rnd(i * j + 5) - 0.5) * 6;
    g += `<path d="M${f1(P[i][0])} ${f1(P[i][1])} Q${f1(mx)} ${f1(my)} ${f1(P[j][0])} ${f1(P[j][1])}" stroke="#ead9b2" stroke-width="${f1(w)}" stroke-linecap="round" fill="none"/>`; } }
  for (const [x, y] of P) g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(2.6 * thin + 0.4)}" fill="#ead9b2"/>`;
  return `<g filter="url(#fDrop)">${g}</g>`;
}
export function bone(t, o) {
  const mode = o.mode || 'fracture'; const tx = o.tx || new Set(); const heal = tx.size > 0 && mode === 'fracture';
  const thin = mode === 'osteoporosis' ? 1 - 0.6 * sm(0, 1, t) : 1;
  const cb = f1(100 - 26 * (1 - thin)); let b = `<rect x="0" y="${cb}" width="${W}" height="${f1(200 - cb)}" fill="url(#gRedMar)"/><rect x="0" y="${cb}" width="${W}" height="${f1(200 - cb)}" fill="url(#pFat2)"/>`;
  b += trabNet(thin, 1);
  b += `<rect x="0" y="${f1(30)}" width="${W}" height="${f1(70 - 26 * (1 - thin))}" fill="#e6d7b4"/><g clip-path="url(#${thin < 0.9 ? 'cpCortexT' : 'cpCortex'})"><g transform="translate(0 0)">${osteons(30, 100 - 26 * (1 - thin), 3)}</g></g>`;
  if (thin < 0.9) for (let i = 0; i < 18; i++) b += `<ellipse cx="${f1(10 + rnd(i + 300) * 300)}" cy="${f1(36 + rnd(i + 330) * (60 - 26 * (1 - thin)))}" rx="${f1(2 + 4 * (1 - thin) * rnd(i))}" ry="${f1(1.5 + 3 * (1 - thin))}" fill="#3a2a22" opacity="0.7"/>`;
  b += `<rect x="0" y="22" width="${W}" height="8" fill="url(#gPeri)"/><path d="M0 26 Q80 23 160 26 T320 26" stroke="#b8323a" stroke-width="1" fill="none" opacity="0.7"/>`;
  b += `<rect x="0" y="0" width="${W}" height="200" fill="url(#gShade)" opacity="0.6"/>`;
  b += lab(316, 18, 'Periosteum (living outer layer)', 'end', C.mute) + lab(8, 112, 'Spongy bone and marrow', 'start', C.ink) + lab(8, 44, 'Cortical bone: osteons around blood vessels', 'start', '#5a4a2a');
  let cap;
  if (mode === 'fracture') {
    const k = sm(0.05, 0.6, t);
    if (k > 0) { b += `<path d="${blob(158, 120 + 20 * k, 46 * k + 1, 40 * k + 1, 71)}" fill="url(#gBlood)" opacity="0.8" filter="url(#fBlur)"/>`; b += `<path d="M150 22 L158 46 L148 66 L162 88 L154 100 L164 128 L156 ${f1(100 + 90 * k)}" stroke="#1a0a0c" stroke-width="${f1(2 + 5 * k)}" fill="none" stroke-linejoin="bevel"/>`; }
    if (k > 0.3) b += `<path d="M138 22 l10 -6 M170 22 l-8 -7" stroke="#d48a6e" stroke-width="3"/>`;
    if (heal && t > 0.5) b += `<path d="M116 24 Q158 -4 200 24 L198 102 Q158 116 118 102 Z" fill="url(#pCallus)" opacity="0.85"/>` + lab(158, 12, 'Callus bridges the gap', 'middle');
    cap = t < 0.05 ? 'Close-up of bone tissue. The cortex is built from osteons, tiny tubes of bone around a blood vessel. Inside is spongy bone and marrow.'
      : heal && t > 0.5 ? 'Healing: the hematoma becomes soft callus (cartilage and fibrous tissue), then hard woven bone, then remodels over months. Holding the bone still lets this happen.'
      : 'The crack runs through the cortex and spongy bone. The periosteum tears, vessels bleed, and a hematoma forms. Inflammation starts the healing process within hours.';
  } else if (mode === 'osteoporosis') {
    cap = 'Osteoporosis: the struts of spongy bone thin and disconnect, and the cortex gets thinner, so ordinary loads can break the bone.';
  } else if (mode === 'bruise') {
    b += `<path d="${blob(160, 140, 100 * sm(0, 0.8, t) + 1, 50 * sm(0, 0.8, t) + 1, 21)}" fill="#7fb6e0" opacity="0.45" filter="url(#fBlur)"/>`; for (let i = 0; i < 10 * sm(0, 0.8, t); i++) b += `<path d="M${f1(110 + rnd(i + 500) * 100)} ${f1(120 + rnd(i + 520) * 50)} l3 4 l-2 3" stroke="#3b0d12" stroke-width="1.2" fill="none"/>`;
    cap = 'Bone bruise: tiny breaks in the spongy bone struts fill with fluid and blood. It shows on MRI but not on X-ray and can take months to settle.';
  } else if (mode === 'infarct') {
    b += `<path d="${blob(160, 145, 110 * sm(0, 0.8, t) + 1, 48 * sm(0, 0.8, t) + 1, 31)}" fill="#8a8f99" opacity="0.7" style="mix-blend-mode:color"/><path d="${blob(160, 145, 110 * sm(0, 0.8, t) + 1, 48 * sm(0, 0.8, t) + 1, 31)}" fill="#5b6170" opacity="0.45"/>`;
    cap = 'Bone infarction or avascular necrosis: blood supply is cut off, bone cells and marrow die (gray), and the weakened bone can later collapse.';
  } else if (mode === 'tumor') {
    const k = sm(0, 0.9, t); b += `<path d="${blob(160, 120, 90 * k + 1, 70 * k + 1, 41)}" fill="url(#gTum)" opacity="0.92"/>`; for (let i = 0; i < 40 * k; i++) b += `<circle cx="${f1(160 + (rnd(i + 600) - 0.5) * 150 * k)}" cy="${f1(120 + (rnd(i + 640) - 0.5) * 100 * k)}" r="1.4" fill="#4b2d7a" opacity="0.7"/>`;
    for (let i = 0; i < 7; i++) b += `<line x1="${120 + i * 12}" y1="22" x2="${116 + i * 13}" y2="${f1(22 - 16 * k)}" stroke="#d48a6e" stroke-width="1.5"/>`;
    cap = 'Bone tumor: abnormal tissue (purple) replaces normal bone from the inside, thins the cortex and lifts the periosteum (spiky "sunburst" reaction). Weakened bone can break with little force.';
  } else if (mode === 'infection') {
    const k = sm(0, 0.9, t) * (tx.has('abx') || tx.has('drain') ? 0.35 : 1);
    b += `<path d="${blob(160, 145, 84 * k + 1, 40 * k + 1, 51)}" fill="url(#gPus)" opacity="0.9"/>`;
    for (let i = 0; i < 40 * k; i++) b += `<circle cx="${f1(160 + (rnd(i + 700) - 0.5) * 140 * k)}" cy="${f1(145 + (rnd(i + 740) - 0.5) * 60 * k)}" r="${f1(1.2 + rnd(i) * 1.2)}" fill="#f6f3df" stroke="#6f7a2a" stroke-width="0.5"/>`;
    if (k > 0.5) b += `<path d="${blob(158, 62, 16, 20, 61)}" fill="#7c808a" stroke="#4b4f58"/>` + lab(180, 66, 'Dead bone (sequestrum)', 'start');
    cap = 'Osteomyelitis: bacteria (dots) multiply in the marrow, pus builds up under pressure and cuts off blood flow, killing a piece of bone. Antibiotics and drainage clear it.';
  }
  return {svg:wrap(b + ttl(mode === 'fracture' ? 'Inside the bone' : 'Bone tissue close-up'), 'bone tissue'), cap};
}

// ---------- muscle fibres (a bundle cut across at the left end) ----------
function tube(x0, x1, y, h, ph, amp) {
  let top = '', bot = '';
  for (let x = x0; x <= x1; x += 8) { const w = Math.sin(x / 40 + ph) * amp; top += `${x === x0 ? 'M' : 'L'}${x} ${f1(y + w)} `; bot = `L${x} ${f1(y + h + w)} ` + bot; }
  return top + bot + 'Z';
}
export function muscle(t, o) {
  const mode = o.mode || 'tear'; const g = o.grade || 2; const tx = o.tx || new Set();
  let b = `<rect width="${W}" height="${H}" fill="url(#gSoft)"/>`; const N = 12; const k = sm(0.05, 0.9, t);
  const torn = mode === 'tear' ? Math.round(N * (g >= 3 ? 1 : g === 2 ? 0.5 : 0.15) * k) : 0;
  const swell = mode === 'swell' ? k * (tx.has('fasciotomy') ? 0.3 : 1) : 0, atro = mode === 'atrophy' ? k : 0;
  const fill = mode === 'inflame' ? 'url(#gFibreI)' : 'url(#gFibre)';
  const sp = 12.5 + 3 * swell, h0 = 10.5 * (1 - 0.45 * atro) + 1.5 * swell;
  if (swell) b += `<rect x="60" y="22" width="260" height="170" fill="#6fa6d8" opacity="${f1(0.25 * swell)}"/>`;
  for (let i = 0; i < N; i++) {
    const y = 26 + i * sp; const brk = i >= Math.floor((N - torn) / 2) && i < Math.floor((N - torn) / 2) + torn; const ph = i * 0.7;
    const gap = brk ? 10 + 30 * k * (g >= 3 ? 1 : 0.6) : 0; const fade = mode === 'necrosis' ? ` opacity="${f1(1 - 0.5 * k * ((i % 3) / 2))}"` : '';
    const segs = brk ? [[62, 186 - gap / 2], [186 + gap / 2, 320]] : [[62, 320]];
    for (const [x0, x1] of segs) { const d = tube(x0, x1, y, h0, ph, 1.5);
      b += `<path d="${d}" fill="${fill}"${fade}/><path d="${d}" fill="url(#pStri)" opacity="0.55"/><path d="${d}" fill="none" stroke="#5a1814" stroke-width="0.6" opacity="0.6"/>`; }
    if (brk) for (let j = 0; j < 5; j++) { const yy = y + 1.5 + j * h0 / 5; const L = 4 + rnd(i * 5 + j) * 10; b += `<path d="M${f1(186 - gap / 2)} ${f1(yy)} q${f1(L * 0.6)} ${f1((rnd(j + i) - 0.5) * 6)} ${f1(L)} ${f1((rnd(j + i + 9) - 0.5) * 8)} M${f1(186 + gap / 2)} ${f1(yy)} q${f1(-L * 0.6)} ${f1((rnd(j + i + 3) - 0.5) * 6)} ${f1(-L)} ${f1((rnd(j + i + 5) - 0.5) * 8)}" stroke="#c0453a" stroke-width="1.1" fill="none"/>`; }
    for (let j = 0; j < 3; j++) { const nx = 80 + rnd(i * 3 + j) * 230; if (!brk || Math.abs(nx - 186) > gap / 2 + 4) b += `<ellipse cx="${f1(nx)}" cy="${f1(y + (j % 2 ? h0 - 1.2 : 1.2) + Math.sin(nx / 40 + ph) * 1.5)}" rx="3" ry="0.9" fill="#3d1a3a" opacity="0.8"/>`; }
    if (i % 3 === 1) b += `<path d="${(() => { let d = ''; for (let x = 62; x <= 320; x += 8) d += `${x === 62 ? 'M' : 'L'}${x} ${f1(y + h0 + (sp - h0) / 2 + Math.sin(x / 40 + ph) * 1.5 + Math.sin(x / 9) * 0.6)} `; return d; })()}" stroke="#d63a3a" stroke-width="0.8" fill="none" opacity="0.8"/>`;
  }
  // cut end: fibres in cross-section, wrapped in connective tissue
  b += `<path d="M8 22 Q4 110 10 192 L62 192 Q58 110 62 22Z" fill="#e2b3a8"/>`;
  for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) { const cx = 16 + c * 12.5 + (r % 2) * 6, cy = 30 + r * 13.5 * (1 + 0.15 * swell); if (cy > 188 || cx > 60) continue; const rr = 6.6 * (1 - 0.45 * atro * (0.6 + 0.4 * rnd(r * 4 + c))) + 1.2 * swell;
    let p = ''; for (let q = 0; q < 6; q++) { const a = q / 6 * 6.283 + rnd(r + c * 7) * 0.5, m = rr * (0.85 + 0.25 * rnd(r * 9 + c * 3 + q)); p += `${q ? 'L' : 'M'}${f1(cx + Math.cos(a) * m)} ${f1(cy + Math.sin(a) * m)}`; }
    b += `<path d="${p}Z" fill="${mode === 'inflame' ? '#d86a5c' : '#c24a3e'}" stroke="#8b2a24" stroke-width="0.6"/><circle cx="${f1(cx + rr * 0.6)}" cy="${f1(cy - rr * 0.4)}" r="1" fill="#3d1a3a"/>`; }
  b += `<path d="M8 22 Q4 110 10 192 L62 192 Q58 110 62 22Z" fill="url(#gShadeH)"/>`;
  if (torn) b += `<path d="${blob(186, 26 + N * sp / 2, 22 + 14 * k, 40 * k + 6, 81)}" fill="url(#gBlood)" opacity="0.7" filter="url(#fBlur)"/>`;
  if (swell) for (let i = 0; i < 40; i++) b += `<circle cx="${f1(66 + rnd(i + 900) * 250)}" cy="${f1(26 + rnd(i + 940) * 160)}" r="${f1(1.2 + 2 * swell * rnd(i))}" fill="#bfe0ff" opacity="0.75"/>`;
  if (mode === 'inflame' || mode === 'necrosis') for (let i = 0; i < 34 * k; i++) b += `<circle cx="${f1(66 + rnd(i + 960) * 250)}" cy="${f1(26 + rnd(i + 990) * 160)}" r="${f1(1.6 + rnd(i) * 1.2)}" fill="${mode === 'necrosis' ? '#5a2a14' : '#f6f3ea'}" stroke="${mode === 'necrosis' ? 'none' : '#6a5aa0'}" stroke-width="0.6" opacity="0.95"/>`;
  b += lab(36, 198, 'Cut end', 'middle', C.mute);
  b += ttl(mode === 'swell' ? 'Muscle fibers swelling' : mode === 'atrophy' ? 'Muscle fibers wasting' : mode === 'necrosis' ? 'Muscle fibers breaking down' : mode === 'inflame' ? 'Inflamed muscle and tendon tissue' : 'Muscle fibers');
  const cap = t < 0.05 ? 'Close-up of muscle: long fibers (cells) packed in bundles. Each fiber is full of sarcomeres, where actin and myosin slide past each other to contract.'
    : mode === 'tear' ? `${g >= 3 ? 'Grade 3: all fibers tear and the ends pull apart' : g === 2 ? 'Grade 2: about half the fibers tear' : 'Grade 1: a few fibers tear'}, usually where muscle meets tendon. Torn vessels bleed into the gap (bruising). ${tx.size ? 'Treatment lets scar tissue bridge the gap, then rehab rebuilds strength.' : ''}`
    : mode === 'swell' ? `Fluid leaks out of injured fibers and capillaries (blue drops). Inside a tight fascial compartment the pressure rises until blood cannot get in. ${tx.has('fasciotomy') ? 'Fasciotomy opens the fascia so the swelling can escape.' : ''}`
    : mode === 'atrophy' ? 'Disuse, nerve damage or critical illness: fibers shrink as muscle proteins are broken down faster than they are made.'
    : mode === 'necrosis' ? 'Fibers are damaged and die. Their contents (myoglobin, potassium, CK) leak into the blood (brown), which can injure the kidneys and the heart rhythm.'
    : mode === 'contracture' ? 'Sarcomeres lock in a contracted state, generating heat and breaking down muscle.'
    : 'White blood cells (white dots) move in and the tissue becomes red, swollen and painful.';
  return {svg:wrap(b, 'muscle fibers'), cap};
}

// ---------- tendon or ligament collagen ----------
export function collagen(t, o) {
  const g = o.grade ?? 3; const isLig = o.kind === 'ligament'; const tx = o.tx || new Set(); const fixed = tx.has('repair');
  const k = sm(0.05, 0.9, t); const N = 10; let b = `<rect width="${W}" height="${H}" fill="url(#gSoft)"/>`;
  const stretch = sm(0, 0.4, t); const amp = 5 * (1 - stretch);
  const breakFrac = g >= 3 ? 1 : g === 2 ? 0.5 : g ? 0.12 : 0; const nBreak = fixed ? 0 : Math.round(N * breakFrac * sm(0.35, 0.9, t));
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
  b += ttl(isLig ? 'Ligament fibers (bone to bone)' : 'Tendon fibers (muscle to bone)') + lab(17, 186, 'Bone', 'middle', C.mute) + lab(303, 186, isLig ? 'Bone' : 'Muscle', 'middle', C.mute);
  const cap = t < 0.05 ? `Close-up of ${isLig ? 'ligament' : 'tendon'}: parallel bundles of collagen fibers with a gentle wave (crimp) that straightens first when it is pulled.`
    : t < 0.4 ? 'The load straightens the crimp. Past this point fibers start to fail.'
    : fixed ? `Repair: sutures (blue) or a graft hold the ends together while new collagen grows across. Full strength takes many months.`
    : `${g >= 3 ? 'Complete rupture: every fiber fails and the ends recoil and curl' : g === 2 ? 'Partial tear: some fibers fail and the rest are stretched, so the joint feels loose but has an end point' : 'Sprain or strain: a few fibers fail, the structure stays intact and stable'}. Bleeding causes swelling and bruising.`;
  return {svg:wrap(b, 'collagen'), cap};
}

// ---------- synovial joint ----------
export function joint(t, o) {
  const mode = o.mode || 'effusion'; const tx = o.tx || new Set(); const k = sm(0.05, 0.9, t);
  const calm = tx.has('drain') || tx.has('abx') || tx.has('meds') || tx.has('inject') || tx.has('reduce') || tx.has('rest') || tx.has('arthro') || tx.has('tkr') ? 0.3 : 1;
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
      blood:'Blood fills the joint within an hour or two of injury (a hemarthrosis), usually from an ACL tear, a fracture into the joint or a patellar dislocation, or in hemophilia.',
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

// ---------- nerve (outer sheath cut open to show the fascicles, end-on view at right) ----------
export function nerve(t, o) {
  const k = sm(0.05, 0.9, t) * ((o.tx || new Set()).size ? 0.3 : 1);
  const sq = x => 1 - 0.55 * k * Math.exp(-((x - 150) ** 2) / 900) + 0.25 * k * Math.exp(-((x - 96) ** 2) / 500); // squeezed under the band, swollen above it
  let b = `<rect width="${W}" height="${H}" fill="url(#gSoft)"/>`;
  const R = 42, cy = 96;
  const outline = (r, x0 = 8, x1 = 236) => { let top = '', bot = ''; for (let x = x0; x <= x1; x += 6) { top += `${x === x0 ? 'M' : 'L'}${x} ${f1(cy - r * sq(x))} `; bot = `L${x} ${f1(cy + r * sq(x))} ` + bot; } return top + bot + 'Z'; };
  b += `<path d="${outline(R)}" fill="url(#gEpi)"/>`;
  // fascicles running along the nerve
  const F = [[-24, 9], [-6, 10], [14, 9], [30, 7], [-14, 8], [6, 8]];
  F.forEach(([off, r], i) => { let top = '', bot = ''; for (let x = 8; x <= 236; x += 6) { const q = sq(x); const yc = cy + off * q * (i > 3 ? 0.6 : 1) + (i > 3 ? 18 * q : 0); top += `${x === 8 ? 'M' : 'L'}${x} ${f1(yc - r * q)} `; bot = `L${x} ${f1(yc + r * q)} ` + bot; }
    const d = top + bot + 'Z'; b += `<path d="${d}" fill="url(#gFasc)" stroke="#c9a74e" stroke-width="0.8"/><path d="${d}" fill="url(#pAxon)" opacity="0.5"/>`; });
  // blood vessels on the surface
  b += `<path d="${(() => { let d = ''; for (let x = 8; x <= 236; x += 6) d += `${x === 8 ? 'M' : 'L'}${x} ${f1(cy - R * sq(x) + 6 + Math.sin(x / 17) * 3)} `; return d; })()}" stroke="#c4313c" stroke-width="1.6" fill="none" opacity="${f1(1 - 0.6 * k)}"/>`;
  b += `<path d="${outline(R)}" fill="url(#gShade)"/>`;
  // squeezing band (ligament or retinaculum)
  if (k > 0.02) b += `<rect x="128" y="${f1(cy - R - 14)}" width="44" height="${f1(2 * R + 28)}" rx="8" fill="url(#gTendon)" opacity="${f1(Math.min(1, k * 2))}" stroke="#bfae8a"/>` + lab(150, f1(cy + R + 30), 'Tight band presses', 'middle');
  // pulses along myelinated axons
  const pulses = [30, 70, 110, 190, 220].filter(x => k < 0.5 || x < 128);
  for (const x of pulses) b += `<circle cx="${x}" cy="${f1(cy - 4 * sq(x))}" r="3.5" fill="#fff4a0" filter="url(#fSoft)"/>`;
  // end-on cross-section
  const ex = 276, ey = 96, ef = 1 - 0.35 * k;
  b += `<ellipse cx="${ex}" cy="${ey}" rx="${f1(38 * (1 + 0.15 * k))}" ry="${f1(42 * ef)}" fill="url(#gEpi)" stroke="#d8c6a0"/>`;
  [[-14, -14, 11], [10, -18, 10], [-16, 10, 10], [8, 8, 12], [22, -2, 7], [-2, 26, 7]].forEach(([x, y, r], i) => {
    b += `<ellipse cx="${f1(ex + x * (1 + 0.15 * k))}" cy="${f1(ey + y * ef)}" rx="${f1(r * (1 + 0.1 * k))}" ry="${f1(r * ef)}" fill="url(#gFasc)" stroke="#f6edd2" stroke-width="1.6"/>`;
    for (let j = 0; j < 9; j++) { const a = j * 2.4, m = r * 0.7 * Math.sqrt((j + 0.5) / 9); b += `<circle cx="${f1(ex + x * (1 + 0.15 * k) + Math.cos(a) * m)}" cy="${f1(ey + y * ef + Math.sin(a) * m * ef)}" r="1.1" fill="#fffbe8" stroke="#b38a2a" stroke-width="0.4"/>`; }
  });
  b += `<circle cx="${ex + 26}" cy="${ey + 20 * ef}" r="2.6" fill="#c4313c"/>`;
  b += ttl('Nerve close-up') + lab(276, 160, 'Cut end: fascicles', 'middle', C.mute) + lab(10, 190, 'Bundles of axons (fascicles) inside a protective sheath', 'start', C.mute);
  const cap = t < 0.05 ? 'A peripheral nerve is a cable: thousands of axons, many wrapped in myelin, grouped in bundles (fascicles) inside a tough sheath that carries its own small blood vessels. Signals (glowing pulses) jump quickly along the myelin.'
    : k < 0.5 ? 'A tight band (ligament, scar or swelling) starts to press on the nerve. Its small blood vessels are squeezed first: tingling and numbness that come and go, often at night.'
    : 'Ongoing compression flattens the fascicles under the band and the nerve swells just above it. Myelin is damaged, so signals slow or stop: constant numbness, then weakness and muscle wasting.';
  return {svg:wrap(b, 'nerve'), cap};
}

// ---------- spine segment (side cut through the middle of the lumbar spine) ----------
const X0 = 54, X1 = 146;
function vbody(y0, y1, opt = {}) {
  // vertebral body with a waisted front, cortical rim, endplates and vertical trabeculae
  const fy = opt.frontTop ?? y0, by = opt.backTop ?? y0; const yb = y1;
  const d = `M${X0} ${f1(fy + 4)} Q${X0} ${f1(fy)} ${X0 + 6} ${f1(fy)} L${X1 - 4} ${f1(by)} Q${X1} ${f1(by)} ${X1} ${f1(by + 4)} L${X1} ${yb - 4} Q${X1} ${yb} ${X1 - 4} ${yb} L${X0 + 6} ${yb} Q${X0} ${yb} ${X0} ${yb - 4} Q${X0 + 6} ${f1((fy + yb) / 2)} ${X0} ${f1(fy + 4)}Z`;
  const id = 'vb' + (++uid);
  let v = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="url(#gBone)"/>`;
  v += `<g clip-path="url(#${id})"><rect x="${X0}" y="${Math.min(fy, by) - 2}" width="${X1 - X0}" height="${yb - Math.min(fy, by) + 4}" fill="url(#pVert)" opacity="0.8"/><rect x="${X0}" y="0" width="${X1 - X0}" height="200" fill="url(#pTrab)" opacity="0.35"/><rect x="${X0}" y="0" width="${X1 - X0}" height="200" fill="url(#gShadeH)"/></g>`;
  if (opt.cement) v += `<g clip-path="url(#${id})"><path d="${blob((X0 + X1) / 2, (Math.min(fy, by) + yb) / 2, 30, (yb - Math.min(fy, by)) / 2.6, 7)}" fill="#f4f6f2" stroke="#d5dad6"/></g>`;
  v += `<path d="${d}" fill="none" stroke="#b49c6e" stroke-width="2.2"/>`;
  v += `<path d="M${X0 + 3} ${f1(fy + 1.5)} L${X1 - 3} ${f1(by + 1.5)} M${X0 + 3} ${yb - 1.5} L${X1 - 3} ${yb - 1.5}" stroke="#cdb98f" stroke-width="1.6"/>`;
  return v;
}
function post(y0, opt = {}) {
  // lamina and spinous process behind the canal, with the facet joint
  const d = `M180 ${y0 + 6} L198 ${y0 + 2} Q232 ${y0 + 4} 256 ${y0 + 20} Q262 ${y0 + 30} 252 ${y0 + 36} Q226 ${y0 + 34} 204 ${y0 + 40} L180 ${y0 + 42} Q176 ${y0 + 24} 180 ${y0 + 6}Z`;
  const id = 'po' + (++uid);
  let p = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="url(#gBone)"/><g clip-path="url(#${id})"><rect x="176" y="${y0}" width="90" height="46" fill="url(#pTrab)" opacity="0.5"/></g><path d="${d}" fill="none" stroke="#b49c6e" stroke-width="1.8"/>`;
  if (opt.pars) p += `<path d="M186 ${y0 + 8} l5 10 l-3 6 l5 12" stroke="#2a0d10" stroke-width="2" fill="none"/>`;
  return p;
}
function disc(y0, y1, bulge = 0, ext = 0, opt = {}) {
  const h = y1 - y0, my = (y0 + y1) / 2;
  let g = `<path d="M${X0 + 2} ${y0} L${X1 - 2} ${y0} Q${f1(X1 + 4 + 8 * bulge)} ${f1(my)} ${X1 - 2} ${y1} L${X0 + 2} ${y1} Q${X0 - 5} ${f1(my)} ${X0 + 2} ${y0}Z" fill="url(#gDisc)" stroke="#9fb8bf" stroke-width="0.8"/>`;
  for (let i = 1; i < 4; i++) g += `<path d="M${X0 + 2 + i * 7} ${y0 + 1} Q${X0 - 2 + i * 7} ${f1(my)} ${X0 + 2 + i * 7} ${y1 - 1} M${X1 - 2 - i * 7} ${y0 + 1} Q${X1 + 2 - i * 7} ${f1(my)} ${X1 - 2 - i * 7} ${y1 - 1}" stroke="#a9c3ca" stroke-width="0.7" fill="none"/>`;
  const nx = 104 + 34 * ext, nrx = 15 + 10 * ext;
  g += `<ellipse cx="${f1(nx)}" cy="${f1(my)}" rx="${f1(nrx)}" ry="${f1(h * (opt.flat ? 0.18 : 0.32) + 2 * ext)}" fill="url(#gNuc)"/>`;
  if (ext > 0.05) g += `<path d="${blob(X1 + 8 + 6 * ext, my + 3, 6 + 9 * ext, 4 + 5 * ext, 11)}" fill="url(#gNuc)" stroke="#9fb8bf" stroke-width="0.6"/>`;
  return g;
}
export function spine(t, o) {
  const mode = o.mode || 'wedge'; const tx = o.tx || new Set(); const fixed = tx.has('kypho') || tx.has('rods');
  const k = sm(0.05, 0.9, t) * (fixed ? 0.4 : 1);
  let b = `<rect width="${W}" height="${H}" fill="url(#gSoft)"/><defs><clipPath id="cpLow"><polygon points="${jag([0, 83, 320, 83, 320, 200, 0, 200]).join(' ')}"/></clipPath><clipPath id="cpHigh"><polygon points="${jag([0, 0, 320, 0, 320, 83, 0, 83]).join(' ')}"/></clipPath></defs>`;
  const V = [[6, 46], [58, 104], [116, 156], [168, 208]];
  const slip = mode === 'listhesis' ? 16 * k : mode === 'facet' ? 24 * k : 0;
  const kyph = mode === 'wedge' ? 13 * k : mode === 'chance' ? 14 * k : mode === 'burst' ? 6 * k : 0;
  const sten = mode === 'stenosis' ? k : 0, retro = mode === 'burst' ? k : 0, hern = mode === 'disc' ? k : 0;
  // spinal canal: dura, fluid and the nerves of the cauda equina
  const cx0 = 150 + 4 * sten, cx1 = 178 - 6 * sten;
  b += `<rect x="${f1(cx0)}" y="0" width="${f1(cx1 - cx0)}" height="200" fill="url(#gCsf)"/><path d="M${f1(cx0)} 0 V200 M${f1(cx1)} 0 V200" stroke="#d9d2c0" stroke-width="1.4"/>`;
  for (let i = 0; i < 5; i++) { const x = cx0 + 5 + i * (cx1 - cx0 - 10) / 4; let d = `M${f1(x)} 0`; for (let y = 10; y <= 200; y += 10) { const push = hern * 12 * Math.exp(-((y - 112) ** 2) / 300) + retro * 14 * Math.exp(-((y - 66) ** 2) / 250); d += ` L${f1(Math.min(cx1 - 2, x + push * (1 - i / 8) + Math.sin(y / 23 + i * 1.7) * 1.4))} ${y}`; } b += `<path d="${d}" stroke="#f2d470" stroke-width="${f1(2.2 - 0.6 * sten)}" fill="none" opacity="0.9" stroke-linecap="round"/>`; }
  // lower part (fixed)
  b += vbody(V[3][0], V[3][1]) + post(V[3][0] + 2) + disc(156, 168, 0.3 * sten, 0, {flat:sten > 0.3}) + vbody(V[2][0], V[2][1]) + post(V[2][0] + 2, {pars:mode === 'listhesis' && k > 0.2});
  b += disc(104, 116, 0.5 * sten + hern * 0.4, hern, {flat:sten > 0.3});
  // injured middle vertebra
  const mid = (() => {
    if (mode === 'wedge') return vbody(V[1][0], V[1][1], {frontTop:V[1][0] + 22 * k, cement:tx.has('kypho')});
    if (mode === 'burst') { let m = vbody(V[1][0], V[1][1], {frontTop:V[1][0] + 10 * k, backTop:V[1][0] + 8 * k}); m += `<path d="M${X1 - 6} ${f1(V[1][0] + 10 * k)} l${f1(4 + 16 * k)} 4 l-2 ${f1(14)} l${f1(-6 - 14 * k)} -2Z" fill="url(#gBone)" stroke="#b49c6e" filter="url(#fDrop)"/>`; m += `<path d="M78 ${V[1][0] + 14} l12 10 l-6 9 l14 8 M110 ${V[1][0] + 12} l-6 14 l10 6 l-4 12" stroke="#3b0d12" stroke-width="1.2" fill="none" opacity="${f1(k)}"/>`; return m; }
    if (mode === 'chance') return `<g clip-path="url(#cpLow)">${vbody(V[1][0], V[1][1])}</g>`;
    return vbody(V[1][0], V[1][1]);
  })();
  b += mid + (mode === 'chance' ? `<g clip-path="url(#cpLow)">${post(V[1][0] + 2)}</g>` : post(V[1][0] + 2));
  if (mode === 'stenosis') b += `<path d="M180 ${60} Q${f1(176 - 10 * k)} 84 180 110 M180 118 Q${f1(176 - 10 * k)} 140 180 164" stroke="#e9cf6a" stroke-width="${f1(3 + 6 * k)}" fill="none" opacity="0.9"/>`;
  else b += `<path d="M180 60 Q176 84 180 110 M180 118 Q176 140 180 164" stroke="#e9cf6a" stroke-width="3" fill="none" opacity="0.8"/>`;
  // upper part moves as a block (slip forward, or tips forward over the injured level)
  const pivot = mode === 'chance' ? `${X0} 84` : `${X1} ${V[1][0]}`;
  b += `<g transform="translate(${f1(-slip)} ${f1(mode === 'chance' ? -4 * k : 0)}) rotate(${f1(-kyph)} ${pivot})">`;
  b += disc(46, 58, 0.2 * sten, 0) + vbody(V[0][0], V[0][1]) + post(V[0][0] + 2, {}) + `<path d="M180 8 Q176 30 180 50" stroke="#e9cf6a" stroke-width="3" fill="none" opacity="0.8"/>`;
  if (mode === 'chance') b += `<g clip-path="url(#cpHigh)">${vbody(V[1][0], V[1][1])}${post(V[1][0] + 2)}</g>`;
  b += `</g>`;
  // anterior and posterior longitudinal ligaments
  b += `<path d="M${X0 - 3} 0 V200" stroke="#e9dfc8" stroke-width="2" opacity="0.6"/><path d="M${X1 + 2} 0 V200" stroke="#e9dfc8" stroke-width="1.5" opacity="0.5"/>`;
  if (tx.has('rods')) { b += `<rect x="226" y="20" width="6" height="160" rx="3" fill="#c9ced6" stroke="#8c939c"/>`; for (const y of [26, 80, 136]) b += `<path d="M229 ${y} L${X0 + 40} ${y + 6}" stroke="#aeb4bd" stroke-width="4" stroke-linecap="round" opacity="0.9"/>`; }
  b += ttl({wedge:'Vertebral compression fracture', burst:'Burst fracture', chance:'Flexion-distraction (Chance) fracture', disc:'Disc herniation', listhesis:'Spondylolisthesis', facet:'Facet dislocation', stenosis:'Spinal stenosis'}[mode] || 'Spine close-up');
  b += lab(100, 196, 'Front: vertebral bodies and discs', 'middle', C.mute) + lab(316, 196, 'Back', 'end', C.mute) + lab(164, 30, 'Nerves', 'middle', '#f0cf5c') + lab(300, 60, 'Spinous process', 'end', C.mute);
  const cap = t < 0.05 ? 'Side cut through the middle of the lower spine. Vertebral bodies in front carry the load, discs (a tough ring around a gel center) cushion them, and the nerves run in the fluid-filled canal behind, protected by the arch and spinous process.'
    : ({wedge:fixed ? 'Kyphoplasty: a balloon restores some height and bone cement (white) sets inside the vertebra, easing pain within days.' : 'Bending forward crushes the front of the vertebral body into a wedge, tipping the spine forward. The back wall stays intact, so the nerves are usually safe.',
      burst:'Axial load explodes the whole vertebral body. A fragment of the back wall is driven into the canal and pushes on the nerves.',
      chance:'Flexion over a seatbelt splits the vertebra horizontally from back to front and the back of the spine opens up. Unstable, and often hides bowel injury.',
      disc:'The gel center of the disc squeezes through a tear in its outer ring into the canal and presses on the nerves, causing leg pain, numbness or weakness.',
      listhesis:'A stress fracture in the bony arch (pars) lets the vertebra above slip forward on the one below, narrowing the canal and stretching nerve roots.',
      facet:'The facet joints at the back lock out of place and the upper vertebra jumps forward, narrowing the canal and often injuring the cord.',
      stenosis:'Thickened ligaments (yellow, behind), bulging discs and arthritic joints narrow the canal, crowding the nerves when standing and walking.'})[mode] || '';
  return {svg:wrap(b, 'spine'), cap};
}

// ---------- growth plate (child's bone end, cut through the middle) ----------
export function physis(t, o) {
  const mode = o.mode || 'salter'; const tx = o.tx || new Set(); const fixed = tx.has('pin') || tx.has('screws') || tx.has('reduce') || tx.has('kwire');
  const k = sm(0.05, 0.9, t) * (fixed ? 0.25 : 1);
  const PH = 'M68 96 Q100 90 130 95 T190 95 T252 96 L252 108 Q220 112 190 107 T130 107 T68 108Z';
  const META = 'M68 108 Q100 112 130 107 T190 107 T252 108 C248 140 214 150 204 170 L200 200 L120 200 L116 170 C106 150 72 140 68 108Z';
  const EPI = 'M68 96 C66 40 110 20 160 20 C210 20 254 40 252 96 Q220 90 190 95 T130 95 T68 96Z';
  let b = `<rect width="${W}" height="${H}" fill="url(#gSoft)"/>`;
  const bone = (part) => {
    let g = '';
    if (part !== 'epi') g += `<path d="${META}" fill="url(#gCort)"/><g clip-path="url(#cpMeta)"><rect x="60" y="100" width="200" height="100" fill="url(#pVert)" opacity="0.8"/><rect x="60" y="100" width="200" height="100" fill="url(#pTrab)" opacity="0.4"/></g><path d="M134 200 L134 178 C134 166 146 158 160 156 C174 158 186 166 186 178 L186 200" fill="url(#gYMar)" opacity="0.4"/><path d="${META}" fill="url(#gShadeH)"/><path d="${META}" fill="none" stroke="#b49c6e" stroke-width="2"/>`;
    if (part !== 'meta') g += `<path d="${EPI}" fill="url(#gCart)"/><path d="M84 92 C84 52 116 36 160 36 C204 36 236 52 236 92 Q210 88 190 92 T130 92 T84 92Z" fill="#e2e9e6" opacity="0.9"/><path d="M96 86 C94 56 124 40 160 40 C196 40 226 56 224 86 Q192 82 160 85 T96 86Z" fill="url(#gBone)"/><path d="M96 86 C94 56 124 40 160 40 C196 40 226 56 224 86 Q192 82 160 85 T96 86Z" fill="url(#pTrab)" opacity="0.6"/><path d="${PH}" fill="url(#gPhys)"/><path d="${PH}" fill="url(#pCol)" opacity="0.4"/><path d="${EPI}" fill="none" stroke="#9fc3cc" stroke-width="1.5"/>`;
    return g;
  };
  let body = '';
  if (mode === 'apophysis') {
    const up = 16 * k;
    body += bone('all') + `<path d="M248 112 C268 116 272 136 256 156 L240 150 C248 136 248 124 240 116Z" fill="url(#gCort)" stroke="#b49c6e"/>`;
    body += `<g transform="translate(${f1(8 * k)} ${f1(-up)})"><path d="M250 112 C270 114 278 132 266 150 L256 146 C262 134 260 122 250 118Z" fill="url(#gBone)" stroke="#b49c6e" filter="url(#fDrop)"/><path d="M262 0 C266 40 272 80 266 116" stroke="url(#gTendon)" stroke-width="12" fill="none"/></g>`;
    if (k > 0.2) body += `<path d="${blob(256, 132, 14 * k, 18 * k, 5)}" fill="#d0675a" opacity="${f1(0.4 * k)}" filter="url(#fBlur)"/>`;
  } else {
    const sl = (mode === 'scfe' ? 26 : 18) * k;
    body += `<g>${bone('meta')}</g>`;
    // the epiphysis plus (Salter-Harris II) a corner of metaphysis moves as one piece
    body += `<g transform="translate(${f1(-sl)} ${f1(mode === 'scfe' ? 6 * k : 2 * k)})" filter="url(#fDrop)">${bone('epi')}${mode === 'salter' && k > 0.02 ? `<path d="M68 108 Q84 111 100 110 L76 138 C70 128 68 118 68 108Z" fill="url(#gCort)" stroke="#b49c6e"/>` : ''}</g>`;
    if (k > 0.1) body += `<path d="${blob(160 - sl / 2, 104, 50, 8 + 6 * k, 9)}" fill="url(#gBlood)" opacity="${f1(0.45 * k)}" filter="url(#fBlur)"/>`;
    if (fixed) body += `<path d="M206 196 L132 42" stroke="#c9ced6" stroke-width="5" stroke-linecap="round"/><path d="M206 196 L132 42" stroke="#8c939c" stroke-width="1" stroke-dasharray="2 2"/>`;
  }
  b += mode === 'scfe' ? `<g transform="translate(30 18) scale(0.8) rotate(-38 160 110)">${body}</g>` : body;
  b += ttl(mode === 'scfe' ? 'Slipped growth plate of the hip (SCFE)' : mode === 'apophysis' ? 'Tendon pulling on a growth center' : 'Growth plate fracture (Salter-Harris II)');
  b += mode === 'scfe' ? lab(40, 70, 'Femoral head', 'start') + lab(300, 190, 'Femoral neck', 'end') + lab(316, 110, 'Growth plate', 'end', '#8fd3e6')
    : mode === 'apophysis' ? lab(312, 24, 'Patellar tendon', 'end') + lab(300, 176, 'Tibial tubercle', 'end') + lab(12, 104, 'Growth plate', 'start', '#8fd3e6')
    : lab(12, 104, 'Growth plate', 'start', '#8fd3e6') + lab(160, 50, 'Epiphysis', 'middle', '#5a4a2a') + lab(160, 192, 'Shaft', 'middle', C.mute) + lab(316, 30, 'Joint cartilage', 'end', '#cfe8ef');
  const cap = t < 0.05 ? 'In children the growth plate (blue) is a disc of cartilage between the bone end (epiphysis) and the shaft. Its cells stack in columns that grow and turn into bone, and it is weaker than the bone or ligaments around it.'
    : mode === 'scfe' ? (fixed ? 'A screw across the growth plate stops the head slipping further, and the plate then fuses.' : 'The femoral head slides off the neck backwards and downwards through the weak growth plate, usually during a growth spurt. Thigh or knee pain and a limp are the clues.')
    : mode === 'apophysis' ? 'Repeated pulling by a strong tendon irritates the growth center it attaches to, causing pain and a bump (Osgood-Schlatter at the knee, Sever at the heel).'
    : fixed ? 'The piece is guided back into place and held, usually with a cast, sometimes with smooth wires that cross the growth plate.' : 'The break runs along the growth plate and out through a corner of the shaft (Salter-Harris II, the most common type). Breaks that cross the plate can stop growth or cause angulation.';
  return {svg:wrap(b, 'physis'), cap};
}


// ---------- axial skeleton close-ups: neck vertebrae, pelvis, face, breastbone, shoulder blade ----------
// Bones that are not long bones get their own drawing instead of a generic plate.
const bshape = (d, op = 1) => { const id = 'ax' + (++uid); return `<g opacity="${op}"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="url(#gBone)"/><g clip-path="url(#${id})"><rect width="320" height="200" fill="url(#pTrab)" opacity="0.4"/></g><path d="${d}" fill="none" stroke="#b49c6e" stroke-width="1.8" stroke-linejoin="round"/></g>`; };
const zig = (x1, y1, x2, y2, n = 6, a = 2.6, s = 1) => { const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L; let d = `M${x1} ${y1}`; for (let i = 1; i < n; i++) { const u = i / n, e = (rnd(s * 31 + i * 7.3 + x1) - 0.5) * 2 * a; d += ` L${f1(x1 + (x2 - x1) * u + nx * e)} ${f1(y1 + (y2 - y1) * u + ny * e)}`; } return d + ` L${x2} ${y2}`; };
const crack = (d, k) => k > 0.04 ? `<path d="${d}" stroke="#2a0d10" stroke-width="${f1(1.2 + 1.6 * k)}" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity="${f1(Math.min(1, k * 2.5))}"/>` : '';
const hema = (cx, cy, rx, ry, k, s = 3) => k > 0.05 ? `<path d="${blob(cx, cy, rx * (0.4 + 0.6 * k), ry * (0.4 + 0.6 * k), s)}" fill="url(#gBlood)" opacity="${f1(0.7 * k)}" filter="url(#fBlur)"/>` : '';
const band = (d, w = 11) => `<path d="${d}" stroke="#b49c6e" stroke-width="${w + 3}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#eadfc4" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const circ = (x, y, r) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const ell = (x, y, rx, ry) => `M${x - rx} ${y} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const CORD = '#f3e3a0';
// spinal cord seen from the side, front edge pushed back by `bump` around y = cy
const cordSide = (x0, x1, bump = 0, cy = 70) => { let a = '', c = ''; for (let y = 0; y <= 200; y += 8) { const p = bump * Math.exp(-((y - cy) ** 2) / 500); a += `${y ? 'L' : 'M'}${f1(x0 + p)} ${y} `; c = `L${f1(x1 + p * 0.3)} ${y} ` + c; } return `<rect x="${x0 - 5}" y="0" width="${x1 - x0 + 10}" height="200" fill="url(#gCsf)" opacity="0.85"/><path d="${a}${c.replace(/^L/, 'L')}Z" fill="${CORD}" opacity="0.9"/>`; };
const AX = {
  c1(k) { // atlas from above, front at the top
    const dx = 13 * k; const half = s => { const x = (v) => s < 0 ? v : 320 - v; const m = s < 0 ? '' : ' transform="translate(320 0) scale(-1 1)"';
      return `<g transform="translate(${f1(s * dx)} 0)"><g${m}>${band('M120 78 Q134 54 156 49')}${band('M116 132 Q128 166 156 172', 9)}${bshape(ell(78, 104, 13, 10))}<path d="${circ(78, 104, 4)}" fill="#3a1d22"/>${bshape(ell(110, 104, 24, 31))}<path d="M98 92 Q110 86 122 94" stroke="${C.cart}" stroke-width="3" fill="none" opacity="0.8"/></g></g>`; };
    let b = `<path d="${circ(160, 126, 25)}" fill="url(#gCsf)"/><path d="${circ(160, 126, 17)}" fill="${CORD}" opacity="0.9"/>`;
    b += half(-1) + half(1) + bshape(circ(160, 70, 13));
    if (k < 0.6) b += `<path d="M${f1(132 - dx)} 92 Q160 ${f1(100 - 4 * k)} ${f1(188 + dx)} 92" stroke="${C.tendon}" stroke-width="${f1(4.5 - 2.5 * k)}" fill="none"/>`;
    else b += `<path d="M${f1(132 - dx)} 92 Q${f1(140 - dx)} 96 ${f1(147 - dx * 0.6)} 99" stroke="${C.tendon}" stroke-width="2.5" fill="none"/><path d="M${f1(188 + dx)} 92 Q${f1(180 + dx)} 96 ${f1(173 + dx * 0.6)} 99" stroke="${C.tendon}" stroke-width="2.5" fill="none"/>` + lab(160, 112, 'Ligament torn', 'middle', '#ff9a8a');
    b += hema(160, 50, 18, 8, k, 5) + hema(160, 174, 18, 8, k, 9);
    if (k > 0.15) b += arrow(f1(84 - dx), 146, f1(64 - dx), 146, '#ff9a8a') + arrow(f1(236 + dx), 146, f1(256 + dx), 146, '#ff9a8a');
    b += lab(160, 34, 'Front', 'middle', C.mute) + lab(160, 196, 'Back', 'middle', C.mute) + lab(186, 66, 'Dens of C2', 'start') + lab(f1(62 - dx), 72, 'Lateral mass', 'middle') + lab(160, 130, 'Cord', 'middle', '#5a4a10') + (k < 0.6 ? lab(160, 112, 'Transverse ligament', 'middle', C.mute) : '');
    return {title:'Jefferson fracture: C1 ring from above', cap0:'C1 (the atlas) seen from above. It is a ring with no body: two lateral masses carry the skull, the dens of C2 sits behind the front arch held by the transverse ligament, and the spinal cord runs through the back of the ring.',
      cap:'A blow to the top of the head (diving into shallow water) drives the skull down onto the lateral masses and the ring bursts outward, breaking the front and back arches. The canal gets wider, so the cord is usually spared. If the lateral masses overhang C2 by more than about 7 mm in total, the transverse ligament has torn and the injury is unstable.', b};
  },
  odontoid(k) { return AX._c2(k, 'odontoid'); },
  hangman(k) { return AX._c2(k, 'hangman'); },
  _c2(k, m) { // side view of C1 to C3, front on the left
    const skull = bshape('M40 0 L320 0 L320 20 Q256 34 200 18 L150 24 Q112 22 86 6 L40 6Z', 0.55);
    const c1 = bshape(ell(92, 66, 11, 9)) + bshape('M196 58 Q226 50 250 60 Q256 70 246 76 Q222 72 200 76 Q192 68 196 58Z');
    const dens = bshape('M108 99 L108 66 Q108 45 120 43 Q132 45 132 66 L132 99Z');
    const body = bshape('M100 101 L140 99 Q146 101 146 109 L146 146 Q146 152 140 152 L102 152 Q96 152 96 146 L96 107 Q96 101 100 101Z');
    const parsA = bshape('M146 110 L170 106 L174 132 L146 134Z', 0.8), parsB = bshape('M172 106 Q190 104 200 112 L250 122 Q262 126 258 136 Q250 142 236 138 L196 134 Q186 136 176 133Z');
    const c3 = `<path d="M98 154 L146 154 L148 162 L96 162Z" fill="url(#gDisc)" stroke="#9fb8bf" stroke-width="0.8"/>` + bshape('M98 163 L144 163 Q148 163 148 167 L148 196 L96 196 L96 167 Q96 163 98 163Z') + bshape('M148 172 L174 170 Q186 170 194 176 L240 184 Q250 188 246 196 L148 198Z');
    let b = '';
    if (m === 'odontoid') {
      const mv = `translate(${f1(10 * k)} ${f1(2 * k)}) rotate(${f1(7 * k)} 120 99)`;
      b += cordSide(154, 178, 9 * k, 64) + c3 + body + parsA + parsB + `<g transform="${mv}">${skull}${c1}${dens}</g>` + crack(zig(104, 100, 136, 98, 7), k) + hema(122, 100, 16, 6, k);
      b += lab(84, 92, 'C1', 'end') + lab(70, 40, 'Dens (peg)', 'middle') + lab(121, 130, 'C2', 'middle', '#5a4630') + lab(122, 184, 'C3', 'middle', '#5a4630') + lab(186, 158, 'Spinal cord', 'start', C.nerve) + lab(8, 196, 'Front', 'start', C.mute);
      if (k > 0.4) b += lab(104, 108, 'Break', 'end', '#ff9a8a');
      return {title:'Odontoid (dens) fracture, type II', cap0:'Side cut through the top of the neck. The dens (peg) of C2 rises behind the front arch of C1 and is the pivot for turning the head. The spinal cord runs just behind it.',
        cap:'Type II: the break runs across the base of the dens, where the blood supply is poorest. The dens and C1, carrying the skull, shift backward together toward the cord. Often from a simple fall in older adults. It often fails to heal, so treatment is a rigid collar or halo, or surgery (a screw or C1 to C2 fusion).', b};
    }
    const mv = `translate(${f1(-13 * k)} ${f1(2 * k)}) rotate(${f1(-5 * k)} 146 152)`;
    b += cordSide(156, 180, 0) + c3 + parsB + `<g transform="${mv}">${skull}${c1}${dens}${body}${parsA}</g>` + crack(zig(171, 104, 175, 134, 6, 2), k) + hema(172, 120, 10, 14, k);
    b += lab(84, 92, 'C1', 'end') + lab(121, 130, 'C2', 'middle', '#5a4630') + lab(122, 184, 'C3', 'middle', '#5a4630') + lab(186, 158, 'Spinal cord', 'start', C.nerve) + lab(8, 196, 'Front', 'start', C.mute) + lab(262, 116, 'Arch of C2', 'middle', C.mute);
    if (k > 0.4) b += lab(176, 100, 'Both pars broken', 'start', '#ff9a8a');
    return {title:"Hangman's fracture: C2 pars broken", cap0:'Side cut through the top of the neck. The pars is the narrow bony bridge joining the body of C2 to its arch at the back.',
      cap:'Bending the head back with force along the spine (face into a windscreen, or a fall onto the face) breaks the pars on both sides. C2 and everything above slide forward on C3. The canal is pulled wider, so the cord is often spared. Most heal in a rigid collar or halo; a large slip or angle needs surgery.', b};
  },
  spinous(k) { // side view C6 to T1, the tip of the C7 spinous process pulled off
    let b = cordSide(108, 128, 0); const V = (i, nm, sx) => { const y = 14 + 60 * i;
      const base = bshape(`M52 ${y} L102 ${y} Q106 ${y} 106 ${y + 4} L106 ${y + 36} Q106 ${y + 40} 102 ${y + 40} L52 ${y + 40} Q48 ${y + 40} 48 ${y + 36} L48 ${y + 4} Q48 ${y} 52 ${y}Z`);
      const disc2 = i < 2 ? `<path d="M50 ${y + 41} L104 ${y + 41} L104 ${y + 59} L50 ${y + 59}Z" fill="url(#gDisc)" stroke="#9fb8bf" stroke-width="0.8"/>` : '';
      const sp = i === 1 ? '' : bshape(`M128 ${y + 6} L${sx} ${y + 28} Q${sx + 10} ${y + 36} ${sx - 2} ${y + 42} L128 ${y + 32}Z`);
      return disc2 + base + sp + lab(77, y + 24, nm, 'middle', '#5a4630'); };
    b += V(0, 'C6', 212) + V(2, 'T1', 246) + V(1, 'C7', 0);
    const y = 74; b += bshape(`M128 ${y + 6} L224 ${y + 27} L222 ${y + 41} L128 ${y + 32}Z`);
    const tip = `M226 ${y + 27} L270 ${y + 36} Q280 ${y + 44} 268 ${y + 50} L224 ${y + 41}Z`;
    b += `<path d="M262 ${y + 44} L320 ${y + 96} L320 ${y + 126} L250 ${y + 50}Z" fill="${C.muscle}" opacity="0.55"/>`;
    b += `<g transform="translate(${f1(8 * k)} ${f1(9 * k)}) rotate(${f1(12 * k)} 226 ${y + 34})">${bshape(tip)}</g>` + crack(zig(225, y + 26, 223, y + 42, 4, 1.5), k) + hema(228, y + 36, 12, 10, k);
    if (k > 0.15) b += arrow(282, y + 66, f1(296 + 6 * k), f1(y + 82 + 8 * k), '#ff9a8a');
    b += lab(232, y + 16, 'Spinous process of C7', 'middle') + lab(316, 192, 'Trapezius and rhomboids pull', 'end', '#ff9a8a') + lab(132, 10, 'Spinal cord', 'start', C.nerve) + lab(8, 196, 'Front', 'start', C.mute);
    return {title:"Clay-shoveler's fracture: C7 spinous process", cap0:'Side view of the base of the neck. C7 has the longest spinous process (the bump you feel at the base of the neck); the trapezius and rhomboid muscles attach to it.',
      cap:'A sudden hard pull of the trapezius and rhomboids (shoveling heavy soil, or a sudden jerk) snaps off the tip of the spinous process. The vertebral body and canal are untouched, so the injury is stable and the nerves are safe. Treated with pain relief and a soft collar for comfort.', b};
  },
  _pelvis(k, m) { // front view; the patient's right side is on the left of the picture
    const HIP = 'M142 52 C124 34 84 22 46 34 C30 44 32 70 50 92 C62 106 70 116 72 128 C72 146 80 168 96 180 C112 190 140 184 156 172 L156 152 C146 150 130 146 120 138 C108 128 112 104 142 96Z';
    const fem = (mv = '') => `<g${mv}>${bshape('M76 140 L60 168 L52 200 L80 200 L84 174 L96 144Z')}${bshape(circ(86, 130, 14))}</g>`;
    const side = (s, tr, femMv = '', extra = '') => { const m2 = s > 0 ? ' transform="translate(320 0) scale(-1 1)"' : '';
      return `<g${m2}><g transform="${tr}">${bshape(HIP)}<path d="${ell(122, 162, 13, 9)}" fill="#24181b"/><path d="${circ(86, 130, 18)}" fill="#3a2326"/><path d="M142 54 L146 96" stroke="${C.cart}" stroke-width="3"/>${fem(femMv)}${extra}</g></g>`; };
    let b = bshape('M140 26 L180 26 Q184 26 184 30 L184 42 Q184 46 180 46 L140 46 Q136 46 136 42 L136 30 Q136 26 140 26Z') + `<path d="M138 47 L182 47 L180 52 L140 52Z" fill="url(#gDisc)"/>`;
    b += bshape('M143 53 L177 53 L173 96 L166 126 L160 134 L154 126 L147 96Z'); for (const [x, y] of [[152, 64], [168, 64], [153, 80], [167, 80], [155, 96], [165, 96]]) b += `<path d="${circ(x, y, 2.6)}" fill="#6a4c3a"/>`;
    let L = 'rotate(0)', R = 'rotate(0)', cracks = '', sym = `<rect x="156" y="150" width="8" height="24" rx="3" fill="url(#gCart)"/>`, femL = '';
    if (m === 'lc') { L = `translate(${f1(9 * k)} 0) rotate(${f1(-6 * k)} 142 64)`; cracks = crack(zig(116, 140, 126, 150, 4, 1.5), k) + crack(zig(112, 176, 120, 186, 4, 1.5), k) + crack(zig(146, 58, 150, 94, 6, 2), k); b += hema(150, 76, 10, 20, k, 4) + hema(124, 150, 14, 12, k, 6); if (k > 0.1) b += arrow(4, 96, f1(24 + 6 * k), 96, '#ff9a8a'); }
    if (m === 'apc') { L = R = `rotate(${f1(9 * k)} 142 60)`; b += hema(160, 122, 40, 30, k, 8); }
    if (m === 'vs') { L = `translate(0 ${f1(-18 * k)})`; cracks = crack(zig(148, 54, 152, 128, 7, 2), k) + crack(zig(116, 140, 126, 150, 4, 1.5), k) + crack(zig(112, 176, 120, 186, 4, 1.5), k); b += hema(150, 110, 22, 30, k, 2); if (k > 0.1) b += arrow(60, 196, 60, f1(176 - 10 * k), '#ff9a8a'); }
    if (m === 'acetabulum') { femL = ` transform="translate(${f1(8 * k)} ${f1(-2 * k)})"`; cracks = crack(zig(62, 104, 102, 150, 7, 2), k) + crack(zig(104, 116, 92, 150, 5, 2), k); b += hema(104, 132, 12, 18, k, 7); }
    if (m === 'sacral') cracks = crack(zig(151, 58, 155, 122, 8, 1.6), k) + crack(zig(169, 58, 165, 122, 8, 1.6), k) + crack(zig(152, 88, 168, 88, 4, 1.2), k);
    b += side(-1, L, femL) + side(1, R) + sym + `<g>${cracks}</g>`;
    b += lab(160, 20, 'L5', 'middle', C.mute) + lab(160, 146, 'Sacrum', 'middle', C.mute) + lab(84, 64, 'Ilium', 'middle', '#5a4630') + lab(236, 64, 'Ilium', 'middle', '#5a4630') + lab(8, 196, 'Right', 'start', C.mute) + lab(312, 196, 'Left', 'end', C.mute);
    b += m === 'apc' && k > 0.35 ? lab(160, 196, 'Symphysis gap', 'middle', '#ff9a8a') : lab(160, 196, 'Pubic symphysis', 'middle', C.mute);
    const T = {lc:['Lateral compression pelvic fracture', 'A side impact pushes one half of the pelvis inward. The pubic rami break at the front and the sacrum is crushed at the back. The ring gets smaller, so bleeding is usually less than in open-book injuries. Many are stable enough for protected walking; unstable ones are fixed surgically.'],
      apc:['Open-book (APC) pelvic fracture', 'A front-to-back crush springs the pelvis open like a book: the pubic symphysis separates and the front of the sacroiliac joints tears. The pelvis holds more blood and torn veins at the back bleed heavily, so a pelvic binder at the level of the greater trochanters is applied early to close the book.'],
      vs:['Vertical shear pelvic fracture', 'A fall from height onto one leg drives that half of the pelvis straight up, tearing through the back (sacrum or sacroiliac joint) and the front (pubic rami). It is completely unstable and bleeds heavily: binder, traction on that leg, then surgical fixation.'],
      acetabulum:['Acetabular fracture (hip socket)', 'A blow along the thigh bone (knee into the dashboard, or a fall onto the side of the hip) drives the femoral head into the socket and breaks it. A step in the joint surface leads to arthritis, so displaced fractures are usually fixed with plates and screws.'],
      sacral:['Sacral insufficiency fracture', 'In osteoporotic bone, ordinary standing load cracks both sides of the sacrum, often joined by a horizontal line (an H shape, the "Honda sign" on a bone scan). Nothing moves, so it is easy to miss on X-ray. Treated with pain relief, walking as tolerated and bone-strengthening treatment.']}[m];
    return {title:T[0], cap0:'The pelvis from the front: a ring made of the two hip bones and the sacrum, joined at the back by the sacroiliac joints and at the front by the pubic symphysis. The hip sockets hold the heads of the femurs.', cap:T[1], b};
  },
  lc(k) { return AX._pelvis(k, 'lc'); }, apc(k) { return AX._pelvis(k, 'apc'); }, vs(k) { return AX._pelvis(k, 'vs'); }, acetabulum(k) { return AX._pelvis(k, 'acetabulum'); }, sacral(k) { return AX._pelvis(k, 'sacral'); },
  _face(k, m) { // the face from the front; the patient's right is on the left of the picture
    const SK = 'M160 4 C112 4 86 26 84 60 C82 84 88 100 96 112 C100 124 104 134 112 140 L208 140 C216 134 220 124 224 112 C232 100 238 84 236 60 C234 26 208 4 160 4Z';
    const ZY = 'M92 86 Q104 80 116 90 L122 110 Q110 118 98 114 Q86 102 92 86Z';
    const JAW = 'M98 114 L110 112 L116 146 L204 146 L210 112 L222 114 L218 150 C214 176 196 194 160 196 C124 194 106 176 102 150Z';
    const teeth = (y, h) => { let s = ''; for (let x = 126; x < 194; x += 8.5) s += `<rect x="${f1(x)}" y="${y}" width="7.5" height="${h}" rx="2" fill="#f4f1e6" stroke="#c9bfa6" stroke-width="0.6"/>`; return s; };
    const orbit = (x) => `<path d="${ell(x, 72, 21, 18)}" fill="#1d1416"/>`;
    const nose = 'M160 92 C150 100 147 114 150 124 Q160 130 170 124 C173 114 170 100 160 92Z', NB = 'M153 76 L167 76 L169 94 L160 91 L151 94Z';
    let mid = '', b = '', jaw = bshape(JAW) + teeth(147, 9), zyL = bshape(ZY), nb = bshape(NB), eye = '';
    if (m === 'mandible') { const id = 'mj' + (++uid);
      jaw = `<clipPath id="${id}a"><path d="M0 0 L139 0 L135 200 L0 200Z"/></clipPath><clipPath id="${id}b"><path d="M139 0 L320 0 L320 140 L211 140 L215 200 L135 200Z"/></clipPath><clipPath id="${id}c"><path d="M211 140 L320 140 L320 200 L215 200Z"/></clipPath>`;
      const J = bshape(JAW) + teeth(147, 9); jaw += `<g clip-path="url(#${id}a)">${J}</g><g clip-path="url(#${id}c)">${J}</g><g transform="translate(${f1(2 * k)} ${f1(7 * k)}) rotate(${f1(4 * k)} 175 170)"><g clip-path="url(#${id}b)">${J}</g></g>`;
      b += crack(zig(139, 146, 135, 194, 6, 2), k) + crack(zig(211, 140, 215, 162, 4, 1.5), k) + hema(138, 176, 12, 14, k, 2) + hema(214, 154, 10, 12, k, 5); }
    if (m === 'orbital') { eye = `<g transform="translate(0 ${f1(4 * k)})"><path d="${circ(128, 72, 12)}" fill="#f4f0ea"/><path d="${circ(130, 73, 4.5)}" fill="#4a6fc4"/><path d="${circ(130, 73, 2)}" fill="#111"/></g>`;
      b += `<path d="${ell(126, 110, 18, 11)}" fill="#2a2024" stroke="#8b7a6a" stroke-dasharray="3 2"/>` + crack(zig(108, 90, 146, 90, 6, 1.5), k);
      if (k > 0.1) b += `<path d="M118 90 Q${f1(112 - 2 * k)} ${f1(96 + 10 * k)} 124 ${f1(98 + 14 * k)} Q${f1(136 + 2 * k)} ${f1(96 + 10 * k)} 132 90Z" fill="#e8c36a" opacity="0.9"/><path d="M124 86 L124 ${f1(96 + 12 * k)}" stroke="${C.muscle}" stroke-width="3"/>`;
      eye += `<path d="${circ(192, 72, 12)}" fill="#f4f0ea"/><path d="${circ(190, 73, 4.5)}" fill="#4a6fc4"/><path d="${circ(190, 73, 2)}" fill="#111"/>`; }
    if (m === 'nasal') { nb = `<g transform="translate(${f1(6 * k)} ${f1(k)}) rotate(${f1(12 * k)} 160 78)">${bshape(NB)}</g>`; b += crack(zig(151, 82, 169, 82, 4, 1.2), k) + hema(160, 104, 12, 14, k, 4); }
    if (m === 'zygoma') { zyL = `<g transform="translate(${f1(5 * k)} ${f1(5 * k)}) rotate(${f1(-6 * k)} 104 100)">${bshape(ZY)}<path d="M92 100 L70 106" stroke="#b49c6e" stroke-width="6" stroke-linecap="round"/></g>`;
      b += crack(zig(94, 84, 104, 82, 3, 1.2), k) + crack(zig(116, 90, 124, 108, 4, 1.2), k) + crack(zig(100, 114, 118, 116, 3, 1.2), k) + hema(106, 100, 18, 16, k, 3); }
    if (m === 'lefort') { mid = `<g opacity="${f1(Math.min(1, k * 2))}"><path d="M104 128 L216 128" stroke="#ff9a8a" stroke-width="2.4" stroke-dasharray="5 3"/><path d="M98 124 L114 98 L140 92 L150 78 L170 78 L180 92 L206 98 L222 124" stroke="#f0c94a" stroke-width="2.4" fill="none" stroke-dasharray="5 3"/><path d="M86 68 L108 62 L150 70 L170 70 L212 62 L234 68" stroke="#7fc7ae" stroke-width="2.4" fill="none" stroke-dasharray="5 3"/></g>`;
      if (k > 0.3) mid += lab(316, 132, 'I', 'end', '#ff9a8a') + lab(236, 104, 'II', 'start', '#f0c94a') + lab(240, 64, 'III', 'start', '#7fc7ae'); }
    b = bshape(SK) + orbit(128) + orbit(192) + `<path d="${nose}" fill="#1d1416"/>` + `<g transform="translate(0 ${m === 'lefort' ? f1(4 * k) : 0})">${teeth(132, 10)}</g>` + `<g transform="translate(320 0) scale(-1 1)">${bshape(ZY)}</g>` + zyL + nb + eye + jaw + b + mid;
    b += lab(214, 46, 'Orbit', 'middle', '#5a4630');
    const T = {mandible:['Mandible fracture', 'The jaw and skull form a ring, so the jaw usually breaks in two places: here the front (parasymphysis) and the opposite angle. Chewing muscles pull the middle piece down and back, so the teeth no longer meet. Treated by wiring the teeth together or with small plates; a break through a tooth socket is an open fracture and needs antibiotics.'],
      orbital:['Orbital floor (blowout) fracture', 'A blow from something bigger than the eye socket (a fist or ball) raises the pressure inside it and blows out the thin floor into the maxillary sinus. Fat and the inferior rectus muscle can sag through and get trapped (the "teardrop" sign), causing double vision on looking up and a sunken eye. A trapped muscle in a child is an emergency.'],
      lefort:['Le Fort fractures of the mid-face', 'High-energy blows separate the mid-face from the skull along three classic lines. Le Fort I (low): the tooth-bearing upper jaw floats. Le Fort II (pyramid): the upper jaw and nose move as one piece. Le Fort III (high): the whole face separates from the skull. Airway, bleeding and spinal fluid leaking from the nose come first.'],
      nasal:['Nasal bone fracture', 'A blow from the side breaks the thin nasal bones and pushes them across. Look inside the nose for a septal hematoma (a purple swelling), which must be drained to save the cartilage. Swelling hides the shape, so any straightening is usually done after the swelling settles, within about two weeks.'],
      zygoma:['Zygomaticomaxillary complex (tripod) fracture', 'A blow to the cheek breaks the cheekbone free at its connections (beside the eye, below the eye, along the arch and inside the mouth) and pushes it in and down. The cheek flattens, the cheek and upper lip can go numb (infraorbital nerve) and eye movement can be caught. Displaced ones are fixed with small plates.']}[m];
    return {title:T[0], cap0:'The facial skeleton from the front: eye sockets (orbits), nasal bones, cheekbones (zygomas), the upper jaw (maxilla) and the lower jaw (mandible).', cap:T[1], b};
  },
  mandible(k) { return AX._face(k, 'mandible'); }, orbital(k) { return AX._face(k, 'orbital'); }, lefort(k) { return AX._face(k, 'lefort'); }, nasal(k) { return AX._face(k, 'nasal'); }, zygoma(k) { return AX._face(k, 'zygoma'); },
  ribs(k) { return AX._ribs(k, false); }, flail(k) { return AX._ribs(k, true); },
  _ribs(k, flail) { // cross-section of the chest at one level, front at the top; breathing in
    const cx = 160, cy = 106, RX = 128, RY = 74; const P = (a, s = 1) => [f1(cx + RX * s * Math.cos(a)), f1(cy + RY * s * Math.sin(a))];
    const arc = (a0, a1, s = 1) => { let d = ''; for (let i = 0; i <= 24; i++) { const [x, y] = P(a0 + (a1 - a0) * i / 24, s); d += `${i ? 'L' : 'M'}${x} ${y} `; } return d; };
    const D = Math.PI / 180, br = 0.6 + 0.4 * Math.sin(Math.min(1, k * 1.2) * Math.PI * 2.5) ** 2; const ex = flail ? 1 + 0.06 * k * br : 1;
    let b = `<path d="${arc(0, 360 * D, 1.07 * ex)}Z" fill="#c98f7a" opacity="0.35"/>`; // skin and chest wall muscle
    b += `<path d="${ell(112, 104, 50, 50)}" fill="#e7a3a6" opacity="0.55"/><path d="${ell(212, 104, 50, 50)}" fill="#e7a3a6" opacity="0.55"/>` + lab(212, 108, 'Lung', 'middle', '#5a2a30') + lab(104, 108, 'Lung', 'middle', '#5a2a30');
    b += `<path d="${ell(160, 92, 22, 26)}" fill="url(#gMuscle)" opacity="0.7"/>` + lab(160, 96, 'Heart', 'middle', '#f3d7cf');
    b += bshape(ell(160, 174, 16, 14)) + bshape('M150 22 L170 22 L170 36 L150 36Z');
    const segA = 150 * D, segB = 214 * D; // loose part on the right side of the patient (left of the picture)
    if (!flail) { b += `<g transform="scale(1)">${band(arc(-82 * D, 262 * D), 8)}</g>` + crack(zig(...P(200 * D, 0.93), ...P(200 * D, 1.07), 3, 1.2), k) + crack(zig(...P(160 * D, 0.93), ...P(160 * D, 1.07), 3, 1.2), k * 0.9) + hema(...P(180 * D, 0.82).map(Number), 18, 22, k, 4);
      b += lab(4, 196, 'Bruised lung under the breaks', 'start', '#ff9a8a') + lab(160, 16, 'Front (breastbone)', 'middle', C.mute) + lab(316, 196, 'Spine at the back', 'end', C.mute);
      return {title:'Rib fractures (cross-section of the chest)', cap0:'A slice across the chest seen from below, front at the top: each rib curves from the spine at the back to the breastbone at the front, around the lungs and heart.', cap:'A blow to the chest wall cracks one or more ribs, usually at the side where the curve is sharpest. The danger is not the bone but what lies under it: pain stops deep breathing and coughing, which leads to pneumonia, and the lung beneath can be bruised or punctured (pneumothorax). Good pain relief and deep breathing are the treatment.', b}; }
    const inw = 16 * k * br; const mid = (segA + segB) / 2; const dx = f1(Math.cos(mid) * -inw), dy = f1(Math.sin(mid) * -inw * 0.6);
    b += `<g transform="translate(${f1(cx)} ${f1(cy)}) scale(${f1(ex * 100) / 100}) translate(${-cx} ${-cy})">${band(arc(-82 * D, segA - 2 * D), 8)}${band(arc(segB + 2 * D, 262 * D), 8)}</g>`;
    b += `<g transform="translate(${dx} ${dy})">${band(arc(segA + 3 * D, segB - 3 * D), 8)}</g>` + crack(zig(...P(segA, 0.92), ...P(segA, 1.08), 3, 1.2), k) + crack(zig(...P(segB, 0.92), ...P(segB, 1.08), 3, 1.2), k) + hema(...P(mid, 0.8).map(Number), 16, 24, k, 4);
    if (k > 0.2) { b += arrow(...P(mid, 1.22).map(Number), ...P(mid, 1.04).map(Number), '#ff9a8a'); for (const a of [300, 30, 90]) b += arrow(...P(a * D, 1.1).map(Number), ...P(a * D, 1.24).map(Number), '#7fc7ae'); }
    b += lab(160, 16, 'Front (breastbone)', 'middle', C.mute) + lab(160, 198, 'Spine', 'middle', C.mute) + lab(316, 196, 'Chest expands', 'end', '#7fc7ae') + lab(4, 196, 'Loose segment sucked in', 'start', '#ff9a8a');
    return {title:'Flail chest (cross-section of the chest)', cap0:'A slice across the chest seen from below, front at the top: each rib curves from the spine at the back to the breastbone at the front, around the lungs and heart.', cap:'Three or more neighboring ribs each broken in two places leave a loose segment of chest wall. When the patient breathes in, the rest of the chest expands but the loose segment is sucked inward (paradoxical movement). The bruised lung underneath causes most of the low oxygen, so treatment is strong pain relief (often an epidural or nerve block), oxygen and ventilation if needed; some segments are fixed with plates.', b};
  },
  sternum(k) { // side view, front on the left, heart behind
    let b = `<path d="M150 70 C190 50 270 60 290 110 C304 150 270 196 220 198 C176 200 146 170 142 130 C140 104 140 84 150 70Z" fill="url(#gMuscle)" opacity="0.75"/>`;
    for (let i = 0; i < 7; i++) { const y = 22 + i * 25; b += `<path d="M104 ${y} Q150 ${y + 4} 200 ${y + 20}" stroke="${C.cart}" stroke-width="5" fill="none" opacity="0.5"/><path d="M200 ${y + 20} Q260 ${y + 40} 318 ${y + 34}" stroke="#d9cdb0" stroke-width="6" fill="none" opacity="0.45"/>`; }
    const up = 'M86 12 Q100 8 108 14 L106 100 L84 100 L82 20 Q82 14 86 12Z', lo = 'M84 102 L106 102 L104 172 Q100 180 94 180 Q86 178 84 170Z';
    b += bshape(up) + `<g transform="translate(${f1(9 * k)} ${f1(2 * k)}) rotate(${f1(3 * k)} 95 102)">${bshape(lo)}${bshape('M90 182 L100 182 L98 196 L93 196Z')}</g>` + crack(zig(82, 101, 108, 101, 4, 1.5), k) + hema(102, 104, 14, 14, k, 3);
    if (k > 0.15) b += arrow(30, 100, f1(60 + 10 * k), 100, '#ff9a8a');
    b += lab(78, 60, 'Sternum', 'end') + lab(230, 140, 'Heart', 'middle', '#f3d7cf') + lab(250, 20, 'Ribs', 'middle', C.mute) + lab(8, 196, 'Front', 'start', C.mute) + (k > 0.4 ? lab(160, 196, 'Check for heart bruising', 'middle', '#ff9a8a') : '');
    return {title:'Sternal fracture', cap0:'Side view of the breastbone with the heart directly behind it and the ribs curving back.', cap:'A direct blow to the front of the chest (steering wheel or seatbelt) breaks the body of the sternum and the lower piece can be pushed backward. Most heal with pain relief, but the same force can bruise the heart, so get an EKG and troponin and look for spine injury.', b};
  },
  scapula(k) { // the shoulder blade from behind
    const BODY = 'M100 40 L214 32 Q232 34 236 50 L238 74 Q206 128 136 188 Q122 192 120 178 Q104 120 100 40Z';
    let b = `<path d="${circ(272, 70, 22)}" fill="url(#gBone)" opacity="0.5"/>` + `<path d="M100 40 L214 32 L238 74 Q206 128 136 188 Q104 120 100 40Z" fill="url(#gMuscle)" opacity="0.35" transform="translate(-6 4) scale(1.04)"/>`;
    const id = 'sc' + (++uid);
    b += `<clipPath id="${id}a"><path d="M0 0 L320 0 L320 104 L0 126Z"/></clipPath><clipPath id="${id}b"><path d="M0 126 L320 104 L320 200 L0 200Z"/></clipPath>`;
    const S = bshape(BODY) + bshape(ell(244, 66, 7, 17)) + band('M104 72 Q170 52 252 42', 8) + bshape('M244 34 L274 36 Q282 44 274 52 L248 54Z');
    b += `<g clip-path="url(#${id}a)">${S}</g><g transform="translate(${f1(3 * k)} ${f1(6 * k)}) rotate(${f1(3 * k)} 160 116)"><g clip-path="url(#${id}b)">${S}</g></g>` + crack(zig(102, 126, 210, 108, 9, 2.4), k) + crack(zig(150, 118, 160, 146, 4, 2), k * 0.8) + hema(156, 118, 30, 16, k, 6);
    b += lab(150, 54, 'Spine of scapula', 'middle', '#5a4630') + lab(270, 26, 'Acromion', 'middle', C.mute) + lab(258, 104, 'Socket (glenoid)', 'start', C.mute) + lab(8, 196, 'Spine side', 'start', C.mute);
    return {title:'Scapula body fracture', cap0:'The shoulder blade from behind: a thin plate of bone wrapped in thick muscle, with the spine and acromion on top and the socket (glenoid) at the outer corner.', cap:'Breaking the shoulder blade takes a big direct blow (a high-speed crash or a fall from height), so look for rib fractures, lung bruising or a pneumothorax. The thick muscles hold the pieces, so most body fractures heal in a sling with early movement.', b};
  },
};
export function axial(t, o) {
  const tx = o.tx || new Set(); const held = ['reduce', 'screws', 'plate', 'rods', 'exfix', 'traction', 'harness', 'kwire'].some(x => tx.has(x));
  const k = sm(0.1, 0.9, t) * (held ? 0.2 : 1); const r = (AX[o.mode] || AX.c1)(k);
  return {svg:wrap(`<rect width="${W}" height="${H}" fill="url(#gSoft)"/>` + r.b + ttl(r.title), 'axial'), cap:t < 0.05 ? r.cap0 : r.cap};
}

setup({W, H, C, sm, f1, lab, rnd, ttl, arrow, wrap, blob, bone, physis, joint});
// a case can bring its own title and caption (closeups.js)
const told = fn => (t, o = {}) => { const r = fn(o.soft ? t * 0.35 : t, o);
  if (o.heel) r.svg = r.svg.replace('Patellar tendon', o.heel === 2 ? 'Forearm flexor tendon' : 'Achilles tendon').replace('Tibial tubercle', o.heel === 2 ? 'Inner side of elbow' : 'Back of the heel');
  if (o.chalk) r.svg = r.svg.replace('</svg>', `<path d="${blob(160, 104, 40 * t + 1, 20 * t + 1, 11)}" fill="#fbfaf4" stroke="#cfc8b0"/></svg>`);
  if (o.title && !/^(bonex|xjoint|layers|column|aai|cordx|pataxial)$/.test(fn.name)) { const n = ttl(o.title), i = r.svg.indexOf('<rect x="2" y="2" width="'); if (i > 0) { const j = r.svg.indexOf('</text>', i) + 7; r.svg = r.svg.slice(0, i) + n + r.svg.slice(j); } } if (o.cap && t >= 0.05 && !(fn.name === 'pataxial')) r.cap = o.cap; return r; };
export const KINDS = Object.fromEntries(Object.entries({fracture, bone, muscle, collagen, joint, compartment, nerve, spine, physis, axial, ...EXTRA}).map(([k, f]) => [k, told(f)]));
export const MODE_N = {dislocation:'Dislocation', effusion:'Joint fluid', blood:'Bleeding in joint', pus:'Infected joint', crystal:'Crystals', arthritis:'Cartilage wear', bursa:'Bursa', synovitis:'Joint lining', fracture:'Inside the bone', osteoporosis:'Bone density', bruise:'Bone bruise', infarct:'Dead bone', tumor:'Bone tumor', infection:'Bone infection', tear:'Muscle fibers tearing', swell:'Muscle swelling', atrophy:'Muscle wasting', necrosis:'Muscle breakdown', inflame:'Inflamed tissue', wedge:'Vertebra', burst:'Burst vertebra', chance:'Spine pulled apart', disc:'Disc and nerve root', listhesis:'Slipped vertebra', facet:'Facet dislocation', stenosis:'Narrow canal', scfe:'Growth plate slip', salter:'Growth plate', apophysis:'Growth center'};
export const NAMES = {fracture:'Fracture type', bone:'Inside the bone', muscle:'Muscle fibers', collagen:'Tendon or ligament fibers', joint:'Joint close-up', compartment:'Compartment pressure', nerve:'Nerve', spine:'Spine close-up', physis:'Growth plate', axial:'Fracture close-up'};

// Pick the close-ups that explain a scenario
export const tabName = x => x.o.tab ? x.o.tab : EXTRA_NAMES[x.k] && !MODE_N[x.o.mode] ? EXTRA_NAMES[x.k] : x.k === 'axial' ? 'Fracture close-up' : x.k === 'fracture' ? 'Fracture type' : x.k === 'collagen' ? (x.o.kind === 'ligament' ? 'Ligament fibers' : 'Tendon fibers') : (MODE_N[x.o.mode] || NAMES[x.k]);
export function insetsFor(s) {
  const out = []; const add = (k, o = {}) => { if (!out.some(x => x.k === k && x.o.mode === o.mode)) out.push({k, o}); };
  const fx = s.fx || []; const id = s.id || ''; const txt = (s.t + ' ' + (s.syn || '')).toLowerCase();
  const AXID = {'pelvis-apc':'apc', 'pelvis-vs':'vs', lefort:'lefort', nasal:'nasal', zygoma:'zygoma', 'orbital-floor':'orbital', mandible:'mandible', sternal:'sternum', 'scapula-body':'scapula', acetabulum:'acetabulum', 'pelvis-lc':'lc', 'sacral-insufficiency':'sacral', jefferson:'c1', odontoid:'odontoid', hangman:'hangman', 'clay-shoveler':'spinous', 'rib-fractures':'ribs', 'flail-chest':'flail'};
  const axm = bone => AXID[id] || (/atlas/.test(bone) ? 'c1' : /axis/.test(bone) ? 'odontoid' : /hip bone/.test(bone) ? 'lc' : /sacrum/.test(bone) ? 'sacral' : /rib$/.test(bone) ? 'ribs' : /sternum/.test(bone) ? 'sternum' : /scapula/.test(bone) ? 'scapula' : /mandible/.test(bone) ? 'mandible' : /maxilla|zygomatic|nasal bone/.test(bone) ? 'orbital' : null);
  if (AXID[id]) add('axial', {mode:AXID[id]});
  const PAT = {'tibial-plateau':'split2', 'fifth-mt-avulsion':'avulsion', 'metatarsal-stress':'stress', 'radial-head':'split2'};
  if (/salter|scfe|osgood|sever|apophys/.test(id + txt)) add('physis', {mode:/scfe|slipped/.test(id + txt) ? 'scfe' : /osgood|sever|apophys/.test(id + txt) ? 'apophysis' : 'salter'});
  for (const e of fx) {
    if (e.fr) { const ang = e.ang ? e.ang[0] : 0; const am = axm(e.fr); const pat = PAT[id] || e.p || 'transverse';
      if (am) add('axial', {mode:am}); else if (!/salter|scfe/.test(id)) add('fracture', {bone:e.fr, f:e.f, scn:id, pattern:pat, d:pat === 'stress' ? {} : e.d || {}, ang:pat === 'stress' ? 0 : ang, angSign:e.ang && /post|down|med/.test(e.ang[1]) ? 1 : -1});
      if (!/scfe/.test(id)) add('bone', {mode:'fracture'}); }
    else if (e.dis) { if (/vertebra|atlas|axis/.test(e.dis)) add('spine', {mode:/spondylolisthesis/.test(id) ? 'listhesis' : 'facet'}); else if (s.k === 'dislocation' || s.k2?.includes('dislocation')) add('joint', {mode:'dislocation'}); }
    else if (e.wedge) add('spine', {mode:e.burst ? 'burst' : e.chance ? 'chance' : 'wedge'});
    else if (e.lig) { const g = Math.max(...Object.values(e.lig)); add('collagen', {kind:'ligament', grade:g}); }
    else if (e.tear) { const isT = /tendon|tendo/.test(e.tear) || s.k === 'tendon'; if (isT) add('collagen', {kind:'tendon', grade:e.partial ? 2 : 3}); else add('muscle', {mode:'tear', grade:e.partial ? 2 : 3}); }
    else if (e.swell) add(s.k === 'compartment' || /compartment|crush/.test(id) ? 'compartment' : 'muscle', {mode:e.a < 0 ? 'atrophy' : /rhabdo|crush|necro/.test(id + txt) ? 'necrosis' : 'swell'});
    else if (e.col) add(/tendin|tendon|epicondyl|fasci|bursitis|tenosyn/.test(txt) ? 'collagen' : 'muscle', /tendin|tendon|epicondyl|fasci|tenosyn/.test(txt) ? {kind:'tendon', grade:1} : {mode:/hyperthermia|nms|rhabdo/.test(id) ? 'necrosis' : 'inflame'});
    else if (e.nv) add('nerve');
    else if (e.mark) {
      const m = e.k;
      if (m === 'effusion') add('joint', {mode:/rheumat|ra-|synov/.test(id + txt) ? 'synovitis' : /hemo|hemo/.test(txt) ? 'blood' : 'effusion'});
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
  if (out.some(x => x.k === 'axial')) for (let i = out.length - 1; i >= 0; i--) if (out[i].k === 'bone' && out[i].o.mode === 'bruise' || out[i].k === 'muscle' && out[i].o.mode === 'inflame') out.splice(i, 1);
  if (!out.length) add(/spine/.test(s.r) ? 'spine' : 'muscle', /spine/.test(s.r) ? {mode:'disc'} : {mode:'inflame'});
  return applyClose(id, out);
}
// colour key for each close-up: [colour, name]
export function insetKey(k, o = {}) {
  if (EXTRA[k]) return extraKey(k, o);
  const m = o.mode || ''; const tx = o.tx || new Set(); const out = [];
  const A = (...x) => out.push(...x);
  const BONE = ['#f3e8cc', 'Compact bone (cortex)'], SPONGY = ['#e8d9b4', 'Spongy bone'], MAR = ['#a8402f', 'Red marrow'], YMAR = ['#d29454', 'Yellow (fatty) marrow'], CART = ['#bfe0ea', 'Cartilage'], BLOOD = [C.blood, 'Blood or hematoma'];
  if (k === 'fracture') { A(BONE, SPONGY, YMAR, BLOOD); if (['plate', 'nail', 'screws', 'kwire', 'exfix'].some(x => tx.has(x))) A(['#c9ced6', 'Metal implant']); if (tx.has('cast')) A(['#4d86d1', 'Cast']); if (tx.has('splint')) A(['#e9e2d2', 'Splint']); }
  else if (k === 'bone') { A(BONE, SPONGY, MAR, ['#e3a08a', 'Periosteum (outer lining)']);
    if (m === 'bruise') A(BLOOD); if (m === 'infarct') A([C.dead, 'Dead bone']); if (m === 'tumor') A([C.tumor, 'Tumor']); if (m === 'infection') A([C.pus, 'Pus'], BLOOD); if (m === 'fracture') A([C.callus, 'Healing callus']); }
  else if (k === 'muscle') { A(['#c24a3e', 'Muscle fibers'], ['#f7ecd3', 'Connective tissue sheath'], [C.art, 'Capillaries'], ['#5a2a7a', 'Nuclei']);
    if (m === 'tear') A(BLOOD); if (m === 'swell') A(['#6aa6d6', 'Leaked fluid (edema)']); if (m === 'necrosis') A(['#7a5a50', 'Dead fibers']); if (m === 'inflame') A(['#ff6a3d', 'Inflammation']); }
  else if (k === 'collagen') A(['#f7f1e2', 'Collagen fibers'], ['#d9ccb0', 'Fiber bundles (fascicles)'], [C.art, 'Blood vessels'], ...(o.grade ? [BLOOD] : []));
  else if (k === 'joint') { A(BONE, CART, ['#e9dcc8', 'Joint capsule'], ['#e48f7a', 'Joint lining (synovium)']);
    ({effusion:[[C.fluid, 'Joint fluid (effusion)']], blood:[BLOOD], pus:[[C.pus, 'Pus']], crystal:[['#f6f2ff', 'Crystals']], bursa:[['#6a9fd6', 'Inflamed bursa']], arthritis:[['#9fb7bf', 'Worn cartilage'], ['#d8c79f', 'Bone spurs']], synovitis:[['#d65a4c', 'Swollen joint lining']]}[m] || []).forEach(x => A(x)); }
  else if (k === 'compartment') A(['#d9cbbd', 'Skin'], ['#f2dc9a', 'Fat under the skin'], [C.muscle, 'Muscle'], ['#efe6d6', 'Fascia (white lines, cannot stretch)'], BONE, [C.art, 'Artery'], [C.vein, 'Vein'], [C.nerve, 'Nerve']);
  else if (k === 'nerve') A([C.nerve, 'Nerve fibers (axons)'], ['#fffdf5', 'Myelin'], ['#efe6cf', 'Sheath'], [C.art, 'Blood vessels']);
  else if (k === 'spine') { A(['#efe3c4', 'Vertebra'], ['#c7d9dd', 'Disc (outer ring)'], ['#9ec4d2', 'Disc center (nucleus)'], ['#3f5a70', 'Spinal fluid (CSF)'], [C.nerve, 'Nerves (cauda equina)']);
    if (/burst|wedge|chance/.test(m)) A(BLOOD); if (tx.has('kypho')) A(['#f6f5ef', 'Bone cement']); if (tx.has('rods')) A(['#c9ced6', 'Screws and rods']); }
  else if (k === 'axial') { A(['#efe3c4', 'Bone'], BLOOD); if (/c1|odontoid|hangman|spinous/.test(m)) A(['#f3e3a0', 'Spinal cord'], ['#3f5a70', 'Spinal fluid (CSF)']); if (m === 'c1') A([C.tendon, 'Transverse ligament']); if (/odontoid|hangman|spinous/.test(m)) A(['#c7d9dd', 'Disc']); if (/lc|apc|vs|acetabulum|sacral/.test(m)) A(['#bfe0ea', 'Joint cartilage']); if (m === 'orbital') A(['#e8c36a', 'Orbital fat'], [C.muscle, 'Eye muscle (inferior rectus)']); if (/spinous|scapula/.test(m)) A([C.muscle, 'Muscle']); if (/ribs|flail/.test(m)) A(['#e7a3a6', 'Lung'], [C.muscle, 'Heart']); if (m === 'sternum') A([C.muscle, 'Heart']); }
  else if (k === 'physis') A(BONE, SPONGY, ['#7fbfd3', 'Growth plate (physis)'], CART, BLOOD);
  return out;
}
