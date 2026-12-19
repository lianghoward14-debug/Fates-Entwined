import assert from 'node:assert/strict';
import {createInitialState, reduceCommand} from '../../shared/engine/index.mjs';
import {command} from './test-helpers.mjs';

const definitions = [
  {id:'86',name:'Boleslaw',type:'Improvisor',aff:'expanded_worlds',fate:4,cost:2},
  {id:'46',name:'Phil',type:'Dauntless',aff:'reality',fate:1,cost:2},
  {id:'142',name:'NEET Man',type:'Supporter',aff:'reality',fate:1,cost:0},
  {id:'130',name:'Nytress',type:'Coordinator',aff:'reality',fate:4,cost:4},
  {id:'bh15',name:'Hsei-Ling',type:'Improvisor',aff:'third_great_war',fate:3,cost:2},
  {id:'bh17',name:'Jakob Eltzholtz',type:'Improvisor',aff:'expanded_worlds',fate:6,cost:3},
  {id:'bh25',name:'ALPINE Engineer',type:'Supporter',aff:'expanded_worlds',fate:1,cost:0},
  {id:'109',name:'Don Julio',type:'Dauntless',aff:'eventide',fate:8,cost:3},
  {id:'32',name:'Temecula Resident',type:'Supporter',aff:'reality',fate:1,cost:0}
];

function take(state,id){
  const index=state.players[0].hand.findIndex(card=>card.id===id);
  assert.notEqual(index,-1,`${id} must be in hand`);
  const card=state.players[0].hand.splice(index,1)[0];
  card.controller=0;
  return card;
}

function scenario(turn, sourceZone=0){
  const state=createInitialState({
    matchId:`BH25-ENGINEER-${turn}`,seed:`BH25-ENGINEER-${turn}`,handSize:99,
    cardDefinitions:definitions,
    players:[{id:'p0',deckIds:['86','46','bh15','bh17','bh25','32']},{id:'p1',deckIds:['32']}]
  });
  state.turn=turn;
  state.board[sourceZone][1][1]=take(state,'86');
  const phil=take(state,'46');
  const hsei=take(state,'bh15');
  const jakob=take(state,'bh17');
  const drawCard=take(state,'32');
  state.players[0].deck.push(drawCard);
  state.board[sourceZone][2][0]=phil;
  state.board[sourceZone][2][1]=hsei;
  state.board[sourceZone][1][0]=jakob;
  return {state,phil,hsei,jakob,engineer:state.players[0].hand.find(card=>card.id==='bh25')};
}

for(const sourceZone of [0,1,2]){
  const {state,phil,hsei,jakob,engineer}=scenario(18,sourceZone);
  const opponentPhil=structuredClone(phil);
  opponentPhil.iid+='-opponent';
  opponentPhil.controller=1;
  state.board[sourceZone][0][0]=opponentPhil;
  const handBefore=state.players[0].hand.length;
  const result=reduceCommand(state,command(state,'p0',1,'SET_CARD',{
    cardIid:engineer.iid,destination:{z:0,r:2,c:2}
  }),{playerId:'p0'});
  assert.equal(result.ok,true);
  const livePhil=result.state.board[sourceZone][2][0];
  const liveHsei=result.state.board[sourceZone][2][1];
  const liveJakob=result.state.board[sourceZone][1][0];
  // Phil's +3 proc is still amplified normally by Hsei-Ling. Hsei itself
  // is not treated as a proc source and cannot recurse.
  assert.equal(result.state.board[sourceZone][1][1].counters.alpineEngineerProcCount,undefined);
  assert.equal(livePhil.currentFate,phil.currentFate+5);
  assert.equal(result.state.players[0].hand.length,handBefore-1);
  assert.equal(livePhil.counters.alpineEngineerProcCount,1);
  assert.equal(result.state.board[sourceZone][0][0].currentFate,opponentPhil.currentFate);
  assert.equal(result.state.board[sourceZone][0][0].counters.alpineEngineerProcCount,undefined,'Opponent-controlled cards must not trigger');
  assert.equal(liveHsei.counters.alpineEngineerProcCount,undefined);
  assert.equal(liveJakob.counters.alpineEngineerProcCount,undefined);
  assert.equal(liveHsei.currentFate,hsei.currentFate);
  assert.equal(liveJakob.currentFate,jakob.currentFate);
  const engineerOverlayIndex=result.events.findIndex(event=>event.type==='EFFECT_ACTIVATED'
    && event.semanticSourceCardId==='bh25' && event.sourceIid===livePhil.iid
    && event.suppressActivationCinematic===true && event.forceEffectOverlay===true);
  const philOverlayIndex=result.events.findIndex(event=>event.type==='EFFECT_ACTIVATED'
    && event.semanticSourceCardId==='46' && event.sourceIid===livePhil.iid
    && event.suppressActivationCinematic===true);
  assert(engineerOverlayIndex>=0,'the Engineer overlay must appear on the card whose proc is being forced');
  assert.equal(result.events[engineerOverlayIndex].overlayTargetIid,livePhil.iid,'the Engineer overlay must preserve its explicit affected-card target');
  assert(philOverlayIndex>engineerOverlayIndex,'the affected card must then show its normal overlay without an activation cinematic');
  assert.equal(result.events[philOverlayIndex].deferEffectOverlayMs,3500,'the normal proc overlay must wait for the full Engineer overlay duration');
  assert(result.events.some(event=>event.type==='FATE_CHANGED'
    && event.semanticSourceCardId==='46' && event.sourceIid===livePhil.iid
    && event.presentationDelayMs===3500),
  'the forced proc Fate change must retain the affected card identity');
}

{
  const {state,phil,engineer}=scenario(17);
  const result=reduceCommand(state,command(state,'p0',1,'SET_CARD',{
    cardIid:engineer.iid,destination:{z:0,r:2,c:2}
  }),{playerId:'p0'});
  assert.equal(result.ok,true);
  assert.equal(result.state.board[0][2][0].currentFate,phil.currentFate);
  assert(result.events.some(event=>event.type==='EFFECT_CONDITION_UNMET' && event.reason==='TURN_BEFORE_18'));
}

{
  const state=createInitialState({matchId:'BH25-JULIO',seed:'BH25-JULIO',handSize:99,
    cardDefinitions:definitions,players:[{id:'p0',deckIds:['109','bh25']},{id:'p1',deckIds:['32']}]});
  state.turn=18;
  const julio=take(state,'109');
  state.board[1][2][0]=julio;
  const engineer=state.players[0].hand.find(card=>card.id==='bh25');
  const result=reduceCommand(state,command(state,'p0',1,'SET_CARD',{
    cardIid:engineer.iid,destination:{z:0,r:2,c:0}
  }),{playerId:'p0'});
  assert.equal(result.ok,true);
  const roll=result.events.find(event=>event.type==='FATE_DIE_ROLLED' && event.sourceIid===julio.iid);
  assert(roll && roll.roll>=1 && roll.roll<=6,'Engineer must roll Don Julio’s die');
  assert.equal(result.state.board[1][2][0].currentFate,julio.currentFate+roll.roll);
  assert.equal(result.state.board[1][2][0].counters.alpineEngineerProcCount,1);
}

{
  const state=createInitialState({matchId:'engineer-link',seed:'link',handSize:99,cardDefinitions:definitions,
    players:[{id:'p0',deckIds:['142','142','130','bh25']},{id:'p1',deckIds:['109']}]});
  state.turn=18;
  const enemy=state.board[1][0][0]=state.players[1].hand.pop();
  const link=state.board[1][2][0]=take(state,'142');
  link.counters.parasiteTarget=enemy.iid;
  state.board[1][2][1]=take(state,'142');
  const nytress=state.board[1][2][2]=take(state,'130');
  Object.assign(nytress.counters,{elementalAffiliationA:'eventide',elementalAffiliationB:'reality'});
  const result=reduceCommand(state,command(state,'p0',1,'SET_CARD',{
    cardIid:state.players[0].hand[0].iid,destination:{z:0,r:2,c:0}
  }),{playerId:'p0'});
  assert(result.ok,JSON.stringify(result.rejection));
  const zone=result.state.board[1];
  assert.equal(zone[0][0].currentFate,enemy.currentFate-1);
  assert.equal(zone[2][0].currentFate,3);
  assert.equal(zone[2][1].currentFate,2);
  assert.equal(zone[2][1].counters.alpineEngineerProcCount,undefined);
}
console.log('BH25 ALPINE Engineer smoke test passed');
