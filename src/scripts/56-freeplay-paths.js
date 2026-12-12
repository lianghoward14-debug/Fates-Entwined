/* Free Play entry routing. A deck is chosen before the opponent or lobby. */
(() => {
  const icons={
    random:'<path d="M12 20h9c14 0 8 24 22 24h9M45 37l7 7-7 7M12 44h9c14 0 8-24 22-24h9M45 13l7 7-7 7"/>',
    deck:'<rect x="21" y="12" width="30" height="42" rx="3"/><path d="M16 19H11v39h29v-4M36 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>'
  };
  const crown='<path d="M11 21l11 9 10-17 10 17 11-9-5 27H16zM17 54h30"/><circle cx="11" cy="18" r="3"/><circle cx="32" cy="10" r="3"/><circle cx="53" cy="18" r="3"/>';
  icons.crown=crown;
  icons.crownRandom='<path d="M16 17l8 6 8-12 8 12 8-6-4 18H20zM21 39h22M13 47h6c10 0 11 10 21 10h10m-4-4 4 4-4 4M13 57h6c10 0 11-10 21-10h10m-4-4 4 4-4 4"/>';
  const cue=()=>{if(typeof playSfx==='function')playSfx('uiClick');};
  window.openFreePlayPath=function(opponent,fourPlayer){
    cue();CURRENT_MODE='free';G._freePlayDeckReady=false;G._freePlayRandomized=false;closeAllOverlays();
    if(fourPlayer && opponent==='human')return window.openFourPlayerOnlineBrowser({randomized:true});
    const title=fourPlayer?'Four Player Mode':'Normal Mode';
    const entries=fourPlayer?
      [['crownRandom',"Headmaster’s Challenge Randomized",'Each player receives a randomized deck.',true],['crown',"Headmaster’s Challenge",'Choose your deck, then take a seat in the lobby.',false]]:
      [['random','Randomized','Play with a randomized deck.',true],['deck','Choose Your Deck','Select one of your saved decks.',false]];
    showModal(title,fourPlayer?window.headmasterCompanyOfficeHtml():'<div class="freeplay-path-grid">'+entries.map(([icon,label,description,random])=>
      '<button class="freeplay-path-card" type="button" data-random="'+random+'"><i class="freeplay-path-frame" aria-hidden="true"></i><div class="freeplay-path-medallion"><svg viewBox="0 0 64 64" aria-hidden="true">'+icons[icon]+'</svg></div><strong>'+label+'</strong><span>'+description+'</span><i class="freeplay-path-ornament" aria-hidden="true"></i></button>').join('')+'</div>',
      [{label:'Back',action:()=>openFreePlayMenu({force:true})}],{immediate:true,onOpen:bindDeckChoices});
    function bindDeckChoices(){document.querySelectorAll('.freeplay-path-card,.company-deck-option').forEach(button=>button.onclick=()=>{
      cue();const randomized=button.dataset.random==='true';
      const proceed=selection=>{
        G._freePlayRandomized=randomized;G.p1Deck=[...selection.deckIds];closeModal();
        if(fourPlayer){
          if(opponent==='human')return window.openFourPlayerOnlineBrowser({...selection,randomized});
          return window.openFourPlayerBoss({...selection,randomized});
        }
        if(opponent==='ai'){G._freePlayDeckReady=true;G._pickDeckAfterAi=false;return showAIDifficultyPicker();}
        window.FATE_ONLINE_PENDING_ROOM_DECK={...selection,deckIds:[...selection.deckIds]};
        showMatchmakingScreen({onlineQueue:true,queueMode:'freeplay'});
      };
      if(randomized){
        const deck=buildFreePlayRandomDeck();
        if(!deck)return toast('A random deck is unavailable right now.');
        return proceed({selectedDeckKey:'freeplay_random',selectedDeckName:'Randomized Deck',deckIds:deck});
      }
      renderUnifiedChooseDeckModal(0,{freeMode:true,title:'Choose Your Deck',modeLabel:fourPlayer?"HEADMASTER’S CHALLENGE":'NORMAL MATCH',allowOrder:false,
        onPlay(key,preset,presentation){cue();proceed({selectedDeckKey:key,selectedDeckName:preset.name||'Deck',deckIds:[...presentation.ids]});}
      });
    });}
  };
})();
