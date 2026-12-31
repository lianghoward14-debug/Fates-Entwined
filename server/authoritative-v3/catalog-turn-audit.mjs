import {createFourPlayerState,reduceFourPlayerCommand} from '../../shared/engine/four-player.mjs';
import {bindSeat,playerForSeat} from '../../shared/engine/four-player-seats.mjs';
const coop=process.argv.includes('--coop');
import {reduceCommand,simulateCommand} from '../../shared/engine/reducer.mjs';
import catalog from '../fate-card-catalog.js';
import {createInitialState,legalCommandTemplates,multiplayerEligibleCardIds,assertInvariants,cardRule} from '../../shared/engine/index.mjs';
import {effectiveFate,isEffectSourceSuppressed} from '../../shared/engine/modifiers.mjs';
import {command,takeFromHandToBoard} from './test-helpers.mjs';
import assert from 'node:assert/strict';
const transition=process.argv.includes('--fast')?simulateCommand:reduceCommand;
const filter=process.argv.slice(2).find(a=>!a.startsWith('--'));
const defs=catalog.getCardCatalog().cards;
assert.deepEqual(defs.map(x=>x.id).sort(),[...multiplayerEligibleCardIds()].sort());
const baseBoard=['32','09','32','32','32','63'];
const pile=['05','09','63','24','35','57','60','28','93','76','01','25','11','07','42','54','120','14'];
function run(def,p){
 const own=['99','100'].includes(def.id)?['35','21','32','32','32','63']:def.id==='120'?['121','09','32','32','32','63']:baseBoard;
 const id=def.id,trace=[],row={id,name:def.name,p,trace};
 try{
 let s=(coop?createFourPlayerState:createInitialState)({matchId:'audit-'+id+'-'+p,seed:'sweep'+p,landscapeId:id==="111"&&!process.argv.includes("--no-landscape")?"igb22":undefined,activePlayer:p,handSize:id==="bh03"?0:coop?6:50,cardDefinitions:defs,
 players:(coop?[0,1,2,3]:[0,1]).map(i=>({id:'p'+i,deckIds:coop&&i<2?Array(16).fill('09'):[...own,...pile,...((coop?i===3?1:0:i)===p?[id]:['31'])]}))});
 if(coop){
  if(id==='bh03' && p===1 && s.players[0].hand.some(c=>c.id===id)){
   const transferred=s.players[0].hand.find(c=>c.id===id);
   assert.equal(transferred.counters.aliTransferredFrom,1);
   assert.equal(transferred.seatId,0);
   assert(transferred.statuses.includes('OPPONENT_HAND_LIMIT_6'));
   row.openingTransfer=true;
   console.log(JSON.stringify(row));return;
  }
  bindSeat(s,2);
  s.fourPlayer.ended=[true,true,false];
 }
 for(const i of [0,1]){
  const a=s.players[i]; a.hand.push(...a.deck.splice(0));
  for(const [j,x] of own.entries())takeFromHandToBoard(s,i,x,{z:[1,2,2,1,2,0,0,1][j],r:i?0:2,c:[0,0,1,1,2,0,1,2][j]});
  for(const x of pile){
   const c=a.hand.splice(a.hand.findIndex(k=>k.id===x),1)[0];
   (['05','35','24'].includes(x)?a.discard:['54'].includes(x)?null:a.deck)?.push(c);
   if(['54'].includes(x))a.hand.push(c);
  }
 }
 if(id==='30'){const enemy=s.board[0][p?2:0]; s.board[0][1][0]=enemy[0]; enemy[0]=null;}
 const src=s.players[p].hand.find(c=>c.id===id),iid=src.iid;
 const field=()=>s.board.flat(2).find(c=>c?.iid===iid);
 const actor=()=>s.pendingPrompt?.playerIndex??s.pendingHandLimit?.playerIndex??s.activePlayer;
 function play(m){
  const i=actor();assert(m,'no continuation '+s.pendingPrompt?.type);
  trace.push(m.type+(s.pendingPrompt?'('+s.pendingPrompt.type+')':''));
  const seat=s.pendingPrompt?.eligibleSeatIds?.[0]??s.pendingPrompt?.seatId??s.pendingHandLimit?.seatId??(i===1?3:2);
  const playerId='p'+(coop?seat:i);
  const r=(coop?reduceFourPlayerCommand:transition)(s,command(s,playerId,trace.length,m.type,{...m.payload,...(m.manualOnly?{userActivated:true}:{})}),{playerIndex:i,playerId});
  assert(r.ok,JSON.stringify(r.rejection));s=r.state;assertInvariants(s);
  if(coop){
   for(const seatId of [0,1,2,3]){
    const holder=playerForSeat(s,seatId);
    for(const card of holder.hand)assert.equal(card.seatId,seatId,'wrong hand seat '+card.id);
   }
   if(!s.pendingPrompt&&!s.pendingHandLimit)bindSeat(s,2);
  }
 }
 function drain(){
  while(!s.outcome&&(s.pendingPrompt||s.pendingHandLimit)){
   assert(trace.length<40,'prompt loop');
   const moves=legalCommandTemplates(s,actor()).filter(m=>m.type!=='CONCEDE');
   play(moves.find(m=>!m.payload?.cancel&&m.payload?.choice!=='PASS')||moves[0]);
  }
 }
 row.timing=cardRule(id,s).timings;
 assertInvariants(s);
 const sets=legalCommandTemplates(s,p).filter(m=>m.payload?.cardIid===iid&&['SET_CARD','CONSOLIDATE_CARD'].includes(m.type));
 if(id==='tok14'){
   assert.equal(sets.length,0,'Deck Shizuku must remain unplayable');
   row.unplayable=true;
   console.log(JSON.stringify(row));return;
 }
 play(sets.find(m=>m.payload.destination.z===0)||sets[0]);row.placed=true;drain();
 const activation=m=>m.type==='ACTIVATE_EFFECT'&&m.payload.sourceIid===iid;
 if(field()&&!s.outcome){
  if(field().faceDown){
   const f=legalCommandTemplates(s,p).find(m=>m.type==='FLIP_CARD'&&m.payload.cardIid===iid);
   if(f){play(f);drain()}
  }
  const resource=cardRule(id,s).counterResourceKey;
  if(resource&&field()){
   field().counters[resource]=2;
   if(id==='86')s.successfulWhenSetHistory=[{cardId:'32',sourceType:'Supporter'}];
   row.seeded=resource;
  }
  const m=legalCommandTemplates(s,p).find(activation);
  if(m){play(m);drain();row.activated=true}
 }
 if(field()&&!s.outcome){
  row.fate=effectiveFate(s,field());assert(Number.isFinite(row.fate));
  const clone=structuredClone(s),copy=clone.board.flat(2).find(c=>c?.iid===iid);
  copy.statuses.push('EFFECTS_SUPPRESSED');
  if(isEffectSourceSuppressed(clone,copy)){
   assert(!legalCommandTemplates(clone,p).some(activation),'suppressed activation offered');row.guard=true;
  }
 }
 for(let j=0;j<2&&!s.outcome;j++){
  if(coop&&s.activePlayer===0)s.fourPlayer.ended=[true,true,false];
  play({type:'END_TURN',payload:{}});drain();
  for(const c of s.board.flat(2).filter(Boolean))assert(Number.isFinite(effectiveFate(s,c)),'invalid Fate');
 }
 row.end=s.outcome?.reason||s.turn;
 }catch(e){row.error=e.message.slice(0,190)}
 if(row.error)process.exitCode=1;
 console.log(JSON.stringify(row));
}
for(const d of defs)if(!filter||filter.split(',').includes(d.id))for(const p of [0,1])run(d,p);
