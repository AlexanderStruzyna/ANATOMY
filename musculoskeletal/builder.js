// Build-your-own scenario: combine any bone, pattern, displacement, joint, ligament grade or muscle into a playable scenario.
import * as C from './core.js?v=1223';
import {LIGS, frameOf} from './fx.js?v=1223';
import {esc} from './search.js?v=1223';

const $ = s => document.querySelector(s);
const PAT = {transverse:'Transverse', oblique:'Oblique', spiral:'Spiral', comminuted:'Comminuted', butterfly:'Butterfly fragment', segmental:'Segmental', greenstick:'Greenstick (incomplete)', buckle:'Buckle (torus)'};
const DISP = {none:[0, 0], minimal:[0.3, 0.3], moderate:[1, 0.8], severe:[2.6, 1.6]};
const DIRN = {post:'posterior (dorsal)', ant:'anterior (volar)', lat:'lateral (valgus for leg)', med:'medial (varus for leg)'};
const JOINTS = {
  'shoulder-ant':{n:'Shoulder, anterior', fx:[{dis:'humerus', d:{ant:2.4, med:1.5, down:2.4}, ang:[22,'lat'], er:25}], r:'shoulder', nv:['axN']},
  'shoulder-post':{n:'Shoulder, posterior', fx:[{dis:'humerus', d:{post:2.6, down:0.6}, er:-45}], r:'shoulder'},
  'shoulder-inf':{n:'Shoulder, inferior (luxatio erecta)', fx:[{dis:'humerus', d:{down:3}, ang:[120,'lat']}], r:'shoulder'},
  'elbow-post':{n:'Elbow, posterior', fx:[{dis:'ulna', with:['radius'], d:{post:2.8, prox:1.4}}], r:'elbow', nv:['brachA']},
  'radial-head':{n:'Radial head (pulled elbow)', fx:[{dis:'radius', carry:false, d:{dist:0.5, lat:0.25}}], r:'elbow'},
  'lunate':{n:'Lunate, volar', fx:[{dis:'lunate', carry:false, pivot:'c', d:{ant:1.1}, ang:[70,'ant']}], r:'wrist', nv:['medianN']},
  'thumb-mcp':{n:'Thumb MCP', fx:[{dis:'proximal phalanx of thumb', d:{post:0.8}, ang:[40,'post'], digit:1}], r:'hand'},
  'index-pip':{n:'Index PIP, dorsal', fx:[{dis:'middle phalanx of index finger', d:{post:0.8, prox:0.4}, ang:[30,'post'], digit:2}], r:'hand'},
  'hip-post':{n:'Hip, posterior', fx:[{dis:'femur', d:{post:3, prox:2.4}, ang:[22,'med'], er:-30}], r:'hip', nv:['sciatic']},
  'hip-ant':{n:'Hip, anterior', fx:[{dis:'femur', d:{ant:2.6, med:0.8}, ang:[20,'lat'], er:35}], r:'hip', nv:['femA']},
  'knee-post':{n:'Knee, posterior', fx:[{dis:'tibia', with:['fibula','patella'], d:{post:4, prox:1.2}}, {lig:{ACL:3, PCL:3}}], r:'knee', nv:['popA','peroneal']},
  'knee-ant':{n:'Knee, anterior', fx:[{dis:'tibia', with:['fibula','patella'], d:{ant:4}}, {lig:{ACL:3, PCL:3}}], r:'knee', nv:['popA']},
  'patella-lat':{n:'Patella, lateral', fx:[{dis:'patella', carry:false, pivot:'c', d:{lat:3.2}, tiltS:[25,'up']}], r:'knee'},
  'ankle-lat':{n:'Ankle (talus), lateral', fx:[{dis:'talus', d:{lat:1.2, post:0.5}}, {lig:{DELT:3, SYND:2}}], r:'ankle'},
  'subtalar':{n:'Subtalar (foot), medial', fx:[{dis:'calcaneus', digits:[1,2,3,4,5], with:['navicular bone of foot','cuboid bone'], d:{med:1.5}}], r:'foot'},
  'tmj':{n:'Jaw (TMJ), anterior', fx:[{dis:'mandible', pivot:'c', d:{ant:0.9, down:1}, tilt:[-14,'lat']}], r:'head', mid:1},
  'ac':{n:'Acromioclavicular', fx:[{lig:{AC:3, CC:3}}, {dis:'scapula', pivot:'c', d:{down:1.6}, with:['humerus','radius','ulna']}], r:'shoulder'},
};
const COMP = {
  'leg-ant':['Leg, anterior compartment', ['tibialis anterior','extensor hallucis longus','extensor digitorum longus','fibularis tertius'], 'leg'],
  'leg-lat':['Leg, lateral compartment', ['fibularis longus','fibularis brevis'], 'leg'],
  'leg-sp':['Leg, superficial posterior', ['medial head of gastrocnemius','lateral head of gastrocnemius','soleus','plantaris'], 'leg'],
  'leg-dp':['Leg, deep posterior', ['tibialis posterior','flexor digitorum longus','flexor hallucis longus','popliteus'], 'leg'],
  'thigh-ant':['Thigh, anterior', ['rectus femoris','vastus lateralis','vastus medialis','vastus intermedius','sartorius'], 'thigh'],
  'thigh-post':['Thigh, posterior', ['long head of biceps femoris','short head of biceps femoris','semitendinosus','semimembranosus'], 'thigh'],
  'thigh-med':['Thigh, medial', ['adductor longus','adductor brevis','adductor magnus','gracilis'], 'thigh'],
  'glut':['Gluteal', ['gluteus maximus','gluteus medius','gluteus minimus'], 'hip'],
  'fa-volar':['Forearm, volar', ['flexor digitorum superficialis','flexor digitorum profundus','flexor pollicis longus','flexor carpi radialis','flexor carpi ulnaris','palmaris longus','pronator teres'], 'forearm'],
  'fa-dorsal':['Forearm, dorsal', ['extensor digitorum','extensor carpi ulnaris','extensor pollicis longus','abductor pollicis longus','extensor indicis'], 'forearm'],
  'arm-ant':['Upper arm, anterior', ['biceps brachii','brachialis','coracobrachialis'], 'arm'],
  'arm-post':['Upper arm, posterior', ['triceps brachii'], 'arm'],
  'hand':['Hand (interossei)', ['set of dorsal interossei of hand','set of palmar interossei of hand'], 'hand'],
  'foot':['Foot (intrinsics)', ['flexor digitorum brevis','abductor hallucis','abductor digiti minimi of foot','quadratus plantae','flexor accessorius'], 'foot'],
  'deltoid':['Deltoid', ['deltoid'], 'shoulder'],
};
function regionOf(p) {
  let best = 'whole', bd = 1e9; const c = p.center.clone(); if (p.side === 'L') c.x = -c.x;
  for (const [k, r] of Object.entries(C.REGIONS)) { if (k === 'whole') continue; const d = r.t().distanceTo(c); if (d < bd) { bd = d; best = k; } }
  return best;
}
const uniq = a => [...new Set(a)].sort();
const opt = (o, sel) => Object.entries(o).map(([k, v]) => `<option value="${esc(k)}" ${k === sel ? 'selected' : ''}>${esc(Array.isArray(v) ? v[0] : v.n || v)}</option>`).join('');

export function initBuilder(open) {
  const bones = uniq(C.S.parts.filter(p => p.c === 'bone' && p.side !== 'L').map(p => p.base));
  const muscles = uniq(C.S.parts.filter(p => (p.c === 'muscle' || p.c === 'connective') && p.side !== 'L').map(p => p.base));
  const total = bones.length * 9 * Object.keys(PAT).length * 4 * 9 * 4 * 2 + Object.keys(JOINTS).length * 10 * 2 + Object.keys(LIGS).length * 3 * 2 + muscles.length * 3 * 9 * 2 + Object.keys(COMP).length * 10 * 2;
  $('#pB').innerHTML = `<p class="note" style="margin-top:0">Combine any structure, pattern and severity into your own scenario: about ${total.toLocaleString()} combinations. The injury then plays on the 3D body like the library scenarios.</p>
   <label for="bk">What to build</label><select id="bk"><option value="fr">Fracture</option><option value="dis">Dislocation</option><option value="lig">Ligament sprain</option><option value="tear">Muscle or tendon tear</option><option value="comp">Swelling or compartment syndrome</option></select>
   <label for="bside">Side</label><select id="bside"><option value="R">Right</option><option value="L">Left</option></select>
   <div id="bform"></div>
   <div class="bar2" style="margin-top:14px"><button class="btn" id="bgo" aria-pressed="true">Build and play</button></div>`;
  const form = () => {
    const k = $('#bk').value; let h = '';
    if (k === 'fr') h = `<label for="bb">Bone</label><select id="bb">${bones.map(b => `<option ${b === 'femur' ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>
      <label for="bf">Location: <span id="bfv">middle</span></label><input type="range" id="bf" min="5" max="95" value="50">
      <label for="bp">Pattern</label><select id="bp">${opt(PAT, 'oblique')}</select>
      <label for="bd">Displacement</label><select id="bd"><option value="none">None</option><option value="minimal">Minimal</option><option value="moderate" selected>Moderate</option><option value="severe">Severe, overriding</option></select>
      <label for="ba">Angulation: <span id="bav">15</span> degrees</label><input type="range" id="ba" min="0" max="45" value="15">
      <label for="bad">Distal fragment tilts</label><select id="bad">${opt(DIRN, 'lat')}</select>
      <label for="br">Rotation: <span id="brv">0</span> degrees</label><input type="range" id="br" min="-40" max="40" value="0">
      <label><input type="checkbox" id="bo"> Open fracture (wound and bleeding)</label>`;
    if (k === 'dis') h = `<label for="bj">Joint and direction</label><select id="bj">${opt(JOINTS)}</select><label for="bs">Severity: <span id="bsv">100</span> percent</label><input type="range" id="bs" min="20" max="100" value="100">`;
    if (k === 'lig') h = `<label for="bl">Ligament</label><select id="bl">${Object.entries(LIGS).filter(([, v]) => v && v.pts).map(([key, v]) => `<option value="${key}">${esc(v.n)}</option>`).join('')}</select><label for="bg">Grade</label><select id="bg"><option value="1">Grade I (stretch)</option><option value="2">Grade II (partial tear)</option><option value="3" selected>Grade III (complete tear)</option></select>`;
    if (k === 'tear') h = `<label for="bm">Muscle or tendon</label><select id="bm">${muscles.map(b => `<option ${b === 'rectus femoris' ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>
      <label for="bg2">Grade</label><select id="bg2"><option value="1">Grade 1 strain</option><option value="2">Grade 2 partial tear</option><option value="3" selected>Grade 3 complete rupture</option></select>
      <label for="bf2">Location along the muscle: <span id="bf2v">50</span> percent from top</label><input type="range" id="bf2" min="3" max="97" value="50">`;
    if (k === 'comp') h = `<label for="bc">Compartment</label><select id="bc">${opt(COMP, 'leg-ant')}</select><label for="bs2">Severity: <span id="bs2v">80</span> percent</label><input type="range" id="bs2" min="20" max="100" value="80">`;
    $('#bform').innerHTML = h;
    const lab = (id, f) => { const e = $('#' + id); if (e) e.oninput = () => { $('#' + id + 'v').textContent = f(e.value); }; };
    lab('bf', v => v < 20 ? 'proximal end' : v < 40 ? 'proximal third' : v < 60 ? 'middle' : v < 80 ? 'distal third' : 'distal end'); lab('ba', v => v); lab('br', v => v); lab('bs', v => v); lab('bf2', v => v); lab('bs2', v => v);
  };
  $('#bk').onchange = form; form();
  $('#bgo').onclick = () => { const s = build(); if (s) open(s); };
}

function build() {
  const k = $('#bk').value, side = $('#bside').value; const sd = side === 'L' ? 'left' : 'right';
  const base = {id:'custom', custom:true, a:'U', side};
  if (k === 'fr') {
    const b = $('#bb').value, f = $('#bf').value / 100, pat = $('#bp').value, d = DISP[$('#bd').value], ang = +$('#ba').value, dir = $('#bad').value, rot = +$('#br').value, open = $('#bo').checked;
    const p = C.find1(b, side) || C.find1(b, 'M'); if (!p) return null;
    const loc = f < 0.2 ? 'proximal' : f < 0.4 ? 'proximal third' : f < 0.6 ? 'midshaft' : f < 0.8 ? 'distal third' : 'distal';
    const fx = [{fr:b, f, p:pat, d:{prox:d[0], lat:d[1] * (dir === 'med' ? -1 : 1) || 0}, ang:ang ? [ang, dir] : null, er:rot, jag:pat === 'greenstick' || pat === 'buckle' ? 0.05 : 0.22}];
    if (pat === 'greenstick' || pat === 'buckle') fx[0].d = {};
    if (open) fx.push({mark:b, at:{sl:[Math.max(0, 1 - f - 0.04), Math.min(1, 1 - f + 0.04)], f:[0.5, 0.5, 1], snap:1}, k:'blood', r:[1.4, 2.2, 1]});
    const long = p.geo.boundingSphere.radius > 6;
    return {...base, t:`${open ? 'Open ' : ''}${PAT[pat].toLowerCase()} ${loc} ${b} fracture (custom)`.replace(/^./, c => c.toUpperCase()), r:regionOf(p), k:'fracture', a:open ? 'E' : 'U', layers:open ? 'skin' : 'bone', fx,
      tx:['reduce', ...(long ? ['nail', 'plate', 'exfix', 'cast'] : ['cast', 'kwire', 'screws'])], plateDir:dir === 'ant' ? 'post' : 'lat',
      sum:`A ${$('#bd').value === 'none' ? 'nondisplaced' : $('#bd').value + 'ly displaced'} ${PAT[pat].toLowerCase()} fracture of the ${sd} ${b}${ang ? `, angulated ${ang} degrees with the distal fragment tilting ${DIRN[dir]}` : ''}${rot ? `, rotated ${Math.abs(rot)} degrees` : ''}.`,
      exam:['Inspect skin for wounds and tenting', 'Neurovascular status distal to the injury, before and after any manipulation', 'Compartments of the limb', 'Joint above and joint below'],
      img:'X-ray in two planes including the joints above and below; CT for joint involvement.', mgmt:[open ? 'Open fracture: IV antibiotics within 1 hour, tetanus, dressing, splint, debridement' : 'Analgesia, splint, elevate', 'Reduce if displaced or angulated beyond accepted limits', 'Definitive treatment depends on bone, pattern and stability'],
      comp:['Malunion, nonunion, infection, compartment syndrome, neurovascular injury'], pearl:'Use the treatment buttons to see reduction and fixation options on this fracture.'};
  }
  if (k === 'dis') {
    const J = JOINTS[$('#bj').value], s = $('#bs').value / 100;
    const scale = e => { const c = JSON.parse(JSON.stringify(e)); if (c.d) for (const q in c.d) c.d[q] *= s; if (c.ang) c.ang[0] *= s; if (c.er) c.er *= s; if (c.tilt) c.tilt[0] *= s; if (c.tiltS) c.tiltS[0] *= s; return c; };
    const fx = J.fx.map(scale); if (J.nv) fx.push({nv:J.nv});
    return {...base, side:J.mid ? 'R' : side, t:`${J.n} dislocation (custom)`, r:J.r, k:'dislocation', layers:'bone', fx, tx:['reduce', 'splint'],
      sum:`A ${Math.round(s * 100)} percent ${J.n.toLowerCase()} dislocation on the ${sd} side.`, exam:['Neurovascular exam before and after reduction', 'Look for associated fractures'], img:'X-ray in two planes before and after reduction.', mgmt:['Analgesia or procedural sedation, prompt reduction, immobilize, repeat neurovascular exam and imaging'], comp:['Neurovascular injury, recurrent instability, avascular necrosis (hip)']};
  }
  if (k === 'lig') {
    const key = $('#bl').value, g = +$('#bg').value, L = LIGS[key];
    const reg = /^(AC|CC)$/.test(key) ? 'shoulder' : /UCLE|RCL/.test(key) ? 'elbow' : /SL/.test(key) ? 'wrist' : /UCLT/.test(key) ? 'hand' : /ATFL|CFL|PTFL|DELT|SYND/.test(key) ? 'ankle' : key === 'PF' ? 'foot' : 'knee';
    return {...base, t:`${L.n}, grade ${g} (custom)`, r:reg, k:'ligament', a:'R', layers:'deep', fx:[{lig:{[key]:g}}], hide:reg === 'knee' ? ['patella'] : null, tx:g === 3 ? ['splint', 'repair'] : ['splint'],
      sum:`Grade ${g} injury of the ${sd} ${L.n.toLowerCase()}: ${['', 'stretched with microscopic tears, stable', 'partially torn with some laxity', 'completely torn and unstable'][g]}.`, exam:['Stress test the ligament and compare with the other side', 'Check neighboring ligaments and joint effusion'], img:'MRI or ultrasound for grade II and III.', mgmt:[g < 3 ? 'Protection, early motion, rehab' : 'Bracing or surgical repair or reconstruction, depending on ligament and patient goals'], comp:['Chronic instability, early arthritis']};
  }
  if (k === 'tear') {
    const m = $('#bm').value, g = +$('#bg2').value, f = $('#bf2').value / 100; const p = C.find(m, side)[0] || C.find1(m, 'M'); if (!p) return null;
    const fx = g === 1 ? [{col:[m], c:'#e0533c', k:0.7}] : [{tear:m, f, gap:g === 3 ? 2.6 : 1, partial:g === 2 ? 0.5 : 1}];
    if (g > 1) fx.push({mark:m, at:{f:[0.5, 1 - f, 0.5]}, k:'blood', r:[1.2, 1.8, 1.2]});
    return {...base, t:`${m.replace(/^./, c => c.toUpperCase())}, grade ${g} ${g === 1 ? 'strain' : g === 2 ? 'partial tear' : 'rupture'} (custom)`, r:regionOf(p), k:p.c === 'connective' ? 'tendon' : 'muscle', a:g === 3 ? 'U' : 'R', layers:'muscle', fx, tx:g === 3 ? ['rest', 'repair'] : ['rest'],
      sum:`A grade ${g} injury of the ${sd} ${m}, ${Math.round(f * 100)} percent of the way down the muscle.`, exam:['Tenderness, palpable gap, strength against resistance, pain on stretch'], img:'Ultrasound or MRI.', mgmt:[g < 3 ? 'Relative rest, then progressive loading' : 'Surgical repair for tendon ruptures in active patients; otherwise rehab'], comp:['Re-injury, weakness, hematoma, compartment syndrome (rare)']};
  }
  if (k === 'comp') {
    const [n, list, reg] = COMP[$('#bc').value], s = $('#bs2').value / 100;
    return {...base, t:`${n.replace(/ compartment$/, '')} compartment syndrome (custom)`, r:reg, k:'compartment', a:'E', layers:'muscle', fx:[{swell:list, a:0.9 * s}], tx:['fasciotomy'],
      mon:[['Compartment pressure', 10, Math.round(10 + 40 * s), 'mmHg', 12], ['Delta P (DBP minus compartment)', 60, Math.round(60 - 40 * s), 'mmHg', 58]],
      sum:`Rising pressure in the ${sd} ${n.toLowerCase()} compartment at ${Math.round(s * 100)} percent severity.`, exam:['Pain on passive stretch of the compartment muscles', 'Tense compartment, sensory change in the nerve running through it'], img:'Compartment pressure; delta P under 30 mmHg supports fasciotomy.', mgmt:['Remove constricting dressings, limb at heart level, emergency fasciotomy'], comp:['Muscle necrosis, contracture, rhabdomyolysis, AKI']};
  }
}
