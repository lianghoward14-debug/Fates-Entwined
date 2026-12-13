import {tmpdir} from 'node:os';
import path from 'node:path';
import {unlinkSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createFourPlayerState,projectFourPlayerState,reduceFourPlayerCommand} from '../../shared/engine/four-player.mjs';
import {headmasterCallToArmsUses} from '../../shared/support-company.mjs';
import {seatsOnSide,playerForSeat,supporterAllowance} from '../../shared/engine/four-player-seats.mjs';
import {readyFourPlayerAiSeats} from './four-player-ai.mjs';
import {CAMPAIGN_BOSS_DECKS,campaignBossDeck} from './campaign-boss-decks.mjs';
import {multiplayerEligibleCardIds} from '../../shared/engine/index.mjs';
const eligible=new Set(multiplayerEligibleCardIds());
assert.equal(CAMPAIGN_BOSS_DECKS.length,50);
assert.equal(new Set(CAMPAIGN_BOSS_DECKS.map(d=>campaignBossDeck(d.id).sort().join(','))).size,50);
for(const d of CAMPAIGN_BOSS_DECKS){const size=campaignBossDeck(d.id).length;assert(size>=40 && size<=60,d.name);assert(campaignBossDeck(d.id).every(id=>eligible.has(id)));}
for(const humans of [1,2,3]){
 let state=createFourPlayerState({matchId:'human-party-'+humans,seed:'party',cardDefinitions:[{id:'plain',type:'Supporter',fate:1,cost:0}],players:Array.from({length:4},(_,i)=>({id:'p'+i,kind:i===3?'ai':i<humans?'human':'empty',deckIds:i<humans||i===3?Array(40).fill('plain'):[]}))});
 assert.deepEqual(seatsOnSide(0,state),Array.from({length:humans},(_,i)=>i));
 let serial=0;
 const end=seat=>{
   while(state.pendingHandLimit){
     const command=projectFourPlayerState(state,'p'+seat).legalCommands[0];
     assert(command,'active seat must be able to discard');
     const discard=reduceFourPlayerCommand(state,{...command,matchId:state.matchId,commandId:'discard-'+(++serial),expectedRevision:state.revision},{playerId:'p'+seat});
     assert(discard.ok);state=discard.state;
   }
   const result=reduceFourPlayerCommand(state,{matchId:state.matchId,commandId:'end-'+(++serial),expectedRevision:state.revision,type:'END_TURN',payload:{}},{playerId:'p'+seat});assert(result.ok,JSON.stringify(result));state=result.state;};
 for(let round=0;round<3;round++){
  assert.deepEqual(readyFourPlayerAiSeats(state),[]);
  for(let seat=0;seat<humans;seat++){end(seat);assert.equal(state.activePlayer,seat===humans-1?1:0);}
  assert.deepEqual(readyFourPlayerAiSeats(state),[3]);end(3);assert.equal(state.activePlayer,0);
  for(let seat=humans;seat<3;seat++){assert.equal(playerForSeat(state,seat).hand.length,0);assert.equal(state.fourPlayer.ended[seat],true);}
 }
}
console.log('PASS: 50 unique eligible 40-60 card decks; solo, two- and three-human turn cycles; no AI companions or empty-seat draws');
import {SQLiteAuthorityStore} from './storage.mjs';
import {AuthorityV3RoomManager} from './room-manager.mjs';
const database=path.join(tmpdir(),'campaign-boss-'+process.pid+'-'+Date.now()+'.sqlite');
const store=new SQLiteAuthorityStore(database);
const manager=new AuthorityV3RoomManager({store});
for(const humans of [1,2,3]){
 const created=manager.createMatch({mode:'headmasters-challenge',matchId:'campaign-broadcast-'+humans,campaign:{id:'test',bossDeckId:'boss-50',partyMorale:200,headmasterMorale:400},players:Array.from({length:4},(_,i)=>({id:'p'+i,kind:i===3?'ai':i<humans?'human':'empty',deckIds:i===3?campaignBossDeck('boss-50'):i<humans?Array(40).fill('95'):[]}))});
 assert.equal(created.players.length,humans+1);
 const actor=manager.actor(created.matchId);
 if(humans>=2){
   const battle=actor.state;
   assert.equal(battle.campaign.bossDeckId,'boss-50');
   assert.equal(battle.players[1].deck.length+battle.players[1].hand.length,60);
   assert.deepEqual(battle.moralePressure.morale,[200,humans===2?300:400]);
   assert.equal(headmasterCallToArmsUses(battle.fourPlayer.seats),humans===2?4:6);
   assert.equal(supporterAllowance(battle,0),humans===2?2:1);
   assert.equal(supporterAllowance(battle,1),3);
 }
 for(let i=0;i<humans;i++){
  const result=await actor.dispatch('p'+i,{matchId:created.matchId,commandId:'e'+i,expectedRevision:actor.state.revision,type:'END_TURN',payload:{}});
  assert.equal(result.response.kind,'accepted');assert.equal(result.broadcasts.length,humans+1);
 }
 assert.equal(actor.state.activePlayer,1);
}
store.close();unlinkSync(database);
console.log('PASS: production campaign duplicate allowance, human-only credentials and broadcasts');
