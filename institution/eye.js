// The camera of the guided lessons. Many steps of a case look at the same spot, and the simulator then leaves its camera where it was, so two pages in a row would show the
// same picture. When the simulator has come to rest on a view this lesson has shown before, the camera travels slowly to another side of the same spot, closer or farther,
// and then sways a little so that depth is easy to read. The student's hand on the model always wins, and so does the simulator when it moves its own camera.
//   const eye = window.GuideEye(window of the simulator, 'heart');  eye?.page(key, fresh)  a page was opened (fresh: the simulator was sent to a step);  eye?.stop()
window.GuideEye = (() => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), RAD = Math.PI / 180, hyp = Math.hypot;
  // degrees round the spot, degrees up, distance: each one clearly different from the one before
  const SHOTS = [[0, 0, 1], [28, 6, .82], [-26, 9, .96], [10, -9, .64], [-14, 18, 1.2], [38, 2, .98], [-38, -3, .8], [4, 25, .74], [22, -8, 1.14], [-20, -5, .58]];

  // for a body that lies cut open toward the viewer (reproductive): never so far round that the cut is seen from its edge, never so close that hands and tools leave the picture
  const SOFT = [[0, 0, 1], [16, 5, .92], [-16, 7, 1.04], [8, -6, .86], [-10, 12, 1.1], [20, 2, 1]];

  /** The camera of a simulator as {t: the spot, r: distance, th: round, ph: down from the top}, or null when it stages every step itself (brain, surgery) or has no body (blood). */
  function camera(w, sim) {
    const X = w.__X3D, G = sim === 'senses' ? w.__sen?.S : sim === 'whole' ? w.__simAd?.stage : null, cam = G ? G.cam : X?.camera, ctl = G ? G.ctl : X?.controls;
    if (!cam || !ctl || ['brain-sim', 'surgery', 'blood'].includes(sim)) return null;
    return {
      el: ctl.domElement || (G ? G.r : X.renderer).domElement, busy: () => !!G?.fly,
      get() { const t = ctl.target, x = cam.position.x - t.x, y = cam.position.y - t.y, z = cam.position.z - t.z, r = hyp(x, y, z) || 1; return { t: [t.x, t.y, t.z], r, th: Math.atan2(x, z), ph: Math.acos(Math.max(-1, Math.min(1, y / r))) }; },
      set(v) { const s = Math.sin(v.ph) * v.r; ctl.target.set(...v.t); cam.position.set(v.t[0] + s * Math.sin(v.th), v.t[1] + v.r * Math.cos(v.ph), v.t[2] + s * Math.cos(v.th)); ctl.update(); if (X?.S) X.S.dirty = true; X?.redraw?.(); },
    };
  }
  const turn = (a, b) => { const c = Math.cos(a.ph) * Math.cos(b.ph) + Math.sin(a.ph) * Math.sin(b.ph) * Math.cos(a.th - b.th); return Math.acos(Math.max(-1, Math.min(1, c))) / RAD; };
  const away = (a, b) => hyp(a.t[0] - b.t[0], a.t[1] - b.t[1], a.t[2] - b.t[2]) / Math.min(a.r, b.r);
  /** Two views look the same: within deg degrees, and near in distance and spot. */
  const alike = (a, b, deg = 15, k = 1) => turn(a, b) < deg && Math.abs(Math.log(a.r / b.r)) < .16 * k && away(a, b) < .13 * k;

  return (w, sim) => {
    const E = camera(w, sim); if (!E) return null;
    const calm = w.matchMedia('(prefers-reduced-motion:reduce)').matches, seen = [], took = {};
    let run = 0, key = null, last = null;
    for (const e of ['pointerdown', 'wheel', 'touchstart']) E.el.addEventListener(e, () => { run++; }, { passive: true });
    const frame = () => new Promise(r => w.requestAnimationFrame(r));
    /** Waits until the simulator's own flight has ended. A slow sway counts as rest. */
    async function rest(me, max) {
      const t0 = Date.now(); let a = E.get(), n = 0;
      while (Date.now() - t0 < max) { await wait(110); if (me !== run) return null; const b = E.get(); n = !E.busy() && turn(a, b) < 1.1 && Math.abs(b.r / a.r - 1) < .004 && away(a, b) < .004 ? n + 1 : 0; a = b; if (n > 2) return b; }
      return null;
    }
    /** Travels from the present view to v. False when a hand or the simulator took over. */
    async function travel(me, v, ms) {
      const a = E.get(), d = ((v.th - a.th) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI, t0 = w.performance.now(); let was = a;
      for (let k = calm ? 1 : 0; ;) {
        const e = k * k * (3 - 2 * k), now = E.get(); if (me !== run || !alike(now, was, 3, .3)) return false;
        E.set({ t: a.t.map((x, i) => x + (v.t[i] - x) * e), r: a.r * (v.r / a.r) ** e, th: a.th + d * e, ph: a.ph + (v.ph - a.ph) * e }); was = E.get();
        if (k >= 1) return true; await frame(); k = Math.min(1, (w.performance.now() - t0) / ms);
      }
    }
    async function sway(me) {
      await wait(1300); const a = E.get(); await wait(250); if (me !== run || calm || !alike(E.get(), a, .02, .01)) return;   // the simulator turns the model itself (walk3d.js)
      const t0 = w.performance.now(); let was = a;
      while (me === run) { await frame(); if (!alike(E.get(), was, 2, .2)) return; E.set({ ...a, th: a.th + .12 * Math.sin((w.performance.now() - t0) / 1000 * .42) }); was = E.get(); }
    }
    return {
      stop() { run++; key = null; last = null; },
      async page(k, fresh, still) {
        if (k === key && !fresh) return; key = k; const me = ++run;
        if (still && fresh) { await frame(); await frame(); await frame(); } else await wait(fresh ? 420 : 60);
        for (let go = 0; go < 3 && me === run; go++) {
          const v = still && fresh ? E.get() : await rest(me, 4500); if (!v || me !== run) return;   // still: the camera is at its place at once, behind the last picture (case.js: swap)
          let b = last && alike(v, last.v) ? last.b : seen.find(x => alike(x.v, v)), n; if (b && last && b !== last.b && alike(v, last.v)) b = last.b;
          if (!b) { seen.push(b = { v, n: 0 }); }
          if (took[k]?.b === b) n = took[k].n; else { n = b.n++; took[k] = { b, n }; }
          const [a, up, far] = still ? SOFT[n % SOFT.length] : SHOTS[n % SHOTS.length], to = { t: b.v.t, r: b.v.r * far, th: b.v.th + a * RAD, ph: Math.max(.3, Math.min(2.4, b.v.ph - up * RAD)) };
          if (n && still && fresh) E.set(to); else if (n && !(await travel(me, to, 2300))) continue;   // the simulator moved on by itself: look again where it stops
          last = { v: n ? E.get() : v, b }; if (n) sway(me); return;
        }
      },
    };
  };
})();
