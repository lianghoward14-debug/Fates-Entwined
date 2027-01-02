import {createInitialState,legalCommandTemplates} from '../../shared/engine/index.mjs';
import {planDecision,decisionTier} from '../../shared/ai-v4/runtime.mjs';
import {immediate} from '../../shared/ai-v4/immediate.mjs';
import {AiSearchWorker} from './new-ai-worker-client.mjs';

let active;
globalThis.addEventListener?.('fate-match-reset',disposeRival);
function card(c){
 if(!c)return null;
 return {id:String(c.id),iid:String(c.iid),name:c.name||c.id,type:c.type,affiliation:c.affiliation||c.aff||'',
   rarity:c.rarity||'',cost:Number(c.cost)||0,baseFate:Number(c.baseFate??c.fate)||0,currentFate:Number(c.currentFate??c.fate)||0,
   owner:c.owner,controller:c.controller??c.owner,faceDown:!!c.faceDown,statuses:Array.isArray(c.statuses)?[...c.statuses]:[],
   counters:{...c.counters},...(c.usesLeft!=null?{usesLeft:c.usesLeft}:{})};
}
// The original renderer owns animations and mutations. Only return a move
// from its current list, never write a simulated position into a live match.
export function snapshot(game,definitions,matchId,revision){
 const p=game.aiPlayer;
 const players=game.players.slice(0,2).map((player,i)=>({id:'p'+i,name:player.name,deckIds:[]}));
 const s=createInitialState({matchId,seed:matchId,players,activePlayer:p,landscapeId:game.landscapeId||'igb1',
   cardDefinitions:definitions.map(c=>({...c,fate:Number(c.fate)||0,cost:Number(c.cost)||0})),
   gameSettings:{healthPressureSeals:true,zoneControlRework:true,expandedContestedRow:true,zoneLayout444:game.board[0][0].length===4}});
 s.cardsPlacedLastTurn=[...(game._wojciechLastTurnPlacementCounts||[0,0])];
 s.revision=revision;s.turn=game.turn;s.maxTurns=game.maxTurns||24;
 s.board=game.board.map(zone=>zone.map(row=>row.map(card)));
 // Last Bell needs the opponent's previous board to evaluate a rewind.
 // Never infer a gain from a snapshot containing concealed enemy cards.
 if(game._boardTurnStartSnapshots){
   s.boardTurnStartSnapshots=game._boardTurnStartSnapshots.map((snap,i)=>
     !snap||i!==p&&snap.cards.some(e=>e.card.faceDown)?null:
       {turn:snap.turn,cards:snap.cards.map(e=>({...e,card:card(e.card)}))});
 }
 for(const [i,side] of s.players.entries()){
   const player=game.players[i];
   for(const pile of ['deck','hand','discard'])side[pile]=player[pile].map(card);
   side.originalDeck=(player.originalDeckIds||[]).map(id=>({id}));
   s.supportCompanyUses[i]=game._supportCompanyUses?.[i]||0;
   if(game._moralePressure?.morale)s.moralePressure.morale[i]=game._moralePressure.morale[i];
 }
 s.extraSupportersThisTurn[p]=Number(game.extraSupportsThisTurn||0);
 s.supportersSetThisTurn[p]=s.supportersSetForCapThisTurn[p]=game.supportsPlacedThisTurn||0;
 if(game.oppSuppressedNextTurn&&game.suppressTarget===p){
   s.statuses.push({statusId:'suppression',statusType:'SUPPORTER_EFFECTS_BLOCKED',playerIndex:p,remainingTargetTurns:1,activeFromTurn:s.turn});
 }
 return s;
}
const signature=(id,d,tributes=[])=>[id,d.z,d.r,d.c,...tributes.map(String).sort()].join(':');
export function matchMoves(s,p,moves){
 const byKey=new Map(moves.map(m=>[signature(m.card.iid,m,m.tributes?.map(t=>t.card.iid)),m]));
 const targets=new Map(moves.filter(m=>m.tributePool).map(m=>[signature(m.card.iid,m),m]));
 const choices=[];
 for(const c of legalCommandTemplates(s,p)){
   if(!['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD','SET_ADAPTIVE_TOKEN'].includes(c.type)||c.payload.faceDown)continue;
   const q=c.payload;
   let move=byKey.get(signature(q.cardIid,q.destination,q.tributeIids));
   if(!move&&q.tributeIids?.length){
     const target=targets.get(signature(q.cardIid,q.destination));
     if(!target)continue;
     const tributes=q.tributeIids.map(id=>target.tributePool.find(t=>String(t.card.iid)===id));
     if(tributes.some(t=>!t||globalThis.isFourPlayerAIProtected?.(t.card)))continue;
     if(!tributes.some(t=>t.z===target.z&&t.r===target.r&&t.c===target.c))continue;
     if(tributes.reduce((n,t)=>n+t.reinforcement,0)<target.cost)continue;
     if(globalThis.getChingachlookPlacementBlockReason?.(target.card,target.z,p,new Set(tributes.map(t=>t.card.iid))))continue;
     move={...target,tributes};
   }
   if(move)choices.push({command:c,move});
 }
 // Some local landscape and counter placements have no matching template.
 // Keep them available for immediate evaluation if no common move exists.
 if(!choices.length)for(const m of moves){
   const {z,r,c}=m;
   choices.push({move:m,command:{type:m.tributes?'CONSOLIDATE_CARD':m.fromDeck?'SET_CARD_FROM_DECK':'SET_CARD',
     payload:{cardIid:String(m.card.iid),destination:{z,r,c},...(m.tributes?{tributeIids:m.tributes.map(t=>String(t.card.iid))}:{})}},local:true});
 }
 return choices;
}
export function disposeRival(){
 active?.worker.dispose();active=null;
}
function skillContext(game,ai=game._selectedAI){
 return {rank:ai?._defaultRank||ai?.rank,difficulty:game.aiDifficulty};
}
export async function chooseLiveMove(game,moves,definitions,epoch,actor){
 if(!active||active.game!==game||active.epoch!==epoch||active.deck!==game.players[game.aiPlayer].originalDeckIds){
   disposeRival();
   active={game,epoch,deck:game.players[game.aiPlayer].originalDeckIds,revision:0,worker:new AiSearchWorker(),planCache:{}};
 }
 const session=active,p=game.aiPlayer;
 const state=snapshot(game,definitions,'local-'+epoch,session.revision++);
 const pairs=matchMoves(state,p,moves);
 if(!pairs.length)return null;
 const commands=pairs.map(x=>x.command);
 const ai=actor||game._selectedAI;
 const context={canonicalState:state,playerIndex:p,...skillContext(game,ai),name:ai?.name||ai?.username||game.players[p].name,style:ai?.style};
 let result;
 try{
   if(pairs[0].local)result={command:immediate(commands,state,p,context),trace:{policy:'rival-v4-local'}};
   else{
     commands.push({type:'END_TURN',payload:{}});
     result=session.worker.worker?await session.worker.decide(commands,null,context):
       planDecision(commands,null,{...context,planCache:session.planCache});
   }
 }catch(error){
   if(active!==session)return null;
   console.warn('[V4] Recovering live decision',error);
   result={command:immediate(commands,state,p,context),trace:{policy:'rival-v4-recovery'}};
 }
 if(active!==session||state.revision!==session.revision-1)return null;
 game._lastAiDecision=result.trace;
 const choice=result.command;
 if(!choice||choice.type==='END_TURN')return null;
 const q=choice.payload;
 return pairs.find(({command:c})=>c.type===choice.type&&signature(c.payload.cardIid,c.payload.destination,c.payload.tributeIids)===signature(q.cardIid,q.destination,q.tributeIids))?.move||null;
}

import {createSupportCompanyPrior} from '../../shared/ai/support-company.mjs';
import {createCommandOrderer} from '../../shared/ai/ordering.mjs';
import {preference,personaFor} from '../../shared/ai-v4/personas.mjs';
import {objectives} from '../../shared/ai-v4/objectives-v2.mjs';
import {resolveDeck} from '../../shared/ai-v4/runtime.mjs';
import {sampleWorld} from '../../shared/ai/belief.mjs';

// The live board resolves tutor prompts outside the simulation worker.
export function searchOrder(game,strategy,kind){
 const plan=objectives.get(strategy);
 if(!plan)return [];
 const p=game.aiPlayer,side=game.players[p];
 const field=game.board.flat(2).filter(c=>c&&!c.faceDown&&(c.controller??c.owner)===p);
 const held=new Set(side.hand.map(c=>c.id)),built=new Set(field.map(c=>c.id));
 const fuel=field.reduce((n,c)=>n+(c.type==='Supporter'?(c.id==='09'?2:1):0),0);
 const main=plan.steps.filter(x=>x.link!=='*').map(x=>x.id);
 const special=kind==='lina'?({
   paper_trail:['125','03'],empty_cathedral:['136','12'],silent_calendar:['137','126'],
   copper_foundry:['38','13'],second_sunrise:['124','126']
 }[plan.name]||[]):[];
 const supply=side.hand.some(c=>c.cost>fuel)?['09','74','73']:[];
 const follow=game.turn>plan.until&&!built.has(main[0])?plan.exit:plan.follow;
 const targets=[...special,...supply,...main,...follow,...plan.exit,'09','74','60','28'];
 return [...new Set(targets)].sort((a,b)=>Number(held.has(a)||built.has(a))-Number(held.has(b)||built.has(b)));
}
function livePrior(game,definitions){
 const p=game.aiPlayer;
 const s=sampleWorld(snapshot(game,definitions,'live-options',0),p);
 const who=personaFor(game._selectedAI||{name:game.players[p].name});
 return {s,p,who};
}
export function rankRecruits(game,definitions,offers,ability){
 const {s,p,who}=livePrior(game,definitions);
 const tier=decisionTier(skillContext(game));
 const rank=createSupportCompanyPrior(s,p,who.traits);
 const strategy=resolveDeck(s.players[p]).baseStrategy;
 const plan=objectives.get(strategy);
 const wants=strategy==='ai_zsofias_patience'?['64','12']:plan?searchOrder(game,strategy,'call').slice(0,5):[];
 const hand=s.players[p].hand;
 return offers.filter(x=>x.card).map(o=>{
   const id=o.card.id;
   const score=rank({type:'SUPPORT_COMPANY',payload:{ability,category:o.category,cardId:id}});
   // Every rank seeks deck targets. Beginners favor printed Fate on other offers.
   const bonus=wants.includes(id)&&!hand.some(c=>c.id===id) ? 18-3*wants.indexOf(id) : tier<2 ? Math.min(16,Math.max(0,Number(o.card.fate)||0))*(2-tier)
     : 0;
   return {...o,score:score+bonus};
 }).sort((a,b)=>b.score-a.score);
}
export function orderAbilities(game,definitions,entries){
 const tier=decisionTier(skillContext(game));
 if(entries.length<2||tier===0)return;
 const {s,p,who}=livePrior(game,definitions);
 const rank=createCommandOrderer(s,p,who.traits),bias=preference(s,p,who);
 const scores=new Map(entries.map(e=>{
   const c={type:'ACTIVATE_EFFECT',payload:{sourceIid:String(e.card.iid)}};
   return [e,rank(c)+(tier===1?0:bias(c))];
 }));
 entries.sort((a,b)=>scores.get(b)-scores.get(a));
}
