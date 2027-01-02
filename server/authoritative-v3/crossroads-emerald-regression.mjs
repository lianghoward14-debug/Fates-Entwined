import assert from 'node:assert/strict';
import catalog from '../fate-card-catalog.js';
import {createInitialState,reduceCommand} from '../../shared/engine/index.mjs';
import {command,takeFromHandToBoard} from './test-helpers.mjs';
const players=['p0','p1'].map(id=>({id,deckIds:['58','120','134','09','09','09']}));
let state=createInitialState({matchId:'crossroads',seed:'reset',activePlayer:0,handSize:6,players,cardDefinitions:catalog.getCardCatalog().cards});
const machine=takeFromHandToBoard(state,0,'134',{z:0,r:2,c:0});
const hand=state.players[0].hand;
const [child]=hand.splice(hand.findIndex(c=>c.id==='120'),1);
child.counters.effectUses=2;
state.players[0].discard.push(child);
let seq=0;
function act(type,payload){
  const result=reduceCommand(state,command(state,'p0',++seq,type,payload),{playerId:'p0'});
  assert(result.ok,JSON.stringify(result.rejection));
  state=result.state;
}
const answer=selectedIid=>act('ANSWER_PROMPT',{promptId:state.pendingPrompt.promptId,selectedIid});
act('SET_CARD',{cardIid:hand.find(c=>c.id==='58').iid,destination:{z:0,r:2,c:1}});
answer(child.iid);
act('SET_CARD',{cardIid:child.iid,destination:{z:0,r:2,c:2}});
for(let i=1;i<=2;i++){
  act('ACTIVATE_EFFECT',{sourceIid:child.iid,userActivated:true});
  answer(machine.iid);
  assert.equal(state.board[0][2][0].counters.gatchaCounters,i);
}
assert.throws(()=>act('ACTIVATE_EFFECT',{sourceIid:child.iid,userActivated:true}),/LIMIT|uses/i);
console.log('PASS: Crossroads restores two Emerald activations and both add Meromero counters');
