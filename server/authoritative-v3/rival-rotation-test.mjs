import assert from 'node:assert/strict';
import {calculateOutcome} from '../../shared/engine/scoring.mjs';
import pool from '../fate-deck-catalog.js';
import catalog from '../fate-card-catalog.js';
import {createInitialState,simulateCommand} from '../../shared/engine/index.mjs';
import {actions,step} from '../../shared/ai-v4/prove.mjs';
import {planDecision,resolveDeck} from '../../shared/ai-v4/runtime.mjs';
import {objectives} from '../../shared/ai-v4/objectives-v2.mjs';
import {scripts} from '../../shared/ai-v4/scripts.mjs';
import {branches} from '../../shared/ai-v4/branches.mjs';
const decks=pool.getDeckCatalog().opponentDecks;
assert.equal(decks.length,60);
for(const d of decks){
 const id=resolveDeck({originalDeck:d.ids}).baseStrategy;
 assert.equal(id,d.baseStrategy);
 if(id==='ai_zsofias_patience')continue;
 const o=objectives.get(id),script=scripts.get(id),paths=branches.get(o.name);
 assert(paths.length>=3);
 for(const card of [...script.seek,...[...script.main,...script.backup,...paths.flatMap(x=>x.line)].map(x=>x.id)])
   assert(d.ids.includes(card),id+' '+card);
}
let decisions=0,combos=new Set();
for(let i=Number(process.env.START||0);i<Number(process.env.STOP||30);i++){
 const pair=[decks[i],decks[i+30]],seed='rotation-'+i,cache=[{},{}];
 let s=createInitialState({matchId:seed,seed,landscapeId:'igb1',gameSettings:{healthPressureSeals:true,zoneControlRework:true,expandedContestedRow:true,zoneLayout444:true},cardDefinitions:catalog.getCardCatalog().cards,players:pair.map((d,j)=>({id:'p'+j,deckIds:d.ids}))});
 while(!s.outcome&&s.revision<450){
   const p=s.pendingPrompt?.playerIndex??s.pendingHandLimit?.playerIndex??s.activePlayer;
   const moves=actions(s,p);
   const result=planDecision(moves,null,{canonicalState:s,playerIndex:p,planCache:cache[p],difficulty:'easy'});
   assert.equal(result?.trace.strategy,pair[p].baseStrategy);
   if(result.trace.comboTurn)combos.add(result.trace.strategy);
   const next=step(s,p,result.command);
   if(!next)console.log(simulateCommand(s,{type:result.command.type,payload:{...result.command.payload,userActivated:true},commandId:"debug",expectedRevision:s.revision,matchId:seed},{playerId:"p"+p}).rejection);
   assert(next&&next.revision>s.revision,seed+' '+s.turn+' '+JSON.stringify(result.command));
   s=next;decisions++;
 }
 assert(s.outcome,seed);
 if(process.env.REPORT){
   const score=calculateOutcome(s);
   console.log(i,pair[0].id,combos.has(pair[0].baseStrategy),s.outcome.winner,score.totalFate.join('/'),score.zoneResults.map(z=>z.scores[0]-z.scores[1]).join('/'));
 }
 if(i%5===4)console.log(i+1,decisions,combos.size);
}

