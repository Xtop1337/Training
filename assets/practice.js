const Practice = (() => {
  const lib=typeof module==='undefined'?Variety:require('./variety.js');
  const courses=typeof module==='undefined'?Courses:require('./courses.js');
  const topics=new WeakMap();
  for(const course of courses)course.lessons.forEach((lesson,i)=>topics.set(lesson,[course.id,i]));
  const numbers=Array.from({length:10},(_,i)=>i+1);
  const count=numbers.length;
  // Постоянные параметры не зависят от случайного генератора и порядка посещения.
  const variants=[[2,3,4],[3,4,5],[2,5,3],[4,3,2],[5,2,4],[3,6,5],
    [6,4,3],[2,3,4],[4,7,6],[7,5,2],[5,3,7]];
  // Исключаем совпадающие ответы в пределах темы, не меняя номера заданий.
  const choices={
    "linear": {
      "0": {
        "6": [8,2,8]
      },
      "1": {
        "1": [8,6,3]
      },
      "3": {
        "7": [9,5,4]
      },
      "4": {
        "10": [4,6,8]
      },
      "5": {
        "9": [3,7,8]
      },
      "6": {
        "1": [8,3,8],
        "7": [9,8,7]
      },
      "7": {
        "5": [7,9,6]
      },
      "8": {
        "6": [8,2,8]
      }
    },
    "vectors": {
      "2": {
        "6": [8,4,2]
      }
    },
    "calculus": {
      "2": {
        "2": [4,4,6],
        "3": [7,2,5]
      },
      "4": {
        "5": [7,6,3]
      }
    },
    "multiple": {
      "2": {
        "3": [5,4,7]
      },
      "8": {
        "2": [4,2,4],
        "6": [8,2,8]
      }
    },
    "physics": {
      "2": {
        "2": [4,4,6],
        "6": [8,4,2]
      },
      "3": {
        "1": [3,5,6],
        "5": [7,5,2],
        "6": [8,5,3]
      }
    },
    "ode": {
      "1": {
        "5": [7,3,8]
      },
      "2": {
        "3": [5,4,7],
        "4": [6,4,8]
      },
      "3": {
        "4": [6,5,9]
      },
      "4": {
        "4": [6,6,2]
      },
      "7": {
        "4": [8,7,3]
      }
    },
    "series": {
      "0": {
        "1": [3,2,3],
        "4": [6,2,6]
      },
      "2": {
        "2": [4,4,6]
      }
    },
    "analytic": {
      "2": {
        "5": [4,7,8]
      },
      "3": {
        "10": [4,5,7]
      }
    },
    "probability": {
      "0": {
        "4": [6,2,6],
        "8": [2,2,2],
        "10": [9,5,3]
      },
      "2": {
        "2": [4,4,6]
      },
      "3": {
        "6": [8,5,3]
      },
      "4": {
        "1": [3,6,7]
      },
      "10": {
        "10": [4,4,6]
      }
    }
  };
  function parameters(l,n){
    const [id,i]=topics.get(l);
    return choices[id]?.[i]?.[n]||variants[n];
  }
  function build(l,n,p){
    if(!n)return l.task(...p);
    return lib.build(l,...topics.get(l),n,...p);
  }
  function fixed(l,n){return build(l,n,parameters(l,n))}
  const sameAnswers=(p,q)=>q&&p.answers.length===q.answers.length&&
    p.answers.every((v,i)=>matches(v,q.answers[i]));
  const pick=items=>items[Math.floor(Math.random()*items.length)];
  function shuffled(items){
    const result=items.slice();
    for(let i=result.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }
  // Сначала резервируем ответы для задач с наименьшим выбором (например, ранг).
  // Если другой формат требует тот же ответ, подбираем другой набор параметров.
  function round(l,values,last){
    const candidates=numbers.map(n=>{
      const pool=[];
      for(let i=0;i<16;i++){
        const task=build(l,n,[pick(values),pick(values),pick(values)]);
        if(!pool.some(p=>sameAnswers(p,task)))pool.push({...task,variant:n});
      }
      return pool;
    }).sort((a,b)=>a.length-b.length);
    const result=[];
    let attempts=0;
    function fill(i){
      if(i===count)return true;
      if(++attempts>250)return false;
      for(const p of candidates[i]){
        if(result.some(q=>sameAnswers(p,q)))continue;
        result.push(p);
        if(fill(i+1))return true;
        result.pop();
      }
      return false;
    }
    // У постоянной подборки гарантирована уникальность даже при вырожденном ГСЧ.
    const queue=shuffled(fill(0)?result:numbers.map(n=>({...fixed(l,n),variant:n})));
    const first=queue.findIndex(p=>p.variant!==last?.variant&&!sameAnswers(p,last)&&p.question!==last?.question);
    if(first>0)[queue[0],queue[first]]=[queue[first],queue[0]];
    return queue;
  }
  function generate(lessons,level,last){
    const values=[[2,3,4],[2,3,4,5,6],[4,5,6,7,8,9]][level];
    if(lessons.length===1){
      const lesson=lessons[0];
      const ready=last?.lesson===lesson&&last.level===level&&last.queue?.length;
      const [task,...queue]=ready?last.queue:round(lesson,values,last);
      return {...task,lesson,level,queue};
    }
    const lesson=pick(lessons.filter(l=>l!==last?.lesson));
    for(const variant of shuffled(numbers)){
      const task=build(lesson,variant,[pick(values),pick(values),pick(values)]);
      if(task.question!==last?.question&&!sameAnswers(task,last))return {...task,lesson,variant,level};
    }
    const variant=numbers.find(n=>!sameAnswers(fixed(lesson,n),last));
    return {...fixed(lesson,variant),lesson,variant,level};
  }
  function parse(raw){
    const parts=raw.trim().replaceAll('−','-').replaceAll(',','.').split('/');
    if(parts.length>2||parts.some(s=>!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s.trim())))return NaN;
    const [a,b=1]=parts.map(Number);
    return b!==0&&Number.isFinite(b)?a/b:NaN;
  }
  function matches(x,y){
    return Number.isFinite(x)&&Math.abs(x-y)<=1e-9+Math.min(0.00005,Math.abs(y)*0.0005);
  }
  function display(x){
    if(Number.isInteger(x))return String(x);
    for(let d=2;d<=131072;d++){
      const n=Math.round(x*d);
      if(Math.abs(n-x*d)<1e-8)return n+'/'+d;
    }
    return String(+x.toPrecision(10)).replace('.',',');
  }
  return {count,numbers,fixed,build,parameters,generate,parse,matches,display};
})();
if(typeof module!=='undefined')module.exports=Practice;
