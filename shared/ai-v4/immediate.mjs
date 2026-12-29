import {sampleWorld} from '../ai/belief.mjs';
import {filterAiTargets} from '../ai/targeting.mjs';
import {isOktaiConcealed,planConcealedDecision} from '../ai/oktai-concealment.mjs';
import {createCommandOrderer} from '../ai/ordering.mjs';
import {simulateCommand} from '../engine/index.mjs';
import {personaFor,preference} from './personas.mjs';

// Bounded choice for forced prompts, rollout plies and worker recovery.
export function immediate(commands,state,p,style='balanced'){
 const legal=commands.filter(c=>c.type!=='CONCEDE');
 if(legal.length<2)return legal[0];
 if(isOktaiConcealed(state,p))return planConcealedDecision(legal,state,p)?.command||legal[0];
 const s=sampleWorld(state,p,0);
 const pass=legal.find(c=>c.type==='END_TURN');
 if(pass&&(s.turn===s.maxTurns||s.turn%2===0)){
   const end=simulateCommand(s,{...pass,matchId:s.matchId,expectedRevision:s.revision,commandId:'v4-pass-'+s.revision},{playerId:s.players[p].id});
   if(end.ok&&end.state.outcome?.winner===p)return pass;
 }
 const who=personaFor(style),rank=createCommandOrderer(s,p,who.traits);
 const bias=who.plan==='balanced'?()=>0:preference(s,p,who);
 const options=filterAiTargets(legal,s,p);
 let best,high=-Infinity;
 for(const c of options){
   if(c.type==='SUPPORT_COMPANY'&&c.payload.ability==='desperate')continue;
   const score=rank(c)+bias(c);
   if(score>high){best=c;high=score;}
 }
 return best||options[0]||pass||legal[0];
}
