// node tests/practice.cjs
function check(Courses,P){
  let checked=0;
  function assert(x,context){if(!x)throw Error('Ошибка проверки '+context)}
  for(const c of Courses)for(const l of c.lessons){
    assert(new Set([0,1,2,3].map(n=>P.fixed(l,n).question)).size===4,l.title);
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
    let last;
    for(let i=0;i<100;i++){const task=P.generate([l],i%3,last);assert(task.question!==last?.question,l.title);last=task}
  }
  for(const raw of ['','/','7/0','foo','1/2/3','Infinity','0x10'])assert(!Number.isFinite(P.parse(raw)),raw);
  assert(P.parse('−0,75')===-.75&&P.parse('-3/4')===-.75,'дроби');
  return checked;
}
console.log('Проверено вариантов:',check(require('../assets/courses.js'),require('../assets/practice.js')));
