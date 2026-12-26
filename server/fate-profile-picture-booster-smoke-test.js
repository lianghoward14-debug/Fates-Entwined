#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const read = relativePath => fs.readFileSync(path.join(root, relativePath), 'latin1');

function pngDimensions(relativePath) {
  const file = fs.readFileSync(path.join(root, relativePath));
  assert(file.length > 24, `${relativePath} must be a valid PNG`);
  assert.strictEqual(file.subarray(1, 4).toString('ascii'), 'PNG', `${relativePath} must have a PNG signature`);
  return {width:file.readUInt32BE(16), height:file.readUInt32BE(20)};
}

const profileSource = read('src/scripts/03-profile-and-progression.js');
const cardSource = read('src/scripts/01-data-and-state.js');
const profilePickerSource = read('src/scripts/08-audio-and-meta-ui.js');
const challengerSource = read('src/scripts/09-challenger-mode.js');
const challengerV2Source = read('src/scripts/09-challenger-v2.js');
const indexSource = read('index.html');
const finalCss = read('src/styles/zz-codex-last.css');

assert.match(profileSource, /const PFP_CATALOG_SIZE = 180;/, 'profile booster catalog must include the new card portraits');
assert.match(profileSource, /length:PFP_CATALOG_SIZE/, 'profile booster pool must use the full profile-picture catalog');
assert.match(profileSource, /n<=PFP_CATALOG_SIZE/, 'owned profile normalization must retain every catalog ID');
assert.match(challengerSource, /generateProfilePack\(\)[\s\S]*grantProfilePictures\(pack\)/, 'store booster must draw and grant from the shared profile pool');
assert.match(challengerSource, /profile-pack-full-art[\s\S]*PFP_PATH\(pfpId\)[\s\S]*full art/, 'profile booster rewards must display their complete rectangular artwork');
assert.doesNotMatch(challengerSource, /renderProfilePackReveal\(pfpIds\)[\s\S]{0,1600}PFP_PATH\(pfpId, 'square'\)/, 'profile booster reveal must not request a square crop');
assert.match(finalCss, /profile-pack-art[\s\S]*aspect-ratio:5\/7[\s\S]*object-fit:contain/, 'profile booster pack art must retain its complete portrait artwork');
assert.match(finalCss, /profile-pack-full-art[\s\S]*aspect-ratio:591\/453[\s\S]*object-fit:contain/, 'profile picture rewards must retain their complete landscape artwork');
assert.match(challengerV2Source, /generateProfilePack\(\)[\s\S]*grantProfilePictures\(pack\)/, 'alternate store renderer must draw and grant from the shared profile pool');
assert.match(indexSource, /03-profile-and-progression\.js\?v=\d+/, 'profile pool release and preset order polish must be cache-busted');
assert.match(cardSource, /id:'100',pfpId:100/);
for(const [cardId, pfpId] of [[101,126],[102,127],[103,128],[104,129],[105,130],[106,131],[107,132],[108,133],[109,134],[110,135],[111,136],[112,137],[113,138],[114,139],[115,140],[116,141],[117,142],[118,143],[120,144],[119,145]]) {
  assert.equal(require('./fate-card-catalog').getCardCatalog().byId.get(String(cardId)).pfpId,pfpId, `card ${cardId} must point to its profile booster portrait`);
}
for(const [cardId,pfpId] of [[121,146],[122,147],[123,148],[124,149],[125,150],[130,151],[126,152],[127,153]]){
  assert.equal(require('./fate-card-catalog').getCardCatalog().byId.get(String(cardId)).pfpId,pfpId);
  assert.deepStrictEqual(pngDimensions('pfp/pfp'+pfpId+'.png'),{width:591,height:453});
  assert(fs.existsSync(path.join(root,'pfp/card-'+cardId+'-portrait.png')));
}
assert.match(profilePickerSource, /id >= 126 && id <= PFP_CATALOG_SIZE/, 'new card portraits must use their direct art in the profile picker');

assert.deepStrictEqual(pngDimensions('pfp/pfp161.png'),{width:591,height:453});
assert.match(cardSource,/"id":"137","pfpId":161/);
for(let id = 80; id <= 100; id += 1) {
  const cardPath = `${id}.png`;
  const pfpPath = `pfp/pfp${id}.png`;
  assert(fs.existsSync(path.join(root, cardPath)), `${cardPath} must exist`);
  assert(fs.existsSync(path.join(root, pfpPath)), `${pfpPath} must exist`);
  const dimensions = pngDimensions(pfpPath);
  assert(dimensions.width >= 570 && dimensions.height >= 440, `${pfpPath} must retain a full rectangular art crop`);
  if(id >= 81) assert.deepStrictEqual(dimensions, {width:591, height:453}, `${pfpPath} must match the pfp80 crop template`);
}

for(let id = 101; id <= 125; id += 1) {
  const braveHorizonsId = id - 100;
  const cardPath = `bh${braveHorizonsId}.png`;
  const pfpPath = `pfp/pfp${id}.png`;
  const thumbPath = `optimized/pfp-thumbs/pfp${id}.jpg`;
  assert(fs.existsSync(path.join(root, cardPath)), `${cardPath} must exist`);
  assert(fs.existsSync(path.join(root, pfpPath)), `${pfpPath} must exist`);
  assert(fs.existsSync(path.join(root, thumbPath)), `${thumbPath} must exist`);
  assert.deepStrictEqual(pngDimensions(pfpPath), {width:591, height:453}, `${pfpPath} must match the profile art crop template`);
}

for(const [pfpId, cardId, extension] of [[126,101,'svg'],[127,102,'svg'],[128,103,'svg'],[129,104,'png'],[130,105,'png'],[131,106,'png'],[132,107,'svg'],[133,108,'svg'],[134,109,'svg'],[135,110,'png']]) {
  const portraitPath = `pfp/card-${cardId}-portrait.${extension}`;
  assert(fs.existsSync(path.join(root, portraitPath)), `${portraitPath} must exist`);
}
assert.match(profileSource, /id >= 126 && id <= 128[\s\S]*card-\$\{id-25\}-portrait\.svg/);
assert.match(profileSource, /id >= 129 && id <= 131[\s\S]*card-\$\{id-25\}-portrait\.png/);

for(let id=133;id<=145;id++){assert.deepStrictEqual(pngDimensions('pfp/pfp'+id+'.png'),{width:591,height:453});assert(fs.existsSync(path.join(root,'optimized/pfp-thumbs/pfp'+id+'.jpg')));}
assert.match(profileSource,/if\(id === 167\) return 'pfp\/pfp-shizuku.png'/);
assert(fs.existsSync(path.join(root,'pfp/pfp-shizuku.png')));
const tokens = cardSource.split('\n').filter(line=>line.includes('"deckToken":true')).map(line=>JSON.parse(line.trim().replace(/,$/,'')));
assert.strictEqual(tokens.length,14);
assert.deepStrictEqual(tokens.map(t=>t.pfpId).sort((a,b)=>a-b),Array.from({length:14},(_,i)=>167+i));
for(let id=168;id<=180;id++)assert.deepStrictEqual(pngDimensions('pfp/pfp'+id+'.png'),{width:591,height:453});
const pool = profileSource.slice(profileSource.indexOf('const PFP_CATALOG_SIZE'),profileSource.indexOf('function resolveProfileImgSrc'));
function extract(name){
  const i=profileSource.indexOf('function '+name+'(');
  return profileSource.slice(i,profileSource.indexOf('\n}',i)+2);
}
const profile={ownedPfps:Array.from({length:166},(_,i)=>i+1)};
const run=new Function('USER_PROFILE',pool+extract('resolveProfileImgSrc')+extract('generateProfilePack')+extract('grantProfilePictures')+';return ()=>grantProfilePictures(generateProfilePack())')(profile);
for(let i=0;i<7;i++)assert.strictEqual(run().length,2);
assert.deepStrictEqual(run(),[]);
assert(tokens.every(t=>profile.ownedPfps.includes(t.pfpId)));
console.log('fate profile picture booster smoke passed (180 portraits)');
