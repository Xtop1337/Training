/* Дополнение к генераторам исходных трёх тренажёров. */
const TopicPicker=(()=>{
  const g=state.gen;
  function pick(){
    if(g.topic===undefined){
      let next=makeGen(g.lvl);
      for(let i=0;i<6&&next.q===g.cur?.q;i++)next=makeGen(g.lvl);
      return next;
    }
    const probs=TOPICS[g.topic].probs;
    if(!g.queue.length){
      g.queue=probs.map((_,i)=>i);
      for(let i=g.queue.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [g.queue[i],g.queue[j]]=[g.queue[j],g.queue[i]];
      }
      if(g.queue.at(-1)===g.index&&g.queue.length>1)g.queue.unshift(g.queue.pop());
    }
    g.index=g.queue.pop();
    return probs[g.index];
  }
  function choose(t){
    Object.assign(g,{topic:t,queue:[],index:null,cur:null});
    openMode('gen');
  }
  function setup(){
    const label=document.createElement('label');
    label.className='topic-picker';
    label.innerHTML=`Выбери режим или тему
      <select><option value="">Генератор · все уровни</option>
      <optgroup label="Практика без повторов">${TOPICS.map((t,i)=>
        `<option value="${i}">${i+1}. ${t.title.replace(/<[^>]+>/g,'')}</option>`).join('')}</optgroup></select>`;
    const select=label.querySelector('select');
    select.value=g.topic??'';
    select.onchange=()=>choose(select.value===''?undefined:+select.value);
    main.querySelector('h2').after(label);
    if(g.topic===undefined)return false;
    const t=g.topic,i=g.index;
    $('#lv').parentElement.hidden=true;
    main.querySelector('.lect').textContent='Практика по теме';
    const title=`Задача ${TOPICS[t].probs.length-g.queue.length} из ${TOPICS[t].probs.length} · без повторов за круг`;
    renderProblem($('#card'),g.cur,{label:title,onResult:ok=>{
      if(ok){done[key(t,i)]=true;save();renderNav()}
    }});
    $('#nx').onclick=()=>{g.cur=pick();renderGen()};
    if(!g.queue.length)$('#nx').textContent='Новый круг';
    return true;
  }
  function action(){
    const b=document.createElement('button');
    b.className='btn ghost';
    b.textContent='Перемешать задачи темы';
    b.onclick=()=>choose(state.t);
    $('#body').append(b);
  }
  function start(){
    const params=new URLSearchParams(location.search);
    const n=Number(params.get('topic'));
    if(Number.isInteger(n)&&TOPICS[n])state.t=n;
    if(params.get('mode')==='gen'){
      state.mode='gen';
      if(params.has('topic')&&Number.isInteger(n)&&TOPICS[n])Object.assign(g,{topic:n,queue:[]});
    }
    render();
  }
  return {pick,setup,action,start};
})();
