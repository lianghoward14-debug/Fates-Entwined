import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createInitialState} from '../../shared/engine/state.mjs';
import {reduceCommand} from '../../shared/engine/reducer.mjs';
import {legalCommandTemplates} from '../../shared/engine/legal-commands.mjs';
import {command} from './test-helpers.mjs';

const definitions=[{id:'93',name:'Youth',type:'Supporter',fate:1,cost:0},{id:'31',name:'Target',type:'Supporter',fate:5,cost:0}];
let state=createInitialState({matchId:'snowball-batch',seed:'snowball',handSize:9,cardDefinitions:definitions,
 players:[{id:'p0',deckIds:['93','93']},{id:'p1',deckIds:['31']}]});
state.board[0][2][0]=state.players[0].hand.shift();state.board[1][2][0]=state.players[0].hand.shift();
const target=state.players[1].hand.shift();state.board[2][0][0]=target;
let picker,sequence=0;const sent=[],rejections=[],queue=[];
const session={view:{state,playerIndex:0,revision:state.revision}};
const context={phase7CurrentUiSession:session,console,
 gameState:()=>state,closeModal(){},toast:m=>{throw Error(m);},
 phase7CurrentCommands:()=>legalCommandTemplates(state,0),
 phase7FindBoardCard:iid=>{const card=state.board.flat(2).find(c=>c?.iid===iid);return card?{card}:null;},
 setTimeout:fn=>{queue.push(fn);},
 window:{showBoardTargetPicker:(options,confirm)=>{
  assert.equal(options.onlineClientOwnedChoice,true,'Batch selection must bypass retired PICK_ZONE transport');
  picker={options,confirm};
 }},
 phase7SubmitCommand:async(candidate,options)=>{
  if(candidate.type==='ACTIVATE_EFFECT')assert.equal(options?.manualActivationIntent,true);
  const result=reduceCommand(state,command(state,'p0',++sequence,candidate.type,candidate.payload),{playerId:'p0'});
  sent.push(candidate.type);if(!result.ok){rejections.push(result.rejection);return false;}
  state=result.state;session.view={state,playerIndex:0,revision:state.revision};return true;
 }
};
const source=fs.readFileSync('src/scripts/18-online-rooms.js','utf8');
vm.createContext(context);
vm.runInContext(source.slice(source.indexOf('  let phase7MassSnowball = null;'),source.indexOf('  function phase7ChooseCommand(')),context);
context.phase7SyncInteractionUi=()=>context.phase7AdvanceMassSnowball();
context.phase7BeginMassSnowball();
assert.equal(picker.options.entries.length,1);
picker.confirm([picker.options.entries[0]]);
for(let n=0;n<20;n++){
 await Promise.resolve();while(queue.length)queue.shift()();
}
assert.deepEqual(rejections,[]);
assert.deepEqual(sent,['ACTIVATE_EFFECT','ANSWER_PROMPT','ACTIVATE_EFFECT','ANSWER_PROMPT']);
assert.equal(state.board[2][0][0].currentFate,3);
assert.equal(state.pendingPrompt,null);
console.log('PASS: Mass Snowball target selection bypasses legacy transport and resolves both server activations against one target');
