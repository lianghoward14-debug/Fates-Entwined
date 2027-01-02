import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createInitialState,reduceCommand,legalCommandTemplates} from '../../shared/engine/index.mjs';
import {modifyMorale} from '../../shared/engine/morale-pressure.mjs';
import {poisonTimerMultiplier,clearableStatusChoices,clearChosenStatus} from '../../shared/engine/cards/yachimata.mjs';
import {command,takeFromHandToBoard} from './test-helpers.mjs';
import {createFourPlayerState,reduceFourPlayerCommand,projectFourPlayerState} from '../../shared/engine/four-player.mjs';
import {isEffectSourceSuppressed} from '../../shared/engine/modifiers.mjs';
const cards=createRequire(import.meta.url)('../fate-card-catalog.js').getCardCatalog().cards;
let seq=0;
const fixture=(ids,other=['32'])=>createInitialState({matchId:'NEW-CARDS',seed:'new-cards',cardDefinitions:cards,handSize:99,gameSettings:{healthPressureSeals:true,pressureCardReworks:true},players:[{id:'p0',deckIds:ids},{id:'p1',deckIds:other}]});
const act=(s,p,type,payload={})=>{const r=reduceCommand(s,command(s,'p'+p,++seq,type,payload),{playerIndex:p});assert.equal(r.ok,true,JSON.stringify(r.rejection));return r.state;};
const set=(s,p,id,c=0)=>act(s,p,'SET_CARD',{cardIid:s.players[p].hand.find(c=>c.id===id).iid,destination:{z:0,r:p===0?2:0,c}});
{
 let s=fixture(['20']);s=set(s,0,'20');s=act(s,0,'ACTIVATE_EFFECT',{sourceIid:s.board[0][2][0].iid,userActivated:true});
 const before=s.moralePressure.morale[0];const ctx={state:s,events:[],ruleEvents:[]};
 modifyMorale(ctx,{playerIndex:0,amount:-10});assert.equal(s.moralePressure.morale[0],before,'protected immediately');
 modifyMorale(ctx,{playerIndex:0,amount:-15,reason:'THE_LAST_MOHICAN_COST'});assert.equal(s.moralePressure.morale[0],before-15,'costs still paid');
 s=act(s,0,'END_TURN');assert(s.statuses.some(x=>x.statusType==='MORALE_DAMAGE_INFLICTED_ZERO'));
 s=act(s,1,'END_TURN');assert(!s.statuses.some(x=>x.statusType==='MORALE_DAMAGE_INFLICTED_ZERO'));
}
{
 let s=fixture(['129']);s=set(s,0,'129');assert.equal(poisonTimerMultiplier(s),1);s=act(s,0,'END_TURN');assert.equal(poisonTimerMultiplier(s),.5);s=act(s,1,'END_TURN');assert.equal(poisonTimerMultiplier(s),1);
}
for(const gain of [4,8]){
 let s=fixture(['131','32','32','33','34','35','36']);
 takeFromHandToBoard(s,0,'32',{z:0,r:2,c:0});takeFromHandToBoard(s,0,'32',{z:0,r:2,c:1});
 const charge=s.players[0].hand.find(c=>c.id==='131');
 s.players[0].deck.push(...s.players[0].hand.filter(c=>c!==charge));s.players[0].hand=[charge];
 if(gain===8)s.statuses.push({type:'PERMANENT_FATE_GAIN_POTENCY',playerIndex:0,sourceIid:'abed',statusId:'high-t',remainingOwnerTurns:1,value:1});
 const before=new Map(s.players[0].deck.map(c=>[c.iid,c.currentFate]));
 const consolidate=legalCommandTemplates(s,0).find(c=>c.type==='CONSOLIDATE_CARD'&&c.payload.cardIid===charge.iid);assert(consolidate);
 s=act(s,0,consolidate.type,consolidate.payload);
 assert.equal(s.players[0].deck.concat(s.players[0].hand).filter(c=>c.counters.sandomanFate===gain).length,3);
 for(const c of s.players[0].deck.filter(c=>c.counters.sandomanFate))assert.equal(c.currentFate,before.get(c.iid)+gain);
}
{
 let s=fixture(['139','32','33']);s=set(s,0,'139');s=act(s,0,'END_TURN');s=act(s,1,'END_TURN');
 const hidden=legalCommandTemplates(s,0).find(c=>c.type==='SET_CARD'&&c.payload.faceDown&&s.players[0].hand.find(x=>x.iid===c.payload.cardIid)?.id==='33');assert(hidden);
 s.moralePressure.morale[0]=100;s=act(s,0,hidden.type,hidden.payload);assert.equal(s.moralePressure.morale[0],116,'face-down supporter effect resolves');
}
{
 let s=fixture(['135']);s=set(s,0,'135');const uses=s.supportCompanyUses[0];
 const reroll=legalCommandTemplates(s,0).find(c=>c.type==='SUPPORT_COMPANY'&&c.payload.reroll);assert(reroll);
 s=act(s,0,reroll.type,reroll.payload);assert.equal(s.supportCompanyUses[0],uses);assert(!s.statuses.some(x=>x.type==='DOCILE_TEMPERAMENT'));assert.equal(s.callToArmsOfferCounts[0],1);
 assert(!legalCommandTemplates(s,0).some(c=>c.payload?.reroll));
}
{
 const s=createInitialState({matchId:'PANDA',seed:'panda',requireTurnChoice:true,coinWinner:1,cardDefinitions:cards,players:[{id:'p0',deckIds:['133','133']},{id:'p1',deckIds:['133']}]});
 assert.equal(s.coinFlip.winner,0);assert.deepEqual(s.coinFlip.panda.counts,[2,1]);
}
{
 let s=fixture(['135','119']);s=set(s,0,'135');s=set(s,0,'119',1);
 assert.equal(s.pendingPrompt.title,'Call to Arms');
 s=act(s,0,'ANSWER_PROMPT',{promptId:s.pendingPrompt.promptId,choice:s.pendingPrompt.options[0].value});
 assert(s.pendingPrompt.allowReroll);
 s=act(s,0,'ANSWER_PROMPT',{promptId:s.pendingPrompt.promptId,choice:'REROLL'});
 assert.equal(s.pendingPrompt.allowReroll,false);
 s=act(s,0,'ANSWER_PROMPT',{promptId:s.pendingPrompt.promptId,selectedIid:s.pendingPrompt.eligibleIids[0]});
 assert.equal(s.pendingPrompt,null);assert.equal(s.supportCompanyUses[0],0,'card-triggered call and its reroll remain free');
}
{
 let s=fixture(['132','32','20']);takeFromHandToBoard(s,0,'32',{z:0,r:2,c:0});
 s.moralePressure.morale[0]=100;
 s.statuses.push({type:'TIMED_PLAYER_STATUS',statusId:'marine',sourceIid:'opponent-source',sourceController:1,playerIndex:0,statusType:'SUPPORTER_EFFECTS_BLOCKED',activeFromTurn:1,remainingTargetTurns:1});
 const consolidate=legalCommandTemplates(s,0).find(c=>c.type==='CONSOLIDATE_CARD'&&c.payload.cardIid===s.players[0].hand.find(c=>c.id==='132').iid);assert(consolidate);
 s=act(s,0,consolidate.type,consolidate.payload);assert.equal(s.pendingPrompt.title,'Magic Steak');
 const kept=act(structuredClone(s),0,'ANSWER_PROMPT',{promptId:s.pendingPrompt.promptId,choice:'healOnly'});
 assert(kept.statuses.some(x=>x.statusId==='marine'));assert.equal(kept.moralePressure.morale[0],128);
 s=act(s,0,'ANSWER_PROMPT',{promptId:s.pendingPrompt.promptId,choice:s.pendingPrompt.options[0].value});
 assert(!s.statuses.some(x=>x.statusId==='marine'));assert.equal(s.moralePressure.morale[0],128);
}
{
 let s=fixture(['18'],['09']);const infantry=takeFromHandToBoard(s,1,'09',{z:0,r:0,c:0});
 s=set(s,0,'18');assert.equal(isEffectSourceSuppressed(s,s.board[0][0][0]),true,'Marines suppress an existing passive immediately');
 s=act(s,0,'END_TURN');assert.equal(isEffectSourceSuppressed(s,s.board[0][0][0]),true);
 s=act(s,1,'END_TURN');assert.equal(isEffectSourceSuppressed(s,s.board[0][0][0]),false);
}
{
 let s=createFourPlayerState({matchId:'NEW-CARDS-FOUR',seed:'four',handSize:6,cardDefinitions:cards,players:[0,1,2,3].map(i=>({id:'p'+i,kind:'human',deckIds:['135','139','133','32']}))});
 const actSeat=(seat,cmd)=>{const r=reduceFourPlayerCommand(s,command(s,'p'+seat,++seq,cmd.type,cmd.payload),{playerId:'p'+seat});assert.equal(r.ok,true,JSON.stringify(r.rejection));s=r.state;};
 let view=projectFourPlayerState(s,'p1');let shiba=view.state.players[0].hand.find(c=>c.id==='135');
 actSeat(1,{type:'SET_CARD',payload:{cardIid:shiba.iid,destination:{z:0,r:2,c:0}}});
 assert(projectFourPlayerState(s,'p1').legalCommands.some(c=>c.payload?.reroll));
 assert(!projectFourPlayerState(s,'p0').legalCommands.some(c=>c.payload?.reroll),'another ally cannot spend this seat’s reroll');
 const reroll=projectFourPlayerState(s,'p1').legalCommands.find(c=>c.payload?.reroll);actSeat(1,reroll);
 assert.equal(s.fourPlayer.seats[1].counters.callToArmsOfferCounts,1);assert.equal(s.fourPlayer.seats[0].counters.callToArmsOfferCounts,0);
}
{
 const s=createFourPlayerState({matchId:'PANDA-TIE',seed:'tie',requireTurnChoice:true,coinWinner:0,cardDefinitions:cards,players:[
   {id:'a',deckIds:['133']},{id:'b',deckIds:['133']},{id:'c',deckIds:['32']},{id:'boss',deckIds:['133','133']}
 ]});
 assert.deepEqual(s.coinFlip.panda.counts,[2,2]);assert.equal(s.coinFlip.winner,0,'equal team totals restore the normal coin winner');
}
{
 const s=fixture(['32']);s.extraSupportersThisTurn[0]=3;
 s.statuses.push({type:'MAJA_EXTRA_SUPPORTERS',sourceIid:'maja',playerIndex:0,extraSupports:2,remainingOwnerTurns:1});
 clearChosenStatus(s,clearableStatusChoices(s).find(x=>x.sourceIid==='maja'));
 assert.equal(s.extraSupportersThisTurn[0],1,'Tanaka removes the chosen bonus without removing other placement bonuses');
}
{
 let s=fixture(['135']);s.supportCompanyUses[0]=1;s=set(s,0,'135');
 const before=s.moralePressure.morale[0];
 const reroll=legalCommandTemplates(s,0).find(c=>c.type==='SUPPORT_COMPANY'&&c.payload.ability==='desperate'&&c.payload.reroll);assert(reroll,'Desperate Reinforcement accepts Docile Temperament');
 s=act(s,0,reroll.type,reroll.payload);assert.equal(s.moralePressure.morale[0],before);assert.equal(s.supportCompanyUses[0],1);
 const pick=legalCommandTemplates(s,0).find(c=>c.type==='SUPPORT_COMPANY'&&c.payload.ability==='desperate'&&!c.payload.reroll);assert(pick);
 s=act(s,0,pick.type,pick.payload);assert(s.moralePressure.morale[0]<before);assert.equal(s.supportCompanyUses[0],2);
}


{
 let s=fixture(['132','32']);takeFromHandToBoard(s,0,'32',{z:0,r:2,c:0});s.moralePressure.morale[0]=100;
 const move=legalCommandTemplates(s,0).find(c=>c.type==='CONSOLIDATE_CARD'&&c.payload.cardIid===s.players[0].hand.find(x=>x.id==='132').iid);assert(move);
 s=act(s,0,move.type,move.payload);assert.equal(s.pendingPrompt,null);assert.equal(s.moralePressure.morale[0],128,'Tanaka heals with no status to clear');
}
{
 let s=set(fixture(['140'],['32','33','34','35','36']),0,'140');
 const hand=s.players[1].hand.map(c=>c.iid);
 s=act(s,0,'END_TURN');
 assert(s.statuses.some(x=>x.type==='POOP_THROW'&&x.playerIndex===1&&x.activeFromTurn===s.turn));
 const shuffled=s.players[1].hand.map(c=>c.iid);
 assert.notDeepEqual(shuffled,hand);
 assert.deepEqual(shuffled.sort(),hand.sort());
 s=act(s,1,'END_TURN');
 assert(!s.statuses.some(x=>x.type==='POOP_THROW'));
}
for(const hidden of [false,true]){
 let s=fixture(['141','32'],['16']);
 const victim=takeFromHandToBoard(s,0,'32',{z:0,r:2,c:1});
 const guard=s.players[0].hand[0].iid;
 s=act(s,0,'SET_CARD',{cardIid:guard,destination:{z:1,r:2,c:0},faceDown:hidden});
 s=act(s,0,'END_TURN');
 s=set(s,1,'16');
 s=act(s,1,'ANSWER_PROMPT',{promptId:s.pendingPrompt.promptId,selectedIid:victim.iid});
 assert.equal(s.board[0][2][1]?.iid,victim.iid);
 assert.equal(s.board[1][2][0],null);
 assert(s.players[0].discard.some(c=>c.iid===guard));
}
for(const hidden of [false,true]){
 let s=fixture(['141','32'],['142']);
 const victim=takeFromHandToBoard(s,0,'32',{z:0,r:2,c:1});
 s=act(s,0,'SET_CARD',{cardIid:s.players[0].hand[0].iid,destination:{z:0,r:2,c:0},faceDown:hidden});
 const guard=s.board[0][2][0];
 assert(guard.counters?.umbrellaReady);
 const copy=structuredClone(s);
 const umbrella=clearableStatusChoices(copy,0).find(o=>o.cardStatus==='MOBILE_UMBRELLA');
 assert(umbrella);
 assert.equal(clearableStatusChoices(copy,1).some(o=>o.cardStatus==='MOBILE_UMBRELLA'),!hidden);
 clearChosenStatus(copy,umbrella);
 assert.equal(copy.board[0][2][0].counters.umbrellaReady,0);
 assert.equal(copy.board[0][2][0].faceDown,hidden);
 s=act(s,0,'END_TURN');
 s=set(s,1,'142');
 assert(!s.pendingPrompt.eligibleIids.includes(s.board[0][0][0].iid));
 const link=reduceCommand(s,command(s,'p1',++seq,'ANSWER_PROMPT',{promptId:s.pendingPrompt.promptId,selectedIid:victim.iid}),{playerIndex:1});
 assert.equal(link.ok,true);
 assert.deepEqual(link.events.filter(e=>e.type==='PARASITE_OVERLAY').map(e=>e.cardIid),[guard.iid]);
 assert.equal(link.state.board[0][2][0].currentFate,guard.currentFate);
 s=link.state;
 assert.equal(s.board[0][0][0].counters.parasiteTarget,guard.iid);
 assert.equal(s.board[0][2][0].counters.umbrellaReady,0);
 s=act(s,1,'END_TURN');
 s=act(s,0,'END_TURN');
 assert.equal(s.board[0][0][0].currentFate,2);
 assert.equal(s.board[0][2][0].currentFate,0);
 s=act(s,1,'END_TURN');
 const empty=reduceCommand(s,command(s,'p0',++seq,'END_TURN',{}),{playerIndex:0});
 assert.equal(empty.ok,true);
 s=empty.state;
 assert.equal(s.board[0][0][0].currentFate,2);
 assert.equal(s.board[0][2][0].currentFate,0);
 assert.equal(empty.events.filter(e=>e.type==='PARASITE_OVERLAY').length,2);
 s.board[0][2][0]=null;
 s=act(s,1,'END_TURN');
 assert(!s.board[0][0][0].counters.parasiteTarget);
}
{
 let s=createFourPlayerState({matchId:'POOP-FOUR',seed:'four',handSize:6,cardDefinitions:cards,players:[0,1,2,3].map(i=>({id:'p'+i,kind:'human',deckIds:['140','32','33','34','35','36']}))});
 const actSeat=(seat,type,payload={})=>{
   const r=reduceFourPlayerCommand(s,command(s,'p'+seat,++seq,type,payload),{playerId:'p'+seat});
   assert.equal(r.ok,true,JSON.stringify(r.rejection));s=r.state;
 };
 const hands=()=>[0,1,2].map(i=>projectFourPlayerState(s,'p'+i).state.players[0].hand.map(c=>c.iid));
 const before=hands();
 for(const seat of [0,1,2])actSeat(seat,'END_TURN');
 const cardIid=projectFourPlayerState(s,'p3').state.players[1].hand.find(c=>c.id==='140').iid;
 actSeat(3,'SET_CARD',{cardIid,destination:{z:0,r:0,c:0}});
 actSeat(3,'END_TURN');
 hands().forEach((hand,i)=>{
   assert.notDeepEqual(hand,before[i]);
   assert.deepEqual(hand.sort(),before[i].sort());
   assert(projectFourPlayerState(s,'p'+i).state.statuses.some(x=>x.type==='POOP_THROW' && x.activeFromTurn===s.turn));
 });
}
for(const targetSeat of [0,1,2]){
 const guardSeat=(targetSeat+1)%3;
 let s=createFourPlayerState({matchId:'umbrella-team',seed:'four',handSize:6,cardDefinitions:cards,
   players:[0,1,2,3].map(i=>({id:'p'+i,kind:'human',deckIds:['141','142','32','33','34','35']}))});
 function play(seat,type,payload={}){
   const r=reduceFourPlayerCommand(s,command(s,'p'+seat,++seq,type,payload),{playerId:'p'+seat});
   assert(r.ok,JSON.stringify(r.rejection));s=r.state;
 }
 function deploy(seat,id,c){
   const cardIid=projectFourPlayerState(s,'p'+seat).state.players[seat===3?1:0].hand.find(card=>card.id===id).iid;
   play(seat,'SET_CARD',{cardIid,destination:{z:0,r:seat===3?0:2,c},faceDown:id==='141'});
   return cardIid;
 }
 const guard=deploy(guardSeat,'141',0),victim=deploy(targetSeat,'32',1);
 for(const seat of [0,1,2])play(seat,'END_TURN');
 deploy(3,'142',0);
 play(3,'ANSWER_PROMPT',{promptId:s.pendingPrompt.promptId,selectedIid:victim});
 assert.equal(s.board[0][0][0].counters.parasiteTarget,guard);
 assert.equal(s.board[0][2][0].counters.umbrellaReady,0);
}
console.log('Shield Wall and Yachimata rule regressions passed.');
