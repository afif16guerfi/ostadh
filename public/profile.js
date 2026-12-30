function look(){document.body.dataset.theme=localStorage.theme||'';document.body.style.setProperty('--font',localStorage.font||'Cairo')}
look();
function printHead(me){const p=me.profile;$('#printhead').textContent=[p.dir&&'مديرية التربية '+p.dir,[p.type,p.school].filter(Boolean).join(' '),'الأستاذ: '+me.name,p.subject].filter(Boolean).join('، ')}
const shrink=async file=>{const img=await createImageBitmap(file),cv=el('canvas',{width:192,height:192}),s=Math.min(img.width,img.height);cv.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,192,192);return cv.toDataURL('image/jpeg',.8)};
async function profile(){
 const me=await api('/me'),p=me.profile;let photo=p.photo||'';
 const img=el('img',{className:'avatar',alt:'الصورة الشخصية',src:photo,hidden:!photo});
 const file=el('input',{type:'file',accept:'image/*',onchange:e=>run(async()=>{photo=await shrink(e.target.files[0]);img.src=photo;img.hidden=false})});
 const fields=[['name','الاسم واللقب',me.name],['dir','مديرية التربية'],['school','المؤسسة التربوية'],['type','الطور (ابتدائية، متوسطة، ثانوية)'],['subject','المادة التي تدرّسها'],['phone','الهاتف'],['email','البريد الإلكتروني']]
  .map(([n,t,v])=>[n,t,el('input',{value:v??p[n]??'',ariaLabel:t})]);
 const pass=['كلمة المرور الحالية','الجديدة','تأكيد الجديدة'].map(t=>el('input',{type:'password',placeholder:t}));
 const choose=(key,label,items)=>{const s=el('select',{ariaLabel:label},...items.map(([v,t])=>el('option',{value:v,textContent:t,selected:(localStorage[key]||items[0][0])===v})));s.onchange=()=>{localStorage[key]=s.value;look()};return s};
 show(el('h2',{textContent:'بياناتي'}),img,el('div',{className:'row'},'الصورة الشخصية',file,btn('إزالة الصورة',()=>{photo='';img.hidden=true})),
  ...fields.map(([,t,i])=>el('label',{className:'row'},t,i)),
  btn('حفظ البيانات',async()=>{await api('/me','PUT',{...Object.fromEntries(fields.map(([n,,i])=>[n,i.value])),photo});printHead(await api('/me'));alert('تم الحفظ')}),
  el('h3',{textContent:'المظهر'}),el('div',{className:'row'},choose('theme','الثيم',[['','أزرق ملكي'],['green','أخضر'],['burgundy','عنابي'],['gray','رمادي']]),choose('font','الخط',[['Cairo','Cairo'],['Tajawal','Tajawal'],['IBM Plex Sans Arabic','IBM Plex Sans Arabic']])),
  el('h3',{textContent:'تغيير كلمة المرور'}),el('div',{className:'row'},...pass,btn('تغيير',async()=>{const[old,password,again]=pass.map(x=>x.value);if(password!==again)throw Error('كلمتا المرور غير متطابقتين');await api('/me/password','PUT',{old,password});alert('تم التغيير، سجّل الدخول من جديد');sessionStorage.clear();location.reload()})));
}
