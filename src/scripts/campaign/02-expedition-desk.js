/* Full-screen campaign bureau; scoped separately from the match UI. */
(()=>{
const CSS="@font-face{font-family:Cinzel;src:url('assets/fonts/cinzel-variable.ttf')}@font-face{font-family:Crimson;src:url('assets/fonts/crimson-pro-variable.ttf')}@font-face{font-family:Mono;src:url('assets/fonts/space-mono-regular.ttf')}.overlay{position:absolute;inset:0;background:#100e18a8;backdrop-filter:blur(4px);display:grid;place-items:center;z-index:10}.window{position:relative;width:720px;max-height:850px;overflow:auto;padding:38px;background:#ded0ae;color:#343b30;box-shadow:0 25px 100px #000a,6px 7px 0 #8d8065;border:1px solid #d8c59e}.window:before{content:'';display:block;height:5px;background:#647153;margin:-38px -38px 28px}.window.join{background:#303c39;color:#dfd3b6;border-color:#a7a17c;box-shadow:0 25px 100px #000a,6px 7px 0 #202b29}.window.load{background:#49383d;color:#e6d7b7;box-shadow:0 25px 100px #000a,6px 7px 0 #28212a}.window.load:before{background:#b19b71}.window.join:before{background:#b3b68a}.window h2{font:32px Cinzel;margin:10px 0 18px}.window p{font:20px/1.4 Crimson;margin:15px 0}.window small{font:9px Mono;letter-spacing:2px}.window label{display:block;font:13px Cinzel;margin:28px 0 10px}.window input{width:100%;padding:17px;background:#f3e8cf;border:1px solid #8c8065;color:#27352b;font:22px Crimson}.window.join input{background:#172a26;color:#eee1bb;letter-spacing:5px}.window .close{position:absolute;right:21px;top:20px;border:0;background:none;color:inherit;font-size:28px;padding:5px 12px}.window .submit,.window .secondary{padding:15px 22px;border:1px solid #b49c70;background:#b5ae85;color:#29362d;font:17px Cinzel;cursor:pointer}.window .secondary{background:transparent;color:inherit}.window .window-actions{display:flex;gap:14px;justify-content:flex-end;margin-top:28px}.window .error{color:#b84532;font-weight:600;min-height:25px}.window.join .error,.window.load .error{color:#ffc0a6}.window button:disabled{opacity:.5;cursor:wait}.window .facts{display:flex;justify-content:space-between;border-block:1px solid #8b7c5c55;padding:18px 0;margin:24px 0;font:15px Crimson}.window .save-list{display:grid;gap:12px;margin-top:25px}.window .save{display:flex;gap:20px;align-items:center;text-align:left;background:#32282d;border:1px solid #9e8965;padding:18px;color:#e6d7b7;width:100%;cursor:pointer}.save>span{flex:1}.save strong{font:20px Cinzel;display:block}.save small{display:block;margin-top:9px;font-size:9px;letter-spacing:.5px}.save b{font:20px Crimson}.window .empty{border:1px dashed #aa997166;padding:30px;text-align:center}.window .note{font:16px Crimson;color:inherit;opacity:.8}.overlay[hidden]{display:none}@font-face{font-family:C;src:url(assets/fonts/cinzel-variable.ttf)}@font-face{font-family:R;src:url(assets/fonts/crimson-pro-variable.ttf)}*{box-sizing:border-box}main{position:relative;width:1340px;height:770px;padding:32px 40px;background:radial-gradient(ellipse at 30% 20%,#543e40,#30272d 60%,#191f25);border:1px solid #a69268;outline:1px solid #977e4f88;outline-offset:6px;box-shadow:0 30px 90px #0009}header,main footer{display:flex;align-items:center;justify-content:space-between;height:55px;border-bottom:1px solid #ba9d6644}main footer{border:0;border-top:1px solid #ba9d6644;font-size:17px;color:#c4b7a3}small{font:13px C;letter-spacing:2px;color:#d1b583}h1,h2,p{margin:0}h1{font:44px/1.16 C;margin:12px 0}h2{font:26px C;margin:10px 0}main section{height:595px;display:grid;gap:26px;padding:24px 0}.hero{display:flex;align-items:center;gap:28px;padding:34px;background:linear-gradient(90deg,#181922e6,#18192244),url(ingamebackgrouds/igb15.png) center/cover;border:1px solid #ab9266}.hero img{flex:none;aspect-ratio:1;object-fit:cover;width:155px;border:5px solid #29222a;outline:2px solid #b6985e;border-radius:50%}.scores{background:#231e25b0;padding:22px 28px;border:1px solid #b7966055}.scores div{display:flex;justify-content:space-between;border-top:1px solid #a48a6744;padding:11px 0}.scores b{color:#d7b983}.menu{display:flex;gap:19px}.menu button{background:#49363b;border:1px solid #af9166;flex:1;padding:20px 25px;display:flex;flex-direction:column;justify-content:center;position:relative}.menu button:first-child{background:#c7b88e;color:#302525}.menu button:first-child small{color:#623f30}.memo{background:#e4d2ac;box-shadow:3px 7px 15px #0005;color:#45322a;transform:rotate(-2deg);padding:28px;font:italic 21px/1.4 Georgia;position:relative}.memo:before{content:'';position:absolute;top:-11px;left:35%;background:#c6b88ed9;width:90px;height:24px}.memo small{color:#844e38;display:block;margin-bottom:14px}main section{grid-template-columns:345px 1fr 320px;grid-template-rows:1fr 195px}.menu{grid-column:1;grid-row:1/3;flex-direction:column}.hero{grid-row:1/3;grid-column:2;flex-direction:column;justify-content:center;text-align:center;background:linear-gradient(#17192233,#211a22ee),url(ingamebackgrouds/igb2.png) center/cover}.hero img{width:211px}.hero h1{font-size:52px}.scores div{padding:7px 0}.memo{font-size:19px}.menu button:before{content:'';position:absolute;top:-11px;left:-1px;width:95px;height:10px;border:1px solid #af9166;border-bottom:0;background:inherit;border-radius:6px 6px 0 0}.hero svg{width:100px;height:76px;color:#ecd095}.hero{gap:16px}.hero img{width:176px}.hero h1{font-size:48px}.memo{font-size:18px}.hero p{font:italic 21px R}main{height:848px;padding:18px 40px}header{height:78px}header small:first-child{font:22px C;display:flex;align-items:center;gap:19px}header svg{height:57px;width:68px}main section{height:643px;grid-template-rows:1fr 238px;padding:25px 0 32px}.scores{padding:17px 23px}.scores div{padding:5px 0}.memo{font:italic 17px/1.34 Georgia;padding:24px 21px}.memo small{margin-bottom:8px}.hero{gap:24px}.hero p{max-width:410px;margin-inline:auto;line-height:1.4;margin-top:22px}main footer{height:86px;display:grid;grid-template-columns:1fr 1.45fr 1fr;text-align:center;font-size:19px}\n.screen{position:absolute;width:1340px;height:848px;left:50%;top:50%;transform:translate(-50%,-50%) scale(var(--expedition-scale,1));color:#efdfbb;font:21px R}\nmain button{font:inherit;text-align:left;cursor:pointer;color:inherit;background:none;border:0}\nmain button:hover{filter:brightness(1.15);outline:1px solid #ead39a}\nmain header svg{width:95px;height:78px}main [data-exit]{font:19px C;color:#dec893;letter-spacing:1px}\nmain #expedition-ranking{display:block;padding:6px 0 0;border:0;max-height:212px;overflow:auto}\nmain #expedition-ranking .rank{display:flex;align-items:center;gap:12px}main #expedition-ranking .rank:first-child{padding-top:15px}main #expedition-ranking .rank>:is(em,span,b){line-height:1.1;position:relative;top:2px}main .rank span{flex:1;overflow-wrap:anywhere}main .rank em{font-style:normal}\n.window{max-height:795px;font-family:Crimson,Georgia}\n",HTML="<main><header><small><svg viewBox=\"0 0 120 100\" role=\"img\" aria-label=\"ALPINE mountain emblem\"><g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"square\" stroke-linejoin=\"miter\"><path d=\"M15 76L39 40 49 54M38 76L69 23 103 76Z\" stroke-width=\"2.4\"/><path d=\"M58 42L69 48 80 42\" stroke-width=\"1.8\"/><path d=\"M15 86H103\" stroke-width=\"1\" opacity=\".65\"/></g></svg>FATES　 ✦　 ENTWINED　　 /　　 ALPINE</small><button data-exit>←　 Return to Menu</button></header><section><div class=\"hero\"><img src=\"pfp/pfp57.png\"><div><small>ALPINE　 /　 FIELD OPERATIONS</small><h1>Jeremiah’s Expedition</h1><p>Across barren plains and high peaks, there is no corner of the world we will leave unexplored.</p></div></div><div class=\"menu\"><button data-panel=\"host\"><small>01　 /　 NEW</small><h2>Host campaign ↗</h2><p>Start a new expedition.</p></button><button data-panel=\"load\"><small>02　 /　 ARCHIVE</small><h2>Load campaign ↗</h2><p>Pick up where you left off.</p></button><button data-panel=\"join\"><small>03　 /　 INVITATION</small><h2>Join campaign ↗</h2><p>Browse open campaigns.</p></button></div><div class=\"scores\"><small>ALL TIME</small><h2>Leaderboard</h2><div id=\"expedition-ranking\"></div></div><div class=\"memo\"><small>FROM JEREMIAH</small>ALPINE's strength comes from its thousands of contacts and agents from all around the world - you are given the task of maintaining these contacts, and finding new ones to bolster our network.</div></section><footer>Cooperative campaign　 /　 1–3 players<span>Your cards and Marks stay with this expedition.</span><button data-records>Campaign Records</button></footer></main>";
let root,host,callbacks={},data=null,failure='',panel='',request=0,returnFocus=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function sound(kind='press'){
  try{if(document.hidden)return;const v=(typeof _masterVol==='number'?_masterVol:1)*(typeof _menuVol==='number'?_menuVol:1);if(v<=0)return;const ctx=getAudioCtx(),bus=getSfxBus(ctx).input,t=ctx.currentTime;
    if(kind==='matchup'){
      for(const [delay,hz,end,amp,duration] of [[0,155,57,.33,.46],[.08,294,294,.16,.62],[.19,440,440,.12,.7],[.29,587,587,.105,1.05],[.29,880,880,.045,.76]]){
        const osc=ctx.createOscillator(),gain=ctx.createGain(),at=t+delay;
        osc.type=delay?'sine':'triangle';
        osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(end,at+.14);
        gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(amp*v,at+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
        osc.connect(gain);gain.connect(bus);osc.start(at);osc.stop(at+duration);
      }
      return;
    }
    const notes=({host:[293,440,587],load:[392,330,494],join:[330,494,659],close:[330,220],confirm:[440,659,880],press:[392,523],map:[247,370,494],deck:[294,349],buy:[523,784,988]})[kind]||[392,523];
    // A short paper scrape followed by a muted plucked chord.
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    noise.buffer=getCachedSfxNoiseBuffer(ctx,.12,3,.3,'plain');filter.type='bandpass';filter.frequency.setValueAtTime(3200,t);filter.frequency.exponentialRampToValueAtTime(650,t+.09);
    gain.gain.setValueAtTime(.28*v,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.11);
    noise.connect(filter);filter.connect(gain);gain.connect(bus);noise.start(t);noise.stop(t+.12);
    notes.forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),at=t+.012+i*.036;
      o.type=i?'sine':'triangle';o.frequency.setValueAtTime(f*1.04,at);o.frequency.exponentialRampToValueAtTime(f,at+.022);
      g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.115*v,at+.005);g.gain.exponentialRampToValueAtTime(.0001,at+.23);
      o.connect(g);g.connect(bus);o.start(at);o.stop(at+.24);
    });
  }catch(e){}
}
const WINDOW_CSS='.screen{border:1px solid #aa9263;box-shadow:0 30px 100px #000b,inset 0 0 0 6px #131b2280;border-radius:5px}';
function scale(records){
 const size=records?.[0]?.contentRect;
 const width=size?Math.round(size.width):window.innerWidth;
 const height=size?Math.round(size.height):window.innerHeight;
 if(host&&width&&height)host.style.setProperty('--expedition-scale',Math.min((width-72)/1340,(height-64)/848,1.15));
}
const fieldOffice=`
.window:is(.host,.load,.join){padding:40px 40px 40px 354px;width:1000px;min-height:470px;background:linear-gradient(115deg,#503137,#39242c);color:#f3dfbd;border:1px solid #bb9865;outline:1px solid #ab8c5d99;outline-offset:5px;box-shadow:0 26px 90px #000b}
.window.load{width:1190px;padding-left:334px}
.window:before{display:none}
.office-photo{position:absolute;inset:0 auto 0 0;width:310px;background:linear-gradient(#26172212,#26172244 45%,#201722e6),url(ingamebackgrouds/igb15.png) center/cover;display:flex;align-items:center;justify-content:center;flex-direction:column;padding-top:80px;border-right:1px solid #c5a46888}
.load .office-photo{width:294px;background-image:linear-gradient(#26172211,#26172244 45%,#201722ed),url(ingamebackgrouds/igb4.png)}
.join .office-photo{background-image:linear-gradient(#26172211,#26172244 45%,#201722ed),url(ingamebackgrouds/igb1.png)}
.office-photo img{width:145px;height:145px;object-fit:cover;flex:none;border-radius:50%;border:5px solid #261c22;outline:2px solid #d5b171;box-shadow:0 8px 27px #160e18aa;margin-bottom:20px}
.office-photo span{font:21px C}.office-photo i{font:12px C;letter-spacing:2px;margin-top:7px;color:#e5c797}
.window:is(.host,.load,.join) :is(label,small,p,.facts,.close,.secondary){color:#e3cfae}
.window:is(.host,.join) input{background:#271920;color:#f4e5ca;border-color:#a38462}
.window input::placeholder{color:#baa89c}
.window .submit{background:#d8b778;color:#291c20}
.window button{cursor:pointer}
.window button:hover{filter:brightness(1.17)}
.window .save-list{max-height:472px;overflow:auto;gap:10px;scrollbar-width:thin}
.window .save{display:grid;grid-template-columns:1fr auto;gap:12px;background:#2c1d25;border-color:#84634e;padding:14px 18px;align-items:center}
.window .save:hover,.window .save:focus-visible{border-color:#edcc8b;background:#492d34}
.save .title{display:flex;align-items:center;gap:16px;grid-column:1/-1;border-bottom:1px solid #bb95653b;padding-bottom:9px}
.save .title strong{font:21px C}.title em{font:15px Crimson;color:#cab596;margin-left:auto}
.save .party,.save .member,.save .stat,.save .metrics{display:flex;align-items:center;gap:9px}
.save .party{gap:16px;flex-wrap:wrap}
.save .member{font:17px Crimson;max-width:150px;overflow-wrap:anywhere}
.member img{flex:none;width:46px;height:46px;border-radius:50%;object-fit:cover;border:2px solid #aa8b6a}
.member.lead img{border-color:#f1c468}
.member i{display:flex;align-items:center;gap:4px;font:11px C;color:#edc573}
.save svg{width:21px;height:21px;flex:none;stroke:#dfb66d;stroke-width:1.55;fill:none;stroke-linejoin:round;stroke-linecap:round}
.member svg{width:16px;height:16px}
.save .stat{font:18px Crimson;white-space:nowrap;gap:6px}
.save .metrics{gap:15px}.save .stat i{font:13px Crimson;color:#cbb29a}
.window .save{grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) 146px;gap:18px;padding:18px}.save .title{display:grid;grid-column:auto;gap:6px;border:0;padding:0}.title em{margin:0}.save .metrics{display:grid;border-left:1px solid #84634e;padding-left:15px}.save .member{flex-direction:column;text-align:center;font-size:16px;max-width:90px}.member img{width:58px;height:58px}.member i{justify-content:center}.save .party{justify-content:center;align-items:start}.window .save-list{max-height:470px}`;
function saveRow(c){
 const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
 const crown=icon('M3 6l5 5 4-8 4 8 5-5-2 12H5ZM6 21h12');
 const stat=(d,n,label)=>'<span class="stat">'+icon(d)+n+' <i>'+label+'</i></span>';
 const party=(c.party||[]).map(p=>'<span translate="no" class="member '+(p.host?'lead':'')+'"><img alt="" src="'+esc(p.photoURL||'blank.png')+'"><span>'+(p.host?'<i>'+crown+'</i>':'')+esc(p.name)+'</span></span>').join('');
 return '<article><button '+(c.member===false?'disabled ':'')+'class="save" data-id="'+esc(c.id)+'"><span class="title"><strong translate="no">'+esc(c.name)+'</strong><em>'+esc(c.phase==='complete'?'Completed':c.phase.charAt(0).toUpperCase()+c.phase.slice(1))+' · '+(c.local?'Local':c.host?'Multiplayer':c.member===false?'Multiplayer':'Ally')+'</em>'+stat('M5 22V3l7 2 8-2v11l-8 2-7-2',c.stage+1,'Stage')+'</span><span class="party">'+(party||'Party details unavailable')+'</span><span class="metrics">'+stat('M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z',Number(c.score).toLocaleString(),'Points')+stat('M8 2h8l6 6v8l-6 6H8l-6-6V8ZM7 16V7l5 6 5-6v9',c.marks==null?'—':Number(c.marks).toLocaleString(),'Marks')+'</span></button>'+(c.host?'<button class="remove-save" data-remove="'+esc(c.id)+'">Delete</button>':'')+'</article>';
}

const planningStyle=`
.window.load{width:1190px;display:flex;flex-direction:column;height:790px;overflow:hidden}
.window.load>*{flex:none}
.window.load .save-list{flex:1;min-height:0;max-height:none;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;scrollbar-width:none}
.save-list article{flex:none;position:relative}
.window.load .save:disabled{cursor:default}
.window.load .remove-save{position:absolute;right:14px;bottom:9px;background:#41272a;color:#ffceae;border:1px solid #956959;padding:4px 10px;font:13px Mono}
.window.load .save-list{gap:10px;scroll-snap-type:y proximity}
.window.load .save-list article{flex:0 0 calc((100% - 20px)/3);min-height:0;scroll-snap-align:start}
.window.load .save{height:100%;box-sizing:border-box;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) 105px 158px;padding:9px 16px;gap:10px}
.window.load .save .metrics{grid-column:4;gap:10px;align-self:stretch;align-content:center}
.window.load .metrics svg{width:27px;height:27px}
.window.load .save .member{display:grid;justify-items:center;gap:3px;min-width:0;max-width:80px}
.window.load .member img{width:50px;height:50px}.window.load .member>span{max-width:100%;overflow:hidden;text-overflow:ellipsis}.window.load .save .title{min-width:0}
.window.load .save .party{flex-wrap:nowrap;gap:9px}
.window.load .save .member,.window.load .title strong{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.window.load .remove-save{right:192px;top:50%;transform:translateY(-50%);bottom:auto;width:94px;height:44px;font:16px Cinzel;background:#41272a;border:1px solid #b47d6b}

.window.load .save{grid-template-columns:175px minmax(0,1fr) 105px 158px;background:linear-gradient(105deg,#4c333a,#30212b);border-color:#957558;box-shadow:inset 3px 0 #c8a471}
.window.load .save:hover:enabled{background:#56353c;border-color:#ddbe85}
.window.load .save .party{grid-column:2;grid-row:1;justify-content:center;gap:15px;align-items:center}
.window.load .save .member{width:78px;position:relative;overflow:visible;gap:7px;font:17px Crimson}
.window.load .save .member>span{width:100%}
.window.load .save .member img{width:58px;height:58px;border:1px solid #d4b782}
.window.load .save .member i{position:absolute;top:-4px;right:3px;background:#38232c;border-radius:50%;height:23px;width:23px;border:1px solid #debc7e}
.window.load .save .member i svg{stroke:#ffe0a1;fill:#d3a04a;width:15px}
.window.load .save .member>span{line-height:1.1}
.window.load .save .title{grid-column:1;grid-row:1;border:0;padding:0}
.window.load .save .title strong{font:22px Cinzel}
.window.load .save .metrics .stat,.window.load .save .metrics .stat i{font:17px Crimson;color:#f1dfbd}
.window.load .save .metrics .stat{display:flex;gap:6px;align-items:center}
.window.load .remove-save:hover{background:#763c39;color:#fff0cf}

.window.load .save .member{background:#e9d8b5;box-shadow:0 4px 8px #0004;padding:5px 5px 6px;gap:5px;color:#412732;font:13px 'Courier New';transform:rotate(-2deg)}
.window.load .save .member:nth-child(2){transform:rotate(2deg)}
.window.load .save .member img{width:68px;height:65px;border-radius:0;border:0}
.window.load .save .member i{top:-9px;right:-6px}
.window.load .save .party{justify-content:flex-start;padding-left:8px}
main footer [data-records]{justify-self:center;border:1px solid #c4a36aaa;padding:11px 21px;font:18px C;color:#efd29b;background:#231b23}main footer [data-records]:is(:hover,:focus-visible){border-color:#ffdb88;background:#473138}main .menu button:before{height:13px;box-sizing:border-box}
main .menu button:after{content:'';position:absolute;top:-6px;left:100px;right:9px;height:4px;border-radius:2px 3px 0 0;background:#d6c6a4;box-shadow:inset 0 -1px #a79069,0 -2px #978566;opacity:.8}
main .menu button small:after{content:'';position:absolute;right:24px;top:23px;width:30px;height:13px;border:1px solid currentColor;border-radius:3px;background:linear-gradient(currentColor,currentColor) center/16px 1px no-repeat;opacity:.55}

*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none}
main .memo,main .memo small{font-family:Mono,monospace;font-style:normal}
main .memo{font-size:14px;line-height:1.42;overflow:auto}
.window.join{width:1160px}
.rooms{display:grid;gap:12px;max-height:385px;overflow:auto;padding:4px}
.window .room{display:flex;align-items:center;text-align:left;gap:20px;padding:15px 22px;background:#251d26;border:1px solid #95764f77;color:#f0dbb7;width:100%}
.room img{width:64px;height:64px;border-radius:50%;border:2px solid #c9ac70;object-fit:cover;opacity:.9}
.room strong{font:24px Crimson;display:block;overflow-wrap:anywhere}
.room span{min-width:0;overflow-wrap:anywhere}
.room i{margin-left:auto;font:15px monospace;white-space:nowrap;color:#a5d8c5}
.room b{font:16px Cinzel;color:#ebc27c;white-space:nowrap}
.window .room{background:linear-gradient(90deg,#1f15269c,#191821e3),var(--scene) center/cover}.room:nth-child(3n+1){--scene:url(ingamebackgrouds/igb1.png)}.room:nth-child(3n+2){--scene:url(ingamebackgrouds/igb5.png)}.room:nth-child(3n){--scene:url(ingamebackgrouds/igb2.png)}.room b{padding:10px 20px;background:#dfc089;color:#34201e}
.window.join .error:empty{display:none}

main section{grid-template-columns:300px minmax(0,1fr) 326px;grid-template-rows:330px 228px;gap:24px}
main .planning{position:relative;grid-row:1/3;grid-column:2;overflow:hidden;border:1px solid #ba9e69}
.planning .chart{position:absolute;inset:0;overflow:hidden;filter:sepia(.68);background:#cbbf96;opacity:.84}
.planning .chart svg{width:100%;height:100%;transform:scale(2)}
.planning .hero{position:absolute;bottom:24px;left:24px;right:24px;padding:24px;text-align:left;align-items:start;background:#271e25ed;overflow:visible}
.planning .hero h1{font-size:36px}.planning .hero p{font-size:18px;margin:8px 0}
.planning .hero img{position:absolute;bottom:112%;left:16px;width:153px;height:153px;object-fit:cover;object-position:74% center;border-radius:0;border:7px solid #e4d2ad;transform:rotate(-5deg)}
.planning figure{position:absolute;right:32px;top:42px;margin:0;padding:10px;background:#ecdfbe;box-shadow:3px 7px 16px #0006;transform:rotate(6deg);color:#40322a;text-align:center;font:15px C}
.planning figure img{display:block;width:212px;height:136px;object-fit:cover;margin-bottom:8px}
.planning figure:before{content:'';position:absolute;top:-10px;left:66px;width:95px;height:24px;background:#cbb78bbb}
`;
// Parse the static map off the live page when the menu has idle time.
// A direct open uses the same markup synchronously if the idle task hasn't run.
let planningChart,routePhoto;
function prepareChart(){
 if(planningChart||host)return;
 // Load the desk photo while the static map is being prepared, using the
 // same asset as the landscape viewer so it can share the decoded image.
 routePhoto=new Image();
 routePhoto.alt='';
 routePhoto.decoding='async';
 routePhoto.onerror=()=>{routePhoto.onerror=null;routePhoto.src='ingamebackgrouds/igb15.png';};
 routePhoto.src=window.getGameLandscapeBackgroundPath?.(15)||'ingamebackgrouds/igb15.png';
 const chart=document.createElement('div');
 chart.className='chart';
 chart.setAttribute('inert','');
 chart.setAttribute('aria-hidden','true');
 chart.innerHTML=window.ExpeditionAtlas.render(0).match(/<svg[\s\S]+?<\/svg>/)[0];
 planningChart=chart;
}
window.requestIdleCallback?.(deadline=>{
 if(deadline.timeRemaining()>12&&!document.hidden&&!document.getElementById('s-game')?.classList.contains('active')&&window.ExpeditionAtlas)prepareChart();
});
function mount(){
 if(!host)prepareChart();
 if(host)return;host=document.createElement('div');host.id='s-expedition';host.className='screen';host.style.cssText='position:fixed;inset:0;width:100%;height:100%;padding:0;overflow:hidden;background:#090e16aa;backdrop-filter:blur(6px)';document.body.append(host);root=host.attachShadow({mode:'open'});window.FateI18n?.watchScreen(root);root.innerHTML='<style>'+CSS+"\nmain header svg{transform:translateY(-5px)}\nmain .menu button:is(:hover,:focus-visible){outline:0;border-color:#ffdb88;filter:brightness(1.12) drop-shadow(0 0 4px #dbb76155)}\nmain .menu button:is(:hover,:focus-visible):before{border-color:#ffdb88;border-bottom:0}\n.window.load{width:860px}.save .roster{display:block;font:18px Crimson;line-height:1.4;margin:6px 0;overflow-wrap:anywhere}.save b{white-space:nowrap;text-align:right}.save strong{overflow-wrap:anywhere}.save{gap:18px}\n" +fieldOffice+planningStyle+'</style><div class="screen">'+HTML+'<div class="overlay" hidden></div></div>';const hero=root.querySelector('.hero'),board=document.createElement('div');
 board.className='planning';hero.replaceWith(board);
 board.innerHTML='<figure>Northern route</figure>';
 board.querySelector('figure').prepend(routePhoto);
 board.prepend(planningChart);planningChart=null;
 board.append(hero);new ResizeObserver(scale).observe(host);
 root.querySelector('[data-records]').onclick=()=>{sound('press');window.ExpeditionRecords.open()};root.querySelector('[data-exit]').onclick=()=>{sound('close');callbacks.exit?.();};root.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>{sound(b.dataset.panel);openPanel(b.dataset.panel);});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(panel)closePanel();else callbacks.exit?.();}if(e.key==='Tab'&&panel){const nodes=[...root.querySelectorAll('.overlay button:not(:disabled),.overlay input')],first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&root.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&root.activeElement===last){e.preventDefault();first.focus();}}});
}
function closePanel(){sound('close');panel='';request++;root.querySelector('.overlay').hidden=true;root.querySelector('main').inert=false;returnFocus?.focus();}
function openPanel(kind){
 returnFocus=root.querySelector('[data-panel="'+kind+'"]');panel=kind;request++;const layer=root.querySelector('.overlay');layer.hidden=false;root.querySelector('main').inert=true;
 const isHost=kind==='host';let content=kind==='load'?'<p>Resume a saved campaign with its original party.</p><div class="save-list"></div><p class="note">Solo saves stay on this device. Only hosts can start or delete campaigns.</p><div class="window-actions"><button class="secondary" data-refresh>Refresh</button><button class="secondary" data-cancel>Close</button></div>':'<p>'+(isHost?'Your lobby will be listed for up to two allies to join.':'Enter the ten-character code from your host.')+'</p><form><label for="exp-entry">'+(isHost?'Expedition name':'Party code')+'</label><input id="exp-entry" required maxlength="'+(isHost?'60':'10')+'" '+(isHost?'':'pattern="[A-Fa-f0-9]{10}"')+' placeholder="'+(isHost?'New expedition':'A1B2C3D4E5')+'" autocomplete="off"><div class="facts"><span>'+(isHost?'1–3 human players':'Original party members can rejoin')+'</span><span>'+(isHost?'40-card starting decks':'A–F / 0–9')+'</span></div><p class="error" role="alert"></p><div class="window-actions"><button type="button" class="secondary" data-cancel>Cancel</button><button class="submit" type="submit">'+(isHost?'Create lobby':'Join campaign')+' →</button></div></form>';
 if(kind==='join')content='<div class="rooms"></div><p class="error" role="alert"></p><div class="window-actions"><button class="secondary" data-cancel>Back</button><button class="submit" data-refresh>Refresh ↻</button></div>';
 layer.innerHTML='<section class="window '+kind+'" role="dialog" aria-modal="true" aria-labelledby="exp-dialog-title"><div class="office-photo"><img src="pfp/pfp57.png" alt=""><span>Jeremiah Jones</span><i>ALPINE　 /　 FIELD OFFICE</i></div><button class="close" aria-label="Close window">×</button><small>'+({host:'NEW EXPEDITION / REQUISITION',load:'CAMPAIGN ARCHIVE / SAVED FILES',join:'FIELD OFFICE / OPEN CAMPAIGNS'}[kind])+'</small><h2 id="exp-dialog-title">'+({host:'Host campaign',load:'Load campaign',join:'Join campaign'}[kind])+'</h2>'+content+'</section>';
 layer.querySelector('.close').onclick=closePanel;layer.querySelector('[data-cancel]').onclick=closePanel;layer.onclick=e=>{if(e.target===layer)closePanel();};
 if(kind==='join'){
   const rooms=layer.querySelector('.rooms'),refreshButton=layer.querySelector('[data-refresh]'),error=layer.querySelector('.error'),generation=request;
   async function browse(){
     refreshButton.disabled=true;error.textContent='';rooms.textContent='Looking for campaigns…';
     try{
       const list=(await callbacks.list()).openCampaigns;
       if(!list)throw Error('Campaign browsing requires the updated server.');
       rooms.innerHTML=list.map(c=>'<button class="room"><img src="'+esc(c.photoURL||'blank.png')+'" alt=""><span><strong>'+esc(c.name)+'</strong><small>Host · '+esc(c.host)+'</small></span><i>'+c.count+' / 3 players</i><b>'+(c.rejoin?'Rejoin':'Join')+' ↗</b></button>').join('')||'<p>No open campaigns. Refresh or host your own expedition.</p>';
       rooms.querySelectorAll('.room').forEach((b,i)=>b.onclick=async()=>{
         sound('confirm');refreshButton.disabled=true;rooms.inert=true;
         try{const next=await callbacks.join(list[i].id);if(request===generation){closePanel();callbacks.resume(next);}}
         catch(e){error.textContent=e.message;}
         finally{refreshButton.disabled=false;rooms.inert=false;}
       });
     }catch(e){rooms.textContent=e.message;}finally{refreshButton.disabled=false;}
   }
   refreshButton.onclick=()=>{sound('load');browse();};browse();
 }else if(kind==='load'){renderSaves();layer.querySelector('[data-refresh]').onclick=()=>{sound('load');refresh();};}
 else layer.querySelector('form').onsubmit=async e=>{e.preventDefault();const form=e.target,btn=form.querySelector('.submit'),error=form.querySelector('.error'),value=form.querySelector('input').value.trim(),generation=request;if(!value){error.textContent='Enter an expedition name.';return;}sound('confirm');btn.disabled=true;error.textContent='';try{const next=await callbacks[kind](isHost?value:value.toUpperCase());if(request===generation){closePanel();callbacks.resume(next);}}catch(err){if(request===generation)error.textContent=err.message||'Unable to connect. Please try again.';}finally{btn.disabled=false;}};
 (layer.querySelector('input')||layer.querySelector('.close')).focus();
}
function renderSaves(){const el=root.querySelector('.save-list');if(!el)return;el.innerHTML=failure?'<p role="alert">'+esc(failure)+'</p>':!data?'<p role="status">Loading campaigns…</p>':!data.campaigns?.length?'<div class="empty">No saved campaigns yet.</div>':data.campaigns.map(saveRow).join('');el.querySelectorAll('[data-remove]').forEach(b=>b.onclick=async()=>{
 if(!b.dataset.confirmDelete){sound('press');b.dataset.confirmDelete='1';b.textContent='Confirm';b.onblur=()=>{delete b.dataset.confirmDelete;b.textContent='Delete';};return;}
 sound('confirm');
 b.disabled=true;
 try{await callbacks.remove(b.dataset.remove);await refresh();}
 catch(e){b.disabled=false;root.querySelector('.window.load .note').textContent=e.message;}
});el.querySelectorAll('[data-id]').forEach(b=>b.onclick=async()=>{sound('confirm');const generation=request;b.disabled=true;try{const next=await callbacks.load(b.dataset.id);if(generation===request){closePanel();callbacks.resume(next);}}catch(e){if(generation===request){let error=el.querySelector('[role="alert"]');if(!error){error=document.createElement('p');error.setAttribute('role','alert');el.append(error);}error.textContent=e.message;}}finally{b.disabled=false;}});}
async function refresh(){data=null;failure='';renderRanks();renderSaves();try{data=await callbacks.list();}catch(e){failure=e.message||'Campaign records unavailable.';}renderRanks();if(panel==='load')renderSaves();}
function renderRanks(){const el=root.querySelector('#expedition-ranking');el.innerHTML=failure?'<p>Records unavailable.</p><button class="secondary" data-retry>Retry</button>':!data?'<p>Loading records…</p>':!data.leaderboard?'<p>Leaderboard unavailable on this server.</p>':!data.leaderboard.length?'<p>No scores recorded yet.</p>':data.leaderboard.slice(0,5).map((p,i)=>'<div class="rank"><em>'+String(i+1).padStart(2,'0')+'</em><img style="width:36px;height:36px;border-radius:50%;border:1px solid #dbb875;object-fit:cover" src="'+esc(p.photoURL||'blank.png')+'" alt=""><span translate="no">'+esc(p.name)+'</span><b>'+Number(p.score).toLocaleString()+'</b></div>').join('');el.querySelector('[data-retry]')?.addEventListener('click',()=>{sound('press');refresh();});}
window.ExpeditionDesk={open(api){
 callbacks=api;mount();
 const titleImage=document.querySelector('#s-title .screen-bg img');
 const backdrop=titleImage?.naturalWidth ? titleImage.currentSrc : 'titlscreenbackgrounds/bg1.png';
 host.style.backgroundSize='cover';host.style.backgroundPosition='center';
 host.style.backgroundImage='linear-gradient(#10141b99,#10141b99),url("'+backdrop+'")';
 showScreen('s-expedition');scale();sound('host');refresh();
},sound,closePanel,hide(){if(panel)closePanel();}};
})();
