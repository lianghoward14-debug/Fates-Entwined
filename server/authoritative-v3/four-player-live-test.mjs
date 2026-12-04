import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {SQLiteAuthorityStore} from './storage.mjs';
import {AuthorityV3RoomManager} from './room-manager.mjs';
const dir=mkdtempSync(path.join(tmpdir(),'fate-four-'));
const store=new SQLiteAuthorityStore(path.join(dir,'test.sqlite'));
const manager=new AuthorityV3RoomManager({store,allowTestMatches:true});
const created=manager.createMatch({mode:'headmasters-challenge',matchId:'headmaster-live-test',players:Array.from({length:4},(_,i)=>({id:'human'+i,deckIds:Array(40).fill('08')}))});
assert.equal(created.players.length,4);
let actor=manager.actor(created.matchId);
for(let seat=0;seat<4;seat++){
 const credential=created.players[seat];assert.equal(manager.authenticate(created.matchId,credential.playerId,credential.token).seat,seat);
 const snapshot=actor.snapshotForPlayer(seat);assert.equal(snapshot.seatId,seat);assert.equal(snapshot.playerIndex,seat===3?1:0);
 assert.equal(snapshot.state.players[snapshot.playerIndex].id,'human'+seat);
}
for(let seat=0;seat<3;seat++){
 const outcome=await actor.dispatch('human'+seat,{matchId:created.matchId,commandId:'end'+seat,expectedRevision:0,type:'END_TURN',payload:{}});
 assert.equal(outcome.response.kind,'accepted',JSON.stringify(outcome.response.rejection));assert.equal(outcome.broadcasts.length,4);
}
assert.equal(actor.state.activePlayer,1);
const sizes=actor.state.fourPlayer.seats.slice(0,3).map(seat=>seat.player.hand.length);
const bossEnd=await actor.dispatch('human3',{type:'END_TURN',payload:{},matchId:created.matchId,commandId:'boss-end',expectedRevision:actor.state.revision});
assert.equal(bossEnd.response.kind,'accepted',JSON.stringify(bossEnd.response.rejection));
assert.equal(actor.state.activePlayer,0);
for(let seat=0;seat<3;seat++)assert.equal(actor.snapshotForPlayer(seat).state.players[0].hand.length,sizes[seat]+1);
const before=actor.state.revision;manager.actors.clear();actor=manager.actor(created.matchId);assert.equal(actor.state.revision,before);
assert.equal(actor.snapshotForPlayer(2).state.players[0].id,'human2');
store.close();rmSync(dir,{recursive:true,force:true});console.log('PASS: four authenticated seats, private snapshots, broadcasts, quorum, durable replay');
