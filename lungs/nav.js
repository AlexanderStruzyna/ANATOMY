// Shared switcher for the ANATOMY simulators: a small "Simulators" button that opens a menu to jump between them.
// Include with <script src="../nav.js" defer></script> (or a copy beside the page). Works on GitHub Pages with relative
// links; anywhere else it links to the hosted site.
(() => {
  if (document.getElementById('simnav')) return;
  const SIMS = [['brain-sim', '🧠', 'Brain', 'Stroke, bleeds, herniation'], ['heart', '🫀', 'Heart', 'ICU cardiac cases and monitor'], ['lungs', '🫁', 'Lungs', 'Ventilator and ICU lung cases'], ['musculoskeletal', '🦴', 'Skeletal', 'Muscles, bones and injuries']];
  const SITE = 'https://alexanderstruzyna.github.io/ANATOMY/';
  const onPages = /github\.io$/.test(location.hostname) || location.protocol === 'file:' || /^(localhost|127\.)/.test(location.hostname);
  const here = SIMS.find(s => location.pathname.includes('/' + s[0] + '/'))?.[0];
  const base = onPages && here ? '../' : SITE;
  const css = `#simnav{position:absolute;top:8px;right:10px;z-index:9999;font:14px system-ui,-apple-system,sans-serif}
#simnav>button{background:rgba(12,18,24,.92);color:#e6eef4;border:1px solid #3a5566;border-radius:20px;padding:6px 12px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4)}
#simnav .m{display:none;position:absolute;right:0;top:40px;width:250px;background:rgba(12,18,24,.97);border:1px solid #3a5566;border-radius:12px;padding:6px;box-shadow:0 10px 30px rgba(0,0,0,.5)}
#simnav.on .m{display:block}#simnav a{display:flex;gap:10px;align-items:center;padding:9px 10px;border-radius:9px;color:#e6eef4;text-decoration:none}
#simnav a:hover,#simnav a:focus{background:#1c2c38}#simnav a.cur{background:#14394a;outline:1px solid #2bc4e0}#simnav a i{font-style:normal;font-size:22px}
#simnav a small{display:block;color:#9fb3c2;font-size:12px}#simnav .home{border-top:1px solid #253542;margin-top:4px}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const nav = document.createElement('nav'); nav.id = 'simnav'; nav.setAttribute('aria-label', 'Simulators');
  const cur = SIMS.find(s => s[0] === here);
  nav.innerHTML = `<button aria-expanded="false" aria-haspopup="true">${cur ? cur[1] + ' ' : ''}Simulators ▾</button><div class="m">` +
    SIMS.map(([d, ic, t, sub]) => `<a href="${base}${d}/" class="${d === here ? 'cur' : ''}"${d === here ? ' aria-current="page"' : ''}><i>${ic}</i><span><b>${t}</b><small>${sub}</small></span></a>`).join('') +
    `<a class="home" href="${onPages && here ? '../' : SITE}"><i>🏠</i><span><b>All simulators</b></span></a></div>`;
  const btn = nav.querySelector('button');
  btn.onclick = e => { e.stopPropagation(); const o = nav.classList.toggle('on'); btn.setAttribute('aria-expanded', o); };
  document.addEventListener('click', e => { if (!nav.contains(e.target)) { nav.classList.remove('on'); btn.setAttribute('aria-expanded', false); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') nav.classList.remove('on'); });
  (document.body || document.documentElement).appendChild(nav);
})();
