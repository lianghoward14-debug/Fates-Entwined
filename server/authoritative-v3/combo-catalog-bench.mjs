import catalog from '../fate-card-catalog.js';
import pool from '../fate-deck-catalog.js';
import {createInitialState} from '../../shared/engine/index.mjs';
import {sampleWorld} from '../../shared/ai/belief.mjs';
import {completeContinuation} from '../../shared/ai/continuation.mjs';
import {zoneScore} from '../../shared/engine/scoring.mjs';
import assert from 'node:assert/strict';
const decks=pool.getDeckCatalog().decks;
for(const [i,d] of decks.entries()){
 const seat=i%2,seed='combo-'+i;
 const s=createInitialState({matchId:seed,seed,activePlayer:seat,landscapeId:'igb1',cardDefinitions:catalog.getCardCatalog().cards,
 gameSettings:{zoneControlRework:true,expandedContestedRow:true,zoneLayout444:true},
 players:[0,1].map(p=>({id:'p'+p,deckIds:(p===seat?d:decks[(i+7)%decks.length]).ids}))});
 const w=sampleWorld(s,seat,0);
 const r=completeContinuation(w,seat,{budget:48,maxActions:2,maxSteps:22});
 assert(r.trace.simulated+r.trace.rejected<=48);
 const score=t=>[0,1,2].reduce((n,z)=>n+zoneScore(t,z,seat),0);
 console.log(JSON.stringify({i,deck:d.name,steps:r.principalVariation.length,actions:r.trace.followUpActions||0,
 turn:r.state.turn,score:score(r.state),completed:r.trace.completed,rejected:r.trace.rejected}));
}
