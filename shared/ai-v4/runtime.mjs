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
const sessions=new WeakMap();
export function planDecision(commands,projection,context={}){
 const state=context.canonicalState;
 const p=Number(context.playerIndex??state?.activePlayer??0);
 const legal=commands.filter(c=>c.type!=='CONCEDE');
 if(!state||!legal.length)return null;
 const player=state.players[p],deck=resolveDeck(player);
 const ai={name:String(context.name||player.name||'').replace(/^\d{4}-Q\d+:/,''),style:context.style||'balanced'};
 const key=JSON.stringify([state.matchId,context.playerId||player.id,p,ai,deck.id]);
 const cache=context.planCache||context;
 let session=sessions.get(cache);
 if(!session||session.key!==key||session.revision>state.revision){
   session={key,bot:rivalPolicy(ai,deck)};
   sessions.set(cache,session);
 }
 session.revision=state.revision;
 const bot=session.bot;
 const choices=isOktaiConcealed(state,p)?legal:filterAiTargets(legal,sampleWorld(state,p,0),p);
 const moves=choices.length?choices:legal;
 const picked=bot.choose(moves,state,p);
 const command=moves.includes(picked)?picked:immediate(moves,state,p,ai);
 const trace={policy:'rival-v4',strategy:deck.baseStrategy,personality:{...bot.trace.persona.traits,name:bot.trace.persona.style},character:ai.name,plan:bot.trace.persona.plan,comparisons:bot.trace.comparisons,comboTurn:bot.trace.objective?.paid||bot.trace.patience?.turn};
 context.onDecision?.(trace);
 return {command,trace};
}
export function chooseCommand(commands,projection,context){
 return planDecision(commands,projection,context)?.command||null;
}
