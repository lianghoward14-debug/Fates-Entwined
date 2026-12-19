/* Multiplayer checkpoints live on the server. Confirmed solo runs use the local campaign store. */
(()=>{
  let run=null,timer=null,busy=false,inBattle=false,epoch=0,selectedStage=null;
  const esc=value=>escapeHtml(String(value??''));
  const cue=(kind='press')=>{if(window.ExpeditionDesk)window.ExpeditionDesk.sound(kind);else if(typeof playSfx==='function')playSfx('uiClick');};
  const remote=(path='',options={})=>{
    if(!window.fateAuthorityV3Beta?.campaignRequest)throw Error('The campaign connection is still loading.');
    return window.fateAuthorityV3Beta.campaignRequest(path,options);
  };
  const local=()=>import(new URL('src/scripts/campaign/local.mjs?v=performance6',document.baseURI).href);
  const api=async(path='',options={})=>{
    const saves=await local(),id=path.split('/')[0];
    if(!path&&!options.method){
      await saves.recover(remote);
      const mine=saves.list();
      let data;
      try{await saves.publish(remote);data=await remote();}
      catch(e){if(!mine.length)throw e;return {campaigns:mine,leaderboard:[]};}
      data.campaigns=[...mine,...data.campaigns].sort((a,b)=>b.updatedAt-a.updatedAt);
      return data;
    }
    if(id&&saves.has(id))return saves.request(id,options.body);
    if(options.body?.type==='confirm'&&run.isHost&&!run.party[1]){
      return saves.transfer(run,remote);
    }
    return remote(path,options);
  };
  const profile=()=>({playerName:USER_PROFILE.username||'Player',photoURL:getProfileImgSrc(),rankElo:USER_PROFILE.elo||600});
  const card=id=>(typeof CARDS!=='undefined'&&CARDS.find(c=>String(c.id)===String(id)))||{id,name:'Card '+id,img:String(id).replace(/^0+/,'')+'.png'};
  const art=id=>{const c=card(id);return typeof getRuntimeCardImageSrc==='function'?getRuntimeCardImageSrc(c.img):c.img;};
  const button=(label,action,disabled=false)=>({label,action:()=>{cue(/Back|Close/.test(label)?'close':/Ready|Enter|Confirm|Continue/.test(label)?'confirm':/Deck/i.test(label)?'deck':'press');perform(action);},disabled});
  function stop(){clearTimeout(timer);timer=null;epoch++;}
  async function perform(fn){if(busy)return;busy=true;try{await fn();}catch(error){toast(error.message||'Campaign request failed.');}finally{busy=false;}}
  function modal(title,body,buttons){if(!body.includes("landscape-dispatch"))document.querySelector(".dispatch-underlay")?.remove();document.querySelector('#modal .modal')?.classList.remove('campaign-map-full','campaign-dispatch');showModal(title,'<section class="campaign-ui">'+body+'</section>',buttons);document.querySelector('#modal .modal')?.classList.add('campaign-modal');}
  function poll(){
    clearTimeout(timer);const generation=epoch;
    timer=setTimeout(async()=>{
      if(generation!==epoch||!run||inBattle||!document.querySelector('#modal.on .campaign-ui'))return;
      if(busy){poll();return;}
      try{const next=await api(run.id);if(generation!==epoch||!run||run.id!==next.id)return; if(busy||next.revision<run.revision){poll();return;}
        // A short match may settle before an ally's first lobby refresh.
        if(next.lastResult?.matchId && next.lastResult.matchId!==run.lastResult?.matchId && next.phase!=='battle'){
          playedStage={id:next.lastResult.matchId,scene:sceneFor(run.stages[run.stage])};
          run=next;afterMatch();return;
        }
        if(next.phase==='battle'&&run.phase==='map'&&!next.isHost&&next.credential){run=next;await enterBattle();return;}
        if(next.revision!==run.revision||JSON.stringify(next.party)!==JSON.stringify(run.party)){run=next;render();}
      }catch(error){if(/campaign not found/i.test(error.message)){stop();window.openCampaign();}toast(error.message);}
      if(generation===epoch)poll();
    },3000);
  }
  async function action(type,extra={}){run=await api(run.id+'/action',{method:'POST',body:{type,revision:run.revision,...extra}});render();}
  function seats(){
    return '<div class="office-roster">'+run.party.map((p,i)=>{
      const number=String(i+1).padStart(2,'0');
      if(!p)return '<article class="vacant"><span class="office-face">+</span><div><small>Seat '+number+'</small>Open seat</div></article>';
      const role=(p.id===run.hostId?'Host':'Ally '+number)+(p.id===run.selfId?' · You':'');
      const rank=getRank(p.rankElo);
      return '<article><img class="office-face" src="'+esc(p.photoURL||'blank.png')+'" alt=""><div><small>'+role+'</small>'+esc(p.name)+'<div class="office-grade">'+renderRankIconMark(rank,'md')+esc(rank.name)+'</div></div><small class="office-status">'+(!p.online?'Offline':p.ready?'✓ Ready':'Not ready')+'</small></article>';
    }).join('')+'</div>';
  }
  function header(){return '<header class="campaign-header"><div><small>COOPERATIVE CAMPAIGN</small><h2>'+esc(run.name)+'</h2></div><div class="campaign-totals"><strong>'+run.score+'<small>CAMPAIGN SCORE</small></strong><strong>'+(run.inventory.marks??run.inventory.embers??0)+'<small>MARKS</small></strong></div></header><div class="campaign-code">PARTY CODE <b>'+esc(run.id)+'</b><span>Checkpoint saved automatically</span></div>';}
  let preview=null;
  function map(index){
    return '<style>'+window.ExpeditionAtlas.style+'</style>'+window.ExpeditionAtlas.regional(index,null,0,run.stages,run.offset||0);
  }
  function browseStage(index){
    cue('map');
    const {x,y,width,height}=document.querySelector('.route-journal .exp-atlas svg').viewBox.baseVal;
    preview={id:run.id,stage:run.stage,index};
    document.querySelector('.route-journal').outerHTML=routeScreen();
    bindStages();
    document.querySelector('.journal-stages [aria-current]')?.focus({preventScroll:true});
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const svg=document.querySelector('.route-journal .exp-atlas svg');
    const to=svg.viewBox.baseVal,dx=to.x-x,dy=to.y-y;
    const scale=Math.min(.8,.2+Math.hypot(dx,dy)/(2*width));
    const start=performance.now();
    function fly(now){
      if(!svg.isConnected)return;
      const t=Math.min(1,Math.max(0,(now-start)/850)),u=t*t*(3-2*t);
      const zoom=scale*Math.sin(Math.PI*t)**2;
      const panY=Math.max(0,Math.min(500-height*(1+zoom),y+dy*u-height*zoom/2));
      svg.setAttribute('viewBox',[x+dx*u-width*zoom/2,panY,width*(1+zoom),height*(1+zoom)].join(' '));
      if(t<1)requestAnimationFrame(fly);
    }
    fly(start);
  }
  function partyRank(elo){
    const rank=getRank(elo);
    return '<div class="dispatch-rank" style="color:'+rank.color+';background:'+rank.bg+'">'+renderRankIconMark(rank,'lg')+'<b>'+esc(rank.name)+'</b></div>';
  }
  function partyRail(){
    return '<aside class="dispatch-party">'+run.party.filter(Boolean).map(p=>'<article><div class="dispatch-face"><img src="'+esc(p.photoURL||'blank.png')+'" alt="">'+(p.online===false?'<b class="offline" aria-label="Offline">×</b>':p.ready?'<b aria-label="Ready">✓</b>':'')+'</div><small>Expedition party</small><h3>'+esc(p.name)+'</h3>'+partyRank(p.rankElo)+'</article>').join('')+'</aside>';
  }
  function buffList(){
    const party=run.party.filter(Boolean);
    const buffs=party.flatMap(p=>(p.nextBuffs||[]).map(k=>[p.name,perks[k]||k]));
    const morale=party.reduce((n,p)=>n+Number(p.wards||0)*10,0);
    if(morale)buffs.push(['Party','+'+morale+' starting Morale']);
    for(const k of ['outpost','spirit','handPlus'])if(run.inventory.assets?.[k])buffs.push(['Permanent',run.assetInfo.catalog[k].name+' ×'+run.inventory.assets[k]]);
    if(!buffs.length)buffs.push(['Party','No active buffs']);
    return buffs;
  }
  function ownBuffs(){
    const notes=buffList().map(([who,effect],i)=>'<article class="dispatch-paper" title="'+esc(who)+'"><strong>'+(effect==='No active buffs'?'Party':'Buff '+String(i+1).padStart(2,'0'))+'</strong>'+esc(effect).replace(/^(\+\d+) /,'<b>$1</b> ')+'</article>').join('');
    return buffList().length>1?'<article class="dispatch-paper">'+buffPager(notes)+'</article>':notes;
  }
  function commanderFor(st,index){
    const pool=typeof CARDS==='undefined'?[]:CARDS.filter(c=>c.cinematicPortrait||c.pfpId);
    const seed=Array.from(run.id||'').reduce((n,c)=>n+c.charCodeAt(0),0);
    const fallback=pool.find(c=>c.name===st.bossCharacterName)||pool[(seed+index*31)%pool.length];
    const backup=fallback?.cinematicPortrait||(fallback?.pfpId?'pfp/pfp'+fallback.pfpId+'.png':'pfp/card-132-portrait.png');
    const portrait=st.bossPhotoURL&&!st.bossPhotoURL.includes('blank.png')?st.bossPhotoURL:backup;
    return {portrait,backup,name:st.bossCharacterName||fallback?.name||'Chef Tanaka'};
  }

  function clearedPoints(index){
    const stage=(run.offset||0)+index;
    const win=run.history?.find(h=>h.stage===stage&&h.won);
    return win?Number(win.points).toLocaleString():null;
  }
  function completedNote(points){
    return '<article class="stage-receipt">Completed<strong>'+points+' points</strong></article>';
  }
  function stageBriefing(index){
    const points=clearedPoints(index);
    selectedStage=index;const st=run.stages[index],current=index===run.stage;
    const landscape=st.landscapeId||['igb1','igb3','igb4','igb2','igb5','igb6','igb7','igb8'][index%8];
    const landscapeInfo=typeof LANDSCAPES!=='undefined'?LANDSCAPES[landscape]:null;
    const {portrait,backup,name}=commanderFor(st,index);
    const content=`<header class="dispatch-stats"><div><small>ALPINE　 /　 JEREMIAH’S EXPEDITION</small><h2>${esc(st.destination?.name||window.ExpeditionAtlas.stops[index][0])} · ${esc(landscapeInfo?.shortName||st.name||landscapeInfo?.name)}</h2></div>
      <div>${points??Number(run.score||0).toLocaleString()}<small>${points===null?"Campaign":"Stage"} points</small></div>
      <div><span>${'♥'.repeat(run.endurance??5)}</span><small>Endurance</small></div>
      <div class="dispatch-marks">${mark} ${run.inventory.marks??run.inventory.embers??0}<small>Marks</small></div></header>
      <div class="dispatch-shell landscape-dispatch">${partyRail()}<main>
      <div class="dispatch-board"><aside class="dispatch-opponent ${points===null?"":"stage-done"}" >${points===null?"":completedNote(points)}<img class="brief-scene" src="ingamebackgrouds/${esc(landscape)}.png" alt="">
      <img src="${esc(portrait)}" alt=""><div><small>OPPOSING COMMANDER</small><h3>${esc(name)}</h3>
      <span>${esc(st.bossDescription)}</span><p>${st.morale} Morale</p>${st.fatePercent>100||index===7?'<div class="milestone-notice">AI zone Fate ×'+((st.fatePercent||135)/100).toFixed(2)+(index===7?'　·　★ Win one random Star card':'')+'</div>':''}</div></aside>
      <section><article class="dispatch-paper"><strong>${esc(landscapeInfo?.name||st.name)}</strong>${esc(landscapeInfo?.description||'')}</article>${ownBuffs()}</section></div>
      </main></div>`;
    const controls=[button('Back to map',()=>{selectedStage=null;render();})];
    if(current&&run.phase==='battle')controls.push(button('Enter stage',enterBattle));
    else if(current&&run.phase==='map'){
      controls.push(button('Edit deck',showDeck,run.inventory.ready));
      controls.push(button(run.inventory.ready?'Not ready':'Ready',()=>action('ready')));
      if(run.isHost)controls.push(button('Enter stage',async()=>{await action('start');await enterBattle();},!run.party.filter(Boolean).every(p=>p.ready&&p.online)));
    }
    const frame=document.querySelector('#modal .modal');
    if(frame.classList.contains('campaign-map-full')){
      const background=document.createElement('div');
      background.className='dispatch-underlay';
      background.inert=true;
      background.append(frame.querySelector('.route-journal').cloneNode(true),frame.querySelector('#modal-acts').cloneNode(true));
      background.lastChild.removeAttribute('id');
      background.lastChild.className='dispatch-footer';
      frame.before(background);
    }
    modal('Jeremiah’s Expedition',content,controls);document.querySelector('#modal .modal')?.classList.add('campaign-dispatch');
    const avatar=document.querySelector('.dispatch-opponent img:not(.brief-scene)');
    avatar.onerror=()=>{avatar.onerror=null;avatar.src=backup;};
    poll();
  }

  const mark='<svg width="28" height="28" viewBox="0 0 40 40" fill="#30292b" stroke="#daba79" stroke-width="2"><path d="M12 2H28L38 12V28L28 38H12L12 38 2 28V12Z"/><path d="M10 29V14L20 23 30 14V29M20 8V16"/></svg>';
  const perks={morale:'+30 party Morale',fate:'+10 Fate in each zone',hand:'+3 opening cards',heart:'+1 party Endurance',scout:'Reveal the next opponent’s deck',ward:'+10 party Morale each stage',pack:'Two draws · Two copies each',card:'Add to your collection'};
  function buffPager(html){
    if(buffList().length<2)return '<div>'+html+'</div>';
    return '<div class="buff-pager"><button type="button" aria-label="Previous buff" data-step="-1">‹</button><div>'+html+'</div><button type="button" aria-label="Next buff" data-step="1">›</button></div>';
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest?.('.buff-pager button');
    if(!button)return;
    const list=button.parentElement.querySelector('div'),items=[...list.children];
    const index=(Number(list.dataset.index||0)+Number(button.dataset.step)+items.length)%items.length;
    list.dataset.index=index;
    if(items.length>1)window.playSfx?.('searchFound');
    items.forEach((item,i)=>item.style.display=i===index?'block':'none');
  });
  function journalTeam(){
    const party=run.party.filter(Boolean).map(p=>'<article><img src="'+esc(p.photoURL||'blank.png')+'" alt=""><div><strong>'+esc(p.name)+'</strong><small>'+esc(getRank(p.rankElo).name)+'</small></div></article>').join('');
    const buffs=buffList().map(([who,effect])=>'<div title="'+esc(who)+'">'+esc(effect)+'</div>').join('');
    return '<div class="jr-roster">'+party+'</div><div class="buff-slip"><small>Active buffs</small>'+buffPager(buffs)+'</div>';
  }
  function roster(){
    return '<div class="jr-roster">'+run.party.filter(Boolean).map(p=>'<article><img src="'+esc(p.photoURL||'blank.png')+'" alt=""><div><strong>'+esc(p.name)+'</strong>'+renderRankBadge(p.rankElo,'md')+'</div><i title="'+(p.online?'Online':'Offline')+'" class="'+(p.online?'online':'')+'"></i></article>').join('')+'<small>Expedition party</small></div>';
  }
  const shopPath='M3 9l2-6h14l2 6Q19 15 15 10Q12 15 9 10Q5 15 3 9Z M5 12v9h14v-9 M10 21v-6h4v6';
  function mast(title){
    return '<header class="jr-mast"><div><small>ALPINE · Jeremiah’s Expedition / '+((run.offset||0)+run.stage+1)+'</small><h2>'+(title==='Supply Bureau'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="'+shopPath+'"/></svg>':'')+esc(title)+'</h2></div><div><span aria-label="'+(run.endurance??5)+' Endurance">'+Array.from({length:5},(_,i)=>i<(run.endurance??5)?'♥':'♡').join(' ')+'</span>'+mark+(run.inventory.marks??run.inventory.embers)+' Marks</div></header>';
  }
  function journalHeader(i){
    const lives=run.endurance??5;
    return `<header class="jr-mast"><div class="route-title"><svg viewBox="0 0 120 100" role="img" aria-label="ALPINE mountain emblem"><g fill="none" stroke="currentColor" stroke-linecap="square" stroke-linejoin="miter"><path d="M15 76L39 40 49 54M38 76L69 23 103 76Z" stroke-width="2.4"/><path d="M58 42L69 48 80 42" stroke-width="1.8"/><path d="M15 86H103" stroke-width="1" opacity=".65"/></g></svg><div><small>Jeremiah’s Expedition　 /　 ${String((run.offset||0)+i+1).padStart(2,'0')} · Route ${1+(run.offset||0)/8}</small><h2>${esc(run.name)}</h2></div></div>
      <div class="route-totals"><span aria-label="${lives} Endurance">${Array.from({length:5},(_,n)=>n<lives?'♥':'♡').join('')}</span>
      <b>${Number(run.score||0).toLocaleString()} Points</b><b>${mark} ${Number(run.inventory.marks??run.inventory.embers??0).toLocaleString()} Marks</b></div></header>`;
  }
  function routeScreen(){
    const i=preview&&preview.id===run.id&&preview.stage===run.stage?preview.index:Math.min(run.stage,7),st=run.stages[i],end=['failed','complete'].includes(run.phase);
    const region=st.destination?.name||window.ExpeditionAtlas.stops[i][0],scene=st.landscapeId||'igb1';
    const commander=commanderFor(st,i),points=clearedPoints(i);
    const strip=run.stages.map((stage,n)=>{
      const bg=stage.landscapeId||['igb1','igb3','igb4','igb2','igb5','igb6','igb7','igb8'][n];
      return `<button data-stage="${n}" ${n===i?'aria-current="step"':''} ${end?'disabled':''}><img src="ingamebackgrouds/${esc(bg)}.png" alt=""><span>${n<run.stage?'✓':((run.offset||0)+n+1)+' ·'} ${esc(stage.destination?.name||window.ExpeditionAtlas.stops[n][0])}</span></button>`;
    }).join('');
    return `<div class="jr-screen route-journal">${journalHeader(i)}
      <div class="journal-team">${journalTeam()}</div>
      <div class="journal-spread">${map(i)}<aside class="${points===null?"":"stage-done"}"><img src="ingamebackgrouds/${esc(scene)}.png" alt="">
      <div><div class="stage-portrait-row"><figure class="journal-commander" title="Opposing commander · ${esc(commander.name)}"><img src="${esc(commander.portrait)}" data-backup="${esc(commander.backup)}" alt="Opposing commander · ${esc(commander.name)}"></figure>${points===null?"":completedNote(points)}</div>
      <small>Stage ${String((run.offset||0)+i+1).padStart(2,'0')}　 /　 ${esc(LANDSCAPES[scene]?.shortName||LANDSCAPES[scene]?.name||st.name)}</small>
      <h3>${esc(region)}</h3>
      ${end?'<strong>'+(run.phase==='failed'?'Expedition ended':'Expedition complete · +'+(run.lastResult?.points||0)+' points · +'+(run.lastResult?.embers||0)+' Marks')+'</strong>':'<button data-stage="'+i+'">'+(run.phase==='battle'&&i===run.stage?'Rejoin stage':'Open dispatch')+' ↗</button>'}</div></aside></div>
      <nav class="journal-stages" aria-label="Campaign stages">${strip}</nav></div>`;
  }
  function showAssets(page='assets',sel={}){
    stop();
    if(!run.assetInfo){toast('Update the campaign server to use Expedition Assets.');return render();}
    const ui=window.ExpeditionAssets;
    modal('Expedition Assets',ui.draw(run,page,sel,art,card),[]);
    ui.bind(document.querySelector('#modal .ea'),run,page,sel,(next,state,refresh)=>{
      cue();perform(async()=>{
        if(refresh)run=await api(run.id);
        if(next==='exit'||!['map','shop'].includes(run.phase))return render();
        showAssets(next,state);
      });
    },data=>perform(async()=>{
      cue('confirm');
      run=await api(run.id+'/action',{method:'POST',body:{type:'asset',revision:run.revision,...data}});
      if(data.key==='skip')toast('Stage cleared · +'+run.lastResult.points.toLocaleString()+' points');
      if(['skip','change'].includes(data.key)){preview=null;selectedStage=null;return render();}
      if(data.key==='requisition'){showAssets('assets',{});toast('Booster pack ordered for the next refresh.');return;}
      if(data.key==='market'||data.key==='reserve')return run.phase==='map'?showSupply():render();
      showAssets(['accept','decline'].includes(data.key)?'archive':page);
      toast(({transfer:'Marks sent.',archive:'Exchange proposed.',accept:'Cards exchanged.',decline:'Offer closed.',salvage:'Received 5 Marks.'})[data.key]);
    }));
  }
  function bureau(){
    const inv=run.inventory,offers=run.offers;
    const sections=[['Booster pack',['pack','card']],['Next match',['morale','fate','hand']],['Expedition Assets',['heart','scout','ward',...Object.keys(run.assetInfo?.catalog||{})]]];
    function offer(o){
      const bought=inv.purchases.includes(o.id),price=o.price,limit=o.cap&&(inv.assets?.[o.kind]||0)>=o.cap;
      const preview=o.pool?.slice(0,2)||[];
      return (preview.length?'<div class="jr-pack">'+preview.map(id=>'<img src="'+esc(art(id))+'" alt="">').join('')+'</div>':'')+'<div class="jr-offer"><div>'+window.ExpeditionAssets.icon(o.kind)+'<strong>'+esc(o.cardId?card(o.cardId).name:o.name)+'</strong><p>'+esc(o.description||perks[o.kind])+'</p></div><button data-offer="'+esc(o.id)+'" '+(inv.ready||bought||o.reserved||limit||(inv.marks??inv.embers)<price?'disabled':'')+'>'+(bought?'Purchased':o.reserved?'Reserved':limit?'Owned':mark+price)+'</button></div>';
    }
    return '<div class="jr-screen supply-office">'+mast('Supply Bureau')+roster()+'<div class="jr-groups">'+sections.map(([name,kinds])=>{
      const group=offers.filter(o=>kinds.includes(o.kind));
      return group.length?'<article><h3>'+name+'</h3>'+group.map(offer).join('')+'</article>':'';
    }).join('')+'</div>'+(run.scoutDeck?'<details><summary>Next opponent’s deck</summary>'+[...new Set(run.scoutDeck)].map(id=>esc(card(id).name)+' ×'+run.scoutDeck.filter(c=>c===id).length).join(' · ')+'</details>':'')+'</div>';
  }
  function buyOffer(id){
    cue('buy');
    perform(async()=>{
      const offer=run.offers.find(o=>o.id===id);
      await action('buy',{offerId:id});
      if(run.phase==='map')showSupply();
      if(offer?.kind==='pack' && run.inventory.packCards?.length){
        const category=run.assetInfo.groups.find(g=>g.name+' pack'===offer.name);
        window.ExpeditionShow.pack(sceneFor(run.stages[run.stage]),offer.name,
          window.ExpeditionAssets.icon(category?.id||'pack',window.fateCategoryPaths),
          run.inventory.packCards.map(art),0,run.inventory.packCopies||1);
      }
    });
  }
  function showSupply(){
    stop();
    modal('Supply Bureau',run.offers?.length?bureau():'<p>Supplies are unavailable on this server.</p>',[button('Back to map',render)]);
    document.querySelectorAll('[data-offer]').forEach(b=>b.onclick=()=>buyOffer(b.dataset.offer));
  }
  async function showScores(){
    const {leaderboard}=await api();
    stop();
    modal('Leaderboard',scoreBoard(leaderboard),[button('Back to Map',render)]);
    document.querySelectorAll('.record-portrait').forEach(img=>img.onerror=()=>{img.onerror=null;img.src='blank.png';});
  }
  function scoreBoard(players,design=1){
    const entries=players?.map((p,i)=>'<article><em>'+String(i+1).padStart(2,'0')+'</em><img class="record-portrait" src="'+esc(p.photoURL||'blank.png')+'" alt=""><div><strong>'+esc(p.name)+'</strong><small>'+Number(p.campaigns||1)+' expedition'+(p.campaigns===1?'':'s')+'</small></div><b>'+Number(p.score).toLocaleString()+'<small>Points</small></b></article>').join('');
    return '<div class="field-scores scores-'+design+'"><header><small>ALPINE　 /　 JEREMIAH’S EXPEDITION</small><h2>Expedition standings</h2><span>All time　 ·　 Top five</span></header><section>'+(entries||'<p>'+(players?'No scores recorded yet.':'Leaderboard unavailable.')+'</p>')+'</section></div>';
  }
  async function saveAndClose(){
    stop();
    try{
      if(!run.local && run.phase!=='battle'){
        await remote(run.id+'/action',{method:'POST',body:{type:'leave'}});
      }
    }catch(error){poll();throw error;}
    selectedStage=null;
    closeModal();
  }
  function render(reportBackdrop=false){
    window.ExpeditionRecords.save(run);
    if(!run)return;
    if(!['map','battle'].includes(run.phase))selectedStage=null;
    if(selectedStage!==null && ['map','battle'].includes(run.phase)){stageBriefing(selectedStage);return;}
    const ready=run.inventory.ready,allReady=run.party.filter(Boolean).every(p=>p.ready),stage=run.stages[run.stage];
    let body="",controls=[button('Save & Close',saveAndClose)];
    if(run.phase==='lobby'){
      body=`<div class="host-office"><header><svg viewBox="0 0 100 80" fill="none" stroke="#d9b673" stroke-width="2"><path d="M3 68L32 24 43 40M26 68L60 6 97 68Z M49 26L60 33 71 26 M3 77H97"/></svg><div><small>ALPINE　 /　 Jeremiah’s Expedition　 ·　 ${run.party[1]?"Multiplayer":"Singleplayer"} Lobby</small><h2>${esc(run.name)}</h2></div><small class="office-count">Expedition party　 ${run.party.filter(Boolean).length} / 3</small></header><aside><div><small>Stage ${String((run.offset||0)+run.stage+1).padStart(2,"0")}</small><h2>${esc(stage.destination?.name||window.ExpeditionAtlas.stops[run.stage][0])}</h2>${esc(stage.name)}</div><p><small>From Jeremiah</small>${run.resumePhase?'Only your original party can rejoin. Ready up to resume from your saved checkpoint.':run.soloOnly?'Singleplayer only. You can host up to 5 multiplayer campaigns.':'Allies can find you in Join Campaign. Once you confirm, the roster is locked.'}</p></aside>${seats()}</div>`;
      controls.push(button(ready?'Not Ready':'Ready',()=>action('ready')));
      if(run.isHost)controls.push(button('Confirm Campaign',()=>action('confirm'),!allReady));
    }else if(run.phase==='shop'&&reportBackdrop!==true){
      body=bureau();
      controls.push(button('Expedition Assets',()=>showAssets()),button('Campaign Deck',showDeck),button(ready?'Keep Shopping':'Finished Shopping',()=>action('ready')));
      if(run.isHost)controls.push(button('Continue Expedition',()=>action('continue'),!allReady));
    }else{
      body=routeScreen();
      controls.push(button('Campaign Deck　'+run.inventory.deck.length+'/40',showDeck,run.phase!=='map'),
        button('Collection',showCollection),button('Supply Bureau',showSupply,run.phase!=='map'),button('Expedition Assets'+(run.assetInfo?.trades.length?' · '+run.assetInfo.trades.length:''),()=>showAssets(),run.phase!=='map'),button('Leaderboard',showScores));
    }
    modal("Jeremiah’s Expedition",body,controls);
    if(run.phase==='lobby'){
      const actions=document.querySelector('#modal-acts'),members=run.party.filter(Boolean);
      actions.firstElementChild.textContent='← Save & Close';
      if(run.isHost)actions.lastElementChild.textContent=run.resumePhase?'Resume Campaign ↗':'Confirm Campaign ↗';
      document.querySelector('.host-office aside>div').style.backgroundImage='linear-gradient(transparent,#231a22dc),url(ingamebackgrouds/'+stage.landscapeId+'.png)';
      actions.firstElementChild.insertAdjacentHTML('afterend','<small>'+members.filter(p=>p.ready).length+' of '+members.length+' ready</small>');
    }
    if(reportBackdrop===true||['map','battle','complete','failed'].includes(run.phase))document.querySelector('#modal .modal')?.classList.add('campaign-map-full');
    if(['complete','failed'].includes(run.phase))document.querySelectorAll('.atlas-stop').forEach(el=>{el.removeAttribute('data-stage');el.removeAttribute('tabindex');el.removeAttribute('role');});
    if(document.querySelector('.route-journal')){
      const icons=[
        'M4 3h13l4 4v14H3V3Z M8 3v6h8V3 M7 21v-8h10v8',
        'M3 15V3h10 M6 18V6h10 M9 9h12v13H9Z M15 12l3 3-3 3-3-3Z',
        'M3 3h7v7H3Z M14 3h7v7h-7Z M3 14h7v7H3Z M14 14h7v7h-7Z',
        shopPath,
        'M3 7h18v14H3z M8 7V3h8v4 M3 12h18 M10 12v3h4v-3',
        'M7 3h10v6a5 5 0 0 1-10 0Z M7 5H3q0 7 5 7 M17 5h4q0 7-5 7 M12 14v6 M7 21h10'
      ];
      document.querySelectorAll('#modal-acts button').forEach((b,i)=>b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[i]+'"/></svg>'));
      bindStages();
    }
    document.querySelectorAll('[data-offer]').forEach(b=>b.onclick=()=>buyOffer(b.dataset.offer));
    poll();
  }
  function bindStages(){
    const portrait=document.querySelector('.journal-commander img');
    if(portrait)portrait.onerror=()=>{portrait.onerror=null;portrait.src=portrait.dataset.backup;};
    document.querySelectorAll('.atlas-stop').forEach(el=>el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
    document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{
      const n=Number(b.dataset.stage);
      if(b.closest('.journal-stages'))return browseStage(n);
      cue('press');stageBriefing(n);
    });
  }
  function showCollection(){
    stop();
    const counts=new Map();
    for(const id of run.inventory.collection)counts.set(id,(counts.get(id)||0)+1);
    modal('Campaign Collection','<div class="journal-collection">'+[...counts].map(([id,n])=>'<button data-owned="'+esc(id)+'"><img src="'+esc(art(id))+'" alt="'+esc(card(id).name)+'">×'+n+'</button>').join('')+'</div>',[button('Back to Map',render)]);
    document.querySelectorAll('[data-owned]').forEach(b=>b.onclick=()=>{
      cue();const id=b.dataset.owned;
      modal(esc(card(id).name),deckBuilderCardInfoHtml(card(id),run.inventory.deck.filter(c=>String(c)===id).length),[button('Back to collection',showCollection)]);
    });
  }
  function showDeck(){
    stop();
    const {collection,ready}=run.inventory,deck=run.inventory.deck.map(String);
    const tally=ids=>ids.reduce((m,id)=>m.set(id,(m.get(id)||0)+1),new Map());
    const owned=tally(collection.map(String));
    const types=[...new Set(['Supporter','Initiator','Coordinator','Dauntless','Improvisor',...collection.map(id=>card(id).type).filter(t=>t&&t!=='Counter')])];
    modal('Campaign Deck',`<div class="reserve-ledger">
      <header><div><small>ALPINE　 /　 JEREMIAH’S EXPEDITION</small><h1>Campaign Deck</h1></div><button data-all>Full collection ↗</button></header>
      <nav><div class="ledger-tabs">${["",...types].map(t=>`<button data-type="${t}" aria-pressed="${!t}">${t?t==="Dauntless"?t:t+"s":"All cards"}</button>`).join("")}</div><input type="search" aria-label="Search cards" placeholder="Search cards…"></nav>
      <div class="ledger-panes"><section><h2>Reserve cards</h2><div class="ledger-grid"></div></section>
      <aside><h2>Active deck　·　${deck.length}</h2><div class="ledger-list"></div></aside></div>
      <footer><button data-map>← Map</button><span role="status"></span><div><button data-undo>Undo</button> <button data-swap disabled>Save deck</button></div></footer></div>`,[]);
    const root=document.querySelector('#modal .reserve-ledger');
    const frame=root.closest('.modal');
    const fit=()=>{frame.style.zoom=String(Math.min((innerWidth-70)/1600,(innerHeight-40)/1000,1));};
    fit();
    const resize=new ResizeObserver(fit);
    resize.observe(document.documentElement);
    const cleanup=new MutationObserver(()=>{
      if(root.isConnected)return;
      resize.disconnect();cleanup.disconnect();if(!frame.querySelector('.reserve-ledger'))frame.style.removeProperty('zoom');
    });
    cleanup.observe(frame,{childList:true,subtree:true});
    const search=root.querySelector('input'),grid=root.querySelector('.ledger-grid'),swap=root.querySelector('[data-swap]');
    const list=root.querySelector('.ledger-list'),status=root.querySelector('[role=status]'),undo=root.querySelector('[data-undo]');
    const history=[];
    let filter='',all=true;
    function change(id,add){
      if(ready)return;
      const count=deck.filter(x=>x===id).length;
      if(add&&count>=owned.get(id)){status.textContent='Every owned copy is already in your deck.';return;}
      if(add&&deck.length>=40){status.textContent='Deck full. Remove a card first.';return;}
      if(!add&&!count)return;
      history.push(deck.slice());
      if(add)deck.push(id);else deck.splice(deck.lastIndexOf(id),1);
      cue('deck');draw();
    }
    function inspect(id){
      cue('deck');
      const dialog=document.createElement('dialog');
      dialog.className='ledger-info';
      root.append(dialog);
      function refresh(){
        const n=deck.filter(x=>x===id).length;
        dialog.innerHTML=deckBuilderCardInfoHtml(card(id),n)+'<div class="info-actions"><button data-close>Close</button><button data-remove>Remove from Deck</button><button data-add>Add to Deck</button></div>';
        dialog.querySelector('[data-close]').onclick=()=>dialog.close();
        const minus=dialog.querySelector('[data-remove]'),plus=dialog.querySelector('[data-add]');
        minus.disabled=ready||!n;plus.disabled=ready||deck.length>=40||n>=owned.get(id);
        minus.onclick=()=>{change(id,false);refresh();};
        plus.onclick=()=>{change(id,true);refresh();};
      }
      dialog.onclose=()=>dialog.remove();
      dialog.onkeydown=e=>e.stopPropagation();
      refresh();dialog.showModal();
    }
    function draw(){
      const active=tally(deck),top=grid.scrollTop,offset=list.scrollTop;
      const items=[...owned].filter(([id])=>(all||owned.get(id)>(active.get(id)||0))&&(!filter||card(id).type===filter)&&card(id).name.toLowerCase().includes(search.value.trim().toLowerCase()));
      items.sort(([a],[b])=>String(a).localeCompare(String(b),undefined,{numeric:true}));
      grid.innerHTML=items.map(([id,n])=>`<button data-card="${esc(id)}" title="${esc(card(id).name)}"><img src="${esc(art(id))}" alt="${esc(card(id).name)}"><b>${active.get(id)||0} / ${n}</b></button>`).join('')||'<p>No matching cards</p>';
      list.innerHTML=[...active].map(([id,n])=>`<button data-card="${esc(id)}"><img src="${esc(art(id))}" alt=""><span>${esc(card(id).name)}</span><b>×${n} <span data-minus title="Remove one">−</span></b></button>`).join('');
      root.querySelector('aside h2').textContent='Active deck · '+deck.length;
      root.querySelector('section h2').textContent=all?'Campaign collection':'Reserve cards';
      root.querySelector('[data-all]').textContent=all?'Reserves only':'Full collection ↗';
      grid.scrollTop=top;list.scrollTop=offset;
      undo.disabled=!history.length;
      swap.disabled=ready||deck.length!==40||!history.length;
      status.textContent=deck.length+' / 40　 ·　 '+(ready?'Unready to edit your deck.':'Click for details. Right-click to add or remove.');
    }
    for(const area of [list,grid]){
      area.onclick=e=>{
        const b=e.target.closest('[data-card]');if(!b)return;
        if(e.target.closest('[data-minus]'))change(b.dataset.card,false);else inspect(b.dataset.card);
      };
      area.oncontextmenu=e=>{
        const b=e.target.closest('[data-card]');if(!b)return;
        e.preventDefault();e.stopPropagation();change(b.dataset.card,area===grid);
      };
    }
    root.querySelector('[data-all]').onclick=()=>{cue();all=!all;search.value='';setFilter('');};
    function setFilter(value){
      filter=value;
      root.querySelectorAll('[data-type]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.type===value)));

      draw();
    }
    root.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{cue('deck');setFilter(b.dataset.type);});
    root.querySelector('[data-map]').onclick=()=>{cue();selectedStage=null;render();};
    undo.onclick=()=>{if(history.length){cue();deck.splice(0,deck.length,...history.pop());draw();}};

    search.oninput=draw;
    swap.onclick=()=>{cue();perform(async()=>{await action('saveDeck',{deck:deck.slice()});showDeck();});};
    draw();
  }
  const sceneFor=st=>'ingamebackgrouds/'+(st?.landscapeId||'igb1')+'.png';
  let playedStage;
  function afterMatch(){
    window.ExpeditionRecords.save(run);
    selectedStage=null;
    window.expeditionMatchActive=false;
    const result=run.lastResult, played=playedStage;
    playedStage=null;
    if(!played || result?.matchId!==played.id)return render();
    const finished=run,failed=finished.phase==='failed'||finished.endurance===0;
    render(true);
    stop();
    window.ExpeditionShow.report(played.scene,result,finished.inventory,art,mark,finished.score,finished.endurance,failed,()=>{
      if(failed)window.expeditionFinal(finished,saveAndClose);
      else render();
    });
  }
  async function enterBattle(){
    run=await api(run.id);
    if(run.phase!=='battle'||(!run.local&&!run.credential)){render();return;}
    stop();
    const stage=run.stages[run.stage],boss=commanderFor(stage,run.stage);
    window.expeditionMatchActive=true;
    playedStage={id:run.matchId,scene:sceneFor(stage)};
    const intro=()=>window.ExpeditionShow.matchup(playedStage.scene,(run.offset||0)+run.stage+1,
      stage.destination?.name||window.ExpeditionAtlas.stops[run.stage][0],run.party.filter(Boolean),
      {name:boss.name,photoURL:boss.portrait},LANDSCAPES[stage.landscapeId],stage.fatePercent);
    inBattle=true;
    const matchup=intro();
    try{
      const [,saves]=await Promise.all([matchup,run.local?local():window.fateAuthorityV3Beta.connect(run.credential)]);
      stop();closeModal();
      if(run.local){
        saves.play(run,()=>{inBattle=false;window.openCampaign();run=saves.request(run.id);afterMatch();saves.publish(remote);});
      }else await window.fateAuthorityV3Beta.mountGameScreen();
    }catch(error){window.expeditionMatchActive=false;inBattle=false;render();throw error;}
    finally{matchup.then(close=>close(),()=>{});}
  }
  window.openCampaign=()=>{
    stop();preview=null;selectedStage=null;closeModal();
    window.ExpeditionDesk.open({
      list:()=>api(),
      host:async name=>{
        const body={...profile(),name,listed:true};
        try{return await api('',{method:'POST',body});}
        catch(e){
          if(!e.message.includes('only host 5'))throw e;
          toast('You can only host 5 multiplayer campaigns. This lobby is singleplayer only.');
          return api('',{method:'POST',body:{...body,soloOnly:true}});
        }
      },
      join:async id=>{if(!/^[A-F0-9]{10}$/.test(id))throw Error('Enter the ten-character party code.');return api(id+'/join',{method:'POST',body:profile()});},
      load:async id=>{
        const saves=await local();
        return saves.has(id)?saves.request(id):remote(id+'/action',{method:'POST',body:{type:'openSave'}});
      },
      remove:id=>api(id+'/action',{method:'POST',body:{type:'delete'}}),
      resume:next=>{run=next;render();},
      exit:()=>{stop();window.ExpeditionDesk.hide();showScreen('s-title');}
    });
  };
  async function resumeResult(id,played){
    if(!played||played!==playedStage||run?.id!==id)return;
    window.openCampaign();
    const generation=epoch;
    for(let attempt=0;generation===epoch&&played===playedStage&&run?.id===id;attempt++){
      try{
        const next=await api(id);
        if(generation!==epoch||played!==playedStage||run?.id!==id)return;
        if(next.lastResult?.matchId===played.id){
          run=next;afterMatch();return;
        }
        if(next.phase!=='battle'||next.matchId!==played.id){
          run=next;playedStage=null;render();return;
        }
      }catch(error){
        if(generation!==epoch)return;
        if(/campaign not found/i.test(error.message)){toast(error.message);return;}
        if(attempt===2)toast('Waiting for campaign results…');
      }
      await new Promise(resolve=>setTimeout(resolve,Math.min(4000,400*(attempt+1))));
    }
  }
  window.addEventListener('fate-screen-changed',event=>{
    if(inBattle&&playedStage&&['s-game','s-win'].includes(event.detail?.from)&&!['s-game','s-win'].includes(event.detail?.to)){
      const veil=document.createElement('div');
      veil.style.cssText='position:fixed;inset:0;z-index:2147483647;background:linear-gradient(#261e2bbd,#211e26ea),url("'+playedStage.scene+'") center/cover,#241923';
      document.body.append(veil);
      const played=playedStage,start=performance.now();
      function uncover(){
        if(played!==playedStage||performance.now()-start>4000){veil.remove();return;}
        requestAnimationFrame(uncover);
      }
      requestAnimationFrame(uncover);
    }
    if(inBattle&&run&&!run.local&&['s-game','s-win'].includes(event.detail?.from)&&!['s-game','s-win'].includes(event.detail?.to)){
      const id=run.id,played=playedStage;
      inBattle=false;window.expeditionMatchActive=false;
      setTimeout(()=>resumeResult(id,played),0);
      window.fateAuthorityV3Beta.disconnect({forget:true});
    }
  });
})();
