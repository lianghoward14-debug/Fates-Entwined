// Measure before replacing the lesson DOM. Card instances, not picture URLs,
// distinguish different copies of the same card on the field.
export function motionEnabled(){
  return !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !document.documentElement.classList.contains('fate-low-effects');
}
function cardElements(root){
  return root.querySelectorAll('.battle img[data-iid]');
}
function valueOf(node){
  return Number(node.dataset.value??node.firstChild.nodeValue);
}
export function captureBoard(root,action){
  const cards=new Map(),offers=new Map(),meters=new Map();
  for(const img of cardElements(root)){
    const slot=img.parentElement;
    cards.set(img.dataset.iid,{
      img,rect:slot.getBoundingClientRect(),
      field:slot.classList.contains('occupied'),enemy:slot.classList.contains('side1')
    });
  }
  for(const img of root.querySelectorAll('.candidate img')){
    // Unchosen offers can also be present on the rival's field.
    if(img.closest('.candidate').dataset.do===action)offers.set(img.src,img.getBoundingClientRect());
  }
  for(const node of root.querySelectorAll('[data-meter]')){
    meters.set(node.dataset.meter,valueOf(node));
  }
  return {cards,offers,meters,turn:root.querySelector('.turn')?.textContent};
}

function travel(from,to,tilt=0){
  const dx=from.left+from.width/2-to.left-to.width/2;
  const dy=from.top+from.height/2-to.top-to.height/2;
  const scale=from.width/to.width;
  return [
    {transform:`translate(${dx}px,${dy}px) rotate(${tilt}deg) scale(${scale})`},
    {transform:`translate(${dx*.45}px,${dy*.45-26}px) rotate(${tilt*.45}deg) scale(${Math.max(1.1,scale*.68)})`,offset:.52},
    {transform:'scale(.96)',offset:.86},
    {transform:'none'}
  ];
}

export function animateBoard(root,before,mode){
  const board=root.querySelector('.battle');
  if(!board || !motionEnabled())return;
  const pending=[];
  const sound=key=>window.playSfx?.(key);
  const animate=(element,keyframes,duration,delay=0,fill='backwards')=>{
    const anim=element.animate(keyframes,{duration,delay,fill,easing:'cubic-bezier(.24,.64,.34,1)'});
    pending.push(anim.finished.catch(()=>{}));
    return anim;
  };
  const cards=[...cardElements(root)];
  const present=new Set(cards.map(img=>img.dataset.iid));
  const deck=board.querySelector('.deck').getBoundingClientRect();
  const discard=board.querySelector('.discard').getBoundingClientRect();
  let count=0,impact=0;
  for(const [iid,old] of before?.cards??[]){
    if(!old.field || present.has(iid))continue;
    const ghost=old.img.cloneNode();
    const {left,top,width,height}=old.rect;
    ghost.removeAttribute('data-iid');
    ghost.className='spent';
    ghost.style.cssText=`left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
    board.append(ghost);
    const destination=old.enemy?{left,top:-height,width:width*.7,height}:discard;
    const path=travel(destination,old.rect,old.enemy?-12:14).reverse();
    for(const frame of path)if(frame.offset!=null)frame.offset=1-frame.offset;
    path[2].opacity=1;
    path.at(-1).opacity=0;
    animate(ghost,path,380,count++*75).finished.then(()=>ghost.remove(),()=>ghost.remove());
  }
  if(count){
    sound('consolidate');
    impact=240;
  }
  const deal=mode==='deal';
  for(const [i,img] of cards.entries()){
    const slot=img.parentElement,field=slot.classList.contains('occupied');
    const old=before?.cards.get(img.dataset.iid);
    const offer=field ? null : before?.offers.get(img.src);
    if(!deal && !before?.turn && !offer)continue;
    const to=slot.getBoundingClientRect();
    if(!to.width)continue;
    if(old && old.field===field){
      const dx=old.rect.left-to.left;
      if(!field && Math.abs(dx)>2)animate(slot,[{translate:`${dx}px 0`},{translate:'0 0'}],230);
      continue;
    }
    const rival=slot.classList.contains('side1');
    const from=old?.rect??offer??deck;
    const delay=deal?i*66:impact;
    const duration=rival?370:deal?360:425;
    slot.style.zIndex=8;
    const path=rival ? [
      {transform:'translateY(-9%) rotate(-4deg) scale(1.13)',opacity:0,easing:'ease-out'},
      {transform:'translateY(-8%) rotate(-3deg) scale(1.1)',opacity:1,offset:.18,easing:'ease-in'},
      {transform:'scale(.96)',offset:.5,easing:'ease-out'},
      {transform:'scale(1.025)',offset:.72,easing:'ease-in-out'},
      {transform:'none'}
    ] : offer ? [
      {transform:`translate(${from.left+from.width/2-to.left-to.width/2}px,${from.top+from.height/2-to.top-to.height/2}px) scale(${from.width/to.width})`},
      {transform:'translate(0px,0px) scale(1)'}
    ] : travel(from,to,-7);
    const move=animate(slot,path,duration,delay);
    move.onfinish=()=>{slot.style.zIndex='';};
    if(field){
      if(!count)sound('supporterSet');
      animate(slot,[{boxShadow:'0 0 0 2px #ffdf8c, 0 0 32px 8px #ffcc55ba',filter:'brightness(1.5)'},{filter:'brightness(1)'}],320,delay+(rival?185:340),'none');
      impact=delay+(rival?185:320);
    }else if(!offer && (!deal || i===0))sound('draw');
  }
  const turn=board.querySelector('.turn');
  if(before?.turn && before.turn!==turn.textContent){
    sound('turnChange');
    animate(turn,[{opacity:.2,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],320);
  }
  if(mode==='activate'){
    const shield=board.querySelector('.shield');
    if(shield)animate(shield,[{opacity:0,transform:'scale(1.65)'},{opacity:1,transform:'scale(1)'}],480);
  }
  if(mode==='detail' && board.querySelector('.paying'))sound('consolidationModeOn');
  if(mode==='target')sound('fateGain');
  for(const node of board.querySelectorAll('[data-meter]')){
    const key=node.dataset.meter;
    const old=before?.meters.get(key),value=valueOf(node);
    if(old==null || old===value)continue;
    if(key.startsWith('life-')){
      const fill=node.closest('.life').querySelector('i');
      animate(fill,[{width:old/2+'%'},{width:value/2+'%'}],500,impact);
    }
    // Leave the old score visible until the arriving card touches down.
    if(impact && !key.startsWith('life-')){
      const previous=document.createElement('span');
      previous.textContent=old;
      previous.setAttribute('aria-hidden','true');
      previous.className='old-score';
      node.append(previous);
      animate(previous,[{opacity:1},{opacity:0}],90,impact).finished.then(()=>previous.remove(),()=>previous.remove());
    }
    animate(node,[{scale:1},{scale:1.38,filter:'brightness(1.75)',offset:.36},{scale:1}],400,impact);
    if(key.startsWith('z')||key.startsWith('life-')){
      const delta=document.createElement('span');
      delta.className='delta';
      delta.setAttribute('aria-hidden','true');
      delta.textContent=(value>old?'+':'')+(value-old);
      node.append(delta);
      animate(delta,[{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 -4px',offset:.26},{opacity:0,translate:'0 -25px'}],720,impact)
        .finished.then(()=>delta.remove(),()=>delta.remove());
    }
  }
  return Promise.all(pending);
}
