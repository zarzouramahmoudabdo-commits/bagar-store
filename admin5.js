// إدارة صور الاستاند
const RACK0=[1,2,3,4,5,6,7,8,9].map(i=>({url:'rack'+i+'.webp',id:''}));
const rackList=()=>Array.isArray(S.rack)?S.rack:RACK0;
async function vRack(){
 await loadS();
 const {data,error}=await db.from('products').select('id,name').eq('is_active',true).order('name');
 if(error)throw error;
 const opts=id=>'<option value="">كل المنتجات</option>'+(data||[]).map(p=>`<option value="${esc(p.id)}"${String(p.id)===String(id)?' selected':''}>${esc(p.name)}</option>`).join('');
 $('view').innerHTML=`<div class="box"><b>إضافة قطعة</b><p><label>صورة القطعة لوحدها على خلفية بيضا سادة أو شفافة</label></p><input id="rf" type="file" accept="image/png,image/jpeg,image/webp"><label>الزرار يفتح</label><select id="rp">${opts('')}</select><button class="btn w" data-a="rackAdd">إضافة للاستاند</button></div>`+
 rackList().map((x,i)=>`<div class="box row"><img class="th" style="object-fit:contain" src="${esc(x.url)}" alt=""><select style="flex:1;width:auto" data-ch="rackLink" data-i="${i}">${opts(x.id)}</select>${i?`<button class="btn off" data-a="rackUp" data-i="${i}">⬆</button>`:''}<button class="btn d" data-a="rackDel" data-i="${i}">حذف</button></div>`).join('');
}
// يشيل الخلفية البيضا المتصلة بحواف الصورة ويقص الفراغ
async function rackCut(file){
 const bm=await createImageBitmap(file),k=Math.min(1,900/Math.max(bm.width,bm.height));
 const c=document.createElement('canvas'),w=c.width=Math.round(bm.width*k),h=c.height=Math.round(bm.height*k),g=c.getContext('2d');
 g.drawImage(bm,0,0,w,h);
 const im=g.getImageData(0,0,w,h),d=im.data,seen=new Uint8Array(w*h),st=[];
 const tr=[0,w-1,w*(h-1),w*h-1].some(p=>d[p*4+3]<20);
 const add=p=>{if(!seen[p]){seen[p]=1;const i=p*4;if(d[i+3]<20||(!tr&&Math.min(d[i],d[i+1],d[i+2])>236)){d[i+3]=0;st.push(p)}}};
 for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}
 for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
 while(st.length){const p=st.pop(),x=p%w;if(x>0)add(p-1);if(x<w-1)add(p+1);if(p>=w)add(p-w);if(p<w*(h-1))add(p+w)}
 let a=w,b=h,r=-1,t=-1;
 for(let p=0;p<w*h;p++)if(d[p*4+3]>20){const x=p%w,y=(p/w)|0;a=Math.min(a,x);b=Math.min(b,y);r=Math.max(r,x);t=Math.max(t,y)}
 if(r<0)throw new Error('الصورة كلها اتعرفت كخلفية');
 g.putImageData(im,0,0);
 const o=document.createElement('canvas');o.width=r-a+1;o.height=t-b+1;
 o.getContext('2d').drawImage(c,a,b,o.width,o.height,0,0,o.width,o.height);
 return new Promise(res=>o.toBlob(res,'image/webp',.85));
}
const rackSave=async fn=>{await loadS();const l=rackList().slice();fn(l);await setKeys({rack:l});await go('rack')};
const rackTry=async(fn)=>{try{await fn()}catch(e){say(e.message||e)}};
ACT.rackAdd=async t=>{
 const f=$('rf').files[0],id=$('rp').value;
 if(!f)return say('اختار صورة الأول');
 t.disabled=true;
 await rackTry(async()=>{const url=await upImg('product-images',await rackCut(f),'rack/');await rackSave(l=>l.push({url,id}))});
 t.disabled=false;
};
ACT.rackDel=t=>{if(confirm('تشيل القطعة من الاستاند؟'))rackTry(()=>rackSave(l=>l.splice(+t.dataset.i,1)))};
ACT.rackUp=t=>rackTry(()=>rackSave(l=>{const i=+t.dataset.i;[l[i-1],l[i]]=[l[i],l[i-1]]}));
CH.rackLink=t=>rackTry(()=>rackSave(l=>{l[+t.dataset.i]={...l[+t.dataset.i],id:t.value}}));
VIEWS.rack=vRack;
