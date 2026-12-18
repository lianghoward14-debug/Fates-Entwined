/* Shared timing for character activation art, independent of voice playback. */
(()=>{
  const key='fateThreeSecondCuts';
  let extended=true;
  try{extended=localStorage.getItem(key)!=='0'}catch{}

  // Sampled visible y extents in the approved 700 x 430 stage.
  const bounds={"10":[0,429],"11":[0,429],"12":[51,383],"13":[51,359],"14":[0,429],"15":[48,421],"17":[31,390],"19":[43,416],"21":[32,429],"22":[0,429],"23":[24,405],"27":[46,405],"29":[41,402],"30":[49,411],"34":[67,339],"35":[19,422],"36":[0,361],"38":[43,386],"39":[57,429],"40":[15,425],"41":[13,413],"43":[51,367],"45":[0,396],"46":[0,409],"48":[0,397],"51":[25,381],"55":[39,390],"56":[20,429],"57":[41,390],"61":[0,403],"66":[47,317],"67":[46,399],"77":[9,383],"81":[0,403],"82":[9,383],"83":[51,359],"84":[25,391],"85":[33,389],"86":[22,429],"87":[43,386],"88":[0,429],"89":[0,429],"90":[51,429],"99":[51,359],"100":[37,389],"101":[29,401],"102":[0,429],"103":[29,418],"104":[0,429],"105":[21,365],"106":[0,374],"107":[0,429],"108":[0,429],"109":[75,339],"110":[10,429],"121":[29,399],"122":[45,385],"123":[40,389],"124":[43,407],"125":[18,421],"126":[47,382],"127":[87,342],"128":[75,366],"130":[68,361],"131":[51,424],"132":[61,360],"134":[32,405],"136":[93,353],"137":[0,429],"138":[0,429],"01":[0,379],"02":[42,388],"03":[42,381],"04":[15,413],"06":[51,359],"07":[21,397],"08":[38,359],"bh01":[39,394],"bh02":[43,387],"bh03":[0,429],"bh04":[0,429],"bh05":[38,353],"bh06":[17,429],"bh07":[0,429],"bh08":[36,429],"bh09":[0,359],"bh10":[99,341],"bh11":[58,387],"bh12":[36,386],"bh13":[49,395],"bh14":[68,428],"bh15":[16,413],"bh16":[28,390],"bh17":[0,429],"bh18":[0,429],"bh19":[49,321],"bh20":[0,389],"bh21":[60,403],"bh22":[46,401]};
  function fit(canvas,id,ms){
    const sub=document.querySelector('.activation-dialogue');
    if(!sub)return;
    const box=canvas.getBoundingClientRect(),unit=Math.min(box.width/700,box.height/430);
    if(!unit)return;
    const center=box.top+box.height/2;
    const [min,max]=bounds[id]||[0,430];
    const bottom=Math.min(innerHeight*381/430,sub.getBoundingClientRect().top-14);
    const top=Math.min(min,ms===3000?20:430),low=Math.max(max,ms===3000?371:0);
    const shrink=Math.max(.25,Math.min(1,(bottom-5)/((low-top)*unit)));
    const dy=Math.min(0,bottom-center-(low-215)*unit*shrink);
    canvas.style.translate='0 '+dy+'px';
    canvas.style.scale=String(shrink);
    // Feather the few sparks which overshoot the measured artwork.
    const limit=(bottom-center-dy)/shrink+box.height/2;
    canvas.style.maskImage='linear-gradient(black '+(limit-10)+'px,transparent '+limit+'px)';
  }
  // Keep every frame equally spaced across the entire cut.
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
