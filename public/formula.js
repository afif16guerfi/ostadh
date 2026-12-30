// مفسّر آمن للمعادلة (دون eval): cc f t k1..k5 والأرقام و + - * / ( )
(function(g){
function evalFormula(src,env){
 const s=String(src).replace(/\s+/g,'').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
 if(!s||s.length>200)throw Error('معادلة غير صالحة');
 const tk=s.match(/cc|k[1-5]|f|t|\d+(\.\d+)?|[-+*\/()]|./g);let i=0;
 const bad=()=>{throw Error('معادلة غير صالحة')};
 const factor=()=>{const x=tk[i++];if(x==='-')return-factor();if(x==='('){const v=expr();if(tk[i++]!==')')bad();return v}
  if(/^\d/.test(x||''))return+x;return Object.hasOwn(env,x)?env[x]:bad()};
 const term=()=>{let v=factor();while(tk[i]==='*'||tk[i]==='/'){v=tk[i++]==='*'?v*factor():v/factor()}return v};
 const expr=()=>{let v=term();while(tk[i]==='+'||tk[i]==='-'){v=tk[i++]==='+'?v+term():v-term()}return v};
 const r=expr();if(i<tk.length)bad();return r}
g.evalFormula=evalFormula;
})(typeof module==='object'?module.exports:window);
