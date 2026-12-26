import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createInitialState, legalCommandTemplates, reduceCommand} from '../../shared/engine/index.mjs';
import {simulateCommand} from '../../shared/engine/reducer.mjs';
import {quickDecision} from '../../shared/ai/policy.mjs';
const require=createRequire(import.meta.url);
const definitions=require('../fate-card-catalog.js').getCardCatalog().cards;
const decks=require('../fate-deck-catalog.js').getDeckCatalog().decks;

let state=createInitialState({matchId:'simulation-parity',seed:'parity',
 cardDefinitions:definitions,players:decks.slice(0,2).map((d,i)=>({id:'p'+i,deckIds:d.ids}))});
let count=0;
while(!state.outcome && count<120){
 const actor=state.pendingPrompt?.playerIndex ?? state.pendingHandLimit?.playerIndex ?? state.activePlayer;
 const command=quickDecision(legalCommandTemplates(state,actor),state,actor);
 const payload=command.manualOnly?{...command.payload,userActivated:true}:command.payload||{};
 const input={type:command.type,payload,commandId:'step-'+count,matchId:state.matchId,expectedRevision:state.revision};
 const opts={playerId:state.players[actor].id};
 const before=structuredClone(state);
 const fast=simulateCommand(state,input,opts);
 assert.deepEqual(structuredClone(state),before);
 const full=reduceCommand(state,input,opts);
 assert(full.ok,JSON.stringify(full.rejection));
 assert.deepEqual(structuredClone(fast.state),structuredClone(full.state));
 if(!count){
  const stale={...input,expectedRevision:999};
  const rejected=simulateCommand(state,stale,opts);
  assert.equal(rejected.ok,false);
  assert.deepEqual(rejected.rejection,reduceCommand(state,stale,opts).rejection);
 }
 state=full.state;
 count++;
}
assert(count>=20);
console.log('Identical transitions:',count,'terminal:',!!state.outcome);
