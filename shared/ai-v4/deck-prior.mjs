import {cardRule} from '../engine/cards/registry.mjs';
import {boardEntries,controllerOf} from '../engine/selectors.mjs';
import {activeAuraSource,runtimeRuleId} from '../engine/modifiers.mjs';

// Estimate remaining opportunities, never reading the order of future draws.
export function deckPrior(s,p){
 const turns=Math.floor((s.maxTurns-s.turn)/2);
 if(turns<1)return ()=>0;
 const cache=new Map();
 function traits(c){
   const id=runtimeRuleId(c);
   if(cache.has(id))return cache.get(id);
   const r=cardRule(id,s)||{},tags=new Set(r.effectLabels);
   const ops=(r.program||[]).map(x=>x.operation).filter(Boolean);
   const gain=ops.some(o=>o.type==='MODIFY_FATE'&&o.amount>0);
   const heal=ops.some(o=>o.type==='MODIFY_MORALE'&&o.amount>0&&o.playerIndex==='$controller');
   const t={tags,gain,heal,passive:r.timings?.includes('PASSIVE')};
   cache.set(id,t);
   return t;
 }
 const {hand,deck}=s.players[p];
 const draw=Math.min(1,turns/Math.max(1,deck.length));
 const supply=new Map();
 function count(c,w){
   const {gain,heal,tags}=traits(c);
   const add=k=>supply.set(k,(supply.get(k)||0)+w);
   if(gain)add('gain');
   if(heal)add('heal');
   if(tags.has('ADJACENCY_BONUS'))add('adjacent');
   if(c.type==='Supporter')add('support');
   else add('character');
 }
 for(const c of hand)count(c,1);
 for(const c of deck)count(c,draw);
 const field=boardEntries(s).filter(e=>controllerOf(e.card)===p&&activeAuraSource(s,e));
 const held=new Map(hand.map(c=>[c.iid,c]));
 const n=k=>supply.get(k)||0;
 function potential(c,z){
   const {tags,passive}=traits(c);
   if(!passive)return 0;
   const allies=field.filter(e=>e.z===z);
   if(tags.has('FATE_GAIN_RIDER'))return Math.min(14,4*n('gain'));
   if(tags.has('MORALE_HEAL_FATE_CONVERSION'))return Math.min(12,4*n('heal'));
   if(tags.has('CONSOLIDATION_FATE_BONUS'))return Math.min(12,4*Math.max(0,n('character')-Number(held.has(c.iid))),3*n('support'));
   if(tags.has('ADJACENCY_BONUS_MULTIPLIER'))return Math.min(14,4*n('adjacent')+6*allies.filter(e=>traits(e.card).tags.has('ADJACENCY_BONUS')).length);
   if(tags.has('ADJACENCY_BONUS')||tags.has('ZONE_FATE_AURA')||tags.has('GROWING_ZONE_FATE_AURA'))return Math.min(9,2*n('support'),turns*3);
   return 0;
 }
 const saved=new Map(field.map(e=>[e.card.iid,potential(e.card,e.z)]));
 return cmd=>{
   const q=cmd.payload||{};
   if(!q.destination||q.faceDown)return 0;
   const c=held.get(q.cardIid);
   if(!c)return 0;
   const spent=q.tributeIids||[];
   const loss=spent.reduce((a,id)=>a+(saved.get(id)||0),0);
   return potential(c,q.destination.z)-loss;
 };
}
