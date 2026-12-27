import assert from 'node:assert/strict';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {zoneScore} from '../../shared/engine/scoring.mjs';
import {createInitialState,legalCommandTemplates,projectStateForPlayer,reduceCommand} from '../../shared/engine/index.mjs';
import {quickDecision,chooseCommand} from '../../shared/ai/policy.mjs';
import {resolvePhase7GameSettings} from './phase7-game-settings.mjs';
import catalog from '../fate-card-catalog.js';
import archive from '../fate-deck-catalog.js';
// node board-fate-benchmark.mjs [rounds] [start] [comma-separated indices]
// Set FATE_SEARCH=1 for a bounded strategic search against the quick policy.
const {cards}=catalog.getCardCatalog();
const pool=archive.getDeckCatalog().decks;
const decks='sun_dial high_water_mark three_lanterns afterimage first_battalion highland_chorus adjacency_agency classic_coordinators adjacency_agency_revised classic_coordinators_revised'.split(' ').map(id=>pool.find(d=>d.id==='ai_'+id));
const opponents=pool.filter(d=>d.id.startsWith('ai_')&&!decks.includes(d));
const rounds=Number(process.argv[2]||1),start=Number(process.argv[3]||0);
const indices=process.argv[4]?process.argv[4].split(',').map(Number):decks.map((_,i)=>i);
function play(index,side,round){
  const deck=decks[index],opponent=opponents[(index+round*13)%opponents.length];
  const key='board-fate-'+index+'-'+round;
  const players=[0,1].map(i=>({id:'p'+i,deckIds:(i===side?deck:opponent).ids}));
  let state=createInitialState({matchId:key,seed:key,activePlayer:0,cardDefinitions:cards,
    landscapeId:'igb'+(1+(index+round*9)%24),gameSettings:resolvePhase7GameSettings({},key),players});
  const ends=[];
  const score=s=>[0,1,2].reduce((sum,z)=>sum+zoneScore(s,z,side),0);
  let peak=0;
  while(!state.outcome&&state.revision<600){
    const actor=state.pendingPrompt?.playerIndex??state.pendingHandLimit?.playerIndex??state.activePlayer;
    const legal=legalCommandTemplates(state,actor);
    const cmd=process.env.FATE_SEARCH==='1' && actor===side
      ? chooseCommand(legal,projectStateForPlayer(state,actor),{canonicalState:state,playerIndex:actor,
          samples:1,nodeBudget:24,maxNodeBudget:24,width:4,style:'balanced'})
      : quickDecision(legal,state,actor);
    if(actor===side&&cmd.type==='END_TURN') ends.push(score(state));
    const result=reduceCommand(state,{matchId:key,commandId:'step-'+state.revision,expectedRevision:state.revision,
      type:cmd.type,payload:cmd.manualOnly?{...cmd.payload,userActivated:true}:cmd.payload||{}},{playerIndex:actor});
    if(!result.ok) console.error(JSON.stringify({actor,prompt:state.pendingPrompt,frame:state.stack?.at(-1),command:cmd,alternatives:legalCommandTemplates(state,actor).slice(0,4),board:state.board.map(zone=>zone.map(row=>row.map(c=>c?.id)))}));
    assert(result.ok,JSON.stringify([deck.name,side,state.turn,cmd,result.rejection]));
    state=result.state;
    peak=Math.max(peak,score(state));
  }
  assert(state.outcome,deck.name+' stalled');
  return {round,index,deck:deck.name,side,opponent:opponent.name,landscape:state.landscapeId,peak,ends,final:score(state),turn:state.turn,
    result:state.outcome.winner===side?'win':state.outcome.winner===1-side?'loss':'draw'};
}
const workers=3;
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
  const mean=key=>rows.reduce((sum,row)=>sum+row[key],0)/rows.length;
  console.error(JSON.stringify({games:rows.length,meanPeak:mean('peak'),meanFinal:mean('final'),
    peakedAt140OrMore:rows.filter(r=>r.peak>=140).length,finishedAt140OrMore:rows.filter(r=>r.final>=140).length,
    wins:rows.filter(r=>r.result==='win').length}));
}

