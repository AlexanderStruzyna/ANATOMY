/* ===== thickview.js: how thick a bleed is, seen from its edge (Alex, 2026-12-23: "still pretty hard to see thin ness").
   From outside, a layer of blood only shows its spread. So:
   1. every subdural and epidural case (and the two fluid cases) opens on a close cut through the thickest part of the clot;
   2. on any coronal or axial cut, also in Step by step, a ruler sits on the thickest part that the cut passes through: thickness in mm, with a 1 cm bar next to it;
   3. from outside, the name label carries the thickness.
   Size and shape come from bleedsize.js (BLEED.edge). ===== */
(()=>{
if(typeof SC==='undefined'||!window.BLEED||!BLEED.edge)return;
const stage=document.querySelector('.stage');if(!stage)return;
const mm=c=>Math.max(1,Math.round(c*10))+' mm';

/* ---------- 1. the opening view ---------- */
const WHY={edh:'An epidural this size is judged mainly by volume: over 30 mL is usually taken out, whatever the exam.',sdh:'For an acute subdural the usual lines for surgery are more than 10 mm thick or more than 5 mm of midline shift.',csdh:'Old subdural blood is drained when it causes symptoms or presses on the brain, not for its thickness alone.'};
function go(){const e=BLEED.edge(SC);if(!e)return;const p=e.top,ax=Math.abs(e.dir.z)>0.72&&Math.abs(e.dir.y)<0.6;
 tbase();setOpacity(1);cortVessels(false);for(const k of['vein','flow','hern','dev','men'])setLayer(k,false);
 if(ax)setCut('ax',clamp((p.y-1)/5,-1,1));else setCut('cor',clamp(p.z/8.5,-0.95,0.95));
 const t=p.clone().multiplyScalar(e.both?0.2:e.mid||ax?0.72:0.5),far=(e.both?24:19)*(stage.clientWidth<520?1.25:1);if(stage.clientWidth<520)t.x=p.x>0.5&&!e.mid||e.both?3.4:1;/* phone: the travel bar stands on the right */fly(0,ax?0.03:1.5,far,t)}
{const _ts=tourSteps;tourSteps=function(){const L=_ts.apply(this,arguments),e=SC&&BLEED.edge(SC);if(!e||!L.length)return L;const S=SC,why=e.fl?'':WHY[S.type==='edh'?'edh':S.type==='csdh'?'csdh':'sdh'];
 L.unshift({thick:1,t:'How thick it is',at:L[0].at,go,x:()=>{const q=BLEED.edge(S),n=q?mm(q.th):'';return(n?`Cut through the thickest part: about ${n}${q.both?' on each side':''}. The white bar is 1 cm. `:'')+'From outside you only see how far it spreads; the cut shows how deep it is. '+why}});return L}}

/* ---------- 2. the ruler ---------- */
const st=document.createElement('style');st.textContent=`#thk{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:3}#thk svg{position:absolute;left:0;top:0;overflow:visible}
#thkp{position:absolute;left:0;top:0;pointer-events:none;z-index:3;background:rgba(9,14,20,.9);border:1px solid #ffd34a;border-radius:8px;padding:3px 8px 4px;color:#ffe08a;font:700 15px/1.2 "Source Sans 3",sans-serif;white-space:nowrap;text-align:center}
#thkp span{display:flex;align-items:center;justify-content:center;gap:5px;color:#fff;font-weight:600;font-size:13px;margin-top:2px}#thkp i{display:block;height:6px;border:1.5px solid #fff;border-top:0;box-sizing:border-box}`;document.head.appendChild(st);
const W=document.createElement('div');W.id='thk';W.innerHTML='<svg width="1" height="1" aria-hidden="true"><path fill="none" stroke="#05080c" stroke-width="5" stroke-linecap="round"/><path fill="none" stroke="#ffd34a" stroke-width="2.2" stroke-linecap="round"/></svg>';
const P=document.createElement('div');P.id='thkp';P.innerHTML='<b></b><span><i></i>1 cm</span>';P.style.display='none';W.style.display='none';stage.append(W,P);
const TV=window.THICKVIEW={go,on:false,err:null},PT=W.querySelectorAll('path'),B=P.querySelector('b'),I=P.querySelector('i'),set=(e,k,v)=>{if(e.style[k]!==v)e.style[k]=v};
let LP=null,KEY='',R=null,SIG='';
function hide(){TV.on=false;set(P,'display','none');set(W,'display','none');SIG='';LP=null}
function draw(){const S=SC;if(!S||CUT!=='cor'&&CUT!=='ax'||typeof SLICE!=='undefined'&&SLICE!=='off'||typeof ANG!=='undefined'&&ANG.on)return hide();
 const n=clipPlane.normal,k=[S.pid||S.title,S.t,CUT,clipPlane.constant.toFixed(3),(ME.T||0).toFixed(2),(ME.edh||0).toFixed(2),S.events?S.events.length:0].join('|');
 if(k!==KEY){KEY=k;const e=BLEED.edge(S);R=e?BLEED.edgeOn(S,n,clipPlane.constant):null;if(R)R.max=e.th}
 if(!R||R.th<0.1)return hide();const w=stage.clientWidth,h=stage.clientHeight,v=camera.position.clone().sub(R.a);
 if(v.dot(n)>0)return hide();/* looking at the back of the cut: the clot face is not in sight */
 const scr=p=>{const q=p.clone().project(camera);return[(q.x+1)/2*w,(1-q.y)/2*h]},a=scr(R.a),b=scr(R.b),L=Math.hypot(b[0]-a[0],b[1]-a[1]);
 if(L<3||a[0]<0||a[0]>w||a[1]<0||a[1]>h)return hide();TV.on=true;set(P,'display','');set(W,'display','');
 const cm=L/R.len,sg=a[0].toFixed(1)+a[1].toFixed(1)+b[0].toFixed(1)+b[1].toFixed(1)+mm(R.th)+w+h+(document.body.classList.contains('s3on')?Math.floor(performance.now()/400)+[...document.querySelectorAll('#s3lay .s3l')].map(q=>q.style.transform+q.style.left+q.style.top).join(''):'')/* the labels of Step by step arrive one by one and move */;if(sg===SIG)return;SIG=sg;
 const ux=(a[0]-b[0])/L,uy=(a[1]-b[1])/L,t=13,f=x=>x.toFixed(1),tick=q=>`M${f(q[0]-uy*t)} ${f(q[1]+ux*t)}L${f(q[0]+uy*t)} ${f(q[1]-ux*t)}`,o=[a[0]+ux*16,a[1]+uy*16],d=tick(a)+tick(b)+`M${f(b[0])} ${f(b[1])}L${f(o[0])} ${f(o[1])}`;PT.forEach(x=>x.setAttribute('d',d));
 const tx=({edh:'Epidural',csdh:'Old subdural',sde:'Pus',sih:'Fluid',hyg:'Clear fluid'}[S.type]||'Subdural')+': '+(R.max-R.th>0.1?mm(R.th)+' here, '+mm(R.max)+' at most':mm(R.th)+' thick');if(B.textContent!==tx)B.textContent=tx;I.style.width=Math.max(4,cm).toFixed(1)+'px';
 /* the readout stands past the outer end of the ruler, or beside it where a tool box is in the way */
 const pw=P.offsetWidth,ph=P.offsetHeight,s0=stage.getBoundingClientRect(),BX=[...document.querySelectorAll('#bctrav,#cwpan,#tour,#legend,#views,.hud>div:first-child,#s3bar,#selbar,#s3lay .s3l')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>4&&r.height>4).map(r=>[r.left-s0.left,r.top-s0.top,r.right-s0.left,r.bottom-s0.top]);
 const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],C=[[o[0]+ux*pw/2,o[1]+uy*ph/2],[m[0]-uy*(pw/2+22),m[1]+ux*(ph/2+22)],[m[0]+uy*(pw/2+22),m[1]-ux*(ph/2+22)],[b[0]-ux*(pw/2+12),b[1]-uy*(ph/2+12)],[o[0]+ux*pw/2,o[1]-ph-14],[o[0]+ux*pw/2,o[1]+ph+14],[o[0]+ux*pw/2,o[1]-2*ph-20]];
 const G=6,hit=(X,Y)=>{let s=0;for(const r of BX)s+=Math.max(0,Math.min(X+pw+G,r[2])-Math.max(X-G,r[0]))*Math.max(0,Math.min(Y+ph+G,r[3])-Math.max(Y-G,r[1]));return s};
 let x=0,y=0,bs=1e9,bh=1;const put=(X,Y,s)=>{if(s>=bs)return;const q=hit(X,Y);s+=q&&500+q/10;if(LP&&Math.hypot(X-LP[0],Y-LP[1])<14)s-=40;/* stay put rather than hop */if(s<bs){bs=s;bh=q;x=X;y=Y}};
 C.forEach((c,i)=>{const X=clamp(c[0]-pw/2,4,w-pw-4),Y=clamp(c[1]-ph/2,4,h-ph-4);put(X,Y,i*30+Math.hypot(X+pw/2-c[0],Y+ph/2-c[1])*3)});
 /* every place next to the ruler is taken (Step by step labels in a narrow window): the nearest free spot, with a line back to the ruler */
 if(bh){bs=1e9;const rx=Math.abs(a[0]-b[0])/2+16,ry=Math.abs(a[1]-b[1])/2+16;
  for(let Y=4;Y<=h-ph-4;Y+=12)for(let X=4;X<=w-pw-4;X+=12){const over=Math.abs(X+pw/2-m[0])<pw/2+rx&&Math.abs(Y+ph/2-m[1])<ph/2+ry;put(X,Y,Math.hypot(clamp(m[0],X,X+pw)-m[0],clamp(m[1],Y,Y+ph)-m[1])+(over?300:0))}}
 const ex=clamp(o[0],x,x+pw),ey=clamp(o[1],y,y+ph);if(Math.hypot(ex-o[0],ey-o[1])>24)PT.forEach(q=>q.setAttribute('d',d+`M${f(o[0])} ${f(o[1])}L${f(ex)} ${f(ey)}`));
 LP=[x,y];P.style.transform=`translate(${f(x)}px,${f(y)}px)`}
{const _rs=renderSlice;renderSlice=function(){const r=_rs.apply(this,arguments);try{draw()}catch(e){if(!TV.err){TV.err=e;console.warn('thickview',e)}hide()}return r}}
})();
