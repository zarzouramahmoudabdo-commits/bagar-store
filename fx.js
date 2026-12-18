/* fx.js - visual extras (safe: wrapped, no dependencies) */
(()=>{try{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id);
/* 1) ripple + haptic on buttons */
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest&&e.target.closest('.bt');
 if(!b||b.disabled)return;
 const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');
 s.className='rip';
 s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
 b.appendChild(s);setTimeout(()=>s.remove(),650);
},{passive:true});
document.addEventListener('click',e=>{
 if(e.target.closest&&e.target.closest('[data-add],[data-buy]')&&navigator.vibrate)navigator.vibrate(12);
});
/* 2) back-to-top button */
const up=document.createElement('button');
up.id='up';up.setAttribute('aria-label','للأعلى');
up.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>';
document.body.appendChild(up);
up.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
let tk=0;
addEventListener('scroll',()=>{if(tk)return;tk=requestAnimationFrame(()=>{tk=0;up.classList.toggle('show',scrollY>700)})},{passive:true});
/* 3) image lightbox with tap-to-zoom */
let lb;
function closeLb(){if(lb)lb.classList.remove('on','z')}
function openLb(src){
 if(!lb){
  lb=document.createElement('div');lb.id='lb';
  lb.innerHTML='<button class="lbx" aria-label="إغلاق">✕</button><img alt="">';
  document.body.appendChild(lb);
  lb.addEventListener('click',e=>{
   if(e.target.closest('.lbx')||e.target===lb)return closeLb();
   lb.classList.toggle('z');
  });
 }
 lb.querySelector('img').src=src;lb.classList.remove('z');
 requestAnimationFrame(()=>lb.classList.add('on'));
}
document.addEventListener('click',e=>{
 const im=e.target.closest&&e.target.closest('#gs img');
 if(im&&im.src)openLb(im.src);
});
addEventListener('keydown',e=>{if(e.key==='Escape')closeLb()});
/* 4) confetti when an order is placed */
function confetti(){
 if(reduce)return;
 const c=document.createElement('div');c.id='cf';
 const cols=['#b5476b','#c9a24b','#25d366','#f08a5d','#ffd6e0','#1f1a1b'];
 for(let i=0;i<44;i++){
  const p=document.createElement('i'),R=Math.random;
  p.style.cssText='--c:'+cols[i%cols.length]+';--x:'+((R()-.5)*340|0)+'px;--u:'+(-(120+R()*160)|0)+'px;--y:'+((260+R()*360)|0)+'px;--r:'+((R()-.5)*900|0)+'deg;--d:'+(R()*.15).toFixed(2)+'s';
  c.appendChild(p);
 }
 document.body.appendChild(c);setTimeout(()=>c.remove(),2400);
}
const ovc=$('ovc');
if(ovc)new MutationObserver(()=>{
 const ok=ovc.querySelector('.ok');
 if(ok&&!ok.dataset.fx){ok.dataset.fx='1';confetti();if(navigator.vibrate)navigator.vibrate([20,40,20])}
}).observe(ovc,{childList:true});
}catch(e){}})();
