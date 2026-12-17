const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {buildRandomizedDeck}=require('../shared/randomized-deck.js');
const {SUPPORT_COMPANY_CATEGORIES}=require('../shared/support-company.mjs');
const data=fs.readFileSync('src/scripts/01-data-and-state.js','utf8');
const start=data.indexOf('const CARDS = [');
const cards=vm.runInNewContext(data.slice(data.indexOf('[',start),data.indexOf('];',start)+1));
const ai=fs.readFileSync('src/scripts/07-ai.js','utf8');
const p={hand:[],deck:[],discard:[],morale:200};
const G={_selectedAI:{_randomizedDeck:true},aiPlayer:0,players:[p],board:[[[null,null,null]]]};
const ctx={G,forEachBoardCard:fn=>G.board[0][0].forEach((a,i)=>fn(a,0,0,i)),
  getAdjacentCards:()=>G.board[0][0].filter(Boolean).map(card=>({card})),
  canUseAsConsolidationTribute:()=>true,getSupportReinforcementValue:()=>1,countFriendlyRalphAdjacency:()=>0};
vm.runInNewContext(ai.slice(ai.indexOf('function aiMixedDeckActive'),ai.indexOf('function aiEvaluateMove('))+
  ai.slice(ai.indexOf('function aiDeckSearchPriority'),ai.indexOf('function aiPriorityIndex')),ctx);
let iid=0;
const card=id=>({...cards.find(c=>c.id===id),iid:++iid,owner:0});
p.hand=[card('01')];
p.deck=['09','07','28','108','60'].map(card);
assert.equal(ctx.aiDeckSearchPriority('','jorge')[0],'09');
assert.ok(ctx.aiMixedPlan().effects['08']<0 || p.deck.some(c=>c.aff==='reality'));
p.deck=[card('09'),card('32')];
assert.ok(ctx.aiMixedPlan().effects['48']<0);
p.discard=[{...card('32'),aff:'expanded_worlds',rarity:'circle'}];
assert.ok(ctx.aiMixedPlan().effects['48']>0);
const used={...card('27'),effectUsedInitial:true,currentFate:1};
const aura=card('19');
assert.equal(ctx.aiApparitionTarget([{card:aura},{card:used}],p).card,used);
assert.ok(!ctx.aiApparitionTarget([{card:aura}],p));
assert.ok(!ctx.aiApparitionTarget([{card:used}],{...p,deck:[]}));
G.board[0][0]=[card('09'),aura,null];
const move={card:card('01'),z:0,r:0,c:2};
const plan=ctx.aiMixedPlan();
assert.ok(ctx.aiMixedMoveBonus(move,plan)>ctx.aiMixedMoveBonus({...move,tributes:[{card:aura}]},plan));
G.board[0][0]=[null,null,null];
p.discard=[];
let seed=735, oldPlayable=0,newPlayable=0;
const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
for(let i=0;i<500;i++){
  const ids=buildRandomizedDeck(cards,SUPPORT_COMPANY_CATEGORIES,rng);
  assert.equal(ids.length,40);
  for(let j=ids.length-1;j>0;j--){
    const k=Math.floor(rng()*(j+1));
    [ids[j],ids[k]]=[ids[k],ids[j]];
  }
  p.hand=ids.slice(0,6).map(card);
  p.deck=ids.slice(6).map(card);
  const pool=p.deck.filter(c=>c.rarity!=='star');
  const order=ctx.aiDeckSearchPriority('','jorge');
  const best=ctx.aiPickByPriority(pool,order);
  const cheap=c=>c.type==='Supporter'||c.cost===0;
  oldPlayable+=Number(cheap(pool.slice().sort((a,b)=>b.fate-a.fate)[0]));
  newPlayable+=Number(cheap(best));
  for(const c of p.hand)assert.ok(Number.isFinite(ctx.aiMixedPlan().value(c,'keep')));
}
assert.ok(newPlayable>oldPlayable);
console.log({zeroReinforcementTrials:500,highestFateFreePicks:oldPlayable,adaptiveFreePicks:newPlayable});
