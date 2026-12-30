// Turning, zooming and sliding the camera with a finger or the mouse, for every simulator. Master copy: tools/OrbitControls.js,
// the same file stands in each simulator's folder. It has the names of three.js' own OrbitControls, so nothing else has to know.
//
// What is different is when the camera moves. The original moved it with every signal of the finger and once more with every
// picture. One picture gets no signal, the next one three, so the model turned in small jerks; and because each step took only
// a share of what was left, it trailed the finger by a tenth of a second, on a slow device by half a second (2026-12-29).
// Here a signal is only noted down with its time, and the camera moves once per picture, by the time that has really gone by:
//   1. where was the finger 16 ms before this picture? That is worked out between the two signals around that moment.
//   2. The rest of the unevenness goes into a short follow-up (FOLLOW).
//   3. Let go while it moves, and the model rolls out from exactly the speed it had. Held still before that, it stays.
//   4. The wheel glides to its goal. Two fingers on a screen hold the places they touch; a pinch on a trackpad works too.
// All times are in milliseconds.
const LAG = 16, AHEAD = 8, FOLLOW = 22, SPEED = 70, TURN = 0, DOLLY = 1, SLIDE = 2, BOTH = 3, ZOOMTURN = 4, NONE = -1, PI2 = 2 * Math.PI;
const near = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export class OrbitControls {
  constructor(object, domElement) {
    const V3 = object.position.constructor, Quat = object.quaternion.constructor, me = this;
    Object.assign(me, {
      object, domElement, enabled: true, target: new V3(), cursor: new V3(), minTargetRadius: 0, maxTargetRadius: Infinity,
      minDistance: 0, maxDistance: Infinity, minZoom: 0, maxZoom: Infinity, minPolarAngle: 0, maxPolarAngle: Math.PI, minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity,
      enableDamping: false, dampingFactor: 0.05, enableZoom: true, zoomSpeed: 1, enableRotate: true, rotateSpeed: 1, enablePan: true, panSpeed: 1, screenSpacePanning: true,
      zoomToCursor: false, autoRotate: false, autoRotateSpeed: 2, mouseButtons: {LEFT: 0, MIDDLE: 1, RIGHT: 2}, touches: {ONE: 0, TWO: 2}
    });
    domElement.style.touchAction = 'none';

    // ---- events: the few that three.js' EventDispatcher offers
    const ears = {};
    me.addEventListener = (k, f) => { const l = ears[k] || (ears[k] = []); if (!l.includes(f)) l.push(f); };
    me.hasEventListener = (k, f) => !!ears[k] && ears[k].includes(f);
    me.removeEventListener = (k, f) => { if (ears[k]) ears[k] = ears[k].filter(g => g !== f); };
    me.dispatchEvent = e => { const l = ears[e.type]; if (l) { e.target = me; for (const f of l.slice()) f.call(me, e); } };

    // ---- time: that of the picture being made, the same for everything asked during it
    let last = -1, even = 16.7;
    const clock = () => { const t = typeof document !== 'undefined' && document.timeline ? document.timeline.currentTime : null; return typeof t === 'number' ? t : performance.now(); };
    function passed(t) {
      if (last < 0) { last = t; return 16.7; }
      let d = t - last; if (d <= 0) return 0; last = t; if (d > 250) return 250;
      if (Math.abs(d - even) < 4) { even += (d - even) * 0.1; return even; }          // browsers round their clocks: a steady 60 a second stays steady
      even = d; return d;
    }

    // ---- fingers. q: signals of the last tenth of a second, x y: where the follow-up is, on: has it left its starting place?
    const P = new Map(); let mode = NONE, zoomAt = null, wheel = 0, wheelT = 80, roll = null, tail = null;
    const time = e => { const n = performance.now(), t = e.timeStamp; return Math.abs(n - t) < 1000 ? t : n; };
    function note(p, e) { const t = time(e), l = p.q[p.q.length - 1]; if (t <= l.t && p.q.length > 1) { l.x = e.clientX; l.y = e.clientY; } else p.q.push({t: Math.max(t, l.t + 0.1), x: e.clientX, y: e.clientY}); }
    function place(p, t) {                              // where was this finger at the time t?
      const q = p.q; let i = q.length - 1;
      if (t >= q[i].t) {                                // no newer signal yet: for a few milliseconds it goes on as it was going
        const b = q[i], a = q[Math.max(0, i - 2)], d = b.t - a.t, g = i && b.t - q[i - 1].t < 40 && d > 4 ? Math.min(t - b.t, AHEAD) / d : 0;
        return g ? {x: b.x + (b.x - a.x) * g, y: b.y + (b.y - a.y) * g} : b;
      }
      while (i > 0 && q[i - 1].t > t) i--; if (!i) return q[0];
      const a = q[i - 1], b = q[i], u = (t - a.t) / (b.t - a.t); return {x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u};
    }
    function anew(p) { const l = p.q[p.q.length - 1]; p.q = [l]; p.x = p.gx = l.x; p.y = p.gy = l.y; }  // count from here on
    function begin(m) { mode = m; P.forEach(anew); roll = tail = null; if (m !== NONE) me.dispatchEvent({type: 'start'}); }

    function down(e) {
      if (!me.enabled) return; P.delete(e.pointerId);    // still there: its end was never told (released outside the window)
      if (!P.size) { try { domElement.setPointerCapture(e.pointerId); } catch (x) {} domElement.addEventListener('pointermove', move); domElement.addEventListener('pointerup', up); }
      const touch = e.pointerType === 'touch', p = {q: [{t: time(e), x: e.clientX, y: e.clientY}], x: e.clientX, y: e.clientY, gx: e.clientX, gy: e.clientY, on: false, slop: touch ? 4 : 1.5};
      if (!touch) P.clear(); P.set(e.pointerId, p); wheel = 0;
      if (touch) {
        if (P.size === 1) { const t = me.touches.ONE; begin(t === 1 ? me.enablePan ? SLIDE : NONE : t === 0 && me.enableRotate ? TURN : NONE); }
        else if (P.size === 2) { P.forEach(o => { o.on = true; }); const t = me.touches.TWO; begin(t === 2 ? me.enableZoom || me.enablePan ? BOTH : NONE : t === 3 && (me.enableZoom || me.enableRotate) ? ZOOMTURN : NONE); }
        else begin(NONE);
        return;
      }
      let a = e.button === 0 ? me.mouseButtons.LEFT : e.button === 1 ? me.mouseButtons.MIDDLE : e.button === 2 ? me.mouseButtons.RIGHT : -1;
      if (e.ctrlKey || e.metaKey || e.shiftKey) a = a === 0 ? 2 : a === 2 ? 0 : a;
      begin(a === 0 && me.enableRotate ? TURN : a === 2 && me.enablePan ? SLIDE : a === 1 && me.enableZoom ? DOLLY : NONE); if (mode === DOLLY) aim(e);
    }
    function move(e) {
      const p = P.get(e.pointerId); if (!p || !me.enabled) return;
      if (e.pointerType === 'mouse' && e.isTrusted && e.buttons === 0) { up(e); return; }
      const c = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (c && c.length > 1) for (const x of c) note(p, x); note(p, e);
      if (!p.on) { const a = p.q[0]; if (Math.hypot(e.clientX - a.x, e.clientY - a.y) < p.slop) p.q.length = 1; else { p.on = true; anew(p); } }   // a finger that only trembles does not turn anything
    }
    function up(e) {
      const p = P.get(e.pointerId); if (!p) return;
      if (e.type === 'pointerup' && p.on && me.enabled) letGo(e);
      P.delete(e.pointerId);
      if (!P.size) { try { domElement.releasePointerCapture(e.pointerId); } catch (x) {} domElement.removeEventListener('pointermove', move); domElement.removeEventListener('pointerup', up); }
      mode = NONE; me.dispatchEvent({type: 'end'});     // a finger that stays after a pinch does nothing until it is lifted, too
    }
    function letGo(e) {                                 // roll out with the speed of the last moments
      const t = time(e); let vx = 0, vy = 0, rx = 0, ry = 0, n = 0;
      P.forEach(p => { const b = p.q[p.q.length - 1], w = Math.min(SPEED, Math.max(16, t - p.q[0].t)), a = place(p, t - w); vx += (b.x - a.x) / w; vy += (b.y - a.y) / w; rx += b.x - p.x; ry += b.y - p.y; n++; });
      vx /= n; vy /= n; rx /= n; ry /= n; const v = Math.hypot(vx, vy), k = near((v - 0.03) / 0.15, 0, 1), tau = me.enableDamping ? rolling() * (mode === TURN || mode === SLIDE ? 1 : 0.5) : 0;
      if (v * k * tau > Math.hypot(rx, ry)) roll = {m: mode, x: vx * k, y: vy * k, tau}; else if (Math.hypot(rx, ry) > 5) tail = {m: mode, x: rx, y: ry};
    }
    const rolling = () => -20 / Math.log(1 - near(me.dampingFactor, 0.01, 0.9));       // the share per picture that the simulators ask for, as a time

    // ---- wheel, and a pinch on a trackpad (Chrome and Firefox send it as a wheel with the control key, Safari as a gesture)
    function aim(e) { const r = domElement.getBoundingClientRect(); zoomAt = {x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2}; }
    function spin(e) {
      if (!me.enabled || !me.enableZoom || mode !== NONE) return; e.preventDefault(); me.dispatchEvent({type: 'start'}); aim(e); roll = tail = null;
      const d = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 300 : 1), pinch = e.ctrlKey && Math.abs(d) < 40;
      wheel += pinch ? d * 0.01 : near(d, -240, 240) * 0.0009 * me.zoomSpeed; wheelT = pinch ? 30 : Math.abs(d) >= 50 ? 85 : 45; me.dispatchEvent({type: 'end'});
    }
    let grow = 1;
    function gesture(e) { if (P.size || !me.enabled || !me.enableZoom) return; e.preventDefault(); if (e.type === 'gesturestart') { grow = 1; me.dispatchEvent({type: 'start'}); roll = tail = null; } else if (e.type === 'gesturechange' && e.scale > 0) { aim(e); wheel -= Math.log(e.scale / grow); wheelT = 30; grow = e.scale; } else me.dispatchEvent({type: 'end'}); }
    const menu = e => { if (me.enabled) e.preventDefault(); }, G = ['gesturestart', 'gesturechange', 'gestureend'];
    domElement.addEventListener('contextmenu', menu); domElement.addEventListener('pointerdown', down); domElement.addEventListener('pointercancel', up);
    domElement.addEventListener('wheel', spin, {passive: false}); G.forEach(k => domElement.addEventListener(k, gesture, {passive: false}));
    me.dispose = () => { domElement.removeEventListener('contextmenu', menu); domElement.removeEventListener('pointerdown', down); domElement.removeEventListener('pointercancel', up); domElement.removeEventListener('pointermove', move); domElement.removeEventListener('pointerup', up); domElement.removeEventListener('wheel', spin); G.forEach(k => domElement.removeEventListener(k, gesture)); };

    // ---- one step of the camera for one picture
    const upright = new Quat().setFromUnitVectors(object.up, new V3(0, 1, 0)), back = upright.clone().invert(), off = new V3(), v = new V3(), dir = new V3(), was = new V3(1e9, 0, 0), wasT = new V3(), wasQ = new Quat(), saw = new V3(1e9, 0, 0), sawT = new V3(), keep = {t: new V3(), p: object.position.clone(), z: object.zoom};
    let theta = 0, phi = 1, radius = 1;
    function look() { off.copy(object.position).sub(me.target).applyQuaternion(upright); radius = off.length(); if (radius > 0) { theta = Math.atan2(off.x, off.z); phi = Math.acos(near(off.y / radius, -1, 1)); } else theta = phi = 0; }
    me.getPolarAngle = () => { look(); return phi; }; me.getAzimuthalAngle = () => { look(); return theta; }; me.getDistance = () => object.position.distanceTo(me.target);
    me.saveState = () => { keep.t.copy(me.target); keep.p.copy(object.position); keep.z = object.zoom; };
    me.reset = () => { me.target.copy(keep.t); object.position.copy(keep.p); object.zoom = keep.z; object.updateProjectionMatrix(); roll = tail = null; wheel = 0; me.update(); };
    const step = {turnX: 0, turnY: 0, slideX: 0, slideY: 0, zoom: 0};
    function add(m, x, y) { if (m === TURN || m === ZOOMTURN) { step.turnX += x; step.turnY += y; } else if (m === SLIDE || m === BOTH) { step.slideX += x; step.slideY += y; } else if (m === DOLLY) step.zoom += y * 0.004 * me.zoomSpeed; }
    // a follower x of a goal that went evenly from g0 to g1 in the time dt: exact, so that long and short pictures give the same course
    const after = (x, g0, g1, dt) => { if (!me.enableDamping) return g1; const w = (g1 - g0) / dt * FOLLOW; return g1 - w + (x - g0 + w) * Math.exp(-dt / FOLLOW); };
    function gather(t, dt) {                            // everything that wants to move the camera in this picture
      step.turnX = step.turnY = step.slideX = step.slideY = step.zoom = 0; if (!dt) return;
      if (P.size && mode !== NONE && me.enabled) {
        let ax = 0, ay = 0, bx = 0, by = 0, n = 0, a = null, d0 = 0, d1 = 0, ox, oy;
        P.forEach(p => {
          const g = place(p, t - LAG), x = p.x, y = p.y; p.x = after(p.x, p.gx, g.x, dt); p.y = after(p.y, p.gy, g.y, dt); p.gx = g.x; p.gy = g.y;
          while (p.q.length > 2 && p.q[1].t < t - LAG - SPEED * 1.5) p.q.shift();
          ax += x; ay += y; bx += p.x; by += p.y; n++; if (a) { d0 = Math.hypot(x - ox, y - oy); d1 = Math.hypot(p.x - a.x, p.y - a.y); } else { a = p; ox = x; oy = y; }
        });
        add(mode, (bx - ax) / n, (by - ay) / n);
        if ((mode === BOTH || mode === ZOOMTURN) && me.enableZoom && d0 > 8 && d1 > 8) { step.zoom -= Math.log(d1 / d0) * me.zoomSpeed; aim({clientX: bx / n, clientY: by / n}); }
      }
      if (tail) { const f = 1 - Math.exp(-dt / FOLLOW); add(tail.m, tail.x * f, tail.y * f); tail.x *= 1 - f; tail.y *= 1 - f; if (Math.abs(tail.x) + Math.abs(tail.y) < 0.05) tail = null; }
      if (roll) { const k = Math.exp(-dt / roll.tau), s = roll.tau * (1 - k); add(roll.m, roll.x * s, roll.y * s); roll.x *= k; roll.y *= k; if (Math.hypot(roll.x, roll.y) < 0.004) roll = null; }
      if (wheel) { const s = Math.abs(wheel) < 0.0004 ? wheel : wheel * (1 - Math.exp(-dt / wheelT)); step.zoom += s; wheel -= s; }
      if (me.autoRotate && mode === NONE) theta0 -= PI2 / 60000 * me.autoRotateSpeed * dt;
    }
    let theta0 = 0;
    const within = d => near(d, me.minDistance, me.maxDistance);

    let high = 1, highT = -1;                            // the height of the view, read once per picture: after the names were written, reading it makes the browser lay out the whole page again
    me.update = () => {
      const t = clock(), dt = passed(t), p = object.position; if (t !== highT) { highT = t; high = domElement.clientHeight || 1; } const h = high;
      if (!P.size && (roll || tail || wheel)) { const far = radius * radius * 1e-4; if (saw.distanceToSquared(p) > far || sawT.distanceToSquared(me.target) > far) { roll = tail = null; wheel = 0; } }   // the simulator has moved the camera itself: that is where it goes now (a slow sway of its own may go on beside the hand)
      theta0 = 0; gather(t, dt); look();
      theta += theta0 - PI2 * step.turnX * me.rotateSpeed / h; phi -= PI2 * step.turnY * me.rotateSpeed / h;
      let lo = me.minAzimuthAngle, hi = me.maxAzimuthAngle;
      if (isFinite(lo) && isFinite(hi)) { if (lo < -Math.PI) lo += PI2; else if (lo > Math.PI) lo -= PI2; if (hi < -Math.PI) hi += PI2; else if (hi > Math.PI) hi -= PI2; theta = lo <= hi ? near(theta, lo, hi) : theta > (lo + hi) / 2 ? Math.max(lo, theta) : Math.min(hi, theta); }
      phi = near(near(phi, me.minPolarAngle, me.maxPolarAngle), 1e-6, Math.PI - 1e-6);
      if (step.slideX || step.slideY) {
        const x = step.slideX * me.panSpeed, y = step.slideY * me.panSpeed, e = object.matrix.elements; let sx, sy; object.updateMatrix();
        if (object.isOrthographicCamera) { sx = x * (object.right - object.left) / object.zoom / (domElement.clientWidth || 1); sy = y * (object.top - object.bottom) / object.zoom / h; }
        else sx = sy = 2 * radius * Math.tan(object.fov / 2 * Math.PI / 180) / h, sx *= x, sy *= y;
        v.set(e[0], e[1], e[2]); me.target.addScaledVector(v, -sx); if (me.screenSpacePanning) v.set(e[4], e[5], e[6]); else v.crossVectors(object.up, v); me.target.addScaledVector(v, sy);
      }
      me.target.sub(me.cursor); if (isFinite(me.maxTargetRadius) || me.minTargetRadius > 0) me.target.clampLength(me.minTargetRadius, me.maxTargetRadius); me.target.add(me.cursor);
      const scale = Math.exp(step.zoom), cursor = step.zoom && me.zoomToCursor && zoomAt, flat = object.isOrthographicCamera;
      const r = within(cursor || flat ? radius : radius * scale), s = Math.sin(phi);
      off.set(r * s * Math.sin(theta), r * Math.cos(phi), r * s * Math.cos(theta)).applyQuaternion(back); p.copy(me.target).add(off); object.lookAt(me.target);
      let zoomed = false;
      if (step.zoom && flat) {
        if (cursor) { object.updateMatrixWorld(); v.set(zoomAt.x, zoomAt.y, 0).unproject(object); } object.zoom = near(object.zoom / scale, me.minZoom, me.maxZoom); object.updateProjectionMatrix(); zoomed = true;
        if (cursor) { dir.set(zoomAt.x, zoomAt.y, 0).unproject(object); p.sub(dir).add(v); me.target.sub(dir).add(v); object.updateMatrixWorld(); }
      } else if (cursor) {                              // toward the place under the pointer; what is looked at stays in the middle, ahead
        const to = within(r * scale); object.updateMatrixWorld(); dir.set(zoomAt.x, zoomAt.y, 1).unproject(object).sub(p).normalize(); p.addScaledVector(dir, r - to);
        v.set(0, 0, -1).applyQuaternion(object.quaternion); me.target.copy(p).addScaledVector(v, to); object.updateMatrixWorld();
      }
      object.updateMatrixWorld();                        // names over the picture ask where a point is on the screen before the picture is drawn: without this they were a step behind the model
      saw.copy(p); sawT.copy(me.target);
      if (zoomed || was.distanceToSquared(p) > 1e-6 || 8 * (1 - wasQ.dot(object.quaternion)) > 1e-6 || wasT.distanceToSquared(me.target) > 0) { was.copy(p); wasQ.copy(object.quaternion); wasT.copy(me.target); me.dispatchEvent({type: 'change'}); return true; }
      return false;
    };
    me.update();
  }
}
