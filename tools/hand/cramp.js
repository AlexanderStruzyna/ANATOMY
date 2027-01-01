// The hand that cramps when calcium is low (carpopedal spasm), for the close-up heart/lowca. Takes the real skin and nails of the right hand
// from the bones simulator, bends them joint by joint (wrist, knuckles; the finger joints straighten, the thumb moves into the palm) and
// takes pictures with that simulator's own skin and light. Needs a local server of the repository on port 8123.
//   node tools/hand/cramp.js OUTDIR [frames=16] [width=1120] [height=980]     -> OUTDIR/kNN-b.png, kNN-w.png (on black and on white)
// PART=i/n renders only every n-th frame, for several processes at once
// then python3 tools/hand/pack.py OUTDIR heart/img/h4/hand.webp
const {chromium} = require('playwright'), fs = require('fs'), [, , OUT, NF = 16, W = 1120, H = 980] = process.argv;
(async () => {
  const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), p = await b.newPage({viewport: {width: 1300, height: 1000}});
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => (/shader|THREE|WebGL/i.test(m.text()) && m.type() === 'error' || /tile/.test(m.text())) && console.log(m.text().slice(0, 600)));
  // the creases of the hand are laid on by place: give the skin shader the place, direction and turn of every point BEFORE it was bent
  await p.route(/real3d\.js/, async r => { const q = await r.fetch(); let t = await q.text(); const s = (a, z) => { if (!t.includes(a)) console.log('not found', a.slice(0, 60)); t = t.split(a).join(z); };
    s("varying vec2 vR3dH;\\n#endif\\n';     // r3dK", "varying vec2 vR3dH;\\nattribute vec3 hrP;\\nattribute vec3 hrN;\\nattribute vec4 hrQ;\\n#define HRP hrP\\n#define HRN hrN\\nvec3 hrR( vec3 v ) { return v + 2.0 * cross( hrQ.xyz, cross( hrQ.xyz, v ) + hrQ.w * v ); }\\n#else\\n#define HRP position\\n#define HRN normal\\n#define hrR( v ) ( v )\\n#endif\\n';     // r3dK");
    s("'( position - r3dO )' : 'position'", "'( position - r3dO )' : 'HRP'"); s("vR3dN = vec3( dot( normal, r3t ), dot( normal, r3a ), dot( normal, r3b ) )", "vR3dN = vec3( dot( HRN, r3t ), dot( HRN, r3a ), dot( HRN, r3b ) )");
    s("normalMatrix * r3t )", "normalMatrix * hrR( r3t ) )"); s("normalMatrix * r3a )", "normalMatrix * hrR( r3a ) )"); s("normalMatrix * r3b )", "normalMatrix * hrR( r3b ) )"); s("vec3( normal.x * sign( r3p.x ), normal.yz )", "vec3( HRN.x * sign( r3p.x ), HRN.yz )");
    await r.fulfill({response: q, body: t}); });
  await p.goto('http://127.0.0.1:8123/musculoskeletal/', {waitUntil: 'domcontentloaded'});
  await p.waitForFunction(() => window.__simC && __simC.S && __simC.S.parts && __simC.S.parts.length, null, {timeout: 60000, polling: 300});
  await p.evaluate(() => { const C = __simC; C.setClip(false); C.S.layer.skin.on = true; C.S.layer.skin.op = 1; C.applyLayers(); });
  await p.waitForTimeout(+(process.env.WAIT || 14000));
  console.log(await p.evaluate(() => {
    const {scene, THREE: T} = window.__X3D, V = (x, y, z) => new T.Vector3(x, y, z), sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    // joints (cm, left-right mirrored to positive x) from tools/skin/hands.py: center, direction of the finger, direction of the palm side
    const F = [[[28.429, 72.784, 13.655], [.314, -.807, .5], [-.211, .454, .865], [29.472, 69.754, 15.017], [.281, -.628, .726], [-.341, .642, .687], [29.987, 68.84, 17.064], [.224, -.397, .89], [-.525, .72, .453]],
      [[26.505, 73.085, 13.659], [.157, -.793, .588], [-.125, .575, .809], [27.213, 69.657, 15.768], [.121, -.669, .733], [-.141, .719, .68], [27.405, 68.409, 17.809], [.08, -.52, .85], [-.139, .839, .526]],
      [[24.423, 73.416, 13.793], [.084, -.818, .569], [-.057, .566, .823], [24.772, 70.179, 15.551], [.061, -.633, .771], [-.072, .768, .636], [24.848, 69.278, 17.612], [.034, -.401, .916], [-.069, .913, .402]],
      [[22.984, 74.283, 13.802], [-.114, -.804, .583], [.114, .573, .812], [22.638, 71.589, 15.319], [-.108, -.681, .724], [.155, .708, .689], [22.452, 70.574, 16.915], [-.098, -.534, .84], [.211, .813, .542]]].map(f => f.map(a => V(...a)));
    const TH = [V(28.6, 80.4, 14.1), V(30.494, 77.68, 14.65), V(31.354, 75.128, 15.493)], thA = [V(.55, -.8, .2), V(.21, -.9, .381), V(-.05, -.76, .648)], thP = [V(-.866, .01, .5), V(-.866, .01, .5), V(-.923, .283, .261)];
    const WR = V(25.7, 81.9, 13.1), U = V(.124, -.987, -.099), PW = V(.011, -.099, .995), seg = (q, a, b) => { const d = b.clone().sub(a), t = Math.max(0, Math.min(1, q.clone().sub(a).dot(d) / d.lengthSq())); return q.distanceTo(a.clone().addScaledVector(d, t)); };
    const tips = F.map(f => f[6].clone().addScaledVector(f[7], 2)), thT = TH[2].clone().addScaledVector(thA[2], 2.4), base = V(25.7, 80.6, 13.2);
    const out = []; window.__hand = []; scene.updateMatrixWorld(true);
    scene.traverse(o => { if (!o.isMesh || !o.geometry?.attributes?.position) return; const P = o.geometry.attributes.position, nail = o.name === 'Nails', skin = P.count > 20000 && o.visible && o.material && !nail; let n = 0; const v = V(0, 0, 0);
      if (nail || skin) for (let i = 0; i < P.count; i += 7) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); if (v.x < -18 && v.x > -36 && v.y > 60 && v.y < 84) n++; }
      if (n < 20 || !(nail || skin)) return; window.__hand.push(o); out.push([o.name, P.count, n, o.matrixWorld.elements.slice(0, 1)]); });
    window.__rest = window.__hand.map(o => { const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, L = [], m = o.matrixWorld.clone(); g.computeBoundingSphere(); const p0 = new Float32Array(P.count * 3), n0 = new Float32Array(P.count * 3), q0 = new Float32Array(P.count * 4);
      for (let i = 0; i < P.count; i++) { p0[i * 3] = P.getX(i); p0[i * 3 + 1] = P.getY(i); p0[i * 3 + 2] = P.getZ(i); n0[i * 3] = N.getX(i); n0[i * 3 + 1] = N.getY(i); n0[i * 3 + 2] = N.getZ(i); q0[i * 4 + 3] = 1;
        const w = V(p0[i * 3], p0[i * 3 + 1], p0[i * 3 + 2]).applyMatrix4(m); if (o.name === 'Nails') continue;   // head3d.js lets the nails follow the skin
        if (w.x > -16 || w.y > 118 || w.y < 60) continue; const q = V(-w.x, w.y, w.z);
        const dF = F.map((f, k) => Math.min(seg(q, f[0], f[3]), seg(q, f[3], f[6]), seg(q, f[6], tips[k]))), dM = F.map(f => seg(q, base, f[0])), dT = Math.min(seg(q, TH[0], TH[1]), seg(q, TH[1], TH[2]), seg(q, TH[2], thT)), mn = Math.min(...dF), fw = dF.map(d => Math.exp(-(d - mn) / .09)), sf = fw.reduce((a, b) => a + b), other = Math.min(mn, ...dM); if (Math.min(other, dT, seg(q, base, WR)) > 4.2 && w.y < 84 || w.y >= 84 && (w.x > -18.5 || w.z < 4)) continue;
        L.push({i, q, f: fw.map(x => x / sf), th: sm(-.5, .9, other - dT)}); }
      { const ok = new Uint8Array(P.count), I = g.index.array, J = []; if (o.name === 'Nails') for (let i = 0; i < P.count; i++) { const w = V(p0[i * 3], p0[i * 3 + 1], p0[i * 3 + 2]).applyMatrix4(m); ok[i] = w.x < -18 && w.y > 60 ? 1 : 0; } else L.forEach(e => ok[e.i] = 1); for (let k = 0; k < I.length; k += 3) if (ok[I[k]] && ok[I[k + 1]] && ok[I[k + 2]]) J.push(I[k], I[k + 1], I[k + 2]); g.setIndex(J); g.clearGroups(); if (Array.isArray(o.material)) o.material = o.material[0]; g.setDrawRange(0, Infinity); }   // only the arm
      g.setAttribute('hrP', new T.BufferAttribute(p0, 3)); g.setAttribute('hrN', new T.BufferAttribute(n0, 3)); g.setAttribute('hrQ', new T.BufferAttribute(q0, 4)); return {o, p0, n0, L, m}; });
    const R = new T.Quaternion(), turn = (s, c, ax, an) => { if (Math.abs(an) < 1e-5) return; R.setFromAxisAngle(ax, an); s.p.sub(c).applyQuaternion(R).add(c); s.r.premultiply(R); };
    const D = Math.PI / 180, ax = (a, b) => a.clone().cross(b).normalize();
    // pose: degrees of bending at wrist, knuckle, middle and end joint (negative: straighter than at rest); thumb: [across the palm, toward the fingers, knuckle, end joint]
    window.__pose = o => { for (const r of window.__rest) { const g = r.o.geometry, P = g.attributes.position, N = g.attributes.normal, Q = g.attributes.hrQ, inv = r.m.clone().invert();
      for (const e of r.L) { const acc = V(0, 0, 0), aq = new T.Quaternion(0, 0, 0, 0); let first = null;
        const add = (s, w) => { acc.addScaledVector(s.p, w); if (!first) first = s.r.clone(); const sg = first.dot(s.r) < 0 ? -w : w; aq.x += s.r.x * sg; aq.y += s.r.y * sg; aq.z += s.r.z * sg; aq.w += s.r.w * sg; };
        if (e.th < .999) e.f.forEach((w, k) => { if (w < .002) return; const f = F[k], s = {p: e.q.clone(), r: new T.Quaternion()}, j = (c, u, n, a, l) => turn(s, c, ax(u, n), a * D * sm(-l, l, e.q.clone().sub(c).dot(u)));
          j(f[6], f[7], f[8], o.dip[k], .45); j(f[3], f[4], f[5], o.pip[k], .6); turn(s, f[0], PW, (o.side[k]) * D * sm(-1, 1, e.q.clone().sub(f[0]).dot(f[1]))); j(f[0], U.clone().lerp(f[1], .5).normalize(), PW, o.mcp[k], 1); add(s, w * (1 - e.th)); });
        if (e.th > .001) { const s = {p: e.q.clone(), r: new T.Quaternion()}; turn(s, TH[2], ax(thA[2], thP[2]), o.th[3] * D * sm(-.55, .55, e.q.clone().sub(TH[2]).dot(thA[2]))); turn(s, TH[1], ax(thA[1], thP[1]), o.th[2] * D * sm(-.7, .7, e.q.clone().sub(TH[1]).dot(thA[1])));
          const w = sm(-.9, 1.1, e.q.clone().sub(TH[0]).dot(thA[0])); turn(s, TH[0], U, o.th[0] * D * w); turn(s, TH[0], PW, o.th[1] * D * w); add(s, e.th); }
        aq.normalize(); const s = {p: acc, r: aq}; turn(s, WR, ax(U, PW), o.wr * D * sm(-1.3, 1.3, e.q.clone().sub(WR).dot(U)));
        // back to the right hand: mirror place, direction and turn
        const n = V(r.n0[e.i * 3], r.n0[e.i * 3 + 1], r.n0[e.i * 3 + 2]), q = new T.Quaternion(s.r.x, -s.r.y, -s.r.z, s.r.w); n.applyQuaternion(q); const v = V(-s.p.x, s.p.y, s.p.z).applyMatrix4(inv);
        P.setXYZ(e.i, v.x, v.y, v.z); N.setXYZ(e.i, n.x, n.y, n.z); Q.setXYZW(e.i, q.x, q.y, q.z, q.w); }
      P.needsUpdate = N.needsUpdate = Q.needsUpdate = true; g.boundingSphere = null; r.o.frustumCulled = false; } };
    return JSON.stringify(out) + ' ' + window.__rest.map(r => r.L.length); }));
  const SPASM = JSON.parse(process.env.POSE || 'null') || {wr: 52, mcp: [42, 42, 42, 40], pip: [-33, -37, -35, -30], dip: [-8, -8, -8, -8], side: [-13, -3, 4, 17], th: [48, -22, 12, 0]}, CAM = JSON.parse(process.env.CAM || 'null') || {at: [-26.5, 79.5, 17.5], dir: [-1, .05, .25], up: [0, 0, -1], dist: 60, fov: 23.5};
  const LIGHT = JSON.parse(process.env.LIGHT || '[[-1,0.5,0.1,16773344,1.25],[0.5,0.2,-1,11193599,0.9]]');   // extra lights: direction, color, strength
  fs.mkdirSync(OUT, {recursive: true}); const list = process.env.AT ? process.env.AT.split(',').map(Number) : [...Array(+NF)].map((_, i) => i / (NF - 1));
  const [pi, pn] = (process.env.PART || '0/1').split('/').map(Number);
  for (let i = pi; i < list.length; i += pn) { const u = list[i], im = await p.evaluate(async ([S, C, u, W, H, LI]) => { const X = window.__X3D, T = X.THREE, k = v => Array.isArray(v) ? v.map(k) : v * u; window.__pose({wr: k(S.wr), mcp: k(S.mcp), pip: k(S.pip), dip: k(S.dip), side: k(S.side), th: k(S.th)});
    const vis = []; X.scene.traverse(o => { if ((o.isMesh || o.isSprite || o.isLine || o.isPoints) && !window.__hand.includes(o) && o.visible) { vis.push(o); o.visible = false; } }); const bg = X.scene.background, fog = X.scene.fog; X.scene.background = null; X.scene.fog = null;
    const cam = new T.PerspectiveCamera(C.fov, W / H, 1, 400), at = new T.Vector3(...C.at); cam.position.copy(at).addScaledVector(new T.Vector3(...C.dir).normalize(), C.dist); cam.up.set(...C.up); cam.lookAt(at); cam.updateMatrixWorld();
    const lights = LI.map(([x, y, z, c, k]) => { const l = new T.DirectionalLight(c, k); l.position.copy(at).add(new T.Vector3(x, y, z).multiplyScalar(40)); l.target.position.copy(at); X.scene.add(l); X.scene.add(l.target); return l; });
    // the picture is put together from tiles, so that its size does not depend on the page's canvas
    const r = X.renderer, out = [], gl = r.getContext(), el = r.domElement, tw = 400, th = 400; let ew, eh; r.setScissorTest(false); r.autoClear = true;
    const big = [0x000000, 0xffffff].map(c => { const g = Object.assign(document.createElement('canvas'), {width: W, height: H}).getContext('2d', {willReadFrequently: true}); g.fillStyle = c ? '#fff' : '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = c ? 'darken' : 'lighten'; return [c, g]; });
    // the first pictures lack the skin while its program is still being built: draw a tile again until the picture on black and the one on white agree
    for (let y0 = 0; y0 < H; y0 += th) for (let x0 = 0; x0 < W; x0 += tw) for (let k = 0; k < 500; k++) {
      for (const [c, g] of big) { ew = el.width; eh = el.height; cam.aspect = W / H; cam.setViewOffset(W, H, x0, y0, ew, eh); cam.updateProjectionMatrix(); r.setClearColor(0x00ff00, 1); r.setRenderTarget(null); r.clear(); r.setClearColor(c, 1); r.render(X.scene, cam);
        const px = new Uint8Array(4); gl.readPixels(1, 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (el.width === ew && el.height === eh && !(px[1] > 240 && px[0] < 10)) { g.drawImage(el, 0, 0, tw, th, x0, y0, tw, th); g['n' + x0 + y0] = 1; } }
      const [a, b] = big.map(([, g]) => g.getImageData(x0, y0, tw, th).data); let bad = 0; for (let i = 0; i < a.length; i += 4) { const d = b[i] - a[i]; if (d > 30 && d < 225) bad++; }
      if (bad < 700 && k > 0 && big.every(([, g]) => g['n' + x0 + y0])) break; await new Promise(f => setTimeout(f, 80)); if (k === 499) console.log('tile not clean', x0, y0, bad); }
    big.forEach(([, g]) => out.push(g.canvas.toDataURL('image/png')));
    lights.forEach(l => X.scene.remove(l));
    vis.forEach(o => o.visible = true); X.scene.background = bg; X.scene.fog = fog; return out; }, [SPASM, CAM, u, +W, +H, LIGHT]);
    im.forEach((d, j) => fs.writeFileSync(`${OUT}/k${String(i).padStart(2, '0')}-${'bw'[j]}.png`, Buffer.from(d.split(',')[1], 'base64'))); }
  console.log('frames', list.length); await b.close();
})();
