/* ===== artview.js: the Arteries view, organized (Alex, 2026-12-27: "gets pretty busy ... not very organized ... that box does
   not properly fold"). One button (or Explore > Arteries only) opens it.
   1. It starts with the main arteries only. "Show" picks one group at a time: circle of Willis, front supply, back supply, surface
      branches, deep perforators, neck and dura, or everything. The camera frames the group; the other main arteries stay as faint
      gray outlines so the group keeps its place.
   2. Each artery family has one color, the same on the model, in the list, on the name labels and in the key.
   3. Cranial nerves, eyes and other landmarks are hidden here (they were most of the clutter); "Nerves" brings them back.
      The smallest twigs are off until "Fine twigs" or Everything.
   4. The box sits at the top of the side menu (under the 3D view on phones), so nothing covers the arteries. ⧉ Pop out makes it a
      movable window. Fold leaves one line.
   5. Closing puts the brain back the way it was.
   ST.sel holds the ids that are switched on. A new artery needs a family in FAM and, to be in a group, a match in SETS.
   viewmodes.js reads ARTV.names() for labels and ARTV.key() for the color key; index.html skips flow dots where e._faint. ===== */
(()=>{
if(typeof E==='undefined'||typeof G==='undefined')return;
const FAM=[
 ['ica','Internal carotid (ICA)','#e8475c',/^[LR]_(CCA|ICAc|ICA|ICAt|oph|SHA|AChA|AChc)$/],
 ['aca','Anterior cerebral (ACA)','#3fa7e0',/^[LR]_(A1|A2|peri|callo|acav\d|aOrb|aFP|aPrec|HEU|mlsa\d)$/],
 ['mca','Middle cerebral (MCA)','#f0803c',/^[LR]_(M1p|M1d|M2s|M2i|m(?!PCh)[A-Z]\w*|lsa\d)$/],
 ['pca','Posterior cerebral (PCA)','#9a7cf0',/^[LR]_(P1|P2|calc|locc|pocc|ptemp|th0|th1|mPCh|lPCh)$/],
 ['cow','Communicating (ACom, PCom)','#f2d24c',/^([LR]_(PCom|TTh)|ACom)$/],
 ['vb','Vertebral and basilar','#2fc4a4',/^([LR]_(VA2|VA3|VAp|VAd|pon\d|medl)|BA_lo|BA_up|MIDBp)$/],
 ['cbl','Cerebellar (SCA, AICA, PICA)','#8fd14f',/^[LR]_(PICA|AICA|SCA|LABY)$/],
 ['eca','External carotid and dura','#c79a78',/^[LR]_(ECA|MAX|MMA|MMAa|MMAp|STA)$/],
 ['sp','Spinal','#e58ac0',/^([LR]_(ASAr|PSA)|ASA)$/]];
const ARTS=E.filter(e=>e.kind==='art');
const baseId=e=>e.id.replace(/_tw\d+$/,'');
const famOf=e=>{const b=baseId(e);for(const f of FAM)if(f[3].test(b))return f[0];return'oth'};
for(const e of ARTS)e.fam=famOf(e);
if(ARTS.some(e=>e.fam==='oth'))FAM.push(['oth','Other small arteries','#c0c0c0',/$^/]);
const DEEP=/^([LR]_(lsa\d|mlsa\d|HEU|AChA|AChc|th0|th1|TTh|mPCh|lPCh|pon\d|medl|SHA)|MIDBp)$/;
const MAIN=/^([LR]_(ICA|ICAt|A1|A2|peri|callo|M1p|M1d|M2s|M2i|P1|P2|PCom|VAp|VAd|SCA|AICA|PICA)|ACom|BA_lo|BA_up)$/;
const NECK=/^[LR]_(CCA|ICAc|ECA|MAX|MMA|MMAa|MMAp|STA|VA2|VA3)$/;
/* key, button, what it is, ids, camera (angle round, angle down) */
const SETS=[
 ['main','Main arteries','The large arteries, where most big strokes and aneurysms happen.',b=>MAIN.test(b),.45,1.3],
 ['cow','Circle of Willis','The ring under the brain, seen from below: ACom, A1, ICA, PCom, P1 and the basilar tip.',b=>/^([LR]_(ICAt|A1|PCom|P1)|ACom|BA_up)$/.test(b),0,2.72],
 ['front','Front supply','What each carotid feeds: ICA, ACA and MCA with their named branches.',(b,e)=>/^(ica|aca|mca)$/.test(e.fam)&&!DEEP.test(b)&&!NECK.test(b),1.15,1.4],
 ['back','Back supply','What the vertebral arteries feed: basilar, cerebellar arteries and PCA.',(b,e)=>/^(vb|cbl|pca)$/.test(e.fam)&&!DEEP.test(b)&&!NECK.test(b)&&b.slice(2)!=='LABY',2.3,1.4],
 ['surf','Surface branches','Named branches on the surface of the brain. Each one matches a stroke pattern.',(b,e)=>/^(aca|mca|pca)$/.test(e.fam)&&!DEEP.test(b)&&!/^._(A1|A2|M1|M2|P1|P2)/.test(b),1.25,1.2],
 ['deep','Deep perforators','Tiny end arteries to the basal ganglia, capsule, thalamus and brainstem: lacunes and deep bleeds.',b=>DEEP.test(b),.4,1.35],
 ['neck','Neck and dura','Carotid and vertebral arteries in the neck, the external carotid and the middle meningeal artery.',b=>NECK.test(b)||/^._ICA$/.test(b),1,1.45],
 ['all','Everything','All arteries at once, with the smallest twigs.',()=>true,.5,1.3]];
const nameOf=e=>(e.deco?(EI[baseId(e)]||e).label:e.label).replace(/^(Left|Right)\s+/,'');
const ST={open:false,opening:false,side:'B',set:'main',sel:new Set(),col:true,twigs:false,nerves:false,exp:{},min:false,was:null};
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
/* ---------- paint ---------- */
const MAT={};for(const f of FAM)MAT[f[0]]=new THREE.MeshPhysicalMaterial({color:new THREE.Color(f[2]).multiplyScalar(.74),roughness:.55,clearcoat:.2,envMapIntensity:.4});
const FAINT=new THREE.MeshStandardMaterial({color:0x8796a4,roughness:.9,transparent:true,opacity:.16,depthWrite:false});
const OURS=new Set([FAINT,...Object.values(MAT)]);
const sideOK=e=>ST.side==='B'||e.S==='M'||e.S===ST.side;
/* from below, the big trunks in front of the ring would cover it, so there they are not drawn at all */
const AWAY=/^([LR]_(ICA|VAp|VAd|PICA|AICA)|BA_lo)$/;
const isOn=e=>sideOK(e)&&ST.sel.has(baseId(e))&&(!e.deco||ST.twigs);
function paint(){for(const e of ARTS){const m=e.mesh.material;if(ST.open){if(m!==VM.art&&!OURS.has(m)){e._faint=false;continue}/* low flow, spasm and blocked keep their own colors */
   e._faint=!isOn(e);e.mesh.material=e._faint?FAINT:ST.col?MAT[e.fam]:VM.art}
  else{e._faint=false;if(OURS.has(m))e.mesh.material=VM.art}}}
function apply(){if(!ST.open)return;for(const e of ARTS)e.mesh.visible=isOn(e)||!e.deco&&sideOK(e)&&MAIN.test(e.id)&&!(ST.set==='cow'&&AWAY.test(e.id));
 syncGhosts();paint();if(typeof DIRTY!=='undefined')DIRTY=true;ui();if(window.VIEWMODES&&VIEWMODES.refresh)VIEWMODES.refresh()}
/* the invisible tap targets along the ICA follow the ICA itself */
function syncGhosts(){for(const m of G.art.children){const n=m.userData&&m.userData.name;if(!n||!/ ICA (cervical|petrous|lacerum|cavernous|clinoid|ophthalmic) segment/.test(n))continue;const e=EI[(/^Left/.test(n)?'L':'R')+'_ICA'];m.visible=!!(e&&e.mesh.visible)}}
if(typeof paintVessels==='function'){const _pv=paintVessels;paintVessels=function(){const r=_pv.apply(this,arguments);if(ST.open)paint();return r}}
function pick(k){const s=SETS.find(x=>x[0]===k);ST.set=k;ST.sel=new Set(ARTS.filter(e=>!e.deco&&s[3](baseId(e),e)).map(baseId));ST.twigs=k==='all'}
/* fit what is switched on into the free part of the 3D view */
function frame(th,ph){const es=ARTS.filter(e=>!e.deco&&isOn(e));if(!es.length||typeof fly!=='function')return;if(ST.side==='R')th=-th;
 const f=V(Math.sin(ph)*Math.sin(th),Math.cos(ph),Math.sin(ph)*Math.cos(th)),r=V(Math.cos(th),0,-Math.sin(th)),u=f.clone().cross(r),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
 for(const e of es)for(const p of e.smp)[r,u,f].forEach((a,i)=>{const d=p.dot(a);lo[i]=Math.min(lo[i],d);hi[i]=Math.max(hi[i],d)});
 const c=V(0,0,0);[r,u,f].forEach((a,i)=>c.addScaledVector(a,(lo[i]+hi[i])/2));const t=Math.tan(camera.fov*Math.PI/360),h=(hi[1]-lo[1])/2,w=(hi[0]-lo[0])/2;
 fly(th,ph,Math.min(60,Math.max(ST.set==='cow'?18:13,Math.max(h/(t*.74),w/(t*camera.aspect*.84))+(hi[2]-lo[2])*.3)),c)}
/* ---------- the box ---------- */
const st=document.createElement('style');st.textContent=`#artv{display:none;order:-4;background:#0f1a22;color:#e6eef3;border:1px solid #2f8fa3;border-radius:12px;margin:10px 10px 4px;font-size:13.5px;flex-shrink:0;overflow:hidden}
#artv.fl{position:absolute;z-index:40;left:12px;top:92px;margin:0;width:min(340px,calc(100% - 24px));max-height:calc(100% - 170px);overflow:auto;box-shadow:0 8px 24px #0008;resize:both;min-width:240px}
#artv.min,#artv.fl.min{height:auto!important;min-height:0!important;resize:none;overflow:hidden}#artv.fl.min{width:auto!important;min-width:0}
#artv .ah{display:flex;align-items:center;gap:6px;background:#14222c;padding:6px 8px 6px 12px}#artv.fl .ah{position:sticky;top:0;z-index:1;cursor:move;touch-action:none}
#artv .ah b{flex:1;font-size:14.5px;min-width:0}#artv .ah small{font-weight:400;color:#9db3c4;font-size:13px}
#artv button{background:#1b2a35;color:#e6eef3;border:1px solid #33505f;border-radius:8px;padding:5px 9px;font:600 13px/1.2 "Source Sans 3",sans-serif;cursor:pointer;min-height:32px}
#artv button.on{background:#1f8fa8;border-color:#2bc4e0;color:#fff}
#artv h4{margin:0 0 5px;font-size:13px;color:#9fc4d6;font-weight:700}#artv .sc{padding:9px 12px 0}#artv .sc p{margin:6px 0 0;color:#b9c9d6;line-height:1.35}
#artv .g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:5px}#artv .rw{display:flex;flex-wrap:wrap;gap:5px}#artv .rw button{flex:1 1 auto}
#artv .fl0{margin:10px 0 0;border-top:1px solid #22323d}
#artv .fr{display:flex;align-items:center;gap:6px;padding:3px 8px 3px 12px;border-bottom:1px solid #1c2a33}#artv .fr label{flex:1;display:flex;align-items:center;gap:8px;cursor:pointer;min-width:0;min-height:32px}#artv .fr.aoff label{color:#8496a3}
#artv .dot{width:13px;height:13px;border-radius:50%;flex:none}#artv .aoff .dot{opacity:.4}#artv .cnt{color:#8aa3b2;font-size:13px;white-space:nowrap}#artv input{width:17px;height:17px;flex:none;accent-color:#2bc4e0}
#artv .al{padding:2px 12px 6px 34px;border-bottom:1px solid #1c2a33}#artv .al div{display:flex;align-items:center;gap:8px;padding:4px 0}#artv .al span{flex:1;cursor:pointer;text-decoration:underline dotted #5a7686}
body.s3on #artv{display:none!important}`;document.head.appendChild(st);
const P=document.createElement('div');P.id='artv';P.setAttribute('role','region');P.setAttribute('aria-label','Arteries');
const stage=document.querySelector('.stage')||document.body,side=document.querySelector('aside.panel');
/* in the side menu unless the menu is hidden or the person popped the box out */
const wide=()=>innerWidth>960,canDock=()=>!!side&&getComputedStyle(side).display!=='none';
function place(){const dock=canDock()&&!(wide()&&get('artv.float')==='1'),home=dock?side:stage;P.classList.toggle('fl',!dock);
 if(P.parentElement!==home){for(const k of['left','top','right','bottom','width','height','position'])P.style.removeProperty(k);home.insertBefore(P,dock?home.firstChild:null)}}
place();
const esc2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const members=k=>ARTS.filter(e=>e.fam===k&&!e.deco&&sideOK(e));
const labelsOn=()=>!window.VIEWMODES||VIEWMODES.labels!=='off';
function ui(){if(!ST.open)return;const s=SETS.find(x=>x[0]===ST.set),B=(a,t,on,ti)=>`<button type="button" data-a="${a}" aria-pressed="${!!on}" class="${on?'on':''}"${ti?` title="${ti}"`:''}>${t}</button>`;
 P.classList.toggle('min',ST.min);
 let h=`<div class="ah"><b>Arteries${ST.min?` <small>${s?s[1]:'my own choice'}</small>`:''}</b><button type="button" data-a="min" aria-expanded="${!ST.min}">${ST.min?'▸ Open':'– Fold'}</button>${wide()&&canDock()&&!ST.min?`<button type="button" data-a="pop">${P.classList.contains('fl')?'⇥ Put in side menu':'⧉ Pop out'}</button>`:''}<button type="button" data-a="x" aria-label="Close arteries">✕</button></div>`;
 if(!ST.min){
  h+=`<div class="sc"><h4>Show</h4><div class="g2">${SETS.map(x=>`<button type="button" data-set="${x[0]}" aria-pressed="${ST.set===x[0]}" class="${ST.set===x[0]?'on':''}">${x[1]}</button>`).join('')}</div><p>${s?s[2]:'Your own choice of arteries.'}</p></div>
  <div class="sc"><h4>Side</h4><div class="rw">${[['B','Both'],['L','Left'],['R','Right']].map(x=>`<button type="button" data-s="${x[0]}" aria-pressed="${ST.side===x[0]}" class="${ST.side===x[0]?'on':''}">${x[1]}</button>`).join('')}</div></div>
  <div class="sc"><h4>Add or remove</h4><div class="rw">${B('names','Names',labelsOn())}${B('col','Colors',ST.col,'One color for each artery family')}${B('flow','Blood flow',G.flow.visible)}${B('twigs','Fine twigs',ST.twigs)}${B('nerves','Nerves',ST.nerves)}${typeof setAngio==='function'?B('ang','Angiogram',typeof ANG!=='undefined'&&ANG.on):''}</div></div><div class="fl0"></div>`;
  for(const[k,n,c]of FAM){const es=members(k);if(!es.length)continue;const names=[...new Set(es.map(nameOf))],on=names.filter(nm=>es.some(e=>nameOf(e)===nm&&ST.sel.has(baseId(e)))).length;
   h+=`<div class="fr${on?'':' aoff'}"><label><input type="checkbox" data-f="${k}" ${on===names.length?'checked':''} data-part="${on&&on<names.length?1:''}"><span class="dot" style="background:${c}"></span><span>${esc2(n)} <span class="cnt">${on} of ${names.length}</span></span></label>
   <button type="button" data-iso="${k}" title="Show only this family">Only</button><button type="button" data-ex="${k}" aria-expanded="${!!ST.exp[k]}" aria-label="List the ${esc2(n)} arteries">${ST.exp[k]?'▾':'▸'}</button></div>`;
   if(ST.exp[k])h+=`<div class="al">${names.map(nm=>`<div><input type="checkbox" data-n="${esc2(nm)}" data-k="${k}" aria-label="${esc2(nm)}" ${es.some(e=>nameOf(e)===nm&&ST.sel.has(baseId(e)))?'checked':''}><span data-go="${esc2(nm)}">${esc2(nm.charAt(0).toUpperCase()+nm.slice(1))}</span></div>`).join('')}</div>`}}
 const sc=P.scrollTop;P.innerHTML=h;P.scrollTop=sc;for(const i of P.querySelectorAll('input[data-part="1"]'))i.indeterminate=true}
const custom=()=>{ST.set=null};
P.addEventListener('click',ev=>{const t=ev.target.closest('button,span[data-go]');if(!t)return;const d=t.dataset;
 if(d.set){pick(d.set);apply();const s=SETS.find(x=>x[0]===d.set);frame(s[4],s[5])}
 else if(d.s){ST.side=d.s;apply()}
 else if(d.iso){custom();ST.sel=new Set(ARTS.filter(e=>e.fam===d.iso&&!e.deco).map(baseId));apply();const s={mca:[1.3,1.35],eca:[1.3,1.4],aca:[-1.2,1.4],pca:[2.6,1.3],cow:[0,2.72],cbl:[2.4,1.45],vb:[.6,1.45],sp:[.3,1.5]}[d.iso]||[.5,1.35];frame(s[0],s[1])}
 else if(d.ex){ST.exp[d.ex]=!ST.exp[d.ex];ui()}else if(d.go)go(d.go);
 else switch(d.a){case'x':close(true);break;case'min':ST.min=!ST.min;apply();break;
  case'pop':put('artv.float',P.classList.contains('fl')?'0':'1');place();ui();break;
  case'names':if(window.VIEWMODES){VIEWMODES.labels=labelsOn()?'off':'key';put('vm.labels',VIEWMODES.labels)}apply();break;
  case'col':ST.col=!ST.col;apply();break;case'twigs':ST.twigs=!ST.twigs;apply();break;
  case'flow':setLayer('flow',!G.flow.visible);ui();break;case'nerves':ST.nerves=!ST.nerves;setLayer('land',ST.nerves);apply();break;
  case'ang':setAngio(!ANG.on,'ap','art');ui();break}});
P.addEventListener('change',ev=>{const t=ev.target,k=t.dataset.f||t.dataset.k;if(!k)return;const es=ARTS.filter(e=>e.fam===k&&!e.deco&&(t.dataset.f||nameOf(e)===t.dataset.n));custom();for(const e of es)t.checked?ST.sel.add(baseId(e)):ST.sel.delete(baseId(e));apply()});
/* popped out: drag by the title bar (mouse and touch) */
{let dx=0,dy=0,drag=false;P.addEventListener('pointerdown',ev=>{if(!P.classList.contains('fl')||!ev.target.closest('.ah')||ev.target.closest('button'))return;drag=true;const r=P.getBoundingClientRect(),pr=P.offsetParent.getBoundingClientRect();dx=ev.clientX-r.left+pr.left;dy=ev.clientY-r.top+pr.top;P.setPointerCapture(ev.pointerId)});
 P.addEventListener('pointermove',ev=>{if(!drag)return;const pr=P.offsetParent.getBoundingClientRect();P.style.left=Math.max(0,Math.min(pr.width-60,ev.clientX-dx))+'px';P.style.top=Math.max(0,Math.min(pr.height-40,ev.clientY-dy))+'px'});
 P.addEventListener('pointerup',()=>drag=false);P.addEventListener('pointercancel',()=>drag=false)}
/* a name in the list: switch it on, fly to it and open its study card */
function go(nm){if(typeof XE==='undefined'||typeof selectX!=='function')return;const want=(ST.side==='R'?'Right ':'Left ')+nm;let i=XE.findIndex(x=>x.name===want);if(i<0)i=XE.findIndex(x=>x.name===nm||x.name.replace(/^(Left|Right)\s+/,'')===nm);if(i<0)return;
 for(const e of ARTS)if(!e.deco&&nameOf(e)===nm&&!ST.sel.has(baseId(e))){ST.sel.add(baseId(e));custom()}
 ST.opening=true;try{selectX(i)}finally{ST.opening=false}apply()}
/* ---------- open and close ---------- */
const _arto=typeof XV!=='undefined'&&XV.arto;
function open(k){if(!ST.open){const L={};for(const g in G)L[g]=G[g].visible;ST.was={L,vis:ARTS.map(e=>e.mesh.visible),op:+document.getElementById('op').value}}
 ST.opening=true;try{if(_arto)_arto();if(typeof setAngio==='function')setAngio(false)}finally{ST.opening=false}
 ST.open=true;ST.min=false;ST.nerves=false;setLayer('land',false);if(typeof PTS!=='undefined')PTS.material.opacity=.45;
 place();P.style.display='block';if(!P.classList.contains('fl')&&wide())side.scrollTop=0;btn.classList.add('on');
 pick(k||'main');apply();const s=SETS.find(x=>x[0]===ST.set);frame(s[4],s[5])}
function close(back){if(!ST.open)return;ST.open=false;P.style.display='none';btn.classList.remove('on');for(const c of document.querySelectorAll('#xviews .chip[data-xv=arto]'))c.classList.remove('on');
 if(typeof PTS!=='undefined')PTS.material.opacity=1;for(const e of ARTS)e.mesh.visible=true;if(typeof HIDDEN!=='undefined'&&HIDDEN&&typeof hideHemi==='function')hideHemi(HIDDEN);syncGhosts();paint();
 if(back&&ST.was){const w=ST.was;if(typeof setAngio==='function')setAngio(false);for(const[k]of LAYERS)if(k in w.L)setLayer(k,w.L[k]);setOpacity(w.op);ARTS.forEach((e,i)=>e.mesh.visible=w.vis[i]);syncGhosts()}ST.was=null;
 if(typeof DIRTY!=='undefined')DIRTY=true;if(window.VIEWMODES&&VIEWMODES.refresh)VIEWMODES.refresh()}
/* any other view closes this one */
if(typeof viewReset==='function'){const _vr=viewReset;viewReset=function(){if(ST.open&&!ST.opening)close();return _vr.apply(this,arguments)}}
const btn=document.createElement('button');btn.className='vb';btn.id='artvBtn';btn.textContent='Arteries';btn.onclick=()=>ST.open?close(true):open();
const vw=document.getElementById('views');if(vw){const ang=document.getElementById('angBtn');vw.insertBefore(btn,ang||vw.firstChild)}
const replace=()=>{if(ST.open){place();ui()}};addEventListener('resize',replace);new MutationObserver(replace).observe(document.body,{attributes:true,attributeFilter:['class']});
/* ---------- for the label layer and the key ---------- */
const SHORT={ICAt:'ICA',ICA:'ICA',A1:'ACA A1',A2:'ACA A2',peri:'Pericallosal',callo:'Callosomarginal',M1p:'MCA M1',M2s:'M2 superior',M2i:'M2 inferior',P1:'PCA P1',P2:'PCA P2',PCom:'PCom',VAp:'Vertebral V4',SCA:'SCA',AICA:'AICA',PICA:'PICA',
 CCA:'Common carotid',ICAc:'ICA in the neck',ECA:'External carotid',MAX:'Maxillary',MMA:'Middle meningeal',MMAa:'Meningeal, front branch',MMAp:'Meningeal, back branch',STA:'Superficial temporal',VA2:'Vertebral V2',VA3:'Vertebral V3',
 oph:'Ophthalmic',AChA:'Anterior choroidal',HEU:'Heubner',lsa1:'Lenticulostriates (MCA)',mlsa0:'Medial lenticulostriates (ACA)',th0:'Thalamoperforating',th1:'Thalamogeniculate',TTh:'Tuberothalamic',mPCh:'Medial posterior choroidal',lPCh:'Lateral posterior choroidal',SHA:'Superior hypophyseal',pon0:'Pontine perforators',medl:'Lateral medullary',LABY:'Labyrinthine',
 mOrb:'Orbitofrontal',mPref:'Prefrontal',mPrec:'Precentral',mCent:'Central',mAPar:'Anterior parietal',mPPar:'Posterior parietal',mAng:'Angular',mPTmp:'Posterior temporal',mMTmp:'Middle temporal',mATmp:'Anterior temporal',calc:'Calcarine',locc:'Lateral occipital',pocc:'Parieto-occipital',ptemp:'Inferior temporal',aOrb:'Medial orbitofrontal',aFP:'Frontopolar',aPrec:'Precuneal',PSA:'Posterior spinal'};
const MID={ACom:'ACom',BA_lo:'Basilar',MIDBp:'Midbrain perforators',ASA:'Anterior spinal'};
const HUE=Object.fromEntries(FAM.map(f=>[f[0],f[2]]));let near='L';
/* both sides look the same, so only the side nearer the viewer gets names */
function names(){if(camera.position.x>2)near='L';else if(camera.position.x<-2)near='R';const S=ST.side==='B'?near:ST.side,out=[],seen=new Set();
 for(const e of ARTS){if(e.deco||!isOn(e)||!e.mesh.visible||e.S!=='M'&&e.S!==S)continue;const b=e.id,t=MID[b]||SHORT[b.slice(2)];if(!t||seen.has(t)||b.slice(2)==='ICA'&&ST.sel.has(S+'_ICAt'))continue;seen.add(t);
  out.push({id:'av:'+t,t,c:ST.col?HUE[e.fam]:'#ffc2c8',get:()=>midPt(e,b.slice(2)==='P2'?.6:.5),p:2+e.r*20+(b==='ACom'||/PCom/.test(b)?2:0)})}return out}
/* the open box already lists the colors, so the key over the model only needs them when the box is folded */
const key=()=>ST.col?ST.min?FAM.filter(f=>ARTS.some(e=>e.fam===f[0]&&!e._faint&&e.mesh.visible&&e.mesh.material===MAT[f[0]])).map(f=>[f[2],f[1].replace(/ \(.*/,'')]):[]:null;
window.ARTV={open:k=>open(k),close:()=>close(true),state:ST,apply,names,key,ours:m=>OURS.has(m)};
if(typeof XV!=='undefined')XV.arto=XV.artv=()=>{open();return'Arteries only. Pick a group in the Arteries box: main arteries, circle of Willis, front or back supply, surface branches, deep perforators, or neck and dura.'};
})();
