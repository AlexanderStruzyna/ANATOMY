// Turns any case of any simulator into a guided lesson: it opens the simulator in the frame of case.html, clears everything off the screen
// except the 3D model and the animated step picture, reads the simulator's own Step by step and hands it to guide.js in one shape:
//   {id, name, steps: [{kind, tag, t, html, li, tip, warn, why, watch, detail, vit, pic}], ddx, more, show(i, mode)}
// kind: patient, cause, organ, body, find, test, tx, op, watch, link. pic: this step also has an animated picture beside the 3D model.
// Nothing in the simulators themselves is changed for it, apart from a small window.__tl in reproductive/timeline.js.
window.GuideDrive = (() => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = v => v === undefined || v === null || v === '' ? null : v;

  // ---------- a clean screen ----------
  // Every ancestor of the 3D stage fills the frame and everything beside it is hidden, also what the simulator adds later.
  const KEEP = '#w3lay,#walay,#cwpan,#vstp,#cvpan,#ekdock,#ek12,script,style,link';
  const CSS = `html.gd,html.gd body{height:100%!important;margin:0!important;padding:0!important;overflow:hidden!important;background:#05090d!important}
.gd [data-gh]{display:none!important}
.gd [data-gc]{display:block!important;position:static!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;transform:none!important;overflow:visible!important}
.gd [data-gs]{display:block!important;position:fixed!important;left:0!important;top:0!important;right:0!important;width:100%!important;height:var(--g3,100%)!important;max-width:none!important;max-height:none!important;min-height:0!important;margin:0!important;border:0!important;border-radius:0!important;aspect-ratio:auto!important}
.gd :is(#cwpan,#vstp,#cvpan):not(.gx){position:fixed!important;left:0!important;right:0!important;top:var(--g3,100%)!important;bottom:0!important;width:100%!important;height:auto!important;max-width:none!important;max-height:none!important;min-height:0!important;border:0!important;border-radius:0!important;border-top:1px solid #22303a!important;resize:none!important;transform:none!important;margin:0!important;box-shadow:none!important;z-index:9000!important}
.gd :is(#cwpan,#cvpan) :is(.hd,.vm,.ctl,.nar,.zm,.grip,.lv),.gd #vstp :is(.vh,.vc,.vrz,.vdots,.vst,.vtx){display:none!important}
.gd :is(#cwpan .cww,#cvpan .cvw){display:block!important;flex:1 1 0!important;height:100%!important;max-height:none!important;aspect-ratio:auto!important;min-height:0!important}
.gd #vstp .vb{padding:0!important;overflow:hidden!important;display:flex!important;align-items:center;justify-content:center;height:100%}.gd #vstp canvas{width:auto!important;height:100%!important;max-width:100%!important;object-fit:contain;border-radius:0!important}
.gd :is(#s3key,#bctrav,#vstp .v3k),.gd #vstp .vb>:not(canvas){display:none!important}
.gd.g-both [data-gs]{width:44%!important;right:auto!important}.gd.g-both :is(#cwpan,#vstp,#cvpan):not(.gx){left:44%!important;top:0!important;width:56%!important;border-top:0!important;border-left:1px solid #22303a!important}
.gd.g-3d :is(#cwpan,#vstp,#cvpan):not(.gx){opacity:0!important;pointer-events:none!important;top:0!important;left:-300vw!important;right:auto!important;width:100vw!important;z-index:-1!important}
.gd.g-do [data-gp]{display:flex!important;flex-direction:column!important;visibility:visible!important;opacity:1!important;position:fixed!important;left:auto!important;right:0!important;top:0!important;bottom:0!important;width:58%!important;height:auto!important;max-width:none!important;max-height:none!important;min-height:0!important;margin:0!important;transform:none!important;border:0!important;border-left:1px solid #22303a!important;border-radius:0!important;box-shadow:none!important;resize:none!important;overflow:auto!important;z-index:9000!important;background:#10161b!important}
.gd.g-do [data-gp]>:is(.eh,.grip){display:none!important}.gd.g-do [data-gp]>.eb{display:block!important;flex:1 1 auto!important;max-height:none!important;overflow:auto!important}
.gd.g-do [data-gs]{width:42%!important;right:auto!important;height:100%!important}.gd.g-do :is(#cwpan,#vstp,#cvpan){display:none!important}
.gd [data-gp] .rsz,.gd #defib .dfrow:has(.wave),.gd #defib:not(.pacing) .dfpace,.gd #defib.pacing .dfside>.dfrow{display:none!important}.gd #defib .dfb{min-height:40px}
.gd #ntw:is(.hx,.hr)>:is(.nth,.ntt,.ntrz),.gd #ntw:is(.hx,.hr) :is(.ntcase,.drs),.gd #ntw.hx .ntbd,.gd #ntw.hr #ntslot,.gd #ntw.hx label:has(#evdbed),.gd #ntw.hx #evdbox button:not(#evdopen){display:none!important}
.gd.g-do aside[data-gp]>:not(.pane.on),.gd.g-do :is(#p-chal>:not(#tgame),#tgame>:is(.note,.chbar,#tstat,#tcat,#tend,#tfloat),#p-dial>:not(.grp:nth-of-type(3)),#p-dial .grp:nth-of-type(3)>:is(summary,#dmode,.small)){display:none!important}
.gd.g-do aside[data-gp]>.pane.on{display:block!important;flex:1 1 auto!important;height:auto!important;max-height:none!important;overflow:auto!important;padding:10px 12px!important}.gd.g-do #tlist{max-height:none!important}.gd.g-do #tlist .hint{border-color:var(--line,#2a3a44)!important;box-shadow:none!important}
.gd.g-do.g-two [data-gp]{top:34%!important}.gd.g-do [data-gq]{display:block!important;position:fixed!important;left:auto!important;right:0!important;top:0!important;bottom:auto!important;width:58%!important;height:34%!important;min-height:0!important;max-height:none!important;margin:0!important;border:0!important;border-left:1px solid #22303a!important;border-radius:0!important;z-index:8999!important;background:#05090d!important}.gd.g-do [data-gq] canvas{width:100%!important;height:100%!important}.gd.g-do [data-gq] button{display:none!important}
.gd :is(.dvCap,#dbCap) button,.gd #dins,.gd #dvChip{display:none!important}.gd :is(.dvCap,#dbCap).on{pointer-events:none}
/* the EKG lessons: the beating heart above, its strip below, as wide as the frame; the 12 leads fill it */
.gd body.ekg [data-gs]{height:47%!important}.gd body.ekg #ekdock{position:fixed!important;left:0!important;right:0!important;top:47%!important;bottom:0!important;z-index:9001;gap:6px;padding:7px 8px 6px;background:#05090d;border-top:1px solid #22303a;box-sizing:border-box}.gd body.ekg #ekc{flex:1 1 0!important;height:auto!important;min-height:0!important}.gd .ekcap{min-height:0!important;max-height:none!important;font-size:14px;color:#e2eaf0}
.gd body.ekg.ekheart [data-gs]{height:64%!important}.gd body.ekg.ekheart #ekdock{top:64%!important}.gd body.ekg.ekheart :is(.ekph,.ekbar [data-ek],.eksp){display:none!important}
.gd body.ekg.ekbig [data-gs]{height:33%!important}.gd body.ekg.ekbig #ekdock{top:33%!important}
.gd #ek12{position:fixed!important;inset:0!important;z-index:9002}
.gd #ekdock [data-ek=beep],.gd :is(body.ekask,body.ekheart) #ekdock .ekcalr,.gd.g-do #ekdock .ekcalr,.gd body.ekask #ekdock [data-ek=meas],.gd #ekdock .ekb:disabled{display:none!important}@media(max-height:680px){.gd #ekdock .ekph{display:none!important}}
/* a student works on the strip: only the buttons that the exercise needs */
.gd.g-do body.ekg [data-gs]{width:100%!important}.gd.g-do body.ekg #ekdock{width:auto!important;border:0!important;border-top:1px solid #22303a!important;overflow:hidden!important}.gd.g-do #ekdock :is(.ekph,#ekspd,[data-ek=lad],[data-ek=meas],[data-ek=beep]){display:none!important}
@media(max-width:700px){.gd body.ekg [data-gs]{height:42%!important}.gd body.ekg #ekdock{top:42%!important;gap:4px;padding:4px}.gd body.ekg.ekheart [data-gs]{height:62%!important}.gd body.ekg.ekheart #ekdock{top:62%!important}.gd body.ekg.ekheart .ekbar{display:none!important}.gd body.ekg.ekbig [data-gs]{height:30%!important}.gd body.ekg.ekbig #ekdock{top:30%!important}.gd #ekdock :is(.ekph,.ekbar [data-ek],.eksp,#ekspd){display:none!important}.gd body.ekg:not(.ekheart) #ekdock#ekdock [data-ek=cal]{display:block!important}.gd.g-do #ekdock#ekdock :is([data-ek=cal],[data-ek=pulse],[data-ek=v1]){display:block!important}.gd .ekcap{font-size:13px}}
/* the ventilator screen of a live view fills its side; in an exercise only the dials that it needs are there */
.gd.g-vent [data-gs]{width:40%!important}.gd.g-vent [data-gp]{width:60%!important;background:#061016!important}.vcap{display:none}.vnm{display:none}.gd.g-scan .vnm.vnm{display:block!important;position:absolute;z-index:6;pointer-events:none;transform:translate(-50%,-50%);padding:3px 9px;border-radius:7px;background:rgba(6,14,20,.74);border:1px solid rgba(255,255,255,.28);font:600 14.5px/1.3 Inter,system-ui,sans-serif;color:#fff;white-space:nowrap}.gd:is(.g-vent,.g-do,.g-scan) .vcap.vcap{display:block!important;position:absolute;left:10px;right:10px;z-index:6;pointer-events:none;text-align:center;font:600 14px/1.4 Inter,system-ui,sans-serif;color:#eef3f6;text-shadow:0 1px 3px #000,0 0 8px #000}.gd.g-scan .vcap.vcap{left:50%;right:auto;transform:translateX(-50%);width:max-content;max-width:96%;padding:4px 12px;border-radius:8px;background:rgba(6,14,20,.74)}.vcap.t{top:14px}.vcap.b{bottom:14px}.vcap i{display:block;font-style:normal;font-weight:400;font-size:13px;color:#c6d2da}.gd.g-vent #popV>.eb{display:flex!important;flex-direction:column!important;padding:0!important;overflow:hidden!important}.gd.g-vent #popV .vc-scr{flex:1 1 0!important;height:auto!important;min-height:0!important;border:0!important;border-radius:0!important;box-shadow:none!important}.gd.g-vent #popV .vc-alarm{order:-1;margin:0!important;border-radius:0!important;border-width:0 0 1px!important}
/* hands on: the screen takes the room that the dials leave, and the dials are large */
.gd.g-do #popV>.eb{display:flex!important;flex-direction:column!important;padding:0 0 10px!important}.gd.g-do #popV .vc-scr{flex:1 1 240px!important;height:auto!important;min-height:200px!important;border:0!important;border-radius:0!important;box-shadow:none!important}.gd.g-do #popV .vc-alarm{order:-1;margin:0!important;border-radius:0!important;border-width:0 0 1px!important}
.gd.g-do #popV .vc-dials{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:0;padding:10px 10px 0}.gd.g-do #popV .vc-dials:empty{display:none}.gd.g-do #popV .vc-dial{flex:0 1 128px;min-width:98px;padding:7px 6px 8px}.gd.g-do #popV .vc-dial svg{width:86px;height:86px}.gd.g-do #popV .vc-dial .l{font-size:14px;text-transform:none;letter-spacing:0;color:#cfe6ee;min-height:0;padding-bottom:3px}.gd.g-do #popV .vc-dial .v{font-size:22px}.gd.g-do #popV .vc-dial .s{font-size:13px;min-height:0}.gd.g-do #popV .vc-dial .pm{gap:6px;margin-top:5px}.gd.g-do #popV .vc-dial .pm button{width:48px;height:38px;font-size:21px}
.gd.g-do #popV .vc-dials{align-items:center}.gd.g-do #popV .vc-dials:is(:not(:has(>.vc-dial:nth-child(3))),:has(>.vc-dial:nth-child(4)))>.vc-dial{flex:0 1 218px;display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto 1fr auto auto;align-items:center;column-gap:6px;padding:6px 12px 10px}.gd.g-do #popV .vc-dials:is(:not(:has(>.vc-dial:nth-child(3))),:has(>.vc-dial:nth-child(4))) .l{grid-column:1/3;padding-bottom:0}.gd.g-do #popV .vc-dials:is(:not(:has(>.vc-dial:nth-child(3))),:has(>.vc-dial:nth-child(4))) svg{grid-row:2/5;margin:0}
.gd.g-do #popV .vc-row{justify-content:center;gap:7px;margin:0;padding:10px 10px 0}.gd.g-do #popV .vc-key{font-size:15px;min-height:42px;padding:6px 14px}.gd.g-do #popV .vc-note{font-size:14px;margin:0;padding:8px 14px 0}
.gd.g-do .g-lit{outline:3px solid #ffd24a!important;outline-offset:3px!important;animation:glit 1.2s ease-in-out infinite}@keyframes glit{50%{outline-color:#ffd24a55}}
@media(max-width:640px){.gd.g-do #labels{display:none!important}.gd.g-do #popV .vc-scr{min-height:150px!important;flex-basis:150px!important}.gd.g-do #popV .vc-dial{flex-basis:104px;min-width:86px;padding:4px}.gd.g-do #popV .vc-dial svg{width:56px;height:56px}.gd.g-do #popV .vc-dial .l{font-size:13px}.gd.g-do #popV .vc-dial .v{font-size:18px}.gd.g-do #popV .vc-dial .pm button{width:42px;height:34px}.gd.g-do #popV .vc-key{font-size:14px;min-height:38px;padding:4px 10px}.gd.g-do #popV .vc-note{display:none}.gd:is(.g-vent,.g-do) .vcap.vcap{font-size:13px;width:86px;text-align:left}.gd:is(.g-vent,.g-do) .vcap.t{top:8px}.gd:is(.g-vent,.g-do) .vcap.b{bottom:8px}.gd:is(.g-vent,.g-do) .vcap i{display:none}.gd.g-vent.g-vent:has(.vcap) [data-gs]{height:43%!important}.gd.g-vent.g-vent:has(.vcap) [data-gp]{top:43%!important}.gd.g-scan .vnm.vnm{font-size:13px;padding:2px 7px}.gd.g-scan .vcap.vcap{font-size:13px;padding:2px 9px}.gd.g-scan .vcap.t{top:4px}.gd.g-scan .vcap.b{bottom:4px}.gd.g-vent.g-vent [data-gs]{width:100%!important;height:26%!important}.gd.g-vent.g-vent [data-gp]{top:26%!important}.gd.g-do [data-gp]{left:0!important;width:100%!important;top:30%!important;border-left:0!important;border-top:1px solid #22303a!important}.gd.g-do [data-gs]{width:100%!important;height:30%!important}.gd.g-do.g-two [data-gp]{top:30%!important}.gd.g-do [data-gq]{width:100%!important;height:30%!important;border:0!important}.gd.g-do.g-dials [data-gp]{top:0!important;border-top:0!important}.gd.g-do:not(.g-vent):has(.vcap) [data-gs]{height:27%!important}.gd.g-do:not(.g-vent):has(.vcap) [data-gp]{top:27%!important}.gd.g-do:not(.g-vent):has(.vcap) #popV .vc-scr{min-height:130px!important;flex-basis:130px!important}.gd.g-do #popV .vc-dials:is(:not(:has(>.vc-dial:nth-child(3))),:has(>.vc-dial:nth-child(4)))>.vc-dial{flex:1 1 40%;max-width:190px;padding:3px 8px 6px}.gd.g-do #popV .vc-dials,.gd.g-do #popV .vc-row{gap:6px;padding-top:7px}}
@media(max-width:640px){.gd #walay:has(.wl~.wl~.wl) .wl :is(small,em),.gd body.waon .lbl.find{display:none!important}.gd #walay .wl{max-width:42vw;padding:3px 8px}}
.gd .dvLab .dl{white-space:normal!important;overflow:visible!important;text-align:center;width:max-content;max-width:min(46%,220px)!important}
/* a molecule fills the frame, without its own title, text and buttons */
.gd.g-mol [data-gs]{visibility:hidden!important}.gd.g-mol #m3pan[data-gp]{left:0!important;width:100%!important;border:0!important;background:#04070b!important;overflow:hidden!important}.gd.g-mol #m3pan :is(.hd,.ctl,.nar,.grip){display:none!important}.gd.g-mol #m3pan .vw{flex:1 1 0!important;aspect-ratio:auto!important;max-height:none!important;min-height:0!important}.gd.g-mol #m3pan .lab div{font-size:14px}.gd.g-mol #m3pan .mcap{flex:none;margin:0;padding:10px 18px 12px;background:#0a1016;border-top:1px solid #22303a;font:600 15.5px/1.4 Inter,system-ui,sans-serif;color:#eef3f6;text-align:center}.gd.g-mol #m3pan .mcap:empty{display:none}.gd.g-mol #m3pan:has(.mcap:not(:empty)) :is(.cap,.cyc){display:none}@media(max-width:640px){.gd.g-mol #m3pan .lab div{font-size:13px;padding:1px 5px}.gd.g-mol #m3pan .mcap{font-size:13.5px;padding:7px 12px 8px}.gd.g-mol #m3pan :is(.hud,.scale){display:none}}
.gd.g-pic{--g3:0px!important}.gd.g-pic [data-gs]{visibility:hidden!important}.gd.g-pic :is(#w3lay,#walay){display:none!important}`;
  const chainOf = d => [...d.querySelectorAll('[data-gc]'), d.body];
  function isolate(d, stage, over) {
    const w = d.defaultView, R = d.documentElement, chain = [];
    if (!d.querySelector('#gdcss')) d.head.append(Object.assign(d.createElement('style'), { id: 'gdcss', textContent: CSS + (over.css || '') }));
    R.classList.add('gd'); for (const k of ['CaseWalk', 'CellView']) if (w[k]?.words) w[k].clean = true;
    for (let e = stage.parentElement; e && e !== R; e = e.parentElement) chain.push(e);
    const tidy = () => {
      for (const p of chain) for (const c of p.children) if (c !== stage && !chain.includes(c) && !c.matches(KEEP) && !c.hasAttribute('data-gh') && !c.hasAttribute('data-gp') && !c.hasAttribute('data-gq')) c.setAttribute('data-gh', '');
      for (const c of stage.children) if (!c.matches('canvas,.dvLab,.dvCap,#dbLab,#dbCap,#ektags,#ekkey,' + over.stage) && !c.querySelector(':scope>canvas:only-child') && !c.hasAttribute('data-gh')) c.setAttribute('data-gh', '');
    };
    for (const p of chain) if (p !== d.body) p.setAttribute('data-gc', '');
    stage.setAttribute('data-gs', ''); tidy();
    const mo = new w.MutationObserver(tidy); for (const p of [...chain, stage]) mo.observe(p, { childList: true });
    if (w.CWSPLIT) { w.CWSPLIT.phone = () => false; w.CWSPLIT.off = 1; }   // on a phone the player must not pin its own split screen
  }

  // ---------- text ----------
  const sent = s => String(s || '').trim();
  const kindOf = s => {
    const k = s.sy && s.sy.k, t = `${s.t} ${s.lv}`;
    if (/^the treatment, in order/i.test(s.t)) return 'tx';
    if (k) return { wide: 'patient', cause: 'cause', cut: 'organ', organ: 'organ', find: /react/i.test(s.t) ? 'body' : 'find', test: 'test', tx: 'tx', heal: 'tx', after: 'watch' }[k] || 'cause';
    if (/^the patient$/i.test(s.t)) return 'patient';
    if (s.tx || /^treat|^if needed|not for this patient/i.test(s.t)) return 'tx';
    if (/what to watch|happens next|afterward|outcome|which drugs/i.test(s.t)) return 'watch';
    if (/angiogram|test|scan|\bct\b|\bmri\b|ultrasound|x-ray|ecg/i.test(s.t)) return 'test';
    if (/what you find|exam/i.test(s.t)) return 'find';
    if (/whole body|body reacts/i.test(t)) return 'body';
    if (/organ|over time|progress|tissue|brain$/i.test(t)) return 'organ';
    return 'cause';
  };
  const vitOf = p => p && (p.hr || p.bp || p.spo2 || p.temp) ? { hr: num(p.hr), bp: num(p.bp), spo2: num(p.spo2), rr: num(p.rr), temp: num(p.temp) } : null;

  // ---------- one adapter for each way a simulator plays its steps ----------
  // Step by step (casewalk.js): heart, lungs, kidneys, brain, nerves, blood, hormones, digestive, bones
  const walk = {
    stageKeep: '#labels,#lay,#cv,#s3l,#s3key,#s3in,#s3lay,#slbox,.lbl,.s3tag',
    // angio.js loads last and adds a step to some cases: before it is there, every picture behind that step would be one off
    ready: w => !!w.CaseWalk && !!w.CellView && (!!w.Angio?.addStep || w.document.readyState === 'complete'),
    async open(w, id) {
      try { w.localStorage.setItem('cw:follow', '1'); } catch { /* private window */ }
      for (let i = 0; i < 60; i++) { try { w.CaseWalk.open(id); } catch { /* the simulator is still building its page */ } if (w.CaseWalk.cur?.steps?.length && (w.CaseWalk.cur.id === undefined || w.CaseWalk.cur.id === id)) break; await wait(300); }
      const c = w.CaseWalk.cur; if (!c?.steps?.length) throw Error('no steps');
      return { name: c.title, steps: c.steps.map(s => ({ kind: kindOf(s), tag: s.lv, t: s.t, html: sent(s.d), li: (s.li || []).map(String), tip: s.tip, warn: s.warn, vit: s.p && s.p.plain ? null : vitOf(s.p), signs: s.p && s.p.signs, labs: s.p && s.p.labs, three: s.three, pic: true, guide: s.sy?.k === 'tx' && s.sy.tx && w.__txGuide?.(id, s.sy.tx) || null, sort: s.sy?.k === 'tx' && s.sy.tx && w.__txKind?.(id, s.sy.tx) || '' })) };
    },
    go(w, i) { w.CaseWalk.go(i); },
  };
  const vessels = {
    stageKeep: '#labels,#lay,.lbl', ready: w => !!w.VSteps && !!w.ready && !!w.__sim?.UI,
    async open(w, id) {
      const U = w.__sim.UI; if (U.caseId !== id) (U.loadCase || w.__simBuild?.load)?.(id); await wait(200);
      const c = U.case && U.case.id === id ? U.case : w.__sim.C?.CASES?.find?.(x => x.id === id) || U.case; w.VSteps.open(c); await wait(100);
      const pan = w.document.querySelector('#vstp'); if (pan) pan.getBoundingClientRect = () => new w.DOMRect(-9, 0, 0, 0);   // the simulator aims its camera beside its own window, which here lies below the model
      const K = { pt: 'patient', own: 'cause', where: 'cause', mech: 'cause', down: 'organ', exam: 'find', tests: 'test', tx: 'tx', out: 'watch' };
      return { name: c.n || c.name || c.title, steps: w.VSteps.steps().map(s => ({ kind: K[s.k] || 'cause', tag: null, t: s.t, html: sent(s.txt), li: (s.list || []).map(String), vit: s.vit && s.k === 'pt' ? vitOf({ ...s.vit, bp: s.vit.sbp ? s.vit.sbp + '/' + s.vit.dbp : null }) : null, pic: true })) };
    },
    go(w, i) { w.VSteps.go(i); },
  };
  const womb = {
    stageKeep: '#labels,#lay,.lbl,#fxlab,#actcap', 
    ready: w => !!w.__tl && !!w.__simBuild?.ready() && !!w.CellView,
    async open(w, id) {
      for (let i = 0; i < 90 && w.__tl.id() !== id; i++) { if (i > 40 && i % 10 === 0) try { w.__simBuild.load(id); } catch { /* still starting */ } await wait(300); }
      const T = w.__tl; if (T.id() !== id) throw Error('no case');
      T.branch('t'); const list = T.stages().map((s, i) => ({ s, i, br: 't' })), un = T.all().filter(s => s.br === 'u');
      const mk = ({ s, i, br }) => ({ kind: i === 0 && br === 't' ? 'patient' : s.br === 't' ? 'tx' : s.br === 'u' ? 'harm' : /test|scan|ultrasound|exam|lab|find/i.test(s.t + ' ' + s.h) ? 'test' : 'cause', tag: s.t, t: s.h, html: esc(s.d), li: [], watch: s.w, at: i, br, ...T.todo?.(s, i, br),
        vit: s.v ? vitOf({ hr: s.v.hr, bp: s.v.sbp ? s.v.sbp + '/' + s.v.dbp : null, spo2: s.v.spo2, rr: s.v.rr, temp: s.v.t }) : null, table: s.lab ? Object.entries(s.lab) : null, cell: T.scene(s), pic: !!T.scene(s) });
      const steps = list.map(mk); if (un.length) { const before = T.all().filter(s => !s.br).length; steps.push(...un.map((s, k) => mk({ s, i: before + k, br: 'u' }))); }
      const nth = {}; for (const s of steps) if (s.cell) { const k = s.cell + (s.kind === 'tx'); s.nth = nth[k] = (nth[k] ?? -1) + 1; }   // several stages share one close-up: each one shows a further step of it
      return { name: T.name(), steps };
    },
    snap: true, go(w, i, C) { const s = C.steps[i]; w.__still = w.performance.now() + 600; w.CellView.close(); w.__tl.branch(s.br); w.__tl.go(s.at); w.__tl.front?.(); if (!s.cell) return; w.CellView.open(s.cell);
      const q = x => w.document.querySelectorAll('#cvpan ' + x), dots = q('.dots i'), tx = q('button.tx')[0], n = dots.length; dots[s.kind === 'tx' ? Math.max(0, n - 1 - s.nth % 2) : Math.min(s.nth, n - 1)]?.click(); if (s.kind === 'tx' && tx && !tx.disabled && !tx.classList.contains('on') && tx.getAttribute('aria-pressed') !== 'true') tx.click(); },
  };
  const senses = {
    stageKeep: '#labels,#lay,#cv', ready: w => !!w.__sen?.A && !!w.SEN_CASES !== null && !!w.__simBuild,
    async open(w, id) {
      const c = w.__simBuild.get(id); if (!c) throw Error('no case'); w.__simBuild.load(id); await wait(100);
      const K = { see: 'patient', learn: 'cause', path: 'cause', wrong: 'cause', exam: 'find', find: 'find', test: 'test', tx: 'tx', after: 'watch', heal: 'watch' };
      const steps = c.steps.map((s, i) => ({ kind: i === 0 ? 'patient' : K[s.k] || 'cause', tag: null, t: s.t, html: esc(s.d).replace(/\n/g, '<br>'), li: [], why: s.w, warn: s.x && esc(s.x), at: i, pic: false }));
      steps.push(...(c.un || []).map((s, k) => ({ kind: 'harm', tag: 'Without treatment', t: s.t, html: esc(s.d), li: [], why: s.w, warn: s.x && esc(s.x), at: k, un: 1, pic: false })));
      if (steps[0]) { steps[0].html = esc(c.story) + '<br><br>' + steps[0].html; steps[0].facts = Object.entries(c.v || {}); }
      return { name: c.n, dx: c.dx, steps, more: { find: c.find, test: c.test, path: c.path, flags: c.flags, num: c.num, home: c.home, key: c.key, wrong: c.wrong, src: c.src } };
    },
    go(w, i, C) { const s = C.steps[i], A = w.__sen.A, c = A.c; const f = c.steps.findIndex(x => x.k === 'tx'), cut = f < 0 ? c.steps.length : f;
      if (s.un) { A.un = true; A.steps = [...c.steps.slice(0, cut), ...c.un.map(x => ({ k: 'un', ...x }))]; w.__sen.show(cut + s.at); } else { A.un = false; A.steps = c.steps; w.__sen.show(s.at); } },
  };
  const surgery = {
    stageKeep: '#labels,#lay,#cv,#sv', ready: w => !!w.__surg && !!w.SURG_CASES,
    async open(w, id) {
      const O = w.SURG_OPS.find(o => o.id === id), c = w.SURG_CASES[id]; if (!O) throw Error('no case');
      const op = await Promise.race([w.__surg.openCase(id), wait(45000)]); void op;
      const N = (w.SURG_NOTES || {})[id] || {}, TI = w.SURG_TOOLS || {};
      const pre = [{ kind: 'patient', tag: 'The patient', t: O.n, html: `<b>${esc(c.pt)}</b> ${esc(c.story)}`, li: [], vit: vitOf({ hr: c.v?.hr, bp: c.v?.bp, spo2: c.v?.spo2, rr: c.v?.rr }), at: 0, pic: false },
        { kind: 'find', tag: 'Exam and tests', t: 'What you find', html: '', li: [...c.find, ...c.tests], at: 0, end: 1, cut: 'across', pic: false },
        { kind: 'cause', tag: 'The decision', t: 'Why operate', html: esc(c.why), li: [], warn: '<b>Other choices:</b> ' + esc(c.alt), at: 0, end: 1, pic: false }];
      const ops = O.steps.map((s, i) => ({ kind: 'op', tag: s.ph, t: s.t, html: esc(s.d), li: [], why: s.w, warn: s.dn && esc(s.dn), detail: N[s.t], tools: [...new Set([s.i, ...(s.u || []).map(u => u[0])])].filter(k => k && TI[k] && k !== 'none').map(k => TI[k][0]), at: i, play: 1, key: !!s.key, pic: false }));
      return { name: O.n, dx: O.dx, steps: [...pre, ...ops], more: { risk: c.risk, layers: (O.layers || []).map(l => l.n) } };
    },
    go(w, i, C) { const s = C.steps[i], G = w.__surg; G.stop(); if (s.play) { G.show(s.at, 0); setTimeout(() => G.play(), 500); } else G.show(s.at, s.end ? 1 : 0); },
  };
  const body = {
    stageKeep: '#labels,#lay,#cv,#mon', css: '.gd #mon{left:auto!important;right:8px!important;top:8px!important}.gd #mon .mh button{display:none!important}.gd #mon:not(.big) .mn{grid-template-columns:.85fr 1.65fr .95fr .8fr}', ready: w => !!w.__wb && !!w.WB?.CASES && !!w.__wb.steps?.length,
    async open(w, id) {
      const A = w.__wb, c = w.WB.CASES.find(x => x.id === id); if (!c) throw Error('no case'); if (A.c !== c) A.openCase(c); await wait(100);
      const steps = A.steps.map((s, i) => { A.stopAuto?.(); return { raw: s, i }; });
      return { name: c.n, steps: steps.map(({ raw: s, i }) => { d2.go(w, i); return d2.read(w, s, i); }), more: { key: c.t } };
    },
    go(w, i) { d2.go(w, i); },
  };
  const d2 = {
    go(w, i) { const b = w.document.querySelectorAll('#segs button')[i]; b?.click(); },
    read(w, s, i) {   // this simulator writes its words when a step is opened, so they are read off its own text box
      const n = w.document.querySelector('#nar').cloneNode(true); n.querySelectorAll('button,select,input,a,.pager').forEach(x => x.remove());
      const h = n.querySelector('h2'), t = (s.n || h?.textContent || '').trim(); h?.remove();
      n.querySelectorAll('.scans,.nx,[data-xb=cut]').forEach(x => x.remove());
      for (const x of n.querySelectorAll('.dl')) x.outerHTML = `<ul>${[...x.children].map(r => { const b = r.querySelectorAll('b'); return `<li>${esc(r.querySelector('span')?.textContent)}: <b>${esc(b[0]?.textContent)}</b> → <b>${esc(b[1]?.textContent)}</b></li>`; }).join('')}</ul>`;   // what the treatment changed
      for (const x of n.querySelectorAll('.rule')) { const q = c => esc(x.querySelector(c)?.textContent.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').replace(/\s+/g, ' ').trim()); x.outerHTML = `<p><b>${q('.ab')}: ${q(':scope>b')}.</b> ${q('p')} <i>${q('em')}</i></p>`; }   // systems that act on each other
      const K = { hx: 'patient', prob: 'cause', link: 'body', avoid: 'tx', hold: 'tx' };
      return { kind: i === 0 ? 'patient' : K[s.kind] || (s.ph >= 5 ? 'watch' : 'tx'), tag: null, t, html: n.innerHTML, li: [], no: s.kind === 'avoid' || s.kind === 'hold', pic: false };
    },
  };
  // the blood simulator has no body: its stage shows the blood film, the lab report and how to read it
  const lab = { ...walk, stageKeep: '*', view: 'Lab view', css: '.gd #stage{overflow:auto!important;padding:14px 18px!important}.gd #stage :is(button,select,.bar){display:none!important}.gd #stage canvas{width:100%!important;height:auto!important;max-height:100%;object-fit:contain}' };
  const HOW = { heart: walk, lungs: walk, renal: walk, 'brain-sim': walk, 'nervous-system': walk, blood: lab, endocrine: walk, digestive: walk, musculoskeletal: walk, vascular: vessels, reproductive: womb, senses, surgery, whole: body };

  /** The address a simulator opens a case at. */
  const src = (sim, id) => sim === 'musculoskeletal' ? `../${sim}/#${encodeURIComponent(id)}` : `../${sim}/?case=${encodeURIComponent(id)}`;

  /** Waits for the simulator in the frame, opens the case and returns it as a lesson source. Without a case it only gives the views of LIVE. */
  async function make(frame, sim, id) {
    const H = HOW[sim], t0 = Date.now(); let w, d;
    for (;;) { w = frame.contentWindow; d = frame.contentDocument; try { if (d?.body && H.ready(w) && (d.querySelector('#stage,div.stage'))) break; } catch { /* still loading */ } if (Date.now() - t0 > 90000) throw Error('slow'); await wait(200); }
    const stage = d.querySelector('#stage') || d.querySelector('div.stage'); isolate(d, stage, { stage: H.stageKeep, css: H.css });
    const R = d.documentElement; R.classList.add('g-3d');
    const C = id ? await H.open(w, id) : { steps: [] }; C.id = id; C.sim = sim; C.view = H.view || '3D model';
    C.key = w.DDX_DATA?.C?.[id] || ''; C.ddx = w.DDX_DATA?.E?.[C.key] || null;
    const nudge = () => w.dispatchEvent(new w.Event('resize')), eye = window.GuideEye(w, sim);
    /** mode: both, 3d or pic. page: the page of the lesson, so that no two pages show the model from the same side (eye.js). */
    C.show = async (i, mode, page = i) => {
      if (C.hand || C.odd) { C.handsOff(); C.alive(); C.now = null; const turn = C.turn = {}; await (C.busy = H.open(w, id)); if (C.turn !== turn || C.hand || C.odd) return; }   // back from a device to the case, as it was
      const same = C.now === i; C.now = i; C.mode(mode); if (!frame.contentWindow || frame.contentDocument !== d) return;   // the lesson has ended and the frame is empty
      if (!same) H.go(w, i, C); if (mode !== 'pic' || !C.steps[i]?.pic) eye?.page(page, !same, H.snap); else eye?.stop();
    };
    /** The 3D picture as it is now, as an image that case.js lays over the frame and fades away while the next one takes its place. */
    if (H.snap) C.snap = () => new Promise(done => { const X = w.__X3D, t = setTimeout(() => done(null), 400); if (!X) return done(null); w.requestAnimationFrame(() => w.requestAnimationFrame(() => { clearTimeout(t); try { const a = X.renderer.domElement, c = document.createElement('canvas'), k = Math.min(1, 1600 / a.width); c.width = a.width * k; c.height = a.height * k; c.getContext('2d').drawImage(a, 0, 0, c.width, c.height); done(c.width ? c : null); } catch { done(null); } })); });
    C.drawn = () => new Promise(done => { let n = 8; const t = setTimeout(done, 5000), f = () => --n ? w.requestAnimationFrame(f) : (clearTimeout(t), done()); w.requestAnimationFrame(f); });
    C.mode = mode => { const s = C.steps[C.now ?? 0]; if (mode !== '3d' && s && !s.pic) mode = '3d'; R.classList.toggle('g-3d', mode === '3d'); R.classList.toggle('g-pic', mode === 'pic'); R.classList.toggle('g-both', mode === 'both'); R.style.setProperty('--g3', '100%'); nudge(); setTimeout(nudge, 350); };
    C.replay = () => { const i = C.now; if (sim === 'surgery') return H.go(w, i, C); if (w.CaseWalk?.replay && H.go === walk.go) w.CaseWalk.replay(); else H.go(w, i, C); };
    /** Slow motion for the beating heart (heart and vessels): the step picture, the 3D model and the strip together. The simulator opens a racing heart in slow motion by itself. */
    { const V = sim === 'vascular' && [...d.querySelectorAll('button')].find(b => b.textContent.trim() === 'Slow motion'), W = sim === 'heart' && w.CaseWalk?.slow ? w.CaseWalk : null;
      if (W) C.slow = { on: () => { const e = C.odd && d.querySelector('#ekspd'); return e ? +e.value < 1 : W.slowed; }, set: v => { W.slow(v); const e = d.querySelector('#ekspd'), t = v ? '0.2' : '1'; if (C.odd && e && e.value !== t) { e.value = t; e.dispatchEvent(new w.Event('change')); } } };
      else if (V) C.slow = { on: () => V.getAttribute('aria-pressed') === 'true', set: v => { if (C.slow.on() !== v) V.click(); } }; }
    /** A view the simulator can show outside its cases (LIVE in live.js), such as a drain going in or a heart rhythm. */
    C.live = async o => { const X = window.LIVE[o.x], turn = C.turn = {}; eye?.stop(); if (C.hand) C.handsOff(); if (C.odd !== X) { C.alive(); C.now = null; if (id) w.CaseWalk?.close?.(); C.odd = X; C.mode('3d'); await C.busy; await wait(120); await X.open?.(w, d); } else C.mode('3d'); for (let i = 0; i < 14 && C.turn === turn; i++) { try { X.go(w, o.n, d); if (X.panel && (!R.classList.contains('g-do') || !d.querySelector('[data-gp]'))) dock(X); } catch (e) { if (i > 8) throw e; } await wait(700); if (!X.on || X.on(d)) return; } };   // again when the simulator was still starting
    C.alive = () => { const X = C.odd; C.odd = null; if (X?.panel) undock(X); try { X?.shut?.(w, d); } catch { /* closed already */ } };
    const dock = X => {   // a window of the simulator takes the place beside the 3D model
      for (let e = d.querySelector(X.panel); e && e !== d.body; e = e.parentElement) if (e.parentElement === d.body || chainOf(d).includes(e.parentElement)) { e.removeAttribute('data-gh'); e.setAttribute('data-gp', ''); if (!e.dataset.moved) { e.dataset.moved = 'g'; for (const k of ['max-height', 'top', 'bottom', 'overflow-y']) e.style.removeProperty(k); } }   // moved: nav.js leaves its size alone, or it would stay as low as the frame was when it opened
      const q = X.also && d.querySelector(X.also); if (q) { for (let e = q; e && e !== d.body; e = e.parentElement) e.removeAttribute('data-gh'); q.setAttribute('data-gq', ''); } R.classList.toggle('g-two', !!q);   // a second part of the simulator, such as its monitor, above the panel
      R.classList.add('g-do'); if (X.cls) R.classList.add(X.cls); nudge(); setTimeout(nudge, 400);
    }, undock = X => { R.classList.remove('g-do'); if (X?.cls) R.classList.remove(X.cls); for (const e of d.querySelectorAll('[data-gp],[data-gq]')) { e.removeAttribute('data-gp'); e.removeAttribute('data-gq'); if (e.dataset.moved === 'g') delete e.dataset.moved; if (!e.matches(KEEP)) e.setAttribute('data-gh', ''); } };
    /** Hands on: the simulator's own device panel (see hands.js) next to the 3D model, on a patient that answers. */
    C.hands = async X => {
      if (C.hand) C.handsOff(); C.alive(); eye?.stop(); C.hand = X; C.turn = null; R.classList.remove('g-pic', 'g-3d', 'g-both'); R.style.setProperty('--g3', '100%'); await C.busy; w.CaseWalk?.close?.(); await X.open(w, d); if (C.hand !== X) return;
      for (let i = 0; !d.querySelector(X.panel); i++) { if (i > 40) throw Error('no panel'); await wait(100); }
      dock(X);
    };
    C.handsOff = () => { const X = C.hand; C.hand = null; C.light(null); undock(X); try { X?.shut?.(w, d); } catch { /* the simulator has closed it already */ } };
    C.light = sel => { d.querySelectorAll('.g-lit').forEach(e => e.classList.remove('g-lit')); if (!sel) return; const e = typeof sel === 'function' ? sel(w, d) : d.querySelector(sel); if (e) { e.classList.add('g-lit'); e.scrollIntoView({ block: 'nearest' }); } };
    const DULL = /^(the 3D (heart|view|heart and monitor) (shows (this|where|the same)|moves|change)|applied to|treatment applied|case loaded|open the|the whole patient|close-up on|the organ around|where the findings|what the test|the treatment on|the problem as it|back to the)/i;   // says only that the model has moved
    C.say = () => { const t = C.steps[C.now]?.three || ''; return DULL.test(t) ? '' : t; };
    /** The words that belong to the step picture: {title, rows}. The simulator leaves them out of the drawing here, so that it is as large as the frame and its words are real text. */
    C.words = () => { const P = w.document.querySelector('#cvpan.on') && w.CellView?.words ? w.CellView : w.CaseWalk; try { return P?.words?.() || null; } catch { return null; } };
    /** The bodies come from a man. The lesson knows from its introduction when the patient is a woman (kidneys: renal/woman.js; hormones: __simSex in endocrine/ui.js). */
    C.sex = f => (w.__sim?.woman || w.__simSex)?.(f);
    C.win = w;
    return C;
  }
  return { make, src, HOW, esc };
})();
