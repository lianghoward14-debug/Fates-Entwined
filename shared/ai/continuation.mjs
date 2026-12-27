import {zoneScore} from '../engine/scoring.mjs';
import {simulateCommand} from '../engine/reducer.mjs';
import {legalCommandTemplates} from '../engine/index.mjs';
import {evaluatePosition} from './position.mjs';
import {createCommandOrderer} from './ordering.mjs';
import {filterAiTargets} from './targeting.mjs';
import {turnActionHorizon} from './turn-horizon.mjs';

// Finish a candidate through turn handoff using actual legal commands. This is
// an approximate continuation policy, not a proof of the opponent's best play.
export function completeContinuation(initial,player,{budget=48,personality,rootTurn=initial.turn,maxActions=12,maxSteps=20,turnActions=0,resolutionOnly=false,followUp=true}={}){
  let state=initial,used=0,actions=turnActions,previousTurn=state.turn;
  const variation=[];
  const trace={simulated:0,rejected:0,opponentSimulations:0,resolutionSimulations:0,completed:false};
  const actorOf=s=>Number(s.pendingPrompt?.playerIndex ?? s.pendingHandLimit?.playerIndex ?? s.activePlayer);
  const pendingOf=s=>!!(s.pendingPrompt || s.pendingHandLimit);
  function apply(s,command){
    const actor=actorOf(s);
    used++;
    const payload=command.manualOnly===true?{...(command.payload || {}),userActivated:true}:command.payload || {};
    const result=simulateCommand(s,{type:command.type,payload,matchId:s.matchId,expectedRevision:s.revision,commandId:`continuation:${s.revision}:${used}`},{playerId:s.players[actor].id});
    if(!result.ok){trace.rejected++;return null;}
    trace.simulated++;
    if(actor!==player)trace.opponentSimulations++;
    if(pendingOf(s))trace.resolutionSimulations++;
    return result.state;
  }
  // Compare completed effects, not the transient board between an answer and
  // its destination/target prompt. Every nested choice belongs to its actual
  // controller, including a new opponent reaction opened by that answer.
  function settle(s,allowance,depth){
    const leaf=()=>({state:s,score:evaluatePosition(s,player,personality),variation:[]});
    if(!pendingOf(s) || s.outcome || allowance<1 || depth<1)return leaf();
    const actor=actorOf(s),priority=createCommandOrderer(s,actor,actor===player?personality:undefined);
    const ranked=filterAiTargets(legalCommandTemplates(s,actor),s,actor).filter(c=>c.type!=='CONCEDE')
      .map(command=>({command,score:priority(command)}))
      .sort((a,b)=>b.score-a.score).map(row=>row.command);
    const choices=[],seen=new Set();
    const width=Math.min(3,Math.max(1,Math.floor(allowance/3)));
    for(const command of ranked){
      const p=command.payload || {};
      const family=[p.reactionIid || '',p.choice || '',p.selectedIid || p.targetIid || '',
        (p.selectedIids || p.discardedIids || []).join(','),p.destination?.z ?? ''].join(':');
      if(seen.has(family))continue;
      seen.add(family);choices.push(command);
      if(choices.length>=width)break;
    }
    const decline=ranked.find(c=>c.payload?.choice==='DECLINE' || c.payload?.cancel===true);
    if(decline && allowance>1 && !choices.includes(decline)){
      if(choices.length>=allowance)choices[choices.length-1]=decline;
      else choices.push(decline);
    }
    let best=null;
    for(let i=0;i<choices.length;i++){
      const share=Math.floor(allowance/choices.length)+(i<allowance%choices.length?1:0);
      const next=apply(s,choices[i]);
      if(!next)continue;
      const tail=settle(next,share-1,depth-1);
      if(!best || (actor===player?tail.score>best.score:tail.score<best.score) || (choices[i].payload?.choice==='DECLINE' && tail.score===best.score)){
        best={...tail,variation:[{player:actor,command:choices[i]},...tail.variation]};
      }
    }
    return best || leaf();
  }
  if(resolutionOnly){
    const resolved=settle(initial,budget,maxSteps);
    trace.completed=!pendingOf(resolved.state) || !!resolved.state.outcome;
    return {state:resolved.state,score:resolved.score,unresolved:pendingOf(resolved.state),principalVariation:resolved.variation,trace};
  }
  while(used<budget && variation.length<maxSteps && !state.outcome && state.turn<=rootTurn+1){
    if(state.turn!==previousTurn){actions=0;previousTurn=state.turn;}
    const actor=Number(state.pendingPrompt?.playerIndex ?? state.pendingHandLimit?.playerIndex ?? state.activePlayer);
    const pending=!!(state.pendingPrompt || state.pendingHandLimit);
    let legal=filterAiTargets(legalCommandTemplates(state,actor),state,actor).filter(c=>c.type!=='CONCEDE');
    const end=legal.find(c=>c.type==='END_TURN');
    if(!pending && actions>=Math.min(maxActions,turnActionHorizon(legal)) && end)legal=[end];
    const priority=createCommandOrderer(state,actor,actor===player?personality:undefined);
    const ranked=legal.map(command=>({command,priority:priority(command)})).sort((a,b)=>b.priority-a.priority);
    const selected=[],families=new Set();
    for(const {command} of ranked){
      const p=command.payload || {};
      const family=[command.type,p.cardIid || p.sourceIid || p.reactionIid || p.cardId || '',p.choice || '',p.selectedIid || p.targetIid || '',
        (p.selectedIids || p.discardedIids || []).join(','),p.destination?.z ?? ''].join(':');
      if(families.has(family))continue;
      families.add(family);selected.push(command);
      if(selected.length>=3)break;
    }
    if(end && !selected.includes(end))selected.push(end);
    if(state.pendingPrompt?.type==='REACTION'){
      const decline=legal.find(c=>c.payload?.choice==='DECLINE');
      if(decline && !selected.includes(decline))selected.push(decline);
    }
    let best=null;
    const candidates=selected.slice(0,budget-used);
    // Reserve at most half the remaining work for this comparison, dividing
    // prompt resolution equally so the first candidate cannot starve others.
    const comparisonBudget=Math.min(budget-used,Math.max(candidates.length,Math.floor((budget-used)/2)));
    for(let i=0;i<candidates.length;i++){
      const command=candidates[i];
      const share=Math.floor(comparisonBudget/candidates.length)+(i<comparisonBudget%candidates.length?1:0);
      const next=apply(state,command);
      if(!next)continue;
      const tail=settle(next,share-1,maxSteps-variation.length-1);
      const score=tail.score;
      if(!best || (actor===player?score>best.score:score<best.score))best={command,...tail};
    }
    if(!best)break;
    variation.push({player:actor,command:best.command});
    variation.push(...best.variation);
    state=best.state;
    if(!pending)actions++;
  }
  trace.completed=!!state.outcome || state.turn>rootTurn+1;
  const base=evaluatePosition(state,player,personality);
  let score=base;
  // The reply has finished. Spend only unused budget on the next own turn.
  // Compare two different openers, then try a payoff after each setup.
  if(followUp && state.turn===rootTurn+2 && state.activePlayer===player &&
    !state.outcome && !pendingOf(state) && budget-used>=4 && maxSteps-variation.length>=2){
    const options=s=>{
      const rank=createCommandOrderer(s,player,personality);
      return filterAiTargets(legalCommandTemplates(s,player),s,player)
        .filter(c=>!['END_TURN','CONCEDE','DISCARD_CARD'].includes(c.type) && c.payload?.ability!=='desperate')
        .map(c=>({c,v:rank(c)})).sort((a,b)=>b.v-a.v).map(row=>row.c);
    };
    const family=c=>[c.type,c.payload?.cardIid||c.payload?.sourceIid||c.payload?.cardId].join(':');
    const choices=options(state);
    const roots=[choices[0],choices.find(c=>family(c)!==family(choices[0]))].filter(Boolean);
    const share=Math.min(6,Math.floor((budget-used)/Math.max(1,roots.length)));
    const total=t=>[0,1,2].reduce((n,z)=>n+zoneScore(t,z,player),0);
    const startingFate=total(state);
    let line=[],future=state;
    for(const root of roots){
      const stop=used+share,path=[];
      let s=state;
      for(let step=0;step<2 && used<stop && path.length+variation.length<maxSteps;step++){
        const c=step===0?root:options(s)[0];
        if(!c)break;
        const next=apply(s,c);
        if(!next)break;
        path.push({player,command:c});
        const resolved=settle(next,stop-used,maxSteps-variation.length-path.length);
        s=resolved.state;
        if(pendingOf(s))break;
        path.push(...resolved.variation);
        trace.followUpActions=(trace.followUpActions||0)+1;
        // Discount uncertain future gains. A sampled win must never outrank
        // a guaranteed finish this turn.
        const net=total(s)-startingFate;
        const projected=base+Math.min(30,.18*(resolved.score-base)+1.25*net);
        if(projected>score){score=projected;line=path.slice();future=s;}
        if(s.outcome || s.turn!==state.turn || s.activePlayer!==player)break;
      }
    }
    variation.push(...line);
    state=future;
  }
  return {state,score,unresolved:pendingOf(state),principalVariation:variation,trace};
}
