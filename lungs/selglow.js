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
*/
(function () {
  'use strict';
  const FILL = 0x3ff0ff, RIM = 0x9ffcff, XRAY = 0x3ff0ff;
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
      const FC = (o && o.color) || FILL, RC = (o && o.color) ? new THREE.Color(o.color).lerp(new THREE.Color(0xffffff), 0.45).getHex() : RIM;
      if (canCopy) {
        m = src.clone();
        const own = src.onBeforeCompile, key = srcKey(src) + '|' + (own ? own.toString().length : 0);
        m.color && m.color.setRGB(0, 0, 0);
        m.emissive.setHex(kind === 'rim' ? RC : FC); m.emissiveIntensity = 1;
        if ('roughness' in m) m.roughness = 1; if ('metalness' in m) m.metalness = 0;
        if ('clearcoat' in m) m.clearcoat = 0; if ('sheen' in m) m.sheen = 0; if ('envMapIntensity' in m) m.envMapIntensity = 0;
        if ('specularIntensity' in m) m.specularIntensity = 0;
        m.onBeforeCompile = function (sh, r) { if (own) own.call(this, sh, r); addPx(sh, this); };
        m.customProgramCacheKey = () => key + '|selglow';
      } else {
        // the fill keeps light and shade (so folds and bumps still read); the ring and ghost are flat colour
        m = kind === 'fill' ? new THREE.MeshLambertMaterial({color: FC, emissive: new THREE.Color(FC).multiplyScalar(0.45)})
          : new THREE.MeshBasicMaterial({color: kind === 'rim' ? RC : FC});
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
      if (kind === 'rim' || (kind === 'fill' && mat.isMeshLambertMaterial)) g = withNormals(g);
      if (kind === 'rim') mat.side = o.rim === 'both' ? THREE.DoubleSide : THREE.BackSide;
      else if (kind === 'fill') mat.side = src && src.side === THREE.DoubleSide ? THREE.DoubleSide : THREE.FrontSide;
      const ov = new THREE.Mesh(g, mat);
      ov.userData = {selglowOv: true, kind}; ov.raycast = () => {}; ov.castShadow = false; ov.receiveShadow = false; ov.frustumCulled = false;
      ov.renderOrder = kind === 'xray' ? 998 : kind === 'rim' ? 996 : 997;
      ov.onBeforeRender = function (r, sc, ca) {
        if (sc && sc.isScene) scn = sc; if (ca && ca.isCamera) cam = ca;
        if (r && r.domElement) res.set(Math.max(1, r.domElement.clientWidth || r.domElement.width), Math.max(1, r.domElement.clientHeight || r.domElement.height));
        const k = pulse();
        if (kind === 'fill') mat.opacity = o.fill * (0.55 + 0.45 * k);
        else if (kind === 'rim') { mat.opacity = o.rim === 'both' ? 0.7 : 0.95; mat.__px.value = o.px * (0.75 + 0.5 * k); }
        else mat.opacity = o.xray * (0.6 + 0.4 * k);
      };
      const XC = o.color || XRAY; if (kind === 'xray' && mat.emissive) mat.emissive.setHex(XC); else if (kind === 'xray' && mat.color) mat.color.setHex(XC);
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
    function showPill() {
      if (!pill) {
        pill = document.createElement('div');
        pill.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:9989;display:none;gap:8px;align-items:center;background:rgba(10,18,24,.94);color:#e6eef4;border:1px solid #3ff0ff;border-radius:18px;padding:5px 6px 5px 12px;font:600 13px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.5);max-width:calc(100vw - 20px)';
        pill.innerHTML = '<span></span><button type="button" style="background:#14394a;color:#e6eef4;border:1px solid #3ff0ff;border-radius:12px;padding:4px 10px;font:600 12.5px system-ui,sans-serif;cursor:pointer">Show them</button>';
        pill.querySelector('button').onclick = unhide; document.body.appendChild(pill);
      }
      pill.querySelector('span').textContent = 'Hid ' + hidden.length + ' part' + (hidden.length > 1 ? 's' : '') + ' blocking the view';
      pill.style.display = 'flex';
    }
    document.addEventListener('click', e => {
      const b = e.target && e.target.closest && e.target.closest('button');
      if (b && /best view/i.test(b.textContent || b.title || '')) { unhide(); arm(); }
    }, true);
    // closing an info card (its × button) also turns the glow off
    document.addEventListener('click', e => {
      const b = e.target && e.target.closest && e.target.closest('button');
      if (!b || !live.length) return;
      const close = b.matches('.x, .ex, .px, [aria-label="Close"], [aria-label="close"]') || b.textContent.trim() === '×';
      if (close && b.closest('.pop, .popup, .card, .info, [id^="pop"], #pick, #explain, #selbar, #xinfo, .ib, .icard')) api.clear();
    }, true);
    const api = {
      show(x, o) {
        api.clear();
        o = Object.assign({rim: 'back', xray: 0.22, fill: 0.62, px: 3.5}, opts.defaults || {}, o || {});
        if (o.xray === true) o.xray = 0.22;
        const ts = targets(x, []).slice(0, 60);
        if (!ts.length) return false;
        cur = ts;
        t0 = now();
        for (const t of ts) {
          if (o.rim) add(t, 'rim', o);
          add(t, 'fill', o);
          if (o.xray) add(t, 'xray', o);
        }
        if (!raf) raf = requestAnimationFrame(loop);
        return true;
      },
      clear() {
        for (const ov of live) { if (ov.parent) ov.parent.remove(ov); if (ov.material) ov.material.dispose(); }
        live = []; cur = []; unhide();
      },
      clearView() { arm(); },
      unhide() { unhide(); },
      get active() { return live.length > 0; }
    };
    window.__selglow = api;
    return api;
  }
  window.SelGlow = make;
})();
