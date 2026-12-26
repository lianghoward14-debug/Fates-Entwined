// Run from the workspace root with node server/tutorial-practice-test.mjs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {takeAction} from '../src/scripts/11-tutorial-practice.mjs';
import {practiceTable,zoneScore,calculateMoraleOutcome,offers} from '../src/scripts/11-tutorial-table.mjs';

const source=readFileSync(new URL('../src/scripts/01-data-and-state.js',import.meta.url),'utf8');
const start=source.indexOf('const CARDS = [');
const cards=runInNewContext(source.slice(start,source.indexOf('\n];',start)+3)+';CARDS');

for(const first of [0,1]){
  for(const destination of [0,1]){
    let state=practiceTable(cards);
    const actions=[];
    function play(sequence){
      for(const action of sequence.split(' ')){
        const next=takeAction(state,actions,action);
        assert.notEqual(typeof next,'string',`Step ${actions.length} (${action}): ${next}`);
        actions.push(action);
        state=next;
      }
    }
    function rejected(action){
      assert.equal(typeof takeAction(state,actions,action),'string',action);
    }
    assert.equal(state.maxTurns,24);
    play('zone-1 square-1-2-0 continue continue answer-2 hand-60 continue square-1-2-0 deck');
    rejected('pick-73');
    play('pick-09 hand-09 continue square-1-2-2');
    assert.equal(state.supportersSetThisTurn[0],2);
    play('end continue hand-11 continue');
    rejected('square-1-2-0');
    play('square-1-2-2 square-1-2-2');
    assert.equal(zoneScore(state,1,0),10);
    assert.equal(state.players[0].discard[0].id,'09');
    assert.equal(state.supportersSetThisTurn[0],0);

    play('continue hand-20 continue square-0-1-1 square-0-1-1 activate hand-47 continue square-1-2-1 end');
    assert.deepEqual(state.moralePressure.morale,[192,182]);
    play('continue continue hand-23 continue');
    assert.deepEqual(state.moralePressure.morale,[192,178]);

    play('square-1-2-'+first);
    rejected('square-1-2-'+first);
    rejected('square-1-2-2');
    play('square-1-2-'+(1-first));
    rejected('square-0-1-1');
    play('square-1-2-'+destination);
    assert.equal(state.board[1][2][destination].id,'23');
    assert.equal(state.board[1][2][1-destination],null);
    assert.deepEqual(state.players[0].discard.map(c=>c.id).sort(),['09','47','60']);
    assert.equal(state.moralePressure.morale[0],184);
    assert.equal(zoneScore(state,1,0),13);

    play('continue call');
    rejected('category-protect');
    play('category-bolster');
    assert.equal(offers(state).length,3);
    rejected('recruit-73');
    const deckSize=state.players[0].deck.length;
    play('recruit-05 hand-05 continue');
    assert.equal(state.players[0].deck.length,deckSize);
    assert.equal(state.supportCompanyUses[0],1);
    assert.equal(state.supportersSetThisTurn[0],0);

    const beforeMove=state,checkpoint=actions.length;
    play('square-0-2-0 square-0-2-0');
    assert.equal(calculateMoraleOutcome(state).zoneWins[0],1);
    state=beforeMove;
    actions.length=checkpoint;
    play('square-2-1-2 square-2-1-2');
    assert.equal(calculateMoraleOutcome(state).zoneWins[0],2);
    assert.equal(zoneScore(state,2,0),4);
  }
}
console.log('First Match passed both payment orders, both destinations, Morale, Call to Arms and final retries.');
