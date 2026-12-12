import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import path from 'node:path';
import {SQLiteAuthorityStore} from './storage.mjs';import {AuthorityV3RoomManager} from './room-manager.mjs';
import {createFourPlayerAiDriver,readyFourPlayerAiSeats} from './four-player-ai.mjs';
const dir=mkdtempSync(path.join(tmpdir(),'four-ai-')),store=new SQLiteAuthorityStore(path.join(dir,'test.sqlite'));
try{
 const manager=new AuthorityV3RoomManager({store,allowTestMatches:true});
 const match=manager.createMatch({mode:'headmasters-challenge',matchId:'ai-four-test',players:Array.from({length:4},(_,i)=>({id:'p'+i,kind:i===0?'human':'ai',deckIds:Array(40).fill('05')}))});
 const actor=manager.actor(match.matchId),drive=createFourPlayerAiDriver();
 assert.equal(actor.snapshotForPlayer(3).state.players[1].hand.length,9);
 assert.equal(actor.snapshotForPlayer(0).state.players[0].hand.length,6);
 let headmasterPlaced=false;
 assert.deepEqual(readyFourPlayerAiSeats(actor.state),[]);
 await actor.dispatch('p0',{matchId:match.matchId,commandId:'human-end',expectedRevision:0,type:'END_TURN',payload:{}});
 for(let n=0;n<90 && actor.state.turn<3;n++){
  const before=actor.state.revision,side=actor.state.activePlayer,cards=actor.state.board.flat(2).filter(Boolean).length;
  const result=await drive(actor);
  if(side===1&&actor.state.board.flat(2).filter(Boolean).length>cards)headmasterPlaced=true;
  assert(result,'AI stalled on turn '+actor.state.turn);assert.equal(result.response.kind,'accepted',JSON.stringify(result.response.rejection));assert(actor.state.revision>before);
 }
 assert(actor.state.turn>=3,'AI did not finish allied and Headmaster turns');
 assert(headmasterPlaced,'Headmaster skipped its turn without placing an available card');
 for(const failure of ['timeout','rejection','repeated-rejection','stale-plan']){
  const recovery=manager.createMatch({mode:'headmasters-challenge',matchId:'ai-four-'+failure,activePlayer:1,players:Array.from({length:4},(_,i)=>({id:'p'+i,kind:i===0?'human':'ai',deckIds:Array(40).fill('05')}))});
  const recoveryActor=manager.actor(recovery.matchId);
  let rejected=false;
  const rejectedCommands=new Set();
  const dispatch=recoveryActor.dispatch.bind(recoveryActor);
  recoveryActor.dispatch=async(...args)=>{
   if(failure==='repeated-rejection'){
    const signature=JSON.stringify({type:args[1].type,payload:args[1].payload});
    assert(!rejectedCommands.has(signature),'AI retried a rejected action without a state change');
    if(rejectedCommands.size<2){rejectedCommands.add(signature);return {response:{kind:'rejected',rejection:{code:'TEST_REJECTED_MOVE'}}};}
   }
   if(failure==='rejection'&&!rejected){rejected=true;return {response:{kind:'rejected',rejection:{code:'TEST_REJECTED_MOVE'}}};}
   return dispatch(...args);
  };
  const recover=createFourPlayerAiDriver({chooseCommand:async legal=>{
   if(failure==='timeout')throw new Error('Test worker timeout');
   if(failure==='stale-plan')return {type:'SET_CARD',payload:{cardIid:'stale-card',destination:{z:0,r:0,c:0}}};
   return legal.find(c=>c.type==='SET_CARD');
  }});
  let result=await recover(recoveryActor);
  if(failure==='repeated-rejection')result=await recover(recoveryActor);
  assert.equal(result.response.kind,'accepted',JSON.stringify(result.response));
  assert.equal(recoveryActor.state.activePlayer,1,'A failed decision must not end the Headmaster turn: '+failure+' '+JSON.stringify(result.response));
  assert(recoveryActor.state.board.flat(2).some(card=>card?.owner===1),'Headmaster must play an available card after '+failure);
 }
 const stranded=manager.createMatch({mode:'headmasters-challenge',matchId:'allied-ready-fairness',players:Array.from({length:4},(_,i)=>({id:'p'+i,kind:i===0?'human':'ai',deckIds:Array(40).fill('05')}))});
 const strandedActor=manager.actor(stranded.matchId);
 await strandedActor.dispatch('p0',{matchId:stranded.matchId,commandId:'ready-human',expectedRevision:0,type:'END_TURN',payload:{}});
 const snapshot=strandedActor.snapshotForPlayer.bind(strandedActor);
 strandedActor.snapshotForPlayer=seat=>{const view=snapshot(seat);return seat===1?{...view,legalCommands:[]}:view;};
 const fairDriver=createFourPlayerAiDriver({chooseCommand:async legal=>legal.find(c=>c.type==='SET_CARD')||legal[0]});
 const fairResult=await fairDriver(strandedActor);
 assert.equal(fairResult?.response.kind,'accepted','An ally without commands must not strand the next ready AI');
 assert(strandedActor.state.board.flat(2).some(card=>card?.seatId===2),'The second ally must be able to act');
 console.log('PASS: A blocked allied seat does not starve another ready ally');
 console.log('PASS: AI waits for human end turn, both allies finish, Headmaster finishes');
 console.log('PASS: Headmaster plays through worker timeout and rejected first move');
}finally{store.close();rmSync(dir,{recursive:true,force:true});}

