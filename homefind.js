// homefind.js: the home page (index.html) case counts and the search box that looks through every simulator.
// Case counts and the case search come from caseindex.js (window.CASEINDEX); structures come from findindex.js
// (window.FINDINDEX), loaded the first time someone types. Both are built by tools/crosslink/build-index.js, so after
// adding cases or parts anywhere, re-run that script and the home page counts and search follow.
// Matching uses smartfind.js (typos, abbreviations such as DKA or PE, British and US spelling).
// Results link straight in: a case opens with ?case=<id> (skeletal: #<id>); a structure opens in the simulator's
// "Anatomy and physiology" panel with ?part=<topic>|<part>, or lights up on its 3D model with ?find=<name> (deeplink.js).
(() => {
  const SIMS = {
    'brain-sim': ['🧠', 'Brain'], heart: ['🫀', 'Heart'], lungs: ['🫁', 'Lungs'], renal: ['🫘', 'Kidneys'], blood: ['🧪', 'Blood and labs'],
    'nervous-system': ['⚡', 'Nerves'], vascular: ['🩸', 'Vessels'], digestive: ['🍽️', 'Digestive'], endocrine: ['🦋', 'Endocrine'],
    musculoskeletal: ['🦴', 'Bones and muscles'], reproductive: ['🤰', 'Reproductive'], surgery: ['🔪', 'Surgery'], senses: ['👁️', 'Skin, eyes and ENT'], whole: ['🧍', 'Whole patient']
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const fmt = n => n.toLocaleString('en-US');
  const caseHref = (s, id) => s === 'musculoskeletal' ? `${s}/index.html#${encodeURIComponent(id)}` : `${s}/index.html?case=${encodeURIComponent(id)}`;

  // ---------- case counts on the cards and in the tagline ----------
  function counts() {
    const I = window.CASEINDEX; if (!I) return;
    let total = 0, sims = 0;
    for (const el of document.querySelectorAll('.cnt[data-n]')) {
      const l = I[el.dataset.n]; if (!l || !l.length) continue;
      el.textContent = fmt(l.length) + ' cases';
    }
    for (const s in I) { if (I[s] && I[s].length) { total += I[s].length; sims++; } }
    const t = document.getElementById('totc');
    if (t && total) t.textContent = `${sims} simulators and ${fmt(total)} cases`;
  }

  // ---------- what can be searched ----------
  // the ECMO window (ecmo.js) opens the same way in the heart, lung and vascular simulators
  const ECMO = {all: 'ECMO types, all 14 compared', 'vv-fj': 'VV ECMO, femoral to jugular', 'vv-ff': 'VV ECMO, femoral to femoral', 'vv-dl': 'VV ECMO, dual-lumen cannula', vp: 'V-P ECMO (right atrium to pulmonary artery)', 'va-fem': 'VA ECMO, femoral', 'va-ax': 'VA ECMO, axillary', 'va-cen': 'VA ECMO, central', ecpr: 'ECPR (ECMO during CPR)', ecpella: 'ECpella (VA ECMO + Impella)', 'va-iabp': 'VA ECMO + balloon pump', lava: 'LAVA ECMO (left atrial drainage)', vav: 'V-AV ECMO', vva: 'VV-A ECMO', ecco2r: 'ECCO2R (CO₂ removal)'};
  // the 📈 EKG section of the heart simulator (heart/ekg.js); ids and names from heart/ekgrhythms.js
  const EKG = {learn: 'EKG rhythms: learn, read and practice', nsr: 'Normal sinus rhythm', sbrady: 'Sinus bradycardia', stach: 'Sinus tachycardia', sarr: 'Sinus arrhythmia', spause: 'Sinus pause (sinus arrest)', saexit: 'Sinoatrial exit block (second degree, type II)', sss: 'Sick sinus syndrome (tachy-brady)', pac: 'Sinus rhythm with PACs', pacnc: 'Blocked (non-conducted) PACs', wap: 'Wandering atrial pacemaker', mat: 'Multifocal atrial tachycardia (MAT)', af: 'Atrial fibrillation, controlled rate', afrvr: 'Atrial fibrillation with rapid ventricular response', flutter: 'Atrial flutter, 2:1 conduction', flut4: 'Atrial flutter, 4:1 conduction', flutv: 'Atrial flutter, variable conduction', svt: 'SVT: AV nodal re-entry (AVNRT)', avrt: 'Orthodromic AVRT (accessory pathway)', atach: 'Focal atrial tachycardia', svtab: 'SVT with bundle branch block (aberrancy)', wpw: 'Wolff-Parkinson-White pattern (sinus rhythm)', preaf: 'Pre-excited atrial fibrillation (AF with WPW)', pjc: 'Premature junctional complexes (PJCs)', junc: 'Junctional escape rhythm', ajr: 'Accelerated junctional rhythm', jtach: 'Junctional tachycardia', avb1: 'First-degree AV block', mob1: 'Second-degree AV block, Mobitz I (Wenckebach)', mob2: 'Second-degree AV block, Mobitz II', avb21: 'Second-degree AV block, 2:1', hgavb: 'High-grade (advanced) second-degree AV block', chb: 'Complete heart block, ventricular escape', chbn: 'Complete heart block, junctional escape', afchb: 'Atrial fibrillation with complete heart block', rbbb: 'Sinus rhythm with right bundle branch block', lbbb: 'Sinus rhythm with left bundle branch block', pvc: 'Sinus rhythm with PVCs', bigem: 'Ventricular bigeminy', trigem: 'Ventricular trigeminy', multipvc: 'Multiform PVCs with a couplet', nsvt: 'Non-sustained VT', ivr: 'Idioventricular (ventricular escape) rhythm', aivr: 'Accelerated idioventricular rhythm (AIVR)', vt: 'Monomorphic ventricular tachycardia', vtcap: 'VT with capture and fusion beats', bidir: 'Bidirectional VT', tdp: 'Torsades de pointes', pmvt: 'Polymorphic VT (normal QT, ischemic)', vf: 'Ventricular fibrillation, coarse', vffine: 'Ventricular fibrillation, fine', asys: 'Asystole', pstand: 'Ventricular standstill (P-wave asystole)', agonal: 'Agonal rhythm', pea: 'PEA (organized rhythm, no pulse)', apace: 'Atrial pacing', vpace: 'Ventricular pacing', ddd: 'Dual-chamber pacing', biv: 'Biventricular pacing (resynchronization)', vpacefail: 'Failure to capture', undersense: 'Failure to sense (undersensing)', oversense: 'Oversensing (failure to pace)', tcp: 'Transcutaneous pacing with capture', hyperk: 'Peaked T waves (hyperkalemia)', sine: 'Sine-wave pattern (severe hyperkalemia)', artifact: 'Artifact (tremor or loose electrode)'};
  let CASES = null, STRUCT = null;
  function cases() {
    if (CASES) return CASES;
    const I = window.CASEINDEX || {}; CASES = [];
    for (const s in I) for (const [id, n] of I[s]) CASES.push({s, id, n});
    return CASES;
  }
  // one row per structure name, with every simulator that has it; a side (left/right) is dropped so both sides merge
  const key = n => String(n).toLowerCase().replace(/\((left|right|l|r)\)/g, ' ').replace(/^(left|right)\s+|\s+(left|right)$/g, ' ').replace(/\s+of\s+(the\s+)?(left|right)\s*$/, ' ').replace(/\s+/g, ' ').trim();
  const nice = n => { const s = String(n).replace(/\((left|right|l|r)\)/gi, ' ').replace(/^(left|right)\s+/i, '').replace(/\s+(left|right)$/i, '').replace(/\s+/g, ' ').trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
  function structs() {
    if (STRUCT) return STRUCT;
    const F = window.FINDINDEX; if (!F) return null;
    const by = new Map();
    const add = (name, s, href, rank, topic) => {
      const k = key(name); if (!k || k.length < 3) return;
      let e = by.get(k); if (!e) { e = {k, n: nice(name), at: {}, topic: new Set()}; by.set(k, e); }
      const cur = e.at[s]; if (!cur || rank < cur.r) e.at[s] = {href, r: rank};
      if (topic) e.topic.add(topic);
    };
    for (const s in F) {
      const f = F[s] || {};
      for (const [topic, parts, phys] of f.o || []) {
        add(topic, s, `${s}/index.html?part=${encodeURIComponent(topic + '|')}`, 0, phys ? 'Physiology' : '');
        for (const p of parts || []) add(p, s, `${s}/index.html?part=${encodeURIComponent(topic + '|' + p)}`, 1, topic);
      }
      for (const m of f.m || []) add(m, s, `${s}/index.html?find=${encodeURIComponent(m)}`, 2);
    }
    for (const id in EKG) add((id === 'learn' ? '' : 'EKG: ') + EKG[id], 'heart', `heart/index.html?ekg=${id}`, 0, 'EKG rhythms');
    for (const id in ECMO) for (const s of ['heart', 'lungs', 'vascular']) add(ECMO[id], s, `${s}/index.html?ecmo=${id}`, 0, 'ECMO types');
    STRUCT = [...by.values()].map(e => Object.assign(e, {topic: [...e.topic].slice(0, 2).join(', ')}));
    return STRUCT;
  }
  let loading = false;
  function loadFind(then) {
    if (window.FINDINDEX) return then();
    if (loading) return; loading = true;
    const sc = document.createElement('script'); sc.src = 'findindex.js?v=1191'; sc.onload = () => { loading = false; then(); }; sc.onerror = () => { loading = false; };
    document.head.appendChild(sc);
  }

  // ---------- the search box ----------
  const inp = document.getElementById('hq'), res = document.getElementById('hres');
  if (!inp || !res) { counts(); return; }
  let filter = '', showAllC = false, showAllS = false;
  function rank(q, items, text) {
    const F = window.SMARTFIND;
    if (F && F.rank) return F.rank(q, items, text, text);
    const w = q.toLowerCase(); return items.filter(x => text(x).toLowerCase().includes(w));
  }
  function render() {
    const q = inp.value.trim();
    if (q.length < 2) { res.innerHTML = ''; return; }
    const cs = rank(q, cases(), c => c.n);
    const st = structs(); const ss = st ? rank(q, st, e => e.n) : null;
    // simulators that teach this condition, most cases first
    const per = {}; for (const c of cs) per[c.s] = (per[c.s] || 0) + 1;
    const simsHit = Object.keys(per).sort((a, b) => per[b] - per[a] || Object.keys(SIMS).indexOf(a) - Object.keys(SIMS).indexOf(b));
    if (filter && !per[filter]) filter = '';
    let h = '';
    if (cs.length) {
      h += `<h3>Cases (${fmt(cs.length)})</h3>`;
      if (simsHit.length > 1) {
        h += `<p class="sum">${cs.partial || cs.fuzzy ? 'Closest matches come from' : 'Taught in'} <b>${simsHit.length} simulators</b>. Tap one to see only its cases.</p>`;
        h += '<div class="chips">' + simsHit.map(s => `<button type="button" data-f="${s}" aria-pressed="${filter === s}">${SIMS[s] ? SIMS[s][0] + ' ' + esc(SIMS[s][1]) : esc(s)} · ${per[s]}</button>`).join('') + '</div>';
      }
      const list = filter ? cs.filter(c => c.s === filter) : cs, lim = showAllC ? 300 : 8;
      h += list.slice(0, lim).map(c => `<a class="r" href="${caseHref(c.s, c.id)}"><i>${SIMS[c.s] ? SIMS[c.s][0] : '•'}</i><span><b>${esc(c.n)}</b><small>${esc(SIMS[c.s] ? SIMS[c.s][1] : c.s)} simulator</small></span></a>`).join('');
      if (list.length > lim) h += `<button type="button" class="more" data-m="c">Show all ${fmt(list.length)} cases</button>`;
    }
    if (ss && ss.length) {
      const lim = showAllS ? 200 : 6;
      h += `<h3>Structures and topics (${fmt(ss.length)})</h3>`;
      h += ss.slice(0, lim).map(e => {
        const at = Object.keys(e.at).sort((a, b) => e.at[a].r - e.at[b].r || Object.keys(SIMS).indexOf(a) - Object.keys(SIMS).indexOf(b));
        return `<div class="st"><b>${esc(e.n)}${e.topic ? ` <small>· ${esc(e.topic)}</small>` : ''}</b><div class="sims">${at.map(s => `<a href="${e.at[s].href}" title="Open in the ${esc(SIMS[s] ? SIMS[s][1] : s)} simulator">${SIMS[s] ? SIMS[s][0] + ' ' + esc(SIMS[s][1]) : esc(s)}</a>`).join('')}</div></div>`;
      }).join('');
      if (ss.length > lim) h += `<button type="button" class="more" data-m="s">Show all ${fmt(ss.length)} structures</button>`;
    } else if (!st) h += '<p class="none">Loading structures…</p>';
    if (!cs.length && ss && !ss.length) h = `<p class="none">Nothing found for <b>${esc(q)}</b>. Try another word, an abbreviation or part of a name.</p>`;
    res.innerHTML = h;
    res.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filter = filter === b.dataset.f ? '' : b.dataset.f; render(); });
    res.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (b.dataset.m === 'c') showAllC = true; else showAllS = true; render(); });
  }
  let tm = 0;
  inp.addEventListener('input', () => { showAllC = showAllS = false; filter = ''; clearTimeout(tm); tm = setTimeout(render, 140); loadFind(render); });
  inp.addEventListener('focus', () => loadFind(() => { if (inp.value.trim()) render(); }), {once: true});
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = res.querySelector('a'); if (a) location.href = a.getAttribute('href'); } else if (e.key === 'Escape') { inp.value = ''; render(); } });
  counts();
  if (inp.value.trim()) loadFind(render);
})();
