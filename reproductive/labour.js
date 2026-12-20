// Watch a birth: the stages of labour and the cardinal movements on the 3D model (added 2026-12-09).
// Each step morphs the cervix (dilation, effacement), the fetal head (station, rotation, flexion/extension) and finally
// delivers the baby and shows the empty, contracted uterus. ◀ / ▶ step through, ⏸ pauses the auto-play.
import * as C from './core.js?v=162';
const {S} = C;
const $ = s => document.querySelector(s);
const D = Math.PI / 180;
// face: 0 = occiput left transverse (LOT), 90° = occiput anterior (OA)
export const STEPS = [
  {h:'First stage, latent phase', k:{dil:2, eff:40, st:-3, face:0, ext:0}, cam:'side', d:'Regular contractions soften, thin (efface) and slowly open the cervix up to about 6 cm. Can last many hours, especially in a first labour. The head sits above the pelvic brim, occiput to her left side (LOT): the commonest way to enter the pelvis because the inlet is widest side to side.'},
  {h:'Engagement', k:{dil:5, eff:70, st:0, face:0, ext:0}, cam:'side', d:'The widest part of the head (biparietal diameter, ~9.5 cm) passes through the pelvic inlet: the leading bone is now at the ischial spines (station 0). In a first pregnancy this often happens in the weeks before labour (lightening).'},
  {h:'Active phase and descent', k:{dil:8, eff:90, st:1, face:0.2, ext:0}, cam:'side', d:'From 6 cm the cervix opens faster (about 1 cm an hour or more is typical but slower can be normal). Contractions every 2–3 minutes push the head down. The fetal heart may show early decelerations: head compression, mirroring each contraction, benign.'},
  {h:'Flexion', k:{dil:10, eff:100, st:1.5, face:0.25, ext:0}, cam:'side', d:'Resistance from the pelvic floor tucks the chin onto the chest, so the smallest diameter (suboccipitobregmatic, ~9.5 cm) leads instead of the larger occipitofrontal. Full dilation (10 cm) ends the first stage.'},
  {h:'Internal rotation', k:{dil:10, eff:100, st:2.5, face:90 * D, ext:0}, cam:'below', d:'The occiput meets the gutter of levator ani and rotates 90° forward to lie under the pubic symphysis (occiput anterior), lining the long axis of the head up with the outlet, which is widest front to back. Second stage: she pushes.'},
  {h:'Extension and crowning', k:{dil:10, eff:100, st:4, face:90 * D, ext:35 * D}, cam:'below', d:'The nape of the neck pivots under the symphysis and the head extends: the occiput, then forehead, face and chin sweep over the perineum. Crowning is when the head no longer slips back between pushes. Controlled, slow delivery of the head reduces perineal tears.'},
  {h:'Restitution', k:{dil:10, eff:100, st:5, face:45 * D, ext:20 * D}, cam:'below', d:'Once out, the head turns back 45° to line up with the shoulders again (it untwists the neck).'},
  {h:'External rotation', k:{dil:10, eff:100, st:5, face:0, ext:10 * D}, cam:'below', d:'The shoulders rotate inside the pelvis into the front-to-back diameter of the outlet, so the head turns a further 45°: the face looks at her thigh. If the anterior shoulder sticks behind the symphysis now, this is shoulder dystocia (turtle sign): call for help, McRoberts, suprapubic pressure.'},
  {h:'Expulsion', k:{dil:10, eff:100, st:5, face:0, ext:0, out:1}, cam:'below', d:'Gentle downward traction delivers the anterior shoulder under the symphysis, then upward for the posterior shoulder; the body follows. Second stage over. Delayed cord clamping (at least 30–60 s) helps the baby.'},
  {h:'Third stage: placenta and the contracted uterus', pp:1, cam:'belly', d:'Oxytocin at birth (active management), then controlled cord traction delivers the placenta, usually within 30 minutes. The uterus contracts down to the umbilicus and must stay firm: the interlacing muscle fibres squeeze the spiral arteries shut ("living ligatures"). A soft, boggy uterus here is atony, the commonest cause of postpartum haemorrhage.'},
];
let i = -1, timer = 0, anim = 0, card = null;
function cardEl() {
  if (card) return card;
  card = document.createElement('div'); card.id = 'labc';
  card.innerHTML = `<div class="lh"><b id="labT"></b><button class="btn sm" id="labX" aria-label="Close">✕</button></div><div id="labD" class="ld"></div>
    <div class="lb"><button class="btn sm" id="labP">◀ Back</button><button class="btn sm" id="labA">⏸ Pause</button><button class="btn sm go" id="labN">Next ▶</button><span id="labI" class="small"></span></div>`;
  $('#stage').appendChild(card);
  const st = document.createElement('style'); st.textContent = `#labc{position:absolute;left:10px;top:10px;z-index:7;width:min(380px,calc(100% - 20px));background:rgba(8,12,16,.93);border:1px solid #2f6f80;border-left:4px solid #ffd166;border-radius:12px;padding:6px 9px;font-size:13.5px;display:none}
    #labc.on{display:block}#labc .lh{display:flex;gap:8px;align-items:center}#labc .lh b{flex:1;color:#ffe08a;font-size:14.5px}#labc .ld{line-height:1.42;margin:4px 0;max-height:26vh;overflow:auto}#labc .lb{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
    body.labour #look{display:none!important}@media (max-width:520px){#labc{font-size:12.5px}#labc .ld{max-height:20vh}}`;
  document.head.appendChild(st);
  $('#labX').onclick = stop; $('#labP').onclick = () => { pause(); go(i - 1); }; $('#labN').onclick = () => { pause(); go(i + 1); };
  $('#labA').onclick = () => timer ? pause() : (go(i + 1 >= STEPS.length ? 0 : i + 1), auto());
  return card;
}
const cur = {dil:0, eff:0, st:-3, face:0, ext:0, out:0};
function see(on) { const pg = C.pregGroup(); if (!pg) return; const m = pg.wall.material; m.transparent = on; m.opacity = on ? 0.28 : 1; m.depthWrite = !on; m.needsUpdate = true; }
function apply(k) { see(true); C.setPreg({week:40, plac:'fundal', pres:'cephalic', labor:1, dil:k.dil, eff:k.eff, station:k.st, face:k.face, ext:k.ext, out:k.out || 0}); }
function go(n) {
  n = Math.max(0, Math.min(STEPS.length - 1, n)); i = n; const s = STEPS[n];
  $('#labT').textContent = `${n + 1}/${STEPS.length} · ${s.h}`; $('#labD').textContent = s.d; $('#labI').textContent = '';
  cancelAnimationFrame(anim);
  if (s.pp) { see(false); C.setPreg({pp:1, week:40, ppH:19}); C.view('belly'); return; }
  if (S.preg?.pp || !S.preg?.labor) { Object.assign(cur, {dil:0, eff:0, st:-3, face:0, ext:0, out:0}); apply(cur); }
  const from = {...cur}, to = {out:0, ...s.k}, t0 = performance.now(), ms = 2600; let last = 0;
  const step = now => { const k = Math.min(1, (now - t0) / ms), e = k * k * (3 - 2 * k);
    for (const key of Object.keys(to)) cur[key] = from[key] + (to[key] - from[key]) * e;
    if (now - last > 90 || k >= 1) { apply(cur); last = now; }
    if (cur.out > 0.6) { const pg = C.pregGroup(); if (pg) pg.fet.visible = cur.out < 0.98; }
    if (k < 1) anim = requestAnimationFrame(step); };
  anim = requestAnimationFrame(step);
  if (s.cam === 'side') C.view('side'); else if (s.cam === 'below') { C.setCut(1); const ph = innerWidth < 700 ? 1.35 : 1; C.flyTo([0, 82, 11], [-50 * ph, 85, 20 + 8 * ph]); }
}
function auto() { clearInterval(timer); timer = setInterval(() => { if (i >= STEPS.length - 1) return pause(); go(i + 1); }, 9000); $('#labA').textContent = '⏸ Pause'; }
function pause() { clearInterval(timer); timer = 0; const b = $('#labA'); if (b) b.textContent = '▶ Play'; }
export function stop() { see(false); pause(); cancelAnimationFrame(anim); if (card) card.classList.remove('on'); document.body.classList.remove('labour'); }
export function play(UI) {
  cardEl().classList.add('on'); document.body.classList.add('labour');
  if (S.sex !== 'F') UI?.setSexExt?.('F');
  if (UI) UI.fhr = 'normal';
  go(0); auto();
}
