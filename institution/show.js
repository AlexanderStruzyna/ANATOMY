// What a school case can put on screen. HEART simulator: It uses what the simulators already have, inside the frame, so no simulator file changes:
//   {view:'4ch', cond:'hypovol', flow:1, see:1, focus:['peri', 'Fluid'], calls:[['cRV', 'text']]}   the live 3D model
//   {set:{hr, vit, vis, mods, dev}}   changes the patient on top of the case (same shape as `set` in the simulator's treatments)
//   {tx:0} the simulator's own treatment, {stage:1} a stage of the case
//   {scene:'tamp', step:2, treat:1}   a What's happening close-up      {walk:6}   a Step by step picture
// Any picture can also name another simulator: {sim:'lungs', home:'normal', air:1} opens the lungs beside this case (see case.js).
//   {cut:'pericard', step:3}   an insertion cutaway      {echo:'Sub'}   the live ultrasound (plain:1 without labels)      {listen:'erb'}   heart sounds      {ecg:1}   the 12-lead      {mon:1}   a big monitor      {lungs:1}   the lungs around the heart
// LUNGS and KIDNEY simulators (and any other with Step by step): {cond:'normal'} another case, {walk:3} a Step by step step acted out on the
// 3D model, {walk:3, pic:1} its animated picture, {scene, step, treat}, {cut, step} where the simulator has cutaways, and in the lungs
// {view:'left'}, {act:'needleL'} a treatment, {vq:1} ventilation and blood flow colors, {air:1} moving air; in the kidneys {level:'nephron', view:'Collecting duct'} a level and one of its views, {act:'calcium'} a treatment, {wait:40} time passing before it and {mins:30} after it, {labs:1} the
// blood results under the monitor; in the lungs {hide:1} the chest drawn as if nothing were wrong yet and {focus:1} the simulator's own see-through view of the problem;
// in the kidneys {hide:1} too, and {cut:'foley', step:2} its own insertion cutaways.
(() => {
function heart(frame, home) {
  const w = frame.contentWindow, d = frame.contentDocument, S = w.__sim, q = s => d.querySelector(s);
  const MON = 'clamp(96px,30%,210px)', MONV = 'clamp(96px,30vh,210px)';
  // only the picture and the monitor stay on screen: menus and titles would give the answer away, and the words are on this page
  const css = `html,body{height:100%;margin:0;overflow:hidden!important}
header,aside,#pgrip,#chip,#bctrav,#stagebtns,#bbig,#pnlTab,#qtx,#views,#cuts,#cutrow,#tools,#explain,#w3cap,.mon .ctl,#simnav,#homebtn,.sdock,#phase,#gdcard,#gdring,#echobox .hrow,#echobox .hnote,#echobox h4,#echobox ul,#echobox .hgrid,#echobox .hsm,#m12 .x,#m12cap,#m12read,#popCut .cutseg,#popCut .cutzoom,.wdk .rsz{display:none!important}
.wrap{display:block!important;height:100%!important;padding:0!important;margin:0!important;max-width:none!important}
.stagecol{display:flex!important;flex-direction:column;height:100%!important;gap:0!important}
#stage{flex:1 1 0!important;height:auto!important;min-height:0!important;border:0!important;border-radius:0!important}
.stagecol .mon{flex:none;height:${MON}!important;border-width:1px 0 0!important;border-radius:0!important}
#cvpan,#cwpan,#popCut.cutpop,.hbx,#listen{position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:auto!important;width:100%!important;max-width:none!important;height:calc(100% - ${MONV})!important;max-height:none!important;min-height:0!important;border:0!important;border-radius:0!important;resize:none!important;transform:none!important;margin:0!important;box-shadow:none!important}
#cvpan .hd,#cvpan .ctl,#cvpan .nar,#cvpan .zm,#cwpan .hd,#cwpan .vm,#cwpan .ctl,#cwpan .nar,#cwpan .lv,#popCut .cph,#popCut .cutnav,#popCut #cutdots,#popCut #cutwhy,#popCut #cuthow,#popCut #cutinfo,#popCut details,#popCut .cuthint,.hbx .eh,#listen .eh{display:none!important}
#cvpan .cvw,#cwpan .cww{flex:1 1 0!important;height:100%!important;max-height:none!important;aspect-ratio:auto!important;min-height:0!important}
#popCut .cpb{padding:0!important;overflow:hidden!important}#popCut .cutwrap{height:100%!important;max-height:none!important;border:0!important;border-radius:0!important}
#m12 .box{left:0!important;top:0!important;width:100%!important;max-width:none!important;height:calc(100% - ${MONV})!important;max-height:none!important;border:0!important;border-radius:0!important;box-shadow:none!important}#m12 canvas{height:100%!important}
#echobox .eb,#echobox .hbody{height:100%!important;padding:0!important;overflow:hidden!important}#echobox canvas{height:100%!important}
#listen .lssites,#listen .lsman,#listen .lsvol,#listen .lsdet{display:none!important}#listen{top:auto!important;bottom:${MONV}!important;height:96px!important}#listen .eb{padding:0!important}#listen canvas{height:96px!important;width:100%!important}
body.bigmon .stagecol .mon{height:62%!important}
#labels .lbl:not(.call):not(.lstag){display:none!important}
body.guest .stagecol .mon,body.guest #monrow,body.guest #monbox,body.guest #labs{display:none!important}body.guest #cvpan,body.guest #cwpan,body.guest #popCut.cutpop,body.guest .hbx,body.guest #m12 .box{height:100%!important}body.guest #listen{bottom:0!important}`;
  if (!q('#schoolcss')) d.head.append(Object.assign(d.createElement('style'), {id: 'schoolcss', textContent: css}));

  let timers = [], turn = 0;
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  function clear() {
    turn++; timers.forEach(clearTimeout); timers = [];
    w.CellView?.close(); w.CaseWalk?.close(); w.__hs?.listenClose(); w.__hbox?.close('echobox');
    q('#popCut')?.classList.remove('on'); q('#m12')?.classList.remove('on'); q('#explain')?.classList.remove('on'); S.callouts([]);
    d.body.classList.remove('bigmon');
  }
  const press = (n, sel) => { const b = q(sel); for (let i = 0; b && i < n; i++) b.click(); };

  // the patient: which case, then what was done on top of it
  let patient = '', lungs = false;
  function setPatient(o) {
    const id = o.cond || home, key = JSON.stringify([id, o.tx, o.stage, o.set]);
    if (key === patient) return; patient = key;
    if (S.cur.id !== id) S.loadCase(id);
    if (o.stage !== undefined) S.showStage(o.stage); else {
      let i = o.tx ?? -1;
      if (o.set) { const list = S.cur.tx ||= []; i = list.findIndex(t => t.school === key); if (i < 0) i = list.push({label: '', note: '', set: o.set, school: key}) - 1; }
    S.applyTx(i); }
    d.querySelectorAll('#explain .esug').forEach(b => b.classList.add('done'));   // or the simulator flies to its own view of the problem and names it
  }
  function model(o) {
    S.goView(o.view || 'front'); S.toggleSee(!!o.see); S.setFlow(!!o.flow); S.callouts(o.calls || []);
    if (o.focus) S.focusOn(...o.focus);
    if (lungs !== !!o.lungs) { lungs = !!o.lungs; S.S.layer.lung = lungs; S.applyVis(); }
    if (o.mon) d.body.classList.add('bigmon');
    w.dispatchEvent(new w.Event('resize'));
  }
  const show = function (o) {
    clear(); const mine = turn, on = f => () => { if (turn === mine) f(); };
    setPatient(o); pace();
    if (o.scene) {
      w.CellView.open(o.scene);
      // the scene remembers where it was: go back to its start, then step to the wanted moment so that it plays in
      press(9, '#cvpan .bk'); press(o.step || 0, '#cvpan .nx'); if (o.treat) later(on(() => q('#cvpan button.tx')?.click()), 1200);
    } else if (o.walk !== undefined) { w.CaseWalk.open(); w.CaseWalk.go(o.walk); }
    else if (o.cut) (w.__cutq = (w.__cutq || Promise.resolve()).catch(() => {}).then(() => w.__cut.open(o.cut))).then(() => { if (turn !== mine) return q('#popCut')?.classList.remove('on'); press(1, `#cutdots [data-i="${o.step || 0}"]`); w.dispatchEvent(new w.Event('resize')); });
    else if (o.echo) {
      w.__hbox.open('echobox'); const bs = [...d.querySelectorAll('#echobox .hb')], lab = bs.find(b => b.textContent === 'Labels');
      bs.find(b => b.textContent.startsWith(o.echo))?.click(); if (lab && (lab.getAttribute('aria-pressed') === 'true') === !!o.plain) lab.click();
    }
    else if (o.ecg) q('#b12').click();
    else { model(o); if (o.listen) { w.__hs.listenOpen(); w.__hs.listenSite(o.listen); } }
  };
  // half speed for the beating 3D heart and its monitor
  // the simulator goes back to real time whenever it loads a case, so the chosen speed is set again after every picture
  // the simulator's own corner box rewrites three lines of text four times a beat, which is too busy to read here:
  // show two fixed words instead and only move a soft highlight between them
  const bcss = d.createElement('style'); bcss.textContent = '#beat[hidden]{display:none}#beat{position:absolute;left:10px;bottom:10px;z-index:3;display:flex;gap:4px;padding:4px;border-radius:10px;background:rgba(8,12,16,.8);border:1px solid #2a3542;font:500 13px/1 system-ui,sans-serif;pointer-events:none}#beat span{padding:7px 10px;border-radius:7px;color:#8b98a3;transition:background .35s ease,color .35s ease}#beat span.on{background:#2b6f80;color:#fff}';
  d.head.append(bcss);
  const beat = d.createElement('div'); beat.id = 'beat'; beat.hidden = true; beat.setAttribute('aria-hidden', 'true');
  const fill = d.createElement('span'), sq = d.createElement('span'); fill.textContent = 'Filling'; sq.textContent = 'Squeezing'; beat.append(fill, sq);
  (d.querySelector('#stage') || d.body).append(beat);
  w.setInterval(() => {
    const h = d.querySelector('#phase'), b = h && h.querySelector('.php b'), on = !!b && h.style.display !== 'none';
    if (beat.hidden === on) beat.hidden = !on;
    if (on) { const s = b.textContent.startsWith('Systole'); sq.classList.toggle('on', s); fill.classList.toggle('on', !s); }
  }, 100);
  let slowOn = false; const pace = () => { const sp = w.__ui.sp, v = slowOn ? 0.5 : 1; if (+sp.value !== v) { sp.value = v; sp.dispatchEvent(new w.Event('change')); } };
  show.slow = on => { slowOn = on; pace(); };
  return show;
}

// Simulators that share the Step by step player. `load` opens a case, `more` does what only that simulator can.
const KINDS = {
  lungs: {mon: '#monrow', calm: true, load: (S, id) => S.APP.loadCase(id),
    more(S, o) { if (o.hide) { S.VS.col[0] = S.VS.col[1] = S.VS.ten[0] = S.VS.ten[1] = 0; S.VS.shift = 0; S.VS.clots = []; S.VS.les = []; }   // the chest before anyone knows what is wrong inside it
      S.APP.vq(!!o.vq); S.APP.setFlow('air', !!o.air);
      if (o.focus) { S.APP.focus(S.APP.case); this.lens = true; }   // focus: the simulator's own see-through view of the problem
      else if (o.view || this.lens) { S.APP.view(o.view || 'front'); this.lens = false; } for (const k of [].concat(o.act || [])) S.APP.act(k); return !!(o.act || o.hide); }},
  // the kidney simulator's own clock is stopped, so the patient only changes when a picture gives a treatment (act) or lets time pass (mins)
  renal: {mon: '#monbox', load(S, id) { S.loadCase(id); S.UI.running = false; },
    css: '#popK.on{display:flex!important;position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:auto!important;width:100%!important;max-width:none!important;height:calc(100% - clamp(96px,30vh,210px))!important;max-height:none!important;border:0!important;border-radius:0!important;transform:none!important;margin:0!important;box-shadow:none!important}#popK .eh,#popK .cutnav,#popK #cutdots,#popK #cutwhy,#popK #cuthow,#popK #cutinfo,#popK details,#popK .cuthint,#popK .rsz{display:none!important}#popK .eb{flex:1 1 0!important;padding:0!important;overflow:hidden!important;max-height:none!important}#popK .cutwrap{width:100%!important;height:100%!important;max-height:none!important;aspect-ratio:auto!important;border:0!important;border-radius:0!important}#popK .cutseg,#popK .cutzoom,#popK .cutnote{display:none!important}body.guest #popK.on{height:100%!important}',
    cut: (d, k) => d.querySelector(`#xdev [data-cut="${k}"]`)?.click(),   // this simulator opens its insertion cutaways from its device list
    more(S, o, d, id, later) { const lv = o.level || 'body', v = (S.C.VIEWS?.[lv] || []).find(x => x[0] === o.view);
      if (o.hide) S.C.setVis({});   // the body before anyone knows what is wrong inside it. First, because it redraws the level
      const aim = () => { if (S.C.S.level !== lv) S.C.setLevel(lv); if (v) S.C.view(v); else if (o.view === undefined && lv === 'body') S.C.home?.(); };
      aim(); later(aim, 120);   // a case that opens on its own close-up flies there a moment after loading: aim again once it has
      if (!o.act && !o.mins && !o.wait) return !!o.hide;
      if (o.act) { d.dispatchEvent(new d.defaultView.CustomEvent('treatgo', {detail: id})); S.UI.running = false; }
      for (let i = 0; i < (o.wait || 0); i++) S.step(1);
      for (const k of [].concat(o.act || [])) { d.querySelector(`#tlist [data-t="${k}"]`)?.click(); S.step(3); }
      for (let i = 0; i < (o.mins || 0); i++) S.step(1); return true; }},
  // the digestive simulator: one of its own named views for every picture (abd, sto, liv, app...). Its treatment game runs on a timer, so treatments are shown
  // through Step by step and the close-ups instead
  digestive: {mon: '#monbox', css: '#monbox{display:flex!important;flex-direction:column;justify-content:center;padding:0 4px!important}#mon{grid-template-columns:repeat(6,minmax(0,1fr))!important}#mon div{padding:6px 2px!important}#mon span{font-size:clamp(9px,1.1vw,12px)!important}#mon b{font-size:clamp(13px,2.4vw,28px)!important}', load: (S, id) => S.loadCase(id, {quiet: true}), more(S, o) { S.goView(o.view || 'abd'); if (o.hide) S.C.clearLesions(); return !!o.hide; }},   // hide: the belly before anyone knows what is wrong inside it
};
function walker(frame, home, K) {
  const w = frame.contentWindow, d = frame.contentDocument, S = w.__sim, q = s => d.querySelector(s);
  const MON = 'clamp(96px,30%,210px)', MONV = 'clamp(96px,30vh,210px)';
  const css = `html,body{height:100%;margin:0;overflow:hidden!important}
header,aside,.pop,#qtx,#views,#cuts,#cutrow,#tools,#travel,#labs,#look,#pos,#lens,#bbig,#bctrav,#chip,#lvbar,#clock,#rail,#key,#simnav,#simnavfl,#ssplit,#pgrip,#asplit,.sdock,#ventbox,#alarm,#flowkey,#m3hint,#gdcard,#gdring,#bmenu,#bmap,.blrow,#vqkey,.bcv-ctl,.bcv-big,.bcv-hide,.bcv-row,.tkrow,.tkbar,#monbox button{display:none!important}
.wrap{display:block!important;height:100%!important;padding:0!important;margin:0!important;max-width:none!important}
.stagecol{display:flex!important;flex-direction:column;height:100%!important;gap:0!important}
#stage{flex:1 1 0!important;height:auto!important;min-height:0!important;border:0!important;border-radius:0!important}
${K.mon}{flex:none;display:block!important;height:${MON}!important;border-width:1px 0 0!important;border-radius:0!important;margin:0!important}${K.mon} .mon{height:100%!important;border:0!important;border-radius:0!important}
#cvpan,#cwpan,#popCut.cutpop{position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:auto!important;width:100%!important;max-width:none!important;height:calc(100% - ${MONV})!important;max-height:none!important;min-height:0!important;border:0!important;border-radius:0!important;resize:none!important;transform:none!important;margin:0!important;box-shadow:none!important}
#cvpan .hd,#cvpan .ctl,#cvpan .nar,#cvpan .zm,#cwpan .hd,#cwpan .vm,#cwpan .ctl,#cwpan .nar,#cwpan .lv,#popCut .cph,#popCut .cutnav,#popCut #cutdots,#popCut #cutwhy,#popCut #cuthow,#popCut #cutinfo,#popCut details,#popCut .cuthint,#popCut .cutseg,#popCut .cutzoom,.wdk .rsz{display:none!important}
#cvpan .cvw,#cwpan .cww{flex:1 1 0!important;height:100%!important;max-height:none!important;aspect-ratio:auto!important;min-height:0!important}
#popCut .cpb{padding:0!important;overflow:hidden!important}#popCut .cutwrap{height:100%!important;max-height:none!important;border:0!important;border-radius:0!important}
body.on3d #cwpan{opacity:0!important;pointer-events:none!important}
body.calm #labels .lbl:not(.les):not(.dev){display:none!important}
body.nolesion #labels .lbl.les{display:none!important}
body.labs #labs{display:grid!important;flex:none;padding:3px;pointer-events:none}
@media(max-width:600px){body.labs #labs{grid-template-columns:repeat(4,1fr)!important}body.labs #labs>:nth-child(n+9){display:none!important}}
body.guest .stagecol .mon,body.guest #monrow,body.guest #monbox,body.guest #labs{display:none!important}body.guest #cvpan,body.guest #cwpan,body.guest #popCut.cutpop,body.guest .hbx,body.guest #m12 .box{height:100%!important}body.guest #listen{bottom:0!important}
${K.css || ''}`;
  if (!q('#schoolcss')) d.head.append(Object.assign(d.createElement('style'), {id: 'schoolcss', textContent: css}));
  d.body.classList.toggle('calm', !!K.calm);   // name tags riding on a breathing chest shake, so they are left off there
  let turn = 0, at = home, used = true, timers = [];   // used: the first picture loads the case afresh, with this page's settings
  // the model never sits still: it sways slowly from side to side until the learner takes hold of it
  const ctl = S.C?.get?.().controls; let sway = 0;
  const swing = on => { clearInterval(sway); if (!ctl || !K.calm) return; ctl.autoRotate = on; ctl.autoRotateSpeed = 0.4; if (on) { let n = 0; sway = setInterval(() => { ctl.autoRotateSpeed = (++n % 4 < 2 ? -0.4 : 0.4); }, 4000); } };
  d.addEventListener('pointerdown', () => swing(false), true);
  const press = (n, sel) => { const b = q(sel); for (let i = 0; b && i < n; i++) b.click(); };
  return function show(o) {
    const mine = ++turn, id = o.cond || home; timers.forEach(clearTimeout); timers = [];
    w.CellView.close(); w.CaseWalk.close(); q('#popCut')?.classList.remove('on'); q('#popK')?.classList.remove('on'); d.body.classList.remove('on3d');
    if (id && (id !== at || used)) { K.load(S, id); at = id; used = false; }   // no case at all: the healthy organ   // a step or a treatment changed the patient: start this picture from the untreated case
    if (o.scene) { w.CellView.open(o.scene); press(9, '#cvpan .bk'); press(o.step || 0, '#cvpan .nx'); if (o.treat) timers.push(setTimeout(() => q('#cvpan button.tx')?.click(), 1200)); }
    else if (o.walk !== undefined) { d.body.classList.toggle('on3d', !o.pic); w.CaseWalk.open(id); w.CaseWalk.go(o.walk); used = true; }
    else if (o.cut && K.cut) { K.cut(d, o.cut); press(1, `#cutdots [data-i="${o.step || 0}"]`); w.dispatchEvent(new w.Event('resize')); }
    else if (o.cut) (w.__cutq = (w.__cutq || Promise.resolve()).catch(() => {}).then(() => w.__cut.open(o.cut))).then(() => { if (turn !== mine) return q('#popCut')?.classList.remove('on'); press(1, `#cutdots [data-i="${o.step || 0}"]`); w.dispatchEvent(new w.Event('resize')); });
    else used = K.more(S, o, d, id, (f, ms) => timers.push(setTimeout(() => { if (turn === mine) f(); }, ms)));
    d.body.classList.toggle('labs', !!o.labs); d.body.classList.toggle('nolesion', !!o.hide); w.dispatchEvent(new w.Event('resize')); swing(!w.matchMedia('(prefers-reduced-motion:reduce)').matches);
  };
}
const kind = frame => frame.contentWindow.location.pathname.split('/').at(-2);
window.SchoolShow = {
  ready(frame) { const w = frame.contentWindow, k = kind(frame), base = w.__sim && w.CaseWalk && w.CellView && !frame.contentDocument.querySelector('#load')?.offsetParent;
    return !!(base && (k !== 'heart' || (w.__sim.cur && w.__cut && w.__hbox && w.__hs)) && (k !== 'lungs' || w.__sim.APP?.case) && (k !== 'renal' || w.__ready)); },
  make: (frame, home) => kind(frame) === 'heart' ? heart(frame, home) : walker(frame, home, KINDS[kind(frame)]),
};
})();
