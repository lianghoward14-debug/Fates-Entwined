import assert from 'node:assert/strict';
import catalog from '../fate-card-catalog.js';
import {createInitialState,legalCommandTemplates,simulateCommand} from '../../shared/engine/index.mjs';
import {createCommandOrderer} from '../../shared/ai/ordering.mjs';
import {evaluatePosition} from '../../shared/ai/position.mjs';
import {zoneScore} from '../../shared/engine/scoring.mjs';
import {boardPriorities,chooseCommand} from '../../shared/ai/policy.mjs';

const state=createInitialState({matchId:'fate-growth',seed:'fate-growth',handSize:6,
  cardDefinitions:catalog.getCardCatalog().cards,players:[{id:'p0',deckIds:['124','98','98','73']},{id:'p1',deckIds:['98']}],
  gameSettings:{healthPressureSeals:true,pressureCardReworks:true,zoneControlRework:true}});
state.turn=7; state.supportCompanyUses=[1,1];
const hand=state.players[0].hand;
for(const [i,id] of ['98','98','73'].entries()){
  const card=hand.splice(hand.findIndex(c=>c.id===id),1)[0];
  state.board[0][1][i]=card;
}
const legal=legalCommandTemplates(state,0).filter(c=>c.type!=='CONCEDE');
const options=legal.filter(c=>c.type==='CONSOLIDATE_CARD');
const rank=createCommandOrderer(state,0);
const alpine=state.board[0][1][2].iid;
const transfer=options.find(c=>c.payload.tributeIids.includes(alpine));
assert(transfer,'expected an ALPINE consolidation');
const plain=options.find(c=>!c.payload.tributeIids.includes(alpine) && JSON.stringify(c.payload.destination)===JSON.stringify(transfer.payload.destination));
assert(plain);
assert(rank(transfer)>rank(plain));
function apply(c){
  const r=simulateCommand(state,{type:c.type,payload:c.payload||{},commandId:'test',expectedRevision:state.revision,matchId:state.matchId},{playerId:'p0'});
  assert(r.ok);return r.state;
}
const total=s=>[0,1,2].reduce((sum,z)=>sum+zoneScore(s,z,0),0);
assert(total(apply(transfer))>total(apply(plain)));
assert(evaluatePosition(apply(transfer),0)>evaluatePosition(state,0));
const chosen=chooseCommand(legal,state,{canonicalState:state,playerIndex:0,samples:1,nodeBudget:72,maxNodeBudget:72});
assert.equal(chosen.type,'CONSOLIDATE_CARD');
assert(total(apply(chosen))>total(state));
console.log('Fate growth and ALPINE transfer passed');


const flower=createInitialState({matchId:'flower',seed:'flower',handSize:5,
  cardDefinitions:catalog.getCardCatalog().cards,players:[{id:'p0',deckIds:['bh12','98','98']},{id:'p1',deckIds:['98']}]});
flower.turn=7; flower.supportCompanyUses=[1,1];
const takeSkier=()=>flower.players[0].hand.splice(flower.players[0].hand.findIndex(c=>c.id==='98'),1)[0];
const ally=flower.board[0][1][0]=takeSkier();
flower.board[0][1][1]=takeSkier();
const beside=legalCommandTemplates(flower,0).find(c=>c.type==='CONSOLIDATE_CARD' &&
  c.payload.destination.z===0 && c.payload.destination.r===1 && c.payload.destination.c===1 &&
  !c.payload.tributeIids.includes(ally.iid) && !c.payload.faceDown);
assert(beside);
function resolve(s,cmd){
  const r=simulateCommand(s,{type:cmd.type,payload:cmd.payload,commandId:'flower-'+s.revision,
    expectedRevision:s.revision,matchId:s.matchId},{playerId:'p0'});
  assert(r.ok,JSON.stringify(r.rejection));return r.state;
}
const prompt=resolve(flower,beside);
const answers=legalCommandTemplates(prompt,0).filter(c=>c.payload?.destination);
const priority=createCommandOrderer(prompt,0);
const best=answers.sort((a,b)=>priority(b)-priority(a))[0];
assert.equal(best.payload.destination.c,0);
assert.equal(total(resolve(prompt,best)),total(prompt)+6);
console.log('Louis chooses a surviving adjacent ally');

// Equal initial rankings isolate the deck-independent placement check.
const board=createInitialState({matchId:'formation',seed:'formation',handSize:4,
  cardDefinitions:catalog.getCardCatalog().cards,players:[{id:'p0',deckIds:['01','98']},{id:'p1',deckIds:['98']}]});
board.turn=5;
const cards=board.players[0].hand;
board.board[0][1][1]=cards.splice(cards.findIndex(c=>c.id==='01'),1)[0];
const placements=legalCommandTemplates(board,0).filter(c=>c.type==='SET_CARD'&&!c.payload.faceDown);
const at=z=>placements.find(c=>c.payload.destination.z===z&&c.payload.destination.c===0&&c.payload.destination.r===1);
const near=at(0),away=at(1);
assert(near&&away);
const prior=boardPriorities([away,near],board,0,()=>0);
assert(prior.get(near)>prior.get(away));
assert(total(resolve(board,near))>total(resolve(board,away)));
assert.equal(board.players[0].hand.length,1);
console.log('Shared placement scoring recognizes effective Fate without changing the board');
