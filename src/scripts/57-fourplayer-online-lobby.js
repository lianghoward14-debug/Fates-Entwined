/* Shared four-seat waiting rooms; all seat mutations are server-owned. */
(() => {
  let selection=null,room=null,timer=null,epoch=0,pending=false;
  const esc=value=>escapeHtml(String(value??''));
  const request=(path,options)=>{
    const api=window.fateAuthorityV3Beta;
    if(!api?.fourPlayerLobbyRequest)throw new Error('Online lobby connection is unavailable. Please update the game client.');
    return api.fourPlayerLobbyRequest(path,options);
  };
  const profile=()=>({...selection,name:USER_PROFILE.username||'Player',photoURL:getProfileImgSrc(),rankElo:USER_PROFILE.elo||600});
  const stop=()=>{clearTimeout(timer);timer=null;epoch++;};
  function button(label,action,disabled=false){return {label,action,disabled};}
  function sound(){if(typeof playSfx==='function')playSfx('uiClick');}
  async function run(action){
    if(pending)return;
    pending=true;
    try{await action();}catch(error){toast(error.message||'Unable to update lobby.');}finally{pending=false;}
  }
  function schedule(){
    clearTimeout(timer);const token=epoch;
    timer=setTimeout(async()=>{
      if(token!==epoch||!room)return;
      if(!document.querySelector('.four-online-seats') || !document.getElementById('modal')?.classList.contains('on')){stop();return;}
      try{const updated=await request(room.code);if(token!==epoch)return;
        if(updated.revision!==room.revision){room=updated;renderRoom();}
      }catch(error){if(token===epoch)toast(error.message);}
      if(token===epoch)schedule();
    },2500);
  }
  async function action(type,seat){
    const updated=await request(room.code+'/action',{method:'POST',body:{type,seat,revision:room.revision}});
    if(updated.left){stop();room=null;return browse();}
    room=updated;renderRoom();
  }
  function renderRoom(){
    if(room.phase==='playing' && room.credential){
      const credential=room.credential,seats=room.seats;stop();room=null;
      const portrait=seat=>'<article class="headmaster-match-person"><img class="headmaster-match-portrait" src="'+esc(seat.photoURL||'blank.png')+'" alt=""><h3>'+esc(seat.name)+'</h3><div class="headmaster-match-rank">'+renderRankBadge(seat.rankElo,'lg')+'</div></article>';
      showModal('Four Player Mode','<section class="headmaster-match"><header><small>FATES ENTWINED</small><h2>Headmaster’s Challenge</h2></header><div class="headmaster-match-lineup"><section><h4>ALLIED COMMAND</h4><div class="headmaster-match-trio">'+seats.slice(0,3).map(portrait).join('')+'</div><div class="headmaster-match-divider"></div></section><strong class="headmaster-match-vs">VS</strong><section class="headmaster-match-boss"><h4>HEADMASTER</h4>'+portrait(seats[3])+'<div class="headmaster-match-divider"></div></section></div></section>',[]);
      return window.fateAuthorityV3Beta.connect(credential).then(()=>{closeModal();return window.fateAuthorityV3Beta.mountGameScreen();}).catch(error=>{closeModal();toast(error.message);});
    }
    const own=room.seats.find(s=>s?.playerId===room.selfId),host=room.hostId===room.selfId;
    const tiles=room.seats.map((seat,index)=>{
      const role=index===3?'Headmaster':'Ally '+(index+1);
      const pic=seat?.photoURL||'blank.png';
      let controls='';
      if(!seat)controls='<button data-action="seat" data-seat="'+index+'">Take Seat</button>'+(host?'<button data-action="add-ai" data-seat="'+index+'">Add AI</button>':'');
      else if(seat.kind==='ai'&&host)controls='<button data-action="remove-ai" data-seat="'+index+'">Remove AI</button>';
      else if(seat.playerId===room.selfId)controls=index===3?'<button data-action="vacate">Vacate Seat</button>':'<button data-action="seat" data-seat="3" '+(room.seats[3]?'disabled':'')+'>Become Headmaster</button>';
      return '<article class="'+(index===3?'headmaster':'')+'"><h3>'+role+'</h3><img src="'+esc(pic)+'" alt=""><strong>'+esc(seat?.name||'Awaiting player')+'</strong><div class="online-seat-rank">'+(seat?renderRankBadge(seat.rankElo,'lg'):'')+'</div><small>'+(seat?(seat.ready?'Ready':'Not ready'):'Open seat')+'</small><div class="online-seat-actions">'+controls+'</div></article>';
    }).join('');
    showModal("Headmaster’s Challenge",
      '<div class="four-online"><header><strong>LOBBY '+esc(room.code)+'</strong><span>'+(room.randomized?'Randomized decks':'Chosen decks')+'</span><p>Share this code with the other players, or find this room in the lobby list.</p></header><div class="four-online-seats">'+tiles+'</div>'+
      (!room.canStart?'<p class="four-online-note">This server supports waiting rooms. Four-player online matches are not enabled yet.</p>':'')+'</div>',
      [button('Leave Lobby',()=>run(()=>action('leave'))),button(own?.ready?'Not Ready':'Ready',()=>run(()=>action('ready')),!own),
       ...(host?[button('Start Match',()=>run(()=>action('start')),!room.canStart||room.seats.some(s=>!s||!s.ready))]:[])]);
    document.querySelectorAll('.four-online [data-action]').forEach(b=>b.onclick=()=>{sound();run(()=>action(b.dataset.action,b.dataset.seat===undefined?undefined:Number(b.dataset.seat)));});
    schedule();
  }
  async function browse(){
    const token=++epoch;clearTimeout(timer);
    let result;
    try{result=await request('?randomized='+!!selection.randomized);}catch(error){
      showModal('Four Player Lobbies','<p>'+esc(error.message)+'</p>',[button('Back',()=>window.openFreePlayPath('human',true)),button('Retry',()=>run(browse))]);return;
    }
    if(token!==epoch)return;
    const list=result.rooms||[];
    showModal('Four Player Lobbies','<div class="four-online"><header><strong>HEADMASTER’S CHALLENGE</strong><p>Join an open lobby or create one for your group.</p></header><div class="four-online-code"><input id="four-lobby-code" maxlength="10" placeholder="Lobby code" aria-label="Lobby code"><button id="four-lobby-join">Join by Code</button></div><div class="four-online-list">'+
      (list.length?list.map(r=>'<button data-room="'+esc(r.code)+'"><strong>'+esc(r.code)+'</strong><span>'+esc(r.seats.find(s=>s?.playerId===r.hostId)?.name||'Lobby')+'</span><b>'+r.seats.filter(Boolean).length+'/4</b></button>').join(''):'<p>No open lobbies for this deck mode. Create one to invite your group.</p>')+'</div></div>',
      [button('Back',()=>{stop();window.openFreePlayPath('human',true);}),button('Refresh',()=>run(browse)),button('Create Lobby',()=>run(async()=>{room=await request('',{method:'POST',body:profile()});renderRoom();}))]);
    const join=code=>run(async()=>{
      code=String(code).trim().toUpperCase();
      if(!/^[A-F0-9]{10}$/.test(code))throw new Error('Enter a 10-character lobby code.');
      room=await request(code+'/join',{method:'POST',body:profile()});renderRoom();
    });
    document.getElementById('four-lobby-join').onclick=()=>{sound();join(document.getElementById('four-lobby-code').value);};
    document.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>{sound();join(b.dataset.room);});
  }
  window.openFourPlayerOnlineBrowser=options=>{selection=options;stop();return run(async()=>{if(room){room=await request(room.code);renderRoom();}else await browse();});};
})();
