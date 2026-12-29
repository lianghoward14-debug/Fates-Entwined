import {personaFor} from './personas.mjs';
import {specialist,settle} from './specialist.mjs';
import {objectives} from './objectives-v2.mjs';
import {patience} from './patience.mjs';
import {general} from './hybrid.mjs';

// One instance per player and match. Supply the resolved deck, never infer
// a personality from its strategy. Pass the picker's legal moves unchanged.
export function rivalPolicy(ai,deck,trace={comparisons:0,forecasts:0,changes:0}){
 if(ai)trace.persona=personaFor(ai);
 function choose(moves,state,p){
   const normal=allowed=>general(allowed,state,p,trace,'carry',undefined,'seek',false);
   if(deck.baseStrategy==='ai_zsofias_patience')return patience(state,p,moves,trace,normal);
   if(!objectives.has(deck.baseStrategy))return normal(moves);
   return specialist(deck,state,p,moves,trace,normal);
 }
 return {choose,trace,settle:(state,p)=>settle(trace,deck,state,p)};
}
