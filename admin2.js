const ST={pending:'جديد',confirmed:'مؤكد',shipped:'اتشحن',delivered:'اتسلم',cancelled:'ملغي'};
const DS={pending:'العربون: بانتظار المراجعة',verified:'العربون: تم التأكيد ✅',rejected:'العربون: مرفوض'};
const opts=(m,cur)=>Object.entries(m).map(([k,v])=>`<option value="${k}"${k===cur?' selected':''}>${v}</option>`).join('');
const fmt=n=>r2(n).toLocaleString('en-US');
async function vHome(){
 const [o,p]=await Promise.all([
  db.from('orders').select('id,created_at,total,deposit_amount,status,deposit_status,receipt_path,order_items(name,qty)').order('created_at',{ascending:false}).limit(500),
  db.from('products').select('id,name,stock').eq('is_active',true).lte('stock',3).order('stock').limit(10)]);
 if(o.error)throw o.error;
 const all=o.data||[],L=all.filter(x=>x.status!=='cancelled');
 const d0=new Date();d0.setHours(0,0,0,0);
 const back=n=>{const d=new Date(d0);d.setDate(d.getDate()-n);return d};
 const agg=from=>{const l=L.filter(x=>new Date(x.created_at)>=from);return{n:l.length,s:l.reduce((a,x)=>a+num(x.total),0)}};
 const td=agg(d0),wk=agg(back(6)),mo=agg(new Date(d0.getFullYear(),d0.getMonth(),1));
 const newN=all.filter(x=>x.status==='pending').length;
 const depN=all.filter(x=>x.deposit_status==='pending'&&x.receipt_path&&x.status!=='cancelled').length;
 const depSum=L.filter(x=>x.deposit_status==='verified').reduce((a,x)=>a+num(x.deposit_amount),0);
 const tp={};L.forEach(x=>(x.order_items||[]).forEach(i=>{tp[i.name]=(tp[i.name]||0)+num(i.qty)}));
 const top=Object.entries(tp).sort((a,b)=>b[1]-a[1]).slice(0,5);
 const days=[...Array(7)].map((_,i)=>{const a=back(6-i),b=new Date(a);b.setDate(b.getDate()+1);return{d:a,n:L.filter(x=>{const t=new Date(x.created_at);return t>=a&&t<b}).length}});
 const mx=Math.max(1,...days.map(x=>x.n));
 const low=p.data||[];
 $('view').innerHTML=`<div class="g3"><div class="st">اليوم<b>${td.n} طلب</b>${fmt(td.s)} ج.م</div><div class="st">آخر 7 أيام<b>${wk.n} طلب</b>${fmt(wk.s)} ج.م</div><div class="st">الشهر<b>${mo.n} طلب</b>${fmt(mo.s)} ج.م</div></div>
 <div class="g3"><button class="st" data-a="gofilter" data-st="pending">طلبات جديدة<b>${newN}</b></button><button class="st" data-a="gofilter" data-ds="pending">إيصالات للمراجعة<b>${depN}</b></button><div class="st">عربون مؤكد<b>${fmt(depSum)}</b>ج.م</div></div>
 <div class="box"><b>الطلبات في آخر 7 أيام</b><div class="bars">${days.map(x=>`<div style="height:${Math.round(x.n/mx*100)}%"><span>${x.n}</span></div>`).join('')}</div><div class="cap">${days.map(x=>`<i>${x.d.getDate()}/${x.d.getMonth()+1}</i>`).join('')}</div></div>
 <div class="box"><b>الأكثر مبيعاً</b>${top.length?top.map(([n,q])=>`<div class="row"><span>${esc(n)}</span><span class="tag">${q} قطعة</span></div>`).join(''):'<p>لسه مفيش مبيعات</p>'}</div>
 <div class="box"><b>مخزون قليل (3 أو أقل)</b>${low.length?low.map(x=>`<div class="row"><span>${esc(x.name)}</span><span class="tag">${esc(x.stock)}</span></div>`).join(''):'<p>كل المنتجات كميتها كويسة ✅</p>'}</div>`;
}
ACT.gofilter=t=>{flt={st:t.dataset.st||'',ds:t.dataset.ds||'',q:''};go('orders')};
async function vOrders(){
 const {data,error}=await db.from('orders').select('*,order_items(*)').order('created_at',{ascending:false}).limit(300);
 if(error)throw error;OL=data||[];
 $('view').innerHTML=`<div class="box"><div class="row"><select data-ch="fst" style="width:49%"><option value="">كل الحالات</option>${opts(ST,flt.st)}</select><select data-ch="fds" style="width:49%"><option value="">كل حالات العربون</option>${opts(DS,flt.ds)}</select></div><input data-in="fq" placeholder="بحث بالاسم أو التليفون أو رقم الطلب" value="${esc(flt.q)}"></div><div id="ol"></div>`;
 renderOrders();
}
function oCard(o){
 return `<div class="box"><div class="row"><b>${esc(o.customer_name)}</b><span class="tag">${esc(o.order_code)}</span></div>
 <a href="tel:${esc(o.phone)}">${esc(o.phone)}</a> · ${o.delivery_type==='pickup'?'استلام من المكان':'توصيل'}<br>${esc(o.address)}${o.notes?'<br>📝 '+esc(o.notes):''}<br><small>${new Date(o.created_at).toLocaleString('ar-EG')}</small>
 <ul>${(o.order_items||[]).map(i=>`<li>${esc(i.name)}${i.size?' · '+esc(i.size):''}${i.color?' · '+esc(i.color):''} × ${esc(i.qty)} = ${esc(r2(i.price*i.qty))}</li>`).join('')}</ul>
 <b>الإجمالي: ${esc(o.total)} ج.م</b> | العربون: <b>${esc(o.deposit_amount)} ج.م</b> ${o.payment_method?'('+esc(o.payment_method)+')':''}<br>
 ${o.receipt_path?`<button class="btn" data-a="rc" data-p="${esc(o.receipt_path)}">🧾 الإيصال</button> `:'<small>لا يوجد إيصال </small>'}${o.deposit_status==='pending'&&o.receipt_path?`<button class="btn" data-a="dok" data-id="${o.id}">✅ تأكيد العربون</button> `:''}<button class="btn off" data-a="print" data-id="${o.id}">🖨️ فاتورة</button>
 <label>حالة العربون</label><select data-ch="ods" data-id="${o.id}">${opts(DS,o.deposit_status)}</select>
 <label>حالة الطلب</label><select data-ch="ost" data-id="${o.id}">${opts(ST,o.status)}</select>
 <button class="btn d w" data-a="del" data-t="orders" data-id="${o.id}">حذف الطلب</button></div>`;
}
function renderOrders(){
 const q=flt.q.toLowerCase();
 const l=OL.filter(o=>(!flt.st||o.status===flt.st)&&(!flt.ds||o.deposit_status===flt.ds)&&(!q||(o.customer_name+' '+o.phone+' '+o.order_code).toLowerCase().includes(q)));
 $('ol').innerHTML=`<p style="margin:0 14px;color:#777">${l.length} طلب</p>`+(l.map(oCard).join('')||'<p class="box">مفيش طلبات</p>');
}
CH.fst=t=>{flt.st=t.value;renderOrders()};
CH.fds=t=>{flt.ds=t.value;renderOrders()};
CH.fq=t=>{flt.q=t.value.trim();renderOrders()};
CH.ost=async t=>{if(await upd('orders',t.dataset.id,{status:t.value})){const o=OL.find(x=>x.id===t.dataset.id);if(o)o.status=t.value}};
CH.ods=async t=>{if(await upd('orders',t.dataset.id,{deposit_status:t.value})){const o=OL.find(x=>x.id===t.dataset.id);if(o)o.deposit_status=t.value}};
ACT.dok=async t=>{if(await upd('orders',t.dataset.id,{deposit_status:'verified'}))vOrders()};
ACT.rc=async t=>{
 const {data,error}=await db.storage.from('receipts').createSignedUrl(t.dataset.p,300);
 if(error)return say(error.message);
 $('ov').innerHTML=`<div><img src="${esc(data.signedUrl)}" alt=""><br><button class="btn" data-a="ovx">إغلاق</button></div>`;$('ov').hidden=false;
};
ACT.ovx=()=>{$('ov').hidden=true};
ACT.print=t=>{
 const o=OL.find(x=>x.id===t.dataset.id);if(!o)return;
 const rows=(o.order_items||[]).map(i=>`<tr><td>${esc(i.name)}${(i.size||i.color)?'<br><small>'+esc([i.size,i.color].filter(Boolean).join(' · '))+'</small>':''}</td><td>${esc(i.qty)}</td><td>${esc(i.price)}</td><td>${esc(r2(i.price*i.qty))}</td></tr>`).join('');
 $('pa').innerHTML=`<div class="inv"><h1>${esc(S.store_name||'بعجر استور')}</h1><h3>فاتورة طلب #${esc(o.order_code)}</h3><p>${new Date(o.created_at).toLocaleString('ar-EG')}</p><p><b>العميل:</b> ${esc(o.customer_name)}<br><b>الهاتف:</b> ${esc(o.phone)}<br><b>العنوان:</b> ${esc(o.address)}${o.notes?'<br><b>ملاحظات:</b> '+esc(o.notes):''}</p><table><tr><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>${rows}</table><p><b>الإجمالي:</b> ${esc(o.total)} ج.م<br><b>العربون:</b> ${esc(o.deposit_amount)} ج.م<br><b>المتبقي عند الاستلام:</b> ${esc(r2(num(o.total)-num(o.deposit_amount)))} ج.م</p></div>`;
 window.print();
};
window.addEventListener('afterprint',()=>{$('pa').innerHTML=''});
