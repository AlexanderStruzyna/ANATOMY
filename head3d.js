// What the body's skin lacks: ears, hair, brows, lashes and nails, in every simulator that has the BodyParts3D skin.
// The skin in the simulators is a bald mannequin without ears or nails. The original scan holds ears, hair and brows as parts of their own;
// tools/skin/head.py takes from them the ears, where hair grows, how long and which way it is combed, and every hair of the
// brows; the lashes are set along the edges of the lids, the nails on the last bones of fingers and toes (fine/head.bin). The
// colors of lips, cheeks and scalp come from tex/face.webp in the shader of real3d.js, which also gets from here where the skin
// of the body is redder or browner (knuckles, palms, elbows, knees, heels).
// Ears wear the material of the skin itself, so they are see-through, cut, painted and colored with it. Hair is drawn as thin
// ribbons that face the viewer: grown here, in small bites between pictures, from the light net of the scalp. It is only there on
// a skin that is really shown (not on a glass one), and steps aside when a simulator paints a map on the head.
// real3d.js loads this file when a skin is shown for the first time and calls pre() before each picture.
(function () {
  'use strict';
  var W = window, H = W.__r3dHead; if (!H || W.Head3D) return;
  var V = 2, D = null, T = null, SET = {}, earG = null, nailG = null, hairM = null, wispM = null, eyeG = null, eyeM = null, eyeL = null, U = {eye: {value: null}, px: {value: 0}}, grow = [], busy = false, err = null;
  var MANY = H.touch ? 9000 : 26000;                     // hairs on the head

  fetch(H.base + 'fine/head.bin?v=' + V).then(function (r) { if (!r.ok) throw new Error('no head ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then(function (b) {
    var n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, K = {uint16: Uint16Array, int16: Int16Array, uint8: Uint8Array, int8: Int8Array}, k, d = {};
    for (k in h) { var a = new K[h[k][0]](b, o + h[k][1], h[k][2]), s = h[k][3], f; if (s && s.length) { f = new Float32Array(a.length); for (var i = 0; i < a.length; i++) f[i] = s[0][i % 3] + a[i] * s[1][i % 3]; a = f; } else if (s !== 1) a.unit = s; d[k] = a; }
    D = d; H.poke();
  }).catch(function (e) { err = String(e && e.message || e); });

  // ---- ears
  function ears() {
    var n = D.earP.length / 3, g = new T.BufferGeometry(), ax = new Float32Array(n * 4), e = new Float32Array(n).fill(1); for (var i = 0; i < n; i++) ax[i * 4 + 3] = 0.5 + 0.3 * D.earD[i] / 127;
    g.setAttribute('position', new T.BufferAttribute(D.earP, 3)); g.setAttribute('normal', new T.BufferAttribute(D.earN, 3, true)); g.setAttribute('r3dAx', new T.BufferAttribute(ax, 4)); g.setAttribute('r3dT', new T.BufferAttribute(e, 1)); g.setIndex(new T.BufferAttribute(D.earI, 1)); g.computeBoundingSphere(); return g;
  }
  function nails() {                                     // moon, free edge and rim of the nail go to the skin's own shader
    var n = D.nlP.length / 3, one = n / (D.nlM.length / 3), g = new T.BufferGeometry(), p = new Float32Array(n * 3), ax = new Float32Array(n * 4), q = new Float32Array(n * 3), e = new Float32Array(n).fill(2), i, j, m;
    for (i = 0; i < n; i++) { m = Math.floor(i / one) * 3; for (j = 0; j < 3; j++) { p[i * 3 + j] = D.nlM[m + j] / 100 + D.nlP[i * 3 + j] / 10000; } q[i * 3] = D.nlC[i * 3] / 255; q[i * 3 + 1] = D.nlC[i * 3 + 1] / 255; ax[i * 4 + 3] = 0.5 + 0.3 * D.nlC[i * 3 + 2] / 255; }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('r3dAx', new T.BufferAttribute(ax, 4)); g.setAttribute('r3dQ', new T.BufferAttribute(q, 3)); g.setAttribute('r3dT', new T.BufferAttribute(e, 1)); g.setIndex(new T.BufferAttribute(D.nlI, 1)); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
  }
  function eyes() {                                      // for simulators without eyeballs: two balls where the scan has them
    var L = [-2.88, 2.745], n = 40, m = 26, p = [], q = [], uv = [], i, j, k, a, b; for (k = 0; k < 2; k++) for (j = 0; j <= m; j++) for (i = 0; i <= n; i++) { a = i / n * 2 * Math.PI; b = j / m * Math.PI; p.push(L[k] + 1.53 * Math.sin(b) * Math.cos(a), 152.726 + 1.545 * Math.cos(b), 15.893 + 1.64 * Math.sin(b) * Math.sin(a)); uv.push(0.5 + 0.5 * Math.sin(b) * Math.cos(a), 0.5 + 0.5 * Math.cos(b)); if (i < n && j < m) { a = k * (m + 1) * (n + 1) + j * (n + 1) + i; q.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(q); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
  }
  function gaze() {                                      // light mode has no shader for the eye: the front of an eye as a small picture (in it 1 is the width of the ball; a line at `an` from the middle of the gaze is sin(an) / 2 away)
    var c = document.createElement('canvas'), x = c.getContext('2d'), n = 256, r = chance(5), at = 0.5 - 0.0425, i, a, l, g; c.width = c.height = n; x.fillStyle = '#e9e0d8'; x.fillRect(0, 0, n, n);
    g = x.createRadialGradient(n / 2, n * at, n * 0.22, n / 2, n * at, n * 0.5); g.addColorStop(0, 'rgba(190,120,105,0)'); g.addColorStop(1, 'rgba(190,120,105,0.55)'); x.fillStyle = g; x.fillRect(0, 0, n, n);
    x.translate(n / 2, n * at); g = x.createRadialGradient(0, 0, n * 0.075, 0, 0, n * 0.232); g.addColorStop(0, '#8a5c2e'); g.addColorStop(0.55, '#5d3a1c'); g.addColorStop(0.86, '#2b1a0e'); g.addColorStop(1, 'rgba(43,26,14,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, n * 0.232, 0, 7); x.fill();
    for (i = 0; i < 150; i++) { a = r() * 6.2832; l = 0.15 + 0.05 * r(); x.strokeStyle = r() < 0.5 ? 'rgba(190,140,80,0.28)' : 'rgba(30,16,8,0.30)'; x.lineWidth = 0.8 + 0.8 * r(); x.beginPath(); x.moveTo(Math.cos(a) * n * 0.08, Math.sin(a) * n * 0.08); x.lineTo(Math.cos(a + 0.04) * n * l, Math.sin(a + 0.04) * n * l); x.stroke(); }
    x.fillStyle = '#050403'; x.beginPath(); x.arc(0, 0, n * 0.082, 0, 7); x.fill(); x.setTransform(1, 0, 0, 1, 0, 0);
    g = x.createLinearGradient(0, n * 0.27, 0, n * 0.47); g.addColorStop(0, 'rgba(20,8,5,0.8)'); g.addColorStop(1, 'rgba(20,8,5,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n * 0.47);      // the upper lid shades the eye
    var t = new T.CanvasTexture(c); if ('colorSpace' in t) t.colorSpace = 'srgb'; else t.encoding = 3001; t.anisotropy = 4; return t;
  }
  function spots(s) {                                    // to the shader: place, 1 / size squared; blood, brown
    var n = Math.min(H.spots, D.spot.length / 6), i, a = s.uP.value, b = s.uQ.value, d = D.spot; for (i = 0; i < n; i++) { a[i * 4] = d[i * 6] / 100; a[i * 4 + 1] = d[i * 6 + 1] / 100; a[i * 4 + 2] = d[i * 6 + 2] / 100; a[i * 4 + 3] = 1e4 / (d[i * 6 + 3] * d[i * 6 + 3]); b[i * 2] = d[i * 6 + 4] / 100; b[i * 2 + 1] = d[i * 6 + 5] / 100; }
  }
  // whatever else the simulator keeps on the points of its skin (paint, swelling): a point of a nail has it from the nearest skin
  // point, a point of an ear from the eight nearest on the side of the head (not from the walls of the ear canal behind it)
  var OWN = {position: 1, normal: 1, uv: 1, r3dAx: 1, r3dT: 1, r3dQ: 1, r3dK: 1};
  function follow(h, m) {
    var A = h.skin.geometry.attributes, E = m.geometry.attributes, k, i, j, a, e, n = E.position.count;
    for (k in A) {
      if (OWN[k]) continue; a = A[k]; if (!a.array || a.isInterleavedBufferAttribute) continue; e = E[k]; if (e && e.from === a && e.at === a.version) continue;
      if (!m.near) m.near = m === h.ear ? side(h, {array: rest(h), count: A.position.count}, A.normal, E.position.array) : near(h, {array: rest(h), count: A.position.count}, nailG.attributes.position.array); if (!e || e.array.constructor !== a.array.constructor || e.itemSize !== a.itemSize) { e = new T.BufferAttribute(new a.array.constructor(n * a.itemSize), a.itemSize, a.normalized); m.geometry.setAttribute(k, e); }
      var w = m.near.w, l, v; for (i = 0; i < n; i++) for (j = 0; j < a.itemSize; j++) { if (w) { for (v = 0, l = i * 8; l < i * 8 + 8; l++) v += w[l] * a.array[m.near[l] * a.itemSize + j]; } else v = a.array[m.near[i] * a.itemSize + j]; e.array[i * a.itemSize + j] = v; } e.from = a; e.at = a.version; e.needsUpdate = true;
    }
  }
  function side(h, P, N, E) {
    var p = P.array, m = N.array, u = N.normalized ? 127 : 1, L = [[], []], i, j, k, x, y, z, d, n = E.length / 3, out = new Uint32Array(n * 8), w = new Float32Array(n * 8), D = new Float32Array(8);
    for (i = 0; i < P.count; i++) { x = (p[i * 3] - h.o[0]) / h.k; y = (p[i * 3 + 1] - h.o[1]) / h.k; if (y > 145.5 && y < 159 && Math.abs(x) > 5.4 && m[i * N.itemSize] / u * (x < 0 ? -1 : 1) > 0.5) L[x < 0 ? 0 : 1].push(i, x, y, (p[i * 3 + 2] - h.o[2]) / h.k); }
    for (i = 0; i < n; i++) {
      x = E[i * 3]; y = E[i * 3 + 1]; z = E[i * 3 + 2]; var q = L[x < 0 ? 0 : 1], s = 0; D.fill(1e9);
      for (j = 0; j < q.length; j += 4) { d = (q[j + 1] - x) * (q[j + 1] - x) + (q[j + 2] - y) * (q[j + 2] - y) + (q[j + 3] - z) * (q[j + 3] - z); if (d >= D[7]) continue; for (k = 7; k && D[k - 1] > d; k--) { D[k] = D[k - 1]; out[i * 8 + k] = out[i * 8 + k - 1]; } D[k] = d; out[i * 8 + k] = q[j]; }
      for (k = 0; k < 8; k++) s += w[i * 8 + k] = 1 / (D[k] + 0.25); for (k = 0; k < 8; k++) w[i * 8 + k] /= s;
    }
    out.w = w; return out;
  }
  function near(h, P, E) {                               // looked up through boxes of 1 cm
    var p = P.array, s = h.k, o = h.o, B = {}, i, j, b, d, x, y, z, q, X, Y, Z, w, n = E.length / 3, out = new Uint32Array(n), key = function (x, y, z) { return (Math.floor(x) + 64) * 65536 + (Math.floor(y) + 16) * 128 + Math.floor(z) + 32; };
    for (i = 0; i < n; i++) { x = E[i * 3]; y = E[i * 3 + 1]; z = E[i * 3 + 2]; for (X = -1; X < 2; X++) for (Y = -1; Y < 2; Y++) for (Z = -1; Z < 2; Z++) B[key(x + X, y + Y, z + Z)] = B[key(x + X, y + Y, z + Z)] || []; }
    for (i = 0; i < P.count; i++) { x = (p[i * 3] - o[0]) / s; y = (p[i * 3 + 1] - o[1]) / s; z = (p[i * 3 + 2] - o[2]) / s; q = B[key(x, y, z)]; if (q) q.push(i, x, y, z); }
    for (i = 0; i < n; i++) {
      b = 1e9; x = E[i * 3]; y = E[i * 3 + 1]; z = E[i * 3 + 2];
      for (X = -1; X < 2; X++) for (Y = -1; Y < 2; Y++) for (Z = -1; Z < 2; Z++) if ((q = B[key(x + X, y + Y, z + Z)])) for (j = 0; j < q.length; j += 4) { w = q[j + 1] - x; d = w * w; w = q[j + 2] - y; d += w * w; w = q[j + 3] - z; d += w * w; if (d < b) { b = d; out[i] = q[j]; } }
      if (b === 1e9) out[i] = i ? out[i - 1] : 0;
    }
    return out;
  }

  // ---- going along: a simulator may bend an arm, shift a broken finger or round off a stump by moving the points of its skin.
  // The head (ears, hair, eyes) and every nail go with the skin points around them as stiff pieces.
  function rest(h) { var g = h.skin.geometry, u = g.userData || {}; return u.whole ? u.whole[0] : u.base || g.attributes.position.array; }      // the points of the unmoved skin, where a simulator keeps them
  function hold(h, x, y, z, R, most) {                   // the skin points nearest to a place (or, with a wide R, points all around it)
    var p = rest(h), L = [], i, a, b, c, d; for (i = 0; i < p.length; i += 3) { a = (p[i] - h.o[0]) / h.k - x; if (a > R || a < -R) continue; b = (p[i + 1] - h.o[1]) / h.k - y; c = (p[i + 2] - h.o[2]) / h.k - z; d = a * a + b * b + c * c; if (d < R * R) L.push([d, i]); }
    if (R < 3) L.sort(function (u, v) { return u[0] - v[0]; }); else L = L.filter(function (u, k) { return k % Math.ceil(L.length / most) === 0; });
    L = L.slice(0, most); var o = {i: new Uint32Array(L.length), p: new Float32Array(L.length * 3)}; L.forEach(function (u, k) { o.i[k] = u[1]; for (var j = 0; j < 3; j++) o.p[k * 3 + j] = p[u[1] + j]; }); return o;
  }
  function stiff(g, P) {                                 // how such a piece has moved: turned by q (w, x, y, z) around c, which is now at d (Horn 1987); null: it is gone
    var n = g.i.length, p = g.p, c = [0, 0, 0], d = [0, 0, 0], S = [0, 0, 0, 0, 0, 0, 0, 0, 0], a = 0, b = 0, far = 0, i, j, k, u, v; if (n < 4) return null;
    for (i = 0; i < n; i++) for (j = 0; j < 3; j++) { u = p[i * 3 + j]; v = P[g.i[i] + j]; c[j] += u / n; d[j] += v / n; far = Math.max(far, Math.abs(u - v)); } if (far < 1e-3) return 0;
    for (i = 0; i < n; i++) for (j = 0; j < 3; j++) { u = p[i * 3 + j] - c[j]; a += u * u; v = P[g.i[i] + j] - d[j]; b += v * v; for (k = 0; k < 3; k++) S[j * 3 + k] += u * (P[g.i[i] + k] - d[k]); }
    if (b < a * 0.3 || b > a * 3) return null;           // the skin there was drawn together: a finger or foot that is no longer there
    var M = [S[0] + S[4] + S[8], S[5] - S[7], S[6] - S[2], S[1] - S[3], 0, S[0] - S[4] - S[8], S[1] + S[3], S[6] + S[2], 0, 0, S[4] - S[0] - S[8], S[5] + S[7], 0, 0, 0, S[8] - S[0] - S[4]], N, w = Math.sqrt(a * b), t; M[4] = M[1]; M[8] = M[2]; M[12] = M[3]; M[9] = M[6]; M[13] = M[7]; M[14] = M[11]; for (i = 0; i < 16; i += 5) M[i] += w;
    for (t = 0; t < 9; t++) { N = []; w = 0; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { u = 0; for (k = 0; k < 4; k++) u += M[i * 4 + k] * M[k * 4 + j]; N.push(u); w = Math.max(w, Math.abs(u)); } M = N.map(function (x) { return x / w; }); }      // raised to a high power, only the direction that counts is left
    for (k = 0, i = 1; i < 4; i++) if (M[i * 5] > M[k * 5]) k = i; var q = [M[k], M[4 + k], M[8 + k], M[12 + k]]; w = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]); return {q: q.map(function (x) { return x / w; }), c: c, d: d};
  }
  function turn(m, x, y, z, o) { var w = m.q[0], a = m.q[1], b = m.q[2], c = m.q[3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; }
  function along(h) {
    var P = h.skin.geometry.attributes.position, m, i, j, k, v = [0, 0, 0], one, G, p0, n0, p, n, any = false; if (h.moved === P.version && h.from3 === P) return;
    if (!h.grip) { h.grip = [hold(h, 0, 156, 8, 9, 64)]; for (i = 0; i < D.nlM.length; i += 3) h.grip.push(hold(h, D.nlM[i] / 100, D.nlM[i + 1] / 100, D.nlM[i + 2] / 100, 1.1, 14)); } h.moved = P.version; h.from3 = P;
    m = stiff(h.grip[0], P.array); [h.ear, h.hair, h.wisp, h.eye].forEach(function (o) { if (!m) { o.position.set(h.o[0], h.o[1], h.o[2]); o.quaternion.set(0, 0, 0, 1); return; } turn(m, h.o[0] - m.c[0], h.o[1] - m.c[1], h.o[2] - m.c[2], v); o.position.set(v[0] + m.d[0], v[1] + m.d[1], v[2] + m.d[2]); o.quaternion.set(m.q[1], m.q[2], m.q[3], m.q[0]); });
    var M = h.grip.slice(1).map(function (g) { var x = stiff(g, P.array); if (x !== 0) any = true; return x; }); if (!any) { if (h.nail.geometry !== nailG) { h.nail.geometry.dispose(); h.nail.geometry = nailG; } return; }
    if (h.nail.geometry === nailG) { h.nail.geometry = nailG.clone(); h.nail.near = null; } G = h.nail.geometry; p0 = nailG.attributes.position.array; n0 = nailG.attributes.normal.array; p = G.attributes.position.array; n = G.attributes.normal.array; one = p.length / 3 / M.length;
    for (k = 0; k < M.length; k++) for (m = M[k], i = k * one * 3; i < (k + 1) * one * 3; i += 3) {
      if (m === 0) { for (j = 0; j < 3; j++) { p[i + j] = p0[i + j]; n[i + j] = n0[i + j]; } continue; } if (!m) { p[i] = p[i + 1] = p[i + 2] = 0; continue; }
      turn(m, h.o[0] + h.k * p0[i] - m.c[0], h.o[1] + h.k * p0[i + 1] - m.c[1], h.o[2] + h.k * p0[i + 2] - m.c[2], v); for (j = 0; j < 3; j++) p[i + j] = (v[j] + m.d[j] - h.o[j]) / h.k; turn(m, n0[i], n0[i + 1], n0[i + 2], v); for (j = 0; j < 3; j++) n[i + j] = v[j];
    }
    G.attributes.position.needsUpdate = G.attributes.normal.needsUpdate = true; G.boundingSphere = G.boundingBox = null; G.computeBoundingSphere();
  }

  // ---- hair: ribbons of two or three pieces with a pointed end. Each point carries its middle line; the shader makes the width
  function store(n, m) { var v = n * (2 * m + 1); return {p: new Float32Array(v * 3), t: new Int8Array(v * 4), n: new Int8Array(v * 4), w: new Uint8Array(v * 4), i: new Uint32Array(n * (6 * m - 3)), v: 0, q: 0}; }      // n hairs of m pieces
  function ribbon(S, c, m, nx, ny, nz, wide, rnd, lock) {      // c: m + 1 points; rnd: this hair's own shade; lock: the shade of its lock
    var v0 = S.v, k, e, x, y, z, l, v, s;
    for (k = 0; k <= m; k++) {
      x = c[Math.min(k + 1, m) * 3] - c[Math.max(k - 1, 0) * 3]; y = c[Math.min(k + 1, m) * 3 + 1] - c[Math.max(k - 1, 0) * 3 + 1]; z = c[Math.min(k + 1, m) * 3 + 2] - c[Math.max(k - 1, 0) * 3 + 2]; l = 127 / (Math.sqrt(x * x + y * y + z * z) || 1);
      for (e = k < m ? 2 : 1, s = 0; s < e; s++) {
        v = S.v++; S.p[v * 3] = c[k * 3]; S.p[v * 3 + 1] = c[k * 3 + 1]; S.p[v * 3 + 2] = c[k * 3 + 2]; S.t[v * 4] = x * l; S.t[v * 4 + 1] = y * l; S.t[v * 4 + 2] = z * l; S.t[v * 4 + 3] = e < 2 ? 0 : s ? 127 : -127;
        S.n[v * 4] = nx * 127; S.n[v * 4 + 1] = ny * 127; S.n[v * 4 + 2] = nz * 127; S.w[v * 4] = wide; S.w[v * 4 + 1] = 255 * k / m; S.w[v * 4 + 2] = 255 * rnd; S.w[v * 4 + 3] = 255 * lock;
      }
      if (k < m) { v = v0 + k * 2; if (k < m - 1) { S.i[S.q++] = v; S.i[S.q++] = v + 1; S.i[S.q++] = v + 2; S.i[S.q++] = v + 2; S.i[S.q++] = v + 1; S.i[S.q++] = v + 3; } else { S.i[S.q++] = v; S.i[S.q++] = v + 1; S.i[S.q++] = v + 2; } }
    }
  }
  function shape(S) {
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(S.p.slice(0, S.v * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(S.n.slice(0, S.v * 4), 4, true)); g.setAttribute('hT', new T.BufferAttribute(S.t.slice(0, S.v * 4), 4, true)); g.setAttribute('hW', new T.BufferAttribute(S.w.slice(0, S.v * 4), 4, true));
    g.setIndex(new T.BufferAttribute(S.v < 65536 ? new Uint16Array(S.i.subarray(0, S.q)) : S.i.slice(0, S.q), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, 155, 8), 15); g.total = S.q; return g;
  }
  function chance(s) { return function () { s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6D2B79F5 | 0; var x = Math.imul(s ^ (s >>> 13), 3266489917); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; }; }
  // A man's hair is short and combed over; a woman's is drawn back into a knot. Hair that lies flat along one way looks long even
  // when every single hair is short, so the drawn-back hair is made of short ones too.
  var KNOT = [0, 157.95, -1.2], KNOTN = [0, 0.42, -0.9075];
  function* scalp(fem) {
    var P = D.scP, N = D.scN, C = D.scT, L = D.scL, Q = D.scD, F = D.scI, m = F.length / 3, sum = new Float64Array(m), all = 0, i, j, a, b, c, r = chance(11), S = store(MANY + (fem ? 2600 : 0), 3), lo, hi, k, u, v, w, p = [0, 0, 0], n = [0, 0, 0], t = [0, 0, 0], W0 = [0, 0, 0], x, y, z, l, q;
    for (i = 0; i < m; i++) {
      a = F[i * 3] * 3; b = F[i * 3 + 1] * 3; c = F[i * 3 + 2] * 3; var ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      x = uy * vz - uz * vy; y = uz * vx - ux * vz; z = ux * vy - uy * vx; sum[i] = all += Math.sqrt(x * x + y * y + z * z);
    }
    // one hair: from a random place on the scalp; false where none grows
    function sprout(out, wild) {
      x = r() * all; lo = 0; hi = m - 1; while (lo < hi) { k = (lo + hi) >> 1; if (sum[k] < x) lo = k + 1; else hi = k; }
      a = F[lo * 3]; b = F[lo * 3 + 1]; c = F[lo * 3 + 2]; u = r(); v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; } w = 1 - u - v; W0[0] = w; W0[1] = u; W0[2] = v;
      if (r() > ((Q[a] * w + Q[b] * u + Q[c] * v) / 255 - 0.25) * 2.2) return false;                         // thinner toward the hairline
      for (k = 0; k < 3; k++) { p[k] = P[a * 3 + k] * w + P[b * 3 + k] * u + P[c * 3 + k] * v; n[k] = N[a * 3 + k] * w + N[b * 3 + k] * u + N[c * 3 + k] * v; t[k] = C[a * 3 + k] * w + C[b * 3 + k] * u + C[c * 3 + k] * v; }
      l = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) || 1; for (k = 0; k < 3; k++) n[k] /= l; x = t[0] * n[0] + t[1] * n[1] + t[2] * n[2]; for (k = 0; k < 3; k++) t[k] -= n[k] * x; l = Math.sqrt(t[0] * t[0] + t[1] * t[1] + t[2] * t[2]) || 1; for (k = 0; k < 3; k++) t[k] /= l;
      var len = (L[a] * w + L[b] * u + L[c] * v) / 100 * (0.74 + 0.46 * r());
      if (fem) { if (p[2] > 8 && p[1] < 152.4 + 0.8 * r()) return false; for (k = 0; k < 3; k++) t[k] = KNOT[k] - p[k]; q = Math.sqrt(t[0] * t[0] + t[1] * t[1] + t[2] * t[2]); if (q < 1.6) return false; x = t[0] * n[0] + t[1] * n[1] + t[2] * n[2]; for (k = 0; k < 3; k++) t[k] -= n[k] * x; l = Math.sqrt(t[0] * t[0] + t[1] * t[1] + t[2] * t[2]) || 1; for (k = 0; k < 3; k++) t[k] /= l; len = Math.min(q * 0.9, 2.3 + 1.1 * r()) * Math.min(1, 0.35 + len); wild *= 0.28; }
      var turn = (fem ? 0.05 : 0.30) * Math.sin(p[0] * 1.3 + 1.7 * Math.sin(p[2] * 0.9) + p[1] * 0.6) * Math.sin(p[2] * 1.1 - p[1] * 0.7 + Math.sin(p[0] * 0.9)) + (r() - 0.5) * wild, cs = Math.cos(turn), sn = Math.sin(turn);
      x = t[0] * cs + (n[1] * t[2] - n[2] * t[1]) * sn; y = t[1] * cs + (n[2] * t[0] - n[0] * t[2]) * sn; z = t[2] * cs + (n[0] * t[1] - n[1] * t[0]) * sn;
      var a0 = fem ? 0.07 + 0.08 * r() : len > 0.9 ? 0.42 + 0.34 * r() : 0.26 + 0.24 * r(), a1 = fem ? 0.02 * r() : -0.05 + 0.16 * r(), q0 = p[0] - n[0] * 0.03, q1 = p[1] - n[1] * 0.03, q2 = p[2] - n[2] * 0.03, s = 0; out[0] = q0; out[1] = q1; out[2] = q2;
      for (k = 1; k <= 3; k++) {
        var g = a0 + (a1 - a0) * (k - 0.5) / 3 - s / 9.5, co = Math.cos(g) * len / 3, si = Math.sin(g) * len / 3; s += co; q0 += x * co + n[0] * si; q1 += y * co + n[1] * si; q2 += z * co + n[2] * si; out[k * 3] = q0; out[k * 3 + 1] = q1; out[k * 3 + 2] = q2;
      }
      return true;
    }
    // hairs lean together into little locks: some lead, and the ones around them bend toward the nearest leader
    var LK = H.touch ? 1300 : 2300, lead = new Float32Array(LK * 12), shade = new Float32Array(LK), cell = {}, one = new Float32Array(12), key = function (x, y, z) { return Math.floor(x * 1.4) * 73856093 ^ Math.floor(y * 1.4) * 19349663 ^ Math.floor(z * 1.4) * 83492791; };
    for (j = 0; j < LK;) { if (!sprout(one, 0.7)) continue; lead.set(one, j * 12); shade[j] = r(); k = key(one[0], one[1], one[2]); (cell[k] || (cell[k] = [])).push(j); j++; } yield;
    for (j = 0; j < MANY; j++) {
      if (j % 250 === 249) yield; if (!sprout(one, 0.45)) continue;
      var best = -1, bd = 0.9, X, Y, Z; for (X = -1; X < 2; X++) for (Y = -1; Y < 2; Y++) for (Z = -1; Z < 2; Z++) if ((q = cell[key(one[0] + X / 1.4, one[1] + Y / 1.4, one[2] + Z / 1.4)])) for (i = 0; i < q.length; i++) { k = q[i] * 12; x = lead[k] - one[0]; y = lead[k + 1] - one[1]; z = lead[k + 2] - one[2]; l = x * x + y * y + z * z; if (l < bd) { bd = l; best = q[i]; } }
      if (best >= 0) { q = (0.35 + 0.45 * r()) * Math.min(1, Math.max(0.25, ((Q[a] * W0[0] + Q[b] * W0[1] + Q[c] * W0[2]) / 255 - 0.4) * 2)); for (k = 1; k < 4; k++) { w = q * (k === 1 ? 0.22 : k === 2 ? 0.62 : 1); for (i = 0; i < 3; i++) one[k * 3 + i] += (lead[best * 12 + k * 3 + i] - one[k * 3 + i]) * w; } }
      ribbon(S, one, 3, n[0], n[1], n[2], 80 + 70 * r(), r(), best < 0 ? 0.5 : shade[best]);
    }
    if (fem) {                                            // the knot: hairs wound around it, a little crosswise
      var e1 = [1, 0, 0], e2 = [0, KNOTN[2], -KNOTN[1]], big = H.touch ? 1100 : 2600, f, h, o;
      for (j = 0; j < big; j++) {
        if (j % 250 === 249) yield; f = r() * 6.2832; h = Math.acos(1 - r() * 1.25); o = r() * 0.5 - 0.25; u = 2.35 + 0.16 * Math.sin(h * 9 + f) + 0.05 * r(); lo = r();
        for (k = 0; k < 4; k++) { v = f + k * 0.26; w = h + o * (k / 3 - 0.5); x = Math.cos(w) * u * 0.72; y = Math.sin(w) * u; for (i = 0; i < 3; i++) one[k * 3 + i] = KNOT[i] + KNOTN[i] * (x + 0.5) + (e1[i] * Math.cos(v) + e2[i] * Math.sin(v)) * y; }
        v = f + 0.39; for (i = 0; i < 3; i++) n[i] = KNOTN[i] * Math.cos(h) + (e1[i] * Math.cos(v) + e2[i] * Math.sin(v)) * Math.sin(h); ribbon(S, one, 3, n[0], n[1], n[2], 110 + 60 * r(), r(), 0.5 + 0.5 * Math.sin(h * 9 + f));
      }
    }
    yield; SET[fem ? 'F' : 'M'].hair = shape(S);
  }
  function* wisps(fem) {                                    // brows and lashes: every hair is in the file
    var r = chance(5), m = H.touch ? 3 : 7, S = store((D.brow.length + D.lash.length) / 12, m), i, l, o = new Float32Array(m * 3 + 3);
    [[D.brow, fem ? 44 : 50, 0.6], [D.lash, fem ? 70 : 58, 0]].forEach(function (x) {
      for (i = 0; i < x[0].length; i += 12) {
        if (fem && x[2] && r() < 0.42) continue; var c = x[0].subarray(i, i + 12), nx = c[0] * 0.05, ny = 0.25, nz = 1, k, j, t, b; l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        for (k = 0; k <= m; k++) { t = k / m * 3; b = Math.min(2, Math.floor(t)); t -= b; for (j = 0; j < 3; j++) { var p1 = c[b * 3 + j], p2 = c[b * 3 + 3 + j], p0 = b ? c[b * 3 - 3 + j] : 2 * p1 - p2, p3 = b < 2 ? c[b * 3 + 6 + j] : 2 * p2 - p1; o[k * 3 + j] = p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0))); } }      // a round bend through its four points
        ribbon(S, o, m, nx / l, ny / l, nz / l, x[1] * (0.85 + 0.4 * r()), r() * x[2], x[2]);
      }
    });
    SET[fem ? 'F' : 'M'].wisp = shape(S);
  }
  // Roots are not drawn when seen from inside the head (in a cut they would speckle the cut face of the scalp).
  // Thin round hairs. A hair finer than a point of the screen is drawn wider and fainter instead, so nothing flickers. Light on
  // hair is not light on a surface: it shines in a band across the hairs (Kajiya and Kay), white near the root side and in the
  // hair's own color a little farther out.
  function hairy(min, dark, shine) {
    var m = new T.MeshStandardMaterial({color: 0xffffff, roughness: 0.6, metalness: 0, side: T.DoubleSide, transparent: true}), least = {value: min}, col = {value: new T.Vector4(dark[0], dark[1], dark[2], shine)};
    m.onBeforeCompile = function (s) {
      if (H.open) H.open(s);                             // a simulator that cuts its skin open in the shader does the same to the hair
      s.uniforms.hEye = U.eye; s.uniforms.hPx = U.px; s.uniforms.hMin = least; s.uniforms.hCol = col;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 hT;\nattribute vec4 hW;\nuniform vec4 hEye;\nuniform float hPx;\nuniform float hMin;\nvarying vec3 vHT;\nvarying vec4 vHA;')
        .replace('#include <begin_vertex>', 'vec3 transformed = position;\n{ vec3 v = hEye.w > 0.5 ? hEye.xyz - position : hEye.xyz; float d = hEye.w > 0.5 ? length( v ) : 1.0; vec3 b = normalize( cross( hT.xyz, v ) );\n' +
          '  float w0 = hW.x * 0.0255 * ( 1.0 - 0.5 * hW.y * hW.y ), w = max( w0, d * hPx * hMin ); transformed += b * ( hT.w * w );\n  vHT = normalMatrix * hT.xyz; vHA = vec4( w0 / w, hW.y, hW.z, hW.w ); }');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 hCol;\nvarying vec3 vHT;\nvarying vec4 vHA;')
        .replace('#include <color_fragment>', 'if ( vHA.y < 0.34 && dot( normalize( vNormal ), normalize( vViewPosition ) ) < 0.12 ) discard;\ndiffuseColor.rgb = hCol.rgb * mix( 0.6, 1.25, smoothstep( 0.0, 0.85, vHA.y ) ) * mix( 0.72, 1.3, vHA.z ) * mix( 0.75, 1.25, vHA.w ); diffuseColor.a *= vHA.x;')
        .replace('#include <normal_fragment_maps>', 'vec3 hTv = normalize( vHT ), hN = normalize( vNormal ); normal = normalize( hN * 0.6 + normalize( normalize( vViewPosition ) - hTv * dot( hTv, normalize( vViewPosition ) ) ) * 0.4 );')
        .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n#undef RE_Direct\n#define RE_Direct RE_Direct_Hair\n' +
          'void RE_Direct_Hair( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n' +
          '  vec3 t = normalize( vHT ), n = normalize( vNormal ), h = normalize( directLight.direction + geometryViewDir ); float tl = dot( t, directLight.direction ), j = ( vHA.w - 0.5 ) * 0.16 + ( vHA.z - 0.5 ) * 0.10;\n' +
          '  vec3 c = directLight.color * smoothstep( -0.35, 0.85, dot( n, directLight.direction ) );\n' +
          '  float a = dot( normalize( t + n * ( 0.12 + j ) ), h ), b = dot( normalize( t - n * ( 0.16 - j ) ), h ); a = pow( max( 1.0 - a * a, 0.0 ), 42.0 ); b = pow( max( 1.0 - b * b, 0.0 ), 9.0 );\n' +
          '  reflectedLight.directDiffuse += c * sqrt( max( 1.0 - tl * tl, 0.0 ) ) * BRDF_Lambert( material.diffuseColor );\n' +
          '  reflectedLight.directSpecular += c * hCol.w * smoothstep( 0.05, 0.6, vHA.y ) * ( 0.020 * a + b * 0.55 * material.diffuseColor );\n}');
    };
    m.customProgramCacheKey = function () { return 'head3d hair'; };
    return m;
  }

  // ---- on the skin
  function place(o) {                                    // where this simulator's skin stands: the scan's head is measured on it
    o.geometry.computeBoundingBox(); var b = o.geometry.boundingBox, k = (b.max.y - b.min.y) / 165.5352, h = {skin: o, k: k, o: [b.min.x + 32.9985 * k, b.min.y + 1.3589 * k, b.max.z - 23.9391 * k], painted: false, seen: -1};
    if (Math.abs((b.max.x - b.min.x) / k - 65.8268) > 0.5) return null;      // another skin
    h.ear = new T.Mesh(earG, o.material); h.ear.name = 'Skin of the ears'; h.hair = new T.Mesh(new T.BufferGeometry(), hairM); h.wisp = new T.Mesh(h.hair.geometry, wispM); h.hair.visible = h.wisp.visible = false; h.nail = new T.Mesh(nailG, o.material); h.eye = new T.Mesh(eyeG = eyeG || eyes(), eyeM = eyeM || new T.MeshStandardMaterial({color: 0xf0e6dc, roughness: 0.2})); h.eye.name = 'Eyeball'; h.eye.visible = false; h.hair.name = 'Hair of the head'; h.wisp.name = 'Brows and lashes'; h.nail.name = 'Nails';
    [h.ear, h.nail, h.hair, h.wisp, h.eye].forEach(function (m, i) { m.position.set(h.o[0], h.o[1], h.o[2]); m.scale.setScalar(k); m.raycast = function () {}; m.userData = i === 2 || i === 3 ? {ghost: true, head: true} : {head: true}; o.add(m); m.updateMatrixWorld(true); });
    return h;
  }
  function paintedOn(h) {                                // a map (dermatomes, areas of vessels) on the head: hair would hide it
    var a = h.skin.geometry.attributes.ovc, p, i, n = 0; if (!a || a.itemSize !== 4) return false; if (h.seen === a.version && h.from === a) return h.painted; h.seen = a.version; h.from = a; p = h.skin.geometry.attributes.position.array;
    for (i = 0; i < a.count; i++) if ((p[i * 3 + 1] - h.o[1]) / h.k > 154 && a.array[i * 4 + 3] > 0.05) n++; return h.painted = n > 20;
  }
  var v3 = null, m4 = null, ALL = [], tick = 0, bitAt = 0;
  function start(k) { SET[k] = {}; grow.push(wisps(k === 'F'), scalp(k === 'F')); if (!busy) { busy = true; bitAt = performance.now(); setTimeout(bit, 1); } }
  function bit() {                                       // a few hundred hairs at a time, so that the model keeps turning smoothly (more at once where the pictures themselves take long)
    var t = performance.now(), most = Math.min(60, Math.max(6, 0.3 * (t - bitAt))); try { while (grow.length && performance.now() - t < most) if (grow[0].next().done) grow.shift(); } catch (e) { err = String(e && e.stack || e); return; } bitAt = performance.now();
    if (grow.length) setTimeout(bit, 4); else { busy = false; H.poke(); }
  }
  function pre(r, skins, cam) {
    if (!D || !(T = T || H.three())) return; tick++;
    if (!earG) {
      for (var j = 0; j < skins.length; j++) H.open = H.open || skins[j].material.userData && skins[j].material.userData.open;
      earG = ears(); nailG = nails(); hairM = hairy(0.55, [0.040, 0.0235, 0.0150], 1); wispM = hairy(0.55, [0.050, 0.0255, 0.0140], 0.35); v3 = new T.Vector3(); m4 = new T.Matrix4();
    }
    var s = H.skin(), e = H.eye(), up = 0, lid = 0, fem = false; if (s && s.uP && s.spots !== D) { s.spots = D; spots(s); }
    for (var i = 0; i < skins.length; i++) {
      var o = skins[i], h = o.__head; if (h === undefined) { h = o.__head = place(o); if (h) ALL.push(h); } if (!h) continue; h.tick = tick;
      var m = o.material, w = m.userData && m.userData.fem === true ? 'F' : 'M', g = SET[w]; if (w === 'F') fem = true; if (!g) { start(w); g = SET[w]; } if (g.hair && h.hair.geometry !== g.hair) { h.hair.geometry = g.hair; h.wisp.geometry = g.wisp; }
      var whole = !Array.isArray(m) && m.opacity > 0.9 && !m.userData.glass && m.visible !== false && m.colorWrite !== false && m.isMeshStandardMaterial, look = H.look(), solid = whole && look, hair = solid && !!g.hair && !paintedOn(h);
      along(h); h.ear.material = h.nail.material = m; h.ear.renderOrder = h.nail.renderOrder = o.renderOrder; h.hair.renderOrder = h.wisp.renderOrder = o.renderOrder + 0.5; h.ear.layers.mask = h.nail.layers.mask = h.eye.layers.mask = h.hair.layers.mask = h.wisp.layers.mask = o.layers.mask; follow(h, h.ear); follow(h, h.nail);
      h.hair.visible = hair; h.wisp.visible = solid && !!g.hair; h.eye.visible = whole && (!look || !H.eyes()); if (h.eye.visible && h.drawn !== look) { h.drawn = look; h.eye.material = look ? eyeM : eyeL = eyeL || new T.MeshStandardMaterial({map: gaze(), roughness: 0.25}); h.eye.position.z = h.o[2] + (look ? 0 : 0.02); } if (!look && h.eye.visible) eyeL.clippingPlanes = m.clippingPlanes; if (solid && !paintedOn(h)) up = 1; if (solid) lid = 1; if (!solid) continue;      // (the scalp is dark before its hairs are ready)
      hairM.clippingPlanes = wispM.clippingPlanes = eyeM.clippingPlanes = m.clippingPlanes; hairM.clipIntersection = wispM.clipIntersection = m.clipIntersection;
      // the eye of the viewer in the space of the head, and how wide a point of the screen is there
      m4.copy(h.wisp.matrixWorld).invert(); var f = cam.projectionMatrix.elements, px = 2 / (f[5] * (H.tall ? H.tall(r) : r.domElement.height)), q = U.eye.value || (U.eye.value = new T.Vector4());
      if (cam.isOrthographicCamera) { v3.set(0, 0, 1).transformDirection(cam.matrixWorld).transformDirection(m4); q.set(v3.x, v3.y, v3.z, 0); U.px.value = px / h.k; } else { v3.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(m4); q.set(v3.x, v3.y, v3.z, 1); U.px.value = px; }
      // from far away a part of the hairs is enough: they are drawn wider there
      if (!g.hair) continue; var cm = 1 / (px * (q.w ? Math.max(4, Math.hypot(q.x, q.y - 156, q.z - 8) - 9) : 1 / h.k)); g.hair.setDrawRange(0, Math.ceil(g.hair.total / 15 * Math.min(1, Math.max(0.15, cm / 24))) * 15);
    }
    // a skin that wears another material now (the x-ray look): ears and nails go along, hair and eyes are not there
    for (i = 0; i < ALL.length; i++) if ((h = ALL[i]).tick !== tick) { h.hair.visible = h.wisp.visible = h.eye.visible = false; h.ear.material = h.nail.material = h.skin.material; }
    if (s) { s.uU.value[1] = up; s.uU.value[2] = fem ? 2 : 1; } if (e) e.uU.value[3] = lid;
  }
  W.Head3D = {pre: pre, stats: function () { var g = SET.F || SET.M || {}; return {ready: !!g.hair, hairs: g.hair && g.hair.total / 15, err: err}; }};
  H.ready(W.Head3D);
})();
