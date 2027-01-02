// Rules shared by the engine, timer and presentation adapters.
export const YACHIMATA_STATUS = Object.freeze({
  POISON_POISON_FRUIT:{cardId:'129',name:'Poison Poison Fruit',description:'The affected side has half its normal timer on its next turn.'},
  DOCILE_TEMPERAMENT:{cardId:'135',name:'Docile Temperament',description:'On your next Call to Arms, you may reroll the offered cards once.'},
  POOP_THROW:{cardId:'140',name:'Poop Throw',description:'Your next turn’s hand is shuffled and obscured.'},
  TO_DECEIVE:{cardId:'139',name:'To Deceive',description:'During your next turn, you may set Supporters face down. Their effects still work.'}
});
export function personalStatus(state,type,player,seat=state.fourPlayer?.boundSeats?.[player]){
  return (state.statuses||[]).find(s=>s.type===type && s.playerIndex===player
    && (s.seatId==null || s.seatId===seat)
    && (s.activeFromTurn==null || state.turn>=s.activeFromTurn)
    && (s.expiresTurn==null || state.turn<=s.expiresTurn));
}
export function supporterFaceDownAllowed(state,player,card){
  return card?.id==='141' || card?.type==='Supporter' && !!personalStatus(state,'TO_DECEIVE',player);
}
export function poisonTimerMultiplier(state){
  return personalStatus(state,'POISON_POISON_FRUIT',state.activePlayer,null)?0.5:1;
}
export function pandaCoinRule(decks){
  const counts=decks.map(ids=>(ids||[]).filter(c=>String(c?.id??c)==='133').length);
  return {counts,active:counts.some(n=>n>0),tied:counts[0]===counts[1],winner:counts[0]===counts[1]?null:counts[0]>counts[1]?0:1};
}
const statusNames={SUPPORTER_EFFECTS_BLOCKED:'Semper Fidelis',MORALE_DAMAGE_INFLICTED_ZERO:'Shield Wall',ZONE_ACTIONS_BLOCKED:'Artillery Distance',FORT_CALVIN_WATCHER:'Fort Calvin Watcher',CONSOLIDATION_COST_MODIFIER:'Administrative Bloat',PAMPERED_KITTY:'Pampered Kitty',MOVEMENT_GRANT:'Movement Grant',RIVERA_AFFILIATION_BONUS:'Affiliation Bonus',FACE_DOWN_CONSOLIDATION_PERMISSION:'Hidden Consolidation',DRAW_PHASE_LOCKED:'Draw Phase Locked',MERCHANT_DRAW_PENALTY:'Merchant Draw Penalty'};
const title=value=>String(value||'Status effect').toLowerCase().replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
export function clearableStatusChoices(state,viewer=state.activePlayer){
  const choices=(state.statuses||[]).flatMap((s,index)=>{
    const type=s.statusType||s.type;
    // Usage ledgers and pending deliveries are game bookkeeping, not effects.
    if(!s.sourceIid || /USED|USE_TRACKER|USE_COUNTER|COUNTER_TRACKER|DELAYED_HAND_DELIVERY/.test(type)
      || s.type==='CARD_USE' || (s.expiresTurn!=null && state.turn>s.expiresTurn))return [];
    const name=YACHIMATA_STATUS[type]?.name||statusNames[type]||title(type);
    // Keep the affected player for effect decisions, but group these like the HUD.
    const bySource=['SUPPORTER_EFFECTS_BLOCKED','ZONE_ACTIONS_BLOCKED','FORT_CALVIN_WATCHER','CONSOLIDATION_COST_MODIFIER','BH21_FATE_MORALE_CONCEALMENT','MORALE_DAMAGE_INFLICTED_ZERO'].includes(type);
    const displayOwner=bySource?(s.sourceController??s.sourceOwner??(1-s.playerIndex)):(s.playerIndex??s.sourceController);
    return [{value:String(index),label:name,type,...(Number.isFinite(displayOwner)?{displayOwner}:{}),playerIndex:type==='MORALE_DAMAGE_INFLICTED_ZERO'?s.sourceController:s.playerIndex??s.sourceController,
      description:YACHIMATA_STATUS[type]?.description||title(type),sourceIid:s.sourceIid,
      statusId:s.statusId,positive:!s.negative && !['SUPPORTER_EFFECTS_BLOCKED','ZONE_ACTIONS_BLOCKED','FORT_CALVIN_WATCHER','CONSOLIDATION_COST_MODIFIER','POISON_POISON_FRUIT','POOP_THROW','TIME_STOP','MERCHANT_DRAW_DENIAL'].includes(type)}];
  });
  for(const card of state.board.flat(2).filter(Boolean)){
    const side=card.controller??card.owner;
    if((card.faceDown || card.counters?.umbrellaPrivate) && side!==viewer)continue;
    if(card.counters?.umbrellaReady){
      choices.push({value:'umbrella:'+card.iid,label:'Mobile Umbrella',description:'Remove the next single-card redirection.',
        playerIndex:side,cardIid:card.iid,cardStatus:'MOBILE_UMBRELLA',positive:true});
    }
    for(const status of card.statuses||[]){
      if(!['EFFECTS_SUPPRESSED','IMMUNE_TO_OPPONENT_EFFECTS','IMMUNE_TO_ALL_EFFECTS','CANNOT_MOVE','CANNOT_CONSOLIDATE'].includes(status))continue;
      choices.push({value:`card:${card.iid}:${status}`,label:`${card.name}: ${title(status)}`,description:'Clear this status from the card.',playerIndex:card.controller??card.owner,cardIid:card.iid,cardStatus:status,positive:status.startsWith('IMMUNE')});
    }
  }
  for(const [index,s] of (state.geometry?.squareStatuses||[]).entries()){
    if(!s.sourceIid)continue;
    choices.push({value:`square:${index}`,label:title(s.type),description:`Zone ${Number(s.z)+1} · square effect`,playerIndex:s.playerIndex??s.sourceController??0,positive:s.type==='MORALE_RECOVERY_SQUARE'});
  }
  return choices;
}
export function clearChosenStatus(state,choice){
  if(choice.cardIid){
    const card=state.board.flat(2).find(c=>c?.iid===choice.cardIid);
    if(!card)return null;
    if(choice.cardStatus==='MOBILE_UMBRELLA')card.counters.umbrellaReady=0;
    else card.statuses=card.statuses.filter(s=>s!==choice.cardStatus);
    return {type:choice.cardStatus,playerIndex:choice.playerIndex,cardIid:card.iid};
  }
  if(choice.value.startsWith('square:'))return state.geometry.squareStatuses.splice(Number(choice.value.slice(7)),1)[0];
  const removed=state.statuses.splice(Number(choice.value),1)[0];
  if(removed && ['MAJA_EXTRA_SUPPORTERS','SELVA_EXTRA_SUPPORTER'].includes(removed.type)){
    const field=removed.type==='SELVA_EXTRA_SUPPORTER'&&!removed.activeNow?'queuedExtraSupporters':'extraSupportersThisTurn';
    const player=removed.playerIndex, amount=Number(removed.extraSupports||0);
    const seat=state.fourPlayer?.seats?.[removed.seatId];
    if(seat&&state.fourPlayer.boundSeats[player]!==removed.seatId){
      seat.counters[field]=Math.max(0,Number(seat.counters[field]||0)-amount);
    }else state[field][player]=Math.max(0,Number(state[field][player]||0)-amount);
  }
  return removed;
}
