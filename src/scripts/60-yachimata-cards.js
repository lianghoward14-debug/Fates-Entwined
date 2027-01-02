/* Yachimata card interactions shared by local play and the live UI. */
(() => {
  const data={
    MOBILE_UMBRELLA:['141','Mobile Umbrella','Redirects the next opposing single-card effect to this Supporter.','M2 13a10 10 0 0 1 20 0Q19 10 16 13Q12 10 8 13Q5 10 2 13ZM12 2v1m0 9v7a2 2 0 0 0 4 0M8 13Q8 6 12 3Q16 6 16 13'],
    POOP_THROW:['140','Poop Throw','Your hand is shuffled and obscured for one turn.','M32 8C40 8 46 13 46 19C46 23 44 26 41 28C51 28 57 34 55 41C63 44 64 52 59 58H9C2 58 0 51 7 45C4 37 11 29 21 29C18 25 17 21 19 17C21 11 26 8 32 8Z M13 45H51M20 29H42'],
    POISON_POISON_FRUIT:['129','Poison Poison Fruit','The affected side has half its normal timer on its next turn.','M3 13C3 2 21 2 21 13Q12 16 3 13ZM9 15L8 21Q12 23 16 21L15 15M7 10h1M11 7h1M16 10h1'],
    DOCILE_TEMPERAMENT:['135','Docile Temperament','On your next Call to Arms, you may reroll the offered cards once.','M4 10a8 8 0 0 1 14-4l2 3M20 3v6h-6M20 14a8 8 0 0 1-14 4l-2-3M4 21v-6h6'],
    TO_DECEIVE:['139','To Deceive','During your next turn, you may set Supporters face down. Their effects still work.','M3 3l9 5 9-5-3 14-6 5-6-5ZM7 12l3 2m7-2-3 2']
  };
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon=type=>`<svg viewBox="0 0 ${type==="POOP_THROW"?"64 64":"24 24"}" width="24" height="24" aria-hidden="true"><path d="${data[type]?.[3]||'M12 3v18M3 12h18'}" fill="none" stroke="currentColor" stroke-width="${type==="POOP_THROW"?4.6:1.5}" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  const seatFor=player=>player===1?3:window.getFourPlayerActingSeat?.()??G._fourPlayerOnline?.seatId;
  const statuses=()=>G._phase7CurrentMultiplayer?(G._phase7Statuses||[]):(G._yachimataStatuses||[]);
  window.getYachimataStatus=(type,player,seat=seatFor(player))=>statuses().find(s=>s.type===type&&s.playerIndex===player&&(s.seatId==null||s.seatId===seat)&&(s.expiresTurn==null||G.turn<=s.expiresTurn));
  window.canSlyFoxSetFaceDown=(card,player)=>{
    if(card?.id==='141')return true;
    const s=window.getYachimataStatus('TO_DECEIVE',player);
    return card?.type==='Supporter'&&!!s&&G.turn>=s.activeFromTurn;
  };
  window.getYachimataTimerMultiplier=()=>{
    const s=window.getYachimataStatus('POISON_POISON_FRUIT',G.currentPlayer,null);
    return s&&Number(G.turn)===Number(s.activeFromTurn)?0.5:1;
  };
  window.consumeDocileTemperament=player=>{
    const s=window.getYachimataStatus('DOCILE_TEMPERAMENT',player);
    if(s)G._yachimataStatuses=(G._yachimataStatuses||[]).filter(x=>x!==s);
    return !!s;
  };
  window.poopThrowIcon=()=>icon('POOP_THROW');
  window.mobileUmbrellaIcon=()=>icon('MOBILE_UMBRELLA');
  window.umbrellaBanners=(board,viewer)=> (board||[]).flat(2)
    .filter(c=>c && (c._umbrellaReady||c.counters?.umbrellaReady) &&
      (!(c.faceDown||c._umbrellaPrivate||c.counters?.umbrellaPrivate) || viewer===(c.controller??c.owner)))
    .map(c=>({type:'MOBILE_UMBRELLA',sourceIid:c.iid,statusId:'umbrella:'+c.iid,
      playerIndex:c.controller??c.owner,sourceController:c.controller??c.owner,remaining:1}));
  window.getYachimataBanners=()=>statuses().concat(window.umbrellaBanners(G.board,G._isSpectator?null:getPerspectivePlayerIndex())).filter(s=>data[s.type]&&(s.type!=='POOP_THROW'||(s.activeFromTurn===G.turn&&s.playerIndex===G.currentPlayer))&&(s.expiresTurn==null||G.turn<=s.expiresTurn)
    &&(s.seatId==null||s.playerIndex===1||s.seatId===(window.getFourPlayerStatusSeat?.()??seatFor(0))))
    .map(s=>({icon:icon(s.type),label:data[s.type][1],cardName:CARDS.find(c=>c.id===data[s.type][0])?.name,
      cardAbility:data[s.type][1],cardEffect:data[s.type][2],owner:s.playerIndex,sourceIid:s.sourceIid,
      statusInstanceKey:s.statusId||s.type+':'+s.playerIndex,extraClass:'effect-pill-yachimata'}));

  window.showMagicSteakPicker=(options,select)=>{
    const groups=[0,1].map(player=>`<section class="tanaka-side"><h3>${esc(G.players[player]?.name||'Player '+(player+1))}</h3><div>${options.filter(o=>Number(o.displayOwner??o.playerIndex)===player).map(o=>`<button type="button" class="tanaka-status" data-status="${esc(o.value)}"><span class="tanaka-status-icon">${icon(o.type)}</span><span><strong>${esc(o.label)}</strong><small>${esc(o.description||'Clear this active status effect.')}</small></span><span aria-hidden="true">↗</span></button>`).join('')||'<p class="tanaka-empty">No active status effects</p>'}</div></section>`).join('');
    showModal('Magic Steak',`<section class="tanaka-picker"><header><img src="pfp/card-132-portrait.png?v=20261211" alt="Chef Tanaka"><div><span>CHEF TANAKA</span><h2>Magic Steak</h2><p>Recover <strong>28 Morale</strong>. You may also remove one status effect.</p></div></header><div class="tanaka-status-columns">${groups}</div>${options.some(o=>o.value==="healOnly")?'<button type="button" class="tanaka-status" data-status="healOnly" style="margin-top:16px;justify-content:center;border-color:#bca163"><strong>Recover 28 Morale only</strong></button>':""}</section>`,[],{immediate:true});
    document.querySelectorAll('.tanaka-status').forEach(button=>button.onclick=()=>{playSfx('cardSelect');closeModal();select(button.dataset.status);});
  };
  function localChoices(viewer){
    const choices=[];
    const add=(label,owner,clear,description='',type='',displayOwner=owner)=>choices.push({value:String(choices.length),label,displayOwner,playerIndex:Number(owner)||0,clear,description,type});
    for(const s of G._yachimataStatuses||[])if(s.expiresTurn==null||s.expiresTurn>=G.turn)add(data[s.type][1],s.playerIndex,()=>G._yachimataStatuses=G._yachimataStatuses.filter(x=>x!==s),data[s.type][2],s.type);
    if(G._timeStopSide===0 || G._timeStopSide===1)
      add('Time Stop',G._timeStopSide,()=>{G._timeStopSide=null;},'Skip the next draw and timed effects.');
    for(const status of window.umbrellaBanners(G.board,viewer)){
      const guard=G.board.flat(2).find(c=>c?.iid===status.sourceIid);
      add('Mobile Umbrella',status.playerIndex,()=>{
        guard._umbrellaReady=false;
        if(guard.counters)guard.counters.umbrellaReady=0;
      },data.MOBILE_UMBRELLA[2],status.type);
    }
    for(const wall of G._southWindMoraleBlocks || (G._southWindMoraleBlock?[G._southWindMoraleBlock]:[]))add('Shield Wall',wall.sourcePlayer,()=>{G._southWindMoraleBlocks=(G._southWindMoraleBlocks||[wall]).filter(x=>x!==wall);G._southWindMoraleBlock=G._southWindMoraleBlocks.at(-1)||null;},'Prevents Morale damage.');
    if(G.oppSuppressedNextTurn)add('Semper Fidelis',G.suppressTarget,()=>{G.oppSuppressedNextTurn=false;G.suppressTarget=null;},'Supporter effects are suppressed.','',1-G.suppressTarget);
    for(const [key,label] of [['_custardStatuses','Pampered Kitty'],['_bh19HighTStatuses','High-T'],['_administrativeBloatEffects','Administrative Bloat'],['_fortCalvinActive','Fort Calvin Watcher'],['_revolutionaryFlipGains','The Revolution Victorious!']]){
      for(const s of G[key]||[])if((s.turn==null||s.turn===G.turn)&&(s.remaining==null||s.remaining>0)){
        const affected=key==='_administrativeBloatEffects'?s.target:(s.playerIndex??s.owner??s.targetPlayer);
        const displayOwner=key==='_administrativeBloatEffects'?(s.sourceOwner??1-affected):affected;
        add(label,affected,()=>G[key]=G[key].filter(x=>x!==s),'','',displayOwner);
      }
    }
    if(G._bh21Concealment)add('The Vast Taklamakan',G._bh21Concealment.targetPlayer,()=>G._bh21Concealment=null,'','',G._bh21Concealment.sourceController??1-G._bh21Concealment.targetPlayer);
    if(G._artilleryLockTurnsLeft>0)add('Artillery Distance',G._artilleryLockOwner,()=>{G._artilleryLockTurnsLeft=0;G._artilleryLockedZone=null;},'','',1-G._artilleryLockOwner);
    for(const b of G.blockedCells||[])add(b.type==='zoe'?'Do Not Disturb':'Blocked Square',b.owner,()=>G.blockedCells=G.blockedCells.filter(x=>x!==b));
    for(const [iid,s] of Object.entries(G._riveraActiveEffects||{}))add('Colonel Rivera',s.owner,()=>delete G._riveraActiveEffects[iid]);
    for(let player=0;player<2;player++){
      const p=G.players[player];
      const maja=G._majaSupportBoost;
      if(maja?.owner===player&&maja.turn===G.turn)add('Oblique Order',player,()=>{G.extraSupportsThisTurn=Math.max(0,Number(G.extraSupportsThisTurn||0)-Number(maja.extraSupports||2));G._majaSupportBoost=null;G.majaEffectThisTurn=false;});
      const selva=G._selvaSupportBoosts?.[player];
      if(selva?.turn===G.turn&&selva.extraSupports>0)add('A New Pacifica',player,()=>{G.extraSupportsThisTurn=Math.max(0,Number(G.extraSupportsThisTurn||0)-selva.extraSupports);G._selvaSupportBoosts[player]=null;});
      if(G.erbsActive?.[player])add('Hard Times, Strong Men',player,()=>G.erbsActive[player]=false);
      const ballads=G._balladEffects?.[player];
      for(const fx of Array.isArray(ballads)?ballads:ballads?[ballads]:[])if(fx.active&&!fx.ended)add('A Noble Effort at a Ballad',player,()=>{fx.active=false;fx.ended=true;});
      const blame=G._blameGameEffects?.[player];
      if(blame?.active&&blame.turnsLeft>0)add('The Blame Game',player,()=>{blame.active=false;blame.turnsLeft=0;});
      if(p._merchantDrawPhases>0)add('Merchant Draw Penalty',player,()=>p._merchantDrawPhases=0);
      if(p._emeraldDrawPhaseLocked)add('Draw Phase Locked',player,()=>p._emeraldDrawPhaseLocked=false);
      if(G._moralePressure?.pendingBladeDance?.[player])add('Blade Dance',player,()=>{G._moralePressure.pendingBladeDance[player]=0;forEachBoardCard(c=>{if(c.owner===player)c._doubleNextMoraleDamage=false;});});
    }
    return choices;
  }
  // Coordinates are normalized so the same impact can play on any viewport.
  function poopImpact(ctx,w,h,t,variant=0){
    let seed=731;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    const hits=[
      [[.5,.46,.53,0]],
      [[.22,.34,.34,0],[.77,.56,.36,85],[.49,.42,.41,165]],
      [[.14,.72,.27,0],[.37,.54,.32,50],[.57,.38,.35,100],[.83,.24,.3,145],[.73,.72,.27,185]]
    ][variant];
    const unit=Math.sqrt(w*h);

    ctx.save();
    ctx.globalAlpha=Math.max(0,Math.min(1,(1160-t)/300));
    for(const [x,y,size,delay] of hits){
      const age=t-delay;
      if(age<0)continue;
      const burst=Math.min(1,age/115),r=size*unit;
      ctx.save();
      ctx.translate(x*w,y*h+Math.pow(age/1100,3)*h*.19);
      ctx.lineJoin='round';
      function blob(px,py,a,b,angle,color,points){
        ctx.save();
        ctx.translate(px,py);
        ctx.rotate(angle);
        ctx.beginPath();
        const vertices=[];
        for(let i=0;i<points;i++){
          const theta=i*Math.PI*2/points;
          const radius=points>20 ? .68+rand()*.22+(i%3===0?rand()*.49:0) : .76+rand()*.35;
          const dx=Math.cos(theta)*a*radius,dy=Math.sin(theta)*b*radius;
          vertices.push([dx,dy]);
        }
        const last=vertices[points-1];
        ctx.moveTo((last[0]+vertices[0][0])/2,(last[1]+vertices[0][1])/2);
        for(let i=0;i<points;i++){
          const [a,b]=vertices[i],[c,d]=vertices[(i+1)%points];
          ctx.quadraticCurveTo(a,b,(a+c)/2,(b+d)/2);
        }
        ctx.closePath();
        ctx.fillStyle=color;
        ctx.strokeStyle='#25160f';
        ctx.lineWidth=Math.max(1,unit*.005);
        ctx.stroke();ctx.fill();
        ctx.restore();
      }
      const expand=1-(1-burst)**3;
      blob(0,0,r*expand*1.18,r*expand,variant===2?-.55:0,'#503425',84);
      for(let i=0;i<13;i++){
        const dx=(rand()-.5)*r*1.55,dy=rand()*r*.43;
        const len=(.14+rand()*.56)*r*Math.min(1,age/740);
        ctx.beginPath();ctx.lineCap='round';ctx.lineWidth=(.025+rand()*.085)*r;
        ctx.strokeStyle='#503425';ctx.moveTo(dx*expand,dy);ctx.lineTo(dx*expand,dy+len);ctx.stroke();
      }
      for(let i=0;i<80;i++){
        const angle=rand()*Math.PI*2,dist=rand()*1.95*r*(1-(1-Math.min(1,age/255))**3);
        const a=(.009+rand()**3*.14)*r;
        const px=Math.cos(angle)*dist*1.38,py=Math.sin(angle)*dist+age*age*.00000029*h*rand();
        const color=['#372219','#704a32','#593c2b','#855837'][i%4];
        blob(px,py,a*(i%3===0?2.3:1),a*.78,angle+age*.003,color,9);
        if(a>r*.06){
          ctx.fillStyle='#bb8759';ctx.beginPath();ctx.ellipse(px-a*.22,py-a*.33,a*.31,a*.1,-.4,0,Math.PI*2);ctx.fill();
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function playPoopImpact(parent,variant=0){
    const layer=document.createElement('canvas');
    layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:100000';
    if(parent===document.body)layer.style.position='fixed';
    parent.appendChild(layer);
    const ctx=layer.getContext('2d');
    const start=performance.now();
    function frame(now){
      const t=now-start;
      if(t>=1160||!layer.isConnected){layer.remove();return;}
      if(layer.width!==layer.clientWidth||layer.height!==layer.clientHeight){
        layer.width=layer.clientWidth;layer.height=layer.clientHeight;
      }
      ctx.clearRect(0,0,layer.width,layer.height);
      poopImpact(ctx,layer.width,layer.height,t,variant);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  const throws=new WeakMap();
  window.syncPoopThrow=(match,key)=>{
    if(!key){throws.delete(match);return;}
    if(throws.get(match)===key)return;
    throws.set(match,key);
    if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    const shot=document.createElement('img');
    shot.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 410 330">
      <g fill="#493b32" stroke="#120d09" stroke-width="5" stroke-linecap="round">
        <path d="M167 23C250 -14 319 49 260 133C348 150 395 195 344 212C402 216 423 282 377 295Q208 341 31 299C-14 288 4 222 81 214C27 188 98 143 142 136C83 82 252 77 167 23Z"/>
        <path d="M75 214l29 8m10 3 17 4m213-17-36 9m-19 4-28 4m-98 49 49-3M72 257q10 13 43 9m115-100 17-5m-95 38 49 4m-12-70 21-3m121 141 4-4"/>
      </g></svg>`);
    shot.alt='';
    shot.style.cssText='position:fixed;pointer-events:none;z-index:99999;top:50%;left:50%;width:min(33vw,36vh);filter:drop-shadow(0 8px 12px #28110088)';
    document.body.appendChild(shot);
    window.playSfx?.('poopThrow');
    const flight=shot.animate([
      {transform:'translate(-50%,-85%) translateY(-35vh) scale(.08) rotate(-115deg)'},
      {offset:.22,transform:'translate(-70%,-55%) translateY(-37vh) scale(.45) rotate(-55deg)'},
      {transform:'translate(-50%,-50%) scale(2.1,1.75) rotate(12deg)'}
    ],{duration:250,fill:'both'});
    flight.onfinish=()=>{
      shot.remove();
      window.playSfx?.('poopSmash');
      playPoopImpact(document.body);
    };
  };
  window.syncLocalPoopThrow=player=>{
    if(G._isSpectator||G.aiEnabled&&player===G.aiPlayer)return;
    window.syncPoopThrow(document,window.isPoopHand(player)?G.turn+'-'+player:null);
  };
  window.isPoopHand=player=>{
    const status=window.getYachimataStatus('POOP_THROW',player,null);
    return !!status && G.currentPlayer===player && G.turn===status.activeFromTurn;
  };
  window.redirectMobileUmbrella=(target,player)=>{
    if(!target || target.owner===player)return target;
    const guard=G.board.flat(2).find(c=>c?.owner===target.owner && (c?._umbrellaReady || c?.counters?.umbrellaReady) && !isSupporterEffectSuppressed(c));
    if(!guard)return target;
    guard._umbrellaReady=false;
    if(guard.counters)guard.counters.umbrellaReady=0;
    guard.faceDown=false;
    return guard;
  };
  window.resolveSinglePick=(callback,card,z,r,c)=>{
    const target=window.redirectMobileUmbrella(card,G.currentPlayer);
    if(target===card)return callback(card,z,r,c);
    const pos=getBoardCardPosition(target);
    return callback(target,pos.z,pos.r,pos.c);
  };
  window.tickSocietalParasites=(player,onlySource)=>{
    const cards=G.board.flat(2).filter(Boolean);
    for(const source of cards){
      if((onlySource && source!==onlySource) || !source._parasiteTarget || source.owner!==player)continue;
      const target=cards.find(c=>c.iid===source._parasiteTarget);
      if(!target){delete source._parasiteTarget;continue;}
      if(isSupporterEffectSuppressed(source)||isTargetImmuneToEffectOwner(source,player))continue;
      const fate=target.currentFate??target.fate;
      const pos=getBoardCardPosition(target);
      const empty=fate<=0 || (pos && getEffectiveFate(target,pos.z)<=0);
      if(empty || setCardFateValue(target,fate-1,player)){
        if(!empty)modifyFate(source,1,'permanent',player);
        if(!isHiddenEffectForViewer(source)){
          for(const card of [source,target])flashCardEffect(card,'societal_parasite',{label:'Societal Parasite',soundKey:'neet:'+source.iid+':'+G.turn});
        }
      }
    }
  };
  window.resolveYachimataCard=async(card,player)=>{
    const id=String(card._whisperCopiedEffectId||card.id),type=Object.keys(data).find(k=>data[k][0]===id);
    if(id==='141'){card._umbrellaPrivate=!!card.faceDown;card._umbrellaReady=true;return;}
    if(id==='142'){
      const eligible=c=>!!c && c!==card && !isTargetImmuneToEffectOwner(c,player);
      const link=async c=>{
        if(!c)return;
        if(c.owner!==player && !G._suppressEffectPrompt && typeof checkReactions==='function'
          && !await checkReactions('targeting_effect',{card,sourceOwner:player,target:c,affectedOwners:[c.owner]}))return;
        card._parasiteTarget=c.iid;
        if(!isHiddenEffectForViewer(card))flashCardEffect(c,'societal_parasite',{label:'Societal Parasite',soundKey:'neet-link:'+card.iid+':'+G.turn});
      };
      const options=G.board.flat(2).filter(eligible);
      if(!options.length)return;
      if(G.aiEnabled && G.aiPlayer===player){
        const score=c=>(c.owner!==player?100:0)+Number(c.currentFate??c.fate);
        await link(window.redirectMobileUmbrella(options.sort((a,b)=>score(b)-score(a))[0],player));
      }else pickCardFromAnyZone('Societal Parasite · Choose a card to leech Fate from.',link,eligible);
      return;
    }
    if(type){
      const target=['129','140'].includes(id)?1-player:player,seatId=['129','140'].includes(id)?null:(G._fourPlayer?card._fourPlayerSeat??seatFor(player):null);
      const placedTurn=Number.isFinite(Number(card._setTurn))?Number(card._setTurn):Number(G.turn);
      const nextTurn=['129','140'].includes(id)?placedTurn+1:Number(G.turn)+(target===G.currentPlayer?2:1);
      G._yachimataStatuses=(G._yachimataStatuses||[]).filter(s=>!(s.type===type&&s.playerIndex===target&&s.seatId===seatId));
      G._yachimataStatuses.push({type,playerIndex:target,seatId,sourceIid:card.iid,...(id==='135'?{}:{activeFromTurn:nextTurn,expiresTurn:nextTurn})});
      if(id==='129'&&Number(G.turn)===nextTurn&&G.currentPlayer===target)window.applyMushroomTimerReduction?.();
    }else if(id==='131'){
      const pool=[...G.players[player].deck];
      for(let n=0;n<3&&pool.length;n++){
        const target=pool.splice(Math.floor((G._onlineRng||Math.random)()*pool.length),1)[0];
        const before=Number(target.currentFate??target.fate)||0;
        modifyFate(target,4,'permanent',player);
        target.counters||={};target.counters.sandomanFate=Number(target.counters.sandomanFate||0)+(target.currentFate-before);
      }
    }else if(id==='132'){
      const choices=localChoices(player);
      const apply=value=>{const choice=choices.find(o=>o.value===value);choice?.clear();const system=G._moralePressure;if(system){const before=system.morale[player];system.morale[player]+=28;window.presentLegacyMoraleDelta?.({playerIndex:player,before,after:system.morale[player],sourceIid:card.iid,reason:'MAGIC_STEAK'});}refreshStatusEffectsNow();renderGame();};
      if(!choices.length){apply(null);}
      else if(G.aiEnabled&&G.aiPlayer===player){
        const harmful=/Time Stop|Poop Throw|Suppressed|Semper|Poison|Bloat|Watcher|Penalty|Locked|Artillery|Taklamakan/i;
        choices.sort((a,b)=>Number((b.playerIndex===player)===harmful.test(b.label))-Number((a.playerIndex===player)===harmful.test(a.label)));
        apply(choices[0].playerIndex===player===harmful.test(choices[0].label)?choices[0].value:null);
      }else await new Promise(resolve=>window.showMagicSteakPicker([...choices,{value:"healOnly"}],value=>{apply(value);resolve();}));
    }
    refreshStatusEffectsNow();renderGame({hand:true,piles:true,topbar:true});
  };
  window.pandaCoinResult=()=>{
    if(G._phase7CoinFlip?.panda)return G._phase7CoinFlip.panda;
    const allies=G._fourPlayerState?.seats?.filter(s=>s.side===0&&s.controller!=='empty');
    const ids=player=>G.players[player]?.originalDeckIds||(player===0?G.p1Deck:G.p2Deck)||[];
    const decks=[allies?.length?allies.flatMap(s=>s.originalDeckIds||[...s.hand,...s.deck]):ids(0),ids(1)];
    const counts=decks.map(deck=>deck.filter(c=>String(c?.id??c)==='133').length);
    return {counts,active:counts.some(Boolean),tied:counts[0]===counts[1],winner:counts[0]===counts[1]?null:counts[0]>counts[1]?0:1};
  };
  window.renderJumpBallSubtitle=result=>{
    result.parentNode.querySelector('.jump-ball-subtitle')?.remove();
    const p=window.pandaCoinResult();if(!p.active)return;
    const subtitle=document.createElement('div');subtitle.className='jump-ball-subtitle';
    subtitle.textContent=p.tied?'Jump Ball is tied. The normal coin flip decides.':'The effect of Jump Ball wins you the coin flip.';
    if(!p.tied)result.textContent=(G.players[p.winner]?.name||'Player '+(p.winner+1))+' wins the coin flip!';
    result.after(subtitle);
  };
  window.pandaCoinMessage=()=>{const p=window.pandaCoinResult();return !p.active?'':p.tied?' Jump Ball: equal Panda counts — the normal coin flip decides.':` Jump Ball: ${p.counts[0]}–${p.counts[1]} Pandas in the original decks. ${G.players[p.winner]?.name||'The winner'} wins by Jump Ball.`;};
})();
