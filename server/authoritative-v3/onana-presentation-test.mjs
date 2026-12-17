import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read=file=>readFileSync(new URL('../../src/scripts/'+file,import.meta.url),'utf8');
const timers=[],hits=[],row=[{id:'136',iid:'fua',owner:0},null,null,null];
const ctx={G:{board:[[row]]},window:{flashCardEffect:(card,kind)=>hits.push([card,kind])},
 document:{hidden:false,querySelector:()=>null,body:{classList:{contains:()=>false}}},
 performance,setTimeout:fn=>timers.push(fn),isCoordinatorSuppressedAt:()=>false,cardActsAsPassive:c=>c.id==='136',
 isActiveWhisperToken:()=>false,getWhisperAuraPotencyBoost:()=>0,isCardEffectImmutable:()=>false,isFullyEffectImmuneCard:()=>false,
 forEachBoardCard:fn=>row.forEach((c,i)=>c&&fn(c,0,0,i)),getBoardCardPosition:c=>({z:0,r:0,c:row.findIndex(x=>x?.iid===c.iid)})};
vm.runInNewContext(read('61-fua-garden.js'),ctx);
const observe=ctx.window.FuaGarden.observe;
observe();timers.shift()();hits.length=0;
row[1]={iid:'ally',owner:0};row[2]={iid:'enemy',owner:1};observe();observe();
assert.equal(timers.length,1);
ctx.G._coordinatorSignatureUntil=Date.now()+2000;timers.shift()();assert.equal(hits.length,0);
row[1]={...row[1]};ctx.G._coordinatorSignatureUntil=0;timers.shift()();
assert.equal(hits[0][0],row[1]);assert.equal(hits[0][1],'fua_tulip');
const audio=read('08-audio-and-meta-ui.js');
const started=[],param={setValueAtTime(){},exponentialRampToValueAtTime(){}};
const node=()=>({connect(n){return n},frequency:param,gain:param,start(t){started.push(t)},stop(){}});
Object.assign(ctx,{getAudioCtx:()=>({currentTime:0,createGain:node,createOscillator:node}),getSfxBus:()=>({input:{}}),_masterVol:1,_sfxVol:1});
vm.runInNewContext(audio.slice(audio.indexOf('function playFuaTulipSfx'),audio.indexOf('function playElementalConvergenceSfx')),ctx);
assert(ctx.playFuaTulipSfx());assert.deepEqual(started,[0,.075,.095]);ctx._sfxVol=0;assert.equal(ctx.playFuaTulipSfx(),false);
console.log('PASS: Tulip target, timing, duplicate prevention and audio scheduling');