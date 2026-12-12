import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createInitialState} from '../shared/engine/index.mjs';
import {landscapeChangeBlockReason,replaceLandscapeState,recordLandscapeRuleEvent} from '../shared/engine/landscapes/runtime.mjs';
const state=createInitialState({matchId:'history',seed:'history',landscapeId:'igb1',cardDefinitions:[],players:[{id:'a',deckIds:[]},{id:'b',deckIds:[]}]});
for(const turn of [15,16,19,20,21]){state.turn=turn;assert.equal(!!landscapeChangeBlockReason(state,'igb24'),turn>=16&&turn<=20);}
recordLandscapeRuleEvent(state,{type:'CARD_CONSOLIDATED',playerIndex:0});
replaceLandscapeState(state,'igb2');assert.deepEqual(state.landscapeState.consolidations,[1,0]);
replaceLandscapeState(state,'igb1');recordLandscapeRuleEvent(state,{type:'CARD_CONSOLIDATED',playerIndex:1});
replaceLandscapeState(state,'igb2');assert.deepEqual(state.landscapeState.consolidations,[1,1]);
const helpers=fs.readFileSync('src/scripts/00-structural-helpers.js','utf8');
const ctx=vm.createContext({G:{turn:15,landscapeId:'igb1',_landscapeState:{resolvedTurns:{}}},getCurrentLandscape:()=>null,getLandscapeState:()=>({resolvedTurns:{}})});
vm.runInContext(helpers.slice(helpers.indexOf('const FELICYTA_TIMED_LANDSCAPE_TURNS'),helpers.indexOf('function showFelicitaLandscapeChangeBlockedBanner')),ctx);
for(const turn of [15,16,19,20,21]){ctx.G.turn=turn;assert.equal(!!ctx.getFelicitaLandscapeChangeBlockReason('igb24'),turn>=16&&turn<=20);}
let actions,closed=0,chosen=0;
Object.assign(ctx,{LANDSCAPES:{igb24:{name:'Dawn'},igb1:{name:'Plain'},igb2:{name:'ALPINE'}},escapeHtml:String,document:{querySelectorAll:()=>[]},closeModal:()=>closed++,showModal:(_t,_b,a)=>actions=a,showFelicitaLandscapeChangeBlockedBanner:()=>{},window:{}});
const rendering=fs.readFileSync('src/scripts/06-rendering-and-helpers.js','utf8');
vm.runInContext(rendering.slice(rendering.indexOf('function showLandscapeChoiceModal('),rendering.indexOf('window.showLandscapeChoiceModal =')),ctx);
ctx.G.turn=16;ctx.G.landscapeId='igb3';const prompt={sourceCard:{id:'111'}};
ctx.showLandscapeChoiceModal(0,()=>chosen++,prompt);
actions.find(a=>a.label==='Choose Landscape 24').action();assert.equal(closed,0);assert.equal(chosen,0);assert.notEqual(prompt.committed,true);
actions.find(a=>a.label==='Choose Landscape 1').action();assert.equal(closed,1);assert.equal(chosen,1);
console.log('Landscape history, entry boundaries and blocked picker regression passed');
