/* Small nautical cues for the Headmaster menus, using the game's SFX bus. */
(()=>{
 let lastClick=0;
 const profile=label=>/start/i.test(label)?'departure':/leave|close|back|cancel/i.test(label)?'return':/remove|vacate/i.test(label)?'release':/random/i.test(label)?'shuffle':/ready/i.test(label)?'ready':/join|host/i.test(label)?'boarding':/refresh/i.test(label)?'refresh':/ai|seat/i.test(label)?'crew':'select';
 window.playHeadmasterUiSound=function(label){
  try{
   const ctx=getAudioCtx();if(ctx.state==='suspended')void ctx.resume();
   const now=ctx.currentTime,out=ctx.createGain();
   out.gain.value=(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:.8)*.48;
   out.connect(getSfxBus(ctx).input);
   const kind=profile(String(label||''));
   function note(f,at,duration,volume=1,metal=false){
    for(const [partial,level]of (metal?[[1,1],[2.76,.14],[4.1,.04]]:[[1,1],[1.5,.09]])){
     const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.setValueAtTime(f*partial,now+at);if(!metal)osc.frequency.exponentialRampToValueAtTime(f*partial*.65,now+at+duration);
     gain.gain.setValueAtTime(.0001,now+at);gain.gain.exponentialRampToValueAtTime(Math.max(.0001,volume*level),now+at+.006);gain.gain.exponentialRampToValueAtTime(.0001,now+at+duration);
     osc.connect(gain);gain.connect(out);osc.start(now+at);osc.stop(now+at+duration+.02);
    }
   }
   if(kind==='departure'){note(660,0,.6,.55,true);note(880,.16,.7,.45,true);}
   else if(kind==='boarding'){note(330,0,.09,.7);note(740,.06,.32,.38,true);}
   else if(kind==='ready'){note(830,0,.34,.4,true);note(1107,.07,.26,.19,true);}
   else if(kind==='shuffle'){[0,.04,.08].forEach((t,i)=>note(480+i*65,t,.075,.4));}
   else if(kind==='refresh'){note(560,0,.1,.45);note(700,.055,.16,.3,true);}
   else if(kind==='crew'){note(270,0,.1,.65);note(390,.045,.15,.35);}
   else if(kind==='return'||kind==='release'){note(430,0,.12,.45);note(270,.045,.13,.35);}
   else {note(360,0,.09,.55);note(960,.015,.18,.13,true);}
   setTimeout(()=>out.disconnect(),1200);
  }catch(error){/* Audio may be unavailable until the first user gesture. */}
 };
 const original=playSfx;
 playSfx=function(name,...args){
  if(performance.now()-lastClick<160&&/^(uiClick|tabSwitch|cardSelect|modalConfirm|modalCancel|startGame)$/.test(name))return;
  return original.call(this,name,...args);
 };
 document.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button||button.disabled)return;
  const modal=button.closest('#modal');
  const headmaster=button.closest('#fourplayer-lobby,.four-seat-target')||modal?.querySelector('.company-office,.four-lobby-browser,.headmaster-match')||(modal&&/headmaster[’']s challenge/i.test(modal.textContent));
  if(!headmaster)return;
  menuClickEvents.delete(event);lastClick=performance.now();window.playHeadmasterUiSound(button.textContent.trim()||button.getAttribute('aria-label'));
 },true);
})();

// Personal ready acknowledgement, separate from the team's turn-transition sound.
window.playHeadmasterAllyReadyCue=function(){
 try{const ctx=getAudioCtx();if(ctx.state==='suspended')void ctx.resume();const out=ctx.createGain(),now=ctx.currentTime;
 out.gain.value=(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:.8)*.28;out.connect(getSfxBus(ctx).input);
 for(const [freq,at] of [[690,0],[920,.055]]){const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,now+at);gain.gain.exponentialRampToValueAtTime(.55,now+at+.006);gain.gain.exponentialRampToValueAtTime(.0001,now+at+.12);osc.connect(gain);gain.connect(out);osc.start(now+at);osc.stop(now+at+.14);}
 setTimeout(()=>out.disconnect(),350);
 }catch(e){}
};
