/* Custard: turn-scoped negation protection and music-reactive presentation. */
(() => {
  const cat='<svg class="custard-status-cat" viewBox="0 0 64 64" style="width:22px!important;height:22px!important;min-width:22px!important;min-height:22px!important;max-width:22px!important;max-height:22px!important;transform:none!important" aria-hidden="true"><path d="M12 29 10 9l17 12h10L54 9l-2 20c8 19-3 28-20 28S4 48 12 29Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M21 34h2m18 0h2M29 40l3 3 3-3M24 47q4 4 8-1 4 5 8 1M8 38H1m8 7-7 3m53-10h8m-8 7 7 3" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  window.CUSTARD_CAT_ICON=cat;
  window.getCustardStatuses=()=>{
    if(typeof G==='undefined')return [];
    const entries=[...(G._phase7Statuses||[]).filter(s=>s.type==='PAMPERED_KITTY'&&Number(s.remainingOwnerTurns)>0),
      ...(G._phase7CurrentMultiplayer?[]:(G._custardStatuses||[]).filter(s=>s.turn===G.turn))];
    return entries.filter((s,i,a)=>a.findIndex(t=>t.playerIndex===s.playerIndex)===i);
  };
  window.isCustardSourceActive=card=>{
    if(String(card?.id)!=='128'||typeof G==='undefined')return false;
    const iid=String(card.iid);
    if((G._phase7Statuses||[]).some(s=>s.type==='PAMPERED_KITTY'&&Number(s.remainingOwnerTurns)>0&&String(s.sourceIid)===iid))return true;
    return !G._phase7CurrentMultiplayer&&(G._custardStatuses||[]).some(s=>s.turn===G.turn&&String(s.sourceIid)===iid);
  };
  window.canActivateCustard=card=>{
    const uses=Number(card?.counters?.effectUses||0);
    const extra=isLandscapeActive('igb18')&&!card?.counters?.wodnyExtraUseSpent?1:0;
    return uses<2+extra&&!window.getCustardStatuses().some(s=>Number(s.playerIndex)===Number(card.owner));
  };
  window.activateCustard=(card,owner)=>{
    if(!window.canActivateCustard(card))return false;
    card.counters||={};
    if(Number(card.counters.effectUses||0)>=2)card.counters.wodnyExtraUseSpent=true;
    card.counters.effectUses=Number(card.counters.effectUses||0)+1;
    card.effectUsedInitial=true;
    G._custardStatuses=(G._custardStatuses||[]).filter(s=>s.turn===G.turn);
    G._custardStatuses.push({turn:G.turn,playerIndex:owner,sourceIid:card.iid});
    syncMusic();renderGame();return true;
  };
  let songKey=null,nextRetry=0;
  const reducedMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)");
  function unlockAudio(){
    nextRetry=0;
  }
  document.addEventListener?.('pointerdown',unlockAudio,{passive:true});
  document.addEventListener?.('keydown',unlockAudio);
  function syncMusic(){
    const statuses=window.getCustardStatuses();
    const inGame=document.getElementById('s-game')?.classList.contains('active');
    if(!inGame||!statuses.length){if(songKey)stopBh19TurnSong(songKey);songKey=null;return;}
    const key='custard:'+G.turn+':'+statuses[0].sourceIid;
    const playingKey=typeof _bh19TurnSongKey!=='undefined'?_bh19TurnSongKey:null;
    if((songKey!==key || playingKey!==key) && Date.now()>=nextRetry){
      nextRetry=Date.now()+1000;
      const started=playBh19TurnSongOnce(key,'Voice%20Folder/cat.mp3');
      if(started)songKey=key;
    }
  }
  window.getCustardBounceOffset=card=>{
    if(reducedMotion?.matches || !window.isCustardSourceActive(card) || card.faceDown || card.hidden)return 0;
    const audio=typeof _bh19TurnSong!=='undefined'?_bh19TurnSong:null;
    if(!audio || audio.paused || !String(_bh19TurnSongKey||'').startsWith('custard:'))return 0;
    // A playback-clock hop also works when Web Audio analysis is unavailable.
    const phase=(Number(audio.currentTime)||0)*142/60;
    return Math.pow(Math.sin(Math.PI*(phase%1)),1.3)*12;
  };
  // Reuse the board renderer's animation clock. No second per-frame DOM scan or FFT.
  function tick(){
    if(document.hidden)return;
    syncMusic();
    const sources=new Set(window.getCustardStatuses().map(s=>String(s.sourceIid)));
    document.querySelectorAll('.bc').forEach(el=>{
      const on=sources.has(el.dataset.iid)&&!el.classList.contains('face-down-card');
      if(el.classList.contains('fate-custard-bounce')!==on)el.classList.toggle('fate-custard-bounce',on);
    });
  }
  const rainbowColors=["#ff789a","#ffbf69","#ffe880","#84ebad","#70cfff","#ba94ff"];
  window.drawCustardRainbow=(ctx,r,seconds)=>{
    if(reducedMotion?.matches)seconds=0;
    // 24 small rectangles, no filters, gradients, particles or extra animation loop.
    const step=Math.floor(seconds*3),w=r.w/6,h=r.h/6;
    ctx.save();
    for(let i=0;i<6;i++){
      const top=3+Math.sin(seconds*7+i)*1.5;
      const right=3+Math.sin(seconds*7+i+6)*1.5;
      const bottom=3+Math.sin(seconds*7+i+12)*1.5;
      const left=3+Math.sin(seconds*7+i+18)*1.5;
      ctx.fillStyle=rainbowColors[(i+step)%6];
      ctx.fillRect(r.x+i*w,r.y,w+.5,top);
      ctx.fillRect(r.x+r.w-right,r.y+i*h,right,h+.5);
      ctx.fillStyle=rainbowColors[(5-i+step)%6];
      ctx.fillRect(r.x+i*w,r.y+r.h-bottom,w+.5,bottom);
      ctx.fillRect(r.x,r.y+i*h,left,h+.5);
    }
    ctx.restore();
  };
  setInterval(tick,250);
  tick();
})();
