/* ===== artview.js: Arteries view. One button opens the arteries with the brain see-through and a movable,
   resizable panel: every artery family (carotid/ICA, external carotid and meningeal, ACA, MCA, PCA, circle of Willis
   communicating, vertebral and basilar, cerebellar, spinal) can be switched on or off, isolated with "Only", opened
   to switch single arteries, and coloured by family. Side filter: both, left, right. Loaded last (defer). ===== */
(()=>{
if(typeof E==='undefined'||typeof G==='undefined')return;
const FAM=[
 ['ica','Carotid and ICA','#e8364a',/^[LR]_(CCA|ICAc|ICA|ICAt|oph|SHA|AChA|AChc)$/],
 ['eca','External carotid and meningeal','#f08a4b',/^[LR]_(ECA|MAX|MMA|MMAa|MMAp|STA)$/],
 ['aca','ACA (anterior cerebral)','#3fa7e0',/^[LR]_(A1|A2|peri|callo|acav\d|aOrb|aFP|aPrec|HEU|mlsa\d)$/],
 ['mca','MCA (middle cerebral)','#f2c94c',/^[LR]_(M1p|M1d|M2s|M2i|m[A-Z]\w*|lsa\d)$/],
 ['pca','PCA (posterior cerebral)','#a77be0',/^[LR]_(P1|P2|calc|locc|pocc|ptemp|th0|th1|mPCh|lPCh)$/],
 ['cow','Communicating (circle of Willis)','#4fd1b0',/^([LR]_(PCom|TTh)|ACom)$/],
 ['vb','Vertebral and basilar','#ff6fae',/^([LR]_(VA2|VA3|VAp|VAd|pon\d)|BA_lo|BA_up|MIDBp)$/],
 ['cbl','Cerebellar (PICA, AICA, SCA)','#56c7e3',/^[LR]_(PICA|AICA|SCA|medl|LABY)$/],
 ['sp','Spinal','#9be15d',/^([LR]_(ASAr|PSA)|ASA)$/]];
const ARTS=E.filter(e=>e.kind==='art');
const baseId=e=>e.id.replace(/_tw\d+$/,'');
const famOf=e=>{const b=baseId(e);for(const f of FAM)if(f[3].test(b))return f[0];return'oth'};
for(const e of ARTS)e.fam=famOf(e);
if(ARTS.some(e=>e.fam==='oth'))FAM.push(['oth','Other small arteries','#c0c0c0',/$^/]);
const nameOf=e=>(e.deco?(EI[baseId(e)]||e).label:e.label).replace(/^(Left|Right)\s+/,'');
const ST={open:false,side:'B',iso:null,off:new Set(),col:false,exp:{}};
const MAT={};for(const f of FAM){const m=VM.art.clone();m.color.set(f[2]);m.emissive=new THREE.Color(f[2]).multiplyScalar(0.18);MAT[f[0]]=m}
const sideOK=e=>ST.side==='B'||e.S==='M'||e.S===ST.side;
function apply(){if(!ST.open)return;for(const e of ARTS){const on=sideOK(e)&&(!ST.iso||e.fam===ST.iso)&&!ST.off.has(e.fam)&&!ST.off.has('n:'+nameOf(e));e.mesh.visible=on}
 syncGhosts();paint();ui()}
function syncGhosts(){for(const m of G.art.children){const n=m.userData&&m.userData.name;if(!n||!/ ICA (cervical|petrous|lacerum|cavernous|clinoid|ophthalmic) segment/.test(n))continue;const e=EI[(/^Left/.test(n)?'L':'R')+'_ICA'];m.visible=!!(e&&e.mesh.visible)}}
function paint(){for(const e of ARTS){if(ST.open&&ST.col){if(e.mesh.material===VM.art||e.mesh.material===e._fm)e.mesh.material=e._fm=MAT[e.fam]}else if(e._fm&&e.mesh.material===e._fm)e.mesh.material=VM.art}}
if(typeof paintVessels==='function'){const _pv=paintVessels;paintVessels=function(){const r=_pv.apply(this,arguments);if(ST.open&&ST.col)paint();return r}}
/* ---------- panel ---------- */
const st=document.createElement('style');st.textContent=`#artv{position:absolute;z-index:40;left:12px;top:128px;width:min(330px,calc(100% - 24px));height:min(470px,calc(100% - 200px));min-width:220px;min-height:160px;resize:both;overflow:auto;background:#0f1a22f2;color:#e6eef3;border:1px solid #2a3a46;border-radius:12px;box-shadow:0 8px 24px #0008;font-size:13px;display:none}
#artv .ah{position:sticky;top:0;background:#14222c;padding:6px 8px 6px 10px;display:flex;align-items:center;gap:6px;cursor:move;touch-action:none;border-bottom:1px solid #2a3a46;z-index:1}
#artv .ah b{flex:1;font-size:14px}#artv button{background:#1d2e3a;color:#e6eef3;border:1px solid #33505f;border-radius:8px;padding:4px 8px;font-size:12px;cursor:pointer}
#artv button.on{background:var(--acc,#1fb6d6);color:#04151c;border-color:transparent}#artv .tb{display:flex;flex-wrap:wrap;gap:5px;padding:7px 8px;border-bottom:1px solid #22323d}
#artv .fr{display:flex;align-items:center;gap:6px;padding:5px 8px;border-bottom:1px solid #1c2a33}#artv .fr label{flex:1;display:flex;align-items:center;gap:6px;cursor:pointer;min-width:0}
#artv .dot{width:11px;height:11px;border-radius:50%;flex:none}#artv .cnt{color:#8aa3b2;font-size:11px}#artv input{width:17px;height:17px;flex:none;accent-color:var(--acc,#1fb6d6)}
#artv .al{padding:2px 8px 6px 30px}#artv .al div{display:flex;align-items:center;gap:6px;padding:3px 0}#artv .al span{flex:1;cursor:pointer;text-decoration:underline dotted #5a7686}
#artv .hint{color:#8aa3b2;font-size:11.5px;padding:6px 10px 10px}`;document.head.appendChild(st);
const P=document.createElement('div');P.id='artv';(document.querySelector('.stage')||document.body).appendChild(P);
const esc2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function ui(){if(!ST.open)return;const fams=FAM.filter(f=>ARTS.some(e=>e.fam===f[0]));
 let h=`<div class="ah"><b>Arteries</b><button data-a="min" title="Fold">${ST.min?'▸ Open':'– Fold'}</button><button data-a="x" title="Close">✕</button></div>${ST.min?'':`<div class="tb">
 <button data-s="B" class="${ST.side==='B'?'on':''}">Both sides</button><button data-s="L" class="${ST.side==='L'?'on':''}">Left</button><button data-s="R" class="${ST.side==='R'?'on':''}">Right</button>
 <button data-a="all">All on</button><button data-a="none">All off</button><button data-a="col" class="${ST.col?'on':''}">Colour by artery</button>${ST.iso?'<button data-a="uniso" class="on">Show all families</button>':''}</div>`}`;
 if(!ST.min)
 for(const[k,n,c]of fams){const es=ARTS.filter(e=>e.fam===k&&sideOK(e));const names=[...new Set(es.filter(e=>!e.deco).map(nameOf))];
  const on=!ST.off.has(k)&&(!ST.iso||ST.iso===k);
  h+=`<div class="fr"><label><input type="checkbox" data-f="${k}" ${on?'checked':''}><span class="dot" style="background:${c}"></span><span>${esc2(n)} <span class="cnt">${names.length}</span></span></label>
  <button data-iso="${k}" class="${ST.iso===k?'on':''}">Only</button><button data-ex="${k}">${ST.exp[k]?'▾':'▸'}</button></div>`;
  if(ST.exp[k])h+=`<div class="al">${names.sort().map(nm=>`<div><input type="checkbox" data-n="${esc2(nm)}" ${ST.off.has('n:'+nm)?'':'checked'}><span data-go="${esc2(nm)}">${esc2(nm.charAt(0).toUpperCase()+nm.slice(1))}</span></div>`).join('')}</div>`}
 if(!ST.min)h+=`<div class="hint">Tick or untick to turn arteries on and off. "Only" isolates one family. Open ▸ to switch single arteries; tap a name for its study card. Drag the top bar to move, the corner to resize.</div>`;
 const sc=P.scrollTop;P.innerHTML=h;P.scrollTop=sc}
P.addEventListener('click',ev=>{const t=ev.target.closest('button,span[data-go]');if(!t)return;const d=t.dataset;
 if(d.a==='x')close();else if(d.a==='min'){ST.min=!ST.min;P.style.height=ST.min?'auto':'';P.style.resize=ST.min?'none':'';ui()}else if(d.s){ST.side=d.s;apply()}else if(d.a==='all'){ST.off.clear();ST.iso=null;apply()}
 else if(d.a==='none'){FAM.forEach(f=>ST.off.add(f[0]));ST.iso=null;apply()}else if(d.a==='col'){ST.col=!ST.col;apply()}
 else if(d.a==='uniso'){ST.iso=null;apply()}else if(d.iso){ST.iso=ST.iso===d.iso?null:d.iso;ST.off.delete(d.iso);apply();if(ST.iso)frame(ST.iso)}
 else if(d.ex){ST.exp[d.ex]=!ST.exp[d.ex];ui()}else if(d.go){go(d.go)}});
P.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.f){const k=t.dataset.f;if(t.checked){ST.off.delete(k);if(ST.iso&&ST.iso!==k)ST.iso=null}else{ST.off.add(k);if(ST.iso===k)ST.iso=null}apply()}
 else if(t.dataset.n!=null){const k='n:'+t.dataset.n;t.checked?ST.off.delete(k):ST.off.add(k);apply()}});
/* drag by the header (mouse and touch) */
{let dx=0,dy=0,drag=false;P.addEventListener('pointerdown',ev=>{if(!ev.target.closest('.ah')||ev.target.closest('button'))return;drag=true;const r=P.getBoundingClientRect(),pr=P.offsetParent.getBoundingClientRect();dx=ev.clientX-r.left+pr.left;dy=ev.clientY-r.top+pr.top;P.setPointerCapture(ev.pointerId)});
 P.addEventListener('pointermove',ev=>{if(!drag)return;const pr=P.offsetParent.getBoundingClientRect();P.style.left=Math.max(0,Math.min(pr.width-60,ev.clientX-dx))+'px';P.style.top=Math.max(0,Math.min(pr.height-40,ev.clientY-dy))+'px'});
 P.addEventListener('pointerup',()=>drag=false);P.addEventListener('pointercancel',()=>drag=false)}
function go(nm){if(typeof XE==='undefined'||typeof selectX!=='function')return;const want=(ST.side==='R'?'Right ':'Left ')+nm;let i=XE.findIndex(x=>x.name===want);if(i<0)i=XE.findIndex(x=>x.name===nm||x.name.replace(/^(Left|Right)\s+/,'')===nm);if(i<0)return;
 const keep=ST.open;selectX(i);if(keep){ST.open=true;P.style.display='block';apply()}}
function frame(k){const es=ARTS.filter(e=>e.fam===k&&e.mesh.visible&&!e.deco);if(!es.length||typeof fly!=='function')return;const b=new THREE.Box3();for(const e of es)for(const p of e.smp)b.expandByPoint(p);
 const c=b.getCenter(new THREE.Vector3()),r=b.getSize(new THREE.Vector3()).length();const th={mca:Math.PI/2,eca:Math.PI/2,aca:-Math.PI/2,pca:Math.PI*0.85,cbl:Math.PI*0.8,vb:Math.PI*0.75,sp:Math.PI*0.8}[k];
 fly(th==null?0.5:(ST.side==='R'&&th===Math.PI/2?-th:th),k==='cow'?Math.PI-0.4:1.45,Math.min(32,Math.max(16,r*1.6)),c)}
function open(){if(XV&&XV.arto)XV.arto();if(typeof setAngio==='function')setAngio(false);ST.open=true;P.style.display='block';btn.classList.add('on');apply()}
function close(){ST.open=false;P.style.display='none';btn.classList.remove('on');for(const e of ARTS)e.mesh.visible=true;if(typeof HIDDEN!=='undefined'&&HIDDEN&&typeof hideHemi==='function')hideHemi(HIDDEN);syncGhosts();paint()}
/* any other view resets the filter */
if(typeof viewReset==='function'){const _vr=viewReset;viewReset=function(){if(ST.open&&!ST.opening)close();return _vr.apply(this,arguments)}}
const _open=open;const openSafe=()=>{ST.opening=true;try{_open()}finally{ST.opening=false}};
const btn=document.createElement('button');btn.className='vb';btn.id='artvBtn';btn.textContent='Arteries';btn.onclick=()=>ST.open?close():openSafe();
const vw=document.getElementById('views');if(vw){const ang=document.getElementById('angBtn');vw.insertBefore(btn,ang||vw.firstChild)}
window.ARTV={open:openSafe,close,state:ST,apply};
if(typeof XE!=='undefined'&&typeof XV!=='undefined'){XV.artv=()=>{openSafe();return'Arteries view: switch each artery family on or off, isolate one with "Only", or colour them by family.'}}
})();
