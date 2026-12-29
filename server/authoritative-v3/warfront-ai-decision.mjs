import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {chooseCommand} from '../../shared/ai-v4/runtime.mjs';
import {immediate} from '../../shared/ai-v4/immediate.mjs';

// The driver provides one cache per seat and turn. Reuse an idle worker
// across moves so the planner can finish a sequence after its first card.
const idle=new WeakMap();
export function chooseWarfrontCommand(legal,projection,context){
  return new Promise((resolve,reject)=>{
    const cache=context.planCache;
    const prior=idle.get(cache);
    if(prior){clearTimeout(prior.expiry);idle.delete(cache);}
    const worker=prior?.worker||new Worker(new URL(import.meta.url),{
      workerData:{rival:true},
      resourceLimits:{maxOldGenerationSizeMb:128,maxYoungGenerationSizeMb:16}
    });
    worker.ref();
    let settled=false,candidate=null,candidateTimer=null;
    const finish=(command,error,complete=false)=>{
      if(settled)return;
      settled=true;clearTimeout(timer);clearTimeout(candidateTimer);
      worker.off('message',receive);
      worker.off('error',fail);
      worker.off('exit',exit);
      if(complete&&cache&&command&&command.type!=='END_TURN'&&!idle.has(cache)){
        const expiry=setTimeout(()=>{
          if(idle.get(cache)?.worker===worker)idle.delete(cache);
          void worker.terminate();
        },5000);
        expiry.unref();
        idle.set(cache,{worker,expiry});
        worker.unref();
      }else void worker.terminate();
      if(command)resolve(command);else reject(error||new Error('Warfront AI produced no move'));
    };
    const timer=setTimeout(()=>finish(candidate,new Error('Warfront AI decision timed out')),Math.max(250,Math.min(4000,Number(context.decisionMs)||4000)));
    function receive(message){
      if(message.kind==='candidate'){
        candidate=message.command;
        if(candidate&&context.canonicalState?.fourPlayer&&!candidateTimer)
          candidateTimer=setTimeout(()=>finish(candidate),200);
      }else finish(message.command||candidate,null,true);
    }
    const fail=error=>finish(candidate,error);
    const exit=code=>fail(new Error('Warfront AI worker exited: '+code));
    worker.on('message',receive);
    worker.once('error',fail);
    worker.once('exit',exit);
    try{worker.postMessage({legal,projection,context});}catch(error){fail(error);}
  });
}
if(!isMainThread&&workerData?.rival){
  const planCache={};
  parentPort.on('message',({legal,projection,context})=>{
    const candidate=immediate(legal,context.canonicalState,context.playerIndex,context);
    parentPort.postMessage({kind:'candidate',command:candidate});
    parentPort.postMessage({kind:'final',command:chooseCommand(legal,projection,{...context,planCache})});
  });
}
