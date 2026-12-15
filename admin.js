const db=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const say=m=>alert(m);
const num=n=>Number(n||0);
const r2=n=>Math.round(n*100)/100;
const EXT={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
const split=s=>String(s||'').split(/[,،–—|]+/).map(x=>x.trim()).filter(Boolean).slice(0,15);
const ACT={},CH={};
let tab='home',editId=null,PL=[],CL=[],S={},OL=[],flt={st:'',ds:'',q:''};
const show=v=>['login','mfa','app'].forEach(k=>{$(k).hidden=k!==v});
async function afterAuth(){
 const {data:{user}}=await db.auth.getUser();
 if(!user)return show('login');
 const {data:a}=await db.auth.mfa.getAuthenticatorAssuranceLevel();
 if(a&&a.nextLevel==='aal2'&&a.currentLevel!=='aal2')return show('mfa');
 const {data:p}=await db.from('profiles').select('role').eq('id',user.id).single();
 if(!p||p.role!=='admin'){await db.auth.signOut();show('login');$('lmsg').textContent='الحساب ده مش أدمن';return}
 await loadS();show('app');go('home');
}
ACT.login=async()=>{
 $('lmsg').textContent='';
 const {error}=await db.auth.signInWithPassword({email:$('em').value.trim(),password:$('pw').value});
 if(error)return $('lmsg').textContent='بيانات الدخول غلط';
 afterAuth();
};
ACT.mfaok=async()=>{
 $('mmsg').textContent='';
 const {data:f}=await db.auth.mfa.listFactors();
 const tf=((f&&f.totp)||[]).find(x=>x.status==='verified');
 if(!tf)return afterAuth();
 const {data:c,error:e1}=await db.auth.mfa.challenge({factorId:tf.id});
 if(e1)return $('mmsg').textContent=e1.message;
 const {error}=await db.auth.mfa.verify({factorId:tf.id,challengeId:c.id,code:$('mc').value.trim()});
 if(error)return $('mmsg').textContent='الرمز غلط أو انتهت صلاحيته';
 $('mc').value='';afterAuth();
};
ACT.logout=async()=>{await db.auth.signOut();show('login')};
ACT.tab=t=>{editId=null;go(t.dataset.t)};
async function go(t){
 tab=t;
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
 $('view').innerHTML='<p class="box">جاري التحميل...</p>';
 try{await VIEWS[t]()}catch(e){$('view').innerHTML='<p class="box">حصل خطأ: '+esc(e.message||e)+'</p>'}
}
async function upd(t,id,v){const {error}=await db.from(t).update(v).eq('id',id);if(error)say(error.message);return !error}
ACT.del=async t=>{
 if(!confirm('متأكد من الحذف؟'))return;
 const {error}=await db.from(t.dataset.t).delete().eq('id',t.dataset.id);
 if(error)say(error.message);go(tab);
};
ACT.tg=async t=>{await upd(t.dataset.t,t.dataset.id,{is_active:t.dataset.v==='true'});go(tab)};
ACT.flag=async t=>{await upd('products',t.dataset.id,{[t.dataset.k]:t.dataset.v==='true'});go('products')};
async function upImg(bucket,f,prefix){
 if(!EXT[f.type]||f.size>2*1024*1024)throw new Error('الصور لازم تكون JPG أو PNG أو WEBP وأقل من 2MB');
 const path=(prefix||'')+crypto.randomUUID()+'.'+EXT[f.type];
 const up=await db.storage.from(bucket).upload(path,f,{contentType:f.type});
 if(up.error)throw up.error;
 return db.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
async function setKeys(obj){
 const {error}=await db.from('site_settings').upsert(Object.entries(obj).map(([key,value])=>({key,value})));
 if(error)throw error;
}
async function loadS(){const {data}=await db.from('site_settings').select('*');S={};(data||[]).forEach(r=>S[r.key]=r.value)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&ACT[t.dataset.a])ACT[t.dataset.a](t,e)});
document.addEventListener('change',e=>{const t=e.target.closest('[data-ch]');if(t&&CH[t.dataset.ch])CH[t.dataset.ch](t)});
document.addEventListener('input',e=>{const t=e.target.closest('[data-in]');if(t&&CH[t.dataset.in])CH[t.dataset.in](t)});
