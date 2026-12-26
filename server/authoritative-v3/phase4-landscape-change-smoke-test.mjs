import assert from 'node:assert/strict';
import {
  assertInvariants,
  createInitialState,
  multiplayerEligibleCardIds,
  multiplayerEligibleLandscapeIds,
  reduceCommand,
  stableStringify
} from '../../shared/engine/index.mjs';
import {command} from './test-helpers.mjs';

const DEFINITIONS = [
  {id:'26', name:'UCPD', type:'Supporter', aff:'reality', fate:1, cost:0},
  {id:'27', name:'Kazumi', type:'Initiator', aff:'eventide', fate:1, cost:1},
  {id:'82', name:'Felicyta Janowicz (Youth)', type:'Initiator', aff:'expanded_worlds', fate:4, cost:3}
];

function makeState(landscapeId, matchId){
  const state = createInitialState({
    matchId,
    seed:matchId,
    handSize:99,
    maxTurns:20,
    landscapeId,
    cardDefinitions:DEFINITIONS,
    players:[
      {id:'p0', deckIds:['82', '27', '26', '26', '26']},
      {id:'p1', deckIds:['26']}
    ]
  });
  const supporters = [];
  for(let column = 0; column < 3; column += 1){
    const index = state.players[0].hand.findIndex(card=>card.id === '26');
    const supporter = state.players[0].hand.splice(index, 1)[0];
    supporter.controller = 0;
    state.board[0][2][column] = supporter;
    supporters.push(supporter);
  }
  return {state, supporters};
}

assert.equal(new Set(multiplayerEligibleCardIds()).size, multiplayerEligibleCardIds().length);
assert(multiplayerEligibleCardIds().includes('82'));
assert.equal(multiplayerEligibleLandscapeIds().length, 24);

// Card 82 exposes every other authoritative landscape through one serialized choice.
let fixture = makeState('igb1', 'P4CARD82');
let state = fixture.state;
const youth = state.players[0].hand.find(card=>card.id === '82');
const waitingCharacter = state.players[0].hand.find(card=>card.id === '27');
let result = reduceCommand(
  state,
  command(state, 'p0', 1, 'CONSOLIDATE_CARD', {
    cardIid:youth.iid,
    tributeIids:fixture.supporters.map(card=>card.iid),
    destination:{z:0, r:2, c:0}
  }),
  {playerId:'p0'}
);
assert.equal(result.ok, true);
assert.equal(result.prompt.type, 'MODAL_CHOICE');
assert.equal(result.prompt.options.length, 23);
assert.deepEqual(
  result.prompt.options.map(option=>option.value),
  Array.from({length:23}, (_value, index)=>`igb${index + 2}`)
);
state = JSON.parse(stableStringify(result.state));
result = reduceCommand(
  state,
  command(state, 'p0', 2, 'ANSWER_PROMPT', {
    promptId:state.pendingPrompt.promptId,
    choice:'igb19'
  }),
  {playerId:'p0'}
);
assert.equal(result.ok, true);
assert.equal(result.state.landscapeId, 'igb19');
assert.equal(result.state.landscapeState.id, 'igb19');
assert.equal(
  result.state.players[0].hand.find(card=>card.iid === waitingCharacter.iid)
    .counters.igb19HandTurnsRemaining,
  3
);
assert(result.events.some(event=>
  event.type === 'LANDSCAPE_CHANGED'
  && event.previousLandscapeId === 'igb1'
  && event.landscapeId === 'igb19'
));
assertInvariants(result.state);

// Timed landscapes cannot be escaped or entered in their protected final-four-turn window.
fixture = makeState('igb2', 'P4CARD82-TIMED');
state = fixture.state;
state.turn = 10;
state.landscapeState.consolidations = [5, 1];
const lockedYouth = state.players[0].hand.find(card=>card.id === '82');
result = reduceCommand(
  state,
  command(state, 'p0', 1, 'CONSOLIDATE_CARD', {
    cardIid:lockedYouth.iid,
    tributeIids:fixture.supporters.map(card=>card.iid),
    destination:{z:0, r:2, c:0}
  }),
  {playerId:'p0'}
);
assert.equal(result.ok, true);
assert.equal(result.state.pendingPrompt, null, 'no alternate landscape is legal');
assert.equal(result.state.effectStack.length, 0);
assert.equal(result.state.landscapeId, 'igb2');
assert.deepEqual(
  result.state.landscapeState.consolidations,
  [6, 1],
  'a blocked landscape change must not reset its accumulated resolution state'
);

// Exercise every ordered pair through the actual Youth prompt, then check
// entry and exit restrictions at each protected turn boundary.
let transitions=0;
const all=multiplayerEligibleLandscapeIds();
for(const from of all)for(const turn of [1,5,6,9,10,15,16,20,21]){
  const {state:s,supporters}=makeState(from,'swap-'+from+'-'+turn);
  s.maxTurns=24;
  s.turn=turn;
  const card=s.players[0].hand.find(c=>c.id==='82');
  // Use the untaxed desert zone so these three tributes always cover the cost.
  const z=[0,1,2].find(i=>!s.landscapeState.targetZones?.includes(i));
  if(z!==0)[s.board[0],s.board[z]]=[s.board[z],s.board[0]];
  const opened=reduceCommand(s,command(s,'p0',1,'CONSOLIDATE_CARD',{
    cardIid:card.iid, tributeIids:supporters.map(c=>c.iid),destination:{z,r:2,c:0}
  }),{playerId:'p0'});
  assert(opened.ok,JSON.stringify(opened.rejection));
  const locked=id=>(id==='igb2' && turn>=10)||(id==='igb8' && turn>=6);
  const expected=all.filter(to=>from!==to && !locked(from) && !locked(to)
    && !(from==='igb24' && turn>=16) && !(to==='igb24' && turn>=16 && turn<=20));
  assert.deepEqual((opened.prompt?.options||[]).map(o=>o.value).sort(),expected,from+' turn '+turn);
  if(turn!==1)continue;
  for(const choice of expected){
    const next=reduceCommand(opened.state,command(opened.state,'p0',2,'ANSWER_PROMPT',{
      promptId:opened.prompt.promptId,choice
    }),{playerId:'p0'});
    assert(next.ok,JSON.stringify(next.rejection));
    assert.equal(next.state.landscapeId,choice);
    assert.equal(next.state.landscapeState.id,choice);
    assertInvariants(next.state);
    transitions++;
  }
}
assert.equal(transitions,all.length*(all.length-1));
console.log('PASS',transitions,'landscape switches');
console.log('authoritative-v3 Phase 4 card 82 landscape-change smoke test passed');
