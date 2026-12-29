import {actions,step,key,own} from './prove.mjs';
import {immediate} from './immediate.mjs';
import {calculateOutcome} from '../engine/scoring.mjs';
import {futureValue} from './horizon.mjs';
import {createCommandOrderer} from '../ai/ordering.mjs';
import {sampleWorld} from '../ai/belief.mjs';

// Compare a complete turn and, when possible, the opponent's full reply.
// If either line runs out of time or becomes invalid, keep the original move.
export function closing(state,s,p,moves,m,preferred){
 if(!preferred||m.closingTurn===s.turn||s.turn<s.maxTurns-6||s.pendingPrompt||s.pendingHandLimit)return preferred;
 const end=moves.find(c=>c.type==='END_TURN');
 if(!end)return preferred;
 const now=step(s,p,end);
 if(now?.outcome?.winner===p)return end;
 const score=calculateOutcome(s);
 if(score.zoneWins[p]===2&&s.turn<s.maxTurns-2)return preferred;
 const rank=createCommandOrderer(s,p);
 const entries=own(s,p);
 const branches=[];
 for(const z of score.zoneResults){
   if(z.controller===p&&s.turn<s.maxTurns-1)continue;
   const choices=moves.filter(c=>c.payload.destination?.z===z.zone&&!c.payload.faceDown&&
     ['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD','MOVE_CARD'].includes(c.type));
   const best=choices.map(c=>{
     const spent=entries.filter(e=>c.payload.tributeIids?.includes(e.card.iid));
     const breaksLead=spent.some(e=>e.z!==z.zone&&score.zoneResults[e.z].controller===p);
     return {c,v:rank(c)-(breaksLead?8:0)};
   }).sort((a,b)=>b.v-a.v)[0];
   if(best&&key(best.c)!==key(preferred))branches.push(best.c);
 }
 if(!branches.length)return preferred;
 m.closingTurn=s.turn;
 const deadline=performance.now()+550;
 function result(world,c){
   let w=world;
   for(let i=0;i<22&&performance.now()<deadline;i++){
     const turn=w.pendingPrompt?.playerIndex??w.pendingHandLimit?.playerIndex??w.activePlayer;
     if(i){
       const legal=actions(w,turn);
       c=legal.length===1?legal[0]:immediate(legal,w,turn);
     }
     if(!c)return;
     w=step(w,turn,c);
     if(!w)return;
     if(w.outcome)return futureValue(w,p);
     if(!w.pendingPrompt&&!w.pendingHandLimit&&w.turn>=s.turn+2){
       const scores=calculateOutcome(w);
       return futureValue(w,p)+(scores.winner===p?30:scores.winner==null?0:-30);
     }
   }
 }
 const ref=result(s,preferred);
 if(ref==null||ref===10000)return preferred;
 let value=ref,move;
 for(const c of branches){
   const v=result(s,c);
   if(v!=null&&v>value+5){move=c;value=v;}
 }
 if(!move)return preferred;
 const alternate=sampleWorld(state,p,1);
 const a=result(alternate,preferred),b=result(alternate,move);
 if(a==null||b==null||b<a)return preferred;
 m.swings=(m.swings||0)+1;
 return move;
}
