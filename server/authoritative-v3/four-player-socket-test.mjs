import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import path from 'node:path';
const port=18793,base='http://127.0.0.1:'+port,dir=mkdtempSync(path.join(tmpdir(),'fate-four-socket-'));
const child=spawn(process.execPath,['server/authoritative-v3/server.mjs'],{windowsHide:true,env:{...process.env,FATE_SERVER_AUTHORITATIVE_V3_ENABLED:'1',FATE_SERVER_AUTHORITATIVE_V3_PHASE7_BETA_ENABLED:'1',FATE_AUTHORITY_V3_BETA_MODE:'unranked',FATE_AUTHORITY_V3_PHASE7_CLIENT_VERSION:'test-four',FATE_AUTHORITY_V3_PHASE7_ALLOW_TEST_IDENTITIES:'1',FATE_AUTHORITY_V3_ALLOW_TEST_MATCHES:'1',FATE_AUTHORITY_V3_PORT:String(port),FATE_AUTHORITY_V3_DATA_DIR:dir},stdio:['ignore','pipe','pipe']});
let logs='';child.stdout.on('data',d=>logs+=d);child.stderr.on('data',d=>logs+=d);
const sockets=[];
async function request(seat,route='',body){const r=await fetch(base+'/v3/beta/four-player/lobbies'+route,{method:body?'POST':'GET',headers:{authorization:'Bearer test:p'+seat,'x-fate-client-version':'test-four','content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});const result=await r.json();assert(r.ok,result.error);return result;}
try{
 let ready=false;for(let n=0;n<100;n++){try{await fetch(base);ready=true;break;}catch{await new Promise(r=>setTimeout(r,100));}}assert(ready,logs);
 let room=await request(0,'',{name:'P0',deckIds:Array(40).fill('08')});const code=room.code;
 for(let seat=1;seat<4;seat++)room=await request(seat,'/'+code+'/join',{name:'P'+seat,deckIds:Array(40).fill('08')});
 for(let seat=0;seat<4;seat++)room=await request(seat,'/'+code+'/action',{type:'ready',revision:room.revision});
 room=await request(0,'/'+code+'/action',{type:'start',revision:room.revision});assert.equal(room.phase,'playing');
 const views=[];
 for(let seat=0;seat<4;seat++){
  const own=await request(seat,'/'+code),credential=own.credential;assert.equal(credential.playerId,'p'+seat);assert(!JSON.stringify(own).includes('tokenHash'));
  const ws=new WebSocket(base.replace('http','ws')+'/v3/beta/socket');sockets.push(ws);views[seat]=[];
  ws.addEventListener('message',e=>views[seat].push(JSON.parse(e.data)));
  await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
  ws.send(JSON.stringify({kind:'hello',protocolVersion:3,clientVersion:'test-four',...credential}));
 }
 async function waitFor(fn){for(let n=0;n<100;n++){if(fn())return;await new Promise(r=>setTimeout(r,50));}throw new Error('Timed out: '+logs+' '+JSON.stringify(views.map(v=>v.slice(-1))));}
 await waitFor(()=>views.every(v=>v.some(m=>m.kind==='snapshot')));
 for(let seat=0;seat<4;seat++){const v=views[seat].find(m=>m.kind==='snapshot');assert.equal(v.playerIndex,seat===3?1:0);assert.equal(v.state.players[v.playerIndex].id,'p'+seat);}
 const opening=views[0].find(m=>m.kind==='snapshot');
 if(opening.state.phase==='coin'){
  const winner=opening.state.coinFlip.winner;
  const captain=winner===1?3:(opening.state.fourPlayer.alliedCaptainSeat??0);
  sockets[captain].send(JSON.stringify({kind:'command',command:{type:'CHOOSE_TURN_ORDER',payload:{goFirst:winner===0},matchId:opening.matchId,commandId:'order',expectedRevision:opening.revision}}));
  await waitFor(()=>views.every(v=>v.some(m=>m.commandId==='order'&&m.kind==='accepted')));
 }
 for(let seat=0;seat<3;seat++){
  const latest=views[seat].filter(m=>m.state).at(-1);
  sockets[seat].send(JSON.stringify({kind:'command',command:{type:'END_TURN',payload:{},matchId:latest.matchId,commandId:'end'+seat,expectedRevision:latest.revision}}));
  await waitFor(()=>views.every(v=>v.some(m=>m.commandId==='end'+seat && m.kind==='accepted')));
 }
 assert(views.every(v=>v.filter(m=>m.state).at(-1).state.activePlayer===1));
 console.log('PASS: HTTP lobby -> four WebSocket clients -> private views -> 3/3 end-turn broadcasts');
}finally{for(const ws of sockets)ws.close();child.kill();}
