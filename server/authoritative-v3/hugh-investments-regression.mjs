import assert from 'node:assert/strict';
import {createInitialState,reduceCommand} from '../../shared/engine/index.mjs';
import {command} from './test-helpers.mjs';
import {calculateMoraleOutcome} from '../../shared/engine/morale-pressure.mjs';
const definitions=[
  {id:'bh13',name:'Hugh Roberts',type:'Initiator',fate:1,cost:1},
  {id:'bh05',name:'Taylor',type:'Initiator',fate:1,cost:0},
  {id:'bh23',name:'Panacea Militia',type:'Supporter',fate:1,cost:0},
  {id:'32',name:'Temecula Resident',type:'Supporter',fate:1,cost:0}
];
const fresh=()=>createInitialState({matchId:'reported',seed:'reported',handSize:99,cardDefinitions:definitions,
  players:[{id:'p0',deckIds:['bh13','bh13','bh05','bh23','32','32','32','32']},{id:'p1',deckIds:['32']}]});
function send(state,type,payload){
  const result=reduceCommand(state,command(state,'p0',state.revision+1,type,payload),{playerId:'p0'});
  assert.equal(result.ok,true,JSON.stringify(result.rejection));return result.state;
}

import fs from 'node:fs';
import vm from 'node:vm';
const src=fs.readFileSync(new URL('../../src/scripts/00-structural-helpers.js',import.meta.url),'utf8');
const ui={isCardEffectImmutable:()=>false,getCaliforniqueHandTurnsRemaining:()=>null};
vm.runInNewContext(src.slice(src.indexOf('function getHandCardEffectModifiers('),src.indexOf('function getSupportReinforcementValue(')),ui);
for(const boosted of [false,true]){
  let state=fresh();
  const target=state.players[0].hand.find(c=>c.id==='32').iid;
  for(let i=0;i<2;i++){
    const player=state.players[0];
    if(i)player.hand.push(player.deck.splice(player.deck.findIndex(c=>c.iid===target),1)[0]);
    if(i&&boosted)state.statuses.push({type:'PERMANENT_FATE_GAIN_POTENCY',statusId:'abed',sourceIid:'abed',playerIndex:0,remainingOwnerTurns:1});
    const tribute=player.hand.splice(player.hand.findIndex(c=>c.id==='32'&&c.iid!==target),1)[0];
    state.board[0][2][i]=tribute;
    state=send(state,'CONSOLIDATE_CARD',{cardIid:player.hand.find(c=>c.id==='bh13').iid,tributeIids:[tribute.iid],destination:{z:0,r:2,c:i}});
    state=send(state,'ANSWER_PROMPT',{promptId:state.pendingPrompt.promptId,selectedIids:[target]});
    const returned=state.players[0].deck.find(c=>c.iid===target);
    const gain=i?(boosted?27:18):9;
    const rows=ui.getHandCardEffectModifiers(returned);
    assert.equal(rows.length,i+1);
    assert.equal(rows[0].text,'+9 permanent Fate');
    if(i)assert.equal(rows[1].text,boosted?'+18 permanent Fate':'+9 permanent Fate');
    assert.equal(ui.getHandCardEffectModifiers({...returned,handEffectModifiers:rows}).length,i+1);
    assert.equal(returned.currentFate,1+gain);
  }
}
console.log('PASS repeated investments and Abed');

const triple=ui.getHandCardEffectModifiers({counters:{investmentCount:3,investmentFate:54}});
assert.equal(triple.length,3);
assert.ok(triple.every(row=>row.text==='+18 permanent Fate'));
const hit={fate:10,currentFate:1,_handEffectModifiers:[{key:'maria-song:61',name:'Maria Song',fateDelta:-9}]};
const effects=ui.getHandCardEffectModifiers(hit);
assert.equal(effects.length,1);
assert.equal(effects[0].name,'Maria Song');
assert.equal(ui.getHandCardEffectModifiers({...hit,handEffectModifiers:[...effects,{key:'fate-reduction'}]}).length,1);
assert.equal(ui.getHandCardEffectModifiers({fate:10,currentFate:1})[0].key,'fate-reduction');
