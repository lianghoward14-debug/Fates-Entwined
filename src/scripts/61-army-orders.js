/* Army Orders: the issuer pays placement limits; the ally owns the card. */
(()=>{
  const context=()=>{
    if(typeof G==='undefined'||!G)return null;
    const online=G._fourPlayerOnline;
    const local=online?.seatId??G._fourPlayerLocalSeat;
    const seats=online?.seats||G._fourPlayerState?.seats;
    return Number.isInteger(local)&&local<3&&seats?{local,seats}:null;
  };
  window.getArmyOrdersSeat=card=>{
    const ctx=context(),target=G?._armyOrders?.[String(card?.iid)];
    return ctx&&Number.isInteger(target)&&target!==ctx.local&&target<3&&ctx.seats[target]&&ctx.seats[target].kind!=='empty'&&ctx.seats[target].controller!=='empty'?target:null;
  };
  window.filterArmyOrdersCommands=commands=>commands.filter(command=>{
    if(!['SET_CARD','CONSOLIDATE_CARD'].includes(command.type))return true;
    const target=window.getArmyOrdersSeat({iid:command.payload?.cardIid});
    return target==null?command.payload?.armyOrdersSeatId==null:command.payload?.armyOrdersSeatId===target;
  });
  window.appendArmyOrdersButton=(card,fromHand,container)=>{
    const ctx=context();if(!ctx||!fromHand||!card?.iid)return;
    if(!ctx.seats.slice(0,3).some((s,id)=>id!==ctx.local&&s.kind!=='empty'&&s.controller!=='empty'))return;
    const seat=ctx.seats[ctx.local],hand=seat.hand||G.players?.[0]?.hand||[];
    if(!hand.some(c=>c.iid===card.iid)||card.type==='Counter')return;
    const button=document.createElement('button');button.className='btn sm army-orders-button';button.textContent='Army Orders';
    button.onclick=()=>window.openArmyOrders(card);const wrap=document.createElement('span'),help=document.createElement('span');
    wrap.className='fourplayer-mark-help';help.className='fourplayer-mark-tooltip';
    help.id='army-orders-tooltip';help.setAttribute('role','tooltip');
    help.textContent='Choose an ally to receive this card when you play it. You spend your own set or consolidation. Your ally controls the card, receives its effects and can mark it.';
    button.setAttribute('aria-describedby',help.id);wrap.append(button,help);container.appendChild(wrap);
  };
  window.openArmyOrders=card=>{
    const ctx=context();if(!ctx)return;
    const selected=window.getArmyOrdersSeat(card);
    const allies=ctx.seats.map((seat,id)=>({seat,id})).filter(({seat,id})=>id<3&&id!==ctx.local&&seat.kind!=='empty'&&seat.controller!=='empty');
    const esc=value=>escapeHtml(String(value||''));
    showModal('Army Orders',`<section class="army-orders-picker"><header><span>ALLIED COMMAND</span><h2>Choose an ally</h2><p>Use your placement allowance. Your ally receives the card and its effects.</p></header><div class="army-orders-allies">${allies.map(({seat,id})=>`<button type="button" class="army-orders-ally${selected===id?' selected':''}" data-orders-seat="${id}" aria-pressed="${selected===id}"><span class="army-orders-portrait"><img src="${esc(seat.photoURL||seat.img||'pfp/default.png')}" alt=""></span><strong>${esc(seat.name)}</strong><span class="army-orders-choice">${selected===id?'ORDER ASSIGNED':'ASSIGN ORDER'}</span></button>`).join('')}</div><footer><span>${esc(card.name)}</span><small>Supporter sets and consolidation limits are charged to you.</small></footer></section>`,[],{immediate:true});
    const back=()=>openCardDetail(card,true,false);
    document.querySelectorAll('[data-orders-seat]').forEach(button=>button.onclick=()=>{
      (G._armyOrders||={})[card.iid]=Number(button.dataset.ordersSeat);
      window.playHeadmasterUiSound?.('crew');back();
    });
    const acts=document.getElementById('modal-acts');
    for(const [label,fn] of [['Play for myself',()=>{delete G._armyOrders?.[card.iid];back();}],['Back',back]]){
      const b=document.createElement('button');b.className='btn sm';b.textContent=label;b.onclick=fn;acts.appendChild(b);
    }
  };
})();
