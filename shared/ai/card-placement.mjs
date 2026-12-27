import {eligibleBoardTargets} from '../engine/prompts.mjs';
import {placementPreview} from '../engine/legal-commands.mjs';
import {cardRule} from '../engine/cards/registry.mjs';
import {adjacencyBonusMultiplier,effectiveCardType,isEffectImmutable,isEffectSourceSuppressed,runtimeRuleId} from '../engine/modifiers.mjs';
import {controllerOf,squareStatuses} from '../engine/selectors.mjs';

export function createPlacementPrior(state,player,entries){
  const kings=entries.filter(e=>runtimeRuleId(e.card)==='bh12' && controllerOf(e.card)===player
    && !e.card.faceDown && e.card.contributesAuras!==false && !isEffectSourceSuppressed(state,e));
  const blessing=state.pendingPrompt?.type==='BOARD_DESTINATION' &&
    kings.some(e=>e.card.iid===state.pendingPrompt.sourceIid);
  const adjacent=(e,d)=>e.z===d.z && Math.abs(e.r-d.r)+Math.abs(e.c-d.c)===1;
  const gardens=entries.filter(e=>controllerOf(e.card)!==player && runtimeRuleId(e.card)==='136'
    && !e.card.faceDown && e.card.contributesAuras!==false && !isEffectSourceSuppressed(state,e))
    .map(e=>{
      const zone=entries.filter(t=>t.z===e.z);
      const targets=zone.filter(t=>controllerOf(t.card)!==player).length;
      const size=state.board[e.z].reduce((n,row)=>n+row.length,0);
      return {z:e.z,weight:Math.min(12,3*targets+6*(1-zone.length/size)),ids:new Set(zone.map(t=>t.card.iid))};
    });
  const engines=entries.filter(entry=>['109','130','15'].includes(runtimeRuleId(entry.card))
    && !entry.card.faceDown && !isEffectSourceSuppressed(state,entry));
  return (command,card)=>{
    const p=command.payload || {};
    if(blessing && command.type==='ANSWER_PROMPT' && p.destination){
      const {z,r,c}=p.destination, target=state.board[z][r][c];
      if(!target)return 0;
      return controllerOf(target)===player && !isEffectImmutable(target) ? 6*adjacencyBonusMultiplier(state,z,player) : -8;
    }
    if(!card || !p.destination || !['SET_CARD','CONSOLIDATE_CARD','SET_CARD_FROM_DECK'].includes(command.type))return 0;
    let score=card.id==='137' && state.turn<state.maxTurns && !state.statuses.some(s=>s.type==='TIME_STOP' && s.playerIndex!==player)?6:0;
    const z=p.destination.z;
    if(!p.faceDown){
      if(runtimeRuleId(card)==='bh12' && entries.some(e=>adjacent(e,p.destination) &&
        controllerOf(e.card)===player && !isEffectImmutable(e.card) && !p.tributeIids?.includes(e.card.iid))){
        score+=6*adjacencyBonusMultiplier(state,z,player);
      }
      if(kings.length && !isEffectImmutable(card)){
        for(const status of squareStatuses(state,p.destination,'FLOWER_KING_BLESSED')){
          if(kings.some(e=>e.card.iid===status.sourceIid && adjacent(e,p.destination) && !p.tributeIids?.includes(e.card.iid))){
            score+=6*adjacencyBonusMultiplier(state,z,player);
          }
        }
      }
    }
    // The holder pays on their next draw, two side-turns from now.
    if(card.id==='parakeettoken' && state.turn+2<=state.maxTurns)score+=9;
    if(command.type==='CONSOLIDATE_CARD' && entries.some(e=>e.z===z && e.card.id==='138' && controllerOf(e.card)===player
      && !e.card.faceDown && !isEffectSourceSuppressed(state,e) && !p.tributeIids?.includes(e.card.iid)))score+=5;
    // Leaving an empty square behind also restores Fate to every beneficiary.
    for(const garden of gardens){
      const filled=Number(z===garden.z)-(p.tributeIids||[]).filter(id=>garden.ids.has(id)).length;
      score+=filled*garden.weight;
    }
    for(const {card:source,z:sourceZone} of engines){
      if((p.tributeIids || []).includes(source.iid))continue;
      const id=runtimeRuleId(source),ally=controllerOf(source)===player;
      if(sourceZone!==z && !(id!=='109' && source.counters?.whisperLandscapeToken))continue;
      if(id==='109' && !ally && command.type!=='CONSOLIDATE_CARD' && effectiveCardType(state,card)==='Supporter')score-=3.5;
      if(id==='15' && ally && effectiveCardType(state,card)==='Coordinator')score+=2;
      if(id==='130' && ally && card.affiliation &&
        [source.counters?.elementalAffiliationA,source.counters?.elementalAffiliationB].includes(card.affiliation))score+=3;
    }
    const rule=cardRule(runtimeRuleId(card),state),program=rule?.program;
    if(p.faceDown || !rule?.timings?.includes('WHEN_SET') || program?.[0]?.kind!=='SELECT_BOARD')return score;
    const after=placementPreview(state,player,card,p.destination,p.tributeIids).state;
    const targets=eligibleBoardTargets(after,{controller:player,sourceIid:card.iid,program,instructionIndex:0},program[0].filter);
    const op=program[1]?.operation;
    const wanted=targets.filter(iid=>{
      if(op?.type!=='MODIFY_FATE')return true;
      const body=iid===card.iid?card:entries.find(e=>e.card.iid===iid)?.card;
      return (controllerOf(body)===player)===(Number(op.amount || 0)>=0);
    });
    return score+(wanted.length?Math.min(6,wanted.length*3):-6);
  };
}
