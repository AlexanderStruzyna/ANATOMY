// Template for real-structure scenes that follow one of three patterns (engine: mol3dreal.js):
//   gpcr    : receptor (part 0, with its ligand), Gα (part 1), Gβγ (part 2): the ligand binds, the G protein splits
//   channel : ions stream through the pore (o.ions), agonists (o.agonists) sit in their sites, a drug blocks or boosts
//   enzyme  : substrate dots reach the active site and leave as product; the drug sits in the site and stops it
// Each step has a role: meet | inside | act | flow | drug | zoom | zoomdrug | bed. Texts come from the scene data.
import {realScene, ION, win, clamp} from './mol3dreal.js?v=1030';
export {ION};
const over = (c, o, dy) => o && o.visible ? o.position.clone().add(c.V(0, dy, 0)) : null;

export function drugScene(o) {
  const roles = o.steps.map(s => s.role), idx = r => roles.map((x, i) => x === r ? i : -1).filter(i => i >= 0), mem = o.membrane !== false;
  const R = {meet: idx('meet'), inside: idx('inside'), act: idx('act'), flow: idx('flow'), drug: idx('drug'), bed: idx('bed')};
  const far = o.far ?? 230, at = o.at ?? [0, mem ? -10 : 0, 0], near = o.near ?? 120, focus = o.focus;   // focus: where the pocket is (filled from the ligand at setup)
  const camFar = {pos: [far * .62, 10, far * .9], at}, steps = o.steps.map((s, i) => {
    const b = {t: s.t, d: s.d, cl: s.cl, dur: s.dur ?? 18, cap: s.cap, ph: s.ph, cyc: s.cyc, hl: s.hl};
    if (s.role === 'meet') return {...b, atoms: true, spin: true, loop: 0, cam: s.cam || camFar};
    if (s.role === 'inside') return {...b, xr: true, loop: 0, cam: s.cam || {pos: [near * .6, 20, near * .85], at: s.at || at}, cap: s.cap || (x => x ? 'See-through view: the ribbon is the protein chain. Sticks are the amino acids lining the pocket; the labeled ones touch the ' + (o.ligName || 'ligand') + '.' : 'Tap <b>🔬 See inside</b> to look through the surface.')};
    if (s.role === 'zoom') return {...b, zoom: 'cell', loop: 0, cam: {pos: [70, 45, 440], at: [0, -8, 0]}};
    if (s.role === 'zoomdrug') return {...b, zoom: 'cell', drug: true, loop: 0, cam: {pos: [70, 45, 440], at: [0, -8, 0]}};
    if (s.role === 'bed') return {...b, xr: true, spin: true, loop: 0, cam: s.cam || {pos: [near * .25, near * .75, near * .7], at: s.at || at}};
    return {...b, spin: s.spin, loop: s.loop ?? 14, cam: s.cam || {pos: [far * .45, 25, far * .68], at}, xr: s.xr};
  });
  const lab = [];
  (o.partLabels || []).forEach(([t, a, p, ss]) => lab.push({t, a, p: p || 0, s: ss || R.meet}));
  if (mem) { lab.push({t: o.outside || 'Outside the cell', at: [-far * .5, 58, 40], s: [...R.meet, ...R.act, ...R.flow, ...R.drug]}); lab.push({t: o.inside || 'Inside the cell', at: [-far * .5, -70, 40], s: [...R.meet, ...R.act, ...R.flow, ...R.drug]}); }
  if (o.ligName) lab.push({t: o.ligName, at: (c, S) => over(c, S.lig, 6), s: o.steps.map((s, i) => i).filter(i => !['zoom', 'zoomdrug'].includes(roles[i]) && roles[i] !== 'inside')});
  (o.agonists || []).forEach((a, k) => lab.push({t: a.name, at: (c, S) => over(c, S.ag[k], 4), s: [...R.act, ...R.flow, ...R.drug]}));
  if (o.ions) lab.push({t: o.ions.name, at: (c, S) => over(c, S.ions[0], 3.5), s: [...R.flow, ...R.drug]});
  if (o.substrate) lab.push({t: o.substrate.name, at: (c, S) => over(c, S.sub[0], 4), s: [...R.act, ...R.drug]});
  if (o.kind === 'gpcr') lab.push({t: o.gname || 'Gα', a: o.gname, p: 1, s: [...R.meet, ...R.act]}, {t: 'Gβγ', a: 'Gβ', p: 2, s: R.meet});
  const keyres = {...(o.keyres || {})};
  return realScene({id: o.id, title: o.title, file: o.file || o.id, v: 250, scale: o.scale, cam: camFar, rainbow: o.rainbow || [], membrane: mem, env: o.env || [], labels: [...lab, ...(o.labels || [])], keyres, cell: o.cell, about: o.about, steps, autoKeyLabels: R.inside,
    setup(c) {
      const S = {ag: [], ions: [], sub: []}, info = c.info;
      if (info.ligands.lig) { S.lig = c.stick(c.lig('lig'), o.ligScale ?? 1.3, {carbon: 0xffd166}); S.l0 = S.lig.position.clone(); }
      if (info.ligands.lig2) S.lig2 = c.stick(c.lig('lig2'), o.ligScale ?? 1.3, {carbon: 0xffd166});
      (o.agonists || []).forEach(a => { const g = c.stick(c.lig(a.key), 1.4, {carbon: a.col ?? 0x7fe0ff}); g.userData.p0 = g.position.clone(); S.ag.push(g); });
      (o.extra || []).forEach(k => { if (info.ligands[k]) c.stick(c.lig(k), 1.1, {carbon: 0xd05050, top: false}); });
      if (o.ions) { for (let i = 0; i < (o.ions.n ?? 7); i++) S.ions.push(c.ion(o.ions.r ?? 2.3, o.ions.col)); const p = o.ions.at === 'lig' && S.l0 ? S.l0 : c.V(...(o.ions.at || [0, 0, 0])); S.px = p.x; S.pz = p.z; }
      if (o.substrate) for (let i = 0; i < 5; i++) { const m = c.ion(o.substrate.r ?? 2.6, o.substrate.col); S.sub.push(m); }
      if (o.kind === 'gpcr') { S.ga = c.part(1); S.gbg = c.part(2); }
      S.site = o.site ? c.site(o.site) : S.l0 ? S.l0.clone() : c.V(0, 0, 0);
      return S;
    },
    tick(c, S, {u, step, tt, t}) {
      const V = c.V, role = roles[step], drugOn = o.ligAlways || ['drug', 'bed', 'inside', 'meet'].includes(role) || (o.ligIsAgonist && role !== 'act');
      // the main ligand: flies in on its step, otherwise sits in its pocket (or is absent)
      if (S.lig) { const fly = (role === 'drug' && !o.ligIsAgonist) || (role === 'act' && o.ligIsAgonist), k = fly ? (role === 'act' ? win(u, 0, .2) : win(tt, .5, 5)) : 1; S.lig.visible = !!(drugOn || fly);
        S.lig.position.copy(S.l0.clone().add(V(...(o.from || [18, 70, 28])).multiplyScalar(1 - k))); S.lig.rotation.set((1 - k) * 2.5, (1 - k) * 3, 0); if (S.lig2) S.lig2.visible = S.lig.visible && k > .98; }
      // agonists (GABA, glutamate, glycine…): present on act, flow and drug steps
      S.ag.forEach((g, i) => { const on = role === 'act' || role === 'flow' || role === 'drug' || role === 'bed', k = role === 'act' ? win(u, .02 + i * .04, .2 + i * .04) : 1; g.visible = on; g.position.copy(g.userData.p0.clone().add(V(20 - i * 12, 60, 26).multiplyScalar(1 - k))); });
      // G protein: docked, splitting after the ligand binds
      if (S.ga) { const live = role === 'act', sp = live ? win(u, .5, .72) - win(u, .88, .99) : 0; S.ga.position.set(42 * sp, -10 * sp, 26 * sp); S.ga.rotation.set(0, .3 * sp, -.12 * sp); S.gbg.position.set(-32 * sp, -8 * sp, -22 * sp); }
      // ions through the pore
      if (o.ions) { const I = o.ions, flowing = role === 'flow' || role === 'drug' || (role === 'act' && o.kind === 'channel'), mode = role === 'drug' ? (I.drug || 'block') : 'flow', dir = I.dir === 'out' ? -1 : 1;
        S.ions.forEach((g, i) => { if (!flowing) { g.visible = false; return; } const n = S.ions.length, sp = mode === 'boost' ? 1.8 : 1, k = ((u * sp * (I.speed ?? 2)) + i / n) % 1, a = i * 2.4, top = I.top ?? 70, bot = I.bot ?? -70, gate = role === 'act' ? win(u, .25, .4) : 1;
          const path = [V(S.px + Math.cos(a) * 30, dir * top, S.pz + Math.sin(a) * 30), V(S.px + Math.cos(a) * 6, dir * (I.mouth ?? 26), S.pz + Math.sin(a) * 6), V(S.px, dir * 8, S.pz), V(S.px, -dir * 14, S.pz), V(S.px + Math.cos(a) * 12, dir * bot * .6, S.pz + Math.sin(a) * 12), V(S.px + Math.cos(a) * 34, dir * bot, S.pz + Math.sin(a) * 34)];
          g.visible = true; if (mode === 'block' || gate < .5) { const q = c.along(path.slice(0, 2), Math.min(1, k * 1.6)); g.position.copy(q).add(V(Math.sin(t * 3 + i) * 1.5, Math.abs(Math.sin(t * 2 + i)) * 4 * dir, 0)); } else g.position.copy(c.along(path, k)); }); }
      // enzyme: substrate in, product out (stopped when the drug is in the site)
      if (o.substrate) { const on = role === 'act' || role === 'drug', blocked = role === 'drug' && tt > 4;
        S.sub.forEach((m, i) => { m.visible = on; if (!on) return; const k = (u * 1.5 + i / S.sub.length) % 1, a = i * 1.9, far2 = V(S.site.x + Math.cos(a) * 55, S.site.y + 45 + i * 4, S.site.z + 40 + Math.sin(a) * 30), outp = V(S.site.x - Math.cos(a) * 50, S.site.y - 40, S.site.z + 45);
          if (blocked) { m.position.copy(far2.clone().lerp(S.site, .55 + .1 * Math.sin(t * 2 + i))); m.material.color.setHex(o.substrate.col); m.material.emissive.setHex(o.substrate.col); return; }
          const p = k < .5 ? far2.clone().lerp(S.site, win(k, 0, .45)) : S.site.clone().lerp(outp, win(k, .55, 1)), col = k < .5 ? o.substrate.col : (o.substrate.col2 ?? 0x9cf07a); m.position.copy(p); m.material.color.setHex(col); m.material.emissive.setHex(col); }); }
      o.tick?.(c, S, {u, step, tt, t, role});
    }});
}
