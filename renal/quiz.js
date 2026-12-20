// Exam review: the question bank plus questions written from the cases (diagnosis from the story, and which
// treatment would do harm). One question at a time, rationale after every answer (including why the option you
// picked is wrong), score by topic, retry the missed ones. Correct answers are spread evenly across A–D.
import {BANK} from './qbank.js?v=194';
import {CASES} from './cases.js?v=194';
import {TX} from './tx.js?v=194';

const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));

function caseQuestions() {
  const out = [];
  for (const c of CASES) {
    // diagnosis from the story: distractors from the same group first (harder), then anywhere
    const same = shuf(CASES.filter(o => o !== c && o.g === c.g)).map(o => o.n), other = shuf(CASES.filter(o => o !== c && o.g !== c.g)).map(o => o.n);
    const wrong = [...new Set([...same, ...other])].filter(n => n !== c.n).slice(0, 3);
    out.push({topic:'Case diagnosis', q:`${c.story} What is the most likely problem?`, opts:[c.n, ...wrong], why:`${c.n}: ${c.sum}${c.pearl ? ' ' + c.pearl : ''}`, ww:{}, caseId:c.id});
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
  // spread the correct answer round-robin over A–D, starting from a random letter
  const start = Math.floor(Math.random() * 4);
  return shuf(list).map((q, i) => {
    const slot = (start + i) % 4, idx = [1, 2, 3].slice(0, q.opts.length - 1);
    const order = shuf(idx); order.splice(Math.min(slot, order.length), 0, 0);
    return {...q, order, slot:order.indexOf(0)};
  });
}

export function initQuiz(el = document.getElementById('p-quiz')) {
  if (!el) return;
  const all = [...BANK.map(([topic, q, opts, why, ww]) => ({topic, q, opts, why, ww:ww || {}})), ...caseQuestions()];
  const topics = [...new Set(all.map(q => q.topic))];
  let qs = [], at = 0, res = [], pickTopic = 'All', n = 25;
  const home = () => {
    el.innerHTML = `<h2>Exam review: kidneys, fluids and electrolytes</h2>
      <p class="small">${all.length} questions with rationales. Pick a topic and length. The right answer is shown after each question, with why your choice was wrong.</p>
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
    const q = qs[at], L = 'ABCD', right = res.filter(r => r.ok).length;
    el.innerHTML = `<div class="qmeta"><span>Question ${at + 1} of ${qs.length} · ${esc(q.topic)}</span><span>Score ${right}/${res.length}</span></div>
      <p style="margin:8px 0;line-height:1.45"><b>${esc(q.q)}</b></p>
      <div id="qO">${q.order.map((oi, i) => `<button class="btn qopt" data-i="${i}"><b>${L[i]}.</b> ${esc(q.opts[oi])}</button>`).join('')}</div>
      <div id="qW"></div>
      <div class="seg"><button class="btn sm" id="qQuit">End</button></div>`;
    el.querySelectorAll('.qopt').forEach(b => b.onclick = () => answer(+b.dataset.i));
    el.querySelector('#qQuit').onclick = done;
    el.scrollTop = 0;
  };
  const answer = i => {
    const q = qs[at], ok = i === q.slot, L = 'ABCD', btns = el.querySelectorAll('.qopt');
    btns.forEach((b, j) => { b.disabled = true; if (j === q.slot) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
    res.push({q, ok});
    const wi = q.order[i], wrongWhy = !ok && q.ww[wi] ? `<p><b>Why ${L[i]} is wrong:</b> ${esc(q.ww[wi])}</p>` : '';
    el.querySelector('#qW').innerHTML = `<div class="note" style="margin-top:8px"><p><b style="color:${ok ? 'var(--ok)' : 'var(--bad)'}">${ok ? 'Correct.' : `Not quite. The answer is ${L[q.slot]}.`}</b></p>${wrongWhy}<p><b>Rationale:</b> ${esc(q.why)}</p></div>
      <button class="btn go" id="qNext" style="width:100%;margin-top:6px">${at + 1 < qs.length ? 'Next question' : 'See results'}</button>`;
    el.querySelector('#qNext').onclick = () => { at++; at < qs.length ? show() : done(); };
    el.querySelector('#qNext').scrollIntoView({block:'nearest'});
  };
  const done = () => {
    const by = {};
    for (const r of res) { (by[r.q.topic] ||= {ok:0, n:0}); by[r.q.topic].n++; if (r.ok) by[r.q.topic].ok++; }
    const right = res.filter(r => r.ok).length, missed = res.filter(r => !r.ok).map(r => r.q);
    const pct = res.length ? Math.round(right / res.length * 100) : 0;
    el.innerHTML = `<h3>Results: ${right}/${res.length} (${pct}%)</h3>
      <p class="small">${pct >= 80 ? 'Strong. Most board-style exams pass at around 70%.' : pct >= 65 ? 'Close to a typical pass mark. Retry the missed ones.' : 'Keep going: retry the missed questions and read the rationales.'}</p>
      <table style="width:100%;border-collapse:collapse;font-size:13.5px">${Object.entries(by).map(([t, s]) => `<tr><td style="padding:4px 0">${esc(t)}</td><td style="text-align:right;color:${s.ok / s.n >= 0.7 ? 'var(--ok)' : 'var(--bad)'}">${s.ok}/${s.n}</td></tr>`).join('')}</table>
      <div class="seg" style="margin-top:10px">${missed.length ? `<button class="btn go" id="qRe">Retry ${missed.length} missed</button>` : ''}<button class="btn" id="qNew">New set</button></div>`;
    if (missed.length) el.querySelector('#qRe').onclick = () => start(missed.map(({order, slot, ...q}) => q));
    el.querySelector('#qNew').onclick = home;
  };
  home();
}
