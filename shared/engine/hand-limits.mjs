import {bindSeat,seatSide} from './four-player-seats.mjs';
function isOpponentAli(card, playerIndex){
  return String(card?.id || '') === 'bh03'
    && (Number(card.owner) !== Number(playerIndex)
      || card.statuses?.includes('OPPONENT_HAND_LIMIT_6'));
}

function isSelfReplacingOpponentGuerilla(card, playerIndex){
  return String(card?.id || '') === '70'
    && Number(card.owner) !== Number(playerIndex)
    && !card.statuses?.includes('GUERILLA_INFILTRATING');
}

export function activeHandLimit(state, playerIndex){
  const player = state?.players?.[Number(playerIndex)];
  if(!player) return 0;
  // Ali can arrive during opening setup (or during the other player's turn).
  // His six-card cap begins only when the recipient's next turn actually
  // starts; applying it during the coin/opening transition opens a mandatory
  // discard window before that player has taken a turn.
  const nominal = player.hand.some(card=>
    isOpponentAli(card, playerIndex)
      && card?.counters?.aliHandLimitPendingUntilTurnStart !== true
  )
    ? 6
    : Math.max(1, Number(state.baseHandLimit || 12) || 12);
  const protectedCount = player.hand.filter(card=>isProtectedHandLimitCard(card, playerIndex)).length;
  return Math.max(nominal, protectedCount);
}

export function isProtectedHandLimitCard(card, playerIndex){
  return card?.id==='parakeettoken' || isOpponentAli(card, playerIndex)
    || isSelfReplacingOpponentGuerilla(card, playerIndex)
    || card?.counters?.pierogiCounter === true
    || card?.statuses?.includes('HAND_EFFECT_IMMUNE');
}

export function refreshHandLimitRequirement(state){
  if(!state.fourPlayer)return refreshBoundHandLimit(state);
  if(state.pendingPrompt || state.effectStack?.length){state.pendingHandLimit=null;return null;}
  const previous=[...state.fourPlayer.boundSeats];
  let requirement=null;
  for(const seatId of (state.activePlayer===0?[0,1,2,3]:[3,0,1,2])){
    bindSeat(state,seatId);
    const side=seatSide(seatId),player=state.players[side];
    if(side!==state.activePlayer && player.hand.some(card=>isOpponentAli(card,side)&&card.counters?.aliHandLimitPendingUntilTurnStart))continue;
    const limit=activeHandLimit(state,side),required=Math.max(0,player.hand.length-limit);
    if(required){requirement={playerIndex:side,seatId,limit,required};break;}
  }
  for(const seat of previous)bindSeat(state,seat);
  state.pendingHandLimit=requirement;return requirement;
}
function refreshBoundHandLimit(state){
  if(state.pendingPrompt || state.effectStack?.length){
    state.pendingHandLimit = null;
    return null;
  }
  const order = [state.activePlayer, state.activePlayer === 0 ? 1 : 0];
  for(const playerIndex of order){
    const player = state.players[playerIndex];
    // Ali's reduced hand limit begins on the recipient's own turn. Until that
    // boundary, do not create even the normal/base-limit prompt for that
    // non-active recipient: any pending hand-limit prompt globally blocks
    // END_TURN and would trap the original owner without showing them a UI.
    const waitingForAliTurnStart = playerIndex !== state.activePlayer
      && player.hand.some(card=>isOpponentAli(card, playerIndex)
        && card?.counters?.aliHandLimitPendingUntilTurnStart === true);
    if(waitingForAliTurnStart) continue;
    const limit = activeHandLimit(state, playerIndex);
    const required = Math.max(0, player.hand.length - limit);
    if(required > 0){
      state.pendingHandLimit = {playerIndex, limit, required};
      return state.pendingHandLimit;
    }
  }
  state.pendingHandLimit = null;
  return null;
}
