/* tidyall.js: the tidier layout from the brain simulator, for every other simulator (Alex, 2026-12-21: "more organized is better").
   1. One big window at a time: opening Step by step, What's happening, 3D molecules, Anatomy and physiology, Exam review or an
      insertion cutaway closes the one that was open. The parts list, the exam and the cutaway list come back when the window
      opened from them is closed.
   2. While a case is open, the study tool buttons fold to one line ("📚 Study tools (6) ▾").
   3. "Change the patient" and "This patient in other simulators" start folded to one line; tap the line to open it.
   Loaded as ../tidyall.js data-sim="<folder>" after the page scripts. A new big window needs its id in WIN. */
(function(){
'use strict';
if(window.__tidyall)return;window.__tidyall=1;
const me=document.currentScript,sim=(me&&me.dataset.sim)||'sim';
const q=s=>document.querySelector(s);
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const vis=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
const css=document.createElement('style');css.textContent=`
.tdtg{flex:1 1 100%;width:100%;background:transparent;border:1px dashed #3a5063;color:#a9bccb;border-radius:9px;padding:6px 10px;cursor:pointer;font:600 13px/1.2 system-ui,-apple-system,sans-serif;text-align:left;min-height:34px;margin:0}
.tdtg:hover{border-color:#2bc4e0;color:#e6eef4}
.tddock:not(.tdf)>.tdtg{flex:0 0 auto;width:auto;border-style:solid;font-weight:400;font-size:12px;padding:3px 8px;min-height:0}
.tddock.tdf>*:not(.tdtg){display:none!important}.tddock.tdf{margin-bottom:8px}
.pvb>.ph,.xsim>.xh{cursor:pointer}.pvb>.ph{padding-bottom:7px}
.pvb>.ph::after,.xsim>.xh b::after{content:' ▾';color:#8fd0ff}
.pvb:not(.tdo)>*:not(.ph),.xsim:not(.tdo)>*:not(.xh){display:none!important}
.pvb:not(.tdo)>.ph::after,.xsim:not(.tdo)>.xh b::after{content:' ▸'}
.xsim:not(.tdo){padding-bottom:8px}`;
document.head.appendChild(css);

/* ---------- 1. one big window at a time ---------- */
const on=id=>()=>{const e=document.getElementById(id);if(e)e.classList.add('on')};
const WIN={cwpan:0,cvpan:0,m3pan:0,ecmpan:0,vstp:0,oppanel:on('oppanel'),expanel:on('expanel'),popCut:on('popCut')};
let shown=[];const back={};
const isOpen=id=>vis(document.getElementById(id));
function shut(id){const e=document.getElementById(id);if(!e)return;if(WIN[id]){e.classList.remove('on');return}
 const b=e.querySelector('[aria-label^="Close"],.x,.vx');if(b)b.click()}
function windows(){const now=Object.keys(WIN).filter(isOpen),fresh=now.filter(id=>!shown.includes(id));
 for(const id of shown)if(!now.includes(id)&&back[id]){const b=back[id];delete back[id];if(!now.length&&WIN[b]){WIN[b]();now.push(b)}}
 if(fresh.length&&now.length>1){const top=fresh[fresh.length-1];for(const id of now)if(id!==top){shut(id);if(WIN[id])back[top]=id}
  shown=Object.keys(WIN).filter(isOpen)}else shown=now}

/* ---------- 2. study tools fold while a case is open ---------- */
const inCase=d=>!!(document.querySelector('.ctab[aria-selected=true],.ctab.on')||d.closest('#pD'));
function docks(){const tour=vis(q('#gdcard'));
 for(const d of document.querySelectorAll('aside .sdock,aside .studyrow')){
  let tg=d.querySelector(':scope>.tdtg');
  if(!tg){tg=document.createElement('button');tg.type='button';tg.className='tdtg';d.classList.add('tddock');d.insertBefore(tg,d.firstChild);
   tg.onclick=e=>{e.stopPropagation();put('tidy:dock:'+sim,d.classList.contains('tdf')?'0':'1');docks()}}
  const pref=get('tidy:dock:'+sim),n=d.querySelectorAll(':scope>*:not(.tdtg)').length;
  const f=!tour&&n>1&&(pref==null?inCase(d):pref==='1');
  d.classList.toggle('tdf',f);tg.style.display=n>1?'':'none';
  const t=f?'📚 Study tools ('+n+') ▾':'▴ Fold';if(tg.textContent!==t)tg.textContent=t}}

/* ---------- 3. side boxes fold to one line ---------- */
document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('aside .pvb>.ph,aside .xsim>.xh');if(h&&!e.target.closest('button'))h.parentElement.classList.toggle('tdo')});

function tick(){for(const f of[windows,docks])try{f()}catch(e){console.warn(e)}}
setInterval(tick,300);addEventListener('click',()=>setTimeout(tick,30));
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();
})();
