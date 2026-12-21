import assert from 'node:assert/strict';
import {createInitialState,reduceCommand} from '../../shared/engine/index.mjs';
import {createFourPlayerState,reduceFourPlayerCommand} from '../../shared/engine/four-player.mjs';
import {playerForSeat} from '../../shared/engine/four-player-seats.mjs';
const cardDefinitions=[{id:'plain',name:'Plain',type:'Supporter',fate:1,cost:0}];
for(const four of [false,true]){
 let state=(four?createFourPlayerState:createInitialState)({matchId:'draw-check-'+four,seed:'draw',gameSettings:{healthPressureSeals:true},cardDefinitions,players:Array.from({length:four?4:2},(_,i)=>({id:'p'+i,kind:'human',deckIds:Array(40).fill('plain')}))});
 state.baseHandLimit=30; // Isolate draw alternation from forced discard prompts.
 const lengths=[];let serial=0;
 for(let cycle=0;cycle<6;cycle++){
  const side=state.activePlayer;
  state.moralePressure.morale=[80,four?160:80];
  const seats=four?(side===0?[0,1,2]:[3]):[side];
  for(const seat of seats){const cmd={matchId:state.matchId,expectedRevision:state.revision,commandId:'end-'+serial++,type:'END_TURN',payload:{}};const result=four?reduceFourPlayerCommand(state,cmd,{playerId:'p'+seat}):reduceCommand(state,cmd,{playerIndex:side});assert(result.ok,JSON.stringify(result.rejection));state=result.state;}
  lengths.push(four?[0,1,2,3].map(i=>playerForSeat(state,i).hand.length+playerForSeat(state,i).discard.length):state.players.map(p=>p.hand.length+p.discard.length));
 }
 if(four){assert.deepEqual(lengths,[[6,6,6,11],[7,7,7,11],[7,7,7,11],[7,7,7,11],[7,7,7,13],[8,8,8,13]]);}else assert.deepEqual(lengths,[[6,7],[7,7],[7,7],[7,7],[7,8],[8,8]]);
 console.log('PASS: '+(four?'Headmaster: all allied seats and boss':'Normal multiplayer')+' alternate draw/skip/draw at 40% Morale.');
}
