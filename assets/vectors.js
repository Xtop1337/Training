(() => {
  'use strict';
  const $=id=>document.getElementById(id), board=$('board');
  const palette=['#3969e5','#d34859','#008a72','#9756d0','#cb760e'];
  const names=['Синий','Красный','Зелёный','Фиолетовый','Оранжевый'];
  const storage='training-vector-drawing-v1';
  // [x₁,y₁,x₂,y₂,цвет]. В историю кладём неизменяемые снимки.
  const sample=[[0,0,3,1,0],[3,1,5,3,2]];
  const house=[[-4,-3,4,-3,0],[4,-3,4,2,0],[4,2,0,5,1],[0,5,-4,2,1],[-4,2,-4,-3,0],
    [-4,2,4,2,1],[-1,-3,-1,0,2],[-1,0,1,0,2],[1,0,1,-3,2],[2,3.5,2,5,3],[2,5,3,5,3],[3,5,3,2.75,3]];
  let lines=[],selected=-1,color=0,mode='draw',drag=null,anchor=null;
  let past=[],future=[],scale=1;
  const fields=['x1','y1','x2','y2'].map($);
  const round=x=>Math.round(x*1000)/1000;
  const vector=([x,y,u,v])=>[round(u-x),round(v-y)];
  const length=([x,y])=>round(Math.hypot(x,y));
  const pair=p=>'('+p.map(round).join(', ')+')';
  const valid=v=>Array.isArray(v)&&v.length===5&&v.every(Number.isFinite)&&Number.isInteger(v[4])&&!!palette[v[4]]&&
    v.slice(0,4).every((x,i)=>Math.abs(x)<=(i%2?28:40))&&length(vector(v))>0;
  const point=(x,y)=>[420+40*scale*x,300-40*scale*y];
  const visible=([x,y])=>Math.abs(x*scale)<=10&&Math.abs(y*scale)<=7;
  const inside=v=>visible(v)&&visible(v.slice(2));
  const notify=s=>$('status').textContent=s;
  const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
  function fit(){
    while(scale>.25&&!lines.every(inside))scale/=2;
    $('scale').value=scale;
  }
  try{
    const saved=JSON.parse(localStorage.getItem(storage));
    if(Array.isArray(saved?.lines)&&saved.lines.every(valid)){
      lines=saved.lines;
      if([.25,.5,1,2].includes(saved.scale))scale=saved.scale;
    }
  }catch{}
  function save(){
    try{localStorage.setItem(storage,JSON.stringify({lines,scale}));notify('Рисунок сохранён в этом браузере.')}
    catch{notify('Автосохранение недоступно. Скачай SVG, чтобы сохранить рисунок.')}
  }
  function change(next,i=next.length-1){
    if(!next.every(valid)){notify('Укажи разные точки начала и конца в пределах сетки.');return}
    past.push(lines);
    if(past.length>100)past.shift();
    future=[];
    lines=next;
    anchor=drag=null;
    fit();select(i);save();
  }
  function restore(from,to){
    if(!from.length)return;
    to.push(lines);lines=from.pop();anchor=drag=null;fit();select(-1);save();
  }
  function select(i){
    selected=lines[i]?i:-1;
    const v=lines[selected];
    if(v){
      fields.forEach((f,k)=>f.value=v[k]);
      color=v[4];
    }
    $('selected').textContent=v?'Вектор № '+(selected+1):'Новый вектор';
    $('apply').disabled=$('remove').disabled=!v;
    $('undo').disabled=!past.length;
    $('redo').disabled=!future.length;
    $('download').disabled=$('clear').disabled=!lines.length;
    highlightColor();
    $('vectorList').innerHTML=lines.map((v,k)=>
      `<button data-index="${k}" aria-pressed="${k===selected}" style="--line-color:${palette[v[4]]}">
      <span>№ ${k+1} &nbsp; ${pair(vector(v))}</span><span>‖v‖ = ${length(vector(v))}</span></button>`
    ).join('')||'<p class="note">Проведи стрелку на сетке или введи координаты.</p>';
    draw();
  }
  function grid(ink){
    if(!$('axes').checked)return '';
    let s='';
    const unit=Math.max(1,1/scale);
    for(let k=-10;k<=10;k++){
      const p=k*unit;
      if(!visible([p,0]))continue;
      const [x,y]=point(p,p);
      const style=`stroke="${ink}" opacity="${k ? 0.14 : 0.55}" stroke-width="${k?1:1.8}"`;
      s+=`<path d="M${x} 10 V590" ${style}/>`;
      if(Math.abs(p*scale)<=7)s+=`<path d="M10 ${y} H830" ${style}/>`;
      if(k%2===0){
        s+=`<text x="${x-(k?0:10)}" y="321" text-anchor="middle">${p}</text>`;
        if(k&&Math.abs(p*scale)<=7)s+=`<text x="408" y="${y+5}" text-anchor="end">${p}</text>`;
      }
    }
    return `<g fill="${ink}" font-family="sans-serif" font-size="16">${s}<text x="818" y="289">x</text><text x="430" y="18">y</text></g>`;
  }
  function arrow(v,index,exporting,ink){
    const [x,y,u,w,k]=v,[px,py]=point(x,y),[qx,qy]=point(u,w);
    const d=Math.hypot(qx-px,qy-py);
    if(!d)return '';
    const dx=(qx-px)/d,dy=(qy-py)/d,h=Math.min(d*.4,15);
    const head=`${qx},${qy} ${qx-h*dx+h*.45*dy},${qy-h*dy-h*.45*dx} ${qx-h*dx-h*.45*dy},${qy-h*dy+h*.45*dx}`;
    const c=k===-1?ink:palette[k];
    let s=`<path d="M${px} ${py} L${qx-h*.7*dx} ${qy-h*.7*dy}" stroke="${c}" stroke-width="4" stroke-linecap="round" ${k===-1?'stroke-dasharray="8 7"':''}/>
      <polygon points="${head}" fill="${c}"/>`;
    if($('labels').checked){
      const tx=Math.max(17,Math.min(823,(px+qx)/2+18*dy));
      const ty=Math.max(17,Math.min(596,(py+qy)/2-18*dx+5));
      s+=`<text x="${tx}" y="${ty}" text-anchor="middle" fill="${c}" font-family="sans-serif" font-weight="600" font-size="19">${index<0?'Σ':index+1}</text>`;
    }
    if(!exporting&&index>=0&&mode==='edit'){
      s+=`<path d="M${px} ${py} L${qx} ${qy}" data-i="${index}" data-side="move" stroke="transparent" stroke-width="24"/>`;
      for(const [side,x,y] of [[0,px,py],[2,qx,qy]]){
        if(selected===index)s+=`<circle cx="${x}" cy="${y}" r="8" fill="white" stroke="${c}" stroke-width="3"/>`;
        s+=`<circle cx="${x}" cy="${y}" r="15" data-i="${index}" data-side="${side}" fill="transparent"/>`;
      }
    }
    return s;
  }
  function draw(preview,exporting=false){
    const list=preview||lines;
    const ink=exporting?'#16254c':'currentColor';
    let s=grid(ink);
    const sum=[0,0];
    for(const [i,v] of list.entries()){
      const [x,y]=vector(v);
      sum[0]=round(sum[0]+x);sum[1]=round(sum[1]+y);
      if(i!==selected||mode!=='edit')s+=arrow(v,i,exporting,ink);
    }
    if(mode==='edit'&&list[selected])s+=arrow(list[selected],selected,exporting,ink);
    if($('sum').checked&&visible(sum))s+='<g pointer-events="none">'+arrow([0,0,...sum,-1],-1,exporting,ink)+'</g>';
    if(exporting)return s;
    if(anchor){
      const [x,y]=point(...anchor);
      s+=`<circle cx="${x}" cy="${y}" r="7" fill="${palette[color]}"/>`;
    }
    board.innerHTML=s;
    $('count').textContent=list.length;
    $('sumValue').textContent=pair(sum);
    $('norm').textContent=length(sum);
    $('drawingHelp').textContent=mode==='edit'?'Тяни конец стрелки, чтобы изменить вектор, или середину, чтобы перенести его.':
      anchor?'Укажи конец стрелки. Esc отменяет первую точку.':
      $('chain').checked&&lines.length?'Укажи следующую вершину. Начало берётся из конца последнего вектора.':
      'Проведи стрелку мышью или пальцем. Можно отметить начало и конец двумя нажатиями.';
    if($('sum').checked&&!visible(sum))$('drawingHelp').textContent+=' Сумма за пределами сетки.';
  }
  function coords(e){
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse());
    const step=$('snap').checked?Math.max(1,1/scale):0.1;
    const clamp=(v,limit)=>round(Math.max(-limit/scale,Math.min(limit/scale,Math.round(v/step)*step)));
    return [clamp((p.x-420)/40/scale,10),clamp((300-p.y)/40/scale,7)];
  }
  function proposal(p){
    if(mode==='draw')return [...lines,[...drag.start,...p,color]];
    const v=lines[selected].slice();
    if(drag.side==='move'){
      for(let k=0;k<2;k++){
        const diff=p[k]-drag.start[k];
        v[k]=round(v[k]+diff);v[k+2]=round(v[k+2]+diff);
      }
    }else v.splice(+drag.side,2,...p);
    if(!inside(v))return lines;
    return lines.map((old,i)=>i===selected?v:old);
  }
  board.onpointerdown=e=>{
    if(drag||e.button!==0||!e.isPrimary)return;
    const p=coords(e);
    if(mode==='edit'){
      const hit=e.target.closest('[data-i]');
      if(!hit){select(-1);return}
      select(+hit.dataset.i);
      drag={start:p,side:hit.dataset.side};
    }else{
      const tail=$('chain').checked&&lines.length?lines.at(-1).slice(2,4):null;
      drag={start:anchor||tail||p};
    }
    drag.id=e.pointerId;
    board.setPointerCapture(e.pointerId);
  };
  board.onpointermove=e=>{
    if(drag?.id===e.pointerId)draw(proposal(coords(e)));
  };
  board.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const p=coords(e),next=proposal(p),tap=same(drag.start,p);
    drag=null;
    if(mode==='draw'&&tap){anchor=p;draw();return}
    if(mode==='edit'&&(tap||next===lines||!valid(next[selected]))){draw();return}
    change(next,mode==='edit'?selected:next.length-1);
  };
  function cancel(){drag=null;anchor=null;draw()}
  board.onpointercancel=cancel;
  $('modes').onclick=e=>{
    if(!e.target.dataset.mode)return;
    mode=e.target.dataset.mode;
    $('modes').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
    cancel();
  };
  $('colors').innerHTML=palette.map((c,i)=>`<button aria-label="${names[i]}" data-color="${i}" style="--swatch:${c}"></button>`).join('');
  function highlightColor(){
    $('colors').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.color===color));
  }
  $('colors').onclick=e=>{
    if(!e.target.hasAttribute('data-color'))return;
    color=+e.target.dataset.color;highlightColor();
    if(mode==='edit'&&selected>=0)change(lines.map((v,i)=>i===selected?[...v.slice(0,4),color]:v),selected);
  };
  $('vectorList').onclick=e=>{
    const item=e.target.closest('button');
    if(item){$('modes').children[1].click();select(+item.dataset.index)}
  };
  function enter(replace){
    const v=fields.map(f=>/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(f.value.trim())?round(Number(f.value.replace(',','.'))):NaN);
    v.push(color);
    if(!valid(v)||!inside(v)){notify('Укажи разные точки на видимой сетке. Дроби вводи через точку или запятую.');return}
    if(replace)change(lines.map((old,i)=>i===selected?v:old),selected);else change([...lines,v]);
  }
  $('add').onclick=()=>enter(false);
  $('apply').onclick=()=>enter(true);
  $('remove').onclick=()=>change(lines.filter((_,i)=>i!==selected),-1);
  $('clear').onclick=()=>change([]);
  $('undo').onclick=()=>restore(past,future);
  $('redo').onclick=()=>restore(future,past);
  $('triangle').onclick=()=>{$('sum').checked=true;$('labels').checked=true;change(sample)};
  $('house').onclick=()=>{$('sum').checked=false;$('labels').checked=false;change(house)};
  $('scale').onchange=e=>{
    const requested=Number(e.target.value);
    scale=requested;fit();cancel();save();
    if(scale!==requested)notify('Все точки должны оставаться видимыми.');
  };
  for(const id of ['axes','labels','sum','snap','chain'])$(id).onchange=cancel;
  document.addEventListener('keydown',e=>{
    if(e.target.closest('input,select,dialog')||drag)return;
    if(e.key==='Escape')cancel();
    if(e.key==='Delete'&&selected>=0)$('remove').click();
    if((e.metaKey||e.ctrlKey)&&['KeyZ','KeyY'].includes(e.code)){
      e.preventDefault();
      $(e.code==='KeyY'||e.shiftKey?'redo':'undo').click();
    }
  });
  $('download').onclick=()=>{
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="600" viewBox="0 0 840 600"><rect width="840" height="600" fill="#fff"/>${draw(null,true)}</svg>`;
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
    a.download='vectors.svg';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),15000);
  };
  fit();select(-1);
})();
