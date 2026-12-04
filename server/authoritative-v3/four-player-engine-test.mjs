import assert from 'node:assert/strict';
import {createFourPlayerState,reduceFourPlayerCommand,projectFourPlayerState} from '../../shared/engine/four-player.mjs';
import {playerForSeat} from '../../shared/engine/four-player-seats.mjs';
import {collectInvariantViolations} from '../../shared/engine/invariants.mjs';
let state=createFourPlayerState({matchId:'four-test',seed:'four',
  cardDefinitions:[{id:'test-plain',name:'Plain',type:'Supporter',fate:4,cost:0}],
  players:Array.from({length:4},(_,i)=>({id:'p'+i,deckIds:Array(25).fill('test-plain')}))});
let serial=0;
function run(seat,type,payload={}){
  const result=reduceFourPlayerCommand(state,{matchId:state.matchId,commandId:'c'+(++serial),expectedRevision:state.revision,type,payload},{playerId:'p'+seat});
  if(result.ok)state=result.state;
  return result;
}
assert.deepEqual(collectInvariantViolations(state),[]);
for(let seat=0;seat<3;seat++){
  const iid=playerForSeat(state,seat).hand[0].iid;
  let result=run(seat,'SET_CARD',{cardIid:iid,destination:{z:seat,r:2,c:0}});
  assert(result.ok,JSON.stringify(result));
  result=run(seat,'SET_CARD',{cardIid:playerForSeat(state,seat).hand[0].iid,destination:{z:seat,r:2,c:1}});
  assert.equal(result.ok,false,'each ally has a separate one-set allowance');
}
assert.equal(run(0,'SET_CARD',{cardIid:playerForSeat(state,1).hand[0].iid,destination:{z:0,r:2,c:2}}).ok,false,'cannot play an ally hand');
const boss=projectFourPlayerState(state,'p3');
assert(boss.state.fourPlayer.seats.slice(0,3).every(seat=>seat.hand.every(card=>card.hidden && !card.id)),'boss cannot receive allied private hands');
assert(projectFourPlayerState(state,'p0').state.fourPlayer.seats.slice(0,3).every(seat=>seat.hand),'allies may view each other');
for(let seat=0;seat<3;seat++){
  const result=run(seat,'END_TURN');assert(result.ok,JSON.stringify(result));
  assert.equal(state.activePlayer,seat===2?1:0,'only the third ally ends the shared turn');
}
for(let i=0;i<3;i++)assert(run(3,'SET_CARD',{cardIid:playerForSeat(state,3).hand[0].iid,destination:{z:i,r:0,c:0}}).ok);
assert.equal(run(3,'SET_CARD',{cardIid:playerForSeat(state,3).hand[0].iid,destination:{z:0,r:0,c:1}}).ok,false);
console.log('PASS: four independent hands, personal Supporter limits, 3/3 end quorum, opponent privacy, Headmaster allowance');
