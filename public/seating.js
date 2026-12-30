async function seating(k,plan){
 const path='/classes/'+k._id,[students,plans]=await Promise.all([api(path+'/students'+y()),api(path+'/plans'+y())]),edit=live();
 const names=new Map(students.map(s=>[s._id,s.name]));
 (plan?.seats||[]).forEach(s=>s&&names.set(s.eid,s.name));
 // في الأرشيف تُعرض أول نسخة محفوظة
 plan=plan||plans[0];plan?.seats.forEach(s=>s&&names.set(s.eid,s.name));
 let rows=plan?.rows.slice()||Array(Math.max(1,Math.ceil(students.length/6))).fill(3),seats=plan?plan.seats.map(s=>s?.eid||null):[],picked=null;
 const room=el('div',{className:'rows'}),left=el('p',{className:'noprint'});
 const fit=()=>{const n=rows.reduce((a,b)=>a+b,0)*2;seats=Array.from({length:n},(_,i)=>seats[i]||null)};
 const swap=(a,b)=>{[seats[a],seats[b]]=[seats[b],seats[a]];picked=null;draw()};
 const waiting=()=>students.filter(s=>!seats.includes(s._id));
 function draw(){
  fit();let i=0;
  room.replaceChildren(...rows.map(n=>el('div',{className:'line'},...Array.from({length:n},()=>el('div',{className:'desk'},...[0,1].map(()=>{
   const at=i++,b=el('button',{className:'seat'+(picked===at?' on':''),textContent:names.get(seats[at])||'فارغ',draggable:edit});
   if(edit){b.onclick=()=>{if(picked===null){picked=at;draw()}else swap(picked,at)};
    b.ondragstart=e=>e.dataTransfer.setData('text',at);b.ondragover=e=>e.preventDefault();
    b.ondrop=e=>{e.preventDefault();const from=e.dataTransfer.getData('text');if(from!=='')swap(+from,at)}}
   return b}))))));
  const w=waiting();left.replaceChildren('بلا مقعد: ',...w.length?w.map(s=>edit?btn(s.name,()=>{const t=picked??seats.indexOf(null);if(t<0)throw Error('لا يوجد مقعد فارغ');seats[t]=s._id;picked=null;draw()}):s.name+'، '):['لا أحد']);
 }
 const layout=el('input',{value:rows.join(','),dir:'ltr',ariaLabel:'عدد الطاولات في كل صف'}),title=el('input',{value:plan?.title||'المخطط 1',ariaLabel:'اسم المخطط'});
 const apply=()=>{const r=layout.value.split(/[,،\s]+/).filter(Boolean).map(Number);if(!r.length||r.length>12||!r.every(n=>Number.isInteger(n)&&n>0&&n<=10))throw Error('مثال صحيح: 3,3,4');rows=r;seats=seats.filter(Boolean);draw()};
 const auto=random=>{const ids=students.map(s=>s._id);if(random)for(let i=ids.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[ids[i],ids[j]]=[ids[j],ids[i]]}
  fit();if(ids.length>seats.length)alert('المقاعد أقل من عدد التلاميذ');seats=seats.map((_,i)=>ids[i]||null);picked=null;draw()};
 show(el('h2',{textContent:`مخطط الجلوس: ${k.name} (${students.length} تلميذاً)`}),
  el('div',{className:'row noprint'},...plans.map(p=>btn(p.title,()=>seating(k,p))),btn('طباعة / PDF',()=>print())),
  ...edit?[el('div',{className:'row noprint'},'طاولات كل صف:',layout,btn('رسم القاعة',apply),btn('توزيع بالترتيب',()=>auto(false)),btn('توزيع عشوائي',()=>auto(true)),btn('إفراغ المقعد المحدد',()=>{if(picked===null)throw Error('اضغط على مقعد أولاً');seats[picked]=null;picked=null;draw()})),
   el('div',{className:'row noprint'},title,btn('حفظ',async()=>{await api(path+'/plans'+y(),'PUT',{title:title.value,rows,seats});const all=await api(path+'/plans'+y());await seating(k,all.find(p=>p.title===title.value.trim()))}),
    ...plan?[btn('حذف هذا المخطط',async()=>{if(confirm('حذف المخطط؟')){await api(path+'/plans/'+plan._id+y(),'DELETE');await seating(k)}})]:[])]:[],
  el('div',{className:'room'},el('div',{className:'side',textContent:'مكتب الأستاذ'}),room,el('div',{className:'side',textContent:'باب الدخول'})),left);
 draw();
}
