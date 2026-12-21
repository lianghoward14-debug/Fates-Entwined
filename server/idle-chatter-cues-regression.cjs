// Exercise the shipping player with a deterministic media clock. The timestamps
// themselves are reviewed against the recordings, not inferred from these mocks.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'src/scripts/47-idle-chatter.js'), 'utf8');
const {characters, clipUrl, chatterCues} = vm.runInNewContext(
  source.slice(source.indexOf('const characters ='), source.indexOf('function captionBoundaries('))
  + '\n({characters, clipUrl, chatterCues})'
);
const events = {}, timers = new Map(), files = new Set();
let panel, audio, id, serial = 0, changes = 0;
const game = {currentPlayer:0, phase:'main', board:[]};
const window = {
  getFateGameState:()=>game,
  FatePhase7CurrentMultiplayerUi:{report:()=>({active:true, matchId:'test'})},
  addEventListener(name, fn){events[name]=fn;}
};
const nodes = {p:{}, img:{}, '.chatter-name':{}};
const document = {
  body:{classList:{contains:()=>false}, appendChild(){}},
  getElementById:()=>({classList:{contains:name=>name==='active'}}),
  querySelector:()=>null,
  createElement:()=>panel={style:{}, setAttribute(){}, querySelector:key=>nodes[key]}
};
class Audio {
  constructor(src){
    audio=this;
    this.src=src; this.events={}; this.playbackRate=1; this.currentTime=0;
    this.duration=chatterCues[path.basename(src.split('?')[0])][0]/100;
  }
  addEventListener(name, fn){(this.events[name]??=[]).push(fn);}
  emit(name){for(const fn of this.events[name]||[]) fn();}
  play(){}
  pause(){this.paused=true;}
  removeAttribute(){}
  load(){}
}
vm.runInNewContext(source, {
  window,document,Audio,getPerspectivePlayerIndex:()=>0,
  fateAudioReport:()=>({chatterVolume:0,masterVolume:1}),
  setInterval(){},setTimeout(fn,ms){timers.set(++serial,{fn,ms});return serial;},
  clearTimeout(handle){timers.delete(handle);}
});
function choose(characterKey,index){
  events['fate-v3-beta-message']({detail:{kind:'idle-chatter', matchId:'test', characterKey,index}});
}
for(const [key,c] of Object.entries(characters)){
  id=c.unionCardId||[...c.ids][0];
  game.board=[[{id,owner:0}]];
  c.clips.forEach((parts,index)=>{
    const url=clipUrl(c,index), file=path.basename(url.split('?')[0]);
    const row=chatterCues[file];
    assert.equal(row?.length,parts.length+1,file);
    files.add(file);
    choose(key,index);
    assert.equal(audio.src,url);
    assert.equal(audio.muted,true);
    audio.emit('timeupdate');
    assert.equal(timers.size,0,'wait for playing');
    audio.emit('playing');
    const text=i=>parts[i].text||parts[i];
    for(let i=0;i<parts.length;i++){
      const at=row[i+1]/100;
      assert.ok(Number.isInteger(row[i+1]) && at>=0 && at<audio.duration,file);
      if(i) assert.ok(row[i+1]>row[i],file);
      if(at>.15){
        audio.currentTime=at-.15;
        audio.emit('timeupdate');
        assert.equal(timers.size,1,file);
        const timer=[...timers.values()][0];
        assert.ok(timer.ms>0 && timer.ms<=151,file);
        timer.fn(); // A buffering player hasn't advanced, even though the timer fired.
        audio.emit('waiting');
        audio.emit('timeupdate');
        assert.equal(timers.size,0,'do not poll a stalled player');
        audio.emit('playing');
        assert.equal(timers.size,1,'resume from the same cue');
        if(i) assert.equal(nodes.p.textContent,text(i-1),file);
        else assert.equal(panel.hidden,true,file);
      }
      audio.currentTime=at;
      audio.emit('timeupdate');
      assert.equal(panel.hidden,false,file);
      assert.equal(nodes.p.textContent,text(i),file);
      assert.equal(nodes['.chatter-name'].textContent,c.speakerNames?.[parts[i].speaker]||c.name,file);
      if(i) changes++;
    }
    assert.equal(timers.size,0,'no polling after the final cue');
    if(parts.length>1){
      audio.currentTime=row[1]/100;
      audio.emit('seeked');
      assert.equal(nodes.p.textContent,text(0));
      audio.playbackRate=2;
      audio.emit('ratechange');
      const timer=[...timers.values()][0];
      assert.ok(Math.abs(timer.ms-(row[2]-row[1]-6)*5)<1,file);
      audio.currentTime=audio.duration-.01;
      timer.fn();
      assert.equal(nodes.p.textContent,text(parts.length-1),'catch up after a slow frame');
      audio.currentTime=row[1]/100;
      audio.emit('seeked');
      const stale=[...timers.values()][0];
      audio.emit('ended');
      audio.currentTime=audio.duration;
      stale.fn();
      assert.equal(nodes.p.textContent,text(0),'stale callbacks cannot change captions');
    } else audio.emit('ended');
    assert.equal(timers.size,0,'stop cancels outstanding cues');
  });
}
assert.deepEqual([...files].sort(), Object.keys(chatterCues).sort());
assert.deepEqual([...files].sort(), fs.readdirSync(path.join(root,'assets/audio/chatter'))
  .filter(f=>/\.(mp3|ogg|m4a|wav)$/i.test(f)).sort());
console.log('PASS',files.size,'chatter clips and',changes,'in-clip caption transitions');
