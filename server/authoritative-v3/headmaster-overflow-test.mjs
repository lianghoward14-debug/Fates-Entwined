import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import path from 'node:path';
import {SQLiteAuthorityStore} from './storage.mjs';import {AuthorityV3RoomManager} from './room-manager.mjs';
import {createFourPlayerAiDriver} from './four-player-ai.mjs';
import {playerForSeat} from '../../shared/engine/four-player-seats.mjs';
import {refreshHandLimitRequirement} from '../../shared/engine/hand-limits.mjs';
const dir=mkdtempSync(path.join(tmpdir(),'hm-full-hand-')),store=new SQLiteAuthorityStore(path.join(dir,'test.sqlite'));
try{
 const manager=new AuthorityV3RoomManager({store,allowTestMatches:true});
 for(const seat of [1,3])for(const handSize of [13,18,24]){
 const match=manager.createMatch({mode:'headmasters-challenge',matchId:'overflow-'+seat+'-'+handSize,activePlayer:seat===3?1:0,players:Array.from({length:4},(_,i)=>({id:'p'+i,kind:i===0?'human':'ai',deckIds:Array(i===3?80:40).fill('05')}))});
 const actor=manager.actor(match.matchId),player=playerForSeat(actor.state,seat);
 player.hand.push(...player.deck.splice(0,handSize-player.hand.length));
 refreshHandLimitRequirement(actor.state);
 assert.equal(actor.state.pendingHandLimit.seatId,seat);
 const start=performance.now(),view=actor.snapshotForPlayer(seat);
 assert(view.legalCommands.length>0&&view.legalCommands.length<=64);
 assert(performance.now()-start<1500,'Overflow snapshot must not enumerate millions of discard subsets');
 const result=await createFourPlayerAiDriver()(actor);
 assert.equal(result.response.kind,'accepted');
 assert.equal(playerForSeat(actor.state,seat).hand.length,12);
 assert.equal(actor.state.pendingHandLimit,null);
 console.log('PASS: seat '+seat+' discards from '+handSize+' to 12 and releases the hand-limit block in '+Math.round(performance.now()-start)+'ms');
 }
}finally{store.close();rmSync(dir,{recursive:true,force:true});}
