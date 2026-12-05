/* ===== arteries.js: the rest of the arterial tree (loaded right after the anatomy script, before the scene is built).
   Adds, on both sides: common carotid and bifurcation, cervical ICA (C1), external carotid with the maxillary,
   middle meningeal and superficial temporal arteries, vertebral V2 and V3, anterior and posterior spinal arteries,
   labyrinthine artery, anterior choroidal artery and its capsular perforators, recurrent artery of Heubner,
   medial lenticulostriates, superior hypophyseal artery, tuberothalamic (polar) artery, medial and lateral posterior
   choroidal arteries, ACA medial orbitofrontal, frontopolar and precuneal branches.
   Coordinates are in the procedural anatomy space (cm, +x patient left, +y up, +z front); the build step warps them
   onto the real brain mesh like every other vessel. Every new artery is a normal vessel edge, so it is tappable,
   searchable, shows flow, and goes dark when the vessel feeding it is blocked. ===== */
(()=>{
 const ext=[],post=[];
 const add=o=>{const e=mkE(Object.assign({r:0.03},o));if(o.ext)ext.push(e.id);if(o.post)post.push(e.id);return e};
 const at=(id,t)=>EI[id].curve.getPointAt(t).clone();
 for(const[S,s]of SIDES){const q=p=>M(s,p),Sd=SN[S],X=(n,p)=>nd(S+n,p[0]*s,p[1],p[2]);
  /* ---- neck: common carotid, bifurcation, cervical ICA, external carotid ---- */
  X('CCA0',[2.15,-13.1,1.7]);X('BIF',[2.05,-12.2,1.45]);X('ECAT',[3.3,-9.2,0.9]);
  add({id:S+'_CCA',a:S+'CCA0',b:S+'BIF',r:0.24,ext:1,label:Sd+' common carotid artery (top, at the bifurcation)',pts:[N[S+'CCA0'],q([2.1,-12.65,1.6]),N[S+'BIF']]});
  add({id:S+'_ICAc',a:S+'BIF',b:S+'ICA0',r:0.21,label:Sd+' ICA cervical segment (C1)',pts:[N[S+'BIF'],q([2.15,-11.6,1.05]),q([1.95,-10.9,1.08]),N[S+'ICA0']]});
  add({id:S+'_ECA',a:S+'BIF',b:S+'ECAT',r:0.15,ext:1,label:Sd+' external carotid artery',pts:[N[S+'BIF'],q([2.3,-11.6,1.95]),q([2.7,-10.7,1.65]),q([3.05,-9.9,1.15]),N[S+'ECAT']]});
  add({id:S+'_MAX',a:S+'ECAT',b:S+'MAX$',r:0.09,ext:1,parent:S+'_ECA',label:Sd+' maxillary artery (ECA)',pts:[N[S+'ECAT'],q([3.15,-8.95,1.5]),q([2.85,-8.7,2.25]),q([2.45,-8.5,3.05]),q([2.1,-8.3,3.6])]});
  /* middle meningeal: up through the foramen spinosum, then in the dura on the inner skull */
  const mmA=surfPath(s,[[-3.5,1.2,1],[-1.6,2.3,1],[0.6,2.35,1],[2.7,1.9,1],[3.9,1.4,1]],0.32,6);
  const mmP=surfPath(s,[[-3.3,0.3,1],[-2.5,-1.5,1],[-1.0,-3.3,1],[0.6,-4.7,1],[1.8,-5.6,1]],0.32,6);
  const mmS=mmA[0].clone().lerp(mmP[0],0.5);
  const mm=add({id:S+'_MMA',a:S+'ECAT',b:S+'MMA',r:0.06,ext:1,parent:S+'_MAX',label:Sd+' middle meningeal artery (through the foramen spinosum)',pts:[q([3.05,-8.85,1.75]),q([2.95,-7.2,1.15]),q([2.9,-5.6,0.75]),q([3.7,-4.9,0.85]),mmS]});
  add({id:S+'_MMAa',a:S+'MMA',b:S+'MMAa$',r:0.045,ext:1,parent:S+'_MMA',label:Sd+' middle meningeal artery, frontal (anterior) branch',pts:[mmS,...mmA]});
  add({id:S+'_MMAp',a:S+'MMA',b:S+'MMAp$',r:0.045,ext:1,parent:S+'_MMA',label:Sd+' middle meningeal artery, parietal (posterior) branch',pts:[mmS,...mmP]});
  add({id:S+'_STA',a:S+'ECAT',b:S+'STA$',r:0.07,ext:1,parent:S+'_ECA',label:Sd+' superficial temporal artery (ECA, in front of the ear)',pts:[N[S+'ECAT'],q([4.3,-8.6,0.75]),q([5.9,-7.4,0.55]),q([6.9,-5.6,0.45]),q([7.25,-3.8,0.5]),q([7.3,-2.6,0.9])]});
  /* ---- vertebral V2 and V3 below the existing intracranial vertebral ---- */
  X('VA2b',[2.35,-12.9,-0.42]);X('VA2t',[2.38,-11.0,-0.6]);
  add({id:S+'_VA2',a:S+'VA2b',b:S+'VA2t',r:0.16,post:1,label:Sd+' vertebral artery V2 (through the C6 to C2 transverse foramina)',pts:[N[S+'VA2b'],q([2.4,-12.3,-0.47]),q([2.38,-11.6,-0.54]),N[S+'VA2t']]});
  add({id:S+'_VA3',a:S+'VA2t',b:S+'VA0',r:0.155,post:1,label:Sd+' vertebral artery V3 (loop over the atlas, C1)',pts:[N[S+'VA2t'],q([2.75,-10.6,-0.72]),q([2.9,-10.28,-1.25]),q([2.45,-10.45,-2.15]),q([1.7,-10.45,-2.2]),N[S+'VA0']]});
  EI[S+'_VAp'].label=Sd+' vertebral artery V4 (intradural, before PICA)';
  EI[S+'_ICAt'].label=Sd+' ICA communicating segment (C7) and terminus';
  /* ---- posterior circulation small arteries ---- */
  add({id:S+'_ASAr',a:S+'VAP',b:'ASAJ',r:0.025,post:1,parent:S+'_VAd',label:Sd+' root of the anterior spinal artery (from V4)',pts:[at(S+'_VAd',0.35),q([0.3,-7.25,-0.98]),V(0,-7.5,-1.08)]});
  add({id:S+'_PSA',a:S+'VAP',b:S+'PSA$',r:0.025,post:1,parent:S+'_PICA',label:Sd+' posterior spinal artery',pts:[at(S+'_PICA',0.12),q([0.95,-8.0,-2.55]),q([0.62,-8.9,-2.95]),q([0.5,-9.9,-3.05]),q([0.45,-10.8,-3.05])]});
  add({id:S+'_LABY',a:'BAM',b:S+'LABa$',r:0.022,post:1,parent:S+'_AICA',label:Sd+' labyrinthine (internal auditory) artery',pts:[at(S+'_AICA',0.45),q([2.75,-5.05,-1.0]),q([3.35,-4.9,-0.85])]});
  add({id:S+'_mPCh',a:S+'P1E',b:S+'mPCh$',r:0.026,post:1,parent:S+'_P2',label:Sd+' medial posterior choroidal artery (PCA)',pts:[at(S+'_P2',0.18),q([1.2,-2.55,-1.55]),q([0.62,-1.45,-2.35]),q([0.28,0.15,-2.35]),q([0.26,0.8,-1.0]),q([0.3,0.95,0.5])]});
  add({id:S+'_lPCh',a:S+'P1E',b:S+'lPCh$',r:0.026,post:1,parent:S+'_P2',label:Sd+' lateral posterior choroidal artery (PCA)',pts:[at(S+'_P2',0.62),q([2.55,-2.0,-2.3]),q([2.85,-1.1,-2.5]),q([2.95,-0.3,-2.95])]});
  /* ---- anterior circulation small arteries ---- */
  add({id:S+'_AChA',a:S+'ICAPC',b:S+'AChA$',r:0.032,parent:S+'_ICAt',label:Sd+' anterior choroidal artery',pts:[at(S+'_ICAt',0.3),q([1.8,-3.0,1.05]),q([2.2,-2.75,0.05]),q([2.55,-2.35,-0.85]),q([2.85,-1.95,-1.45])]});
  add({id:S+'_AChc',a:S+'ICAPC',b:S+'AChc$',r:0.022,parent:S+'_AChA',label:Sd+' anterior choroidal perforators (posterior limb of the internal capsule)',pts:[q([2.2,-2.75,0.05]),q([2.25,-1.95,-0.15]),q([2.35,-0.9,-0.4])]});
  add({id:S+'_HEU',a:S+'AC',b:S+'HEU$',r:0.028,parent:S+'_A2',label:Sd+' recurrent artery of Heubner',pts:[at(S+'_A2',0.06),q([0.75,-2.32,2.95]),q([1.55,-2.2,2.55]),q([2.15,-2.0,2.05]),q([2.4,-1.35,1.8]),q([2.45,-0.7,1.75])]});
  [[0.35,[1.2,-1.95,1.9],[1.3,-1.25,1.8]],[0.7,[0.75,-1.95,2.4],[0.85,-1.35,2.3]]].forEach(([t,p1,p2],i)=>
   add({id:S+'_mlsa'+i,a:S+'ICAT',b:S+'mlsa'+i+'$',r:0.02,parent:S+'_A1',label:Sd+' medial lenticulostriate arteries (A1)',pts:[at(S+'_A1',t),q(p1),q(p2)]}));
  add({id:S+'_SHA',a:S+'ICA0',b:S+'SHA$',r:0.02,parent:S+'_ICA',label:Sd+' superior hypophyseal artery',pts:[at(S+'_ICA',0.9),q([0.85,-3.55,2.45]),q([0.25,-3.5,2.3])]});
  add({id:S+'_TTh',a:S+'ICAPC',b:S+'TTh$',r:0.022,parent:S+'_PCom',label:Sd+' tuberothalamic (polar) artery (from the PCom)',pts:[at(S+'_PCom',0.45),q([1.05,-2.4,0.65]),q([0.7,-1.3,0.45]),q([0.55,-0.5,0.3])]});
  /* ACA medial surface branches */
  const orb=surfPath(s,[[-1.55,3.9,-1],[-1.4,5.2,-1],[-0.95,6.3,-1]],0.08,6);
  add({id:S+'_aOrb',a:S+'AC',b:S+'aOrb$',r:0.045,parent:S+'_A2',label:Sd+' medial orbitofrontal artery (ACA)',pts:[at(S+'_A2',0.15),...orb],vor:orb});
  const fp=surfPath(s,[[-0.4,5.0,-1],[0.5,6.3,-1],[1.6,7.1,-1]],0.08,6);
  add({id:S+'_aFP',a:S+'AC',b:S+'aFP$',r:0.05,parent:S+'_A2',label:Sd+' frontopolar artery (ACA)',pts:[at(S+'_A2',0.55),...fp],vor:fp});
  const pre=surfPath(s,[[2.3,-3.7,-1],[3.3,-4.2,-1],[4.0,-4.7,-1]],0.08,6);
  add({id:S+'_aPrec',a:S+'GEN',b:S+'aPrec$',r:0.045,parent:S+'_peri',label:Sd+' precuneal artery (ACA, end of the pericallosal)',pts:[at(S+'_peri',0.9),...pre],vor:pre});
 }
 nd('ASAJ',0,-7.5,-1.08);
 add({id:'ASA',a:'ASAJ',b:'ASA$',r:0.035,side:'M',post:1,label:'Anterior spinal artery',pts:[V(0,-7.5,-1.08),V(0,-8.35,-1.42),V(0,-9.4,-1.78),V(0,-10.6,-2.02)]});
 window.ART2={ext:new Set(ext),post:new Set(post)};
})();
/* where each ICA segment starts and ends along the existing internal carotid vessel (arc-length fraction, measured before the warp) */
(()=>{const e=EI.L_ICA,c=e.curve,n=400,P=[];for(let i=0;i<=n;i++)P.push(c.getPointAt(i/n));
 const up=y=>{for(let i=0;i<=n;i++)if(P[i].y>=y)return i/n;return 1};
 let zi=0;P.forEach((p,i)=>{if(p.z>P[zi].z)zi=i});
 const oph=V(1.4,-3.85,2.85);let oi=0;P.forEach((p,i)=>{if(p.distanceTo(oph)<P[oi].distanceTo(oph))oi=i});
 const c4=Math.min(oi/n-0.02,zi/n+0.05);
 ART2.icaT=[0,up(-8.0),up(-5.8),up(-5.1),c4,oi/n,1]})();
