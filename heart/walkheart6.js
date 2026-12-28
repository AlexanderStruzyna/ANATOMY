// Step by step for the cases in scen6.js: which picture explains each case, the text beside it, how the 3D heart shows it,
// and the drawings. walkheart.js reads window.HEART6: m = mechanism per case, stage = 3D view, pat = ECG, chd = cases that
// use the heart-defect drawing, anims = the extra drawings.
(() => {
  'use strict';
  const TAU = Math.PI * 2, BLUE = '#4456cc', RED = '#d4262e';
  const REDK = ['#e0302a', 'Oxygen-rich blood'], BLUEK = ['#4a68e8', 'Oxygen-poor blood'], WIRE = ["#ffc83a", "Conduction system: the heart's wiring"];
  const m = {
    htnnew: {a: 'bp6', p: {mode: 'open'}, d: 'Pressure is flow times resistance. In most people with hypertension the flow is normal and the small arteries (arterioles) are too tight: the kidneys hold on to salt, angiotensin II and the sympathetic nerves squeeze the muscle in the wall, and over months the wall itself grows thicker, so the tube stays narrow even when the signal stops. The left ventricle has to push harder with every beat and thickens too. The high pressure slowly damages the vessels of the brain, eyes, kidneys and heart.'},
    orthohypo: {a: 'stand6', p: {kind: 'oh'}, d: 'When you stand, gravity pulls about 700 mL of blood into the legs and belly within seconds. Pressure sensors in the neck and aorta notice, and sympathetic nerves release norepinephrine to squeeze the vessels and speed up the heart. In Parkinson disease the clumped protein alpha-synuclein also destroys these nerves. The order is given but never arrives: the vessels stay wide, little blood returns, and the pressure falls while the pulse hardly changes.'},
    pots: {a: 'stand6', p: {kind: 'pots'}, d: 'On standing, too much blood stays in the legs and belly, or there is too little blood volume to begin with. Each beat becomes small. The nerves to the heart work well, even too well, so the heart races to keep up the output, and the pressure holds. The sinus node is healthy: it follows orders. Weeks of resting shrink the heart and the blood volume and make it worse.'},
    carsinus: {a: 'carotid6', p: {mode: 'press'}, d: 'The carotid sinus is a small bulge at the start of the internal carotid artery with nerve endings that sense stretch. They report through the glossopharyngeal nerve to the brainstem. In a stiff, aging artery the reflex is far too strong: light pressure from outside is read as dangerously high blood pressure. The vagus nerve then stops the sinus node or blocks the AV node, and the sympathetic nerves let the vessels go wide.'},
    bav: {a: 'bav6', p: {mode: 'compare'}, d: 'Early in the embryo two of the three aortic leaflets did not separate. Two leaflets open like a fish mouth instead of a round hole, so the jet is tilted and hits one side of the aorta. Stress on two leaflets instead of three makes them scar and calcify 10 to 20 years early, or sag and leak. The wall of the aorta is weaker from birth as well: its elastic layers break and it widens, even when the valve still works well.'},
    arf: {a: 'arf6', p: {mode: 'open'}, d: 'The surface M protein and sugars of group A strep look like proteins in heart muscle, valve lining, joints and the brain. Antibodies and T cells made to kill the bacteria attack these tissues 2 to 4 weeks later (molecular mimicry). No live bacteria are in the heart. The mitral valve swells, small nodules form along its edge and it leaks. Joints recover fully, valves may not.'},
    cpvt: {a: 'cpvt6', p: {mode: 'open'}, d: 'Every beat releases calcium from a store inside the muscle cell through a gate called the ryanodine receptor (RyR2). In this boy the gate is faulty. With exercise, epinephrine overfills the store and the gate spills calcium between beats. The cell pumps the spilled calcium out in exchange for sodium, which adds positive charge: a late afterdepolarization. If it is large enough it fires an extra beat. When two spots in the wiring take turns, the QRS flips direction with every beat.'},
    hlhs: {a: 'chd6', p: {kind: 'hlhs', mode: 'open'}, d: 'The left side of the heart did not grow, so it cannot pump to the body. Red blood from the lungs crosses the hole between the atria to the right side and mixes with blue blood. The right ventricle pumps this purple blood into the pulmonary artery, and part of it goes on through the duct to the body. Even the coronary arteries and brain are fed backward through the tiny ascending aorta. When the duct closes, the body gets nothing.'},
    triatresia: {a: 'chd6', p: {kind: 'triatresia', mode: 'open'}, d: 'The tricuspid valve never formed: there is only a plate of tissue. Blue blood from the body has one way out, the hole into the left atrium. It mixes fully with red blood there, and the left ventricle pumps the purple mixture to the body. The right ventricle got little blood before birth and stayed small. The lungs get only what passes the ventricular hole or the duct.'},
    ebstein: {a: 'chd6', p: {kind: 'ebstein', mode: 'open'}, d: 'The leaflets of the tricuspid valve form by peeling away from the wall of the right ventricle. In Ebstein anomaly they stay stuck, so the valve opening sits deep inside the ventricle. The part above it is thin and acts as atrium, and the pumping part left over is small. The valve leaks, the right atrium becomes huge, and blue blood crosses the hole to the left atrium. Leftover muscle strands across the valve ring make extra electrical pathways.'},
    truncus: {a: 'chd6', p: {kind: 'truncus', mode: 'open'}, d: 'In the embryo one trunk leaves the heart and a spiral wall divides it into aorta and pulmonary artery. The wall is built by neural crest cells, and here it did not form. Both ventricles empty into one trunk. Because lung resistance falls after birth, more and more blood takes the easy way into the lungs. In diastole blood also runs off from the aorta into the lungs, so the coronary arteries get less and the diastolic pressure is low.'},
    tapvr: {a: 'chd6', p: {kind: 'tapvr', mode: 'open'}, d: 'The lung veins should grow into the left atrium. Here they join behind the heart and drain by a leftover vein upward into the right side. All red blood goes round to the right atrium and mixes with blue. Only the part that crosses the atrial hole reaches the body. When the leftover vein is pinched, blood backs up in the lungs: they fill with fluid while the heart stays small.'},
    avcanal: {a: 'chd6', p: {kind: 'avcanal', mode: 'open'}, d: 'The endocardial cushions are pads of tissue in the middle of the embryonic heart that grow together to close the lower atrial wall, the upper ventricular wall and to form two valves. An extra chromosome 21 disturbs this step. What is left is one hole joining all four chambers and one valve for both sides. Blood pours from left to right at both levels, the shared valve leaks, and the lungs are flooded.'},
    pvstenosis: {a: 'chd6', p: {kind: 'ps', mode: 'open'}, d: 'The three leaflets of the pulmonary valve are fused at their edges into a dome with a small hole at the top. The right ventricle has to build a high pressure to squeeze the blood through, so its muscle thickens. The fast jet hits the wall of the lung artery and stretches it. The output is normal at rest but cannot rise much with exercise.'},
  };
  const flow = (cut, tags, cap) => ({cut, flow: true, tags, cap, keys: [REDK, BLUEK]}), wires = (tags, cap) => ({see: true, cond: true, view: 'front', tags, cap, keys: [WIRE]});
  const note = ' The 3D model keeps the normal layout for comparison; the drawing shows the real connections.';
  const stage = {
    htnnew: flow('4ch', [['cLV', 'Left ventricle: thicker wall'], ['cLA', 'Left atrium']], 'The left ventricle works against a high pressure with every beat, so its wall thickens.'),
    orthohypo: flow('4ch', [['cRA', 'Little blood returning'], ['cLV', 'Half-empty left ventricle']], 'While he stands, blood stays in the legs and belly. The heart is healthy but has little to pump.'),
    pots: wires([['sn', 'Sinus node: fires fast, on orders'], ['avn', 'AV node: normal']], 'See-through heart. Every beat starts in the sinus node as it should. It is fast because the brain asks for it.'),
    carsinus: wires([['sn', 'Sinus node: told to stop'], ['avn', 'AV node: slowed too']], 'See-through heart. The vagus nerve silences the sinus node, so there are long pauses.'),
    bav: flow('lax', [['AV', 'Two leaflets instead of three'], ['aorta', 'Widened aorta'], ['cLV', 'Left ventricle']], 'The cut passes through the aortic valve. After each beat some blood falls back into the left ventricle.'),
    arf: flow('4ch', [['MV', 'Inflamed, leaking mitral valve'], ['cLA', 'Left atrium']], 'With each squeeze blood shoots back into the left atrium, because the swollen leaflets do not meet.'),
    cpvt: wires([['cLV', 'Extra beats start here'], ['cRV', 'and here, in turn']], 'See-through heart. The structure is normal. Extra beats fire from two places in the ventricles.'),
    hlhs: flow('4ch', [['cRV', 'Right ventricle pumps to lungs AND body'], ['cLV', 'Left ventricle: tiny in this baby']], 'The right ventricle does all the work.' + note),
    triatresia: flow('4ch', [['TV', 'No opening here in this baby'], ['cLV', 'Left ventricle pumps to lungs AND body']], 'The way from right atrium to right ventricle is closed.' + note),
    ebstein: flow('4ch', [['cRA', 'Huge right atrium'], ['TV', 'Valve sits deeper than shown']], 'The right atrium is stretched, and the tricuspid valve leaks.' + note),
    truncus: flow('4ch', [['septum', 'Hole between the ventricles'], ['pa', 'Shares one trunk with the aorta']], 'Blood from both ventricles mixes at the hole.' + note),
    tapvr: flow('4ch', [['cLA', 'Small left atrium: no lung veins enter'], ['cRV', 'Big, overloaded right ventricle']], 'The right heart carries everything, the left heart is underfilled.' + note),
    avcanal: flow('4ch', [['septum', 'Center of the heart missing'], ['MV', 'One shared, leaking valve']], 'Blood crosses from left to right in the middle of the heart.' + note),
    pvstenosis: flow('4ch', [['cRV', 'Thick right ventricle'], ['PV', 'Narrow valve to the lungs']], 'The right ventricle builds a high pressure to push blood through the narrow valve.'),
  };
  const chd = {hlhs: 'hlhs', triatresia: 'triatresia', ebstein: 'ebstein', truncus: 'truncus', tapvr: 'tapvr', avcanal: 'avcanal', pvstenosis: 'ps'};
  const pat = {cpvt: 'bidir', carsinus: 'pause', ebstein: 'svt'};

  const anims = H => {
    const {ecgFn, lbl, clamp} = H, A = {}, R = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
    const sat = (G, s) => G.mix(BLUE, RED, s);
    // ---------------------------------------------------------------- advice steps
    A.card6 = (G, p) => {
      G.bg('#142026', '#060b0e'); const c = G.ctx, x = 210, y = 310, t = G.t;
      const gl = c.createRadialGradient(x, y, 10, x, y, 170); gl.addColorStop(0, 'rgba(90,210,190,.35)'); gl.addColorStop(1, 'rgba(90,210,190,0)'); c.fillStyle = gl; c.fillRect(20, 120, 380, 380);
      c.save(); c.translate(x, y + Math.sin(t * 1.6) * 5); c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#bff3e6'; c.fillStyle = '#2b6f68';
      if (p.icon === 'puff') { R(c, -40, -90, 60, 120, 12); c.fill(); c.stroke(); c.fillStyle = '#e8f6f2'; R(c, -40, 30, 110, 42, 10); c.fill(); c.stroke(); for (let i = 0; i < 9; i++) { const u = (t * .6 + i / 9) % 1; G.dot(80 + u * 90, 50 + Math.sin(i * 2 + u * 4) * 26 * u, 7 * (1 - u * .5), '#9fe8ff', 6, 1 - u); } }
      else if (p.icon === 'shot') { c.rotate(-.7); R(c, -70, -22, 120, 44, 8); c.fill(); c.stroke(); c.beginPath(); c.moveTo(50, 0); c.lineTo(110, 0); c.moveTo(-70, 0); c.lineTo(-108 + 14 * Math.sin(t * 2), 0); c.moveTo(-108 + 14 * Math.sin(t * 2), -26); c.lineTo(-108 + 14 * Math.sin(t * 2), 26); c.stroke(); }
      else if (p.icon === 'walk') { const a = Math.sin(t * 5) * .6; c.beginPath(); c.arc(0, -84, 24, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, -56); c.lineTo(0, 20); c.moveTo(0, 20); c.lineTo(60 * Math.sin(a), 92); c.moveTo(0, 20); c.lineTo(-60 * Math.sin(a), 92); c.moveTo(0, -34); c.lineTo(-50 * Math.sin(a), 6); c.moveTo(0, -34); c.lineTo(50 * Math.sin(a), 6); c.stroke(); }
      else if (p.icon === 'talk') { R(c, -100, -80, 150, 90, 24); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-60, 10); c.lineTo(-74, 46); c.lineTo(-24, 10); c.stroke(); for (let i = 0; i < 3; i++) G.dot(-66 + i * 40, -35 + Math.sin(t * 4 + i) * 7, 8, '#bff3e6', 4); R(c, -20, 40, 120, 62, 20); c.fillStyle = '#3a5a78'; c.fill(); c.stroke(); }
      else if (p.icon === 'baby') { c.beginPath(); c.ellipse(0, 34, 92, 56, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#e8b8a0'; c.beginPath(); c.arc(0, -40, 48, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#5a3a30'; c.beginPath(); c.arc(-17, -44, 8, .2, 2.9); c.moveTo(25, -40); c.arc(17, -44, 8, .2, 2.9); c.moveTo(8, -18); c.arc(0, -22, 9, .3, 2.8); c.stroke(); }
      else { R(c, -76, -100, 152, 200, 14); c.fillStyle = '#e8f6f2'; c.fill(); c.stroke(); c.lineWidth = 7; c.strokeStyle = '#2b6f68'; for (let i = 0; i < 4; i++) if (G.lt > 1 + i * 1.1) { const yy = -62 + i * 42; c.beginPath(); c.moveTo(-54, yy); c.lineTo(-44, yy + 12); c.lineTo(-26, yy - 12); c.moveTo(-8, yy); c.lineTo(52, yy); c.stroke(); } }
      c.restore();
      (p.items || []).slice(0, 4).forEach((s, i) => { const a = G.k(.6 + i * 1.1, 1.4 + i * 1.1), yy = 170 + i * 88; c.save(); c.globalAlpha *= .25 + .75 * a; c.fillStyle = 'rgba(120,220,200,.12)'; R(c, 420, yy - 34, 545, 70, 16); c.fill(); c.fillStyle = '#5fe0b8'; c.beginPath(); c.arc(456, yy, 14, 0, TAU); c.fill(); c.strokeStyle = '#0c2a24'; c.lineWidth = 4; c.beginPath(); c.moveTo(449, yy); c.lineTo(455, yy + 6); c.lineTo(464, yy - 7); c.stroke(); c.restore(); G.text(484, yy, s, {fs: s.length > 48 ? 16 : 18, al: 'left', w: 600, max: 470, a: .25 + .75 * a}); });
      G.title(p.title || '');
    };
    // ---------------------------------------------------------------- the small artery in high blood pressure
    A.bp6 = (G, p) => {
      G.bg('#1a1418', '#070507'); const c = G.ctx, drug = p.mode === 'drug', f = drug ? 1 - G.k(1, 5) : G.k(.6, 5), hr = 74, ph = G.turn('beat', hr / 60) % 1, pulse = Math.max(0, Math.sin(ph * TAU));
      const ring = (x, y, ro, ri, name, col) => {
        c.fillStyle = '#7a2f3a'; c.beginPath(); c.arc(x, y, ro, 0, TAU); c.fill();
        const n = 18; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const a = i / n * TAU + k * .17 + .1, r = ri + (ro - ri) * (.32 + .4 * k); c.save(); c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); c.rotate(a + Math.PI / 2); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, r * .17, (ro - ri) * .16, 0, 0, TAU); c.fill(); c.fillStyle = '#5a1824'; c.beginPath(); c.ellipse(0, 0, r * .06, (ro - ri) * .06, 0, 0, TAU); c.fill(); c.restore(); }
        c.fillStyle = '#f0b8a8'; c.beginPath(); c.arc(x, y, ri + 5, 0, TAU); c.fill(); c.fillStyle = '#35080e'; c.beginPath(); c.arc(x, y, ri, 0, TAU); c.fill();
        c.save(); c.beginPath(); c.arc(x, y, ri, 0, TAU); c.clip(); G.swarm(Math.round(ri / 3.4), 3, x - ri, y - ri, ri * 2, ri * 2, (X, Y, i) => G.rbc(X, Y, 11, G.t + i, '#c8242c'), 5); c.restore();
        G.text(x, y + ro + 26, name, {fs: 16, w: 700}); };
      ring(180, 230, 118, 74, 'Healthy', '#c86a72'); ring(480, 230, 122 + 12 * f, 74 - 42 * f, drug ? 'Opening up' : 'Tight and thick', G.mix('#c86a72', '#e2485a', f));
      if (drug) { G.flow(10, 4, u => [480 + 210 * (1 - u), 100 + 70 * u], .22, (x, y, i) => G.dot(x, y, 8, i % 2 ? '#7fe0ff' : '#ffd34a', 8)); lbl(G, 560, 160, 'Amlodipine: less calcium enters, muscle relaxes', 720, 80, G.k(1, 2)); lbl(G, 545, 290, 'Benazepril: less angiotensin II', 740, 330, G.k(2, 3)); }
      else { G.flow(9, 4, u => [690 - 130 * u, 110 + 60 * u], .22, (x, y) => G.dot(x, y, 7, '#ff9a5a', 8)); lbl(G, 575, 165, 'Angiotensin II and nerves: squeeze', 730, 85, G.k(1, 2)); lbl(G, 480 + 62, 270, 'Wall grows thicker, hole stays small', 730, 330, G.k(2, 3)); }
      const x0 = 60, y0 = 470, w = 560; G.wave(x0, y0 + 60, w, 90, u => { const q = ((u * 5 + G.t * .6) % 1), s = q < .3 ? Math.sin(q / .3 * Math.PI / 2) : Math.exp(-(q - .3) * 2.2); return (.25 + .4 * f) + s * (.4 + .3 * f); }, '#ff9ab0', 3);
      const sys = Math.round(124 + 30 * f), dia = Math.round(76 + 20 * f); G.text(x0 + w + 130, y0 + 20, sys + '/' + dia, {fs: 40, w: 800, col: f > .5 ? '#ff7a6a' : '#5fe08a'}); G.text(x0 + w + 130, y0 + 62, 'mmHg', {fs: 15, col: '#cfe0ec'});
      G.title(p.title || (drug ? 'Two drugs, two different ways to open the arteriole: the pressure falls' : 'Hypertension: tight, thick arterioles mean the heart must push harder'));
    };
    // ---------------------------------------------------------------- lying to standing
    A.stand6 = (G, p) => {
      G.bg('#131a22', '#05080c'); const c = G.ctx, pots = p.kind === 'pots', comp = p.mode === 'compress', up = comp ? 1 : G.k(1, 3), f = comp ? 1 - G.k(1.5, 5) : G.k(2.4, 6);
      const hr = pots ? 76 + 48 * up * (comp ? .3 + .7 * f : 1) : 76 + 6 * up, sbp = pots ? 114 - 2 * f : 146 - 58 * f - (comp ? 24 * (1 - f) : 0);
      // the person, seen from the front, turning from lying to standing about the feet
      const pool = f, beat = Math.max(0, Math.sin(G.turn('beat', hr / 60) * TAU));
      c.save(); c.translate(250, 540); c.rotate((1 - up) * -Math.PI / 2 * .97); if (up < 1) c.translate(0, 0);
      const skin = '#3a4a58', edge = '#8fb0c4'; c.lineWidth = 3; c.strokeStyle = edge; c.fillStyle = skin;
      const body = () => { c.beginPath(); c.moveTo(-18, -372); c.bezierCurveTo(-60, -360, -66, -340, -66, -300); c.lineTo(-74, -190); c.lineTo(-56, -190); c.lineTo(-48, -290); c.lineTo(-44, -210); c.bezierCurveTo(-52, -170, -46, -90, -40, 0); c.lineTo(-10, 0); c.lineTo(-2, -170); c.lineTo(2, -170); c.lineTo(10, 0); c.lineTo(40, 0); c.bezierCurveTo(46, -90, 52, -170, 44, -210); c.lineTo(48, -290); c.lineTo(56, -190); c.lineTo(74, -190); c.lineTo(66, -300); c.bezierCurveTo(66, -340, 60, -360, 18, -372); c.closePath(); };
      body(); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, -412, 30, 38, 0, 0, TAU); c.fill(); c.stroke();
      // brain gets paler as pressure falls
      const low = pots ? .35 * f : f; c.fillStyle = G.mix('#e88a92', '#5a6472', low); c.beginPath(); c.ellipse(0, -422, 21, 20, 0, 0, TAU); c.fill();
      // vessels: legs and belly fill, chest empties
      const vein = (pts, r) => { c.lineCap = 'round'; c.strokeStyle = '#5b6ad8'; c.lineWidth = r; c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach(q => c.lineTo(...q)); c.stroke(); };
      const wL = 7 + 17 * pool; vein([[-24, -8], [-26, -150]], wL); vein([[24, -8], [26, -150]], wL); vein([[-26, -150], [0, -200], [26, -150]], 7 + 12 * pool); vein([[0, -200], [0, -300]], 12 - 6 * pool);
      c.fillStyle = 'rgba(91,106,216,.75)'; c.beginPath(); c.ellipse(0, -215, 20 + 14 * pool, 14 + 14 * pool, 0, 0, TAU); c.fill();
      const hs = 17 - 5 * pool + 3 * beat; c.fillStyle = '#d0404a'; c.beginPath(); c.arc(-6, -318, hs, 0, TAU); c.arc(8, -318, hs, 0, TAU); c.moveTo(-6 - hs, -312); c.lineTo(2, -318 + hs * 2); c.lineTo(8 + hs, -312); c.fill();
      if (comp) { c.fillStyle = 'rgba(95,224,184,' + .45 * G.k(.5, 2) + ')'; R(c, -52, -250, 104, 88, 14); c.fill(); R(c, -50, -160, 42, 160, 10); c.fill(); R(c, 8, -160, 42, 160, 10); c.fill(); }
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(60, 545); c.lineTo(560, 545); c.stroke();
      if (up > .95) { lbl(G, 278, 460, comp ? 'Squeezed veins push blood up' : 'Blood pools in the legs', 440, 480, G.k(3, 4)); lbl(G, 276, 325, comp ? 'Binder: less pooling in the belly' : 'and in the belly', 440, 350, G.k(3.4, 4.4)); lbl(G, 268, 120, low > .5 ? 'Brain short of blood' : 'Brain', 420, 120, G.k(3.6, 4.6));
        lbl(G, 264, 225, pots ? 'Heart races' : (comp ? 'Heart fills again' : 'Nerve signal does not arrive'), 440, 235, G.k(3.8, 4.8)); }
      const x = 640; G.readout(x, 100, 330, [['Pulse ' + Math.round(hr), pots && f > .5 ? '#ff7a6a' : '#5fe08a'], ['Systolic ' + Math.round(sbp), !pots && sbp < 100 ? '#ff7a6a' : '#ff9ab0'], [up < .5 ? 'Lying down' : comp ? 'Standing, with treatment' : 'Standing', '#cfe0ec']], 24);
      G.wave(x, 330, 330, 80, ecgFn('nsr', hr, G), '#5fe08a', 2.5);
      G.readout(x, 390, 330, pots ? [['Pulse up 30 or more, pressure holds', '#ffd34a'], ['The nerves work; the filling is too small', '#cfe0ec']] : [['Pressure down 20 or more, pulse barely moves', '#ffd34a'], ['The nerves that squeeze the vessels are lost', '#cfe0ec']], 15);
      G.title(p.title || (comp ? 'Compression from the waist down pushes the pooled blood back to the heart' : pots ? 'Standing up with POTS: blood pools, the heart races, the pressure holds' : 'Standing up with failing nerves: blood pools, nothing squeezes back, the pressure falls'));
    };
    // ---------------------------------------------------------------- carotid sinus reflex
    A.carotid6 = (G, p) => {
      G.bg('#141822', '#05070c'); const c = G.ctx, press = p.mode === 'press', f = press ? G.k(1, 2.4) : 1 - G.k(1, 2.4);
      const cc = [[230, 560], [230, 420], [232, 340]]; G.duct([[232, 350], [180, 260], [150, 120], [140, 70]], 16, {wall: '#b5555f'}); G.duct([[232, 350], [285, 270], [300, 160], [300, 70]], 22, {wall: '#b5555f'}); G.duct(cc, 30, {wall: '#b5555f'});
      c.fillStyle = '#c86a72'; c.beginPath(); c.ellipse(268, 300, 34 - 9 * f, 46, .5, 0, TAU); c.fill(); c.fillStyle = '#4a1218'; c.beginPath(); c.ellipse(268, 300, 24 - 10 * f, 36, .5, 0, TAU); c.fill();
      G.flow(16, 2, u => G.along([[230, 560], [230, 420], [235, 345], [278, 285], [300, 160], [300, 70]], u), .16, (x, y, i) => G.rbc(x, y, 11, i)); G.flow(8, 5, u => G.along([[230, 560], [230, 420], [228, 345], [180, 260], [140, 70]], u), .16, (x, y, i) => G.rbc(x, y, 9, i));
      for (let i = 0; i < 6; i++) G.dot(295 + Math.sin(i) * 8, 265 + i * 14, 5, '#ffd34a', 4 + 10 * f);
      // the finger or razor pressing
      const fx = 440 - 105 * f; c.save(); c.translate(fx, 305); c.fillStyle = '#e0b090'; c.strokeStyle = '#8a5a40'; c.lineWidth = 3; R(c, 0, -26, 150, 52, 26); c.fill(); c.stroke(); c.fillStyle = '#f4d4c0'; R(c, 6, -14, 30, 28, 12); c.fill(); c.restore();
      const BS = [560, 130], SN = [800, 330]; G.cell(...BS, 80, 42, {fill: '#c89aa8', edge: '#7a4a5a', nuc: false}); G.text(...BS, 'Brainstem', {fs: 15, col: '#20101a', w: 700});
      const nv = (pts, col, n) => { c.strokeStyle = G.mix(col, '#000000', .45); c.lineWidth = 7; c.beginPath(); c.moveTo(...pts[0]); c.quadraticCurveTo(...pts[1], ...pts[2]); c.stroke(); if (f > .15) G.flow(Math.round(n * f), 3, u => { const v = 1 - u; return [v * v * pts[0][0] + 2 * v * u * pts[1][0] + u * u * pts[2][0], v * v * pts[0][1] + 2 * v * u * pts[1][1] + u * u * pts[2][1]]; }, .5, (x, y) => G.dot(x, y, 6, col, 10)); };
      nv([[300, 270], [400, 140], [482, 130]], '#ffd34a', 10); nv([[640, 140], [780, 170], [SN[0], SN[1] - 60]], '#7fd0ff', 10);
      const on = f < .5, b = on ? Math.max(0, Math.sin(G.t * TAU * 66 / 60)) : 0; G.cell(SN[0], SN[1], 78 + 6 * b, 62 + 5 * b, {fill: '#b04040', edge: '#5a1418', nuc: false}); G.dot(SN[0] - 34, SN[1] - 34, 11, on ? '#ffe14a' : '#5a5a5a', on ? 14 * b : 0);
      lbl(G, 285, 300, 'Carotid sinus: stretch sensors', 380, 420, G.k(.6, 1.6)); G.text(395, 150, 'Nerve IX', {fs: 14, col: '#ffe9a0'}); G.text(760, 150, 'Vagus nerve', {fs: 14, col: '#a8e0ff'}); lbl(G, SN[0] - 34, SN[1] - 34, on ? 'Sinus node fires' : 'Sinus node: silent', 660, 250, G.k(2, 3));
      const st = 2; G.wave(520, 480, 440, 80, u => on ? ecgFn('nsr', 66, G)(u) : u < .22 ? ecgFn('nsr', 66, G)(u) : Math.sin(u * 40) * .01, '#5fe08a', 2.5); G.text(740, 540, on ? (press ? 'Normal beats' : 'Regular beats again') : 'Pause: 5.2 seconds', {fs: 17, w: 700, col: on ? '#a8f0c0' : '#ff9a8a'});
      G.title(p.title || (press ? 'Light pressure on an oversensitive carotid sinus tells the brain to stop the heart' : 'Pressure off: the signal ends and the sinus node starts again'));
    };
    // ---------------------------------------------------------------- aortic valve with three and with two leaflets
    A.bav6 = (G, p) => {
      G.bg('#1a1418', '#070507'); const c = G.ctx, ph = (G.t * .9) % 1, op = ph < .42 ? Math.pow(Math.sin(ph / .42 * Math.PI), .6) : 0;
      const valve = (x, y, r, two, name) => {
        c.fillStyle = '#b5656a'; c.beginPath(); c.arc(x, y, r + 16, 0, TAU); c.fill(); c.fillStyle = op > .05 ? '#7a1018' : '#2a0a10'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
        c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); if (op > .1) G.swarm(12, 4, x - r * .5, y - r * .5, r, r, (X, Y, i) => G.rbc(X, Y, 12, G.t * 2 + i), 10);
        c.lineWidth = 3; c.strokeStyle = '#8a6a58'; const n = two ? 2 : 3;
        for (let i = 0; i < n; i++) { const a0 = -Math.PI / 2 + i * TAU / n + (two ? Math.PI / 2 : 0), a1 = a0 + TAU / n, am = (a0 + a1) / 2, open = two ? op * .52 : op * .86, cx = Math.cos(am) * r * open, cy = Math.sin(am) * r * open, P = a => [x + Math.cos(a) * r, y + Math.sin(a) * r];
          c.fillStyle = two ? '#dcc4a4' : '#eadcc4'; c.beginPath(); c.moveTo(...P(a0)); c.arc(x, y, r, a0, a1); if (two) c.quadraticCurveTo(x + cx * 2, y + cy * 2, ...P(a0)); else { c.quadraticCurveTo(x + cx + Math.cos(a1) * r * .3 * (1 - op), y + cy + Math.sin(a1) * r * .3 * (1 - op), x + cx, y + cy); c.quadraticCurveTo(x + cx + Math.cos(a0) * r * .3 * (1 - op), y + cy + Math.sin(a0) * r * .3 * (1 - op), ...P(a0)); } c.closePath(); c.fill(); c.stroke();
          if (two && i === 0) { c.strokeStyle = '#a07a5a'; c.lineWidth = 7; c.beginPath(); c.moveTo(x + Math.cos(am) * r, y + Math.sin(am) * r); c.lineTo(x + cx + Math.cos(am) * r * .3, y + cy + Math.sin(am) * r * .3); c.stroke(); c.strokeStyle = '#8a6a58'; c.lineWidth = 3; } }
        c.restore(); G.text(x, y + r + 40, name, {fs: 16, w: 700}); };
      const graft = p.mode === 'graft', g = graft ? G.k(1, 4) : 0;
      if (!graft) { valve(170, 250, 92, false, 'Normal: three leaflets'); valve(430, 250, 92, true, 'Bicuspid: two leaflets'); lbl(G, 430, 338, 'Seam where two fused (raphe)', 430, 480, G.k(1.5, 2.5)); }
      // the root and ascending aorta from the side
      const X = graft ? 420 : 770, wd = graft ? 1 - g : G.k(1, 5), w0 = 44, wM = w0 + 52 * wd, top = 80, bot = 470;
      const wall = (k, off) => { c.beginPath(); c.moveTo(X - (w0 + off), bot); c.bezierCurveTo(X - (w0 + 26 + off), bot - 60, X - (wM + off), bot - 100, X - (wM + off), bot - 190); c.bezierCurveTo(X - (wM + off), top + 90, X - (w0 + off), top + 60, X - (w0 - 4 + off), top); c.lineTo(X + (w0 - 4 + off), top); c.bezierCurveTo(X + (w0 + off), top + 60, X + (wM * 1.15 + off), top + 90, X + (wM * 1.15 + off), bot - 190); c.bezierCurveTo(X + (wM * 1.1 + off), bot - 100, X + (w0 + 26 + off), bot - 60, X + (w0 + off), bot); c.closePath(); };
      wall(0, 14); c.fillStyle = graft && g > .5 ? '#e6e9ec' : '#c0676e'; c.fill(); wall(0, 0); c.fillStyle = '#5a0e16'; c.fill();
      if (graft && g > .5) { c.save(); wall(0, 14); c.clip(); c.strokeStyle = 'rgba(120,130,140,.55)'; c.lineWidth = 3; for (let y = top; y < bot; y += 12) { c.beginPath(); c.moveTo(X - 90, y); c.lineTo(X - w0 + 2, y); c.moveTo(X + w0 - 2, y); c.lineTo(X + 90, y); c.stroke(); } c.restore(); }
      // tilted jet
      G.flow(22, 2, u => { const s = Math.max(0, 1 - Math.abs(u - .45) * 2.2); return [X + (graft ? 0 : wM * .8 * s) + Math.sin(u * 30) * 12, bot - u * (bot - top)]; }, .5, (x, y, i) => G.rbc(x, y, 10, i));
      c.strokeStyle = '#eadcc4'; c.lineWidth = 7; c.beginPath(); c.moveTo(X - w0 - 6, bot - 8); c.quadraticCurveTo(X - 18, bot - 10, X - 12 - 10 * op, bot - 40 * op - 10); c.moveTo(X + w0 + 6, bot - 8); c.quadraticCurveTo(X + 18, bot - 10, X + 12 + 10 * op, bot - 40 * op - 10); c.stroke();
      if (graft) { for (const s of [-1, 1]) { G.duct([[X + s * (w0 + 16), bot - 110], [X + s * 130, bot - 100], [X + s * 190, bot - 20]], 8, {wall: '#c0676e', wt: 5}); G.dot(X + s * (w0 + 14), bot - 110, 12, '#f0c0b0', 4, g); } lbl(G, X + w0 + 10, 200, 'Woven tube replaces the weak aorta', 700, 170, G.k(2, 3)); lbl(G, X, bot - 12, 'New valve inside the tube', 700, 480, G.k(2.6, 3.6)); lbl(G, X + 130, bot - 98, 'Coronary artery sewn onto the graft', 740, 330, G.k(3, 4)); }
      else { G.text(X, bot + 26, 'Aorta from the side', {fs: 16, w: 700}); lbl(G, X + wM * 1.1, 290, 'Jet hits one side: ' + (3.4 + 1.7 * wd).toFixed(1) + ' cm wide', 860, 545, G.k(2, 3)); }
      G.title(p.title || (graft ? 'Root replacement: a new tube and valve, with the coronary arteries moved onto it' : 'Two leaflets open like a fish mouth: the jet is tilted, the valve wears out early and the aorta widens'));
    };
    // ---------------------------------------------------------------- rheumatic fever
    A.arf6 = (G, p) => {
      G.bg('#1a1518', '#070507'); const c = G.ctx, ns = p.mode === 'nsaid', f = G.k(.8, 5), inf = ns ? 1 - f : f;
      const ab = (x, y, a, s = 1, col = '#8fd0ff') => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 22); c.lineTo(0, 0); c.lineTo(-13, -16); c.moveTo(0, 0); c.lineTo(13, -16); c.stroke(); c.restore(); };
      if (!ns) {
        // strep chain in the throat, with M protein hairs
        for (let i = 0; i < 6; i++) { const x = 70 + i * 40, y = 170 + Math.sin(i * .9 + G.t * .6) * 16; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; c.strokeStyle = '#ffb04a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20); c.lineTo(x + Math.cos(a) * 31, y + Math.sin(a) * 31); c.stroke(); } G.dot(x, y, 21, '#8a6ad0', 3); }
        G.text(170, 240, 'Group A strep in the throat', {fs: 15, w: 700}); lbl(G, 240, 142, 'M protein', 300, 85, G.k(.5, 1.5));
        ab(120, 340, Math.sin(G.t) * .2, 1.4); ab(180, 360, .3 + Math.sin(G.t + 1) * .2, 1.4); ab(235, 340, -.3 + Math.sin(G.t + 2) * .2, 1.4); G.text(170, 420, 'Antibodies made against it', {fs: 15, w: 700, col: '#a8e0ff'});
        G.flow(7, 3, u => [260 + 200 * u, 350 - 60 * Math.sin(u * Math.PI)], .16, (x, y, i) => ab(x, y, 1.4 + i, .8));
      } else { G.readout(30, 130, 330, [['Naproxen blocks COX enzymes', '#ffd34a'], ['Fewer prostaglandins are made', '#cfe0ec'], ['Pain and swelling fade in 1 to 3 days', '#cfe0ec'], ['It does not protect the valve', '#ff9a8a']], 16);
        // knee
        c.fillStyle = '#e9dcc4'; R(c, 130, 300, 74, 110, 26); c.fill(); R(c, 130, 442, 74, 110, 26); c.fill(); c.fillStyle = G.rgba ? G.rgba('#ff5a4a', .2 + .5 * inf) : '#ff5a4a'; c.beginPath(); c.ellipse(167, 426, 70 + 26 * inf, 40 + 16 * inf, 0, 0, TAU); c.fill(); lbl(G, 220, 430, 'Joint lining calms down', 330, 500, G.k(1, 2)); }
      // mitral valve
      const x = 620, op = Math.max(0, Math.sin(G.t * TAU * .8)), sw = 9 + 12 * inf; c.fillStyle = '#6a2028'; R(c, x - 200, 150, 400, 330, 60); c.fill(); c.fillStyle = '#35080e'; R(c, x - 176, 172, 352, 286, 46); c.fill(); G.text(x, 196, 'Left atrium', {fs: 15, col: '#ffd0c8'}); G.text(x, 440, 'Left ventricle', {fs: 15, col: '#ffd0c8'});
      const gap = 5 + 8 * inf, leaf = s => { const tx = x + s * (gap + 70 * op), ty = 330 + 40 * op; c.strokeStyle = G.mix('#eadcc4', '#ff8a7a', inf * .8); c.lineWidth = sw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + s * 174, 300); c.quadraticCurveTo(x + s * 90, 296, tx, ty); c.stroke(); c.strokeStyle = '#cbb99a'; c.lineWidth = 2; for (const k of [.4, .7, 1]) { c.beginPath(); c.moveTo(x + s * (174 - (174 - gap - 70 * op) * k), 300 + (ty - 300) * k); c.lineTo(x + s * 120, 430); c.stroke(); }
        for (let i = 0; i < 5; i++) G.dot(tx + s * i * 13, ty - 7 - i * 4, 6 * inf, '#e8a060', 3); return [tx, ty]; }; leaf(-1); leaf(1);
      if (op < .15 && inf > .3) G.flow(10, 2, u => [x + Math.sin(u * 14) * 14 * u, 335 - 120 * u], 1.3, (X, Y, i) => G.rbc(X, Y, 9, i)); else G.flow(14, 6, u => [x + Math.sin(u * 14) * 40, 210 + 230 * u], .5 * op, (X, Y, i) => G.rbc(X, Y, 9, i));
      if (!ns) for (let i = 0; i < 5; i++) ab(x - 120 + i * 58, 278 - (i % 2) * 14, Math.PI + Math.sin(i + G.t) * .15, .95);
      if (!ns) G.swarm(Math.round(7 * f), 6, x - 150, 210, 300, 60, (X, Y) => G.wbc(X, Y, 12), 6);
      lbl(G, x + 24, 330, inf > .5 ? 'Beads of clot on swollen edges: leak' : 'Leaflets', 880, 520, G.k(2, 3));
      G.title(p.title || (ns ? 'Naproxen quiets the joints; the valve needs time, and penicillin to prevent the next attack' : 'Rheumatic fever: antibodies made against strep mistake the heart valve for the bacteria'));
    };
    // ---------------------------------------------------------------- calcium leak in CPVT
    A.cpvt6 = (G, p) => {
      G.bg('#151a22', '#05080c'); const c = G.ctx, tx = p.mode !== 'open', f = tx ? 1 - G.k(1, 4) : G.k(1, 4), sp = (G.t * .8) % 1, leak = f;
      G.membrane(40, 132, 600, 132, {}); G.text(60, 88, 'Outside', {fs: 13, al: 'left', col: '#9fb3c2'});
      // sarcoplasmic reticulum with RyR gates
      c.fillStyle = '#3a4f6a'; R(c, 70, 330, 500, 170, 60); c.fill(); c.fillStyle = '#1c2a3c'; R(c, 88, 348, 464, 134, 48); c.fill(); const full = .55 + .45 * f; G.swarm(Math.round(42 * full), 3, 110, 362, 420, 100, (x, y) => G.ion(x, y, 'Ca', '#9aff7a', 10), 6); G.text(320, 520, 'Calcium store (sarcoplasmic reticulum)', {fs: 15, w: 700});
      for (const x of [180, 320, 460]) { const o = 5 + 10 * leak * (.6 + .4 * Math.sin(G.t * 6 + x)); c.fillStyle = '#e0a04a'; R(c, x - o - 18, 316, 18, 44, 7); c.fill(); R(c, x + o, 316, 18, 44, 7); c.fill(); if (leak > .1) G.flow(Math.round(6 * leak), x, u => [x + Math.sin(u * 8 + x) * 34 * u, 330 - 120 * u], .55, (X, Y) => G.ion(X, Y, 'Ca', '#9aff7a', 10)); }
      lbl(G, 460, 330, 'Faulty gate (RyR2)', 520, 250, G.k(.5, 1.5));
      // epinephrine and beta receptor, NCX, sodium channel
      const ad = p.mode === 'lcsd' ? f : 1; c.fillStyle = '#7a8ae0'; R(c, 90, 104, 46, 56, 14); c.fill(); if (ad > .05) G.flow(Math.round(7 * ad), 9, u => [30 + 80 * u, 40 + 60 * u], .3, (x, y) => G.dot(x, y, 7, '#ff7a3a', 8)); if (p.mode === 'bb') { const q = G.k(.6, 1.8); G.dot(113, 60 + 40 * q, 15, '#5fe0ff', 8); lbl(G, 113, 100, 'Beta-blocker sits on the receptor', 260, 60, q); } else lbl(G, 113, 110, p.mode === 'lcsd' ? 'Nerves cut: little norepinephrine' : 'Epinephrine fills the store', 270, 60, G.k(.8, 1.6));
      c.fillStyle = '#4ac0a0'; R(c, 330, 106, 50, 54, 14); c.fill(); if (leak > .2) { G.flow(4, 4, u => [355, 200 - 110 * u], .5, (x, y) => G.ion(x, y, 'Ca', '#9aff7a', 9)); G.flow(6, 7, u => [368 + 6 * Math.sin(u * 9), 90 + 110 * u], .5, (x, y) => G.ion(x, y, 'Na', '#ffd34a', 9)); } G.text(355, 184, 'Exchanger', {fs: 13, col: '#a8f0dc'});
      c.fillStyle = '#ffd34a'; R(c, 490, 106, 46, 54, 14); c.fill(); if (p.mode === 'flec') { G.dot(513, 128, 15 * G.k(.6, 1.6), '#ff5ad1', 8); lbl(G, 513, 128, 'Flecainide plugs the sodium channel', 500, 60, G.k(1, 2)); } G.text(513, 184, 'Na channel', {fs: 13, col: '#ffe9a0'});
      // voltage and ECG
      const x0 = 640; G.text(x0 + 165, 96, 'Voltage of one cell', {fs: 14, col: '#cfe0ec'}); G.wave(x0, 210, 330, 90, u => { const q = (u * 2 + G.t * .3) % 1, a = q < .03 ? q / .03 : q < .35 ? 1 - .25 * (q / .35) : q < .45 ? .75 * (1 - (q - .35) / .1) : 0, d = q > .55 && q < .8 ? Math.sin((q - .55) / .25 * Math.PI) * .42 * leak : 0; return a + d; }, '#ffd34a', 3); if (leak > .5) lbl(G, x0 + 105, 192, 'Late bump: can fire an extra beat', x0 + 165, 260, G.k(2, 3));
      G.wave(x0, 380, 330, 90, ecgFn(leak > .5 ? 'bidir' : 'nsr', leak > .5 ? 180 : 70, G), '#5fe08a', 2.5); G.text(x0 + 165, 450, leak > .5 ? 'Bidirectional VT: every beat flips' : 'Normal beats', {fs: 15, w: 700, col: leak > .5 ? '#ff9a8a' : '#a8f0c0'});
      G.title(p.title || {open: 'CPVT: with epinephrine, a faulty gate leaks calcium between beats and sets off extra beats', bb: 'Beta-blocker: epinephrine cannot overfill the store, so the leak stops', flec: 'Flecainide: a leak can no longer turn into a beat', lcsd: 'Cutting the left sympathetic nerves: the heart is no longer flooded with norepinephrine'}[p.mode]);
    };
    // ---------------------------------------------------------------- heart defects: chambers, great arteries, lungs and body, colored by oxygen
    const V = {svc: [[170, 70], [178, 150], [190, 245]], ivc: [[170, 592], [178, 480], [190, 370]], asc: [[432, 350], [388, 250], [352, 160], [385, 84]], desc: [[385, 84], [470, 64], [548, 110], [562, 250], [562, 592]],
      pv: [[690, 262], [590, 276], [486, 284]], pam: [[286, 372], [330, 268], [408, 188]], pal: [[408, 188], [500, 168], [690, 196]], par: [[408, 188], [270, 166], [60, 186]], duct: [[448, 176], [500, 150], [545, 118]]};
    const TXT = {
      hlhs: {open: ['Right ventricle feeds lungs and body', 'The duct is the only way to the body', 'As it closes: gray, cold, no pulses'], pge: ['Prostaglandin E1 relaxes the duct', 'Blood reaches the body again', 'Watch for pauses in breathing'], balance: ['Aim: as much blood to the body as to the lungs', 'SpO₂ 75 to 85% is right for him', 'Too much oxygen opens the lungs and robs the body'], norwood: ['Lung artery trunk is now the aorta', 'Wall between the atria removed', 'A small tube feeds the lungs'], glenn: ['Upper body vein joined to the lung arteries', 'The tube is removed', 'Less work for the ventricle'], fontan: ['Lower body vein joined to the lungs too', 'Blue and red are apart: SpO₂ about 94%', 'No pump for the lungs: vein pressure is high']},
      triatresia: {open: ['No way from right atrium to right ventricle', 'Everything mixes in the left atrium', 'Lungs get only what passes the holes'], pge: ['The duct opens: aorta to lung artery', 'More blood is oxygenated', 'SpO₂ rises from 71 to 82%'], shunt: ['A 3.5 mm tube from the arm artery', 'Steady blood flow to the lungs', 'It can clot: aspirin, no dehydration'], glenn: ['Upper body vein joined to the lung arteries', 'The tube is removed', 'Less work for the left ventricle'], fontan: ['Both body veins flow straight to the lungs', 'Blue and red are apart: SpO₂ about 95%', 'The left ventricle pumps only to the body']},
      ebstein: {open: ['Valve sits deep in the right ventricle', 'Huge right atrium, small pumping part', 'Blue blood crosses the hole: SpO₂ 86%'], cone: ['Leaflets freed and rolled into a cone', 'Valve back at the true ring', 'Hole closed: no more blue blood on the left']},
      truncus: {open: ['One artery for heart, lungs and body', 'Lung resistance falls: lungs flooded', 'Diastolic pressure is low'], repair: ['Hole closed: trunk belongs to the left ventricle', 'Valved tube from right ventricle to lungs', 'The tube is replaced as he grows']},
      tapvr: {open: ['Lung veins drain to the right side', 'The vein is pinched: lungs fill with fluid', 'Only what crosses the hole feeds the body'], repair: ['Vein behind the heart opened into the left atrium', 'Atrial hole closed, abnormal vein tied', 'The lungs can drain']},
      avcanal: {open: ['One hole joins all four chambers', 'One shared valve, and it leaks', 'Left-to-right flow floods the lungs'], repair: ['A patch above and a patch below', 'The shared valve is divided into two', 'The wiring runs along the lower edge']},
      ps: {open: ['Fused leaflets: a dome with a small hole', 'Right ventricle 88 mmHg, lung artery 19', 'Thick right ventricle, wide artery beyond'], balloon: ['Catheter from the leg vein to the valve', 'The balloon splits the fused edges', 'Gradient falls from 69 to 14 mmHg']}};
    const HEAD = {hlhs: 'Hypoplastic left heart', triatresia: 'Tricuspid atresia', ebstein: 'Ebstein anomaly', truncus: 'Truncus arteriosus', tapvr: 'Anomalous lung veins (TAPVR)', avcanal: 'Atrioventricular canal defect', ps: 'Pulmonary valve stenosis'};
    const MODE = {open: 'how the blood flows', pge: 'duct reopened', balance: 'lungs and body in balance', norwood: 'after the Norwood operation', glenn: 'after the Glenn operation', fontan: 'after the Fontan operation', shunt: 'after the shunt', cone: 'after the cone repair', repair: 'after the repair', balloon: 'balloon opening'};
    A.chd6 = (G, p) => {
      G.bg('#161a22', '#06080c'); const c = G.ctx, k = p.kind, md = p.mode || 'open', e = G.k(.5, 2.5), hr = 110, ph = G.turn('beat', hr / 60) % 1, sq = ph < .4 ? Math.sin(ph / .4 * Math.PI) : 0;
      const sv = k === 'hlhs' || k === 'triatresia', fix = md === 'repair' || md === 'cone', mx = {hlhs: .55, triatresia: .5, truncus: .72, tapvr: .55}[k], sep = md === 'fontan';
      // oxygen level in each place, 0 blue to 1 red
      const o = {ra: .04, rv: .04, pa: .04, la: 1, lv: 1, ao: 1};
      if (k === 'hlhs') { const s = sep ? .97 : mx + (md === 'glenn' ? .1 : 0); Object.assign(o, {ra: s, rv: s, pa: md === 'glenn' || sep ? .04 : s, ao: s, la: 1, lv: 1}); if (md === 'norwood') o.pa = s; }
      if (k === 'triatresia') { const s = sep ? .97 : mx + (md === 'open' ? 0 : .12); Object.assign(o, {ra: .04, la: s, lv: s, rv: s, ao: s, pa: md === 'glenn' || sep ? .04 : s}); }
      if (k === 'ebstein' && !fix) Object.assign(o, {la: .78, lv: .78, ao: .78});
      if (k === 'truncus' && !fix) Object.assign(o, {ao: mx, pa: mx});
      if (k === 'tapvr' && !fix) Object.assign(o, {ra: mx, rv: mx, pa: mx, la: mx, lv: mx, ao: mx});
      if (k === 'avcanal' && !fix) Object.assign(o, {ra: .35, rv: .45, pa: .45, la: .95, lv: .95, ao: .95});
      const duct = (pts, r, s, a = 1, wall) => G.duct(pts, r, {wall: wall || G.mix(sat(G, s), '#e8c0b8', .45), lum: G.mix(sat(G, s), '#000000', .35), wt: 5, a});
      const beads = (pts, n, s, sp = .22, r = 8) => G.flow(n, pts[0][0] + pts.length * 7 + n, u => G.along(pts, u), sp, (x, y, i) => G.rbc(x, y, r, i, sat(G, s)));
      const cav = {ra: [190, 305, 60, 74], rv: [272, 440, 66, 78], la: [436, 284, 56, 50], lv: [436, 432, 60, 98]};
      const S = {ra: 1, rv: 1, la: 1, lv: 1}; let thick = 0;
      if (k === 'hlhs') Object.assign(S, {rv: 1.18, lv: .34, la: .8}); if (k === 'triatresia') Object.assign(S, {rv: .5, lv: 1.12, ra: 1.12}); if (k === 'ebstein') Object.assign(S, fix ? {ra: 1.1} : {ra: 1.32, rv: .62}); if (k === 'tapvr' && !fix) Object.assign(S, {ra: 1.12, rv: 1.15, la: .68, lv: .8}); if (k === 'avcanal' && !fix) Object.assign(S, {rv: 1.05, la: 1.08}); if (k === 'ps') thick = md === 'balloon' ? .6 : 1; if (thick) S.rv = .82;
      // lungs
      const wet = k === 'tapvr' && !fix || (k === 'truncus' || k === 'avcanal') && !fix; c.save(); c.fillStyle = wet ? '#b890a8' : '#c99aa2'; c.beginPath(); c.moveTo(700, 120); c.bezierCurveTo(800, 60, 900, 150, 905, 260); c.bezierCurveTo(910, 345, 800, 350, 700, 330); c.closePath(); c.fill(); if (wet) { c.fillStyle = 'rgba(120,170,230,.45)'; c.beginPath(); c.moveTo(700, 240); c.lineTo(903, 240); c.bezierCurveTo(912, 345, 800, 350, 700, 330); c.closePath(); c.fill(); } c.restore(); G.text(806, 160, wet ? 'Lungs: too much blood' : 'Lungs', {fs: 15, w: 700, col: '#2a141c'});
      const PA2PV = [[690, 196], [770, 200], [800, 228], [770, 256], [690, 262]]; G.flow(9, 5, u => G.along(PA2PV, u), .2, (x, y, i, u) => G.rbc(x, y, 8, i, sat(G, o.pa + (1 - o.pa) * clamp(u * 1.4 - .3))));
      // veins from the body
      const glenn = md === 'glenn' || md === 'fontan'; duct(glenn ? [[170, 70], [178, 120], [184, 168]] : V.svc, 17, .04); if (md === 'fontan') { duct([[170, 592], [120, 480], [112, 300], [130, 200], [150, 178]], 17, .04, 1, '#e6e9ec'); } else duct(V.ivc, 19, .04);
      // lung veins
      const vv = [[690, 262], [610, 300], [600, 200], [604, 100], [500, 34], [250, 34], [186, 90]]; if (k === 'tapvr' && !fix) { duct(vv, 13, 1); } else duct(V.pv, 15, 1);
      // aorta
      const small = k === 'hlhs'; if (k !== 'truncus' || fix) duct(V.asc, small ? 6 : 19, o.ao); duct(V.desc, small && md !== 'norwood' && !glenn ? 14 : 19, o.ao);
      if (k === 'truncus' && !fix) { duct([[356, 372], [360, 260], [356, 160], [385, 84]], 30, mx); }
      // heart muscle, then the cavities; what is left between them are the walls
      const g = c.createLinearGradient(150, 230, 500, 560); g.addColorStop(0, '#b0555a'); g.addColorStop(1, '#7a2a32'); c.fillStyle = g; c.beginPath(); c.moveTo(118, 300); c.bezierCurveTo(110, 200, 250, 205, 312, 240); c.bezierCurveTo(400, 195, 520, 215, 512, 300); c.bezierCurveTo(540, 420, 500, 560, 420, 562); c.bezierCurveTo(330, 575, 180, 530, 176, 420); c.bezierCurveTo(140, 390, 118, 350, 118, 300); c.fill();
      if (k === 'ebstein' && !fix) { c.fillStyle = '#a04a50'; c.beginPath(); c.ellipse(178, 320, 92, 112, 0, 0, TAU); c.fill(); }
      const ch = (n, sy) => { const [x, y, a, b] = cav[n], s = S[n], q = 1 - .1 * sy * (n[0] === 'r' && n[1] === 'v' || n === 'lv' ? sq : 1 - sq) ; c.fillStyle = G.mix(sat(G, o[n]), '#000000', .3); G.blobPath(x, y, a * s * q, b * s * q, n.charCodeAt(1), .06); c.fill(); };
      ch('ra', 1); ch('rv', 1); ch('la', 1); ch('lv', 1);
      const slot = (x1, y1, x2, y2, w, s) => { c.strokeStyle = G.mix(sat(G, s), '#000000', .3); c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
      const hole = {asd: ['hlhs', 'triatresia', 'ebstein', 'tapvr'].includes(k) && !fix, vsd: k === 'triatresia' || k === 'truncus' && !fix, canal: k === 'avcanal' && !fix};
      // valve openings
      if (k !== 'triatresia') slot(222, 350, 250, 392, k === 'ebstein' && !fix ? 84 : 44, o.ra); if (k !== 'hlhs') slot(436, 318, 436, 352, 46, o.la);
      if (hole.asd) slot(236, 288, 394, 284, k === 'hlhs' && (md === 'norwood' || glenn) ? 66 : 28, (k === 'triatresia' || k === 'ebstein') ? .1 : k === 'hlhs' ? .8 : mx);
      if (hole.vsd) slot(300, 402, 392, 400, k === 'truncus' ? 40 : 18, k === 'truncus' ? mx : o.lv); if (hole.canal) { c.fillStyle = G.mix(sat(G, .7), '#000000', .3); G.blobPath(336, 350, 84, 58, 3, .06); c.fill(); }
      // leaflets
      const leaf = (x, y, r, col = '#eadcc4') => { const u = 1 - sq; c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x - r * .5, y + 10, x - 3 - r * .55 * u, y + 14 + 12 * u); c.moveTo(x + r, y); c.quadraticCurveTo(x + r * .5, y + 10, x + 3 + r * .55 * u, y + 14 + 12 * u); c.stroke(); };
      if (k === 'triatresia') { c.strokeStyle = '#f0e2c8'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(206, 398); c.lineTo(262, 372); c.stroke(); } else if (k === 'ebstein' && !fix) { leaf(276, 440, 40); c.strokeStyle = '#eadcc4'; c.lineWidth = 6; c.beginPath(); c.moveTo(212, 382); c.quadraticCurveTo(214, 420, 236, 440); c.moveTo(324, 392); c.quadraticCurveTo(334, 420, 316, 440); c.stroke(); } else if (hole.canal) leaf(336, 356, 84); else leaf(238, 370, 27);
      if (k !== 'hlhs' && !hole.canal) leaf(436, 334, 25); if (k === 'hlhs') { c.strokeStyle = '#f0e2c8'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(414, 340); c.lineTo(458, 340); c.stroke(); }
      // lung artery and extra connections, in front
      if (k === 'hlhs' && md === 'norwood' || k === 'hlhs' && glenn) { duct([[292, 368], [330, 268], [360, 150], [385, 84]], 24, o.ao); duct(V.par, 13, o.pa); duct(V.pal, 13, o.pa); if (md === 'norwood') { duct([[300, 60], [300, 110], [292, 164]], 7, o.ao, 1, '#e6e9ec'); duct([[372, 92], [330, 70], [300, 60]], 8, o.ao); } }
      else if (k === 'truncus' && !fix) { duct([[366, 196], [480, 180], [690, 196]], 16, mx); duct([[350, 196], [240, 176], [60, 186]], 16, mx); }
      else if (k === 'truncus') { duct(V.pal, 15, o.pa); duct(V.par, 15, o.pa); duct(V.pam, 17, o.pa, 1, '#e6e9ec'); }
      else { const r = k === 'triatresia' ? 9 : small ? 23 : 18; duct(V.par, glenn ? 14 : 13, o.pa); duct(V.pal, k === 'ps' ? 17 : 14, o.pa); if (!(k === 'triatresia' && glenn)) duct(V.pam, r, o.rv); if (k === 'ps') { duct([[380, 210], [408, 188], [440, 180]], 28, .04); } }
      const dw = md === 'open' && k === 'hlhs' ? 13 - 9 * G.k(2, 6) : 14; if (k === 'hlhs' && !['norwood', 'glenn', 'fontan'].includes(md)) duct(V.duct, dw, o.ao, 1, '#e8a0b8'); if (k === 'triatresia' && md === 'pge') duct(V.duct, 11 * e + 2, o.ao, 1, '#e8a0b8');
      if (k === 'triatresia' && md === 'shunt') { duct([[372, 92], [330, 66], [300, 62]], 8, o.ao); duct([[300, 62], [300, 110], [292, 164]], 7, o.ao, e, '#e6e9ec'); }
      if (k === 'tapvr' && !fix) { c.strokeStyle = '#ffd34a'; c.lineWidth = 7; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(602 + s * 34, 150); c.lineTo(602 + s * (12 + 3 * Math.sin(G.t * 3)), 150); c.stroke(); } }
      // patches
      if (fix && k !== 'ebstein') { c.strokeStyle = '#f4f6f8'; c.lineWidth = 10; c.lineCap = 'round'; c.globalAlpha = e; if (k === 'truncus') { c.beginPath(); c.moveTo(346, 384); c.lineTo(352, 424); c.stroke(); } if (k === 'tapvr' || k === 'avcanal') { c.beginPath(); c.moveTo(316, 262); c.lineTo(318, 322); c.stroke(); } if (k === 'avcanal') { c.beginPath(); c.moveTo(340, 350); c.lineTo(354, 418); c.stroke(); } c.globalAlpha = 1; } if (k === 'ebstein' && fix) { c.strokeStyle = '#f4f6f8'; c.lineWidth = 10; c.lineCap = 'round'; c.globalAlpha = e; c.beginPath(); c.moveTo(316, 262); c.lineTo(318, 316); c.stroke(); c.globalAlpha = 1; }
      // narrow pulmonary valve and the balloon
      if (k === 'ps') { const b = md === 'balloon' ? G.k(3, 5) : 0, X = 330, Y = 270; c.save(); c.translate(X, Y); c.rotate(-.75); c.strokeStyle = '#f0e2c8'; c.lineWidth = 7; c.lineCap = 'round'; const gp = 4 + 11 * b; c.beginPath(); c.moveTo(-8, -20); c.quadraticCurveTo(14, -16, 18 - 4 * b, -gp); c.moveTo(-8, 20); c.quadraticCurveTo(14, 16, 18 - 4 * b, gp); c.stroke(); c.restore();
        if (md === 'balloon') { const path = [[170, 592], [178, 480], [192, 372], [236, 372], [270, 430], [292, 366], [330, 270], [380, 212]], u = G.k(.6, 2.6); c.strokeStyle = '#8fd0ff'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 40; i++) { const q = G.along(path, i / 40 * u); i ? c.lineTo(...q) : c.moveTo(...q); } c.stroke(); if (u > .95) { const infl = Math.max(0, Math.sin(clamp((G.lt - 2.8) / 2.6) * Math.PI)); c.save(); c.translate(X, Y); c.rotate(-1.05); c.fillStyle = 'rgba(150,220,255,.8)'; c.beginPath(); c.ellipse(0, 0, 42, 6 + 14 * infl, 0, 0, TAU); c.fill(); c.restore(); } } }
      // blood
      const TV = [[190, 300], [238, 372], [276, 440]], MV = [[436, 284], [436, 340], [436, 430]];
      beads(glenn ? [[170, 70], [180, 130], [190, 172], [60, 186]] : V.svc.concat([[190, 300]]), 6, .04); beads(md === 'fontan' ? [[170, 592], [120, 480], [112, 300], [130, 200], [150, 178], [408, 188]] : V.ivc.concat([[190, 310]]), 7, .04); if (glenn) beads([[180, 150], [270, 168], [408, 188], [500, 168], [690, 196]], 8, .04);
      if (k !== 'triatresia') beads(k === 'ebstein' && !fix ? [[178, 300], [240, 380], [272, 460]] : TV, k === 'ebstein' && !fix ? 4 : 8, o.ra); if (k !== 'hlhs') beads(MV, 8, o.la);
      if (!(k === 'tapvr' && !fix)) beads(V.pv.concat([[440, 284]]), 8, 1); else beads(vv.concat([[190, 290]]), 14, 1, .1);
      if (k === 'hlhs') { beads([[440, 284], [300, 286], [200, 306]], 8, 1); const out = md === 'norwood' || glenn; if (out) beads([[272, 440], [292, 368], [330, 268], [360, 150], [385, 84], [470, 64], [548, 110], [562, 250], [562, 592]], 16, o.ao, .14); else { beads([[272, 440], [286, 372], [330, 268], [408, 188], [500, 168], [690, 196]], 12, mx, .18); beads([[408, 188], [448, 176], [545, 118], [562, 250], [562, 592]], Math.round(11 * dw / 14), mx, .16 * dw / 14); beads([[545, 112], [470, 64], [385, 84], [352, 160], [388, 250], [426, 330]], 5, mx, .1, 5); } if (md === 'norwood') beads([[372, 92], [300, 60], [292, 164], [500, 168], [690, 196]], 7, mx, .16, 7); }
      else if (k === 'truncus' && !fix) { beads([[272, 440], [350, 384], [360, 260], [356, 160], [385, 84], [548, 110], [562, 592]], 7, .1, .15); beads([[436, 440], [370, 392], [360, 260], [366, 196], [480, 180], [690, 196]], 13, .95, .2); beads([[436, 440], [370, 392], [360, 260], [356, 160], [385, 84], [548, 110], [562, 592]], 7, .9, .15); }
      else { beads([[436, 440], [432, 350], [388, 250], [352, 160], [385, 84], [470, 64], [548, 110], [562, 250], [562, 592]], 16, o.ao, .13); if (!(k === 'triatresia')) beads([[272, 440], [286, 372], [330, 268], [408, 188], [500, 168], [690, 196]], k === 'ebstein' && !fix ? 6 : wet ? 16 : 10, o.pa, k === 'ps' && md === 'open' ? .3 : .18, k === 'ps' && md === 'open' ? 6 : 8);
        else if (!glenn) beads([[436, 420], [340, 402], [280, 420], [286, 372], [330, 268], [408, 188], [690, 196]], 6, mx, .15, 7); }
      if (k === 'triatresia') { beads([[190, 306], [310, 286], [430, 284]], 11, .04); if (md === 'pge') beads([[548, 112], [500, 150], [448, 176], [690, 196]], 8, o.ao); if (md === 'shunt') beads([[372, 92], [300, 62], [292, 164], [500, 168], [690, 196]], 8, o.ao, .16, 7); }
      if (k === 'ebstein' && !fix) { beads([[190, 306], [310, 286], [430, 284]], 6, .04); if (sq > .1) beads([[276, 440], [220, 370], [170, 280]], 7, .04, 1); } if (k === 'tapvr' && !fix) beads([[190, 306], [310, 286], [430, 284]], 6, mx); if (hole.canal) { beads([[440, 290], [340, 330], [210, 310]], 8, 1, .35); beads([[430, 430], [340, 370], [276, 430]], 9, 1, .4); }
      if (G.lab) { for (const [n, t] of [['ra', 'RA'], ['rv', 'RV'], ['la', 'LA'], ['lv', 'LV']]) if (!(k === 'hlhs' && n === 'lv')) G.text(cav[n][0] + (n === 'la' ? 22 : 0), cav[n][1] + (n === 'rv' || n === 'lv' ? 34 : n === 'la' ? 14 : -30), t, {fs: 15, w: 800}); G.text(110, 92, 'From the body', {fs: 13, col: '#a8b8ff'}); G.text(596, 372, 'To the body', {fs: 13, col: '#ffc0b8', al: 'left'}); }
      const a1 = G.k(1, 2), a2 = G.k(1.8, 2.8), L = (x, y, t, X, Y, a = a1) => lbl(G, x, y, t, X, Y, a);
      if (k === 'hlhs') { if (!['norwood', 'glenn', 'fontan'].includes(md)) { L(500, 150, md === 'open' ? 'Duct: closing' : 'Duct: open', 640, 70); L(440, 440, 'Tiny left ventricle', 500, 520, a2); L(366, 190, 'Tiny aorta, filled backward', 250, 116, a2); } else if (md === 'norwood') { L(340, 220, 'New aorta', 440, 230); L(300, 110, 'Small tube to the lungs', 190, 40, a2); } else { L(186, 168, 'Upper body vein to lung artery', 330, 128); if (sep) L(112, 320, 'Tube from the lower body', 150, 540, a2); } }
      if (k === 'triatresia') { L(234, 385, 'No valve: closed plate', 130, 455); if (md === 'pge') L(500, 150, 'Duct: open', 640, 70, a2); else if (md === 'shunt') L(300, 112, 'Shunt', 215, 40, a2); else if (glenn) { L(186, 168, 'Upper body vein to lung artery', 330, 128, a2); if (sep) L(112, 320, 'Tube from the lower body', 150, 540, a2); } else L(330, 286, 'Hole: the only way out', 330, 225, a2); }
      if (k === 'ebstein') { if (fix) { L(238, 378, 'Valve at the true ring', 140, 455); L(317, 290, 'Hole closed', 330, 225, a2); } else { L(276, 456, 'Valve far too low', 350, 545); L(330, 286, 'Blue blood crosses here', 330, 225, a2); } }
      if (k === 'truncus') { if (fix) { L(330, 268, 'Valved tube', 440, 250); L(349, 404, 'Patch', 300, 545, a2); } else { L(360, 280, 'One shared trunk', 450, 240); L(346, 402, 'Hole between the ventricles', 320, 545, a2); } }
      if (k === 'tapvr') { if (fix) { L(500, 284, 'New opening into the left atrium', 590, 330); L(317, 290, 'Hole closed', 330, 225, a2); } else { L(612, 150, 'Pinched here', 660, 90); L(330, 286, 'The body lives on this hole', 330, 225, a2); } }
      if (k === 'avcanal') { if (fix) { L(317, 290, 'Upper patch', 330, 225); L(348, 390, 'Lower patch', 330, 545, a2); } else { L(336, 340, 'Center missing', 330, 225); L(336, 372, 'One shared valve', 330, 545, a2); } }
      if (k === 'ps') { L(334, 266, md === 'open' ? 'Narrow valve' : 'Balloon in the valve', 440, 240); L(210, 470, 'Thick wall', 110, 525, a2); if (md === 'open') L(412, 180, 'Artery stretched by the jet', 300, 116, a2); }
      G.readout(640, 396, 290, (TXT[k][md] || TXT[k].open).map((t, i) => [t, i ? '#cfe0ec' : '#ffd34a']), 15);
      G.title(p.title || HEAD[k] + ': ' + (MODE[md] || ''));
    };
    return A;
  };
  window.HEART6 = {m, stage, pat, chd, anims};
})();
