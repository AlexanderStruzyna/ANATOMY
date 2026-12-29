/* ===== nt.js: 🧠 Neuro ICU tools, one movable and resizable window with tabs, opened from the bar at the top of the Clinical tab.
   This file holds the window, the shared live readings (ICP, MAP, CPP, heart rate, GCS, pupils), the ICP/CPP monitor and the
   pupillometer with serial neuro checks. ntstroke.js, ntimg.js and nttests.js add the other tabs through NT.reg().
   Extra ICP treatments (sedation, paralysis, MAP challenge, barbiturate coma, hypothermia) are real events in the case:
   they go through intervene(), so the result card and Undo work, and they lower the ICP in massNow().
   Also makes the stroke clot easy to find: a pulsing ring and a CLOT tag that show through the brain. ===== */
(function(){
'use strict';
if(typeof massNow!=='function'||typeof intervene!=='function')return;
const q=s=>document.querySelector(s);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const smo=(a,b,x)=>{const u=cl((x-a)/(b-a),0,1);return u*u*(3-2*u)};
const safe=(f,d)=>{try{return f()}catch(e){return d}};
const phone=()=>innerWidth<=760;
const NT=window.NT={tabs:[],cur:null,open:false};

/* ---------- 1. extra ICP treatments ---------- */
const FX={sed:{icp:4,on:10,map:-6,msg:'Sedation deepened: propofol plus fentanyl. Lower brain metabolism means less blood volume and a lower ICP; watch the blood pressure.'},
 nmb:{icp:2,on:5,msg:'Neuromuscular blockade (cisatracurium) after deep sedation: stops coughing, shivering and ventilator fighting that push the ICP up. Train-of-four, eye care, and note that the neuro exam is now lost.'},
 mapup:{icp:0,on:10,map:15,msg:'MAP challenge: norepinephrine raises MAP by about 10 to 15 mmHg for 20 min while you watch the ICP. If the ICP falls, autoregulation is working and a higher CPP helps. If it rises, autoregulation is lost: go back down.'},
 barb:{icp:10,on:30,map:-15,msg:'Pentobarbital coma (tier 3): load 10 mg/kg over 30 min, then 5 mg/kg/h x 3, then 1 to 4 mg/kg/h, titrated to burst suppression on EEG. Expect hypotension (needs a vasopressor), ileus and infection; the neuro exam is gone for days.'},
 cool:{icp:5,on:180,msg:'Mild hypothermia 95 to 96.8 °F (35 to 36 °C) (tier 3 rescue): lowers ICP, but Eurotherm3235 found worse outcomes when used early, so it is a last-line option. Watch for shivering, low potassium and bleeding.'}};
const NTT=Object.keys(FX);
NT.fx=FX;
if(typeof TRN==='object'&&TRN)Object.assign(TRN,{sed:'Deeper sedation',nmb:'Neuromuscular blockade',mapup:'MAP challenge',barb:'Pentobarbital coma',cool:'Mild hypothermia'});
function mins(S,e){return (S.t-e.t)*S.unitMin}
function autoreg(S,icp){if(!S)return true;if(S.kind==='hern'&&S.type==='diffuse')return icp<22;return icp<28}
NT.autoreg=autoreg;
function fxICP(S,icp){let d=0;for(const e of S.events){const f=FX[e.type];if(!f)continue;const m=mins(S,e);if(m<0)continue;let k=f.icp*smo(0,f.on,m);
  if(e.type==='mapup'){k=(autoreg(S,icp)?3:-4)*smo(0,f.on,m)*(1-smo(20,30,m))}d+=k}return d}
function fxMAP(S){let d=0;if(!S)return 0;for(const e of S.events){const f=FX[e.type];if(!f||!f.map)continue;const m=mins(S,e);if(m<0)continue;let k=f.map*smo(0,f.on,m);if(e.type==='mapup')k*=1-smo(20,30,m);d+=k}return d}
{const _mn=massNow;massNow=function(){const o=_mn.apply(this,arguments);const S=SC;if(S&&o&&S.events&&S.events.some(e=>FX[e.type])){const d=fxICP(S,o.icp);if(d)o.icp=Math.max(4,o.icp-d*(o.icp>14?1:0.3))}return o}}
{const _iv=intervene;intervene=function(type){const S=SC;if(S&&FX[type]){const lp=S.log.push;S.log.push=function(x){if(x&&x[1]===type)x=[x[0],FX[type].msg];return Array.prototype.push.call(this,x)};try{return _iv.apply(this,arguments)}finally{delete S.log.push}}return _iv.apply(this,arguments)}}

/* ---------- 2. live readings ---------- */
function vit(lbl){const c=q('#clin');if(!c)return null;for(const s of c.querySelectorAll('small'))if(s.textContent.trim()===lbl){const b=s.parentElement.querySelector('strong');if(b)return b.textContent.trim()}return null}
NT.vit=vit;
NT.read=function(){const S=SC;const o={S,kind:S?S.kind:null,icp:10,map:88,hr:78,gcs:15,pl:3,pr:3,rl:'reactive',rr:'reactive',m:null,em:null};
 if(!S){o.cpp=o.map-o.icp;return o}
 if(S.kind==='emerg'){const st=safe(()=>emState(S.t),null);o.em=st;if(st){o.icp=st.icp||12;o.map=st.map||Math.round((st.sbp||130)*0.7+18);o.hr=st.hr||84;o.gcs=st.gcs||15}}
 else{o.m=safe(()=>massNow(),null);if(o.m)o.icp=o.m.icp;o.gcs=safe(()=>gcsNow(),15)}
 const bp=vit('BP');let map=null;if(bp){const a=bp.match(/(\d+)\s*\/\s*(\d+)/);if(a)map=(+a[1]+2*+a[2])/3}const mp=vit('MAP');if(mp&&/\d/.test(mp))map=parseFloat(mp);
 if(map==null&&S.kind!=='emerg')map=88+Math.max(0,o.icp-30)*1.1;if(map!=null)o.map=map;o.map=Math.round(o.map+fxMAP(S));
 const hr=vit('Heart rate');if(hr&&/\d/.test(hr))o.hr=parseFloat(hr);else if(o.icp>40&&S.kind!=='emerg')o.hr=54;
 const p=safe(()=>pupils(),[3,3,'reactive','reactive']);[o.pl,o.pr,o.rl,o.rr]=p;o.cpp=Math.round(o.map-o.icp);return o};
NT.title=()=>SC?(SC.title||'Scenario'):'Healthy brain (no case)';
NT.time=()=>SC?safe(()=>fmtT(SC.t),''):'';
NT.startCase=id=>{const c=q('.chip[data-p="'+id+'"]');if(c){c.click();setTimeout(()=>NT.render(),80)}};
/* tap a given treatment again to take it back; osmotic doses can be repeated */
NT.give=type=>{if(!SC)return;if(['osm','hts'].includes(type))intervene(type);else txTap(type);setTimeout(()=>NT.render(),60)};
NT.has=type=>!!(SC&&SC.events.some(e=>e.type===type));
NT.offers=type=>{const S=SC;if(!S)return false;if(FX[type])return S.kind!=='emerg'&&S.kind!=='ischemic'&&S.kind!=='watershed';const K=KIND[S.kind];if(!K||!K.iv)return false;const ok=K.iv.some(x=>x[0]===type);if(!ok)return false;if(S.ivk)return S.ivk.includes(type);return true};
NT.caseBtns=list=>'<div class="ntcb">'+list.map(([id,l])=>`<button class="ntb2" data-case="${id}">${E(l)}</button>`).join('')+'</div>';
NT.E=E;NT.cl=cl;NT.smo=smo;NT.safe=safe;NT.phone=phone;

/* ---------- 3. window ---------- */
const css=document.createElement('style');css.textContent=`
#ntw{position:fixed;z-index:9000;right:14px;top:64px;width:470px;height:600px;min-width:260px;min-height:220px;max-width:calc(100vw - 8px);max-height:calc(100vh - 8px);background:#0f161d;border:1px solid #33475a;border-radius:12px;box-shadow:0 10px 40px #000a;color:#dbe5ee;font:13.5px/1.4 system-ui,-apple-system,Segoe UI,sans-serif;display:none;flex-direction:column;overflow:hidden}
#ntw.on{display:flex}#ntw.min{height:auto!important;min-height:0}#ntw.min .ntt,#ntw.min .ntsc,#ntw.min .ntrz{display:none}
#ntw .nth{display:flex;align-items:center;gap:6px;padding:7px 8px 7px 10px;background:#16212b;border-bottom:1px solid #2a3a48;cursor:move;touch-action:none;user-select:none}
#ntw .nth b{flex:1;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ntw .nth .grip{color:#6f8597;font-size:16px;letter-spacing:-2px}
#ntw .nth button{background:#223241;border:1px solid #3a5063;color:#dbe5ee;border-radius:7px;min-width:30px;height:28px;cursor:pointer;font-size:15px}
#ntw .ntt{display:flex;flex-wrap:wrap;gap:4px;padding:6px 8px;border-bottom:1px solid #22303c;background:#111a22}
#ntw .ntt button{background:#18242f;border:1px solid #2c3e4e;color:#b9c8d5;border-radius:8px;padding:5px 8px;cursor:pointer;font-size:12.5px;white-space:normal}
#ntw .ntt button.on{background:#1d5568;border-color:#2bc4e0;color:#fff}
#ntw .ntsc{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch}#ntw .ntbd{padding:8px 10px 14px}#ntslot{display:none}
#ntw .ntrz{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#4f6a80 50%,#4f6a80 58%,transparent 58%,transparent 70%,#4f6a80 70%,#4f6a80 78%,transparent 78%)}
#ntw h3{margin:12px 0 5px;font-size:14.5px;color:#e9f1f7}#ntw h4{margin:10px 0 4px;font-size:13.5px;color:#cfe3ef}#ntw p{margin:4px 0}
#ntw .note{color:#93a6b6;font-size:12.5px}#ntw .ok{color:#6fe39a}#ntw .warn{color:#f0b04a}#ntw .bad{color:#ff7d6e}
#ntw .ntcase{font-size:12.5px;color:#9fb3c3;margin-bottom:6px}#ntw .ntcase b{color:#e6eef4}
#ntw canvas{display:block;width:100%;background:#061016;border-radius:8px}
#ntw .nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(86px,1fr));gap:6px;margin:6px 0}
#ntw .nums div{background:#13202a;border:1px solid #253645;border-radius:8px;padding:4px 7px}#ntw .nums small{display:block;color:#8fa3b4;font-size:11px}#ntw .nums strong{font-size:20px}
#ntw .ntb2,#ntw .ntx{background:#1b2c39;border:1px solid #35506a;color:#e3edf4;border-radius:8px;padding:6px 9px;margin:3px 4px 3px 0;cursor:pointer;font-size:12.5px;white-space:normal;text-align:left}
#ntw .ntb2:hover,#ntw .ntx:hover{border-color:#2bc4e0}#ntw .ntx.done{opacity:.55}#ntw .ntx.done[data-give]{opacity:1;background:#123a2c;border-color:#2c8a63}#ntw .ntx.go{background:#1d4a2e;border-color:#3fae6a}#ntw .ntx.stop{background:#4a1d1d;border-color:#b0503f}
#ntw .ntcb{display:flex;flex-wrap:wrap}
#ntw table{border-collapse:collapse;width:100%;font-size:12.5px;margin:4px 0}#ntw td,#ntw th{border-bottom:1px solid #243340;padding:3px 4px;text-align:left;vertical-align:top}#ntw th{color:#9fb3c3;font-weight:600}
#ntw .sub{display:flex;flex-wrap:wrap;gap:4px;margin:2px 0 8px}#ntw .sub button{background:#14202a;border:1px solid #2c3e4e;color:#b9c8d5;border-radius:16px;padding:4px 10px;cursor:pointer;font-size:12.5px}#ntw .sub button.on{background:#244e3c;border-color:#5bd08a;color:#fff}
#ntw .tier{border-left:3px solid #2c4b5f;padding:2px 0 2px 8px;margin:6px 0}#ntw .tier b{color:#cfe3ef}
#ntw select,#ntw input[type=number],#ntw input[type=text]{background:#0b141b;color:#e3edf4;border:1px solid #35506a;border-radius:6px;padding:4px 5px;font-size:13px;max-width:100%}
#ntw label.ck{display:flex;gap:6px;align-items:flex-start;margin:3px 0}
#ntw details{border:1px solid #243340;border-radius:8px;padding:4px 8px;margin:6px 0;background:#101a22}#ntw summary{cursor:pointer;font-weight:600}
#ntw .imgrow{display:flex;gap:6px;overflow-x:auto;padding:4px 0}#ntw .imgrow figure{margin:0;flex:none;width:170px}#ntw .imgrow img{width:170px;height:120px;object-fit:contain;background:#000;border-radius:6px;cursor:zoom-in}#ntw .imgrow figcaption{font-size:11px;color:#9fb0c0;line-height:1.25}
#ntw .cvchip{display:inline-block;background:#173a2c!important;color:#c8f7dc!important;border:1px solid #3fae6a!important;border-radius:14px;padding:3px 10px;font-size:12px;opacity:1!important;margin:2px 0 4px;cursor:pointer}
#ntbar{margin:0 0 8px}
#ntbar button{display:block;width:100%;background:linear-gradient(180deg,#1b4254,#143442);border:1px solid #2f6278;color:#eaf7fc;border-radius:10px;padding:8px 10px;cursor:pointer;text-align:center;white-space:normal}#ntbar b{display:block;font-size:14px}#ntbar small{display:block;font-size:12px;color:#a9c6d3;margin-top:1px}
#ntbar button:hover{border-color:#2bc4e0}
@media (max-width:760px){#ntw .ntt{flex-wrap:nowrap;overflow-x:auto}#ntw .ntt button{white-space:nowrap;flex:none}#ntw{left:4px!important;right:4px!important;top:auto!important;bottom:4px;width:auto!important;height:62vh}#ntw .nums strong{font-size:17px}}`;
document.head.appendChild(css);
const W=document.createElement('div');W.id='ntw';W.innerHTML='<div class="nth"><span class="grip">⋮⋮</span><b>🧠 Neuro ICU tools</b><button class="mn" title="Fold">–</button><button class="xx" title="Close">×</button></div><div class="ntt"></div><div class="ntsc"><div id="ntslot"></div><div class="ntbd"></div></div><div class="ntrz" title="Drag to resize"></div>';
document.body.appendChild(W);
const HD=W.querySelector('.nth'),TB=W.querySelector('.ntt'),BD=W.querySelector('.ntbd'),SCR=W.querySelector('.ntsc');
W.querySelector('.xx').onclick=()=>NT.close();W.querySelector('.mn').onclick=()=>{W.classList.toggle('min');W.querySelector('.mn').textContent=W.classList.contains('min')?'+':'–'};
const KEY='nt.box';
function restore(){if(phone())return;const b=safe(()=>JSON.parse(localStorage.getItem(KEY)),null);if(!b)return;W.style.left=cl(b.x,0,innerWidth-120)+'px';W.style.top=cl(b.y,0,innerHeight-60)+'px';W.style.right='auto';W.style.width=b.w+'px';W.style.height=b.h+'px'}
function save(){if(phone())return;const r=W.getBoundingClientRect();try{localStorage.setItem(KEY,JSON.stringify({x:r.left,y:r.top,w:r.width,h:r.height}))}catch(e){}}
function track(e0,fn){e0.preventDefault();const mv=e=>{e.preventDefault();fn(e)};const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);save()};addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)}
HD.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=W.getBoundingClientRect(),sx=e.clientX,sy=e.clientY;
 track(e,ev=>{const x=cl(r.left+ev.clientX-sx,-r.width+80,innerWidth-80),y=cl(r.top+ev.clientY-sy,0,innerHeight-40);W.style.left=x+'px';W.style.top=y+'px';W.style.right='auto';W.style.bottom='auto';if(phone()){W.style.setProperty('top',y+'px','important');W.style.setProperty('bottom','auto','important')}})});
HD.addEventListener('dblclick',()=>{for(const k of['left','top','right','bottom','width','height'])W.style.removeProperty(k);try{localStorage.removeItem(KEY)}catch(e){}});
W.querySelector('.ntrz').addEventListener('pointerdown',e=>{const r=W.getBoundingClientRect(),sx=e.clientX,sy=e.clientY;W.style.left=r.left+'px';W.style.top=r.top+'px';W.style.right='auto';W.style.bottom='auto';if(phone()){W.style.setProperty('left',r.left+'px','important');W.style.setProperty('top',r.top+'px','important');W.style.setProperty('bottom','auto','important')}
 track(e,ev=>{const w=cl(r.width+ev.clientX-sx,260,innerWidth-r.left-4),h=cl(r.height+ev.clientY-sy,200,innerHeight-r.top-4);W.style.setProperty('width',w+'px','important');W.style.setProperty('height',h+'px','important')})});
/* keep scroll and pinch inside the window from moving the 3D view */
for(const ev of['wheel','touchmove'])W.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
BD.addEventListener('click',e=>{const c=e.target.closest('[data-case]');if(c){NT.startCase(c.dataset.case);return}const g=e.target.closest('[data-give]');if(g){NT.give(g.dataset.give)}
 const im=e.target.closest('.imgrow img');if(im){const lb=q('#rimgx');if(lb){lb.querySelector('img').src=im.src;lb.querySelector('p').textContent=im.alt||'';lb.classList.add('on')}}});

NT.reg=function(id,label,o){NT.tabs.push(Object.assign({id,label},o));NT.tabs.sort((a,b)=>(a.order||9)-(b.order||9));drawTabs();drawBar()};
function drawTabs(){TB.innerHTML=NT.tabs.map(t=>`<button data-t="${t.id}" class="${t.id===NT.cur?'on':''}">${E(t.label)}</button>`).join('');TB.querySelectorAll('button').forEach(b=>b.onclick=()=>NT.show(b.dataset.t))}
NT.show=function(id){NT.cur=id;NT.open=true;if(!W.classList.contains('on')){W.classList.add('on');restore()}W.classList.remove('min');drawTabs();NT.render();SCR.scrollTop=0};
NT.close=function(){NT.open=false;W.classList.remove('on');const t=tab();if(t&&t.hide)safe(()=>t.hide())};
const tab=()=>NT.tabs.find(t=>t.id===NT.cur);
let lastSig='';
NT.render=function(){const t=tab();if(!t||!NT.open)return;const keep=SCR.scrollTop;BD.innerHTML=`<div class="ntcase"><b>${E(NT.title())}</b>${SC?' · '+E(NT.time()):''}</div><div class="ntin"></div>`;safe(()=>t.render(BD.querySelector('.ntin')),null);SCR.scrollTop=keep;lastSig=sig()};
NT.body=()=>BD.querySelector('.ntin');
function sig(){const S=SC;if(!S)return'none';return (S.title||'')+'|'+S.events.length+'|'+Math.round(S.t*20)+'|'+(S.dev&&S.dev.evd?(+S.dev.evd.open)+':'+S.dev.evd.level:'')}
/* re-render when the case or the clock changes (tabs with live canvases update themselves every frame) */
setInterval(()=>{if(!NT.open)return;const t=tab();if(!t)return;const s=sig();if(s!==lastSig){if(t.update)safe(()=>t.update(NT.body()),null);else NT.render();lastSig=s}},500);
let T0=performance.now();(function loop(now){const dt=Math.min(0.1,(now-T0)/1000);T0=now;if(NT.open&&!W.classList.contains('min')){const t=tab();if(t&&t.tick)safe(()=>t.tick(dt,NT.body()),null)}requestAnimationFrame(loop)})(T0);

/* launcher bar at the top of the Clinical tab */
function drawBar(){const host=q('#p-clin');if(!host)return;let b=q('#ntbar');if(!b){b=document.createElement('div');b.id='ntbar';host.insertBefore(b,host.firstChild)}
 /* one button: the tabs themselves are in the tools page, so they are not listed twice */
 b.innerHTML='<button type="button"><b>🧠 Neuro ICU tools</b><small>ICP, pupils, drains, stroke workup, imaging, EEG, scores</small></button>';b.firstChild.onclick=()=>NT.show(NT.cur||'icp')}
setInterval(()=>{const h=q('#p-clin');if(h&&(!q('#ntbar')||h.firstChild!==q('#ntbar')))drawBar()},1000);
{const _st=start;start=function(){const r=_st.apply(this,arguments);NTCK.list=[];NTCK.next=null;setTimeout(()=>NT.open&&NT.render(),50);return r}}
{const _rs=reset;reset=function(){const r=_rs.apply(this,arguments);NTCK.list=[];setTimeout(()=>NT.open&&NT.render(),50);return r}}

/* ---------- 4. ICP / CPP monitor ---------- */
const MON={hist:[],ph:0,tt:0,aw:null,bphase:0,cv:null,tv:null,buf:[],x:0,last:null};
function comp(icp){return cl((icp-12)/22,0,1)}
function pulse(ph,c,icp){const g=(x,m,w)=>Math.exp(-((x-m)*(x-m))/(2*w*w));const wid=icp>45?1.8:1;
 const a1=1,a2=0.55+1.0*c,a3=0.42+0.12*c;let v=a1*g(ph,0.11,0.035*wid)+a2*g(ph,0.27,0.06*wid)+a3*g(ph,0.47,0.055*wid);v+=0.25*Math.exp(-Math.max(0,ph-0.05)*4)*(ph>0.05?1:0);if(icp>45){v=1.1*g(ph,0.25,0.13)}return v}
function monState(){const r=NT.read();const S=r.S;r.c=comp(r.icp);r.ar=autoreg(S,r.icp);r.prx=S?(r.ar?cl(-0.15+r.icp/180,-0.3,0.15):cl(0.25+(r.icp-25)/80,0.2,0.75)):-0.12;
 r.p2p1=(0.55+1.0*r.c);r.amp=1.5+0.14*r.icp;r.bw=r.c>0.45&&S;r.aw=!!S&&r.icp>=24&&r.ar&&r.cpp<75;return r}
const tiers=[
 ['Tier 0 (every patient)',[['hob','Head of bed 30°, head midline, nothing tight around the neck'],['sed','Sedation and pain control (propofol, fentanyl)']],'Normothermia, SpO2 over 94%, PaCO2 35 to 45, sodium at goal, treat seizures. ICP target under 22 mmHg (BTF 2016), CPP 60 to 70.'],
 ['Tier 1',[['evd','CSF drainage (EVD)'],['osm','Mannitol 0.25 to 1 g/kg'],['hts','Hypertonic saline (23.4% 30 mL, or 3%)']],'Mannitol needs a working kidney and volume (osmolar gap under 20); hypertonic saline needs a central line for 23.4%; check Na every 4 to 6 h. PaCO2 low-normal 35 to 38.'],
 ['Tier 2',[['hv','Mild hyperventilation, PaCO2 32 to 35 (short)'],['nmb','Neuromuscular blockade trial'],['mapup','MAP challenge (test autoregulation)']],'Only hyperventilate briefly: it lowers ICP by causing vasoconstriction, which also cuts blood flow. Use it as a bridge to surgery.'],
 ['Tier 3 (rescue)',[['barb','Pentobarbital coma'],['cool','Mild hypothermia 95 to 96.8 °F (35 to 36 °C)'],['dhc','Decompressive craniectomy'],['surg','Evacuate the mass']],'Seattle consensus (SIBICC 2019). Decompressive craniectomy lowers death after TBI and malignant MCA infarct but leaves more survivors disabled (RESCUEicp, DESTINY II).']];
function txBtn(type,l){const can=NT.offers(type);const done=NT.has(type)&&!['osm','hts'].includes(type);return can?`<button class="ntx${done?' done':''}" data-give="${type}">${done?'✓ ':''}${E(l)}</button>`:`<button class="ntx done" disabled title="Not offered in this case">${E(l)}</button>`}
NT.reg('icp','📈 ICP / CPP',{order:1,
 render(b){const r=monState();b.innerHTML=`<div class="nums" id="mnN"></div><canvas id="mnW" height="150"></canvas><p class="note">Live ICP waveform, one beat per heartbeat. P1 (percussion wave, the arterial pulse), P2 (tidal wave, reflects brain compliance), P3 (dicrotic wave, after aortic valve closure).</p>
 <canvas id="mnT" height="120"></canvas><p class="note">Trend of the mean ICP (blue) and CPP (green). Slow waves are drawn faster than real time so you can see them.</p>
 <div class="sub"><button data-w="a">Show an A wave</button><button data-w="b">Show B waves</button><button data-w="c">Show C waves</button><button data-w="0">Back to this patient</button></div>
 <div id="mnI"></div><h3>Lower the ICP: stepwise treatment</h3>${SC&&SC.kind!=='ischemic'&&SC.kind!=='watershed'?'':'<p class="note">Open a case with raised ICP to treat it here:</p>'+NT.caseBtns([['sdh','Acute subdural'],['edema','Diffuse cerebral edema'],['ich','Putaminal ICH'],['ehyd','Obstructive hydrocephalus'],['tich','Temporal hematoma']])}
 ${tiers.map(([h,l,n])=>`<div class="tier"><b>${h}</b><div>${l.map(x=>txBtn(x[0],x[1])).join('')}</div><p class="note">${n}</p></div>`).join('')}
 <details><summary>Reading the numbers</summary><table><tr><th>Value</th><th>Normal</th><th>Act when</th></tr><tr><td>ICP</td><td>5 to 15 mmHg</td><td>over 22 for 5 min or more</td></tr><tr><td>CPP = MAP − ICP</td><td>60 to 70</td><td>under 60 (ischemia) or over 70 with ARDS risk</td></tr><tr><td>P2/P1</td><td>under 1</td><td>over 1: compliance lost, small volume adds big pressure</td></tr><tr><td>PRx (ICP vs MAP correlation)</td><td>negative or near 0</td><td>over 0.2 to 0.3: autoregulation lost; find CPPopt</td></tr><tr><td>Waveform amplitude</td><td>1 to 4 mmHg</td><td>rising: stiff brain</td></tr></table>
 <p class="note">Lundberg A (plateau) waves: ICP jumps to 50 to 100 mmHg for 5 to 20 min when the brain is stiff but vessels still react (vasodilatory cascade); always pathological. B waves: 0.5 to 2 per minute, 10 to 20 mmHg swings, poor compliance, often with periodic breathing. C waves: 4 to 8 per minute, small, follow BP (Traube-Hering) and are usually harmless. Cushing triad (high BP, slow heart, irregular breathing) is a late sign of herniation.</p></details>`;
  b.querySelectorAll('[data-w]').forEach(x=>x.onclick=()=>{MON.demo=x.dataset.w==='0'?null:x.dataset.w;MON.dt0=0;b.querySelectorAll('[data-w]').forEach(y=>y.classList.toggle('on',y===x&&MON.demo))});
  MON.cv=b.querySelector('#mnW');MON.tv=b.querySelector('#mnT');MON.buf=[];MON.x=0;MON.hist=MON.hist||[];this.update(b)},
 update(b){const r=monState();MON.r=r;const n=b.querySelector('#mnN');if(!n)return this.render(b);const cls=(v,a,c)=>v>=c?'bad':v>=a?'warn':'ok';
  n.innerHTML=`<div><small>ICP mmHg</small><strong class="${cls(r.icp,20,22)}">${Math.round(r.icp)}</strong></div><div><small>CPP mmHg</small><strong class="${r.cpp<50?'bad':r.cpp<60?'warn':'ok'}">${r.cpp}</strong></div><div><small>MAP</small><strong>${r.map}</strong></div><div><small>Heart rate</small><strong class="${r.hr<55?'bad':''}">${Math.round(r.hr)}</strong></div><div><small>P2 / P1</small><strong class="${r.p2p1>1?'warn':'ok'}">${r.p2p1.toFixed(2)}</strong></div><div><small>PRx</small><strong class="${r.prx>0.2?'bad':r.prx>0.05?'warn':'ok'}">${r.prx.toFixed(2)}</strong></div>`;
  const I=b.querySelector('#mnI');const L=[];if(!SC)L.push('No case open: a normal brain, ICP about 10 mmHg, P1 tallest.');else{
   if(r.icp>22)L.push(`<span class="bad">ICP ${Math.round(r.icp)} is above 22 mmHg.</span> Work up the tiers below; look for a cause you can remove (clot, hydrocephalus, seizures, fever, a tight collar, the ventilator).`);else L.push('<span class="ok">ICP is under control.</span>');
   if(r.cpp<60)L.push(`<span class="bad">CPP ${r.cpp}: the brain is under-perfused.</span> Raise MAP (fluids, norepinephrine) as well as lowering ICP.`);
   L.push(r.p2p1>1?'P2 is taller than P1: the brain has used up its spare room (poor compliance), so each extra mL adds a lot of pressure.':'P1 is the tallest peak: compliance is still normal.');
   L.push(r.ar?'Autoregulation looks intact (PRx near zero or negative): when MAP rises, the vessels constrict and ICP does not climb.':'<span class="warn">Autoregulation looks lost (PRx positive): ICP follows the blood pressure passively. Avoid MAP surges and drops; aim CPP near the CPPopt.</span>');
   if(r.icp>40)L.push('<span class="bad">Cushing response: blood pressure up, heart rate down, breathing irregular. Herniation is under way.</span>');
   if(SC.dev&&SC.dev.evd)L.push('EVD in place: the waveform is read with the drain clamped; it looks damped while open.');
   if(!(SC.dev&&(SC.dev.bolt||SC.dev.evd))&&SC.kind!=='emerg')L.push('<span class="note">No ICP monitor is in yet in this case: the numbers here are what a monitor would show. Place a bolt or EVD from the treatment list to see them in the Clinical tab too.</span>')}
  I.innerHTML='<p>'+L.join('</p><p>')+'</p>';
  b.querySelectorAll('.tier').forEach((t,i)=>{t.querySelector('div').innerHTML=tiers[i][1].map(x=>txBtn(x[0],x[1])).join('')})},
 tick(dt,b){const r=MON.r||monState();const cv=MON.cv,tv=MON.tv;if(!cv||!cv.isConnected)return;
  MON.tt+=dt;MON.ph+=dt*(r.hr/60);if(MON.ph>1)MON.ph-=1;
  /* slow waves added to the mean */
  let mean=r.icp,demo=MON.demo;MON.dt0=(MON.dt0||0)+dt;const tt=MON.tt;
  if(demo==='a'){const k=smo(1,4,MON.dt0)*(1-smo(16,20,MON.dt0));mean=r.icp+(Math.max(55,r.icp+35)-r.icp)*k;if(MON.dt0>24)MON.dt0=0}
  else if(demo==='b'||(!demo&&r.bw))mean+=(demo?9:4+6*r.c)*Math.max(0,Math.sin(tt*2*Math.PI/9))**2;
  else if(demo==='c')mean+=2.2*Math.sin(tt*2*Math.PI/1.8);
  if(!demo&&r.aw){if(MON.aw==null&&Math.random()<dt/40)MON.aw=0;if(MON.aw!=null){MON.aw+=dt;const k=smo(0,3,MON.aw)*(1-smo(14,18,MON.aw));mean+=(Math.max(50,r.icp+30)-r.icp)*k;if(MON.aw>18)MON.aw=null}}
  const resp=1.2*Math.sin(tt*2*Math.PI/4.6);const damp=SC&&SC.dev&&SC.dev.evd&&SC.dev.evd.open?0.45:1;
  const cc=demo==='a'?comp(mean):r.c;const amp=(1.5+0.14*mean)*damp;const v=mean+resp+amp*(pulse(MON.ph,cc,mean)-0.35);
  /* sweep display */
  const dpr=Math.min(2,devicePixelRatio||1);const Wc=Math.round(cv.clientWidth*dpr),Hc=Math.round(150*dpr);if(cv.width!==Wc||cv.height!==Hc){cv.width=Wc;cv.height=Hc;MON.buf=new Array(Wc).fill(null);MON.x=0}
  const ctx=cv.getContext('2d');const px=Math.max(1,Math.round(dt*120*dpr));const lo=Math.max(0,Math.min(r.icp,mean)-8),hi=Math.max(lo+25,Math.max(mean,r.icp)+amp*1.4+6);const y=val=>Hc-6*dpr-(val-lo)/(hi-lo)*(Hc-14*dpr);
  for(let i=0;i<px;i++){MON.buf[MON.x]=v;MON.x=(MON.x+1)%Wc}
  ctx.fillStyle='#061016';ctx.fillRect(0,0,Wc,Hc);ctx.strokeStyle='#14303c';ctx.lineWidth=1;ctx.font=(10*dpr)+'px system-ui';ctx.fillStyle='#5f7d8f';
  for(const g of[10,20,30,40,60,80])if(g>lo&&g<hi){ctx.beginPath();ctx.moveTo(0,y(g));ctx.lineTo(Wc,y(g));ctx.stroke();ctx.fillText(g,3*dpr,y(g)-2*dpr)}
  ctx.strokeStyle=r.icp>22||mean>30?'#ffb347':'#5fe0ff';ctx.lineWidth=2*dpr;ctx.beginPath();let pen=false;
  for(let i=0;i<Wc;i++){const k=(MON.x+i)%Wc;const val=MON.buf[k];if(val==null||i>=Wc-6*dpr){pen=false;continue}const Y=y(val);if(!pen){ctx.moveTo(i,Y);pen=true}else ctx.lineTo(i,Y)}ctx.stroke();
  ctx.fillStyle='#e7f6ff';ctx.font='bold '+(13*dpr)+'px system-ui';ctx.fillText('ICP '+Math.round(mean)+' mmHg',Wc-120*dpr,16*dpr);
  /* single-beat zoom with P1 P2 P3 labels */
  const bw=Math.min(130*dpr,Wc*0.3),bx=Wc-bw-6*dpr,by=24*dpr,bh=Hc*0.48;ctx.fillStyle='#0b1c25cc';ctx.fillRect(bx,by,bw,bh);ctx.strokeStyle='#9be8ff';ctx.lineWidth=1.5*dpr;ctx.beginPath();
  let mx=0;for(let i=0;i<=60;i++){const p=pulse(i/60*0.75,cc,mean);mx=Math.max(mx,p)}for(let i=0;i<=60;i++){const p=pulse(i/60*0.75,cc,mean);const X=bx+4*dpr+i/60*(bw-8*dpr),Y=by+bh-4*dpr-p/mx*(bh-16*dpr);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}ctx.stroke();
  if(mean<=45){ctx.fillStyle='#cfe';ctx.font=(10*dpr)+'px system-ui';for(const[l,ph]of[['P1',0.11],['P2',0.27],['P3',0.47]]){const p=pulse(ph,cc,mean);ctx.fillStyle=l==='P2'&&cc>0.45?'#ffb347':'#cfe';ctx.fillText(l,bx+4*dpr+ph/0.75*(bw-8*dpr)-6*dpr,by+bh-4*dpr-p/mx*(bh-16*dpr)-3*dpr)}}
  else{ctx.fillStyle='#ffb347';ctx.font=(10*dpr)+'px system-ui';ctx.fillText('rounded, peaks merged',bx+4*dpr,by+12*dpr)}
  /* trend */
  MON.tacc=(MON.tacc||0)+dt;if(MON.tacc>0.12){MON.tacc=0;MON.hist.push([mean,r.map-mean]);if(MON.hist.length>600)MON.hist.shift()}
  if(tv&&tv.isConnected){const W2=Math.round(tv.clientWidth*dpr),H2=Math.round(120*dpr);if(tv.width!==W2||tv.height!==H2){tv.width=W2;tv.height=H2}const c2=tv.getContext('2d');c2.fillStyle='#061016';c2.fillRect(0,0,W2,H2);
   const yy=v2=>H2-8*dpr-v2/110*(H2-16*dpr);c2.strokeStyle='#3a2020';c2.setLineDash([4*dpr,4*dpr]);c2.beginPath();c2.moveTo(0,yy(22));c2.lineTo(W2,yy(22));c2.stroke();c2.strokeStyle='#203a26';c2.beginPath();c2.moveTo(0,yy(60));c2.lineTo(W2,yy(60));c2.stroke();c2.setLineDash([]);
   c2.fillStyle='#7a5a5a';c2.font=(10*dpr)+'px system-ui';c2.fillText('ICP 22',3*dpr,yy(22)-2*dpr);c2.fillStyle='#5a7a60';c2.fillText('CPP 60',3*dpr,yy(60)-2*dpr);
   const H=MON.hist,n=H.length;for(const[ix,col]of[[0,'#5fc8ff'],[1,'#6fe39a']]){c2.strokeStyle=col;c2.lineWidth=1.6*dpr;c2.beginPath();for(let i=0;i<n;i++){const X=W2-(n-1-i)*W2/600,Y=yy(cl(H[i][ix],0,110));i?c2.lineTo(X,Y):c2.moveTo(X,Y)}c2.stroke()}
   if(MON.demo){c2.fillStyle='#ffd166';c2.font='bold '+(11*dpr)+'px system-ui';c2.fillText({a:'Lundberg A (plateau) wave',b:'Lundberg B waves',c:'C waves'}[MON.demo],W2-170*dpr,14*dpr)}else if(MON.aw!=null){c2.fillStyle='#ff9a7a';c2.font='bold '+(11*dpr)+'px system-ui';c2.fillText('Plateau (A) wave',W2-130*dpr,14*dpr)}}}});

/* ---------- 5. pupillometer and serial neuro checks ---------- */
const NTCK=window.NTCK={list:[],next:null,every:0,prac:false,flash:-1};
function npiOf(size,txt,side,r){let n=/fixed|non/.test(txt)?0:/pinpoint/.test(txt)?2.6:/sluggish|poorly/.test(txt)?2.3:/small, reactive/.test(txt)?3.7:/afferent/.test(txt)?3.2:4.4;
 if(n>0&&r.m){const m=r.m;const ip=m.side===1?'L':m.side===-1?'R':null;if(ip===side)n-=2.2*smo(0.02,0.16,m.uncal);n-=0.9*smo(18,36,r.icp)+1.2*smo(0.05,0.35,m.central)}
 if(n>0&&r.em&&r.em.flow!=null&&r.em.flow<0.5)n=Math.min(n,1+2*r.em.flow);return Math.round(cl(n,0,4.9)*10)/10}
function pupilData(r,side){const size=side==='L'?r.pl:r.pr,txt=side==='L'?r.rl:r.rr;const npi=npiOf(size,txt,side,r);const sz=Math.max(1.2,size);
 const pct=npi>0?cl(0.06+0.075*npi,0.04,0.42)*(sz<2?0.6:1):0;const cv=npi>0?(npi<3?0.12+0.25*npi:0.87+0.5*(npi-3))*Math.sqrt(sz/4):0;const lat=npi>0?0.2+0.03*(4.9-npi):null;
 return{side,size:sz,txt,npi,min:sz*(1-pct),pct,cv,mcv:cv*1.45,dv:cv*0.62,lat}}
NT.pupil=pupilData;
const GCSS={15:[4,5,6],14:[4,4,6],13:[3,4,6],12:[3,3,6],11:[3,3,5],10:[2,3,5],9:[2,2,5],8:[2,2,4],7:[1,2,4],6:[1,1,4],5:[1,1,3],4:[1,1,2],3:[1,1,1]};
const EW=['','No eye opening','Opens eyes to pressure (nail bed or trapezius)','Opens eyes to voice','Eyes open spontaneously'],VW=['','No sounds','Moans, no words','Inappropriate words','Confused, but talks in sentences','Oriented to name, place and date'],
 MW=['','No movement','Extension to pressure (decerebrate: arms straight, wrists turned in)','Abnormal flexion (decorticate: arms bend to the chest)','Withdraws from pressure (normal flexion)','Localizes: reaches toward the pain','Obeys commands (squeeze, thumbs up)'];
NT.gcsSplit=g=>GCSS[cl(Math.round(g),3,15)];
function four(r,e,m){const npl=pupilData(r,'L').npi,npr=pupilData(r,'R').npi;const E4=e>=4?4:e>=3?3:e===2?2:e===1?(m>=4?1:0):0;
 const M4=m===6?4:m===5?3:m===4?2:m===3||m===2?1:0;const fx=npl===0||npr===0,bf=npl===0&&npr===0;const B=bf?(r.em&&r.em.flow<0.1?0:1):fx?3:4;
 const Rs=r.icp>45||(r.em&&r.em.flow<0.1)?0:r.icp>32?2:r.gcs<=8?3:4;return{E:E4,M:M4,B,R:Rs,t:E4+M4+B+Rs}}
function hernStage(r){const m=r.m;if(!m)return'';const a=[];if(m.shift>0.4)a.push(`midline shift about ${(m.shift*10).toFixed(0)} mm (subfalcine)`);if(m.uncal>0.1)a.push(m.uncal>0.45?'uncal herniation: CN III crushed, blown pupil on the side of the mass':'early uncal herniation: ipsilateral pupil starts to enlarge and slow');if(m.central>0.12)a.push(m.central>0.35?'central herniation: midbrain failing, mid-position fixed pupils':'early central herniation: small reactive pupils, Cheyne-Stokes');if(m.tonsil>0.2)a.push('tonsillar herniation: medulla compressed, apnea and cardiovascular collapse');if(m.upward>0.2)a.push('upward herniation from the posterior fossa');return a.length?'<p class="warn">'+a.join('; ')+'.</p>':''}
function doCheck(auto){const r=NT.read();const g=NT.gcsSplit(r.gcs);const L=pupilData(r,'L'),R=pupilData(r,'R');NTCK.list.push({t:SC?SC.t:0,tl:NT.time()||'now',g:r.gcs,e:g[0],v:g[1],m:g[2],L,R,icp:r.icp,auto});if(NTCK.list.length>60)NTCK.list.shift()}
NT.reg('pup','👁 Pupils & neuro checks',{order:2,
 render(b){const r=NT.read();b.innerHTML=`<canvas id="puC" height="170"></canvas><div class="sub"><button id="puGo">⚡ Scan both pupils</button><button id="puCk">📝 Record a neuro check</button><label class="note" style="display:flex;align-items:center;gap:4px">Auto every <select id="puEv"><option value="0">off</option><option value="15">15 min</option><option value="60">1 h</option><option value="120">2 h</option><option value="240">4 h</option></select> of case time</label><button id="puPr">${NTCK.prac?'✓ ':''}Practice mode</button></div>
 <div id="puT"></div><div id="puG"></div><div id="puH"></div><div id="puL"></div>
 <details><summary>How a pupillometer reads the light reflex</summary><p>An automated pupillometer (NPi-300, NeurOptics) flashes a calibrated light for 0.8 s and films the pupil for 3.2 s, the same in every exam, so it removes the guesswork from "brisk" and "sluggish".</p>
 <table><tr><th>Value</th><th>Meaning</th><th>Usual</th></tr><tr><td>NPi</td><td>Neurological Pupil index, 0 to 4.9: the whole reflex compared with a normal reference</td><td>3 to 4.9 normal; under 3 abnormal; 0 non-reactive. A difference of 0.7 or more between eyes is abnormal.</td></tr>
 <tr><td>Size / MIN</td><td>Diameter before and at the deepest constriction</td><td>2 to 5 mm; difference over 1 mm is anisocoria</td></tr><tr><td>%CH</td><td>Percent constriction</td><td>about 25 to 40%; under 10% is near non-reactive</td></tr>
 <tr><td>CV / MCV</td><td>Average and peak constriction velocity</td><td>CV about 1 to 2 mm/s; under 0.8 mm/s is a common research cut-off (linked with ICP over 20 in some studies, low positive predictive value)</td></tr>
 <tr><td>LAT</td><td>Latency from flash to start of constriction</td><td>about 0.2 to 0.3 s</td></tr><tr><td>DV</td><td>Dilation velocity after the flash</td><td>about 0.5 to 1.2 mm/s</td></tr></table>
 <p class="note">Why it helps: NPi often falls hours before a pupil looks abnormal to the eye or before the GCS drops, and it is the same number whoever does the exam. Trend it (for example hourly with neuro checks) rather than reading one value. Opioids make pupils small but keep NPi normal; a third-nerve lesion, herniation or brain death lowers NPi. Eye drops, cataract surgery, trauma to the eye and very small pupils (under 1.5 mm) make readings unreliable.</p></details>`;
  const ev=b.querySelector('#puEv');ev.value=String(NTCK.every);ev.onchange=()=>{NTCK.every=+ev.value;NTCK.next=SC?SC.t+(NTCK.every/SC.unitMin):null};
  b.querySelector('#puGo').onclick=()=>{NTCK.flash=0};b.querySelector('#puCk').onclick=()=>{doCheck(false);this.update(b)};
  b.querySelector('#puPr').onclick=()=>{NTCK.prac=!NTCK.prac;NTCK.ans=null;this.render(b)};this.cv=b.querySelector('#puC');NTCK.flash=0;this.update(b)},
 update(b){const r=NT.read();this.r=r;if(!b.querySelector('#puT'))return this.render(b);const L=pupilData(r,'L'),R=pupilData(r,'R');this.L=L;this.R=R;
  if(SC&&NTCK.every&&NTCK.next!=null&&SC.t>=NTCK.next){doCheck(true);NTCK.next=SC.t+NTCK.every/SC.unitMin}
  const d=Math.abs(L.npi-R.npi);const fmt=(x,n)=>x==null?'–':x.toFixed(n);const nc=v=>v===0?'bad':v<3?'warn':'ok';
  const hide=NTCK.prac&&!NTCK.ans;
  b.querySelector('#puT').innerHTML=hide?'<p class="note">Practice mode: the numbers are hidden. Look at the animation and the exam below, enter what you find, then check.</p>':`<table><tr><th></th><th>Right eye</th><th>Left eye</th></tr>
   <tr><td><b>NPi</b></td><td class="${nc(R.npi)}"><b>${fmt(R.npi,1)}</b></td><td class="${nc(L.npi)}"><b>${fmt(L.npi,1)}</b></td></tr>
   <tr><td>Size → MIN (mm)</td><td>${fmt(R.size,1)} → ${fmt(R.min,1)}</td><td>${fmt(L.size,1)} → ${fmt(L.min,1)}</td></tr><tr><td>%CH</td><td>${Math.round(R.pct*100)}%</td><td>${Math.round(L.pct*100)}%</td></tr>
   <tr><td>CV / MCV (mm/s)</td><td class="${R.cv<0.8?'warn':''}">${fmt(R.cv,2)} / ${fmt(R.mcv,2)}</td><td class="${L.cv<0.8?'warn':''}">${fmt(L.cv,2)} / ${fmt(L.mcv,2)}</td></tr><tr><td>LAT (s)</td><td>${fmt(R.lat,2)}</td><td>${fmt(L.lat,2)}</td></tr><tr><td>DV (mm/s)</td><td>${fmt(R.dv,2)}</td><td>${fmt(L.dv,2)}</td></tr>
   <tr><td>By eye</td><td>${E(R.txt)}</td><td>${E(L.txt)}</td></tr></table><p>${d>=0.7?`<span class="warn">NPi differs by ${d.toFixed(1)} between eyes (0.7 or more is abnormal).</span> `:''}${Math.abs(L.size-R.size)>1?'<span class="warn">Anisocoria over 1 mm.</span> ':''}${L.npi===0&&R.npi===0?'<span class="bad">Both pupils non-reactive (NPi 0).</span>':L.npi<3||R.npi<3?'<span class="warn">At least one NPi under 3: abnormal reflex. Tell the provider, repeat in 15 min, look for rising ICP.</span>':'<span class="ok">Both NPi 3 or more: normal reflex.</span>'}</p>`;
  const g=NT.gcsSplit(r.gcs);const f=four(r,g[0],g[2]);
  b.querySelector('#puG').innerHTML=`<h3>Neuro exam now</h3><p>Eyes: ${EW[g[0]]}. Words: ${VW[g[1]]}${r.gcs<=8?' (if intubated, record V as 1T)':''}. Best motor: ${MW[g[2]]}.</p>`+(hide?`<p><label>E <select id="pE">${[1,2,3,4].map(x=>`<option>${x}</option>`).join('')}</select></label> <label>V <select id="pV">${[1,2,3,4,5].map(x=>`<option>${x}</option>`).join('')}</select></label> <label>M <select id="pM">${[1,2,3,4,5,6].map(x=>`<option>${x}</option>`).join('')}</select></label></p><p><label>Right NPi under 3? <select id="pR"><option value="0">no</option><option value="1">yes</option></select></label> <label>Left NPi under 3? <select id="pL"><option value="0">no</option><option value="1">yes</option></select></label> <button class="ntb2" id="pChk">Check my exam</button></p>`:
   `<div class="nums"><div><small>GCS</small><strong class="${r.gcs<=8?'bad':r.gcs<13?'warn':'ok'}">${r.gcs}</strong></div><div><small>E · V · M</small><strong>${g.join(' · ')}</strong></div><div><small>FOUR score</small><strong>${f.t}/16</strong></div></div><p class="note">FOUR: eyes ${f.E}, motor ${f.M}, brainstem ${f.B}, respiration ${f.R}. It still works when the patient is intubated and picks up brainstem loss that the GCS misses.</p>`)+(NTCK.ans?NTCK.ans:'')+hernStage(r);
  const pc=b.querySelector('#pChk');if(pc)pc.onclick=()=>{const e=+b.querySelector('#pE').value,v=+b.querySelector('#pV').value,m=+b.querySelector('#pM').value,pr=+b.querySelector('#pR').value,pl=+b.querySelector('#pL').value;const ok=(a,c)=>a===c?'<span class="ok">✓</span>':'<span class="bad">✗</span>';
   NTCK.ans=`<p>Your exam: E${e} ${ok(e,g[0])} V${v} ${ok(v,g[1])} M${m} ${ok(m,g[2])} (GCS ${e+v+m}; actual ${r.gcs}). Right NPi ${R.npi} ${ok(!!pr,R.npi<3)}, left NPi ${L.npi} ${ok(!!pl,L.npi<3)}. ${g[2]<=3?'Tip: score the BEST motor response from either side.':''}</p>`;this.update(b)};
  const H=NTCK.list;b.querySelector('#puH').innerHTML=H.length?`<h3>Serial neuro checks</h3><canvas id="puTr" height="110"></canvas><table><tr><th>Case time</th><th>GCS (E V M)</th><th>R size / NPi</th><th>L size / NPi</th><th>ICP</th></tr>${H.slice().reverse().map((c,i,a)=>{const p=a[i+1];const drop=p&&(c.g<=p.g-2||c.L.npi<p.L.npi-0.7||c.R.npi<p.R.npi-0.7);return`<tr${drop?' class="bad"':''}><td>${E(c.tl)}${c.auto?'':' ✎'}</td><td>${c.g} (${c.e} ${c.v} ${c.m})</td><td>${c.R.size.toFixed(1)} / ${c.R.npi}</td><td>${c.L.size.toFixed(1)} / ${c.L.npi}</td><td>${Math.round(c.icp)}</td></tr>`}).join('')}</table><p class="note">Red rows: a drop of 2 or more GCS points or 0.7 or more NPi since the last check: escalate now.</p>`:'<p class="note">Record a neuro check, or set auto checks and press play: each check is added to the table and the trend chart, like hourly checks at the bedside.</p>'+(SC?'':NT.caseBtns([['tich','Temporal hematoma (uncal herniation)'],['sdh','Acute subdural'],['edema','Diffuse edema (central herniation)'],['ebd','Brain death after arrest']]));
  const tc=b.querySelector('#puTr');if(tc){const dpr=Math.min(2,devicePixelRatio||1);const Wc=tc.width=Math.round(tc.clientWidth*dpr),Hc=tc.height=Math.round(110*dpr);const c=tc.getContext('2d');c.fillStyle='#061016';c.fillRect(0,0,Wc,Hc);const n=H.length;const X=i=>n<2?Wc/2:8*dpr+i*(Wc-16*dpr)/(n-1);
   const Y=(v,mx)=>Hc-10*dpr-v/mx*(Hc-20*dpr);for(const[k,mx,col,lab]of[[c2=>c2.g,15,'#ffd166','GCS'],[c2=>c2.R.npi,5,'#6fc8ff','NPi R'],[c2=>c2.L.npi,5,'#ff8ad0','NPi L']]){c.strokeStyle=col;c.fillStyle=col;c.lineWidth=2*dpr;c.beginPath();H.forEach((x,i)=>{const yy=Y(k(x),mx);i?c.lineTo(X(i),yy):c.moveTo(X(i),yy)});c.stroke();H.forEach((x,i)=>{c.beginPath();c.arc(X(i),Y(k(x),mx),2.5*dpr,0,7);c.fill()})}
   c.font=(10*dpr)+'px system-ui';c.fillStyle='#ffd166';c.fillText('GCS',4*dpr,12*dpr);c.fillStyle='#6fc8ff';c.fillText('NPi R',34*dpr,12*dpr);c.fillStyle='#ff8ad0';c.fillText('NPi L',72*dpr,12*dpr);c.strokeStyle='#553';c.setLineDash([3*dpr,3*dpr]);c.beginPath();c.moveTo(0,Y(3,5));c.lineTo(Wc,Y(3,5));c.stroke();c.setLineDash([])}
  b.querySelector('#puL').innerHTML=SC?'':''},
 tick(dt,b){const cv=this.cv;if(!cv||!cv.isConnected||!this.L)return;const dpr=Math.min(2,devicePixelRatio||1);const Wc=Math.round(cv.clientWidth*dpr),Hc=Math.round(170*dpr);if(cv.width!==Wc||cv.height!==Hc){cv.width=Wc;cv.height=Hc}
  const c=cv.getContext('2d');c.fillStyle='#061016';c.fillRect(0,0,Wc,Hc);if(NTCK.flash>=0){NTCK.flash+=dt;if(NTCK.flash>3.6)NTCK.flash=-1}const ft=NTCK.flash;
  const curve=(P,t)=>{if(t<0||P.npi===0||P.lat==null)return P.size;const t2=t-P.lat;if(t2<0)return P.size;const con=1-Math.exp(-t2*P.cv/Math.max(0.2,P.size-P.min)*1.6);const k=t<1.1?con:con*Math.exp(-(t-1.1)*P.dv/Math.max(0.3,P.size-P.min)*0.9);return P.size-(P.size-P.min)*Math.min(1,k)};
  const eyeW=Math.min(Wc*0.17,64*dpr);const ey=Hc*0.3;const eyes=[[this.R,Wc*0.25,'Right eye'],[this.L,Wc*0.75,'Left eye']];
  for(const[P,x,lab]of eyes){const d=curve(P,ft);c.fillStyle='#f4efe8';c.beginPath();c.ellipse(x,ey,eyeW,eyeW*0.55,0,0,7);c.fill();const ir=eyeW*0.42;const gr=c.createRadialGradient(x,ey,ir*0.2,x,ey,ir);gr.addColorStop(0,'#6b8a5a');gr.addColorStop(1,'#3f5a35');c.fillStyle=gr;c.beginPath();c.arc(x,ey,ir,0,7);c.fill();
   c.fillStyle='#050505';c.beginPath();c.arc(x,ey,ir*cl(d/8.5,0.1,0.92),0,7);c.fill();c.fillStyle='#fff8';c.beginPath();c.arc(x+ir*0.3,ey-ir*0.3,ir*0.09,0,7);c.fill();
   if(ft>=0&&ft<0.8){c.fillStyle='rgba(255,255,220,0.35)';c.beginPath();c.ellipse(x,ey,eyeW,eyeW*0.55,0,0,7);c.fill()}
   c.fillStyle='#cfe';c.font=(11*dpr)+'px system-ui';c.fillText(lab+'  '+d.toFixed(1)+' mm',x-eyeW*0.9,ey+eyeW*0.55+13*dpr)}
  /* reflex curves */
  const gx=8*dpr,gy=Hc-6*dpr,gw=Wc-16*dpr,gh=Hc*0.3;c.strokeStyle='#1c3340';c.strokeRect(gx,gy-gh,gw,gh);c.fillStyle='#4a6a7a';c.font=(9*dpr)+'px system-ui';c.fillText('pupil size over 3.2 s after the flash',gx+3*dpr,gy-gh+10*dpr);
  for(const[P,col]of[[this.R,'#6fc8ff'],[this.L,'#ff8ad0']]){c.strokeStyle=col;c.lineWidth=1.6*dpr;c.beginPath();for(let i=0;i<=80;i++){const t=i/80*3.2;const v=curve(P,t);const X=gx+i/80*gw,Y=gy-(v/8)*gh;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke()}
  if(ft>=0){const X=gx+Math.min(1,ft/3.2)*gw;c.strokeStyle='#ffd166';c.beginPath();c.moveTo(X,gy-gh);c.lineTo(X,gy);c.stroke()}}});

/* ---------- 6. the clot: easy to find ---------- */
NT.clotTag=function(){if(!window.PM||!PM.clots||typeof THREE==='undefined')return;const cv=document.createElement('canvas');cv.width=256;cv.height=96;const c=cv.getContext('2d');c.fillStyle='rgba(20,10,10,0.85)';c.strokeStyle='#ffd166';c.lineWidth=6;
 const rr=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};rr(6,6,244,70,18);c.fill();c.stroke();c.fillStyle='#ffd166';c.font='bold 46px system-ui,sans-serif';c.textAlign='center';c.fillText('CLOT',128,58);
 const tx=new THREE.CanvasTexture(cv);for(const m of PM.clots){if(m.userData.ntTag)continue;const ring=m.children[0];if(ring&&ring.material){ring.material=ring.material.clone();ring.material.depthTest=false;ring.material.color.setHex(0xffd166);ring.renderOrder=61}
  m.material=m.material.clone();m.material.emissive.setHex(0x5a0010);
  const halo=new THREE.Mesh(new THREE.SphereGeometry(0.6,24,16),new THREE.MeshBasicMaterial({color:0xff5a3a,transparent:true,opacity:0.18,depthTest:false,depthWrite:false}));halo.renderOrder=60;m.add(halo);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,depthWrite:false,transparent:true}));sp.scale.set(1.5,0.56,1);sp.position.set(0,0.95,0);sp.renderOrder=62;m.add(sp);m.userData.ntTag={ring,halo,sp}}};
safe(()=>NT.clotTag(),null);
(function pulseClot(now){if(window.PM&&PM.clots){const k=0.5+0.5*Math.sin(now/260);for(const m of PM.clots){const t=m.userData.ntTag;if(!t||!m.visible)continue;t.halo.material.opacity=0.12+0.22*k;t.halo.scale.setScalar(1+0.35*k);if(t.ring&&t.ring.material)t.ring.material.opacity=0.35+0.35*k}}requestAnimationFrame(pulseClot)})(0);
NT.findClot=function(){if(!window.PM||!PM.clots)return false;const m=PM.clots.find(x=>x.visible);if(!m)return false;const p=m.getWorldPosition(new THREE.Vector3());safe(()=>{const th=Math.atan2(p.x,p.z)+(p.x>0?0.3:-0.3);fly(th,1.9,16,p)},null);return true};
})();
