import {legalCommandTemplates,simulateCommand} from '../engine/index.mjs';
import {createCommandOrderer} from '../ai/ordering.mjs';
import {filterAiTargets} from '../ai/targeting.mjs';

const actions=new Set(['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD','MOVE_CARD','ACTIVATE_EFFECT','ANSWER_PROMPT','ACTIVATE_LANDSCAPE']);
function distinct(commands,limit){
 const result=[],seen=new Set();
 // Give each zone a chance before filling remaining slots with alternatives.
 for(const byZone of [true,false])for(const c of commands){
   if(!actions.has(c.type)||result.includes(c))continue;
   const d=c.payload?.destination;
   const key=byZone?d?.z:JSON.stringify([c.type,c.payload]);
   if(key==null||seen.has(key))continue;
   seen.add(key);result.push(c);
   if(result.length===limit)return result;
 }
 return result;
}

// Only accept a win confirmed by the engine in the sampled world.
// Never choose for the other player or treat an unresolved prompt as a win.
export function finishPair(s,p,commands,deadline,trace){
 let budget=96;
 function run(state,c){
   if(!budget||performance.now()>=deadline)return;
   budget--;
   const result=simulateCommand(state,{type:c.type,payload:c.manualOnly?{...c.payload,userActivated:true}:c.payload||{},
     commandId:'finish-'+state.revision,matchId:state.matchId,expectedRevision:state.revision},{playerId:state.players[p].id});
   return result.ok?result.state:undefined;
 }
 const ours=state=>state&&!state.outcome&&!state.pendingHandLimit&&state.activePlayer===p&&
   (!state.pendingPrompt||state.pendingPrompt.playerIndex===p);
 if(!ours(s)||s.turn!==s.maxTurns)return;
 if(trace)trace.finishChecks=(trace.finishChecks||0)+1;
 for(const first of distinct(commands,8)){
   if(!budget||performance.now()>=deadline)return;
   const next=run(s,first);
   if(next?.outcome?.winner===p)return first;
   if(!ours(next)||next.turn!==s.turn)continue;
   const legal=filterAiTargets(legalCommandTemplates(next,p),next,p);
   const rank=createCommandOrderer(next,p);
   const sorted=legal.filter(c=>actions.has(c.type)).map(c=>({c,v:rank(c)})).sort((a,b)=>b.v-a.v).map(r=>r.c);
   for(const second of distinct(sorted,6)){
     const after=run(next,second);
     if(!after)continue;
     const end=after.outcome?after:ours(after)&&!after.pendingPrompt&&after.turn===s.turn?
       run(after,{type:'END_TURN'}):null;
     if(end?.outcome?.winner===p){
       if(trace)trace.finishFound=(trace.finishFound||0)+1;
       return first;
     }
   }
 }
}
