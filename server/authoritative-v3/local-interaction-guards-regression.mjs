// The desktop AI resolves some cards directly. Execute its actual switch
// branches alongside the local human picker and the live Custard status code.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=name=>readFileSync(new URL('../../src/scripts/'+name+'.js',import.meta.url),'utf8').replaceAll('\r','');
const helpers=read('00-structural-helpers'), core=read('05-gameplay-core');
const render=read('06-rendering-and-helpers'), ai=read('07-ai');
function extract(text,start,stop){
  const a=text.indexOf(start), b=text.indexOf(stop,a+start.length);
  assert(a>=0 && b>a,start+' missing');
  return text.slice(a,b);
}
function functions(text,names){
  return names.map(name=>extract(text,'function '+name+'(', '\n}')+'\n}').join('\n');
}
const G={turn:3,currentPlayer:1,blockedCells:[],board:Array.from({length:3},()=>Array.from({length:3},()=>Array(4).fill(null)))};
const context=vm.createContext({
  G,document:{hidden:true,getElementById:()=>null},setInterval(){},renderGame(){},
  isLandscapeActive:()=>false, isCardEffectSuppressed:c=>!!c.suppressed,
  modifyFate:(c,n)=>{c.currentFate+=n;},getBoardRowCapacity:()=>4,log(){},toast(){},
  aiOpponentCardDecisionFate:c=>c.currentFate,closeModal(){},renderBoardActionForPlayer(){},renderEffectResolutionForPlayer(){},
  getAdjacentAndDiagonalCards:()=>G.board[0][1].map((card,c)=>({card,z:0,r:1,c})),
  fatePushDiscard(){},getSuperiorMarksMultiplier:()=>1
});
context.window=context;
vm.runInContext(read('58-custard'),context);
vm.runInContext(functions(helpers,['isAlpineInfantryCard','isAliIndomitableHandCard','isInnatelyFullyEffectImmuneCard',
  'isWojciechPierogiCounter','isCardEffectImmutable','isOpponentEffectOnlyImmuneCard',
  'isTargetImmuneToEffectOwner','isFullyEffectImmuneCard']),context);
vm.runInContext(functions(core,['isBlocked','isZoeFieldLeaveLockedAt','canDisplaceOpponentCard','getCardRuntimeEffectId',
  'discardableEffectHandCards','canDiscardOpponentCard','canDiscardOpponentSupporter','wolfCreekVoyagerReward'])
  +'\n'+extract(core,'async function payBerkeleyEffectCost(', '\n}')+'\n}',context);
vm.runInContext(extract(render,'window.doMove=async function(i){','function highlightForBlock'),context);
const juan={id:'39',owner:1};
const aiJuan=vm.runInContext('(async function(card,cp,opp,z){switch(card.id){'+
  extract(ai,"case '39': { // Juan Carlos","case '27':")+'}})',context);
const aiAlondra=vm.runInContext('(async function(inst,cp,opp,z,r,c){switch(inst.id){'+
  extract(ai,"case '14': { // Alondra","case '05':")+'}})',context);
const card=(id,fate)=>({id,owner:0,type:'Supporter',currentFate:fate,counters:{}});
const voyager=card('bh01',8), pony=card('124',12), alpine=card('76',15), trapped=card('05',18);
G.board[0][1]=[voyager,pony,alpine,trapped];
G.blockedCells.push({type:'zoe',owner:1,blockedPlayer:0,z:0,r:1,c:3});
assert(context.activateCustard({id:'128',iid:'cat',owner:0},0));
await aiJuan(juan,1,0,1);
assert.equal(G.board[1][0][0],null);
G.turn++;
// Immunity gained while presentation plays must still prevent displacement.
context.FateJuanCarlosTargetFx={play(){voyager._immuneByMakenna=true;}};
await aiJuan(juan,1,0,1);
assert.equal(G.board[1][0][0],null);
delete voyager._immuneByMakenna;
delete context.FateJuanCarlosTargetFx;
await aiJuan(juan,1,0,1);
assert.equal(G.board[1][0][0],voyager);
assert.equal(voyager.counters.braveHorizonsCounters,1);
assert.equal(voyager.currentFate,9);
Object.assign(context,{_moveFrom:{z:1,r:0,c:0},_moveTargetZ:2,_moveCard:voyager,
  _moveSourceCard:juan,_moveDests:[{r:1,c:1}]});
await context.doMove(0);
assert.equal(G.board[2][1][1],voyager);
assert.equal(voyager.counters.braveHorizonsCounters,2);
assert.equal(voyager.currentFate,10);
const alondra={id:'14',owner:1,currentFate:1};
G.board[0][1][0]=card('05',1);
await aiAlondra(alondra,1,0,0,2,1);
assert.equal(alondra.currentFate,4);
assert.deepEqual(G.board[0][1],[null,pony,alpine,trapped]);
G.aiEnabled=true;
G.aiPlayer=1;
G.players=[{}, {hand:['05','06','76','parakeettoken'].map(id=>({...card(id,1),iid:id,owner:1}))}];
G.board[0][1][0]=card('62',1);
G.board[0][1][1]=card('62',1);
await aiAlondra(alondra,1,0,0,2,1);
assert.equal(alondra.currentFate,7);
assert.equal(G.board[0][1][0],null);
assert.equal(G.board[0][1][1].id,'62');
assert.deepEqual(G.players[1].hand.map(c=>c.id),['76','parakeettoken']);
vm.runInContext(extract(core,'function liveTaylorCopySource(','function chooseTaylorCopiedEffect('),context);
const taylor=G.board[2][2][0]={id:'bh05',owner:0,type:'Initiator',iid:'taylor',currentFate:5};
assert(await context.resolveTaylorCopiedEffect(taylor,2,2,0,{...voyager,cost:2,counterResourceKey:'braveHorizonsCounters'}));
assert.equal(taylor.id,'bh05');
assert.equal(taylor.counterResourceKey,'braveHorizonsCounters');
assert(!taylor.counters?.braveHorizonsCounters);
context.wolfCreekVoyagerReward(taylor);
assert.equal(taylor.counters.braveHorizonsCounters,1);
assert.equal(taylor.currentFate,6);
console.log('PASS local Juan AI and player movement, Custard expiry, Makenna, Zoe, Voyager, Alondra, Berkeley and Taylor');
