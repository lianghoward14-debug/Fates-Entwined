import assert from 'node:assert/strict';
import catalog from '../fate-card-catalog.js';
import {createInitialState,legalCommandTemplates,reduceCommand,projectStateForPlayer} from '../../shared/engine/index.mjs';
import {command,takeFromHandToBoard} from './test-helpers.mjs';
import {quickDecision} from '../../shared/ai/policy.mjs';
const cardDefinitions=catalog.getCardCatalog().cards;
const config=(a,b)=>({matchId:'exp',seed:'exp',handSize:99,landscapeId:'igb1',cardDefinitions,
  gameSettings:{healthPressureSeals:true,pressureCardReworks:true,zoneControlRework:true},
  players:[a,b].map((deckIds,i)=>({id:'p'+i,deckIds}))});
const make=(a,b=['32'])=>createInitialState(config(a,b));
const put=(s,p,id,z,c=0)=>takeFromHandToBoard(s,p,id,{z,r:p?0:2,c});
const legal=s=>legalCommandTemplates(s,s.pendingPrompt?.playerIndex??s.activePlayer);
function play(s,cmd){
  assert.ok(cmd,'missing legal command');
  const id=s.players[s.pendingPrompt?.playerIndex??s.activePlayer].id;
  const r=reduceCommand(s,command(s,id,s.revision+1,cmd.type,cmd.manualOnly?{...cmd.payload,userActivated:true}:cmd.payload),{playerId:id});
  assert.ok(r.ok,JSON.stringify(r.rejection));
  return r.state;
}
const end=s=>play(s,legal(s).find(c=>c.type==='END_TURN'));
function place(s,id,z,type='SET_CARD',check=()=>true){
  const iid=s.players[s.activePlayer].hand.find(c=>c.id===id)?.iid;
  return legal(s).find(c=>c.type===type&&c.payload.cardIid===iid&&c.payload.destination.z===z&&check(c.payload));
}
function move(s,p,id,pile){
  const player=s.players[p],i=player.hand.findIndex(c=>c.id===id);
  assert.ok(i>=0);
  const card=player.hand.splice(i,1)[0];
  player[pile].push(card);
  return card;
}
const scores=s=>projectStateForPlayer(s,0).zoneScores;

import {createFourPlayerState,reduceFourPlayerCommand,projectFourPlayerState} from '../../shared/engine/four-player.mjs';
import {synchronizeSeats} from '../../shared/engine/four-player-seats.mjs';
for(const initial of [140,18]){
  const input=config(['32','32','32'],['35','35','35','32','32','32']);
  input.handSize=6;input.players.splice(1,0,...[1,2].map(i=>({id:'empty'+i,kind:'empty',deckIds:[]})));
  let s=createFourPlayerState(input);
  s.campaign={offset:0,stage:0};
  s.turn=s.maxTurns;s.activePlayer=1;
  s.moralePressure.morale=[initial,160];
  for(const [z,left,right] of [[0,10,26],[1,31,20],[2,68,28]]){
    put(s,0,'32',z).currentFate=left;
    put(s,1,'32',z).currentFate=right-12;
    put(s,1,'35',z,1);
  }
  synchronizeSeats(s);
  const view=projectFourPlayerState(s,'p1');
  assert.deepEqual(view.state.zoneScores,[[10,26],[31,20],[68,28]]);
  assert.ok(view.legalCommands.some(c=>c.type==='END_TURN'));
  const result=reduceFourPlayerCommand(s,command(s,'p1',1,'END_TURN'),{playerId:'p1'});
  assert.ok(result.ok,JSON.stringify(result.rejection));
  const {morale,zoneWins,winner,reason}=result.state.outcome;
  assert.deepEqual(morale,[initial-18,160]);
  assert.deepEqual(zoneWins,[2,1]);
  assert.equal(winner,initial===18?1:0);
  assert.equal(reason,initial===18?'MORALE_DEPLETED':'ZONES');
}

function cosmic(deck){
  let s=make(['48','32','71','91','98',...deck],['32','35','32','32']);
  s.villagerArrivals=[]; // Discard fixture predates this turn, no opening arrival pending.
  for(const id of ['71','91','98'])move(s,0,id,'discard');
  for(const id of deck)move(s,0,id,'deck');
  put(s,0,'32',1);
  s=play(s,place(s,'48',1,'CONSOLIDATE_CARD'));
  if(s.pendingPrompt?.local==='deckTargetIid')s=answer(s,'100');
  return s;
}
const answer=(s,id)=>play(s,legal(s).find(c=>c.payload.selectedIid===s.pendingPrompt.eligibleCards.find(x=>x.id===id)?.iid && c.payload.selectedIid));

for(const live of [false,true]){
  const s=cosmic(live?['100','82']:['08','27']);
  assert.equal(s.pendingPrompt.local,'discardTargetIid');
  const choices=['71','91','98'];
  const options=legal(s);
  assert.deepEqual(options.filter(c=>c.payload.selectedIid).map(c=>
    s.players[0].discard.find(x=>x.iid===c.payload.selectedIid).id).sort(),choices);
  assert.ok(options.some(c=>c.payload.cancel));
  for(const id of choices){
    let a=answer(s,id);
    if(live&&id==='91'){
      assert.deepEqual(a.pendingPrompt.eligibleCards.map(c=>c.id),['82']);
      a=answer(a,'82');
      assert.equal(a.players[0].hand.find(c=>c.id==='82').cost,1);
    }
    assert.ok(!a.pendingPrompt);
    assert.equal(a.players[0].hand.length,1+Number(live)+Number(live&&id==='91'));
    assert.ok(!a.statuses.some(x=>x.type==='FORT_CALVIN_WATCHER'));
    move(a,1,'35','deck');
    a=play(a,place(a,id,2));
    assert.equal(a.statuses.some(x=>x.type==='FORT_CALVIN_WATCHER'),id==='71');
    a=end(a);
    assert.equal(a.players[1].hand.some(c=>c.id==='35'),id!=='71');
  }
}

for(const blocked of [false,true]){
  let s=make(['18'],['60','32','32','32']);
  for(let i=0;i<3;i++)move(s,1,'32','deck');
  s=end(blocked?play(s,place(s,'18',1)):s);
  s=play(s,place(s,'60',1));
  assert.equal(s.players[1].deck.length,2);
  if(blocked)assert.ok(!s.pendingPrompt);
  else {
    assert.equal(s.pendingPrompt.local,'targetIid');
    assert.equal(answer(s,'32').players[1].deck.length,1);
  }
}

{
  let s=make(['63','63','63','32','32','35']);
  const hop=[0,1,2].map(c=>put(s,0,'63',1,c));
  const pieces=[hop[0],put(s,0,'32',0),put(s,0,'32',2)];
  assert.equal(scores(s)[1][0],21);
  const cmd=place(s,'35',0,'CONSOLIDATE_CARD',p=>pieces.every(x=>p.tributeIids.includes(x.iid)));
  s=play(s,cmd);
  assert.deepEqual(scores(s),[[12,0],[10,0],[0,0]]);
  assert.ok(pieces.every(x=>s.players[0].discard.some(c=>c.iid===x.iid)));
}

function birds(){
  let s=make(['138','32','32','32','01','32','32'],['63','32','32','35']);
  takeFromHandToBoard(s,0,'138',{z:0,r:1,c:1});
  for(let c=0;c<3;c++)put(s,0,'32',0,c);
  s=play(s,place(s,'01',0,'CONSOLIDATE_CARD'));
  put(s,0,'32',2);put(s,0,'32',2,1);
  return end(s);
}

{
  const s=birds();
  assert.deepEqual(s.moralePressure.morale,[200,195]);
  assert.equal(end(end(s)).moralePressure.morale[1],190);
  const a=play(s,place(s,'parakeettoken',1));
  assert.equal(a.supportersSetThisTurn[1],1);
  assert.equal(end(end(a)).moralePressure.morale[1],195);
  put(a,1,'32',1,2);put(a,1,'32',0,2);
  const tribute=place(a,'35',1,'CONSOLIDATE_CARD');
  assert.ok(tribute.payload.tributeIids.includes(s.players[1].hand.find(c=>c.id==='parakeettoken').iid));
  assert.equal(scores(play(a,tribute))[1][1],12);
}

// One remaining set, recruitment used. Both choices consume the last set.
{
  const b=birds();
  b.turn=b.maxTurns;
  b.supportCompanyUses[1]=1;
  put(b,1,'32',1);put(b,1,'32',1,1);
  move(b,1,'35','deck');
  b.supportersSetThisTurn[1]=b.supportersSetForCapThisTurn[1]=1;
  const spent=play(b,place(b,'parakeettoken',2));
  assert.ok(!legal(spent).some(c=>c.type==='SET_CARD'));
  assert.equal(end(spent).outcome.winner,0);
  const pick=quickDecision(legal(b),b,1);
  assert.equal(pick.payload.cardIid,b.players[1].hand.find(c=>c.id==='63').iid);
  assert.equal(pick.payload.destination.z,2);
  const won=end(play(b,pick));
  assert.equal(won.outcome.winner,1);
  assert.equal(won.moralePressure.morale[1],195);
}
console.log('Expedition decision regressions passed');

