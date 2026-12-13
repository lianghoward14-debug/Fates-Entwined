(() => {
  'use strict';
  const tau=Math.PI*2, clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>1-(1-clamp(x))**3;
  const themes=[
    ['#142f2a','#f5c958','#ffabb6','#9fce72'],
    ['#331f39','#ffcca1','#f17d9e','#ffebcb'],
    ['#142442','#f9db87','#b4d9ff','#77bfb9'],
    ['#412d24','#ebbf6b','#fff6d6','#b0ba65'],
    ['#201738','#f1c678','#c7aaff','#9ae2df']
  ];
  function flower(g,x,y,r,color,angle=0){
    g.save();g.translate(x,y);g.rotate(angle);
    g.fillStyle=color;
    for(let i=0;i<6;i++){
      g.rotate(tau/6);g.beginPath();g.ellipse(0,-r*.57,r*.34,r*.55,0,0,tau);g.fill();
    }
    g.fillStyle='#ffbe43';g.beginPath();g.arc(0,0,r*.32,0,tau);g.fill();g.restore();
  }
  function paint(g,t,variant,art,amount){
    const small=amount!=null,[ink,gold,pink,leaf]=themes[variant];
    g.clearRect(0,0,1280,720);
    g.save();g.globalAlpha=clamp(t*10)*clamp((1-t)*9);
    g.translate(640,small?360:313);
    const k=ease(t*3),R=small?165:222;
    g.lineCap='round';
    if(!small){
      const haze=g.createRadialGradient(0,0,20,0,0,670);
      haze.addColorStop(0,ink);haze.addColorStop(.58,ink+'eb');haze.addColorStop(1,ink+'00');
      g.fillStyle=haze;g.fillRect(-640,-320,1280,740);
    }
    const ring=(r,w,col,end=1)=>{
      g.beginPath();g.arc(0,0,r,-tau/4,tau*(end-.25));g.strokeStyle=col;g.lineWidth=w;g.stroke();
    };
    if(variant===0){
      // Two growing stems meet above the portrait.
      for(const sign of [-1,1]){
        g.save();g.scale(sign,1);g.rotate(Math.PI);
        ring(R,5,leaf,k*.5);
        for(let i=0;i<13;i++){
          const a=(i+.5)*Math.PI/13,b=ease(t*5-i*.18);
          g.save();g.rotate(a);g.translate(0,-R);g.scale(b,b);
          g.fillStyle=leaf;g.beginPath();g.ellipse(13,-22,10,34,.55,0,tau);g.fill();
          if(i%2===0)flower(g,0,0,small?19:27,i%4?pink:'#fff6dc',a+t);
          g.restore();
        }g.restore();
      }
    }else if(variant===1){
      for(let i=0;i<38;i++){
        const p=(t+i*.381)%1,x=(p-.5)*1210,y=135*Math.sin(p*5+i)+90*Math.cos(p*6);
        g.save();g.translate(x,y);g.rotate(i+t*8);g.fillStyle=i%2?pink:gold;
        g.beginPath();g.ellipse(0,0,7+6*Math.sin(i),19,0,0,tau);g.fill();g.restore();
      }
      for(let i=0;i<12;i++){
        const a=i*tau/12+t*.32;flower(g,Math.cos(a)*R,Math.sin(a)*R,k*(i%2?17:36),pink,a);
      }
    }else if(variant===2){
      ring(R,4,gold,k);ring(R+35,2,gold,k);
      for(let i=0;i<60*k;i++){
        g.save();g.rotate(i*tau/60);g.fillStyle=gold;g.fillRect(-2,-R-30,4,i%5?8:24);
        if(i%15===0)flower(g,0,-R-20,20,pink,t*2);g.restore();
      }
      for(let i=0;i<3;i++)ring(R+((t*2+i/3)%1)*120,2,pink+'77');
    }else if(variant===3){
      for(let i=0;i<24;i++){
        g.save();g.rotate(tau*i/24+t*.24);
        g.fillStyle=i%2?pink:gold;g.beginPath();g.ellipse(0,-R*k,19,80*k,0,0,tau);g.fill();
        g.fillStyle=ink;g.fillRect(0,-R*k-60*k,1,70*k);g.restore();
      }
      for(let s of [-1,1])for(let i=0;i<5;i++)flower(g,s*(R+60+i*43)*k,70-i*32+30*Math.sin(i+t*4),28-i*3,pink,i+t);
    }else{
      for(let i=0;i<4;i++){
        g.save();g.rotate(i*.82+t);g.scale(1,.45);ring((R+120)*k,2,leaf);
        flower(g,(R+120)*k*Math.cos(6*t), (R+120)*k*Math.sin(6*t),26,pink,t);g.restore();
      }
      for(let i=0;i<56;i++){
        const a=i*2.4+t*.4,r=(R+180*(i%9)/9)*k;
        g.save();g.translate(r*Math.cos(a),r*Math.sin(a));g.fillStyle=i%2?leaf:gold;
        const d=4+4*Math.sin(i+10*t);g.fillRect(-1,-d*1.8,2,d*3.6);g.fillRect(-d,-1,d*2,2);g.restore();
      }
    }
    if(!small){
      g.save();g.scale(k,k);ring(191,9,ink);ring(187,4,gold);
      g.beginPath();g.arc(0,0,184,0,tau);g.clip();
      if(art?.naturalWidth)g.drawImage(art,-240,-184,480,368);
      g.restore();
    }
    g.globalAlpha*=ease((t-.09)*6);
    g.translate(0,small?25:203);
    const w=small?191:340,h=small?63:54;
    g.fillStyle=ink;g.strokeStyle=gold;g.lineWidth=3;
    g.beginPath();g.moveTo(-w,0);g.lineTo(-w+30,-h);g.lineTo(w-30,-h);g.lineTo(w,0);g.lineTo(w-30,h);g.lineTo(-w+30,h);g.closePath();g.fill();g.stroke();
    g.textAlign='center';g.fillStyle='#fff6dc';g.font=small?'bold 63px Georgia':'bold 45px Georgia';
    g.fillText(small?'+'+amount+' Fate':'Onana Fua',0,small?20:-3);
    if(!small){g.font='26px Georgia';g.fillStyle=gold;g.fillText("The School's Flower Bed",0,33);}
    flower(g,-w+29,0,18,pink,t);flower(g,w-29,0,18,pink,-t);
    g.restore();
  }
  function sound(ac,bus,v,volume,seconds,small){
    const gain=ac.createGain();gain.gain.value=volume;gain.connect(bus);
    const notes=[[523,659,784,1047,1319],[880,784,587,659,880],[659,494,659,988],[392,523,659,784,659,1047],[740,1109,1480,1661,2217]][v];
    (small?notes.slice(-2):notes).forEach((hz,i)=>{
      const at=ac.currentTime+.025+i*(small?.085:seconds*.091);
      for(const partial of [1,2.01,3.03]){
        const o=ac.createOscillator(),env=ac.createGain();
        o.frequency.value=hz*partial;o.type=v===3?'triangle':'sine';
        const end=at+(small?.38:v===2?1.55:.83)/Math.sqrt(partial);
        env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(.062/(partial**2),at+.016);
        env.gain.exponentialRampToValueAtTime(.0001,end);o.connect(env).connect(gain);
        o.start(at);o.stop(end+.02);
      }
    });
    return ()=>gain.disconnect();
  }
  const art=new Image();art.src='pfp/card-136-portrait.png';
  function animate(parent,amount,ms,sfx){
    const canvas=document.createElement('canvas'),small=amount!=null;
    canvas.width=1280;canvas.height=720;
    canvas.style.cssText='pointer-events:none;position:absolute;inset:0;margin:auto;width:100%;height:100%;object-fit:contain;z-index:1';
    if(small)canvas.style.cssText+=';width:300%;height:125%;left:-100%;right:auto;top:-12.5%;bottom:auto;z-index:12';
    parent.appendChild(canvas);
    const ctx=canvas.getContext('2d');let raf,stop,begin;
    function dispose(){cancelAnimationFrame(raf);canvas.remove();stop?.();}
    function frame(now){
      if(!canvas.isConnected)return dispose();
      const t=(now-begin)/ms;
      if(t>=1)return dispose();
      paint(ctx,t,0,art,amount);raf=requestAnimationFrame(frame);
    }
    return {dispose,start(){
      begin=performance.now();raf=requestAnimationFrame(frame);
      if(sfx && !document.hidden && typeof getAudioCtx==='function' && typeof getSfxBus==='function'){
        const ac=getAudioCtx();stop=sound(ac,getSfxBus(ac).input,0,_masterVol*_sfxVol,ms/1000,small);
      }
    }};
  }
  function aura(entry){
    const {card,z,r,c}=entry;
    const active=card.contributesAuras!==false && !isCoordinatorSuppressedAt(z,r,c)
      && (cardActsAsPassive(card,'136') || isActiveWhisperToken(card,'136',card.owner));
    const empty=G.board[z].reduce((n,row)=>n+row.filter(s=>s==null).length,0);
    return {empty,active,amount:active?empty*(4+getWhisperAuraPotencyBoost(entry)):0};
  }
  let previous=new Set(),pending=new Map();
  function observe(board){
    const next=new Set(),sources=[],arrivals=[];
    forEachBoardCard((card,z,r,c)=>{
      if(!card?.iid)return;
      next.add(card.iid);
      if(cardActsAsPassive(card,'136') || card._whisperCopiedEffectId==='136')sources.push({card,z,r,c});
      if(!previous.has(card.iid))arrivals.push({card,z});
    });
    previous=next;
    for(const id of pending.keys())if(!next.has(id))pending.delete(id);
    for(const {card,z} of arrivals){
      if(card.faceDown || card.noBonus || isCardEffectImmutable(card) || isFullyEffectImmuneCard(card))continue;
      const bonus=sources.reduce((sum,s)=>sum+(s.card.owner===card.owner && (s.z===z || s.card._whisperCopiedEffectId==='136')?aura(s).amount:0),0);
      if(!bonus)continue;
      const key=card.iid,token={};pending.set(key,token);
      const start=performance.now();
      function show(){
        if(pending.get(key)!==token)return;
        const el=board.querySelector('.bc[data-iid="'+CSS.escape(String(key))+'"]');
        if((!el || document.querySelector('.cc-overlay-v2') || document.body.classList.contains('cinematic-lock')) && performance.now()-start<8500){
          setTimeout(show,90);return;
        }
        pending.delete(key);
        if(el && !document.hidden)animate(el,bonus,1450,true).start();
      }
      setTimeout(show,160);
    }
  }
  window.FuaGarden={paint,sound,observe,aura,mount:(parent,ms,sfx)=>animate(parent,null,ms,sfx)};
})();
