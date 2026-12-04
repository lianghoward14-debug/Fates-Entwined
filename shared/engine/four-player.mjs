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
  base.moralePressure.morale=[200,400];
  base.moralePressure.maxMoraleBySide=[200,400];
  base.fourPlayer={version:1,alliedCaptainSeat:Math.max(0,input.players.slice(0,3).findIndex(p=>p.id===input.hostId)),turnStartRevision:base.revision,mode:FOUR_PLAYER_MODE,boundSeats:[0,3],actorSeat:0,ended:input.players.slice(0,3).map(p=>p.kind==='empty'),
    seats:players.map((player,seatId)=>({seatId,side:seatSide(seatId),playerId:input.players[seatId].id,
      kind:input.players[seatId].kind || 'human',player:cloneSerializable(player),counters:counters[seatId]}))};
  // A Headmaster opening Ali affects all three allied hands.
  for(const card of [...base.players[0].hand])if(String(card.id)==='bh03' && card.counters?.aliTransferredFrom===1){
    for(const seatId of [1,2].filter(id=>input.players[id].kind!=='empty')){const copy=cloneSerializable(card);copy.iid+=':seat'+seatId;copy.seatId=seatId;base.fourPlayer.seats[seatId].player.hand.push(copy);}
  }
  synchronizeSeats(base);
  return base;
}

export function commandTouchesProtectedCard(state,command){
  const protectedCards=state.board.flat(2).filter(card=>card?.aiProtected && Number(card.controller??card.owner)===0);
  const values=new Set();
  const visit=value=>{if(typeof value==='string')values.add(value);else if(Array.isArray(value))value.forEach(visit);else if(value&&typeof value==='object')Object.values(value).forEach(visit);};
  visit(command.payload);
  if(protectedCards.some(card=>values.has(card.iid)))return true;
  const d=command.payload?.destination;
  return !!(d && state.board[d.z]?.[d.r]?.[d.c]?.aiProtected);
}

function rejection(code,reason){return {ok:false,rejection:{code,reason}};}

export function reduceFourPlayerCommand(current,command,{playerId}={}){
  const seatId=seatForPlayer(current,playerId);
  if(seatId<0)return rejection('UNAUTHORIZED_PLAYER','You do not occupy a seat in this match');
  if(command.matchId!==current.matchId)return rejection('MATCH_MISMATCH','Wrong match');
  if(!Number.isInteger(command.expectedRevision) || command.expectedRevision>current.revision || command.expectedRevision<(current.fourPlayer.turnStartRevision||0))return rejection('STALE_REVISION','The turn changed; refresh before acting');
  const originalCommand=cloneSerializable(command);
  command={...command,expectedRevision:current.revision};
  const state=cloneSerializable(current),side=seatSide(seatId);
  if(state.phase==='ended')return rejection('MATCH_ENDED','The match has ended');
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
  // Never switch private state underneath an unresolved effect or picker.
  if((state.pendingPrompt || state.pendingHandLimit) && !answering && command.type!=='CONCEDE')return rejection('PROMPT_PENDING','An effect is resolving');
  if(command.type==='MARK_ALLIED_CARD'){
    const card=state.board.flat(2).find(card=>card?.iid===command.payload?.cardIid);
    if(side!==0 || card?.seatId!==seatId || Number(card.controller??card.owner)!==side || typeof command.payload?.marked!=='boolean')
      return rejection('CARD_SEAT_MISMATCH','Only your own allied cards can be marked');
    card.aiProtected=command.payload.marked;
    state.revision++;synchronizeSeats(state);
    return {ok:true,command:originalCommand,status:'applied',state,revision:state.revision,stateHash:canonicalHash(state),events:[]};
  }
  if(state.fourPlayer.seats[seatId].kind==='ai' && side===0 && commandTouchesProtectedCard(state,command))
    return rejection('AI_PROTECTED_CARD','Allied AI cannot use a marked card');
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
  bindSeat(state,seatId);state.fourPlayer.actorSeat=seatId;
  if(command.type==='END_TURN' && side===0){
    state.fourPlayer.ended[seatId]=true;
    if(!state.fourPlayer.ended.every(Boolean)){
      state.revision++;synchronizeSeats(state);
      return {ok:true,command:originalCommand,status:'applied',state,revision:state.revision,stateHash:canonicalHash(state),events:[{type:'ALLIED_SEAT_ENDED',seatId,ended:[...state.fourPlayer.ended]}]};
    }
  }
  const result=reduceCommand(state,command,{playerIndex:side});
  if(!result.ok)return result;
  result.command=originalCommand;
  pinSeatPrompt(result.state);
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

export function projectFourPlayerState(state,playerId){
  const seatId=seatForPlayer(state,playerId);
  if(seatId<0)throw new Error('Not a participant');
  const viewState=cloneSerializable(state),side=seatSide(seatId);
  bindSeat(viewState,seatId);
  if(viewState.pendingPrompt?.type==='REACTION'){
    viewState.pendingPrompt.options=viewState.pendingPrompt.options.filter(option=>option.seatId===seatId);
  }
  const projection=projectStateForPlayer(viewState,side);
  projection.baseSupportersPerTurn=side===1?3:1;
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
  return {state:projection,playerIndex:side,seatId,legalCommands:allowed?legalCommandTemplates(viewState,side).filter(command=>{
    if(command.type!=='ACTIVATE_EFFECT')return true;
    const card=viewState.board.flat(2).find(card=>card?.iid===command.payload?.sourceIid);
    return !Number.isInteger(card?.seatId)||card.seatId===seatId;
  }):[]};
}
