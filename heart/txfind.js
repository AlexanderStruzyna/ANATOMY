// Shared "Search treatments" box for the ANATOMY simulators.
// Include with <script src="txfind.js?v=1030" data-sel="#p-chal,#p-meds" defer></script>. Every element matching data-sel that
// holds 8 or more buttons gets a search box at its top; typing filters the buttons by name (and by common shorthands
// such as "pressor", "abx", "lytic"), hides groups with no match and opens groups that have one. Lists that are built or
// rebuilt later are picked up automatically. A container that already has its own search box is left alone.
(() => {
  const me = document.currentScript, SEL = (me && me.dataset.sel) || '';
  const MIN = +(me && me.dataset.min) || 8;
  const ALIAS = {
    pressor: 'norepinephrine norepinephrine vasopressin epinephrine epinephrine phenylephrine dopamine angiotensin',
    vasopressor: 'norepinephrine norepinephrine vasopressin epinephrine epinephrine phenylephrine dopamine angiotensin',
    inotrope: 'dobutamine milrinone epinephrine dopamine levosimendan', abx: 'antibiotic vancomycin cefepime ceftriaxone piperacillin meropenem ampicillin',
    antibiotic: 'vancomycin cefepime ceftriaxone piperacillin meropenem ampicillin acyclovir', lytic: 'alteplase tenecteplase tpa tnk thrombolysis',
    tpa: 'alteplase tenecteplase thrombolysis', blood: 'transfusion prbc packed plasma ffp platelets cryoprecipitate', fluid: 'bolus crystalloid saline lactated albumin',
    sedation: 'propofol dexmedetomidine midazolam ketamine fentanyl', paralytic: 'rocuronium vecuronium cisatracurium succinylcholine neuromuscular',
    intubate: 'intubation rsi airway ett', vent: 'ventilator peep fio2 tidal', steroid: 'dexamethasone methylprednisolone hydrocortisone prednisone',
    anticoag: 'heparin enoxaparin warfarin apixaban rivaroxaban dabigatran argatroban bivalirudin', reversal: 'protamine idarucizumab andexanet vitamin pcc kcentra',
    seizure: 'lorazepam levetiracetam fosphenytoin phenytoin valproate midazolam', bp: 'labetalol nicardipine clevidipine hydralazine esmolol nitroprusside',
    surgery: 'surgical operative repair fixation decompression craniectomy evacuation', ortho: 'splint cast reduction fixation traction',
  };
  if (window.SMARTFIND) SMARTFIND.more(ALIAS);
  const norm = s => (s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ');
  const textOf = b => norm([b.textContent, b.title, b.getAttribute('aria-label'), ...Object.values(b.dataset)].join(' '));
  const css = document.createElement('style');
  css.textContent = `.txf{display:flex;gap:6px;align-items:center;margin:6px 0 8px;position:sticky;top:0;z-index:5;background:inherit}
.txf input{flex:1;min-width:0;font-size:16px;padding:8px 10px;border-radius:9px;border:1px solid #3a5566;background:rgba(20,30,40,.92);color:inherit;min-height:40px}
.txf .n{font-size:12px;opacity:.75;white-space:nowrap}.txf-none{font-size:13px;opacity:.8;margin:4px 2px}.txf-hide{display:none!important}`;
  document.head.appendChild(css);
  function filter(box, q) {
    const words = norm(q).split(' ').filter(Boolean);
    const want = words.map(w => [w, ...(ALIAS[w] ? ALIAS[w].split(' ') : [])]);
    let shown = 0;
    const btns = [...box.querySelectorAll('button')].filter(b => !b.closest('.txf,.csf'));
    const SF = window.SMARTFIND, got = SF && words.length ? SF.rank(q, btns, textOf, b => b.textContent) : null, keep = got && new Set(got);
    for (const b of btns) {
      const t = textOf(b), ok = !want.length || (keep ? keep.has(b) : want.every(alts => alts.some(a => t.includes(a))));
      b.classList.toggle('txf-hide', !ok); if (ok) shown++;
    }
    for (const d of box.querySelectorAll('details')) {
      const any = [...d.querySelectorAll('button')].some(b => !b.classList.contains('txf-hide'));
      if (!d.dataset.txfOpen) d.dataset.txfOpen = d.open ? '1' : '0';
      d.classList.toggle('txf-hide', words.length > 0 && !any);
      if (words.length) d.open = any; else { d.open = d.dataset.txfOpen === '1'; delete d.dataset.txfOpen; }
    }
    const bar = box.querySelector(':scope > .txf');
    if (bar) { bar.querySelector('.n').textContent = words.length ? shown + (got && (got.partial || got.fuzzy) ? ' close' : ' found') : btns.length + ' items';
      let none = box.querySelector(':scope > .txf-none');
      if (words.length && !shown) { if (!none) { none = document.createElement('p'); none.className = 'txf-none'; bar.after(none); } none.textContent = 'No treatment matches "' + q + '". Try a drug class (pressor, sedation, abx) or a shorter word.'; }
      else if (none) none.remove(); }
  }
  function attach(box) {
    if (box.querySelector(':scope > .txf') || box.querySelector('input[type=search]')) return;
    const n = [...box.querySelectorAll('button')].length; if (n < MIN) return;
    const bar = document.createElement('div'); bar.className = 'txf';
    bar.innerHTML = '<input type="search" placeholder="🔎 Search treatments (e.g. norepi, intubate, abx)" aria-label="Search treatments" autocomplete="off"><span class="n"></span>';
    const inp = bar.querySelector('input');
    // put it above the first group of buttons, so headings and case summaries stay on top
    const first = [...box.children].find(c => !c.matches('.tkset,.tkstory,.tkbar') && (c.tagName === 'DETAILS' || c.querySelector?.('button'))) || box.firstChild;
    box.insertBefore(bar, first && first.parentNode === box ? first : box.firstChild);
    inp.addEventListener('input', () => filter(box, inp.value)); filter(box, '');
    box._txf = inp;
  }
  let t = 0;
  const scan = () => { t = 0; if (!SEL) return; document.querySelectorAll(SEL).forEach(box => {
    if (box._txf && box.contains(box._txf)) { if (box._txf.value) filter(box, box._txf.value); return; } attach(box); }); };
  const kick = () => { if (!t) t = setTimeout(scan, 150); };
  new MutationObserver(muts => { if (muts.some(m => !(m.target.closest && m.target.closest('.txf,.txf-none')))) kick(); }).observe(document.documentElement, {childList:true, subtree:true});
  addEventListener('load', kick); kick();
  window.TXFIND = {attach, filter};
})();
