// 🩸 Blood lab links, shared by every body simulator (not loaded in the blood simulator itself).
// When a simulator shows lab results (the lab strip under the monitor, a case's lab table or text, a lab info card),
// this adds a small "🩸 See it in the blood" button. It loads the blood simulator's animated "What's happening" scenes
// (../blood/cellscn.js and cellscn2.js) on first use, and opens the shared close-up viewer (cellview.js) here, on this
// page, with the scenes that match the labs on screen listed first. Nothing leaves the current case.
// Source of truth: /bloodlink.js. Each sim folder has a copy (brain-sim loads ../bloodlink.js). Needs cellview.js.
(() => {
  if (window.BloodLink) return;
  const here = (location.pathname.match(/\/([^/]+)\/(index\.html)?$/) || [])[1] || '';
  if (here === 'blood') return;

  // lab names -> blood scenes; on a tie the earlier entry wins, so the most urgent come first. Words match any case; abbreviations match case exactly
  // (so "be", "ca", "pt" in ordinary text do not count). Scene ids are blood/cellscn*.js ids.
  const W = s => Object.assign(new RegExp('\\b(' + s + ')\\b', 'i'), {raw: s}), A = s => Object.assign(new RegExp('(?:^|[^A-Za-z0-9])(' + s + ')(?![A-Za-z])'), {raw: s});
  const MAP = [
    ['Potassium', W('potassium|hyperkal(a)?emia|hypokal(a)?emia'), A('K\\+?'), ['hyperk', 'kshift']],
    ['Haemoglobin and iron', W('h(a)?emoglobin|h(a)?ematocrit|ferritin|iron|an(a)?emia'), A('Hb|Hgb|Hct|MCV|TSAT'), ['marrow', 'iron']],
    ['Anion gap and lactate', W('anion gap|lactate|lactic'), A('AG'), ['gap', 'buffer']],
    ['Ketones and glucose', W('ketones?|beta-hydroxybutyrate|glucose|ketoacidosis'), A('BHB|BG|DKA|Gluc'), ['dkacell']],
    ['pH and bicarbonate', W('bicarb(onate)?|base excess|acidosis|alkalosis'), A('pH|HCO3|HCO₃|PaCO2|PaCO₂|PCO2|pCO2|pCO₂|BE'), ['buffer', 'gap']],
    ['Oxygen', W('oxygen saturation|carboxyh(a)?emoglobin|meth?(a)?emoglobin'), A('PaO2|PaO₂|SpO2|SpO₂|SaO2|SaO₂|SvO2|ScvO2|COHb|MetHb'), ['o2']],
    ['Platelets', W('platelets?|thrombocytop(a)?enia'), A('Plt|PLT|HIT|ITP'), ['plug', 'hit', 'ttp']],
    ['Clotting times', W('prothrombin time|anti-?Xa'), A('INR|PT|aPTT|APTT|PTT'), ['cascade']],
    ['Fibrinogen and D-dimer', W('fibrinogen|D-?dimer'), A('DIC|FDP'), ['dic', 'lysis']],
    ['Sodium and osmolality', W('sodium|osmolality|hyponatr(a)?emia|hypernatr(a)?emia'), A('Na\\+?|Osm|SIADH'), ['osmo']],
    ['White cells and inflammation', W('white cells?|white count|neutrophils?|procalcitonin|leukocytosis|neutrop(a)?enia'), A('WBC|WCC|ANC|CRP|PCT'), ['neut']],
    ['Bilirubin and liver tests', W('bilirubin|jaundice'), A('Bili|ALT|AST|ALP|GGT'), ['bili']],
    ['Haemolysis markers', W('haptoglobin|reticulocytes?|schistocytes?|h(a)?emolysis|Coombs'), A('LDH|DAT|Retic'), ['haemolysis', 'ttp']],
    ['Urate and phosphate', W('urate|uric acid|phosphate|tumou?r lysis'), A('PO4|Phos|TLS'), ['tls']],
    ['Calcium and protein', W('calcium|total protein|globulin|paraprotein'), A('Ca|Ca2\\+|iCa'), ['myeloma']],
    ['Transfusion', W('transfus\\w*|packed (red )?cells|cryoprecipitate'), A('MTP|PRBC|FFP'), ['mtp', 'ahtr']],
    ['Sickle cell and G6PD', W('sickle'), A('HbS|G6PD'), ['sickle', 'g6pd']],
  ];
  const any = t => MAP.some(m => m[1].test(t) || m[2].test(t));
  // a lab name followed closely by a number: "K 6.8", "Hb: 7.2", "Lactate 4", "HCO₃17"
  const LABNUM = [new RegExp('\\b(' + MAP.map(m => m[1].raw).join('|') + ')\\s*[:=]?\\s*[<>≥≤]?\\s*\\d', 'i'),
    new RegExp('(?:^|[^A-Za-z0-9])(' + MAP.map(m => m[2].raw).join('|') + ')\\s*[:=]?\\s*[<>≥≤]?\\s*\\d')];
  const labnum = t => LABNUM[0].test(t) || LABNUM[1].test(t);
  // a block holds results if it has "name number" text, or a table row whose first cell names a lab and whose next cell has a number
  const hasLabs = b => labnum(b.textContent) || (b.tagName === 'TABLE' && [...b.rows].some(r => r.cells.length > 1 && r.cells[0].textContent.length < 50 && any(r.cells[0].textContent) && /\d/.test(r.cells[1].textContent)));

  // ---------- loading the blood scenes ----------
  let loading = null;
  const base = new URL('../blood/', location.href).href;
  function script(src) {
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  function load() {
    if (loading) return loading;
    const SC = window.CellScenes = window.CellScenes || [];
    const before = new Set(SC);
    // the blood files also write window.BSCENE_CASE / BSCENE_TX / BSCN; keep any this page already had
    const keep = {BSCENE_CASE: window.BSCENE_CASE, BSCENE_TX: window.BSCENE_TX};
    loading = script(base + 'cellscn.js?v=170').then(() => script(base + 'cellscn2.js?v=170')).then(() => {
      for (const k in keep) if (keep[k] === undefined) delete window[k]; else window[k] = keep[k];
      const mine = SC.filter(s => !before.has(s) && s.sim === 'blood');
      const id = x => x && !String(x).startsWith('b-') ? 'b-' + x : x;
      for (const s of mine) {
        s.bloodId = s.id; s.id = id(s.id); s.zin = id(s.zin); s.zout = id(s.zout);
        s.sim = here; s.group = '🩸 From the blood lab';
        // keep their keywords out of this sim's own "Show me" chips and suggestions; the blood button offers them instead
        s.kw = null;
      }
      return mine.length;
    }).catch(e => { loading = null; console.warn('bloodlink: could not load blood scenes', e); return 0; });
    return loading;
  }

  // ---------- which scenes fit a piece of text ----------
  function match(txt) {
    const hit = [];
    for (const [name, w, a, ids] of MAP) {
      const n = (txt.match(new RegExp(w.source, 'gi')) || []).length + (txt.match(new RegExp(a.source, 'g')) || []).length;
      if (n) hit.push([n, name, ids]);
    }
    hit.sort((a, b) => b[0] - a[0]);
    const ids = []; for (const h of hit) for (const i of h[2]) if (!ids.includes(i)) ids.push(i);
    return {ids, names: hit.map(h => h[1])};
  }
  async function openFor(txt) {
    const {ids, names} = match(txt || '');
    const n = await load();
    if (!n || !window.CellView) { location.href = base + (ids[0] ? '?cell=' + ids[0] : ''); return; }
    const first = ids.map(i => 'b-' + i);
    window.CellView.open(first[0] || 'b-sample', {first, label: names.length ? 'Blood lab: ' + names.slice(0, 3).join(', ').toLowerCase() : 'Blood lab'});
  }

  // ---------- buttons ----------
  const css = document.createElement('style');
  css.textContent = `.blchip{display:inline-flex;align-items:center;gap:4px;margin:4px 4px 2px 0;padding:3px 9px;border-radius:12px;border:1px solid #c0485a;background:#2a1117;color:#ffd6dc;font:600 12px/1.25 system-ui,sans-serif;cursor:pointer;white-space:normal;text-align:left;max-width:100%}
.blchip:hover,.blchip:focus-visible{background:#43161f;outline:none}
.blrow{display:block;margin:2px 0 4px}
#monbox .blstrip,.blstrip{margin:3px 0 0}.blstrip .blchip{margin:0}
@media (max-width:600px){.blchip{font-size:13px;padding:4px 10px}}`;
  (document.head || document.documentElement).appendChild(css);

  function chip(label, getText, title) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'blchip'; b.textContent = label;
    b.title = title || 'Animated close-ups from the blood simulator that explain these results';
    b.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); openFor(getText()); });
    return b;
  }
  const visible = el => !!(el && (el.offsetParent || getComputedStyle(el).position === 'fixed'));
  const ownText = el => { // text with a space between elements, so "K" and "7.4" in separate tags still read "K 7.4"
    const c = el.cloneNode(true); c.querySelectorAll('.blchip,.blrow,.cvchip,select,script,style').forEach(x => x.remove());
    const out = [], w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); while (w.nextNode()) out.push(w.currentNode.nodeValue); return out.join(' ');
  };
  // flagged results count three times (critical ones far more), , so the scene list starts with what is abnormal
  const stripText = el => [ownText(el), ...[...el.querySelectorAll('.hi,.lo,.crit,.abn,.bad,.high,.low')].map(x => (ownText(x) + ' ').repeat(x.matches('.crit') ? 20 : 2))].join(' ');

  // 1. lab strips under the monitor (#labs in kidney and digestive): one chip at the end of the strip
  function strips() {
    for (const el of document.querySelectorAll('#labs')) {
      if (!visible(el)) continue;
      // sits just after the strip, because some sims rebuild the strip every half second
      const nx = el.nextElementSibling, has = nx && nx.classList.contains('blstrip') ? nx : null, txt = ownText(el);
      if (!any(txt)) { if (has) has.remove(); continue; }
      if (!has) { const row = document.createElement('div'); row.className = 'blrow blstrip'; row.appendChild(chip('🩸 What these labs mean in the blood', () => stripText(el), 'Animated close-ups from the blood simulator that explain these results')); el.insertAdjacentElement('afterend', row); }
    }
  }
  // 2. lab results inside the side panel (case text, lab tables, timelines): one chip per panel, after the first block with results
  const PANES = 'aside .pane.on, aside .pane[style*="block"], #cbody, #p-clin, #clinical, .tlbox, .tl';
  const BLOCKS = 'table, ol, ul, p, .tid, .course, dl';
  function panes() {
    const seen = new Set();
    for (const pane of document.querySelectorAll(PANES)) {
      if (seen.has(pane) || !visible(pane) || pane.closest('#cvpan,#oppanel,#exam-x,#expanel,.blrow')) continue;
      seen.add(pane);
      let row = pane.querySelector(':scope .blrow');
      let block = null; const found = [];
      for (const b of pane.querySelectorAll(BLOCKS)) {
        if (b.closest('#cvpan,#oppanel,#exam-x,#expanel,.blrow,#labs,select') || !visible(b)) continue;
        if (b.parentElement && b.parentElement.closest(BLOCKS) && b.parentElement.closest(BLOCKS) !== b && pane.contains(b.parentElement.closest(BLOCKS))) continue;
        const t = b.textContent; if (t.length > 4000) continue;
        if (hasLabs(b)) { block = block || b; found.push(b); }
      }
      if (!block) { if (row) row.remove(); continue; }
      if (row && row.previousElementSibling === block) continue;
      if (row) row.remove();
      row = document.createElement('div'); row.className = 'blrow';
      row.appendChild(chip('🩸 See these labs in the blood', () => found.map(ownText).join(' ')));
      block.insertAdjacentElement('afterend', row);
    }
  }
  // 3. floating info cards whose title is a lab ("Potassium", "Lactate", "INR"): a chip under the title
  const HEADS = 'h2,h3,h4,.title,.ttl,.hd b,.card-title,.et,[class$="title"],[class*="-title"]';
  function floating(el) { for (let p = el; p && p !== document.body; p = p.parentElement) { const ps = getComputedStyle(p).position; if (ps === 'fixed' || ps === 'absolute') return true; } return false; }
  function cards() {
    for (const h of document.querySelectorAll(HEADS)) {
      if (h.closest('#cvpan,#exam-x,#expanel,.sdock,.studyrow,select,aside') || !h.offsetParent) continue;
      const tx = h.textContent.trim();
      if (h.dataset.blt === tx) continue;
      h.dataset.blt = tx;
      const par = h.parentElement, ps = par && getComputedStyle(par), inRow = ps && /flex/.test(ps.display) && !/column/.test(ps.flexDirection) && par.children.length > 1;
      const host = inRow ? par : h;
      const nx = host.nextElementSibling; if (nx && nx.classList.contains('blrow')) nx.remove();
      if (!tx || tx.length > 60 || !floating(h)) continue;
      if (!any(tx)) continue;
      const row = document.createElement('div'); row.className = 'blrow';
      row.appendChild(chip('🩸 See it in the blood', () => tx));
      host.insertAdjacentElement('afterend', row);
    }
  }
  function tick() { try { strips(); panes(); cards(); } catch (e) {} }
  window.BloodLink = {open: openFor, load, match};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setInterval(tick, 1300)); else setInterval(tick, 1300);
})();
