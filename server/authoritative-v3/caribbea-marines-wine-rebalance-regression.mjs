import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createInitialState, reduceCommand} from '../../shared/engine/index.mjs';
import {command} from './test-helpers.mjs';

const definitions = [
  {id:'65',name:'1st West Caribbea Marines',type:'Supporter',aff:'eventide',fate:1,cost:0,rarity:'circle'},
  {id:'08',name:'Fate Target',type:'Supporter',aff:'reality',fate:7,cost:0,rarity:'circle'}
];
let state = createInitialState({matchId:'caribbea-rebalance',seed:'caribbea-rebalance',handSize:99,
  cardDefinitions:definitions,players:[{id:'p0',deckIds:['65']},{id:'p1',deckIds:['08']}],
  gameSettings:{pressureCardReworks:true,healthPressureSeals:true}});
let sequence = 0;
const send = (playerId,type,payload={}) => reduceCommand(state,command(state,playerId,++sequence,type,payload),{playerId});

const marine = state.players[0].hand.find(card=>card.id === '65');
let result = send('p0','SET_CARD',{cardIid:marine.iid,destination:{z:0,r:2,c:0}});
assert.equal(result.ok,true,JSON.stringify(result.rejection));
state = result.state;
const moraleBefore = state.moralePressure.morale[1];
result = send('p0','END_TURN'); assert.equal(result.ok,true); state = result.state;
result = send('p1','END_TURN'); assert.equal(result.ok,true); state = result.state;
assert.equal(state.moralePressure.morale[1],moraleBefore-3,'Marines inflicts 3 Morale at controller turn start');
assert(result.events.some(event=>event.reason === 'WEST_CARIBBEA_MARINES' && event.amount === 3));

const reducer = fs.readFileSync(new URL('../../shared/engine/reducer.mjs',import.meta.url),'utf8');
const data = fs.readFileSync(new URL('../../src/scripts/01-data-and-state.js',import.meta.url),'utf8');
assert.match(reducer,/WINE_COUNTRY_GUERILLA[\s\S]{0,180}amount:-3|amount:-3[\s\S]{0,180}WINE_COUNTRY_GUERILLA/);
assert.match(data,/id:'70'[\s\S]{0,500}start of the turn by 3/);
assert.match(data,/id:'65'[\s\S]{0,300}inflict 3 Morale Damage/);
console.log('Caribbea Marines and Wine Country Guerilla rebalance regression passed.');
