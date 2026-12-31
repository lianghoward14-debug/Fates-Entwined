import assert from 'node:assert/strict';
import {searchOrder,snapshot} from '../../src/scripts/live-rival.mjs';
import catalog from '../fate-card-catalog.js';
import pool from '../fate-deck-catalog.js';
import {objectives} from '../../shared/ai-v4/objectives-v2.mjs';
const defs=catalog.getCardCatalog().cards;
const game={players:[0,1].map(i=>({name:'p'+i,hand:[],deck:[],discard:[]})),aiPlayer:1,board:Array.from({length:3},()=>Array.from({length:3},()=>Array(4).fill(null))),turn:8};
const order=(name,kind='jorge')=>searchOrder(game,'ai_'+name,kind);
for(const deck of pool.getDeckCatalog().opponentDecks){
 const o=objectives.get(deck.baseStrategy);
 if(!o)continue;
 const first=o.steps[0].id;
 assert.equal(order(o.name)[0],first);
 game.players[1].hand=[{id:first,cost:0}];
 assert.notEqual(order(o.name)[0],first);
 game.players[1].hand=[];
}
assert.equal(order('paper_trail','lina')[0],'125');
assert.equal(order('empty_cathedral','lina')[0],'136');
game.players[1].hand=[{id:'138',cost:3}];
assert.equal(order('night_ferry','supporter')[0],'09');
game.board[0][0]=['09','98'].map(id=>({owner:1,id,type:'Supporter'})).concat(null,null);
assert.equal(order('night_ferry')[0],'110');
game._boardTurnStartSnapshots=[{turn:7,cards:[{z:0,r:2,c:1,card:{id:'98',iid:'x',owner:0,fate:1}}]},null];
assert.equal(snapshot(game,defs,'rewind',1).boardTurnStartSnapshots[0].cards.length,1);
game._boardTurnStartSnapshots[0].cards[0].card.faceDown=true;
assert.equal(snapshot(game,defs,'rewind',2).boardTurnStartSnapshots[0],null);
console.log('Live search, fuel, deployment and rewind checks passed.');

