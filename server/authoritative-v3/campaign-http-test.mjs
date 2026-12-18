import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
const dir=mkdtempSync(path.join(tmpdir(),'fate-campaign-')),port=18794,base='http://127.0.0.1:'+port;
let child,logs='',ws;
async function launch(){
  child=spawn(process.execPath,['server/authoritative-v3/server.mjs'],{windowsHide:true,env:{...process.env,FATE_SERVER_AUTHORITATIVE_V3_ENABLED:'1',FATE_SERVER_AUTHORITATIVE_V3_PHASE7_BETA_ENABLED:'1',FATE_AUTHORITY_V3_BETA_MODE:'unranked',FATE_AUTHORITY_V3_PHASE7_CLIENT_VERSION:'campaign-test',FATE_AUTHORITY_V3_PHASE7_ALLOW_TEST_IDENTITIES:'1',FATE_AUTHORITY_V3_ALLOW_TEST_MATCHES:'1',FATE_AUTHORITY_V3_PORT:String(port),FATE_AUTHORITY_V3_DATA_DIR:dir},stdio:['ignore','pipe','pipe']});
  child.stdout.on('data',d=>logs+=d);child.stderr.on('data',d=>logs+=d);
  for(let i=0;i<100;i++){try{await fetch(base+'/health');return;}catch{await new Promise(r=>setTimeout(r,50));}}
  throw Error(logs);
}
async function stop(){if(child&&child.exitCode===null){const ended=new Promise(r=>child.once('exit',r));child.kill();await ended;}}
async function request(who,route='',body){const response=await fetch(base+'/v3/beta/campaigns'+(route?'/'+route:''),{method:body?'POST':'GET',headers:{authorization:'Bearer test:'+who,'content-type':'application/json','x-fate-client-version':'campaign-test'},...(body?{body:JSON.stringify(body)}:{})});const result=await response.json();assert(response.ok,result.error);return result;}
try{
  await launch();let run=await request('host','',{name:'HTTP expedition',playerName:'Host'}),id=run.id;
  run=await request('ally',id+'/join',{playerName:'Ally'});
  run=await request('host',id+'/action',{type:'ready',revision:run.revision});
  run=await request('ally',id+'/action',{type:'ready',revision:run.revision});
  run=await request('host',id+'/action',{type:'confirm',revision:run.revision});
  assert.equal(run.phase,'map');await stop();await launch();
  const saved=await request('host');assert(saved.campaigns.some(c=>c.id===id));
  run=await request('host',id);assert.equal(run.phase,'map');assert.equal(run.inventory.deck.length,40);
  await request('ally',id);
  run=await request('host',id+'/action',{type:'ready',revision:run.revision});
  run=await request('ally',id+'/action',{type:'ready',revision:run.revision});
  run=await request('host',id+'/action',{type:'start',revision:run.revision});
  assert.equal(run.phase,'battle');assert(run.credential.token);
  ws=new WebSocket(base.replace('http','ws')+'/v3/beta/socket');
  const snapshot=new Promise((resolve,reject)=>{const deadline=setTimeout(()=>reject(Error('No campaign snapshot: '+logs)),5000);ws.onmessage=e=>{const message=JSON.parse(e.data);if(message.kind==='snapshot'){clearTimeout(deadline);resolve(message);}};});
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
  ws.send(JSON.stringify({kind:'hello',protocolVersion:3,clientVersion:'campaign-test',...run.credential}));
  const view=await snapshot;assert.equal(view.state.campaign.id,id);assert.equal(view.state.fourPlayer.seats.length,4);assert.deepEqual(view.state.fourPlayer.seats.map(s=>s.kind),['human','human','empty','ai']);assert.equal(view.state.fourPlayer.seats[2].hand.length,0);assert.equal(view.state.moralePressure.morale[1],300);
  async function connect(who){
    const player=await request(who,id);
    const socket=new WebSocket(base.replace('http','ws')+'/v3/beta/socket');
    return new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error('Missing snapshot')),5000);
      socket.onopen=()=>socket.send(JSON.stringify({kind:'hello',protocolVersion:3,clientVersion:'campaign-test',...player.credential}));
      socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.kind==='snapshot'){clearTimeout(timeout);resolve({socket,state:m.state});}};
    });
  }
  async function checkLoss(hearts){
    for(let i=0;i<60;i++){
      await new Promise(r=>setTimeout(r,50));
      run=await request('host',id);
      if(run.phase!=='battle')break;
    }
    assert.equal(run.phase,'map');assert.equal(run.endurance,hearts);const r=run.lastResult;
    assert.equal(r.timedTurns,0);
    assert.equal(r.points,Math.floor((1100+2*r.morale)/4));
    assert.equal(run.score,run.history.reduce((sum,h)=>sum+h.points,0));
    assert.equal(run.lastResult.forfeit,true);
    assert.equal((await request('ally',id)).endurance,hearts);
  }
  const ally=await connect('ally');
  ally.socket.send(JSON.stringify({kind:'command',command:{matchId:run.matchId,expectedRevision:ally.state.revision,commandId:'ally-concede',type:'CONCEDE',payload:{}}}));
  await checkLoss(4);ally.socket.close();ws.close();
  for(const [who,type] of [['host','ready'],['ally','ready'],['host','start']])run=await request(who,id+'/action',{type,revision:run.revision});
  const both=await Promise.all(['host','ally'].map(connect));
  both.forEach(p=>p.socket.close());await checkLoss(3);
  run=await request('host','',{name:'Three-player expedition',playerName:'Host'});id=run.id;
  for(const who of ['ally','third'])run=await request(who,id+'/join',{playerName:who});
  for(const type of ['confirm','start']){
    for(const who of ['host','ally','third'])run=await request(who,id+'/action',{type:'ready',revision:run.revision});
    run=await request('host',id+'/action',{type,revision:run.revision});
  }
  const group=await Promise.all(['host','ally','third'].map(connect));
  group[2].socket.close();await checkLoss(4);
  assert.equal((await request('third',id)).endurance,4);
  group[0].socket.close();group[1].socket.close();
  console.log('PASS: third ally exit, durable restart, party rejoin, ally concession and simultaneous exits');
}finally{ws?.close();await stop();}
