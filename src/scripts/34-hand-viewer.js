(function(){
  'use strict';
  function viewer(){var n=typeof getPerspectivePlayerIndex==='function'?Number(getPerspectivePlayerIndex()):0;return Number.isInteger(n)?n:0;}
  function visible(card,owner,local){return !card?.hidden && (card?.revealed===true||owner===local||(typeof isLandscapeActive==='function'&&isLandscapeActive('igb12'))||!!(G&&G._revealedCards&&card&&G._revealedCards[card.iid]));}
  async function openHand(playerIndex,targetSeatId=null){
    if(G?._fourPlayer||G?._fourPlayerOnline)window.playHeadmasterUiSound?.('View hand');
    var player=G&&G.players&&G.players[playerIndex];if(!player)return;
    if(G._fourPlayerOnline){
      const game=G,local=viewer(),four=G._fourPlayerOnline;
      if(playerIndex!==local&&targetSeatId===null){
        const state={seats:four.seats.map(s=>({...s,id:s.seatId,img:s.photoURL,deck:Array(s.deckCount||0)}))};
        targetSeatId=await window.FateFourPlayerState.chooseOpponent(state,four.seatId,'view-hand');
        if(targetSeatId===null)return;
        if(G!==game)return;
      }
      player=targetSeatId===null?(window.getLiveFourPlayerVisiblePlayer?.(playerIndex)||player):G._fourPlayerOnline.seats.find(s=>s.seatId===targetSeatId);
      if(!player)return;
    }else if(G._fourPlayerState){
      const game=G,local=viewer();
      if(playerIndex!==local && targetSeatId===null){
        targetSeatId=await window.FateFourPlayerState.chooseOpponent(G._fourPlayerState,local===1?3:(window.getFourPlayerActingSeat?.()??0),'view-hand');
        if(targetSeatId===null)return;
        if(G!==game)return;
      }
      if(targetSeatId!==null){player=G._fourPlayerState.seats[targetSeatId];if(!player||player.side!==playerIndex)return;}
      else if(typeof window.getFourPlayerVisiblePlayer==='function')player=window.getFourPlayerVisiblePlayer(playerIndex);
    }
    var hand=Array.isArray(player.hand)?player.hand:[],local=viewer();
    showModal((player.name||('Player '+(playerIndex+1)))+"'s Hand",'',[{label:'Close',action:closeModal}],{immediate:true,silentOpen:!!(G?._fourPlayer||G?._fourPlayerOnline)});
    var body=document.getElementById('modal-body'),wrap=document.createElement('div');wrap.className='hand-viewer-window';
    if(!hand.length)wrap.innerHTML='<p class="hand-viewer-empty">No cards in hand</p>';
    hand.forEach(function(card){var face=G._fourPlayerOnline?!card.hidden:visible(card,playerIndex,local),slot=document.createElement('button');slot.type='button';slot.className='hand-viewer-card '+(face?'is-revealed':'is-hidden');
      if(face){
        const definition=typeof CARDS!=='undefined' && CARDS.find(c=>String(c.id)===String(card.id));
        if(definition?.img && (!card.img || /^back\.png/.test(card.img)))card={...card,img:definition.img,runtimeImg:definition.img};
        var src=card.img&&typeof getRuntimeCardImageSrc==='function'?getRuntimeCardImageSrc(card.img,'detail'):(card.img||'');slot.innerHTML=src?'<img src="'+src+'" alt="">':'<span>'+String(card.name||'Card')+'</span>';slot.title=card.name||'Revealed card';slot.onclick=function(){if(typeof openCardDetail==='function')openCardDetail(card,false,false);};}
      else{slot.innerHTML='<img src="back.png" alt="Face-down card">';slot.setAttribute('aria-label','Face-down card');slot.disabled=true;}wrap.appendChild(slot);});
    body.replaceChildren(wrap);document.querySelector('#modal .modal')?.classList.add('visual-card-picker-modal','hand-viewer-modal');
  }
  function handCount(playerIndex){var player=G&&G.players&&G.players[playerIndex];if(G?._fourPlayerOnline)player=window.getLiveFourPlayerVisiblePlayer?.(playerIndex)||player;else if(G?._fourPlayer)player=window.getFourPlayerVisiblePlayer?.(playerIndex)||player;if(playerIndex===0&&(G?._fourPlayerOnline?.seatId===3||G?._fourPlayerLocalSeat===3))player=window.getHeadmasterOpponentProfile?.()||player;return Number.isFinite(player?.handCount)?player.handCount:Array.isArray(player?.hand)?player.hand.length:0;}
  window.getPlayerHandCount=handCount;window.showPlayerHandWindow=openHand;window.showRevealedHandWindow=openHand;
})();
