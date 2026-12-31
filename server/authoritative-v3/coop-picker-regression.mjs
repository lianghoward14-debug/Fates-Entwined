import assert from 'node:assert/strict';
import {createFourPlayerState,reduceFourPlayerCommand,projectFourPlayerState} from '../../shared/engine/four-player.mjs';
import {playerForSeat} from '../../shared/engine/four-player-seats.mjs';
import catalog from '../fate-card-catalog.js';
const fresh=(cardId='60')=>createFourPlayerState({matchId:'coop',seed:'test',activePlayer:0,cardDefinitions:catalog.getCardCatalog().cards,players:Array.from({length:4},(_,i)=>({id:'p'+i,deckIds:Array(30).fill(cardId)}))});
let s=fresh();
const view=i=>projectFourPlayerState(s,'p'+i);
let n=0;
function send(i,{type,payload}){const r=reduceFourPlayerCommand(s,{type,payload,expectedRevision:s.revision,matchId:s.matchId,commandId:'cmd'+(++n)},{playerId:'p'+i});if(!r.ok)throw Error(JSON.stringify(r.rejection));s=r.state;}
const set=i=>send(i,view(i).legalCommands.find(c=>c.type==='SET_CARD'));

function place(id,r,c){let card=playerForSeat(s,0).hand.shift();Object.assign(card,{id,type:id==='62'?'Supporter':'Character',faceDown:false});s.board[0][r][c]=card;return card.iid}
function activate(sourceIid){send(0,{type:'ACTIVATE_EFFECT',payload:{sourceIid,userActivated:true}})}

for(const order of [[0,1,2],[2,1,0],[1,2,0]]){
  s=fresh();
  const choices=[];
  for(const i of [0,1,2]){
    assert.equal(view(i).state.pendingPrompt,null);
    set(i);
    choices.push(view(i).legalCommands[0]);
  }
  assert.throws(()=>send(1,choices[0]),/PROMPT/);
  for(const i of order){
    send(i,choices[i]);
    assert(playerForSeat(s,i).hand.some(c=>c.iid===choices[i].payload.selectedIid));
  }
  assert(!s.pendingPrompt && !s.fourPlayer.parkedPickers);
}
s=fresh();
import {bindSeat} from '../../shared/engine/four-player-seats.mjs';
import {applyOperation} from '../../shared/engine/operations.mjs';
function draw(i){bindSeat(s,i);applyOperation({state:s,events:[],ruleEvents:[]},{type:'DRAW_CARD',playerIndex:0,count:1});return s.players[0].hand.at(-1).currentFate}
const id=place('40',2,0);
activate(id);

assert.equal(draw(1),1);
assert.equal(draw(0),8);
assert(view(0).legalCommands.some(c=>c.payload.sourceIid===id));
activate(id);
assert.equal(draw(0),8);
assert.throws(()=>activate(id));
s=fresh();
const displaced=place('62',0,0),home=place('62',2,1);
activate(place('38',2,0));
assert.deepEqual(s.pendingPrompt.eligibleIids,[home]);
assert.throws(()=>send(0,{type:'ANSWER_PROMPT',payload:{promptId:s.pendingPrompt.promptId,selectedIid:displaced}}));
s=fresh('09');
Object.assign(playerForSeat(s,0).hand[0],{id:'bh24'});
set(0);
assert(s.statuses.some(status=>status.type==='NEXT_SUPPORTER_SET_EXEMPT'&&status.seatId===0));
set(1);
assert.equal(s.supportersSetThisTurn[0],1);
assert(s.statuses.some(status=>status.type==='NEXT_SUPPORTER_SET_EXEMPT'));
const bonus=view(0).legalCommands.find(c=>c.type==='SET_CARD'&&c.payload.armyOrdersSeatId==null);
send(0,bonus);
assert.equal(s.board.flat(2).find(c=>c?.iid===bonus.payload.cardIid).currentFate,5);
assert.equal(s.supportersSetThisTurn[0],1);
assert(!s.statuses.some(status=>status.type==='NEXT_SUPPORTER_SET_EXEMPT'));
s=fresh('28');
const army=i=>view(i).legalCommands.find(c=>c.type==='SET_CARD_FROM_DECK');
for(const i of [0,1,2]){
  send(i,army(i));
  assert.equal(s.supportersSetThisTurn[0],0);
}
for(const i of [0,1,2])assert.equal(army(i),undefined);
console.log('PASS: independent allied searches, Christopher charges, Jake targets and Army of Exiles limits');
