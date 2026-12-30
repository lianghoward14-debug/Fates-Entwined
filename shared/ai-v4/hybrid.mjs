import {preference} from './personas.mjs';
import {activeHandLimit} from '../engine/hand-limits.mjs';
import {runtimeRuleId} from '../engine/modifiers.mjs';
import {tutor} from './tutor.mjs';
import {finishPair} from './finish-pair.mjs';
import {deckPrior} from './deck-prior.mjs';
import {prepareReturn,takePlan,interactionPrior,comparePlays} from './combinations.mjs';
import {cardRule} from '../engine/cards/registry.mjs';
import {sampleWorld} from '../ai/belief.mjs';
import {createCommandOrderer} from '../ai/ordering.mjs';
import {filterAiTargets} from '../ai/targeting.mjs';
import {immediate} from './immediate.mjs';
import {isOktaiConcealed} from '../ai/oktai-concealment.mjs';
import {simulateCommand,legalCommandTemplates} from '../engine/index.mjs';
import {calculateOutcome} from '../engine/scoring.mjs';
import {controllerOf} from '../engine/selectors.mjs';

const placement=c=>['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD'].includes(c.type);
function position(s,p){
 const result=calculateOutcome(s);
 const m=result.zoneResults.map(z=>z.scores[p]-z.scores[1-p]);
 const slots=s.board.map(zone=>zone[1].reduce((n,c)=>n+(c?controllerOf(c)===p?1:-1:0),0));
 const left=s.maxTurns-s.turn;
 const fronts=m.map((v,i)=>v+slots[i]*Math.min(5,left)).sort((a,b)=>b-a);
 const value=fronts[1]*1.7+fronts[0]*.35+fronts[2]*.12+
   (result.totalFate[p]-result.totalFate[1-p])*.45+
   (left<=1?fronts[1]>0?60:fronts[1]===0?20:0:0);
 return {value,m,slots};
}
// Queue only simulated actions, revalidating each against the next engine state.
const recruitPlans=new WeakMap();
export function takeRecruit(trace,s,p,commands){
 const next=recruitPlans.get(trace);
 if(!next)return;
 recruitPlans.delete(trace);
 if(s.matchId!==next.match||s.turn!==next.turn||s.revision!==next.revision||p!==next.p||
   s.outcome||s.pendingHandLimit||s.activePlayer!==p)return;
 const [move,...rest]=next.actions;
 const legal=commands.find(c=>c.type===move.type&&JSON.stringify(c.payload)===JSON.stringify(move.payload));
 if(!legal)return;
 if(rest.length)recruitPlans.set(trace,{...next,revision:s.revision+1,actions:rest});
 trace.recruitSteps=(trace.recruitSteps||0)+1;
 return legal;
}
// Only spend morale when the ordinary policy would stop playing. Try the
// recruitment and its legal follow-up in the same sampled world.
function reinforcement(commands,state,p,explore=false,deadline=Infinity,trace){
 const remaining=state.maxTurns-state.turn;
 const hp=state.moralePressure?.morale?.[p]||0;
 if(remaining>(explore==='early'?8:4)||hp<=1||state.pendingPrompt||state.pendingHandLimit)return;
 const offers=commands.filter(c=>c.type==='SUPPORT_COMPANY'&&c.payload.ability==='desperate'&&!c.payload.reroll);
 if(!offers.length)return;
 const world=sampleWorld(state,p,0);
 const run=(s,c)=>simulateCommand(s,{type:c.type,payload:c.payload||{},matchId:s.matchId,
   expectedRevision:s.revision,commandId:'rescue-'+s.revision},{playerId:s.players[p].id}).state;
 const pass=commands.find(c=>c.type==='END_TURN');
 const end=run(world,pass);
 if(end?.outcome?.winner===p||end?.outcome?.type==='DRAW')return;
 const current=position(world,p);
 const losing=calculateOutcome(world).winner!==p;
 if(!losing&&remaining>0)return;
 const reserve=Math.floor(hp/2);
 if(explore==='early'&&remaining>4){
   // Budget for pressure over the extra morale calculations. Use public
   // margins only. This is a safety margin, not a damage rules implementation.
   const deficits=current.m.reduce((sum,m)=>sum+Math.max(0,-m),0);
   if(reserve<30+deficits*.75)return;
 }
 if(remaining>0&&reserve<12+remaining*5)return;
 const priorities=['136','10','76','44','18','16','05','73','09','27'];
 if(explore){
   const known=new Set(priorities);
   for(const offer of offers)if(!known.has(offer.payload.cardId)){
     known.add(offer.payload.cardId);
     priorities.push(offer.payload.cardId);
   }
 }
 let best,bestLine,high=remaining>4?22:remaining===0?0:3;
 const keep=explore==='sequence'||explore==='early';
 function select(command,actions){
   if(keep&&trace&&command)recruitPlans.set(trace,{match:state.matchId,turn:state.turn,p,revision:state.revision+1,actions});
   return command;
 }
 for(const id of priorities){
   if(explore&&performance.now()>=deadline)break;
   const recruit=offers.find(c=>c.payload.cardId===id);
   if(!recruit)continue;
   const s=run(world,recruit);
   if(!s||s.pendingPrompt||s.pendingHandLimit||s.outcome)continue;
   const iid=s.players[p].hand.find(c=>!world.players[p].hand.some(x=>x.iid===c.iid))?.iid;
   const plays=legalCommandTemplates(s,p).filter(c=>placement(c)&&c.payload.cardIid===iid&&!c.payload.faceDown);
   if(!plays.length)continue;
   const rank=createCommandOrderer(s,p);
   const zones=new Map();
   for(const c of plays){
     const z=c.payload.destination.z,v=rank(c);
     if(!zones.has(z)||zones.get(z).v<v)zones.set(z,{c,v});
   }
   for(const {c} of zones.values()){
     const line=[c];
     let after=run(s,c);
     if(after?.pendingPrompt?.type==='ZONE_SELECTION'&&after.pendingPrompt.playerIndex===p){
       const answer=chooseZone(after,p,legalCommandTemplates(after,p),run);
       if(answer){line.push(answer);after=run(after,answer);}
     }
     if(explore&&after?.pendingPrompt?.playerIndex===p){
       const answers=legalCommandTemplates(after,p).filter(x=>x.type==='ANSWER_PROMPT');
       let resolved,chosenAnswer,top=-Infinity;
       for(const answer of answers.slice(0,10)){
         if(performance.now()>=deadline)break;
         const preview=run(after,answer);
         if(!preview||preview.pendingPrompt||preview.pendingHandLimit)continue;
         const utility=position(preview,p).value;
         if(utility>top){top=utility;resolved=preview;chosenAnswer=answer;}
       }
       if(resolved){after=resolved;line.push(chosenAnswer);}
     }
     if(!after||after.outcome&&after.outcome.winner!==p)continue;
     if(keep&&(after.pendingPrompt||after.pendingHandLimit))continue;
     if(keep&&after.outcome?.winner===p)return select(recruit,line);
     let score=position(after,p).value-current.value;
     if(after.pendingPrompt)score+=3;
     else if(remaining===0){
       const result=run(after,pass)?.outcome;
       if(result?.winner===p)return select(recruit,line);
       if(result?.winner===1-p)continue;
     }
     if(score>high){high=score;best=recruit;bestLine=line;}
   }
   if(high>=20&&!explore)break;
 }
 return select(best,bestLine);
}
// Compare every offered zone after resolving the choice through the rules.
// Also used during recruitment, when the board already includes sacrifices.
function chooseZone(world,p,moves,run){
 let best,high=-Infinity;
 for(const c of moves){
   if(c.type!=='ANSWER_PROMPT'||!Number.isInteger(c.payload.zone))continue;
   const result=run(world,c);
   if(!result)continue;
   const score=result.outcome?(result.outcome.winner===p?1e6:result.outcome.winner==null?0:-1e6):position(result,p).value;
   if(score>high){best=c;high=score;}
 }
 return best;
}
export const fateBuilder=c=>c?.type==='Coordinator'||c?.type==='Dauntless';
export function seekBuilder(commands,state,p,move,trace,deadline,tune){
 if(!move||state.turn>=state.maxTurns||isOktaiConcealed(state,p))return move;
 const prompt=move.type==='ANSWER_PROMPT'&&state.pendingPrompt?.type==='CARD_SELECTION'&&!state.pendingPrompt.ordered;
 const call=move.type==='SUPPORT_COMPANY'&&move.payload.ability==='call';
 const catalog=move.type==='ACTIVATE_LANDSCAPE'&&state.landscapeId==='igb21'&&move.payload.cardIds;
 if(!prompt&&!call&&!catalog)return move;
 const w=sampleWorld(state,p,0),side=w.players[p];
 if(side.hand.filter(fateBuilder).length>=2)return move;
 const rank=createCommandOrderer(w,p);
 const pool=new Map([...side.deck,...side.discard].map(c=>[c.iid,c]));
 const cards=new Map(w.cardCatalog.map(c=>[c.id,c]));
 const selected=c=>prompt?(c.payload.selectedIids||[c.payload.selectedIid]):catalog?(c.payload.cardIds||[]):[c.payload.cardId];
 const options=commands.filter(c=>c.type===move.type&&(!call||c.payload.ability==='call')&&selected(c).length===selected(move).length);
 const count=c=>selected(c).filter(id=>fateBuilder((prompt?pool:cards).get(id))).length;
 const base=count(move);
 const bonus=side.hand.some(fateBuilder)?(tune?.second??7):(tune?.first??18);
 const score=c=>rank(c)+bonus*Math.min(2,count(c));
 const alternatives=options.filter(c=>count(c)>base&&score(c)>score(move)).sort((a,b)=>score(b)-score(a));
 for(const c of alternatives.slice(0,5)){
   if(performance.now()>=deadline)break;
   const r=simulateCommand(w,{type:c.type,payload:c.payload,matchId:w.matchId,expectedRevision:w.revision,
     commandId:'seek-'+w.revision},{playerId:side.id});
   if(!r.ok||r.state.outcome||r.state.pendingHandLimit)continue;
   const added=r.state.players[p].hand.filter(x=>!side.hand.some(y=>y.iid===x.iid));
   if(added.filter(fateBuilder).length<=base)continue;
   if(trace)trace.sought=(trace.sought||0)+1;
   return c;
 }
 return move;
}
export function general(commands,state,p,trace,deep=false,weights,pairFinish=false,verify=false){
 const tune=typeof pairFinish==='object'&&pairFinish;
 const seek=pairFinish==='seek'||!!tune;
 if(seek)pairFinish=tune?.build?'build':'sequence';
 const build=pairFinish==='build';
 if(build)pairFinish='geometry';
 const sequence=['sequence','patient','early','geometry'].includes(pairFinish);
 if(sequence){
   const step=takeRecruit(trace,state,p,commands);
   if(step)return step;
 }
 const across=deep==='return'||deep==='revisit';
 if(deep==='carry'||deep==='deck'||across){
   const planned=takePlan(trace,state,p,commands);
   if(planned)return planned;
 }
 const budget={deck:1500,revisit:1800,return:1800,carry:1500,guard:1800,setup:1800,pairs:1500,budget:250}[deep];
 const deadline=verify?Number.MAX_SAFE_INTEGER:budget?performance.now()+budget:Infinity;
 const mode=deep==='budget'?'complete':deep;
 const plannedBefore=trace?.planned;
 const move=primary(commands,state,p,true,{trace,weights,pairFinish:pairFinish==='geometry'?'sequence':pairFinish,deadline,deep:mode==='wide'?false:(across||deep==='deck')?'carry':mode,deck:deep==='deck',revisit:deep==='revisit',wide:mode==='wide'});
 if(pairFinish==='geometry'&&move&&placement(move)&&!move.payload.faceDown&&
    trace?.planned===plannedBefore&&state.turn<state.maxTurns&&!isOktaiConcealed(state,p)){
   return refineSquare(commands,sampleWorld(state,p,0),p,move,deadline,trace,build,tune);
 }
 if(move?.type!=='END_TURN'||isOktaiConcealed(state,p))return seek?seekBuilder(commands,state,p,move,trace,deadline,tune):move;
 const final=reinforcement(commands,state,p,pairFinish==='early'?'early':sequence?'sequence':pairFinish==='recruit',deadline,trace)||move;
 if((sequence||pairFinish==='recruit')&&final!==move&&trace)trace.recruits=(trace.recruits||0)+1;
 if(across&&final.type==='END_TURN'&&state.turn+2<=state.maxTurns&&performance.now()<deadline)
   prepareReturn(trace,sampleWorld(state,p,0),p,final,deadline);
 return final;
}
// Compare locations and sacrifice sets after choosing a card and row.
// Keep the original mode and targets. Never redirect a pending pair.
export function refineSquare(commands,w,p,move,deadline,trace,build=false,tune){
 const signature=({destination,tributeIids,...rest})=>JSON.stringify([destination.r,rest]);
 const key=signature(move.payload);
 const rank=createCommandOrderer(w,p);
 const groups=new Map();
 for(const c of commands){
   if(c.type!==move.type||c.payload.cardIid!==move.payload.cardIid||signature(c.payload)!==key)continue;
   const {destination:d,tributeIids}=c.payload;
   const id=JSON.stringify([d.z,tributeIids]);
   const v=rank(c);
   if(!groups.has(id)||v>groups.get(id).v)groups.set(id,{c,v});
 }
 const sorted=[...groups.values()].sort((a,b)=>b.v-a.v);
 const zones=new Map();
 for(const {c} of sorted)if(!zones.has(c.payload.destination.z))zones.set(c.payload.destination.z,c);
 const options=new Set([move,...zones.values(),...sorted.slice(0,6).map(r=>r.c)]);
 for(const c of commands){
   if(c.type===move.type&&c.payload.cardIid===move.payload.cardIid&&
     c.payload.destination.z===move.payload.destination.z&&signature(c.payload)===key&&
     JSON.stringify(c.payload.tributeIids)===JSON.stringify(move.payload.tributeIids))options.add(c);
 }
 let best=move,high,baseline;
 for(const c of options){
   if(performance.now()>=deadline)break;
   const result=simulateCommand(w,{type:c.type,payload:c.payload,matchId:w.matchId,
     expectedRevision:w.revision,commandId:'square-'+w.revision},{playerId:w.players[p].id});
   const next=result.state;
   if(!result.ok||next.outcome||next.pendingPrompt||next.pendingHandLimit){
     if(c===move)return move;
     continue;
   }
   const pos=position(next,p);
   const gap=pos.m.reduce((sum,n)=>sum+n,0);
   if(c===move)baseline=gap;
   const growing=build&&w.maxTurns-w.turn>(tune?.endgame??4);
   if(growing&&c!==move&&gap-baseline<(tune?.minimum??1))continue;
   const score=pos.value+(growing?(tune?.weight??2)*gap:0)+(c===move?0:Math.min(0,(rank(c)-rank(move))*.2));
   if(high===undefined||score>high+1e-6){high=score;best=c;}
 }
 if(best!==move&&trace)trace.repositioned=(trace.repositioned||0)+1;
 return best;
}
export function hybrid(commands,state,p,finish=true){
 const move=primary(commands,state,p,finish);
 if(move?.type!=='END_TURN'||isOktaiConcealed(state,p))return move;
 return reinforcement(commands,state,p)||move;
}
export function primary(commands,state,p,finish=true,search){
 const who=search?.trace?.persona;
 const original=()=>immediate(commands,state,p,who?.traits.name);
 if(state.pendingHandLimit||isOktaiConcealed(state,p)||((!finish||state.turn<state.maxTurns)&&!state.pendingPrompt&&!commands.some(placement)))return original();
 const w=sampleWorld(state,p,0);
 const apply=c=>simulateCommand(w,{type:c.type,payload:c.manualOnly?{...c.payload,userActivated:true}:c.payload||{},
   matchId:w.matchId,expectedRevision:w.revision,commandId:'lab-'+w.revision},{playerId:w.players[p].id});
 const pass=commands.find(c=>c.type==='END_TURN');
 if(pass&&(w.turn===w.maxTurns||w.turn%2===0)&&apply(pass).state?.outcome?.winner===p)return pass;
 if(finish&&w.pendingPrompt?.type==='ZONE_SELECTION'&&w.turn===w.maxTurns){
   const chosen=chooseZone(w,p,commands,(_,c)=>apply(c).state);
   if(chosen)return chosen;
 }
 const prior=createCommandOrderer(w,p,who?.traits),bias=preference(w,p,who);
 const rank=c=>prior(c)+bias(c);
 const {value,m}=position(w,p);
 const left=w.maxTurns-w.turn;
 const side=w.players[p];
 const cards=new Map([...side.hand,...side.deck,...side.discard].map(c=>[c.iid,c]));
 const supply=side.hand.filter(c=>c.type==='Supporter').length;
 const profile=new Map();
 function access(card){
   if(!card)return 0;
   if(profile.has(card.id))return profile.get(card.id);
   const ops=cardRule(card.id,w)?.operations||[];
   let v=0;
   if(left>=3 && side.deck.length){
     if(ops.includes('TRANSFER_CARDS'))v+=supply<3?13:7;
     if(ops.includes('DRAW_CARD')||ops.includes('DRAW_CARDS'))v+=side.hand.length<=5?14:4;
     if(ops.includes('CHANGE_PLAYER_COUNTER'))v+=6;
   }
   if(card.id==='136')v+=48;
   if(card.id==='35')v+=Math.min(left,16)*1.8;
   if(card.id==='18'&&left>0)v+=16;
   if(card.id==='15'&&left>6)v+=12;
   if(card.id==='09'&&supply<3)v+=8;
   profile.set(card.id,v);
   return v;
 }
 const catalog=new Map(w.cardCatalog.map(c=>[c.id,c]));
 const field=new Map(w.board.flat(2).filter(Boolean).map(c=>[c.iid,c]));
 const potential=search?.deck?deckPrior(w,p):()=>0;
 const synergy=search?interactionPrior(w,p,cards):()=>0;
 const drawFirst=search?.pairFinish==='supply'&&side.deck.length&&side.hand.length<activeHandLimit(w,p);
 const formation=!search&&finish&&[...cards.values(),...field.values()].some(c=>c.owner===p&&c.id==='bh11');
 const rows=filterAiTargets(commands,w,p).filter(c=>c.type!=='CONCEDE'&&c.payload?.ability!=='desperate').map(c=>{
   let v=rank(c)+synergy(c)+potential(c);
   const q=c.payload||{};

   if(drawFirst&&c.type==='ACTIVATE_EFFECT'){
     const source=field.get(q.sourceIid||q.cardIid);
     const rule=source&&cardRule(runtimeRuleId(source),w);
     if(rule?.operations?.some(op=>['DRAW_CARD','DRAW_CARDS','TRANSFER_CARDS'].includes(op))
         &&!rule.operations.some(op=>['DISCARD_CARD','MODIFY_MORALE'].includes(op)))v+=75;
   }
   if(c.type==='SUPPORT_COMPANY'){
     const card=catalog.get(q.cardId);
     v+=access(card);
     if(card?.id==='136')v+=40;
     if(card?.id==='35'&&left>8)v+=18;
     // Keep the free recruit in reserve while ordinary sets can sustain development.
     if(search?.pairFinish==='patient'&&q.ability==='call'&&left>6&&side.hand.length>=5&&supply>=2){
       v-=side.hand.length>=activeHandLimit(w,p)?130:65;
     }
   }
   if(c.type==='ANSWER_PROMPT'&&w.pendingPrompt?.type==='CARD_SELECTION'){
     for(const id of q.selectedIids||[q.selectedIid]) {
       const target=cards.get(id);
       if(target&&!side.hand.includes(target))v+=access(target);
     }
   }
   if(placement(c)){
     const card=cards.get(q.cardIid),d=q.destination;
     v+=access(card);
     if(formation){
       const spent=q.tributeIids||[];
       const allies=w.board[d.z].flat().filter(x=>x&&controllerOf(x)===p&&!spent.includes(x.iid));
       const count=id=>allies.filter(x=>x.id===id).length;
       const doubled=count('bh11');
       const sources=count('01')+count('44');
       if(card.id==='bh11')v+=15+sources*12;
       if(card.id==='01')v+=18+doubled*18+(d.c===1||d.c===2?6:0);
       if(card.id==='44')v+=10+doubled*14+count('01')*3;
       for(const iid of spent)if(field.get(iid)?.id==='44')v-=20;
     }
     if(c.type==='SET_CARD_FROM_DECK')v+=28;
     if(d.r===1&&c.type!=='CONSOLIDATE_CARD'&&!(who?.traits.preservation>1.2))v+=left>4?9:0;
     if(d.c>0&&d.c<w.board[d.z][d.r].length-1)v+=.5;
     if(card?.id==='136')v+=w.board[d.z].flat().filter(x=>!x).length*4;
     if(left<=5){
       const gap=m[d.z];
       v+=gap>=-10&&gap<=5?8:0;
     }
   }
   return {c,v,preference:bias(c)};
 }).sort((a,b)=>b.v-a.v);
 if(!rows.length)return original();
 // A draw or tutor can consume an established board even after the
 // source pile has run out. Compare the real post-payment board first.
 if(['reserve','recruit','sequence','patient','early'].includes(search?.pairFinish)&&pass&&left>0&&!w.pendingPrompt){
   const checked=new Set();
   while(rows[0]?.c.type==='CONSOLIDATE_CARD'&&checked.size<4&&performance.now()<search.deadline){
     const c=rows[0].c,id=c.payload.cardIid;
     if(checked.has(id))break;
     checked.add(id);
     const card=cards.get(id);
     const rule=card&&cardRule(runtimeRuleId(card),w);
     if(!rule?.operations?.length||!rule.operations.every(op=>['DRAW_CARD','DRAW_CARDS','TRANSFER_CARDS'].includes(op)))break;
     const first=apply(c);
     if(!first.ok||first.state.outcome)break;
     const net=position(first.state,p).value-value;
     const dry=!first.state.pendingPrompt&&first.state.players[p].hand.length<side.hand.length;
     if(net>=0||(!dry&&(side.hand.length<=5||net>-6)))break;
     let candidate,high=net;
     const options=rows.filter(r=>r.c.payload?.cardIid===id&&r.c.type===c.type&&!r.c.payload.faceDown);
     const seen=new Set();
     for(const r of options){
       if(seen.size>=8||performance.now()>=search.deadline)break;
       const q=r.c.payload,k=JSON.stringify([q.destination.z,q.tributeIids]);
       if(seen.has(k))continue;
       seen.add(k);
       const result=apply(r.c);
       if(!result.ok||result.state.outcome)continue;
       const diff=position(result.state,p).value-value;
       if(diff>high){high=diff;candidate=r;}
     }
     if(candidate&&high>=0){
       candidate.v=rows[0].v+2;
       rows.sort((a,b)=>b.v-a.v);
       break;
     }
     for(const r of options)r.v=Math.min(r.v,-50);
     rows.sort((a,b)=>b.v-a.v);
     if(search.trace)search.trace.saved=(search.trace.saved||0)+1;
   }
 }
 const best=rows[0];
 // A terminal victory dominates all heuristics. Include actions from every
 // zone even when a crowded first zone fills the usual top eight slots.
 if(finish&&left===0&&(pass||w.pendingPrompt)){
   const seen=new Set();
   const first=new Map();
   for(const entry of rows){
     const z=entry.c.payload?.destination?.z;
     if(z!=null&&!first.has(z))first.set(z,entry);
   }
   for(const {c} of [...first.values(),...rows]){
     if(seen.size>=18)break;
     if(!placement(c)&&!['ACTIVATE_EFFECT','ACTIVATE_LANDSCAPE','ANSWER_PROMPT','MOVE_CARD'].includes(c.type))continue;
     const q=c.payload,d=q.destination;
     const key=d?[c.type,q.cardIid,d.z,d.r,q.faceDown,q.tributeIids?.join(',')].join(':'):JSON.stringify(q);
     if(seen.has(key))continue;
     seen.add(key);
     const next=apply(c).state;
     if(!next||next.pendingPrompt||next.pendingHandLimit)continue;
     if(next.outcome?.winner===p)return c;
     if(next.outcome||next.activePlayer!==p)continue;
     const ended=simulateCommand(next,{type:'END_TURN',payload:{},matchId:next.matchId,
       expectedRevision:next.revision,commandId:'close-'+next.revision},{playerId:next.players[p].id});
     if(ended.state?.outcome?.winner===p)return c;
   }
   if(search?.pairFinish){
     const win=finishPair(w,p,rows.map(r=>r.c),search.deadline,search.trace);
     if(win)return win;
   }
 }
 if(search?.pairFinish==='tutor'&&w.pendingPrompt){
   const target=tutor(w,p,rows,search.deadline,search.trace);
   if(target)return target;
 }
 if(w.pendingPrompt)return apply(best.c).ok?best.c:original();
 if(search&&!search.singleMove&&left>(search.deep?1:4)){
   const plan=comparePlays(w,p,rows,search.trace,search.deep,search.wide,search.deadline,search.revisit,search.weights,search.pairFinish==='zones');
   if(plan)return plan;
 }
 if(!placement(best.c)||left>4)return best.c;
 let high=-Infinity,move;
 const seen=new Set();
 for(const {c,v} of rows){
   if(v<best.v-22||seen.size>=8)break;
   if(!placement(c))continue;
   const q=c.payload,d=q.destination;
   const k=[q.cardIid,d.z,d.r,q.tributeIids?.join(',')].join(':');
   if(seen.has(k))continue;
   seen.add(k);
   const r=apply(c);
   if(!r.ok)continue;
   const gain=position(r.state,p).value-value;
   const score=v+Math.max(-35,Math.min(55,gain));
   if(score>high){high=score;move=c;}
 }
 return move||original();
}








