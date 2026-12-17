// node tests/lessons.cjs — проверка ссылок, текста и переключения шагов без зависимостей.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const cases=require('../assets/study-cases.js');
const notes=require('../assets/lesson-notes.js');
const counts=Object.fromEntries(require('../assets/courses.js').map(c=>[c.id,c.lessons.length]));
const read=file=>fs.readFileSync(file,'utf8');
for(const id of ['limits','derivatives','integrals']){
  const context=vm.createContext({console,document:{querySelector(){return {addEventListener(){}}},querySelectorAll(){return []}},window:{}});
  for(const [,script] of read(id+'.html').matchAll(/<script>([\s\S]*?)<\/script>/g)){
    if(!/Studio.sidebar|TopicPicker.start/.test(script))vm.runInContext(script,context);
  }
  counts[id]=vm.runInContext('TOPICS.length',context);
}
const pages={S:102,M:79,B:85,V:50,D:188,P:85,T:72,K:37};
let count=0,stepCount=0,click;
const context=vm.createContext({StudyCases:cases,document:{
  addEventListener(name,fn){if(name==='click')click=fn}
}});
vm.runInContext(read('assets/lesson-notes.js'),context);
assert.deepEqual(Object.keys(cases).sort(),Object.keys(counts).sort());
for(const [id,n] of Object.entries(counts)){
  assert.equal(cases[id].length,n,id);
  assert.equal(new Set(cases[id].map(x=>x.question)).size,n,id);
  for(const [i,item] of cases[id].entries()){
    const label=id+' '+i;
    const {source,theory,steps,question,check}=item;
    assert(item.pages.split(/[, –]+/).every(x=>+x>=(source==='S'?77:1)&&+x<=pages[source]),label);
    assert(theory.length===2&&theory.every(x=>x.length>65),label);
    assert(question && steps.length>=3 && check.length>30,label);
    const text=notes.theory(id,i)+notes.example(id,i);
    assert(notes.search(id,i).includes(item.pages),label);
    assert(!/undefined|NaN|⟦|⟧|¤/.test(text),label);
    assert.equal((text.match(/<li>/g)||[]).length,steps.length,label);
    assert.equal((text.match(/<sup>/g)||[]).length,(text.match(/<\/sup>/g)||[]).length,label);
    assert(!notes.example(id,i,false).includes('<button'),label);
    // Нажатия в одном примере должны влиять только на его собственные шаги.
    const list=steps.map(()=>({hidden:false,focus(){},scrollIntoView(){}}));
    const mode={setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]}},next={},end={};
    const root={querySelectorAll(){return list},querySelector(k){
      return {'[data-case-mode]':mode,'[data-case-next]':next,'.case-check':end}[k];
    }};
    mode.closest=next.closest=()=>root;
    const press=btn=>click({target:{closest:()=>btn}});
    press(mode);
    for(let j=1;j<list.length;j++){
      assert.equal(list.filter(x=>!x.hidden).length,j);
      assert(end.hidden && !next.hidden);
      press(next);
    }
    assert(!end.hidden&&next.hidden);
    press(mode);press(mode);
    assert(list.every(x=>!x.hidden)&&!end.hidden);
    count++;stepCount+=steps.length;
  }
}
for(const page of ['course','index','limits','derivatives','integrals']){
  const html=read(page+'.html'),scripts=[...html.matchAll(/<script src="assets\/([-\w]+)\.js"/g)].map(m=>m[1]);
  const last=page==='course'?'course':page==='index'?'catalog':'topic-picker';
  assert(scripts.indexOf('study-cases')>=0&&scripts.indexOf('study-cases')<scripts.indexOf('lesson-notes'));
  assert(scripts.indexOf('lesson-notes')<scripts.indexOf(last)&&html.includes('assets/lesson-notes.css'));
}
console.log(count,'тем,',stepCount,'шагов решения');
