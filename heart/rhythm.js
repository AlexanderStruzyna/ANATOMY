// Rhythm engine: schedules beats for each rhythm, synthesises ECG leads, arterial, CVP, PA and pleth waveforms,
// and tells the 3D heart when the atria and ventricles contract. Waveforms are teaching approximations.

export const RHYTHMS = {
  nsr:{name:'Normal sinus rhythm', hr:75}, sbrady:{name:'Sinus bradycardia', hr:42}, stach:{name:'Sinus tachycardia', hr:128},
  af:{name:'Atrial fibrillation', hr:110}, flutter:{name:'Atrial flutter (2:1)', hr:150}, svt:{name:'SVT (AVNRT)', hr:180},
  junc:{name:'Junctional rhythm', hr:48},
  avb1:{name:'First-degree AV block', hr:70}, mob1:{name:'Second-degree AV block, Mobitz I (Wenckebach)', hr:80},
  mob2:{name:'Second-degree AV block, Mobitz II', hr:80}, chb:{name:'Third-degree (complete) heart block', hr:34},
  pvc:{name:'Sinus rhythm with PVCs', hr:80}, vt:{name:'Monomorphic ventricular tachycardia', hr:180},
  tdp:{name:'Torsades de pointes', hr:230}, vf:{name:'Ventricular fibrillation', hr:0}, asys:{name:'Asystole', hr:0},
  pea:{name:'PEA (organised rhythm, no pulse)', hr:70}, vpace:{name:'Ventricular paced rhythm', hr:70},
  vpacefail:{name:'Pacemaker failure to capture', hr:70},
  apace:{name:'Atrial paced rhythm (AAI)', hr:70}, ddd:{name:'Dual-chamber paced (DDD, AV sequential)', hr:70},
  biv:{name:'Biventricular paced (CRT)', hr:70}, undersense:{name:'Pacemaker failure to sense', hr:72},
  tcp:{name:'Transcutaneous pacing with capture', hr:70},
};
// rhythms that a pacemaker drives, and which chambers it paces (for the 3D lead tips and the device to show)
export const PACED = {vpace:{v:1}, vpacefail:{v:1}, apace:{a:1}, ddd:{a:1, v:1}, biv:{v:1, lv:1}, undersense:{v:1}, tcp:{v:1, tcp:1}};
export const LEADS = ['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];
// normal amplitudes (mV): P, Q, R, S, T
const LA = {I:[.1,-.05,.6,-.1,.22], II:[.15,-.08,1.1,-.2,.3], III:[.06,-.05,.55,-.25,.12], aVR:[-.12,0,-.15,-.65,-.22],
  aVL:[.04,-.05,.35,-.25,.1], aVF:[.1,-.06,.8,-.2,.2], V1:[.08,0,.18,-1.0,-.05], V2:[.08,0,.32,-1.3,.42], V3:[.08,0,.7,-.75,.42],
  V4:[.08,-.05,1.2,-.4,.4], V5:[.08,-.08,1.3,-.2,.34], V6:[.07,-.08,1.0,-.1,.28]};
export const ST_SETS = {
  lad:{V1:.18,V2:.35,V3:.38,V4:.3,V5:.15,I:.1,aVL:.12,II:-.08,III:-.15,aVF:-.12},
  rca:{II:.25,III:.38,aVF:.3,I:-.1,aVL:-.22,V1:.06,V2:-.05},
  lcx:{I:.18,aVL:.2,V5:.2,V6:.22,III:-.12,aVF:-.08,V1:-.18,V2:-.22,V3:-.12},
  isch:{II:-.12,III:-.08,aVF:-.1,V4:-.15,V5:-.18,V6:-.15,I:-.06,aVR:.12},
  peri:{I:.12,II:.15,III:.08,aVF:.1,aVL:.05,V2:.12,V3:.14,V4:.14,V5:.14,V6:.12,aVR:-.12},
};

const g = (x, c, w) => Math.exp(-((x - c) * (x - c)) / (2 * w * w));
const rnd = (a, b) => a + Math.random() * (b - a);

export class Engine {
  constructor() {
    this.t = 0; this.beats = []; this.nextBeat = 0.3; this.nextP = 0.2; this.cycle = 0; this.st = {}; this.mods = {};
    this.vit = {sbp:120, dbp:75, spo2:98, cvp:6, pas:24, pad:10, paop:10, rr:16}; this.set({rhythm:'nsr', hr:75});
    this.dev = {}; this.cal(); this.lastTime = 0;
  }
  set(o) {
    const r = o.rhythm || this.rhythm;
    const changed = r !== this.rhythm;
    if (changed) { this.beats = this.beats.filter(b => (b.q ?? b.p) < this.t); this.cycle = 0; this.nextBeat = this.t + 0.15; this.nextP = this.t + 0.1; }
    this.rhythm = r; this.hr = o.hr ?? RHYTHMS[r].hr; if (o.st) this.st = o.st; if (o.mods) this.mods = o.mods;
    this.fl = 0; this.cal();
    if (o.prefill) { this.beats = []; this.nextBeat = this.t - 10; this.nextP = this.t - 10.1; this.cycle = 0; while (this.t + 1.5 > Math.min(this.nextBeat, this.nextP)) this.schedule(); }
  }
  setVitals(v) { Object.assign(this.vit, v); this.cal(); }
  // calibrate the arterial model so a regular rhythm reproduces the target systolic and diastolic pressures
  cal() {
    const rr = 60 / Math.max(40, Math.min(this.hr || 75, 180));
    let mx = -1e9, mn = 1e9;
    const sh = this.mods.tardus ? x => artShapeT(x) : x => artShape(x, rr);
    for (let t = 0; t < rr; t += 0.004) { let s = 0; for (let k = 0; k < 40; k++) s += sh(t + k * rr); mx = Math.max(mx, s); mn = Math.min(mn, s); }
    const v = this.vit; this.A = (v.sbp - v.dbp) / (mx - mn); this.base = v.dbp - this.A * mn;
    this.paA = (v.pas - v.pad) / (mx - mn); this.paBase = v.pad - this.paA * mn;
  }
  // ---- beat scheduling
  step(dt) {
    this.t += dt;
    while (this.t + 1.5 > Math.min(this.nextBeat, this.nextP)) this.schedule();
    const old = this.t - 12; if (this.beats.length > 60) this.beats = this.beats.filter(b => (b.q ?? b.p) > old);
  }
  schedule() {
    const r = this.rhythm, rr = 60 / Math.max(this.hr, 1), jit = () => rr * rnd(-0.02, 0.02);
    const push = b => { this.beats.push(Object.assign({p:null, q:null, wide:false, stroke:1, pace:0, amp:1, alt:1, pr:0.16, tinv:false, spike:null}, b)); };
    const resp = Math.sin(2 * Math.PI * this.nextBeat * this.vit.rr / 60);
    if (r === 'vf' || r === 'asys') { this.nextBeat += 0.5; this.nextP = this.nextBeat; return; }
    if (r === 'chb') {           // atria and ventricles independent
      if (this.nextP <= this.nextBeat) { push({p:this.nextP, q:null}); this.nextP += 60 / 82 + rnd(-.02, .02); }
      else { push({q:this.nextBeat, wide:true, stroke:0.75}); this.nextBeat += rr + rnd(-.03, .03); }
      return;
    }
    if (r === 'undersense') {      // sinus rhythm at 60 continues; the pacemaker ignores it and fires at a fixed 72
      if (this.nextP <= this.nextBeat) { const lastQ = Math.max(-1e9, ...this.beats.filter(b => b.q !== null).map(b => b.q)); const q = this.nextP + 0.16;
        if (q - lastQ > 0.3) push({p:this.nextP, q, pr:0.16}); else push({p:this.nextP, q:null}); this.nextP += 1.0 + rnd(-.02, .02); }
      else { const lastQ = Math.max(-1e9, ...this.beats.filter(b => b.q !== null).map(b => b.q)), q = this.nextBeat;
        if (q - lastQ > 0.36) push({q, wide:true, pace:1, stroke:0.9}); else push({spike:q - 0.01}); this.nextBeat += rr; }
      return;
    }
    if (r === 'tcp') {             // complete heart block underneath; the external pacer captures the ventricle
      if (this.nextP <= this.nextBeat) { push({p:this.nextP, q:null}); this.nextP += 60 / 82 + rnd(-.02, .02); }
      else { push({q:this.nextBeat, wide:true, pace:1, tcp:true, stroke:0.85}); this.nextBeat += rr; }
      return;
    }
    if (r === 'vt' || r === 'tdp') {
      if (r === 'vt' && this.nextP < this.nextBeat) { push({p:this.nextP, q:null}); this.nextP += 60 / 85; return; }
      push({q:this.nextBeat, wide:true, stroke:r === 'tdp' ? 0.05 : (this.mods.pulseless ? 0 : 0.35), tdp:r === 'tdp'}); this.nextBeat += rr + (r === 'tdp' ? rnd(-.03, .03) : 0); this.nextP = this.nextBeat + 1; return;
    }
    let pr = 0.16, q = this.nextBeat, hasP = true, drop = false, wide = false, stroke = 1, pace = 0;
    let next = rr + jit();
    if (r === 'af') { hasP = false; next = rr * rnd(0.55, 1.5); stroke = Math.min(1, 0.55 + 0.45 * next / rr); }
    if (r === 'flutter') { hasP = false; next = rr; }
    if (r === 'svt' || r === 'junc') hasP = false;
    if (r === 'avb1') pr = 0.34;
    if (r === 'mob1') { const k = this.cycle % 4; pr = [0.18, 0.28, 0.34][k] ?? 0; drop = k === 3; this.cycle++; if (drop) next = rr; }
    if (r === 'mob2') { const k = this.cycle % 3; drop = k === 2; this.cycle++; }
    if (r === 'pvc') { const k = this.cycle % 5; this.cycle++; if (k === 3) { push({q:q - rr * 0.35, wide:true, stroke:0.45}); push({p:q - 0.16 + 0.02, q:null}); this.nextBeat += rr; this.nextP = this.nextBeat; return; } }
    if (r === 'vpace') { hasP = false; wide = true; pace = 1; }
    let aspike = false, biv = false;
    if (r === 'apace') { aspike = true; pr = 0.2; }
    if (r === 'ddd') { aspike = true; pr = 0.17; wide = true; pace = 1; }
    if (r === 'biv') { pr = 0.12; wide = true; pace = 1; biv = true; }
    if (r === 'vpacefail') { hasP = true; pace = 1; const k = this.cycle % 3; this.cycle++; drop = k !== 0; wide = true; }
    if (r === 'pea') stroke = 0;
    if (this.mods.pulsus) stroke *= 1 - 0.28 * Math.max(0, resp);       // inspiration drops stroke volume in tamponade
    if (this.mods.shockSV) stroke *= this.mods.shockSV;
    push({p:hasP ? q - pr : null, q:drop ? null : q, pr, wide, biv, aspike:aspike ? q - pr - 0.015 : null, stroke:drop ? 0 : stroke * (biv ? 1.05 : 1), pace, alt:this.mods.alternans ? (this.cycle++ % 2 ? 0.55 : 1) : 1, spike:pace && drop ? q : null});
    this.nextBeat += next; this.nextP = this.nextBeat;
  }
  // ---- mechanical state for the 3D heart
  mech(t) {
    let A = 0, V = 0, open = 0, sys = false;
    for (const b of this.beats) {
      if (b.p !== null) { const x = t - (b.p + 0.07); if (x > 0 && x < 0.22) A = Math.max(A, Math.sin(Math.PI * x / 0.22)); }
      if (b.q !== null && b.stroke > 0) {
        const rr = 60 / Math.max(this.hr, 30), sd = Math.min(0.36, 0.3 * Math.sqrt(rr) + 0.05), x = t - (b.q + 0.03);
        if (x > 0 && x < sd + 0.16) {
          const e = x < 0.1 ? Math.sin(Math.PI / 2 * x / 0.1) : x < sd ? 1 : Math.cos(Math.PI / 2 * (x - sd) / 0.16);
          V = Math.max(V, e * Math.min(1, 0.35 + 0.65 * b.stroke)); if (x > 0.05 && x < sd) { open = Math.max(open, Math.min(1, (x - 0.05) / 0.04, (sd - x) / 0.04) * b.stroke); sys = true; }
        }
      }
    }
    return {A, V, open};
  }
  // ---- ECG
  ecg(t, lead) { const v0 = this.ecg0(t, lead); if (this.shockAt == null) return v0; const x = t - this.shockAt; if (x < -0.01 || x > 2.5) return v0; return (x < 0.04 && x > 0 ? 3.5 * Math.sin(x / 0.04 * Math.PI) : 0) + (x > 0 ? v0 * Math.min(1, x / 1.6) + 0.9 * Math.exp(-x / 0.35) : v0); }
  ecg0(t, lead) {
    const L = LA[lead] || LA.II, m = this.mods; let v = 0;
    const r = this.rhythm;
    if (r === 'vf') return 0.35 * (Math.sin(t * 31) * Math.sin(t * 7.3 + 1) + 0.6 * Math.sin(t * 23 + Math.sin(t * 3))) * (0.6 + 0.4 * Math.sin(t * 0.9));
    if (r === 'asys') return 0.02 * Math.sin(t * 2.1) + 0.01 * Math.sin(t * 13);
    if (r === 'af') v += 0.05 * (Math.sin(t * 41) + 0.7 * Math.sin(t * 53 + 1.3) + 0.5 * Math.sin(t * 37 + Math.sin(t * 5))) * (lead === 'V1' || lead === 'II' ? 1 : 0.5);
    if (r === 'flutter') { const ph = (t * 5) % 1; v += (lead === 'aVL' || lead === 'I' ? 0.05 : -0.22) * (ph < 0.8 ? ph / 0.8 : (1 - ph) / 0.2) + (lead === 'V1' ? 0.1 : 0); }
    const pAmp = r === 'junc' ? -0.6 : 1;
    for (const b of this.beats) {
      if (b.p !== null) { const x = t - b.p; if (x > -0.1 && x < 0.2) v += pAmp * L[0] * g(x, 0.05, 0.022) * (r === 'chb' ? 1 : 1); }
      if (b.spike !== null && b.spike !== undefined) { const x = t - b.spike; if (x > -0.01 && x < 0.01) v += 1.4 * g(x, 0, 0.0025); }
      if (b.aspike != null) { const x = t - b.aspike; if (x > -0.01 && x < 0.01) v += 1.0 * g(x, 0, 0.0025); }
      if (b.q === null) continue;
      const x = t - b.q; if (x < -0.1 || x > 0.9) continue;
      const rr = 60 / Math.max(this.hr, 30), qt = Math.min(0.48, 0.4 * Math.sqrt(rr)) * (m.longQT ? 1.35 : 1) * (m.dig ? 0.85 : 1), amp = b.alt * (m.lowVolt ? 0.35 : 1);
      if (b.pace && !b.tcp) v += 1.4 * g(x, -0.01, 0.0025);
      if (b.tcp && x > -0.02 && x < 0.14) v += 2.6 * g(x, -0.01, 0.006) - 0.9 * (x > -0.004 ? Math.exp(-(x + 0.004) / 0.035) : 0);
      if (b.wide) {
        // RV-apex pacing: LBBB-like (negative V1) with a superior axis; biventricular: positive V1 and negative lead I
        const s = b.biv ? (lead === 'I' || lead === 'aVL' ? -1 : lead === 'V1' || lead === 'V2' ? 1 : lead === 'II' || lead === 'aVF' || lead === 'III' ? -0.6 : 0.8)
          : b.pace ? (lead === 'V1' || lead === 'V2' || lead === 'V3' || lead === 'II' || lead === 'III' || lead === 'aVF' ? -1 : 1)
          : lead === 'V1' || lead === 'V2' || lead === 'aVR' || lead === 'aVL' ? -1 : 1;
        if (b.tdp) { const env = Math.sin(t * 1.4); v += 1.1 * env * (Math.sin(2 * Math.PI * (x / 0.26)) ) * (x < 0.26 ? 1 : 0); continue; }
        v += amp * s * (1.2 * g(x, 0.07, 0.035) - 0.4 * g(x, 0.15, 0.03)) - s * 0.35 * g(x, qt * 0.95, 0.07);
      } else {
        const wq = m.wideQRS ? 2.0 : 1, hv = m.lvh && (lead[0] === 'V' || lead === 'aVL') ? 1.9 : 1;
        v += amp * hv * (L[1] * g(x, 0.012 * wq, 0.007 * wq) + L[2] * g(x, 0.035 * wq, 0.011 * wq) + L[3] * g(x, 0.06 * wq, 0.01 * wq));
        if (m.s1q3t3) { if (lead === 'I') v -= 0.35 * g(x, 0.062, 0.012); if (lead === 'III') v -= 0.3 * g(x, 0.012, 0.008); }
        if (m.prDep && (this.st[lead] || 0) !== 0) v -= Math.sign(this.st[lead]) * 0.06 * (smooth(x, -0.1, -0.08) * (1 - smooth(x, -0.02, 0)));
        const st = (this.st[lead] || 0);
        const tc = qt * 0.78, tw = m.peakedT ? 0.035 : 0.055, ta = (m.peakedT ? 2.6 : 1) * (st > 0.15 ? 1.4 : 1) * (m.invT && lead !== 'aVR' ? -1.4 : 1) * (m.invTV && /^V[1-4]$/.test(lead) ? -1.2 : 1) * (m.s1q3t3 && lead === 'III' ? -1.5 : 1) * (m.dig ? 0.45 : 1);
        v += st * (smooth(x, 0.07, 0.1) * (1 - smooth(x, tc + 0.02, tc + 0.12)));
        v += L[4] * ta * g(x, tc, tw);
        if (m.uWave) v += 0.1 * g(x, tc + 0.16, 0.04);
        if (m.jwave) v += (lead === 'aVR' ? -0.2 : lead === 'V1' ? 0.15 : 0.55) * g(x, 0.08, 0.022);
        if (m.dig && lead !== 'aVR' && lead !== 'V1') v -= 0.16 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 0.07) / (tc - 0.02)))) ** 0.7;
        if (m.delta) v += 0.15 * g(x, -0.02, 0.02);
      }
    }
    v += 0.015 * Math.sin(t * 2 * Math.PI * this.vit.rr / 60);
    return v;
  }
  spikes(t0, t1) { const out = []; for (const b of this.beats) for (const ts of [b.spike, b.aspike, b.pace && !b.tcp && b.q != null ? b.q - 0.01 : null]) if (ts != null && ts > t0 && ts <= t1) out.push(ts); return out; }
  // ---- pressures (mmHg)
  art(t) {
    if (this.rhythm === 'vf' || this.rhythm === 'asys') return this.decay(t, this.base);
    let s = 0, aug = 0;
    for (const b of this.beats) if (b.q !== null && b.stroke > 0) {
      s += b.stroke * (this.mods.tardus ? artShapeT(t - b.q - 0.06) : artShape(t - b.q - 0.06, 60 / Math.max(this.hr, 30)));
      if (this.dev.iabp) { const x = t - b.q - 0.36; if (x > 0 && x < 0.42) aug += Math.sin(Math.PI * Math.min(1, x / 0.05)) * 0 + (x < 0.05 ? x / 0.05 : x < 0.34 ? 1 - (x - 0.05) * 0.4 : Math.max(-0.4, 1 - (x - 0.34) / 0.05 * 1.4)); }
    }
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
        if (this.rhythm === 'chb' || this.mods.cannon) { for (const c of this.beats) if (c.q !== null && b.p + 0.09 > c.q && b.p + 0.09 < c.q + 0.32) a *= 3.2; }
        s += a; }
      if (b.q !== null) { const x = t - b.q; s += 1.2 * g(x, 0.06, 0.02) - 1.6 * g(x, 0.16, 0.05) + (this.mods.tr ? 8 : 2.4) * g(x, 0.36, 0.06) - (this.mods.tampo ? 0 : 1.6) * g(x, 0.5, 0.06); }
    }
    if (this.rhythm === 'af') s += 0.8 * Math.sin(t * 40);
    return v.cvp + s - 1 + res;
  }
  rv(t) { let s = 0; for (const b of this.beats) if (b.q !== null && b.stroke > 0) { const x = t - b.q - 0.04; if (x > 0 && x < 0.34) s = Math.max(s, x < 0.05 ? x / 0.05 : x < 0.25 ? 1 - (x - 0.05) * 0.4 : 0.92 * (1 - (x - 0.25) / 0.09)); }
    const ed = this.vit.cvp + 1, rr = 60 / Math.max(this.hr, 30); return Math.max(0, ed * 0.3 + s * (this.vit.pas - ed * 0.3) + ed * 0.7 * smoothFrac(t, this.beats)); }
  pa(t) { let s = 0; for (const b of this.beats) if (b.q !== null && b.stroke > 0) s += b.stroke * artShape(t - b.q - 0.05, 60 / Math.max(this.hr, 30)); return this.paBase + this.paA * s + Math.sin(2 * Math.PI * t * this.vit.rr / 60); }
  wedge(t) { let s = 0; for (const b of this.beats) { if (b.p !== null) s += 2.5 * g(t - b.p - 0.16, 0, 0.05); if (b.q !== null) s += (this.mods.mr ? 14 : 3) * g(t - b.q - 0.42, 0, 0.07); }
    return this.vit.paop - 1.5 + s + 1.5 * Math.sin(2 * Math.PI * t * this.vit.rr / 60); }
  hrNow() {
    const qs = this.beats.filter(b => b.q !== null && b.q < this.t && b.q > this.t - 8).map(b => b.q);
    if (this.rhythm === 'vf' || this.rhythm === 'asys') return 0;
    if (qs.length < 2) return Math.round(this.hr); return Math.round(60 * (qs.length - 1) / (qs[qs.length - 1] - qs[0]));
  }
  // conduction timing for the 3D conduction system: returns activation 0..1 for each segment
  cond(t) {
    const out = {sa:0, atr:0, avn:0, his:0, bb:0, purk:0, ven:0};
    if (this.rhythm === 'vf') { out.ven = 0.5 + 0.5 * Math.sin(t * 30); return out; }
    for (const b of this.beats) {
      if (b.p !== null) { const x = t - b.p; if (x >= 0 && x < 0.1) out.sa = Math.max(out.sa, 1 - x / 0.1); if (x >= 0 && x < 0.1) out.atr = Math.max(out.atr, x / 0.1); if (x > 0.04 && x < b.pr) out.avn = Math.max(out.avn, 1); }
      if (b.q !== null) { const x = t - b.q; if (x > -0.04 && x < 0.0) out.his = 1; if (x >= 0 && x < 0.03) out.bb = Math.max(out.bb, x / 0.03 + 0.01); if (x >= 0.02 && x < 0.08) out.purk = Math.max(out.purk, (x - 0.02) / 0.06 + 0.01); if (b.wide && x >= 0 && x < 0.16) out.ven = 1 - x / 0.16; }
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
  resize() {
    const r = this.c.getBoundingClientRect(); const dpr = Math.min(devicePixelRatio, 2);
    this.c.width = Math.max(10, r.width * dpr); this.c.height = Math.max(10, r.height * dpr); this.dpr = dpr;
    this.W = r.width; this.H = r.height; this.numW = this.W < 520 ? 92 : 128; this.plotW = this.W - this.numW;
    this.speed = this.plotW / 6; this.x = 0; this.last = {}; this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
    const ctx = this.ctx, e = this.e, n = this.list.length, H = this.H, lh = H / n;
    if (!this.frozen) {
      const dx = this.speed * dt; let x0 = this.x, x1 = this.x + dx;
      const steps = Math.max(1, Math.ceil(dx));
      ctx.fillStyle = '#05080a'; ctx.fillRect(x0, 0, Math.min(dx + 12, this.plotW - x0), H);
      if (x1 > this.plotW) ctx.fillRect(0, 0, Math.min(12, x1 - this.plotW + 12), H);
      this.list.forEach((k, i) => {
        const d = this.def(k); if (!d) return;
        ctx.strokeStyle = d.col; ctx.lineWidth = 1.6; ctx.beginPath();
        let started = false;
        for (let s = 0; s <= steps; s++) {
          let x = x0 + dx * s / steps; const t = e.t - dt + dt * s / steps;
          if (x >= this.plotW) { x -= this.plotW; if (!started || s === 0) { started = false; } }
          const y = i * lh + 4 + (lh - 8) * (1 - (d.f(t) - d.lo) / (d.hi - d.lo));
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
    const big = Math.min(28, lh * 0.55), sm = Math.max(10, Math.min(13, lh * 0.24));
    this.list.forEach((k, i) => {
      const d = this.def(k); const y = i * lh; ctx.fillStyle = d.col; ctx.font = `600 ${sm}px system-ui,sans-serif`; ctx.textBaseline = 'top';
      ctx.fillText(d.label, 6, y + 3); ctx.fillText(d.label, nx + 6, y + 3);
      let val = '', sub = '';
      if (k === 'ecg') { const hr = e.hrNow(); val = e.rhythm === 'vf' ? '---' : String(hr); sub = 'HR'; }
      if (k === 'art') { const s = this.meas.art; val = s ? `${s.hi}/${s.lo}` : ''; sub = s ? `(${s.m})` : ''; }
      if (k === 'cvp') { const s = this.meas.cvp; val = s ? (this.paMode === 'pa' || this.paMode === 'rv' ? `${s.hi}/${s.lo}` : String(s.m)) : ''; sub = s && (this.paMode === 'pa' || this.paMode === 'rv') ? `(${s.m})` : 'mmHg'; }
      if (k === 'pleth') { val = e.rhythm === 'vf' || e.rhythm === 'asys' || e.rhythm === 'pea' ? '--' : String(Math.round(e.vit.spo2)); sub = '%'; }
      ctx.font = `700 ${k === 'art' && val.length > 6 ? big * 0.72 : big}px system-ui,sans-serif`; ctx.textBaseline = 'middle';
      ctx.fillText(val, nx + 6, y + lh * 0.55);
      ctx.font = `500 ${sm}px system-ui,sans-serif`; ctx.fillStyle = '#8aa0b2'; ctx.textBaseline = 'bottom'; ctx.fillText(sub, nx + 6, y + lh - 2);
    });
  }
  // rolling min/max/mean over the last 4 s for the numeric displays
  measure() {
    const e = this.e, m = {};
    const f = {art:t => e.art(t), cvp:t => this.def('cvp').f(t)};
    for (const [k, fn] of Object.entries(f)) {
      let hi = -1e9, lo = 1e9, s = 0, n = 0;
      for (let t = e.t - 4; t < e.t; t += 0.02) { const v = fn(t); hi = Math.max(hi, v); lo = Math.min(lo, v); s += v; n++; }
      m[k] = {hi:Math.round(hi), lo:Math.round(lo), m:Math.round(s / n)};
    }
    this.meas = m;
  }
}

// static 12-lead strip, 2.5 s per lead in the usual 3x4 layout plus a rhythm strip
export function draw12(canvas, eng) {
  const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2); canvas.width = r.width * dpr; canvas.height = r.height * dpr;
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = r.width, H = r.height; ctx.fillStyle = '#fff6f4'; ctx.fillRect(0, 0, W, H);
  const rows = 4, cw = W / 4, rh = H / rows, mm = cw / 62.5;   // 25 mm/s, 2.5 s per column
  ctx.strokeStyle = 'rgba(230,120,120,.25)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += mm) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += mm) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(220,90,90,.45)';
  for (let x = 0; x < W; x += mm * 5) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += mm * 5) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  const grid = [['I','aVR','V1','V4'],['II','aVL','V2','V5'],['III','aVF','V3','V6']];
  const t0 = eng.t - 10.2, mv = mm * 10;
  const trace = (lead, x0, y0, ts, te) => {
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 1.3; ctx.beginPath();
    for (let t = ts; t <= te; t += 0.004) { const x = x0 + (t - ts) * 25 * mm, y = y0 - eng.ecg(t, lead) * mv; t === ts ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
    for (const sp of eng.spikes(ts, te)) { const x = x0 + (sp - ts) * 25 * mm; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 - mv * 0.9); ctx.stroke(); }
    ctx.fillStyle = '#222'; ctx.font = `600 ${Math.max(10, mm * 3.2)}px system-ui,sans-serif`; ctx.fillText(lead, x0 + 4, y0 - rh * 0.32);
  };
  grid.forEach((row, i) => row.forEach((lead, j) => trace(lead, j * cw, rh * (i + 0.6), t0 + j * 2.5, t0 + (j + 1) * 2.5 - 0.004)));
  trace('II', 0, rh * 3.6, t0, t0 + 10);
}
