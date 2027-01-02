import assert from 'node:assert/strict';
import pool from '../../server/fate-deck-catalog.js';
import catalog from '../../server/fate-card-catalog.js';
import {createInitialState} from '../../shared/engine/index.mjs';
import {objectives} from '../../shared/ai-v4/objectives-v2.mjs';
import {actions,step,key,prove,delivered} from '../../shared/ai-v4/prove.mjs';
import {specialist,settle} from '../../shared/ai-v4/specialist.mjs';
import {redirect} from '../../shared/ai-v4/aftercare.mjs';
import {calculateOutcome} from '../../shared/engine/scoring.mjs';
import {quickDecision} from '../../shared/ai/policy.mjs';
const cards=catalog.getCardCatalog().cards;
const decks=pool.getDeckCatalog().opponentDecks.filter(d=>d.baseStrategy!=='ai_zsofias_patience');
assert.equal(decks.length,59);
function fixture(o,p){
 const required=o.steps.filter(x=>x.link!=='*').map(x=>x.id);
 const ids=required.concat(Array(8).fill('98'),Array(3).fill('09'),['125','08','124','32','73','74','16','18','05','33','27','28','47','59','84','89']);
 const hands=[ids,['59','45','98','09','98','98','98','98','98','98']];
 if(p)hands.reverse();
 const s=createInitialState({matchId:'pay',seed:'pay',landscapeId:o.kind==='snow'?'igb1':'igb8',gameSettings:{healthPressureSeals:true,zoneControlRework:true,expandedContestedRow:true,zoneLayout444:true},
   cardDefinitions:cards,players:hands.map((deckIds,i)=>({id:'p'+i,deckIds}))});
 s.turn=9+p;s.activePlayer=p;
 for(const player of s.players){player.deck.push(...player.hand);player.hand=[];}
 const a=s.players[p],b=s.players[1-p];
 const take=(side,id)=>{const i=side.deck.findIndex(x=>x.id===id);assert(i>=0,id);return side.deck.splice(i,1)[0];};
 for(const id of required)a.hand.push(take(a,id));
 if(o.kind==='recycle')a.hand.push(take(a,'32'),take(a,'73'));
 const r=p?0:2;
 for(let z=0;z<3;z++){
  s.board[z][r][0]=take(a,'09');
  s.board[z][r][1]=take(a,'98');
  s.board[z][r][2]=take(a,'98');
 }
 if(o.kind==='snow'||o.kind==='census'){
   for(let z=0;z<2;z++)s.board[z][r][3]=take(a,z?'84':'89');
 }
 s.board[0][1][3]=take(b,'59');
 s.board[0][2-r][0]=take(b,'45');
 s.board[1][2-r][0]=take(b,'98');
 if(o.kind==='rewind')s.boardTurnStartSnapshots[1-p]={turn:s.turn-1,cards:[]};
 b.hand=b.deck.splice(0,4);
 if(o.kind==='barrage')s.cardsPlacedLastTurn[1-p]=3;
 if(o.kind==='snipe'){
   b.hand.push(s.board[0][2-r][0]);
   s.board[0][2-r][0]=null;
 }
 if(o.kind==='purge')b.deck.push(...b.hand.splice(2));
 return s;
}
for(const p of [0,1]){
 const o=objectives.get('ai_first_battalion'),s=fixture(o,p);
 const row=p?0:2;
 for(const z of [0,1,2])for(const r of s.board[z])r.fill(null);
 const hand=s.players[p].hand;
 s.board[0][row][0]=hand.splice(hand.findIndex(c=>c.id==='124'),1)[0];
 const deck=s.players[p].deck;
 const free=deck.splice(deck.findIndex(c=>c.id==='98'),1)[0];
 hand.push(free);
 const moves=actions(s,p),chosen=moves.find(c=>c.payload.cardIid===free.iid&&c.payload.destination?.z===0&&!c.payload.faceDown);
 assert(chosen);
 const gaps=calculateOutcome(s).zoneResults.map(z=>z.scores[p]-z.scores[1-p]);
 const swing=redirect(o,s,p,moves,chosen,gaps,()=>0);
 assert.equal(swing.payload.cardIid,free.iid);
 assert.equal(calculateOutcome(step(s,p,swing)).zoneWins[p],2);
 assert.equal(redirect(o,s,p,moves,chosen,[12,1,0],()=>0),chosen);
}
let failed=[],ok=0,breaks=0;
for(const deck of decks){
 const o=objectives.get(deck.baseStrategy);
 for(const id of o.steps.map(x=>x.id).concat(o.exit,o.follow,o.tutor))assert(deck.ids.includes(id),o.name+' '+id);
 if(process.env.ONLY&&!process.env.ONLY.split(',').includes(o.kind))continue;
 for(const p of [0,1]){
   const start=fixture(o,p);
   if(o.kind==='double')for(const pile of ['discard','deck']){
     const test=fixture(o,p),side=test.players[p];
     side[pile].push(side.hand.splice(side.hand.findIndex(x=>x.id==='03'),1)[0]);
     side.hand.push(side.deck.splice(side.deck.findIndex(x=>x.id==='08'),1)[0]);
     const line=prove(o,test,p);
     assert(line,o.name+' Lina '+pile);
     const end=line.path.reduce((s,c)=>step(s,p,c),test);
     assert(delivered(o,test,end,p,line.used));
   }
   const result=prove(o,start,p);
   if(!result){failed.push(o.name+'-'+p);continue;}
   let s=start;
   for(const c of result.path){
     const legal=actions(s,p).find(x=>key(c)===key(x));assert(legal,o.name);
     s=step(s,p,legal);assert(s,o.name);
   }
   assert(!s.pendingPrompt&&s.turn===start.turn&&delivered(o,start,s,p,result.used),o.name);
   const trace={};
   let actual=start;
   for(let k=0;k<13&&!trace.objective?.paid;k++){
     const legal=actions(actual,p);
     const move=specialist(deck,actual,p,legal,trace,cs=>quickDecision(cs,actual,p));
     if(!trace.objective.started||trace.objective.breaks)break;
     assert(legal.includes(move));
     actual=step(actual,p,move);assert(actual,o.name);
     settle(trace,deck,actual,p);
   }
   if(!trace.objective.paid){failed.push(o.name+'-policy-'+p);continue;}
   assert(delivered(o,start,actual,p,trace.objective.members));
   const payoff={paper_trail:'125',second_sunrise:'124',copper_foundry:'38',lantern_fleet:'110',first_battalion:'bh17'}[o.name];
   if(payoff)assert.equal(actual.board.flat(2).find(c=>c?.iid===trace.objective.anchor)?.id,payoff,o.name);
   // A revision change (e.g. an intervening reaction) invalidates the
   // sampled continuation, even if a command happens to remain legal.
   if(result.path.length===1){ok++;continue;}
   const interruptedTrace={};
   const first=specialist(deck,start,p,actions(start,p),interruptedTrace,cs=>quickDecision(cs,start,p));
   const changed=step(start,p,first);
   changed.revision++;
   const changedMoves=actions(changed,p);
   const replacement=specialist(deck,changed,p,changedMoves,interruptedTrace,cs=>quickDecision(cs,changed,p));
   assert.equal(interruptedTrace.objective.breaks,1,o.name);
   assert(changedMoves.includes(replacement)&&step(changed,p,replacement),o.name);
   breaks++;
   const interrupted=fixture(o,p);
   const remove=o.steps.filter(t=>t.link!=='*').at(-1).id;
   const side=interrupted.players[p];
   side.discard.push(side.hand.splice(side.hand.findIndex(x=>x.id===remove),1)[0]);
   side.deck=side.deck.filter(x=>x.id!==remove);
   assert(!prove(o,interrupted,p));
   const fallback={},available=actions(interrupted,p);
   const recovery=specialist(deck,interrupted,p,available,fallback,cs=>quickDecision(cs,interrupted,p));
   assert(fallback.objective.pivot&&available.includes(recovery)&&step(interrupted,p,recovery),o.name);
   ok++;
 }
}
console.log({ok,breaks,failed});
assert.equal(failed.length,0);
