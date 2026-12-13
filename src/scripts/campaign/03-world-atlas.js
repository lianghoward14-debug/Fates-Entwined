/* Shared expedition atlas. Stage indices remain compatible with saved campaigns. */
(()=>{
const stops=[['Caribbea',250,250],['Canadian tundra',215,118],['Andes',300,390],['Carpathians',550,170],['North Africa',510,265],['Taklamakan',710,212],['Japan',865,230],['Southern Pacific',885,410]];
const land='M65 120L105 87 150 95 185 65 250 62 275 85 307 93 330 128 310 152 285 159 278 185 250 197 237 220 245 242 274 260 263 270 235 252 213 225 187 218 170 185 135 175 112 150 78 148Z M282 280L319 274 348 295 365 322 346 354 331 387 314 414 296 457 283 442 282 401 266 374 252 335 258 303Z M350 50L395 44 415 64 402 101 372 122 353 90Z M463 177L480 151 511 148 515 125 542 98 563 108 548 139 570 149 594 126 641 118 680 96 744 89 788 102 823 89 881 112 934 121 947 147 912 161 887 182 862 184 845 208 823 217 807 245 783 269 770 251 756 230 730 238 718 266 701 285 685 248 658 223 623 218 598 199 571 202 549 191 530 198 502 185 480 194Z M472 214L507 202 549 211 569 237 596 264 578 294 565 323 541 365 523 380 503 350 494 309 472 291 456 256Z M816 365L855 348 876 352 901 379 912 410 880 427 849 413 816 421 798 394Z M927 422L937 415 931 442 916 454Z M866 208L874 187 882 178 879 203 871 219Z M789 294L804 303 818 315 811 325 800 312Z M818 333L855 340 873 351 840 347Z M586 340L594 329 590 363 580 374Z';
const style=`.exp-atlas{position:relative;width:100%;aspect-ratio:2/1;overflow:hidden;border:1px solid #aa9364;background:#83928a;color:#e9d9b5}.exp-atlas svg{display:block;width:100%;height:100%}.exp-atlas .atlas-stop{cursor:pointer}.exp-atlas .atlas-stop:focus{outline:none}.exp-atlas .atlas-stop:focus circle{stroke:#fff;stroke-width:5}.exp-atlas .atlas-caption{position:absolute;left:18px;bottom:12px;padding:8px 12px;background:#182e30e8;border:1px solid #b09a69;font:12px Georgia;color:#ead9b4;letter-spacing:1px}.exp-atlas .atlas-current{animation:atlas-pulse 2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes atlas-pulse{50%{opacity:.45}}@media(prefers-reduced-motion:reduce){.exp-atlas .atlas-current{animation:none}}`;
let seed=124,rand=()=>((seed=seed*16807%2147483647)/2147483647),terrain='';
for(let i=0;i<115;i++){
let x=60+rand()*900,y=55+rand()*380;
terrain+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+(12+rand()*47)+'" ry="'+(10+rand()*19)+'" fill="'+(y<150?'#668065':y<288?'#c09356':'#849563')+'" opacity=".22"/>';
for(let j=0;j<9;j++){terrain+='<path transform="translate('+(x+rand()*48)+' '+(y+rand()*23)+') scale('+(rand()*.55+.35)+')" d="M0 0l5-12 5 12h-4v4h-2v-4Z" fill="#344f40" opacity=".68"/>'}}
for(const [x,y,dx,dy] of [[131,115,3,4],[276,302,1,6],[492,170,6,-1],[665,214,6,-1],[740,145,6,1],[501,252,3,4]])for(let i=0;i<19;i++)terrain+='<g transform="translate('+(x+i*dx+rand()*14)+' '+(y+i*dy+rand()*18)+')"><path d="M-10 4L0-13 12 4 0 0Z" fill="#7e725b" stroke="#564f41"/><path d="M-6-3L0-13 6-5 0-7Z" fill="#f2e5c5"/></g>';
function render(stage=0,previous=null,route=stops,offset=0){
 stage=Math.max(0,Math.min(7,Number(stage)||0));

 const routes=route.slice(1).map((p,i)=>{const a=route[i];return `<path d="M${a[1]} ${a[2]}Q${(a[1]+p[1])/2} ${Math.min(a[2],p[2])-48} ${p[1]} ${p[2]}" fill="none" stroke="${i<stage?'#a44736':'#344e4e'}" opacity="${i<stage?'.95':'.4'}" stroke-width="2.5" stroke-dasharray="6 5"/>`;}).join('');
 const nodes=route.map((p,i)=>`<g class="atlas-stop" role="button" tabindex="0" data-stage="${i}" aria-label="Stage ${offset+i+1}: ${p[0]}" transform="translate(${p[1]} ${p[2]})"><circle r="${i===stage?15:9}" fill="${i<=stage?'#a44736':'#405454'}" stroke="#f0dfb8" stroke-width="2"/>${i===stage?'<circle class="atlas-current" r="22" fill="none" stroke="#9b3d2d" stroke-width="3"/>':''}<text y="4" text-anchor="middle" fill="#fff1cf" font-family="Georgia" font-size="11">${i<stage?'✓':offset+i+1}</text><text y="${i===stage?38:27}" text-anchor="middle" fill="#203736" stroke="#deceb0" stroke-width="3" paint-order="stroke" font-family="Georgia" font-size="14">${p[0]}</text></g>`).join('');
 let hop='';if(previous!=null&&previous!==stage&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){const a=route[Math.min(7,Math.max(0,previous))],b=route[stage];hop=`<circle r="6" fill="#fff4ce" stroke="#a44736" stroke-width="3"><animateMotion dur="1.4s" fill="freeze" path="M${a[1]} ${a[2]}Q${(a[1]+b[1])/2} ${Math.min(a[2],b[2])-48} ${b[1]} ${b[2]}"/></circle>`;}
 return `<div class="exp-atlas"><svg viewBox="0 0 1000 500" aria-label="Expedition world route"><defs><clipPath id="atlas-land"><path d="${land}"/></clipPath><pattern id="atlas-grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#334c48" stroke-width=".6" opacity=".25"/></pattern><filter id="atlas-ink"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" seed="7"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".16"/></feComponentTransfer><feBlend in="SourceGraphic" mode="multiply"/></filter></defs><g filter="url(#atlas-ink)"><rect width="1000" height="500" fill="#789a9c"/><path d="${land}" fill="none" stroke="#e1d8ad" opacity=".27" stroke-width="11"/><path d="${land}" fill="none" stroke="#dfe7cb" opacity=".5" stroke-width="5"/><path d="${land}" fill="#d7c8a4" stroke="#455d54" stroke-width="2"/><g clip-path="url(#atlas-land)" opacity=".87">${terrain}</g><rect width="1000" height="500" fill="url(#atlas-grid)"/><g fill="#385454" opacity=".65" font-family="Georgia" font-style="italic" font-size="17" letter-spacing="3"><text x="360" y="290">Atlantic</text><text x="75" y="345">Pacific</text><text x="640" y="370">Indian Ocean</text></g><g transform="translate(93 413)" stroke="#324d49" fill="none"><circle r="38"/><circle r="33"/><path d="M0-49L7-7 44 0 7 7 0 49 -7 7 -44 0 -7-7Z" fill="#e1cf9e"/><path d="M0-49V49M-44 0H44"/><text y="-53" text-anchor="middle">N</text></g>${routes}${nodes}${hop}<rect x="8" y="8" width="984" height="484" fill="none" stroke="#455d54" stroke-width="1"/></g></svg><span class="atlas-caption">ALPINE · ${String(offset+stage+1).padStart(2,'0')} · ${route[stage][0]}</span></div>`;
}
function regional(stage,previous,variant=0,stages=[],offset=0){
 const route=stages.length?stages.map(({destination:d},n)=>d?[String(d.name).replace(/[<>&"]/g,""),stops[d.region][1]+d.dx,stops[d.region][2]+d.dy]:stops[n]):stops;
 const i=Math.max(0,Math.min(7,stage)),[name,x,y]=route[i];
 const w=[345,290,314,365,300][variant],h=w*.56;
 let seed=313+i+offset,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const coast=land.split('M').slice(1).map(seg=>{
   const pts=seg.match(/\d+ \d+/g).map(p=>p.split(' ').map(Number));
   return 'M'+pts.map(([a,b],j)=>{
     const [c,d]=pts[(j+1)%pts.length],n=Math.ceil(Math.hypot(c-a,d-b)/1.3);
     return Array.from({length:n},(_,k)=>[a+(c-a)*k/n+rand()*2-1,b+(d-b)*k/n+rand()*2-1].map(v=>v.toFixed(1)).join(' ')).join(' ');
   }).join(' ')+'Z';
 }).join(' ');
 const inks=[['#81a3a2','#e4d6ae','#597966'],['#b6c9cd','#f3e7c9','#567377'],['#719491','#ebcc94','#987247'],['#d1b786','#f1deb5','#967b55'],['#658797','#ced6bd','#457266']][variant];
 let layer='';
 for(let j=0;j<36;j++){
   const a=x+w*(rand()-.5),b=y+h*(rand()-.5);
   layer+='<g transform="translate('+a+' '+b+') rotate('+Math.round(rand()*170)+')" fill="none" stroke="'+inks[2]+'" opacity=".28" stroke-width=".32">';
   for(let k=1;k<7;k++)layer+='<path transform="scale('+(k*.22)+')" d="M-18 0Q-21-13-4-9T20-4Q27 10 3 9T-18 0Z"/>';
   layer+='</g>';
 }
 const ridges=[[213,225,70,83],[140,126,50,75],[304,367,83,88],[532,176,39,-6],[496,225,39,-14],[704,222,74,12],[870,203,25,-70],[843,383,38,77]];
 for(const [a,b,r,angle] of ridges){
   if(Math.abs(a-x)>w*.66||Math.abs(b-y)>h*.8)continue;
   for(let j=-r;j<r;j+=5){
     const t=angle*Math.PI/180;
     layer+='<g transform="translate('+(a+j*Math.cos(t)+rand()*9)+' '+(b+j*Math.sin(t)+rand()*7)+') scale('+(rand()*.6+.43)+')"><path d="M-9 4L0-10 9 4 2 2-2 4Z" fill="#a08b68" stroke="#584e42" stroke-width=".6"/><path d="M0-10L-9 4-2 2Z" fill="#685f4d"/><path d="M0-10L-4-4-1-5 1-3 4-4Z" fill="#fff0cc"/></g>';
   }
 }
 const labels=[['Gulf of Mexico','Yucatán','Havano'],['Mackenzie','Hudson Bay','Labrador'],['Atacama','Pampas','Patagonia'],['Danube','Transylvania','Black Sea'],['Atlas','Sahara','Nile'],['Pamir','Tarim Basin','Kunlun'],['Hokkaido','Honshu','Kyushu'],['Coral Sea','Tasman Sea','New Zealand']][stages[i]?.destination?.region??i];
 const details=labels.map((t,j)=>'<text x="'+(x+[-.29,.22,.15][j]*w)+'" y="'+(y+[-.18,-.22,.38][j]*h)+'" font-size="5.4" letter-spacing=".7" text-anchor="middle" fill="#233937" stroke="#e9d8b2" stroke-width="1.1" paint-order="stroke" font-style="italic">'+t+'</text>').join('');
 const left=x-w*.5,top=y-h*.5;
 const compass='<g transform="translate('+(left+23)+' '+(top+h-24)+') scale(.32)" fill="none" stroke="#344640" stroke-width="2"><circle r="37"/><circle r="31"/><path d="M0-49L7-7 44 0 7 7 0 49 -7 7 -44 0 -7-7Z" fill="#f0dfb6"/><path d="M0-48V48M-44 0H44"/><text y="-52" text-anchor="middle">N</text></g>';
 return render(i,previous,route,offset).replace('viewBox="0 0 1000 500"','preserveAspectRatio="none" viewBox="'+[left,top,w,h].join(' ')+'"').replaceAll(land,()=>coast).replace('fill="#789a9c"','fill="'+inks[0]+'"').replace('fill="#d7c8a4"','fill="'+inks[1]+'"').replace('<g filter="url(#atlas-ink)">','<g>').replace('opacity=".87">','opacity=".87">'+layer).replace(/<g fill="#385454".*?<\/g>/,details).replace(/<g transform="translate\(93 413\)".*?<\/g>/,compass).replace(/<g class="atlas-stop".*?<\/g>/g,m=>m.includes('data-stage="'+i+'"')?m.replace('translate('+x+' '+y+')"','translate('+x+' '+y+') scale(.55)"'):'').replaceAll('stroke-width="3" stroke-dasharray','stroke-width="1.2" stroke-dasharray');
}

window.ExpeditionAtlas={render,regional,style,stops};
})();
