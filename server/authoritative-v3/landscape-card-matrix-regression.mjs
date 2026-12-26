import assert from 'node:assert/strict';
import catalog from '../fate-card-catalog.js';
import {createInitialState,multiplayerEligibleCardIds,multiplayerEligibleLandscapeIds,emitRuleEvent} from '../../shared/engine/index.mjs';
import {effectiveReinforcement,effectiveConsolidationCost} from '../../shared/engine/modifiers.mjs';
import {collectTriggeredOperations} from '../../shared/engine/triggers.mjs';
import {expireCaliforniqueHandCards,initializeLandscapeHandCards,landscapeSupporterEffectLimitReached,recordLandscapeSupporterEffect,resetLandscapeTurnCounters} from '../../shared/engine/landscapes/runtime.mjs';
import {cardRule} from '../../shared/engine/cards/registry.mjs';

const ids=multiplayerEligibleCardIds(), landscapes=multiplayerEligibleLandscapeIds();
function setup(landscapeId,deckIds=ids){
  return createInitialState({matchId:'landscape-matrix',seed:'landscape-matrix',landscapeId,
    handSize:deckIds.length,cardDefinitions:catalog.getCardCatalog().cards,
    players:['p0','p1'].map(id=>({id,deckIds}))});
}
let checks=0;
function check(actual,expected,label){
  assert.equal(actual,expected,label+' expected '+expected+' got '+actual);
  checks++;
}
const neutral=setup('igb1');
for(const landscape of landscapes){
  const s=setup(landscape);
  for(const side of [0,1]){
    const row=side?0:2;
    const hand=s.players[side].hand;
    hand.push(...s.players[side].deck.splice(0));
    assert.equal(new Set(hand.map(c=>c.id)).size,ids.length);
    if(landscape==='igb19'){
      initializeLandscapeHandCards(s);
      for(let t=1;t<=3;t++){
        const expired=new Set(expireCaliforniqueHandCards(s,side));
        for(const c of hand)check(expired.has(c.iid),t===3 && !['Supporter','Counter'].includes(c.type) && c.id!=='76','expiry '+side+'/'+c.id+'/'+t);
      }
    }
    for(const c of hand.splice(0)){
      const key=[landscape,side,c.id].join('/');
      const entry={card:c,z:0,r:row,c:0};
      s.board[0][row][0]=neutral.board[0][row][0]=c;
      const bonus=landscape==='igb10' && c.type==='Supporter' && c.affiliation==='third_great_war' && c.id!=='76';
      check(effectiveReinforcement(s,entry,side),effectiveReinforcement(neutral,entry,side)+Number(bonus),key+' reinforcement');
      for(const z of [0,1,2]){
        const dest={z,r:row,c:1};
        const tax=landscape==='igb22' && s.landscapeState.targetZones.includes(z);
        check(effectiveConsolidationCost(s,c,side,dest),effectiveConsolidationCost(neutral,c,side,dest)+Number(tax),key+'/cost/'+z);
      }
      resetLandscapeTurnCounters(s,side);
      recordLandscapeSupporterEffect(s,c,side);
      check(landscapeSupporterEffectLimitReached(s,c,side),landscape==='igb15' && c.type==='Supporter',key+' snow');
      const event={type:'CARD_SET',playerIndex:side,cardIid:c.iid,destination:{z:0,r:row,c:0}};
      const counters=collectTriggeredOperations(s,event).filter(op=>op.reason==='WODNY_POTOK_INITIAL_COUNTERS');
      const counterKey=cardRule(c.id,s)?.counterResourceKey;
      check(counters.length,Number(landscape==='igb18' && !!counterKey),key+' Wodny');
      if(counters.length){
        check(counters[0].value,2,key+' amount');
        c.counters.wodnyCounterFirstSetChecked=true;
        check(collectTriggeredOperations(s,event).some(op=>op.reason==='WODNY_POTOK_INITIAL_COUNTERS'),false,key+' repeat');
      }
      s.board[0][row][0]=neutral.board[0][row][0]=null;
    }
  }
}
console.log('Landscape modifier and trigger checks',checks);
for(const side of [0,1])for(const turn of [9,10,11,12,13])for(const z of [0,1,2]){
  const s=setup('igb3',['27']);
  const card=s.players[side].hand.pop(),r=side?0:2;
  s.board[z][r][0]=card;
  s.turn=turn;
  const before=card.currentFate;
  const event={type:'CARD_CONSOLIDATED',playerIndex:side,cardIid:card.iid,destination:{z,r,c:0}};
  for(let i=0;i<2;i++){
    emitRuleEvent({state:s,events:[],ruleEvents:[]},event);
    check(card.currentFate-before,z===s.landscapeState.targetZone && turn<=12?4:0,'Anchorage '+[side,turn,z,i]);
  }
}
console.log('PASS',checks,'checks',landscapes.length,'landscapes',ids.length,'cards');
