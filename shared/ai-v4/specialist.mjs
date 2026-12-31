import {preference} from './personas.mjs';
import {objectives} from './objectives-v2.mjs';
import {prove,delivered,own,key,step,canResume,usableAnchor,linaTarget} from './prove.mjs';
import {adaptive} from './adaptive.mjs';
import {sampleWorld} from '../ai/belief.mjs';
import {isOktaiConcealed} from '../ai/oktai-concealment.mjs';
import {createCommandOrderer} from '../ai/ordering.mjs';
import {aftercare,redirect} from './aftercare.mjs';
import {closing} from './closing.mjs';
import {landscapeChangeBlockReason} from '../engine/landscapes/runtime.mjs';
import {effectiveFate} from '../engine/modifiers.mjs';
import {zoneScore} from '../engine/scoring.mjs';

const pending=new WeakMap();
const plays=c=>['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD'].includes(c.type)&&!c.payload.faceDown;
const tutorIds=['07','13','60','68','06','84','29','48','91','08'];
const triggers=new Set(['05','16','18','31','32','33','47','50','60','64','68','37']);
const delayed=new Set(['blade','double','draw','convert','boost','shore','formation','chorus','radius','battery','bird','recycle','cascade','census','copy','relocate','revive']);
const windowOnly=new Set(['recycle','cascade','freeze','revive','ambush','raid']);
function continued(o,state,p,moves,trace){
 const q=pending.get(trace);
 if(!q)return;
 const m=trace.objective;
 const cancel=()=>{pending.delete(trace);m.breaks++;m.retry=state.turn+1;};
 if(!q.keys.length){
   pending.delete(trace);
   if(delivered(o,q.start,state,p,q.used)){
     m.paid=state.turn;m.anchor=q.used[0];m.members=q.used;
     // Free deployments and revivals leave the valuable target alongside
     // its enabler. Route protection and subsequent buffs to the payoff.
     const payoff={paper_trail:'125',second_sunrise:'124',copper_foundry:'38',
       lantern_fleet:'138',first_battalion:'bh17'}[o.name];
     if(payoff){
       const prior=new Set(own(q.start,p).map(e=>e.card.iid));
       const target=own(state,p).find(e=>e.card.id===payoff&&!prior.has(e.card.iid));
       if(target){
         m.anchor=target.card.iid;
         m.members=[...new Set([...q.used,m.anchor])];
       }
     }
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
   // A free deployment or a copy has a different target from a normal search.
   const targets={
     paper_trail:{'08':['125','03']},
     empty_cathedral:{'08':['136','124']},
     second_sunrise:{'69':['126','08'],'08':['124','126']},
     silent_calendar:{'69':['137','126'],'08':['137','126']},
     copper_foundry:{'08':['38','124']},
     storm_dice:{'120':['134']},
     island_relay:{'120':['86','bh01']},
     highland_chorus:{bh05:['19','57','15']}
   }[o.name]?.[src];
   if(targets&&!prompt.ordered){
     for(const x of targets){
       const answer=commands.find(c=>c.type==='ANSWER_PROMPT'&&!c.payload.cancel&&
         (c.payload.selectedIids||[c.payload.selectedIid||c.payload.targetIid]).some(i=>cards.get(i)?.id===x));
       if(answer&&step(s,p,answer))return answer;
     }
   }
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
 const place=x=>commands.filter(c=>plays(c)&&id(c)===x);
 const recruit=xs=>xs.map(x=>commands.find(c=>c.type==='SUPPORT_COMPANY'&&c.payload.ability==='call'&&!c.payload.reroll&&c.payload.cardId===x)).find(Boolean);
 const onlyBlocked=blocked&&reserve.some(x=>triggers.has(x));
 const enemy=own(s,1-p);
 // Do not spend the rewind to restore enemy losses or erase our own removal.
 const snapshot=s.boardTurnStartSnapshots?.[1-p];
 const rewind=o.kind==='rewind'&&snapshot&&
   enemy.reduce((v,e)=>v+effectiveFate(s,e),0)-
   snapshot.cards.reduce((v,e)=>v+Number(e.card.currentFate??e.card.fate??0),0);
 const badWindow=(o.kind==='rewind'&&!(rewind>0))||
   (o.kind==='clock'&&(s.moralePressure?.morale?.[p]??200)<=5*(s.maxTurns-s.turn)+20)||
   (o.kind==='freeze'&&!s.players[1-p].hand.length)||
   (o.kind==='raid'&&!enemy.some(e=>e.r===1))||
   (o.kind==='investigation'&&!stock('125')&&!side.discard.some(x=>x.id==='125'));
 // Retry after a new turn, a new payment or a change to legal targets.
 // Avoid repeating failed searches while cycling through UI-only actions.
 const fingerprint=[s.turn,s.supportersSetForCapThisTurn?.[p],side.deck.length,side.hand.length,
   s.players[1-p].hand.length,...field.map(e=>e.card.iid),...own(s,1-p).map(e=>e.card.iid)].join('/');
 const reasonable=options.some(c=>id(c)===reserve[0]);
 if(s.turn>=s.maxTurns-2)return close(normal(commands));
 if(!live&&!locked&&!badWindow&&!onlyBlocked&&!need.length&&m.retry!==s.turn+1&&s.turn<s.maxTurns&&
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
 // Re-evaluate after a reaction, changed board, or failed proof. Preserve the
 // engine while paying and keep irreversible effects for a useful window.
 // Spend counters only once the payoff is legal. In particular, don't feed
 // Emerald counters into an unrelated card while the intended engine is absent.
 const counterEngine=o.kind==='charge'?'134':o.kind==='relay'?'86':null;
 const engine=counterEngine&&find(counterEngine);
 const activate=x=>commands.find(c=>c.type==='ACTIVATE_EFFECT'&&
   cards.get(c.payload.sourceIid||c.payload.cardIid)?.id===x);
 if(engine){
   const have=Number(engine.card.counters?.[counterEngine==='134'?'gatchaCounters':'boleslawCounters']||0);
   const action=have>=2?activate(counterEngine):!blocked&&activate('120');
   if(action&&step(s,p,action))return action;
 }
 if(o.kind==='tax'&&find('36')){
   const z=find('36').z,action=activate('36');
   if(action&&zoneScore(s,z,1-p)>0&&step(s,p,action))return action;
 }
 const holds=new Set();
 const zones=new Map();
 const pile=side.discard;
 const at=(anchor,...ids)=>{const e=find(anchor);if(e)for(const x of ids)zones.set(x,e.z);};
 const wait=(...ids)=>ids.forEach(x=>holds.add(x));
 const available=x=>hand(x)||stock(x);
 switch(o.name){
   case 'sun_dial':
     if(!find('bh02')&&available('bh02')&&side.hand.length>3)wait('27','32');
     at('bh02','40','32','73');break;
   case 'silent_majority':
     if(!find('bh08')&&hand('bh08')&&total>=3)wait('18','67');
     at('bh08','67','12','18');break;
   case 'high_water_mark':
     if(!find('bh15')&&available('bh15'))wait('22','05');
     at('bh15','22','05');break;
   case 'three_lanterns':
     if(hand('15')&&!find('15'))wait('19','bh12');
     at('15','19','bh12','44');break;
   case 'night_ferry':
     if(!find('138')&&hand('138'))wait('110');
     at('138','110','06','13','27');break;
   case 'open_season':
     if(!enemy.length)wait('39','30','31','16');
     if(!enemy.some(e=>e.r===1))wait('30');break;
   case 'first_battalion':{
     const ahead=[0,1,2].reduce((n,z)=>n+zoneScore(s,z,p)-zoneScore(s,z,1-p),0)>0;
     if(ahead&&hand('bh17')&&!find('bh17'))wait('124');
     if(!ahead&&hand('124'))wait('bh17');
     at('124','05','12');break;
   }
   case 'lantern_fleet':
     if(!find('110')&&hand('110'))wait('138');
     at('138','48','06','27');break;
   case 'second_sunrise':
     if(!pile.some(x=>Number(x.baseFate??x.fate)>=8))wait('122');
     if(stock('124')&&!pile.some(x=>x.id==='124')&&hand('122'))wait('42');break;
   case 'painted_current':
     if(hand('130')&&!find('130')&&total>=3)wait('15','19');
     at('130','15','19','29','28','98','09');break;
   case 'silent_calendar':
     if(!pile.some(x=>['126','137'].includes(x.id))||risk)wait('69');
     if(!s.players[1-p].hand.length)wait('126');break;
   case 'empty_cathedral':
     at('136','124','12');break;
   case 'last_bell':
     if(!(rewind>=6))wait('127');
     if(!enemy.some(e=>effectiveFate(s,e)>=6))wait('123');break;
   case 'paper_trail':
     if(!find('125')&&available('125'))wait('03');
     if(hand('08')&&stock('125'))wait('75');
     at('125','03');break;
   case 'storm_dice':
     if(hand('134')&&!find('134'))wait('23','109');
     at('134','23');break;
   case 'clockwork_orchard':
     if(badWindow||s.maxTurns-s.turn<4)wait('106');
     if(s.turn<18)wait('bh25');
     at('106','46','141','05');break;
   case 'copper_foundry':
     if(hand('110')&&!find('110'))wait('38');
     at('38','05');break;
   case 'harbor_patrol':
     if(!enemy.some(e=>e.r===1))wait('30');
     if(!enemy.some(e=>e.card.type==='Supporter'))wait('16');break;
   case 'ink_and_steel':
     if(!find('40')&&hand('40')&&side.hand.length>2)wait('32','27');
     if(s.turn<18)wait('bh25');
     at('46','03','05');break;
   case 'island_relay':
     if(!find('86')&&hand('86')&&total>=2)wait('40','48');
     at('86','40','48');break;
   case 'border_toll':
     if(hand('109')&&!find('109')&&s.players[1-p].hand.length>3)wait('36');
     if(find('109')&&enemy.some(e=>e.z===find('109').z))at('109','36');
     break;
   case 'highland_chorus':
     if(!find('19')&&hand('19'))wait('57');
     at('19','57','15','bh05');break;
 }
 const safePayment=c=>!(c.payload.tributeIids||[]).some(i=>m.members?.includes(i));
 const canWait=!exit&&!risk&&!live&&s.turn<=o.until;
 const gaps=live?[0,1,2].map(z=>zoneScore(s,z,p)-zoneScore(s,z,1-p)):[];
 const widen=live&&gaps[anchor.z]>8&&gaps.filter(g=>g>0).length<2;
 const sparseZone=o.kind==='space'?find('136')?.z:null;
 const outside=new Set(sparseZone==null?[]:options.filter(c=>c.payload.destination.z!==sparseZone).map(id));
 const guarded=commands.filter(c=>{
   if(!plays(c))return true;
   const x=id(c),z=c.payload.destination.z;
   if((canWait&&holds.has(x))||(live&&!safePayment(c)))return false;
   if((canWait||live&&!risk&&!widen)&&zones.has(x)&&zones.get(x)!==z)return false;
   if(sparseZone===z&&cards.get(c.payload.cardIid)?.type==='Supporter'&&outside.has(x))return false;
   return true;
 });
 if(guarded.length&&(guarded.some(plays)||guarded.some(c=>c.type==='END_TURN')))commands=guarded;
 if(live){
   const finish=c=>close(widen?redirect(o,s,p,commands,c,gaps,rank):c);
   const choice=aftercare(o,s,p,m,commands.filter(plays),rank,blocked);
   if(choice){m.followed=(m.followed||0)+1;return finish(choice);}
   if(risk)return finish(base(commands));
   const call=recruit(o.follow.filter(x=>!hand(x)));
   if(call)return call;
   const safe=commands.filter(safePayment);
   return finish(base(safe.length?safe:commands));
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
 // Don't wait for a relocation when the opponent already put a valuable
 // target in the contested row. The next turn may close this window.
 if(['ambush','raid'].includes(o.kind)&&enemy.some(e=>e.r===1&&effectiveFate(s,e)>=6)){
   const hit=pick(place('30').filter(c=>enemy.some(e=>e.r===1&&e.z===c.payload.destination.z&&effectiveFate(s,e)>=6)));
   if(hit&&step(s,p,hit))return hit;
 }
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
     const allowed=x=>x==='29'?wantedCard.affiliation==='third_great_war':
       x==='48'?wantedCard.affiliation==='expanded_worlds':x==='08'?wantedCard.affiliation==='reality':
       x==='68'?wantedCard.type==='Coordinator'&&wantedCard.rarity!=='star':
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
