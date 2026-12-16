const Practice = (() => {
  // Позиция — часть сохранённого прогресса. 0 — разбор, 1–3 — исходные задания.
  const variants = [[2,3,4],[3,4,5],[4,2,3],[5,5,2],[6,7,8],[7,9,6],[8,6,9]];
  const followUps = [[2,3],[4,2],[3,5],[5,6]];
  const count = variants.length-1 + followUps.length;
  const numbers = Array.from({length:count},(_,i)=>i+1);
  function fixed(l,n) {
    return n<variants.length ? l.task(...variants[n]) : l.challenge(...followUps[n-variants.length]);
  }
  function generate(lessons,level,last){
    const pick=a=>a[Math.floor(Math.random()*a.length)];
    const l=pick(lessons.length>1?lessons.filter(item=>item!==last?.lesson):lessons);
    const numbers=[[2,3,4],[2,3,4,5,6],[4,5,6,7,8,9]][level];
    for(let i=0;i<16;i++){
      const task=level>0 && Math.random()<0.4
        ? l.challenge(pick(numbers),pick(numbers))
        : l.task(pick(numbers),pick(numbers),pick(numbers));
      if(task.question!==last?.question) return {...task,lesson:l};
    }
    return {...variants.map(p=>l.task(...p)).find(t=>t.question!==last.question),lesson:l};
  }
  function parse(raw){
    const parts=raw.trim().replaceAll('−','-').replaceAll(',','.').split('/');
    if(parts.length>2||parts.some(s=>!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s.trim())))return NaN;
    const [a,b=1]=parts.map(Number);
    return b!==0&&Number.isFinite(b)?a/b:NaN;
  }
  function matches(x,y){
    return Number.isFinite(x)&&Math.abs(x-y)<=1e-9+Math.min(0.00005,Math.abs(y)*0.0005);
  }
  function display(x){
    if(Number.isInteger(x))return String(x);
    for(let d=2;d<=131072;d++){
      const n=Math.round(x*d);
      if(Math.abs(n-x*d)<1e-8)return n+'/'+d;
    }
    return String(+x.toPrecision(10)).replace('.',',');
  }
  return {count,numbers,fixed,generate,parse,matches,display};
})();
if(typeof module!=='undefined')module.exports=Practice;
