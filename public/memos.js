const MEMO_FIELDS=[['section','القسم التعليمي (متوسط، ثانوي…)'],['level','المستوى'],['branch','الشعبة (اختياري)'],['unit','المقطع'],['name','اسم المذكرة'],['link','رابط Google Drive (اختياري عند رفع ملف)'],['teacher','اسم الأستاذ (اختياري)'],['subject','المادة (اختياري)'],['description','وصف (اختياري)']];
const preview=u=>{const m=u.match(/^https:\/\/(drive|docs)\.google\.com\/((?:file|document|presentation|spreadsheets)\/d\/[\w-]+)/);return m&&`https://${m[1]}.google.com/${m[2]}/preview`};
async function memos(edit){
 const all=await api('/memos'),admin=role==='admin';
 const inputs=MEMO_FIELDS.map(([n,t])=>{const list=el('datalist',{id:'dl-'+n},...[...new Set(all.map(m=>m[n]).filter(Boolean))].map(v=>el('option',{value:v})));
  const i=el('input',{placeholder:t,title:t,value:edit?.[n]||''});i.setAttribute('list',list.id);return[n,i,list]});
 let fileId=edit?.fileId||'';
 const upload=el('input',{type:'file',accept:'.pdf,.doc,.docx',ariaLabel:'رفع ملف'});
 const save=btn(edit?'حفظ التعديل':'إضافة مذكرة',async()=>{const f=upload.files[0];
  if(f){const r=await fetch('/api/files?name='+encodeURIComponent(f.name),{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/octet-stream'},body:f});
   if(!r.ok)throw Error(r.status===413?'الملف أكبر من 10 ميغابايت':(await r.json()).error);fileId=(await r.json()).id}
  await api('/memos'+(edit?'/'+edit._id:''),edit?'PUT':'POST',{...Object.fromEntries(inputs.map(([n,i])=>[n,i.value])),fileId});await memos()});
 const keys=['section','level','branch','unit'],labels=['كل الأقسام التعليمية','كل المستويات','كل الشعب','جميع المقاطع'];
 const filters=keys.map((k,i)=>el('select',{ariaLabel:labels[i]})),search=el('input',{type:'search',placeholder:'بحث'}),out=el('div'),viewer=el('div');
 const fileBlob=async m=>{const r=await fetch('/api/files/'+m.fileId,{headers:{Authorization:'Bearer '+token}});if(!r.ok)throw Error('تعذر تحميل الملف');return r.blob()};
 const openFile=async m=>{const data=await fileBlob(m),pdf=/\.pdf$/i.test(m.fileName),url=URL.createObjectURL(pdf?new Blob([data],{type:'application/pdf'}):data);
  viewer.replaceChildren(el('h3',{textContent:m.name}),el('a',{href:url,download:m.fileName,textContent:'تحميل الملف'}),pdf?el('iframe',{src:url,title:m.name}):el('p',{textContent:'ملفات Word تُفتح بعد تحميلها.'}));viewer.scrollIntoView()};
 const open=m=>{if(m.fileId)return run(()=>openFile(m));const src=preview(m.link);viewer.replaceChildren(el('h3',{textContent:m.name}),el('a',{href:m.link,target:'_blank',rel:'noopener',textContent:'فتح أو تحميل من Google Drive'}),
  src?el('iframe',{src,title:m.name,allowFullscreen:true}):el('p',{textContent:'لا يمكن عرض هذا الرابط داخل المنصة.'}));viewer.scrollIntoView()};
 const draw=()=>{
  let rows=all;
  keys.forEach((k,i)=>{const s=filters[i],old=s.value,values=[...new Set(rows.map(m=>m[k]).filter(Boolean))];
   s.replaceChildren(el('option',{value:'',textContent:labels[i]}),...values.map(v=>el('option',{value:v,textContent:v,selected:v===old})));
   if(s.value)rows=rows.filter(m=>m[k]===s.value)});
  const q=search.value.trim();if(q)rows=rows.filter(m=>[m.name,m.teacher,m.subject,m.description].join(' ').includes(q));
  out.replaceChildren(...rows.map(m=>el('div',{className:'row'},el('span',{textContent:[m.name,m.level,m.branch,m.unit,m.teacher,m.createdAt.slice(0,10)].filter(Boolean).join('، ')}),btn('قراءة',()=>open(m)),
   ...admin?[btn('تعديل',()=>memos(m)),btn('حذف',async()=>{if(confirm('حذف المذكرة؟')){await api('/memos/'+m._id,'DELETE');await memos()}})]:[])),rows.length?'':'لا توجد مذكرات.');
 };
 filters.forEach(s=>s.onchange=draw);search.oninput=draw;
 show(el('h2',{textContent:'مكتبة المذكرات'}),...admin?[el('div',{className:'row'},...inputs.flatMap(([,i,l])=>[i,l]),upload,save)]:[],el('div',{className:'row'},...filters,search),out,viewer);
 draw();
}
