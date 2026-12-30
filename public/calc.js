function calculator(){
 math.import({ln:x=>math.log(x)},{override:true});
 const fr=math.create(math.all,{number:'Fraction'});
 const fn=src=>{const code=math.compile(src);code.evaluate({x:1.2345});return x=>{try{const v=code.evaluate({x});return typeof v==='number'?v:NaN}catch{return NaN}}};
 const inp=(value,label,size=8)=>el('input',{value,ariaLabel:label,title:label,size,dir:'ltr'});
 const expr=inp('sqrt(16)+2^3','عملية حسابية',30),ans=el('p',{dir:'ltr'});
 const f1=inp('x^2-4','f(x)',24),f2=inp('','g(x) اختياري',24),a=inp('-10','من'),b=inp('10','إلى'),at=inp('0','النقطة (أو inf أو -inf)'),out=el('div'),cv=el('canvas',{width:700,height:450});
 const compute=()=>{let t=String(math.format(math.evaluate(expr.value),{precision:12}));try{const q=fr.evaluate(expr.value);if(q.d!==undefined&&String(q.d)!=='1')t+=`  =  ${q.s<0?'-':''}${q.n}/${q.d}`}catch{}ans.textContent=t};
 let view={x0:-10,x1:10,cy:0},funcs=[],coord=el('p',{dir:'ltr'});
 const draw=()=>{const c=cv.getContext('2d'),W=cv.width,H=cv.height,s=W/(view.x1-view.x0),X=x=>(x-view.x0)*s,Y=y=>H/2-(y-view.cy)*s;
  c.fillStyle='#fff';c.fillRect(0,0,W,H);const step=10**Math.floor(Math.log10((view.x1-view.x0)/2));c.font='11px sans-serif';
  const line=(p,q,r,t,col)=>{c.strokeStyle=col;c.beginPath();c.moveTo(p,q);c.lineTo(r,t);c.stroke()};
  for(let x=Math.ceil(view.x0/step)*step;x<=view.x1;x+=step){line(X(x),0,X(x),H,'#ddd');c.fillStyle='#555';c.fillText(+x.toPrecision(6),X(x)+2,Math.min(H-3,Math.max(10,Y(0)-3)))}
  const y0=view.cy-H/2/s;for(let y=Math.ceil(y0/step)*step;y<=view.cy+H/2/s;y+=step){line(0,Y(y),W,Y(y),'#ddd');c.fillText(+y.toPrecision(6),Math.min(W-30,Math.max(2,X(0)+3)),Y(y)-2)}
  line(0,Y(0),W,Y(0),'#000');line(X(0),0,X(0),H,'#000');
  funcs.forEach((f,i)=>{c.strokeStyle=['#1248b5','#c0392b'][i];c.lineWidth=2;c.beginPath();let pen=false,last=0;
   for(let p=0;p<=W;p++){const y=Y(f(view.x0+p/s));if(!Number.isFinite(y)||(pen&&Math.abs(y-last)>H)){pen=false;continue}pen?c.lineTo(p,y):c.moveTo(p,y);pen=true;last=y}c.stroke();c.lineWidth=1})};
 const zoom=k=>{const m=(view.x0+view.x1)/2,h=(view.x1-view.x0)*k/2;view.x0=m-h;view.x1=m+h;draw()};
 let drag=null;cv.style.cssText='width:100%;max-width:700px;touch-action:none;border:1px solid var(--gold)';
 cv.onpointerdown=e=>{drag=e;cv.setPointerCapture(e.pointerId)};cv.onpointerup=()=>drag=null;
 cv.onpointermove=e=>{const k=(view.x1-view.x0)/cv.clientWidth;coord.textContent=`x = ${(view.x0+e.offsetX*k).toFixed(3)} ، y = ${(view.cy-(e.offsetY-cv.clientHeight/2)*k).toFixed(3)}`;
  if(drag){const dx=(e.clientX-drag.clientX)*k;view.x0-=dx;view.x1-=dx;view.cy+=(e.clientY-drag.clientY)*k;drag=e;draw()}};
 const study=()=>{const lo=math.evaluate(a.value),hi=math.evaluate(b.value);if(!(lo<hi))throw Error('المجال غير صالح');
  const f=fn(f1.value),g=f2.value.trim()?fn(f2.value):null;funcs=g?[f,g]:[f];view={x0:lo,x1:hi,cy:0};draw();
  const lines=[],p=t=>lines.push(el('p',{textContent:t})),iv=s=>`]${num.R(s.from)} ; ${num.R(s.to)}[`,list=v=>v.length?v.join(' ; '):'لم يُعثر على شيء';
  p('النتائج عددية تقريبية داخل المجال المختار، وقد تفوتها نقاط متقاربة جداً.');
  p('حلول f(x)=0: '+list(num.roots(f,lo,hi)));
  const sg=num.signs(f,lo,hi),word={1:'f>0',[-1]:'f<0',0:'f=0',null:'غير معرفة'};p('إشارة f (لحل المتراجحات): '+sg.map(s=>`${iv(s)}: ${word[s.sign]}`).join(' ، '));
  try{const d=math.derivative(f1.value,'x'),df=fn(d.toString()),v=num.signs(df,lo,hi);p("f'(x) = "+d.toString());
   const dir={1:'متزايدة',[-1]:'متناقصة',0:'ثابتة',null:'غير معرفة'};p('التغيرات: '+v.map(s=>`${iv(s)}: ${dir[s.sign]}`).join(' ، '));
   p('القيم القصوى المحلية: '+list(v.slice(1).flatMap((s,i)=>s.sign*v[i].sign<0&&Number.isFinite(f(s.from))?[`${v[i].sign>0?'عظمى':'صغرى'} (${s.from} ; ${num.R(f(s.from))})`]:[])))}catch{p('تعذر الاشتقاق الرمزي لهذه العبارة.')}
  if(g)p('نقاط التقاطع: '+list(num.roots(x=>f(x)-g(x),lo,hi).map(x=>`(${x} ; ${num.R(f(x))})`)));
  const I=num.integral(f,lo,hi);p('التكامل على المجال: '+(I??'لم يتقارب الحساب'));
  const x=/^-?inf$/.test(at.value)?(at.value[0]==='-'?-Infinity:Infinity):math.evaluate(at.value),fmt=v=>v===null?'تعذر الحسم':v;
  p(Math.abs(x)===Infinity?`تقدير النهاية عند ${at.value}: ${fmt(num.side(f,x,0))}`:`تقدير النهاية عند ${x}: من اليسار ${fmt(num.side(f,x,-1))} ، من اليمين ${fmt(num.side(f,x,1))}`);
  const rows=Array.from({length:11},(_,i)=>num.R(lo+i*(hi-lo)/10));
  lines.push(el('div',{className:'scroll',dir:'ltr'},el('table',{},el('tr',{},el('th',{textContent:'x'}),...rows.map(v=>el('td',{textContent:v}))),el('tr',{},el('th',{textContent:'f(x)'}),...rows.map(v=>el('td',{textContent:Number.isFinite(f(v))?num.R(f(v)):'-'}))))));
  out.replaceChildren(...lines)};
 show(el('h2',{textContent:'الآلة الحاسبة العلمية'}),el('div',{className:'row'},expr,btn('احسب',compute),ans),el('p',{textContent:'الزوايا بالراديان. الدوال: sqrt, abs, ln, log10, sin, cos, tan, exp, pi.'}),
  el('h3',{textContent:'دراسة دالة'}),el('div',{className:'row'},'f(x)',f1,'g(x)',f2,'المجال',a,b,'النهاية عند',at,btn('ادرس وارسم',study)),
  el('div',{className:'row'},btn('تكبير',()=>zoom(.5)),btn('تصغير',()=>zoom(2)),coord),cv,out);
 draw();
}
