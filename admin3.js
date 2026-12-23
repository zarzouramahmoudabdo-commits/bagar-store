async function vProducts(){
 const [c,p]=await Promise.all([db.from('categories').select('*').order('sort_order'),db.from('products').select('*,product_images(id,url,sort_order)').order('created_at',{ascending:false})]);
 if(c.error)throw c.error;if(p.error)throw p.error;
 CL=c.data||[];PL=p.data||[];
 const e=editId?PL.find(x=>x.id===editId):null,v=k=>e?esc(e[k]):'',ck=k=>e&&e[k]?' checked':'';
 $('view').innerHTML=`<div class="box"><b>${e?'تعديل منتج':'إضافة منتج'}</b>
 <label>القسم</label><select id="pc">${CL.map(x=>`<option value="${x.id}"${e&&e.category_id===x.id?' selected':''}>${esc(x.name)}</option>`).join('')}</select>
 <input id="pn" placeholder="اسم المنتج" maxlength="100" value="${v('name')}">
 <input id="pp" type="number" step="0.01" min="0" placeholder="السعر" value="${v('price')}">
 <input id="po" type="number" step="0.01" min="0" placeholder="السعر قبل الخصم (اختياري)" value="${v('old_price')}">
 <input id="ps" type="number" min="0" placeholder="الكمية المتاحة" value="${v('stock')}">
 <input id="pz" placeholder="المقاسات مفصولة بفاصلة (مثال: S,M,L,XL)" value="${e?esc((e.sizes||[]).join(', ')):''}">
 <input id="pl" placeholder="الألوان مفصولة بفاصلة (مثال: أسود, بيج, وردي)" value="${e?esc((e.colors||[]).join(', ')):''}">
 <textarea id="pd" placeholder="الوصف" maxlength="1000">${v('description')}</textarea>
 <input id="px" type="number" placeholder="ترتيب الظهور (الأصغر أولاً)" value="${e?esc(e.sort_order):''}">
 <label><input id="f1" type="checkbox"${ck('is_featured')}>⭐ مميز (يظهر في الرئيسية)</label><br><label><input id="f2" type="checkbox"${ck('is_new')}>🆕 وصل حديثاً</label><br><label><input id="f3" type="checkbox"${ck('is_sale')}>🏷️ عروض</label>
 ${e?`<div>${e.product_images.map(i=>`<span><img class="th" src="${esc(i.url)}" alt=""><button class="btn d" data-a="pimg" data-id="${i.id}">✕</button></span> `).join('')}</div>`:''}
 <label>${e?'إضافة صور جديدة':'الصور'}</label><input id="pf" type="file" accept="image/*" multiple>
 <button class="btn" id="pb" data-a="psave">${e?'💾 حفظ التعديل':'➕ إضافة منتج'}</button> ${e?'<button class="btn off" data-a="pcancel">إلغاء</button>':''}</div>`
 +PL.map(x=>`<div class="box row"><span>${x.product_images[0]?`<img class="th" src="${esc(x.product_images[0].url)}" alt=""> `:''}<b>${esc(x.name)}</b><br>${esc(x.price)} ج.م | كمية: ${esc(x.stock)}</span><span>${[['is_featured','⭐'],['is_new','🆕'],['is_sale','🏷️']].map(([k,i])=>`<button class="btn${x[k]?'':' off'}" data-a="flag" data-id="${x.id}" data-k="${k}" data-v="${!x[k]}">${i}</button>`).join(' ')} <button class="btn" data-a="pedit" data-id="${x.id}">تعديل</button> <button class="btn${x.is_active?'':' off'}" data-a="tg" data-t="products" data-id="${x.id}" data-v="${!x.is_active}">${x.is_active?'ظاهر':'مخفي'}</button> <button class="btn d" data-a="del" data-t="products" data-id="${x.id}">حذف</button></span></div>`).join('');
}
ACT.pedit=t=>{editId=t.dataset.id;go('products');scrollTo(0,0)};
ACT.pcancel=()=>{editId=null;go('products')};
ACT.pimg=async t=>{if(!confirm('حذف الصورة؟'))return;const {error}=await db.from('product_images').delete().eq('id',t.dataset.id);if(error)say(error.message);go('products')};
ACT.psave=async()=>{
 const b=$('pb'),n=$('pn').value.trim(),pr=parseFloat($('pp').value),files=[...$('pf').files];
 if(!n||isNaN(pr)||pr<0)return say('اكتب الاسم والسعر');
 for(const f of files)if(!EXT[f.type]||f.size>2*1024*1024)return say('الصور لازم تكون JPG أو PNG أو WEBP وأقل من 2MB');
 b.disabled=true;
 const row={category_id:$('pc').value||null,name:n,price:pr,old_price:parseFloat($('po').value)||null,stock:parseInt($('ps').value)||0,description:$('pd').value.trim(),sizes:split($('pz').value),colors:split($('pl').value),sort_order:parseInt($('px').value)||0,is_featured:$('f1').checked,is_new:$('f2').checked,is_sale:$('f3').checked};
 try{
  let pid=editId,start=0;
  if(editId){const {error}=await db.from('products').update(row).eq('id',editId);if(error)throw error;const cur=PL.find(x=>x.id===editId);start=cur?Math.max(-1,...cur.product_images.map(x=>x.sort_order||0))+1:0}
  else{const {data,error}=await db.from('products').insert(row).select().single();if(error)throw error;pid=data.id}
  let i=start;
  for(const f of files){const url=await upImg('product-images',f,'');const {error}=await db.from('product_images').insert({product_id:pid,url,sort_order:i++});if(error)throw error}
  editId=null;
 }catch(e){say(e.message||e)}
 go('products');
};
async function vCats(){
 const {data,error}=await db.from('categories').select('*').order('sort_order');
 if(error)throw error;
 $('view').innerHTML=`<div class="box"><b>إضافة قسم</b><input id="cn" placeholder="اسم القسم (مثلاً: شنط)" maxlength="50"><label>صورة القسم (اختياري)</label><input id="ci" type="file" accept="image/*"><button class="btn" id="cb" data-a="cadd">➕ إضافة قسم</button></div>`
 +(data||[]).map(c=>`<div class="box row"><span>${c.image_url?`<img class="th" src="${esc(c.image_url)}" alt=""> `:''}<b>${esc(c.name)}</b> <small>ترتيب ${esc(c.sort_order)}</small></span><span><button class="btn" data-a="cren" data-id="${c.id}">اسم</button> <button class="btn" data-a="cord" data-id="${c.id}">ترتيب</button> <button class="btn${c.is_active?'':' off'}" data-a="tg" data-t="categories" data-id="${c.id}" data-v="${!c.is_active}">${c.is_active?'ظاهر':'مخفي'}</button> <button class="btn d" data-a="del" data-t="categories" data-id="${c.id}">حذف</button></span></div>`).join('');
}
ACT.cadd=async()=>{
 const n=$('cn').value.trim();if(!n)return say('اكتب اسم القسم');
 $('cb').disabled=true;
 try{
  const f=$('ci').files[0],url=f?await upImg('product-images',f,'cats/'):null;
  const {error}=await db.from('categories').insert({name:n,slug:'c-'+Date.now().toString(36),image_url:url,sort_order:Date.now()%100000});
  if(error)throw error;
 }catch(e){say(e.message||e)}
 go('cats');
};
ACT.cren=async t=>{const n=prompt('الاسم الجديد');if(!n||!n.trim())return;await upd('categories',t.dataset.id,{name:n.trim()});go('cats')};
ACT.cord=async t=>{const n=prompt('رقم الترتيب (الأصغر يظهر الأول)');if(n===null||n===''||isNaN(n))return;await upd('categories',t.dataset.id,{sort_order:parseInt(n)});go('cats')};
