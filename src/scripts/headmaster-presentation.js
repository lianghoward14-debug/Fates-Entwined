/* Shared Company presentation for local and live Headmaster windows. */
(()=>{
 const wheel='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="34"/>'+Array.from({length:8},(_,i)=>'<path transform="rotate('+i*45+' 50 50)" d="M50 3v14M47 4h6"/>').join('')+'</svg>';
 const compass='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="38"/><path d="M50 3L57 43 97 50 57 57 50 97 43 57 3 50 43 43zM23 23L43 43M77 77L57 57M77 23L57 43M23 77L43 57"/></svg>';
 window.decorateHeadmasterWindow=surface=>{
  if(!surface||surface.classList.contains('company-nautical'))return;
  surface.classList.add('company-nautical');
  if(surface.classList.contains('headmaster-match'))return;
  surface.querySelector('header')?.insertAdjacentHTML('afterbegin','<div class="company-insignia"><img class="company-compass-art" src="assets/ui/headmaster-compass.svg?v=5" alt="Company compass"></div>');
  const frame=document.createElementNS('http://www.w3.org/2000/svg','svg');
  frame.classList.add('company-dotted-frame');frame.setAttribute('aria-hidden','true');
  frame.innerHTML='<path/>';surface.append(frame);
  const update=()=>{
   const w=surface.clientWidth,h=surface.clientHeight,n=11,c=surface.classList.contains('fourplayer-lobby-box')?25:11;
   frame.setAttribute('viewBox',`0 0 ${w} ${h}`);
   frame.firstChild.setAttribute('d',`M ${c} ${n} H ${w-c} L ${w-n} ${c} V ${h-c} L ${w-c} ${h-n} H ${c} L ${n} ${h-c} V ${c} Z`);
  };
  update();const observer=new ResizeObserver(update);observer.observe(surface);
  // Release observers when a modal or lobby is replaced.
  const cleanup=new MutationObserver(()=>{if(!surface.isConnected){observer.disconnect();cleanup.disconnect();}});
  cleanup.observe(document.body,{childList:true,subtree:true});
 };
 window.headmasterCompanyOfficeHtml=()=>{
  const icons=['<path d="M6 15h10c12 0 20 34 32 34h10M49 41l9 8-9 8M6 49h10c12 0 20-34 32-34h10M49 7l9 8-9 8"/>','<rect x="23" y="9" width="31" height="43" rx="2"/><path d="M17 16H10v42h32v-6M38 20l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/>'];
  return '<section class="company-office"><aside><img src="pfp/pfp6.png" alt="Jorge Alvarez"><h3>Jorge Alvarez</h3><small>Headmaster of The Company</small></aside><main><small>Headmaster’s Challenge</small><h2>Choose your decks</h2>'+[['Randomized decks','A fresh deck for every player.','Use randomized decks',true],['Choose your deck','Bring a saved deck into the match.','Choose a deck',false]].map(([name,copy,button,random],i)=>'<button class="company-deck-option" type="button" data-random="'+random+'"><svg viewBox="0 0 64 64" aria-hidden="true">'+icons[i]+'</svg><span><strong>'+name+'</strong><span>'+copy+'</span><b>'+button+'</b></span></button>').join('')+'<footer>Three allies against one Headmaster</footer></main></section>';
 };
})();
