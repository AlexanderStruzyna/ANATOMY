// Whole-patient simulator: the bedside monitor. Traces and numbers are drawn from the same state the body shows.
const G = (x, m, w) => Math.exp(-((x - m) * (x - m)) / (2 * w * w));
export class Monitor {
  constructor(el) {
    this.el = el; this.cv = el.querySelector('canvas'); this.x = this.cv.getContext('2d'); this.nb = el.querySelector('.mn'); this.ti = el.querySelector('.mh span'); this.o = null; this.t = 0; this.last = 0; this.px = 0; this.bt = 0; this.per = .8; this.prev = [0, 0, 0]; this.br = 0;
    this.loop = this.loop.bind(this); requestAnimationFrame(this.loop); new ResizeObserver(() => this.size()).observe(this.cv); this.size();
  }
  size() { const r = this.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; this.W = this.cv.width = Math.round(r.width * d); this.H = this.cv.height = Math.round(r.height * d); this.d = d; this.px = 0; this.x.fillStyle = '#02080b'; this.x.fillRect(0, 0, this.W, this.H); }
  set(s) {
    const o = s.o, a = !!s.arrest, icp = s.done && (s.done.icpmon !== undefined || s.done.evd !== undefined);
    this.o = {hr: o.hr, rh: o.rhythm || '', sbp: o.sbp, dbp: o.dbp, map: o.map, spo2: o.spo2, rr: s.vent ? s.vent.rr : o.rr, et: o.etco2, vent: !!s.vent, arrest: a, k: o.k, temp: o.temp};
    this.ti.textContent = a ? 'Cardiac arrest: ' + o.rhythm : o.rhythm === 'af' ? 'Atrial fibrillation' : o.rhythm ? o.rhythm[0].toUpperCase() + o.rhythm.slice(1) : '';
    const cell = (c, n, v, bad) => `<div class="${c}${bad ? ' bad' : ''}"><small>${n}</small><b>${v}</b></div>`;
    this.nb.innerHTML = cell('c-hr', 'Heart rate', a ? '0' : o.hr, o.hr > 130 || o.hr < 45) + cell('c-bp', 'Pressure', a ? '--/--' : `${o.sbp}/${o.dbp} <small style="display:inline;font-size:13px">(${Math.round(o.map)})</small>`, o.map < 65) + cell('c-sp', 'Saturation', Math.round(o.spo2) + '%', o.spo2 < 90) + cell('c-rr', 'Breaths', (s.vent ? s.vent.rr : o.rr) + (s.vent ? ' <small style="display:inline;font-size:13px">vent</small>' : ''), !s.vent && (o.rr > 30 || o.rr < 8)) +
      cell('c-co', 'End CO2', s.vent ? o.etco2 : '--', false) + cell('c-t', 'Temp °F', (o.temp * 1.8 + 32).toFixed(1), o.temp < 35 || o.temp > 39) + cell('c-g', 'GCS', o.gcs, o.gcs <= 8) + (icp ? cell('c-icp', 'ICP / CPP', `${Math.round(o.icp)} / ${Math.round(o.cpp)}`, o.icp > 22 || o.cpp < 60) : cell('c-icp', 'Urine /h', Math.round(o.uo), o.uo < 20));
  }
  ecg(p, o) {
    const r = o.rh; if (o.arrest) return /fibrillation/.test(r) ? .35 * Math.sin(this.t * 31) * Math.sin(this.t * 7.3) + .2 * Math.sin(this.t * 19.7) : .5 * G(p, .3, .05) - .2 * G(p, .42, .06);
    if (/sine wave/.test(r)) return .7 * Math.sin(p * 6.283);
    if (/^ventricular tachycardia/.test(r) || (/runs of ventricular/.test(r) && this.nbeat % 12 > 7)) return .95 * G(p, .24, .09) - .55 * G(p, .62, .12);
    const paced = /^paced/.test(r), chb = /heart block/.test(r);   // wide beats: after a spike, or on their own while the P waves march through
    if (paced || chb) return (chb ? .1 * G(((this.t % .72) + .72) % .72, .1, .028) + (/spikes/.test(r) && this.t % .86 < .012 ? .9 : 0) : 0) + (paced && p > .2 && p < .212 ? 1 : 0) + (paced ? -1 : 1) * (1 * G(p, .25, .024) - .3 * G(p, .31, .03)) + (paced ? .3 : -.25) * G(p, .55, .06);
    const af = /fibrillation|af\b/.test(r) || r === 'af', wide = /wide/.test(r) || o.k > 6.3 ? 2.2 : 1, peak = /peaked/.test(r) || o.k > 5.9 ? 2.2 : 1, ste = /ST elevation/.test(r) ? .28 : /ST depression/.test(r) ? -.2 : 0, j = /Osborn/.test(r) ? .3 : 0;
    let y = af ? .035 * Math.sin(this.t * 41) + .03 * Math.sin(this.t * 57) : (wide > 1.5 ? .04 : .11) * G(p, .1, .025);
    y += -.12 * G(p, .215, .008 * wide) + 1 * G(p, .24, .011 * wide) - .25 * G(p, .268, .011 * wide) + j * G(p, .3, .018) + ste * (p > .27 && p < .46 ? Math.min(1, (p - .27) * 30) * Math.min(1, (.46 - p) * 12) : 0) + .22 * peak * G(p, .5, .045 / Math.sqrt(peak));
    if (/ectopic/.test(r) && this.nbeat % 5 === 4) y = -.2 * G(p, .2, .03) + .9 * G(p, .26, .035) - .5 * G(p, .42, .07);
    return y;
  }
  loop(n) {
    requestAnimationFrame(this.loop); const dt = Math.min(.1, (n - this.last) / 1000); this.last = n; if (!this.o || document.hidden || this.el.hidden || this.el.classList.contains('off') || !this.W) return; this.t += dt;
    const o = this.o, x = this.x, W = this.W, H = this.H, d = this.d, sp = W / 5.5, x0 = this.px, x1 = x0 + sp * dt, rows = [H * .27, H * .62, H * .9], hr = o.arrest ? (/fibrillation/.test(o.rh) ? 0 : 38) : Math.max(20, o.hr);
    this.bt += dt; if (this.bt >= this.per) { this.bt = 0; this.nbeat = (this.nbeat || 0) + 1; const af = /fibrillation|^af$/.test(o.rh) && !o.arrest; this.per = hr ? 60 / hr * (af ? .7 + Math.random() * .6 : 1) : 1; }
    const p = Math.min(.999, this.bt / this.per), e = this.ecg(p, o), pp = Math.max(4, o.sbp - o.dbp), q = Math.max(0, p - .3) / .7;
    const art = o.arrest ? 0 : (p < .3 ? 0 : (Math.exp(-q * 3.2) * Math.sin(Math.min(1, q * 7) * 1.5708) + .18 * G(q, .42, .05))) * pp + o.dbp;
    this.br += dt * Math.max(0, o.rr) / 60; const bp = this.br % 1, cap = o.rr > 0 && o.et > 0 ? (bp > .4 ? Math.min(1, (bp - .4) * 14) * (bp > .93 ? (1 - bp) * 14 : 1) * (1 + (bp - .4) * .12) : 0) : 0;
    const pl = o.arrest ? 0 : (p < .34 ? 0 : Math.exp(-(p - .34) * 3.4) * Math.sin(Math.min(1, (p - .34) * 6) * 1.5708)) * Math.min(1, Math.max(.12, (o.map - 35) / 45));
    const ys = [rows[0] - e * H * .19, rows[1] + H * .06 - (art / 200) * H * .3, rows[2] - (o.vent ? cap * Math.min(1.3, o.et / 40) * H * .17 : pl * H * .15)], col = ['#58f07a', '#ff6f66', o.vent ? '#ffe36e' : '#63d2ff'];
    const gap = 14 * d; x.fillStyle = '#02080b'; if (x1 + gap <= W) x.fillRect(x0, 0, x1 - x0 + gap, H); else { x.fillRect(x0, 0, W - x0, H); x.fillRect(0, 0, gap, H); }
    x.lineWidth = 1.6 * d; x.lineJoin = 'round'; for (let i = 0; i < 3; i++) { x.strokeStyle = col[i]; x.beginPath(); x.moveTo(x0, this.prev[i] || ys[i]); x.lineTo(Math.min(x1, W), ys[i]); x.stroke(); this.prev[i] = ys[i]; }
    this.px = x1 >= W ? 0 : x1;
  }
}
