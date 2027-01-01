// Plain-language descriptions of what each scenario's 3D animation shows, the stage-by-stage story,
// and the suggested camera views. Generated from the scenario's fx data, so every scenario gets them.
import {LIGS, NVS} from './fx.js?v=1223';

const DIRW = {ant:'forward', post:'backward', lat:'outward (away from the midline)', med:'inward (toward the midline)', prox:'along the bone so the ends overlap (shortening)', dist:'away from the other end (distraction)', up:'upward', down:'downward', in:'inward'};
const PAT = {
  transverse:'straight across', oblique:'on a slant (an oblique break)', spiral:'in a spiral that winds around the bone, the signature of a twisting force',
  comminuted:'into three or more pieces (comminuted)', butterfly:'leaving a separate wedge-shaped "butterfly" fragment', segmental:'in two places, leaving a floating middle segment',
  split2:'with a split running into the bone end', greenstick:'only partway through, so it bends like a green twig while the other side stays intact (a children\'s pattern)',
  buckle:'by crumpling of the soft outer bone wall (a buckle or torus fracture, typical in children)', avulsion:'where a tendon or ligament pulls off a small flake of bone',
};
const MKW = {
  effusion:['yellow', 'fluid inside the joint (an effusion)'], blood:['dark red', 'bleeding into the tissues (a hematoma)'], pus:['yellow-green', 'pus from infection (an abscess)'],
  bursa:['blue', 'an inflamed, fluid-filled bursa'], edema:['pale blue', 'swelling or bone bruising (edema)'], gas:['white bubbles', 'gas in the tissues'],
  crystal:['white crystals', 'crystal deposits'], cyst:['green', 'a fluid-filled cyst'], tumor:['purple', 'thickened tissue or a nodule'],
  ischemia:['blue-purple', 'tissue with too little blood flow (ischemia or infarction)'], heat:['orange', 'an inflamed, hot, painful area'],
};
const TXD = {
  reduce:'Reduction: the bones are guided back into line, usually under sedation or anesthesia.',
  plate:'Plate and screws (ORIF): the fracture is opened, lined up, and held with a metal plate on the bone surface.',
  nail:'Intramedullary nail: a metal rod runs down the hollow center of the bone and holds it from the inside.',
  screws:'Screws hold or compress the fragments, or fix a joint in place.',
  kwire:'K-wires: thin pins through the skin hold small fragments and are removed after a few weeks.',
  exfix:'External fixator: pins in the bone attach to a frame outside the skin. Used for open fractures, badly swollen tissue, or damage control.',
  cast:'Cast: holds the bones still while they heal, usually for 4 to 8 weeks.',
  splint:'Splint: a half-cast that allows for swelling in the first days.',
  boot:'Walking boot: protects the injury and allows some weight-bearing.',
  sling:'Sling: rests the arm and supports the shoulder.',
  arthro:'Joint replacement (arthroplasty): the damaged joint surfaces are replaced with a metal and plastic implant.',
  rods:'Spinal fusion: rods and screws join the injured levels so they heal as one solid block.',
  kypho:'Kyphoplasty: cement is injected into the collapsed vertebra to restore some height and relieve pain.',
  fasciotomy:'Fasciotomy: long cuts through the skin and tight fascia release the pressure so blood can flow again. The wounds are closed days later.',
  repair:'Surgical repair: the torn structure is stitched or reattached to bone.',
  rest:'Rest, ice, compression and elevation, then a graded return to activity.',
  drain:'Drainage and washout: surgery removes pus or blood and cleans the area.',
  abx:'Antibiotics treat the infection, usually IV first, then by mouth.',
  inject:'Injection: a needle places a steroid, local anesthetic or other medicine right at the problem, often guided by ultrasound.',
  arthroscopy:'Arthroscopy (keyhole surgery): a camera and small instruments go into the joint through two or three small cuts.',
  brace:'Brace or orthosis: supports and protects the joint while still allowing some movement. Hinged braces control how far it bends.',
  traction:'Traction: a pin through the bone and a hanging weight gently pull the limb out to length, easing pain and muscle spasm until surgery.',
  harness:'Pavlik harness: soft straps hold a baby\'s hips bent and turned out so the ball settles into the socket while it grows.',
  tkr:'Knee replacement: the worn ends of the femur and tibia are capped with metal, with a plastic spacer between them.',
  factor:'Clotting factor: the missing factor (VIII or IX) is given by IV infusion to stop bleeding into the joint and prevent damage.',
};
export const TX_DESC = TXD;

const REN = {'calcaneal tendon':'Achilles (calcaneal) tendon'};
const nice = b => REN[b] || String(b).replace(/ bone$/, '').replace(/^body of /, '');
const andJoin = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : (a[0] || '');
const mv1 = w => w.length === 1 ? 'moves' : 'move';
const third = f => f < 0.3 ? 'near its upper end' : f < 0.42 ? 'in its upper third' : f < 0.6 ? 'in the middle' : f < 0.86 ? 'in its lower third' : 'near its lower end';
const list = a => { const u = [...new Set(a.map(nice))]; const v = u.slice(0, 4); const more = u.length - v.length; return more > 0 ? v.join(', ') + ` and ${more} more` : (v.length > 1 ? v.slice(0, -1).join(', ') + ' and ' + v[v.length - 1] : v[0] || ''); };
function moves(d) {
  if (!d) return '';
  const parts = Object.entries(d).filter(([, v]) => Math.abs(v) >= 0.2).map(([k, v]) => `${Math.abs(v).toFixed(1)} cm ${DIRW[k] || k}`);
  return parts;
}
function tilt(e) {
  const out = [];
  if (e.ang) out.push(`tilts about ${e.ang[0]} degrees ${({ant:'forward', post:'backward', lat:'outward', med:'inward', up:'up', down:'down'})[e.ang[1]] || e.ang[1]}`);
  if (e.er) out.push(`rotates about ${Math.abs(e.er)} degrees ${e.er > 0 ? 'outward (external rotation)' : 'inward (internal rotation)'}`);
  if (e.rot) out.push(`twists about ${Math.abs(e.rot)} degrees`);
  return out;
}
function motion(e) {
  const m = moves(e.d) || [], t = tilt(e);
  const a = []; if (m.length) a.push('shifts ' + andJoin(m)); a.push(...t);
  return andJoin(a);
}
// One plain-language sentence for each effect in the scenario.
export function describe(s) {
  const out = [];
  for (const e of s.fx || []) {
    if (e.fr) {
      const rib = / rib$/.test(e.fr), flat = /sternum|scapula|hip bone|sacrum|mandible|vertebra|clavicle|nasal|zygomatic|maxilla/.test(e.fr);   // these have no upper and lower end
      const where = rib ? 'at the side of the chest' : e.f != null && !flat ? third(e.f) : /clavicle/.test(e.fr) && e.f != null ? (e.f < 0.36 ? 'near the breastbone end' : e.f < 0.67 ? 'in its middle third' : 'near its outer end') : '';
      let t = `The ${nice(e.fr)} breaks${where ? ' ' + where + ',' : ''} ${PAT[e.p] || 'across the bone'}.`;
      const mo = motion(e);
      const frag = rib ? 'front piece' : flat ? 'loose piece' : e.mv === 'prox' ? 'upper fragment' : 'lower fragment';
      if (mo) t += ` The ${frag} ${mo}.`;
      else if (e.p !== 'greenstick' && e.p !== 'buckle') t += ' The pieces stay roughly in line (undisplaced).';
      if (e.frag2) t += ' A second fragment breaks free.';
      if (e.with && e.with.length) t += ` The ${list(e.with)} ${mv1(e.with)} with it.`;
      out.push(t);
    } else if (e.dis) {
      const mo = motion(e);
      const verb = s.k === 'dislocation' ? 'is forced out of its joint' : 'is pulled out of its normal position';
      let t = `The ${nice(e.dis)} ${verb}${mo ? ': it ' + mo : ''}.`;
      if (e.with && e.with.length) t += ` The ${list(e.with)} ${mv1(e.with)} with it.`;
      out.push(t);
    } else if (e.lig) {
      for (const [k, g] of Object.entries(e.lig)) {
        const n = (LIGS[k] && LIGS[k].n) || k;
        out.push(`${n}: ${g >= 3 ? 'torn completely (grade 3). Watch the two ends spring apart' : g === 2 ? 'partly torn (grade 2), shown thinning and turning red' : 'stretched (grade 1 sprain), shown turning red'}.`);
      }
    } else if (e.nv) {
      for (const k of [].concat(e.nv)) { const n = ((NVS[k] && NVS[k].n) || k).replace(/ \(drawn path\)/, ''); const chk = k === 'cord' ? 'Check sensation, strength and reflexes below the level of injury.' : /artery/i.test(n) ? 'Check the pulses, color and capillary refill beyond the injury.' : 'Check sensation and strength in the area this nerve supplies.'; out.push(`The ${n.toLowerCase()} glows to show it is at risk. ${chk}`); }
    } else if (e.tear) {
      out.push(`The ${nice(e.tear)} ${e.partial ? 'partly tears' : 'tears through'}${e.gap ? `, and the ends pull about ${e.gap} cm apart as the muscle recoils` : ''}.`);
    } else if (e.swell) {
      const nm = [].concat(e.swell); const all = nm[0] === '*';
      out.push(e.a < 0 ? `${all ? 'Muscles throughout the body' : 'The ' + list(nm)} shrink and lose bulk (atrophy).`
        : `${all ? 'Muscles throughout the body' : 'The ' + list(nm)} swell${e.col ? ' and darken' : ''}, as fluid and pressure build up.`);
    } else if (e.col) {
      const nm = [].concat(e.col); const all = nm[0] === '*';
      out.push(`${all ? 'All the ' + (nm[1] || 'muscle') + 's' : 'The ' + list(nm)} ${all || nm.length > 1 ? 'are' : 'is'} highlighted in color to show the tissue that is inflamed, irritated or affected.`);
    } else if (e.wedge) {
      out.push(e.burst ? `The ${nice(e.wedge)} bursts: the body collapses and fragments are pushed backward toward the spinal canal.`
        : `The front of the ${nice(e.wedge)} collapses into a wedge shape (about ${Math.round((e.k || 0.4) * 100)} percent height loss), while the back of the bone stays intact.`);
    } else if (e.mark) {
      const [c, w] = MKW[e.k] || MKW.effusion;
      out.push(`The ${c} shape near the ${nice(e.mark)} shows ${w}.`);
    }
  }
  return out;
}
// Text for each point on the timeline.
export function story(s, t, tx) {
  const d = describe(s);
  if (tx && tx.size) return {h:'Treatment', p:[...tx].map(k => TXD[k] || k).join(' ')};
  if (t < 0.02) return {h:'Before the injury', p:`This is the normal ${regionWord(s)}. ${d.length ? 'Watch the ' + focusWord(s) + '.' : ''} Press Play or drag the slider to see what happens.`};
  if (t < 0.45) return {h:'How it happens', p:s.mech || d[0] || ''};
  if (t < 0.98) return {h:'What is happening', p:d.slice(0, 2).join(' ') || s.sum};
  const pres = [].concat(s.pres || [])[0];
  return {h:'The result', p:d.join(' ') + (pres ? ` What the patient notices: ${pres.charAt(0).toLowerCase() + pres.slice(1)}.` : '')};
}
function regionWord(s) { return ({whole:'body', tlspine:'thoracic and lumbar spine', cspine:'neck', head:'skull and face'})[s.r] || (s.r || 'anatomy'); }
function focusWord(s) {
  const n = [];
  for (const e of s.fx || []) { const b = e.fr || e.dis || e.tear || e.wedge || e.mark; if (b) n.push(b); if (e.lig) for (const k of Object.keys(e.lig)) n.push(((LIGS[k] && LIGS[k].n) || k).toLowerCase()); if (e.swell && e.swell[0] !== '*') n.push(...[].concat(e.swell)); if (e.col && e.col[0] !== '*') n.push(...[].concat(e.col)); }
  return n.length ? list(n) : 'highlighted area';
}

// a case is written for the right side; on the left limb its side views are mirrored
export function sideDir(s, side) { return side === 'L' && s.side !== 'L' && !/spine|head|whole/.test(s.r) ? ({left:'right', right:'left'}[s.dir] || s.dir) : s.dir; }

// Suggested camera views. Each: {n, cap, layers, xray, cut, dir, zoom}
export function viewsFor(s0, side) {
  const s = {...s0, dir:sideDir(s0, side)};
  const fxs = s.fx || [];
  const bony = fxs.some(e => e.fr || e.dis || e.wedge);
  const hasLig = fxs.some(e => e.lig || e.lt), hasNv = fxs.some(e => e.nv);
  const soft = fxs.some(e => e.tear || e.swell || e.col);
  const spine = /spine/.test(s.r) || fxs.some(e => e.wedge);
  const latDir = side === 'L' ? 'left' : 'right';
  const def = s.layers || (bony ? 'bone' : 'muscle');
  const v = [];
  v.push({n:'Injury close-up', layers:def, dir:s.dir || 'front', zoom:s.zoom, cap:`The main view, centered on the injured ${regionWord(s)}. ${describe(s)[0] || ''}`});
  if (bony) {
    v.push({n:'Front view (like an AP X-ray)', layers:'bone', dir:'front', cap:'Looking from the front shows sideways shift (outward or inward) and angulation. This is the first of the two X-ray views every fracture needs.'});
    v.push({n:'Side view (like a lateral X-ray)', layers:'bone', dir:latDir, cap:'From the side you see forward or backward shift and tilt that the front view hides. A fracture can look normal on one view, which is why two views are always taken.'});
    v.push({n:'X-ray mode', layers:def, xray:true, dir:s.dir || 'front', cap:'Bones glow like a radiograph and soft tissue fades. Follow the outer cortex of the bone: any step, gap or extra line is the fracture.'});
  }
  if (spine) v.push({n:'Cutaway through the spinal canal', layers:'bone', cut:['x', 0], dir:'left', cap:'A sagittal slice down the middle shows the vertebral bodies in front and the spinal canal behind them, so you can see if bone or disc is pushing toward the cord.'});
  v.push({n:'Bones only', layers:'boneOnly', dir:s.dir || 'front', cap:'Every muscle, tendon and ligament hidden so you see just the skeleton: alignment, fracture lines, joint position and any hardware.'});
  v.push({n:'Muscles only', layers:'muscleOnly', dir:s.dir || 'front', cap:'Bones hidden so the muscles stand alone. See which muscles cross the injury, how they are layered, and which ones swell, tear or pull fragments out of place.'});
  v.push({n:'Tendons, ligaments and cartilage', layers:'tendon', dir:s.dir || 'front', cap:'Muscles almost transparent and bones faint, so the white connective tissue stands out: tendons, ligaments, fascia, joint cartilage and discs.'});
  if (s.dir !== 'back') v.push({n:'From behind', layers:def, dir:'back', cap:'The back of the injury: hamstrings, calf, back muscles, the back of joints and structures you cannot see from the front.'});
  else v.push({n:'From the front', layers:def, dir:'front', cap:'The front of the injury, to compare with the main view from behind.'});
  if (!/spine|head|whole|chest/.test(s.r)) v.push({n:'Inside side view', layers:def, dir:side === 'L' ? 'right' : 'left', cap:'The inner (medial) side of the limb, where many ligaments, nerves and vessels run.'});
  if (bony || soft) v.push({n:'Muscles around the injury', layers:'deep', dir:s.dir || 'front', cap:'See-through muscles show which muscles pull on the fragments (the deforming forces) and which tissues are squeezed or stretched.'});
  if (soft) v.push({n:'Muscle layer', layers:'muscle', dir:s.dir === 'back' ? 'front' : 'back', cap:'The opposite side of the limb with full muscles, to see the whole length of the affected muscles and tendons.'});
  if (hasLig) v.push({n:'Ligaments only', layers:'bone', ligs:true, dir:s.dir || 'front', cap:'Muscles hidden so the ligaments that hold the joint together stand out. A torn ligament turns red and its ends pull apart.'});
  if (hasNv) v.push({n:'Nerves and vessels', layers:'deep', dir:s.dir === 'back' ? 'back' : 'front', cap:'The glowing paths show nerves and arteries that run close to the injury and can be stretched, compressed or cut. These are drawn approximately.'});
  v.push({n:'Under the skin', layers:'skin', dir:s.dir || 'front', zoom:1.1, cap:'With see-through skin you can picture what you would see on the patient: swelling, deformity, or a step in the outline.'});
  v.push({n:'Compare both sides', layers:def, dir:'front', zoom:2.1, cap:'Zoomed out to compare the injured side with the healthy side, the same way you would examine a patient.'});
  if (s.r !== 'whole' && !spine) v.push({n:'View from above', layers:def, dir:'top', cap:'Looking down from above shows rotation and how the joint surfaces line up.'});
  return v;
}
