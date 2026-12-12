/* Shared four-seat waiting rooms; seat changes remain server-owned. */
(()=>{
 let selection=null,room=null,timer=null,epoch=0,pending=false,starting=false;
 const esc=v=>escapeHtml(String(v??''));
 const request=(path,options)=>{
  if(!window.fateAuthorityV3Beta?.fourPlayerLobbyRequest)throw Error('Online connection is unavailable. Please update the game client.');
  return window.fateAuthorityV3Beta.fourPlayerLobbyRequest(path,options);
 };
 const profile=()=>({...selection,name:USER_PROFILE.username||'Player',photoURL:getProfileImgSrc(),rankElo:USER_PROFILE.elo||600});
 const sound=()=>{if(typeof playSfx==='function')playSfx('uiClick');};
 const stop=()=>{clearTimeout(timer);timer=null;epoch++;};
 const button=(label,action,disabled=false)=>({label,action:()=>{sound();return action();},disabled});
 function removeLobby(){const root=document.getElementById('fourplayer-lobby');root?._fitObserver?.disconnect();root?._frameObserver?.disconnect();root?.remove();}
 async function run(fn){if(pending)return;pending=true;try{await fn();}catch(e){toast(e.message||'Unable to update lobby.');}finally{pending=false;}}
 function frames(root){
  const nodes=[root.querySelector('.fourplayer-lobby-box'),...root.querySelectorAll('.fourplayer-lobby-seats article')].map(panel=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS('http://www.w3.org/2000/svg','path');
   svg.setAttribute('class','fourplayer-closed-frame');svg.setAttribute('aria-hidden','true');svg.append(path);panel.prepend(svg);return {panel,svg,path};
  });
  root._frameObserver=new ResizeObserver(()=>nodes.forEach(({panel,svg,path})=>{
   const w=panel.clientWidth,h=panel.clientHeight,d=panel.tagName==='ARTICLE'?12:20;
   svg.setAttribute('viewBox','0 0 '+w+' '+h);
   path.setAttribute('d','M '+d+' 1 H '+(w-d)+' L '+(w-1)+' '+d+' V '+(h-d)+' L '+(w-d)+' '+(h-1)+' H '+d+' L 1 '+(h-d)+' V '+d+' Z');
  }));nodes.forEach(({panel})=>root._frameObserver.observe(panel));
 }
 function schedule(){
  clearTimeout(timer);const token=epoch;
  timer=setTimeout(async()=>{
   if(token!==epoch||!room||starting)return;
   if(!document.querySelector('#fourplayer-lobby[data-online]')){stop();return;}
   try{const updated=await request(room.code);if(token!==epoch)return;if(updated.revision!==room.revision){room=updated;renderRoom();}}
   catch(e){if(token===epoch)toast(e.message);}
   if(token===epoch)schedule();
  },2500);
 }
 async function action(type,seat){
  const updated=await request(room.code+'/action',{method:'POST',body:{type,seat,revision:room.revision}});
  if(updated.left){stop();room=null;removeLobby();return browse();}
  room=updated;renderRoom();
 }
 async function enterMatch(){
  if(starting)return;starting=true;stop();removeLobby();
  const match=room;
  window.FATE_HEADMASTER_ROSTER=match.seats.map(s=>({...s}));
  try{await window.presentHeadmasterMatchup(match.seats,window.fateAuthorityV3Beta.connect(match.credential));await window.fateAuthorityV3Beta.mountGameScreen({beforeMount:closeModal});room=null;}
  catch(e){showModal('Unable to enter match','<p>'+esc(e.message)+'</p>',[button('Back to Lobbies',()=>{room=null;browse();}),button('Retry',()=>enterMatch())]);}
  finally{starting=false;}
 }
 function restoreAIProfiles(){
  if(!room?.seats||typeof AI_OPPONENTS==='undefined')return;
  const used=new Set(room.seats.filter(Boolean).map(s=>s.name));
  room.seats=room.seats.map((seat,index)=>{if(seat?.kind!=='ai')return seat;const named=AI_OPPONENTS.find(p=>p.name===seat.name);if(named)return {...seat,photoURL:getAIProfileImg(named,'circle'),rankElo:named.elo||600};if(seat.name&&seat.name!=='AI Player'&&seat.photoURL&&seat.photoURL!=='blank.png')return seat;const seed=[...room.code].reduce((n,c)=>((n*31+c.charCodeAt(0))>>>0),0);let offset=(seed+index*17)%AI_OPPONENTS.length;for(let tries=0;tries<AI_OPPONENTS.length&&used.has(AI_OPPONENTS[offset].name);tries++)offset=(offset+1)%AI_OPPONENTS.length;const p=AI_OPPONENTS[offset];used.add(p.name);return {...seat,name:p.name,photoURL:getAIProfileImg(p,'circle'),rankElo:p.elo||600};});
 }
 function renderRoom(){
  restoreAIProfiles();
  if(room.phase==='playing'&&room.credential){void enterMatch();return;}
  window.ensureFourPlayerLobbyStyle();closeModal();removeLobby();
  const own=room.seats.find(s=>s?.playerId===room.selfId),host=room.hostId===room.selfId;
  const root=document.createElement('div');root.id='fourplayer-lobby';root.dataset.online='true';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','fourplayer-lobby-title');
  const tiles=room.seats.map((seat,index)=>{
   let controls='';
   if(!seat)controls='<button data-action="seat" data-seat="'+index+'">Take Seat</button>'+(host?'<button data-action="add-ai" data-seat="'+index+'">Add AI</button>':'');
   else if(seat.kind==='ai'&&host)controls='<button data-action="remove-ai" data-seat="'+index+'">Remove AI</button>';
   else if(seat.playerId===room.selfId)controls=index===3?'<button data-action="vacate">Vacate Seat</button>':'<button data-action="seat" data-seat="3" '+(room.seats[3]?'disabled':'')+'>Become Headmaster</button>';
   return '<article class="'+(index===3?'boss ':'')+(!seat?'is-empty':'')+'"><h3>'+(index===3?'HEADMASTER':'ALLY '+(index+1))+'</h3><div class="fourplayer-lobby-portrait">'+(seat?'<img src="'+esc(seat.photoURL||'blank.png')+'" alt="">':'+')+'</div><strong>'+esc(seat?.name||'Awaiting player')+'</strong><div class="fourplayer-lobby-rank">'+(seat?renderRankBadge(seat.rankElo,'lg'):'')+'</div><div class="fourplayer-seat-actions"><span class="four-seat-ready '+(seat?.ready?'ready':'')+'">'+(seat?(seat.ready?'Ready':'Not ready'):'Open seat')+'</span>'+controls+'</div><small>'+(index===3?'3 Supporter Sets / 2 Draws per turn / 6 Call to Arms / ×1.25 Zone Fate':'1 Supporter Set per turn')+'</small></article>';
  }).join('');
  root.innerHTML='<section class="fourplayer-lobby-box"><header class="fourplayer-lobby-header"><span class="fourplayer-lobby-kicker">FATES ENTWINED / MATCH LOBBY</span><h2 id="fourplayer-lobby-title">HEADMASTER’S CHALLENGE</h2><p>Three players share a board and 200 Morale against a Headmaster with 400 Morale. Each ally keeps their own hand and deck; all three must end their turn before the Headmaster plays.</p></header><div class="four-online-room-code"><span>ONLINE LOBBY</span><span>'+(room.randomized?'Randomized decks':'Chosen decks')+'</span></div><div class="fourplayer-lobby-teamline"><span>ALLIED COMMAND <b>200 SHARED MORALE</b></span><span>HEADMASTER <b>400 MORALE</b></span></div><div class="fourplayer-lobby-seats">'+tiles+'</div><div class="fourplayer-lobby-bottom"><span class="fourplayer-lobby-count">'+room.seats.filter(Boolean).length+' / 4 SEATS FILLED</span></div><footer><button data-action="leave">Leave Lobby</button>'+(host?'<button data-fill>Fill empty seats with AI</button>':'')+'<button data-action="ready" '+(!own?'disabled':'')+'>'+(own?.ready?'Not Ready':'Ready')+'</button>'+(host?'<button class="fourplayer-lobby-start" data-action="start" '+(!room.canStart||(!room.seats[3]||room.seats.slice(0,3).filter(Boolean).length<2||room.seats.some(s=>s&&!s.ready))?'disabled':'')+'>Start Match</button>':'')+'</footer></section>';
  const two=room.seats.slice(0,3).filter(Boolean).length===2;
  root.querySelector('.fourplayer-lobby-header p').textContent=(two?'Two':'Three')+' allies share a board and 200 Morale against a Headmaster with '+(two?300:400)+' Morale. Each ally keeps their own hand and deck and can set '+(two?'2 Supporters':'1 Supporter')+' per turn. All allies must end their turn before the Headmaster plays.';
  root.querySelector('.fourplayer-lobby-seats article.boss small').textContent='3 Supporter Sets / 2 Draws per turn / '+(two?4:6)+' Call to Arms / ×1.25 Zone Fate';
    root.querySelector('.fourplayer-lobby-teamline span:last-child b').textContent=(two?300:400)+' MORALE';
  root.querySelectorAll('.fourplayer-lobby-seats article:not(.boss) small').forEach(el=>el.textContent=(two?'2 Supporter Sets':'1 Supporter Set')+' per turn');

  document.body.append(root);frames(root);window.fitFourPlayerLobby(root);
  root.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{sound();run(()=>action(b.dataset.action,b.dataset.seat===undefined?undefined:Number(b.dataset.seat)));});
  root.querySelector('[data-fill]')?.addEventListener('click',()=>{sound();run(async()=>{for(let i=0;i<4;i++)if(!room.seats[i])room=await request(room.code+'/action',{method:'POST',body:{type:'add-ai',seat:i,revision:room.revision}});renderRoom();});});
  schedule();
 }
 const crown='<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35"/><path d="M19 29l11 10 10-19 10 19 11-10-6 27H25zM25 62h30"/></svg>';
 function prepareDeck(next){
  if(selection.randomized){const ids=buildFreePlayRandomDeck();if(!ids)return toast('A random deck is unavailable right now.');selection={...selection,deckIds:ids,selectedDeckKey:'freeplay_random',selectedDeckName:'Randomized Deck'};return next();}
  return renderUnifiedChooseDeckModal(0,{freeMode:true,title:'Choose Your Deck',modeLabel:'HEADMASTER’S CHALLENGE',allowOrder:false,onPlay(key,preset,presentation){selection={...selection,selectedDeckKey:key,selectedDeckName:preset.name||'Deck',deckIds:[...presentation.ids]};closeModal();next();}});
 }
 const randomCrown='<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35"/><path d="M21 23l10 8 9-15 9 15 10-8-5 22H26zM23 53h8c9 0 9 12 18 12h8m-5-5 5 5-5 5M23 65h8c9 0 9-12 18-12h8m-5-5 5 5-5 5"/></svg>';
 async function browse(selectedCode=null){
  removeLobby();const token=++epoch;clearTimeout(timer);
  let result;try{result=await request('');}catch(e){showModal('Four Player Lobbies','<p>'+esc(e.message)+'</p>',[button('Back',()=>openFreePlayMenu({force:true})),button('Retry',()=>run(browse))]);return;}
  if(token!==epoch)return;
  const refreshingBrowser=!!document.querySelector('#modal.on .four-lobby-browser');
  const list=(result.rooms||[]).filter(r=>r.seats.some(s=>!s));let selected=list.some(r=>r.code===selectedCode)?selectedCode:null;
  showModal('Four Player Lobbies','<section class="four-lobby-browser"><header><div class="four-browser-emblem">'+(selection.randomized?randomCrown:crown)+'</div><div><h2>Headmaster’s Challenge</h2><p>'+(selection.randomized?'Randomized decks':'Chosen decks')+'</p></div></header><div class="four-browser-modes"><button data-four-mode="true" aria-pressed="'+!!selection.randomized+'">Randomized decks</button><button data-four-mode="false" aria-pressed="'+!selection.randomized+'">Choose your deck</button></div><div class="four-browser-toolbar"><h3>Open Lobbies <span>'+list.length+'</span></h3><button id="four-host-lobby">Host a Lobby</button></div><div class="four-browser-rooms">'+(list.length?list.map(r=>'<button class="four-browser-room" data-room="'+esc(r.code)+'"><span class="four-room-crown">'+crown+'</span><span><strong>'+esc(r.seats.find(s=>s?.playerId===r.hostId)?.name||'Open lobby')+'</strong><small>'+esc(r.code)+' · '+(r.randomized?'Randomized decks':'Chosen decks')+'</small></span><span class="four-room-capacity">'+r.seats.map(s=>'<i class="'+(s?'filled':'')+'"></i>').join('')+'<small>'+r.seats.filter(Boolean).length+' / 4 seated</small></span><b>Select</b></button>').join(''):'<div class="four-browser-empty">'+crown+'<h3>No open lobbies</h3><p>Host a lobby to invite your group.</p></div>')+'</div></section>',[button('Back',()=>{stop();openFreePlayMenu({force:true});}),button('Refresh',()=>run(browse)),button('Join Lobby',()=>{if(selected){const target=list.find(r=>r.code===selected);selection={randomized:target.randomized};prepareDeck(()=>join(selected));}})],{immediate:true,silentOpen:refreshingBrowser});
  document.getElementById('four-host-lobby').onclick=()=>{sound();prepareDeck(()=>run(async()=>{room=await request('',{method:'POST',body:profile()});renderRoom();}));};
  const join=code=>run(async()=>{code=String(code).trim().toUpperCase();if(!/^[A-F0-9]{10}$/.test(code))throw Error('Enter a 10-character lobby code.');room=await request(code+'/join',{method:'POST',body:profile()});renderRoom();});
  document.querySelectorAll('[data-four-mode]').forEach(b=>b.onclick=()=>{sound();selection={randomized:b.dataset.fourMode==='true'};run(browse);});
  document.querySelectorAll('[data-room]').forEach(b=>{b.classList.toggle('selected',b.dataset.room===selected);b.setAttribute('aria-pressed',String(b.dataset.room===selected));b.onclick=()=>{sound();selected=b.dataset.room;document.querySelectorAll('[data-room]').forEach(item=>{item.classList.toggle('selected',item===b);item.setAttribute('aria-pressed',String(item===b));});const joinButton=[...document.querySelectorAll('#modal button')].find(item=>item.textContent.trim()==='Join Lobby');if(joinButton)joinButton.disabled=false;};});
  const joinButton=[...document.querySelectorAll('#modal-acts button')].find(item=>item.textContent.trim()==='Join Lobby');if(joinButton)joinButton.disabled=!selected;
  const signature=JSON.stringify(result.rooms||[]);
  const refresh=()=>{timer=setTimeout(async()=>{
    if(token!==epoch||room||!document.querySelector('#modal.on .four-lobby-browser'))return;
    if(pending){refresh();return;}
    try{const latest=await request('');if(token!==epoch||room||!document.querySelector('#modal.on .four-lobby-browser'))return;
      if(JSON.stringify(latest.rooms||[])!==signature){await browse(selected);return;}
    }catch(e){/* Keep the current list visible through a transient outage. */}
    if(token===epoch)refresh();
  },2500);};
  refresh();
 }
 window.openFourPlayerOnlineBrowser=options=>{selection=options||{};stop();return run(async()=>{if(room){room=await request(room.code);renderRoom();}else await browse();});};
})();
