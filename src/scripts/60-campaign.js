/* Campaign UI is a view of the server checkpoint, never a source of rewards. */
(()=>{
  let run=null,timer=null,busy=false,inBattle=false,epoch=0;
  const esc=value=>escapeHtml(String(value??''));
  const cue=()=>{if(typeof playSfx==='function')playSfx('uiClick');};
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
  function map(){
    const lines=run.stages.slice(1).map((s,i)=>'<line x1="'+run.stages[i].x+'" y1="'+run.stages[i].y+'" x2="'+s.x+'" y2="'+s.y+'" class="'+(i<run.stage?'cleared':'')+'"/>').join('');
    return '<div class="campaign-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="campaign-land" d="M3 55L9 33 24 25 32 40 45 15 53 21 58 7 70 12 76 29 94 10 98 34 87 53 93 70 77 83 60 73 50 92 31 78 14 87 5 74Z"/><path class="campaign-ridge" d="M18 64L27 48 37 59 48 28 61 42 69 22 83 35"/>'+lines+'</svg>'+run.stages.map((s,i)=>'<button class="campaign-node '+(i<run.stage?'cleared':i===run.stage?'current':'locked')+'" style="left:'+s.x+'%;top:'+s.y+'%" data-stage="'+i+'" aria-label="Stage '+(i+1)+': '+esc(s.name)+'"><b>'+(i<run.stage?'✓':i+1)+'</b><span>'+esc(s.name)+'</span></button>').join('')+'</div>';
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
        body+='<div class="campaign-stage"><div><small>STAGE '+(run.stage+1)+'</small><h3>'+esc(stage.name)+'</h3><p><strong>'+esc(stage.bossName)+'</strong> — '+esc(stage.bossDescription)+'</p><p>'+stage.morale+' Headmaster Morale · ×1.25 base Zone Fate</p></div><div><strong>'+esc(stage.buff.name)+'</strong><p>'+esc(stage.buff.description)+'</p></div></div>';
        if(run.phase==='battle')controls.push(button('Enter Battle',enterBattle));
        else{controls.push(button('Campaign Deck',showDeck),button(ready?'Not Ready':'Ready',()=>action('ready')));if(run.isHost)controls.push(button('Start Stage',()=>action('start'),!allReady||run.party.filter(Boolean).some(p=>!p.online)));}
      }
    }
    modal('Campaign',body,controls);
    document.querySelectorAll('[data-offer]').forEach(b=>b.onclick=()=>{cue();perform(()=>action('buy',{offerId:b.dataset.offer}));});
    document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{cue();const s=run.stages[Number(b.dataset.stage)];toast(s.name+': '+s.buff.description);});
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
  async function browser(){
    stop();const response=await api();
    modal('Campaigns','<header class="campaign-header"><div><small>A PARTY. A WORLD. A SHARED SCORE.</small><h2>Choose Your Expedition</h2></div><span class="campaign-crown">♛</span></header><div class="campaign-join"><input id="campaign-code" maxlength="10" placeholder="Party code" aria-label="Party code"><button id="campaign-join">Join Party</button><button id="campaign-new">New Campaign</button></div><div class="campaign-saves">'+(response.campaigns.length?response.campaigns.map(c=>'<button data-campaign="'+c.id+'"><strong>'+esc(c.name)+'</strong><span>Stage '+Math.min(c.stage+1,8)+' · '+c.score+' points · '+esc(c.phase)+'</span><small>'+esc(c.id)+'</small></button>').join(''):'<p>No saved expeditions yet.</p>')+'</div>',[button('Close',()=>{stop();closeModal();})]);
    document.getElementById('campaign-new').onclick=()=>{cue();modal('New Campaign','<header class="campaign-header"><div><small>YOUR PARTY’S NEXT CHAPTER</small><h2>Name Your Expedition</h2></div></header><input id="campaign-name" maxlength="60" value="New Expedition" aria-label="Campaign name">',[button('Back',browser),button('Create Lobby',async()=>{run=await api('',{method:'POST',body:{...profile(),name:document.getElementById('campaign-name').value}});render();})]);};
    document.getElementById('campaign-join').onclick=()=>{cue();perform(async()=>{const id=document.getElementById('campaign-code').value.trim().toUpperCase();if(!/^[A-F0-9]{10}$/.test(id))throw Error('Enter the ten-character party code.');run=await api(id+'/join',{method:'POST',body:profile()});render();});};
    document.querySelectorAll('[data-campaign]').forEach(b=>b.onclick=()=>{cue();perform(async()=>{run=await api(b.dataset.campaign);render();});});
  }
  window.openCampaign=()=>perform(async()=>{cue();await browser();});
  window.addEventListener('fate:screen-changed',event=>{
    if(inBattle&&run&&event.detail?.from==='s-game'&&event.detail?.to!=='s-game'){
      inBattle=false;perform(async()=>{run=await api(run.id);render();});
    }
  });
})();
