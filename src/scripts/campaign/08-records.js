(()=>{
 const prefix=()=> 'expedition.records.'+localStorage.getItem('fateCampaignIdentityV1')+'.';
 function save(r){
  if(!r?.id||!['failed','complete'].includes(r.phase))return;
  const key=prefix()+r.id;
  try{
   if(localStorage.getItem(key))return;
   const {name,stage,score,party,history,stages}=r;
   localStorage.setItem(key,JSON.stringify({name,stage,score,party:party.filter(Boolean).map(({name,photoURL})=>({name,photoURL})),history,stages:stages.map(s=>({landscapeId:s.landscapeId})),date:r.updatedAt||Date.now()}));
  }catch(e){console.warn(e);window.toast?.('Could not save this campaign record.');}
 }
 function list(){
  const local='expedition.local.'+localStorage.getItem('fateCampaignIdentityV1')+'.';
  for(const k of Object.keys(localStorage))if(k.startsWith(local))try{save(JSON.parse(localStorage.getItem(k)))}catch{}
  return Object.keys(localStorage).filter(k=>k.startsWith(prefix())).flatMap(k=>{try{return [JSON.parse(localStorage.getItem(k))]}catch{return []}}).sort((a,b)=>new Date(b.date)-new Date(a.date));
 }
 function open(rows=list(),design=1){
  const d=document.createElement('dialog'),host=document.createElement('div'),root=host.attachShadow({mode:'open'});window.FateI18n?.watchScreen(root);
  d.style.cssText='position:fixed;inset:0;margin:auto;width:fit-content;height:fit-content;border:1px solid #c7a26e;background:#291f28;padding:0;color:#f6e7ca;max-width:none;max-height:none;box-shadow:0 0 0 120vmax #100c15c9';
  d.append(host);
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const fmt=n=>Number(n||0).toLocaleString();
  root.innerHTML=`<style>
  *{box-sizing:border-box}main{width:min(94vw,157vh,1440px);aspect-ratio:1.69;container-type:inline-size;background:linear-gradient(140deg,#57373b,#261e29 65%,#1a2028);outline:1px solid #bda37777;outline-offset:-6px}
  section{height:100%;display:grid;grid-template-rows:9cqw 1fr 6cqw;padding:0 3.5cqw;font:1.4cqw Georgia}
  header,footer,button{display:flex;align-items:center;justify-content:space-between}
  small,em{font:1.06cqw 'Courier New';letter-spacing:.09em;text-transform:uppercase;color:#dfbf88}
  h1,h2{font:3cqw Cinzel,Georgia;margin:.3cqw 0 0}h2{font-size:1.95cqw;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
  b{font:2.35cqw Cinzel,Georgia;color:#ffdc99}
  article{display:grid;gap:1.3cqw;grid-auto-rows:13.3cqw;overflow:auto;scrollbar-width:none;padding:.5cqw}
  button{cursor:pointer;color:inherit;font:inherit;border:1px solid #bd996788;background:#241b24;text-align:left;padding:0;position:relative;isolation:isolate}
  button:hover,button:focus-visible{outline:2px solid #edca83;outline-offset:1px;filter:brightness(1.09)}
  .photo{width:23%;height:100%;object-fit:cover;position:relative;z-index:-1}
  .title{width:31%}.team{display:flex;gap:.55cqw;width:17%}.team img{width:4.7cqw;height:4.7cqw;border-radius:50%;border:1px solid #d6b475;object-fit:cover}
  .score{text-align:right;padding-right:2cqw}span{display:block;margin-top:.65cqw;font-size:1.24cqw}
  footer{border-top:1px solid #bd996755}footer button{top:-3px;padding:.8cqw 2cqw;color:#efd39e;font-family:Cinzel}
  .v2 article,.v4 article{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:39cqw;padding:2cqw 1cqw;gap:2cqw}
  :is(.v2,.v4) article button{flex-direction:column;padding:1cqw;background:#ecdbb7;color:#40272c;box-shadow:0 .6cqw 1cqw #0005;transform:rotate(-1deg)}
  .v2 article button:nth-child(even){transform:rotate(1deg)}
  :is(.v2,.v4) .photo{width:100%;height:40%}
  :is(.v2,.v4) :is(.title,.team,.score){width:100%;text-align:center;justify-content:center;padding:0}
  .v2 article :is(b,small,em),.v3 article :is(b,small,em){color:#844331}
  :is(.v2,.v3) article button:before{content:'';position:absolute;top:-.8cqw;left:35%;width:30%;height:2cqw;transform:rotate(4deg);background:#c4b185dc}
  .v3 article{padding:1.5cqw 1cqw;gap:2cqw;grid-auto-rows:12.3cqw}
  .v3 article button{background:repeating-linear-gradient(#ecdaba 0 2.97cqw,#d9c7a8 2.97cqw 3cqw);color:#462b2d;padding:1cqw;box-shadow:0 .6cqw 1cqw #0004}
  .v3 .photo{order:2;transform:rotate(2deg);border:.45cqw solid #fff2d6;width:18%}
  .v3 .team{order:-1}.v3 .team img{border-radius:0;border:.25cqw solid #fff3d3}
  .v4 article button{color:#fff1cd;text-shadow:0 2px 5px #140b16;background:#211b24;transform:none;padding:2cqw 1cqw}
  :is(.v4,.v5) .photo{position:absolute;inset:0;width:100%;height:100%;filter:brightness(.48)}
  .v4 .team{order:-1;margin-top:6cqw}.v4 .team img{width:7cqw;height:7cqw}
  .v4 .score,.v5 .score{text-shadow:0 2px 4px #111}
  .v5 article button{padding:0 2cqw;background:#1d1921}
  .v5 .photo{mask-image:linear-gradient(90deg,#0002,#000,#0002)}
  .v5 .team{order:-1;width:23%}.v5 .team img{width:6cqw;height:6cqw;border:.4cqw solid #f4e2bf;border-radius:0;transform:rotate(-4deg)}
  .v5 .title{width:44%}.v5 .score{padding:0}
  </style><main class="v${design}"><section><header><div><small>△　 ALPINE　 /　 Jeremiah’s Expedition</small><h1>Campaign Records</h1></div><small>${rows.length} finished　 /　 Best　${fmt(rows.reduce((a,r)=>Math.max(a,r.score),0))} pts</small></header><article></article><footer><small>Saved on this device</small><button>←　Back to HQ</button></footer></section></main>`;
  const box=root.querySelector('article');
  if(!rows.length)box.textContent='Your first finished expedition will appear here.';
  rows.forEach(r=>{
   const el=document.createElement('button'),scene=r.stages[r.stage]?.landscapeId||'igb1';
   el.innerHTML=`<img class="photo" src="ingamebackgrouds/${esc(scene)}.png"><div class="title"><small>${new Date(r.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</small><h2>${esc(r.name)}</h2><span>${r.history.filter(x=>x.won).length} cleared　 ·　 ${r.history.filter(x=>!x.won).length} ${r.history.filter(x=>!x.won).length===1?'loss':'losses'}</span></div><div class="team">${r.party.filter(Boolean).map(p=>'<img alt="'+esc(p.name)+'" src="'+esc(p.photoURL||'blank.png')+'">').join('')}</div><div class="score"><b>${fmt(r.score)}</b> pts<span><em>Open results ↗</em></span></div>`;
   el.onclick=()=>{window.ExpeditionDesk?.sound('press');window.expeditionFinal(r,null,3,true)};
   box.append(el);
  });
  root.querySelector('footer button').onclick=()=>{window.ExpeditionDesk?.sound('close');d.close();};
  d.onclose=()=>d.remove();document.body.append(d);d.showModal();
 }
 window.ExpeditionRecords={save,open};
})();
