import assert from 'node:assert/strict';
import {createInitialState} from '../../shared/engine/state.mjs';
import {reduceCommand} from '../../shared/engine/reducer.mjs';
import {createFourPlayerState,reduceFourPlayerCommand} from '../../shared/engine/four-player.mjs';
import {playerForSeat} from '../../shared/engine/four-player-seats.mjs';
const cardDefinitions=[{id:'plain',name:'Plain',type:'Supporter',fate:2,cost:0}];
const players=Array.from({length:4},(_,i)=>({id:'p'+i,deckIds:Array(30).fill('plain')}));
const normal=()=>createInitialState({matchId:'normal',seed:'normal',cardDefinitions,players:players.slice(0,2),requireTurnChoice:false});
let before=normal(),four=createFourPlayerState({matchId:'four',seed:'four',cardDefinitions,players}),after=normal();
assert.deepEqual(before,after);
for(let seat=0;seat<3;seat++){
 const result=reduceFourPlayerCommand(four,{matchId:'four',expectedRevision:0,commandId:'set'+seat,type:'SET_CARD',payload:{cardIid:playerForSeat(four,seat).hand[0].iid,destination:{z:seat,r:2,c:0}}},{playerId:'p'+seat});
 assert(result.ok,JSON.stringify(result.rejection));four=result.state;
}
assert.equal(four.board.flat(2).filter(Boolean).length,3);
const count=after.players[1].hand.length;
const end=reduceCommand(after,{matchId:'normal',commandId:'end',expectedRevision:after.revision,type:'END_TURN',payload:{}},{playerIndex:0});
assert(end.ok,JSON.stringify(end.rejection));assert.equal(end.state.players[1].hand.length,count+1);
assert.equal(end.state.fourPlayer,undefined);
console.log('PASS: concurrent allied sets; normal matches retain normal state and one-card draw');
