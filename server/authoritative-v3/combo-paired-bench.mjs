import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import catalog from '../fate-card-catalog.js';
import pool from '../fate-deck-catalog.js';
import {createInitialState,legalCommandTemplates,projectStateForPlayer,simulateCommand} from '../../shared/engine/index.mjs';
import {planDecision,quickDecision} from '../../shared/ai/policy.mjs';
import {resolvePhase7GameSettings} from './phase7-game-settings.mjs';
import assert from 'node:assert/strict';
const decks=Object.fromEntries(pool.getDeckCatalog().decks.map(d=>[d.id,d]));
const subjects=['ai_classic_coordinators','ai_adjacency_agency','ai_test_of_time','ai_endless_sea','ai_painted_current','starter_assault'];
const actor=s=>s.pendingPrompt?.playerIndex??s.pendingHandLimit?.playerIndex??s.activePlayer;
function apply(s,c){
 const r=simulateCommand(s,{commandId:'step-'+s.revision,matchId:s.matchId,expectedRevision:s.revision,type:c.type,payload:c.manualOnly?{...c.payload,userActivated:true}:c.payload||{}},{playerId:'p'+actor(s)});
 assert(r.ok,JSON.stringify(r.rejection));return r.state;
}
function advance(s,stop){
 while(!s.outcome && s.revision<450){
  const p=actor(s),legal=legalCommandTemplates(s,p).filter(c=>c.type!=='CONCEDE');
  if(stop && stop(s,p,legal))return s;
  s=apply(s,quickDecision(legal,s,p));
 }
 assert(s.outcome);return s;
}
// Compare the first open decision of each own turn. Share identical prefixes.
const opponents=['starter_freeworld','ai_glass_rampart','ai_bronze_tide','starter_maelstrom','ai_snowball_fight','ai_oppression_old_elite'];
if(isMainThread && process.argv[2]==='--fast'){
 const rounds=Number(process.argv[3]||4),count=Number(process.argv[4]||3);
 const jobs=Array.from({length:rounds*subjects.length*2},(_,i)=>({id:subjects[i%subjects.length],seat:Math.floor(i/subjects.length)%2,round:Math.floor(i/(2*subjects.length))}));
 await Promise.all(Array.from({length:Math.min(count,jobs.length)},()=>new Promise((resolve,reject)=>{
  const worker=new Worker(new URL(import.meta.url),{workerData:true});
  worker.on('error',reject);
  worker.on('message',row=>{console.log(JSON.stringify(row));if(jobs.length)worker.postMessage(jobs.shift());else worker.postMessage(null);});
  worker.on('exit',code=>code?reject(new Error('worker '+code)):resolve());
  worker.postMessage(jobs.shift());
 })));
}else if(!isMainThread){
 parentPort.on('message',job=>{if(!job)return parentPort.close();parentPort.postMessage(play(job));});
}else for(const seat of [0,1])for(const id of subjects)console.log(JSON.stringify(play({id,seat})));
function play({id,seat,round}){
 const fast=round!==undefined;
 const opponent=fast?opponents[round%opponents.length]:(process.argv[3]||'starter_maelstrom');
 const seed=fast?'fast-combo-'+round:(process.argv[2]||'combo-paired'),gameSettings=resolvePhase7GameSettings({},seed);
 const initial=createInitialState({matchId:seed,seed,gameSettings,landscapeId:gameSettings.resolvedLandscapeId,
 cardDefinitions:catalog.getCardCatalog().cards,players:[0,1].map(p=>({id:'p'+p,deckIds:decks[p===seat?id:opponent].ids}))});
 function decide(s,followUp){
  const legal=legalCommandTemplates(s,seat).filter(c=>c.type!=='CONCEDE');
  return planDecision(legal,projectStateForPlayer(s,seat),{canonicalState:s,playerIndex:seat,samples:1,width:fast?2:3,nodeBudget:fast?92:144,maxNodeBudget:fast?92:144,followUp});
 }
 let actions=0,decisions=0,diverged=null;
 const ready=(s,p,legal)=>p===seat&&(!fast||[5,6,13,14].includes(s.turn))&&!s.pendingPrompt&&!s.pendingHandLimit&&s.turn<s.maxTurns-1&&legal.length>1;
 const next=(s,c)=>advance(apply(s,c),(t,p,l)=>t.turn>s.turn&&ready(t,p,l));
 let a=advance(initial,ready),b=a;
 while(!a.outcome||!b.outcome){
  const pa=a.outcome?null:decide(a,false),pb=b.outcome?null:decide(b,true);
  if(pb){actions+=pb.trace.followUpActions;decisions++;}
  if(a===b && JSON.stringify(pa.command)===JSON.stringify(pb.command)){a=b=next(a,pa.command);continue;}
  diverged??=a.turn;
  if(pa)a=next(a,pa.command);
  if(pb)b=next(b,pb.command);
 }
 const result=s=>[s.outcome.totalFate[seat],s.outcome.winner===seat];
 return {id,seat,seed,opponent,actions,decisions,diverged,before:result(a),after:result(b)};
}
