import {step} from './prove.mjs';
import {rivalPolicy} from './rival-policy.mjs';
import {deckIndex} from './deck-index.mjs';
import {immediate} from './immediate.mjs';
import {filterAiTargets} from '../ai/targeting.mjs';
import {sampleWorld} from '../ai/belief.mjs';
import {isOktaiConcealed} from '../ai/oktai-concealment.mjs';

const decks=new Map(deckIndex.map(([key,id,baseStrategy])=>[key,{id,baseStrategy}]));
export function resolveDeck(player){
 const ids=(player.originalDeck||[]).map(c=>String(c.id??c)).sort();
 return {ids,...(decks.get(ids.join(','))||{id:'custom',baseStrategy:'general'})};
}
const tiers = new Map([
 ['Footman',0], ['Captain-Officer',1], ['Lieutenant at Arms',2],
 ['Sergeant of the Guard',3], ['Commander-General',4], ['Captain General',4],
 ['Captain-General',4], ['First Marshal',5], ['First Marshall',5],
 ['High Marshal',5], ['High Marshall',5]
]);
export function decisionTier(context){
 return tiers.get(context.rank) ?? ({easy:0,medium:2,hard:4,extreme:5})[context.difficulty] ?? 5;
}
const sessions=new WeakMap();
export function planDecision(commands,projection,context={}){
 const state=context.canonicalState;
 const p=Number(context.playerIndex??state?.activePlayer??0);
 const legal=commands.filter(c=>c.type!=='CONCEDE');
 if(!state||!legal.length)return null;
 const player=state.players[p],deck=resolveDeck(player);
 const ai={tier:decisionTier(context),name:String(context.name||player.name||'').replace(/^\d{4}-Q\d+:/,''),style:context.style||'balanced'};
 const key=JSON.stringify([state.matchId,context.playerId||player.id,p,ai,deck.id]);
 const cache=context.planCache||context;
 let session=sessions.get(cache);
 if(!session||session.key!==key||session.revision>state.revision){
   session={key,bot:rivalPolicy(ai,deck)};
   sessions.set(cache,session);
 }
 session.revision=state.revision;
 const bot=session.bot;
 // Patience proves and queues Abed before Zsofia. The generic filter
 // requires Zsofia on the field before it will allow Abed.
 const choices=deck.baseStrategy==='ai_zsofias_patience'||deck.id==='ai_indie_album_revised'||isOktaiConcealed(state,p)?legal:filterAiTargets(legal,sampleWorld(state,p,0),p);
 let moves=choices.length?choices:legal;
 // Canceling a manual clearance restores the identical position, so the AI
 // can choose it forever. Keep optional effect-driven removals cancellable.
 const frame=state.effectStack?.at(-1);
 if(frame?.timing==='MANUAL_DISCARD'&&frame.sourceCardId==='62'&&state.pendingPrompt?.type==='HAND_SELECTION'){
   const pay=legal.filter(c=>c.type==='ANSWER_PROMPT'&&c.payload.selectedIids?.length===2);
   if(pay.length)moves=pay;
 }
 const picked=bot.choose(moves,state,p);
 let command=moves.includes(picked)?picked:immediate(moves,state,p,ai);
 // A listed activation or Lina target can lack a legal destination.
 // Validate on the same public-information sample used by the planner.
 if(command?.type==='ACTIVATE_EFFECT'||(frame?.sourceCardId==='08'&&state.pendingPrompt?.type==='CARD_SELECTION')){
   const world=sampleWorld(state,p,0);
   if(!step(world,p,command)){
     const alternatives=legal.filter(c=>c!==command);
     command=alternatives.find(c=>c.type==='ANSWER_PROMPT'&&!c.payload.cancel&&step(world,p,c))
       ||alternatives.find(c=>c.type==='END_TURN'||c.payload?.cancel)
       ||alternatives.find(c=>step(world,p,c))||command;
   }
 }
 const trace={policy:'rival-v4',tier:ai.tier,strategy:deck.baseStrategy,personality:{...bot.trace.persona.traits,name:bot.trace.persona.style},character:ai.name,plan:bot.trace.persona.plan,comparisons:bot.trace.comparisons,comboTurn:bot.trace.ballad?.comboTurn||bot.trace.objective?.paid||bot.trace.patience?.turn};
 context.onDecision?.(trace);
 return {command,trace};
}
export function chooseCommand(commands,projection,context){
 return planDecision(commands,projection,context)?.command||null;
}
