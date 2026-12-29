import {calculateOutcome} from '../engine/scoring.mjs';
import {controllerOf} from '../engine/selectors.mjs';
import {cardRule} from '../engine/cards/registry.mjs';

// Signed public features. No hand identities, deck order or hidden card text.
export function features(s,p,scores=calculateOutcome(s)){
 const left=Math.max(0,s.maxTurns-s.turn)/s.maxTurns;
 const sign=i=>i===p?1:-1;
 const margins=scores.zoneResults.map(z=>z.scores[p]-z.scores[1-p]).sort((a,b)=>b-a);
 const hp=s.moralePressure?.morale||[0,0];
 const x=[(scores.totalFate[p]-scores.totalFate[1-p])/40,margins[1]/20,
   margins.reduce((v,m)=>v+Math.tanh(m/6),0),(hp[p]-hp[1-p])/80,
   (s.players[p].hand.length-s.players[1-p].hand.length)/5,sign(s.activePlayer),
   0,0,0,0,0,0];
 for(const zone of s.board)for(const [r,row] of zone.entries())for(const [i,c] of row.entries()){
   if(!c)continue;
   const owner=controllerOf(c),d=sign(owner);
   x[6]+=d/6;
   if(r===1)x[7]+=d/4;
   if(c.faceDown)continue;
   if(c.type==='Supporter')x[8]+=d/5;
   const rule=cardRule(c.id,s);
   if(rule?.timings?.includes('PASSIVE'))x[9]+=d/3;
   if(rule?.triggerSubscriptions?.length)x[10]+=d/3;
   for(const neighbor of [row[i+1],zone[r+1]?.[i]])
     if(neighbor&&controllerOf(neighbor)===owner)x[11]+=d/6;
 }
 return [...x,...x.map(v=>v*left)];
}
export function predict(x,w){return x.reduce((v,a,i)=>v+a*w[i],0)}
