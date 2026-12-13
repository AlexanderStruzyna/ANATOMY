/* layoutfix.js: keeps floating boxes from sitting on top of each other.
   - the guide card always has its fold button (it was missing on some screens)
   - when the guide card would cover the slice or angiogram inset, it folds to its title bar,
     and opens again once the inset closes (unless the person opened or folded it themselves) */
(()=>{
const q=s=>document.querySelector(s);
function foldBtn(){const th=q('#tour .th'),c=q('#tourC');if(!th||!c||q('#tourFold'))return;
 const b=document.createElement('button');b.className='vb sm';b.id='tourFold';b.setAttribute('aria-label','Fold guide');
 const set=()=>{const f=q('#tour').classList.contains('fold');b.textContent=f?'▸':'▾';b.title=f?'Show the guide text':'Fold the guide to its title'};set();
 new MutationObserver(set).observe(q('#tour'),{attributes:true,attributeFilter:['class']});
 b.onclick=e=>{e.stopPropagation();const t=q('#tour');t.classList.toggle('fold');t.dataset.auto='';t.dataset.user='1';};th.insertBefore(b,c)}
const vis=e=>e&&e.offsetParent!==null&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden';
const hit=(a,b)=>{const r=a.getBoundingClientRect(),s=b.getBoundingClientRect();return r.right>s.left+4&&r.left<s.right-4&&r.bottom>s.top-24&&r.top<s.bottom-4};
let was=false;
function tick(){foldBtn();const t=q('#tour');if(!vis(t))return;
 if(t.classList.contains('tm'))return; /* phone: the guide sits below the 3D view */
 const boxes=['#slbox','#angbox'].map(q).filter(vis);
 const over=boxes.some(b=>{if(t.classList.contains('fold')){t.classList.remove('fold');const h=hit(t,b);t.classList.add('fold');return h}return hit(t,b)});
 if(over&&!was){if(!t.dataset.user&&!t.classList.contains('fold')){t.classList.add('fold');t.dataset.auto='1'}}
 if(!over&&was){if(t.dataset.auto==='1')t.classList.remove('fold');t.dataset.auto='';t.dataset.user=''}
 was=over}
setInterval(tick,500);
})();
/* slice inset label: wrap onto two lines beside the Enlarge button instead of being cut to a few letters */
(()=>{const st=document.createElement('style');st.textContent='#sllab{white-space:normal!important;top:auto!important;bottom:calc(100% + 4px);line-height:1.15;max-width:calc(100% - 92px)!important;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:11.5px!important}';document.head.appendChild(st);
 const l=document.getElementById('sllab');if(l)new MutationObserver(()=>{l.title=l.textContent}).observe(l,{childList:true,characterData:true,subtree:true})})();
/* header text stays readable over the 3D model */
(()=>{const st=document.createElement('style');st.textContent='#sub,#ttl,.hud h1{text-shadow:0 1px 3px #000,0 0 8px #000c}';document.head.appendChild(st)})();
/* boxes that open over the 3D view sit above the travel bar and the Hide panel tab, not under them.
   The slice and angiogram insets are drawn on the 3D canvas, so a control can't go under them:
   while one of those insets reaches a control, that control steps aside (hidden) and comes back when the inset moves or closes. */
(()=>{const st=document.createElement('style');st.textContent='#tour,#evdbox,#selbar,#sugfloat,#tip{z-index:8!important}#menuUp,#quiz,#fxBan{z-index:9!important}.__lfaway{visibility:hidden!important;pointer-events:none!important}';document.head.appendChild(st);
 const q=s=>document.querySelector(s),vis=e=>e&&e.offsetParent!==null&&getComputedStyle(e).display!=='none';
 const hit=(a,b)=>{const r=a.getBoundingClientRect(),s=b.getBoundingClientRect();return r.width&&s.width&&r.right>s.left+2&&r.left<s.right-2&&r.bottom>s.top+2&&r.top<s.bottom-2};
 setInterval(()=>{const ins=['#slbox','#angbox'].map(q).filter(vis);for(const id of['#bctrav','#pnlTab']){const c=q(id);if(!c)continue;c.classList.remove('__lfaway');if(ins.some(b=>hit(b,c)))c.classList.add('__lfaway')}},400)})();
