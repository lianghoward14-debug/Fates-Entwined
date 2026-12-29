(function(){
  'use strict';
  const portraits = {
  "Felicyta Janowicz": 1,
  "Anicka Konvicka": 2,
  "Howard": 3,
  "Zoe": 4,
  "17th British Regiment of Africa": 5,
  "Jorge Alvarez": 6,
  "Maja Kaminska": 7,
  "Lina": 8,
  "United Nations 5th Army": 9,
  "Post-Modernist Dylan": 10,
  "Anne Stone": 11,
  "Makenna": 12,
  "Johnathan Kirby": 13,
  "Alondra Hopkins": 14,
  "Zsofia Szocs": 15,
  "MINAE Death Squad": 16,
  "Carolyn": 17,
  "1st US Marines": 18,
  "Květka Svoboda": 19,
  "South Wind Spearman": 20,
  "Henry Dong": 21,
  "Isaac Perez": 22,
  "Cathy": 23,
  "Ralph's Courtesy Clerk": 24,
  "Zimbabwean Honor Guard": 25,
  "UCPD": 26,
  "Kazumi": 27,
  "2nd Polish-Lithuanian Army": 28,
  "Dylan Kirby": 29,
  "Santiago": 30,
  "Oathbound Noble Fighter": 31,
  "Temecula Resident": 32,
  "West Caribbea Infantry": 33,
  "Rozsi Szocs": 34,
  "Alexander the Magnificient": 35
};
  let active = null;
  function dismiss(){ if(active) active(); }
  function consolidationActive(){
    return (typeof consolidationCinematicIsActive === 'function' && consolidationCinematicIsActive())
      || !!document.querySelector('.cc-overlay-v2:not(.effect-activation-cinematic),.consolidation-cinematic-overlay');
  }
  const shown = new Set();
  let shownMatch = null;
  function syncMatch(){
    const game = typeof G !== 'undefined' ? G : null;
    const match = game?.matchId || game?._matchId || game;
    if(match !== shownMatch){ shown.clear(); shownMatch = match; }
  }
  function key(card){ return card?.iid ? 'instance:' + String(card.iid) : catalogKey(card); }
  function catalogKey(card){
    const id = String(card?.id || '');
    return 'catalog:' + (/^\d+$/.test(id) ? String(Number(id)) : id);
  }
  function pickerConfirmation(card){
    if(!card) return function(){};
    syncMatch();
    // Picker fallback is only for sources with no banner presentation.
    // Actual activations always call play directly and are never suppressed here.
    const pickerMatch = shownMatch;
    const sourceKey = key(card);
    let confirmed = false;
    return function(){
      if(confirmed) return;
      confirmed = true;
      syncMatch();
      if(pickerMatch === shownMatch && !shown.has(sourceKey)) play(card);
    };
  }
  // Remote effects and picker prompts sometimes carry only an instance ID
  // and catalogue ID. Resolve portrait metadata before using the card name.
  function portraitFor(card){
    if(!card)return '';
    const id=String(card.id || '');
    if(id === 'whisper17')return 'pfp/pfp-shizuku.png';
    if(Number(id)===56)return 'pfp/pfp56-portrait.png';
    const record=typeof CARDS!=='undefined' && CARDS.find(c=>catalogKey(c)===catalogKey(card));
    const custom=record?.cinematicPortrait || card.cinematicPortrait;
    if(custom)return custom;
    const expansion=/^bh0?(\d+)$/i.exec(id);
    const numeric=Number(id);
    const mapped=expansion && Number(expansion[1])<=25 ? 100+Number(expansion[1])
      : numeric>0 && numeric<=100 ? numeric : null;
    const pfp=record?.pfpId || card.pfpId || mapped || portraits[card.name];
    if(!pfp)return '';
    return typeof PFP_PATH==='function'?PFP_PATH(pfp,'square'):'pfp/pfp'+pfp+'.png';
  }
  function mountDossier(banner,portrait,name,ability,reduced,duration){
    banner.className='fate-field-dossier';
    banner.style.cssText='position:fixed;left:0;top:50%;width:min(29.17vw,51.85vh);transform:translateY(-50%);pointer-events:none;z-index:999999;filter:drop-shadow(5px 9px 12px #0008)';
    banner.innerHTML='<svg viewBox="0 0 420 810" style="display:block;width:100%;height:auto;overflow:visible" xmlns="http://www.w3.org/2000/svg">'+
      '<g transform="translate(217 316)" font-family="Cinzel,Georgia,serif" font-weight="600" text-anchor="middle">'+
      '<g class="print" style="transform:rotate(-4.58deg)"><rect x="-142" y="-162" width="284" height="365" fill="#f0e0ba"/>'+
      '<image x="-130" y="-150" width="260" height="260" preserveAspectRatio="xMidYMid slice"/>'+
      '<text y="166" font-size="25" fill="#422923"/><rect x="-55" y="-178" width="110" height="32" fill="#c5b88a" opacity=".8"/></g>'+
      '<g transform="rotate(2.29)"><g class="strip"><rect x="-162" y="211" width="350" height="77" fill="#281c26"/>'+
      '<rect x="-162" y="211" width="5" height="77" fill="#efcd89"/><text x="12" y="261" font-size="33" fill="#fff2d4"/></g></g></g></svg>';
    banner.querySelector('image').setAttribute('href',portrait);
    const labels=banner.querySelectorAll('text');
    function fit(){
      labels.forEach((label,i)=>{
        label.textContent=i?ability:name;
        label.setAttribute('font-size',i?33:25);
        const limit=i?315:252, width=label.getComputedTextLength();
        if(width>limit)label.setAttribute('font-size',(i?33:25)*limit/width);
      });
    }
    fit();
    document.fonts?.ready.then(()=>{if(banner.isConnected)fit()});
    const svg=banner.firstElementChild;
    if(!reduced){
      const ease='cubic-bezier(.17,.84,.44,1)';
      svg.animate([{transform:'translateY(-56.8%)',easing:ease},{transform:'none',offset:.17},{transform:'none',offset:.853,easing:'ease-in'},{transform:'translateX(-43%)'}],{duration});
      banner.querySelector('.print').animate([{transform:'rotate(10.31deg)'},{transform:'rotate(-4.58deg)'}],{duration:duration*.17,easing:ease});
      banner.querySelector('.strip').animate([{transform:'translateX(-165px)'},{transform:'none'}],{duration:duration*.18,delay:duration*.043,easing:ease,fill:'both'});
    }
    banner.animate([{opacity:0},{opacity:1,offset:.048},{opacity:1,offset:.853},{opacity:0}],{duration,fill:'both'});
  }

  function mountFracture(banner,portrait,name,ability,reduced,duration){
    banner.className='fate-glass-fracture';
    banner.style.cssText='position:fixed;left:0;top:50%;width:min(34.5vw,61.33vh);transform:translateY(-50%);pointer-events:none;z-index:999999;filter:drop-shadow(4px 8px 12px #0007)';
    banner.innerHTML='<svg viewBox="-56 -203 496 810" style="display:block;width:100%;height:auto;overflow:visible" xmlns="http://www.w3.org/2000/svg">'+
      [0,1,2].map(j=>{
        const path='M-60 '+(80+j*100)+'l500 -118 -42 104 -458 108Z';
        return '<g class="slice"><clipPath id="fracture-'+j+'"><path d="'+path+'"/></clipPath><g clip-path="url(#fracture-'+j+')"><image x="-70" y="-65" width="520" height="520" preserveAspectRatio="xMidYMid slice"/></g><path d="'+path+'" stroke="#a6ecff" stroke-width="2" fill="none"/></g>';
      }).join('')+
      '<path d="M-56 361L399 254 360 357 -56 447Z" fill="#0d2435" fill-opacity=".96" stroke="#bff6ff" stroke-width="2"/>'+
      '<g transform="translate(163 353) rotate(-12)" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="600"><text fill="white" font-size="34"/><text fill="#a2dff6" font-size="20" y="35"/></g></svg>';
    const svg=banner.firstElementChild;
    for(const image of svg.querySelectorAll('image'))image.setAttribute('href',portrait);
    const labels=svg.querySelectorAll('text');
    labels[0].textContent=ability;labels[1].textContent=name;
    for(const label of labels){
      if(label.getComputedTextLength()>352){
        label.setAttribute('textLength','352');label.setAttribute('lengthAdjust','spacingAndGlyphs');
      }
    }
    const zoom=duration/3000;
    if(!reduced){
      svg.querySelectorAll('.slice').forEach((el,j)=>{
        el.animate([{transform:'translateX('+(j===1?280:-280)+'px)'},{transform:'translateX(0)'}],
          {duration:500*zoom,delay:j*65*zoom,easing:'cubic-bezier(.17,.84,.44,1)',fill:'both'});
      });
      for(const image of svg.querySelectorAll('image')){
        image.style.transformOrigin='190px 101px';
        image.animate([{transform:'scale(1.09)'},{transform:'scale(1.006)',offset:.22},{transform:'scale(1.032)'}],{duration});
      }
      svg.animate([{transform:'translateX(-100%)',easing:'cubic-bezier(.17,.84,.44,1)'},{transform:'none',offset:.17},{transform:'none',offset:.853,easing:'ease-in'},{transform:'translateX(-36%)'}],{duration});
      labels[0].parentNode.animate([{opacity:0},{opacity:1}],{delay:270*zoom,duration:300*zoom,fill:'both'});
    }
    banner.animate([{opacity:0},{opacity:1,offset:.048},{opacity:1,offset:.853},{opacity:0}],{duration,fill:'both'});
  }
  function play(card, options = {}){
    // Every caller, including AI effects and picker fallbacks, shares this gate.
    if(consolidationActive()){ dismiss(); return null; }
    if(!card || String(card.type || '').toLowerCase() === 'supporter' || window.isHiddenEffectForViewer?.(card)) return null;
    const classes = document.documentElement.classList;
    if(classes.contains('fate-animations-off') || classes.contains('fate-super-performance-mode') || document.body.classList.contains('fate-super-performance-mode')) return null;
    const id=String(card.id || '');
    const portrait=portraitFor(card);
    if(!portrait)return null;
    syncMatch();
    shown.add(key(card));
    // Search helpers can carry only the catalogue ID, not the live instance.
    // Keep both identities; live-instance pickers still distinguish copies.
    shown.add(catalogKey(card));
    if(active) active();
    const banner = document.createElement('div');
    banner.className = 'fate-activation-film-cut';
    banner.setAttribute('aria-hidden','true');
    const reduced = classes.contains('fate-reduced-motion') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || localStorage.getItem('fateReducedMotion') === '1';
    if(reduced) banner.classList.add('reduced-motion');
    const duration=options.duration||(window.FateCutTiming?.ms||2000);
    const custom=window.fateGlassFracture!==false;
    if(custom){
      document.body.appendChild(banner);
      const mount=window.fateGlassFracture===true?mountFracture:mountDossier;
      mount(banner,portrait,id==='84'?'Květka Svoboda (Youth)':card.name||'',card.ability||'Activate Effect',reduced,duration);
    }else{
    const image = document.createElement('img');
    image.alt = '';
    image.src = portrait;
    image.onerror = function(){ image.remove(); };
    const skin = document.createElement('div');
    skin.className = 'fate-relay-skin';
    const echo = image.cloneNode();
    echo.className = 'fate-relay-echo';
    echo.onerror = function(){ echo.remove(); };
    const shade = document.createElement('div');
    shade.className = 'fate-relay-shade';
    const scan = document.createElement('div');
    scan.className = 'fate-relay-scan';
    const rail = document.createElement('div');
    rail.className = 'fate-relay-rail';
    rail.textContent = 'ACTIVATE EFFECT';
    const copy = document.createElement('div');
    copy.className = 'fate-activation-film-copy';
    const ability = document.createElement('div');
    ability.className = 'fate-activation-film-ability';
    ability.textContent = card.ability || 'Activate Effect';
    const name = document.createElement('div');
    name.className = 'fate-activation-film-name';
    name.textContent = id === '84' ? 'Květka Svoboda (Youth)' : card.name || '';
    const eyebrow = document.createElement('div');
    eyebrow.className = 'fate-relay-eyebrow';
    eyebrow.textContent = 'Activate Effect';
    copy.append(eyebrow,name,ability);
    skin.append(image,echo,shade,scan,rail,copy);
    banner.append(skin);
    document.body.appendChild(banner);
    }
    // Banner-only presentations never dim the board. The animation owner must
    // opt in after it has successfully created the companion animation.
    const vignette = options.hasCenterAnimation === true ? document.createElement('div') : null;
    if(vignette){
      vignette.className = 'fate-activation-center-vignette';
      vignette.setAttribute('aria-hidden','true');
      document.body.appendChild(vignette);
    }
    function positionInZoneOne(){
      const canvas = document.getElementById('fate-match-v2-canvas');
      const cells = window.FateMatchRendererAdapter?.getHitMap?.()?.cells || [];
      const rects = cells.filter(cell=>Number(cell.z)===0).map(cell=>cell.rect).filter(Boolean);
      if(!canvas || !rects.length) return;
      const bounds = canvas.getBoundingClientRect();
      const sx = bounds.width / Math.max(1,canvas.clientWidth), sy = bounds.height / Math.max(1,canvas.clientHeight);
      const left = bounds.left + Math.min(...rects.map(r=>r.x))*sx;
      const top = bounds.top + Math.min(...rects.map(r=>r.y))*sy;
      const right = bounds.left + Math.max(...rects.map(r=>r.x+(r.w ?? r.width)))*sx;
      const bottom = bounds.top + Math.max(...rects.map(r=>r.y+(r.h ?? r.height)))*sy;
      if(![left,top,right,bottom].every(Number.isFinite)) return;
      const height = (bottom-top)*.96;
      const width = Math.min((right-left)*.82,height*.7);
      banner.style.width = width+'px';
      banner.style.height = height+'px';
      banner.style.left = (left+(right-left-width)/2)+'px';
      banner.style.top = (top+(bottom-top-height)/2)+'px';
    }
    if(!custom){positionInZoneOne();window.addEventListener('resize',positionInZoneOne);}
    if(duration===3000){
      for(const layer of [banner,vignette]){
        for(const animation of layer?.getAnimations?.({subtree:true})||[]){
          if(animation.effect?.getTiming().duration===2000)animation.effect.updateTiming({duration});
        }
      }
    }
    if(!options.dialogueHandled) window.playActivationDialogue?.(card,options);
    const stopSound = options.sfx === false ? null : playRelaySound();
    let timer;
    function dispose(){ clearTimeout(timer); window.removeEventListener('resize',positionInZoneOne); stopSound?.(); banner.remove(); vignette?.remove(); if(active === dispose) active = null; }
    active = dispose;
    timer = setTimeout(dispose,duration);
    return dispose;
  }
  function playRelaySound(){
    try {
      const level = (typeof _masterVol === 'number' ? _masterVol : 0) * (typeof _sfxVol === 'number' ? _sfxVol : 0);
      if(level <= 0 || typeof getAudioCtx !== 'function') return null;
      const ctx = getAudioCtx();
      if(ctx.state !== 'running') return null;
      const out = ctx.createGain(); out.gain.value = .28 * level; out.connect(ctx.destination);
      const t = ctx.currentTime + .01;
      function noise(at,duration,frequency,volume){
        const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),data=buffer.getChannelData(0);
        for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
        const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
        source.buffer=buffer;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.7;
        gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.008);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
        source.connect(filter).connect(gain).connect(out);source.start(at);source.stop(at+duration+.01);
      }
      function tone(at,frequency,end,duration,volume){
        const source=ctx.createOscillator(),gain=ctx.createGain();source.type='sine';source.frequency.setValueAtTime(frequency,at);source.frequency.exponentialRampToValueAtTime(end,at+duration);
        gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.01);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
        source.connect(gain).connect(out);source.start(at);source.stop(at+duration+.01);
      }
      noise(t,.16,1600,.28);noise(t+.09,.055,2700,.13);noise(t+.21,.07,1900,.15);
      tone(t+.02,135,58,.32,.27);tone(t+.19,620,310,.22,.065);
      noise(t+1.65,.18,1100,.095);tone(t+1.68,180,75,.16,.065);
      return function(){out.gain.setTargetAtTime(0,ctx.currentTime,.01);setTimeout(()=>out.disconnect(),40);};
    } catch(e) { return null; }
  }
  window.FateActivationBanner = {reset(){dismiss();shown.clear();shownMatch=null;},portraitFor, play, pickerConfirmation, dismiss, isActive:()=>!!active};
})();
