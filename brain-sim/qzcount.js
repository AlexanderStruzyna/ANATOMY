/* ===== qzcount.js: "Quiz me on this case" asks how many questions (10, 20, 30 or 50), then brings the quiz into view
   (2026-12-08). Questions come first from this case, then live questions from the case numbers, then the same kind of
   case (other cases' own questions, the kind bank, the exam bank topics that fit), then the general banks. ===== */
(()=>{
if(typeof qzStart!=='function'||typeof QZ==='undefined')return;
const _start=qzStart;
const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const TOP={ischemic:['Stroke syndromes','Acute stroke care','Neuroanatomy'],watershed:['Acute stroke care','Stroke syndromes','Neuroanatomy'],
 ich:['Hemorrhage','ICP and herniation'],sah:['Hemorrhage','ICP and herniation'],aneu:['Hemorrhage','Neuroanatomy'],hern:['ICP and herniation','Head trauma'],
 tbi:['Head trauma','ICP and herniation'],venous:['Acute stroke care','ICP and herniation','Stroke syndromes'],emerg:['Seizures and neuro emergencies','ICP and herniation'],
 tumor:['Neuroanatomy','ICP and herniation'],degen:['Neuroanatomy']};
/* every question as [topic, question, right, [wrong...], why] */
const fromX=q=>[q[0],q[1],q[2][0],q[2].slice(1),q[3]];
function tiers(){const S=SC;const k=S.kind==='hern'&&S.type&&QBT[S.type]?'hern':S.kind;const id=(document.querySelector('.chip[data-p].on')||{}).dataset;const pid=id?id.p:'';
 const X=(window.EXAMX_Q||[]).filter(q=>!q[5]&&q[0]!=='Image questions'&&Array.isArray(q[2]));
 const cases=[];for(const g in PRE)for(const p of PRE[g]){const o=p[2]||{};if(p[0]!==pid&&o.cq&&o.cq.length)cases.push({g,kind:o.kind,cq:o.cq})}
 const myG=(()=>{for(const g in PRE)if(PRE[g].some(p=>p[0]===pid))return g;return''})();
 const T=[];
 T.push(S.cq||[]);
 try{T.push(qzLive())}catch(e){T.push([])}
 T.push(sh([...(QBT[S.type]||[]),...(QB[k]||[])]));
 T.push(sh(cases.filter(c=>c.g===myG&&c.kind===S.kind).flatMap(c=>c.cq)));
 T.push(sh([...cases.filter(c=>c.g!==myG&&c.kind===S.kind).flatMap(c=>c.cq),...X.filter(q=>(TOP[S.kind]||[]).includes(q[0])).map(fromX)]));
 T.push(sh([...(QB.all||[])]));
 const rest=[];for(const kk in QB)if(kk!=='all'&&kk!==k)rest.push(...QB[kk]);for(const t in QBT)if(t!==S.type)rest.push(...QBT[t]);
 rest.push(...X.filter(q=>!(TOP[S.kind]||[]).includes(q[0])).map(fromX),...cases.filter(c=>c.kind!==S.kind).flatMap(c=>c.cq));
 T.push(sh(rest));return T}
function pool(){const seen=new Set(),out=[];for(const t of tiers())for(const q of t){if(!q||!q[1]||seen.has(q[1]))continue;seen.add(q[1]);out.push(q)}return out}
function make(n){const P=pool().slice(0,n);const own=(SC.cq||[]).length;const head=P.slice(0,Math.min(own,3)),tail=sh(P.slice(head.length));
 return[...head,...tail].map(q=>{const opts=sh([...q[3]]).slice(0,3);const p=qzNext(opts.length+1);opts.splice(p,0,q[2]);return{topic:q[0],q:q[1],opts,a:p,why:q[4]}})}
function show(){const S=SC;if(!S)return;const box=qzEl();box.style.display='block';QZ.on=true;const el=box.querySelector('.qzc');const max=pool().length;
 const last=+localStorage.getItem('qzN')||10;
 el.innerHTML=`<div class="qzh"><b>Quiz me on this case</b><button data-q="x" class="qzx" title="Close">✕</button></div>
 <div class="qzq" style="font-weight:600">How many questions?</div><div class="qzcnt">${[10,20,30,50].map(n=>`<button type="button" data-qn="${n}" class="${n===last?'on':''}" ${n>max?'disabled':''}>${n}</button>`).join('')}</div>
 <div class="qzcn">Questions about this case come first, then the same kind of case, then general neuro review. ${max} available for this case.</div>`;
 bring(box)}
function bring(box){const stage=document.querySelector('.stage');const t=stage||box;
 requestAnimationFrame(()=>{try{t.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){t.scrollIntoView()}box.scrollTop=0})}
qzStart=function(list){if(list&&list.length){_start(list);bring(qzEl());return}show()};
/* handle the count buttons (the quiz box already handles data-q buttons) */
document.addEventListener('click',e=>{const b=e.target.closest('#quiz [data-qn]');if(!b||b.disabled)return;e.stopPropagation();const n=+b.dataset.qn;localStorage.setItem('qzN',String(n));
 const qs=make(n);if(!qs.length)return;_start(qs);bring(qzEl())},true);
const st=document.createElement('style');st.textContent=`#quiz .qzcnt{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 8px}
#quiz .qzcnt button{font:700 17px/1 "Source Sans 3",sans-serif;padding:12px 0;border-radius:10px;border:1px solid #1f8fa8;background:#fff;color:#16708a;cursor:pointer}
#quiz .qzcnt button.on{background:#1f8fa8;color:#fff}#quiz .qzcnt button[disabled]{opacity:.4;cursor:default}
#quiz .qzcn{font-size:12.5px;color:#5b6b76;line-height:1.35}`;document.head.appendChild(st);
window.QZCOUNT={pool,make};
})();
