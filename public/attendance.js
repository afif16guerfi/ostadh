async function attendance(date=today(),slotId=''){
 if(!$('#year').value)return show('لا توجد سنة دراسية بعد.');
 const [slots,cls,logs,recs]=await Promise.all(['slots','classes','logs','attendance'].map(p=>api('/'+p+y())));
 const now=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Algiers',hour:'2-digit',minute:'2-digit'}).format(new Date());
 const list=slots.filter(s=>s.day===new Date(date).getUTCDay());
 const slot=list.find(s=>s._id===slotId)||(date===today()&&list.find(s=>s.start<=now&&now<s.end))||list[0];
 const d=el('input',{type:'date',value:date,max:today(),onchange:e=>run(()=>attendance(e.target.value))});
 const form=[el('h2',{textContent:'تسجيل الغياب'})];
 if(!slot)form.push(el('div',{className:'row'},d,'لا توجد حصص مبرمجة في هذا اليوم.'));
 else{
  const name=s=>{const k=cls.find(x=>x._id===s.cid);return`${s.start} - ${s.end}، ${k?.name}، ${k?.subject}`};
  const sel=pick(list.map(s=>[s._id,name(s)]),slot._id,'الحصة');sel.onchange=()=>run(()=>attendance(date,sel.value));
  const students=await api('/classes/'+slot.cid+'/students'+y()),old=recs.find(r=>r.date===date&&r.slot===slot._id);
  const boxes=students.map(s=>el('input',{type:'checkbox',value:s._id,disabled:!live(),checked:!!old?.roster.find(r=>r.eid===s._id)?.absent}));
  const off=logs.some(l=>l.date===date&&l.slot===slot._id&&l.status!=='done');
  form.push(el('div',{className:'row'},d,sel,old?'مسجلة، ويمكن تصحيحها':'لم تُسجل بعد'),
   ...off?[el('p',{textContent:'هذه الحصة ملغاة أو غير منجزة في الدفتر اليومي.'})]:[...students.map((s,i)=>el('label',{className:'row'},s.name,boxes[i])),
   ...live()?[btn('حفظ (المحدد غائب)',async()=>{await api('/attendance'+y(),'PUT',{date,slot:slot._id,absent:boxes.filter(b=>b.checked).map(b=>b.value)});await attendance(date,slot._id)})]:[]]);
 }
 // الإحصائيات: الحصص المسجلة فعلاً، دون الملغاة وغير المنجزة
 const held=recs.filter(r=>!logs.some(l=>l.date===r.date&&l.slot===r.slot&&l.status!=='done'));
 const from=el('input',{type:'date',title:'من'}),to=el('input',{type:'date',title:'إلى'}),cid=pick(cls.map(k=>[k._id,k.name+'، '+k.subject]),slot?.cid,'القسم'),out=el('div',{className:'scroll'});
 const pct=(a,n)=>n?(a*100/n).toFixed(1)+'%':'-';
 const table=(head,rows)=>el('table',{},el('tr',{},...head.map(t=>el('th',{textContent:t}))),...rows.map(r=>el('tr',{},...r.map(t=>el('td',{textContent:t})))));
 const stats=()=>{
  const st=new Map(),months=new Map();
  for(const r of held.filter(r=>r.cid===cid.value&&(!from.value||r.date>=from.value)&&(!to.value||r.date<=to.value))){
   const m=months.get(r.date.slice(0,7))||{a:0,n:0};months.set(r.date.slice(0,7),m);
   for(const p of r.roster){const s=st.get(p.eid)||{name:p.name,n:0,dates:[]};st.set(p.eid,s);s.n++;m.n++;if(p.absent){s.dates.push(`${r.date} ${r.start} (${r.subject})`);m.a++}}
  }
  const all=[...months.values()].reduce((x,m)=>({a:x.a+m.a,n:x.n+m.n}),{a:0,n:0});
  out.replaceChildren(el('p',{textContent:'نسبة غياب القسم: '+pct(all.a,all.n)}),
   table(['التلميذ','الغيابات','الحصص','النسبة','تواريخ الغياب والمادة'],[...st.values()].map(s=>[s.name,s.dates.length,s.n,pct(s.dates.length,s.n),s.dates.join('، ')])),
   table(['الشهر','الغيابات','النسبة'],[...months].map(([k,m])=>[k,m.a,pct(m.a,m.n)])));
 };
 cid.onchange=from.onchange=to.onchange=stats;
 show(...form,el('h3',{textContent:'الإحصائيات'}),el('div',{className:'row'},cid,'من',from,'إلى',to,btn('طباعة / PDF',()=>print())),out);
 stats();
}
