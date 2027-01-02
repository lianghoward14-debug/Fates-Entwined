import assert from 'node:assert/strict';
import {projectStateForPlayer} from '../../shared/engine/projections.mjs';
import {clearableStatusChoices} from '../../shared/engine/cards/yachimata.mjs';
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
const tracked=state=>projectStateForPlayer(state,0).board[0][1][1].counters;
assert.equal(tracked(s).parakeetsHeld,1);
assert.equal(bird.parakeetSourceIid,s.board[0][1][1].iid);
assert.ok(isProtectedHandLimitCard(bird,1));
assert.equal(inspectOperation(s,{type:'DISCARD_CARD',targetIid:bird.iid}).ok,false);
let draw=act(structuredClone(s),0);
assert.equal(draw.moralePressure.morale[1],195);
assert.equal(tracked(draw).parakeetDamage,5);
draw=act(draw,1,'SET_CARD',{cardIid:bird.iid,destination:{z:1,r:0,c:0}});
assert.equal(draw.supportersSetThisTurn[1],1);
assert.equal(draw.board[1][0][0].id,bird.id);
assert.equal(tracked(draw).parakeetsHeld,0);
assert.equal(tracked(draw).parakeetDamage,5);
import {legalCommandTemplates} from '../../shared/engine/legal-commands.mjs';
assert.ok(legalCommandTemplates(s,0).some(c=>c.type==='ACTIVATE_EFFECT' && c.payload.sourceIid===machine.iid));
const outcomes=new Set();
for(let i=0;i<60;i++){
 const trial=structuredClone(s);
 trial.rngState=createInitialState({...f,seed:'gatcha'+i}).rngState;
 const rolled=act(trial,0,'ACTIVATE_EFFECT',{sourceIid:machine.iid,userActivated:true});
 assert.equal(rolled.board[1][2][1].counters.gatchaCounters,0);
 const status=rolled.statuses.find(x=>x.sourceIid===machine.iid);
 assert.equal(status.playerIndex,1);
 assert.equal(status.negative,true);
 assert.equal(clearableStatusChoices(rolled).find(o=>o.statusId===status.statusId)?.positive,false);
 const type=status.statusType||status.type;
 outcomes.add(type);
 if(type==='ZONE_ACTIONS_BLOCKED')assert([0,1,2].includes(status.zone));
 if(type==='CONSOLIDATION_COST_MODIFIER')assert.deepEqual([status.value,status.remaining],[1,2]);
 if(type==='FORT_CALVIN_WATCHER')assert.equal(status.remaining,3);
 if(type==='POISON_POISON_FRUIT')assert.equal(status.expiresTurn,trial.turn+1);
 const after=act(rolled,0);
 assert.equal(after.moralePressure.morale[1],type!=='TIME_STOP'?195:200);
 assert.equal(after.players[1].hand.length,s.players[1].hand.length+(type!=='TIME_STOP'?1:0));
}
assert.deepEqual(outcomes,new Set(['TIME_STOP','POOP_THROW','POISON_POISON_FRUIT','SUPPORTER_EFFECTS_BLOCKED','ZONE_ACTIONS_BLOCKED','FORT_CALVIN_WATCHER','CONSOLIDATION_COST_MODIFIER']));
import {applyOperation} from '../../shared/engine/operations.mjs';
const party=createFourPlayerState(fixture(4));
const teamRolls=new Set();
for(let i=0;i<60;i++){
 let team=createFourPlayerState({...fixture(4),seed:'team-roll-'+i});
 for(const seat of [0,1,2])team=act(team,seat);
 const hands=[0,1,2].map(seat=>playerForSeat(team,seat).hand.map(c=>c.iid));
 applyOperation({state:team,events:[],ruleEvents:[]},{type:'CREATE_MATCH_STATUS',sourceController:1,
   sourceIid:'machine',status:{type:'GATCHA_ROLL',playerIndex:0}});
 const applied=team.statuses.filter(s=>s.sourceIid==='machine');
 const roll=applied[0].statusType||applied[0].type;
 if(roll==='FORT_CALVIN_WATCHER')assert.deepEqual(applied.map(s=>s.seatId),[0,1,2]);
 teamRolls.add(roll);
 team=act(team,3);
 for(const seat of [0,1,2]){
   const ids=playerForSeat(team,seat).hand.map(c=>c.iid);
   assert.equal(ids.length,hands[seat].length+(roll!=='TIME_STOP'?1:0));
   if(roll==='POOP_THROW')assert.notDeepEqual(ids.filter(id=>hands[seat].includes(id)),hands[seat]);
 }
}
assert.deepEqual(teamRolls,outcomes);
const ctx={state:party,events:[],ruleEvents:[]};
applyOperation(ctx,{type:'CREATE_TOKENS',tokenKind:'PARAKEET',playerIndex:0,count:1,sourceController:1,sourceIid:'birds'});
for(const seat of [0,1,2]){
 const birds=playerForSeat(party,seat).hand.filter(c=>c.id==='parakeettoken');
 assert.equal(birds.length,1);
 assert.equal(birds[0].seatId,seat);
}
assert.ok(!playerForSeat(party,3).hand.some(c=>c.id==='parakeettoken'));
console.log('PASS Gatcha and Poking Attack');
