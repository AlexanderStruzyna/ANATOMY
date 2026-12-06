/* EVD physics: makes the external ventricular drain behave like the real thing in every scenario that offers one.
   - CSF drains only while ICP (in cmH2O) is above the chamber height; open drain holds ventricular pressure near the chamber level.
   - How far ICP can fall depends on how much of the problem is CSF (hydrocephalus, IVH) versus brain swelling or a clot.
   - Changes take time: ICP falls over minutes after opening, climbs over 20 to 45 min after clamping.
   - Output: a first rush when opened or lowered, then at most the CSF the brain makes (about 20 mL/h), more with over-drainage.
   - Over-drainage (chamber below ~5 cmH2O or bed raised without re-levelling): slit ventricles, subdural risk, upward herniation
     with a posterior fossa mass, rebleeding of an unsecured aneurysm.
   - Blocked catheter: no drip, flat waveform, ICP climbs.
   - Waveform: crisp when clamped to read, damped while open, flat when blocked; P2 above P1 when compliance is poor.
   Loaded last. Wraps massNow, emState, rebleed, evdRate, evdStatus, evdSet, intervene, devSync, clinical. */
(function(){
if(typeof massNow!=='function')return;
const CSF_MLH=21; /* about 0.35 mL/min */
const effL=e=>e.level-(e.bedErr?8:0);
const cfgOf=e=>({open:!!e.open,level:e.level,bedErr:!!e.bedErr,blocked:!!e.blocked});
const drains=c=>c.open&&!c.blocked;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const smo=(a,b,x)=>{const u=cl((x-a)/(b-a),0,1);return u*u*(3-2*u)};
let CUR=null; /* device seen while the base model runs with the drain hidden */
window.EVDX={};

/* remember the setting before a change, so the change can play out over time */
function evdMark(){const S=SC;const e=S&&S.dev&&S.dev.evd;if(!e)return;if(e.tc===S.t&&e.prev)return;e.prev=cfgOf(e);e.tc=S.t}
EVDX.mark=evdMark;

function target(c,P0,hy,f){if(!drains(c))return{icp:P0,hy,Lc:effL(c)};const Lc=effL(c),Lm=Lc/1.36;
 if(P0<=Lm)return{icp:P0,hy,Lc};let icp=Lm+(P0-Lm)*(1-f);let h=hy*cl((icp-6)/Math.max(1,P0-6),0,1);
 if(Lc<5){h=0;icp=Math.max(0.5,icp-3*cl((5-Lc)/6,0,1))}return{icp,hy:h,Lc}}

function core(S,e,P0,hydro,f,pf,tt){const t=tt==null?S.t:tt;if(e.tc==null||e.tc<e.t){e.tc=e.t;e.prev={open:false,level:e.level,bedErr:false,blocked:false}}
 const cur=cfgOf(e),prev=e.prev||cur;const d=t<e.tc?1e9:(t-e.tc)*S.unitMin;
 const Tc=target(cur,P0,hydro,f),Tp=target(prev,P0,hydro,f);const up=Tc.icp>Tp.icp;const tau=up?25+20*(1-cl(hydro,0,1)):12;const w=Math.exp(-d/tau);
 let icp=Tc.icp+(Tp.icp-Tc.icp)*w,hy=Tc.hy+(Tp.hy-Tc.hy)*w;let rate=0,od=0;const Lc=effL(cur),Lm=Lc/1.36;
 if(drains(cur)){rate=CSF_MLH*cl((P0-Lm)/8,0,1)*(0.3+0.7*Math.min(1,hydro+0.15));
  if(!up&&Tp.icp>Tc.icp){const Vx=(Tp.icp-Tc.icp)*0.9*(0.5+Math.max(hydro,Tp.hy));rate+=Vx/tau*w*60}
  if(Lc<5){const prevLow=drains(prev)&&effL(prev)<5;od=cl((5-Lc)/6,0,1)*(prevLow?1:smo(0,30,d));rate+=18*od;hy*=1-od}}
 rate=cl(rate,0,60);
 /* SAH: lowering the drain before the aneurysm is secured raises the pressure across its wall */
 if(S.kind==='sah'){const unsec=evT('secure')>t;if(unsec&&drains(cur)&&Lc<10){if(e.lowT==null||e.lowT>t)e.lowT=t}else if(!(drains(cur)&&Lc<10))e.lowT=null}
 return{icp,hy,rate,od,Lc,P0,f,pf}}

function fOf(o){return cl(0.25+0.7*(o.hydro||0)+(o.ivh?0.05:0)-0.2*(o.effac||0)-0.25*Math.min(1,(o.shift||0)/0.8),0.08,0.92)}

/* ---------- emergencies (colloid cyst hydrocephalus): drain hidden from the base model, then applied here ---------- */
if(typeof emState==='function'){const _es=emState;emState=function(t){const S=SC;const e=S&&S.dev&&S.dev.evd;
 if(!S||S.kind!=='emerg'||S.type!=='hyd'||!e||t<e.t)return _es(t);const ev=S.events;S.events=ev.filter(x=>x.type!=='evd');let st;try{st=_es(t)}finally{S.events=ev}
 const hydro=cl((st.vent-1)/0.85,0,1.2);const r=core(S,e,st.icp,hydro,cl(0.25+0.7*hydro,0.08,0.92),false,t);
 st.icp=r.icp;st.vent=1+0.85*r.hy+0.05;st.gcs=Math.round(Math.max(4,15-11*smo(14,40,st.icp)));st.hr=st.icp>32?52:84;st.sbp=st.icp>32?196:142;st.evd=r;return st}}

/* ---------- the final mass model wrapper ---------- */
const _mn=massNow;massNow=function(){const S=SC;if(!S)return _mn();const e=S.dev&&S.dev.evd;
 if(S.kind==='emerg'){const o=Object.assign({},_mn());if(e&&S.t>=e.t&&S.type==='hyd'){const st=emState(S.t);o.icp=st.icp;o.hydro=cl((st.vent-1.05)/0.85,0,1.2);if(st.evd){o.evdRate=st.evd.rate;o.overdrain=st.evd.od;o.evdP0=st.evd.P0}}else if(typeof emState==='function'&&S.type==='hyd'){const st=emState(S.t);o.icp=st.icp;o.hydro=cl((st.vent-1)/0.85,0,1.2)}S._icp=o.icp;return o}
 const has=S.events.some(x=>x.type==='evd');if(!e&&!has)return _mn();
 const ev=S.events,dv=S.dev;S.events=ev.filter(x=>x.type!=='evd');S.dev=Object.assign({},dv);delete S.dev.evd;CUR=e;let o;
 try{o=Object.assign({},_mn())}finally{S.events=ev;S.dev=dv;CUR=null}
 if(!e||S.t<e.t){S._icp=o.icp;return o}
 const pf=!!(o.pfMass||(S.kind==='ich'&&/cbl/.test(S.site||''))||(S.kind==='tumor'&&S.type==='pf'));
 const r=core(S,e,o.icp,o.hydro||0,fOf(o),pf);const P0=o.icp;
 o.evdP0=P0;o.icp=r.icp;o.hydro=r.hy;o.overdrain=r.od;o.evdRate=r.rate;o.evdF=r.f;
 if(r.icp<P0){const sc=cl((r.icp-15)/Math.max(1,P0-15),0,1),k=r.f;const mix=(v,w)=>v*(1-w+w*sc);o.central=mix(o.central||0,k);o.tonsil=mix(o.tonsil||0,k);o.uncal=mix(o.uncal||0,k*0.5);o.effac=mix(o.effac||0,k*0.6);o.duret=cl(((o.central||0)-0.45)/0.4,0,1)}
 if(r.od>0&&pf){const done=Math.min(evT('surg'),evT('resect'))<S.t;if(!done)o.upward=Math.max(o.upward||0,0.75*r.od+0.3)}
 S._icp=o.icp;return o};

/* rebleed earlier when an unsecured aneurysm is over-drained */
if(typeof rebleed==='function'){const _rb=rebleed;rebleed=function(t){if(_rb(t))return true;const S=SC;if(!S||S.kind!=='sah')return false;const e=CUR||(S.dev&&S.dev.evd);if(!e||e.lowT==null)return false;return evT('secure')>t&&t>=e.lowT+60/S.unitMin}}

evdRate=function(m){const e=SC&&SC.dev&&SC.dev.evd;if(!e||!e.open||e.blocked)return 0;return m&&m.evdRate!=null?m.evdRate:0};
evdStatus=function(m){const e=SC.dev.evd;const L=effL(e);const r=evdRate(m);const cm=(m.icp*1.36).toFixed(0);const P0cm=((m.evdP0!=null?m.evdP0:m.icp)*1.36);
 if(e.blocked)return['Catheter blocked: no drip and a flat, damped waveform, so the number on the monitor cannot be trusted and the real ICP is climbing. Check the patient first, then the stopcocks, kinks and the air filter. Do not flush toward the brain; call the neurosurgeon, who may flush a small volume away from the patient or replace the catheter.','bad'];
 if(!e.open)return[(P0cm>e.level+2?'Clamped: CSF is building up, so ICP climbs over the next 20 to 45 minutes. ':'Clamped and ICP is holding: this is how a clamp trial before removal looks. ')+'Clamped is also when the ICP reading is most accurate. Clamp for transport and position changes, then re-level and reopen.','warn'];
 if(e.bedErr)return['Bed raised without moving the chamber: the tragus rose about 8 cm, so the real level is only '+L+' cmH2O and the drain is pouring out CSF. Re-level the zero to the tragus.','bad'];
 if(L<5)return['Over-draining (level '+L+' cmH2O, output '+r.toFixed(0)+' mL/h): the ventricles collapse to slits, bridging veins can tear (subdural), a posterior fossa mass can herniate upward, and an unsecured aneurysm can rebleed. Raise the chamber.','bad'];
 if(r<0.5)return['Not draining: the chamber ('+L+' cmH2O) sits above the ICP ('+cm+' cmH2O), so nothing drips. Fine while ICP is controlled; if ICP climbs, the level may be too high or the catheter blocked.','mid'];
 if(r>CSF_MLH+2)return['Output '+r.toFixed(0)+' mL/h, more than the brain makes (about 20 mL/h). A first rush after opening or lowering is expected; if it stays high, check the level and the bed height.','warn'];
 if(m.evdP0!=null&&m.evdF<0.3&&m.evdP0>20)return['Draining, but ICP stays high: the ventricles are small and most of the pressure comes from swelling or a clot, which a drain cannot remove. Needs osmotherapy or surgery.','warn'];
 return['Draining as expected: ICP is held close to the chamber level ('+L+' cmH2O = '+(L/1.36).toFixed(0)+' mmHg).','ok']};

/* tour buttons: mark, change, then let 30 minutes pass */
evdSet=function(o){const S=SC;const e=S&&S.dev&&S.dev.evd;if(!e)return'';evdMark();Object.assign(e,o);uiSync();simulate();setT(S.t+30/S.unitMin);const m=massNow();const s=evdStatus(m);return s[0]+` 30 minutes later: ICP ${Math.round(m.icp)} mmHg, output ${evdRate(m).toFixed(0)} mL/h.`};

/* emergencies kept the drain off the screen: give them the device */
{const _iv=intervene;intervene=function(k){const S=SC;const r=_iv.apply(this,arguments);try{if(S&&S.kind==='emerg'&&k==='evd'&&S.events.some(x=>x.type==='evd')&&!(S.dev&&S.dev.evd)){S.dev=S.dev||{};S.dev.evd={t:S.t,level:10,open:true,vol:0};uiSync();LASTSIG='?';applyMass(false);DIRTY=CLDIRTY=true}
 if(k==='evd'&&S&&S.dev&&S.dev.evd&&S.dev.evd.t===S.t&&!S.dev.evd.hist){const e=S.dev.evd;e.blocked=false;e.hist=[[S.t,0]];e._lt=S.t;uiSync()}}catch(err){console.warn(err)}return r}}

/* ---------- controls: blocked catheter, waveform, hourly output ---------- */
function uiSync(){const e=SC&&SC.dev&&SC.dev.evd;if(!e)return;const q=s=>document.getElementById(s);if(q('evdlev')){q('evdlev').value=e.level;q('evdlv').textContent=e.level}if(q('evdopen'))q('evdopen').textContent=e.open?'Clamp':'Open';if(q('evdbed'))q('evdbed').checked=!!e.bedErr;if(q('evdblk'))q('evdblk').checked=!!e.blocked}
EVDX.uiSync=uiSync;
const box=document.getElementById('evdbox');
{const cs=document.createElement('style');cs.textContent='#evdbox{max-height:calc(100% - 90px);overflow-y:auto;overscroll-behavior:contain}@media (max-width:600px){#evdbox{max-height:52%!important}#evdbox label{font-size:12px}}';document.head.appendChild(cs)}
if(box){const ro=document.getElementById('evdro');const lab=document.createElement('label');lab.style.cssText='display:flex;gap:6px;align-items:center;margin-top:4px';lab.innerHTML='<input type="checkbox" id="evdblk">Catheter blocked (clot or debris)';ro.parentNode.insertBefore(lab,ro);
 const wv=document.createElement('div');wv.id='evdwv';wv.style.marginTop='6px';ro.parentNode.insertBefore(wv,ro.nextSibling);
 const wrap=(id,ev)=>{const el=document.getElementById(id);if(!el)return;const h=el[ev];el[ev]=function(x){evdMark();return h&&h.call(this,x)}};
 wrap('evdopen','onclick');wrap('evdbed','onchange');wrap('evdlev','oninput');
 document.getElementById('evdblk').onchange=function(){const e=SC&&SC.dev&&SC.dev.evd;if(!e)return;evdMark();e.blocked=this.checked;SC.log.push([SC.t,e.blocked?'EVD stopped draining: catheter blocked':'EVD catheter patent again']);simulate();applyMass(false);DIRTY=CLDIRTY=true}}

/* ICP waveform: P1 percussion, P2 tidal, P3 dicrotic */
function wave(icp,mode){const poor=icp>20;let v=poor?[0.5,0.85,0.4]:[0.85,0.58,0.36];let amp=mode==='open'?0.45:mode==='blocked'?0.06:1;const base=58;
 const Y=k=>(base-46*k*amp).toFixed(1);let d=`M0 ${base}`;for(let b=0;b<3;b++){const x=b*100;d+=` L${x+8} ${base} C${x+14} ${Y(v[0])} ${x+20} ${Y(v[0]*1.04)} ${x+26} ${Y(v[0]*0.8)} S${x+38} ${Y(v[1]*1.1)} ${x+48} ${Y(v[1]*0.9)} L${x+54} ${Y(v[2]*0.85)} C${x+58} ${Y(v[2])} ${x+64} ${Y(v[2]*0.95)} ${x+70} ${Y(v[2]*0.6)} S${x+90} ${base} ${x+100} ${base}`}
 const cap=mode==='blocked'?'Flat, damped trace: catheter blocked':mode==='open'?'Open to drain: trace damped, number approximate':(poor?'Clamped reading: P2 above P1, poor compliance':'Clamped reading: P1 tallest, normal compliance');
 const lbl=mode==='closed'?`<text x="18" y="${Y(v[0])-3}" fill="#9fb0c0" font-size="9">P1</text><text x="40" y="${Y(v[1]*1.1)-3}" fill="${poor?'#ffb347':'#9fb0c0'}" font-size="9">P2</text><text x="62" y="${Y(v[2])-3}" fill="#9fb0c0" font-size="9">P3</text>`:'';
 return`<svg viewBox="0 0 300 64" style="width:100%;height:52px;background:#081016;border-radius:6px;display:block"><path d="${d}" fill="none" stroke="${mode==='blocked'?'#7a8794':'#5fe0ff'}" stroke-width="2"/>${lbl}</svg><div style="font-size:11px;color:#8fa0b0;margin-top:2px">${cap}</div>`}
EVDX.wave=wave;
const modeOf=e=>e.blocked?'blocked':e.open?'open':'closed';

function csfLook(S,e){const days=(S.t-e.t)*S.unitMin/1440;const blood=S.kind==='sah'||(S.kind==='ich'&&(S.ivh||/thal|caud/.test(S.site||'')))||(S.kind==='tbi');
 if(!blood)return['clear',0xcfe8ff];if(days<2)return['bloody',0xc0504a];if(days<6)return['blood-tinged',0xd88a72];return['yellow (xanthochromic)',0xe8d27a]}

/* volume charted from simulated time, not from frames: jumping the clock still adds the right amount */
function trackVol(S,e,rate){if(e._lt==null){e.vol=e.vol||rate*Math.max(0,S.t-e.t)*S.unitMin/60;e._lt=S.t;e.hist=[[e.t,0],[S.t,e.vol]]}const dt=S.t-e._lt;if(dt>0){e.vol=(e.vol||0)+rate*dt*S.unitMin/60}else if(dt<0){const h=(e.hist||[]).filter(p=>p[0]<=S.t);e.vol=h.length?h[h.length-1][1]:0;e.hist=h.length?h:[[S.t,0]]}
 e._lt=S.t;(e.hist=e.hist||[]).push([S.t,e.vol]);if(e.hist.length>400)e.hist.splice(0,e.hist.length-400)}
function lastHour(S,e,rate){const t0=S.t-60/S.unitMin;if(t0<e.t-1e-9||!e.hist||e.hist.length<2)return null;const h=e.hist;let v0=null;for(let i=0;i<h.length;i++){if(h[i][0]>=t0){if(i===0){v0=h[0][1]-rate*(h[0][0]-t0)*S.unitMin/60}else{const a=h[i-1],b=h[i];const u=b[0]>a[0]?(t0-a[0])/(b[0]-a[0]):1;v0=a[1]+(b[1]-a[1])*u}break}}if(v0==null)return null;return Math.max(0,e.vol-v0)}

if(typeof devSync==='function'){const _ds=devSync;devSync=function(){_ds();try{const S=SC;const e=S&&S.dev&&S.dev.evd;if(!e||!DEV.evd||S.t<e.t)return;const m=massNow();const r=evdRate(m);e.rate=r;trackVol(S,e,r);
 const look=csfLook(S,e);if(typeof DM!=='undefined'&&DM.csf)DM.csf.color.setHex(look[1]);if(DEV.stop&&e.blocked)DEV.stop.material.color.setHex(0xe0a020);
 const tot=Math.min(1,(e.vol||0)/250);if(DEV.bagFluid){DEV.bagFluid.scale.y=0.2+2.6*tot;DEV.bagFluid.position.y=TRAGUS_Y-9.6+0.5*(0.2+2.6*tot)-0.1}
 if(DEV.chLab){const c=DEV.chLab.material.map.image.getContext('2d');c.clearRect(0,0,512,80);c.font='600 34px "Source Sans 3",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=8;c.strokeStyle='rgba(8,10,14,.85)';const tx=e.blocked?'BLOCKED · no drip':e.open?`${e.level} cmH2O · ${r.toFixed(0)} mL/h`:`CLAMPED · ${e.level} cmH2O`;c.strokeText(tx,256,40);c.fillStyle=e.blocked?'#ffc56b':e.open?'#9fe1ff':'#ff9b8a';c.fillText(tx,256,40);DEV.chLab.material.map.needsUpdate=true}
 const st=evdStatus(m);const lh=lastHour(S,e,r);const col=st[1]==='bad'?'#ff8a7a':st[1]==='warn'?'#ffc56b':st[1]==='ok'?'#7fe0a0':'#c8d3df';
 const ro=document.getElementById('evdro');if(ro)ro.innerHTML=`ICP ${m.icp.toFixed(0)} mmHg (${(m.icp*1.36).toFixed(0)} cmH2O)${e.blocked?' <span style="color:#ffc56b">unreliable</span>':''} · now ${r.toFixed(0)} mL/h<br>Last hour ${lh==null?'not yet':Math.round(lh)+' mL'} · total ${Math.round(e.vol||0)} mL · CSF ${look[0]}<div style="margin-top:5px;color:${col}">${esc(st[0])}</div>`;
 const wv=document.getElementById('evdwv');if(wv)wv.innerHTML=wave(m.evdP0!=null&&e.blocked?m.evdP0:m.icp,modeOf(e));
 uiSync()}catch(err){console.warn(err)}}}

/* Clinical tab: richer drain entry; emergencies get one too */
if(typeof clinical==='function'){const _c=clinical;clinical=function(){_c();try{const S=SC;const e=S&&S.dev&&S.dev.evd;if(!e||S.t<e.t)return;const el=document.getElementById('clin');if(!el)return;const m=massNow();const st=evdStatus(m);const r=evdRate(m);const lh=lastHour(S,e,r);const look=csfLook(S,e);const days=(S.t-e.t)*S.unitMin/1440;
 const html=`<b>External ventricular drain</b>: <span style="color:${st[1]==='bad'?'#ff8a7a':st[1]==='warn'?'#e0a040':'inherit'}">${esc(st[0])}</span><br>${e.blocked?'Not draining (blocked).':e.open?`Open at ${e.level} cmH2O above the tragus${e.bedErr?' (really '+effL(e)+' cmH2O: bed moved)':''}, now ${r.toFixed(0)} mL/h`:'Clamped'}; last hour ${lh==null?'not yet charted':Math.round(lh)+' mL'}, total ${Math.round(e.vol||0)} mL, CSF ${look[0]}. ${days>=5?'<b>Day '+Math.floor(days)+'</b>: ventriculitis risk rises after about 5 days (fever, cloudy CSF, falling CSF glucose, rising cell count); sample only from the sterile port. ':''}${wave(e.blocked&&m.evdP0!=null?m.evdP0:m.icp,modeOf(e))}<span style="font-size:12px;color:#9fb0c0">Normal output is 5 to 15 mL/h (the brain makes about 20 mL/h, roughly 500 mL a day). Level the zero to the tragus (foramen of Monro) every time the bed moves; clamp for transport, suctioning bursts and repositioning; never flush toward the patient. Chart output, colour and the waveform hourly. Weaning: raise the chamber in steps, then a 24 h clamp trial; if ICP stays under 20 and the patient is unchanged, the drain comes out, otherwise a shunt is needed.</span>`;
 const li=[...el.querySelectorAll('li')].find(x=>/External ventricular drain/.test(x.textContent));if(li)li.innerHTML=html;else el.insertAdjacentHTML('beforeend',`<h2>Devices</h2><ul class="note"><li>${html}</li></ul>`)}catch(err){console.warn(err)}}}

/* the frame loop only added volume while playing: volume now comes from trackVol */
try{LASTSIG='?';if(SC){applyMass(false);DIRTY=CLDIRTY=true}}catch(err){}
})();
