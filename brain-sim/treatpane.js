/* treatpane.js: treating in the brain simulator happens in the side menu, like in every other simulator (Alex, 2026-12-30).
   The case tab reads: who the patient is, the story, 🎯 Treatments (result of the last one, the list, what was given), then
   everything else. The result card no longer covers the 3D brain. A treatment that was refused, made things worse or had
   nothing to treat turns red with ✕, the ones that help are green with ✓. */
(function(){
const q=s=>document.querySelector(s),pc=q('#p-clin'),ivs=q('#ivs'),ban=q('#fxBan');if(!pc||!ivs||!ban)return;
const css=document.createElement('style');css.textContent=`
#p-clin.on>#txst{order:-1;margin:-4px 0 12px!important}#p-clin.on>#txp{order:1;margin:2px 0 14px}
#txst:empty,#txp[hidden]{display:none}#txp h2{margin:0 0 8px}
#txp #fxBan{position:static!important;transform:none!important;width:auto!important;max-width:none!important;margin:0 0 10px!important;box-shadow:none!important;visibility:visible!important}
#txp #fxBan>.dgrip,#txp #fxBan>.rsz,#txp #fxBan>.rwh{display:none!important}
#txp #fxBan.txc{border:1px solid #2c7d55!important;border-left:5px solid #4fcf86!important;background:#10261c!important;border-radius:10px}
#txp #fxBan.txc.flat{border-color:#3a5063!important;border-left-color:#7b93a3!important;background:#121f28!important}
#txp #fxBan.txc.undo{border-color:#4a5490!important;border-left-color:#9aa8ff!important;background:#12142a!important}
#txp #fxBan.txc.bad{border-color:#8f3a35!important;border-left-color:#ef5a46!important;background:#2b1413!important}#txp #fxBan.txc.bad .txh{color:#fff}#txp #fxBan.txc.bad small{color:#ff8d84}
#txp .ivs{display:flex;flex-wrap:wrap;gap:6px}#txp .iv{text-align:left}
#txp .iv.done:not(.tkbad)::before{content:'✓ ';color:#6fe3a0;font-weight:800}
#txUndoBar .gv.no{border-color:#8f3a35;background:#2b1413}#txUndoBar .gv.no .gn{color:#ffc4be}
aside.panel>.tkbar{order:-1}
#tour #tourTx{display:none!important}`;document.head.appendChild(css);
const st=document.createElement('p');st.id='txst';st.className='tkstory';
const box=document.createElement('div');box.id='txp';box.hidden=true;box.innerHTML='<h2>🎯 Treatments</h2>';
ban.dataset.moved='1';for(const k of['left','top','bottom','right','transform','width'])ban.style.removeProperty(k);
box.append(ban,ivs);const ub=q('#txUndoBar');if(ub)box.append(ub);pc.append(st,box);

const M=new Map();   /* treatment -> 'bad' | 'ok' for this patient */
const paintBtns=()=>{ivs.querySelectorAll('.iv').forEach(b=>b.classList.toggle('tkbad',M.get(b.dataset.i)==='bad'))};
new MutationObserver(paintBtns).observe(ivs,{childList:true});
window.TXP={mark(k,v){v?M.set(k,v):M.delete(k);paintBtns()},get:k=>M.get(k),clear(){M.clear();paintBtns()}};
function sync(){const S=SC,on=!!S&&ivs.querySelector('.iv')!==null;if(box.hidden===on)box.hidden=!on;const t=on&&S._sum||'';if(st.textContent!==t)st.textContent=t;const u=q('#txUndoBar');if(u&&u.previousElementSibling!==ivs)ivs.after(u)}
{const f=start;start=function(){M.clear();const r=f.apply(this,arguments);setTimeout(sync,80);return r}}
{const f=reset;reset=function(){M.clear();const r=f.apply(this,arguments);sync();return r}}
setInterval(sync,500);sync();

/* 🎯 Jump to treat: the case tab, story first, treatments right under it */
function go(){if(!SC)return;if(TOUR.on)tourClose();const t=q('.tabs button[data-t=clin]');if(t&&!t.classList.contains('on'))t.click();if(typeof pnlSet==='function'&&document.body.classList.contains('pcol'))pnlSet(false);sync();if(window.TK)TK.top(pc)}
window.brainTreat=go;
const j=q('#jumpTx');if(j)j.onclick=go;const h=q('#tourTx');if(h)h.onclick=go;
/* the guide's last page used to repeat the whole list over the brain: it opens the menu instead */
{const f=tourGo;tourGo=function(i){const s=TOUR.steps[i];if(s&&s.menu&&TOUR.on){go();return}return f.apply(this,arguments)}}
})();
