// Blood and lab chemistry simulator: wiring. Holds one patient's labs, shows them as a report, reads them step by step,
// draws the film, runs the cases and applies treatments that move the numbers.
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const B = window.BL, CASES = window.BCASES || [], TX = window.BTX || {}, IMG = window.BIMG || {};
  const S = {si: false, caseId: null, man: {}, raw: null, L: null, given: [], undo: [], view: 'report', seed: 7, zoom: 1, labels: true,
    ordered: new Set(['bmp', 'cmp', 'lytes', 'cbc', 'diff', 'coag', 'abg']), film: 'normo', shown: {}};

  // ---------- state ----------
  window.__simCases = () => CASES.map(c => [c.id, (c.n || c.title || c.t || c.name || c.id)]);   // case list for ../crosslink.js (tools/crosslink)
  // case builder (../casebuild.js + buildkit*.js): a build rides on one of these cases and replaces its lab values while it is open
  window.__simBuild = {ready: () => true, get: id => CASES.find(x => x.id === id), cur: () => S.caseId, list: () => CASES.map(c => c.id), load(id) { setCase(id); }};
  // The white cell differential is reported as a percentage, and the report adds up what the case gives
  // to what a normal person has. Some cases were written with the absolute counts instead (neutrophils 1.7
  // instead of 65%), and in others the parts given plus the normal rest came to more than 100%. Both are
  // sorted out here before anything is worked out from them (2026-12-26).
  const DIFFK = ['neut', 'band', 'lymph', 'mono', 'eos', 'baso', 'blast'];
  function isCount(L, w) {
    // Any value at or above the white cell count can only be a percentage, so the whole set is read as one.
    if (DIFFK.some(k => typeof L[k] === 'number' && L[k] >= w * 0.96)) return false;
    const g = DIFFK.filter(k => typeof L[k] === 'number' && L[k] > 0);
    const s = g.reduce((a, k) => a + L[k], 0);
    if (!g.length || s < w * 0.45 || s > w * 1.15) return false;
    // A set that already adds up to 100 is percentages, even where the count happens to sit near 100 too.
    return !(Math.abs(s - 100) <= 8 && Math.abs(s - w) > w * 0.15);
  }
  function diffToPercent(L) {
    const w = L.wbc, has = DIFFK.filter(k => typeof L[k] === 'number');
    if (!(w > 0.2) || !has.length) return L;
    const out = Object.assign({}, L);
    if (isCount(L, w)) for (const k of has) out[k] = Math.round(L[k] / w * 1000) / 10;
    // Share what is left of 100% out among the parts the case did not give. Bands and blasts are only
    // there when the case says so, and what is left over goes to the lymphocytes, as it does on a real count.
    const rest = DIFFK.filter(k => !(k in out));
    for (const k of rest) out[k] = (k === 'band' || k === 'blast') ? 0 : (B.NORMAL[k] || 0);
    const got = has.reduce((a, k) => a + out[k], 0);
    let pool = rest.reduce((a, k) => a + out[k], 0), r = 100 - got - pool;
    if (r < 0 && pool > 0) { const f = Math.max(0, (pool + r) / pool); for (const k of rest) out[k] = Math.round(out[k] * f * 10) / 10; r = 0; }
    else if (r > 0) { const t = rest.indexOf('lymph') >= 0 ? 'lymph' : rest.indexOf('mono') >= 0 ? 'mono' : null;
      if (t) { out[t] = Math.round((out[t] + r) * 10) / 10; r = 0; } }
    if (r !== 0 || got > 100) { const tot = DIFFK.reduce((a, k) => a + out[k], 0);
      if (tot > 0 && Math.abs(tot - 100) > 0.5) { const f = 100 / tot; for (const k of DIFFK) out[k] = Math.round(out[k] * f * 10) / 10; } }
    return out;
  }
  function setCase(id) {
    window.__cbLeave && window.__cbLeave();
    setTimeout(() => window.CrossSim && window.CrossSim.open(id), 0);
    const c = CASES.find(x => x.id === id);
    S.caseId = c ? id : null; S.man = {}; S.given = []; S.undo = []; S.shown = {}; S.said = '';
    S.raw = Object.assign({}, B.NORMAL, diffToPercent((c && c.L) || {}));
    (c && c.man || []).forEach(k => { S.man[k] = 1; });
    S.film = (c && c.smear) || 'normo';
    S.ordered = new Set(['bmp', 'cmp', 'lytes', 'cbc', 'diff', 'coag', 'abg']);
    if (c) { for (const k in c.L) { const p = B.PANELS.find(p => p.k.includes(k)); if (p) S.ordered.add(p.id); } }
    calc(); renderAll();
    if (c) { history.replaceState(null, '', '?case=' + id); document.title = c.n + ' \u2013 Blood and lab chemistry simulator'; }
  }
  function calc() { S.L = B.derive(S.raw, S.man); }
  function ctx() { const c = CASES.find(x => x.id === S.caseId); return Object.assign({}, (c && c.ctx) || {}, {osm: 1}); }
  function give(key) {
    const t = TX[key]; if (!t) return;
    const before = Object.assign({}, S.raw), changed = [];
    for (const k in (t.eff || {})) {
      const d = B.LAB[k]; if (!d) continue;
      let v = (S.raw[k] == null ? 0 : S.raw[k]) + t.eff[k];
      if (['wbc', 'plt', 'hgb', 'fib', 'ferr', 'retic', 'uric', 'ck', 'glu', 'phos', 'mg', 'ca', 'ica', 'k', 'adamts', 'po2', 'sao2', 'fio2', 'hco3', 'pco2'].includes(k)) v = Math.max(0, v);
      if (k === 'inr') v = Math.max(0.8, v);
      if (k === 'fio2') v = Math.min(1, Math.max(0.21, v));
      S.raw[k] = Math.round(v * 1000) / 1000;
      if (S.raw[k] !== before[k]) changed.push([k, before[k], S.raw[k]]);
    }
    S.given.push({k: key, changed}); S.undo.push(before);
    calc(); renderAll(); popTx(key, changed);
  }
  function undo() { if (!S.undo.length) return; S.raw = S.undo.pop(); S.given.pop(); S.said = ''; calc(); renderAll(); }

  // ---------- movable, resizable popups ----------
  function popSetup(el) {
    const hd = el.querySelector('.eh'), rz = el.querySelector('.rsz');
    let sx, sy, ox, oy, w0, h0, mode = null;
    const down = (e, m) => { mode = m; const t = e.touches ? e.touches[0] : e; sx = t.clientX; sy = t.clientY;
      const r = el.getBoundingClientRect(); ox = r.left; oy = r.top; w0 = r.width; h0 = r.height;
      el.style.left = ox + 'px'; el.style.top = oy + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto'; el.style.width = w0 + 'px';
      e.preventDefault(); };
    const move = e => { if (!mode) return; const t = e.touches ? e.touches[0] : e, dx = t.clientX - sx, dy = t.clientY - sy;
      if (mode === 'm') { el.style.left = Math.max(2, Math.min(innerWidth - 60, ox + dx)) + 'px'; el.style.top = Math.max(2, Math.min(innerHeight - 40, oy + dy)) + 'px'; }
      else { el.style.width = Math.max(220, w0 + dx) + 'px'; el.style.height = Math.max(140, h0 + dy) + 'px'; el.style.maxHeight = 'none'; } };
    const up = () => { mode = null; };
    hd.addEventListener('mousedown', e => { if (e.target.tagName !== 'BUTTON') down(e, 'm'); });
    hd.addEventListener('touchstart', e => { if (e.target.tagName !== 'BUTTON') down(e, 'm'); }, {passive: false});
    if (rz) { rz.addEventListener('mousedown', e => down(e, 'r')); rz.addEventListener('touchstart', e => down(e, 'r'), {passive: false}); }
    addEventListener('mousemove', move); addEventListener('touchmove', move, {passive: false});
    addEventListener('mouseup', up); addEventListener('touchend', up);
    el.querySelector('.ex').onclick = () => el.classList.remove('on');
    el.querySelector('.emin').onclick = () => el.classList.toggle('min');
  }
  function pop(el, title, html) { el.querySelector('.et').textContent = title; el.querySelector('.eb').innerHTML = html; el.classList.add('on'); el.classList.remove('min'); }

  // ---------- lab card ----------
  function labCard(k) {
    const d = B.LAB[k]; if (!d) return;
    const v = S.L[k], f = B.flag(k, v);
    const si = d.si ? ` \u00b7 ${B.fmt(k, v, true)} ${d.si[1]}` : '';
    let h = `<p style="font-size:17px"><b class="${f ? 'flag' + f : ''}">${B.fmt(k, v)} ${esc(d.u)}</b>${si}</p>`;
    h += `<p class="small">Usual adult range ${esc(B.range(k))} ${esc(d.u)}${d.si ? ` (${esc(B.range(k, true))} ${esc(d.si[1])})` : ''}${d.cl != null || d.ch != null ? ` \u00b7 critical ${d.cl != null ? '< ' + B.fmt(k, d.cl) : ''}${d.cl != null && d.ch != null ? ' or ' : ''}${d.ch != null ? '> ' + B.fmt(k, d.ch) : ''}` : ''}</p>`;
    if (d.what) h += `<h3>What it is</h3><p>${esc(d.what)}</p>`;
    if ((d.up || []).length) h += `<h3>Why it goes up</h3><ul>${d.up.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    if ((d.dn || []).length) h += `<h3>Why it goes down</h3><ul>${d.dn.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    if (d.tip) h += `<h3>At the bedside</h3><p>${esc(d.tip)}</p>`;
    pop($('#popI'), d.n, h);
  }
  function popTx(key, changed) {
    const t = TX[key];
    const c = CASES.find(x => x.id === S.caseId), right = c && (c.tx || []).includes(key), fit = c && window.BTXFIT && (window.BTXFIT[c.id] || {})[key];   // fit = the words for this patient (txfit.js)
    let h = `<p>${esc(fit ? fit[1] : t.d || '')}</p>`;
    if (changed && changed.length) h += `<h3>What changed</h3><ul>${changed.map(([k, a, b]) => `<li>${esc(B.LAB[k].n)}: ${B.fmt(k, a)} \u2192 <b class="${B.flag(k, b) ? 'flag' + B.flag(k, b) : ''}">${B.fmt(k, b)}</b> ${esc(B.LAB[k].u)}</li>`).join('')}</ul>`;
    else h += `<p class="small">No direct change to these labs: this step buys information, time or safety rather than a number.</p>`;
    if (t.note && !fit) h += `<h3>${t.harm && !right ? 'Why this harms' : 'Teaching point'}</h3><p>${esc(t.note)}</p>`;
    if (c) h += right ? `<div class="note ok">Right call for this case.</div>` : (c.bad || []).includes(key) ? `<div class="note bad">This is one of the traps in this case.</div>` : '';
    const sc = (window.BSCENE_TX || {})[key];
    if (sc) h += `<p><button class="btn sm go" data-scn="${sc}">\u25b6 Watch what this does</button></p>`;
    if (c && $('#p-treat').classList.contains('on')) {   // treating in the menu: the answer stays there, short, with the details behind More
      const k = right ? 'ok' : t.harm || (c.bad || []).includes(key) ? 'bad' : 'no', nums = (changed || []).slice(0, 4).map(([x, a, b]) => `${esc(B.LAB[x].n)} ${B.fmt(x, a)} \u2192 <b>${B.fmt(x, b)}</b>`).join(' \u00b7 ');
      S.said = TK.res(k, esc(fit ? fit[0] : t.n), esc(k === 'ok' ? (fit ? fit[1] : t.d || '') : t.note && !fit ? t.note : t.d || ''), h, {nums, tag:k === 'no' ? 'Not one of the key treatments here' : k === 'bad' && !t.harm ? 'A trap in this case' : undefined});
      renderTreat(); $('#txsay').querySelectorAll('[data-scn]').forEach(b => { b.onclick = () => window.CellView && window.CellView.open(b.dataset.scn); }); return;
    }
    pop($('#popT'), (t.harm && !right ? '\u26a0 ' : '') + (fit ? fit[0] : t.n), h);
    $('#popT').querySelectorAll('[data-scn]').forEach(b => { b.onclick = () => window.CellView && window.CellView.open(b.dataset.scn); });
  }

  // ---------- stage views ----------
  function panelRows(p) {
    return p.k.map(k => {
      const d = B.LAB[k]; if (!d) return '';
      const v = S.L[k], f = B.flag(k, v);
      return `<tr class="clickable" data-lab="${k}"><td>${esc(d.n)}</td><td class="v ${f ? 'flag' + f : ''}">${B.fmt(k, v, S.si)} <span class="small">${esc(B.unit(k, S.si))}</span>${f ? `<span class="pill ${f}">${f === 'ch' ? 'CRITICAL HIGH' : f === 'cl' ? 'CRITICAL LOW' : f === 'h' ? 'high' : 'low'}</span>` : ''}</td><td class="small">${esc(B.range(k, S.si))}</td></tr>`;
    }).join('');
  }
  function fishBMP() {
    const g = (k) => B.fmt(k, S.L[k], S.si), cls = k => B.flag(k, S.L[k]) ? 'flag' + B.flag(k, S.L[k]) : '';
    return `<div class="fish"><svg viewBox="0 0 330 92" width="330" height="92" role="img" aria-label="Chemistry fishbone">
      <g stroke="#3a5566" stroke-width="1.4" fill="none"><path d="M18 46H150M60 20V72M105 20V72M160 46h60M190 26v40"/><path d="M230 46l22-18v36z"/></g>
      <g font="600 12px system-ui" fill="#e7edf3" text-anchor="middle" font-size="12">
      <text x="39" y="42" class="${cls('na')}">${g('na')}</text><text x="39" y="64" class="${cls('cl')}">${g('cl')}</text>
      <text x="83" y="42" class="${cls('k')}">${g('k')}</text><text x="83" y="64" class="${cls('hco3')}">${g('hco3')}</text>
      <text x="128" y="42" class="${cls('bun')}">${g('bun')}</text><text x="128" y="64" class="${cls('cr')}">${g('cr')}</text>
      <text x="190" y="42" class="${cls('glu')}">${g('glu')}</text><text x="190" y="64" class="small">glu</text>
      <text x="252" y="50" class="${cls('ca')}">${g('ca')}</text></g>
      <g font-size="9" fill="#94a3b2" text-anchor="middle"><text x="39" y="16">Na / Cl</text><text x="83" y="16">K / HCO3</text><text x="128" y="16">BUN / Cr</text><text x="252" y="22">Ca</text></g>
    </svg></div>`;
  }
  function fishCBC() {
    const g = k => B.fmt(k, S.L[k], S.si), cls = k => B.flag(k, S.L[k]) ? 'flag' + B.flag(k, S.L[k]) : '';
    return `<div class="fish"><svg viewBox="0 0 250 86" width="250" height="86" role="img" aria-label="Blood count fishbone">
      <g stroke="#3a5566" stroke-width="1.4" fill="none"><path d="M30 43h60M120 18v50M150 43h60"/></g>
      <g font-size="13" fill="#e7edf3" text-anchor="middle"><text x="22" y="47" class="${cls('wbc')}">${g('wbc')}</text>
      <text x="120" y="38" class="${cls('hgb')}">${g('hgb')}</text><text x="120" y="60" class="${cls('hct')}">${g('hct')}</text>
      <text x="222" y="47" class="${cls('plt')}">${g('plt')}</text></g>
      <g font-size="9" fill="#94a3b2" text-anchor="middle"><text x="22" y="62">WBC</text><text x="120" y="14">Hgb / Hct</text><text x="222" y="62">Plt</text></g>
    </svg></div>`;
  }
  function viewReport() {
    const c = CASES.find(x => x.id === S.caseId);
    let h = `<h2>${c ? esc(c.n) : 'Healthy adult'}</h2>`;
    h += `<div class="bar"><button class="btn sm" id="siBtn" aria-pressed="${S.si}">${S.si ? 'SI units' : 'Conventional units'}</button>
      <button class="btn sm" id="critBtn">Only abnormal</button><span class="small">Tap any result for its card.</span></div>`;
    h += fishBMP() + fishCBC();
    B.PANELS.forEach(p => {
      if (!S.ordered.has(p.id)) return;
      const rows = panelRows(p); if (!rows) return;
      const n = p.k.filter(k => B.flag(k, S.L[k])).length;
      h += `<details class="grp" ${n ? 'open' : ''}><summary>${esc(p.n)} ${n ? `<span class="pill h">${n} flagged</span>` : ''}</summary>
        <div class="tw"><table class="lab"><tr><th>Test</th><th>Value</th><th>Usual</th></tr>${rows}</table></div></details>`;
    });
    h += `<p class="small">Reference ranges are typical adult values; every laboratory publishes its own. Educational model only.</p>`;
    return h;
  }
  function viewRead() {
    const out = B.read(S.L, ctx());
    let h = `<h2>How to read these labs</h2><p class="small">Worked through the way a careful clinician would, in order of urgency.</p>`;
    out.forEach(r => {
      h += `<div class="read s${r.sev}"><h4><span>${esc(r.t)}</span><span class="sys">${esc(r.sys)}</span></h4><div class="bd">`;
      if (r.d) h += `<p>${esc(r.d)}</p>`;
      if (r.steps && r.steps.length) h += `<ol>${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>`;
      h += `</div></div>`;
    });
    return h;
  }
  function viewCalc() {
    let h = `<h2>Calculations</h2><p class="small">Worked from the current results. Tap a card for the formula.</p><div class="kv" id="calcKv">`;
    B.CALC.forEach(c => {
      let v = null; try { v = c.f(S.L); } catch (e) {}
      const txt = v == null || isNaN(v) ? '\u2013' : (+v).toFixed(c.d == null ? 1 : c.d);
      const bad = v != null && ((c.hi != null && v > c.hi) || (c.lo != null && v < c.lo));
      h += `<div class="${bad ? 'bad' : v == null ? '' : 'ok'}" data-calc="${c.k}" role="button" tabindex="0"><b>${esc(txt)}</b><span>${esc(c.n)}${c.u ? ' (' + esc(c.u) + ')' : ''}</span></div>`;
    });
    h += `</div>`;
    return h;
  }
  function viewFilm() {
    const f = window.BSmear.FILMS[S.film] || {};
    let h = `<h2>Under the microscope</h2><div class="bar"><select id="filmSel" style="max-width:260px">` +
      Object.keys(window.BSmear.FILMS).map(k => `<option value="${k}"${k === S.film ? ' selected' : ''}>${esc(window.BSmear.FILMS[k].n)}</option>`).join('') +
      `</select><button class="btn sm" id="filmNew">New field</button><button class="btn sm" id="filmLbl" aria-pressed="${S.labels}">Labels</button>
      <button class="btn sm" id="filmZi">Zoom in</button><button class="btn sm" id="filmZo">Zoom out</button></div>`;
    h += `<canvas id="film" width="900" height="675" aria-label="Blood film"></canvas>`;
    h += `<h3>What to look for</h3><ul>${(f.look || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    h += `<p class="small">Generated from the rules that make each film look the way it does, so the field changes every time. Real photographs are under \u{1F5BC} Real images.</p>`;
    return h;
  }
  function viewPics() {
    const c = CASES.find(x => x.id === S.caseId);
    const keys = (c && (window.BIMG_CASE || {})[c.id]) || Object.keys(IMG);
    const rest = Object.keys(IMG).filter(k => !keys.includes(k));
    const fig = k => { const im = IMG[k]; return !im ? '' : `<figure class="cimg"><img src="${im[0]}" alt="${esc(im[1])}" loading="lazy"><figcaption>${esc(im[1])}<br><span class="credit">${esc(im[2])} \u00b7 <a href="${im[3]}" target="_blank" rel="noopener">source</a></span></figcaption></figure>`; };
    return `<h2>Real images</h2>${c ? `<p class="small">For ${esc(c.n)}.</p>` : ''}${keys.map(fig).join('')}${rest.length ? `<h3>Everything else</h3>${rest.map(fig).join('')}` : ''}`;
  }

  function viewAnim() {
    const list = (window.CellScenes || []).filter(x => !x.sim || x.sim === 'blood');
    const c = CASES.find(x => x.id === S.caseId);
    const pick = c && (window.BSCENE_CASE || {})[c.id];
    const groups = [...new Set(list.map(x => x.group || x.lv))];
    let h = `<h2>What is actually happening</h2><p class="small">${list.length} animated close-ups, each one a story told in steps, with a switch that shows what the treatment changes. They play in a window you can move and resize.</p>`;
    if (pick) {
      const sc = list.find(x => x.id === pick);
      if (sc) h += `<div class="note"><b>For ${esc(c.n)}</b><p>${esc(sc.title)}</p><button class="btn go" data-scn="${sc.id}">\u25b6 Play this one</button></div>`;
    }
    groups.forEach(g => {
      h += `<h3>${esc(g)}</h3><div class="list">` + list.filter(x => (x.group || x.lv) === g).map(x =>
        `<button class="btn" data-scn="${x.id}">${esc(x.title)}<small>${x.steps.length} steps \u00b7 ${esc(x.lv.toLowerCase())} level${x.tx ? ' \u00b7 ' + esc(x.tx.on) : ''}</small></button>`).join('') + `</div>`;
    });
    return h;
  }

  function renderStage() {
    const st = $('#stage');
    st.innerHTML = S.view === 'report' ? viewReport() : S.view === 'read' ? viewRead() : S.view === 'calc' ? viewCalc() : S.view === 'film' ? viewFilm() : S.view === 'anim' ? viewAnim() : viewPics();
    st.scrollTop = 0;
    $$('#stabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
    st.querySelectorAll('tr[data-lab]').forEach(tr => { tr.onclick = () => labCard(tr.dataset.lab); });
    const si = $('#siBtn'); if (si) si.onclick = () => { S.si = !S.si; renderStage(); };
    const cb = $('#critBtn'); if (cb) cb.onclick = () => {
      st.querySelectorAll('tr[data-lab]').forEach(tr => { if (!B.flag(tr.dataset.lab, S.L[tr.dataset.lab])) tr.classList.toggle('hide'); });
      st.querySelectorAll('details.grp').forEach(d => { d.open = true; });
    };
    st.querySelectorAll('[data-calc]').forEach(el => { el.onclick = () => {
      const c = B.CALC.find(x => x.k === el.dataset.calc); if (!c) return;
      let v = null; try { v = c.f(S.L); } catch (e) {}
      pop($('#popI'), c.n, `<p style="font-size:17px"><b>${v == null || isNaN(v) ? 'not applicable to these results' : (+v).toFixed(c.d == null ? 1 : c.d) + ' ' + esc(c.u || '')}</b></p><h3>How it is worked out</h3><p>${esc(c.why)}</p>`);
    }; el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } }; });
    if (S.view === 'film') {
      const cv = $('#film');
      const paint = () => window.BSmear.draw(cv, S.film, {seed: S.seed, zoom: S.zoom, labels: S.labels});
      paint();
      $('#filmSel').onchange = e => { S.film = e.target.value; renderStage(); };
      $('#filmNew').onclick = () => { S.seed = Math.floor(Math.random() * 1e6); paint(); };
      $('#filmLbl').onclick = e => { S.labels = !S.labels; e.target.setAttribute('aria-pressed', S.labels); paint(); };
      $('#filmZi').onclick = () => { S.zoom = Math.min(2.4, S.zoom * 1.3); paint(); };
      $('#filmZo').onclick = () => { S.zoom = Math.max(0.6, S.zoom / 1.3); paint(); };
    }
    st.querySelectorAll('[data-scn]').forEach(b => { b.onclick = () => window.CellView && window.CellView.open(b.dataset.scn); });
    if (S.view === 'pics') st.querySelectorAll('.cimg img').forEach(im => { im.onclick = () => window.open(im.src, '_blank', 'noopener'); });
  }

  // ---------- panes ----------
  function renderCases() {
    const p = $('#p-cases'); const c = CASES.find(x => x.id === S.caseId);
    let h = '';
    if (c) {
      h += `<h2>${esc(c.n)}</h2><p class="small">${esc(c.g)} \u00b7 ${c.age} years old</p><p>${esc(c.story)}</p>`;
      const scn = (window.BSCENE_CASE || {})[c.id];
      h += `<div class="bar">${scn ? `<button class="btn sm go" data-scn="${scn}">\u25b6 What's happening</button>` : ''}${(c.tx || []).length ? `<button type="button" class="btn sm jumptx" id="jumptx">🎯 Jump to treat</button>` : ''}<button class="btn sm" id="cFind">Findings</button><button class="btn sm" id="cDx">Diagnosis</button><button class="btn sm" id="cNext">What happens next</button><button class="btn sm" id="cClear">Clear case</button></div>`;
      if (S.shown.find) h += `<h3>What to notice</h3><ul>${c.find.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
      if (S.shown.dx) h += `<div class="note"><b>${esc(c.dx)}</b><p>${esc(c.why)}</p></div>`;
      if (S.shown.next) h += `<h3>Hour by hour</h3><ul class="tl">${(c.next || []).map(([t, x]) => `<li><b>${esc(t)}</b>${esc(x)}</li>`).join('')}</ul>`;
      if (S.shown.dx) h += `<h3>What helps</h3><div class="list">${(c.tx || []).map(k => TX[k] ? `<button class="btn sm" data-tx="${k}">${esc(window.BTXOF ? window.BTXOF(c.id, k).n : TX[k].n)}</button>` : '').join('')}</div>` +
        `<h3>Traps</h3><div class="list">${(c.bad || []).map(k => TX[k] ? `<button class="btn sm harm" data-tx="${k}">${esc(TX[k].n)}</button>` : '').join('')}</div>`;
      h += `<hr style="border:0;border-top:1px solid var(--line);margin:14px 0">`;
    }
    h += `<h2>Cases</h2><p class="small">${CASES.length} cases. Each one loads a full set of results for that patient.</p><div id="caseList">`;
    (window.BGROUPS || []).forEach(g => {
      const list = CASES.filter(x => x.g === g);
      h += `<details class="grp"${c && c.g === g ? ' open' : ''}><summary>${esc(g)} <span class="small">(${list.length})</span></summary><div class="list">` +
        list.map(x => `<button class="btn" data-c="${x.id}" aria-pressed="${x.id === S.caseId}">${esc(x.n)}<small>${esc(x.dx)}</small></button>`).join('') + `</div></details>`;
    });
    h += `</div>`;
    p.innerHTML = h;
    p.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { setCase(b.dataset.c); $('#stage').scrollTop = 0; }; });
    p.querySelectorAll('[data-tx]').forEach(b => { b.onclick = () => give(b.dataset.tx); });
    p.querySelectorAll('[data-scn]').forEach(b => { b.onclick = () => window.CellView && window.CellView.open(b.dataset.scn); });
    const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
    on('jumptx', () => { const t = document.querySelector('.tab[data-p=treat]'); if (t) t.click(); window.TK && TK.top($('#p-treat')); });
    on('cFind', () => { S.shown.find = 1; renderCases(); });
    on('cDx', () => { S.shown.dx = 1; renderCases(); });
    on('cNext', () => { S.shown.next = 1; renderCases(); });
    on('cClear', () => setCase(null));
  }
  function renderOrder() {
    let h = `<h2>Order labs</h2><p class="small">Choose which panels appear on the report. Everything is measured on the same patient.</p><div class="list">`;
    B.PANELS.forEach(p => { h += `<button class="btn" data-panel="${p.id}" aria-pressed="${S.ordered.has(p.id)}">${esc(p.n)}<small>${p.k.map(k => B.LAB[k] ? B.LAB[k].s : k).join(', ')}</small></button>`; });
    h += `</div><div class="bar"><button class="btn sm" id="ordAll">Order everything</button><button class="btn sm" id="ordCore">Just BMP and CBC</button></div>`;
    h += `<h3>Change a value yourself</h3><p class="small">Set any result by hand and watch the interpretation and the calculations follow.</p>
      <div class="bar"><select id="mkLab" style="max-width:190px">${Object.keys(B.LAB).map(k => `<option value="${k}">${esc(B.LAB[k].n)}</option>`).join('')}</select>
      <input type="text" id="mkVal" inputmode="decimal" style="max-width:110px" placeholder="value" aria-label="Value">
      <button class="btn sm go" id="mkSet">Set</button><button class="btn sm" id="mkNorm">Back to normal</button></div>`;
    $('#p-order').innerHTML = h;
    $$('#p-order [data-panel]').forEach(b => { b.onclick = () => { const id = b.dataset.panel; S.ordered.has(id) ? S.ordered.delete(id) : S.ordered.add(id); renderOrder(); renderStage(); }; });
    $('#ordAll').onclick = () => { B.PANELS.forEach(p => S.ordered.add(p.id)); renderOrder(); renderStage(); };
    $('#ordCore').onclick = () => { S.ordered = new Set(['bmp', 'cbc']); renderOrder(); renderStage(); };
    $('#mkSet').onclick = () => {
      const k = $('#mkLab').value, v = parseFloat($('#mkVal').value);
      if (isNaN(v)) return;
      S.undo.push(Object.assign({}, S.raw)); S.raw[k] = v; S.man[k] = 1;
      const p = B.PANELS.find(p => p.k.includes(k)); if (p) S.ordered.add(p.id);
      calc(); renderAll();
    };
    $('#mkNorm').onclick = () => { const k = $('#mkLab').value; S.undo.push(Object.assign({}, S.raw)); S.raw[k] = B.NORMAL[k]; delete S.man[k]; calc(); renderAll(); };
  }
  function renderTreat() {
    const c = CASES.find(x => x.id === S.caseId), open = new Set([...document.querySelectorAll('#txlist details[open]')].map(d => d.dataset.g));
    const grps = [...new Set(Object.values(TX).map(t => t.grp))];
    const vk = k => { const t = TX[k], ok = c && (c.tx || []).includes(k); return ok ? 'ok' : t.harm || c && (c.bad || []).includes(k) ? 'bad' : c && (c.tx || []).length ? 'no' : 'mid'; }, was = new Map(S.given.map(g => [g.k, vk(g.k)]));
    let h = `<h2>${c ? esc(c.n) : 'Treat'}</h2>${c && (c.story || c.hx) ? `<p class="tkstory">${esc(c.story || c.hx)}</p>` : ''}<div id="txsay">${S.said || ''}</div>`;
    if (S.given.length) h += `<h3>Given so far</h3><div class="list">${S.given.map((g, i) => `<button class="btn sm ${TK.mark(vk(g.k))}" data-tx="${g.k}">${i + 1}. ${esc(window.BTXOF && S.caseId ? window.BTXOF(S.caseId, g.k).n : TX[g.k].n)}<small>${g.changed.length ? g.changed.map(([k, a, b]) => `${B.LAB[k].s} ${B.fmt(k, a)}\u2192${B.fmt(k, b)}`).join(', ') : 'no direct lab change'}</small></button>`).join('')}</div>
      <div class="bar"><button class="btn sm" id="txUndo">Undo last</button><button class="btn sm" id="txReset">Back to the start</button></div>`;
    h += `<h3>Treatments and tests</h3><p class="small">${Object.keys(TX).length} to choose from. Each one says what it changes and what it does not.</p><div id="txlist">`;
    grps.forEach(g => {
      const list = Object.values(TX).filter(t => t.grp === g);
      h += `<details class="grp" data-g="${esc(g)}"${open.has(g) ? ' open' : ''}><summary>${esc(g)} <span class="small">(${list.length})</span></summary><div class="list">` +
        list.map(t => `<button class="btn${TK.mark(was.get(t.k))}" data-tx="${t.k}">${esc(t.n)}<small>${esc((t.d || '').slice(0, 90))}</small></button>`).join('') + `</div></details>`;
    });
    h += `</div>`;
    if (c) h += `<p class="small">Hint: this case\u2019s right answers are listed in the Cases tab once you reveal the diagnosis.</p>`;
    $('#p-treat').innerHTML = h;
    $$('#p-treat [data-tx]').forEach(b => { b.onclick = () => give(b.dataset.tx); });
    const u = $('#txUndo'); if (u) u.onclick = undo;
    const r = $('#txReset'); if (r) r.onclick = () => setCase(S.caseId);
  }
  function renderLearn() {
    let h = `<h2>Learn</h2>
      <h3>How to read any panel</h3>
      <ol><li>Rule out the sample: hemolyzed, clotted, from above a drip, underfilled citrate tube, old gas.</li>
      <li>Acid-base in order: pH, then the primary problem, then whether compensation fits, then the anion gap, then the delta ratio.</li>
      <li>Sodium means water; potassium means shifts and the kidney; chloride and bicarbonate move together.</li>
      <li>In the blood count: size (MCV), marrow answer (reticulocytes), and the film.</li>
      <li>In clotting: which pathway is long, and is fibrinogen being consumed.</li>
      <li>Then ask what single disease would explain all of it.</li></ol>
      <h3>Reference ranges</h3><p class="small">Tap any test for its full card.</p>`;
    B.PANELS.forEach(p => {
      h += `<details class="grp"><summary>${esc(p.n)}</summary><div class="tw"><table class="lab"><tr><th>Test</th><th>Range</th><th>SI</th></tr>` +
        p.k.map(k => { const d = B.LAB[k]; return d ? `<tr class="clickable" data-lab="${k}"><td>${esc(d.n)}</td><td class="small">${esc(B.range(k))} ${esc(d.u)}</td><td class="small">${d.si ? esc(B.range(k, true)) + ' ' + esc(d.si[1]) : ''}</td></tr>` : ''; }).join('') +
        `</table></div></details>`;
    });
    h += `<h3>Films</h3><div class="list">` + Object.keys(window.BSmear.FILMS).map(k => `<button class="btn sm" data-film="${k}">${esc(window.BSmear.FILMS[k].n)}</button>`).join('') + `</div>`;
    h += `<h3>Parts and cells</h3><p class="small">The \u{1F52C} Organ parts panel breaks blood, marrow, spleen, lymphoid tissue and the laboratory itself into their parts, with real images.</p>`;
    $('#p-learn').innerHTML = h;
    $$('#p-learn tr[data-lab]').forEach(tr => { tr.onclick = () => labCard(tr.dataset.lab); });
    $$('#p-learn [data-film]').forEach(b => { b.onclick = () => { S.film = b.dataset.film; S.view = 'film'; renderStage(); }; });
  }
  function renderAbout() {
    $('#p-about').innerHTML = `<h2>About</h2>
      <p>One patient, one full laboratory: chemistry, liver and protein, electrolytes, blood count and differential, clotting, blood gas, hemolysis and anemia studies, cardiac and inflammatory markers and urine studies, with ${B.CALC.length} bedside calculations worked from the same numbers.</p>
      <p>${CASES.length} cases load a complete, internally consistent set of results. The interpretation panel works through them the way a careful clinician would. Treatments move the numbers and explain what they do not do.</p>
      <p>The microscope view is generated from the rules that make each film look the way it does. The photographs are from Wikimedia Commons under free licences, credited beside each image and on the <a href="../references.html">References</a> page.</p>
      <p class="small">Educational model only. Reference ranges are typical adult values; follow your own laboratory and local protocols. Not for decisions about real patients.</p>`;
  }
  function renderAll() { renderStage(); renderCases(); renderOrder(); renderTreat(); renderLearn(); }

  // search help for casefind.js
  window.CellViewContext = () => { const c = CASES.find(x => x.id === S.caseId); return c ? [c.n, c.dx, c.g].join(' ') : 'blood count chemistry'; };
  window.CASEFIND_TEXT = id => { const c = CASES.find(x => x.id === id); return c ? [c.n, c.g, c.story, c.dx, (c.find || []).join(' '), (c.tx || []).map(k => TX[k] && TX[k].n).join(' ')].join(' ') : ''; };

  // ---------- start ----------
  function start() {
    popSetup($('#popI')); popSetup($('#popT'));
    $$('#stabs button').forEach(b => { b.onclick = () => { S.view = b.dataset.v; renderStage(); }; });
    $$('.tab').forEach(t => { t.onclick = () => {
      $$('.tab').forEach(x => x.setAttribute('aria-selected', x === t));
      $$('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + t.dataset.p));
    }; });
    renderAbout();
    const q = new URLSearchParams(location.search).get('case');
    setCase(q && CASES.some(c => c.id === q) ? q : null);
    window.__blood = S;
  }

  // ---------- 🎬 Step by step (shared walkgen.js + casewalk.js): every step animates, and the lab view follows ----------
  (function walk() {
    if (!window.WalkGen) return setTimeout(walk, 300);
    const fl = (k, v) => { try { const f = B.flag(k, v); return /h|c/i.test(f) && !/l/i.test(f) ? 'hi' : /l/i.test(f) ? 'lo' : ''; } catch (e) { return ''; } };
    window.WalkGen.setup({sim: 'blood', host: '#p-cases > h2:first-of-type', current: () => S.caseId, get: id => CASES.find(x => x.id === id),
      norm: c => ({sc: c.sc, title: c.n, story: c.story, mech: [c.why, c.dx].filter(Boolean).join(' '), find: c.find || [], signs: c.find || [],
        labs: Object.entries(c.L || {}).filter(([k]) => B.LAB[k]).map(([k, v]) => [B.LAB[k].s || B.LAB[k].n, B.fmt(k, v) + ' ' + (B.LAB[k].u || ''), fl(k, v)]).sort((a, b) => (b[2] ? 1 : 0) - (a[2] ? 1 : 0)),
        dx: [c.dx], tx: (c.tx || []).filter(k => TX[k]).map(k => ({...(window.BTXOF ? window.BTXOF(c.id, k) : {n: TX[k].n, why: [TX[k].d, TX[k].note].filter(Boolean).join(' ')}), k})), pearl: (c.next || []).length ? c.next[c.next.length - 1].join(': ') : '',
        watch: (c.next || []).map(([t, x]) => t + ': ' + x).join(' '), stages: (c.next || []).map(x => x[0]).slice(0, 5)}),
      sync: (sy, c) => {
        if (S.caseId !== c.id) return;
        const v = sy.k === 'cause' || sy.k === 'organ' ? 'film' : sy.k === 'test' ? 'read' : sy.k === 'find' || sy.k === 'wide' ? 'report' : sy.k === 'after' ? 'read' : null;
        const b = v && $(`#stabs button[data-v="${v}"]`); if (b && S.view !== v) b.click();
      }});
  })();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
