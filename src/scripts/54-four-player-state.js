/* Four-seat match state. Board owner is a side; hand/deck owner is a seat. */
(function(root){
  'use strict';
  function create(allies,boss){
    if(allies.length!==3)throw new Error('Three allied seats are required');
    return {version:1,mode:'three-against-one',revision:0,nextEvent:1,
      seats:[...allies,boss].map((p,id)=>({...p,id,playerId:p.playerId||'seat:'+id,side:id===3?1:0,
        controller:p.controller||(id===0?'human':'ai'),hand:p.hand||[],deck:p.deck||[],discard:p.discard||[],used:p.used||0,
        _merchantDrawPhases:p._merchantDrawPhases||0,_emeraldDrawPhaseLocked:!!p._emeraldDrawPhaseLocked})),
      ended:allies.map(p=>p.controller==='empty'),events:[]};
  }
  function seat(state,id){const p=state.seats[id];if(!p||p.id!==id)throw new Error('Unknown seat');return p;}
  function opponents(state,actorId){const side=seat(state,actorId).side;return state.seats.filter(p=>p.side!==side&&p.controller!=='empty').map(p=>p.id);}
  function targets(state,actorId,kind,targetId){
    const ids=opponents(state,actorId);
    if(kind==='maria'||kind==='cipher'||kind==='oligarch'||kind==='sofia'||kind==='detective'){
      if(!ids.includes(targetId))throw new Error('Choose an opposing player first');
      return [targetId];
    }
    return ids;
  }
  function event(state,actorId,kind,targetIds){
    seat(state,actorId);targetIds.forEach(id=>seat(state,id));
    const result={id:'effect:'+state.nextEvent++,actorSeatId:actorId,kind,targetSeatIds:[...targetIds],status:'pending'};
    state.events.push(result);state.revision++;return result;
  }
  function resolve(state,id){const e=state.events.find(e=>e.id===id);if(!e||e.status!=='pending')return false;e.status='resolved';state.revision++;return true;}
  // Transitional local-engine adapter: the actor is explicit and NEVER the viewed seat.
  // Only seat-owned fields are forwarded; board and Morale remain side-owned.
  function bindSide(state,sideObject,side,actor){
    for(const field of ['hand','deck','discard','name','originalDeckIds','_merchantDrawPhases','_emeraldDrawPhaseLocked']){
      Object.defineProperty(sideObject,field,{configurable:true,enumerable:true,
        get(){const p=seat(state,side===1?3:actor());return p[field];},
        set(value){const p=seat(state,side===1?3:actor());p[field]=value;}});
    }
  }
  function reaction(state,actorId,eligibleSeatIds){
    const e=event(state,actorId,'improvisor',eligibleSeatIds);
    e.visibleToSeatIds=state.seats.map(p=>p.id);
    e.eligibleSeatIds=[...eligibleSeatIds];
    return e;
  }
  function claimReaction(state,id,seatId){
    const e=state.events.find(e=>e.id===id);
    if(!e || e.kind!=='improvisor' || e.status!=='pending' || !e.eligibleSeatIds.includes(seatId))return false;
    e.respondingSeatId=seatId;e.status='claimed';state.revision++;return true;
  }
  function position(r,c){return r===1?{r:1+Math.floor(c/3),c:c%3+1}:{r:r>=2?r+1:r,c};}
  function adjacent(a,b,diagonal=false){if(a.z!==b.z)return false;const x=position(a.r,a.c),y=position(b.r,b.c),dr=Math.abs(x.r-y.r),dc=Math.abs(x.c-y.c);return diagonal?Math.max(dr,dc)===1:dr+dc===1;}
  function neighbors(board,z,r,c,diagonal=false){const found=[];(board[z]||[]).forEach((row,rr)=>row.forEach((card,cc)=>{if(adjacent({z,r,c},{z,r:rr,c:cc},diagonal))found.push({z,r:rr,c:cc,card,squareOnly:true});}));return found;}
  function chooseOpponent(state,actorId,kind){
    const ids=opponents(state,actorId);
    if(ids.length===1)return Promise.resolve(ids[0]);
    return new Promise(resolve=>{
      const rootEl=document.createElement('div');rootEl.className='four-seat-target';
      rootEl.setAttribute('role','dialog');rootEl.setAttribute('aria-modal','true');rootEl.setAttribute('aria-label','Choose an opponent');
      rootEl.innerHTML='<section><small>CHOOSE AN OPPONENT</small><h2></h2><p>Select whose hand this effect will target.</p><div class="four-seat-options"></div><footer>Choose a player to continue to card selection.</footer></section>';
      const frame=document.createElementNS('http://www.w3.org/2000/svg','svg');
      frame.setAttribute('class','four-seat-frame');frame.setAttribute('aria-hidden','true');
      const outline=document.createElementNS('http://www.w3.org/2000/svg','path');frame.append(outline);
      const panel=rootEl.querySelector('section');panel.prepend(frame);
      const resizeFrame=()=>{const w=panel.clientWidth,h=panel.clientHeight,d=16;frame.setAttribute('viewBox','0 0 '+w+' '+h);outline.setAttribute('d','M '+d+' 1 H '+(w-d)+' L '+(w-1)+' '+d+' V '+(h-d)+' L '+(w-d)+' '+(h-1)+' H '+d+' L 1 '+(h-d)+' V '+d+' Z');};
      const observer=new ResizeObserver(resizeFrame);observer.observe(panel);
      if(kind==='view-hand'){
        rootEl.classList.add('four-hand-picker');
        const close=document.createElement('button');close.type='button';close.className='four-hand-close';close.textContent='Close';
        const dismiss=()=>{observer.disconnect();rootEl.remove();resolve(null);};close.onclick=dismiss;panel.append(close);
        rootEl.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();dismiss();}});
      }
      rootEl.querySelector('h2').textContent=kind==='maria'?'Maria Song / Precise Shot':kind==='sofia'?'Sofia / Original Deck':kind==='detective'?'The Detective / Investigation':kind==='oligarch'?'Old Elite Oligarch / Oppression of the Old Elite':'Cipher / Flaming Lightning Storm';
      if(['oligarch','sofia','detective'].includes(kind)){rootEl.querySelector('p').textContent=kind==='oligarch'?'Choose whose top five deck cards to rearrange.':'Choose whose original deck this effect will use.';rootEl.querySelector('footer').textContent='Choose a player to continue.';}
      if(kind==='view-hand'){rootEl.querySelector('small').textContent='VIEW OPPONENT HAND';rootEl.querySelector('h2').textContent='Choose a hand to view';rootEl.querySelector('p').remove();rootEl.querySelector('footer').remove();}
      ids.forEach(id=>{
        const p=seat(state,id),b=document.createElement('button');b.type='button';
        const img=document.createElement('img');img.src=p.img||'blank.png';img.alt='';b.append(img);
        const name=document.createElement('strong');name.textContent=p.name;b.append(name);
        const count=document.createElement('span');count.textContent=['oligarch','sofia','detective'].includes(kind)?p.deck.length+' cards in deck':p.hand.length+' cards in hand';b.append(count);
        const action=document.createElement('em');action.textContent=kind==='view-hand'?'VIEW HAND':'TARGET PLAYER';b.append(action);
        b.onclick=()=>{if(typeof playSfx==='function')playSfx('modalConfirm');observer.disconnect();rootEl.remove();resolve(id);};rootEl.querySelector('.four-seat-options').append(b);
      });
      document.body.append(rootEl);rootEl.querySelector('button').focus();
      rootEl.addEventListener('keydown',ev=>{if(ev.key!=='Tab')return;const buttons=[...rootEl.querySelectorAll('button')];const i=buttons.indexOf(document.activeElement);ev.preventDefault();buttons[(i+(ev.shiftKey?-1:1)+buttons.length)%buttons.length].focus();});
    });
  }
  if(typeof document!=='undefined'){
    const style=document.createElement('style');style.textContent=`.four-seat-target{position:fixed;inset:0;z-index:25000;display:grid;place-items:center;background:#030a12df;color:#f6e6c7;font:14px Georgia;padding:24px}.four-seat-target section{position:relative;width:min(860px,95vw);padding:32px;box-sizing:border-box;background:linear-gradient(120deg,#09202c,#110f1c);border:0;clip-path:polygon(16px 0,calc(100% - 16px) 0,100% 16px,100% calc(100% - 16px),calc(100% - 16px) 100%,16px 100%,0 calc(100% - 16px),0 16px)}.four-seat-frame{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;fill:none;stroke:#bc9c58;stroke-width:1.5}.four-seat-frame path{vector-effect:non-scaling-stroke}.four-seat-target small{color:#32dce6;letter-spacing:3px}.four-seat-target h2{color:#eed496;font:24px Georgia;margin:14px 0}.four-seat-target p{color:#b0bec8}.four-seat-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:26px 0}.four-seat-options button{cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:16px;padding:24px 12px;border:1px solid #248b99;background:#07131f;color:#f6e6c7}.four-seat-options button:hover,.four-seat-options button:focus-visible{background:#123441;border-color:#f0d28c;outline:2px solid #e1bc62;outline-offset:3px}.four-seat-options img{width:80px;height:80px;object-fit:cover;border-radius:50%;border:2px solid #d6b160;outline:2px solid #28d9df;outline-offset:4px}.four-seat-options strong{font:18px Georgia}.four-seat-options span{color:#9eb4c4;font:13px Georgia}.four-seat-options em{font:10px Georgia;letter-spacing:2px;color:#40e1e8;border-top:1px solid #28717a;padding-top:14px;width:100%;text-align:center}.four-seat-target footer{border-top:1px solid #b5954d55;padding-top:18px;color:#bba66c;font-size:12px}@media(max-width:580px){.four-seat-options{grid-template-columns:1fr}.four-seat-target{overflow:auto;place-items:start center}}`;
    document.head.append(style);
  }
  root.FateFourPlayerState={create,seat,opponents,targets,event,resolve,bindSide,chooseOpponent,position,adjacent,neighbors,reaction,claimReaction};
})(typeof window!=='undefined'?window:globalThis);
