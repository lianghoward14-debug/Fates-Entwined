import assert from 'node:assert/strict';
import {allowAlliedDesperateReinforcement as allow} from '../../shared/ai/headmaster-recruitment.mjs';
import {createFourPlayerState,projectFourPlayerState,reduceFourPlayerCommand} from '../../shared/engine/four-player.mjs';
import {createFourPlayerAiDriver} from './four-player-ai.mjs';
assert(!allow({turn:1,morale:20,handCount:0,losingZones:3}));assert(!allow({turn:2,morale:20,handCount:0,losingZones:3}));
assert(!allow({turn:5,morale:200,handCount:6,losingZones:3}));assert(!allow({turn:5,morale:200,handCount:0,losingZones:0}));
assert(!allow({turn:5,morale:40,handCount:1,losingZones:3,hasPlayableAction:true}));assert(allow({turn:5,morale:40,handCount:1}));
for(const mode of ['search','timeout','stale-choice']){
 const actor={state:createFourPlayerState({matchId:'paid-'+mode,seed:'paid',cardDefinitions:[{id:'05',type:'Supporter',name:'Regiment',fate:1,cost:0,rarity:'circle'}],players:Array.from({length:4},(_,i)=>({id:'p'+i,kind:'ai',deckIds:Array(40).fill('05')}))})};
 actor.state.supportCompanyUses[0]=1;
 actor.snapshotForPlayer=i=>projectFourPlayerState(actor.state,'p'+i);
 const paid=actor.snapshotForPlayer(0).legalCommands.find(c=>c.type==='SUPPORT_COMPANY'&&c.payload.ability==='desperate');assert(paid,'Fixture must expose paid recruitment to the human rules');
 actor.dispatch=async(id,c)=>{assert(!(c.type==='SUPPORT_COMPANY'&&c.payload.ability==='desperate'));const r=reduceFourPlayerCommand(actor.state,c,{playerId:id});assert(r.ok);actor.state=r.state;return {response:{kind:'accepted'},broadcasts:[]};};
 const drive=createFourPlayerAiDriver({chooseCommand:async legal=>{assert(!legal.some(c=>c.payload?.ability==='desperate'));if(mode==='timeout')throw Error('timeout');return mode==='stale-choice'?paid:legal.find(c=>c.type==='SET_CARD');}});
 await drive(actor);assert.equal(actor.state.moralePressure.morale[0],200);
}
console.log('PASS: No opening allied Desperate Reinforcement through search, timeout or stale-result fallback; emergency criteria enforced');
