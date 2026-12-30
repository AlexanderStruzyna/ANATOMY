/* ===== structs.js: structures that were missing from the brain model (2026-12-06).
   Adds tappable 3D parts with info cards, all findable in the Anatomy finder and the top search:
   - deep grey and white matter (insula, claustrum, capsules, hypothalamus, subthalamic nucleus, nucleus accumbens,
     commissures, habenula, medial geniculate, corona radiata, centrum semiovale, periventricular white matter, Heschl gyrus)
   - brainstem and cerebellar nuclei and tracts (red nucleus, substantia nigra, periaqueductal grey, locus coeruleus,
     olives, pyramids, dentate nuclei, superior and inferior cerebellar peduncles)
   - choroid plexus, foramina of Monro, interthalamic adhesion
   - cisterns, fissures and CSF spaces (interhemispheric and Sylvian fissures, suprasellar, interpeduncular, ambient,
     quadrigeminal, prepontine, cerebellopontine angle cisterns, cisterna magna)
   - imaging report locations (parafalcine, paratentorial, cranial fossae, posterior fossa, sella, clivus, petrous ridge)
   Positions are in world coordinates (x = patient left, y = up, z = anterior), placed next to the existing parts.
   Two new layers: "Cisterns and fissures" and "Imaging report locations" (off until used). ===== */
(()=>{
if(typeof G==='undefined'||typeof XE==='undefined'||typeof THREE==='undefined')return;
const W=(x,y,z)=>new THREE.Vector3(x,y,z);
const SD=[['L',1,'Left'],['R',-1,'Right']];
G.cis=new THREE.Group();G.zone=new THREE.Group();G.cis.visible=false;G.zone.visible=false;
(G.cortex.parent||G.deep.parent).add(G.cis,G.zone);
if(typeof LAYERS!=='undefined'){LAYERS.push(['cis','Cisterns and fissures',0],['zone','Imaging report locations',0])}
{const lay=document.getElementById('lay');if(lay){for(const[k,l]of[['cis','Cisterns and fissures'],['zone','Imaging report locations']]){const lb=document.createElement('label');lb.innerHTML=`<input type="checkbox" data-l="${k}">${l}`;lay.appendChild(lb);lb.querySelector('input').onchange=e=>{G[k].visible=e.target.checked}}}}

const MATS={};
function mat(col,o){const k=col+JSON.stringify(o||{});if(MATS[k])return MATS[k];
 const base={color:col,roughness:0.55,metalness:0,clippingPlanes:typeof CLIPS!=='undefined'?CLIPS:[]};
 return MATS[k]=new THREE.MeshStandardMaterial(Object.assign(base,o||{}))}
const CSF=()=>mat(0x4fb3ea,{transparent:true,opacity:0.42,depthWrite:false,emissive:0x061a2a,side:THREE.DoubleSide});
const ZONE=()=>mat(0xffc24d,{transparent:true,opacity:0.34,depthWrite:false,emissive:0x2a1a00,side:THREE.DoubleSide});
const WM=()=>mat(0xd9b3c4,{transparent:true,opacity:0.3,depthWrite:false});
const BONE=()=>mat(0xd9ccb0,{roughness:0.8});
const ADDED=[];
/* the deep shapes now come from a real scan (brainin.bin) and lie lower than the drawn ones did; its landmarks (tools/brain/inside.py) place the small parts among them */
const MK=(typeof BRAIN_IN!=='undefined'&&BRAIN_IN&&BRAIN_IN.marks)||null;const DDY=MK&&MK.thalamus?MK.thalamus[1]+0.10:0;
const MOVES=[[/subthalamic/,'STN'],[/red nucleus/,'RN'],[/substantia nigra/,'SN'],[/locus coeruleus/,'LC'],[/^Hypothalamus/,'HYP'],[/^Anterior commissure/,'AC'],[/^Posterior commissure/,'PC'],[/^Interthalamic/,'MI'],[/accumbens/,'NAcc'],[/habenula/,'HB'],[/medial geniculate/,'MGN'],[/foramen of Monro/,'MON'],[/claustrum/,'CLA'],[/corona radiata/,'CR'],[/centrum semiovale/,'CS'],[/^Choroid plexus of the third/,'CP3']];
function settle(geo,name){if(!MK)return;let key=null;for(const[re,k]of MOVES)if(re.test(name)){key=k;break}
 if(key){const side=/^Left /.test(name)?'_L':/^Right /.test(name)?'_R':'';const p=MK[key+side]||MK[key];if(!p)return;geo.computeBoundingBox();const c=geo.boundingBox.getCenter(W(0,0,0));geo.translate(p[0]-c.x,p[1]-c.y,p[2]-c.z);return}
 if(/external capsule|extreme capsule/.test(name)&&DDY)geo.translate(0,DDY,0)}
function add(geo,material,name,info,grp,cat,opt){settle(geo,name);const m=new THREE.Mesh(geo,material);m.userData={name,info,added:true};
 if(opt&&opt.renderOrder)m.renderOrder=opt.renderOrder;grp.add(m);PICK.push(m);ADDED.push(m);
 try{meshEntry(m,cat,Object.assign({inner:true},opt&&opt.x||{}))}catch(e){}
 const e=XE[XE.length-1];if(e&&e.name===name){e.r=Math.max(e.r,3.2);e.lay=grp===G.cis?'cis':grp===G.zone?'zone':grp===G.deep?'deep':null;e.bsIn=!!(opt&&opt.bsIn)}
 return m}
const B=(c,r,o)=>blob(c,r,Object.assign({amp:0.04},o||{}));
const T=(pts,r,o)=>vtube(pts,Array.isArray(r)?(()=>r):r,Object.assign({n:40,r:12},o||{}));
const C_DEEP='Deep nuclei and white matter',C_BS='Brainstem and cerebellar nuclei and tracts',C_CIS='Cisterns, fissures and CSF spaces',C_LOC='Imaging report locations';
for(const c of[C_BS,C_CIS,C_LOC])if(!CATS.includes(c))CATS.push(c);
const byName=n=>PICK.find(m=>m.userData&&m.userData.name===n);

/* ---------- deep grey and white matter ---------- */
for(const[S,s,Sn]of SD){
 add(B(W(s*4.2,-0.35,1.1),[0.2,1.3,2.0],{seed:s*13}),mat(0xc98aa3),Sn+' insula (insular cortex)','Cortex folded deep inside the Sylvian fissure, covered by the frontal, parietal and temporal opercula. Taste, visceral sensation, autonomic control, interoception and speech planning. Supplied by M2 branches running over its surface. Loss of the gray-white "insular ribbon" on CT is one of the earliest signs of MCA infarction; right insular strokes can cause arrhythmias and autonomic instability.',G.deep,C_DEEP);
 add(B(W(s*3.88,-0.3,1.15),[0.055,1.1,1.85],{seed:s*17}),WM(),Sn+' extreme capsule','Thin white matter sheet between the claustrum and the insular cortex. Carries association fibers linking frontal and temporal language areas (part of the ventral language pathway).',G.deep,C_DEEP);
 add(B(W(s*3.72,-0.3,1.2),[0.07,1.15,1.9],{seed:s*19}),mat(0xb97d95),Sn+' claustrum','Thin sheet of gray matter between the external and extreme capsules, lateral to the putamen. Richly connected with almost all of the cortex; thought to help coordinate attention and awareness. Supplied by lenticulostriate and insular branches of the MCA.',G.deep,C_DEEP);
 add(B(W(s*3.56,-0.3,1.2),[0.06,1.2,2.0],{seed:s*23}),WM(),Sn+' external capsule','White matter between the putamen and the claustrum. A common site for hypertensive putaminal hemorrhage to track along; also carries cholinergic and corticostriatal fibers.',G.deep,C_DEEP);
 add(B(W(s*1.25,-1.62,0.6),[0.32,0.14,0.22],{seed:s*29,ry:0.4*s}),mat(0xa86b85),Sn+' subthalamic nucleus','Small lens-shaped nucleus below the thalamus, above the substantia nigra. Part of the basal ganglia "brake" circuit. A small stroke here causes violent flinging movements of the opposite arm and leg (hemiballismus). The main target for deep brain stimulation in Parkinson disease.',G.deep,C_DEEP);
 add(B(W(s*0.95,-1.1,3.45),[0.33,0.28,0.38],{seed:s*31}),mat(0xc7849c),Sn+' nucleus accumbens','Where the head of the caudate meets the putamen, below the frontal horn (ventral striatum). Reward, motivation and addiction circuits; receives dopamine from the ventral tegmental area.',G.deep,C_DEEP);
 add(B(W(s*0.2,-0.45,-1.2),[0.1,0.08,0.12],{seed:s*37}),mat(0xb27a92),Sn+' habenula','Small nucleus on the back of the thalamus beside the pineal gland. Links the forebrain limbic system to the midbrain (reward and aversion). Its calcification is a normal midline landmark on CT, like the pineal.',G.deep,C_DEEP);
 add(B(W(s*1.05,-1.28,-1.18),[0.18,0.15,0.18],{seed:s*41}),mat(0x9e7ad0),Sn+' medial geniculate nucleus','Thalamic relay for hearing, between the inferior colliculus and the primary auditory cortex (Heschl gyrus). Hearing is represented on both sides, so a one-sided lesion rarely causes deafness.',G.deep,C_DEEP);
 add(T([W(s*3.95,-1.75,-0.3),W(s*4.6,-1.9,-0.85),W(s*5.4,-1.95,-1.35)],0.2,{n:20}),mat(0x9e7ad0),Sn+' Heschl gyrus (transverse temporal gyrus, primary auditory cortex)','On the upper surface of the superior temporal gyrus, hidden in the Sylvian fissure. Primary auditory cortex (Brodmann 41 and 42). Wernicke area lies just behind it in the dominant hemisphere. Supplied by the MCA inferior division.',G.deep,C_DEEP);
 add(B(W(s*2.1,2.25,0.6),[0.95,0.75,2.6],{seed:s*43}),WM(),Sn+' corona radiata','Fan of projection fibers spreading from the internal capsule up to the cortex, above the basal ganglia and beside the body of the lateral ventricle. Supplied by deep perforators and the ends of long medullary arteries: a watershed zone, so small vessel disease and internal (deep) border-zone infarcts appear here.',G.deep,C_DEEP);
 add(B(W(s*2.45,3.15,-0.3),[1.15,0.55,2.7],{seed:s*47}),WM(),Sn+' centrum semiovale','Large oval of white matter above the corona radiata and the lateral ventricles on axial slices. A common place for chronic small vessel disease (white matter hyperintensities), internal watershed infarcts in a chain ("string of pearls"), and multiple sclerosis plaques.',G.deep,C_DEEP);
}
add(B(W(0,-1.95,2.5),[0.55,0.55,0.78],{seed:51}),mat(0xd08fa6),'Hypothalamus','Below the thalami, forming the floor and lower walls of the third ventricle, above the pituitary stalk. Controls temperature, thirst, hunger, sleep, the autonomic system and the pituitary (ADH from the supraoptic and paraventricular nuclei). Injury causes central diabetes insipidus or SIADH, central fever and poikilothermia; often affected in severe brain injury and brain death.',G.deep,C_DEEP);
add(T([W(-2.3,-0.95,2.15),W(-1.1,-0.5,2.6),W(0,-0.42,2.72),W(1.1,-0.5,2.6),W(2.3,-0.95,2.15)],0.09,{n:40}),mat(0xe0b0c2),'Anterior commissure','White matter bundle crossing the midline in the front wall of the third ventricle (lamina terminalis), in front of the fornix columns. Joins the temporal lobes and olfactory areas. The AC-PC line is the standard reference plane for axial brain imaging.',G.deep,C_DEEP);
add(T([W(-0.45,-1.15,-1.0),W(0,-1.12,-1.08),W(0.45,-1.15,-1.0)],0.07,{n:12}),mat(0xe0b0c2),'Posterior commissure','Small crossing bundle above the opening of the aqueduct, below the pineal gland. Carries the pupillary light reflex fibers between the pretectal nuclei; lesions here (pineal tumors, hydrocephalus) cause Parinaud syndrome with light-near dissociation.',G.deep,C_DEEP);
add(T([W(-0.32,-0.2,0.7),W(0.32,-0.2,0.7)],0.22,{n:6}),mat(0xc9a3b4),'Interthalamic adhesion (massa intermedia)','Small bridge of gray matter joining the two thalami across the third ventricle. Absent in about 20% of people; enlarged in Chiari II malformation.',G.deep,C_DEEP);

/* ---------- brainstem and cerebellar nuclei ---------- */
for(const[S,s,Sn]of SD){
 add(B(W(s*0.45,-2.2,0.5),[0.24,0.24,0.24],{seed:s*53}),mat(0xc0394f),Sn+' red nucleus','Round nucleus in the midbrain tegmentum, reddish from iron. Relay between the cerebellum (dentate) and the motor system. Lesions cause tremor and ataxia; with the CN III fascicle it gives Benedikt syndrome (same-side CN III palsy, opposite tremor). Decorticate posturing reflects damage above the red nucleus.',G.deep,C_BS,{bsIn:true});
 add(T([W(s*0.55,-2.5,1.4),W(s*1.0,-2.3,1.05),W(s*1.5,-2.0,0.55),W(s*1.8,-1.8,0.1)],0.13,{n:30}),mat(0x2b2230,{roughness:0.7}),Sn+' substantia nigra','Dark, melanin-rich band in the midbrain between the cerebral peduncle and the tegmentum. The pars compacta sends dopamine to the striatum; its loss causes Parkinson disease (rigidity, slowness, rest tremor). Dopamine blockers (haloperidol, metoclopramide) act on this pathway and can cause rigidity or neuroleptic malignant syndrome.',G.deep,C_BS,{bsIn:true});
 add(B(W(s*0.35,-3.45,-0.65),[0.08,0.22,0.08],{seed:s*59}),mat(0x3a5a9a),Sn+' locus coeruleus','Tiny blue-gray nucleus in the upper pons at the floor of the fourth ventricle. Main source of norepinephrine in the brain: arousal, attention and the stress response. Dexmedetomidine sedates by acting on alpha-2 receptors here.',G.deep,C_BS,{bsIn:true});
 add(B(W(s*0.78,-7.52,-0.26),[0.18,0.40,0.16],{seed:s*61,rx:0.85}),mat(0xc98aa0),Sn+' olive (inferior olivary nucleus)','Oval bulge on the side of the upper medulla, between the pyramid and the inferior cerebellar peduncle. Sends climbing fibers to the cerebellum. CN XII exits in front of it and CN IX, X and XI behind it. Lateral medullary (Wallenberg) infarcts lie just behind the olive.',G.deep,C_BS,{bsIn:true});
 add(T([W(s*0.25,-7.12,0.25),W(s*0.24,-7.4,-0.08),W(s*0.23,-7.7,-0.58),W(s*0.21,-8.0,-1.14),W(s*0.19,-8.3,-1.60),W(s*0.16,-8.8,-1.88)],0.12,{n:20}),mat(0xe0b0c2),Sn+' medullary pyramid','Corticospinal tract on the front of the medulla; about 85 to 90% of fibers cross at the pyramidal decussation at the bottom of the medulla. Medial medullary syndrome (vertebral or anterior spinal artery): opposite hemiparesis with same-side tongue weakness (CN XII).',G.deep,C_BS,{bsIn:true});
 add(B(W(s*1.8,-5.8,-3.4),[0.45,0.38,0.55],{seed:s*67}),mat(0xa86b85),Sn+' dentate nucleus','Largest deep cerebellar nucleus, crinkled like a bag, inside each cerebellar hemisphere. Output of the lateral cerebellum to the red nucleus and thalamus via the superior peduncle. Lesions cause same-side limb ataxia and intention tremor. Bright on CT with calcification in some metabolic disorders.',G.deep,C_BS,{bsIn:true});
 add(T([W(s*1.6,-5.2,-2.7),W(s*1.2,-4.0,-2.0),W(s*0.7,-3.0,-1.4),W(s*0.35,-2.4,-0.9)],0.17,{n:24}),mat(0xe0b0c2),Sn+' superior cerebellar peduncle','Main output tract of the cerebellum, from the dentate nucleus up into the midbrain, where it crosses to the opposite red nucleus and thalamus. Forms the side walls of the upper fourth ventricle.',G.deep,C_BS,{bsIn:true});
 add(T([W(s*0.9,-7.0,-0.6),W(s*1.3,-6.2,-1.4),W(s*1.7,-5.6,-2.3)],0.17,{n:20}),mat(0xe0b0c2),Sn+' inferior cerebellar peduncle (restiform body)','Carries input from the spinal cord (spinocerebellar tracts), olive and vestibular nuclei into the cerebellum. Damaged in lateral medullary (PICA) infarction, causing same-side ataxia.',G.deep,C_BS,{bsIn:true});
}
{const aq=byName('Cerebral aqueduct');const c=aq?new THREE.Box3().setFromObject(aq).getCenter(W(0,0,0)):W(0,-2.3,-0.2);
 add(T([W(c.x,c.y+0.8,c.z-0.05),W(c.x,c.y,c.z),W(c.x,c.y-0.8,c.z-0.1)],0.22,{n:16}),mat(0x8e7f92,{transparent:true,opacity:0.5,depthWrite:false}),'Periaqueductal gray','Gray matter around the cerebral aqueduct in the midbrain. Pain control (natural opioids act here), defensive behavior and autonomic responses. Close to the vertical gaze centers and CN III and IV nuclei.',G.deep,C_BS,{bsIn:true})}

/* ---------- choroid plexus, foramina of Monro ---------- */
{const lat=SD.map(([S,s,Sn])=>[S,s,Sn,byName(Sn+' lateral ventricle')]);
 for(const[S,s,Sn,lv]of lat){let c=W(s*2.1,-0.3,-2.6);
  if(lv){lv.updateMatrixWorld(true);const pa=lv.geometry.attributes.position,v=W(0,0,0);let n=0,acc=W(0,0,0);for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(lv.matrixWorld);if(v.z<-1.9&&v.z>-3.4&&v.y>-1.6){acc.add(v);n++}}if(n)c=acc.multiplyScalar(1/n)}
  add(B(c,[0.32,0.28,0.42],{seed:s*71,amp:0.16}),mat(0xc2405a,{roughness:0.4}),Sn+' choroid plexus (glomus in the atrium)','Frond-like vascular tissue that makes CSF (about 500 mL a day). Largest in the atrium (trigone) of each lateral ventricle, where it often calcifies (a normal finding on CT). Supplied by the anterior and posterior choroidal arteries. Bleeding from it causes intraventricular hemorrhage; choroid plexus papilloma can overproduce CSF.',G.vent,'Ventricles and CSF');
  add(T([W(s*0.62,0.45,2.35),W(s*0.3,0.2,2.25),W(s*0.05,0.05,2.15)],0.12,{n:10}),mat(0x4fb3ea,{transparent:true,opacity:0.85,emissive:0x061a2a}),Sn+' foramen of Monro (interventricular foramen)','Opening from each lateral ventricle into the third ventricle, between the fornix and the front of the thalamus. A colloid cyst here can block both foramina and cause sudden obstructive hydrocephalus and death. EVD catheters are aimed at the foramen of Monro (Kocher point, about 1 cm in front of the coronal suture).',G.vent,'Ventricles and CSF')}
 const v4=byName('Fourth ventricle');const c4=v4?new THREE.Box3().setFromObject(v4).getCenter(W(0,0,0)):W(0,-4.2,-0.8);
 add(B(W(0,c4.y-0.45,c4.z-0.35),[0.32,0.22,0.18],{seed:73,amp:0.16}),mat(0xc2405a,{roughness:0.4}),'Choroid plexus of the fourth ventricle','Hangs from the lower roof of the fourth ventricle and pokes out through the lateral foramina (of Luschka). CSF leaves the ventricles through the foramina of Luschka (lateral) and Magendie (midline) into the cisterns.',G.vent,'Ventricles and CSF');
 add(T([W(0,0.3,1.9),W(0,0.35,0.6),W(0,0.25,-0.5)],[0.09,0.04],{n:16,side:W(1,0,0)}),mat(0xc2405a,{roughness:0.4}),'Choroid plexus of the third ventricle','Thin strip in the roof of the third ventricle (tela choroidea), continuous with the lateral ventricle plexus through the foramina of Monro. Supplied by the medial posterior choroidal arteries.',G.vent,'Ventricles and CSF');
 const v3=byName('Third ventricle');
 for(const[S,s,Sn,lv]of lat){if(!lv)continue;const g=lv.geometry.clone();g.computeBoundingBox();const cc=g.boundingBox.getCenter(W(0,0,0));g.translate(-cc.x,-cc.y,-cc.z);g.scale(1.45,1.5,1.12);g.translate(cc.x,cc.y,cc.z);
  const m=add(g,mat(0xffc24d,{transparent:true,opacity:0.18,depthWrite:false,side:THREE.DoubleSide}),Sn+' periventricular white matter','White matter lining the lateral ventricles. Where CT and MRI show small vessel disease (leukoaraiosis), transependymal CSF flow in acute hydrocephalus (smooth "halo" of low density around the frontal horns), multiple sclerosis plaques (Dawson fingers) and periventricular leukomalacia in premature infants. Primary CNS lymphoma and ventriculitis also spread along it.',G.zone,C_LOC);m.position.copy(lv.position);m.quaternion.copy(lv.quaternion);
  const e=XE[XE.length-1];if(e&&e.name===m.userData.name)e.c.add(lv.position)}
}

/* ---------- cisterns and fissures ---------- */
const falx=byName('Falx cerebri'),tent=byName('Tentorium cerebelli');
if(falx){const g=falx.geometry.clone();
 add(g,CSF(),'Interhemispheric fissure','Deep midline cleft between the two hemispheres. The falx cerebri sits in it, with the pericallosal arteries (ACA) and the inferior sagittal sinus. Blood here on CT points to an ACom aneurysm (SAH) or a parafalcine subdural hematoma; the falx itself looks bright with age (calcification) and in SAH.',G.cis,C_CIS,{x:{med:'L'}});
 for(const[S,s,Sn]of SD){const g2=falx.geometry.clone();g2.translate(s*0.32,0,0);
  add(g2,ZONE(),Sn+' parafalcine region','Space beside the falx on the '+Sn.toLowerCase()+' side, between the falx and the medial surface of the hemisphere. Parafalcine (interhemispheric) subdural hematoma: a thin bright strip along the falx that does not enter the sulci; seen after falls, in older adults on anticoagulants, and in abusive head trauma in infants. Small ones are usually managed with repeat CT, neuro checks and anticoagulant reversal; large ones can compress the ACA (leg weakness). Also the site of parafalcine meningiomas and of subfalcine herniation of the cingulate gyrus.',G.zone,C_LOC,{x:{med:S}})}}
if(tent){const g=tent.geometry.clone();g.translate(0,0.28,0);
 add(g,ZONE(),'Paratentorial (tentorial) region','The space along the upper surface of the tentorium cerebelli, under the occipital and temporal lobes. A tentorial subdural hematoma looks like a bright band following the tentorium on axial and coronal CT, often with a parafalcine one after trauma. The free tentorial edge (incisura) is where the uncus herniates.',G.zone,C_LOC)}
for(const[S,s,Sn]of SD){
 add(T([W(s*2.3,-3.5,3.3),W(s*3.6,-3.2,2.85),W(s*5.0,-2.6,1.85),W(s*5.9,-1.8,0.6),W(s*6.15,-1.0,-0.8),W(s*6.0,0.0,-2.2)],[0.42,0.18],{n:50,side:W(0,1,0)}),CSF(),Sn+' Sylvian (lateral) fissure','Deep cleft between the frontal and parietal lobes above and the temporal lobe below, with the insula at its floor. The MCA runs in it, so blood in the Sylvian fissure suggests an MCA aneurysm (SAH). Effacement of the fissure on CT is an early sign of brain swelling; widening means atrophy.',G.cis,C_CIS);
 add(T([W(s*1.2,-3.1,1.9),W(s*1.75,-2.85,0.6),W(s*1.85,-2.5,-0.6),W(s*1.45,-2.1,-1.8),W(s*0.75,-1.75,-2.3)],0.3,{n:40}),CSF(),Sn+' ambient cistern','Wraps around the side of the midbrain, linking the basal cisterns in front with the quadrigeminal cistern behind. Holds the PCA (P2), basal vein of Rosenthal and CN IV. Effacement of the ambient cisterns on CT is a sign of uncal or central herniation and raised ICP; perimesencephalic SAH collects here.',G.cis,C_CIS);
 add(B(W(s*2.45,-5.3,0.15),[0.8,0.6,0.6],{seed:s*79}),CSF(),Sn+' cerebellopontine angle cistern','Angle between the pons, cerebellum and petrous bone. CN VII and VIII and the AICA cross it to the internal auditory canal; CN V lies just above. Vestibular schwannoma (most common CPA mass) and meningioma grow here: hearing loss, tinnitus, imbalance, then facial numbness.',G.cis,C_CIS);
}
add(B(W(0,-3.7,4.6),[1.3,0.55,1.1],{seed:83}),CSF(),'Suprasellar cistern','Star-shaped CSF space above the sella, holding the optic chiasm, pituitary stalk and the circle of Willis. Part of the basal cisterns: blood here is classic for aneurysmal SAH; loss of the "star" on CT means severe swelling or herniation.',G.cis,C_CIS,{x:{base:true}});
add(B(W(0,-2.85,2.25),[0.5,0.48,0.5],{seed:89}),CSF(),'Interpeduncular cistern','Between the cerebral peduncles, behind the suprasellar cistern. Holds the basilar tip, P1 segments, CN III and the thalamoperforators. Basilar tip aneurysms bleed here; a small amount of blood here is often the first sign of SAH.',G.cis,C_CIS,{x:{base:true}});
add(B(W(0,-4.75,2.6),[0.9,1.45,0.42],{seed:97}),CSF(),'Prepontine cistern','In front of the pons, behind the clivus, around the basilar artery and CN VI. Blood in front of the pons and midbrain with a normal angiogram suggests benign perimesencephalic (venous) SAH.',G.cis,C_CIS);
add(B(W(0,-1.4,-2.35),[1.1,0.68,0.55],{seed:101}),CSF(),'Quadrigeminal (tectal) cistern','Behind the colliculi (tectal plate), under the vein of Galen and the splenium. Holds the pineal gland and the vein of Galen; continuous with the ambient cisterns. Effacement suggests downward herniation; pineal and tectal masses distort it.',G.cis,C_CIS);
add(B(W(0,-8.0,-4.6),[1.4,0.7,1.1],{seed:103}),CSF(),'Cisterna magna','Largest cistern, behind the medulla and below the cerebellum, above the foramen magnum. Fed by the foramen of Magendie. Crowding by the cerebellar tonsils means tonsillar herniation or Chiari malformation; the classic site for a (now rarely used) cisternal puncture.',G.cis,C_CIS);

/* ---------- imaging report locations ---------- */
add(B(W(0,-3.25,6.0),[3.4,0.28,2.3],{seed:107}),ZONE(),'Anterior cranial fossa','Floor under the frontal lobes: orbital roofs and the cribriform plate. Frontal contusions (contrecoup) happen against its rough floor; fractures here cause CSF rhinorrhea, anosmia and "raccoon eyes" (do not place nasal tubes).',G.zone,C_LOC,{x:{base:true}});
for(const[S,s,Sn]of SD)add(B(W(s*4.3,-6.3,1.2),[1.7,0.3,2.4],{seed:s*109}),ZONE(),Sn+' middle cranial fossa','Deep hollow holding the temporal lobe, bounded behind by the petrous ridge. Temporal bone fractures here tear the middle meningeal artery (epidural hematoma) and cause Battle sign, hemotympanum and CSF otorrhea. Temporal lobe masses here herniate early (uncal) because the space is tight.',G.zone,C_LOC,{x:{base:true}});
add(B(W(0,-6.4,-3.6),[5.4,2.5,3.5],{seed:113,amp:0.06}),mat(0xffc24d,{transparent:true,opacity:0.14,depthWrite:false,emissive:0x2a1a00}),'Posterior fossa (infratentorial compartment)','Space below the tentorium holding the brainstem, cerebellum and fourth ventricle. It is small and rigid: a cerebellar stroke or hemorrhage can quickly block the fourth ventricle (hydrocephalus) and compress the brainstem. Cerebellar hemorrhage over 3 cm or with brainstem compression or hydrocephalus needs surgical decompression. CT shows streak artifact here; MRI is better.',G.zone,C_LOC);
add(B(W(0,-5.05,4.1),[0.62,0.24,0.58],{seed:127}),BONE(),'Sella turcica','Saddle-shaped hollow in the sphenoid bone that holds the pituitary gland, with the cavernous sinuses on each side and the optic chiasm above. Enlarged by pituitary adenomas; an "empty sella" (flattened gland) is common and linked with idiopathic intracranial hypertension.',G.zone,C_LOC,{x:{base:true}});
add(T([W(0,-5.35,3.75),W(0,-6.6,3.0),W(0,-7.9,2.0),W(0,-8.85,1.1)],[0.55,0.16],{n:20,side:W(1,0,0)}),BONE(),'Clivus','Sloping bone from the dorsum sellae down to the front of the foramen magnum. The basilar artery and pons lie on it. Clival fractures can injure CN VI and the basilar artery; chordoma is a classic clival tumor.',G.zone,C_LOC,{x:{base:true}});
for(const[S,s,Sn]of SD){let pts=null;try{const es=E.filter(e=>e.id===S+'_SPS');if(es.length&&es[0].smp)pts=es[0].smp.map(p=>W(p.x,p.y-0.25,p.z))}catch(e){}
 if(!pts||pts.length<3)pts=[W(s*1.6,-4.9,2.4),W(s*3.2,-5.3,0.6),W(s*4.8,-5.6,-1.4)];
 add(T(pts,[0.25,0.45],{n:30,side:W(0,1,0)}),BONE(),Sn+' petrous ridge (temporal bone)','Ridge of the petrous temporal bone separating the middle from the posterior cranial fossa; the tentorium attaches along it with the superior petrosal sinus. Holds the inner ear and the facial nerve canal. A petrous fracture can cause hearing loss, facial palsy and CSF leak; at its tip CN VI runs through Dorello canal (Gradenigo syndrome with petrous apex infection).',G.zone,C_LOC,{x:{base:true}})}

/* ---------- selection: turn on the right layer; see into the brainstem for inner nuclei ---------- */
let bsSaved=null;
function seeBS(on){const ms=[BS.mesh,CBL.mesh];if(on){if(!bsSaved)bsSaved=ms.map(m=>[m.material.opacity,m.material.transparent,m.material.depthWrite]);ms.forEach(m=>{m.material.transparent=true;m.material.opacity=0.22;m.material.depthWrite=false;m.material.needsUpdate=true})}
 else if(bsSaved){ms.forEach((m,i)=>{[m.material.opacity,m.material.transparent,m.material.depthWrite]=bsSaved[i];m.material.needsUpdate=true});bsSaved=null}}
const _sx=selectX;selectX=function(i){const e=XE[i];if(e&&e.lay&&G[e.lay]){if(e.lay==='cis'||e.lay==='zone'){const o=e.lay==='cis'?'zone':'cis';G[o].visible=false;const io=document.querySelector(`#lay input[data-l="${o}"]`);if(io)io.checked=false}G[e.lay].visible=true;const ip=document.querySelector(`#lay input[data-l="${e.lay}"]`);if(ip)ip.checked=true}
 seeBS(!!(e&&e.bsIn));return _sx(i)};
if(typeof viewReset==='function'){const _vr=viewReset;viewReset=function(){seeBS(false);return _vr.apply(this,arguments)}}
try{const xs=document.getElementById('xq');listX(xs?xs.value:'')}catch(e){}
window.STRUCTS={added:ADDED.map(m=>m.userData.name),seeBS};
})();
