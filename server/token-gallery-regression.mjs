import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createRngState,nextInt} from '../shared/engine/rng.mjs'
const read=p=>fs.readFileSync(new URL("../"+p,import.meta.url),'utf8'),data=read('src/scripts/01-data-and-state.js'),mode=read('src/scripts/09-challenger-mode.js')
const {CARDS,TOKEN_GALLERY,PARAKEET_ART}=new Function('window',data.slice(data.indexOf('const CARDS ='),data.indexOf('// Keep the pool gate available'))+';return {CARDS,TOKEN_GALLERY,PARAKEET_ART}')({})
assert.equal(new Set(TOKEN_GALLERY.map(c=>c.id)).size,14)
for(const c of TOKEN_GALLERY){assert(fs.existsSync(new URL("../"+c.img,import.meta.url)));assert(CARDS.includes(c));assert.equal(c.type,'Supporter');assert.equal(c.fate,c.id==='tok14'?5:c.id.startsWith('parakeet')?1:0);assert.equal(c.rarity,'circle')}
const getFn=(s,name)=>{let start=s.indexOf('function '+name+'(');assert(start>=0,name);return s.slice(start,s.indexOf('\n}',start)+2)}
const profile={ownedCards:{}}
const names=['_openNextPack','openNextBooster2Pack','openNextBooster3Pack','openNextBooster4Pack']
const functions=names.map(n=>getFn(mode,n)).join('\n')
let seed=1234
const rng=Object.create(Math)
rng.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
const api=new Function('Math','CARDS','TOKEN_GALLERY','USER_PROFILE',`
const getChallengerCardPool=()=>CARDS.filter(c=>!c.deckToken),isRetiredChallengerCard=()=>false,saveProfile=()=>{},playSfx=()=>{},showPackOpening=r=>USER_PROFILE.result=r;
${mode.slice(mode.indexOf('function getPackCardPool'),mode.indexOf('const PACK_COST_STARLIGHT'))}
${functions}
return {applyStoreTokenRolls,${names.join(',')}}`)(rng,CARDS,TOKEN_GALLERY,profile)
const circle=CARDS.find(c=>c.rarity==='circle').id
for(let i=0;i<14;i++){
 let values=[.09999,(i+.5)/14]
 assert.equal(api.applyStoreTokenRolls([circle],()=>values.shift())[0],TOKEN_GALLERY[i].id)
}
assert.equal(api.applyStoreTokenRolls([circle],()=>.1)[0],circle)
const others=CARDS.filter(c=>c.rarity!=='circle').map(c=>c.id)
assert.deepEqual(api.applyStoreTokenRolls(others,()=>0),others)
for(const [i,n] of names.entries()){
 const key=i?'unopenedBooster'+(i+1)+'Packs':'unopenedPacks'
 profile[key]=200
 let total=0
 for(let j=0;j<200;j++){
  api[n]();assert.equal(profile.result.length,i?3:8)
  total+=profile.result.filter(r=>TOKEN_GALLERY.some(c=>c.id===r.cardId)).length
 }
 console.log(n,total);assert(total>0);assert.equal(profile[key],0)
}
const create=new Function('nextInt',getFn(read('shared/engine/operations.mjs'),'createTokens')+';return createTokens')(nextInt)
const ctx={state:{players:[{hand:[]},{hand:[]}],instanceCounter:0,matchId:'test',rngState:createRngState('test')},events:[]}
create(ctx,{playerIndex:1,count:120,tokenKind:'PARAKEET',sourceIid:'source'})
assert.deepEqual([...new Set(ctx.state.players[1].hand.map(c=>c.img))].sort(),PARAKEET_ART)
assert(ctx.state.players[1].hand.every(c=>c.id==='parakeettoken'&&c.parakeetSourceIid==='source'))
console.log('Token checks passed')
