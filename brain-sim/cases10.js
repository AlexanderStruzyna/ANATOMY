/* ===== cases10.js: dark (hypodense) subdural fluid over the right convexity (Alex, 2026-12-27: "add to brain hypodense right cerebral
   convexity subdural fluid"). A subdural hygroma 12 days after a fall, with the two look-alikes of the same CT line next to it: a wide space
   over a shrunken brain and an old subdural hematoma. In the Trauma group. Same engine and layout as cases9.js (it adds to window.CASES8);
   the size in 3D is the row "hyg" of FLUID in bleedsize.js and comes from fluid() below.
   Sources: natural course: Lee 2000 (J Korean Med Sci 15:560, 58 patients: found on day 12 on average, 47% smaller or gone, 33% turned into a
   chronic subdural, both after about 100 days) and Ahn 2016 (PMC5106363: 4 to 58% across studies). CT numbers: hygroma about -2 to 13 HU,
   old blood about 20 HU or more. Cortical vein sign: McCluney 1992 (AJNR 13:1335). Dexamethasone: Dex-CSDH, NEJM 2020.
   How fast this patient's fluid grows and shrinks, its volume and the shift are typical values, not taken from one source. ===== */
(()=>{
const C6=window.CASES6,W=window.CASES8;if(!C6||!W||typeof PRE!=='object'||!PRE.tra||typeof EMIV!=='object'||typeof EMSG!=='object')return;
const X=C6.X,eT=k=>{const e=SC&&SC.events.find(x=>x.type===k);return e?e.t:Infinity},on=(k,t)=>eT(k)<=t,same=x=>[x,x];
const D={unitMin:1440,tmax:84,speeds:[[0.5,'12 h / s'],[2,'2 days / s'],[7,'1 week / s']],sp:1,iv:EMIV};
const see=(op,a,b,d,v)=>()=>{setOpacity(op);fly(a,b,d,v)},scan=k=>()=>{angView&&angView(k||'ax')};
const T=(k,n,msg,w)=>{if(!EMIV.some(e=>e[0]===k))EMIV.push([k,n]);EMSG[k]=msg;if(w)W.wtx[k]=w};
const drained=t=>Math.min(eT('burrY'),eT('cranY'))<=t,mmOf=(s,t)=>Math.round(X.hyg.fluid(s,t).th*10);

/* ---------- the type ---------- */
X.hyg={name:'Subdural hygroma (dark fluid over the right convexity)',clock:D,
 raw:t=>(0.9+0.1*sm(0,10,t))*(1-0.88*sm(14,80,t)),fx:{burrY:[0.75,1],cranY:[0.75,2]},harm:{dexY:0.05},v:{hr:same(74),sbp:same(136),temp:same(36.7),rr:same(15),gcs:15},
 rows:(s,t)=>[['Days since the fall',Math.round(12+t)],['CT report',mmOf(s,t)<2?'almost no fluid left':'hypodense fluid over the right cerebral convexity, '+mmOf(s,t)+' mm'],['Density of the fluid','8 HU: like CSF (old blood: about 20 or more)'],['Midline shift',Math.round(X.hyg.fluid(s,t).shift*10)+' mm to the left'],['Headache',Math.round(5*s.sev)+' out of 10'],['Left arm',s.sev>0.5?'drifts slightly with the eyes closed':'normal'],['MRI',on('mriY',t)?'same signal as CSF, no old blood, no diffusion change':'not done']],
 tx:['No emergency at this size in an awake patient: watch the exam and repeat the CT in 1 to 2 weeks, sooner with any change.','MRI when the CT cannot tell clear fluid from old blood, or when infection is possible.','Go over every blood thinner with the person who prescribed it: is it needed now?','Drain through a burr hole only if it causes symptoms that get worse or presses clearly on the brain. It can fill again.','If it keeps filling: look for hydrocephalus or a CSF leak. Some need a shunt from the subdural space to the belly.'],
 notes:(s,t)=>['The words "hypodense subdural fluid" describe a color, not a cause. The four to separate: hygroma (CSF), chronic subdural hematoma (old blood), empyema (pus: fever, bright on diffusion MRI) and a wide normal space over a shrunken brain.','Other causes of clear fluid under the dura: a CSF leak in the spine (both sides, headache on standing), a shunt that drains too much, and the weeks after a craniectomy.',t>35&&!drained(t)?'In one series of 58 people nearly half of these collections were smaller or gone by 3 months, and about 1 in 3 turned into a chronic subdural hematoma. That is why the CT is repeated even when the patient feels well.':'',on('cranY',t)?'A large opening was not needed for thin, clear fluid: one burr hole does the same with less risk.':'',on('dexY',t)?'Steroids do not clear CSF. In chronic subdural hematoma, dexamethasone led to fewer good outcomes at 6 months (Dex-CSDH trial).':''],
 tour:[['Fluid where there should be none','A thin, clear layer lies between the dura and the right half of the brain. CSF got there through a small tear in the arachnoid.',see(1,-0.8,1.2,26,V(0,-1,0)),0],['It spreads because nothing stops it','The layer runs over the frontal, parietal and temporal lobes. It crosses the skull sutures and stops at the falx in the middle.',see(1,-1.5,1.35,25,V(0,-1,0)),6],['Watched, not drained','Week by week the fluid is taken up again and the brain moves back to the skull. The repeat CT makes sure it did not turn into old blood.',scan('cor'),75]],
 /* cm of fluid and of shift: read by the 3D model (bleedsize.js), the table above and the treatment card */fluid:s=>({th:s.sev<0.06?0:s.sev,shift:0.33*s.sev}),
 extra:s=>{s.icp=11+3*s.sev}};

/* ---------- treatments ---------- */
const TAU=Math.PI*2,L=(...a)=>W.lbl&&W.lbl(...a);
const chk=(icon,title,items,d,w)=>['b_check',{icon,title,items},d,w];
T('obsY','Watch: neurologic checks and a repeat CT',()=>SC.t<30?'Sent home with a family member, written warning signs and a CT in 1 to 2 weeks. The fluid is still there at the next scan and shrinks over the following weeks.':'The fluid keeps shrinking. One more CT at about 3 months makes sure that no old blood took its place.',['h_leak',{tx:'watch',title:'Left alone, most of the fluid is taken up again'},'<b>Watching is the treatment</b> for thin fluid in an awake patient. Repeat the CT in 1 to 2 weeks and again at about 3 months. In one series nearly half were smaller or gone by then.','Back at once for: a worse headache, vomiting, sleepiness, a weak arm or leg, trouble speaking, a seizure.']);
T('mriY','MRI: is it CSF, old blood or pus?','Fluid has the same signal as CSF on T1 and T2, no old blood on the iron-sensitive images, nothing bright on diffusion: a hygroma.',['h_three',{mri:1},'MRI answers what the CT cannot. <b>CSF</b> looks like the fluid in the ventricles, sometimes a little brighter on FLAIR. <b>Old blood</b> is clearly brighter on T1 and FLAIR and leaves iron. <b>Pus</b> lights up on diffusion.','Fever, a recent operation or sinusitis: think of pus and do the MRI the same day.']);
T('holdY','Review aspirin and other blood thinners','He takes aspirin only "to be safe", with no stent and no stroke. It is stopped, together with the prescriber.',chk('💊','Is the blood thinner needed now?',['Aspirin with no stent or stroke: stop','Stent, artificial valve, recent clot: decide together','Write down who restarts it and when','Repeat the CT before restarting'],'Fluid under the dura stretches the bridging veins. A small bleed from one of them, or from the new membrane, is how a hygroma turns into a chronic subdural hematoma.'));
T('burrY','Burr hole and drain','Clear, straw-colored fluid under little pressure. The brain comes back to the skull. CT in 24 hours: it can fill again.',['b_slice',{les:'sdh',side:'R',hyg:1,th:.62,shift:.3,tx:'burr',title:'One small hole lets the clear fluid out'},'Only for fluid that <b>presses or causes symptoms that get worse</b>. Clear fluid flows out through one small hole, and a soft drain may stay for a day or two.','It often fills again, because the tear in the arachnoid is still there. Risks: bleeding, infection, seizure.']);
T('cranY','Open craniotomy','The fluid is out, but a large opening was not needed for thin, clear fluid.');
T('dexY','Dexamethasone','No effect on clear fluid. Glucose rises and he sleeps badly.');

/* ---------- drawn scenes ---------- */
const wav=(x,a=1)=>a*(9*Math.sin(x*.021+1)+6*Math.sin(x*.047)),cort=(c,x0,x1,y,h)=>{ /* the surface of the brain with its folds */
  c.beginPath();c.moveTo(x0,y+h);for(let x=x0;x<=x1;x+=6){const u=((x-60)%170+170)%170-85,f=Math.exp(-(u*u)/150)*Math.min(h*.62,120);c.lineTo(x,y+wav(x)+f)}c.lineTo(x1,y+h);c.closePath()};
Object.assign(W.anims,{
 /* cross section under the skull: a flap in the arachnoid lets CSF into the subdural space. p.tx 'watch' */
 h_leak:(G,p)=>{const c=G.ctx,g=G.k(.6,4.2),f=p.tx?G.k(1.6,5):0,o=(p.tx?1:g)*(1-.86*f),gap=6+118*o,yD=150,yA=yD+gap,yB=yA+44;G.bg('#1a1216','#0a0709');
  let q=c.createLinearGradient(0,40,0,128);q.addColorStop(0,'#d9cdb2');q.addColorStop(.5,'#c2b08e');q.addColorStop(1,'#e2d8c0');c.fillStyle=q;c.fillRect(0,40,1000,88);
  c.fillStyle='rgba(120,92,60,.35)';for(let i=0;i<46;i++){const x=(i*131)%1000,y=66+(i*37)%38;c.beginPath();c.ellipse(x,y,9+(i%4)*3,4+(i%3)*2,i,0,TAU);c.fill()}
  c.fillStyle='#b9a7b4';c.fillRect(0,128,1000,22);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(0,130,1000,4);
  /* clear fluid in the subdural space */q=c.createLinearGradient(0,yD,0,yA+10);q.addColorStop(0,'#4d8fb4');q.addColorStop(1,'#3a7396');c.fillStyle=q;c.beginPath();c.moveTo(0,yD);c.lineTo(1000,yD);for(let x=1000;x>=0;x-=8)c.lineTo(x,yA+wav(x,.5));c.fill();
  /* subarachnoid space and brain */c.fillStyle='#2f6ea0';c.beginPath();for(let x=0;x<=1000;x+=8)c.lineTo(x,yA+wav(x,.5));c.lineTo(1000,600);c.lineTo(0,600);c.fill();
  q=c.createLinearGradient(0,yB,0,600);q.addColorStop(0,'#e3a0a8');q.addColorStop(.35,'#c98791');q.addColorStop(1,'#e8cfc4');c.fillStyle=q;cort(c,0,1000,yB,600);c.fill();c.strokeStyle='rgba(120,50,66,.55)';c.lineWidth=3;c.stroke();
  /* bridging veins, stretched by the gap */for(const x of[150,810]){c.strokeStyle='#3d56a8';c.lineWidth=12-4*o;c.lineCap='round';c.beginPath();c.moveTo(x,142);c.bezierCurveTo(x+16*(1-o),yD+gap*.4,x-16*(1-o),yA,x+12,yB+wav(x)+22);c.stroke();c.strokeStyle='rgba(170,190,255,.5)';c.lineWidth=2.5;c.stroke()}
  /* arachnoid with its flap */const tx=520,open=(p.tx?1-f:G.k(.2,1.2))*(.6+.4*Math.sin(G.t*2.4));c.strokeStyle='#f3e3d2';c.lineWidth=5;c.beginPath();for(let x=0;x<=tx-24;x+=8)c.lineTo(x,yA+wav(x,.5));c.stroke();c.beginPath();for(let x=tx+24;x<=1000;x+=8)c.lineTo(x,yA+wav(x,.5));c.stroke();
  const fy=yA+wav(tx,.5);c.strokeStyle='#ffd9a0';c.lineWidth=6;c.beginPath();c.moveTo(tx-24,fy);c.quadraticCurveTo(tx,fy-22*open,tx+24*(1-.35*open),fy-34*open*Math.min(1,gap/40));c.stroke();
  if(!p.tx||f<.6)G.flow(p.tx?6:14,5,u=>[tx-150*(1-u)*(1-u)+(u>.5?(u-.5)*260:0),u<.5?fy+26-26*u*2:fy-(u-.5)*2*Math.max(8,gap*.62)],.32,(x,y)=>G.dot(x,y,5.5,'#c5ecff',11));
  if(p.tx&&f>.05)G.flow(12,8,u=>[tx+240*Math.sin(u*9),yA-8-u*(gap+4)],.22,(x,y)=>G.dot(x,y,4.5,'#9af0c0',9));
  L(G,300,84,'Skull',110,40,G.k(.3,1));L(G,690,140,'Dura',900,40,G.k(.5,1.3));
  L(G,360,yD+gap*.45,p.tx?(f>.5?'The space closes again':'Clear fluid under the dura'):'Clear fluid collects in the subdural space',250,470,G.k(1.6,2.6),'main');
  L(G,tx,fy,p.tx?'The tear heals':'Small tear in the arachnoid: fluid gets in, not back out',620,540,G.k(.8,1.8),'risk');
  L(G,814,yD+gap*.5,p.tx?'Veins no longer stretched':'Bridging vein stretched: it can bleed',860,440,G.k(2.6,3.6),'risk');
  G.title(p.title||'How clear fluid gets under the dura')},
 /* three heads with the same dark crescent. p.mri: FLAIR instead of CT */
 h_three:(G,p)=>{const c=G.ctx,m=!!p.mri,big=(G.fk||1)>1.3;G.bg('#05080b','#020304');
  const P=[{n:'Shrunken brain',f:m?6:20,s:m?['Black like CSF']:['0 to 15 HU'],a:'Veins cross',b:'the space',col:'#8fd0ff'},{n:'Hygroma',f:m?46:26,s:m?['Like CSF or','a little brighter']:['0 to 15 HU'],a:'Veins pushed in',b:'with the brain',col:'#ffe066',me:1},{n:'Old blood',f:m?205:74,s:m?['Clearly brighter']:['20 to 40 HU'],a:'Membranes, veins',b:'pushed in',col:'#ff9d8e'}];
  P.forEach((o,i)=>{const k=G.k(.3+i*.7,1.3+i*.7),x0=20+i*326,w=308,cx=x0+w/2;c.save();c.globalAlpha=k;c.beginPath();c.roundRect?c.roundRect(x0,62,w,330,12):c.rect(x0,62,w,330);c.clip();c.fillStyle='#000';c.fillRect(x0,62,w,330);
   const R=560,cy=100+R,ring=(r,col)=>{c.fillStyle=col;c.beginPath();c.arc(cx,cy,r,0,TAU);c.fill()},gr=v=>`rgb(${v},${v},${v})`;
   ring(R,m?'#6a6a6a':'#5a5a5a');ring(R-14,m?'#101010':'#f4f4f0');ring(R-48,gr(o.f));
   const d=i===0?66:78,rB=R-48-d*(i===0?1:k);/* the brain with grooves: open in 1, pressed shut in 2 and 3 */
   c.fillStyle=gr(m?120:118);c.beginPath();for(let a=-.4;a<=.4;a+=.004){const u=Math.abs(((a*9.5+50.5)%1)-.5),gv=i===0?Math.max(0,1-u/.13)*62:Math.max(0,1-u/.035)*34;const r=rB-gv+3*Math.sin(a*60);c.lineTo(cx+Math.sin(a)*r,cy-Math.cos(a)*r)}c.lineTo(cx,cy);c.fill();
   c.save();c.clip();c.fillStyle=gr(m?98:104);c.beginPath();c.arc(cx,cy,rB-74,0,TAU);c.fill();c.restore();
   if(m&&i===1||i===2){c.strokeStyle=i===2?gr(m?245:128):'rgba(120,120,120,.4)';c.lineWidth=i===2?4:1.5;c.beginPath();c.arc(cx,cy,rB+7,-Math.PI/2-.4,-Math.PI/2+.4);c.stroke();if(i===2){c.lineWidth=2.5;for(const a of[-.13,.1]){c.beginPath();c.moveTo(cx+Math.sin(a)*(rB+7),cy-Math.cos(a)*(rB+7));c.quadraticCurveTo(cx+Math.sin(a+.03)*(rB+40),cy-Math.cos(a)*(rB+40),cx+Math.sin(a-.02)*(R-49),cy-Math.cos(a-.02)*(R-49));c.stroke()}}}
   /* surface veins */c.fillStyle=c.strokeStyle='#7aa2ff';for(const a of[-.17,-.03,.12]){const r=i===0?R-48-26:rB+3;c.beginPath();c.arc(cx+Math.sin(a)*r,cy-Math.cos(a)*r,5.5,0,TAU);c.fill();if(i===0){c.lineWidth=3;c.beginPath();c.moveTo(cx+Math.sin(a)*(R-50),cy-Math.cos(a)*(R-50));c.lineTo(cx+Math.sin(a+.012)*rB,cy-Math.cos(a)*rB);c.stroke()}}
   c.restore();c.save();c.globalAlpha=k;if(o.me){c.strokeStyle='#ffe066';c.lineWidth=3;c.beginPath();c.roundRect?c.roundRect(x0,62,w,330,12):c.rect(x0,62,w,330);c.stroke()}
   const fs=big?27:21,T=o.s.concat(o.a,o.b);c.textAlign='center';c.textBaseline='middle';c.font=`700 ${fs+4}px "Source Sans 3",system-ui,sans-serif`;c.fillStyle=o.col;c.fillText(o.n,cx,424);T.forEach((s,j)=>{const hu=j<o.s.length;c.font=`${hu?700:500} ${fs}px "Source Sans 3",system-ui,sans-serif`;c.fillStyle=hu?'#ffffff':'#c9d6e0';c.fillText(s,cx,462+j*(big?34:29))});c.restore()});
  G.title(p.title||(m?'The same three on MRI (FLAIR)':'Three causes of the same dark crescent on CT'))}});

/* ---------- Step by step, 3D labels, labs, outlook ---------- */
W.plan.hyg=[{anim:'h_leak',lv:'Tissue',t:'How the fluid got there',p:{},d:'The fall tore the arachnoid, the thin skin that holds the CSF. Fluid slips through the tear into the space under the dura and cannot easily get back. It takes days: the CT on the day of the fall was <b>normal</b>, and most of these are found in the second week.'},
 {anim:'h_three',lv:'Scan',t:'Dark fluid on CT: which of the three?',p:{},d:'"Hypodense" only means darker than brain. Measure it: <b>near 0 to 15 HU is CSF, about 20 or more is old blood</b>. Then look at the surface veins: if they cross the dark space, it is just a wide space over a shrunken brain. Thin layers next to bone cannot be measured well: MRI decides.'},
 {les:'sdh',side:'R',hyg:1,th:.62,shift:.3,cap:'Dark (hypodense) fluid over the right convexity: 9 mm',cap2:'Ventricle pressed a little'},{weak:'L',signs:['Dull headache, worse since a week','Left arm drifts slightly, eyes closed','Awake and fully oriented','No fever, neck soft']},'Name the fluid, measure the shift, then decide by the patient and not by the picture. Most need a repeat CT, not an operation.',
 {series:[{n:'Thickness when watched',a:9,b:1,lo:0,hi:12,unit:' mm',col:'#5fe08a'}],xlab:'Weeks 0 to 12 (typical course)'},null,'A crescent as dark as the fluid in the ventricles, from the frontal to the parietal lobe on the right, with 3 mm of shift.'];
W.where.hyg=[['Subdural space','Clear fluid lies here'],['Right frontal lobe','Pressed in from outside'],['Right parietal lobe','Left arm drifts'],['Superior sagittal sinus','Bridging veins run here, stretched']];
W.labs.hyg=()=>[['INR and platelets','normal','','Checked before any drainage and to judge the risk of bleeding.'],['C-reactive protein','under 5 mg/L','','Speaks against pus.']];
W.out.hyg=['Subdural hygroma: most people do well without an operation.',['In one series of 58 people nearly half were smaller or gone within 3 months.','About 1 in 3 turned into a chronic subdural hematoma in that series; other studies range from 4 to 58%.','How well a person recovers depends mostly on the head injury itself.']];

/* ---------- the case ---------- */
W.ids.push('xhyg');
const row=['xhyg','Hypodense right convexity subdural fluid (hygroma): dark on CT, 12 days after a fall',Object.assign({kind:'emerg',type:'hyg',side:'R',ivk:['obsY','mriY','holdY','burrY','cranY','dexY'],im:{ty:'sdh',side:'R',lvl:'g',th:0.09,mm:3,chronic:true,hyg:1},
 ai:{summary:'A 66-year-old man, a retired high school coach, fell from a step ladder 12 days ago. The CT that day was normal. For a week he has had a dull headache, and today he dropped his coffee cup from the left hand. The new CT report reads: "Hypodense subdural fluid along the right cerebral convexity, 9 mm, with 3 mm of right to left midline shift."',
  findings:['Awake, GCS 15, knows the date','Left arm drifts slightly with the eyes closed; the legs are strong','Pupils equal and quick','No fever; neck soft; bruise on the forehead turning yellow'],
  teaching:['Hypodense is a color, not a diagnosis: CSF, old blood, pus or just a wide space.','Measure the density and look for veins that cross the space. MRI when in doubt.','Clear fluid, awake, small shift: watch and repeat the CT.','Drain it when it presses or the patient gets worse.','It can turn into a chronic subdural hematoma: do not skip the later CT.']},
 cq:[['Subdural','CT 12 days after a fall shows a 9 mm crescent of 8 HU over the right convexity. The surface veins are pushed in together with the brain. What is it most likely?','A subdural hygroma: CSF under the dura',['An acute subdural hematoma','Normal widening from a shrunken brain','A chronic subdural hematoma'],'8 HU is CSF. Fresh blood is bright (50 to 70 HU) and old blood is usually 20 HU or more. Over a shrunken brain the veins cross the space instead of being pushed in.',['Fresh blood would be bright, about 50 to 70 HU.','A shrunken brain does not push the veins inward. They cross the space freely.','Old blood is denser than this and usually needs about three weeks to form.']]]},D)];
{const i=PRE.tra.findIndex(p=>p[0]==='tcsdh');PRE.tra.splice(i+1,0,row);const el=document.querySelector('#pre-tra');if(el){preChips('tra',el);const d=el.closest('details.grp'),n=d&&d.querySelector('summary .n');if(n)n.textContent=el.children.length}}
})();
