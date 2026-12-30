// Names beside the body, the way an anatomy atlas does it (2026-12-29).
// The names used to lie on top of the parts they name: on a phone they covered half of the body, and close together they covered each
// other or blinked on and off. Here they stand in two columns left and right of the body, each with a thin line to its place. While
// the model turns, the end of the line stays on its part, the name itself glides, keeps its side and its order as long as it can, and
// keeps off the buttons and cards that lie on the picture.
//   const N = names(host);                             host: the layer over the picture that holds the name elements
//   N.begin(); N.add(el, x, y, {pri, to}); ... ; N.end({box, proj});
// x, y: the place of the part in the picture; pri: 0 is shown first when there is not room for all; to: 0 left, 1 right, for a part near the middle; box: [x0, y0, z0, x1, y1, z1] of
// what the view shows and proj(x, y, z) -> [px, py]: the columns stand close to it if the picture is wider than the body.
const NS = 'http://www.w3.org/2000/svg', M = 6, GAP = 5, AIR = 16;
let css = false;
function style() {
  if (css) return; css = true; const s = document.createElement('style'); s.id = 'atlasnames';
  s.textContent = `.lbl.atl{position:absolute;left:0;top:0;margin:0!important;white-space:normal;text-wrap:balance;line-height:1.16;box-sizing:border-box;max-width:var(--atw,190px);min-width:min-content;padding:1px 6px 2px;background:rgba(7,11,17,.66);border-width:0;border-style:solid;border-radius:4px;pointer-events:none;will-change:transform;animation:atlin .2s ease-out;opacity:1}
.lbl.atl.l{text-align:right;border-right-width:2.5px}.lbl.atl.r{text-align:left;border-left-width:2.5px}.lbl.atl .stem{display:none}
#labels>.atl.__lbx,#labels>svg.__lbx{visibility:visible!important}
@keyframes atlin{from{opacity:0}}
svg.atl{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden}
svg.atl path{fill:none;stroke-linejoin:round;stroke-linecap:round}
svg.atl .c{stroke:#05080c;stroke-opacity:.5;stroke-width:3}svg.atl .n{stroke:#e8f0f7;stroke-opacity:.85;stroke-width:1.1}svg.atl .d{fill:#fff;stroke:#05080c;stroke-opacity:.65;stroke-width:1.2}
svg.atl .s{stroke:#ffd166;stroke-width:1.6}svg.atl .sd{fill:#ffd166;stroke:#05080c;stroke-opacity:.65;stroke-width:1.2}`;
  document.head.appendChild(s);
}
// where the line of a part ends: a place on its surface, as [x, y, z]. dir: from where it is looked at (to the camera); at: [x, y, z] near which
// it should be, null for a coordinate that does not matter (a vessel at the height of the hip: [null, 88, null]); without it: its middle
export function spot(obj, dir, at) {
  const P = []; obj.updateWorldMatrix(true, true); obj.traverse(o => { const a = o.isMesh && o.geometry?.attributes.position; if (!a) return; const n = a.count, st = Math.max(1, Math.floor(n / 1500)), m = o.matrixWorld.elements;
    for (let i = 0; i < n; i += st) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); P.push([m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]); } });
  if (!P.length) return null; const c = [0, 0, 0]; let best = null, bd = 1e9;
  if (at) { const w = at.map(v => v === null || v === undefined ? 0 : 1); let n = 0; for (const p of P) { const d = Math.hypot(...p.map((v, i) => w[i] ? v - at[i] : 0)); if (d < bd) { bd = d; best = p; } } for (const p of P) if (Math.hypot(...p.map((v, i) => w[i] ? v - at[i] : 0)) < bd + 0.6) { n++; for (let i = 0; i < 3; i++) c[i] += p[i]; }
    return w[0] + w[1] + w[2] > 1 ? best : c.map(v => v / n); }
  for (const p of P) for (let i = 0; i < 3; i++) c[i] += p[i] / P.length; const l = Math.hypot(...dir) || 1, d = dir.map(v => v / l);
  for (const p of P) { const q = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], z = q[0] * d[0] + q[1] * d[1] + q[2] * d[2], r = Math.hypot(q[0] - z * d[0], q[1] - z * d[1], q[2] - z * d[2]) - 0.05 * z; if (r < bd) { bd = r; best = p; } }
  return best;
}
export function names(host) {
  style(); const REC = new Map(), F = {}; let list = [], svg = null, P = {}, obs = [], obsAt = 0, t0 = 0, col = [[], []], put = '';
  // as wide as its longest line, not as wide as it may be (a text of two lines would leave an empty stripe)
  // All names of one picture together, first the asking, then the writing: a question after a change makes the browser lay out the page anew
  function sizes(L) {
    for (const r of L) r.el.style.width = '';
    const wd = L.map(({el}) => { const g = document.createRange(); g.selectNodeContents(el); let a = 1e9, b = -1e9; for (const q of g.getClientRects()) { a = Math.min(a, q.left); b = Math.max(b, q.right); }
      const cs = getComputedStyle(el), w = Math.ceil(b - a + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 2.5) + 2; return b > a && w < el.offsetWidth ? w : 0; });
    L.forEach((r, i) => { if (wd[i]) r.el.style.width = wd[i] + 'px'; }); for (const r of L) { r.w = r.el.offsetWidth; r.h = r.el.offsetHeight; }
  }
  const LT = window.__lite || {}, still = () => !(LT.moving && LT.moving());       // (../lite.js)
  let again = 0;
  function draw(k, d) { if (F[k] === d) return; F[k] = d; P[k].setAttribute('d', d); }
  function sheet() { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'atl'); svg.setAttribute('aria-hidden', 'true'); for (const k of ['c', 'n', 's', 'd', 'sd']) { P[k] = document.createElementNS(NS, 'path'); P[k].setAttribute('class', k); svg.appendChild(P[k]); F[k] = ''; } host.prepend(svg); }
  // what lies on the picture besides the names: buttons, cards, the body map. Looked up a few times a second
  function look(W, H, now) {
    if (now - obsAt < (still() ? 350 : 2500)) return; obsAt = now; obs = []; const st = host.parentElement, b = host.getBoundingClientRect(); if (!st) return;
    const see = (o, deep) => { for (const e of o.children) { if (e === host || e.tagName === 'CANVAS' || e.tagName === 'SCRIPT' || e.tagName === 'STYLE' || e.classList.contains('lbl')) continue; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) { if (deep) see(e, deep - 1); continue; }
      const x0 = r.left - b.left, y0 = r.top - b.top, x1 = x0 + r.width, y1 = y0 + r.height; if (x1 < 0 || y1 < 0 || x0 > W || y0 > H) continue;
      const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < 0.05) continue;
      if (r.width * r.height > W * H * 0.55 || cs.backgroundColor === 'rgba(0, 0, 0, 0)' && cs.borderTopWidth === '0px' && e.children.length && deep) { if (deep) see(e, deep - 1); continue; } obs.push([x0 - 3, y0 - 3, x1 + 3, y1 + 3]); for (const c of e.children) { const q = c.getBoundingClientRect(); if (q.width > 4 && q.height > 4 && (q.left < r.left - 2 || q.right > r.right + 2 || q.top < r.top - 2 || q.bottom > r.bottom + 2) && q.width < W * 0.5) obs.push([q.left - b.left - 3, q.top - b.top - 3, q.right - b.left + 3, q.bottom - b.top + 3]); } } };
    see(st, 3);
    for (const e of host.children) if (!e.classList.contains('atl') && e.tagName !== 'svg' && e.style.display !== 'none') { const r = e.getBoundingClientRect(); if (r.width > 3 && r.width < W * 0.7) obs.push([r.left - b.left - 3, r.top - b.top - 3, r.right - b.left + 3, r.bottom - b.top + 3]); }      // tags of other parts of the page (a step, a device, a lead)
  }
  // one column: every name as close to the height of its part as its neighbors allow. The buttons cut the edge into stretches; which names
  // stand in which stretch is tried out, there are only a handful of each. False: they do not all fit
  const Q = [], O = [];
  function run(L, i, j, a, b) {
    let o = 0, c = 0, k = i; const B = []; for (let m = i; m < j; m++) o += L[m].h + (m > i ? GAP : 0); const hi = b - o; if (hi < a - 0.5) return Infinity; o = 0;
    for (let m = i; m < j; m++) { const r = L[m]; let g = {z:r.ay - r.h / 2 - o, w:r.pri < 0.5 ? 4 : 1, n:1}; O[m] = o; o += r.h + GAP; while (B.length && B[B.length - 1].z > g.z) { const e = B.pop(); g = {z:(e.z * e.w + g.z * g.w) / (e.w + g.w), w:e.w + g.w, n:e.n + g.n}; } B.push(g); }
    for (const g of B) for (let m = 0; m < g.n; m++, k++) { const r = L[k], q = Math.max(a, Math.min(hi, g.z)) + O[k], d = q + r.h / 2 - r.ay; Q[k] = q; c += (r.pri < 0.5 ? 4 : 1) * d * d; } return c;
  }
  function stack(L, seg) {
    const n = L.length; if (!n) return true; let best = Array(n + 1).fill(Infinity); best[0] = 0; const from = [];
    for (const s of seg) { const nb = best.slice(), fr = Array(n + 1).fill(-1); for (let k = 1; k <= n; k++) for (let i = 0; i < k; i++) if (best[i] < Infinity) { const c = best[i] + run(L, i, k, s[0], s[1]); if (c < nb[k]) { nb[k] = c; fr[k] = i; } } best = nb; from.push(fr); }
    if (best[n] === Infinity) return false; for (let s = seg.length - 1, k = n; s >= 0 && k > 0; s--) { const i = from[s][k]; if (i < 0) continue; run(L, i, k, seg[s][0], seg[s][1]); for (let m = i; m < k; m++) L[m].ty = Q[m]; k = i; } return true;
  }
  // the free stretches of the edge between x = a and b
  const free = (a, b, stop, H) => { const h = stop.filter(o => o[0] < b && o[2] > a).sort((p, q) => p[1] - q[1]), seg = []; let at = 3; for (const o of h) { if (o[1] - at > 15) seg.push([at, o[1]]); at = Math.max(at, o[3]); } if (H - 3 - at > 15) seg.push([at, H - 3]); return seg; };
  const sum = seg => seg.reduce((v, s) => v + s[1] - s[0], 0), lane = [0, 0]; let wm = 0;      // wm: width of the widest name; shrinks slowly, so that the column does not hop with every name that comes or goes
  return {
    begin() { list = []; },
    add(el, x, y, o = {}) { list.push([el, x, y, o]); },
    clear() { list = []; this.end(); },
    end(v = {}) {
      const now = performance.now(), dt = Math.min(100, now - t0); t0 = now; const {w:W, h:H} = LT.size ? LT.size(host) : {w:host.clientWidth, h:host.clientHeight}; if (!W || !H) return; if (!svg || !svg.isConnected) sheet();
      if (list.length) look(W, H, now); const stop = v.clear && v.clear.length ? obs.concat(v.clear.map(q => [q[0] - q[2], q[1] - q[2], q[0] + q[2], q[1] + q[2]])) : obs;      // clear: places [x, y, r] no name may cover
      const small = W < 560, mw = Math.round(small ? Math.min(124, W * 0.33) : Math.min(200, W * 0.24)); if (put !== mw + '') { put = mw + ''; host.style.setProperty('--atw', mw + 'px'); for (const r of REC.values()) r.key = ''; }
      let x0 = 1e9, x1 = -1e9; if (v.box && v.proj) for (let i = 0; i < 8; i++) { const p = v.proj(v.box[i & 1 ? 3 : 0], v.box[i & 2 ? 4 : 1], v.box[i & 4 ? 5 : 2]); if (!p) { x0 = -1; x1 = W + 1; break; } x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
      if (x0 > x1) { x0 = 0; x1 = W; } const mid = Math.max(W * 0.3, Math.min(W * 0.7, (Math.max(0, x0) + Math.min(W, x1)) / 2));
      // who takes part
      const on = new Set(), A = []; for (const [el, x, y, o] of list) { if (x < 0 || y < 0 || x > W || y > H) continue; let r = REC.get(el); if (r && r.off > now) continue; if (!r) { r = {el, side:-1, on:0}; REC.set(el, r); el.classList.add('atl'); el.__nm = true; } on.add(r); r.ax = x; r.ay = y; r.pri = o.pri === undefined ? 1 : o.pri; r.to = o.to; A.push(r); }
      for (const r of REC.values()) if (!on.has(r)) { if (r.on !== -1) { r.on = -1; r.el.style.display = 'none'; r.side = -1; } if (!r.el.isConnected) REC.delete(r.el); }
      const due = now > again && still(), ask = []; if (due) again = now + (now > 2e4 ? 6000 : 900);      // measured again now and then: a font may arrive late, the text size can be changed
      for (const r of A) { const k = r.el.textContent + r.el.className.replace(/ [lr]\b| __lbx\b/g, ''); if (r.key !== k || !r.w || due) { r.key = k; if (r.on !== 1) r.el.style.display = 'block'; ask.push(r); } } if (ask.length) sizes(ask);
      // the side: where the part is. A name keeps its side until the part is clearly on the other one; parts in the middle fill the emptier column
      const near = W * (small ? 0.06 : 0.04), load = [0, 0]; A.sort((a, b) => a.pri - b.pri);
      // where the columns stand: close to the body if it leaves room, otherwise at the edge of the picture; beside a slider or a list that takes
      // up much of the edge, if no part lies there
      wm = Math.max(40, ...A.map(r => r.w), wm - dt * 0.03); const wide = wm, S = [0, 1].map(s => {
        const a = s ? Math.min(W - M - wide, Math.max(x1 + AIR, W * 0.5)) : Math.max(M, Math.min(x0 - AIR, W * 0.5) - wide), seg = free(a, a + wide, stop, H); let best = {a, seg, f:sum(seg), in:0}; if (small || best.f > H * 0.72) { lane[s] = 0; return best; }
        const P = A.filter(r => (r.side >= 0 ? r.side : r.ax < mid ? 0 : 1) === s).map(r => r.ax), slack = lane[s] ? 0 : 24, lim = P.length ? s ? Math.max(...P) + 14 + slack : Math.min(...P) - 14 - slack : mid;
        for (const o of stop) { if (o[0] >= a + wide || o[2] <= a || o[3] - o[1] < 40) continue; const b = s ? o[0] - wide - 6 : o[2] + 6; if (s ? b < lim : b + wide > lim) continue; const g = free(b, b + wide, stop, H), f = sum(g); if (f > best.f * 1.3) best = {a:b, seg:g, f, in:1}; }
        lane[s] = best.in; return best;
      }), room = [S[0].f, S[1].f];
      const keep = []; for (const r of A) if (Math.abs(r.ax - mid) > near || r.side >= 0 || r.to >= 0) { let s = r.side; if (s < 0 || (s ? mid - r.ax : r.ax - mid) > near * 1.8) s = Math.abs(r.ax - mid) <= near && r.to >= 0 ? r.to : r.ax < mid ? 0 : 1; r.ns = s; if (load[s] + r.h > room[s]) { r.ns = -1; keep.push(r); } else load[s] += r.h + GAP; } else keep.push(r);
      for (const r of keep) { let s = room[0] - load[0] >= room[1] - load[1] ? 0 : 1; if (load[s] + r.h > room[s]) { s = -1; } else if (Math.abs(r.ax - mid) > W * 0.3 && (s ? r.ax < mid : r.ax > mid)) s = -1; r.ns = s; if (s >= 0) load[s] += r.h + GAP; }
      const was = col; col = [[], []];
      for (const r of A) {
        if (r.ns < 0) { if (r.on !== 0) { r.el.style.display = 'none'; r.on = 0; } r.side = -1; continue; }
        if (r.on !== 1) r.el.style.display = 'block'; else if (r.side >= 0 && r.ns !== r.side) { r.el.style.animation = 'none'; void r.el.offsetWidth; r.el.style.animation = ''; }      // changes the side: fades in there
        if (r.on !== 1 || r.ns !== r.side) { r.on = 1; r.fresh = true; r.side = r.ns; r.el.classList.toggle('l', !r.side); r.el.classList.toggle('r', !!r.side); } col[r.side].push(r);
      }
      for (let s = 0; s < 2; s++) {                      // the order of last time; new names at their height; two change places only when their parts have clearly passed each other
        const now2 = new Set(col[s]), L = was[s].filter(r => now2.delete(r)); for (const r of now2) { let i = L.findIndex(q => q.ay > r.ay); L.splice(i < 0 ? L.length : i, 0, r); r.late = true; }
        for (let n = L.length, swap = true; swap && n-- > 0;) { swap = false; for (let i = 0; i + 1 < L.length; i++) if (L[i].ay > L[i + 1].ay + (L[i].late || L[i + 1].late ? 0 : 9)) { const q = L[i]; L[i] = L[i + 1]; L[i + 1] = q; swap = true; } }
        for (const r of L) r.late = false; col[s] = L;
      }
      let c = '', d = '', s2 = '', d2 = '', dots = '', moves = false; const k = 1 - Math.exp(-dt / 70);
      for (let s = 0; s < 2; s++) {
        const L = col[s]; while (!stack(L, S[s].seg)) { let i = 0; L.forEach((r, k) => { if (r.pri >= L[i].pri) i = k; }); const r = L.splice(i, 1)[0]; r.el.style.display = 'none'; r.on = 0; r.side = -1; r.off = now + 500; }      // no room for all: the least important one goes
        for (const r of L) {
          const tx = S[s].in || !small ? s ? S[s].a : S[s].a + wide - r.w : s ? Math.min(W - M - r.w, Math.max(x1 + AIR, W * 0.5)) : Math.max(M, Math.min(x0 - AIR, W * 0.5) - r.w);      // on a phone each name keeps to the edge, elsewhere they line up toward the body
          if (r.fresh) { r.x = tx; r.y = r.ty; r.fresh = false; } else { r.x += (tx - r.x) * k; r.y += (r.ty - r.y) * k; if (Math.abs(tx - r.x) < 0.3) r.x = tx; if (Math.abs(r.ty - r.y) < 0.3) r.y = r.ty; if (r.x !== tx || r.y !== r.ty) moves = true; }
          const t = `translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px)`; if (r.t !== t) { r.t = t; r.el.style.transform = t; }
          const ex = s ? r.x : r.x + r.w, ey = r.y + r.h / 2, bx = ex + (s ? -7 : 7), strong = r.pri < 0.5, R = strong ? 3 : 2.2, X = r.ax.toFixed(1), Y = r.ay.toFixed(1);
          let p; const q = `M${(r.ax - R).toFixed(1)} ${Y}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`;
          if (s ? r.ax < ex - 9 : r.ax > ex + 9) p = `M${ex.toFixed(1)} ${ey.toFixed(1)}L${bx.toFixed(1)} ${ey.toFixed(1)}L${X} ${Y}`;
          else if (r.ay > r.y - 4 && r.ay < r.y + r.h + 4) continue;      // the name lies on its part: no line
          else p = `M${Math.max(r.x + 4, Math.min(r.x + r.w - 4, r.ax)).toFixed(1)} ${(r.ay < r.y ? r.y : r.y + r.h).toFixed(1)}L${X} ${Y}`;
          c += p; if (strong) { s2 += p; d2 += q; } else { d += p; dots += q; }
        }
      }
      draw('c', c); draw('n', d); draw('s', s2); draw('d', dots); draw('sd', d2); return moves;
    },
    shown() { return col[0].concat(col[1]).map(r => [r.el.textContent, r.side, Math.round(r.x), Math.round(r.y), r.w, r.h]); },
  };
}
