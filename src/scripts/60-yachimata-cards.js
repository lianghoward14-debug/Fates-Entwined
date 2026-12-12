/* Yachimata card interactions shared by local play and the live UI. */
(() => {
  const data={
    POISON_POISON_FRUIT:['129','Poison Poison Fruit','The affected side has half its normal timer on its next turn.','M3 13C3 2 21 2 21 13Q12 16 3 13ZM9 15L8 21Q12 23 16 21L15 15M7 10h1M11 7h1M16 10h1'],
    DOCILE_TEMPERAMENT:['135','Docile Temperament','On your next Call to Arms, you may reroll the offered cards once.','M4 10a8 8 0 0 1 14-4l2 3M20 3v6h-6M20 14a8 8 0 0 1-14 4l-2-3M4 21v-6h6'],
    TO_DECEIVE:['139','To Deceive','During your next turn, you may set Supporters face down. Their effects still work.','M3 3l9 5 9-5-3 14-6 5-6-5ZM7 12l3 2m7-2-3 2']
  };
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon=type=>`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${data[type]?.[3]||'M12 3v18M3 12h18'}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  const seatFor=player=>player===1?3:window.getFourPlayerActingSeat?.()??G._fourPlayerOnline?.seatId;
  const statuses=()=>G._phase7CurrentMultiplayer?(G._phase7Statuses||[]):(G._yachimataStatuses||[]);
  window.getYachimataStatus=(type,player,seat=seatFor(player))=>statuses().find(s=>s.type===type&&s.playerIndex===player&&(s.seatId==null||s.seatId===seat)&&(s.expiresTurn==null||G.turn<=s.expiresTurn));
  window.canSlyFoxSetFaceDown=(card,player)=>{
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
  window.getYachimataBanners=()=>statuses().filter(s=>data[s.type]&&(s.expiresTurn==null||G.turn<=s.expiresTurn)
    &&(s.seatId==null||s.playerIndex===1||s.seatId===(window.getFourPlayerStatusSeat?.()??seatFor(0))))
    .map(s=>({icon:icon(s.type),label:data[s.type][1],cardName:CARDS.find(c=>c.id===data[s.type][0])?.name,
      cardAbility:data[s.type][1],cardEffect:data[s.type][2],owner:s.playerIndex,sourceIid:s.sourceIid,
      statusInstanceKey:s.statusId||s.type+':'+s.playerIndex,extraClass:'effect-pill-yachimata'}));

  window.showMagicSteakPicker=(options,select)=>{
    const groups=[0,1].map(player=>`<section class="tanaka-side"><h3>${esc(G.players[player]?.name||'Player '+(player+1))}</h3><div>${options.filter(o=>Number(o.playerIndex)===player).map(o=>`<button type="button" class="tanaka-status" data-status="${esc(o.value)}"><span class="tanaka-status-icon">${icon(o.type)}</span><span><strong>${esc(o.label)}</strong><small>${esc(o.description||'Clear this active status effect.')}</small></span><span aria-hidden="true">↗</span></button>`).join('')||'<p class="tanaka-empty">No active status effects</p>'}</div></section>`).join('');
    showModal('Magic Steak',`<section class="tanaka-picker"><header><img src="pfp/card-132-portrait.png?v=20261211" alt="Chef Tanaka"><div><span>CHEF TANAKA</span><h2>Magic Steak</h2><p>Remove a status effect · Recover <strong>28 Morale</strong></p></div></header><div class="tanaka-status-columns">${groups}</div></section>`,[],{immediate:true});
    document.querySelectorAll('.tanaka-status').forEach(button=>button.onclick=()=>{playSfx('cardSelect');closeModal();select(button.dataset.status);});
  };
  function localChoices(){
    const choices=[];
    const add=(label,owner,clear,description='',type='')=>choices.push({value:String(choices.length),label,playerIndex:Number(owner)||0,clear,description,type});
    for(const s of G._yachimataStatuses||[])if(s.expiresTurn==null||s.expiresTurn>=G.turn)add(data[s.type][1],s.playerIndex,()=>G._yachimataStatuses=G._yachimataStatuses.filter(x=>x!==s),data[s.type][2],s.type);
    for(const wall of G._southWindMoraleBlocks || (G._southWindMoraleBlock?[G._southWindMoraleBlock]:[]))add('Shield Wall',wall.sourcePlayer,()=>{G._southWindMoraleBlocks=(G._southWindMoraleBlocks||[wall]).filter(x=>x!==wall);G._southWindMoraleBlock=G._southWindMoraleBlocks.at(-1)||null;},'Prevents Morale damage.');
    if(G.oppSuppressedNextTurn)add('Semper Fidelis',G.suppressTarget,()=>{G.oppSuppressedNextTurn=false;G.suppressTarget=null;},'Supporter effects are suppressed.');
    for(const [key,label] of [['_custardStatuses','Pampered Kitty'],['_bh19HighTStatuses','High-T'],['_administrativeBloatEffects','Administrative Bloat'],['_fortCalvinActive','Fort Calvin Watcher'],['_revolutionaryFlipGains','The Revolution Victorious!']]){
      for(const s of G[key]||[])if((s.turn==null||s.turn===G.turn)&&(s.remaining==null||s.remaining>0))add(label,s.playerIndex??s.owner??s.targetPlayer,()=>G[key]=G[key].filter(x=>x!==s));
    }
    if(G._bh21Concealment)add('The Vast Taklamakan',G._bh21Concealment.targetPlayer,()=>G._bh21Concealment=null);
    if(G._artilleryLockTurnsLeft>0)add('Artillery Distance',G._artilleryLockOwner,()=>{G._artilleryLockTurnsLeft=0;G._artilleryLockedZone=null;});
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
  window.resolveYachimataCard=async(card,player)=>{
    const id=String(card._whisperCopiedEffectId||card.id),type=Object.keys(data).find(k=>data[k][0]===id);
    if(type){
      const target=id==='129'?1-player:player,seatId=id==='129'?null:(G._fourPlayer?card._fourPlayerSeat??seatFor(player):null);
      const placedTurn=Number.isFinite(Number(card._setTurn))?Number(card._setTurn):Number(G.turn);
      const nextTurn=id==='129'?placedTurn+1:Number(G.turn)+(target===G.currentPlayer?2:1);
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
      const choices=localChoices();
      const apply=value=>{const choice=choices.find(o=>o.value===value);choice?.clear();const system=G._moralePressure;if(system){const before=system.morale[player];system.morale[player]+=28;window.presentLegacyMoraleDelta?.({playerIndex:player,before,after:system.morale[player],sourceIid:card.iid,reason:'MAGIC_STEAK'});}refreshStatusEffectsNow();renderGame();};
      if(!choices.length){apply(null);}
      else if(G.aiEnabled&&G.aiPlayer===player){
        const harmful=/Suppressed|Semper|Poison|Bloat|Watcher|Penalty|Locked|Artillery|Taklamakan/i;
        choices.sort((a,b)=>Number((b.playerIndex===player)===harmful.test(b.label))-Number((a.playerIndex===player)===harmful.test(a.label)));
        apply(choices[0].value);
      }else await new Promise(resolve=>window.showMagicSteakPicker(choices,value=>{apply(value);resolve();}));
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
