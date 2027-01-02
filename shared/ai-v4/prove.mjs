import {preference} from './personas.mjs';
import {boardEntries,controllerOf} from '../engine/selectors.mjs';
import {effectiveFate,activeAuraSource,runtimeRuleId,isImmuneToOpponentEffects,effectiveCardType} from '../engine/modifiers.mjs';
import {legalCommandTemplates,simulateCommand} from '../engine/index.mjs';
import {zoneScore} from '../engine/scoring.mjs';
import {createCommandOrderer} from '../ai/ordering.mjs';
import {futureValue} from './horizon.mjs';
export const own=(s,p)=>boardEntries(s).filter(e=>!e.card.faceDown&&controllerOf(e.card)===p);
export const sameCell=(a,b)=>a&&b&&a.z===b.z&&a.r===b.r&&a.c===b.c;
const near=(a,b)=>a.z===b.z&&Math.abs(a.r-b.r)+Math.abs(a.c-b.c)===1;
export const key=c=>JSON.stringify([c.type,c.payload]);
export const actions=(s,p)=>legalCommandTemplates(s,p).filter(c=>c.type!=='CONCEDE');
export function step(s,p,c){
 const r=simulateCommand(s,{type:c.type,payload:c.manualOnly?{...c.payload,userActivated:true}:c.payload,
   expectedRevision:s.revision,commandId:'objective'+s.revision,matchId:s.matchId},{playerId:s.players[p].id});
 return r.ok?r.state:null;
}
const count=(s,p,id)=>s.players[p].hand.filter(x=>x.id===id).length;
const status=(s,p,id)=>s.statuses.some(x=>(x.statusType||x.type)===id&&Number(x.playerIndex)===p);
export function delivered(o,start,s,p,instances){
 const f=own(s,p),other=own(s,1-p),before=own(start,1-p);
 const entries=instances.map(i=>f.find(e=>e.card.iid===i));
 if(!entries.every(Boolean))return false;
 const [a,b,c]=entries;
 const fate=e=>effectiveFate(s,e);
 const old=own(start,p).find(e=>e.card.iid===a.card.iid);
 const initial=old?effectiveFate(start,old):Number(a.card.baseFate??a.card.fate);
 const active=e=>activeAuraSource(s,e);
 const lost=before.some(e=>!other.some(x=>x.card.iid===e.card.iid));
 const denial=s.players[1-p].hand.length<start.players[1-p].hand.length;
 const suppressed=status(s,1-p,'SUPPORTER_EFFECTS_BLOCKED');
 switch(o.kind){
 case 'attrition':return active(a)&&s.moralePressure.morale[1-p]<start.moralePressure.morale[1-p];
 case 'erosion':return fate(c)>Number(c.card.baseFate??c.card.fate)&&other.some(e=>before.some(x=>x.card.iid===e.card.iid&&effectiveFate(start,x)>fate(e)));
 case 'snipe':return s.players[1-p].hand.some(x=>x.currentFate<x.baseFate);
 case 'allegiance':return a.z===b.z&&fate(b)>=Number(b.card.baseFate??b.card.fate)+4;
 case 'retaliation':return active(a)&&other.some(e=>e.z===b.z&&e.card.statuses?.some(x=>String(x).includes('MARK')));
 case 'prediction':return a.card.counters?.jorgeTriggerTurn===s.turn+1&&b.card.counters?.anneDeclarations?.some(x=>x.turn===s.turn+1);
 case 'uprising':return status(s,1-p,'RIVERA_FATE_TRANSFER')&&s.geometry.squareStatuses.some(x=>x.type==='HIDDEN_BOMB_TRAP'&&x.sourceIid===a.card.iid);
 case 'echo':return a.z!==b.z&&fate(b)>Number(b.card.baseFate??b.card.fate);
 case 'purge':return denial&&s.players[1-p].discard.length>start.players[1-p].discard.length;
 case 'seed':return s.players[p].deck.concat(s.players[p].hand).some(x=>Number(x.counters?.sandomanFate)>Number(start.players[p].deck.find(y=>x.iid===y.iid)?.counters?.sandomanFate||0));
 case 'graveyard':return s.players[p].discard.length>start.players[p].discard.length&&fate(b)>=2*s.players[p].discard.length;
 case 'barrage':return s.players[p].hand.filter(x=>x.id==='token1').length>count(start,p,'token1')&&b.r!==2*(1-p);
 case 'toll':return active(a)&&status(s,1-p,'CONSOLIDATION_COST_MODIFIER');

 case 'amplify':return active(a)&&fate(a)>=initial+6;
 case 'ambush':return lost&&a.z===b.z&&before.some(e=>e.z!==a.z&&!other.some(x=>x.card.iid===e.card.iid));
 case 'vanguard':return active(b)&&[0,1,2].reduce((n,z)=>n+zoneScore(s,z,p)-zoneScore(s,z,1-p),0)>0;
 case 'fleet':return active(b)&&count(s,p,'token-fish')>count(start,p,'token-fish');
 case 'affiliation':return active(a)&&fate(a)>initial&&a.z===b.z;
 case 'space':return active(a)&&fate(a)>=initial+9&&a.z===b.z;
 case 'rewind':return lost&&[0,1,2].reduce((n,z)=>n+zoneScore(start,z,1-p)-zoneScore(s,z,1-p),0)>0;
 case 'investigation':return f.some(x=>x.card.id==='125'&&!own(start,p).some(y=>y.card.iid===x.card.iid)&&fate(x)>0);
 case 'charge':return Number(a.card.counters?.gatchaCounters)>Number(old?.card.counters?.gatchaCounters||0);
 case 'clock':return active(a)&&active(b)&&a.z===b.z&&s.maxTurns-s.turn>=3;
 case 'foundry':return fate(b)>=Number(b.card.baseFate??b.card.fate)+4&&count(s,p,'token-fish')>count(start,p,'token-fish');
 case 'raid':return lost&&status(s,1-p,'ZONE_ACTIONS_BLOCKED');
 case 'ink':return s.players[p].hand.some(x=>Number(x.currentFate)>=Number(x.baseFate??x.fate)+7&&!start.players[p].hand.some(y=>y.iid===x.iid));
 case 'relay':return Number(a.card.counters?.boleslawCounters)>Number(old?.card.counters?.boleslawCounters||0);
 case 'amplifyAura':return active(a)&&active(b)&&a.z===b.z&&fate(b)>=Number(b.card.baseFate??b.card.fate)+4;
 case 'split':return a.z!==b.z&&active(b);
 case 'blade':return (s.moralePressure?.pendingBladeDance?.[p]||0)>(start.moralePressure?.pendingBladeDance?.[p]||0)&&active(a)&&
    (b.card.id==='12'?isImmuneToOpponentEffects(a.card,s):fate(a)>initial);
 case 'freeze':return denial&&status(s,1-p,'TIME_STOP');
 case 'anthem':return active(a)&&entries.slice(1).every(e=>e.z===a.z&&fate(e)>=4)&&(!entries.some(x=>x.card.id==='18')||suppressed);
 case 'shore':return s.geometry.squareStatuses.some(x=>x.type==='MORALE_RECOVERY_SQUARE'&&sameCell(x,a));
 case 'protect':return isImmuneToOpponentEffects(a.card,s);
 case 'relocate':return other.some(x=>x.z===a.z&&before.some(y=>y.card.iid===x.card.iid&&y.z!==a.z));
 case 'revive':return denial&&f.some(x=>x.card.id==='124'&&!own(start,p).some(e=>e.card.iid===x.card.iid));
 case 'fish':return count(s,p,'token-fish')>count(start,p,'token-fish');
 case 'draw':return fate(a)>initial&&s.players[p].deck.length<start.players[p].deck.length;
 case 'bird':return count(s,1-p,'parakeettoken')>count(start,1-p,'parakeettoken');
 case 'youth':return fate(a)>=16&&a.z!==b.z;
 case 'radius':return near(a,b)&&fate(b)>=5;
 case 'boost':return fate(a)>=initial+(entries.length===3?7:4);
 case 'sweep':return lost&&active(a);
 case 'deny':return denial&&active(entries.at(-1));
 case 'weaken':return other.some(e=>before.some(x=>x.card.iid===e.card.iid&&effectiveFate(start,x)-fate(e)>=4));
 case 'battery':return suppressed&&active(a)&&active(b)&&a.z===b.z&&b.z===c.z;
 case 'lock':return suppressed&&active(b);
 case 'seal':return status(s,1-p,'ZONE_ACTIONS_BLOCKED')&&active(a);
 case 'tax':return a.z===b.z&&active(a)&&active(b)&&other.some(x=>x.z===a.z);
 case 'recycle':return s.players[p].deck.concat(s.players[p].hand).some(x=>start.players[p].hand.some(t=>t.iid===x.iid&&x.currentFate-t.currentFate>=18));
 case 'copy':return runtimeRuleId(b.card)===a.card.id;
 case 'convert':return (s.moralePressure?.morale??[200,200])[p]>(start.moralePressure?.morale??[200,200])[p]&&fate(a)>initial;
 case 'double':return b.card.id==='03'&&a.z===b.z&&fate(a)>=initial*2+5;
 case 'steal':return lost&&status(s,1-p,'ZONE_ACTIONS_BLOCKED');
 case 'colony':return fate(b)>=3&&fate(c)>=6&&entries.every(e=>e.z===a.z);
 case 'momentum':return fate(c)>=Number(c.card.baseFate??c.card.fate)+4;
 case 'zoning':return s.geometry.squareStatuses.length>start.geometry.squareStatuses.length;
 case 'census':return fate(a)>initial&&f.some(e=>e.card.type==='Supporter'&&effectiveCardType(s,e)!=='Supporter');
 case 'flower':return near(a,b)&&s.geometry.squareStatuses.some(x=>x.type==='FLOWER_KING_BLESSED'&&x.sourceIid===a.card.iid&&sameCell(x,b))&&fate(b)>=Number(b.card.baseFate??b.card.fate)+6;
 case 'formation':return near(b,c)&&fate(c)>=9;
 case 'chorus':return entries.every(e=>e.z===a.z&&fate(e)>Number(e.card.baseFate??e.card.fate));
 case 'cascade':return fate(c)>=Number(c.card.baseFate??c.card.fate)+6;
 case 'extend':return active(a)&&s.maxTurns===start.maxTurns+2;
 case 'snow':return s.landscapeId==='igb15'&&active(b);
 case 'expansion':return s.board[a.z].length>3&&active(b);
 default:throw Error('No payoff check for '+o.kind);
 }
}
function answers(s,p,legal,o,used){
 const source=s.pendingPrompt.sourceIid;
 const field=own(s,p),rivals=own(s,1-p),anchor=field.find(e=>e.card.iid===used[0]);
 const src=field.find(e=>e.card.iid===source)?.card.id;
 const me=s.players[p],deck=new Map([...me.deck,...me.hand,...me.discard].map(c=>[c.iid,c]));
 const rank=c=>{
   const t=c.payload;
   if(t.cancel)return -1000;
   if(src==='102'&&t.destinations)return t.destinations.reduce((v,d)=>v+(d.r===1?5:d.r===2*p?3:-5)+(s.board[d.z][d.r][d.c]?-3:2),0);
   if(t.destination){
     if(src==='39'&&o.kind==='ambush')return t.destination.z===anchor.z&&t.destination.r===1?300:-50;
     if(src==='08'&&o.kind==='double')return t.destination.z===anchor.z?200:-10;
     if(src==='bh22')return sameCell(t.destination,anchor)?200:-10;
     if(src==='39')return t.destination.z===anchor.z?200:-10;
     return t.destination.r===1?5:1;
   }
   if(src==='bh09'&&t.zone!=null)return zoneScore(s,t.zone,p)-zoneScore(s,t.zone,1-p);
   if(t.zone!=null)return t.zone===anchor?.z?100:0;
   if(t.choice!=null){
     if(src==='105')return rivals.filter(x=>x.card.type===t.choice).length*10+(t.choice==='Initiator'?1:0);
     if(src==='107')return t.choice===(s.players[1-p].hand.length<=2?'DRAW':'FATE')?100:0;
     if(['77','66','51'].includes(src)&&o.kind==='allegiance')return t.choice==='eventide'?200:0;
     if(src==='130')return t.choice==='third_great_war'?200:t.choice==='expanded_worlds'?100:0;
     return t.choice==='igb15'||src==='44'&&t.choice==='Coordinator'?100:0;
   }
   const selected=t.selectedIids||[t.selectedIid||t.targetIid];
   return selected.reduce((n,i)=>{
     const x=deck.get(i),e=field.find(e=>e.card.iid===i),r=rivals.find(e=>e.card.iid===i);
     if(src==='08'&&o.kind==='double')return n+(x?.id==='03'?200:0);
     if(src==='08'&&o.kind==='investigation')return n+(x?.id==='125'?200:0);
     if(src==='126')return n+(o.kind==='revive'&&x?.id==='124'?100:o.follow.includes(x?.id)?-5:1);
     if(src==='122')return n+(x?.id==='124'?100:0);
     if(src==='bh13')return n+(x?.id==='27'?-500:10);
     if(src==='38')return n+(e?30-effectiveFate(s,e):0);
     if(src==='39')return n+(r&&r.z!==anchor.z?100+effectiveFate(s,r):-10);
     if(src==='31'&&!r)return -500;
     if(r)return n+effectiveFate(s,r);
     if(e)return n+(e===anchor?100:1);
     return n+(o.follow.includes(x?.id)?20:1);
   },0);
 };
 return legal.filter(c=>c.type==='ANSWER_PROMPT').map(c=>[c,rank(c)]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);
}
export function canResume(o){
 return !['revive','freeze','recycle','cascade','steal','snow','ambush','raid','rewind','investigation'].includes(o.kind)&&o.steps[0].id!=='126';
}
export function usableAnchor(o,s,e){
 return e.card.id===o.steps[0].id&&activeAuraSource(s,e)&&(o.steps[0].link!=='!'||e.r!==1);
}
export function linaTarget(o,side){
 return o.kind==='double'&&side.hand.some(x=>x.id==='08')&&!side.hand.some(x=>x.id==='03')&&
   [...side.deck,...side.discard].find(x=>x.id==='03');
}
export function prove(o,start,p,{deadline=Infinity,budget=60,persona}={}){
 const initial=own(start,p),hand=start.players[p].hand;
 const pre=initial.filter(e=>usableAnchor(o,start,e));
 const lina=linaTarget(o,start.players[p]);
 const prefix=pre.length&&canResume(o)?1:0;
 if(o.steps.slice(prefix).some(x=>x.link!=='*'&&!(lina&&x.id==='03')&&!hand.some(c=>c.id===x.id)))return;
 let best;
 function search(s,index,used,path){
   if(!s||s.turn!==start.turn||s.pendingHandLimit||s.outcome||s.activePlayer!==p||path.length>12||budget--<=0||performance.now()>deadline)return;
   if(s.pendingPrompt&&s.pendingPrompt.playerIndex!==p)return;
   if(!s.pendingPrompt&&index===o.steps.length){
     if(lina&&path.at(-1)?.type==='ANSWER_PROMPT'&&!delivered(o,start,s,p,used)&&!path.some(c=>c.type==='ACTIVATE_EFFECT'&&(c.payload.sourceIid||c.payload.cardIid)===lina.iid)){
       const activate=actions(s,p).find(c=>c.type==='ACTIVATE_EFFECT'&&(c.payload.sourceIid||c.payload.cardIid)===lina.iid);
       if(activate)search(step(s,p,activate),index,used,[...path,activate]);
       return;
     }
     if(!delivered(o,start,s,p,used)){
       return;
     }
     const score=futureValue(s,p);
     if(!best||best.score<score)best={path,score,used};
     return;
   }
   const legal=actions(s,p);
   if(s.pendingPrompt){
     for(const c of answers(s,p,legal,o,used)){
       search(step(s,p,c),index,used,[...path,c]);
       if(best||budget<=0)return;
     }
     return;
   }
   const viaLina=lina&&o.steps[index].id==='03';
   const {id,link}=viaLina?{id:'08',link:'>'}:o.steps[index];
   const board=own(s,p),anchor=board.find(e=>e.card.iid===used[0]),last=board.find(e=>e.card.iid===used.at(-1));
   if(link==='*'){
     const c=legal.find(c=>c.type==='ACTIVATE_EFFECT'&&(c.payload.sourceIid||c.payload.cardIid)===last?.card.iid);
     if(c)search(step(s,p,c),index+1,used,[...path,c]);
     return;
   }
   const card=s.players[p].hand.find(c=>c.id===id);
   if(!card)return;
   const rank=createCommandOrderer(s,p,persona?.traits),bias=preference(s,p,persona);
   const enemy=[0,1,2].map(z=>zoneScore(s,z,1-p));
   const options=[];
   for(const c of legal){
     const {cardIid,faceDown,destination:d,tributeIids:paid=[]}=c.payload;
     if(!['SET_CARD','CONSOLIDATE_CARD'].includes(c.type)||faceDown||cardIid!==card.iid||paid.some(i=>used.includes(i)))continue;
     if(link==='!'&&d.r===1||link==='+'&&anchor?.z!==d.z||link==='/'&&anchor?.z===d.z||link==='~'&&(!last||!near(last,d)))continue;
     let score=rank(c)+bias(c)+(link==='^'?enemy[d.z]*100:0);
     if(o.kind==='flower'&&s.geometry.squareStatuses.some(x=>x.type==='FLOWER_KING_BLESSED'&&sameCell(x,d)))score+=500;
     if(o.kind==='space')score+=s.board[d.z].flat().filter(x=>!x||paid.includes(x.iid)).length*80;
     if(o.kind==='raid'&&id==='30'&&!own(s,1-p).some(e=>e.z===d.z&&e.r===1))continue;
     if(o.kind==='ambush'&&id==='39'&&(!s.board[d.z][1].includes(null)||d.r===1))continue;
     if(id==='35'||id==='124'||id==='21')score+=paid.filter(i=>board.some(e=>e.card.iid===i&&e.card.id==='73')).length*40;
     if(id==='38'&&board.some(e=>e.card.type==='Supporter'&&!paid.includes(e.card.iid)))score+=50;
     if(o.steps[index+1]?.link==='~')score+=d.c===1||d.c===2?4:0;
     options.push({c,score});
   }
   options.sort((a,b)=>b.score-a.score);
   const visited=new Set();
   for(const {c} of options){
     const d=c.payload.destination;
     const tag=[d.z,d.r,d.c,...(c.payload.tributeIids||[])].join('/');
     if(visited.has(tag))continue;
     visited.add(tag);
     search(step(s,p,c),index+1,[...used,viaLina?lina.iid:card.iid],[...path,c]);
     if(budget<=0||performance.now()>deadline||best&&index>0||visited.size>=8||best&&visited.size>=3)return;
   }
 }
 if(prefix)for(const e of pre)search(start,1,[e.card.iid],[]);
 else search(start,0,[],[]);
 return best;
}
