// What a school case can put on screen. It uses what the simulators already have, inside the frame, so no simulator file changes:
//   {view:'4ch', cond:'hypovol', flow:1, see:1, focus:['peri', 'Fluid'], calls:[['cRV', 'text']]}   the live 3D model
//   {set:{hr, vit, vis, mods, dev}}   changes the patient on top of the case (same shape as `set` in the simulator's treatments)
//   {tx:0} the simulator's own treatment, {stage:1} a stage of the case
//   {scene:'tamp', step:2, treat:1}   a What's happening close-up      {walk:6}   a Step by step picture
//   {cut:'pericard', step:3}   an insertion cutaway      {echo:'Sub'}   the live ultrasound (plain:1 without labels)      {listen:'erb'}   heart sounds      {ecg:1}   the 12-lead      {mon:1}   a big monitor      {lungs:1}   the lungs around the heart
window.SchoolShow = (frame, home) => {
  const w = frame.contentWindow, d = frame.contentDocument, S = w.__sim, q = s => d.querySelector(s);
  const MON = 'clamp(96px,30%,210px)', MONV = 'clamp(96px,30vh,210px)';
  // only the picture and the monitor stay on screen: menus and titles would give the answer away, and the words are on this page
  const css = `html,body{height:100%;margin:0;overflow:hidden!important}
header,aside,#pgrip,#chip,#bctrav,#stagebtns,#bbig,#pnlTab,#qtx,#views,#cuts,#cutrow,#tools,#explain,#w3cap,.mon .ctl,#simnav,#homebtn,.sdock,#phase .phl,#phase .phk,#echobox .hrow,#echobox .hnote,#echobox h4,#echobox ul,#echobox .hgrid,#echobox .hsm,#m12 .x,#m12cap,#m12read,#popCut .cutseg,#popCut .cutzoom,.wdk .rsz{display:none!important}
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
body.bigmon .stagecol .mon{height:62%!important}`;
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
    setPatient(o);
    if (o.scene) {
      w.CellView.open(o.scene);
      // the scene remembers where it was: go back to its start, then step to the wanted moment so that it plays in
      press(9, '#cvpan .bk'); press(o.step || 0, '#cvpan .nx'); if (o.treat) later(on(() => q('#cvpan button.tx')?.click()), 1200);
    } else if (o.walk !== undefined) { w.CaseWalk.open(); w.CaseWalk.go(o.walk); }
    else if (o.cut) w.__cut.open(o.cut).then(() => { if (turn !== mine) return q('#popCut')?.classList.remove('on'); press(1, `#cutdots [data-i="${o.step || 0}"]`); w.dispatchEvent(new w.Event('resize')); });
    else if (o.echo) {
      w.__hbox.open('echobox'); const bs = [...d.querySelectorAll('#echobox .hb')], lab = bs.find(b => b.textContent === 'Labels');
      bs.find(b => b.textContent.startsWith(o.echo))?.click(); if (lab && (lab.getAttribute('aria-pressed') === 'true') === !!o.plain) lab.click();
    }
    else if (o.ecg) q('#b12').click();
    else { model(o); if (o.listen) { w.__hs.listenOpen(); w.__hs.listenSite(o.listen); } }
  };
  // half speed for the beating 3D heart and its monitor
  show.slow = on => { const sp = w.__ui.sp; sp.value = on ? 0.5 : 1; sp.dispatchEvent(new w.Event('change')); };
  return show;
};
