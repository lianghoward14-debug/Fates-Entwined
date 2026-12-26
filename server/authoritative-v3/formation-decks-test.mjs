import assert from 'node:assert/strict';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import fs from 'node:fs';
import vm from 'node:vm';
import {createInitialState,legalCommandTemplates,reduceCommand} from '../../shared/engine/index.mjs';
import {formationPlan,createFormationPrior} from '../../shared/ai/formation-plans.mjs';
import {auditDeck} from '../../shared/ai/deck-audit.mjs';
import {quickDecision} from '../../shared/ai/policy.mjs';
import {resolvePhase7GameSettings} from './phase7-game-settings.mjs';
import catalog from '../fate-card-catalog.js';
import archive from '../fate-deck-catalog.js';
const {cards,byId}=catalog.getCardCatalog();
const pool=archive.getDeckCatalog().decks;
const source=fs.readFileSync(new URL('../../src/scripts/09-challenger-mode.js',import.meta.url),'utf8');
const local=vm.runInNewContext(archive.extractArrayLiteral(source,'AI_ONLY_RANDOM_DECKS'));
const decks=local.filter(d=>d.pilot==='formation');
const plan=d=>formationPlan({originalDeck:d.ids.map(id=>byId.get(id))});
const opponents=pool.filter(d=>d.id.startsWith('ai_')&&!plan(d));
assert.equal(decks.length,20);
assert.equal(pool.filter(plan).length,20);
assert.equal(new Set(pool.map(d=>d.id)).size,pool.length);
for(const d of decks){
  const list=d.ids.map(id=>byId.get(id)),audit=auditDeck(list);
  assert.equal(list.length,40);
  assert(audit.balance>=0&&audit.supporters>=24&&audit.supporters<=28,d.name);
  assert(list.filter(c=>c.rarity==='star').length<=1);
  assert(list.every(c=>!c.retired&&!c.temporarilyDisabled&&d.ids.filter(id=>id===c.id).length<=3));
  assert.equal(d.reinforcementCost,audit.reinforcementDemand);
  assert.deepEqual(plan(d),[d.id.slice(3),d.faceCardId,...d.displayCardIds]);
  assert(plan(d).slice(1).every(id=>d.ids.includes(id)));
  assert(pool.some(e=>e.id===d.id&&e.ids.join()===d.ids.join()));
}
const rounds=Number(process.argv[2]||0),start=Number(process.argv[3]||0);
const indices=process.argv[4]?process.argv[4].split(',').map(Number):decks.map((_,i)=>i);
function play(index,side,round){
  const deck=decks[index],opponent=opponents[(index+round*13)%opponents.length];
  const key='formation-'+index+'-'+round;
  const players=[0,1].map(i=>({id:'p'+i,deckIds:(i===side?deck:opponent).ids}));
  let state=createInitialState({matchId:key,seed:key,activePlayer:0,cardDefinitions:cards,
    landscapeId:'igb'+(1+(index+round*9)%24),gameSettings:resolvePhase7GameSettings({},key),players});
  let leads=0,consolidations=0;
  while(!state.outcome&&state.revision<600){
    const actor=state.pendingPrompt?.playerIndex??state.pendingHandLimit?.playerIndex??state.activePlayer;
    const cmd=quickDecision(legalCommandTemplates(state,actor),state,actor);
    assert(cmd,deck.name+' no action at '+state.turn);
    if(actor===side&&cmd.type==='CONSOLIDATE_CARD'){
      consolidations++;
      if(state.players[side].hand.find(c=>c.iid===cmd.payload.cardIid)?.id===deck.faceCardId)leads++;
    }
    const result=reduceCommand(state,{matchId:key,commandId:'step-'+state.revision,expectedRevision:state.revision,
      type:cmd.type,payload:cmd.manualOnly?{...cmd.payload,userActivated:true}:cmd.payload||{}},{playerIndex:actor});
    if(!result.ok) console.error(JSON.stringify({actor,prompt:state.pendingPrompt,frame:state.stack?.at(-1),command:cmd,alternatives:legalCommandTemplates(state,actor).slice(0,4),board:state.board.map(zone=>zone.map(row=>row.map(c=>c?.id)))}));
    assert(result.ok,JSON.stringify([deck.name,side,state.turn,cmd,result.rejection]));
    state=result.state;
  }
  assert(state.outcome,deck.name+' stalled');
  return {round,index,deck:deck.name,side,opponent:opponent.name,landscape:state.landscapeId,consolidations,leads,
    result:state.outcome.winner===side?'win':state.outcome.winner===1-side?'loss':'draw'};
}
const workers=5;
if(!isMainThread){
  for(let task=workerData;task<indices.length*rounds;task+=workers)for(const side of [0,1]){
    const index=indices[task%indices.length],round=start+Math.floor(task/indices.length);
    try{parentPort.postMessage(play(index,side,round));}
    catch(error){parentPort.postMessage({error:error.message,index,round,side});}
  }
}else if(rounds){
  const rows=[];
  await Promise.all(Array.from({length:workers},(_,i)=>new Promise((resolve,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{workerData:i,argv:process.argv.slice(2)});
    worker.on('message',row=>{rows.push(row);console.log(JSON.stringify(row));});
    worker.on('error',reject);
    worker.on('exit',resolve);
  })));
  assert.equal(rows.length,indices.length*rounds*2);
  assert(!rows.some(r=>r.error));
}else console.log('20 formation decks passed composition checks');
