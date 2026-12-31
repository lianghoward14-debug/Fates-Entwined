import {pandaCoinRule} from './cards/yachimata.mjs';
import {createInitialState} from './state.mjs';
import {reduceCommand} from './reducer.mjs';
import {cloneSerializable, canonicalHash} from './serialization.mjs';
import {projectStateForPlayer} from './projections.mjs';
import {legalCommandTemplates} from './legal-commands.mjs';
import {FOUR_PLAYER_MODE,SEAT_COUNTER_FIELDS,bindSeat,seatSide,seatForPlayer,playerForSeat,stampSeatCards,synchronizeSeats,pinSeatPrompt,canAnswerSeatPrompt} from './four-player-seats.mjs';

export function createFourPlayerState(input){
  if(input.players?.length!==4 || new Set(input.players.map(p=>p.id)).size!==4)throw new Error('Four distinct players are required');
  if(input.doubleHeadmasterDeck){const boss=input.players[3];input={...input,players:[...input.players.slice(0,3),{...boss,deckIds:[...boss.deckIds,...boss.deckIds]}]};}
  const settings={...input.gameSettings,healthPressureSeals:true,zoneControlRework:true,expandedContestedRow:true,zoneLayout444:false};
  const base=createInitialState({...input,gameSettings:settings,players:[input.players[0],input.players[3]],openingHandSizes:[input.handSize??6,9],requireTurnChoice:input.requireTurnChoice===true});
  const players=[base.players[0],null,null,base.players[1]];
  const counters=[Object.fromEntries(SEAT_COUNTER_FIELDS.map(key=>[key,base[key][0]])),null,null,Object.fromEntries(SEAT_COUNTER_FIELDS.map(key=>[key,base[key][1]]))];
  for(const seatId of [1,2]){
    const initial=createInitialState({...input,gameSettings:settings,matchId:input.matchId+':seat'+seatId,
      players:[input.players[seatId],{id:'opening-headmaster',deckIds:[]}],requireTurnChoice:false});
    players[seatId]=initial.players[0];
    counters[seatId]=Object.fromEntries(SEAT_COUNTER_FIELDS.map(key=>[key,initial[key][0]]));
    // Opening Ali transfers from each ally belong to the Headmaster's hand.
    players[3].hand.push(...initial.players[1].hand);
    base.statuses.push(...initial.statuses.map(s=>({...s,seatId})));
  }
  players.forEach(stampSeatCards);
  base.board=Array.from({length:3},()=>[Array(5).fill(null),Array(6).fill(null),Array(5).fill(null)]);
  const bossMorale=input.players.slice(0,3).filter(p=>p.kind!=='empty').length===2?300:400;
  base.moralePressure.morale=[200,bossMorale];
  base.moralePressure.maxMoraleBySide=[200,bossMorale];
  base.fourPlayer={version:1,alliedCaptainSeat:(input.players.slice(0,3).findIndex(p=>p.id===input.hostId)>=0?input.players.slice(0,3).findIndex(p=>p.id===input.hostId):input.players.slice(0,3).findIndex(p=>p.kind!=='empty')),turnStartRevision:base.revision,mode:FOUR_PLAYER_MODE,boundSeats:[0,3],actorSeat:0,ended:input.players.slice(0,3).map(p=>p.kind==='empty'),
    seats:players.map((player,seatId)=>({seatId,side:seatSide(seatId),playerId:input.players[seatId].id,
      kind:input.players[seatId].kind || 'human',player:cloneSerializable(player),counters:counters[seatId]}))};
  // A Headmaster opening Ali affects all three allied hands.
  for(const card of [...base.players[0].hand])if(String(card.id)==='bh03' && card.counters?.aliTransferredFrom===1){
    for(const seatId of [1,2].filter(id=>input.players[id].kind!=='empty')){const copy=cloneSerializable(card);copy.iid+=':seat'+seatId;copy.seatId=seatId;base.fourPlayer.seats[seatId].player.hand.push(copy);}
  }
  if(base.coinFlip){
    const panda=pandaCoinRule([input.players.slice(0,3).filter(p=>p.kind!=='empty').flatMap(p=>p.deckIds||[]),input.players[3].deckIds]);
    base.coinFlip.panda=panda;
    base.coinFlip.winner=panda.winner??base.coinFlip.randomWinner;
    base.coinFlip.face=base.coinFlip.winner===0?'HEADS':'TAILS';
  }
  synchronizeSeats(base);
  return base;
}

export function commandTouchesProtectedCard(state,command,seatId=null){
  const reserved=new Set(Object.values(state.fourPlayer?.parkedPickers||{}).map(p=>p.prompt.sourceIid));
  const protectedCards=state.board.flat(2).filter(card=>card && (reserved.has(card.iid) || card.aiProtected && card.seatId!==seatId && Number(card.controller??card.owner)===0));
  const values=new Set();
  const visit=value=>{if(typeof value==='string')values.add(value);else if(Array.isArray(value))value.forEach(visit);else if(value&&typeof value==='object')Object.values(value).forEach(visit);};
  visit(command.payload);
  if(protectedCards.some(card=>values.has(card.iid)))return true;
  const d=command.payload?.destination;
  return !!d && protectedCards.includes(state.board[d.z]?.[d.r]?.[d.c]);
}

function rejection(code,reason){return {ok:false,rejection:{code,reason}};}

// Private allied decisions retain their own continuation. Shared reactions,
// turn boundaries and choices on behalf of another seat stay serialized.
function selectPicker(state,seatId){
  const fp=state.fourPlayer,p=state.pendingPrompt;
  if(state.phase!=='main' || state.activePlayer!==0 || seatId===3 || !Number.isInteger(p?.seatId) || state.pendingHandLimit
    || !p || p.playerIndex!==0 || p.seatId===seatId || p.seatId!==fp.actorSeat
    || fp.parkedPickers?.[p.seatId] || p.eligibleSeatIds || !['CARD_SELECTION','HAND_SELECTION','MODAL_CHOICE','BOARD_TARGET','BOARD_DESTINATION','ZONE_SELECTION'].includes(p.type)
    || state.effectStack.some(f=>f.controller!==0 || f.seatId!==p.seatId || f.timing==='REACTION'))return;
  const saved=fp.parkedPickers??={};
  saved[p.seatId]={prompt:p,stack:state.effectStack};
  state.pendingPrompt=null;
  state.effectStack=[];
  restorePicker(state,seatId);
}

function restorePicker(state,seatId){
  const fp=state.fourPlayer,saved=fp.parkedPickers;
  if(!saved)return;
  if(state.phase==='ended'){delete fp.parkedPickers;return;}
  if(state.pendingPrompt || state.pendingHandLimit)return;
  const id=seatId??Number(Object.keys(saved)[0]);
  if(!saved[id])return;
  bindSeat(state,id);
  fp.actorSeat=id;
  state.pendingPrompt=saved[id].prompt;
  state.effectStack=saved[id].stack;
  delete saved[id];
  if(!Object.keys(saved).length)delete fp.parkedPickers;
}

export function reduceFourPlayerCommand(current,command,{playerId}={}){
  const seatId=seatForPlayer(current,playerId);
  if(seatId<0)return rejection('UNAUTHORIZED_PLAYER','You do not occupy a seat in this match');
  if(command.matchId!==current.matchId)return rejection('MATCH_MISMATCH','Wrong match');
  if(!Number.isInteger(command.expectedRevision) || command.expectedRevision>current.revision || command.expectedRevision<(current.fourPlayer.turnStartRevision||0))return rejection('STALE_REVISION','The turn changed; refresh before acting');
  const originalCommand=cloneSerializable(command);
  command={...command,expectedRevision:current.revision};
  const state=cloneSerializable(current),side=seatSide(seatId);
  if(state.phase==='ended')return rejection('MATCH_ENDED','The match has ended');
  selectPicker(state,seatId);
  const answering=['ANSWER_PROMPT','DISCARD_TO_HAND_LIMIT'].includes(command.type);
  if(answering && !canAnswerSeatPrompt(state,seatId))return rejection('PROMPT_SEAT_MISMATCH','This choice belongs to another player');
  if(state.phase==='coin' && command.type!=='CONCEDE'){
    const chooser=state.coinFlip?.winner===1?3:state.fourPlayer.alliedCaptainSeat??0;
    if(seatId!==chooser)return rejection('COIN_CHOICE_SEAT','The winning captain chooses turn order');
  }
  if(state.phase!=='coin' && !answering && command.type!=='CONCEDE'){
    if(side!==state.activePlayer)return rejection('NOT_YOUR_TURN','The other side is taking its turn');
    if(side===0 && state.fourPlayer.ended[seatId])return rejection('SEAT_ALREADY_ENDED','You have ended your turn');
  }
  // Shared prompts and this seat's own choices must resolve before acting.
  if((state.pendingPrompt || state.pendingHandLimit) && !answering && command.type!=='CONCEDE')return rejection('PROMPT_PENDING','An effect is resolving');
  if(command.type==='MARK_ALLIED_CARD'){
    const card=state.board.flat(2).find(card=>card?.iid===command.payload?.cardIid);
    if(side!==0 || card?.seatId!==seatId || Number(card.controller??card.owner)!==side || typeof command.payload?.marked!=='boolean')
      return rejection('CARD_SEAT_MISMATCH','Only your own allied cards can be marked');
    card.aiProtected=command.payload.marked;
    restorePicker(state);
    state.revision++;synchronizeSeats(state);
    return {ok:true,command:originalCommand,status:'applied',state,revision:state.revision,stateHash:canonicalHash(state),events:[]};
  }
  if(side===0 && commandTouchesProtectedCard(state,command,seatId))
    return rejection('AI_PROTECTED_CARD','Only the owner can use a marked card');
  if(command.type==='ACTIVATE_EFFECT'){
    const card=state.board.flat(2).find(card=>card?.iid===command.payload?.sourceIid);
    if(card && Number.isInteger(card.seatId) && card.seatId!==seatId)return rejection('CARD_SEAT_MISMATCH','Only the player who controls this card can activate it');
  }
  if(command.type==='ANSWER_PROMPT' && state.pendingPrompt?.type==='REACTION'){
    const prompt=state.pendingPrompt;
    if(command.payload?.promptId!==prompt.promptId)return rejection('PROMPT_MISMATCH','This reaction window has changed');
    const ownOptions=prompt.options.filter(option=>option.seatId===seatId);
    if(command.payload?.choice==='DECLINE'){
      prompt.declinedSeatIds=[...new Set([...(prompt.declinedSeatIds||[]),seatId])];
      prompt.eligibleSeatIds=prompt.eligibleSeatIds.filter(id=>id!==seatId);
      if(prompt.eligibleSeatIds.length){
        state.revision++;synchronizeSeats(state);
        return {ok:true,command:originalCommand,status:'applied',state,revision:state.revision,stateHash:canonicalHash(state),events:[]};
      }
    }else if(!ownOptions.some(option=>option.reactionIid===command.payload?.reactionIid)){
      return rejection('CARD_SEAT_MISMATCH','You can only use your own reaction cards');
    }
  }
  let actingSeat=seatId,armyOrderLimits=null;
  if(command.payload?.armyOrdersSeatId!=null){
    const target=command.payload.armyOrdersSeatId;
    if(state.fourPlayer.parkedPickers?.[target])return rejection('PROMPT_PENDING','That ally is choosing a card');
    if(side!==0 || !['SET_CARD','CONSOLIDATE_CARD'].includes(command.type) || !Number.isInteger(target) || target<0 || target>2 || target===seatId || state.fourPlayer.seats[target]?.kind==='empty')return rejection('INVALID_ARMY_ORDER','Choose another allied player');
    const hand=playerForSeat(state,seatId).hand,index=hand.findIndex(card=>card.iid===command.payload.cardIid);
    if(index<0)return rejection('CARD_SEAT_MISMATCH','Army Orders requires a card from your own hand');
    const card=hand.splice(index,1)[0];card.seatId=target;
    playerForSeat(state,target).hand.push(card);actingSeat=target;
    synchronizeSeats(state);
    state.fourPlayer.armyOrdersPayerSeat=seatId;
    armyOrderLimits={payer:seatId,target,values:{}};
    for(const key of ['supportersSetThisTurn','supportersSetForCapThisTurn','extraSupportersThisTurn']){
      const payer=state.fourPlayer.seats[seatId].counters[key]||0,recipient=state.fourPlayer.seats[target].counters[key]||0;
      armyOrderLimits.values[key]={payer,recipient};state.fourPlayer.seats[target].counters[key]=payer;
      if(state.fourPlayer.boundSeats[0]===target)state[key][0]=payer;
    }
  }
  bindSeat(state,actingSeat);state.fourPlayer.actorSeat=actingSeat;
  if(command.type==='END_TURN' && side===0){
    state.fourPlayer.ended[seatId]=true;
    if(state.fourPlayer.ended.every(Boolean) && state.fourPlayer.parkedPickers)return rejection('PROMPT_PENDING','Finish allied choices first');
    if(!state.fourPlayer.ended.every(Boolean)){
      restorePicker(state);
      state.revision++;synchronizeSeats(state);
      return {ok:true,command:originalCommand,status:'applied',state,revision:state.revision,stateHash:canonicalHash(state),events:[{type:'ALLIED_SEAT_ENDED',seatId,ended:[...state.fourPlayer.ended]}]};
    }
  }
  if(armyOrderLimits){command={...command,payload:{...command.payload}};delete command.payload.armyOrdersSeatId;}
  const result=reduceCommand(state,command,{playerIndex:side});
  if(!result.ok)return result;
  if(armyOrderLimits){
    const {payer,target,values}=armyOrderLimits;synchronizeSeats(result.state);
    for(const [key,before] of Object.entries(values)){
      const after=result.state.fourPlayer.seats[target].counters[key]||0,delta=after-before.payer;
      const gained=key==='extraSupportersThisTurn'?Math.max(0,delta):0;
      result.state.fourPlayer.seats[payer].counters[key]=before.payer+delta-gained;
      result.state.fourPlayer.seats[target].counters[key]=before.recipient+gained;
      if(result.state.fourPlayer.boundSeats[0]===target)result.state[key][0]=before.recipient+gained;
    }
  }
  delete result.state.fourPlayer.armyOrdersPayerSeat;
  result.command=originalCommand;
  pinSeatPrompt(result.state);
  restorePicker(result.state);
  synchronizeSeats(result.state);
  if(result.state.turn!==current.turn){
    result.state.fourPlayer.turnStartRevision=result.state.revision;
    result.state.fourPlayer.ended=result.state.fourPlayer.seats.slice(0,3).map(s=>s.kind==='empty');
    if(result.state.activePlayer===0)for(const seat of result.state.fourPlayer.seats.slice(0,3)){
      seat.counters.supportersSetThisTurn=0;seat.counters.supportersSetForCapThisTurn=0;
    }
  }
  result.stateHash=canonicalHash(result.state);
  return result;
}

export function projectFourPlayerState(current,playerId){
  const state=cloneSerializable(current);
  const seatId=seatForPlayer(state,playerId);
  if(seatId<0)throw new Error('Not a participant');
  selectPicker(state,seatId);
  const viewState=state,side=seatSide(seatId);
  bindSeat(viewState,seatId);
  if(viewState.pendingPrompt?.type==='REACTION'){
    viewState.pendingPrompt.options=viewState.pendingPrompt.options.filter(option=>option.seatId===seatId);
  }
  const projection=projectStateForPlayer(viewState,side);
  projection.baseSupportersPerTurn=side===1?3:(state.fourPlayer.seats.slice(0,3).filter(s=>s.kind!=='empty').length===2?2:1);
  if(state.campaign)projection.campaign=cloneSerializable(state.campaign);
  projection.fourPlayer={mode:FOUR_PLAYER_MODE,seatId,alliedCaptainSeat:state.fourPlayer.alliedCaptainSeat??0,ended:[...state.fourPlayer.ended],
    seats:state.fourPlayer.seats.map((seat,id)=>{
      const player=playerForSeat(state,id),friendly=seat.side===side;
      return {seatId:id,side:seat.side,playerId:seat.playerId,kind:seat.kind,name:player.name,photoURL:player.photoURL,
        rankElo:player.rankElo,handCount:player.hand.length,deckCount:player.deck.length,
        hand:player.hand.map(card=>{
          const revealed=state.fourPlayer.revealedHands?.[side+':'+id]?.includes(card.iid);
          const watcher=state.statuses.some(status=>status.type==='FORT_CALVIN_WATCHER' && Number(status.playerIndex)===seat.side && Number(status.remaining)>0 && (status.seatId==null||status.seatId===id));
          return friendly || revealed || (watcher && !['Supporter','Counter'].includes(card.type))?cloneSerializable(card):{iid:card.iid,hidden:true,faceDown:true,img:'back.png',owner:seat.side};
        }),
        supportersSetThisTurn:id===state.fourPlayer.boundSeats[seat.side]?state.supportersSetThisTurn[seat.side]:seat.counters.supportersSetThisTurn};
    })};
  if(projection.pendingPrompt && !canAnswerSeatPrompt(state,seatId))projection.pendingPrompt={promptId:state.pendingPrompt.promptId,type:state.pendingPrompt.type,playerIndex:state.pendingPrompt.playerIndex,seatId:state.pendingPrompt.seatId,waitingForOpponent:true};
  if(projection.pendingHandLimit)projection.pendingHandLimit.waitingForOpponent=!canAnswerSeatPrompt(state,seatId);
  const blocked=state.pendingPrompt || state.pendingHandLimit;
  const allowed=state.phase==='coin'?seatId===(state.coinFlip?.winner===1?3:state.fourPlayer.alliedCaptainSeat??0):blocked?canAnswerSeatPrompt(state,seatId):side===state.activePlayer && !(side===0&&state.fourPlayer.ended[seatId]);
  let legalCommands=allowed?legalCommandTemplates(viewState,side):[];
  if(allowed && side===0 && state.phase==='main' && !blocked && state.fourPlayer.seats[seatId].kind!=='ai'){
    for(const target of [0,1,2].filter(id=>id!==seatId && !state.fourPlayer.parkedPickers?.[id] && state.fourPlayer.seats[id].kind!=='empty')){
      // Reuse the recipient's board and counters. Simulate only one transfer at a time.
      const delegated=cloneSerializable(viewState);
      synchronizeSeats(delegated);
      for(const key of ['supportersSetThisTurn','supportersSetForCapThisTurn','extraSupportersThisTurn'])delegated.fourPlayer.seats[target].counters[key]=delegated[key][0];
      bindSeat(delegated,target);
      delegated.fourPlayer.actorSeat=target;
      delegated.fourPlayer.armyOrdersPayerSeat=seatId;
      const ownHand=playerForSeat(delegated,seatId).hand,recipient=playerForSeat(delegated,target).hand;
      for(let index=0;index<ownHand.length;index++){
        const [original]=ownHand.splice(index,1);
        const card={...original,seatId:target};
        recipient.push(card);
        legalCommands.push(...legalCommandTemplates(delegated,0,{armyCard:card}).filter(c=>['SET_CARD','CONSOLIDATE_CARD'].includes(c.type)&&c.payload?.cardIid===card.iid).map(c=>({...c,payload:{...c.payload,armyOrdersSeatId:target}})));
        recipient.pop();
        ownHand.splice(index,0,original);
      }
    }
  }
  return {state:projection,playerIndex:side,seatId,legalCommands:legalCommands.filter(command=>{
    if(side===0 && commandTouchesProtectedCard(viewState,command,seatId))return false;
    if(command.type!=='ACTIVATE_EFFECT')return true;
    const card=viewState.board.flat(2).find(card=>card?.iid===command.payload?.sourceIid);
    return !Number.isInteger(card?.seatId)||card.seatId===seatId;
  })};
}
