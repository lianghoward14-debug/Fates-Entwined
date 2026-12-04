const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const data=fs.readFileSync('src/scripts/01-data-and-state.js','utf8');
const core=fs.readFileSync('src/scripts/05-gameplay-core.js','utf8');
const ui=fs.readFileSync('src/scripts/06-rendering-and-helpers.js','utf8');
const ctx={window:{location:{search:''}},URLSearchParams,G:{},automaticBoardEffectsEnabled:()=>true,canUseManualCharacterEffect:()=>true};
vm.createContext(ctx);vm.runInContext(data.slice(0,data.indexOf('const CARDS =')),ctx);
let start=core.indexOf('function shouldShowManualCharacterEffectButton('),end=core.indexOf('\n}',start)+2;
vm.runInContext(core.slice(start,end),ctx);
assert(ctx.window.fateEffectRequiresManualActivationId('128'));
assert(ctx.shouldShowManualCharacterEffectButton({id:'128',type:'Improvisor'}));
const guard=ui.match(/bc.type==='Improvisor' && !([^\n]+?)\.includes\(String\(bc.id \|\| ''\)\)/);
assert(guard,'actual modal Improvisor guard exists');
assert(vm.runInNewContext(guard[1]+'.includes("128")'),'actual modal allows Custard');
const music=fs.readFileSync('src/scripts/08-audio-and-meta-ui.js','utf8');
const paths=fs.readFileSync('src/scripts/03-profile-and-progression.js','utf8');
start=music.indexOf('const GAME_AUDIO_FALLBACKS =');end=music.indexOf('};',start)+2;
vm.runInContext(music.slice(start,end),ctx);
start=music.indexOf('function getGameAudioSong(');end=music.indexOf('\n}',start)+2;
vm.runInContext(music.slice(start,end),ctx);
start=paths.indexOf('const SET_VOICELINE_PATH =');end=paths.indexOf('};',start)+2;
vm.runInContext('const SET_VOICELINE_EXTENSIONS={};'+paths.slice(start,end),ctx);
for(const [board,file] of [['board6','landscape9'],['board21','landscape24']]){
 const url=vm.runInContext('SET_VOICELINE_PATH(getGameAudioSong("'+board+'"))',ctx);
 assert.equal(url,'Voice%20Folder/'+file+'.mp3');assert(fs.existsSync(decodeURIComponent(url)));
}
console.log('PASS: Custard manual predicate and modal gate; main music maps Moffitt/Great Oak to existing recordings');
