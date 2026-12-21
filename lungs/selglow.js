/* selglow.js: makes the part you tapped clearly light up, in every simulator (shared; copy into each sim folder).
   What you see on the selected part:
   - a bright cyan glow that gently pulses,
   - an outline ring around its edge (a few screen pixels wide, so even thin nerves and vessels stand out),
   - a faint see-through ghost of it drawn on top of everything, so a part buried behind others still shows where it is.
   The overlays copy the part's own material, so parts that move (beating heart, breathing lungs) glow while they move.
   Usage (plain script, any three.js version from r128):
     const G = SelGlow(THREE, {kick: () => redraw()});   // kick: optional, for views that draw only on demand
     G.show(meshOrGroupOrList, {rim: 'back' | 'both' | false, xray: true, basic: false, color: 0x3ff0ff});   // a list item may be [parentMesh, geometry]
     basic: true draws plain colour overlays instead of copying the part's material (for custom shaders that ignore emissive).
     G.clear();
   Clear view: pressing any "Best view" button (or calling G.clearView()) waits for the camera to settle, then hides
   whatever sits between the camera and the selected part, and shows a small "Show them" pill to bring them back.
   Hidden parts come back on their own when the selection changes or the glow is cleared.
   window.__hlOff = true (a sim's Highlights switch) keeps the selection but draws no glow.
   Highlight style (2026-12-21, chip bar on the 3D view while something is selected, remembered on this device):
   - "Edge" (default): only a bright outline around the part's outer edge, drawn through anything in front of it
     (stencil), so the part itself keeps its own true color.
   - "Glow": the edge plus the pulsing colored fill and see-through ghost (the older look).
   - "None": no highlight at all, the selection stays (Best view etc still work).
   G.mode() returns it, G.setMode('edge' | 'glow' | 'off') changes it.
*/
(function () {
  'use strict';
  const FILL = 0x3ff0ff, RIM = 0x9ffcff, XRAY = 0x3ff0ff, SBIT = 0x80;   // stencil bit 7: the cut-face caps use bits 0-6
  const MODES = ['edge', 'glow', 'off'];
  let MODE = 'edge';
  try { const m = localStorage.getItem('sg:mode'); if (MODES.includes(m)) MODE = m; } catch (e) {}
  function make(THREE, opts) {
    opts = opts || {};
    let live = [], raf = 0, t0 = 0, kickT = 0, cur = [], scn = null, cam = null, hidden = [], cvT = 0, pill = null;
    const res = new THREE.Vector2(1, 1);
    const now = () => performance.now();
    const pulse = () => 0.5 + 0.5 * Math.sin((now() - t0) / 1000 * Math.PI * 1.6);   // ~0.8 pulses a second

    function srcKey(m) {
      try { return m.customProgramCacheKey ? String(m.customProgramCacheKey()) : ''; } catch (e) { return ''; }
    }
    // overlay material: a copy of the part's own material (so any vertex motion still applies), recoloured to glow
    function glowMat(src, kind, o) {
      let m;
      // copy only when the part's shader moves its vertices (beat, breathing, peristalsis); otherwise plain overlays are
      // more reliable, because some custom shaders paint their own colour and ignore the glow
      const moves = !!(src && src.onBeforeCompile && /transformed\s*(=|\+=|\*=)|deform\(/.test(String(src.onBeforeCompile)));
      const canCopy = !(o && o.basic) && moves && src && src.isMaterial && !src.isShaderMaterial && src.emissive && typeof src.clone === 'function';
      const FC = (o && o.color) || FILL, EC = (o && o.color) ? new THREE.Color(o.color).lerp(new THREE.Color(0xffffff), 0.15).getHex() : RIM, RC = (o && o.color) ? new THREE.Color(o.color).lerp(new THREE.Color(0xffffff), 0.45).getHex() : RIM;
      if (canCopy) {
        m = src.clone();
        const own = src.onBeforeCompile, key = srcKey(src) + '|' + (own ? own.toString().length : 0);
        m.color && m.color.setRGB(0, 0, 0);
        m.emissive.setHex(kind === 'edgeD' ? 0x02080c : kind === 'edge' ? EC : kind === 'rim' ? RC : FC); m.emissiveIntensity = 1;
        if ('roughness' in m) m.roughness = 1; if ('metalness' in m) m.metalness = 0;
        if ('clearcoat' in m) m.clearcoat = 0; if ('sheen' in m) m.sheen = 0; if ('envMapIntensity' in m) m.envMapIntensity = 0;
        if ('specularIntensity' in m) m.specularIntensity = 0;
        m.onBeforeCompile = function (sh, r) { if (own) own.call(this, sh, r); addPx(sh, this); };
        m.customProgramCacheKey = () => key + '|selglow';
      } else {
        // the fill keeps light and shade (so folds and bumps still read); the ring and ghost are flat colour
        m = kind === 'fill' ? new THREE.MeshLambertMaterial({color: FC, emissive: new THREE.Color(FC).multiplyScalar(0.45)})
          : new THREE.MeshBasicMaterial({color: kind === 'edgeD' ? 0x02080c : kind === 'edge' ? EC : kind === 'rim' ? RC : FC});
        if (src && src.clippingPlanes) m.clippingPlanes = src.clippingPlanes;
        if (src && src.clipIntersection) m.clipIntersection = src.clipIntersection;
        m.onBeforeCompile = function (sh) { addPx(sh, this); };
        m.customProgramCacheKey = () => 'selglow-basic-' + kind;
      }
      m.userData = {selglow: kind};
      m.transparent = true; m.depthWrite = false; m.fog = false; m.toneMapped = false;
      m.blending = THREE.NormalBlending; m.alphaTest = 0; m.wireframe = false;
      m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
      if (kind === 'rim') { m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1; }
      if (kind === 'xray') { m.depthTest = false; m.side = THREE.FrontSide; }
      m.__px = {value: 0}; m.__res = {value: res};
      return m;
    }
    // push the outline outwards by a fixed number of screen pixels, along the surface normal as seen on screen
    function addPx(sh, m) {
      sh.uniforms.uSgPx = m.__px; sh.uniforms.uSgRes = m.__res;
      sh.vertexShader = 'uniform float uSgPx;\nuniform vec2 uSgRes;\n' + sh.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\nif (uSgPx > 0.0) { vec3 sgN = normalize(normalMatrix * normal); vec2 sgD = (projectionMatrix * vec4(sgN, 0.0)).xy;' +
        ' float sgL = length(sgD); if (sgL > 1e-5) gl_Position.xy += (sgD / sgL) * uSgPx * 2.0 / uSgRes * gl_Position.w; }');
    }
    function targets(x, out) {
      if (!x) return out;
      if (Array.isArray(x) && x.length >= 2 && x[0] && x[0].isObject3D && x[1] && x[1].isBufferGeometry) { out.push({p: x[0], g: x[1], m: x[0].material}); return out; }
      if (Array.isArray(x)) { for (const y of x) targets(y, out); return out; }
      if (x.isMesh && !x.isInstancedMesh && !x.isSkinnedMesh) { if (!(x.userData && x.userData.selglowOv)) out.push({p: x, g: x.geometry, m: x.material}); return out; }
      if (x.isObject3D) x.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.visible && !(o.userData && o.userData.selglowOv)) out.push({p: o, g: o.geometry, m: o.material}); });
      return out;
    }
    function hasNormals(g) { return !!(g && g.attributes && g.attributes.normal); }
    const NC = new WeakMap();
    function withNormals(g) {
      if (hasNormals(g)) return g;
      if (NC.has(g)) return NC.get(g);
      const c = new THREE.BufferGeometry(); c.setAttribute('position', g.attributes.position); if (g.index) c.setIndex(g.index);
      try { c.computeVertexNormals(); } catch (e) { return g; }
      c.boundingSphere = g.boundingSphere; NC.set(g, c); return c;
    }
    function add(t, kind, o) {
      const src = Array.isArray(t.m) ? t.m[0] : t.m;
      const mat = glowMat(src, kind, o);
      let g = t.g;
      if (kind === 'rim' || kind === 'edge' || kind === 'edgeD' || (kind === 'fill' && mat.isMeshLambertMaterial)) g = withNormals(g);
      if (kind === 'rim') mat.side = o.rim === 'both' ? THREE.DoubleSide : THREE.BackSide;
      else if (kind === 'edge' || kind === 'edgeD') {
        // drawn over everything, but only outside the part's own pixels (stencil bit 7 clear)
        mat.side = THREE.DoubleSide; mat.depthTest = false; mat.polygonOffset = false;
        Object.assign(mat, {stencilWrite: true, stencilRef: 0, stencilFunc: THREE.EqualStencilFunc, stencilFuncMask: SBIT, stencilWriteMask: 0,
          stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.KeepStencilOp});
      }
      else if (kind === 'fill') mat.side = src && src.side === THREE.DoubleSide ? THREE.DoubleSide : THREE.FrontSide;
      const ov = new THREE.Mesh(g, mat);
      ov.userData = {selglowOv: true, kind}; ov.raycast = () => {}; ov.castShadow = false; ov.receiveShadow = false; ov.frustumCulled = false;
      ov.renderOrder = kind === 'xray' ? 996 : kind === 'edgeD' ? 997 : kind === 'edge' ? 998 : kind === 'rim' ? 994 : 995;
      let st = null;
      ov.onBeforeRender = function (r, sc, ca) {
        if (sc && sc.isScene) scn = sc; if (ca && ca.isCamera) cam = ca;
        if (r && r.domElement) res.set(Math.max(1, r.domElement.clientWidth || r.domElement.width), Math.max(1, r.domElement.clientHeight || r.domElement.height));
        const k = pulse();
        if (kind === 'fill') mat.opacity = o.fill * (0.55 + 0.45 * k);
        else if (kind === 'rim') { mat.opacity = o.rim === 'both' ? 0.7 : 0.95; mat.__px.value = o.px * (0.75 + 0.5 * k); }
        else if (kind === 'edge' || kind === 'edgeD') {
          if (st === null) st = hasSt(r);
          if (!st) { mat.stencilWrite = false; mat.depthTest = true; mat.side = o.rim === 'both' ? THREE.DoubleSide : THREE.BackSide; }   // no stencil buffer: the old depth-tested ring
          const w = Math.max(2.5, o.px) * (0.85 + 0.3 * k);
          if (kind === 'edge') { mat.opacity = 1; mat.__px.value = w; } else { mat.opacity = 0.75; mat.__px.value = w + 2; }
        }
        else mat.opacity = o.xray * (0.6 + 0.4 * k);
      };
      const XC = o.color || XRAY; if (kind === 'xray' && mat.emissive) mat.emissive.setHex(XC); else if (kind === 'xray' && mat.color) mat.color.setHex(XC);
      t.p.add(ov); live.push(ov);
    }
    // stencil helpers. 'swr' marks the part's pixels (bit 7), 'sclr' is a full-screen pass that clears bit 7 (before and after,
    // so the sims' own cut-face stencil counts are never disturbed)
    let QUAD = null;
    function hasSt(r) { try { const a = r.getContext().getContextAttributes(); return !!(a && a.stencil); } catch (e) { return false; } }
    function sten(t, kind, order) {
      let g, m;
      if (kind === 'sclr') {
        if (!QUAD) { QUAD = new THREE.BufferGeometry(); QUAD.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); }
        g = QUAD;
        m = new THREE.ShaderMaterial({vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.0); }'});
        Object.assign(m, {stencilRef: 0, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp});
      } else {
        const src = Array.isArray(t.m) ? t.m[0] : t.m;
        m = glowMat(src, 'mask', lastO); g = t.g;
        m.side = THREE.DoubleSide;
        Object.assign(m, {stencilRef: SBIT, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp});
      }
      Object.assign(m, {transparent: true, depthTest: false, depthWrite: false, colorWrite: false, stencilWrite: true, stencilWriteMask: SBIT, stencilFuncMask: 0xff});
      m.userData = {selglow: kind};
      const ov = new THREE.Mesh(g, m);
      ov.userData = {selglowOv: true, kind}; ov.raycast = () => {}; ov.frustumCulled = false; ov.renderOrder = order;
      ov.onBeforeRender = function (r) { m.stencilWrite = hasSt(r); };
      t.p.add(ov); live.push(ov);
    }
    function loop() {
      raf = 0; if (!live.length) return;
      if (opts.kick && now() - kickT > 30) { kickT = now(); try { opts.kick(); } catch (e) {} }
      raf = requestAnimationFrame(loop);
    }
    // ---------- clear view: hide what blocks the selected part ----------
    const rc = new THREE.Raycaster(), V = THREE.Vector3;
    function unhide() {
      for (const m of hidden) m.visible = true;
      if (hidden.length && opts.kick) try { opts.kick(); } catch (e) {}
      hidden = []; if (pill) pill.style.display = 'none';
    }
    function arm() {
      clearTimeout(cvT); let last = null, still = 0, tries = 0;
      const tick = () => {
        tries++; if (!cur.length || !cam || !scn) { if (tries < 16) cvT = setTimeout(tick, 250); return; }
        const p = cam.position.clone(); cam.updateMatrixWorld();
        if (last && p.distanceTo(last) < 1e-4 * Math.max(1, p.length())) still++; else still = 0;
        last = p;
        if (still >= 2 || tries >= 16) block(); else cvT = setTimeout(tick, 250);
      };
      cvT = setTimeout(tick, 350);
    }
    function block() {
      const mine = new Set(); for (const t of cur) { t.p.traverse(o => mine.add(o)); }
      const camPos = new V(); cam.getWorldPosition(camPos);
      const pts = [];
      for (const t of cur.slice(0, 12)) {
        const g = t.g; if (!g.boundingSphere) g.computeBoundingSphere(); const bs = g.boundingSphere; if (!bs) continue;
        t.p.updateWorldMatrix(true, false);
        const c = bs.center.clone().applyMatrix4(t.p.matrixWorld), sc = new V(); t.p.matrixWorld.decompose(new V(), new THREE.Quaternion(), sc);
        const r = bs.radius * Math.max(sc.x, sc.y, sc.z);
        pts.push([c, r]);
      }
      if (!pts.length) return;
      // sample the centre of each part and a ring around the biggest one
      const big = pts.reduce((a, b) => b[1] > a[1] ? b : a), dirC = big[0].clone().sub(camPos).normalize();
      const up = Math.abs(dirC.y) > .9 ? new V(1, 0, 0) : new V(0, 1, 0), ax1 = new V().crossVectors(dirC, up).normalize(), ax2 = new V().crossVectors(dirC, ax1).normalize();
      const samples = pts.slice(0, 6).map(x => [x[0], x[1]]);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; samples.push([big[0].clone().addScaledVector(ax1, Math.cos(a) * big[1] * .5).addScaledVector(ax2, Math.sin(a) * big[1] * .5), big[1]]); }
      const found = new Set();
      for (const [pt, r] of samples) {
        const d = pt.clone().sub(camPos), dist = d.length(); if (dist < 1e-6) continue;
        rc.set(camPos, d.normalize()); rc.near = 0; rc.far = dist;
        let hits = []; try { hits = rc.intersectObjects(scn.children, true); } catch (e) { continue; }
        for (const h of hits) {
          const o = h.object;
          if (!o.isMesh || mine.has(o) || (o.userData && o.userData.selglowOv) || h.distance > dist - r * .35) continue;
          let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) { vis = false; break; } if (!vis) continue;
          const m = Array.isArray(o.material) ? o.material[0] : o.material;
          if (m && m.transparent && (m.opacity ?? 1) < .35) continue;
          found.add(o);
        }
      }
      if (!found.size) return;
      for (const o of found) { o.visible = false; hidden.push(o); }
      if (opts.kick) try { opts.kick(); } catch (e) {}
      showPill();
    }
    function showPill(msg) {
      if (!pill) {
        pill = document.createElement('div');
        pill.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:9989;display:none;gap:8px;align-items:center;background:rgba(10,18,24,.94);color:#e6eef4;border:1px solid #3ff0ff;border-radius:18px;padding:5px 6px 5px 12px;font:600 13px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.5);max-width:calc(100vw - 20px)';
        pill.innerHTML = '<span></span><button type="button" style="background:#14394a;color:#e6eef4;border:1px solid #3ff0ff;border-radius:12px;padding:4px 10px;font:600 12.5px system-ui,sans-serif;cursor:pointer">Show them</button>';
        pill.querySelector('button').onclick = unhide; document.body.appendChild(pill);
      }
      pill.querySelector('span').textContent = msg || ('Hid ' + hidden.length + ' part' + (hidden.length > 1 ? 's' : '') + ' blocking the view');
      pill.style.display = 'flex';
    }
    document.addEventListener('click', e => {
      const b = e.target && e.target.closest && e.target.closest('button');
      if (!b) return;
      const t = (b.textContent || b.title || '').trim();
      if (/best view/i.test(t)) { unhide(); arm(); watch('best'); tuck(b); }
      else if (ALONE.test(t) && !b.closest('#bctrav')) { watch('alone', b); tuck(b); }
    }, true);
    // on a phone the info card sits on top of the 3D view, so the change happened unseen behind it: fold the card down
    function canvasRect() { const c = (window.__simAd && window.__simAd.canvas) || (window.__simC && window.__simC.get && window.__simC.get().renderer && window.__simC.get().renderer.domElement); return c ? c.getBoundingClientRect() : null; }
    if (!document.getElementById('sgmin')) { const st = document.createElement('style'); st.id = 'sgmin'; st.textContent = '.pop.min{height:auto!important;min-height:0!important}'; document.head.appendChild(st); }   // a folded card shrinks to its title bar
    function tuck(b) {
      if (innerWidth > 700) return;
      setTimeout(() => {
        const pop = b.closest('.pop'), cr = canvasRect(); if (!pop || !cr || pop.classList.contains('min')) return;
        const mn = pop.querySelector('.emin, [aria-label="Minimize"], [aria-label="Minimize"]'); if (!mn) return;
        const pr = pop.getBoundingClientRect(), w = Math.max(0, Math.min(pr.right, cr.right) - Math.max(pr.left, cr.left)), h = Math.max(0, Math.min(pr.bottom, cr.bottom) - Math.max(pr.top, cr.top));
        if (w * h > 0.3 * cr.width * cr.height) {
          mn.click();
          // a card pinned by both its top and bottom edge would stay full height: let it shrink to its title bar
          if (pop.classList.contains('min') && pop.getBoundingClientRect().height > 120 && pop.style.top && pop.style.top !== 'auto') pop.style.bottom = 'auto';
        }
      }, 0);
    }
    // ---- view buttons never do nothing ----
    // A "Best view" press right after the card already flew there, or an "On its own" / "Show it alone" press when the part is
    // already alone (or a case blocks isolating it), used to change nothing on screen. Watch each press; if the camera and
    // what is shown are still the same a moment later, turn to another side of the part, or hide everything else.
    const ALONE = /on its own|it alone|show only|^\W*isolate$/i;
    let wT = 0, side = 1;
    function rig() {
      const C = window.__simC, g = C && C.get && C.get();
      const camera = (g && g.camera) || cam, controls = g && g.controls;
      return {camera, controls, scene: (g && g.scene) || scn, kick() { if (C && C.S) C.S.dirty = true; if (controls && controls.dispatchEvent) controls.dispatchEvent({type: 'change'}); if (opts.kick) try { opts.kick(); } catch (e) {} }};
    }
    function snap() {
      const R = rig(); if (!R.camera || !R.scene) return null;
      let v = 0, h = 0;
      R.scene.traverse(o => {
        if (!(o.isMesh || o.isLine) || (o.userData && o.userData.selglowOv)) return;
        for (let q = o; q; q = q.parent) if (!q.visible) return;
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        v++; h = (h * 31 + o.id * 7 + (m ? m.id * 13 + ((m.opacity ?? 1) < 0.5 ? 1 : 0) : 0)) % 1000000007;
      });
      return {p: R.camera.position.clone(), t: R.controls ? R.controls.target.clone() : null, v, h};
    }
    function same(a, b, camOnly) {   // Best view: only a camera move counts (hiding blockers alone is easy to miss)
      if (!a || !b) return true;
      const tol = 0.01 * Math.max(1, a.p.length());
      return a.p.distanceTo(b.p) < tol && (!a.t || a.t.distanceTo(b.t) < tol) && (camOnly || (a.v === b.v && a.h === b.h));
    }
    function watch(kind) {
      clearTimeout(wT); const s0 = snap(); if (!s0) return; let n = 0;
      const tick = () => {
        n++; const s1 = snap();
        if (!same(s0, s1, kind === 'best')) return;                    // the button did its job
        if (n < 4) { wT = setTimeout(tick, 250); return; }
        if (kind === 'best') turnAround(); else alone();
      };
      wT = setTimeout(tick, 300);
    }
    function partBall() {
      const box = new THREE.Box3(), bb = new THREE.Box3();
      for (const t of cur) { const g = t.g; if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingBox) continue; t.p.updateWorldMatrix(true, false); bb.copy(g.boundingBox).applyMatrix4(t.p.matrixWorld); box.union(bb); }
      if (box.isEmpty()) return null;
      const sp = box.getBoundingSphere(new THREE.Sphere()); return [sp.center, Math.max(sp.radius, 1e-3)];
    }
    function turnAround() {
      const R = rig(); if (!R.camera || !R.controls) return;
      const ball = cur.length ? partBall() : null;
      const c = ball ? ball[0] : R.controls.target.clone(), off = R.camera.position.clone().sub(R.controls.target);
      let dist = off.length();
      if (ball) { const fov = (R.camera.fov || 45) * Math.PI / 360; dist = Math.max(ball[1] / Math.tan(fov) * 1.6 / Math.min(1, Math.max(.5, R.camera.aspect || 1)), ball[1] * 2.2, (R.camera.near || .1) * 4); }
      side = -side;
      const dir = off.normalize().applyAxisAngle(new V(0, 1, 0), side * Math.PI * 0.42);
      const p0 = R.camera.position.clone(), t0c = R.controls.target.clone(), p1 = c.clone().addScaledVector(dir, dist), T0 = now();
      const step = () => {
        const k = Math.min(1, (now() - T0) / 750), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        R.controls.target.lerpVectors(t0c, c, e);
        // swing round the part rather than cutting through it
        const a = p0.clone().sub(t0c), b = p1.clone().sub(c), la = a.length(), lb = b.length();
        const d = a.normalize().lerp(b.normalize(), e); if (d.lengthSq() < 1e-6) d.copy(b);
        R.camera.position.copy(R.controls.target).addScaledVector(d.normalize(), la + (lb - la) * e);
        R.controls.update(); R.kick();
        if (k < 1) requestAnimationFrame(step); else { arm(); toast('Already at the best view, so it turned to show another side'); }
      };
      requestAnimationFrame(step);
    }
    function alone() {
      const R = rig(); if (!R.scene) return;
      if (!cur.length) { toast('Tap a part first, then press this again'); return; }
      const mine = new Set(), up = new Set();
      for (const t of cur) { t.p.traverse(o => mine.add(o)); for (let q = t.p; q; q = q.parent) up.add(q); }
      const hide = [];
      R.scene.traverse(o => {
        if (!(o.isMesh || o.isLine || o.isPoints) || mine.has(o) || up.has(o) || (o.userData && o.userData.selglowOv)) return;
        for (let q = o; q; q = q.parent) if (!q.visible) return;
        hide.push(o);
      });
      if (!hide.length) { toast('It is already shown on its own'); turnAround(); return; }
      unhide();
      for (const o of hide) { o.visible = false; hidden.push(o); }
      R.kick(); showPill('Showing it on its own');
      if (R.controls) turnAround0();
    }
    function turnAround0() {   // after isolating, frame the part from where the camera already looks
      const R = rig(), ball = partBall(); if (!ball || !R.controls) return;
      const fov = (R.camera.fov || 45) * Math.PI / 360, dist = Math.max(ball[1] / Math.tan(fov) * 1.6 / Math.min(1, Math.max(.5, R.camera.aspect || 1)), ball[1] * 2.2);
      const dir = R.camera.position.clone().sub(R.controls.target).normalize(), t0c = R.controls.target.clone(), p0 = R.camera.position.clone(), p1 = ball[0].clone().addScaledVector(dir, dist), T0 = now();
      const step = () => { const k = Math.min(1, (now() - T0) / 600); R.controls.target.lerpVectors(t0c, ball[0], k); R.camera.position.lerpVectors(p0, p1, k); R.controls.update(); R.kick(); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    // ---- highlight style chips (Edge / Glow / None), shown on the 3D view while something is selected ----
    let barEl = null;
    function viewRect() {
      const r = canvasRect(); if (r && r.width > 50) return r;
      let best = null, ba = 0;
      for (const c of document.querySelectorAll('canvas')) { const q = c.getBoundingClientRect(); const ar = q.width * q.height; if (ar > ba && q.width > 0 && getComputedStyle(c).visibility !== 'hidden') { ba = ar; best = q; } }
      return best;
    }
    function bar() {
      if (!document.body) return;
      if (!barEl) {
        barEl = document.createElement('div'); barEl.id = 'sgbar';
        const st = document.createElement('style');
        st.textContent = '#sgbar{position:fixed;z-index:9988;display:none;align-items:center;gap:3px;background:rgba(8,14,20,.88);border:1px solid #2b4b5a;border-radius:16px;padding:3px 4px 3px 9px;font:600 13px system-ui,sans-serif;color:#9fb6c3;box-shadow:0 3px 10px rgba(0,0,0,.45);max-width:calc(100vw - 16px);flex-wrap:wrap}' +
          '#sgbar button{all:unset;cursor:pointer;padding:3px 9px;border-radius:12px;color:#dce9f0;font:600 13px system-ui,sans-serif;white-space:nowrap}' +
          '#bchl{display:none!important}#sgbar button:hover,#sgbar button:focus-visible{background:rgba(70,140,170,.3)}#sgbar button[aria-pressed="true"]{background:#14394a;color:#fff;box-shadow:inset 0 0 0 1px var(--sgc,#3ff0ff)}';
        document.head.appendChild(st);
        barEl.innerHTML = '<span>Highlight</span>' +
          '<button type="button" data-m="edge" title="Bright outline around the edge only, so you see the part in its own color">◯ Edge</button>' +
          '<button type="button" data-m="glow" title="Outline plus a colored glow over the part">✨ Glow</button>' +
          '<button type="button" data-m="off" title="No highlight: see the part exactly as it is">◌ None</button>';
        barEl.addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (b) { e.stopPropagation(); api.setMode(b.dataset.m); } });
        document.body.appendChild(barEl);
        addEventListener('resize', () => bar());
      }
      const on = cur.length > 0 && !window.__hlOff;
      if (!on) { barEl.style.display = 'none'; return; }
      const c = new THREE.Color((opts.color || (lastO && lastO.color)) || FILL);
      barEl.style.setProperty('--sgc', '#' + c.getHexString());
      for (const b of barEl.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.m === MODE ? 'true' : 'false');
      barEl.style.display = 'flex';
      place(true);
      if (!barT) barT = setInterval(() => { if (barEl.style.display !== 'none') place(false); }, 1200);
    }
    // put the chips on a free spot of the 3D view (not over a button, card or menu), trying corners and edges in turn
    let barT = 0;
    function hits(x, y, w, h, cv) {
      let bad = 0;
      for (const [fx, fy] of [[.04, .15], [.96, .15], [.04, .85], [.96, .85], [.5, .5], [.27, .5], [.73, .5]]) {
        const px = x + w * fx, py = y + h * fy;
        if (px < 0 || py < 0 || px > innerWidth || py > innerHeight) { bad += 3; continue; }
        const top = document.elementsFromPoint(px, py).find(e => e !== barEl && !barEl.contains(e));
        if (!top) { bad++; continue; }
        if (top === cv || (cv && top.contains(cv))) continue;
        bad += /^(BUTTON|SELECT|INPUT|A|TEXTAREA)$/.test(top.tagName) || top.closest('button,select,input,a,[role=button],.pop,.popup,.card') ? 3 : 1;
      }
      return bad;
    }
    function place(force) {
      const cvs = [...document.querySelectorAll('canvas')]; let cv = null, ba = 0;
      for (const c of cvs) { const q = c.getBoundingClientRect(); if (q.width * q.height > ba) { ba = q.width * q.height; cv = c; } }
      const r0 = viewRect(); if (!r0) { barEl.style.left = '8px'; barEl.style.top = 'auto'; barEl.style.bottom = '8px'; return; }
      const L = Math.max(0, r0.left), T = Math.max(0, r0.top), R = Math.min(innerWidth, r0.right), B = Math.min(innerHeight, r0.bottom);
      const w = barEl.offsetWidth, h = barEl.offsetHeight, pad = 8;
      if (!force) { const q = barEl.getBoundingClientRect(); if (q.left >= L - 1 && q.right <= R + 1 && q.top >= T - 1 && q.bottom <= B + 1 && hits(q.left, q.top, q.width, q.height, cv) === 0) return; }
      const xs = [L + pad, R - w - pad, (L + R - w) / 2], ys = [B - h - pad, T + pad, B - h - pad - 44, T + pad + 44, B - h - pad - 88, T + pad + 88, (T + B - h) / 2];
      let best = null;
      scan: for (const y of ys) for (const x of xs) {
        if (x < L || y < T || x + w > R + 1 || y + h > B + 1) continue;
        const k = hits(x, y, w, h, cv); if (!best || k < best[0]) best = [k, x, y]; if (k === 0) break scan;
      }
      if (!best) best = [0, L + pad, B - h - pad];
      barEl.style.left = Math.round(best[1]) + 'px'; barEl.style.top = Math.round(best[2]) + 'px'; barEl.style.bottom = 'auto';
    }
    let toastEl = null, toastT = 0;
    function toast(msg) {
      if (!toastEl) { toastEl = document.createElement('div'); toastEl.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(58px + env(safe-area-inset-bottom,0px));z-index:9990;background:rgba(10,18,24,.94);color:#e6eef4;border:1px solid #3ff0ff;border-radius:14px;padding:6px 12px;font:600 13px system-ui,sans-serif;max-width:calc(100vw - 30px);text-align:center;pointer-events:none;transition:opacity .4s'; document.body.appendChild(toastEl); }
      const cr = canvasRect(); toastEl.style.top = Math.max(8, cr ? cr.top + 10 : 70) + 'px'; toastEl.style.bottom = 'auto';
      toastEl.textContent = msg; toastEl.style.opacity = '1'; toastEl.style.display = 'block';
      clearTimeout(toastT); toastT = setTimeout(() => { toastEl.style.opacity = '0'; }, 2600);
    }
    // closing an info card (its × button) also turns the glow off
    document.addEventListener('click', e => {
      const b = e.target && e.target.closest && e.target.closest('button');
      if (!b || !live.length) return;
      const close = b.matches('.x, .ex, .px, [aria-label="Close"], [aria-label="close"]') || b.textContent.trim() === '×';
      if (close && b.closest('.pop, .popup, .card, .info, [id^="pop"], #pick, #explain, #selbar, #xinfo, .ib, .icard')) api.clear();
    }, true);
    let lastO = null;
    function drop() { for (const ov of live) { if (ov.parent) ov.parent.remove(ov); if (ov.material) ov.material.dispose(); } live = []; }
    function draw() {
      drop(); const o = lastO;
      if (!cur.length || !o || window.__hlOff || MODE === 'off') { kickNow(); return; }   // highlights off: keep the selection (Best view still works) but draw nothing
      t0 = now();
      // the edge: mark the part's own pixels in the stencil, then draw the widened outline only outside them,
      // over everything (so it shows even when the part is behind others) without tinting the part itself
      sten(cur[0], 'sclr', 990);
      for (const t of cur) sten(t, 'swr', 991);
      for (const t of cur) { if (o.rim !== false) { add(t, 'edgeD', o); add(t, 'edge', o); } }
      if (MODE === 'glow') for (const t of cur) { add(t, 'fill', o); if (o.xray) add(t, 'xray', o); }
      sten(cur[0], 'sclr', 999);
      if (!raf) raf = requestAnimationFrame(loop);
      kickNow(); bar();
    }
    function kickNow() { if (opts.kick) try { opts.kick(); } catch (e) {} const C = window.__simC; if (C && C.S) C.S.dirty = true; }
    const api = {
      show(x, o) {
        api.clear();
        o = Object.assign({rim: 'back', xray: 0.22, fill: 0.62, px: 3.5}, opts.defaults || {}, o || {});
        if (o.xray === true) o.xray = 0.22;
        const ts = targets(x, []).slice(0, 60);
        if (!ts.length) { bar(); return false; }
        cur = ts; lastO = o;
        draw(); bar();
        return true;
      },
      clear() {
        drop(); cur = []; lastO = null; unhide(); bar();
      },
      mode() { return MODE; },
      setMode(m) {
        if (!MODES.includes(m)) return; MODE = m;
        try { localStorage.setItem('sg:mode', m); } catch (e) {}
        draw(); bar();
      },
      clearView() { arm(); },
      unhide() { unhide(); },
      get active() { return live.length > 0; },
      get selected() { return cur.length > 0; }
    };
    window.__selglow = api;
    return api;
  }
  window.SelGlow = make;
})();
