/* bestview.js: makes every suggested-view step show something new, and lets the person get the best look.
   1. After each guide step, if the camera and layers ended up the same as the step before (many "time only" steps),
      a close-up is applied automatically: the lesion with everything around it hidden, then a cut through it, alternating.
   2. A tool row in the guide card: Best view (isolate the lesion), Closer, Wider, Cut through it (coronal, axial, sagittal),
      Tap to hide (each tap on the model hides that structure), Show all (undo hides and redo the step's own view). */
(()=>{
const BV={tap:false,cut:0,last:null,auto:0};window.__bestview=BV;
function sig(){const f=FLY?{th:FLY.th1,ph:FLY.ph1,r:FLY.r1,t:FLY.t1}:{th:ORB.th,ph:ORB.ph,r:ORB.r,t:ORB.tg};
 const L=['cortex','cbl','bs','deep','vent','art','vein','skull','men','dura','land'].map(k=>G[k]&&G[k].visible?1:0).join('');
 let hid=0;try{for(const o of PICK)if(!o.visible)hid++}catch(e){}
 return{th:f.th,ph:f.ph,r:f.r,t:f.t.clone?f.t.clone():V(f.t.x,f.t.y,f.t.z),k:L+'|'+Math.round(+$('#op').value/0.2)+'|'+CUT+'|'+SLICE+'|'+(ANG.on?1:0)+'|'+(typeof HIDDEN!=='undefined'?HIDDEN:'')+hid}}
function same(a,b){if(!a||!b||a.k!==b.k)return false;let d=Math.abs(a.th-b.th)%(2*Math.PI);if(d>Math.PI)d=2*Math.PI-d;
 return d<0.55&&Math.abs(a.ph-b.ph)<0.45&&Math.abs(a.r-b.r)/Math.max(a.r,b.r)<0.3&&a.t.distanceTo(b.t)<2.2}
const VASC=()=>SC&&/ischemic|watershed|sah|aneu|venous/.test(SC.kind);
function outward(f){const d=f.clone().sub(V(0,-1,0));const n=d.length();if(n<1.2)return[ORB.th,ORB.ph];return[Math.atan2(d.x,d.z),clamp(Math.acos(clamp(d.y/n,-1,1)),0.35,Math.PI-0.45)]}
function clutterOff(){for(const k of['labels','land','dev','skull','men','dura','hern'])if(G[k])setLayer(k,false);try{cortVessels(false)}catch(e){}
 const v=VASC();setLayer('art',v&&SC.kind!=='venous');setLayer('vein',!!(SC&&SC.kind==='venous'));setLayer('flow',v)}
function focus(){if(!SC)return'';let f=focusPt();const S=SC,k=S.kind;setSlice('off');setAngio(false);if(CUT!=='none')setCut('none');try{hideHemi(null)}catch(e){}
 clutterOff();
 if(window.CASES7){const r=window.CASES7.best(S);if(r)return r}
 const sideN=S.side==='R'?-1:S.side==='L'?1:0;
 /* extra-axial blood (subdural, epidural): step back and look at the convexity from the front corner so the crescent or lens and the shift both show */
 if(k==='hern'&&sideN){setLayer('deep',false);setOpacity(0.55);fly(sideN*0.75,1.25,31,V(sideN*2.2,-0.6,0.2));return'Best view: the hematoma over the hemisphere seen from the front corner, far enough back to see its whole shape and the brain it pushes on.'}
 if(k==='hern'){setLayer('deep',true);setOpacity(0.14);fly(0.6,1.3,27,V(0,-1.2,-0.3));return'Best view: the swollen brain see-through, with the squeezed ventricles and the brainstem it presses on.'}
 /* aneurysm and SAH: from below and in front, the way the circle of Willis is drawn */
 if((k==='sah'||k==='aneu')&&typeof aneuPos==='function'){try{f=aneuPos(S.site)}catch(e){}setLayer('deep',false);setLayer('vein',false);setOpacity(0.08);const post=/BA|PICA/.test(S.site||'');fly(post?0.25:0.5*(f.x<0?-1:1),post?1.9:2.15,post?13:12,f);return'Best view: the aneurysm on the circle of Willis from below and in front, veins and deep nuclei hidden.'}
 const d=f.distanceTo(V(0,-1,0)),stem=f.y<-2.6&&Math.abs(f.x)<1.6&&f.z>-3.4,deepI=/ischemic|watershed|degen/.test(k)&&d<2.4&&!stem;
 /* brainstem: from the front and a little below, cortex see-through, so the pons and medulla are not hidden behind the cerebellum */
 if(stem&&Math.abs(f.x)<0.6){setLayer('deep',false);try{cortVessels(false)}catch(e){}setOpacity(0.1);fly(0.55,1.72,21,f);return'Best view: the brainstem from the front corner, with the hemispheres see-through so nothing sits in front of it.'}
 /* deep strokes and plaques (capsule, thalamus, basal ganglia): the surface looks normal, so make the cortex see-through and keep the deep nuclei */
 if(deepI){setLayer('deep',true);setLayer('vein',false);setOpacity(0.12);const[th]=outward(f);fly(Math.abs(f.x)<0.4?0.7:th*0.8,1.25,16,f);return'Best view: the damage is deep, so the cortex is see-through and the deep nuclei stay, close up from its own side.'}
 setLayer('deep',false);const surf=/ischemic|watershed|venous|degen/.test(k);setOpacity(surf?1:0.14);const[th,ph]=outward(f);fly(th,ph,surf?22:17,f);
 return surf?'Best view: close up on the damaged area from its own side, with labels, nerves and the skull hidden.':'Best view: the lesion close up, with the skull, nerves, labels, deep nuclei'+(VASC()?' and veins':' and vessels')+' hidden and the cortex see-through.'}
BV.focus=focus;
function declut(){if(!SC||!TOUR.steps.length)return;const s=TOUR.steps[TOUR.i]||{};const tx=((s.t||'')+' '+(s.h||'')+' '+($('#tourT')?$('#tourT').textContent:'')+' '+($('#tourP')?$('#tourP').textContent:'')).toLowerCase();const k=SC.kind;
 if(k!=='venous'&&!/vein|venous|sinus|bridging/.test(tx))setLayer('vein',false);
 if(!/nerve|cn iii|pupil|palsy|chiasm|landmark/.test(tx)&&G.land)setLayer('land',false);
 if(!/ischemic|watershed|sah|aneu|venous/.test(k)&&!/vessel|angio|aneurysm|meningeal artery|spot sign|flow/.test(tx)){setLayer('art',false);setLayer('flow',false);try{cortVessels(false)}catch(e){}}}
const CUTS=[['cor','Coronal cut'],['ax','Axial cut'],['sag','Sagittal cut']];
function cutAt(k){if(!SC)return'';const f=focusPt();setSlice('off');setAngio(false);clutterOff();setOpacity(1);
 if(k==='cor'){setCut('cor',clamp(f.z/8.5,-1,1));fly(0,1.45,24,V(0,-1.2,f.z))}
 else if(k==='ax'){setCut('ax',clamp((f.y-1)/5,-1,1));fly(0,0.06,26,V(0,f.y,-0.4))}
 else{let x=f.x;if(Math.abs(x)<0.8)x=x<0?-0.8:0.8;setCut('sag',clamp(x/7,-1,1));fly(Math.PI/2*Math.sign(x||1),1.5,25,V(x,-1.2,-0.4))}
 return CUTS.find(c=>c[0]===k)[1]+' straight through the lesion.'}
function zoom(k){const t=FLY?FLY.t1:ORB.tg;fly(ORB.th,ORB.ph,clamp(ORB.r*k,7,48),t.clone?t.clone():t)}
function note(t){const r=$('#tourR');if(r)r.textContent=t||''}
/* tap to hide: the normal tap selects; when the mode is on, the selection is hidden at once */
{const _sel=selTarget;selTarget=function(T){_sel(T);if(BV.tap&&CUR){hideCur();note('Hidden: '+T.name+'. Tap more, or Show all to bring everything back.')}}}
function row(){const t=$('#tour');if(!t||$('#bvrow'))return;const d=document.createElement('div');d.id='bvrow';
 d.innerHTML='<button data-b="best">🎯 Best view</button><button data-b="in">🔍 Closer</button><button data-b="out">Wider</button><button data-b="cut">✂ Cut through it</button><button data-b="tap" aria-pressed="false">👆 Tap to hide</button><button data-b="all">↺ Show all</button>';
 const tb=t.querySelector('.tb');t.insertBefore(d,tb||null);
 d.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.b;
  if(k==='best'){if(!SC){note('Open a case first, then Best view shows its lesion.');return}
   const a=sig();const t=focus();
   // already there: a second press used to change nothing, so swing round to another side of the lesion
   if(same(a,sig())){BV.side=-(BV.side||1);const f=FLY||{th1:ORB.th,ph1:ORB.ph,r1:ORB.r,t1:ORB.tg};fly(f.th1+BV.side*1.15,clamp(f.ph1,0.5,Math.PI-0.6),f.r1,f.t1.clone?f.t1.clone():f.t1);note('Already at the best view, so it turned to show the lesion from another side. '+t)}
   else note(t)}else if(k==='in')zoom(0.72);else if(k==='out')zoom(1.38);
  else if(k==='cut'){const c=CUTS[BV.cut%3][0];BV.cut++;note(cutAt(c))}
  else if(k==='tap'){BV.tap=!BV.tap;b.setAttribute('aria-pressed',BV.tap);note(BV.tap?'Tap any structure on the model to hide it.':'')}
  else if(k==='all'){BV.tap=false;d.querySelector('[data-b=tap]').setAttribute('aria-pressed','false');showAll(false);const s=TOUR.steps[TOUR.i];try{s&&s.go&&s.go()}catch(er){}note('Everything is back.')}}}
const st=document.createElement('style');st.textContent='#bvrow{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 4px}#bvrow button{font:600 12px/1.2 "Source Sans 3",sans-serif;padding:5px 8px;min-height:28px;border-radius:8px;border:1px solid #2f4a57;background:#16212c;color:#e6ebf1;cursor:pointer}#bvrow button[data-b=best]{border-color:#e0a040;color:#ffd08a}#bvrow button[aria-pressed=true]{background:#1f8fa8;border-color:#1f8fa8;color:#fff}#tour.bvfold #bvrow{display:none}';document.head.appendChild(st);
/* automatic change when a step would look the same as the one before */
{const _og=tourOpen;tourOpen=function(i){BV.last=sig();BV.auto=0;return _og(i)}}
{const _tg=tourGo;tourGo=function(i){const before=BV.last==null?sig():BV.last;_tg(i);row();try{declut();if(SC&&SC.kind==='hern'&&TOUR.steps.length&&TOUR.i===(TOUR.steps[0].thick?1:0)/* step 0 of a bleed is the cut that shows its thickness (thickview.js) */&&!(TOUR.steps[0]||{}).menu)focus()}catch(e){}if(!SC||!TOUR.steps.length){BV.last=null;return}
 const s=TOUR.steps[TOUR.i];if(s&&s.menu){BV.last=sig();return}
 const empty=s&&(!s.go||/^\(\)\s*=>\s*\{\s*\}$/.test(String(s.go)));
 if(TOUR.i>0&&(empty||same(sig(),before))){const m=BV.auto++%2;const msg=m===0?focus():cutAt(CUTS[BV.auto%3][0]);const p=$('#tourP');if(p&&!p.querySelector('.bvauto'))p.insertAdjacentHTML('beforeend','<span class="bvauto" style="display:block;margin-top:4px;font-size:12px;color:#ffd08a">'+esc(msg)+'</span>')}
 BV.last=sig()}}
{const _tc=tourClose;tourClose=function(){BV.last=null;if(BV.tap){BV.tap=false}return _tc()}}
try{row()}catch(e){}
})();
