const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
let buttons,deckOptions,calls=[];
const ctx={CURRENT_MODE:'free',G:{},window:{},playSfx(){},closeAllOverlays(){},closeModal(){},toast(m){throw Error(m);},
showModal(){buttons=[{dataset:{random:'true'}},{dataset:{random:'false'}}];},
document:{querySelectorAll(){return buttons;}},
buildFreePlayRandomDeck:()=>Array(40).fill('random'),
renderUnifiedChooseDeckModal:(page,opts)=>{deckOptions=opts;calls.push('deck');},
showAIDifficultyPicker:()=>calls.push('ai'),
showMatchmakingScreen:()=>calls.push('human')};
ctx.window.openFourPlayerBoss=opts=>calls.push(['local',opts]);ctx.window.openFourPlayerOnlineBrowser=opts=>calls.push(['online',opts]);
vm.createContext(ctx);vm.runInContext(fs.readFileSync('src/scripts/56-freeplay-paths.js','utf8'),ctx);
ctx.window.openFreePlayPath('ai',false);buttons[1].onclick();assert.equal(calls.pop(),'deck');
deckOptions.onPlay('chosen',{name:'Chosen'},{ids:Array(40).fill('chosen')});
assert.equal(calls.pop(),'ai');assert(ctx.G._freePlayDeckReady);assert.equal(ctx.G.p1Deck[0],'chosen');
ctx.window.openFreePlayPath('ai',false);buttons[0].onclick();assert.equal(calls.pop(),'ai');assert.equal(ctx.G.p1Deck[0],'random');
for(const opponent of ['ai','human'])for(const random of [true,false]){
 ctx.window.openFreePlayPath(opponent,true);buttons[random?0:1].onclick();
 if(!random){assert.equal(calls.pop(),'deck');deckOptions.onPlay('chosen',{name:'Chosen'},{ids:Array(40).fill('chosen')});}
 const [route,opts]=calls.pop();assert.equal(route,opponent==='ai'?'local':'online');assert.equal(opts.randomized,random);assert.equal(opts.deckIds[0],random?'random':'chosen');
}
ctx.window.openFreePlayPath('human',false);buttons[0].onclick();assert.equal(calls.pop(),'human');
assert.equal(ctx.window.FATE_ONLINE_PENDING_ROOM_DECK.deckIds[0],'random');
const menu=fs.readFileSync('src/scripts/09-challenger-mode.js','utf8');
assert(menu.includes("openFreePlayPath('ai',false)"));assert(menu.includes("openFreePlayPath('human',true)"));
assert(menu.includes('startRandomDeckFreePlayAI(),140)'));
console.log('PASS: normal deck-first AI flow, randomized AI flow, all four-player deck/transport combinations, human queue deck, unchanged middle random entry');
