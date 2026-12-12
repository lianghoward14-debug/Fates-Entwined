import assert from 'node:assert/strict';
import {createInitialState} from '../../shared/engine/state.mjs';
import {reduceCommand} from '../../shared/engine/reducer.mjs';
import {createFourPlayerState,reduceFourPlayerCommand} from '../../shared/engine/four-player.mjs';
import {applyOperation} from '../../shared/engine/operations.mjs';
import {addSupportCompanyCard} from '../../shared/engine/support-company.mjs';
import {playerForSeat} from '../../shared/engine/four-player-seats.mjs';
import {command} from './test-helpers.mjs';

const ali={id:'bh03',name:'Ali, The Indomitable',type:'Improvisor',aff:'expanded_worlds',rarity:'triangle',fate:4,cost:2};
const make=(four=false,side=0)=> (four?createFourPlayerState:createInitialState)({matchId:'ali-arrival',seed:'ali-arrival',handSize:0,
 activePlayer:side,landscapeId:'igb21',cardDefinitions:[ali],
 players:Array.from({length:four?4:2},(_,i)=>({id:'p'+i,deckIds:[]}))});
for(const four of [false,true])for(const side of [0,1]){
 const state=make(four,side),id='p'+(four&&side===1?3:side);
 const result=(four?reduceFourPlayerCommand:reduceCommand)(state,command(state,id,1,'ACTIVATE_LANDSCAPE',{cardIds:['bh03']}),{playerId:id});
 assert.equal(result.ok,true,JSON.stringify(result));
 assert.equal(result.state.players[side].hand.length,0,'Moffitt must not retain Ali');
 const recipients=four?(side===1?[0,1,2]:[3]):[1-side];
 for(const seat of recipients){
  const hand=four?playerForSeat(result.state,seat).hand:result.state.players[seat].hand;
  assert.equal(hand.length,1);assert.equal(hand[0].id,'bh03');
  assert(hand[0].statuses.includes('HAND_EFFECT_IMMUNE'));
  if(four)assert.equal(hand[0].seatId,seat);
 }
}
for(const method of ['draw','search','discard-return','recruit']){
 const state=make(),ctx={state,events:[],ruleEvents:[]};
 if(method==='recruit')addSupportCompanyCard(ctx,0,'bh03');
 else{
  const card={...ali,iid:'ali',owner:0,controller:0,baseFate:4,currentFate:4,statuses:[],counters:{}};
  state.players[0][method==='discard-return'?'discard':'deck'].push(card);
  applyOperation(ctx,method==='draw'?{type:'DRAW_CARD',playerIndex:0,count:1}:{type:'TRANSFER_CARDS',playerIndex:0,targetIids:['ali'],destinationPile:'hand'});
 }
 assert.equal(state.players[0].hand.length,0,method);assert.equal(state.players[1].hand[0]?.id,'bh03',method);
 assert.equal(ctx.events.filter(e=>e.reason==='ALI_INDOMITABLE').length,1,method+' transfers once');
}
console.log('PASS: Ali transfers after Moffitt in both modes and directions, draw, search, discard return, and recruitment');
