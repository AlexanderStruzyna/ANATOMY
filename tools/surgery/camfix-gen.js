// Surgery simulator check: for every step, does the step camera really see the labeled structures and the working
// tool tips? Where it does not, it searches for a view that does and reports both scores in window.OUT
// (rows: op, step, title, score now, best score found, targets, suggested camera or 'kept'); window.FIX holds the suggestions.
// The suggestions are a starting point only: on the first runs the cause was mostly the scene (an organ lying over the
// target), which needs a retraction handle in the operation, not another camera. Run with the Playwright daemon page that
// loads surgery/stage.js with every ops file; set globalThis.__only = ['opid', ...] to limit it.
const F='ops1,ops2,ops3,ops4,ops5,ops6,ops7,ops8'; for(const c of b.contexts())await c.close();
const run=async k=>{const p=pages['v'+k]=await newPage({viewport:{width:640,height:460}});await p.goto('http://localhost:8765/surgery/_t.html?f='+F);await p.waitForFunction('window.ready',{timeout:60000});
await p.evaluate(([k,only])=>{window.OUT=[];window.LOG=[];window.FIX={};(async()=>{const V=S.root.position.constructor;S.noFix=1;const L=SURG_OPS.filter((o,i)=>only?only.includes(o.id)&&only.indexOf(o.id)%3===k:i%3===k);
const r1=x=>Math.round(x*10)/10;
for(const o of L){try{await S.load(o)}catch(e){OUT.push(o.id+' LOAD '+e.message);continue}
for(let i=0;i<o.steps.length;i++){const st=o.steps[i];try{const spec=S.camSpec(st.cam);if(spec.in||spec.up===1)continue;S.beat=o.beat;
const T=[];const tips=t=>{S.time=1.3+t;S.seek(i,t,true);S.root.updateMatrixWorld(true);for(const u of S.use||[]){if(!u.g.visible||u.o.port)continue;const f=(t-u.a)/(u.b-u.a);if(f<=.02||f>=.98)continue;T.push({p:u.g.getWorldPosition(new V()),w:1.5,tol:.9,n:u.k})}};
tips(.35);tips(.85);tips(.6);if((S.state.drape??1)<1)continue;
S.goCam({at:spec.at,d:160,el:89},true);S.cam.updateMatrixWorld(true);for(const l of S.labelPts())T.push({p:l.p.clone(),w:1,tol:2.2,n:l.name});
if(!T.length)continue;const c=new V();let W=0;for(const t of T){c.addScaledVector(t.p,t.w);W+=t.w}c.multiplyScalar(1/W);let r=0;for(const t of T)r=Math.max(r,t.p.distanceTo(c));
let best=null,base=null;
S.solid(first=>{const score=s=>{S.goCam(s,true);S.cam.updateMatrixWorld(true);const cp=S.cam.getWorldPosition(new V());let v=0;for(const t of T){const q=t.p.clone().project(S.cam);if(Math.abs(q.x)>.84||Math.abs(q.y)>.84||q.z>1)continue;const d=t.p.clone().sub(cp),dist=d.length();S.rays.set(cp,d.normalize());const h=first();if(!h||h.distance>dist-t.tol)v+=t.w}return{s:v/W,cp,dir:cp.clone().sub(S.ctl.target).normalize()}};
base=score(st.cam);if(base.s>.99)return;
const d0=Math.max(11,Math.min(r*3.2+9,(spec.d||30)*1.1)),at=[r1(c.x),r1(c.y),r1(c.z)];
for(const d of [d0,d0*1.4])for(const el of [38,52,66,80])for(let az=-180;az<180;az+=30){const s={at,d:r1(d),el,az};const e=score(s);if(e.cp.clone().sub(S.O).dot(S.F.N)<4)continue;const val=e.s-.03*e.dir.angleTo(base.dir)-(d>d0?.015:0);if(!best||val>best.val)best={val,s,sc:e.s}}});
if(best&&best.sc>=base.s+.2){(FIX[o.id]=FIX[o.id]||{})[st.t]=best.s;OUT.push([o.id,i,st.t,+base.s.toFixed(2),+best.sc.toFixed(2),T.length,JSON.stringify(best.s)])}
else if(base&&base.s<.6)OUT.push([o.id,i,st.t,+base.s.toFixed(2),best?+best.sc.toFixed(2):-1,T.length,'kept'])}catch(e){OUT.push(o.id+' '+i+' ERR '+e.message.slice(0,160))}
await new Promise(r=>setTimeout(r))}LOG.push(o.id)}window.DONE=1})()},[k,globalThis.__only||null])};
await Promise.all([0,1,2].map(run));return 1;
