import {ballad} from './ballad.mjs';
import {placementOrder} from './placement.mjs';
const zonePlans=new Set('harbor_patrol clockwork_orchard last_bell rose_window indie_album copper_foundry high_noon silent_majority night_ferry highland_chorus oppression_old_elite night_shift marine_jake ring_road first_battalion sad_tale el_viaje'.split(' ').map(x=>'ai_'+x));
import {immediate} from './immediate.mjs';
import {personaFor} from './personas.mjs';
import {specialist,settle} from './specialist.mjs';
import {objectives} from './objectives-v2.mjs';
import {patience} from './patience.mjs';
import {general,primary} from './hybrid.mjs';
import {sampleWorld} from '../ai/belief.mjs';
import {step} from './prove.mjs';

// One instance per player and match. Supply the resolved deck, never infer
// a personality from its strategy. Pass the picker's legal moves unchanged.
export function rivalPolicy(ai,deck,trace={comparisons:0,forecasts:0,changes:0}){
 if(ai)trace.persona=personaFor(ai);
 function tacticalChoice(moves,state,p){
   // Keep a stable planning horizon across every step of a turn.
   if(ai?.tier===0){
     // Beginners compare cards, but only consider one legal placement per card.
     if(zonePlans.has(deck.baseStrategy)&&!state.pendingPrompt&&!state.pendingHandLimit){
       moves=placementOrder(sampleWorld(state,p,0),p,moves);
     }
     const seen=new Set();
     const shortlist=moves.filter(c=>{
       if(!c.payload?.destination||!c.payload.cardIid)return true;
       const key=c.type+':'+c.payload.cardIid;
       if(seen.has(key))return false;
       seen.add(key);
       return true;
     });
     return immediate(shortlist,state,p,ai);
   }
   if(ai?.tier===1)return immediate(moves,state,p,ai);
   // Evaluate the current board and immediate wins without forecasting a second card.
   if(ai?.tier===2)return primary(moves,state,p,true,{trace,singleMove:true});
   if(ai?.tier===3)return general(moves,state,p,trace,'budget',undefined,'sequence');
   if(ai?.tier===4)return general(moves,state,p,trace,'pairs',undefined,'sequence');
   return general(moves,state,p,trace,'carry',undefined,'seek',false);
 }
 function choose(moves,state,p){
   // Boleslaw copies a random resolved effect. Check every distinct possibility
   // against public information without peeking at the match's random seed.
   const copy=moves.find(c=>c.type==='ACTIVATE_EFFECT'&&c.cardId==='86');
   if(copy){
     const world=sampleWorld(state,p,0);
     const history=new Map((world.successfulWhenSetHistory||[]).map(h=>[h.cardId,h]));
     if(!history.size||[...history.values()].some(h=>!step({...world,successfulWhenSetHistory:[h]},p,copy))){
       const other=moves.filter(c=>c.type!=='ACTIVATE_EFFECT'||c.cardId!=='86');
       if(other.length)moves=other;
     }
   }
   // Every rank runs the deck plan first. Only compare the options it releases.
   const normal=allowed=>tacticalChoice(allowed,state,p);
   if(deck.id==='ai_indie_album_revised')return ballad(state,p,moves,trace,normal);
   if(deck.baseStrategy==='ai_zsofias_patience')return patience(state,p,moves,trace,normal);
   if(!objectives.has(deck.baseStrategy))return normal(moves);
   return specialist(deck,state,p,moves,trace,normal);
 }
 return {choose,trace,settle:(state,p)=>settle(trace,deck,state,p)};
}
