// Rhythm engine: schedules beats for each rhythm, synthesises EKG leads, arterial, CVP, PA and pleth waveforms,
// and tells the 3D heart when the atria and ventricles contract. Waveforms are teaching approximations.

export const RHYTHMS = {
  nsr:{name:'Normal sinus rhythm', hr:75}, sbrady:{name:'Sinus bradycardia', hr:42}, stach:{name:'Sinus tachycardia', hr:128},
  af:{name:'Atrial fibrillation', hr:110}, flutter:{name:'Atrial flutter (2:1)', hr:150}, svt:{name:'SVT (AVNRT)', hr:180},
  junc:{name:'Junctional rhythm', hr:48},
  avb1:{name:'First-degree AV block', hr:70}, mob1:{name:'Second-degree AV block, Mobitz I (Wenckebach)', hr:80},
  mob2:{name:'Second-degree AV block, Mobitz II', hr:80}, chb:{name:'Third-degree (complete) heart block', hr:34},
  pvc:{name:'Sinus rhythm with PVCs', hr:80}, vt:{name:'Monomorphic ventricular tachycardia', hr:180},
  tdp:{name:'Torsades de pointes', hr:230}, vf:{name:'Ventricular fibrillation', hr:0}, asys:{name:'Asystole', hr:0},
  pea:{name:'PEA (organized rhythm, no pulse)', hr:70}, vpace:{name:'Ventricular paced rhythm', hr:70},
  vpacefail:{name:'Pacemaker failure to capture', hr:70},
  apace:{name:'Atrial paced rhythm (AAI)', hr:70}, ddd:{name:'Dual-chamber paced (DDD, AV sequential)', hr:70},
  biv:{name:'Biventricular paced (CRT)', hr:70}, undersense:{name:'Pacemaker failure to sense', hr:72},
  tcp:{name:'Transcutaneous pacing with capture', hr:70},
  pac:{name:'Sinus rhythm with PACs', hr:78}, mat:{name:'Multifocal atrial tachycardia (MAT)', hr:118},
  aivr:{name:'Accelerated idioventricular rhythm (AIVR)', hr:76}, pmvt:{name:'Polymorphic VT (normal QT, ischemic)', hr:220},
  sss:{name:'Sick sinus syndrome (tachy-brady)', hr:70}, avb21:{name:'Second-degree AV block, 2:1', hr:86},
};
// rhythms that a pacemaker drives, and which chambers it paces (for the 3D lead tips and the device to show)
export const PACED = {vpace:{v:1}, vpacefail:{v:1}, apace:{a:1}, ddd:{a:1, v:1}, biv:{v:1, lv:1}, undersense:{v:1}, tcp:{v:1, tcp:1}};
// More rhythms, added by ekgrhythms.js for the EKG section. Each entry can bring its own beat scheduler and borrow the
// waveform, atrial movement and pulse of a basic rhythm through `base`. They stay out of RHYTHMS so its lists do not change.
export const EXTRA = {};
export const LEADS = ['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];
// ---- vector EKG. The heart's electrical activity at each instant is one 3D vector (body axes: x = patient's left,
// y = up, z = anterior). Limb leads come from Einthoven's triangle (III = II - I, aVR = -(I + II)/2 ...), so the frontal
// axis is always consistent; chest leads look from their electrode position in the horizontal plane and read larger
// because they sit close to the heart. Loops follow the normal activation sequence: septum (left to right), apex, LV free wall, base.
const D2R = Math.PI / 180, nrm = (a, k = 1) => { const n = Math.hypot(...a); return a.map(x => x / n * k); };
const PREC = {V1:[118, 0.1, 1.0], V2:[95, 0.08, 1.45], V3:[75, 0, 1.55], V4:[55, -0.1, 1.5], V5:[30, -0.12, 1.2], V6:[3, -0.12, 0.95]};
export const LEADDIR = {I:[1, 0, 0], II:nrm([0.5, -0.866, 0]), III:nrm([-0.5, -0.866, 0]), aVR:nrm([-0.866, 0.5, 0]), aVL:nrm([0.866, 0.5, 0]), aVF:[0, -1, 0]};
for (const [k, [a, e, gn]] of Object.entries(PREC)) { PREC[k] = {u:nrm([Math.cos(a * D2R), e, Math.sin(a * D2R)]), g:gn}; LEADDIR[k] = PREC[k].u; }
export function leadOf(D, lead) {
  const I = D[0], II = 0.5 * D[0] - 0.866 * D[1];
  switch (lead) { case 'I': return I; case 'II': return II; case 'III': return II - I; case 'aVR': return -(I + II) / 2; case 'aVL': return I - II / 2; case 'aVF': return II - I / 2; }
  const p = PREC[lead]; return p ? p.g * (p.u[0] * D[0] + p.u[1] * D[1] + p.u[2] * D[2]) : II;
}
// which wall each lead looks at (for the 3D lead display)
export const LEADWALL = {I:'high lateral', aVL:'high lateral', V5:'low lateral', V6:'low lateral', II:'inferior', III:'inferior', aVF:'inferior',
  V1:'septal', V2:'septal', V3:'anterior', V4:'anterior', aVR:'right upper side and the cavity (looks down the outflow tracts)'};
const P_RA = [0.03, -0.09, 0.07], P_LA = [0.08, -0.06, -0.05], P_RETRO = nrm([-0.15, 0.8, 0.2]);
const Q_SEPT = [-0.22, -0.04, 0.2], Q_APEX = [0.38, -0.7, 0.42], Q_LVF = [0.88, -0.62, -0.85], Q_BASE = [-0.2, 0.3, -0.36];
const Q_SEPT_LAF = [-0.12, -0.3, 0.2], Q_APEX_LAF = [0.5, 0.05, 0.42], Q_LVF_LAF = [0.95, 0.75, -0.8], Q_RBBB = [-0.55, 0.05, 0.62];
const Q_LB1 = [0.35, -0.12, -0.3], Q_LB2 = [0.95, -0.25, -0.95], Q_LB3 = [0.5, 0.1, -0.45];
const P_LOW = [-0.03, 0.06, 0.05], P_LEFT = [-0.06, -0.05, -0.04], P_HIGH = [0.09, -0.11, 0.02], P_VEIN = [-0.03, -0.12, 0.08];   // ectopic atrial foci: low (inverted in II), left atrial, high crista, the mouth of an upper left lung vein
const Q_DELTA = [-0.25, -0.35, 0.65], Q_DELTA_R = [0.62, -0.12, -0.62], Q_J = [0.5, -0.75, 0.25];
const T_NORM = [0.32, -0.3, 0.17], T_INV = [-0.42, 0.4, -0.22], T_WELL = [0.25, -0.15, -0.5], T_RVS = [0.35, 0.22, -0.3];
const T_PE = [0.3, 0.2, -0.45], T_LATINV = [-0.3, -0.25, 0.25];   // right heart strain: inverted in III and V1 to V4. Lateral: inverted in I, aVL, V5 and V6
const Q_RVH = [-0.95, -0.42, 0.8], Q_NA = [-0.42, 0.3, 0.04], Q_LATQ = [-0.72, -0.1, 0.02], Q_APEX_INF = [0.38, -0.15, 0.42];   // thick right ventricle; the late sodium-channel vector (R in aVR, S in I); lost side wall (Q in I, aVL, V5, V6)
const U_VEC = [0.043, -0.072, 0.128], U_ST = [-0.061, 0.066, -0.052];   // low potassium
const T_STRAIN = [-0.3, 0.15, 0.32], T_LBBB = [-0.35, 0.12, 0.42], T_RBBB = [0.12, 0, -0.18], DIG = [-0.45, 0.32, 0.22];
const T_INFINV = [0.3, 0.34, 0.18];   // a turned-over T in II, III and aVF only: an inferior wall that died days ago, with the side leads still upright
const OLD_ST = nrm([-0.12, 0.05, 1]), T_OLD = [0.28, -0.3, -0.1], AVR_ST = nrm([-0.7, 0.6, 0]), DEW_ST = nrm([0.25, -0.35, 0.9]), DEW_T = nrm([0.2, -0.2, 0.95]);
const F_AF = nrm([-0.3, -0.5, 0.8]), F_FL = nrm([0.1, 0.9, 0.45]);
const W_RVP = nrm([0.35, 0.75, -0.6]), W_BIV = nrm([-0.6, 0.35, 0.6]), W_VT = nrm([-0.55, 0.62, 0.7]), W_PVC = nrm([0.3, -0.85, -0.55]), W_ESC = nrm([0.6, -0.25, -0.7]), W_FASC = nrm([0.3, 0.8, 0.55]);
// ST vectors: injury current points toward the injured wall, so leads facing it show elevation and opposite leads depression
export const ST_SETS = {
  lad:{v:nrm([0.35, 0.42, 0.92]), m:0.35, name:'anterior (proximal LAD)'},
  ladday4:{v:nrm([0.35, 0.42, 0.92]), m:0.1, name:'anterior, four days old: only a few millimeters are left'},   // a front wall that died days ago still lifts the line a little, nothing like the first day
  scadwall:{v:nrm([0.35, 0.42, 0.92]), m:0.05, name:'the front wall, about 1.5 mm: blood in the wall of the artery, not a plaque'},   // a tear narrows the channel without closing it, so the line barely lifts
  sgarbown:{v:[0.415, 0.051, -0.043], m:1, name:'on top of a left bundle branch block: 2 mm up in I, aVL and V6, and far more than a quarter of the S wave in V4'},   // the farmer's own injury vector, the one the 12-lead uses, so the monitor and the pictures agree
  rca:{v:nrm([-0.28, -0.95, 0.15]), m:0.3, name:'inferior (RCA)'},
  rcaday4:{v:nrm([-0.28, -0.95, 0.15]), m:0.13, name:'inferior, four days old: about a millimeter is left, with a deep Q and a turned-over T'},   // an artery opened late: the line has almost settled, the scar stays
  lcx:{v:nrm([0.85, 0.05, -0.55]), m:0.26, name:'lateral and posterior (circumflex)'},
  lbmi:{v:nrm([0.97, 0.12, 0.1]), m:0.46, name:'anterior and lateral, on top of a left bundle branch block'},   // strong enough to lift the ST segment in leads where the block pulls it down (I, aVL, V5, V6)
  isch:{v:nrm([-0.55, 0.65, 0.15]), m:0.15, name:'diffuse subendocardial ischemia'},
  sub:{v:nrm([-0.55, 0.65, 0.15]), m:0.085, name:'diffuse subendocardial ischemia'},
  exang:{v:nrm([-0.55, 0.65, 0.15]), m:0.3, name:'ischemia brought on by exercise: flat depression, about 2 mm in V4 to V6'},   // twice the depression of the same pattern at rest, the usual finding at stage 2 of a treadmill   // slight: shock, a fast rate
  front:{v:nrm([0.35, 0.15, 0.92]), m:0.12, name:'the front wall, 1 to 2 mm: spasm of the artery, a clot, or a normal variant'},
  peri:{v:nrm([0.55, -0.7, 0.45]), m:0.13, name:'diffuse (pericarditis)'},
  myoc:{v:nrm([0.55, -0.7, 0.45]), m:0.12, name:'diffuse (myocarditis)'},
  tako:{v:nrm([0.5, -0.29, 0.8]), m:0.19, name:'across the front, without the mirror image in II, III and aVF (stress cardiomyopathy)'},
};

const g = (x, c, w) => Math.exp(-((x - c) * (x - c)) / (2 * w * w));
const rnd = (a, b) => a + Math.random() * (b - a);

const VEC = {rvp:W_RVP, vt:W_VT, pvc:W_PVC, esc:W_ESC, fasc:W_FASC, wpw:nrm([0.1, -0.7, 0.7])};   // directions a wide beat can take, for beats that name one (b.u)
// muscle tremor and a loose electrode: fast irregular noise that comes in bursts and differs from lead to lead (the QRS still marches through)
const artifact = (t, k) => { const e = 0.35 + 0.65 * Math.max(0, Math.sin(t * 0.8 + k)); return e * (0.2 * Math.sin(t * 37 + k) + 0.16 * Math.sin(t * 51 + Math.sin(t * 7) * 2 + k * 2) + 0.12 * Math.sin(t * 83 + k) + 0.1 * Math.sin(t * 137)); };
const RANGE = new Map(), UNEVEN = new Set('pac af flutv spause saexit pacnc mat mob1 mob2 avb21 hgavb chb ivr aivr avrt preaf vt vtcap bidir sine vpacefail oversense tcp pvc bigem trigem multipvc nsvt pjc undersense biv deficit uncover oneone'.split(' '));
export class Engine {
  get kind() { return EXTRA[this.rhythm]?.base || this.rhythm; }        // the basic rhythm whose waves and movement apply
  constructor() {
    this.t = 0; this.beats = []; this.nextBeat = 0.3; this.nextP = 0.2; this.cycle = 0; this.st = {}; this.mods = {};
    this.vit = {sbp:120, dbp:75, spo2:98, cvp:6, pas:24, pad:10, paop:10, rr:16}; this.set({rhythm:'nsr', hr:75});
    this.dev = {}; this.cal(); this.lastTime = 0; this.gen = 0;
  }
  set(o) {
    const r = o.rhythm || this.rhythm; this.gen = (this.gen || 0) + 1;   // tells the live 12-lead to redraw its history
    const changed = r !== this.rhythm;
    if (changed) { this.beats = this.beats.filter(b => (b.q ?? b.p) < this.t); this.cycle = 0; this.fib = []; this.flOff = 0; this.nextBeat = this.t + 0.15; this.nextP = this.t + 0.1; }
    this.rhythm = r; this.hr = o.hr ?? (EXTRA[r] || RHYTHMS[r]).hr; if (o.st) this.st = o.st; if (o.mods) this.mods = o.mods;
    this.cal();
    if (o.prefill) { this.beats = []; this.fib = []; this.nextBeat = this.t - 10; this.nextP = this.t - 10.1; this.cycle = 0; while (this.t + 1.5 > Math.min(this.nextBeat, this.nextP)) this.schedule(); }
  }
  // flutter waves a minute: a whole number of them to every QRS, near 300 (138 a minute with 2:1 conduction means 276)
  flRate() { const X = EXTRA[this.rhythm]; if (X?.fr || X?.sched) return X.fr || 300; const h = Math.max(this.hr || 150, 30); return h * Math.max(2, Math.round(300 / h)); }
  // the atria fibrillate for a while inside another rhythm: a list of {a, z}, from and to (the stories of the EKG section)
  fibAt(t) { for (const w of this.fib || []) if (t >= w.a && t < w.z) return true; return false; }
  setVitals(v) { Object.assign(this.vit, v); this.cal(); }
  // external pacer: {on, rate, mA, thr}. Capture needs the output at or above the threshold, and a heart that can respond
  extCap() { const E = this.ext; return !!(E && E.on && E.mA >= E.thr && !['vf', 'tdp', 'pmvt'].includes(this.kind)); }
  // calibrate the arterial model so a regular rhythm reproduces the target systolic and diastolic pressures
  cal() {
    const v = this.vit, [mx, mn] = this.pulseRange(); this.A = (v.sbp - v.dbp) / (mx - mn); this.base = v.dbp - this.A * mn;
    this.paA = (v.pas - v.pad) / (mx - mn); this.paBase = v.pad - this.paA * mn;
  }
  // top and bottom of the summed pulse shapes. A steady rhythm of full beats is worked out directly. Weak, slow or dropped beats are
  // measured on the rhythm's own beat list (its stronger beats, its usual low point), so the line reaches the case's own pressures in VT or heart block too
  pulseRange() {
    const r = this.rhythm, tard = !!this.mods.tardus, hr = Math.round(this.hr || 75), own = r === 'junc' && !!this.mods.pdis, m = this.mods, key = r + '|' + hr + '|' + tard + own + [m.esc, m.own, m.pause, m.set].join(); if (RANGE.has(key)) return RANGE.get(key);
    const rr = 60 / Math.max(40, Math.min(hr, 260)), sh = tard ? artShapeT : x => artShape(x, rr); let mx = -1e9, mn = 1e9;
    if (UNEVEN.has(r) || own) {
      const e = Object.assign(Object.create(this), {beats:[], fib:[], t:0, nextBeat:0.3, nextP:0.2, cycle:0, flOff:0, ext:null}); while (Math.min(e.nextBeat, e.nextP) < 14) e.schedule();
      const L = e.beats.filter(b => b.q != null && b.stroke > 0).sort((a, b) => a.q - b.q), S = t => L.reduce((s, b) => s + b.stroke * sh(t - b.q), 0), hi = [], lo = [], up = (a, b) => a - b;
      L.forEach((b, i) => { if (b.q > 3.5 && L[i + 1]) { hi.push(Math.max(...[0.08, 0.1, 0.12, 0.14, 0.17].map(x => S(b.q + x)))); lo.push(S(L[i + 1].q)); } });
      if (hi.length > 1) { mx = hi.sort(up)[Math.floor(0.8 * (hi.length - 1))]; mn = lo.sort(up)[Math.floor(lo.length / 2)]; }
    }
    if (!(mx - mn > 0.03)) { mx = -1e9; mn = 1e9; for (let t = 0; t < rr; t += 0.004) { let s = 0; for (let k = 0; k < 40; k++) s += sh(t + k * rr); mx = Math.max(mx, s); mn = Math.min(mn, s); } }
    if (RANGE.size > 400) RANGE.clear(); RANGE.set(key, [mx, mn]); return [mx, mn];
  }
  // ---- beat scheduling
  step(dt) {
    this.t += dt;
    while (this.t + 1.5 > Math.min(this.nextBeat, this.nextP)) this.schedule();
    // external (pads) pacer that is not capturing: its spikes run on their own timeline over the patient's rhythm
    const E = this.ext;
    if (E && E.on && !this.extCap()) { if (this.nextSpk == null || this.nextSpk < this.t - 1) this.nextSpk = this.t + 0.1;
      while (this.nextSpk < this.t + 1.5) { this.beats.push({p:null, q:null, tspk:this.nextSpk, stroke:0, amp:1, alt:1, pr:0, spike:null}); this.nextSpk += 60 / E.rate; } }
    const old = this.t - 12; if (this.beats.length > 60) this.beats = this.beats.filter(b => (b.q ?? b.p ?? b.tspk ?? b.spike ?? b.aspike) > old);
  }
  schedule() {
    const r = this.rhythm, rr = 60 / Math.max(this.hr, 1), jit = () => rr * rnd(-0.02, 0.02);
    const push = b => { this.beats.push(Object.assign({p:null, q:null, wide:false, stroke:1, pace:0, amp:1, alt:1, pr:0.16, tinv:false, spike:null}, b)); };
    if (this.extCap()) {           // pads pacing with electrical capture: every spike is followed by a wide paced beat
      const prr = 60 / this.ext.rate, atria = !['af', 'flutter', 'vf', 'asys', 'svt', 'vt', 'tdp', 'pmvt', 'mat'].includes(r);
      if (atria && this.nextP <= this.nextBeat) { push({p:this.nextP, q:null}); this.nextP += 60 / (r === 'chb' ? 82 : Math.max(40, Math.min(this.hr, 90))) + rnd(-.02, .02); }
      else { push({q:this.nextBeat, wide:true, pace:1, tcp:true, stroke:this.ext.mech === false ? 0 : 0.85}); this.nextBeat += prr; if (!atria) this.nextP = this.nextBeat + 5; }
      return;
    }
    const resp = Math.sin(2 * Math.PI * this.nextBeat * this.vit.rr / 60);
    if (EXTRA[r]?.sched) { EXTRA[r].sched(this, push, rr, resp); return; }
    if (r === 'vf' || r === 'asys') { this.nextBeat += 0.5; this.nextP = this.nextBeat; return; }
    if (r === 'chb') {           // atria and ventricles independent
      if (this.nextP <= this.nextBeat) { push({p:this.nextP, q:null}); this.nextP += 60 / (this.mods.prate || 82) + rnd(-.02, .02); }
      else { push({q:this.nextBeat, wide:true, stroke:0.75}); this.nextBeat += rr + rnd(-.03, .03); }
      return;
    }
    if (r === 'aivr') {          // a ventricular focus at 50 to 110 outpaces the sinus node; sinus P waves march through (isorhythmic AV dissociation)
      if (this.nextP <= this.nextBeat) { push({p:this.nextP, q:null}); this.nextP += 60 / Math.max(40, this.hr - 10) + rnd(-.02, .02); }
      else { push({q:this.nextBeat, wide:true, stroke:0.8}); this.nextBeat += rr + rnd(-.01, .01); }
      return;
    }
    if (r === 'sss') {           // tachy-brady: a burst of AF at ~140, a long sinus pause when it stops, then slow sinus beats; repeats every 16 s
      const T = 16, ph = ((this.nextBeat % T) + T) % T;
      if (ph < 6) { const ar = 60 / 140, n = ar * rnd(0.6, 1.4); push({q:this.nextBeat, stroke:Math.min(1, 0.5 + 0.5 * n / ar), afib:1});
        this.nextBeat += n; if ((((this.nextBeat % T) + T) % T) >= 6) this.nextBeat = Math.floor(this.nextBeat / T) * T + 6 + (this.mods.pause || 3.4); }   // mods.pause: how long the sinus node sleeps
      else { const q = this.nextBeat; push({p:q - 0.18, q, pr:0.18}); this.nextBeat += 60 / 44 + rnd(-.03, .03); }
      this.nextP = this.nextBeat; return;
    }
    if (r === 'undersense') {      // the patient's own sinus beats at hr; the pacemaker ignores them and fires at its own fixed 60. A spike only captures when the muscle has recovered
      if (this.nextP <= this.nextBeat) { const L = this.beats.filter(b => b.q !== null).reduce((a, b) => b.q > a.q ? b : a, {q:-1e9}), q = this.nextP + 0.16;
        if (q - L.q > (L.pace ? 0.6 : 0.3)) push({p:this.nextP, q, pr:0.16}); else push({p:this.nextP, q:null}); this.nextP += rr + rnd(-.02, .02); }
      else { const lastQ = Math.max(-1e9, ...this.beats.filter(b => b.q !== null).map(b => b.q)), q = this.nextBeat;
        if (q - lastQ > 0.4) push({q, wide:true, pace:1, stroke:0.9}); else push({spike:q - 0.01}); this.nextBeat += 60 / (this.mods.set || 60); }
      return;
    }
    if (r === 'vpacefail' && this.mods.esc) {   // no spike captures: complete block with a slow ventricular escape (mods.esc a minute). The pacemaker sees each escape beat, waits its set time and fires again, in vain
      if (this.nextP <= this.nextBeat) { push({p:this.nextP, q:null}); this.nextP += 60 / (this.mods.prate || 82) + rnd(-.02, .02); return; }
      const q = this.nextBeat, gap = 60 / this.mods.esc + rnd(-.04, .04); push({q, wide:true, stroke:0.9, esc:'Escape'});
      for (let k = 1; k * rr < gap - 0.12; k++) push({spike:q + k * rr}); this.nextBeat += gap; return;
    }
    if (r === 'vpacefail' && this.mods.own) {   // the wire neither senses nor captures: the patient's own sinus beats (hr) and the spikes (mods.own a minute) run past each other
      if (this.nextP <= this.nextBeat) { push({p:this.nextP, q:this.nextP + 0.16, pr:0.16}); this.nextP += rr + rnd(-.02, .02); } else { push({spike:this.nextBeat}); this.nextBeat += 60 / this.mods.own; }
      return;
    }
    if (r === 'mob1') {            // Wenckebach: the sinus node keeps perfect time and the PR grows, by less each time. So the R to R gaps shorten, and the pause is shorter than two P to P gaps. hr = atrial rate
      const PR = this.mods.prs || [0.2, 0.3, 0.36], k = this.cycle++ % (PR.length + 1), p = this.nextBeat, pr = PR[k];
      push({p, q:pr ? p + pr : null, pr:pr || 0.36, stroke:pr ? 1 : 0}); this.nextBeat += rr; this.nextP = this.nextBeat; return;
    }
    if (r === 'vpace' && this.mods.prate) {   // one wire in the ventricle: the atria go on beating at their own rate (mods.prate) and their P waves march through the paced beats
      if (this.nextP <= this.nextBeat) { push({p:this.nextP, q:null}); this.nextP += 60 / this.mods.prate + rnd(-.02, .02); } else { push({q:this.nextBeat, wide:true, pace:1}); this.nextBeat += rr; }
      return;
    }
    if (r === 'tcp') {             // complete heart block underneath; the external pacer captures the ventricle
      if (this.nextP <= this.nextBeat) { push({p:this.nextP, q:null}); this.nextP += 60 / 82 + rnd(-.02, .02); }
      else { push({q:this.nextBeat, wide:true, pace:1, tcp:true, stroke:0.85}); this.nextBeat += rr; }
      return;
    }
    if (r === 'vt' || r === 'tdp' || r === 'pmvt') {
      if (r === 'vt' && this.nextP < this.nextBeat) { push({p:this.nextP, q:null}); this.nextP += 60 / (this.mods.pdis || 85); return; }
      const poly = r !== 'vt';
      push({q:this.nextBeat, wide:true, u:r === 'vt' ? (this.mods.rvot ? 'pvc' : this.mods.rvlow ? 'rvp' : this.mods.fasc ? 'fasc' : 'vt') : undefined, stroke:poly ? 0.05 : (this.mods.pulseless ? 0 : this.mods.rvot || this.mods.fasc ? 0.72 : 0.35), tdp:poly, ax:r === 'pmvt' ? rnd(0, 6.283) : null, am:rnd(0.6, 1.3)}); this.nextBeat += rr + (poly ? rnd(-.04, .04) : 0); if (!(this.mods.pdis && r === 'vt')) this.nextP = this.nextBeat + 1; return;   // mods.pdis: P waves march on at this rate, untouched by the VT
    }
    if (r === 'junc' && this.mods.pdis) {   // junctional ectopic tachycardia with the atria at their own rate (mods.pdis): P waves march through; one that lands late enough after a beat gets down and brings the next beat a little early
      if (this.nextP <= this.nextBeat) { const p = this.nextP, l = Math.max(-1e9, ...this.beats.filter(b => b.q !== null).map(b => b.q)), q = p + 0.11, cap = p - l > 0.15 && p - l < 0.175 && q < this.nextBeat - 0.015; push({p, q:cap ? q : null, pr:0.11}); if (cap) this.nextBeat = q + rr; this.nextP += 60 / this.mods.pdis + rnd(-.008, .008); }
      else { push({q:this.nextBeat}); this.nextBeat += rr + rnd(-.003, .003); }
      return;
    }
    let pr = 0.16, q = this.nextBeat, hasP = true, drop = false, wide = false, stroke = 1, pace = 0;
    let next = rr + jit();
    if (r === 'af') { hasP = false; next = rr * rnd(0.55, 1.5); stroke = Math.min(1, 0.55 + 0.45 * next / rr); }
    if (r === 'flutter') { hasP = false; next = rr; if (!this.cycle++) this.flOff = q - 0.1; }   // the same place in the sawtooth for every QRS
    if (r === 'svt' || r === 'junc') hasP = false;
    if (r === 'avb1') pr = 0.34;
    if (this.mods.pr) pr = this.mods.pr;   // a PR interval of its own for a case
    if (r === 'mob2') { const k = this.cycle % 3; drop = k === 2; this.cycle++; }
    if (r === 'pac') { const k = this.cycle % 5; this.cycle++; if (k === 3) { const eq = q - rr * 0.32;   // early beat from an ectopic atrial focus; the sinus node resets, so the pause is not compensatory
        push({p:eq - 0.14, q:eq, pr:0.14, pv:1, stroke:0.6}); this.nextBeat = eq + rr + jit(); this.nextP = this.nextBeat; return; } if (k === 4) stroke = 1.1; }   // little time to fill, then a stronger beat
    if (r === 'mat') { const f = Math.floor(Math.random() * 3); pr = [0.13, 0.17, 0.2][f]; next = rr * rnd(0.72, 1.32); push({p:q - pr, q, pr, pv:f + 1}); this.nextBeat += next; this.nextP = this.nextBeat; return; }
    if (r === 'avb21') { this.cycle++; if (this.cycle % 2) { push({p:q - 0.18 - rr, q:null}); } push({p:q - 0.18, q, pr:0.18}); this.nextBeat += rr * 2; this.nextP = this.nextBeat; return; }
    if (r === 'pvc') { const k = this.cycle % 5; this.cycle++; if (k === 3) { push({q:q - rr * 0.35, wide:true, stroke:0.45}); push({p:q - 0.16 + 0.02, q:null}); this.nextBeat += rr; this.nextP = this.nextBeat; return; } }
    if (r === 'vpace') { hasP = false; wide = true; pace = 1; }
    let aspike = false, biv = false;
    if (r === 'apace') { aspike = true; pr = this.mods.apr || 0.2; }   // mods.apr: a shorter wait, as in a baby
    if (r === 'ddd') { aspike = !this.mods.asense; pr = 0.17; wide = true; pace = 1; }   // mods.asense: the atria beat on their own and the device follows them, so no spike stands before the P wave
    if (r === 'biv') { pr = 0.12; wide = true; pace = 1; biv = true; }
    if (r === 'vpacefail') { hasP = true; pace = 1; const k = this.cycle % 3; this.cycle++; drop = k !== 0; wide = true; }
    if (r === 'pea') stroke = 0;
    if (this.mods.pulsus) stroke *= 1 - 0.28 * Math.max(0, resp);       // inspiration drops stroke volume in tamponade
    if (this.mods.shockSV) stroke *= this.mods.shockSV;
    push({p:hasP ? q - pr : null, q:drop ? null : q, pr, wide, biv, aspike:aspike ? q - pr - 0.015 : null, stroke:drop ? 0 : stroke * (biv ? 1.05 : 1), pace, alt:this.mods.alternans ? (this.cycle++ % 2 ? 0.55 : 1) : 1, spike:pace && drop ? q : null});
    this.nextBeat += next; this.nextP = this.nextBeat;
  }
  // ---- mechanical state for the 3D heart. Uses the same beat list as the EKG and the heart vector, so every
  // contraction follows its own electrical event: atria about 70 ms after the P wave, ventricles about 30 ms after QRS onset.
  // ventricular squeeze (0..1) and semilunar opening at time t. seg: one wall (see delays), which follows each beat with that beat's own delay.
  // The squeeze starts and ends softly, as in a real heart: a sudden start looked like a jerk, a quarter of the whole movement in one picture
  vAt(t, seg) {
    let V = 0, open = 0;
    for (const b of this.beats) {
      if (b.q === null || !(b.stroke > 0)) continue;
      const rr = 60 / Math.max(this.hr, 30), sd = Math.min(0.36, 0.3 * Math.sqrt(rr) + 0.05), x = t - (b.q + 0.015) - (seg == null ? 0 : this.lag(b)[seg]);
      if (x > 0 && x < sd + 0.2) {
        const e = smooth(x, 0, 0.17) * (1 - smooth(x, sd - 0.02, sd + 0.2));
        V = Math.max(V, e * Math.min(1, 0.35 + 0.65 * b.stroke)); if (x > 0.05 && x < sd) open = Math.max(open, Math.min(1, (x - 0.05) / 0.04, (sd - x) / 0.04) * b.stroke);
      }
    }
    return {V, open};
  }
  // which beat is driving the ventricles now, and how late each wall is activated by it (seconds):
  // [septum and anterior (LAD), lateral (circumflex), inferior (RCA), RV free wall]
  delays(t) {
    let b = null; for (const x of this.beats) if (x.q !== null && x.q <= t + 0.02 && (!b || x.q > b.q)) b = x;
    return !b || t - b.q > 0.9 ? [0, 0, 0, 0] : this.lag(b);
  }
  lag(b) {
    const m = this.mods, z = [0, 0, 0, 0];
    if (b.biv) return [0, 0.01, 0.01, 0];                                  // CRT: both ventricles together
    if (b.pace || m.lbbb) return [0.03, 0.11, 0.06, 0];                    // RV pacing and LBBB: septum early ("septal flash"), lateral wall late
    if (m.rbbb) return [0, 0.01, 0.03, 0.07];                              // RBBB: the right ventricle squeezes late
    if (b.wide || m.wideQRS) return b.tdp ? [0.05, 0, 0.09, 0.03] : [0.06, 0.1, 0, 0.04];   // ventricular beats spread cell to cell from their focus
    if (m.delta) return [0.03, 0, 0.02, 0.02];                            // WPW: a small part of the ventricle starts early
    return z;
  }
  mech(t) {
    let A = 0;
    const r = this.kind, X = EXTRA[this.rhythm], retro = (r === 'junc' && !this.mods.pdis) || r === 'svt';
    for (const b of this.beats) {
      if (b.p !== null) { const x = t - (b.p + 0.07); if (x > -0.02 && x < 0.22) A = Math.max(A, Math.sin(Math.PI * (x + 0.02) / 0.24) ** 2); }
      if (b.rp) { const x = t - (b.q + b.rp + 0.03); if (x > 0 && x < 0.2) A = Math.max(A, 0.8 * Math.sin(Math.PI * x / 0.2) ** 2); }
      // junctional rhythm and AVNRT: the atria are activated backwards at the same moment as the ventricles and squeeze against shut AV valves (cannon a waves)
      if (retro && b.q !== null) { const x = t - (b.q + 0.02); if (x > 0 && x < 0.2) A = Math.max(A, 0.8 * Math.sin(Math.PI * x / 0.2) ** 2); }
    }
    // atrial flutter: the atria contract weakly with every flutter wave (about 300 a minute), not just with each QRS
    if (r === 'flutter') A = 0.45 * Math.pow(Math.max(0, Math.sin(Math.PI * (t - (this.flOff || 0)) * this.flRate() / 60)), 2);
    // AF (and the AF bursts of sick sinus syndrome): no organised atrial contraction, only a quiver
    const lastQ = [...this.beats].reverse().find(b => b.q !== null && b.q <= t);
    const af = r === 'af' || (r === 'sss' && lastQ?.afib) || this.fibAt(t);
    if (af && r !== 'sss') A = 0;
    const main = this.vAt(t), Vt = [0, 1, 2, 3].map(j => this.vAt(t, j).V);
    return {A, V:main.V, open:main.open, Vt, qa:af ? 1 : r === 'vf' ? 0.5 : 0, qv:r === 'vf' ? 1 : r === 'tdp' || r === 'pmvt' ? 0.45 : 0};
  }
  // ---- EKG
  ecg(t, lead) { const v0 = this.ecg0(t, lead); if (this.shockAt == null) return v0; const x = t - this.shockAt; if (x < -0.01 || x > 2.5) return v0; return (x < 0.04 && x > 0 ? 3.5 * Math.sin(x / 0.04 * Math.PI) : 0) + (x > 0 ? v0 * Math.min(1, x / 1.6) + 0.9 * Math.exp(-x / 0.35) : v0); }
  // every lead is the projection of one heart vector (see dip) onto that lead's axis, plus pacing artefacts
  ecg0(t, lead) {
    let v = leadOf(this.dip(t), lead);
    for (const b of this.beats) {
      if (b.spike != null) { const x = t - b.spike; if (x > -0.01 && x < 0.01) v += 1.4 * g(x, 0, 0.0025); }
      if (b.aspike != null) { const x = t - b.aspike; if (x > -0.01 && x < 0.01) v += 1.0 * g(x, 0, 0.0025); }
      if (b.tspk != null) { const x = t - b.tspk; const a = Math.min(1, 0.35 + (this.ext?.mA || 0) / 120); if (x > -0.02 && x < 0.14) v += 2.6 * a * g(x, -0.01, 0.006) - 0.6 * a * (x > -0.004 ? Math.exp(-(x + 0.004) / 0.03) : 0); }
      if (b.q === null) continue; const x = t - b.q;
      if (b.pace && !b.tcp && x > -0.02 && x < 0.01) v += 1.4 * g(x, -0.01, 0.0025);
      if (b.tcp && x > -0.02 && x < 0.14) v += 2.6 * g(x, -0.01, 0.006) - 0.9 * (x > -0.004 ? Math.exp(-(x + 0.004) / 0.035) : 0);
    }
    // patterns confined to one or two leads (an electrode-local effect the single-vector model cannot place by itself)
    if ((this.mods.brugada || this.mods.wellA || this.mods.eps) && (lead === 'V1' || lead === 'V2' || lead === 'V3')) v += this.local(t, lead);
    if (this.mods.artifact) v += artifact(t, LEADS.indexOf(lead));
    if (this.mods.myo) { const k = LEADS.indexOf(lead); v += this.mods.myo * (0.07 * Math.sin(t * 190 + k) + 0.06 * Math.sin(t * 271 + 3 * Math.sin(t * 9) + k) + 0.05 * Math.sin(t * 349 + k * 2)); }   // muscle or drill noise that a pacemaker can take for heartbeats
    return v + 0.015 * Math.sin(t * 2 * Math.PI * this.vit.rr / 60);
  }
  local(t, lead) {
    const m = this.mods, rr = 60 / Math.max(this.hr, 30), qt = Math.min(0.48, 0.4 * Math.sqrt(rr)), tc = qt * 0.78; let v = 0;
    for (const b of this.beats) { if (b.q === null || b.wide) continue; const x = t - b.q; if (x < 0.05 || x > 0.7) continue;
      // type 1 Brugada: J point raised 2 mm or more, coved ST falling into an inverted T, in V1 and V2 (right ventricular outflow tract)
      if (m.brugada && lead !== 'V3') { const k = lead === 'V1' ? 1 : 0.9; v += k * (0.5 * smooth(x, 0.045, 0.07) * Math.exp(-Math.max(0, x - 0.075) / 0.16) - 0.36 * g(x, tc, 0.055)); }
      // epsilon wave: the last strands of the scarred right ventricle fire after the QRS has ended
      if (m.eps) v += (lead === 'V1' ? 1 : lead === 'V2' ? 0.8 : 0.5) * (0.11 * g(x, 0.113, 0.0055) - 0.04 * g(x, 0.127, 0.005));
      // Wellens type A: biphasic T in V2 and V3, up then down (critical proximal LAD stenosis, pain-free)
      if (m.wellA && lead !== 'V1') v += 0.28 * g(x, tc - 0.06, 0.035) - 0.42 * g(x, tc + 0.05, 0.045) - 0.3 * g(x, tc - 0.02, 0.06);
    }
    return v;
  }
  // the heart's electrical vector in mV at time t. Axes: x = patient's left, y = up, z = forward (anterior)
  dip(t) {
    if (this._dt === t) return this._d;
    const D = [0, 0, 0], add = (u, s) => { D[0] += u[0] * s; D[1] += u[1] * s; D[2] += u[2] * s; }, r = this.kind, m = this.mods, X = EXTRA[this.rhythm];
    this._dt = t; this._d = D;
    if (r === 'vf') { const e = (0.6 + 0.4 * Math.sin(t * 0.9)) * (m.fine ? 0.24 : 1);
      D[0] = 0.4 * e * (Math.sin(t * 31) * Math.sin(t * 7.3 + 1) + 0.6 * Math.sin(t * 23 + Math.sin(t * 3)));
      D[1] = -0.4 * e * (Math.sin(t * 27 + 2) * Math.sin(t * 5.1) + 0.5 * Math.sin(t * 35 + Math.sin(t * 2.3)));
      D[2] = 0.3 * e * (Math.sin(t * 29 + 4) + 0.5 * Math.sin(t * 19 + Math.sin(t * 4))); return D; }
    if (r === 'asys') { D[1] = -0.02 * Math.sin(t * 2.1) - 0.01 * Math.sin(t * 13); return D; }
    // fibrillatory atrial activity is largest in V1 and the inferior leads; flutter waves are negative in II, III, aVF and positive in V1
    if (r === 'af' || (r === 'sss' && (((t % 16) + 16) % 16) < 6.2) || this.fibAt(t)) add(F_AF, 0.12 * (Math.sin(t * 41) + 0.7 * Math.sin(t * 53 + 1.3) + 0.5 * Math.sin(t * 37 + Math.sin(t * 5))));
    if (r === 'flutter' && m.iart) { const T = 60 / this.flRate(), x = ((((t - (this.flOff || 0) + 0.06) % T) + T) % T); add(P_LOW, 1.5 * g(x, 0.06, 0.018)); add(P_LA, 0.6 * g(x, 0.075, 0.018)); }   // iart: re-entry around a surgical scar, small separate P waves with a flat line between them
    else if (r === 'flutter') { const ph = ((((t - (this.flOff || 0)) * this.flRate() / 60) % 1) + 1) % 1; add(F_FL, 0.48 * (ph < 0.8 ? ph / 0.8 : (1 - ph) / 0.2) - 0.2); }
    const rr = 60 / Math.max(this.hr, 30), qt = Math.min(0.48, 0.4 * Math.sqrt(rr)) * (m.longQT === true ? 1.35 : m.longQT || 1) * (m.dig ? 0.85 : 1) * (m.shortQT ? 0.74 : 1);   // longQT and peakedT may be a number: how much
    const st = this.st && this.st.v ? this.st : null;
    if (m.p2) { const T = 60 / m.p2, x = ((t % T) + T) % T; add(P_RA, 0.55 * g(x, 0.05, 0.018)); add(P_LA, 0.5 * g(x, 0.08, 0.018)); }   // p2: the cuff of the patient's own old atrium keeps its own rate after a transplant
    for (const b of this.beats) {
      if (b.p !== null) { const x = t - b.p; if (x > -0.05 && x < 0.16) { const pa = m.peakedT ? 0.35 : 1, pp = m.ppulm ? 2.3 : 1;   // ppulm: P pulmonale, a tall peaked P (over 2.5 mm in II) from a loaded right atrium
        if (b.pv) { const u = [P_LOW, P_LEFT, P_HIGH, P_VEIN][b.pv - 1]; add(u, 1.3 * (m.ppulm ? 1.5 : 1) * g(x, 0.04, 0.022)); add(P_LA, 0.5 * pa * g(x, 0.07, 0.02)); }
        else { add(P_RA, pa * pp * g(x, 0.035, m.ppulm ? 0.016 : 0.02)); add(P_LA, pa * g(x, 0.068, 0.02)); } } }
      if (b.q === null) continue;
      const x = t - b.q; if (x < -0.12 || x > 0.9) continue;
      const amp = b.alt * (m.lowVolt ? 0.35 : 1);
      if (m.prDep && st && x < -0.01) add(st.v, -st.m * 0.4 * smooth(x, -0.1, -0.08) * (1 - smooth(x, -0.03, -0.01)));
      if (b.wide) { this.wideQRS(b, x, t, qt, amp, add); continue; }
      const w = m.wideQRS ? 1.7 : 1, lv = m.lvh ? 1.8 : 1, rb = m.rbbb || b.rb;   // b.rb: the right bundle branch is still asleep in this one beat
      if (m.delta) add(m.rpath ? Q_DELTA_R : Q_DELTA, 0.45 * smooth(x, -0.045, 0.01) * (1 - smooth(x, 0.03, 0.065)));   // rpath: the extra pathway lies on the right side, so the early wave runs to the left and back (V1 negative, I and V6 positive)
      if (m.lbbb) { add(Q_LB1, amp * g(x, 0.03, 0.016)); add(Q_LB2, amp * 1.5 * g(x, 0.075, 0.03)); add(Q_LB3, amp * 0.5 * g(x, 0.115, 0.016)); }
      else {
        // oldant: scar of an old anterior infarct (left ventricular aneurysm). No forces toward the front: QS waves in V1 to V4, with a small ST elevation and low T waves that stay
        if (m.oldant || m.qant) { add([-0.06, -0.12, -0.86], amp * g(x, 0.02, 0.011)); add([0.34, -0.66, -0.42], amp * g(x, 0.033, 0.009)); }
        else { add(m.lafb ? Q_SEPT_LAF : Q_SEPT, amp * (m.sepq ? 2.1 : m.rpath ? 0.2 : 1) * g(x, 0.012 * w, 0.006 * w)); add(m.lafb ? Q_APEX_LAF : m.infq ? Q_APEX_INF : Q_APEX, amp * g(x, 0.03 * w, 0.009 * w)); }
        add(m.lafb ? Q_LVF_LAF : Q_LVF, amp * lv * (m.lvhv ? 1.3 : 1) * (m.rvh ? 0.3 : m.rad ? 0.4 : m.latq ? 0.6 : 1) * g(x, 0.047 * w, 0.0105 * w));
        if (m.rad) add([-0.85, -0.6, 0.25], amp * g(x, 0.05 * w, 0.011 * w));   // rad: right axis from a loaded right ventricle (I negative, aVF positive, taller R in V1)
        if (m.rvh) add(Q_RVH, amp * (m.lafb ? 0.55 : 1) * g(x, 0.05 * w, 0.012 * w));   // rvh: thick right ventricle: tall R in V1, deep S in V5 and V6, right axis
        if (m.latq) add(Q_LATQ, amp * g(x, 0.016, 0.011));                             // latq: deep, wide Q waves in I, aVL, V5 and V6
        if (m.infq) add([0.06, 0.62, 0.06], amp * g(x, 0.016, 0.011));                 // infq: deep, wide Q waves in II, III and aVF: old or finished inferior heart attack
        if (m.naR) add(Q_NA, g(x, 0.108, 0.016));                                     // naR: sodium channel block: the last 40 ms point up and to the right
        add(Q_BASE, amp * (rb ? 0.4 : 1) * g(x, 0.068 * w, 0.01 * w));
        if (rb) add(Q_RBBB, amp * g(x, 0.1, 0.022));
        if (m.s1q3t3) { add([0, 0.4, 0], g(x, 0.012, 0.006)); add([-0.6, 0, 0.15], g(x, 0.072, 0.013)); }
        if (m.jwave) add(Q_J, 0.5 * g(x, 0.085, 0.017));
      }
      // retrograde P: inverted in II, III, aVF. Junctional rhythm shows it after the QRS; AVNRT hides it at the end of the QRS (pseudo r' in V1)
      if (r === 'junc' && !m.pdis) add(P_RETRO, 0.13 * g(x, 0.1, 0.02));
      if (r === 'svt') { if (m.avrt) add(P_RETRO, 0.17 * g(x, 0.13, 0.018)); else add(P_RETRO, 0.12 * g(x, 0.075, 0.012)); }   // avrt: up through an extra pathway, so the P wave stands in the ST segment, about 90 ms after the QRS begins
      if (b.rp) add(P_RETRO, 0.16 * g(x, b.rp, 0.018));
      // ST segment and T wave. longST (low calcium): the T keeps its height and width and only comes later, after a longer flat ST. It ends at a QTc of 510 ms (0.42 s at 88 a minute)
      const tc = m.longST ? 0.51 * Math.sqrt(rr) - 0.11 : qt * 0.78, tw = m.peakedT ? 0.034 : 0.055, plat = smooth(x, 0.07, 0.1) * (1 - smooth(x, tc + 0.02, tc + 0.12));
      let tv = T_NORM;
      if (m.oldant) tv = T_OLD; else if (m.lbbb) tv = T_LBBB; else if (m.lvh) tv = T_STRAIN; else if (m.s1q3t3) tv = m.invTV ? T_PE : T_RVS; else if (m.invTL) tv = T_LATINV; else if (m.invTI) tv = T_INFINV; else if (m.invT) tv = T_INV; else if (m.invTV) tv = T_WELL;
      let ta = (m.peakedT === true ? 2.6 : m.peakedT ? m.peakedT : m.oldant ? 0.4 : 1) * (m.dig ? 0.45 : m.uWave ? 0.25 : m.flatT ? 0.3 : m.lvh && m.invT ? 1.7 : 1);
      if (rb) add(T_RBBB, plat * 0.6 + g(x, tc, tw));
      if (m.lvh || m.lbbb) add(tv, 0.45 * plat);                 // strain / secondary ST depression in the leads with tall R waves
      if (m.oldant) { add(OLD_ST, 0.15 * plat); add(OLD_ST, 0.05 * g(x, tc, tw)); }
      else if (st) { add(st.v, st.m * plat); add(st.v, st.m * 0.5 * g(x, tc, tw)); }   // injury current points at the injured wall
      if (m.dig) add(DIG, 0.16 * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 0.07) / (tc - 0.02)))), 0.7));
      if (m.notchT) { add(tv, 0.5 * ta * g(x, tc - 0.055, 0.042)); add(tv, 0.44 * ta * g(x, tc + 0.055, 0.04)); }   // notchT: low T waves with two humps (long QT type 2)
      else add(tv, ta * g(x, tc, tw));
      // low potassium: flat T (a quarter of its height), ST sagging about 1 mm, then a U wave taller than the T. At 92 a minute the U peaks 0.42 s and ends 0.50 s after the QRS begins
      if (m.uWave) { add(U_ST, smooth(x, 0.06, 0.15) * (1 - smooth(x, tc - 0.06, tc + 0.05))); add(U_VEC, g(x, qt * 1.3, 0.036)); }
      // de Winter: 1 to 3 mm upsloping ST depression at the J point in V1 to V6 running into tall symmetric T waves, with ST elevation in aVR (proximal LAD occlusion)
      if (m.dewinter) { const j = smooth(x, 0.04, 0.06) * (1 - smooth(x, 0.065, tc - 0.01)); add(DEW_ST, -0.3 * j); add(AVR_ST, 0.16 * j); add(DEW_T, 0.75 * g(x, tc - 0.02, 0.05)); }
    }
    return D;
  }
  // wide complexes: the impulse spreads muscle to muscle from where it starts, so the vector points away from that site
  wideQRS(b, x, t, qt, amp, add) {
    const r = this.kind, m = this.mods;
    if (b.tdp && b.ax != null) { if (x < 0.24) add([Math.cos(b.ax), -Math.sin(b.ax) * 0.9, 0.6 * Math.sin(b.ax * 1.7)], 1.15 * b.am * Math.sin(2 * Math.PI * x / 0.24)); return; }   // ischaemic polymorphic VT: a new axis every beat, no spindle
    if (b.tdp) { const ph = t * 0.9, env = 0.35 + 0.75 * Math.abs(Math.sin(t * 1.3));
      if (x < 0.26) add([Math.cos(ph), -Math.sin(ph) * 0.9, 0.5 * Math.cos(ph * 0.7)], 1.2 * env * Math.sin(2 * Math.PI * x / 0.26)); return; }
    const u = b.u ? VEC[b.u] : b.biv ? W_BIV : b.pace ? W_RVP : r === 'vt' ? (m.rvot ? W_PVC : m.rvlow ? W_RVP : m.fasc ? W_FASC : W_VT) : r === 'pvc' ? W_PVC : W_ESC;
    if (m.sine && !b.pace) { const P = b.per || 0.5; if (x >= 0 && x < P) add(u, Math.sin(2 * Math.PI * x / P)); return; }
    const s = (m.wideQRS && !b.pace ? 1.25 : m.fasc ? 0.78 : 1) * (b.sw || 1);
    if (b.rp) add(P_RETRO, 0.16 * g(x, b.rp, 0.018));
    if (m.retroP) add(P_RETRO, 0.16 * g(x, 0.21, 0.018));      // the paced beat travels back up through the AV node
    add(u, amp * 1.35 * (g(x, 0.06 * s, 0.03 * s) + 0.5 * g(x, 0.105 * s, 0.022 * s)));
    add(u, -0.4 * g(x, qt * 0.95, 0.07));                       // discordant T wave
  }
  spikes(t0, t1) { const out = []; for (const b of this.beats) for (const ts of [b.spike, b.aspike, b.pace && !b.tcp && b.q != null ? b.q - 0.01 : null]) if (ts != null && ts > t0 && ts <= t1) out.push(ts); return out; }
  // ---- pressures (mmHg)
  art(t) {
    if (this.kind === 'vf' || this.kind === 'asys' || EXTRA[this.rhythm]?.nopulse) return this.decay(t, this.base);
    let s = 0, aug = 0;
    for (const b of this.beats) if (b.q !== null && b.stroke > 0) {
      s += b.stroke * (this.mods.tardus ? artShapeT(t - b.q - 0.06) : artShape(t - b.q - 0.06, 60 / Math.max(this.hr, 30)));
      if (this.dev.iabp) { const x = t - b.q - 0.36; if (x > 0 && x < 0.42) aug += Math.sin(Math.PI * Math.min(1, x / 0.05)) * 0 + (x < 0.05 ? x / 0.05 : x < 0.34 ? 1 - (x - 0.05) * 0.4 : Math.max(-0.4, 1 - (x - 0.34) / 0.05 * 1.4)); }
    }
    // polymorphic VT barely ejects: scale the tiny strokes straight onto the case's own pressures (the regular-rhythm calibration would go negative)
    if (this.rhythm === 'tdp' || this.rhythm === 'pmvt') return Math.max(0, this.vit.dbp + (this.vit.sbp - this.vit.dbp) * Math.min(1, Math.max(0, (s - 0.17) / 0.075)));
    let p = this.base + this.A * s + aug * (this.dev.iabp ? 22 : 0);
    if (this.dev.impella) p += 8;
    return p;
  }
  decay(t, base) { return Math.max(12, base * 0.55 + 4 * Math.sin(t * 2)); }
  pleth(t) {
    let s = 0; for (const b of this.beats) if (b.q !== null && b.stroke > 0) { const x = t - b.q - 0.22; if (x > 0 && x < 0.9) s += b.stroke * (x < 0.12 ? Math.sin(Math.PI / 2 * x / 0.12) : Math.exp(-(x - 0.12) / 0.25) * (1 + 0.12 * g(x, 0.34, 0.03))); }
    if (this.vit.spo2 < 70) s *= 0.4;
    if (this.mods.vad) s = s * 0.3 + 0.35;
    return s;
  }
  ra(t) {       // CVP: a, c, v waves with x and y descents
    const v = this.vit, res = 1.5 * Math.sin(2 * Math.PI * t * v.rr / 60); let s = 0;
    for (const b of this.beats) {
      if (b.p !== null) { const x = t - b.p - 0.09; let a = 3 * g(x, 0, 0.04);
        if (this.rhythm === 'chb' || this.mods.cannon) { if (this.beats.some(c => c.q !== null && b.p + 0.09 > c.q && b.p + 0.09 < c.q + Math.min(0.32, 27 / Math.max(this.hr, 30)))) a *= 3.2; }
        s += a; }
      if (b.q !== null) { const x = t - b.q; s += 1.2 * g(x, 0.06, 0.02) - 1.6 * g(x, 0.16, 0.05) + (this.mods.tr ? 8 : 2.4) * g(x, 0.36, 0.06) - (this.mods.tampo ? 0 : 1.6) * g(x, 0.5, 0.06); }
    }
    if (this.kind === 'af') s += 0.8 * Math.sin(t * 40);
    return v.cvp + s - 1 + res;
  }
  rv(t) { let s = 0; for (const b of this.beats) if (b.q !== null && b.stroke > 0) { const x = t - b.q - 0.04; if (x > 0 && x < 0.34) s = Math.max(s, x < 0.05 ? x / 0.05 : x < 0.25 ? 1 - (x - 0.05) * 0.4 : 0.92 * (1 - (x - 0.25) / 0.09)); }
    const ed = this.vit.cvp + 1, rr = 60 / Math.max(this.hr, 30); return Math.max(0, ed * 0.3 + s * (this.vit.pas - ed * 0.3) + ed * 0.7 * smoothFrac(t, this.beats)); }
  pa(t) { let s = 0; for (const b of this.beats) if (b.q !== null && b.stroke > 0) s += b.stroke * artShape(t - b.q - 0.05, 60 / Math.max(this.hr, 30)); return this.paBase + this.paA * s + Math.sin(2 * Math.PI * t * this.vit.rr / 60); }
  wedge(t) { let s = 0; for (const b of this.beats) { if (b.p !== null) s += 2.5 * g(t - b.p - 0.16, 0, 0.05); if (b.q !== null) s += (this.mods.mr ? 14 : 3) * g(t - b.q - 0.42, 0, 0.07); }
    return this.vit.paop - 1.5 + s + 1.5 * Math.sin(2 * Math.PI * t * this.vit.rr / 60); }
  hrNow() {
    const qs = this.beats.filter(b => b.q !== null && b.q < this.t && b.q > this.t - 8).map(b => b.q);
    if (this.kind === 'vf' || this.kind === 'asys' || EXTRA[this.rhythm]?.standstill) return 0;
    if (qs.length < 2) return Math.round(this.hr); return Math.round(60 * (qs.length - 1) / (qs[qs.length - 1] - qs[0]));
  }
  // conduction timing for the 3D conduction system: returns activation 0..1 for each segment
  cond(t) {
    const out = {sa:0, atr:0, avn:0, his:0, bb:0, purk:0, ven:0};
    if (this.kind === 'vf') { out.ven = 0.5 + 0.5 * Math.sin(t * 30); return out; }
    for (const b of this.beats) {
      if (b.p !== null) { const x = t - b.p; if (!b.pv && b.aspike == null && x >= 0 && x < 0.1) out.sa = Math.max(out.sa, 1 - x / 0.1); if (x >= 0 && x < 0.1) out.atr = Math.max(out.atr, x / 0.1); if (x > 0.04 && x < b.pr) out.avn = Math.max(out.avn, 1); }
      if (b.q !== null) { const x = t - b.q; if (b.wide) { if (x >= 0 && x < 0.16) out.ven = 1 - x / 0.16; continue; }   // a beat born in the ventricle spreads through muscle, not down the bundles
        if (x > -0.04 && x < 0.0) out.his = 1; if (x >= 0 && x < 0.03) out.bb = Math.max(out.bb, x / 0.03 + 0.01); if (x >= 0.02 && x < 0.08) out.purk = Math.max(out.purk, (x - 0.02) / 0.06 + 0.01); }
    }
    return out;
  }
}
function smooth(x, a, b) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function smoothFrac(t, beats) { let last = -1e9; for (const b of beats) if (b.q !== null && b.q <= t) last = Math.max(last, b.q); const x = t - last; return Math.max(0, Math.min(1, (x - 0.35) / 0.3)); }
// aortic stenosis: slow rise, late rounded peak, no sharp notch
export function artShapeT(x) { if (x < 0) return 0; if (x < 0.24) return Math.sin(Math.PI / 2 * x / 0.24) ** 1.2; const y = x - 0.24; return y < 0.1 ? 1 - 0.3 * (y / 0.1) ** 2 : 0.7 * Math.exp(-(y - 0.1) / 1.3); }
// one systolic pulse: steep upstroke, rounded peak, dicrotic notch, slow diastolic runoff
export function artShape(x, rr) {
  if (x < 0) return 0;
  if (x < 0.11) return Math.sin(Math.PI / 2 * x / 0.11) ** 1.4;
  const y = x - 0.11, sd = 0.2;
  let v = y < sd ? 1 - 0.32 * (y / sd) ** 1.6 : 0.68 * Math.exp(-(y - sd) / 1.3);
  v -= 0.08 * g(y, sd, 0.018); v += 0.05 * g(y, sd + 0.05, 0.03);
  return v;
}

// ---------------------------------------------------------------- bedside monitor
export class Monitor {
  constructor(canvas, eng) {
    this.c = canvas; this.ctx = canvas.getContext('2d'); this.e = eng; this.x = 0; this.speed = 0; this.lead = 'II';
    this.traces = []; this.setTraces(['ecg', 'art', 'cvp', 'pleth']); this.paMode = null; this.frozen = false;
    new ResizeObserver(() => this.resize()).observe(canvas); this.resize();
  }
  setTraces(list) { this.list = list; this.resize(); }
  // display mode: 'full' (all four waves), 'ecg' (EKG wave only, all numbers in a small column), 'num' (a slim strip of numbers, no waves)
  setMode(m) { this.mode = m; this.setTraces(m === 'full' ? ['ecg', 'art', 'cvp', 'pleth'] : m === 'ecg' ? ['ecg'] : []); }
  val(k) {
    const e = this.e; let val = '', sub = '';
    if (k === 'ecg') { const hr = e.hrNow(); val = e.rhythm === 'vf' ? '---' : String(hr); sub = 'HR'; }
    if (k === 'art') { const s = this.meas?.art; val = s ? `${s.hi}/${s.lo}` : ''; sub = s ? `(${s.m})` : ''; }
    if (k === 'cvp') { const s = this.meas?.cvp; val = s ? (this.paMode === 'pa' || this.paMode === 'rv' ? `${s.hi}/${s.lo}` : String(s.m)) : ''; sub = s && (this.paMode === 'pa' || this.paMode === 'rv') ? `(${s.m})` : 'mmHg'; }
    if (k === 'pleth') { val = e.rhythm === 'vf' || e.rhythm === 'asys' || e.rhythm === 'pea' ? '--' : String(Math.round(e.vit.spo2)); sub = '%'; }
    return {val, sub};
  }
  // slim strip: four cells, small label over a bold value, leaving room on the right for the controls
  drawStrip() {
    const ctx = this.ctx, H = this.H, right = this.W < 520 ? 150 : 190, cw = (this.W - right - 6) / 4;
    ctx.fillStyle = '#05080a'; ctx.fillRect(0, 0, this.W, H);
    ['ecg', 'art', 'cvp', 'pleth'].forEach((k, i) => {
      const d = this.def(k), {val, sub} = this.val(k), x = 6 + i * cw;
      ctx.fillStyle = d.col; ctx.textBaseline = 'top'; ctx.font = '600 10.5px system-ui,sans-serif';
      ctx.fillText(k === 'ecg' ? 'HR' : k === 'art' ? 'ART ' + (sub || '') : d.label, x, 3);
      let fs = Math.min(22, H * 0.52); ctx.font = `700 ${fs}px system-ui,sans-serif`;
      while (fs > 10 && ctx.measureText(val).width > cw - 6) { fs -= 1; ctx.font = `700 ${fs}px system-ui,sans-serif`; }
      ctx.textBaseline = 'bottom'; ctx.fillText(val, x, H - 2);
    });
  }
  resize() {
    const r = this.c.getBoundingClientRect(); const dpr = Math.min(devicePixelRatio, 2);
    this.c.width = Math.max(10, r.width * dpr); this.c.height = Math.max(10, r.height * dpr); this.dpr = dpr;
    this.W = r.width; this.H = r.height; this.numW = this.mode === 'ecg' ? (this.W < 520 ? 116 : 150) : this.W < 520 ? 92 : 128; this.plotW = this.W - this.numW;
    this.speed = this.plotW / 6; this.x = 0; this.last = {}; this.hist = this.hist || {}; this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.fillStyle = '#05080a'; this.ctx.fillRect(0, 0, this.W, this.H);
  }
  def(k) {
    const e = this.e;
    const pa = this.paMode;
    return {
      ecg:{label:this.lead, col:'#4cff7a', f:t => e.ecg(t, this.lead), lo:-1.1, hi:1.5},
      art:{label:'ART', col:'#ff4d4d', f:t => e.art(t), lo:0, hi:Math.max(160, e.vit.sbp + 30)},
      cvp:pa ? {label:{ra:'RA', rv:'RV', pa:'PA', wedge:'PAOP'}[pa], col:'#ffd23c', f:t => pa === 'ra' ? e.ra(t) : pa === 'rv' ? e.rv(t) : pa === 'pa' ? e.pa(t) : e.wedge(t), lo:-2, hi:Math.max(40, e.vit.pas + 12)}
             : {label:'CVP', col:'#ffd23c', f:t => e.ra(t), lo:-2, hi:Math.max(24, e.vit.cvp + 14)},
      pleth:{label:'SpO₂', col:'#38d6ff', f:t => e.pleth(t), lo:-0.1, hi:1.4},
    }[k];
  }
  draw(dt) {
    if (this.mode === 'num') return this.drawStrip();
    const ctx = this.ctx, e = this.e, n = this.list.length, H = this.H, lh = H / n;
    if (!this.frozen) {
      const dx = this.speed * dt; let x0 = this.x, x1 = this.x + dx;
      const steps = Math.max(1, Math.ceil(dx));
      ctx.fillStyle = '#05080a'; ctx.fillRect(x0, 0, Math.min(dx + 12, this.plotW - x0), H);
      if (x1 > this.plotW) ctx.fillRect(0, 0, Math.min(12, x1 - this.plotW + 12), H);
      this.list.forEach((k, i) => {
        const d = this.def(k); if (!d) return;
        ctx.strokeStyle = d.col; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
        let started = false;
        for (let s = 0; s <= steps; s++) {
          let x = x0 + dx * s / steps; const t = e.t - dt + dt * s / steps;
          if (x >= this.plotW) { x -= this.plotW; if (!started || s === 0) { started = false; } }
          const fv = d.f(t), y = i * lh + 4 + (lh - 8) * (1 - (fv - d.lo) / (d.hi - d.lo));
          if ((k === 'art' || k === 'cvp') && s > 0) (this.hist[k] ||= []).push(t, fv);
          const prev = this.last[k];
          if (!started) { if (prev && Math.abs(prev.x - x) < 3) ctx.moveTo(prev.x, prev.y); else ctx.moveTo(x, y); started = true; }
          ctx.lineTo(x, y); this.last[k] = {x, y};
        }
        ctx.stroke();
      });
      if (dt > 0) { const li = this.list.indexOf('ecg'); if (li >= 0) { ctx.strokeStyle = '#e8fff0'; ctx.lineWidth = 1.2;
        for (const ts of e.spikes(e.t - dt, e.t)) { let x = x0 + dx * (ts - (e.t - dt)) / dt; if (x >= this.plotW) x -= this.plotW; ctx.beginPath(); ctx.moveTo(x, li * lh + lh * 0.18); ctx.lineTo(x, li * lh + lh * 0.62); ctx.stroke(); } } }
      if (this.sync && dt > 0) { const li = this.list.indexOf('ecg'); ctx.fillStyle = '#ffffff';
        for (const b of e.beats) if (b.q !== null && b.q > e.t - dt && b.q <= e.t) { let x = x0 + dx * (b.q - (e.t - dt)) / dt; if (x >= this.plotW) x -= this.plotW; const y = li * lh + 6; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 7); ctx.fill(); } }
      this.x = x1 >= this.plotW ? x1 - this.plotW : x1;
    }
    // numbers column
    const nx = this.plotW; ctx.fillStyle = '#080c10'; ctx.fillRect(nx, 0, this.numW, H);
    ctx.strokeStyle = '#1b252e'; ctx.beginPath(); ctx.moveTo(nx + 0.5, 0); ctx.lineTo(nx + 0.5, H); ctx.stroke();
    const nums = this.mode === 'ecg' ? ['ecg', 'art', 'cvp', 'pleth'] : this.list, nlh = H / nums.length;
    this.list.forEach((k, i) => { const d = this.def(k); ctx.fillStyle = d.col; ctx.font = `600 ${Math.max(10, Math.min(13, lh * 0.24))}px system-ui,sans-serif`; ctx.textBaseline = 'top'; const lb = ctx.measureText(d.label).width; ctx.fillStyle = '#05080a'; ctx.fillRect(2, i * lh + 1, lb + 8, Math.max(13, Math.min(16, lh * 0.24 + 3))); ctx.fillStyle = d.col; ctx.fillText(d.label, 6, i * lh + 3); });   // wiped first: the name is drawn again on every frame
    const big = Math.min(28, nlh * 0.55), sm = Math.max(10, Math.min(13, nlh * 0.24));
    nums.forEach((k, i) => {
      const lh = nlh, d = this.def(k); const y = i * lh; ctx.fillStyle = d.col; ctx.font = `600 ${sm}px system-ui,sans-serif`; ctx.textBaseline = 'top';
      ctx.fillText(k === 'ecg' && this.mode === 'ecg' ? 'HR' : d.label, nx + 6, y + 3);
      const {val, sub} = this.val(k);
      if (lh < 46) {   // short rows: label top-left, value fitted to the column on the right, no sub-label
        let fs = Math.min(lh * 0.62, 24); ctx.font = `700 ${fs}px system-ui,sans-serif`;
        while (fs > 9 && ctx.measureText(val).width > this.numW - 34) { fs -= 1; ctx.font = `700 ${fs}px system-ui,sans-serif`; }
        ctx.textBaseline = 'middle'; ctx.textAlign = 'right'; ctx.fillText(val, nx + this.numW - 5, y + lh * 0.58); ctx.textAlign = 'left';
      } else {
        let fs = k === 'art' && val.length > 6 ? big * 0.72 : big; ctx.font = `700 ${fs}px system-ui,sans-serif`;
        while (fs > 10 && ctx.measureText(val).width > this.numW - 10) { fs -= 1; ctx.font = `700 ${fs}px system-ui,sans-serif`; }
        ctx.textBaseline = 'middle'; ctx.fillText(val, nx + 6, y + lh * 0.55);
        ctx.font = `500 ${sm}px system-ui,sans-serif`; ctx.fillStyle = '#8aa0b2'; ctx.textBaseline = 'bottom'; ctx.fillText(sub, nx + 6, y + lh - 2);
      }
    });
  }
  // rolling min/max/mean over the last 4 s for the numeric displays
  // uses the samples the traces already drew, so it costs nothing extra (a full re-sample every half second made the sweep stutter)
  measure() {
    const e = this.e, m = {}, t0 = e.t - 4;
    const f = {art:t => e.art(t), cvp:t => this.def('cvp').f(t)};
    for (const [k, fn] of Object.entries(f)) {
      let h = this.hist[k] || [], i = 0; while (i < h.length && h[i] < t0) i += 2; if (i) h = this.hist[k] = h.slice(i);
      if (this.paModeWas !== this.paMode && k === 'cvp') h = this.hist.cvp = [];
      let hi = -1e9, lo = 1e9, s = 0, n = 0;
      if (h.length > 40 && h[0] < e.t - 2.5) for (let j = 1; j < h.length; j += 2) { const v = h[j]; if (v > hi) hi = v; if (v < lo) lo = v; s += v; n++; }
      else for (let t = t0; t < e.t; t += 0.04) { const v = fn(t); hi = Math.max(hi, v); lo = Math.min(lo, v); s += v; n++; }
      m[k] = {hi:Math.round(hi), lo:Math.round(lo), m:Math.round(s / n)};
    }
    this.paModeWas = this.paMode; this.meas = m;
  }
}

// live 12-lead: keeps 10.8 s of every lead in a ring buffer, adds only the new samples each frame (one heart-vector
// evaluation per sample serves all 12 leads), caches the paper grid, and scrolls every frame so it moves smoothly
export class Live12 {
  constructor(canvas, eng) { this.c = canvas; this.e = eng; this.dt = 0.004; this.N = 2700; this.buf = LEADS.map(() => new Float32Array(2700)); this.k1 = null; this.gen = -1; this.grid = document.createElement('canvas'); this.W = 0; this.H = 0; }
  fill() {
    const e = this.e, dt = this.dt, N = this.N, kNow = Math.floor(e.t / dt);
    if (this.gen !== e.gen || this.k1 == null || kNow - this.k1 > N || kNow < this.k1) this.k1 = kNow - N;
    for (let k = this.k1 + 1; k <= kNow; k++) { const t = k * dt, i = ((k % N) + N) % N; for (let j = 0; j < 12; j++) this.buf[j][i] = e.ecg(t, LEADS[j]); }
    this.k1 = kNow; this.gen = e.gen;
  }
  mkGrid(W, H, dpr) {
    const g = this.grid; g.width = W * dpr; g.height = H * dpr; const ctx = g.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0e1318'; ctx.fillRect(0, 0, W, H); const mm = W / 4 / 62.5;
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,110,110,.07)'; ctx.beginPath();
    for (let x = 0; x < W; x += mm) { ctx.moveTo(x, 0); ctx.lineTo(x, H); } for (let y = 0; y < H; y += mm) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke();
    ctx.strokeStyle = 'rgba(255,95,95,.2)'; ctx.beginPath();
    for (let x = 0; x < W; x += mm * 5) { ctx.moveTo(x, 0); ctx.lineTo(x, H); } for (let y = 0; y < H; y += mm * 5) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke();
    ctx.strokeStyle = 'rgba(220,232,238,.45)'; ctx.beginPath(); for (let j = 1; j < 4; j++) { const x = Math.round(j * W / 4) + 0.5; for (let i = 0; i < 3; i++) { const y = H / 4 * (i + 0.6); ctx.moveTo(x, y - mm * 3); ctx.lineTo(x, y + mm * 3); } } ctx.stroke();
  }
  draw() {
    const c = this.c, r = c.getBoundingClientRect(); if (r.width < 40 || r.height < 40) return;
    const dpr = Math.min(devicePixelRatio, 2), W = Math.round(r.width), H = Math.round(r.height);
    if (W !== this.W || H !== this.H) { this.W = W; this.H = H; c.width = W * dpr; c.height = H * dpr; this.mkGrid(W, H, dpr); }
    this.fill();
    const ctx = c.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(this.grid, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const e = this.e, dt = this.dt, N = this.N, cw = W / 4, rh = H / 4, mm = cw / 62.5, mv = mm * 10, pxs = 25 * mm, t0 = e.t - 10.2;
    ctx.strokeStyle = '#eaf4f7'; ctx.lineWidth = 1.3; ctx.lineJoin = 'round';
    const trace = (j, x0, y0, ts, te) => {   // min and max per pixel column keeps every QRS peak at about 2 points per pixel
      const b = this.buf[j]; let col = null, mn = 0, mx = 0, kmn = 0, kmx = 0, first = true;
      const emit = () => { const a = kmn < kmx ? [kmn, mn, kmx, mx] : [kmx, mx, kmn, mn];
        for (let q = 0; q < 4; q += 2) { const x = x0 + (a[q] * dt - ts) * pxs, y = y0 - a[q + 1] * mv; if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y); } };
      for (let k = Math.ceil(ts / dt), k2 = Math.min(this.k1, Math.floor(te / dt)); k <= k2; k++) {
        const v = b[((k % N) + N) % N], cx = Math.floor((k * dt - ts) * pxs);
        if (cx !== col) { if (col !== null) emit(); col = cx; mn = mx = v; kmn = kmx = k; }
        else { if (v < mn) { mn = v; kmn = k; } if (v > mx) { mx = v; kmx = k; } } }
      if (col !== null) emit();
      for (const sp of e.spikes(ts, Math.min(te, e.t))) { const x = x0 + (sp - ts) * pxs; ctx.moveTo(x, y0); ctx.lineTo(x, y0 - mv * 0.9); }
    };
    ctx.beginPath();
    const grid = [['I','aVR','V1','V4'],['II','aVL','V2','V5'],['III','aVF','V3','V6']];
    grid.forEach((row, i) => row.forEach((L, j) => trace(LEADS.indexOf(L), j * cw + 2, rh * (i + 0.6), t0 + j * 2.5, t0 + (j + 1) * 2.5 - 0.004)));
    trace(1, 2, rh * 3.6, t0, t0 + 10.2);
    ctx.stroke();
    ctx.fillStyle = '#cfdbe2'; ctx.font = `600 ${Math.max(10, Math.min(15, mm * 3.2))}px system-ui,sans-serif`; ctx.textBaseline = 'alphabetic';
    grid.forEach((row, i) => row.forEach((L, j) => ctx.fillText(L, j * cw + 5, rh * (i + 0.6) - rh * 0.3))); ctx.fillText('II', 5, rh * 3.6 - rh * 0.3);
  }
}

// static 12-lead strip, 2.5 s per lead in the usual 3x4 layout plus a rhythm strip
export function draw12(canvas, eng) {
  const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2); canvas.width = r.width * dpr; canvas.height = r.height * dpr;
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = r.width, H = r.height; ctx.fillStyle = '#0e1318'; ctx.fillRect(0, 0, W, H);
  const rows = 4, cw = W / 4, rh = H / rows, mm = cw / 62.5;   // 25 mm/s, 2.5 s per column
  ctx.strokeStyle = 'rgba(255,110,110,.07)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += mm) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += mm) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,95,95,.2)';
  for (let x = 0; x < W; x += mm * 5) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += mm * 5) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  const grid = [['I','aVR','V1','V4'],['II','aVL','V2','V5'],['III','aVF','V3','V6']];
  const t0 = eng.t - 10.2, mv = mm * 10;
  const trace = (lead, x0, y0, ts, te) => {
    ctx.strokeStyle = '#eaf4f7'; ctx.lineWidth = 1.3; ctx.beginPath();
    for (let t = ts; t <= te; t += 0.004) { const x = x0 + (t - ts) * 25 * mm, y = y0 - eng.ecg(t, lead) * mv; t === ts ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
    for (const sp of eng.spikes(ts, te)) { const x = x0 + (sp - ts) * 25 * mm; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 - mv * 0.9); ctx.stroke(); }
    ctx.fillStyle = '#cfdbe2'; ctx.font = `600 ${Math.max(10, mm * 3.2)}px system-ui,sans-serif`; ctx.fillText(lead, x0 + 4, y0 - rh * 0.32);
  };
  grid.forEach((row, i) => row.forEach((lead, j) => trace(lead, j * cw, rh * (i + 0.6), t0 + j * 2.5, t0 + (j + 1) * 2.5 - 0.004)));
  trace('II', 0, rh * 3.6, t0, t0 + 10);
}
