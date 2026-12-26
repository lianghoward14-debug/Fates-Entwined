/* Shared timing for character activation art, independent of voice playback. */
(()=>{
  const key='fateThreeSecondCuts';
  let extended=true;
  try{extended=localStorage.getItem(key)!=='0'}catch{}

  const watchers=new WeakMap();
  function fit(canvas,id,ms){
    watchers.get(canvas)?.();
    const centered=canvas.style.position==='absolute';
    // Keep the CSS centering translation outside the scale.
    canvas.style.transformOrigin=centered?'0 0':'center';
    let sub,frame=0;
    function layout(){
      frame=0;
      if(!canvas.isConnected)return cleanup();
      canvas.style.scale=canvas.style.translate='';
      const rect=canvas.getBoundingClientRect();
      if(!rect.height||!rect.width)return;
      const pad=Math.max(10,innerHeight*.018);
      const bottom=Math.min(innerHeight-pad,sub?sub.getBoundingClientRect().top-pad:innerHeight-pad);
      const scale=Math.min(1,(bottom-pad)/rect.height,(innerWidth-2*pad)/rect.width);
      if(scale<=0)return;
      const dy=Math.min(bottom-rect.top-rect.height*(1+scale)/2,
        Math.max(pad-rect.top-rect.height*(1-scale)/2,0));
      const cx=rect.left+rect.width/2,half=rect.width*scale/2;
      const dx=Math.min(innerWidth-pad-half-cx,Math.max(pad+half-cx,0));
      canvas.style.translate=dx+'px '+dy+'px';
      canvas.style.scale=String(scale);
    }
    function queue(){if(!frame)frame=requestAnimationFrame(layout)}
    const size=new ResizeObserver(queue);
    function bind(){
      if(!canvas.isConnected)return cleanup();
      const next=document.querySelector('.activation-dialogue');
      if(!next||next===sub)return;
      sub=next;size.observe(sub);queue();
    }
    const changes=new MutationObserver(bind);
    function cleanup(){changes.disconnect();size.disconnect();cancelAnimationFrame(frame);removeEventListener('resize',queue);watchers.delete(canvas)}
    watchers.set(canvas,cleanup);
    changes.observe(document.body,{childList:true});
    addEventListener('resize',queue);
    bind();layout();
  }
  function phase(p,ms,canvas){
    if(ms!==3000)return p;
    const glow=Math.min(1,Math.max(0,p*3-1.44));
    if(canvas)canvas.style.filter=glow>0&&glow<1?'brightness('+(1+.035*Math.sin(Math.PI*glow)**2)+')':'';
    return p;
  }
  window.FateCutTiming={get ms(){return extended?3000:2000},phase,fit};
  window.addEventListener('keydown',event=>{
    if(event.repeat||event.ctrlKey||event.metaKey||!event.altKey||!event.shiftKey||event.code!=='KeyT')return;
    event.preventDefault();
    extended=!extended;
    try{localStorage.setItem(key,extended?'1':'0')}catch{}
    window.toast?.('Character animations · '+(extended?'3 seconds':'2 seconds'));
  });
})();
