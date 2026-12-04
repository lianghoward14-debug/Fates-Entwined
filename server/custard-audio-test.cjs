const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
(async()=>{
const source=fs.readFileSync('src/scripts/08-audio-and-meta-ui.js','utf8');
const start=source.indexOf('function clearBh19TurnSongFade()');
const end=source.indexOf('function playGameMusic()',start);
let interval, played=[];
class Audio {constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;played.push(this.src);return Promise.resolve();}pause(){this.paused=true;}}
const underlying=new Audio('landscape');underlying.paused=false;
const ctx={Audio,window:{},_bh19TurnSong:null,_bh19TurnSongKey:null,_bh19UnderlyingGameMusic:null,_bh19TurnSongFadeInterval:null,_gameMusic:underlying,_musicEnabled:true,_currentScreen:'s-game',_musicVol:.5,_masterVol:.8,SET_VOICELINE_PATH:()=> 'abed',setInterval(fn){interval=fn;return 1},clearInterval(){}};
vm.createContext(ctx);vm.runInContext(source.slice(start,end),ctx);
assert(ctx.playBh19TurnSongOnce('custard:1','Voice%20Folder/cat.mp3'));await Promise.resolve();
assert.deepEqual(played,['Voice%20Folder/cat.mp3']);for(let i=0;i<12;i++)interval();
assert.equal(ctx._bh19TurnSong.volume,.4);assert.equal(underlying.paused,true);
assert(!ctx.playBh19TurnSongOnce('custard:1','Voice%20Folder/cat.mp3'));
ctx.stopBh19TurnSong('custard:1');for(let i=0;i<12;i++)interval();
assert.equal(ctx._bh19TurnSong,null);assert.equal(underlying.paused,false);assert.equal(underlying.volume,.4);
console.log('PASS: actual music function starts Custard, fades landscape, avoids restart, restores landscape');
})().catch(e=>{console.error(e);process.exitCode=1});
