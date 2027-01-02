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
       lantern_fleet:'110',first_battalion:'bh17'}[o.name];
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
 // A simulated hand is only a guess. Re-select from Maria's revealed legal targets.
 const prompt=state.pendingPrompt;
 if(prompt?.playerIndex===p&&prompt.type==='CARD_SELECTION'&&own(state,p).some(e=>e.card.iid===prompt.sourceIid&&e.card.id==='61')){
   const options=moves.filter(x=>x.type==='ANSWER_PROMPT'&&x.payload.selectedIid);
   const shown=state.players[1-p].hand.filter(x=>options.some(c=>c.payload.selectedIid===x.iid));
   const score=c=>{
     const card=shown.find(x=>x.iid===c.payload.selectedIid);
     return card?shown.filter(x=>x.id===card.id).reduce((v,x)=>v+Math.min(9,x.currentFate??x.baseFate),0):0;
   };
   if(options.length){
     if(JSON.parse(q.keys[0])[0]==='ANSWER_PROMPT')q.keys.shift();
     q.revision++;
     return options.sort((a,b)=>score(b)-score(a))[0];
   }
 }
 // A Supporter-only hand produces no Maria prompt. Resume only when the
 // exact next placement (including its payment and square) is still legal.
 if(o.kind==='radius'&&!prompt&&JSON.parse(q.keys[0])[0]==='ANSWER_PROMPT'&&
    moves.some(x=>x.type==='CONSOLIDATE_CARD'&&key(x)===q.keys[1]))q.keys.shift();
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
 // Keep the patrol's formation intact through searches and consolidations.
 if(o.name==='harbor_patrol'&&!state.pendingPrompt&&state.turn<state.maxTurns-1){
   const team=own(state,p);
   const protect=new Set(team.filter(e=>e.card.id==='63'||e.card.id==='59'&&team.some(a=>a.z===e.z&&a.card.id==='63')).map(e=>e.card.iid));
   if(protect.size){
     const safe=commands.filter(c=>!c.payload?.tributeIids?.some(i=>protect.has(i))&&!(c.type==='DISCARD_CARD'&&protect.has(c.payload.targetIid)));
     if(safe.length)commands=safe;
   }
 }
 if(o.name==='night_shift'&&!state.pendingPrompt&&state.turn<20){
   const keep=new Set(own(state,p).filter(e=>['65','34'].includes(e.card.id)).map(e=>e.card.iid));
   const safe=commands.filter(c=>!c.payload?.tributeIids?.some(i=>keep.has(i)));
   if(safe.length)commands=safe;
 }
 const next=continued(o,state,p,commands,trace);
 if(next)return next;
 const s=sampleWorld(state,p,0),side=s.players[p],field=own(s,p);
 const hand=id=>side.hand.some(c=>c.id===id),stock=id=>side.deck.some(c=>c.id===id);
 const find=id=>field.find(e=>e.card.id===id);
 const core=o.steps.filter(x=>x.link!=='*').map(x=>x.id);
 const first=core[0],anchor=field.find(e=>e.card.iid===m.anchor);
 const invested=x=>Number(x.currentFate??x.fate)>Number(x.baseFate??x.fate)+6;
 if(o.name==='ai_bubble_2026'&&!s.pendingPrompt&&!s.pendingHandLimit){
   const keep=new Set(field.filter(e=>invested(e.card)).map(e=>e.card.iid));
   const safe=commands.filter(c=>!c.payload?.tributeIids?.some(i=>keep.has(i)));
   if(safe.length)commands=safe;
 }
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
 // Budget the whole remaining sequence before spending on backup cards.
 const price=x=>Number((side.hand.find(c=>c.id===x)||side.deck.find(c=>c.id===x))?.cost||0);
 const shortfall=reserve.reduce((n,x)=>n+price(x),0)-total;
 const supply=shortfall>1?['09','74','28','73','98']:['73','74','98','28','09'];
 const wanted=[...new Set([...priority,...(!live&&!exit&&shortfall>0?supply:[]),...o.follow,...o.exit])]
   .filter(x=>stock(x)&&(!hand(x)||supply.includes(x)));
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
   if(o.name==='ai_bubble_2026'&&['13','60','06'].includes(src)&&prompt.type==='CARD_SELECTION'){
     // Choose the exact upgraded copy, even with several identical names.
     const fetch=pick(commands.filter(c=>c.type==='ANSWER_PROMPT'),c=>{
       const gains=(c.payload.selectedIids||[c.payload.selectedIid]).map(i=>cards.get(i)).filter(x=>x&&invested(x));
       return gains.length?gains.reduce((v,x)=>v+Number(x.currentFate),0):-Infinity;
     });
     if(fetch&&step(s,p,fetch))return fetch;
   }
   // Forecast only from visible cards and hand size. A visible cluster
   // is stronger evidence than the default early-game guess.
   if((src==='105'||src==='107')&&prompt.type==='MODAL_CHOICE'){
     const visible=own(s,1-p),types=['Initiator','Coordinator','Dauntless','Improvisor'];
     const count=t=>visible.filter(e=>e.card.type===t).length;
     const bestType=types.sort((a,b)=>count(b)-count(a))[0];
     const action=s.players[1-p].hand.length<=2?'DRAW':
       count('Coordinator')||count('Dauntless')?'FATE':s.turn<=8?'SEARCH':'FATE';
     const answer=commands.find(c=>c.type==='ANSWER_PROMPT'&&c.payload.choice===(src==='105'?bestType:action));
     if(answer&&step(s,p,answer))return answer;
   }
   if(o.name==='night_shift'&&['34','66'].includes(src)){
     const declaration=commands.find(c=>c.payload.choice==='third_great_war');
     if(declaration)return declaration;
   }
   if(src==='50'&&o.name==='rose_window'){
     const protect=pick(commands.filter(c=>c.type==='ANSWER_PROMPT'&&Number.isInteger(c.payload.zone)),c=>{
       const z=c.payload.zone,gap=zoneScore(s,z,p)-zoneScore(s,z,1-p);
       return gap>0?-gap:-100;
     });
     if(protect&&step(s,p,protect))return protect;
   }
   if(src==='103'&&prompt.type==='BOARD_TARGET'){
     const strike=pick(commands.filter(c=>c.type==='ANSWER_PROMPT'&&!c.payload.cancel),c=>{
       const e=field.find(x=>x.card.iid===(c.payload.selectedIid??c.payload.targetIid));
       return e?effectiveFate(s,e):-1;
     });
     if(strike&&step(s,p,strike))return strike;
   }
   // A free deployment or a copy has a different target from a normal search.
   const targets={
     endless_sea:{'06':['27','bh04','bh16']},
     mill_race:{'29':['21'],'94':['21']},
     north_star:{'58':['63','76','16'],'60':['63','76','120'],'13':['63','76'],'120':['103','bh01']},
     sunset_great_lakes:{'60':['63','76']},
     rose_window:{'60':['95','76','50']},
     last_bell:{'60':['95','73','50'],'06':['127','128']},
     harbor_patrol:{'13':['63','76','16'],'60':['63','76','20']},
     broken_arrow:{'60':['76','73','114']},
     open_season:{'60':s.turn<9?['65','73','76']:['76','44','16']},
     night_shift:{'60':['65','47','64']},
     high_noon:{'60':s.moralePressure.morale[p]<170?['33','18','76']:['18','76','72']},
     copper_foundry:{'13':['73','05','09']},
     paper_trail:{'08':['125','03']},
     empty_cathedral:{'08':['136','12']},
     second_sunrise:{'69':['126','08'],'08':['124','126']},
     silent_calendar:{'69':['137','126'],'08':['137','126']},
     copper_foundry:{'08':['38','05']},
     storm_dice:{'120':['134']},
     island_relay:{'120':['86','bh01']},
     highland_chorus:{bh05:['19','57','23']}
   }[o.name]?.[src];
   if(targets&&prompt&&!prompt.ordered){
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
 // Avoid stacking the recurring five-Morale cost across multiple copies.
 if(o.name==='clockwork_orchard'&&(find('106')||s.turn>16||s.moralePressure.morale[p]<=5*(s.maxTurns-s.turn)+35)){
   const safe=commands.filter(c=>!plays(c)||id(c)!=='106');
   if(safe.length)commands=safe;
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
 // Continue the deck's actual payoff even when the full sequence cannot
 // be proven in one turn. Keep the final two turns for the closing policy.
 const laneGap=z=>zoneScore(s,z,p)-zoneScore(s,z,1-p);
 const swing=z=>-Math.abs(laneGap(z)+3);
 const deploy=(x,where=()=>true,value=()=>0)=>{
   const list=place(x).filter(c=>where(c.payload.destination,c));
   return pick(list,c=>value(c.payload.destination,c)*1000+rank(c));
 };
 const contested=(x)=>deploy(x,()=>true,d=>swing(d.z));
 const use=x=>{const c=activate(x);return c&&step(s,p,c)?c:null;};
 const fuelUp=()=>deploy('28')||deploy('09')||deploy('74')||deploy('73');
 const plan=()=>{
   switch(o.name){
   case 'open_season':{
     const kill=deploy('30',d=>enemy.some(e=>e.z===d.z&&e.r===1),d=>swing(d.z)+Math.max(0,...enemy.filter(e=>e.z===d.z&&e.r===1).map(e=>effectiveFate(s,e))));
     if(kill)return kill;
     if(!blocked&&s.turn<13&&hand('65'))return contested('65');
     if(!blocked&&hand('76'))return deploy('76',()=>true,d=>-Math.abs(laneGap(d.z)+5));
     if(!enemy.length)return deploy('98')||deploy('28');
     if(hand('73')&&hand('39')&&!find('73'))return contested('73');
     break;
   }
   case 'harbor_patrol':{
     const raid=deploy('30',d=>enemy.some(e=>e.z===d.z&&e.r===1),d=>swing(d.z)+Math.max(0,...enemy.filter(e=>e.z===d.z&&e.r===1).map(e=>effectiveFate(s,e))));
     if(raid)return raid;
     // Hold one lane with Hoplites while the patrol clears another.
     const guard=find('63');
     if(hand('63')){
       const line=deploy('63',d=>!guard||d.z===guard.z,d=>swing(d.z)+(d.r!==1?3:0));
       if(line)return line;
     }
     if(stock('63')&&!hand('63')){
       for(const card of ['13']){
         const fetch=deploy(card,(d,c)=>!c.payload.tributeIids.some(i=>cards.get(i)?.id==='63'));
         if(fetch)return fetch;
       }
     }
     if(hand('11')){
       const cover=deploy('11',(d,c)=>!field.some(e=>e.z===d.z&&e.card.id==='11')&&
         field.filter(e=>e.z===d.z&&e.card.type==='Supporter'&&!c.payload.tributeIids.includes(e.card.iid)).length>=2,
         d=>field.filter(e=>e.z===d.z&&e.card.type==='Supporter').length*5+swing(d.z));
       if(cover)return cover;
     }
     if(hand('10')){
       const deny=deploy('10',d=>enemy.filter(e=>e.z===d.z).length>=2,
         d=>enemy.filter(e=>e.z===d.z&&effectiveFate(s,e)>0).length*4+swing(d.z));
       if(deny)return deny;
     }
     if(hand('123')&&enemy.some(e=>effectiveFate(s,e)>=9))return contested('123');
     if(!blocked&&hand('60')&&stock('63'))return contested('60');
     if(!blocked&&hand('76')){
       const fortify=deploy('76',()=>true,d=>-Math.abs(laneGap(d.z)+5));
       if(fortify)return fortify;
     }
     if(hand('73')&&(hand('36')||hand('30')||hand('13')))return contested('73');
     if(!blocked){
       const remove=deploy('16',d=>enemy.some(e=>e.z===d.z&&e.card.type==='Supporter'),d=>swing(d.z));
       if(remove)return remove;
       const drain=deploy('31',d=>enemy.some(e=>e.z===d.z&&effectiveFate(s,e)>=4),d=>swing(d.z));
       if(drain)return drain;
     }
     if(hand('36'))return deploy('36',()=>true,d=>enemy.filter(e=>e.z===d.z&&e.card.type==='Supporter').length*5+swing(d.z));
     break;
   }
   case 'clockwork_orchard':
     if(hand('46')&&s.turn<=16)return deploy('46',()=>true,d=>swing(d.z)-(field.some(e=>e.z===d.z&&e.card.id==='46')?10:0))||fuelUp();
     if(!blocked&&s.moralePressure.morale[p]<175&&hand('33'))return contested('33');
     if(find('106')&&use('20')&&s.turn%4===0)return use('20');
     break;
   case 'ai_bubble_2026':{
     // Redeploy investments before another shuffle or discard.
     const boosted=side.hand.filter(x=>Number(x.currentFate??x.fate)>Number(x.baseFate??x.fate)+6);
     const invest=pick(options.filter(c=>boosted.some(b=>b.iid===c.payload.cardIid)),c=>rank(c)+100*swing(c.payload.destination.z));
     if(invest)return invest;
     if(side.deck.some(x=>invested(x)&&x.type==='Supporter')){
       const fetch=(!blocked&&deploy('60'))||deploy('13')||deploy('06');
       if(fetch)return fetch;
     }
     break;
   }
   case 'last_bell':
     if(hand('95')&&s.turn<=14)return contested('95');
     if(hand('73')&&hand('127')&&!find('73'))return contested('73');
     if(hand('123')&&enemy.some(e=>effectiveFate(s,e)>=8))return contested('123')||fuelUp();
     if(!blocked&&stock('95')&&s.turn<=12&&hand('60'))return deploy('60');
     break;
   case 'copper_foundry':
     if(find('38')){
       const eat=use('38');if(eat)return eat;
       if(!blocked&&hand('05'))return deploy('05',d=>d.z===find('38').z);
     }
     if(!find('38')&&hand('38')&&find('110'))return contested('38')||fuelUp();
     break;
   case 'high_noon':
     if(!blocked&&hand('18')&&s.players[1-p].hand.length>=2&&!s.statuses.some(t=>t.statusType==='SUPPORTER_EFFECTS_BLOCKED'&&t.playerIndex===1-p))return contested('18');
     if(!blocked&&hand('33')&&s.moralePressure.morale[p]<175)return contested('33');
     if(hand('73')&&hand('126')&&!find('73'))return contested('73');
     if(!blocked&&hand('76'))return contested('76');
     if(!blocked&&hand('72')&&s.players[1-p].hand.length)return contested('72');
     if(hand('126')&&s.players[1-p].hand.length>=2)return contested('126')||fuelUp();
     break;
   case 'silent_majority':
     if(!blocked&&hand('114')&&!find('114'))return contested('114');
     if(!blocked&&hand('16'))return deploy('16',d=>enemy.some(e=>e.z===d.z&&e.card.type==='Supporter'),d=>swing(d.z));
     break;
   case 'night_ferry':
     if(find('138')&&s.players[1-p].hand.length>=3){
       for(const x of ['110','27','13','06']){
         const play=deploy(x,d=>d.z===find('138').z);if(play)return play;
       }
     }
     break;
   case 'ring_road':
     if(find('77')&&!blocked){
       for(const x of ['25','59','44','98']){
         const ally=deploy(x,d=>d.z===find('77').z&&laneGap(d.z)<9);
         if(ally)return ally;
       }
     }
     break;
   case 'first_battalion':
     if(find('124')&&hand('05')&&!blocked&&laneGap(find('124').z)<6)return deploy('05',d=>d.z===find('124').z);
     break;
   case 'el_viaje':
     if(find('101')&&hand('33')&&!blocked)return deploy('33',d=>field.some(e=>e.z===d.z&&e.card.id==='101'),d=>swing(d.z));
     break;
   case 'night_shift':
     {
       const anchor=find('34')||find('65');
       const band=x=>deploy(x,d=>!anchor||anchor.z===d.z,d=>field.filter(e=>e.z===d.z).length*4+(d.r===1?0:3));
       if(!blocked&&hand('65')&&s.turn<15)return band('65')||contested('65');
       if(hand('34')){const a=band('34');if(a)return a;}
       if(find('34')&&hand('66')&&field.filter(e=>e.z===anchor.z).length>=3){
         const a=band('66');if(a)return a;
       }
       if(find('34')&&hand('47')&&!blocked){const a=band('47');if(a)return a;}
     }
     if(find('121')&&!blocked&&hand('47'))return contested('47');
     if(!blocked&&hand('64')&&[0,1,2].some(z=>laneGap(z)>=10))return contested('64');
     break;
   case 'oppression_old_elite':
     if(hand('109'))return deploy('109',d=>!field.some(e=>e.z===d.z&&e.card.id==='109'),d=>swing(d.z)+s.board[d.z].flat().filter(x=>!x).length);
     break;
   case 'sad_tale':
     if(find('bh17')&&hand('66'))return deploy('66',()=>true,d=>field.filter(e=>e.z===d.z).length*2+swing(d.z));
     break;

   case 'endless_sea':{
     const extra=(s.geometry.playableExtraSquares||[]).filter(q=>q.owner===p&&cards.get(q.sourceIid)?.id==='02');
     if(!extra.length){
       if(hand('02'))return contested('02')||fuelUp();
       // Jorge cannot fetch a Star. Search Kazumi for draws instead.
       if(stock('02')&&s.turn<=16){
         const draw=deploy('27')||(!hand('27')&&stock('27')&&deploy('06'));
         if(draw)return draw;
         if(hand('27')||hand('06'))return fuelUp();
       }
     }
     const bonus=d=>extra.some(q=>q.z===d.z&&q.r===d.r&&q.c===d.c);
     const hit=deploy('30',d=>enemy.some(e=>e.z===d.z&&e.r===1&&effectiveFate(s,e)>=6));
     if(hit)return hit;
     if(extra.length&&laneGap(extra[0].z)<10){
       for(const x of ['bh04','bh16','53','52','74','28','31']){
         const c=deploy(x,bonus);if(c)return c;
       }
     }
     return (s.turn<=12&&deploy('65'))||use('bh16')||deploy('bh04',d=>enemy.some(e=>e.z===d.z),d=>swing(d.z));
   }
   case 'mill_race':{
     // Henry scales with the discard, including the payment made for him.
     if(hand('21')){
       const henry=deploy('21',()=>true,(d,c)=>swing(d.z)+c.payload.tributeIids.length);
       if(henry)return henry;
       const build=fuelUp()||deploy('24')||deploy('32')||deploy('60')||deploy('42');
       if(build)return build;
       if(total<5&&s.turn<19)return commands.find(c=>c.type==='END_TURN');
     }
     if(stock('21')&&!hand('21'))return deploy('29')||deploy('94')||deploy('42')||deploy('32');
     if(find('21'))return deploy('126')||deploy('42');
     break;
   }
   case 'north_star':{
     if(find('103')&&find('103').card.counters?.santiagoSupporterCounters>=2)return use('103');
     if(find('103')||find('bh01')){
       const charge=use('120')||deploy('120');if(charge)return charge;
     }
     const phalanx=find('63');
     if(hand('63')){
       const group=deploy('63',d=>!phalanx||d.z===phalanx.z,d=>swing(d.z));
       if(group)return group;
     }
     if(!blocked){
       if(stock('63')&&(phalanx||hand('13'))){
         const gather=deploy('13',(d,c)=>!c.payload.tributeIids.some(i=>cards.get(i)?.id==='63'))||deploy('60');
         if(gather)return gather;
       }
       if(hand('76'))return deploy('76',()=>true,d=>swing(d.z)-(d.z===phalanx?.z?12:0));
       if(hand('73'))return contested('73');
     }
     const move=use('bh01');if(move)return move;
     if(!find('bh01')&&hand('bh01'))return contested('bh01')||fuelUp();
     if(!blocked){
       const kill=deploy('16',d=>enemy.some(e=>e.z===d.z&&e.card.type==='Supporter'),d=>swing(d.z));
       if(kill)return kill;
       if(side.discard.some(x=>['63','76'].includes(x.id))&&s.moralePressure.morale[p]>55)return deploy('58');
       if(!hand('bh01')&&stock('bh01')&&side.deck.length>=3)return deploy('27');
     }
     break;
   }
   case 'broken_arrow':
     if(hand('73')&&!find('73')&&(hand('105')||hand('107')))return contested('73');
     if(!blocked&&hand('114')&&!find('114')&&s.turn<13)return contested('114');
     if(find('105')&&s.turn<23){const a=use('105');if(a)return a;}
     if(hand('105')&&!find('105'))return contested('105')||fuelUp();
     if(find('107')&&s.turn<23){const a=use('107');if(a)return a;}
     if(hand('107')&&!find('107')&&(!hand('105')||find('105')))return contested('107')||fuelUp();
     if(!blocked&&hand('76'))return contested('76');
     if(!blocked&&find('114')&&s.turn<16)return deploy('18')||deploy('50');
     break;
   case 'rose_window':{
     // Pin a low-value piece before closing off recovery in that lane.
     const lane=[0,1,2].filter(z=>laneGap(z)>=1&&laneGap(z)<=9).sort((a,b)=>laneGap(a)-laneGap(b))[0];
     if(lane!=null&&!blocked&&s.turn>=9&&hand('50'))return contested('50');
     if(s.turn<=14&&hand('95'))return contested('95');
     if(hand('bh05'))return contested('bh05')||fuelUp();
     if(find('04')&&find('17'))return contested('43')||contested('17')||contested('04');
     break;
   }
   case 'sunset_great_lakes':{
     const chief=find('45');
     if(!chief&&hand('45'))return deploy('45',d=>!field.some(e=>e.z===d.z&&e.card.type!=='Supporter'),d=>swing(d.z))||fuelUp();
     const group=field.filter(e=>e.card.id==='63');
     const z=group[0]?.z??chief?.z;
     if(z!==undefined&&hand('63'))return deploy('63',d=>d.z===z);
     if(!blocked&&stock('63')&&!hand('63'))return deploy('60');
     if(!blocked&&hand('76'))return contested('76');
     break;
   }
   case 'marine_jake':{
     const jake=find('38');if(!jake)break;
     const feed=use('38');if(feed)return feed;
     const double=deploy('03',d=>d.z===jake.z);
     if(double&&effectiveFate(s,jake)>=10)return double;
     if(hand('03')&&total<2)return fuelUp()||deploy('60');
     break;
   }
   case 'highland_chorus':{
     const leader=find('19')||find('57');
     if(!leader)return deploy('28')||deploy('74')||deploy('32')||deploy('68')||contested('19')||contested('57');
     for(const x of ['19','57','23','bh05']){
       const play=deploy(x,d=>d.z===leader.z&&laneGap(d.z)<14);
       if(play)return play;
     }
     if(hand('57')||hand('23')||hand('19'))return fuelUp()||deploy('24');
     if(!blocked&&stock('19')&&!hand('19'))return deploy('68')||deploy('29');
     break;
   }
   }
 };
 const followUp=plan();
 if(followUp){
   if(exit&&!live&&!m.pivot)m.pivot=s.turn;
   return followUp;
 }
 if(engine){
   const have=Number(engine.card.counters?.[counterEngine==='134'?'gatchaCounters':'boleslawCounters']||0);
   const action=have>=2?activate(counterEngine):!blocked&&activate('120');
   if(action&&step(s,p,action))return action;
 }
 if(!exit||live){
   const response={
     night_shift:['121'],north_star:['103'],broken_arrow:['105','107'],
     scarlet_letter:['107'],black_revolution:['102','104','105']
   }[o.name];
   for(const x of response||[]){
     if(x==='121'&&(!find(x)?.card.counters?.infernoCounters||!s.players[1-p].deck.length))continue;
     if(x==='103'&&!(find(x)?.card.counters?.santiagoSupporterCounters>=2))continue;
     if(x==='105'&&!enemy.some(e=>e.card.type==='Supporter')&&s.turn<10)continue;
     const action=activate(x);
     if(action&&step(s,p,action))return action;
   }
 }
 if((o.kind==='tax'||o.kind==='toll')&&find('36')){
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
     if(hand('114')&&!find('114'))wait('18');
     at('114','12','67');break;
   case 'high_water_mark':
     if(!find('bh15')&&available('bh15'))wait('22','05');
     at('bh15','22','05');break;
   case 'three_lanterns':
     if(hand('bh12')&&!find('bh12'))wait('44');
     at('bh12','44','25','66','55');break;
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
     if(!find('110')&&hand('110'))wait('90','48');
     at('110','90','bh10');break;
   case 'second_sunrise':
     if(!pile.some(x=>Number(x.baseFate??x.fate)>=8))wait('122');
     if(stock('124')&&!pile.some(x=>x.id==='124')&&hand('122'))wait('42');break;
   case 'painted_current':
     if(hand('130')&&!find('130')&&total>=3)wait('29','55');
     at('130','44','25','29','28','98','09');break;
   case 'silent_calendar':
     if(!pile.some(x=>['126','137'].includes(x.id))||risk)wait('69');
     if(!s.players[1-p].hand.length)wait('126');break;
   case 'empty_cathedral':
     at('136','12');break;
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
     at('40','03','05');break;
   case 'island_relay':
     if(!find('86')&&hand('86')&&total>=2)wait('83','48');
     at('86','90','48','83');break;
   case 'border_toll':
     if(hand('109')&&!find('109')&&s.players[1-p].hand.length>3)wait('36');
     if(find('109')&&enemy.some(e=>e.z===find('109').z))at('109','36');
     break;
   case 'highland_chorus':
     if(!find('19')&&hand('19'))wait('57');
     at('19','57','23','bh05');break;
   case 'winter_wheat':
     if(field.filter(e=>e.card.type!=='Supporter').length<2)wait('83');
     at('90','83');break;
   case 'beacon_hill':
     if(!find('61')&&!find('55')&&available('61'))wait('bh07');
     at('bh07','55','61');break;
   case 'high_meadow':
     if(!find('85')&&!find('bh01')&&available('85'))wait('bh22');
     at('85','12');break;
   case 'night_shift':
     if(!find('121')&&hand('121'))wait('47','64');
     at('34','66','65','47');break;
   case 'late_harvest':
     if(!find('59'))wait('37');
     at('11','59','18','37','24');break;
   case 'black_ice':
     if(!enemy.length)wait('10','31','16');
     if(available('10')&&!find('10'))wait('41');break;
   case 'scarlet_letter':
     if(!s.players[1-p].hand.length)wait('26','61');
     if(hand('26')&&!find('26'))wait('61');break;
   case 'ring_road':
     if(hand('51')&&!find('51'))wait('77');
     at('77','66','25','44');break;
   case 'rose_window':
     if(!field.some(e=>e.card.type!=='Supporter'))wait('49');
     at('04','50','17');break;
   case 'north_star':
     if(!enemy.length)wait('52','31','16');
     if(!pile.some(c=>c.type==='Supporter'))wait('58');break;
   case 'broken_arrow':
     if(!find('105')&&hand('105'))wait('107');
     if(!enemy.length)wait('50');break;
   case 'afterglow':
     if(![0,1,2].some(z=>zoneScore(s,z,p)-zoneScore(s,z,1-p)>=6))wait('bh09');
     at('bh09','03','12');break;
   case 'high_noon':
     if(s.players[1-p].hand.length<3)wait('bh18');
     if(!s.players[1-p].hand.length)wait('72');break;
   case 'crescent_bay':
     if(hand('131')&&!find('131'))wait('75','32');
     if(side.hand.length<3)wait('bh13');break;
   case 'oppression_old_elite':
     if(hand('115')||side.hand.length<4)wait('119');
     if(hand('117')&&!find('109'))wait('109');
     at('109','36');break;
   case 'ai_bubble_2026':
     if(hand('bh19')&&!find('bh19'))wait('bh13');
     if(hand('bh13')&&side.hand.length>=4)wait('27');break;
   case 'infantry_havano':
     if(!find('114'))wait('37');
     at('34','66','114');break;
   case 'el_viaje':
     if(!find('101')&&hand('101'))wait('33','bh22');
     at('101','12','33');break;
   case 'revolutionary_oaf':
     if(pile.length<5&&hand('42'))wait('21');
     if(!find('21')&&!find('38'))wait('03');break;
   case 'black_revolution':
     if(!enemy.some(e=>e.r===1))wait('30');
     if(!enemy.length)wait('50');break;
   case 'sunset_great_lakes':
     if(!find('45')&&hand('45'))wait('63');
     at('45','63','76','bh22');break;
   case 'sad_tale':
     if(hand('bh17')&&!find('bh17')&&s.turn<10)wait('43');
     at('43','66','04');break;
   case 'perez_stratagem':
     if(![0,1,2].some(z=>field.filter(e=>e.z===z).length>=2))wait('22');
     at('95','05','44','22');break;
   case 'pierogi_barrage':
     if(!s.cardsPlacedLastTurn?.[1-p])wait('81');
     if(s.turn<6)wait('bh06');break;
   case 'real_estate':
     if(!field.some(e=>e.card.type!=='Supporter'))wait('49');
     at('14','17','04');break;
   case 'no_cards_sleeve':
     if(!s.players[1-p].hand.length)wait('72');
     if(!find('88')&&!find('89')&&hand('88'))wait('99');
     at('88','99','71');break;
   case 'snowball_fight':
     if(!find('93'))wait('37');
     if(!enemy.length||s.turn<7)wait('41');break;
   case 'adjacency_agency':
     if(hand('bh11')&&!find('bh11'))wait('44');
     at('01','bh11','bh12','44','24');break;
   case 'classic_coordinators':
     if(!find('15')&&hand('15'))wait('57');
     at('15','19','23','57','49');break;
   case 'marine_jake':
     if(!find('38'))wait('03');
     if(!pile.some(c=>c.id==='18'))wait('58');
     at('38','12','03');break;
   case 'indie_album':
     if(s.turn<6)wait('bh06');
     if(total<3)wait('87');
     if(find('87')&&total>=2&&hand('bh06'))wait('32','42','74');break;
   case 'test_of_time':
     if(!find('46')&&available('46'))wait('bh20');
     if(s.turn<18)wait('bh25');break;
   case 'public_wintertide':
     if(s.landscapeId!=='igb15'&&hand('82'))wait('100');
     if(!find('89')&&!find('88'))wait('92');break;
   case 'endless_sea':
     if(!enemy.length)wait('bh04','31','52');
     if(!enemy.some(e=>e.r===1))wait('30');
     at('02','53','52');break;
   case 'university_counterbattery':
     if(!find('bh08')&&available('bh08'))wait('bh23','18');
     at('bh08','67','18','bh23','79');break;
   case 'mill_race':
     if(pile.length<4&&available('126'))wait('21');
     if(!pile.some(c=>c.type==='Initiator'))wait('69');break;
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
     const tutors=new Set([...(wantedCard.rarity==='star'?['27']:[]),o.tutor,'84','06','68','60','13','29','48']);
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
 if((committed.length||need.length)&&shortfall>0&&!onlyBlocked){
   for(const x of supply){
     const list=candidates.filter(c=>plays(c)&&id(c)===x);
     const a=find(first);
     // Keep the anchor's last open slot for a required same-zone partner.
     const needsRoom=a&&o.steps.some(t=>['+','~'].includes(t.link)&&!find(t.id));
     const tight=needsRoom&&s.board[a.z].flat().filter(x=>!x).length<=2;
     const choice=pick(list,c=>rank(c)+(a&&c.payload.destination.z===a.z?(tight?-120:20):0));
     if(choice)return choice;
   }
 }
 return base(candidates.length?candidates:commands);
}
