/* Общая навигация, материалы и панель генератора для 13 разделов. */
const Studio=(()=>{
  const courses=[
    ['limits','Пределы','lim',3,10],['derivatives','Производные','y′',3,12],
    ['integrals','Интегралы','∫',2,10],['linear','Линейная алгебра','A⁻¹',4,10],
    ['vectors','Векторы и геометрия','u⃗',2,6],['calculus','Исследование функций','∇',2,5],
    ['multiple','Кратные интегралы','∭',3,9],['physics','Приложения интеграла','∫ρ',2,5],
    ['ode','Дифференциальные уравнения','y″',3,9],['series','Ряды и Фурье','Σ',3,8],
    ['complex','Комплексные числа','a+i',2,6],['analytic','Комплексный анализ','∮',3,8],
    ['probability','Теория вероятностей','P(A)',4,12]
  ];
  const $=id=>document.getElementById(id);
  const plural=n=>n===1?'страница':n>=2&&n<=4?'страницы':'страниц';
  const files=id=>{
    const [,title,,short,long]=courses.find(c=>c[0]===id);
    return [
      ['Шпаргалка','cheatsheet',short,'формулы и методы'],
      ['Разбор «'+title+'»','guide',long,'пошаговые примеры']
    ].map(([label,kind,n,sub])=>({label,kind,url:'pdf/'+id+'-'+kind+'.pdf',meta:n+' '+plural(n)+' · '+sub}));
  };
  function sidebar(id){
    const select=$('subject');
    select.innerHTML=courses.map(([k,title])=>`<option value="${k}" ${k===id?'selected':''}>${title}</option>`).join('');
    select.onchange=()=>location.assign(select.selectedIndex<3?select.value+'.html':'course.html?id='+select.value);
    document.querySelector('.side-docs').innerHTML=`<a class="doc-link" href="index.html?sheet=${id}#materials">Шпаргалка с самопроверкой ↗</a>`+
      files(id).map(({label,kind,url,meta})=>`<a class="doc-link" href="${url}" target="_blank" rel="noopener">
        <span class="doc-link__ic ${kind==='guide'?'alt':''}">PDF</span><span>${label}<small>${meta}</small></span></a>`).join('');
    if($('calcIcon'))$('calcIcon').textContent=courses.find(c=>c[0]===id)[2];
  }
  function materials(){
    const grid=document.querySelector('.mat-grid');
    const select=$('chooseSheet');
    courses.slice(3).forEach(([id,title,icon],i)=>{
      const course=Courses.find(c=>c.id===id);
      grid.insertAdjacentHTML('beforeend',`<article class="mat glass" data-sheen>
        <div class="mat__head"><div class="topic__glyph" style="--tint:var(--blob-${'abcd'[i%4]})" aria-hidden="true">${icon}</div><h3>${title}</h3></div>
        ${files(id).map(({label,kind,url,meta})=>`<div class="doc">
          <div class="doc__sheet ${kind==='guide'?'alt':''}" aria-hidden="true">PDF</div>
          <div class="doc__body"><p class="doc__title">${label}</p><span class="doc__meta">${meta}</span>
            <p class="doc__desc">${kind==='guide'?'В каждой теме пример с решением, проверка и два упражнения с ответами.':course.description}</p>
            <div class="doc__actions"><a class="lq-btn lq-btn--sm" href="${url}" target="_blank" rel="noopener">Открыть</a>
            <a class="lq-btn lq-btn--sm" href="${url}" download>Скачать</a></div>
          </div></div>`).join('')}</article>`);
    });
    const filter=$('pdfFilter');
    filter.innerHTML='<option value="">Все разделы</option>'+select.innerHTML;
    filter.value='';
    const rows=[...grid.children];
    filter.onchange=()=>rows.forEach((r,i)=>{r.hidden=!!filter.value&&filter.value!==courses[i][0]});
    function quick(){
      $('sheetFiles').innerHTML=files(select.value).map(f=>`<a class="lq-btn lq-btn--sm" href="${f.url}" target="_blank" rel="noopener">PDF · ${f.label} ↗</a>`).join('');
    }
    select.addEventListener('change',quick);
    quick();
    document.querySelectorAll('.cards .topic').forEach(card=>{
      const id=card.dataset.topic;
      if(courses.slice(3).some(c=>c[0]===id))card.querySelector('.doclinks').innerHTML=files(id).map(f=>
        `<a href="${f.url}" target="_blank" rel="noopener"><span class="pdf-dot">PDF</span>${f.kind==='guide'?'Разбор':'Шпаргалка'}</a>`).join('');
    });
  }

  let goal=10, base=0, start=0, stopped=0;
  function time(){
    const el=$('exerciseTime');
    if(!el)return;
    const t=Math.floor(((stopped||Date.now())-start)/1000);
    el.textContent=[Math.floor(t/60),Math.max(0,t%60)].map(x=>String(x).padStart(2,'0')).join(':');
  }
  function score(n,streak,finish=false){
    if(!$('runScore'))return;
    if(finish&&!stopped){stopped=Date.now();time()}
    const count=Math.max(0,n-base);
    $('runScore').textContent=count+' / '+goal;
    $('runChain').textContent=streak;
    $('runBar').style.width=Math.min(100,100*count/goal)+'%';
    $('runNote').textContent=count>=goal?'Цель достигнута! Можно продолжить или начать новый подход.':'';
  }
  function setup({node,options,selected,level,setLevel,setTopic,solved,streak,modeText,levelText}){
    start=Date.now();stopped=0;
    node.innerHTML=`<section class="run-config">
      <div class="run-fields"><label>Тема<select id="genLesson">${options}</select></label>
      <label>Цель<select id="runGoal">${[5,10,20,30].map(n=>`<option value="${n}">${n} задач</option>`).join('')}</select></label></div>
      <div class="run-level" role="group" aria-label="Сложность" ${setLevel?'':'hidden'}>
        ${['Простой','Средний','Сложный'].map((t,i)=>`<button type="button" data-level="${i}" aria-pressed="${i===level}"><span aria-hidden="true">${'▮'.repeat(i+1)}</span>${t}</button>`).join('')}
      </div>
      <small>${levelText||modeText}</small>
      <div class="run-stats"><span>Решено <b id="runScore"></b></span><span>Подряд <b id="runChain"></b></span>
        <span>Время <b id="exerciseTime"></b></span><button id="restartRun" type="button">Заново</button></div>
      <div class="run-track"><i id="runBar"></i></div><div id="runNote" role="status"></div>
    </section>`;
    $('genLesson').value=selected;
    $('genLesson').onchange=e=>setTopic(e.target.value);
    $('runGoal').value=goal;
    $('runGoal').onchange=e=>{goal=+e.target.value;score(solved(),streak())};
    $('restartRun').onclick=()=>{base=solved();score(solved(),streak(true))};
    node.querySelectorAll('[data-level]').forEach(el=>el.onclick=()=>{
      const n=+el.dataset.level;
      if(setLevel&&n!==level)setLevel(n);
    });
    score(solved(),streak());time();
  }
  setInterval(time,1000);
  // Общая нумерация на экране начинается с единицы, ключи старых курсов — с нуля.
  function dots(count,current){
    const buttons=Array.from({length:count},(_,i)=>
      `<button type="button" data-n="${i+1}" aria-current="${current===i+1}">${i+1}</button>`);
    return `<div class="dots" role="group" aria-label="Задачи темы">${buttons.join('')}</div>`;
  }
  function markDots(container,isSolved){
    for(const button of container.querySelectorAll('.dots button')){
      const n=Number(button.dataset.n),ok=!!isSolved(n);
      button.classList.toggle('ok',ok);
      button.setAttribute('aria-label',`Задача ${n}, ${ok?'решена':'не решена'}`);
    }
  }
  return {sidebar,materials,score,setup,dots,markDots};
})();

