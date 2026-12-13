(()=>{
const paths={
 requisition:'M4 5h16v17H4z M8 5V2h8v3 M8 10h8 M8 15l3 3 6-6',
 assets:'M3 7h18v14H3z M8 7V3h8v4 M3 12h18 M10 12v3h4v-3',
 intel:'M1 12Q12 -3 23 12Q12 27 1 12Z M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
 contract:'M5 2h10l4 4v16H5z M14 2v6h5 M8 11h7 M8 15h5 M9 19l7-2',
 extract:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6Z M8 11h8M12 7v8',
 quarter:'M2 7l10-5 10 5v11l-10 5-10-5z M2 7l10 5 10-5M12 12v11M7 5l10 5v5',
 transfer:'M2 7h19l-4-4 M22 17H3l4 4 M17 11l4-4 M7 13l-4 4',
 market:'M3 10A9 9 0 0 1 19 6l2 3M21 3v6h-6 M21 14a9 9 0 0 1-16 4l-2-3M3 21v-6h6',
 insurance:'M2 12a10 10 0 0 1 20 0H2 M12 2v17a3 3 0 0 1-6 0M7 12q0-6 5-10 5 4 5 10',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17',
 salvage:'M3 6h18 M6 6l1 16h10l1-16 M9 6V2h6v4 M10 10v7 M14 10v7',
 reserve:'M5 2h14v20l-7-5-7 5z M9 8h6',
 skip:'M2 4l10 8-10 8z M12 4l10 8-10 8z',
 interest:'M3 3v18h19M6 16l5-6 4 3 6-9M15 4h6v6',
 archive:'M2 4h8l2 2 2-2h8v16h-8l-2 2-2-2H2zM12 6v16 M5 9h4 M15 9h4 M5 13h4 M15 13h4',
 change:'M2 6h4c6 0 6 12 12 12h4l-4-4 M18 22l4-4 M2 18h4l3-3 M15 8l3-2h4l-4-4M18 10l4-4',
 outpost:'M5 22V2l15 5-15 6 M2 22h7',
 spirit:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 handPlus:'M3 17V3h11 M6 20V6h11 M9 9h12v13H9z M12 15h6 M15 12v6',
 heart:'M12 21 3 12C-3 3 8-1 12 7 16-1 27 3 21 12Z M9 11h6 M12 8v6',
 pack:'M4 2h16v20H4z M4 6h16 M4 18h16 M8 12l4-4 4 4-4 4z',
 morale:'M12 21 3 12C-3 3 8-1 12 7 16-1 27 3 21 12Z',
 fate:'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z',
 hand:'M3 17V3h11 M6 20V6h11 M9 9h12v13H9z',
 marks:'M7 2h10l5 5v10l-5 5H7l-5-5V7Z M6 17V8l6 6 6-6v9 M12 5v4'
};
const icon=(k,set=paths)=>'<svg class="ea-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+(set[k]||paths.assets)+'"/></svg>';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const active=['requisition','intel','map','transfer','market','salvage','archive','reserve','skip','change'];
function draw(r,k,sel,art,card){
 const inv=r.inventory,info=r.assetInfo,a=inv.assets||{},cat=info.catalog;
 const member=id=>r.party.find(m=>m?.id===id);
 const ally=info.allies.find(q=>q.id===sel.peer)||info.allies[0];
 const marks=n=>icon('marks')+n;
 const btn=(text,data,disabled=false)=>'<button type="button" '+data+(disabled?' disabled':'')+'>'+text+'</button>';
 const note=s=>'<aside class="ea-note">'+s+'</aside>';
 const photo=m=>'<img class="ea-face" src="'+esc(m?.photoURL||'blank.png')+'" alt="">';
 const group=(name,ids,field,chosen)=>'<section><small>'+name+'</small><div class="ea-cards">'+([...new Set(ids)].map(id=>btn('<img src="'+esc(art(id))+'" alt="'+esc(card(id).name)+'"><span>×'+ids.filter(x=>x===id).length+'</span>','title="'+esc(card(id).name)+'" data-field="'+field+'" data-value="'+esc(id)+'" aria-pressed="'+(id===chosen)+'"')).join('')||'No reserve cards.')+'</div></section>';
 const selection=(text,value)=>'<div class="ea-line"><span>'+text+'</span><b>'+value+'</b></div>';
 let footerAction='';
 const go=(text,off=false)=>{
   const action=btn(text,'data-use="'+k+'" class="ea-go"',off||inv.ready);
   if(!['transfer','salvage','skip','requisition'].includes(k))return action;
   footerAction=action;
   return '';
 };
 const meta=cat[k],stage=r.stages[r.stage],left=(a.market||0)-(inv.rerolls||0);
 let body='';
 const groups=info.groups||[],pending=groups.find(g=>g.id===inv.nextPack);
 if(k==='assets'){
   const summaries={contract:Math.round((1-.9**a.contract)*100)+'% discount',insurance:'+'+30*a.insurance+' Marks per defeat',market:left+' rerolls left',spirit:'+'+5*a.spirit+' Morale',handPlus:'+'+a.handPlus+' opening cards · max 3',outpost:'+'+3*a.outpost+' Fate in Zone I',interest:5*a.interest+'% interest · max 30',quarter:'+'+a.quarter+(a.quarter===1?' offer':' offers')};
   body='<div class="ea-grid">'+Object.values(cat).filter(o=>a[o.kind]||(o.kind==='archive'&&info.trades.length)).map(o=>{
    const n=o.kind,interactive=active.includes(n);
    const label=icon(n)+'<div><strong>'+o.name+'</strong><p>'+(summaries[n]||o.description)+'</p></div><b>'+(a[n]?'×'+a[n]:'')+(interactive?' ↗':'')+'</b>';
    return interactive?btn(label,'data-page="'+n+'"'):'<article>'+label+'</article>';
   }).join('')+'</div>';
   if(pending)body=selection('Next booster pack',esc(pending.name)+' · On order')+body;
   if(!pending&&!Object.values(a).some(Boolean)&&!info.trades.length)body=note('No assets yet. Visit the Supply Bureau to buy your first upgrade.');
   if(info.trades.length)body=btn('Shared Archives · '+info.trades.length+' pending ↗','data-page="archive"')+body;
 }else if(k==='map'){
   body='<div class="ea-grid ea-route">'+(r.forecast||[]).map((s,i)=>'<article style="background-image:linear-gradient(90deg,#201a20ec,#201a2077),url(ingamebackgrouds/'+esc(s.landscapeId)+'.png)">'+photo({photoURL:s.bossPhotoURL})+'<div><small>Stage '+((r.offset||0)+r.stage+1+(r.phase==='shop'&&!r.newRoute?1:0)+i)+'</small><strong>'+esc(s.bossCharacterName||s.name)+'</strong><p>'+esc(String(s.style||'balanced').replace(/^./,c=>c.toUpperCase()))+'</p></div></article>').join('')+'</div>';
 }else if(k==='intel'){
   const target=r.stages[r.stage+(r.phase==='shop'&&!r.newRoute?1:0)];
   const total=new Set(r.intelDeck).size,cols=Math.min(total,Math.ceil(Math.sqrt(total*4.5)));
   body='<div class="ea-line">'+photo({photoURL:target.bossPhotoURL})+'<strong>'+esc(target.bossCharacterName||target.name)+'</strong><small>Opponent deck · '+r.intelDeck.length+' cards</small></div>'+group('Card manifest',r.intelDeck,'inspect',sel.inspect).replace('class="ea-cards"','class="ea-cards" style="--cols:'+cols+';--rows:'+Math.ceil(total/cols)+'"')+(sel.inspect?note(esc(card(sel.inspect).name)+' · '+esc(card(sel.inspect).effect||card(sel.inspect).desc||'')):'');
 }else if(k==='requisition'){
   const chosen=pending||groups.find(g=>g.id===sel.category);
   body='<div class="ea-order">'+
    '<div><small>Supply Bureau　 /　 Next refresh</small><strong>Choose a booster pack category</strong></div>'+
    note('Your next refresh stocks this pack at its usual price. A loss keeps your order on file.')+'</div>'+
    '<div class="ea-categories">'+groups.map(g=>btn(icon(g.id,window.fateCategoryPaths||paths)+'<span>'+esc(g.name)+'</span><small>'+(chosen===g?'Selected · ':'')+'Pool of '+g.size+'</small>',
      'data-field="category" data-value="'+esc(g.id)+'" aria-pressed="'+(chosen===g)+'"',!!pending)).join('')+'</div>'+
    go(pending?'On order':chosen?'Order '+esc(chosen.name)+' pack':'Confirm order',!chosen||!!pending||!a[k]);
 }else if(k==='salvage'){
   body=group('Reserve cards only',info.spare,'give',sel.give);go(sel.give?'Sell '+esc(card(sel.give).name)+' · 5 Marks':'Select a card to sell · 5 Marks',!sel.give);
 }else if(k==='reserve'||k==='market'){
   body=(k==='market'?note(left+' rerolls remaining. Reserved items carry over. Purchased items stay yours.'):note('Choose an offer to keep through the next refresh. This uses one reservation.'))+'<div class="ea-grid">'+r.offers.filter(o=>!inv.purchases.includes(o.id)&&!o.reserved).map(o=>btn(icon(o.kind)+'<strong>'+esc(o.name)+'</strong><b>'+marks(o.price)+'</b>','data-field="offerId" data-value="'+esc(o.id)+'" aria-pressed="'+(o.id===sel.offerId)+'"',k==='market')).join('')+'</div>'+(k==='market'?go('Reroll · 25 Marks',left<=0||inv.marks<25):go('Reserve offer',!sel.offerId));
 }else if(k==='transfer'||k==='archive'){
   body=info.trades.map(t=>k==='archive'?'<div class="ea-line">'+esc(member(t.from).name)+' offers '+esc(card(t.give).name)+' for '+esc(card(t.want).name)+(t.to===r.selfId?btn('Accept','data-use="accept" data-trade="'+t.id+'"',inv.ready):'')+btn(t.to===r.selfId?'Decline':'Withdraw','data-use="decline" data-trade="'+t.id+'"',inv.ready)+'</div>':'').join('');
   if(ally&&a[k]){
     body+='<div class="ea-people">'+info.allies.map(q=>btn(photo(member(q.id))+'<strong>'+esc(member(q.id).name)+'</strong>','data-field="peer" data-value="'+esc(q.id)+'" aria-pressed="'+(ally===q)+'"')).join('')+'</div>';
     if(k==='transfer'){
       const n=Number(sel.amount)||0;
       body+='<div class="ea-split"><section><small>Marks to send</small><input type="number" min="1" max="'+inv.marks+'" value="'+n+'">'+selection('Your balance',inv.marks+' → <span data-sender>'+(inv.marks-n)+'</span>')+selection(esc(member(ally.id).name),ally.marks+' → <span data-recipient>'+(ally.marks+n)+'</span>')+'</section>'+note('Check both balances before sending. This transfer cannot be reversed.')+'</div>'+go('Send Marks',n<1||n>inv.marks);
     }else body+='<div class="ea-split">'+group('You offer',info.spare,'give',sel.give)+group('You request',ally.reserve,'want',sel.want)+'</div>'+note(sel.give&&sel.want?'Offer '+esc(card(sel.give).name)+' for '+esc(card(sel.want).name)+'. Your ally must accept.':'Choose one spare card on each side. Your ally must accept.')+go('Propose exchange',!sel.give||!sel.want);
   }else if(!body)body=note('This action needs another party member.');
 }else{
   body='<div class="ea-land" style="background-image:linear-gradient(90deg,#201a20df,transparent),url(ingamebackgrouds/'+esc(stage.landscapeId)+'.png)">'+photo({photoURL:stage.bossPhotoURL})+'<div><small>Stage '+((r.offset||0)+r.stage+1)+'</small><strong>'+esc(stage.bossCharacterName||stage.name)+'</strong>'+stage.morale+' Morale</div></div>'+note(k==='skip'?'Earn '+Number(r.clearPoints??(1000+100*((r.offset||0)+r.stage+1))).toLocaleString()+' base points. No battle bonuses, Marks or store refresh. This uses one pass.':'Draw a different opponent for the same landscape. This uses one change.')+go(k==='skip'?'Skip stage':'Replace opponent',r.phase!=='map'||!r.isHost||r.party.some(m=>m?.ready));
 }
 return '<div class="ea ea-'+k+'"><header>'+icon(k)+'<div><small>ALPINE　 /　 Jeremiah’s Expedition</small><h2>'+(meta?.name||'Expedition Assets')+'</h2></div><b>'+marks(inv.marks)+' Marks</b></header><main>'+body+'</main><footer>'+btn(k==='assets'?'← Back':'← Expedition Assets','data-page="'+(k==='assets'?'exit':'assets')+'"')+'<small>'+(inv.ready?'Unready to use assets':meta?'Held · '+(a[k]||0):'Campaign inventory')+'</small>'+(footerAction||btn('Refresh','data-page="'+k+'"'))+'</footer></div>';
}
window.ExpeditionAssets={draw,icon};
})();
