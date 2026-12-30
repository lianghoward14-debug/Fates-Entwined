const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
let touch=true;
const classes={contains:()=>false};const document={documentElement:{classList:classes},getElementById:()=>null,querySelector:()=>null};
const window={innerWidth:1800,innerHeight:720,FateMobileInput:{isTouchLayout:()=>touch,gameHeight:()=>720},getComputedStyle:()=>({fontSize:'16px'})};
const context={window,document,Date,getComputedStyle:window.getComputedStyle};
vm.runInNewContext(fs.readFileSync('src/scripts/render-v2/02-match-layout-engine.js','utf8'),context);
const snap={viewer:0,players:[{hand:[]},{hand:[]}],board:[0,1,2].map(z=>({z,rows:[0,1,2].map(r=>({r,cells:[0,1,2,3].map(c=>({c,card:null}))}))}))};
for(const h of [240,360,480]){const result=window.FateMatchLayoutEngine.build(snap,{x:0,y:0,w:1800,h,windowW:1800,windowH:720});for(const zone of result.zones){assert.ok(zone.rect.y+zone.rect.h<=h+1,JSON.stringify({h,rect:zone.rect}));}console.log('All zone rows fit board height '+h);}

for(const [width,height] of [[568,320],[844,390],[800,360],[960,540],[932,430],[1024,768],[390,844]]){
 for(const zoom of [1,.9,.5,.25]){
  const w=Math.ceil(Math.max(1280,width*720/height)/zoom), h=height*w/width;
  window.innerWidth=w;
  window.innerHeight=h;
  window.FateMobileInput.gameHeight=()=>h;
  for(const count of [1,5,10,16]){
   snap.players[0].hand=Array.from({length:count},(_,iid)=>({iid}));
   for(const team of [false,true]){
    window.FATE_FOUR_PLAYER_MODE=team;
    const result=window.FateMatchLayoutEngine.build(snap,{x:0,y:90,w,h:h-170,windowW:w,windowH:h});
    for(const {visualBounds:b} of result.hand.cards){
     assert.ok(b.x>=348 && b.x+b.w<=w-348 && b.y+b.h<=h,JSON.stringify({w,h,count,b}));
    }
    const top=Math.min(...result.hand.cards.map(card=>card.hitRect.y));
    for(const zone of result.zones){
     const bottom=zone.rowsContentRect.y+zone.rowsContentRect.h;
     assert.ok(bottom<top,JSON.stringify({width,height,zoom,count,team,bottom,top}));
    }
   }
  }
 }
}
console.log('Hand clearance passed for 224 phone layouts.');
window.FATE_FOUR_PLAYER_MODE=false;
for(const viewer of [0,1]){
 snap.viewer=viewer;
 for(const w of [1280,1440,1560,1800]){
  window.innerWidth=w;
  window.innerHeight=720;
  window.FateMobileInput.gameHeight=()=>720;
  snap.players.forEach(p=>p.hand=Array.from({length:10},(_,iid)=>({iid})));
  const layout=window.FateMatchLayoutEngine.build(snap,{x:0,y:90,w,h:550,windowW:w,windowH:720});
  assert.equal(layout.zones.length,3);
  for(const {rows,rect:z} of layout.zones){
   assert.equal(rows.length,3);
   for(const row of rows){
    assert.equal(row.cells.length,4);
    for(const {rect:b} of row.cells){
     assert.ok(b.x>=z.x && b.x+b.w<=z.x+z.w+.2);
     assert.ok(b.y>=z.y && b.y+b.h<=layout.hand.clearanceY+.2);
    }
   }
  }
 }
}
console.log('Regular 4/4/4 zones fit both perspectives.');
