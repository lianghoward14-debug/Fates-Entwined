import {own,actions,step} from './prove.mjs';
import {sampleWorld} from '../ai/belief.mjs';
import {effectiveFate,canUseAsConsolidationTribute} from '../engine/modifiers.mjs';
import {zoneScore} from '../engine/scoring.mjs';
import {resolveMoralePressureCycle,moralePercent} from '../engine/morale-pressure.mjs';

function best(list,score){
 let pick,high=-Infinity;
 for(const c of list){const v=score(c);if(v>high){high=v;pick=c;}}
 return pick;
}

export function ballad(s,p,moves,trace,normal){
 const opening=moves.find(c=>c.type==='CHOOSE_TURN_ORDER'&&c.payload.goFirst);
 if(opening)return opening;
 const mem=trace.ballad??={};
 const side=s.players[p],{hand,deck}=side,field=own(s,p);
 const cards=new Map([...hand,...deck,...field.map(e=>e.card)].map(c=>[c.iid,c]));
 const id=c=>cards.get(c.payload?.cardIid||c.payload?.sourceIid)?.id;
 const held=x=>hand.some(c=>c.id===x);
 const has=x=>field.some(e=>e.card.id===x);
 const active=mem.turn===s.turn;
 const hp=s.moralePressure?.morale[p]??200;
 const low=moralePercent(s,p)<=80;
 if(s.pendingHandLimit){
   return best(moves,c=>{
     const kept=hand.filter(x=>!c.payload.discardedIids?.includes(x.iid));
     const value={'bh19':100,'87':40,'55':30,'66':18,'27':12,'20':15,'33':12};
     return kept.reduce((n,x)=>n+(value[x.id]||1),0)+new Set(kept.map(x=>x.id)).size*8;
   });
 }
 if(s.pendingPrompt){
   const src=cards.get(s.pendingPrompt.sourceIid)?.id||s.effectStack?.at(-1)?.sourceCardId;
   if(src==='66'||src==='132'){
     const pick=moves.find(c=>c.payload.choice===(src==='66'?'expanded_worlds':'healOnly'));
     if(pick)return pick;
   }
   if(['07','60'].includes(src)&&s.pendingPrompt.type==='CARD_SELECTION'){
     const want=low?['33','20']:['20','33'];
     const order=src==='07'?['60','74','32','20','49','09']:mem.rescue===s.turn?
       [...want,'32','74','49','09']:['32','74','20','49','09','33','60'];
     const select=best(moves,c=>{
       const ids=(c.payload.selectedIids||[c.payload.selectedIid]).map(i=>cards.get(i)?.id);
       let n=0;
       for(const x of new Set(ids)){
         if(!x)continue;
         const k=order.indexOf(x);
         n+=k<0?1:100-8*k-(['20','49','74'].includes(x)&&(held(x)||has(x))?65:0);
       }
       return n;
     });
     if(select)return select;
   }
   return normal(moves);
 }
 const end=moves.find(c=>c.type==='END_TURN');
 if(!end)return normal(moves);
 if(mem.closed===s.turn)return end;
 const byId=new Map();
 for(const c of moves){
   if(!['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD'].includes(c.type)||c.payload.faceDown)continue;
   const x=id(c);if(!byId.has(x))byId.set(x,[]);byId.get(x).push(c);
 }
 const gaps=[0,1,2].map(z=>zoneScore(s,z,p)-zoneScore(s,z,1-p));
 const occupancy=gaps.map((_,z)=>field.filter(e=>e.z===z).length);
 const lookup=new Map(field.map(e=>[e.card.iid,e]));
 const business=field.filter(e=>e.card.id==='49').map(e=>e.z);
 const tribute=new Map(field.map(e=>[e.card.iid,canUseAsConsolidationTribute(s,e,p)]));
 const stock=[...tribute.values()].reduce((n,x)=>n+(x.ok?x.reinforcement:0),0);
 // A final Mark needs a legal square in Bobby's lane. Keep one cheap
 // payment there. Irvine may turn the next character into that payment.
 const paymentZones=new Set((byId.get('66')||[]).map(c=>c.payload.destination.z));
 const bobbyLane=field.find(e=>e.card.id==='55'&&paymentZones.has(e.z))?.z;
 const spare=z=>field.filter(e=>e.z===z&&e.card.id!=='55'&&e.card.id!=='49'&&tribute.get(e.card.iid)?.ok).length;
 const reserves=gaps.map((_,z)=>spare(z));
 const front=mem.front??[0,1,2].sort((a,b)=>gaps[b]-gaps[a]).slice(0,2);
 const place=(x,zone)=>best(byId.get(x)||[],c=>{
   const d=c.payload.destination,z=d.z;
   if(zone!=null&&z!==zone)return -Infinity;
   let score=-Math.abs(gaps[z]+(active?8:2))*.45-occupancy[z]*.6;
   if(active&&['87','55','66','27'].includes(x)&&!front.includes(z))score-=65;
   if(active&&x==='87')score-=4*Math.max(0,gaps[z]-8);
   if(x==='49')score+=business.includes(z)?-40:field.filter(e=>e.z===z&&e.card.type!=='Supporter').length*15;
   if(x==='27'&&!active&&business.includes(z))score+=12;
   if(x==='55'||x==='66')score+=field.filter(e=>e.z===z&&e.card.id==='55').length*30+occupancy[z]*3;
   if(held('66')&&x==='55'){
     if(bobbyLane!=null&&z!==bobbyLane)score-=150;
     if(reserves[z]>=2||business.includes(z))score+=90;
     if(bobbyLane==null)score-=2*Math.max(-12,gaps[z]);
   }
   if(bobbyLane!=null&&x!=='66'&&d.z===bobbyLane&&reserves[d.z]<=1)score-=250;
   for(const i of c.payload.tributeIids||[]){
     const e=lookup.get(i);if(!e)continue;
     const value=effectiveFate(s,e);
     score-=value*2+(e.card.id==='49'?50:0)+(e.card.id==='55'?100:0);
     if(e.card.type!=='Supporter'&&value<=3)score+=8;
     if(e.card.id==='20'&&!active&&value>0)score-=5;
     if(e.card.id==='20'&&!active)score-=60;
     if(gaps[e.z]>0&&gaps[e.z]<=value&&e.z!==z)score-=12;
   }
   return score;
 });
 const hasMove=x=>byId.has(x);
 const early=place('07');
 if(early&&!active&&!mem.done)return early;
 const protectedNow=s.statuses.some(t=>t.statusType==='MORALE_DAMAGE_INFLICTED_ZERO'&&Number(t.playerIndex)===1-p&&t.activeFromTurn<=s.turn&&t.remainingTargetTurns>0);
 const blocked=s.statuses.some(t=>t.statusType==='SUPPORTER_EFFECTS_BLOCKED'&&Number(t.playerIndex)===p&&t.activeFromTurn<=s.turn&&t.remainingTargetTurns>0);
 // Project the next checkpoint with the real damage rules on a private copy.
 let damage=0;
 if(s.turn>=3&&!active&&!protectedNow&&s.gameSettings.healthPressureSeals){
   const w=sampleWorld(s,p,0);
   w.turn+=w.turn%2;
   resolveMoralePressureCycle({state:w,events:[]});
   damage=Math.max(0,hp-w.moralePressure.morale[p]);
 }
 const threshold=.8*(s.moralePressure?.maxMoraleBySide?.[p]||s.moralePressure?.maxMorale||200);
 const danger=!protectedNow&&s.turn>=3&&(damage>=14||hp-damage<=threshold+(s.turn%2?10:4));
 if(!active&&!mem.done&&(low||danger)){
   mem.rescue=s.turn;
   const shield=moves.find(c=>c.type==='ACTIVATE_EFFECT'&&id(c)==='20');
   const heal=place('132')||(!blocked&&place('33'));
   const wall=!blocked&&!protectedNow&&(shield||place('20'));
   const save=low?heal:wall||heal;
   if(save)return save;
   if(!blocked&&hasMove('60')&&deck.some(c=>c.id==='33'||(!low&&c.id==='20')))return place('60');
   const offers=moves.filter(c=>c.type==='SUPPORT_COMPANY'&&c.payload.ability==='call'&&c.payload.category==='protect'&&!c.payload.reroll);
   if(offers.length){
     for(const x of low?['132','33']:['20','132','33']){
       if(blocked&&x!=='132')continue;
       const choice=offers.find(c=>c.payload.cardId===x);
       if(!choice)continue;
       // A recruit is useless if this turn's set limit or board prevents playing it.
       const after=step(sampleWorld(s,p,0),p,choice);
       if(after&&actions(after,p).some(c=>['SET_CARD','CONSOLIDATE_CARD'].includes(c.type)&&!c.payload.faceDown&&
         after.players[p].hand.some(h=>h.iid===c.payload.cardIid&&h.id===x)))return choice;
     }
   }
   if(low&&wall)return wall;
 }
 const urgent=low||danger&&hp-damage<=threshold+10||s.turn>=s.maxTurns-1;
 const count=x=>hand.filter(c=>c.id===x).length;
 const ready=held('bh19')&&held('87')&&held('55')&&held('66')&&stock>=8&&
   (deck.length<=3||count('87')>=3&&count('55')>=2&&s.turn>=10||s.turn>=17&&count('87')>=2);
 if(!active&&!mem.done&&!urgent&&!ready){
   if(deck.length>=3&&hasMove('27')&&stock>=4&&hand.length<=10)return place('27');
   // Kazumi draws into the single Abed. Irvine can turn her into fuel later.
   for(const x of ['28','60','32','49','09','74','98','133','20','33']){
     if(blocked&&['60','32','33'].includes(x))continue;
     if(x==='33'&&hp>=200&&s.turn<10)continue;
     if(x==='20'&&has('20'))continue;
     if(hasMove(x))return place(x);
   }
   if(deck.length&&hasMove('27'))return place('27');
   if(deck.length&&s.turn<19)return end;
 }
 if(!mem.done){
   if(!active){
     // Use remaining free sets before the first note, never after it.
     for(const x of ['28','49','09','74','98','133'])if(hasMove(x))return place(x);
     if(!held('bh19')&&!urgent&&deck.length&&hasMove('27'))return place('27');
     mem.front=front;mem.turn=s.turn;mem.startMorale=hp;mem.remaining=deck.length;mem.fuel=stock;
   }
   const doubled=s.statuses.some(t=>t.type==='PERMANENT_FATE_GAIN_POTENCY'&&Number(t.playerIndex)===p);
   const layers=s.statuses.filter(t=>t.type==='CONSOLIDATION_FATE_BONUS'&&Number(t.playerIndex)===p).length;
   if(!doubled&&hasMove('bh19')&&stock>=4&&!low&&(held('87')||held('27')))return place('bh19');
   if(layers&&doubled&&has('55'))mem.comboTurn=s.turn;
   if(hasMove('87')&&(!layers||stock>=4||!held('55')))return place('87');
   const bobby=field.find(e=>e.card.id==='55'&&e.z===bobbyLane)||field.find(e=>e.card.id==='55');
   const canSpend=!bobby||!held('66')||bobbyLane==null||reserves[bobbyLane]>1||reserves.some((n,z)=>z!==bobbyLane&&n>0)&&business.includes(bobbyLane);
   if(hasMove('55')&&canSpend)return place('55');
   if(hasMove('27')&&canSpend)return place('27');
   if(bobby&&hasMove('66')){
     const finish=place('66',bobby.z);
     if(finish){mem.closed=s.turn;mem.done=true;return finish;}
   }
   if(layers||doubled||bobby){mem.done=true;return end;}
   if(urgent&&hasMove('27'))return place('27');
   if(!urgent)return end;
 }
 // A second Mark would undo the final declaration. Preserve the scoring
 // characters and do not spend half our Morale after the burst.
 const safe=moves.filter(c=>id(c)!=='66'&&c.payload?.ability!=='desperate'&&
   !c.payload.tributeIids?.some(i=>['55','87','66'].includes(cards.get(i)?.id)));
 return normal(safe.length?safe:moves);
}
