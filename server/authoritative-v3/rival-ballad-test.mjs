import pool from '../fate-deck-catalog.js';
import catalog from '../fate-card-catalog.js';
import {planDecision} from '../../shared/ai-v4/runtime.mjs';
import {createInitialState} from '../../shared/engine/index.mjs';
import {actions,step,own} from '../../shared/ai-v4/prove.mjs';
import assert from 'node:assert/strict';
const deck=pool.getDeckCatalog().opponentDecks.find(d=>d.baseStrategy==='ai_indie_album');
function setup(hp,extra=[],wall=false){
 const s=createInitialState({matchId:'ballad',seed:'ballad',landscapeId:'igb14',activePlayer:0,
 gameSettings:{healthPressureSeals:true,zoneControlRework:true,expandedContestedRow:true,zoneLayout444:true},
 cardDefinitions:catalog.getCardCatalog().cards,players:[{id:'p0',deckIds:deck.ids},{id:'p1',deckIds:['98']}]});
 s.turn=10;s.moralePressure.morale[0]=hp;
 const side=s.players[0];side.deck.push(...side.hand);side.hand=[];
 function take(id){const i=side.deck.findIndex(c=>c.id===id);assert(i>=0,id);return side.deck.splice(i,1)[0];}
 side.hand=['bh19','87','87','55','66',...extra].map(take);
 s.board[0][2]=['07','27','49','28'].map(take);
 s.board[1][2]=['28','28','09',wall?'20':'98'].map(take);
 const enemy=s.players[1].hand.pop()||s.players[1].deck.pop();
 enemy.baseFate=enemy.currentFate=60;s.board[2][0][0]=enemy;
 return s;
}
const pick=(s,planCache={})=>planDecision(actions(s,0),null,{canonicalState:s,playerIndex:0,planCache,difficulty:'easy'}).command;
const name=(s,c)=>[...s.players[0].hand,...own(s,0).map(e=>e.card)].find(x=>x.iid===(c.payload.cardIid||c.payload.sourceIid))?.id||c.payload.choice||c.type;
for(const [hp,expected] of [[165,'20'],[160,'33'],[150,'33']]){
 const s=setup(hp,['33','20']);assert.equal(name(s,pick(s)),expected);
}
assert.equal(pick(setup(165,[],true)).type,'ACTIVATE_EFFECT');
const cache={};let s=setup(165);s.supportCompanyUses[0]=1;
const seq=[],zones=[];
for(let i=0;i<18;i++){
 const c=pick(s,cache);seq.push(name(s,c));if(c.payload.destination)zones.push(c.payload.destination.z);
 if(c.type==='END_TURN')break;
 s=step(s,0,c);assert(s);
}

assert.deepEqual(seq,['bh19','87','87','55','66','expanded_worlds','END_TURN']);
assert.equal(zones.at(-1),zones.at(-2));
assert.equal(s.turn,10);
assert(s.moralePressure.morale[0]>160);
assert(!own(s,0).some(e=>e.card.id==='07')); // Irvine funded the burst with Maja.
for(const [hp,target] of [[165,'20'],[150,'132'],[165,null]]){
 const a=setup(hp);
 for(let i=0;i<100;i++){
   a.matchId='offers'+i;
   const offers=actions(a,0).filter(c=>c.payload.category==='protect').map(c=>c.payload.cardId);
   if(target?offers.includes(target):offers.length&&!offers.some(x=>['20','132','33'].includes(x)))break;
 }
 const cmd=pick(a);
 if(target){
   assert.equal(cmd.payload.category,'protect');assert.equal(cmd.payload.cardId,target);
   const after=step(a,0,cmd);assert(after);assert.equal(name(after,pick(after)),target);
   if(target==='132'){
     const prompt=step(after,0,pick(after));assert(prompt);
     if(!prompt.pendingPrompt){assert.equal(prompt.moralePressure.morale[0],178);continue;}
     const answer=pick(prompt);assert.equal(answer.payload.choice,'healOnly');
     assert.equal(step(prompt,0,answer).moralePressure.morale[0],178);
   }
 }else assert.equal(name(a,cmd),'bh19');
}
console.log('Ballad defense, recruitment and pre-threshold burst passed.');
