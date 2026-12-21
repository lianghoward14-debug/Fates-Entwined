import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {multiplayerEligibleLandscapeIds} from '../shared/engine/landscapes/registry.mjs';

const read=name=>fs.readFileSync('src/scripts/'+name+'.js','utf8');
function section(text,start,end){
  const from=text.indexOf(start), to=text.indexOf(end,from+1);
  assert(from>=0 && to>from,start);
  return text.slice(from,to);
}
const audio=read('08-audio-and-meta-ui');
let now=0;
const played=[];
const context=vm.createContext({
  Date:{now:()=>now},window:{},_masterVol:1,_sfxVol:1,
  playFateSampleSfx(type,menu,volume){
    assert.equal(menu,false);
    assert.equal(volume,1);
    played.push(type);
    return true;
  }
});
vm.runInContext(section(audio,'const FATE_SAMPLE_SFX','const _fateSampleAudioCache')+
  'this.samples=FATE_SAMPLE_SFX;'+section(audio,'const landscapeCueTimes','function playSfx(type)')+
  section(audio,'function playSfx(type)','\n}')+'\n}',context);
const waves=[];
for(const id of multiplayerEligibleLandscapeIds()){
  const key='landscape:'+id;
  const buffer=fs.readFileSync(context.samples[key].src);
  assert.equal(buffer.toString('ascii',8,12),'WAVE');
  assert.equal(buffer.readUInt32LE(40),buffer.length-44);
  let peak=0;
  for(let i=44;i<buffer.length;i+=2) peak=Math.max(peak,Math.abs(buffer.readInt16LE(i)));
  assert(peak>10000 && peak<32767);
  assert(!waves.some(wave=>wave.equals(buffer)));
  waves.push(buffer);
  context.playLandscapeEventCue({type:'LANDSCAPE_ACTIVATED',landscapeId:id});
  context.playLandscapeCue(id);
  assert.equal(played.at(-1),key);
}
assert.equal(played.length,24);
now+=2000;
context.playLandscapeEventCue({type:'CARD_TRANSFERRED',sourceIid:'landscape:igb23'},{landscapeId:'igb23'});
context._sfxVol=0;
context.playLandscapeCue('igb5');
assert.equal(played.length,24);
context._sfxVol=1;
context.enterLandscapeAudio('match','igb12');
now+=2000;
context.enterLandscapeAudio('match','igb12');
assert.equal(played.length,25);

const gameplay=read('05-gameplay-core');
const G={currentPlayer:1,aiEnabled:true,aiPlayer:1,players:[0,1].map(side=>({
  hand:[],discard:[1,2].map(fate=>({iid:side+'-'+fate,fate,effectUsedInitial:true}))
}))};
let flashes=0,choices=0;
const local=vm.createContext({G,
  triggerLandscapeFlash(){flashes++;},
  pickCardsVisual(cards,opts,confirm){
    assert.equal(opts.viewerPlayerIndex,0);
    assert.equal(opts.allowCancel,false);
    assert.equal(opts.title,'The Shores of La Helena');
    choices++;
    confirm([cards[0]]);
  },
  addCardToHand(side,card){G.players[side].hand.push(card);}
});
vm.runInContext(section(gameplay,'function resetRecoveredCardForHand','async function nextPlayerTurn')+
  section(gameplay,'function activeHandHoldersOnSide','function rollGatcha'),local);
await local.resolveMessagesInABottle();
assert.equal(flashes,1);
assert.equal(choices,1);
assert.deepEqual(G.players.map(p=>p.hand[0].iid),['0-1','1-2']);
assert(G.players.every(p=>p.discard.length===1 && !p.hand[0].effectUsedInitial));
console.log('Passed 24 landscape samples, volume and duplicate checks, local picker and AI recovery.');
