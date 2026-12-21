// Extra named parts on the cut kidney: tap-able pins for structures that are part of a bigger mesh (fornix, area
// cribrosa, medullary rays, corticomedullary junction, renal lobe, hilum, sinus, compound papilla, infundibulum).
import {THREE, S, G} from './core.js?v=256';
export const KP = [];
function surf(a, d) {   // march from the papilla apex out along the pyramid axis to the kidney surface
  const p = new THREE.Vector3(...a), dir = new THREE.Vector3(...d).normalize();
  for (let s = 0; s < 8; s += 0.02) { const q = p.clone().addScaledVector(dir, s); const xb = q.x + 0.03 * q.y * q.y; if ((xb / 3.0) ** 2 + (q.y / 5.6) ** 2 > 1) return q; }
  return p;
}
export function buildPins() {
  const pyr = S.meta?.kid?.pyr; if (!pyr) return;
  const pm = new THREE.MeshBasicMaterial({color:0xffd166, transparent:true, opacity:0.95, depthTest:false});
  const pin = (p, k, n, lbl) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), pm); m.position.set(p.x, p.y, 0.1); m.renderOrder = 12;
    m.userData.info = {k, n}; G.kidney.add(m); KP.push({p:m.position.clone(), n:lbl || n, k});
  };
  const perp = d => new THREE.Vector3(-d[1], d[0], 0);
  const P = i => ({a:new THREE.Vector3(...pyr[i].apex), d:new THREE.Vector3(...pyr[i].d), s:surf(pyr[i].apex, pyr[i].d)});
  { const q = P(3); pin(q.a.clone().addScaledVector(q.d, 0.32).addScaledVector(perp(pyr[3].d), 0.42), 'k_fornix', 'Calyceal fornix', 'Fornix'); }
  { const q = P(4); pin(q.a.clone().addScaledVector(q.d, -0.02), 'k_cribrosa', 'Area cribrosa', 'Area cribrosa'); }
  { const q = P(5); pin(q.s.clone().addScaledVector(q.d, -0.4), 'k_ray', 'Medullary ray', 'Medullary ray'); }
  { const q = P(2); pin(q.s.clone().addScaledVector(q.d, -0.82), 'k_cmj', 'Corticomedullary junction', 'Corticomedullary junction'); }
  { const q = P(6); pin(q.a.clone().lerp(q.s, 0.55).addScaledVector(perp(pyr[6].d), 0.25), 'k_lobe', 'Renal lobe', 'Renal lobe'); }
  { const q = P(8); pin(q.a.clone().addScaledVector(q.d, 0.15), 'k_compound', 'Compound papilla (upper pole)', 'Compound papilla'); }
  pin(new THREE.Vector3(-3.55, 0.25, 0), 'k_hilum', 'Renal hilum', 'Hilum');
  pin(new THREE.Vector3(-1.75, -1.3, 0), 'k_sinus', 'Renal sinus', 'Renal sinus');
  { const q = P(7); pin(q.a.clone().addScaledVector(q.d, -0.55), 'k_infund', 'Infundibulum', 'Infundibulum'); }
}
