import {preference} from './personas.mjs';
import {objectives} from './objectives-v2.mjs';
import {prove,delivered,own,key,step,canResume,usableAnchor,linaTarget} from './prove.mjs';
import {adaptive} from './adaptive.mjs';
import {sampleWorld} from '../ai/belief.mjs';
import {isOktaiConcealed} from '../ai/oktai-concealment.mjs';
import {createCommandOrderer} from '../ai/ordering.mjs';
import {aftercare} from './aftercare.mjs';
import {closing} from './closing.mjs';
import {landscapeChangeBlockReason} from '../engine/landscapes/runtime.mjs';

const pending=new WeakMap();
const plays=c=>['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD'].includes(c.type)&&!c.payload.faceDown;
const tutorIds=['07','13','60','68','06','84','29','48','91','08'];
const triggers=new Set(['05','16','18','31','32','33','47','50','60','64','68','37']);
const delayed=new Set(['blade','double','draw','convert','boost','shore','formation','chorus','radius','battery','bird','recycle','cascade','census','copy','relocate','revive']);
const windowOnly=new Set(['recycle','cascade','freeze','revive']);
function continued(o,state,p,moves,trace){
 const q=pending.get(trace);
 if(!q)return;
 const m=trace.objective;
 const cancel=()=>{pending.delete(trace);m.breaks++;m.retry=state.turn+1;};
 if(!q.keys.length){
   pending.delete(trace);
   if(delivered(o,q.start,state,p,q.used)){
     m.paid=state.turn;m.anchor=q.used[0];m.members=q.used;
   }else cancel();
   return;
 }
 if(state.turn!==q.turn||state.revision!==q.revision)return cancel();
 const c=moves.find(x=>key(x)===q.keys[0]);
 if(!c)return cancel();
 q.keys.shift();q.revision++;
 return c;
}
// Settle even when the match ended on the final command.
export function settle(trace,deck,state,p){
 const q=pending.get(trace);
 if(q&&!q.keys.length)continued(objectives.get(deck.baseStrategy),state,p,[],trace);
}
export function specialist(deck,state,p,commands,trace,normal){
 const o=objectives.get(deck.baseStrategy);
 if(!o)throw Error(deck.id);
 const m=trace.objective??={kind:o.kind,attempts:0,breaks:0,searches:[],held:0};
 if(isOktaiConcealed(state,p)){pending.delete(trace);return normal(commands);}
 const next=continued(o,state,p,commands,trace);
 if(next)return next;
 const s=sampleWorld(state,p,0),side=s.players[p],field=own(s,p);
 const hand=id=>side.hand.some(c=>c.id===id),stock=id=>side.deck.some(c=>c.id===id);
 const find=id=>field.find(e=>e.card.id===id);
 const core=o.steps.filter(x=>x.link!=='*').map(x=>x.id);
 const first=core[0],anchor=field.find(e=>e.card.iid===m.anchor);
 const reserve=core.filter((id,i)=>i||!canResume(o)||!field.some(e=>usableAnchor(o,s,e))).map(x=>x==='03'&&linaTarget(o,side)?'08':x);
 const need=reserve.filter(id=>!hand(id));
 const fuel=field.filter(e=>e.card.type==='Supporter'&&!core.includes(e.card.id));
 const total=fuel.reduce((n,e)=>n+(e.card.id==='09'?2:1),0);
 const cards=new Map([...side.hand,...side.deck,...side.discard,...field.map(x=>x.card)].map(c=>[c.iid,c]));
 const id=c=>cards.get(c.payload.cardIid)?.id;
 const risk=(s.moralePressure?.morale??[200,200])[p]<40||s.turn>=s.maxTurns-4;
 const locked=o.kind==='snow'&&!!landscapeChangeBlockReason(s,'igb15')&&s.landscapeId!=='igb15';
 const unavailable=need.some(x=>!stock(x));
 const blocked=s.statuses.some(x=>x.statusType==='SUPPORTER_EFFECTS_BLOCKED'&&x.playerIndex===p&&x.activeFromTurn<=s.turn&&x.remainingTargetTurns>0)
   ||s.landscapeId==='igb15'&&s.landscapeState.supporterEffectsThisTurn[p]>0;
 const live=m.paid&&!!anchor;
 const exit=locked||risk||s.turn>o.until||unavailable||m.paid&&!live||m.failedTurns>=5;
 const priority=live?o.follow:exit?o.exit:need;
 const wanted=[...new Set([...priority,...(total<4?['09','73','74']:[]),...o.follow,...o.exit])].filter(x=>!hand(x));
 const base=list=>adaptive(deck,state,p,list,trace,normal);
 const close=c=>closing(state,s,p,commands,m,c);
 const prior=createCommandOrderer(s,p,trace.persona?.traits),bias=preference(s,p,trace.persona);
 const rank=c=>prior(c)+bias(c);
 const pick=(list,value=rank)=>{let best,high=-Infinity;for(const c of list){const n=value(c);if(n>high){best=c;high=n;}}return best;};
 if(s.pendingHandLimit&&!exit&&!live){
   const drop=pick(commands.filter(c=>c.type==='DISCARD_TO_HAND_LIMIT'),c=>{
     const kept=new Set(side.hand.filter(x=>!c.payload.discardedIids.includes(x.iid)).map(x=>x.id));
     return reserve.filter(x=>kept.has(x)).length*100+(kept.has(o.tutor)?7:0)+(kept.has('09')?4:0);
   });
   if(drop)return drop;
 }
 if(s.pendingPrompt||s.pendingHandLimit){
   const prompt=s.pendingPrompt,src=cards.get(prompt?.sourceIid)?.id;
   if(prompt&&!prompt.ordered&&tutorIds.includes(src)&&prompt.type==='CARD_SELECTION'){
     const offer=pick(commands.filter(c=>c.type==='ANSWER_PROMPT'&&!c.payload.cancel),c=>{
       const list=(c.payload.selectedIids||[c.payload.selectedIid]).map(i=>cards.get(i)?.id);
       const match=[...new Set(list)].filter(x=>wanted.includes(x));
       return match.length?match.reduce((n,x)=>n+100-wanted.indexOf(x)*5,0):-Infinity;
     });
     if(offer&&step(s,p,offer)){
       m.searches.push((offer.payload.selectedIids||[offer.payload.selectedIid]).map(i=>cards.get(i)?.id).filter(Boolean));
       return offer;
     }
   }
   if(live&&['05','22','12','03','bh23'].includes(src)){
     const target=pick(commands.filter(c=>c.type==='ANSWER_PROMPT'&&(c.payload.selectedIids||[c.payload.selectedIid]).includes(m.anchor)));
     if(target&&step(s,p,target))return target;
   }
   return base(commands);
 }
 const options=commands.filter(plays);
 const place=x=>options.filter(c=>id(c)===x);
 const recruit=xs=>xs.map(x=>commands.find(c=>c.type==='SUPPORT_COMPANY'&&c.payload.ability==='call'&&!c.payload.reroll&&c.payload.cardId===x)).find(Boolean);
 const onlyBlocked=blocked&&reserve.some(x=>triggers.has(x));
 // Retry after a new turn, a new payment or a change to legal targets.
 // Avoid repeating failed searches while cycling through UI-only actions.
 const fingerprint=[s.turn,s.supportersSetForCapThisTurn?.[p],side.deck.length,side.hand.length,
   s.players[1-p].hand.length,...field.map(e=>e.card.iid),...own(s,1-p).map(e=>e.card.iid)].join('/');
 const reasonable=options.some(c=>id(c)===reserve[0]);
 if(s.turn>=s.maxTurns-2)return close(normal(commands));
 if(!live&&!locked&&!onlyBlocked&&!need.length&&m.retry!==s.turn+1&&s.turn<s.maxTurns&&
    reasonable&&m.checked!==fingerprint&&(!m.pivot||(m.failedTurns||0)<4)){
   m.checked=fingerprint;
   m.attempts++;
   if(m.lastAttempt!==s.turn){
     m.lastAttempt=s.turn;
     m.failedTurns=(m.failedTurns||0)+1;
   }
   const line=prove(o,s,p,{persona:trace.persona,deadline:performance.now()+500});
   if(line&&commands.some(c=>key(c)===key(line.path[0]))){
     m.started=s.turn;
     pending.set(trace,{start:s,turn:s.turn,revision:s.revision,keys:line.path.map(key),used:line.used});
     return continued(o,state,p,commands,trace);
   }
 }
 const safePayment=c=>!(c.payload.tributeIids||[]).some(i=>m.members?.includes(i));
 if(live){
   const choice=aftercare(o,s,p,m,options,rank,blocked);
   if(choice){m.followed=(m.followed||0)+1;return close(choice);}
   if(risk)return close(base(commands));
   const call=recruit(o.follow.filter(x=>!hand(x)));
   if(call)return call;
   const safe=commands.filter(safePayment);
   return close(base(safe.length?safe:commands));
 }
 if(exit){
   if(!m.pivot)m.pivot=s.turn;
   const recovery=unavailable&&!risk&&s.turn<=o.until&&recruit(need);
   if(recovery)return recovery;
   if(!risk&&!live){
     for(const x of o.exit){
       if(blocked&&triggers.has(x)||x==='03'&&!find('38')&&!find('21'))continue;
       const c=pick(place(x));
       if(c&&!m.recovered){m.recovered=x;return c;}
     }
   }
   return close(base(commands));
 }
 // Only reserve interdependent pieces while the rest can arrive. Don't
 // withhold a clock, a standalone threat or an early growth engine forever.
 const committed=reserve.filter(hand);
 const save=new Set(committed.filter(x=>x!==first||windowOnly.has(o.kind)||!canResume(o)&&committed.length>1||
   delayed.has(o.kind)&&committed.length>=2&&s.turn<=o.until-4&&!['35','46','124','138','bh02','15'].includes(x)));
 if(m.held>=10&&!windowOnly.has(o.kind))save.clear();
 // Protect the next payment only while the complete line is in hand.
 // The proof above still tries discounted and alternative legal costs first.
 const bill=committed.reduce((sum,x)=>sum+Number(side.hand.find(c=>c.id===x)?.cost||0),0);
 const building=!need.length&&!onlyBlocked&&bill>total&&s.turn<o.until&&s.players[p].hand.length<9;
 const candidates=commands.filter(c=>!plays(c)||!(building&&c.type==='CONSOLIDATE_CARD')&&!save.has(id(c))&&!(id(c)===first&&o.steps[0].link==='!'&&c.payload.destination?.r===1)&&!(blocked&&triggers.has(id(c))));
 if(candidates.length!==commands.length)m.held++;
 if(need.length&&(committed.length||field.some(e=>usableAnchor(o,s,e)))&&s.turn<=o.until){
   const wantedCard=side.deck.find(c=>c.id===need[0]);
   if(wantedCard){
     const tutors=[...(wantedCard.rarity==='star'?['27']:[]),o.tutor,'84','06','68','60','13'];
     const allowed=x=>x==='68'?wantedCard.type==='Coordinator'&&wantedCard.rarity!=='star':
       ['60','13'].includes(x)?wantedCard.type==='Supporter':x==='06'?wantedCard.rarity!=='star':true;
     for(const x of tutors){
       if(!allowed(x)||core.includes(x)||x==='27'&&side.deck.length<3)continue;
       const c=pick(candidates.filter(c=>plays(c)&&id(c)===x));
       if(c)return c;
     }
   }
 }
 if(committed.length&&total<6){
   for(const x of ['28','09','73','98','74']){
     const list=candidates.filter(c=>plays(c)&&id(c)===x);
     const a=find(first);
     const choice=pick(list,c=>rank(c)+(a&&c.payload.destination.z===a.z?20:0));
     if(choice)return choice;
   }
 }
 return base(candidates.length?candidates:commands);
}
