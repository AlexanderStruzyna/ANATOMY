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

/* ---------- 2. study tools fold: now done by nav.js (the row sits under the tabs in every simulator) ---------- */
function docks(){}

/* ---------- 3. side boxes fold to one line ---------- */
document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('aside .pvb>.ph,aside .xsim>.xh');if(h&&!e.target.closest('button'))h.parentElement.classList.toggle('tdo')});

function tick(){for(const f of[windows,docks])try{f()}catch(e){console.warn(e)}}
setInterval(tick,300);addEventListener('click',()=>setTimeout(tick,30));
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();
})();
