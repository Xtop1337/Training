/* Дополнение к генераторам исходных трёх тренажёров. */
const TopicPicker=(()=>{
  const g=state.gen;
  // В бесконечной практике между обычными заданиями даём обратные вопросы.
  function inverse(level,kind){
    const a=2+Math.floor(Math.random()*7), b=2+Math.floor(Math.random()*6);
    const problem=(lab,x,q,hint,work)=>({type:'num',inverse:true,lab:lab+' =',ans:String(x),q,hint,
      sol:[hint,work,lab+' = '+x+'.']});
    switch(document.body.dataset.topic){
      case 'limits':
        if(level===1)return kind?
          problem('k',a,`Предел kx + ${b} при x → 2 равен ${2*a+b}. Найди k.`,'Подставь x = 2.',`Из 2k + ${b} = ${2*a+b} получим 2k = ${2*a}.`):
          problem('x₀',b,`В какой точке x₀ у ${a}/(x − ${b})² предел равен +∞?`,'Найди нуль знаменателя.',`Квадрат стремится к нулю с положительной стороны, если x − ${b} → 0.`);
        if(level===2)return kind?
          problem('a',a*b,`При x → 0 дробь sin(ax)/sin(${b}x) стремится к ${a}. Найди a.`,'Синусы эквивалентны аргументам.',`Отношение равно в пределе a/${b}. Умножь ${a} на ${b}.`):
          problem('c',b*b,`Для какого c у (x² − c)/(x − ${b}) конечный предел при x → ${b}?`,'Обнули числитель в той же точке.',`Нужно ${b}² − c = 0. Затем сокращается x − ${b}.`);
        return kind?
          problem('ln L',-a*b,`L — предел (1 − ${a}x) в степени ${b}/x при x → 0. Найди ln L.`,'Перейди к логарифму и примени ln(1 + u) ∼ u.',`${b} ln(1 − ${a}x)/x → ${b}·(−${a}).`):
          problem('a',2*a,`Найди положительное a, если (1 − cos(ax))/x² → ${2*a*a} при x → 0.`,'Разложи косинус до второго порядка.',`a²/2 = ${2*a*a}, значит a² = ${4*a*a}.`);
      case 'derivatives':
        if(level===1)return kind?
          problem('x₀',-a,`Где у y = x² + ${2*a}x + ${b} касательная горизонтальна?`,'Приравняй производную нулю.',`2x₀ + ${2*a} = 0. Раздели на 2.`):
          problem('k',2*a*b,`Найди наклон касательной к графику y = ${a}x² при x = ${b}.`,'Вычисли y′ в точке.',`y′ = ${2*a}x. Умножь ${2*a} на ${b}.`);
        if(level===2)return kind?
          problem('y′(0)',a*b,`Найди y′(0), если y = ${a} sin(${b}x).`,'Учитывай производную аргумента.',`y′ = ${a}·${b} cos(${b}x). В нуле косинус равен 1.`):
          problem('c',a,`Для y = (${b}x + c)eˣ дано y′(0) = ${b+a}. Найди c.`,'Примени правило произведения.',`В нуле получаем ${b} + c = ${b+a}.`);
        return kind?
          problem('y″(0)',-a*b*b,`Вычисли y″(0) для y = ${a} cos(${b}x).`,'Дважды примени правило цепочки.',`y′ = −${a*b} sin(${b}x), y″ = −${a*b*b} cos(${b}x).`):
          problem('a',a,`Для y = exp(a sin(${b}x)) известно y′(0) = ${a*b}. Найди a.`,'В нуле экспонента и косинус равны 1.',`Правило цепочки даёт ${b}a = ${a*b}.`);
      case 'integrals':
        if(level===1)return kind?
          problem('C',-b,`Для F(x) = ${a}x² + C известно F(2) = ${4*a-b}. Найди C.`,'Подставь 2 вместо x.',`${4*a} + C = ${4*a-b}. Вычти ${4*a}.`):
          problem('b',b,`Найди положительное b, если интеграл ${2*a}x от 0 до b равен ${a*b*b}.`,'Возьми первообразную.',`${a}b² = ${a*b*b}. Значит, b² = ${b*b}.`);
        if(level===2)return kind?
          problem('F(1)',a+b,`F′(x) = ${3*a}x², F(0) = ${b}. Найди F(1).`,'Прирост первообразной равен интегралу.',`F(x) = ${a}x³ + ${b}. Подставь 1.`):
          problem('u₂',a*a+b,`Для интеграла x/(x² + ${b}) от 0 до ${a} сделали замену u = x² + ${b}. Найди верхнюю границу u₂.`,'Используй старую верхнюю границу в замене.',`u₂ = ${a}² + ${b}.`);
        return kind?
          problem('p',b+1,`Интеграл 1/xᵖ от 1 до +∞ равен 1/${b}. Найди p при p больше 1.`,'Перейди к пределу интеграла с конечной верхней границей.',`1/(p − 1) = 1/${b}. Следовательно, p − 1 = ${b}.`):
          problem('c',-a,`У первообразной ${a}xeˣ вид (${a}x + c)eˣ + C. Найди c.`,'Продифференцируй произведение.',`Производная равна (${a}x + ${a} + c)eˣ. Значит, ${a} + c = 0.`);
    }
  }
  function sameLimit(a,b){
    if(document.body.dataset.topic!=='limits'||!b)return false;
    const x=a.res.L,y=b.res.L;
    return x.k===y.k&&(x.k!=='fin'||Math.abs(x.v-y.v)<1e-9);
  }
  function pick(){
    if(g.topic===undefined){
      if(g.cur&&!g.cur.inverse){
        g.kind=!g.kind;
        let next=inverse(g.lvl,g.kind);
        for(let i=0;i<8&&next.ans===g.inverseAnswer;i++)next=inverse(g.lvl,g.kind);
        g.inverseAnswer=next.ans;
        return next;
      }
      let next=makeGen(g.lvl);
      for(let i=0;i<8&&(next.q===g.previous?.q||sameLimit(next,g.previous));i++)next=makeGen(g.lvl);
      g.previous=next;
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
    if(!bank&&!g.cur.inverse)return false;
    const t=g.topic,i=g.index;
    if(bank)main.querySelector('.lect').textContent='Практика по теме';
    const title=bank?`Задача ${TOPICS[t].probs.length-g.queue.length} из ${TOPICS[t].probs.length} · ${TOPICS[t].title}`:'Найди неизвестную величину';
    let tried=false,finished=false;
    renderProblem($('#card'),g.cur,{label:title,onResult:ok=>{
      if(finished)return;
      if(!ok){tried=true;g.streak=0;score();return}
      finished=true;
      g.solved++;
      g.streak=tried?0:g.streak+1;
      score(true);
      if(bank){done[key(t,i)]=true;save();renderNav()}
      $('#card').querySelectorAll('input.ans,#chk,[data-c]').forEach(b=>b.disabled=true);
    }});
    for(const id of ['#solB','#autoB'])$(id)?.addEventListener('click',()=>{
      if(!finished){tried=true;g.streak=0;score()}
    });
    $('#nx').onclick=()=>{g.cur=pick();renderGen()};
    if(bank&&!g.queue.length)$('#nx').textContent='Новый круг';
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
    // Дополнительный пример не заменяет зачёт за основную задачу.
    const current=state.tab==='prac' && TOPICS[state.t].probs[state.i];
    if(current?.original){
      const toggle=document.createElement('button');
      toggle.className='btn ghost';
      toggle.textContent='Дополнительная задача';
      toggle.onclick=()=>{
        renderProblem($('#card'),current.original,{label:'Дополнительная задача · без зачёта',onResult:()=>{}});
        toggle.textContent='Вернуться к основной задаче';
        toggle.onclick=()=>renderTopic();
        $('#card').scrollIntoView({block:'nearest'});
      };
      $('#body').append(toggle);
    }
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
