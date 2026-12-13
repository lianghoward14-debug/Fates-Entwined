import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {AuthorityV3RoomManager} from './room-manager.mjs';
import {resolvePhase7GameSettings} from './phase7-game-settings.mjs';
import catalog from '../fate-card-catalog.js';
import {supportCompanyOffers,SUPPORT_COMPANY_CATEGORIES} from '../../shared/support-company.mjs';
import rules from '../../shared/randomized-deck.js';
const cards=catalog.getCardCatalog().cards;
assert(Array.from({length:80},(_,i)=>supportCompanyOffers(cards,'s'+i,0,'auras')).some(x=>x.includes('136')));
let seed=136;
const random=()=>rules.buildRandomizedDeck(cards,SUPPORT_COMPANY_CATEGORIES,()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
});
const decks=[random(),random()];
assert.notDeepEqual(decks[0],decks[1]);
const chosen=['136',...decks[0].filter(x=>x!=='136')].slice(0,40);
if(chosen.length===40)decks[0]=chosen;
const setup=fs.readFileSync('src/scripts/04-game-setup.js','utf8');
const context={G:{p1Deck:decks[0]},CURRENT_MODE:'free',window:{fateGetFreePlayGameSettings:()=>({sameDeck:true})}};
vm.runInNewContext(setup.slice(0,setup.indexOf('function getPlayableAIDeck')),context);
for(const randomized of [false,true]){
 context.G._freePlayRandomized=randomized;
 const ai=context.randomizeAIOpponentDeck({deck:decks[1]});
 assert.deepEqual([...ai.deck],decks[0]);assert.notEqual(ai.deck,decks[0]);
}
for(const [mode,sameDeck,host] of [['freeplay',true,0],['freeplay',true,1],['freeplay',false,0],['ranked',true,0],['warfront',true,0]]){
 let state;
 const manager=new AuthorityV3RoomManager({store:{hasMatch:()=>false,createMatch:s=>{state=s}}});
 const gameSettings=resolvePhase7GameSettings({sameDeck},'deck');
 manager.createMatch({mode,gameSettings,hostId:'p'+host,matchId:'mirror_deck_test',players:decks.map((deckIds,i)=>({id:'p'+i,deckIds}))});
 const ids=state.players.map(p=>[...p.deck,...p.hand].map(c=>c.id));
 for(let i=0;i<2;i++)assert.deepEqual([...ids[i]].sort(),[...decks[mode==='freeplay'&&sameDeck?host:i]].sort());
 assert.notDeepEqual(ids[0],ids[1]);
 assert.equal(new Set(state.players.flatMap(p=>[...p.deck,...p.hand].map(c=>c.iid))).size,80);
}
console.log('Same Deck settings, host selection, independent shuffles, mode exclusions and Call to Arms passed');
