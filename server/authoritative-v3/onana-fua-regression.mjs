import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createInitialState} from '../../shared/engine/index.mjs';
import {effectiveFate} from '../../shared/engine/modifiers.mjs';
import {takeFromHandToBoard} from './test-helpers.mjs';
const cards=createRequire(import.meta.url)('../fate-card-catalog.js').getCardCatalog().cards;
const state=createInitialState({matchId:'fua',seed:'garden',cardDefinitions:cards,handSize:99,
  players:[{id:'a',deckIds:['136','32','32']},{id:'b',deckIds:Array(12).fill('32')}]});
const place=(player,id,r,c,z=0)=>takeFromHandToBoard(state,player,id,{z,r,c});
const fate=card=>effectiveFate(state,card);
const fua=place(0,'136',2,0);
import {createPlacementPrior} from '../../shared/ai/card-placement.mjs';
import {boardEntries} from '../../shared/engine/selectors.mjs';
const pressure=(z,tributeIids=[])=>createPlacementPrior(state,1,boardEntries(state))(
  {type:'SET_CARD',payload:{destination:{z,r:0,c:0},tributeIids}},state.players[1].hand[0]);
assert(pressure(0)>pressure(1));
fua.contributesAuras=false;
assert.equal(pressure(0),pressure(1));
fua.contributesAuras=true;
const size=state.board[0].flat().length;
assert.equal(fate(fua),7+3*(size-1));
const friend=place(0,'32',2,1);
const away=place(0,'32',2,0,1);
assert.equal(fate(away),away.currentFate);
let empty=size-2;
for(const [r,row] of state.board[0].entries()){
  for(const [c,cell] of row.entries()){
    if(cell) continue;
    assert.equal(fate(friend),friend.currentFate+3*empty);
    assert.equal(fate(fua),7+3*empty);
    const enemy=place(1,'32',r,c);
    assert.equal(fate(enemy),enemy.currentFate);
    assert.equal(pressure(0,[enemy.iid]),0);
    assert(pressure(1,[enemy.iid])<0);
    empty--;
  }
}
assert.equal(fate(fua),7);
assert.equal(fate(friend),friend.currentFate);
state.board[0][0][0]=null;
assert.equal(fate(fua),10);
fua.contributesAuras=false;
assert.equal(fate(friend),friend.currentFate);
assert.equal(fate(fua),7);
console.log('Onana Fua aura passed',size,'squares');
