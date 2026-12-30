const $=s=>document.querySelector(s);
let token=sessionStorage.t||'',role=sessionStorage.r||'',years=[],timer;
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const api=async(p,method='GET',body)=>{const r=await fetch('/api'+p,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body&&JSON.stringify(body)}),d=await r.json().catch(()=>({error:'تعذر الاتصال'}));
 if(r.status===401&&token){sessionStorage.clear();location.reload()}if(!r.ok)throw Error(d.error);return d};
const run=async f=>{try{await f()}catch(e){alert(e.message)}};
const btn=(t,f)=>el('button',{textContent:t,onclick:()=>run(f)});
const form=(fields,label,send)=>{const i=fields.map(([placeholder,type='text'])=>el('input',{placeholder,type,title:placeholder}));return el('div',{className:'row'},...i,btn(label,()=>send(i.map(x=>x.value))))};
const show=(...n)=>{clearInterval(timer);$('#main').replaceChildren(...n)};
const y=()=>'?year='+$('#year').value,live=()=>years.find(x=>x._id===$('#year').value)?.current;
function home(){
 const day=el('div',{className:'day'}),clock=el('div',{className:'clock'}),g=el('p'),h=el('p');
 const fmt=(l,o,d)=>new Intl.DateTimeFormat(l,{timeZone:'Africa/Algiers',...o}).format(d);
 const QUOTES=['التعليم في الصغر كالنقش على الحجر','العلم نور والجهل ظلام','من جدّ وجد ومن زرع حصد','اطلبوا العلم من المهد إلى اللحد'],quote=el('p',{className:'quote'});
 const tick=()=>{quote.textContent='«'+QUOTES[Math.floor(Date.now()/20000)%QUOTES.length]+'»';const d=new Date(),long={day:'numeric',month:'long',year:'numeric'};
  day.textContent=fmt('ar-DZ',{weekday:'long'},d);clock.textContent=fmt('en-GB',{timeStyle:'medium'},d);
  g.textContent='ميلادي: '+fmt('ar-DZ',long,d);
  h.textContent='هجري: '+fmt('ar-u-ca-islamic-umalqura',long,new Date(+d+864e5*(+localStorage.hijri||0)))};
 const adj=el('select',{title:'ضبط التاريخ الهجري'},...[-2,-1,0,1,2].map(n=>el('option',{value:n,textContent:'ضبط الهجري: '+n,selected:n===(+localStorage.hijri||0)})));
 adj.onchange=()=>{localStorage.hijri=adj.value;tick()};
 show(el('div',{className:'home'},day,clock,g,h,quote,el('p',{textContent:'من إعداد الأستاذ قرفي عفيف'}),adj));
 tick();timer=setInterval(tick,1000);
}
async function classes(){
 if(!$('#year').value)return show('لم تُنشئ الإدارة أي سنة دراسية بعد.');
 const list=await api('/classes'+y());
 show(el('h2',{textContent:'الأقسام'}),...live()?[form([['اسم القسم'],['المادة']],'إنشاء قسم',async([name,subject])=>{await api('/classes'+y(),'POST',{name,subject});await classes()})]:[],
  ...list.map(k=>el('div',{className:'row'},k.name+'، '+k.subject,btn('التلاميذ',()=>students(k)),btn('دفتر التنقيط',()=>grades(k,1)),btn('مخطط الجلوس',()=>seating(k)),...live()?[btn('حذف',async()=>{if(confirm('حذف القسم؟')){await api('/classes/'+k._id+y(),'DELETE');await classes()}})]:[])),list.length?'':'لا توجد أقسام في هذه السنة.');
}
async function students(k){
 const path='/classes/'+k._id,list=await api(path+'/students'+y()),past=live()?await api(path+'/past'+y()):[];
 const again=()=>students(k),box=el('textarea',{rows:4,cols:30,placeholder:'اسم ولقب كل تلميذ في سطر'});
 const file=el('input',{type:'file',accept:'.xlsx',onchange:e=>run(async()=>{const names=await readNames(e.target.files[0]);if(!names.length)throw Error('لم أجد أسماء في الملف');if(!confirm('إضافة '+names.length+' تلميذاً؟'))return;for(let i=0;i<names.length;i+=60)await api(path+'/students'+y(),'POST',{names:names.slice(i,i+60)});await again()})});
 const search=el('input',{type:'search',placeholder:'بحث عن تلميذ'}),out=el('div');let sorted=false;
 const draw=()=>{const rows=list.filter(s=>s.name.includes(search.value.trim()));if(sorted)rows.sort((a,b)=>a.name.localeCompare(b.name,'ar'));
  out.replaceChildren(...rows.map((s,i)=>el('div',{className:'row'},(i+1)+'. '+s.name,...live()?[btn('تعديل',async()=>{const name=prompt('اسم ولقب التلميذ',s.name);if(name){await api(path+'/students/'+s._id+y(),'PUT',{name});await again()}}),btn('حذف',async()=>{if(confirm('حذف التلميذ من القسم؟ ستُحذف علاماته لهذه السنة.')){await api(path+'/students/'+s._id+y(),'DELETE');await again()}})]:[])))};
 search.oninput=draw;
 const save=async()=>{const wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('التلاميذ',{views:[{rightToLeft:true}]});ws.addRow(['الاسم واللقب']);list.forEach(s=>ws.addRow([s.name]));ws.getColumn(1).width=32;download(await wb.xlsx.writeBuffer(),k.name+'.xlsx')};
 const boxes=past.map(p=>el('input',{type:'checkbox',value:p._id}));
 show(el('h2',{textContent:k.name+'، '+k.subject+' ('+list.length+')'}),
  ...live()?[btn('تعديل القسم',async()=>{const name=prompt('اسم القسم',k.name),subject=name&&prompt('المادة',k.subject);if(name&&subject){await api(path+y(),'PUT',{name,subject});Object.assign(k,{name,subject});await again()}}),
   el('label',{},'استيراد من Excel: ',file),box,btn('إضافة التلاميذ',async()=>{await api(path+'/students'+y(),'POST',{names:box.value.split('\n')});await again()}),
   ...past.length?[el('details',{},el('summary',{textContent:'تسجيل تلاميذ من سنوات سابقة'}),...past.map((p,i)=>el('label',{className:'row'},p.name+' ('+(p.cls||'قسم سابق')+')',boxes[i])),btn('تسجيل المحددين',async()=>{await api(path+'/carry'+y(),'POST',{ids:boxes.filter(b=>b.checked).map(b=>b.value)});await again()}))]:[]]:[],
  el('div',{className:'row'},search,btn('ترتيب أبجدي',()=>{sorted=!sorted;draw()}),btn('تصدير القائمة',save)),out);
 draw();
}
async function admin(){
 const [users,audit]=await Promise.all([api('/users'),api('/audit')]);
 show(el('h2',{textContent:'السنوات الدراسية'}),form([['2026/2027'],['البداية','date'],['النهاية','date']],'إنشاء سنة',async([name,start,end])=>{await api('/years','POST',{name,start,end});await loadYears();await admin()}),
  ...years.map(x=>el('div',{className:'row'},x.name,x.current?btn('إنهاء السنة',async()=>{if(confirm('إنهاء السنة؟ ستصير للقراءة فقط.')){await api('/years/'+x._id+'/close','PUT');await loadYears();await admin()}}):btn('جعلها الحالية',async()=>{await api('/years/'+x._id+'/current','PUT');await loadYears();await admin()}))),
  el('h2',{textContent:'الأساتذة'}),form([['الاسم'],['اسم المستخدم'],['كلمة المرور','password']],'إنشاء حساب',async([name,username,password])=>{await api('/users','POST',{name,username,password});await admin()}),
  ...users.filter(u=>u.role==='teacher').map(u=>el('div',{className:'row'},u.name,btn('كلمة مرور جديدة',async()=>{const password=prompt('كلمة المرور الجديدة (8 أحرف على الأقل)');if(password){await api('/users/'+u._id+'/password','PUT',{password});alert('تم التغيير')}}),btn(u.active?'تعطيل':'تفعيل',async()=>{await api('/users/'+u._id+'/active','PUT',{active:!u.active});await admin()}))),
  el('h2',{textContent:'النسخ الاحتياطي'}),el('p',{textContent:'الملف يحوي بيانات التلاميذ وكلمات المرور المشفرة، فاحفظه في مكان آمن.'}),
  btn('تنزيل نسخة احتياطية',async()=>download(JSON.stringify(await api('/backup')),'backup-'+today()+'.json')),
  el('h2',{textContent:'آخر العمليات الإدارية'}),...audit.map(a=>el('div',{className:'row'},el('span',{dir:'ltr',textContent:a.action}),new Date(a.at).toLocaleString('ar-DZ',{timeZone:'Africa/Algiers'}))));
}
async function loadYears(){years=await api('/years');$('#year').replaceChildren(...years.map(x=>el('option',{value:x._id,textContent:x.name,selected:x.current})));$('#archive').hidden=true}
async function start(){
 if(!token)return show(el('h2',{textContent:'تسجيل الدخول'}),form([['اسم المستخدم'],['كلمة المرور','password']],'دخول',async([username,password])=>{const d=await api('/login','POST',{username,password});token=sessionStorage.t=d.token;role=sessionStorage.r=d.user.role;await start()}));
 await loadYears();await api('/me').then(printHead);
 $('#nav').replaceChildren(btn('🏠 الرئيسية',home),role==='admin'?btn('⚙️ الإدارة',admin):btn('🏫 الأقسام',classes),btn('🗓️ جدول التوقيت',timetable),btn('📘 الدفتر اليومي',()=>journal()),btn('✋ الغياب',()=>attendance()),btn('🪑 مخطط الجلوس',classes),btn('🧮 الحاسبة',calculator),btn('📚 المذكرات',()=>memos()),btn('👤 بياناتي',profile),btn('خروج',()=>{sessionStorage.clear();location.reload()}));home();
}
$('#year').onchange=()=>{$('#archive').hidden=!!live();role==='admin'?admin():run(classes)};
$('#menu').onclick=()=>$('#nav').classList.toggle('closed');
$('#mode').onclick=()=>{localStorage.dark=document.body.classList.toggle('dark')?1:''};
if(localStorage.dark)document.body.classList.add('dark');
run(start);
