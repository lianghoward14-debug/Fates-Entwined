import {multiplayerEligibleLandscapeIds} from '../../shared/engine/landscapes/registry.mjs';
// Fast picker sweep plus end-to-end regressions. Run with node, no server required.
import assert from 'node:assert/strict';
import catalog from '../fate-card-catalog.js';
import {createInitialState, legalCommandTemplates, multiplayerEligibleCardIds, reduceCommand} from '../../shared/engine/index.mjs';
import {projectStateForPlayer,projectStateForSpectator} from '../../shared/engine/projections.mjs';
import {cardRule} from '../../shared/engine/cards/registry.mjs';
import {eligibleBoardTargets,eligibleCardTargets,eligibleDestinations} from '../../shared/engine/prompts.mjs';
import {applyOperation} from '../../shared/engine/operations.mjs';
import {effectiveFate,isEffectSourceSuppressed} from '../../shared/engine/modifiers.mjs';
import {findBoardCard} from '../../shared/engine/selectors.mjs';
import {command,takeFromHandToBoard} from './test-helpers.mjs';

const definitions=catalog.getCardCatalog().cards;
const active=multiplayerEligibleCardIds().map(String);
function setup(left,right,handSize=12,landscapeId){
  return createInitialState({matchId:'matrix',seed:'matrix',landscapeId,cardDefinitions:definitions,handSize,
    players:[{id:'p0',deckIds:left},{id:'p1',deckIds:right}]});
}
const place=(s,side,id,z=0,c=0,r=side===0?2:0)=>takeFromHandToBoard(s,side,id,{z,r,c});
const op=(state,operation)=>applyOperation({state,events:[],ruleEvents:[]},operation);
function step(state,type,payload={},side=state.activePlayer){
  const id='p'+side;
  const result=reduceCommand(state,command(state,id,state.revision+1,type,payload),{playerId:id});
  assert.equal(result.ok,true,type+' '+JSON.stringify(result.rejection));
  return result.state;
}
const activate=(s,source)=>step(s,'ACTIVATE_EFFECT',{sourceIid:source.iid,userActivated:true});
const answer=(s,payload)=>step(s,'ANSWER_PROMPT',{promptId:s.pendingPrompt.promptId,...payload},s.pendingPrompt.playerIndex);
const moves=(s,card)=>legalCommandTemplates(s,0).filter(t=>t.type==='MOVE_CARD' && t.payload.cardIid===card.iid);
const frame=(s,source)=>({sourceIid:source.iid,controller:source.controller,locals:{},instructionIndex:0,
  program:cardRule(source.id,s).program});
const targets=(s,source)=>{
  const f=frame(s,source);
  return eligibleBoardTargets(s,f,f.program[0].filter);
};

// Replay real first-step selectors on adjacent contested squares. Reuse compact
// card instances for the read-only sweep instead of cloning a match per query.
// The expectations below are independent of the runtime filters.
const start=performance.now();
const attackers=['03','05','14','16','30','31','39','52','93','120','123','142','54'];
const counters=new Set(['36','86','103','121','134','bh01']);
let checks=0,allowed=0;
const landscapes=process.argv.includes('--landscapes')?multiplayerEligibleLandscapeIds():['igb1'];
for(const landscapeId of landscapes)for(const side of [0,1]){
  const s=setup(active,active,0,landscapeId);
  assert.equal(s.landscapeId,landscapeId);
  const pool=s.players.map(p=>new Map([...p.deck,...p.hand].map(card=>[card.id,card])));
  for(const p of s.players){p.hand=[];p.deck=[];}
  // Enough discardable cards to pay the additional Berkeley cost.
  s.players[side].hand=['06','07'].map(id=>({...pool[side].get(id),iid:'cost'+id}));
  const other=1-side;
  for(const id of attackers){
    const source=pool[side].get(id);
    s.board[0][1][0]=source;
    for(const targetId of active){
      for(const mode of ['normal','custard','makenna','immutable','trapped','immobile','suppressed','friendly','friendlyProtected']){
        const friendly=mode.startsWith('friendly');
        const owner=friendly?side:other;
        const card={...pool[owner].get(targetId),iid:'target',statuses:[]};
        s.board[0][1][1]=card;
        s.statuses=mode==='custard'?[{type:'PAMPERED_KITTY',playerIndex:owner,remainingOwnerTurns:1}]:[];
        s.geometry.squareStatuses=mode==='trapped'?[{type:'FIELD_LEAVE_LOCKED',blockedPlayer:owner,z:0,r:1,c:1}]:[];
        if(mode==='makenna'||mode==='friendlyProtected')card.statuses.push('IMMUNE_TO_OPPONENT_EFFECTS');
        if(mode==='immutable')card.statuses.push('EFFECT_IMMUTABLE');
        if(mode==='immobile')card.statuses.push('CANNOT_MOVE');
        if(mode==='suppressed')card.statuses.push('EFFECTS_SUPPRESSED');
        const protectedCard=targetId==='124'||mode==='custard'||mode==='makenna';
        let expected=targetId!=='76' && mode!=='immutable' && (friendly||!protectedCard);
        if(['14','16','30','39','52','93','123'].includes(id) && friendly) expected=false;
        if(['14','16'].includes(id) && card.type!=='Supporter') expected=false;
        if(id==='120' && !counters.has(targetId)) expected=false;
        if(id==='54' && !friendly) expected=false;
        if(mode==='trapped' && ['14','16','30','39'].includes(id)) expected=false;
        if(mode==='immobile' && ['39','54'].includes(id)) expected=false;
        const actual=targets(s,source).includes(card.iid);
        assert.equal(actual,expected,[landscapeId,side,id,targetId,mode].join('/'));
        checks++;
        if(actual)allowed++;
      }
    }
  }
}
console.log({checks,landscapes:landscapes.length,allowed,excluded:checks-allowed,targets:active.length,ms:Math.round(performance.now()-start)});

// Custard protects the current turn only. Exercise an opposing operation in
// that window, then play Juan normally as the next player.
{
  let s=setup(['128','bh01','124','76'],['39','10']);
  const cat=place(s,0,'128',1);
  const voyager=place(s,0,'bh01');
  const pony=place(s,0,'124',0,1);
  place(s,0,'76',0,2);
  const juan=place(s,1,'39',1);
  place(s,1,'10');
  const fate=voyager.currentFate;
  const entry=()=>findBoardCard(s,voyager.iid);
  assert.equal(effectiveFate(s,entry()),fate-3);
  s=activate(s,cat);
  assert.equal(effectiveFate(s,entry()),fate);
  assert.deepEqual(targets(s,juan),[]);
  const move={type:'MOVE_CARD',sourceIid:juan.iid,sourceController:1,cardIid:voyager.iid,destination:{z:1,r:1,c:0}};
  assert.throws(()=>op(s,move),{code:'TARGET_IMMUNE'});
  assert.equal(entry().z,0);
  s=step(s,'END_TURN');
  assert.equal(effectiveFate(s,entry()),fate-3);
  s=activate(s,juan);
  assert(s.pendingPrompt.eligibleIids.includes(voyager.iid));
  assert(!s.pendingPrompt.eligibleIids.includes(pony.iid));
  s=answer(s,{selectedIid:voyager.iid});
  s=answer(s,{destination:move.destination});
  assert.equal(entry().z,1);
  assert.equal(entry().card.currentFate,fate+1);
  assert.equal(entry().card.counters.braveHorizonsCounters,1);
}

// Zoe must block both halves of Wolf Creek swaps and voluntary departures,
// and must stop binding a card as soon as it gains protection.
{
  let s=setup(['bh01','54','05','128'],['04']);
  const voyager=place(s,0,'bh01');
  const wolf=place(s,0,'54',0,1);
  const peer=place(s,0,'05',0,2);
  const cat=place(s,0,'128',1);
  const zoe=place(s,1,'04');
  const square={z:0,r:2,c:0};
  op(s,{type:'CREATE_SQUARE_STATUS',sourceIid:zoe.iid,sourceController:1,
    destination:square,statusType:'FIELD_LEAVE_LOCKED',blockedPlayer:0});
  const swap=()=>eligibleDestinations(s,{...frame(s,wolf),sourceIid:peer.iid},
    {ownSide:true,openOrControlled:true}).some(d=>d.z===0 && d.r===2 && d.c===0);
  const manual=()=>legalCommandTemplates(s,0).some(t=>t.type==='DISCARD_CARD' && t.payload.targetIid===voyager.iid);
  assert(!swap() && !manual() && !moves(s,voyager).length);
  s=activate(s,cat);
  assert(swap() && manual() && moves(s,voyager).length);
  s=step(s,'MOVE_CARD',{cardIid:voyager.iid,destination:{z:1,r:2,c:1}});
  const moved=findBoardCard(s,voyager.iid).card;
  assert.equal(moved.counters.braveHorizonsCounters,1);
  assert.equal(moved.currentFate,voyager.currentFate+1);
  assert(!moves(s,voyager).length);
}
{
  const s=setup(['bh01'],['39']);
  const voyager=place(s,0,'bh01'), juan=place(s,1,'39');
  voyager.statuses.push('HAUNTED_NO_EFFECTS');
  assert(isEffectSourceSuppressed(s,voyager));
  assert(!moves(s,voyager).length);
  op(s,{type:'MOVE_CARD',sourceIid:juan.iid,sourceController:1,cardIid:voyager.iid,destination:{z:0,r:1,c:0}});
  assert(!voyager.counters.braveHorizonsCounters);
  assert.equal(voyager.currentFate,voyager.baseFate);
}

// Maria selects a legal copy. Protected copies cannot cancel the other losses.
{
  const s=setup(['61'],['35','35','35','124']);
  const maria=place(s,0,'61');
  const protectedCopy=place(s,1,'35');
  protectedCopy.statuses.push('IMMUNE_TO_OPPONENT_EFFECTS');
  const ordinary=place(s,1,'35',1);
  const hand=s.players[1].hand.find(c=>c.id==='35');
  const f={...frame(s,maria),instructionIndex:1};
  assert.deepEqual(eligibleCardTargets(s,f,f.program[1].filter),[hand.iid]);
  op(s,{type:'MASS_MODIFY_MATCHING_CARD',sourceIid:maria.iid,sourceController:0,
    selectedIid:hand.iid,targetPlayerIndex:1,amount:-9});
  assert.equal(ordinary.currentFate,ordinary.baseFate-9);
  assert.equal(hand.currentFate,hand.baseFate-9);
  assert.equal(protectedCopy.currentFate,protectedCopy.baseFate);
}
console.log('PASS Custard, Juan Carlos, Dylan, Zoe, Wolf Creek, Voyager, haunting and Maria');

// Passive entry uses a different reaction path from activated effects.
for(const protectedTurn of [false,true]){
  let s=setup(['128','53'],['79']);
  const cat=place(s,0,'128');
  if(protectedTurn)s=activate(s,cat);
  const thug=s.players[0].hand.find(c=>c.id==='53');
  s=step(s,'SET_CARD',{cardIid:thug.iid,destination:{z:0,r:2,c:1}});
  if(protectedTurn) assert.equal(s.pendingPrompt,null);
  else assert(s.pendingPrompt.options.some(o=>o.kind==='HAVANO'));
}
for(const protectedSource of [false,true]){
  let s=setup(['39'],['56','67','05']);
  const juan=place(s,0,'39');
  place(s,1,'56');
  place(s,1,'67',0,1);
  place(s,1,'05',0,2);
  if(protectedSource)juan.statuses.push('IMMUNE_TO_OPPONENT_EFFECTS');
  s=activate(s,juan);
  if(protectedSource) assert.equal(s.pendingPrompt.type,'BOARD_TARGET');
  else assert.deepEqual(s.pendingPrompt.options.map(o=>o.kind).sort(),['LYDIA','SECULES']);
}

// Test the real copy picker, not a source with a fabricated copied id.
for(const id of ['36','86','103','134','bh01']){
  let s=setup(['bh05','05',id],['05']);
  const tribute=place(s,0,'05');
  const taylor=s.players[0].hand.find(c=>c.id==='bh05');
  s=step(s,'CONSOLIDATE_CARD',{cardIid:taylor.iid,tributeIids:[tribute.iid],destination:{z:0,r:2,c:0}});
  const selected=s.pendingPrompt.eligibleCards.find(c=>c.id===id);
  assert(selected,'Taylor should be able to copy '+id);
  s=answer(s,{selectedIid:selected.iid});
  const copy=()=>findBoardCard(s,taylor.iid).card;
  const canSpend=()=>legalCommandTemplates(s,0).some(t=>t.type==='ACTIVATE_EFFECT' && t.payload.sourceIid===taylor.iid);
  const key=cardRule(id,s).counterResourceKey;
  assert.equal(copy().counters.copiedPassiveId,id);
  assert(!s.pendingPrompt && !canSpend() && !copy().counters[key]);
  if(id==='bh01'){
    s=step(s,'MOVE_CARD',moves(s,copy())[0].payload);
    assert.equal(copy().counters[key],1);
    assert(!moves(s,copy()).length);
  }
  if(id==='86')s.successfulWhenSetHistory=[{cardId:'05',sourceType:'Supporter',controller:0}];
  copy().counters[key]=id==='36'?1:2;
  assert(canSpend(),id+' paid activation missing');
  s=activate(s,copy());
  if(['86','103'].includes(id)) s=answer(s,{selectedIid:taylor.iid});
  assert.equal(copy().counters[key],0);
}

// The cost must be payable, even if the full hand count would be sufficient.
{
  const s=setup(['108','05','76'],['62','138']);
  const sofia=place(s,0,'108'), berkeley=place(s,1,'62',0,1,2), mikan=place(s,1,'138');
  op(s,{type:'CREATE_TOKENS',tokenKind:'PARAKEET',count:1,sourceIid:mikan.iid,playerIndex:0});
  assert(!legalCommandTemplates(s,0).some(t=>t.type==='DISCARD_CARD' && t.payload.targetIid===berkeley.iid));
  op(s,{type:'COPY_ORIGINAL_DECK',playerIndex:0,sourceController:0,sourceIid:sofia.iid});
  assert.deepEqual(s.players[0].hand.map(c=>c.id).sort(),['76','parakeettoken']);
  assert.deepEqual(s.players[0].discard.map(c=>c.id),['05']);
  assert.deepEqual(s.players[0].deck.map(c=>c.id).sort(),['138','62']);
}
{
  const s=setup(['52'],['76','05']);
  const vigilantes=place(s,0,'52');
  vigilantes.faceDown=true;
  const alpine=place(s,1,'76');
  assert.throws(()=>op(s,{type:'CREATE_CARD_MARK',sourceIid:vigilantes.iid,
    sourceController:0,targetIid:alpine.iid}),{code:'TARGET_IMMUNE'});
  const offered=()=>legalCommandTemplates(s,0).some(t=>t.type==='ACTIVATE_EFFECT' && t.payload.sourceIid===vigilantes.iid);
  assert(!offered());
  place(s,1,'05',0,1);
  assert(offered());
}

// Two Berkeley targets share one budget. Discard the affordable one and
// the ordinary adjacent Supporter, gaining Fate only for those departures.
{
  let s=setup(['14','05','06','76','05','05','05','05'],['62','62','05']);
  const alondra=s.players[0].hand.find(c=>c.id==='14');
  const tributeIids=[0,1,2,3].map(c=>place(s,0,'05',Math.floor(c/3),c%3).iid);
  place(s,1,'62',0,0,1);
  place(s,1,'62',0,1,1);
  place(s,1,'05',0,2,1);
  s=step(s,'CONSOLIDATE_CARD',{cardIid:alondra.iid,tributeIids,destination:{z:0,r:2,c:1}});
  assert.equal(s.pendingPrompt.eligibleIids.length,2);
  s=answer(s,{selectedIids:s.pendingPrompt.eligibleIids});
  assert.equal(s.pendingPrompt,null);
  assert.equal(findBoardCard(s,alondra.iid).card.currentFate,alondra.baseFate+6);
  assert.deepEqual(s.players[1].discard.map(c=>c.id).sort(),['05','62']);
  assert.deepEqual(s.players[0].hand.map(c=>c.id),['76']);
}

// A public extra row must not leak concealed actions to either observer.
{
  let s=setup(['117','43'],['54']);
  const saboteur=s.players[0].hand.find(c=>c.id==='117');
  s=step(s,'SET_CARD',{cardIid:saboteur.iid,destination:{z:0,r:2,c:0}});
  assert(s.saboteurVeil);
  const mark=place(s,0,'43',0,1);
  op(s,{type:'ADD_SAFE_SQUARE',sourceIid:mark.iid,playerIndex:0,zone:0});
  const own=place(s,1,'54',0,0,3);
  const view=projectStateForPlayer(s,1);
  assert.equal(view.board[0][3][0].iid,own.iid);
  assert.equal(view.board[0][2][1],null);
  assert.equal(projectStateForSpectator(s).board[0][3][0],null);
}
console.log('PASS Taylor counter copies, Berkeley, Parakeet, Sofia, Vigilantes and Saboteur');
