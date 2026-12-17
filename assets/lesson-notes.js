/* Конспект и решение используют одну и ту же ссылку на источник. */
const LessonNotes = (() => {
  const cases=typeof module==='undefined'?StudyCases:require('./study-cases.js');
  const titles={
    S:'Системы линейных уравнений',
    M:'Математика. Часть II',
    B:'Элементы теории функций комплексного переменного',
    V:'Кратные, криволинейные и поверхностные интегралы',
    D:'Дифференциальные уравнения. Ряды. Функции комплексного переменного',
    P:'Теория вероятностей',
    T:'Физические и геометрические приложения интегрального исчисления',
    K:'Комплексные числа'
  };
  function source(p){
    const pages=p.source==='S'?'с. '+p.pages:'PDF, с. '+p.pages;
    return `<div class="case-ref"><span>${p.adapted?'Адаптированный пример':'По материалам пособия'}</span>
      ${titles[p.source]} · ${pages}${p.part?' · '+p.part:''}</div>`;
  }
  function format(s){
    return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
      .replace(/&lt;(\/?sup)&gt;/g,'<$1>')
      .replace(/⟦([^⟧]+)⟧/g,(_,raw)=>{
        const rows=raw.split('/').map(row=>row.split(','));
        const label=rows.map(row=>row.join(', ')).join('. Строка ');
        return `<span class="case-matrix" role="img" aria-label="Строка ${label}">${rows.map(row=>
          `<span>${row.map(v=>`<b>${v.replaceAll('-','−')}</b>`).join('')}</span>`).join('')}</span>`;
      });
  }
  function theory(id,i){
    const p=cases[id][i];
    return `<div class="case-theory">
      <div><strong>Как это работает</strong><p>${format(p.theory[0])}</p></div>
      <div><strong>На что обратить внимание</strong><p>${format(p.theory[1])}</p></div>
      ${source(p)}
    </div>`;
  }
  function example(id,i,interactive=true){
    const p=cases[id][i];
    return `<div class="case-solution">
      ${source(p)}
      <div class="case-question">${format(p.question)}</div>
      <div class="case-tools"><strong>Ход решения</strong>${interactive?
        '<button type="button" data-case-mode aria-pressed="false">По одному шагу</button>':''}</div>
      <ol class="case-steps">${p.steps.map(s=>`<li>${format(s)}</li>`).join('')}</ol>
      ${interactive?'<button type="button" data-case-next hidden></button>':''}
      <div class="case-check"><strong>Проверка</strong><p>${format(p.check)}</p></div>
    </div>`;
  }
  function search(id,i){
    const p=cases[id][i];
    return [titles[p.source],p.part,p.pages,...p.theory,p.question,...p.steps,p.check].join(' ').replace(/<\/?sup>/g,'');
  }
  function toggleStep(button){
    const root=button.closest('.case-solution');
    const mode=root.querySelector('[data-case-mode]'),next=root.querySelector('[data-case-next]');
    const steps=Array.from(root.querySelectorAll('.case-steps li'));
    const current=steps.filter(li=>!li.hidden).length;
    const visible=button===mode?(mode.getAttribute('aria-pressed')==='true'?steps.length:1):current+1;
    const all=visible>=steps.length;
    steps.forEach((li,i)=>li.hidden=i>=visible);
    root.querySelector('.case-check').hidden=!all;
    next.hidden=all;
    next.textContent=all?'':`Открыть шаг ${visible+1} из ${steps.length}`;
    mode.setAttribute('aria-pressed',String(!all));
    mode.textContent=all?'По одному шагу':'Показать всё';
    if(button===next){
      const step=steps[visible-1];
      step.tabIndex=-1;
      step.focus({preventScroll:true});
      step.scrollIntoView({block:'nearest'});
    }
  }
  if(typeof document!=='undefined')document.addEventListener('click',event=>{
    const button=event.target.closest('[data-case-mode],[data-case-next]');
    if(button)toggleStep(button);
  });
  return {theory,example,search};
})();
if(typeof module!=='undefined')module.exports=LessonNotes;
