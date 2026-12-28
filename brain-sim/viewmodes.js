/* ===== viewmodes.js: labels that never overlap, a color key that matches the picture, and three plain choices
   (Alex, 2026-12-21: "so confusing, need better labeling / color coding modes / views").
   1. Labels: every 3D text label (sprites that carry userData.tx) is drawn on a flat layer over the model instead: same size
      everywhere, with a thin line to the part it names, never on top of another label, a box or a button.
      Key = what this view is about, All names = everything in view, Off.
   2. Key: #legend is worked out from what is really visible right now (vessel paint, tissue paint, blood, CSF, devices).
   3. Colors: This case (disease colors), Artery map (each artery and its territory in one color), Lobes.
   4. Show: Only this step hides what the guide step does not talk about; Everything brings it all back.
   5. "Seen from ..., patient's right on the left" replaces the floating Patient left / Patient right words.
   Loaded after tidy.js. New 3D text: set sprite.userData.tx (and .tc for its color), txt() already does. ===== */
(function(){
'use strict';
const q=s=>document.querySelector(s),stage=q('.stage'),cv3=q('#c'),LG=q('#legend');
if(!stage||!cv3||!LG||typeof TOUR==='undefined')return;
const get=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const vis=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
const small=()=>innerWidth<=700;
/* 🎬 Step by step (stage3d.js) runs its own picture and labels: everything here steps aside while it plays */
const S3=()=>document.body.classList.contains('s3on');
const VMD=window.VIEWMODES={labels:get('vm.labels','key'),show:get('vm.show','step'),color:'case',foc:null,placed:[],items:null};
/* narrowed by spasm = lemon yellow, so it can't be mixed up with orange (too little blood) */
VM.spasm.color.setHex(0xdcb400);VM.spasm.emissive.setHex(0x3a2c00);VM.spasm.clearcoat=0.35;VM.spasm.roughness=0.5;

const css=document.createElement('style');css.textContent=`
#vmlab{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
#vmor{position:absolute;left:12px;bottom:12px;z-index:3;pointer-events:none;background:#0a0e13cc;color:#c9d8e4;border-radius:8px;padding:4px 9px;font:600 12.5px/1.35 "Source Sans 3",sans-serif;max-width:min(300px,34%)}
body.bigx #vmor,body.bigx #vmlab,body.s3on #vmor,body.s3on #vmlab,body.s3on #vmkey,body.s3on #vmpan{display:none!important}
.stage .legend,.legend{pointer-events:none;align-items:center;background:none!important;padding:0!important;gap:5px!important}.legend>span{display:inline-flex;align-items:center;background:#0a0e13d9;border-radius:7px;padding:3px 8px}.legend button{pointer-events:auto}#vmkey{display:none;padding:8px 10px 2px}#vmkey .legend{max-width:none!important;justify-content:center;font-size:13px!important;margin:0!important}@media(max-width:600px){#vmkey{display:block}.legend>span{background:#151d27}}.legend i{flex:none}
#vmbtn{pointer-events:auto;font:600 13px/1.2 "Source Sans 3",sans-serif;background:#12303a;border:1px solid #2bc4e0;color:#e8f6fa;border-radius:14px;padding:4px 11px;min-height:28px;cursor:pointer;white-space:nowrap}
#vmbtn[aria-expanded=true]{background:#1f8fa8}
#vmpan{position:absolute;right:12px;z-index:12;display:none;width:min(344px,calc(100% - 24px));max-height:calc(100% - 20px);overflow:auto;background:#121a23f7;border:1px solid #2f8fa3;border-radius:12px;padding:10px 12px 12px;box-shadow:0 8px 28px #000a;color:#e6eef5;font:14px/1.35 "Source Sans 3",sans-serif}
#vmpan.on{display:block}#vmpan .h{display:flex;align-items:center;font-weight:700;font-size:15px}#vmpan .h button{margin-left:auto;background:none;border:0;color:#c9d8e4;font-size:17px;min-width:34px;min-height:32px;cursor:pointer}
#vmpan h4{margin:9px 0 5px;font-size:13px;color:#9fc4d6;font-weight:700}
#vmpan .sg{display:flex;gap:5px}#vmpan .sg button{flex:1;background:#1b2733;border:1px solid #33495b;color:#e6eef5;border-radius:8px;padding:7px 5px;font:600 13px/1.2 "Source Sans 3",sans-serif;min-height:38px;cursor:pointer}
#vmpan .sg button[aria-pressed=true]{background:#1f8fa8;border-color:#2bc4e0;color:#fff}
#vmpan p{margin:5px 0 0;font-size:13px;color:#b9c9d6}
.hud>div:first-child{background:linear-gradient(90deg,#0a0e13d9 60%,#0a0e1300);border-radius:10px;box-shadow:-14px 0 0 #0a0e13d9}
@media(min-width:601px){.stage .hud{flex-wrap:nowrap}.hud>div:first-child{flex:0 1 auto;min-width:0}.stage .hudr{flex:0 1 auto;max-width:60%;min-width:300px}}
@media(max-width:600px){.hud>div:first-child{background:none;box-shadow:none}#vmor{font-size:12px;max-width:60%;left:8px;bottom:8px}.app.full #vmor{bottom:46px}#vmbtn{min-height:32px}#vmpan{position:static;width:auto;max-height:none;margin-top:8px;box-shadow:none}}`;
document.head.appendChild(css);
const cv=document.createElement('canvas');cv.id='vmlab';cv.setAttribute('aria-hidden','true');cv3.after(cv);const cx=cv.getContext('2d');
const OR=document.createElement('div');OR.id='vmor';stage.appendChild(OR);

/* ---------- what the guide step is about ---------- */
function stepText(){const s=TOUR.on&&SC&&TOUR.steps[TOUR.i];if(!s||s.menu)return null;const T=q('#tourT'),P=q('#tourP');return((T?T.textContent:'')+' | '+(P?P.textContent:'')).toLowerCase()}
const RX={dev:/drain|evd|ventriculostomy|catheter|bolt|probe|monitor|coil|clip|stent|divert|shunt|burr|crani|flap|device|electrode|lead|reservoir|tube|plate|\bweb\b/,
 vent:/ventric|hydroceph|csf|ivh|icp|shift|aqueduct|foramen|horn/,
 deep:/deep|nucle|thalam|putamen|pallid|basal gangl|capsule|caudate|hippocamp|gangli|lenticul|lacun|striat|amygd|insula|white matter|brainstem|midbrain|nigra|fornix|callosum/,
 nar:/spasm|narrow|stenos|angiogram|dsa|waist|vessels open|dilat/,
 branch:/branch|cortical|downstream|beyond|pial|surface vessel|collateral|flow/,
 nerve:/nerve|\bcn\b|pupil|palsy|chiasm|vision|eye|landmark/};
const VK=()=>SC&&/^(sah|aneu|ischemic|venous|watershed)$/.test(SC.kind);
function focusStep(){const tx=stepText();VMD.foc=null;
 if(!tx||VMD.show!=='step')return;
 const F=VMD.foc={tx},has=k=>RX[k].test(tx),op=+q('#op').value,see=op<0.99&&CUT==='none';
 if(!has('dev'))setLayer('dev',false);
 if(!has('nerve')&&G.land)setLayer('land',false);
 if(VK()&&see){if(!has('deep'))setLayer('deep',false);if(!has('vent'))setLayer('vent',false)}
 if(SC.kind==='sah'){const title=(q('#tourT')||{}).textContent||'';
  if(/blood/i.test(title)){F.blood='strong';F.quiet=true;setLayer('flow',false);setLayer('vein',false);cortVessels(false)}
  else if(/aneurysm|spasm|angiogram|secure|coil|treat/i.test(title))F.blood='faint'}}
{const _am=applyMass;applyMass=function(){const r=_am.apply(this,arguments);const F=S3()?null:VMD.foc;
 if(F&&F.blood&&SC&&SC.kind==='sah')PM.sahMat.opacity=F.blood==='strong'?0.95:PM.sahMat.opacity*0.22;PM.sahMat.color.setHex(F&&F.blood==='strong'?0x5c0a14:0x8a0d1c);return r}}
/* clot is dull, dark and lumpy, so it does not read as one more smooth red artery */
PM.sahMat.roughness=0.85;PM.sahMat.emissive.setHex(0x140003);
for(const m of PM.sah.children){const g=m.geometry,p=g.attributes.position,n=g.attributes.normal;if(!n)continue;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=0.09*(Math.sin(x*5.1+z*3.3)+Math.sin(y*6.3-x*2.7)*0.8+Math.sin(z*7.1+y*3.9)*0.6);p.setXYZ(i,x+n.getX(i)*k,y+n.getY(i)*k,z+n.getZ(i)*k)}p.needsUpdate=true;g.computeVertexNormals();g.boundingSphere=null}
function repaint(){DIRTY=CLDIRTY=true;KEYSIG='';VMD.items=null}
{const _tg=tourGo;tourGo=function(){const r=_tg.apply(this,arguments);try{focusStep();repaint()}catch(e){console.warn(e)}return r}}
{const _tc=tourClose;tourClose=function(){VMD.foc=null;const r=_tc.apply(this,arguments);repaint();return r}}
function rerun(){const s=TOUR.on&&TOUR.steps[TOUR.i];if(!s||s.menu)return;const sv={th:ORB.th,ph:ORB.ph,r:ORB.r,t:ORB.tg.clone()};try{s.go&&s.go()}catch(e){}fly(sv.th,sv.ph,sv.r,sv.t);focusStep();repaint()}
/* the guide's own "Show all" means everything, so the switch follows it */
stage.addEventListener('click',e=>{const b=e.target.closest('#bvrow button[data-b=all]');if(b){VMD.show='all';VMD.foc=null;repaint();draw()}});

/* ---------- vessel paint: quiet arteries, artery map ---------- */
const QUIET=new THREE.MeshStandardMaterial({color:0xc98a90,roughness:0.6,transparent:true,opacity:0.34,depthWrite:false});
const AG={aca:['ACA','#3fa7e0'],mca:['MCA','#f0803c'],pca:['PCA','#9a7cf0'],ica:['Carotid (ICA)','#e8475c'],vb:['Vertebral, basilar, cerebellar','#46d3c0'],oth:['Other arteries','#98a3ad']};
for(const k in AG)AG[k][2]=new THREE.MeshPhysicalMaterial({color:new THREE.Color(AG[k][1]).multiplyScalar(0.72),roughness:0.55,clearcoat:0.25});
function agOf(e){if(e._ag)return e._ag;let k='oth';const m=e.rid!=null&&REG[e.rid]?REG[e.rid].macro||'':'',l=e.label||'';
 if(/^ACA/.test(m)||/ACA|anterior communicating|pericallosal|callosomarginal|Heubner/i.test(l))k='aca';
 else if(/^MCA/.test(m)||/MCA|lenticulostriate/i.test(l))k='mca';
 else if(/basilar|vertebral|cerebellar|PICA|AICA|\bSCA\b|pontine|spinal/i.test(l)||/^(CBL|PONS|MED)/.test(m))k='vb';
 else if(/^(PCA|THAL|MIDB)/.test(m)||/PCA|posterior communicating/i.test(l))k='pca';
 else if(/ICA|internal carotid|ophthalmic|choroidal/i.test(l))k='ica';
 return e._ag=k}
/* the clot itself: tour.js replaced the function that placed it, so no stroke case has shown its clot since. Placed here, with the
   pulsing gold halo from nt.js (which looked for window.PM and never found it). Its name comes from the label layer. */
window.PM=PM;try{NT.clotTag();for(const m of PM.clots)if(m.userData.ntTag)m.userData.ntTag.sp.visible=false}catch(e){}
function clots(){let i=0;if(S3()){for(const m of PM.clots)m.visible=false;return}/* stage3d draws its own moving clot */const put=(p,k)=>{const m=PM.clots[i++];m.visible=true;m.position.copy(p);m.scale.setScalar(k)};
 for(const id of FL.occl){const e=EI[id];if(!e||i>=PM.clots.length)continue;const p=e.curve.getPointAt(e.len>2?0.12:0.4).clone();p.add(dfV(p,e.dpart));put(p,e.r>0.1?1:0.6)}
 /* a clotted sinus is already painted purple along its whole length, so it gets a name, not a marker */
 for(;i<PM.clots.length;i++)PM.clots[i].visible=false}
{const _pv=paintVessels;paintVessels=function(){const r=_pv.apply(this,arguments);clots();
 if(window.ARTV&&ARTV.state.open);/* the Arteries view has its own colors (artview.js) */
 else if(VMD.color==='terr'){for(const e of ART)if(!FL.occl.has(e.id))e.mesh.material=FL.R[e.idx]<=0.25?VM.none:AG[agOf(e)][2]}
 else if(!S3()&&VMD.foc&&VMD.foc.quiet)for(const e of ART)e.mesh.material=QUIET;
 return r}}

/* ---------- the key ---------- */
const hex=c=>'#'+c.getHexString();
const shown=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
const strip=n=>n.replace(/\s*\([^)]*\)/g,'').trim();
const secured=()=>SC&&(SC.secured||(typeof evT==='function'&&SC.t>=evT('secure')));
function pathName(n){return /^aneurysm$/i.test(n)&&secured()?'Aneurysm (secured)':/subarachnoid blood/i.test(n)&&!(window.MIX&&MIX.isMix(SC))?'Blood in the cisterns':/^clot\b/i.test(n)?'Clot':/exudate/i.test(n)?'Pus':/edema/i.test(n)?'Edema (swelling)':/^(acute |chronic )?(subdural|epidural)/i.test(n)?strip(n):strip(n)}
const isBlood=n=>/blood|hematoma|hemorrhage/i.test(n)&&!/edema/i.test(n);
let TIS=null;
const PLAIN=[[/core infarct|^infarct/i,'Infarct (dead tissue)'],[/penumbra/i,'Penumbra (can be saved)'],[/ischemia/i,'Ischemia (tissue short of blood)'],[/oligemia/i,'Low flow, still working'],[/salvaged/i,'Saved tissue'],[/venous congestion/i,'Venous congestion']];
/* the entries each case kind already declares, so new cases keep their own words */
let OLD=[];{const _lg=legend;legend=function(){const r=_lg.apply(this,arguments);const cs=getComputedStyle(document.documentElement);
 OLD=[...LG.querySelectorAll('span')].map(s=>{const i=s.querySelector('i');let c=i?i.style.background||i.style.backgroundColor:'';const m=c.match(/var\((--[\w-]+)\)/);if(m)c=cs.getPropertyValue(m[1]).trim();return{c,l:s.textContent.trim()}}).filter(o=>o.l&&o.c);
 KEYSIG='';key();return r}}
/* which tissue states are really painted on a visible surface: each changed vertex votes for the closest declared color */
function tissue(list){if(!list.length)return[];const T=list.map(o=>{const c=new THREE.Color(o.c);return[c.r,c.g,c.b]}),N=new Array(list.length).fill(0);
 for(const s of SIM){if(!shown(s.mesh)||s.mesh.material.opacity<0.08)continue;const col=s.col,src=MODE==='lobe'?s.lobe:MODE==='terr'?s.terr:s.nat;if(!col||!src)continue;
  for(let i=0;i<s.n;i+=9){const j=i*3,a=col[j]-src[j],b=col[j+1]-src[j+1],c=col[j+2]-src[j+2],L=Math.hypot(a,b,c);if(L<0.13)continue;let bi=-1,bv=0.6;
   for(let k=0;k<T.length;k++){const x=T[k][0]-src[j],y=T[k][1]-src[j+1],z=T[k][2]-src[j+2],M=Math.hypot(x,y,z)||1,v=(a*x+b*y+c*z)/(L*M);if(v>bv){bv=v;bi=k}}if(bi>=0)N[bi]++}}
 return list.filter((o,k)=>N[k]>5)}
const TISRX=/core infarct|^infarct|penumbra|ischemia|oligemia|salvaged|venous congestion/i,KNOWN=/^(blood|csf|artery|vein|aneurysm|device|ventricles|thrombosed sinus|stagnant vein|no flow|clotted sac|shift|drain|air)/i;
function entries(){let out=[];const add=(c,l)=>{if(!out.some(o=>o.l===l))out.push({c,l})};const S=SC;
 /* blood and lesions first */
 G.path.traverse(o=>{if(!o.isMesh||!shown(o)||!o.material||!o.material.color)return;let n=o.userData.name;for(let p=o.parent;!n&&p&&p!==G.path;p=p.parent)n=p.userData.name;if(!n||o.material.opacity<0.12&&o.material.transparent)return;
  if(o.parent&&o.parent!==G.path&&o.parent.userData.name===n&&o.parent.isMesh)return;const mt=o.material;add(/^clot\b/i.test(n)?'#ffd166':mt.vertexColors?'#a06a80':hex(mt.color),pathName(n))});
 if(S)for(const t of tissue(OLD.filter(o=>TISRX.test(o.l))))add(t.c,(PLAIN.find(p=>p[0].test(t.l))||[0,t.l])[1]);
 if(window.MIX&&S&&S.mix&&!S.hide&&S.t>2&&S.mix.some(i=>i.k==='inf'))add('#b01f86','Stroke (dead brain)');
 if(S)for(const o of OLD){if(TISRX.test(o.l)||KNOWN.test(o.l))continue;const w=o.l.toLowerCase().split(/[ /(]/)[0];if(!out.some(x=>x.l.toLowerCase().includes(w)))add(o.c,o.l)}
 const AV=window.ARTV&&ARTV.state.open;if(AV)for(const[c,l]of ARTV.key()||[])add(c,l);
 if(G.art.visible){let n={};for(const e of ART){if(!e.mesh.visible)continue;const m=e.mesh.material;if(AV&&ARTV.ours(m))continue;if(!AV&&VMD.color==='terr'&&m!==VM.none){n['g'+agOf(e)]=1}else if(m===VM.spasm)n.sp=1;else if(m===VM.red)n.lo=1;else if(m===VM.none)n.no=1;else if(m===QUIET)n.q=1;else n.ok=1}
  if(n.sp)add('#f2d024','Spasm (−% = width lost)');if(n.lo)add('#e0802e','Low flow');if(n.no)add('#8a7d86','No flow');if(n.ok)add('#d8283c','Artery');if(n.q)add('#8f656b','Arteries, faded');
  for(const k in AG)if(n['g'+k])add(AG[k][1],AG[k][0])}
 if(MODE==='lobe'&&G.cortex.visible)for(const k in LOBEN)add('#'+new THREE.Color(...LOBEC[k]).getHexString(),LOBEN[k].replace(' (cingulate)',''));
 if(G.vein.visible){let n={};for(const e of VEN){if(!e.mesh.visible)continue;const m=e.mesh.material;n[m===VM.vclot?'c':m===VM.vslow?'s':'v']=1}if(n.c)add('#7a3fa8','Clotted sinus or vein');if(n.s)add('#6c6aa8','Vein, slow flow');if(n.v)add('#4a55c8','Vein or sinus')}
 if(G.vent.visible&&(CUT!=='none'||!G.cortex.visible||+q('#op').value<0.95)){const m=VENT.find(shown);if(m){const c=m.material.color;c.r>c.g*1.4&&c.r>c.b*1.2?add(hex(c),'Blood in the ventricles'):add('#4fb3ea','Ventricles (CSF)')}}
 if(G.land.visible&&(!G.cortex.visible||+q('#op').value<0.95||ORB.ph>2))add('linear-gradient(90deg,#f2d36b,#5fc3e8,#b79cf0,#6fe0ad)','Cranial nerves');
 if(G.deep.visible&&G.cortex.visible&&+q('#op').value<0.95&&CUT==='none')add('#c9a3b4','Deep nuclei');
 if(G.dev.visible){let d=0;G.dev.traverse(o=>{if(!d&&o.isMesh&&shown(o))d=1});if(d)add('#e6e9ee','Drain or device')}
 if(G.hern.visible){let d=0;G.hern.traverse(o=>{if(!d&&o.isMesh&&shown(o)&&o.material.opacity>0.1)d=1});if(d)add('#ffb347','Arrows: way the brain is pushed')}
 if(G.dura.visible)add('#8fb4d6','Falx and tentorium');
 if(G.cis&&G.cis.visible)add('#4fb3ea','Cisterns (CSF)');
 /* the chosen color map comes first */
 if(VMD.color!=='case'){const M=new Set([...Object.values(AG).map(a=>a[0]),...Object.values(LOBEN).map(l=>l.replace(' (cingulate)',''))]);out=[...out.filter(o=>M.has(o.l)),...out.filter(o=>!M.has(o.l))]}
 return out}
let KEYSIG='',keyAll=false,OPEN=false;
function key(){let L;try{L=entries()}catch(e){console.warn('key',e);return}const cap=small()?(keyAll?99:3):(keyAll?99:7);
 const html=L.slice(0,cap).map(o=>`<span><i style="background:${o.c}"></i>${esc(o.l)}</span>`).join('')+(L.length>cap||keyAll&&L.length>(small()?3:7)?`<button type="button" class="vmmore" style="background:none;border:0;color:#8fd0ff;font:600 12.5px 'Source Sans 3',sans-serif;cursor:pointer;min-height:26px">${keyAll?'Less':'+'+(L.length-cap)+' more'}</button>`:'')+`<button type="button" id="vmbtn" aria-expanded="${OPEN}">🎨 Labels and colors</button>`;
 if(html===KEYSIG&&q('#vmbtn'))return;KEYSIG=html;LG.innerHTML=html}
LG.addEventListener('click',e=>{if(e.target.closest('.vmmore')){keyAll=!keyAll;key()}else if(e.target.closest('#vmbtn'))toggle(!OPEN)});

/* ---------- the three choices ---------- */
const PAN=document.createElement('div');PAN.id='vmpan';PAN.setAttribute('role','dialog');PAN.setAttribute('aria-label','Labels and colors');stage.appendChild(PAN);
const OPTS=[['show','What to show',[['step','Only this step','The guide step on screen decides what is shown. Everything else is hidden or faded.'],['all','Everything','All vessels, nerves, deep parts and devices that belong to this view.']]],
 ['labels','Labels',[['key','Key','Names only what this view is about.'],['all','All names','Names every artery, nerve, ventricle or lobe in view, as many as fit without overlapping.'],['off','Off','No names on the model.']]],
 ['color','Colors',[['case','This case','Disease colors: yellow narrowed, orange low flow, magenta dead tissue, dark red blood.'],['terr','Artery map','Each artery and the brain it feeds share one color.'],['lobe','Lobes','Each lobe of the brain has its own color.']]]];
function panel(){PAN.innerHTML='<div class="h">🎨 Labels and colors<button type="button" data-x="1" aria-label="Close labels and colors">✕</button></div>'+OPTS.filter(o=>o[0]!=='show'||(SC&&TOUR.on)).map(([k,t,o])=>{if(k==='color'&&!SC)o=[['case','Natural','The brain in its natural colors.'],...o.slice(1)];const cur=o.find(x=>x[0]===VMD[k])||o[0];return`<h4>${t}</h4><div class="sg">${o.map(x=>`<button type="button" data-k="${k}" data-o="${x[0]}" aria-pressed="${x===cur}">${x[1]}</button>`).join('')}</div><p>${cur[2]}</p>`}).join('')}
function toggle(on){OPEN=on;PAN.classList.toggle('on',on);if(on)panel();if(on&&innerWidth>600){const s=stage.getBoundingClientRect(),r=LG.getBoundingClientRect(),h=PAN.offsetHeight;PAN.style.top=Math.max(8,Math.min(r.bottom-s.top+6,s.height-h-8))+'px'}KEYSIG='';key()}
let opWas=null;
function setColor(m){const was=VMD.color;VMD.color=m;const chip=q('#cmode [data-m="'+(m==='case'?'nat':m)+'"]');if(chip)chip.click();
 /* lobes are painted on the surface, so the surface has to be solid to see them */
 if(m==='lobe'&&was!=='lobe'){opWas=+q('#op').value;setLayer('cortex',true);setOpacity(1)}else if(was==='lobe'&&m!=='lobe'&&opWas!=null){setOpacity(opWas);opWas=null}repaint()}
PAN.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x)return toggle(false);const{k,o}=b.dataset;
 if(k==='color')setColor(o);else{VMD[k]=o;put('vm.'+k,o);if(k==='show')rerun();repaint()}panel()});
document.addEventListener('pointerdown',e=>{if(OPEN&&!PAN.contains(e.target)&&!LG.contains(e.target))toggle(false)},true);
/* the Explore tab has the same color chips: keep both in step */
{const cm=q('#cmode');if(cm)cm.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b||!e.isTrusted)return;VMD.color=b.dataset.m==='nat'?'case':b.dataset.m;repaint();if(OPEN)panel()})}

/* ---------- label collection ---------- */
const NUM=/^([+\-−]?\d+|cmH2O)$/,tmp=new THREE.Vector3();
const SPR=new Set();/* sprites we draw flat: they stop drawing in 3D */
function spritesIn(root,fn){root.traverse(o=>{if(!o.isSprite)return;const t=o.userData.tx;if(t==null||NUM.test(t))return;if(!SPR.has(o)){SPR.add(o);o.layers.mask=0}if(!t||!shown(o)||o.material.opacity<0.2)return;fn(o,t)})}
const ctr=m=>{if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();return m.geometry.boundingSphere.center};
let LOBP=null;
function lobes(){if(LOBP)return LOBP;LOBP=[];for(const S in HEM){const h=HEM[S],A={};for(let i=0;i<h.n;i+=5){const l=h.lob[i];if(h.LO[l]==='limb'||h.dir[i*3]*h.s<0.45)continue;const a=A[l]=A[l]||[0,0,0,0,0,0,0];for(let k=0;k<3;k++){a[k]+=h.base[i*3+k];a[3+k]+=h.dir[i*3+k]}a[6]++}
 for(const l in A){const a=A[l];LOBP.push({t:LOBEN[h.LO[l]],p:V(a[0]/a[6],a[1]/a[6],a[2]/a[6]),n:V(a[3],a[4],a[5]).normalize(),c:'#'+new THREE.Color(...LOBEC[h.LO[l]]).getHexString()})}}return LOBP}
function collect(){const I=[],seen=new Set(),mode=VMD.labels,F=VMD.foc,tx=stepText();
 const add=(id,t,get,c,p)=>{if(seen.has(id))return;seen.add(id);I.push({id,t,get,c:c||'#dfe8f2',p})};
 const wp=o=>()=>o.getWorldPosition(new THREE.Vector3());
 const all=mode==='all',nar=all||!(F&&F.blood==='strong')&&(!tx||RX.nar.test(tx)),op=+q('#op').value,inside=op<0.6||!G.cortex.visible||CUT!=='none'||ORB.ph>2.05;
 spritesIn(scene,(o,t)=>{let g=o.parent;while(g&&!Object.values(G).includes(g)&&g!==CN.lab&&g.parent)g=g.parent;
  if(g===G.labels)return;if(g===G.vx){if(!nar)return;const m=t.match(/(\d+)%/),e=t.split(' −')[0];add('v:'+e,t,wp(o),/stenosis/.test(t)?'#ffe2a0':'#ffe45c',5+(m?+m[1]/50:0));return}
  add('s:'+t,t,wp(o),o.userData.tc,g===G.dev?3:g===CN.lab?4:6)});
 if(mode==='off')return[];
 G.path.traverse(o=>{if(!o.isMesh||!shown(o)||!o.material)return;const n=o.userData.name;if(!n||o.material.transparent&&o.material.opacity<0.12)return;const t=pathName(n),e=window.BLEED&&BLEED.thick&&BLEED.thick(o);if(e&&window.THICKVIEW&&THICKVIEW.on)return;/* the ruler names it (thickview.js) */add('p:'+t,e&&e.th>0.1?t+', '+Math.round(e.th*10)+' mm thick':t,()=>ctr(o).clone().applyMatrix4(o.matrixWorld),t==='Clot'?'#ffd166':isBlood(n)?'#ff9c9c':'#ffd9b0',t==='Clot'?9.5:8)});
 if(PM.sah.visible&&shown(PM.sah)&&PM.sahMat.opacity>0.3){const sl=PM.sah.userData.lab,m=sl==null?PM.sah.children[PM.sah.children.length-3]:PM.sah.children.find(c=>c.visible);if(sl!==''&&m)add('p:sah',sl||'Blood in the cisterns',()=>ctr(m).clone().applyMatrix4(m.matrixWorld),'#ff9c9c',9);
  if(F&&F.quiet&&sl==null){const b=PM.sah.children[PM.sah.children.length-1];add('p:sah2','Blood in front of the pons',()=>ctr(b).clone().applyMatrix4(b.matrixWorld),'#ff9c9c',7)}}
 if(window.MIX&&SC&&SC.mix&&SC.t>2&&!SC.hide)for(const q of MIX.parts(SC))if(q.it.k==='inf'&&q.c)add('p:inf'+q.i,MIX.nameOf(q.it),()=>q.c.clone(),'#e79be0',8);
 if(typeof CUR!=='undefined'&&CUR&&CUR.name&&CUR.objs&&CUR.objs[0]&&CUR.objs[0].geometry&&shown(CUR.objs[0])){const m=CUR.objs[0],ed=m.userData.edge;if(ed||!m.userData.sim)add('cur',strip(CUR.name),ed?()=>midPt(ed):()=>ctr(m).clone().applyMatrix4(m.matrixWorld),'#b6ff8a',10)}
 if(VFL&&G.vein.visible){const O=[...VFL.occl].map(id=>EI[id]).filter(e=>e&&e.mesh.visible);if(O.length)add('vc','Clotted sinus or vein',()=>{let b=null,bd=9;for(const e of O)for(const u of[0.2,0.5,0.8]){const p=midPt(e,u),v=p.clone().project(camera),d=Math.hypot(v.x-0.15,v.y);if(d<bd){bd=d;b=p}}return b},'#d3a6ff',9)}
 if(window.ARTV&&ARTV.state.open){for(const n of ARTV.names())add(n.id,n.t,n.get,n.c,n.p);return I}
 if(!all)return I;
 if(inside&&G.art.visible)for(const e of ART){if(e.deco||e.vor||!e.mesh.visible||e.r<0.045)continue;const l=e.label,m=e.id.match(/^([LR])_(ICA|M1|M2|A1|A2|P1|P2|VA|PCom|SCA|AICA|PICA|oph|peri|callo)/);const t=/^BA/.test(e.id)?'Basilar':e.id==='ACom'?'ACom':m?m[1]+' '+({oph:'ophthalmic',peri:'pericallosal',callo:'callosomarginal'}[m[2]]||m[2]):null;if(!t||seen.has('v:'+t))continue;add('v:'+t,t,()=>midPt(e,0.55),VMD.color==='terr'?AG[agOf(e)][1]:'#ffb3bb',2+e.r*6)}
 if(inside&&G.vein.visible)for(const e of VEN){if(!e.mesh.visible||e.r<0.13)continue;const t=strip(e.label).replace(/ (anterior|middle|posterior) (third|part)$/i,'');add('e:'+t,t,()=>midPt(e),'#a9b4ff',1.5+e.r*4)}
 if(inside&&G.vent.visible)for(const m of VENT)if(shown(m))add('c:'+m.userData.name,m.userData.name,()=>ctr(m).clone().applyMatrix4(m.matrixWorld),'#8fd0ff',2.5);
 if(inside&&G.land.visible&&!CN.lab.visible)for(const[d,m]of CNM)if(shown(m)&&!/radiation|visual cortex|tract|genicul/.test(m.userData.name))add('n:'+d[0]+(d[0]==='II'?'':(m.userData.name||'')[0]),(d[0]==='II'?'':(m.userData.name||'')[0]+' ')+'CN '+d[0],()=>ctr(m).clone().applyMatrix4(m.matrixWorld),d[3],2.8);
 if(op<0.6&&G.deep.visible)for(const m of G.deep.children)if(m.isMesh&&shown(m)&&m.userData.sim&&/thalamus|putamen|caudate|hippocampus|callosum/i.test(m.userData.sim.name||''))add('d:'+m.userData.sim.name,m.userData.sim.name,()=>ctr(m).clone().applyMatrix4(m.matrixWorld),'#f0c3d6',1.2);
 if(G.cortex.visible&&op>=0.6)lobes().forEach((L,i)=>add('l:'+i,L.t,()=>{const v=camera.position.clone().sub(L.p).normalize();return v.dot(L.n)>0.25?L.p.clone():null},MODE==='lobe'?L.c:'#e8dfe4',3));
 if(G.cbl.visible&&(inside||ORB.ph>1.5))add('cb','Cerebellum',()=>ctr(CBL.mesh).clone().applyMatrix4(CBL.mesh.matrixWorld),'#d9cfe6',1);
 return I}

/* ---------- layout and drawing ---------- */
const BOXES='#tour,#legend,.hud>div:first-child,#views,#evdpill,#bctrav,#selbar,#fxBan,#angbox,#slbox,#h2open,#trBadge,#bchl,#vmpan,#vmor,#quiz,#pshow,#zoomr,[data-simnav] button';
let SIG='',LAST=null,OBS=[],prev=new Map(),lastC=0,lastK=0,FONT='600 13px "Source Sans 3",sans-serif';
function gather(){const s=stage.getBoundingClientRect();OBS=[];const R=(e,pad)=>{const r=e.getBoundingClientRect();if(r.width>4&&r.height>4)OBS.push([r.left-s.left-pad,r.top-s.top-pad,r.right-s.left+pad,r.bottom-s.top+pad])};
 for(const e of document.querySelectorAll(BOXES))if(vis(e))R(e,4);
 for(const e of stage.children){if(e===cv||e===cv3||e.id==='tip'||e.classList.contains('hud')||e.matches(BOXES)||!vis(e))continue;if(getComputedStyle(e).position==='absolute')R(e,4)}}
const hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const cross=(a,b)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a[0],a[1],b[0])*o(a[0],a[1],b[1])<0&&o(b[0],b[1],a[0])*o(b[0],b[1],a[1])<0};
const CAND=[];for(const d of[20,34,52,74,100,130,164])for(let k=0;k<12;k++)CAND.push([d,k*Math.PI/6]);
function layout(W,H){const P=[];camera.updateMatrixWorld();
 for(const it of VMD.items){const w=it.get();if(!w)continue;const v=w.project(camera);if(v.z>1||Math.abs(v.x)>0.98||Math.abs(v.y)>0.98)continue;const x=(v.x+1)/2*W,y=(1-v.y)/2*H;if(OBS.some(o=>x>o[0]&&x<o[2]&&y>o[1]&&y<o[3]))continue;P.push({it,x,y})}
 if(!P.length)return[];P.sort((a,b)=>b.it.p-a.it.p);
 const cap=window.ARTV&&ARTV.state.open?(small()?9:20):VMD.labels==='all'?(small()?12:26):(small()?6:8);if(P.length>cap)P.length=cap;
 let mx=0,my=0;for(const p of P){mx+=p.x;my+=p.y}mx/=P.length;my/=P.length;
 const out=[],boxes=[],lines=[];cx.font=FONT;const h=20,np=new Map();
 for(const p of P){const w=Math.ceil(cx.measureText(p.it.t).width)+12;const oa=Math.atan2(p.y-my,p.x-mx),last=prev.get(p.it.id);let best=null,bs=1e9;
  for(let i=0;i<CAND.length;i++){const[d,a]=CAND[i],X=p.x+Math.cos(a)*(d+w*0.32*Math.abs(Math.cos(a))+(Math.abs(Math.cos(a))>0.3?w*0.18:0)),Y=p.y+Math.sin(a)*d;const b=[X-w/2,Y-h/2,X+w/2,Y+h/2];
   if(b[0]<4||b[1]<4||b[2]>W-4||b[3]>H-4)continue;const bp=[b[0]-3,b[1]-3,b[2]+3,b[3]+3];if(boxes.some(o=>hit(bp,o))||OBS.some(o=>hit(b,o)))continue;
   let da=Math.abs(a-oa)%(2*Math.PI);if(da>Math.PI)da=2*Math.PI-da;let s=d+da*16+(last===i?-60:0);
   for(const o of P)if(o!==p&&o.x>b[0]-2&&o.x<b[2]+2&&o.y>b[1]-2&&o.y<b[3]+2)s+=28;
   const ln=[[p.x,p.y],[X,Y]];for(const l of lines)if(cross(ln,l))s+=70;for(const o of boxes)if(cross(ln,[[o[0],o[1]],[o[2],o[3]]])||cross(ln,[[o[0],o[3]],[o[2],o[1]]]))s+=90;
   if(p.x>b[0]-3&&p.x<b[2]+3&&p.y>b[1]-3&&p.y<b[3]+3)s+=60;
   if(s<bs){bs=s;best={i,b,X,Y,ln}}}
  if(!best)continue;np.set(p.it.id,best.i);boxes.push(best.b);lines.push(best.ln);out.push({t:p.it.t,c:p.it.c,x:p.x,y:p.y,b:best.b})}
 prev=np;return out}
function orient(){const d=camera.position.clone().sub(ORB.tg).normalize(),e=camera.matrixWorld.elements,rx=e[0],rz=e[2];
 const n=d.y>0.8?'above':d.y<-0.62?'below':Math.abs(d.x)>0.8?(d.x>0?"the patient's left":"the patient's right"):d.z>=0?(Math.abs(d.x)>0.42?'the front '+(d.x>0?'left':'right'):'the front'):(Math.abs(d.x)>0.42?'the back '+(d.x>0?'left':'right'):'behind');
 const s=Math.abs(rx)>0.45?(rx>0?"Patient's right is on your left":"Patient's left is on your left"):Math.abs(rz)>0.45?(rz>0?'Face is to the right':'Face is to the left'):'';
 const t='👁 Seen from '+n+'. '+s;if(OR.textContent!==t)OR.textContent=t;const on=G.labels.visible||TOUR.on||SC;const ds=on&&SLICE==='off'&&!(ANG.on)?'':'none';if(OR.style.display!==ds)OR.style.display=ds}
function draw(){if(S3()){LAST=null;return}const now=performance.now(),W=stage.clientWidth,H=stage.clientHeight,k=Math.min(3,devicePixelRatio||1);
 if(!VMD.items||now-lastC>300){lastC=now;VMD.items=collect();gather();orient()}
 if(!KEYSIG||now-lastK>500){lastK=now;key()}
 if(cv.width!==Math.round(W*k)||cv.height!==Math.round(H*k)){cv.width=Math.round(W*k);cv.height=Math.round(H*k);SIG=''}
 /* nothing moved since the last layout: keep it */
 const sig=camera.matrixWorld.elements.map(x=>x.toFixed(3)).join()+W+'x'+H;if(sig===SIG&&VMD.items===LAST)return;SIG=sig;LAST=VMD.items;
 cx.setTransform(k,0,0,k,0,0);cx.clearRect(0,0,W,H);
 const L=VMD.placed=VMD.items.length?layout(W,H):[];
 cx.lineWidth=1.4;for(const l of L){const cxm=(l.b[0]+l.b[2])/2,cym=(l.b[1]+l.b[3])/2,ex=Math.max(l.b[0],Math.min(l.b[2],l.x)),ey=Math.max(l.b[1],Math.min(l.b[3],l.y));cx.strokeStyle='#05080ccc';cx.lineWidth=3.4;cx.beginPath();cx.moveTo(l.x,l.y);cx.lineTo(ex,ey);cx.stroke();cx.strokeStyle=l.c;cx.lineWidth=1.4;cx.stroke();cx.fillStyle=l.c;cx.beginPath();cx.arc(l.x,l.y,2.8,0,7);cx.fill();cx.strokeStyle='#05080c';cx.lineWidth=1;cx.stroke()}
 cx.font=FONT;cx.textAlign='center';cx.textBaseline='middle';for(const l of L){const[a,b,c,d]=l.b;cx.fillStyle='rgba(9,14,20,.88)';cx.strokeStyle=l.c;cx.lineWidth=1;cx.beginPath();const r=6;cx.moveTo(a+r,b);cx.arcTo(c,b,c,d,r);cx.arcTo(c,d,a,d,r);cx.arcTo(a,d,a,b,r);cx.arcTo(a,b,c,b,r);cx.closePath();cx.fill();cx.stroke();cx.fillStyle=l.c;cx.fillText(l.t,(a+c)/2,(b+d)/2+0.5)}}
VMD.refresh=()=>{KEYSIG='';VMD.items=null};VMD.draw=draw;VMD.entries=entries;
G.labels.traverse(o=>{if(o.isSprite){o.layers.mask=0}});
{const _rs=renderSlice;renderSlice=function(){const r=_rs.apply(this,arguments);try{draw()}catch(e){if(!VMD.err){VMD.err=e;console.warn('labels',e)}}return r}}

/* ---------- a dragged guide card never ends up on the view buttons ---------- */
addEventListener('pointerup',()=>setTimeout(()=>{const t=q('#tour'),v=q('#views');if(small()||!vis(t)||!vis(v)||getComputedStyle(v).position!=='absolute')return;const s=stage.getBoundingClientRect(),a=t.getBoundingClientRect(),b=v.getBoundingClientRect();
 if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)t.style.setProperty('top',Math.max(4,b.top-s.top-a.height-6)+'px',t.style.getPropertyPriority('top'))},40));
/* phone: the key sits under the picture, not on top of the brain */
const KB=document.createElement('div');KB.id='vmkey';stage.after(KB);const HOME=LG.parentElement,NEXT=LG.nextSibling;
function place(){const ph=innerWidth<=600;if(ph&&LG.parentElement!==KB)KB.append(LG,PAN);else if(!ph&&LG.parentElement!==HOME){HOME.insertBefore(LG,NEXT&&NEXT.parentElement===HOME?NEXT:null);stage.appendChild(PAN)}}
addEventListener('resize',place);place();
legend();
})();
