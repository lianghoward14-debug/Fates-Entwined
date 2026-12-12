import assert from 'node:assert/strict';
import {createFourPlayerState,projectFourPlayerState} from '../../shared/engine/four-player.mjs';
import {headmasterCallToArmsUses} from '../../shared/support-company.mjs';
for(const count of [2,3]){
 const s=createFourPlayerState({matchId:'cta-limit-'+count,seed:'cta',activePlayer:1,cardDefinitions:[{id:'05',type:'Supporter',name:'Regiment',fate:1,cost:0,rarity:'circle'}],players:Array.from({length:4},(_,i)=>({id:'p'+i,kind:i===2&&count===2?'empty':'ai',deckIds:i===2&&count===2?[]:Array(40).fill('05')}))});
 const limit=count===2?4:6;assert.equal(headmasterCallToArmsUses(s.fourPlayer.seats),limit);assert.equal(s.supportCompanyUses[1],0);
 for(let used=0;used<=limit;used++){
  s.supportCompanyUses[1]=used;
  const legal=projectFourPlayerState(s,'p3').legalCommands;
  assert.equal(legal.some(c=>c.type==='SUPPORT_COMPANY'&&c.payload.ability==='call'),used<limit);
  assert.equal(legal.some(c=>c.type==='SUPPORT_COMPANY'&&c.payload.ability==='desperate'),used===limit);
 }
}
console.log('PASS: 2v1 starts with four free calls; 3v1 retains six; desperate reinforcement remains separate');
