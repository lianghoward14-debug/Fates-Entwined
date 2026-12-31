import {activationRuleIdFor,opponentAlondraBlocksSupporterSet,zoeFieldLeaveLock} from './modifiers.mjs';
import {supporterFaceDownAllowed} from './cards/yachimata.mjs';
import {supporterAllowance} from './four-player-seats.mjs';
import {emeraldChildrenEligible,emeraldChildrenFreeSet} from './emerald-children.mjs';
import {havanoDestinations} from './havano-destinations.mjs';
import {supportCompanyCommands} from './support-company.mjs';
import {cardRule} from './cards/registry.mjs';
import {MAX_SUPPORTERS_SET_PER_TURN} from './constants.mjs';
import {
  canUseAsConsolidationTribute,
  canConsolidateWithoutTribute,
  consolidationPlacementCheck,
  effectiveCardType,
  effectiveConsolidationCost,
  isEffectImmutable,
  isEffectSourceSuppressed,
  isImmuneToOpponentEffects,
  runtimeRuleId,
  structuralCardType,
  zoneActionBlock
} from './modifiers.mjs';
import {landscapeSupporterEffectLimitReached} from './landscapes/runtime.mjs';
import {isProtectedHandLimitCard} from './hand-limits.mjs';
import {
  eligibleBoardTargets,
  discardableHandIids,
  eligibleCardTargets,
  eligibleDestinations,
  eligibleZones,
  openingProgramChoiceAvailable
} from './prompts.mjs';
import {boardEntries, controllerOf, findBoardCard, openBoardDestinations, rowOwner, squareStatuses} from './selectors.mjs';
import {moraleConsolidationLimit, moraleConsolidationsUsed} from './morale-pressure.mjs';

function ownSetDestination(state, playerIndex, destination){
  const owner = rowOwner(state, destination.z, destination.r);
  return owner === -1 || owner === playerIndex;
}



function ruleForCard(card, state){
  return cardRule(activationRuleIdFor(state,card),state);
}

function supporterActivationAvailable(state, card, playerIndex, resuming = false){
  if(!resuming && landscapeSupporterEffectLimitReached(state, card, playerIndex)) return false;
  if(effectiveCardType(state, card) !== 'Supporter') return true;
  const block = state.statuses.find(status=>
    status?.type === 'TIMED_PLAYER_STATUS'
    && status.statusType === 'SUPPORTER_EFFECTS_BLOCKED'
    && Number(status.playerIndex) === Number(playerIndex)
    && Number(status.activeFromTurn) <= Number(state.turn)
    && Number(status.remainingTargetTurns) > 0
  );
  if(!block) return true;
  return Number(block.sourceController) !== Number(playerIndex)
    && (isEffectImmutable(card) || isImmuneToOpponentEffects(card, state));
}

function movementGrantFor(state, cardIid){
  return state.statuses.find(status=>
    status?.type === 'MOVEMENT_GRANT'
    && !String(status.statusId || '').startsWith('movement-grant:busser:')
    && String(status.targetIid || '') === String(cardIid || '')
    && Number(status.remainingOwnerTurns) > 0
  ) || null;
}

function availableMovementGrant(state, entry, playerIndex){
  const grant = movementGrantFor(state, entry.card.iid);
  if(!grant || Number(grant.playerIndex) !== Number(playerIndex)) return null;
  if(Number(grant.lastMoveTurn) === Number(state.turn)) return null;
  if(Number(entry.card.counters?.lastMoveTurn) === Number(state.turn)) return null;
  const source = findBoardCard(state, grant.sourceIid);
  if(source && isEffectSourceSuppressed(state,source)) return null;
  return grant;
}

function openingChoiceAvailable(state, card, playerIndex, timing, manual = false){
  const rule = ruleForCard(card, state);
  if(!rule?.timings?.includes(String(timing)) || !Array.isArray(rule.program)) return true;
  // A card is still legal to set when its WHEN_SET effect currently has no
  // eligible target.  The shipping single-player rules let that effect fizzle;
  // target availability must never turn an otherwise legal placement into an
  // "illegal square" error.
  if(timing === 'WHEN_SET' && !manual) return true;
  const frame = {
    sourceIid:card.iid,
    controller:Number(playerIndex),
    instructionIndex:0,
    locals:{},
    program:rule.program
  };
  return openingProgramChoiceAvailable(state, frame, rule.program);
}

export function placementPreview(state, playerIndex, card, destination, tributeIids = []){
  const tributeSet = new Set((tributeIids || []).map(String));
  const board = state.board.map(zone=>zone.map(row=>row.slice()));
  for(let z = 0; z < board.length; z += 1){
    for(let r = 0; r < board[z].length; r += 1){
      for(let c = 0; c < board[z][r].length; c += 1){
        if(board[z][r][c] && tributeSet.has(String(board[z][r][c].iid))) board[z][r][c] = null;
      }
    }
  }
  const previewCard = {...card, controller:playerIndex, faceDown:false};
  board[destination.z][destination.r][destination.c] = previewCard;
  const players = state.players.map((entry, index)=>({
    ...entry,
    hand:index === playerIndex ? entry.hand.filter(item=>String(item.iid) !== String(card.iid)) : entry.hand
  }));
  return {state:{...state, board, players}, card:previewCard};
}

// Whiteboard Drawings accepts arbitrary non-Star selections in the reducer.
// Offer bounded examples instead of enumerating millions of four-card sets.
export function whiteboardOptions(state,player){
  const side=state.players[player];
  const collection=[...side.hand,...side.deck,...side.discard,
    ...boardEntries(state).filter(e=>controllerOf(e.card)===player).map(e=>e.card)];
  const ids=new Set(collection.map(c=>c.id));
  const held=new Set(side.hand.map(c=>c.id));
  const pool=state.cardCatalog.filter(c=>!c.token && !c.retired && !c.temporarilyDisabled &&
    String(c.rarity).toLowerCase()!=='star' && Number.isFinite(c.fate));
  const labels=c=>cardRule(c.id,state)?.effectLabels || [];
  const counts=new Map();
  for(const c of collection)for(const label of labels(c))counts.set(label,(counts.get(label)||0)+1);
  const synergy=c=>Math.max(0,...labels(c).map(label=>label.endsWith('_MULTIPLIER')
    ? Math.min(16,(counts.get(label.slice(0,-'_MULTIPLIER'.length))||0)*4)
    : Math.min(5,counts.get(label)||0)));
  const value=c=>synergy(c)+(ids.has(c.id)?5:0)+(held.has(c.id)?-3:0)+Math.min(6,c.fate)-c.cost*2;
  const sorted=pool.map(c=>({c,score:value(c)})).sort((a,b)=>b.score-a.score).map(x=>x.c);
  const supports=sorted.filter(c=>c.type==='Supporter');
  const characters=sorted.filter(c=>c.type!=='Supporter');
  const options=new Map();
  for(const n of [2,4,1]){
    const cards=[...new Set([...supports.slice(0,n),...characters.slice(0,4-n),...sorted])].slice(0,4);
    const cardIds=cards.map(c=>c.id);
    if(cardIds.length)options.set(cardIds.join(','),{type:'ACTIVATE_LANDSCAPE',payload:{cardIds}});
  }
  return [...options.values()];
}

export function legalCommandTemplates(state, playerIndex, {armyCard=null}={}){
  const player = Number(playerIndex);
  if(player !== 0 && player !== 1) return [];
  const commands = [];
  if(state.phase === 'coin'){
    if(Number(state.coinFlip?.winner) !== player) return commands;
    return [
      {type:'CHOOSE_TURN_ORDER', payload:{goFirst:true}},
      {type:'CHOOSE_TURN_ORDER', payload:{goFirst:false}}
    ];
  }
  if(state.pendingHandLimit){
    if(Number(state.pendingHandLimit.playerIndex) !== player) return [];
    const eligible = state.players[player].hand.filter(card=>!isProtectedHandLimitCard(card, player));
    const required = Number(state.pendingHandLimit.required);
    // AI hands can exceed the cap by many cards after a mass draw. Enumerating
    // every subset (24 choose 12 = 2,704,156) blocks the server before the
    // decision worker even starts. Keep bounded, legal alternatives for bots.
    const seat=state.fourPlayer?.seats?.[state.fourPlayer.boundSeats[player]];
    if(seat?.kind==='ai' && required>0 && required<=eligible.length){
      const ranked=eligible.slice().sort((a,b)=>
        Number(a.currentFate??a.fate??a.baseFate??0)-Number(b.currentFate??b.fate??b.baseFate??0));
      const base=ranked.slice(0,required).map(card=>card.iid);
      const choices=[base];
      for(let i=required;i<ranked.length && choices.length<64;i++){
        for(let j=0;j<required && choices.length<64;j++){
          const alternative=base.slice();alternative[j]=ranked[i].iid;choices.push(alternative);
        }
      }
      return choices.map(discardedIids=>({type:'DISCARD_TO_HAND_LIMIT',payload:{discardedIids}}));
    }
    const combinations = [];
    function choose(start, selected){
      if(selected.length === required){
        combinations.push(selected.map(card=>card.iid));
        return;
      }
      for(let index = start; index <= eligible.length - (required - selected.length); index += 1){
        choose(index + 1, [...selected, eligible[index]]);
      }
    }
    choose(0, []);
    return combinations.map(discardedIids=>({
      type:'DISCARD_TO_HAND_LIMIT',
      payload:{discardedIids}
    }));
  }
  const prompt = state.pendingPrompt;
  if(prompt){
    if(Number(prompt.playerIndex) !== player) return [];
    if(prompt.allowReroll)commands.push({type:'ANSWER_PROMPT',payload:{promptId:prompt.promptId,choice:'REROLL'}});
    if(prompt.type === 'REACTION'){
      commands.push({type:'ANSWER_PROMPT', payload:{promptId:prompt.promptId, choice:'DECLINE'}});
      for(const option of prompt.options || []){
        if(option.kind==='HAVANO' && !havanoDestinations(state,player).length)continue;
        for(const mode of option.modes || []){
          commands.push({
            type:'ANSWER_PROMPT',
            payload:{promptId:prompt.promptId, choice:mode, reactionIid:option.reactionIid}
          });
        }
      }
    }else if(prompt.type === 'MODAL_CHOICE'){
      for(const option of prompt.options || []){
        commands.push({type:'ANSWER_PROMPT', payload:{promptId:prompt.promptId, choice:option.value}});
      }
      if(prompt.cancellable) commands.push({type:'ANSWER_PROMPT', payload:{promptId:prompt.promptId, cancel:true}});
    }else if(['BOARD_TARGET', 'CARD_SELECTION', 'HAND_SELECTION'].includes(prompt.type)){
      const eligible = prompt.eligibleIids || [];
      const min = Number(prompt.min || 0);
      const max = Number(prompt.max || 1);
      if(prompt.local === 'investigationIds'){
        // Enumerating every 0–15 subset of the full catalog is intractable.
        // The reducer still accepts any validated selection from a human.
        const opponent=1-player,seen=new Map(),catalog=new Map((state.cardCatalog||[]).map(card=>[String(card.id),card]));
        for(const card of [...(state.players[opponent]?.discard||[]),...state.board.flat(3).filter(card=>card && Number(card.controller??card.owner)===opponent && !card.faceDown)]){
          const id=String(card.id||'');if(id)seen.set(id,(seen.get(id)||0)+1);
        }
        const familiar=[...seen].sort((a,b)=>b[1]-a[1]).map(([id])=>id);
        const knownSet=new Map(),knownAff=new Map();
        for(const id of familiar){const card=catalog.get(id);if(!card)continue;knownSet.set(card.set,(knownSet.get(card.set)||0)+1);knownAff.set(card.aff,(knownAff.get(card.aff)||0)+1);}
        const ranked=eligible.slice().sort((a,b)=>{
          const score=id=>{const card=catalog.get(String(id));return (seen.get(String(id))||0)*100+(knownSet.get(card?.set)||0)*5+(knownAff.get(card?.aff)||0)*3+(card?.type==='Supporter'?1:0);};
          return score(b)-score(a);
        });
        const lists=[ranked.slice(0,max),[...familiar,...ranked.filter((_,i)=>i%2===0)].slice(0,max),[...familiar,...ranked.filter((_,i)=>i%2===1)].slice(0,max)];
        const unique=new Set();
        for(const list of lists){const selectedIids=[...new Set(list)].filter(id=>eligible.includes(id)).slice(0,max);const key=selectedIids.join('|');if(selectedIids.length>=min&&!unique.has(key)){unique.add(key);commands.push({type:'ANSWER_PROMPT',payload:{promptId:prompt.promptId,selectedIids}});}}
      }else if(prompt.ordered){
        function arrange(prefix, remaining){
          if(!remaining.length){
            commands.push({type:'ANSWER_PROMPT', payload:{promptId:prompt.promptId, selectedIids:prefix}});
            return;
          }
          remaining.forEach((iid,index)=>arrange([...prefix,iid], remaining.filter((_,i)=>i !== index)));
        }
        arrange([], eligible);
      }else if(max === 1){
        for(const selectedIid of eligible){
          commands.push({type:'ANSWER_PROMPT', payload:{promptId:prompt.promptId, selectedIid}});
        }
      }else{
        function choose(start, selected){
          // Optional multi-select effects (for example Johnathan Kirby's
          // "up to 2" deck search) must expose every combination from min
          // through max. The previous min-only base case emitted only [] when
          // min was zero, despite projecting selectable cards to the client.
          if(selected.length >= min){
            commands.push({type:'ANSWER_PROMPT', payload:{promptId:prompt.promptId, selectedIids:selected}});
          }
          if(selected.length >= max) return;
          for(let index = start; index < eligible.length; index += 1){
            choose(index + 1, [...selected, eligible[index]]);
          }
        }
        choose(0, []);
      }
      if(prompt.cancellable) commands.push({type:'ANSWER_PROMPT', payload:{promptId:prompt.promptId, cancel:true}});
    }else if(prompt.type === 'BOARD_DESTINATION'){
      if(prompt.context==='HAVANO_SET'){
        for(const destination of havanoDestinations(state,player))commands.push({type:'ANSWER_PROMPT',payload:{promptId:prompt.promptId,destination}});
        return commands;
      }
      if(prompt.multi){
        const eligible = prompt.eligible || [];
        const min = Number(prompt.min || 0);
        const max = Number(prompt.max || 1);
        function chooseDestinations(start, selected){
          if(selected.length >= min){
            commands.push({type:'ANSWER_PROMPT', payload:{promptId:prompt.promptId, destinations:selected}});
          }
          if(selected.length >= max) return;
          for(let index = start; index < eligible.length; index += 1){
            chooseDestinations(index + 1, [...selected, eligible[index]]);
          }
        }
        chooseDestinations(0, []);
      }else{
        for(const destination of prompt.eligible || []){
          commands.push({type:'ANSWER_PROMPT', payload:{promptId:prompt.promptId, destination}});
        }
      }
      if(prompt.cancellable) commands.push({type:'ANSWER_PROMPT', payload:{promptId:prompt.promptId, cancel:true}});
    }else if(prompt.type === 'ZONE_SELECTION'){
      for(const zone of prompt.eligibleZones || []){
        commands.push({type:'ANSWER_PROMPT', payload:{promptId:prompt.promptId, zone}});
      }
      if(prompt.cancellable) commands.push({type:'ANSWER_PROMPT', payload:{promptId:prompt.promptId, cancel:true}});
    }
    return commands;
  }
  if(state.outcome || state.activePlayer !== player) return commands;
  if(!armyCard) commands.push(...supportCompanyCommands(state, player));
  const defenseInDepthReady = state.statuses.some(status=>
    status?.type === 'NEXT_SUPPORTER_SET_EXEMPT'
    && (!state.fourPlayer || status.seatId==null || status.seatId===(state.fourPlayer.armyOrdersPayerSeat ?? state.fourPlayer.boundSeats[player]))
    && Number(status.playerIndex) === player
    && Number(status.remaining || 0) > 0
  );
  if(!armyCard) for(const card of state.players[player].deck){
    if(!['07', '28'].includes(String(card.id || ''))) continue;
    if(String(card.type || '') === 'Supporter'
      && Number(state.supportersSetForCapThisTurn?.[player] || 0) >= MAX_SUPPORTERS_SET_PER_TURN) continue;
    if(String(card.id || '') === '28' && Number(state.players[player].polishDeckSetTurn) === Number(state.turn)) continue;
    for(const destination of openBoardDestinations(state, candidate=>{
      const owner = rowOwner(state, candidate.z, candidate.r);
      if(String(card.id) === '07') return owner === player;
      return [-1, player].includes(owner)
        && !opponentAlondraBlocksSupporterSet(state, player, candidate);
    })){
      // cardId is safe to disclose only because this command is sent to the
      // owning player. Keeping it beside the opaque iid makes the shipping
      // deck controls independent of a second private-card payload arriving
      // in exactly the same render tick.
      commands.push({type:'SET_CARD_FROM_DECK', cardId:String(card.id || ''), payload:{cardIid:card.iid, destination}});
    }
  }
  for(const card of armyCard ? [armyCard] : state.players[player].hand){
    if(card.id==='tok14') continue;
    if(card.counters?.whisperLandscapeToken === true || card.counters?.fishCounter === true){
      for(const destination of openBoardDestinations(state, candidate=>{
        const owner = rowOwner(state, candidate.z, candidate.r);
        return owner === -1 || owner === player;
      })){
        if(zoneActionBlock(state, player, destination.z)) continue;
        commands.push({type:'SET_CARD', payload:{cardIid:card.iid, destination}});
      }
    }
    if(card.counters?.pierogiCounter === true){
      for(const destination of openBoardDestinations(state, candidate=>{
        const owner = rowOwner(state, candidate.z, candidate.r);
        return owner === -1 || owner === (player === 0 ? 1 : 0);
      })){
        if(zoneActionBlock(state, player, destination.z)) continue;
        commands.push({type:'SET_CARD', payload:{cardIid:card.iid, destination}});
      }
    }
    if(card.counters?.adaptiveToken === true){
      const destinations = openBoardDestinations(state, candidate=>{
        const owner = rowOwner(state, candidate.z, candidate.r);
        return owner === -1 || owner === player;
      });
      for(const destination of destinations){
        if(zoneActionBlock(state, player, destination.z)) continue;
        for(const declaredType of ['Supporter', 'Initiator', 'Improvisor', 'Coordinator', 'Dauntless']){
          for(const declaredAffiliation of ['reality', 'third_great_war', 'expanded_worlds', 'eventide']){
            for(const declaredRarity of ['circle', 'triangle', 'square', 'star']){
              for(const placementType of ['SET', 'CONSOLIDATED']){
                if(declaredType === 'Supporter'
                  && placementType === 'SET'
                  && Number(state.supportersSetForCapThisTurn?.[player] || 0) >= MAX_SUPPORTERS_SET_PER_TURN) continue;
                commands.push({
                  type:'SET_ADAPTIVE_TOKEN',
                  payload:{
                    cardIid:card.iid,
                    destination,
                    declaredType,
                    declaredAffiliation,
                    declaredRarity,
                    placementType
                  }
                });
              }
            }
          }
        }
      }
    }
  }
  const setDestinations = openBoardDestinations(state, destination=>ownSetDestination(state, player, destination));
  for(const card of armyCard ? [armyCard] : state.players[player].hand){
    if(card.id==='tok14') continue;
    if(card.counters?.adaptiveToken === true) continue;
    if(String(card.type || '') !== 'Supporter' || (Number(card.cost || 0) !== 0 && !card.counters?.chauffeurFreeSet)) continue;
    if(Number(state.supportersSetForCapThisTurn?.[player] || 0) >= MAX_SUPPORTERS_SET_PER_TURN) break;
    if(!defenseInDepthReady && !card.counters?.chauffeurFreeSet && !emeraldChildrenFreeSet(state,player,card)
      && state.supportersSetThisTurn[player]
        >= Math.min(MAX_SUPPORTERS_SET_PER_TURN, supporterAllowance(state,player) + Number(state.extraSupportersThisTurn[player] || 0))) continue;
    if(String(card.id || '') === '70' && card.statuses?.includes('GUERILLA_INFILTRATING')) continue;
    for(const destination of setDestinations){
      if(zoneActionBlock(state, player, destination.z)) continue;
      if(state.gameSettings?.pressureCardReworks !== true && String(card.id) === '65' && destination.r !== 1) continue;
      const blockedByAlondra = opponentAlondraBlocksSupporterSet(state, player, destination);
      if(blockedByAlondra && String(card.type || '') === 'Supporter') continue;
      const preview = placementPreview(state, player, card, destination);
      if(!openingChoiceAvailable(preview.state, preview.card, player, 'WHEN_SET')) continue;
      commands.push({type:'SET_CARD', payload:{cardIid:card.iid, destination}});
      if(supporterFaceDownAllowed(state,playerIndex,card)||['102','104','105','107'].includes(String(card.id||''))) commands.push({type:'SET_CARD',payload:{cardIid:card.iid,destination,faceDown:true}});
    }
  }
  const moraleAllowsConsolidation = moraleConsolidationsUsed(state, player) < moraleConsolidationLimit(state, player);
  for(const card of armyCard ? [armyCard] : state.players[player].hand){
    if(card.id==='tok14') continue;
    if(card.counters?.whisperLandscapeToken || card.counters?.fishCounter || card.statuses?.includes('CANNOT_CONSOLIDATE')) continue;
    if(!moraleAllowsConsolidation) continue;
    if(String(card.type || '') === 'Supporter') continue;
    const tributeCandidates = boardEntries(state)
      .map(entry=>({entry, eligibility:canUseAsConsolidationTribute(state, entry, player, card)}))
      .filter(item=>item.eligibility.ok)
      .map(item=>({...item.entry, reinforcement:item.eligibility.reinforcement}));
    for(const destination of setDestinations){
      if(!canConsolidateWithoutTribute(state, card, player, destination)) continue;
      if(!consolidationPlacementCheck(state, card, player, destination).ok) continue;
      if(zoneActionBlock(state, player, destination.z)) continue;
      commands.push({
        type:'CONSOLIDATE_CARD',
        payload:{cardIid:card.iid, tributeIids:[], destination:{...destination}}
      });
    }
    const possibleCosts = tributeCandidates.map(entry=>effectiveConsolidationCost(state, card, player, entry));
    const cost = possibleCosts.length ? Math.min(...possibleCosts) : effectiveConsolidationCost(state, card, player);
    const maximumCost = possibleCosts.length ? Math.max(...possibleCosts) : cost;
    const combinations = tributeCandidates
      .filter(entry=>Number(entry.reinforcement || 0) >= cost)
      .map(entry=>[entry]);
    function collect(start, selected, reinforcement){
      // A zero reinforcement amount still uses a real tribute square. The
      // isolated fixture waives only the numeric cost, not consolidation's
      // consume/replace interaction or its production presentation path.
      if(selected.length > 1 && reinforcement >= cost){
        combinations.push(selected);
        // Cheaper squares must not truncate payment for a more expensive destination.
        if(reinforcement >= maximumCost) return;
      }
      for(let index = start; index < tributeCandidates.length; index += 1){
        collect(
          index + 1,
          [...selected, tributeCandidates[index]],
          reinforcement + tributeCandidates[index].reinforcement
        );
        if(combinations.length >= 512) return;
      }
    }
    collect(0, [], 0);
    for(const tributes of combinations){
      for(const destination of tributes){
        if(tributes.reduce((sum, entry)=>sum + Number(entry.reinforcement || 0), 0) < effectiveConsolidationCost(state, card, player, destination)) continue;
        if(zoneActionBlock(state, player, destination.z)) continue;
        if(!ownSetDestination(state, player, destination)) continue;
        if(squareStatuses(state, destination, 'CONSOLIDATION_BLOCKED').some(status=>
          Number(status.blockedPlayer) === player
        )) continue;
        if(tributes.some(tribute=>squareStatuses(state, tribute, 'CONSOLIDATION_BLOCKED').some(status=>
          Number(status.blockedPlayer) === player
        ))) continue;
        if(tributes.some(tribute=>zoeFieldLeaveLock(state,tribute)))continue;
        const colomboRestricted = boardEntries(state).some(entry=>
          entry.z === destination.z
          && runtimeRuleId(entry.card) === '53'
          && controllerOf(entry.card) !== player
          && !entry.card.statuses?.includes('EFFECTS_SUPPRESSED')
        );
        if(colomboRestricted && tributes.some(entry=>entry.z !== destination.z)) continue;
        if(!consolidationPlacementCheck(state, card, player, destination, tributes.map(entry=>entry.card.iid)).ok) continue;
        // Placement legality is independent of whether an auto-activated
        // effect currently has a legal target. The card is consolidated first;
        // an unavailable optional/activate effect then cleanly fizzles, exactly
        // as it does in the shipping single-player flow.
        commands.push({
          type:'CONSOLIDATE_CARD',
          payload:{
            cardIid:card.iid,
            tributeIids:tributes.map(entry=>entry.card.iid),
            destination:{z:destination.z, r:destination.r, c:destination.c}
          }
        });
        const permission = state.statuses.some(status=>
          status?.type === 'FACE_DOWN_CONSOLIDATION_PERMISSION'
          && Number(status.playerIndex) === player
          && (status.zone == null || Number(status.zone) === destination.z)
          && Number(status.remaining || 0) > 0
        );
        if(permission||['102','104','105','107'].includes(String(card.id||''))){
          commands.push({
            type:'CONSOLIDATE_CARD',
            payload:{
              cardIid:card.iid,
              tributeIids:tributes.map(entry=>entry.card.iid),
              destination:{z:destination.z, r:destination.r, c:destination.c},
              faceDown:true
            }
          });
        }
      }
    }
  }
  if(armyCard)return commands;
  for(const entry of state.board.flatMap((zone, z)=>
    zone.flatMap((row, r)=>row.map((card, c)=>card ? {card, z, r, c} : null).filter(Boolean))
  )){
    if(controllerOf(entry.card) !== player){
      if(String(entry.card.id) === '62' && rowOwner(state, entry.z, entry.r) === player
        && !zoeFieldLeaveLock(state,entry)
        && (isEffectSourceSuppressed(state, entry) || discardableHandIids(state,player).length >= 2)){
        commands.push({type:'DISCARD_CARD', payload:{targetIid:entry.card.iid, reason:'CLEAR_BERKELEY'}});
      }
      continue;
    }
    // Single-player parity: during the active main phase a player may manually
    // discard any controlled board card except immutable ALPINE Infantry.
    if(String(entry.card.id || '') !== '76' &&
      !zoeFieldLeaveLock(state,entry)){
      commands.push({
        type:'DISCARD_CARD',
        payload:{targetIid:entry.card.iid, sourceIid:entry.card.iid, reason:'MANUAL_DISCARD'}
      });
    }
    if(entry.card.faceDown === true){
      commands.push({type:'FLIP_CARD', payload:{cardIid:entry.card.iid}});
    }
    const rule = ruleForCard(entry.card, state);
    const hiddenWhenSet = entry.card.faceDown === true && !entry.card.counters?.whenSetResolved && rule?.timings?.includes('WHEN_SET');
    const deferredPicker = (state.deferredPickerEffects || []).some(item=>item.turn === state.turn
      && item.controller === player && item.frame.sourceIid === entry.card.iid);
    if(deferredPicker && !isEffectSourceSuppressed(state, entry)
      && !zoneActionBlock(state, player, entry.z) && supporterActivationAvailable(state, entry.card, player, true)){
      commands.push({type:'ACTIVATE_EFFECT', cardId:runtimeRuleId(entry.card), manualOnly:true,
        deferredPicker:true, payload:{sourceIid:entry.card.iid}});
    }
    if(!deferredPicker && (rule?.timings?.includes('ACTIVATE') || hiddenWhenSet)
      && rule.program
      && !isEffectSourceSuppressed(state, entry)
      && !zoneActionBlock(state, player, entry.z)
      && (runtimeRuleId(entry.card)!=='134' || (!entry.card.faceDown && Number(entry.card.counters?.gatchaCounters||0)>=2))
      && (runtimeRuleId(entry.card)!=='bh01' || Number(entry.card.counters?.braveHorizonsCounters||0)>=2)
      && (runtimeRuleId(entry.card)!=='36' || Number(entry.card.counters?.deterranceCounters||0)>=1)
      && (runtimeRuleId(entry.card)!=='86' || (Number(entry.card.counters?.boleslawCounters||0)>=2
          && !!state.successfulWhenSetHistory?.length))
        && (runtimeRuleId(entry.card)!=='103' || (Number(entry.card.counters?.santiagoSupporterCounters||0)>=2
          && eligibleBoardTargets(state,{sourceIid:entry.card.iid,controller:player},
            {controller:true,santiagoUnused:true}).length>0))
      && (runtimeRuleId(entry.card)!=='121' || Number(entry.card.counters?.infernoCounters||0)>=1)){
      const wodnyExtra=Number(rule.maxUses || 0)>1 && state.landscapeId==='igb18' ? 1 : 0;
      if(!rule.maxUses || Number(entry.card.counters?.effectUses || 0) < Number(rule.maxUses)+wodnyExtra){
        if(runtimeRuleId(entry.card)==='128' && state.statuses.some(status=>status.type==='PAMPERED_KITTY'
          && Number(status.playerIndex)===player && Number(status.remainingOwnerTurns)>0)) continue;
        if(rule.oncePerTurn && Number(entry.card.counters?.lastEffectTurn) === state.turn) continue;
        if(rule.blockedWhileStatus && entry.card.statuses?.includes(rule.blockedWhileStatus)) continue;
        if(!supporterActivationAvailable(state, entry.card, player)) continue;
        if(!openingChoiceAvailable(state, entry.card, player, hiddenWhenSet ? 'WHEN_SET' : 'ACTIVATE', true)) continue;
        commands.push({
          type:'ACTIVATE_EFFECT',
          cardId:runtimeRuleId(entry.card),
          manualOnly:rule.manualOnly === true,
          payload:{sourceIid:entry.card.iid}
        });
      }
    }
    if(zoeFieldLeaveLock(state,entry) || entry.card.cantBeMoved || entry.card.statuses?.includes('CANNOT_MOVE')) continue;
    const movementGrant = movementGrantFor(state, entry.card.iid);
    if(movementGrant){
      if(availableMovementGrant(state, entry, player)){
        const safeRow = player === 0 ? 2 : 0;
        for(const destination of openBoardDestinations(state, candidate=>
          Math.abs(Number(candidate.z) - Number(entry.z)) === 1
          && [1, safeRow].includes(Number(candidate.r))
        )){
          commands.push({type:'MOVE_CARD', payload:{cardIid:entry.card.iid, destination}});
        }
      }
    }else{
      if(rule?.customCommand === 'MOVE_AND_DRAW'
        && !isEffectSourceSuppressed(state,entry)
        && Number(entry.card.counters?.lastMoveTurn) !== state.turn){
        for(const destination of openBoardDestinations(state)){
          commands.push({type:'MOVE_CARD', payload:{cardIid:entry.card.iid, destination}});
        }
      }
      if(rule?.customCommand === 'EXPEDITIONARY_MOVE'
        && !isEffectSourceSuppressed(state,entry)
        && Number(entry.card.counters?.lastMoveTurn) !== state.turn){
        for(const destination of openBoardDestinations(state, candidate=>{
          const owner = rowOwner(state, candidate.z, candidate.r);
          return owner === -1 || owner === player;
        })){
          commands.push({type:'MOVE_CARD', payload:{cardIid:entry.card.iid, destination}});
        }
      }
      if(state.landscapeId === 'igb7'
        && String(entry.card.affiliation || '') === 'eventide'
        && Number(entry.card.counters?.landscapeMoveTurn) !== state.turn
        && Number(entry.card.counters?.lastMoveTurn) !== state.turn){
        for(const destination of openBoardDestinations(state)){
          commands.push({type:'MOVE_CARD', payload:{cardIid:entry.card.iid, destination}});
        }
      }
    }
  }
  if(state.landscapeId==='igb21' && !state.landscapeState.oncePerGameUses[player]){
    commands.push(...whiteboardOptions(state,player));
  }
  if(state.landscapeId === 'igb16'){
    const handIids = discardableHandIids(state,player);
    const targets = boardEntries(state).filter(entry=>
      controllerOf(entry.card) === player && !isEffectImmutable(entry.card)
    );
    for(const discardIid of handIids){
      for(const target of targets){
        commands.push({
          type:'ACTIVATE_LANDSCAPE',
          payload:{discardIids:[discardIid], targetIid:target.card.iid}
        });
      }
    }
  }
  if(state.landscapeId === 'igb17'
    && Number(state.landscapeState.oncePerGameUses[player] || 0) < 1){
    const copyableIds = new Set(['10', '11', '15', '19', '23', '34', '57', '77', '106', '130', 'bh02', 'bh07', 'bh08', 'bh11']);
    const sources = boardEntries(state).filter(entry=>
      controllerOf(entry.card) === player
      && (entry.card.counters?.bh14OriginalType || entry.card.type) === 'Coordinator'
      && !isEffectImmutable(entry.card)
      && entry.card.counters?.whisperLandscapeToken !== true
      && copyableIds.has(runtimeRuleId(entry.card))
    );
    for(const source of sources){
      commands.push({type:'ACTIVATE_LANDSCAPE',payload:{sourceIid:source.card.iid}});
    }
  }
  commands.push({type:'END_TURN', payload:{}});
  commands.push({type:'CONCEDE', payload:{}});
  return commands;
}
