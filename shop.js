const GOV=['القاهرة','الجيزة','الإسكندرية','القليوبية','الدقهلية','الشرقية','الغربية','المنوفية','البحيرة','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','شمال سيناء','جنوب سيناء','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح'];
const ST={pending:'قيد المراجعة',confirmed:'تم التأكيد',shipped:'تم الشحن',delivered:'تم التسليم',cancelled:'ملغي'};
const DS={pending:'العربون بانتظار المراجعة',verified:'تم تأكيد العربون ✅',rejected:'العربون مرفوض، تواصلي معنا'};
const cartRows=()=>cart.map((c,i)=>({c,i,p:prods.find(x=>x.id===c.id)})).filter(r=>r.p);
const total=()=>r2(cartRows().reduce((s,r)=>s+r.p.price*r.c.qty,0));
function dep(t){const ty=S.deposit_type||'percent',v=+S.deposit_value||0;return ty==='percent'?r2(t*v/100):r2(Math.min(v,t))}
function updCnt(){
 const n=cart.reduce((s,c)=>s+c.qty,0),b=$('cnt');
 sv('cart',cart);b.textContent=n;b.hidden=!n;
 b.classList.remove('bump');void b.offsetWidth;if(n)b.classList.add('bump');
}
function toggleWish(id){
 const i=wish.indexOf(id);if(i<0){wish.push(id);toast('اتضاف للمفضلة ❤️')}else wish.splice(i,1);
 sv('wish',wish);
 document.querySelectorAll(`[data-w="${id}"]`).forEach(b=>b.classList.toggle('on',wish.includes(id)));
}
function addToCart(id,buy){
 const p=prods.find(x=>x.id===id);if(!p)return;
 if((p.colors||[]).length&&!sel.color)return $('pe').textContent='اختاري اللون الأول 🎨';
 if((p.sizes||[]).length&&!sel.size)return $('pe').textContent='اختاري المقاس الأول 📏';
 const c=cart.find(x=>x.id===id&&x.size===sel.size&&x.color===sel.color);
 if(c)c.qty=Math.min(c.qty+qty,p.stock);else cart.push({id,size:sel.size,color:sel.color,qty:Math.min(qty,p.stock)});
 updCnt();
 if(buy)showCheckout();else{toast('اتضاف للسلة ✅');openCart()}
}
function chg(i,d){
 const c=cart[i],p=c&&prods.find(x=>x.id===c.id);if(!c||!p)return;
 c.qty=Math.min(c.qty+d,p.stock);if(c.qty<=0)cart.splice(i,1);
 updCnt();refresh();
}
function delItem(i){cart.splice(i,1);updCnt();refresh()}
function refresh(){
 if(!$('dr').hidden)return openCart();
 const ids=['fn1','fp1','fp2','fg','fa1','fnt'],v={};
 ids.forEach(i=>{const e=$(i);if(e)v[i]=e.value});
 const dl=document.querySelector('input[name=dl]:checked'),dv=dl&&dl.value;
 showCheckout();
 ids.forEach(i=>{const e=$(i);if(e&&v[i]!==undefined)e.value=v[i]});
 const r=document.querySelector('input[name=dl][value=pickup]');
 if(dv==='pickup'&&r){r.checked=true;$('adr').hidden=true}
}
const vtxt=c=>[c.size,c.color].filter(Boolean).join(' · ');
function openCart(){
 const rows=cartRows();
 openDr(`<div class="dph"><span>سلة مشترياتك <small style="color:var(--m);font-weight:500">${cart.reduce((s,c)=>s+c.qty,0)} منتج</small></span><button class="xb" data-dclose>${IC.close}</button></div>
 <div class="dpb">${rows.length?rows.map(r=>{const im=imgs(r.p)[0];return `<div class="ci2">${im?`<img src="${esc(im)}" alt="">`:'<div class="noimg">🛍️</div>'}<div><b>${esc(r.p.name)}</b><small>${esc(vtxt(r.c))}</small><div>${esc(r.p.price)} ج.م × ${r.c.qty}</div><div class="st2"><button data-q="${r.i}|-1">−</button><span>${r.c.qty}</span><button data-q="${r.i}|1">+</button></div></div><button class="xb" data-del="${r.i}">${IC.trash}</button></div>`}).join(''):'<p class="empty" style="padding:50px 10px">السلة فاضية 🛍️</p>'}</div>
 ${rows.length?`<div class="dpf"><div class="tr t"><span>الإجمالي</span><span>${total()} ج.م</span></div><button class="bt" data-co>إتمام الطلب</button><button class="bt o" data-dclose>متابعة التسوق</button></div>`:''}`);
}
function openMenu(){
 openDr(`<div class="dph"><span>القائمة</span><button class="xb" data-dclose>${IC.close}</button></div><div class="dpb">
 <a class="mi" data-home>🏠 الرئيسية</a>
 ${cats.map(c=>`<a class="mi" data-cm="${esc(c.id)}">🛍️ ${esc(c.name)}</a>`).join('')}
 <a class="mi" data-wl>❤️ المفضلة</a><a class="mi" data-track>📦 تتبع طلبي</a>
 ${S.whatsapp?`<a class="mi" href="https://wa.me/${esc(String(S.whatsapp).replace(/\D/g,''))}" target="_blank" rel="noopener">💬 تواصلي معنا</a>`:''}
 ${isAdmin?'<a class="mi" href="admin.html">⚙️ لوحة التحكم</a>':''}</div>`);
}
function showWish(){
 const l=prods.filter(p=>wish.includes(p.id));
 openOv(`<div class="oh"><button class="ib" data-close>${IC.back}</button><h2>المفضلة ❤️</h2></div><div class="grid">${l.length?l.map(card).join(''):'<p class="empty">لسه ما أضفتيش حاجة للمفضلة</p>'}</div>`);reveal();
}
function showCheckout(){
 const rows=cartRows();closeDr();
 if(!rows.length){closeOv();return toast('السلة فاضية')}
 const t=total(),d=dep(t),pm=(Array.isArray(S.payment_methods)?S.payment_methods:[]).filter(m=>m.enabled&&m.number);
 openOv(`<div class="oh"><button class="ib" data-close>${IC.back}</button><h2>إتمام الطلب</h2></div>
 <div class="steps"><i class="d">✓</i><u></u><i class="c">2</i><u></u><i>3</i></div>
 <p style="text-align:center;color:var(--m);font-size:14px">راجعي طلبك، وبعدين اكتبي بياناتك واضغطي "تأكيد الطلب"</p>
 <div class="card2"><h3>ملخص طلبك</h3>${rows.map(r=>{const im=imgs(r.p)[0];return `<div class="ci2">${im?`<img src="${esc(im)}" alt="">`:'<div class="noimg">🛍️</div>'}<div><b>${esc(r.p.name)}</b><small>${esc(vtxt(r.c))}</small><div>${esc(r.p.price)} ج.م</div><div class="st2"><button data-q="${r.i}|-1">−</button><span>${r.c.qty}</span><button data-q="${r.i}|1">+</button></div></div><button class="xb" data-del="${r.i}">${IC.trash}</button></div>`}).join('')}
 <div class="tr"><span>المنتجات</span><span>${t} ج.م</span></div><div class="tr"><span>عربون جدية الحجز</span><span>${d} ج.م</span></div><div class="tr"><span>الباقي عند الاستلام</span><span>${r2(t-d)} ج.م</span></div><div class="tr t"><span>الإجمالي</span><span>${t} ج.م</span></div>
 <a style="display:block;margin-top:10px;font-weight:700;color:var(--p)" data-close>+ إضافة منتجات أخرى</a></div>
 <div class="card2"><h3>بيانات التوصيل</h3><div class="note">🚚 مدة التوصيل: <b>${delTxt()}</b></div>
 <div class="rad"><label><input type="radio" name="dl" value="delivery" checked><span>🚚 توصيل</span></label><label><input type="radio" name="dl" value="pickup"><span>🏬 استلام من المكان</span></label></div>
 <label>الاسم</label><input id="fn1" placeholder="ادخلي اسمك" maxlength="60" autocomplete="name">
 <label>رقم الهاتف</label><input id="fp1" type="tel" placeholder="01xxxxxxxxx" maxlength="15" autocomplete="tel">
 <label>رقم هاتف آخر (اختياري)</label><input id="fp2" type="tel" placeholder="رقم هاتف آخر" maxlength="15">
 <div id="adr"><label>المحافظة</label><select id="fg"><option value="">اختاري المحافظة</option>${GOV.map(g=>`<option>${g}</option>`).join('')}</select>
 <label>العنوان بالتفصيل</label><input id="fa1" placeholder="المنطقة، الشارع، رقم العمارة، الدور" maxlength="180" autocomplete="street-address"></div>
 <label>ملاحظات (اختياري)</label><textarea id="fnt" placeholder="أي ملاحظات على الطلب أو التوصيل" maxlength="250"></textarea></div>
 <div class="card2"><h3>💳 عربون جدية الحجز: ${d} ج.م</h3>
 ${d>0?(pm.length?`<p style="font-size:14px;color:#5a4d4e">حوّلي مبلغ العربون على أحد الأرقام دي، وارفعي صورة الإيصال:</p>${pm.map(m=>`<div class="pm2"><span><b>${esc(m.name)}</b><br><span dir="ltr">${esc(m.number)}</span></span><button data-copy="${esc(m.number)}">نسخ</button></div>`).join('')}${pm.length>1?`<label>حوّلتي على</label><select id="pmv">${pm.map(m=>`<option>${esc(m.name)}</option>`).join('')}</select>`:''}<label>صورة إيصال التحويل</label><input id="rc" type="file" accept="image/*"><img id="rcp" class="rcp" hidden alt="">`:'<p class="err">طرق الدفع مش متاحة حالياً، تواصلي معنا</p>'):'<p>الدفع بالكامل عند الاستلام.</p>'}</div>
 <div style="padding:0 14px"><p class="err" id="msg"></p><button class="bt" id="okb" data-ok>تأكيد الطلب</button><p style="text-align:center;color:var(--m);font-size:13px;margin-top:8px">يرجى مراجعة بياناتك جيداً قبل الضغط على "تأكيد الطلب"</p></div>`);
 window._dep=d;window._pm=pm;
}
async function order(btn){
 const msg=$('msg'),v=id=>$(id).value.trim();
 const dl=document.querySelector('input[name=dl]:checked').value,n=v('fn1'),ph=ar2en(v('fp1')),ph2=ar2en(v('fp2')),gv=v('fg'),ad=v('fa1'),nt=v('fnt');
 if(n.length<2)return msg.textContent='اكتبي اسمك';
 if(!/^[0-9+]{8,15}$/.test(ph))return msg.textContent='اكتبي رقم هاتف صحيح';
 if(dl==='delivery'&&(!gv||ad.length<5))return msg.textContent='اختاري المحافظة واكتبي العنوان بالتفصيل';
 let path=null,method='';
 if(window._dep>0){
  if(!window._pm.length)return msg.textContent='طرق الدفع مش متاحة حالياً';
  const f=$('rc').files[0],ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[f&&f.type];
  if(!f)return msg.textContent='ارفعي صورة إيصال تحويل العربون';
  if(!ext||f.size>2*1024*1024)return msg.textContent='الصورة لازم تكون JPG أو PNG أو WEBP وأقل من 2MB';
  method=$('pmv')?$('pmv').value:window._pm[0].name;
  btn.disabled=true;msg.textContent='جاري رفع الإيصال...';
  path=crypto.randomUUID()+'.'+ext;
  const up=await db.storage.from('receipts').upload(path,f,{contentType:f.type});
  if(up.error){btn.disabled=false;return msg.textContent='فشل رفع الإيصال، حاولي تاني'}
 }
 btn.disabled=true;msg.textContent='جاري إرسال الطلب...';
 const addr=dl==='pickup'?'استلام من المكان':(gv+' - '+ad),notes=[ph2?'هاتف آخر: '+ph2:'',nt].filter(Boolean).join(' | ');
 const {data,error}=await db.rpc('place_order',{p_name:n,p_phone:ph,p_address:addr,p_notes:notes,p_delivery:dl,p_method:method,p_receipt:path,
  p_items:cart.map(c=>({product_id:c.id,qty:c.qty,size:c.size||null,color:c.color||null}))});
 if(error||!data){btn.disabled=false;const m=(error&&error.message)||'';return msg.textContent=/out of stock/.test(m)?'الكمية المطلوبة غير متوفرة':/too many/.test(m)?'عدد الطلبات كتير، حاولي بعد شوية أو كلمينا على واتساب':/too many/.test(m)?'عدد الطلبات كتير، حاولي بعد شوية أو كلمينا على واتساب':/unavailable/.test(m)?'منتج في السلة لم يعد متاحاً':'حصل خطأ، حاولي تاني'}
 cart=[];updCnt();sv('lastCode',data.code);
 const wa=S.whatsapp?`<a class="bt o" target="_blank" rel="noopener" href="https://wa.me/${esc(String(S.whatsapp).replace(/\D/g,''))}?text=${encodeURIComponent('مرحباً، أنا '+n+' ورقم طلبي '+data.code)}">💬 كلمينا على واتساب</a>`:'';
 openOv(`<div class="ok"><div class="tick">✓</div><h2>تم استلام طلبك 🎉</h2><p style="color:var(--m)">رقم طلبك</p><div class="code">${esc(data.code)}</div><p>الإجمالي: <b>${esc(data.total)} ج.م</b><br>العربون: <b>${esc(data.deposit)} ج.م</b></p><p style="color:var(--m);margin-top:8px">هنراجع الإيصال ونأكد الطلب ونتواصل معاكي قريب. احتفظي برقم الطلب لتتبعه.</p><p style="margin-top:8px">🚚 مدة التوصيل المتوقعة: <b>${delTxt()}</b></p><div class="gap"><button class="bt" data-track>📦 تتبع الطلب</button>${wa}<button class="bt o" data-close>العودة للمتجر</button></div></div>`);
}
function showTrack(){
 closeDr();
 openOv(`<div class="oh"><button class="ib" data-close>${IC.back}</button><h2>تتبع طلبك 📦</h2></div><div class="card2"><label style="margin-top:0">رقم الطلب</label><input id="tc" placeholder="مثال: A1B2C3D4" maxlength="12" value="${esc(ld('lastCode',''))}" style="direction:ltr;text-transform:uppercase"><button class="bt" style="margin-top:12px" data-trk>بحث</button><div id="tr" style="margin-top:14px"></div></div>`);
}
async function track(){
 const code=$('tc').value.trim();if(!code)return;
 const {data,error}=await db.rpc('track_order',{p_code:code});
 $('tr').innerHTML=(error||!data)?'<p class="err">مفيش طلب بالرقم ده</p>':`<div class="tr"><span>حالة الطلب</span><b>${esc(ST[data.status]||data.status)}</b></div><div class="tr"><span>العربون</span><b>${esc(DS[data.deposit_status]||data.deposit_status)}</b></div><div class="tr t"><span>الإجمالي</span><span>${esc(data.total)} ج.م</span></div>`;
}
function goHome(){closeDr();if(ovOpen)closeOv();cat='all';q='';page=1;$('qs').value='';render();scrollTo({top:0,behavior:'smooth'})}
async function adminBtn(){
 try{
  const {data:{session}}=await db.auth.getSession();if(!session)return;
  const {data:p}=await db.from('profiles').select('role').eq('id',session.user.id).single();
  isAdmin=!!(p&&p.role==='admin');
 }catch(e){}
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-w],[data-p],[data-c],[data-cm],[data-size],[data-color],[data-gal],[data-th],[data-qty],[data-add],[data-buy],[data-cart],[data-menu],[data-close],[data-dclose],[data-q],[data-del],[data-co],[data-ok],[data-copy],[data-track],[data-trk],[data-more],[data-go],[data-share],[data-wl],[data-home]');
 if(!t)return;
 const d=t.dataset;
 if(d.w!==undefined){e.stopPropagation();toggleWish(d.w)}
 else if(d.p)showProduct(d.p);
 else if(d.c!==undefined){cat=d.c;page=1;render()}
 else if(d.cm!==undefined){closeDr();cat=d.cm;page=1;render();$('allsec').scrollIntoView({behavior:'smooth'})}
 else if(d.size!==undefined){sel.size=d.size;$('pe').textContent='';$('selS').textContent=d.size;document.querySelectorAll('[data-size]').forEach(b=>b.classList.toggle('on',b===t))}
 else if(d.color!==undefined){sel.color=d.color;$('pe').textContent='';$('selC').textContent=d.color;document.querySelectorAll('[data-color]').forEach(b=>b.classList.toggle('on',b===t))}
 else if(d.gal!==undefined)galGo(galIdx()+ +d.gal);
 else if(d.th!==undefined)galGo(+d.th);
 else if(d.qty!==undefined){qty=Math.max(1,Math.min(curP.stock||1,qty+ +d.qty));$('qv').textContent=qty;updNote()}
 else if(d.add!==undefined)addToCart(d.add,false);
 else if(d.buy!==undefined)addToCart(d.buy,true);
 else if(d.cart!==undefined)openCart();
 else if(d.menu!==undefined)openMenu();
 else if(d.close!==undefined)closeOv();
 else if(d.dclose!==undefined)closeDr();
 else if(d.q){const[i,n]=d.q.split('|');chg(+i,+n)}
 else if(d.del!==undefined)delItem(+d.del);
 else if(d.co!==undefined)showCheckout();
 else if(d.ok!==undefined)order(t);
 else if(d.copy!==undefined){try{navigator.clipboard.writeText(d.copy);toast('تم النسخ ✅')}catch(x){}}
 else if(d.track!==undefined)showTrack();
 else if(d.trk!==undefined)track();
 else if(d.more!==undefined){page++;render()}
 else if(d.go!==undefined){const el=$(d.go);if(el)el.scrollIntoView({behavior:'smooth'})}
 else if(d.share!==undefined){const p=prods.find(x=>x.id===d.share);if(p)window.open('https://wa.me/?text='+encodeURIComponent(p.name+' - '+p.price+' ج.م\n'+location.href.split('#')[0]),'_blank')}
 else if(d.wl!==undefined){closeDr();showWish()}
 else if(d.home!==undefined)goHome();
});
document.addEventListener('change',e=>{
 if(e.target.matches('[data-sort]')){sortBy=e.target.value;page=1;render()}
 if(e.target.id==='rc'){const f=e.target.files[0],im=$('rcp');if(f&&im){im.src=URL.createObjectURL(f);im.hidden=false}}
 if(e.target.name==='dl')$('adr').hidden=e.target.value==='pickup';
});
$('qs').addEventListener('input',e=>{q=e.target.value.trim().toLowerCase();page=1;render()});
window.addEventListener('scroll',()=>$('hd').classList.toggle('sc',scrollY>6),{passive:true});
window.addEventListener('popstate',()=>{if(ovOpen){$('ov').hidden=true;ovOpen=false;lock(false)}});
$('main').innerHTML=`<div class="grid">${'<div class="sk"></div>'.repeat(4)}</div>`;
updCnt();load();adminBtn();
