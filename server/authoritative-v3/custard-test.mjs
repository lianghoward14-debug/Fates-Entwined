import assert from 'node:assert/strict';
import {canTarget} from '../../shared/engine/modifiers.mjs';
import {createInitialState,reduceCommand} from '../../shared/engine/index.mjs';
import {command} from './test-helpers.mjs';
let state=createInitialState({matchId:'custard-test',seed:'cat',handSize:99,cardDefinitions:[
{id:'128',name:'Custard',type:'Improvisor',aff:'reality',fate:3,cost:1},
{id:'56',name:'Lydia',type:'Improvisor',aff:'reality',fate:3,cost:1},
{id:'32',name:'Resident',type:'Supporter',aff:'reality',fate:1,cost:0}],
players:[{id:'p0',deckIds:['128','32','32']},{id:'p1',deckIds:['56','32','32']}]});
const cat=state.players[0].hand.shift();state.board[0][2][0]=cat;
const lydia=state.players[1].hand.shift();state.board[0][0][0]=lydia;
let result=reduceCommand(state,command(state,'p0',1,'ACTIVATE_EFFECT',{sourceIid:cat.iid,userActivated:true}),{playerId:'p0'});
assert.equal(result.ok,true,JSON.stringify(result));state=result.state;
assert.equal(state.pendingPrompt,null,'Custard cannot be negated by Lydia');
assert(state.statuses.some(s=>s.type==='PAMPERED_KITTY'));
const protectedCard=state.players[0].hand[0];
assert.equal(canTarget(state,lydia,protectedCard,{sourceController:1}).ok,false);
assert.equal(canTarget(state,cat,protectedCard,{sourceController:0}).ok,true);
assert.equal(state.board[0][2][0].counters.effectUses,1);
const duplicate=reduceCommand(state,command(state,'p0',99,'ACTIVATE_EFFECT',{sourceIid:cat.iid,userActivated:true}),{playerId:'p0'});
assert.equal(duplicate.ok,false,'active protection cannot spend another use');
assert.equal(duplicate.rejection.code,'EFFECT_ALREADY_PENDING');
const support=state.players[0].hand.find(c=>c.id==='32');
result=reduceCommand(state,command(state,'p0',2,'SET_CARD',{cardIid:support.iid,destination:{z:1,r:2,c:0}}),{playerId:'p0'});
assert.equal(result.ok,true,JSON.stringify(result));assert.equal(result.state.pendingPrompt,null,'protected Supporter effect cannot be negated');
console.log('PASS: Custard activation, use consumption, unnegatable self, protects subsequent effect');

state=result.state;
result=reduceCommand(state,command(state,'p0',3,'END_TURN',{}),{playerId:'p0'});
assert.equal(result.ok,true,JSON.stringify(result));state=result.state;
assert(!state.statuses.some(s=>s.type==='PAMPERED_KITTY'),'protection expires at end of owner turn');
result=reduceCommand(state,command(state,'p1',4,'END_TURN',{}),{playerId:'p1'});
assert.equal(result.ok,true,JSON.stringify(result));state=result.state;
result=reduceCommand(state,command(state,'p0',5,'ACTIVATE_EFFECT',{sourceIid:cat.iid,userActivated:true}),{playerId:'p0'});
assert.equal(result.ok,true,JSON.stringify(result));state=result.state;
result=reduceCommand(state,command(state,'p0',6,'ACTIVATE_EFFECT',{sourceIid:cat.iid,userActivated:true}),{playerId:'p0'});
assert.equal(result.ok,false,'third activation rejected');
console.log('PASS: turn expiry, second use, third-use rejection');
