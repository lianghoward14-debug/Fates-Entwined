import assert from 'node:assert/strict';
import catalog from '../fate-card-catalog.js';
import {createInitialState,reduceCommand} from '../../shared/engine/index.mjs';
import {createFourPlayerState,reduceFourPlayerCommand} from '../../shared/engine/four-player.mjs';
import {playerForSeat} from '../../shared/engine/four-player-seats.mjs';
import {command,takeFromHandToBoard} from './test-helpers.mjs';
const cardDefinitions=catalog.getCardCatalog().cards;
const fixture=n=>({matchId:'stop',seed:'stop',cardDefinitions,handSize:5,players:Array.from({length:n},(_,i)=>({id:'p'+i,deckIds:Array(15).fill('32')}))});
let sequence=0;
function act(s,p,type='END_TURN',payload={}){
 const playerId='p'+p;
 const r=(s.fourPlayer?reduceFourPlayerCommand:reduceCommand)(s,command(s,playerId,++sequence,type,payload),{playerId});
 assert(r.ok,JSON.stringify(r.rejection));
 return r.state;
}

import {inspectOperation} from '../../shared/engine/modifiers.mjs';
import {isProtectedHandLimitCard} from '../../shared/engine/hand-limits.mjs';
const f=fixture(2);
f.gameSettings={healthPressureSeals:true};
f.handSize=6;
f.players[0].deckIds=['134','138','01','32','32','32'];
let s=createInitialState(f);
const machine=takeFromHandToBoard(s,0,'134',{z:1,r:2,c:1});
machine.counters.gatchaCounters=1;
takeFromHandToBoard(s,0,'138',{z:0,r:1,c:1});
const tributeIids=[0,1,2].map(c=>takeFromHandToBoard(s,0,'32',{z:0,r:2,c}).iid);
s=act(s,0,'CONSOLIDATE_CARD',{cardIid:s.players[0].hand[0].iid,tributeIids,destination:{z:0,r:2,c:0}});
assert.equal(s.board[1][2][1].counters.gatchaCounters,2);
const bird=s.players[1].hand.find(c=>c.id==='parakeettoken');
assert.ok(bird);
assert.ok(isProtectedHandLimitCard(bird,1));
assert.equal(inspectOperation(s,{type:'DISCARD_CARD',targetIid:bird.iid}).ok,false);
let draw=act(structuredClone(s),0);
assert.equal(draw.moralePressure.morale[1],195);
draw=act(draw,1,'SET_CARD',{cardIid:bird.iid,destination:{z:1,r:0,c:0}});
assert.equal(draw.supportersSetThisTurn[1],1);
assert.equal(draw.board[1][0][0].id,bird.id);
import {legalCommandTemplates} from '../../shared/engine/legal-commands.mjs';
assert.ok(legalCommandTemplates(s,0).some(c=>c.type==='ACTIVATE_EFFECT' && c.payload.sourceIid===machine.iid));
const outcomes=new Set();
for(let i=0;i<30 && outcomes.size<3;i++){
 const trial=structuredClone(s);
 trial.rngState=createInitialState({...f,seed:'gatcha'+i}).rngState;
 const rolled=act(trial,0,'ACTIVATE_EFFECT',{sourceIid:machine.iid,userActivated:true});
 assert.equal(rolled.board[1][2][1].counters.gatchaCounters,0);
 const status=rolled.statuses.find(x=>x.sourceIid===machine.iid);
 assert.equal(status.playerIndex,1);
 assert.equal(status.negative,true);
 outcomes.add(status.type);
 const after=act(rolled,0);
 assert.equal(after.moralePressure.morale[1],status.type==='POOP_THROW'?195:200);
 assert.equal(after.players[1].hand.length,s.players[1].hand.length+(status.type==='POOP_THROW'?1:0));
}
assert.deepEqual(outcomes,new Set(['TIME_STOP','MERCHANT_DRAW_DENIAL','POOP_THROW']));
import {applyOperation} from '../../shared/engine/operations.mjs';
const party=createFourPlayerState(fixture(4));
const ctx={state:party,events:[],ruleEvents:[]};
applyOperation(ctx,{type:'CREATE_TOKENS',tokenKind:'PARAKEET',playerIndex:0,count:1,sourceController:1,sourceIid:'birds'});
for(const seat of [0,1,2]){
 const birds=playerForSeat(party,seat).hand.filter(c=>c.id==='parakeettoken');
 assert.equal(birds.length,1);
 assert.equal(birds[0].seatId,seat);
}
assert.ok(!playerForSeat(party,3).hand.some(c=>c.id==='parakeettoken'));
console.log('PASS Gatcha and Poking Attack');
