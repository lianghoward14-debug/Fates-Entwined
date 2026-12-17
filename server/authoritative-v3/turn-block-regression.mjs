import assert from 'node:assert/strict';
import catalog from '../fate-card-catalog.js';
import {createInitialState,legalCommandTemplates,reduceCommand} from '../../shared/engine/index.mjs';
import {command,takeFromHandToBoard} from './test-helpers.mjs';
import {createFourPlayerAiDriver} from './four-player-ai.mjs';
import {createFourPlayerState,projectFourPlayerState,reduceFourPlayerCommand} from '../../shared/engine/four-player.mjs';
const fixture=n=>({matchId:'block-test',seed:'block-test',gameSettings:{healthPressureSeals:true},cardDefinitions:catalog.getCardCatalog().cards,
 players:Array.from({length:n},(_,i)=>({id:'p'+i,kind:'ai',deckIds:Array(40).fill('32')}))});
const state=createInitialState(fixture(2));
const pos={z:0,r:2,c:0};
const unit=takeFromHandToBoard(state,0,'32',pos);
state.moralePressure.morale[0]=30;
Object.assign(unit.counters,{moraleSupporterExpiryStartedTurn:0,moraleSupporterExpiryTurns:1});
state.geometry.squareStatuses.push({...pos,type:'FIELD_LEAVE_LOCKED',blockedPlayer:0,statusId:'lock',sourceIid:'zoe'});
assert.ok(!legalCommandTemplates(state,0).some(c=>c.type==='DISCARD_CARD'&&c.payload.targetIid===unit.iid));
const end=s=>reduceCommand(s,command(s,'p0',1,'END_TURN'),{playerId:'p0'});
const locked=end(state);
assert.ok(locked.ok,JSON.stringify(locked.rejection));
assert.equal(locked.state.board[0][2][0]?.iid,unit.iid);
state.geometry.squareStatuses=[];
assert.equal(end(state).state.board[0][2][0],null);
const actor={state:createFourPlayerState(fixture(4))};
actor.snapshotForPlayer=i=>{
 const snap=projectFourPlayerState(actor.state,'p'+i);
 snap.legalCommands=snap.legalCommands.filter(c=>c.type==='SET_CARD').map(c=>({...c,cardId:'32',manualOnly:false}));
 return snap;
};
let attempts=0;
actor.dispatch=async(playerId,c)=>{
 assert.ok(!('cardId' in c || 'manualOnly' in c));
 if(++attempts===1)return {response:{kind:'rejected'}};
 const result=reduceFourPlayerCommand(actor.state,c,{playerId});
 assert.ok(result.ok,JSON.stringify(result.rejection));
 return {response:{kind:'accepted'}};
};
await createFourPlayerAiDriver({chooseCommand:async legal=>legal[0]})(actor);
assert.equal(attempts,2);
import {eligibleCardTargets,eligibleDestinations} from '../../shared/engine/prompts.mjs';
import {cardRule} from '../../shared/engine/cards/registry.mjs';
for(const id of ['08','122']){
 const f=fixture(2);
 f.players[0].deckIds=[id,'23','08','32','32'];
 const s=createInitialState(f);
 const source=takeFromHandToBoard(s,0,id,pos);
 const character=s.players[0].hand.find(c=>c.id==='23');
 const support=s.players[0].hand.find(c=>c.id==='32');
 s.players[0].discard.push(...s.players[0].hand.splice(0));
 const program=cardRule(id,s).program;
 const frame={program,sourceIid:source.iid,controller:0,instructionIndex:0,locals:{}};
 s.supportersSetForCapThisTurn[0]=5;
 const choices=eligibleCardTargets(s,frame,program[0].filter);
 assert.ok(choices.includes(character.iid));
 assert.ok(!choices.includes(support.iid));
 frame.instructionIndex=1;
 frame.locals.targetIid=support.iid;
 assert.equal(eligibleDestinations(s,frame,program[1].filter).length,0);
 s.supportersSetForCapThisTurn[0]=4;
 assert.ok(eligibleDestinations(s,frame,program[1].filter).length>0);
}
for(const disabled of [false,true]){
 const f=fixture(2);
 f.players[1].deckIds=Array(40).fill('14');
 const s=createInitialState(f);
 const alondra=takeFromHandToBoard(s,1,'14',{z:0,r:1,c:0});
 if(disabled)alondra.statuses.push('HAUNTED_NO_EFFECTS');
 const payload={cardIid:s.players[0].hand[0].iid,destination:pos};
 const offered=legalCommandTemplates(s,0).some(c=>c.type==='SET_CARD' && c.payload.cardIid===payload.cardIid
   && c.payload.destination.z===0 && c.payload.destination.r===2 && c.payload.destination.c===0);
 assert.equal(offered,disabled);
 const result=reduceCommand(s,command(s,'p0',1,'SET_CARD',payload),{playerId:'p0'});
 assert.equal(result.ok,disabled);
 if(!disabled)assert.equal(result.rejection.code,'ILLEGAL_PLACEMENT');
}
import {applyOperation} from '../../shared/engine/operations.mjs';
{
 const s=createInitialState(fixture(2));
 const ctx={state:s,events:[],ruleEvents:[]};
 applyOperation(ctx,{type:'CREATE_TOKENS',tokenKind:'PIEROGI',count:1,playerIndex:0});
 const token=s.players[0].hand.find(c=>c.counters.pierogiCounter);
 const destination={z:0,r:1,c:1};
 s.geometry.squareStatuses.push({...destination,type:'HIDDEN_BOMB_TRAP',targetPlayer:0,triggerTurn:s.turn,
   sourceIid:'trap',sourceController:1,statusId:'bomb'});
 assert.ok(!legalCommandTemplates(s,0).some(c=>c.type==='CONSOLIDATE_CARD' && c.payload.cardIid===token.iid));
 const set=reduceCommand(s,command(s,'p0',1,'SET_CARD',{cardIid:token.iid,destination}),{playerId:'p0'});
 assert.ok(set.ok,JSON.stringify(set.rejection));
 assert.equal(set.state.board[0][1][1].iid,token.iid);
 assert.ok(!set.state.geometry.squareStatuses.some(x=>x.statusId==='bomb'));
}
console.log('PASS Zoe expiry, manual discard, AI command and retry');
