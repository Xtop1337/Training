(() => {
  'use strict';
  const $=id=>document.getElementById(id), main=$('main');
  const params=new URLSearchParams(location.search);
  const course=Courses.find(c=>c.id===params.get('id'))||Courses[0];
  const {lessons,id,title}=course, key=id+'-progress-v1';
  const read=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
  let done=read();
  const solved=i=>[1,2,3].filter(n=>done[i+'-'+n]).length;
  const initial=Number(params.get('lesson'));
  let index=params.has('lesson')&&Number.isInteger(initial)&&lessons[initial]?initial:Math.max(0,lessons.findIndex((l,i)=>solved(i)<3));
  let tab='theory', variant=1, problem, last, exam, started, level=0, streak=0, total=0;
  let single=params.has('lesson')&&params.get('mix')!=='1';
  const link=i=>`course.html?id=${id}&lesson=${i}`;
  const btn=(text,id,primary=false)=>`<button id="${id}" class="lq-btn${primary?' lq-btn--primary':''}">${text}</button>`;
  const options=(active,progress=false)=>lessons.map((l,i)=>
    `<option value="${i}" ${i===active?'selected':''}>${l.title}${progress?' · '+solved(i)+'/3':''}</option>`).join('');
  const question=p=>`<div class="problem">${p.question}</div>`;
  const steps=p=>`<ol class="steps-list">${p.steps.map(s=>`<li><span>${s}</span></li>`).join('')}</ol>
    <p class="equation">Ответ &nbsp; ${p.answers.map(Practice.display).join(' · ')}</p>`;
  document.title=title+' · Training';
  $('subjectTitle').textContent=title;
  $('subject').innerHTML=Courses.map(c=>`<option value="${c.id}" ${c===course?'selected':''}>${c.title}</option>`).join('');
  $('subject').onchange=e=>location.assign('course.html?id='+e.target.value);
  $('sheet').href='index.html?sheet='+id+'#materials';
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
    $('totalDone').textContent='Решено '+n+' из '+lessons.length*3+' задач';
    $('doneBar').style.width=100*n/(lessons.length*3)+'%';
    const search=$('lessonSearch').value.toLowerCase().trim().replaceAll('ё','е');
    const inLesson=!['gen','exam'].includes(tab);
    $('lessonList').innerHTML=lessons.map((l,i)=>l.title.toLowerCase().replaceAll('ё','е').includes(search)?
      `<button data-lesson="${i}" aria-current="${i===index&&inLesson}"><small>${i+1}</small>
      <span>${l.title}</span><small>${solved(i)===3?'✓':solved(i)+'/3'}</small></button>`:'').join('')||'<p>Нет совпадений</p>';
    $('lessonMobile').innerHTML='<option value="" disabled>К темам раздела</option>'+options(index,true);
    if(!inLesson)$('lessonMobile').value='';
    $('generator').setAttribute('aria-pressed',tab==='gen');
    $('exam').setAttribute('aria-pressed',tab==='exam');
    main.querySelectorAll('[data-n]').forEach(b=>b.classList.toggle('solved',!!done[index+'-'+b.dataset.n]));
  }
  function choose(i){
    index=i;
    $('lessonSearch').value='';
    variant=1;
    open('theory');
  }
  function open(mode,scroll=true){
    tab=mode;
    history.replaceState(null,'',link(index)+(mode==='gen'?'&mode=gen&mix='+Number(!single):''));
    if(tab==='gen')random();
    else if(tab==='exam')startExam();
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
        <div class="study-row">${btn('Разобрать пример','example',true)}${board}</div>`;
      $('example').onclick=()=>open('example');
    }else if(tab==='example'){
      const ex=Practice.fixed(l,0);
      body.innerHTML=question(ex)+steps(ex)+btn('Решить самостоятельно','practice',true);
      $('practice').onclick=()=>open('practice');
    }else{
      problem=Practice.fixed(l,variant);
      body.innerHTML=`<div class="study-row"><span class="eyebrow">Задача</span>${[1,2,3].map(n=>
        `<button class="lq-btn lq-btn--sm" data-n="${n}" aria-pressed="${variant===n}">${n}</button>`).join('')}
        <span class="timer" id="timer"></span></div><div id="task"></div>
        <div class="study-row">${btn('Ещё по теме','more')}${btn(variant<3?'Следующая задача':index===lessons.length-1?'К контрольной':'Следующая тема','next')}</div>`;
      body.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{variant=+b.dataset.n;open('practice')});
      $('more').onclick=()=>{single=true;open('gen')};
      $('next').onclick=()=>{
        if(variant<3){variant++;open('practice')}
        else if(index+1<lessons.length)choose(index+1);
        else open('exam');
      };
      task();
    }
  }
  function random(){
    problem=last=Practice.generate(single?[lessons[index]]:lessons,level,last);
    main.innerHTML=`<p class="eyebrow">${title}</p><h2>Генератор задач</h2>
      <div class="gen-select"><label>Тема<select id="genLesson"><option value="">Все темы вперемешку</option>${options(single?index:-1)}</select></label>
      <label>Числа<select id="level"><option>Небольшие</option><option>Средние</option><option>Крупные</option></select></label></div>
      <div class="study-row"><span id="score"></span><span class="timer" id="timer"></span></div>
      <a href="${link(lessons.indexOf(problem.lesson))}">${problem.lesson.title}</a><div id="task"></div>${btn('Новая задача','next',true)}`;
    $('genLesson').onchange=e=>{
      single=e.target.value!=='';
      if(single)index=+e.target.value;
      open('gen',false);
    };
    $('level').selectedIndex=level;
    $('level').onchange=e=>{level=e.target.selectedIndex;random()};
    $('next').onclick=random;
    score();
    task();
  }
  function score(){$('score').textContent='Решено '+total+' · подряд '+streak}
  function startExam(){
    const pool=lessons.flatMap((l,i)=>[1,2,3].map(n=>({i,n})));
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
          ${question(Practice.fixed(lessons[i],n))}${steps(Practice.fixed(lessons[i],n))}</details>`).join('')}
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
    if(!test)started=Date.now();
    tick();
    let tried=false,seen=false,finished=false;
    $('task').innerHTML=question(p)+`<div class="study-row answers">
      ${p.answers.map((_,i)=>`<label>Ответ${p.answers.length>1?' '+(i+1):''}<input class="ans" autocomplete="off" placeholder="Число или дробь"></label>`).join('')}
      ${btn('Проверить','chk',true)}</div>
      <small class="note">Можно ввести −2, 0,75 или 3/4. Для периодической дроби используй обычную дробь.</small>
      <div class="fb" role="status"></div>
      ${test?'':`<div class="study-row">${btn('Подсказка','hint')}${btn('Показать решение','solve')}</div><div id="extra" hidden></div>`}`;
    const fields=Array.from(main.querySelectorAll('.ans')),fb=main.querySelector('.fb');
    if(!test){
      $('hint').onclick=()=>{$('extra').hidden=false;$('extra').innerHTML=p.steps[0]};
      $('solve').onclick=()=>{
        seen=true;
        $('extra').hidden=false;
        $('extra').innerHTML=steps(p);
        if(tab==='gen'&&!finished){streak=0;score()}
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
      fb.textContent=ok?'Верно!':test?'Ответ не совпал.':(fields.length>1?'Проверь поле '+(wrong+1)+'. ':'Попробуй ещё раз. ')+p.steps[0].replace(/<[^>]*>/g,' ');
      if(tab==='gen'){
        if(ok)total++;
        streak=ok&&!tried&&!seen?streak+1:0;
        score();
      }
      tried=true;
      if(!test&&!ok)return;
      finished=true;
      $('chk').disabled=true;
      fields.forEach(f=>f.disabled=true);
      if(!test)$('timer').removeAttribute('id');
      if(ok&&tab!=='gen'){
        const {i,n}=test?exam.list[exam.results.length]:{i:index,n:variant};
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
  open(params.get('mode')==='gen'?'gen':'theory',false);
})();
