// Real imaging for the brain simulator: CT, MRI and angiogram figures from open-access case reports and articles
// (PubMed Central via NLM Open-i), each with its authors, journal and Creative Commons licence. Shown at the top of the
// Clinical tab for the scenario on screen; tap an image to see it full screen. RIMG and RMAP are filled in by rimgdata.js.
(() => {
  const D = window.RIMGDATA; if (!D) return;
  const css = document.createElement('style');
  css.textContent = `#rimg{margin:0 0 10px;border:1px solid #2a3a46;border-radius:10px;background:#0f1820;padding:6px 8px}
#rimg summary{cursor:pointer;font-weight:700;color:#e6eef3;padding:2px 0}#rimg figure{margin:6px 0 4px}
#rimg figure img{width:100%;max-height:300px;object-fit:contain;background:#000;border-radius:8px;display:block;cursor:zoom-in}
#rimg figcaption{font-size:12.5px;color:#b8c6d2;margin-top:4px;line-height:1.35}#rimg figcaption a{color:#7cc8e8}
#rimg .th{display:flex;gap:6px;overflow-x:auto;padding:4px 0}#rimg .th img{height:54px;width:72px;object-fit:cover;border-radius:6px;opacity:.6;cursor:pointer;border:2px solid transparent;flex:none}
#rimg .th img.on{opacity:1;border-color:#2bc4e0}#rimg .lab{display:inline-block;font-size:11px;font-weight:700;background:#14394a;color:#9fe3f5;border-radius:6px;padding:1px 6px;margin-right:6px}
#rimgx{position:fixed;inset:0;z-index:20000;background:rgba(0,0,0,.94);display:none;align-items:center;justify-content:center;flex-direction:column;padding:10px}
#rimgx.on{display:flex}#rimgx img{max-width:100%;max-height:82vh;object-fit:contain}#rimgx p{color:#dde;font:13px system-ui;max-width:900px;text-align:center}
#rimgx button{position:absolute;top:10px;right:12px;font-size:22px;background:#222;color:#fff;border:1px solid #555;border-radius:50%;width:42px;height:42px;cursor:pointer}`;
  document.head.appendChild(css);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
  const lb = document.createElement('div'); lb.id = 'rimgx'; lb.innerHTML = '<button aria-label="Close">×</button><img alt=""><p></p>';
  document.body.appendChild(lb); lb.onclick = () => lb.classList.remove('on');
  const listFor = id => (D.MAP[id] || []).map(k => D.IMG[k]).filter(Boolean);
  let curId = null;
  function render(id) {
    const host = document.getElementById('p-clin'); if (!host) return;
    let box = document.getElementById('rimg'); const list = listFor(id);
    if (!list.length) { if (box) box.remove(); curId = id; return; }
    if (!box) { box = document.createElement('details'); box.id = 'rimg'; box.open = true; host.insertBefore(box, host.firstChild); }
    if (curId === id && box.childElementCount) return; curId = id;
    box.innerHTML = `<summary>🩻 Real imaging (${list.length})</summary><figure><img alt=""><figcaption></figcaption></figure>` + (list.length > 1 ? '<div class="th">' + list.map((g, i) => `<img src="${g.src}" alt="${esc(g.cap)}" data-i="${i}">`).join('') + '</div>' : '') +
      '<div style="font-size:11.5px;color:#8fa1b0">Real patients from open-access articles. Findings vary from the model; read the caption for what is shown.</div>';
    const im = box.querySelector('figure img'), cap = box.querySelector('figcaption');
    const set = i => { const g = list[i]; im.src = g.src; im.alt = g.cap; cap.innerHTML = `<span class="lab">${esc(g.mod || 'Image')}</span>${esc(g.cap)} <a href="${g.page}" target="_blank" rel="noopener">${esc(g.credit)}</a>`;
      box.querySelectorAll('.th img').forEach(t => t.classList.toggle('on', +t.dataset.i === i)); im.dataset.i = i; };
    box.querySelectorAll('.th img').forEach(t => t.onclick = () => set(+t.dataset.i));
    im.onclick = () => { const g = list[+im.dataset.i]; lb.querySelector('img').src = g.src; lb.querySelector('p').innerHTML = esc(g.cap) + ' · ' + esc(g.credit); lb.classList.add('on'); };
    set(0);
  }
  const check = () => { const c = document.querySelector('.chip[data-p].on'); const id = (window.SC !== null && c) ? c.dataset.p : null; if (id !== curId || (id && !document.getElementById('rimg') && listFor(id).length)) render(id); };
  setInterval(check, 700); addEventListener('load', check);
  window.RIMG = {render, listFor};
})();
