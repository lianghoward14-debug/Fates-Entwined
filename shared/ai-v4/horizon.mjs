import {sampleWorld} from '../ai/belief.mjs';
import {immediate} from './immediate.mjs';
import {legalCommandTemplates,simulateCommand} from '../engine/index.mjs';
import {calculateOutcome} from '../engine/scoring.mjs';

// Inputs are sampled worlds. Re-sample from the acting player's perspective
// inside immediate so the opponent cannot inspect the candidate's hand.
export function forecast(start,owner,firstTurn,limit=16,complete=false,deadline=Infinity,stopAtReturn=false){
 let s=start,reply=0,returned=0,steps=0;
 while(!s.outcome&&steps<limit){
   const p=s.pendingPrompt?.playerIndex??s.pendingHandLimit?.playerIndex??s.activePlayer;
   const forced=!!(s.pendingPrompt||s.pendingHandLimit);
   if(stopAtReturn&&!forced&&p===owner&&s.turn===firstTurn+2&&reply)return {state:s,reply,steps};
   if(!forced&&s.turn>firstTurn+2)break;
   if(performance.now()>=deadline)return null;
   const legal=legalCommandTemplates(s,p).filter(c=>c.type!=='CONCEDE');
   const move=legal.length===1?legal[0]:immediate(legal,s,p);
   if(!move)return null;
   const result=simulateCommand(s,{type:move.type,payload:move.manualOnly?{...move.payload,userActivated:true}:move.payload||{},
     matchId:s.matchId,expectedRevision:s.revision,commandId:'future-'+s.revision},{playerId:s.players[p].id});
   if(!result.ok)return null;
   if(!forced&&p!==owner)reply++;
   if(!forced&&p===owner&&s.turn===firstTurn+2)returned++;
   s=result.state;
   steps++;
   if(!complete&&returned>=2&&!s.pendingPrompt&&!s.pendingHandLimit)break;
 }
 if(complete&&!s.outcome&&s.turn<=firstTurn+2)return null;
 if(!s.outcome&&(!returned||!reply||s.pendingPrompt||s.pendingHandLimit))return null;
 return {state:s,reply,returned,steps};
}

export function futureValue(s,p){
 if(s.outcome)return s.outcome.winner===p?10000:s.outcome.winner==null?0:-10000;
 const scores=calculateOutcome(s);
 const m=scores.zoneResults.map(z=>z.scores[p]-z.scores[1-p]).sort((a,b)=>b-a);
 const hp=s.moralePressure?.morale||[0,0];
 const late=s.maxTurns-s.turn<=3;
 return scores.totalFate[p]-.78*scores.totalFate[1-p]+m[1]*(late?2:.65)
    +.14*(hp[p]-hp[1-p])+Math.min(6,s.players[p].hand.length)*1.75
    +(late?Math.sign(m[1])*24:0);
}

// Compare within each deal, so a favorable draw cannot be attributed
// solely to one of the plays. A lone outlier cannot force a switch.
export function robustGain(deltas){
 if(deltas.length<2)return -Infinity;
 const sorted=[...deltas].sort((a,b)=>a-b);
 const middle=sorted[Math.floor((sorted.length-1)/2)];
 return .8*middle+.2*Math.max(middle-25,sorted[0]);
}

function replay(world,p,c,complete,deadline){
 const result=simulateCommand(world,{type:c.type,payload:c.manualOnly?{...c.payload,userActivated:true}:c.payload||{},
   matchId:world.matchId,expectedRevision:world.revision,commandId:'sample-'+world.revision},{playerId:world.players[p].id});
 return result.ok?forecast(result.state,p,world.turn,complete?24:16,complete,deadline):null;
}

export function review(s,p,branches,chosen,trace,multi=false,deadline=Infinity){
 const first=branches.find(b=>b.r===chosen);
 if(!first||first.next.outcome)return chosen;
 const estimate=b=>b.score+.4*(b.r.v-chosen.v);
 const other=branches.find(b=>b!==first&&b.r.c.type==='END_TURN')||branches.filter(b=>b!==first&&!b.next.outcome).sort((a,b)=>estimate(b)-estimate(a))[0];
 if(!other||estimate(first)-estimate(other)>16)return chosen;
 const complete=multi==='complete'||multi==='guard';
 const run=branch=>forecast(branch.next,p,s.turn,complete?24:16,complete,deadline);
 const a=run(first);
 const b=a&&run(other);
 if(trace)trace.attempts=(trace.attempts||0)+1;
 if(!b||performance.now()>=deadline){
   if(trace&&performance.now()>=deadline)trace.expired=(trace.expired||0)+1;
   return chosen;
 }
 if(trace){
   trace.completed=(trace.completed||0)+1;
   trace.replies=(trace.replies||0)+a.reply+b.reply;
   trace.returns=(trace.returns||0)+a.returned+b.returned;
 }
 let gain=futureValue(b.state,p)-futureValue(a.state,p);
 const threshold=Math.max(4,estimate(first)-estimate(other)+2);
 // Spend more time on tentative switches and close late-game choices.
  const explore=multi==='explore';
 const close=explore
   ? gain<=threshold&&gain>=-3&&Math.abs(estimate(first)-estimate(other))<6
   : gain>threshold||(s.maxTurns-s.turn<=6&&gain>=-4);
 if((multi==='guard'&&gain>threshold)||(!complete&&multi&&close)){
   const deltas=[gain];
   for(const sample of [1,2]){
     const world=sampleWorld(s,p,sample);
     if(performance.now()>=deadline)break;
     const x=replay(world,p,first.r.c,complete,deadline);
     const y=x&&replay(world,p,other.r.c,complete,deadline);
     if(!y)continue;
     deltas.push(futureValue(y.state,p)-futureValue(x.state,p));
   }
   if(trace){
     trace.extraPairs=(trace.extraPairs||0)+deltas.length-1;
     trace.reviews=(trace.reviews||0)+1;
   }
   const adjusted=robustGain(deltas);
   if(trace&&explore&&adjusted>threshold)trace.discoveries=(trace.discoveries||0)+1;
   if(trace&&gain>threshold&&adjusted<=threshold)trace.vetoes=(trace.vetoes||0)+1;
   gain=adjusted;
 }
 if(gain>threshold){
   if(trace){trace.replans=(trace.replans||0)+1;if(other.r.c.type==='END_TURN')trace.holds=(trace.holds||0)+1;}
   return other.r;
 }
 return chosen;
}




