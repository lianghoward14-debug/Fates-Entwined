import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {Campaigns} from './campaigns.mjs';
import * as local from '../../src/scripts/campaign/local.mjs';
const db=new DatabaseSync(':memory:');
const service=new Campaigns({db,cardPool:['08'],makeDeck:()=>Array(40).fill('08')});
const host='a',other='b';
const solo=service.create(host);
for(let n=0;n<5;n++){
 const r=service.create(host);service.join(other,r.id);
 assert.throws(()=>service.action(other,r.id,{type:'delete'}));
 assert.throws(()=>service.action(other,r.id,{type:'confirm',revision:1}));
}
assert.throws(()=>service.create(host),/only host 5/);
assert.throws(()=>service.join(other,solo.id),/only host 5/);
assert.equal(service.list('observer').length,5);
assert.throws(()=>service.get('observer',service.list('observer')[0].id));
service.action(host,service.list('observer')[0].id,{type:'delete'});
assert.equal(service.list('observer').length,4);
globalThis.localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v},removeItem(k){delete this[k]}};
globalThis.CARDS=[{id:'08'},{id:'02',rarity:'star'}];
const remote=(path,{body})=>service.action(host,path.split('/')[0],body);
let run=await local.transfer(service.action(host,solo.id,{type:'ready',revision:0}),remote);
assert.equal(local.list().length,1);
assert.throws(()=>service.get(host,solo.id));
globalThis.G={turn:12,_moralePressure:{morale:[150,0]}};
globalThis.window={addEventListener(){},removeEventListener(){}};
globalThis.startGame=()=>{};
const act=type=>run=local.request(run.id,{type,revision:run.revision});
for(let i=0;i<21;i++){
 const previousSize=run.inventory.collection.length;
 assert.equal(run.stages[run.stage].morale,200);
 act('ready');act('start');local.play(run,()=>{});assert.equal(G._expedition.milestone,i===7||i===15);assert.deepEqual(G._expedition.morale,[200,200]);if(i===16){G._expedition=null;await local.recover(remote);}else G._expedition.finish(i<16?0:1);
 run=local.request(run.id);
 if(i<16){
  assert.equal(run.lastResult.starReward,i===7||i===15);
  if(run.lastResult.starReward){assert.deepEqual(run.inventory.stageCards,['02']);assert.equal(run.inventory.collection.length,previousSize+1);assert.equal(run.inventory.collection.at(-1),'02');}
  assert.equal(run.phase,'shop');act('ready');act('continue');
  assert.equal((run.offset||0)+run.stage,i+1);
  if(i%8===7)assert.equal(new Set(run.stages.map(s=>s.destination.name)).size,8);
 }
}
assert.equal(run.phase,'failed');assert.equal(service.leaderboard().length,0);
await local.publish(remote);await local.publish(remote);
assert.equal(service.leaderboard()[0].score,run.score);
local.request(run.id,{type:'delete'});assert.equal(local.list().length,0);
console.log('PASS: permissions, quota, local handoff, 2 route changes, depletion and score publication');
