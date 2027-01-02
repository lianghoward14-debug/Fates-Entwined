import {branches} from './branches.mjs';
import {scripts} from './scripts.mjs';
import {direct} from './director.mjs';
import {sampleWorld} from '../ai/belief.mjs';
import {isOktaiConcealed} from '../ai/oktai-concealment.mjs';
import {boardEntries,controllerOf} from '../engine/selectors.mjs';
import {effectiveFate} from '../engine/modifiers.mjs';
import {calculateOutcome} from '../engine/scoring.mjs';
import {legalCommandTemplates,simulateCommand} from '../engine/index.mjs';
import {createCommandOrderer} from '../ai/ordering.mjs';
import {immediate} from './immediate.mjs';
import {futureValue} from './horizon.mjs';
const placements=new Set(['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD']);
const onBoard=(s,p)=>boardEntries(s).filter(e=>!e.card.faceDown&&controllerOf(e.card)===p);
const ids=line=>line.map(x=>x.id);
const same=(a,b)=>a.type===b.type&&JSON.stringify(a.payload)===JSON.stringify(b.payload);
const cost=(s,p)=>onBoard(s,p).reduce((n,e)=>n+(e.card.type==='Supporter'?(e.card.id==='09'?2:1):0),0);
const once=new Set(['05','16','18','22','27','31','32','33','47','50','60','64','68','73','74','84','126','137']);
export function situation(deck,s,p,trace){
 const root=scripts.get(deck.baseStrategy),me=s.players[p],rival=s.players[1-p];
 const own=onBoard(s,p),enemy=onBoard(s,1-p),scores=calculateOutcome(s);
 const board=id=>own.some(e=>e.card.id===id);
 const held=id=>me.hand.some(c=>c.id===id);
 const stock=id=>me.deck.some(c=>c.id===id);
 const spent=id=>once.has(id)&&trace.playedLine?.includes(id);
 const left=s.maxTurns-s.turn;
 const zones=scores.zoneResults.map(z=>z.scores[p]-z.scores[1-p]);
 const hp=(s.moralePressure?.morale??[200,200]);
 const flags={
   thin:rival.hand.length>0&&rival.hand.length<=3,rich:rival.hand.length>=6,
   dry:me.hand.length<=2,early:s.turn<=8,short:left<=6,
   danger:hp[p]<=65||hp[p]+60<hp[1-p],snow:s.landscapeId==='igb15',
   wide:own.filter(e=>e.card.type==='Supporter').length>=4,
   crowded:zones.some((_,z)=>enemy.filter(e=>e.z===z).length>=3),
   ahead:scores.totalFate[p]>scores.totalFate[1-p],
   behind:zones.filter(x=>x<0).length>=2,
   fading:s.supporterEffectsActivated[p]>=8,loaded:me.discard.length>=7,
   grave:me.discard.some(c=>Number(c.baseFate??c.fate)>=8)
 };
 const useful=x=>!board(x.id)&&!spent(x.id)&&(held(x.id)||stock(x.id));
 const applicable=branches.get(root.name).filter(b=>(flags[b.when]??board(b.when))&&b.line.some(useful));
 // Prefer accessible continuations over starting a second, unrelated engine.
 // Compare the whole continuation, including prerequisites no longer in
 // circulation. Don't switch away from a playable line for one held card.
 const fuel=cost(s,p);
 const readiness=b=>{
   let value=0,required=0;
   for(const x of b.line){
     if(board(x.id)){value+=3;continue;}
     if(!useful(x)){value-=5;continue;}
     const card=me.hand.find(c=>c.id===x.id);
     if(!card){value-=1;continue;}
     required+=Number(card.cost)||0;
     value+=required<=fuel?4:1;
   }
   const urgent=b.when==='danger'||b.when==='short';
   return value/b.line.length+(urgent?2:0)+(held(b.line.find(useful).id)?1:0);
 };
 const live=applicable.map(b=>({b,value:readiness(b)})).filter(x=>x.value>0)
   .sort((a,b)=>b.value-a.value)[0]?.b;
 const main=live?.line??root.main,backup=live?root.main:root.backup;
 const needs=[...new Set([...ids(main),...root.seek,...ids(backup)])].filter(id=>!held(id)&&!board(id)&&!spent(id));
 const demand=main.find(x=>held(x.id)&&!board(x.id));
 const deficit=Number(me.hand.find(x=>x.id===demand?.id)?.cost||0)-cost(s,p);
 const focus=needs.find(stock);
 const tutor=me.deck.find(c=>c.id===focus);
 const bridge=tutor?.type==='Coordinator'&&tutor.rarity!=='star'?'68':tutor?.type==='Supporter'?'60':'06';
 const priority=[...new Set([
   ...(board('35')?['64','22','05','12']:[]),
   ...(flags.grave&&deck.ids.includes('122')?['122']:[]),
   ...(deficit>0?['09','74','73']:[]),
   ...(flags.dry?['27','32']:[]),focus,bridge,...needs,'09','74','73','32'
 ])].filter(id=>id&&(held(id)||stock(id)||board(id)));
 return {...root,world:s,when:live?.when??'normal',main,backup,seek:priority.slice(0,6),priority,own,enemy,zones,flags};
}
function simulate(w,p,c){
 const r=simulateCommand(w,{type:c.type,payload:c.manualOnly?{...c.payload,userActivated:true}:c.payload,
   commandId:'contingency'+w.revision,matchId:w.matchId,expectedRevision:w.revision},{playerId:w.players[p].id});
 return r.ok?r.state:null;
}
function evaluate(s,p,plan){
 if(s.outcome)return futureValue(s,p);
 const own=onBoard(s,p),score=calculateOutcome(s);
 const margins=score.zoneResults.map(z=>z.scores[p]-z.scores[1-p]).sort((a,b)=>b-a);
 const hp=(s.moralePressure?.morale??[200,200]);
 const hand=s.players[p].hand;
 let value=futureValue(s,p)+Math.max(-12,Math.min(12,margins[1]))*(s.maxTurns-s.turn<9?1.6:.4);
 const checks=Math.min(4,Math.floor((s.maxTurns-s.turn)/2)+1);
 for(const e of own){
   const id=e.card.id;
   if(id==='35')value+=Math.min(hp[1-p],checks*Math.floor(effectiveFate(s,e)/2))*.4;
   if(id==='46'||id==='100'&&s.landscapeId==='igb15')value+=checks*2;
   if(['bh11','bh02','15','11','138','bh08','bh07'].includes(id)&&plan.seek.includes(id))value+=checks;
 }
 if(hp[p]<45)value+=.35*hp[p];
 if(hp[1-p]<45)value-=.35*hp[1-p];
 value+=Math.min(4,cost(s,p))*(s.maxTurns-s.turn>4?1.3:.3);
 for(const id of new Set(plan.priority.slice(0,4)))if(hand.some(x=>x.id===id))value+=2;
 return value;
}
// Resolve actual prompts and up to two plays. Never reuse a sampled answer
// on the live state. An unresolved reaction makes the comparison inconclusive.
function preview(deck,s,p,first,plan,history,deadline){
 let w=s,c=first,plays=0;
 const local={playedLine:[...history]};
 for(let i=0;i<8;i++){
   if(performance.now()>deadline)return;
   if(placements.has(c.type)){
     if(!plays){
       const card=[...w.players[p].hand,...w.players[p].deck].find(x=>x.iid===c.payload.cardIid);
       if(card)local.playedLine.push(card.id);
     }
     plays++;
   }
   w=simulate(w,p,c);
   if(!w)return;
   if(w.outcome)return evaluate(w,p,plan);
   const actor=w.pendingPrompt?.playerIndex??w.pendingHandLimit?.playerIndex??w.activePlayer;
   const forced=w.pendingPrompt||w.pendingHandLimit;
   if(actor!==p||w.turn!==s.turn)return;
   if(!forced&&plays>=2)return evaluate(w,p,plan);
   const legal=legalCommandTemplates(w,p).filter(x=>x.type!=='CONCEDE');
   const follow=direct(deck,w,p,legal,local,cs=>forced?immediate(cs,w,p):null,{...plan,world:w});
   if(!follow||!forced&&!placements.has(follow.type))return forced?undefined:evaluate(w,p,plan);
   c=follow;
 }
}
const protectedSets=new Set(['05','16','18','31','32','33','47','50','60','64','68','114']);
export function adaptive(deck,state,p,commands,trace,normal){
 if(isOktaiConcealed(state,p)||state.turn>=state.maxTurns-1)return normal(commands);
 const s=sampleWorld(state,p,0),plan=situation(deck,s,p,trace);
 const log=trace.conditions??={};
 const count=k=>log[k]=(log[k]||0)+1;
 const me=s.players[p],hand=me.hand;
 const byIid=new Map([...hand,...me.deck,...plan.own.map(e=>e.card)].map(c=>[c.iid,c.id]));
 const id=c=>byIid.get(c.payload.cardIid);
 if(s.pendingPrompt||s.pendingHandLimit){
   return direct(deck,state,p,commands,trace,normal,plan);
 }
 const block=s.statuses.some(x=>x.statusType==='SUPPORTER_EFFECTS_BLOCKED'&&x.playerIndex===p&&x.activeFromTurn<=s.turn&&x.remainingTargetTurns>0)
   ||s.landscapeId==='igb15'&&s.landscapeState.supporterEffectsThisTurn[p]>=1;
 const hold=new Set();
 if(block&&s.turn<s.maxTurns-3)for(const x of protectedSets)hold.add(x);
 if(s.turn<=14){
   if(hand.some(x=>x.id==='35')&&!plan.own.some(e=>e.card.id==='35'))for(const x of ['05','12','22','64'])hold.add(x);
   if(hand.some(x=>x.id==='bh02')&&hand.length>=4&&!plan.own.some(e=>e.card.id==='bh02'))hold.add('27');
   if(hand.some(x=>x.id==='101')&&(s.moralePressure?.morale??[200,200])[p]>65)hold.add('33');
 }
 const filtered=commands.filter(c=>!placements.has(c.type)||!hold.has(id(c)));
 const moves=filtered.some(c=>c.type==='END_TURN')?filtered:commands;
 if(moves.length!==commands.length)count('hold');
 // Preserve the ordinary finish search if the scripted payoff would arrive too late.
 if(s.turn>=s.maxTurns-5&&plan.flags.behind&&!plan.own.some(e=>e.card.id==='35'))return normal(moves);
 const local={playedLine:[...(trace.playedLine||[])],activationTurns:{...trace.activationTurns},director:{...trace.director}};
 let general=false;
 const chosen=direct(deck,state,p,moves,local,cs=>{general=true;return normal(cs);},plan);
 if(general||!chosen)return chosen;
 const accept=()=>{Object.assign(trace,local);count(plan.when);return chosen;};
 if(!placements.has(chosen.type)||['07','28','bh19','bh13','87'].includes(id(chosen)))return accept();
 const isCost=chosen.type==='CONSOLIDATE_CARD';
 const linked=plan.main.find(x=>x.id===id(chosen));
 if(!isCost&&!linked&&s.turn<12)return accept();
 const deadline=performance.now()+350;
 const rank=createCommandOrderer(s,p);
 const alternatives=moves.filter(c=>placements.has(c.type)&&!c.payload.faceDown&&!same(c,chosen));
 const best=list=>{let c,v=-Infinity;for(const a of list){const n=rank(a);if(n>v){c=a;v=n;}}return c;};
 const zone=chosen.payload.destination.z;
 const other=best(alternatives.filter(c=>id(c)!==id(chosen)&&!['bh19','87','bh13','03','64','122','bh25','bh06','99','bh22','bh23'].includes(id(c))));
 const switchZone=best(alternatives.filter(c=>id(c)===id(chosen)&&c.payload.destination.z!==zone));
 const candidates=[other,linked&&['+','~','!'].includes(linked.link)?null:switchZone].filter(Boolean);
 if(!candidates.length)return accept();
 const initial=preview(deck,s,p,chosen,plan,trace.playedLine||[],deadline);
 if(initial==null)return accept();
 let winner=chosen,value=initial;
 for(const c of candidates){
   const v=preview(deck,s,p,c,plan,trace.playedLine||[],deadline);
   if(v==null)continue;
   count('compared');
   if(v>value+(winner===chosen?5:0)){winner=c;value=v;}
 }
 if(winner===chosen)return accept();
 count(winner===other?'switchCard':'switchZone');
 (trace.playedLine??=[]).push(id(winner));
 return winner;
}
