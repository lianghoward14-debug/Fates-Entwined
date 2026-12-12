/* Campaign UI is a view of the server checkpoint, never a source of rewards. */
(()=>{
  let run=null,timer=null,busy=false,inBattle=false,epoch=0;
  const esc=value=>escapeHtml(String(value??''));
  const cue=()=>{if(window.ExpeditionDesk)window.ExpeditionDesk.sound('press');else if(typeof playSfx==='function')playSfx('uiClick');};
  const api=(path='',options={})=>{
    if(!window.fateAuthorityV3Beta?.campaignRequest)throw Error('The campaign connection is still loading.');
    return window.fateAuthorityV3Beta.campaignRequest(path,options);
  };
  const profile=()=>({playerName:USER_PROFILE.username||'Player',photoURL:getProfileImgSrc(),rankElo:USER_PROFILE.elo||600});
  const card=id=>(typeof CARDS!=='undefined'&&CARDS.find(c=>String(c.id)===String(id)))||{id,name:'Card '+id,img:String(id).replace(/^0+/,'')+'.png'};
  const art=id=>{const c=card(id);return typeof getRuntimeCardImageSrc==='function'?getRuntimeCardImageSrc(c):c.img;};
  const button=(label,action,disabled=false)=>({label,action:()=>{cue();perform(action);},disabled});
  function stop(){clearTimeout(timer);timer=null;epoch++;}
  async function perform(fn){if(busy)return;busy=true;try{await fn();}catch(error){toast(error.message||'Campaign request failed.');}finally{busy=false;}}
  function modal(title,body,buttons){showModal(title,'<section class="campaign-ui">'+body+'</section>',buttons);document.querySelector('#modal .modal')?.classList.add('campaign-modal');}
  function poll(){
    clearTimeout(timer);const generation=epoch;
    timer=setTimeout(async()=>{
      if(generation!==epoch||!run||inBattle||!document.querySelector('#modal.on .campaign-ui'))return;
      try{const next=await api(run.id);if(generation!==epoch)return;
        if(next.revision!==run.revision||JSON.stringify(next.party)!==JSON.stringify(run.party)){run=next;render();}
      }catch(error){toast(error.message);}
      if(generation===epoch)poll();
    },3000);
  }
  async function action(type,extra={}){run=await api(run.id+'/action',{method:'POST',body:{type,revision:run.revision,...extra}});render();}
  function seats(){return '<div class="campaign-party">'+run.party.map((p,i)=>'<article class="campaign-seat"><img src="'+esc(p?.photoURL||'blank.png')+'" alt=""><div><small>ALLY '+(i+1)+'</small><strong>'+esc(p?.name||'Empty seat')+'</strong>'+(p?renderRankBadge(p.rankElo,'sm'):'<span>Human players only</span>')+'<span>'+(!p?'':p.ready?'Ready':p.online?'In lobby':'Awaiting rejoin')+'</span></div></article>').join('')+'</div>';}
  function header(){return '<header class="campaign-header"><div><small>COOPERATIVE CAMPAIGN</small><h2>'+esc(run.name)+'</h2></div><div class="campaign-totals"><strong>'+run.score+'<small>CAMPAIGN SCORE</small></strong><strong>'+run.inventory.embers+'<small>EMBERS</small></strong></div></header><div class="campaign-code">PARTY CODE <b>'+esc(run.id)+'</b><span>Checkpoint saved automatically</span></div>';}
  const atlasStages=new Map();
  function map(){
    const previous=atlasStages.get(run.id);atlasStages.set(run.id,run.stage);
    return '<style>'+window.ExpeditionAtlas.style+'</style>'+window.ExpeditionAtlas.render(run.stage,previous);
  }
  function render(){
    if(!run)return;
    const ready=run.inventory.ready,allReady=run.party.filter(Boolean).every(p=>p.ready),stage=run.stages[run.stage];
    let body=header()+seats(),controls=[button('Save & Close',()=>{stop();closeModal();})];
    if(run.phase==='lobby'){
      body+='<div class="campaign-intro"><span class="campaign-crown">♛</span><h3>Your expedition begins here</h3><p>One to three human players. Separate random decks. A shared battlefield.</p><p>Share the party code before confirming. Empty seats stay empty. This human party is reserved once the campaign begins.</p></div>';
      controls.push(button(ready?'Not Ready':'Ready',()=>action('ready')));
      if(run.isHost)controls.push(button('Confirm Campaign',()=>action('confirm'),!allReady));
    }else if(run.phase==='shop'){
      const reward=run.lastResult;
      body+='<div class="campaign-result"><h3>Stage cleared · +'+reward.points+' points</h3><p>Victory '+reward.breakdown.victory+' · Stage '+reward.breakdown.stage+' · Morale '+reward.breakdown.morale+' · Pace '+reward.breakdown.speed+'</p><strong>+'+reward.embers+' Embers per player</strong></div><div class="campaign-offers">'+run.offers.map(o=>'<button data-offer="'+o.id+'" '+(ready||run.inventory.embers<o.price||run.inventory.purchases.includes(o.id)?'disabled':'')+'>'+(o.kind==='card'?'<img src="'+esc(art(o.cardId))+'" alt="'+esc(card(o.cardId).name)+'">':'<div class="campaign-ward">♜</div>')+'<strong>'+esc(o.kind==='card'?card(o.cardId).name:o.name)+'</strong><span>'+(o.kind==='ward'?'+10 shared starting Morale each stage':'Add to campaign collection')+'</span><b>'+o.price+' Embers</b></button>').join('')+'</div>';
      controls.push(button('Campaign Deck',showDeck),button(ready?'Keep Shopping':'Finished Shopping',()=>action('ready')));
      if(run.isHost)controls.push(button('Continue Expedition',()=>action('continue'),!allReady));
    }else{
      body+=map();
      if(run.phase==='complete')body+='<div class="campaign-result"><h3>Expedition complete</h3><p>Final score: '+run.score+'</p></div>';
      else if(stage){
        body+='<div class="campaign-stage"><div><small>STAGE '+(run.stage+1)+'</small><h3>'+esc(window.ExpeditionAtlas.stops[Math.min(run.stage,7)][0])+'</h3><p><strong>'+esc(stage.bossName)+'</strong> — '+esc(stage.bossDescription)+'</p><p>'+stage.morale+' Headmaster Morale · ×1.25 base Zone Fate</p></div><div><strong>'+esc(stage.buff.name)+'</strong><p>'+esc(stage.buff.description)+'</p></div></div>';
        if(run.phase==='battle')controls.push(button('Enter Battle',enterBattle));
        else{controls.push(button('Campaign Deck',showDeck),button(ready?'Not Ready':'Ready',()=>action('ready')));if(run.isHost)controls.push(button('Start Stage',()=>action('start'),!allReady||run.party.filter(Boolean).some(p=>!p.online)));}
      }
    }
    modal("Jeremiah’s Expedition",body,controls);
    document.querySelectorAll('.atlas-stop').forEach(el=>el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
    document.querySelectorAll('[data-offer]').forEach(b=>b.onclick=()=>{cue();perform(()=>action('buy',{offerId:b.dataset.offer}));});
    document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{cue();const s=run.stages[Number(b.dataset.stage)];toast(window.ExpeditionAtlas.stops[Number(b.dataset.stage)][0]+': '+s.buff.description);});
    poll();
  }
  function showDeck(){
    stop();const counts=new Map();run.inventory.collection.forEach(id=>counts.set(id,(counts.get(id)||0)+1));run.inventory.deck.forEach(id=>counts.set(id,(counts.get(id)||0)-1));
    const spare=[...counts].filter(([,count])=>count>0);
    modal('Campaign Collection','<header class="campaign-header"><div><small>THIS EXPEDITION ONLY</small><h2>Campaign Deck</h2></div><strong>40 cards</strong></header><p>Buy cards in the stage shop, then exchange a deck slot for an unequipped card. Your normal collection is unchanged.</p><div class="campaign-deck">'+run.inventory.deck.map((id,i)=>'<button data-deck-slot="'+i+'" '+(run.inventory.ready||!spare.length?'disabled':'')+'><img src="'+esc(art(id))+'" alt="'+esc(card(id).name)+'"><span>'+esc(card(id).name)+'</span></button>').join('')+'</div>',[button('Back',render)]);
    document.querySelectorAll('[data-deck-slot]').forEach(b=>b.onclick=()=>{
      cue();modal('Choose a Replacement','<div class="campaign-offers">'+spare.map(([id,count])=>'<button data-equip="'+esc(id)+'"><img src="'+esc(art(id))+'" alt=""><strong>'+esc(card(id).name)+'</strong><span>'+count+' available</span></button>').join('')+'</div>',[button('Back',showDeck)]);
      document.querySelectorAll('[data-equip]').forEach(choice=>choice.onclick=()=>{cue();perform(async()=>{await action('equip',{index:Number(b.dataset.deckSlot),cardId:choice.dataset.equip});showDeck();});});
    });
  }
  async function enterBattle(){
    run=await api(run.id);if(!run.credential){render();return;}
    stop();inBattle=true;
    try{await window.fateAuthorityV3Beta.connect(run.credential);closeModal();await window.fateAuthorityV3Beta.mountGameScreen();}
    catch(error){inBattle=false;render();throw error;}
  }
  window.openCampaign=()=>{
    stop();closeModal();
    window.ExpeditionDesk.open({
      list:()=>api(),
      host:name=>api('',{method:'POST',body:{...profile(),name}}),
      join:async id=>{if(!/^[A-F0-9]{10}$/.test(id))throw Error('Enter the ten-character party code.');return api(id+'/join',{method:'POST',body:profile()});},
      load:id=>api(id),
      resume:next=>{run=next;render();},
      exit:()=>{stop();window.ExpeditionDesk.hide();showScreen('s-title');}
    });
  };
  window.addEventListener('fate-screen-changed',event=>{
    if(inBattle&&run&&event.detail?.from==='s-game'&&event.detail?.to!=='s-game'){
      inBattle=false;setTimeout(()=>{window.openCampaign();perform(async()=>{run=await api(run.id);render();});},0);
    }
  });
})();
