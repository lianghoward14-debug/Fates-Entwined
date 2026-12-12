import assert from 'node:assert/strict';
import {createFourPlayerState,reduceFourPlayerCommand,projectFourPlayerState} from '../../shared/engine/four-player.mjs';
import {playerForSeat,supporterAllowance} from '../../shared/engine/four-player-seats.mjs';
import {FourPlayerLobbies} from './four-player-lobbies.mjs';
for(const empty of [0,1,2]){
 let s=createFourPlayerState({matchId:'duo-'+empty,seed:'duo',cardDefinitions:[{id:'plain',name:'Plain',type:'Supporter',fate:1,cost:0}],players:Array.from({length:4},(_,i)=>({id:'p'+i,kind:i===empty?'empty':'human',deckIds:i===empty?[]:Array(40).fill('plain')}))});
 const allies=[0,1,2].filter(i=>i!==empty);let n=0;
 const send=(seat,type,payload={})=>{const r=reduceFourPlayerCommand(s,{matchId:s.matchId,commandId:'c'+n++,expectedRevision:s.revision,type,payload},{playerId:'p'+seat});if(r.ok)s=r.state;return r;};
 assert.equal(s.moralePressure.morale[1],300);assert.equal(supporterAllowance(s,0),2);assert(s.fourPlayer.ended[empty]);
 for(const seat of allies){
  assert.equal(projectFourPlayerState(s,'p'+seat).state.baseSupportersPerTurn,2);
  for(let c=0;c<2;c++)assert(send(seat,'SET_CARD',{cardIid:playerForSeat(s,seat).hand[0].iid,destination:{z:seat,r:2,c}}).ok);
  assert(!send(seat,'SET_CARD',{cardIid:playerForSeat(s,seat).hand[0].iid,destination:{z:seat,r:2,c:2}}).ok);
 }
 assert(send(allies[0],'END_TURN').ok);assert.equal(s.activePlayer,0);
 assert(send(allies[1],'END_TURN').ok);assert.equal(s.activePlayer,1);
 const turn=send(3,'END_TURN');assert(turn.ok);assert.equal(s.activePlayer,0);
 const draws=turn.events.filter(e=>e.type==='CARD_DRAWN'&&e.playerIndex===0);
 assert(draws.length>0);assert(draws.every(e=>allies.includes(e.seatId)));assert(s.fourPlayer.ended[empty]);
 assert.equal(playerForSeat(s,empty).hand.length,0);
}
const service=new FourPlayerLobbies({startMatch:async room=>({matchId:'duo',players:[]})});
let room=service.create('host',{deckIds:Array(40).fill('05')});
for(const seat of [1,3])room=await service.action('host',room.code,{type:'add-ai',seat,revision:room.revision});
room=await service.action('host',room.code,{type:'ready',revision:room.revision});
room=await service.action('host',room.code,{type:'start',revision:room.revision});assert.equal(room.phase,'playing');
console.log('PASS: 2v1 with every empty allied seat, two sets per ally, 300 boss morale, 2/2 handoff, correct draw seat IDs and lobby start');
