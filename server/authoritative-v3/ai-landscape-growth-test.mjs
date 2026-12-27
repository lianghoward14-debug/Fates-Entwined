import assert from 'node:assert/strict';
import catalog from '../fate-card-catalog.js';
import {createInitialState,legalCommandTemplates,simulateCommand} from '../../shared/engine/index.mjs';
import {quickDecision,chooseCommand} from '../../shared/ai/policy.mjs';
import {zoneScore} from '../../shared/engine/scoring.mjs';
const cards=catalog.getCardCatalog().cards;
function setup(landscapeId,deckIds){
 const s=createInitialState({matchId:'land',seed:'land',landscapeId,handSize:deckIds.length,cardDefinitions:cards,players:[{id:'p0',deckIds},{id:'p1',deckIds:['98']}]});
 s.turn=5;s.supportCompanyUses=[1,1];return s;
}
function place(s,id,z,c){
 const hand=s.players[0].hand;
 const i=hand.findIndex(x=>x.id===id);assert(i>=0);
 return s.board[z][1][c]=hand.splice(i,1)[0];
}
function apply(s,c){
 const r=simulateCommand(s,{type:c.type,payload:c.payload,commandId:'land'+s.revision,matchId:s.matchId,expectedRevision:s.revision},{playerId:'p0'});
 assert(r.ok,JSON.stringify(r.rejection));return r.state;
}
const legal=s=>legalCommandTemplates(s,0).filter(c=>c.type!=='CONCEDE');
const choose=s=>quickDecision(legal(s),s,0);
let s=setup('igb1',['82','09','09','09','01','44','bh12']);
for(let i=0;i<3;i++)place(s,'09',0,i);
const youth=legal(s).find(c=>c.type==='CONSOLIDATE_CARD'&&c.payload.cardIid===s.players[0].hand.find(x=>x.id==='82').iid);
s=apply(s,youth);
const change=choose(s);
assert.equal(change.payload.choice,'igb21');
s=apply(s,change);
assert.equal(s.landscapeId,'igb21');
const pick=choose(s);

assert.equal(pick.type,'ACTIVATE_LANDSCAPE');
assert.equal(pick.payload.cardIds.length,4);
assert(pick.payload.cardIds.includes('bh11'));
for(const id of pick.payload.cardIds)assert.notEqual(cards.find(c=>c.id===id).rarity,'star');
const after=apply(s,pick);
assert.equal(after.players[0].hand.length,s.players[0].hand.length+4);
assert(!legal(after).some(c=>c.type==='ACTIVATE_LANDSCAPE'));
console.log('Youth and Moffitt passed');
s=setup('igb16',['98','09']);
s.turn=s.maxTurns;
place(s,'98',0,0);
s.supportersSetForCapThisTurn[0]=2;
const enemy=s.players[1].hand.pop();
enemy.currentFate=3;s.board[0][0][0]=enemy;
const spend=choose(s);assert.equal(spend.type,'ACTIVATE_LANDSCAPE');

assert.equal(zoneScore(apply(s,spend),0,0),zoneScore(s,0,0)+4);
s=setup('igb17',['11','98','98','98','98']);
place(s,'11',0,0);
for(let i=0;i<4;i++)place(s,'98',i<3?1:2,i%3);
const copy=choose(s);
assert.equal(copy.type,'ACTIVATE_LANDSCAPE');
const token=apply(s,copy);
assert(token.players[0].hand.some(c=>c.counters.whisperLandscapeToken));
assert(!legal(token).some(c=>c.type==='ACTIVATE_LANDSCAPE'));
console.log('Santa Anna and Concrete Roads passed');
for(let i=1;i<=24;i++){
  const trial=setup('igb'+i,['11','09','98','44']);
  const action=choose(trial);
  assert(action && action.type!=='CONCEDE');
  apply(trial,action);
}
console.log('Legal AI move resolved on all 24 starting landscapes');
const library=setup('igb21',['98']);
place(library,'98',0,0);
const plan=chooseCommand(legal(library),library,{canonicalState:library,playerIndex:0,samples:1,nodeBudget:48,width:4});
assert.equal(plan.type,'ACTIVATE_LANDSCAPE');
assert.equal(apply(library,plan).players[0].hand.length,4);
console.log('Planner uses catalog from an empty hand');
