/* glowwire.js: brain sim selection glow. Whatever is selected (tapped on the model, picked in the finder, the symptom
   finder or a search) now pulses bright cyan with an outline ring and a see-through ghost, instead of the faint tint.
   Uses ../selglow.js. Loaded after symfind.js so it wraps the final setSel. */
(function () {
  function init() {
    if (typeof setSel !== 'function' || typeof THREE === 'undefined' || !window.SelGlow) return setTimeout(init, 300);
    if (window.__brainGlow) return;
    const G = window.__brainGlow = SelGlow(THREE);
    try { HLS.visible = false; HLSX.visible = false; } catch (e) {}   // the old faint tint (its overlays stay for bookkeeping)
    const _ss = setSel;
    setSel = function (key, tg) {
      const r = _ss.apply(this, arguments);
      try {
        if (!tg || !tg.length) { G.clear(); return r; }
        const list = tg.filter(t => t && t[0] && t[1]).map(t => [t[0], t[1]]);
        const sub = list.some(t => t[1] !== t[0].geometry);   // a gyrus/lobe painted on a bigger surface: outline both sides
        const thin = tg.some(t => t[2]);                       // arteries and veins: thin tubes, a wider ring
        G.show(list, {rim: sub ? 'both' : 'back', px: thin ? 4.5 : 3.5, xray: 0.34, basic: true, color: 0x8cff3a});   // lime: no brain structure uses it (CSF is cyan, hover is amber)
      } catch (e) { console.warn('glow', e); }
      return r;
    };
  }
  init();
})();
