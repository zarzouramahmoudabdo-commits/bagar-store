const db=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let cats=[],prods=[],S={},cat='all',q='',sortBy='new',cart=[],sel={size:'',color:''};
try{cart=JSON.parse(localStorage.getItem('cart')||'[]')}catch(e){cart=[]}
const save=()=>{try{localStorage.setItem('cart',JSON.stringify(cart))}catch(e){}$('cnt').textContent=cart.reduce((s,c)=>s+c.qty,0)};
const imgs=p=>(p.product_images||[]).slice().sort((a,b)=>a.sort_order-b.sort_order).map(i=>i.url);
const disc=p=>p.old_price&&p.old_price>p.price?Math.round((1-p.price/p.old_price)*100):0;
const price=p=>`${p.old_price?`<s>${esc(p.old_price)}</s> `:''}<span class="pr">${esc(p.price)} ج.م</span>`;
const r2=n=>Math.round(n*100)/100;
function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,1800)}

async function load(){
 const [c,p,s]=await Promise.all([
  db.from('categories').select('*').eq('is_active',true).order('sort_order'),
  db.from('products').select('*,product_images(url,sort_order)').eq('is_active',true).order('sort_order').order('created_at',{ascending:false}),
  db.from('site_settings').select('*')]);
 if(c.error||p.error)alert('خطأ تحميل: '+(c.error||p.error).message);cats=c.data||[];prods=p.data||[];
 (s.data||[]).forEach(r=>S[r.key]=r.value);
 cart=cart.filter(x=>prods.some(p=>p.id===x.id));
 applySettings();save();render();
}
function applySettings(){
 const th=S.theme||{},hex=/^#[0-9a-f]{6}$/i;
 if(hex.test(th.primary||''))document.documentElement.style.setProperty('--p',th.primary);
 if(hex.test(th.accent||''))document.documentElement.style.setProperty('--a',th.accent);
 const name=S.store_name||'بعجر استور';
 $('sn').textContent=name;document.title=name;$('ft').textContent='© '+name;
 if(S.banner_text){$('ann').textContent=S.banner_text;$('ann').hidden=false}
 if(S.whatsapp){$('wa').href='https://wa.me/'+String(S.whatsapp).replace(/\D/g,'');$('wa').hidden=false}
 const bs=(Array.isArray(S.banners)?S.banners:[]).filter(b=>/^https:\/\//.test(b.url||''));
 $('hero').innerHTML='<div class="slides">'+(bs.length?bs.map(b=>`<div class="slide"><img src="${esc(b.url)}" loading="lazy" alt=""><div><b>${esc(b.title)}</b>${esc(b.sub)}</div></div>`).join(''):`<div class="slide dflt"><div><b>${esc(name)}</b>أحدث صيحات الموضة للمرأة العصرية</div></div>`)+'</div>';
}
function card(p){
 const im=imgs(p)[0],d=disc(p);
 return `<div class="card" data-p="${esc(p.id)}">${d?`<span class="bdg">-${d}%</span>`:''}${p.is_new?'<span class="bdg n">جديد</span>':''}${p.stock<=0?'<span class="bdg so">نفدت</span>':''}${im?`<img src="${esc(im)}" loading="lazy" alt="">`:'<div class="noimg">🛍️</div>'}<div class="inf"><b>${esc(p.name)}</b><div>${price(p)}</div></div></div>`;
}
function sec(t,list){return list.length?`<h2 class="st">${t}</h2><div class="row">${list.slice(0,12).map(card).join('')}</div>`:''}
function render(){
 $('cats').innerHTML=cats.length?[{id:'all',name:'الكل'},...cats].map(c=>`<div class="cc ${c.id===cat?'on':''}" data-c="${esc(c.id)}">${c.image_url?`<img src="${esc(c.image_url)}" loading="lazy" alt="">`:`<div class="ci">${c.id==='all'?'✨':'🛍️'}</div>`}<small>${esc(c.name)}</small></div>`).join(''):'';
 let list=prods.filter(p=>(cat==='all'||p.category_id===cat)&&(!q||(p.name+' '+(p.description||'')).toLowerCase().includes(q)));
 const home=cat==='all'&&!q;
 let h='';
 if(home){h+=sec('⭐ مميز',prods.filter(p=>p.is_featured));h+=sec('🆕 وصل حديثاً',prods.filter(p=>p.is_new));h+=sec('🏷️ عروض',prods.filter(p=>p.is_sale))}
 if(sortBy==='low')list=list.slice().sort((a,b)=>a.price-b.price);
 if(sortBy==='high')list=list.slice().sort((a,b)=>b.price-a.price);
 h+=`<h2 class="st">${home?'كل المنتجات':'النتائج'}</h2><div class="grid">${list.length?list.map(card).join(''):'<p class="empty">لا توجد منتجات</p>'}</div>`;
 $('main').innerHTML=h;
}
function openSheet(h){$('sb').innerHTML=h;$('sheet').hidden=false}
function closeSheet(){$('sheet').hidden=true}

function showProduct(id){
 const p=prods.find(x=>x.id===id);if(!p)return;
 sel={size:'',color:''};
 const sz=p.sizes||[],cl=p.colors||[];
 openSheet(`<div class="imgs">${imgs(p).map(u=>`<img src="${esc(u)}" alt="">`).join('')}</div><h3>${esc(p.name)}</h3><p style="margin:4px 0">${price(p)} ${disc(p)?`<b style="color:var(--p)">-${disc(p)}%</b>`:''}</p>
 ${sz.length?`<b>المقاس</b><div class="chips">${sz.map(s=>`<button class="chip" data-size="${esc(s)}">${esc(s)}</button>`).join('')}</div>`:''}
 ${cl.length?`<b>اللون</b><div class="chips">${cl.map(s=>`<button class="chip" data-color="${esc(s)}">${esc(s)}</button>`).join('')}</div>`:''}
 <p style="margin:8px 0;white-space:pre-line">${esc(p.description)}</p><p id="pm" class="err"></p>
 ${p.stock>0?`<button data-add="${esc(p.id)}" style="width:100%">أضف للسلة 🛒</button>`:'<p class="err">نفدت الكمية</p>'}`);
 if(sz.length===1){sel.size=sz[0];document.querySelector('#sb [data-size]').classList.add('on')}
 if(cl.length===1){sel.color=cl[0];document.querySelector('#sb [data-color]').classList.add('on')}
}
function addCart(id){
 const p=prods.find(x=>x.id===id);if(!p)return;
 const so=document.querySelector('#sb [data-size].on'),co=document.querySelector('#sb [data-color].on');
 sel.size=so?so.dataset.size:'';sel.color=co?co.dataset.color:'';
 if((p.sizes||[]).length&&!sel.size)return $('pm').textContent='اختاري المقاس (اضغطي على الخيار)';
 if((p.colors||[]).length&&!sel.color)return $('pm').textContent='اختاري اللون (اضغطي على الخيار)';
 const c=cart.find(x=>x.id===id&&x.size===sel.size&&x.color===sel.color);
 if(c){if(c.qty<p.stock)c.qty++}else cart.push({id,size:sel.size,color:sel.color,qty:1});
 save();closeSheet();toast('اتضاف للسلة ✅');
}
const cartRows=()=>cart.map((c,i)=>({c,i,p:prods.find(x=>x.id===c.id)})).filter(r=>r.p);
const total=()=>r2(cartRows().reduce((s,r)=>s+r.p.price*r.c.qty,0));
function dep(t){const ty=S.deposit_type||'percent',v=+S.deposit_value||0;return ty==='percent'?r2(t*v/100):Math.min(v,t)}
function chg(i,d){
 const c=cart[i],p=c&&prods.find(x=>x.id===c.id);if(!c||!p)return;
 c.qty=Math.min(c.qty+d,p.stock);
 if(c.qty<=0)cart.splice(i,1);
 save();showCart();
}
function showCart(){
 const rows=cartRows();
 if(!rows.length)return openSheet('<h3>السلة فاضية 🛒</h3><p class="empty">ضيفي منتجات وارجعي</p>');
 openSheet(`<h3>سلة المشتريات</h3>${rows.map(r=>`<div class="row2"><span>${esc(r.p.name)}${r.c.size?' · '+esc(r.c.size):''}${r.c.color?' · '+esc(r.c.color):''}<br><small>${esc(r.p.price)} ج.م</small></span><span class="qty"><button class="ghost" data-q="${r.i}|-1">-</button> ${r.c.qty} <button class="ghost" data-q="${r.i}|1">+</button></span></div>`).join('')}<h3 class="tot">الإجمالي: ${total()} ج.م</h3><button data-next style="width:100%">متابعة الطلب</button>`);
}
function showCheckout(){
 const t=total(),d=dep(t),pm=(Array.isArray(S.payment_methods)?S.payment_methods:[]).filter(m=>m.enabled&&m.number);
 openSheet(`<h3>إتمام الطلب</h3>
 <p><label><input type="radio" name="dl" value="delivery" checked>توصيل</label> <label><input type="radio" name="dl" value="pickup">استلام من المكان</label></p>
 <input id="fn" placeholder="الاسم" maxlength="60"><input id="fp" placeholder="رقم الموبايل" type="tel" maxlength="15"><input id="fa" placeholder="العنوان بالتفصيل" maxlength="200"><textarea id="fnt" placeholder="ملاحظات (اختياري)" maxlength="300"></textarea>
 <div class="pay"><b>الإجمالي: ${t} ج.م</b><br><b>العربون (جدية الحجز): ${d} ج.م</b><br>الباقي عند الاستلام: ${r2(t-d)} ج.م
 ${d>0?(pm.length?`<br>حوّلي العربون على:${pm.map(m=>`<div class="pm"><b>${esc(m.name)}</b><br>رقم التحويل: <span dir="ltr">${esc(m.number)}</span> <button class="ghost" data-copy="${esc(m.number)}">نسخ</button></div>`).join('')}${pm.length>1?`<select id="pmv">${pm.map(m=>`<option>${esc(m.name)}</option>`).join('')}</select>`:''}<label>ارفعي صورة إيصال التحويل</label><input id="rc" type="file" accept="image/*">`:'<p class="err">طرق الدفع مش متاحة حالياً، تواصلي معنا</p>'):''}</div>
 <p id="msg" class="err"></p><button data-ok style="width:100%">تأكيد الطلب</button>`);
 sheetDep=d;sheetPM=pm;
}
let sheetDep=0,sheetPM=[];
async function order(btn){
 const n=$('fn').value.trim(),ph=$('fp').value.trim(),ad=$('fa').value.trim(),nt=$('fnt').value.trim();
 const dl=document.querySelector('input[name=dl]:checked').value,msg=$('msg');
 if(n.length<2||!/^[0-9+]{8,15}$/.test(ph))return msg.textContent='اكتبي الاسم ورقم موبايل صحيح';
 if(dl==='delivery'&&ad.length<5)return msg.textContent='اكتبي العنوان بالتفصيل';
 let path=null,method='';
 if(sheetDep>0){
  if(!sheetPM.length)return msg.textContent='طرق الدفع مش متاحة حالياً';
  const f=$('rc').files[0];
  const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[f&&f.type];
  if(!f)return msg.textContent='ارفعي صورة إيصال التحويل';
  if(!ext||f.size>2*1024*1024)return msg.textContent='الصورة لازم تكون JPG أو PNG أو WEBP وأقل من 2MB';
  method=$('pmv')?$('pmv').value:sheetPM[0].name;
  btn.disabled=true;msg.textContent='جاري رفع الإيصال...';
  path=crypto.randomUUID()+'.'+ext;
  const up=await db.storage.from('receipts').upload(path,f,{contentType:f.type});
  if(up.error){btn.disabled=false;return msg.textContent='فشل رفع الإيصال، حاولي تاني'}
 }
 btn.disabled=true;msg.textContent='جاري إرسال الطلب...';
 const {data,error}=await db.rpc('place_order',{p_name:n,p_phone:ph,p_address:ad,p_notes:nt,p_delivery:dl,p_method:method,p_receipt:path,
  p_items:cart.map(c=>({product_id:c.id,qty:c.qty,size:c.size||null,color:c.color||null}))});
 if(error||!data){btn.disabled=false;const m=(error&&error.message)||'';return msg.textContent=/out of stock/.test(m)?'الكمية المطلوبة غير متوفرة':/unavailable/.test(m)?'منتج في السلة لم يعد متاحاً':'حصل خطأ، حاولي تاني'}
 cart=[];save();
 try{localStorage.setItem('lastCode',data.code)}catch(e){}
 openSheet(`<h3>✅ تم استلام طلبك</h3><p style="margin:10px 0">رقم طلبك: <span class="code">${esc(data.code)}</span><br><small>احتفظي بالرقم لتتبع الطلب</small></p><p>الإجمالي: ${esc(data.total)} ج.م<br>العربون: ${esc(data.deposit)} ج.م</p><p style="margin-top:8px">هنراجع الإيصال ونأكد الطلب ونتواصل معاكي قريب.</p>`);
}
const ST={pending:'قيد المراجعة',confirmed:'تم التأكيد',shipped:'تم الشحن',delivered:'تم التسليم',cancelled:'ملغي'};
const DS={pending:'العربون بانتظار المراجعة',verified:'تم تأكيد العربون ✅',rejected:'العربون مرفوض، تواصلي معنا'};
function showTrack(){
 let last='';try{last=localStorage.getItem('lastCode')||''}catch(e){}
 openSheet(`<h3>تتبع طلبك</h3><input id="tc" placeholder="رقم الطلب" value="${esc(last)}" maxlength="12" style="direction:ltr"><button data-trk style="width:100%">بحث</button><div id="tr" style="margin-top:12px"></div>`);
}
async function track(){
 const code=$('tc').value.trim();if(!code)return;
 const {data,error}=await db.rpc('track_order',{p_code:code});
 $('tr').innerHTML=(error||!data)?'<p class="err">مفيش طلب بالرقم ده</p>':`<p><b>حالة الطلب:</b> ${esc(ST[data.status]||data.status)}</p><p><b>العربون:</b> ${esc(DS[data.deposit_status]||data.deposit_status)}</p><p>الإجمالي: ${esc(data.total)} ج.م | العربون: ${esc(data.deposit)} ج.م</p>`;
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-c],[data-p],[data-q],[data-add],[data-next],[data-ok],[data-copy],[data-track],[data-trk],[data-size],[data-color],[data-close]');
 if(!t){if(e.target.id==='sheet')closeSheet();return}
 const d=t.dataset;
 if(d.c!==undefined){cat=d.c;render()}
 else if(d.p)showProduct(d.p);
 else if(d.add!==undefined)addCart(d.add);
 else if(d.q){const[i,n]=d.q.split('|');chg(+i,+n)}
 else if(d.next!==undefined)showCheckout();
 else if(d.ok!==undefined)order(t);
 else if(d.copy!==undefined){try{navigator.clipboard.writeText(d.copy);toast('تم النسخ')}catch(x){}}
 else if(d.track!==undefined)showTrack();
 else if(d.trk!==undefined)track();
 else if(d.size!==undefined){sel.size=d.size;$('pm').textContent='';document.querySelectorAll('[data-size]').forEach(b=>b.classList.toggle('on',b===t))}
 else if(d.color!==undefined){sel.color=d.color;$('pm').textContent='';document.querySelectorAll('[data-color]').forEach(b=>b.classList.toggle('on',b===t))}
 else if(d.close!==undefined)closeSheet();
});
$('qs').addEventListener('input',e=>{q=e.target.value.trim().toLowerCase();render()});
$('so').addEventListener('change',e=>{sortBy=e.target.value;render()});
$('cartBtn').onclick=showCart;
async function adminBtn(){
 try{
  const {data:{session}}=await db.auth.getSession();if(!session)return;
  const {data:p}=await db.from('profiles').select('role').eq('id',session.user.id).single();
  if(p&&p.role==='admin')$('adm').hidden=false;
 }catch(e){}
}
save();load();adminBtn();
