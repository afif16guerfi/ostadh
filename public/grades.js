// نفس قواعد المشروع السابق: المجموع = 5 عناصر (4 نقاط لكل منها)، المعدل = (المجموع + الفرض + 2×الاختبار) / 4
const CATS=['الاستجواب 01','الاستجواب 02','الوظائف','الكراس','المشاركة والسلوك'];
const r2=v=>Math.round(+(v*100).toPrecision(12))/100;
const num=v=>v===''||v==null?null:Number(String(v).replace(',','.'));
const FDEF='(cc+f+t*2)/4';
function calc({cc,f,t},formula=FDEF){
 const v=cc.map(num).filter(x=>x!=null),sum=v.length?r2(v.reduce((a,b)=>a+b,0)):null;f=num(f);t=num(t);
 const av=sum==null&&f==null&&t==null?null:average();
 return{sum,av};
 function average(){const env={cc:sum??0,f:f??0,t:t??0};cc.forEach((x,i)=>env['k'+(i+1)]=num(x)??0);const r=evalFormula(formula,env);return Number.isFinite(r)?r2(r):null}
}
async function grades(k,term){
 const path='/classes/'+k._id,list=await api(path+'/students'+y()),edit=live();
 const stats=el('p'),rows=[];
 const refresh=()=>{
  const av=rows.map(r=>r.av).filter(v=>v!=null);
  rows.forEach(r=>r.rank.textContent=r.av==null?'':1+av.filter(v=>v>r.av).length);
  stats.textContent=av.length?`معدل القسم: ${r2(av.reduce((a,b)=>a+b,0)/av.length)}، أعلى معدل: ${Math.max(...av)}، أدنى معدل: ${Math.min(...av)}، الناجحون: ${av.filter(v=>v>=10).length} من ${av.length}`:'لا توجد علامات بعد.';
 };
 const body=list.map(s=>{
  const g=s.g?.['t'+term]||{cc:Array(5).fill(null),f:null,t:null};
  const inputs=[...g.cc,g.f,g.t].map((v,i)=>el('input',{value:v??'',size:3,inputMode:'decimal',disabled:!edit,ariaLabel:s.name+' '+([...CATS,'الفرض','الاختبار'][i])}));
  const sum=el('td'),av=el('td'),rank=el('td'),state=el('td'),row={rank,name:s.name,inputs};
  const update=()=>{const v=inputs.map(x=>x.value),r=calc({cc:v.slice(0,5),f:v[5],t:v[6]},k.formula||FDEF);sum.textContent=r.sum??'';av.textContent=r.av??'';row.av=r.av;row.sum=r.sum};
  let queue=Promise.resolve();
  inputs.forEach(x=>x.onchange=()=>{update();refresh();const v=inputs.map(x=>x.value);state.textContent='…';
   queue=queue.then(()=>api(path+'/grades/'+s._id+y(),'PUT',{term,cc:v.slice(0,5),f:v[5],t:v[6]})).then(()=>state.textContent='✓',e=>{state.textContent='لم تُحفظ';alert(e.message)})});
  update();rows.push(row);
  return el('tr',{},el('td',{textContent:s.name}),...inputs.map(x=>el('td',{},x)),sum,av,rank,state);
 });
 const fx=el('input',{value:k.formula||FDEF,dir:'ltr',size:24,disabled:!edit,ariaLabel:'معادلة المعدل'});
 const saveFormula=async()=>{await api(path+'/formula'+y(),'PUT',{formula:fx.value});k.formula=fx.value;await grades(k,term)};
 const exportXlsx=async()=>{const wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('الفصل '+term,{views:[{rightToLeft:true}]});
  ws.addRow(['التلميذ',...CATS,'الفرض','الاختبار','المجموع','المعدل','الرتبة']).font={bold:true};
  rows.forEach(r=>ws.addRow([r.name,...r.inputs.map(x=>num(x.value)),r.sum,r.av,+r.rank.textContent||null]));
  ws.columns.forEach((col,i)=>col.width=i?14:28);
  download(await wb.xlsx.writeBuffer(),`${k.name}-الفصل-${term}.xlsx`)};
 const exportCsv=()=>{
  const cell=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'};
  const data=[['التلميذ',...CATS,'الفرض','الاختبار','المجموع','المعدل','الرتبة'],...rows.map(r=>[r.name,...r.inputs.map(x=>x.value),r.sum,r.av,r.rank.textContent])];
  el('a',{href:URL.createObjectURL(new Blob(['\ufeff'+data.map(r=>r.map(cell).join(';')).join('\r\n')],{type:'text/csv'})),download:`${k.name}-الفصل-${term}.csv`}).click();
 };
 show(el('h2',{textContent:`دفتر التنقيط: ${k.name}`}),
  el('div',{className:'row'},...[1,2,3].map(n=>btn('الفصل '+n+(n===term?' ✓':''),()=>grades(k,n))),btn('تصدير Excel',exportXlsx),btn('تصدير CSV',exportCsv),btn('طباعة / PDF',()=>print())),
  el('div',{className:'row'},'معادلة المعدل (cc, f, t, k1…k5):',fx,...edit?[btn('حفظ المعادلة',saveFormula)]:[]),
  el('div',{className:'scroll'},el('table',{},el('tr',{},...['التلميذ',...CATS,'الفرض','الاختبار','المجموع /20','المعدل','الرتبة','الحفظ'].map(t=>el('th',{textContent:t}))),...body)),stats);
 refresh();
}
function download(data,name){el('a',{href:URL.createObjectURL(new Blob([data])),download:name}).click()}
// يقرأ عمودي «اللقب» و«الاسم»، أو العمود الأول إن لم يوجد عنوان
async function readNames(file){
 const wb=new ExcelJS.Workbook();await wb.xlsx.load(await file.arrayBuffer());
 const rows=[];wb.worksheets[0].eachRow(r=>rows.push(Array.from({length:r.cellCount},(_,i)=>r.getCell(i+1).text.trim())));
 const h=rows.findIndex(r=>r.some(v=>/اللقب|الاسم/.test(v)));
 const cols=h<0?[0]:['اللقب','الاسم'].map(w=>rows[h].findIndex(v=>v.includes(w))).filter(i=>i>=0);
 return rows.slice(h+1).map(r=>[...new Set(cols)].map(i=>r[i]||'').join(' ').trim()).filter(Boolean);
}
