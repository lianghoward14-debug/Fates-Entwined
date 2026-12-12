const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const ctx={window:{},G:{turn:1,_custardStatuses:[]},isLandscapeActive:()=>false,document:{getElementById:()=>null,querySelectorAll:()=>[]},requestAnimationFrame(){},setInterval(){},renderGame(){}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('src/scripts/58-custard.js','utf8'),ctx);
const card={id:'128',iid:'cat',owner:0};
assert(ctx.window.activateCustard(card,0));assert.equal(card.counters.effectUses,1);
assert(!ctx.window.activateCustard(card,0));assert(ctx.window.isCustardSourceActive(card));
ctx.G.turn=2;assert.equal(ctx.window.getCustardStatuses().length,0);
assert(ctx.window.activateCustard(card,0));ctx.G.turn=3;assert(!ctx.window.activateCustard(card,0));
ctx.isLandscapeActive=()=>true;assert(ctx.window.activateCustard(card,0));ctx.G.turn=4;assert(!ctx.window.activateCustard(card,0));
console.log('PASS: local activation, no duplicate same-turn use, expiration, two uses, one Wodny extra use');

const helpers=fs.readFileSync('src/scripts/00-structural-helpers.js','utf8');vm.runInContext(helpers.slice(helpers.indexOf('function isOpponentEffectOnlyImmuneCard('),helpers.indexOf('function isTargetImmuneToEffectOwner(')),ctx);
ctx.G.turn=10;ctx.G._custardStatuses=[{turn:10,playerIndex:0}];assert(ctx.isOpponentEffectOnlyImmuneCard({id:'32',owner:0}));assert(!ctx.isOpponentEffectOnlyImmuneCard({id:'32',owner:1}));ctx.G.turn=11;assert(!ctx.isOpponentEffectOnlyImmuneCard({id:'32',owner:0}));
