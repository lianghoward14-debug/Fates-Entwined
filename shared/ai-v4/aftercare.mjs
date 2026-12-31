import {calculateOutcome} from '../engine/scoring.mjs';
import {effectiveFate,activeAuraSource} from '../engine/modifiers.mjs';
import {actions,own,step} from './prove.mjs';
import {immediate} from './immediate.mjs';

const upkeep=new Set(['anthem','formation','chorus','radius','battery','draw','colony','bird','tax','convert','expansion']);
const anchors=new Set(['01','11','15','19','35','38','46','88','93','100','101','109','110','114','138','bh02','bh07','bh08','bh11','bh17']);
const supportActions=new Set(['05','12','22','33','50','64','67','68','bh23','bh22']);
// Once the first engine is online, compare an independent second front
// against squeezing another trigger out of the original lane.
const secondFront={
 sun_dial:['124','73','32'],silent_majority:['67','13','18'],
 high_water_mark:['40','22','05'],three_lanterns:['19','44','bh12'],
 night_ferry:['138','50','97'],open_season:['10','30','31','16'],
 first_battalion:['124','73','05'],lantern_fleet:['138','97','18'],
 second_sunrise:['122','124','123'],painted_current:['19','15','63'],
 silent_calendar:['126','137','18'],empty_cathedral:['02','124','50'],
 last_bell:['123','124','50'],paper_trail:['125','03','32'],
 storm_dice:['109','23','18'],clockwork_orchard:['46','05','bh25'],
 copper_foundry:['124','73','38'],harbor_patrol:['30','31','16','50'],
 ink_and_steel:['46','03','05'],island_relay:['40','bh01','32'],
 border_toll:['30','109','16'],highland_chorus:['19','15','bh05']
};
// Reconsider the *same* payment on another front. Only compare fully
// resolved positions, leaving targeted effects and pending reactions alone.
export function redirect(o,s,p,commands,chosen,gaps,rank){
 const dest=chosen?.payload.destination;
 if(!secondFront[o.name]||!dest||gaps[dest.z]<=8||gaps.filter(g=>g>0).length!==1||
    !['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD'].includes(chosen.type))return chosen;
 const payment=chosen.payload.tributeIids||[];
 const best=new Map();
 for(const c of commands){
   const t=c.payload;
   if(c.type!==chosen.type||t.cardIid!==chosen.payload.cardIid||!t.destination||
      t.faceDown!==chosen.payload.faceDown||t.destination.z===dest.z)continue;
   const cost=t.tributeIids||[];
   if(cost.length!==payment.length||cost.some(i=>!payment.includes(i)))continue;
   const z=t.destination.z,v=rank(c);
   if(!best.has(z)||best.get(z).v<v)best.set(z,{c,v});
 }
 if(!best.size)return chosen;
 const evaluate=c=>{
   const w=step(s,p,c);
   if(!w||w.pendingPrompt||w.pendingHandLimit)return;
   if(w.outcome)return w.outcome.winner===p?10000:-10000;
   const out=calculateOutcome(w);
   const margins=out.zoneResults.map(z=>z.scores[p]-z.scores[1-p]).sort((a,b)=>b-a);
   if(margins[0]<=0)return;
   const hp=w.moralePressure?.morale||[200,200];
   const endgame=s.maxTurns-s.turn<=6;
   return out.totalFate[p]-out.totalFate[1-p]+(hp[p]-hp[1-p])*.5+
     Math.min(8,margins[1])*(endgame?2:1)+(out.zoneWins[p]>=2?(endgame?24:9):0);
 };
 let result=chosen,score=evaluate(chosen);
 if(score==null)return chosen;
 for(const {c} of best.values()){
   const value=evaluate(c);
   if(value>score+1){score=value;result=c;}
 }
 return result;
}
export function aftercare(o,s,p,m,options,rank,blocked){
 const before=calculateOutcome(s);
 const us=own(s,p),them=own(s,1-p);
 const a=us.find(e=>e.card.iid===m.anchor);
 if(!a)return;
 const scores=before.zoneResults.map(z=>z.scores[p]-z.scores[1-p]);
 const future=s.maxTurns-s.turn;
 const hp=(s.moralePressure?.morale??[200,200]);
 const threat=us.find(e=>e.card.id==='35'&&activeAuraSource(s,e));
 const race=threat&&hp[1-p]<=Math.floor(effectiveFate(s,threat)/2)*Math.ceil((future+1)/2)*2;
 const ahead=scores[a.z]>8;
 const second=secondFront[o.name];
 const expand=(ahead||second&&future<=8&&scores[a.z]>0)&&!race&&before.zoneWins[p]<2;
 const byId=new Map([...s.players[p].hand,...s.players[p].deck].map(c=>[c.iid,c]));
 const id=c=>byId.get(c.payload.cardIid)?.id;
 const urgent=hp[p]<55;
 const order=[...new Set([
   ...(second&&expand?second:[]),
   ...(urgent?['33','bh22','12']:[]),
   ...(threat?['22','05','64','12']:[]),
   ...(expand?[...o.exit,...o.follow]:[...o.follow,...o.exit])
 ])];
 const best=new Map();
 const protectedIds=new Set(us.filter(e=>m.members.includes(e.card.iid)&&anchors.has(e.card.id)).map(e=>e.card.iid));
 for(const c of options){
   const x=id(c),z=c.payload.destination.z;
   if(!order.includes(x)||c.payload.tributeIids?.some(i=>protectedIds.has(i)))continue;
   if(blocked&&byId.get(c.payload.cardIid)?.type==='Supporter')continue;
   if(x==='16'&&!them.some(e=>e.z===z&&e.card.type==='Supporter'))continue;
   if(x==='31'&&!them.some(e=>e.z===z))continue;
   if(x==='bh25'&&s.turn<18||x==='bh06'&&s.turn<6)continue;
   if(x==='122'&&!s.players[p].discard.some(t=>t.baseFate>=8))continue;
   if(x==='33'&&!urgent&&o.kind!=='convert'&&hp[p]>190)continue;
   if(['22','12','05','03','bh23'].includes(x)&&z!==(threat||a).z&&
      !(second&&expand&&us.some(e=>e.z===z&&e.card.type!=='Supporter')))continue;
   if(second&&x==='30'&&!them.some(e=>e.z===z&&e.r===1))continue;
   if(second&&x==='123'&&!them.some(e=>effectiveFate(s,e)>=5))continue;
   if(['bh12','44'].includes(x)&&!us.some(e=>e.z===z&&Math.abs(c.payload.destination.r-e.r)+Math.abs(c.payload.destination.c-e.c)===1&&e.card.type==='Coordinator'))continue;
   if(x==='bh22'&&!us.some(e=>e.z===z&&e.r!==1&&effectiveFate(s,e)>=6))continue;
   const k=x+'-'+z,v=rank(c);
   if(!best.has(k)||v>best.get(k).v)best.set(k,{c,x,z,v});
 }
 if(!best.size)return;
 const moves=[...best.values()].sort((u,v)=>order.indexOf(u.x)-order.indexOf(v.x)||v.v-u.v);
 const choices=[];
 for(const z of [0,1,2]){
   const list=moves.filter(x=>x.z===z);
   if(list.length)choices.push(list[0]);
   const swing=list.find(x=>x.c.type==='CONSOLIDATE_CARD'&&x!==list[0]);
   if(swing)choices.push(swing);
   if(second&&expand){
     const alternative=list.find(item=>!choices.includes(item)&&second.includes(item.x));
     if(alternative)choices.push(alternative);
   }
 }
 // For every candidate, account for everything lost on payment, including
 // auras and pieces spent in other zones. Only compare resolved boards.
 let result,high=0;
 const stop=performance.now()+220;
 for(const {c,x,z} of choices){
   if(performance.now()>stop)break;
   let w=step(s,p,c);
   for(let j=0;w?.pendingPrompt?.playerIndex===p&&j<3;j++){
     const legal=actions(w,p),reply=immediate(legal,w,p);
     w=reply&&step(w,p,reply);
   }
   if(!w||w.pendingPrompt||w.pendingHandLimit)continue;
   if(w.outcome){if(w.outcome.winner===p)return c;continue;}
   const after=calculateOutcome(w);
   const newGaps=after.zoneResults.map(t=>t.scores[p]-t.scores[1-p]);
   const ownGain=after.totalFate[p]-before.totalFate[p];
   const rivalLoss=before.totalFate[1-p]-after.totalFate[1-p];
   const hpGain=(w.moralePressure?.morale??[200,200])[p]-hp[p]+hp[1-p]-(w.moralePressure?.morale??[200,200])[1-p];
   const middle=g=>g.slice().sort((l,r)=>r-l)[1];
   let value=ownGain+rivalLoss+hpGain*((urgent||race) ? .6 : .18);
   value+=(middle(newGaps)-middle(scores))*(expand?1.7:.6);
   if(second&&future<=10){
     // Value the actual change of winner, including total-Fate tiebreaks.
     const sign=o=>o.winner==null?0:o.winner===p?1:-1;
     value+=(sign(after)-sign(before))*(future<=5?24:10);
     if(before.zoneWins[p]===2&&after.zoneWins[p]<2)value-=18;
   }
   value+=(after.zoneWins[p]-before.zoneWins[p])*(future<9?18:5);
   if(expand&&z!==a.z&&scores[z]===Math.max(...scores.filter(g=>g<=0)))value+=5;
   if(upkeep.has(o.kind)&&z===a.z&&!expand)value+=3;
   if(o.kind==='bird'&&w.players[1-p].hand.length>s.players[1-p].hand.length)value+=10;
   if(x==='64'&&threat&&w.moralePressure?.pendingBladeDance?.[p]>0)value+=effectiveFate(s,threat);
   if(x==='33'&&o.kind==='convert'&&z===a.z)value+=7;
   if(supportActions.has(x)&&!expand)value+=2;
   if(value>high){high=value;result=c;}
 }
 return result;
}
