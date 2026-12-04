import assert from 'node:assert/strict';
import {createFourPlayerState,reduceFourPlayerCommand,projectFourPlayerState} from '../../shared/engine/four-player.mjs';
import {playerForSeat} from '../../shared/engine/four-player-seats.mjs';
let s=createFourPlayerState({matchId:'reaction-test',seed:'reaction',activePlayer:1,cardDefinitions:[{id:'56',name:'Lydia',type:'Supporter',fate:1,cost:0},{id:'08',name:'Plain',type:'Supporter',fate:1,cost:0},{id:'113',name:'Oligarch',type:'Supporter',fate:1,cost:0}],players:Array.from({length:4},(_,i)=>({id:'p'+i,deckIds:Array(30).fill(i===3?'113':'56')}))});
for(const seat of [0,1]){
 const card=playerForSeat(s,seat).hand.shift();card.faceDown=false;
 s.board[seat][2][0]=card;
}
let n=0;
function send(seat,type,payload){const r=reduceFourPlayerCommand(s,{matchId:s.matchId,commandId:'r'+(++n),expectedRevision:s.revision,type,payload},{playerId:'p'+seat});if(r.ok)s=r.state;return r;}
assert(send(3,'SET_CARD',{cardIid:s.players[1].hand[0].iid,destination:{z:0,r:0,c:0}}).ok);
assert.equal(s.pendingPrompt.type,'REACTION');
assert.deepEqual(s.pendingPrompt.eligibleSeatIds.sort(),[0,1]);
const p0=projectFourPlayerState(s,'p0'),p1=projectFourPlayerState(s,'p1');
assert(p0.state.pendingPrompt.options.every(o=>o.seatId===0));
assert(p1.state.pendingPrompt.options.every(o=>o.seatId===1));
assert.equal(send(0,'ANSWER_PROMPT',{promptId:s.pendingPrompt.promptId,choice:'NEGATE',reactionIid:s.board[1][2][0].iid}).ok,false);
assert(send(0,'ANSWER_PROMPT',{promptId:s.pendingPrompt.promptId,choice:'DECLINE'}).ok);
assert.deepEqual(s.pendingPrompt.eligibleSeatIds,[1]);
assert(send(1,'ANSWER_PROMPT',{promptId:s.pendingPrompt.promptId,choice:'NEGATE',reactionIid:s.board[1][2][0].iid}).ok);
assert.equal(s.pendingPrompt,null);
console.log('PASS: reactions are owner-only; one ally declining preserves another ally reaction');
