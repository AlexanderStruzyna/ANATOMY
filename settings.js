/* Home page ⚙️ Settings: app icon choice (Brain / Heart), and in the app Manage subscription / Restore purchases. Kept simple so more settings can be added later.
   In the iOS app, the native side should handle the message and call
   UIApplication.shared.setAlternateIconName(name == "brain" ? nil : "Heart").
   Supported bridges: window.webkit.messageHandlers.setAppIcon (WKWebView) or Capacitor Plugins.AppIcon. */
(function () {
  var KEY = 'appIcon', ICONS = [{id: 'brain', n: 'Brain'}, {id: 'heart', n: 'Heart'}];
  // read by lite.js in every simulator
  var GFX = [{id: 'auto', n: 'Automatic', d: 'Switches to light mode by itself on computers that draw 3D slowly.'},
    {id: 'full', n: 'Full', d: 'Always full detail and speed. Can feel slow on a work computer.'},
    {id: 'light', n: 'Light', d: 'Same anatomy, drawn less often and a little softer while it moves. Sharp when still.'}];
  function gfx() { var v = null; try { v = localStorage.getItem('anat.gfx'); } catch (e) {} return v === 'full' || v === 'light' ? v : 'auto'; }
  var st = document.createElement('style');
  st.textContent = '#gearbtn{width:32px;height:32px;padding:0;border-radius:50%;background:#12202b;border:1px solid #3a5a70;color:#e6eef3;font-size:15px;line-height:1;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.4)}#gearbtn:hover{background:#18303f}' +
    '#setbg{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '#setbox{width:min(420px,100%);background:#0f171f;border:1px solid #2a4252;border-radius:16px;padding:18px 18px 16px;color:#e6eef3;box-shadow:0 14px 40px rgba(0,0,0,.6)}' +
    '#setbox h2{margin:0 0 14px;font-size:20px;display:flex;justify-content:space-between;align-items:center}' +
    '#setbox h2 button{background:none;border:0;color:#9fb3c2;font-size:24px;cursor:pointer;padding:0 4px}' +
    '#setbox h3{margin:0 0 10px;font-size:14px;color:#9fb3c2;font-weight:600;text-transform:uppercase;letter-spacing:.04em}' +
    '.icrow{display:flex;gap:14px}.icopt{flex:1;background:#12202b;border:2px solid #22384a;border-radius:14px;padding:12px;text-align:center;cursor:pointer;color:#e6eef3;font:600 15px system-ui,-apple-system,sans-serif}' +
    '.icopt img{width:84px;height:84px;border-radius:19px;display:block;margin:0 auto 8px}.icopt[aria-pressed="true"]{border-color:#2bc4e0;background:#10262f}' +
    '#icnote{margin:12px 0 0;font-size:13px;color:#7f97a8;min-height:1em}';
  document.head.appendChild(st);
  var g = document.createElement('button'); g.id = 'gearbtn'; g.textContent = '⚙️'; g.setAttribute('aria-label', 'Settings'); g.title = 'Settings';
  var lg = document.getElementById('legal'); if (lg) lg.insertBefore(g, lg.firstChild); else { g.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:55'; document.body.appendChild(g); }
  function cur() { try { return localStorage.getItem(KEY) || 'brain'; } catch (e) { return 'brain'; } }
  function setIcon(id) {
    try { localStorage.setItem(KEY, id); } catch (e) {}
    var w = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.setAppIcon;
    var cap = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AppIcon;
    if (w) { w.postMessage(id); return 'App icon changed.'; }
    if (cap && cap.change) { cap.change({name: id === 'brain' ? null : id, suppressNotification: false}); return 'App icon changed.'; }
    return 'Saved. The home screen icon changes in the iPhone and iPad app.';
  }
  function open() {
    var bg = document.createElement('div'); bg.id = 'setbg';
    bg.innerHTML = '<div id="setbox" role="dialog" aria-label="Settings"><h2>Settings <button aria-label="Close">×</button></h2>' +
      '<h3>App icon</h3><div class="icrow">' + ICONS.map(function (i) {
        return '<button class="icopt" data-id="' + i.id + '" aria-pressed="' + (cur() === i.id) + '"><img src="app-icons/' + i.id + '-180.png" alt="">' + i.n + '</button>';
      }).join('') + '</div><p id="icnote"></p>' +
      (sub() ? '<h3 style="margin-top:18px">Subscription</h3><div class="icrow"><button class="icopt subbtn" data-act="manage">Manage subscription</button><button class="icopt subbtn" data-act="restore">Restore purchases</button></div>' +
        '<p id="subnote" style="margin:10px 0 0;font-size:13px;color:#7f97a8">Change plan or cancel at least 24 hours before renewal. <a href="terms.html" style="color:#7cc4ff">Terms of use</a> · <a href="privacy.html" style="color:#7cc4ff">Privacy policy</a></p>' : '') +
      '<h3 style="margin-top:18px">3D graphics</h3><div class="icrow">' + GFX.map(function (i) { return '<button class="icopt" data-gfx="' + i.id + '" aria-pressed="' + (gfx() === i.id) + '">' + i.n + '</button>'; }).join('') + '</div><p id="gfxnote" style="margin:10px 0 0;font-size:13px;color:#7f97a8">' + GFX.filter(function (i) { return i.id === gfx(); })[0].d + '</p>' +
      '</div>';
    document.body.appendChild(bg);
    bg.querySelectorAll('[data-gfx]').forEach(function (b) { b.onclick = function () {
      try { localStorage.setItem('anat.gfx', b.dataset.gfx); if (b.dataset.gfx === 'auto') localStorage.removeItem('anat.gfx.slow'); } catch (e) {}
      bg.querySelectorAll('[data-gfx]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      bg.querySelector('#gfxnote').textContent = GFX.filter(function (i) { return i.id === b.dataset.gfx; })[0].d; }; });
    function close() { bg.remove(); }
    bg.onclick = function (e) { if (e.target === bg) close(); };
    bg.querySelector('h2 button').onclick = close;
    bg.querySelectorAll('.icopt[data-id]').forEach(function (b) {
      b.onclick = function () {
        bg.querySelectorAll('.icopt[data-id]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        bg.querySelector('#icnote').textContent = setIcon(b.dataset.id);
      };
    });
  }
  // only inside the Anatomy+ app (iPhone, iPad, Mac), where the native side handles the subscription
  function sub() { return window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.subscription; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.subbtn'); if (!b || !sub()) return;
    sub().postMessage(b.dataset.act);
  });
  g.onclick = open;
})();
