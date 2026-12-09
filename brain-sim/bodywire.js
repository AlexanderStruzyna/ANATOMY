/* bodywire.js: hands the brain's camera to the shared ../bodyctl.js (travel bar, double-tap the skull to hide it,
   Highlight off chip, vitals Hide and Bigger in the Clinical tab). Runs as an x-brainwait script, so it sees the
   page's ORB, camera, scene, renderer, camUpdate, setLayer and G. Landmark heights are the model's own (cm). */
(function () {
  function init() {
    if (typeof ORB === 'undefined' || typeof camera === 'undefined' || typeof renderer === 'undefined') return setTimeout(init, 300);
    const inSkull = o => { if (typeof G === 'undefined' || !G.skull) return false; let q = o; while (q) { if (q === G.skull) return true; q = q.parent; } return false; };
    window.__simAd = {
      THREE, camera, scene, canvas: renderer.domElement,
      getY: () => ORB.tg.y,
      shiftY(dy) { ORB.tg.y += dy; camUpdate(); if (window.renderNow) try { window.renderNow(); } catch (e) {} },
      range: () => [-10.5, 6],
      marks: [[5.2, 'Vertex (cortex)'], [3.5, 'Centrum semiovale'], [2.2, 'Corona radiata'], [0.4, 'Lateral ventricles, basal ganglia'],
        [-0.6, 'Thalamus, third ventricle'], [-2.1, 'Midbrain'], [-4.2, 'Pons, fourth ventricle'], [-6.8, 'Medulla'], [-9.3, 'Foramen magnum, upper cord']],
      isCover: inSkull,
      coverOff() { if (!G.skull.visible) return false; setLayer('skull', false); return 'Skull'; },
    };
  }
  init();
})();
