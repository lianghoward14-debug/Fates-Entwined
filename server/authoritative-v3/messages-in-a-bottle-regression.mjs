import assert from 'node:assert/strict';
import {createInitialState,reduceCommand,projectStateForPlayer} from '../../shared/engine/index.mjs';
import {createFourPlayerState,reduceFourPlayerCommand} from '../../shared/engine/four-player.mjs';
import {playerForSeat} from '../../shared/engine/four-player-seats.mjs';

function setup(turn,four=false){
  const state=(four?createFourPlayerState:createInitialState)({
    matchId:'bottle',seed:'bottle',landscapeId:'igb23',activePlayer:0,handSize:2,
    gameSettings:{healthPressureSeals:true},
    cardDefinitions:[{id:'plain',name:'Plain',type:'Supporter',fate:1,cost:0}],
    players:Array.from({length:four?4:2},(_,i)=>({id:'p'+i,kind:'human',deckIds:Array(40).fill('plain')}))
  });
  state.turn=turn-1;
  state.baseHandLimit=30;
  for(let i=0;i<(four?4:2);i++){
    const player=seat(state,i);
    player.discard.push(...player.deck.splice(0,2));
  }
  return state;
}
const seat=(s,i)=>s.fourPlayer?playerForSeat(s,i):s.players[i];
function command(state,actor,type='END_TURN',payload={},invalid=false){
  const cmd={matchId:state.matchId,expectedRevision:state.revision,commandId:'cmd-'+state.revision,type,payload};
  const result=(state.fourPlayer?reduceFourPlayerCommand:reduceCommand)(state,cmd,{playerId:'p'+actor});
  assert.equal(result.ok,!invalid,JSON.stringify(result.rejection));
  return result;
}
for(const turn of [2,5,6,7,11,12,13,17,18,19,24]){
  const start=setup(turn);
  const initialDeck=start.players[1].deck.length;
  const result=command(start,0);
  let state=result.state;
  const scheduled=[6,12,18].includes(turn);
  assert.equal(state.turn,turn);
  assert.equal(result.events.filter(e=>e.type==='LANDSCAPE_ACTIVATED').length,Number(scheduled));
  if(scheduled){
    for(const owner of [1,0]){
      assert.equal(state.players[1].deck.length,initialDeck);
      const p=state.pendingPrompt;
      assert.equal(p.playerIndex,owner);
      assert.equal(p.title,'The Shores of La Helena');
      assert.equal(p.cancellable,false);
      assert.deepEqual(p.eligibleIids,state.players[owner].discard.map(c=>c.iid));
      const view=projectStateForPlayer(state,owner);
      assert.equal(view.pendingPrompt.eligibleCards.length,2);
      const selectedIid=p.eligibleIids[1];
      const promptId=p.promptId;
      command(state,1-owner,'ANSWER_PROMPT',{promptId,selectedIid},true);
      command(state,owner,'ANSWER_PROMPT',{promptId,cancel:true},true);
      command(state,owner,'ANSWER_PROMPT',{promptId,selectedIid:state.players[owner].hand[0].iid},true);
      const answer=command(state,owner,'ANSWER_PROMPT',{promptId,selectedIid});
      assert(!answer.events.some(e=>e.type==='LANDSCAPE_ACTIVATED'));
      state=answer.state;
      assert.equal(state.players[owner].discard.length,1);
      assert(state.players[owner].hand.some(c=>c.iid===selectedIid));
    }
  }
  assert(!state.pendingPrompt);
  assert.equal(state.players[1].deck.length,initialDeck-1);
  assert.equal(state.effectStack.length,0);
}
for(const empty of [[0],[1],[0,1]]){
  const state=setup(6);
  for(const i of empty)state.players[i].deck.push(...state.players[i].discard.splice(0));
  const next=command(state,0).state;
  assert.equal(next.pendingPrompt?.playerIndex,[1,0].find(i=>!empty.includes(i)));
}
// A turn-end discard is already in the pile when the next turn opens.
const low=setup(6);
low.moralePressure.morale[0]=120;
const ended=command(low,0);
const lost=ended.events.find(e=>e.type==='MORALE_60_HAND_DISCARDED');
assert.equal(lost.threshold,60);
const first=ended.state.pendingPrompt;
const other=command(ended.state,1,'ANSWER_PROMPT',{promptId:first.promptId,selectedIid:first.eligibleIids[0]}).state;
assert(other.pendingPrompt.eligibleIids.includes(lost.cardIid));
const recovered=command(other,0,'ANSWER_PROMPT',{promptId:other.pendingPrompt.promptId,selectedIid:lost.cardIid}).state;
assert(recovered.players[0].hand.some(c=>c.iid===lost.cardIid));
const timeout=command(ended.state,1,'END_TURN',{expirePickers:true}).state;
assert.equal(timeout.turn,7);
assert.equal(timeout.players[1].deck.length,low.players[1].deck.length-1);
assert(!timeout.pendingPrompt);
let four=setup(6,true);
for(const i of [0,1,2]) four=command(four,i).state;
for(const i of [3,0,1,2]){
  const prompt=four.pendingPrompt;
  assert.equal(prompt.seatId,i);
  const selectedIid=seat(four,i).discard[1].iid;
  four=command(four,i,'ANSWER_PROMPT',{promptId:prompt.promptId,selectedIid}).state;
  assert(seat(four,i).hand.some(c=>c.iid===selectedIid));
}
assert(!four.pendingPrompt);
console.log('The Shores of La Helena passed for timing, ownership, recovery, empty piles, draw order and four seats.');
