// Hand-held Doppler sounds, synthesised: the pitch follows blood velocity, so a normal artery gives the crisp
// triphasic "whoosh-whip-whoosh", disease flattens it to biphasic then a low monophasic hum, an occluded artery is
// silent, and a vein gives a soft wind-like sound that rises and falls with breathing.
let ctx = null, src = null;
const WAVES = {
  tri:ph => 1.0 * Math.exp(-(((ph - 0.08) / 0.035) ** 2)) - 0.38 * Math.exp(-(((ph - 0.2) / 0.035) ** 2)) + 0.18 * Math.exp(-(((ph - 0.31) / 0.04) ** 2)),
  bi:ph => 0.85 * Math.exp(-(((ph - 0.1) / 0.05) ** 2)) - 0.22 * Math.exp(-(((ph - 0.24) / 0.045) ** 2)),
  mono:ph => 0.38 * Math.exp(-(((ph - 0.2) / 0.13) ** 2)) + 0.12,
  bound:ph => 1.25 * Math.exp(-(((ph - 0.08) / 0.035) ** 2)) - 0.5 * Math.exp(-(((ph - 0.2) / 0.04) ** 2)) + 0.2 * Math.exp(-(((ph - 0.32) / 0.04) ** 2)),
};
export function dopplerKind(grade, flow) {
  if (grade === 0 && flow < 0.12) return 'none';
  if (grade === 3) return 'bound';
  if (flow > 0.8 && grade >= 2) return 'tri';
  if (flow > 0.45) return 'bi';
  return 'mono';
}
export function stopDoppler() { if (src) { try { src.stop(); } catch (e) {} src = null; } }
export function playDoppler(kind, hr = 72, secs = 4) {
  stopDoppler();
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  const sr = ctx.sampleRate, n = Math.floor(sr * secs), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
  let ph1 = 0, ph2 = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr; let v;
    if (kind === 'venous') v = 0.22 + 0.14 * Math.sin(2 * Math.PI * t / 4 - 1);
    else if (kind === 'none') v = 0;
    else v = WAVES[kind]((t * hr / 60) % 1);
    const a = Math.min(1, Math.abs(v)), f = 140 + 1500 * a;
    ph1 += 2 * Math.PI * f / sr; ph2 += 2 * Math.PI * f * 1.37 / sr;
    // a band of noise plus two tones around the Doppler shift sounds like moving blood
    lp += 0.35 * ((Math.random() * 2 - 1) - lp);
    d[i] = a * (0.38 * Math.sin(ph1) + 0.22 * Math.sin(ph2) + 0.5 * lp) * 0.6 + (Math.random() * 2 - 1) * 0.004;
  }
  src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const g = ctx.createGain(); g.gain.value = 0.7; src.connect(g).connect(ctx.destination); src.start();
  setTimeout(stopDoppler, secs * 2000);
}
