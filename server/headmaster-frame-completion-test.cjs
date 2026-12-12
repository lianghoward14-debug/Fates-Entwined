const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('src/scripts/render-v2/17-action-presentation.js','utf8');const start=src.indexOf('  function onPresentationFrame('),end=src.indexOf('  function commitWithoutPresentation',start);
for(const frozen of [true,false]){
 let now=0,id=0,commits=0,finishes=0;const jobs=new Map();const add=(fn,delay)=>{const key=++id;jobs.set(key,{fn,at:now+delay});return key;};
 const ctx=vm.createContext({window:{G:{_fourPlayerOnline:{}}},nowMs:()=>now,round:Math.round,longTaskSnapshot:()=>null,console,endAnimationPhase:()=>{},finish:()=>finishes++,requestAnimationFrame:fn=>frozen?++id:add(fn,16),cancelAnimationFrame:key=>jobs.delete(key),setTimeout:add,clearTimeout:key=>jobs.delete(key),commit:()=>commits++});
 vm.runInContext(src.slice(start,end),ctx);vm.runInContext('scheduleCommit({},commit,1000,1100)',ctx);
 while(jobs.size){const [key,job]=[...jobs].sort((a,b)=>a[1].at-b[1].at)[0];jobs.delete(key);now=job.at;job.fn(now);assert(now<2000);}
 assert.equal(commits,1);assert.equal(finishes,1);assert(now>=1100,'Do not shorten the animation');
}
console.log('PASS: Headmaster consolidation completes once with normal or stalled render frames, without shortening motion');
