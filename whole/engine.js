// Whole-patient simulator: one shared physiology for every problem the patient has.
// The same blood volume, heart, vessels, lungs, brain, kidneys, blood chemistry and temperature are read and changed by
// every problem (lib-*.js) and every treatment (tx.js), which is what makes the systems act on each other:
// fluid for a bleeding leg raises the filling pressure of a weak heart and floods the lungs, the low oxygen and the low
// pressure then cut the supply to an injured brain, cold and acid blood stops clotting and the bleeding goes on.
// It is a teaching model: directions, order of size and timing are realistic, exact numbers of a real patient are not.
//   s = WB.start({pt:{age,sex,kg}, hx:[chronic ids], pr:[[id, {params}]]})   WB.run(s, minutes)   WB.give(s, treatment id, options)
//   s.o = the numbers on the monitor and in the lab right now; s.hist = one line per minute for the trends.
(function (root) {
  const WB = root.WB = root.WB || {}; WB.P = WB.P || {}; WB.T = WB.T || {}; WB.RULES = WB.RULES || []; WB.CASES = WB.CASES || [];
  const cl = WB.cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), tow = WB.tow = (c, t, dt, tau) => c + (t - c) * (1 - Math.exp(-dt / tau));
  const sat = p => { const x = Math.pow(Math.max(p, 1), 2.7); return x / (x + Math.pow(26.6, 2.7)); }, isat = s => 26.6 * Math.pow(s / (1 - s), 1 / 2.7);
  WB.start = function (c) {
    const pt = {age: 45, sex: 'M', kg: 80, cm: 0, ...(c.pt || {})}; if (!pt.cm) pt.cm = pt.sex === 'F' ? 163 : 177; const ibw = (pt.sex === 'F' ? 45.5 : 50) + .91 * (pt.cm - 152.4), lean = Math.min(pt.kg, ibw * 1.3);
    const s = {t: 0, pt, kg: pt.kg, ibw, volN: (pt.sex === 'F' ? 65 : 70) * lean, hb: pt.sex === 'F' ? 13.2 : 14.6, plt: 250, fib: 300, fact: 1, temp: 36.9, ca: 1.18, k: 4.1, na: 140, lact: 1, acid: 0, bicarb: 0, ket: 0, gluc: 104, cr: pt.sex === 'F' ? .8 : .95, ck: 140,
      water: 0, edema: 0, ivCryst: 0, brainEdema: 0, sbi: 0, tbi: 0, aki: 0, ef: 60, stiff: 0, hr0: 72, svr0: 1, chrono: 1, vaso: 1, gfr0: cl(1 - Math.max(0, pt.age - 40) * .008, .45, 1), liver: 1, fio2: .21, o2: 'room air', peep: 0, vent: null, sed: 0, exposed: 0, warm: 0, warmer: 0, hob: 0, symp: 0, fatigue: 0, paco2: 40, apnea: 0, osm: 0, txa: -1, crit: 0, arrest: null,
      done: {}, col: {}, given: {cryst: 0, prbc: 0, ffp: 0, plt: 0, cryo: 0, wb: 0, alb: 0}, lost: 0, tx: {}, pend: [], log: [], hist: [], probs: [], o: {map: 90, sv: 70, co: 5, spo2: 97, ph: 7.4, hr: 72, cpp: 80, icp: 9, uo: 60, cvp: 5}};
    s.vol = s.volN; s.svBase = 72 * Math.pow(lean / 75, .6);
    for (const h of c.hx || []) WB.add(s, Array.isArray(h) ? h[0] : h, Array.isArray(h) ? h[1] : {});
    for (const p of c.pr || []) WB.add(s, p[0], p[1] || {});
    for (let i = 0; i < 140; i++) step(s, 0); s.hist = []; snap(s); return s;
  };
  WB.add = function (s, id, par) { const d = WB.P[id]; if (!d) { console.warn('unknown problem', id); return null; } const p = {id, lost: 0, ctrl: 0, age: 0, ...(d.def || {}), ...(par || {})}; s.probs.push(p); d.init && d.init(s, p); return p; };
  WB.has = (s, id) => s.probs.find(p => p.id === id && !p.gone);
  WB.any = (s, f) => s.probs.some(p => !p.gone && WB.P[p.id][f]);
  WB.on = (s, id) => !!s.tx[id];
  WB.clone = s => JSON.parse(JSON.stringify(s));
  const dilute = WB.dilute = (s, ml) => { const f = s.vol / (s.vol + ml); s.hb *= f; s.plt *= f; s.fib *= f; s.fact *= f; s.vol += ml; };
  const mix = (s, ml, hb, plt, fib, fact) => { const v = s.vol + ml; s.hb = (s.hb * s.vol + hb * ml) / v; s.plt = (s.plt * s.vol + plt * ml) / v; s.fib = (s.fib * s.vol + fib * ml) / v; s.fact = Math.min(1.1, (s.fact * s.vol + fact * ml) / v); s.vol = v; };
  WB.fluid = function (s, kind, n = 1) {
    const cold = s.warmer ? .04 : 1;
    if (kind === 'ns' || kind === 'lr') { const ml = n * 1000; dilute(s, ml); s.ivCryst += ml; s.given.cryst += ml; s.temp -= .28 * n * cold; if (kind === 'ns') s.acid += .7 * n; }
    else if (kind === 'prbc') { for (let i = 0; i < n; i++) mix(s, 300, 19.5, 0, 0, 0); s.given.prbc += n; s.ca -= .045 * n; s.k += .1 * n; s.temp -= .22 * n * cold; }
    else if (kind === 'ffp') { for (let i = 0; i < n; i++) mix(s, 250, 0, 0, 230, 1); s.given.ffp += n; s.ca -= .045 * n; s.temp -= .15 * n * cold; }
    else if (kind === 'plt') { for (let i = 0; i < n; i++) mix(s, 250, 0, 1400, 150, .7); s.given.plt += n; s.ca -= .02 * n; }
    else if (kind === 'cryo') { s.fib += 60 * n * (5000 / s.vol); s.given.cryo += n; }
    else if (kind === 'wb') { for (let i = 0; i < n; i++) mix(s, 500, 12.5, 170, 250, .85); s.given.wb += n; s.ca -= .06 * n; s.temp -= .3 * n * cold; }
    else if (kind === 'alb') { dilute(s, 250 * n); s.given.alb += n; }
  };
  // bleeding from one problem. base = mL/min at a normal pressure with normal clotting; o.into names the space it fills;
  // o.cap = the volume at which the space holds the pressure (tamponade); o.clot = minutes for a clot to form if clotting is normal
  WB.bleed = function (s, p, m, dt, base, o = {}) {
    if (p.ctrl >= 1 || base <= 0) { m.bleedBy[p.id] = 0; return 0; }
    const pres = Math.pow(cl(s.o.map / 82, .12, 1.7), 1.25), cap = o.cap ? cl(1 - (p.lost / o.cap), 0, 1) : 1, clot = o.clot ? Math.exp(-p.age / (o.clot * s.o.coagF * s.o.coagF * (s.o.map > 95 ? 1.5 : 1))) : 1;
    const rate = base * (1 - p.ctrl) * pres * (o.art ? Math.sqrt(s.o.coagF) : s.o.coagF) * cap * clot * (o.k ?? 1), ml = Math.min(rate * dt, s.vol * .5);
    p.lost += ml; s.lost += ml; s.vol -= ml; p.rate = rate; m.bleed += rate; m.bleedBy[p.id] = rate; if (o.into) s.col[o.into] = (s.col[o.into] || 0) + ml; return rate;
  };
  WB.give = function (s, id, o = {}) {
    const T = WB.T[id]; if (!T) { console.warn('unknown treatment', id); return false; }
    if (T.need && !T.need(s)) return false;
    s.log.push({t: s.t, id, o}); const wait = o.now ? 0 : (T.wait || 0);
    if (wait) s.pend.push({id, o, at: s.t + wait}); else apply(s, id, o); return true;
  };
  function apply(s, id, o) { const T = WB.T[id]; T.give && T.give(s, o); if (T.cont) s.tx[id] = {t0: s.t, ...o}; s.done = s.done || {}; s.done[id] = s.done[id] === undefined ? s.t : s.done[id]; for (const f of T.fix || []) for (const p of s.probs) if (p.id === f || (WB.P[p.id].grp || []).includes(f)) { p.ctrl = 1; p.fixed = s.t; } }
  WB.stop = function (s, id) { const T = WB.T[id]; if (s.tx[id]) { T.end && T.end(s, s.tx[id]); delete s.tx[id]; s.log.push({t: s.t, id, stop: 1}); } };
  WB.run = function (s, min) { let left = min; while (left > 1e-6 && !s.arrest) { const dt = Math.min(.5, left); step(s, dt); left -= dt; if (Math.abs(s.t - Math.round(s.t)) < 1e-6) snap(s); } return s; };
  function snap(s) { const o = s.o; s.hist.push({t: Math.round(s.t), hr: o.hr, sbp: o.sbp, dbp: o.dbp, map: o.map, spo2: o.spo2, rr: o.rr, icp: o.icp, cpp: o.cpp, temp: o.temp, hb: o.hb, lact: o.lact, ph: o.ph, uo: o.uo, gcs: o.gcs, pcwp: o.pcwp, vol: Math.round(s.vol), k: o.k, etco2: o.etco2, bleed: o.bleed}); if (s.hist.length > 4000) s.hist.splice(0, 1000); }
  function step(s, dt) {
    const o = s.o, kg = s.kg, age = s.pt.age;
    for (let i = s.pend.length - 1; i >= 0; i--) if (s.pend[i].at <= s.t + 1e-6) { const q = s.pend.splice(i, 1)[0]; apply(s, q.id, q.o); }
    const m = {bleed: 0, bleedBy: {}, svr: 1, ven: 1, ino: 1, chrono: 1, hrAdd: 0, hrFix: 0, rhythm: '', obst: 0, cvp: 0, pcwp: 0, shunt: 0, shuntR: 0, dead: 0, mech: 1, drive: 1, comp: 1, icv: 0, icBuf: 0, leak: 0, vo2: 1, lact: 0, pain: 0, gcsCap: 15, gcsSub: 0, gfr: 1, kAdd: 0, heat: 0, fever: 0, coag: 0, symp: 0, sympCap: 1, press: 0, iap: 0, pupil: '', mass: '', tox: 0, airway: 1, uo: 0, ef: 0, links: []};
    // clotting as it stands (used by every bleed in this step)
    const inr = 1 + .65 * Math.pow(Math.max(0, 1 / Math.max(s.fact, .08) - 1), 1.15);
    for (const p of s.probs) { if (p.gone) continue; p.age += dt; const d = WB.P[p.id]; d.pre && d.pre(s, p, m, dt); }
    o.coagF = cl(1 + .55 * Math.max(0, inr - 1.2) + (s.plt < 100 ? (100 - s.plt) / 100 * .9 : 0) + (s.fib < 180 ? (180 - s.fib) / 180 : 0) + (s.temp < 35.5 ? (35.5 - s.temp) * .22 : 0) + (o.ph < 7.25 ? (7.25 - o.ph) * 2.5 : 0) + (s.ca < .95 ? (.95 - s.ca) * 1.5 : 0) + (s.m ? s.m.coag : 0) - (s.txa >= 0 && s.t - s.txa < 480 ? .13 : 0), .6, 5);
    for (const p of s.probs) { if (p.gone) continue; const d = WB.P[p.id]; d.fx && d.fx(s, p, m, dt); }
    for (const id in s.tx) { const T = WB.T[id]; T.fx && T.fx(s, s.tx[id], m, dt); }
    // fluid shifts: salt water leaves the vessels, the body refills a low volume from the tissues
    if (dt > 0) {
      const leak = s.ivCryst * (1 - Math.exp(-dt / (26 / (1 + 2.2 * m.leak)))) * .8; if (leak > 0) { const f = s.vol / (s.vol - leak); s.hb *= f; s.plt *= f; s.fib *= f; s.fact = Math.min(1.1, s.fact * f); s.vol -= leak; s.ivCryst -= leak / .8; s.edema += leak / 1000; }
      if (m.leak > 0) { const lk = m.leak * 3.2 * dt * cl(s.vol / s.volN, .5, 1.2); const f = s.vol / (s.vol - lk); s.hb *= f; s.vol -= lk; s.edema += lk / 1000; }
      if (s.vol < s.volN * .97) { const re = (1 - s.vol / s.volN) * kg * .09 * dt; dilute(s, re); s.edema -= re / 1000; }
      if (o.lact > 4 && m.bleed > 5) { s.fib -= .45 * dt; s.plt -= .2 * dt; s.fact = Math.max(.15, s.fact - .0006 * dt); }
      s.edema = Math.max(-3, s.edema - .0006 * dt * cl(o.uo / 60, 0, 3));
    }
    const plv = s.vol / s.volN;
    // lungs and ventilator pressure
    const iap = o.iap = cl(5 + Math.max(0, s.edema) * 1.5 + m.iap + (kg / (s.ibw || 70) > 1.5 ? 3 : 0), 2, 45);
    const crs = 55 * (s.ibw / 70) * m.comp * (1 - .45 * s.water) * (1 - cl((iap - 12) / 40, 0, .45)), V = s.vent;
    let obst = m.obst; if (iap > 15) obst = 1 - (1 - obst) * (1 - cl((iap - 15) * .014, 0, .4));
    let pplat = 0, paw = 0; if (V) { pplat = V.peep + V.vt / Math.max(crs, 8); paw = V.peep + (pplat - V.peep) * .33; obst = 1 - (1 - obst) * (1 - cl((paw - 5) * .013 * (2.3 - Math.min(plv, 1.15) * 1.3), 0, .4)); }
    // heart and circulation
    const acidC = o.ph < 7.2 ? cl(1 - (7.2 - o.ph) * 1.3, .45, 1) : 1, C = cl((s.ef + m.ef) / 60 * m.ino * acidC * (s.ca < .9 ? .85 : 1), .12, 1.6);
    const sympT = cl(cl(((s.mapSet || 88) - o.map) / 34, -1, 1.4) + cl(1 - o.sv / (s.svBase * Math.min(1, (s.ef / 60) ** .8)), 0, 1) * 1.35 + .35 * Math.min(m.pain, 1.3) + (o.spo2 < 90 ? (90 - o.spo2) / 30 : 0) + (s.paco2 > 50 ? (s.paco2 - 50) / 80 : 0) + m.symp, -.3, 1.6) * m.sympCap * (plv < .55 ? cl((plv - .38) / .17, .15, 1) : 1) * (1 - .45 * cl(s.sed, 0, 1));
    s.symp = dt ? tow(s.symp, sympT, dt, .8) : s.symp + (sympT - s.symp) * .3;
    const chrono = s.chrono * m.chrono * (age > 70 ? .82 : 1), cush = o.icp > 38 && !s.braindead ? cl((o.icp - 38) / 30, 0, 1) : 0;
    let hr = m.hrFix || s.hr0 + Math.min(s.symp, 1.25) * 60 * chrono + (s.temp - 37) * 9 * chrono + m.hrAdd - cush * 32; hr = cl(hr, 28, m.hrFix ? 250 : Math.min(168, 208 - .7 * age)); if (s.temp < 32) hr *= cl((s.temp - 24) / 8, .35, 1);
    const svr = Math.max(.25, s.svr0 * m.svr * (1 + cl(s.symp, -.3, 1.6) * .3 * s.vaso * (o.ph < 7.15 ? .6 : 1)) * (1 + cush * .5) + m.press * (o.ph < 7.15 ? .6 : 1));
    const pl = plv * m.ven * (1 + cl(s.symp, 0, 1.6) * .07) * (1 - obst), star = pl < 1 ? Math.pow(Math.max(0, (pl - .3) / .7), 1.3) : 1 + (1 - Math.exp(-(pl - 1) / .2)) * .12;
    const fill = hr > 110 ? cl(1 - (hr - 110) / 230 * (1 + s.stiff * 1.2), .5, 1) : 1, kick = m.rhythm === 'af' ? .84 - .1 * s.stiff : 1, aft = cl(1 - (1.15 - Math.min(C, 1.15)) * .5 * (svr - 1), .45, 1.25);
    let sv = s.svBase * Math.pow(C, .8) * star * fill * kick * aft, co = hr * sv / 1000; if (s.arrest) { co = s.tx.cpr ? 1.2 : .02; sv = co * 1000 / Math.max(hr, 30); }
    const cvp = cl(4.5 + 32 * (plv * Math.pow(m.ven, .5) - 1) + m.cvp + (1 - Math.min(C, 1)) * 7 + (V ? paw * .35 : 0), 0, 32);
    const pcwp = cl((9 + 42 * (plv - 1) + (1 - Math.min(C, 1)) * 13 + s.stiff * (7 + 48 * Math.max(0, plv - .97)) + (svr > 1.5 ? (svr - 1.5) * 6 * (1.3 - Math.min(C, 1)) : 0)) * (1 - m.obst * .55) + m.pcwp, 1, 46);
    let map = cl(cvp * .5 + co * 16.4 * svr, 5, 185); map = dt ? tow(o.map, map, dt, .35) : o.map + (map - o.map) * .5;
    const pp = sv * .6 * (1 + cl((age - 40) / 90, 0, .6)) * (m.ppk || 1), sbp = map + pp * .62, dbp = Math.max(3, map - pp * .38);
    // water in the lungs
    const thr = 21 - 10 * m.leak - cl(Math.max(0, s.edema - 2) * .8, 0, 5), wT = cl((pcwp - thr) / 13, 0, 1); if (dt) s.water = tow(s.water, wT, dt, wT > s.water ? 14 : (V && V.peep >= 8 ? 45 : 90));
    // gas exchange
    const fio2 = V ? V.fio2 : s.fio2, peep = V ? V.peep : s.peep, rec = cl(peep / 15, 0, .65), qs = cl(.03 + m.shunt + Math.min(.5, .32 * s.water + m.shuntR + (kg / s.ibw > 1.4 ? .02 : 0)) * (1 - rec), .02, .85);
    const vo2 = 3.6 * kg * m.vo2 * (s.temp < 36 && !s.sed ? 1.25 : 1) * (1 - .2 * cl(s.sed, 0, 1)) * (s.temp > 37.5 ? 1 + (s.temp - 37.5) * .1 : 1);
    let rr, vt, mech = m.mech * (1 - .6 * s.fatigue), drive = m.drive * (1 - .75 * cl(s.sed, 0, 1)) * m.airway;
    if (V) { rr = V.rr; vt = V.vt; s.fatigue = 0; s.apnea = 0; }
    else { const chem = (o.ph < 7.38 ? (7.38 - o.ph) * 70 : 0) + (s.paco2 > 42 ? (s.paco2 - 42) * .45 : 0) + (o.spo2 < 92 ? (92 - o.spo2) * .5 : 0); rr = cl((14 + chem + s.symp * 2 + m.pain * 2 + (s.temp - 37) * 2 + s.water * 8 + m.shuntR * 14) * drive, 0, 44); if (rr < 4) rr = 0; vt = 6.9 * s.ibw * mech * Math.pow(cl(m.comp * (1 - .4 * s.water), .2, 1), .45) * (1 + .2 * cl((rr - 14) / 20, 0, 1)) * m.airway;
      if (dt) { if (rr > 30 && (mech < .85 || m.comp * (1 - .4 * s.water) < .7 || age > 70)) s.fatigue = cl(s.fatigue + dt / (age > 70 ? 70 : 110)); else s.fatigue = cl(s.fatigue - dt / 240); } }
    const coN = s.svBase * 72 / 1000, vd = cl(.3 + m.dead + .18 * s.water + cl(1 - co / coN, 0, .7) * .22 + (vt < 4.5 * s.ibw ? (4.5 * s.ibw - vt) / (4.5 * s.ibw) * .3 : 0), .25, .9), va = rr * vt * (1 - vd), vaN = 14 * 6.9 * s.ibw * .7;
    const pT = cl(40 * (vo2 / (3.6 * kg)) * cl(co / coN + .35, .3, 1) * vaN / Math.max(va, 30), 12, 150); if (dt) s.paco2 = pT > s.paco2 ? Math.min(tow(s.paco2, pT, dt, 4), s.paco2 + 3.2 * dt) : tow(s.paco2, pT, dt, 3.5); else s.paco2 += (cl(pT, 25, 90) - s.paco2) * .25;
    if (dt) { if (va < 300) s.apnea += dt; else s.apnea = Math.max(0, s.apnea - dt * 4); }
    let pA = Math.max(20, fio2 * 713 - s.paco2 / .8); if (s.apnea > 0) pA = Math.max(18, pA * Math.exp(-s.apnea / (fio2 > .8 ? 4.5 : 1.3) * (va < 300 ? 1 : .3)));
    const hbE = s.hb * (1 - (s.cohb || 0)); if (dt && s.cohb) s.cohb *= Math.exp(-dt * .693 / (fio2 > .8 ? 75 : 300));
    const cc = 1.34 * hbE * sat(pA) + .003 * pA, avd = Math.min(vo2 / Math.max(co * 10, .5), cc * .74), ca = Math.max(cc - qs / (1 - qs) * avd, cc * .22), sa = cl((ca - .003 * 60) / (1.34 * hbE), .2, .999), pao2 = sa > .985 ? Math.max(isat(.985), pA * (1 - qs * 1.9) - 8) : isat(sa), spo2 = Math.min(100, Math.round(sa * 1000) / 10 + (sa > .985 ? 1 : 0));
    const do2 = co * 10 * ca, need = vo2, er = need / Math.max(do2, 1), def = cl((er - .5) / .35, 0, 1) + (map < 60 ? (60 - map) / 60 : 0) + Math.max(0, s.symp - .35) * .055 + cl((.8 - co / (coN * Math.min(1, Math.pow(s.ef / 60, .8)) * Math.min(1, vo2 / (3.6 * kg)))) / .5, 0, 1) * .5;
    // lactate and acid-base
    if (dt) { s.lact = cl(s.lact + (def * .13 + m.lact) * dt - Math.max(0, s.lact - .9) * .013 * s.liver * cl(co / coN, .3, 1) * (s.temp < 34 ? .6 : 1) * dt, .5, 28); s.bicarb = tow(s.bicarb, 0, dt, 240); }
    const hco3 = cl(24.5 - (s.lact - 1) - s.acid - s.ket + s.bicarb, 2, 48), ph = 6.1 + Math.log10(hco3 / (.0307 * s.paco2)), be = hco3 - 24.4 + 14.8 * (ph - 7.4);
    // temperature, calcium, potassium, glucose
    if (dt) { const shock = map < 65 ? 1.5 : 1; s.temp += (-.011 * (s.exposed ? 1 : .25) * shock * (s.temp > 33 ? 1 : .3) * (s.warm ? 0 : 1) * (m.fever ? 0 : 1) + (s.warm === 2 ? .022 : s.warm === 1 ? .008 : 0) * (s.temp < 37 ? 1 : 0) + m.heat) * dt; if (m.fever) s.temp = tow(s.temp, m.fever, dt, 150); else if (!s.exposed && s.temp < 36.6 && map > 60) s.temp += .004 * dt; if (!m.fever && !m.heat && s.temp > 37.05) s.temp -= .01 * dt; s.temp = cl(s.temp, 26, 42.5);
      s.ca = tow(s.ca, 1.18, dt, 55 / s.liver); s.k += m.kAdd * dt; }
    // brain
    const buf = cl(42 + (age - 40) * .8, 34, 85) + m.icBuf, iv = m.icv + s.brainEdema + .6 * (s.paco2 - 40) + (s.hob ? 0 : 3.5) + cl(cvp - 8, 0, 22) * .3 - s.osm, icp = cl(iv <= buf ? 7 + 5 * Math.max(iv, -8) / buf : 12 * Math.exp((iv - buf) / 30), 2, 95), cpp = map - icp;
    if (dt) { const isch = (cpp < 60 ? (60 - cpp) * .0045 : 0) + (spo2 < 90 ? (90 - spo2) * .007 : 0) + (s.paco2 < 30 && s.tbi ? (30 - s.paco2) * .004 : 0) + (s.temp > 38 && s.tbi ? (s.temp - 38) * .012 : 0) + (s.na < 135 && s.tbi ? (135 - s.na) * .003 : 0) + (s.gluc < 60 ? .05 : 0);
      if (s.tbi) s.brainEdema += (s.tbi * .02 + isch * (.5 + s.tbi)) * dt; else if (cpp < 40 || spo2 < 70) s.brainEdema += isch * .4 * dt; s.sbi += isch * dt * (s.tbi ? 1.6 : .7); s.osm = tow(s.osm, 0, dt, 260); }
    const gcsRaw = Math.min(m.gcsCap, 15) - m.gcsSub - (icp > 20 ? (icp - 20) / 4.5 : 0) - (cpp < 50 ? (50 - cpp) / 6 : 0) - (map < 55 ? (55 - map) / 5 : 0) - (spo2 < 85 ? (85 - spo2) / 4 : 0) - (s.paco2 > 70 ? (s.paco2 - 70) / 8 : 0) - (s.gluc < 50 ? 6 : 0) - (s.na < 120 ? 3 : 0) - s.sed * 11 - s.sbi / 30, gcs = Math.round(cl(gcsRaw, 3, 15));
    const pupils = m.pupil || (icp > 50 ? 'both fixed and dilated' : icp > 30 && m.mass ? (m.mass === 'R' ? 'right' : 'left') + ' dilated, slow' : 'equal and reactive');
    // kidneys
    const perf = cl((map - iap * .6 - 48) / 30, 0, 1) * cl(co / coN / .55, 0, 1), gfr = s.gfr0 * (1 - s.aki) * m.gfr, anuric = s.gfr0 < .08;
    if (dt) { if (perf < .4) s.aki = cl(s.aki + (.4 - perf) * dt / 200, 0, .96); s.aki = cl(s.aki + m.tox * dt, 0, .96); if (!anuric && o.k > 4.6) s.k -= (s.k - 4.3) * .0035 * gfr * perf * dt; s.cr = tow(s.cr, cl((s.pt.sex === 'F' ? .8 : .95) * (s.crMul || 1) / Math.max(.06, (1 - s.aki) * Math.max(perf, .15) ** .5), .4, 14), dt, 1500); }
    const uo = anuric ? 0 : Math.max(0, Math.min(kg, s.ibw * 1.25) * gfr / Math.max(s.gfr0, .3) * Math.pow(perf, 1.1) * cl(plv * 1.7 - .7, .2, 1.35) * (1 + m.uo) + (s.gluc > 250 ? kg * .8 : 0) * perf);
    Object.assign(o, {t: s.t, hr: Math.round(s.arrest ? 0 : hr), rhythm: s.arrest ? s.arrest.rhythm : (m.rhythm || 'sinus rhythm').replace(/^sinus (tachycardia|bradycardia|rhythm)/, hr > 100 ? 'sinus tachycardia' : hr < 60 ? 'sinus bradycardia' : 'sinus rhythm'), sbp: Math.round(sbp), dbp: Math.round(dbp), map: map, cvp: cvp, pcwp: pcwp, co: co, sv: sv, svr: svr, C,
      spo2, pao2: pao2, paco2: s.paco2, fio2, peep, rr: Math.round(rr), vt: Math.round(vt), etco2: Math.round(cl(s.paco2 * (1 - (vd - .3) * .95), 4, 120) * (rr ? 1 : 0)), pplat, crs, qs, ph, hco3, be, lact: s.lact, do2, er, icp, cpp, gcs, pupils, uo, temp: s.temp, hb: s.hb, plt: s.plt, fib: s.fib, inr, k: cl(s.k + cl((7.4 - ph) * 2.6, -.6, 1.6), 1.5, 9.5), ca: s.ca, na: s.na, gluc: s.gluc, cr: s.cr, ck: s.ck, iap, cohb: s.cohb || 0, bleed: m.bleed, bleedBy: m.bleedBy, plv, water: s.water, si: hr / Math.max(sbp, 1), pain: m.pain, symp: s.symp, vd, mass: m.mass, rec, wT});
    s.m = {leak: m.leak, obst, shunt: m.shunt, shuntR: m.shuntR, mech, drive, comp: m.comp, icv: m.icv, svr: m.svr, ino: m.ino, coag: m.coag, airway: m.airway, sympCap: m.sympCap, chrono: m.chrono, press: m.press, gcsCap: m.gcsCap, vo2: m.vo2, iapAdd: m.iap, ven: m.ven};
    if (dt) { s.t = Math.round((s.t + dt) * 1000) / 1000;
      const why = []; if (map < 38) why.push('no blood pressure'); if (spo2 < 55) why.push('no oxygen'); if (o.k > 7.4 + (s.caProt !== undefined && s.t - s.caProt < 50 ? .9 : 0)) why.push('potassium ' + o.k.toFixed(1)); if (ph < 6.75) why.push('pH ' + ph.toFixed(2)); if (s.temp < 28) why.push('temperature ' + s.temp.toFixed(1));
      if (why.length) { s.crit += dt; if (s.crit >= 3 && !s.arrest) s.arrest = {t: s.t, why, rhythm: o.k > 7.4 || s.temp < 28 ? 'ventricular fibrillation' : 'pulseless electrical activity'}; } else s.crit = Math.max(0, s.crit - dt); }
  }
  WB.step = step;
})(typeof window !== 'undefined' ? window : globalThis);
