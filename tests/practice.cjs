// node tests/practice.cjs
function check(Courses,P){
  let checked=0, fixed=0;
  // Контрольные значения для второго типа заданий при a=2, b=3.
  const expected={
    linear:[[3,2],[7,2],[11],[2,3],[2,3,1],[2,5],[2,1],[6,9],[-3/2,1],[3,-5]],
    vectors:[[4,1],[3],[-6],[-6,6],[3],[2,2,3]],
    calculus:[[4],[-1,3],[-2],[10],[-13]],
    multiple:[[4],[609/2],[18],[156],[12],[6],[-12],[12],[-72]],
    physics:[[27],[10],[10],[8,4/3],[20,40]],
    ode:[[3/4],[3/2],[8],[2/5],[3],[7,29/3],[-2,3],[-3/4],[3,-2]],
    series:[[26/27],[1/4],[2/5],[5],[-2,3],[27/4],[8,1],[0,-12]],
    complex:[[8,-135],[-4,4],[-5/13,12/13],[0,8],[2,60],[2,8]],
    analytic:[[4,3],[2,3],[7/10,1/10],[-2,3],[8],[2/27],[1,5],[1/3]],
    probability:[[20],[21/25],[2/3],[1/4],[5/9],[2/3],[15/4,75/16],[1/5,3/5],[1/2,19],[1/6,1/3],[12],[3,4]]
  };
  const Coach=require('../assets/coach.js');
  assert(P.count===10 && P.numbers.every((n,i)=>n===i+1),'номера задач');
  function assert(x,context){if(!x)throw Error('Ошибка проверки '+context)}
  for(const c of Courses)for(const l of c.lessons){
    const known=expected[c.id][c.lessons.indexOf(l)];
    const actual=l.challenge(2,3).answers;
    assert(known.length===actual.length&&known.every((x,i)=>Math.abs(actual[i]-x)<1e-10),l.title);
    const bank=[0,...P.numbers].map(n=>P.fixed(l,n));
    assert(new Set(bank.map(p=>p.question)).size===11,l.title+' — повтор условия или разбора');
    // Прежние ключи прогресса должны указывать на те же условия.
    [[2,3,4],[3,4,5],[4,2,3],[5,5,2]].forEach((v,n)=>{
      assert(bank[n].question===l.task(...v).question,l.title+' — сменился номер '+n);
    });
    for(const [n,p] of bank.entries()){
      const context=l.title+' №'+n;
      const {labels,check}=p.labels?p:Coach.get(c.id,c.lessons.indexOf(l));
      assert(labels.length===p.answers.length&&labels.every(Boolean)&&check,context+' — поля');
      assert(p.steps.length>=3 && !/undefined|NaN|Infinity/.test(JSON.stringify(p)),context);
      assert(p.answers.every(x=>Number.isFinite(x)&&P.matches(P.parse(P.display(x)),x)&&!P.matches(x+1,x)),context);
      if(n)fixed++;
    }
    for(let a=2;a<=9;a++)for(let b=2;b<=9;b++)for(let k=2;k<=9;k++){
      const {answers,steps,question}=l.task(a,b,k);
      assert(steps.length>=3 && !/undefined|NaN/.test(question+steps),l.title);
      for(const x of answers){
        assert(Number.isFinite(x)&&P.matches(P.parse(P.display(x)),x)&&!P.matches(x+1,x),l.title+' '+x);
      }
      if(c.id==='probability'&&[1,2,3,4,7,9,10].includes(c.lessons.indexOf(l)))assert(answers.every(v=>v>=0&&v<=1),l.title);
      if(c.id==='linear'&&l.title==='Метод Гаусса'){
        const [x,y,z]=answers;
        assert(x+y+z===a+b+k&&2*x+3*y+z===2*a+3*b+k&&x+2*y+z===a+2*b+k,l.title);
      }
      checked++;
    }
    for(let a=2;a<=9;a++)for(let b=2;b<=9;b++){
      const p=l.challenge(a,b);
      assert(p.answers.length===p.labels.length && p.steps.length>=3 && p.formula && p.check,l.title);
      assert(!/undefined|NaN|Infinity/.test(JSON.stringify(p)),l.title);
      assert(p.answers.every(x=>Number.isFinite(x)&&P.matches(P.parse(P.display(x)),x)),l.title);
      checked++;
    }
    let last;
    for(let i=0;i<100;i++){const task=P.generate([l],i%3,last);assert(task.question!==last?.question,l.title);last=task}
  }
  for(const raw of ['','/','7/0','foo','1/2/3','Infinity','0x10'])assert(!Number.isFinite(P.parse(raw)),raw);
  assert(P.parse('−0,75')===-.75&&P.parse('-3/4')===-.75,'дроби');
  console.log('Заданий в темах:',fixed);
  return checked;
}
console.log('Проверено вариантов:',check(require('../assets/courses.js'),require('../assets/practice.js')));
