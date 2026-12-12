const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const read=p=>fs.readFileSync('src/scripts/'+p,'utf8');
const boss=read('55-four-player-boss.js');
const selection=boss.slice(boss.indexOf('  function select('),boss.indexOf('  function fitTeamBoard('));
let calls=[];const context={active:()=>true,team:{view:0,displaySeat:0},G:{},playSfx:()=>{},clearPlaceHighlights:()=>{},renderGameImmediate:()=>calls.push('hand'),paint:()=>{},window:{invalidateFateRenderCaches:()=>{},FateMatchRendererAdapter:{renderFromGameState:o=>calls.push(o.source)},FateCodexUi:{update:()=>calls.push('hud')}}};
vm.runInNewContext(selection+'select(2);',context);assert.equal(context.team.view,0);assert.equal(context.team.displaySeat,2);assert.deepEqual(calls,['hand','local-allied-hand-switch','hud']);
const renderer=read('render-v2/04-match-renderer-adapter.js');
const gate=renderer.slice(renderer.indexOf('    const sourceLower = String(source'),renderer.indexOf('    const vfxOnly =',renderer.indexOf('  function renderFromGameState(')));
for(const source of ['allied-hand-switch','local-allied-hand-switch','renderHand']){
 let deferred=false;vm.runInNewContext("(function(){"+gate+"})()",{source,dirtyMask:8,DIRTY_HAND:8,DIRTY_OPP_HAND:16,DIRTY_PILES:32,DIRTY_UI:64,isActionAnimationActive:()=>true,isPersistentOverlayAnimationFrame:()=>false,forbiddenActionDirtyMask:()=>8,isActionCommitRenderAllowed:()=>false,deferActionDirtyRender:()=>{deferred=true},drawActionCompositorOnlyFrame:()=>false,layers:{},started:0});assert.equal(deferred,source==='renderHand');
}
for(const [file,start,end] of [['05-gameplay-core.js','function getZoneScore(','// ─'],['06-rendering-and-helpers.js','function getCachedZoneScore(','function getBoardScrollSnapshot(']]){
 const src=read(file),from=src.indexOf(start);const fn=src.slice(from,src.indexOf('\n}',from)+2);let G={_phase7ZoneScores:[[0,1]],_phase7CurrentMultiplayer:false};const c={G,window:{},_renderCalcCache:null,getBaseZoneScore:()=>20,getZoneScore:()=>20,getPlayerZoneFateMultiplier:()=>1,applyMoraleZoneFatePenalty:x=>x};vm.createContext(c);vm.runInContext(fn,c);const name=start.includes('Cached')?'getCachedZoneScore':'getZoneScore';assert.equal(vm.runInContext(name+'(0,0)',c),20);G._phase7CurrentMultiplayer=true;assert.equal(vm.runInContext(name+'(0,0)',c),0);
}
console.log('PASS: hand inspection renders during presentation locks, keeps acting seat, updates HUD; stale live scores cannot override local Fate.');
