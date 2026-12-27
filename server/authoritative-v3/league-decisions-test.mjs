import assert from 'node:assert/strict';
import archive from '../fate-deck-catalog.js';
import catalog from '../fate-card-catalog.js';
import {createFormationPrior} from '../../shared/ai/formation-plans.mjs';
import {warfrontAiDeck} from './warfront-simulation.mjs';

const {opponentDecks}=archive.getDeckCatalog();
const {byId}=catalog.getCardCatalog();
const sig=ids=>[...ids].sort().join(',');
const active=new Set(opponentDecks.map(d=>sig(d.ids)));
assert.equal(active.size,82);
for(let i=0;i<opponentDecks.length;i++){
  assert(active.has(sig(warfrontAiDeck({id:'opponent-'+i}))));
}

const cards=new Map(['28','74','09','114','98'].map(id=>[id,byId.get(id)]));
const answer=id=>({type:'ANSWER_PROMPT',payload:{selectedIids:[id]}});
const place=(z,tributeIids=[])=>({type:'CONSOLIDATE_CARD',payload:{destination:{z,r:1,c:1},tributeIids}});
for(const deck of opponentDecks){
  const player={originalDeck:deck.ids.map(id=>byId.get(id)),hand:['124','32','98'].map(id=>byId.get(id)),deck:[],discard:[]};
  const state={players:[player,{hand:[]}],turn:21,maxTurns:24};
  const margins=[-1,10,1];
  const score=createFormationPrior(state,0,[],cards,byId.get('60'),margins,
    ids=>ids.includes('114')?[-1,10,-1]:margins);
  assert(score(answer('74'))>score(answer('28')),deck.name+' should prefer an extra set to a free deck placement');
  assert(score(answer('09'))>score(answer('98')),deck.name+' should search for reinforcement');
  const pony=byId.get('124');
  assert(score(place(0),pony)>score(place(1),pony),deck.name+' should contest a winnable zone');
  assert(score(place(0,['98']),pony)>score(place(0,['114']),pony),deck.name+' should avoid surrendering a second zone');
}
console.log('League search, placement, consolidation and Warfront pool checks passed');
