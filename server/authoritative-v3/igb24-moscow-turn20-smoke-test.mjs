import assert from 'node:assert/strict';
import {createInitialState, reduceCommand} from '../../shared/engine/index.mjs';
import {command} from './test-helpers.mjs';

const definitions = [
  {id:'32',name:'Temecula Resident',type:'Supporter',aff:'reality',fate:1,cost:0},
  {id:'27',name:'Kazumi',type:'Initiator',aff:'eventide',fate:1,cost:1}
];
const state=createInitialState({
  matchId:'IGB24-TURN20',seed:'igb24-turn20',handSize:99,activePlayer:0,
  landscapeId:'igb24',cardDefinitions:definitions,
  players:[{id:'p0',deckIds:['32','27']},{id:'p1',deckIds:['32','27']}]
});
state.turn=19;
const supporter=state.players[0].hand.splice(state.players[0].hand.findIndex(card=>card.id==='32'),1)[0];
supporter.controller=0;
supporter.counters.fieldEnteredTurn=10;
state.board[0][2][0]=supporter;
const youngSupporter={...supporter,iid:'young-supporter',currentFate:1,statuses:[],counters:{fieldEnteredTurn:11}};
state.board[1][2][0]=youngSupporter;
const character=state.players[1].hand.splice(state.players[1].hand.findIndex(c=>c.id==='27'),1)[0];
character.counters.fieldEnteredTurn=1;
state.board[2][0][0]=character;
state.board[2][0][1]={...youngSupporter,owner:1,controller:1,iid:'new',counters:{fieldEnteredTurn:19}};
const before=supporter.currentFate;
const result=reduceCommand(state,command(state,'p0',1,'END_TURN'),{playerId:'p0'});

assert.equal(result.ok,true,'ending turn 19 must not be blocked by Moscow immunity');
const live=result.state.board[0][2][0];
assert.equal(live.currentFate,before+5);
assert(!live.statuses.includes('IMMUNE_TO_OPPONENT_EFFECTS'));
assert.equal(result.state.board[1][2][0].currentFate,5);
assert.equal(result.state.board[2][0][0].currentFate,character.currentFate+9);
assert.equal(result.state.board[2][0][1].currentFate,1);
assert.equal(result.events.find(e=>e.type==='LANDSCAPE_RESOLVED'&&e.landscapeId==='igb24').affectedIids.length,3);
console.log('igb24 Moscow turn-20 smoke test passed');
