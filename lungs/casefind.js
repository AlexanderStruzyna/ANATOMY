// Shared "Search cases" box for the ANATOMY simulators.
// Include with <script src="casefind.js?v=195" data-sel="#csel,#caseList" defer></script>.
// Each element matching data-sel is a case picker: either a <select> of cases or a box of case buttons (data-items picks
// which buttons; default "button"). A search box goes just above it. Typing lists the matching cases by name, group and
// summary (forgiving: typos, partial words, synonyms and shorthands such as "mi", "sah", "dka", via smartfind.js); tapping a result picks that case exactly as if its own
// button or menu entry had been used. A page can add more searchable words per case with
// window.CASEFIND_TEXT = id => 'summary, findings, diagnosis'. Pickers that are rebuilt later are picked up automatically.
(() => {
  const me = document.currentScript, SEL = (me && me.dataset.sel) || '', ITEMS = (me && me.dataset.items) || 'button';
  // shorthand -> phrases separated by | (a case matches the shorthand itself or any one of its phrases)
  const ALIAS = {
    mi: 'myocardial infarction|stemi|nstemi|coronary|acs', stemi: 'st elevation', nstemi: 'non st elevation', acs: 'coronary|infarction|angina|stemi',
    chf: 'heart failure', hf: 'heart failure', af: 'atrial fibrillation', afib: 'atrial fibrillation', vf: 'ventricular fibrillation',
    vt: 'ventricular tachycardia', svt: 'supraventricular', pe: 'pulmonary embolism|pulmonary embolus', dvt: 'deep vein thrombosis|deep venous thrombosis',
    vte: 'venous thrombo|embolism', copd: 'chronic obstructive|emphysema', ards: 'respiratory distress', ptx: 'pneumothorax', pna: 'pneumonia', cap: 'pneumonia',
    sah: 'subarachnoid', ich: 'intracerebral haem|intracerebral hem', sdh: 'subdural', edh: 'epidural|extradural', tbi: 'traumatic brain|head injury|trauma',
    icp: 'intracranial pressure|herniation', lvo: 'large vessel|m1|ica occlusion|basilar', cva: 'stroke', tia: 'transient ischaemic|transient ischemic',
    stroke: 'infarct|occlusion|ischemic stroke|ischaemic stroke', bleed: 'haemorrhage|hemorrhage|hematoma|haematoma|bleeding',
    gib: 'gi bleed|varice|ulcer bleed|haematemesis|melaena|melena', ugib: 'upper gi|varice|ulcer', lgib: 'lower gi|diverticular',
    sbo: 'small bowel obstruction', dka: 'diabetic ketoacidosis', hhs: 'hyperosmolar', aki: 'acute kidney injury', ckd: 'chronic kidney',
    aaa: 'abdominal aortic aneurysm', pad: 'peripheral arterial', ali: 'acute limb ischaemia|acute limb ischemia', htn: 'hypertensi',
    sepsis: 'septic', arrest: 'pea|asystole|ventricular fibrillation|cardiac arrest', tamponade: 'pericardial effusion',
  };
  if (window.SMARTFIND) SMARTFIND.more(ALIAS);
  const norm = s => (s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
  const css = document.createElement('style');
  css.textContent = `.csf{margin:6px 0 8px}.csf .bar{display:flex;gap:6px;align-items:center}
.csf input{flex:1;min-width:0;font-size:16px;padding:8px 10px;border-radius:9px;border:1px solid #3a5566;background:rgba(20,30,40,.92);color:#e8eef2;min-height:40px}
.csf .n{font-size:12px;opacity:.75;white-space:nowrap}
.csf .res{max-height:min(52vh,420px);overflow:auto;margin-top:6px;border-radius:9px;border:1px solid #3a5566;background:rgba(14,22,30,.97)}
.csf .res:empty{display:none}.csf .res button{display:block;width:100%;text-align:left;padding:8px 10px;border:0;border-bottom:1px solid rgba(120,150,170,.18);background:none;color:#e8eef2;cursor:pointer;font:inherit;font-size:14px;line-height:1.3}
.csf .res button:hover,.csf .res button:focus{background:rgba(60,110,140,.35);outline:none}.csf .res button[aria-pressed=true]{box-shadow:inset 3px 0 0 #5fd0e8}
.csf .res small{display:block;font-size:12px;opacity:.72;margin-top:2px}.csf .res .g{color:#5fd0e8;font-size:11.5px;opacity:1}
.csf .none{padding:9px 10px;font-size:13px;opacity:.8}`;
  document.head.appendChild(css);

  const idOf = el => el.value || el.dataset.c || el.dataset.id || el.dataset.p || el.dataset.case || el.dataset.k || '';
  function itemsOf(pick) {
    if (pick.tagName === 'SELECT') return [...pick.options].filter(o => o.value).map(o => ({el:o, id:o.value, name:o.textContent.trim(),
      group:o.parentElement.tagName === 'OPTGROUP' ? o.parentElement.label : '', sum:'', on:o.selected}));
    return [...pick.querySelectorAll(ITEMS)].filter(b => !b.closest('.csf')).map(b => {
      const small = b.querySelector('small'), name = (small ? [...b.childNodes].filter(n => n !== small).map(n => n.textContent).join('') : b.textContent).trim();
      const d = b.closest('details'), sm = d && d.querySelector(':scope > summary');
      let group = ''; if (sm) { const c = sm.cloneNode(true); c.querySelectorAll('span,small').forEach(x => x.remove()); group = c.textContent.replace(/\(\d+\)/, '').trim(); }
      if (!group) { let p = b.parentElement; while (p && p !== pick && !group) { const h = p.previousElementSibling; if (h && /^H[2-4]$/.test(h.tagName)) group = h.textContent.trim(); p = p.parentElement; } }
      return {el:b, id:idOf(b), name, group, sum:small ? small.textContent.trim() : (b.title || ''),
        on:b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on')};
    });
  }
  function textOf(it) {
    if (!it.t) { let extra = ''; try { extra = window.CASEFIND_TEXT ? (window.CASEFIND_TEXT(it.id) || '') : ''; } catch (e) {}
      it.t = ' ' + norm([it.name, it.group, it.sum, extra].join(' ')) + ' '; it.tn = ' ' + norm(it.name) + ' '; }
    return it.t;
  }
  function choose(pick, it) {
    if (it.el.tagName === 'OPTION') { pick.value = it.id; pick.dispatchEvent(new Event('change', {bubbles:true})); return; }
    let d = it.el.closest('details'); while (d) { d.open = true; d = d.parentElement && d.parentElement.closest('details'); }
    it.el.click();
  }
  function search(ui) {
    const q = ui.inp.value, words = norm(q).split(' ').filter(Boolean), res = ui.res; res.innerHTML = '';
    const items = itemsOf(ui.pick);
    if (!words.length) { ui.n.textContent = items.length + ' cases'; return; }
    let hits;
    if (window.SMARTFIND) { const r = SMARTFIND.rank(q, items, it => textOf(it), it => it.name); hits = r.map(it => [0, it]); hits.partial = r.partial; hits.fuzzy = r.fuzzy; }
    else {
      const want = words.map(w => ALIAS[w] ? [' ' + w + ' ', ...ALIAS[w].split('|')] : [w]);   // a shorthand itself must be a whole word
      hits = [];
      for (const it of items) {
        const t = textOf(it);
        if (!want.every(alts => alts.some(a => t.includes(a[0] !== ' ' && a.length <= 3 ? ' ' + a : a)))) continue;
        let s = 0; for (const alts of want) for (const a of alts) { if (it.tn.includes(a[0] === ' ' ? a : ' ' + a)) s += 3; else if (it.tn.includes(a)) s += 2; }
        hits.push([s, it]);
      }
      hits.sort((a, b) => b[0] - a[0]);
    }
    ui.n.textContent = hits.length + (hits.partial ? ' close' : ' found');
    if (hits.partial || hits.fuzzy) res.innerHTML = `<div class="none">No exact match for "${esc(q)}". Closest cases:</div>`;
    if (!hits.length) { res.innerHTML = `<div class="none">No case matches "${esc(q)}". Try a shorter word, a body part or an abbreviation (MI, SAH, DKA, PE).</div>`; return; }
    for (const [, it] of hits.slice(0, 60)) {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', it.on ? 'true' : 'false');
      b.innerHTML = esc(it.name) + (it.group ? `<small class="g">${esc(it.group)}</small>` : '') + (it.sum ? `<small>${esc(it.sum)}</small>` : '');
      b.onclick = () => { choose(ui.pick, it); res.innerHTML = ''; ui.n.textContent = 'Picked · tap the box to search again'; };
      res.appendChild(b);
    }
    if (hits.length > 60) res.insertAdjacentHTML('beforeend', `<div class="none">${hits.length - 60} more: add another word to narrow it.</div>`);
  }
  function attach(pick) {
    if (pick._csf && pick._csf.box.isConnected) return;
    const box = document.createElement('div'); box.className = 'csf';
    box.innerHTML = '<div class="bar"><input type="search" placeholder="🔎 Search cases (e.g. MI, stroke, sepsis, ptosis)" aria-label="Search cases" autocomplete="off"><span class="n"></span></div><div class="res" role="listbox" aria-label="Matching cases"></div>';
    const ui = {pick, box, inp:box.querySelector('input'), n:box.querySelector('.n'), res:box.querySelector('.res')};
    if (pick.tagName === 'SELECT') pick.before(box);
    else { const first = [...pick.children].find(c => !c.classList.contains('csf')); pick.insertBefore(box, first || null); }
    ui.inp.addEventListener('input', () => search(ui)); ui.inp.addEventListener('focus', () => { if (ui.inp.value) search(ui); });
    ui.inp.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = ui.res.querySelector('button'); if (b) b.click(); }
      else if (e.key === 'Escape') { ui.inp.value = ''; search(ui); } });
    pick._csf = ui; search(ui);
  }
  let t = 0;
  const scan = () => { t = 0; if (!SEL) return; document.querySelectorAll(SEL).forEach(p => {
    if (p._csf && p._csf.box.isConnected) { if (!p._csf.inp.value) p._csf.n.textContent = (p.tagName === 'SELECT' ? [...p.options].filter(o => o.value).length : p.querySelectorAll(ITEMS).length) + ' cases'; return; }
    if (p.tagName === 'SELECT' ? p.options.length > 1 : p.querySelector(ITEMS)) attach(p); }); };
  const kick = () => { if (!t) t = setTimeout(scan, 150); };
  new MutationObserver(muts => { if (muts.some(m => !(m.target.closest && m.target.closest('.csf')))) kick(); }).observe(document.documentElement, {childList:true, subtree:true});
  addEventListener('load', kick); kick();
  window.CASEFIND = {attach, search};
})();
