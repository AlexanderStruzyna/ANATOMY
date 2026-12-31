/* tidyall.js: the tidier layout from the brain simulator, for every other simulator (Alex, 2026-12-21: "more organized is better").
   1. One big window at a time: opening Step by step, What's happening, 3D molecules, Anatomy and physiology, Exam review or an
      insertion cutaway closes the one that was open. The parts list, the exam and the cutaway list come back when the window
      opened from them is closed.
   2. While a case is open, the study tool buttons fold to one line ("📚 Study tools (6) ▾").
   3. "Change the patient" and "This patient in other simulators" start folded to one line; tap the line to open it.
   4. Windows sit beside the 3D view, not on top of it (Alex, 2026-12-23: "so many popups blocking each other", "i like the three
      windows side by side"). See section 4.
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
const WIN={cwpan:0,cvpan:0,m3pan:0,scpan:0,ecmpan:0,vstp:0,oppanel:on('oppanel'),expanel:on('expanel'),popCut:on('popCut')};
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

/* ---------- 4. the window column ----------
   An open window gets its own column between the 3D view and the side menu, so captions, vitals and menu all stay in view:
     wide screens          3D view and vitals | window | side menu
     smaller computers     3D view and vitals | window (the menu waits under it and is back when the window closes)
     tablets upright       page | window
   A tapped part's info card or a tool box shares the column with the main window (two at most, one above the other).
   Drag a window by its title to float it; "⇥ Dock" on the title puts it back. The choice is remembered per window.
   While Step by step is open its picture is the largest thing on the screen (Alex, 2026-12-30: "so hard to see everything going
   on", "cutaway images are so small"): the window is wide, the menu shows only the open case with its tabs behind "☰ All tabs",
   and "Hide menu" gives its room to the picture as well.
   Phones keep their own bottom sheets. Boxes: WIN (except the ECMO window, which has its own body and needs the whole
   screen), every .pop card, and the ids in ALSO. */
const ALSO=['vstp','tlbar','defib','devmenu','dripbox','explain','imgwin','listen','picture','live12'],GAP=12;
const dcss=document.createElement('style');dcss.textContent=`
.wdk:not(.winbig):not(.big){position:fixed!important;left:var(--dkl)!important;top:var(--dkt)!important;width:var(--dkw)!important;height:var(--dkh)!important;right:auto!important;bottom:auto!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;transform:none!important;resize:none!important;margin:0!important;box-sizing:border-box!important}
.wdk>.grip,.wdk .rz{display:none!important}
.wdbtn{flex:none;background:#14394a;color:#e6eef4;border:1px solid #2bc4e0;border-radius:8px;padding:5px 9px;font:13px system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.wdk .wdbtn,.winbig .wdbtn{display:none!important}
.wdgrip{position:fixed;z-index:9990;width:12px;cursor:col-resize;touch-action:none;display:none;align-items:center;justify-content:center}
.wdgrip::after{content:"";width:4px;height:46px;border-radius:3px;background:repeating-linear-gradient(0deg,#5b8fa3 0 3px,transparent 3px 6px)}
.wdgrip:hover::after,.wdgrip.on::after{background:repeating-linear-gradient(0deg,#2bc4e0 0 3px,transparent 3px 6px)}
html.wdon #pgrip,html.wdon #asplit{display:none!important}
#stage:has(>#bctrav) #chip{max-width:calc(100% - 112px)!important}
.wdk.wdsplit .cww{max-height:46%!important}
html.wdwalk :is(#chip,#look,#pos,#key,#w3cap,#s3cap,#s3in,#bctrav,#w3lay .lb,#w3lay svg,.focuslbl){display:none!important}
html.wdwalk:not(.wdimg) #inset{display:none!important}
html.wdmenu #pnlTab{display:none!important}
.wdbar{display:none;flex:none;gap:6px;justify-content:space-between;padding:8px 10px;border-bottom:1px solid #24303c}.wdbar button,.wdback{flex:none;background:#14232b;color:#dfe8ef;border:1px solid #2a4a58;border-radius:8px;padding:5px 10px;font:13px system-ui,sans-serif;cursor:pointer;white-space:nowrap}.wdbar button:hover,.wdback:hover{border-color:#2bc4e0}
html.wdwalk.wdmenu .wdbar{display:flex}.wdback{display:none}html.wdwalk.wdoff .wdk .wdback{display:block}
html.wdwalk.wdmenu.wdcase:not(.wdtabs) aside :is(.tabs,.sdock,.studyrow){display:none!important}
#cvpan.wdsplit .nar{max-height:21%!important}
html.wdwalk.wdon .mon .mlab{display:none}html.wdon #focusbar .lg{display:none}html.wdon #focusbar .ph{display:inline}
html.wdwalk.wdmenu aside :is(.cwbtn,.tlstart){display:none!important}
html.wdwalk.wdon .stagecol .bar .btn{min-height:32px;padding:4px 8px;font-size:13px}html.wdwalk.wdon .stagecol .bar .lab{display:none}
html.wdwalk.wdon body:not(.bcv-hide) #livetab tr.onmon{display:none}
.wdin{margin-top:10px;padding:7px 10px;background:#0f1d27;border:1px solid #274352;border-radius:8px;font-size:13.5px;line-height:1.42}
.wdin>b.h{display:block;color:#9fd8e8;font-size:13px;margin-bottom:2px}.wdin>div{margin-top:4px}.wdin b{color:#ffe08a}.wdin .small{font-size:13px;color:#b6c7d2}
.wdin em{display:block;font-style:normal;margin-top:3px}.wdin .k{display:flex;flex-wrap:wrap;gap:3px 12px}.wdin .k>*{display:inline-flex;align-items:center}
.wdin i{display:inline-block;flex:none;width:11px;height:11px;border-radius:3px;margin-right:6px;vertical-align:-1px;background:var(--s)}.wdin button{margin-top:6px}`;
document.head.appendChild(dcss);
const rule=document.createElement('style');document.head.appendChild(rule);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let docked=[],lastKey='',geo=null;
const boxes=()=>{const s=new Set();for(const id of[...Object.keys(WIN),...ALSO])if(id!=='ecmpan'){const e=document.getElementById(id);if(e)s.add(e)}document.querySelectorAll('.pop[id],.hbx[id]').forEach(e=>s.add(e));return[...s]};
const isMain=e=>e.id in WIN||e.id==='vstp'||e.id==='tlbar',isFold=e=>e.classList.contains('fold')||e.classList.contains('min');
const isBig=e=>e.classList.contains('winbig')||e.classList.contains('hbx')&&e.classList.contains('big');
const floats=e=>get('dock:float:'+e.id)==='1';
const room=()=>innerWidth>740&&innerHeight>480;
function grid(){for(const a of document.querySelectorAll('aside')){const p=a.parentElement;if(p&&getComputedStyle(p).display==='grid')return{g:p,a,st:[...p.children].find(c=>c!==a&&c.tagName!=='STYLE'&&getComputedStyle(c).position!=='fixed')}}return null}
function free(e){e.classList.remove('wdk');for(const v of['--dkl','--dkt','--dkw','--dkh'])e.style.removeProperty(v)}
function clear(G){rule.textContent='';if(G){G.g.classList.remove('__dk');G.st&&G.st.classList.remove('__dkst');G.a.classList.remove('__dka')}}
const ping=()=>dispatchEvent(new Event('resize'));
const saved=k=>+get('dock:'+k)||0;
const walkWin=()=>['tlbar','cwpan','vstp'].map(id=>document.getElementById(id)).find(w=>w&&vis(w)&&!isFold(w)&&!floats(w));   // the open Step by step window
const walkOn=()=>!!walkWin();
const noMenu=()=>innerWidth>960&&walkOn()&&get('dock:nomenu')==='1';
function measure(G,full,folds){
 clear(G);const cs=getComputedStyle(G.g),r=G.g.getBoundingClientRect(),L=r.left+parseFloat(cs.paddingLeft),R=r.right-parseFloat(cs.paddingRight),inner=R-L;
 const ar=G.a.getBoundingClientRect(),sr=G.st.getBoundingClientRect(),as=getComputedStyle(G.a);
 const side=ar.width>120&&as.display!=='none'&&as.position!=='fixed'&&ar.left>=sr.right-4;
 let css='',x,w,hide=false,aw=0;const off=full&&side&&noMenu();
 if(full){
  if(innerWidth<=960){w=Math.round(clamp(saved('w')||innerWidth*.5,320,innerWidth-340));x=innerWidth-8-w;css=`.__dk{margin-right:${w+4}px!important}`;}
  else{
   const wk=walkOn(),W0=wk?clamp(inner*.4,340,820):clamp(inner*.32,340,560),A0=Math.min(ar.width,wk?Math.max(270,inner*.215):Math.max(300,inner*.27)),fits=()=>inner-aw-w-2*GAP>=430;
   w=Math.round(clamp(saved('w')||W0,340,saved('w')?inner*.55:820));
   if(off){w=Math.round(clamp(saved('wn')||inner*.5,340,inner-430));x=R-w;css=`.__dk{grid-template-columns:minmax(0,1fr)!important}.__dka{display:none!important}.__dkst{margin-right:${w+GAP}px!important}`}
   else if(side){aw=Math.round(clamp(saved('aw')||A0,260,inner*.4));
    if(!fits()&&(saved('w')||saved('aw'))){w=Math.round(W0);aw=Math.round(A0)}
    if(!fits()){w=Math.round(clamp(inner*.32,340,560));aw=Math.round(Math.min(ar.width,Math.max(wk?270:300,inner*.24)))}
    if(!fits()){hide=true;w=Math.round(wk?Math.max(ar.width,Math.min(inner*.5,inner-GAP-430)):ar.width);x=R-w;css=`.__dk{grid-template-columns:minmax(0,1fr) ${w}px!important}`}
    else{x=R-aw-GAP-w;css=`.__dk{grid-template-columns:minmax(0,1fr) ${aw}px!important;gap:${GAP}px!important}.__dkst{margin-right:${w+GAP}px!important}`}}
   else{w=Math.min(w,inner-300);x=R-w;css=`.__dkst{margin-right:${w+GAP}px!important}`}}
 }
 if(hide)css+='.__dka{visibility:hidden!important}';
 let bar=null;
 if(folds.length){const hs=folds.map(e=>{const v=e.style.getPropertyValue('--dkh');e.style.setProperty('--dkh','auto');const k=e.offsetHeight||44;e.style.setProperty('--dkh',v);return k+6}),h=hs.reduce((a,b)=>a+b,0),col=side&&!hide&&!off?'.__dka':'.__dkst';css+=innerWidth>960?`${col}{margin-bottom:${h+2}px!important}`:'';bar={h,hs,col}}
 rule.textContent=css;G.g.classList.add('__dk');G.st.classList.add('__dkst');G.a.classList.add('__dka');
 return{x,w,hide,aw,side:side&&!off,bar,R,off}
}
function layout(force){
 const G=grid(),all=boxes().filter(e=>vis(e)||isBig(e));
 for(const e of docked)if(!all.includes(e))free(e);
 let L=G&&G.st&&room()?all.filter(e=>!floats(e)):[];
 const im=document.documentElement.classList.contains('wdimg')&&document.getElementById('inset');if(im&&vis(im)&&L.length===1){L.push(im)}else if(im)free(im);
 // keep the order they were opened in; two at most
 L=[...docked.filter(e=>L.includes(e)),...L.filter(e=>!docked.includes(e))];
 while(L.length>2){const old=L.find((e,i)=>!isMain(e)&&i<L.length-1);if(!old)break;L.splice(L.indexOf(old),1);free(old);const b=old.querySelector('[aria-label^="Close"],.x,.vx,.close');if(b)b.click();else old.classList.remove('on')}
 for(const e of docked)if(!L.includes(e))free(e);
 docked=L;
 for(const e of all)if(!docked.includes(e)&&floats(e)&&room())dockBtn(e);
 const folds=L.filter(isFold),full=L.filter(e=>!isFold(e));
 document.documentElement.classList.toggle('wdon',full.length>0);
 if(!full.length)document.documentElement.classList.remove('wdmenu','wdoff');
 if(!L.length){grips();if(lastKey){lastKey='';geo=null;clear(G);ping()}return}
 // upright tablets: the page scrolls, so bring the 3D view up beside a window that just opened
 if(innerWidth<=960&&full.length&&!document.documentElement.__wdn){const r=G.st.getBoundingClientRect();if(r.top<-60||r.top>innerHeight*.4)G.st.scrollIntoView({block:'start'})}document.documentElement.__wdn=full.length>0;
 const key=[innerWidth,innerHeight,document.body.className,L.map(e=>e.id+(isFold(e)?'-':'')).join(),saved('w'),saved('aw'),saved('wn'),walkOn(),noMenu()].join('|');
 const changed=key!==lastKey||force;
 if(changed){geo=measure(G,full.length>0,folds);lastKey=key;document.documentElement.classList.toggle('wdmenu',full.length>0&&geo.aw>0);document.documentElement.classList.toggle('wdoff',!!geo.off)}
 const sr=G.st.getBoundingClientRect(),ar=G.a.getBoundingClientRect(),narrow=innerWidth<=960;
 const top=narrow?8:clamp(sr.top,8,innerHeight*.4),bot=narrow?innerHeight-8:clamp(sr.bottom,innerHeight*.6,innerHeight-8),H=bot-top;
 const main=full.find(e=>e.id==='tlbar')||full.find(isMain),ord=main?[main,...full.filter(e=>e!==main)]:full;let y=top;
 ord.forEach((e,i)=>{e.classList.toggle('wdsplit',ord.length>1);const n=ord.length,h=i===n-1?bot-y:Math.round((H-8*(n-1))*(n===2&&main?(main.id==='tlbar'?.28:.64):1/n));seat(e,geo.x,y,geo.w,h);y+=h+8});
 if(folds.length){const c=geo.bar.col==='.__dka'?ar:sr;let y2=narrow?innerHeight-geo.bar.h-4:Math.min(c.bottom+8,innerHeight-geo.bar.h);folds.forEach((e,i)=>{seat(e,c.left,y2,c.width,geo.bar.hs[i]-6);y2+=geo.bar.hs[i]})}
 grips(top,H);if(changed)ping();
}
function seat(e,x,y,w,h){
 if(!e.classList.contains('wdk')){for(const p of['left','top','width','height','right','bottom','max-width','max-height','min-width','min-height','position','transform'])if(e.style.getPropertyPriority(p))e.style.removeProperty(p);e.classList.add('wdk')}
 const s={'--dkl':x,'--dkt':y,'--dkw':w,'--dkh':h};for(const k in s){const v=Math.round(s[k])+'px';if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v)}
}
function dockBtn(e){const hd=e.firstElementChild;if(!hd||hd.querySelector('.wdbtn'))return;const b=document.createElement('button');b.type='button';b.className='wdbtn';b.textContent='⇥ Dock';b.title='Put this window back beside the 3D view';
 b.onclick=v=>{v.stopPropagation();dock(e)};const x=[...hd.children].find(c=>c.tagName==='BUTTON');x?hd.insertBefore(b,x):hd.appendChild(b)}
function dock(e){try{localStorage.removeItem('dock:float:'+e.id)}catch(_){}e.style.removeProperty('max-height');layout()}
// pull a docked window out by its title: from then on its own drag code (or the shared one in nav.js) carries it
let pull=null;
addEventListener('pointerdown',e=>{pull=null;const w=e.target.closest&&e.target.closest('.wdk:not(.winbig)');if(!w||e.button>0||e.target.closest('button,select,input,a'))return;
 const r=w.getBoundingClientRect(),hd=w.firstElementChild.getBoundingClientRect();if(e.clientY>Math.max(r.top+34,Math.min(hd.bottom,r.top+70)))return;pull={w,r,x:e.clientX,y:e.clientY}},true);
addEventListener('pointermove',e=>{if(!pull||Math.hypot(e.clientX-pull.x,e.clientY-pull.y)<8)return;const{w,r}=pull;pull=null;undock(w,r)},true);
for(const v of['pointerup','pointercancel'])addEventListener(v,()=>{pull=null},true);
function undock(w,r){put('dock:float:'+w.id,'1');free(w);docked=docked.filter(e=>e!==w);
 const o=getComputedStyle(w).position==='absolute'&&w.offsetParent?w.offsetParent.getBoundingClientRect():{left:0,top:0};
 Object.assign(w.style,{left:r.left-o.left+'px',top:r.top-o.top+'px',right:'auto',bottom:'auto',width:r.width+'px',height:Math.min(r.height,innerHeight*.8)+'px'});layout()}
/* While Step by step is open (any screen, docked or floating) the loose captions over the 3D view go away and their words sit in
   the window under the step's own text (Alex, 2026-12-23: "do we really need the other popups cant they just be included").
   Names pinned to real structures stay on the model. Folding or closing the window brings the captions back. */
// the line above the case in the side menu while Step by step is open, and the way back when the menu is hidden
function menuBar(){
 const root=document.documentElement,w=walkWin();if(!w){root.classList.remove('wdtabs');return}
 const tabs=q('aside .tabs');if(!tabs)return;const c=tabs.querySelector('.ctab');root.classList.toggle('wdcase',!!c&&(c.getAttribute('aria-selected')==='true'||c.classList.contains('on')));
 let b=q('aside .wdbar');
 if(!b){b=document.createElement('div');b.className='wdbar';b.innerHTML='<button type="button" class="wdt"></button><button type="button" class="wdh" title="Give the room of the menu to the picture">Hide menu ▸</button>';
  b.querySelector('.wdt').onclick=()=>{root.classList.toggle('wdtabs');menuBar()};b.querySelector('.wdh').onclick=()=>{put('dock:nomenu','1');layout()}}
 if(b.nextElementSibling!==tabs)tabs.before(b);
 const t=b.querySelector('.wdt'),op=root.classList.contains('wdtabs');t.style.visibility=root.classList.contains('wdcase')?'':'hidden';t.setAttribute('aria-expanded',op);const s=op?'☰ Fewer tabs':'☰ All tabs';if(t.textContent!==s)t.textContent=s;
 const hd=w.firstElementChild;if(hd&&!hd.querySelector('.wdback')){const k=document.createElement('button');k.type='button';k.className='wdback';k.textContent='☰ Menu';k.title='Show the side menu again';k.onclick=e=>{e.stopPropagation();put('dock:nomenu','0');layout()};const x=[...hd.children].find(c=>c.tagName==='BUTTON');x?hd.insertBefore(k,x):hd.appendChild(k)}
}
const words=t=>String(t||'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().toLowerCase();
function captions(){
 const w=['cwpan','vstp','tlbar'].map(id=>document.getElementById(id)).find(e=>e&&vis(e)&&!isFold(e)),root=document.documentElement;root.classList.toggle('wdwalk',!!w);
 if(!w){root.classList.remove('wdimg');return}
 const host=w.querySelector('.nar')||w.querySelector('.vb,.tbb');if(!host)return;
 let box=host.querySelector('.wdin');const said=words([...host.children].filter(c=>c!==box).map(c=>c.textContent).join(' ')+' '+w.firstElementChild.textContent);
 const out=[],seen=[];
 const add=(html,text,cls)=>{const k=words(text);if(k.length<3||said.includes(k)||seen.some(x=>x.includes(k)))return;seen.push(k);out.push(`<div${cls?` class="${cls}"`:''}>${html}</div>`)};
 const strip=e=>{const c=e.cloneNode(true);c.querySelectorAll('button,.x,.rsz,[hidden],script').forEach(x=>x.remove());c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));return c};
 const lk=q('#look.on');if(lk){const c=strip(lk);c.querySelectorAll('.small').forEach(x=>{if(/^\s*tap /i.test(x.textContent))x.remove()});add(c.innerHTML,c.textContent.replace(/^\s*what to look at:/i,''))}
 const h3=q('#w3cap');if(h3&&!h3.hidden){const c=strip(h3);const f=c.firstElementChild;if(f&&/^\s*step \d/i.test(f.textContent)&&c.children.length>1)f.remove();add(c.innerHTML,c.textContent)}
 const nc=q('#s3cap');if(nc&&nc.style.display!=='none'){const c=strip(nc);add(c.innerHTML,c.textContent)}
 const lb=q('#w3lay .lb');if(lb)lb.querySelectorAll('em').forEach(e=>add(e.outerHTML,e.textContent));
 const ch=q('#chip');if(ch&&!ch.hidden&&ch.style.display!=='none'){const c=strip(ch);add(c.innerHTML,c.textContent)}
 const ps=q('#pos');if(ps&&!ps.hidden)add(esc(ps.textContent),ps.textContent);
 const ky=q('#key');if(ky&&!ky.hidden&&ky.style.display!=='none'&&ky.children.length){const c=strip(ky);add(c.innerHTML,c.textContent,'k')}
 const im=q('#inset'),pics=im&&im.textContent.trim()&&!im.hidden&&im.style.display!=='none';
 const html=(out.length?'<b class="h">🧊 In the 3D view</b>'+out.join(''):'')+(pics?`<button type="button" class="wdpic">🖼 ${root.classList.contains('wdimg')?'Hide':'Show'} the real images</button>`:'');
 if(!html){if(box)box.remove();return}
 if(!box){box=document.createElement('div');box.className='wdin'}
 if(box._h!==html){box._h=html;box.innerHTML=html;const b=box.querySelector('.wdpic');if(b)b.onclick=()=>{root.classList.toggle('wdimg');captions();layout()}}
 if(host.lastElementChild!==box)host.appendChild(box);
}
const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
// thin handles between the columns
const gw=document.createElement('div'),ga=document.createElement('div');
for(const[g,k]of[[gw,'w'],[ga,'aw']]){g.className='wdgrip';g.title='Drag to resize (double-click to reset)';let d=null;
 g.addEventListener('pointerdown',e=>{d={x:e.clientX,v:k==='w'?geo.w:geo.aw};g.classList.add('on');try{g.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
 g.addEventListener('pointermove',e=>{if(!d)return;setSize(k==='w'&&geo.off?'wn':k,Math.round(d.v-(e.clientX-d.x)));layout()});
 for(const v of['pointerup','pointercancel','lostpointercapture'])g.addEventListener(v,()=>{d=null;g.classList.remove('on')});
 g.addEventListener('dblclick',()=>{setSize(k==='w'&&geo.off?'wn':k,0);layout()})}
function setSize(k,v){put('dock:'+k,v)}
function grips(t,h){const on=docked.length&&geo&&geo.w&&document.documentElement.classList.contains('wdon')&&!docked.some(isBig);
 for(const g of[gw,ga]){if(!g.isConnected&&document.body)document.body.appendChild(g);const show=on&&(g===gw?!geo.hide:geo.aw&&!geo.hide);g.style.display=show?'flex':'none';if(show){g.style.left=(g===gw?geo.x-12:geo.x+geo.w)+'px';g.style.top=t+'px';g.style.height=h+'px'}}}
addEventListener('resize',e=>{if(e.isTrusted)layout()});addEventListener('scroll',()=>{if(docked.length)layout()},true);

function tick(){for(const f of[windows,docks,captions,menuBar,layout])try{f()}catch(e){console.warn(e)}}
setInterval(tick,300);addEventListener('click',()=>setTimeout(tick,20));
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();
})();
