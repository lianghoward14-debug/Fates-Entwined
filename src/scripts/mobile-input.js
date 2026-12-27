(function(){
  'use strict';
  const isTouchLayout = ()=>!!window.matchMedia?.('(pointer: coarse)').matches && !window.FateElectronZoom;
  // Fit a complete board into the available phone viewport, including landscape.
  // Native browser magnification stays enabled for reading cards closely.
  function fitDimensions(width,height){
    const w = Math.max(1,Number(width)||1), h = Math.max(1,Number(height)||1);
    const layoutWidth = Math.ceil(Math.max(1280,w*720/h));
    return {width:layoutWidth, scale:w/layoutWidth, height:h*layoutWidth/w};
  }
  let fittedSize = '';
  let fittedHeight = 0;
  let mobileZoom = 1;
  function setZoom(value){ mobileZoom = value; document.body.style.zoom = ""; fitViewport(true); }
  function gameHeight(){ return isTouchLayout() && fittedHeight ? fittedHeight : window.innerHeight; }
  function fitViewport(force){
    if(!isTouchLayout()) return;
    if(document.activeElement?.matches?.('input, textarea, select, [contenteditable="true"]')) return;
    const vv = window.visualViewport;
    const width = vv ? vv.width*vv.scale : window.innerWidth;
    const height = vv ? vv.height*vv.scale : window.innerHeight;
    if(!width || !height) return;
    const key = Math.round(width)+'x'+Math.round(height);
    if(!force && key === fittedSize) return;
    const viewport = document.querySelector('meta[name="viewport"]');
    if(!viewport) return;
    fittedSize = key;
    // The WebView already excludes system bars and display cutouts.
    const fit = fitDimensions(width,height);
    fit.width = Math.ceil(fit.width/mobileZoom);
    fit.scale = width/fit.width;
    fit.height = height/fit.scale;
    fittedHeight = fit.height;
    document.documentElement.style.setProperty('--fate-mobile-game-height',fit.height+'px');
    viewport.setAttribute('content','width='+fit.width+', initial-scale='+fit.scale.toFixed(6)+', minimum-scale='+fit.scale.toFixed(6)+', maximum-scale=6, user-scalable=yes');
    document.documentElement.classList.add('fate-mobile-fit');
    window.FateMatchRendererAdapter?.scheduleRender?.('mobile-fit-resize');
  }
  function metrics(){
    if(!isTouchLayout()) return null;
    const canvas = document.getElementById('fate-match-v2-ui-canvas');
    if(!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const width = canvas.__fateCssW || canvas.clientWidth;
    const height = canvas.__fateCssH || canvas.clientHeight;
    if(!rect.width || !rect.height || !width || !height) return null;
    return {rect, sx:width/rect.width, sy:height/rect.height};
  }
  function uiPoint(x,y){
    const m = metrics();
    return m ? {x:(x-m.rect.left)*m.sx, y:(y-m.rect.top)*m.sy} : {x,y};
  }
  function uiRectToClient(r){
    const m = metrics();
    return m ? {x:r.x/m.sx+m.rect.left, y:r.y/m.sy+m.rect.top, w:r.w/m.sx, h:r.h/m.sy} : r;
  }
  function installZoomControls(){
    if(!isTouchLayout() || document.getElementById('fate-mobile-zoom')) return;
    if(location.hostname==='appassets.androidplatform.net'||/Android/i.test(navigator.userAgent)){
      // Retire the saved manual offset so a pinch can always return to full fit.
      if(window.fateGetGameZoom?.()!==1)window.fateResetGameZoom?.();
      const hint=document.querySelector('#s-title .logo-sub');
      if(hint)hint.textContent='Pinch to zoom. Drag cards with one finger.';
      return;
    }
    const root = document.createElement('div');
    root.id = 'fate-mobile-zoom';
    root.setAttribute('data-scene-input','ignore');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.textContent = 'Zoom';
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-controls','fate-mobile-zoom-panel');
    const panel = document.createElement('div');
    panel.id = 'fate-mobile-zoom-panel';
    panel.hidden = true;
    panel.setAttribute('role','group');
    panel.setAttribute('aria-label','Game size');
    const output = document.createElement('output');
    output.setAttribute('aria-live','polite');
    function sync(){
      const zoom = window.fateGetGameZoom?.() || 1;
      output.textContent = Math.round(zoom*100)+'%';
      // Keep these controls finger-sized even when the game uses CSS zoom.
      const nativeScale = window.visualViewport?.scale || 1;
      root.style.zoom = String(1/nativeScale);
    }
    [['−','Make game smaller',-.1], ['Fit','Fit the whole game on screen',0], ['+','Make game larger',.1]].forEach(([text,label,delta])=>{
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      button.setAttribute('aria-label',label);
      button.addEventListener('click',event=>{
        event.stopPropagation();
        if(delta) window.fateSetGameZoom(window.fateGetGameZoom()+delta);
        else { window.fateResetGameZoom(); fitViewport(true); }
        sync();
        window.dispatchEvent(new Event('resize'));
      });
      panel.appendChild(button);
    });
    panel.appendChild(output);
    const hint = document.createElement('div');
    hint.className = 'mobile-zoom-hint';
    hint.textContent = 'Fit shows the whole game. Pinch to magnify. Drag cards with one finger.';
    panel.appendChild(hint);
    toggle.addEventListener('click',event=>{
      event.stopPropagation();
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded',String(!panel.hidden));
      sync();
    });
    root.append(toggle,panel);
    document.body.appendChild(root);
    window.visualViewport?.addEventListener('resize',sync);
    window.addEventListener('fate-screen-changed',()=>{
      panel.hidden = true;
      toggle.setAttribute('aria-expanded','false');
      sync();
    });
    const titleHint = document.querySelector('#s-title .logo-sub');
    if(titleHint) titleHint.textContent = 'Pinch to zoom. Tap Zoom to adjust game size. Drag cards with one finger.';
    sync();
  }
  const touchSlop = (pixels=12)=>pixels/Math.max(.1,window.visualViewport?.scale || 1);

  // Use the same event path as a mouse, including shadow DOM and canvas hit tests.
  const touchEvent = e=>e.pointerType==='touch' || !!e.sourceCapabilities?.firesTouchEvents;
  let press, consumed, lastTouch = -Infinity;
  function cancelPress(){
    if(press) window.clearTimeout(press.timer);
    press = null;
  }
  function hold(){
    const p = press;
    cancelPress();
    if(!p?.target.isConnected) return;
    const init = {bubbles:true, composed:true, cancelable:true, pointerId:p.id,
      pointerType:'touch', isPrimary:true, clientX:p.x, clientY:p.y};
    const menu = new PointerEvent('contextmenu',{...init,button:2});
    if(!p.target.dispatchEvent(menu)){
      consumed = p.id;
      p.target.dispatchEvent(new PointerEvent('pointercancel',init));
    }
  }
  window.addEventListener('pointerdown', e=>{
    cancelPress();
    consumed = null;
    if(e.pointerType!=='touch') return;
    lastTouch = Date.now();
    const target = e.composedPath()[0];
    if(!e.isPrimary || target.closest?.('input,textarea,select,[contenteditable],a[href]')) return;
    press = {target,id:e.pointerId,x:e.clientX,y:e.clientY,timer:window.setTimeout(hold,460)};
  },true);
  window.addEventListener('pointermove', e=>{
    if(press && Math.hypot(e.clientX-press.x,e.clientY-press.y)>touchSlop(10)) cancelPress();
  },true);
  window.addEventListener('contextmenu', e=>{
    if(!e.isTrusted || (!touchEvent(e) && (e.pointerType==='mouse' || Date.now()-lastTouch>1200))) return;
    if(e.composedPath()[0].closest?.('input,textarea,select,[contenteditable],a[href]')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if(press) hold();
  },true);
  window.addEventListener('pointercancel',cancelPress,true);
  window.addEventListener('blur',cancelPress);
  for(const type of ['pointerup','click']) window.addEventListener(type,e=>{
    if(type==='pointerup') cancelPress();
    if(consumed!=null && (e.pointerId===consumed || touchEvent(e))){
      e.preventDefault();
      e.stopImmediatePropagation();
      if(type==='click') consumed=null;
    }
  },true);
  window.FateMobileInput = {touchEvent,uiPoint,uiRectToClient,installZoomControls,fitDimensions,fitViewport,touchSlop,gameHeight,setZoom,isTouchLayout};
  if(isTouchLayout()){
    let fitTimer;
    const scheduleFit = ()=>{
      window.clearTimeout(fitTimer);
      fitTimer = window.setTimeout(()=>fitViewport(false),160);
    };
    window.addEventListener('resize',scheduleFit);
    window.addEventListener('orientationchange',scheduleFit);
    window.visualViewport?.addEventListener('resize',scheduleFit);
    fitViewport(false);
  }
})();
