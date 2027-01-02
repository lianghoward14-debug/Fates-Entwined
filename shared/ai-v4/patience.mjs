import {legalCommandTemplates,simulateCommand} from '../engine/index.mjs';
import {boardEntries,controllerOf} from '../engine/selectors.mjs';
import {sampleWorld} from '../ai/belief.mjs';
import {createCommandOrderer} from '../ai/ordering.mjs';
import {moraleConsolidationLimit,moraleConsolidationsUsed} from '../engine/morale-pressure.mjs';
import {effectiveFate} from '../engine/modifiers.mjs';
import {zoneScore} from '../engine/scoring.mjs';
const core=['bh19','89','03'];
const key=c=>JSON.stringify([c.type,c.payload]);
const match=(moves,id)=>moves.find(c=>key(c)===id);
const target=(moves,id)=>moves.find(c=>c.type==='ANSWER_PROMPT'&&
 [c.payload.targetIid,c.payload.selectedIid,...(c.payload.selectedIids||[])].includes(id));
const active=(s,p)=>boardEntries(s).filter(e=>controllerOf(e.card)===p&&!e.card.faceDown);
const step=(s,p,c)=>{
 if(!c)return;
 const r=simulateCommand(s,{type:c.type,payload:c.manualOnly?{...c.payload,userActivated:true}:c.payload||{},
   commandId:'chain'+s.revision,expectedRevision:s.revision,matchId:s.matchId},{playerId:s.players[p].id});
 return r.ok?r.state:null;
};
const movesFor=(s,p)=>legalCommandTemplates(s,p).filter(c=>c.type!=='CONCEDE');
export function burst(s,p,deadline=Infinity,opening){
 const hand=s.players[p].hand;
 if(!core.every(id=>hand.some(c=>c.id===id))||moraleConsolidationLimit(s,p)-moraleConsolidationsUsed(s,p)<3)return;
 const [abed,z,h]=core.map(id=>hand.find(c=>c.id===id).iid);
 const own=active(s,p),fuel=own.filter(e=>e.card.type==='Supporter');
 const byId=new Map(own.map(e=>[e.card.iid,e.card.id]));
 if(fuel.reduce((n,e)=>n+(e.card.id==='09'?2:1),0)<6)return;
 let budget=80,best;
 function search(w,path,zone){
   if(performance.now()>deadline||--budget<0||!w||w.outcome||w.turn!==s.turn||w.activePlayer!==p)return;
   const index=path.length;
   const moves=index===0&&opening?opening:movesFor(w,p);
   if(index>=3){
     const c=w.pendingPrompt?target(moves,z):moves.find(m=>m.type==='ACTIVATE_EFFECT'&&(m.payload.sourceIid||m.payload.cardIid)===h);
     if(!c||index>=5)return;
     const next=step(w,p,c);
     if(!next)return;
     if(!w.pendingPrompt)return search(next,[...path,c],zone);
     const e=active(next,p).find(e=>e.card.iid===z);
     if(!e)return;
     const fate=effectiveFate(next,e);
     if(fate<=effectiveFate(w,active(w,p).find(x=>x.card.iid===z)))return;
     if(!best||fate>best.fate)best={path:[...path,c],fate,zone,z};
     return;
   }
   if(w.pendingPrompt||w.pendingHandLimit)return;
   const iid=[abed,z,h][index];
   const rows=moves.filter(c=>c.type==='CONSOLIDATE_CARD'&&!c.payload.faceDown&&c.payload.cardIid===iid&&
     (index!==2||c.payload.destination.z===zone));
   const seen=new Set();
   const score=c=>c.payload.tributeIids.reduce((n,id)=>n+(byId.get(id)==='73'?(index===1?10:-8):0)-1,0);
   // Leave a pair in one zone for Howard and Zsofia, including a local tribute for each.
   const available=active(w,p).filter(e=>e.card.type==='Supporter');
   const weight=c=>{
     const left=available.filter(e=>!c.payload.tributeIids.includes(e.card.iid));
     const count=z=>left.filter(e=>e.z===z).length;
     const room=index===0?Math.max(...[0,1,2].map(count)):count(c.payload.destination.z);
     return score(c)+Math.min(2-index,room)*15;
   };
   const weights=new Map(rows.map(c=>[c,weight(c)]));
   rows.sort((a,b)=>weights.get(b)-weights.get(a));
   for(const c of rows){
     const d=c.payload.destination.z,spent=c.payload.tributeIids;
     const sig=d+'|'+spent.join(',');
     if(seen.has(sig))continue;
     seen.add(sig);
     if(index===1&&!fuel.some(e=>e.z===d&&!spent.includes(e.card.iid)&&active(w,p).some(x=>x.card.iid===e.card.iid)))continue;
     search(step(w,p,c),[...path,c],index===1?d:zone);
     if(budget<=0||performance.now()>deadline||best?.fate>=82)return;
   }
 }
 search(s,[],null);
 return best;
}
export function patience(s,p,moves,trace,normal){
 const w=sampleWorld(s,p,0),hand=w.players[p].hand,deck=w.players[p].deck,own=active(w,p);
 const held=id=>hand.find(c=>c.id===id);
 const memory=trace.patience??={queue:[]};
 if(w.pendingHandLimit&&!memory.done){
   // Preserve one copy of each combo piece and as many unused tutors as possible.
   const loss=c=>{
     const kept=hand.filter(x=>!c.payload.discardedIids.includes(x.iid));
     return core.filter(id=>held(id)&&!kept.some(x=>x.id===id)).length*100+
       hand.filter(x=>c.payload.discardedIids.includes(x.iid)&&['84','09','73'].includes(x.id)).length;
   };
   const choices=moves.filter(c=>c.type==='DISCARD_TO_HAND_LIMIT');
   if(choices.length)return choices.sort((a,b)=>loss(a)-loss(b))[0];
 }
 if(memory.queue.length){
   const c=memory.turn===s.turn&&match(moves,memory.queue[0]);
   if(c){
     memory.queue.shift();
     if(!memory.queue.length)memory.done=true;
     return c;
   }
   memory.queue=[];memory.interrupted=true;
 }
 const rank=createCommandOrderer(w,p);
 const pick=cs=>cs.sort((a,b)=>rank(b)-rank(a))[0];
 const place=id=>moves.filter(c=>['SET_CARD','CONSOLIDATE_CARD','SET_CARD_FROM_DECK'].includes(c.type)&&
   !c.payload.faceDown&&[...hand,...deck].some(x=>x.id===id&&x.iid===c.payload.cardIid));
 const recruit=id=>moves.find(c=>c.type==='SUPPORT_COMPANY'&&c.payload.ability==='call'&&!c.payload.reroll&&c.payload.cardId===id);
 const missing=['03','bh19','89'].filter(id=>!held(id));
 const anchor=own.find(e=>e.card.iid===memory.z);
 if(w.pendingPrompt){
   if(w.pendingPrompt.sourceIid==='landscape:igb20'||w.effectStack?.at(-1)?.sourceIid==='landscape:igb20'){
     const enemies=active(w,1-p).sort((a,b)=>effectiveFate(w,b)-effectiveFate(w,a));
     // The prompt may list immune targets that resolution rejects.
     const answer=enemies.map(e=>target(moves,e.card.iid)).find(c=>c&&step(w,p,c))||
       moves.find(c=>c.type==='ANSWER_PROMPT'&&(c.payload.cancel||c.payload.selectedIids?.length===0));
     if(answer){memory.pella=true;return answer;}
   }
   const source=own.find(e=>e.card.iid===w.pendingPrompt.sourceIid)?.card.id;
   if(anchor&&['12','05'].includes(source)){
     const next=target(moves,anchor.card.iid);if(next)return next;
   }
   if(['84','60','06'].includes(source)){
     const needs=memory.done?['64','12','05']:source!=='60'?[...missing,'73','09','74']:['09','73','74'];
     for(const id of needs){
       if(held(id)&&!['73','09','64'].includes(id))continue;
       const c=deck.find(x=>x.id===id);
       const next=c&&target(moves,c.iid);
       if(next){(memory.searches??=[]).push(id);return next;}
     }
   }
   return normal(moves);
 }
 if(memory.done){
   if(anchor){
     const lane=id=>place(id).filter(c=>c.payload.destination.z===anchor.z);
     const ahead=w.landscapeId!=='igb1'&&zoneScore(w,anchor.z,p)-zoneScore(w,anchor.z,1-p)>=4;
     if(ahead){
       // Blade Dance applies to the entire next calculation, even from another zone.
       const hit=pick(lane('64'))||pick(place('64'));
       if(hit){(memory.duelTurns??=[]).push(w.turn);return hit;}
       if(!held('64')){
         const tutor=deck.some(c=>c.id==='64')&&(pick(lane('60'))||pick(place('60')));
         if(tutor)return tutor;
         if(recruit('64'))return recruit('64');
       }
     }
     const cover=pick(place('12').filter(c=>c.payload.destination.z===anchor.z));
     if(cover)return cover;
     if(!held('12')&&recruit('12'))return recruit('12');
     if(ahead){
       for(const id of ['05','79','58']){
         const next=pick(lane(id));
         if(next)return next;
       }
     }
   }
   return normal(moves);
 }
 if(!missing.length&&!memory.interrupted&&s.turn>=4){
   const result=burst(w,p,performance.now()+900,moves);
   if(globalThis.process?.env?.V4_PATIENCE_TRACE)console.log("proof",s.turn,result?.fate,moves.length);
   if(result&&match(moves,key(result.path[0]))){
     Object.assign(memory,{turn:s.turn,z:result.z,predicted:result.fate,queue:result.path.slice(1).map(key)});
     return match(moves,key(result.path[0]));
   }
 }
 const fuel=own.filter(e=>e.card.type==='Supporter');
 const stock=fuel.reduce((n,e)=>n+(e.card.id==='09'?2:1),0);
 if(globalThis.process?.env?.V4_PATIENCE_TRACE&&memory.lastTurn!==w.turn){
   memory.lastTurn=w.turn;
   console.log(p,s.turn,missing.join('/'),stock,place('bh19').length,own.map(e=>e.card.id+'@'+e.z).join(' '));
 }
 const stranded=missing.some(id=>!deck.some(x=>x.id===id));
 if(stranded||memory.interrupted||missing.length&&stock>=6&&w.turn>=8){
   const recovery=missing.map(recruit).find(Boolean);
   if(recovery)return recovery;
   // The restored list can recycle searches and Morale pressure with Crossroads.
   if(w.players[p].discard.some(x=>['60','64','05'].includes(x.id))&&w.moralePressure.morale[p]>35){
     const recover=pick(place('58'));
     if(recover)return recover;
   }
   const swing=pick(place('05').filter(c=>{
     const z=c.payload.destination.z;
     return own.some(e=>e.z===z)&&Math.abs(zoneScore(w,z,p)-zoneScore(w,z,1-p))<=4;
   }));
   if(swing){memory.pivot=w.turn;return swing;}
 }
 const kv=place('84').filter(c=>!c.payload.tributeIids.some(id=>fuel.some(e=>e.card.iid===id&&['73','09'].includes(e.card.id))));
 if(kv.length&&(missing.length||stock>=7&&deck.some(c=>c.id==='73')&&hand.filter(c=>c.id==='73').length<2))return pick(kv);
 for(const id of ['28','98','09','73','60','74','79','16','05']){
   const options=place(id);
   if(options.length&&stock<7||options.length&&stock<10&&!missing.length&&id==='09'){
     const together=options.filter(c=>fuel.some(e=>e.z===c.payload.destination.z));
     return pick(together.length?together:options);
   }
 }
 if(missing.length&&place('84').length)return pick(place('84'));
 if(missing.length&&!held('84')){
   const extra=missing.map(recruit).find(Boolean)||recruit('84')||recruit('06');
   if(extra)return extra;
 }
 // Do not let a fallback or a hand-limit decision break the held trio.
 const safe=moves.filter(c=>!hand.some(x=>core.includes(x.id)&&
   (c.payload?.cardIid===x.iid||c.payload?.discardedIids?.includes(x.iid))));
 const pass=safe.find(c=>c.type==='END_TURN');
 if(pass&&!memory.interrupted&&!stranded&&w.turn<12)return pass;
 return normal(safe.length?safe:moves);
}
