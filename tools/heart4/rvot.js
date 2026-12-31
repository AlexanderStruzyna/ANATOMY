// Makes heart/img/h4/rvot.webp: the 3D heart opened from the front (right ventricle, outflow tract, pulmonary valve), 8 moments of the beat, 3 x 3 cells.
// node rvatlas.js out.webp [cell size] ; needs the repo served at 127.0.0.1:8123
const {chromium}=require('playwright'),fs=require('fs');let FR=[[0,0],[.5,0],[1,0],[0,.2],[0,.4],[0,.6],[0,.8],[0,1]];if(process.env.ONE)FR=FR.slice(0,1);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:600,height:600}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8123/heart/?case=normal&still=1',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__sim&&window.__X3D,null,{timeout:60000,polling:500});await p.waitForTimeout(3000);
const r=await p.evaluate(async([FR,C])=>{const sim=__sim,X=__X3D,T=X.THREE,U=sim.U,S=sim.S,R=X.renderer;sim.goView('open');await new Promise(r=>setTimeout(r,2500));sim.toggleSee(false);window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,300));
 const core=await import(performance.getEntriesByType('resource').map(e=>e.name).find(n=>/\/heart\/core\.js/.test(n)));
 S.meshes.forEach(m=>{if(['peri','lung','air','thymus','eso','bone','diaph','pvtree','avx','node'].includes(m.userData.cat)||m.name==='FMA7260')m.visible=false});
 X.scene.children.forEach(o=>{if(o.isPoints||o.isSprite||o.name==='anat3d')o.visible=false;});
 const thin=[];X.scene.traverse(o=>{if(o.isMesh&&o.visible&&/Tube|Cylinder|Capsule/.test(o.geometry?.type||'')&&!S.meshes.includes(o)){thin.push(o.geometry.type+' '+(o.name||o.parent?.name||''));o.visible=false}});
 window.__E=[];{const o=console.error;console.error=(...a)=>{__E.push(String(a[0]).slice(0,300));}};const n=new T.Vector3(-.15,-.3,-1).normalize(),q=new T.Vector3(.4,1.4,2.7),q0=q;core.setCut(true,n,-n.dot(q),'x');
 const cam=new T.PerspectiveCamera(24,1,.1,200);const mid=new T.Vector3(.85,-.5,1);cam.position.copy(mid).addScaledVector(n,-34);cam.up.set(0,1,0);cam.lookAt(mid);cam.updateMatrixWorld();
 R.setPixelRatio(1);R.setSize(C,C,false);R.setSize(Math.round(C*C/R.domElement.width),Math.round(C*C/R.domElement.width),false);const w0=R.domElement.width;
 const W=R.domElement.width,g=R.getContext();
 const grab=async bg=>{X.scene.background=new T.Color(bg);const u=new Uint8Array(W*W*4),mid=(W*(W>>1)+(W>>1))*4;let k=0;for(;k<30;k++){R.setRenderTarget(null);R.render(X.scene,cam);g.readPixels(0,0,W,W,g.RGBA,g.UNSIGNED_BYTE,u);if(u[mid]>8&&(bg?u[0]>200:u[0]<4)&&u[mid]<250)break;await new Promise(r=>setTimeout(r,25))}__E.push(k);const o=new ImageData(W,W);for(let y=0;y<W;y++)o.data.set(u.subarray((W-1-y)*W*4,(W-y)*W*4),y*W*4);return o};
const cv=document.createElement('canvas');cv.width=cv.height=W*3;const cx=cv.getContext('2d');
 for(let i=0;i<FR.length;i++){const [a,s]=FR[i];U.uA.value=a;U.uV.value=s;U.uVt.value.set(s,s,s,s);U.uVr.value=s;U.uAVo.value=Math.max(0,1-s*3.2);if(U.uSLo)U.uSLo.value=s>.3?Math.min(1,(s-.3)*2):0;
  const B=await grab(0x000000),Wh=await grab(0xffffff);for(let j=0;j<B.data.length;j+=4){const al=255-Math.max(0,Math.min(255,((Wh.data[j]-B.data[j])+(Wh.data[j+1]-B.data[j+1])+(Wh.data[j+2]-B.data[j+2]))/3));B.data[j+3]=al;if(al>4&&al<250)for(let k=0;k<3;k++)B.data[j+k]=Math.min(255,B.data[j+k]*255/al)}
  const t=document.createElement('canvas');t.width=t.height=W;t.getContext('2d').putImageData(B,0,0);cx.drawImage(t,(i%3)*W,Math.floor(i/3)*W)}
 const pr=k=>{const v=(Array.isArray(k)?new T.Vector3(...k):U[k].value.clone()).project(cam);return[+((v.x+1)/2).toFixed(3),+((1-v.y)/2).toFixed(3)]};
 const L=S.lmk||{};return {u:cv.toDataURL('image/webp',.8),w0,tries:window.__E,ex:R.toneMappingExposure,pts:Object.fromEntries(['pvC','cRV','cRA','cLV','apex','avc','aR','aL','uRtC'].map(k=>[k,pr(k)])),lmk:Object.fromEntries(Object.entries(L).filter(([k,v])=>Array.isArray(v)&&v.length===3).map(([k,v])=>[k,pr(v)]))}},[FR,+(process.argv[3]||720)]);
fs.writeFileSync(process.argv[2],Buffer.from(r.u.split(',')[1],'base64'));delete r.u;console.log(JSON.stringify(r));await b.close()})();
