// deeplink.js: opens a structure named in the address, for the home page search (index.html).
//   ?part=<topic>|<part>  opens that part in the "🔬 Anatomy and physiology" panel (organparts.js), which lights it up on
//                         the 3D model through partfocus.js. <part> may be empty to open the whole topic.
//   ?find=<3D part name>  lights up that part of the 3D model and flies to it (partfocus.js).
// Cases use ?case=<id> (skeletal: #<id>), read by each simulator itself. Load as ../deeplink.js after partfocus.js.
(() => {
  if (window.__deeplink) return; window.__deeplink = 1;
  const q = new URLSearchParams(location.search), part = q.get('part'), find = q.get('find');
  if (!part && !find) return;
  const meshes = () => { try { return window.PartFocus ? window.PartFocus.index().length : 0; } catch (e) { return 0; } };
  const t0 = Date.now();
  let lastN = -1, steady = 0;
  const tick = () => {
    const waited = Date.now() - t0, n = meshes();
    // wait for the model to finish loading (its part count stops growing), or give up waiting on it after 25 s
    if (n && n === lastN) steady++; else { steady = 0; lastN = n; }
    const modelReady = (n && steady >= 2) || waited > 25000 || (!window.PartFocus && waited > 4000);
    if (part) {
      const [o, p] = part.split('|');
      if (window.OrganParts && window.ORGAN_PARTS && window.ORGAN_PARTS[o] && modelReady) {
        try { window.OrganParts.open(o, p || undefined); } catch (e) { console.warn('[deeplink]', e); }
        return;
      }
    } else if (find && window.PartFocus && n && modelReady) {
      try { window.PartFocus.focus(find); } catch (e) { console.warn('[deeplink]', e); }
      return;
    }
    if (waited < 45000) setTimeout(tick, 700);
  };
  const go = () => setTimeout(tick, 1200);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
