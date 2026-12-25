/* ===== tidy.js: one place for each thing, so boxes stop piling up over the brain (Alex, 2026-12-21).
   1. Computer: 🧠 Neuro ICU tools opens as a page inside the side menu ("‹ Back to the case" closes it) instead of a window over
      the brain. ⧉ Pop out turns it back into a movable window, and that choice is remembered.
   2. The EVD controls live in the 🚰 Drains tab. Over the brain there is only a one-line drain status; tap it for the controls.
   3. The guide card shows Best view and Next; the other view tools fold behind "More view tools".
      The treatment result card sits under (or beside) the guide card instead of in the middle of the brain.
   4. One big window at a time: opening another closes the last one. The parts list, the exam and the cutaway list come back
      when the window opened from them is closed.
   5. Side menu: suggested views, Change the patient and the links to other simulators start folded to one line.
   Loaded last. A box the person has dragged stays where they put it. ===== */
(function(){
'use strict';
const q=s=>document.querySelector(s),W=q('#ntw'),NT=window.NT,stage=q('.stage'),eb=q('#evdbox'),side=q('aside.panel');
if(!W||!NT||!stage||!side)return;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const vis=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
const txt=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const wide=()=>innerWidth>960;
const css=document.createElement('style');css.textContent=`
#ntw.dock{border-radius:0;border-width:0 0 0 1px;box-shadow:none;right:auto;bottom:auto;min-width:0;max-width:none;max-height:none}
#ntw.dock .nth{cursor:default;touch-action:auto;flex-wrap:wrap}#ntw.dock .grip,#ntw.dock .mn,#ntw.dock .xx,#ntw.dock .ntrz,#ntw:not(.dock) .bk{display:none}
#ntw .nth .bk{padding:0 10px;font-size:13px;font-weight:600;min-height:32px;border-color:#2bc4e0}
#ntw .nth .po{padding:0 9px;font-size:12.5px;white-space:nowrap}
@media(max-width:960px){#ntw .po{display:none}}
#ntw.evdt #ntslot{display:block;padding:8px 10px 0}
#ntslot #evdbox{position:static!important;width:auto!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;margin:0!important;border-color:#27506a!important;background:#101d27!important}
#ntslot #evdbox>.evdh,#ntslot #evdrx,#ntslot #evdwv,#ntslot #evdal,#ntslot .evdrz,#ntw.evdl .ntbd .nums{display:none!important}
#evdpill{position:absolute;right:12px;top:92px;z-index:6;display:none;max-width:min(330px,calc(100% - 24px));align-items:center;gap:8px;background:#121820ee;border:1px solid #2f8fa3;color:#e6f2f7;border-radius:18px;padding:6px 12px;font:600 13px/1.3 "Source Sans 3",sans-serif;text-align:left;cursor:pointer;min-height:34px}
#evdpill:hover{background:#1b3442}#evdpill.bad{border-color:#c8553a;background:#3a1d14ee;color:#ffd9c8}
body.bigx #evdpill{display:none!important}
body.tdres #h2open{visibility:hidden!important}
#bvrow:not(.more) button:not([data-b=best]):not([data-b=more]){display:none}#bvrow button[data-b=more]{border-style:dashed}
/* a folded guide keeps Back and Next */
#tour.fold #bvrow{display:none}#tour.fold{padding-bottom:3px!important}#tour.fold .tb{display:flex!important;margin-top:2px!important}
/* a narrow guide: the title gets its own line instead of one word per line under the counter and buttons */
#tour .th{flex-wrap:wrap;row-gap:4px;align-items:center}#tour .th b{flex:1 1 6em;min-width:min(6em,100%);overflow-wrap:break-word}#tour .th>span{white-space:nowrap}
#tour .tb{flex-wrap:wrap;row-gap:4px}#tour .tb button{white-space:nowrap}#tour #tourD{flex:1 1 60px;flex-wrap:wrap;justify-content:center;min-width:0}
#txUndoBar button{width:auto!important;padding-left:14px;padding-right:14px}
#p-clin>.pvb .ph,#p-clin>.xsim .xh{cursor:pointer}#p-clin>.pvb .ph{padding-bottom:7px}
#p-clin>.pvb .ph::after,#p-clin>.xsim .xh b::after{content:' ▾';color:#8fd0ff}
#p-clin>.pvb:not(.tdo)>*:not(.ph),#p-clin>.xsim:not(.tdo)>*:not(.xh){display:none!important}
#p-clin>.pvb:not(.tdo) .ph::after,#p-clin>.xsim:not(.tdo) .xh b::after{content:' ▸'}
#p-clin>.xsim:not(.tdo){padding-bottom:8px}
#p-clin>.ntg{order:1}
body.tdcover #tour:not(.tm),body.tdcover #fxBan,body.tdcover #evdpill{visibility:hidden!important}`;
document.head.appendChild(css);

/* ---------- 1. Neuro ICU tools inside the side menu ---------- */
const HD=W.querySelector('.nth'),bk=document.createElement('button'),po=document.createElement('button');
bk.type=po.type='button';bk.className='bk';bk.textContent='‹ Back to the case';bk.onclick=()=>NT.close();
po.className='po';HD.insertBefore(bk,HD.firstChild);HD.insertBefore(po,W.querySelector('.mn'));
const canDock=()=>wide()&&!document.body.classList.contains('pcol')&&vis(side);
const docked=()=>canDock()&&get('nt.float')!=='1';
const BOX=['left','top','right','bottom','width','height'];
function dock(){const on=docked(),was=W.classList.contains('dock');
 if(on){const r=side.getBoundingClientRect(),st={left:r.left,top:r.top,width:r.width,height:r.height};
  W.classList.add('dock');W.classList.remove('min');for(const k in st){const v=Math.round(st[k])+'px';if(W.style.getPropertyValue(k)!==v||W.style.getPropertyPriority(k)!=='important')W.style.setProperty(k,v,'important')}}
 else if(was){W.classList.remove('dock');for(const k of BOX)W.style.removeProperty(k);if(NT.open){W.classList.remove('on');NT.show(NT.cur)}}
 txt(po,on?'⧉ Pop out':'⇥ Put in side menu');po.style.display=canDock()?'':'none';
 po.title=on?'Use the tools as a separate window you can move':'Show the tools inside the side menu'}
po.onclick=()=>{put('nt.float',docked()?'1':'0');dock()};
/* a docked page is not a floating box: no dragging by its header */
HD.addEventListener('pointerdown',e=>{if(W.classList.contains('dock'))e.stopPropagation()});
W.addEventListener('pointerdown',e=>{if(W.classList.contains('dock')&&HD.contains(e.target)&&!e.target.closest('button'))e.stopPropagation()},true);
/* the drain box already shows ICP, output and level: no second set of numbers under it */
const live=()=>W.classList.toggle('evdl',NT.cur==='drain'&&!!eb&&eb.style.display!=='none');
{const _s=NT.show;NT.show=function(id){const r=_s.apply(this,arguments);W.classList.toggle('evdt',id==='drain');live();dock();return r}}
if(window.ResizeObserver)new ResizeObserver(dock).observe(side);addEventListener('resize',dock);

/* ---------- 2. drain controls in the Drains tab, one line over the brain ---------- */
const slot=q('#ntslot');
if(eb&&slot){for(const k of['left','top','right','bottom'])eb.style.removeProperty(k);eb.classList.remove('col');slot.appendChild(eb)}
const pill=document.createElement('button');pill.id='evdpill';pill.type='button';pill.title='Open the drain controls';pill.onclick=()=>NT.show('drain');stage.appendChild(pill);
function drainPill(){const S=SC,e=S&&S.dev&&S.dev.evd;
 if(!e||S.t<e.t||(typeof ANG!=='undefined'&&ANG.on)||(NT.open&&NT.cur==='drain')){pill.style.display='none';return}
 let m;try{m=massNow()}catch(err){pill.style.display='none';return}
 const pr=e.pr&&!e.pr.fixed,bad=pr||e.blocked;pill.classList.toggle('bad',!!bad);
 const al=q('#evdal span');
 txt(pill,bad?((al&&al.textContent)||'⚠ Drain not draining')+' · open controls ›':`🚰 Drain ${e.open?'open at '+e.level+' cmH2O':'clamped'} · ICP ${Math.round(m.icp)} · controls ›`);
 /* under the color key, the Herniation views button and (phones) the Simulators button when they are there.
    The Simulators button hides itself while a box covers it, so its place counts even when it is hidden: otherwise the pill would keep it hidden for good */
 const sr=stage.getBoundingClientRect();let b=60;for(const id of['#legend','#h2open','#simnav>button']){const x=q(id),r=(id[1]==='s'?!!x&&x.getClientRects().length>0:vis(x))?x.getBoundingClientRect():null;if(r&&r.top<sr.top+sr.height/2)b=Math.max(b,r.bottom-sr.top+8)}
 pill.style.top=Math.round(b)+'px';pill.style.display='flex'}

/* ---------- 3. guide card and result card ---------- */
function guide(){const r=q('#bvrow');if(!r||r.querySelector('[data-b=more]'))return;const b=document.createElement('button');b.type='button';b.dataset.b='more';
 const set=()=>{const o=get('bv.more')==='1';r.classList.toggle('more',o);b.textContent=o?'Fewer view tools ▴':'More view tools ▾'};
 b.onclick=e=>{e.stopPropagation();put('bv.more',get('bv.more')==='1'?'0':'1');set()};r.appendChild(b);set()}
/* the result card has its own Before / after: the guide's copy steps aside while that card is open */
function twice(){const c=q('#fxBan'),h=vis(c)&&!!c.querySelector('[data-a=cmp]');for(const b of document.querySelectorAll('#tourA button'))if(/Before \/ after/.test(b.textContent))b.style.display=h?'none':''}
function result(){const f=q('#fxBan'),t=q('#tour');
 /* phone: the Herniation views button sits where the result card opens, so it waits until the card is closed */
 document.body.classList.toggle('tdres',!wide()&&vis(f));
 /* the "Seen from ..." note never hides under the result card: on a phone it steps up above the card */
 const vm=q('#vmor'),nb=vis(vm)?vm.offsetHeight+18:0;
 if(vm){let up='';if(!wide()&&vis(f)&&nb){const s=stage.getBoundingClientRect(),r=f.getBoundingClientRect(),nt=s.bottom-8-vm.offsetHeight;
   if(r.left<s.left+8+vm.offsetWidth&&r.right>s.left+8&&r.top<s.bottom-8&&r.bottom>nt&&r.top-s.top>vm.offsetHeight+70)up=Math.round(s.bottom-r.top+6)+'px'}
  if(vm.style.bottom!==up)vm.style.bottom=up}
 if(!f||f.dataset.moved||f.__mvFixed||f.dataset.rw||!vis(f))return;
 const P=['left','top','bottom','transform','width'];if(!wide()){if(f.dataset.td){for(const k of P)f.style.removeProperty(k);f.style.left='50%';f.style.bottom='150px';f.style.transform='translateX(-50%)';delete f.dataset.td}return}
 const s=stage.getBoundingClientRect(),h=f.offsetHeight,has=vis(t)&&!t.classList.contains('tm'),g=has?t.getBoundingClientRect():null;
 let x=14,y=s.height-h-12-nb,w=340;
 if(g){const under=g.bottom-s.top+8;w=Math.min(340,Math.round(g.width));
  /* never on top of the slice or angiogram inset */
  const free=(L,T)=>!['#slbox','#angbox'].some(id=>{const e=q(id);if(!vis(e))return false;const b=e.getBoundingClientRect();return b.left<L+w&&b.right>L&&b.top-24<T+h&&b.bottom>T});
  if(under+h<=s.height-8-nb&&free(g.left,g.bottom+8)){x=g.left-s.left;y=under}else{y=g.top-s.top;x=g.right-s.left+8;
   /* guide card moved to the right side: the result goes to its left, never off the screen */
   if(x+w>s.width-8)x=g.left-s.left-w-8}
  x=Math.max(8,Math.min(x,s.width-w-8));y=Math.max(8,Math.min(y,s.height-h-8))}
 const o={left:Math.round(x)+'px',top:Math.round(y)+'px',bottom:'auto',transform:'none',width:Math.round(w)+'px'};
 for(const k in o)if(f.style.getPropertyValue(k)!==o[k])f.style.setProperty(k,o[k],'important');f.dataset.td='1'}

/* ---------- 4. one big window at a time ---------- */
const on=id=>()=>{const e=q('#'+id);if(e)e.classList.add('on')};
const WIN={cwpan:0,cvpan:0,m3pan:0,scpan:0,oppanel:on('oppanel'),expanel:on('expanel'),popCut:on('popCut'),symf:0,artv:0,h2d:0,devc:0,ntw:()=>NT.show(NT.cur)};
let shown=[];const back={};
const isOpen=id=>{const e=q('#'+id);return vis(e)&&!(id==='ntw'&&e.classList.contains('dock'))};
function shut(id){const e=q('#'+id);if(id==='ntw')return NT.close();if(id==='oppanel'||id==='expanel'||id==='popCut'){e.classList.remove('on');return}
 const b=e.querySelector('[aria-label^="Close"],[data-a=x],.x,.bx[title*="lose"]');if(b)b.click()}
function windows(){const now=Object.keys(WIN).filter(isOpen),fresh=now.filter(id=>!shown.includes(id));
 for(const id of shown)if(!now.includes(id)&&back[id]){const b=back[id];delete back[id];if(!now.length&&WIN[b]){WIN[b]();now.push(b)}}
 if(fresh.length&&now.length>1){const top=fresh[fresh.length-1];for(const id of now)if(id!==top){shut(id);if(WIN[id])back[top]=id}
  shown=Object.keys(WIN).filter(isOpen)}else shown=now;
 let cover=false;if(wide()){const t=q('#tour'),r=t&&t.getClientRects().length?t.getBoundingClientRect():null;
  if(r)for(const id of shown){const w=q('#'+id).getBoundingClientRect();if(w.left<r.right-4&&w.right>r.left+4&&w.top<r.bottom-4&&w.bottom>r.top+4)cover=true}}
 document.body.classList.toggle('tdcover',cover)}

/* ---------- 5. side menu folds ---------- */
q('#p-clin').addEventListener('click',e=>{const h=e.target.closest('.pvb>.ph,.xsim>.xh');if(h&&!e.target.closest('button'))h.parentElement.classList.toggle('tdo')});
if(get('sugFold')==null){const b=q('#sugbox .sgfold');if(b)b.click();else{const t=setInterval(()=>{const f=q('#sugbox .sgfold');if(f){clearInterval(t);if(get('sugFold')==null)f.click()}},400)}}

/* ---------- 6. phones: the eight tool tabs fold to the open one, so the tool itself gets the room ---------- */
(function(){const W=q('#ntw');if(!W)return;const hd=W.querySelector('.nth'),tb=W.querySelector('.ntt'),mn=W.querySelector('.mn');if(!hd||!tb)return;
const st=document.createElement('style');st.textContent='#ntw .ttg{display:none}@media(max-width:760px){#ntw .ttg{display:inline-block;margin-left:auto;background:#18242f;border:1px solid #2c3e4e;color:#d7e6ee;border-radius:8px;padding:5px 9px;font-size:13px;cursor:pointer;white-space:nowrap}#ntw .ttg+.mn{margin-left:0}#ntw.tf .ntt button:not(.on){display:none}#ntw.tf .ntt{padding:4px 8px}}';document.head.appendChild(st);
const b=document.createElement('button');b.type='button';b.className='ttg';const lab=()=>{b.textContent=W.classList.contains('tf')?'☰ All tools':'▴ Fold list';b.setAttribute('aria-expanded',String(!W.classList.contains('tf')))};
b.onclick=e=>{e.stopPropagation();W.classList.toggle('tf');lab()};hd.insertBefore(b,mn||null);W.classList.add('tf');lab();
tb.addEventListener('click',e=>{if(e.target.closest('button')){W.classList.add('tf');lab()}});})();

function tick(){for(const f of[guide,twice,live,drainPill,windows,result,dock])try{f()}catch(e){console.warn(e)}}
setInterval(tick,300);addEventListener('click',()=>setTimeout(tick,30));tick();
})();

/* ---------- 2026-12-21: the side menu reads top to bottom like every other simulator ----------
   search, tabs, the one-line study tools row, then the open tab. In a case the first things under the tabs are
   "🎬 Step by step" and "🧠 Neuro ICU tools" side by side under the case name (the name block is lifted out of the case text with
   display:contents), then the rest of the case. The suggested views line sits under the tabs, on one line when folded. */
(function(){
const css=document.createElement('style');css.textContent=`
aside.panel>#gs{order:-3}aside.panel>.tabs{order:-2}aside.panel>.sdock{order:-1}
#p-clin.on{flex-flow:row wrap!important;align-content:flex-start;align-items:stretch}
#p-clin.on>*{flex:0 0 100%;max-width:100%}
#p-clin.on>#cmini{flex-basis:calc(100% + 36px);max-width:none}
#p-clin.on>.cwbtn{order:0!important;flex:1 1 40%!important;width:auto!important;margin:0 8px 10px 0!important;display:block}
#p-clin.on>#ntbar{order:1;flex:1 1 40%;margin:0 0 10px}
#p-clin.on>.cwbtn{align-self:flex-start;min-height:44px;padding:9px 10px!important;font-size:14px!important}
#p-clin.on>#ntbar button{height:100%}
#p-clin.on>#clin{display:contents}
#p-clin.on>#clin>*{order:5;flex:0 0 100%;max-width:100%;min-width:0}
#p-clin.on>#clin>.sum:first-child{order:-1;margin:2px 0 12px}
#sugbox.sgf{padding:5px 8px!important;margin:8px 0 0!important}#sugbox.sgf .sgh{flex-wrap:nowrap!important;font-size:12.5px!important;gap:6px!important}
/* the slice box: its name sits above the picture on as many lines as it needs; scan buttons wrap inside the picture */
#sllab{top:auto!important;bottom:calc(100% + 4px);max-width:calc(100% - 98px)!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;line-height:1.2;color:#dbe6ee!important;background:rgba(8,12,16,.78);border-radius:6px;padding:1px 6px;box-sizing:border-box}
#imgrow{max-width:calc(100% - 8px);flex-wrap:wrap!important}
/* part info box: never taller than the picture area, and full width on phones */
#selbar{box-sizing:border-box;max-height:calc(100% - 70px);overflow-y:auto}
@media(max-width:600px){#selbar:not([data-rw]):not([data-moved]){left:8px!important;right:8px!important;width:auto!important;max-width:none!important;transform:none!important;top:48px!important;max-height:calc(100% - 56px)}#slbox #sllab{max-width:calc(100vw - 90px)!important;width:max-content}#slbox #slBig{top:4px!important;right:auto!important;left:calc(100% + 6px)}}
#sugbox.sgf .sgh>span{flex:1 1 auto;min-width:0;line-height:1.25}#sugbox.sgf .sgh button{flex:none;white-space:nowrap}
`;document.head.appendChild(css);
})();
