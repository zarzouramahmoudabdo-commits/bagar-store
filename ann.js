/* ann.js - turns the top announcement bar into a smooth ticker (works with any text from admin) */
(()=>{try{
const ann=document.getElementById('ann');
if(!ann||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fit(){
 const t=ann.querySelector('.tkt');if(!t)return;
 const w=t.scrollWidth/2;
 ann.style.setProperty('--dur',Math.max(14,w/45).toFixed(1)+'s');
}
function build(){
 if(ann.querySelector('.tk'))return;
 const txt=ann.textContent.trim();if(!txt)return;
 const items=txt.split(/\s*[·•|]\s*/).filter(Boolean);
 const half=items.map(t=>'<span class="ti">'+esc(t)+'</span><i class="sep">✦</i>').join('').repeat(3);
 ann.setAttribute('role','note');ann.setAttribute('aria-label',txt);
 ann.innerHTML='<div class="tk" aria-hidden="true"><div class="tkt">'+half+half+'</div></div>';
 requestAnimationFrame(fit);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
}
build();
new MutationObserver(build).observe(ann,{childList:true});
}catch(e){}})();
