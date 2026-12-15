async function vSettings(){
 await loadS();
 const th=S.theme||{},so=S.social||{},pm=Array.isArray(S.payment_methods)?S.payment_methods:[],bn=Array.isArray(S.banners)?S.banners:[];
 const rows=[0,1,2].map(i=>pm[i]||{name:'',number:'',enabled:false});
 const f=(id,l,v,ph,ml)=>`<label>${l}</label><input id="${id}" value="${esc(v)}" placeholder="${ph||''}" maxlength="${ml||200}">`;
 $('view').innerHTML=`<div class="box"><b>الموقع</b>${f('sn','اسم المتجر',S.store_name,'',40)}${f('sb','رسالة الشريط العلوي (فاضية = الرسالة الافتراضية)',S.banner_text,'',150)}${f('sd','مدة التوصيل (فاضية = من أسبوع إلى 10 أيام)',S.delivery_text,'مثال: من 5 إلى 7 أيام',40)}${f('sf','نص الفوتر (فاضي = النص الافتراضي)',S.footer_text,'',200)}${f('sw','رقم واتساب (بكود الدولة، مثال: 201012345678)',S.whatsapp,'',15)}
 <label>اللون الأساسي</label><input id="c1" type="color" value="${esc(th.primary||'#b5476b')}"><label>اللون الثانوي</label><input id="c2" type="color" value="${esc(th.accent||'#c9a24b')}"></div>
 <div class="box"><b>روابط السوشيال (لازم تبدأ بـ https://)</b>${f('so_facebook','فيسبوك',so.facebook)}${f('so_instagram','انستجرام',so.instagram)}${f('so_tiktok','تيك توك',so.tiktok)}${f('so_wa_group','جروب واتساب',so.wa_group)}</div>
 <div class="box"><b>العربون (جدية الحجز)</b><select id="dt"><option value="percent"${S.deposit_type!=='fixed'?' selected':''}>نسبة من الإجمالي %</option><option value="fixed"${S.deposit_type==='fixed'?' selected':''}>مبلغ ثابت (ج.م)</option></select><input id="dv" type="number" min="0" step="0.01" value="${esc(S.deposit_value??20)}"></div>
 <div class="box"><b>طرق الدفع (للعربون)</b>${rows.map((m,i)=>`<div><input id="pn${i}" placeholder="الاسم (مثال: فودافون كاش)" value="${esc(m.name)}" maxlength="30"><input id="pu${i}" placeholder="الرقم" value="${esc(m.number)}" maxlength="30"><label><input id="pe${i}" type="checkbox"${m.enabled?' checked':''}>مفعّلة</label></div>`).join('')}</div>
 <div class="box"><button class="btn w" data-a="saveset">💾 حفظ كل الإعدادات</button></div>
 <div class="box"><b>بانرات الصفحة الرئيسية</b><input id="bt" placeholder="عنوان البانر" maxlength="60"><input id="bs" placeholder="سطر تحت العنوان" maxlength="100"><label>صورة البانر (عريضة)</label><input id="bf" type="file" accept="image/*"><button class="btn" id="bb" data-a="bnadd">➕ إضافة بانر</button></div>`
 +bn.map((b,i)=>`<div class="box row"><span><img class="th" src="${esc(b.url)}" alt=""> <b>${esc(b.title)}</b></span><button class="btn d" data-a="bndel" data-i="${i}">حذف</button></div>`).join('');
}
ACT.saveset=async()=>{
 const hex=/^#[0-9a-f]{6}$/i,c1=$('c1').value,c2=$('c2').value,v=id=>$(id).value.trim();
 if(!hex.test(c1)||!hex.test(c2))return say('لون غير صحيح');
 const soc={};
 for(const k of ['facebook','instagram','tiktok','wa_group']){const x=v('so_'+k);if(x){if(!/^https:\/\//.test(x))return say('لينك '+k+' لازم يبدأ بـ https://');soc[k]=x}}
 const pm=[0,1,2].map(i=>({id:'m'+i,name:v('pn'+i),number:v('pu'+i),enabled:$('pe'+i).checked})).filter(m=>m.name);
 try{
  await setKeys({store_name:v('sn'),banner_text:v('sb'),delivery_text:v('sd'),footer_text:v('sf'),whatsapp:v('sw'),theme:{primary:c1,accent:c2},social:soc,deposit_type:$('dt').value,deposit_value:parseFloat($('dv').value)||0,payment_methods:pm});
  say('تم الحفظ ✅');
 }catch(e){say(e.message||e)}
};
ACT.bnadd=async()=>{
 const f=$('bf').files[0];if(!f)return say('اختار صورة البانر');
 $('bb').disabled=true;
 try{
  const url=await upImg('product-images',f,'banners/');await loadS();
  const bn=(Array.isArray(S.banners)?S.banners:[]).concat([{url,title:$('bt').value.trim(),sub:$('bs').value.trim()}]).slice(0,10);
  await setKeys({banners:bn});
 }catch(e){say(e.message||e)}
 go('settings');
};
ACT.bndel=async t=>{
 if(!confirm('حذف البانر؟'))return;
 try{await loadS();await setKeys({banners:(Array.isArray(S.banners)?S.banners:[]).filter((_,k)=>k!==+t.dataset.i)})}catch(e){say(e.message||e)}
 go('settings');
};
async function vSecurity(){
 const {data}=await db.auth.mfa.listFactors();
 const tf=((data&&data.totp)||[]).filter(f=>f.status==='verified');
 $('view').innerHTML=`<div class="box"><b>التحقق بخطوتين (2FA)</b><p>الحالة: ${tf.length?'✅ مفعّل':'❌ غير مفعّل'}</p>${tf.length?`<button class="btn d" data-a="mfaoff" data-id="${tf[0].id}">إلغاء التفعيل</button>`:'<button class="btn" data-a="mfaon">تفعيل الآن</button>'}<div id="mfabox"></div></div>
 <div class="box"><b>تغيير الباسورد</b><input id="np" type="password" placeholder="الباسورد الجديد (10 حروف على الأقل)" autocomplete="new-password"><button class="btn" data-a="pwd">حفظ</button></div>`;
}
ACT.mfaon=async()=>{
 const {data:f}=await db.auth.mfa.listFactors();
 for(const x of ((f&&f.all)||[]).filter(x=>x.status!=='verified'&&x.factor_type==='totp'))await db.auth.mfa.unenroll({factorId:x.id});
 const {data,error}=await db.auth.mfa.enroll({factorType:'totp',friendlyName:'admin-'+Date.now()});
 if(error)return say(error.message);
 window._fid=data.id;
 $('mfabox').innerHTML=`<p>1) افتح تطبيق Google Authenticator (أو Microsoft Authenticator) واضغط + ثم امسح الكود:</p><img src="${esc(data.totp.qr_code)}" width="200" alt=""><p>أو اكتب المفتاح يدوي:<br><b dir="ltr">${esc(data.totp.secret)}</b></p><p>2) اكتب الرمز اللي ظهر في التطبيق:</p><input id="mv" inputmode="numeric" maxlength="6" placeholder="000000"><button class="btn" data-a="mfaconf">تأكيد التفعيل</button>`;
};
ACT.mfaconf=async()=>{
 const {data:c,error:e1}=await db.auth.mfa.challenge({factorId:window._fid});
 if(e1)return say(e1.message);
 const {error}=await db.auth.mfa.verify({factorId:window._fid,challengeId:c.id,code:$('mv').value.trim()});
 if(error)return say('الرمز غلط، جرّب تاني');
 say('تم تفعيل 2FA ✅');vSecurity();
};
ACT.mfaoff=async t=>{
 if(!confirm('متأكد من إلغاء التحقق بخطوتين؟'))return;
 const {error}=await db.auth.mfa.unenroll({factorId:t.dataset.id});
 if(error)return say(error.message);
 vSecurity();
};
ACT.pwd=async()=>{
 const p=$('np').value;if(p.length<10)return say('الباسورد لازم يكون 10 حروف على الأقل');
 const {error}=await db.auth.updateUser({password:p});
 if(error)return say(error.message);
 $('np').value='';say('تم تغيير الباسورد ✅');
};
const VIEWS={home:vHome,orders:vOrders,products:vProducts,cats:vCats,settings:vSettings,security:vSecurity};
db.auth.getSession().then(({data})=>data.session?afterAuth():show('login'));
