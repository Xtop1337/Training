(() => {
  const $=id=>document.getElementById(id);
  const normalize=s=>s.toLowerCase().replaceAll('ё','е').trim();
  const original={
  "limits": [
    "Как найти любой предел: алгоритм",
    "Подстановка и арифметика бесконечностей",
    "∞/∞: деление на старшую степень",
    "0/0 в многочленах: разложение",
    "Пределы с корнями: сопряжённое",
    "Неопределённость ∞ − ∞",
    "Первый замечательный предел",
    "Второй замечательный предел и 1∞",
    "Эквивалентные бесконечно малые",
    "Правило Лопиталя и 0·∞, 0⁰, ∞⁰",
    "Сравнение роста и последовательности",
    "Односторонние пределы, непрерывность, разрывы",
    "Пределы через формулу Тейлора",
    "Сборная: задачи экзаменационного уровня"
  ],
  "derivatives": [
    "Как взять любую производную: алгоритм",
    "Таблица производных и линейность",
    "Произведение и частное",
    "Сложная функция: одно звено",
    "Многоуровневые сложные функции",
    "Обратные тригонометрические и гиперболические",
    "Логарифмическое дифференцирование",
    "Неявные функции",
    "Параметрические функции",
    "Высшие производные и формула Лейбница",
    "Производная в точке, касательная, нормаль",
    "Сначала упрости — потом дифференцируй",
    "Сборная: задачи экзаменационного уровня"
  ],
  "integrals": [
    "С самого начала: площадь и «производная наоборот»",
    "Первообразная и неопределённый интеграл",
    "Таблица интегралов и линейность",
    "Сначала упрости: скобки, деление, степени",
    "Линейная замена ∫ f(kx + b) dx",
    "Замена переменной и подведение под дифференциал",
    "Интегрирование по частям",
    "По частям: циклические и повторные",
    "Дроби с квадратным трёхчленом: ln и arctg",
    "Рациональные дроби: разложение на простейшие",
    "Тригонометрические интегралы",
    "Иррациональности и тригонометрические подстановки",
    "Определённый интеграл: Ньютон — Лейбниц",
    "Площади, объёмы, длина дуги",
    "Несобственные интегралы",
    "Сборная: задачи экзаменационного уровня"
  ]
};
  const cards=document.querySelector('.cards');
  const entries=[];
  const link=(id,i)=>original[id]?id+'.html?topic='+i:'course.html?id='+id+'&lesson='+i;
  function register(card,id,title,lessons){
    const simple=!!original[id];
    const menu=document.createElement('details');
    menu.className='lesson-menu';
    menu.innerHTML=`<summary>Темы раздела · ${lessons.length}</summary><div>${lessons.map((l,i)=>
      `<a href="${link(id,i)}">${l.title}</a>`).join('')}</div>`;
    card.querySelector('.facts').after(menu);
    const gen=document.createElement('a');
    gen.className='lq-btn lq-btn--sm';
    gen.href=(simple?id+'.html?':'course.html?id='+id+'&')+'mode=gen';
    gen.textContent='Генератор';
    card.querySelector('.topic__actions').append(gen);
    const searches=lessons.map((l,i)=>normalize([l.title,l.theory,l.formula,LessonNotes.search(id,i)].join(' ')));
    const header=normalize(title+' '+card.querySelector('.topic__covers').textContent);
    entries.push({id,title,lessons,card,menu,header,searches,simple});
  }
  document.querySelectorAll('.topic').forEach(card=>{
    const id=card.dataset.topic;
    register(card,id,card.querySelector('h3').textContent,original[id].map(title=>({title})));
  });
  Courses.forEach((c,i)=>{
    const target='course.html?id='+c.id,n=c.lessons.length,tint='var(--blob-'+'abcd'[(i+3)%4]+')';
    cards.insertAdjacentHTML('beforeend',`<article class="topic glass" data-topic="${c.id}" data-sheen>
      <div class="topic__top"><div><p class="topic__step">Раздел ${i+4}</p><h3 class="topic__title">${c.title}</h3></div>
      <div class="topic__glyph" style="--tint:${tint}" aria-hidden="true">${c.icon}</div></div>
      <p class="topic__covers">${c.description}</p>
      <ul class="facts"><li>${n} тем</li><li>${Practice.count*n} задач</li><li>контрольная</li></ul>
      <div class="progress"><div class="progress__bar"><i></i></div><span class="progress__txt"></span></div>
      <div class="topic__actions"><a class="lq-btn lq-btn--primary topic__go" href="${target}">Открыть тренажёр</a></div>
      <div class="doclinks"><a href="index.html?sheet=${c.id}#materials">Шпаргалка и разборы ↗</a></div>
      </article>`);
    register(cards.lastElementChild,c.id,c.title,c.lessons);
  });
  function started(id){
    const key=(id==='derivatives'?'deriv':id)+'-progress-v1';
    try{return Object.values(JSON.parse(localStorage.getItem(key)||'{}')).some(Boolean)}catch{return false}
  }
  function filter(){
    const q=normalize($('findCourse').value),kind=$('courseFilter').value;
    let n=0;
    for(const row of entries){
      const show=kind==='all'||(kind==='started'?started(row.id):row.simple===(kind==='base'));
      const header=row.header.includes(q),match=row.searches.some(t=>t.includes(q));
      row.card.hidden=!show||(!header&&!match);
      if(!row.card.hidden)n++;
      row.menu.open=!!q&&match&&!normalize(row.title).includes(q);
      row.menu.querySelectorAll('a').forEach((a,i)=>a.hidden=row.menu.open&&!row.searches[i].includes(q));
    }
    $('found').textContent=n?'Разделов · '+n:'Нет совпадений. Измени запрос или фильтр.';
  }
  $('findCourse').oninput=filter;
  $('courseFilter').onchange=filter;
  for(const event of ['storage','pageshow'])window.addEventListener(event,filter);
  document.addEventListener('training:reset',filter);
  filter();

  // У исходных курсов есть самостоятельные PDF. Здесь — краткая памятка
  // по выбору метода и контрольный пример к каждому правилу.
  const guides={
    limits:[
      [3,'x² − a² = (x − a)(x + a)','При 0/0 найди общий множитель и сократи при x ≠ a.','lim (x² − 9)/(x − 3), x → 3','Разложи числитель на (x − 3)(x + 3).','Сократи x − 3. Подстановка в x + 3 даёт 6.'],
      [2,'(axⁿ + …)/(bxⁿ + …) → a/b','При бесконечности раздели обе части дроби на старшую степень. Проверь, что b ≠ 0.','lim (5x² − 1)/(2x² + x), x → ∞','Раздели на x². Получится (5 − 1/x²)/(2 + 1/x).','Дроби с x внизу стремятся к нулю. Ответ 5/2.'],
      [4,'(√u − √v)(√u + √v) = u − v','Домножь на сопряжённое, чтобы убрать разность корней.','lim (√(4+x) − 2)/x, x → 0','Умножь верх и низ на √(4+x) + 2. Сверху останется x.','Сократи x, подставь ноль в 1/(√(4+x) + 2). Ответ 1/4.'],
      [8,'sin u ∼ u, ln(1+u) ∼ u, 1 − cos u ∼ u²/2','Эквивалентности при u → 0 удобно применять в произведениях и дробях. В разностях главные члены могут сократиться.','lim (1 − cos 4x)/x², x → 0','Положи u = 4x. Замени числитель на эквивалентный (4x)²/2.','Сократи x². Ответ 8.'],
      [9,'0/0 и ∞/∞ → предел отношения производных','Правило Лопиталя применяй к дифференцируемым функциям с ненулевой производной знаменателя в проколотой окрестности, если у отношения производных есть предел.','lim (eˣ − 1)/x, x → 0','Подстановка даёт 0/0. Дифференцируй верх и низ отдельно.','eˣ/1 → 1. Проверь по эквивалентности eˣ − 1 ∼ x.']
    ],
    derivatives:[
      [1,'(xⁿ)′ = nxⁿ⁻¹, (eˣ)′ = eˣ, (ln x)′ = 1/x','Раздели сумму на слагаемые. Постоянный множитель выноси, производная константы равна нулю.','(3x⁴ − 2 ln x + 7)′','При x > 0 получаем 3·4x³ − 2·(1/x) + 0.','Ответ 12x³ − 2/x.'],
      [2,'(uv)′ = u′v + uv′, (u/v)′ = (u′v − uv′)/v²','В частном v ≠ 0. Сохрани порядок в числителе и возведи знаменатель в квадрат.','(x²/(x + 1))′','Числитель равен 2x(x + 1) − x².','Раздели на (x + 1)². Ответ x(x + 2)/(x + 1)² при x ≠ −1.'],
      [3,'(f(g(x)))′ = f′(g(x)) g′(x)','Иди от внешней функции к внутренней. Каждое звено даёт множитель.','(sin(3x²))′','У синуса производная косинус с тем же аргументом.','Умножь на (3x²)′ = 6x. Ответ 6x cos(3x²).'],
      [7,'F(x,y) = 0 ⇒ y′ = −Fₓ/Fᵧ при Fᵧ ≠ 0','При дифференцировании по x помни, что y зависит от x.','x² + y² = 25. Найди y′ в (3, 4).','2x + 2yy′ = 0. Вырази y′ = −x/y.','Подставь координаты. Ответ −3/4.'],
      [10,'y = f(a) + f′(a)(x − a)','Производная в точке даёт наклон касательной. При ненулевом наклоне нормаль имеет наклон −1/f′(a).','Найди касательную к y = x² при x = 2.','f(2) = 4, f′(2) = 4.','y = 4 + 4(x − 2) = 4x − 4. Проверь, что прямая проходит через (2, 4).']
    ],
    integrals:[
      [2,'∫ xⁿ dx = xⁿ⁺¹/(n+1) + C при n ≠ −1','На интервале определения проверь результат производной. Для n = −1 используй ln abs(x) + C.','∫ (3x² + 2/x) dx','Раздели сумму. Первое слагаемое даёт x³, второе 2 ln abs(x).','Ответ x³ + 2 ln abs(x) + C при x ≠ 0.'],
      [5,'u = g(x), du = g′(x) dx','Ищи внутреннюю функцию, производная которой уже есть рядом. Учитывай постоянный множитель.','∫ x cos(x²) dx','u = x², поэтому x dx = du/2.','Получаем sin(u)/2 + C. Вернись к x. Ответ sin(x²)/2 + C.'],
      [6,'∫ u dv = uv − ∫ v du','Выбирай u так, чтобы производная упрощала задачу. Удобный случай — многочлен и экспонента.','∫ x eˣ dx','u = x, dv = eˣ dx. Тогда du = dx, v = eˣ.','x eˣ − ∫ eˣ dx = (x − 1)eˣ + C.'],
      [9,'1/(x(x+1)) = 1/x − 1/(x+1)','При правильной рациональной дроби разложи знаменатель и найди коэффициенты у простых дробей.','∫ dx/(x² + x)','Приведи правую часть равенства к общему знаменателю. В числителе (x + 1) − x = 1.','Интегрируй отдельно. Получится ln abs(x) − ln abs(x + 1) + C.'],
      [12,'∫ₐᵇ f(x) dx = F(b) − F(a)','Для непрерывной функции найди первообразную и вычти значение на нижней границе. Постоянная сократится.','∫₁³ 2x dx','Первообразная x².','Вычти 1² из 3². Ответ 8.'],
      [14,'∫₁^∞ dx/xᵖ сходится при p > 1','Замени бесконечность на параметр и переходи к пределу после вычисления. Внутреннюю особенность проверяй с обеих сторон.','∫₁^∞ dx/x²','На [1, R] первообразная −1/x даёт 1 − 1/R.','При R → ∞ предел равен 1.']
    ]
  };
  const select=$('chooseSheet');
  select.innerHTML=entries.map(e=>`<option value="${e.id}">${e.title}</option>`).join('');
  const requested=new URLSearchParams(location.search).get('sheet');
  if(entries.some(e=>e.id===requested))select.value=requested;
  function sheet(){
    const {id,title,lessons}=entries.find(e=>e.id===select.value);
    const q=normalize($('findSheet').value);
    const rows=lessons.map((l,i)=>{
      if(guides[id])return guides[id].find(row=>row[0]===i)||[i];
      const ex=Practice.fixed(l,0);
      return [i,l.formula,l.theory,ex.question,...ex.steps,'Ответ · '+ex.answers.map(Practice.display).join(' · ')];
    });
    $('sheetTitle').textContent=title;
    $('sheetBody').innerHTML=rows.filter(row=>normalize([lessons[row[0]].title,...row,
      LessonNotes.search(id,row[0])].join(' ')).includes(q))
      .map(([i,rule,theory,question,...solution])=>`<article class="sheet-row"><h4>${i+1}. ${lessons[i].title}</h4>
      ${rule?`<div class="equation">${rule}</div><p>${theory}</p>
      <details><summary>Короткий пример</summary><p><b>${question}</b></p>
      <ol>${solution.map(s=>`<li>${s}</li>`).join('')}</ol></details>`:''}
      ${LessonNotes.theory(id,i)}
      <details><summary>Подробный разбор</summary>${LessonNotes.example(id,i,false)}</details>
      <a href="${link(id,i)}">К теме и практике →</a></article>`).join('')||'<p>Совпадений нет. Попробуй другое слово.</p>';
    $('expand').textContent='Показать все разборы';
  }
  select.onchange=()=>{$('findSheet').value='';sheet()};
  $('findSheet').oninput=sheet;
  $('expand').onclick=()=>{
    const items=[...$('sheetBody').querySelectorAll('details')],open=items.some(d=>!d.open);
    items.forEach(d=>d.open=open);
    $('expand').textContent=open?'Свернуть разборы':'Показать все разборы';
  };
  $('printSheet').onclick=()=>window.print();
  sheet();

  const date=new Intl.DateTimeFormat('ru-RU',{dateStyle:'long',timeStyle:'short'});
  const relative=new Intl.RelativeTimeFormat('ru',{numeric:'auto'});
  const releases=[...document.querySelectorAll('.release time')].map(el=>{
    const at=Date.parse(el.dateTime);
    el.textContent=date.format(at);
    const ago=document.createElement('span');
    ago.className='release__date';
    el.after(ago);
    return {at,ago};
  });
  $('elapsed').innerHTML=['дн','ч','мин','с'].map(u=>`<span><strong></strong> ${u}</span>`).join('');
  const fields=$('elapsed').querySelectorAll('strong');
  function tick(){
    const now=Date.now();
    const s=Math.max(0,Math.floor((now-releases[0].at)/1000));
    [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].forEach((n,i)=>{
      fields[i].textContent=String(n).padStart(2,'0');
    });
    for(const {at,ago} of releases){
      const dt=Math.max(0,(now-at)/1000);
      const [scale,unit]=dt>=86400?[86400,'day']:dt>=3600?[3600,'hour']:dt>=60?[60,'minute']:[1,'second'];
      ago.textContent=relative.format(-Math.floor(dt/scale),unit);
    }
  }
  tick();
  setInterval(()=>{if(!document.hidden&&location.hash==='#updates')tick()},1000);
  window.addEventListener('hashchange',tick);
  document.addEventListener('visibilitychange',tick);
})();
