
// ---- detailed body shapes, the part that runs beside the page (see fine3d.js; tools/fine/build.mjs puts this file and the
// meshopt decoder together as fine/worker.js) ----
// The page sends {id, url} to have a file unpacked, or {id, file, k, off, p, i} to have shape k of that file fitted to a
// simulator's own light shape (points p, triangles i). A fitted shape comes with its normals and, for each of its points, the
// place it stands for on the light shape: three points and their shares. With these the page carries over whatever the
// simulator keeps on the light shape: colors, tendon, fiber courses, how much a place moves.
(function (S) {
  // normals of a shape: every triangle counts by its angle at the point
  function normals(P, I) {
    var N = new Float32Array(P.length), t, k, a, b, c, i, l;
    for (t = 0; t < I.length; t += 3) {
      a = I[t] * 3; b = I[t + 1] * 3; c = I[t + 2] * 3;
      var ex = P[b] - P[a], ey = P[b + 1] - P[a + 1], ez = P[b + 2] - P[a + 2], fx = P[c] - P[a], fy = P[c + 1] - P[a + 1], fz = P[c + 2] - P[a + 2], gx = P[c] - P[b], gy = P[c + 1] - P[b + 1], gz = P[c + 2] - P[b + 2];
      var nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx; l = Math.sqrt(nx * nx + ny * ny + nz * nz); if (l < 1e-14) continue; nx /= l; ny /= l; nz /= l;
      var le = Math.sqrt(ex * ex + ey * ey + ez * ez), lf = Math.sqrt(fx * fx + fy * fy + fz * fz), lg = Math.sqrt(gx * gx + gy * gy + gz * gz);
      var A = Math.acos(Math.max(-1, Math.min(1, (ex * fx + ey * fy + ez * fz) / (le * lf)))), B = Math.acos(Math.max(-1, Math.min(1, -(ex * gx + ey * gy + ez * gz) / (le * lg)))), C = Math.PI - A - B;
      N[a] += nx * A; N[a + 1] += ny * A; N[a + 2] += nz * A; N[b] += nx * B; N[b + 1] += ny * B; N[b + 2] += nz * B; N[c] += nx * C; N[c + 1] += ny * C; N[c + 2] += nz * C;
    }
    for (i = 0; i < N.length; i += 3) { l = Math.sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1; for (k = 0; k < 3; k++) N[i + k] /= l; }
    return N;
  }
  // the nearest place on a shape: its triangles are sorted into a grid of boxes, and the boxes around a point are searched
  // outward. A place that faces the other way counts as SIDE cm farther, so that the two faces of a thin sheet do not mix.
  var SIDE = 0.25;
  function near(P, I) {
    var n = I.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], i, k, t, x, y, z, e = 0;
    for (i = 0; i < P.length; i += 3) for (k = 0; k < 3; k++) { if (P[i + k] < lo[k]) lo[k] = P[i + k]; if (P[i + k] > hi[k]) hi[k] = P[i + k]; }
    for (t = 0; t < n; t++) { i = I[t * 3] * 3; k = I[t * 3 + 1] * 3; e += Math.sqrt(Math.pow(P[i] - P[k], 2) + Math.pow(P[i + 1] - P[k + 1], 2) + Math.pow(P[i + 2] - P[k + 2], 2)); }
    var h = Math.max(0.9 * e / Math.max(n, 1), Math.cbrt((hi[0] - lo[0] + 1e-3) * (hi[1] - lo[1] + 1e-3) * (hi[2] - lo[2] + 1e-3) / 4e5), 1e-4), nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
    var st = new Int32Array(nx * ny * nz + 1), T, F = new Float32Array(n * 3);
    function each(f) {
      for (var t = 0; t < n; t++) {
        var a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, q = [];
        for (var k = 0; k < 3; k++) q.push(Math.floor((Math.min(P[a + k], P[b + k], P[c + k]) - lo[k]) / h), Math.floor((Math.max(P[a + k], P[b + k], P[c + k]) - lo[k]) / h));
        for (var z = q[4]; z <= q[5]; z++) for (var y = q[2]; y <= q[3]; y++) for (var x = q[0]; x <= q[1]; x++) f(x + nx * (y + ny * z), t);
      }
    }
    each(function (c) { st[c + 1]++; }); for (i = 0; i < nx * ny * nz; i++) st[i + 1] += st[i]; T = new Int32Array(st[nx * ny * nz]); var fill = st.slice(); each(function (c, t) { T[fill[c]++] = t; });
    for (t = 0; t < n; t++) {
      var a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      x = uy * vz - uz * vy; y = uz * vx - ux * vz; z = ux * vy - uy * vx; var l = Math.sqrt(x * x + y * y + z * z) || 1; F[t * 3] = x / l; F[t * 3 + 1] = y / l; F[t * 3 + 2] = z / l;
    }
    var seen = new Int32Array(n).fill(-1), turn = 0, R = {t: 0, d: 0, u: 0, v: 0, w: 0}, last = 0;
    function test(t, px, py, pz, qx, qy, qz) {
      var a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, ax = P[a], ay = P[a + 1], az = P[a + 2], abx = P[b] - ax, aby = P[b + 1] - ay, abz = P[b + 2] - az, acx = P[c] - ax, acy = P[c + 1] - ay, acz = P[c + 2] - az;
      var apx = px - ax, apy = py - ay, apz = pz - az, d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz, u, v, w, s;
      if (d1 <= 0 && d2 <= 0) { u = 1; v = w = 0; }
      else {
        var bpx = apx - abx, bpy = apy - aby, bpz = apz - abz, d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
        if (d3 >= 0 && d4 <= d3) { v = 1; u = w = 0; }
        else {
          var vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { v = d1 / (d1 - d3); u = 1 - v; w = 0; }
          else {
            var cpx = apx - acx, cpy = apy - acy, cpz = apz - acz, d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
            if (d6 >= 0 && d5 <= d6) { w = 1; u = v = 0; }
            else {
              var vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4;
              if (vb <= 0 && d2 >= 0 && d6 <= 0) { w = d2 / (d2 - d6); u = 1 - w; v = 0; }
              else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { w = (d4 - d3) / (d4 - d3 + d5 - d6); v = 1 - w; u = 0; }
              else { s = va + vb + vc; if (!(s > 0)) return; v = vb / s; w = vc / s; u = 1 - v - w; }
            }
          }
        }
      }
      var x = apx - abx * v - acx * w, y = apy - aby * v - acy * w, z = apz - abz * v - acz * w, d = x * x + y * y + z * z;
      if (qx !== undefined && F[t * 3] * qx + F[t * 3 + 1] * qy + F[t * 3 + 2] * qz < 0) { d = Math.sqrt(d) + SIDE; d *= d; }
      if (d < R.d) { R.d = d; R.t = t; R.u = u; R.v = v; R.w = w; }
    }
    return function (x, y, z, qx, qy, qz) {              // R: triangle, squared distance, shares of its three points
      R.d = 1e18; turn++; if (n) { test(last, x, y, z, qx, qy, qz); seen[last] = turn; }          // the points come in order: the last place is a good start
      var gx = x - lo[0], gy = y - lo[1], gz = z - lo[2], cx = Math.max(0, Math.min(nx - 1, Math.floor(gx / h))), cy = Math.max(0, Math.min(ny - 1, Math.floor(gy / h))), cz = Math.max(0, Math.min(nz - 1, Math.floor(gz / h)));
      var rx = Math.min(gx - cx * h, cx * h + h - gx), ry = Math.min(gy - cy * h, cy * h + h - gy), rz = Math.min(gz - cz * h, cz * h + h - gz), room = Math.max(0, Math.min(rx, ry, rz));
      for (var r = 0, m = Math.max(nx, ny, nz); r <= m; r++) {
        if (r && R.d <= (room + (r - 1) * h) * (room + (r - 1) * h)) break;
        for (var k = Math.max(0, cz - r); k <= Math.min(nz - 1, cz + r); k++) {
          var ez = Math.max(k * h - gz, gz - k * h - h, 0), dz = ez * ez; if (dz >= R.d) continue;
          for (var j = Math.max(0, cy - r); j <= Math.min(ny - 1, cy + r); j++) {
            var ey = Math.max(j * h - gy, gy - j * h - h, 0), dy = dz + ey * ey; if (dy >= R.d) continue;
            var rim = k === cz - r || k === cz + r || j === cy - r || j === cy + r;
            for (var i = cx - r; i <= cx + r; i += rim || !r ? 1 : 2 * r) {
              if (i < 0 || i >= nx) continue; var ex = Math.max(i * h - gx, gx - i * h - h, 0); if (dy + ex * ex >= R.d) continue;
              var c = i + nx * (j + ny * k); for (var q = st[c]; q < st[c + 1]; q++) { var t = T[q]; if (seen[t] !== turn) { seen[t] = turn; test(t, x, y, z, qx, qy, qz); } }
            }
          }
        }
      }
      last = R.t; return R;
    };
  }
  function unpack(b) {                                   // the shapes of one file
    var H = new DataView(b.buffer, b.byteOffset, b.byteLength), p = 8, n = H.getUint32(4, true), out = [], D = S.MeshoptDecoder;
    if (H.getUint32(0, true) !== 0x454e4946) throw new Error('not a detail file');
    function blob(l) { var r = b.subarray(p, p + l); p += (l + 3) & ~3; return r; }
    for (var k = 0; k < n; k++) {
      var h = [0, 1, 2, 3, 4, 5].map(function (i) { return H.getUint32(p + i * 4, true); }), v = h[0], lo = [H.getFloat32(p + 24, true), H.getFloat32(p + 28, true), H.getFloat32(p + 32, true)], s = H.getFloat32(p + 36, true); p += 40;
      var I = new Uint32Array(h[1] * 3), J = new Uint32Array(h[2] * 3); D.decodeIndexBuffer(new Uint8Array(I.buffer), h[1] * 3, 4, blob(h[3])); if (h[2]) D.decodeIndexBuffer(new Uint8Array(J.buffer), h[2] * 3, 4, blob(h[4]));
      var q = new Uint16Array(v * 4); D.decodeVertexBuffer(new Uint8Array(q.buffer), v, 8, blob(h[5]));
      var P = new Float32Array(v * 3); for (var i = 0; i < v; i++) { P[i * 3] = lo[0] + q[i * 4] * s; P[i * 3 + 1] = lo[1] + q[i * 4 + 1] * s; P[i * 3 + 2] = lo[2] + q[i * 4 + 2] * s; }
      out.push({p: P, i: I, j: J});
    }
    return out;
  }
  function fit(f, d) {                                   // one shape, set onto a simulator's light one
    var n = f.p.length / 3, P = new Float32Array(n * 3), N = normals(f.p, f.i), i, k, at = near(d.p, d.i), M = d.p.length / 3 > 65535 ? new Uint32Array(n * 3) : new Uint16Array(n * 3), G = new Uint8Array(n * 3), worst = 0, r, a, b;
    for (i = 0; i < n; i++) {
      for (k = 0; k < 3; k++) P[i * 3 + k] = f.p[i * 3 + k] + d.off[k];
      r = at(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); worst = Math.max(worst, r.d);
      for (k = 0; k < 3; k++) M[i * 3 + k] = d.i[r.t * 3 + k]; a = Math.round(r.u * 255); b = Math.min(255 - a, Math.round(r.v * 255)); G[i * 3] = a; G[i * 3 + 1] = b; G[i * 3 + 2] = 255 - a - b;
    }
    return {p: P, n: N, i: n > 65535 ? f.i.slice() : new Uint16Array(f.i), j: n > 65535 ? f.j.slice() : new Uint16Array(f.j), m: M, g: G, far: Math.sqrt(worst)};
  }
  S.FineShapes = {normals: normals, near: near, unpack: unpack, fit: fit};
  if (typeof S.postMessage !== 'function' || typeof S.document !== 'undefined' || typeof process !== 'undefined' && process.versions && process.versions.node) return;
  var FILES = {};
  function load(u) {
    return FILES[u] || (FILES[u] = S.MeshoptDecoder.ready.then(function () { return fetch(u); }).then(function (r) {
      if (!r.ok || /html|text/.test(r.headers.get('content-type') || '')) throw new Error('detail file ' + r.status);
      return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    }).then(function (b) { return unpack(new Uint8Array(b)); }).catch(function (e) { delete FILES[u]; throw e; }));
  }
  S.onmessage = function (e) {
    var d = e.data; if (d.drop) { delete FILES[d.drop]; return; }
    load(d.url).then(function (L) {
      if (d.k === undefined) return S.postMessage({id: d.id, n: L.length});
      var r = fit(L[d.k], d); r.id = d.id; S.postMessage(r, [r.p.buffer, r.n.buffer, r.i.buffer, r.j.buffer, r.m.buffer, r.g.buffer]);
    }).catch(function (x) { S.postMessage({id: d.id, err: String(x && x.message || x)}); });
  };
})(typeof self !== 'undefined' ? self : globalThis);
