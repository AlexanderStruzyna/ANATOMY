// 🧭 Start here: a short guided tour of each simulator (2026-12-20).
// Copied into each simulator folder that loads it. Steps point at real controls with a glowing ring,
// can open the tab they describe, and the card is movable (header) and resizable (corner).
(() => {
  const here = (location.pathname.match(/\/([^/]+)\/(index\.html)?$/) || [])[1] || '';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const vis = e => e && e.offsetParent !== null && e.getBoundingClientRect().width > 0;
  const tab = p => () => document.querySelector(`.tab[data-p="${p}"]`);
  const sel = s => () => [...document.querySelectorAll(s)].find(vis) || document.querySelector(s);
  const txt = (s, re) => () => [...document.querySelectorAll(s)].find(e => vis(e) && re.test(e.textContent));
  const click = f => () => { const e = f(); if (e) e.click(); };
  const openCases = () => { const p = document.querySelector('#p-cases'); if (p && !vis(p)) { const t = document.querySelector('.tab[data-p="cases"]'); if (t) t.click(); } };

  // Shared body-simulator steps; each simulator adds its own intro, tabs and a worked route through a case.
  const body = (o) => [
    {t: 'What this simulator is for', d: o.intro + '<br><br>This tour takes about a minute. Use <b>Next</b>, or tap <b>Show me</b> to open each part as we go. You can reopen it any time from <b>🧭 Start here</b>.'},
    {el: sel('canvas'), t: 'The 3D model', d: '<b>Drag</b> to turn it, <b>pinch or scroll</b> to zoom, two-finger drag to move. <b>Tap any part</b> for an info card; the card has <b>Best view</b> (turns the model to the clearest angle) and <b>On its own</b> (hides everything else). <b>Double-tap</b> empty space to take the skin off or put it back.'},
    {el: sel('.vfmore'), t: 'Views', d: 'The pinned buttons jump to the most useful views. <b>More views</b> lists every view: cut-throughs, close-ups and regional views. Tap ☆ to pin your favourites.'},
    {el: tab('exp'), go: click(tab('exp')), t: 'Explore', d: o.explore || 'Turn layers on and off and search any structure by name, abbreviation or everyday word. Picking a result lights it up on the model.'},
    {el: tab('cases'), go: click(tab('cases')), t: 'Cases', d: 'Pick a patient. The problem lights up on the model, the vitals change, and the case card walks you through the story, the findings and what to do next. Search cases by name, sign or drug.' + (o.cases ? ' ' + o.cases : '')},
    {pre: openCases, el: sel('.sdock button.cv'), go: () => window.CellView && window.CellView.open(), t: '▶ What\'s happening', d: 'Animated close-ups of what is going on at the <b>cell</b>, <b>tissue</b> and <b>organ</b> level, step by step. The list puts the close-ups that match your current case or selected part at the top (★). Most have a green treatment switch so you can watch the body respond.'},
    {pre: openCases, el: txt('.sdock button', /anatomy and physiology/i), t: 'Anatomy and physiology, and Exam review', d: 'Every part of each organ with what it does, why it matters and normal numbers; then exam-style questions with explanations, scored by topic.'},
    ...(o.extra || []),
    {t: 'A good way to work through a case', d: '<ol style="margin:4px 0 0 18px;padding:0"><li>Open <b>Cases</b> and pick one.</li><li>Read the story and look at what lights up on the model.</li><li>Open <b>▶ What\'s happening</b> to see the problem at the cell and organ level.</li><li>' + (o.treatStep || 'Choose a treatment and watch the vitals and the model respond.') + '</li><li>Finish with <b>Exam review</b> questions on the same topic.</li></ol>'}
  ];

  const TOURS = {
    digestive: body({intro: 'The whole digestive tract from mouth to anus, plus the liver, bile ducts, pancreas and their blood supply, with GI emergencies you can see and treat.',
      extra: [{el: tab('treat'), go: click(tab('treat')), t: 'Treat', d: 'Search any treatment or procedure (scopes, drains, drugs, surgery). Each one shows what it does to this patient, with the result before and after.'},
        {el: tab('img'), go: click(tab('img')), t: 'Images', d: 'Real CT, X-ray, endoscopy and pathology images, matched to the structure or case you are looking at.'}]}),
    renal: body({intro: 'Kidneys, ureters, bladder and urethra down to the single nephron, with acid–base, electrolytes, dialysis and devices such as catheters and nephrostomies.',
      cases: 'Each case has a ⏭ Next-step timeline showing what happens hours and days later.',
      extra: [{el: tab('labsp'), go: click(tab('labsp')), t: 'Labs and gas', d: 'Blood results and blood gases for the case, with what each abnormal value means and the calculation behind it (anion gap, osmolal gap, FENa).'},
        {el: tab('dial'), go: click(tab('dial')), t: 'Dialysis', d: 'How haemodialysis and CRRT work, with a running circuit you can change.'},
        {el: tab('chal'), go: click(tab('chal')), t: 'Treat', d: 'Choose treatments for the patient and see what each does in the nephron and to the labs.'}]}),
    reproductive: body({intro: 'Female and male reproductive organs, the menstrual cycle, pregnancy, labour and delivery, with obstetric, gynaecological and urological emergencies.',
      extra: [{el: tab('cyc'), go: click(tab('cyc')), t: 'Cycle and pregnancy', d: 'Move through the menstrual cycle day by day and pregnancy week by week; the organs, hormones and baby change on the model.'},
        {el: tab('chal'), go: click(tab('chal')), t: 'Treat', d: 'Choose treatments for the patient and see the result.'}]}),
    endocrine: body({intro: 'Every endocrine gland, the hormones they make, the feedback axes that control them, and endocrine emergencies such as DKA, adrenal crisis and thyroid storm.',
      extra: [{el: tab('hor'), go: click(tab('hor')), t: 'Hormones and Axes', d: 'Every hormone with where it is made, what it does and what happens with too much or too little; the Axes tab shows each feedback loop moving.'},
        {el: tab('cell'), go: click(tab('cell')), t: 'Cells', d: 'Step-by-step animations inside the hormone-making cells and their target cells, with drugs you can switch on.'},
        {el: tab('chal'), go: click(tab('chal')), t: 'Treat', d: 'Choose treatments for the patient and watch glucose, sodium, potassium, blood pressure and the glands respond.'}]}),
    blood: [
      {t: 'What this simulator is for', d: 'A laboratory, not a body: full blood results for real-style patients, the blood film under the microscope, every calculation, and the reasoning written out step by step.<br><br>This tour takes about a minute. Use <b>Next</b>, or tap <b>Show me</b> to open each part.'},
      {el: sel('[data-v="report"]'), go: click(sel('[data-v="report"]')), t: 'Lab report', d: 'The patient\'s results laid out like a real report. Abnormal values are coloured; <b>tap any result</b> for what it means, common causes up and down, and the next test to order. <b>Only abnormal</b> hides the normal ones; the units button switches to SI units.'},
      {el: sel('[data-v="read"]'), go: click(sel('[data-v="read"]')), t: 'Interpretation', d: 'The results read for you in order of danger: sample problems first, then acid–base, oxygen, sodium and water, potassium and calcium, kidney, liver, blood cells and clotting, each with the reasoning steps.'},
      {el: sel('[data-v="calc"]'), go: click(sel('[data-v="calc"]')), t: 'Calculations', d: 'Anion gap, Winter\'s formula, osmolal gap, corrected sodium and calcium, A–a gradient, MELD, DIC score and more, filled in with this patient\'s numbers.'},
      {el: sel('[data-v="film"]'), go: click(sel('[data-v="film"]')), t: 'Microscope', d: 'The blood film for this patient (schistocytes, spherocytes, blasts, sickle cells and so on), with labels you can turn on and off.'},
      {el: sel('[data-v="anim"]'), go: click(sel('[data-v="anim"]')), t: 'Animations', d: 'Animated scenes of what is happening in the blood: clotting, haemolysis, acid–base buffering, potassium shifts, iron, transfusion and more. The one matching your case is suggested first.'},
      {el: tab('cases'), go: click(tab('cases')), t: 'Cases', d: 'Pick a patient by group, or search by disease, sign or test. The whole report changes to that patient\'s results.'},
      {el: tab('treat'), go: click(tab('treat')), t: 'Treat', d: 'Give treatments and watch the results change, with harms flagged when a choice is wrong for this patient.'},
      {el: tab('learn'), go: click(tab('learn')), t: 'Learn and Review', d: 'Short lessons on each lab and stepwise approaches (how to read a gas, how to work up anaemia), then exam-style questions.'},
      {t: 'A good way to work through a case', d: '<ol style="margin:4px 0 0 18px;padding:0"><li>Pick a case and read the story.</li><li>Scan the <b>Lab report</b>, tapping anything abnormal.</li><li>Try to explain it yourself, then open <b>Interpretation</b> to check.</li><li>Look at the <b>Microscope</b> and <b>Animations</b>.</li><li>Choose treatments in <b>Treat</b>, then do the <b>Review</b> questions.</li></ol>'}]
  };
  const steps = TOURS[here]; if (!steps) return;

  const css = `#gdring{position:fixed;z-index:9997;pointer-events:none;border:3px solid #ffd24a;border-radius:12px;box-shadow:0 0 0 4px rgba(255,210,74,.25),0 0 24px rgba(255,210,74,.6);transition:all .35s ease;animation:gdp 1.4s ease-in-out infinite;display:none}
@keyframes gdp{50%{box-shadow:0 0 0 9px rgba(255,210,74,.12),0 0 34px rgba(255,210,74,.85)}}
#gdcard{position:fixed;z-index:9998;left:calc(50% - 190px);top:90px;width:380px;max-width:calc(100vw - 16px);min-width:260px;min-height:180px;max-height:calc(100vh - 16px);display:none;flex-direction:column;background:rgba(9,14,20,.98);color:#e6eef4;border:1px solid #c9a53a;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.65);font:15px/1.5 system-ui,-apple-system,sans-serif;overflow:hidden;resize:both}
#gdcard.on{display:flex}
#gdcard .hd{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#2a2410;border-bottom:1px solid #4a3e1a;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}
#gdcard .hd b{flex:1;min-width:0;color:#ffd24a;font-size:15px}
#gdcard .bd{padding:10px 13px;overflow-y:auto;flex:1 1 auto;overscroll-behavior:contain}
#gdcard .bd h4{margin:0 0 6px;font-size:16.5px;color:#fff}
#gdcard .ft{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:8px 10px;border-top:1px solid #2a3540}
#gdcard .dots{flex:1;display:flex;gap:4px;justify-content:center;min-width:60px;flex-wrap:wrap}
#gdcard .dots i{width:8px;height:8px;border-radius:50%;background:#3a4650;cursor:pointer}#gdcard .dots i.on{background:#ffd24a}#gdcard .dots i.done{background:#8a7a3a}
#gdcard button{background:#1c2c38;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:6px 11px;font:14px system-ui,sans-serif;cursor:pointer;min-height:34px}
#gdcard button.go{border-color:#5fd08a}#gdcard button.nx{border-color:#ffd24a;background:#3a3010}#gdcard button:disabled{opacity:.4}
#gdcard .x{padding:2px 9px;min-height:28px}
.sdock button.gd{border-color:#ffd24a!important}.gdrow{margin:0 0 10px}.gdrow button{width:100%;min-height:38px;border-radius:9px;background:#2a2410;color:#ffe9a0;border:1px solid #ffd24a;font:600 14px system-ui,-apple-system,sans-serif;cursor:pointer}.gdrow button:hover{background:#3a3010}.sdock button.gd:hover{background:#3a3010!important}
@media(max-width:600px){#gdcard{left:6px!important;right:6px;width:auto!important;top:auto!important;bottom:6px;max-height:55vh;max-height:55dvh;resize:none}#gdcard.top{top:6px!important;bottom:auto;max-height:40vh;max-height:40dvh}}`;

  let card, ring, i = 0;
  function build() {
    if (card) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    ring = document.createElement('div'); ring.id = 'gdring'; document.body.appendChild(ring);
    card = document.createElement('div'); card.id = 'gdcard'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Start here guide');
    card.innerHTML = `<div class="hd"><b>🧭 Start here</b><span class="n" style="font-size:13px;color:#c9b680"></span><button type="button" class="x" aria-label="Close guide">✕</button></div><div class="bd" aria-live="polite"></div>
<div class="ft"><button type="button" class="bk">◀ Back</button><span class="dots"></span><button type="button" class="go" hidden>Show me</button><button type="button" class="nx">Next ▶</button></div>`;
    document.body.appendChild(card);
    const q = s => card.querySelector(s);
    q('.x').onclick = close; q('.bk').onclick = () => show(i - 1); q('.nx').onclick = () => i < steps.length - 1 ? show(i + 1) : close();
    q('.go').onclick = () => { const s = steps[i]; try { s.go && s.go(); } catch (e) {} setTimeout(place, 350); };
    card.addEventListener('keydown', e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') q('.nx').click(); else if (e.key === 'ArrowLeft') show(i - 1); });
    drag(q('.hd'));
    addEventListener('resize', place); addEventListener('scroll', place, true);
  }
  function drag(hd) {
    let sx, sy, ox, oy, on = false;
    hd.addEventListener('pointerdown', e => { if (innerWidth <= 600 || e.target.closest('button')) return; on = true; const r = card.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; hd.setPointerCapture?.(e.pointerId); e.preventDefault(); card.dataset.moved = '1'; });
    hd.addEventListener('pointermove', e => { if (!on) return; card.style.left = Math.max(4 - card.offsetWidth + 80, Math.min(innerWidth - 80, ox + e.clientX - sx)) + 'px'; card.style.top = Math.max(0, Math.min(innerHeight - 40, oy + e.clientY - sy)) + 'px'; });
    const up = () => { on = false; }; hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
  }
  function target() { const s = steps[i]; try { const e = s.el && s.el(); return vis(e) ? e : null; } catch (e) { return null; } }
  function place() {
    if (!card || !card.classList.contains('on')) return;
    card.classList.toggle('top', innerWidth <= 600 && !!document.querySelector('#cvpan.on'));
    const e = target();
    if (!e) { ring.style.display = 'none'; return; }
    const r = e.getBoundingClientRect(), pad = 5;
    Object.assign(ring.style, {display: 'block', left: (r.left - pad) + 'px', top: (r.top - pad) + 'px', width: (r.width + 2 * pad) + 'px', height: (r.height + 2 * pad) + 'px'});
    if (innerWidth > 600 && !card.dataset.moved) { // keep the card beside, not on top of, what it points at
      const cw = card.offsetWidth, ch = card.offsetHeight; let L, T;
      if (r.left > cw + 24) { L = r.left - cw - 16; T = r.top; } else if (innerWidth - r.right > cw + 24) { L = r.right + 16; T = r.top; } else { L = Math.min(innerWidth - cw - 8, Math.max(8, r.left)); T = r.bottom + 14 + ch < innerHeight ? r.bottom + 14 : Math.max(8, r.top - ch - 14); }
      card.style.left = Math.max(8, Math.min(innerWidth - cw - 8, L)) + 'px'; card.style.top = Math.max(8, Math.min(innerHeight - ch - 8, T)) + 'px';
    }
  }
  function show(n) {
    build(); i = Math.max(0, Math.min(steps.length - 1, n)); const s = steps[i], q = x => card.querySelector(x);
    q('.bd').innerHTML = `<h4>${esc(s.t)}</h4><div>${s.d}</div>`; q('.bd').scrollTop = 0;
    q('.n').textContent = (i + 1) + ' / ' + steps.length;
    q('.dots').innerHTML = steps.map((_, k) => `<i class="${k === i ? 'on' : k < i ? 'done' : ''}" title="${esc(steps[k].t)}"></i>`).join('');
    q('.dots').querySelectorAll('i').forEach((d, k) => d.onclick = () => show(k));
    q('.bk').disabled = i === 0; q('.nx').textContent = i === steps.length - 1 ? 'Done ✓' : 'Next ▶';
    q('.go').hidden = !s.go;
    if (s.pre) try { s.pre(); } catch (e) {}
    const e = target(); if (e && (e.getBoundingClientRect().bottom > innerHeight || e.getBoundingClientRect().top < 0)) e.scrollIntoView({block: 'center', behavior: 'smooth'});
    setTimeout(place, 30); setTimeout(place, 450);
  }
  function open() { build(); card.classList.add('on'); show(0); card.querySelector('.nx').focus({preventScroll: true}); try { localStorage.setItem('guide:seen:' + here, '1'); } catch (e) {} }
  function close() { card?.classList.remove('on'); if (ring) ring.style.display = 'none'; }
  window.SimGuide = {open, close};

  function addBtn() {
    const ex = document.querySelector('#p-exp');
    if (ex && !ex.querySelector('.gdrow')) { const d = document.createElement('div'); d.className = 'gdrow'; const b = document.createElement('button'); b.type = 'button'; b.className = 'gd'; b.textContent = '🧭 Start here: a one-minute tour'; b.onclick = open; d.appendChild(b); ex.insertBefore(d, ex.firstChild); }
    for (const row of document.querySelectorAll('.sdock')) {
      if (row.querySelector('.gd')) continue;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gd'; b.textContent = '🧭 Start here';
      b.title = 'A one-minute guided tour of this simulator and a good way to work through a case';
      b.onclick = open; row.insertBefore(b, row.firstChild);
    }
  }
  const boot = () => {
    setInterval(addBtn, 1500); addBtn();
    let seen = false; try { seen = !!localStorage.getItem('guide:seen:' + here); } catch (e) {}
    if (!seen && !/[?&](case|cell|guide=0)/.test(location.search)) setTimeout(() => { if (!document.querySelector('#cvpan.on')) open(); }, 3500);
    if (/[?&]guide=1/.test(location.search)) setTimeout(open, 1500);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
