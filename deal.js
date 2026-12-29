// deal.js: where the right answer goes in every quiz (2026-12-22), and what happens after a pick (QPICK, QREVIEW, below).
// Loaded by all simulators and progress.html.
// const next = DEAL(); next(4) gives the slot (0 = A) for the next question that has 4 options.
// Letters come from shuffled sets of 12 (three each of A, B, C and D), so any quiz is close to even,
// the same letter never comes up more than twice in a row, and there is no pattern to guess.
window.DEAL = () => {
  let bag = [], last = [];
  const fill = () => { bag = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3]; for (let i = 11; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } };
  const runOf3 = () => { const a = [...last, ...bag]; return a.some((x, i) => i > 1 && x === a[i - 1] && x === a[i - 2]); };
  return (m = 4) => {
    if (!bag.length) do fill(); while (runOf3());
    const twice = x => last.length === 2 && last[0] === x && last[1] === x;
    let s = bag.shift();
    if (s >= m || twice(s)) { const ok = [...Array(m).keys()].filter(x => !twice(x)); s = ok[Math.floor(Math.random() * ok.length)] ?? 0; }
    last = [...last, s].slice(-2);
    return s;
  };
};

// What happens after a pick, the same in every quiz (Alex's rule, 2026-12-28): a wrong choice says why it is not the best
// answer and never names the right one, and the other choices stay open; the right choice says why it is right, and only
// then the reasons against the others can be opened. Next is there from the start. Only the first pick counts.
//   const pick = QPICK({opts: the choice buttons, right: place of the right one, why: 'why it is right',
//     reason: i => 'why choice i is not the best' or {t: text, img: picture of what that choice looks like},
//     box: where the words go, next: the Next button, lit: its class once the question is solved, cls: [right, wrong] classes,
//     done: picks made before, first: (ok, i) => count it, each: (ok, i) => ..., more: ok => an element under the words});
//   pick(i) does the same from the keyboard.
{
  const E = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])), AZ = 'ABCDEFGH';
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
  const PLAIN = 'It does not fit everything the question tells you. Read the question once more and look for the detail that speaks against this choice.';
  const words = r => { const x = r && r.t ? r : {t: r || PLAIN}; return `<p>${E(x.t)}</p>${x.img ? `<figure><img src="${E(x.img)}" alt="The picture that belongs to this choice" loading="lazy"><figcaption>This is what that choice looks like. Compare it with the picture in the question.</figcaption></figure>` : ''}`; };
  const css = () => { if (document.getElementById('qpcss') || window.QPCSS === false) return;   // the class pages have these styles in welcome/class.css
    const s = document.createElement('style'); s.id = 'qpcss';
    s.textContent = `.qp{margin:10px 0 0;padding:9px 12px 10px;border-radius:10px;border-left:4px solid #e8925c;background:rgba(232,146,92,.13);font-size:14.5px;line-height:1.45;text-align:left;color:inherit}
.qp.ok{border-left-color:#3fbf7f;background:rgba(63,191,127,.13)}.qp p{margin:5px 0;color:inherit;font-size:inherit}.qp .qph{font-weight:700;font-size:15.5px;color:#ffb48a}.qp.ok .qph{color:#7fe3ae}
.qp .qps{opacity:.82;font-size:13.5px}.qp details{margin-top:7px}.qp summary{cursor:pointer;font-weight:600}.qp figure{margin:8px 0 2px}.qp img{display:block;max-width:100%;max-height:220px;border-radius:8px;background:#000}.qp figcaption{font-size:13px;opacity:.82;margin-top:4px}
.qpr{border:1px solid rgba(160,175,190,.35);border-radius:10px;padding:9px 11px;margin:8px 0;font-size:14.5px;line-height:1.45;text-align:left}.qpr p{margin:5px 0}.qpr .qpt{font-size:12.5px;opacity:.75;margin:0}.qpr .qpq{font-weight:650}.qpr img{max-width:100%;max-height:260px;border-radius:8px}
.qpr button.qpa,.qpr button.qpo{font:inherit;color:inherit;background:rgba(140,160,180,.14);border:1px solid rgba(160,175,190,.45);border-radius:9px;padding:8px 11px;cursor:pointer;text-align:left}
.qpr button.qpo{display:flex;gap:9px;width:100%;margin:6px 0}.qpr button.qpo b{flex:none}.qpr button:hover:not(:disabled){border-color:#7fd6e8}.qpr button:disabled{cursor:default}
.qpr button.qpo.ok{border-color:#3fbf7f;background:rgba(63,191,127,.2)}.qpr button.qpo.bad{border-color:#e8925c;background:rgba(232,146,92,.18)}`;
    document.head.append(s); };
  window.QPICK = o => {
    css(); const B = [...o.opts], picks = o.done || [], [OK, BAD] = o.cls || ['ok', 'bad'], solved = () => picks.includes(o.right), text = i => (o.texts ? o.texts[i] : B[i].textContent.replace(/^\s*[A-H][.\s]*/, '')).trim();
    const draw = (i, move) => {
      B.forEach((b, k) => { if (picks.includes(k)) b.classList.add(k === o.right ? OK : BAD); b.disabled = solved() || picks.includes(k); });
      if (i != null) {
        const ok = i === o.right, d = document.createElement('div'); d.className = 'qp ' + (ok ? 'ok' : 'bad');
        d.innerHTML = ok ? `<p class="qph">${AZ[i]} is right</p>${words(o.why || 'It fits everything the question tells you.')}<details><summary>Why the others are not the best</summary>${B.map((b, k) => k === o.right ? '' : `<p><b>${AZ[k]}. ${E(text(k))}</b></p>${words(o.reason(k))}`).join('')}</details>`
          : `<p class="qph">${AZ[i]} is not the best answer</p>${words(o.reason(i))}<p class="qps">Choose another answer.</p>`;
        const m = o.more && o.more(ok); if (m) d.append(m); o.box.replaceChildren(d);
      }
      if (o.next && o.lit) o.next.classList.toggle(o.lit, solved());
      if (move) { if (solved() && o.next) o.next.focus({preventScroll: true}); (o.next || o.box).scrollIntoView({block: 'nearest', behavior: calm()}); }
    };
    o.box.setAttribute('role', 'status');
    const pick = i => { if (!B[i] || solved() || picks.includes(i)) return; const ok = i === o.right; picks.push(i); if (picks.length === 1 && o.first) o.first(ok, i); if (o.each) o.each(ok, i); draw(i, true); };
    B.forEach((b, i) => { b.onclick = () => pick(i); }); draw(picks.at(-1), false); return pick;
  };
  // The list after a quiz. A missed question shows the reason against the choice that was made and can be tried again here;
  // it still does not give the right answer away. One that was found shows why it is right.
  //   QREVIEW(host, [{topic, q, opts: [texts], right, why, reason, picks: [places chosen, first one first], html: picture}])
  window.QREVIEW = (host, L) => { css(); for (const x of L) {
    const d = document.createElement('div'), P = x.picks || []; d.className = 'qpr';
    d.innerHTML = `${x.topic ? `<p class="qpt">${E(x.topic)}</p>` : ''}<p class="qpq">${E(x.q)}</p>${x.html || ''}<div></div>`; const b = d.lastElementChild;
    if (P.includes(x.right)) b.innerHTML = `${P[0] === x.right ? '' : `<p>First you chose <b>${E(x.opts[P[0]])}</b>.</p>${words(x.reason(P[0]))}<p>Then you found it.</p>`}<p><b>${E(x.opts[x.right])}</b></p>${words(x.why)}`;
    else {
      b.innerHTML = (P.length ? `<p>You chose <b>${E(x.opts[P[0]])}</b>. It is not the best answer.</p>${words(x.reason(P[0]))}` : '<p>You did not answer this one.</p>') + `<button type="button" class="qpa">${P.length ? 'Choose again' : 'Answer it now'}</button>`;
      b.lastElementChild.onclick = () => { b.innerHTML = x.opts.map((t, i) => `<button type="button" class="qpo"><b>${AZ[i]}</b><span>${E(t)}</span></button>`).join('') + '<div></div>';
        QPICK({opts: b.querySelectorAll('.qpo'), texts: x.opts, right: x.right, why: x.why, reason: x.reason, box: b.lastElementChild, done: P.slice()}); b.querySelector('.qpo:not(:disabled)')?.focus({preventScroll: true}); };
    }
    host.append(d); } };
}
