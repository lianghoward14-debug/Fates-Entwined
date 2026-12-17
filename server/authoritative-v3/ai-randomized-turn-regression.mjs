import assert from 'node:assert/strict';
import catalog from '../fate-card-catalog.js';
import {createInitialState} from '../../shared/engine/index.mjs';
import {filterAiTargets} from '../../shared/ai/targeting.mjs';
import {createCommandOrderer} from '../../shared/ai/ordering.mjs';
import {MAX_SUPPORTERS_SET_PER_TURN as cap} from '../../shared/engine/constants.mjs';

for(const player of [0,1]){
  const state=createInitialState({matchId:'mixed-'+player,seed:'mixed',activePlayer:player,handSize:99,
    cardDefinitions:catalog.getCardCatalog().cards,
    players:[0,1].map(i=>({id:'p'+i,deckIds:['80','80','108','76','62','122','09','27']}))});
  const owner=state.players[player], row=player===0?2:0;
  const take=(id,p=player)=>{
    const hand=state.players[p].hand;
    const index=hand.findIndex(c=>c.id===id);
    assert.ok(index>=0);
    return hand.splice(index,1)[0];
  };
  const a=take('80'), b=take('80'), berkeley=take('62',1-player);
  state.board[0][row].splice(0,3,a,b,berkeley);
  const reset=owner.hand.find(c=>c.id==='108');
  const haunted=take('122'), support=take('09'), character=take('27');
  owner.deck.push(take('62'));
  owner.discard.push(support);
  const pass={type:'END_TURN',payload:{}};
  const retry=[a,b].map(c=>({type:'ACTIVATE_EFFECT',cardId:'80',manualOnly:true,deferredPicker:true,payload:{sourceIid:c.iid}}));
  const sofia={type:'CONSOLIDATE_CARD',payload:{cardIid:reset.iid}};
  const clear={type:'DISCARD_CARD',payload:{targetIid:berkeley.iid,reason:'CLEAR_BERKELEY'}};
  assert.deepEqual(filterAiTargets([...retry,sofia,clear,pass],state,player),[pass]);
  owner.hand.push(haunted);
  state.supportersSetForCapThisTurn[player]=cap-1;
  const set={type:'SET_CARD',payload:{cardIid:haunted.iid,destination:{z:1,r:row,c:0}}};
  const rank=createCommandOrderer(state,player);
  assert.ok(rank(set)<rank(pass));
  owner.discard.push(character);
  const live=createCommandOrderer(state,player);
  assert.ok(live(set)>live(pass));
}
console.log('Randomized turn safeguards passed for both seats.');
