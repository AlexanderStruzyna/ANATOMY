// Lung close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'vent-organ', src: [['Review of breathing mechanics on the ventilator, 2018', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6212352/'], ['Review of chest decompression and chest tubes in trauma, 2026', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13844968/']], sim: 'lungs', lv: 'Organ', title: 'Cutaway: a ventilator breath, and a tension pneumothorax', zin: 'alv-ards',
  kw: /ventilat|tidal|pneumothorax|tension|chest tube|needle decomp|barotrauma|plateau|intubat|mechanical/i,
  steps: [
    {t: 'Breathing on your own', d: '<b>What you see:</b> both lungs fill as the diaphragm goes down. The large vein beside the windpipe carries blood back to the heart.<br><b>Why:</b> the chest gets bigger, so the pressure around the lungs falls below the pressure of the room and air flows in. A film of fluid between lung and chest wall, the <b>pleural space</b>, makes the two move as one.<br><b>Good to know:</b> the same pull also draws blood back to the heart. That help is lost on a ventilator.'},
    {t: 'Breathing with a ventilator', d: '<b>What you see:</b> the pressure line now goes up with each breath instead of down.<br><b>Why:</b> the machine pushes air in, so the pressure in the chest rises. It squeezes the thin-walled veins, and a little less blood reaches the heart.<br><b>At the bedside:</b> most people hardly notice. Someone who has lost blood or fluid can drop the blood pressure within minutes.'},
    {t: 'Air leaks out of the lung', d: '<b>What you see:</b> the right lung has pulled away from the ribs, and air (blue dots) lies in the gap.<br><b>Why:</b> a tear in the lung lets air into the pleural space, for example a broken rib, a needle during a central line, or lung tissue that was overstretched. The film that held the lung open is gone, and the elastic lung shrinks.<br><b>At the bedside:</b> sudden pain and breathlessness, weaker breath sounds on that side, and a hollow sound when you tap.'},
    {t: 'Tension: the heart cannot fill', d: '<b>What you see:</b> air gets in with every breath and cannot get out. The lung is flat, and the heart and windpipe are pushed to the other side. The large vein is bent.<br><b>Why it kills:</b> no blood can return through a bent, squeezed vein, so the heart has nothing to pump.<br><b>At the bedside:</b> falling blood pressure, fast pulse, no breath sounds on one side, swollen neck veins, and on a ventilator a sudden rise in pressure. The shifted windpipe is a late sign. Do not wait for it or for an X-ray.'}],
  tx: {on: 'Let the air out, then a chest tube', d: 'The trapped air must get out at once: with a needle or, better, a small cut and a finger. The place in adults is the 4th or 5th space between the ribs, just in front of the middle of the armpit, or the 2nd space below the middle of the collarbone. Blood pressure recovers within seconds. A <b>chest tube</b> follows, because the hole in the lung keeps leaking until it heals.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#141016', '#050406');
    const vent = G.on(1), ptx = G.on(2) * (1 - G.tx), ten = G.on(3) * (1 - G.tx);
    const ph = (G.t * .33) % 1, insp = ph < .4 ? Math.sin(ph / .4 * Math.PI / 2) : Math.cos((ph - .4) / .6 * Math.PI / 2), shift = ten * 70;
    const cx = 450, cy = 320;
    ctx.save(); ctx.translate(-70, 0); G.chest({br: vent > .5 ? insp * 2 - 1 : insp * 1.6 - .8, shift: ten, r: {k: 1 - ptx * .55, still: ptx > .4}, hr: 84 + ten * 50}); ctx.restore(); const mx = 430 + shift * .9;
    if (ptx > .02) { ctx.save(); ctx.globalAlpha *= ptx; ctx.strokeStyle = '#9ae0ff'; ctx.lineWidth = 3; ctx.setLineDash([8, 7]); ctx.beginPath(); ctx.ellipse(258, 330, 96, 205, .06, 0, G.TAU); ctx.stroke(); ctx.restore(); }
    G.pipe([[mx - 52, 150], [mx - 60 - ten * 26, 240], [mx - 40, 330]], 13 - ten * 8, '#6a72b8', '#23245e');
    G.label(ptx > .3 ? 330 : 270, 330, ptx > .3 ? 'Collapsed lung' : 'Right lung', 90, 500, {fs: 13}); if (ptx > .2) G.label(210, 240, 'Air trapped in pleural space', 130, 60, {fs: 13, col: '#9ae0ff', a: ptx});
    G.label(mx + 24, 400, 'Heart', 700, 330, {fs: 13}); G.label(mx - 56 - ten * 12, 230, ten > .3 ? 'Vena cava kinked' : 'Superior vena cava', 790, 90, {fs: 13, col: ten > .3 ? '#ffb0a0' : undefined});
    // air in
    if (vent > .05) G.flow(8, 2, u => [430 + shift * .5 * u + Math.sin(u * 12) * 5, 10 + u * 170], .3 * (ph < .4 ? 1 : 0) + .02, (x, y) => G.ion(x, y, '', '#6ad0ff', 6, vent * insp));
    if (ptx > .05) G.flow(6, 9, u => [330 - u * 110, 270 + Math.sin(u * 8) * 20], .5, (x, y) => G.dot(x, y, 6, '#9ae0ff', 8, ptx * insp));
    if (G.tx > .05) { G.arrow(20, 200, 190, 200, '#7af0a0', 4, G.tx); G.label(100, 200, 'Needle / chest tube', 110, 130, {fs: 13, col: '#7af0a0', a: G.tx}); }
    // waveform + numbers
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(760, 380, 225, 205);
    const pk = Math.round((vent ? 18 : 0) + ten * 22 + ptx * 6), sbp = Math.round(120 - vent * 6 - ten * 55);
    G.wave(775, 470, 195, 60, u => { const p = (u * 3) % 1; return vent > .5 ? (p < .35 ? Math.min(1, p / .1) * (pk / 45) : 0) : -(p < .4 ? Math.sin(p / .4 * Math.PI) * .2 : 0); }, '#f0d050', 2);
    G.text(870, 396, vent > .5 ? 'Airway pressure (positive)' : 'Pleural pressure (negative)', {fs: 12, col: '#9fb3c2'});
    G.text(775, 500, 'Peak ' + (vent > .5 ? pk : '—') + ' cmH₂O', {al: 'left', fs: 16, col: pk > 35 ? '#ff6060' : '#cfdbe4'});
    G.text(775, 530, 'BP ' + sbp + '/' + Math.round(sbp * .6), {al: 'left', fs: 18, col: sbp < 90 ? '#ff6060' : '#5fe08a'}); G.text(775, 560, 'SpO₂ ' + Math.round(97 - ptx * 6 - ten * 10) + '%', {al: 'left', fs: 18, col: ten > .4 ? '#ffb03a' : '#5fe08a'});
  }});
})();
