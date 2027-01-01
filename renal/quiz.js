// Exam review: the question bank plus questions written from the cases (diagnosis from the story, and which
// treatment would do harm). One question at a time. A wrong pick says why it is not the best answer without giving the
// right one away, and the others stay open; the right pick says why it is right (deal.js QPICK). Next is always there, the
// first pick counts, score by topic, retry the missed ones. Correct answers are spread evenly across A–D.
import {BANK} from './qbank.js?v=1185';
import {CASES} from './cases.js?v=1185';
import {TX} from './tx.js?v=1185';

const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));

function caseQuestions() {
  const out = [];
  for (const c of CASES) {
    // diagnosis from the story: distractors from the same group first (harder), then anywhere
    const seen = new Set([c.n]), wrong = [...shuf(CASES.filter(o => o.g === c.g)), ...shuf(CASES.filter(o => o.g !== c.g))].filter(o => !seen.has(o.n) && seen.add(o.n)).slice(0, 3);
    out.push({topic:'Case diagnosis', q:`${c.story} What is the most likely problem?`, opts:[c.n, ...wrong.map(o => o.n)], why:`${c.n}: ${c.sum}${c.pearl ? ' ' + c.pearl : ''}`, ww:Object.fromEntries(wrong.map((o, i) => [i + 1, `That would look different: ${o.sum}`])), caseId:c.id});
    // which treatment does harm
    const harm = Object.entries(c.tx?.harm || {}).filter(([k]) => TX[k]);
    const good = [...new Set((c.tx?.steps || []).flat())].filter(k => TX[k] && !(k in (c.tx.harm || {})));
    if (harm.length && good.length >= 3) {
      const [hk, hwhy] = harm[Math.floor(Math.random() * harm.length)];
      const g3 = shuf(good).slice(0, 3);
      const ww = {}; g3.forEach((k, i) => { ww[i + 1] = `${TX[k].n} is part of the right treatment here${TX[k].why ? ': ' + TX[k].why : '.'}`; });
      out.push({topic:'Case treatment', q:`${c.n}. ${c.sum} Which of these would cause harm?`, opts:[TX[hk].n, ...g3.map(k => TX[k].n)], why:hwhy, ww, caseId:c.id});
    }
  }
  return out;
}

function deck(list) {
  // spread the correct answer evenly over A–D with no pattern (../deal.js)
  const next = DEAL();
  return shuf(list).map(q => {
    const slot = next(q.opts.length), idx = [1, 2, 3].slice(0, q.opts.length - 1);
    const order = shuf(idx); order.splice(Math.min(slot, order.length), 0, 0);
    return {...q, order, slot:order.indexOf(0)};
  });
}

export function initQuiz(el = document.getElementById('p-quiz')) {
  if (!el) return;
  const all = [...BANK.map(([topic, q, opts, why, ww]) => ({topic, q, opts, why, ww:Array.isArray(ww) ? {1:ww[0], 2:ww[1], 3:ww[2]} : ww || {}})), ...caseQuestions()];
  const topics = [...new Set(all.map(q => q.topic))];
  let qs = [], at = 0, res = [], pickTopic = 'All', n = 25;
  const home = () => {
    el.innerHTML = `<h2>Questions: kidneys, fluids and electrolytes</h2>
      <p class="small">${all.length} questions. Pick a topic and length. Every choice gets a reason: why it is not the best answer, or why it is right. You can choose again until you find it; the first pick counts.</p>
      <label class="small" for="qT">Topic</label>
      <select id="qT" style="width:100%;margin:4px 0 8px"><option>All</option>${topics.map(t => `<option>${esc(t)}</option>`).join('')}</select>
      <div class="seg" id="qN">${[10, 25, 50, 'All'].map(x => `<button class="btn" aria-pressed="${x === n}" data-n="${x}">${x === 'All' ? 'All' : x + ' Qs'}</button>`).join('')}</div>
      <button class="btn go" id="qGo" style="width:100%;margin-top:6px">Start questions</button>`;
    el.querySelector('#qT').value = pickTopic;
    el.querySelector('#qT').onchange = e => pickTopic = e.target.value;
    el.querySelectorAll('#qN .btn').forEach(b => b.onclick = () => { n = b.dataset.n === 'All' ? 'All' : +b.dataset.n; el.querySelectorAll('#qN .btn').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    el.querySelector('#qGo').onclick = () => {
      const pool = all.filter(q => pickTopic === 'All' || q.topic === pickTopic);
      start(shuf(pool).slice(0, n === 'All' ? pool.length : n));
    };
  };
  const start = list => { qs = deck(list); at = 0; res = []; show(); };
  const show = () => {
    const q = qs[at], L = 'ABCD', r = res[at] ||= {q, picks:[]}, first = () => res.filter(x => x && x.picks.length);
    const score = () => { el.querySelector('#qS').textContent = `Right at the first try: ${first().filter(x => x.ok).length} of ${first().length}`; };
    el.innerHTML = `<div class="qmeta"><span>Question ${at + 1} of ${qs.length} · ${esc(q.topic)}</span><span id="qS"></span></div>
      <p style="margin:8px 0;line-height:1.45"><b>${esc(q.q)}</b></p>
      <div id="qO">${q.order.map((oi, i) => `<button class="btn qopt" data-i="${i}"><b>${L[i]}.</b> ${esc(q.opts[oi])}</button>`).join('')}</div>
      <div id="qW"></div>
      <div class="seg" style="margin-top:8px">${at ? '<button class="btn" id="qBack">Back</button>' : ''}<button class="btn" id="qNext">${at + 1 < qs.length ? 'Next question' : 'See results'}</button><button class="btn sm" id="qQuit" style="margin-left:auto">End</button></div>`;
    QPICK({opts:el.querySelectorAll('.qopt'), texts:q.order.map(oi => q.opts[oi]), right:q.slot, why:q.why, reason:i => q.ww[q.order[i]], box:el.querySelector('#qW'), next:el.querySelector('#qNext'), lit:'go', cls:['right', 'wrong'], done:r.picks,
      first:ok => { r.ok = ok; score(); }});
    el.querySelector('#qNext').onclick = () => { at++; at < qs.length ? show() : done(); };
    if (at) el.querySelector('#qBack').onclick = () => { at--; show(); };
    el.querySelector('#qQuit').onclick = done;
    score(); el.scrollTop = 0;
  };
  const done = () => {
    const by = {};
    res = res.filter(r => r && r.picks.length);
    for (const r of res) { (by[r.q.topic] ||= {ok:0, n:0}); by[r.q.topic].n++; if (r.ok) by[r.q.topic].ok++; }
    const right = res.filter(r => r.ok).length, missed = res.filter(r => !r.ok).map(r => r.q);
    const pct = res.length ? Math.round(right / res.length * 100) : 0;
    el.innerHTML = `<h3>Results: ${right}/${res.length} (${pct}%)</h3>
      <p class="small">${pct >= 80 ? 'Strong. Most board-style exams pass at around 70%.' : pct >= 65 ? 'Close to a typical pass mark. Retry the missed ones.' : 'Keep going: retry the missed questions and read the reasons.'}</p>
      <table style="width:100%;border-collapse:collapse;font-size:13.5px">${Object.entries(by).map(([t, s]) => `<tr><td style="padding:4px 0">${esc(t)}</td><td style="text-align:right;color:${s.ok / s.n >= 0.7 ? 'var(--ok)' : 'var(--bad)'}">${s.ok}/${s.n}</td></tr>`).join('')}</table>
      <div class="seg" style="margin-top:10px">${missed.length ? `<button class="btn go" id="qRe">Retry ${missed.length} missed</button>` : ''}<button class="btn" id="qNew">New set</button></div>
      ${missed.length ? '<h3>Look again at what you missed</h3><div id="qM"></div>' : ''}`;
    if (missed.length) QREVIEW(el.querySelector('#qM'), res.filter(r => !r.ok).map(({q, picks}) => ({topic:q.topic, q:q.q, opts:q.order.map(oi => q.opts[oi]), right:q.slot, why:q.why, reason:i => q.ww[q.order[i]], picks})));
    if (missed.length) el.querySelector('#qRe').onclick = () => start(missed.map(({order, slot, ...q}) => q));
    el.querySelector('#qNew').onclick = home;
  };
  home();
}
