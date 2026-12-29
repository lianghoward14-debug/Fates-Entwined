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
    const fit = fitDimensions(width,Math.max(160,height-32));
    fit.width = Math.ceil(fit.width/mobileZoom);
    fit.scale = width/fit.width;
    fit.height = Math.max(160,height-32)/fit.scale;
    fittedHeight = fit.height;
    document.documentElement.style.setProperty('--fate-mobile-game-height',fit.height+'px');
    document.documentElement.style.setProperty('--fate-mobile-bottom-gap',(32/fit.scale)+'px');
    viewport.setAttribute('content','width='+fit.width+', initial-scale='+fit.scale.toFixed(6));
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
    if(!isTouchLayout()) return;
    // Start at full fit and leave magnification to native pinch gestures.
    if(window.fateGetGameZoom?.()!==1) window.fateResetGameZoom?.();
    const hint=document.querySelector('#s-title .logo-sub');
    if(hint) hint.textContent='Pinch to zoom. Drag cards with one finger.';
  }
  const touchSlop = (pixels=12)=>pixels/Math.max(.1,window.visualViewport?.scale || 1);
  window.FateMobileInput = {uiPoint,uiRectToClient,installZoomControls,fitDimensions,fitViewport,touchSlop,gameHeight,setZoom,isTouchLayout};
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
