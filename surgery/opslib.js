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
    thoracotomy:function (nm) { return [L.skin(.22), L.fat(.9), {k:'mus', n:nm || 'Latissimus dorsi and serratus anterior', t:1, tis:'muscle', dir:60}, {k:'ic', n:'Intercostal muscles, along the top of the lower rib', t:.8, tis:'muscle', dir:20}, {k:'pl', n:'Parietal pleura', t:.1, tis:'pleura'}]; },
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
  S.lapclose = function (d, w, ports, o) { return Object.assign({t:'Let the gas out and close', d:d, w:w, i:'needle', ph:'Close', cam:{b:'side', el:40, az:-25, d:60}, a:ports.map(function (p, i) { return ['t_' + p, 0, .05 + i * .06, .2 + i * .06]; }).concat([['insuf', 0, .45, .9], ['pcut', 1, .9, .92]]), lb:[['Closed port cuts', {port:'cam'}]], dur:7}, o); };
  // more of the real anatomy around each field: named arteries, veins and nerves from the body's own center lines.
  // They are added to an operation unless it already draws that line itself. Only fixed structures: lines do not follow organs that are moved.
  var PLV = 'ut_R ut_L iia_R iia_L eia_R eia_L eiv_R eiv_L iepi_R iepi_L obt_R obt_L svesa_R svesa_L gona_R gona_L gonv_R gonv_L', PLN = 'n_obt_R n_obt_L n_gf_R n_gf_L p_shp n_hyp_R n_hyp_L',
    NKV = 'stha_R stha_L itha_R itha_L cca_R cca_L ij_R ij_L ej_R ej_L ajv_R ajv_L sthv_R sthv_L eca_R ling_R fac_R', NKN = 'cn10_R cn10_L cn10_rl_R cn10_rl_L cn10_sle_R cn10_sle_L cn12_R n_ansa_s_R n_ansa_i_R n_phr_R n_phr_L symp_R',
    CHV = 'ita_R ita_L azygos brona_R brona_L', CHN = 'n_phr_R n_phr_L cn10_R cn10_L cn10_rl_L',
    X = {rhemi:['gona_R gonv_R', ''], hartmann:['gona_L gonv_L iia_L eia_L', 'p_shp n_hyp_L'], openappy:['dcia_R', 'n_iin_R n_ihy_R'],
      aaa:['ima ra_R ra_L rv_R rv_L gona_R gona_L gonv_L luma2_R luma2_L luma3_R luma3_L luma4_R luma4_L lumv3_L iia_R iia_L', 'p_shp n_hyp_R n_hyp_L symp_L'], nephrectomy:['adrv_L gona_L gonv_L luma2_L lumv2_L ima iphr_L sma', 'n_ihy_L n_iin_L n_gf_L'],
      hyster:[PLV, PLN], csection:[PLV, 'n_iin_R n_iin_L n_ihy_R n_ihy_L'], kidtx:['iia_R iepi_R dcia_R gona_R gonv_R obt_R svesa_R', 'n_gf_R n_lfcn_R n_fem_R n_obt_R'],
      thyroid:[NKV, NKN], trach:['itha_R itha_L ajv_R ajv_L cca_R cca_L ij_R ij_L bct', 'cn10_rl_R cn10_rl_L cn10_R cn10_L'], cric:['stha_R stha_L ajv_R ajv_L cca_R cca_L', 'cn10_sle_R cn10_sle_L cn10_rl_R cn10_rl_L'], cea:['stha_R ling_R fac_R occa_R apha_R facv_R ej_R', 'cn10_sle_R n_ansa_i_R cn7_marginal_R cn7_cervical_R n_ga_R symp_R'], acdf:['stha_R itha_R cca_R ij_R vert_R vert_L', 'cn10_R cn10_rl_R cn10_sle_R symp_R n_ansa_s_R'],
      cabg:['ita_R azygos', CHN], avr:[CHV, CHN],
      tha:['sglut_R iglut_R', 'n_sgl_R n_igl_R n_pfc_R n_fem_R n_obt_R n_qf_R n_oi_R n_pir_R'], tka:['slg_R smg_R ilg_R img_R mgen_R dgen_R pop_R popv_R gsv_R', 'n_tib_R n_cfn_R n_saph_R n_ipb_R'],
      fasc:['ata_R pta_R pera_R atv_R ptv_R gsv_R ssv_R', 'n_dfn_R n_sfn_R n_tib_R n_sur_R n_saph_R n_cfn_R'], embol:['lcfa_R mcfa_R sepi_R scia_R epud_R iepi_R dcia_R', 'n_lfcn_R n_gf_f_R n_saph_R'], ctr:['rad_R dpa_arch_R dig2_R dig3_R dig4_R', 'n_pdig_m_1_R n_pdig_m_2_R n_pdig_m_3_R n_mpcb_R n_udb_R'],
      disc:['luma4_R luma4_L lumv3_R lumv3_L', 'sn_L4_R sn_L5_R sn_S1_R sn_L4_L sn_L5_L mbr_L4_R mbr_L5_R']};
  window.OP = function (o) { var x = X[o.id]; if (x) { var used = {}, add = function (obj, keys, nerve) { for (var k in obj) { var v = obj[k]; used[Array.isArray(v) ? v[0] : v] = 1; } keys.split(' ').forEach(function (k) { if (k && !used[k]) { used[k] = 1; obj['x_' + k] = nerve ? [k, 'nerve', {}] : [k, null, {}]; } }); };
      o.ves = o.ves || {}; o.nerves = o.nerves || {}; add(o.ves, x[0], 0); add(o.nerves, x[1], 1); }
    window.SURG_OPS.push(o); };
})();
