import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {preservationProfile,createDeckPreservationPrior} from '../../shared/ai/deck-preservation.mjs';
const require=createRequire(import.meta.url);
const decks=require('../fate-deck-catalog.js').getDeckCatalog().decks;
const catalog=require('../fate-card-catalog.js').getCardCatalog();
// Formation and league decks have separate composition and decision tests.
const {leaguePlans}=await import('../../shared/ai/league-plans.mjs');
const {formationPlan}=await import('../../shared/ai/formation-plans.mjs');
const names=new Set();
let revisions=0,formations=0,league=0;
for(const d of decks){
  const list=d.ids.map((id,i)=>({...catalog.byId.get(id),iid:`c${i}`,owner:0,controller:0,counters:{},statuses:[]}));
  if(leaguePlans.has([...d.ids].sort().join(',')))league++;
  else if(formationPlan({originalDeck:list}))formations++;
  const profile=preservationProfile(list);
  if(!profile && (leaguePlans.has([...d.ids].sort().join(',')) || formationPlan({originalDeck:list})))continue;
  assert(profile,d.name);
  if(d.id.endsWith('_revised')){
    const base=decks.find(x=>x.id===d.baseStrategy);
    assert.equal(profile.name,preservationProfile(base.ids.map(id=>catalog.byId.get(id))).name,d.name);
    revisions++;
  }else if(!leaguePlans.has([...d.ids].sort().join(',')) && !formationPlan({originalDeck:list})){
    assert(!names.has(profile.name),d.name);
    names.add(profile.name);
  }
  const engine=list.find(c=>profile.engines.includes(c.id));assert(engine);
  const entries=[{card:engine,z:0,r:2,c:0}];
  const state={players:[{hand:list.filter(c=>c!==engine),deck:[],discard:[]},{hand:[],deck:[],discard:[]}],board:[],statuses:[]};
  const prior=createDeckPreservationPrior(state,0,entries,new Map(list.map(c=>[c.iid,c])));
  assert(prior({type:'DISCARD_CARD',payload:{targetIid:engine.iid}})<0,d.name+' preserves engine');
  assert(prior({type:'CONSOLIDATE_CARD',payload:{tributeIids:[engine.iid]}})<0,d.name+' prices engine tribute');
}
assert.equal(names.size,46);
assert.equal(revisions,22);
assert.equal(league,60);
assert.equal(formations,20);
assert.equal(names.size+revisions+league+formations,decks.length);
console.log('Archive and revised deck preservation checks passed');
