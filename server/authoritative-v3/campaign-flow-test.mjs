import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {Campaigns,recordCampaignTurn} from './campaigns.mjs';

function timedParty(){
  const stats={};
  recordCampaignTurn(stats,1,135,180);
  recordCampaignTurn(stats,1,0,180); // duplicated completion
  recordCampaignTurn(stats,3,15,60); // short clock
  recordCampaignTurn(stats,5,0,180); // timeout
  recordCampaignTurn(stats,7,180,180);
  assert.equal(stats.count,4);
  assert.equal(stats.saved,2);
  return stats;
}
import catalog from '../fate-card-catalog.js';
import {multiplayerEligibleCardIds} from '../../shared/engine/cards/registry.mjs';
const eligible=new Set(multiplayerEligibleCardIds());
const cards=catalog.getCardCatalog().cards.filter(c=>eligible.has(String(c.id))&&!c.retired&&!c.temporarilyDisabled);
const cardPool=cards.map(c=>String(c.id)),starPool=cards.filter(c=>c.rarity==='star').map(c=>String(c.id));
for(const players of [['host','ally'],['host','ally','third']]){
 const db=new DatabaseSync(':memory:');
 const outcomes=new Map();
 let seq=0;
 const options={db,cardPool,starPool,makeDeck:()=>cardPool.slice(0,40),
  startBattle:run=>({matchId:'battle-'+(++seq),players:players.map(playerId=>({playerId}))}),
  readBattle:id=>outcomes.get(id)};
 let c=new Campaigns(options);
 const {id}=c.create('host',{listed:true});
 const get=(p='host')=>c.get(p,id);
 const act=(p,type,data={})=>c.action(p,id,{type,revision:get(p).revision,...data});
 const ready=()=>players.forEach(p=>act(p,'ready'));
 for(const p of players.slice(1))c.join(p,id);
 ready();act('host','confirm');
 const restart=phase=>{
  players.forEach(p=>act(p,'leave'));c=new Campaigns(options);
  assert.equal(act('host','openSave').phase,'lobby');
  for(const p of players.slice(1))c.join(p,id);
  ready();assert.equal(act('host','confirm').phase,phase);
 };
 for(let i=0;i<17;i++){
  const view=get();
  assert.equal((view.offset||0)+view.stage,i);
  assert.equal(view.phase,'map');
  for(const p of players){
   const v=get(p),old=v.inventory;
   if(old.marks<60)continue;
   const pack=act(p,'buy',{offerId:'pack'}).inventory;
   assert.equal(pack.marks,old.marks-60);
   assert.equal(pack.collection.length,old.collection.length+4);
   assert.throws(()=>act(p,'buy',{offerId:'pack'}));
   const deck=old.deck.slice();deck[0]=pack.packCards[0];
   assert.deepEqual(act(p,'saveDeck',{deck}).inventory.deck,deck);
   if(pack.marks>=40)act(p,'buy',{offerId:'morale'});
  }
  if(i===2)restart('map');
  if(i===7){
   const prior=get();ready();const battle=act('host','start');
   outcomes.set(battle.matchId,{turn:13,campaignSpeed:{count:2,saved:.5},outcome:{winner:1},moralePressure:{morale:[0,120]}});
   const loss=get();assert.equal(loss.phase,'map');assert.equal(loss.endurance,4);
   assert.equal(loss.lastResult.points,250);
   assert.deepEqual(loss.offers,prior.offers);assert.deepEqual(loss.inventory.nextBuffs,[]);
   assert.equal(loss.inventory.collection.length,prior.inventory.collection.length);
  }
  const before=players.map(get);
  ready();const battle=act('host','start');
  assert.throws(()=>act('ally','buy',{offerId:'hand'}));
  outcomes.set(battle.matchId,{turn:12,campaignSpeed:timedParty(),outcome:{winner:0},moralePressure:{morale:[100,0]}});
  for(const [j,p] of players.entries()){
   const r=get(p),inv=r.inventory,old=before[j].inventory;
   assert.equal(r.phase,'shop');assert.equal(r.lastResult.stage,i);
   assert.equal(r.lastResult.speedPercent,50);
   assert.equal(r.score,before[j].score+1250);
   assert.equal(inv.marks,old.marks+100);
   assert.deepEqual(inv.nextBuffs,[]);assert.deepEqual(inv.purchases,[]);
   assert.equal(inv.collection.length,old.collection.length+(i%8===7?1:9));
   if(i%8===7)assert(starPool.includes(inv.stageCards[0]));
   assert.equal(get(p).inventory.collection.length,inv.collection.length);
   if(i%2===1)act(p,'buy',{offerId:'hand'});
  }
  if(i===7||i===15)restart('shop');
  ready();act('host','continue');
  if(i%2===1)assert.deepEqual(get('ally').inventory.nextBuffs,['hand']);
 }
 assert.equal(get().history.length,18);
 assert.equal(c.leaderboard()[0].score,get().score);db.close();
 console.log('PASS',players.length,'players, 17 victories, milestone retry, 3 lobby restores, stores, deck edits and leaderboard');
}