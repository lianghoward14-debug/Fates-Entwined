import {zoneScore} from '../engine/scoring.mjs';
import {effectiveFate} from '../engine/modifiers.mjs';
import {own} from './prove.mjs';

// Pick one representative square per card for the beginner's tactical
// shortlist. The scripted sequence has already released these choices.
export function placementOrder(s,p,moves){
 const us=own(s,p),them=own(s,1-p);
 const margins=[0,1,2].map(z=>zoneScore(s,z,p)-zoneScore(s,z,1-p));
 const hand=new Map([...s.players[p].hand,...s.players[p].deck].map(x=>[x.iid,x]));
 const pieces=new Map(us.map(e=>[e.card.iid,{...e,value:effectiveFate(s,e)}]));
 const targets=margins.map((_,z)=>them.filter(e=>e.z===z));
 const before=margins.filter(g=>g>0).length;
 const final=s.turn>=s.maxTurns-3;
 const best=new Map();
 for(const c of moves){
   const {destination:d,tributeIids:spent=[],cardIid}=c.payload||{};
   const card=hand.get(cardIid);
   if(!card||!d||!['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD'].includes(c.type))continue;
   const next=margins.slice(),z=d.z;
   let gain=Number(card.baseFate??card.fate)||1;
   for(const iid of spent){
     const e=pieces.get(iid);
     if(e){next[e.z]-=e.value;if(e.card.id==='73')gain+=4;}
   }
   const allies=us.filter(e=>e.z===z&&!spent.includes(e.card.iid));
   const enemy=targets[z];
   if(card.id==='05'&&allies.length)gain+=3;
   if(card.id==='03')gain+=Math.max(0,...allies.map(e=>effectiveFate(s,e)+5));
   if(card.id==='16')gain+=Math.max(0,...enemy.filter(e=>e.card.type==='Supporter').map(e=>effectiveFate(s,e)));
   if(card.id==='30')gain+=Math.max(0,...enemy.filter(e=>e.r===1).map(e=>effectiveFate(s,e)));
   if(card.id==='31'&&enemy.length)gain+=4;
   if(card.id==='76')gain+=5;
   if(card.id==='63')gain+=2+4*allies.filter(e=>e.card.id==='63').length;
   next[z]+=gain;
   const leads=next.filter(g=>g>0).length;
   const second=next.slice().sort((a,b)=>b-a)[1];
   const pressure=next.reduce((n,g)=>n+Math.min(12,Math.max(-12,g)),0);
   const value=(leads-before)*(final?45:12)+Math.min(10,second)*(final?3:1)+pressure
     +next.reduce((a,b)=>a+b,0)*0.6+(d.r===1?0.3:0);
   const k=c.type+':'+cardIid;
   if(!best.has(k)||value>best.get(k).value)best.set(k,{value,c});
 }
 const winners=new Set([...best.values()].map(x=>x.c));
 return moves.filter(c=>winners.has(c)).concat(moves.filter(c=>!winners.has(c)));
}
