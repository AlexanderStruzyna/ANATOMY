// 🎨 Colour and grading key: one movable, resizable window that explains every colour in the 3D view (nerve types,
// lesion states, cord, impulses, the skin and muscle maps) and the clinical grading scales used in the cases:
// MRC muscle power 0 to 5 (Medical Research Council, "Aids to the examination of the peripheral nervous system"),
// tendon reflexes 0 to 4+ (NINDS myotatic reflex scale), ISNCSCI sensory scores 0 to 2 and the ASIA Impairment Scale A to E.
import {NCOL, STATE_COL} from './core.js?v=195';
import {DERM_COL, CUT_COL} from './data.js?v=195';
import {popup, TRACTS} from './xsec.js?v=195';

const $ = s => document.querySelector(s);
const el = (t, a = {}, ...kids) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v); } for (const k of kids) if (k != null && k !== false) e.append(k); return e; };
const rgb = a => `rgb(${a.map(x => Math.round(x * 255)).join(',')})`;
const row = (col, label, txt, shape = 'tube') => [el('span', {class:'sw ' + shape, style:`background:${col}`}), el('span', {}, el('b', {}, label), txt ? ' ' + txt : '')];
const grid = rows => el('div', {class:'kgrid'}, ...rows.flat());

const SECTIONS = [['all', 'All'], ['3d', 'Nerves and lesions'], ['map', 'Skin and muscle map'], ['mrc', 'MRC power'], ['rx', 'Reflexes'], ['sens', 'Sensation and ASIA'], ['cord', 'Cord tracts']];
let cur = 'all', APPref = null;

export function openKey(APP, sec) {
  APPref = APP; if (sec) cur = sec;
  const p = popup('popK'); p.classList.add('on'); p.classList.remove('min'); render();
  if (sec && sec !== 'all') requestAnimationFrame(() => { const t = p.querySelector('#k-' + sec), eb = p.querySelector('.eb'); if (t) eb.scrollTop = t.offsetTop - eb.offsetTop - 4; });
}
export function refreshKey(APP) { APPref = APP; if ($('#popK')?.classList.contains('on')) render(); }

function render() {
  const b = $('#popK .eb'); if (!b) return; const keep = b.scrollTop; b.innerHTML = '';
  b.append(el('div', {class:'ktabs'}, ...SECTIONS.map(([k, n]) => el('button', {class:'btn sm', 'aria-pressed':String(cur === k), on:{click:() => { cur = k; render(); b.scrollTop = 0; }}}, n))));
  const show = k => cur === 'all' || cur === k;
  if (show('3d')) b.append(sec3d());
  if (show('map')) b.append(secMap());
  if (show('mrc')) b.append(secMrc());
  if (show('rx')) b.append(secRx());
  if (show('sens')) b.append(secSens());
  if (show('cord')) b.append(secCord());
  b.scrollTop = keep;
}

function sec3d() {
  const s = el('div', {id:'k-3d'});
  s.append(el('h3', {}, 'Nerves in 3D (normal)'), grid([
    row(rgb(NCOL.root), 'Roots', 'dorsal (sensory) and ventral (motor) rootlets'), row(rgb(NCOL.gang), 'Ganglia', 'dorsal root, cranial and autonomic ganglia (beads)'),
    row(rgb(NCOL.spinal), 'Spinal nerves'), row(rgb(NCOL.plexus), 'Plexuses', 'cervical, brachial, lumbar, sacral'),
    row(rgb(NCOL.nerve), 'Peripheral nerves', 'and their branches'), row(rgb(NCOL.cranial), 'Cranial nerves', 'I to XII'),
    row(rgb(NCOL.ramus), 'Rami', 'dorsal rami, rami communicantes'), row(rgb(NCOL.auto), 'Autonomic', 'sympathetic chain, splanchnic nerves, plexuses (green)'),
    row('#f5f0e1', 'Spinal cord', 'cream; conus and filum at the bottom'), row('rgba(207,228,242,.45)', 'Dura and arachnoid', 'see-through sac, ends at S2')]));
  s.append(el('h3', {}, 'Lesions and selection'), grid([
    row('#ff3b30', 'Lesion site', 'pulsing red ball on the nerve, root or cord', 'dot'), row(rgb(STATE_COL.les), 'Injured segment', 'red band where the nerve is hit'),
    row(rgb(STATE_COL.comp), 'Compressed (axon loss likely)', 'orange beyond the lesion'), row(rgb(STATE_COL.demy), 'Demyelinated (conduction block)', 'pink beyond the lesion: usually recovers'),
    row(rgb(STATE_COL.dist), 'Cut or degenerated', 'grey beyond the lesion (Wallerian degeneration)'), row(rgb(STATE_COL.hl), 'Highlighted', 'the nerve you tapped or the case is about (cyan, pulsing glow)'),
    row('rgb(255,46,31)', 'Injured cord segment', 'red on the cord at the level of injury'), row('rgb(184,158,153)', 'Cord below a complete or anterior injury', 'dull grey-pink')]));
  s.append(el('h3', {}, 'Impulses'), grid([row('#8ff7ff', 'Motor impulse', 'cyan, travels from the cord out to the muscle', 'dot'), row('#ffd36b', 'Sensory impulse', 'gold, travels from the skin back to the cord', 'dot')]));
  return s;
}
function secMap() {
  const s = el('div', {id:'k-map'}), m = APPref?.map || 'none';
  s.append(el('h3', {}, 'Skin and muscle maps' + (m !== 'none' ? ' (showing: ' + {derm:'Dermatomes', cut:'Cutaneous nerves', myo:'Myotomes', def:'Sensory loss', weak:'Weakness'}[m] + ')' : '')));
  s.append(el('p', {class:'small'}, 'Pick a map with the Map buttons under the body. Skin is normal skin colour where nothing is painted.'));
  s.append(el('b', {}, 'Sensory loss map'), grid([row('#e51a14', 'Absent', 'cannot feel it (0)'), row('#ff9e1a', 'Reduced or altered', '(1)'), row('#d9a88c', 'Normal', '(2)')]));
  s.append(el('b', {}, 'Weakness map (muscles by MRC grade)'), grid([row('#2a2f3a', '0', 'no contraction'), row('#4a5a78', '1', 'flicker'), row('#9b6bd6', '2', 'moves with gravity removed'), row('#d9c23a', '3', 'against gravity only'), row('#e08a2c', '4', 'against some resistance'), row('#a2463c', '5', 'normal muscle colour')]));
  s.append(el('b', {}, 'Dermatomes and myotomes (one colour per root; colours repeat every 10 levels, so read the label)'));
  s.append(el('div', {class:'dmkey'}, ...Object.entries(DERM_COL).map(([k, c]) => el('span', {style:`background:${c};color:#0b0e12;font-weight:700;border-radius:6px;padding:2px 4px;font-size:12px;text-align:center`}, k))));
  s.append(el('p', {class:'small'}, 'V1, V2, V3 are the trigeminal divisions on the face. Myotome map: each muscle takes the colour of its main root.'));
  const cuts = window.__S?.meta?.cut || [];
  if (cuts.length) { const d = el('details', {class:'grp'}, el('summary', {}, 'Cutaneous nerve colours', el('span', {class:'n'}, String(cuts.length)))); d.append(grid(cuts.map((n, i) => row(CUT_COL[i % CUT_COL.length], n, '')))); s.append(d); }
  return s;
}
const MRC = [
  [0, 'No contraction', 'Nothing seen or felt, even when you palpate the tendon.', 'Complete nerve transection, complete cord injury below the level, root avulsion.'],
  [1, 'Flicker or trace', 'A flicker of contraction is seen or felt, but the joint does not move.', 'Severe axon loss; early recovery after nerve repair.'],
  [2, 'Active movement with gravity removed', 'Moves through range only when the limb is supported (slide on the bed).', 'Cannot lift the limb off the bed; needs help with that movement.'],
  [3, 'Active movement against gravity', 'Full range against gravity, but no added resistance.', 'Lifts the arm or leg off the bed but gives way to any push. The ISNCSCI motor level is the lowest key muscle of at least 3 with all above it 5.'],
  [4, 'Against gravity and some resistance', 'Full range against resistance, but weaker than normal. Often split 4-, 4, 4+ (slight, moderate, strong resistance).', 'The commonest abnormal grade; compare with the other side.'],
  [5, 'Normal power', 'Full strength against full resistance, for the patient\'s age and build.', ''],
];
function secMrc() {
  const s = el('div', {id:'k-mrc'});
  s.append(el('h3', {}, 'MRC muscle power scale (0 to 5)'));
  const t = el('table', {class:'t'}, el('tr', {}, el('th', {}, 'Grade'), el('th', {}, 'Meaning')));
  for (const [g, n, d, x] of MRC) t.append(el('tr', {}, el('td', {}, el('span', {class:'grade g' + g}, String(g))), el('td', {}, el('b', {}, n), el('br'), d, x ? el('div', {class:'small'}, x) : null)));
  s.append(t);
  s.append(el('div', {class:'tid'}, el('b', {}, 'How to grade: '), 'Stabilise the joint above, start with the muscle at mid-range, push against the movement and compare left with right. Grades 0 to 2 are judged with gravity removed, 3 against gravity, 4 to 5 against your resistance. "(UMN)" next to a muscle means the weakness is from an upper motor neuron lesion: expect spasticity, brisk reflexes and an upgoing plantar rather than wasting.'));
  s.append(el('div', {class:'tid'}, el('b', {}, 'Total scores: '), 'ISNCSCI upper and lower extremity motor scores: 5 key muscles per limb, 0 to 25 each, 100 total. The MRC sum score (6 muscles each side, 0 to 60) is used for ICU-acquired weakness: below 48 is significant.'));
  return s;
}
function secRx() {
  const s = el('div', {id:'k-rx'});
  s.append(el('h3', {}, 'Tendon reflexes (0 to 4+)'));
  const t = el('table', {class:'t'}, el('tr', {}, el('th', {}, 'Grade'), el('th', {}, 'Meaning')));
  for (const [g, n, d] of [[0, '0 absent', 'Lower motor neuron, root, nerve or muscle lesion; spinal shock; normal in some elderly at the ankle.'], [1, '1+ reduced', 'Present only with reinforcement (Jendrassik: clench the teeth or pull the hands apart).'], [2, '2+ normal', ''], [3, '3+ brisk', 'Brisker than normal, may spread to nearby muscles: upper motor neuron (can be normal in anxious people if symmetric).'], [4, '4+ clonus', 'Sustained clonus (more than 3 beats): upper motor neuron lesion.']])
    t.append(el('tr', {}, el('td', {}, el('b', {class:'rx' + g}, n)), el('td', {}, d)));
  s.append(t);
  s.append(grid([row('#7fc8ff', 'Plantar up (Babinski)', 'big toe extends, toes fan: upper motor neuron', 'dot'), row('#9ff0c0', 'Plantar down (flexor)', 'normal after age 1 to 2', 'dot'), row('#94a3b2', 'Plantar mute', 'no response: spinal shock or a paralysed foot', 'dot')]));
  return s;
}
function secSens() {
  const s = el('div', {id:'k-sens'});
  s.append(el('h3', {}, 'Sensory scores (ISNCSCI, pin and light touch)'));
  s.append(grid([row('#e51a14', '0 absent', 'cannot feel; for pin, cannot tell sharp from dull'), row('#ff9e1a', '1 altered', 'reduced, or increased (hyperaesthesia); compared with the face'), row('#d9a88c', '2 normal', 'same as the cheek'), row('#55606c', 'NT', 'not testable (cast, burn, amputation)')]));
  s.append(el('h3', {}, 'ASIA Impairment Scale (AIS)'));
  const t = el('table', {class:'t'});
  for (const [g, n, d] of [['A', 'Complete', 'No sensory or motor function in S4-5 (no anal sensation, no deep anal pressure, no voluntary anal contraction).'], ['B', 'Sensory incomplete', 'Sensation but no motor function below the neurological level, including S4-5; no motor function more than 3 levels below the motor level on either side.'], ['C', 'Motor incomplete', 'Motor function preserved below the level; fewer than half the key muscles below the neurological level are grade 3 or more.'], ['D', 'Motor incomplete', 'At least half the key muscles below the neurological level are grade 3 or more.'], ['E', 'Normal', 'Sensation and power normal in someone who had deficits before.']])
    t.append(el('tr', {}, el('td', {}, el('b', {}, 'AIS ' + g)), el('td', {}, el('b', {}, n + ': '), d)));
  s.append(t, el('p', {class:'small'}, 'Grade after spinal shock settles (about 72 hours). Sacral sparing is the single most important sign of an incomplete injury.'));
  return s;
}
function secCord() {
  const s = el('div', {id:'k-cord'});
  s.append(el('h3', {}, 'Spinal cord cross-section colours'));
  s.append(grid(Object.values(TRACTS).map(t => row(t.col, t.n, '', 'tube'))));
  s.append(grid([row('repeating-linear-gradient(45deg,rgba(214,32,24,.8) 0 4px,rgba(255,255,255,.4) 4px 6px)', 'Hatched red', 'damaged area in the loaded case'), row('#f2c94c', 'Gold roots', 'normal dorsal and ventral roots'), row('#ff4b3a', 'Red roots', 'injured roots')]));
  s.append(el('p', {class:'small'}, 'Open it with the Cord section button on a spinal case.'));
  return s;
}
