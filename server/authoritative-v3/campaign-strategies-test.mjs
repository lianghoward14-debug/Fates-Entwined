import assert from 'node:assert/strict';
import catalog from '../fate-card-catalog.js';
import {createInitialState} from '../../shared/engine/state.mjs';
import {createCommandOrderer} from '../../shared/ai/ordering.mjs';
import {searchWorld} from '../../shared/ai/search.mjs';
import {createExpeditionPrior} from '../../shared/ai/expedition-strategy.mjs';
import {CAMPAIGN_BOSS_DECKS,campaignBossDeck} from './campaign-boss-decks.mjs';

const {cards,byId}=catalog.getCardCatalog();
const pos={z:0,r:0,c:0};
for(const d of CAMPAIGN_BOSS_DECKS){
  const ids=campaignBossDeck(d.id);
  for(const id of [d.lead,...d.open,...d.follow,...d.keep])assert(ids.includes(id),d.name+' missing '+id);
  // Conservative estimate without Clerk bonuses, extra sets or Fish.
  const supply=ids.reduce((n,id)=>n+(id==='09'?2:id==='76'?0:byId.get(id).type==='Supporter'?1:-byId.get(id).cost),0);
  assert(supply>=0,d.name);
  const state=createInitialState({matchId:d.id,seed:d.id,activePlayer:1,cardDefinitions:cards,
    players:[{id:'party',deckIds:Array(40).fill('32')},{id:'boss',deckIds:ids}]});
  const ordinary=createCommandOrderer(state,1);
  state.campaign={bossDeckId:d.id};
  const rank=createCommandOrderer(state,1);
  const me=state.players[1];
  const first=d.open.map(id=>[...me.hand,...me.deck].find(c=>c.id===id&&c.type==='Supporter')).find(Boolean);
  const cmd={type:'SET_CARD',payload:{cardIid:first.iid,destination:pos}};
  assert(rank(cmd)>ordinary(cmd),d.name);
  if(d.lead==='41'){
    const wound=me.hand.concat(me.deck).find(c=>c.id==='31');
    const score=createExpeditionPrior(state,1,d.id);
    assert(score(wound,pos)<0,'Wait for an enemy before using Oathbound');
  }
  assert.equal(createCommandOrderer(state,0).expedition,undefined);
  const result=searchWorld(state,1,{nodeBudget:20,maxSteps:2,width:2});
  assert(result.command&&result.trace.simulated>0,d.name);
}
const state={turn:3,players:[{hand:[]},{hand:[],discard:[]}],board:[[[{owner:1,id:'63',type:'Supporter'}]],[],[]]};
const phalanx=createExpeditionPrior(state,1,'boss-02');
assert(phalanx(byId.get('63'),pos)>phalanx(byId.get('63'),{...pos,z:1}));
assert(phalanx(byId.get('11'),pos,[state.board[0][0][0]])<phalanx(byId.get('11'),pos,[byId.get('09')]));
const henry=()=>createExpeditionPrior(state,1,'boss-13')(byId.get('21'),pos);
const early=henry();
state.players[1].discard=Array(10).fill(byId.get('42'));
assert(henry()>early);
console.log('PASS: 50 reinforcement budgets, opening priorities and search decisions, formation, tribute and discard timing');
