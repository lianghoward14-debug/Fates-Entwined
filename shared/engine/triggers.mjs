import {landscapeRule} from './landscapes/registry.mjs';
import {boardEntries, controllerOf, findCard} from './selectors.mjs';
import {zoneScore} from './scoring.mjs';
import {collectAnneNewPath} from './cards/anne-new-path.mjs';
import {cardRule} from './cards/registry.mjs';
import {
  canTarget,
  adjustedTriggeredFateHistoryGain,
  coordinatorAuraPotencyBoost,
  effectiveCardType,
  effectiveFate,
  isEffectImmutable,
  isEffectSourceSuppressed,
  runtimeRuleId
} from './modifiers.mjs';

function collectRiveraArrivalBonuses(state, event, operations){
  if(!['CARD_SET', 'AFFILIATION_CHANGED'].includes(String(event.type || ''))) return;
  const placed = boardEntries(state).find(entry=>String(entry.card.iid) === String(event.cardIid));
  if(!placed
    || String(placed.card.id || '') === '51'
    || effectiveCardType(state, placed.card) === 'Supporter'
    || effectiveCardType(state, placed.card) === 'Counter'
    || isEffectImmutable(placed.card)){
    return;
  }
  const playerIndex = controllerOf(placed.card);
  for(const status of state.statuses.filter(item=>
    item?.type === 'RIVERA_AFFILIATION_BONUS'
    && Number(item.playerIndex) === playerIndex
    && Number(item.remainingOwnerTurns || 0) > 0
    && String(item.affiliation || '') === String(placed.card.affiliation || '')
  )){
    const marker = `RIVERA_BONUS:${status.statusId}`;
    if(placed.card.statuses?.includes(marker)) continue;
    operations.push({
      type:'CREATE_STATUS',
      targetIid:placed.card.iid,
      status:marker,
      sourceIid:status.sourceIid
    });
    operations.push({
      type:'MODIFY_FATE',
      targetIid:placed.card.iid,
      amount:Number(status.value || 4) || 4,
      sourceIid:status.sourceIid,
      sourceController:playerIndex,
      reason:'RIVERA_AFFILIATION_BONUS',
      bypassReaction:true
    });
  }
}

export function collectTriggeredOperations(state, event){
  const operations = collectAnneNewPath(state, event);
  if(event.type==='CARD_SET'){
    const placed=boardEntries(state).find(entry=>String(entry.card.iid)===String(event.cardIid));
    if(placed && ['Dauntless','Coordinator'].includes(placed.card.type)){
      for(const source of boardEntries(state)){
        if(runtimeRuleId(source.card)!=='134' || source.card.faceDown || source.card===placed.card
          || controllerOf(source.card)!==Number(event.playerIndex) || isEffectSourceSuppressed(state,source)
          || (state.fourPlayer && source.card.seatId!==placed.card.seatId)) continue;
        operations.push({type:'SET_CARD_COUNTER',targetIid:source.card.iid,sourceIid:source.card.iid,
          counterKey:'gatchaCounters',value:Number(source.card.counters?.gatchaCounters||0)+1});
      }
    }
    const counterKey=placed && cardRule(runtimeRuleId(placed.card),state)?.counterResourceKey;
    if(counterKey && !placed.card.counters?.wodnyCounterFirstSetChecked){
      operations.push({type:'SET_CARD_COUNTER',targetIid:placed.card.iid,
        counterKey:'wodnyCounterFirstSetChecked',value:true,sourceIid:'landscape:igb18'});
      if(state.landscapeId==='igb18') operations.push({type:'SET_CARD_COUNTER',targetIid:placed.card.iid,
        counterKey,value:Math.max(0,Number(placed.card.counters?.[counterKey])||0)+2,
        sourceIid:'landscape:igb18',reason:'WODNY_POTOK_INITIAL_COUNTERS'});
    }
  }
  collectRiveraArrivalBonuses(state, event, operations);
  if(event.type==='CARD_SET'){
    const placed=boardEntries(state).find(entry=>String(entry.card.iid)===String(event.cardIid));
    if(placed && String(placed.card.affiliation || placed.card.aff || '') === 'expanded_worlds'
      && !['Supporter','Counter'].includes(effectiveCardType(state, placed.card))){
      for(const boleslaw of boardEntries(state).filter(entry=>
        runtimeRuleId(entry.card) === '86' && entry.card.iid !== placed.card.iid
        && entry.z === placed.z && controllerOf(entry.card) === Number(event.playerIndex)
        && !isEffectSourceSuppressed(state, entry))){
        operations.push({type:'SET_CARD_COUNTER',targetIid:boleslaw.card.iid,
          counterKey:'boleslawCounters',value:Math.max(0,Number(boleslaw.card.counters?.boleslawCounters)||0)+1,
          sourceIid:boleslaw.card.iid,sourceController:Number(event.playerIndex),reason:'BOLESLAW_EXPANDED_WORLDS_SET'});
      }
    }
    if(placed)for(const source of boardEntries(state)){
      if((source.z!==placed.z && source.card.counters?.whisperLandscapeToken!==true) || runtimeRuleId(source.card)!=='130'
        || controllerOf(source.card)!==controllerOf(placed.card)
        || isEffectSourceSuppressed(state,source))continue;
      const declared=[source.card.counters?.elementalAffiliationA,source.card.counters?.elementalAffiliationB].map(String);
      if(!declared.includes(String(placed.card.affiliation||'')))continue;
      if(declared.includes('eventide')) operations.push({type:'SET_CARD_COUNTER',targetIid:source.card.iid,
        counterKey:'triggeredFateHistoryTotal',value:Math.max(0,Number(source.card.counters?.triggeredFateHistoryTotal)||0)+1,
        sourceIid:source.card.iid});
      for(const target of boardEntries(state).filter(entry=>
        controllerOf(entry.card)===controllerOf(source.card)
        && (entry.z===source.z || source.card.counters?.whisperLandscapeToken===true))){
        if(!canTarget(state,source.card,target.card,{type:'MODIFY_FATE',sourceController:controllerOf(source.card),
          sourceIid:source.card.iid,targetIid:target.card.iid}).ok)continue;
        operations.push({type:'MODIFY_FATE',targetIid:target.card.iid,amount:1,sourceIid:source.card.iid,
          sourceController:controllerOf(source.card),reason:'ELEMENTAL_MASTERY',bypassReaction:true});
      }
    }
  }
  if(event.type === 'CARD_SET'){
    const placed = boardEntries(state).find(entry=>String(entry.card.iid) === String(event.cardIid));
    if(placed && !isEffectImmutable(placed.card)){
      for(const anicka of boardEntries(state).filter(entry=>
        entry.z === placed.z
        && placed.r >= 3
        && state.geometry.playableExtraSquares.some(square=>square.z===placed.z&&square.r===placed.r&&square.owner===Number(event.playerIndex)&&square.sourceIid===entry.card.iid)
        && runtimeRuleId(entry.card) === '02'
        && controllerOf(entry.card) === Number(event.playerIndex)
        && String(entry.card.iid) !== String(placed.card.iid)
        && !isEffectSourceSuppressed(state, entry)
      )){
        operations.push({
          type:'MODIFY_FATE',
          targetIid:placed.card.iid,
          amount:4,
          sourceIid:anicka.card.iid,
          sourceController:Number(event.playerIndex),
          reason:'STARLIT_PATH',
          bypassReaction:true
        });
      }
    }
  }
  if(event.type === 'CARD_SET' && state.landscapeId === 'igb5'){
    const placed = boardEntries(state).find(entry=>String(entry.card.iid) === String(event.cardIid));
    const totals = [0, 1].map(playerIndex=>boardEntries(state)
      .filter(entry=>controllerOf(entry.card) === playerIndex)
      .reduce((sum, entry)=>sum + effectiveFate(state, entry), 0));
    const leader = totals[0] === totals[1] ? -1 : (totals[0] > totals[1] ? 0 : 1);
    if(placed
      && controllerOf(placed.card) === leader
      && !isEffectImmutable(placed.card)
      && !placed.card.statuses?.includes('LANDSCAPE_BONUS:igb5')){
      operations.push({
        type:'CREATE_STATUS',
        targetIid:placed.card.iid,
        status:'LANDSCAPE_BONUS:igb5',
        sourceIid:'landscape:igb5'
      });
      operations.push({
        type:'MODIFY_FATE',
        targetIid:placed.card.iid,
        amount:2,
        sourceIid:'landscape:igb5',
        sourceController:Number(event.playerIndex),
        reason:'LANDSCAPE_IGB5_SET_BONUS',
        bypassReaction:true
      });
    }
  }
  if(['CARD_DISCARDED', 'CARD_TRANSFERRED'].includes(String(event.type || ''))){
    const previousZone = event.type === 'CARD_DISCARDED' ? event.previousZone : event.from;
    if(previousZone === 'board'){
      const departed = state.players.flatMap(player=>[
        ...player.deck,
        ...player.hand,
        ...player.discard
      ]).find(card=>String(card.iid) === String(event.cardIid));
      for(const marker of departed?.statuses || []){
        if(!String(marker).startsWith('VIGILANTES_MARK:')) continue;
        const encoded = String(marker).slice('VIGILANTES_MARK:'.length);
        const separator = encoded.lastIndexOf(':');
        const sourceIid = encoded.slice(0, separator);
        const sourceController = Number(encoded.slice(separator + 1));
        if(separator < 0 || ![0, 1].includes(sourceController)) continue;
        operations.push({
          type:'RANDOM_DISCARD_HAND',
          playerIndex:sourceController === 0 ? 1 : 0,
          sourceIid,
          sourceController,
          reason:'MARKED_FOR_DEATH',
          ...(state.fourPlayer && Number.isInteger(departed?.seatId)?{targetSeatId:departed.seatId}:{})
        });
      }
    }
  }
  if(event.type === 'CARD_DISCARDED'){
    const discarded = state.players.flatMap(player=>player.discard)
      .find(card=>String(card.iid) === String(event.cardIid));
    if(discarded && String(discarded.type || '') === 'Supporter'
      && String(event.reason || '') !== 'CONSOLIDATION_TRIBUTE'){
      for(const santiago of boardEntries(state).filter(entry=>
        runtimeRuleId(entry.card) === '103'
        && controllerOf(entry.card) === Number(event.previousZone === 'board' ? event.previousController : event.owner)
        && Number(entry.card.counters?.santiagoCounterGainTurn) !== Number(state.turn)
        && !isEffectSourceSuppressed(state,entry))){
        operations.push({type:'SET_CARD_COUNTER',targetIid:santiago.card.iid,
          counterKey:'santiagoSupporterCounters',
          value:Math.max(0,Number(santiago.card.counters?.santiagoSupporterCounters)||0)+1,
          sourceIid:santiago.card.iid,sourceController:controllerOf(santiago.card),reason:'SANTIAGO_SUPPORTER_DISCARD'});
        operations.push({type:'SET_CARD_COUNTER',targetIid:santiago.card.iid,
          counterKey:'santiagoCounterGainTurn',value:Number(state.turn),
          sourceIid:santiago.card.iid,sourceController:controllerOf(santiago.card),reason:'SANTIAGO_GAIN_TURN'});
      }
    }
  }
  if(event.type === 'CARD_SET'){
    const placed = boardEntries(state).find(entry=>String(entry.card.iid) === String(event.cardIid));
    if(placed && event.consolidated !== true && effectiveCardType(state, placed.card) === 'Supporter'){
      for(const source of boardEntries(state).filter(entry=>
        runtimeRuleId(entry.card) === '109' && entry.z === placed.z && !entry.card.faceDown
        && controllerOf(entry.card) !== controllerOf(placed.card)
        && !isEffectSourceSuppressed(state, entry)
      )){
        operations.push({type:'ROLL_FATE_DIE',targetIid:source.card.iid,
          sourceIid:source.card.iid,sourceController:controllerOf(source.card),
          semanticSourceCardId:'109',reason:'DON_JULIO_SUPPORTER_SET',bypassReaction:true});
      }
      for(const status of state.statuses.filter(item=>
        item?.type === 'CONSOLIDATION_FATE_BONUS'
        && Number(item.playerIndex) === Number(event.playerIndex)
      )){
        operations.push({
          type:'REMOVE_MATCH_STATUS',
          statusId:status.statusId,
          reason:'SUPPORTER_SET'
        });
      }
    }
    if(placed
      && effectiveCardType(state, placed.card) === 'Coordinator'){
      const playerIndex = controllerOf(placed.card);
      for(const source of boardEntries(state).filter(entry=>
        (entry.z === placed.z || entry.card.counters?.whisperLandscapeToken === true)
        && runtimeRuleId(entry.card) === '15'
        && controllerOf(entry.card) === playerIndex
        && !isEffectSourceSuppressed(state, entry)
      )){
        const amount = 1 + coordinatorAuraPotencyBoost(state, source);
        operations.push({
          type:'SET_CARD_COUNTER', targetIid:source.card.iid,
          counterKey:'triggeredFateHistoryTotal',
          value:Math.max(0, Number(source.card.counters?.triggeredFateHistoryTotal) || 0) + adjustedTriggeredFateHistoryGain(state,source,amount),
          sourceIid:source.card.iid, sourceController:playerIndex
        });
        for(const target of boardEntries(state).filter(entry=>
          (entry.z === source.z || source.card.counters?.whisperLandscapeToken === true)
          && controllerOf(entry.card) === playerIndex
          && !isEffectImmutable(entry.card)
        )){
          operations.push({
            type:'MODIFY_FATE',
            targetIid:target.card.iid,
            amount,
            sourceIid:source.card.iid,
            sourceController:playerIndex,
            reason:'BLUE_DANUBE_WALTZ',
            bypassReaction:true
          });
        }
      }
    }
  }
  if(event.type === 'EFFECT_REACTED' && ['NEGATE', 'SUPPRESS'].includes(String(event.mode || ''))){
    const reactingPlayer = Number(event.playerIndex);
    const reactedSource = findCard(state, event.sourceIid)?.card;
    if(!reactedSource || controllerOf(reactedSource) === reactingPlayer) return operations;
    for(const source of boardEntries(state).filter(entry=>
      runtimeRuleId(entry.card) === 'bh08'
      && controllerOf(entry.card) === reactingPlayer
      && !isEffectSourceSuppressed(state, entry)
    )){
      const amount = 2 + coordinatorAuraPotencyBoost(state, source);
      operations.push({
        type:'SET_CARD_COUNTER', targetIid:source.card.iid,
        counterKey:'bh08ProcCount',
        value:Math.max(0, Number(source.card.counters?.bh08ProcCount) || 0) + 1,
        sourceIid:source.card.iid, sourceController:reactingPlayer
      });
      operations.push({
        type:'SET_CARD_COUNTER', targetIid:source.card.iid,
        counterKey:'triggeredFateHistoryTotal',
        value:Math.max(0, Number(source.card.counters?.triggeredFateHistoryTotal) || 0) + adjustedTriggeredFateHistoryGain(state,source,amount),
        sourceIid:source.card.iid, sourceController:reactingPlayer
      });
      for(const target of boardEntries(state).filter(entry=>
        (entry.z === source.z || source.card.counters?.whisperLandscapeToken === true)
        && controllerOf(entry.card) === reactingPlayer
        && !isEffectImmutable(entry.card)
      )){
        operations.push({
          type:'SET_CARD_COUNTER',
          targetIid:target.card.iid,
          counterKey:'wintertideTriggerCount',
          value:Math.max(0, Number(target.card.counters?.wintertideTriggerCount) || 0) + 1,
          sourceIid:target.card.iid,
          sourceController:Number(event.playerIndex)
        });
        operations.push({
          type:'MODIFY_FATE',
          targetIid:target.card.iid,
          amount,
          sourceIid:source.card.iid,
          sourceController:reactingPlayer,
          reason:'MISCHIEVOUS_ACTIVITIES',
          permanentFateGain:false,
          bypassReaction:true
        });
      }
    }
  }
  if(event.type === 'DRAW_EFFECT_ACTIVATED'){
    for(const joie of boardEntries(state).filter(entry=>
      runtimeRuleId(entry.card) === 'bh02' && controllerOf(entry.card) === Number(event.playerIndex) && !isEffectSourceSuppressed(state, entry)
    )){
      const amount = 1 + coordinatorAuraPotencyBoost(state, joie);
      operations.push({
        type:'SET_CARD_COUNTER', targetIid:joie.card.iid,
        counterKey:'triggeredFateHistoryTotal',
        value:Math.max(0, Number(joie.card.counters?.triggeredFateHistoryTotal) || 0) + adjustedTriggeredFateHistoryGain(state,joie,amount),
        sourceIid:joie.card.iid, sourceController:Number(event.playerIndex),
        semanticSourceCardId:'bh02'
      });
      operations.push({
        type:'SET_CARD_COUNTER', targetIid:joie.card.iid,
        counterKey:'joieProcCount',
        value:Math.max(0, Number(joie.card.counters?.joieProcCount) || 0) + 1,
        sourceIid:joie.card.iid, sourceController:Number(event.playerIndex),
        semanticSourceCardId:'bh02'
      });
      for(const target of boardEntries(state).filter(entry=>
        (entry.z === joie.z || joie.card.counters?.whisperLandscapeToken === true)
        && controllerOf(entry.card) === Number(event.playerIndex)
      )){
        const targetCheck = canTarget(state, joie.card, target.card, {
          type:'MODIFY_FATE',
          sourceIid:joie.card.iid,
          sourceController:Number(event.playerIndex),
          targetIid:target.card.iid
        });
        if(!targetCheck.ok) continue;
        operations.push({
          type:'MODIFY_FATE',
          targetIid:target.card.iid,
          amount,
          sourceIid:joie.card.iid,
          sourceController:Number(event.playerIndex),
          semanticSourceCardId:'bh02',
          reason:'JOIE_DRAW_EFFECT_BONUS',
          bypassReaction:true
        });
      }
    }
  }
  if(event.type === 'CARD_CONSOLIDATED'){
    for(const source of boardEntries(state)){
      if(controllerOf(source.card) !== Number(event.playerIndex)
        || String(source.card.iid) === String(event.cardIid)
        || runtimeRuleId(source.card) !== '110'
        || source.card.faceDown || isEffectSourceSuppressed(state, source)) continue;
      operations.push({type:'CREATE_TOKENS', tokenKind:'FISH', count:1,
        playerIndex:Number(event.playerIndex), sourceController:Number(event.playerIndex),
        sourceIid:source.card.iid, semanticSourceCardId:'110', reason:'FISHMONGER'});
    }
    const consolidated = boardEntries(state).find(entry=>
      String(entry.card.iid) === String(event.cardIid)
    );
    if(consolidated) for(const source of boardEntries(state)){
      if(source.z!==consolidated.z || source.card.iid===event.cardIid || runtimeRuleId(source.card)!=='138'
        || source.card.faceDown || controllerOf(source.card)!==Number(event.playerIndex)
        || (state.fourPlayer && source.card.seatId!==consolidated.card.seatId) || isEffectSourceSuppressed(state,source)) continue;
      operations.push({type:'CREATE_TOKENS',tokenKind:'PARAKEET',count:1,playerIndex:1-event.playerIndex,
        sourceController:Number(event.playerIndex),sourceIid:source.card.iid,semanticSourceCardId:'138',reason:'POKING_ATTACK'});
    }
    if(consolidated && !isEffectImmutable(consolidated.card)){
      const playerIndex = Number(event.playerIndex);
      const opponentIndex = playerIndex === 0 ? 1 : 0;
      const controllerTotal = [0, 1, 2].reduce((sum, z)=>sum + zoneScore(state, z, playerIndex), 0);
      const opponentTotal = [0, 1, 2].reduce((sum, z)=>sum + zoneScore(state, z, opponentIndex), 0);
      if(controllerTotal > opponentTotal){
        for(const sourceEntry of boardEntries(state).filter(entry=>
          controllerOf(entry.card) === playerIndex
          && String(entry.card.iid) !== String(event.cardIid)
          && runtimeRuleId(entry.card) === 'bh17'
          && !isEffectSourceSuppressed(state, entry)
        )){
          operations.push({
            type:'MODIFY_FATE',
            targetIid:event.cardIid,
            amount:4,
            sourceIid:sourceEntry.card.iid,
            semanticSourceCardId:'bh17',
            sourceController:playerIndex,
            permanentFateGain:true,
            reason:'CRUSHING_MOMENTUM',
            bypassReaction:true
          });
        }
      }
      if(state.landscapeId === 'igb3'
        && Number(state.landscapeState.targetZone) === Number(event.destination?.z)
        && state.turn < landscapeRule('igb3').beforeTurn
        && !consolidated.card.statuses?.includes('LANDSCAPE_BONUS:igb3')){
        operations.push({
          type:'CREATE_STATUS',
          targetIid:event.cardIid,
          status:'LANDSCAPE_BONUS:igb3',
          sourceIid:'landscape:igb3'
        });
        operations.push({
          type:'MODIFY_FATE',
          targetIid:event.cardIid,
          amount:landscapeRule('igb3').amount,
          sourceIid:'landscape:igb3',
          sourceController:Number(event.playerIndex),
          reason:'LANDSCAPE_IGB3_CONSOLIDATION_BONUS',
          bypassReaction:true
        });
      }
      if(runtimeRuleId(consolidated.card) === '87'){
        operations.push({
          type:'MODIFY_FATE', targetIid:event.cardIid, amount:3,
          sourceIid:event.cardIid, sourceController:Number(event.playerIndex),
          permanentFateGain:true, reason:'KVETKA_BALLAD_CONSOLIDATION', bypassReaction:true
        });
      }
      for(const status of state.statuses.filter(item=>
        item?.type === 'CONSOLIDATION_FATE_BONUS'
        && Number(item.playerIndex) === Number(event.playerIndex)
      )){
        const affectedIids = Array.isArray(status.affectedIids) ? status.affectedIids : (status.affectedIids = []);
        const affectedIid = String(event.cardIid || '');
        if(affectedIid && !affectedIids.some(iid=>String(iid) === affectedIid)) affectedIids.push(affectedIid);
        operations.push({
          type:'MODIFY_FATE',
          targetIid:event.cardIid,
          amount:Number(status.value || 0) || 0,
          sourceIid:status.sourceIid,
          sourceController:Number(event.playerIndex),
          permanentFateGain:true,
          reason:'KVETKA_BALLAD_CONSOLIDATION',
          bypassReaction:true
        });
      }
    }
    for(const entry of boardEntries(state)){
      if(entry.z !== Number(event.destination?.z)) continue;
      if(runtimeRuleId(entry.card) !== '36') continue;
      if(controllerOf(entry.card) === Number(event.playerIndex)) continue;
      if(isEffectSourceSuppressed(state, entry)) continue;
      operations.push({type:'SET_CARD_COUNTER',targetIid:entry.card.iid,counterKey:'deterranceCounters',
        value:Math.max(0,Number(entry.card.counters?.deterranceCounters)||0)+1,
        sourceIid:entry.card.iid,reason:'MARIE_DETERRANCE_COUNTER'});
    }
  }
  if(event.type === 'TURN_STARTED'){
    const stopped=event.timeStopped===true;
    for(const entry of boardEntries(state).filter(item=>runtimeRuleId(item.card)==='106')){
      if(stopped && controllerOf(entry.card)===event.playerIndex)continue;
      const turns = Math.max(0, Number(entry.card.counters?.joseFieldTurns) || 0) + 1;
      operations.push({type:'SET_CARD_COUNTER',targetIid:entry.card.iid,counterKey:'joseFieldTurns',value:turns,sourceIid:entry.card.iid});
      if(!entry.card.faceDown && !isEffectSourceSuppressed(state,entry)) operations.push({type:'MODIFY_MORALE',playerIndex:controllerOf(entry.card),amount:-5,sourceIid:entry.card.iid,sourceController:controllerOf(entry.card),semanticSourceCardId:'106',reason:'JOSE_LONG_GAME_COST'});
    }
    if(!stopped)for(const entry of boardEntries(state).filter(item=>runtimeRuleId(item.card)==='65'&&controllerOf(item.card)===Number(event.playerIndex)&&!isEffectSourceSuppressed(state,item))){
      operations.push({type:'MODIFY_MORALE',playerIndex:1-Number(event.playerIndex),amount:-3,sourceIid:entry.card.iid,sourceController:Number(event.playerIndex),semanticSourceCardId:'65',reason:'WEST_CARIBBEA_MARINES'});
    }
    if(!stopped && state.landscapeId === 'igb15'){
      for(const entry of boardEntries(state).filter(item=>
        runtimeRuleId(item.card) === '100'
        && controllerOf(item.card) === Number(event.playerIndex)
        && !isEffectSourceSuppressed(state, item)
        && !isEffectImmutable(item.card)
      )){
        operations.push({
          type:'MODIFY_FATE',
          targetIid:entry.card.iid,
          amount:2,
          sourceIid:entry.card.iid,
          sourceController:Number(event.playerIndex),
          reason:'WINTERTIDE',
          bypassReaction:true
        });
      }
    }

  }
  if(event.type === 'EFFECT_ACTIVATED' && state.gameSettings?.pressureCardReworks === true){
    const source=findCard(state,event.sourceIid);
    if(source?.card&&effectiveCardType(state,source.card)==='Initiator'){
      const playerIndex=controllerOf(source.card);
    }
  }
  if(event.type === 'DRAW_PHASE_COMPLETED'){
    // Phil starts counting only once a Draw phase occurs after he entered the
    // field.  `fieldEnteredTurn` is canonical state, so this works identically
    // for local single-player sessions and authoritative multiplayer rooms.
    const drawTurn = Number(event.turn ?? state.turn);
    if(drawTurn>=14)for(const entry of boardEntries(state).filter(item=>
      runtimeRuleId(item.card)==='95' && controllerOf(item.card)===Number(event.playerIndex) && !isEffectSourceSuppressed(state,item)
    ))operations.push({type:'MODIFY_FATE',targetIid:entry.card.iid,amount:1,
      sourceIid:entry.card.iid,sourceController:Number(event.playerIndex),
      reason:'THOUSAND_YEAR_SORROW',bypassReaction:true});
    for(const entry of boardEntries(state).filter(item=>
      runtimeRuleId(item.card) === '46'
      && controllerOf(item.card) === Number(event.playerIndex)
      && !isEffectSourceSuppressed(state, item)
      && (!Number.isFinite(Number(item.card.counters?.fieldEnteredTurn))
        || Number(item.card.counters.fieldEnteredTurn) < drawTurn)
    )){
      operations.push({
        type:'MODIFY_FATE',
        targetIid:entry.card.iid,
        amount:3,
        sourceIid:entry.card.iid,
        sourceController:Number(event.playerIndex),
        reason:'MONARCHIST_MANIFESTO',
        bypassReaction:true
      });
    }
  }
  if(state.fourPlayer){
    const actorCard=findCard(state,event.cardIid||event.sourceIid)?.card;
    const actorSeat=actorCard?.seatId??state.fourPlayer.actorSeat;
    return operations.filter(op=>{
      const source=findCard(state,op.sourceIid)?.card;
      return !source || controllerOf(source)!==Number(event.playerIndex) || source.seatId==null || source.seatId===actorSeat;
    });
  }
  return operations;
}
