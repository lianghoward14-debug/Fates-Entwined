import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const card={id:'32',iid:'original',name:'Original',img:'32.png',owner:1};
const G={turn:1,currentPlayer:0,board:[],players:[{hand:[]},{hand:[card]}]};
const window={};
let throws=0;
const document={body:{appendChild(){throws++;}},createElement:()=>({style:{},animate:()=>({})})};
const context=vm.createContext({window,document,G,refreshStatusEffectsNow(){},renderGame(){}});
for(const file of ['60-yachimata-cards.js','render-v2/01-render-snapshot.js']){
  vm.runInContext(fs.readFileSync(new URL('../../src/scripts/'+file,import.meta.url),'utf8'),context);
}
const face=()=>window.FateRenderSnapshot.build({gameState:G,viewer:1}).players[1].hand[0];
await window.resolveYachimataCard({id:'140',iid:'chicken'},0);
assert.equal(face().id,'32');
G.turn=2;
G.currentPlayer=1;
for(const online of [false,true]){
  G._phase7CurrentMultiplayer=online;
  G._phase7Statuses=G._yachimataStatuses;
  assert.equal(face().iid,card.iid);
  assert.match(face().visual.img,/gorillatoken/);
  assert.equal(card.id,'32');
}
G.turn=3;
assert.equal(face().id,'32');
assert.equal(throws,1,'Repeated snapshots must not replay the same throw');
console.log('Chicken-kun hand visuals passed');

