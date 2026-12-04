/* Presentation only: all match actions stay on the authoritative connection. */
(()=>{
 const state=()=>typeof G!=='undefined'&&G._phase7CurrentMultiplayer?G._fourPlayerOnline:null;
 const localCanMark=window.canMarkFourPlayerCard;
 window.canMarkFourPlayerCard=card=>{
  const four=state();
  return four ? four.seatId<3 && G.currentPlayer===0 && !four.ended[four.seatId] && card?.seatId===four.seatId && card.owner===0 && four.seats.some(s=>s.side===0&&s.kind==='ai') : !!localCanMark?.(card);
 };
 const esc=value=>escapeHtml(String(value??''));
 function hands(opponents){
  const four=state();if(!four)return;
  const side=four.seatId===3?1:0,seats=four.seats.filter(s=>s.kind!=='empty' && (s.side!==side)===opponents);
  const show=seat=>{
   showModal(seat.name+' — Hand','<div class="four-live-hand">'+seat.hand.map(card=>'<img src="'+esc(card.hidden?'back.png':(typeof getRuntimeCardImageSrc==='function'?getRuntimeCardImageSrc(card):card.img||card.id+'.png'))+'" alt="'+esc(card.hidden?'Hidden card':card.name)+'">').join('')+'</div>',[{label:'Back',action:()=>hands(opponents)},{label:'Close',action:closeModal}]);
  };
  showModal(opponents?'Choose an opponent hand':'Allied hands','<div class="four-live-hand-seats">'+seats.map(seat=>'<button data-four-live-seat="'+seat.seatId+'"><img src="'+esc(seat.photoURL||'blank.png')+'" alt=""><strong>'+esc(seat.name)+'</strong><span>'+seat.handCount+' cards</span></button>').join('')+'</div>',[{label:'Close',action:closeModal}]);
  document.querySelectorAll('[data-four-live-seat]').forEach(button=>button.onclick=()=>{if(typeof playSfx==='function')playSfx('uiClick');show(seats.find(s=>s.seatId===Number(button.dataset.fourLiveSeat)));});
 }
 document.addEventListener('click',event=>{
  if(!state())return;
  if(event.target.closest('#my-pic,[data-art="my-pic"]')){event.preventDefault();event.stopImmediatePropagation();hands(false);}
  else if(event.target.closest('#opp-hand-count,[data-hand-player="rival"],[data-action="opp-hand"],[data-text="opp-hand-count"]')){event.preventDefault();event.stopImmediatePropagation();hands(true);}
 },true);
  function fitTeamBoard(){
    if(!state()) return;
    const board = document.getElementById('board');
    if(!board) return;
    board.querySelectorAll('.zone').forEach(zone=>{
      const rows = [...zone.querySelectorAll('.brow')];
      const columns = 5;
      const available = zone.clientWidth - 28;
      if(available <= 0) return;
      const width = Math.max(1,Math.floor((available-(columns-1)*2)/columns));
      const height = Math.round(width*1.4);
      for(const [key,value] of Object.entries({'--cw':width+'px','--ch':height+'px','--zone-row-h':(height+4)+'px'})) zone.style.setProperty(key,value,'important');
      rows.forEach(row=>{
        const cells=row.querySelector('.rcells');
        if(!cells) return;
        const count=cells.children.length;
        const rowColumns=count===6?3:5;
        cells.style.setProperty('display','grid','important');
        cells.style.setProperty('grid-template-columns','repeat('+Math.min(rowColumns,count)+', '+width+'px)','important');
        cells.style.setProperty('grid-template-rows','repeat('+Math.ceil(count/rowColumns)+', '+height+'px)','important');
        row.style.setProperty('height',(Math.ceil(count/rowColumns)*(height+2))+'px','important');
        cells.style.setProperty('height',(Math.ceil(count/rowColumns)*(height+2))+'px','important');
        cells.style.setProperty('grid-auto-flow','row','important');
        cells.style.setProperty('gap','2px','important');
        cells.style.setProperty('width',(Math.min(rowColumns,count)*width+(Math.min(rowColumns,count)-1)*2)+'px','important');
      });
    });
  }

 setInterval(()=>{
  const four=state(),button=document.querySelector('#fate-codex-ui-v19 [data-end]')||document.querySelector('[data-end]');
  let count=document.getElementById('four-live-ended');
  if(!four){
    count?.remove();button?.classList.remove('four-live-ended');
    if(document.documentElement.classList.contains('fourplayer-online-mode')){
      document.documentElement.classList.remove('fourplayer-online-mode','fourplayer-mode');
      window.FATE_RUNTIME_FORCE_DOM_BOARD=false;
    }
    return;
  }
  fitTeamBoard();
  const side=four.seatId===3?1:0;
  const label=document.querySelector('[data-text="turn-hud-player"]');
  if(label)label.textContent=G.currentPlayer===0?(side===0?'ALLIED TURN':"OPPONENT'S TURN"):(side===1?'YOUR TURN':"OPPONENT'S TURN");
  if(button){
   if(!count){count=document.createElement('span');count.id='four-live-ended';button.insertAdjacentElement('afterend',count);}
   count.textContent=four.seats.filter(s=>s.side===0&&s.kind!=='empty'&&four.ended[s.seatId]).length+'/'+four.seats.filter(s=>s.side===0&&s.kind!=='empty').length+' Ended Turn';count.hidden=G.currentPlayer!==0;
   button.classList.toggle('four-live-ended',side===0&&four.ended[four.seatId]);
  }
 },250);
})();
