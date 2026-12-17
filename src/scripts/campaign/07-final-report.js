(()=>{
const fmt=n=>Number(n||0).toLocaleString(),safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
window.expeditionFinal=function(run,done,design=3,archived=false){
 const h=run.history||[],wins=h.filter(r=>r.won&&!r.skipped),loss=h.filter(r=>!r.won),last=h.at(-1);
 const sum=f=>h.reduce((a,r)=>a+(Number(f(r))||0),0);
 const points=['victory','stage','morale','speed'].map(k=>sum(r=>r.breakdown?.[k]));
 const best=wins.reduce((a,r)=>!a||r.points>a.points?r:a,null);
 const pair=(k,v)=>'<div class="item"><span>'+k+'</span><b>'+v+'</b></div>';
 const party='<div class="party">'+run.party.filter(Boolean).map(p=>'<div><img src="'+safe(p.photoURL||'blank.png')+'">'+safe(p.name)+'</div>').join('')+'</div>';
 const score='<div class="score"><small>Final score</small><strong>'+fmt(run.score)+'</strong>Campaign points</div>';
 const ledger='<article class="ledger"><small>Points breakdown</small>'+points.map((v,i)=>pair(['Base awards','Stage bonuses','Morale','Speed'][i],fmt(v))).join('')+pair('Total',fmt(run.score))+'</article>';
 const record='<article class="record"><small>Field record</small>'+pair('Stages cleared',sum(r=>r.won))+pair('Matches lost',loss.length)+pair('Marks from matches',fmt(sum(r=>r.embers)))+pair('Star cards earned',sum(r=>r.starReward))+pair('Best victory',best?'Stage '+(best.stage+1)+' · '+fmt(best.points):'—')+'</article>';
 const scene=run.stages[run.stage].landscapeId||'igb1';
 const hero='<div class="hero"><small>Final stop　 /　 Stage '+((last?.stage??run.stage)+1)+'</small><h1>'+safe(run.name)+'</h1>'+party+'</div>';
 const log='<article class="log"><small>Last five results</small>'+h.slice(-5).reverse().map(r=>pair('Stage '+(r.stage+1)+'　'+(r.skipped?'Skipped':r.won?'Won':r.forfeit?'Forfeited':'Lost'),fmt(r.points))).join('')+'</article>';
 const d=document.createElement('dialog');d.style.cssText='border:none;padding:0;background:none;max-width:none;max-height:none;overflow:visible;position:fixed;inset:0;margin:auto;box-shadow:0 0 0 110vmax #100d16ba';
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'});d.append(host);
 root.innerHTML=`<style>
 *{box-sizing:border-box}main{container-type:inline-size;width:min(94vw,154vh,1490px);aspect-ratio:1.73;outline:1px solid #ab8b5f;outline-offset:5px;background:linear-gradient(125deg,#54353b,#211c28);color:#f2dfbf;border:1px solid #d5af76}
 section{height:100%;display:grid;grid-template-rows:5cqw minmax(0,1fr) 5cqw;padding:1cqw 3cqw;font:1.45cqw Georgia}
 header,footer,.item,.party,.party div{display:flex;align-items:center;justify-content:space-between;gap:1cqw}
 header,footer,small{font:1.08cqw 'Courier New';text-transform:uppercase;letter-spacing:.12em;color:#e6c089}
 header{border-bottom:1px solid #c0976e77}footer{border-top:1px solid #c0976e77}
 footer span{color:#beb1ad}button{font:1.38cqw Cinzel,Georgia;color:#35232b;background:#e4c88f;border:0;padding:.8cqw 1.4cqw;cursor:pointer}
 .grid{display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:minmax(0,1fr) minmax(0,1fr);gap:2cqw;padding:2cqw 0}
 .hero,.score,article{display:flex;flex-direction:column;justify-content:center;padding:2.2cqw;min-width:0}
 .hero{background:linear-gradient(0deg,#1e1626ec,#211b2944),var(--img) center/cover;grid-column:1/3;grid-row:1;border:1px solid #baa07888}
 .score{text-align:center;border:1px solid #bd975b88;background:#211b26aa}
 strong{font:4.8cqw Cinzel,Georgia;color:#ffe0a2}
 h1{font:3.3cqw Cinzel,Georgia;margin:.5cqw 0 1.3cqw;overflow-wrap:anywhere;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
 .party{justify-content:start;gap:1.5cqw;flex-wrap:wrap}.party div{font-size:1.3cqw;overflow-wrap:anywhere;min-width:0}.party img{width:4cqw;height:4cqw;border:1px solid #e2bc78;object-fit:cover;border-radius:50%}
 article{background:#23192380;border:1px solid #b8946155;padding:1.2cqw 1.6cqw}
 article small{margin-bottom:1cqw}.item{padding:.49cqw 0;border-bottom:1px solid #b6986855;font-size:1.31cqw}.item:last-child{border:0}.item b{font-weight:400;color:#efc683}
 .d2 .grid,.d5 .grid{grid-template-columns:36% 1fr 1fr}
 .d2 .hero,.d5 .hero{grid-column:1;grid-row:1/3;justify-content:end}
 .d2 .score,.d5 .score{grid-column:2/4}
 .d2 .log,.d5 .log{display:none}
 .d2 .hero .party,.d5 .hero .party{flex-direction:column;align-items:start}
 .d2 .score{background:none;border:0}
 .d2 article,.d3 article,.d5 .score{position:relative;background:#e9d8b4;color:#452e30;font-family:monospace;transform:rotate(-1deg);box-shadow:0 1cqw 2cqw #0004}
 .d2 .record,.d3 .record{transform:rotate(1deg)}
 .d2 article:before,.d3 article:before,.d5 .score:before{content:'';position:absolute;top:-.6cqw;width:8cqw;height:1.5cqw;background:#c8b78bd9;left:34%;transform:rotate(4deg)}
 :is(.d2,.d3) article :is(small,b),.d5 .score :is(small,strong){color:#824535}
 .d3 section{background:linear-gradient(#24162566,#211923de),var(--img) center/cover}
 .d3 .hero,.d3 .score{background:none;border:0;text-shadow:0 2px 5px #100b1a}
 .d3 .hero h1{font-size:4cqw}
 .d4 .hero{grid-column:1/4;text-align:center;background-position:center 40%}.d4 .party{justify-content:center}
 .d4 .score{grid-row:2;grid-column:2;border:0;background:none}
 .d4 .log{display:none}.d4 article{background:none;border:none;border-left:1px solid #d9b98666}
 .d5 .hero{grid-column:3}.d5 h1,.d2 h1{font-size:2.4cqw;-webkit-line-clamp:3}.d5 .hero{padding:1.5cqw}.party div{max-width:100%;overflow:hidden}.party img{flex:none}.hero .party{flex-wrap:nowrap}.hero .party div{max-height:5cqw}.d5 .hero .party,.d2 .hero .party{align-items:stretch}.d5 .score{grid-column:1/3;grid-row:1;transform:rotate(-.5deg)}
 .d5 .party div{font:1.45cqw 'Courier New'}.d5 .party img{width:5cqw;height:5cqw;border:3px solid #e6d2ad;border-radius:0;transform:rotate(-4deg)}
 .d3 .party img{width:5.7cqw;height:5.7cqw}.d3 .hero .party div{max-height:6cqw;font:1.65cqw Georgia}.d3 header,.d3 small{font-size:1.32cqw;letter-spacing:.07em}.d3 .hero h1{font-size:4.25cqw}</style><main class="d${design}"><section><header>△　ALPINE　 /　 Jeremiah’s Expedition<span>Expedition ended</span></header><div class="grid">${hero+score+ledger+record+log}</div><footer><span>♡ ♡ ♡ ♡ ♡　 No Endurance remaining</span><button>${archived?'← Campaign Records':'Return to Expedition HQ →'}</button></footer></section></main>`;
 root.querySelector('main').style.setProperty('--img','url("ingamebackgrouds/'+scene+'.png")');
 const close=()=>{d.close();d.remove();done?.()};
 d.oncancel=e=>{e.preventDefault();close()};root.querySelector('button').onclick=close;
 document.body.append(d);d.showModal();
};
})();