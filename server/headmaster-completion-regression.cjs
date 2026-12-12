const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let rollback=0,complete=0;
const ctx=vm.createContext({window:{G:{}},document:{querySelectorAll:()=>[],querySelector:()=>null},Date,console:{error:()=>{}},setTimeout,clearTimeout,requestAnimationFrame:fn=>fn(0),cancelAnimationFrame:()=>{}});
vm.runInContext(fs.readFileSync('src/scripts/render-v2/17-action-presentation.js','utf8'),ctx);
const p=ctx.window.FateActionPresentation;
p.beginConsolidation({tributes:[],card:{},inst:{},commit:()=>{throw Error('Regression: renderer commit failed');},rollback:()=>rollback++,onFinished:()=>complete++});
setTimeout(()=>{assert.equal(rollback,1,'Commit failure must settle the waiting caller exactly once');assert.equal(complete,0,'Failed commits must not run successful cinematics');assert.equal(p.isActive(),false);console.log('PASS: Consolidation commit failure releases caller without waiting 30 seconds');},50);
