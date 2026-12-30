// حسابات عددية تقريبية: لا تُعرض نتيجة لم تتقارب
(function(g){
const N=2000,EPS=1e-7;
const R=v=>{const r=Number(v.toFixed(6));return Object.is(r,-0)?0:r};
function roots(f,a,b){const out=[],h=(b-a)/N,add=x=>{if(!out.some(r=>Math.abs(r-x)<h*2))out.push(x)};
 for(let i=0;i<=N;i++){let l=a+i*h,r=l+h,u=f(l),v=f(r),w=f(l-h);
  if(Math.abs(u)<EPS){add(l);continue}
  if(u*v<0&&i<N){for(let k=0;k<80;k++){const m=(l+r)/2,y=f(m);if(u*y<=0)r=m;else{l=m;u=y}}if(Math.abs(f(l))<1e-4)add(l);continue}
  // جذر مضاعف: أصغر قيمة مطلقة دون تغيير الإشارة
  if(i>0&&i<N&&Math.abs(u)<Math.abs(v)&&Math.abs(u)<Math.abs(w)&&u*v>0&&u*w>0){let p=l-h,q=r;for(let k=0;k<100;k++){const m=p+(q-p)/3,n=q-(q-p)/3;Math.abs(f(m))<Math.abs(f(n))?q=n:p=m}if(Math.abs(f(p))<EPS)add(p)}}
 return out.map(R)}
// نقاط تقسيم المجال: الجذور ونقاط عدم التعريف
function cuts(f,a,b){const h=(b-a)/N,p=[a,b,...roots(f,a,b)];let prev=Number.isFinite(f(a));
 for(let i=1;i<=N;i++){const x=a+i*h,ok=Number.isFinite(f(x));
  if(ok!==prev){let l=x-h,r=x;for(let k=0;k<60;k++){const m=(l+r)/2;Number.isFinite(f(m))===prev?l=m:r=m}p.push(R(l));prev=ok}
  else if(ok){const u=f(x-h),v=f(x),m=f(x-h/2);if(u*v<0&&Math.abs(m)>Math.max(Math.abs(u),Math.abs(v)))p.push(R(x-h/2))}}
 return p.sort((x,y)=>x-y).filter((x,i,s)=>!i||x-s[i-1]>h)}
function signs(f,a,b){const p=cuts(f,a,b);return p.slice(1).map((q,i)=>{const y=f((p[i]+q)/2);return{from:p[i],to:q,sign:!Number.isFinite(y)?null:Math.abs(y)<EPS?0:Math.sign(y)}})}
function integral(f,a,b){const s=n=>{const h=(b-a)/n;let t=f(a)+f(b);for(let i=1;i<n;i++)t+=f(a+i*h)*(i%2?4:2);return t*h/3};
 const u=s(2000),v=s(4000);return Number.isFinite(v)&&Math.abs(u-v)<1e-6*Math.max(1,Math.abs(v))?R(v):null}
function side(f,a,dir){const v=[3,4,5,6,7].map(k=>f(Math.abs(a)===Infinity?Math.sign(a)*10**k:a+dir*10**-k));
 const [x,y,z]=v.slice(-3);if([x,y,z].some(Number.isNaN))return null;
 if(Math.abs(z-y)<1e-4*Math.max(1,Math.abs(z))&&Math.abs(z-y)<=Math.abs(y-x)+1e-9)return Math.abs(z)<1e-4?0:R(z);
 return Math.abs(z)>Math.abs(y)*5&&Math.abs(y)>Math.abs(x)*5&&Math.sign(y)===Math.sign(z)?Math.sign(z)*Infinity:null}
g.num={roots,signs,integral,side,R};
})(typeof module==='object'?module.exports:window);
