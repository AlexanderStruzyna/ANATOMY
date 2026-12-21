// Organ components explorer, shared by every ANATOMY simulator.
// Each simulator ships a components.js that sets window.ORGAN_PARTS (organs broken into parts, layers, tissue and cells,
// each with what it is, what it does, why it matters clinically and a real image) and partsimg.js (window.PARTS_IMG:
// image slug -> [file, Wikimedia Commons title]). Organ: {aka, sum, pics:[[caption, image search]], groups:[[group, [[name,
// what and where, what it does, clinical, image search]]]]}; image slugs are slug(organ+' '+part) and slug(organ+' pic '+i).. This file adds a "🔬 Parts" button and a movable, resizable panel:
// pick an organ, open any component, see a real photo, micrograph or scan of it, and test yourself with flashcards.
// When a simulator's own info card names an organ in its title, a "🔬 Break down" button is added to that card.
// A simulator can set window.OrganPartsFocus = (organName, partName) => {...} to fly its 3D model to the organ.
(() => {
  if (window.OrganParts) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const D = () => window.ORGAN_PARTS || {};
  const IM = () => Object.assign({}, window.PARTS_IMG, window.PARTS_IMG2);
  const here = (location.pathname.match(/\/([^/]+)\/(index\.html)?$/) || [])[1] || 'sim';
  const css = `#opbtn{position:fixed;touch-action:none;left:calc(10px + env(safe-area-inset-left,0px));bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:9990;
background:rgba(12,18,24,.94);color:#e6eef4;border:1px solid #2bc4e0;border-radius:20px;padding:7px 13px;font:600 13.5px system-ui,-apple-system,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5)}
#opbtn:hover{background:#163244}
#oppanel{position:fixed;z-index:9995;left:60px;top:60px;width:min(460px,calc(100vw - 20px));height:min(640px,calc(100vh - 80px));height:min(640px,calc(100dvh - 80px));
min-width:260px;min-height:220px;max-width:calc(100vw - 8px);max-height:calc(100vh - 8px);display:none;flex-direction:column;background:rgba(10,16,22,.98);color:#e6eef4;
border:1px solid #3a5566;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.6);font:14px/1.45 system-ui,-apple-system,sans-serif;overflow:hidden;resize:both}
#oppanel.on{display:flex}
#oppanel .hd{display:flex;align-items:center;gap:6px;padding:8px 10px;background:#13222d;border-bottom:1px solid #253542;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}
#oppanel .hd b{flex:1;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#oppanel .hd button,#oppanel .tb button{background:#1c2c38;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:4px 9px;font:13px system-ui,sans-serif;cursor:pointer}
#oppanel .hd button:hover,#oppanel .tb button:hover{background:#24404f}
#oppanel .tb{display:flex;gap:6px;padding:8px 10px;border-bottom:1px solid #1e2d38;flex-wrap:wrap;align-items:center}
#oppanel .tb input{flex:1;min-width:120px;background:#0c151c;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:6px 9px;font:14px system-ui,sans-serif}
#oppanel .tb button.on{background:#14394a;border-color:#2bc4e0}
#oppanel .bd{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:8px 10px 14px;-webkit-overflow-scrolling:touch}
#oppanel .org{display:flex;gap:10px;align-items:center;padding:8px;border-radius:10px;cursor:pointer;border:1px solid transparent}
#oppanel .org:hover,#oppanel .org:focus{background:#162733;border-color:#2a4556;outline:none}
#oppanel .org .ph{display:flex;align-items:center;justify-content:center;font-size:26px}
#oppanel .org img,#oppanel .org .ph{width:54px;height:54px;object-fit:cover;border-radius:8px;flex:none;background:#1a2a35}
#oppanel .org small,#oppanel .muted{color:#9fb3c2;font-size:12.5px}
#oppanel .sum{margin:4px 0 10px;color:#cfdbe4}
#oppanel .hero{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:6px}
#oppanel .hero figure{margin:0;flex:none;width:150px}
#oppanel .hero img{width:150px;height:112px;object-fit:cover;border-radius:8px;cursor:zoom-in;background:#1a2a35}
#oppanel figcaption{font-size:11.5px;color:#9fb3c2;margin-top:2px}
#oppanel h4{margin:14px 0 6px;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#7fd6e8;border-bottom:1px solid #1e2d38;padding-bottom:3px}
#oppanel details{border:1px solid #22333f;border-radius:9px;margin:5px 0;background:#0f1a22}
#oppanel details[open]{background:#122230;border-color:#2a4a5c}
#oppanel summary{padding:7px 10px;cursor:pointer;list-style:none;display:flex;gap:8px;align-items:center}
#oppanel summary::-webkit-details-marker{display:none}
#oppanel summary::before{content:'▸';color:#7fd6e8;flex:none}#oppanel details[open]>summary::before{content:'▾'}
#oppanel summary .cam{margin-left:auto;font-size:12px;opacity:.8}
#oppanel .pc{padding:0 10px 10px 26px}
#oppanel .pc p{margin:5px 0}
#oppanel .pc .k{color:#7fd6e8;font-weight:600}
#oppanel .pc .nv{background:#10261e;border-left:3px solid #3fc78a;padding:5px 8px;border-radius:4px}
#oppanel .pc .cl{background:#2a1c14;border-left:3px solid #f0a050;padding:5px 8px;border-radius:4px}
#oppanel .pc img{display:block;max-width:100%;max-height:240px;border-radius:8px;margin:6px 0 2px;cursor:zoom-in;background:#1a2a35}
#oppanel .pc a,#oppanel figcaption a,#opzoom a{color:#8fd3ff}
#oppanel .hit{background:#3b3410;border-radius:3px}
#oppanel .fc{text-align:center;padding:10px}
#oppanel .fc .q{background:#122230;border:1px solid #2a4a5c;border-radius:10px;padding:14px;margin:8px 0;text-align:left}
#oppanel .fc .a{font-size:18px;font-weight:700;color:#7fd6e8;margin:10px 0}
#oppanel .fc button{background:#1c2c38;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:8px 14px;margin:4px;font:14px system-ui,sans-serif;cursor:pointer}
#oppanel .fc img{max-width:100%;max-height:200px;border-radius:8px}
#oppanel .grip{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#3a5566 50%,#3a5566 60%,transparent 60%,transparent 70%,#3a5566 70%,#3a5566 80%,transparent 80%)}
#opzoom{position:fixed;inset:0;z-index:10002;background:rgba(0,0,0,.88);display:none;align-items:center;justify-content:center;flex-direction:column;padding:12px;color:#ddd;font:13px system-ui,sans-serif}
#opzoom.on{display:flex}#opzoom img{max-width:100%;max-height:calc(100% - 50px);border-radius:6px;background:#0b1116}
.opchip{display:inline-block;margin:6px 0 2px;background:#14394a;color:#e6eef4;border:1px solid #2bc4e0;border-radius:14px;padding:4px 11px;font:600 12.5px system-ui,sans-serif;cursor:pointer}
.opchip:hover{background:#1d4d63}
.opfold{display:block;margin:4px 0 2px;max-width:100%;clear:both}
.opfold>summary{display:inline-flex;align-items:center;gap:5px;list-style:none;cursor:pointer;background:#10222c;color:#9fd8e8;border:1px solid #2b6a7c;border-radius:12px;padding:2px 10px;font:600 12px system-ui,sans-serif;user-select:none;-webkit-user-select:none;width:auto!important;max-width:100%}
.opfold>summary::-webkit-details-marker{display:none}.opfold>summary::marker{content:''}
.opfold>summary .ar{display:inline-block;transition:transform .15s;font-size:10px}.opfold[open]>summary .ar{transform:rotate(90deg)}
.opfold>summary:hover{border-color:#2bc4e0;color:#e6eef4}
.opfold .opchips{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
.opfold .opchip,aside .opfold .opchip{display:inline-block;width:auto!important;max-width:100%;margin:0;white-space:normal;text-align:left;padding:3px 10px;font-size:12px}
@media(max-width:600px){#oppanel{left:6px!important;right:6px;width:auto!important;top:auto!important;bottom:6px;height:min(72vh,600px)!important;height:min(72dvh,600px)!important;resize:none}
#opbtn{padding:8px 12px}#oppanel .hero figure{width:128px}#oppanel .hero img{width:128px;height:96px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const btn = document.createElement('button'); btn.id = 'opbtn'; btn.type = 'button';
  btn.title = 'Every organ broken into parts, layers and cells, plus how it all works, with real images'; btn.textContent = '🔬 Anatomy';
  const P = document.createElement('div'); P.id = 'oppanel'; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', 'Organ components');
  P.innerHTML = `<div class="hd"><button class="back" title="All organs" aria-label="All organs">◀</button><b>Anatomy and physiology</b><button class="min" title="Hide" aria-label="Hide">✕</button></div>
<div class="tb"><input type="search" placeholder="Search every part, cell, process and number…" aria-label="Search components"><button class="fcb" title="Test yourself on the parts">🃏 Flashcards</button></div>
<div class="bd" tabindex="-1"></div><div class="grip" aria-hidden="true"></div>`;
  const Z = document.createElement('div'); Z.id = 'opzoom'; Z.innerHTML = '<img alt=""><div class="cap"></div>';
  const bd = P.querySelector('.bd'), q = P.querySelector('input'), title = P.querySelector('.hd b'), back = P.querySelector('.back'), fcb = P.querySelector('.fcb');
  const mount = () => { document.body.appendChild(btn); document.body.appendChild(P); document.body.appendChild(Z); };
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);

  // ---------- images ----------
  const imgOf = key => { if (!key) return null; const A = window.PARTS_ALIAS || {}; const r = IM()[key] || IM()[A[key]]; return r ? {src: r[0].includes('/') ? r[0] : 'img/parts/' + r[0], t: r[1], u: r[2], c: r[3]} : null; };
  const credit = im => /^File:/.test(im.t) ? `<a href="https://commons.wikimedia.org/wiki/${encodeURIComponent(im.t.replace(/ /g, '_'))}" target="_blank" rel="noopener">Wikimedia Commons</a>`
    : im.u ? `<a href="${esc(im.u)}" target="_blank" rel="noopener">${esc(im.t)}</a>` : esc(im.t);
  const imgTag = (im, alt) => `<img loading="lazy" src="${esc(im.src)}" alt="${esc(alt)}" data-z="${esc(im.src)}" data-t="${esc(im.t)}" data-u="${esc(im.u || '')}" data-n="${esc(alt)}">`;
  P.addEventListener('click', e => {
    const z = e.target.closest('img[data-z]'); if (!z) return;
    Z.querySelector('img').src = z.dataset.z; Z.querySelector('.cap').innerHTML = `${esc(z.dataset.n)} · ${credit({t: z.dataset.t, u: z.dataset.u})} · tap anywhere to close`;
    Z.classList.add('on');
  });
  Z.onclick = e => { if (!e.target.closest('a')) Z.classList.remove('on'); };

  const firstImg = (k, o) => { for (let i = 1; i < 4; i++) { const m = imgOf(slug(k + ' pic ' + i)); if (m) return m; } for (const [, ps] of o.groups) for (const p of ps) { const m = imgOf(slug(k + ' ' + p[0])); if (m) return m; } return null; };
  // ---------- views ----------
  let cur = null, mode = 'list';
  const partKey = (o, n) => slug(o + ' ' + n);
  const show = () => { P.classList.add('on'); place(); };
  function list() {
    mode = 'list'; cur = null; title.textContent = 'Anatomy and physiology'; back.style.visibility = 'hidden';
    const d = D(), names = Object.keys(d);
    if (!names.length) { bd.innerHTML = '<p class="muted">No organ breakdowns for this simulator yet.</p>'; return; }
    const n = names.reduce((a, k) => a + d[k].groups.reduce((b, g) => b + g[1].length, 0), 0);
    const row = k => { const o = d[k], im = imgOf(slug(k + ' pic 0')) || firstImg(k, o), c = o.groups.reduce((b, g) => b + g[1].length, 0);
        return `<div class="org" tabindex="0" data-o="${esc(k)}">${im ? `<img loading="lazy" src="${esc(im.src)}" alt="">` : `<span class="ph">${o.kind === 'phys' ? '⚙️' : '🔬'}</span>`}<span><b>${esc(k)}</b><br><small>${c} parts · ${esc(o.groups.map(g => g[0]).join(', '))}</small></span></div>`; };
    const ana = names.filter(k => d[k].kind !== 'phys'), phy = names.filter(k => d[k].kind === 'phys');
    bd.innerHTML = `<p class="muted">${ana.length} organs and systems, ${phy.length} physiology topics, ${n} parts in all. Tap a topic, then any part. Images are real specimens, micrographs and scans.</p>` +
      (phy.length ? '<h4>Anatomy: parts, layers, cells</h4>' : '') + ana.map(row).join('') +
      (phy.length ? '<h4>Physiology: how it works</h4>' + phy.map(row).join('') : '');
    bd.scrollTop = 0;
  }
  function partHTML(o, p, hl) {
    const [n, d, f, c] = p, im = imgOf(partKey(o, n));
    const h = s => hl ? esc(s).replace(hl, m => `<span class="hit">${m}</span>`) : esc(s);
    return `<details data-p="${esc(n)}"><summary><span>${h(n)}</span>${window.OrganPartsFocus ? '<span class="cam" title="Show on the model">🎯</span>' : ''}</summary><div class="pc">` +
      (d ? `<p>${h(d)}</p>` : '') + (f ? `<p><span class="k">Does:</span> ${h(f)}</p>` : '') + (p[5] ? `<p class="nv"><span class="k">Numbers:</span> ${h(p[5])}</p>` : '') + (c ? `<p class="cl"><span class="k">Clinical:</span> ${h(c)}</p>` : '') +
      (im ? imgTag(im, im.c || n) + `<div class="muted">${im.c ? esc(im.c) + ' · ' : 'Real image · '}${credit(im)}</div>` : '') + '</div></details>';
  }
  function organ(name, open) {
    const o = D()[name]; if (!o) return list();
    mode = 'organ'; cur = name; title.textContent = name; back.style.visibility = 'visible';
    const heroes = (o.pics || []).map((x, i) => [x[0], imgOf(slug(name + ' pic ' + i))]).filter(x => x[1]);
    bd.innerHTML = (o.sum ? `<p class="sum">${esc(o.sum)}</p>` : '') +
      (heroes.length ? `<div class="hero">${heroes.map(([k, im]) => `<figure>${imgTag(im, name)}<figcaption>${esc(k)} · ${credit(im)}</figcaption></figure>`).join('')}</div>` : '') +
      (window.OrganPartsFocus ? `<button class="opchip" data-show="1">🎯 Show ${esc(name)} on the model</button>` : '') +
      o.groups.map(([g, ps]) => `<h4>${esc(g)} (${ps.length})</h4>` + ps.map(p => partHTML(name, p)).join('')).join('');
    bd.scrollTop = 0;
    if (open) { const el = [...bd.querySelectorAll('details')].find(x => x.dataset.p === open); if (el) { el.open = true; el.scrollIntoView({block: 'center'}); } }
  }
  function search(s) {
    s = s.trim(); if (!s) { return cur ? organ(cur) : list(); }
    mode = 'search'; title.textContent = 'Search'; back.style.visibility = 'visible';
    const words = window.SMARTFIND ? SMARTFIND.words(s).concat(s.toLowerCase().split(/\s+/)).filter(w => w.length > 1).concat([s.toLowerCase()]).slice(0, 12) : s.toLowerCase().split(/\s+/), re = new RegExp(words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi');
    let out = [], close = false;
    if (window.SMARTFIND) {   // forgiving: typos, partial words, synonyms, abbreviations; best matches first
      const all = []; for (const [o, od] of Object.entries(D())) for (const [g, ps] of od.groups) for (const p of ps) all.push([o, g, p]);
      out = SMARTFIND.rank(s, all, ([o, g, p]) => g + ' ' + p.slice(1, 4).join(' ') + ' ' + (p[5] || ''), ([o, , p]) => p[0] + ' ' + o + ' ' + ((D()[o] || {}).aka || []).join(' ')); close = out.partial || out.fuzzy;
    } else {
      for (const [o, od] of Object.entries(D())) for (const [g, ps] of od.groups) for (const p of ps) {
        const txt = (o + ' ' + g + ' ' + p.slice(0, 4).join(' ') + ' ' + (p[5] || '') + ' ' + (D()[o].aka || []).join(' ')).toLowerCase();
        if (words.every(w => txt.includes(w))) out.push([o, g, p, words.every(w => p[0].toLowerCase().includes(w) || o.toLowerCase().includes(w)) ? 0 : 1]);
      }
      out.sort((a, b) => a[3] - b[3]);
    }
    bd.innerHTML = `<p class="muted">${close ? 'No exact match, closest: ' : ''}${out.length} match${out.length === 1 ? '' : 'es'}${out.length > 80 ? ' (first 80 shown)' : ''}</p>` +
      out.slice(0, 80).map(([o, g, p]) => `<div class="muted" style="margin-top:6px">${esc(o)} › ${esc(g)}</div>` + partHTML(o, p, re).replace('<details ', `<details data-o="${esc(o)}" `)).join('');
  }
  // flashcards: description and image shown, name hidden
  let deck = [], di = 0, score = [0, 0];
  function flash() {
    mode = 'flash'; back.style.visibility = 'visible'; title.textContent = 'Flashcards' + (cur ? ' · ' + cur : '');
    if (!deck.length) {
      const src = cur ? {[cur]: D()[cur]} : D();
      for (const [o, od] of Object.entries(src)) for (const [g, ps] of od.groups) for (const p of ps) if (p[1]) deck.push([o, g, p]);
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      di = 0; score = [0, 0];
    }
    if (!deck.length) { bd.innerHTML = '<p class="muted">Nothing to quiz yet.</p>'; return; }
    const [o, g, p] = deck[di % deck.length], im = imgOf(partKey(o, p[0]));
    const hide = s => esc(s).replace(new RegExp(p[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '_____');
    bd.innerHTML = `<div class="fc"><div class="muted">Card ${di % deck.length + 1} of ${deck.length} · ${esc(o)} › ${esc(g)} · known ${score[0]}/${score[0] + score[1]}</div>
<div class="q"><p>${hide(p[1])}</p>${p[2] ? `<p><span class="k" style="color:#7fd6e8">Does:</span> ${hide(p[2])}</p>` : ''}${im ? `<img src="${esc(im.src)}" alt="">` : ''}</div>
<button data-fc="rev">Show the answer</button><div class="ans" hidden><div class="a">${esc(p[0])}</div>${p[3] ? `<p class="muted" style="text-align:left">${esc(p[3])}</p>` : ''}
<button data-fc="no">Didn't know</button><button data-fc="yes">Knew it</button></div></div>`;
  }
  bd.addEventListener('click', e => {
    const fc = e.target.closest('[data-fc]');
    if (fc) { if (fc.dataset.fc === 'rev') { bd.querySelector('.ans').hidden = false; fc.hidden = true; } else { score[fc.dataset.fc === 'yes' ? 0 : 1]++; if (fc.dataset.fc === 'no') deck.push(deck[di % deck.length]); di++; flash(); } return; }
    const og = e.target.closest('.org'); if (og) { organ(og.dataset.o); return; }
    if (e.target.closest('[data-show]') && cur) { try { window.OrganPartsFocus(cur, null); } catch (_) {} return; }
    const cam = e.target.closest('.cam');
    if (cam) { e.preventDefault(); const d = cam.closest('details'); try { window.OrganPartsFocus(d.dataset.o || cur, d.dataset.p); } catch (_) {} return; }
    const sd = e.target.closest('summary'); const det = sd?.parentElement;
    // opening a part lights it up on the 3D model (physiology topics have no single part to show)
    if (det && !det.open && window.OrganPartsFocus) { const o = det.dataset.o || cur; if (o && (D()[o] || {}).kind !== 'phys') setTimeout(() => { try { window.OrganPartsFocus(o, det.dataset.p, {auto: true}); } catch (_) {} }, 0); }
    if (det && det.dataset.o && mode === 'search' && e.detail === 2) { q.value = ''; organ(det.dataset.o, det.dataset.p); }
  });
  bd.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('org')) organ(e.target.dataset.o); });
  let tq; q.addEventListener('input', () => { clearTimeout(tq); tq = setTimeout(() => search(q.value), 160); });
  back.onclick = () => { q.value = ''; deck = []; fcb.classList.remove('on'); if (mode === 'flash' || mode === 'search') { cur ? organ(cur) : list(); } else list(); };
  fcb.onclick = () => { if (mode === 'flash') { fcb.classList.remove('on'); deck = []; cur ? organ(cur) : list(); } else { fcb.classList.add('on'); q.value = ''; deck = []; flash(); } };
  P.querySelector('.min').onclick = () => P.classList.remove('on');
  P.querySelector('.hd').addEventListener('click', () => P.classList.remove('pfpeek'));   // a phone strip lowered by partfocus.js grows back
  btn.onclick = () => { P.classList.remove('pfpeek'); if (btn._moved) { btn._moved = false; return; } if (P.classList.contains('on')) { P.classList.remove('on'); return; } if (mode === 'list' || !cur) list(); show(); };

  // the button can be dragged out of the way (position remembered per simulator)
  const BK = 'opbtn:' + here;
  try { const b = JSON.parse(localStorage.getItem(BK) || 'null'); if (b) { btn.style.left = b.l + 'px'; btn.style.top = b.t + 'px'; btn.style.bottom = 'auto'; } } catch (_) {}
  btn.addEventListener('pointerdown', e => {
    const r = btn.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY; let mv = false;
    const move = ev => { const dx = ev.clientX - x0, dy = ev.clientY - y0; if (!mv && Math.hypot(dx, dy) < 6) return; mv = true;
      btn.style.left = Math.max(0, Math.min(innerWidth - r.width, r.left + dx)) + 'px'; btn.style.top = Math.max(0, Math.min(innerHeight - r.height, r.top + dy)) + 'px'; btn.style.bottom = 'auto'; };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); if (mv) { btn._moved = true; const q = btn.getBoundingClientRect(); try { localStorage.setItem(BK, JSON.stringify({l: q.left, t: q.top})); } catch (_) {} } };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
  btn.title += ' (drag to move this button)';
  // ---------- move and resize (mouse and touch), remembered per simulator ----------
  const KEY = 'oppanel:' + here;
  const place = () => {
    if (innerWidth <= 600) return;
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) { P.style.left = s.l + 'px'; P.style.top = s.t + 'px'; P.style.width = s.w + 'px'; P.style.height = s.h + 'px'; } } catch (_) {}
    const r = P.getBoundingClientRect();
    P.style.left = Math.max(4, Math.min(innerWidth - Math.min(r.width, innerWidth - 8) - 4, r.left)) + 'px';
    P.style.top = Math.max(4, Math.min(innerHeight - 60, r.top)) + 'px';
  };
  const save = () => { if (innerWidth <= 600) return; const r = P.getBoundingClientRect(); try { localStorage.setItem(KEY, JSON.stringify({l: r.left, t: r.top, w: r.width, h: r.height})); } catch (_) {} };
  const drag = (el, fn) => el.addEventListener('pointerdown', e => {
    if (e.target.closest('button') || innerWidth <= 600 && el.classList.contains('grip')) return;
    e.preventDefault(); const r = P.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY; el.setPointerCapture(e.pointerId);
    const mv = ev => fn(r, ev.clientX - x0, ev.clientY - y0);
    const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); save(); };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
  drag(P.querySelector('.hd'), (r, dx, dy) => {
    if (innerWidth <= 600) { const h = Math.max(200, Math.min(innerHeight - 20, r.height - dy)); P.style.setProperty('height', h + 'px', 'important'); return; }
    P.style.left = Math.max(-r.width + 80, Math.min(innerWidth - 80, r.left + dx)) + 'px'; P.style.top = Math.max(0, Math.min(innerHeight - 40, r.top + dy)) + 'px';
  });
  drag(P.querySelector('.grip'), (r, dx, dy) => { P.style.width = Math.max(260, r.width + dx) + 'px'; P.style.height = Math.max(220, r.height + dy) + 'px'; });
  new ResizeObserver(() => { if (P.classList.contains('on')) { clearTimeout(P._t); P._t = setTimeout(save, 300); } }).observe(P);
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (Z.classList.contains('on')) Z.classList.remove('on'); } });

  // ---------- "Break down" button on the simulator's own info cards ----------
  const norm = s => String(s || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  let alias = null;
  const aliases = () => {
    if (alias) return alias; alias = new Map();
    for (const [k, o] of Object.entries(D())) { alias.set(norm(k), [k, null]); for (const a of o.aka || []) alias.set(norm(a), [k, null]);
      for (const [, ps] of o.groups) for (const p of ps) { const n = norm(p[0]); if (n.length > 5 && !alias.has(n)) alias.set(n, [k, p[0]]); } }
    return alias;
  };
  const match = txt => { const n = norm(txt); if (!n || n.length > 60) return null; const a = aliases(); if (a.has(n)) return a.get(n);
    const s = n.replace(/^(left|right|the) /, '').replace(/s$/, ''); return a.get(s) || a.get(s + 's') || null; };
  const HEADS = 'h2,h3,h4,.title,.ttl,.hd b,.card-title,b.name,strong.name,.et,[class$="title"],[class*="-title"],[class$="ttl"]';
  // Chips sit in one small fold per card ("🔬 Break down ▸", closed unless the person opened one before), so they no
  // longer take up the screen. Each chip remembers its heading: when that heading is replaced (a pane re-rendered) or
  // renamed, its chip goes too, so chips can never pile up. A heading inside a big pane gets its fold right under it;
  // only a small card with its own buttons gets the fold under the whole card.
  const FOLDKEY = 'opfold:open';
  const foldOpen = () => { try { return localStorage.getItem(FOLDKEY) === '1'; } catch (e) { return false; } };
  const mkFold = () => {
    const f = document.createElement('details'); f.className = 'opfold'; f.open = foldOpen();
    f.innerHTML = '<summary title="Show or hide the buttons that open this organ\'s parts, layers, tissue and cells"><span class="ar">▶</span> 🔬 Break down</summary><div class="opchips"></div>';
    f.addEventListener('toggle', () => { try { localStorage.setItem(FOLDKEY, f.open ? '1' : '0'); } catch (e) {} });
    return f;
  };
  const BIG = el => !el || el.matches('aside,body,main,section,.pane,[role=tabpanel],[class*="pane"],[id^="p-"],[id$="pane"],[id$="Pane"]') || el.children.length > 8;
  const prune = () => {
    for (const c of document.querySelectorAll('.opfold .opchip')) {
      const h = c._h; if (!h || !h.isConnected || h.textContent !== c._t) c.remove();
    }
    for (const f of document.querySelectorAll('.opfold')) {
      const ch = f.querySelectorAll('.opchip'); if (!ch.length) { f.remove(); continue; }
      f.querySelector('summary').lastChild.textContent = ch.length > 1 ? ` 🔬 Break down (${ch.length})` : ' 🔬 Break down';
    }
    // chips from older versions of this file, outside a fold
    for (const c of document.querySelectorAll('.opchip:not([data-show])')) if (!c.closest('.opfold,#oppanel')) c.remove();
  };
  const scan = root => {
    if (!root || !root.querySelectorAll || !Object.keys(D()).length) return;
    for (const h of root.querySelectorAll(HEADS)) {
      if (h.closest('#oppanel,#simnav,#opzoom,.opfold') || h.dataset.opd) continue;
      const m = match(h.textContent); h.dataset.opd = '1'; h.dataset.opt = h.textContent; if (!m) continue;
      const par = h.parentElement, card = par && !BIG(par) && par.querySelector(':scope > button') ? par : null;
      const at = card || h;
      let f = at.nextElementSibling; if (!f || !f.classList.contains('opfold')) { f = mkFold(); at.insertAdjacentElement('afterend', f); if (card) f.style.margin = '6px 10px 0'; }
      const key = m[0] + '|' + (m[1] || ''), box = f.querySelector('.opchips');
      if ([...box.children].some(c => c._k === key)) continue;
      const c = document.createElement('button'); c.type = 'button'; c.className = 'opchip'; c._h = h; c._t = h.textContent; c._k = key;
      c.textContent = m[1] ? `${m[0]}: ${m[1]}` : m[0]; c.title = 'Open its parts, layers, tissue and cells, with real images';
      c.onclick = e => { e.stopPropagation(); OrganParts.open(m[0], m[1]); };
      box.appendChild(c);
    }
    prune();
  };
  let pend = false;
  new MutationObserver(ms => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && !(n.classList && (n.classList.contains('opfold') || n.classList.contains('opchip')))) { scan(n.parentElement || n); } }); })
    .observe(document.documentElement, {childList: true, subtree: true});
  // titles that change text in place (one card element reused)
  setInterval(() => { for (const h of document.querySelectorAll(HEADS)) { if (h.dataset.opd && h.dataset.opt !== h.textContent) { h.dataset.opt = h.textContent; delete h.dataset.opd; } } scan(document.body); }, 1200);

  window.OrganParts = {open(o, p) { q.value = ''; deck = []; fcb.classList.remove('on'); organ(o, p); show(); }, list() { list(); show(); }, data: D};
})();
