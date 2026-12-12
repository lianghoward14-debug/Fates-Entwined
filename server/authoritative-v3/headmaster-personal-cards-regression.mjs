import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createFourPlayerState} from '../../shared/engine/four-player.mjs';
import {bindSeat,playerForSeat} from '../../shared/engine/four-player-seats.mjs';
import {collectTriggeredOperations} from '../../shared/engine/triggers.mjs';
import {applyOperation} from '../../shared/engine/operations.mjs';
const cardDefinitions=createRequire(import.meta.url)('../fate-card-catalog.js').getCardCatalog().cards;
const state=createFourPlayerState({matchId:'personal',seed:'personal',cardDefinitions,handSize:6,
 players:Array.from({length:4},(_,i)=>({id:'p'+i,deckIds:['110','32','33','34']}))});
const put=(seat,id,z,r,c)=>{
 const p=playerForSeat(state,seat),index=p.hand.findIndex(card=>card.id===id);
 assert(index>=0);const card=p.hand.splice(index,1)[0];
 card.owner=card.controller=seat===3?1:0;card.seatId=seat;state.board[z][r][c]=card;return card;
};
const sebastian=put(0,'110',0,1,0),other=put(1,'32',1,2,0),own=put(0,'32',0,2,0);
state.fourPlayer.actorSeat=1;bindSeat(state,1);
assert.equal(collectTriggeredOperations(state,{type:'CARD_CONSOLIDATED',playerIndex:0,cardIid:other.iid}).filter(op=>op.reason==='FISHMONGER').length,0,'ally must not trigger Sebastian');
state.fourPlayer.actorSeat=0;bindSeat(state,0);
assert.equal(collectTriggeredOperations(state,{type:'CARD_CONSOLIDATED',playerIndex:0,cardIid:own.iid}).filter(op=>op.reason==='FISHMONGER').length,1,'owner triggers Sebastian');
bindSeat(state,1);
applyOperation({state,events:[],ruleEvents:[]},{type:'DISCARD_CARD',targetIid:sebastian.iid,bypassReaction:true});
assert(playerForSeat(state,0).discard.some(card=>card.iid===sebastian.iid),'discard goes to original seat while another seat acts');
assert(!playerForSeat(state,1).discard.some(card=>card.iid===sebastian.iid));
bindSeat(state,0);assert(state.players[0].discard.some(card=>card.iid===sebastian.iid));
bindSeat(state,2);assert(!state.players[0].discard.some(card=>card.iid===sebastian.iid),'retrieval sees only acting player discard');
console.log('PASS: personal Headmaster triggers and discard ownership');
