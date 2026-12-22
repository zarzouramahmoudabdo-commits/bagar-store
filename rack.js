// الاستاند: عدّلي الأسماء، وحطي في id رقم المنتج عشان الزرار يفتحه
(()=>{
const items=[
  {img:'rack1.webp',name:'عباية نبيتي مطرزة',id:''},
  {img:'rack2.webp',name:'عباية سودا بتطريز ورد',id:''},
  {img:'rack3.webp',name:'طقم قطيفة أخضر',id:''},
  {img:'rack4.webp',name:'جاكيت جينز أوفر',id:''},
  {img:'rack5.webp',name:'ترانش قصير بيج',id:''},
  {img:'rack6.webp',name:'كارديجان بني بكرانيش',id:''},
  {img:'rack7.webp',name:'بلوفر بينك مقلم',id:''},
  {img:'rack8.webp',name:'ترانش جلد بني',id:''},
  {img:'rack9.webp',name:'جاكيت منقوش بكابيشون',id:''}
];
const rail=document.getElementById('rail'),btn=document.getElementById('rackBtn'),N=items.length;
let cur=0,x0=null,moved=false;
const els=items.map((it,i)=>{const e=document.createElement('div');e.className='g';
e.innerHTML='<svg class="hg" viewBox="0 0 160 62"><path d="M80 36V28C80 22 90 21 90 12A9 9 0 0 0 72 12" fill="none" stroke="#9a9da3" stroke-width="3" stroke-linecap="round"/><path d="M72 36Q80 31 88 36C108 46 137 49 153 57Q154 62 147 61C123 56 100 52 80 46C60 52 37 56 13 61Q6 62 7 57C23 49 52 46 72 36Z" fill="#b88a5e" stroke="#8f643f"/></svg><img src="'+it.img+'" alt="'+it.name+'">';
e.onclick=()=>{if(!moved)go(i)};rail.append(e);return e});
function go(i){cur=(i%N+N)%N;els.forEach((e,j)=>{let o=(j-cur+N)%N;if(o>N/2)o-=N;const a=Math.abs(o),s=Math.sign(o);
e.style.transform=o?`translateX(${o*70+s*60}px) rotateY(${-s*68}deg) scale(.85)`:'translateZ(60px)';
e.style.zIndex=10-a;e.style.filter=o?'brightness(.85)':'none';e.style.visibility=a>3?'hidden':'visible'});
const it=items[cur];delete btn.dataset.p;delete btn.dataset.go;if(it.id)btn.dataset.p=it.id;else btn.dataset.go='allsec'}
rail.onpointerdown=e=>{x0=e.clientX;moved=false};
rail.onpointermove=e=>{if(x0===null)return;const dx=e.clientX-x0;if(Math.abs(dx)>45){moved=true;go(cur+(dx<0?1:-1));x0=e.clientX}};
addEventListener('pointerup',()=>x0=null);addEventListener('pointercancel',()=>x0=null);
rail.onkeydown=e=>{if(e.key==='ArrowLeft')go(cur+1);if(e.key==='ArrowRight')go(cur-1)};
go(0);
})();
