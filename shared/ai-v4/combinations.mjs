import {features,predict} from './features.mjs';
import {immediate} from './immediate.mjs';
import {forecast,review} from './horizon.mjs';
import {simulateCommand,legalCommandTemplates} from '../engine/index.mjs';
import {calculateOutcome} from '../engine/scoring.mjs';
import {controllerOf} from '../engine/selectors.mjs';
import {cardRule} from '../engine/cards/registry.mjs';

// Match-local trace is also the lifetime of a pending two-action plan.
const plans=new WeakMap();
export function rememberPlan(trace,s,p,move){
 if(!trace||!move||!places.has(move.type)||move.payload.faceDown)return;
 plans.set(trace,{match:s.matchId,turn:s.turn,revision:s.revision,p,move});
 trace.planned=(trace.planned||0)+1;
}
export function takePlan(trace,s,p,commands){
 const plan=plans.get(trace);
 if(!plan)return;
 plans.delete(trace);
 if(plan.match!==s.matchId||plan.turn!==s.turn||plan.revision!==s.revision||
    plan.p!==p||s.activePlayer!==p||s.pendingPrompt||s.pendingHandLimit||s.outcome)return;
 const command=commands.find(c=>c.type===plan.move.type&&JSON.stringify(c.payload)===JSON.stringify(plan.move.payload));
 if(command)trace.followed=(trace.followed||0)+1;
 return command;
}
const places=new Set(['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD']);
function advance(s,p,c){
 const r=simulateCommand(s,{type:c.type,payload:c.manualOnly?{...c.payload,userActivated:true}:c.payload||{},
   matchId:s.matchId,expectedRevision:s.revision,commandId:'combo-'+s.revision},{playerId:s.players[p].id});
 return r.ok?r.state:null;
}
function value(s,p,weights,zones=false){
 if(s.outcome)return s.outcome.winner===p?1e5:s.outcome.winner===null?0:-1e5;
 const scores=calculateOutcome(s);
 const margins=scores.zoneResults.map(z=>z.scores[p]-z.scores[1-p]).sort((a,b)=>b-a);
 const morale=s.moralePressure?.morale||[0,0];
 const supply=s.players[p].hand.length;
 // Keep tactical scoring dominant. Never adjust terminal outcomes.
 const bonus=weights?30*Math.tanh(predict(features(s,p,scores),weights)):0;
 const pressure=zones?Math.max(0,1-(s.maxTurns-s.turn)/10):0;
 const control=pressure*(18*Math.tanh(margins[1]/6)+.8*margins[1]);
 return control+bonus+scores.totalFate[p]-scores.totalFate[1-p]+.45*margins[1]+
   .15*(morale[p]-morale[1-p])+Math.min(5,supply)*1.5;
}

// Forecast only from a sampled world. Keep candidate commands, never a
// guessed opponent hand or a score computed before the real reply.
const returns=new WeakMap();
export function prepareReturn(trace,s,p,pass,deadline){
 if(!trace)return;
 returns.delete(trace);
 const start=advance(s,p,pass);
 if(!start||start.outcome)return;
 const future=forecast(start,p,s.turn,16,false,deadline,true)?.state;
 if(!future||performance.now()>=deadline)return;
 const held=new Set(s.players[p].hand.map(c=>c.iid));
 const moves=legalCommandTemplates(future,p).filter(c=>places.has(c.type)&&held.has(c.payload.cardIid)&&!c.payload.faceDown);
 const seen=new Set(),options=[];
 for(const move of moves){
   const q=move.payload,d=q.destination;
   const key=[q.cardIid,d.z,d.r].join(':');
   if(seen.has(key))continue;
   seen.add(key);
   options.push(move);
 }
 const scored=[];
 for(const move of options.slice(0,18)){
   if(performance.now()>=deadline)return;
   const after=advance(future,p,move);
   if(after&&!after.pendingPrompt&&!after.pendingHandLimit)scored.push({move,v:value(after,p)});
 }
 const picks=scored.sort((a,b)=>b.v-a.v).slice(0,3).map(x=>x.move);
 if(!picks.length)return;
 returns.set(trace,{match:s.matchId,p,turn:s.turn+2,picks});
 trace.prepared=(trace.prepared||0)+1;
}
export function returnCandidate(trace,s,p,rows,roots){
 const plan=returns.get(trace);
 if(!plan||s.turn<plan.turn)return;
 returns.delete(trace);
 if(plan.turn!==s.turn||plan.match!==s.matchId||plan.p!==p||s.activePlayer!==p)return;
 for(const move of plan.picks){
   const row=rows.find(r=>r.c.type===move.type&&JSON.stringify(r.c.payload)===JSON.stringify(move.payload));
   if(row&&!roots.includes(row))return row;
 }
}

// Pair declared effects with their multipliers, including ones still in hand.
// Untagged effects still participate in the engine comparison below.
export function interactionPrior(s,p,cards){
 const labels=new Map();
 function tags(c){
   if(!c||c.faceDown)return [];
   if(!labels.has(c.id))labels.set(c.id,cardRule(c.id,s)?.effectLabels||[]);
   return labels.get(c.id);
 }
 const own=s.board.map(zone=>zone.flat().filter(x=>x&&controllerOf(x)===p));
 const active=new Map(own.flat().map(x=>[x.iid,x]));
 const multipliers=new Set([...active.values(),...s.players[p].hand,...s.players[p].deck]
   .flatMap(tags).filter(t=>t.endsWith('_MULTIPLIER')).map(t=>t.slice(0,-11)));
 if(!multipliers.size)return ()=>0;
 return c=>{
   if(!places.has(c.type)||c.payload.faceDown)return 0;
   const {destination:d,cardIid,tributeIids:spent=[]}=c.payload;
   const card=cards.get(cardIid),traits=tags(card);
   let score=0;
   for(const base of multipliers){
     const amp=base+'_MULTIPLIER';
     const count=t=>own[d.z].filter(x=>!spent.includes(x.iid)&&tags(x).includes(t)).length;
     if(traits.includes(amp))score+=10+10*count(base);
     if(traits.includes(base)){
       const interior=d.c>0&&d.c<s.board[d.z][d.r].length-1;
       score+=5+3*Math.min(4,card.cost||0)+14*count(amp)+(interior?4:0);
     }
     for(const iid of spent)if(tags(active.get(iid)).includes(base))score-=10;
   }
   return score;
 };
}

// Generate follow-ups separately for each simulated opening.
export function pairOptions(moves,lead,d){
 const options=[lead];
 const legal=moves.filter(c=>places.has(c.type)&&!c.payload.faceDown);
 const near=c=>{
   const x=c.payload.destination;
   return x.z===d.z&&Math.abs(x.r-d.r)+Math.abs(x.c-d.c)===1;
 };
 // Compare the default move with a neighboring placement and a different
 // payoff. Only consider sacrifices that the engine generated for this line.
 const add=test=>{
   const move=legal.find(c=>!options.includes(c)&&test(c));
   if(move)options.push(move);
 };
 add(c=>near(c)&&c.payload.cardIid===lead.payload?.cardIid);
 add(c=>near(c)&&c.payload.cardIid!==lead.payload?.cardIid);
 add(c=>c.type==='CONSOLIDATE_CARD'&&c.payload.destination.z===d.z);
 return options;
}

export function widen(s,p,roots,rows){
 const cards=new Map([...s.players[p].hand,...s.players[p].deck].map(c=>[c.iid,c.id]));
 const id=r=>cards.get(r.c.payload.cardIid);
 const seen=new Set(roots.map(id));
 const extra=[];
 for(const r of rows){
   if(!places.has(r.c.type)||r.c.payload.faceDown||!id(r)||seen.has(id(r)))continue;
   seen.add(id(r));
   extra.push(r);
   if(extra.length===3)break;
 }
 return extra;
}
export function comparePlays(s,p,rows,trace,deep=false,wide=false,deadline=Infinity,revisit=false,weights,zones=false){
 const best=rows[0];
 if(!best||!places.has(best.c.type)||s.turn<3||s.maxTurns-s.turn<=(deep?1:4))return;
 const roots=[best],q=best.c.payload;
 const options=rows.filter(r=>places.has(r.c.type)&&r.v>=best.v-24&&!r.c.payload.faceDown);
 const pick=test=>{
   const r=options.find(r=>!roots.includes(r)&&test(r.c.payload));
   if(r)roots.push(r);
 };
 pick(x=>x.cardIid===q.cardIid&&x.destination.z!==q.destination.z);
 pick(x=>x.cardIid!==q.cardIid);
 pick(x=>x.cardIid===q.cardIid&&x.tributeIids?.some(i=>!q.tributeIids?.includes(i)));
 pick(x=>x.cardIid===q.cardIid&&x.destination.z===q.destination.z);
 // Try each zone for the leading play even when the legacy ordering
 // underrates a destination. Include a different sacrifice in that zone.
 if((deep&&deep!=='steady')){
   for(let z=0;z<s.board.length;z++){
     if(roots.some(r=>r.c.payload.cardIid===q.cardIid&&r.c.payload.destination.z===z))continue;
     const alt=rows.find(r=>places.has(r.c.type)&&r.c.payload.cardIid===q.cardIid&&
       !r.c.payload.faceDown&&r.c.payload.destination.z===z);
     if(alt)roots.push(alt);
   }
   if(q.tributeIids?.length){
     pick(x=>x.cardIid===q.cardIid&&x.destination.z===q.destination.z&&
       x.tributeIids?.some(id=>!q.tributeIids.includes(id)));
   }
 }
 const returning=returnCandidate(trace,s,p,rows,roots);
 if(returning)trace.rechecked=(trace.rechecked||0)+1;
 const extras=returning?[returning]:wide?widen(s,p,roots,rows):[];
 if(trace&&wide)trace.added=(trace.added||0)+extras.length;
 roots.push(...extras);
 if(roots.length<2)return;
 const branches=[];
 for(const r of roots){
   if(performance.now()>=deadline)return;
   let next=advance(s,p,r.c);
   if((wide||deep==='carry'||deep==='pairs'||deep==='setup'||deep==='guard')&&next?.pendingPrompt?.playerIndex===p){
     const moves=legalCommandTemplates(next,p).filter(c=>c.type!=='CONCEDE');
     const answer=moves.length===1?moves[0]:immediate(moves,next,p);
     if(answer)next=advance(next,p,answer);
     if(trace&&!next?.pendingPrompt&&next)trace.resolved=(trace.resolved||0)+1;
   }
   if(!next||next.pendingPrompt||next.pendingHandLimit||next.activePlayer!==p){
     if(r===best)return;
     continue;
   }
   if(next.outcome?.winner===p)return r.c;
   branches.push({r,next,score:value(next,p,weights,zones)});
 }
 if(branches.length<2)return;
 if(trace)trace.comparisons++;
 // A short budget buys one legal continuation per branch. Allow each
 // placement to unlock a different follow-up, including consolidation.
 const short=Number.isFinite(deadline);
 // Reserve the search window for the opponent reply when our turn
 // is nearly over. Earlier sets still compare immediate combinations.
 const setup=(deep==='guard'||deep==='setup')&&(best.c.type==='CONSOLIDATE_CARD'||s.supportersSetForCapThisTurn?.[p]===1);
 if(deep==='carry'||deep==='guard'||deep==='pairs'||(deep==='setup'&&!setup)){
   const scores=[];
   for(const b of branches){
     if(performance.now()>=deadline||b.next.outcome)break;
     const moves=legalCommandTemplates(b.next,p).filter(c=>c.type!=='CONCEDE');
     const lead=moves.length===1?moves[0]:immediate(moves,b.next,p);
     if(!lead)break;
     const follow=pairOptions(moves,lead,b.r.c.payload.destination);
     let high=-Infinity;
     for(const move of follow){
       if(performance.now()>=deadline)break;
       if(move.type==='END_TURN'){high=Math.max(high,b.score);continue;}
       let after=advance(b.next,p,move);
       if(after?.pendingPrompt?.playerIndex===p&&performance.now()<deadline){
         const answers=legalCommandTemplates(after,p).filter(c=>c.type!=='CONCEDE');
         const answer=answers.length===1?answers[0]:immediate(answers,after,p);
         if(answer)after=advance(after,p,answer);
       }
       if(!after||after.pendingPrompt||after.pendingHandLimit)continue;
       const score=value(after,p,weights,zones);
       if(score>high){
         high=score;
         b.follow=move;
       }
       if(move===lead)b.leadScore=score;
     }
     if(!Number.isFinite(high))break;
     scores.push(high);
   }
   if(scores.length===branches.length&&performance.now()<deadline){
     if(trace)trace.forecasts++;
     branches.forEach((b,i)=>{
       if(deep==='carry'&&b.next.revision===s.revision+1&&scores[i]>Math.max(b.score,b.leadScore??b.score)+2)b.plan=b.follow;
       b.score=.25*b.score+.75*scores[i];
     });
   }else if(trace)trace.incomplete=(trace.incomplete||0)+1;
 }else if(short&&!setup){
   const scores=[];
   for(const b of branches){
     if(performance.now()>=deadline||b.next.outcome)break;
     const moves=legalCommandTemplates(b.next,p).filter(c=>c.type!=='CONCEDE');
     const move=moves.length===1?moves[0]:immediate(moves,b.next,p);
     if(!move||move.type==='END_TURN'||performance.now()>=deadline)break;
     const after=advance(b.next,p,move);
     if(!after||after.pendingPrompt||after.pendingHandLimit)break;
     scores.push(value(after,p));
   }
   if(scores.length===branches.length&&performance.now()<deadline){
     if(trace)trace.forecasts++;
     branches.forEach((b,i)=>{b.score=.4*b.score+.6*scores[i];});
   }
 }
 // Follow a second set when the same held Supporter is legal on each line.
 const held=s.players[p].hand.find(c=>c.type==='Supporter'&&branches.every(b=>b.r.c.payload.cardIid!==c.iid));
 if(!short&&held&&branches.every(b=>!b.next.outcome)&&s.supportersSetForCapThisTurn?.[p]===0){
   const forecasts=[];
   for(const b of branches){
     if(performance.now()>=deadline)break;
     const moves=legalCommandTemplates(b.next,p).filter(c=>c.type==='SET_CARD'&&c.payload.cardIid===held.iid&&!c.payload.faceDown);
     const d=b.r.c.payload.destination;
     const near=moves.find(c=>{
       const x=c.payload.destination;
       return x.z===d.z&&Math.abs(x.r-d.r)+Math.abs(x.c-d.c)===1;
     });
     const move=near||moves.find(c=>c.payload.destination.r===1)||moves[0];
     const after=move&&advance(b.next,p,move);
     if(!after||after.pendingPrompt||after.pendingHandLimit)break;
     forecasts.push(value(after,p));
   }
   if(forecasts.length===branches.length){
     if(trace)trace.forecasts++;
     branches.forEach((b,i)=>{b.score=.35*b.score+.65*forecasts[i];});
   }
 }
 let chosen=best,high=0;
 for(const b of branches){
   const gain=b.score-branches[0].score+(b.r.preference||0)-(branches[0].r.preference||0);
   const same=b.r.c.payload.cardIid===q.cardIid;
   const improvement=revisit&&b.r===returning?gain-2:extras.includes(b.r)?gain+Math.max(-10,.55*(b.r.v-best.v))-3:(deep&&deep!=='steady')&&same
     ?gain+Math.max(-7,.30*(b.r.v-best.v))-1
     :gain+.55*(b.r.v-best.v)-2;
   if(improvement>high){chosen=b.r;high=improvement;}
 }
 // Search on consolidations or the second set, when the turn is nearly
 // complete. The root prior remains the fallback for incomplete forecasts.
 if((setup&&(deep!=='guard'||performance.now()+350<deadline))||(!short&&deep&&(best.c.type==='CONSOLIDATE_CARD'||s.supportersSetForCapThisTurn?.[p]===1))){
   const pass=rows.find(r=>r.c.type==='END_TURN');
   if(pass&&q.tributeIids?.length&&s.supportersSetForCapThisTurn?.[p]>=2&&
      (setup||deep==='complete'||branches.every(b=>b.score<value(s,p)+4))){
     const next=advance(s,p,pass.c);
     if(next&&!next.outcome)branches.push({next,r:{c:pass.c,v:chosen.v},score:value(s,p)});
   }
   chosen=review(s,p,branches,chosen,trace,deep==='guard'?'guard':setup?'complete':['explore','complete'].includes(deep)?deep:deep==='multi',deadline);
 }
 if(deep==='carry'){
   const line=branches.find(b=>b.r===chosen);
   if(line?.plan)rememberPlan(trace,line.next,p,line.plan);
 }
 if(trace&&extras.includes(chosen))trace.extraChosen=(trace.extraChosen||0)+1;
 if(trace&&chosen!==best)trace.changes++;
 return chosen.c;
}






