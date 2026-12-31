import {categoryPaths} from './category-icons.mjs';
import {start,totals,offers,endTurn} from '../../shared/companion.mjs?v=table3';
const sound=name=>window.playSfx?.(name);
import {SUPPORT_COMPANY_CATEGORIES as categories} from '../../shared/support-company.mjs';
const key='tabletop.v2', zones=['I','II','III'];
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const btn=(cmd,text,style='')=>`<button type="button" data-cmd="${cmd}" class="${style}">${text}</button>`;
const field=(label,name,value,min=0,max=999)=>`<div class="number-field"><label for="n-${name}">${label}</label>
  <div class="stepper"><button type="button" data-cmd="step -1" aria-label="Decrease ${label}">−</button>
  <input type="number" inputmode="numeric" id="n-${name}" required name="${name}" value="${value}" min="${min}" max="${max}">
  <button type="button" data-cmd="step 1" aria-label="Increase ${label}">+</button></div></div>`;
const turnSeconds=state=>state.roll??state.seconds;
const rollDuration=()=>20+Math.floor(Math.random()*101);


const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');

let host;
export async function open(pool){
  if(host?.isConnected)return;
  host=document.createElement('dialog');
  host.style.cssText='position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#070e18;color:#f9ecd0';
  host.id='game-companion';
  const root=host.appendChild(document.createElement('div')).attachShadow({mode:'open'});
  root.innerHTML='<link rel="stylesheet" href="src/styles/game-companion.css?v=table9"><main></main><aside hidden></aside>';
  const styles=root.querySelector('link');
  const ready=new Promise((resolve,reject)=>{
    styles.onload=resolve;
    styles.onerror=()=>reject(new Error('Companion styles unavailable'));
  });
  document.body.append(host);
  window.FateI18n?.watchScreen(root);
  try{await ready}catch(error){host.remove();throw error}
  const main=root.querySelector('main'),panel=root.querySelector('aside');
  let s=start(),deadline=0,history=[],submit,notice='',saved=true;
  try{s=JSON.parse(localStorage.getItem(key))||s}catch{}
  const byId=new Map(pool.map(c=>[String(c.id),c]));
  const who=i=>'Player '+(i+1);
  const owner=i=>'<b class="p'+i+'">'+who(i)+'</b>';
  const left=()=>deadline?Math.max(0,Math.ceil((deadline-Date.now())/1000)):s.remaining;
  function save(){
    try{localStorage.setItem(key,JSON.stringify({...s,remaining:left()}));saved=true}catch{saved=false}
  }
  function tick(){
    if(!s||!deadline)return;
    const t=left();
    const output=main.querySelector('time');
    if(output && output.textContent!==clock(t)){
      output.textContent=clock(t);
      if(t===10||!t)window.playSfx?.('navClick');
    }
    if(!t){deadline=0;s.remaining=0;notice='Time is up.';save();render()}
  }
  const timer=setInterval(tick,250);
  const pause=()=>{if(s){s.remaining=left();deadline=0;save();render()}};
  const hide=()=>{if(document.hidden)pause()};
  document.addEventListener('visibilitychange',hide);
  function close(){main.inert=false;panel.hidden=true;panel.innerHTML='';submit=null}
  function exit(){
    pause();clearInterval(timer);document.removeEventListener('visibilitychange',hide);
    host.close();host.remove();window.refreshPracticeMusic?.();
  }
  host.oncancel=e=>{e.preventDefault();if(panel.hidden)exit();else close()};
  function sheet(title,body,fn,label='Apply'){
    main.inert=true;submit=fn;
    panel.innerHTML=`<form><header><h2>${title}</h2>${btn('close','Close')}</header><article>${body}</article>${fn?`<footer><button class="gold">${label}</button></footer>`:''}</form>`;
    panel.hidden=false;
    panel.querySelector('article').scrollTop=0;
    panel.querySelector('button').focus({preventScroll:true});
  }
  panel.onsubmit=e=>{
    e.preventDefault();
    if(!submit)return;
    const data=Object.fromEntries(new FormData(e.target));
    const slot=panel.querySelector('.danger')?.dataset.cmd.split(' ')[1];
    sound(slot!=null && +data.fate>s.board[slot].fate?'fateGain':'modalConfirm');
    submit(data);
  };
function change(fn){
    s.remaining=left();
    history.push(structuredClone(s));
    if(history.length>40)history.shift();
    notice='';
    fn();close();save();render();
  }
  const players=(side=null)=>`<div class="pair">${[0,1].map(i=>`<label class="mode p${i}"><input type="radio" name="side" value="${i}" required ${i===side?'checked':''}>${who(i)}</label>`).join('')}</div>`;
  const art=c=>c?.img?`<img src="${esc(c.img)}" alt="">`:'';
  function markers(c){
    const n=c.counters||0,t=c.tracker;
    const tokens=n?'<i class="tokens" aria-label="'+n+' counters">'+
      '<b>✦</b>'.repeat(Math.min(n,3))+(n>3?'<em>+'+(n-3)+'</em>':'')+'</i>':'';
    if(!t)return tokens;
    const due=t.every && t.elapsed && t.elapsed%t.every===0;
    return tokens+'<i class="elapsed '+(due?'due':'')+'">T '+t.elapsed+(due?' ✓':'')+'</i>';
  }
  // Georgia has old-style numerals. Center the ink, including descenders,
  // while retaining the original advance width for the badge outline.
  const measure=document.createElement('canvas').getContext('2d');
  measure.font='900 100px Georgia,serif';
  const numerals=new Map();
  function badge(c){
    const base=Number(byId.get(c.id)?.fate);
    const value=String(c.fate);
    if(!numerals.has(value)){
      const m=measure.measureText(value);
      const x=(m.width+m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/200;
      const y=(100+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/200;
      numerals.set(value,'<svg width="'+m.width/100+'em" height="1em" overflow="visible"><text fill="currentColor" x="'+x+'em" y="'+y+'em">'+esc(value)+'</text></svg>');
    }
    return '<strong class="'+(c.fate>base?'up':c.fate<base?'down':'')+'">'+numerals.get(value)+'</strong>';
  }
  function render(){
    const side=i=>`<section class="p${i} ${s.active===i?'active':''}">
      <div class="vitals"><header><h2>${who(i)}</h2>${btn('morale '+i,'<span>♥</span> '+s.morale[i],'heart')}</header>
      <button type="button" class="meter" aria-label="Edit Player ${i+1} morale" data-cmd="morale ${i}"><i style="width:${Math.min(100,s.morale[i]/2)}%"></i></button>
      </div><div class="actions">${btn('call '+i,s.calls[i]?.chosen?'View recruit':'Call to Arms')}
      <button type="button" class="end" data-cmd="end ${i}" ${s.finished||s.active!==i?'disabled':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 9a9 9 0 1 0 .4 5M20 3v6h-6"/></svg>End Turn</button></div>

    </section>`;
    main.innerHTML=`<header>${btn('exit','‹ Main menu')}<h1>Game Companion</h1><div>${btn('undo','Undo')}${btn('new','New game')}</div></header>
      <div class="players">${side(0)}<section class="turn">
      <small>${s.finished?'Game complete':'Turn '+s.turn+' / 24 · '+who(s.active)}</small>
      ${btn('duration','<time>'+clock(left())+'</time>','clock')}
      <div>${btn('timer',deadline?'Pause':'Start')}${btn('reset','Reset')}<button type="button" data-cmd="random" aria-pressed="${s.roll!=null}">Randomized Time</button></div></section>${side(1)}</div>
      <div class="zones">${zones.map((name,z)=>{
        const scores=totals(s,z);
        return `<section><header><b class="p0">${scores[0]}</b><h3>Zone ${name}</h3><b class="p1">${scores[1]}</b></header>
        <div class="field"><div class="board">${s.board.slice(z*12,z*12+12).map((c,j)=>btn('cell '+(z*12+j),c?
          art(byId.get(c.id))+badge(c)+markers(c)+'<span>'+esc(c.name)+' · '+who(c.side)+'</span>':'<span>Place card</span>',c?'card p'+c.side:'empty')).join('')}</div></div></section>`;
      }).join('')}</div>
      <footer>${btn('status','+ Status effect','gold')}${s.statuses.map((e,j)=>btn('remove '+j,who(e.side)+' · '+esc(e.name)+(e.last?' · '+(e.last-s.turn+1)+(e.last===s.turn?' turn':' turns'):'')+' ×','chip p'+e.side)).join('')}<small role="status">${!saved?'Local saving unavailable':esc(notice)||(s.statuses.length?'':'Tap an empty square to place · Tap a card for +1 Fate · Hold for details')}</small></footer>`;
    main.querySelector('[data-cmd=undo]').disabled=!history.length;
    main.querySelector('[data-cmd=timer]').disabled=s.finished;
  }
  function add(index){
    sheet('Place a card',`<label>Who controls this card?</label>${players(s.active)}
      <label>Search by name or number<input type="search" placeholder="Search cards"></label><div class="results"></div>`);
    const input=panel.querySelector('input[type=search]');
    input.oninput=()=>{
      const q=input.value.toLowerCase().trim();
      const choices=pool.filter(c=>(c.id+' '+c.name+' '+c.ability).toLowerCase().includes(q));
      panel.querySelector('.results').innerHTML=choices.map(c=>btn('place '+c.id+' '+index,art(c).replace('<img ','<img loading=lazy ')+'<span>'+esc(c.name)+'</span>')).join('')||'No matching cards';
    };
    input.oninput();
  }
  function edit(index){
    const card=s.board[index];
    if(!card)return add(index);
    const t=card.tracker;
    sheet(esc(card.name),`<div class="detail">${art(byId.get(card.id))}<div>
        <div class="pair">${field('Fate','fate',card.fate)}${field('Counters','counters',card.counters||0)}</div>
        <label class="track"><input type="checkbox" name="track" ${t?'checked':''}> Track turns on the field</label>
        <div class="tracking" ${t?'':'hidden'}>
          <div class="pair">${field('Turns passed','elapsed',t?.elapsed??0)}${field('Repeat every','every',t?.every??(card.id==='106'?3:0),0,24)}</div>
          <p>Counts each completed turn. Set the interval to 0 to skip reminders.</p>
          <p class="cycles"></p>
        </div>
        ${players(card.side)}</div></div>`,d=>change(()=>{
          card.fate=+d.fate;card.side=+d.side;
          card.counters=+d.counters;
          card.tracker=d.track?{elapsed:+d.elapsed,every:+d.every}:null;
        }),'Save');
    const form=panel.querySelector('form');
    form.querySelector('header button').insertAdjacentHTML('beforebegin',btn('delete '+index,'Remove card','danger'));
    form.oninput=()=>{
      const {track,elapsed,every}=form.elements;
      form.querySelector('.tracking').hidden=!track.checked;
      elapsed.disabled=every.disabled=!track.checked;
      const n=+elapsed.value,k=+every.value;
      form.querySelector('.cycles').textContent=k>0?
        Math.floor(n/k)+' completed · Next at '+(n-n%k+k)+' turns':'';
    };
    form.oninput();
    panel.querySelector('[name=fate]').select();
  }
  function picker(label,name,options){
    return '<div>'+label+'<input type="hidden" name="'+name+'" value="'+esc(options[0])+'"><details><summary>'+esc(options[0])+'</summary><div class="options">'+
      options.map(v=>btn('choose',esc(v))).join('')+'</div></details></div>';
  }
  panel.addEventListener('change',e=>{if(e.target.matches('input[type=radio],input[type=checkbox]'))sound('tabSwitch')});
  panel.addEventListener('click',e=>{
    if(e.target.closest('summary'))sound('filterClick');
    for(const menu of panel.querySelectorAll('details[open]')){
      if(!menu.contains(e.target))menu.open=false;
    }
  });
  function status(){
    const names=['Shield Wall','Semper Fidelis','Time Stop','Artillery Distance','Visible Morale Umbrella','Poison Poison Fruit','Poop Throw','Administrative Bloat','Pampered Kitty'];
    sheet('Add status effect',`<label>Who activated the effect?</label>${players()}
      ${picker('Effect','kind',[...names,'Custom effect'])}
      <input name="custom" hidden maxlength="42" placeholder="Effect name">
      ${picker('Duration','duration',['Until removed',...Array.from({length:25-s.turn},(_,i)=>(i+1)+(i?' turns':' turn'))])}
      <small>Includes the current turn.</small>`,d=>{
        const name=d.kind==='Custom effect'?d.custom.trim():d.kind;
        const turns=parseInt(d.duration,10);
        if(name)change(()=>s.statuses.push({name,side:+d.side,last:turns?s.turn+turns-1:0}));
      },'Activate');
  }
  function call(i){
    const current=s.calls[i];
    if(!current){
      sheet(owner(i)+' · Call to Arms',`<div class="categories">${categories.map(c=>btn('category '+i+' '+c.id,'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(categoryPaths[c.id]||categoryPaths.tactics)+'"/></svg>'+esc(c.name))).join('')}</div>`);
      return;
    }
    const group=categories.find(c=>c.id===current.category);
    if(current.chosen){
      const card=byId.get(current.chosen);
      return sheet(owner(i)+' · Recruited',`<div class="recruited">${art(card)}
        <div><h3>${esc(card.name)}</h3><p>${esc(card.effect)}</p>
        <p>Take this card into your physical hand.</p></div></div>`);
    }
    sheet(owner(i)+' · '+esc(group.name),`
      <p>Choose one card for your hand.</p>
      <div class="offers">${current.ids.map(id=>{
        const c=byId.get(id);
        const content=art(c)+'<h3>'+esc(c.name)+'</h3><p>'+esc(c.effect)+'</p>';
        return btn('recruit '+i+' '+id,content);
      }).join('')}</div>`);
    panel.querySelector('form').classList.add('wide');
  }
  function addFate(i){
    const card=s.board[i];
    if(card&&card.fate<999){sound('fateGain');change(()=>card.fate++)}
  }
  // Mobile input consumes the release when this long press is handled.
  main.addEventListener('contextmenu',e=>{
    const button=e.target.closest('.board .card');
    if(!button||!panel.hidden)return;
    e.preventDefault();
    const i=Number(button.dataset.cmd.split(' ')[1]);
    if(window.FateMobileInput?.touchEvent(e)){
      sound('cardInfoOpen');
      return edit(i);
    }
    addFate(i);
  });
  root.addEventListener('click',e=>{
    const cmd=e.target.closest('button')?.dataset.cmd;
    if(!cmd)return;
    const [action,arg,value]=cmd.split(' '),i=Number(arg);
    if(action==='cell' && s.board[i] && window.FateMobileInput?.touchEvent(e)) return addFate(i);
    if(action==='place')window.playCardSetAudio?.(byId.get(arg),{voice:false});
    else if(action==='recruit')window.FateApprovedActivationSfx.play('support-call');
    else sound(({cell:'cardInfoOpen',close:'menuClose',exit:'backBtn',delete:'deckRemove',
      remove:'deckRemove',end:'endTurn',category:'categorySwitch',call:'menuOpen',
      undo:'modalCancel',new:'danger',status:'menuOpen',morale:'menuOpen',duration:'menuOpen'})[action]||'uiClick');
    switch(action){
      case 'step':{
        const input=e.target.parentElement.querySelector('input');
        if(i>0)input.stepUp();else input.stepDown();
        input.dispatchEvent(new Event('input',{bubbles:true}));
        return;
      }
      case 'choose':{
        const menu=e.target.closest('details'),input=menu.previousElementSibling;
        menu.querySelector('summary').textContent=input.value=e.target.textContent;
        menu.open=false;
        menu.querySelector('summary').focus();
        const custom=panel.querySelector('[name=custom]');
        custom.hidden=panel.querySelector('[name=kind]').value!=='Custom effect';
        custom.required=!custom.hidden;
        return;
      }
      case 'close':return close();
      case 'exit':return exit();
      case 'new':return sheet('New game','<p>Clear the board and reset both players?</p>',()=>change(()=>{deadline=0;s=start()}),'Start over');
      case 'undo':
        if(history.length){deadline=0;s=history.pop();notice='Last action undone';save();render()}return;
      case 'timer':
        if(deadline)return pause();
        if(!s.remaining)s.remaining=turnSeconds(s);
        deadline=Date.now()+1000*s.remaining;notice='';return render();
      case 'random':return change(()=>{
        s.roll=s.roll==null?rollDuration():null;
        s.remaining=turnSeconds(s);
        if(deadline)deadline=Date.now()+1000*s.remaining;
        notice=s.roll==null?'Fixed timer restored':'Randomized Time · 20–120 seconds each turn';
      });
      case 'reset':deadline=0;s.remaining=turnSeconds(s);notice='';save();return render();
      case 'duration':return sheet('Turn timer',field('Seconds per turn','duration',s.seconds,1,3600),d=>change(()=>{
        deadline=0;s.roll=null;s.remaining=s.seconds=+d.duration;
      }));
      case 'end':return change(()=>{
        const running=!!deadline;
        endTurn(s,i);
        if(!s.finished && s.roll!=null)s.remaining=s.roll=rollDuration();
        deadline=running&&!s.finished?Date.now()+s.remaining*1000:0;
      });
      case 'morale':return sheet(owner(i),field('Morale','morale',s.morale[i]),d=>change(()=>s.morale[i]=+d.morale));
      case 'cell':return edit(i);
      case 'place':{
        const side=Number(panel.querySelector('[name=side]:checked').value),def=byId.get(arg);
        return change(()=>s.board[+value]={id:arg,name:def.name,fate:Number(def.fate)||0,side});
      }
      case 'delete':return change(()=>s.board[i]=null);
      case 'status':return status();
      case 'remove':return change(()=>s.statuses.splice(i,1));
      case 'call':return call(i);
      case 'category':
        change(()=>{s.calls[i]={category:value,ids:offers(s,pool,i,value)}});
        return call(i);
      case 'recruit':
        change(()=>{s.calls[i].chosen=value});
        return call(i);
    }
  });
  render();
  host.showModal();
  window.refreshPracticeMusic?.();
}
