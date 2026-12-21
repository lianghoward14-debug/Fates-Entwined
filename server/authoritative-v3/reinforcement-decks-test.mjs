import assert from 'node:assert/strict';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {createInitialState,legalCommandTemplates,reduceCommand} from '../../shared/engine/index.mjs';
import {reinforcementPlan,createReinforcementPrior} from '../../shared/ai/reinforcement-plans.mjs';
import {filterAiTargets} from '../../shared/ai/targeting.mjs';
import fs from 'node:fs';
import vm from 'node:vm';
import {auditDeck} from '../../shared/ai/deck-audit.mjs';
import {quickDecision} from '../../shared/ai/policy.mjs';
import {resolvePhase7GameSettings} from './phase7-game-settings.mjs';
import catalog from '../fate-card-catalog.js';
import archive from '../fate-deck-catalog.js';

const {cards,byId}=catalog.getCardCatalog();
const pool=archive.getDeckCatalog().decks;
const plan=d=>reinforcementPlan({originalDeck:d.ids.map(id=>byId.get(id))});
const decks=pool.filter(plan);
const opponents=pool.filter(d=>d.id.startsWith('ai_')&&!plan(d));
const source=fs.readFileSync(new URL('../../src/scripts/09-challenger-mode.js',import.meta.url),'utf8');
const local=vm.runInNewContext(archive.extractArrayLiteral(source,'AI_ONLY_RANDOM_DECKS'));
assert.equal(decks.length,20);
assert.equal(new Set(decks.map(d=>d.id)).size,20);
for(const d of decks){
  const list=d.ids.map(id=>byId.get(id));
  const audit=auditDeck(list);
  assert.equal(list.length,40);
  assert(audit.balance>=0 && audit.supporters>=24 && audit.supporters<=28,d.name);
  assert(list.filter(c=>c.rarity==='star').length<=1);
  assert(list.every(c=>!c.retired&&!c.temporarilyDisabled&&d.ids.filter(id=>id===c.id).length<=3));
  assert(plan(d).every(id=>d.ids.includes(id)));
  const entry=local.find(e=>e.id===d.id);
  assert.equal(entry.pilot,'reinforcement');
  assert.equal(entry.reinforcementCost,audit.reinforcementDemand);
  assert.deepEqual(plan(d),[entry.faceCardId,...entry.displayCardIds]);
}

function prior(name,anchors,sourceId){
  const originalDeck=decks.find(d=>d.name===name).ids.map(id=>byId.get(id));
  const own=anchors.map(id=>({z:1,card:{id,iid:id}}));
  return createReinforcementPrior({players:[{originalDeck,hand:[]}],turn:8,maxTurns:24},0,own,byId,{id:sourceId});
}
const place=(rank,id,z)=>rank({type:'CONSOLIDATE_CARD',payload:{destination:{z}}},byId.get(id));
const fleet=prior('Lantern Fleet',['138']);
assert(place(fleet,'06',1)>place(fleet,'06',0));
const bronze=prior('Bronze Tide',['63']);
assert(place(bronze,'63',1)>place(bronze,'63',0));
const ash=prior('Ash Library',[],'08');
assert(ash({type:'ANSWER_PROMPT',payload:{selectedIid:'121'}})>ash({type:'ANSWER_PROMPT',payload:{selectedIid:'32'}}));
const glass=prior('Glass Rampart',['124']);
assert(place(glass,'124',0)>place(glass,'124',1),'spread immune bodies');
const foundry=prior('Copper Foundry',[],'38');
const target=id=>foundry({type:'ANSWER_PROMPT',payload:{selectedIid:id}});
assert(target('28')>target('09'),'preserve double reinforcement for Jake');
const signal=prior('Winter Signal',[],'68');
assert(signal({type:'ANSWER_PROMPT',payload:{selectedIid:'15'}})>signal({type:'ANSWER_PROMPT',payload:{selectedIid:'19'}}));
const toll=prior('Border Toll',['109']);
assert(place(toll,'109',0)>place(toll,'109',1),'cover more zones');
const snow=createInitialState({matchId:'snow',seed:'snow',cardDefinitions:cards,
  players:[0,1].map(i=>({id:'p'+i,deckIds:Array(10).fill(i?'35':'93')}))});
const youth=snow.players[0].hand.pop(),victim=snow.players[1].hand.pop();
snow.board[0][2][0]=youth;
snow.board[0][0][0]=victim;
snow.pendingPrompt={type:'BOARD_TARGET',sourceIid:youth.iid,playerIndex:0};
const hit={type:'ANSWER_PROMPT',payload:{targetIid:victim.iid}};
assert.deepEqual(filterAiTargets([hit,{type:'ANSWER_PROMPT',payload:{cancel:true}}],snow,0),[hit]);

snow.pendingPrompt=null;
snow.revision=10;
snow.deferredPickerEffects=[10,8].map(deferredRevision=>({
  deferredRevision,controller:0,frame:{sourceIid:String(deferredRevision),program:[],instructionIndex:0}
}));
const end={type:'END_TURN',payload:{}};
const retries=snow.deferredPickerEffects.map(({frame})=>({type:'ACTIVATE_EFFECT',manualOnly:true,
  deferredPicker:true,payload:{sourceIid:frame.sourceIid}}));
assert.deepEqual(filterAiTargets([...retries,end],snow,0),[end]);
snow.revision++;
assert.equal(filterAiTargets([...retries,end],snow,0).length,3,'new actions unlock reconsideration');

const focused=process.argv.includes('--tune');
const indices=process.argv.includes('--foundry')?[11]:focused?[2,11,12,17,18]:decks.map((_,i)=>i);
const rounds=focused?3:1;
function play(index,side,round){
  const deck=decks[index],opponent=opponents[(index+round*7)%opponents.length];
  const key='reinforcement-'+index+(round?'-fresh-'+round:'');
  const players=[0,1].map(i=>({id:'p'+i,deckIds:(i===side?deck:opponent).ids}));
  let state=createInitialState({matchId:key,seed:key,activePlayer:0,cardDefinitions:cards,
    landscapeId:'igb'+(1+(index+round*9)%24),gameSettings:resolvePhase7GameSettings({},key),players});
  let leads=0,sets=0,consolidations=0;
  while(!state.outcome && state.revision<450){
    const actor=state.pendingPrompt?.playerIndex??state.pendingHandLimit?.playerIndex??state.activePlayer;
    const moves=legalCommandTemplates(state,actor);
    const cmd=quickDecision(moves,state,actor);
    assert(cmd,deck.name+' no action at '+state.turn);
    if(actor===side && ['SET_CARD','CONSOLIDATE_CARD','SET_CARD_FROM_DECK'].includes(cmd.type)){
      sets++;
      if(cmd.type==='CONSOLIDATE_CARD')consolidations++;
      if(state.players[side].hand.find(c=>c.iid===cmd.payload.cardIid)?.id===plan(deck)[0])leads++;
    }
    const result=reduceCommand(state,{matchId:key,commandId:'step-'+state.revision,expectedRevision:state.revision,
      type:cmd.type,payload:cmd.manualOnly?{...cmd.payload,userActivated:true}:cmd.payload||{}},{playerIndex:actor});
    assert(result.ok,JSON.stringify([deck.name,side,state.turn,cmd,result.rejection]));
    state=result.state;
  }
  assert(state.outcome,deck.name+' stalled');
  return {round,deck:deck.name,side,opponent:opponent.name,sets,consolidations,leads,
    result:state.outcome.winner===side?'win':state.outcome.winner===1-side?'loss':'draw'};
}

if(!isMainThread){
  for(let task=workerData;task<indices.length*rounds;task+=4)for(const side of [0,1]){
    const i=indices[task%indices.length];
    try{parentPort.postMessage(play(i,side,Math.floor(task/indices.length)));}
    catch(error){parentPort.postMessage({error:error.message,deck:decks[i].name,round:Math.floor(task/indices.length),side});}
  }
}else if(process.argv.includes('--play')){
  const rows=[];
  await Promise.all(Array.from({length:4},(_,i)=>new Promise((resolve,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{workerData:i,argv:process.argv.slice(2)});
    worker.on('message',row=>{rows.push(row);console.log(JSON.stringify(row));});
    worker.on('error',reject);
    worker.on('exit',resolve);
  })));
  assert.equal(rows.length,indices.length*rounds*2);
  assert(!rows.some(r=>r.error));
}else console.log('20 reinforcement decks passed catalog and composition checks.');
