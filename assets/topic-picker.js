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
  function score(finish=false){Studio.score(g.solved,g.streak,finish)}
  function setup(){
    const bank=g.topic!==undefined;
    const options='<option value="">Случайные задачи</option><optgroup label="По темам курса">'+
      TOPICS.map((t,i)=>`<option value="${i}">${i+1}. ${t.title.replace(/<[^>]+>/g,'')}</option>`).join('')+'</optgroup>';
    Studio.setup({node:$('#runControls'),options,selected:g.topic??'',level:g.lvl-1,
      setLevel:bank?null:n=>{g.lvl=n+1;g.cur=pick();renderGen()},
      setTopic:t=>choose(t===''?undefined:+t),
      solved:()=>g.solved,streak:reset=>reset?(g.streak=0):g.streak,
      modeText:bank?'Задачи этой темы идут без повторов до конца круга.':'Новые условия на каждом уровне. В серию идут ответы с первой попытки без просмотра решения.'});
    if(!bank)return false;
    const t=g.topic,i=g.index;
    main.querySelector('.lect').textContent='Практика по теме';
    const title=`Задача ${TOPICS[t].probs.length-g.queue.length} из ${TOPICS[t].probs.length} · ${TOPICS[t].title}`;
    let tried=false,finished=false;
    renderProblem($('#card'),g.cur,{label:title,onResult:ok=>{
      if(finished)return;
      if(!ok){tried=true;g.streak=0;score();return}
      finished=true;
      g.solved++;
      g.streak=tried?0:g.streak+1;
      score(true);
      done[key(t,i)]=true;save();renderNav();
      $('#card').querySelectorAll('input.ans,#chk,[data-c]').forEach(b=>b.disabled=true);
    }});
    for(const id of ['#solB','#autoB'])$(id)?.addEventListener('click',()=>{
      if(!finished){tried=true;g.streak=0;score()}
    });
    $('#nx').onclick=()=>{g.cur=pick();renderGen()};
    if(!g.queue.length)$('#nx').textContent='Новый круг';
    return true;
  }

  // Поясняем, почему выбран метод, и предлагаем способ проверки.
  function method(p){
    const type=document.body.dataset.topic;
    let why='',verify='';
    if(type==='derivatives'){
      const tree=p.N||DX.parse(p.y);
      why=({
        add:'Сумму можно разобрать по частям. Найди производную каждого слагаемого, сохраняя его знак. Постоянные исчезнут.',
        div:'Обозначь числитель через u, знаменатель через v. Вверху должно быть u′v − uv′, внизу v². Проверь точки, где v = 0.',
        mul:'В каждом слагаемом дифференцируется один множитель. Для двух функций это u′v + uv′. Постоянный коэффициент можно вынести.',
        pow:'Посмотри, где стоит переменная. При постоянном показателе n получится n·uⁿ⁻¹·u′. Для положительного переменного основания и переменного показателя запиши степень через exp(v ln u).'
      })[tree.t]||'Определи внешнюю функцию и обозначь её аргумент через u. Для f(u(x)) возьми f′(u), затем умножь на u′. Повтори для внутренних звеньев.';
      verify='Сохрани область определения исходной функции. Для численной проверки первой производной сравни ответ с (f(x+h) − f(x−h))/(2h) при малом h внутри этой области.';
    }else if(type==='limits'){
      const src=p.f||'';
      why=p.res?.split?'Подходы слева и справа дали разные результаты. Двусторонний предел существует только при совпадении односторонних.':
        /sqrt/.test(src)?'При разности корней попробуй умножить на сопряжённое. Произведение (√u − √v)(√u + √v) превращается в u − v. После этого ищи общий множитель.':
        /inf|∞/.test(p.a)?'Сравни скорость роста выражений. Для отношения многочленов вынеси старшие степени. Для степени с основанием, стремящимся к 1, исследуй логарифм выражения.':
        /sin|cos|tg/.test(src)?'Сначала посмотри, к чему стремится аргумент. При u → 0 в радианах sin u ∼ u, tg u ∼ u, 1 − cos u ∼ u²/2. При вычитании близких величин может потребоваться следующий член ряда.':
        'Подставь предельное значение. Если получились 0/0 или ∞/∞, это только тип неопределённости. Преобразуй дробь и лишь после этого снова подставляй значение.';
      verify='Сравни значения функции в нескольких точках всё ближе к заданной. Для одностороннего предела бери точки с нужной стороны. Численная проверка помогает заметить ошибку, но сама по себе не доказывает предел.';
    }else{
      const definite=p.def||p.type==='def';
      why=definite?'Выбери первообразную F. На отрезке без разрывов подставь верхнюю границу, затем вычти значение на нижней. При бесконечной границе или разрыве сначала перейди к пределу.':
        'Ищи табличную форму и её внутреннюю производную. Если видишь f(g(x))·g′(x), положи u = g(x). Для произведения с многочленом проверь, упрощается ли задача после ∫u dv = uv − ∫v du.';
      verify=definite?'При смене границ знак меняется. Если функция неотрицательна на всём промежутке и нижняя граница меньше верхней, ответ не может быть отрицательным.':
        'Продифференцируй полученную первообразную. На интервале определения должна вернуться подынтегральная функция. Добавь + C, так как производная любой константы равна нулю.';
    }
    return `<div class="why"><strong>Как выбрать метод</strong><p>${why}</p><details><summary>Как проверить ответ</summary><p>${verify}</p></details></div>`;
  }
  function explain(p,compute){
    let output;
    try{output=compute()}catch{output=''}
    if(!output||output.includes('не получилось'))output=`<ol>${p.sol.map(s=>`<li>${s}</li>`).join('')}</ol>`;
    const result=p.ans?`<div class="answer">Ответ &nbsp; ${DX.R(DX.parse(p.ans))}${p.type==='int'?' + C':''}</div>`:'';
    return method(p)+output+result;
  }
  function updateMode(){
    const topic=g.topic===undefined?'':'&topic='+g.topic;
    history.replaceState(null,'',state.mode==='gen'?'?mode=gen'+topic:location.pathname);
  }
  function action(){
    const task=state.tab==='prac'?'&task='+(state.i+1):state.tab==='ex'?'&mode=example':'';
    history.replaceState(null,'','?topic='+state.t+task);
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
    if(params.get('mode')==='example')state.tab='ex';
    const task=Number(params.get('task'));
    if(Number.isInteger(task)&&TOPICS[state.t].probs[task-1]){
      state.tab='prac';
      state.i=task-1;
    }
    if(params.get('mode')==='gen'){
      state.mode='gen';
      if(params.has('topic')&&Number.isInteger(n)&&TOPICS[n])Object.assign(g,{topic:n,queue:[]});
    }
    render();
  }
  return {pick,setup,action,updateMode,start,score,explain,method};
})();
