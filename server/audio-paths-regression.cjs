const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const read=f=>fs.readFileSync('src/scripts/'+f+'.js','utf8');
const a=read('08-audio-and-meta-ui'),p=read('03-profile-and-progression');
const resolve=Function(p.slice(p.indexOf('const SET_VOICELINE_EXTENSIONS'),p.indexOf('const PFP_CATALOG_SIZE'))+'return SET_VOICELINE_PATH')();
const {CARD_SOUNDS,GAME_AUDIO_FALLBACKS,GAME_SONGS,AVAILABLE_CARD_SOUND_FILES}=Function(a.slice(a.indexOf('const CARD_SOUNDS ='),a.indexOf(']);',a.indexOf('const AVAILABLE_CARD_SOUND_FILES'))+3)+';return {CARD_SOUNDS,GAME_AUDIO_FALLBACKS,GAME_SONGS,AVAILABLE_CARD_SOUND_FILES}')();
const missing=[];
function check(key){
 const file=path.posix.normalize(resolve(key).split('?')[0]);
 if(!fs.existsSync(file)||!fs.readdirSync(path.dirname(file)).includes(path.basename(file))||!fs.statSync(file).size)missing.push(file);
}
for(const song of GAME_SONGS)check(GAME_AUDIO_FALLBACKS[song]||song);
for(const key of ['cat','expedition','bgsong1',...Object.values(CARD_SOUNDS).filter(k=>AVAILABLE_CARD_SOUND_FILES.has(k))])check(key);
assert.ok(fs.statSync('assets/audio/practice.mp3').size);
console.log(GAME_SONGS.length,'landscapes',Object.values(CARD_SOUNDS).filter(k=>AVAILABLE_CARD_SOUND_FILES.has(k)).length,'enabled card cues',missing);
assert.deepEqual(missing,[]);
