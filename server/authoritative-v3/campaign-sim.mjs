import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {createInitialState,legalCommandTemplates,reduceCommand} from '../../shared/engine/index.mjs';
import {allCardEntries} from '../../shared/engine/selectors.mjs';
import {createCommandOrderer} from '../../shared/ai/ordering.mjs';
import {quickDecision} from '../../shared/ai/policy.mjs';
import {filterAiTargets} from '../../shared/ai/targeting.mjs';
import {CAMPAIGN_BOSS_DECKS as decks,campaignBossDeck} from './campaign-boss-decks.mjs';
import catalog from '../fate-card-catalog.js';
import {resolvePhase7GameSettings} from './phase7-game-settings.mjs';
import fs from 'node:fs';
const [out,rounds='2',subset,offset='0']=process.argv.slice(2);
// Exercise the same ranked first candidate used by the Headmaster worker.
 // Supply output path, rounds, comma-separated deck numbers, seed offset and optional --quick for the boss fallback.
if(isMainThread){
 if(!out?.endsWith('.jsonl'))throw Error('Supply a .jsonl output path');
 const tasks=decks.flatMap((d,i)=>Array.from({length:+rounds},(_,seed)=>({i,seed:seed+Number(offset)}))).filter(t=>!subset||subset.split(',').includes(String(t.i+1)));
 fs.writeFileSync(out,'');
 for(let j=0;j<Math.min(5,decks.length);j++){
  if(!tasks.length)break;
  const w=new Worker(new URL(import.meta.url),{workerData:{quick:process.argv.includes('--quick')}});
  w.on('message',data=>{fs.appendFileSync(out,JSON.stringify(data)+'\n');if(tasks.length)w.postMessage(tasks.shift());else w.terminate()});
  w.postMessage(tasks.shift());
 }
}else parentPort.on('message',({i,seed})=>{
 try{parentPort.postMessage(run(i,seed))}catch(e){parentPort.postMessage({n:i+1,seed,error:e.stack})}
});
function run(i,seed){
 const d=decks[i],key=d.id+'-'+seed;
 const opp=(seed>=2?['32','09','73','74','24','05','22','35','03','47']:seed%2?['74','47','65','09','73','60','35','11','22','32']:['63','59','09','74','32','33','73','11','22','46']).flatMap(x=>Array(4).fill(x));
 let state=createInitialState({matchId:key,seed:key,activePlayer:seed%2,cardDefinitions:catalog.getCardCatalog().cards,landscapeId:seed>=2?'igb2':seed%2?'igb4':'igb3',gameSettings:resolvePhase7GameSettings({},key),players:[{id:'p0',deckIds:opp},{id:'p1',deckIds:campaignBossDeck(d.id)}]});
 state.campaign={bossDeckId:d.id};
 const log=[],seen=new Set(),legalLead=new Set();
 let rejected=0,stuck='',firstRejection;
 while(!state.outcome&&log.length<350){
  const actor=state.pendingPrompt?.playerIndex??state.pendingHandLimit?.playerIndex??state.activePlayer;
  const cards=new Map(allCardEntries(state).map(e=>[e.card.iid,e.card]));
  const cmds=legalCommandTemplates(state,actor);
  const rank=createCommandOrderer(state,actor);
  const ordered=filterAiTargets(cmds,state,actor).filter(c=>c.type!=='CONCEDE').map(cmd=>({cmd,s:rank(cmd)})).sort((a,b)=>b.s-a.s);
  if(workerData.quick && actor===1){
   const pick=quickDecision(cmds,state,actor);
   if(pick){const i=ordered.findIndex(o=>o.cmd===pick);if(i>=0)ordered.splice(i,1);ordered.unshift({cmd:pick});}
  }
  if(actor===1){
   for(const c of state.players[1].hand)seen.add(c.id);
   if(ordered.some(({cmd:c})=>['SET_CARD','CONSOLIDATE_CARD','SET_CARD_FROM_DECK'].includes(c.type)&&cards.get(c.payload.cardIid)?.id===d.lead))legalLead.add(state.turn);
  }
  let done=false;
  for(const {cmd} of ordered){
   const p=cmd.payload||{},id=x=>cards.get(x)?.id;
   const result=reduceCommand(state,{commandId:key+'-'+log.length,matchId:key,expectedRevision:state.revision,type:cmd.type,payload:cmd.manualOnly?{...p,userActivated:true}:p},{playerId:'p'+actor});
   if(!result.ok){firstRejection??={cmd,error:result.error||result.rejection||Object.keys(result),source:id(p.sourceIid||state.pendingPrompt?.sourceIid||p.cardIid),target:id(p.selectedIid)};rejected++;continue}
   const item=[state.turn,actor,cmd.type,id(p.cardIid||p.sourceIid||state.pendingPrompt?.sourceIid||p.targetIid),p.destination?.z,p.cancel?"cancel":p.choice||p.tributeIids?.map(id)||p.selectedIids?.map(id)||id(p.selectedIid||p.targetIid)];
   log.push(item);state=result.state;done=true;break;
  }
  if(!done){stuck='no move '+cmds.slice(0,3).map(c=>c.type);break}
  if(log.length>40&&log.at(-41)[0]===state.turn){stuck='loop';break}
 }
 return {n:i+1,seed,turn:state.turn,win:state.outcome?.winner,landscape:state.landscapeId,end:state.outcome?.reason,stuck:stuck||(!state.outcome?'limit':''),lead:d.lead,draw:seen.has(d.lead),legal:[...legalLead],rejected,firstRejection,log};
}
