import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {createInitialState,legalCommandTemplates,simulateCommand} from '../shared/engine/index.mjs';
import {createCommandOrderer} from '../shared/ai/ordering.mjs';
import {filterAiTargets} from '../shared/ai/targeting.mjs';
import catalog from '../server/fate-card-catalog.js';
import {resolvePhase7GameSettings} from '../server/authoritative-v3/phase7-game-settings.mjs';
import fs from 'node:fs';
function play({a,b,seed,flip}){
 const settings=resolvePhase7GameSettings({},seed),players=(flip?[b,a]:[a,b]).map((d,i)=>({id:'p'+i,deckIds:d.ids}));
 let s=createInitialState({matchId:seed,seed,players,gameSettings:settings,landscapeId:settings.resolvedLandscapeId,cardDefinitions:catalog.getCardCatalog().cards});
 for(let i=0;!s.outcome&&i<350;i++){
  const p=s.pendingPrompt?.playerIndex??s.pendingHandLimit?.playerIndex??s.activePlayer;
  const legal=legalCommandTemplates(s,p).filter(c=>c.type!=='CONCEDE'),rank=createCommandOrderer(s,p);
  const sorted=filterAiTargets(legal,s,p).map(c=>[rank(c),c]).sort((a,b)=>b[0]-a[0]);
  let ok=false;
  for(const [,c] of sorted){
   const r=simulateCommand(s,{commandId:'c'+i,matchId:seed,expectedRevision:s.revision,type:c.type,payload:c.manualOnly?{...c.payload,userActivated:true}:c.payload||{}},{playerId:'p'+p});
   if(r.ok){s=r.state;ok=true;break}
  }
  if(!ok)throw Error('stalled '+s.turn);
 }
 if(!s.outcome)throw Error('limit');
 return {score:s.outcome.winner==null?.5:Number(s.outcome.winner===Number(flip)),turn:s.turn,land:s.landscapeId,outcome:s.outcome}
}
if(!isMainThread)parentPort.on('message',task=>{
 const {a,b,seed,flip}=task;let r;try{r=play(task)}catch(e){r={error:e.message}}
 parentPort.postMessage({a:a.id,b:b.id,seed,flip,...r})
})
else{
 const file=process.argv[2],jobs=JSON.parse(fs.readFileSync(file+'.json'));let n=0;
 fs.writeFileSync(file+'.jsonl','')
 for(let i=0;i<Math.min(5,jobs.length);i++){
  const w=new Worker(new URL(import.meta.url));w.on('message',r=>{fs.appendFileSync(file+'.jsonl',JSON.stringify(r)+'\n');if(++n%20===0||n===1)console.log(n,r);if(jobs.length)w.postMessage(jobs.shift());else w.terminate()});w.postMessage(jobs.shift())
 }
}
