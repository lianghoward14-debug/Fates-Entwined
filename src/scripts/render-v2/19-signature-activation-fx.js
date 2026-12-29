(function(){'use strict';if(window.FateSignatureActivationFx)return;
const studies={
'whisper17':['whisper17','Shizuku','Concrete Roads','Moonlit River','approved','#7ce0d3',2000],
'134':['134','Meromero (choyo)','Gatcha!','Capsule draw','capsule','#efacb4',2000],
'138':['138','Mikanchan Guntai (choyo)','Poking Attack!','Pecking attack','peck','#fbe486',2000],
'137':['137','Sorcerer of Curses (Sasabiki)','Time Stop','Stopped clock','stopClock','#e88479',2000],
'136':['136','Onana Fua (choyo)',"The School's Flower Bed",'Petal Shower','petals','#ffb9d2',2000],
'131':['131','Sandoman (choyo)','Lightning Charge','Three charged cards','lightning','#b0d5e8',2000],
'132':['132','Chef Tanaka (Sasabiki)','Magic Steak','A fresh start','steak','#efbd86',2000],

'123':['123','Kotoha and Beast (choyo)','Yokai’s Judgement','Moonbound Judgement','approved','#b2e5e7',2000],
'128':['128','Custard (choyo)','Pampered Kitty','A cat takes flight','custard','#f0c4d0',2000],
'04':['04','Zoe','INTJ Stare','The Unblinking Gaze','approved','#c4a5f0',2000],
'17':['17','Carolyn','Entropic Chaos','Atomic Uncertainty','approved','#bdd886',2000],
'108':['108','Sofia','Childlike Whimsy','A World in Bloom','approved','#c7a8ed',2000],
'109':['109','Don Julio','An Oligarch’s Gamble','Three from the Cup','approved','#8dbbdf',2000],
'110':['110','Sebastian','Fishmonger','The Big Catch','approved','#8bd2cf',2000],
'107':['107','Anne Stone (Revolutionary)','Strategy of a Revolution','Knight’s Gambit','approved','#99d5ba',2000],
'104':['104','Rivera (Revolutionary)','A Brighter Future','Palms of Caribbea — sea breeze','approved','#8fc9dd',2000],
'105':['105','Jorge Alvarez (Revolutionary)','A Caribbea for All','Rise Together — single resolve','approved','#d4b47b',2000],
'106':['106','Jose Garcia','The Long Game','Sands of patience','approved','#baa7d9',2000],

'101':['101','Jorge Alvarez (El Hombre Piña)','El Viaje Del Hombre Piña','Pineapple sunrise','approved','#b7dfa7',2000],
'102':['102','Anne Stone (Anarchist)','The Black Rose','Old-fashioned bomb','approved','#d393a7',2000],
'103':['103','Santiago Alvarez (General)','Sangre Por Victoria','Blood on the blade','approved','#ee847c',2000],
"bh15":["bh15","Hsei-Ling","The Chinese MacArthur","Cardinal convergence","approved","#a8c9b4",2000],
"bh03":["bh03","Ali, The Indomitable","He, Who is Unyielding","Unbreakable — three arrow strikes","ali_unbreakable","#b7cdd5",2000],
"77":["77","Duncan Heyward","A Hundred Lives of Men","Canyon river","approved","#cbb6a3",2000],
"100":["100","Felicyta and Květka (Youth)","Wintertide","Snowfall in the mountain pines","approved","#add7e6",2000],
"bh18":["bh18","Jimmy (Post-Cynthia Hug)","The Genesis of all Inceldom","Rage","approved","#f0a083",2000],
'bh17':['bh17','Jakob Eltzholtz','Crushing Momentum','The battering ram strikes','approved','#bfaddf',2000],
"15":["15","Zsofia Szocs","Blue Danube Waltz","The embroidered rosette blooms","approved","#daa6ba",2000],
"34":["34","Rozsi Szocs","Hungarian Dance","The Hungarian dancing silhouettes","approved","#d88b94",2000],
"55":["55","Bobby Jones","Cosmic Convergence","The four-arm spiral galaxy","approved","#a5bde9",2000],
"85":["85","Felicyta Janowicz (Specters)","A Specter’s Lament","Three ghosts rise","approved","#b0d6dc",2000],
"36":["36","Marie L’amboure","Deterrance","Three shields lock together","approved","#afc7be",2000],
"bh02":["bh02","Joie","Thousand Reel Stare","Instagram comes into focus","approved","#dc9bbb",2000],
"bh08":["bh08","Maja Kaminska (University)","Mischievous Activities","The smirk breaks into laughter","approved","#e2b68d",2000],
"57":["57","Jeremiah Jones","ALPINE, The Future","The alpine clockwork","approved","#b5c0e3",2000],
"12":["12","Makenna","Robo en la Noche","The winged military insignia","approved","#b3c59d",2000],
"23":["23","Cathy","Cardigan Onslaught","The geometric fan unfolds","approved","#d9aac9",2000],
"41":["41","Jimmy","A True Incel’s Wrath","The fractured reflection","approved","#d393a7",2000],
"89":["89","Zsofia Szocs (Youth)","Terrible Twins: Diva","The frost-set tiara","approved","#d1b0e4",2000],
"35":["35","Alexander the Magnificient","Hellenic Glory","The shield and growing laurels","approved","#e2af79",2000],
"88":["88","Rozsi Szocs (Youth)","Terrible Twins: Toy Sword","A Carpathian winter tale","approved","#a9c8e9",2000],
"11":["11","Anne Stone","Coordination","Three treaties fall into place","approved","#99d5d0",2000],
"46":["46","Phil","The Monarchist Manifesto","The crowned empire rises","approved","#c0a5e4",2000],
"10":["10","Post-Modernist Dylan","Esoteric Annihilation","Six fragments collapse","approved","#c99ae9",2000],
"19":["19","Květka Svoboda","The Vltava’s Story","The bridge over the Vltava","approved","#a0d5bc",2000],
"bh12":["bh12","Louis LeJeune","The Flower King","The seven-petal coronation","approved","#b5d790",2000],
 "01":["01","Felicyta Janowicz","The White Eagle","The eagle claims the crown","approved","#fff0ef",2000],
 "bh07":["bh07","Agent-K","Overclock","The core goes live","approved","#b5c8f2",2000],
 "bh11":["bh11","Felicyta Janowicz (University)","Superior Marks","The sealed accord","approved","#f3e7e4",2000],
 "45":["45","Chingachlook","The Last Mohican","Sunset over the mountains","approved","#c6baaa",2000],
 "02":["02","Anicka Konvicka","The Starlit Path","The starlit orbit","approved","#a9d8f4",2000],
 "86":["86","Boleslaw Kopewicz","A Bombastic Character","Cascading fireworks","approved","#eab2ec",2000],
 "bh04":["bh04","Anicka Konvicka (Selva Island)","The Destruction of Paradise","Eye of the maelstrom","approved","#8fd9ed",2000],
 "bh20":["bh20","Makenna (Bird Cult)","Thousand Year Bird Cult","Three birds in flight","approved","#acd9ed",2000],
 "bh19":["bh19","Abed","High-T","Double charge","approved","#b9dfa1",2000],
 "bh01":["bh01","Anicka Konvicka (Voyager)","Brave Horizons","A voyage at sunrise","approved","#a4dede",2000],
 "14":["14","Alondra Hopkins","Clear the perimeter","Spear impact","approved","#eea697",2000],
 "bh09":["bh09","Alondra Hopkins (Mercenary)","The Child of War","Spear orbit","approved","#eea697",2000],
 "66":["66","Mark Menz","Beyond Drawings","The seal of allegiance","approved","#beb5ef",2000],
 "87":["87","Květka Svoboda (Ukulele)","A Noble Effort at a Ballad","The written melody","approved","#c7dfa1",2000],
 "67":["67","Mr. Secules","You Just Said Nothing","You just said nothing","approved","#efa899",2000],
 "bh21":["bh21","Oktai","The Vast Taklamakan","The high desert sun","approved","#e9b77a",2000],
 "38":["38","Jake","I'm Fat","The perfect stack","approved","#edbd82",2000],
 "bh22":["bh22","Jaime","A Moonlit Shore","The healing crescent","approved","#a1d7ee",2000],
 "56":["56","Lydia","Berknomaly!?@#","Sever the spell","approved","#ef6571",2000],
 "bh05":["bh05","Taylor","The Art of Mimicry","The unfolding double","approved","#b6a9ec",2000],
 "bh13":["bh13","Hugh Roberts","Smart Investments","The gilded portfolio","approved","#b7dfa7",2000],
 "13":["13","Johnathan Kirby","The Christmas Day Charter","Signed Christmas Charter","approved","#ecd09a",2000],
 "bh10":["bh10","Francisek","Chauffeur","A passenger from the catalog","approved","#b4dddf",2000],
 "bh14":["bh14","Chloe Kirk","Charter of the United Nations","One declaration, many cards","approved","#a3c8f4",2000],
 "07":["07","Maja Kaminska","Oblique Order","Tank advance","approved","#b6d9de",2000],
 "82":["82","Felicyta Janowicz (Youth)","A Quaint Polish Village","Winter in glass","approved","#a6dfff",2000],
 "bh06":["bh06","Achille Laurent","Adaptive Tactics","Three adaptive tokens","approved","#a9c9ef",2000],
 "bh16":["bh16","Li-Hua (Battle-Ready)","Storm of Ten Thousand Blades","Blade-driven tearing sweeps","approved","#82cfff",2000],
 "21":["21","Henry Dong","The Last Revolution","Break the chain","approved","#ee847c",2000],
 "29":["29","Dylan Kirby","Leader of the Free World","Wings of the free world","approved","#89bfff",2000],
 "30":["30","Santiago","El Matador del Mares","The piercing tide","approved","#fa8e83",2000],
 "84":["84","Květka Svoboda (Youth)","Flower Picking","Winter butterfly garden","approved","#c6e9a0",2000],
 "99":["99","Rozsi and Zsofia (Youth)","The Blame Game","The accusation scales","approved","#d4acfa",2000],
 '08':['08','Lina','Autistic Femcel Rizz','Reality Aperture','glitch','#c5a1ff',2000],
 '43':['43','Mark Kemper','Elephant Movie 2',"An impossible elephant",'approved','#f1c68d',2000],
 '51':['51','Rivera','Jorge’s Right Hand Man',"The binding promise",'approved','#7ed6c0',2000],
 '81':['81','Wojciech','Pierogi Barrage',"Fold, crimp, scatter",'approved','#f3cc8b',2000],
 '83':['83','Sebastyen Janowicz','Visegrad',"Pillars of Visegrad",'approved','#e4a3aa',2000],
 '90':['90','Wojciech (Fisherman)','Catch of the Day',"The constellation net",'approved','#80d9d4',2000],
 '03':['03','Howard','Moffitt Inspiration','Tactical Bloom','tactical','#e9c875',2000],
 '06':['06','Jorge Alvarez','The West Caribbea Trading Company','Mariner’s Compass','compass','#7fe2d5',2000],
 '22':['22','Isaac Perez','Down for the Count','Excited nucleus','approved','#77b8ff',2000],
 '27':['27','Kazumi','Fables of the Old Age','The Living Storybook','book','#eac989',2000],
 '40':['40','Christopher Erbs','Hard Times, Strong Men','Tempered Resolve','anvil','#f1a879',2000],
 '48':['48','Cosmic GF','The Kitchen at the End of Time','Galactic Breakfast','cosmic','#bc9bf2',2000],
 '124':['124','Pony in a Shell (choyo)','Farmhouse Fun','Shell Cap Lifts','approved','#e8d990',2000],
 '121':['121','Seventh Magician (choyo)','Blazing Inferno','Eight Ember Ignition Seal','approved','#f4a46b',2000],
 '122':['122','Sharia Ellie (Sasabiki)','Call of the Haunted','Single Spirit Ritual Seal','approved','#c5d8f5',2000],
 '125':['125','The Detective (choyo)','Investigation','Four Documents','approved','#dbca92',2000],
 '126':['126','Cipher (choyo)','Flaming Lightning Storm','Split Flamebolt Seal','approved','#e78763',2000],
 '127':['127','Titan Ex (choyo)','Recalibration','Clock Rewinds','approved','#91d2dc',2000],
 '130':['130','Nytress (Sasabiki)','Elemental Mastery','Sunward Seal','approved','#d9b881',2000]
};
const cardPalettes={"13":["#edb052","#ffdf9b"],"14":["#d68c9d","#ead1c0"],"17":["#b9d675","#f3e8b8"],"21":["#db6871","#ead4bb"],"22":["#e4c659","#a7d9f1"],"29":["#8cacd2","#ecbfc3"],"30":["#cedee4","#e5a48f"],"38":["#ed9e60","#eccc8e"],"39":["#dbc477","#92cbbd"],"40":["#bfc575","#e6a367"],"43":["#81b5df","#d2e6f5"],"45":["#d7b196","#edbe7d"],"48":["#ae99dc","#a2d2e6"],"51":["#88d19d","#d8edac"],"56":["#719ce8","#eed075"],"66":["#cbd170","#eece9c"],"67":["#b89de2","#d7e4fc"],"81":["#b5cd8a","#efd4a1"],"82":["#8bb8df","#e1efff"],"83":["#a8c878","#dfddb0"],"87":["#cf9dcd","#e8c58e"],"90":["#78acd1","#bae0db"],"99":["#e1a581","#f0d29e"],"01":["#fff1ee","#e25b65"],"bh11":["#f2ede8","#c74858"],"bh07":["#b4c4f0","#80d2db"],"02":["#77d6e3","#d9f1f2"],"03":["#e1ac56","#e7d1b3"],"04":["#b594ed","#e5c9ff"],"07":["#799feb","#d3e3f6"],"08":["#edce61","#a9d3f0"],"bh04":["#8faec9","#dcb184"],"bh05":["#d296ad","#e0bea5"],"bh06":["#8faeee","#dca6a2"],"bh09":["#b8d48e","#e6d9a6"],"bh10":["#8abea1","#ccd4b1"],"bh13":["#d2ad7a","#eed6a3"],"bh14":["#8caaeb","#bddff1"],"bh16":["#82cfff","#b2bff5"],"bh20":["#c2dbea","#e8ce9e"],"bh22":["#b8a1ec","#92cde9"]};
function drawVictoryParade(c,t){
c.save();c.translate(350,215);c.scale(1.24,1.24);
let R='#ff5747',G='#ffda86',D='#321824',B='#af1827',P=Math.PI,S=Math.sin,C=Math.cos,E=(x,d=.22)=>1-(1-Math.min(1,Math.max(0,(t-x)/d)))**3;
c.globalAlpha=E(0,.16)*(1-E(.91,.1));c.lineJoin=c.lineCap='round';
function at(x,y,r,s,f){if(s<=0)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()}
function path(p,k=G,f='',w=1.4,b=5){let h=new Path2D(p);c.shadowBlur=b*2;c.shadowColor=k;c.lineWidth=w;if(f){c.fillStyle=f;c.fill(h)}c.strokeStyle=k;c.stroke(h)}
function star(x,y,r){at(x,y,0,r/50,()=>path(Array.from({length:10},(_,i)=>(i?'L':'M')+S(i*P/5)*(i%2?21:50)+' '+(-C(i*P/5)*(i%2?21:50))).join(' ')+'Z',G,B,2))}
function emblem(x,y,s){at(x,y,0,s,()=>{path('M-49 59L-32 33Q-20 44 -12 36Q51 64 46 -9Q43 -36 12 -62Q87 -24 59 31Q33 78 -23 52L-40 67Z',G,G,1);path('M-50 -17L-17 -49L7 -46L-10 -28L51 34L41 45L-20 -17L-37 0Z',G,G,1)})}
function burst(x,y,u){if(!u||u===1)return;for(let j=0;j<36;j++)at(x,y,j*2.4,1,()=>{let z=u*(50+107*(j%9)/9);path('M'+z+' 0h'+(22*(1-u)),j%2?G:R,'',2*(1-u))})}
let u=E(.28,.48);
function mirror(d,f){c.save();c.scale(d,1);f();c.restore()}
function medal(y,s){at(0,y,0,s,()=>{star(0,0,92);emblem(0,-2,.49)})}

function dim(a,f){c.save();c.globalAlpha*=a;f();c.restore()}
const y=-37;
 at(0,y,0,E(.025,.48),()=>{
 for(let j=0;j<32;j++)at(0,0,j*P/16+.08*S(t*6),1,()=>dim(.6,()=>path('M-3 -65L0 -'+(j%2?110:91)+'L3 -65Z',R,'#8f1e23',1,1)))
 })
for(let d of [-1,1])mirror(d,()=>{for(let j=1;j>=0;j--)at(79+j*43,85,.13+j*.215,E(.03+j*.075,.37),()=>{
path('M0 10V-201',G,'',2,2);path('M0 -212L4 -201L0 -197L-4 -201Z',G,G,1,1)
let ph=t*15-j*1.7+d*.25,W=85,ny=x=>-186+9*S(x*.084-ph)*x/W-9*S(x*.047)+x*.1
function edge(y,back=false){return Array.from({length:35},(_,i)=>{let x=2+(back?34-i:i)*W/34;return (i||back?'L':'M')+x+' '+(ny(x)+y)}).join(' ')}
let fill=c.createLinearGradient(0,0,W+2,0)
for(let i=0;i<=32;i++){let l=35+11*S(i*.23-ph)+4*S(i*.48-ph);fill.addColorStop(i/32,'hsl(354,85%,'+l+'%)')}
path(edge(0)+edge(68,true)+'Z','#ff8363',fill,1.4,1)
for(let y of [5,63])path(edge(y),G,'',1.2,1)
star(34,ny(34)+33,15);path('M3 -186v68',G,'',1,1)
})})
medal(-37,E(.14,.36));burst(0,-37,E(.39,.36))
for(let i=-5;i<=5;i++){let v=E(.2+.04*Math.abs(i),.44),w=S(t*32+i*.12)*.53*(1-E(.62,.18));at(i*41,85+24*(1-v)+3*Math.abs(w),0,v,()=>{
for(let d of [-1,1])at(0,6,w*d,1,()=>path('M'+(d*5)+' 0v29h6',G,'',4,2))
path('M-12 9L-9 -20L0 -25L10 -20L13 9Z',R,D);path('M-9 -17L8 2M-10 0H11M-8 -34H9L6 -24H-6Z',G,D);path('M-9 -35L-11 -40H11L8 -35Z',R,B);path('M11 4L18 -54M16 -33L20 -35M-8 -15L5 -7L15 -15',G,'',2);star(0,-38,3)
})}
c.restore();
}

let ascensionSamples;
function renderAscension(){
 // Seeded swell, brass and bells. The medal lands at 39% of the three-second cut.
 const R=48000,N=3*R,T=2*Math.PI;
let a=new Float32Array(N),seed=47,rand=()=>((seed=seed*16807%2147483647)/1073741824-1)
function ring(s,f,v,d,attack,type){let ph=0;for(let i=Math.round(s*R);i<N;i++){let t=i/R-s;if(t<0)continue;let env=(1-Math.exp(-t/attack))*Math.exp(-t/d),w=1+.002*Math.sin(t*28+f)-.018*Math.exp(-t*27);ph+=T*f*w/R;let y=Math.sin(ph);if(type===1)y+=.59*Math.sin(2*ph)+.38*Math.sin(3*ph)+.24*Math.sin(4*ph)+.12*Math.sin(5*ph);if(type===2)y+=.35*Math.sin(ph*2.72)*Math.exp(-4*t)+.19*Math.sin(ph*4.06)*Math.exp(-6*t);a[i]+=env*v*y}}
let l=0,h=0;for(let i=0;i<N;i++){let t=i/R,u=Math.min(1,t/1.17);l+=(rand()-l)*(.018+.28*u);h+=(l-h)*.03;a[i]+=(l-h)*(.56*u**3*Math.exp(-3*Math.max(0,t-1.17))+.16*Math.exp(-7*Math.abs(t-1.17)))}
for(let j=0;j<12;j++){let f=[146.83,220,293.66,370,440,587.33][j%6]*(1+rand()*.004);ring(1.17+rand()*.012,f,.17,1.08,.12,0)}
for(let j=0;j<14;j++)ring(j*.063,[110,164.81,220,329.63][j%4]*(1+rand()*.013),.15,.68,.32,1)
for(let f of [587.33,880,1174.66])ring(1.17,f,.12,.69,.006,2)
ring(1.17,73.415,.49,.58,.028,0)
for(let j=0;j<14;j++){let z=Math.floor(R*(.03+.22*(rand()+1)/2));for(let i=N-1;i>=z;i--)a[i]+=.064*a[i-z]}
 let peak=0;
 for(const x of a)peak=Math.max(peak,Math.abs(x));
 for(let i=0;i<N;i++){
   a[i]=Math.round(32000*Math.tanh(1.65*a[i]/peak)*Math.min(1,(N-i)/17000))/32768;
 }
 return a;
}
if(typeof requestIdleCallback==='function')requestIdleCallback(()=>{ascensionSamples??=renderAscension()});
function playVictoryParade(ms){
 if(typeof getAudioCtx!=='function'||typeof getSfxBus!=='function')return;
 const ac=getAudioCtx();
 ascensionSamples??=renderAscension();
 const buffer=ac.createBuffer(1,ascensionSamples.length,48000);
 buffer.copyToChannel(ascensionSamples,0);
 const src=ac.createBufferSource(),gain=ac.createGain();
 src.playbackRate.value=3000/ms;
 gain.gain.value=.42*(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:.8);
 src.buffer=buffer;
 src.connect(gain);
 gain.connect(getSfxBus(ac).input);
 src.onended=()=>{src.disconnect();gain.disconnect()};
 src.start();
 return {stop(){src.stop()},finish(){}};
}

function drawMoonlitRiver(ctx,t){
const q=ctx,P=Math.PI,S=Math.sin,C=Math.cos,cl=x=>Math.max(0,Math.min(1,x)),e=x=>1-(1-cl(x))**3,a=(s,d)=>e((t-s)/d),gold='#ffda87',blue='#85e0ee',w='#fff4cf',rose='#ffae89';
q.save();q.translate(350,198);q.lineCap=q.lineJoin='round';q.shadowBlur=6;
function pen(color,b=2){q.lineWidth=b;q.shadowColor=q.strokeStyle=color}
function path(points,k=gold,b=2){pen(k,b);q.beginPath();points.forEach(([x,y],j)=>j?q.lineTo(x,y):q.moveTo(x,y));q.stroke()}
function ring(x,y,r,k=gold,z=1,b=2){pen(k,b);q.beginPath();q.arc(x,y,r,-P/2,-P/2+2*P*z);q.stroke()}
function box(x,y,u,v,k=gold,r=3){pen(k);q.beginPath();q.roundRect(x,y,u,v,r);q.stroke()}
function at(x,y,r,s,f){q.save();q.translate(x,y);q.rotate(r);q.scale(s,s);f();q.restore()}
function star(x,y,r,k=w){if(r<=0)return;path(Array.from({length:9},(_,j)=>[x+S(j*P/4)*r*(j%2?.26:1),y+C(j*P/4)*r*(j%2?.26:1)]),k,1.6)}
q.globalAlpha=a(0,.21)*(1-a(1.8,.25));

let p=cl(t/2),v=cl((t-.09)/1.76),night='#101f32',sky='#7ce0d3',warm='#ffcd87';
const y0=37;
q.save();q.beginPath();q.roundRect(-307,-171,614,334,25);q.clip();
const moonX=-6;
ring(moonX,-85,72,rose,a(.02,.45),2.4);
for(let j=0;j<18;j++){let x=285*S(j*131),y=-155+42*(1+C(j*57));star(x,y,(j%4?1.6:5)*a(.02*j,.35)*(.75+.25*C(j+t*6)),w)}
function building(x,width,height,j,far){
 let y=145-height*a(.025+Math.abs(x)*.00053,.48),l=x-width/2,r=x+width/2;
 q.save();q.shadowBlur=0;q.fillStyle=far?'#13293d':night;q.fillRect(l,y,width,151-y);
 const col=far?'#42657a':sky;
 path([[l,140],[l,y],[r,y],[r,140]],col,far?1:1.7);
 if(!far){
 if(j%2===0){box(l+6,y-8,width*.5,8,col,1);path([[l+12,y-8],[l+12,y-22]],col,1.2);star(l+12,y-23,2.7,rose)}
 let count=Math.floor(width/14);
 for(let m=0;m<18;m++){let yy=y+11+m*13;if(yy>134)break;
 for(let k=0;k<count;k++){
 let xx=l+7+k*(width-7)/count;
 if(S(k*6.95+m*47+j*7)>.18)path([[xx,yy],[xx+5,yy]],m%3?warm:w,2.3);
 else path([[xx,yy],[xx+4,yy]],'#35516a',1.5)
 }}
 }q.restore()
}
for(let j=0;j<15;j++)building(-320+j*47+9*p,45,145+49*S(j*2.2+2),j,true);
const heights=[171,236,193,155,110,83,113,166,207,246,181];
for(let j=0;j<11;j++)building(-296+59*j+17*(p-.5),48,heights[j],j,false);
{
 for(let j=0;j<17;j++){let x=-320+40*j,y=124+11*C(j*.8);path([[x-21,147],[x-21,y],[x,y-16],[x+21,y],[x+21,147]],sky,1.6)}
}
q.save();q.translate(0,y0);
for(let x of [-218,-80,80,218]){
 q.fillStyle=night;q.fillRect(x-9,10,18,135);path([[x-9,145],[x-9,31],[x-25,11],[x+25,11],[x+9,31],[x+9,145]],sky,2)
}
q.fillStyle=night;q.fillRect(-330,-1,660,13);path([[-330,0],[330,0]],warm,2.4);path([[-330,10],[330,10]],sky,2);
const dir=-1;
q.scale(dir,1);
for(let j=0;j<4;j++){
 const x=-390+v*1170-j*129;
 at(x,-6,0,1,()=>{
 q.fillStyle='#0a1929';q.beginPath();q.roundRect(-63,-49,126,49,[6,j===0?22:6,5,5]);q.fill();pen(warm,2.2);q.stroke();
 for(let k=0;k<6;k++){let l=-55+k*19;box(l,-40,13,19,sky,2);if(k%3===1){q.fillStyle='#ebc17e55';q.fillRect(l+2,-38,9,15)}}
 path([[-61,-11],[60,-11]],rose,2.5);if(!j){star(60,-15,6,w);q.fillStyle='#ffe2a92b';q.beginPath();q.moveTo(62,-15);q.lineTo(190,-48);q.lineTo(190,-3);q.fill()}
 })
}
q.restore();
{q.fillStyle='#0b192b';q.fillRect(-307,137,614,31);for(let j=0;j<28;j++){let x=276*S(18*j),y=141+j%5*5;path([[x,y],[x+13+7*S(t*6+j),y]],j%3?sky:warm,1.1)}}
q.restore();
q.restore();
}
function mount(overlay,card,options){const id=String(card?.id||''),study=studies[id];if(!study||options?.perfLite)return null;
try{if(document.documentElement.classList.contains('fate-reduced-motion')||localStorage.getItem('fateReducedMotion')==='1'||matchMedia?.('(prefers-reduced-motion: reduce)').matches)return null;}catch(e){}
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)return null;
const mobile=window.FateMobileInput?.isTouchLayout?.();
if(mobile){
  // These cuts can stroke hundreds of paths per frame. Keep the authored
  // color passes, but skip the native blur pass on this context alone.
  Object.defineProperty(ctx,'shadowBlur',{get(){return 0},set(){}});
}
 canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none';
const previous=[...overlay.childNodes];overlay.replaceChildren(canvas);overlay.dataset.signatureActivation=id;
overlay.style.background='transparent';
const cutMs=Number(options?.duration)||(window.FateCutTiming?.ms||2000);let raf=0,disposed=false,started=false,start=0,signatureSound=null;
 // Keep the original 700-unit stage centered inside horizontal overscan.
 const side=96,stageWidth=700+2*side,bleed=['56','82','86'].includes(id)?36:0;
 let fitted=false;
 function resize(){
   fitted=false;
   canvas.style.scale=canvas.style.translate='';
   // Taper only scenery that ends in a broad filled rectangle. Keep the
   // central subjects and the upper silhouette fully opaque.
   if(id==='bh22'||id==='whisper17'){
     const shore=id==='bh22';
     const edge=shore?33:34;
     canvas.style.maskImage=
       'linear-gradient(to right, transparent '+(50-edge)+'%, black 27%, black 73%, transparent '+(50+edge)+'%),'+
       (shore ? 'radial-gradient(ellipse 70% 60% at 50% 34%, black 64%, transparent 100%)'
              : 'linear-gradient(black 82.6%, rgba(0,0,0,.9) 83.45%, transparent 84%)');
     canvas.style.maskComposite='intersect';
   }else if(id==='19'){
     // Let the bridge reflection dissolve before its straight baseline.
     canvas.style.maskImage='linear-gradient(black 76%, transparent 96%)';
   }
   const vw=overlay.clientWidth||innerWidth||700,vh=overlay.clientHeight||innerHeight||430;
   const scale=Math.min(vw/stageWidth,vh/430)*(id==='27' ? .92 : 1);
   // Mobile fits a desktop-sized layout into a smaller visual viewport.
   // Budget the backing pixels, not the CSS stage or animation duration.
   const dpr=devicePixelRatio||1;
   const renderScale=mobile
     ? Math.min(scale*dpr*Math.min(1,window.visualViewport?.scale||1),
                Math.sqrt(1000000/(stageWidth*(430+2*bleed))))
     : scale*Math.min(3,dpr);
   canvas.style.width=stageWidth*scale+'px';
   canvas.style.height=(430+2*bleed)*scale+'px';
   const width=Math.ceil(stageWidth*renderScale),height=Math.ceil((430+2*bleed)*renderScale);
   if(canvas.width!==width)canvas.width=width;
   if(canvas.height!==height)canvas.height=height;
   ctx.setTransform(renderScale,0,0,renderScale,side*renderScale,bleed*renderScale);
 }
const PI=Math.PI,TAU=PI*2,clamp=x=>Math.max(0,Math.min(1,x)),seg=(t,a,b)=>clamp((t-a)/(b-a)),ease=t=>1-Math.pow(1-clamp(t),3);
let t=0,W=700,H=430;
 function line(pts,col,a=1,width=1.5,close=false,fill=false){ctx.save();ctx.strokeStyle=col;ctx.fillStyle=col;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));if(close)ctx.closePath();ctx.globalAlpha=clamp(a*.34);ctx.lineWidth=width+4;ctx.shadowColor=col;ctx.shadowBlur=7;if(fill)ctx.fill();else ctx.stroke();ctx.globalAlpha=clamp(Math.min(1,a*1.2));ctx.lineWidth=Math.max(1,width);ctx.shadowBlur=0;if(fill)ctx.fill();else ctx.stroke();ctx.restore();}
 function ring(x,y,rx,ry,col,a=1,rot=0,start=0,end=TAU){ctx.save();ctx.strokeStyle=col;ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot,start,end);ctx.globalAlpha=clamp(a*.32);ctx.lineWidth=5.5;ctx.shadowColor=col;ctx.shadowBlur=7;ctx.stroke();ctx.globalAlpha=clamp(Math.min(1,a*1.2));ctx.lineWidth=1.6;ctx.shadowBlur=0;ctx.stroke();ctx.restore();}
function glow(x,y,r,col,a){if(r<=0||a<=0)return;ctx.save();ctx.globalAlpha=clamp(a);const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.16,col+'99');g.addColorStop(1,col+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();}
function spark(x,y,r,u,col,n=36){if(u<=0||u>=1)return;for(let i=0;i<n;i++){const a=i*2.39996,rr=r*(.25+(i%7)/7)*ease(u);const xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr;line([[xx,yy],[xx-Math.cos(a)*6*(1-u),yy-Math.sin(a)*6*(1-u)]],col,Math.sin(u*PI),i%5===0?2:1);}}
function path(fn,end,col,alpha=1,width=1.5,start=0){let pts=[];for(let j=0;j<=45;j++)pts.push(fn(start+(end-start)*j/45));line(pts,col,alpha,width);}
function polygon(x,y,r,n,rot,col,a){let pts=[];for(let j=0;j<n;j++)pts.push([x+Math.cos(j*TAU/n+rot)*r,y+Math.sin(j*TAU/n+rot)*r]);line(pts,col,a,1.5,true);}
function txt(s,x,y,size,col,a=1){ctx.save();ctx.globalAlpha=clamp(a);ctx.fillStyle=col;ctx.font=size+'px Georgia';ctx.textAlign='center';ctx.fillText(s,x,y);ctx.restore();}
function frame(x,y,w,h,col,a){line([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],col,a,1.5,true);}
function draw(){const d=study,k=d[4],col=cardPalettes[id]?.[0]||d[5],gold=cardPalettes[id]?.[1]||'#efd29a',x=W/2,y=H*.50,s=Math.min(82,W*.235)*(["03","27","48"].includes(id)?1.45:id==='40'?1.65:id==='131'?1.65:1),a=ease(seg(t,0,.2))*(1-ease(seg(t,.8,1))),u=ease(seg(t,.08,.58));ctx.clearRect(-side,-bleed,stageWidth,H+2*bleed);

if(false){ring(x,y,s*.7,s*.7,col,.65);txt('ACTIVATE EFFECT',x,y+5,18,gold);return;}
if(id==='21')return drawVictoryParade(ctx,t);
if(id==='whisper17')return drawMoonlitRiver(ctx,t*2);
if(window.FateReviewedTakes?.handles(id))return window.FateReviewedTakes.draw(ctx,id,t);
if(window.FateApprovedActivationArt?.handles(id)){window.FateApprovedActivationArt.draw(ctx,id,t,W,H,options);return;}
if(k==='peck'||k==='capsule'){
 ctx.save();ctx.globalAlpha=a;
 for(let i=-2;i<=2;i++){
  const p=Math.max(0,Math.min(1,(t-.04*(i+2))*1.5)),r=s*.17;
  ctx.save();ctx.translate(x+i*r*2.2,y-s*(1-p)*2+Math.sin(p*12+i)*r*.7);
  ctx.rotate(k==='peck'?Math.sin(p*16+i)*.35:p*9);
  ctx.fillStyle=['#8ac9cd','#c5df85','#ffdc68','#eba9b3','#ede3db'][i+2];
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
  if(k==='peck'){
   ctx.fillStyle='#432d32';for(const j of [-1,1]){ctx.beginPath();ctx.arc(j*r*.38,-r*.2,r*.1,0,7);ctx.fill();}
   ctx.fillStyle='#e68b37';ctx.beginPath();ctx.moveTo(-r*.24,0);ctx.lineTo(r*.24,0);ctx.lineTo(0,r*.45);ctx.fill();
  }else{ctx.fillStyle='#fff6da';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI);ctx.fill();}
  ctx.restore();
 }
 ctx.restore();return;
}
if(k==='stopClock'){
 const radius=s*(.72+.2*u),angle=Math.min(1,t/.48)*Math.PI*2;
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=a;
 ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.fillStyle='#251325b8';
 ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();ctx.stroke();
 for(let i=0;i<12;i++){
   ctx.rotate(Math.PI/6);ctx.beginPath();ctx.moveTo(0,-radius*.94);ctx.lineTo(0,-radius*(i%3?.85:.75));ctx.stroke();
 }
 ctx.rotate(angle);ctx.beginPath();ctx.moveTo(0,-radius*.66);ctx.lineTo(0,0);ctx.lineTo(radius*.38,radius*.23);ctx.stroke();
 ctx.strokeStyle=col;ctx.lineWidth=3;
 ctx.beginPath();ctx.arc(0,0,radius*1.09,0,angle);ctx.stroke();
 if(t>.48){ctx.globalAlpha*=Math.max(0,1-(t-.48)*3);ctx.beginPath();ctx.arc(0,0,radius*(1+2*(t-.48)),0,2*Math.PI);ctx.stroke()}
 ctx.restore();return;
}
if(k==='petals'){
 const pink='#ffb9d2',gold='#ffe19b',a=seg(t,0,.1)*(1-seg(t,.83,1));
 function bloom(x,y,r,n,q,c=pink){
 if(!q)return;
 ctx.save();ctx.translate(x,y);ctx.rotate((1-q)*.48);
 for(let i=0;i<n;i++){
  ctx.rotate(TAU/n);
  const h=r*ease(q),w=h*Math.sin(PI/n)*.55;
  ring(0,-h*.62,w,h*.39,c,a);
 }
 ring(0,0,r*.2*q,r*.2*q,gold,a);glow(0,0,r*.5,gold,a*.26);ctx.restore()
}

 glow(350,215,170,pink,a*.11);
 for(let j=0;j<23;j++){
 const u=seg(t,j*.012,.65+j*.012),s=Math.sin(u*PI),x=60+585*u,y=225+94*Math.sin(6*u+j*.44)*(1-u)+47*Math.cos(j*5);
 ring(x,y,13*s,5*s,j%2?pink:gold,a*s,u*8+j)
 }
 for(let i=0;i<5;i++){const x=142+i*104,y=235+45*Math.cos(i*PI/2);bloom(x,y,i===2?63:37,7,seg(t,.11+i*.092,.38+i*.092),i%2?gold:pink)}

 return;
}
glow(x,y,s*1.9,col,a*.13);
if(['mushroom','lightning','steak','basketball','reroll','fox'].includes(k)){
 ctx.save();ctx.translate(x,y);ctx.scale(s/50,s/50);
 if(k==='mushroom'){
   path(v=>[Math.cos(PI+v*PI)*42,Math.sin(PI+v*PI)*35],u,gold,a,2);line([[-42,0],[42,0]],gold,a,2);
   line([[-10,0],[-10,32],[10,32],[10,0]],col,a,2);
   for(let i=0;i<8;i++){let px=Math.sin(i*2.4)*48,py=20-((t*65+i*9)%75);ring(px,py,2,2,col,a*.65);}
 }else if(k==='lightning'){
   for(let i=-1;i<=1;i++){ctx.save();ctx.translate(i*35,Math.abs(i)*9);frame(-14,-24,28,46,gold,a);line([[4,-15],[-5,2],[3,2],[-3,17]],col,a*(.45+.55*Math.sin(t*PI*8+i)**2),2.4);ctx.restore();}
 }else if(k==='steak'){
   // Original Silver Service proportions, grill marks, lift and orbiting sparkles.
   ctx.save();ctx.scale(.68,.68);
   const steakVisible=t>.3;
   ctx.save();
   if(steakVisible){ctx.beginPath();ctx.rect(-180,-180,360,360);ctx.ellipse(0,22,39,19,0,0,TAU);ctx.clip('evenodd');}
   ring(0,30,85,25,gold,a);ring(0,30,72,18,gold,a);
   ctx.restore();
   const lift=45*Math.sin(PI*t);
   ring(0,-lift,75,55,gold,a,0,PI,TAU);line([[-75,-lift],[75,-lift]],gold,a,2);ring(0,-58-lift,6,5,gold,a);
   if(steakVisible){
     ring(0,22,36,16,gold,a);
     ctx.save();ctx.beginPath();ctx.ellipse(0,22,34,14,0,0,TAU);ctx.clip();
     for(let j=0;j<4;j++)line([[-25+j*13,10],[-15+j*13,31]],gold,a,1.5);
     ctx.restore();
     const steamAlpha=a*Math.min(1,(t-.3)*8);
     for(let i=-1;i<=1;i++)path(v=>[i*18+Math.sin(v*TAU+t*5)*4,0-v*30],1,col,steamAlpha*.7,1.2);
   }
   for(let j=0;j<6;j++){const angle=j*PI/3+t*3,px=Math.cos(angle)*110,py=Math.sin(angle)*65,radius=3+3*Math.sin(t*PI);line([[px-radius,py],[px+radius,py]],gold,a,1.2);line([[px,py-radius],[px,py+radius]],gold,a,1.2);}
   ctx.restore();
 }else if(k==='basketball'){
   const bounce=-Math.abs(Math.sin(t*PI*3))*25;ring(0,bounce,29,29,gold,a);line([[-29,bounce],[29,bounce]],col,a,1.5);line([[0,bounce-29],[0,bounce+29]],col,a,1.5);
   path(v=>[-22+Math.sin(v*PI)*13,bounce-26+v*52],1,col,a,1.5);path(v=>[22-Math.sin(v*PI)*13,bounce-26+v*52],1,col,a,1.5);
 }else if(k==='reroll'){
   ctx.rotate(t*TAU);path(v=>[Math.cos(v*PI*1.6)*36,Math.sin(v*PI*1.6)*36],1,gold,a,2);line([[36,-12],[36,0],[24,0]],gold,a,2);frame(-13,-16,26,32,col,a);ring(0,0,2,2,gold,a);
 }else{
   const points=[[-35,-36],[0,-17],[35,-36],[24,23],[0,43],[-24,23],[-35,-36]];line(points,gold,a,2);line([[-21,1],[-7,12]],col,a,2);line([[21,1],[7,12]],col,a,2);line([[-5,25],[0,30],[5,25]],gold,a,2);
 }
 ctx.restore();return;
}
if(k==='custard'){
 const hop=Math.sin(Math.PI*((t*3)%1)),cy=y-Math.max(0,hop)*s*.46;
 ctx.save();ctx.translate(x,cy);ctx.scale(1.35,1.35);ctx.rotate(Math.sin(t*6*PI)*.06);
 line([[-s*.7,0],[-s*.72,-s*.75],[-s*.27,-s*.4],[s*.27,-s*.4],[s*.72,-s*.75],[s*.7,0]],gold,a,2.5);
 path(v=>[Math.cos(v*PI)*s*.7,Math.sin(v*PI)*s*.62],1,gold,a,2.5);
 line([[-s*.33,-s*.05],[-s*.22,-s*.05]],col,a,4);line([[s*.22,-s*.05],[s*.33,-s*.05]],col,a,4);
 line([[-s*.08,s*.1],[0,s*.16],[s*.08,s*.1]],gold,a,2.5);
 path(v=>[-s*.15+v*s*.15,s*.23+Math.sin(v*PI)*s*.08],1,col,a,2.5);
 path(v=>[v*s*.15,s*.23+Math.sin(v*PI)*s*.08],1,col,a,2.5);
 for(const side of [-1,1])for(let j=0;j<3;j++)line([[side*s*.48,s*(.15+j*.12)],[side*s*.94,s*(.08+j*.18)]],col,a,1.8);
 ctx.restore();
}else if(k==='ali_unbreakable'){

ctx.save();ctx.translate(x,y);ctx.scale(1.3,1.3);
const steel='#b7cdd5';
function line(p,col=gold,alpha=a,w=1.5,close=false){ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));if(close)ctx.closePath();ctx.strokeStyle=col;ctx.globalAlpha=clamp(alpha*.34);ctx.lineWidth=w+4;ctx.shadowColor=col;ctx.shadowBlur=7;ctx.stroke();ctx.globalAlpha=clamp(alpha*1.2);ctx.lineWidth=w;ctx.shadowBlur=0;ctx.stroke();}
function ring(x,y,r,col=gold,alpha=a,start=0,end=Math.PI*2){const p=[];for(let i=0;i<=70;i++){const q=start+(end-start)*i/70;p.push([x+Math.cos(q)*r,y+Math.sin(q)*r])}line(p,col,alpha)}
function burst(x,y,q){if(q<=0||q>=1)return;for(let j=0;j<22;j++){const z=j*2.39996,r=(14+j%7*7)*ease(q),l=5*(1-q);line([[x+Math.cos(z)*r,y+Math.sin(z)*r],[x+Math.cos(z)*(r-l),y+Math.sin(z)*(r-l)]],gold,(1-q)*a,1)}}
const shield=[[-43,-47],[0,-62],[43,-47],[39,5],[26,36],[0,59],[-26,36],[-39,5],[-43,-47]];
{const u=ease(seg(t,0,.3));line(shield.map(p=>p.map(v=>v*u)),steel,a,2);line([[-27,-34],[0,-44],[27,-34],[23,4],[0,36],[-23,4],[-27,-34]],gold,a*seg(t,.15,.3));for(let j=0;j<3;j++){const q=seg(t,.26+j*.13,.43+j*.13),side=j%2?1:-1,yy=-24+j*23;if(q>0&&q<1){const hit=yy<5?43-(yy+47)*4/52:39-(yy-5)*13/31;const xx=side*(106-(106-hit)*ease(Math.min(1,q*2))),alpha=a*(1-seg(q,.5,1));line([[xx+side*28,yy],[xx,yy]],gold,alpha,1.8);line([[xx+side*8,yy-5],[xx,yy],[xx+side*8,yy+5]],gold,alpha,1.8);line([[xx+side*28,yy-5],[xx+side*22,yy],[xx+side*28,yy+5]],gold,alpha,1.4);burst(side*hit,yy,seg(q,.5,1))}}ring(0,0,65+18*ease(seg(t,.66,.9)),steel,a*(1-seg(t,.65,.9))*.35);}

ctx.restore();
}else if(k==='pierogi'){
 for(let j=0;j<7;j++){const v=seg(t,.04+j*.045,.62+j*.035),xx=x-s*1.2+v*s*2.4,yy=y+(j%3-1)*s*.38-Math.sin(v*PI)*s*.65;ctx.save();ctx.translate(xx,yy);ctx.rotate(v*2+j*.4);ring(0,0,17,11,col,a,0,0,PI);line([[-17,0],[17,0]],gold,a,2);for(let n=0;n<5;n++){const z=(n+.5)*PI/5;line([[Math.cos(z)*14,Math.sin(z)*8],[Math.cos(z)*18,Math.sin(z)*12]],gold,a);}ctx.restore();}spark(x+s*.8,y,s,seg(t,.6,1),col,24);
}else if(k==='accord'){
 for(let j=0;j<4;j++){const z=j*TAU/4-PI/4,xx=x+Math.cos(z)*s*.85*u,yy=y+Math.sin(z)*s*.85*u;polygon(xx,yy,19*u,4,PI/4,col,a);line([[xx,yy],[x,y]],gold,a*seg(t,.25,.6),2);ring(xx,yy,25*u,25*u,gold,a*.45);}polygon(x,y,23*u,8,t*.35,gold,a);ring(x,y,s*1.1*u,s*1.1*u,col,a*.5);spark(x,y,s*1.4,seg(t,.58,1),gold);
}else if(k==='flower'){
 const bloom=ease(seg(t,.15,.65));path(v=>[x+Math.sin(v*PI)*12,y+s*.85-v*s*1.05],u,gold,a,2);for(let j=0;j<6;j++){const z=j*TAU/6+t*.25;ring(x+Math.cos(z)*23*bloom,y-s*.25+Math.sin(z)*23*bloom,23*bloom,10*bloom,col,a,z);}glow(x,y-s*.25,9,gold,a);for(let side of [-1,1])line([[x,y+s*.45],[x+side*s*.38*u,y+s*.1],[x+side*s*.23*u,y+s*.48],[x,y+s*.45]],col,a,1.5,true);spark(x,y-s*.25,s*1.3,seg(t,.62,1),col,24);
}else if(k==='ballad'){
 ctx.save();ctx.translate(x-s*.2,y+s*.2);ctx.rotate(.4);ring(0,0,26*u,33*u,gold,a);ring(0,-30,19*u,24*u,gold,a);ring(0,-16,8*u,8*u,col,a);frame(-6,-s,12,s*.7*u,gold,a);for(let j=-1;j<=1;j++)line([[j*3,-s],[j*3,20]],col,a*.6);ctx.restore();for(let j=0;j<4;j++){const v=seg(t,.2+j*.08,.8+j*.045),xx=x+s*.15+v*s*.9,yy=y-s*.15-v*s*.8+j*15;ring(xx,yy,6,4,col,a*v,-.3);line([[xx+5,yy],[xx+5,yy-23],[xx+13,yy-17]],gold,a*v);}for(let j=0;j<3;j++)ring(x,y,s*(.7+j*.3)*u,s*(.7+j*.3)*u,col,a*.25,0,-.7,.7);
}else if(k==='blame'){
 for(let side of [-1,1]){const xx=x+side*s*.68*u;ring(xx,y-23,15,15,side<0?col:gold,a);line([[xx-23,y+35],[xx-23,y+10],[xx,y-2],[xx+23,y+10],[xx+23,y+35]],side<0?col:gold,a,2);const v=seg(t,side<0?.12:.35,side<0?.55:.78);path(f=>[xx-side*f*s*1.1,y-55-Math.sin(f*PI)*25*side],v,col,a,2);}const pass=seg(t,.22,.78),xx=x+Math.cos(pass*PI)*s*.45;polygon(xx,y+s*.5,12,4,t*3,gold,a);spark(x,y+s*.5,s,seg(t,.7,1),col,20);
}else if(k==='tactical'){
 for(let j=0;j<6;j++){let z=j*TAU/6+t*.35,q=ease(seg(t,.04+j*.025,.58)),px=x+Math.cos(z)*s*.72*q,py=y+Math.sin(z)*s*.72*q;ctx.save();ctx.translate(px,py);ctx.rotate(z+PI/2);line([[0,-s*.34*q],[s*.22*q,0],[0,s*.34*q],[-s*.22*q,0],[0,-s*.34*q]],j%2?col:gold,a,2);ctx.restore();}
 ring(x,y,s*.2*u,s*.2*u,gold,a);for(let j=0;j<12;j++){let z=j*TAU/12;line([[x+Math.cos(z)*s*.13,y+Math.sin(z)*s*.13],[x+Math.cos(z)*s*.42*u,y+Math.sin(z)*s*.42*u]],col,a*.7,1.5);}glow(x,y,9,gold,a);
}else if(k==='crown'){
 for(let i=-2;i<=2;i++)line([[x+i*s*.65,y+s],[x+i*s*.23,y-s*.32]],gold,a*.48,1.5);
 const w=s*u;line([[x-w*.65,y+s*.24],[x-w*.85,y-s*.4],[x-w*.3,y-s*.12],[x,y-s*.68],[x+w*.3,y-s*.12],[x+w*.85,y-s*.4],[x+w*.65,y+s*.24]],gold,a,2,true);line([[x-w*.65,y+s*.36],[x+w*.65,y+s*.36]],col,a,4);for(let i=-1;i<=1;i++)glow(x+i*w*.53,y-s*.24,5,gold,a);spark(x,y,s*1.6,seg(t,.5,1),col);
}else if(k==='eye'){
 path(v=>[x+Math.cos(v*TAU)*s,y+Math.sin(v*TAU)*s*.35*u],1,col,a,2);ring(x,y,s*.27*u,s*.34*u,gold,a);glow(x,y,10,col,a);for(let j=0;j<4;j++){ctx.save();ctx.translate(x,y);ctx.rotate(j*PI/2+(1-u)*PI/2);line([[s*.65,-s*.8],[s*.9,-s*.8],[s*.9,-s*.53]],gold,a,2);ctx.restore();}for(let j=-1;j<=1;j++)line([[x+j*s*.55,y-s*.65*u],[x+j*s*.55,y+s*.65*u]],col,a*.28);
}else if(k==='compass'){
  ring(x,y,s*u,s*u,gold,a);ring(x,y,s*.86*u,s*.86*u,col,a*.65);for(let j=0;j<48;j++){let z=j*TAU/48;line([[x+Math.cos(z)*s*u,y+Math.sin(z)*s*u],[x+Math.cos(z)*(s-(j%4?5:13))*u,y+Math.sin(z)*(s-(j%4?5:13))*u]],gold,a*.8);}
  ctx.save();ctx.translate(x,y);ctx.rotate((1-u)*5.5-.35);line([[0,-s*.68],[11,0],[0,s*.68],[-11,0]],col,a,1.5,true,true);ctx.restore();txt('N',x,y-s*.66,12,gold,a);
}else if(k==='formation'){
 for(let j=0;j<3;j++){let v=ease(seg(t,.08+j*.08,.48+j*.08)),xx=x+(j-1)*s*.7,yy=y+(j-1)*s*.2+(1-v)*s;line([[xx-s*.22,yy+s*.18],[xx,yy-s*.2],[xx+s*.22,yy+s*.18]],col,a*v,4);line([[xx-s*.22,yy+s*.34],[xx,yy-s*.04],[xx+s*.22,yy+s*.34]],gold,a*v*.8,1);}
 path(v=>[x-s*1.2+v*s*2.4,y-s*.6+Math.sin(v*TAU+t*5)*10],u,col,a,3);for(let j=0;j<6;j++)line([[x-s+j*s*.4,y+s*.65],[x-s+j*s*.4,y+s*.9]],gold,a*.4);spark(x,y,s*1.5,seg(t,.6,1),col);
}else if(k==='glitch'){
 for(let j=0;j<8;j++){let yy=y-s+j*s*.25,dx=Math.sin(j*12+t*35)*s*(1-u)*.7;line([[x-s*.65+dx,yy],[x+s*.65+dx,yy]],j%2?gold:col,a*.6,2);}
 frame(x-s*.65*u,y-s,s*1.3*u,s*2,col,a);frame(x-s*.48*u,y-s*.82,s*.96*u,s*1.64,gold,a*.4);for(let j=0;j<20;j++){let z=j*2.4;const rr=s*(1.7-u*.55);frame(x+Math.cos(z)*rr,y+Math.sin(z)*rr,3+j%3*2,4,col,a*(1-seg(t,.5,.9)));}
}else if(k==='charter'){
 const w=s*.75*u;ctx.save();ctx.globalAlpha=a*.17;ctx.fillStyle=gold;ctx.fillRect(x-w,y-s*.75,w*2,s*1.5);ctx.restore();frame(x-w,y-s*.75,w*2,s*1.5,gold,a);ring(x-w,y,s*.13,s*.79,gold,a);ring(x+w,y,s*.13,s*.79,gold,a);for(let j=0;j<4;j++)line([[x-w*.65,y-s*.4+j*15],[x-w*.65+w*1.3*seg(t,.18+j*.05,.45+j*.05),y-s*.4+j*15]],gold,a*.6);polygon(x+s*.3,y+s*.55,18*ease(seg(t,.35,.6)),12,t,'#e38582',a);for(let side of [-1,1])path(v=>[x+s*.3+side*v*s,y+s*.55-v*s*.8-Math.sin(v*PI)*20],seg(t,.55,.9),col,a,2);
}else if(k==='entropy'){
 const collapse=seg(t,.5,.82);for(let j=0;j<3;j++){ctx.save();ctx.translate(x+Math.sin(j*3)*s*collapse*.8,y+Math.cos(j*3)*s*collapse*.6);ctx.rotate(t*2+j*PI/3);const r=s*(.7-collapse*.5);frame(-r/2,-r/2,r,r,j===1?gold:col,a);line([[-r/2,-r/2],[r/2,r/2]],col,a*.4);ctx.restore();}for(let j=0;j<22;j++){let z=j*2.4+t*2,rr=s*(1.4-collapse);line([[x+Math.cos(z)*rr,y+Math.sin(z)*rr],[x+Math.cos(z+.08)*rr,y+Math.sin(z+.08)*rr]],col,a,2);}glow(x,y,25, '#10091f',a);ring(x,y,16+collapse*18,16+collapse*18,gold,a*.7);
}else if(k==='atom'){
  for(let j=0;j<3;j++){const rot=j*PI/3;ring(x,y,s*.7*u,s*.24*u,col,a,rot);let z=t*10+j*TAU/3,xx=Math.cos(z)*s*.7*u,yy=Math.sin(z)*s*.24*u,px=x+xx*Math.cos(rot)-yy*Math.sin(rot),py=y+xx*Math.sin(rot)+yy*Math.cos(rot);glow(px,py,9,'#8fd8ff',a);ring(px,py,3.2,3.2,'#d7f4ff',a);}
  glow(x,y,20,'#123f9f',a);ring(x,y,8*u,8*u,'#1d5fd1',a);glow(x,y,7,'#246ee8',a);
}else if(k==='book'){
 for(let side of [-1,1]){line([[x,y+s*.55],[x+side*s*.8*u,y+s*.36],[x+side*s*.8*u,y-s*.35],[x,y-s*.15]],gold,a,2,true);for(let j=0;j<4;j++)line([[x+side*8,y-j*11+s*.34],[x+side*s*.66*u,y-j*11+s*.17]],gold,a*.35);}
 for(let j=0;j<3;j++){let v=seg(t,.22+j*.07,.68+j*.07),xx=x+(j-1)*s*.85*v,yy=y-s*.18-s*.72*v;ctx.save();ctx.translate(xx,yy);ctx.rotate((j-1)*v*.4);frame(-13,-20,26,40,col,a*(1-v*.7));ctx.restore();polygon(xx,yy,15*v,5,-PI/2,col,a*v);glow(xx,yy,8,col,a*v);if(j)line([[x+(j-2)*s*.85*v,yy],[xx,yy]],gold,a*v*.5);}
}else if(k==='arsenal'){
 for(let side of [-1,1]){line([[x+side*s*.8,y+s*.65],[x+side*s*(.2+u*.4),y-s*.9]],col,a*.5,5);for(let j=0;j<5;j++)line([[x+side*s*.16,y+j*7],[x+side*s*(.4+j*.14)*u,y-s*.3+j*8]],gold,a,2);}
 polygon(x,y-s*.3,s*.22*u,5,-PI/2,gold,a);for(let j=0;j<7;j++){const z=PI+j*PI/6;glow(x+Math.cos(z)*s,y+Math.sin(z)*s,4,gold,a);}line([[x,y],[x,y+s*.55]],col,a,3);
}else if(k==='cape'){
 for(let j=0;j<9;j++)path(v=>{let z=-PI*.8+v*PI*1.65,rr=s*(.5+j*.06)*u;return[x+Math.cos(z)*rr,y+Math.sin(z)*rr+Math.sin(v*8+t*7)*8]},1,col,a*(.22+j*.06),2);
 const v=seg(t,.4,.78);path(z=>[x+Math.cos(-PI*.8+z*PI*1.5)*s*1.1,y+Math.sin(-PI*.8+z*PI*1.5)*s*.9],v,gold,a,3,Math.max(0,v-.5));spark(x,y,s*1.5,seg(t,.56,1),col);
}else if(k==='goblet'){
 line([[x-s*.45*u,y-s*.55],[x-s*.34*u,y+s*.12],[x,y+s*.34],[x+s*.34*u,y+s*.12],[x+s*.45*u,y-s*.55]],gold,a,2);ring(x,y-s*.55,s*.45*u,s*.1,gold,a);line([[x,y+s*.34],[x,y+s*.7]],gold,a,3);line([[x-s*.3,y+s*.73],[x+s*.3,y+s*.73]],gold,a,2);
 for(let j=0;j<35;j++){let z=j*2.4,rr=s*(1-seg(t,.1,.7))*(.5+j%5*.2);glow(x+Math.cos(z)*rr,y-s*.2+Math.sin(z)*rr,2,col,a);}for(let side of [-1,1])for(let j=0;j<6;j++)ring(x+side*(s*.6+Math.sin(j*.3)*12),y+s*.5-j*s*.2,9,3,col,a,side*-.6);
}else if(k==='columns'){
 for(let side of [-1,1]){const xx=x+side*s*.65,top=y+s*.65-s*1.4*u;frame(xx-12,top,24,y+s*.65-top,gold,a);line([[xx-19,top-4],[xx+19,top-4]],col,a,4);for(let j=-1;j<=1;j++)line([[xx+j*6,top+7],[xx+j*6,y+s*.6]],gold,a*.4);}
 ring(x,y-s*.35,s*.25*u,s*.25*u,col,a);for(let j=0;j<12;j++){let z=j*TAU/12;line([[x+Math.cos(z)*s*.3,y-s*.35+Math.sin(z)*s*.3],[x+Math.cos(z)*s*.42,y-s*.35+Math.sin(z)*s*.42]],gold,a);}
 for(let j=0;j<3;j++)path(v=>[x-s*1.2+v*s*2.4,y+s*.1+j*12+Math.sin(v*6+t*4)*10],seg(t,.35,.85),col,a*.7,2);
}else if(k==='anvil'){
 line([[x-s*.7,y+s*.15],[x+s*.65,y+s*.15],[x+s*.4,y+s*.4],[x+s*.15,y+s*.4],[x+s*.28,y+s*.7],[x-s*.35,y+s*.7],[x-s*.22,y+s*.4],[x-s*.6,y+s*.4]],gold,a,2,true);
 ctx.save();ctx.translate(x,y+s*.08);ctx.rotate(-.8*(1-ease(seg(t,.1,.48))));line([[0,0],[0,-s*.65]],col,a,6);frame(-s*.32,-s*.9,s*.64,s*.26,gold,a);ctx.restore();spark(x,y+s*.12,s*1.5,seg(t,.43,.9),col);for(let j=0;j<7;j++){let z=PI+j*PI/6;glow(x+Math.cos(z)*s*.8,y+Math.sin(z)*s*.8,4,gold,a*seg(t,.45,.72));}
}else if(k==='film'){
 const xx=x-s*.38,yy=y-s*.15;ring(xx,yy,s*.5*u,s*.5*u,gold,a);for(let j=0;j<5;j++){let z=j*TAU/5+t*4;ring(xx+Math.cos(z)*s*.28*u,yy+Math.sin(z)*s*.28*u,s*.09,s*.09,col,a);}
 const v=seg(t,.2,.8);path(z=>[xx+z*s*1.5,yy+s*.5+Math.sin(z*5)*s*.23],v,gold,a,2);for(let j=0;j<8;j++){let f=j/8;if(f<v)frame(xx+f*s*1.5,yy+s*.5+Math.sin(f*5)*s*.23-3,5,6,gold,a);}
 const b=ease(seg(t,.5,.82));frame(x+s*.65-24*b,y-s*.2,48*b,48*b,col,a);spark(x+s*.65,y+4,s*.65,seg(t,.65,1),col,18);
}else if(k==='cosmic'){
 ctx.save();ctx.translate(x,y);ctx.scale(1.5,1.5);ctx.translate(-x,-y);
 ring(x,y+s*.1,s*.75*u,s*.4*u,gold,a);ring(x,y+s*.2,s*.73*u,s*.4*u,col,a*.6);line([[x+s*.7*u,y+s*.1],[x+s*1.25*u,y-s*.13]],gold,a,5);
 for(let j=0;j<5;j++)path(v=>{let z=v*TAU*1.6+t*3+j,rr=v*s*.62*u;return[x+Math.cos(z)*rr,y+s*.08+Math.sin(z)*rr*.52]},1,j%2?col:gold,a*.45,1.5);
 for(let j=0;j<2;j++){const z=t*6+j*PI,xx=x+Math.cos(z)*s*.64,yy=y-s*.45+Math.sin(z)*s*.32;glow(xx,yy,17,j?gold:col,a);ring(xx,yy,10,5,gold,a,z);}for(let j=0;j<3;j++)path(v=>[x+(j-1)*s*.3+Math.sin(v*8+t*5)*8,y-s*.1-v*s*.8],u,col,a*.35);
 ctx.restore();
}else if(k==='standard'){
 const top=y+s*.8-s*1.7*u;line([[x-s*.35,y+s*.8],[x-s*.35,top]],gold,a,3);const pts=[];for(let j=0;j<=25;j++){let v=j/25;pts.push([x-s*.35+v*s*1.2,top+Math.sin(v*7+t*5)*9]);}for(let j=25;j>=0;j--){let v=j/25;pts.push([x-s*.35+v*s*1.2,top+s*.55+Math.sin(v*7+t*5)*9]);}line(pts,col,a,1.5,true);for(let j=0;j<3;j++)path(v=>[x-s*.35+Math.sin(v*8+j*2+t*3)*s*.38,y+s*.7-v*s*1.3],u,j===1?gold:col,a*.7,2);polygon(x-s*.35,top-8,5,4,0,gold,a);
}else if(k==='sword'){
 ctx.save();ctx.translate(x,y);ctx.rotate(-.55+ease(seg(t,.1,.62))*.85);const v=u;line([[0,-s],[s*.12,-s*.65],[s*.09,s*.3],[0,s*.43],[-s*.09,s*.3],[-s*.12,-s*.65]],col,a*v,2,true);line([[-s*.35,s*.35],[s*.35,s*.35]],gold,a*v,3);line([[0,s*.4],[0,s*.77]],gold,a*v,5);ctx.restore();for(let j=0;j<6;j++)ring(x,y,s*.78,s*.78,col,a*.6,t*2+j*PI/3,0,PI*.22);path(v=>[x-s+v*s*2,y+s*.65-v*s*1.4],seg(t,.46,.76),gold,a,3);spark(x,y,s*1.4,seg(t,.6,1),col);
}else if(k==='snow'){
 ring(x,y,s*u,s*u,col,a);ctx.save();ctx.beginPath();ctx.arc(x,y,s*u,0,TAU);ctx.clip();for(let j=0;j<3;j++){line([[x-s*1.2,y+s*.45+j*10],[x-s*.5+j*14,y-s*.5+j*12],[x-s*.13+j*14,y-s*.1+j*12],[x+s*.25+j*14,y-s*.7+j*12],[x+s*1.2,y+s*.45+j*10]],j===0?gold:col,a*(.25+j*.25),1.7);}
 for(let j=0;j<4;j++){let xx=x-s*.7+j*s*.44;line([[xx,y+s*.2],[xx-10,y+s*.55],[xx+10,y+s*.55]],col,a,1.5,true);}
 for(let j=0;j<45;j++){let xx=x+Math.sin(j*13+t*1.5)*s,yy=y-s+((j*17+t*70)%(s*2));glow(xx,yy,j%3?1.5:2.5,'#e4f7ff',a*.7);}ctx.restore();line([[x-s*.6,y+s*1.02],[x+s*.6,y+s*1.02]],gold,a,4);
}else if(k==='fishing'){
 const v=ease(seg(t,.06,.57));path(z=>[x-s*.95+z*s*1.75,y+s*.15-Math.sin(z*PI)*s*1.15],v,gold,a,2);const hx=x-s*.95+v*s*1.75,hy=y+s*.15-Math.sin(v*PI)*s*1.15;ring(hx,hy+5,5,9,gold,a,0,0,PI*1.5);
 for(let j=0;j<4;j++)ring(x,y+s*.48,s*(.25+j*.24)*u,s*(.06+j*.045)*u,col,a*(1-j*.18));for(let j=0;j<2;j++){let z=seg(t,.4+j*.08,.85+j*.06);path(f=>[x+(j?1:-1)*s*(.12+f*.65),y+s*.5-Math.sin(f*PI)*s*.62],z,j?gold:col,a,3,Math.max(0,z-.38));}
}
}

// Direct WAVs bypass the compressed SFX bus. Trim the loudest 200 ms
// of each cue to roughly -20.5 dBFS RMS before user volume settings.
const motionTrim={
 '01':.56,'02':.71,'123':.83,'124':1,'125':.54,'15':.44,'19':.56,
 '22':.49,'23':.56,'27':.57,'35':.53,'36':.56,'45':.51,'46':.48,
 '51':.59,'55':.315,bh03:1,bh10:.74,bh11:.47,bh12:.52,bh13:.95,
 bh14:.47,bh20:.61,bh21:.83,bh22:.47,whisper17:.82
};
function playSignatureSound(cardId){
 if(cardId==='21'){
   try{signatureSound=playVictoryParade(cutMs)}catch(error){console.warn('Victory Parade audio',error)}
   return;
 }
 if(Object.hasOwn(motionTrim,cardId) && typeof Audio!=='undefined'){
   const pony=String(cardId)==='124';
   const marie=String(cardId)==='36';
   const cue=new Audio('assets/cinematic-motion/'+cardId+'.wav'+(marie?'?v=divine-protection1':pony?'?v=hollow-taps1':''));
   cue.volume=Math.min(1,motionTrim[cardId]*(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:1));
   // The egg taps were mixed for the three-second cut.
   cue.preservesPitch=true;
   // Marie catches both cards at 740 ms in either cut.
   cue.playbackRate=marie?1:(pony?3000:2000)/cutMs;
   cue.play().catch(()=>{});
   signatureSound={stop(){cue.pause()},finish(){}};
   return;
 }
 // The torch rays start at 51% of the short cut. The extended cut reveals cards at 1.05s.
 if(String(cardId)==='29' && typeof Audio!=='undefined'){
   const bell=new Audio(cutMs===3000?'assets/dylan-liberty-flight.wav?v=triumph3':'assets/dylan-liberty-torch.wav?v=triumph3');
   bell.volume=Math.min(1,.65*(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:1));
   bell.play().catch(()=>{});
   signatureSound={stop(){bell.pause()},finish(){}};
   return;
 }
 if(window.FateThreeSecondTakes?.active(cardId,cutMs)){
   signatureSound=window.FateThreeSecondTakes.play(cardId,cutMs);
   return;
 }
 if(String(cardId)==='30' && typeof Audio!=='undefined'){
   const hit=new Audio('assets/santiago-contact.wav');
   hit.volume=Math.min(1,.33*(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:1));
   hit.playbackRate=3000/cutMs;
   hit.play().catch(()=>{});
   signatureSound={stop(){hit.pause()},finish(){}};
   return;
 }
 if(window.FateReviewedTakes?.newSound(cardId)){try{signatureSound=window.FateReviewedTakes.play(cardId);return}catch(e){console.warn('Cinematic audio',cardId,e)}}
if(window.FateCaribbeaActivationSfx?.handles(cardId)){signatureSound=window.FateCaribbeaActivationSfx.play(cardId);return;}if(window.FateApprovedActivationSfx?.handles(cardId)){signatureSound=window.FateApprovedActivationSfx.play(cardId);return;}try{if(typeof getAudioCtx!=='function'||typeof getSfxBus!=='function')return;const ac=getAudioCtx(),out=ac.createGain(),master=(typeof _masterVol==='number'?_masterVol:1),sfx=(typeof _sfxVol==='number'?_sfxVol:.8),now=ac.currentTime;out.gain.setValueAtTime(Math.max(.0001,master*sfx*(String(cardId)==='128'?1.1:.22)),now);out.connect(getSfxBus(ac).input);const tone=(type,f0,f1,at,dur,level=.7)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,now+at);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),now+at+dur);g.gain.setValueAtTime(.0001,now+at);g.gain.exponentialRampToValueAtTime(level,now+at+.025);g.gain.exponentialRampToValueAtTime(.0001,now+at+dur);o.connect(g);g.connect(out);o.start(now+at);o.stop(now+at+dur+.03)};const chime=(freq,at)=>{tone('sine',freq,freq*1.012,at,.42,.42);tone('triangle',freq*2,freq*2.02,at+.015,.3,.13)};
 const motionDuration=Math.max(.5,Number(study[6]||2000)/1000);
 const breath=(at,dur,frequency,level)=>{
   const buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*dur),ac.sampleRate),data=buffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
   source.buffer=buffer;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.7;
   gain.gain.setValueAtTime(.0001,now+at);gain.gain.exponentialRampToValueAtTime(level,now+at+Math.min(.03,dur*.2));gain.gain.exponentialRampToValueAtTime(.0001,now+at+dur);
   source.connect(filter);filter.connect(gain);gain.connect(out);source.start(now+at);source.stop(now+at+dur+.01);
 };
 if(cardId==='136'){
   breath(0,.64*motionDuration,1450,.22);
   breath(.30*motionDuration,.62*motionDuration,2600,.14);
   [523.25,659.25,784,988,1046.5].forEach((hz,i)=>{
     const at=(.155+i*.092)*motionDuration;
     chime(hz,at);
     tone('sine',hz*.49,hz*.5,at,.35,.26);
   });
 }else if(cardId==='132'){
   // Silver cover starts lifting immediately; the steak and steam appear at 30%.
   tone('sine',640,970,.04*motionDuration,.3*motionDuration,.22);
   tone('triangle',1280,1580,.05*motionDuration,.22*motionDuration,.09);
   breath(.3*motionDuration,.48*motionDuration,2300,.23);
   chime(1175,.31*motionDuration);
   tone('sine',790,520,.82*motionDuration,.15*motionDuration,.15);
 }else if(cardId==='131'){
   tone('sine',105,175,.02*motionDuration,.28*motionDuration,.25);
   // Each card's glow peaks at sin(t*PI*8 + its offset)^2 == 1.
   for(let card=-1;card<=1;card++)for(let beat=0;beat<8;beat++){
     const phase=(Math.PI/2-card+beat*Math.PI)/(8*Math.PI);
     if(phase<.08||phase>.83)continue;
     const at=phase*motionDuration;
     tone('sawtooth',760+card*100,180+card*25,at,.065,.075);
     breath(at,.045,3100+card*400,.16);
   }
 }else if(['129','133','135','139'].includes(String(cardId))){const f={'129':260,'131':880,'132':440,'133':150,'135':660,'139':330}[cardId];tone('triangle',f,f*1.5,0,.25,.4);chime(f*1.5,.35);chime(f*2,.72);}
 else if(cardId==='128'){for(let i=0;i<3;i++){const at=i*2/3;tone('sine',280,680,at,.24,.5);tone('triangle',180,95,at+.5,.13,.6)}}
 else if(cardId==='03'){tone('triangle',180,460,0,.55,.55);chime(690,.58);chime(920,.76)}
 else if(cardId==='06'){tone('sine',210,330,0,.72,.48);tone('triangle',520,760,.18,.62,.3);chime(988,.82)}
 else if(cardId==='22'){tone('sine',190,380,0,.72,.42);tone('triangle',540,760,.18,.58,.28);tone('sine',820,1080,.62,.46,.22)}
 else if(cardId==='27'){chime(392,.04);chime(523,.28);tone('sine',260,780,.62,.75,.42)}
 else if(cardId==='39'){tone('square',105,82,0,.24,.2);tone('triangle',330,220,.22,.48,.38);chime(660,.76)}
 else if(cardId==='40'){tone('triangle',92,55,.03,.3,.7);tone('sine',680,190,.18,.5,.34);chime(440,.72)}
 else if(cardId==='48'){tone('sine',145,420,0,.9,.4);tone('sine',720,1180,.25,.75,.25);chime(1318,.88)}
 else if(cardId==='108'){chime(523,.08);chime(659,.34);chime(784,.62);chime(1047,1.02)}
 else if(cardId==='109'){tone('triangle',110,73,.03,.42,.5);chime(440,.5);chime(660,.82);chime(880,1.12)}
 else if(cardId==='110'){tone('sine',190,330,.04,.6,.28);chime(587,.38);chime(740,.71);tone('sine',390,210,1.05,.6,.22)}
 signatureSound={stop(){try{out.gain.cancelScheduledValues(ac.currentTime);out.gain.setValueAtTime(.0001,ac.currentTime);out.disconnect()}catch(e){}},finish(){}};setTimeout(()=>{try{out.disconnect()}catch(e){}},Math.max(2200,(motionDuration+.6)*1000))}catch(e){}}
function dispose(options={}){if(disposed)return;disposed=true;if(options.allowAudioTail && signatureSound?.finish)signatureSound.finish();else signatureSound?.stop();cancelAnimationFrame(raf);removeEventListener('resize',resize)}
 function tick(now){if(disposed)return;if(!overlay.isConnected){dispose();return}try{if(!fitted){window.FateCutTiming?.fit(canvas,id,cutMs);fitted=true}
 const progress=clamp((now-start)/cutMs);
 t=window.FateCutTiming?.phase(progress,cutMs,canvas)??progress;
 if(t<1)draw();else ctx.clearRect(-side,-bleed,stageWidth,H+2*bleed);

 if(progress<1)raf=requestAnimationFrame(tick)}catch(e){dispose();overlay.replaceChildren(...previous)}}
resize();addEventListener('resize',resize);return{start(){if(started||disposed)return;started=true;if(options?.sfx!==false)playSignatureSound(id);start=performance.now();raf=requestAnimationFrame(tick)},dispose}}
function playPlacement(card,options={}){
 // Placement owns both the banner and the signature. Do not split passive
 // cards between a banner here and a second activation in gameplay/replay.
 if(['40','56','67','86','bh16'].includes(String(card?.id||'')))return false;
 if(!studies[String(card?.id||'')] || !['Dauntless','Improvisor'].includes(card?.type))return false;
 return playCoordinator(card,{...options,placement:true});
}
function playCoordinator(card,options={}){
 if(!(options.placement===true && studies[String(card?.id||'')] && ['Dauntless','Improvisor'].includes(card?.type)) && !['04','17','106','01','bh07','bh11','10','19','bh12','11','bh02','bh08','57','12','23','15','34','77','130','136','whisper17'].includes(String(card?.id||'')))return false;
 if(typeof window.isHiddenEffectForViewer==='function' ? window.isHiddenEffectForViewer(card) : card.faceDown)return false;
 if(document.documentElement.classList.contains('fate-animations-off') || document.documentElement.classList.contains('fate-super-performance-mode') || document.hidden)return false;
 const overlay=document.createElement('div');overlay.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:999998;opacity:1;visibility:visible';overlay.setAttribute('aria-hidden','true');
 const duration=(window.FateCutTiming?.ms||2000);const fx=mount(overlay,card,{duration,sfx:options.sfx!==false});if(!fx)return false;
 document.body.appendChild(overlay);
 const state=typeof G!=='undefined'?G:null,until=Date.now()+duration;
 if(state){state._coordinatorSignatureUntil=Math.max(Number(state._coordinatorSignatureUntil)||0,until);state._postConsolidationFateFeedbackUntil=Math.max(Number(state._postConsolidationFateFeedbackUntil)||0,until);}
 if(state && ['04','17'].includes(String(card.id)))state._cinematicUiLockUntil=Math.max(Number(state._cinematicUiLockUntil)||0,until);
 window.FateActivationBanner?.play(card,{sfx:false,hasCenterAnimation:true});fx.start();
 let ended=false;function finish(){if(ended)return;ended=true;fx.dispose({allowAudioTail:!document.hidden});overlay.remove();document.removeEventListener('visibilitychange',hidden);if(state && state._coordinatorSignatureUntil===until)state._coordinatorSignatureUntil=0;}
 function hidden(){if(document.hidden)finish();}document.addEventListener('visibilitychange',hidden);setTimeout(finish,duration);return true;
}
window.FateSignatureActivationFx={mount,playCoordinator,playPlacement,approved:Object.keys(studies),durationFor:card=>studies[String(card?.id||'')]?(window.FateCutTiming?.ms||2000):0};})();



