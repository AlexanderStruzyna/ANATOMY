/* Home page Settings (in the footer): app icon choice (Brain / Heart), and in the app Manage subscription / Restore purchases. Kept simple so more settings can be added later.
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
  st.textContent = '#setbg{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '#setbox{width:min(460px,100%);max-height:100%;overflow:auto;background:#fff;color:#14181c;border-radius:8px;padding:22px}' +
    '#setbox h2{margin:0 0 18px;font-size:22px;letter-spacing:-.015em;font-weight:600;display:flex;justify-content:space-between;align-items:center}' +
    '#setbox h2 button{background:none;border:0;color:#14181c;font-size:28px;line-height:1;cursor:pointer;width:44px;height:44px;margin:-8px -10px -8px 0}' +
    '#setbox h3{margin:26px 0 10px;font-size:17px;font-weight:600}#setbox h2+h3{margin-top:0}' +
    '#setbox p{margin:10px 0 0;font-size:15px;color:#4d5861}#setbox p:empty{display:none}#setbox p a{color:#14181c}' +
    '.icrow{display:flex;flex-wrap:wrap;gap:10px}#setbox .icopt{flex:1 1 90px;background:#fff;border:1.5px solid #76828c;border-radius:6px;min-height:46px;padding:10px 6px;text-align:center;cursor:pointer;color:#14181c;font-size:16px;font-weight:600}' +
    '#setbox .icopt:hover{background:#eef1f2}.icopt img{width:76px;height:76px;border-radius:17px;display:block;margin:4px auto 8px}#setbox .icopt[aria-pressed="true"]{border-color:#14181c;background:#14181c;color:#fff}';
  document.head.appendChild(st);
  var g = document.createElement('button'); g.id = 'gearbtn'; g.type = 'button'; g.textContent = 'Settings';
  var lg = document.getElementById('legal'); (lg || document.body).appendChild(g);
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
      (sub() ? '<h3>Subscription</h3><div class="icrow"><button class="icopt subbtn" data-act="manage">Manage subscription</button><button class="icopt subbtn" data-act="restore">Restore purchases</button></div>' +
        '<p id="subnote">Change plan or cancel at least 24 hours before renewal. <a href="terms.html">Terms of use</a> · <a href="privacy.html">Privacy policy</a></p>' : '') +
      '<h3>3D graphics</h3><div class="icrow">' + GFX.map(function (i) { return '<button class="icopt" data-gfx="' + i.id + '" aria-pressed="' + (gfx() === i.id) + '">' + i.n + '</button>'; }).join('') + '</div><p id="gfxnote">' + GFX.filter(function (i) { return i.id === gfx(); })[0].d + '</p>' +
      '</div>';
    document.body.appendChild(bg);
    bg.querySelectorAll('[data-gfx]').forEach(function (b) { b.onclick = function () {
      try { localStorage.setItem('anat.gfx', b.dataset.gfx); if (b.dataset.gfx === 'auto') localStorage.removeItem('anat.gfx.slow'); } catch (e) {}
      bg.querySelectorAll('[data-gfx]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      bg.querySelector('#gfxnote').textContent = GFX.filter(function (i) { return i.id === b.dataset.gfx; })[0].d; }; });
    function close() { bg.remove(); g.focus(); }
    bg.onclick = function (e) { if (e.target === bg) close(); };
    bg.onkeydown = function (e) { if (e.key === 'Escape') close(); };
    var x = bg.querySelector('h2 button'); x.onclick = close; x.focus();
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
