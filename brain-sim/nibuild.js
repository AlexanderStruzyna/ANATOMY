/* Build a tumor, infection or hydrocephalus case (the injury builder next to it covers bleeds, fractures and strokes).
   A build starts one of the engine's own non-injury models (PRE entries) at a chosen stage of its untreated course,
   so the 3D brain, the vital signs, the imaging tab and the treatments all follow the simulator's own model.
   The place of each lesion is fixed by the model; that is said on the form. Link: ?nib=<problem>.<stage 0-2>. */
(function(){
if(typeof PRE==='undefined'||typeof start!=='function'||typeof setT!=='function')return;
const box=document.querySelector('#mixbox');if(!box||document.querySelector('#nibgo'))return;
const go0=document.querySelector('#mixgo');
// [key, preset id, label, where it sits, words a typed description may use]
const P=[
 ['gbm','gbm','Glioblastoma','left frontal lobe','glioblastoma|gbm|high grade glioma|malignant glioma|ring enhancing|butterfly|grade 4'],
 ['mets','mets','Brain metastases (4)','both sides and the cerebellum','metastas|mets|secondaries|lung cancer|breast cancer|melanoma|spread to the brain|multiple lesions'],
 ['men','menin','Meningioma','over the right motor strip','meningioma|dural tail|extra-axial|extra axial|falx tumor'],
 ['lgg','lgg','Low-grade glioma','left temporal lobe','low grade glioma|low-grade glioma|lgg|astrocytoma|oligodendroglioma|idh|first seizure tumor'],
 ['pit','pit','Pituitary macroadenoma','under the optic chiasm','pituitary|adenoma|macroadenoma|bitemporal|chiasm|tunnel vision|prolactinoma'],
 ['vs','vsch','Vestibular schwannoma','left cerebellopontine angle','schwannoma|acoustic neuroma|acoustic|hearing loss|cerebellopontine|cp angle|tinnitus one ear'],
 ['pf','pft','Medulloblastoma (child)','fourth ventricle','medulloblastoma|posterior fossa tumor|fourth ventricle tumor|child with morning vomiting|vermis'],
 ['bmen','emen','Bacterial meningitis','the coverings of the whole brain','meningitis|stiff neck|neck stiffness|pneumococc|meningococc|kernig|brudzinski|photophobia and fever'],
 ['hsv','ehsv','Herpes (HSV) encephalitis','left temporal lobe','encephalitis|hsv|herpes|acyclovir|fever and confusion|temporal lobe swelling|new seizures with fever'],
 ['hyd','ehyd','Acute hydrocephalus','blocked at the third ventricle','hydrocephalus|colloid cyst|big ventricles|enlarged ventricles|blocked shunt|shunt failure|evd|ventriculomegaly']];
const ST=[['Just found','early|small|incidental|just found|mild|first day|day 1|subtle'],['Established','established|moderate|growing|symptomatic|several days|weeks'],['Late, untreated','advanced|large|huge|late|severe|midline shift|mass effect|herniat|coma|unresponsive|blown pupil|drowsy|vomiting']];
const find=id=>{for(const g in PRE)for(const p of PRE[g]||[])if(p&&p[0]===id)return p;return null};
const LATE={gbm:55,mets:45,men:48,pit:36,vs:60,pf:35,lgg:72};
function when(k,st,S){const tm=S.tmax;if(LATE[k]){const late=Math.min(LATE[k],tm*0.92),early=k==='men'||k==='lgg'||k==='vs'||k==='pit'?tm*0.15:3;return[early,(early+late)/2,late][st]}
 return tm*({bmen:[0.04,0.14,0.34],hsv:[0.08,0.22,0.45],hyd:[0.08,0.35,0.7]}[k]||[0.05,0.3,0.6])[st]}
const css=document.createElement('style');css.textContent='#nibgo{display:block;width:100%;text-align:left;margin:8px 0 12px;scroll-margin-top:64px}#nibgo::after{content:"▾";float:right}#nibgo[aria-expanded=true]::after{content:"▴"}#nibgo[aria-expanded=true]{border-radius:10px 10px 0 0!important;margin-bottom:6px}'
 +'#nibbox{display:none;border:1px solid #2bc4e0;border-top:0;border-radius:0 0 10px 10px;margin:-6px 0 12px;padding:8px 10px 12px;background:#0f161d;color:#dbe5ee;font:13.5px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}#nibbox.on{display:block}'
 +'#nibbox h3{margin:12px 0 5px;font-size:14.5px;color:#e9f1f7}#nibbox p{margin:4px 0}#nibbox .note{color:#93a6b6;font-size:13px}#nibbox .row{display:flex;flex-wrap:wrap;gap:6px}'
 +'#nibbox .ch{font:inherit;font-size:13.5px;min-height:38px;padding:6px 10px;border-radius:9px;border:1px solid #2b3a47;background:#16202a;color:#dbe5ee;cursor:pointer;text-align:left;max-width:100%;overflow-wrap:anywhere}#nibbox .ch.on{border-color:#2bc4e0;background:#12323c;color:#fff}'
 +'#nibbox .ch small{display:block;color:#93a6b6;font-size:13px}#nibbox input[type=text]{flex:1 1 180px;min-width:0;font:inherit;font-size:16px;padding:8px 10px;border-radius:9px;border:1px solid #2b3a47;background:#0b1117;color:#e9f1f7}'
 +'#nibbox .go{font:inherit;font-weight:600;min-height:42px;padding:8px 14px;border-radius:9px;border:1px solid #2bc4e0;background:#12323c;color:#fff;cursor:pointer}#nibbox .res{margin-top:10px;padding:8px 10px;border-radius:9px;background:#13202a;border:1px solid #24424f;overflow-wrap:anywhere}#nibbox .res a{color:#7fd8ee}';
document.head.appendChild(css);
const GO=document.createElement('button');GO.id='nibgo';GO.type='button';if(go0){GO.className=go0.className;GO.style.cssText=go0.style.cssText}GO.textContent='🧱 Build a tumor, infection or hydrocephalus case';GO.setAttribute('aria-expanded','false');
const BX=document.createElement('div');BX.id='nibbox';box.after(GO);GO.after(BX);
const N={k:'gbm',st:1,tx:'',cm:0};const TUM=k=>!!LATE[k];const dOf=V=>2*Math.cbrt(3*V/(4*Math.PI));
function live(){try{return typeof SC!=='undefined'&&SC&&SC.nib}catch(e){return false}}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function read(txt){const t=' '+String(txt||'').toLowerCase().replace(/[^a-z0-9 +-]/g,' ')+' ';let got=null,gs=null;
 for(const p of P)for(const a of p[4].split('|'))if(t.includes(a)&&(!got||a.length>got[1].length))got=[p[0],a];
 for(let i=0;i<ST.length;i++)for(const a of ST[i][1].split('|'))if(t.includes(a)&&(gs==null||i>gs))gs=i;
 let cm=null;const mz=/(\d+(?:\.\d+)?)\s*(cm|mm|centimet|millimet)/.exec(String(txt||'').toLowerCase());if(mz){cm=+mz[1]*(mz[2][0]==='m'?0.1:1);cm=Math.max(1,Math.min(7,Math.round(cm*2)/2))}
 return{k:got&&got[0],st:gs,cm}}
function draw(msg){const p=P.find(q=>q[0]===N.k);
 BX.innerHTML='<p class="note">Bleeds, fractures and strokes are built in the injury builder above. This one starts a tumor, an infection or blocked fluid at the stage you choose and lets the simulator run it from there.</p>'
 +'<h3>Describe it, or pick below</h3><p class="note">For example: large meningioma, meningitis with coma, early hydrocephalus.</p><div class="row"><input type="text" id="nibtx" placeholder="large meningioma" aria-label="Describe the case"><button class="go" id="nibrd" type="button">Read</button></div>'
 +(msg?'<p class="note" id="nibmsg">'+esc(msg)+'</p>':'')
 +'<h3>Problem</h3><div class="row">'+P.map(q=>'<button type="button" class="ch'+(q[0]===N.k?' on':'')+'" data-k="'+q[0]+'">'+esc(q[2])+'<small>'+esc(q[3])+'</small></button>').join('')+'</div>'
 +'<h3>Stage</h3><div class="row">'+ST.map((s,i)=>'<button type="button" class="ch'+(i===N.st?' on':'')+'" data-s="'+i+'">'+esc(s[0])+'</button>').join('')+'</div>'
 +(TUM(N.k)?'<h3>Size of the main tumor</h3><div class="row"><button type="button" class="ch'+(!N.cm?' on':'')+'" data-cm="0">From the stage</button>'+[1,2,3,4,5,6,7].map(c=>'<button type="button" class="ch'+(N.cm===c?' on':'')+'" data-cm="'+c+'">'+c+' cm</button>').join('')+'</div>':'')
 +'<p class="note">The place is fixed by the model ('+esc(p[3])+'). '+(TUM(N.k)?'Pick a size and the 3D tumor, the swelling around it, the pressure and the vital signs are worked out again for that size.':'Swelling, pressure, the vital signs and the imaging follow the stage.')+' Once a case is built, every tap here rebuilds it, so you can watch the 3D brain change.</p>'
 +'<div class="row" style="margin-top:8px"><button class="go" id="nibbd" type="button">Build this case</button></div><div id="nibres"></div>';
 const re=()=>{const on=live();draw();if(on)build(true)};BX.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{N.k=b.dataset.k;re()});BX.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{N.cm=+b.dataset.cm;re()});
 BX.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{N.st=+b.dataset.s;re()});
 const tx=BX.querySelector('#nibtx');tx.value=N.tx||'';const rd=()=>{N.tx=tx.value;const r=read(tx.value);if(!r.k&&r.st==null){draw('I could not find a tumor, infection or hydrocephalus in that. Try a name such as meningioma, metastases, meningitis, encephalitis or hydrocephalus. For a bleed or an injury, use the builder above.');return}
  if(r.k)N.k=r.k;if(r.st!=null)N.st=r.st;N.cm=r.cm&&TUM(N.k)?r.cm:0;const q=P.find(z=>z[0]===N.k);draw('Read as: '+q[2]+', '+ST[N.st][0].toLowerCase()+(N.cm?', about '+N.cm+' cm across':'')+'. Change the choices below if that is not what you meant.')};
 BX.querySelector('#nibrd').onclick=rd;tx.onkeydown=e=>{if(e.key==='Enter')rd()};
 BX.querySelector('#nibbd').onclick=()=>build(true)}
function build(show){const p=P.find(q=>q[0]===N.k),pre=find(p[1]);if(!pre)return false;
 const o=JSON.parse(JSON.stringify(pre[2]));delete o.ai;delete o.cq;
 /* the engine reads the patient, the vital signs and the Step by step from the chip that is marked: mark this problem's own */
 try{document.querySelectorAll('.chip[data-p].on').forEach(c=>c.classList.remove('on'));const ch=document.querySelector('.chip[data-p="'+pre[0]+'"]');if(ch)ch.classList.add('on')}catch(e){}
 const cm=TUM(N.k)?N.cm:0;start(Object.assign({title:p[2]+': '+ST[N.st][0].toLowerCase()+(cm?', '+cm+' cm':''),nib:N.k+'.'+N.st+(cm?'.'+cm:'')},o));
 let size='';try{const t=when(N.k,N.st,SC);setT(t);if(TUM(N.k)){let l=lesMain();if(cm&&l&&l.V>0){const want=4/3*Math.PI*Math.pow(cm/2,3),f=want/l.V;for(const x of pmGet(SC).les){x.v0*=f;if(x.cap)x.cap=Math.max(x.cap*f,x.v0)}setT(Math.max(0,t-0.01));setT(t);l=lesMain()}if(l&&l.V>0)size=' Main tumor now about '+dOf(l.V).toFixed(1)+' cm across ('+Math.round(l.V)+' mL).'}}catch(e){console.warn(e)}
 if(show){const keep=()=>{try{showTab('scen');BX.classList.add('on');GO.setAttribute('aria-expanded','true');if(window.CWSPLIT&&!CWSPLIT.off&&CWSPLIT.phone())CWSPLIT.pin(BX)}catch(e){}};keep();setTimeout(keep,60);setTimeout(()=>{keep();const r=BX.querySelector('#nibres');if(r)r.scrollIntoView({block:'nearest'})},450)}
 if(show){const u=location.origin+location.pathname+'?nib='+N.k+'.'+N.st+(cm?'.'+cm:'');const r=BX.querySelector('#nibres');
  if(r)r.innerHTML='<div class="res"><b>Built: '+esc(p[2])+', '+esc(ST[N.st][0].toLowerCase())+'.</b>'+size+' Tap another size or stage to rebuild it while you watch. The case tab at the top of this menu has the findings and treatments; the time bar runs the course on from this point. <a href="'+esc(u)+'">Link to this build</a></div>'}
 return true}
GO.onclick=()=>{const on=!BX.classList.contains('on');BX.classList.toggle('on',on);GO.setAttribute('aria-expanded',on);if(on){draw();GO.scrollIntoView({block:'start',behavior:'smooth'})}};
window.NIBUILD={read,build:(k,st,cm)=>{if(P.some(q=>q[0]===k))N.k=k;if(st>=0&&st<3)N.st=st;N.cm=+cm||0;return build(false)},list:P.map(q=>q[0]),state:N};
const m=/[?&]nib=([a-z]+)\.([0-2])(?:\.(\d(?:\.5)?))?/.exec(location.search);if(m&&P.some(q=>q[0]===m[1])){N.k=m[1];N.st=+m[2];N.cm=Math.min(7,+m[3]||0);setTimeout(()=>{try{build(false)}catch(e){console.warn(e)}},700)}
})();
