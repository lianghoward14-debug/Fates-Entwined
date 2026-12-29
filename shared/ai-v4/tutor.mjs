import {legalCommandTemplates,simulateCommand} from '../engine/index.mjs';
import {createCommandOrderer} from '../ai/ordering.mjs';
import {calculateOutcome} from '../engine/scoring.mjs';
import {cardRule} from '../engine/cards/registry.mjs';

function utility(s,p){
 if(s.outcome)return s.outcome.winner===p?10000:s.outcome.winner==null?0:-10000;
 const o=calculateOutcome(s),hp=(s.moralePressure?.morale??[200,200]);
 const gaps=o.zoneResults.map(z=>z.scores[p]-z.scores[1-p]).sort((a,b)=>b-a);
 return o.totalFate[p]-o.totalFate[1-p]+gaps[1]*.8+(hp[p]-hp[1-p])*.22+
   Math.min(7,s.players[p].hand.length)*2;
}
function advance(s,p,c){
 const r=simulateCommand(s,{type:c.type,payload:c.payload,commandId:'tutor-'+s.revision,
  matchId:s.matchId,expectedRevision:s.revision},{playerId:s.players[p].id});
 return r.ok?r.state:null;
}
// Resolve a selection before valuing its targets. Never infer eligibility
// from a card description. The engine must actually transfer it to hand.
export function tutor(s,p,rows,deadline,trace){
 if(s.pendingPrompt?.type!=='CARD_SELECTION'||s.pendingPrompt.ordered||s.activePlayer!==p)return;
 const side=s.players[p],pool=new Set([...side.deck,...side.discard].map(c=>c.iid));
 const picks=c=>c.payload.selectedIids||[c.payload.selectedIid];
 const candidates=rows.filter(({c})=>c.type==='ANSWER_PROMPT'&&picks(c).some(id=>pool.has(id)));
 if(candidates.length<2||candidates[0]!==rows[0])return;
 const seen=new Set(),options=[];
 for(const row of candidates){
   const ids=picks(row.c);
   if(ids.every(id=>seen.has(id)))continue;
   ids.forEach(id=>seen.add(id));
   options.push(row);
   if(options.length===5)break;
 }
 let high=-Infinity,choice;
 for(const row of options){
   if(performance.now()>=deadline)return;
   const next=advance(s,p,row.c);
   if(!next||next.pendingPrompt||next.pendingHandLimit||next.activePlayer!==p||next.outcome)return;
   const added=next.players[p].hand.filter(c=>picks(row.c).includes(c.iid));
   if(!added.length)return;
   const base=utility(next,p);
   let payoff=0;
   const moves=legalCommandTemplates(next,p).filter(c=>['SET_CARD','CONSOLIDATE_CARD'].includes(c.type)&&
     !c.payload.faceDown&&added.some(x=>x.iid===c.payload.cardIid));
   const rank=createCommandOrderer(next,p),top=new Map();
   for(const move of moves){
     const z=move.payload.destination.z,v=rank(move);
     if(!top.has(z)||top.get(z).v<v)top.set(z,{move,v});
   }
   for(const {move} of top.values()){
     if(performance.now()>=deadline)return;
     const after=advance(next,p,move);
     if(!after||after.pendingHandLimit||after.pendingPrompt)continue;
     payoff=Math.max(payoff,utility(after,p)-base);
   }
   const turns=Math.floor((s.maxTurns-s.turn)/2);
   const draw=added.some(c=>cardRule(c.id,s)?.operations?.includes('DRAW_CARD'));
   const score=base+payoff+(draw&&turns&&side.hand.length<4?5:0)+
     (turns?.45:.1)*(row.v-rows[0].v);
   if(score>high){high=score;choice=row.c;}
 }
 if(performance.now()>=deadline)return;
 if(trace){
   trace.tutors=(trace.tutors||0)+1;
   if(choice!==rows[0].c)trace.tutorChanges=(trace.tutorChanges||0)+1;
 }
 return choice;
}
