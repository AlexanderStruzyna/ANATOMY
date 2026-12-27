// surgery/buildkit2.js: picture for built cases (window.SURGCUT). Drawn on a 640 x 360 canvas; returns anchor points.
//   wound(c, o)  the wound of THIS operation cut across, layer by layer, with what lies under it.
//     o.site  belly | neck | sternum | ribs | groin | joint | limb | head | spine  (SURGCUT.site(opId) picks it)
//     o.plan  dashed line of the cut to come (before the operation); otherwise the closed wound with its closure
//     o.pus 'sup' | 'deep', o.hema, o.leak ('gut' | 'csf'), o.join, o.mesh, o.drain, o.implant, o.open (fasciotomy left open)
//   Returns {key: [x, y]} plus L = [[key, name, note]] for the layers of this site, top to bottom, and D = the same for what lies deep.
(() => {
  const TAU = Math.PI * 2;
  const el = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
  const ring = (c, x, y, rx, ry, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.stroke(); };
  const SITE = {thyroid: 'neck', cea: 'neck', acdf: 'neck', trach: 'neck', cric: 'neck', cabg: 'sternum', avr: 'sternum', lobectomy: 'ribs', edt: 'ribs', inguinal: 'groin', tha: 'joint', tka: 'joint', fasc: 'limb', embol: 'limb', ctr: 'limb', sdh: 'head', mening: 'head', hemic: 'head', disc: 'spine', lami: 'spine', tlif: 'spine', corpec: 'neck', cda: 'neck', sifus: 'joint',
    pcf: 'spine', lamplas: 'spine', pcforam: 'spine', harms: 'spine', chiari: 'spine', tmet: 'spine', imen: 'spine', scoli: 'spine', seabs: 'spine', burst: 'spine', kypho: 'spine', cauda: 'spine', scs: 'spine'};
  const site = id => SITE[id] || 'belly';
  // layers: [key, name, height, kind, note]; kinds: skin fat fascia muscle bone ribs perit dura mesh
  const LAY = {
    belly: [['skin', 'Skin', 14, 'skin'], ['fat', 'Fat', 68, 'fat', 'Poorly supplied: where wound infections start.'], ['fascia', 'Fascia (linea alba)', 10, 'fascia', 'The strength layer: it holds the closure.'], ['muscle', 'Rectus muscle', 44, 'muscle'], ['perit', 'Peritoneum', 8, 'perit', 'The lining of the belly cavity.']],
    neck: [['skin', 'Skin', 12, 'skin'], ['fat', 'Fat', 22, 'fat'], ['platysma', 'Platysma', 10, 'muscle', 'A paper-thin muscle; closing it takes tension off the skin.'], ['strap', 'Strap muscles and deep fascia', 30, 'muscle', 'Blood trapped under this layer presses on the windpipe.']],
    sternum: [['skin', 'Skin', 12, 'skin'], ['fat', 'Fat', 30, 'fat'], ['bone', 'Breastbone, split and wired', 46, 'bone', 'Steel wires hold the two halves; it takes 6 to 8 weeks to knit.'], ['peric', 'Pericardium', 8, 'perit']],
    ribs: [['skin', 'Skin', 12, 'skin'], ['fat', 'Fat', 28, 'fat'], ['muscle', 'Chest wall muscles', 40, 'muscle', 'Latissimus and serratus, cut or spread.'], ['ribs', 'Ribs and the muscles between them', 28, 'ribs', 'The nerve and vessels run under each rib.'], ['pleura', 'Pleura', 6, 'perit']],
    groin: [['skin', 'Skin', 12, 'skin'], ['fat', 'Fat (Camper and Scarpa layers)', 50, 'fat'], ['fascia', 'External oblique layer', 9, 'fascia', 'Opened to reach the canal, then closed over the cord.'], ['canal', 'Inguinal canal', 44, 'canal', 'Holds the spermatic cord and three nerves.'], ['floor', 'Floor of the canal', 8, 'perit', 'The weak spot the hernia came through.']],
    joint: [['skin', 'Skin', 12, 'skin'], ['fat', 'Fat', 40, 'fat'], ['fascia', 'Deep fascia', 9, 'fascia', 'The strength layer of the closure.'], ['muscle', 'Muscle', 48, 'muscle'], ['capsule', 'Joint capsule', 9, 'fascia', 'Closed watertight around the new joint.']],
    limb: [['skin', 'Skin', 12, 'skin'], ['fat', 'Fat', 28, 'fat'], ['fascia', 'Deep fascia', 9, 'fascia', 'The unyielding sleeve around each muscle compartment.'], ['muscle', 'Muscle compartment', 96, 'muscle']],
    head: [['skin', 'Scalp', 16, 'skin', 'Bleeds briskly: it has a rich blood supply.'], ['galea', 'Galea', 8, 'fascia', 'The strength layer of scalp closure.'], ['bone', 'Skull with the bone flap', 34, 'bone', 'Held with small titanium plates.'], ['dura', 'Dura', 7, 'dura', 'Closed watertight to keep spinal fluid in.']],
    spine: [['skin', 'Skin', 12, 'skin'], ['fat', 'Fat', 38, 'fat'], ['fascia', 'Lumbar fascia', 9, 'fascia', 'The strength layer of the closure.'], ['muscle', 'Back muscles, moved aside', 70, 'muscle'], ['lamina', 'Bony arch (lamina), opened', 22, 'bone', 'Part removed to free the nerves.']]};
  const COL = {skin: '#d7a98c', fat: '#f0dc9a', fascia: '#f4f1e6', muscle: '#a8473f', bone: '#e9e2cf', ribs: '#7a3a36', perit: '#e6b8c0', dura: '#cfd9ee', canal: '#8a4a44'};
  function layer(c, y, h, kind, o) {
    c.fillStyle = COL[kind]; c.fillRect(0, y, 640, h);
    if (kind === 'fat') for (let i = 0; i < 18; i++) for (let r = 0; r * 26 + 14 < h; r++) el(c, 20 + i * 36 + (r % 2) * 16, y + 13 + r * 26, 19, Math.min(12, h / 2 - 2), '#f6e6b0');
    if (kind === 'muscle') { c.strokeStyle = 'rgba(80,20,20,.45)'; c.lineWidth = 1.5; for (let i = 0; i < 42; i++) { c.beginPath(); c.moveTo(i * 16, y + 2); c.lineTo(i * 16 + 6, y + h - 2); c.stroke(); } }
    if (kind === 'bone') { c.fillStyle = '#cdbf9c'; c.fillRect(0, y + h * 0.3, 640, h * 0.4); for (let i = 0; i < 40; i++) el(c, 8 + i * 16, y + h / 2 + (i % 2 ? 3 : -3), 2.5, 2, '#a8946a'); c.strokeStyle = '#8f8263'; c.lineWidth = 1.5; c.strokeRect(-2, y + 0.75, 644, h - 1.5); }
    if (kind === 'ribs') for (let i = 0; i < 6; i++) { el(c, 50 + i * 108, y + h / 2, 34, h / 2 - 2, '#e9e2cf'); el(c, 50 + i * 108, y + h / 2, 22, h / 2 - 8, '#cdbf9c'); el(c, 50 + i * 108 - 20, y + h - 5, 4, 3, '#c2262e'); el(c, 50 + i * 108 - 8, y + h - 5, 4, 3, '#3a5fb0'); el(c, 50 + i * 108 + 4, y + h - 5, 3, 3, '#e8d24a'); }
    if (kind === 'canal') { el(c, 320, y + h / 2, 120, h / 2 - 4, '#c98d6a'); for (const [dx, col] of [[-50, '#c2262e'], [-20, '#3a5fb0'], [14, '#efe6d2'], [48, '#e8d24a']]) el(c, 320 + dx, y + h / 2, 12, 9, col); }
  }
  function deep(c, s, y, o) {
    c.fillStyle = s === 'head' ? '#2a1a22' : '#3a1418'; c.fillRect(0, y, 640, 360 - y);
    const D = [];
    if (s === 'belly') { for (const [x, yy, rx, ry] of [[130, 272, 70, 44], [300, 292, 80, 48], [480, 270, 74, 44], [560, 332, 60, 34], [60, 340, 60, 30]]) { el(c, x, yy, rx, ry, '#e2a39a'); el(c, x, yy, rx - 12, ry - 12, '#b8706a'); } D.push(['bowel', 'Bowel', '', [480, 270]]);
      if (o.join) { c.strokeStyle = '#d8dde2'; c.lineWidth = 3; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(300, 244); c.lineTo(300, 340); c.stroke(); c.setLineDash([]); D.push(['join', o.plan ? 'Where the join will be' : 'The join', 'Staples or stitches joining two cut ends.', [300, 312]]); } }
    if (s === 'neck') { const ty = y + 78; el(c, 320, ty, 54, 46, '#e8e2d2'); el(c, 320, ty, 40, 33, '#11161c'); for (const d of [-1, 1]) { el(c, 320 + d * 84, ty - 6, 34, 44, o.gone ? '#5a2a2a' : '#b5523a'); el(c, 320 + d * 150, ty + 4, 22, 22, '#c2262e'); el(c, 320 + d * 150, ty + 4, 13, 13, '#7a0f18'); el(c, 320 + d * 200, ty - 2, 28, 20, '#3a5fb0'); c.strokeStyle = '#e8d24a'; c.lineWidth = 3; c.beginPath(); c.arc(320 + d * 58, ty + 40, 4, 0, TAU); c.stroke(); }
      el(c, 320, ty + 74, 44, 16, '#c98d6a'); D.push(['trachea', 'Windpipe', 'Soft rings: a clot beside it can squeeze it shut.', [320, ty]], ['thy', o.gone ? 'Thyroid bed (gland removed)' : 'Thyroid lobe', '', [404, ty - 6]], ['carotid', 'Carotid artery', '', [470, ty + 4]], ['jug', 'Jugular vein', '', [520, ty - 2]], ['rln', 'Voice-box nerve', 'Runs in the groove beside the windpipe.', [262, ty + 40]], ['eso', 'Esophagus', '', [320, ty + 74]]); }
    if (s === 'sternum') { el(c, 320, y + 110, 190, 96, '#e6b8c0'); el(c, 320, y + 112, 176, 86, '#9c2f33'); el(c, 280, y + 100, 60, 40, '#b8454a'); c.strokeStyle = '#e8d6a0'; c.lineWidth = 5; c.beginPath(); c.moveTo(250, y + 70); c.bezierCurveTo(300, y + 96, 350, y + 120, 420, y + 150); c.stroke(); for (const d of [-1, 1]) el(c, 320 + d * 270, y + 100, 80, 110, '#d99a9a');
      D.push(['heart', 'Heart', '', [320, y + 130]], ['graft', o.valve ? 'Coronary artery' : 'Bypass graft on the heart', '', [350, y + 118]], ['lung', 'Lung', '', [590, y + 100]]); }
    if (s === 'ribs') { el(c, 320, y + 140, 330, 120, '#d99a9a'); for (let i = 0; i < 30; i++) el(c, 40 + (i * 53) % 560, y + 60 + (i * 37) % 120, 9, 7, '#c98484'); c.strokeStyle = '#cfd6dc'; c.lineWidth = 4; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(200, y + 70); c.lineTo(330, y + 90); c.stroke(); c.setLineDash([]);
      D.push(['lung', 'Lung', '', [470, y + 130]], ['stline', 'Staple line on the lung', 'Where the lobe was divided; an air leak comes from here.', [265, y + 80]]); }
    if (s === 'groin') { for (const [dx, col, r] of [[-60, '#c2262e', 26], [10, '#3a5fb0', 30]]) { el(c, 320 + dx, y + 70, r, r, col); el(c, 320 + dx, y + 70, r - 9, r - 9, 'rgba(0,0,0,.35)'); } el(c, 150, y + 96, 90, 40, '#e2a39a'); el(c, 150, y + 96, 74, 26, '#b8706a');
      D.push(['fa', 'Femoral artery', '', [260, y + 70]], ['fv', 'Femoral vein', '', [330, y + 70]], ['bowel', 'Bowel, back inside', '', [150, y + 96]]); }
    if (s === 'joint') { c.fillStyle = '#e9e2cf'; c.fillRect(120, y + 40, 400, 130); c.fillStyle = '#cdbf9c'; c.fillRect(150, y + 62, 340, 108); el(c, 320, y + 34, 74, 40, '#c9d2da'); el(c, 320, y + 28, 60, 28, '#eef2f5'); c.fillStyle = '#aeb8c2'; c.fillRect(304, y + 60, 32, 110); c.fillStyle = '#f2f2ea'; c.fillRect(246, y + 6, 148, 10);
      D.push(['implant', 'Metal implant', 'Bacteria on metal form a film that antibiotics cannot clear.', [320, y + 30]], ['stem', 'Stem inside the bone', '', [320, y + 110]], ['bone', 'Bone', '', [180, y + 90]], ['liner', 'Plastic liner', '', [262, y + 11]]); }
    if (s === 'limb') { el(c, 320, y + 100, 60, 46, '#e9e2cf'); el(c, 320, y + 100, 38, 26, '#cdbf9c'); el(c, 180, y + 60, 16, 16, '#c2262e'); el(c, 214, y + 64, 18, 15, '#3a5fb0'); el(c, 198, y + 88, 8, 8, '#e8d24a');
      D.push(['bone', 'Bone', '', [320, y + 100]], ['art', 'Artery', '', [180, y + 60]], ['vein', 'Vein', '', [214, y + 64]], ['nerve', 'Nerve', '', [198, y + 88]]); }
    if (s === 'head') { c.fillStyle = '#e3b9b3'; c.fillRect(0, y, 640, 360 - y); c.strokeStyle = '#b98a86'; c.lineWidth = 5; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 80 - 10, y); c.bezierCurveTo(i * 80 + 10, y + 50, i * 80 - 30, y + 70, i * 80 + 30, y + 110); c.stroke(); } c.fillStyle = '#f1dcd6'; c.fillRect(0, y + 120, 640, 240); el(c, 320, y + 190, 60, 30, '#10161c');
      c.strokeStyle = '#c2262e'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(60, y + 6); c.bezierCurveTo(200, y + 16, 380, y + 2, 600, y + 10); c.stroke();
      D.push(['cortex', 'Brain surface (gray matter)', '', [470, y + 60]], ['white', 'White matter', '', [520, y + 150]], ['vent', 'Ventricle', '', [320, y + 190]], ['cv', 'Surface vessels', '', [200, y + 12]]); }
    if (s === 'spine') { el(c, 320, y + 50, 62, 40, '#cfd9ee'); el(c, 320, y + 50, 50, 30, '#eef2fb'); for (let i = 0; i < 7; i++) el(c, 290 + i * 10, y + 44 + (i % 2) * 12, 3.5, 3.5, '#e8d24a'); c.fillStyle = '#e9e2cf'; c.fillRect(180, y + 104, 280, 80); el(c, 320, y + 104, 140, 24, '#b8c4d2');
      if (o.implant) for (const d of [-1, 1]) { c.strokeStyle = '#aeb8c2'; c.lineWidth = 9; c.beginPath(); c.moveTo(320 + d * 120, y - 14); c.lineTo(320 + d * 70, y + 140); c.stroke(); el(c, 320 + d * 120, y - 14, 12, 12, '#d6dde4'); }
      D.push(['sac', 'Dural sac with the nerve roots', 'A tear here leaks spinal fluid.', [320, y + 50]], ['disc', 'Disc', '', [320, y + 104]], ['body', 'Vertebral body', '', [220, y + 150]], o.implant ? ['screw', 'Pedicle screw', '', [230, y + 60]] : null); }
    return D.filter(Boolean);
  }
  function wound(c, o) {
    const s = LAY[o.site] ? o.site : 'belly', A = {L: [], D: []}; let y = 40;
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360);
    const Y = {};
    for (const [k, n, h, kind, note] of LAY[s]) { layer(c, y, h, kind, o); Y[k] = [y, h]; A[k] = [44 + A.L.length * 38, y + h / 2]; A.L.push([k, n, note || '']); y += h; }
    const cav = y, x = 320, fatK = LAY[s].find(l => l[3] === 'fat'), fat = fatK ? Y[fatK[0]] : [52, 20], strongK = (LAY[s].find(l => ['fascia', 'bone'].includes(l[3]) && l[0] !== 'capsule') || LAY[s][1])[0], st = Y[strongK];
    for (const d of deep(c, s, cav, o)) { A[d[0]] = d[3]; A.D.push([d[0], d[1], d[2]]); }
    if (o.leak === 'gut' && s === 'belly') { el(c, 318, cav + 44, 78, 30, 'rgba(150,120,40,.85)'); el(c, 400, cav + 70, 50, 22, 'rgba(150,120,40,.7)'); for (let i = 0; i < 6; i++) el(c, 290 + i * 22, cav + 38 + (i % 2) * 10, 5, 5, 'rgba(240,240,200,.8)'); A.leak = [350, cav + 44]; }
    if (o.leak === 'csf') { c.fillStyle = 'rgba(150,200,255,.75)'; c.beginPath(); c.moveTo(x - 46, cav + 30); c.bezierCurveTo(x - 90, st[0] + 40, x - 60, st[0] + 14, x - 6, 44); c.lineTo(x + 6, 44); c.bezierCurveTo(x + 60, st[0] + 14, x + 90, st[0] + 40, x + 46, cav + 30); c.fill(); A.leak = [x + 44, st[0] + st[1] + 24]; }
    // the cut and its closure
    if (o.plan) { c.strokeStyle = '#7dffb0'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(x, 28); c.lineTo(x, cav + 4); c.stroke(); c.setLineDash([]); A.cut = [x, (40 + cav) / 2 + 10]; }
    else if (o.open) { c.fillStyle = '#7a2a28'; c.beginPath(); c.moveTo(x - 70, 40); c.lineTo(x + 70, 40); c.lineTo(x + 26, st[0] + st[1]); c.lineTo(x - 26, st[0] + st[1]); c.fill(); el(c, x, st[0] + st[1] + 4, 60, 22, '#b8524a'); c.strokeStyle = '#e8edf0'; c.lineWidth = 2.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - 66 + i * 4, 44 + i * 8); c.lineTo(x + 66 - i * 4, 52 + i * 8); c.stroke(); } A.open = [x, 60]; A.bulge = [x, st[0] + st[1] + 4]; }
    else { c.strokeStyle = '#7a3a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 40); c.lineTo(x, cav); c.stroke();
      if (strongK === 'bone' && s === 'sternum') { for (const d of [-1, 1]) ring(c, x, st[0] + st[1] / 2, 20, st[1] / 2 + 3, '#c9d2da', 3); A.stitch = [x + 22, st[0] + st[1] / 2]; }
      else if (s === 'head') { c.strokeStyle = '#11161c'; c.lineWidth = 3; for (const d of [-150, 150]) { c.beginPath(); c.moveTo(x + d, st[0]); c.lineTo(x + d, st[0] + st[1]); c.stroke(); c.fillStyle = '#c9d2da'; c.fillRect(x + d - 16, st[0] - 3, 32, 6); } A.stitch = [x + 150, st[0]]; A.flap = [x + 60, st[0] + st[1] / 2]; }
      else { ring(c, x, st[0] + st[1] / 2, 12, Math.max(8, st[1] / 2 + 3), '#2f6fe0', 3); A.stitch = [x + 14, st[0] + st[1] / 2]; }
      c.strokeStyle = '#cfd6dc'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 12, 44); c.lineTo(x - 12, 34); c.lineTo(x + 12, 34); c.lineTo(x + 12, 44); c.stroke(); A.staple = [x, 30]; }
    if (o.mesh) { const my = s === 'groin' ? Y.floor[0] - 3 : s === 'belly' ? Y.perit[0] - 3 : cav; c.strokeStyle = '#9fd6ff'; c.lineWidth = 3; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(170, my); c.lineTo(470, my); c.stroke(); c.setLineDash([]); A.mesh = [200, my]; }
    const deepHema = ['neck', 'head', 'spine'].includes(s);
    if (o.hema) { const hy = deepHema ? cav + (s === 'neck' ? 26 : 16) : fat[0] + fat[1] / 2, rx = deepHema ? 150 : 74, ry = deepHema ? (s === 'neck' ? 24 : 18) : Math.min(30, fat[1] / 2 + 6); el(c, x + 6, hy, rx, ry, '#6a0a14'); el(c, x + 6, hy, rx * 0.68, ry * 0.6, '#3a0508'); A.hema = [x + 6 + rx * 0.5, hy]; }
    if (o.pus === 'sup') { const py = fat[0] + fat[1] / 2, ry = Math.min(30, fat[1] / 2 + 4); el(c, x, py, 60, ry, '#d9cf7a'); el(c, x, py, 40, ry * 0.6, '#efe8a8'); c.fillStyle = 'rgba(220,60,50,.55)'; c.fillRect(x - 110, 38, 220, 14); A.pus = [x - 30, py]; A.red = [x - 86, 45]; }
    if (o.pus === 'deep') { const py = s === 'joint' ? cav + 30 : cav + 34; el(c, x - 30, py, 100, 30, '#c9bf6a'); el(c, x - 30, py, 72, 18, '#e8e09a'); el(c, x - 60, py - 8, 9, 7, '#10161c'); el(c, x - 6, py + 6, 7, 5, '#10161c'); c.fillStyle = 'rgba(220,60,50,.4)'; c.fillRect(x - 90, 38, 180, 14); A.pus = [x - 74, py]; A.red = [x - 70, 45]; }
    if (o.drain) { c.strokeStyle = '#e8edf0'; c.lineWidth = 7; c.beginPath(); c.moveTo(540, 18); c.bezierCurveTo(540, 120, 500, cav, 400, cav + 46); c.stroke(); A.drain = [533, 100]; }
    return A;
  }
  window.SURGCUT = {wound, site};
})();
