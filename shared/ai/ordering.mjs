import {createFormationPrior} from './formation-plans.mjs';
import {activeHandLimit} from '../engine/hand-limits.mjs';
import {MAX_SUPPORTERS_SET_PER_TURN} from '../engine/constants.mjs';
import {createExpeditionPrior,expeditionPlan} from './expedition-strategy.mjs';
import {counterImprovisorPrior,canChargeSantiago} from './counter-improvisors.mjs';
import {createPlacementPrior} from './card-placement.mjs';
import {createRevolutionPrior} from './revolution-heuristics.mjs';
import {createHavanoViajePrior} from './havano-viaje-heuristics.mjs';
import {createLakesMomentumPrior} from './lakes-momentum-heuristics.mjs';
import {boardEntries,controllerOf} from '../engine/selectors.mjs';
import {zoneScore} from '../engine/scoring.mjs';
import {cardRule} from '../engine/cards/registry.mjs';
import {isEffectSourceSuppressed,canUseAsConsolidationTribute,effectiveConsolidationCost,runtimeRuleId} from '../engine/modifiers.mjs';
import {createIncelPrior} from './incel-heuristics.mjs';
import {createAssaultPrior} from './assault-heuristics.mjs';
import {createFreeWorldPrior} from './freeworld-heuristics.mjs';
import {createMajaPrior} from './maja-heuristics.mjs';
import {createTimePrior} from './time-heuristics.mjs';
import {createPatiencePrior} from './patience-heuristics.mjs';
import {createWintertidePrior} from './wintertide-heuristics.mjs';
import {createEndlessSeaPrior} from './endless-sea-heuristics.mjs';
import {createPublicComboPrior} from './public-combo-heuristics.mjs';
import {createComboPlanPrior} from './combo-plan.mjs';
import {createDeckPreservationPrior} from './deck-preservation.mjs';
import {createReinforcementPrior} from './reinforcement-plans.mjs';
import {createArchiveExpansionPrior} from './archive-expansion-heuristics.mjs';
import {contestedCommandDelta} from './contested-space.mjs';
import {createSupportCompanyPrior} from './support-company.mjs';
import {createNewPublicDeckPrior} from './new-public-deck-heuristics.mjs';

// Build shared indexes once per position, not once per legal placement.
export function createCommandOrderer(state,player,personality='balanced'){
  const entries=boardEntries(state);
  const cards=new Map([...entries.map(e=>e.card),...state.players.flatMap(p=>[...(p.hand || []),...(p.deck || []),...(p.discard || [])])].map(card=>[card.iid,card]));
  const enemyScores=[0,1,2].map(z=>zoneScore(state,z,1-player));
  const margins=enemyScores.map((enemy,z)=>zoneScore(state,z,player)-enemy);
  const own=entries.filter(e=>controllerOf(e.card)===player);
  // Keep repeatable growth sources alive and build a second scoring zone
  // once the first is secure. Never count a sacrificed body as a beneficiary.
  const engines=new Set(['15','19','23','11','bh02','bh12','bh15','40']);
  const active=own.filter(e=>!e.card.faceDown && !isEffectSourceSuppressed(state,e));
  const growthSources=new Set(active.filter(e=>engines.has(e.card.id)).map(e=>e.card.iid));
  const horizon=Math.min(1,Math.max(0,(state.maxTurns-state.turn)/6));
  function growthPrior(card,p,z){
    if(!card || p.faceDown)return 0;
    const spent=p.tributeIids||[];
    const allies=active.filter(e=>e.z===z&&!spent.includes(e.card.iid));
    const coordinators=allies.filter(e=>e.card.type==='Coordinator').length;
    const characters=allies.filter(e=>e.card.type!=='Supporter').length;
    const count=id=>allies.filter(e=>e.card.id===id).length;
    let bonus=0;
    if(card.type==='Coordinator')bonus+=count('15')*allies.length+3*count('19');
    if(card.type!=='Supporter')bonus+=2*count('23');
    if(card.id==='19')bonus+=3*coordinators;
    if(card.id==='23')bonus+=2*characters;
    if(card.id==='bh02')bonus+=allies.length*horizon;
    if(card.id==='15'||card.id==='bh02')bonus+=horizon*5;
    if(card.id==='40'||card.id==='bh15')bonus+=horizon*6;
    if(card.id==='09'||card.id==='73')bonus+=horizon*3;
    if(card.id==='07')bonus+=12*horizon;
    return Math.min(16,bonus)*(margins[z]>18 ? .35 : 1)-spent.filter(i=>growthSources.has(i)).length*7*horizon;
  }
  const erbs=own.filter(e=>e.card.id==='40' && !e.card.faceDown && !e.card.statuses?.includes('EFFECTS_SUPPRESSED'));
  const armed=erbs.some(e=>e.card.statuses?.includes('NEXT_DRAW_GAINS_6'));
  const promptSource=cards.get(state.pendingPrompt?.sourceIid);
  const incelPrior=createIncelPrior(state,player,entries,cards);
  const assaultPrior=createAssaultPrior(state,player,entries,cards);
  const freeWorldPrior=createFreeWorldPrior(state,player,entries,cards);
  const majaPrior=createMajaPrior(state,player,entries,cards);
  const timePrior=createTimePrior(state,player,entries,cards);
  const patiencePrior=createPatiencePrior(state,player,entries,cards);
  const wintertidePrior=createWintertidePrior(state,player,entries,cards);
  const endlessSeaPrior=createEndlessSeaPrior(state,player,entries,cards);
  const publicComboPrior=createPublicComboPrior(state,player,entries,cards);
  const comboPlanPrior=createComboPlanPrior(state,player);
  const deckPreservationPrior=createDeckPreservationPrior(state,player,entries,cards);
  const formationPrior=createFormationPrior(state,player,entries,cards,promptSource,margins,afterTributes);
  const reinforcementPrior=createReinforcementPrior(state,player,own,cards,promptSource);
  const archiveExpansionPrior=createArchiveExpansionPrior(state,player,entries,cards);
  const revolutionPrior=createRevolutionPrior(state,player);
  const havanoViajePrior=createHavanoViajePrior(state,player);
  const lakesMomentumPrior=createLakesMomentumPrior(state,player);
  const newPublicDeckPrior=createNewPublicDeckPrior(state,player,entries,cards);
  const placementPrior=createPlacementPrior(state,player,entries);
  const prompt=state.pendingPrompt;
  const copied=state.effectStack?.findLast(f=>f.sourceIid===prompt?.sourceIid && f.kind==='COPIED_CARD_EFFECT');
  const promptRule=cardRule(copied?.sourceCardId || runtimeRuleId(promptSource),state);
  const improvisorPrior=counterImprovisorPrior(state,player,entries,cards);
  const chargeSantiago=canChargeSantiago(state,player,entries);
  const selection=promptRule?.program?.find(step=>step.local===prompt?.local && ['SELECT_BOARD','SELECT_HAND','SELECT_CARDS'].includes(step.kind));
  const discardsSelection=selection?.filter?.targetable==='DISCARD_CARD' ||
    (selection && promptRule.program[promptRule.program.indexOf(selection)+1]?.operation?.type==='DISCARD_CARD');
  const zonesById=new Map(entries.map(e=>[e.card.iid,e.z]));
  const boardIds=new Set(entries.map(e=>e.card.iid));
  let supportCompanyPrior;
  const values=new Map();
  const dependencyValues=new Map();
  function departureImpact(iids){
    const key=[...iids].sort().join('|');
    if(dependencyValues.has(key))return dependencyValues.get(key);
    const removed=new Set(iids);
    const board=state.board.map(zone=>zone.map(row=>row.map(card=>removed.has(card?.iid)?null:card)));
    const hypothetical={...state,board};
    const after=[0,1,2].map(z=>zoneScore(hypothetical,z,player)-zoneScore(hypothetical,z,1-player));
    const loss=margins.reduce((sum,margin,z)=>sum+margin-after[z],0);
    const impact={loss,after};
    dependencyValues.set(key,impact);
    return impact;
  }
  function departureValue(ids){return departureImpact(ids).loss}
  function afterTributes(ids){return departureImpact(ids).after}
  function value(card){
    if(!card)return 0;
    if(values.has(card.iid))return values.get(card.iid);
    const rule=cardRule(runtimeRuleId(card),state);
    const operations=rule?.operations || [];
    let score=Number(card.currentFate ?? card.fate ?? card.baseFate ?? 0)*.3;
    const draw=rule?.program?.find(step=>step.operation?.type==='DRAW_CARD' && step.operation.playerIndex==='$controller')?.operation;
    if(draw){
      const available=state.players[controllerOf(card)]?.deck?.length || 0;
      score+=2*Math.min(3,Number(draw.count || 1),available);
    }
    score+=operations.includes('TRANSFER_CARDS')?4:0;
    score+=operations.includes('SET_CARD')?5:0;
    score+=operations.some(op=>op==='DISCARD_CARD' || op==='DISCARD_CARDS')?5:0;
    score+=operations.includes('CHANGE_CONTROL')?8:0;
    score+=operations.includes('CHANGE_PLAYER_COUNTER')?4:0;
    if(card.type!=='Supporter')score-=Number(card.cost || 0)*1.2;
    values.set(card.iid,score);return score;
  }
  const handValues=new Map();
  function handValue(target){
    if(!target)return 0;
    if(handValues.has(target.iid))return handValues.get(target.iid);
    const owner=controllerOf(target);
    const rule=cardRule(runtimeRuleId(target),state);
    let score=Math.max(0,value(target));
    if(rule?.reactionKind)score+=3;
    if(target.type==='Supporter'){
      if(!(state.players[owner]?.hand || []).some(c=>c.iid!==target.iid && c.type==='Supporter'))score+=3;
    }else if(owner===0 || owner===1){
      let supply=0,lowestCost=Infinity;
      for(const entry of entries){
        const payment=canUseAsConsolidationTribute(state,entry,owner,target);
        if(!payment.ok)continue;
        supply+=payment.reinforcement;
        lowestCost=Math.min(lowestCost,effectiveConsolidationCost(state,target,owner,entry));
      }
      const cost=Number.isFinite(lowestCost)?lowestCost:effectiveConsolidationCost(state,target,owner);
      score+=supply>=cost?3:-Math.min(4,cost-supply);
    }
    handValues.set(target.iid,score);
    return score;
  }
  const plan=player===1 && state.campaign?.bossDeckId && createExpeditionPrior(state,player,state.campaign.bossDeckId);
  const profile=plan && expeditionPlan(state.campaign.bossDeckId);
  const expedition=command=>{
    if(profile && command.type==='ANSWER_PROMPT' && promptSource){
      const p=command.payload||{}, source=promptSource.id;
      if(source==='82' && profile.pattern==='snow' && p.choice==='igb15')return 35;
      const picks=(p.selectedIids||[p.selectedIid||p.targetIid]).map(id=>cards.get(id)).filter(Boolean);
      if(source==='126')return picks.reduce((score,c)=>score+(c.id===profile.lead?-60:c.id==='26'?20:c.id==='09'?-10:0),0);
      if(['04','17'].includes(source) && p.destination){
        const {z,r,c}=p.destination;
        const occupant=state.board[z]?.[r]?.[c];
        if(occupant)return controllerOf(occupant)===player?-30:occupant.type==='Supporter'?40:5;
        return r===2?20:r===1?5:-30;
      }
      if(source==='bh22' && p.destination){
        const {z,r,c}=p.destination;
        const ally=state.board[z]?.[r]?.[c];
        return ally && controllerOf(ally)===player ? 20+Number(ally.currentFate??ally.fate??0) : 0;
      }
      if(source==='103')return Math.max(0,...picks.map(c=>3*Number(c.currentFate??c.fate??0)));
      if(source==='38')return picks.reduce((s,c)=>s+(['28','47','32','74'].includes(c.id)?10:c.id==='09'?-8:0),0);
      if(source==='68' && profile.lead==='19' && !own.some(e=>e.card.id==='15') && !state.players[player].hand.some(c=>c.id==='15') && picks.some(c=>c.id==='15'))return 40;
      if(['84','91'].includes(source) && profile.pattern==='snow' && state.landscapeId!=='igb15' && picks.some(c=>c.id==='82'))return 40;
      if(source==='03' && picks.some(c=>c.id===profile.lead))return 12+Number(picks[0].currentFate??picks[0].fate??0);
      if(['13','60','68','91'].includes(source))return picks.reduce((s,c)=>s+(c.id===source?-12:c.id===profile.lead?18:profile.open.includes(c.id)?12:profile.follow.includes(c.id)?6:0),0);
      if(['03','123'].includes(source))return Math.max(0,...picks.map(c=>Number(c.currentFate??c.fate)||0));
    }
    if(!plan || !['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD'].includes(command.type))return 0;
    const p=command.payload||{};
    return plan(cards.get(p.cardIid||p.sourceIid),p.destination,(p.tributeIids||[]).map(id=>cards.get(id)).filter(Boolean));
  };
  const order=command=>{
    const p=command.payload || {};
    if(command.type==='ACTIVATE_LANDSCAPE'){
      const hand=state.players[player].hand;
      if(state.landscapeId==='igb21' && p.cardIds){
        const room=activeHandLimit(state,player)-hand.length;
        const wanted=hand.filter(c=>c.type==='Supporter').length<2 ? 2 : 1;
        const supply=p.cardIds.filter(id=>state.cardCatalog.find(c=>c.id===id)?.type==='Supporter').length;
        return 24-4*Math.abs(supply-wanted)-5*Math.max(0,p.cardIds.length-room);
      }
      if(state.landscapeId==='igb16'){
        const z=zonesById.get(p.targetIid),cost=handValue(cards.get(p.discardIids?.[0]));
        const close=margins[z]>=-4 && margins[z]<=0;
        const last=state.turn>=state.maxTurns-1;
        return (last?4:hand.length>activeHandLimit(state,player)?6:-5)+(close?(last?20:4):0)-cost;
      }
      if(state.landscapeId==='igb17'){
        const z=zonesById.get(p.sourceIid);
        const reach=own.filter(e=>e.z!==z && !e.card.faceDown).length;
        // Copying discards the source and puts a zero-cost token in hand.
        return reach>=3 && state.turn<state.maxTurns-1
          ? 6+Math.min(12,reach*2)-departureValue([p.sourceIid]) : -10;
      }
    }
    if(command.type==='SUPPORT_COMPANY' || (command.type==='ANSWER_PROMPT' && state.pendingPrompt?.title==='Call to Arms'))return (supportCompanyPrior ||= createSupportCompanyPrior(state,player,personality))(command)+havanoViajePrior(command);
    const card=cards.get(p.cardIid || p.sourceIid || p.reactionIid || p.selectedIid || p.targetIid);
    if(command.type==='END_TURN')return -5;
    if(command.type==='ANSWER_PROMPT' && p.choice==='DECLINE')return -2;
    if(p.cancel===true)return -4;
    if(command.type==='DISCARD_CARD' && p.reason==='MANUAL_DISCARD'){
      // Voluntary disposal is a cost, not another activation of the printed
      // ability. Keep it available for unusual plans without promoting it
      // merely because the discarded card has powerful operation tags.
      return (chargeSantiago && card?.type==='Supporter'?2:-8)-departureValue([p.targetIid || p.sourceIid])+deckPreservationPrior(command)+contestedCommandDelta(state,player,command,cards);
    }
    let score=formationPrior(command,card)+reinforcementPrior(command,card)+improvisorPrior(command,card)+placementPrior(command,card)+havanoViajePrior(command)+revolutionPrior(command)+lakesMomentumPrior(command)+newPublicDeckPrior(command)+value(card)+incelPrior(command)+assaultPrior(command)+freeWorldPrior(command)+majaPrior(command)+timePrior(command)+patiencePrior(command)+wintertidePrior(command)+endlessSeaPrior(command)+publicComboPrior(command)+archiveExpansionPrior(command)+comboPlanPrior(command)+deckPreservationPrior(command);
    if(card && ['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD'].includes(command.type)){
      const id=String(card.id||''),enemy=entries.filter(e=>controllerOf(e.card)===1-player&&!e.card.faceDown);
      if(id==='121')score+=4;
      if(id==='122'){
        const room=(state.supportersSetForCapThisTurn?.[player]||0)+1<MAX_SUPPORTERS_SET_PER_TURN;
        if(!state.players[player].discard.some(c=>room||c.type!=='Supporter'))return -12;
        score+=5;
      }
      if(id==='123')score+=Math.min(12,Math.max(0,...enemy.map(e=>Number(e.card.currentFate??e.card.fate)||0))*.6);
      if(id==='124')score+=5;
      if(id==='125')score+=Math.min(6,new Set([...enemy.map(e=>e.card.id),...(state.players[1-player].discard||[]).map(c=>c.id)]).size);
      if(id==='126')score+=Math.min(8,(state.players[1-player].hand||[]).length*3);
      if(id==='127')score+=Math.min(9,enemy.length*2);
      if(id==='130'){
        const counts=new Map();for(const candidate of [...(state.players[player].hand||[]),...(state.players[player].deck||[])]){
          const aff=String(candidate.affiliation||candidate.aff||'');if(aff)counts.set(aff,(counts.get(aff)||0)+1);
        }
        score+=Math.min(8,[...counts.values()].sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a+b,0));
      }
    }
    if(command.type==='ACTIVATE_EFFECT' && card){
      // Explore live draw/search actions before dismissing the source as a
      // low-Fate body. Copied effects inherit the runtime rule's operations.
      const operations=cardRule(runtimeRuleId(card),state)?.operations || [];
      if(operations.some(op=>['DRAW_CARD','DRAW_CARDS','TRANSFER_CARDS'].includes(op)))score+=8;
    }
    if(command.type==='ACTIVATE_EFFECT' && card?.id==='40'){
      // A real draw, including a blind one, can turn this activation into
      // cheap Fate. Do not require Ledger or Alondra to use the effect.
      const drawAvailable=(state.players[player].hand || []).some(c=>['27','32','42'].includes(c.id));
      score+=drawAvailable?9:3;
      if(!armed && state.players[player].deck.length)score+=24;
    }
    if(armed && ['27','32','42'].includes(card?.id))score+=5;
    if(state.pendingPrompt?.ordered && promptSource?.id==='75' && p.selectedIids){
      // Only revealed choices inform ordering; never inspect an unrevealed
      // next draw. Prefer Alondra with Erbs, but affordable bodies remain good.
      score+=p.selectedIids.reduce((sum,iid,index)=>{
        const next=cards.get(iid);
        let usefulness=next?.type==='Supporter'?4:Math.max(0,4-Number(next?.cost || 0));
        if(next?.id==='14')usefulness+=erbs.length?8:3;
        if(['27','32','60'].includes(next?.id))usefulness+=2;
        if(next?.id==='76' && erbs.length)usefulness-=8;
        return sum+usefulness/(index+1);
      },0);
    }
    if(p.reactionIid){
      // The printed power of the reactor is not the benefit of spending it.
      score-=value(card);
      const rule=cardRule(runtimeRuleId(card),state);
      const usesLeft=Number(rule?.maxUses ?? 1)-Number(card?.counters?.reactionUses || 0);
      score+=usesLeft>1?3:0;
      const operation=state.effectStack?.findLast(frame=>frame.pendingOperation)?.pendingOperation;
      const target=cards.get(operation?.targetIid || operation?.cardIid);
      if(target && controllerOf(target)===player){
        if(['DISCARD_CARD','CHANGE_CONTROL','RETURN_TO_HAND'].includes(operation.type))
          score+=Math.max(0,departureValue([target.iid]));
        if(operation.type==='MODIFY_FATE')
          score+=Math.max(0,-Number(operation.amount || 0));
      }
    }
    if(command.type==='ANSWER_PROMPT' && /^igb\d+$/.test(p.choice)){
      const hand=state.players[player].hand,remaining=state.maxTurns-state.turn;
      if(p.choice==='igb21' && !state.landscapeHistory?.igb21?.oncePerGameUses?.[player])score+=activeHandLimit(state,player)-hand.length>=3 ? 12 : 2;
      if(p.choice==='igb16' && remaining<=2 && own.length)score+=hand.length*4;
      if(p.choice==='igb3' && state.turn<11)score+=hand.filter(c=>c.type!=='Supporter').length*2;
      if(p.choice==='igb10')score+=hand.filter(c=>c.type==='Supporter' && c.affiliation==='third_great_war').length*3;
      if(p.choice==='igb9')score+=hand.filter(c=>cardRule(c.id,state)?.operations?.includes('DRAW_CARD')).length*4;
    }
    if(command.type==='ANSWER_PROMPT' && promptSource?.id==='130' && p.choice){
      const affinity=String(p.choice),ownCards=[...(state.players[player].hand||[]),...(state.players[player].deck||[])];
      score+=ownCards.filter(c=>String(c.affiliation||c.aff||'')===affinity).length*1.8;
    }
    if(command.type==='ANSWER_PROMPT' && promptSource?.id==='122' && (p.selectedIid||p.selectedIids?.length)){
      const revived=cards.get(p.selectedIid||p.selectedIids[0]);
      if(revived?.type==='Supporter' && state.supportersSetForCapThisTurn?.[player]>=MAX_SUPPORTERS_SET_PER_TURN)return -1000;
      // The revived card has no effects. Its printed ability and cost don't matter.
      return 3+Number(revived?.currentFate??revived?.baseFate??revived?.fate??0);
    }
    if(command.type==='ANSWER_PROMPT' && promptSource?.id==='123' && p.selectedIid){
      const target=cards.get(String(p.selectedIid));
      score+=Math.max(0,Number(target?.currentFate??target?.fate)||0)*2;
    }
    if(command.type==='ANSWER_PROMPT' && promptSource?.id==='125' && p.selectedIids){
      const seen=new Set([...(state.players[1-player].discard||[]),...entries.filter(e=>controllerOf(e.card)===1-player&&!e.card.faceDown).map(e=>e.card)].map(c=>String(c.id||'')));
      score+=p.selectedIids.filter(id=>seen.has(String(id))).length*6;
    }
    if(card && controllerOf(card)!==player && (p.targetIid || p.selectedIid)){
      // A low-Fate aura or combo enabler can matter more than the largest body.
      score+=Math.max(0,-departureValue([card.iid]))*.6;
    }
    const selected=p.selectedIids || (p.selectedIid?[p.selectedIid]:[]);
    if(discardsSelection && selected.length){
      // Replace the generic card-value bonus with the cost to its controller.
      score-=value(card);
      const onBoard=selected.filter(iid=>boardIds.has(iid));
      if(onBoard.length)score-=departureValue(onBoard);
      for(const iid of selected){
        const target=cards.get(iid);
        if(target)score+=(controllerOf(target)===player?-1:1)*(boardIds.has(iid)?value(target):handValue(target));
      }
    }else if(prompt?.ordered && selection){
      const sign=selection.filter?.playerIndex==='opponent'?-1:1;
      score+=sign*selected.reduce((sum,iid,index)=>sum+handValue(cards.get(iid))/(index+1),0);
    }else if(selection?.kind==='SELECT_CARDS' && selection.filter?.playerIndex==='controller'){
      score-=value(card);
      score+=selected.reduce((sum,iid)=>sum+handValue(cards.get(iid)),0);
    }else if(p.selectedIids)score+=selected.reduce((sum,iid)=>sum+2+value(cards.get(iid)),0);
    // Tutor repeatable sources first while there is time for several triggers.
    if(command.type==='ANSWER_PROMPT' && ['06','68','60'].includes(promptSource?.id)){
      for(const iid of selected){
        const pick=cards.get(iid);
        if(!pick)continue;
        const available=active.some(e=>e.card.id===pick.id)||state.players[player].hand.some(c=>c.id===pick.id);
        if(!available && ['15','bh02','bh15','40'].includes(pick.id))score+=14*horizon;
        if(pick.id==='74')score+=6;
        if(pick.id==='19' && active.some(e=>e.card.id==='15'))score+=8;
      }
    }
    if(p.discardedIids)score-=p.discardedIids.reduce((sum,iid)=>sum+handValue(cards.get(iid)),0);
    if(p.destination){
      const margin=margins[Number(p.destination.z)] || 0;
      const gain=Number(card?.currentFate ?? card?.baseFate ?? 1);
      const z=Number(p.destination.z);
      // A replacement only adds the difference over the sacrificed Fate.
      const spent=(p.tributeIids||[]).reduce((sum,id)=>sum+(zonesById.get(id)===z?Number(cards.get(id)?.currentFate||0):0),0);
      const delta=command.type==='MOVE_CARD' && zonesById.get(card?.iid)===z ? 0 : gain-spent;
      if(command.type==='CONSOLIDATE_CARD' || command.type==='SET_CARD'){
        score+=growthPrior(card,p,z);
        const net=gain-(p.tributeIids?.length ? departureValue(p.tributeIids) : 0);
        if(command.type==='CONSOLIDATE_CARD' && !p.faceDown){
          // Account for ALPINE's transfer and the ongoing Fate gained by
          // surviving Supporters when Anne arrives, not just printed Fate.
          let growth=net;
          for(const iid of p.tributeIids||[]){
            const tribute=cards.get(iid);
            if(tribute?.id==='73' && !tribute.faceDown)growth+=4;
          }
          if(card?.id==='11')growth+=3*own.filter(e=>e.z===z && e.card.type==='Supporter' &&
            !e.card.faceDown && !p.tributeIids?.includes(e.card.iid)).length;
          const weight=state.maxTurns-state.turn>2?1.1:.35;
          score+=weight*Math.max(-6,Math.min(15,growth));
        }
        const pressure=Math.min(1,enemyScores[z]/12);
        const close=Math.max(0,1-Math.abs(margin)/Math.max(12,gain+6));
        score+=Math.max(0,net)*(.45+.65*pressure*close);
      }
      if(margin<=0 && margin+delta>0)score+=4;
      else if(margin<0 && margin+delta===0)score+=2;
      else if(margin>0 && margin+delta<=0)score-=4;
      score-=Math.max(0,margin)*.08;
    }
    if(p.tributeIids?.length){
      const {loss,after}=departureImpact(p.tributeIids);
      // A large permanent buff can make a cheap Supporter worth keeping.
      score-=loss*.6;
      if(!p.faceDown)score-=Math.max(0,loss-Number(card?.currentFate||0)-3)*1.8*horizon;
      // Losing a second zone can outweigh flipping the destination.
      for(let z=0;z<margins.length;z++){
        if(z!==p.destination?.z)score+=3*(Math.sign(after[z])-Math.sign(margins[z]));
      }
    }
    score+=contestedCommandDelta(state,player,command,cards);
    return score+expedition(command);
  };
  if(plan)order.expedition=expedition;
  return order;
}
export function commandPriority(command,state,player){return createCommandOrderer(state,player)(command);}
