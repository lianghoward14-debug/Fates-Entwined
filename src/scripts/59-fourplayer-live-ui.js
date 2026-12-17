/* Presentation only: all match actions stay on the authoritative connection. */
(()=>{
 const state=()=>typeof G!=='undefined'&&G._phase7CurrentMultiplayer?G._fourPlayerOnline:null;
 // F8 captures the received authority state separately from what is painted.
 // Never export credentials, account storage, or transport authentication.
 window.exportHeadmasterStallReport=async function(){
  if(!state())return false;
  const capture=()=>{
   const received=window.fateAuthorityV3Beta?.report?.();
   const game=typeof G!=='undefined'?G:null;
   return {at:new Date().toISOString(),connected:received?.connected,
    receivedRevision:received?.revision,state:received?.state,
    presentationBatch:received?.presentationBatch,fatalError:received?.fatalError,
    displayed:window.FatePhase7CurrentMultiplayerUi?.report?.(),
    action:window.FateActionPresentation?.report?.(),
    locks:Object.fromEntries(['_actionPresentationLockUntil','_cinematicUiLockUntil','_placementUiLockUntil','_effectActivationPresentationLockUntil','_coordinatorSignatureUntil'].map(key=>[key,game?.[key]||0])),
    overlays:Array.from(document.querySelectorAll('.cc-overlay-v2,.effect-activation-cinematic,.support-company-cinematic,#modal.on')).map(el=>({classes:el.className,text:(el.textContent||'').slice(0,160)}))};
  };
  const samples=[capture()];
  if(typeof toast==='function')toast('Capturing Headmaster diagnostics…');
  await new Promise(resolve=>setTimeout(resolve,2000));samples.push(capture());
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,samples},null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='headmaster-stall-'+Date.now()+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
  if(typeof toast==='function')toast('Headmaster diagnostic report saved');return true;
 };
 document.addEventListener('keydown',event=>{if(event.key==='F8'&&!event.repeat&&state()){event.preventDefault();void window.exportHeadmasterStallReport();}},true);

 const fourOpponentSide=()=>state()?.seatId===3?0:1;
 let displaySeat=null,focusState=null,focusSeat=null,focusManual=false,focusEnded=false;
 window.getHeadmasterOpponentProfile=()=>{
  const game=typeof G!=='undefined'?G:null;if(!game)return null;
  const four=game._fourPlayerOnline||game._fourPlayerState;
  const viewer=game._fourPlayerOnline?.seatId??game._fourPlayerLocalSeat;if(!four||viewer!==3)return null;
  const identity=game._fourPlayerOnline?(game._onlineRoomCode||game):four;
  if(focusState!==identity){focusState=identity;focusSeat=null;focusManual=false;focusEnded=false;}
  const allies=four.seats.filter(s=>(s.side===0)&&s.kind!=='empty');
  const unfinished=allies.filter(s=>!four.ended[s.seatId??s.id]);
  const selected=allies.find(s=>(s.seatId??s.id)===focusSeat);
  const ended=selected?!!four.ended[focusSeat]:false;
  if(selected&&!focusEnded&&ended)focusManual=false;
  const pool=focusManual?allies:unfinished.length?unfinished:allies;
  if(!pool.some(s=>(s.seatId??s.id)===focusSeat)){const chosen=pool[Math.floor(Math.random()*pool.length)];focusSeat=chosen?.seatId??chosen?.id;}
  const seat=pool.find(s=>(s.seatId??s.id)===focusSeat);focusEnded=!!four.ended[focusSeat];return seat?{...seat,img:seat.photoURL||seat.img}:null;
 };

 window.cycleHeadmasterOpponent=()=>{
  const current=window.getHeadmasterOpponentProfile();if(!current)return false;
  const four=G._fourPlayerOnline||G._fourPlayerState,allies=four.seats.filter(s=>s.side===0&&s.kind!=='empty');
  const index=allies.findIndex(s=>(s.seatId??s.id)===focusSeat),next=allies[(index+1)%allies.length];
  focusSeat=next.seatId??next.id;focusManual=true;focusEnded=!!four.ended[focusSeat];
  if(typeof playSfx==='function')playSfx('tabSwitch');window.invalidateFateRenderCaches?.();renderGame();renderTopbarEffects();return true;
 };
 window.getFourPlayerStatusSeat=()=>{const p=window.getHeadmasterOpponentProfile?.();return p?(p.seatId??p.id):G._fourPlayerOnline?.seatId??G._fourPlayerLocalSeat;};
 document.addEventListener('click',event=>{if(event.target.closest('#opp-pic,[data-art="opp-pic"]')&&window.cycleHeadmasterOpponent()){event.preventDefault();event.stopImmediatePropagation();}},true);
 document.addEventListener('keydown',event=>{if(['Enter',' '].includes(event.key)&&event.target.closest('#opp-pic,[data-art="opp-pic"]')&&window.cycleHeadmasterOpponent()){event.preventDefault();event.stopImmediatePropagation();}},true);
 setInterval(()=>{if(!window.getHeadmasterOpponentProfile())return;document.querySelectorAll('#opp-pic,[data-art="opp-pic"]').forEach(el=>{el.style.pointerEvents='auto';el.style.cursor='pointer';el.title='View the next ally and their status effects';el.tabIndex=0;el.setAttribute('role','button');});},300);
 window.getLiveFourPlayerVisiblePlayer=player=>{
  const four=state();if(!four)return null;
  const side=four.seatId===3?1:0;if(player!==side)return null;
  const seat=four.seats.find(s=>s.seatId===(displaySeat??four.seatId)&&s.side===side);if(!seat)return null;
  if(seat.seatId===four.seatId)return G.players[side];
  return {...G.players[side],name:seat.name,img:seat.photoURL,hand:seat.hand.map(c=>({...CARDS.find(d=>d.id===c.id),...c,_fourPlayerSeat:seat.seatId})),deck:Array(seat.deckCount)};
 };
 const localCanMark=window.canMarkFourPlayerCard;
 window.canMarkFourPlayerCard=card=>{
  const four=state();
  return four ? four.seatId<3 && G.currentPlayer===0 && !four.ended[four.seatId] && (card?._fourPlayerSeat??card?.seatId)===four.seatId && card.owner===0 && four.seats.filter(s=>s.side===0&&s.kind!=='empty').length>1 : !!localCanMark?.(card);
 };
 const esc=value=>escapeHtml(String(value??''));
 function hands(opponents){
  const four=state();if(!four)return;
  const side=four.seatId===3?1:0,seats=four.seats.filter(s=>s.kind!=='empty' && (s.side!==side)===opponents);
  const show=seat=>{
   if(!opponents){displaySeat=seat.seatId;G.selectedHandCard=null;G.selectedBoardCard=null;G.placing=false;clearPlaceHighlights();closeModal();window.invalidateFateRenderCaches?.();renderGame();return;}
   showModal(seat.name+' — Hand','<div class="four-live-hand">'+seat.hand.map(card=>'<img src="'+esc(card.hidden?'back.png':(typeof getRuntimeCardImageSrc==='function'?getRuntimeCardImageSrc(card.img||card.id+'.png','detail'):card.img||card.id+'.png'))+'" alt="'+esc(card.hidden?'Hidden card':card.name)+'">').join('')+'</div>',[{label:'Back',action:()=>hands(opponents)},{label:'Close',action:closeModal}]);
  };
  showModal(opponents?'Choose an opponent hand':'Allied hands','<div class="four-live-hand-seats">'+seats.map(seat=>'<button data-four-live-seat="'+seat.seatId+'"><img src="'+esc(seat.photoURL||'blank.png')+'" alt=""><strong>'+esc(seat.name)+'</strong><span>'+seat.handCount+' cards</span></button>').join('')+'</div>',[{label:'Close',action:closeModal}]);
  document.querySelectorAll('[data-four-live-seat]').forEach(button=>button.onclick=()=>{if(typeof playSfx==='function')playSfx('uiClick');show(seats.find(s=>s.seatId===Number(button.dataset.fourLiveSeat)));});
 }
 function cycleHand(){
  const four=state();if(!four||four.seatId===3)return;
  const allies=four.seats.filter(s=>s.side===0&&s.kind!=='empty');
  const index=allies.findIndex(s=>s.seatId===(displaySeat??four.seatId));
  displaySeat=allies[(index+1)%allies.length].seatId;
  if(typeof playSfx==='function')playSfx('tabSwitch');
  G.selectedHandCard=null;G.selectedBoardCard=null;G.placing=false;clearPlaceHighlights();
  window.invalidateFateRenderCaches?.();
  renderGameImmediate({hand:true,piles:true,topbar:true});
  window.FateMatchRendererAdapter?.renderFromGameState({source:'allied-hand-switch'});window.FateCodexUi?.update();
 }
 document.addEventListener('keydown',event=>{if(state()&&event.target.closest('#my-pic,[data-art="my-pic"]')&&['Enter',' '].includes(event.key)){event.preventDefault();cycleHand();}},true);
 document.addEventListener('click',event=>{
  if(!state())return;
  if(event.target.closest('#my-pic,[data-art="my-pic"]')){event.preventDefault();event.stopImmediatePropagation();cycleHand();}
  else if(event.target.closest('#opp-hand-count,[data-hand-player="rival"],[data-action="opp-hand"],[data-text="opp-hand-count"]')){event.preventDefault();event.stopImmediatePropagation();window.showPlayerHandWindow(fourOpponentSide());}
 },true);
  function fitTeamBoard(){
    if(!state())return;
    document.querySelectorAll('#board .zone').forEach(zone=>{
      const rows=[...zone.querySelectorAll('.brow')];
      const lineCount=rows.reduce((n,row)=>n+Math.ceil((row.querySelector('.rcells')?.children.length||0)/(row.querySelector('.rcells')?.children.length===6?3:5)),0);
      const board=document.getElementById('board');
      const availableHeight=Math.min(zone.clientHeight,board.clientHeight);
      const width=Math.max(1,Math.floor(Math.min((zone.clientWidth-36)/5,(availableHeight-80-lineCount*4)/Math.max(1,lineCount)/1.4)));
      const height=Math.round(width*1.4);
      for(const [key,value]of Object.entries({'--cw':width+'px','--ch':height+'px','--zone-row-h':height+'px'}))zone.style.setProperty(key,value,'important');
      rows.forEach(row=>{const cells=row.querySelector('.rcells');if(!cells)return;const count=cells.children.length,columns=count===6?3:5,lines=Math.ceil(count/columns);for(const el of [cells,row]){el.style.setProperty('height',(lines*(height+2))+'px','important');el.style.setProperty('min-height','0','important');}cells.style.cssText+=';display:grid!important;grid-template-columns:repeat('+columns+','+width+'px)!important;grid-template-rows:repeat('+lines+','+height+'px)!important;gap:2px!important;width:'+(columns*(width+2)-2)+'px!important;grid-auto-flow:row!important;';[...cells.children].forEach(cell=>{cell.style.setProperty('width',width+'px','important');cell.style.setProperty('height',height+'px','important');cell.style.setProperty('min-width','0','important');cell.style.setProperty('min-height','0','important');});});
    });
  }
  window.appendLiveHeadmasterMark=function(card,acts){
    const live=G.board?.flat(2).find(c=>c&&c.iid===card?.iid);
    if(!live||!window.canMarkFourPlayerCard(live))return;
    const button=document.createElement('button');button.className='btn sm pri';button.textContent=live._fourPlayerProtected?'Unmark':'Mark';button.title='Protect this card from teammates and allied AI.';button.setAttribute('aria-pressed',String(!!live._fourPlayerProtected));
    button.onclick=async()=>{button.disabled=true;try{const accepted=await window.fatePhase7MarkAlliedCard(live,!live._fourPlayerProtected);if(accepted!==false)closeModal();}catch(e){toast(e.message||'Unable to mark card.');}finally{button.disabled=false;}};acts.append(button);
  };

 setInterval(()=>{
  const four=state(),button=document.querySelector('#fate-codex-ui-v19 [data-end]')||document.querySelector('[data-end]');
  let count=document.getElementById('four-live-ended');
  if(!four){
    displaySeat=null;count?.remove();button?.classList.remove('four-live-ended');
    if(document.documentElement.classList.contains('fourplayer-online-mode')){
      document.documentElement.classList.remove('fourplayer-online-mode','fourplayer-mode');
      window.FATE_RUNTIME_FORCE_DOM_BOARD=false;window.FATE_FOUR_PLAYER_MODE=false;
    }
    return;
  }
  fitTeamBoard();
  document.querySelectorAll('#my-pic,[data-art="my-pic"]').forEach(el=>{el.style.pointerEvents='auto';el.style.cursor='pointer';el.title='Switch allied hand';el.setAttribute('role','button');el.tabIndex=0;});
  const side=four.seatId===3?1:0;

  if(button){
   if(!count){count=document.createElement('small');count.id='four-live-ended';document.body.append(count);}
   const bounds=button.getBoundingClientRect();count.style.left=bounds.left+'px';count.style.top=(bounds.bottom+7)+'px';count.style.width=bounds.width+'px';
   count.textContent=four.seats.filter(s=>s.side===0&&s.kind!=='empty'&&four.ended[s.seatId]).length+'/'+four.seats.filter(s=>s.side===0&&s.kind!=='empty').length ;count.hidden=G.currentPlayer!==0||!document.getElementById('s-game')?.classList.contains('active')||button.getBoundingClientRect().width===0;count.title='Allies who have ended their turn';count.setAttribute('aria-label',count.textContent+' allies ended their turn');
   button.classList.toggle('four-live-ended',side===0&&four.ended[four.seatId]);
  }
 },250);
})();
