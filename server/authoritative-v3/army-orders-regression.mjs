import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createFourPlayerState,reduceFourPlayerCommand,projectFourPlayerState} from '../../shared/engine/four-player.mjs';
import {playerForSeat,bindSeat} from '../../shared/engine/four-player-seats.mjs';
import {moraleConsolidationsUsed} from '../../shared/engine/morale-pressure.mjs';
const cardDefinitions=createRequire(import.meta.url)('../fate-card-catalog.js').getCardCatalog().cards;
const fixture=()=>createFourPlayerState({matchId:'orders',seed:'orders',cardDefinitions,handSize:6,
 gameSettings:{healthPressureSeals:true},players:Array.from({length:4},(_,i)=>({id:'p'+i,deckIds:['32','33','131','135','132','34']}))});
let seq=0;
const issue=(state,seat,command)=>reduceFourPlayerCommand(state,{...command,matchId:state.matchId,expectedRevision:state.revision,commandId:'orders-'+(++seq)},{playerId:'p'+seat});
{
 let s=fixture();s.campaign={id:'test',stage:0};const card=playerForSeat(s,0).hand.find(c=>c.id==='135');
 const move=projectFourPlayerState(s,'p0').legalCommands.find(c=>c.type==='SET_CARD'&&c.payload.cardIid===card.iid&&c.payload.armyOrdersSeatId===1);assert(move,'delegated placements offered');
 const result=issue(s,0,move);assert(result.ok,JSON.stringify(result.rejection));s=result.state;
 assert.equal(s.board.flat(2).find(c=>c?.iid===card.iid).seatId,1);
 assert.equal(s.fourPlayer.seats[0].counters.supportersSetThisTurn,1);
 assert.equal(s.fourPlayer.seats[1].counters.supportersSetThisTurn,0);
 assert(s.statuses.some(x=>x.type==='DOCILE_TEMPERAMENT'&&x.seatId===1),'effect belongs to receiving ally');
 assert(!projectFourPlayerState(s,'p0').legalCommands.some(c=>c.type==='SET_CARD'&&c.payload.armyOrdersSeatId===2),'issuer cannot evade spent set');
 assert(projectFourPlayerState(s,'p1').legalCommands.some(c=>c.type==='SET_CARD'&&c.payload.armyOrdersSeatId==null),'recipient keeps their set');
 const mark=issue(s,0,{type:'MARK_ALLIED_CARD',payload:{cardIid:card.iid,marked:true}});assert(!mark.ok);
 const marked=issue(s,1,{type:'MARK_ALLIED_CARD',payload:{cardIid:card.iid,marked:true}});
 assert(marked.ok);
 for(const kind of ['human','ai']){
   marked.state.fourPlayer.seats[0].kind=kind;
   for(const cmd of [{type:'ACTIVATE_EFFECT',payload:{sourceIid:card.iid}},
     {type:'CONSOLIDATE_CARD',payload:{tributeIids:[card.iid]}},
     {type:'DISCARD_CARD',payload:{targetIid:card.iid}}]){
     assert.equal(issue(marked.state,0,cmd).rejection.code,'AI_PROTECTED_CARD');
   }
 }
 assert(issue(marked.state,1,{type:'MARK_ALLIED_CARD',payload:{cardIid:card.iid,marked:false}}).ok);
}
{
 let s=fixture();s.moralePressure.morale[0]=100;
 const p=playerForSeat(s,0);
 for(const [column,id] of [[0,'32'],[1,'33']]){const idx=p.hand.findIndex(c=>c.id===id);s.board[0][2][column]=p.hand.splice(idx,1)[0];}
 const card=p.hand.find(c=>c.id==='131');
 s.fourPlayer.consolidationsThisTurn=[1,2,0,0];
 const move=projectFourPlayerState(s,'p0').legalCommands.find(c=>c.type==='CONSOLIDATE_CARD'&&c.payload.cardIid===card.iid&&c.payload.armyOrdersSeatId===1);assert(move,'recipient at cap can receive issuer consolidation');
 const result=issue(s,0,move);assert(result.ok,JSON.stringify(result.rejection));s=result.state;
 assert.equal(s.board.flat(2).find(c=>c?.iid===card.iid).seatId,1);
 bindSeat(s,0);assert.equal(moraleConsolidationsUsed(s,0),2);
 bindSeat(s,1);assert.equal(moraleConsolidationsUsed(s,0),2,'recipient consolidation count unchanged');
}
console.log('PASS: Army Orders ownership, personal status, marking and issuer placement/consolidation limits');
{
 let s=fixture();
 s.fourPlayer.ended[1]=true;
 s.fourPlayer.seats[1].counters.supportersSetThisTurn=1;
 s.fourPlayer.seats[1].counters.supportersSetForCapThisTurn=1;
 const card=playerForSeat(s,0).hand.find(c=>c.id==='135');
 const move=projectFourPlayerState(s,'p0').legalCommands.find(c=>c.type==='SET_CARD'&&c.payload.cardIid===card.iid&&c.payload.armyOrdersSeatId===1);
 assert(move,'an ally who has already ended can receive an order');
 const result=issue(s,0,move);assert(result.ok,JSON.stringify(result.rejection));
 assert.equal(result.state.fourPlayer.seats[0].counters.supportersSetThisTurn,1);
 assert.equal(result.state.fourPlayer.seats[1].counters.supportersSetThisTurn,1,'recipient allowance remains unchanged');
 assert.equal(result.state.fourPlayer.ended[1],true);
}
