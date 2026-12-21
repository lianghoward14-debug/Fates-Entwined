import {eligibleBoardTargets} from '../engine/prompts.mjs';
import {canChargeSantiago} from './counter-improvisors.mjs';
import {filterRevolutionTargets} from './revolution-heuristics.mjs';
import {cardRule} from '../engine/cards/registry.mjs';
import {filterLakesMomentum} from './lakes-momentum-heuristics.mjs';
import {filterEndlessSeaTiming} from './endless-sea-heuristics.mjs';
import {legalCommandTemplates} from '../engine/legal-commands.mjs';
import {boardEntries,controllerOf} from '../engine/selectors.mjs';
import {filterComboPlan} from './combo-plan.mjs';
import {filterArchiveExpansionTargets} from './archive-expansion-heuristics.mjs';
import {effectiveFate,isEffectImmutable,canUseAsConsolidationTribute,effectiveConsolidationCost,isEffectSourceSuppressed,runtimeRuleId} from '../engine/modifiers.mjs';
// Strategic restrictions belong to the AI, not the game's legal rules.
export function filterAiTargets(commands,state,player){
  const reaction=state.pendingPrompt;
  if(reaction?.type==='BOARD_TARGET' && reaction.playerIndex===player){
    const entries=boardEntries(state);
    const source=entries.find(e=>e.card.iid===reaction.sourceIid);
    if(source && runtimeRuleId(source.card)==='93'){
      const useful=new Set(entries.filter(e=>controllerOf(e.card)!==player && effectiveFate(state,e)>0).map(e=>e.card.iid));
      const hits=commands.filter(c=>c.type==='ANSWER_PROMPT' && useful.has(c.payload?.targetIid||c.payload?.selectedIid||c.payload?.selectedIids?.[0]));
      if(hits.length)return hits;
    }
  }
  if(reaction?.type==='REACTION' && Number(reaction.playerIndex)===Number(player)){
    const source=boardEntries(state).find(entry=>entry.card.iid===reaction.sourceIid)?.card;
    if(reaction.hiddenSource===true || source?.faceDown===true){
      return commands.filter(command=>command.type==='ANSWER_PROMPT' && command.payload?.choice==='DECLINE');
    }
  }
  if(!state.pendingPrompt && !state.pendingHandLimit){
    const entries=boardEntries(state);
    // A cancelled Apparition can otherwise alternate with another copy forever.
    // The initial optional prompt still resolves normally.
    const hand=state.players[player].hand;
    const blockedReset=hand.some(isEffectImmutable);
    commands=commands.filter(cmd=>{
      if(cmd.payload?.reason==='CLEAR_BERKELEY' && blockedReset){
        const target=entries.find(e=>e.card.iid===cmd.payload.targetIid);
        if(target && !isEffectSourceSuppressed(state,target) && hand.filter(c=>!isEffectImmutable(c)).length<2)return false;
      }
      if(cmd.type==='ACTIVATE_EFFECT'){
        const source=entries.find(e=>e.card.iid===cmd.payload?.sourceIid);
        if(source && runtimeRuleId(source.card)==='38'){
          const frame={sourceIid:source.card.iid,controller:player,program:cardRule('38',state).program,instructionIndex:0};
          const eligible=eligibleBoardTargets(state,frame,frame.program[0].filter);
          if(!entries.some(e=>e!==source && eligible.includes(e.card.iid) && effectiveFate(state,e)<4))return false;
        }
      }
      if(cmd.deferredPicker){
        if(cmd.cardId==='80')return false;
        // Two declined snowballs can otherwise keep reopening one another.
        if(cmd.cardId==='93'){
          const frame=state.deferredPickerEffects?.find(item=>item.frame.sourceIid===cmd.payload.sourceIid)?.frame;
          const step=frame?.program?.[frame.instructionIndex];
          if(step?.kind==='SELECT_BOARD'){
            const eligible=eligibleBoardTargets(state,frame,step.filter);
            return entries.some(e=>eligible.includes(e.card.iid) && effectiveFate(state,e)>0);
          }
        }
        const frame=state.deferredPickerEffects?.find(item=>item.controller===player && item.frame.sourceIid===cmd.payload.sourceIid)?.frame;
        const step=frame?.program?.[frame.instructionIndex];
        if(step?.kind==='SELECT_BOARD' && eligibleBoardTargets(state,frame,step.filter).length<Math.max(1,step.min??1))return false;
      }
      if(blockedReset && ['SET_CARD','CONSOLIDATE_CARD','SET_CARD_FROM_DECK'].includes(cmd.type)){
        const source=hand.find(c=>c.iid===cmd.payload?.cardIid);
        if(source && runtimeRuleId(source)==='108')return false;
      }
      return true;
    });
    // After declining a picker, wait for a change before reconsidering it.
    // Keep this policy out of human legal actions.
    // A retry and its cancellation consume two revisions. Skip the entire
    // uninterrupted chain, otherwise two failed choices can alternate forever.
    if(state.deferredPickerEffects?.length && commands.some(c=>c.type==='END_TURN')){
      const declined=new Map(state.deferredPickerEffects.filter(item=>item.controller===player)
        .map(item=>[item.deferredRevision,item.frame.sourceIid]));
      const skip=new Set();
      for(let rev=state.revision;declined.has(rev);rev-=2)skip.add(declined.get(rev));
      commands=commands.filter(c=>!c.deferredPicker || !skip.has(c.payload.sourceIid));
    }
    // A cancelled optional wound remains activatable. Do not reopen an
    // empty picker before the next action has a chance to change the zone.
    if(state.campaign?.bossDeckId && player===1){
      const owner=state.players[player];
      const preserveDeck=owner.deck.length>6 && owner.hand.length>1;
      commands=commands.filter(cmd=>{
        if(preserveDeck && cmd.type==='CONSOLIDATE_CARD' && owner.hand.some(c=>c.iid===cmd.payload?.cardIid && c.id==='108'))return false;
        if(cmd.type!=='ACTIVATE_EFFECT')return true;
        const e=entries.find(t=>t.card.iid===cmd.payload?.sourceIid);
        return !e || runtimeRuleId(e.card)!=='31' || entries.some(t=>t.z===e.z && controllerOf(t.card)!==player);
      });
    }
    // Automatic face-up effects settle before any strategic action. Returning
    // the first in board order also prevents search from optimizing their order.
    const automatic=commands.find(command=>{
      if(command.type!=='ACTIVATE_EFFECT' || command.manualOnly===true)return false;
      const entry=entries.find(e=>e.card.iid===command.payload?.sourceIid);
      return entry && controllerOf(entry.card)===player && !entry.card.faceDown
        && cardRule(runtimeRuleId(entry.card),state)?.manualOnly!==true;
    });
    if(automatic)return [automatic];
    const chargeSantiago=canChargeSantiago(state,player,entries);
    commands=commands.filter(command=>{
      if(command.type!=='DISCARD_CARD' || command.payload?.reason!=='MANUAL_DISCARD')return true;
      const e=entries.find(e=>e.card.iid===(command.payload.targetIid || command.payload.sourceIid));
      if(!e)return false;
      if(chargeSantiago && e.card.type==='Supporter' && controllerOf(e.card)===player)return true;
      // Free destruction is not development. Require a concrete replacement
      // route in this square; never clear an ordinary body in an open zone.
      if(state.board[e.z].some((row,r)=>row.some(c=>!c) && (r===1 || (player===0?r===2:r===0))))return false;
      const board=state.board.map(zone=>zone.map(row=>row.slice()));board[e.z][e.r][e.c]=null;
      const after={...state,board};
      return legalCommandTemplates(after,player).some(c=>['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD','SET_ADAPTIVE_TOKEN'].includes(c.type)
        && c.payload?.destination?.z===e.z && c.payload.destination.r===e.r && c.payload.destination.c===e.c);
    });
  }
  commands=filterRevolutionTargets(commands,state,player);
  commands=filterLakesMomentum(commands,state,player);
  commands=filterEndlessSeaTiming(commands,state,player);
  commands=filterArchiveExpansionTargets(commands,state,player);
  commands=chooseWintertideSearch(commands,state,player);
  commands=preserveEstablishedWintertide(commands,state,player);
  commands=keepPatienceBurstTogether(commands,state,player);
  commands=keepIndieBurstTogether(commands,state,player);
  commands=keepAssaultHoplitesTogether(commands,state,player);
  commands=filterComboPlan(commands,state,player);
  const prompt=state.pendingPrompt;
  if(!prompt || Number(prompt.playerIndex)!==player)return commands;
  const board=state.board.flat(3).filter(Boolean);
  const source=board.find(c=>c.iid===prompt.sourceIid);
  if(player===1 && state.campaign?.bossDeckId==='boss-43' && ['77','51'].includes(source?.id)){
    const eventide=commands.filter(c=>c.payload?.choice==='eventide');
    if(eventide.length)return eventide;
  }
  if(source?.id==='34' && prompt.type==='MODAL_CHOICE'){
    const owner=state.players[player];
    const ids=new Set([...(owner.hand || []),...(owner.deck || []),...(owner.discard || []),
      ...board.filter(c=>Number(c.controller ?? c.owner)===player)].map(c=>c.id));
    if(['29','34','35','64','65'].every(id=>ids.has(id))){
      const tgw=commands.filter(c=>c.type==='ANSWER_PROMPT' && c.payload?.choice==='third_great_war');
      if(tgw.length)return tgw;
    }
  }
  if(source?.id==='132' && prompt.type==='MODAL_CHOICE'){
    const preferred=prompt.options.filter(o=>(Number(o.playerIndex)===player)!==o.positive).map(o=>o.value);
    const filtered=commands.filter(c=>c.type==='ANSWER_PROMPT'&&preferred.includes(c.payload?.choice));
    if(filtered.length)return filtered;
  }
  const ruleId=runtimeRuleId(source);
  if(state.campaign?.bossDeckId && player===1 && ruleId==='43'){
    const slots=commands.filter(c=>c.type==='ANSWER_PROMPT' && c.payload?.destination);
    if(slots.length)return slots;
  }
  if(ruleId==='38' && prompt.type==='BOARD_TARGET'){
    const cheap=new Set(boardEntries(state).filter(e=>e.card.iid!==prompt.sourceIid && effectiveFate(state,e)<4).map(e=>e.card.iid));
    const costs=commands.filter(c=>c.type==='ANSWER_PROMPT' && cheap.has(c.payload?.selectedIid));
    if(costs.length)return costs;
  }
  // These effects allow either owner in the rules. AI intent is narrower:
  // Oathbound reduces opponents, Howard/Marines buff allies, and Chingachlook
  // removes opponents. Resolve copied effects through their runtime rule.
  if(!['31','03','05','45'].includes(ruleId) || prompt.type!=='BOARD_TARGET')return commands;
  const beneficial=['03','05'].includes(ruleId);
  const preferred=new Set(board.filter(c=>(controllerOf(c)===player)===beneficial).map(c=>c.iid));
  const filtered=commands.filter(command=>{
    if(command.type!=='ANSWER_PROMPT')return true;
    const p=command.payload || {};
    if(p.cancel===true)return true;
    const targets=p.selectedIids || (p.selectedIid?[p.selectedIid]:p.targetIid?[p.targetIid]:[]);
    return targets.every(iid=>preferred.has(iid));
  });
  // Oathbound is optional: never deliberately damage a friendly card.
  // Mandatory effects must still resolve if the engine offers no preferred
  // target (for example the last enemy disappeared during a reaction).
  return filtered.length || ruleId==='31'?filtered:commands;
}

export function preserveEstablishedWintertide(commands,state,player){
  if(state.pendingPrompt || state.pendingHandLimit)return commands;
  const own=boardEntries(state).filter(e=>controllerOf(e.card)===player);
  const hand=state.players[player].hand || [];
  return commands.filter(command=>{
    const p=command.payload || {};
    const incoming=hand.find(c=>c.iid===p.cardIid);
    if(command.type!=='CONSOLIDATE_CARD' || incoming?.id!=='100')return true;
    // Wintertide grows by staying on the field. Rebuilding the same healthy
    // character consumes another character and resets its accumulated Fate.
    // Disabled copies remain available as emergency reinforcement.
    return !own.some(e=>e.card.id==='100' && !e.card.faceDown
      && !isEffectSourceSuppressed(state,e) && (p.tributeIids || []).includes(e.card.iid));
  });
}

function chooseWintertideSearch(commands,state,player){
  const prompt=state.pendingPrompt;
  if(!prompt || Number(prompt.playerIndex)!==player || prompt.type!=='CARD_SELECTION')return commands;
  const owner=state.players[player],hand=owner.hand || [];
  const own=boardEntries(state).filter(e=>controllerOf(e.card)===player);
  const all=[...hand,...(owner.deck || []),...(owner.discard || []),...own.map(e=>e.card)];
  if(!['100','82','84','88','92'].every(id=>all.some(c=>c.id===id)))return commands;
  const source=all.find(c=>c.iid===prompt.sourceIid);
  if(source?.id!=='84')return commands;
  const needsSnow=state.landscapeId!=='igb15' && !hand.some(c=>c.id==='82' || c.id==='91') && !own.some(e=>e.card.id==='82');
  // Secure the one landscape setter, then use each further search to create
  // Taylor copies. A naturally drawn setter satisfies this reservation.
  const desired=needsSnow?'82':!hand.some(c=>c.id==='bh05')?'bh05':null;
  if(!desired)return commands;
  const wanted=new Set((owner.deck || []).filter(c=>c.id===desired).map(c=>c.iid));
  const picks=commands.filter(c=>[c.payload?.selectedIid,...(c.payload?.selectedIids || [])].some(id=>wanted.has(id)));
  return picks.length?picks:commands;
}

function keepPatienceBurstTogether(commands,state,player){
  const owner=state.players[player],hand=owner.hand || [];
  const own=boardEntries(state).filter(e=>controllerOf(e.card)===player);
  const cards=[...hand,...(owner.deck || []),...(owner.discard || []),...own.map(e=>e.card)];
  if(!['89','84','bh19','03'].every(id=>cards.some(c=>c.id===id)))return commands;
  const live=e=>!e.card.faceDown && !isEffectSourceSuppressed(state,e);
  const zsofia=own.find(e=>e.card.id==='89' && live(e));
  if(state.pendingPrompt){
    // Use only legal reactions supplied by the engine. A targeted operation is
    // stronger evidence than the source card merely being capable of harm.
    if(zsofia && state.pendingPrompt.type==='REACTION' && Number(state.pendingPrompt.playerIndex)===player){
      const frame=(state.effectStack || []).findLast(f=>f.pendingOperation);
      const op=frame?.pendingOperation;
      const targets=[op?.targetIid,op?.cardIid,...(op?.targetIids || [])];
      const harmful=op && (['DISCARD_CARD','CHANGE_CONTROL','RETURN_TO_HAND','MOVE_CARD','CREATE_STATUS'].includes(op.type)
        || (op.type==='MODIFY_FATE' && (Number(op.amount)<0 || Number(op.multiplier ?? 1)<1)));
      if(harmful && targets.includes(zsofia.card.iid)){
        const havano=new Set(hand.filter(c=>c.id==='79').map(c=>c.iid));
        const protect=commands.filter(c=>havano.has(c.payload?.reactionIid) && ['NEGATE','SUPPRESS'].includes(c.payload?.choice));
        if(protect.length)return protect;
      }
    }
    const source=cards.find(c=>c.iid===state.pendingPrompt.sourceIid);
    if(zsofia && ['03','05'].includes(source?.id) && state.pendingPrompt.type==='BOARD_TARGET'){
      const targets=commands.filter(c=>{
        const p=c.payload || {};
        return [p.targetIid,p.selectedIid,...(p.selectedIids || [])].includes(zsofia.card.iid);
      });
      if(targets.length)return targets;
    }
    return commands;
  }
  const buffs=(state.statuses || []).filter(s=>s.type==='PERMANENT_FATE_GAIN_POTENCY' && Number(s.playerIndex)===player && Number(s.remainingOwnerTurns)>0).length;
  const abeds=hand.filter(c=>c.id==='bh19');
  const howard=hand.find(c=>c.id==='03');
  const fieldHoward=own.find(e=>e.card.id==='03' && live(e));
  const remainingAbeds=Math.max(0,1-buffs);
  const supply=own.reduce((n,e)=>{const t=canUseAsConsolidationTribute(state,e,player);return n+(t.ok && e.card.type==='Supporter'?t.reinforcement:0);},0);
  const demand=abeds.slice(0,remainingAbeds).reduce((n,c)=>n+effectiveConsolidationCost(state,c,player),0)+(howard?effectiveConsolidationCost(state,howard,player):0);
  const ready=!!zsofia && !!(howard || fieldHoward) && abeds.length>=remainingAbeds && supply>=demand;
  const forcedHoward=buffs>=1 && ready && howard?commands.filter(x=>x.payload?.cardIid===howard.iid && x.payload?.destination && Number(x.payload.destination.z)===zsofia.z):[];
  if(forcedHoward.length)return forcedHoward;
  return commands.filter(c=>{
    const p=c.payload || {},card=cards.find(x=>x.iid===(p.cardIid || p.sourceIid));
    if(card?.id==='79' && p.destination)return false;
    if(card?.id==='bh19' && p.destination)return ready && buffs===0;
    if(card?.id==='03' && c.type==='ACTIVATE_EFFECT')return buffs>=1 && !!zsofia && fieldHoward?.z===zsofia.z;
    if(card?.id==='03' && p.destination)return ready && buffs>=1 && Number(p.destination.z)===zsofia.z;
    return true;
  });
}

function keepIndieBurstTogether(commands,state,player){
  const owner=state.players[player], hand=owner.hand || [];
  const own=boardEntries(state).filter(e=>controllerOf(e.card)===player);
  const all=[...hand,...(owner.deck || []),...(owner.discard || []),...own.map(e=>e.card)];
  if(!['87','bh19','bh06'].every(id=>all.some(c=>c.id===id)))return commands;
  if(state.pendingPrompt)return commands;
  const doubled=(state.statuses || []).some(s=>s.type==='PERMANENT_FATE_GAIN_POTENCY' && Number(s.playerIndex)===player && Number(s.remainingOwnerTurns)>0);
  const ballad=(state.statuses || []).some(s=>s.type==='CONSOLIDATION_FATE_BONUS' && Number(s.playerIndex)===player);
  const ukulele=hand.find(c=>c.id==='87'), achille=hand.find(c=>c.id==='bh06');
  const supply=own.reduce((n,e)=>{const t=canUseAsConsolidationTribute(state,e,player);return n+(t.ok && e.card.type==='Supporter'?t.reinforcement:0);},0);
  const cost=c=>c?effectiveConsolidationCost(state,c,player):0;
  // Reserve actual sacrificed reinforcement, including overpayment, rather
  // than subtracting the printed cost from the starting total.
  const remaining=c=>{
    const spent=new Set(c.payload?.tributeIids || []);
    return own.reduce((n,e)=>{const t=canUseAsConsolidationTribute(state,e,player);return n+(!spent.has(e.card.iid) && t.ok && e.card.type==='Supporter'?t.reinforcement:0);},0);
  };
  const funded=c=>{
    const id=hand.find(x=>x.iid===c.payload?.cardIid)?.id;
    return id==='bh19'?remaining(c)>=cost(ukulele)+cost(achille):id==='87'?remaining(c)>=cost(achille):true;
  };
  const moves=id=>commands.filter(c=>c.payload?.destination && all.find(x=>x.iid===c.payload.cardIid)?.id===id && funded(c));
  const tokens=commands.filter(c=>c.type==='SET_ADAPTIVE_TOKEN' && c.payload?.placementType==='CONSOLIDATED' && c.payload?.declaredType!=='Supporter');
  // Finish the funded burst before spending resources elsewhere or ending.
  if(doubled && ballad && tokens.length)return tokens;
  if(doubled && ballad && achille && moves('bh06').length)return moves('bh06');
  if(doubled && !ballad && ukulele && moves('87').length)return moves('87');
  return commands.filter(c=>{
    const card=all.find(x=>x.iid===(c.payload?.cardIid || c.payload?.sourceIid));
    if(!c.payload?.destination)return true;
    if(doubled && ballad && card?.type==='Supporter' && (achille || tokens.length))return false;
    if(card?.id==='bh19')return funded(c) && !doubled && !!ukulele && !!achille && Number(state.turn)>=6 && supply>=cost(card)+cost(ukulele)+cost(achille);
    if(card?.id==='87')return doubled && !!achille && funded(c);
    if(card?.id==='bh06')return doubled && ballad;
    if(c.type==='SET_ADAPTIVE_TOKEN')return c.payload.placementType==='CONSOLIDATED' && c.payload.declaredType!=='Supporter';
    return true;
  });
}

function keepAssaultHoplitesTogether(commands,state,player){
  const entries=[];
  state.board.forEach((zone,z)=>zone.forEach(row=>row.forEach(card=>{
    if(card && Number(card.controller ?? card.owner)===player)entries.push({card,z});
  })));
  const owner=state.players[player];
  const ownCards=[...entries.map(e=>e.card),...(owner.hand || []),...(owner.deck || []),...(owner.discard || [])];
  const ids=new Set(ownCards.map(c=>c.id));
  if(!['11','43','40','63','59'].every(id=>ids.has(id)))return commands;
  const hoplites=entries.filter(e=>e.card.id==='63');
  if(!hoplites.length)return commands;
  const counts=[0,1,2].map(z=>hoplites.filter(e=>e.z===z).length);
  // First Hoplite establishes the zone. If an opponent has split them, use
  // the largest existing group (stable zone tie-break) for new deployments.
  const anchor=counts.indexOf(Math.max(...counts));
  const cards=new Map(ownCards.map(c=>[c.iid,c]));
  return commands.filter(command=>{
    const p=command.payload || {};
    if(cards.get(p.cardIid)?.id!=='63' || !p.destination)return true;
    // Hold the card if its shared zone has no legal square; never silently
    // relax the user's formation rule to deploy it in a different zone.
    return Number(p.destination.z)===anchor;
  });
}
