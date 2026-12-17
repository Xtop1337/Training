(() => {
  'use strict';
  const $=id=>document.getElementById(id), main=$('main');
  const params=new URLSearchParams(location.search);
  const course=Courses.find(c=>c.id===params.get('id'))||Courses[0];
  const {lessons,id,title}=course, key=id+'-progress-v1';
  const read=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
  let done=read();
  const {numbers,count}=Practice;
  const solved=i=>numbers.filter(n=>done[i+'-'+n]).length;
  const initial=Number(params.get('lesson'));
  let index=params.has('lesson')&&Number.isInteger(initial)&&lessons[initial]?initial:Math.max(0,lessons.findIndex((l,i)=>solved(i)<count));
  let tab='theory', variant=1, problem, last, exam, started, level=0, streak=0, total=0;
  let single=params.has('lesson')&&params.get('mix')!=='1';
  const link=i=>`course.html?id=${id}&lesson=${i}`;
  const btn=(text,id,primary=false)=>`<button id="${id}" class="lq-btn${primary?' lq-btn--primary':''}">${text}</button>`;
  const options=(active,progress=false)=>lessons.map((l,i)=>
    `<option value="${i}" ${i===active?'selected':''}>${l.title}${progress?' · '+solved(i)+'/'+count:''}</option>`).join('');
  const plain=s=>s.replaceAll('<sup>','^').replace(/<[^>]*>/g,'');
  const question=p=>`<div class="problem">${p.question}</div>`;
  function steps(p,l){
    const i=lessons.indexOf(l);
    const {labels,check}=p.labels?p:Coach.get(id,i);
    return `<div class="why"><strong>Как выбрать метод</strong>${p.formula?'':`<p>${l.theory}</p>`}
      <div class="equation">${p.formula||l.formula}</div></div>
      <ol class="steps-list">${p.steps.map(s=>`<li><span>${s}</span></li>`).join('')}</ol>
      <div class="equation">${p.answers.map((v,j)=>labels[j]+' = '+Practice.display(v)).join(' · ')}</div>
      <div class="why verify"><strong>Как проверить ответ</strong><p>${check}</p></div>`;
  }
  document.title=title+' · Training';
  $('subjectTitle').textContent=title;
  Studio.sidebar(id);
  $('calculator').onclick=()=>open('calc');
  let resetTimer;
  $('clearCourse').onclick=()=>{
    const b=$('clearCourse');
    if(!resetTimer){
      b.textContent='Подтвердить сброс раздела';
      resetTimer=setTimeout(()=>{b.textContent='Сбросить прогресс';resetTimer=null},4000);
      return;
    }
    clearTimeout(resetTimer);resetTimer=null;
    done={};
    try{localStorage.removeItem(key)}catch{}
    window.TrainerBridge.onSave?.(done);
    b.textContent='Сбросить прогресс';
    variant=1;
    open('theory',false);
  };
  $('lessonSearch').oninput=paint;
  $('lessonMobile').onchange=e=>choose(+e.target.value);
  $('lessonList').onclick=e=>{
    const b=e.target.closest('[data-lesson]');
    if(b)choose(+b.dataset.lesson);
  };
  $('generator').onclick=()=>{single=false;open('gen')};
  $('exam').onclick=()=>open('exam');
  function paint(){
    const n=lessons.reduce((s,l,i)=>s+solved(i),0);
    $('totalDone').textContent='Решено '+n+' из '+lessons.length*count+' задач';
    $('doneBar').style.width=100*n/(lessons.length*count)+'%';
    const search=$('lessonSearch').value.toLowerCase().trim().replaceAll('ё','е');
    const inLesson=!['gen','exam','calc'].includes(tab);
    $('calculator').setAttribute('aria-pressed',tab==='calc');
    $('lessonList').innerHTML=lessons.map((l,i)=>l.title.toLowerCase().replaceAll('ё','е').includes(search)?
      `<button data-lesson="${i}" aria-current="${i===index&&inLesson}"><small>${i+1}</small>
      <span>${l.title}</span><small class="${solved(i)===count?'done':''}">${solved(i)}/${count}</small></button>`:'').join('')||'<p>Нет совпадений</p>';
    $('lessonMobile').innerHTML='<option value="" disabled>К темам раздела</option>'+options(index,true);
    if(!inLesson)$('lessonMobile').value='';
    $('generator').setAttribute('aria-pressed',tab==='gen');
    $('exam').setAttribute('aria-pressed',tab==='exam');
    Studio.markDots(main,n=>done[index+'-'+n]);
  }
  function choose(i){
    index=i;
    $('lessonSearch').value='';
    variant=1;
    open('theory');
  }
  function open(mode,scroll=true){
    tab=mode;
    const suffix=mode==='gen'?'&mode=gen&mix='+Number(!single):mode==='practice'?'&task='+variant:mode==='example'?'&mode=example':'';
    history.replaceState(null,'',link(index)+suffix);
    if(tab==='gen')random();
    else if(tab==='exam')startExam();
    else if(tab==='calc')calculator();
    else render();
    paint();
    if(scroll)main.scrollIntoView({block:'start'});
  }
  function render(){
    const l=lessons[index];
    main.innerHTML=`<p class="eyebrow">Тема ${index+1} из ${lessons.length}</p><h2>${l.title}</h2>
      <div class="study-row tabs">${[['theory','Теория'],['example','Разбор'],['practice','Практика']].map(([k,t])=>
      `<button class="lq-btn" data-tab="${k}" aria-pressed="${tab===k}">${t}</button>`).join('')}</div><section id="lessonBody"></section>`;
    main.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>open(b.dataset.tab));
    const body=$('lessonBody');
    if(tab==='theory'){
      const board=['linear','vectors','complex','calculus'].includes(id)?'<a class="lq-btn" href="vectors.html">Построить векторы ↗</a>':'';
      body.innerHTML=`<p>${l.theory}</p><div class="equation">${l.formula}</div>
        ${LessonNotes.theory(id,index)}
        <div class="study-row">${btn('Разобрать пример','example',true)}${board}</div>`;
      $('example').onclick=()=>open('example');
    }else if(tab==='example'){
      const ex=Practice.fixed(l,0);
      body.innerHTML=LessonNotes.example(id,index)+
        `<details class="case-original"><summary>Ещё один пример</summary>${question(ex)}${steps(ex,l)}</details>`+
        btn('Решить самостоятельно','practice',true);
      $('practice').onclick=()=>open('practice');
    }else{
      problem=Practice.fixed(l,variant);
      body.innerHTML=`${Studio.dots(count,variant)}
        <div class="study-row"><span class="eyebrow">Задача ${variant} из ${count}</span>
        <span class="timer" id="timer"></span></div><div id="task"></div>
        <div class="study-row practice-nav">${btn('Предыдущая','prev')}${btn('Ещё по теме','more')}
        ${btn(variant<count?'Следующая задача':index===lessons.length-1?'К контрольной':'Следующая тема','next',true)}</div>`;
      body.querySelectorAll('.dots button').forEach(b=>b.onclick=()=>{variant=+b.dataset.n;open('practice',false)});
      $('prev').disabled=variant===1;
      $('prev').onclick=()=>{if(variant>1){variant--;open('practice')}};
      $('more').onclick=()=>{single=true;open('gen')};
      $('next').onclick=()=>{
        if(variant<count){variant++;open('practice')}
        else if(index+1<lessons.length)choose(index+1);
        else open('exam');
      };
      task();
    }
  }
  function calculator(slot=variant){
    const l=lessons[index];
    const values=Practice.parameters(l,slot);
    const make=p=>Practice.build(l,slot,p);
    const ref=make(values).question;
    const enabled=values.map((v,i)=>[2,3,4,5,6,7,8,9].some(x=>make(values.map((y,j)=>i===j?x:y)).question!==ref));
    const formats=[0,...numbers].map(n=>{
      const p=Practice.fixed(l,n);
      const label=n?n+'. '+(p.labels||Coach.get(id,index).labels).join(', '):'Пример к теории';
      return `<option value="${n}" ${n===slot?'selected':''}>${plain(label)}</option>`;
    }).join('');
    main.innerHTML=`<p class="eyebrow">${title}</p><h2>Калькулятор с решением</h2>
      <div class="gen-select calc-options"><label>Тема<select id="calcLesson">${options(index)}</select></label>
      <label>Что найти<select id="calcVariant">${formats}</select></label></div>
      <p class="note">Выбери тип задачи и меняй параметры от 2 до 9. Условие обновится сразу. В некоторых формулах один параметр меняет несколько чисел.</p>
      <div class="study-row answers">${values.map((v,i)=>enabled[i]?`<label>Параметр ${'abc'[i]}<input type="number" min="2" max="9" step="1" inputmode="numeric" id="param${i}" value="${v}"></label>`:'').join('')}</div>
      <div id="calcQuestion" aria-live="polite"></div>
      <div class="study-row">${btn('Рассчитать по шагам','calculate',true)}${btn('Другие числа','shuffle')}</div>
      <section id="calcResult"></section>`;
    $('calcLesson').onchange=e=>{index=+e.target.value;open('calc',false)};
    $('calcVariant').onchange=e=>calculator(+e.target.value);
    function preview(){
      $('calcResult').innerHTML='';
      const p=values.map((v,i)=>enabled[i]?Number($('param'+i).value):v);
      const valid=p.every(x=>Number.isInteger(x)&&x>=2&&x<=9);
      $('calculate').disabled=!valid;
      const task=valid?make(p):null;
      $('calcQuestion').innerHTML=valid?question(task):'Введи целые числа от 2 до 9.';
      return task;
    }
    values.forEach((v,i)=>{if(enabled[i])$('param'+i).oninput=preview});
    $('shuffle').onclick=()=>{
      values.forEach((v,i)=>{
        if(enabled[i]){
          const input=$('param'+i);
          input.value=2+((input.validity.valid && input.value ? Number(input.value) : v)-1+Math.floor(Math.random()*7))%8;
        }
      });
      preview();
    };
    $('calculate').onclick=()=>{const p=preview();if(p)$('calcResult').innerHTML=steps(p,l)};
    preview();
  }
  function random(){
    problem=last=Practice.generate(single?[lessons[index]]:lessons,level,last);
    main.innerHTML=`<p class="eyebrow">${title}</p><h2>Генератор задач</h2>
      <div id="runControls"></div>
      <div class="study-row"><a href="${link(lessons.indexOf(problem.lesson))}">${problem.lesson.title}</a>
      ${single?`<span class="eyebrow">Задача ${count-problem.queue.length} из ${count}</span>`:''}</div><div id="task"></div>${btn('Новая задача','next',true)}`;
    Studio.setup({
      node:$('runControls'),level,selected:single?index:'',
      options:'<option value="">Все темы вперемешку</option>'+options(single?index:-1),
      levelText:['Небольшие числа. Формула перед глазами.','Больше вариантов. Открывай подсказку по необходимости.','Крупные числа и дроби. Для точного ответа используй обычную дробь.'][level],
      setTopic:value=>{single=value!=='';if(single)index=+value;open('gen',false)},
      setLevel:value=>{level=value;random()},
      solved:()=>total,streak:reset=>reset?(streak=0):streak
    });
    if(single&&!problem.queue.length)$('next').textContent='Новый круг';
    $('next').onclick=random;
    task();
  }
  function startExam(){
    const pool=lessons.flatMap((l,i)=>numbers.map(n=>({i,n})));
    for(let i=pool.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }
    exam={list:pool.slice(0,10),results:[]};
    started=Date.now();
    examStep();
  }
  function examStep(){
    const k=exam.results.length;
    if(k===exam.list.length){
      main.innerHTML=`<p class="eyebrow">Контрольная · ${duration()}</p><h2>Верно ${exam.results.filter(Boolean).length} из ${k}</h2>
        ${exam.list.map(({i,n},j)=>`<details><summary>${exam.results[j]?'✓':'✗'} ${j+1}. ${lessons[i].title}</summary>
          ${question(Practice.fixed(lessons[i],n))}${steps(Practice.fixed(lessons[i],n),lessons[i])}</details>`).join('')}
        ${btn('Ещё один вариант','repeat')}`;
      $('repeat').onclick=startExam;
      return;
    }
    const {i,n}=exam.list[k];
    problem=Practice.fixed(lessons[i],n);
    main.innerHTML=`<div class="study-row"><p class="eyebrow">Контрольная · ${k+1} из 10</p><span class="timer" id="timer"></span></div>
      <h2>${lessons[i].title}</h2><p class="note">Одна попытка. Все решения будут в конце.</p><div id="task"></div>`;
    task();
  }
  function duration(){
    const s=Math.max(0,Math.floor((Date.now()-started)/1000));
    return [Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
  function tick(){if($('timer'))$('timer').textContent=duration()}
  setInterval(tick,1000);
  function task(){
    const p=problem,test=tab==='exam';
    const i=test?exam.list[exam.results.length].i:tab==='gen'?lessons.indexOf(p.lesson):index;
    const l=lessons[i],{labels,check:verification}=p.labels?p:Coach.get(id,i);
    if(!test)started=Date.now();
    tick();
    let tried=false,seen=false,finished=false;
    $('task').innerHTML=(tab==='gen'&&level===0?'<div class="given-rule">'+(p.formula||l.formula)+'</div>':'')+question(p)+`<div class="study-row answers">
      ${p.answers.map((_,i)=>`<label><span>${labels[i]}</span><input class="ans" autocomplete="off" placeholder="Число или дробь"></label>`).join('')}
      ${btn('Проверить','chk',true)}</div>
      <small class="note">Можно ввести −2, 0,75 или 3/4. Для периодической дроби используй обычную дробь.</small>
      <div class="fb" role="status"></div>
      ${test?'':`<div class="study-row">${btn('Подсказка','hint')}${btn('Подробное решение','solve')}</div><div id="extra" hidden></div>`}`;
    const fields=Array.from(main.querySelectorAll('.ans')),fb=main.querySelector('.fb');
    if(!test){
      $('hint').onclick=()=>{$('extra').hidden=false;$('extra').innerHTML='<div class="given-rule">'+(p.formula||l.formula)+'</div>'+p.steps[0]};
      $('solve').onclick=()=>{
        seen=true;
        $('extra').hidden=false;
        $('extra').innerHTML=steps(p,l);
        if(tab==='gen'&&!finished){streak=0;Studio.score(total,streak)}
      };
    }
    fields.forEach((field,i)=>field.onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault();if(i+1<fields.length)fields[i+1].focus();else check()}
    });
    $('chk').onclick=check;
    function check(){
      if(finished)return;
      const values=fields.map(f=>Practice.parse(f.value));
      const invalid=values.findIndex(v=>!Number.isFinite(v));
      if(invalid!==-1){
        fb.className='fb bad';
        fb.textContent='Введи число или дробь с ненулевым знаменателем в каждое поле.';
        fields[invalid].focus();return;
      }
      const wrong=values.findIndex((v,i)=>!Practice.matches(v,p.answers[i]));
      const ok=wrong===-1;
      fb.className='fb '+(ok?'ok':'bad');
      fb.textContent=ok?'Верно!':test?'Ответ не совпал.':'Проверь поле «'+plain(labels[wrong])+'». '+plain(p.steps[0]);
      if(tab==='gen'){
        if(ok)total++;
        streak=ok&&!tried&&!seen?streak+1:0;
        Studio.score(total,streak,ok);
      }
      tried=true;
      if(!test&&!ok)return;
      finished=true;
      $('chk').disabled=true;
      fields.forEach(f=>f.disabled=true);
      if(!test&&$('timer'))$('timer').removeAttribute('id');
      if(ok&&!test&&!seen)fb.textContent='Верно! '+plain(verification);
      if(ok&&tab!=='gen'){
        const n=test?exam.list[exam.results.length].n:variant;
        done[i+'-'+n]=true;
        try{localStorage.setItem(key,JSON.stringify(done))}catch{}
        window.TrainerBridge.onSave?.(done);
        paint();
      }
      if(test){
        exam.results.push(ok);
        fb.insertAdjacentHTML('afterend',btn(exam.results.length===10?'Итоги':'Дальше','next',true));
        $('next').onclick=examStep;
      }
    }
  }
  window.TrainerBridge={key,mode:()=>tab,genTask:()=>problem,onSave:null,setDone(data){done=data||{};paint()}};
  window.addEventListener('pageshow',()=>{done=read();paint()});
  window.addEventListener('storage',e=>{if(e.key===key){done=read();paint()}});
  const requested=Number(params.get('task'));
  if(numbers.includes(requested))variant=requested;
  const mode=params.get('mode');
  open(mode==='gen'?'gen':numbers.includes(requested)?'practice':mode==='example'?'example':'theory',false);
})();
