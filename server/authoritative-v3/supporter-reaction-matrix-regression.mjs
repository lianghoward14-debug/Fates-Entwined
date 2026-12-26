import assert from 'node:assert/strict';
import catalog from '../fate-card-catalog.js';
import {createInitialState,legalCommandTemplates,reduceCommand,multiplayerEligibleCardIds,assertInvariants} from '../../shared/engine/index.mjs';
import {command,takeFromHandToBoard} from './test-helpers.mjs';
import {isEffectSourceSuppressed} from '../../shared/engine/modifiers.mjs';

const defs=catalog.getCardCatalog().cards;
const ids=new Set(multiplayerEligibleCardIds());
const supporters=defs.filter(c=>ids.has(c.id)&&c.type==='Supporter');
// These Supporters immediately affect the opposing side in this fixture.
// Conditional effects that require a later target choice have separate tests.
const immediate=new Set('16 18 26 47 50 52 53 64 65 71 72 97 114 118 129 140'.split(' '));
const failures=[];
let sets=0,blocked=0,reactions=0;
for(const {id} of supporters)for(const side of [0,1])for(const marine of [false,true])for(const havano of [false,true]){
  const key=[id,side,+marine,+havano].join('-');
  try{
    const other=1-side;
    const state=createInitialState({matchId:key,seed:'supporters',activePlayer:side,handSize:6,cardDefinitions:defs,
      players:[0,1].map(i=>({id:'p'+i,deckIds:[i===side?id:havano?'79':'32','32','32','32','32','32']}))});

    for(const i of [0,1])takeFromHandToBoard(state,i,'32',{z:0,r:i?0:2,c:0});
    const source=state.players[side].hand.find(c=>c.id===id);
    if(marine)state.statuses.push({type:'TIMED_PLAYER_STATUS',statusType:'SUPPORTER_EFFECTS_BLOCKED',
      playerIndex:side,activeFromTurn:state.turn,remainingTargetTurns:1});
    const set=legalCommandTemplates(state,side).find(c=>c.type==='SET_CARD'&&c.payload.cardIid===source.iid&&c.payload.destination.z===0);
    assert(set,'no legal set');
    const result=reduceCommand(state,command(state,'p'+side,1,set.type,set.payload),{playerIndex:side});
    assert(result.ok,JSON.stringify(result.rejection));
    sets++;
    const s=result.state;
    assertInvariants(s);
    const card=s.board.flat(2).find(c=>c?.iid===source.iid);
    const prompt=s.pendingPrompt;
    const option=prompt?.options?.find(o=>o.kind==='HAVANO');
    assert.equal(!!option,havano&&!marine&&immediate.has(id),'unexpected Havano availability');
    if(marine && id==='76')assert(card&&!isEffectSourceSuppressed(s,card),'ALPINE Infantry is immune');
    else if(marine){
      assert(card&&isEffectSourceSuppressed(s,card),"Marines failed to suppress");
      blocked++;
      assert(!option,'Havano offered on already blocked effect');
      assert(!prompt || prompt.sourceIid!==card.iid,'suppressed source still prompted');
    }
    if(option){
      assert(havano&&prompt.playerIndex===other,'wrong reaction owner');
      const response=reduceCommand(s,command(s,'p'+other,2,'ANSWER_PROMPT',{promptId:prompt.promptId,
        choice:option.modes[0],reactionIid:option.reactionIid}),{playerIndex:other});
      assert(response.ok,JSON.stringify(response.rejection));
      assertInvariants(response.state);
      assert(response.state.board.flat(2).find(c=>c?.iid===source.iid)?.statuses.includes('EFFECTS_SUPPRESSED'),'missing permanent suppression');

      reactions++;
    }
  }catch(e){failures.push([key,e.message.slice(0,120)])}
}
console.log({supporters:supporters.length,sets,blocked,reactions,failures:failures.length});
if(failures.length){console.log(failures.slice(0,16));process.exitCode=1}
