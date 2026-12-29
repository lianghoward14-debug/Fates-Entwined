/* Local three-against-one prototype. All cards retain their normal side owner. */
(() => {
  'use strict';
  function launchFourPlayerBoss(){
  if(document.getElementById('fourplayer-panel')) return;
  window.FATE_FOUR_PLAYER_MODE = true;
  let team = null;
  let busy = 0;
  // Each async effect owns a lock. Restoring a captured boolean can resurrect
  // a finished outer action when a picker callback completes out of order.
  function holdAlliedAction(){
    const session=team;
    busy++;
    let released=false;
    return function(){
      if(released)return;
      released=true;
      if(team===session)busy=Math.max(0,busy-1);
    };
  }
  const allySeats=()=>team.seats.filter(s=>s.controller!=='empty');
  const allyLimit=()=>allySeats().length===2?2:1;
  const active = () => !!(team && G._fourPlayer);
  function cleanupFourPlayerMatch(){
    if(!team && !G._fourPlayer)return;
    // Materialize seat-backed properties before releasing their actor closure.
    for(const [object,keys] of [[G,['supportsPlacedThisTurn','extraSupportsThisTurn','majaEffectThisTurn','maxSupportsPerTurn']],...(G.players||[]).map(p=>[p,['hand','deck','discard','name','originalDeckIds','_merchantDrawPhases','_emeraldDrawPhaseLocked']]),[G.erbsActive,['0','1']]]){
      if(!object)continue;
      for(const key of keys){
        const d=Object.getOwnPropertyDescriptor(object,key);
        if(d?.get && d.configurable)Object.defineProperty(object,key,{configurable:true,enumerable:d.enumerable,writable:true,value:object[key]});
      }
    }
    G._aiAbort=true;G._aiAborted=true;G._aiRunning=false;
    G._aiTurnToken=(G._aiTurnToken||0)+1;
    clearTimeout(G._aiKickoffTimer);clearInterval(G._aiRecoveryTimer);
    G._aiKickoffTimer=null;G._aiRecoveryTimer=null;
    window.FATE_MATCH_EPOCH=(window.FATE_MATCH_EPOCH||0)+1;
    team=null;busy=0;
    G._fourPlayer=false;delete G._fourPlayerState;delete G._fourPlayerLocalSeat;
    delete G._fourPlayerLandscapeActor;
    window.FATE_FOUR_PLAYER_MODE=false;window.FATE_RUNTIME_FORCE_DOM_BOARD=false;
    document.documentElement.classList.remove('fourplayer-mode');
    document.getElementById('fourplayer-ended-count')?.remove();
    document.getElementById('pt-overlay')?.classList.remove('on');
  }
  window.addEventListener('fate-screen-changed',event=>{
    if(event.detail.from==='s-game' && event.detail.to!=='s-game')cleanupFourPlayerMatch();
  });
  window.isFourPlayerAIProtected = card => !!(active() && team.view<3 && card?.owner===0 && card._fourPlayerSeat!==team.view && card._fourPlayerProtected);
  window.canMarkFourPlayerCard = card => G._fourPlayerOnline ? !!(G._fourPlayerOnline.seatId<3 && G.currentPlayer===0 && !G._fourPlayerOnline.ended[G._fourPlayerOnline.seatId] && card?._fourPlayerSeat===G._fourPlayerOnline.seatId && card.owner===0 && G._fourPlayerOnline.seats.filter(s=>s.side===0&&s.kind!=='empty').length>1) : !!(active() && !busy && G.currentPlayer===0 && card?.owner===0 && card._fourPlayerSeat===team.localSeat && team.seats.slice(0,3).filter(s=>s.controller!=='empty').length>1);
  window.getFourPlayerPromptSeat = function(opts={}){
    if(!active())return null;
    if(Number.isInteger(opts.fourPlayerSeat))return opts.fourPlayerSeat;
    const source=opts.sourceCard;
    if(source && Number.isInteger(source._fourPlayerSeat))return source._fourPlayerSeat;
    const side=Number.isInteger(opts.searchingPlayer)?opts.searchingPlayer:G.currentPlayer;
    return side===1?3:team.view;
  };
  window.routeFourPlayerPicker = function(candidates,opts,onConfirm){
    if(!active())return false;
    const seat=window.getFourPlayerPromptSeat(opts),owner=G._fourPlayerState.seats[seat];
    if(!owner || owner.controller!=='ai')return false;
    const max=Math.min(candidates.length,Math.max(0,Number(opts.maxCount??1)));
    const eligible=candidates.filter(entry=>!window.isFourPlayerAIProtected?.(entry.card||entry));
    const chosen=eligible.slice(0,max);
    return {handled:true,result:window.withFourPlayerSeat(seat,()=>onConfirm?.(chosen))};
  };
  const originalNewInstance = newInstance;
  newInstance = function(def){
    const card=originalNewInstance(def);
    if(active()) {card._fourPlayerSeat=Number.isInteger(def?._fourPlayerSeat)?def._fourPlayerSeat:(G.currentPlayer===1?3:team.view);delete card._fourPlayerProtected;}
    return card;
  };
  const save = () => {}; // Seat arrays are authoritative; no view-to-state copies.
  function select(index, internal = false){
    if(!active())return;
    if(!internal){
      team.displaySeat=index;if(typeof playSfx==='function')playSfx('tabSwitch');
      // Changing the inspected hand is presentation-only; do not queue it
      // behind an AI move, cinematic or pending board render.
      G.selectedHandCard=null;G.selectedBoardCard=null;G.placing=false;
      clearPlaceHighlights();
      window.invalidateFateRenderCaches?.();
      renderGameImmediate({hand:true,piles:true,topbar:true});
      window.FateMatchRendererAdapter?.renderFromGameState({source:'local-allied-hand-switch'});
      paint();window.FateCodexUi?.update();return;
    }
    if(internal) team.view = index;
    else {team.displaySeat = index;if(typeof playSfx==='function')playSfx('tabSwitch');}
    const seat = team.seats[team.view];
    G.selectedHandCard = null;
    G.selectedBoardCard = null;
    G.placing = false;
    if(G.currentPlayer === 0) G.supportsPlacedThisTurn = seat.used;
    if(busy) return;
    clearPlaceHighlights();
    window.invalidateFateRenderCaches?.();
    renderGame();
    paint();
  }
  function fitTeamBoard(){
    if(!active()) return;
    const board = document.getElementById('board');
    if(!board) return;
    board.querySelectorAll('.zone').forEach(zone=>{
      const rows = [...zone.querySelectorAll('.brow')];
      const columns = 5;
      const available = zone.clientWidth - 28;
      if(available <= 0) return;
      const width = Math.max(1,Math.floor((available-(columns-1)*2)/columns));
      const height = Math.round(width*1.4);
      for(const [key,value] of Object.entries({'--cw':width+'px','--ch':height+'px','--zone-row-h':(height+4)+'px'})) zone.style.setProperty(key,value,'important');
      rows.forEach(row=>{
        const cells=row.querySelector('.rcells');
        if(!cells) return;
        const count=cells.children.length;
        const rowColumns=count===6?3:5;
        cells.style.setProperty('display','grid','important');
        cells.style.setProperty('grid-template-columns','repeat('+Math.min(rowColumns,count)+', '+width+'px)','important');
        cells.style.setProperty('grid-template-rows','repeat('+Math.ceil(count/rowColumns)+', '+height+'px)','important');
        row.style.setProperty('height',(Math.ceil(count/rowColumns)*(height+2))+'px','important');
        cells.style.setProperty('height',(Math.ceil(count/rowColumns)*(height+2))+'px','important');
        cells.style.setProperty('grid-auto-flow','row','important');
        cells.style.setProperty('gap','2px','important');
        cells.style.setProperty('width',(Math.min(rowColumns,count)*width+(Math.min(rowColumns,count)-1)*2)+'px','important');
      });
    });
  }
  function paint(){
    if(!active()) return;
    if(!busy) fitTeamBoard();
    const endButton=document.querySelector('#fate-codex-ui-v19 [data-end]') || document.querySelector('[data-end]');
    if(endButton){
      let count=document.getElementById('fourplayer-ended-count');
      if(!count){count=document.createElement('div');count.id='fourplayer-ended-count';document.body.append(count);}
      count.textContent=team.seats.filter((s,i)=>s.controller!=='empty'&&team.ended[i]).length+'/'+allySeats().length;
      count.hidden=(team.localSeat===3 && G.currentPlayer===1)||!document.getElementById('s-game')?.classList.contains('active')||endButton.getBoundingClientRect().width===0;
      const bounds=endButton.getBoundingClientRect();
      count.style.cssText='position:fixed;z-index:12001;left:'+bounds.left+'px;top:'+(bounds.bottom+7)+'px;width:'+bounds.width+'px;bottom:auto;right:auto;font:700 10px system-ui;text-align:center;color:#efd18b;white-space:nowrap;pointer-events:none';
      endButton.classList.toggle('fourplayer-ended',G.currentPlayer===0 && team.ended[team.localSeat]);
      endButton.setAttribute('aria-pressed',String(G.currentPlayer===0 && team.ended[team.localSeat]));
    }
    const hud = document.getElementById('fourplayer-status');
    if(hud){
      const s = team.seats[team.view];
      hud.textContent = `${busy ? 'Allies are playing · ' : ''}${s.name} · Supporter ${s.used}/${allyLimit()} · Team ${G._moralePressure?.morale?.[0] ?? 200} / Headmaster ${G._moralePressure?.morale?.[1] ?? 400} Morale · Headmaster Call to Arms ${Math.max(0,(allySeats().length===2?4:6)-(G._supportCompanyUses?.[1] || 0))}/${allySeats().length===2?4:6} remaining`;
    }
    if(team.localSeat===3)return;
    const visiblePic = document.querySelector('[data-art="my-pic"]');
    if(visiblePic){visiblePic.title='View next allied hand';visiblePic.style.cursor='pointer';visiblePic.style.setProperty('pointer-events','auto','important');visiblePic.tabIndex=0;visiblePic.setAttribute('role','button');}
    const pic = document.getElementById('my-pic');
    if(pic && team.seats[team.displaySeat].img){
      if(!pic.querySelector('img[data-four-portrait]')){
        const image=document.createElement('img');
        image.setAttribute('data-four-portrait','true');
        image.src=team.seats[team.displaySeat].img;image.alt=team.seats[team.displaySeat].name;
        image.style.cssText='width:100%;height:100%;object-fit:cover;border-radius:50%';
        pic.replaceChildren(image);
      } else pic.querySelector('img[data-four-portrait]').src=team.seats[team.displaySeat].img;
    }
    if(pic){pic.title = 'Switch allied perspective';pic.style.cursor='pointer';pic.setAttribute('aria-label','Switch allied perspective');pic.setAttribute('role','button');pic.tabIndex=0;}
    const name = document.getElementById('my-name');
    if(name && team.localSeat!==3) name.textContent = team.seats[team.displaySeat].name;
  }
  window.getFourPlayerVisiblePlayer = function(player){
    if(!active() || player !== 0) return G.players[player];
    const seat = team.seats[team.displaySeat];
    // Active arrays may be replaced by discard/search effects. Keep the selected seat live.
    if(team.view === team.displaySeat) save();
    return {...G.players[0], name:seat.name, img:seat.img || null, hand:seat.hand, deck:seat.deck, discard:seat.discard};
  };
  const originalInit = initGameState;
  initGameState = function(...args){
    const enteringFour=window.FATE_FOUR_PLAYER_START_PENDING===true;
    window.FATE_FOUR_PLAYER_START_PENDING=false;
    cleanupFourPlayerMatch();
    for(const field of ['supportsPlacedThisTurn','extraSupportsThisTurn','majaEffectThisTurn','maxSupportsPerTurn']){
      const descriptor=Object.getOwnPropertyDescriptor(G,field);
      if(descriptor?.get)Object.defineProperty(G,field,{configurable:true,enumerable:true,writable:true,value:field==='maxSupportsPerTurn'?2:0});
    }
    window.FATE_FOUR_PLAYER_MODE=enteringFour;
    if(!enteringFour){
      document.documentElement.classList.remove('fourplayer-mode');
      document.getElementById('fourplayer-ended-count')?.remove();
      window.FATE_RUNTIME_FORCE_DOM_BOARD=false;
      originalInit(...args);return;
    }
    {const humanBoss=lobby.seats[3].occupant?.playerId===lobby.hostId;const key=humanBoss?'p1Deck':'p2Deck';const deck=lobby.randomized!==false&&!humanBoss?buildFreePlayRandomDeck():G[key];if(Array.isArray(deck)&&deck.length===40)G[key]=[...deck,...deck];}
    originalInit(...args);
    G._fourPlayer = true;
    const launchPanel=document.getElementById('fourplayer-panel');
    if(launchPanel) launchPanel.style.setProperty('display','none','important');
    G._devRewardsDisabled = true;
    G.maxSupportsPerTurn = 2;
    G._turnTimerSeconds = 0;
    const localSeat=lobby.seats.findIndex(s=>s.occupant?.playerId===lobby.hostId);
    G._fourPlayerLocalSeat=localSeat;G.humanPlayer=localSeat===3?1:0;G.aiPlayer=1-G.humanPlayer;
    const participants=lobby.seats.map((seat,id)=>{
      if(!seat.occupant)return {controller:'empty',kind:'empty',name:'Empty seat',hand:[],deck:[],used:0};
      const p=seat.occupant,human=p.kind==='human';
      const base=human?G.players[0]:id===3?G.players[1]:null;
      const deck=base?base.deck:shuffle(lobby.randomized===false?getPlayableAIDeck(p.profile):buildFreePlayRandomDeck()).map(id=>CARDS.find(c=>c.id===id)).filter(Boolean).map(c=>createCardInstance(c,0));
      const hand=base?base.hand:deck.splice(0,6);
      if(id===3)hand.push(...deck.splice(0,Math.max(0,9-hand.length)));
      [...hand,...deck].forEach(c=>{c._fourPlayerSeat=id;c.owner=id===3?1:0;if(c.controller!==undefined)c.controller=c.owner;});
      return {...base,name:p.name,rankElo:human?(USER_PROFILE.elo||600):(p.profile.elo||600),controller:p.kind,hand,deck,used:0,originalDeckIds:base?.originalDeckIds||[...hand,...deck].map(c=>c.id),img:human?getProfileImgSrc():getAIProfileImg(p.profile,'circle')};
    });
    team={localSeat,view:localSeat===3?participants.findIndex(s=>s.controller!=='empty'):localSeat,displaySeat:localSeat===3?participants.findIndex(s=>s.controller!=='empty'):localSeat,ended:[false,false,false],aiActions:[0,0,0],seats:participants.slice(0,3)};
    const roster=window.FateFourPlayerState.create(team.seats,participants[3]);
    G._fourPlayerState=roster;
    team.seats=roster.seats.slice(0,3);
    team.ended=roster.ended;
    if(G._moralePressure){G._moralePressure.morale=[200,allySeats().length===2?300:400];G._moralePressure.maxMoraleByPlayer=[...G._moralePressure.morale];}
    for(const [field,key] of [['supportsPlacedThisTurn','used'],['extraSupportsThisTurn','extraSets'],['majaEffectThisTurn','majaFree']]){
      const bossInitial=G[field];roster.seats[3][key]=bossInitial;
      Object.defineProperty(G,field,{configurable:true,enumerable:true,get(){return roster.seats[G.currentPlayer===1?3:team.view][key]||0;},set(value){roster.seats[G.currentPlayer===1?3:team.view][key]=value;}});
    }
    let normalBossLimit=3;
    Object.defineProperty(G,'maxSupportsPerTurn',{configurable:true,enumerable:true,get(){return G.currentPlayer===0?allyLimit():normalBossLimit;},set(value){if(G.currentPlayer===1)normalBossLimit=value;}});
    window.FateFourPlayerState.bindSide(roster,G.players[0],0,()=>team.view);
    window.FateFourPlayerState.bindSide(roster,G.players[1],1,()=>3);
    // The next-draw buff belongs to its activating seat, not the shared side.
    G.erbsActive=[false,false];
    for(const side of [0,1])Object.defineProperty(G.erbsActive,side,{configurable:true,enumerable:true,get(){return !!roster.seats[side===1?3:team.view].erbsActive;},set(value){roster.seats[side===1?3:team.view].erbsActive=!!value;}});

    window.FATE_RUNTIME_FORCE_DOM_BOARD = true;
    document.documentElement.classList.add('fourplayer-mode');
  };
  window.getFourPlayerActingSeat = ()=>active()?team.view:null;
  window.getFourPlayerSupporterLimit = player=>{
    if(!active() || player!==0)return null;
    const id=busy?team.view:team.displaySeat;
    return {used:team.seats[id].used,max:allyLimit()+(team.seats[id].extraSets||0),reached:team.seats[id].used>=allyLimit()+(team.seats[id].extraSets||0)};
  };
  const originalCap = isSupporterHardCapReached;
  isSupporterHardCapReached = function(player){

    return originalCap(player);
  };
  const originalSupport = triggerDonJulioSupporterSet;
  triggerDonJulioSupporterSet = function(card,...args){
    if(active() && card.owner === 0){
      card._fourPlayerSeat = team.view;

      paint();
    }
    return originalSupport(card,...args);
  };
  const originalHandLimit = enforceHandLimit;
  enforceHandLimit = function(player, options = {}){
    if(!active() || player !== 0) return originalHandLimit(player,options);
    const seat = Number.isInteger(options.fourPlayerSeat) ? options.fourPlayerSeat : team.view;
    if(busy){
      const game=G;
      setTimeout(()=>{if(G===game && active()) enforceHandLimit(player,{...options,fourPlayerSeat:seat});},100);
      return false;
    }
    const previous = team.view;
    if(seat !== previous) select(seat,true);
    if(team.seats[seat].controller==='ai'){
      try {return originalHandLimit(player,{...options,automatic:true});}
      finally {save();if(previous !== seat) select(previous,true);}
    }
    // Human discard choices must show the human's hand and keep it selected.
    if(getHandLimitCount(0) > getActiveHandLimit(0)){
      team.displaySeat=seat;
      return originalHandLimit(player,options);
    }
    if(previous !== seat) select(previous,true);
    return false;
  };
  window.withFourPlayerSeat = async function(id,action){
    if(!active())return action();
    const session=team;
    const previous=team.view,previousAI=G.aiPlayer;
    const release=holdAlliedAction();
    const side=id===3?1:0;
    G.aiPlayer=G._fourPlayerState.seats[id].controller==='ai'?side:1-side;
    if(id!==3)select(id,true);
    try{return await action();}
    finally{if(team===session){select(previous,true);release();G.aiPlayer=previousAI;}}
  };
  async function armyOrdersPlacement(card,action){
    const target=window.getArmyOrdersSeat?.(card);
    if(!active() || target==null || G._armyOrdersResolving || G.currentPlayer!==0)return action();
    if(busy || team.ended[team.localSeat]){toast('Finish your current action first.');return;}
    const issuer=team.localSeat,from=team.seats[issuer],to=team.seats[target],index=from.hand.findIndex(c=>c.iid===card.iid);
    if(index<0)return action();
    const selected=G.selectedHandCard,placing=G.placing,used=to.used||0,extra=to.extraSets||0;
    const payerUsed=from.used||0,payerExtra=from.extraSets||0;
    from.hand.splice(index,1);to.hand.push(card);card._fourPlayerSeat=target;
    to.used=payerUsed;to.extraSets=payerExtra;G._armyOrdersResolving=true;G._armyOrdersPayerSeat=issuer;
    try{return await window.withFourPlayerSeat(target,async()=>{
      G.aiPlayer=1; // The issuer still chooses the placement and tributes.
      G.selectedHandCard=selected==null?null:to.hand.findIndex(c=>c.iid===card.iid);G.placing=placing;
      const result=await action();
      // Keep the beneficiary bound through placement animations and effect choices.
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      while(G.placing||G._consolidating||G.pendingEffect||G._whenSetEffectsResolving||G._handLimitDiscard||G.board.flat(2).some(c=>c?._fourPlayerSeat===target&&c._onlineSetResolutionPending)||(typeof getInteractionAnimationDelayMs==='function'&&getInteractionAnimationDelayMs()>0))await new Promise(r=>setTimeout(r,50));
      return result;
    });}finally{
      from.used=payerUsed+Math.max(0,(to.used||0)-payerUsed);
      const delta=(to.extraSets||0)-payerExtra;from.extraSets=payerExtra+Math.min(0,delta);to.extraSets=extra+Math.max(0,delta);to.used=used;
      const remaining=to.hand.findIndex(c=>c.iid===card.iid);
      if(remaining>=0){to.hand.splice(remaining,1);from.hand.splice(Math.min(index,from.hand.length),0,card);card._fourPlayerSeat=issuer;}
      else delete G._armyOrders?.[card.iid];
      delete G._armyOrdersResolving;delete G._armyOrdersPayerSeat;renderGame({board:true,hand:true,piles:true,topbar:true});
    }
  }
  const armyOrdersResolveSet=resolveSetCardAfterPlacement;
  resolveSetCardAfterPlacement=async function(card,...args){
    if(!active()||!G._armyOrdersResolving)return armyOrdersResolveSet(card,...args);
    const previous=G.aiPlayer;G.aiPlayer=G._fourPlayerState.seats[card._fourPlayerSeat]?.controller==='ai'?0:1;
    try{return await armyOrdersResolveSet(card,...args);}finally{G.aiPlayer=previous;}
  };
  window.resolveSetCardAfterPlacement=resolveSetCardAfterPlacement;
  const armyOrdersClickCell=clickCell;
  clickCell=function(...args){const card=G.placing&&G.selectedHandCard!=null?G.players[G.currentPlayer]?.hand?.[G.selectedHandCard]:null;return card?armyOrdersPlacement(card,()=>armyOrdersClickCell(...args)):armyOrdersClickCell(...args);};
  const armyOrdersConsolidate=doConsolidate;
  doConsolidate=function(card,...args){return armyOrdersPlacement(card,()=>armyOrdersConsolidate(card,...args));};
  window.getFourPlayerOpponentSeats = function(side){
    if(!active()) return [G.players[1-side]];
    return G._fourPlayerState.seats.filter(p=>p.side!==side&&p.controller!=='empty');
  };
  window.distributeFourPlayerHandCard = function(sourceSide,card,kind){
    const state=G._fourPlayerState;
    const recipients=window.getFourPlayerOpponentSeats(sourceSide);
    const event=window.FateFourPlayerState.event(state,sourceSide===1?3:team.view,kind,recipients.map(p=>p.id));
    recipients.forEach((recipient,index)=>{
      const copy=index===0?card:{...structuredClone(card),iid:createCardInstance(card,recipient.side).iid};
      copy._fourPlayerSeat=recipient.id;
      copy._fourPlayerEffectId=event.id;
      copy.owner=recipient.side;
      recipient.hand.push(copy);
    });
    window.FateFourPlayerState.resolve(state,event.id);
    return true;
  };
  window.chooseFourPlayerOpponent = async function(side,kind){
    if(!active())return G.players[1-side];
    const state=G._fourPlayerState, actor=side===1?3:team.view;
    const ids=window.FateFourPlayerState.opponents(state,actor);
    const chosen=G.aiEnabled && side===G.aiPlayer
      ? ids.slice().sort((a,b)=>(['oligarch','sofia','detective'].includes(kind)?state.seats[b].deck.length-state.seats[a].deck.length:state.seats[b].hand.length-state.seats[a].hand.length))[0]
      : await window.FateFourPlayerState.chooseOpponent(state,actor,kind);
    return state.seats[chosen];
  };
  const originalReaction=executeReaction;
  executeReaction=function(candidate,actionData){
    if(!active())return originalReaction(candidate,actionData);
    const seat=Number.isInteger(candidate.seatId)?candidate.seatId:(candidate.card._fourPlayerSeat??(candidate.card.owner===1?3:team.localSeat));
    if(candidate._fourPlayerReactionId && !window.FateFourPlayerState.claimReaction(G._fourPlayerState,candidate._fourPlayerReactionId,seat))return Promise.resolve(true);
    return window.withFourPlayerSeat(seat,async()=>{
      const session=team;
      const previousAI=G.aiPlayer;
      // Human reactions may interrupt allied AI on the same side.
      G.aiPlayer=G._fourPlayerState.seats[seat].controller==='ai'?candidate.card.owner:1-candidate.card.owner;
      try{return await originalReaction(candidate,actionData);}
      finally{if(team===session){G.aiPlayer=previousAI;const e=G._fourPlayerState.events.find(e=>e.id===candidate._fourPlayerReactionId);if(e){e.status='resolved';G._fourPlayerState.revision++;}}}
    });
  };
  window.withFourPlayerSeatSync = function(id,action){
    if(!active() || id===3)return action();
    const previous=team.view;team.view=id;
    try{return action();}finally{team.view=previous;}
  };
  const originalDraw = drawCard;
  drawCard = async function(player,count=1,options={}){
    if(!active())return originalDraw(player,count,options);
    if(!options.drawPhase)return originalDraw(player,count,{...options,suppressPresentation:options.suppressPresentation || (player===0&&team.view!==team.localSeat)});
    if(player === 1) return originalDraw(player,options.merchantDrawReduction?1:2,options);
    const session=team;
    const view = team.view;
    const release=holdAlliedAction();
    try {for(let i=0;i<3;i++){
      if(team!==session)return;
      select(i,true);
      const seat=team.seats[i];
      if(seat.controller==='empty')continue;
      if(seat._merchantDrawPhases>0){seat._merchantDrawPhases--;continue;}
      if(seat._emeraldDrawPhaseLocked)continue;
      await originalDraw(0,count,{...options,suppressPresentation:i!==team.localSeat,sequentialHandReveal:i===team.localSeat && options.sequentialHandReveal});
      save();
    }} finally {if(team===session){select(view,true);release();}}
    if(team!==session)return;
    renderGame();paint();
  };
  const originalAITurn=runAITurn;
  runAITurn=function(...args){if(active() && (G.currentPlayer===0 || G._endgameResolved))return;return originalAITurn(...args);};
  const originalNext = nextPlayerTurn;
  nextPlayerTurn = async function(...args){
    if(active() && G.currentPlayer === 1){team.seats.forEach(s=>{s.used=0;s.extraSets=0;s.majaFree=false;});team.ended.splice(0,3,...team.seats.map(s=>s.controller==='empty'));team.aiActions=[0,0,0];}
    return originalNext(...args);
  };
  // Allies share the main phase; only individual effect transactions are serialized.
  let nextAlly = 1;
  let nextActionAt = 0;
  function blockingTeamModal(){
    const modal=document.querySelector('#modal.on');
    return !!modal&&!window.isHeadmasterRecruitmentBrowserOpen();
  }
  window.isHeadmasterRecruitmentBrowserOpen=()=>active()&&!G.pendingEffect&&!G._handLimitDiscard&&!G._reactionPending&&!!(document.querySelector('#modal.on .sc-category-window,#modal.on .di-window:has(.sc-panel),.sc-royal-overlay,.sc-roster-overlay')||document.querySelector('#modal.on .card-discard-confirm-kicker')?.textContent.includes('Call to Arms'));
  async function tickAllies(){
    // Reactions can temporarily hand control to the human and cancel the normal
    // AI kickoff. Resume the Headmaster only after that transaction has ended.
    if(active()&&!busy&&G.currentPlayer===1&&G.aiPlayer===1&&G.phase==='main'&&!G._aiRunning&&!G._endgameResolved&&!G.pendingEffect&&!G._handLimitDiscard&&!G._havanoDeploying&&!G._consolidating&&!G._whenSetEffectsResolving&&!G._actionPresentationActive&&!blockingTeamModal()&&Date.now()>=nextActionAt){
      nextActionAt=Date.now()+900;void originalAITurn();return;
    }
    if(!active() || G._endgameResolved || (team.localSeat!==3 && !team.ended[team.localSeat]) || busy || G.currentPlayer !== 0 || G.phase !== 'main' || G._aiRunning
      || G._consolidating || G.pendingEffect || G._whenSetEffectsResolving
      || G._actionPresentationActive || G._handLimitDiscard
      || (!team.ended.every(Boolean) && (G.placing || G.selectedHandCard !== null || G.selectedBoardCard !== null))
      || blockingTeamModal()
      || Date.now() < nextActionAt) return;
    if(team.ended.every(Boolean)){
      originalEnd({skipEffectWarning:true,aiCompletion:true,skipModalDeferral:window.isHeadmasterRecruitmentBrowserOpen()});
      return;
    }
    const seat = nextAlly;
    nextAlly = (seat+1)%3;
    if(team.seats[seat].controller!=='ai')return;
    if(team.ended[seat]) return;
    const session=team;
    const view = team.view;
    const previousAI = G.aiPlayer;
    const release=holdAlliedAction();
    try {
      G.aiPlayer = 0;
      select(seat,true);
      const moves = aiGenerateAllMoves().filter(m=>(m.type==='consolidate' || m.type==='place') && !(m.tributes||[]).some(t=>window.isFourPlayerAIProtected(t.card)) && !window.isFourPlayerAIProtected(G.board?.[m.z]?.[m.r]?.[m.c]));
      const {chooseLiveMove}=await import('./live-rival.mjs');
      if(team!==session)return;
      const move=moves.length&&team.aiActions[seat]<6?await chooseLiveMove(G,moves,CARDS,window.FATE_MATCH_EPOCH,team.seats[seat]):null;
      if(team!==session||G.currentPlayer!==0||team.view!==seat)return;
      if(move && team.aiActions[seat]<6){
        team.aiActions[seat]++;
        if(move.type==='place') await aiDoPlace(move);
        else await aiDoConsolidate(move);
        save();
      } else team.ended[seat]=true;
    } catch(error){console.error('[Four player] Automatic ally action failed',error);if(team===session)team.ended[seat]=true;}
    finally {
      if(team===session){
      G.aiPlayer = previousAI;
      select(view,true);
      release();
      if(!G.pendingEffect&&!G._havanoDeploying&&!G._handLimitDiscard&&!G._consolidating&&!blockingTeamModal()){G.selectedHandCard=null;G.selectedBoardCard=null;G.placing=false;clearPlaceHighlights();}
      renderGame();
      paint();
      nextActionAt = Date.now()+900;
      }
    }
  }
  // Capture the initiating seat before a queued landscape effect can outlive its action.
  window.getFourPlayerActingSeat = () => active() ? team.view : null;
  window.claimFourPlayerLandscapePrompt = function(seat){
    if(!active()) return;
    const owner = Number.isInteger(seat) && seat >= 0 && seat < 3 ? seat : 0;
    if(owner !== team.view) select(owner,true);
    G._fourPlayerPromptSeat = owner;
    return team.seats[owner].name;
  };
  const originalLandscapeChoice = showLandscapeChoiceModal;
  showLandscapeChoiceModal = function(page,onChoose,state){
    if(!active()) return originalLandscapeChoice(page,onChoose,state);
    state ||= {};
    state.fourPlayerSeat ??= state.sourceCard?._fourPlayerSeat ?? team.view;
    window.claimFourPlayerLandscapePrompt(state.fourPlayerSeat);
    return originalLandscapeChoice(page,onChoose,state);
  };
  function manualLandscapeAction(fn){
    return function(...args){
      if(!active()) return fn(...args);
      const previous = G._fourPlayerLandscapeActor;
      G._fourPlayerLandscapeActor = team.view;
      try{return fn(...args);}finally{G._fourPlayerLandscapeActor = previous;}
    };
  }
  activateWhisperOfTheHeartLandscape = manualLandscapeAction(activateWhisperOfTheHeartLandscape);
  window.activateWhisperOfTheHeartLandscape = activateWhisperOfTheHeartLandscape;
  activateWhiteboardDrawingsLandscape = manualLandscapeAction(activateWhiteboardDrawingsLandscape);
  window.activateWhiteboardDrawingsLandscape = activateWhiteboardDrawingsLandscape;
  const originalLandscapeZone = chooseLandscapeZone;
  chooseLandscapeZone = function(player,title,subtitle,onChoose,opts){
    if(!active() || player !== 0) return originalLandscapeZone(player,title,subtitle,onChoose,opts);
    opts ||= {};
    const owner = opts.fourPlayerSeat ?? opts.sourceCard?._fourPlayerSeat ?? G._fourPlayerLandscapeActor ?? 0;
    const name = window.claimFourPlayerLandscapePrompt(owner);
    return originalLandscapeZone(player,title,name+' chooses for the team. '+(subtitle || ''),onChoose,opts);
  };
  window.chooseLandscapeZone = chooseLandscapeZone;
  window.isFourPlayerHandReadOnly = () => active() && (busy || (team.localSeat!==3 && (team.displaySeat !== team.localSeat || team.ended[team.localSeat])));
  function protectHumanHandAction(fn){
    return function(...args){
      if(window.isFourPlayerHandReadOnly()) {toast('AI ally hands are view-only. Click your portrait to return to your hand.');return false;}
      return fn(...args);
    };
  }
  selectHandCard = protectHumanHandAction(selectHandCard);
  placeSelected = protectHumanHandAction(placeSelected);
  initiateConsolidate = protectHumanHandAction(initiateConsolidate);
  const originalTopbarEffects=renderTopbarEffects;
  renderTopbarEffects=function(...args){const focus=active()&&team.localSeat===3?window.getHeadmasterOpponentProfile?.():null;return focus?window.withFourPlayerSeatSync(focus.id,()=>originalTopbarEffects(...args)):originalTopbarEffects(...args);};
  const originalRenderHand = renderHand;
  renderHand = function(...args){return originalRenderHand(...args);};
  const originalRenderGame = renderGame;
  // Displayed hands are independent of the acting seat; keep animation and prompt renders alive.
  renderGame = function(...args){return originalRenderGame(...args);};
  const originalEnd = endTurn;
  endTurn = function(...args){
    if(!active() || G.currentPlayer !== 0) return originalEnd(...args);
    // A deferred end-turn callback must complete the team handoff, not return
    // early merely because this player's ready flag is already set.
    if(team.ended.every(Boolean)&&!busy&&!G.pendingEffect&&!G._consolidating&&!G._whenSetEffectsResolving&&!G._handLimitDiscard)return originalEnd({...args[0],aiCompletion:true,skipEffectWarning:true});
    if(team.localSeat===3)return false;
    if(busy || G.pendingEffect || G._consolidating || G._whenSetEffectsResolving || G._handLimitDiscard){toast('Finish the current action first.');return false;}
    if(team.ended[team.localSeat]) return true;
    const cueKey=['end-turn-input',String(G._onlineRoomCode || 'local'),Number(G.turn || 0),0].join(':');
    G._lastEndTurnInputSfxKey=cueKey;
    if(typeof window.playHeadmasterAllyReadyCue==='function') window.playHeadmasterAllyReadyCue();
    else if(typeof window.playFateEndTurnInputCue==='function') window.playFateEndTurnInputCue(cueKey);
    else if(typeof playSfx==='function') playSfx('endTurn');
    team.ended[team.localSeat]=true;
    G.selectedHandCard=null;G.selectedBoardCard=null;G.placing=false;
    clearPlaceHighlights();
    paint();
    return true;
  };
  function mount(){
    const panel=document.createElement('aside');
    panel.id='fourplayer-panel';
    panel.innerHTML='<strong>HEADMASTER’S CHALLENGE</strong><span id="fourplayer-status">Local AI prototype</span><button type="button" id="fourplayer-switch">Switch ally ↻</button><button type="button" id="fourplayer-start">Start match</button><a href="/">Exit</a><small>One Supporter per ally each team turn. Shared board; separate hands, decks and discard piles. Click your portrait to switch. Select End Turn when ready. AI allies then play and finish; 3/3 starts the boss turn.</small>';
    const style=document.createElement('style');
    style.textContent='#fourplayer-panel{position:fixed;bottom:8px;left:50%;transform:translateX(-50%);z-index:12000;width:min(920px,94vw);box-sizing:border-box;background:#181c27f5;border:1px solid #c6a56a;color:#f5e7ce;border-radius:12px;padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font:12px system-ui;box-shadow:0 8px 30px #0008}#fourplayer-panel strong{color:#ecc17b;letter-spacing:1px}#fourplayer-panel button{background:#343b4e;color:#fff;border:1px solid #8d784e;border-radius:6px;padding:7px 10px;cursor:pointer}#fourplayer-panel small{width:100%;opacity:.8}#fourplayer-panel a{color:#ecc17b}#fourplayer-status{flex:1;min-width:240px}.fourplayer-mode .rcells{grid-template-columns:repeat(5,minmax(0,1fr))!important}';
    style.textContent += '#fourplayer-ended-count{font:700 10px system-ui;text-align:center;color:#efd18b;white-space:nowrap;position:absolute;bottom:0;left:0;right:0;pointer-events:none}[data-end].fourplayer-ended{background:#426c30!important;box-shadow:0 0 16px #a9e872!important;border-color:#d2ffa4!important}';
    style.textContent += '.fourplayer-mode .board-target-picker .board-target-zone{width:100%!important;max-width:100%!important;overflow:auto!important;box-sizing:border-box}.fourplayer-mode .board-target-picker .board-target-row{display:grid!important;grid-template-columns:30px minmax(0,1fr)!important;width:100%!important;height:auto!important;min-height:0!important}.fourplayer-mode .board-target-picker .board-target-row-label{width:30px!important;height:auto!important;min-width:0!important}.fourplayer-mode .board-target-picker .board-target-cells{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;width:100%!important;min-width:0!important;height:auto!important;gap:2px!important}.fourplayer-mode .board-target-picker .board-target-cell{width:100%!important;min-width:0!important;height:auto!important;aspect-ratio:5/7;box-sizing:border-box}.fourplayer-mode .board-target-picker .board-target-card{width:100%!important;height:100%!important}.fourplayer-mode .board-target-picker .board-target-zones{max-width:100%!important;overflow:auto!important;max-height:65vh}';
    document.head.append(style);document.body.append(panel);
    document.getElementById('fourplayer-switch').onclick=()=>select((team?.view+1)%3);
    document.getElementById('fourplayer-start').onclick=()=>{
      if(busy) return;
      G._selectedAI=(lobby.seats[3].occupant.kind==='ai'?lobby.seats[3]:lobby.seats.find(s=>s.occupant?.kind==='ai')).occupant.profile;
      G.p1Deck=lobby.deckIds?[...lobby.deckIds]:buildFreePlayRandomDeck();
      G.p2Deck=lobby.randomized===false?getPlayableAIDeck(G._selectedAI):buildFreePlayRandomDeck();
      CURRENT_MODE='free';
      window.FATE_FOUR_PLAYER_START_PENDING=true;
      startGame(true);
      document.getElementById('fourplayer-start').textContent='Restart match';
    };
    document.addEventListener('click',event=>{
      if(event.target.closest('#my-pic, [data-art="my-pic"]') && active() && team.localSeat!==3){
        event.preventDefault();event.stopImmediatePropagation();select(allySeats()[(allySeats().findIndex(s=>s.id===team.displaySeat)+1)%allySeats().length].id);
      }
    },true);
    document.addEventListener('keydown',event=>{
      if(active() && team.localSeat!==3 && event.target.closest('#my-pic, [data-art="my-pic"]') && ['Enter',' '].includes(event.key)){event.preventDefault();select(allySeats()[(allySeats().findIndex(s=>s.id===team.displaySeat)+1)%allySeats().length].id);}
    },true);
    window.addEventListener('resize',fitTeamBoard);
    setInterval(paint,400);
    setInterval(tickAllies,350);
  }
  mount();
  };
  // Participant IDs are independent of the two shared board sides.
  let lobby = null;
  // Local and live matches share the exact presentation and five-second preload gate.
  window.presentHeadmasterMatchup=async function(seats,connection=Promise.resolve()){
    if(typeof playSfx==='function')playSfx('startGame');
    const portrait=p=>'<article class="headmaster-match-person"><img class="headmaster-match-portrait" src="'+escapeHtml(p.photoURL||'blank.png')+'" alt=""><h3>'+escapeHtml(p.name)+'</h3><div class="headmaster-match-rank">'+renderRankBadge(p.rankElo||600,'lg')+'</div></article>';
    const body='<section class="headmaster-match"><header><small>FATES ENTWINED</small><h2>Headmaster’s Challenge</h2></header><div class="headmaster-match-lineup"><section class="headmaster-match-allies"><h4>ALLIED COMMAND</h4><div class="headmaster-match-trio">'+seats.slice(0,3).filter(p=>p&&p.kind!=='empty'&&p.controller!=='empty').map(portrait).join('')+'</div><div class="headmaster-match-divider" aria-hidden="true"></div></section><strong class="headmaster-match-vs">VS</strong><section class="headmaster-match-boss"><h4>HEADMASTER</h4>'+portrait(seats[3])+'<div class="headmaster-match-divider" aria-hidden="true"></div></section></div></section>';
    showModal('Headmaster’s Challenge',body+matchPreloadLoaderHtml(false),[],{immediate:true});
    window.decorateHeadmasterWindow(document.querySelector('.headmaster-match'));
    document.getElementById('modal')?.classList.add('match-overview-modal');
    document.querySelectorAll('.headmaster-match-rank .rank-badge-label').forEach(label=>{
      const text=label.dataset.rawRankName||label.textContent.trim();
      const prescribed={'Captain-Officer':['Captain','Officer'],'High Marshall':['High','Marshall'],'Sergeant of the Guard':['Sergeant of','the Guard'],'Lieutenant at Arms':['Lieutenant','at Arms'],'Commander-General':['Commander','General']};
      let lines=prescribed[text];
      if(!lines){const words=text.split(/[ -]+/);if(words.length>1){let split=1;for(let i=2;i<words.length;i++)if(Math.abs(words.slice(0,i).join(' ').length-words.slice(i).join(' ').length)<Math.abs(words.slice(0,split).join(' ').length-words.slice(split).join(' ').length))split=i;lines=[words.slice(0,split).join(' '),words.slice(split).join(' ')];}else lines=[text];}
      label.className='headmaster-rank-copy';label.removeAttribute('style');label.innerHTML=lines.map(line=>'<span>'+escapeHtml(line)+'</span>').join('');
    });
    // Start the minimum hold only after the matchup has actually painted.
    await Promise.all([connection,new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))).then(()=>runMatchPreloadGate(false))]);
  };
  window.showFourPlayerMatchup = function(onContinue){
    const game=G;
    const seats=lobby.seats.map(seat=>{if(!seat.occupant)return null;const p=seat.occupant,human=p.kind==='human';return {name:p.name,photoURL:human?getProfileImgSrc():getAIProfileImg(p.profile,'circle'),rankElo:human?(USER_PROFILE.elo||600):(p.profile.elo||600)};});
    window.presentHeadmasterMatchup(seats).then(()=>{if(G!==game)return;closeModal();onContinue();});
  };
  window.fitFourPlayerLobby=function(root){
    root._fitObserver?.disconnect();
    const box=root.querySelector('.fourplayer-lobby-box');
    window.decorateHeadmasterWindow(box);
    const fit=()=>{const scale=Math.min(1,(root.clientWidth-24)/1200,(root.clientHeight-24)/box.offsetHeight);box.style.transform='translate(-50%,-50%) scale('+Math.max(.1,scale)+')';};
    root._fitObserver=new ResizeObserver(fit);root._fitObserver.observe(root);root._fitObserver.observe(box);fit();
  };
  function addAI(seat){
    const profile=AI_OPPONENTS[Math.floor(Math.random()*AI_OPPONENTS.length)];
    seat.occupant={kind:'ai',playerId:'ai:'+seat.id,name:profile.name,ready:true,profile};
  }
  function renderLobby(){
    let root=document.getElementById('fourplayer-lobby');
    if(!root){
      root=document.createElement('div');root.id='fourplayer-lobby';
      root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
      root.setAttribute('aria-labelledby','fourplayer-lobby-title');document.body.append(root);
    }
    root._fitObserver?.disconnect();root._frameObserver?.disconnect();
    root.innerHTML='<section class="fourplayer-lobby-box"><header class="fourplayer-lobby-header"><span class="fourplayer-lobby-kicker">FATES ENTWINED / MATCH LOBBY</span><h2 id="fourplayer-lobby-title">HEADMASTER’S CHALLENGE</h2><p>Three players share a board and 200 Morale against a Headmaster with 400 Morale. Each ally keeps their own hand and deck; all three must end their turn before the Headmaster plays.</p></header><div class="fourplayer-lobby-teamline"><span>ALLIED COMMAND <b>200 SHARED MORALE</b></span><span>HEADMASTER <b>400 MORALE</b></span></div><div class="fourplayer-lobby-seats"></div><div class="fourplayer-lobby-bottom"><span class="fourplayer-lobby-count"></span></div><footer></footer></section>';
    const button=(text,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=()=>{if(typeof playSfx==='function')playSfx('uiClick');fn();};return b;};
    lobby.seats.forEach(seat=>{
      const tile=document.createElement('article');tile.className=seat.role==='boss'?'boss':'';
      const label=document.createElement('h3');label.textContent=seat.role==='boss'?'HEADMASTER':'ALLY '+(seat.id+1);tile.append(label);
      tile.classList.toggle('is-empty',!seat.occupant);
      const portrait=document.createElement('div');portrait.className='fourplayer-lobby-portrait';
      if(seat.occupant){
        const img=document.createElement('img');
        img.src=seat.occupant.kind==='human' ? (typeof getProfileImgSrc==='function'?getProfileImgSrc():'blank.png') : (typeof getAIProfileImg==='function'?getAIProfileImg(seat.occupant.profile,'circle'):seat.occupant.profile.img || 'blank.png');
        img.alt='';img.onerror=()=>{img.onerror=null;img.src='blank.png';};portrait.append(img);
      } else {portrait.textContent='+';portrait.setAttribute('aria-hidden','true');}
      tile.append(portrait);
      const roleAction=document.createElement('div');roleAction.className='fourplayer-role-action';
      if(seat.occupant?.playerId===lobby.hostId){
        if(seat.role==='boss')roleAction.append(button('Vacate Seat',()=>{lobby.localPlayer=seat.occupant;seat.occupant=null;renderLobby();}));
        else {const become=button('Become Headmaster',()=>{if(lobby.seats[3].occupant)return;lobby.seats[3].occupant=seat.occupant;seat.occupant=null;renderLobby();});become.disabled=!!lobby.seats[3].occupant;roleAction.append(become);}
      }

      const name=document.createElement('strong');name.textContent=seat.occupant?.name || 'Awaiting player';tile.append(name);
      const badge=document.createElement('div');badge.className='fourplayer-lobby-rank';
      if(seat.occupant)badge.innerHTML=renderRankBadge(seat.occupant.kind==='human'?(USER_PROFILE.elo||600):(seat.occupant.profile.elo||600),'lg');
      tile.append(badge);
      const seatActions=document.createElement('div');seatActions.className='fourplayer-seat-actions';
      seatActions.append(...roleAction.children);
      if(!seat.occupant){
        seatActions.append(button('Add AI',()=>{addAI(seat);renderLobby();}));
        if(!lobby.seats.some(s=>s.occupant?.playerId===lobby.hostId))seatActions.append(button('Take Seat',()=>{seat.occupant=lobby.localPlayer;renderLobby();}));
      } else if(seat.occupant.kind==='ai')seatActions.append(button('Remove AI',()=>{seat.occupant=null;renderLobby();}));
      tile.append(seatActions);
      const rules=document.createElement('small');rules.textContent=seat.role==='boss'?'3 Supporter Sets / 2 Draws per turn / 6 Call to Arms / ×1.25 Zone Fate':'1 Supporter Set per turn';tile.append(rules);
      root.querySelector('.fourplayer-lobby-seats').append(tile);
    });
    const allyCount=lobby.seats.slice(0,3).filter(s=>s.occupant).length;
    const two=allyCount===2;
    root.querySelector('.fourplayer-lobby-header p').textContent=(two?'Two':'Three')+' allies share a board and 200 Morale against a Headmaster with '+(two?300:400)+' Morale. Each ally keeps their own hand and deck and can set '+(two?'2 Supporters':'1 Supporter')+' per turn. All allies must end their turn before the Headmaster plays.';
    root.querySelector('.fourplayer-lobby-seats article.boss small').textContent='3 Supporter Sets / 2 Draws per turn / '+(two?4:6)+' Call to Arms / ×1.25 Zone Fate';
    root.querySelector('.fourplayer-lobby-teamline span:last-child b').textContent=(two?300:400)+' MORALE';
    root.querySelectorAll('.fourplayer-lobby-seats article:not(.boss) small').forEach(el=>el.textContent=(two?'2 Supporter Sets':'1 Supporter Set')+' per turn');
    root.querySelector('.fourplayer-lobby-count').textContent=lobby.seats.filter(s=>s.occupant).length+' / 4 SEATS FILLED';
    const actions=root.querySelector('footer');
    actions.append(button('Close',()=>{root._frameObserver?.disconnect();root.remove();}),button('Fill empty seats with AI',()=>{lobby.seats.filter(s=>!s.occupant).forEach(addAI);renderLobby();}));
    const start=button('Start match',()=>{
      if((!lobby.seats[3].occupant||lobby.seats.slice(0,3).filter(s=>s.occupant).length<2)||!lobby.seats.some(s=>s.occupant?.playerId===lobby.hostId)) return;
      lobby.phase='playing';root._frameObserver?.disconnect();root.remove();launchFourPlayerBoss();
      document.getElementById('fourplayer-start').click();
    });
    const frameNodes=[];
    [root.querySelector('.fourplayer-lobby-box'),...root.querySelectorAll('.fourplayer-lobby-seats article')].forEach(panel=>{
      const frame=document.createElementNS('http://www.w3.org/2000/svg','svg');frame.setAttribute('class','fourplayer-closed-frame');frame.setAttribute('aria-hidden','true');
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');frame.append(path);panel.prepend(frame);
      frameNodes.push({panel,frame,path,cut:panel.tagName==='ARTICLE'?12:20});
    });
    root._frameObserver=new ResizeObserver(()=>frameNodes.forEach(({panel,frame,path,cut:d})=>{
      const w=panel.clientWidth,h=panel.clientHeight;frame.setAttribute('viewBox','0 0 '+w+' '+h);
      path.setAttribute('d','M '+d+' 1 H '+(w-d)+' L '+(w-1)+' '+d+' V '+(h-d)+' L '+(w-d)+' '+(h-1)+' H '+d+' L 1 '+(h-d)+' V '+d+' Z');
    }));
    frameNodes.forEach(({panel})=>root._frameObserver.observe(panel));
    start.className='fourplayer-lobby-start';start.disabled=(!lobby.seats[3].occupant||lobby.seats.slice(0,3).filter(s=>s.occupant).length<2)||!lobby.seats.some(s=>s.occupant?.playerId===lobby.hostId);actions.append(start);window.fitFourPlayerLobby(root);
  }
  window.ensureFourPlayerLobbyStyle=function(){
    if(!document.getElementById('fourplayer-lobby-style')){
      const style=document.createElement('style');style.id='fourplayer-lobby-style';
      style.textContent=`
#fourplayer-lobby{position:fixed;inset:0;z-index:20000;display:grid;place-items:center;overflow:auto;padding:32px;box-sizing:border-box;background:#030a1088;color:#f5e8ca;font:14px 'Cinzel',Georgia,serif;backdrop-filter:blur(3px)}
.fourplayer-lobby-box{position:relative;width:min(1200px,100%);padding:36px;box-sizing:border-box;border:0;background:linear-gradient(120deg,#081923f5,#080b13 65%,#190c17);box-shadow:0 24px 100px #000b;clip-path:polygon(20px 0,calc(100% - 20px) 0,100% 20px,100% calc(100% - 20px),calc(100% - 20px) 100%,20px 100%,0 calc(100% - 20px),0 20px)}
.fourplayer-lobby-header{text-align:center;border-bottom:1px solid #b5954d55;padding-bottom:24px;margin-bottom:24px}.fourplayer-lobby-kicker{color:#bda46b;font-size:10px;letter-spacing:3px}.fourplayer-lobby-header h2{font-size:clamp(24px,3vw,40px);letter-spacing:4px;margin:12px 0;color:#f4df9e}.fourplayer-lobby-header p{font-family:Georgia,serif;font-style:italic;color:#aab9bf;margin:0;font-size:15px}
.fourplayer-lobby-teamline{display:grid;grid-template-columns:3fr 1fr;gap:20px;color:#2cdce2;letter-spacing:2px;font-size:11px;margin-bottom:12px}.fourplayer-lobby-teamline span:last-child{color:#ff416e}.fourplayer-lobby-teamline b{display:block;color:#a5aeb4;font-size:9px;font-weight:400;letter-spacing:1px;margin-top:6px}
.fourplayer-lobby-seats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.fourplayer-lobby-seats article{--seat:#2cdce2;position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;min-width:0;padding:22px 14px;border:0;background:linear-gradient(180deg,#0b2731aa,#050c13);clip-path:polygon(12px 0,calc(100% - 12px) 0,100% 12px,100% calc(100% - 12px),calc(100% - 12px) 100%,12px 100%,0 calc(100% - 12px),0 12px)}.fourplayer-lobby-seats article.boss{--seat:#ff416e;background:linear-gradient(180deg,#331021aa,#100910)}.fourplayer-lobby-seats article.is-empty{border-color:#39525a;border-top-color:var(--seat)}.fourplayer-lobby-seats h3{color:var(--seat);font-size:11px;letter-spacing:2px;margin:0 0 8px}.fourplayer-lobby-portrait{width:120px;height:120px;border-radius:50%;padding:4px;border:1px solid #d7aa4f;outline:2px solid var(--seat);outline-offset:4px;background:#07111a;display:grid;place-items:center;font:36px Georgia;color:var(--seat);margin:6px 0 12px}.fourplayer-lobby-portrait img{width:100%;height:100%;object-fit:cover;border-radius:50%}.is-empty .fourplayer-lobby-portrait{outline-style:dashed;opacity:.55}.fourplayer-lobby-seats strong{font:700 23px Georgia,serif;min-height:42px;display:grid;place-items:center;overflow-wrap:anywhere}.fourplayer-lobby-seats p{font-size:9px;letter-spacing:1px;color:var(--seat);margin:0 0 5px}.fourplayer-lobby-seats small{border-top:1px solid #b5954d33;padding-top:14px;margin-top:auto;font:12px/1.6 Georgia,serif;color:#adbaaF;width:100%}
.fourplayer-lobby-box button{font:11px 'Cinzel',Georgia,serif;letter-spacing:1px;text-transform:uppercase;cursor:pointer;padding:12px 18px;border:1px solid #9e8957;background:#08131e;color:#e6ce91;transition:background .15s,border-color .15s}.fourplayer-lobby-box button:hover:not(:disabled){background:#263745;border-color:#ffe4a0}.fourplayer-lobby-box button:focus-visible{outline:2px solid #fff0bc;outline-offset:3px}.fourplayer-lobby-box button:disabled{opacity:.35;cursor:not-allowed}.fourplayer-lobby-seats button{width:100%;margin-bottom:4px}.fourplayer-lobby-seats article:has(.fourplayer-lobby-portrait img):not(:has(button)) small{margin-top:55px}.fourplayer-lobby-bottom{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:24px 0;border-bottom:1px solid #b5954d55;padding-bottom:20px}.fourplayer-lobby-note{font-size:10px;color:#d2b46c;letter-spacing:1px;margin:0}.fourplayer-lobby-note span{display:block;margin-top:6px;font:12px Georgia;color:#95a4ad;letter-spacing:0}.fourplayer-lobby-count{color:#d6c08b;font-size:11px;letter-spacing:1px}.fourplayer-lobby-box footer{display:flex;gap:12px;justify-content:flex-end;flex-wrap:wrap}.fourplayer-lobby-box footer button:first-child{margin-right:auto}.fourplayer-lobby-box .fourplayer-lobby-start{min-width:190px;background:#c6a254;color:#080e16;font-weight:700;border-color:#edcf87}.fourplayer-lobby-box .fourplayer-lobby-start:hover:not(:disabled){background:#edd28b}
.fourplayer-closed-frame{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;fill:none;stroke:var(--seat,#b99c59);stroke-width:1.5}.fourplayer-closed-frame path{vector-effect:non-scaling-stroke}.fourplayer-lobby-rank{display:flex;align-items:center;justify-content:center;gap:7px;min-height:30px;font-size:10px;color:#dcc899}.fourplayer-lobby-rank img{width:28px;height:28px;object-fit:contain}.fourplayer-lobby-bottom{justify-content:flex-end}.fourplayer-lobby-header p{max-width:850px;margin:0 auto;line-height:1.6;font-style:normal}.fourplayer-lobby-seats small{line-height:1.8}.fourplayer-lobby-box{max-height:calc(100vh - 64px);overflow:auto}
@media(max-width:800px){#fourplayer-lobby{padding:16px;place-items:start center}.fourplayer-lobby-box{padding:22px}.fourplayer-lobby-seats{grid-template-columns:repeat(2,minmax(0,1fr))}.fourplayer-lobby-teamline{display:none}.fourplayer-lobby-header h2{letter-spacing:2px}}@media(max-width:440px){.fourplayer-lobby-seats{grid-template-columns:1fr}.fourplayer-lobby-box footer button{width:100%}.fourplayer-lobby-bottom{align-items:flex-start}}
`;

      document.head.append(style);
    }
  };
  window.openFourPlayerBoss=function(options={}){
    if(typeof G!=='undefined' && G._fourPlayer && G.phase!=='ended' && lobby?.phase==='playing'){
      toast('Finish the current match before opening a new lobby.');return;
    }
    if(!lobby || lobby.phase!=='lobby') lobby={version:1,mode:'three-against-one',transport:'local',phase:'lobby',hostId:'local',seats:Array.from({length:4},(_,id)=>({id,side:id===3?1:0,role:id===3?'boss':'ally',occupant:id===0?{kind:'human',playerId:'local',name:USER_PROFILE.username||'You',ready:true}:null}))};
    if(options.deckIds){lobby.deckIds=[...options.deckIds];lobby.randomized=!!options.randomized;}
    window.ensureFourPlayerLobbyStyle();
    renderLobby();
  };
  if(/^\/fourplayer\/?$/.test(location.pathname)){
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',window.openFourPlayerBoss,{once:true});
    else window.openFourPlayerBoss();
  }
})();
