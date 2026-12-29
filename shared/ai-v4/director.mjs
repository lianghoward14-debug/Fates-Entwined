import {scripts} from './scripts.mjs';
import {sampleWorld} from '../ai/belief.mjs';
import {boardEntries,controllerOf} from '../engine/selectors.mjs';
import {createCommandOrderer} from '../ai/ordering.mjs';
import {effectiveFate} from '../engine/modifiers.mjs';
import {zoneScore} from '../engine/scoring.mjs';
import {simulateCommand,legalCommandTemplates} from '../engine/index.mjs';
import {isOktaiConcealed} from '../ai/oktai-concealment.mjs';
const adjacent=(a,b)=>a.z===b.z&&Math.abs(a.r-b.r)+Math.abs(a.c-b.c)===1;
const selected=c=>c.payload.selectedIids||[c.payload.selectedIid||c.payload.targetIid];
const placement=c=>['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD'].includes(c.type)&&!c.payload.faceDown;
const tutors=['06','13','60','68','84','07','29','48','91','08','58','69','94'];
export function direct(deck,state,p,moves,trace,fallback,override){
 const plan=override??scripts.get(deck.baseStrategy);
 if(!plan||isOktaiConcealed(state,p)||state.turn>=state.maxTurns-1)return fallback(moves);
 const s=override?.world??sampleWorld(state,p,0),{hand,deck:stock,discard}=s.players[p];
 const field=boardEntries(s).filter(e=>!e.card.faceDown);
 const own=field.filter(e=>controllerOf(e.card)===p),enemy=field.filter(e=>controllerOf(e.card)!==p);
 const seen=new Map([...hand,...stock,...discard,...field.map(e=>e.card)].map(c=>[c.iid,c]));
 const held=id=>hand.some(x=>x.id===id),available=id=>stock.some(x=>x.id===id);
 const find=id=>own.find(e=>e.card.id===id);
 const log=trace.director??={};
 const attempts=trace.activationTurns??={};
 const source=c=>c.payload.sourceIid||c.payload.cardIid;
 const fresh=moves.filter(c=>c.type!=='ACTIVATE_EFFECT'||attempts[source(c)]!==s.turn);
 if(fresh.length)moves=fresh;
 function use(c,event){log[event]=(log[event]||0)+1;return c;}
 const rank=createCommandOrderer(s,p);
 const pick=(list,score=rank)=>{let best,value=-Infinity;for(const c of list){const n=score(c);if(n>value){value=n;best=c;}}return best;};
 const history=trace.playedLine??=[];
 // One-shot payments stay completed. Rebuild a lost engine if another
 // copy is accessible, rather than continuing a chain with no beneficiary.
 const engines=['35','124','11','bh02','bh11','bh08','01','138','110','15','19','86','93','38','46'];
 const complete=id=>find(id)||history.includes(id)&&(!engines.includes(id)||!held(id)&&!available(id));
 const next=line=>line.find(x=>!complete(x.id)&&(!override||held(x.id)||available(x.id)||x.id==='28'));
 const goal=next(plan.main),alt=next(plan.backup);
 const wants=[...new Set([goal?.id,...plan.seek,alt?.id,'09','74','73','27','32'])].filter(id=>id&&!held(id)&&!complete(id));
 // A spent Expeditionary or tutor cannot anchor subsequent placement.
 const anchorFor=line=>line.filter(x=>!['73','06','13','68','84','42'].includes(x.id)).map(x=>find(x.id)).find(Boolean);
 const anchor=anchorFor(plan.main);
 const idOf=c=>seen.get(c.payload.cardIid)?.id;
 const ready=id=>{
   switch(id){
     case '64':return !!find('35')||s.turn>=16;
     case 'bh25':return s.turn>=18;
     case 'bh06':return s.turn>=6;
     case '122':return discard.some(c=>Number(c.baseFate??c.fate)>=6);
     case '137':return s.turn<s.maxTurns-1;
     case '21':return discard.length>=6||s.turn>=12;
     case '03':return !!(find('21')||find('38')||s.turn>=16);
     case 'bh13':return hand.length>=3;
     case 'bh19':return held('bh13')||held('87');
     case '37':return !!(find('93')||find('114'));
     case 'bh20':return s.turn>=14&&!!find('46');
     case '87':return own.filter(e=>e.card.type==='Supporter').length>=4;
     case '99':return !!find('88');
     case '81':return s.turn>2;
     case '61':case '126':return s.players[1-p].hand.length>0;
     default:return true;
   }
 };
 if(s.pendingHandLimit){
   const drop=moves.filter(c=>c.type==='DISCARD_TO_HAND_LIMIT');
   if(drop.length)return use(pick(drop,c=>plan.seek.reduce((n,id,i)=>n+(hand.some(x=>x.id===id&&!c.payload.discardedIids.includes(x.iid))?10-i:0),0)),'retain');
   return fallback(moves);
 }
 if(s.pendingPrompt){
   const src=seen.get(s.pendingPrompt.sourceIid)?.id;
   const answers=moves.filter(c=>c.type==='ANSWER_PROMPT'&&!c.payload.cancel);
   const choice=(cards,score)=>pick(answers,c=>{
     let n=0;for(const iid of selected(c)){const x=cards.find(t=>t.iid===iid);if(x)n+=score(x);}
     return n>0?n:-Infinity;
   });
   let c;
   if(src==='44'&&s.pendingPrompt.local==='declaredType'){
     const grenadier=own.find(e=>e.card.iid===s.pendingPrompt.sourceIid);
     if(grenadier)c=pick(answers,a=>{
       const neighbors=own.filter(e=>adjacent(e,grenadier)&&e.card.type===a.payload.choice);
       return neighbors.length?Math.max(...neighbors.map(e=>effectiveFate(s,e))):-Infinity;
     });
   }else if(['93','31','16','30','39'].includes(src)&&s.pendingPrompt.type==='BOARD_TARGET'){
     c=choice(enemy.map(e=>e.card),x=>{
       const e=enemy.find(t=>t.card.iid===x.iid);
       const gap=zoneScore(s,e.z,p)-zoneScore(s,e.z,1-p);
       return effectiveFate(s,e)+(gap<=0&&gap>=-4?8:0);
     });
   }else if(src==='50'&&s.pendingPrompt.type==='ZONE_SELECTION'){
     c=pick(answers,a=>{
       const z=a.payload.zone,gap=zoneScore(s,z,p)-zoneScore(s,z,1-p);
       return gap>0?100-gap:gap;
     });
   }else if(src==='82'&&plan.name==='public_wintertide'){
     c=answers.find(a=>a.payload.choice==='igb15');
   }else if(src==='bh22'||src==='bh12'){
     c=pick(answers,a=>{
       const d=a.payload.destination;
       const e=d&&own.find(x=>x.z===d.z&&x.r===d.r&&x.c===d.c);
       if(!e)return -Infinity;
       return effectiveFate(s,e)+(src==='bh22'&&plan.name==='el_viaje'&&e.z===anchor?.z?20:0);
     });
   }else if(src==='bh13'){
     // Leave the redraw in hand. Return cards we can fetch again.
     c=choice(hand,x=>['27','06','13'].includes(x.id)?-100:['124','73','09'].includes(x.id)?10:1);
   }else if(src==='38'){
     c=choice(own.map(e=>e.card),x=>['98','28','32','18'].includes(x.id)?10:0);
   }else if(tutors.includes(src)&&!s.pendingPrompt.ordered){
     const priority=override?.priority??(src==='07'?['68','09','74','73',...wants]:wants);
     c=choice(['58','69'].includes(src)?discard:stock,x=>priority.includes(x.id)?30-priority.indexOf(x.id):0);
   }else if(src==='126'){
     const revive=held('122')||available('122');
     c=choice(stock,x=>revive&&x.id==='124'&&!discard.some(y=>y.id==='124')?60:plan.seek.includes(x.id)?0:1);
   }else if(src==='122')c=choice(discard,x=>Number(x.baseFate??x.fate));
   else if(['12','22','05','03','bh23','37'].includes(src)){
     c=choice(own.map(e=>e.card),x=>{
       const entry=own.find(e=>e.card.iid===x.iid);
       return effectiveFate(s,entry)+(x.id==='35'?80:0)+(x.iid===anchor?.card.iid?20:0);
     });
   }
   if(c&&simulateCommand(s,{type:c.type,payload:c.payload,commandId:'director'+s.revision,matchId:s.matchId,expectedRevision:s.revision},{playerId:s.players[p].id}).ok)
     return use(c,'target'+src);
   return fallback(moves);
 }
 const places=moves.filter(placement);
 const options=id=>places.filter(c=>idOf(c)===id);
 const play=(c,stage)=>{history.push(idOf(c));return use(c,stage+':'+idOf(c));};
 const activate=id=>moves.find(c=>c.type==='ACTIVATE_EFFECT'&&seen.get(c.payload.sourceIid||c.payload.cardIid)?.id===id);
 for(const id of ['40','93','38','102','104','105','39']){
   if(id==='38'&&!own.some(e=>['98','28','32','18'].includes(e.card.id)))continue;
   if(id==='40'&&!held('27')&&!held('32'))continue;
   if(id==='39'&&(!find('10')||!enemy.some(e=>e.z!==find('10').z)))continue;
   const c=activate(id);
   if(c&&find(id)&&simulateCommand(s,{type:c.type,payload:c.manualOnly?{...c.payload,userActivated:true}:c.payload,
     commandId:'activate'+s.revision,matchId:s.matchId,expectedRevision:s.revision},{playerId:s.players[p].id}).ok)
     {
       attempts[source(c)]=s.turn;
       return use(c,'activate'+id);
     }
 }
 // Abed lasts just this turn. Verify the entire sequence of payments on
 // the sampled board before paying for him. Recheck real legal moves after
 // each action in case the opponent intervenes.
 const payoff=plan.name==='ai_bubble_2026'?'bh13':plan.name==='indie_album'?'87':null;
 if(payoff&&held('bh19')&&held(payoff)&&!find('bh19')&&!find(payoff)){
   const ids=new Map(hand.map(c=>[c.iid,c.id]));
   function chain(w,path){
     if(!path.length)return true;
     if(!w||w.turn!==s.turn||w.outcome||w.activePlayer!==p||w.pendingPrompt||w.pendingHandLimit)return false;
     const actions=w===s?moves:legalCommandTemplates(w,p);
     const plays=actions.filter(c=>placement(c)&&ids.get(c.payload.cardIid)===path[0]);
     for(const c of plays.slice(0,6)){
       const r=simulateCommand(w,{type:c.type,payload:c.payload,commandId:'payment'+w.revision,
         matchId:w.matchId,expectedRevision:w.revision},{playerId:w.players[p].id});
       if(r.ok&&chain(r.state,path.slice(1)))return c;
     }
   }
   const path=payoff==='87'?['bh19','87','124']:['bh19','bh13'];
   const start=chain(s,path);
   if(start)return play(start,'burst');
 }
 if(payoff&&find('bh19')&&options(payoff).length)return play(pick(options(payoff)),'cash');
 if(find('87')&&options('124').length)return play(pick(options('124')),'cash');
 const free=pick(options('28'));
 if(free&&!find('87')&&own.length<12)return play(free,'supply');
 const opening=pick(options('07'));
 if(opening&&s.turn<=6&&!complete('07')&&!find('87'))return play(opening,'open');
 const control=[0,1,2].map(z=>zoneScore(s,z,1-p));
 const margins=control.map((their,z)=>zoneScore(s,z,p)-their);
 // When trailing on zones, put flexible plays on a second front.
 // Keep engine pieces together and leave morale decks their finishing line.
 const pivot=s.turn>=s.maxTurns-7&&margins.filter(x=>x>0).length===1&&
   (s.landscapeId==='igb1'||!find('35')&&!find('138')&&!find('34'));
 const contest=list=>{
   if(!pivot)return list;
   const close=Math.max(...margins.filter(x=>x<=0));
   const swing=list.filter(c=>margins[c.payload.destination.z]===close);
   return swing.length?swing:list;
 };
 function commit(line,step){
   if(!step||!ready(step.id))return;
   const {id,link}=step,first=anchorFor(line),prev=find(line[line.indexOf(step)-1]?.id);
   if(id==='bh19'&&payoff&&s.turn<16)return;
   const choices=options(id).filter(c=>{
     const d=c.payload.destination,cost=c.payload.tributeIids||[];
     if(cost.some(i=>['44','59','114','93','bh23','76'].includes(seen.get(i)?.id)&&plan.seek.includes(seen.get(i)?.id)))return false;
     if(link==='!'&&d.r===1)return false;
     if(link==='~'&&(!prev||!adjacent(prev,d)))return false;
     if(link==='/'&&first&&first.z===d.z)return false;
     if(link==='+'&&first&&first.z!==d.z)return false;
     if(['05','22','12','03','bh22','bh23'].includes(id)&&!first)return false;
     if(id==='16'&&!enemy.some(e=>e.z===d.z&&e.card.type==='Supporter'))return false;
     if(id==='31'&&!enemy.some(e=>e.z===d.z))return false;
     return true;
   });
   const charged=choices.filter(c=>c.payload.tributeIids?.some(i=>seen.get(i)?.id==='73'));
   const pool=charged.length&&['35','124','21','46','01'].includes(id)?charged:choices;
   if(link==='^'&&pool.length){
     const max=Math.max(...pool.map(c=>control[c.payload.destination.z]));
     return pick(pool.filter(c=>control[c.payload.destination.z]===max));
   }
   return pick(['','>','/'].includes(link)?contest(pool):pool);
 }
 if(find('35')&&options('64').length){
   // Bank permanent damage first when a free consolidation can do it
   // without using the last Supporter set.
   const buff=options('22').filter(c=>c.payload.destination.z===find('35').z);
   if(buff.length)return play(pick(buff),'amplify');
   return play(pick(options('64')),'double');
 }
 const main=commit(plan.main,goal);
 if(main)return play(main,'main');
 if(goal&&!held(goal.id)&&available(goal.id)){
   const x=stock.find(t=>t.id===goal.id);
   const fetch=x.type==='Supporter'?['60','13','84','06']:x.type==='Coordinator'&&x.rarity!=='star'?['68','84','06']:['84','06'];
   for(const id of fetch){
     if(id==='06'&&x.rarity==='star')continue;
     const c=pick(options(id));if(c)return play(c,'search');
   }
 }
 if(goal&&held(goal.id)&&!options(goal.id).length&&ready(goal.id)){
   for(const id of ['09','73','74','98']){
     const list=options(id);
     const local=list.filter(c=>anchor&&c.payload.destination.z===anchor.z);
     const c=pick(local.length?local:list);if(c)return play(c,'fuel');
   }
 }
 if(pivot&&s.turn>=s.maxTurns-5)return use(fallback(moves),'zoneFinish');
 const backup=commit(plan.backup,alt);
 if(backup)return play(backup,'backup');
 const recruitOrder=find('35')?['64','22','12',...wants]:wants;
 const call=recruitOrder.map(id=>moves.find(c=>c.type==='SUPPORT_COMPANY'&&c.payload.ability==='call'&&!c.payload.reroll&&c.payload.cardId===id)).find(Boolean);
 if(call)return use(call,'recruit');
 // Hold payoffs only while their prerequisite can still be acquired.
 const safe=moves.filter(c=>{
   if(!placement(c))return true;
   const id=idOf(c);
   if(payoff&&s.turn<16&&(id==='bh19'||id===payoff&&!find('bh19')))return false;
   if(!ready(id)&&s.turn<16)return false;
   if(id==='64'&&!find('35')&&s.turn<16)return false;
   if(goal&&s.turn<12&&(held(goal.id)||available(goal.id))&&plan.main.some(x=>x.id===id&&x!==goal)&&['05','22','12','bh22','bh23','03'].includes(id))return false;
   return true;
 });
 return fallback(safe.length?safe:moves);
}
