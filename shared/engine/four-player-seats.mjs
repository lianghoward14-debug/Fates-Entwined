/* Seats own private cards and personal limits. Sides own the battlefield. */
export const FOUR_PLAYER_MODE = 'headmasters-challenge';
export const SEAT_PLAYER_FIELDS = ['id','name','photoURL','rankElo','hand','deck','discard','limbo','originalDeck','flowerPickingEligible','polishDeckSetTurn'];
export const SEAT_COUNTER_FIELDS = ['supportersSetThisTurn','supportersSetForCapThisTurn','extraSupportersThisTurn','queuedExtraSupporters','supportCompanyUses','callToArmsOfferCounts'];

export function seatSide(seat){
  if(!Number.isInteger(seat) || seat < 0 || seat > 3) throw new Error('Invalid player seat');
  return seat === 3 ? 1 : 0;
}

export function seatsOnSide(side,state){ return (Number(side) === 1 ? [3] : [0,1,2]).filter(id=>state?.fourPlayer?.seats[id]?.kind!=='empty'); }

export function seatForPlayer(state, playerId){
  return state.fourPlayer?.seats.findIndex(seat=>seat.kind!=='empty' && seat.playerId === String(playerId)) ?? -1;
}

function copySeatFields(target,source){
  for(const key of SEAT_PLAYER_FIELDS){
    // Optional fields like polishDeckSetTurn are absent until the first use.
    if(source[key]===undefined)delete target[key];
    else target[key]=source[key];
  }
}

export function saveBoundSeat(state, side){
  if(!state.fourPlayer) return;
  const seat=state.fourPlayer.seats[state.fourPlayer.boundSeats[side]];
  copySeatFields(seat.player,state.players[side]);
  // Pre-offer-index snapshots have no counter array. Restore it lazily
  // on the working state, after recovery has verified the saved hash.
  state.callToArmsOfferCounts ??= state.fourPlayer.boundSeats.map(id=>
    state.fourPlayer.seats[id].counters.callToArmsOfferCounts ?? 0);
  for(const key of SEAT_COUNTER_FIELDS) seat.counters[key]=state[key][side];
}

export function bindSeat(state, seatId){
  if(!state.fourPlayer) throw new Error('Four-player state is required');
  const side=seatSide(seatId),seat=state.fourPlayer.seats[seatId];
  if(state.fourPlayer.boundSeats[side]===seatId) return side;
  saveBoundSeat(state,side);
  copySeatFields(state.players[side],seat.player);
  for(const key of SEAT_COUNTER_FIELDS) state[key][side]=seat.counters[key] || 0;
  state.fourPlayer.boundSeats[side]=seatId;
  return side;
}

export function playerForSeat(state, seatId){
  const side=seatSide(seatId);
  return state.fourPlayer.boundSeats[side]===seatId ? state.players[side] : state.fourPlayer.seats[seatId].player;
}

export function sourceSeat(state, sourceIid, fallbackSide=0){
  const card=state.board.flat(2).find(card=>card?.iid===sourceIid);
  const owned=Number(card?.seatId);
  if(card && Number.isInteger(owned) && owned>=0 && owned<4 && seatSide(owned)===Number(card.controller ?? card.owner)) return owned;
  return state.fourPlayer.boundSeats[Number(fallbackSide)];
}

export function stampSeatCards(player, seatId){
  for(const pile of ['hand','deck','discard','limbo','originalDeck']) for(const card of player[pile] || []) card.seatId=seatId;
}

export function synchronizeSeats(state){
  if(!state.fourPlayer) return;
  saveBoundSeat(state,0);saveBoundSeat(state,1);
}

export function supporterAllowance(state, side){
  return state.fourPlayer ? (Number(side)===1 ? 3 : (seatsOnSide(0,state).length===2 ? 2 : 1)) : Number(state.baseSupportersPerTurn || 0);
}

export function callToArmsLimit(state, side){
  return state.fourPlayer && Number(side)===1 ? (seatsOnSide(0,state).length===2?4:6) : 1;
}

export function canAnswerSeatPrompt(state,seatId){
  const prompt=state.pendingPrompt || state.pendingHandLimit;
  if(!prompt)return false;
  if(Array.isArray(prompt.eligibleSeatIds))return prompt.eligibleSeatIds.includes(seatId);
  return prompt.seatId===seatId;
}

export function pinSeatPrompt(state){
  if(!state.fourPlayer)return;
  for(const prompt of [state.pendingPrompt,state.pendingHandLimit])pinOneSeatPrompt(state,prompt);
}
function pinOneSeatPrompt(state,prompt){
  if(!prompt || Number.isInteger(prompt.seatId))return;
  const side=Number(prompt.playerIndex);
  // Follow-up choices belong to the reacting/activating card, not whichever
  // ally happened to be bound when the shared side started the effect.
  const cardsForSeat=[...state.board.flat(2).filter(Boolean),...seatsOnSide(side,state).flatMap(id=>playerForSeat(state,id).hand)];
  const source=cardsForSeat.find(card=>card.iid===(prompt.reactionIid||prompt.sourceIid));
  prompt.seatId=Number.isInteger(source?.seatId)&&seatSide(source.seatId)===side?source.seatId:state.fourPlayer.boundSeats[side];
  if(prompt.type==='REACTION'){
    const cards=[...state.board.flat(2).filter(Boolean),...seatsOnSide(side,state).flatMap(id=>playerForSeat(state,id).hand)];
    for(const option of prompt.options||[]){
      const card=cards.find(card=>card.iid===option.reactionIid);
      option.seatId=Number.isInteger(card?.seatId)?card.seatId:prompt.seatId;
    }
    prompt.eligibleSeatIds=[...new Set((prompt.options||[]).map(option=>option.seatId))];
    prompt.declinedSeatIds=[];
  }
}
