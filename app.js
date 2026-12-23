const db=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r2=n=>Math.round(n*100)/100;
const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const ar2en=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
let cats=[],prods=[],S={},cat='all',q='',sortBy='new',page=1,cart=ld('cart',[]),wish=ld('wish',[]),sel={size:'',color:''},qty=1,curP=null,isAdmin=false,ovOpen=false,ht=null;
const PER=12;
const delTxt=()=>esc(S.delivery_text||'من أسبوع إلى 10 أيام');
const IC={
 back:'<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 close:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 trash:'<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
 heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.400-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.600-9 9-9 9z"/></svg>',
 share:'<svg viewBox="0 0 24 24"><path d="M4 12v7h16v-7M12 3v12M8 7l4-4 4 4"/></svg>'
};
const norm=s=>String(s||'').trim().replace(/[\u064B-\u0652]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
const CL={اسود:'#161616',ابيض:'#ffffff',احمر:'#c0392b',زيتي:'#6b705c',زيتوني:'#6b705c',بيج:'#d8c3a0',بني:'#6b4423',بورجندي:'#800020',بورجاندي:'#800020',وردي:'#f2a7bb',بينك:'#f2a7bb',ازرق:'#2f5fa7',كحلي:'#1c2b4a',رمادي:'#8c8c8c',اخضر:'#3f7d4e',بنفسجي:'#7d4fa0',موف:'#9b7fb8',اصفر:'#f2c94c',برتقالي:'#e67e22',ذهبي:'#c9a24b',فضي:'#c0c0c0',سماوي:'#7fc8e8',لبني:'#bfe3f0',كاكي:'#a89968',نبيتي:'#5b1a2a',عنابي:'#6d1f33',خمري:'#722f37',جملي:'#b5835a',فوشيا:'#d6247c',تركواز:'#2bb5a8',لافندر:'#b9a5d9',سكري:'#d9b99b',كريمي:'#f3e9d2',اوف:'#f1ece1'};
function swatch(c,cur){
 const h=CL[norm(c)],on=c===cur?' on':'';
 return h?`<button class="sw${on}" data-color="${esc(c)}" style="--c:${h}" title="${esc(c)}" aria-label="${esc(c)}"></button>`:`<button class="chip${on}" data-color="${esc(c)}">${esc(c)}</button>`;
}
const imgs=p=>(p.product_images||[]).slice().sort((a,b)=>a.sort_order-b.sort_order).map(i=>i.url);
const disc=p=>p.old_price&&p.old_price>p.price?Math.round((1-p.price/p.old_price)*100):0;
const priceHtml=p=>`${esc(p.price)} ج.م${disc(p)?` <s>${esc(p.old_price)}</s>`:''}`;

async function load(){
 const [c,p,s]=await Promise.all([
  db.from('categories').select('*').eq('is_active',true).order('sort_order'),
  db.from('products').select('*,product_images(url,sort_order)').eq('is_active',true).order('sort_order').order('created_at',{ascending:false}),
  db.from('site_settings').select('*')]);
 if(c.error||p.error)alert('خطأ تحميل: '+(c.error||p.error).message);
 cats=c.data||[];prods=p.data||[];
 (s.data||[]).forEach(r=>S[r.key]=r.value);
 cart=cart.filter(x=>prods.some(p=>p.id===x.id));wish=wish.filter(id=>prods.some(p=>p.id===id));
 applySettings();updCnt();render();
 const pid=new URLSearchParams(location.search).get('p');
 if(pid){history.replaceState(null,'',location.pathname);showProduct(pid)}
}
function applySettings(){
 const th=S.theme||{},hex=/^#[0-9a-f]{6}$/i,rs=document.documentElement.style;
 if(hex.test(th.primary||''))rs.setProperty('--p',th.primary);
 if(hex.test(th.accent||''))rs.setProperty('--a',th.accent);
 const name=S.store_name||'بعجر استور';
 document.title=name;$('fn').textContent=name;$('fc').textContent='© '+new Date().getFullYear()+' '+name+' — جميع الحقوق محفوظة';
 if(S.footer_text)$('fd').textContent=S.footer_text;
 if(S.banner_text)$('ann').textContent=S.banner_text;
 if(S.whatsapp){const u='https://wa.me/'+String(S.whatsapp).replace(/\D/g,'');$('wa').href=u;$('wa').hidden=false;$('fwa').href=u;$('fwa').hidden=false}
 buildHero(name);buildSocial();
}
function buildHero(name){
 const bs=(Array.isArray(S.banners)?S.banners:[]).filter(b=>/^https:\/\//.test(b.url||''));
 clearInterval(ht);
 if(!bs.length){$('hero').innerHTML=`<div class="hero0"><img class="hl" src="logo.svg" alt=""><h1>${esc(name)}</h1><small>BAGAR STORE</small><p>ستايلك يبدأ من هنا ✨</p><p style="font-size:14px;margin-top:-8px">ملابس · هوم وير · شوزات · شنط</p><button class="bt sm" data-go="allsec">تسوقي الآن</button></div>`;return}
 $('hero').innerHTML=`<div class="hs" id="hs">${bs.map(b=>`<div class="hsl"><img src="${esc(b.url)}" alt="">${b.title||b.sub?`<div><b>${esc(b.title)}</b>${esc(b.sub)}</div>`:''}</div>`).join('')}</div>${bs.length>1?`<div class="dots" id="hdt">${bs.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}`;
 if(bs.length>1)heroAuto(bs.length);
}
function heroAuto(n){
 const hs=$('hs'),rtl=getComputedStyle(hs).direction==='rtl',idx=()=>Math.round(Math.abs(hs.scrollLeft)/(hs.clientWidth||1));
 hs.addEventListener('scroll',()=>{const k=idx();document.querySelectorAll('#hdt i').forEach((d,i)=>d.classList.toggle('on',i===k))},{passive:true});
 ht=setInterval(()=>{if(document.hidden)return;hs.scrollTo({left:(rtl?-1:1)*((idx()+1)%n)*hs.clientWidth,behavior:'smooth'})},4500);
}
function card(p){
 const im=imgs(p),d=disc(p),w=wish.includes(p.id),nc=(p.colors||[]).length;
 return `<article class="pc rv" data-p="${esc(p.id)}"><div class="im">${d?`<span class="bdg">-${d}%</span>`:''}${p.is_new?'<span class="bdg">جديد</span>':''}${p.stock<=0?'<span class="bdg so">نفدت</span>':''}<button class="hb${w?' on':''}" data-w="${esc(p.id)}" aria-label="المفضلة">${IC.heart}</button>${im[0]?`<img src="${esc(im[0])}" loading="lazy" alt="${esc(p.name)}">`:'<div class="noimg">🛍️</div>'}${im[1]?`<img class="i2" src="${esc(im[1])}" loading="lazy" alt="">`:''}</div><h3>${esc(p.name)}</h3><div class="pp">${priceHtml(p)}</div><div class="pm">${nc>1?`🎨 ${nc} ألوان`:''}</div><button class="bt">اكتشف الآن</button></article>`;
}
const section=(t,list)=>`<section><h2 class="stt">${t}</h2><div class="grid">${list.map(card).join('')}</div></section>`;
function render(){
 $('cats').innerHTML=cats.length?[{id:'all',name:'الكل'},...cats].map(c=>`<div class="cc${c.id===cat?' on':''}" data-c="${esc(c.id)}"><div class="ci">${c.image_url?`<img src="${esc(c.image_url)}" loading="lazy" alt="">`:(c.id==='all'?'✨':'🛍️')}</div><small>${esc(c.name)}</small></div>`).join(''):'';
 let list=prods.filter(p=>(cat==='all'||p.category_id===cat)&&(!q||norm((p.name+' '+(p.description||'')).toLowerCase()).includes(norm(q))));
 if(sortBy==='low')list.sort((a,b)=>a.price-b.price);
 if(sortBy==='high')list.sort((a,b)=>b.price-a.price);
 const home=cat==='all'&&!q;
 let h='';
 if(home){
  const nw=prods.filter(p=>p.is_new);h+=section('أحدث الموديلات',(nw.length?nw:prods).slice(0,8));
  const ft=prods.filter(p=>p.is_featured);if(ft.length)h+=section('⭐ الأكثر طلباً',ft.slice(0,8));
  const sl=prods.filter(p=>p.is_sale||disc(p)>0);
  if(sl.length){const mx=Math.max(0,...sl.map(disc));h+=`<div class="sale"><div><small>عروض خاصة</small><b>${mx?`خصم يصل إلى ${mx}%`:'تخفيضات لفترة محدودة'}</b></div><button class="bt sm" data-go="allsec">تسوقي الآن</button></div>`+section('🏷️ عروض',sl.slice(0,8))}
 }
 const cn=cat==='all'?'':(cats.find(c=>c.id===cat)||{}).name;
 h+=`<section id="allsec"><h2 class="stt">${home?'كل المنتجات':(q?'نتائج البحث':esc(cn))}</h2><div class="tb"><span>${list.length} منتج</span><select data-sort><option value="new"${sortBy==='new'?' selected':''}>الأحدث</option><option value="low"${sortBy==='low'?' selected':''}>الأقل سعراً</option><option value="high"${sortBy==='high'?' selected':''}>الأعلى سعراً</option></select></div><div class="grid">${list.length?list.slice(0,page*PER).map(card).join(''):'<p class="empty">لا توجد منتجات</p>'}</div>${list.length>page*PER?'<button class="bt o more" data-more>عرض المزيد</button>':''}</section>`;
 $('main').innerHTML=h;reveal();
}
function reveal(){
 const els=document.querySelectorAll('.rv:not(.in)');
 if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return}
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
 els.forEach(e=>io.observe(e));
}
function lock(b){document.documentElement.style.overflow=b?'hidden':''}
function openOv(h){
 $('ovc').innerHTML=h;$('ov').hidden=false;$('ov').scrollTop=0;lock(true);
 if(!ovOpen){history.pushState({o:1},'');ovOpen=true}
}
function closeOv(){
 if(!ovOpen)return;
 $('ov').hidden=true;lock(false);ovOpen=false;
 if(history.state&&history.state.o)history.back();
}
function openDr(h){$('dp').innerHTML=h;$('dr').hidden=false;lock(true)}
function closeDr(){$('dr').hidden=true;if(!ovOpen)lock(false)}
function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,1900)}
function showProduct(id){
 const p=prods.find(x=>x.id===id);if(!p)return;
 curP=p;sel={size:'',color:''};qty=1;
 const im=imgs(p),sz=p.sizes||[],cl=p.colors||[],d=disc(p);
 if(sz.length===1)sel.size=sz[0];
 if(cl.length===1)sel.color=cl[0];
 const rel=prods.filter(x=>x.id!==p.id&&x.category_id===p.category_id).slice(0,8);
 openOv(`<div class="oh"><button class="ib" data-close aria-label="رجوع">${IC.back}</button><h2></h2><button class="ib hb2" data-w="${esc(p.id)}" aria-label="المفضلة">${IC.heart}</button><button class="ib" data-share="${esc(p.id)}" aria-label="مشاركة">${IC.share}</button></div>
 <div class="gal"><div class="gs" id="gs">${im.length?im.map(u=>`<img src="${esc(u)}" alt="${esc(p.name)}">`).join(''):'<div class="noimg">🛍️</div>'}</div>${im.length>1?'<button class="ga l" data-gal="1">‹</button><button class="ga r" data-gal="-1">›</button>':''}</div>
 ${im.length>1?`<div class="ths" id="ths">${im.map((u,i)=>`<img src="${esc(u)}" class="${i?'':'on'}" data-th="${i}" alt="">`).join('')}</div>`:''}
 <div class="pi"><h1>${esc(p.name)}</h1><div class="pp">${priceHtml(p)} ${d?`<span class="dsc">-${d}%</span>`:''}</div>
 ${p.stock>0&&p.stock<=5?`<small style="color:#c0392b;font-weight:700">متبقي ${esc(p.stock)} قطع فقط 🔥</small>`:''}
 ${cl.length?`<label>اللون: <span id="selC">${esc(sel.color||'اختاري اللون')}</span></label><div class="sws">${cl.map(c=>swatch(c,sel.color)).join('')}</div>`:''}
 ${sz.length?`<label>المقاس: <span id="selS">${esc(sel.size||'اختاري المقاس')}</span></label><div class="sws">${sz.map(s=>`<button class="chip${s===sel.size?' on':''}" data-size="${esc(s)}">${esc(s)}</button>`).join('')}</div>`:''}
 <label>الكمية</label><div class="st2"><button data-qty="-1">−</button><span id="qv">1</span><button data-qty="1">+</button></div>
 <div class="note" id="dn"></div><div class="note">🚚 مدة التوصيل: <b>${delTxt()}</b></div><p class="err" id="pe"></p>
 ${p.stock>0?`<div class="gap"><button class="bt o" data-add="${esc(p.id)}">أضف إلى السلة 🛒</button><button class="bt" data-buy="${esc(p.id)}">اضغط هنا للشراء</button></div>`:'<p class="err">نفدت الكمية حالياً</p>'}
 <p class="dtx">${esc(p.description)}</p></div>
 ${rel.length?`<h2 class="stt">منتجات مشابهة</h2><div class="hs2">${rel.map(card).join('')}</div>`:''}`);
 galInit();updNote();reveal();
 const hb=document.querySelector('#ovc .hb2');if(hb)hb.classList.toggle('on',wish.includes(p.id));
}
function galInit(){
 const gs=$('gs');if(!gs)return;
 gs.addEventListener('scroll',()=>{const k=Math.round(Math.abs(gs.scrollLeft)/(gs.clientWidth||1));document.querySelectorAll('#ths img').forEach((t,i)=>t.classList.toggle('on',i===k))},{passive:true});
}
function galGo(i){
 const gs=$('gs');if(!gs)return;
 const n=gs.children.length,rtl=getComputedStyle(gs).direction==='rtl',k=Math.max(0,Math.min(n-1,i));
 gs.scrollTo({left:(rtl?-1:1)*k*gs.clientWidth,behavior:'smooth'});
}
const galIdx=()=>{const gs=$('gs');return gs?Math.round(Math.abs(gs.scrollLeft)/(gs.clientWidth||1)):0};
function updNote(){
 const n=$('dn');if(!n||!curP)return;
 const t=r2(curP.price*qty),d=dep(t);
 n.innerHTML=d>0?`💳 عربون جدية الحجز: <b>${d} ج.م</b> والباقي <b>${r2(t-d)} ج.م</b> عند الاستلام`:'💵 الدفع عند الاستلام';
}
const SOC=[
 ['facebook','fb','فيسبوك','<svg viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>'],
 ['instagram','ig','انستجرام','<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/></svg>'],
 ['tiktok','tt','تيك توك','<svg viewBox="0 0 24 24"><path d="M19.6 6.7a4.8 4.8 0 0 1-3-1.600A4.800 4.800 0 0 1 15.400 2h-3.300v13.400a2.800 2.800 0 1 1-2-2.700V9.300a6.100 6.100 0 1 0 5.300 6.100V8.700a8 8 0 0 0 4.700 1.500V6.900z"/></svg>'],
 ['wa_group','wg','جروب واتساب','<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>']
];
function buildSocial(){
 const o=S.social||{},el=$('soc');
 if(!el)return;
 const L=SOC.filter(x=>/^https:\/\//.test(o[x[0]]||''));
 document.documentElement.style.setProperty('--n',L.length);
 el.innerHTML=L.map(x=>`<a class="${x[1]}" href="${esc(o[x[0]])}" target="_blank" rel="noopener noreferrer" aria-label="${x[2]}" title="${x[2]}">${x[3]}</a>`).join('');
}
