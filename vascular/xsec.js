// Cross-section of a vessel at the picked point: adventitia, media and intima drawn to scale for an artery or vein,
// with what the case has done to it (plaque, clot, dissection flap with true and false lumens, aneurysm with mural
// thrombus, spasm, compression) and red cells moving through the lumen at the local flow.
import {S, flowAt} from './core.js?v=536';
let raf = 0;
export function drawXsec(canvas, k, u) {
  cancelAnimationFrame(raf);
  const ob = S.vk[k]; if (!ob) return;
  const les = S.les.filter(l => l.v === k && Math.abs(l.u - u) * ob.len < Math.max(1.5, (l.len || 2) / 2 + 0.6));
  const t0 = performance.now();
  const cells = Array.from({length:60}, () => ({a:Math.random() * 6.28, r:Math.sqrt(Math.random()), z:Math.random()}));
  const draw = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio);
    if (canvas.width !== W * dpr) { canvas.width = W * dpr; canvas.height = H * dpr; }
    const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2 - 8, art = ob.kind === 'a';
    const has = t => les.find(l => l.t === t);
    const an = has('aneur'), st = has('sten') || has('comp'), sp = has('spasm'), cl = has('clot') || has('occl'), di = has('dissect'), cp = has('compress');
    const scale = an ? Math.min(1.45, 0.8 + (an.s - 1) * 0.4) : 1;
    let R = Math.min(W, H) * 0.34 * scale;
    // wall thickness: arteries have a thick muscular media; veins a thin wall
    const wall = (art ? 0.22 : 0.09) * R * (an ? 0.55 : 1) * (sp ? 1.6 : 1);
    const ph = ((performance.now() - t0) / 1000 * S.hr / 60) % 1;
    const pulse = art && !S.arrest ? 1 + 0.035 * Math.exp(-(((ph - 0.12) / 0.08) ** 2)) * (flowAt(k, u)) : 1;
    R *= pulse;
    const squash = cp ? 0.45 : 1;
    const ell = (r, fill, stroke) => { g.beginPath(); g.ellipse(cx, cy, r, r * squash, 0, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.stroke(); } };
    ell(R, art ? '#e9c8b8' : '#d9c4cc');                            // adventitia
    ell(R - wall * 0.3, art ? '#b8453f' : '#8a5a78');               // media
    ell(R - wall * 0.9, art ? '#f0d6cc' : '#e6d2dc');               // intima
    let lumen = R - wall;
    ell(lumen, art ? '#7a0d0d' : '#3e0f2a');                        // blood
    // red cells moving
    const f = flowAt(k, u), sp2 = (art ? 1.4 : 0.6) * Math.max(0.03, f);
    g.save(); g.beginPath(); g.ellipse(cx, cy, lumen, lumen * squash, 0, 0, Math.PI * 2); g.clip();
    for (const c of cells) { c.z = (c.z + sp2 * 0.016) % 1; const r = c.r * lumen * 0.92; const x = cx + Math.cos(c.a) * r, y = cy + Math.sin(c.a) * r * squash; g.globalAlpha = 0.35 + 0.65 * Math.sin(c.z * Math.PI); g.fillStyle = art ? '#ff4a3a' : '#a0325e'; g.beginPath(); g.ellipse(x, y, lumen * 0.07, lumen * 0.045, c.a, 0, 6.28); g.fill(); }
    g.globalAlpha = 1; g.restore();
    const labels = [];
    if (st) {   // eccentric plaque: lipid core under a fibrous cap
      const sev = st.sev ?? 0.7; g.save(); g.beginPath(); g.ellipse(cx, cy, lumen, lumen * squash, 0, 0, Math.PI * 2); g.clip();
      g.fillStyle = '#f2e2a0'; g.beginPath(); g.ellipse(cx, cy + lumen * (1 - sev * 0.9), lumen * 1.1, lumen * sev * 1.05, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e0b84a'; g.beginPath(); g.ellipse(cx, cy + lumen * (1.1 - sev * 0.75), lumen * 0.6, lumen * sev * 0.5, 0, 0, Math.PI * 2); g.fill(); g.restore();
      labels.push(['#f2e2a0', `Plaque: about ${Math.round(sev * 100)}% narrowing (lipid core under a fibrous cap)`]);
    }
    if (cl) {
      const sev = cl.sev ?? 1; g.fillStyle = '#3a0608'; g.beginPath(); g.ellipse(cx + lumen * 0.05, cy, lumen * (0.5 + 0.5 * sev), lumen * (0.5 + 0.5 * sev) * squash, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#6b1a1a'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(cx, cy, lumen * (0.2 + i * 0.08) * sev, i, i + 1.4); g.stroke(); }
      labels.push(['#3a0608', art ? 'Thrombus / embolus blocking the lumen' : 'Venous thrombus (fills and distends the vein)']);
    }
    if (di) {   // flap: true lumen small and round-ish, false lumen larger and darker
      g.fillStyle = '#4d0909'; g.beginPath(); g.ellipse(cx, cy, lumen, lumen, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#8a1010'; g.beginPath(); g.ellipse(cx - lumen * 0.32, cy - lumen * 0.1, lumen * 0.52, lumen * 0.58, 0.3, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#f6e4d8'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx - lumen * 0.32, cy - lumen * 0.1, lumen * 0.52, lumen * 0.58, 0.3, -1.2, 1.9); g.stroke(); g.lineWidth = 1;
      labels.push(['#8a1010', 'True lumen (compressed, brighter flow)'], ['#4d0909', 'False lumen within the media (slower, darker, may clot)'], ['#f6e4d8', 'Intimal flap']);
    }
    if (an) {
      g.fillStyle = '#5a1416'; g.beginPath(); g.arc(cx, cy, lumen, 2.2, 5.6); g.arc(cx + lumen * 0.12, cy - lumen * 0.08, lumen * 0.72, 5.6, 2.2, true); g.fill();
      labels.push(['#5a1416', `Aneurysm: diameter about ${an.s.toFixed(1)}× normal, thin stretched wall, layered mural thrombus`]);
    }
    if (sp) labels.push(['#b8453f', 'Vasospasm: smooth muscle contracted, lumen narrowed']);
    if (cp) labels.push(['#3e0f2a', 'External compression flattens the vein']);
    if (has('comp')) labels.push(['#b8453f', 'Compartment pressure squeezes the vessels from outside']);
    // key
    g.font = '12px system-ui'; let y = H - 8 - (labels.length + 3) * 16;
    const base = [[art ? '#e9c8b8' : '#d9c4cc', 'Adventitia (collagen, vasa vasorum, nerves)'], [art ? '#b8453f' : '#8a5a78', art ? 'Media (thick smooth muscle and elastic layers)' : 'Media (thin: veins hold volume, not pressure)'], [art ? '#f0d6cc' : '#e6d2dc', 'Intima (endothelium)']];
    for (const [c, t] of [...base, ...labels]) { g.fillStyle = c; g.fillRect(10, y - 9, 11, 11); g.fillStyle = '#dfe8ef'; g.fillText(t, 27, y); y += 16; }
    g.fillStyle = '#9fb3c2'; g.fillText(`${ob.name} · flow here ${Math.round(f * 100)}%`, 10, 16);
    raf = requestAnimationFrame(draw);
  };
  draw();
}
export function stopXsec() { cancelAnimationFrame(raf); }
