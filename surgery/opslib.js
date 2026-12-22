// Surgery simulator: shared building blocks for operations. An operation file calls OP({...}); steps are written with the
// helpers below so every incision, closure and set-up works the same way. Coordinates are body centimeters
// (x to the patient's left, y up toward the head, z toward the front). See tools/README.md, "Surgery simulator".
(function () {
  window.SURG_OPS = window.SURG_OPS || [];
  var L = {
    skin:function (t) { return {k:'skin', n:'Skin', t:t || .22, tis:'skin'}; },
    fat:function (t, n) { return {k:'fat', n:n || 'Subcutaneous fat', t:t || 1.2, tis:'fat'}; }
  };
  // body-wall recipes, outside in
  var LAY = window.SLAY = {
    midline:function (fat) { return [L.skin(.25), L.fat(fat || 1.3, 'Subcutaneous fat (Camper and Scarpa fascia)'), {k:'alba', n:'Linea alba', t:.3, tis:'fascia', dir:0}, {k:'peri', n:'Preperitoneal fat and peritoneum', t:.14, tis:'peri'}]; },
    gridiron:function () { return [L.skin(.22), L.fat(1.3, 'Subcutaneous fat (Camper and Scarpa fascia)'), {k:'eo', n:'External oblique aponeurosis', t:.16, tis:'fascia', dir:-45}, {k:'io', n:'Internal oblique and transversus abdominis (split)', t:.9, tis:'muscle', dir:80}, {k:'peri', n:'Transversalis fascia and peritoneum', t:.14, tis:'peri'}]; },
    subcostal:function () { return [L.skin(.22), L.fat(1.2), {k:'ars', n:'Anterior rectus sheath', t:.16, tis:'fascia', dir:90}, {k:'rec', n:'Rectus abdominis and lateral muscles', t:.9, tis:'muscle', dir:0}, {k:'peri', n:'Posterior sheath and peritoneum', t:.14, tis:'peri'}]; },
    pfann:function () { return [L.skin(.22), L.fat(1.4), {k:'ars', n:'Anterior rectus sheath', t:.16, tis:'fascia', dir:90}, {k:'rec', n:'Rectus muscles, parted in the midline', t:.7, tis:'muscle', dir:0}, {k:'peri', n:'Peritoneum', t:.12, tis:'peri'}]; },
    flank:function () { return [L.skin(.22), L.fat(1.3), {k:'mus', n:'External oblique, internal oblique and transversus', t:1.2, tis:'muscle', dir:40}, {k:'tf', n:'Transversalis fascia', t:.12, tis:'fascia'}]; },
    sternum:function () { return [L.skin(.22), L.fat(.7, 'Subcutaneous fat and presternal fascia'), {k:'bone', n:'Sternum', t:1.1, tis:'bone', wall:'marrow'}, {k:'pcd', n:'Thymic fat and pericardium', t:.2, tis:'peri'}]; },
    thoracotomy:function () { return [L.skin(.22), L.fat(.9), {k:'mus', n:'Latissimus dorsi and serratus anterior', t:1, tis:'muscle', dir:60}, {k:'ic', n:'Intercostal muscles, along the top of the lower rib', t:.8, tis:'muscle', dir:20}, {k:'pl', n:'Parietal pleura', t:.1, tis:'pleura'}]; },
    limb:function (fat, mus, o) { o = o || {}; var a = [L.skin(.2), L.fat(fat || .8), {k:'fas', n:o.fas || 'Deep fascia', t:.12, tis:'fascia', dir:o.dir || 0}]; if (mus) a.push({k:'mus', n:o.mus || 'Muscle', t:mus, tis:'muscle', dir:o.dir || 0}); return a; }
  };
  var tone = {a:['#e0b096', '#d6a48a'], b:['#c98f72', '#be8568'], c:['#8e5b40', '#845238'], d:['#5f3a28', '#563322'], e:['#d2a07c', '#c89672']};
  window.STONE = tone;
  // steps every operation shares; text is written for the operation through the arguments
  var S = window.SSTEP = {
    room:function (d, w, o) { return Object.assign({t:'Position and time-out', d:d, w:w, cam:'room', a:[], dur:5, ph:'Set up'}, o); },
    drape:function (d, o) { return Object.assign({t:'Prep and drape', d:d, w:'Alcohol-based prep has to dry for at least 3 minutes, longer on hair, before drapes go on. Pooled wet prep under a drape is a fire risk once cautery starts.', cam:'field', a:[['drape', 1, .1, .8]], dur:5, i:'sponge', ph:'Set up'}, o); },
    skin:function (d, w, o) { o = o || {}; return Object.assign({t:'Skin incision', d:d, w:w, cam:'field', i:'scalpel', ph:'Open', a:[['cut.skin', 1, .15, .78], ['op.skin', o.op || .14, .78, 1]], u:[['scalpel', 'cut:skin', .15, .78]], lb:[['Skin', 'L:skin']], dur:7}, o); },
    layer:function (k, t, d, w, o) { o = o || {}; var acts = [['cut.' + k, 1, .12, .72], ['op.' + k, o.op || .18, .6, 1]]; (o.up || []).forEach(function (x) { acts.push(['op.' + x[0], x[1], .3, 1]); }); if (o.more) acts = acts.concat(o.more); return Object.assign({t:t, d:d, w:w, cam:o.cam || 'field', i:o.i || 'bovie', ph:'Open', a:acts, u:[[o.i || 'bovie', 'cut:' + k, .12, .72, o.uo || {}]].concat(o.u2 || []), lb:[[o.lbn || null, 'L:' + k]].concat(o.lb2 || []), dur:7}, o.x || {}); },
    close:function (layers, d, w, o) { o = o || {}; var a = []; layers.forEach(function (k, i) { var n = layers.length, b0 = i / n * .75, b1 = b0 + .75 / n; a.push(['op.' + k, 0, b0, b1]); }); return Object.assign({t:'Close', d:d, w:w, cam:'field', i:'needle', ph:'Close', a:a.concat(o.more || []), u:[['needle', {inc:layers[layers.length - 1]}, .1, .7, {st:12}], ['forceps', {inc:layers[layers.length - 1], t:.8}, .1, .7, {d:[-.6, -.6, 1]}]], dur:8}, o); },
    after:function (d, w, o) { return Object.assign({t:'After the operation', d:d, w:w, cam:'field', a:[], ph:'After', dur:5}, o); }
  };
  // laparoscopy: field, trocars and the shared first steps
  window.LAPF = function (o) { return Object.assign({c:[0,97,0], L:25, T:12, m:2, open:1, deep:16}, o); };
  window.LAPL = function () { return [{k:'skin', n:'Skin', t:.25, tis:'skin'}, {k:'fat', n:'Subcutaneous fat', t:1, tis:'fat'}]; };
  window.TRO = function (ports, sizes) { var o = {}; ports.forEach(function (p, i) { o['t_' + p] = {ty:'tool', k:'trocar', at:{port:p}, d:[0, 0, 1], port:1, soft:0, sc:(sizes && sizes[i]) || .8, nm:p === 'cam' ? 'Camera port' : 'Working port'}; }); return o; };
  S.air = function (d, w, ports, o) { return Object.assign({t:'Ports and pneumoperitoneum', d:d, w:w, i:'trocar', ph:'Open', cam:{b:'side', el:34, az:-30, d:62}, a:[['insuf', 1, .05, .55]].concat(ports.map(function (p, i) { return ['t_' + p, 1, .5 + i * .08, .66 + i * .08]; })), u:[['scalpel', {pts:[{port:'cam'}, {port:'cam'}]}, .01, .1, {still:1}]].slice(0, 0), dur:8}, o); };
  S.lapclose = function (d, w, ports, o) { return Object.assign({t:'Let the gas out and close', d:d, w:w, i:'needle', ph:'Close', cam:{b:'side', el:40, az:-25, d:60}, a:ports.map(function (p, i) { return ['t_' + p, 0, .05 + i * .06, .2 + i * .06]; }).concat([['insuf', 0, .45, .9]]), dur:7}, o); };
  window.OP = function (o) { window.SURG_OPS.push(o); };
})();
