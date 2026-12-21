const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const core = fs.readFileSync('src/scripts/05-gameplay-core.js','utf8');
const adapter = fs.readFileSync('src/scripts/render-v2/04-match-renderer-adapter.js','utf8');
const sounds = [], pulses = [], callbacks = [];
const runtime = {
 window:{playSfx:type=>sounds.push(type), markCardEffectFlash:()=>true,
 FateMatchRendererAdapter:{renderFromGameState(){},presentFateDelta:p=>pulses.push(p)}},
 G:{},Date,Set,Map,
 deferredCardEffectFlashBypass:true,
 deferredCoordinatorFatePulseByIid:new Map(),
 coordinatorAuraFateDelayUntilByIid:new Map(),
 coordinatorAuraFateSoundModeByIid:new Map(),
 setTimeout:fn=>{callbacks.push(fn);return callbacks.length;},clearTimeout(){},
 getTimeline:()=>({clearForCardKind(){}}),presentFateDelta:p=>pulses.push(p),scheduleRender(){},
 getBoardCardPosition:()=>({z:0,r:0,c:0}),
 playResolvedFateChangeSfx:()=>sounds.push('resolved')
};
vm.createContext(runtime);
vm.runInContext(core.slice(core.indexOf('function flashCardEffect('),core.indexOf('window.flashCardEffect =')),runtime);
{
 const frames=[],renders=[];
 const queue={
   DIRTY_BOARD_CARDS:4,pendingDirtyMask:0,pendingDirtySources:[],redrawRaf:0,
   pendingPostFrameVfx:false,isVfxOnlyDirty:()=>false,isActionAnimationActive:()=>false,
   isPersistentOverlayAnimationFrame:()=>false,wasActionAnimatingRecently:()=>false,
   requestAnimationFrame:fn=>frames.push(fn),recordRafGap(){},ownsBoard:()=>true,
   isActiveMatchScreen:()=>true,renderFromGameState:opts=>renders.push(opts)
 };
 vm.createContext(queue);
 vm.runInContext(adapter.slice(adapter.indexOf('  function dirtyMaskForSource('),adapter.indexOf('  function isVfxOnlyDirty('))+
   adapter.slice(adapter.indexOf('  function enqueueRender('),adapter.indexOf('  function clearDedicatedVfxFrameRequest(')),queue);
 const renderer=runtime.window.FateMatchRendererAdapter;
 renderer.scheduleRender=queue.scheduleRender;
 renderer.renderFromGameState=()=>assert.fail('synchronous per-card render');
 for(let i=0;i<12;i++){
   const marker={seq:1,before:1,after:2,at:Date.now()};
   assert.ok(runtime.flashCardEffect({iid:String(i),_pendingFateOverlaySync:marker,_effectFateVisualDelta:marker},'alpine_engineer_proc'));
 }
 assert.equal(frames.length,1);
 assert.equal(new Set(pulses.map(p=>p.iid)).size,12);
 frames.shift()();
 assert.equal(renders.length,1);
 assert.equal(renders[0].dirtyMask,queue.DIRTY_BOARD_CARDS);
 delete renderer.scheduleRender;
 renderer.renderFromGameState=()=>{};
 pulses.length=0;
}
for(const [before,after,expected] of [[2,5,0],[5,2,1]]){
 sounds.length=0;
 const card={iid:'paired',_pendingFateOverlaySync:{seq:1,before,after,at:Date.now()},_effectFateVisualDelta:{seq:1,before,after}};
 assert.equal(runtime.flashCardEffect(card,'coord_kvetka_bloom'),true);
 assert.equal(sounds.length,expected,'paired overlay owns gain audio, while loss feedback remains');
 assert.equal(pulses.at(-1).delta,after-before,'Fate motion remains synchronized');
}
vm.runInContext(adapter.slice(adapter.indexOf('  function postConsolidationAnimationUntil('),adapter.indexOf('  function coordinatorCinematicDelayUntil(')),runtime);
vm.runInContext(adapter.slice(adapter.indexOf('  function deferCoordinatorFatePulse('),adapter.indexOf('  function placementFateRevealUntil(')),runtime);
for(const [mode,delta,expected] of [['overlay',3,[]],['kvetka',3,[]],['generic',3,['fateGain']],['overlay',-3,['fateLose']]]){
 sounds.length=0;
 runtime.coordinatorAuraFateSoundModeByIid.set('target',mode);
 runtime.deferCoordinatorFatePulse('target',5,5+delta,delta,Date.now());
 callbacks.pop()();
 assert.deepEqual(sounds,expected,mode+' '+delta);
 assert.equal(pulses.at(-1).delta,delta);
}
assert.match(adapter,/delta > 0 && incomingCoordinatorFeedback\.flashed/,'incoming coordinator overlays own gain audio');
for(const [key,guard] of [['paired-gain','shown'],['bh19-gain','shown'],['bh15-gain','overlayShown']]){
 assert.match(core,new RegExp('if\\(!'+guard+'\\)\\{\\s*if\\(typeof playFateSfxOnce[^\\n]+'+key),'queued overlay retains a generic fallback only if no overlay is shown');
}
console.log('Overlay Fate audio ownership regression passed.');
