import {calculateOutcome} from '../engine/scoring.mjs';
import {effectiveFate,activeAuraSource} from '../engine/modifiers.mjs';
import {actions,own,step} from './prove.mjs';
import {immediate} from './immediate.mjs';

const upkeep=new Set(['anthem','formation','chorus','radius','battery','draw','colony','bird','tax','convert','expansion']);
const anchors=new Set(['01','11','15','19','35','38','46','88','93','100','101','109','110','114','138','bh02','bh07','bh08','bh11','bh17']);
const supportActions=new Set(['05','12','22','33','50','64','67','68','bh23','bh22']);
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
 const expand=ahead&&!race&&before.zoneWins[p]<2;
 const byId=new Map([...s.players[p].hand,...s.players[p].deck].map(c=>[c.iid,c]));
 const id=c=>byId.get(c.payload.cardIid)?.id;
 const urgent=hp[p]<55;
 const order=[...new Set([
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
   if(['22','12','05','03','bh23'].includes(x)&&z!==(threat||a).z)continue;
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
   const second=g=>g.slice().sort((l,r)=>r-l)[1];
   let value=ownGain+rivalLoss+hpGain*((urgent||race) ? .6 : .18);
   value+=(second(newGaps)-second(scores))*(expand?1.7:.6);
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
