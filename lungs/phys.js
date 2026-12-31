// Physiology and ventilator engine.
// Breath by breath: the equation of motion (Paw = V/C + R*flow + PEEP - Pmus) is integrated every frame, so pressure,
// flow and volume waveforms, triggering, auto-PEEP and patient-ventilator dyssynchrony come out of the model rather
// than being drawn. Gas exchange (shunt, V/Q mismatch, dead space, CO2 clearance) runs on a faster clock so changes
// that take minutes in a real patient show within seconds.
export const GT = 10;                   // physiological seconds per real second for gas exchange and treatments
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- patient
export function basePatient() {
  return {
    sex:'M', ht:175, wt:80, age:55,
    C:0.07, R:5, Rexp:6, flowLim:0, co2set:40,           // L/cmH2O, cmH2O/L/s (airway only; tube resistance added when intubated)
    shunt:0.03, recruit:0, vq:0.05, dead:0, // shunt fraction, recruitable fraction with PEEP, low V/Q fraction (dead space: alveolarDead)
    VCO2:200, VO2:250, Hb:14, COHb:0, metHb:0,
    HCO3:24, lact:1.0, renal:0,               // renal: slow metabolic compensation added over time
    CO0:5.2, HR0:78, MAP0:90, SBP0:126, PP:36, preload:0.4, contract:1, vasoTone:1,   // PP: what lies between the upper and the lower blood pressure, at a mean of 90
    drive:1, RR0:14, A0:7, Tifrac:0.38,      // spontaneous breathing: drive multiplier, resting rate, muscle pressure
    fatigue:0, weak:0, sedation:0, paralysed:false, pain:0, anxiety:0,
    fracR:0.55,                                // share of ventilation to the right lung
    temp:37.0, gcs:15, cough:1, secretions:0, stridor:0, wheeze:0, crackles:0, upper:0,
    tension:0, tensionSide:0, autoPEEPpenalty:0,
    alveolarDead:0, // dead space from embolism (perfusion loss), raises PaCO2-EtCO2 gap
    hypoxicDrive:false, coPoison:false, ards:false,
    now:null,                                  // [breaths a minute, liters a breath] with which a case begins, until enough breaths have been counted
  };
}
// volumes shown on screen: true size for a child (pat.kid.sz), unchanged for adults
export const volK = () => Sx.pat.kid ? Sx.pat.kid.sz : 1;
export function pbw(sex, ht) { return (sex === 'F' ? 45.5 : 50) + 0.91 * (ht - 152.4); }

// ---------------------------------------------------------------- ventilator and oxygen devices
export const MODES = {
  VC:{n:'Volume control (AC/VC)', k:['VT', 'RR', 'PEEP', 'FiO2', 'Flow', 'Pause', 'Trig', 'Plim'], d:'Every breath, triggered or timed, delivers the set tidal volume at the set flow. Pressure is whatever the lungs need, so watch the peak and plateau.'},
  PC:{n:'Pressure control (AC/PC)', k:['Pinsp', 'Ti', 'RR', 'PEEP', 'FiO2', 'Rise', 'Trig', 'Plim'], d:'Every breath gets the set pressure above PEEP for the set time. Tidal volume changes with compliance and effort, so watch VTe.'},
  PRVC:{n:'PRVC (volume-targeted pressure)', k:['VT', 'Ti', 'RR', 'PEEP', 'FiO2', 'Rise', 'Trig', 'Plim'], d:'Pressure-control breaths whose pressure the ventilator adjusts breath by breath (up to 3 cmH2O at a time) to reach the target volume.'},
  SIMV:{n:'SIMV (VC) + pressure support', k:['VT', 'RR', 'PEEP', 'FiO2', 'Flow', 'PS', 'Trig', 'Plim'], d:'Set number of volume breaths, synchronized with effort. Breaths in between are the patient’s own, helped only by pressure support.'},
  PS:{n:'Pressure support (PSV)', k:['PS', 'PEEP', 'FiO2', 'Esens', 'Rise', 'Trig', 'Plim'], d:'No set rate. Every breath is triggered by the patient and helped by the set pressure until flow falls to the cycle-off %. Used for weaning and SBTs.'},
  CPAP:{n:'CPAP', k:['PEEP', 'FiO2', 'Trig'], d:'Continuous pressure only. The patient does all the breathing.'},
  APRV:{n:'APRV (airway pressure release)', k:['Phigh', 'Plow', 'Thigh', 'Tlow', 'FiO2'], d:'Long high pressure (keeps alveoli open) with short releases that let CO2 out. The patient can breathe throughout.'},
};
export const KNOBS = {
  VT:{l:'Tidal volume', u:'mL', min:200, max:1000, st:10}, RR:{l:'Rate', u:'/min', min:4, max:40, st:1}, PEEP:{l:'PEEP', u:'cmH2O', min:0, max:24, st:1},
  FiO2:{l:'FiO2', u:'%', min:21, max:100, st:5}, Flow:{l:'Peak flow', u:'L/min', min:20, max:100, st:5}, Pause:{l:'Insp pause', u:'s', min:0, max:1, st:0.1},
  Trig:{l:'Flow trigger', u:'L/min', min:1, max:10, st:1}, Plim:{l:'High P alarm', u:'cmH2O', min:20, max:100, st:1}, Pinsp:{l:'Pinsp (above PEEP)', u:'cmH2O', min:5, max:40, st:1},
  Ti:{l:'Insp time', u:'s', min:0.4, max:2.5, st:0.1}, Rise:{l:'Rise time', u:'s', min:0.05, max:0.4, st:0.05}, PS:{l:'Pressure support', u:'cmH2O', min:0, max:25, st:1},
  Esens:{l:'Cycle-off', u:'% peak', min:5, max:70, st:5}, Phigh:{l:'P high', u:'cmH2O', min:10, max:35, st:1}, Plow:{l:'P low', u:'cmH2O', min:0, max:10, st:1},
  Thigh:{l:'T high', u:'s', min:2, max:8, st:0.5}, Tlow:{l:'T low', u:'s', min:0.2, max:1.5, st:0.1},
};
export function baseVent() {
  return {mode:'VC', VT:450, RR:16, PEEP:5, FiO2:50, Flow:60, Pause:0, Trig:2, Plim:40, Pinsp:15, Ti:0.9, Rise:0.1, PS:8, Esens:25,
    Phigh:28, Plow:0, Thigh:5, Tlow:0.5, decel:false};
}
// oxygen and support devices before intubation
export const DEVICES = {
  ra:{n:'Room air', fio2:() => 0.21},
  nc:{n:'Nasal cannula', set:{L:[1, 6, 1, 'L/min']}, fio2:(d, ve) => clamp(0.21 + 0.04 * d.L * clamp(8 / Math.max(ve, 4), 0.6, 1.1), 0.21, 0.45)},
  venturi:{n:'Venturi mask', set:{F:[24, 50, 4, '%']}, fio2:d => d.F / 100},
  nrb:{n:'Non-rebreather', set:{L:[10, 15, 1, 'L/min']}, fio2:(d, ve) => clamp(0.6 + 0.02 * (d.L - 10) - 0.01 * Math.max(0, ve - 10), 0.5, 0.8)},
  hfnc:{n:'High-flow nasal cannula', set:{L:[20, 60, 5, 'L/min'], F:[30, 100, 5, '%']}, fio2:(d, ve) => clamp(d.F / 100 - 0.004 * Math.max(0, ve * 3 - d.L), 0.21, 1), peep:d => d.L / 20},
  niv:{n:'BiPAP (non-invasive)', set:{IPAP:[8, 25, 1, 'cmH2O'], EPAP:[4, 12, 1, 'cmH2O'], F:[30, 100, 5, '%']}, fio2:d => d.F / 100},
  bvm:{n:'Bag-valve-mask, 100% O2', fio2:() => 0.95},
  vent:{n:'Ventilator', fio2:(d, ve, V) => V.FiO2 / 100},
};

// ---------------------------------------------------------------- simulation state
export const Sx = {
  t:0, pat:basePatient(), vent:baseVent(), dev:'ra', devSet:{L:2, F:40, IPAP:12, EPAP:6},
  intubated:false, ett:{pos:'trach', depth:23, cuff:1, size:7.5, obst:0, kink:0}, trach:false, disconnected:false, o2fail:false,
  // breath machine
  V:0, Q:0, Paw:0, Pmus:0, phase:'exp', tPhase:0, tLast:0, breathType:'', curP:0, peakQ:0, vtAcc:0, vtiLast:0, vteLast:0, vteAcc:0,
  hold:null, holdRes:null, effT:0, effPeriod:4.3, effA:4.5, effTi:1.6, Pprvc:15, aprvHigh:true, missed:0, double:0, trigCount:0,
  apneaT:0, backup:false, ptRun:0, missedT:[], doubleT:[], autoT:[], tEndInsp:-9, effHad:false, effPk:'', effJit:1, coughT:-9, pushT:-9, revT:-9, lastQart:0, lastBreaths:[], peakLast:0, pplatEst:0, peepTot:0, eeFlow:0,
  // gas exchange
  PaCO2:40, PaO2:95, SaO2:0.97, SpO2:97, pH:7.4, HCO3:24, EtCO2:37, CaO2:19, CvO2:14, Shunt:0.03, VDVT:0.28, VE:7, VA:5, FiO2:0.21,
  HR:78, SBP:126, DBP:72, MAP:90, CO:5.2, RRtot:14, Tc:37, lact:1, arrest:false, distress:0, Pmean:5, PEEPi:0,
  wave:{P:[], F:[], V:[], E:[], loop:[], loopPrev:[]}, alarms:[], events:[], log:[],
};
export function resetSim(pat, opts = {}) {
  Object.assign(Sx, {pat, vent:Object.assign(baseVent(), opts.vent || {}), dev:opts.dev || 'ra', devSet:Object.assign({L:2, F:40, IPAP:12, EPAP:6}, opts.devSet || {}),
    intubated:!!opts.intubated, ett:Object.assign({pos:'trach', depth:23, cuff:1, size:7.5, obst:0, kink:0}, opts.ett || {}), trach:!!opts.trach,
    disconnected:false, o2fail:false, V:0, Q:0, phase:'exp', tPhase:0, tLast:0, hold:null, holdRes:null, missed:0, double:0, Pprvc:Math.max(8, (opts.vent?.Pinsp) || 15), apneaT:0, backup:false, ptRun:0, missedT:[], doubleT:[], autoT:[], tEndInsp:-9, coughT:-9, pushT:-9, revT:-9, offT:-99,
    lastBreaths:[], peakLast:0, arrest:false, alarms:[], events:[], log:[], o2tgt:null});
  if (Sx.intubated) Sx.dev = 'vent'; Sx.tStart = Sx.t;
  const g = opts.gas || {};
  Sx.PaCO2 = g.PaCO2 ?? 40; Sx.PaO2 = g.PaO2 ?? 90; Sx.HCO3 = pat.HCO3; Sx.lact = pat.lact; Sx.HR = pat.HR0; Sx.MAP = pat.MAP0; Sx.SBP = pat.SBP0;
  Sx.V = Sx.endExpV = restV(); Sx.effA = 4.5; Sx.held = 0; Sx.holdNext = null; Sx.rec0 = recNow();
  for (const k of ['P', 'F', 'V', 'E', 'I']) Sx.wave[k] = []; Sx.wave.n = 0;
  Sx.wave.loop = []; Sx.wave.loopPrev = []; Sx.wave.miss = [];
  gasStep(30, true);
}
export const onVent = () => Sx.dev === 'vent' && Sx.intubated;
function peepNow() {
  if (Sx.disconnected) return 0;
  if (onVent()) return Sx.vent.mode === 'APRV' ? Sx.vent.Plow : Sx.vent.PEEP;
  if (Sx.dev === 'niv') return Sx.devSet.EPAP;
  if (Sx.dev === 'hfnc') return DEVICES.hfnc.peep(Sx.devSet);
  if (Sx.dev === 'bvm') return 5;
  return 0;
}
export function fio2Now() {
  if (Sx.o2fail) return 0.21;
  const ve = Sx.VEgas || 8, d = DEVICES[Sx.dev];
  if (onVent() && (Sx.disconnected || Sx.ett.pos === 'out' || Sx.ett.pos === 'eso')) return 0.21;
  return d.fio2(Sx.devSet, ve, Sx.vent);
}
// total resistance seen at the airway opening
function resist(insp) {
  const p = Sx.pat; let r = insp ? p.R : p.Rexp;
  if (Sx.intubated) { r += 5 * Math.pow(8 / Sx.ett.size, 4.5) * 0.6; r += Sx.ett.obst * 45 + Sx.ett.kink * 60; }
  if (!insp && p.flowLim > 0) r *= 1 + p.flowLim * clamp((Sx.V - peepNow() * p.C) / 0.5, 0, 1) * 0 + p.flowLim * 0.6;
  r *= 1 + 2.4 * p.upper * (insp ? 1 : 0.5);
  if (Sx.intubated) { const B = BX(); r += B.bite * B.biteOn * 90 + B.secr * 9; }
  return r;
}
// compliance: stiffer when overdistended (above ~2 L above relaxation) or when the lung is collapsed
function compliance(V = Sx.V) {
  const p = Sx.pat; let c = p.C;
  const over = V - 1.6; if (over > 0) c *= 1 / (1 + over * 1.6);
  if (p.tension > 0) c *= 1 - 0.55 * p.tension;
  if (onVent() && Sx.ett.pos === 'R') c *= 0.58;   // the whole breath goes into one lung
  return Math.max(0.008, c);
}
const restV = () => peepNow() * compliance(0);   // what the lungs hold at the end of a full breath out: PEEP keeps this much inside, less when they are stiff
// behaviour modifiers from the chosen patient scenario (behave.js fills Sx.bx); defaults = calm, in sync
export const BX0 = {drive:1, rr:1, ti:0, amp:1, pexp:0, irr:0, fight:0, cough:0, bite:0, biteOn:0, secr:0, rev:0, auto:0};
const BX = () => Sx.bx || BX0;
// sedation that actually depresses breathing: dexmedetomidine and ketamine sedate without stopping the drive
const respSed = () => Sx.pat.respSed ?? Sx.pat.sedation;
const breathing = () => !Sx.arrest && !Sx.pat.paralysed && Sx.pat.drive * (1 - 0.85 * respSed()) * BX().drive > 0.05;

// ---------------------------------------------------------------- the breath machine (called every frame with real dt)
export function step(dt) {
  const p = Sx.pat, v = Sx.vent; Sx.t += dt;
  // ---- patient effort (muscle pressure)
  const D = effDrive();
  const B = BX();
  // opioids slow the rate more than they shrink each breath (Sx.medRate from drips.js)
  Sx.effPeriod = 60 / clamp(p.RR0 * Math.pow(D, 0.8) * B.rr * (Sx.medRate ?? 1), 3, p.kid ? 90 : 50) * Sx.effJit;
  Sx.effTi = Math.min(1.8, Sx.effPeriod * clamp(B.ti || p.Tifrac, 0.25, 0.6));   // neural inspiratory time rarely exceeds 1.5-1.8 s
  Sx.effA = breathing() ? p.A0 * Math.pow(D, 0.45) * B.amp * (1 - 0.7 * p.weak) * (1 - 0.6 * p.fatigue) : 0;
  Sx.effT += dt;
  if (Sx.effT > Sx.effPeriod) {   // a new neural breath: was the last effort answered by the ventilator?
    if (onVent() && !Sx.effHad && Sx.effPk === 'exp' && Sx.effA > 1.5) { Sx.missed++; Sx.missedT.push(Sx.t); const ms = Sx.wave.miss ||= []; ms.push(Sx.effN); if (ms.length > 30) ms.shift(); }
    Sx.effT -= Sx.effPeriod; Sx.effHad = false; Sx.effPk = ''; Sx.effJit = 1 + B.irr * (Math.random() - 0.5) * 0.9;
  }
  if (!Sx.effPk && Sx.effT > Sx.effTi * 0.4) { Sx.effPk = Sx.phase; Sx.effN = Sx.wave.n || 0; }
  Sx.Pmus = Sx.effT < Sx.effTi ? Sx.effA * Math.sin(Math.PI * Sx.effT / Sx.effTi) : 0;
  const muscles = !Sx.arrest && !p.paralysed;
  // active expiration: abdominal muscles push air out (forced exhalation, fighting, late cycling in COPD)
  if (muscles && B.pexp > 0 && Sx.effA > 0 && Sx.effT >= Sx.effTi) { const te = Sx.effPeriod - Sx.effTi, x = (Sx.effT - Sx.effTi) / Math.max(0.3, te * 0.6); if (x < 1) Sx.Pmus -= B.pexp * Math.sin(Math.PI * x); }
  // fighting: sudden pushes against the breath; coughs: quick gasp then an explosive push (40-100 cmH2O in real coughs)
  if (muscles && B.fight > 0 && Sx.t - Sx.pushT > 1.2 && Math.random() < dt * 0.45 * B.fight) Sx.pushT = Sx.t;
  if (muscles && Sx.t - Sx.pushT < 0.5) Sx.Pmus -= 18 * B.fight * Math.sin(Math.PI * (Sx.t - Sx.pushT) / 0.5);
  if (muscles && B.cough > 0 && Sx.t - Sx.coughT > 3 && Math.random() < dt * B.cough / 20) Sx.coughT = Sx.t;
  if (muscles && Sx.t - Sx.coughT < 0.75) { const x = Sx.t - Sx.coughT; Sx.Pmus += x < 0.3 ? 9 * Math.sin(Math.PI * x / 0.3) : -45 * Math.min(1, B.cough) * Math.sin(Math.PI * (x - 0.3) / 0.45); }
  // reverse triggering: a ventilator breath entrains a reflex diaphragm contraction part-way through it (deep sedation, ARDS)
  if (muscles && Sx.t - Sx.revT > 0 && Sx.t - Sx.revT < 0.9) Sx.Pmus += 9 * B.rev * Math.sin(Math.PI * (Sx.t - Sx.revT) / 0.9);
  if (p.upper > 0.6 && !Sx.intubated) Sx.Pmus *= 1;   // obstructed upper airway: big efforts, small flows (through resistance)
  const peep = peepNow(); const C = compliance();
  let paw = peep, q;
  Sx.tPhase += dt;
  const support = onVent() && !Sx.disconnected ? 'vent' : (Sx.dev === 'niv' ? 'niv' : 'none');
  // ---- holds
  if (Sx.hold) {
    Sx.hold.t += dt;
    if (Sx.hold.kind === 'insp' && Sx.phase === 'insp' && Sx.hold.armed) { Sx.Q = 0; paw = Sx.V / C - Sx.Pmus * 0.2; Sx.Paw = paw; Sx.hold.p = paw; if ((Sx.recN = (Sx.recN || 0) + 1) % 2 === 0) record(dt * 2); if (Sx.hold.t > 1.6) endHold(); return; }
    if (Sx.hold.kind === 'exp' && Sx.phase === 'exp' && Sx.hold.armed) { Sx.Q = 0; paw = Sx.V / C; Sx.Paw = paw; Sx.hold.p = paw; if ((Sx.recN = (Sx.recN || 0) + 1) % 2 === 0) record(dt * 2); if (Sx.hold.t > 2.5) endHold(); return; }
    if (Sx.hold.t > 25) Sx.hold = null;
  }
  if (support === 'vent') {
    // apnoea backup: in spontaneous modes, 20 s without a breath switches to volume control breaths until the patient
    // triggers again (most ventilators return after 2 patient-triggered breaths in a row)
    const mode = Sx.backup ? 'VC' : v.mode;
    const mand = 60 / (Sx.backup ? Math.max(v.RR, 12) : v.RR), since = Sx.t - Sx.tLast;
    if (Sx.phase === 'exp') {
      // trigger: patient effort makes inspiratory flow above the trigger, or the timer runs out
      // auto-triggering: a leak or the heartbeat shaking the circuit makes flow that the ventilator mistakes for effort
      const qArt = B.auto > 0 ? B.auto * 3.4 * Math.max(0, Math.sin(2 * Math.PI * Sx.HR / 60 * Sx.t)) + B.auto * 1.2 : 0;
      const qPat = (peep - Sx.V / C + Sx.Pmus) / resist(true);
      const canTrig = Sx.tPhase > 0.25 && mode !== 'APRV';
      let start = null;
      if (canTrig && qPat * 60 > v.Trig && Sx.Pmus > 0.5) start = 'pt';
      else if (qArt > 0 && canTrig && Sx.tPhase > 0.8 && qPat * 60 + qArt > v.Trig) { start = 'pt'; Sx.autoT.push(Sx.t); }
      else if (mode !== 'PS' && mode !== 'CPAP' && mode !== 'APRV' && since >= mand) start = 'time';
      // expiratory hold: the valve closes when the next breath is due, so what is left is the pressure at the end of breathing out
      if (start && Sx.hold?.kind === 'exp' && !Sx.hold.armed) { Sx.hold.armed = true; Sx.hold.t = 0; start = null; }
      if ((mode === 'PS' || mode === 'CPAP') && !start && since > 20) { start = 'time'; Sx.backup = true; Sx.ptRun = 0; alarm('Apnea: backup ventilation started', 'hi'); beginBreath('time', 'VC', since, mand); }
      else if (start) beginBreath(start, mode, since, mand);
      if (start === 'pt') { Sx.effHad = true; Sx.ptRun++; if (Sx.backup && Sx.ptRun >= 2 && v.mode !== 'VC') { Sx.backup = false; alarm('Patient breathing again: backup ended', 'med'); } }
      else if (start === 'time') { Sx.ptRun = 0; if (B.rev > 0) Sx.revT = Sx.t + 0.35 + 0.2 * Math.random(); }
    } else if (Sx.Pmus > 1) Sx.effHad = true;  // effort during a machine breath is not a missed trigger
    if (Sx.backup) alarm('Apnea backup ventilation (VC ' + Math.max(v.RR, 12) + '/min)', 'hi');
    if (mode === 'APRV') {
      const T = Sx.aprvHigh ? v.Thigh : v.Tlow;
      if (Sx.tPhase > T) { Sx.aprvHigh = !Sx.aprvHigh; Sx.tPhase = 0; if (Sx.aprvHigh) { closeBreath(); Sx.tLast = Sx.t; } }
      paw = Sx.aprvHigh ? v.Phigh : v.Plow; Sx.phase = Sx.aprvHigh ? 'insp' : 'exp';
      q = (paw - Sx.V / C + Sx.Pmus) / resist(paw > Sx.V / C);
    } else if (Sx.phase === 'insp') {
      const bt = Sx.breathType;
      if (bt === 'VC') {
        const fpk = v.Flow / 60, Ti = (v.VT / 1000) / (v.decel ? fpk * 0.6 : fpk);
        if (Sx.tPhase < Ti) { q = v.decel ? fpk * (1 - 0.8 * Sx.tPhase / Ti) : fpk; paw = Sx.V / C + resist(true) * q - Sx.Pmus + peep * 0; }
        else if (Sx.tPhase < Ti + v.Pause) { q = 0; paw = Sx.V / C - Sx.Pmus * 0.3; Sx.pplatEst = paw; }
        else { endInsp(); q = 0; paw = Sx.hold?.armed ? Sx.V / C : peep; }
        paw = Math.max(paw, peep - 15);
        if (paw > v.Plim) { alarm('High pressure limit: breath cut short', 'hi'); endInsp(); paw = v.Plim + 1; }
      } else {
        // pressure breaths (PC, PRVC, PS, SIMV-spont, CPAP-spont)
        const tgt = bt === 'PC' ? v.Pinsp : bt === 'PRVC' ? Sx.Pprvc : (bt === 'PS' ? v.PS : 0);
        const rise = Math.min(1, Sx.tPhase / Math.max(0.03, v.Rise));
        paw = peep + tgt * rise;
        if (Sx.Pmus < -2) paw += -Sx.Pmus * 0.35;   // the valve cannot relieve a sudden push at once: pressure spike
        q = (paw - Sx.V / C + Sx.Pmus) / resist(true);
        Sx.peakQ = Math.max(Sx.peakQ, q);
        const timed = bt === 'PC' || bt === 'PRVC';
        if (timed && Sx.tPhase >= v.Ti) { endInsp(); }
        else if (!timed && Sx.tPhase > 0.15 && (q < Sx.peakQ * v.Esens / 100 || Sx.tPhase > 3)) { endInsp(); }
        if (paw > v.Plim) { alarm('High pressure limit: breath cut short', 'hi'); endInsp(); paw = v.Plim + 1; }
      }
    } else {
      // p.fall: airways that collapse on the way out, as in emphysema, work like a waterfall: air leaves only down to this pressure, and PEEP below it changes nothing
      const pa = Sx.V / C - Sx.Pmus, edge = Math.max(peep, p.fall || 0);
      paw = peep; q = pa >= edge ? (edge - pa) / resist(false) : pa < peep ? (peep - pa) / resist(true) : 0;
      if (B.secr > 0 && q < -0.05) q += B.secr * 0.07 * Math.sin(2 * Math.PI * 11 * Sx.t);   // secretions: saw-tooth flow
      if (B.auto > 0 && Math.abs(q) < 0.15) q += B.auto * 0.04 * Math.sin(2 * Math.PI * Sx.HR / 60 * Sx.t); // cardiac oscillation
    }
  } else if (support === 'niv') {
    // BiPAP: spontaneous breaths triggered by effort get IPAP, with a backup rate of 10
    const since = Sx.t - Sx.tLast;
    if (Sx.phase === 'exp') {
      const qPat = (peep - Sx.V / C + Sx.Pmus) / resist(true);
      if ((Sx.tPhase > 0.35 && qPat * 60 > 3 && Sx.Pmus > 0.5) || since > 6) { closeBreath(); Sx.phase = 'insp'; Sx.tPhase = 0; Sx.tLast = Sx.t; Sx.breathType = 'NIV'; Sx.peakQ = 0; Sx.vtAcc = 0; }
    }
    if (Sx.phase === 'insp') {
      paw = peep + (Sx.devSet.IPAP - Sx.devSet.EPAP) * Math.min(1, Sx.tPhase / 0.15); q = (paw - Sx.V / C + Sx.Pmus) / resist(true);
      Sx.peakQ = Math.max(Sx.peakQ, q);
      if (Sx.tPhase > 0.2 && (q < Sx.peakQ * 0.3 || Sx.tPhase > 1.8)) { Sx.phase = 'exp'; Sx.tPhase = 0; Sx.vtiLast = Sx.vtAcc; }
    } else { paw = peep; q = (peep - Sx.V / C + Sx.Pmus) / resist(q > 0); }
  } else {
    // unsupported spontaneous breathing (room air, cannula, mask, HFNC adds a little PEEP)
    q = (peep - Sx.V / C + Sx.Pmus) / resist(Sx.Pmus > 0.2);
    const ph = Sx.Pmus > 0.05 ? 'insp' : 'exp';
    if (ph === 'insp' && Sx.phase !== 'insp') { closeBreath(); Sx.tLast = Sx.t; Sx.vtAcc = 0; Sx.tPhase = 0; Sx.breathType = 'spont'; }
    if (ph === 'exp' && Sx.phase === 'insp') { Sx.vtiLast = Sx.vtAcc; Sx.tPhase = 0; }
    Sx.phase = ph;
    if (Sx.dev === 'bvm') { // bagging: rescuer gives ~10/min breaths of ~500 mL
      const bt = (Sx.t % 6); if (bt < 1) { q = 0.5; paw = Sx.V / C + resist(true) * q; } }
  }
  // airway opening: disconnected or displaced tube means no gas reaches the lungs from the ventilator
  if (onVent() && (Sx.ett.pos === 'out' || Sx.ett.pos === 'eso')) {
    const qv = q; q = (0 - Sx.V / C + Sx.Pmus) / (resist(false) + 30);   // only weak spontaneous breaths around the tube
    Sx.ghostQ = qv; if (Sx.phase === 'insp') paw = Math.min(paw, peep + 4 + 0.4 * (paw - peep) * 0.2);
  } else Sx.ghostQ = 0;
  if (Sx.disconnected && onVent()) { paw = 0; q = (0 - Sx.V / C + Sx.Pmus) / resist(false); }
  // flow limit: physical safety
  q = clamp(q, -3, 3);
  Sx.Q = q; Sx.Paw = paw;
  Sx.V = Math.max(0, Sx.V + q * dt);
  if (q > 0) Sx.vtAcc += q * dt; else Sx.vteAcc += -q * dt;
  Sx.peakLast = Math.max(Sx.peakLast, paw);
  if ((Sx.recN = (Sx.recN || 0) + 1) % 2 === 0) record(dt * 2);
}
function beginBreath(start, mode, since, mand) {
  closeBreath();
  let type = mode;
  if (mode === 'SIMV') type = (start === 'time' || since > mand * 0.6) ? 'VC' : 'PS';
  if (mode === 'PS' || mode === 'CPAP') type = mode === 'PS' ? 'PS' : 'CPAPs';
  // CPAP: no pressure support, the patient's own effort sets the flow
  // double triggering / breath stacking: the patient is still pulling as the last breath ends, so a second breath
  // starts before any real exhalation
  if (start === 'pt' && Sx.t - Sx.tEndInsp < 0.7 && Sx.V - restV() > 0.15) { Sx.double++; Sx.doubleT.push(Sx.t); }
  Sx.breathType = type; Sx.phase = 'insp'; Sx.tPhase = 0; Sx.tLast = Sx.t; Sx.peakQ = 0; Sx.vtAcc = 0; Sx.trig = start;
}
function endInsp() {
  // inspiratory hold: the whole breath has gone in, now the valve stays shut and the air stands still
  const h = Sx.hold; if (h?.kind === 'insp' && h.armedNext) { h.armedNext = false; h.armed = true; h.t = 0; return; }
  Sx.tEndInsp = Sx.t; Sx.phase = 'exp'; Sx.tPhase = 0; Sx.vtiLast = Sx.vtAcc; Sx.vteAcc = 0;
}
function closeBreath() {
  // a breath ends when the next begins: book-keep VTe, end-expiratory flow (auto-PEEP sign), PRVC adaptation
  Sx.endExpV = Sx.V;
  if (Sx.tLast > 0) {
    const vte = Sx.vteAcc, vti = Sx.vtiLast || Sx.vtAcc;
    const eff = onVent() && (Sx.ett.pos === 'out' || Sx.ett.pos === 'eso') ? 0 : 1;
    const leak = onVent() ? (1 - 0.4 * (1 - Sx.ett.cuff) * (Sx.ett.cuff > 0.05 ? 1.5 : 1) * (1 - Math.min(1, Sx.pat.upper * 1.55))) : 1;   // an empty balloon lets a part of the breath out beside the tube, unless a swollen lining closes the gap
    Sx.vteLast = vte * eff * leak; Sx.vtiShown = vti;
    Sx.eeFlow = Sx.Q;
    Sx.lastBreaths.push({t:Sx.t, vt:vte * eff, vti, type:Sx.breathType, peak:Sx.peakLast, held:Sx.held || 0});
    while (Sx.lastBreaths.length && Sx.t - Sx.lastBreaths[0].t > 30) Sx.lastBreaths.shift();
    if (Sx.breathType === 'PRVC') { const err = Sx.vent.VT / 1000 - vte; Sx.Pprvc = clamp(Sx.Pprvc + clamp(err / Math.max(compliance(), 0.01), -3, 3), 5, Sx.vent.Plim - Sx.vent.PEEP - 5); }
    Sx.ppeak = Sx.peakLast; Sx.peakLast = 0;
    Sx.wave.loopPrev = Sx.wave.loop; Sx.wave.loop = [];
  }
  Sx.vteAcc = 0;
}
export function hold(kind) {
  if (!onVent()) return false;
  if (Sx.hold?.armed) { Sx.holdNext = Sx.hold.kind === kind ? null : kind; return true; }   // one hold at a time: the other kind follows, a second tap on the same key changes nothing
  if (Sx.hold?.kind === kind) return true;
  Sx.hold = {kind, t:0, armed:false, armedNext:kind === 'insp', p:0};
  return true;
}
// a measured pressure belongs to the settings it was measured with: after a change it has to be measured again
const setNow = () => { const v = Sx.vent; return [v.mode, v.VT, v.RR, v.PEEP, v.Pinsp, v.PS, v.Ti, v.Flow, v.Pause].join(); };
function endHold() {
  const h = Sx.hold, was = Sx.holdRes?.set === setNow() ? Sx.holdRes : {}; Sx.hold = null;
  Sx.holdRes = Object.assign(was, h.kind === 'insp' ? {pplat:h.p, at:Sx.t} : {peepTot:h.p, at2:Sx.t}, {set:setNow()});
  Sx.held = (Sx.held || 0) + h.t; if (h.kind === 'insp') { Sx.tLast += h.t; endInsp(); }   // the next breath waits as long as the hold took: breathing out is not cut short, and the rate is counted without it
  const nx = Sx.holdNext; Sx.holdNext = null; if (nx) hold(nx);
}
function record(dt) {
  const w = Sx.wave, n = 800; w.n = (w.n || 0) + 1; (w.I ||= []).push(Sx.phase !== 'insp' || Sx.hold?.armed && Sx.hold.kind === 'exp' ? 0 : onVent() && Sx.trig === 'pt' ? 2 : 1); if (w.I.length > n) w.I.shift();   // n: how many values there have been; I: breath in, 1 started by the ventilator, 2 by the patient
  w.P.push(Sx.Paw); w.F.push(Sx.Q * 60); w.V.push(Math.max(0, Sx.V - restV()) * 1000); w.E.push(Sx.capno ?? 0);
  if (w.P.length > n) { w.P.shift(); w.F.shift(); w.V.shift(); } if (w.E.length > 600) w.E.shift();
  w.loop.push([Sx.Paw, Sx.Q * 60, Math.max(0, Sx.V - restV()) * 1000]);
  if (w.loop.length > 600) w.loop.shift();
  // capnogram: CO2 at the airway opening; rises in expiration with a slope set by airway obstruction
  const et = Sx.EtCO2;
  if (Sx.phase === 'exp' && Sx.Q < -0.02) { Sx.expT = (Sx.expT || 0) + dt; const slope = 0.12 + 0.5 * clamp(Sx.pat.Rexp / 30, 0, 1); const up = 1 - Math.exp(-Sx.expT / slope);
    Sx.capno = et * up * (0.85 + 0.15 * clamp(Sx.expT / (slope * 4), 0, 1)) / (1.0); }
  else if (Sx.Q > 0.02 || Sx.phase === 'insp') { Sx.expT = 0; Sx.capno = Math.max(0, (Sx.capno || 0) - dt * 300); }
  else Sx.capno = Sx.capno || 0;
  if (onVent() && (Sx.ett.pos === 'eso' || Sx.ett.pos === 'out')) Sx.capno = Math.max(0, (Sx.capno || 0) - dt * 60);
  if (Sx.arrest && !Sx.cpr) Sx.capno = Math.max(0, (Sx.capno || 0) - dt * 30);
}
const alarmsNow = new Map();
export function alarm(msg, lvl = 'med') { alarmsNow.set(msg, {lvl, t:Sx.t}); }

// ---------------------------------------------------------------- slow loop: drive, gas exchange, circulation
function effDrive() {
  const p = Sx.pat;
  if (!breathing()) return 0;
  const B = BX(); let d = p.drive * (1 - 0.85 * respSed()) * B.drive;
  // chemoreceptors: CO2 is the main stimulus; hypoxaemia adds below ~60 mmHg; acidaemia adds
  const dc = Sx.PaCO2 - p.co2set;
  // awake (behavioural) drive from pain, fear or air hunger keeps going even when the CO2 is low
  const wake = (0.5 * Math.max(0, B.drive - 1) + 0.3 * p.pain + 0.3 * p.anxiety) * (1 - respSed());
  d *= dc < 0 ? Math.max(0.03 + wake, 1 + 0.075 * dc) : 1 + (p.hypoxicDrive ? 0.02 : 0.06) * (p.co2gain ?? 1) * Math.min(dc, 40);   // below the CO2 set point drive falls toward apnoea
  d *= 1 + (p.hypoxicDrive ? 0.06 : 0.03) * clamp(60 - Sx.PaO2, 0, 40) + 4 * clamp(7.36 - Sx.pH, 0, 0.4) * (Sx.PaCO2 < p.co2set + 5 ? 1 : 0.3);
  d *= 1 + 0.35 * p.pain + 0.3 * p.anxiety;
  if (Sx.PaCO2 > 90) d *= clamp(1 - (Sx.PaCO2 - 90) / 40, 0.2, 1);   // CO2 narcosis
  return clamp(d, 0, 4);
}
// oxygen dissociation (Severinghaus) and its inverse
export function sat(po2) { po2 = Math.max(po2, 1); return 1 / (23400 / (po2 * po2 * po2 + 150 * po2) + 1); }
// arterial PO2 that carries a given O2 content (bound + dissolved)
function po2FromContent(Ca, Hb, avail) { let lo = 1, hi = 700; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (1.34 * Hb * sat(m) * avail + 0.003 * m < Ca) lo = m; else hi = m; } return (lo + hi) / 2; }

// "Titrate O2 to SpO2 88-92%" is a real titration, not one fixed setting: the oxygen is trimmed a little at a time
// toward the target band, so a patient who drops too low gets some back (2026-12-26).
function titrateO2(dtPhys) {
  const g = Sx.o2tgt; if (!g || Sx.arrest || !(Sx.SpO2 > 0)) return;
  const s = Sx.SpO2, k = dtPhys * (s < g[0] - 6 ? 1.6 : 0.5);   // well below target: catch up faster
  if (s >= g[0] && s <= g[1]) return;
  const up = s < g[0], d = Sx.devSet;
  if (Sx.dev === 'nc') d.L = clamp((d.L || 2) + (up ? 1 : -0.6) * k, 0.5, 6);
  else if (Sx.dev === 'venturi') d.F = clamp((d.F || 28) + (up ? 4 : -2) * k, 24, 60);
  else if (Sx.dev === 'hfnc' || Sx.dev === 'niv') d.F = clamp((d.F || 40) + (up ? 6 : -3) * k, 21, 100);
  else if (onVent()) Sx.vent.FiO2 = clamp((Sx.vent.FiO2 || 40) + (up ? 6 : -3) * k, 21, 100);
}
export function gasStep(dtPhys, settle) {
  const p = Sx.pat, idle = /^(PS|CPAP)$/.test(Sx.vent.mode) && !Sx.backup && Sx.t - Sx.tLast > 10, off = (Sx.disconnected || idle) && onVent() && !settle; if (off) { dtPhys /= GT; Sx.offT = Sx.t; }   // a minute off the ventilator, or a pause in the breathing, is shown as it is, not in fast motion
  titrateO2(dtPhys);
  // minute and alveolar ventilation from the breaths actually delivered over the last 30 s
  const bs = Sx.lastBreaths.filter(b => Sx.t - b.t < 30);
  const since = Sx.t - (Sx.offT ?? -99), byClock = onVent() && /^(VC|PC|PRVC|SIMV)$/.test(Sx.vent.mode), back = !off && !settle && since < 45, early = p.now && !byClock && !off && Sx.t - (Sx.tStart ?? -99) < 32;   // back: just put back on the ventilator, too early to count breaths
  let VE = 0, VTavg = 0;
  if (bs.length >= 2 && !(back && byClock) && !early) { const span = Math.max(8, Sx.t - bs[0].t - (Sx.held || 0) + (bs[0].held || 0)); VE = bs.reduce((a, b) => a + b.vt, 0) / span * 60; VTavg = bs.reduce((a, b) => a + b.vt, 0) / bs.length; Sx.RRtot = bs.length / span * 60;
    const k = bs.length - 1, per = (bs[k].t - bs[0].t - (bs[k].held || 0) + (bs[0].held || 0)) / k; if (k > 1 && Sx.t - bs[k].t < per * 1.7) Sx.RRtot = 60 / per; }   // counted from breath to breath, so that 14 breaths show as 14
  else if (settle || early || back && (byClock || since < 15)) { const v = Sx.vent, set = byClock, [r0, v0] = p.now || [p.RR0, 0.5]; Sx.RRtot = set ? v.RR : r0; VTavg = set ? (v.mode === 'PC' ? v.Pinsp * compliance() : v.VT / 1000) : v0; VE = set ? VTavg * v.RR : p.now ? r0 * v0 : 7; }   // no breath yet, or just put back on: what the ventilator is set to
  else { VE = (Sx.VEgas ?? Sx.VE) * 0.9; Sx.RRtot = Sx.RRtot * 0.9; }
  if (Sx.dev === 'bvm') { VE = Math.max(VE, 5); VTavg = Math.max(VTavg, 0.5); }
  if (off) VE = VTavg = 0;   // no fresh air goes in, whatever the last breaths were
  Sx.VEgas = VE; Sx.VE = bs.length > 2 && Sx.dev !== 'bvm' ? VTavg * Sx.RRtot : VE; Sx.VTavg = VTavg;   // VE: what the screen shows
  const anat = 0.15 * (Sx.intubated ? 0.75 : 1) + (Sx.intubated ? 0.05 : 0);     // anatomical + circuit dead space (L)
  const meanP = Sx.Pmean = avg(Sx.wave.P.slice(-300));
  const pplat = estPplat();   // what the lung feels, measured or not
  const overd = clamp((pplat - 28) / 20, 0, 1);
  const lowCO = clamp((4.5 - Sx.CO) / 4, 0, 1);
  // in COPD, too much oxygen releases hypoxic vasoconstriction (more dead space) and the Haldane effect adds CO2
  const o2x = p.hypoxicDrive ? 0.14 * clamp((Sx.PaO2 - 75) / 120, 0, 1) : 0;
  const full = clamp((Sx.PEEPi || 0) / 16, 0, 1.6), trap = (p.trapDead || 0) * (full > 1 ? 1 + (full - 1) * 0.55 : full);   // trapped air presses on the capillaries: overfilled sacs get air but no blood
  const alvDead = clamp(p.alveolarDead + o2x + (p.trapDead ? 0.12 : 0.25) * overd + 0.35 * lowCO + trap, 0, 0.9); Sx.alvDead = alvDead;
  const fa = VTavg > 0.05 ? clamp(anat / VTavg, 0, 1) : 1;
  const vdvt = clamp(fa + (1 - fa) * alvDead, 0.15, 0.98);
  Sx.VDVT = vdvt;
  const VA = Math.max(0.05, VE * (1 - vdvt)); Sx.VA = VA;
  const VCO2 = p.VCO2 * (1 + 0.07 * (p.temp - 37)) * (1 + 0.25 * Sx.distress);
  const coTarget = clamp(0.863 * VCO2 / VA, 12, 160);
  const dtc = back ? dtPhys / GT / 5 : dtPhys;   // back on the ventilator: carbon dioxide needs minutes to change, so it waits until the lungs have found their new level
  const k = settle ? 1 : 1 - Math.exp(-dtc / 45);      // CO2 stores: ~45 s physiological time constant
  let dco2 = (coTarget - Sx.PaCO2) * k; if (!settle) dco2 = Math.min(dco2, dtc * 0.12);   // apnoea: CO2 climbs about 3 to 7 mmHg a minute
  Sx.PaCO2 += dco2;
  // oxygenation
  const FiO2 = Sx.FiO2 = fio2Now();
  // alveolar gas equation; with almost no ventilation the alveoli run out of oxygen instead
  const vaF = clamp((VE * (1 - 0.3)) / 2.5, 0, 1);
  let PAO2 = Math.max(0, (FiO2 * 713 - Sx.PaCO2 / 0.8 * (FiO2 > 0.6 ? 0.9 : 1)) * vaF + 35 * (1 - vaF) * (FiO2 > 0.8 && Sx.apnoeicOx ? 4 : 1));
  if (off && Sx.PAO2) PAO2 = Math.max(35, Sx.PAO2 - p.VO2 / (2500 + Sx.V * 1000) * 713 * dtPhys / 60);   // no breath goes in: the blood lives on what is left in the lungs
  Sx.PAO2 = PAO2;
  const peep = onVent() ? (Sx.vent.mode === 'APRV' ? meanP : Sx.vent.PEEP) : peepNow();
  const rec = sm(4, 16, peep);
  let shunt = p.shunt * (1 - p.recruit * rec) + p.recruit * p.shunt * 0.25 * clamp((5 - peep) / 5, 0, 1);
  shunt += (Sx.intubated && Sx.ett.pos === 'R' ? 0.32 : 0);
  if (p.tension > 0) shunt += 0.18 * p.tension;
  if (Sx.prone && p.ards) shunt *= 1 - 0.35 * (Sx.proneK || 0);
  shunt *= 1 - 0.25 * (Sx.hpvLoss ? -1 : 0);
  shunt = clamp(shunt, 0, 0.75); Sx.Shunt = shunt;
  const Hb = p.Hb, CO = Math.max(0.8, Sx.CO);
  const Sc = sat(PAO2), Cc = 1.34 * Hb * Sc * (1 - p.COHb - p.metHb) + 0.003 * PAO2;
  // low V/Q units: oxygen corrects them, shunt it cannot
  const PAlow = Math.max(25, 0.42 * PAO2 + 0.55 * (FiO2 - 0.21) * 713 * 0.5), Sl = sat(PAlow), Cl = 1.34 * Hb * Sl * (1 - p.COHb - p.metHb) + 0.003 * PAlow;
  let Ca = Sx.CaO2 || 19;
  for (let i = 0; i < 30; i++) { const Cv = Ca - p.VO2 / (CO * 10); Ca = (1 - shunt - p.vq) * Cc + p.vq * Cl + shunt * Math.max(2, Cv); }
  const Cv = Ca - p.VO2 / (CO * 10);
  const PaO2t = po2FromContent(Ca, Hb, 1 - p.COHb - p.metHb);
  const ko = settle ? 1 : 1 - Math.exp(-dtPhys / 12);
  Sx.PaO2 += (PaO2t - Sx.PaO2) * ko;
  Sx.SaO2 = sat(Sx.PaO2) * (1 - p.COHb - p.metHb);
  Sx.CaO2 = Ca; Sx.CvO2 = Cv;
  // pulse oximeter: reads carboxyhaemoglobin as oxyhaemoglobin (falsely normal in CO poisoning); methaemoglobin pulls it toward 85%
  let spo2 = sat(Sx.PaO2) * 100; if (p.COHb > 0) spo2 = sat(Sx.PaO2) * 100 * (1 - p.COHb) + p.COHb * 100; if (p.metHb > 0) spo2 = spo2 * (1 - Math.min(1, p.metHb * 3)) + 85 * Math.min(1, p.metHb * 3);
  if (Sx.arrest && !Sx.cpr) spo2 = NaN;
  Sx.SpO2 = isNaN(spo2) ? NaN : Math.round(clamp(spo2, 30, 100));
  // acid-base: acute buffering of CO2, lactate, slow renal compensation
  const tgtLact = clamp(p.lact + (Ca * CO * 10 < 450 ? (450 - Ca * CO * 10) / 60 : 0) + (Sx.MAP < (p.kid ? 36 : 60) ? ((p.kid ? 36 : 60) - Sx.MAP) / 8 : 0), 0.5, 15);
  Sx.lact += (tgtLact - Sx.lact) * (settle ? 1 : 1 - Math.exp(-dtPhys / 180));
  const hco3 = p.HCO3 + p.renal + 0.1 * (Sx.PaCO2 - 40) - (Sx.lact - p.lact) * 0.9;
  Sx.HCO3 = clamp(hco3, 3, 50);
  Sx.pH = 6.1 + Math.log10(Sx.HCO3 / (0.0307 * Sx.PaCO2));
  // end-tidal CO2: alveolar dead space and low cardiac output widen the gap
  Sx.EtCO2 = Math.max(0, Sx.PaCO2 * (1 - alvDead * 0.8) - 3 - 2 * (p.Rexp > 15 ? 1 : 0));
  if (VE < 0.3) Sx.EtCO2 *= 0.2;
  if (onVent() && (Sx.ett.pos === 'out' || Sx.ett.pos === 'eso' || Sx.disconnected)) Sx.EtCO2 = 0;
  if (Sx.arrest) Sx.EtCO2 = Sx.cpr ? Math.min(Sx.EtCO2, 14) : 0;
  // circulation: hypoxia and distress speed the heart; high intrathoracic pressure and tension reduce venous return
  const hyp = clamp(90 - Sx.SpO2 || 0, 0, 40);
  Sx.distress = clamp(((Sx.effA || 0) - p.A0 * 1.2) / (p.A0 * 2.2), 0, 1) * (breathing() ? 1 : 0);
  let hr = p.HR0 + hyp * 1.4 + 22 * Sx.distress + 14 * p.pain + 10 * p.anxiety + 0.25 * clamp(Sx.PaCO2 - 45, 0, 60) + 8 * (p.temp - 37);
  if (p.trapDead) hr += 0.9 * clamp((Sx.PEEPi || 0) - 4, 0, 16);   // a heart that cannot fill beats faster
  if (Sx.SpO2 < 65) hr -= (65 - Sx.SpO2) * 3.2;
  hr += (Sx.hrDrug || 0) + (Sx.medHR || 0);
  const autoP = Sx.PEEPi = Math.max(0, estAutoPeep());
  let map = p.MAP0 * p.vasoTone - p.preload * 1.1 * Math.max(0, meanP - 7) - 45 * p.tension - p.preload * 3.2 * autoP + (Sx.mapDrug || 0) + 6 * Sx.distress + 8 * p.pain + 4 * p.anxiety - 2 * p.sedation + (Sx.medMAP || 0);
  if (Sx.SpO2 < 60) map -= (60 - Sx.SpO2) * 1.5;
  map = clamp(map, p.kid ? 29 : 15, 160);
  Sx.HR += (clamp(hr, 25, p.kid ? 215 : 190) - Sx.HR) * (settle ? 1 : 1 - Math.exp(-dtPhys / 15));
  Sx.MAP += (map - Sx.MAP) * (settle ? 1 : 1 - Math.exp(-dtPhys / 10));
  const pp = p.PP * (Sx.MAP / 90) * (1 - 0.3 * p.tension);
  Sx.SBP = Math.round(Sx.MAP + pp * 0.66); Sx.DBP = Math.round(Sx.MAP - pp * 0.34);
  Sx.CO = clamp(p.CO0 * p.contract * Math.sqrt(Math.max(0.1, Sx.MAP / p.MAP0)) * (Sx.HR / p.HR0) ** 0.3, 0.6, 12);
  Sx.Tc = p.temp;
  // arrest from severe hypoxaemia or no blood pressure
  if (!Sx.arrest && ((Sx.SpO2 < 45 && Sx.HR < 40) || Sx.MAP < 28)) { Sx.arrest = true; Sx.events.push({t:Sx.t, kind:'arrest'}); }
  if (Sx.arrest) { Sx.HR = Sx.cpr ? 0 : 0; Sx.MAP = Sx.cpr ? 25 : 0; Sx.SBP = Sx.cpr ? 60 : 0; Sx.DBP = Sx.cpr ? 15 : 0; }
  alarmsEval();
}
function avg(a) { if (!a.length) return 0; let s = 0; for (const x of a) s += x; return s / a.length; }
export function estPplat() {
  if (!onVent()) return 0;
  const v = Sx.vent, C = compliance();
  if (v.mode === 'VC' || v.mode === 'SIMV') { const V = Math.max(Sx.endExpV || 0, v.PEEP * compliance(0)) + v.VT / 1000; return V / compliance(V); }   // the same as an inspiratory hold shows, also in lungs so full that they get stiff
  if (v.mode === 'APRV') return v.Phigh;
  return Math.min(v.PEEP + (v.mode === 'PS' ? v.PS : v.mode === 'PRVC' ? Sx.Pprvc : v.Pinsp), (Sx.vteLast || 0.4) / C + v.PEEP + estAutoPeep());
}
function estAutoPeep() {
  // end-expiratory alveolar pressure above set PEEP
  if (Sx.disconnected) return Math.max(0, Sx.V / compliance());   // off the ventilator: what has not come out yet
  return Math.max(0, Sx.endExpV !== undefined ? Sx.endExpV / compliance(Sx.endExpV) - peepNow() : 0);
}
export function measure() {
  const held = Sx.holdRes?.set === setNow() ? Sx.holdRes : null;
  return {Ppeak:Sx.ppeak || 0, Pmean:Sx.Pmean, VTe:Math.round((Sx.vteLast || 0) * 1000), VTi:Math.round((Sx.vtiShown || 0) * 1000), RR:Math.round(Sx.RRtot), VE:Sx.VE,
    PEEPi:Sx.PEEPi, eeFlow:Sx.eeFlow * 60, Pplat:held?.pplat, PEEPtot:held?.peepTot, missed:recent(Sx.missedT), double:recent(Sx.doubleT), auto:recent(Sx.autoT), backup:Sx.backup};
}
// events in the last minute of simulated breathing
function recent(a) { while (a.length && Sx.t - a[0] > 60) a.shift(); return a.length;
}
function alarmsEval() {
  const al = [];
  for (const [m, a] of alarmsNow) { if (Sx.t - a.t < 6) al.push({m, lvl:a.lvl}); else alarmsNow.delete(m); }
  const M = measure(), kd = Sx.pat.kid;
  if (onVent()) {
    if (Sx.disconnected) al.push({m:'Circuit disconnect / low pressure', lvl:'hi'});
    if (M.VTe < 0.6 * Sx.vent.VT && ['VC', 'SIMV', 'PRVC'].includes(Sx.vent.mode) || (M.VTe < 250 && Sx.vent.mode !== 'APRV')) al.push({m:'Low exhaled tidal volume', lvl:'hi'});
    if (Sx.VE < 3 && !kd) al.push({m:'Low minute volume', lvl:'hi'}); else if (Sx.VE > 18 && !kd) al.push({m:'High minute volume', lvl:'med'});
    if (Sx.RRtot > (kd ? 65 : 35)) al.push({m:'High respiratory rate', lvl:'med'});
    if (M.PEEPi > 2.5 || M.eeFlow < -8) al.push({m:'Flow not returning to zero: auto-PEEP', lvl:'med'});
    if (Sx.ett.cuff < 0.6) al.push({m:'Leak: VTe much lower than VTi', lvl:'med'});
    if (M.double >= 3) al.push({m:'Double triggering / breath stacking', lvl:'med'});
    if (Sx.ppeak > (Sx.vent.Plim - 2) && BX().bite * BX().biteOn > 0.3) al.push({m:'High pressure: tube being bitten', lvl:'hi'});
  }
  if (Sx.SpO2 < 88) al.push({m:'SpO2 ' + Sx.SpO2 + '%', lvl:Sx.SpO2 < 85 ? 'hi' : 'med'});
  if (Sx.MAP < (kd ? 36 : 65) && !Sx.arrest) al.push({m:'Low blood pressure', lvl:Sx.MAP < (kd ? 32 : 55) ? 'hi' : 'med'});
  if (Sx.HR > (kd ? 180 : 130)) al.push({m:'Tachycardia', lvl:'med'}); if (Sx.HR < (kd ? 80 : 45) && !Sx.arrest) al.push({m:'Bradycardia', lvl:'hi'});
  if (Sx.arrest) al.push({m:'NO PULSE: start CPR', lvl:'hi'});
  if (Sx.EtCO2 < 10 && onVent() && !Sx.arrest) al.push({m:'EtCO2 lost', lvl:'hi'});
  Sx.alarms = al;
}
// expose the instantaneous lung volume share for the 3D model (litres above end-expiration, each side)
// how much closed lung PEEP holds open, compared with the PEEP this patient came with, where the case says that it can be opened; and how far the open part is overstretched
const recNow = () => sm(4, 16, onVent() && Sx.vent.mode === 'APRV' ? Sx.Pmean : peepNow());
export function lungVolumes() {
  const p = Sx.pat, base = restV();
  const v = Math.max(0, Sx.V - base), dyn = Math.max(0, Sx.V - 0.45) * 0.0;
  let fr = p.fracR; if (onVent() && Sx.ett.pos === 'R') fr = 0.97;
  return {R:v * fr * 2, L:v * (1 - fr) * 2, base, insp:Sx.phase === 'insp' ? 1 : 0, ee:(Sx.endExpV || base),
    trap:p.trapDead && onVent() ? clamp((Sx.PEEPi || 0) / 16, 0, 1.25) : null, open:p.recruit ? p.recruit * (recNow() - (Sx.rec0 || 0)) : 0, over:p.ards && onVent() && !Sx.disconnected ? sm(29, 42, estPplat()) : 0};
}
