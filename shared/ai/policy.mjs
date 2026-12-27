import {reduceCommand,simulateCommand,stableStringify} from '../engine/index.mjs';
import {zoneScore} from '../engine/scoring.mjs';
import {sampleWorld} from './belief.mjs';
import {searchWorld,diverseCommands} from './search.mjs';
import {createCommandOrderer} from './ordering.mjs';
import {filterAiTargets} from './targeting.mjs';
import {personalityFor} from './personality.mjs';
import {reviewPass} from './pass-review.mjs';
import {searchBudget} from './search-budget.mjs';
import {recruitmentContext} from './recruitment-context.mjs';
import {assessRecruitment} from './recruitment-timing.mjs';
import {isOktaiConcealed,planConcealedDecision} from './oktai-concealment.mjs';

// Check a bounded set of distinct placements before pruning. The reducer
// accounts for auras, sacrifice losses in other zones and immediate effects.
export function boardPriorities(commands,world,player,rank){
  const scores=new Map(commands.map(c=>[c,rank(c)]));
  if(world.pendingPrompt || world.pendingHandLimit || world.turn>=world.maxTurns-1)return scores;
  let best;
  for(const c of commands)if(!best || scores.get(c)>scores.get(best))best=c;
  if(!best || !['SET_CARD','CONSOLIDATE_CARD','SET_CARD_FROM_DECK'].includes(best.type))return scores;
  const slots=commands.filter(c=>c.type===best.type && c.payload.cardIid===best.payload.cardIid &&
    !!c.payload.faceDown===!!best.payload.faceDown && scores.get(c)>=scores.get(best)-16)
    .sort((a,b)=>scores.get(b)-scores.get(a)).slice(0,16);
  if(slots.length<2)return scores;
  const zones=[0,1,2],own=zones.map(z=>zoneScore(world,z,player));
  const enemy=zones.map(z=>zoneScore(world,z,1-player));
  let baseline;
  for(const c of slots){
    const result=simulateCommand(world,{type:c.type,payload:c.payload,commandId:'growth-'+world.revision,
      matchId:world.matchId,expectedRevision:world.revision},{playerId:world.players[player].id});
    if(!result.ok)continue;
    let gain=0;
    for(const z of zones){
      const delta=zoneScore(result.state,z,player)-own[z];
      gain+=delta>0 && own[z]-enemy[z]>15 ? delta*.35 : delta;
    }
    baseline ??= gain;
    if(gain>baseline)scores.set(c,scores.get(c)+Math.min(16,(gain-baseline)*2));
  }
  return scores;
}

// Short deadline fallback. Rank from the same public information as search.
// Vary equivalent squares by match without randomizing cards or responses.
export function quickDecision(commands,state,player,style='balanced',options={}){
  const allowed=commands.filter(c=>c.type!=='CONCEDE');
  if(isOktaiConcealed(state,player))return planConcealedDecision(allowed,state,player)?.command;
  const world=sampleWorld(state,player,0);
  const pass=allowed.find(c=>c.type==='END_TURN');
  if(pass && (world.turn>=world.maxTurns || (world.turn>=4 && world.turn%2===0))){
    const result=reduceCommand(world,{type:pass.type,payload:pass.payload||{},matchId:world.matchId,
      expectedRevision:world.revision,commandId:'quick-end-'+world.revision},{playerId:world.players[player].id});
    if(result.ok && result.state.outcome?.winner===player)return pass;
  }
  const choices=filterAiTargets(allowed,world,player);
  const rank=createCommandOrderer(world,player,personalityFor(style));
  const free=choices.filter(c=>!(c.type==='SUPPORT_COMPANY' && c.payload?.ability==='desperate'));
  const scores=options.previewGrowth ? boardPriorities(free.length?free:choices,world,player,rank) : null;
  let best,high=-Infinity,tie=-1;
  for(const command of free.length?free:choices){
    const score=scores ? scores.get(command) : rank(command),p=command.payload||{},d=p.destination;
    if(score<high)continue;
    let key=0;
    if(d)for(const ch of [state.matchId,player,d.z,d.r,d.c].join(':'))key=Math.imul(key^ch.charCodeAt(0),16777619)>>>0;
    if(score===high && best && (!d || !best.payload?.destination || best.type!==command.type ||
      (best.payload.cardIid||best.payload.sourceIid)!==(p.cardIid||p.sourceIid) || key<=tie))continue;
    best=command;high=score;tie=key;
  }
  // A listed target can still fail the next instruction (e.g. copied Lina
  // needs an open destination). Validate on the same sampled world as search.
  if(best?.type==='ANSWER_PROMPT' && (best.payload?.selectedIid || best.payload?.selectedIids?.length || best.payload?.targetIid)){
    const resolves=command=>reduceCommand(world,{type:command.type,payload:command.payload||{},
      matchId:world.matchId,expectedRevision:world.revision,commandId:'quick-prompt-'+world.revision},
      {playerId:world.players[player].id}).ok;
    if(!resolves(best)){
      const alternatives=allowed.filter(c=>c!==best && c.type==='ANSWER_PROMPT');
      alternatives.sort((a,b)=>rank(b)-rank(a));
      return alternatives.find(resolves) || best;
    }
  }
  return best;
}

export function planDecision(commands,projection,context={}){
  const state=context.canonicalState;
  const player=Number(context.playerIndex ?? projection?.activePlayer ?? 0);
  if(!state)return null;
  if(isOktaiConcealed(state,player)){
    const plan=planConcealedDecision(commands,state,player);
    if(plan)context.onDecision?.(plan.trace);
    return plan;
  }
  const personality=personalityFor(context.style || context.personality);
  const integer=(value,fallback,min,max)=>Number.isFinite(Number(value))?Math.max(min,Math.min(max,Math.floor(Number(value)))):fallback;
  const samples=integer(context.samples,context.difficulty==='easy'?2:3,1,8);
  const maxNodeBudget=integer(context.maxNodeBudget,4000,24,4000);
  const allocation=searchBudget(state,commands,{...context,maxNodeBudget});
  const nodeBudget=allocation.nodeBudget;
  const results=[];
  let candidates=filterAiTargets(commands,state,player).filter(c=>c.type!=='CONCEDE');
  // Makenna's protection must include an eligible friendly Alondra. Use the
  // engine's eligible set, so this never invents an out-of-zone target.
  const prompt=state.pendingPrompt;
  const board=state.board.flat(3).filter(Boolean);
  const source=board.find(c=>c.iid===prompt?.sourceIid);
  if(source?.id==='12' && Number(prompt.playerIndex)===player){
    const alondras=board.filter(c=>c.id==='14' && Number(c.controller ?? c.owner)===player
      && prompt.eligibleIids?.includes(c.iid));
    if(alondras.length){
      const protectedChoices=candidates.filter(c=>alondras.some(a=>
        c.payload?.selectedIid===a.iid || c.payload?.selectedIids?.includes(a.iid)));
      if(protectedChoices.length)candidates=protectedChoices;
    }
  }
  // Consider candidates across every plausible world before pruning. A move
  // useful against a threat in sample two must not disappear because the
  // first sampled opponent hand happened to contain no such threat.
  const worlds=Array.from({length:samples},(_,sample)=>sampleWorld(state,player,sample));
  const orderers=worlds.map(world=>createCommandOrderer(world,player,personality));
  const boards=context.previewGrowth && orderers.map((order,i)=>boardPriorities(candidates,worlds[i],player,order));
  const priorities=new Map(candidates.map(command=>[command,boards ? boards.map(board=>board.get(command)) : orderers.map(order=>order(command))]));
  // Give each match a repeatable preference among equally rated squares.
  // Keep card and response families in their original order on an exact tie.
  const familyOrder=new Map();
  let orientation=player;
  for(const char of String(state.matchId || ''))orientation=(orientation*31+char.charCodeAt(0))>>>0;
  const ranked=candidates.map((command,index)=>{
    const p=command.payload || {},dest=p.destination;
    const family=dest ? command.type+':'+(p.cardIid || p.sourceIid || '') : index;
    if(!familyOrder.has(family))familyOrder.set(family,index);
    const square=dest ? ((Number(dest.z)+orientation%3)%3)*100+
      Number(dest.r)*10+(orientation%2?-Number(dest.c):Number(dest.c)) : 0;
    const values=priorities.get(command);
    return {command,priority:values.reduce((a,b)=>a+b,0)/values.length,family:familyOrder.get(family),square};
  }).sort((a,b)=>b.priority-a.priority || a.family-b.family || a.square-b.square).map(item=>item.command);
  const rank=new Map(ranked.map((command,index)=>[command,index]));
  const requestedWidth=integer(context.width,12,2,32);
  const width=Math.min(requestedWidth,Math.max(2,Math.floor(nodeBudget/12)));
  const rootCommands=diverseCommands(ranked,width);
  // Reserve up to one slot per other sampled world for its best omitted
  // action. All retained actions still receive equal cross-world evaluation.
  for(let i=1;i<orderers.length && i<rootCommands.length-1;i++){
    const best=candidates.reduce((best,c)=>!best || priorities.get(c)[i]>priorities.get(best)[i]?c:best,null);
    if(best && !rootCommands.includes(best))rootCommands[rootCommands.length-i]=best;
  }
  // Keep the cost-free response in the comparison even when several reactions
  // or optional targets would otherwise occupy every search slot.
  const hold=ranked.find(c=>c.type==='ANSWER_PROMPT' && (c.payload?.choice==='DECLINE' || c.payload?.cancel===true));
  if(hold && !rootCommands.includes(hold) && rootCommands.length>1)rootCommands[rootCommands.length-1]=hold;
  for(const world of worlds){
    results.push(searchWorld(world,player,{nodeBudget,followUp:context.followUp===true,maxSteps:allocation.maxSteps,width:rootCommands.length || 1,rootCommands,personality}));
  }
  const aggregate=new Map();
  for(const result of results)for(const option of result.alternatives || []){
    const key=stableStringify(option.command);
    if(!aggregate.has(key))aggregate.set(key,{command:option.command,scores:[],principalVariation:option.principalVariation,variationScore:option.score});
    const row=aggregate.get(key);
    row.scores.push(option.score);
    if(option.score<row.variationScore){row.variationScore=option.score;row.principalVariation=option.principalVariation;}
  }
  const alternatives=[...aggregate.values()].filter(row=>row.scores.length===samples).map(row=>{
    const mean=row.scores.reduce((a,b)=>a+b,0)/samples;
    const worst=Math.min(...row.scores);
    const score=worst<=-900000 ? -2000000+mean : mean*(1-personality.risk)+worst*personality.risk;
    return {...row,mean,worst,score};
  }).sort((a,b)=>b.score-a.score || Number(b.command.payload?.choice==='DECLINE')-Number(a.command.payload?.choice==='DECLINE') || a.principalVariation.length-b.principalVariation.length || rank.get(a.command)-rank.get(b.command) || stableStringify(a.command).localeCompare(stableStringify(b.command)));
  // Half our Morale is an emergency resource, not ordinary development.
  // Require evidence across every sampled world, and keep a free alternative
  // whenever spending merely improves a heuristic score.
  const paid=row=>row.command.type==='SUPPORT_COMPANY' && row.command.payload?.ability==='desperate';
  const free=alternatives.find(row=>!paid(row));
  const best=alternatives.find(row=>!paid(row) || (free && row.score>free.score &&
    (row.worst>=900000 || (free.scores.every(score=>score<=-900000) && row.worst>-900000))));
  if(!best)return null;
  const sequence=[];
  for(const step of best.principalVariation){if(step.player!==player)break;sequence.push(step.command);if(step.command.type==='END_TURN')break;}
  const trace={policy:'rules-search-v2',allocation,personality,samples,simulations:results.reduce((n,r)=>n+r.trace.simulated,0),
    followUpActions:results.reduce((n,r)=>n+r.trace.followUpActions,0),
    opponentSimulations:results.reduce((n,r)=>n+r.trace.opponentSimulations,0),
    resolutionSimulations:results.reduce((n,r)=>n+r.trace.resolutionSimulations,0),
    completedContinuations:results.reduce((n,r)=>n+(r.trace.completedContinuations || 0),0),
    incompleteContinuations:results.reduce((n,r)=>n+(r.trace.incompleteContinuations || 0),0),
    maxDepth:Math.max(...results.map(r=>r.trace.maxDepth)),alternatives:alternatives.map(({command,score,mean,worst})=>({command,score,mean,worst}))};
  const recruitmentOptions=alternatives.filter(row=>row.command.type==='SUPPORT_COMPANY');
  if(recruitmentOptions.length){
    const recruitment=recruitmentContext(worlds[0],player,personality);
    trace.recruitment=recruitmentOptions.map(row=>({cardId:row.command.payload.cardId,
      ability:row.command.payload.ability,...assessRecruitment(
        state.cardCatalog?.find(c=>String(c.id)===String(row.command.payload.cardId)),recruitment)}));
  }
  context.onPlanEvaluated?.(alternatives.map(row=>({score:row.score,sequence:row.principalVariation.map(step=>step.command)})));
  context.onDecision?.(trace);
  const exactCommand=candidates.find(command=>stableStringify(command)===stableStringify(best.command));
  if(!exactCommand)return null;
  return {command:exactCommand,sequence,score:best.score,principalVariation:best.principalVariation,
    actions:sequence.filter(c=>!['ANSWER_PROMPT','END_TURN','DISCARD_TO_HAND_LIMIT'].includes(c.type)).length,
    depth:trace.maxDepth,replySimulations:trace.opponentSimulations,trace};
}

export function chooseCommand(commands,projection,context={}){
  const targetingState=context.canonicalState || projection;
  const concealedPlayer=Number(context.playerIndex ?? projection?.activePlayer ?? 0);
  if(isOktaiConcealed(targetingState,concealedPlayer)){
    if(context.planCache)context.planCache.sequence=[];
    const plan=planConcealedDecision(commands,targetingState,concealedPlayer);
    if(plan)context.onDecision?.(plan.trace);
    return plan?.command || null;
  }
  if(targetingState?.board)commands=filterAiTargets(commands,targetingState,Number(context.playerIndex ?? projection?.activePlayer ?? 0));
  const actor=Number(context.playerIndex ?? projection?.activePlayer ?? 0);
  // Deliberately replan after every resolution, even if the previous intended
  // command remains legal. Legality does not prove a combo is still worthwhile.
  if(context.planCache)context.planCache.sequence=[];
  const playable=commands.filter(command=>command.type!=='CONCEDE');
  if(playable.length===1){
    context.onDecision?.({policy:'forced-command',simulations:0,alternatives:[{command:playable[0]}]});
    return playable[0];
  }
  let plan=planDecision(commands,projection,context);
  // A terminal win in every search world needs no pass review.
  if(plan?.command?.type==='END_TURN' && plan.principalVariation.length===1 && plan.trace?.alternatives?.find(row=>row.command===plan.command)?.worst>=1e6)return plan.command;
  // Passing is irreversible for this turn. Verify a shallow pass with a
  // larger bounded search, preserving every strategic target restriction.
  if(plan?.command?.type==='END_TURN' && context.canonicalState && !context.canonicalState.pendingPrompt
    && commands.some(c=>['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD','ACTIVATE_EFFECT','SET_ADAPTIVE_TOKEN','FLIP_CARD','SUPPORT_COMPANY'].includes(c.type))){
    const currentBudget=Number(context.nodeBudget) || (context.difficulty==='easy'?240:context.difficulty==='extreme'?960:600);
    const reviewCap=Math.min(600,Number(context.maxNodeBudget)||Number(context.nodeBudget)||4000);
    if(currentBudget<reviewCap){
      const checked=planDecision(commands,projection,{...context,nodeBudget:reviewCap,width:Math.max(12,Number(context.width)||0),onDecision:undefined,onPlanEvaluated:undefined});
      if(checked)plan=checked;
    }
  }
  if(plan?.command?.type==='END_TURN' && context.canonicalState){
    const development=reviewPass(commands,context.canonicalState,actor,context);
    if(development)return development;
  }
  if(plan)return plan.command;
  if(projection?.board && projection?.players){
    const visible={...projection,players:projection.players.map(p=>({...p,hand:p.hand || [],deck:[],discard:p.discard || []}))};
    const priority=createCommandOrderer(visible,Number(context.playerIndex ?? projection.activePlayer ?? 0));
    return commands.filter(c=>c.type!=='CONCEDE').map(command=>({command,score:priority(command)}))
      .sort((a,b)=>b.score-a.score)[0]?.command || null;
  }
  return commands.find(c=>c.type!=='CONCEDE') || null;
}
