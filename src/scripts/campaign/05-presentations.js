(()=>{
const safe=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const num=n=>Number(n||0).toLocaleString();
const style=`
:host{all:initial}
main.personnel{width:100vw;height:100dvh;aspect-ratio:auto;outline:none}
.personnel section{background:linear-gradient(#2e1b27ac,#211621ce);padding:3cqw 4cqw;outline:1px solid #dfbd7a99;outline-offset:-1cqw}
.personnel h1{margin:2vh 0 0;font-size:min(3.25cqw,6vh)}
.personnel p{margin:.5vh auto 1vh;max-width:76cqw;font: min(1.45cqw,2.65vh)/1.35 Georgia;color:#ffefd4;text-shadow:0 1px 5px #15111d;text-wrap:balance}
.personnel p:empty{display:none}
.personnel h2{font-size:1.7cqw;color:#efcd93;margin:0 0 3cqw}

.personnel .notes{display:flex;justify-content:space-between;margin:2vh 0 3vh}
.notes aside{width:43%;padding:1.4vh 1cqw;background:#efdfb9;color:#432e32;position:relative;transform:rotate(-1deg);font:min(1.36cqw,2.35vh)/1.3 'Courier New',monospace;box-shadow:0 .5cqw 1cqw #14091755}
.notes aside+aside{transform:rotate(1deg)}
.notes aside:before{content:'';position:absolute;top:-.65vh;left:43%;width:14%;height:1.5vh;background:#c5ae81cc}
.notes strong{display:block;text-transform:uppercase;letter-spacing:.1em;color:#88503c;margin-bottom:.4vh}
.personnel .pair{justify-content:space-between}
.personnel .pair>b{font:4.6cqw Georgia;border:1px solid #e9c888;color:#e9c888;border-radius:50%;padding:1.3cqw;transform:rotate(-8deg)}
.personnel figure{flex:0 1 min(14cqw,23vh);background:#e8d8b4;color:#422e30;padding:1.15cqw;position:relative;box-shadow:0 1cqw 2cqw #160e1899;transform:rotate(-3deg)}
.personnel figure:nth-child(2){transform:rotate(3deg)}
.personnel figure:before{content:'';position:absolute;top:-.65cqw;left:30%;width:40%;height:1.6cqw;background:#cebd95cc;transform:rotate(6deg);z-index:2}
.personnel figure img{width:100%;border:0;border-radius:0;filter:none}
.personnel figcaption{font:1.45cqw 'Courier New',monospace;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.prize img{width:100%;display:block}
.prize span{position:absolute;top:104%;left:0;width:100%;font:bold 1.7cqw Georgia;color:#ffe7b8}
*{box-sizing:border-box}
main{container-type:inline-size;width:min(92vw,148vh,1460px);aspect-ratio:1.72;position:relative;overflow:hidden;background:#30232c;color:#f7e6c4;outline:1px solid #b99965;outline-offset:5px}
section{position:absolute;inset:0;padding:3cqw;display:flex;flex-direction:column;background:linear-gradient(135deg,#542f35da,#201c27eb 75%);text-align:center;font:1.55cqw Georgia}
.scene{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}
header,footer,.pair,.line,.faces,.cards,.pay{display:flex;align-items:center;justify-content:space-between;gap:1.4cqw}
header,footer,small{font:1.06cqw 'Courier New',monospace;letter-spacing:.12em;text-transform:uppercase;color:#eac58a}
header,footer{border-bottom:1px solid #dfbc7955;padding-bottom:1.3cqw}
footer{border:0;border-top:1px solid #dfbc7955;padding:1.3cqw 0 0;margin-top:auto}
h1,h2{font:3.4cqw Cinzel,Georgia;margin:1.5cqw 0 .6cqw;font-variant:small-caps}
h2{font-size:2.1cqw}
button{font:1.35cqw Cinzel,Georgia;background:#e3c58a;color:#302029;border:1px solid #cdad76;padding:1cqw 2cqw;cursor:pointer}
button:hover{background:#ffe2a4}
.pair{flex:1;justify-content:center;min-height:0}
.side{width:43%;min-width:0}
.faces,.cards{justify-content:center}
figure{margin:0;flex:1;min-width:0}
figure img{display:block;width:min(95%,14cqw);aspect-ratio:1;margin:auto;border:2px solid #d7b272;border-radius:50%;object-fit:cover;filter:saturate(.78)}
figcaption{margin-top:1cqw;overflow-wrap:anywhere}
.track{position:absolute;bottom:0;left:0;height:.38cqw;background:#e5bb72;width:100%;transform-origin:left;animation:fill 5.2s linear}
@keyframes fill{from{transform:scaleX(0)}}
.paper{background:#ebdbb5;color:#452f30;width:44%;padding:2cqw 2.4cqw;transform:rotate(-1deg);box-shadow:0 1cqw 2cqw #0004;position:relative;font:1.4cqw 'Courier New',monospace}
.paper:before{content:'';position:absolute;width:10cqw;height:2cqw;background:#cbb98cba;left:38%;top:-1cqw;transform:rotate(4deg)}
.line{padding:1cqw 0;border-bottom:1px solid #66453744;animation:arrive .38s both}
.pay{justify-content:center;margin-top:1.8cqw;font:bold 2cqw Georgia}
.pay svg{width:2.3cqw;height:2.3cqw}
.cards img{margin-bottom:.65cqw;width:13cqw;box-shadow:0 .6cqw 1.2cqw #11091288;display:block}
.cards div{animation:arrive .48s both}
@keyframes arrive{from{opacity:0;transform:translateY(1.8cqw)}}
.deck{position:relative;flex:1;perspective:100cqw;display:grid;place-items:center}
.wrap,.prize{position:absolute;width:21cqw;aspect-ratio:5/7;box-shadow:0 1cqw 2cqw #130d1899}
.prize{border-radius:.4cqw;translate:0 -1cqw}
.wrap{background:repeating-linear-gradient(90deg,#cfb47c 0 .2cqw,#a37f55 .2cqw .38cqw);padding:1cqw 0;color:#f5d499}
.foil{height:100%;background:linear-gradient(118deg,#291e2c,#763d40 48%,#352433);display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;outline:1px solid #e4c28a;outline-offset:-.7cqw;font:2cqw Cinzel,Georgia;font-variant:small-caps}
.foil svg{width:10cqw;height:10cqw;fill:none;stroke:currentColor;stroke-width:1.15;stroke-linejoin:round;filter:drop-shadow(0 0 1cqw #ffd78766)}
.foil:after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 36%,#ffe6b566,transparent 64%);background-size:300% 100%;animation:glint 1.2s both}
@keyframes glint{from{background-position:100%}to{background-position:0%}}
`;
function panel(scene,tag,body){
 const matchupHeader=/^Stage [0-9]+$/.test(tag);
 const d=document.createElement('dialog');
 d.style.cssText='padding:0;border:0;max-width:none;max-height:none;background:transparent;overflow:visible;margin:auto;position:fixed;inset:0;box-shadow:0 0 0 100vmax #0c09128a';
 const root=document.createElement('div').attachShadow({mode:'open'});window.FateI18n?.watchScreen(root);
 d.append(root.host);
 root.innerHTML='<style>'+style+'</style><main><img class="scene" src="'+safe(scene)+'"><section><header><span>'+(matchupHeader?'<span style="font-size:1.65em;vertical-align:-.08em;margin-right:.48em">△</span>':'△　 ')+'ALPINE　 /　 Jeremiah’s Expedition</span>'+safe(tag)+'</header>'+body+'</section></main>';
 document.body.append(d);d.showModal();
 const close=()=>{d.close();d.remove()};
 d.oncancel=e=>{e.preventDefault();if(root.querySelector('button'))close()};
 const button=root.querySelector('button');if(button)button.onclick=close;
 return {root,close,d};
}
async function matchup(scene,stage,place,party,boss,landscape,fatePercent=stage%8===0?125:100){
 const buffs=party.flatMap(p=>(p.nextBuffs||[]).map(k=>({morale:'+30 party Morale',fate:'+10 Fate per zone',hand:p.name+' +3 cards'})[k]).filter(Boolean));
 const note=(side,lines)=>'<aside><strong>'+side+' buffs</strong>'+safe(lines.join(' · ')||'No temporary buffs')+'</aside>';
 const notes='<div class="notes">'+note('Party',buffs)+note('Commander',fatePercent>100?[(fatePercent/100).toFixed(2)+'× zone Fate']:[])+'</div>';
 window.ExpeditionDesk?.sound('matchup');
 const face=p=>'<figure><img src="'+safe(p.photoURL||'blank.png')+'"><figcaption>'+safe(p.name)+'</figcaption></figure>';
 const {close,root,d}=panel(scene,'Stage '+stage,'<h1>'+safe(landscape?.shortName||landscape?.name||place)+'</h1><p>'+safe(landscape?.description||'')+'</p><div class="pair"><div class="side"><h2>Expedition Party</h2><div class="faces">'+party.map(face).join('')+'</div></div><b>VS</b><div class="side"><h2>Opposing Commander</h2><div class="faces">'+face(boss)+'</div></div></div>'+notes+'<footer>Preparing stage…<span>'+safe(stage)+'　 /　 '+safe(place)+'</span></footer><div class="track"></div>');
 d.style.cssText+=';width:100vw;height:100dvh;overflow:hidden;background:#241923';
 root.querySelector('main').className='personnel';
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 await new Promise(r=>setTimeout(r,5200));return close;
}
function report(scene,r,inv,art,mark,score,endurance,failed,onContinue){
 const b=r.breakdown||{};
 const rows=[[r.won?'Victory':'Loss',b.victory??r.points],['Morale · '+num(r.morale),b.morale||0],['Speed · '+(r.timedTurns?r.speedPercent+'% time left':'—'),b.speed||0],['Turns played',r.turns]];
 const {root,d}=panel(scene,'Stage '+(r.stage+1)+'　 /　 After action','<h1>'+(r.won?'Stage Cleared':r.forfeit?'Stage Forfeited':failed?'Expedition Ended':'Stage Lost')+'</h1><div class="pair"><div class="paper">'+rows.map(([label,n],i)=>'<div class="line" style="animation-delay:'+i*.26+'s">'+safe(label)+'<b>'+(i<3?'+':'')+num(n)+'</b></div>').join('')+'<div class="pay"><span>0</span> pts → '+mark+'<span>0</span></div></div><div style="width:50%">'+(r.won?'<div class="cards">'+inv.stageCards.map((id,i)=>'<div style="animation-delay:'+(2.4+i*.18)+'s"><img src="'+safe(art(id))+'">'+(r.starReward?'★ ×1':'×3')+'</div>').join('')+'</div><h2>'+(r.starReward?'Star card added to your collection':'Added to your collection')+'</h2>': (r.rescued?'':'<svg aria-hidden="true" style="display:block;width:9cqw;margin:auto;fill:#99959c;stroke:#b6b2b7;stroke-width:.45" viewBox="0 0 24 24"><path d="M12 22C9 19 1 13 1 7a5.7 5.7 0 0 1 11-1.6A5.7 5.7 0 0 1 23 7c0 6-8 12-11 15Z"/></svg>')+'<h2>'+(r.rescued?'Emergency Extraction · Protected':'−1 Endurance')+'</h2>'+endurance+' Endurance remaining')+'</div></div><footer><span>'+num(score)+' total points<br>100 points = 8 Marks'+(inv.assetIncome?'<br>+'+num(inv.assetIncome)+' Marks from assets':'')+'</span><button>'+(r.won?'Supply Bureau ↗':failed?'Expedition results →':'Return to map')+'</button></footer>');
 if(onContinue){
   let finished=false;
   const finish=()=>{if(finished)return;finished=true;d.close();d.remove();onContinue()};
   root.querySelector('button').onclick=finish;
   d.oncancel=e=>{e.preventDefault();finish()};
   d.addEventListener('close',finish,{once:true});
 }
 const heard=[0,0],labels=root.querySelectorAll('.pay span'),start=performance.now();
 function tick(t){
  const f=delay=>Math.min(1,Math.max(0,(t-start-delay)/850));
  if(!d.isConnected)return;
  [r.points,r.embers].forEach((value,i)=>{
    const n=Math.min(12,value),step=Math.floor(n*f(i?1600:700));
    if(step>heard[i]){
      heard[i]=step;
      window.playExpeditionCue?.(i?'marks':'points',Math.round(12*step/n));
    }
  });
  labels[0].textContent=num(Math.round(r.points*f(700)));labels[1].textContent=num(Math.round(r.embers*f(1600)));
  if(d.isConnected&&f(1600)<1)requestAnimationFrame(tick);
 }requestAnimationFrame(tick);
}
function pack(scene,name,icon,cards,variant=0,copies=2){
 const {root}=panel(scene,'Supply Bureau','<h2>'+safe(name)+'</h2><div class="deck">'+cards.map(src=>'<div class="prize"><img src="'+safe(src)+'"><span>×'+copies+'</span></div>').join('')+'<div class="wrap"><div class="foil"><small>ALPINE</small>'+icon+safe(name)+'<small>0'+cards.length+'　 ×　 0'+copies+'</small></div></div></div><footer><span>'+(cards.length*copies)+' cards added to your collection</span><button>Continue</button></footer>');
 const cue=(ms,kind,i)=>setTimeout(()=>{if(root.host.isConnected)window.playExpeditionCue?.(kind,i)},ms);
 cue(variant===0?850:950,'tear');
 const wrap=root.querySelector('.wrap'),ease='cubic-bezier(.21,.85,.28,1)';
 const animate=(el,frames,delay,duration)=>el.animate(frames,{delay,duration,easing:ease,fill:'both'});
 if(variant===0){
  const edge='0 54%,8% 52%,12% 53%,19% 49%,24% 51%,32% 47%,39% 49%,45% 45%,52% 48%,59% 46%,64% 47%,72% 43%,78% 45%,86% 41%,92% 43%,100% 40%';
  const half=wrap.cloneNode(true);wrap.after(half);
  [wrap,half].forEach((w,i)=>{
    const sign=i?-1:1;
    w.style.clipPath='polygon('+edge+(i?',100% 0,0 0)':',100% 100%,0 100%)');
    w.style.transformOrigin='100% 40%';
    const lip=w.cloneNode(false);
    lip.style.background='#ffe5a7';lip.style.boxShadow='none';w.before(lip);
    for(const el of [w,lip]){
      const shift=el===lip?'translateY('+(-sign*.32)+'cqw)':'';
      el.animate([{transform:'rotate(0deg)'},{offset:.33,transform:'rotate('+(-sign*6)+'deg) '+shift,opacity:1},{offset:.63,transform:'translateY('+(sign*10)+'cqw) rotate('+(-sign*12)+'deg) '+shift,opacity:.95},{transform:'translateY('+(sign*32)+'cqw) rotate('+(-sign*18)+'deg)',opacity:0}],{delay:850,duration:840,fill:'both'});
    }
  });
 }else animate(wrap,[{transform:'none'},{opacity:0,transform:variant===1?'rotateY(270deg) scale(.65)':'translateY(38cqw) rotate(-16deg)'}],950,720);
 root.querySelectorAll('.prize').forEach((el,i)=>{
  cue(1120+i*(variant===1?320:130),'fan',i);
  const x=(i-(cards.length-1)/2)*26;
  const end='translateX('+x+'cqw)';
  animate(el,[{opacity:0,transform:variant===1?end+' rotateY(90deg)':variant===0||variant===2?'translateY(5cqw) scale(.6)':'scale(.8)'},{opacity:1,transform:variant===0||variant===2?end+' translateY(-3cqw) rotate('+ (i-(cards.length-1)/2)*11+'deg)':end,offset:.72},{opacity:1,transform:end}],1120+i*(variant===1?320:130),850);
 });
}
window.ExpeditionShow={pack,report,matchup};
})();