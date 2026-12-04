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
  const view=await snapshot;assert.equal(view.state.campaign.id,id);assert.equal(view.state.fourPlayer.seats.length,4);assert.deepEqual(view.state.fourPlayer.seats.map(s=>s.kind),['human','human','empty','ai']);assert.equal(view.state.fourPlayer.seats[2].hand.length,0);assert.equal(view.state.moralePressure.morale[1],400);
  console.log('PASS: campaign HTTP lobby, durable restart, party rejoin, real four-seat battle startup');
}finally{ws?.close();await stop();}
