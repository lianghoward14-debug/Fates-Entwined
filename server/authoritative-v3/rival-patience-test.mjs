import pool from '../fate-deck-catalog.js';
import {planDecision} from '../../shared/ai-v4/runtime.mjs';
import {createInitialState,legalCommandTemplates,simulateCommand} from '../../shared/engine/index.mjs';
import {boardEntries} from '../../shared/engine/selectors.mjs';
import {effectiveFate} from '../../shared/engine/modifiers.mjs';
import catalog from '../../server/fate-card-catalog.js';
import {burst,patience} from '../../shared/ai-v4/patience.mjs';
import assert from 'node:assert/strict';
const s=createInitialState({matchId:'chain',seed:'chain',landscapeId:'igb1',
 gameSettings:{healthPressureSeals:true,zoneControlRework:true,expandedContestedRow:true,zoneLayout444:true},
 cardDefinitions:catalog.getCardCatalog().cards,
 players:[['bh19','89','03','73','73','09','09'],['98','98']].map((deckIds,i)=>({id:'p'+i,deckIds}))});
s.turn=5;
const side=s.players[0],a=[...side.hand,...side.deck];
side.hand=a.filter(x=>x.type!=='Supporter');side.deck=[];
a.filter(x=>x.type==='Supporter').forEach((x,i)=>s.board[0][2][i]=x);
const r=burst(s,0);
console.log(r);
assert(r);
assert.deepEqual(r.path.slice(0,3).map(c=>a.find(x=>x.iid===c.payload.cardIid).id),['bh19','89','03']);
assert.equal(r.fate,106);
assert.equal(r.path[1].payload.destination.z,r.path[2].payload.destination.z);
// Check the live request path as well. The generic target filter used to
// hide Abed from this planner until Zsofia had already been consolidated.
const live=structuredClone(s);
const deck=pool.getDeckCatalog().opponentDecks.find(d=>d.baseStrategy==='ai_zsofias_patience');
const actual=createInitialState({matchId:'live',cardDefinitions:catalog.getCardCatalog().cards,
 players:[{id:'p0',deckIds:deck.ids},{id:'p1',deckIds:['98']}]});
live.players[0].originalDeck=actual.players[0].originalDeck;
live.players[0].deck=[actual.players[0].originalDeck.find(c=>c.id==='84')];
const cache={};
let frame=live;
for(const id of ['bh19','89','03']){
 const {command,trace}=planDecision(legalCommandTemplates(frame,0),null,{
   canonicalState:frame,playerIndex:0,planCache:cache,difficulty:'easy'});
 assert.equal(trace.strategy,deck.baseStrategy);
 assert.equal(frame.players[0].hand.find(x=>x.iid===command.payload.cardIid)?.id,id);
 const result=simulateCommand(frame,{...command,matchId:frame.matchId,expectedRevision:frame.revision,commandId:'live'+id},{playerId:'p0'});
 assert(result.ok);
 frame=result.state;
}
const trace={};
let w=s;
const choose=(s,t)=>patience(s,0,legalCommandTemplates(s,0).filter(c=>c.type!=='CONCEDE'),t,cs=>cs.find(c=>c.type==='END_TURN'));
for(let i=0;i<r.path.length;i++){
 const c=choose(w,trace);
 assert.deepEqual(c.payload,r.path[i].payload);
 const result=simulateCommand(w,{type:c.type,payload:c.payload,matchId:w.matchId,expectedRevision:w.revision,commandId:'real'+i},{playerId:'p0'});
 assert(result.ok);
 w=result.state;
 assert.equal(w.turn,5);
}
assert(trace.patience.done);
assert.equal(effectiveFate(w,boardEntries(w).find(e=>e.card.id==='89')),106);
const duel=structuredClone(w);
duel.landscapeId='igb8';
const reserve=createInitialState({matchId:'reserve',seed:'reserve',landscapeId:'igb8',
 cardDefinitions:catalog.getCardCatalog().cards,
 players:[0,1].map(i=>({id:'p'+i,deckIds:['64','64']}))}).players[0];
duel.players[0].hand=[...reserve.hand,...reserve.deck];
let hit=duel;
for(let i=0;i<2;i++){
 const c=choose(hit,trace);
 assert.equal(c?.type,'SET_CARD');
 const result=simulateCommand(hit,{type:c.type,payload:c.payload,matchId:hit.matchId,
   expectedRevision:hit.revision,commandId:'hit'+i},{playerId:'p0'});
 assert(result.ok);
 hit=result.state;
 assert.equal(hit.moralePressure.pendingBladeDance[0],i+1);
}
assert.deepEqual(trace.patience.duelTurns,[5,5]);
for(const opponent of [null,'98','124']){
 const state=structuredClone(duel);
 state.landscapeId='igb20';
 state.landscapeState.fateThresholdClaims={};
 if(opponent){
   const rival=state.players[1].hand[0]||state.players[1].deck[0];
   state.board[0][0][0]={...rival,id:opponent};
   for(const key of ['hand','deck'])state.players[1][key]=state.players[1][key].filter(c=>c.iid!==rival.iid);
 }
 const run=(st,c)=>simulateCommand(st,{type:c.type,payload:c.payload,matchId:st.matchId,
   expectedRevision:st.revision,commandId:'pella'+st.revision},{playerId:'p0'});
 const frame=run(state,choose(state,trace)).state;
 assert.equal(frame.pendingPrompt?.sourceIid,'landscape:igb20');
 const answer=choose(frame,trace);
 const resolved=run(frame,answer);
 assert(resolved.ok);
 assert(boardEntries(resolved.state).some(e=>e.card.iid===trace.patience.z));
 assert.equal(Boolean(resolved.state.board[0][0][0]),opponent==='124');
}
for(const id of ['03','89','bh19']){
 const part=structuredClone(s);
 part.players[0].hand=part.players[0].hand.filter(x=>x.id!==id);
 assert(!burst(part,0));
 assert.notEqual(choose(part,{}).type,'CONSOLIDATE_CARD');
}
s.moralePressure.consolidationsThisTurn=[2,0];
s.moralePressure.morale[0]=1;
assert(!burst(s,0));
