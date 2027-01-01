// Shared exam engine for the ANATOMY simulators (📝 Exam). One pooled question bank per simulator: the questions written
// for this exam (qx.js: window.EXAMX_Q), the simulator's own quiz bank (loaded from data-banks), image questions built
// from the real images the simulator ships (exampics.js: window.EXAMX_PICS) and part-function questions built from the
// organ parts data (window.ORGAN_PARTS).
// Study mode: a reason after every pick (deal.js QPICK): a wrong one says why it is not the best answer, without giving the
// right one away, and the others stay open. The first pick counts. Exam mode: no feedback until the end, optional timer;
// then the same reasons in the review (QREVIEW). Next is there on every question. Score by topic, retry missed, review weak
// topics, and progress remembered on this device.
// Correct answers are dealt round-robin across A–D so every letter is used equally.
// Script tag: <script src="examx.js?v=1041" data-sim="heart" data-name="Heart" data-banks="qbank.js:arr" data-pane="#p-quiz" defer>
//   banks: comma list of url:format. Formats: arr [t,q,[c,w,w,w],why,{i:why}] (export BANK); qb {t,q,a,why} (export QB);
//   msk {tr,r,q,a:[c,why],w:[[o,why]]} (export BANK); ns [t,q,c,[[w,why]],why] (export BANK, export TOPICS);
//   @brain = the brain simulator's globals QB and CASES2.  pane: CSS selector of an existing quiz pane to add a launcher to.
(function () {
  if (window.ExamX) return;
  const me = document.currentScript || [...document.scripts].find(s => /examx\.js/.test(s.src)) || {dataset: {}};
  const cfg = me.dataset || {};
  const SIM = cfg.sim || ((location.pathname.match(/\/([^/]+)\/(index\.html)?$/) || [])[1] || 'sim');
  const NAME = cfg.name || 'This simulator';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const L = 'ABCD';
  const PROG = new URL('../progress.html', location.href).href;   // every simulator sits one folder below the home page

  // ---------- question pool ----------
  // unified question: {id, t: topic, q, o: [correct, ...wrong], why, ww: {index in o: why wrong}, img: {src, cap, credit}, from}
  let POOL = null, loading = null;
  const qid = h => (window.EXAMX_IDS || {})[h] || h;   // reworded questions keep their old id, so saved progress still counts
  const mk = (t, q, o, why, ww, img, from) => (Array.isArray(ww) && (ww = Object.fromEntries(ww.map((w, i) => [i + 1, w]))), {id: qid(hash(q + '|' + o[0])), t: t || 'General', q, o: o.slice(0, 4), why: why || '', ww: ww || {}, img: typeof img === 'string' ? {src: img, cap: '', credit: ''} : img || null, from});
  const fromArr = (b, from) => b.filter(x => Array.isArray(x) && x[2] && x[2].length >= 4).map(x => mk(x[0], x[1], x[2], x[3], x[4], x[5], from));
  const fromQB = (b, from) => b.filter(x => x && x.a && x.a.length >= 4).map(x => mk(x.t, x.q, x.a, x.why, x.ww, null, from));
  const MSKT = {anat: 'Anatomy', patho: 'Pathophysiology', nurse: 'Bedside care', crit: 'Acute care'};
  const fromMSK = b => b.filter(x => x && x.a && x.w && x.w.length >= 3).map(x => { const ww = {}; x.w.forEach((w, i) => { ww[i + 1] = w[1]; });
    return mk(MSKT[x.tr] || x.tr, x.q, [x.a[0], ...x.w.map(w => w[0])], x.a[1], ww, null, 'sim'); });
  const fromNS = (b, T) => b.filter(x => Array.isArray(x) && x[3] && x[3].length >= 3).map(x => { const ww = {}; x[3].forEach((w, i) => { ww[i + 1] = w[1]; });
    return mk((T && T[x[0]]) || x[0], x[1], [x[2], ...x[3].map(w => w[0])], x[4], ww, null, 'sim'); });

  function brainBanks() {
    const out = [];
    try { /* global QB */ if (typeof QB !== 'undefined' && QB && !Array.isArray(QB)) for (const k in QB) for (const x of QB[k]) if (x[3] && x[3].length >= 3) out.push(mk(x[0], x[1], [x[2], ...x[3]], x[4], x[5], null, 'sim')); } catch (_) {}
    try { const C = window.CASES2 || {}; for (const g in C) for (const c of C[g] || []) for (const x of (c && (c.cq || (c[2] && c[2].cq))) || []) if (x[3] && x[3].length >= 3) out.push(mk(x[0], x[1], [x[2], ...x[3]], x[4], x[5], null, 'sim')); } catch (_) {}
    return out;
  }

  // image questions: "What does this image show?" with captions of the simulator's other images as distractors,
  // preferring images of the same kind (CT with CT, ECG with ECG) so the picture itself has to be read
  const MODS = [['ecg', /\b(ecg|12-lead|monitor|rhythm strip|torsades|fibrillation|mobitz|heart block|st elevation|st depression)\b/i], ['ct', /\bct\b|computed tomograph/i],
    ['mri', /\bmri\b|\bdwi\b|flair|t2\b|t1\b/i], ['xray', /x-ray|radiograph|\bcxr\b/i], ['us', /ultrasound|echo|doppler|sonograph/i], ['endo', /endoscop|colonoscop|bronchoscop|laparoscop|cystoscop|at surgery|operative|intraoperative/i],
    ['path', /biopsy|histolog|stain|microscop|sediment|smear|cells?\b.*\(|\bh&e\b|immunofluor|autopsy|specimen/i], ['angio', /angiogra|venogra|arteriogra|dsa\b/i], ['photo', /photo|clinical image|skin|rash|appearance/i]];
  const KIND = {ecg: 'an EKG', ct: 'a CT scan', mri: 'an MRI', xray: 'an X-ray', us: 'an ultrasound', endo: 'a view through a scope or during surgery', path: 'a view through the microscope', angio: 'an angiogram', photo: 'a photo of a patient'};
  const modOf = c => (MODS.find(m => m[1].test(c)) || ['other'])[0];
  const capShort = c => { c = String(c).replace(/\s*\((?:arrows?|arrowheads?|circled|outlined|red arrow|measured)\)/gi, '').replace(/\s+/g, ' ').trim();
    const s = c.split(/(?<=[a-z0-9)])\.\s/)[0].replace(/\.$/, ''); return s.length > 170 ? s.slice(0, 167).replace(/\s+\S*$/, '') + '…' : s; };
  const words = s => new Set(String(s).toLowerCase().match(/[a-z]{5,}/g) || []);
  const overlap = (a, b) => { const A = words(a), B = words(b); let n = 0; for (const w of A) if (B.has(w)) n++; return n / Math.max(1, Math.min(A.size, B.size)); };
  function picQuestions() {
    const seen = new Set(), pics = [];
    const add = (src, cap, credit) => { if (!src || !cap || seen.has(src) || cap.length < 14 || /illustration|diagram|drawing|front view|plate|gray's|mechanics|schematic/i.test(cap)) return; seen.add(src); pics.push({src, cap: capShort(cap), credit: credit || ''}); };
    for (const p of window.EXAMX_PICS || []) add(p[0], p[1], p[2]);
    const im2 = window.PARTS_IMG2 || {}; for (const k in im2) { const r = im2[k]; add(r[0], r[3], r[1]); }
    const out = [];
    for (const p of pics) {
      const m = modOf(p.cap);
      const cand = pics.filter(o => o !== p && o.cap !== p.cap && overlap(o.cap, p.cap) < 0.5);
      const same = shuf(cand.filter(o => modOf(o.cap) === m)), other = shuf(cand.filter(o => modOf(o.cap) !== m));
      const wr = [...same, ...other].slice(0, 3); if (wr.length < 3) continue;
      const ww = {}, wi = {}; wr.forEach((o, i) => { ww[i + 1] = modOf(o.cap) !== m && KIND[m] && KIND[modOf(o.cap)] ? `That belongs to ${KIND[modOf(o.cap)]}. The picture in the question is ${KIND[m]}.` : 'That belongs to another picture.'; wi[i + 1] = o.src; });
      out.push(mk('Image recognition', 'What does this image show?', [p.cap, ...wr.map(o => o.cap)], `This image shows: ${p.cap}. Look for the key finding named in the caption, then compare with the normal appearance.`, ww, {src: p.src, cap: '', credit: p.credit}, 'img')); out[out.length - 1].wi = wi;
    }
    return out;
  }

  // part-function questions from the organ parts data: "which part does this?" with parts of the same organ as distractors
  function partQuestions() {
    const D = window.ORGAN_PARTS || {}, out = [];
    for (const [organ, o] of Object.entries(D)) {
      const parts = []; for (const [g, ps] of o.groups || []) for (const p of ps) if (p[0] && p[2] && p[2].length > 25) parts.push({g, n: p[0], what: p[1], does: p[2], cl: p[3]});
      if (parts.length < 4) continue;
      for (const p of parts) {
        const key = [...words(p.n.replace(/\(.*?\)/g, ''))];
        if (key.some(w => p.does.toLowerCase().includes(w))) continue;   // the prompt would give the answer away
        const pool = parts.filter(x => x !== p && x.n !== p.n && overlap(x.n, p.n) < 0.5);
        const wr = [...shuf(pool.filter(x => x.g === p.g)), ...shuf(pool.filter(x => x.g !== p.g))].slice(0, 3); if (wr.length < 3) continue;
        const ww = {}; wr.forEach((x, i) => { ww[i + 1] = `${x.n} has another job: ${x.does}`; });
        out.push(mk('Organ parts: ' + organ, `${organ}: which part does this? "${p.does}"`, [p.n, ...wr.map(x => x.n)], `${p.n}: ${p.what}${p.cl ? ' Clinically: ' + p.cl : ''}`, ww, null, 'parts'));
      }
    }
    return out;
  }

  async function load() {
    if (POOL) return POOL; if (loading) return loading;
    loading = (async () => {
      const all = [...fromArr(window.EXAMX_Q || [], 'new')];
      for (const spec of String(cfg.banks || '').split(',').map(s => s.trim()).filter(Boolean)) {
        try {
          if (spec === '@brain') { all.push(...brainBanks()); continue; }
          const [url, fmt] = spec.split(':'); const m = await import(new URL(url, location.href).href);
          if (fmt === 'arr') all.push(...fromArr(m.BANK || [], 'sim'));
          else if (fmt === 'qb') all.push(...fromQB(m.QB || [], 'sim'));
          else if (fmt === 'msk') all.push(...fromMSK(m.BANK || []));
          else if (fmt === 'ns') all.push(...fromNS(m.BANK || [], m.TOPICS));
        } catch (e) { console.warn('[examx] bank', spec, e); }
      }
      const tc = {}; for (const q of all) if (q.from === 'sim') tc[q.t] = (tc[q.t] || 0) + 1;
      for (const q of all) if (q.from === 'sim' && tc[q.t] < 3) q.t = 'Mixed case questions';
      const cr = {}; for (const p of window.EXAMX_PICS || []) cr[p[0]] = p[2]; const im2 = window.PARTS_IMG2 || {}; for (const k in im2) cr[im2[k][0]] = cr[im2[k][0]] || im2[k][1];
      for (const q of all) if (q.img && !q.img.credit && cr[q.img.src]) q.img.credit = cr[q.img.src];
      all.push(...picQuestions());
      const parts = partQuestions();
      // keep the parts drill from swamping the clinical questions
      all.push(...shuf(parts).slice(0, Math.max(60, Math.round(all.length * 0.6))));
      const seen = new Set(); POOL = all.filter(q => { const k = q.q.toLowerCase().replace(/\W+/g, '') + '|' + q.o[0].toLowerCase(); if (seen.has(k) || q.o.some(x => !x)) return false; seen.add(k); return true; });
      try { backfill(POOL); } catch (_) {}
      return POOL;
    })();
    return loading;
  }

  // ---------- progress on this device ----------
  const SK = 'examx:' + SIM;
  let ST; try { ST = JSON.parse(localStorage.getItem(SK) || 'null') || {}; } catch (_) { ST = {}; }
  ST.s = ST.s || {}; ST.h = ST.h || [];
  const saveST = () => { try { localStorage.setItem(SK, JSON.stringify(ST)); } catch (_) {} };
  const stat = id => ST.s[id] || [0, 0, 0];   // seen, wrong, wrong last time
  const record = (q, ok) => { const s = stat(q.id); ST.s[q.id] = [s[0] + 1, s[1] + (ok ? 0 : 1), ok ? 0 : 1]; (ST.m = ST.m || {})[q.id] = q.t; srs(q, ok); };
  // Shared across every simulator (../progress.html reads it): topic of each answered question (ST.m above) and a
  // spaced-review deck of missed questions, stored whole so the progress page can ask them without loading this
  // simulator. A miss goes in at box 0 (due now); each later right answer moves it up a box (due again in 1, 3, 7,
  // 16 days); right in box 4 and it is learnt and leaves the deck.
  const SRK = 'examx:srs', GAP = [0, 1, 3, 7, 16], toRoot = u => new URL(u, location.href).href.replace(new URL('../', location.href).href, '');
  function srs(q, ok) {
    let D; try { D = JSON.parse(localStorage.getItem(SRK) || '{}') || {}; } catch (_) { D = {}; }
    const k = SIM + '|' + q.id, e = D[k], day = 864e5;
    if (!ok) D[k] = {s: SIM, n: NAME, t: q.t, q: q.q, o: q.o, w: q.ww, y: q.why, i: q.img && q.img.src ? toRoot(q.img.src) : '', ...(q.wi ? {wi: Object.fromEntries(Object.entries(q.wi).map(([k, v]) => [k, toRoot(v)]))} : {}), b: 0, d: Date.now(), m: (e ? e.m : 0) + 1};
    else if (e) { if (e.b >= GAP.length - 1) delete D[k]; else { e.b++; e.d = Date.now() + GAP[e.b] * day; } }
    else return;
    const ks = Object.keys(D); if (ks.length > 700) ks.sort((a, b) => (D[b].b - D[a].b) || (D[a].d - D[b].d)).slice(0, ks.length - 700).forEach(x => delete D[x]);
    try { localStorage.setItem(SRK, JSON.stringify(D)); } catch (_) {}
  }
  // answers from before the progress page existed have no topic yet: fill them in once the pool is loaded
  function backfill(pool) {
    const m = ST.m = ST.m || {}; let n = 0;
    for (const q of pool) if (ST.s[q.id] && !m[q.id]) { m[q.id] = q.t; n++; if (ST.s[q.id][2]) srs(q, false); }
    if (n) saveST();
  }
  const topicPct = (pool, t) => { let n = 0, c = 0; for (const q of pool) if (q.t === t) { const s = stat(q.id); if (s[0]) { n++; if (!s[2]) c++; } } return n ? Math.round(100 * c / n) : null; };

  // ---------- UI ----------
  const css = `#exbtn{position:fixed;touch-action:none;left:calc(102px + env(safe-area-inset-left,0px));bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:9990;
background:rgba(12,18,24,.94);color:#e6eef4;border:1px solid #f0b54a;border-radius:20px;padding:7px 13px;font:600 13.5px system-ui,-apple-system,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5)}
#exbtn:hover{background:#3a2c12}
#expanel{position:fixed;z-index:10001;left:80px;top:50px;width:min(560px,calc(100vw - 20px));height:min(700px,calc(100vh - 70px));height:min(700px,calc(100dvh - 70px));
min-width:280px;min-height:240px;max-width:calc(100vw - 8px);max-height:calc(100vh - 8px);display:none;flex-direction:column;background:rgba(12,16,22,.985);color:#e8eef3;
border:1px solid #5a4a2a;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.6);font:14.5px/1.45 system-ui,-apple-system,sans-serif;overflow:hidden;resize:both}
#expanel.on{display:flex}
#expanel .hd{display:flex;align-items:center;gap:6px;padding:8px 10px;background:#241d10;border-bottom:1px solid #3d321c;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}
#expanel .hd b{flex:1;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#expanel .hd .tm{font:600 13px ui-monospace,monospace;color:#f0c46a}
#expanel button{font:inherit}
#expanel .hd button{background:#2e2615;color:#e8eef3;border:1px solid #5a4a2a;border-radius:8px;padding:4px 9px;font-size:13px;cursor:pointer}
#expanel .bd{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:10px 12px 16px;-webkit-overflow-scrolling:touch}
#expanel .muted,#expanel small{color:#a8b5c0;font-size:12.5px}
#expanel h4{margin:12px 0 6px;font-size:12.5px;letter-spacing:.05em;text-transform:uppercase;color:#f0c46a}
#expanel .chips{display:flex;flex-wrap:wrap;gap:6px}
#expanel .chip{background:#1a222b;color:#e8eef3;border:1px solid #3a4652;border-radius:16px;padding:5px 11px;font-size:13px;cursor:pointer}
#expanel .chip.on{background:#3a2c12;border-color:#f0b54a;color:#ffe2a8}
#expanel .tp{display:flex;align-items:center;gap:8px;padding:5px 6px;border-radius:8px;cursor:pointer}
#expanel .tp:hover{background:#18212a}#expanel .tp input{accent-color:#f0b54a;width:17px;height:17px;flex:none}
#expanel .tp span{flex:1}#expanel .tp em{font-style:normal;font-size:12px;color:#a8b5c0;white-space:nowrap}
#expanel .bar{height:6px;background:#26313b;border-radius:3px;overflow:hidden;width:60px;flex:none}#expanel .bar i{display:block;height:100%;background:#f0b54a}
#expanel .go{display:block;width:100%;margin:14px 0 4px;background:#b8801c;color:#fff;border:0;border-radius:10px;padding:11px;font-weight:700;font-size:15px;cursor:pointer}
#expanel .go:disabled{opacity:.45;cursor:default}
#expanel .sec{background:#1a222b;color:#e8eef3;border:1px solid #3a4652;border-radius:10px;padding:9px 12px;cursor:pointer;margin:4px 4px 0 0}
#expanel .prog{height:5px;background:#26313b;border-radius:3px;overflow:hidden;margin:2px 0 8px}#expanel .prog i{display:block;height:100%;background:#f0b54a;transition:width .2s}
#expanel .qt{font-size:12px;color:#f0c46a;text-transform:uppercase;letter-spacing:.04em}
#expanel .qq{font-weight:650;font-size:15.5px;margin:4px 0 10px;line-height:1.4}
#expanel .qi{margin:4px 0 10px;text-align:center}#expanel .qi img{max-width:100%;max-height:300px;border-radius:8px;background:#000;cursor:zoom-in}
#expanel .qi small{display:block;margin-top:2px}
#expanel .op{display:flex;gap:9px;align-items:flex-start;width:100%;text-align:left;background:#151d25;color:#e8eef3;border:1px solid #33404c;border-radius:10px;padding:9px 11px;margin:6px 0;cursor:pointer;font-size:14.5px;line-height:1.35}
#expanel .op b{flex:none;width:22px;height:22px;border-radius:50%;background:#26313b;display:inline-flex;align-items:center;justify-content:center;font-size:12.5px}
#expanel .op:hover:not([disabled]){background:#1c2731;border-color:#5a6b7a}
#expanel .op.pick{border-color:#f0b54a;background:#2a2312}
#expanel .op.ok{border-color:#38a169;background:#11301f}#expanel .op.ok b{background:#38a169}
#expanel .op.bad{border-color:#e8925c;background:#33201a}#expanel .op.bad b{background:#b5613a}
#expanel .op[disabled]{cursor:default}
#expanel .qq{color:#e8eef3}
#expanel .nav{display:flex;gap:8px;justify-content:space-between;margin-top:10px}
#expanel .nav button{background:#1a222b;color:#e8eef3;border:1px solid #3a4652;border-radius:9px;padding:8px 14px;cursor:pointer}
#expanel .nav .nx{background:#b8801c;border-color:#b8801c;color:#fff;font-weight:700;margin-left:auto}
#expanel .big{font-size:34px;font-weight:800;color:#ffd27a;text-align:center;margin:6px 0 0}
#expanel .grip{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#5a4a2a 50%,#5a4a2a 60%,transparent 60%,transparent 70%,#5a4a2a 70%,#5a4a2a 80%,transparent 80%)}
#exzoom{position:fixed;inset:0;z-index:10003;background:rgba(0,0,0,.9);display:none;align-items:center;justify-content:center;padding:12px}#exzoom.on{display:flex}#exzoom img{max-width:100%;max-height:100%;border-radius:6px}
.exlaunch{display:block;width:100%;text-align:left;margin:0 0 10px;background:#3a2c12;color:#ffe2a8;border:1px solid #f0b54a;border-radius:10px;padding:9px 12px;font:600 14px system-ui,sans-serif;cursor:pointer}
.exlaunch small{display:block;font-weight:400;color:#e8d6b0;font-size:12.5px;margin-top:2px}
@media(max-width:600px){#expanel{left:6px!important;right:6px;width:auto!important;top:auto!important;bottom:6px;height:min(80vh,680px)!important;height:min(80dvh,680px)!important;resize:none}
#exbtn{padding:8px 12px}#expanel .qi img{max-height:220px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const btn = document.createElement('button'); btn.id = 'exbtn'; btn.type = 'button'; btn.textContent = '📝 Exam';
  btn.title = 'Exam review: every question for this simulator, by topic, with rationales (drag to move this button)';
  const P = document.createElement('div'); P.id = 'expanel'; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', 'Exam review');
  P.innerHTML = `<div class="hd"><button class="home" title="Exam menu" aria-label="Exam menu">☰</button><b>📝 ${esc(NAME)} exam</b><span class="tm"></span><button class="x" title="Hide" aria-label="Hide">✕</button></div><div class="bd" tabindex="-1"></div><div class="grip" aria-hidden="true"></div>`;
  const Z = document.createElement('div'); Z.id = 'exzoom'; Z.innerHTML = '<img alt="">'; Z.onclick = () => Z.classList.remove('on');
  const bd = P.querySelector('.bd'), tmEl = P.querySelector('.tm');
  const mount = () => { document.body.append(btn, P, Z); launchers(); };
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);

  // ---------- setup screen ----------
  const opt = Object.assign({n: 20, mode: 'study', deck: 'all', timer: false, topics: null}, (() => { try { return JSON.parse(localStorage.getItem(SK + ':opt') || '{}'); } catch (_) { return {}; } })());
  const saveOpt = () => { try { localStorage.setItem(SK + ':opt', JSON.stringify(opt)); } catch (_) {} };
  let run = null;   // {qs, i, ans: [], start, mode, timer}
  const DECKS = [['all', 'All questions'], ['new', 'Not seen yet'], ['missed', 'Missed last time'], ['weak', 'Weak topics (< 70%)'], ['img', 'Image questions'], ['clin', 'Clinical only (no parts drill)']];
  async function setup() {
    stopTimer(); run = null; tmEl.textContent = '';
    bd.innerHTML = '<p class="muted">Loading questions…</p>';
    const pool = await load();
    const topics = [...new Set(pool.map(q => q.t))].sort((a, b) => (a.startsWith('Organ parts') - b.startsWith('Organ parts')) || (a === 'Image recognition') - (b === 'Image recognition') || a.localeCompare(b));
    if (!opt.topics) opt.topics = topics.filter(t => !t.startsWith('Organ parts'));
    const sel = new Set(opt.topics.filter(t => topics.includes(t)));
    const seenN = pool.filter(q => stat(q.id)[0]).length, missN = pool.filter(q => stat(q.id)[2]).length;
    const last = ST.h.slice(-1)[0];
    const parts = topics.filter(t => t.startsWith('Organ parts'));
    const row = t => { const n = pool.filter(q => q.t === t).length, p = topicPct(pool, t);
      return `<label class="tp"><input type="checkbox" value="${esc(t)}"${sel.has(t) ? ' checked' : ''}><span>${esc(t)}</span><em>${n} q${p == null ? '' : ' · ' + p + '%'}</em>${p == null ? '' : `<span class="bar"><i style="width:${p}%"></i></span>`}</label>`; };
    bd.innerHTML = `<p class="muted">${pool.length} questions · ${seenN} answered${window.ANATOMY_ACCOUNT ? '' : ' on this device'} · ${missN} to review${last ? ` · last score ${last.c}/${last.n}` : ''}</p>
<h4>Mode</h4><div class="chips" data-k="mode">${[['study', 'Study: a reason after every pick'], ['exam', 'Exam: results at the end']].map(([k, l]) => `<button class="chip${opt.mode === k ? ' on' : ''}" data-v="${k}">${l}</button>`).join('')}</div>
<div class="chips" style="margin-top:6px" data-k="timer"><button class="chip${opt.timer ? ' on' : ''}" data-v="t">⏱ Timed (72 s a question)</button></div>
<h4>Questions</h4><div class="chips" data-k="n">${[10, 20, 40, 75, 0].map(n => `<button class="chip${opt.n === n ? ' on' : ''}" data-v="${n}">${n || 'All'}</button>`).join('')}</div>
<h4>Which questions</h4><div class="chips" data-k="deck">${DECKS.map(([k, l]) => `<button class="chip${opt.deck === k ? ' on' : ''}" data-v="${k}">${l}</button>`).join('')}</div>
<h4>Topics <small>(tap to choose; % is how many you got right last time you saw them)</small></h4>
<div class="chips" style="margin-bottom:4px"><button class="chip" data-all="1">All clinical topics</button><button class="chip" data-all="0">None</button>${parts.length ? '<button class="chip" data-all="p">Add organ parts drills</button>' : ''}</div>
<div class="tps">${topics.filter(t => !t.startsWith('Organ parts')).map(row).join('')}${parts.length ? `<details style="margin-top:6px"><summary class="muted" style="cursor:pointer">Organ parts drills (${parts.length} organs)</summary>${parts.map(row).join('')}</details>` : ''}</div>
<button class="go">Start</button>
<a class="sec" style="display:block;text-align:center;text-decoration:none;margin-top:8px" href="${PROG}">📈 My progress across every simulator: weak topics and spaced review</a>
<p class="muted">Correct answers are spread evenly across A–D. Progress is ${window.ANATOMY_ACCOUNT ? 'saved to your account' : 'kept on this device only'}. ${ST.h.length ? '<button class="chip" data-reset="1" style="margin-left:4px">Reset my progress</button>' : ''}</p>`;
    const go = bd.querySelector('.go');
    const count = () => { const qs = pick(pool); go.disabled = !qs.length; go.textContent = qs.length ? `Start ${Math.min(qs.length, opt.n || qs.length)} questions` : 'No questions match: choose more topics or another set'; };
    bd.querySelectorAll('.chips[data-k] .chip').forEach(c => c.onclick = () => {
      const k = c.parentElement.dataset.k; if (k === 'timer') { opt.timer = !opt.timer; c.classList.toggle('on', opt.timer); }
      else { opt[k] = k === 'n' ? +c.dataset.v : c.dataset.v; c.parentElement.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); }
      saveOpt(); count(); });
    const syncTopics = () => { opt.topics = [...bd.querySelectorAll('.tps input:checked')].map(i => i.value); saveOpt(); count(); };
    bd.querySelectorAll('.tps input').forEach(i => i.onchange = syncTopics);
    bd.querySelectorAll('[data-all]').forEach(b => b.onclick = () => { const v = b.dataset.all;
      bd.querySelectorAll('.tps input').forEach(i => { const p = i.value.startsWith('Organ parts'); if (v === 'p') { if (p) i.checked = true; } else i.checked = v === '1' && !p; });
      if (v === 'p') bd.querySelector('.tps details')?.setAttribute('open', ''); syncTopics(); });
    const rs = bd.querySelector('[data-reset]'); if (rs) rs.onclick = () => { if (rs.dataset.sure) { ST = {s: {}, h: []}; saveST(); setup(); } else { rs.dataset.sure = 1; rs.textContent = 'Tap again to erase'; } };
    go.onclick = () => start(pick(pool));
    count();
  }
  function pick(pool) {
    const sel = new Set(opt.topics || []);
    let qs = pool.filter(q => sel.has(q.t) || (opt.deck === 'img' && q.img));
    if (opt.deck === 'new') qs = qs.filter(q => !stat(q.id)[0]);
    else if (opt.deck === 'missed') qs = pool.filter(q => stat(q.id)[2] && (sel.has(q.t) || !sel.size));
    else if (opt.deck === 'weak') { const weak = new Set([...sel].filter(t => { const p = topicPct(pool, t); return p != null && p < 70; })); qs = qs.filter(q => weak.has(q.t)); }
    else if (opt.deck === 'img') qs = pool.filter(q => q.img);
    else if (opt.deck === 'clin') qs = qs.filter(q => q.from !== 'parts');
    return qs;
  }

  // ---------- running ----------
  function deal(list) {
    // spread topics (round-robin through topics in random order) and deal the correct letter evenly (deal.js)
    const by = {}; for (const q of shuf(list)) (by[q.t] = by[q.t] || []).push(q);
    const keys = shuf(Object.keys(by)), seq = []; let more = true;
    while (more) { more = false; for (const k of keys) if (by[k].length) { seq.push(by[k].pop()); more = true; } }
    const next = DEAL();
    return seq.map(q => { const wrong = shuf(q.o.slice(1).map((o, j) => [o, q.wi ? {t: q.ww[j + 1], img: q.wi[j + 1]} : q.ww[j + 1] || ''])); const a = next(wrong.length + 1), opts = wrong.slice(); opts.splice(a, 0, [q.o[0], null]);
      return {q, opts, a}; });
  }
  function start(list) {
    if (!list.length) return;
    const n = opt.n ? Math.min(opt.n, list.length) : list.length;
    // pick first the questions never seen, then those missed, then the rest
    const pri = q => { const s = stat(q.id); return s[2] ? 1 : !s[0] ? 0 : 2; };
    const chosen = shuf(list).sort((x, y) => pri(x) - pri(y)).slice(0, n);
    run = {qs: deal(chosen), i: 0, ans: [], picks: [], mode: opt.mode, t0: Date.now(), limit: opt.timer ? n * 72 : 0};
    startTimer(); show();
  }
  let tmr = null;
  const stopTimer = () => { clearInterval(tmr); tmr = null; };
  function startTimer() {
    stopTimer(); if (!run) return;
    const tick = () => { if (!run) return stopTimer(); const s = Math.round((Date.now() - run.t0) / 1000);
      if (run.limit) { const left = run.limit - s; tmEl.textContent = `⏱ ${Math.floor(Math.max(0, left) / 60)}:${String(Math.max(0, left) % 60).padStart(2, '0')}`; tmEl.style.color = left < 60 ? '#ff8a8a' : ''; if (left <= 0) { stopTimer(); finish(true); } }
      else tmEl.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    tick(); tmr = setInterval(tick, 1000);
  }
  const imgHtml = im => im ? `<div class="qi"><img src="${esc(im.src)}" alt="Question image" data-z="${esc(im.src)}" loading="lazy">${im.cap || im.credit ? `<small>${esc(im.cap || '')}${im.cap && im.credit ? ' · ' : ''}${im.credit ? 'Image: ' + esc(im.credit) : ''}</small>` : ''}</div>` : '';
  function show() {
    const r = run, it = r.qs[r.i], q = it.q, study = r.mode === 'study', P = r.picks[r.i] = r.picks[r.i] || [];
    const count = () => { bd.querySelector('.qn').textContent = `Question ${r.i + 1} of ${r.qs.length}${study ? ` · ${r.ans.filter((a, i) => a === r.qs[i].a).length} right at the first try` : ''}`; bd.querySelector('.prog i').style.width = 100 * (r.i + (r.ans[r.i] != null ? 1 : 0)) / r.qs.length + '%'; };
    bd.innerHTML = `<div class="muted qn"></div><div class="prog"><i></i></div>
<div class="qt">${esc(q.t)}</div><div class="qq">${esc(q.q)}</div>${imgHtml(q.img)}
<div class="ops">${it.opts.map((o, i) => `<button type="button" class="op" data-i="${i}"><b>${L[i]}</b><span>${esc(o[0])}</span></button>`).join('')}</div><div class="said"></div>
<div class="nav">${r.i ? '<button type="button" class="pv">◀ Back</button>' : '<span></span>'}<button type="button" class="fwd${study ? '' : ' nx'}">${r.i + 1 < r.qs.length ? 'Next ▶' : 'Finish'}</button></div>
<p class="muted" style="margin-top:10px">Keys: 1–4 or A–D to answer, Enter for next.</p>`;
    bd.scrollTop = 0; count();
    const ops = bd.querySelectorAll('.op');
    if (study) r.pick = QPICK({opts: ops, texts: it.opts.map(o => o[0]), right: it.a, why: q.why, reason: i => it.opts[i][1], box: bd.querySelector('.said'), next: bd.querySelector('.fwd'), lit: 'nx', done: P,
      first: (ok, i) => { r.ans[r.i] = i; record(q, ok); saveST(); count(); }});
    else { r.pick = i => { r.ans[r.i] = i; r.picks[r.i] = [i]; ops.forEach((b, k) => { b.classList.toggle('pick', k === i); b.setAttribute('aria-pressed', String(k === i)); }); count(); };
      ops.forEach((b, i) => { b.onclick = () => r.pick(i); }); if (P.length) r.pick(P[0]); }
    bd.querySelector('.fwd').onclick = next;
    const pv = bd.querySelector('.pv'); if (pv) pv.onclick = () => { r.i--; show(); };
  }
  function next() { const r = run; if (!r) return; if (r.i + 1 < r.qs.length) { r.i++; show(); } else finish(false); }
  function finish(timeUp) {
    const r = run; stopTimer();
    if (r.mode === 'exam') r.qs.forEach((it, i) => record(it.q, r.ans[i] === it.a));
    const c = r.qs.filter((it, i) => r.ans[i] === it.a).length, n = r.qs.length, secs = Math.round((Date.now() - r.t0) / 1000);
    ST.h.push({d: Date.now(), n, c}); ST.h = ST.h.slice(-40); saveST();
    const by = {}; r.qs.forEach((it, i) => { const t = it.q.t; by[t] = by[t] || [0, 0]; by[t][1]++; if (r.ans[i] === it.a) by[t][0]++; });
    const missed = [], got = []; r.qs.forEach((it, i) => (r.ans[i] === it.a ? got : missed).push(i));
    const pct = Math.round(100 * c / n);
    bd.innerHTML = `${timeUp ? '<p class="muted">⏱ Time is up.</p>' : ''}<div class="big">${c} / ${n}</div><p style="text-align:center;margin:2px 0 8px">${pct}% · ${Math.floor(secs / 60)} min ${secs % 60} s · ${pct >= 80 ? 'Strong work.' : pct >= 65 ? 'Getting there: review the missed ones.' : 'Keep at it: the reasons below are the fastest way up.'}</p>
<div style="text-align:center">${missed.length ? '<button class="sec rm">↻ Retry the ' + missed.length + ' missed</button>' : ''}<button class="sec ag">New exam</button>${ST.h.length > 1 ? '<button class="sec hs">History</button>' : ''}</div>
<h4>Score by topic</h4>${Object.entries(by).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([t, [k, m]]) => `<div class="tp" style="cursor:default"><span>${esc(t)}</span><em>${k}/${m}</em><span class="bar"><i style="width:${100 * k / m}%;background:${k / m >= .7 ? '#38a169' : '#d0505a'}"></i></span></div>`).join('')}
${missed.length ? '<h4>Look again at what you missed</h4><p class="muted">Each one says why your choice was not the best. Choose again here, or retry them all.</p><div class="ms"></div>' : ''}${got.length ? `<details class="gt"${missed.length ? '' : ' open'}><summary style="cursor:pointer;margin-top:12px;font-weight:650">What you got right, and why (${got.length})</summary><div class="rs"></div></details>` : ''}`;
    const card = i => { const it = r.qs[i]; return {topic: it.q.t, q: it.q.q, html: imgHtml(it.q.img), opts: it.opts.map(o => o[0]), right: it.a, why: it.q.why, reason: k => it.opts[k][1], picks: r.picks[i] || []}; };
    if (missed.length) QREVIEW(bd.querySelector('.ms'), missed.map(card)); if (got.length) QREVIEW(bd.querySelector('.rs'), got.map(card));
    bd.scrollTop = 0;
    const rm = bd.querySelector('.rm'); if (rm) rm.onclick = () => { run = {qs: deal(missed.map(i => r.qs[i].q)), i: 0, ans: [], picks: [], mode: r.mode, t0: Date.now(), limit: r.limit ? missed.length * 72 : 0}; startTimer(); show(); };
    bd.querySelector('.ag').onclick = setup;
    const hs = bd.querySelector('.hs'); if (hs) hs.onclick = () => { bd.innerHTML = `<h4>Your last ${ST.h.length} exams</h4>${ST.h.slice().reverse().map(h => `<div class="tp" style="cursor:default"><span>${new Date(h.d).toLocaleString()}</span><em>${h.c}/${h.n}</em><span class="bar"><i style="width:${100 * h.c / h.n}%"></i></span></div>`).join('')}<button class="sec ag2">Back</button>`; bd.querySelector('.ag2').onclick = setup; };
    run = null; tmEl.textContent = '';
  }

  // ---------- open, close, keys, zoom ----------
  const open = () => { P.classList.add('on'); place(); if (!run) setup(); };
  P.querySelector('.x').onclick = () => P.classList.remove('on');
  P.querySelector('.home').onclick = () => { if (run && run.ans.some(a => a != null) && !P._sure) { P._sure = 1; P.querySelector('.home').textContent = 'Quit?'; setTimeout(() => { P._sure = 0; P.querySelector('.home').textContent = '☰'; }, 2500); return; } P._sure = 0; P.querySelector('.home').textContent = '☰'; setup(); };
  P.addEventListener('click', e => { const z = e.target.closest('img[data-z]'); if (z) { Z.querySelector('img').src = z.dataset.z; Z.classList.add('on'); } });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && Z.classList.contains('on')) { Z.classList.remove('on'); return; }
    if (!P.classList.contains('on') || !run || /input|textarea|select/i.test(e.target.tagName)) return;
    const k = e.key.toUpperCase(), i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : L.indexOf(k);
    if (i >= 0 && k.length === 1) { e.preventDefault(); run.pick(i); }
    else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('summary,.op,.pv'))) { const nx = bd.querySelector('.fwd'); if (nx) { e.preventDefault(); nx.click(); } }
  });
  btn.onclick = () => { if (btn._moved) { btn._moved = false; return; } P.classList.contains('on') ? P.classList.remove('on') : open(); };
  const BK = 'exbtn:' + SIM;
  try { const b = JSON.parse(localStorage.getItem(BK) || 'null'); if (b) { btn.style.left = b.l + 'px'; btn.style.top = b.t + 'px'; btn.style.bottom = 'auto'; } } catch (_) {}
  btn.addEventListener('pointerdown', e => {
    const r = btn.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY; let mv = false;
    const move = ev => { const dx = ev.clientX - x0, dy = ev.clientY - y0; if (!mv && Math.hypot(dx, dy) < 6) return; mv = true;
      btn.style.left = Math.max(0, Math.min(innerWidth - r.width, r.left + dx)) + 'px'; btn.style.top = Math.max(0, Math.min(innerHeight - r.height, r.top + dy)) + 'px'; btn.style.bottom = 'auto'; };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); if (mv) { btn._moved = true; const q = btn.getBoundingClientRect(); try { localStorage.setItem(BK, JSON.stringify({l: q.left, t: q.top})); } catch (_) {} } };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
  const KEY = 'expanel:' + SIM;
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
    if (innerWidth <= 600) { P.style.setProperty('height', Math.max(220, Math.min(innerHeight - 20, r.height - dy)) + 'px', 'important'); return; }
    P.style.left = Math.max(-r.width + 80, Math.min(innerWidth - 80, r.left + dx)) + 'px'; P.style.top = Math.max(0, Math.min(innerHeight - 40, r.top + dy)) + 'px';
  });
  drag(P.querySelector('.grip'), (r, dx, dy) => { P.style.width = Math.max(280, r.width + dx) + 'px'; P.style.height = Math.max(240, r.height + dy) + 'px'; });
  new ResizeObserver(() => { if (P.classList.contains('on')) { clearTimeout(P._t); P._t = setTimeout(save, 300); } }).observe(P);

  // a launcher at the top of the simulator's own quiz tab, if it has one
  function launchers() {
    if (!cfg.pane) return;
    const put = () => { for (const p of document.querySelectorAll(cfg.pane)) { if (p.querySelector(':scope > .exlaunch')) continue;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'exlaunch';
      b.innerHTML = `📝 Full exam: every question for this simulator<small>Study or timed exam mode, image questions, score by topic, retry missed, progress saved</small>`;
      b.onclick = () => open(); p.prepend(b); } };
    put(); new MutationObserver(() => { clearTimeout(put._t); put._t = setTimeout(put, 120); }).observe(document.body, {childList: true, subtree: true});
  }

  // opened from the progress page: ?exam=1 opens the exam, &extopic=<topic> picks that topic, &exdeck=missed|weak|new
  try {
    const u = new URLSearchParams(location.search);
    if (u.get('exam')) {
      const t = u.get('extopic'), d = u.get('exdeck');
      if (t) opt.topics = [t]; if (d && DECKS.some(x => x[0] === d)) opt.deck = d; else if (t) opt.deck = 'all';
      const go = () => setTimeout(open, 1200);
      if (document.readyState === 'complete') go(); else addEventListener('load', go);
    } else if (Object.keys(ST.s).some(id => !(ST.m || {})[id])) {
      // older answers without a topic: load the pool quietly once the simulator has settled
      const lazy = () => setTimeout(() => { (window.requestIdleCallback || (f => f()))(() => load()); }, 9000);
      if (document.readyState === 'complete') lazy(); else addEventListener('load', lazy);
    }
  } catch (_) {}

  window.ExamX = {open, load, pool: () => POOL};
})();
