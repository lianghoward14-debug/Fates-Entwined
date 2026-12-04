import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import path from 'node:path';
import {SQLiteAuthorityStore} from './storage.mjs';import {AuthorityV3RoomManager} from './room-manager.mjs';
import {createFourPlayerAiDriver,readyFourPlayerAiSeats} from './four-player-ai.mjs';
const dir=mkdtempSync(path.join(tmpdir(),'four-ai-')),store=new SQLiteAuthorityStore(path.join(dir,'test.sqlite'));
try{
 const manager=new AuthorityV3RoomManager({store,allowTestMatches:true});
 const match=manager.createMatch({mode:'headmasters-challenge',matchId:'ai-four-test',players:Array.from({length:4},(_,i)=>({id:'p'+i,kind:i===0?'human':'ai',deckIds:Array(40).fill('08')}))});
 const actor=manager.actor(match.matchId),drive=createFourPlayerAiDriver();
 assert.deepEqual(readyFourPlayerAiSeats(actor.state),[]);
 await actor.dispatch('p0',{matchId:match.matchId,commandId:'human-end',expectedRevision:0,type:'END_TURN',payload:{}});
 for(let n=0;n<90 && actor.state.turn<3;n++){
  const before=actor.state.revision;const result=await drive(actor);
  assert(result,'AI stalled on turn '+actor.state.turn);assert.equal(result.response.kind,'accepted',JSON.stringify(result.response.rejection));assert(actor.state.revision>before);
 }
 assert(actor.state.turn>=3,'AI did not finish allied and Headmaster turns');
 console.log('PASS: AI waits for human end turn, both allies finish, Headmaster finishes');
}finally{store.close();rmSync(dir,{recursive:true,force:true});}
