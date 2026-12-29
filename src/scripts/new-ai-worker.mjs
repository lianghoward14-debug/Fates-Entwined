import {chooseCommand} from '../../shared/ai-v4/runtime.mjs';
const planCache={};
self.onmessage=event=>{
  const {id,commands,projection,context}=event.data;
  try{
    let trace=null;
    const command=chooseCommand(commands,projection,{...context,planCache,onDecision:value=>{trace=value;}});
    self.postMessage({id,command,trace});
  }catch(error){self.postMessage({id,error:String(error?.stack || error)});}
};
