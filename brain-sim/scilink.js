/* ===== scilink.js: the "Spinal cord injury" group in the Cases list.
   The brain model ends at the brainstem, so cord injuries are taught in the Nervous system simulator (3D cord, roots,
   dermatomes, cord cross-sections, ASIA exam). This group gives the ICU essentials here and a link per case that opens
   it there. (It was first added on 2026-12-02 and lost in a later edit of index.html; restored 2026-12-21.) ===== */
(()=>{const host=document.getElementById('grps')||document.querySelector('#p-scen');if(!host||document.querySelector('details.grp[data-g="sci"]'))return;
 const CASES=[['sci_c3','C3 complete: no diaphragm, ventilator now'],['sci_c4','C4 complete: diaphragm only partly working'],['sci_c5','C5 complete: neurogenic shock, failing breathing'],['sci_c6','C6 complete: what is still working'],
  ['asia_c','C6 incomplete (ASIA C)'],['central','Central cord syndrome (older adult, fall)'],['anterior','Anterior cord syndrome (after aortic surgery)'],['brown','Brown-Séquard (stab wound)'],
  ['sci_t6','T6 complete: neurogenic shock'],['sci_t4','T4 complete with autonomic dysreflexia'],['sci_t10','T10 complete: sensory level at the umbilicus'],['hematoma','Spinal epidural hematoma (anticoagulated)'],
  ['abscess','Spinal epidural abscess'],['mscc','Metastatic cord compression'],['conus','Conus medullaris (L1 burst fracture)'],['ces','Cauda equina syndrome']];
 const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
 const st=document.createElement('style');st.textContent=`#p-scen .scibox{font-size:13.5px;line-height:1.45;background:#101a23;border:1px solid #263340;color:#dbe6ee;border-radius:8px;padding:8px 10px;margin:0 0 8px}#p-scen .scibox ul{margin:4px 0 0 18px;padding:0}#p-scen .scibox li{margin:3px 0}
#p-scen a.chip.sci{text-decoration:none;display:inline-block;white-space:normal}#p-scen a.chip.sci::after{content:" ↗";color:#5fd0e8}`;document.head.appendChild(st);
 const d=document.createElement('details');d.className='grp';d.dataset.g='sci';
 d.innerHTML=`<summary>Spinal cord injury<span class="cur"></span><span class="n">${CASES.length}</span></summary><div class="chips">
 <div class="scibox"><b>These open in the Nervous system simulator</b>, which has the 3D spinal cord, roots, dermatomes, cord cross-sections and the ASIA exam. The brain model here stops at the brainstem.
 <ul><li><b>Neurogenic shock</b> (injury at T6 or above): low BP <i>with a slow pulse</i> and warm dry skin. Fluids, then norepinephrine; atropine or pacing for symptomatic bradycardia (suctioning can trigger it). Avoid low pressure: keep the MAP at least 75 to 80 and no higher than 90 to 95 mmHg for 3 to 7 days (2024 AO Spine guidance; many centers still aim for 85 to 90).</li>
 <li><b>Spinal shock</b> is different: a temporary loss of all reflexes and tone below the level (flaccid, no reflexes) for days to weeks. It is not a blood pressure problem.</li>
 <li><b>Breathing:</b> C3, C4 and C5 keep the diaphragm alive. C3 and above needs a ventilator at once; C4 to C6 often tires over 24 to 72 hours, so follow the vital capacity and inspiratory force and intubate early.</li>
 <li><b>Autonomic dysreflexia</b> (T6 and above, weeks later): sudden high BP, pounding headache, flushing above the level, slow pulse. Sit the patient up, loosen clothing, find the trigger (blocked catheter, bowel, skin), then a fast-acting nitrate or nifedipine if the systolic stays over 150.</li>
 <li>Spinal motion restriction, urgent MRI and early decompression (within 24 hours). High-dose methylprednisolone is not recommended routinely. Clot prevention within 72 hours.</li></ul></div>
 ${CASES.map(([id,l])=>`<a class="chip sci" href="../nervous-system/index.html?case=${id}" title="Opens this case in the Nervous system simulator">${e(l)}</a>`).join('')}</div>`;
 const after=host.querySelector('details.grp[data-g="tra"]')||host.querySelector('details.grp[data-g="emg"]');if(after)after.after(d);else host.appendChild(d);
 let open;try{open=new Set(JSON.parse(localStorage.getItem('grpOpen')||'[]'))}catch(x){open=new Set()}if(open.has('sci'))d.open=true;
 d.addEventListener('toggle',()=>{let o;try{o=new Set(JSON.parse(localStorage.getItem('grpOpen')||'[]'))}catch(x){o=new Set()}if(d.open)o.add('sci');else o.delete('sci');try{localStorage.setItem('grpOpen',JSON.stringify([...o]))}catch(x){}})})();
