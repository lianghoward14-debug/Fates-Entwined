import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../../src/scripts/authoritative-v3-phase7-beta-client.mjs',import.meta.url),'utf8');
const wait=source.slice(source.indexOf('async function waitForInitialView('),source.indexOf('\nfunction report(){'));
const mount=source.slice(source.indexOf('async function mountGameScreen('),source.indexOf('\nfunction returnToWarfrontScreen(){'));
let current=null,mounts=0,closed=false;
const listeners=new Set();
const context=vm.createContext({document:{},setTimeout,clearTimeout,credential:null,screenGeneration:0,activeScreen:null,
 networkAdapter:{view:()=>current},subscribe:fn=>{listeners.add(fn);return()=>listeners.delete(fn);},
 unmountGameScreen(){context.screenGeneration++;},
 waitForCurrentUiBridge:async()=>({mount({adapter}){assert(adapter.view()?.state);assert(closed);mounts++;return {mounted:true};}}),
});
vm.runInContext(wait+'\n'+mount,context);
const pending=context.mountGameScreen({beforeMount:()=>{closed=true;}});
await new Promise(resolve=>setTimeout(resolve,15));
assert.equal(mounts,0,'never mount while the socket has no snapshot');
assert.equal(closed,false,'loading screen stays visible until snapshot');
current={state:{matchId:'four-player'}};
for(const fn of listeners)fn({kind:'snapshot'});
await pending;assert.equal(mounts,1);
current=null;closed=false;
const cancelled=context.mountGameScreen({beforeMount:()=>{closed=true;}});
context.screenGeneration++;
current={state:{matchId:'other'}};
for(const fn of listeners)fn({kind:'snapshot'});
assert.equal(await cancelled,null);assert.equal(mounts,1);
current=null;
const failed=context.mountGameScreen();
for(const fn of listeners)fn({kind:'error',reason:'Seat expired'});
await assert.rejects(failed,/Seat expired/);assert.equal(listeners.size,0);
console.log('PASS: delayed snapshots block mounting; loading closes before mount; cancelled and rejected sessions do not mount');
