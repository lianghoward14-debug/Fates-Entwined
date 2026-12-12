import assert from 'node:assert/strict';
import {createFourPlayerState,reduceFourPlayerCommand,projectFourPlayerState} from '../../shared/engine/four-player.mjs';
import {playerForSeat} from '../../shared/engine/four-player-seats.mjs';
const defs=[{id:'05',type:'Supporter',name:'Regiment',aff:'third_great_war',fate:1,cost:0,rarity:'circle'}];
let s=createFourPlayerState({matchId:'personal-cta',seed:'cta',cardDefinitions:defs,players:Array.from({length:4},(_,i)=>({id:'p'+i,deckIds:Array(40).fill('05')}))});
for(let seat=0;seat<3;seat++){
 const view=projectFourPlayerState(s,'p'+seat),c=view.legalCommands.find(c=>c.type==='SUPPORT_COMPANY');assert(c,'Each ally has their own Call to Arms');
 const before=playerForSeat(s,seat).hand.length;
 const r=reduceFourPlayerCommand(s,{...c,matchId:s.matchId,expectedRevision:s.revision,commandId:'cta'+seat},{playerId:'p'+seat});assert(r.ok,JSON.stringify(r.rejection));s=r.state;
 assert.equal(playerForSeat(s,seat).hand.length,before+1);
 assert.equal(projectFourPlayerState(s,'p'+seat).state.supportCompanyUses[0],1);
 assert(!projectFourPlayerState(s,'p'+seat).legalCommands.some(c=>c.type==='SUPPORT_COMPANY'&&c.payload.ability==='call'));
}
console.log('PASS: three independent allied Call to Arms allowances');
