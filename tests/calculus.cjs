const vm=require('vm'),fs=require('fs');
for(const name of ['limits','derivatives','integrals']){
 const html=fs.readFileSync(name+'.html','utf8');
 const sandbox=vm.createContext({console,window:{},document:{querySelector(){return {addEventListener(){}}},querySelectorAll(){return []}}});
 for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){
   if(m[1].match(/TopicPicker.start|Studio.sidebar/))continue;
   new vm.Script(m[1],{filename:name}).runInContext(sandbox);
 }
 // Одинаковый набор для регрессий, без внешних зависимостей.
 vm.runInContext('let seed = 123457; Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)',sandbox);
 sandbox.document.body={dataset:{topic:name}};
 vm.runInContext(fs.readFileSync('assets/topic-picker.js','utf8'),sandbox);
 const out=vm.runInContext('('+ (name=>{
  let count=0;
  const issues=[],fail=(t,i,m,P)=>issues.push([t,i,m,P.f||P.y||P.q,P.ans]);
  for(const topic of TOPICS){
    const questions=new Set(topic.probs.map(p=>p.q));
    const targets=new Set(topic.probs.filter(p=>p.original).map(p=>p.lab));
    if(targets.size<2)throw Error('Повтор цели '+topic.title);
    const nums=topic.probs.filter(p=>['lim','num','def'].includes(p.type));
    for(const [i,p] of nums.entries())for(const q of nums.slice(0,i)){
      if(checkAnswer(p,q.ans))throw Error('Одинаковый ответ '+topic.title+' '+p.ans);
    }
    if(topic.probs.length<10 || questions.size!==topic.probs.length || questions.has(undefined))
      throw Error('Проверь число задач и уникальность условий в теме '+topic.title);
  }
  TOPICS.forEach((T,t)=>T.probs.flatMap(p=>p.original?[p,p.original]:[p]).forEach((P,i)=>{
    if(!P.original)count++;
    try{
     if(P.type==='choice'){if(!P.opts[P.ans])fail(t,i,'choice',P);return}
     if(P.ans!=null&&!checkAnswer(P,String(P.ans)))fail(t,i,'own answer fails',P);
     if(P.type==='lim'){
      const r=LIM.solve(P.f,P.a),v=parseAnswer(P.ans).v;
      if(!r.L||!(r.L.k==='fin'?Math.abs(v-r.L.v)<1e-6: r.L.k==='pinf'?v===Infinity:r.L.k==='minf'?v===-Infinity:false))fail(t,i,'lim auto '+JSON.stringify([r.L?.k,r.L?.v]),P);
     }
     if(P.y&&P.type==='expr'){
      let y=DX.parse(P.y);for(let n=0;n<(P.n||1);n++)y=DX.deriv(y);
      if(!checkAnswer(P,DX.R(y,'text')))fail(t,i,'auto diff '+DX.R(y,'text'),P)
     }
     if(P.type==='int'||P.type==='def'){
       const r=P.type==='int'?INT.integrate(P.f):INT.definite(P.f,P.a,P.b);
       if(!r.ok||r.verified===false)fail(t,i,'integral auto '+r.ok+' '+r.verified,P);
       if(P.type==='def'&&r.ok&&Math.abs(r.L.v-DX.ev(DX.parse(P.ans),{}))>1e-6)fail(t,i,'def auto '+r.L.v,P)
     }
     if(P.y||['int','def','lim'].includes(P.type))autoSteps(P);
    }catch(e){fail(t,i,e.message,P)}
  }));
  const failures=[];
  for(let level=1;level<=3;level++){
    const g=state.gen;
    Object.assign(g,{lvl:level,cur:null,topic:undefined});
    for(let i=0;i<24;i++){
      g.cur=TopicPicker.pick();
      if(!!g.cur.inverse!==(i%2===1))throw Error('Чередование в генераторе');
      if(g.cur.inverse&&(!checkAnswer(g.cur,g.cur.ans)||checkAnswer(g.cur,String(+g.cur.ans+1))))throw Error(g.cur.q);
    }
  }
  TOPICS.forEach((T,t)=>{
    const g=state.gen;
    Object.assign(g,{topic:t,queue:[],cur:null});
    const seen=new Set(T.probs.map(()=>TopicPicker.pick().q));
    if(seen.size!==T.probs.length)throw Error('Повтор в генераторе '+T.title);
  });
  for(let level=1;level<=3;level++)for(let i=0;i<100;i++){
   let g;try{
    g=makeGen(level);
    if(name==='derivatives'){DX.explain(g.N);if(!DX.sameFn(g.D,DX.parse(DX.R(g.D,'text'))))throw Error('deriv output')}
    if(name==='limits'){if(!g.res.steps.length)throw Error('limit steps')}
    if(name==='integrals'){if(g.def&&!g.res.anti?.items?.[0])throw Error('def hint'); if(!g.def&&!INT.sameLoose(DX.deriv(g.res.F),DX.parse(g.f)))throw Error('anti output')}
   }catch(e){failures.push([g?.src||g?.f,e.message])}
  }
  return {issues,count,failures};
 }).toString()+')("'+name+'")',sandbox,{timeout:70000});
 
 console.log(name, out.count, 'заданий и 300 случайных вариантов');
 if(out.issues.length||out.failures.length){
   console.error(out.issues,out.failures);
   process.exitCode=1;
 }
}
