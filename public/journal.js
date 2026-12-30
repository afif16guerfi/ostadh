const DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const STATUS={done:'منجزة',missed:'غير منجزة',cancelled:'ملغاة'};
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Algiers'}).format(new Date());
const pick=(items,value,label)=>el('select',{ariaLabel:label},...items.map(([v,t])=>el('option',{value:v,textContent:t,selected:String(v)===String(value)})));
async function timetable(){
 if(!$('#year').value)return show('لا توجد سنة دراسية بعد.');
 const [slots,cls]=await Promise.all([api('/slots'+y()),api('/classes'+y())]);
 const day=pick(DAYS.map((d,i)=>[i,d]),0,'اليوم'),cid=pick(cls.map(k=>[k._id,k.name+'، '+k.subject]),'','القسم');
 const start=el('input',{type:'time',value:'08:00'}),end=el('input',{type:'time',value:'09:00'});
 show(el('h2',{textContent:'جدول التوقيت الأسبوعي'}),
  ...live()?[el('div',{className:'row'},day,'من',start,'إلى',end,cid,btn('إضافة حصة',async()=>{await api('/slots'+y(),'POST',{day:day.value,start:start.value,end:end.value,cid:cid.value});await timetable()}))]:[],
  ...slots.map(s=>{const k=cls.find(x=>x._id===s.cid);return el('div',{className:'row'},`${DAYS[s.day]}، ${s.start} - ${s.end}، ${k?.name}، ${k?.subject}`,...live()?[btn('حذف',async()=>{await api('/slots/'+s._id+y(),'DELETE');await timetable()})]:[])}));
}
async function journal(date=today()){
 if(!$('#year').value)return show('لا توجد سنة دراسية بعد.');
 const [slots,cls,logs]=await Promise.all(['slots','classes','logs'].map(p=>api('/'+p+y())));
 const d=el('input',{type:'date',value:date,onchange:e=>run(()=>journal(e.target.value))});
 const day=new Date(date).getUTCDay();
 const cards=slots.filter(s=>s.day===day).map(s=>{
  const k=cls.find(x=>x._id===s.cid),old=logs.find(l=>l.date===date&&l.slot===s._id)||{};
  const f=Object.fromEntries([['unit','المقطع التعليمي'],['activity','النشاط أو المجال'],['title','الدرس'],['notes','ملاحظات']].map(([n,t])=>[n,el('input',{placeholder:t,value:old[n]||'',disabled:!live()})]));
  const st=pick(Object.entries(STATUS),old.status||'done','الحالة');st.disabled=!live();
  return el('div',{className:'row'},el('b',{textContent:`${s.start} - ${s.end}، ${k?.name}، ${k?.subject}`}),...Object.values(f),st,...live()?[btn('حفظ',async()=>{await api('/logs'+y(),'PUT',{date,slot:s._id,status:st.value,...Object.fromEntries(Object.entries(f).map(([n,i])=>[n,i.value]))});await journal(date)})]:[]);
 });
 const range=pick([['day','اليوم المختار'],['week','أسبوعه'],['month','شهره'],['all','السنة كلها']],'week','المدة'),search=el('input',{type:'search',placeholder:'بحث في السجل'}),table=el('div',{className:'scroll'}),sum=el('p');
 const week=x=>{const t=new Date(x);t.setUTCDate(t.getUTCDate()-t.getUTCDay());return t.toISOString().slice(0,10)};
 const list=()=>{
  const r=range.value,q=search.value.trim();
  const rows=logs.filter(l=>(r==='all'||(r==='day'?l.date===date:r==='week'?week(l.date)===week(date):l.date.slice(0,7)===date.slice(0,7)))&&(!q||[l.cls,l.subject,l.unit,l.activity,l.title,l.notes].join(' ').includes(q)));
  table.replaceChildren(el('table',{},el('tr',{},...['التاريخ','التوقيت','القسم','المقطع','النشاط','الدرس','الحالة','ملاحظات'].map(t=>el('th',{textContent:t}))),...rows.map(l=>el('tr',{},...[l.date,l.start+' - '+l.end,l.cls,l.unit,l.activity,l.title,STATUS[l.status],l.notes].map(t=>el('td',{textContent:t}))))));
  sum.textContent=Object.entries(STATUS).map(([v,t])=>t+': '+rows.filter(l=>l.status===v).length).join('، ');
 };
 range.onchange=search.oninput=list;
 show(el('h2',{textContent:'الدفتر اليومي'}),el('div',{className:'row'},d,DAYS[day]),...cards.length?cards:[el('p',{textContent:'لا توجد حصص مبرمجة في هذا اليوم.'})],
  el('h3',{textContent:'السجل'}),el('div',{className:'row'},range,search,btn('طباعة / PDF',()=>print())),table,sum);
 list();
}
