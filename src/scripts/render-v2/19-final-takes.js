// Final 24 approved three-second cuts, including Quick Hop and Turning Guard.
window.FateFinalTakes=(()=>{const window={};
(()=>{'use strict';
const sources={};
sources.mikanchan=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**3;
function line(p,c=gold,w=1.8,fill=false){
 ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=w;ctx.strokeStyle=c;if(fill){ctx.fillStyle=c;ctx.fill()}else ctx.stroke()
}
function oval(x,y,w,h,c,fill=false,r=0){ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,T);ctx.lineWidth=1.8;ctx.strokeStyle=c;ctx.fillStyle=c;fill?ctx.fill():ctx.stroke()}
function local(x,y,r,s,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);fn();ctx.restore()}
function burst(x,y,q,c,n=18,R=70){
 if(q<=0||q>=1)return;
 ctx.save();ctx.globalAlpha*=1-q*q;for(let i=0;i<n;i++)local(x,y,i*2.4,1,()=>{const d=R*(.4+i%7*.1)*ease(q);line([[d*q,0],[d,0]],i%2?c:gold,i%3?1.6:3)});ctx.restore()
}
function bird(x,y,r,size,c,t,dir=1,peck=0){
 local(x,y,r,size,()=>{
 ctx.scale(dir,1);ctx.shadowColor=c;ctx.shadowBlur=8;
 const flap=S(t*T*5);
 line([[-20,9],[-52,18],[-32,22],[-14,18]],c);
 oval(0,3,31,24,'#121d2d',true);oval(0,3,31,24,c);
 local(-3,4,-.32+flap*.65,1,()=>{
 ctx.beginPath();ctx.moveTo(6,3);ctx.quadraticCurveTo(-4,-27,-44,-22);ctx.quadraticCurveTo(-32,11,6,3);ctx.fillStyle='#121d2d';ctx.fill();ctx.strokeStyle=c;ctx.stroke();
 line([[-34,-15],[-23,-8],[-12,-6]],c,1.3)});
 local(19+peck*7,-13+peck*9,peck*.56,1,()=>{
 oval(0,0,21,21,'#121d2d',true);oval(0,0,21,21,c);
 line([[-14,-16],[-22,-28],[-8,-20],[-11,-30],[1,-21]],c);
 oval(7,-4,2.7,4,'#fff6d9',true);oval(-5,5,4,2.6,'#ffad98',true);
 line([[19,-3],[30,3],[19,8],[19,-3]],gold,2,true)});
 for(const k of [-7,6])line([[k,26],[k,31],[k+6,30]],gold,1.8)
 })
}
function feather(x,y,r,size,c){local(x,y,r,size,()=>{ctx.beginPath();ctx.moveTo(0,23);ctx.quadraticCurveTo(-22,-5,3,-34);ctx.quadraticCurveTo(18,-2,0,23);ctx.strokeStyle=c;ctx.stroke();line([[0,31],[0,-21]],c,1.4);for(let j=0;j<3;j++)line([[0,j*8-5],[8,j*8-14]],c,1)})}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*10)*clamp((1.5-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;
 if(v===0){
 line([[-177,47],[177,47]],gold,1.4);
 for(let i=0;i<5;i++){
 const q=t-.09*i,x=(i-2)*72,b=clamp(1-Math.abs(q-.32)*16);
 if(q<0)continue;
 bird(x-30,18-205*(1-ease(q*4))+b*12-230*clamp((q-.53)*4)**2,-.45*(1-ease(q*5))+b*.55,.83,colors[i],t+i*.2,1,b);
 burst(x+10,46,(q-.32)*4,colors[i],13,53)}
 }else if(v===1){
 for(let j=0;j<28;j++){let q=(t*1.24+j*.618)%1;feather((j*73%560)-280+S(q*8+j)*34,q*530-270,S(q*9+j)+j,.26+(j%5)*.09,colors[j%5])}
 let p=ease(t*2.6),h=clamp((t-.68)*4);bird(-235*(1-p)+360*h*h,S(t*16)*12,-.1+S(t*11)*.18,1.65,colors[2],t);burst(0,0,(t-.42)*2.6,gold,34,160)
 }else if(v===2){
 let q=ease(t*2.7),r=152-q*98+14*S(t*40)*clamp(t-.63)+24*ease((t-1.1)*3);
 for(let j=0;j<4;j++)local(0,0,T*j/4+1.57*q+1.57*ease((t-.68)*1.75),1,()=>{ctx.beginPath();ctx.arc(0,0,r,.14,1.42);ctx.strokeStyle=gold;ctx.stroke();line([[r-12,0],[r+17,0]])});
 oval(0,0,4,4,gold,true);
 for(let i=0;i<6;i++){const u=(t-.18-i*.155)/.34;if(u<0||u>1)continue;let d=1-Math.abs(2*u-1);local(0,0,[-.72,.75,0,.64,-.57,0][i],1,()=>bird(-380+333*ease(d),0,.12,1.04,colors[i%5],t,1,d))}
 for(let i=0;i<6;i++)burst(0,0,(t-.35-i*.155)*3.7,colors[i%5],24,135)
 }else if(v===3){
 let p=ease(t*4),q=clamp((t-.45)*2.6);
 for(let k of [-1,1])local(k*q*195,104*q*q+220*(p-1),k*(q*2+(1-q)*S(t*60)*.06),p,()=>{
 let edge=Array.from({length:9},(_,i)=>[k*(i%2?9:-5),-79+i*19.75]);
 for(let i=0;i<=40;i++){let a=i*Math.PI/40;edge.push([k*61*S(a)*(1+.16*C(a)),79*C(a)])}line(edge,gold,2.3);for(let j=0;j<3;j++)oval(k*(25+j*5),j*23-32,4,6,colors[3])});
 burst(0,0,(t-.45)*2.4,gold,38,175);
 for(let j=-1;j<=1;j++){const s=ease((t-.43-Math.abs(j)*.06)*5);bird(j*105*s,(j?24:-27)*s+S(t*20)*6,j*.14,s*(j?.85:1.27),colors[2+j],t+j*.1,j===1?-1:1)}
 }else{
 for(let j=0;j<5;j++){
 const k=[0,-1,1,-2,2][j],q=clamp((t-.055*j)/.65),x=-460+450*ease(q*1.6)+520*clamp((q-.61)*2.57)**2,y=k*53+S(q*9+j)*13;
 for(let i=1;i<=3;i++)line([[x-145-i*18,y+i*6],[x-47,y+i*6]],colors[j],1);
 bird(x,y,-.16*S(q*8),1.17-Math.abs(k)*.17,colors[(j+2)%5],t+j*.07);
 burst(85,k*54,(t-.42-j*.055)*4,colors[j],12,65)}
 }
 ctx.restore();
 if(label){ctx.fillStyle=gold;ctx.textAlign='center';ctx.font='18px Georgia';ctx.fillText('0'+(v+1)+'   /   '+names[v],350,401)}
}


return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}}}})();
sources.third=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**3;
function line(p,c=gold,w=1.8,fill=false){
 ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=w;ctx.strokeStyle=c;if(fill){ctx.fillStyle=c;ctx.fill()}else ctx.stroke()
}
function oval(x,y,w,h,c,fill=false,r=0){ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,T);ctx.lineWidth=1.8;ctx.strokeStyle=c;ctx.fillStyle=c;fill?ctx.fill():ctx.stroke()}
function local(x,y,r,s,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);fn();ctx.restore()}
function burst(x,y,q,c,n=18,R=70){
 if(q<=0||q>=1)return;
 ctx.save();ctx.globalAlpha*=1-q*q;for(let i=0;i<n;i++)local(x,y,i*2.4,1,()=>{const d=R*(.4+i%7*.1)*ease(q);line([[d*q,0],[d,0]],i%2?c:gold,i%3?1.6:3)});ctx.restore()
}
function bird(x,y,r,size,c,t,dir=1,peck=0){
 local(x,y,r,size,()=>{
 ctx.scale(dir,1);ctx.shadowColor=c;ctx.shadowBlur=8;
 const flap=S(t*T*5);
 line([[-20,9],[-52,18],[-32,22],[-14,18]],c);
 oval(0,3,31,24,'#121d2d',true);oval(0,3,31,24,c);
 local(-3,4,-.32+flap*.65,1,()=>{
 ctx.beginPath();ctx.moveTo(6,3);ctx.quadraticCurveTo(-4,-27,-44,-22);ctx.quadraticCurveTo(-32,11,6,3);ctx.fillStyle='#121d2d';ctx.fill();ctx.strokeStyle=c;ctx.stroke();
 line([[-34,-15],[-23,-8],[-12,-6]],c,1.3)});
 local(19+peck*7,-13+peck*9,peck*.56,1,()=>{
 oval(0,0,21,21,'#121d2d',true);oval(0,0,21,21,c);
 line([[-14,-16],[-22,-28],[-8,-20],[-11,-30],[1,-21]],c);
 oval(7,-4,2.7,4,'#fff6d9',true);oval(-5,5,4,2.6,'#ffad98',true);
 line([[19,-3],[30,3],[19,8],[19,-3]],gold,2,true)});
 for(const k of [-7,6])line([[k,26],[k,31],[k+6,30]],gold,1.8)
 })
}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*10)*clamp((1.5-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;

const n=Math.floor(v/3),a=['#fff6df','#8eeaff','#ffbd73','#acdaff','#fff091','#a2ee91','#ffa978','#ffa69a','#8de4ff','#e79bff','#76eddd','#92e0d7'][n],b=['#ff7377','#e1bcff','#89e3ff','#ffaad9','#fff4bb','#ffbe80','#dcecff','#ff99b6','#e4faff','#957fff','#efe0aa','#e4ffff'][n],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
c.shadowColor=a;
const L=(p,k=a,w=2)=>line(p,k,w),O=(x,y,r,k=a)=>oval(x,y,r,r,k),each=(N,f)=>{for(let i=0;i<N;i++)f(i,i*T/N)},at=local;
function path(s,k=a,fill='#111328'){let P=new Path2D(s);if(fill){c.fillStyle=fill;c.fill(P)}c.strokeStyle=k;c.lineWidth=2;c.stroke(P)}
function star(x,y,r,k=gold,d=0){at(x,y,d,r/12,()=>path('M0 -14 Q1 -1 11 0 Q1 1 0 14 Q-1 1 -11 0 Q-1 -1 0 -14Z',k,k))}
function card(x,y,r=0,s=1,k=a){at(x,y,r,s,()=>{path('M-30 -44H30V44H-30Z',k);L([[-24,28],[-24,-37],[24,-37],[24,28]],k,1);star(0,-3,13,k);L([[-15,34],[15,34]],gold)})}
function ring(r,N=12,k=a){each(N,(i,d)=>at(0,0,d+u*.22,1,()=>L([[r,0],[r+(i%3?5:14),0]],k)));O(0,0,r-5,k)}
function wing(x,y,r,s){at(x,y,r,Math.abs(s),()=>{c.scale(Math.sign(s),1);each(6,i=>at(0,0,i*.175,1-i*.045,()=>path('M0 0 Q50 -27 126 -75 Q100 -8 0 0Z',i%2?a:gold)))})}
function heart(x,y,s,k=b){at(x,y,0,s,()=>path('M0 34 C-86 -22 -22 -60 0 -25 C22 -60 86 -22 0 34Z',k))}
function flag(x,y,s){at(x,y,0,s,()=>{L([[0,81],[0,-84]],gold,3);O(0,-89,4,gold);let w=S(u*3+x)*15;path('M2 -78 q40 -20 78 '+w+' t78 0 v74 q-38 20 -78 0 t-78 '+(-w)+'Z',a);star(70,-43+w,17,b)})}
function shield(x,y,s){at(x,y,0,s,()=>{path('M0 -65L55 -47Q60 36 0 68Q-60 36 -55 -47Z',a);O(0,-5,31,b);oval(0,-5,14,31,b);L([[-30,-5],[30,-5]],b);L([[0,-35],[0,25]],b)})}
each(33,(i,d)=>{let r=65+(i*67%231);c.save();c.globalAlpha*=.35*z;star(r*C(d+u*.1),r*.57*S(d+u*.1),1+i%3,a);c.restore()})

const J=v%3,D=[-1,1],step=(start,d=.25)=>ease((t-start)/d),fade=(k,f)=>{c.save();c.globalAlpha*=clamp(k);f();c.restore()},trace=(N,fn,k=a,w=1.6)=>L(Array.from({length:N},(_,i)=>fn(i/(N-1))),k,w);
function plume(x,y,r,s){at(x,y,r,s,()=>{path('M0 39 Q-25 1 0 -44 Q27 -6 0 39Z',a);L([[0,53],[0,-32]],gold);each(5,i=>L([[0,i*10-8],[11,i*10-20]],b,1))})}
function eagle(x,y,r,s,f){at(x,y,r,s,()=>{D.forEach(j=>{c.save();c.scale(j,1);at(12,-4,.53*S(f),1,()=>{each(8,i=>at(0,0,.122*i+.09*S(f-i*.3),1-i*.05,()=>path('M0 0 Q61 -45 138 -66 Q129 -36 81 -23 L88 -21 Q50 6 0 16Z',i%2?a:gold)));path('M0 -9Q46 -48 96 -45Q64 -9 13 17Z')});c.restore()});path('M-12 -28Q-7 -46 19 -36L29 -26L14 -26L9 18L26 53L0 45L-26 53L-10 15Z');O(9,-33,2,b);L([[-7,-8],[0,7],[8,-8]],gold)})}
function page(x,y,r,s){at(x,y,r,s,()=>{path('M-50 -65H29L50 -44V65H-50Z');L([[29,-65],[29,-44],[50,-44]],gold);each(5,i=>L([[-33,i*12-31],[i===4?4:29,i*12-31]],b,1));O(24,41,14,gold);star(24,41,8)})}
function snow(x,y,r,s){at(x,y,r,s,()=>each(6,(_,d)=>at(0,0,d,1,()=>{L([[0,0],[30,0]],a);L([[25,-7],[17,0],[25,7]],b)})))}
function comet(x,y,r,s){at(x,y,r,s,()=>{each(3,i=>L([[-110-i*19,10*i-10],[0,0]],i===1?gold:a,1));star(0,0,14,b)})}
function flutter(N){each(N,i=>plume((i%2?1:-1)*(68+i*15)+25*S(u+i),-181+((t*294+i*61)%355),i+u,.24+i%3*.1))}

function ribbon(x,y,r,s,k=a){at(x,y,r,s,()=>{each(2,i=>{let pts=[];for(let j=0;j<=48;j++)pts.push([j*3,13*S(j*.14-2*u)+i*24]);for(let j=48;j>=0;j--)pts.push([j*3,13*S(j*.14-2*u)+(i+1)*24]);line(pts,i?b:k,1,true)});L([[0,-10],[0,114]],gold,3);star(0,-13,6)})}
function flower(x,y,r,s,k=a){at(x,y,r,s,()=>{each(8,(i,d)=>at(0,0,d,1,()=>path('M0 0 Q-14 -21 0 -35 Q14 -21 0 0Z',i%2?k:b)));oval(0,0,6,6,gold,true)})}
function moon(x,y,s){at(x,y,0,s,()=>path('M19 -54 A57 57 0 1 0 55 18 Q-23 38 19 -54Z',gold))}
function ship(x,y,r,s){at(x,y,r,s,()=>{path('M-88 0Q0 21 88 0L54 28H-57Z');L([[0,-111],[0,6]],gold);path('M-7 -93 Q-25 -49 -69 -9H-7Z',b);path('M6 -94Q63 -50 65 -9H6Z');each(5,i=>O(i*20-40,17,2,gold));star(28,-33,10);ribbon(0,-112,0,.22)})}
function water(y){each(4,i=>trace(70,k=>[k*522-261,y+i*12+6*S(k*26+u*2+i)+4*C(k*38-u)],i%2?a:b,1.4))}
function cat(x,y,r,s){at(x,y,r,s,()=>{trace(30,k=>[20+53*k,40-60*k+22*S(k*6+u)],a,4);oval(0,19,35,39,a);path('M-40 -30L-43 -67L-14 -48Q0 -52 15 -48L44 -66L39 -26Q42 12 0 10Q-45 10 -40 -30Z');D.forEach(j=>{oval(j*16,-21,4,1+6*Math.abs(C(u)),gold,true);each(3,i=>L([[j*22,-10+i*4],[j*54,-17+i*10]],b,1));oval(j*16,51,12,8,a)});L([[-5,-12],[0,-8],[5,-12]],gold);star(0,20,8,b)})}
function stamp(x,y,p){at(x,y,0,p,()=>{O(0,0,24,b);O(0,0,19,gold);star(0,0,13);D.forEach(j=>path('M0 21L'+j*12+' 43L'+j*19+' 18Z',b))})}
const trails=(x,y,k=a)=>each(4,i=>L([[x-115-i*12,y+9*i],[x-54,y+5*i]],k,1));
switch(n){
case 0:
if(!J){D.forEach(j=>{at(j*211*m,40,j*.15,j<0?1:-1,()=>ribbon(0,-69,0,.96));each(4,i=>flower(j*(40+45*i),92+14*S(i),j*u*.2,.53*step(.25+i*.08)))});eagle(0,114*(1-m)-25,0,.88*m,u*1.68);burst(0,-25,(t-.47)*2,gold,25,110)}
if(J===1){each(14,(i,d)=>{let p=step(i*.031);flower(C(d)*154*p,S(d)*121*p,d+u*.15,p*.76)});at(0,0,0,h,()=>{path('M-71 -71H71V13Q67 67 0 88Q-67 67 -71 13Z',gold,'#922238');eagle(0,-2,0,.46,u*2)});burst(0,0,(t-.42)*2,a)}
if(J===2){each(2,i=>each(11,j=>{let p=step(j*.035);at((j-5)*42,82+i*21+12*S(u*2+j*.52),.12*C(u+j),p,()=>path('M-22 -10H22V11H-22Z',i?b:a,i?'#ac2542':'#fdf6e5'))}));each(7,i=>{let x=(i-3)*52,p=step(i*.053);L([[x,86],[x,85-p*(79+i%3*23)],[x+24,85-p*(79+i%3*23)],[x+24,86]],a);star(x+12,76-p*(79+i%3*23),5)});eagle(253-506*t,-89+14*S(u),-.15,.47,u*2)}
break;
case 1:water(65);
if(!J){moon(145,-70,m);ship(-254+449*step(.01,.91),51+8*S(u*2),.08*S(u*2),1);each(8,i=>star(i*59-208,-103+33*S(i),6+4*S(u+i),b))}
if(J===1){each(10,i=>{let p=step(i*.064,.21),x=-203+i*45;star(x,46-116*S(i*.35)*p,11*p);burst(x,46-116*S(i*.35),(t-i*.064-.12)*4,b,9,38)});ship(383*t-191,53,.1*S(u*2),.55)}
if(J===2){each(4,i=>at(-155+i*103,23+27*S(i*3+u),0,step(.08*i)*.78,()=>{L([[-32,0],[0,-89],[32,0],[-32,0]]);star(0,-89,12,b);oval(0,4,45,9,a);each(5,j=>star(14*S(j+u),-114-j*12,4,gold))}));comet(530*t-264,-104+17*S(u),.04,.72)}break;
case 2:{
let p=step(.21,.44);
if(!J){D.forEach(j=>at(0,54,0,m,()=>{c.scale(j,1);each(5,i=>at(0,0,-i*.038-.68*Math.sin(Math.PI*clamp((t-.11*i)*2.2)),1,()=>path('M0 0Q65 -27 134 -7V-94Q65 -116 0 -79Z')))}));each(5,i=>star((i-2)*54,-25-88*step(.2+i*.08),11*step(.22+i*.08),b,u))}
if(J===1){each(2,i=>at((i?1:-1)*102*p,0,i?u:-u,m,()=>{ring(73,22);each(6,(_,d)=>at(0,0,d,1,()=>path('M0 0Q-30 -39 0 -63Q30 -39 0 0Z')));star(0,0,18)}));each(5,i=>star((i-2)*40,116,11*step(.44+i*.07)))}
if(J===2){each(2,i=>{let x=(i?1:-1)*116*p;at(x,-8,.2*S(u*2+i),m,()=>{path('M-21 39C-25 4 -58 2 -58 -38A58 58 0 1 1 58 -38Q58 -7 21 39Z');each(4,j=>L([[-19,47+j*7],[19,47+j*7]],gold));flower(0,-36,u*.37,h);burst(0,-36,(t-.47-i*.1)*3,gold,17,118)})})}break}
case 3: {
each(3,i=>{let j=i-1,p=step(.015+i*.129,.36),x=j*141-337*(1-p)+347*q*q,y=-j*51+(J===1?20*S(u+i):0);
if(J===2)each(9,k=>L([[x-78-k*18,y+38],[x-86-k*18,y+38]],b));
at(x,y+1.8*S(16*u+i),J===1?.11*C(u+i):0,1.48,()=>{
each(10,k=>fade(.65-k*.065,()=>O(-37-k*6,21-13*Math.abs(S(k+u*3)),2+k*.7,b)));
path('M-36 6L-28 -10H16L35 6V13H-36Z');path('M-17 -10L-9 -24H10L19 -10Z',gold);L([[10,-20],[42,-28+3*S(u+i)]],gold,3);path('M-32 12H32Q41 23 27 29H-26Q-40 23 -32 12Z');each(5,k=>at((k-2)*12,20,u*5,1,()=>{O(0,0,5,gold);L([[-4,0],[4,0]],a,1)}));star(-12,0,5);if(J===1)ribbon(-24,-43,0,.23);if(J===2)each(2,k=>L([[-12,-43-k*9],[0,-51-k*9],[12,-43-k*9]],gold))})});
if(!J)trace(40,k=>[-271+542*k,67-184*(k-.5)+3*S(k*42)],gold,1);break}
case 4:if(!J){cat(-108+183*m,8,.08*S(u),1.3*m);heart(111+34*C(u),-55+28*S(2*u),.6);each(4,i=>heart(-150+i*47,-98+13*S(i+u),.3*step(.1*i)))}
if(J===1){each(5,i=>{let p=step(.086*i);heart((i-2)*81,180-216*p+28*S(u*2+i),.82*p,i%2?a:b);burst((i-2)*81,-34,(t-.086*i-.25)*3,a,9,50)});cat(0,81,.03,.66*h)}
if(J===2){at(0,29,0,m,()=>{path('M-137 -18H137L100 78H-100Z');heart(0,26,.46);cat(0,-68*h,0,.79*h)});each(8,i=>star(178*C(i+u),101*S(i+u),7,b))}break;

case 5:{
const pal=['#9ae883','#ffe275','#a2ee91','#88afff','#e97864'];
each(8,i=>{let k=[0,-1,1,-2,2,-1,1,0][i],p=clamp((t-i*.055-(i>4?.27+.05*(i-5):0))/.65),x=-460+450*ease(p*1.6)+520*clamp((p-.61)*2.57)**2,y=k*53+S(p*9+i)*13,r=-.16*S(p*8),dir=1;
if(J===1){x=(i-2)*92;y=74-278*(1-step(i*.074,.36))-185*q;dir=i>2?-1:1;r=.15*S(u*2+i)}
if(J===2){x=181*C(u+i*T/5);y=91*S(u+i*T/5);dir=S(u+i*T/5)>0?-1:1;r=.23*C(u+i*T/5)}
if(p<=0||p>=1||Math.abs(x)>=270)return;fade(ease((270-Math.abs(x))/104),()=>{if(!J)trails(x,y,pal[i%5]);bird(x,y,r,1.17-Math.abs(k)*.17,pal[i%5],t+i*.07,dir,J===1?Math.max(0,S(u*3+i)):0);burst(J?x:85,J?y+30:k*54,(t-.42-i*.055-(i>4?.27+.05*(i-5):0))*4,pal[i%5],12,61)})});
if(J===1)L([[-256,115],[-93,106],[109,109],[238,99]],gold,4);if(J===2)plume(0,0,.33*S(u),1.25*h);break}
case 6:{
if(!J){each(3,i=>{let x=(i-1)*125;page(x,230*(1-step(.08*i)),.08*(i-1),1);stamp(x,24,step(.4+i*.1,.09));burst(x,24,(t-.4-i*.1)*3,b,14,55)});plume(-83+252*step(.3,.4),-28,.71,1.3)}
if(J===1){each(2,i=>{let j=i?1:-1;at(j*(298-220*m),0,j*.15,m,()=>{path('M-76 -53H76V53H-76Z');L([[-76,-53],[0,3],[76,-53]]);stamp(0,0,h)});wing(j*154,0,j*.66*S(2*u),j*m)})}
if(J===2){each(6,(i,d)=>{let x=144*C(d),y=104*S(d);L([[x,y],[x*(1-h),y*(1-h)]],gold);stamp(x,y,step(.055*i))});page(0,0,0,h);burst(0,0,(t-.51)*2,gold,21,115)}break}
case 7:if(!J){each(3,i=>{let p=step(.09*i,.37);comet(640*p-374,62*i-60,-.14,1);burst(189,62*i-62,(t-.25-i*.09)*2.6,b,15,103)});each(4,i=>trace(44,k=>[-222+410*k,-125+252*k*k+i*12],i%2?a:b))}
if(J===1){each(7,(i,d)=>at(0,0,d+u*(1-h),1,()=>plume(0,-174+85*h,-.41,.88)));burst(0,0,(t-.43)*2,b,23,111)}
if(J===2){moon(0,-18,m);each(5,i=>{let p=step(.095*i,.44);at(-276+530*p,98-172*S(Math.PI*p)+i*10,p*7,.76,()=>plume(0,0,.51,1))});burst(80,-36,(t-.42)*2,b)}break;
case 8:water(91);
if(!J){D.forEach(j=>at(j*(179-115*m),42+4*S(u),0,1,()=>{c.scale(j,1);path('M-66 16Q-4 72 85 13Q40 14 30 -31C20 -100 -25 -68 -7 -46Q8 -69 16 -20Q17 9 -66 16Z');O(1,-58,2,gold);wing(12,12,-.18+.2*S(u),.55)}));flower(0,-80,u,.76*h)}
if(J===1){each(5,i=>trace(72,k=>[k*476-238,42*S(6*k+u)+i*12-56],i%2?b:a,1));each(7,i=>{let x=(i*.15+t)%1,y=42*S(6*x+u)-19;at(476*x-238,y,.2,1,()=>{oval(0,0,10,7,gold,true);L([[9,0],[9,-50],[26,-38]],gold,3)})})}
if(J===2)each(9,i=>flower((i-4)*52,38*S(i+u),u*.44+i,step(.06*i)*(i%2?.76:1.18)));break;
case 9:each(3,i=>at(0,0,i*T/3+u*.34,m,()=>{oval(0,0,164,51,i%2?a:b);let x=164*C(2*u+i),y=51*S(2*u+i);each(8,k=>fade(1-k/8,()=>oval(164*C(2*u+i-k*.045),51*S(2*u+i-k*.045),8-k*.8,8-k*.8,b,true)));star(x,y,10)}));
if(!J)at(0,0,u*.4,1,()=>{path('M-38 -38H38V38H-38Z');L([[-30,-30],[30,30]],b,4);L([[30,-30],[-30,30]],b,4)});
if(J===1)each(12,(i,d)=>at(0,0,d+u,1,()=>path('M0 0L-8 -28L0 '+(-59-34*S(u*3+i))+'L9 -28Z',i%2?a:b)));
if(J===2){oval(0,0,65*h,65*h,'#080918',true);O(0,0,66*h,a);each(8,(i,d)=>star(65*C(d+u),65*S(d+u),9,b))}break;
case 10:{
if(J===1)each(3,i=>trace(80,k=>[k*510-255,100+i*11+6*S(k*31+i+u*2)],a,1));
if(J===2)each(8,(i,d)=>at(0,0,d+u*.13,1,()=>{L([[0,-119],[0,-166*m]],a);star(0,-149*m,6,b)}));
at(0,J===1?-23:0,0,m*(J===1?.83:1),()=>{O(0,0,125,gold);O(0,0,103);each(48,(i,d)=>at(0,0,d,1,()=>L([[0,-121],[0,i%4?-115:-104]],gold,i%4?1:3)));each(8,(i,d)=>at(0,0,d,1,()=>path('M-9 -17L0 '+(i%2?-56:-85)+'L9 -17Z',a)));
let r=[-.35,.86,-1.08][J]+(1-step(.05,.56))*6+.14*S(7*u)*(1-h);at(0,0,r,1,()=>{path('M0 -89L13 0L0 79L-13 0Z',gold);path('M0 -89L13 0H-13Z',a,a);O(0,0,7,gold);star(0,-124,12*h,b);burst(0,-124,(t-.56)*3,gold,13,48)})});break}
case 11:{
each(3,i=>{let d=step(.05+i*.12,.35),x=(i-1)*135*d,y=150*(1-d)+(J===1?32*S(i*2):0);if(J===1)L([[0,0],[x,y]],gold);if(J===2)at(x,y,0,d,()=>{O(0,0,55);each(12,(_,r)=>at(0,0,r+u,1,()=>star(0,-49,4)));star(0,0,27,b)});else page(x,y,(i-1)*.12,d);burst(x,y,(t-.33-i*.12)*4,b,15,88)});
plume(158-240*h,-89,.83,1.3);break}
}c.restore()}


return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}}}})();
sources.next51=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**3;
function line(p,c=gold,w=1.8,fill=false){
 ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=w;ctx.strokeStyle=c;if(fill){ctx.fillStyle=c;ctx.fill()}else ctx.stroke()
}
function oval(x,y,w,h,c,fill=false,r=0){ctx.beginPath();ctx.ellipse(x,y,Math.abs(w),Math.abs(h),r,0,T);ctx.lineWidth=1.8;ctx.strokeStyle=c;ctx.fillStyle=c;fill?ctx.fill():ctx.stroke()}
function local(x,y,r,s,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);fn();ctx.restore()}
function burst(x,y,q,c,n=18,R=70){
 if(q<=0||q>=1)return;
 ctx.save();ctx.globalAlpha*=1-q*q;for(let i=0;i<n;i++)local(x,y,i*2.4,1,()=>{const d=R*(.4+i%7*.1)*ease(q);line([[d*q,0],[d,0]],i%2?c:gold,i%3?1.6:3)});ctx.restore()
}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1.5-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;

const n=Math.floor(v/5),a='#ffaccf #a397ff #a9f6fb #92dcc8 #a9d9ff #f5a6d2 #ff8fa0 #ffc377 #fffafa #ffaa66 #bf99ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
c.shadowColor=a;
const L=(p,k=a,w=2)=>line(p,k,w),O=(x,y,r,k=a)=>oval(x,y,r,r,k),each=(N,f)=>{for(let i=0;i<N;i++)f(i,i*T/N)},at=local;
function path(s,k=a,fill='#111328'){let P=new Path2D(s);if(fill){c.fillStyle=fill;c.fill(P)}c.strokeStyle=k;c.lineWidth=2;c.stroke(P)}
function star(x,y,r,k=gold,d=0){at(x,y,d,r/12,()=>path('M0 -14 Q1 -1 11 0 Q1 1 0 14 Q-1 1 -11 0 Q-1 -1 0 -14Z',k,k))}
function card(x,y,r=0,s=1,k=a){at(x,y,r,s,()=>{path('M-30 -44H30V44H-30Z',k);L([[-24,28],[-24,-37],[24,-37],[24,28]],k,1);star(0,-3,13,k);L([[-15,34],[15,34]],gold)})}
function ring(r,N=12,k=a){each(N,(i,d)=>at(0,0,d+u*.22,1,()=>L([[r,0],[r+(i%3?5:14),0]],k)));O(0,0,r-5,k)}
function wing(x,y,r,s){at(x,y,r,Math.abs(s),()=>{c.scale(Math.sign(s),1);each(6,i=>at(0,0,i*.175,1-i*.045,()=>path('M0 0 Q50 -27 126 -75 Q100 -8 0 0Z',i%2?a:gold)))})}
function heart(x,y,s,k=b){at(x,y,0,s,()=>path('M0 34 C-86 -22 -22 -60 0 -25 C22 -60 86 -22 0 34Z',k))}
function flag(x,y,s){at(x,y,0,s,()=>{L([[0,81],[0,-84]],gold,3);O(0,-89,4,gold);let w=S(u*3+x)*15;path('M2 -78 q40 -20 78 '+w+' t78 0 v74 q-38 20 -78 0 t-78 '+(-w)+'Z',a);star(70,-43+w,17,b)})}
function shield(x,y,s){at(x,y,0,s,()=>{path('M0 -65L55 -47Q60 36 0 68Q-60 36 -55 -47Z',a);O(0,-5,31,b);oval(0,-5,14,31,b);L([[-30,-5],[30,-5]],b);L([[0,-35],[0,25]],b)})}
each(33,(i,d)=>{let r=65+(i*67%231);c.save();c.globalAlpha*=.35*z;star(r*C(d+u*.1),r*.57*S(d+u*.1),1+i%3,a);c.restore()})

const J=v%2,D=[-1,1],step=(start,d=.25)=>ease((t-start)/d),fade=(k,f)=>{c.save();c.globalAlpha*=clamp(k);f();c.restore()},trace=(N,fn,k=a,w=1.6)=>L(Array.from({length:N},(_,i)=>fn(i/(N-1))),k,w);
function plume(x,y,r,s){at(x,y,r,s,()=>{path('M0 39 Q-25 1 0 -44 Q27 -6 0 39Z',a);L([[0,53],[0,-32]],gold);each(5,i=>L([[0,i*10-8],[11,i*10-20]],b,1))})}
function eagle(x,y,r,s,f){at(x,y,r,s,()=>{D.forEach(j=>{c.save();c.scale(j,1);at(12,-4,.53*S(f),1,()=>{each(8,i=>at(0,0,.122*i+.09*S(f-i*.3),1-i*.05,()=>path('M0 0 Q61 -45 138 -66 Q129 -36 81 -23 L88 -21 Q50 6 0 16Z',i%2?a:gold)));path('M0 -9Q46 -48 96 -45Q64 -9 13 17Z')});c.restore()});path('M-12 -28Q-7 -46 19 -36L29 -26L14 -26L9 18L26 53L0 45L-26 53L-10 15Z');O(9,-33,2,b);L([[-7,-8],[0,7],[8,-8]],gold)})}
function page(x,y,r,s){at(x,y,r,s,()=>{path('M-50 -65H29L50 -44V65H-50Z');L([[29,-65],[29,-44],[50,-44]],gold);each(5,i=>L([[-33,i*12-31],[i===4?4:29,i*12-31]],b,1));O(24,41,14,gold);star(24,41,8)})}
function snow(x,y,r,s){at(x,y,r,s,()=>each(6,(_,d)=>at(0,0,d,1,()=>{L([[0,0],[30,0]],a);L([[25,-7],[17,0],[25,7]],b)})))}
function comet(x,y,r,s){at(x,y,r,s,()=>{each(3,i=>L([[-110-i*19,10*i-10],[0,0]],i===1?gold:a,1));star(0,0,14,b)})}
function flutter(N){each(N,i=>plume((i%2?1:-1)*(68+i*15)+25*S(u+i),-181+((t*294+i*61)%355),i+u,.24+i%3*.1))}

function ribbon(x,y,r,s,k=a){at(x,y,r,s,()=>{each(2,i=>{let pts=[];for(let j=0;j<=48;j++)pts.push([j*3,13*S(j*.14-2*u)+i*24]);for(let j=48;j>=0;j--)pts.push([j*3,13*S(j*.14-2*u)+(i+1)*24]);line(pts,i?b:k,1,true)});L([[0,-10],[0,114]],gold,3);star(0,-13,6)})}
function flower(x,y,r,s,k=a){at(x,y,r,s,()=>{each(8,(i,d)=>at(0,0,d,1,()=>path('M0 0 Q-14 -21 0 -35 Q14 -21 0 0Z',i%2?k:b)));oval(0,0,6,6,gold,true)})}
function moon(x,y,s){at(x,y,0,s,()=>path('M19 -54 A57 57 0 1 0 55 18 Q-23 38 19 -54Z',gold))}
function ship(x,y,r,s){at(x,y,r,s,()=>{path('M-88 0Q0 21 88 0L54 28H-57Z');L([[0,-111],[0,6]],gold);path('M-7 -93 Q-25 -49 -69 -9H-7Z',b);path('M6 -94Q63 -50 65 -9H6Z');each(5,i=>O(i*20-40,17,2,gold));star(28,-33,10);ribbon(0,-112,0,.22)})}
function water(y){each(4,i=>trace(70,k=>[k*522-261,y+i*12+6*S(k*26+u*2+i)+4*C(k*38-u)],i%2?a:b,1.4))}
function cat(x,y,r,s){at(x,y,r,s,()=>{trace(30,k=>[20+53*k,40-60*k+22*S(k*6+u)],a,4);oval(0,19,35,39,a);path('M-40 -30L-43 -67L-14 -48Q0 -52 15 -48L44 -66L39 -26Q42 12 0 10Q-45 10 -40 -30Z');D.forEach(j=>{oval(j*16,-21,4,1+6*Math.abs(C(u)),gold,true);each(3,i=>L([[j*22,-10+i*4],[j*54,-17+i*10]],b,1));oval(j*16,51,12,8,a)});L([[-5,-12],[0,-8],[5,-12]],gold);star(0,20,8,b)})}
function stamp(x,y,p){at(x,y,0,p,()=>{O(0,0,24,b);O(0,0,19,gold);star(0,0,13);D.forEach(j=>path('M0 21L'+j*12+' 43L'+j*19+' 18Z',b))})}
const trails=(x,y,k=a)=>each(4,i=>L([[x-115-i*12,y+9*i],[x-54,y+5*i]],k,1));

let sec=t*2;
const beat=(time,d=.15)=>Math.exp(-(((sec-time)/d)**2)),pulse=(x,y,time,k=a)=>burst(x,y,(sec-time)/.43,k,17,77);
function bell(x,y,r,s){at(x,y,r,s,()=>{O(0,-43,7);path('M-38 21Q-23 7 -24 -13A24 24 0 0 1 24 -13Q23 7 38 21Z',gold);O(8*S(u*4),30,7,b);L([[-29,13],[29,13]],a)})}
function tower(x,y,s){at(x,y,0,s,()=>{path('M-27 57V-37L0 -96L27 -37V57Z');L([[-27,-37],[27,-37]],gold);each(3,i=>L([[i*16-16,-17],[i*16-16,11]],gold,4));star(0,-96,7)})}
function butterfly(x,y,d,s){at(x,y,d,s,()=>{D.forEach(j=>{c.save();c.scale(j*(.52+.44*S(u*6+x*.01)),1);path('M0 0C35 -73 82 -36 27 4C54 39 13 53 0 0Z',j===1?a:b);O(24,-14,6,gold);L([[0,0],[11,-24]],gold);c.restore()})})}
function fish(x,y,d,s){at(x,y,d,s,()=>{path('M-31 0Q1 -33 44 0Q1 33 -31 0Z');O(24,-3,3,gold);at(-31,0,S(u*4)*.5,1,()=>path('M0 0L-23 -18Q-16 0 -23 18Z',b));L([[-5,0],[7,6]],b)})}
function noteMark(x,y,r,s){at(x,y,r,s,()=>{oval(0,0,12,8,gold,true);L([[9,0],[9,-49],[28,-37]],a,3)})}
function gear(x,y,r,s){at(x,y,r,s,()=>{each(12,(_,d)=>at(0,0,d,1,()=>L([[-10,-44],[-8,-56],[8,-56],[10,-44]],a)));O(0,0,44);O(0,0,31,gold);each(6,(_,d)=>at(0,0,d,1,()=>L([[0,10],[0,31]],b,3)));O(0,0,10)})}
function leaf(x,y,r,s){at(x,y,r,s,()=>{path('M0 0Q-23 -25 7 -54Q29 -24 0 0Z');L([[0,0],[6,-40]],gold,1)})}
function ripple(x,y,d){fade(1-d,()=>oval(x,y,86*d,16*d,a))}
function sparkles(x,y,i){each(6,k=>star(x+36*C(k+i+u),y+34*S(k+i+u),2+2*S(k+u),gold))}

function five(x,y,r,k=gold,angle=0){at(x,y,angle,r/100,()=>{let pts=[];each(11,i=>{let d=i*T/10,R=i%2?40:100;pts.push([R*S(d),-R*C(d)])});line(pts,k,2,true)})}
function crown(x,y,s){at(x,y,0,s,()=>{path('M-67 -30L-33 -6L0 -56L33 -6L67 -30L52 32H-52Z',gold,'#83162c');L([[-54,17],[54,17]],gold,4);each(3,i=>star(i*38-38,6,7,a));O(0,-65,6,gold)})}
function book(x,y,s){at(x,y,0,s,()=>{D.forEach(j=>{c.save();c.scale(j,1);path('M0 6Q58 -14 113 4V-75Q54 -94 0 -71Z',a);each(4,i=>trace(20,k=>[12+87*k,-55+12*i-8*S(k*3)],gold,1));c.restore()});each(4,i=>{let r=clamp((t-i*.11)*3);at(0,0,-.12*S(r*3),1,()=>{c.scale(C(r*Math.PI),1);path('M0 0Q68 -22 109 -5V-80Q53 -100 0 -73Z',b)})})})}
function yarn(x,y,r,s){at(x,y,r,s,()=>{oval(0,0,39,39,'#201429',true);O(0,0,39);each(6,i=>oval(0,0,39,9+i%3*7,i%2?a:b,false,i*.58))})}
function skyline(y){each(9,i=>tower((i-4)*50,y+180*(1-step(i*.04)),.4+.33*Math.abs(S(i*2))));water(y+46)}
function redflag(x,y,r,s){at(x,y,r,s,()=>{L([[0,-9],[0,178]],gold,4);five(0,-16,9);each(32,i=>{let k=i/32,w=12*S(k*7-u*2)*k;L([[5*k*32+3,w],[5*k*32+3,w+89]],'#c32632',5.5)});trace(40,k=>[160*k,88+12*S(k*7-u*2)*k],gold);five(43,38+3*S(2-u*2),23)})}
function hammer(x,y,r,s){at(x,y,r,s,()=>{path('M-56 57L28 -35L39 -22L-43 70Z',gold,gold);path('M-7 -51L19 -68L61 -25L39 -5Z',gold,gold);path('M-45 -72C-91 28 7 81 65 4C32 113 -120 38 -45 -72Z',gold,gold)})}
function trail(k,x,y,d){each(14,i=>fade(1-i/14,()=>star(x-i*10*C(d),y-i*10*S(d),7-i*.46,k)))}

function halo(x,y,r,k){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k+'88');g.addColorStop(1,k+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function spark(x,y,d,k){let p=clamp((sec-d)/.68);fade(1-p,()=>each(18,(i,w)=>{let r=(64+i%7*13)*ease(p);L([[x+r*C(w),y+r*S(w)+68*p*p],[x+(r-10)*C(w),y+(r-10)*S(w)+68*p*p]],i%2?k:gold,1.6)}))}
function crest(x,y,s){at(x,y,0,s,()=>{path('M-50 -59H50L43 18Q40 43 0 68Q-40 43 -43 18Z',gold);path('M-40 -48H40L33 16Q30 33 0 55Q-30 33 -33 16Z',a);star(0,-5,23)})}
function spear(x,y,d,s){at(x,y,d,s,()=>{L([[0,-56],[0,66]],gold,4);path('M0 -94L-14 -49L0 -56L14 -49Z',a);L([[0,-91],[0,-56]],b);each(5,i=>L([[-4,36+5*i],[4,39+5*i]],a));trace(24,k=>[42*k,-45+9*S(k*6-u*3)*k],a,5)})}
function mill(scale){at(0,0,0,scale,()=>each(9,i=>{let x=(i-4)*50;at(x,78+155*(1-step(.026*i,.36)),0,1,()=>{path('M-25 39V-19L25 -42V39Z',gold,'#431923');if(i===1||i===7){path('M-14 -27L-9 -104H4L9 -37Z',a,'#411623');each(8,k=>{let p=(k/8+t*1.3)%1;fade(.49*(1-p),()=>O(-2+35*p,-112-p*69,4+12*p,b))})}each(3,k=>L([[-15+15*k,0],[-15+15*k,11]],gold,4))})}))}
function badge(x,y,s){at(x,y,0,s,()=>{oval(0,0,84,84,'#a51923',true);O(0,0,84,gold);O(0,0,78,gold);hammer(0,0,0,.79);five(0,-106,15)})}
function atom(x,y,s,d){at(x,y,d,s,()=>{each(3,(i,w)=>at(0,0,i*Math.PI/3,1,()=>{let r=133*step(.02,.38)+12*beat(.94),phi=u*2+w;oval(0,0,r,r*.34,i===1?b:a);each(19,k=>{let f=phi-k*.039;fade(1-k/19,()=>oval(r*C(f),.34*r*S(f),6-.27*k,6-.27*k,a,true))});halo(r*C(phi),r*.34*S(phi),24,a);pulse(r*C(phi),r*.34*S(phi),.34+i*.24)}));halo(0,0,44+51*beat(.94),b);each(7,(i,w)=>{let r=(i?11:0)*(1+beat(.94));oval(r*C(w+u),r*S(w+u),7,7,i%2?a:b,true)})})}
function rose(x,y,r,s){at(x,y,r,s,()=>{each(7,(i,w)=>at(0,0,w,1,()=>path('M0 0C-39 -14 -18 -53 0 -36C18 -53 39 -14 0 0Z',i%2?a:b)));star(0,0,12)})}
const R=(N,f)=>each(N,(i,d)=>at(0,0,d+u*.17,1,()=>f(i,d))),pop=(i=0)=>step(.08+i*.065,.23)+.13*beat(.58+i*.13),X=(i,N,w)=>(i-(N-1)/2)*w;
function peaks(y,p){each(3,i=>{let x=X(i,3,122),Y=y+94-(i==1?172:104)*p;path('M'+(x-125)+' '+(y+94)+'L'+x+' '+Y+'L'+(x+125)+' '+(y+94)+'Z',a);L([[x-34,Y+32],[x-14,Y+40],[x,Y+22],[x+12,Y+42],[x+26,Y+28]],gold)})} 
function sun(y,r){halo(0,y,r*1.7,gold);O(0,y,r,gold);each(32,(i,d)=>L([[r*C(d),y+r*S(d)],[(r+15+9*S(u*3+i))*C(d),y+(r+15+9*S(u*3+i))*S(d)]],gold))}
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(2.56,.42)**2;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function tail(fn,d=.19,k=a){each(15,i=>fade(.8-i*.052,()=>L([fn(sec-i*d/15),fn(sec-(i+1)*d/15)],k,4-i*.23)))}
function buttonDisc(x,y,r,s){at(x,y,r,s,()=>{oval(0,0,28,'#38223e',true);O(0,0,28);O(0,0,23,b);D.forEach(j=>D.forEach(k=>O(j*7,k*7,3,gold)));L([[-7,-7],[7,7]],b);L([[7,-7],[-7,7]],b)})}
function kitten(x,y,r,s,p){at(x,y,r,s,()=>{c.scale(1+.16*p,1-.16*p);cat(0,0,0,1);D.forEach(j=>at(j*21,19,-j*p*1.4,1,()=>{path('M-7 0V-25Q0 -39 7 -25V0Z');oval(0,-24,4,4,b,true)}))})}
function lantern(x,y,r,s){at(x,y,r,s,()=>{halo(0,0,68,gold);oval(0,0,26,36,'#852f35',true);O(0,0,18,gold);D.forEach(j=>{oval(0,0,12,36,gold);L([[-16,j*32],[16,j*32]],gold,6)});trace(10,k=>[k*9*S(u*3),36+20*k],a,3)})}
function scroll(x,y,r,s,p){at(x,y,r,s,()=>{let w=97*p;line([[-w,-61],[w,-61],[w,61],[-w,61]],'#242039',1,true);D.forEach(j=>{L([[w*j,-66],[w*j,66]],gold,9);L([[-w,61*j],[w,61*j]])});each(6,i=>L([[-w*.78,i*14-39],[w*(i===5?.21:.76),i*14-39]],b))})}
function crate(x,y,r,s){at(x,y,r,s,()=>{path('M-27 -27H27V27H-27Z');L([[-22,-22],[22,22]],gold,4);L([[22,-22],[-22,22]],gold,4)})}
function twinkle(x,y,s){halo(x,y,28+27*beat(s),gold);star(x,y,8+13*beat(s),gold,u)}
function liquid(y){water(y);each(8,i=>{let x=X(i,8,53);fade(.46,()=>L([[x,y+56+7*S(i+u*3)],[x+24,y+56+7*S(i+u*3)]],b))})}
function tent(x,s,j){let p=B(s,1.37)**.6;trace(60,k=>[x+j*(k*62*S(k*7-u)+k*26),78-p*k*210],a,12);each(14,i=>{let k=i/14;O(x+j*(k*62*S(k*7-u)+k*26)+6,78-p*k*210,2,gold)})}
if(v===50){
let k=0,s=.38+.07*(k%5),p=A(s,.83)-A(1.36,.94),hop=S(P*p),lift=hop*(k===1?122:171),x=-29+34*S(u),y=59+9*S(2*u),vio='#bd97ff',peach='#ffbe7e',a1=(k===1?.45*S(4*P*p):-.32*S(T*p)),sw=u*1.32;
function planet(x,y,r,d,j){at(x,y,d,r,()=>{let color=j%2?gold:vio;halo(0,0,51,color);oval(0,0,17,17,'#31254e',true);O(0,0,17,color);oval(0,0,31,7,peach,false,-.21);star(-6,-7,6,ice2)})}
const ice2='#fffde9';
each(44,i=>{let d=i*2.4+u*.08,r=1+2*S(u+i)**2;fade(.62,()=>star(287*C(d)*(i%5+5)/9,161*S(d),r,i%2?gold:vio))});
at(x,y,a1,m,()=>{if(k===19)c.translate(-345*exit,0);L([[132,0],[278,-48]],gold,12);L([[155,-7],[266,-43]],vio,4);path('M-156 0Q-133 113 0 108Q133 113 156 0Z',vio,'#271c45');oval(0,0,156,67,'#15132e',true);oval(0,0,156,67,gold);each(5,i=>{trace(71,l=>{let w=l*9+i*1.257-sw;return[142*l*C(w),59*l*S(w)]},i%2?gold:vio,1.7)});halo(0,0,69,vio);
if(k===15){let q=E(s,.49);at(0,0,.05,q,()=>{path('M-92 5C-132 -29 -37 -45 3 -28C75 -56 120 8 74 22C42 61 -59 48 -92 5Z',ice2,'#fff0cf');oval(0,0,34,24,'#ff9433',true);star(-13,-8,9,ice2)})}
if(k===16)each(3,i=>{let b=s+i*.23;oval(0,-14*i-185*(1-A(b,.36)**2),87,33,peach,true);oval(0,-14*i-185*(1-A(b,.36)**2),87,33,gold);pulse(0,-14*i,b+.36)});
if(k===17){let d=99*C(3*u),e=42*S(3*u);L([[d,e],[d+90,e-178]],gold,11);oval(d,e,29,14,peach);pulse(d,e,.88)}
});
each(3,i=>fade(.57,()=>trace(65,l=>[x+X(i,3,58)+S(l*10-u*2+i)*((k===10?53:13)+l*9),y-36-176*l*m],i===1?gold:vio,k===11?6:1.75)));
if(k===11||k===12||k===13||k===14||k===18)each(22,i=>{let h=(t*1.37+i*.618)%1,d=i*2.4+u*1.21,r=53+161*h,xx=x+r*C(d),yy=y-213*h;fade(S(P*h),()=>{
if(k===13)oval(x,yy,103*h,29*h,i%2?gold:vio);
else if(k===11)trace(51,l=>[x+(i-11)*9+38*S(l*8+u+i*.1),y-l*206*h],i%2?peach:vio,1);
else if(k===12)flower(xx,yy,u+i,.56*h);
else if(k===14)star(xx,y-219*S(P*h),11*h,gold,d);
else star(x+243*p*C(d),y-37+139*p*S(d),12*(1-p),ice2,d)})});
each(k===6?6:k===9?10:2,i=>{let d=sw+i*P,b=s+i*.082,l=A(b,.71),px=x+151*C(d),py=y-105+53*S(d),r=1;
switch(k){
case 0:px=x+110*(i?1:-1)*C(P*p);py=y-lift*.87+(i?1:-1)*43*hop;r=1.78;break;
case 1:py=y-154*Math.abs(S(T*p));px=x+103*C(2*T*p+i*P);break;
case 2:px=x+191*C(d);py=y-64+93*S(d);r=1.56;break;
case 3:px=x+((p+.15*i)%1)*269;py=y-96*S(P*p)+66*p;break;
case 4:px=x+(i?1:-1)*264*(1-p);py=-181+231*p*p-92*B(s+.83,.46);break;
case 5:r=1.52;px=x+147*C(d)*(1-.65*hop);break;
case 6:d=sw+i*T/6;px=x+199*C(d);py=y-108+60*S(d);r=.74;break;
case 7:px=x+157*C(i*P+P*t);py=y-128;r=1.78;break;
case 8:px=x+217*C(2*d+i*P);py=y-96+79*S(d);break;
case 9:px=x+184-248*l+64*C(i);py=-198+245*l*l;r=.46*(1-l);pulse(px,44,b+.71);break;
case 19:px-=345*exit;break}
if(k===8||k===5||k===9)L([[px,py],[px+43*S(d),py-32]],vio,3);
planet(px,py,r*m,d*.32,i)});
if(k===18||k===7)halo(x,y-107,1+137*beat(k===7?1:s+.43),ice2);
if(k<5)spray(x,y,s+.83,gold,.86)
}else{
let k=v%5;const silk='#fff2d7',red='#ff5368',mint='#8edbbf';
function bloom(x,y,r,s){at(x,y,r,s,()=>{each(10,(i,d)=>at(0,0,d,1,()=>{path('M0 0Q-39 -38 0 -79Q39 -38 0 0Z',i%2?gold:a,i%2?'#651f41':'#382342');each(7,j=>L([[-11*S(j*.48),-18-j*7],[11*S(j*.48),-21-j*7]],silk,1))}));flower(0,0,-r,.89)})}
function swirl(x,y,sz,rot,squash){at(x,y,rot,sz,()=>{c.scale(1,squash);each(4,(i,d)=>{let f=l=>[211*l*C(d+5*l-u),211*l*S(d+5*l-u)];trace(90,f,i%2?a:b,2);each(36,j=>{let [xx,yy]=f(j/36);star(xx+14*S(j*7),yy+12*C(j*5),2+4*S(j+u)**2,j%3?a:gold,j+u)})});halo(0,0,101,gold);star(0,0,40,silk,u)})}
function ghost(x,y,d,s,i){at(x,y,d,s,()=>{halo(0,-16,97,a);let p='M-41 21V-21A41 41 0 0 1 41 -21V21';for(let j=0;j<=18;j++)p+='L'+(41-j*4.55+8*S(u*3))+' '+(52+10*S(j+u*4));path(p+'Z',a,'#163245');D.forEach(j=>{oval(14*j,-21,6,1+11*Math.abs(C(u+i)),silk,true);at(39*j,6,j*.62*S(3*u+i),1,()=>oval(9*j,0,12,20,a))});oval(0,1,5,8+3*S(u*4),gold)})}
function guard(x,y,d,s){at(x,y,d,s,()=>{shield(0,0,1);D.forEach(j=>each(4,i=>O(j*(47-i*4),-33+i*18,2,gold)))})}
function clock(x,y,r,hand){at(x,y,0,r,()=>{ring(134,60);O(0,0,119,gold);each(12,(i,d)=>star(103*C(d),103*S(d),i%3?4:9));L([[67*S(hand*.23),-67*C(hand*.23)],[0,0],[99*S(hand),-99*C(hand)]],silk,4);O(0,0,9,gold)})}
switch(v){
case 0:each(9,i=>{let x=X(i,9,58),d=.08+i*.14;L([[x-29,0],[x-29+58*E(d,.21),0]],gold);bloom(x,0,u*.3,.37*E(d,.37));if(sec>d&&sec<d+.25)at(x,99-202*A(d,.25),.24,1,()=>{O(0,-59,4);L([[0,-55],[0,68]],silk,3)})});break
case 1:each(3,(i,d)=>{let p=d+u,x=161*C(p),y=91*S(p);bloom(x,y,-2*u,m*(.83+.19*S(p)));noteMark(x,y-81,.3*S(u),.71*z)});break
case 2:each(3,i=>trace(88,l=>[512*l-256,71*S(8*l-u)+i*14],i?gold:a));each(5,i=>{let p=(t+i*.2)%1;bloom(512*p-256,71*S(8*p-u)+14,u,.62*S(P*p))});break
case 3:each(13,i=>{let d=i*T/13,p=E(i*.048,.6),r=272-153*p+242*exit;bloom(r*C(d+u*.3),.83*r*S(d+u*.3),-u,.39*p)});bloom(0,0,u*.39,h);break
case 4:ring(159*m,48);bloom(0,0,-u*.21,m*1.53);each(2,i=>{let d=i*P+u*1.5;trace(50,l=>[173*C(d-l*m*3),170*S(d-l*m*3)],i?a:gold,3);star(173*C(d),170*S(d),16)});break
case 5:swirl(0,0,1.33*m,.16*S(u),.55+.08*S(u));break
case 6:swirl(0,0,.89*m,-.31,.61);each(3,(i,d)=>{let f=s=>[261*C(d+5*s),129*S(d+5*s)];tail(f,.28);twinkle(...f(sec),.49+i*.38)});break
case 7:D.forEach(j=>swirl(j*177*(1-E(.21,.81)),j*56*S(u),.62*m,j*u,.75));pulse(0,0,1);if(t>.48)swirl(0,0,1.25*E(1,.74),.14,.54);break
case 8:swirl(0,0,1.32*m,.34*S(u),.09+.56*Math.abs(C(u)));each(2,i=>pulse(0,0,.5+i));break
case 9:swirl(0,0,1.21*m,.1,.62);each(12,(i,d)=>{let p=E(.41+i*.073,.46);five(252*p*C(d+u),156*p*S(d+u),14*p,gold,d+u)});break
case 10:case 11:case 12:case 13:case 14:
if(k===0){moon(174,-105,m);L([[-282,107],[282,107]],b)}
if(k===1)lantern(0,82,.19*S(u),1.44*m);
if(k===4){oval(0,0,211,149,gold);oval(0,0,220,159,a)}
each(3,i=>{let s=.09+i*.23,p=E(s,.68),d=i*T/3+u,x=X(i,3,151),y=19*S(u*2+i),r=.17*S(i+u),sc=1.35*p;
if(k===0){at(x,106,0,1,()=>path('M-39 0V-51A39 39 0 0 1 39 -51V0Z'));y+=104-142*p}
if(k===1){x*=p;y+=97-157*p}
if(k===2){x=213*S(u-i*.42);y=97*C(2*u-i*.84);sc*=1-i*.16}
if(k===3){x=171*C(d);y=97*S(d);sc*=.83+.29*S(d)}
if(k===4){x*=.82;y-=193*exit}
each(9,j=>fade(.3-j*.031,()=>oval(x+16*S(j+u*3),y+37+j*11,31-j*3,14,a)));ghost(x,y,r,sc,i)});break
case 15:case 16:case 17:case 18:case 19:
each(3,i=>{let s=.15+.2*i,p=E(s,.51),x=X(i,3,134),y=0,d=0;
if(k===0)x*=2.75-1.75*p;
if(k===1){let l=A(s,.49),g=A(s+.49,.52);card(x+118*g,-244+173*l-220*g,g*5,.72);pulse(x,-68,s+.49);y=18*beat(s+.49)}
if(k===2){x+=61*S(u+i*.51);y=83*C(u+i*.51);d=.41*S(u+i);pulse(x,y,s+.55)}
if(k===3){y=271*(1-p);x*=1.55-.65*h;d=(i-1)*.23*h}
if(k===4){x=164*C(i*T/3+u);y=91*S(i*T/3+u);d=.15*C(u)}
guard(x,y,d,1.23*(k===1?m:p));if(k===0||k===3)spray(x,21,s+.48,b,.58)});break
case 20:peaks(43,m);D.forEach(j=>gear(152*j,27,u*j,1.28*m));clock(0,-11,m,u*2);break
case 21:clock(0,0,m,-1.8+1.8*E(0,1));D.forEach(j=>{bell(j*207,-21,j*.81*S(u*3)*z,1.39*m);ripple(j*211,71,A(.9,.84))});break
case 22:peaks(60,m);each(5,i=>gear(X(i,5,94),128-(187-56*Math.abs(i-2))*E(i*.18,.53),i%2?u:-u,m));sun(-122,28*h);break
case 23:clock(0,-54,m*.86,u);at(0,-71,.93*S(u),m,()=>{L([[0,0],[0,203]],gold,5);gear(0,203,u,.72)});break
case 24:D.forEach(j=>gear(j*188,0,j*(u-7*h),1.11*m));clock(0,0,m,u-13*h);pulse(0,0,.88);break
case 25:case 26:case 27:case 28:case 29:{
function fan(x,y,r,w,s){at(x,y,r,s,()=>{each(17,i=>at(0,0,X(i,17,w*.147),1,()=>{path('M0 0L-16 -191Q0 -202 16 -191Z',i%2?gold:a,i%2?'#5f2548':'#382642');L([[0,0],[0,-116]],gold,3);star(0,-167,9,i%2?a:gold);L([[-13,-149],[13,-149]],silk)}));buttonDisc(0,0,u,.6)})}
if(k===0)fan(0,117,.18*S(u),m-exit,1.39);
if(k===1)D.forEach(j=>fan(j*69,103,j*(.41+.32*S(u)),E(j<0?.06:.3,.47),1.07));
if(k===2){fan(-113,126,-.16+.6*B(.54,.61),m,1.09);each(14,i=>{let p=A(.42+i*.046,.91);leaf(-94+387*p,28-139*p+41*S(7*p+i),i+u,p)})}
if(k===3)each(5,i=>fan(X(i,5,101),55+56*C(i*3),X(i,5,.22),E(i*.18,.51),.65))
if(k===4){D.forEach(j=>fan(0,21,j*(1.24+.46*S(u*2)),m,.89));butterfly(0,-18-169*exit,.2*S(u),m*1.1)}break}
case 30:case 31:case 32:case 33:case 34:{
let s=[.45,.61,.58,.92,.49][k],f=E(s,.89),N=k===0?8:14;
each(N,(i,d)=>{let p=E(s+i*.013,.68),dx=0,dy=0,r=0;
if(k===0){dx=22*p*C(d);dy=17*p*S(d)}
if(k===1)dx=Math.sign(C(d))*86*f;
if(k===2){dy=449*A(s+.031*i,.82)**2;r=p*C(i)}
if(k===3){dx=145*C(d)*p;dy=62*S(d)*p;r=.26*S(i)*p}
if(k===4){dx=95*C(d)*(p-.73*B(1.08,.63));dy=72*S(d)*p}
at(dx,dy,r,1,()=>{let coords=l=>[153*C(l),137*S(l)],end=d+T/N;let pts=[[0,0],[40*C(d+.14),36*S(d+.14)],[81*C(d-.035),79*S(d-.035)],coords(d),coords(end),[81*C(end-.035),79*S(end-.035)],[40*C(end+.14),36*S(end+.14)],[0,0]];line(pts,i%2?'#332339':'#1d253e',1,true);c.clip();oval(0,0,146,129,gold);D.forEach(j=>{L([[j*23,-12],[j*71,-41]],a,7);oval(44*j,-5,9,15,silk,true)});trace(24,l=>[100*l-50,76-24*S(P*l)],a,4);fade(p,()=>L(pts,silk,1.4))})});pulse(0,0,s);if(k===4)pulse(0,0,1.45);break}
case 35:case 36:case 37:case 38:case 39:{
function bronze(x,y,r,s){at(x,y,r,s,()=>{oval(0,0,79,'#512b22',true);O(0,0,79,gold);O(0,0,59,a);each(24,(i,d)=>star(69*C(d),69*S(d),4,gold,d));L([[-41,28],[0,-41],[41,28]],gold,8)})}
if(k===2)each(5,i=>bronze(X(i,5,99),293-237*E(i*.17,.48),.1*S(i+u),.84));
if(k===3){sun(-63,59*m);D.forEach(j=>gear(j*113,71,u*2,1.34*m))}
if(k===1)spray(0,113,.64,gold,1.52);
D.forEach(j=>each(12,i=>{let d=.17+i*.214,ss=.035+i*.073+(k===0&&j===1?.27:0),p=E(ss,.31),w=k===4?211:164;at(j*w*S(d),132*C(d),-j*(d+.39),p,()=>{leaf(0,0,.22,.86);leaf(0,0,-.56,.66)})}));
bronze(k===1?-291+291*E(0,.64):0,k===2?-69:k===1?19-74*B(0,.64):0,k===1?u*1.58*(1-m):.18*S(u),k===2?.89:1.19*m);if(k===4)crown(0,-127+15*beat(1.39),E(.86,.49));break}
case 40:case 41:case 42:case 43:case 44:{
let x=0,y=34,rot=0,flap=2*u,scale=1.47*m;
if(k===0){y-=223*(1-E(0,.81));flap+=.38*S(u);crown(0,95-151*E(.72,.51),.72*m)}
if(k===1){x=-263+509*t;y=-26+94*S(P*t);rot=.24*C(u);crown(t<.5?0:x,117-97*E(1,.84),.76)}
if(k===2){x=79*S(u);rot=.27*S(u);each(17,i=>{let p=(i*.416+t)%1;plume(247*C(i*7)+32*S(p*8),-180+374*p,i+u,.62*S(P*p))})}
if(k===3){crest(0,70,1.34*m);flap=u*1.57;scale=1.31*m;crown(0,-202+127*E(.41,.64),.88*m);pulse(0,-83,1.05)}
if(k===4){each(2,i=>{let pts=[];each(100,j=>{let l=(j<50?j:99-j)/49;pts.push([491*l-247,29*S(l*8-2*u)+(i+(j<50?0:1))*65-53])});line(pts,i?'#c51d42':'#fff4dd',1,true)});scale=1.36*m;crown(0,-75,.7*h)}
eagle(x,y,rot,scale,flap);break}
case 45:case 46:case 47:case 48:case 49:{
let count=[3,2,6,4,9][k],gap=[.38,.52,.19,.26,.157][k];each(count,i=>{let s=.32+i*gap,p=A(s,.81),x=[-144+144*i,122*(i?1:-1),146*C(i*P/3),i%2?139:-139,199*S(i*4)][k],y=[-69+71*(i%2),-87,83*S(i*P/3),-92+67*Math.floor(i/2),-33+73*C(i*5)][k],col=colors[i%5];
if(sec<s){let r=A(s-.31,.31);if(r>0){let x0=k===3?-x:x*.73;L([[x0+(x-x0)*r,y+(203-y)*(1-r)+33],[x0+(x-x0)*r,y+(203-y)*(1-r)]],gold,3)}return}
halo(x,y,88*beat(s),col);fade(1-p*p,()=>each(44,(j,d)=>{let r=(k===1?142:k===4?86:108)*(.61+.39*S(j*45)**2),f=l=>{let v=d+(k===2?l*2.9:0);return[x+r*C(v)*ease(l),y+r*S(v)*ease(l)+(k===1?214:72)*l*l]};trace(9,l=>f(Math.max(0,p-l*(k===1?.28:.11))),j%4?col:gold,2);star(...f(p),3+2*S(j+u),silk)}))});break}
}}c.restore()}

return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}}}})();
sources.extras16=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**3;
function line(p,c=gold,w=1.8,fill=false){
 ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=w;ctx.strokeStyle=c;if(fill){ctx.fillStyle=c;ctx.fill()}else ctx.stroke()
}
function oval(x,y,w,h,c,fill=false,r=0){ctx.beginPath();ctx.ellipse(x,y,Math.abs(w),Math.abs(h),r,0,T);ctx.lineWidth=1.8;ctx.strokeStyle=c;ctx.fillStyle=c;fill?ctx.fill():ctx.stroke()}
function local(x,y,r,s,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);fn();ctx.restore()}
function burst(x,y,q,c,n=18,R=70){
 if(q<=0||q>=1)return;
 ctx.save();ctx.globalAlpha*=1-q*q;for(let i=0;i<n;i++)local(x,y,i*2.4,1,()=>{const d=R*(.4+i%7*.1)*ease(q);line([[d*q,0],[d,0]],i%2?c:gold,i%3?1.6:3)});ctx.restore()
}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1.5-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;

const n=Math.floor(v/5),a='#a3daf9 #c79fff #74dfff #eaaafe #ffc47e #9bdeff #89d7ff #ff6a88 #ff5949 #7eefff #ffd989 #b1a2ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
c.shadowColor=a;
const L=(p,k=a,w=2)=>line(p,k,w),O=(x,y,r,k=a)=>oval(x,y,r,r,k),each=(N,f)=>{for(let i=0;i<N;i++)f(i,i*T/N)},at=local;
function path(s,k=a,fill='#111328'){let P=new Path2D(s);if(fill){c.fillStyle=fill;c.fill(P)}c.strokeStyle=k;c.lineWidth=2;c.stroke(P)}
function star(x,y,r,k=gold,d=0){at(x,y,d,r/12,()=>path('M0 -14 Q1 -1 11 0 Q1 1 0 14 Q-1 1 -11 0 Q-1 -1 0 -14Z',k,k))}
function card(x,y,r=0,s=1,k=a){at(x,y,r,s,()=>{path('M-30 -44H30V44H-30Z',k);L([[-24,28],[-24,-37],[24,-37],[24,28]],k,1);star(0,-3,13,k);L([[-15,34],[15,34]],gold)})}
function ring(r,N=12,k=a){each(N,(i,d)=>at(0,0,d+u*.22,1,()=>L([[r,0],[r+(i%3?5:14),0]],k)));O(0,0,r-5,k)}
function wing(x,y,r,s){at(x,y,r,Math.abs(s),()=>{c.scale(Math.sign(s),1);each(6,i=>at(0,0,i*.175,1-i*.045,()=>path('M0 0 Q50 -27 126 -75 Q100 -8 0 0Z',i%2?a:gold)))})}
function heart(x,y,s,k=b){at(x,y,0,s,()=>path('M0 34 C-86 -22 -22 -60 0 -25 C22 -60 86 -22 0 34Z',k))}
function flag(x,y,s){at(x,y,0,s,()=>{L([[0,81],[0,-84]],gold,3);O(0,-89,4,gold);let w=S(u*3+x)*15;path('M2 -78 q40 -20 78 '+w+' t78 0 v74 q-38 20 -78 0 t-78 '+(-w)+'Z',a);star(70,-43+w,17,b)})}
function shield(x,y,s){at(x,y,0,s,()=>{path('M0 -65L55 -47Q60 36 0 68Q-60 36 -55 -47Z',a);O(0,-5,31,b);oval(0,-5,14,31,b);L([[-30,-5],[30,-5]],b);L([[0,-35],[0,25]],b)})}
each(33,(i,d)=>{let r=65+(i*67%231);c.save();c.globalAlpha*=.35*z;star(r*C(d+u*.1),r*.57*S(d+u*.1),1+i%3,a);c.restore()})

const J=v%2,D=[-1,1],step=(start,d=.25)=>ease((t-start)/d),fade=(k,f)=>{c.save();c.globalAlpha*=clamp(k);f();c.restore()},trace=(N,fn,k=a,w=1.6)=>L(Array.from({length:N},(_,i)=>fn(i/(N-1))),k,w);
function plume(x,y,r,s){at(x,y,r,s,()=>{path('M0 39 Q-25 1 0 -44 Q27 -6 0 39Z',a);L([[0,53],[0,-32]],gold);each(5,i=>L([[0,i*10-8],[11,i*10-20]],b,1))})}
function eagle(x,y,r,s,f){at(x,y,r,s,()=>{D.forEach(j=>{c.save();c.scale(j,1);at(12,-4,.53*S(f),1,()=>{each(8,i=>at(0,0,.122*i+.09*S(f-i*.3),1-i*.05,()=>path('M0 0 Q61 -45 138 -66 Q129 -36 81 -23 L88 -21 Q50 6 0 16Z',i%2?a:gold)));path('M0 -9Q46 -48 96 -45Q64 -9 13 17Z')});c.restore()});path('M-12 -28Q-7 -46 19 -36L29 -26L14 -26L9 18L26 53L0 45L-26 53L-10 15Z');O(9,-33,2,b);L([[-7,-8],[0,7],[8,-8]],gold)})}
function page(x,y,r,s){at(x,y,r,s,()=>{path('M-50 -65H29L50 -44V65H-50Z');L([[29,-65],[29,-44],[50,-44]],gold);each(5,i=>L([[-33,i*12-31],[i===4?4:29,i*12-31]],b,1));O(24,41,14,gold);star(24,41,8)})}
function snow(x,y,r,s){at(x,y,r,s,()=>each(6,(_,d)=>at(0,0,d,1,()=>{L([[0,0],[30,0]],a);L([[25,-7],[17,0],[25,7]],b)})))}
function comet(x,y,r,s){at(x,y,r,s,()=>{each(3,i=>L([[-110-i*19,10*i-10],[0,0]],i===1?gold:a,1));star(0,0,14,b)})}
function flutter(N){each(N,i=>plume((i%2?1:-1)*(68+i*15)+25*S(u+i),-181+((t*294+i*61)%355),i+u,.24+i%3*.1))}

function ribbon(x,y,r,s,k=a){at(x,y,r,s,()=>{each(2,i=>{let pts=[];for(let j=0;j<=48;j++)pts.push([j*3,13*S(j*.14-2*u)+i*24]);for(let j=48;j>=0;j--)pts.push([j*3,13*S(j*.14-2*u)+(i+1)*24]);line(pts,i?b:k,1,true)});L([[0,-10],[0,114]],gold,3);star(0,-13,6)})}
function flower(x,y,r,s,k=a){at(x,y,r,s,()=>{each(8,(i,d)=>at(0,0,d,1,()=>path('M0 0 Q-14 -21 0 -35 Q14 -21 0 0Z',i%2?k:b)));oval(0,0,6,6,gold,true)})}
function moon(x,y,s){at(x,y,0,s,()=>path('M19 -54 A57 57 0 1 0 55 18 Q-23 38 19 -54Z',gold))}
function ship(x,y,r,s){at(x,y,r,s,()=>{path('M-88 0Q0 21 88 0L54 28H-57Z');L([[0,-111],[0,6]],gold);path('M-7 -93 Q-25 -49 -69 -9H-7Z',b);path('M6 -94Q63 -50 65 -9H6Z');each(5,i=>O(i*20-40,17,2,gold));star(28,-33,10);ribbon(0,-112,0,.22)})}
function water(y){each(4,i=>trace(70,k=>[k*522-261,y+i*12+6*S(k*26+u*2+i)+4*C(k*38-u)],i%2?a:b,1.4))}
function cat(x,y,r,s){at(x,y,r,s,()=>{trace(30,k=>[20+53*k,40-60*k+22*S(k*6+u)],a,4);oval(0,19,35,39,a);path('M-40 -30L-43 -67L-14 -48Q0 -52 15 -48L44 -66L39 -26Q42 12 0 10Q-45 10 -40 -30Z');D.forEach(j=>{oval(j*16,-21,4,1+6*Math.abs(C(u)),gold,true);each(3,i=>L([[j*22,-10+i*4],[j*54,-17+i*10]],b,1));oval(j*16,51,12,8,a)});L([[-5,-12],[0,-8],[5,-12]],gold);star(0,20,8,b)})}
function stamp(x,y,p){at(x,y,0,p,()=>{O(0,0,24,b);O(0,0,19,gold);star(0,0,13);D.forEach(j=>path('M0 21L'+j*12+' 43L'+j*19+' 18Z',b))})}
const trails=(x,y,k=a)=>each(4,i=>L([[x-115-i*12,y+9*i],[x-54,y+5*i]],k,1));

let sec=t*2;
const beat=(time,d=.15)=>Math.exp(-(((sec-time)/d)**2)),pulse=(x,y,time,k=a)=>burst(x,y,(sec-time)/.43,k,17,77);
function bell(x,y,r,s){at(x,y,r,s,()=>{O(0,-43,7);path('M-38 21Q-23 7 -24 -13A24 24 0 0 1 24 -13Q23 7 38 21Z',gold);O(8*S(u*4),30,7,b);L([[-29,13],[29,13]],a)})}
function tower(x,y,s){at(x,y,0,s,()=>{path('M-27 57V-37L0 -96L27 -37V57Z');L([[-27,-37],[27,-37]],gold);each(3,i=>L([[i*16-16,-17],[i*16-16,11]],gold,4));star(0,-96,7)})}
function butterfly(x,y,d,s){at(x,y,d,s,()=>{D.forEach(j=>{c.save();c.scale(j*(.52+.44*S(u*6+x*.01)),1);path('M0 0C35 -73 82 -36 27 4C54 39 13 53 0 0Z',j===1?a:b);O(24,-14,6,gold);L([[0,0],[11,-24]],gold);c.restore()})})}
function fish(x,y,d,s){at(x,y,d,s,()=>{path('M-31 0Q1 -33 44 0Q1 33 -31 0Z');O(24,-3,3,gold);at(-31,0,S(u*4)*.5,1,()=>path('M0 0L-23 -18Q-16 0 -23 18Z',b));L([[-5,0],[7,6]],b)})}
function noteMark(x,y,r,s){at(x,y,r,s,()=>{oval(0,0,12,8,gold,true);L([[9,0],[9,-49],[28,-37]],a,3)})}
function gear(x,y,r,s){at(x,y,r,s,()=>{each(12,(_,d)=>at(0,0,d,1,()=>L([[-10,-44],[-8,-56],[8,-56],[10,-44]],a)));O(0,0,44);O(0,0,31,gold);each(6,(_,d)=>at(0,0,d,1,()=>L([[0,10],[0,31]],b,3)));O(0,0,10)})}
function leaf(x,y,r,s){at(x,y,r,s,()=>{path('M0 0Q-23 -25 7 -54Q29 -24 0 0Z');L([[0,0],[6,-40]],gold,1)})}
function ripple(x,y,d){fade(1-d,()=>oval(x,y,86*d,16*d,a))}
function sparkles(x,y,i){each(6,k=>star(x+36*C(k+i+u),y+34*S(k+i+u),2+2*S(k+u),gold))}

function five(x,y,r,k=gold,angle=0){at(x,y,angle,r/100,()=>{let pts=[];each(11,i=>{let d=i*T/10,R=i%2?40:100;pts.push([R*S(d),-R*C(d)])});line(pts,k,2,true)})}
function crown(x,y,s){at(x,y,0,s,()=>{path('M-67 -30L-33 -6L0 -56L33 -6L67 -30L52 32H-52Z',gold,'#83162c');L([[-54,17],[54,17]],gold,4);each(3,i=>star(i*38-38,6,7,a));O(0,-65,6,gold)})}
function book(x,y,s){at(x,y,0,s,()=>{D.forEach(j=>{c.save();c.scale(j,1);path('M0 6Q58 -14 113 4V-75Q54 -94 0 -71Z',a);each(4,i=>trace(20,k=>[12+87*k,-55+12*i-8*S(k*3)],gold,1));c.restore()});each(4,i=>{let r=clamp((t-i*.11)*3);at(0,0,-.12*S(r*3),1,()=>{c.scale(C(r*Math.PI),1);path('M0 0Q68 -22 109 -5V-80Q53 -100 0 -73Z',b)})})})}
function yarn(x,y,r,s){at(x,y,r,s,()=>{oval(0,0,39,39,'#201429',true);O(0,0,39);each(6,i=>oval(0,0,39,9+i%3*7,i%2?a:b,false,i*.58))})}
function skyline(y){each(9,i=>tower((i-4)*50,y+180*(1-step(i*.04)),.4+.33*Math.abs(S(i*2))));water(y+46)}
function redflag(x,y,r,s){at(x,y,r,s,()=>{L([[0,-9],[0,178]],gold,4);five(0,-16,9);each(32,i=>{let k=i/32,w=12*S(k*7-u*2)*k;L([[5*k*32+3,w],[5*k*32+3,w+89]],'#c32632',5.5)});trace(40,k=>[160*k,88+12*S(k*7-u*2)*k],gold);five(43,38+3*S(2-u*2),23)})}
function hammer(x,y,r,s){at(x,y,r,s,()=>{path('M-56 57L28 -35L39 -22L-43 70Z',gold,gold);path('M-7 -51L19 -68L61 -25L39 -5Z',gold,gold);path('M-45 -72C-91 28 7 81 65 4C32 113 -120 38 -45 -72Z',gold,gold)})}
function trail(k,x,y,d){each(14,i=>fade(1-i/14,()=>star(x-i*10*C(d),y-i*10*S(d),7-i*.46,k)))}

function halo(x,y,r,k){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k+'88');g.addColorStop(1,k+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function spark(x,y,d,k){let p=clamp((sec-d)/.68);fade(1-p,()=>each(18,(i,w)=>{let r=(64+i%7*13)*ease(p);L([[x+r*C(w),y+r*S(w)+68*p*p],[x+(r-10)*C(w),y+(r-10)*S(w)+68*p*p]],i%2?k:gold,1.6)}))}
function crest(x,y,s){at(x,y,0,s,()=>{path('M-50 -59H50L43 18Q40 43 0 68Q-40 43 -43 18Z',gold);path('M-40 -48H40L33 16Q30 33 0 55Q-30 33 -33 16Z',a);star(0,-5,23)})}
function spear(x,y,d,s){at(x,y,d,s,()=>{L([[0,-56],[0,66]],gold,4);path('M0 -94L-14 -49L0 -56L14 -49Z',a);L([[0,-91],[0,-56]],b);each(5,i=>L([[-4,36+5*i],[4,39+5*i]],a));trace(24,k=>[42*k,-45+9*S(k*6-u*3)*k],a,5)})}
function mill(scale){at(0,0,0,scale,()=>each(9,i=>{let x=(i-4)*50;at(x,78+155*(1-step(.026*i,.36)),0,1,()=>{path('M-25 39V-19L25 -42V39Z',gold,'#431923');if(i===1||i===7){path('M-14 -27L-9 -104H4L9 -37Z',a,'#411623');each(8,k=>{let p=(k/8+t*1.3)%1;fade(.49*(1-p),()=>O(-2+35*p,-112-p*69,4+12*p,b))})}each(3,k=>L([[-15+15*k,0],[-15+15*k,11]],gold,4))})}))}
function badge(x,y,s){at(x,y,0,s,()=>{oval(0,0,84,84,'#a51923',true);O(0,0,84,gold);O(0,0,78,gold);hammer(0,0,0,.79);five(0,-106,15)})}
function atom(x,y,s,d){at(x,y,d,s,()=>{each(3,(i,w)=>at(0,0,i*Math.PI/3,1,()=>{let r=133*step(.02,.38)+12*beat(.94),phi=u*2+w;oval(0,0,r,r*.34,i===1?b:a);each(19,k=>{let f=phi-k*.039;fade(1-k/19,()=>oval(r*C(f),.34*r*S(f),6-.27*k,6-.27*k,a,true))});halo(r*C(phi),r*.34*S(phi),24,a);pulse(r*C(phi),r*.34*S(phi),.34+i*.24)}));halo(0,0,44+51*beat(.94),b);each(7,(i,w)=>{let r=(i?11:0)*(1+beat(.94));oval(r*C(w+u),r*S(w+u),7,7,i%2?a:b,true)})})}
function rose(x,y,r,s){at(x,y,r,s,()=>{each(7,(i,w)=>at(0,0,w,1,()=>path('M0 0C-39 -14 -18 -53 0 -36C18 -53 39 -14 0 0Z',i%2?a:b)));star(0,0,12)})}
const R=(N,f)=>each(N,(i,d)=>at(0,0,d+u*.17,1,()=>f(i,d))),pop=(i=0)=>step(.08+i*.065,.23)+.13*beat(.58+i*.13),X=(i,N,w)=>(i-(N-1)/2)*w;
function sun(y,r){halo(0,y,r*1.7,gold);O(0,y,r,gold);each(32,(i,d)=>L([[r*C(d),y+r*S(d)],[(r+15+9*S(u*3+i))*C(d),y+(r+15+9*S(u*3+i))*S(d)]],gold))}
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(2.56,.42)**2;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function tail(fn,d=.19,k=a){each(15,i=>fade(.8-i*.052,()=>L([fn(sec-i*d/15),fn(sec-(i+1)*d/15)],k,4-i*.23)))}
function buttonDisc(x,y,r,s){at(x,y,r,s,()=>{oval(0,0,28,'#38223e',true);O(0,0,28);O(0,0,23,b);D.forEach(j=>D.forEach(k=>O(j*7,k*7,3,gold)));L([[-7,-7],[7,7]],b);L([[7,-7],[-7,7]],b)})}
function kitten(x,y,r,s,p){at(x,y,r,s,()=>{c.scale(1+.16*p,1-.16*p);cat(0,0,0,1);D.forEach(j=>at(j*21,19,-j*p*1.4,1,()=>{path('M-7 0V-25Q0 -39 7 -25V0Z');oval(0,-24,4,4,b,true)}))})}
function lantern(x,y,r,s){at(x,y,r,s,()=>{halo(0,0,68,gold);oval(0,0,26,36,'#852f35',true);O(0,0,18,gold);D.forEach(j=>{oval(0,0,12,36,gold);L([[-16,j*32],[16,j*32]],gold,6)});trace(10,k=>[k*9*S(u*3),36+20*k],a,3)})}
function scroll(x,y,r,s,p){at(x,y,r,s,()=>{let w=97*p;line([[-w,-61],[w,-61],[w,61],[-w,61]],'#242039',1,true);D.forEach(j=>{L([[w*j,-66],[w*j,66]],gold,9);L([[-w,61*j],[w,61*j]])});each(6,i=>L([[-w*.78,i*14-39],[w*(i===5?.21:.76),i*14-39]],b))})}
function crate(x,y,r,s){at(x,y,r,s,()=>{path('M-27 -27H27V27H-27Z');L([[-22,-22],[22,22]],gold,4);L([[22,-22],[-22,22]],gold,4)})}
function twinkle(x,y,s){halo(x,y,28+27*beat(s),gold);star(x,y,8+13*beat(s),gold,u)}
function liquid(y){water(y);each(8,i=>{let x=X(i,8,53);fade(.46,()=>L([[x,y+56+7*S(i+u*3)],[x+24,y+56+7*S(i+u*3)]],b))})}
function tent(x,s,j){let p=B(s,1.37)**.6;trace(60,k=>[x+j*(k*62*S(k*7-u)+k*26),78-p*k*210],a,12);each(14,i=>{let k=i/14;O(x+j*(k*62*S(k*7-u)+k*26)+6,78-p*k*210,2,gold)})}
let k=v%5,silk='#fff1cc';
if(v<5){
function alpine(x,y,w,h,r){at(x,y,0,1,()=>{let top=-h*r;line([[-w,0],[0,top],[w,0]],'#16283c',1,true);L([[-w,0],[0,top],[w,0]],a,3);L([[-w*.36,top*.64],[-w*.13,top*.74],[0,top*.61],[w*.15,top*.79],[w*.36,top*.64]],silk,3);each(6,i=>L([[w*.48,top*.47+i*12],[w*.3,top*.61+i*12]],b,1))})}
let q=E(.13,.89);
if(k===0)gear(0,-36,u*.48,2.35*m);
if(k===1)each(5,i=>gear(X(i,5,93),96-(76+57*(2-Math.abs(i-2)))*E(.13*i,.49),u*(i%2?-1:1),.99*m));
if(k===2)D.forEach(j=>gear(j*138,-41,j*u*.5,1.87*m));
if(k===3)each(3,i=>gear(X(i,3,121),-53+18*S(u+i),u*(i===1?-.62:.87),1.29*m));
D.forEach(j=>alpine(136*j,115,131,138,E(j<0?0:.19,.47)));alpine(0,115,151,225,q);
if(k===4){each(5,i=>gear(X(i,5,76),69-171*E(.10+i*.14,.51)+62*Math.abs(i-2),i%2?u:-u,.81*m));}
if(k===0||k===2||k===3)each(3,i=>gear(X(i,3,88),81+(i===1?-13:0),u*(i===1?-1:1),.94*E(.21+i*.18,.53)));
if(k===1||k===3)each(24,i=>snow(242*C(i*7),-173+295*((t+i*.31)%1),u+i,.16));
if(k===2)gear(0,4,-u*.72,1.23*q);
pulse(0,-111,.99)
}else if(v<10){
each(83,i=>fade(.42+.31*S(i+u),()=>star(291*C(i*31),162*S(i*27),1+i%4,a)));
function world(x,y,s,d){at(x,y,d,s,()=>{halo(0,0,143,a);oval(0,0,82,82,'#2c2046',true);O(0,0,82,gold);c.save();c.clip();each(11,i=>trace(50,k=>[179*k-89,X(i,11,15)+7*S(k*7+u+i)],i%3?a:b,3));c.restore();trace(90,l=>[156*C(l*P),29*S(l*P)],gold,5);D.forEach(j=>trace(35,l=>[156*j*C(l*.98),-29*S(l*.98)],silk,3))})}
if(k===0){world(0,0,1.39*m,-.34);let f=d=>[273*C(d*4),106*S(d*4)-57*C(d*4)];tail(f,.45);twinkle(...f(sec),.79)}
if(k===1){let x=-175+350*t;each(6,i=>oval(x,0,39+i*11,11+i*7,a,false,-.28));D.forEach(j=>at(x,0,-.32+u,1,()=>{line([[0,0],[j*297,-34],[j*297,34]],'#373659',1,true);L([[0,0],[j*297,0]],silk,4)}));halo(x,0,92,b);star(x,0,39,gold,u)}
if(k===2){each(100,i=>{let p=(t+.618*i)%1,d=i*2.4;L([[278*p*p*C(d),173*p*p*S(d)],[332*p*p*C(d),213*p*p*S(d)]],i%2?b:gold,1.6)});at(-212+423*t,47*S(u),.31*C(u),m,()=>{path('M-58 -24L9 -24L75 0L9 24H-58L-29 0Z');path('M-26 -21L-47 -62L14 -21M-26 21L-47 62L14 21',gold);O(13,0,11,b);each(4,i=>L([[-45,X(i,4,7)],[-119+24*S(u*7+i),X(i,4,9)]],gold,4))})}
if(k===3){D.forEach(j=>{let p=E(.22,.91),x=j*195*(1-p),y=72*j*S(u);halo(x,y,94,gold);each(21,(i,d)=>star(x+52*C(d+u),y+52*S(d+u),9,i%2?a:gold,u));star(x,y,39,iceColor(),u)});each(3,i=>fade(B(1.03+i*.11,.61),()=>oval(0,0,269*E(1.03+i*.11,.58),129*E(1.03+i*.11,.58),a,false,.27*i)));pulse(0,0,1.06)}
if(k===4){world(-64,31,1.32*m,.29);each(5,i=>{let f=d=>[-333+469*(d-i*.18),-171+231*(d-i*.18)];tail(f,.35);star(...f(sec),12,gold,u)});moon(182,-93,.81*m)}
function iceColor(){return silk}
}else if(v<15){
let wave=(x,i,d)=>51+12*i+29*S(x*.014-d*3)+11*C(x*.023+d*1.9);
each(5,i=>trace(111,l=>[534*l-267,wave(534*l-267,i,sec)],i%2?b:a,2));
if(k===2){moon(-161,-104,m);ship(-204+392*t,46+14*C(u),.09*S(u),.8)}
if(k===4)D.forEach(j=>tower(j*205,-36,m));
each(8,i=>{let s=.08+i*.173,p=A(s,.53),x=X(i,8,60),y=wave(x,1,sec),r=.23*S(u+i);
if(k===0){y-=165*(1-p*p)+79*B(s+.53,.49);ripple(x,wave(x,1,sec),A(s+.53,.46))}
if(k===1){x=-239+480*((t+i/8)%1);y=wave(x,i%4,sec)-136*B(s,.57)}
if(k===2){let f=A(s,.71);x=-204+392*s/2+92*f;y=19-139*f;r+=f}
if(k===3){y-=174*Math.abs(S(u+i*.66));ripple(x,wave(x,1,sec),1-Math.abs(S(u+i*.66)))}
if(k===4){x=153*C(i*.785+u);y=69*S(i*.785+u)-15;trace(19,l=>[x+6*S(l*6+u),y+(wave(x,2,sec)-y)*l],b,1)}
let p1=k===2?B(s,.71):m;noteMark(x,y,r,1.02*p1);halo(x,y,26*p1,gold);if(k===0||k===1)spray(x,wave(x,1,sec),s+(k===0?.53:0),a,.43)})
}else{

k=1;let count=[3,3,6,4,9][k],gap=[.38,.415,.19,.26,.157][k];each(count,i=>{let s=[.32,.99,1.82][i],p=A(s,1.09),x=[-144+144*i,X(i,3,151),146*C(i*P/3),i%2?139:-139,199*S(i*4)][k],y=[-69+71*(i%2),-73-48*(i%2),83*S(i*P/3),-92+67*Math.floor(i/2),-33+73*C(i*5)][k],col=colors[i%5];
if(sec<s){let r=A(s-.31,.31);if(r>0){let x0=k===3?-x:x*.73;L([[x0+(x-x0)*r,y+(203-y)*(1-r)+33],[x0+(x-x0)*r,y+(203-y)*(1-r)]],gold,3)}return}
halo(x,y,88*beat(s),col);fade(1-p*p,()=>each(44,(j,d)=>{let r=(k===1?142:k===4?86:108)*(.61+.39*S(j*45)**2),f=l=>{let v=d+(k===2?l*2.9:0);return[x+r*C(v)*ease(l),y+r*S(v)*ease(l)+(k===1?214:72)*l*l]};trace(9,l=>f(Math.max(0,p-l*(k===1?.28:.11))),j%4?col:gold,2);star(...f(p),3+2*S(j+u),silk)}))});
}c.restore()}
return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}}}})();
sources.studio52=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**3;
function line(p,c=gold,w=1.8,fill=false){
 ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=w;ctx.strokeStyle=c;if(fill){ctx.fillStyle=c;ctx.fill()}else ctx.stroke()
}
function oval(x,y,w,h,c,fill=false,r=0){ctx.beginPath();ctx.ellipse(x,y,Math.abs(w),Math.abs(h),r,0,T);ctx.lineWidth=1.8;ctx.strokeStyle=c;ctx.fillStyle=c;fill?ctx.fill():ctx.stroke()}
function local(x,y,r,s,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);fn();ctx.restore()}
function burst(x,y,q,c,n=18,R=70){
 if(q<=0||q>=1)return;
 ctx.save();ctx.globalAlpha*=1-q*q;for(let i=0;i<n;i++)local(x,y,i*2.4,1,()=>{const d=R*(.4+i%7*.1)*ease(q);line([[d*q,0],[d,0]],i%2?c:gold,i%3?1.6:3)});ctx.restore()
}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1.5-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;

const n=Math.floor(v/5),a='#daabff #91deff #ffa897 #ffe4a6 #fe719b #ff5643 #ffb671 #ff7984 #93f7e7 #b2ddff #a3daf9'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
c.shadowColor=a;
const L=(p,k=a,w=2)=>line(p,k,w),O=(x,y,r,k=a)=>oval(x,y,r,r,k),each=(N,f)=>{for(let i=0;i<N;i++)f(i,i*T/N)},at=local;
function path(s,k=a,fill='#111328'){let P=new Path2D(s);if(fill){c.fillStyle=fill;c.fill(P)}c.strokeStyle=k;c.lineWidth=2;c.stroke(P)}
function star(x,y,r,k=gold,d=0){at(x,y,d,r/12,()=>path('M0 -14 Q1 -1 11 0 Q1 1 0 14 Q-1 1 -11 0 Q-1 -1 0 -14Z',k,k))}
function card(x,y,r=0,s=1,k=a){at(x,y,r,s,()=>{path('M-30 -44H30V44H-30Z',k);L([[-24,28],[-24,-37],[24,-37],[24,28]],k,1);star(0,-3,13,k);L([[-15,34],[15,34]],gold)})}
function ring(r,N=12,k=a){each(N,(i,d)=>at(0,0,d+u*.22,1,()=>L([[r,0],[r+(i%3?5:14),0]],k)));O(0,0,r-5,k)}
function wing(x,y,r,s){at(x,y,r,Math.abs(s),()=>{c.scale(Math.sign(s),1);each(6,i=>at(0,0,i*.175,1-i*.045,()=>path('M0 0 Q50 -27 126 -75 Q100 -8 0 0Z',i%2?a:gold)))})}
function heart(x,y,s,k=b){at(x,y,0,s,()=>path('M0 34 C-86 -22 -22 -60 0 -25 C22 -60 86 -22 0 34Z',k))}
function flag(x,y,s){at(x,y,0,s,()=>{L([[0,81],[0,-84]],gold,3);O(0,-89,4,gold);let w=S(u*3+x)*15;path('M2 -78 q40 -20 78 '+w+' t78 0 v74 q-38 20 -78 0 t-78 '+(-w)+'Z',a);star(70,-43+w,17,b)})}
function shield(x,y,s){at(x,y,0,s,()=>{path('M0 -65L55 -47Q60 36 0 68Q-60 36 -55 -47Z',a);O(0,-5,31,b);oval(0,-5,14,31,b);L([[-30,-5],[30,-5]],b);L([[0,-35],[0,25]],b)})}
each(33,(i,d)=>{let r=65+(i*67%231);c.save();c.globalAlpha*=.35*z;star(r*C(d+u*.1),r*.57*S(d+u*.1),1+i%3,a);c.restore()})

const J=v%2,D=[-1,1],step=(start,d=.25)=>ease((t-start)/d),fade=(k,f)=>{c.save();c.globalAlpha*=clamp(k);f();c.restore()},trace=(N,fn,k=a,w=1.6)=>L(Array.from({length:N},(_,i)=>fn(i/(N-1))),k,w);
function plume(x,y,r,s){at(x,y,r,s,()=>{path('M0 39 Q-25 1 0 -44 Q27 -6 0 39Z',a);L([[0,53],[0,-32]],gold);each(5,i=>L([[0,i*10-8],[11,i*10-20]],b,1))})}
function eagle(x,y,r,s,f){at(x,y,r,s,()=>{D.forEach(j=>{c.save();c.scale(j,1);at(12,-4,.53*S(f),1,()=>{each(8,i=>at(0,0,.122*i+.09*S(f-i*.3),1-i*.05,()=>path('M0 0 Q61 -45 138 -66 Q129 -36 81 -23 L88 -21 Q50 6 0 16Z',i%2?a:gold)));path('M0 -9Q46 -48 96 -45Q64 -9 13 17Z')});c.restore()});path('M-12 -28Q-7 -46 19 -36L29 -26L14 -26L9 18L26 53L0 45L-26 53L-10 15Z');O(9,-33,2,b);L([[-7,-8],[0,7],[8,-8]],gold)})}
function page(x,y,r,s){at(x,y,r,s,()=>{path('M-50 -65H29L50 -44V65H-50Z');L([[29,-65],[29,-44],[50,-44]],gold);each(4,i=>L([[-33,i*10-36],[i===3?4:29,i*10-36]],b,1));})}
function snow(x,y,r,s){at(x,y,r,s,()=>each(6,(_,d)=>at(0,0,d,1,()=>{L([[0,0],[30,0]],a);L([[25,-7],[17,0],[25,7]],b)})))}
function comet(x,y,r,s){at(x,y,r,s,()=>{each(3,i=>L([[-110-i*19,10*i-10],[0,0]],i===1?gold:a,1));star(0,0,14,b)})}
function flutter(N){each(N,i=>plume((i%2?1:-1)*(68+i*15)+25*S(u+i),-181+((t*294+i*61)%355),i+u,.24+i%3*.1))}

function ribbon(x,y,r,s,k=a){at(x,y,r,s,()=>{each(2,i=>{let pts=[];for(let j=0;j<=48;j++)pts.push([j*3,13*S(j*.14-2*u)+i*24]);for(let j=48;j>=0;j--)pts.push([j*3,13*S(j*.14-2*u)+(i+1)*24]);line(pts,i?b:k,1,true)});L([[0,-10],[0,114]],gold,3);star(0,-13,6)})}
function flower(x,y,r,s,k=a){at(x,y,r,s,()=>{each(8,(i,d)=>at(0,0,d,1,()=>path('M0 0 Q-14 -21 0 -35 Q14 -21 0 0Z',i%2?k:b)));oval(0,0,6,6,gold,true)})}
function moon(x,y,s){at(x,y,0,s,()=>path('M19 -54 A57 57 0 1 0 55 18 Q-23 38 19 -54Z',gold))}
function ship(x,y,r,s){at(x,y,r,s,()=>{path('M-88 0Q0 21 88 0L54 28H-57Z');L([[0,-111],[0,6]],gold);path('M-7 -93 Q-25 -49 -69 -9H-7Z',b);path('M6 -94Q63 -50 65 -9H6Z');each(5,i=>O(i*20-40,17,2,gold));star(28,-33,10);ribbon(0,-112,0,.22)})}
function water(y){each(4,i=>trace(70,k=>[k*522-261,y+i*12+6*S(k*26+u*2+i)+4*C(k*38-u)],i%2?a:b,1.4))}
function cat(x,y,r,s){at(x,y,r,s,()=>{trace(30,k=>[20+53*k,40-60*k+22*S(k*6+u)],a,4);oval(0,19,35,39,a);path('M-40 -30L-43 -67L-14 -48Q0 -52 15 -48L44 -66L39 -26Q42 12 0 10Q-45 10 -40 -30Z');D.forEach(j=>{oval(j*16,-21,4,1+6*Math.abs(C(u)),gold,true);each(3,i=>L([[j*22,-10+i*4],[j*54,-17+i*10]],b,1));oval(j*16,51,12,8,a)});L([[-5,-12],[0,-8],[5,-12]],gold);star(0,20,8,b)})}
function stamp(x,y,p){at(x,y,0,p,()=>{O(0,0,24,b);O(0,0,19,gold);star(0,0,13);D.forEach(j=>path('M0 21L'+j*12+' 43L'+j*19+' 18Z',b))})}
const trails=(x,y,k=a)=>each(4,i=>L([[x-115-i*12,y+9*i],[x-54,y+5*i]],k,1));

let sec=t*2;
const beat=(time,d=.15)=>Math.exp(-(((sec-time)/d)**2)),pulse=(x,y,time,k=a)=>burst(x,y,(sec-time)/.43,k,17,77);
function bell(x,y,r,s){at(x,y,r,s,()=>{O(0,-43,7);path('M-38 21Q-23 7 -24 -13A24 24 0 0 1 24 -13Q23 7 38 21Z',gold);O(8*S(u*4),30,7,b);L([[-29,13],[29,13]],a)})}
function tower(x,y,s){at(x,y,0,s,()=>{path('M-27 57V-37L0 -96L27 -37V57Z');L([[-27,-37],[27,-37]],gold);each(3,i=>L([[i*16-16,-17],[i*16-16,11]],gold,4));star(0,-96,7)})}
function butterfly(x,y,d,s){at(x,y,d,s,()=>{D.forEach(j=>{c.save();c.scale(j*(.52+.44*S(u*6+x*.01)),1);path('M0 0C35 -73 82 -36 27 4C54 39 13 53 0 0Z',j===1?a:b);O(24,-14,6,gold);L([[0,0],[11,-24]],gold);c.restore()})})}
function fish(x,y,d,s){at(x,y,d,s,()=>{path('M-31 0Q1 -33 44 0Q1 33 -31 0Z');O(24,-3,3,gold);at(-31,0,S(u*4)*.5,1,()=>path('M0 0L-23 -18Q-16 0 -23 18Z',b));L([[-5,0],[7,6]],b)})}
function noteMark(x,y,r,s){at(x,y,r,s,()=>{oval(0,0,12,8,gold,true);L([[9,0],[9,-49],[28,-37]],a,3)})}
function gear(x,y,r,s){at(x,y,r,s,()=>{each(12,(_,d)=>at(0,0,d,1,()=>L([[-10,-44],[-8,-56],[8,-56],[10,-44]],a)));O(0,0,44);O(0,0,31,gold);each(6,(_,d)=>at(0,0,d,1,()=>L([[0,10],[0,31]],b,3)));O(0,0,10)})}
function leaf(x,y,r,s){at(x,y,r,s,()=>{path('M0 0Q-23 -25 7 -54Q29 -24 0 0Z');L([[0,0],[6,-40]],gold,1)})}
function ripple(x,y,d){fade(1-d,()=>oval(x,y,86*d,16*d,a))}
function sparkles(x,y,i){each(6,k=>star(x+36*C(k+i+u),y+34*S(k+i+u),2+2*S(k+u),gold))}

function five(x,y,r,k=gold,angle=0){at(x,y,angle,r/100,()=>{let pts=[];each(11,i=>{let d=i*T/10,R=i%2?40:100;pts.push([R*S(d),-R*C(d)])});line(pts,k,2,true)})}
function crown(x,y,s){at(x,y,0,s,()=>{path('M-67 -30L-33 -6L0 -56L33 -6L67 -30L52 32H-52Z',gold,'#83162c');L([[-54,17],[54,17]],gold,4);each(3,i=>star(i*38-38,6,7,a));O(0,-65,6,gold)})}
function book(x,y,s){at(x,y,0,s,()=>{D.forEach(j=>{c.save();c.scale(j,1);path('M0 6Q58 -14 113 4V-75Q54 -94 0 -71Z',a);each(4,i=>trace(20,k=>[12+87*k,-55+12*i-8*S(k*3)],gold,1));c.restore()});each(4,i=>{let r=clamp((t-i*.11)*3);at(0,0,-.12*S(r*3),1,()=>{c.scale(C(r*Math.PI),1);path('M0 0Q68 -22 109 -5V-80Q53 -100 0 -73Z',b)})})})}
function yarn(x,y,r,s){at(x,y,r,s,()=>{oval(0,0,39,39,'#201429',true);O(0,0,39);each(6,i=>oval(0,0,39,9+i%3*7,i%2?a:b,false,i*.58))})}
function skyline(y){each(9,i=>tower((i-4)*50,y+180*(1-step(i*.04)),.4+.33*Math.abs(S(i*2))));water(y+46)}
function redflag(x,y,r,s){at(x,y,r,s,()=>{L([[0,-9],[0,178]],gold,4);five(0,-16,9);each(32,i=>{let k=i/32,w=12*S(k*7-u*2)*k;L([[5*k*32+3,w],[5*k*32+3,w+89]],'#c32632',5.5)});trace(40,k=>[160*k,88+12*S(k*7-u*2)*k],gold);five(43,38+3*S(2-u*2),23)})}
function hammer(x,y,r,s){at(x,y,r,s,()=>{path('M-56 57L28 -35L39 -22L-43 70Z',gold,gold);path('M-7 -51L19 -68L61 -25L39 -5Z',gold,gold);path('M-45 -72C-91 28 7 81 65 4C32 113 -120 38 -45 -72Z',gold,gold)})}
function trail(k,x,y,d){each(14,i=>fade(1-i/14,()=>star(x-i*10*C(d),y-i*10*S(d),7-i*.46,k)))}

function halo(x,y,r,k){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k+'88');g.addColorStop(1,k+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function spark(x,y,d,k){let p=clamp((sec-d)/.68);fade(1-p,()=>each(18,(i,w)=>{let r=(64+i%7*13)*ease(p);L([[x+r*C(w),y+r*S(w)+68*p*p],[x+(r-10)*C(w),y+(r-10)*S(w)+68*p*p]],i%2?k:gold,1.6)}))}
function crest(x,y,s){at(x,y,0,s,()=>{path('M-50 -59H50L43 18Q40 43 0 68Q-40 43 -43 18Z',gold);path('M-40 -48H40L33 16Q30 33 0 55Q-30 33 -33 16Z',a);star(0,-5,23)})}
function spear(x,y,d,s){at(x,y,d,s,()=>{L([[0,-56],[0,66]],gold,4);path('M0 -94L-14 -49L0 -56L14 -49Z',a);L([[0,-91],[0,-56]],b);each(5,i=>L([[-4,36+5*i],[4,39+5*i]],a));trace(24,k=>[42*k,-45+9*S(k*6-u*3)*k],a,5)})}
function mill(scale){at(0,0,0,scale,()=>each(9,i=>{let x=(i-4)*50;at(x,78+155*(1-step(.026*i,.36)),0,1,()=>{path('M-25 39V-19L25 -42V39Z',gold,'#431923');if(i===1||i===7){path('M-14 -27L-9 -104H4L9 -37Z',a,'#411623');each(8,k=>{let p=(k/8+t*1.3)%1;fade(.49*(1-p),()=>O(-2+35*p,-112-p*69,4+12*p,b))})}each(3,k=>L([[-15+15*k,0],[-15+15*k,11]],gold,4))})}))}
function badge(x,y,s){at(x,y,0,s,()=>{oval(0,0,84,84,'#a51923',true);O(0,0,84,gold);O(0,0,78,gold);hammer(0,0,0,.79);five(0,-106,15)})}
function atom(x,y,s,d){at(x,y,d,s,()=>{each(3,(i,w)=>at(0,0,i*Math.PI/3,1,()=>{let r=133*step(.02,.38)+12*beat(.94),phi=u*2+w;oval(0,0,r,r*.34,i===1?b:a);each(19,k=>{let f=phi-k*.039;fade(1-k/19,()=>oval(r*C(f),.34*r*S(f),6-.27*k,6-.27*k,a,true))});halo(r*C(phi),r*.34*S(phi),24,a);pulse(r*C(phi),r*.34*S(phi),.34+i*.24)}));halo(0,0,44+51*beat(.94),b);each(7,(i,w)=>{let r=(i?11:0)*(1+beat(.94));oval(r*C(w+u),r*S(w+u),7,7,i%2?a:b,true)})})}
function rose(x,y,r,s){at(x,y,r,s,()=>{each(7,(i,w)=>at(0,0,w,1,()=>path('M0 0C-39 -14 -18 -53 0 -36C18 -53 39 -14 0 0Z',i%2?a:b)));star(0,0,12)})}
const R=(N,f)=>each(N,(i,d)=>at(0,0,d+u*.17,1,()=>f(i,d))),pop=(i=0)=>step(.08+i*.065,.23)+.13*beat(.58+i*.13),X=(i,N,w)=>(i-(N-1)/2)*w;
function sun(y,r){halo(0,y,r*1.7,gold);O(0,y,r,gold);each(32,(i,d)=>L([[r*C(d),y+r*S(d)],[(r+15+9*S(u*3+i))*C(d),y+(r+15+9*S(u*3+i))*S(d)]],gold))}
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(2.56,.42)**2;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function tail(fn,d=.19,k=a){each(15,i=>fade(.8-i*.052,()=>L([fn(sec-i*d/15),fn(sec-(i+1)*d/15)],k,4-i*.23)))}
function buttonDisc(x,y,r,s){at(x,y,r,s,()=>{oval(0,0,28,'#38223e',true);O(0,0,28);O(0,0,23,b);D.forEach(j=>D.forEach(k=>O(j*7,k*7,3,gold)));L([[-7,-7],[7,7]],b);L([[7,-7],[-7,7]],b)})}
function kitten(x,y,r,s,p){at(x,y,r,s,()=>{c.scale(1+.16*p,1-.16*p);cat(0,0,0,1);D.forEach(j=>at(j*21,19,-j*p*1.4,1,()=>{path('M-7 0V-25Q0 -39 7 -25V0Z');oval(0,-24,4,4,b,true)}))})}
function lantern(x,y,r,s){at(x,y,r,s,()=>{halo(0,0,68,gold);oval(0,0,26,36,'#852f35',true);O(0,0,18,gold);D.forEach(j=>{oval(0,0,12,36,gold);L([[-16,j*32],[16,j*32]],gold,6)});trace(10,k=>[k*9*S(u*3),36+20*k],a,3)})}
function scroll(x,y,r,s,p){at(x,y,r,s,()=>{let w=97*p;line([[-w,-61],[w,-61],[w,61],[-w,61]],'#242039',1,true);D.forEach(j=>{L([[w*j,-66],[w*j,66]],gold,9);L([[-w,61*j],[w,61*j]])});each(6,i=>L([[-w*.78,i*14-39],[w*(i===5?.21:.76),i*14-39]],b))})}
function crate(x,y,r,s){at(x,y,r,s,()=>{path('M-27 -27H27V27H-27Z');L([[-22,-22],[22,22]],gold,4);L([[22,-22],[-22,22]],gold,4)})}
function twinkle(x,y,s){halo(x,y,28+27*beat(s),gold);star(x,y,8+13*beat(s),gold,u)}
function liquid(y){water(y);each(8,i=>{let x=X(i,8,53);fade(.46,()=>L([[x,y+56+7*S(i+u*3)],[x+24,y+56+7*S(i+u*3)]],b))})}
function tent(x,s,j){let p=B(s,1.37)**.6;trace(60,k=>[x+j*(k*62*S(k*7-u)+k*26),78-p*k*210],a,12);each(14,i=>{let k=i/14;O(x+j*(k*62*S(k*7-u)+k*26)+6,78-p*k*210,2,gold)})}
let silk=gold,k=v%5,white='#fff3db';
function dust(N=65){each(N,i=>fade(.46+.37*S(i+u*2),()=>star(291*C(i*31),170*S(i*23),1+i%4,i%3?a:gold,u)))}
function arc(x,y,w,h,d,col=a){trace(46,p=>[x+w*C(p*P+d),y+h*S(p*P+d)],col,2)}
function jet(x,y,s){each(21,i=>{let p=A(s+.007*i,.48);fade(S(P*p),()=>star(x+(i-10)*13*p,y-106*S(p*P)+37*p*S(i*8),6*(1-p),i%2?a:gold,i+p*4))})}
function lens(x,y,r,tilt){at(x,y,tilt,r,()=>{halo(0,0,176,a);each(9,i=>{let rr=232-13*i;fade(.45+.37*S(i+u),()=>oval(0,0,rr,43-i*2,i%3?a:gold))});oval(0,0,76,76,'#050515',true);O(0,0,76,white);O(0,0,82,a);each(4,i=>trace(70,l=>[246*l-123,-(93+i*3)*S(P*l)**3],i%2?b:a,1.6));trace(72,l=>[231*C(l*P),36*S(l*P)],white,3);each(5,i=>{let d=i*1.256+u*1.7;if(S(d)>0||Math.abs(C(d))>.39)star(202*C(d),36*S(d),9,gold,d)})})}
function treble(x,y,s){at(x,y,-.14,s,()=>{path('M0 62C-67 58 -37 -10 4 1C44 13 23 56 -4 39C14 43 23 10 2 9C-29 9 -33 53 0 54C61 54 -30 -72 9 -94C42 -44 -57 -29 -39 25C-52 -48 29 -56 9 -83C-18 -34 62 53 0 62Z',gold,gold);L([[3,57],[4,78]],gold,4);oval(-3,78,9,7,gold,true)})}
function swan(x,y,j,s){at(x,y,.06*S(u*2),s,()=>{c.scale(j,1);path('M-78 -24Q-29 -1 17 -12C56 -20 -11 -82 41 -100Q63 -104 67 -87Q37 -97 39 -71C90 22 -27 41 -78 -24Z',white,'#383e67');path('M63 -91L89 -80L57 -83Z',gold,gold);O(53,-92,2,gold);each(5,i=>at(0,0,.18*i+.18*S(u*2),1,()=>path('M14 -6Q-35 8 -72 -32Q-10 -24 14 -6Z',a)))})}
function reel(x,y,r,s=1){at(x,y,r,s,()=>{O(0,0,53);O(0,0,8,gold);each(6,(i,d)=>O(31*C(d),31*S(d),11,white))})}
function elephant(x,y,r,s,p){at(x,y,r,s,()=>{D.forEach(j=>{at(61*j,-19,j*.17*S(3*u),1,()=>path('M-27 -29C-98 -101 -83 78 -7 44C79 113 96 -105 -27 -29Z',a,'#452945'));at(33*j,55,.21*S(4*u)*j,1,()=>path('M-19 -25H19V31H-19Z'))});oval(0,0,69,74,'#29203c',true);O(0,0,69,gold);D.forEach(j=>{oval(27*j,-12,5,9,white,true);at(j*26,24,j*.35,1,()=>path('M-5 0Q-6 28 8 34L6 0Z',white,white))});let f=l=>[p*113*l*l,18+72*l-126*l**3*Math.abs(p)];trace(40,f,gold,25);trace(40,f,'#462f48',20);oval(...f(1),11,6,gold)})}
function dumpling(x,y,d,s){at(x,y,d,s,()=>{path('M-53 0Q0 -70 53 0Q19 56 -53 0Z',gold,'#74402c');each(10,i=>at(X(i,10,10),22-20*((i-4.5)/4.5)**2,-.14*(i-5),1,()=>oval(0,0,6,9,white)));trace(23,p=>[74*p-37,-22*S(P*p)],a)})}
function chain(y,p){D.forEach(j=>each(6,i=>at(j*(25+41*i+202*p),y+(5-i)*28*p+p*24*S(i+u),j*p*(i-3),1,()=>{oval(0,0,29,i%2?7:17,gold);oval(0,0,24,i%2?3:12,a)})))}
function flakes(){each(34,i=>snow(266*C(i*7)+21*S(i+u),-178+352*((t+i*.31)%1),u+i,.11+.14*(i%4)/4))}
function house(x,y,s,d){at(x,y,0,s,()=>{path('M-37 0V-56L0 -94L37 -56V0Z');L([[-51,-42],[0,-96],[51,-42]],white,7);D.forEach(j=>{let p=E(d+(j+1)*.055,.17);halo(j*17,-34,p*28,gold);c.fillStyle=p>.1?gold:'#111328';c.fillRect(j*17-7,-44,14,18);L([[j*17,-44],[j*17,-26]],'#563a33')});each(6,i=>{let p=(t*1.46+i/6)%1;fade(1-p,()=>O(21+22*p+7*S(10*p),-82-p*63,4+10*p,b))})})}
if(v<5){
dust();let p=E(.18,.78),s=[1.32,1.1,1.22,.93,1.58][k];
if(k===0){each(38,(i,d)=>at(0,0,d+u*.52,1,()=>{let r=134+19*S(i+u*3);L([[r,0],[r+33*m,0]],gold);star(r+37*m,0,i%3?4:9,a,u)}));lens(0,0,m,-.21+.23*S(u))}
if(k===1){each(13,(i,d)=>{let r=161+153*(1-p)+216*exit;at(r*C(d+u*.39),.72*r*S(d+u*.39),d+u*1.39,m,()=>path('M-27 -17L2 -42L29 -8L-9 34Z',i%2?b:gold,'#382854'))});lens(0,0,.9*m,-.51)}
if(k===2){each(5,i=>{let d=i*T/5+u,r=209*(1-E(.47+i*.086,.72));card(r*C(d),r*.64*S(d),u+d,1.15*(1-E(.63+i*.086,.66)))});lens(0,0,.38+.72*h,.23*S(u))}
if(k===3){D.forEach(j=>{let r=149*(1-p);lens(j*r,j*71*S(u)*(1-p),.53*m,j*u)});lens(0,0,h,-.43);burst(0,0,A(.93,.8),gold,39,287)}
if(k===4){lens(0,0,1.2*m*(1-E(1.23,.34)),-.27);each(73,i=>{let r=(294-i%6*19)*(1-E(.53+i*.009,.42)),d=i*2.39+u;L([[r*C(d),.62*r*S(d)],[1.14*r*C(d+.12),.68*r*S(d+.12)]],i%2?gold:a)});fade(B(1.51,.48),()=>{L([[-304,0],[304,0]],white,4);star(0,0,111,gold)})}halo(0,0,1+74*beat(s),white)
}else if(v<10){
let wave=(x,i)=>66+11*i+23*S(.015*x-u)+9*C(x*.033+u);
each(5,i=>trace(98,l=>[548*l-274,wave(548*l-274,i)],i%2?a:b));
if(k===0){moon(-126,-86,m);each(7,i=>house(X(i,7,64),32,.59+.19*S(i*8),.08+.14*i));treble(-227,51,m)}
if(k===1){D.forEach(j=>{swan(134*j,48+9*S(u),-j,.95*m);ripple(j*132,99,t)});treble(0,-44,1.27*m)}
if(k===2)each(19,i=>at(X(i,19,25),-63+21*S(i*.29-u)+16*beat(.13+i*.083),.08*C(i),m,()=>{path('M-12 -53H12V46H-12Z',gold,'#b7d9e2');if(i%7!==2&&i%7!==6)path('M5 -53H19V7H5Z',a)}));
if(k===3){moon(121,-97,m);ship(-215+395*t,62,.08*S(u*2),.83);each(5,i=>trace(81,l=>[-243+468*l,32-150*l+11*i+22*S(l*7+u)],gold,1))}
if(k===4){D.forEach(j=>swan(j*(222-148*m+72*exit),43+9*S(2*u+j),-j,1.13*m));heart(0,-81,.66*B(.55,1.26))}
each(10,i=>{let s=.09+.153*i,x=X(i,10,48),y=wave(x,i%4),p=A(s,.61);if(k===3)y=32-(x+243)/468*150+11*(i%5)+22*S((x+243)/468*7+u);else y-=k===4?171*S(P*p):k===2?93*S(P*p):58*S(P*p);fade(k===3?E(s,.26):B(s,.63),()=>{noteMark(x,y,.28*S(u+i),.83);halo(x,y,32,gold)});ripple(x,wave(x,2),p)})
}else if(v<15){
let p=S(3*u),g=.91+.07*S(u*3);
if(k===0){D.forEach(j=>reel(185*j,-75,j*u,m));each(17,i=>L([[X(i,17,29),120],[X(i,17,29)+15,120]],gold,9));elephant(0,19,.07*p,m*g,p)}
if(k===1){let j=S(u);elephant(0,18,0,m,j);reel(113*j,108-126*Math.abs(j)-77*Math.abs(C(u)),u*2,.68)}
if(k===2){reel(105*S(u),97,u,1.1);elephant(105*S(u),-19,.22*C(u),.75*m,-C(u))}
if(k===3){D.forEach(j=>at(j*(96+248*h),0,j*h,1,()=>{path('M-96 -116H96V116H-96Z');each(8,i=>O(j*79,X(i,8,28),6,gold))}));elephant(0,0,.16*p,1.29*E(.42,.57),p);jet(0,0,.61)}
if(k===4){elephant(-83,2,.06*p,m,.99*m);each(24,i=>{let p=A(.34+i*.037,.68);fade(S(P*p),()=>star(30+202*p,-33-156*S(P*p)+148*p,8,b,i))});water(121)}
}else if(v<20){
if(k===0){dumpling(0,0,0,3.49*m);each(10,i=>{let x=X(i,10,35);L([[x,-143],[x,-118+161*B(.08+i*.14,.34)]],white,9);pulse(x,46,.25+i*.14)})}
if(k===1){at(0,83,.21*S(u*3),m,()=>{path('M-163 0H127Q-19 149 -163 0Z');L([[127,0],[278,-53]],gold,12)});each(4,i=>dumpling(X(i,4,67),62-183*Math.abs(S(u+i*.31)),u+i,.8))}
if(k===2){oval(0,117,226,41,gold);each(8,i=>{let p=A(i*.14,.48);dumpling(X(i%4,4,97),-212+(310-56*Math.floor(i/4))*p*p-17*B(.48+i*.14,.19),4*(1-p),.92);pulse(X(i%4,4,97),100,.48+i*.14)})}
if(k===3)each(5,i=>{let x=X(i,5,98),p=B(.12+i*.24,.77);L([[x,142],[x,27-127*p]],white,6);each(3,j=>L([[x,40-127*p],[x+X(j,3,12),-119*p]],gold,3));dumpling(x,4-137*p,p*.25,.85)});
if(k===4){each(3,i=>dumpling(X(i,3,116),20+8*S(i+u),.1,1));path('M-202 31H202L181 111H-181Z');each(6,i=>trace(34,l=>[X(i,6,51)+15*S(l*10+u*3),18-158*l*m],white,1));at(0,-24-119*h,-.16*h,m,()=>path('M-199 0Q0 -81 199 0Z'))}
}else if(v<25){
let s=.66+.094*k,p=E(s,.63);
if(k===0){each(12,(i,d)=>at(0,0,d-u*.41,1,()=>{let r=139+165*p;star(0,-r,13,a);L([[0,-r],[66,-r+16]],gold)}));card(0,0,-.12,1.91*m*(1-p));burst(0,0,A(s,.65),a,33,248)}
if(k===1){each(8,(i,d)=>at(0,0,d+.42*u,1,()=>{L([[0,-67],[0,-121],[32,-154],[32,-184]],i%2?gold:a,3);O(32,-184,7);star(0,-70-46*((t+i*.13)%1),8)}));O(0,0,65);star(0,0,49*(1-p))}
if(k===2){each(9,(i,d)=>at(159*C(d)*p,126*S(d)*p,d+p,1,()=>path('M0 0L-51 -136L51 -136Z',a,'#392140')));at(0,0,.14*p,1-p,()=>{O(0,-45,41);path('M-63 -41H63V62H-63Z');O(0,0,14,gold);L([[0,11],[0,39]],gold,7)})}
if(k===3){each(5,i=>{c.save();c.beginPath();c.rect(-240,-140,501*(1-p),300);c.clip();card(X(i,5,88)+15*S(i+u*13)*z,0,0,1.3);c.restore()});each(29,i=>{let x=261-501*p;L([[x,X(i,29,8)],[x+87*S(i+u*8),X(i,29,8)]],i%2?gold:a)})}
if(k===4){each(5,i=>{let x=X(i,5,93),d=.38+i*.22,p=A(d,.61);L([[x,-162],[x,-72-97*p]],b);card(x,7+293*p*p,p*1.3,1.18);pulse(x,-70,d)});star(-256+483*t,-74,23,gold,u)}
if(k<3)D.forEach(j=>{let r=E(s-.18,.23);fade(1-exit,()=>L([[-121,-116*j],[-121+242*r,j*(-116+232*r)]],white,7))})
}else if(v<30){
if(k===0){chain(0,E(.65,.51));hammer(0,-226+211*A(0,.65)**2,.66*(1-m),1.41*m);jet(0,12,.65)}
if(k===1){path('M-145 61H145L92 101H-92Z');each(2,i=>jet(0,58,.54+i*.66));hammer(0,-106+84*Math.abs(S(4.76*(sec-.21))),-.48+.55*Math.abs(S(4.76*(sec-.21))),1.16*m)}
if(k===2){mill(1.11);hammer(0,-51,.14*S(u),m);five(0,-153,18*h,a)}
if(k===3){D.forEach(j=>gear(j*142,0,j*u,m*1.37));gear(0,0,-u,1.53*m);hammer(0,0,0,.79*h)}
if(k===4){sun(105-173*m,77*m);mill(1.01);hammer(0,-63,0,h)}
}else if(v<35){
function burger(x,y,s,open){at(x,y,0,s,()=>{at(0,-open,0,1,()=>{path('M-79 -19Q-69 -99 32 -76Q78 -64 79 -19Z',gold,'#a2572d');each(8,i=>L([[X(i,8,13),-46+7*S(i*18)],[X(i,8,13)+4,-48+7*S(i*18)]],white,2))});trace(63,k=>[k*168-84,-7+5*S(k*35)],'#98ec8b',7);path('M-81 4H81V24H-81Z',a,'#7e392a');path('M-78 29H78Q79 58 48 58H-48Q-78 58 -78 29Z',gold,'#945731')})}
if(k===0){each(4,i=>{let s=i*.29;burger(0,-284+(406-73*i)*A(s,.44)**2,.68,0);jet(0,129-73*i,s+.44)})}
if(k===1){each(5,(i,d)=>{let p=1-E(.1+i*.23,.63);card(218*p*C(d+u),133*p*S(d+u),d+u,p)});burger(0,33,m+.6*h,44*Math.abs(S(4*u)))}
if(k===2){c.save();c.beginPath();c.rect(-230,-183,460,366);c.moveTo(126,0);c.arc(126,0,111*E(.29,.24)+55*E(.72,.24)+54*E(1.15,.24),0,T,true);c.clip();burger(-79*t,0,2.09*m,0);c.restore();each(3,i=>jet(119-i*46,32,.34+i*.43))}
if(k===3)each(3,i=>burger(X(i,3,164),64-121*Math.abs(S(u+i*.8)),.91,23*B(.18+i*.38,.72)))
if(k===4){moon(-165,-76,m);card(0,0,.08,1.88*m);burger(216-496*t,-53*S(P*t),1.12,48*Math.abs(S(3*u)));each(6,i=>pulse(156-i*53,21,.29+i*.22))}
}else if(v<40){
let k=2,dir=k%2?-1:1,tempo=[6,7,8,5,9,6,8,5,7,6,6,7,8,5,7,5,7,6,5,6][k],ph=sec*tempo*P/1.6,foot=Math.abs(S(ph)),end=E(2.08,.46),turn=dir*T*[1,.5,1,.5,1,.5,2,.5,1,1,1,1,1.5,1,1,.5,1,.5,1,.5][k]*(t-.056*S(2*u)),wide=[107,126,119,149,104,115,95,168,137,136,141,103,115,115,114,109,125,109,127,118][k],col=['#ff8797','#fff4de','#80dfaf'];
each(3,i=>{let f=d=>{let w=d*dir*4+i*.064,r=223+i*15;switch(k){case 10:return[r*C(w),126*S(w*2)];case 11:return[r*C(w),113*S(w)+24*S(w*6+i*2.09)];case 12:return[r*C(w),127*S(w)-41*C(w*.5)];case 13:return[r*C(w),105+29*S(w*3+i)];case 14:return[149*C(w),145*S(w*.5)];default:return[r*C(w), (118+i*14)*S(w)+14*S(3*w+k)]}};trace(116,p=>f(sec-.017-i*.016-p*1.31*m),col[i],2.3);star(...f(sec),9,col[i],u)});
let pair=D.map(j=>{let d=turn+(j>0?P:0),x=wide*C(d),y=32*S(d),tw=0,lean=.11*S(d),jump=11*foot,kick=.36*S(ph)*j,arm=.33*C(ph);
switch(k){case 0:kick*=2;break;case 1:x+=43*S(u*2);kick=-.54*S(ph);break;case 2:jump=46*foot;break;case 3:x+=69*S(u);jump=0;break;case 4:kick=.91*S(ph);y+=14*C(ph);break;case 5:arm=-1.48*Math.abs(z);tw=j<0?u*2:0;break;case 6:tw=u*2;break;case 7:x*=.53+.6*S(P*t/1.5);arm=-.66;break;case 8:x=167*C(d);tw=1.5*S(u);break;case 9:tw=j*u;lean=.31*S(d);break;case 10:y*=C(d)*2;break;case 11:arm=-.72*S(d);break;case 12:jump+=47*Math.abs(z);break;case 13:tw=u;break;case 14:arm=-1.26;break;case 15:lean+=j<0?.98*end:-.26*end;y+=j<0?48*end:0;break;case 16:kick+=j*1.23*B(1.14,.61);break;case 17:y+=36*end;lean+=.39*j*end;break;case 18:jump+=87*B(1.06,.68);kick+=.8*j*B(1.06,.68);break;case 19:x*=1-.62*end;lean-=.19*j*end;arm=-.61*end}
let phase=sec*P;
if(false&&v===35){x+=54*S(phase);tw+=phase*2;lean+=.17*S(2*phase);jump+=19*B(.38,.63)}
if(false&&v===36){x*=.57;arm=-1.11;tw+=phase;lean+=.23*j;D.forEach(i=>flower(i*198,57*S(u),phase,.49*m))}
if(false&&v===37){trace(42,l=>[x-j*138*l,y+12+43*l*S(l*9-u*3)],j<0?col[0]:col[2],6);jump+=25*B(.6,.7)}
if(false&&v===38){x*=.86;each(5,i=>spray(116*(i%2?-1:1),114,.16+i*.31,gold,.47));kick*=1.32}
if(false&&v===39){x*=1-.37*end;lean=-j*.66*end;arm=-1.16*end;each(4,i=>rose(X(i,4,89),296-155*E(1.94+i*.12,.37),u,.5))}
return {x,y,j,tw,lean,jump,kick,arm}}).sort((l,r)=>l.y-r.y);
for(let {x,y,j,tw,lean,jump,kick,arm} of pair){
let dress=j<0,ink=dress?col[0]:col[2],scale=(1.28+y*.003)*(.81+.19*m);
fade(.49,()=>oval(x,y+111,49-jump*.28,6,ink));at(x,y-jump,lean,scale,()=>{
c.scale(.64+.36*Math.abs(C(tw)),1);
D.forEach(l=>at(l*8,9,l*kick,1,()=>{L([[0,0],[l*4,31],[l*3,61]],ink,10);L([[l*3,58],[l*3,67],[l*15,67]],gold,5)}));
path('M-21 -44Q0 -51 21 -44L13 7H-13Z',ink,dress?'#742a44':'#124337');
if(dress){at(0,2,.08*S(ph),1+.12*foot,()=>{path('M-12 -6Q-31 23 -55 39Q0 69 55 39Q31 23 12 -6Z',ink,'#6e2139');each(3,i=>trace(31,p=>[X(p*92,93,1),35+11*S(P*p)+i*4],col[i],2));each(7,i=>star(X(i,7,11),24+5*C(i),3,gold))})}
else each(4,i=>L([[-9,-35+9*i],[9,-35+9*i]],gold,2));
oval(0,-64,14,16,'#201628',true);oval(0,-64,14,16,col[1]);if(dress){flower(-13,-74,u,.29);trace(23,p=>[-14-32*p,-69+43*p+6*S(7*p+u*3)],ink,4)}else{path('M-15 -73L-12 -88H13L15 -73Z',ink);L([[-24,-73],[24,-73]],gold,4)}
D.forEach(l=>at(l*17,-38,l*arm,1,()=>{L([[0,0],[l*24,16],[l*43,-9+11*S(u*2)]],col[1],5);oval(l*43,-9+11*S(u*2),4,4,gold,true)}))
})}
each(Math.ceil(tempo*1.56),i=>{let s=.14+i*1.6/tempo,p=A(s,.47);fade(B(s,.47),()=>noteMark((i%2?1:-1)*(212+49*p),-20-109*p,.19*S(i+u),.76))})
}
else if(v<45){
flakes();each(7,i=>{let x=X(i,7,68),d=.09+i*.157,p=E(d,.48);trace(30,l=>[x+8*S(l*4+u),143-94*l*p],mintColor(),3);flower(x+8*S(4+u),143-94*p,u*.33,.87*p,i%2?gold:a)});
function mintColor(){return '#a3f2bf'}
if(k===0){snow(0,-52,u,3.4*(1-h));butterfly(0,-49-120*exit,.23*S(u),1.93*h);jet(0,-59,.84)}
if(k===1)each(4,i=>{let p=A(.127*i,1.38);butterfly(-286+572*p,-66+66*S(10*p),.26*C(10*p),.84)});
if(k===2){each(5,i=>butterfly(X(i,5,91),-77+49*S(i+u),.1*S(u+i),E(.16*i,.44)));moon(193,-107,m*.68)}
if(k===3){D.forEach(j=>butterfly(191*j*C(u),-62+71*j*S(u),.4*S(u),1.24*m));heart(0,-55,.58*B(.23,1.26))}
if(k===4){D.forEach(j=>wing(j*23,-39,.26*S(u*3),j*1.24*m));flower(0,-47,-u,1.15*h);each(5,i=>snow(X(i,5,88),-124+36*C(u+i),u,.58*m))}
}else if(v<50){
if(k===0){O(0,0,175*m,white);L([[-148,167],[148,167]],gold,10);c.beginPath();c.arc(0,0,174*m,0,T);c.clip()}
flakes();moon(88,-96,m*.74);let width=k===0?49:77;
each(7,i=>house(X(i,7,width),95+12*C(i),(.71+.39*S(i*42)**2)*m,.09+i*.18));
if(k===1){each(8,i=>star(X(i,8,63),-35+23*S(i),12*E(.11+i*.19,.22),gold,u))}
if(k===2){each(11,i=>snow(X(i,11,49)+19*S(u+i),-211+335*((t+i*.16)%1),u+i,.8*S(P*t)))}
if(k===3){tower(0,0,1.42*m);bell(0,-56,.61*S(3*u),m);each(3,i=>pulse(0,-29,.37+.5*i))}
if(k===4)at(-318+636*t,-61+26*S(2*u),.18*C(2*u),1,()=>{path('M-74 -51L-43 -32H62L37 4H-49Z');trace(43,l=>[-91+182*l,17-29*l**8],gold,4);each(9,i=>star(-89-i*14,18*S(i+u),5,gold))});
trace(62,l=>[548*l-274,96+8*S(l*14)],white,4)
}else if(v===50){k=0;
function alpine(x,y,w,h,r){at(x,y,0,1,()=>{let top=-h*r;line([[-w,0],[0,top],[w,0]],'#16283c',1,true);L([[-w,0],[0,top],[w,0]],a,3);L([[-w*.36,top*.64],[-w*.13,top*.74],[0,top*.61],[w*.15,top*.79],[w*.36,top*.64]],silk,3);each(6,i=>L([[w*.48,top*.47+i*12],[w*.3,top*.61+i*12]],b,1))})}
let q=E(.13,.89);
if(k===0)gear(0,-36,u*.48,2.35*m);
if(k===1)each(5,i=>gear(X(i,5,93),96-(76+57*(2-Math.abs(i-2)))*E(.13*i,.49),u*(i%2?-1:1),.99*m));
if(k===2)D.forEach(j=>gear(j*138,-41,j*u*.5,1.87*m));
if(k===3)each(3,i=>gear(X(i,3,121),-53+18*S(u+i),u*(i===1?-.62:.87),1.29*m));
D.forEach(j=>alpine(136*j,115,131,138,E(j<0?0:.19,.47)));alpine(0,115,151,225,q);
if(k===4){each(5,i=>gear(X(i,5,76),69-171*E(.10+i*.14,.51)+62*Math.abs(i-2),i%2?u:-u,.81*m));}
if(false)each(3,i=>gear(X(i,3,88),81+(i===1?-13:0),u*(i===1?-1:1),.94*E(.21+i*.18,.53)));
if(k===1||k===3)each(24,i=>snow(242*C(i*7),-173+295*((t+i*.31)%1),u+i,.16));
if(k===2)gear(0,4,-u*.72,1.23*q);
pulse(0,-111,.99)

}else{
k=2;let s=[1.21,.78,.57,1.12,1.43][k];
each(3,i=>{let x=X(i,3,157),p=E(i*.147,.44),r=X(i,3,.08),delay=k===2?s+i*.37:s;
at(x,248*(1-p)+18*beat(delay,.074),r,1.36,()=>{page(0,0,0,1.01);if(k===3){L([[-51,32],[51,32]],'#cd4959',13);L([[-51,28],[51,28]],gold,2)}if(k===0||k===4)trace(60,l=>[-35+56*l*E(i*.28+.33,.32),23+5*S(l*19)*S(l*P)],ice,2);
stamp(0,26,.82*E(delay,.2)+.09*beat(delay+.11))});pulse(x,35,delay)});
if(k===1||k===2)each(k===1?1:3,i=>{let q=s+i*.37,x=k===1?18:X(i,3,157);at(x,-254+289*A(q-.36,.36)**2-340*E(q+.06,.27),0,1,()=>{path('M-33 0H33V-19H13Q5 -51 19 -72A25 25 0 1 0 -19 -72Q-5 -51 -13 -19H-33Z',gold,'#762534');L([[-28,-9],[28,-9]],a,3)})});
if(k===0||k===4){let p=A(.28,k===0?.91:1.13);plume(-174+382*p,26-54*S(P*p)-190*exit,.79+.16*S(u*7),1.48)}
if(k===3)D.forEach(j=>trace(64,l=>[j*269*l*m,47+51*S(l*8+u)*(1-h)],'#e55666',6));
}c.restore()}

return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}}}})();
const cache=new Map(),sr=48000;
function synth(id){
let seed=123+id*379,R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1),N=sr*3.34,l=new Float32Array(N),r=new Float32Array(N),tau=Math.PI*2,pi=Math.PI,s=Math.sin;
function paint(t,d,x,fn){let i=Math.round(t*sr),n=Math.min(Math.ceil(d*sr),N-i);for(let j=0;j<n;j++){let p=j/n,val=fn(j/sr,p,j)*Math.min(1,j/24,(n-j)/125),pan=typeof x==='function'?x(p):x;l[i+j]+=val*Math.sqrt(.5-.48*pan);r[i+j]+=val*Math.sqrt(.5+.48*pan)}}
function tone(t,d,f,end,vol,x=0,at=.003,dec=5,mod=0){paint(t,d,x,(u,p)=>vol*Math.min(1,u/at)*Math.exp(-dec*p)*s(tau*u*(f+(end-f)*p*.5)+mod*Math.exp(-6*p)*s(tau*f*1.413*u)))}
function noise(t,d,f,end,vol,x=0,at=.04,dec=3,Q=.34){let lo=0,bp=0;paint(t,d,x,(u,p)=>{let q=2*s(pi*(f+(end-f)*p)/sr);lo+=q*bp;bp+=q*(R()-lo-Q*bp);return vol*bp*Math.min(1,u/at)*Math.exp(-dec*p)})}
function body(t,f,x=0,g=1){[1,1.41,2.73,4.21].forEach((m,i)=>tone(t,.22/(1+i*.3),f*m,f*m*.88,g*.37/(1+i),x));noise(t,.08,2300,420,g*.32,x,.001,5)}
function pluck(t,f,x,br=.51){let m=Math.round(sr/f-.5),b=Float32Array.from({length:m},R),prev=0;paint(t,1.02,x,(u,p,i)=>{let k=i%m,h=b[k];b[k]=.996*(prev*br+h*(1-br));prev=h;return h*Math.exp(-3*p)*.68});tone(t,.51,f,f,.138,x)}
function splash(t,x,g=1){noise(t,.49,2900,420,.23*g,x,.018,4);for(let i=0;i<26;i++){let f=463+420*R();tone(t+.03+i*.011,.071,f,2.18*f,.075*g,x+.17*R(),.004,4)}}
function snap(t,x){noise(t,.045,6300,1300,.34,x,.001,7);tone(t,.055,928,215,.3,x)}
function horn(t,d,f,x){paint(t,d,x,(u,p)=>Math.min(u*22,1)*Math.min(1,(1-p)*6)*.29*Math.tanh(1.72*s(tau*f*u+.1*s(31*u))+.42*s(tau*f*2*u)+.31*s(tau*f*3*u)))}
function repeat(n,fn){for(let i=0;i<n;i++)fn(i)}
function ping(t,f,x){[1,2.013,3.91,5.38].forEach((m,i)=>tone(t,.81/(1+i*.6),f*m,f*m*.999,.24/(1+i),x))}function wing(t,x){noise(t,.123,880,226,.39,x,.035,2);noise(t+.061,.095,5400,1240,.107,x,.022,3)}
switch(id){
case 0:repeat(6,i=>{let t=.17+.13*i;tone(t,.074,685+i*210,685+i*210,.19,0,.004,2,1.25);let q=.7+.31*i;noise(q-.19,.21,440,3800,.38,p=>(i%3-1)*(1-p),.124,1.4);snap(q,0);tone(q,.23,216,50,.52)});tone(2.43,.41,1630,815,.127);break
case 1:repeat(8,i=>{let x=p=>Math.max(-1,Math.min(1,2*p-1)),t=i*.11+(i>4?.54+.1*(i-5):0);noise(t,1.31,530,1990,.082,x,.26,1.5);repeat(5,j=>wing(t+.22*j,-.78+j*.37));let f=1160+110*i;tone(t+.45,.082,f,f*1.74,.093,-.34);tone(t+.54,.108,f*1.45,f*.77,.089,.31)});break
case 2:[392,587,784,880,1175,987,739,659,988,1175].forEach((f,i)=>{let x=.64*s(i*2.4);ping(.12+i*.124,f,x);tone(.28+i*.124,.37,f*2,f*1.996,.061,-x)});tone(.05,1.83,146,147,.125,0,.62,1);break
case 3:repeat(6,i=>{body(.09+i*.11,259+i*22,.68*s(i),.45);noise(.095+i*.11,.136,3150,1360,.12)});noise(.65,.51,1130,4780,.29,0,.27,2.8);[196,294,392,494].forEach((f,i)=>horn(.82+i*.065,.86-i*.052,f,i*.28-.42));break
case 4:[.28,.79,1.3].forEach((t,i)=>{let j=i===1?-1:1;tone(t,.087,1480,621,.115,j*.63);noise(t+.105,.31,1300,470,.26,p=>j*(p*1.6-.8),.096,3);body(t+.45,129,j*.62,.44);body(t+.491,160,j*.63,.24)});paint(.035,.31,-.59,(u,p)=>.188*s(pi*p)*s(tau*(531+178*s(pi*p))*u+1.5*s(tau*567*u)));break
case 5:noise(.03,.66,320,4600,.43,0,.39,1.6);body(.655,129,0,1.41);tone(.66,.39,168,40,.65);repeat(8,i=>{let f=579+R()*152;ping(.673+i*.039,f*2.21,s(i*4)*.74);noise(.68+i*.039,.081,4300,720,.149,.74*s(i*4))});break
case 6:repeat(29,i=>noise(.03+i*.016,.048,4900+R()*1600,2143,.27,R()*.56,.003,4));tone(.38,.53,264,829,.21,p=>p*1.5-.75,.032,2,2.5);tone(.44,.78,688,151,.25,p=>.7-p*1.4,.26,1.4);body(1.21,272,0);[711,1187,1810,2898].forEach(f=>tone(1.21,.67,f,f*.997,.19));noise(1.22,.5,4100,2380,.29);tone(1.42,.85,186,730,.18,p=>.72-1.44*p,.1,1.4);body(2.30,244,0);[533,799,1109].forEach(f=>tone(2.32,.75,f,f*.995,.16));break
case 7:repeat(3,i=>wing(.04+i*.39,0));horn(.14,.39,261,-.46);horn(.5,.37,392,.43);[261,329,392,523].forEach((f,i)=>horn(.89,.78,f,.36*i-.54));ping(1.05,1319,.11);break
case 8:repeat(14,i=>{let x=.71*s(i*.69);noise(.064+i*.102,.109,6400,870,.28,x,.018,3);body(.133+i*.102,445+R()*89,x,.29)});pluck(.67,330,-.33);pluck(1.22,494,.34);break
case 9:repeat(3,i=>{let t=[.32,.99,1.82][i],x=i*.61-.61;tone(t-.311,.301,503,1559,.145,x,.089,1);noise(t,.42,352,99,.61,x,.003,4);tone(t,.39,121,39,.54,x);repeat(53,j=>noise(t+.016*j,.021,4500+R()*2000,1910,.21+.14*R(),x+.31*R(),.001,6))});break
case 10:paint(.02,1.95,p=>.83*s(10*p),(u,p)=>s(pi*p)*(.24*s(tau*98*u+2*s(9*u))+.21*s(tau*391*u+31*s(10*u))));[.18,.79,1.45].forEach((t,i)=>{noise(t-.15,.44,870,2493,.24,p=>.91*(1-2*p),.13,3);tone(t,.37,1160,440,.18,i%2?.65:-.65,.041,4,2)});break
case 11:paint(.01,1.85,p=>1.44*p-.72,(u,p)=>.33*s(pi*p)*Math.tanh(1.6*s(tau*56*u+4*s(8*u))+.58*s(tau*121*u)));repeat(26,i=>{let t=.02+i*.061;body(t,176+45*R(),i*.048-.62,.21+.08*R())});[.62,.91,1.45].forEach((t,i)=>{let x=(i-1)*.62;body(t,92,x,1.46);noise(t,.41,970,251,.35,x,.01,3)});break
case 12:paint(.03,1.87,p=>.66*s(tau*p*3),(u,p)=>.23*s(pi*p)*s(tau*175*u+7*s(tau*53*u+2*s(16*u))));repeat(9,i=>{let t=.14+.17*i;tone(t,.13,580+i*71,1220-i*53,.124,s(i*2),.03,3,2)});tone(.81,.44,87,43,.59);break
case 13:noise(.01,1.91,1150,680,.18,p=>p-.5,.21,1);repeat(7,i=>{let t=.31+.14*i,x=i*.23-.69;body(t,133+i*29,x,.55);splash(t+.049,x,.4);tone(t+.16,.32,336+i*51,367+i*51,.08,-x)});break
case 14:repeat(13,i=>{let t=.009+i*.045;body(t,485,0,.33);snap(t+.021,.17)});noise(.59,.19,4200,308,.39,0,.013,4);body(.61,82,0,1.2);paint(.65,1.15,p=>.31*s(tau*p),(u,p)=>.32*s(pi*p)*Math.tanh(2.35*s(tau*271*u+10*s(17*u)+46*s(pi*p))+.18*R()));break
case 15:noise(.01,1.93,310,1600,.21,0,.37,2);[.17,.47,.86,1.2].forEach((t,i)=>{body(t,90,.43*(i%2?1:-1),1);tone(t,.37,73,49,.29)});horn(.48,1.04,146.83,-.43);horn(.81,.98,220,.4);horn(1.17,.67,293.66,.02);break
case 16:repeat(5,i=>{let t=.1+i*.23,x=.73*s(i*3.75);noise(t,.54,397,1610,.26,p=>x*(1-p),.36,1.5);tone(t+.45,.153,520+i*82,82,.41,0,.013,3,2.8);noise(t+.48,.11,3100,450,.26,0,.007,5)});tone(1.63,.31,160,47,.47,.05,.035,3,1.6);break
case 17:noise(.03,1.83,452,1060,.19,0,.37,1.1);repeat(16,i=>{let t=.069+.102*i;body(t,i%2?327:188,.38*s(i),.42);tone(t,.12,812,673,.071)});noise(.17,.75,118,291,.62,0,.21,1.6);body(.99,67,0,1.53);ping(1.01,531,0);break
case 18:repeat(3,i=>{let x=(i-1)*.61,t=.57+.37*i;noise(.021+i*.294,.31,4590,981,.25,x,.049,1.7);body(t,105+17*i,x,1.33);snap(t+.025,x);noise(t+.12,.09,2214,4745,.16,x,.008,3);body(t+.16,356,x,.37)});break
case 19:noise(.03,1.93,1547,657,.081,0,.37,1);[293.66,349.23,440,523.25,466.16,440,392,329.63,349.23,293.66].forEach((f,i)=>{let t=.09+i*.153,x=(i-5)*.14;tone(t,.44,f,f,.31,x,.017,3.2);tone(t,.35,f*2.001,f*2,.092,x,.022,4);tone(t,.44,f*3.99,f*4,.046,x)});[146.83,174.61,130.81,146.83].forEach((f,i)=>pluck(.09+i*.459,f,-.23));break
}
let peak=.001,pow=0;for(let i=0;i<N;i++){peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));pow+=l[i]*l[i]+r[i]*r[i]}
let gain=Math.min(.95/peak,.094/Math.sqrt(pow/(2*N)));for(let i=0;i<N;i++){l[i]*=gain;r[i]*=gain}return [l,r]}


const takes={
"138":["mikanchan",2,0], // Lock On
"12":["third",15,1], // Flock Rush
"48":["next51",50,6], // Galactic Toss XL
"86":["extras16",15,9], // Golden Willow III
};
function draw(ctx,id,t){
 const [key,v]=takes[id];
 ctx.save();
 try {
  if(id==='138'||id==='07'){ctx.translate(350,215);ctx.scale(1.12,1.12);ctx.translate(-350,-215)}
  sources[key].draw(ctx,v,t)
 } finally {ctx.restore()}
}
function schedule(ac,out,id){
 const [key,v,i]=takes[id];
 if(i>=20)return sources[key].sound(ac,out,v,ac.currentTime);
 if(!cache.has(i)){
  const b=ac.createBuffer(2,160320,48000);
  synth(i).forEach((samples,j)=>b.copyToChannel(samples,j));cache.set(i,b)
 }
 const src=ac.createBufferSource();src.buffer=cache.get(i);src.connect(out);src.start()
}
function play(id){
 const ac=getAudioCtx(),out=ac.createGain();
 out.gain.value=.72*(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:1);
 out.connect(getSfxBus(ac).input);
 try{schedule(ac,out,id)}catch(e){out.disconnect();throw e}
 const timer=setTimeout(()=>out.disconnect(),3000);
 return {stop(){clearTimeout(timer);out.disconnect()},finish(){}}
}
window.dance=sources.studio52;window.FateReviewedTakes={draw,schedule,play,ids:Object.keys(takes),handles:id=>Object.hasOwn(takes,id),newSound:id=>Object.hasOwn(takes,id)&&!['06','07','14','22','84'].includes(id)};
})();
// Generated from approved gallery takes by .tools/install70.cjs
(()=>{'use strict';const prev=window.FateReviewedTakes,src=Object.create(null),mixes=new Map();

// Sixty
;(()=>{let ctx,variant=0;
function draw(i,t){
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13

c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(1.367,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
function piece(x,y,r,s,type,h=jade){A(x,y,r,s,()=>{let f=G(h+'bb',h===jade?'#225a5a':'#853347',ink)
path('M-46 61Q-14 24 -21 -11H21Q14 27 46 61Z',f,iv,2);path('M-46 55H46L54 76H-54Z',f,h,3);line('M-44 65H44M-30 -6H30',gold,4)
if(type===0)path('M-32 -14L-48 -37V-77H-28V-58H-10V-77H10V-58H28V-77H48V-37L32 -14Z',f,iv)
else if(type===1){path('M-25 -13Q-64 -55 0 -77Q64 -55 25 -13Z',f,iv);line('M0 -102V-65M-15 -89H15',h,8)}
else if(type===2){path('M-31 -13L-53 -80L-19 -44L0 -91L19 -44L53 -80L31 -13Z',f,iv);row(3,j=>O(j*53,j?-80:-91,6,gold))}
else{path('M-20 -12Q-59 -53 0 -95Q59 -53 20 -12Z',f,iv);line('M21 -75L-2 -45',ink,6)}
line('M-29 -22H29M-19 43L-9 19',h,3)})}
function knight(x,y,s,r=0,d=1){A(x,y,r,s,()=>{c.scale(d,1);path('M-53 65Q-33 41 -49 -7Q-71 -73 8 -89L19 -108L28 -83L62 -33L48 -15L19 -27L5 -38Q-1 -20 24 1Q49 19 44 62Z',G('#c5f1d3','#47877c','#16253a'),iv,3);path('M-45 35L-68 16L-56 12L-76 -12L-61 -15L-74 -41L-56 -43Q-48 -84 6 -88Q-48 -51 -40 -13Z','#223644',jade);line('M6 -38Q-15 -32 -11 -61M28 -79L39 -43L56 -33M-32 44Q-30 22 -18 14',iv,2);O(20,-59,4,ink,gold);path('M-54 56H48L61 77H-64Z',shade,gold,3);line('M-51 65H50',jade,3)})}
function tile(x,y,s,h){A(x,y,0,s,()=>path('M0 -31L59 0L0 31L-59 0Z',h+'39',h,2))}
function pawn(x,y,s){A(x,y,0,s,()=>{path('M-34 46Q-5 9 -17 -14H17Q6 9 34 46Z',wine,rose);O(0,-31,23,G(rose,wine),iv);line('M-22 -6H22M-37 47H37',gold,6)})}
function fist(x,y,s,r){A(x,y,r,s,()=>{path('M-49 101L-44 35L-74 -15L-56 -65L-14 -82L44 -75L65 -49L56 14L36 39L46 101Z',G('#d3915f','#743933','#452537'),iv,3);row(4,(j,n)=>A(j*29,-53+6*j*j,-.05,1,()=>path('M-15 -19Q0 -37 14 -19V15Q0 29 -15 15Z','#995438',paper)));path('M-68 -15L-36 -45L18 -36Q17 -15 -22 -12L-32 2Q-10 7 -16 29','#944636',iv,3);path('M-55 51L45 42L55 105H-59Z','#722339',gold,3);line('M-54 64L46 55',gold,4);O(28,76,6,gold)})}
function rays(a){let m=pop(a);fade(.69*m,()=>{glow(0,0,211,gold);N(18,(j,r)=>A(0,0,r+.13*t,m,()=>path('M-5 -88L0 -'+(j%2?159:182)+'L5 -88Z','#ffce775f',brass,1)))})}
function horn(){path('M-155 -10Q43 4 117 -81V77Q50 7 -155 10Z',G(gold,'#905029','#402632'),gold,3);oval(117,-2,26,79,gold,'#392336');line('M-70 10V53Q-47 90 4 56V22M-155 -21V22',iv,7);path('M-53 4V106L-8 83L36 106V16Z',wine,gold,3);line('M-36 34L-10 60L17 34',gold,5)}
function dice(x,y,s,r,b,n=6){A(x,y,r,s,()=>{let v=Math.floor(b/(P/2)),f=b-v*P/2;for(let j=0;j<2;j++){let a=f-j*P/2;c.save();c.translate(54*S(a),0);c.scale(Math.max(.001,C(a)),1);let p=new Path2D;p.roundRect(-54,-54,108,108,10);path(p,G('#547398','#243456','#12172c'),gold,3);let k=1+((n-1+v-j+60)%6);if(k%2)O(0,0,9,iv);if(k>1)pair(h=>O(29,29*h,8,iv));if(k>3)pair(h=>O(29,-29*h,8,iv));if(k===6)pair(()=>O(29,0,8,iv));c.restore()}})}
function cup(x,y,r,s){A(x,y,r,s,()=>{path('M-61 -88H61L89 64Q0 110 -89 64Z',G('#7a4860','#402338','#1c192b'),gold,4);oval(0,67,90,20,gold,ink);line('M-61 -68H61M-82 42Q0 17 82 42',brass,4);row(3,j=>A(j*39,-14,0,.72,()=>path('M0 -25L18 0L0 25L-18 0Z',wine,iv)))})}
function locket(x,y,r,s,b){A(x,y,r,s,()=>{oval(0,0,70,87,gold,'#292337');oval(0,0,62,78,iv);O(0,-96,10,null,brass,5);if(b){path('M-39 48Q-28 26 -5 21L-4 6L-23 5L-21 -6L-33 -9L-22 -24Q-9 -57 19 -38Q42 -24 23 4L18 22Q37 28 41 48Q0 66 -39 48',paper);path('M-24 -22Q-22 -58 18 -45Q43 -39 31 -10Q54 9 40 30Q17 12 14 -15L4 -7L6 -23Q-4 -14 -24 -22',brass)}else{path('M0 45C-91 -8 -34 -57 0 -17C39 -60 82 -5 0 45',wine,rose);line('M-30 -9Q-27 -26 -13 -19',iv,4)}})}
function guard(x,y,s){A(x,y,0,s,()=>{path('M0 -93L89 -64Q95 65 0 107Q-95 65 -89 -64Z',G('#327268','#16363f','#14232b'),gold,4);pair(()=>line('M0 -82L78 -56Q76 53 0 95',mint,2));path('M-49 -1L-1 -42L49 -1H32V43H7V12H-7V43H-32V-1Z',paper)})}
function sea42(){row(4,j=>trace(p=>[-254+508*p,104+14*j+8*S(26*p+j*.65+t*11)],j%2?mint:steel,2,u))}
function birds(x,y,s){A(x,y,0,s,()=>{pair(()=>line('M0 0Q8 '+(-32*C(t*26))+' 35 '+(-14*C(t*26)),iv,4))})}
function song(x,y,r,s,h){A(x,y,r,s,()=>{line('M-19 23V-31L26 -43V11',h,6);line('M-18 -23L24 -34',h,5);for(let j of [0,1])A(-31+j*45,23-j*12,-.36,1,()=>oval(0,0,13,8,h,h))})}
function bloom(x,y,r,s){A(x,y,r,s,()=>{N(6,(j,a)=>A(0,0,a,1,()=>path('M0 0C-43 -27 -12 -58 0 -47C17 -57 31 -27 0 0','#945078c9',rose)));O(0,0,11,metal(),iv)})}
function uke(x,y,r,s){A(x,y,r,s,()=>{path('M-15 -142L-22 -173H22L15 -142L13 -16Q75 -22 53 37C111 128 -111 128 -53 37Q-75 -22 -13 -16L-15 -142Z',G('#9b4b33','#462431','#ad6042'),gold,3);O(0,24,23,ink,iv);line('M-28 69H28M-16 -140H16',iv,6);row(4,j=>trace(p=>[6*j+6*S(92*t+j)*S(P*p)*kick(.21,.63),-155+222*p],paper,1.5));pair(()=>line('M24 -165H15M24 -151H15',gold,5))})}
function sheet(x,y,r,s){A(x,y,r,s,()=>{path('M-77 -106H77V106H-77Z',G(iv,'#d0ae7c'),gold);row(9,j=>trace(f=>[-57+113*f,j*19+3*S(f*41+j)+2*C(f*67+j*13)],'#5a3733',1.7))})}
function helm(x,y,r,s){A(x,y,r,s,()=>{path('M-57 9Q-58 -68 0 -66Q58 -68 57 9L49 60L9 81V52L36 21L8 13L0 37L-8 13L-36 21L-9 52V81L-49 60Z',G('#b67254','#54213b','#241f39'),gold,3);line('M0 -64V0M-59 5L0 -8L59 5',iv,4);path('M-9 -65Q-5 -112 75 -92L116 -45Q62 -79 9 -65Z',wine,rose)})}
function drum(x,y,r,s){A(x,y,r,s,()=>{path('M-96 -51V38Q0 92 96 38V-51Z',G('#ad3841','#3c1e32'),gold,4);row(4,j=>line('M'+(44*j-22)+' -30l22 77l22 -77',iv,3));oval(0,-51,96,23,gold,paper);line('M-92 27Q0 72 92 27',gold,5)})}
function star42(x,y,s){A(x,y,0,s,()=>{let p=new Path2D;N(10,(j,a)=>{let l=j%2?17:41;p.lineTo(l*S(a),-l*C(a))});p.closePath();path(p,metal(),iv)})}
function poster(x,y,r,s){A(x,y,r,s,()=>{path('M-65 -92H65V92H-65Z','#eed2a1',brass);path('M-49 19L-18 -18V-57H-7V-23H7V-35H28V-13L48 19Z',wine);line('M-49 38H49M-49 53H22M-49 68H40',wine,6);O(28,-57,14,wine)})}
function town(){row(7,(j,n)=>A(j*74,115+10*S(j),0,pop(.03+.036*n),()=>{path('M-36 22V-57L0 -83L36 -57V22Z','#312636',brass);pair(()=>line('M15 -43V-21',t>.18+n*.074?gold:ink,10))}))}
function board(){row(5,j=>tile(j*110,88,u,j%2?gold:jade))}
const heat43='#ff9843';const snap43=(a,d)=>fly(a,d)**3
function cut(a,x,y,h){let m=fly(a,.31);if(m<=0||m>=1)return;fade(1-m,()=>{glow(x,y,165,h);N(18,(j,r)=>A(x,y,r,1,()=>{let d=out(a,.27)*(68+31*(j%5));path('M-4 '+d+'l4 -'+(37*(1-m))+'l4 39Z',h)}))});burst(a,x,y,h)}
function heart(x,y,r,s){A(x,y,r,s,()=>{path('M0 64C-133 -17 -42 -106 0 -44C44 -106 133 -17 0 64Z',G('#f98983','#b63657','#521e42'),iv,3);line('M-49 -18Q-45 -50 -24 -42',paper,5)})}
function sun43(x,y,s){A(x,y,0,s,()=>{glow(0,0,176,gold);O(0,0,55,metal(),iv);N(14,(j,r)=>A(0,0,r+.3*t,1,()=>path('M-6 -61L0 '+(j%2?-90:-127)+'L6 -61Z','#ffbd5577',gold)))})}
function kite(x,y,r,s){A(x,y,r,s,()=>{trace(f=>[19*S(f*10+18*t),68+98*f],paper);path('M0 -69L54 -9L0 69L-54 -9Z','#28585d',mint);path('M0 -69V69L-54 -9Z',wine,gold);line('M-54 -9H54',iv);row(3,j=>A(19*S((.49+.3*j)*10+18*t),116+29*j,.32*w,1,()=>path('M-10 -6L10 6V-6L-10 6Z',gold)))})}
function banner(x,y,r,s){A(x,y,r,s,()=>{line('M0 -158V144',gold,6);O(0,-158,8,iv);let p=new Path2D;for(let j=0;j<=62;j++)p.lineTo(j*3.5,-146+j*.39*S(.15*j-15*t));for(let j=62;j>=0;j--)p.lineTo(j*3.5,-6+j*.39*S(.15*j-15*t));path(p,'#952c43e6',gold,3);star42(84,-72+9*S(3.6-15*t),1)})}
function crown43(x,y,r,s){A(x,y,r,s,()=>{path('M-91 -43L-44 -3L-29 -46L0 -21L29 -46L44 -3L91 -43L71 50H-71Z',G(gold,'#995432','#432136'),iv,3);line('M-71 35H71',gold,5);row(3,j=>O(42*j,17,8,wine,iv))})}
function chessHit(a,x,y){let h=fly(a,.16);c.translate(13*S(176*t)*(1-h)**3*(h>0),9*C(184*t)*(1-h)**3*(h>0));cut(a,x,y,iv)}
function floor43(a,dx=0){row(5,(j,n)=>{let m=fly(a+.023*Math.abs(j),.28);tile(109*j+dx,101-47*S(P*m)/(1+Math.abs(j)),.94*u,n%2?jade:gold)})}
function toss(x,y,a,d,h,kind=0){let p=fly(a,.42);fade(1-p*p,()=>piece(x+d*230*p,y-139*S(.94*P*p)+128*p*p,d*p*5.6,u*(1-.47*p),kind,h))}
function bolt(a,x,y,z,h){let f=fly(a,.31);if(!f||f===1)return;fade(S(P*f)**.48,()=>{let d=new Path2D();N(17,j=>{let b=j/16;d.lineTo(x+(j===0||j===16?0:(17*S(j*17.97+Math.floor(t*23))+11*C(j*1.34)+16*S(j*.47))),y+(z-y)*b)});c.shadowBlur=15;c.shadowColor=h;N(3,j=>{let H=y+(z-y)*(.22+.24*j),d=j%2?-1:1;trace(q=>[x+d*(56*q+9*S(17*q)),H+67*q],h,1.6) });path(d,null,h,7);path(d,null,iv,2)})}
const spring=(a,d)=>{let z=fly(a,d);return 1-(1-z)**3*C(z*8.7)},smear=(x,y,r,s,h)=>A(x,y,r,s,()=>path('M0 -12Q-126 -12 -238 0Q-119 -1 0 11Z',h+'5a')),sweep44=(a,x,y,h)=>{let p=fly(a,.34);if(p>0&&p<1)fade(1-p,()=>{glow(x,y,149,h);oval(x,y,206*out(a,.28),45*out(a,.28),h)})}
function swallow(x,y,r,s,h,f){
 A(x,y,r,s,()=>{
 function wing44(z,front){A(-11,-4,z,1,()=>{path('M0 0Q-8 -64 -108 -92Q-75 -62 -66 -34L-84 -46Q-64 -4 -27 4Z',front?G('#486a86','#1b2c49'):ink,h,2.5);line('M-15 -10Q-42 -48 -89 -79M-34 -12L-59 -33',h,1.4)})}
 wing44(.15+.83*f,false);path('M-54 7L-111 -16L-83 9L-108 32L-48 18Q13 39 51 -2L76 -11L53 -15Q35 -44 8 -16Z','#172f46',h,2.6);path('M-43 16Q7 21 30 -9L53 -3Q14 38 -43 16',paper);path('M18 -8L54 -6Q36 13 18 -8',rose);O(36,-17,3,iv);wing44(-.28+.96*f,true)
 })}
function palm44(z){A(121+138*(1-z),55+23*(1-z),-.1+.63*(1-z),1,()=>{path('M143 0L93 4L40 -19L5 -60Q-9 -69 -9 -50L10 -8L-4 -4L-75 -17L-107 -51Q-123 -63 -124 -43L-117 -30Q-132 -36 -131 -17L-90 27L-23 53L65 56L144 88Z',G('#d39976','#ad6a50','#4f3443'),paper,2.7);line('M-117 -30L-87 6L-30 25M-75 -17L-57 -6L-9 5M10 -8Q45 5 33 24',iv);path('M85 -4L165 3L156 101L63 68Z','#295850',gold,3);line('M96 -2L75 70',mint,4);O(103,48,6,gold)})}
function butterfly(x,y,r,s,h){A(x,y,r,s,()=>{pair(()=>{c.scale(.12+.88*Math.abs(C(21*t+x*.013)),1);path('M0 0C81 -108 104 -18 50 4C84 45 44 72 2 11Z',h+'8c',iv);line('M0 1Q31 -2 57 -34M3 4Q30 21 39 40',h,4);O(38,-21,8,h)});line('M0 21V-11L-9 -23M0 -11L10 -23',gold,4)})}
function coin44(x,y,r,s){A(x,y,0,s,()=>{c.scale(.1+.9*Math.abs(C(r)),1);O(0,0,60,G('#d99953','#694330','#311b2f'),gold,4);O(0,0,49,null,iv);N(22,(j,a)=>O(54*C(a),54*S(a),1.4,gold));star42(0,0,.94)})}
function plume(x,y,r,s){A(x,y,r,s,()=>{path('M0 101Q-78 -5 -21 -115Q6 -149 35 -158L41 -68L28 -43L46 -58Q48 16 5 86Z',G('#f07261','#8d213d','#361834'),rose,2);row(9,j=>{let b=j*18-20;line('M0 '+b+'l'+(j>1?20:29)+' -33M0 '+b+'l-30 -31','#efa188',1.3)});line('M0 135Q-4 -4 29 -143',iv,3)})}
function seat(x,y,r,s){A(x,y,r,s,()=>{path('M-53 -77Q0 -118 53 -77L44 13H-44Z',G('#9e4451','#4e2031'),brass,4);path('M-44 13H44L63 43H-63Z',wine,gold);pair(()=>line('M54 44L61 99M39 15L37 82M49 -79L56 -101',brass,6));star42(0,-34,.53)})}
function fist44(x,y,r,s){A(x,y,r,s,()=>{path('M-46 102L-45 31L-72 -26L-51 -61L-24 -77L36 -68L65 -43L57 8L36 35L48 102Z',G('#e7ab6c','#9f5844','#482330'),iv,3);row(4,(j,k)=>A(j*28,-44+j*j*7,.04*j,1,()=>path('M-14 -18Q-1 -45 14 -18L13 13Q0 25 -14 13Z','#9e5643',paper)));path('M-67 -13L-34 -39L13 -33Q20 -12 -21 -9L-28 0Q-4 4 -16 27','#995344',paper);path('M-53 49L43 42L57 114H-58Z',wine,gold,3);line('M-52 60L45 53',iv,3);O(27,75,6,gold)})}
function light44(x,y,s){A(x,y,0,s,()=>{glow(0,-54,110,heat44);path('M0 0C-81 -12 -13 -61 -22 -102L-4 -66L13 -133Q8 -98 34 -63Q61 -17 0 0Z','#cc4936bd',gold,3);path('M0 0Q-26 -18 2 -71Q30 -19 0 0',iv)})}
const heat44='#ffa43b'
function ground(a,r=0){A(0,76,r,1,()=>row(5,(j,n)=>row(2,(l,k)=>{let b=kick(a+.039*Math.abs(j)+.021*k,.26);tile(103*j+48*l,l*54-56*b,.89*u,(n+k)%2?jade:gold)})))}
function break44(a,x,y,dir){let z=fly(a,.41);if(!z)return;N(13,(j,r)=>{let f=out(a,.34);let xx=x+dir*(80+137*C(r))*f,yy=y-f*(58+91*S(r))+198*z*z;fade(1-z,()=>A(xx,yy,r+8*z,.54+.32*S(j),()=>path('M-11 -28L20 -11L-6 24Z',wine,rose)))})}
function blur44(x,y,r,s,fn){for(let j=3;j>0;j--)fade(.16/j,()=>A(x-j*r,y,0,s,fn));A(x,y,0,s,fn)}
function lamp(x,y,s){A(x,y,0,s,()=>{O(0,-73,23,null,gold,5);path('M-51 -49H51L39 60H-39Z',G('#ef923e','#592734'),gold,4);glow(0,0,134,heat44);light44(0,39,.63+.045*S(35*t));path('M-61 -47L-24 -78H24L61 -47ZM-50 58H50L62 79H-62Z',ink,gold,4);pair(()=>line('M25 -44L20 53',brass,4))})}
function wheel(x,y,s,r){A(x,y,r,s,()=>{O(0,0,79,'#281b28',brass,9);O(0,0,69,null,gold,3);N(10,(_,a)=>A(0,0,a,1,()=>line('M0 0V67',brass,7)));O(0,0,17,wine,gold,4)})}
function medal(x,y,r,s){A(x,y,r,s,()=>{path('M-43 -86H43L31 -34L0 -10L-31 -34Z',wine,gold,3);line('M-19 -84L-13 -32M19 -84L13 -32',paper,6);O(0,17,47,metal(),gold,4);O(0,17,39,wine,iv);star42(0,17,.82)})}
function bell45(x,y,r,s){A(x,y,r,s,()=>{O(0,-88,18,null,brass,7);O(42*S(23*t),59,19,gold,ink,3);path('M-94 57C-43 11 -85 -74 0 -77C85 -74 43 11 94 57Z',metal(),iv,3);line('M-68 29H68M-82 47H82M-45 -55H45',wine,4);star42(0,-14,.64)})}
function blade(x,y,r,s,a){A(x,y,r,s,()=>{path('M-19 -140H19L14 -53H-14Z',G('#863541','#291929'),gold,3);row(5,j=>line('M-15 '+(-98+j*14)+'l30 7',brass,4));path('M-24 -148H24L19 -133H-19ZM-39 -60Q0 -52 39 -60L31 -45H-31Z',metal(),iv);path('M-19 -44H23Q31 77 -13 132L-19 81Z',G('#e4f9ff','#6892ac','#22233e'),iv,3);path('M12 -43Q19 56 -13 132Q31 77 23 -43Z',paper);line('M-10 -31L-9 78',steel,2);trace(p=>[20-33*p*p,37+95*p],'#e1354d',7,e(a,.14));let z=fly(a,.22);if(z>0&&z<1)shine(7,-38+135*z,iv)});N(3,j=>{let b=a+.14+j*.137,f=fly(b,.18);if(t>b)fade(1-f**5,()=>A(x-s*(13*C(r)+132*S(r)),y+s*(132*C(r)-13*S(r))+86*f*f,0,pop(b)*1.28,()=>path('M0 -15Q-17 9 0 12Q17 9 0 -15','#be193c',rose)))})}
function ghost(x,y,r,s,crowned=true){A(x,y,r,s,()=>{glow(0,0,114,lilac);path('M-51 0C-96 -114 89 -117 53 -6Q32 33 12 34Q-21 53 41 103Q-26 83 -32 30Z',G('#ffffff','#c5d8ff','#776bbb'),iv,3);pair(()=>{path('M10 -24Q26 -17 42 -44Q41 0 10 -10Z',ink);path('M34 1Q67 6 54 45L44 32L38 40L31 25L22 33Q18 5 34 1',iv,steel)});oval(0,6,6,12,ink,ink);if(crowned){path('M-42 -65L-49 -99L-20 -86L0 -111L22 -86L46 -99L39 -65Z','#362448',lilac,3);O(0,-86,10,'#984aad',iv)}})}
function beast(x,y,r,s){A(x,y,r,s,()=>{path('M0 -73L38 -66L96 -125L92 -29L122 9L95 5L111 44L67 37L23 96H-23L-67 37L-111 44L-95 5L-122 9L-92 -29L-96 -125L-38 -66Z',G('#ffffff','#c3e5f2','#618ca5'),iv,3);pair(()=>{path('M57 -55L84 -95L78 -34Z','#784669');path('M16 15L78 -17Q61 31 16 15',ink,wine,4);O(44,7,9,lilac);oval(44,7,2,8,ink,ink);path('M19 28L45 32L31 39Z',wine)});path('M0 -56L12 -34L0 -19L-12 -34ZM-19 67H19L0 84Z',wine,rose)})}
function egg(x,y,r,s,b,chick=false){A(x,y,r,s,()=>{let edge='M-83 0L-54 -21L-31 4L0 -23L26 0L54 -25L83 0';A(0,46-97*b,.11*w,b,()=>{if(chick){O(0,0,61,'#efc13e',iv,3);path('M-19 3Q0 -15 19 3L0 12Z','#d3701e',wine)}else{pair(()=>path('M29 -46Q83 -144 64 -24Z','#bf8135',ink,3));oval(0,0,67,72,ink,'#b77a31');oval(0,33,59,34,ink,'#edd893');pair(()=>O(14,25,3,ink));path('M-56 -48Q-47 -96 33 -67L12 -39L0 -52L-13 -36L-25 -52Z','#78401e',ink)}pair(()=>{O(28,-14,7,ink);O(26,-16,2,iv);O(45,1,9,rose)})});path(edge+'C93 128 -93 128 -83 0Z',G('#fffdf3','#e9dcbf','#8c92ae'),iv,3);A(chick?0:77*b,-(chick?67:125)*b,(chick?.15:.97)*b,chick?1-.22*b:1-b,()=>path(edge+'C53 -159 -53 -159 -83 0Z',paper,iv,3))})}
function fire(x,y,r,s){A(x,y,r,s,()=>{glow(0,0,97,heat44);path('M0 42Q-66 29 -41 -57L-18 -27Q-34 -65 8 -111Q3 -50 27 -27L41 -58Q63 24 0 42',G('#ffdf5e','#f56a17','#941a36'),gold);path('M0 31Q-32 20 1 -51Q30 15 0 31',iv)})}
function card47(x,y,r,s,h=lilac){A(x,y,r,s,()=>{path('M-64 -92H64V92H-64Z',G('#413356','#19162c'),h,4);path('M0 -77L50 0L0 77L-50 0Z',null,h);O(0,0,21,h)})}
function ripple(a,x,y,h){let b=fly(a,.34);if(b>0&&b<1)fade(1-b,()=>{glow(x,y,128,h);oval(x,y,189*jet(a,.34),35*jet(a,.34),h)})}
function sangre(a,x,y,r,s){let b=kick(a,.18);c.translate(9*b*S(t*177),6*b*C(t*154));blade(x,y,r,s,a-.045);let X=x-s*(13*C(r)+132*S(r)),Y=y+s*(132*C(r)-13*S(r));cut(a,X,Y,rose)}
function hop(n,h){let chick=h>0,a=[.03,.025,.02,.045,.02][n]+(chick?[0,.116,.039,0,.066][n]:0),f=fly(a,[.55,.55,.59,.47,.59][n]),b=[.59,.58,.62,.52,.63][n]+(chick?.072:0),p=pop(b),steps=[2,3,2,2,3][n],z=f*steps%1,H=4*z*(1-z),x=h*(391-264*f),y=67-H*(133-48*f),tilt=-h*.33*C(f*P*steps)*(1-f)
if(n===1)x=-397+(chick?274:519)*f
if(n===2){x=h*(377-507*e(.12,.45));y=chick?89-54*H:66-162*kick(.1,.49)}
if(n===3){x=h*(398-323*f+62*jet(.515,.18));y-=57*kick(.515,.17)}
if(n===4){x=(chick?-1:1)*(393-263*f);y=72-H*(chick?96:167)*(1-f*.54)}
let squash=.154*(1-Math.min(1,H*4))*(1-p);fade(.42,()=>oval(x,151,77-H*31,8,ink,ink));A(x,y,tilt+.08*h*kick(b,.18),1,()=>{c.scale(1+squash,1-squash);egg(0,0,.07*h,n===2?.80:.91,p,chick)})}
function seal48(r,a,n,h){if(r<1)return;A(0,0,a,r/140,()=>{O(0,0,140,h+'10',h,3);O(0,0,130,null,h,1);N(n,(j,z)=>A(0,0,z,1,()=>{if(n===6)line('M0 -127L110 63',paper,1.6);else line('M-39 -107Q0 -88 39 -107',brass,2);path('M0 -151L9 -136L0 -118L-9 -136Z',j%2?h:iv,h);glow(0,-136,24,h)}))})}
function flare48(x,y,s){A(x,y,.061*S(31*t),s,()=>{glow(0,0,137,heat44);path('M0 84Q-95 51 -47 -36Q-46 -5 -30 -9C-41 -59 5 -67 4 -113Q43 -60 26 -16Q54 -21 46 -56Q98 49 0 84Z',G('#ffce62','#f36319','#a01a32'),gold,3);path('M0 68Q-51 39 -15 -18L-8 4L13 -52Q10 -28 28 13Q44 50 0 68',gold);path('M0 52Q-22 32 4 2Q28 41 0 52',iv)})}
function soul(x,y,s,r){A(x,y,r,s,()=>{glow(0,0,137,lilac);let d='M-52 62V-18C-52 -104 52 -104 52 -18V62';N(6,j=>d+='L'+(52-(j+1)*104/6)+' '+(j%2?62:36+8*S(25*t+j)));path(d+'Z',G('#efffff','#b3cefa','#7f72c6'),iv,3);pair(()=>{oval(19,-15,6,12,ink,ink);O(20,-19,2,iv);oval(34,6,8,3,lilac,lilac)})})}
function moon48(x,y,s,r){A(x,y,r,s,()=>{path('M-32 -138A142 142 0 1 0 122 74A130 130 0 0 1-32 -138Z',G('#fffce4','#c3a970','#654366'),iv,2);N(7,j=>{let a=j*.4+1;O(133*C(a),133*S(a),3,iv)})})}
function lens48(x,y,r,s){A(x,y,r,s,()=>{path('M-14 83H14L20 185Q0 198 -20 185Z',wine,brass,4);O(0,0,89,'#a4faf62f',gold,9);O(0,0,79,null,iv);line('M-65 -15Q-54 -59 -13 -66',iv,5);line('M-19 113H19M-19 171H19',gold,5)})}
function print48(x,y,s){A(x,y,-.37,s,()=>N(9,j=>trace(p=>{let a=p*5.5+1.52;return [(8+j*6)*C(a)+9*S(3*a),(9+8*j)*S(a)]},mint,2.8,e(.09+.037*j,.33))))}
function blaze(x,y,s,n,r=0){A(x,y,r,s,()=>{
let z=25*t+n*3,h=12*S(z*.7),b=11*C(z),a=9*S(z*1.4)
glow(0,0,131,heat44)
function tongue(X,Y,R,K,p,col){A(X,Y,R,K,()=>{let L=96+14*S(z+p),w=19*S(z*.72+p);let d=new Path2D();d.moveTo(0,50);d.bezierCurveTo(-70,18,-20+w,-29,-34,-52);d.quadraticCurveTo(-8,-33,-17,-3);d.bezierCurveTo(10,-36,-26+w,-51,w,-L);d.bezierCurveTo(w-8,-53,37,-28,23,-10);d.quadraticCurveTo(41,-20,35,-49);d.bezierCurveTo(69,22,20,48,0,50);path(d,col,n===2?iv:brass,1.7)})}
if(n===1||n===3)pair(()=>tongue(30,16+b*.5,.46,.69,z*.3,G('#ffb538','#dd3c22')))
tongue(0,13,.08*S(z),1,0,n===2?'#ff8f283d':G('#ffd575','#f57521','#ac2236'))
A(0,27,-.06*w,.57,()=>{path('M0 57Q-56 34 -24 -28Q-24 2 -11 4Q10 -24 '+h+' '+(-89+a)+'Q53 1 31 8L46 -12Q61 31 0 57',n===2?'#ffbf593d':G(iv,'#ffb633'),iv,2)})
N(8,j=>{let f=(t*1.75+j*.618)%1;A(51*S(4*j)+12*S(z*.33+j),24-147*f,.38*C(j+f*9),S(P*f),()=>path('M0 -7L2 0L0 5L-2 0Z',gold))})})}
function halo(n,r,k){A(0,0,r,k,()=>{let h=n===2?paper:brass;glow(0,0,170,'#7c331f')
if(n===0){O(0,0,145,null,gold,3);O(0,0,119,null,brass,1.5)}
if(n===1)N(3,(j,z)=>A(0,0,z,1,()=>{path('M0 -153A153 153 0 0 1 145 49L124 38A130 130 0 0 0 0 -130Z',G('#ffb852','#782737'),gold);O(12,-141,4,iv)}))
if(n===2){O(0,0,149,null,brass,2);N(8,(j,z)=>A(0,0,z,1,()=>line('M-49 -118Q0 -172 49 -118L118 -49',gold,2)))}
if(n===3)pair(()=>{path('M0 146Q161 108 140 -60Q181 113 0 146',brass,iv);row(6,(j,l)=>A(0,0,l*.303+.23,1,()=>path('M0 141Q24 133 41 105Q38 144 0 141',wine,gold)))})
if(n===4){O(0,0,136,null,h,3);N(40,(j,z)=>A(0,0,z,1,()=>line(j%5?'M0 -145V-152':'M0 -135V-175',h,j%5?2:4)))}
if(n!==3)N(8,(j,z)=>A(0,0,z,1,()=>path('M0 -147L7 -130L0 -116L-7 -130Z',j%2?wine:gold,iv)))})}
function flash50(x,y,r,s){A(x,y,r,s,()=>{glow(0,0,110,sky);c.shadowBlur=14;c.shadowColor=sky;path('M0 -78H47L6 -13H42L-38 83L-9 13H-43Z',G(iv,'#78dfff','#4271dc'),iv,3);line('M18 -68L-21 0H11L-23 58',iv,3)})}
function cipher(n){let j=kick(.43,.23),b=e(.2,.45),f=fly(.17,.48),r=[0,-.48*(1-b),0,P*b,.34*w][n],z=[1,.95+.16*j,1-.21*j,1,.98+.11*j][n]
A(0,0,r,u*z,()=>{O(0,0,156,'#171c2c60',gold,2.5);pair(h=>{let col=h===1?sky:heat44;trace(p=>[142*S(P*p),142*C(P*p)],col,3,e(.04,.29));glow(118,0,67,col)});line('M0 -139V139',gold,2)
let m=n===2?39*j:0;blaze(-68+m,11+(n===1?42*(1-b):0),.87*pop(.15),n%3,n===3?-P*b:0)
flash50(68-m,-49*(1-b)*(n===1?1:.37),n===3?-P*b:.04*w,(.92+.13*j)*pop(.33))})
if(n===4)pair(()=>bolt(.33,144,-93,90,sky))
if(n===2||n===4)cut(.55,0,0,iv);else ripple(.55,0,0,sky)}
function cat(x,y,s,r,closed){A(x,y,r,s,()=>{path('M-84 -8L-88 -97L-34 -55Q0 -62 34 -55L88 -97L84 -8Q94 75 0 75Q-94 75 -84 -8',G('#fff3cb','#edb06e','#b46b43'),paper,3);pair(()=>{path('M46 -51L77 -78L72 -32Z',rose,wine);if(closed)line('M22 1Q34 14 46 0',ink,5);else oval(34,1,6,10,ink,ink);line('M0 24Q13 42 22 26M60 18L104 8M61 26L108 34',ink,3);oval(53,18,10,5,rose,rose)});path('M-9 15H9L0 25Z',wine);line('M0 -57V-31M-18 -55L-13 -39M18 -55L13 -39','#a65e3c',6)})}
function paw(x,y,s,r){A(x,y,r,s,()=>{oval(0,14,31,23,iv,rose);row(4,j=>oval(j*21,-22+j*j*6,9,12,paper,rose))})}
function drop(x,y,r,s){A(x,y,r,s,()=>{glow(0,0,91,steel);path('M0 -82C-6 -47 -53 -28 -53 12A53 53 0 0 0 53 12Q52 -21 0 -82',G('#bbfff9','#399ac0','#243969'),mint,3);line('M-16 -29Q-53 11 -21 42',iv,5)})}
function arc51(R,a,b,h,width=3){let p=new Path2D;p.arc(0,0,R,a,b);path(p,null,h,width)}
function furnace(n,empty=false){let count=[3,6,3,4,8][n],spin=[-3.5*q,1.05*q,-4.19*q,-1.57*q,.785*q][n],s=kick(.24,.38)
 A(0,0,spin,u,()=>{let K=T/count
 N(count,(j,r)=>A(0,0,r,1,()=>{let d=[23*(1-q),11*s,24*s,7,19*(1-q)][n];A(d*C(K/2),d*S(K/2),0,1,()=>{
 let p=new Path2D;p.arc(0,0,148,.055,K-.055);p.arc(0,0,n===1?132:125,K-.12,.12,true);p.closePath();path(p,G('#f7d37a','#9a4821','#552536'),gold,2)
 arc51(141,.099,K-.108,iv,1.5)
 if(n===0)arc51(132,.17,K-.17,wine,4)
 if(n===1)A(0,0,K/2,1,()=>path('M140 -24L169 0L140 24L146 0Z',wine,gold,2))
 if(n===2)A(0,0,K/2,1,()=>{O(135,0,20,wine,brass,3);O(135,0,9,iv);glow(135,0,45,heat44)})
 if(n===3)N(8,k=>A(0,0,.17+k*.17,1,()=>line('M130 0L138 4',gold,2)))
 if(n===4)A(0,0,.63,1,()=>path('M144 -13Q142 41 83 55L126 4Z',wine,gold))
 })}))
 if(n!==4){O(0,0,115,null,brass,1.7);N(count,j=>A(0,0,j*K,1,()=>{path('M103 0L132 -8L156 0L132 8Z',n===3?heat44:wine,gold,2);glow(131,0,36,heat44)}))}
 });if(!empty)blaze(0,9,1.16*spring(.19,.52),1)}
function kitten(x,y,r,s,b){A(x,y,r,s,()=>{trace(z=>[28+57*z,35-52*z+20*S(z*6+17*t)],brass,10);oval(0,19,42,47,gold,'#bf815d');pair(()=>{oval(22,59,15,10,paper,gold);A(25,19,-b*1.4,1,()=>{line('M0 0V-29',gold,15);O(0,-29,10,paper);O(0,-29,5,rose)})});cat(0,-31,.57,.07*w,b>.8);O(0,16,7,gold,wine)})}
function fish51(x,y,s,r){A(x,y,r,s,()=>{path('M-23 0L-55 -24V24ZM-27 0Q0 -49 44 0Q0 43 -27 0',G('#96eeee','#4177a8'),iv);O(22,-4,4,ink);line('M10 -16Q0 0 10 16',iv,2)})}
function sunward(n){let z=e(.09,.34),lift=kick(.43,.22),spin=[0,1.58*(1-z),-1.58*(1-z),0,0][n];pair(h=>{let f=jet(h>0?.1:.04,.39),H=h>0?sky:'#ffad69'
 A((1-f)*[135,124,152,110,139][n],n===3?h*89*(1-f):0,h*spin,.71+.29*f,()=>{fade(f,()=>{arc51(145,-1.57,1.57,H,4);arc51(107,-1.57,1.57,H,2.6)
 if(n===0)row(5,j=>A(0,0,j*.64,1,()=>{path('M116 0L127 -7L137 0L127 7Z',H,iv);glow(127,0,28,H)}))
 if(n===1)row(3,j=>arc51(127,j*1.04-.4,j*1.04+.4,H,11))
 if(n===2)row(17,j=>A(0,0,j*.181,1,()=>line(j%4?'M133 0H140':'M114 0H139',H,3)))
 if(n===3)row(2,j=>trace(p=>{let a=P*(p-.5),r=126+26*j*S(6*a+10*t);return [r*C(a),r*S(a)]},H,3))
 if(n===4)row(7,j=>A(0,0,j*.44,1,()=>path('M107 0Q128 -24 145 0Q128 24 107 0',H+'49',H)))})})})
 A(0,0,n===2?-3*q:0,pop(.36),()=>{glow(0,0,121,gold);O(0,0,38+14*lift,null,iv,4);O(0,0,18,null,gold,3);N(8,(j,r)=>A(0,0,r,pop(.46+.011*j),()=>line('M56 0H88',paper,4)))})}
function charge(x,y,r,s,f){A(x,y,r,s,()=>{glow(0,0,136*f,sky);path('M-54 -79H54V79H-54Z',G('#213a59','#1b132f'),f>.6?iv:steel,3);path('M-46 -71H46V71H-46Z',null,steel,1);N(4,j=>line('M-31 '+(59-6*j)+'h62',f>.24*j?mint:'#33485a',3));flash50(0,-12,0,.38+.18*f)})}
function storm52(n){
furnace(3,true)
let p=e(.14,.41),h=kick(.31,.34),x=57,y=0
if(n===2)A(0,0,(1-p)*-P,1,()=>line('M0 -108V108',gold,3))
if(n===1){x=68-43*h;cut(.48,0,0,iv)}
if(n===2){x=68*C((1-p)*P);y=68*S((1-p)*P)}
if(n===3){x=57*p;bolt(.24,0,-162,155,sky)}
if(n===4){N(4,(j,r)=>streak(.08+j*.085,.29,f=>[127*C(r+f*P/2),127*S(r+f*P/2)],j%2?sky:brass))}
blaze(-x,y+6,.74*pop(.1+n*.023),n%3)
flash50(x,-y,.07*w,.76*pop(n===3?.39:.25))
if(n===0)bolt(.21,58,-139,32,sky)
if(n===4)ripple(.59,0,0,mint)}
function lift52(n){
row(3,(j,l)=>{let a=.07+l*.11,b=spring(a,.42),f=cl((t-(n===4?.28:a+.085))/(n===4?.44:.46)),p=n===2?f*f:f,H='#65ffad'
A(j*172,65-111*b+46*j*j,.21*j,u*pop(.07+.11*l),()=>{
glow(0,0,131*p,H);path('M-54 -79H54V79H-54Z',G('#213a59','#10172a'),p===1?mint:steel,3);path('M-46 -71H46V71H-46Z',null,steel,1)
flash50(0,-17,0,.31+.23*p)
A(0,49,0,1,()=>{path('M-40 -10H40V10H-40Z','#0f1b24',steel,1.6);c.shadowColor=H;c.shadowBlur=7
if(n===1||n===4)N(8,k=>{if(p*8>=k+1)line('M'+(-33+k*9.4)+' -6v12',H,6)})
else if(n===3){line('M0 0H'+36*p,H,12);line('M0 0H'+(-36*p),H,12)}
else{c.fillStyle=H;c.fillRect(-36,-6,72*p,12);if(p>0&&p<1)line('M'+(-36+72*p)+' -7v14',iv,3)}})
if(n===2)bolt(a+.18,0,-138,34,sky)
if(n===3)arc51(43,-P/2,-P/2+T*p,H,2)
});ripple(a+.045,j*172,124,steel)})
if(n===4)cut(.72,0,34,mint)}
function steak(x,y,r,s){A(x,y,r,s,()=>{path('M-93 23C-113 -67 -11 -82 63 -45C119 -17 91 68 42 58L-2 41Q-74 80 -93 23Z',G('#e47b4b','#913938','#4d2133'),paper,6);oval(51,1,20,18,iv,'#edc897');oval(51,1,11,9,brass,wine);row(4,j=>A(-33+j*18,-3,.38,1,()=>line('M0 -34V34','#682c28',6)));line('M-78 -21Q-51 -56 -5 -49',gold,3)})}
function pan(x,y,r,s){A(x,y,r,s,()=>{path('M111 -8L255 -45L261 -22L107 15Z',wine,gold,4);path('M-145 -20Q-132 53 -88 51H88Q132 53 145 -20Z',G('#596079','#202134'),steel,3);oval(0,-20,145,32,iv,ink)})}
function steam52(x,y,m){row(3,j=>fade(.56,()=>trace(f=>[x+42*j+10*S(9*f-16*t+j),y-88*f],paper,3,m)))}
function capsule(x,y,r,s,h,f=0){A(x,y,r,s,()=>{A(0,-83*f,0,1,()=>{path('M-54 0A54 54 0 0 1 54 0Z',G(h,'#754767'),iv,3);line('M-38 -14Q-30 -34 -12 -38',iv,5)});A(0,54*f,0,1,()=>{path('M-54 0A54 54 0 0 0 54 0Z',G('#f8edcd','#9994ae'),iv,3);line('M-54 0H54',ink,5);O(0,0,10,gold,wine)})})}
function prize(x,y,b){glow(x,y,b*119,gold);star42(x,y,b)}
function dish53(x,y,s){A(x,y,0,s,()=>{oval(0,6,182,59,steel,iv);oval(0,0,181,55,iv,gold);oval(0,0,145,39,paper,brass)})}
function lid53(x,y,r,s){A(x,y,r,s,()=>{O(0,-142,15,brass,iv);path('M-170 0A170 135 0 0 1 170 0Z',metal(),iv,3);line('M-124 -36Q-110 -91 -49 -103',iv,6);line('M-177 0H177',gold,9)})}
const hues53=[rose,mint,sky,lilac,gold],spin53=1-(1-fly(.07,.57))**2,open53=pop(.59),h53=kick(.58,.28)
function scatter53(x,y,s){N(17,(j,r)=>{let f=fly(.56+j%4*.023,.29),d=(72+j%5*28)*f;A(x+d*C(r)*s,y+d*S(r)*.74*s+32*f*f,r+f*6,kick(.56+j%4*.023,.29),()=>path('M-9 0L0 -4L10 0L0 4Z',hues53[j%5]))})}
function jackpot53(x,y,z){glow(x,y,125*z,gold);A(x,y,0,z,()=>{N(8,(j,r)=>A(0,0,r+t*2,1,()=>path('M-4 -52L0 -97L4 -52',gold+'98')));star42(0,0,1.13)});scatter53(x,y,1.4)}
function yarn53(x,y,r,s){A(x,y,r,s,()=>{O(0,0,55,G('#ffadb2','#b63255','#571f48'),rose);row(6,j=>line('M'+(13*j-22)+' '+(-38-4*j)+'q42 32 36 79','#ffccc0',2));line('M-51 7Q-11 42 49 -17M-52 -3Q-11 32 47 -27',paper,3)})}
function dinner55(n){
let f=[S(P*t),jet(.11,.44),S(P*e(.04,.98)),spring(.17,.46),e(.1,.53)][n],z=e(.24,.155),r=[0,.22,-.15,.07,-.31][n]
A(0,18,0,u,()=>{
oval(0,74,183,44,gold,'#54414a');oval(0,67,183,44,paper,'#212239');oval(0,66,158,35,brass,'#37303a')
fade(z,()=>{A(0,51,-.065+.03*n,1,()=>{
let cutlet='M-101 1C-98 -33 -58 -45 -21 -37C12 -32 28 -54 73 -33C113 -16 101 24 61 33C20 43 8 22 -23 30C-69 44 -104 29 -101 1Z'
A(0,12,0,1,()=>path(cutlet,'#602120','#f6a463',3));path(cutlet,G('#ffb665','#b24a24','#44202a'),'#ffbf70',3)
c.save();c.clip(new Path2D(cutlet));N(56,j=>O(103*S(62*j),38*C(13*j),1.2+j%3*.44,j%2?'#ffbe6975':'#49121a99'))
for(let a of n===2?[-.53,.53]:[-.54])row(7,j=>A(27*j,0,a,1,()=>{line('M0 -51V51','#581d18',6);line('M4 -51V51','#f68e46',1.6)}))
c.restore();line('M-92 -10Q-72 -41 -22 -31M30 -33Q64 -43 84 -18','#ffe194',3)
if(n===1||n===4)A(45,-6,-.38,pop(.38),()=>{line('M-43 0H42',mint,2);row(6,j=>line('M'+(12*j)+' 0l-12 -9M'+(12*j)+' 0l-10 10','#9ec56b',3))})
if(n===3)A(-22,-15+12*z,.23,pop(.36),()=>path('M-17 -10H18V9H-17Z',gold,iv,3))
if(n===4){oval(-61,0,23,15,paper,'#eeb479');oval(-61,0,12,8,wine,'#82372a')}
});row(3,j=>fade(.6,()=>trace(b=>[j*37+8*S(7*b-13*t+j),9-61*b],iv,2.5,z)))})
A(r*285*f,59-112*f,r*f,1-.14*f,()=>{
path('M-155 0C-147 -151 147 -151 155 0Z',G('#555265','#242638','#51424b'),gold,3)
line('M-151 -14H151M-164 0H164',gold,5);line('M-131 -33Q-110 -84 -52 -94M-124 -26Q-109 -59 -94 -67',iv,3)
oval(0,-121,14,9,gold,wine);line('M-25 -110H25',gold,4)})
N(6,(j,a)=>{let b=a+3*t+n*.4,x=227*C(b),y=117*S(b)-24;glow(x,y,30,gold);spark(x,y,.91+.27*S(15*t+a),iv)})
})}
function puss55(x,y,r,s,b,l=0){
A(x,y,r,s,()=>{
let coat=G('#b3b5c2','#707684','#414354'),rim='#ffe5a5'
trace(f=>[29+69*f-19*f**4,34-68*f+18*S(5*f+9*t)*f],rim,14,1);trace(f=>[29+69*f-19*f**4,34-68*f+18*S(5*f+9*t)*f],'#77788b',10,1)
oval(0,21,41,42,rim,coat)
pair(()=>{oval(24,54,17,9,rim,'#868a98');line('M21 52v8M27 52v8',ink,1.6)})
A(0,-20+4*w,.095*S(10*t),1,()=>{
path('M-49 -8Q-55 -24 -44 -57Q-29 -54 -15 -35Q0 -38 15 -35Q31 -54 44 -57Q54 -29 48 -8C73 47 -72 47 -49 -8Z',coat,rim,2.2)
pair(()=>{path('M26 -34L41 -48L44 -26Z','#de9b9f');if(l||kick(.38,.1)>.77)line('M12 -3Q18 5 25 -3',ink,3);else{oval(19,-5,4,6,ink,ink);O(20,-7,1.4,iv)}line('M0 4Q5 12 9 5',ink,2.5);line('M25 8l9 -2',rose,4);row(3,j=>line('M39 '+(4+j*6)+'l21 '+j*6,rim,2))})})
pair(h=>A(24,37,-.19-(h===1?b*1.74:.22),1,()=>{path('M-9 8V-12Q0 -23 9 -12V8Q0 19 -9 8Z','#888b97',rim,2);line('M-3 -13v5M3 -13v5',ink,1.4)}))
O(0,19,6,gold,wine);line('M0 19v5',wine,1.5)
})}
const scar='#ff4939',amber='#ffb536'
function hex55(x,y,r,s,h=scar){A(x,y,r,s,()=>{glow(0,0,118,h);O(0,0,79,'#350a18c9',h,3);O(0,0,72,null,amber,1.6);pair(d=>A(0,0,d>0?0:P,1,()=>{line('M0 -64L55 32H-55Z',h,6);line('M0 -64L55 32H-55Z',gold,1.4)}))})}
function chain55(a,z){A(0,0,a,1,()=>N(10,j=>A(292-25*j*z,5*S(j+17*t)*(1-z),0,1,()=>{oval(0,0,16,j%2?5:10,scar,null);if(j%2)line('M-13 0H13',amber,2)})))}
function slip55(x,y,r,s){A(x,y,r,s,()=>{path('M-41 -54L39 -53L42 46L20 42L8 55L-39 48Z',G('#fff1a1','#f59735','#da5030'),amber,2);hex55(0,-7,0,.39,'#ae1322')})}
function seed55(x,y,a,s){A(x,y,a,s,()=>{line('M0 0V-28',paper,1.35);line('M0 -7V1',gold,3);row(7,j=>A(0,-27,j*.39,1,()=>line('M0 0Q2 -6 0 -12',iv,1.2)))})}
function wish55(x,y,s,n){
A(x,y,.075*S(t*8+n),s,()=>{
let gust=e(.26,.43)
trace(f=>[-39*(1-f)+21*S(P*f)-gust*21*S(T*f),212*(1-f)],'#9eb894',4,u)
O(0,0,10*u,brass);N(42,(j,a)=>{
let p=e(.23+.19*(1-C(a))*.5+.009*(j%9),.43),d=27+13*S(j*5.7),b=a-.28*t,X=d*S(b),Y=-d*C(b),tilt=b
if(n===0){X+=p*(326+104*S(j));Y+=p*(89*C(j*9)-86)+42*S(6*p+j)*S(P*p);tilt+=p*5;Y+=32*S(P*p);X+=S(P*p)*[26,46,35,19,57][i]*S(p*11+a*.27);Y+=S(P*p)*[32,49,31,54,52][i]*C(p*11+a*.27)}
if(n===1){tilt+=p*5.8;X=(d+p*(143+59*S(j)))*S(tilt);Y=-(d+94*p)*C(tilt)-34*p}
if(n===2){X+=p*(226+92*C(j));Y+=p*(112*S(j)-62)-87*S(P*p);tilt+=p*9}
if(n===3){X+=p*(103*S(j)+69*w);Y-=p*(141+64*C(j));tilt=tilt*(1-p)+.45*S(j+9*t)*p}
if(n===4){X+=p*(212*(S(a)**3)-X);Y+=p*(-143*C(a)+55*C(2*a)+19*C(3*a)+9*C(4*a)-Y);tilt+=p*6}
fade(1-.26*p,()=>seed55(X,Y,tilt,u*(.76+.21*S(j*8)+.27*p)))})
})}
function zephyr56(n){
let X=[158,174,142,188,159][n],Y=[7,13,61,8,-24][n]
A(X,Y,0,1,()=>{c.scale(-1,1)
row(3,(j,l)=>{let a=.09+l*.064,p=fly(a,.64),b=kick(a,.68)
if(!b)return
let curve=f=>{let x=-173+702*f,y=37*j-21+21*S(9*f+j*.43)
if(n===1){x+=69*S(f*12);y+=54*C(f*12)}
if(n===2)y-=221*f*f
if(n===3)y+=49*S(f*15)
if(n===4)y+=87*f
return [x,y]}
fade(.74*b,()=>{let d=new Path2D;for(let k=0;k<66;k++){let h=k/65,f=p-.31+h*.41,[x,y]=curve(f);d.lineTo(x,y+2.5*S(P*h))}for(let k=65;k>=0;k--){let h=k/65,[x,y]=curve(p-.31+h*.41);d.lineTo(x,y-2.5*S(P*h))}path(d,j===0?iv:ice);let [x,y]=curve(p+.1);spark(x,y,.52*b,iv)})})
wish55(0,0,1.09,0)
if(n===3)row(2,j=>fade(.42*kick(.48,.39),()=>trace(f=>[-95+511*f,54*j+32*C(8*f)],ice,2,jet(.48,.37))))
if(n===4)N(15,(j,a)=>spark(209+166*C(a),12+102*S(a),.63*kick(.31+j*.022,.33),gold))
})}
function sea56(y,z){row(4,(j,l)=>fade(.92-l*.15,()=>trace(f=>[(f-.5)*(527-69*l),y+17*j+9*S(16*f-12*t+l)],l%2?ice:mint,3,z)))}
function vessel56(x,y,r,s){A(x,y,r,s,()=>{
path('M-102 -4Q-27 11 114 -17L77 22Q-7 38 -78 18Z',G('#be7951','#783833','#351f2b'),gold,3)
line('M-9 1V-136M-71 -58L71 -75',brass,5)
path('M-16 -114Q-73 -75 -84 -17L-17 -10Z',G('#fff6ce','#ca9061'),paper)
path('M-1 -126Q37 -110 89 -28L0 -13Q23 -74 -1 -126Z',G('#fff4dd','#93b6ba'),iv,3)
line('M15 -99L64 -37L13 -28',steel,2)
path('M-10 -136Q-43 -148 -62 -132L-9 -117Z',rose,gold)
row(5,j=>O(j*25,11-2*j,3,gold))})}
function compass56(x,y,r,s){A(x,y,r,s,()=>{O(0,0,121,'#132131db',gold,4);O(0,0,110,null,brass)
N(32,(j,a)=>A(0,0,a,1,()=>line(j%4?'M0 -106V-99':'M0 -108V-89',paper,j%4?1.4:4)))
N(8,(j,a)=>A(0,0,a,j%2?.58:1,()=>{path('M-15 -13L0 -90L16 -13Z',paper,brass);path('M0 -90L16 -13L0 0Z',jade)}))
A(0,0,2*T*(1-spin53)+.42,1,()=>{path('M0 -110L13 0L0 92L-13 0Z',rose,iv);O(0,0,12,brass,iv)})})}
function reel56(x,y,r,s,j){A(x,y,r,s,()=>{path('M-70 -99H70V99H-70Z',G('#433456','#192039'),paper,3)
c.save();c.beginPath();c.rect(-62,-90,124,157);c.clip()
path('M-62 -90H62V68H-62Z',G(['#944a7a','#287b9c','#bf6054'][j%3],'#1d223e'))
if(j%3===0)bloom(0,-12,t,.88)
if(j%3===1){O(18,-41,26,gold);path('M-77 54L-27 -42L12 11L36 -22L79 62Z',jade,iv)}
if(j%3===2)butterfly(0,-12,.3*w,.57*u,paper)
c.restore();heart(-44,83,0,.135);line('M-23 82H43',paper,2)})}
function lens56(x,y,r,s){A(x,y,r,s,()=>{O(0,0,111,ink,paper,4);O(0,0,97,null,rose,5);c.save();c.beginPath();c.arc(0,0,91,0,T);c.clip();N(7,(j,a)=>A(0,0,a,1,()=>{let f=kick(.33,.31);A(0,-58+58*f,0,1,()=>path('M-108 -72H102L40 0H-107Z',G('#936898','#403257'),lilac,2))}));c.restore();O(0,0,9,iv)})}
function guard56(x,y,r,s){A(x,y,r,s,()=>{path('M0 -135Q55 -104 115 -98Q128 79 0 149Q-128 79 -115 -98Q-55 -104 0 -135Z',G('#405878','#172333','#193c45'),gold,5)
pair(()=>{path('M0 -115L96 -83Q94 46 0 129Z','#dceaff12',brass,2);line('M12 47L44 -31L65 58M13 11L39 -54L73 28',gold,5)})
path('M0 -88L18 0L0 82L-18 0Z',gold,paper);O(0,0,15,wine,gold)})}
function shaft56(x,y,r,s){A(x,y,r,s,()=>{line('M-142 0H-9',gold,4);path('M0 0L-33 -11L-24 0L-33 11Z',steel,iv);path('M-104 0L-132 -13H-154L-140 0L-154 13H-132Z',rose,gold)})}
function island58(x,y,r,s){A(x,y,r,s,()=>{
path('M-117 10Q-82 -32 -19 -25Q71 -41 117 12Q13 30 -117 10Z',G('#528c71','#ecb565'),paper,3)
function palm(x,r,s){A(x,-22,r,s,()=>{path('M-11 0Q-6 -92 32 -128Q10 -57 10 0Z','#734131',gold);A(28,-117,.115*S(14*t),1,()=>{row(6,j=>A(0,0,j*.72,1,()=>path('M0 0Q-27 -65 11 -86Q-1 -54 8 -40L-1 -45Q8 -23 0 0',G('#7dc596','#21524d'),mint,1.3)));O(-7,0,8,brass);O(8,2,9,wine,gold)})})}
palm(26,.09,.66);palm(-38,-.51,.84)})}
function whirl58(x,y,r,s,k){A(x,y,r,s,()=>{glow(0,0,102,sky)
N(5,(j,a)=>A(0,0,a,1,()=>{let p=new Path2D;for(let i=0;i<=80;i++){let f=i/80,l=173-142*f,d=f*4.8;p.lineTo(l*C(d),l*S(d))}for(let i=80;i>=0;i--){let f=i/80,l=173-142*f-19*S(P*f),d=f*4.8;p.lineTo(l*C(d),l*S(d))}path(p,j%2?'#589ac994':'#90e1e878',j%2?ice:mint,1.6)}))
O(0,0,22,ink,ice,3);N(25,(j,a)=>{let l=103+69*S(j*57+t*7);spark(l*C(a),l*S(a),.25+.34*k,ice)})})}
function surf58(y){row(4,(j,l)=>trace(f=>[538*(f-.5),y+j*19+12*S(15*f-12*t+l*.82)],l%2?mint:ice,2.4,u))}
function tactic58(x,y,r,s,j,f){A(x,y,r,s,()=>{let g=[mint,gold,rose,sky][j%4];c.scale(.06+.94*Math.abs(C(P*f)),1)
path('M-59 -88H59V88H-59Z',G('#45526a','#19192d'),gold,3);line('M-50 -48V-78H-23M50 48V78H23',g,3);path('M-46 0L0 -55L46 0L0 55Z','#1115299c',g,1.3)
let m=(j+Math.floor(f+.5))%4;glow(0,0,51,g)
if(m===0)O(0,0,24,null,g,5)
if(m===1)path('M0 -29L27 19H-27Z',null,g,5)
if(m===2)path('M-21 -21H21V21H-21Z',null,g,5)
if(m===3)star42(0,0,.77)
row(4,h=>A(h*9,67,0,1,()=>line('M-2 3L2 -3',g,2)))})}
function core58(x,y,r,s,k,h){A(x,y,r,s,()=>{glow(0,0,135*k,h)
N(4,(j,a)=>A(0,0,a,1,()=>row(5,l=>A(l*22,0,0,1,()=>{trace(b=>[0,-64-(18+18*k)*b],h,4,u);O(0,-82-18*k,3,iv)}))))
path('M-71 -71H71V71H-71Z',G('#254159','#131729'),h,4);path('M-58 -58H58V58H-58Z',null,steel,1.5)
A(0,0,k*P/2,.57+.38*k,()=>{path('M-43 -43H43V43H-43Z',h+'55',h,3);glow(0,0,61,h);path('M6 -37L-25 6H-5L-11 36L25 -7H6Z',iv,h)})
})}
function grin58(x,y,r,s,b,n){A(x,y,r,s,()=>{
let h=[gold,rose,lilac,mint,iv][n];O(0,0,109,'#22192dd9',h,4);arc51(98,.32,1.91,h,1.4)
A(-39,-24,-.19,1,()=>line('M-21 0H18',h,6));line('M17 -24Q39 -46 60 -24',h,6)
let d=new Path2D;d.moveTo(-57,19);d.quadraticCurveTo(5,42-22*b,59,3);d.quadraticCurveTo(7,42+91*b,-57,19);path(d,wine,h,4)
fade(b,()=>line('M-31 28Q12 40 39 19',iv,5));pair(()=>line('M61 0l-5 9M71 -2l-5 9',rose,3))
})}
function unit59(x,y,r,s,j,f,n){A(x,y,r,s,()=>{
let m=(j+Math.floor(f+.5))%4,H=[mint,gold,sky,rose][m]
c.scale(.055+.945*Math.abs(C(P*f)),1)
path('M-60 -90H60V90H-60Z',G('#536050','#293739','#16222b'),gold,3)
path('M-52 -82H52V82H-52Z',null,'#b9be90',1.3)
pair(()=>{O(43,-73,2.5,brass);O(43,73,2.5,brass)})
if(n===4||n===0){path('M-25 -81V-39L0 -16L25 -39V-81Z',n===0?wine:'#244d74',gold);pair(()=>line('M13 -79V-36',paper,4))}
else {row(3,k=>A(k*18,-64,0,1,()=>path('M-8 -6H8V6H-8Z',[rose,paper,sky][k+1],ink)))}
A(0,-6,0,1,()=>{if(n===4){O(0,0,39,metal(),iv);O(0,0,33,ink,gold)}
else path('M0 -43L37 -26V7Q35 29 0 45Q-35 29 -37 7V-26Z',ink,brass,2)
glow(0,0,34,H)
if(!m)O(0,0,18,null,H,4)
if(m===1)path('M0 -22L22 16H-22Z',null,H,4)
if(m===2)path('M-16 -16H16V16H-16Z',null,H,4)
if(m===3)star42(0,0,.64)})
N(j+1,k=>A(0,49+k*9,0,1,()=>line('M-20 6L0 -2L20 6',gold,3)))})}
function ranks59(n){
if(n===3)fade(.45*u,()=>{row(7,j=>line('M'+j*80+' -150V150',mint,1));row(5,j=>line('M-271 '+j*65+'H271',mint,1));trace(f=>[-254+508*f,115*C(7*f)],gold,3,q)})
if(n===2)pair(()=>A(0,-6,.61*jet(.09,.39),u,()=>{line('M0 151V-184',brass,5);O(0,-184,7,gold);path('M0 -172Q63 -196 131 -147L98 -118L128 -83Q48 -126 0 -94Z',wine,gold,3);star42(48,-138,.53)}))
row(3,(j,l)=>{let f=e(.08+l*.04,.4),b=spring(.06+l*.092,.38),x=168*j*f,y=0,r=0,s=1.16*u,z=2*e(.23+l*.067,.43)
if(n===0){r=j*.19*f;y=j*j*23-25*S(P*f)}
if(n===1){x=j*153;y=320*(1-b);r=.23*(1-b);z=3*e(.28+l*.076,.39)}
if(n===2){x=151*j*f;y=32+25*j*j;r=j*.11;s=u}
if(n===3){x=216*j-60*j*q;y=97*C(7*(j+1)/2)*(1-q)+27*j*j;r=-j*.38*(1-q);z=2*e(.16+.06*l,.47)}
if(n===4){x=158*j;y=-313*(1-b);r=.28*S(17*t+j)*(1-f);z=e(.27+l*.097,.26);s=u*(1.08+.18*kick(.48+.097*l,.19))}
unit59(x,y,r,s,l,z,n);if(n===1||n===4)cut((n===1?.33:.51)+.092*l,x,n===1?100:-3,gold)
})}
function chip59(n){
let z=e(.07,.46),h=[sky,mint,'#88bcff',ice,'#91baff'][n],k=kick(.49,.29),size=1.58*u*(1+.08*k),angle=P/4+(n===2?P/2*(1-z):0)
let impact=[.42,.53,.51,.59,.56][n],b=kick(impact,.21),f=e(.09,impact-.09)
size*=1+.14*b
if(n===0)size*=1-.49*kick(.19,.23)
if(n===1)angle+=.35*(1-f)+P/2*e(.81,.45)
if(n===2)angle+=P*(1-f)
if(n===3)angle+=P/2*(1-f)
if(n===4)size*=.52+.48*f
let dx=n===3?19*(kick(.22,.18)-kick(.46,.18)):0,dy=n===4?-183*(1-snap43(.08,.48))+22*b:n===3?21*(kick(.34,.18)-kick(.58,.18)):0
A(dx,dy,angle,size,()=>{
glow(0,0,90*k,h)
path('M-45 -45H45V45H-45Z','#101f34b0',h,2.5)
path('M-27 -27H27V27H-27Z','#42739440',gold,2)
if(n===4||n===2)path('M-35 -35H35V35H-35Z',null,h,1)
N(4,(j,r)=>A(0,0,r,1,()=>row(5,(l,b)=>{
let f=n===1?jet(.07+.052*b+j*.038,.25):n===3?jet(.09+j*.083,.31):z
let Y=-45-21*f+14*kick(.79+.047*b+.026*j,.21)-7*kick(.11+.05*b+.03*j,.24)
line('M'+l*15+' -45V'+Y,h,2.2);O(l*15,Y,1.85,iv)
if(n===3||n===4)O(l*15,Y+21*fly(.37+j*.059,.29),2*k+.01,gold)
})))
if(n===1||n===4)N(4,(j,r)=>A(0,0,r,1,()=>line('M-19 -11V-19H-11',iv,1.5)))
fade(.7*k,()=>path('M-23 -23H23V23H-23Z',h))
})
N(4,(j,a)=>{let p=snap43(.06+j*(n===3?.12:.025),n===3?.17:impact-.06-j*.025);A(0,0,a+(n===2?P*(1-f):0),1,()=>A((j%2?218:327)*(1-p)+(145+19*b-33*kick(.79,.5))*p,0,0,u,()=>{line('M14 -13L0 0L14 13',gold,4);if(n===3)line('M28 -13L14 0L28 13',h,2)}))})
cut(impact,0,0,h);N(3,j=>{let p=fly(impact+.05*j,.29);fade(.62*S(P*p),()=>O(0,0,42+149*p,null,j===1?gold:h,2.3))})
}
function formation60(n){
let blue='#8cdbd5',coral='#ff9984'
function unit(x,y,h,r=0){A(x,y,r,1,()=>{path('M-13 -9H13V9H-13Z','#171f2d',h,2);line('M-12 -8L12 8M-12 8L12 -8',h,1.4)})}
function march(points,H,a,count){let [x,y,X,Y,b,d]=points
let pos=f=>[(1-f)**2*x+2*f*(1-f)*X+f*f*b,(1-f)**2*y+2*f*(1-f)*Y+f*f*d]
let f=jet(a,.48)-.34*e(.73,.59),[p,q]=pos(f),[l,m]=pos(f-.02)
if(f>.01){trace(pos,H,2.3,f);A(p,q,Math.atan2(q-m,p-l),1,()=>path('M3 0L-12 -6L-9 0L-12 6Z',H))}
N(count,j=>{let z=.63*e(a+j*.063,.56),[x,y]=pos(z);unit(x+(j-(count-1)/2)*(Math.abs(b-points[0])>Math.abs(d-points[1])?0:32),y+(j-(count-1)/2)*(Math.abs(b-points[0])>Math.abs(d-points[1])?24:0),H)})}
fade(.54*u,()=>{
if(n===0){pair(()=>march([-276,75,-324,-144,-56,-156],blue,.13,2));row(3,j=>unit(j*(35+16*e(.66,.51)),-149+55*e(.64,.65),coral))}
if(n===1){row(3,(j,l)=>march([-271,146+j*23,-7,143+j*23,248,140+j*23],blue,.06+.091*l,1));march([218,-153,46,-161,-212,-127],coral,.24,2)}
if(n===2){trace(f=>[-299+594*f,139*S(9*f+1)],sky,6,1);pair(()=>march([-219,-160,-18,-168,68,-45],blue,.11,2));march([-149,158,69,164,264,131],coral,.21,2)}
if(n===3)pair(()=>{march([-270,16,-301,183,-31,155],coral,.16,2);march([-267,-28,-298,-182,-31,-151],blue,.08,2)})
if(n===4){row(3,j=>{unit(34*j,-148,coral);unit(34*j,151,blue)});pair(()=>{march([-292,126,-292,-8,-208,-127],blue,.1,2);march([-205,-144,-131,-171,-69,-143],coral,.26,1)})}
})
ranks59(3)}
function storm60(n){
let beat=[.49,.59,.56,.52,.62][n],b=kick(beat,.21),f=e(.12,beat-.07),rot=4*t+4*f+4*jet(beat,.37)
A(7*b*S(t*126),6*b*C(t*144),0,u,()=>{
if(n===0){
A(0,0,-rot*.65,1+.09*b,()=>{O(0,0,139,'#082237cb');N(3,(j,a)=>A(0,0,a,1,()=>{
path('M-193 34C-167 -139 -22 -216 73 -143C128 -100 85 -36 39 -60Q80 -78 54 -99C3 -133 -102 -28 -40 45Q-132 -7 -98 -79Q-150 -55 -193 34Z',G('#b6f7f3','#357ba7','#0c2a50'),ice,2)
path('M-148 -74Q-37 -236 66 -149C119 -105 89 -54 47 -58Q88 -85 61 -89L76 -109L44 -103L49 -126L14 -115L6 -137L-26 -114Q-72 -142 -148 -74Z',ice)
line('M-127 -27Q-67 -120 -10 -101M-98 4Q-86 -40 -39 -76',sky,3)
N(10,k=>O(64+42*C(k*8+t*5),-69+37*S(k*5+t*6),2+k%4,iv))
}))});cut(beat,0,0,ice)}
if(n===1){
let s=1-.48*b
for(let j=0;j<17;j++){let z=j/16,R=(263-219*z)*s
A(16*w*z,-81+201*z,0,1,()=>{c.scale(1,.36);O(0,0,R,G('#144461','#061c38'),null);N(3,(k,a)=>{let r=a+rot+z*5;arc51(R,r,r+1.23,j%3?sky:ice,3+j*.2)})})}
N(46,(j,a)=>{let z=(j/46+1.32*t)%1,r=rot+a+6*z,d=(265-216*z)*s;A(d*C(r),-80+202*z+.37*d*S(r),r,.86,()=>line('M0 0l7 15',j%4?iv:brass,3))})}
if(n===2){
N(4,(j,r)=>{let size=186-39*j;N(13,(k,a)=>{let h=a+rot*(j%2?-.95:.8)+j*.37,R=size+(46+j*8)*b*(1+.25*S(k*14))
A(R*C(h),.81*R*S(h),h+.3+b*k,.86+.16*S(15*t+k),()=>{c.scale(1,size/168);path('M-31 -37L14 -46L26 26L-15 49Z',G('#93f4ef','#225592','#08172e'),sky,1.5);path('M14 -46L26 26L-15 49Z','#c1f7ff4a')})})});cut(.56,0,0,ice)}
if(n===3){
c.scale(1,.76)
N(176,(j,a)=>{let k=(j*.618+t*1.32)%1,ang=a+rot*.48+4*k*k,R=237-203*k+12*S(j*7),v=.16+.56*k
fade(.94*S(P*k)**.45,()=>{let d=new Path2D;for(let l=0;l<12;l++){let h=ang-l*v/11,z=R+l*1.73;d.lineTo(z*C(h),z*S(h))}path(d,null,[ice,sky,mint,'#298ec1'][j%4],1.4+j%6);O(R*C(ang),R*S(ang),j%3+1,iv)})})
N(42,(j,a)=>{let k=fly(.52+j%4*.023,.26);spark((31+231*k)*C(a),(31+231*k)*S(a),1.4*S(P*k))})}
if(n===4){let R=27+62*f-76*b;glow(0,0,191,lilac)
N(7,(j,a)=>A(0,0,a-rot,1,()=>{let d=new Path2D;for(let k=0;k<=42;k++){let z=k/42,h=z*2.77,r=R+(196-R)*z;d.lineTo(r*C(h),r*S(h))}for(let k=42;k>=0;k--){let z=k/42,h=z*2.77,r=R+(196-R)*z-29*S(z*P);d.lineTo(r*C(h),r*S(h))}path(d,G('#7657be','#295283','#081931'),lilac,1.8)}))
O(0,0,R,ink,ice,3);bolt(.34,-61,-206,52,ice);bolt(.54,63,-196,98,lilac);cut(.71,0,0,sky)}
})}
if(i<5)formation60(i);else if(i<10)storm60(i-5);else chip59(i-10)
c.restore()}


function ballad(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=179+(i<3?3:i<8?1:i+27),rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
switch(i){case 0:case 1:case 2: times(19,(j,p)=>{let t=.052+j*.09;wind(t,.14,2560,230,.37,p);string(t,112+j*12,.31,p,.28)});break
case 3:case 4:case 5:case 6:case 7: wind(.01,.8,230,2640,.41,0);hit(.82,225);times(31,(j,p)=>ring(.83+.65*rnd()**2,980+790*rnd(),p));break
case 8:
times(5,(j,p)=>{wind(.08+j*.085,.11,3700,620,.34,p);bell(.13+j*.085,420+j*100,.089,p,.13)});bend(.28,.75,218,1024,.067,0,2);hit(1.04,142);ring(1.04,807,0);break
case 9:
times(19,(j,p)=>wind(.34+j*.054,.082,1610,220,.36,p*.45));[659,988,1318,1108,880].forEach((f,j)=>{bend(.36+.22*j,.11,f,f*1.22,.098,j*.31-.67,1);string(.38+.22*j,f/2,.32,j*.31-.67,.6)});break
case 10:
times(3,(j,p)=>{let a=.38+j*.4;string(a,146.83*2**(j*.5),.79,j*.6-.6,.72);wind(a,.18,4420,360,.31,p);bell(a+.07,880+j*220,.113,p,.58)});break
case 11:
wind(.14,.33,180,3900,.36,-.64);times(3,j=>{let a=.44+j*.3;hit(a,178-j*27,j*.69-.69);times(9,(k,p)=>wind(a+k*.013,.034,4400,423,.44,p));bend(a,.42,990-j*175,360,.085,j*.6-.6)});break
case 12:
times(12,(j,p)=>{let a=.17+j*.09;bell(a,381+j*26,.14,p,.12,[1,2.65]);wind(a,.067,3800,540,.31,p)});bend(.22,1.06,96,336,.15,0,2);hit(1.3,163);ring(1.3,494,0);break
case 13:
hit(.1,216,-.6);wind(.19,1.06,420,2000,.36,x=>x-.54);ring(1.21,425,.42);times(21,j=>wind(1.22+j*.014,.071,4600,680,.29,.4));bend(1.71,.24,198,62,.49,.51);break
case 14:
times(5,(j,p)=>{let a=.11+j*.16;times(4,k=>wind(a+k*.03,.055,4420,1340,.37,p));bend(a+.11,.16,244+j*37,64,.34,p);string(a+.51,[196,247,294,392,494][j],.3,p,.44)});break
case 15:
times(73,(j,p)=>wind(.01+j*.017,.028,2700+rnd()*1200,430,.26,C(j*.084)*.65));times(2,(j,p)=>{bend(.94+j*.27,.23,236,72,.46,p);bell(1.03+j*.27,392+j*195,.123,p,.35)});break
case 16:
times(4,(j,p)=>{wind(.09+j*.31,.41,3080,280,.53,x=>x*.45+j*.4-.8);string(.46+j*.236,[330,392,494,660][j],.38,p,.62)});wind(.47,1.27,234,2460,.31,x=>x-.5);break
case 17:
times(5,j=>{let a=.36+j*.22;times(9,k=>wind(a+k*.019,.034,4380,750,.24,j*.32-.64));bell(a+.13,[330,440,554,660,880][j],.13,j*.32-.64,.48,[1,2.71,4.14])});break
case 18:
[392,523,659,784,988,880,784].forEach((f,j)=>{let a=.2+j*.168;string(a,f,.53,j*.19-.56,.75);bell(a+.018,f*2,.078,.4-j*.15,.61,[1,2.71])});break
case 19:
[392,494,587,554].forEach((f,j)=>{let a=.69+j*.24;string(a,f,.79,j*.31-.5,.51);bend(a,.24,f,j===3?355:f,.1,.31)});wind(1.47,.19,3200,300,.4,.5);break
case 20:
[329.63,440,554,659,880].forEach((f,j)=>{let a=.08+j*.385;string(a,f,.61,j*.34-.71,.45);bend(a,.105,f*.57,f*1.6,.2,j*.34-.71);spray(a,.09,8,j*.32-.64)});break
case 21:
times(4,(j,p)=>{let f=[293.66,369.99,440,587.33][j];string(.32+j*.24,f,.5,p,.97);string(.38+j*.24,f*2,.28,-p,.87);bend(.44+j*.24,.64,f*.97,f,.071,p,1)});break
case 22:
[440,554,659,880,659,554,440,392,330,392,440,554].forEach((f,j)=>{string(.05+j*.136,f,.44,C(j*.81)*.75,.49);wind(.06+j*.136,.089,2510,590,.17,0)});break
case 23:
times(4,(j,p)=>{bell(.17+j*.153,290+j*34,.18,p,.24,[1,1.48,2.44]);wind(.17+j*.153,.09,2800,430,.27,p)});wind(.84,.49,460,2650,.58,.4);ring(1.34,523,.3);brass(1.34,261,.56,-.2);break
case 24:
times(6,(j,p)=>{let a=.11+j*.285;bell(a,225,.3,p,.22,[1,1.85,3.1]);bell(a+.093,339,.24,-p,.17,[1,2.26]);wind(a,.12,2250,320,.24,p)});break
case 25:
wind(.03,1.92,278,1320,.31,x=>x-.5);times(4,(j,p)=>{spray(.14+j*.42,.22,11,p);brass(.22+j*.33,[196,294,247,392][j],.43,p);string(.24+j*.33,196,.29,p,.38)});break
case 26:
times(2,(j,p)=>{wind(.37+j*.12,.58,280,3360,.55,p);bell(1+j*.063,242+j*102,.43,p,.29,[1,1.72,3.52]);brass(1.13+j*.18,220+j*110,.63,p)});break
case 27:
times(9,(j,p)=>{let a=.05+j*.045;bell(a,320+j*32,.19,p,.14,[1,2.4]);bell(1.05+j*.068,354-j*24,.29,p,.26,[1,1.77,3.6]);wind(1.07+j*.068,.1,2040,440,.35,p)});hit(1.1,198);break
}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function custom(i,ac){if(i===-1)return ballad(21,ac);
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=81732+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
const seq=(n,t,d,fn)=>times(n,j=>fn(t+j*d,j,(j/(n-1)-.5)*1.22))
function voice(t,f,d,p,v=.12){layer(t,d,p,(x,y)=>v*S(Math.PI*y)**.6*(S(tau*f*x+.24*S(34*x)+.13*S(2*tau*f*x))+.19*S(3*tau*f*x)))}
function wood(t,p,f){bell(t,f,.25,p,.23,[1,1.84,3.22]);wind(t,.05,3960,515,.42,p)}
function flakes(t,p){times(18,()=>{let b=t+.51*rnd()**2;bell(b,1070+1380*rnd()**2,.073,p+.43*rnd(),.22,[1,1.45,3.1])})}
const ratchet=(n,a,d,f)=>seq(n,a,d,(x,j,p)=>{wood(x,p,f+j%2*140);wind(x,.042,6400,830,.3,p)}),roll=(x,p,f)=>{wood(x,p,f);wood(x+.047,p,f*1.24);bend(x,.18,147,49,.24,p)},harp=(x,d,notes)=>seq(notes.length,x,d,(a,j,p)=>{string(a,notes[j],.51,p,.65);bell(a+.012,notes[j]*2,.11,p,.49)})
const chirp=(a,f,p)=>{bend(a,.109,f,1.59*f,.086,p,2);bend(a+.087,.144,1.59*f,.83*f,.078,p,2)},rush=(a,d,p)=>wind(a,d,138,3600,.78,x=>p*(2*x-1)),slam=(a,f,p)=>{hit(a,f,p);wood(a+.008,p,244);wind(a,.16,5800,112,.8,p);bend(a,.48,86,35,.32,p)},flutter=(a,n,d,p)=>seq(n,a,d,(x,j)=>wind(x,.153,1760,299,.6,p))
const fireSound=(a,d,p)=>{wind(a,d,132,1450,.92,p);seq(16,a,d/18,(x,j,h)=>wind(x,.041,4720,415,.49,h))},hoot=(a,f,p)=>{voice(a,f,.7,p);bend(a,.58,f*2,f,.086,p,2)}
const thunder=(a,p)=>{wind(a,.09,6900,342,.94,p);hit(a+.04,136,p);wind(a+.02,.74,370,61,.97,p);bend(a,.62,73,34,.31,p)}
switch(i){
case 0:wind(.12,.84,2563,165,.56,.33);ratchet(5,.55,.082,395);roll(1.23,0,184);break
case 1:seq(6,.21,.176,(a,j,p)=>wood(a,p,193+29*(j%2)));brass(.91,165,.66,.15);break
case 2:wind(.19,1.21,329,1988,.57,-.32);flutter(.38,5,.1,.4);ring(1.31,549,0);break
case 3:times(2,(j,p)=>rush(.18,.8,p));roll(.75,0,246);hit(1.34,99,0);break
case 4:seq(3,.32,.208,(a,j,p)=>{wood(a,p,287);bell(a+.23,330+j*110,.13,p,.41)});roll(1.39,0,165);break
case 5:wind(.08,.92,174,2928,.89,x=>S(9*x));slam(.98,87,0);wind(.98,.92,5820,149,.88,.21);break
case 6:wind(.09,1.75,2124,127,.98,x=>C(15*x));bend(.15,1.3,161,38,.3);thunder(1.19,0);break
case 7:wind(.13,1,217,4000,.68,.24);hit(1.11,92,0);seq(14,1.11,.034,(a,j,p)=>bell(a,1290+638*S(j),.11,p,.32));break
case 8:times(2,(j,p)=>wind(.1+j*.12,1.57,236,4709,.73,x=>p*C(12*x)));wind(1.04,.81,5810,153,.85,0);hit(1.04,93,0);break
case 9:wind(.08,1.41,187,1493,.73,.27);thunder(.74,-.27);thunder(1.22,.28);ring(1.41,589,0);break
case 10:bend(.15,.66,589,67,.15);slam(.84,108,0);harp(.9,.098,[440,659,880,1318]);break
case 11:seq(8,.19,.093,(a,j,p)=>{wood(a,p,316+j*58);bend(a,.09,211+j*73,872,.076,p)});hit(1.06,110,0);ring(1.09,885,0);break
case 12:wind(.11,.91,127,4512,.86,x=>S(12*x));bend(.17,.84,66,715,.17);slam(1.02,90,0);bell(1.09,1175,.16,0,.7);break
case 13:seq(4,.46,.24,(a,j,p)=>{hit(a,102+j*18,p);chirp(a,260+j*78,p)});ring(1.21,784,0);break
case 14:wind(.18,.91,2705,118,.85,0);bend(.21,.91,1046,92,.11);slam(1.12,68,0);flakes(1.24,.1);break
}

if(i===0){seq(4,1.67,.244,(a,j,p)=>{wood(a,p,183+j*27);wind(a,.32,160,860,.31,p)});brass(1.96,147,.99,0)}else{wind(1.46,1.52,290,1710,.56,x=>S(8*x));bend(1.63,1.22,290,53,.23,0,1)};let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

src["bh06"]={custom,soundIndex:0,draw(c,t){ctx=c;try{draw(0,t)}finally{ctx=null}}};
src["bh07"]={custom,soundIndex:11,draw(c,t){ctx=c;try{draw(11,t)}finally{ctx=null}}};
})();

// SixtyThree
;(()=>{let ctx,variant=0;
function draw(i,t){
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13

c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(1.367,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
const kickback=(a,d)=>{let z=fly(a,d);return 1-C(10*z)*(1-z)**3},dash=(a,d)=>e(a,d)+.075*kick(a+d,.09)
function sun(x,y,s,r=0){A(x,y,r,s,()=>{glow(0,0,142,gold);N(12,(j,a)=>A(0,0,a,1,()=>path('M-13 -39L0 -84L13 -39Z',iv,gold)));O(0,0,42,metal(),ink,4);O(0,0,33,iv)})}
function flag(x,y,s,r,h){A(x,y,r,s,()=>{line('M0 129V-126',ink,10);line('M0 129V-126',brass,5);O(0,-127,7,iv)
for(let n=0;n<40;n++){let j=n*5,f=j=>10*S(j*.046-14*t)+j*.068*C(8*t),y=f(j),y2=f(j+5)
path('M'+j+' '+(y-114)+'l5.7 '+(y2-y)+'v118l-5.7 '+(y-y2)+'Z',h);fade(.13+.13*S(j*.046-14*t),()=>line('M'+(j+2.5)+' '+(y-111)+'v112',ice,5))}
A(50,-82+f2(),0,1,()=>{path('M-50 -32H50V32H-50Z','#193565');sun(0,0,.36)})
function f2(){return 8*S(2.3-14*t)}})}
function rank(x,y,s){A(x,y,0,s,()=>{path('M-101 -18L0 -66L101 -18V18L0 -25L-101 18Z',metal(),ink,5);line('M-95 -14L0 -58L95 -14',iv,3)})}
function sword(x,y,r,s){A(x,y,r,s,()=>{
path('M-12 47L-10 -124L0 -172L11 -124L12 47Z',G(ice,'#97c7ce','#305374'),ink,4)
path('M-11 44L-9 -124L0 -170V44Z',ice);line('M4 -102V32',teal,2)
path('M-7 47V112H7V47Z',wine,gold,3);N(5,j=>line('M-6 '+(56+10*j)+'l12 7',gold,3))
path('M-41 35Q0 50 41 35L35 55L0 50L-35 55Z',metal(),ink,3);O(0,46,10,teal,gold,4);O(0,115,9,brass,iv)
trace(f=>[f*(30+50*S(8*t)),119+53*f+9*f*S(f*8-24*t)],'#cbffff',6)
})}
function slash(a,r,h){let b=fly(a,.26);if(!b||b===1)return;A(0,0,r,1,()=>fade(1-b*b,()=>{c.scale(out(a,.11),S(P*b));path('M-355 31Q-7 -56 355 -29Q10 -30 -355 31',h);glow(0,0,122,h)}))}
const frost='#a4efff', dusk='#635398', sand='#f1bd65',sea='#438eb0'
function band(fn,h,l=0,b=1){let d=new Path2D();for(let i=0;i<=50;i++){let [x,y]=fn(i/50);i?d.lineTo(x,y):d.moveTo(x,y)}for(let i=50;i>=0;i--){let [x,y]=fn(i/50,true);d.lineTo(x,y)}d.closePath();path(d,h,l,b)}
function unit(x,y,r,s,center=false){A(x,y,r,s,()=>{
path('M-41 -59H41V59H-41Z',G('#477773','#102433'),center?gold:mint,3);line('M-34 -52H34V52H-34Z',jade,1)
if(center){rank(0,6,.24);rank(0,27-5*q,.24*pop(.5))}
else{line('M-27 -19L27 19M-27 19L27 -19',jade,3);path('M-27 -19H27V19H-27Z',null,iv,3)}
})}
function orders(){
 const lock=[.55,.65,.52,.6,.56][k]
 fade(.19*u,()=>row(9,j=>{line('M'+j*66+' -155v310',jade,1);if(Math.abs(j)<3)line('M-298 '+j*66+'h596',jade,1)}))
 pair(d=>row(3,(j,n)=>{
 let a=.03+.065*(k===4?n:Math.abs(j))+(d===1&&k===1?.13:0),p=e(a,lock-a),fn=f=>{
 let x=105+24*Math.abs(j),y=j*84
 if(k===0)return [x+220*(1-f)+44*kick(.62,.63),y+(1-f)*d*100+23*d*e(.72,.42)]
 if(k===1)return [x+153*(1-f)+58*S(P*f),y-285*(1-f)]
 if(k===2)return [x+(1-f)*150*C(j+4*f),y+(1-f)*169*S(j+4*f)]
 if(k===3)return [x+226*(1-f),y+(j||.2)*82*S(P*f)]
 return [x+234*(1-f),y+39*S(9*f+j*2)*(1-f)]
 }
 fade(.82*(1-e(lock,.22)),()=>{trace(fn,j?mint:gold,2,p);let [x,y]=fn(p);A(x,y,0,.9,()=>path('M-28 0L0 -10L-6 0L0 10Z',gold))})
 let [x,y]=fn(p);unit(x+30,y,k===2?P*(1-p):0,.56*pop(a)*(1+.25*kick(lock,.23)))
 if(t>lock)A(x-24,y,0,pop(lock),()=>line('M8 -9L-3 0L8 9',iv,3))
 }))
 glow(0,0,134*kick(lock,.33),mint);unit(0,-14*kick(lock,.22),0,u*(1.22+.28*kick(lock,.2)),true);burst(lock,0,0,gold,9)
}
function blades(){
 let shades=[frost,'#aba1ff',ice]
 N(3,j=>{
 let a=.026+j*.202,p=fly(a,.402),dir=j===1?-1:1
 if(!p||p===1)return
 function pose(f){let g=f*f*(3-2*f),b=(g-.5)*P
 let x=dir*(g-.5)*510,y=63*C(b)+(j-1)*40,r=dir*(g*3.88-1.49)
 if(k===1){x=dir*228*S(b);y=104*S(2*b);r=dir*(5.1*g-2.7)}
 if(k===2){x=dir*(g-.5)*390;y=(g-.5)*293;r=dir*(4.8*g-1.7)}
 if(k===3){x=dir*228*S(b);y=(j-1)*95+22*S(5*b);r=dir*(3.2*g-.82)}
 if(k===4){x=161*C(4*g+2*j);y=69*S(4*g+2*j);r=4*g+2*j+P*.65}
 return [x,y,r]}
 let point=(f,l)=>{let [x,y,r]=pose(f);return [x+l*S(r),y-l*C(r)]}
 fade(S(P*p)**.6,()=>{
 for(let h of [0,1,2])band((f,inside)=>point(Math.max(0,p-(1-f)*(.38-h*.064)),(inside?149-(108-26*h)*f:150-h*3)),[shades[j]+'40',shades[j]+'88',ice+'bb'][h])
 let [x,y,r]=pose(p);sword(x,y,r,.87)
 if(k===2)N(12,(n,b)=>{let [sx,sy]=point(Math.max(0,p-n*.023),122+S(n*12)*46);spark(sx,sy,.89,iv)})
 });burst(a+.209,...point(.52,63),shades[j],7)
 })
}
function parrot(x,y,r,s,f){
 A(x,y,r,s,()=>{
 path('M-33 7L-166 52L-134 53L-160 70L-14 39Z',G(blue,red,'#931b30'),ink,3)
 function wing(z){A(-7,-2,z,1,()=>{
 path('M12 13Q-15 -91 -155 -103L-134 -78L-146 -80L-113 -55L-129 -60Q-77 3 -18 22Z',G('#3856af','#171c51'),ink,3)
 path('M-1 9Q-53 -6 -113 -76Q-16 -52 9 -8Z',metal(),ink)
 path('M12 9Q-21 2 -73 -61Q5 -37 12 9Z','#d4393e',wine)
 line('M-85 -57L-128 -88M-67 -30L-111 -56',sky,2)
 })}
 wing(.15+f*.48)
 path('M-85 31Q-39 4 4 -19C30 -105 105 -49 59 -5Q27 67 -85 31Z',G('#ff9874','#d82b3f','#552039'),ink,3)
 path('M18 -26Q21 -50 53 -38L53 -14Q30 2 18 -26',iv);O(38,-29,6,ink);O(40,-31,2,ice)
 path('M52 -39Q89 -31 69 4L49 -13Z',gold,ink,3);wing(f*.98-.24)
 })}
function birds(){
 let p=e(.03,.75),f=S(26*t),jig=10*S(19*t)
 if(k===0)parrot(-429+494*out(.06,.67),jig+92*(1-p),-.19+.24*f,1.43*u,f)
 if(k===1){pair(d=>parrot(-295+462*p,78*d-48*S(P*p),-.3,.69*u,S(23*t+d)));parrot(38,75-151*q,.16,1.19*pop(.26),f)}
 if(k===2){trace(x=>[518*x-259,80+25*C(4*x)],brass,10,u);parrot(44-297*(1-q),29-163*(1-q)+7*kick(.67,.18),-.15,1.27*u,f*(1-q));fade(e(.46,.15),()=>pair(()=>line('M13 62l6 13l8 3',gold,5)))}
 if(k===3)row(5,(j,n)=>{let l=e(.04+n*.058,.71);parrot(-475+629*l-66*Math.abs(j),j*65+63*S(l*T)+jig,-.18+.31*C(l*T),j?.55:1.04,S(28*t+n))})
 if(k===4)pair(d=>parrot(380-535*q,d*(86+28*w),.3*w,.94*u,S(22*t+d)))
}
function desert(){
 let x=[-132,149,0,0,156][k],y=72-168*out(.06,.62)
 if(k===3)A(0,0,-4*(1-q),u,()=>{O(0,0,113,'#252039',sand,6);N(16,(j,a)=>A(0,0,a,1,()=>line('M0 -105v13',iv,3)));pair(()=>path('M0 -94L21 0L0 94Z',gold,ink));O(0,0,11,wine)})
 else sun(x,y,(k===2?1.22:1.04)*u,t*.31)
 if(k===2)row(5,j=>A(j*63-290*(1-q),-11+S(27*t+j)*3,0,u,()=>{path('M-9 -17L-26 47H21L9 -17Z',ink,sand);O(0,-28,11,ink,sand);line('M19 38V-55',brass,3)}))
 let f=e(.12,.68)
 N(4,j=>{
 const crest=a=>[a*592-296,(1-f)*256+54+j*22+34*S(7*a+1.6*j-5*t)+13*S(12*a+3*t)-[170*f*(1-a),35,16,168*f*a,0][k]]
 fade(u*f,()=>{band((a,b)=>b?[a*592-296,Math.max(184,crest(a)[1])]:crest(a),['#a66037','#784332','#532e2a','#291c2a'][j],sand,1.4);trace(crest,iv,1.6);N(50,n=>{let a=(n*.618+t*(.34+n%3*.12))%1,[x1,y1]=crest(a);O(x1,y1-(3+n%18)*S(a*P),1+n%2,sand)})})
 })
 if(k===1)N(7,j=>{let g=fly(.06+j*.047,.7);fade(S(P*g),()=>trace(a=>[286-424*g+(37+89*a)*C(10*a+9*t),98-235*a+13*j],gold,2))})
 if(k===4)row(14,j=>{let l=fly(.14+(j+7)*.028,.35);fade(S(P*l),()=>line('M'+(620*l-310)+' '+(j*11-62)+'h138',iv,2))})
}
function shore(){
 let x=[-125,0,122,0,148][k],y=[-85,-51,-86,80-166*q,-92][k],r=[53,83,50,72,52][k]*u
 glow(x,y,2*r,frost);A(x,y,-.26+t*.32,r/70,()=>{path('M-22 -67A70 70 0 1 1 -54 44A64 64 0 0 0 -22 -67Z',G(ice,sky,dusk),ice,2)})
 N(14,(j,a)=>spark(250*C(a),-94+68*S(a*3.1),u*(.42+.36*S(14*t+j)),ice))
 if(k===2)A(-145,6,0,u,()=>{A(0,-73,-.24+.5*w,1,()=>path('M0 0L363 -57V57Z','#fff7ca50'));path('M-31 55L-13 -65H13L31 55ZM-30 -89L0 -110L30 -89Z',G(ice,dusk,ink),sky,2);path('M-15 -88H15V-64H-15Z',iv);glow(0,-72,70,gold)})
 if(k===1){N(4,j=>{let p=fly(.15+j*.12,.39);if(p>0&&p<1)fade(S(P*p),()=>oval(0,61,240*p,53*p,sky))})}
 N(5,j=>{
 let peak=[98*kick(.13,.66),16,28,31,66][k]
 const wave=a=>[a*588-294,55+25*j+14*S(10*a+10*t+j)-peak*Math.exp(-((a-(k===4?1-q:q))**2)*26)*(1-j*.2)]
 fade(u,()=>{band((a,b)=>b?[a*588-294,183]:wave(a),G('#568bb0','#28244f','#101832'));trace(wave,j%2?sea:frost,2);N(6,n=>{let [xx,yy]=wave(.5+x/588+.078*S(n+j+t*12));line('M'+xx+' '+(yy+4+3*n)+'h'+(11+n*3),sky,1.6)})})
 })
 if(k===4||k===1)A(k===4?-87:0,70-38*q,0,v,()=>{glow(0,0,92,mint);path('M-10 -37H10V-10H37V10H10V37H-10V10H-37V-10H-10Z',ice,teal,3)})
}
;[orders,blades,birds,desert,shore][Math.floor(i/5)]()
c.restore()}

function ballad(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=179+(i<3?3:i<8?1:i+27),rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
switch(i){case 0:case 1:case 2: times(19,(j,p)=>{let t=.052+j*.09;wind(t,.14,2560,230,.37,p);string(t,112+j*12,.31,p,.28)});break
case 3:case 4:case 5:case 6:case 7: wind(.01,.8,230,2640,.41,0);hit(.82,225);times(31,(j,p)=>ring(.83+.65*rnd()**2,980+790*rnd(),p));break
case 8:
times(5,(j,p)=>{wind(.08+j*.085,.11,3700,620,.34,p);bell(.13+j*.085,420+j*100,.089,p,.13)});bend(.28,.75,218,1024,.067,0,2);hit(1.04,142);ring(1.04,807,0);break
case 9:
times(19,(j,p)=>wind(.34+j*.054,.082,1610,220,.36,p*.45));[659,988,1318,1108,880].forEach((f,j)=>{bend(.36+.22*j,.11,f,f*1.22,.098,j*.31-.67,1);string(.38+.22*j,f/2,.32,j*.31-.67,.6)});break
case 10:
times(3,(j,p)=>{let a=.38+j*.4;string(a,146.83*2**(j*.5),.79,j*.6-.6,.72);wind(a,.18,4420,360,.31,p);bell(a+.07,880+j*220,.113,p,.58)});break
case 11:
wind(.14,.33,180,3900,.36,-.64);times(3,j=>{let a=.44+j*.3;hit(a,178-j*27,j*.69-.69);times(9,(k,p)=>wind(a+k*.013,.034,4400,423,.44,p));bend(a,.42,990-j*175,360,.085,j*.6-.6)});break
case 12:
times(12,(j,p)=>{let a=.17+j*.09;bell(a,381+j*26,.14,p,.12,[1,2.65]);wind(a,.067,3800,540,.31,p)});bend(.22,1.06,96,336,.15,0,2);hit(1.3,163);ring(1.3,494,0);break
case 13:
hit(.1,216,-.6);wind(.19,1.06,420,2000,.36,x=>x-.54);ring(1.21,425,.42);times(21,j=>wind(1.22+j*.014,.071,4600,680,.29,.4));bend(1.71,.24,198,62,.49,.51);break
case 14:
times(5,(j,p)=>{let a=.11+j*.16;times(4,k=>wind(a+k*.03,.055,4420,1340,.37,p));bend(a+.11,.16,244+j*37,64,.34,p);string(a+.51,[196,247,294,392,494][j],.3,p,.44)});break
case 15:
times(73,(j,p)=>wind(.01+j*.017,.028,2700+rnd()*1200,430,.26,C(j*.084)*.65));times(2,(j,p)=>{bend(.94+j*.27,.23,236,72,.46,p);bell(1.03+j*.27,392+j*195,.123,p,.35)});break
case 16:
times(4,(j,p)=>{wind(.09+j*.31,.41,3080,280,.53,x=>x*.45+j*.4-.8);string(.46+j*.236,[330,392,494,660][j],.38,p,.62)});wind(.47,1.27,234,2460,.31,x=>x-.5);break
case 17:
times(5,j=>{let a=.36+j*.22;times(9,k=>wind(a+k*.019,.034,4380,750,.24,j*.32-.64));bell(a+.13,[330,440,554,660,880][j],.13,j*.32-.64,.48,[1,2.71,4.14])});break
case 18:
[392,523,659,784,988,880,784].forEach((f,j)=>{let a=.2+j*.168;string(a,f,.53,j*.19-.56,.75);bell(a+.018,f*2,.078,.4-j*.15,.61,[1,2.71])});break
case 19:
[392,494,587,554].forEach((f,j)=>{let a=.69+j*.24;string(a,f,.79,j*.31-.5,.51);bend(a,.24,f,j===3?355:f,.1,.31)});wind(1.47,.19,3200,300,.4,.5);break
case 20:
[329.63,440,554,659,880].forEach((f,j)=>{let a=.08+j*.385;string(a,f,.61,j*.34-.71,.45);bend(a,.105,f*.57,f*1.6,.2,j*.34-.71);spray(a,.09,8,j*.32-.64)});break
case 21:
times(4,(j,p)=>{let f=[293.66,369.99,440,587.33][j];string(.32+j*.24,f,.5,p,.97);string(.38+j*.24,f*2,.28,-p,.87);bend(.44+j*.24,.64,f*.97,f,.071,p,1)});break
case 22:
[440,554,659,880,659,554,440,392,330,392,440,554].forEach((f,j)=>{string(.05+j*.136,f,.44,C(j*.81)*.75,.49);wind(.06+j*.136,.089,2510,590,.17,0)});break
case 23:
times(4,(j,p)=>{bell(.17+j*.153,290+j*34,.18,p,.24,[1,1.48,2.44]);wind(.17+j*.153,.09,2800,430,.27,p)});wind(.84,.49,460,2650,.58,.4);ring(1.34,523,.3);brass(1.34,261,.56,-.2);break
case 24:
times(6,(j,p)=>{let a=.11+j*.285;bell(a,225,.3,p,.22,[1,1.85,3.1]);bell(a+.093,339,.24,-p,.17,[1,2.26]);wind(a,.12,2250,320,.24,p)});break
case 25:
wind(.03,1.92,278,1320,.31,x=>x-.5);times(4,(j,p)=>{spray(.14+j*.42,.22,11,p);brass(.22+j*.33,[196,294,247,392][j],.43,p);string(.24+j*.33,196,.29,p,.38)});break
case 26:
times(2,(j,p)=>{wind(.37+j*.12,.58,280,3360,.55,p);bell(1+j*.063,242+j*102,.43,p,.29,[1,1.72,3.52]);brass(1.13+j*.18,220+j*110,.63,p)});break
case 27:
times(9,(j,p)=>{let a=.05+j*.045;bell(a,320+j*32,.19,p,.14,[1,2.4]);bell(1.05+j*.068,354-j*24,.29,p,.26,[1,1.77,3.6]);wind(1.07+j*.068,.1,2040,440,.35,p)});hit(1.1,198);break
}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function custom(i,ac){if(i===-1)return ballad(21,ac);
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=84263+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
const seq=(n,t,d,fn)=>times(n,j=>fn(t+j*d,j,(j/(n-1)-.5)*1.22))
function voice(t,f,d,p,v=.12){layer(t,d,p,(x,y)=>v*S(Math.PI*y)**.6*(S(tau*f*x+.24*S(34*x)+.13*S(2*tau*f*x))+.19*S(3*tau*f*x)))}
function wood(t,p,f){bell(t,f,.25,p,.23,[1,1.84,3.22]);wind(t,.05,3960,515,.42,p)}
function flakes(t,p){times(18,()=>{let b=t+.51*rnd()**2;bell(b,1070+1380*rnd()**2,.073,p+.43*rnd(),.22,[1,1.45,3.1])})}
const ratchet=(n,a,d,f)=>seq(n,a,d,(x,j,p)=>{wood(x,p,f+j%2*140);wind(x,.042,6400,830,.3,p)}),roll=(x,p,f)=>{wood(x,p,f);wood(x+.047,p,f*1.24);bend(x,.18,147,49,.24,p)},harp=(x,d,notes)=>seq(notes.length,x,d,(a,j,p)=>{string(a,notes[j],.51,p,.65);bell(a+.012,notes[j]*2,.11,p,.49)})
const sweep=(a,d,p)=>wind(a,d,196,3600,.71,p),chime=(a,f,p)=>bell(a,f,.17,p,.62,[1,2.02,4.03])
if(i<5){
let lock=[1.1,1.3,1.04,1.2,1.12][i]
seq(6,.09,.105,(a,j,p)=>{wood(a,p,224+i*51);bend(a,.064,413+j*82,305,.09,p)})
if(i===2)bend(.18,.85,194,863,.14,0)
else sweep(.39,lock-.38,x=>C(x*(i+1)*3))
hit(lock,98+i*16);brass(lock+.02,[196,220,147,247,165][i],.44,0);chime(lock+.046,588+i*71,0)
}else if(i<10){
seq(3,.06,.404,(a,j,p)=>{let side=j===1?1:-1
wind(a,.51,570+i*80,6360,.88,x=>side*(2*x-1));let f=[727,970,581,1180,421][i-5]*(1+.27*j)
bell(a+.398,f,.22,side*.43,.51,[1,2.71,4.16]);bend(a+.36,.15,2730,351,.09,p)
if(i===7)seq(4,a+.39,.028,(x,l,h)=>chime(x,f+l*400,h))})
hit(1.27,83)
}else if(i<15){
let n=[6,8,4,10,7][i-10]
seq(n,.065,i===12?.22:1.68/n,(a,j,p)=>{wind(a,.124,1510,216,.65,p);wind(a+.114,.091,242,971,.44,p)})
seq([2,3,1,4,2][i-10],.38,.31,(a,j,p)=>{p=p||0;let f=(923+101*(i-10))*(1+j*.13);bend(a,.085,f,1.6*f,.12,p,2);bend(a+.085,.126,1.6*f,.82*f,.09,p,2)})
if(i===12)wood(1.23,0,362)
}else if(i<20){
wind(.03,1.88,85,417+(i-15)*182,.93,x=>S(5*x+i))
seq(36,.1,.043,(a,j,p)=>wind(a,.044,2100+j*75,630,.16,p))
if(i===18)ratchet(12,.15,.064,361)
if(i===17)seq(4,.31,.32,(a,j,p)=>hit(a,110,p))
if(i===16)bend(.24,1.39,190,565,.067,0)
if(i===15||i===19)brass(.49,i===15?98:147,1.05,0)
}else{
wind(.02,1.93,145,1321,.56,x=>S(x*5))
let notes=[[247,370,494],[294,440,587,740],[196,392],[262,392,523],[330,494,659,988]][i-20]
seq(notes.length,.19,.29,(a,j,p)=>{string(a,notes[j],.65,p,.71);chime(a+.13,notes[j]*2,-p)})
if(i===22)brass(.47,131,.97,-.45)
wind(.84,.89,1730,148,.63,.25)
}

seq(3,1.71,.24,(a,j,p)=>{wind(a-.1,.25,1470,210,.51,p);wood(a,p,234-j*28)});bell(2.36,440,.115,0,.62);let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

src["bh15"]={custom,soundIndex:0,draw(c,t){ctx=c;try{draw(0,t)}finally{ctx=null}}};
})();

// SixtyFive
;(()=>{let ctx,variant=0;
function draw(i,t){
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13

c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(1.367,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
const frost='#a4efff', dusk='#635398', sand='#f1bd65',sea='#438eb0'
function band(fn,h,l=0,b=1){let d=new Path2D();for(let i=0;i<=50;i++){let [x,y]=fn(i/50);i?d.lineTo(x,y):d.moveTo(x,y)}for(let i=50;i>=0;i--){let [x,y]=fn(i/50,true);d.lineTo(x,y)}d.closePath();path(d,h,l,b)}
function blades(){
 const shades=['#80cfff','#be97ff',frost,'#99dfff','#ccafff',frost];
 const patterns=[[0,1,2,3,4,5],[6,7,8,2,9,10],[4,3,11,12,1,13],[9,0,5,7,11,14],[8,12,2,6,3,15]];
 N(6,j=>{
 const a=.026+j*.202,p=fly(a,.402),dir=j%2?-1:1;
 if(p<=0||p>=1)return;
 function pose(f){
 let g=f*f*(3-2*f),v=2*g-1,b=P*v/2,s=S(b),c0=C(b),h=P*g;
 let x,y,r;
 switch(patterns[2][j]){
 case 0:x=181*s;y=92*S(2*b);r=5.1*g-2.7;break;
 case 1:x=-170*v;y=113*v;r=-2.41+.72*c0;break;
 case 2:x=42*S(2*h);y=-131*v;r=.97*S(2*b);break;
 case 3:x=175*C(h);y=-115*S(h)+41;r=-P*g-.34;break;
 case 4:x=184*s;y=114*C(2*b)-35;r=.32+P*v;break;
 case 5:x=-175*s;y=32*C(3*b);r=-1.57-1.53*v;break;
 case 6:x=139*C(2*h);y=81*S(2*h);r=2*h+.82;break;
 case 7:x=-113*C(2*h);y=91*S(2*h);r=-2*h-.63;break;
 case 8:x=189*v;y=-91*v;r=1.03+.25*S(2*h);break;
 case 9:x=194*S(2*h);y=95*v;r=1.6+3.4*g;break;
 case 10:x=15*S(2*h);y=143*v;r=P+.32*S(2*h);break;
 case 11:x=-177*s;y=105*S(2*b);r=-4.8*g+2.35;break;
 case 12:x=117*C(2*h+.54);y=-95*v;r=2*h-2.4;break;
 case 13:x=178*s;y=-84*v;r=1.22+P*2*g;break;
 case 14:x=-172*v;y=102*C(h);r=-1.52-.57*S(3*h);break;
 case 15:x=154*S(2*h)*(1-g);y=132*v;r=2*P*g+P;break;
 }
 return [x,y,r]}
 let point=(f,l)=>{let [x,y,r]=pose(f);return [x+.87*l*S(r),y-.87*l*C(r)]}
 fade(S(P*p)**.6,()=>{
 for(let h of [0,1,2])band((f,inside)=>point(Math.max(0,p-(1-f)*(.31-h*.066)),(inside?149-(108-26*h)*f:150-h*3)),[shades[j]+'17',shades[j]+'29',shades[j]+'37'][h])
 
 trace(f=>point(Math.max(0,p-(1-f)*.31),150),ice,1.65)
 function echoBlade(time){let [x,y,r]=pose(time)
 A(x,y,r,.87,()=>{
 c.shadowBlur=14;c.shadowColor=shades[j]
 path('M0 -151L-11 -104L-7 48L0 57L7 48L11 -104Z',shades[j]+'23',shades[j],2.4)
 path('M0 -151L-11 -104L-7 48L0 57Z','#ffffff28')
 line('M0 -128V48',ice,1.4);line('M-32 57Q0 40 32 57M0 55V97',shades[j],4)
 O(0,100,5,ink,ice);O(0,51,5,shades[j],ice)
 })
 }
 const repeats=[3,4,2,3,5][k]
 for(let m=repeats;m>0;m--){
 let lag=[.061,.042,.115,.075,.048][k]*m,behind=p-lag
 if(behind>0)fade((1-m/(repeats+1))*.58*S(P*behind),()=>{
 if(k===3){c.globalCompositeOperation='lighter';c.translate(0,m*7*dir)}
 if(k===1)c.translate(0,-m*7)
 echoBlade(behind)
 })
 }
 echoBlade(p)
 N(10,n=>{let g=Math.max(0,p-.015*n),[sx,sy]=point(g,145-n*3);fade(1-n/10,()=>line('M'+sx+' '+sy+'l'+(dir*(6+n))+' '+(n-4),ice,1.7))})
 if(k===3)N(7,(n,b)=>{let [sx,sy]=point(Math.max(0,p-n*.023),122+S(n*12)*46);spark(sx,sy,.89,iv)})
 });burst(a+.209,...point(.52,63),shades[j],7)
 })
}

function flock(){
 const ease=x=>1-(1-cl(x))**3,colors=[rose,gold,sky,iv,red]
function line(p,c=gold,w=1.8,fill=false){
 ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=w;ctx.strokeStyle=c;if(fill){ctx.fillStyle=c;ctx.fill()}else ctx.stroke()
}
function oval(x,y,w,h,c,fill=false,r=0){ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,T);ctx.lineWidth=1.8;ctx.strokeStyle=c;ctx.fillStyle=c;fill?ctx.fill():ctx.stroke()}
function local(x,y,r,s,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);fn();ctx.restore()}
function burst(x,y,q,c,n=18,R=70){
 if(q<=0||q>=1)return;
 ctx.save();ctx.globalAlpha*=1-q*q;for(let i=0;i<n;i++)local(x,y,i*2.4,1,()=>{const d=R*(.4+i%7*.1)*ease(q);line([[d*q,0],[d,0]],i%2?c:gold,i%3?1.6:3)});ctx.restore()
}
function bird(x,y,r,size,c,t,dir=1,peck=0,sing=0){
 local(x,y,r,size,()=>{
 ctx.scale(dir,1);ctx.shadowColor=c;ctx.shadowBlur=5;
 const flap=S(t*T*5);
 line([[-20,9],[-66,27],[-32,22],[-14,18]],sky,2);
 oval(0,3,31,24,'#211a30',true);oval(0,3,31,24,c);oval(0,3,30,23,"#c9334344",true);
 local(-3,4,-.32+flap*.65,1,()=>{
 ctx.beginPath();ctx.moveTo(6,3);ctx.quadraticCurveTo(-4,-27,-44,-22);ctx.quadraticCurveTo(-32,11,6,3);ctx.fillStyle='#211a30';ctx.fill();ctx.strokeStyle=c;ctx.stroke();
 line([[-34,-15],[-23,-8],[-12,-6]],c,1.3)});
 local(19+peck*7,-13+peck*9,peck*.56,1,()=>{
 oval(0,0,21,21,'#211a30',true);oval(0,0,21,21,c);
 line([[-14,-16],[-22,-28],[-8,-20],[-11,-30],[1,-21]],c);
 oval(7,-4,2.7,4,'#fff6d9',true);oval(-5,5,4,2.6,'#ffad98',true);
 line([[18,-5],[28,-2],[32,4-6*sing],[18,3]],gold,2,true)
 line([[18,3+sing*2],[29,4+sing*5],[19,10+sing*2]],gold,2,true)});
 for(const k of [-7,6])line([[k,26],[k,31],[k+6,30]],gold,1.8)
 })
}
function feather(x,y,r,size,c){local(x,y,r,size,()=>{ctx.beginPath();ctx.moveTo(0,23);ctx.quadraticCurveTo(-22,-5,3,-34);ctx.quadraticCurveTo(18,-2,0,23);ctx.strokeStyle=c;ctx.stroke();line([[0,31],[0,-21]],c,1.4);for(let j=0;j<3;j++)line([[0,j*8-5],[8,j*8-14]],c,1)})}
 const open=[.32,.28,.29,.33,.27][k],split=e(open,.34),arrival=out(.01,.21)
 function call(x,y,dir,a,size,h){
 let m=fly(a,.17)
 if(!m||m===1)return
 local(x,y,-dir*.29,size,()=>{
 ctx.scale(dir,1)
 for(let i=0;i<3;i++){let z=cl(m*1.4-i*.17)
 if(z>0&&z<1)fade(S(P*z),()=>{
 ctx.beginPath();ctx.arc(0,0,8+z*47,-.66,.66)
 ctx.strokeStyle=h;ctx.lineWidth=3*(1-z)+1;ctx.stroke()})}})
 }
 function shell(x,y,s,a){
 let g=e(a,.32)
 pair(d=>local(x*d+g*211*s,y+96*g*g+233*(arrival-1),g*1.58+(1-g)*.05*S(t*73),arrival*s,()=>{
 let edge=Array.from({length:11},(_,n)=>[n%2?10:0,-90+18*n])
 for(let n=0;n<=40;n++){let r=n*P/40;edge.push([70*S(r)*(1+.15*C(r)),90*C(r)])}
 line(edge,'#282134',1,true);line(edge,gold,2.6)
 N(3,j=>oval(29+12*j,j*27-36,5,8,rose))}))
 burst(x,y,(t-a)*3.5,gold,23,132*s)
 }
 shell(0,7,1,open)
 if(k===3){let h=kick(.095,.16);call(0,-18,1,.095,1.05,gold);call(0,-18,-1,.095,1.05,gold)}
 let times=[[.49,.63,.76],[.61,.46,.76],[.56,.61,.56],[.49,.68,.68],[.435,.59,.69]][k]
 const singer=(j,n)=>{
 let a=times[n],l=out(open+(j?(.06+k*.008):0),.24),h=kick(a,.107),dir=j?-j:(k===1?-1:1)
 let x=j*166*l,y=56-(j?41:122)*l+7*S(t*19+n)
 if(k===1)y-=j*43*l
 if(k===2){x=j*173*l;y-=29*l}
 if(k===3){x=j*200*l;y-=17*l}
 if(k===4){x+=j*85*e(.7,.28);y-=j?119*e(.69,.31):0}
 let s=l*(j?1.04:1.56)
 bird(x,y,-dir*(.11+.22*h),s,[sky,rose,gold][n],t+n*.08,dir,0,h)
 call(x+dir*47*s,y-21*s,dir,a,s*.82,n===1?gold:colors[n])
 }
 singer(0,1);singer(-1,0);singer(1,2)
 if(k===4)pair(d=>bird(331-210*e(.63,.3),103-37*q,-.16,.69,mint,t,-1))
}
function dune(){
 let x=[113,159,136,106,180][k],y=28-115*out(.05,.55),r=[42,49,42,46,40][k]
 if(k===2)y+=64*(1-e(.23,.45))-24*e(.65,.73)
 if(k===4)y+=22
 A(x,y,0,u,()=>{
 glow(0,0,r*2.1,sand)
 N(k===3?18:12,(j,a)=>A(0,0,a+(k===3?.8*(1-q):.17*w),pop(.1+.014*(k===1?Math.abs(6-j):j)),()=>{
 let len=k===1?j%2?12:24:k===3?18:k===4?11:15
 line('M0 '+(r+10)+'v'+len,gold,2.6)
 }))
 if(k===2)O(0,0,r+5,null,gold,1.4)
 let g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,iv);g.addColorStop(1,k===4?'#ef643a':'#efad42')
 O(0,0,r,g,iv)

 })
 N(4,j=>{
 let m=out(.04+j*.08,.46)
 if(!m)return
 let crest=a=>[570*a-285,38+j*33-S(a*P+(j%2)*.95)*56+S(a*T+j+2)*17]
 c.save();c.beginPath();c.rect(-286,-86,572*m,290);c.clip()
 let edge=a=>cl((m-a)*8+cl((m-.92)/.08))
 band((a,b)=>b?[570*a-285,189]:[570*a-285,189+(crest(a)[1]-189)*edge(a)],['#bf7f3c','#94502d','#663527','#38202a'][j])
 band((a,b)=>{let [x,y]=crest(a);return [x,189+(y-189+(b?16*S(P*a)**2:0))*edge(a)]},'#ffd98b38')
 trace(crest,j%2?sand:iv,2.4,Math.max(0,m-.125*(1-cl((m-.92)/.08))))
 N(42,n=>{let a=(n*.618+t*.12)%1,[xx,yy]=crest(a);if(edge(a)>.98)O(xx,yy-S(P*a)*(n%12),1,'#ffe6ae99')})
 c.restore()
 })
}
function whirl(){
 let p=e(.04,.53),fall=e(.6,.32),scale=u*(1-.84*fall)
 let cx=[305*(1-p)-210*fall,-315*(1-p)+234*fall,284*(1-p),300*(1-p)+203*fall,350*(1-p)-332*fall][k]
 let cy=[0,48*S(T*p),109*fall,68*S(T*t),-61*(1-p)][k]
 A(cx,cy,[.18,-.26,.05,-.12,.35][k]-fall*.34,scale,()=>{
 c.scale(1,[.46,.55,.43,.57,.48][k])
 glow(0,0,247,sea);O(0,0,66+24*w,'#060d21')
 N([5,4,5,3,5][k],(j,a)=>{
 let pos=(f,b)=>{
 let z=a+(k===1?-1:1)*(13*t+3*p-(k===3?11*fall:0)+f*(k===3?8:4.6)),r=37+240*f**1.35-(b?54*S(P*f):0)
 return [r*C(z),r*S(z)+(k===2?118*(1-f):0)]}
 band(pos,j%2?'#2468a8af':'#46c3c093')
 trace(pos,ice,3)
 N(17,n=>{let f=1-((n*.057+1.6*t)%1),[x,y]=pos(f);O(x+8*S(n),y+6*C(n),1+n%4,'#afffffaf')})
 })
 })
 N(k===1?5:3,(j,a)=>{
 let l=fly(.01+j*.055,.58),r=372*(1-l*l),z=a+(k===1?-1:1)*l*6
 A(r*C(z)+cx*l,cy*l+r*.49*S(z),z*1.6,1.02*(1-l**3),()=>{
 path('M-37 -51H37V51H-37Z',G(blue,ink),gold,3);line('M-29 -42H29V42H-29Z',iv);path('M0 -21L15 0L0 21L-15 0Z',gold)})
 })
 burst(.61,cx,cy,ice,23)
}
function shore(){
 let x=0,y=103-[160,160,165,160,160][k]*e(.08,.52)-.09*kick(.71,.68),r=54
 A(0,y,0,[.92,.96,.92,1,.92][k]*u,()=>{
 glow(0,0,135,frost)
 let arc=(a,b)=>[136*C(P*a),-8+(b?85:119)*S(P*a)]
 band(arc,'#82cfff33')
 trace(a=>arc(a,false),frost,4);trace(a=>arc(a,true),gold,3)
 if(k===1||k===3)trace(a=>[146*C(a*P),-8+129*S(a*P)],ice,1.4,pop(.4))
 pair(()=>spark(135,-8,1.32*pop(.42),iv))
 A(0,-32-19*(1-q),0,pop(k===2?.44:.336)*(1+(k===4?.16*kick(.58,.29):0)),()=>{
 glow(0,0,78,mint)
 path('M-14 -49H14V-14H49V14H14V49H-14V14H-49V-14H-14Z',k===1?'#50ecb890':'#88ffd699',mint,4)
 if(k===4)burst(.55,0,0,mint,11)
 })
 })
 N(14,(j,a)=>spark(250*C(a),-94+68*S(a*3.1),u*(.42+.36*S(14*t+j)),ice))
 {N(k===3?6:4,j=>{let p=fly(.15+j*(k===3?.104:.12),.39);if(p>0&&p<1)fade(S(P*p),()=>oval(0,61,240*p,53*p,sky))})}
 N(5,j=>{
 let peak=98*kick(.13,.66)+56*kick(.77,.64)
 const wave=a=>[a*588-294,55+25*j+14*S(10*a+10*t+j)-peak*Math.exp(-((a-(q))**2)*26)*(1-j*.2)]
 fade(u,()=>{band((a,b)=>b?[a*588-294,183]:wave(a),G('#568bb0','#28244f','#101832'));trace(wave,j%2?sea:frost,2);N(6,n=>{let [xx,yy]=wave(.5+x/588+.078*S(n+j+t*12));line('M'+xx+' '+(yy+4+3*n)+'h'+(11+n*3),sky,1.6)})})
 })
}
;[whirl,blades,flock,dune,shore][Math.floor(i/5)]()
c.restore()}

function ballad(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=179+(i<3?3:i<8?1:i+27),rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
switch(i){case 0:case 1:case 2: times(19,(j,p)=>{let t=.052+j*.09;wind(t,.14,2560,230,.37,p);string(t,112+j*12,.31,p,.28)});break
case 3:case 4:case 5:case 6:case 7: wind(.01,.8,230,2640,.41,0);hit(.82,225);times(31,(j,p)=>ring(.83+.65*rnd()**2,980+790*rnd(),p));break
case 8:
times(5,(j,p)=>{wind(.08+j*.085,.11,3700,620,.34,p);bell(.13+j*.085,420+j*100,.089,p,.13)});bend(.28,.75,218,1024,.067,0,2);hit(1.04,142);ring(1.04,807,0);break
case 9:
times(19,(j,p)=>wind(.34+j*.054,.082,1610,220,.36,p*.45));[659,988,1318,1108,880].forEach((f,j)=>{bend(.36+.22*j,.11,f,f*1.22,.098,j*.31-.67,1);string(.38+.22*j,f/2,.32,j*.31-.67,.6)});break
case 10:
times(3,(j,p)=>{let a=.38+j*.4;string(a,146.83*2**(j*.5),.79,j*.6-.6,.72);wind(a,.18,4420,360,.31,p);bell(a+.07,880+j*220,.113,p,.58)});break
case 11:
wind(.14,.33,180,3900,.36,-.64);times(3,j=>{let a=.44+j*.3;hit(a,178-j*27,j*.69-.69);times(9,(k,p)=>wind(a+k*.013,.034,4400,423,.44,p));bend(a,.42,990-j*175,360,.085,j*.6-.6)});break
case 12:
times(12,(j,p)=>{let a=.17+j*.09;bell(a,381+j*26,.14,p,.12,[1,2.65]);wind(a,.067,3800,540,.31,p)});bend(.22,1.06,96,336,.15,0,2);hit(1.3,163);ring(1.3,494,0);break
case 13:
hit(.1,216,-.6);wind(.19,1.06,420,2000,.36,x=>x-.54);ring(1.21,425,.42);times(21,j=>wind(1.22+j*.014,.071,4600,680,.29,.4));bend(1.71,.24,198,62,.49,.51);break
case 14:
times(5,(j,p)=>{let a=.11+j*.16;times(4,k=>wind(a+k*.03,.055,4420,1340,.37,p));bend(a+.11,.16,244+j*37,64,.34,p);string(a+.51,[196,247,294,392,494][j],.3,p,.44)});break
case 15:
times(73,(j,p)=>wind(.01+j*.017,.028,2700+rnd()*1200,430,.26,C(j*.084)*.65));times(2,(j,p)=>{bend(.94+j*.27,.23,236,72,.46,p);bell(1.03+j*.27,392+j*195,.123,p,.35)});break
case 16:
times(4,(j,p)=>{wind(.09+j*.31,.41,3080,280,.53,x=>x*.45+j*.4-.8);string(.46+j*.236,[330,392,494,660][j],.38,p,.62)});wind(.47,1.27,234,2460,.31,x=>x-.5);break
case 17:
times(5,j=>{let a=.36+j*.22;times(9,k=>wind(a+k*.019,.034,4380,750,.24,j*.32-.64));bell(a+.13,[330,440,554,660,880][j],.13,j*.32-.64,.48,[1,2.71,4.14])});break
case 18:
[392,523,659,784,988,880,784].forEach((f,j)=>{let a=.2+j*.168;string(a,f,.53,j*.19-.56,.75);bell(a+.018,f*2,.078,.4-j*.15,.61,[1,2.71])});break
case 19:
[392,494,587,554].forEach((f,j)=>{let a=.69+j*.24;string(a,f,.79,j*.31-.5,.51);bend(a,.24,f,j===3?355:f,.1,.31)});wind(1.47,.19,3200,300,.4,.5);break
case 20:
[329.63,440,554,659,880].forEach((f,j)=>{let a=.08+j*.385;string(a,f,.61,j*.34-.71,.45);bend(a,.105,f*.57,f*1.6,.2,j*.34-.71);spray(a,.09,8,j*.32-.64)});break
case 21:
times(4,(j,p)=>{let f=[293.66,369.99,440,587.33][j];string(.32+j*.24,f,.5,p,.97);string(.38+j*.24,f*2,.28,-p,.87);bend(.44+j*.24,.64,f*.97,f,.071,p,1)});break
case 22:
[440,554,659,880,659,554,440,392,330,392,440,554].forEach((f,j)=>{string(.05+j*.136,f,.44,C(j*.81)*.75,.49);wind(.06+j*.136,.089,2510,590,.17,0)});break
case 23:
times(4,(j,p)=>{bell(.17+j*.153,290+j*34,.18,p,.24,[1,1.48,2.44]);wind(.17+j*.153,.09,2800,430,.27,p)});wind(.84,.49,460,2650,.58,.4);ring(1.34,523,.3);brass(1.34,261,.56,-.2);break
case 24:
times(6,(j,p)=>{let a=.11+j*.285;bell(a,225,.3,p,.22,[1,1.85,3.1]);bell(a+.093,339,.24,-p,.17,[1,2.26]);wind(a,.12,2250,320,.24,p)});break
case 25:
wind(.03,1.92,278,1320,.31,x=>x-.5);times(4,(j,p)=>{spray(.14+j*.42,.22,11,p);brass(.22+j*.33,[196,294,247,392][j],.43,p);string(.24+j*.33,196,.29,p,.38)});break
case 26:
times(2,(j,p)=>{wind(.37+j*.12,.58,280,3360,.55,p);bell(1+j*.063,242+j*102,.43,p,.29,[1,1.72,3.52]);brass(1.13+j*.18,220+j*110,.63,p)});break
case 27:
times(9,(j,p)=>{let a=.05+j*.045;bell(a,320+j*32,.19,p,.14,[1,2.4]);bell(1.05+j*.068,354-j*24,.29,p,.26,[1,1.77,3.6]);wind(1.07+j*.068,.1,2040,440,.35,p)});hit(1.1,198);break
}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function custom(i,ac){if(i===-1)return ballad(21,ac);
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=84265+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
const seq=(n,t,d,fn)=>times(n,j=>fn(t+j*d,j,(j/(n-1)-.5)*1.22))
function voice(t,f,d,p,v=.12){layer(t,d,p,(x,y)=>v*S(Math.PI*y)**.6*(S(tau*f*x+.24*S(34*x)+.13*S(2*tau*f*x))+.19*S(3*tau*f*x)))}
function wood(t,p,f){bell(t,f,.25,p,.23,[1,1.84,3.22]);wind(t,.05,3960,515,.42,p)}
function flakes(t,p){times(18,()=>{let b=t+.51*rnd()**2;bell(b,1070+1380*rnd()**2,.073,p+.43*rnd(),.22,[1,1.45,3.1])})}
const ratchet=(n,a,d,f)=>seq(n,a,d,(x,j,p)=>{wood(x,p,f+j%2*140);wind(x,.042,6400,830,.3,p)}),roll=(x,p,f)=>{wood(x,p,f);wood(x+.047,p,f*1.24);bend(x,.18,147,49,.24,p)},harp=(x,d,notes)=>seq(notes.length,x,d,(a,j,p)=>{string(a,notes[j],.51,p,.65);bell(a+.012,notes[j]*2,.11,p,.49)})
const sweep=(a,d,p)=>wind(a,d,196,3600,.71,p),chime=(a,f,p)=>bell(a,f,.17,p,.62,[1,2.02,4.03])
const chirr=(a,f,p)=>{bend(a,.08,f,1.61*f,.094,p,2);bend(a+.08,.106,1.61*f,.87*f,.073,p,2)}
if(i<5){
 wind(.03,1.64,329+i*92,1812,.93,x=>S(16*x+i));bend(.18,1.13,197+i*43,34,.22,0)
 seq(22,.2,.054,(a,j,p)=>bend(a,.072,271+j*20,640+j*52,.04,p))
 if(i===1)seq(5,.72,.101,(a,j,p)=>wood(a,p,200+j*39))
 hit(1.22,76+i*12);wind(1.23,.61,3181,125,.86,0)
}else if(i<10){
 seq(3,.06,.404,(a,j,p)=>{let f=[681,915,1130,529,776][i-5]*(1+.25*j)
 wind(a,.52,414,5240,.71,x=>(j===1?-1:1)*(x*2-1))
 bend(a+.29,.163,f*2.6,f*.62,.084,p)
 seq(3,a+.404,.045,(x,l,h)=>bell(x,f*(2+l*.18),.044/(l+1),-p,.25));bell(a+.387,f,.15,p,.52,[1,2.74,4.31])
 if(i===7)seq(4,a+.36,.025,(x,n,h)=>chime(x,1700+n*250,h))})
 if(i===9)hit(1.28,125)

}else if(i<15){
 const k=i-10,crack=[.64,.56,.58,.66,.54][k]
 function song(a,f,p){
 bend(a,.064,f,1.43*f,.098,p,2)
 bend(a+.063,.067,1.43*f,1.22*f,.087,p,2)
 bend(a+.147,.068,1.2*f,1.51*f,.079,p,2)
 bend(a+.215,.082,1.51*f,.91*f,.072,p,2)
 wind(a,.17,2760,1208,.11,p)
 }
 if(k===3)chirr(.19,841,0)
 seq(4,crack-.16,.046,(a,j,p)=>wood(a,p,371+j*68))
 wind(crack,.21,5641,201,.7,0);hit(crack,155)
 const calls=[[.49,.63,.76],[.61,.46,.76],[.56,.61,.56],[.49,.68,.68],[.435,.59,.69]][k]
 calls.forEach((a,j)=>song(2*a,[1190,849,1415][j]*(1+k*.036),(j-1)*.73))
 if(k===4){chirr(1.56,1682,-.34);chirr(1.63,1304,.39)}
}else if(i<20){
 wind(.03,1.91,82,590,.77,x=>2*x-1)
 seq(4,.08,.16,(a,j,p)=>wind(a,.89,1750+j*393,192,.41,x=>2*x-1))
 let f=[196,175,220,165,196][i-15];brass(.24,f,1.19,0)
 if(i!==17)seq(8,.22,.081,(a,j,p)=>bell(a,f*(2+j*.5),.06,p,.37))
 if(i===17||i===19)string(.7,f*1.5,.71,.42,1.04)
}else{
 wind(.03,1.91,177,1312,.67,x=>2*x-1);wind(.89,.99,2154,128,.72,.19)
 let f=[247,294,330,262,247][i-20]
 string(.16,f,.7,-.28,.97);chime(i===22?.88:.672,2*f,0);chime(1.07,3*f,.32);bell(1.27,1.5*f,.19,-.2,.65,[1,2,3])
}

if(i===17){wind(1.51,1.5,340,1480,.46,x=>x-.5);wind(1.91,.92,1700,340,.33,.3)}else if(i===20){wind(1.42,1.52,930,270,.46,.23);bell(1.84,659,.13,.32,1);bell(2.14,988,.092,-.26,.86)};let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

src["bh16"]={custom,soundIndex:5,draw(c,t){ctx=c;try{draw(5,t)}finally{ctx=null}}};
src["bh21"]={custom,soundIndex:17,draw(c,t){ctx=c;try{draw(17,t)}finally{ctx=null}}};
src["bh22"]={custom,soundIndex:20,draw(c,t){ctx=c;try{draw(20,t)}finally{ctx=null}}};
})();

// SixtySeven
;(()=>{let ctx,variant=0;
function draw(i,t,old=false){ let take=i;i=i?4:13;
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13

c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(1.367,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
const frost='#a4efff', dusk='#635398', sand='#f1bd65',sea='#438eb0'
function band(fn,h,l=0,b=1){let d=new Path2D();for(let i=0;i<=50;i++){let [x,y]=fn(i/50);i?d.lineTo(x,y):d.moveTo(x,y)}for(let i=50;i>=0;i--){let [x,y]=fn(i/50,true);d.lineTo(x,y)}d.closePath();path(d,h,l,b)}
function blades(){
 let shades=['#80cfff','#be97ff',frost]
 N(3,j=>{
 let a=.026+j*.202,p=fly(a,.402),dir=j===1?-1:1
 if(!p||p===1)return
 function pose(f){let g=f*f*(3-2*f),b=(g-.5)*P
 let x=dir*199*S(b),y=104*S(2*b),r=dir*(5.1*g-2.7)
 if(k===1)y*=dir
 if(k===2){x*=.94;y=y*.78+(j-1)*35}
 if(k===3){r+=.29*S(b*2);y*=.8}
 if(k===4){x*=1.09;y*=j===1?1:-1}
 return [x,y,r]}
 let point=(f,l)=>{let [x,y,r]=pose(f);return [x+l*S(r),y-l*C(r)]}
 fade(S(P*p)**.6,()=>{
 for(let h of [0,1,2])band((f,inside)=>point(Math.max(0,p-(1-f)*(.31-h*.066)),(inside?149-(108-26*h)*f:150-h*3)),[shades[j]+'17',shades[j]+'29',shades[j]+'37'][h])
 
 trace(f=>point(Math.max(0,p-(1-f)*.31),150),ice,1.65)
 function echoBlade(time){let [x,y,r]=pose(time)
 A(x,y,r,1,()=>{
 c.shadowBlur=14;c.shadowColor=shades[j]
 path('M0 -151L-11 -104L-7 48L0 57L7 48L11 -104Z',shades[j]+'23',shades[j],2.4)
 path('M0 -151L-11 -104L-7 48L0 57Z','#ffffff28')
 line('M0 -128V48',ice,1.4);line('M-32 57Q0 40 32 57M0 55V97',shades[j],4)
 O(0,100,5,ink,ice);O(0,51,5,shades[j],ice)
 })
 }
 const repeats=[3,4,2,3,5][k]
 for(let m=repeats;m>0;m--){
 let lag=[.061,.042,.115,.075,.048][k]*m,behind=p-lag
 if(behind>0)fade((1-m/(repeats+1))*.58*S(P*behind),()=>{
 if(k===3){c.globalCompositeOperation='lighter';c.translate(0,m*7*dir)}
 if(k===1)c.translate(0,-m*7)
 echoBlade(behind)
 })
 }
 echoBlade(p)
 N(10,n=>{let g=Math.max(0,p-.015*n),[sx,sy]=point(g,145-n*3);fade(1-n/10,()=>line('M'+sx+' '+sy+'l'+(dir*(6+n))+' '+(n-4),ice,1.7))})
 if(k===3)N(7,(n,b)=>{let [sx,sy]=point(Math.max(0,p-n*.023),122+S(n*12)*46);spark(sx,sy,.89,iv)})
 });burst(a+.209,...point(.52,63),shades[j],7)
 })
}

function flock(){
 const ease=x=>1-(1-cl(x))**3,colors=[rose,gold,sky,iv,red]
function line(p,c=gold,w=1.8,fill=false){
 ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=w;ctx.strokeStyle=c;if(fill){ctx.fillStyle=c;ctx.fill()}else ctx.stroke()
}
function oval(x,y,w,h,c,fill=false,r=0){ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,T);ctx.lineWidth=1.8;ctx.strokeStyle=c;ctx.fillStyle=c;fill?ctx.fill():ctx.stroke()}
function local(x,y,r,s,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);fn();ctx.restore()}
function burst(x,y,q,c,n=18,R=70){
 if(q<=0||q>=1)return;
 ctx.save();ctx.globalAlpha*=1-q*q;for(let i=0;i<n;i++)local(x,y,i*2.4,1,()=>{const d=R*(.4+i%7*.1)*ease(q);line([[d*q,0],[d,0]],i%2?c:gold,i%3?1.6:3)});ctx.restore()
}
function bird(x,y,r,size,c,t,dir=1,peck=0,sing=0){
 local(x,y,r,size,()=>{
 ctx.scale(dir,1);ctx.shadowColor=c;ctx.shadowBlur=5;
 const flap=S(t*T*5);
 line([[-20,9],[-66,27],[-32,22],[-14,18]],sky,2);
 oval(0,3,31,24,'#211a30',true);oval(0,3,31,24,c);oval(0,3,30,23,"#c9334344",true);
 local(-3,4,-.32+flap*.65,1,()=>{
 ctx.beginPath();ctx.moveTo(6,3);ctx.quadraticCurveTo(-4,-27,-44,-22);ctx.quadraticCurveTo(-32,11,6,3);ctx.fillStyle='#211a30';ctx.fill();ctx.strokeStyle=c;ctx.stroke();
 line([[-34,-15],[-23,-8],[-12,-6]],c,1.3)});
 local(19+peck*7,-13+peck*9,peck*.56,1,()=>{
 oval(0,0,21,21,'#211a30',true);oval(0,0,21,21,c);
 line([[-14,-16],[-22,-28],[-8,-20],[-11,-30],[1,-21]],c);
 oval(7,-4,2.7,4,'#fff6d9',true);oval(-5,5,4,2.6,'#ffad98',true);
 line([[18,-5],[28,-2],[32,4-6*sing],[18,3]],gold,2,true)
 line([[18,3+sing*2],[29,4+sing*5],[19,10+sing*2]],gold,2,true)});
 for(const k of [-7,6])line([[k,26],[k,31],[k+6,30]],gold,1.8)
 })
}
function feather(x,y,r,size,c){local(x,y,r,size,()=>{ctx.beginPath();ctx.moveTo(0,23);ctx.quadraticCurveTo(-22,-5,3,-34);ctx.quadraticCurveTo(18,-2,0,23);ctx.strokeStyle=c;ctx.stroke();line([[0,31],[0,-21]],c,1.4);for(let j=0;j<3;j++)line([[0,j*8-5],[8,j*8-14]],c,1)})}
 const open=[.32,.28,.29,.33,.27][k],split=e(open,.34),arrival=out(.01,.21)
 function call(x,y,dir,a,size,h){
 let m=fly(a,.17)
 if(!m||m===1)return
 local(x,y,-dir*.29,size,()=>{
 ctx.scale(dir,1)
 for(let i=0;i<3;i++){let z=cl(m*1.4-i*.17)
 if(z>0&&z<1)fade(S(P*z),()=>{
 ctx.beginPath();ctx.arc(0,0,8+z*47,-.66,.66)
 ctx.strokeStyle=h;ctx.lineWidth=3*(1-z)+1;ctx.stroke()})}})
 }
 function shell(x,y,s,a){
 let g=e(a,.32)
 pair(d=>local(x*d+g*211*s,y+96*g*g+233*(arrival-1),g*1.58+(1-g)*.05*S(t*73),arrival*s,()=>{
 let edge=Array.from({length:11},(_,n)=>[n%2?10:0,-90+18*n])
 for(let n=0;n<=40;n++){let r=n*P/40;edge.push([70*S(r)*(1+.15*C(r)),90*C(r)])}
 line(edge,'#282134',1,true);line(edge,gold,2.6)
 N(3,j=>oval(29+12*j,j*27-36,5,8,rose))}))
 burst(x,y,(t-a)*3.5,gold,23,132*s)
 }
 function crest(x,y,s){
 A(x,y,0,s,()=>{
 pair(()=>{path('M0 -2L75 -29L63 -12L26 0L59 -7L50 6L20 11L44 10L32 21L4 15Z',G(iv,gold,'#985526'),ink,2)})
 path('M-17 -14H17V9L0 29L-17 9Z','#7b2438',brass,3);path('M-10 -4L0 2L10 -4L0 13Z',iv)
 })}
 function pennant(x,y,s,r){
 A(x,y,r,s,()=>{
 path('M-42 -84H42V64L0 92L-42 64Z',G('#a5343c','#481629'),gold,3)
 path('M-32 -76H32V58L0 78L-32 58Z',null,brass,1.5)
 path('M-54 -90H54V-83H-54Z',gold);crest(0,-23,.52)
 for(let h of [6,22])path('M-20 '+h+'l20 9l20 -9v7l-20 10l-20 -10Z',gold)
 })}
 let l=out(open,.32)
 if(k===0)pair(()=>pennant(242+198*(1-l),-51,.94,-.09))
 if(k===1)pair(()=>pennant(120,-225+153*l,1.13,-.28+.12*w))
 if(k===2){row(7,(j,n)=>{let f=out(.075+n*.046,.24);A(j*78,224-116*f,0,.54*f,()=>{path('M-29 28H29L39 63H-39Z',ink,brass);O(0,0,29,ink,brass);O(-10,-2,4,iv);O(10,-2,4,iv);path("M-8 7H8L0 18Z",gold);path('M-33 -14L-42 -39H42L33 -14Z',wine,gold);crest(0,-26,.34)})})}
 if(k===3){crest(0,-38,3.49*l);pair(()=>pennant(old?262:251,old?-247+183*l:-375+359*l,old?.69:1.68,0))}
 if(k===4){pair(()=>{for(let h of [0,1,2])A(83+h*63,177-268*l+h*14,.44,.65,()=>path('M-23 -97H23V99L0 126L-23 99Z','#8c263aba',brass,2))})}
 shell(0,7,1,open)
 if(t<open)crest(0,4,.76*arrival)

 if(k===3){let h=kick(.095,.16);call(0,-18,1,.095,1.05,gold);call(0,-18,-1,.095,1.05,gold)}
 let times=[[.49,.63,.76],[.61,.46,.76],[.56,.61,.56],[.49,.68,.68],[.435,.59,.69]][k]
 const singer=(j,n)=>{
 let a=t<.86?times[n]:[1.02,1.21,1.02][n],l=out(open+(j?(.06+k*.008):0),.24),h=kick(a,.107),dir=j?-j:(k===1?-1:1)
 let x=j*166*l,y=56-(j?41:122)*l+7*S(t*19+n)
 if(k===1)y-=11*l
 if(k===2){x=j*153*l;y+=21*l-32*kick(a,.14)}
 if(k===3){x=j*200*l;y-=17*l}
 if(k===4){x+=j*85*e(.7,.28);y-=j?119*e(.69,.31):0}
 let s=l*(j?1.04+.07*h:1.56+.11*h)
 bird(x,y,-dir*(.11+.22*h),s,[sky,rose,gold][n],t+n*.08,dir,0,h)
 A(x,y,0,s,()=>{c.scale(dir,1);A(19,-30-3*h,-.12-.12*h,1,()=>{
 path('M-20 0L-27 -14L-18 -20H22L25 -5L35 0L16 4Z',G('#2a3647','#0a1023'),gold,1.7)
 lineCap66()
 function lineCap66(){path('M-18 -6H24V-3H-18Z',gold);path('M-5 -15L1 -12L7 -15L1 -8Z',iv)}
 });path('M-12 14L-2 19L8 14L-2 25Z',gold)})
 call(x+dir*47*s,y-21*s,dir,a,s*.82,n===1?gold:colors[n])
 }
 singer(0,1);singer(-1,0);singer(1,2)
 if(k===4)pair(d=>bird(331-210*e(.63,.3),103-37*q,-.16,.69,mint,t,-1))
}
function med(x,y,s,r=0){A(x,y,r,s,()=>{
 O(0,0,70,G('#af4046','#601729'),ink,6);O(0,0,60,null,gold,3)
 pair(()=>{for(let n=0;n<6;n++)A(21+20*S(n*.52),38-14*n,n*.2,.89,()=>path('M0 0Q-4 -15 14 -18Q14 -1 0 0',gold))})
 path('M0 -38L10 -11L27 -6L9 5L0 34L-8 7L-27 -5L-10 -11Z',metal(),iv)
})}
function tile(x,y,r,s,h){A(x,y,r,s,()=>{path('M-55 -78H55V78H-55Z',G(h,ink),iv,3);path('M-46 -68H46V68H-46Z',null,gold)})}
function whirl(){
 let variant=old?0:take
 let p=e(.04,.53),fall=e(.6,.32),scale=u*(1-.84*fall)
 let x=305*(1-p)-210*fall,y=0,tilt=.18-fall*.34,spin=13*t+3*p
 if(variant===1){x*=1.14;y=52*S(T*p);tilt-=.23*S(T*p)}
 if(variant===2){x=-295*(1-p)+261*fall;y=60-102*p+81*fall;spin*=-1;tilt=-.29+.56*p}
 if(variant===3){x=300*(1-p)-150*fall;tilt=.45-.86*q;spin+=4*e(.43,.22)}
 if(variant===4){x=270*(1-p)-247*fall;y=-75*(1-p)+96*fall;scale*=1+.21*kick(.42,.3);spin+=5*fall}
 if(variant===5){x=315*(1-p)+280*fall;spin-=13*e(.46,.44);tilt=.13+.22*w}
 A(x,y,tilt,scale,()=>{
 c.scale(1,[.56,.72,.54,.65,.46][k])
 glow(0,0,247,sea);O(0,0,66+24*w,'#060d21')
 N([5,5,4,3,6,5][variant],(j,a)=>{
 let pos=(f,b)=>{
 let z=a+(k===1?-1:1)*(spin+f*(k===3?8:4.6)),r=37+240*f**1.35-(b?54*S(P*f):0)
 return [r*C(z),r*S(z)+(k===2?151*(1-f):0)]}
 band(pos,j%2?'#2468a8af':'#46c3c093')
 trace(pos,ice,3)
 N(17,n=>{let f=1-((n*.057+1.6*t)%1),[x,y]=pos(f);O(x+8*S(n),y+6*C(n),1+n%4,'#afffffaf')})
 })
 })
 N(k===1?5:3,(j,a)=>{
 let l=fly(.01+j*.055,.58),r=372*(1-l*l),z=a+(variant===2?-1:1)*l*6+(variant===5?-5*e(.46,.3):0)
 A(r*C(z)+(variant?x*l:0),r*.49*S(z)+(variant?y*l:0),z*1.6,1.02*(1-l**3),()=>{
 path('M-37 -51H37V51H-37Z',G(blue,ink),gold,3);line('M-29 -42H29V42H-29Z',iv);path('M0 -21L15 0L0 21L-15 0Z',gold)})
 })
 burst(.61,x,y,ice,23)
}
if(take)whirl();else flock();c.restore()}
function ballad(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=179+(i<3?3:i<8?1:i+27),rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
switch(i){case 0:case 1:case 2: times(19,(j,p)=>{let t=.052+j*.09;wind(t,.14,2560,230,.37,p);string(t,112+j*12,.31,p,.28)});break
case 3:case 4:case 5:case 6:case 7: wind(.01,.8,230,2640,.41,0);hit(.82,225);times(31,(j,p)=>ring(.83+.65*rnd()**2,980+790*rnd(),p));break
case 8:
times(5,(j,p)=>{wind(.08+j*.085,.11,3700,620,.34,p);bell(.13+j*.085,420+j*100,.089,p,.13)});bend(.28,.75,218,1024,.067,0,2);hit(1.04,142);ring(1.04,807,0);break
case 9:
times(19,(j,p)=>wind(.34+j*.054,.082,1610,220,.36,p*.45));[659,988,1318,1108,880].forEach((f,j)=>{bend(.36+.22*j,.11,f,f*1.22,.098,j*.31-.67,1);string(.38+.22*j,f/2,.32,j*.31-.67,.6)});break
case 10:
times(3,(j,p)=>{let a=.38+j*.4;string(a,146.83*2**(j*.5),.79,j*.6-.6,.72);wind(a,.18,4420,360,.31,p);bell(a+.07,880+j*220,.113,p,.58)});break
case 11:
wind(.14,.33,180,3900,.36,-.64);times(3,j=>{let a=.44+j*.3;hit(a,178-j*27,j*.69-.69);times(9,(k,p)=>wind(a+k*.013,.034,4400,423,.44,p));bend(a,.42,990-j*175,360,.085,j*.6-.6)});break
case 12:
times(12,(j,p)=>{let a=.17+j*.09;bell(a,381+j*26,.14,p,.12,[1,2.65]);wind(a,.067,3800,540,.31,p)});bend(.22,1.06,96,336,.15,0,2);hit(1.3,163);ring(1.3,494,0);break
case 13:
hit(.1,216,-.6);wind(.19,1.06,420,2000,.36,x=>x-.54);ring(1.21,425,.42);times(21,j=>wind(1.22+j*.014,.071,4600,680,.29,.4));bend(1.71,.24,198,62,.49,.51);break
case 14:
times(5,(j,p)=>{let a=.11+j*.16;times(4,k=>wind(a+k*.03,.055,4420,1340,.37,p));bend(a+.11,.16,244+j*37,64,.34,p);string(a+.51,[196,247,294,392,494][j],.3,p,.44)});break
case 15:
times(73,(j,p)=>wind(.01+j*.017,.028,2700+rnd()*1200,430,.26,C(j*.084)*.65));times(2,(j,p)=>{bend(.94+j*.27,.23,236,72,.46,p);bell(1.03+j*.27,392+j*195,.123,p,.35)});break
case 16:
times(4,(j,p)=>{wind(.09+j*.31,.41,3080,280,.53,x=>x*.45+j*.4-.8);string(.46+j*.236,[330,392,494,660][j],.38,p,.62)});wind(.47,1.27,234,2460,.31,x=>x-.5);break
case 17:
times(5,j=>{let a=.36+j*.22;times(9,k=>wind(a+k*.019,.034,4380,750,.24,j*.32-.64));bell(a+.13,[330,440,554,660,880][j],.13,j*.32-.64,.48,[1,2.71,4.14])});break
case 18:
[392,523,659,784,988,880,784].forEach((f,j)=>{let a=.2+j*.168;string(a,f,.53,j*.19-.56,.75);bell(a+.018,f*2,.078,.4-j*.15,.61,[1,2.71])});break
case 19:
[392,494,587,554].forEach((f,j)=>{let a=.69+j*.24;string(a,f,.79,j*.31-.5,.51);bend(a,.24,f,j===3?355:f,.1,.31)});wind(1.47,.19,3200,300,.4,.5);break
case 20:
[329.63,440,554,659,880].forEach((f,j)=>{let a=.08+j*.385;string(a,f,.61,j*.34-.71,.45);bend(a,.105,f*.57,f*1.6,.2,j*.34-.71);spray(a,.09,8,j*.32-.64)});break
case 21:
times(4,(j,p)=>{let f=[293.66,369.99,440,587.33][j];string(.32+j*.24,f,.5,p,.97);string(.38+j*.24,f*2,.28,-p,.87);bend(.44+j*.24,.64,f*.97,f,.071,p,1)});break
case 22:
[440,554,659,880,659,554,440,392,330,392,440,554].forEach((f,j)=>{string(.05+j*.136,f,.44,C(j*.81)*.75,.49);wind(.06+j*.136,.089,2510,590,.17,0)});break
case 23:
times(4,(j,p)=>{bell(.17+j*.153,290+j*34,.18,p,.24,[1,1.48,2.44]);wind(.17+j*.153,.09,2800,430,.27,p)});wind(.84,.49,460,2650,.58,.4);ring(1.34,523,.3);brass(1.34,261,.56,-.2);break
case 24:
times(6,(j,p)=>{let a=.11+j*.285;bell(a,225,.3,p,.22,[1,1.85,3.1]);bell(a+.093,339,.24,-p,.17,[1,2.26]);wind(a,.12,2250,320,.24,p)});break
case 25:
wind(.03,1.92,278,1320,.31,x=>x-.5);times(4,(j,p)=>{spray(.14+j*.42,.22,11,p);brass(.22+j*.33,[196,294,247,392][j],.43,p);string(.24+j*.33,196,.29,p,.38)});break
case 26:
times(2,(j,p)=>{wind(.37+j*.12,.58,280,3360,.55,p);bell(1+j*.063,242+j*102,.43,p,.29,[1,1.72,3.52]);brass(1.13+j*.18,220+j*110,.63,p)});break
case 27:
times(9,(j,p)=>{let a=.05+j*.045;bell(a,320+j*32,.19,p,.14,[1,2.4]);bell(1.05+j*.068,354-j*24,.29,p,.26,[1,1.77,3.6]);wind(1.07+j*.068,.1,2040,440,.35,p)});hit(1.1,198);break
}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function custom(i,ac){if(i===-1)return ballad(21,ac);
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=84265+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
const seq=(n,t,d,fn)=>times(n,j=>fn(t+j*d,j,(j/(n-1)-.5)*1.22))
function voice(t,f,d,p,v=.12){layer(t,d,p,(x,y)=>v*S(Math.PI*y)**.6*(S(tau*f*x+.24*S(34*x)+.13*S(2*tau*f*x))+.19*S(3*tau*f*x)))}
function wood(t,p,f){bell(t,f,.25,p,.23,[1,1.84,3.22]);wind(t,.05,3960,515,.42,p)}
function flakes(t,p){times(18,()=>{let b=t+.51*rnd()**2;bell(b,1070+1380*rnd()**2,.073,p+.43*rnd(),.22,[1,1.45,3.1])})}
const ratchet=(n,a,d,f)=>seq(n,a,d,(x,j,p)=>{wood(x,p,f+j%2*140);wind(x,.042,6400,830,.3,p)}),roll=(x,p,f)=>{wood(x,p,f);wood(x+.047,p,f*1.24);bend(x,.18,147,49,.24,p)},harp=(x,d,notes)=>seq(notes.length,x,d,(a,j,p)=>{string(a,notes[j],.51,p,.65);bell(a+.012,notes[j]*2,.11,p,.49)})
const sweep=(a,d,p)=>wind(a,d,196,3600,.71,p),chime=(a,f,p)=>bell(a,f,.17,p,.62,[1,2.02,4.03])
const chirr=(a,f,p)=>{bend(a,.08,f,1.61*f,.094,p,2);bend(a+.08,.106,1.61*f,.87*f,.073,p,2)}
if(i<5){
 wind(.03,1.64,329+i*92,1812,.93,x=>S(16*x+i));bend(.18,1.13,197+i*43,34,.22,0)
 seq(22,.2,.054,(a,j,p)=>bend(a,.072,271+j*20,640+j*52,.04,p))
 if(i===1)seq(5,.72,.101,(a,j,p)=>wood(a,p,200+j*39))
 hit(1.22,76+i*12);wind(1.23,.61,3181,125,.86,0)
}else if(i<15){
 const k=i-10,crack=[.64,.56,.58,.66,.54][k]
 function song(a,f,p){
 bend(a,.064,f,1.43*f,.098,p,2)
 bend(a+.063,.067,1.43*f,1.22*f,.087,p,2)
 bend(a+.147,.068,1.2*f,1.51*f,.079,p,2)
 bend(a+.215,.082,1.51*f,.91*f,.072,p,2)
 wind(a,.17,2760,1208,.11,p)
 }
 if(k===3)chirr(.19,841,0)
 seq(4,crack-.16,.046,(a,j,p)=>wood(a,p,371+j*68))
 wind(crack,.21,5641,201,.7,0);hit(crack,155)
 const calls=[[.49,.63,.76],[.61,.46,.76],[.56,.61,.56],[.49,.68,.68],[.435,.59,.69]][k]
 calls.forEach((a,j)=>song(2*a,[1190,849,1415][j]*(1+k*.036),(j-1)*.73))
 song(2.04,1050,-.51);song(2.04,1360,.51);song(2.42,852,0);if(k===4){chirr(1.56,1682,-.34);chirr(1.63,1304,.39)}
 seq(4,.08,.118,(a,n,p)=>{hit(a,133,p);wood(a+.065,p,272)})
 brass(.85,[147,196,165,247,220][k],.44,0)
}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

src["bh20"]={custom,soundIndex:13,draw(c,t){ctx=c;try{draw(0,t)}finally{ctx=null}}};
})();

// SeventyFive
;(()=>{let ctx,variant=0;
function draw(i,t){
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13

c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(1.367,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
const frost='#a4efff', dusk='#635398', sand='#f1bd65',sea='#438eb0'
function band(fn,h,l=0,b=1){let d=new Path2D();for(let i=0;i<=50;i++){let [x,y]=fn(i/50);i?d.lineTo(x,y):d.moveTo(x,y)}for(let i=50;i>=0;i--){let [x,y]=fn(i/50,true);d.lineTo(x,y)}d.closePath();path(d,h,l,b)}
function stamp(x,y,r,s){
 A(x,y,r,s,()=>{path('M-28 -66Q-38 -39 -19 -12L-54 6V24H54V6L19 -12Q38 -39 28 -66Z',G(ice,blue,ink),ice,3);oval(0,-65,28,9,ice,sky);line('M-52 10H52',ice,3);line('M-18 -42L-13 -22',sky,4)})
}
const g=Math.floor(i/5),p=jet(.04,.38),exit=e(.83,.17),at=[.34,.52,.38,.47,.55,.53,.42,.51,.56,.48,.52,.49,.36,.61,.46,.64,.48,.55,.68,.45,.53,.48,.47,.56,.62][i],hit=kick(at,.16),b=jet(at,.42)
function sparks(x,y,a,h,n=24){let m=fly(a,.39);if(m<=0||m>=1)return;N(n,(j,r)=>{let d=(105+146*S(j*23)**2)*jet(a,.38);A(x+d*C(r),y+d*S(r)*.69+68*m*m,r,(1-m)*(.6+j%3*.39),()=>path('M-19 0L1 -2L13 0L1 2Z',j%3?h:iv))})}
function card(x,y,r,s,h=sky){A(x,y,r,s,()=>{path('M-39 -55H39V55H-39Z',G('#233952',ink),h,3);line('M-32 -47H32V47H-32Z',h,1.4);path('M0 -24L19 0L0 24L-19 0Z',h)})}
function emblem(size,spin,leaf,grid){
 A(0,0,0,size,()=>{
 O(0,0,103,'#0b274cc9',ice,3)
 A(0,0,spin,1,()=>{
 N(3,n=>O(0,0,25*(n+1)*grid,null,ice,1.7))
 N(8,(n,r)=>A(0,0,r,grid,()=>line('M0 0V-102',ice,1.9)))
 fade(grid,()=>{path('M-79 -33L-56 -69L-26 -72L-8 -47L-27 -21L-42 -19L-37 7L-51 -4L-65 -28ZM-37 2L-6 16L-19 39L-16 68L-33 52L-46 21ZM5 -40L45 -75L80 -40L65 -13L48 -15L41 6L25 -22L16 -9L34 18L14 54L-3 30L-9 0L12 -9Z M50 47L74 33L70 61L54 63Z','#d7f5ffbf')})
 })
 pair(()=>{trace(m=>[144*S(m*2.49-.12),142*C(m*2.49-.12)],ice,3,leaf)
 N(12,j=>{let r=.08+j*.189;A(144*S(r),142*C(r),-r,cl(leaf*15-j),()=>path('M0 0Q8 25 35 22Q24 2 0 0Q5 -23 28 -21Q21 -4 0 0',ice))})})
 })
}
if(g===0){
 if(k===0){let l=jet(.06,.48);emblem(1.04*p,-1.6*(1-l),e(.23,.45),l);fade(1-l,()=>N(8,(j,r)=>A(0,0,r+l,1,()=>line('M0 104V230',sky,2))))}
 if(k===1){pair(()=>{let a=(e(.08,.46)+.95*e(.68,.66))*2.62;fade(1-b+.68*kick(.68,.66),()=>spark(144*S(a),142*C(a),1.9,ice))});emblem(pop(.11),.2*w+.46*e(.69,.66),e(.04,.54),e(.29,.21));sparks(0,0,at,sky)}
 if(k===2){let l=e(.16,.22);A(0,0,0,.71+.29*b,()=>{O(0,0,179,G('#385f91','#182c48'),ice,4);O(0,0,168,null,sky)});emblem(b,0,b,b);stamp(0,-266+233*l-258*b,-.29*(1-l),1.62);sparks(0,-6,at,ice)}
 if(k===3){let l=e(.05,.49);A(0,0,0,1,()=>{c.scale(1,.14+.86*l);emblem(1.08*p,-T*(1-l),e(.35,.39),p)});fade(1-b,()=>{let fn=m=>[219*C(T*m),68*S(T*m)];trace(fn,sky,2,l);spark(...fn(l),2,ice)})}
 if(k===4){N(4,j=>{let r=(j-1.5)*.45;A(236*S(r)*(1-b),74*(1-b),r*(1-b),u*.76*(1-b),()=>{path('M-61 -88H61V88H-61Z',G(blue,ink),ice,3);emblem(.3,0,1,1)})});emblem(1.07*jet(.52,.27),-.42*(1-b),b,b);stamp(0,-258+207*e(.23,.32)-247*b,0,u)}
}
function mallet(x,y,r,s){A(x,y,r,s,()=>{
 path('M-15 -148H15V-18H-15Z',G('#664535','#432638'),gold,3);N(5,n=>line('M-14 '+(-133+n*13)+'l28 6',gold,2))
 path('M-59 -37H59V18H-59Z',G('#876ba2','#2b213e'),lilac,4);line('M-48 -33V15M48 -33V15',gold,3);path('M0 -27L18 -9L0 8L-18 -9Z',gold)
})}
if(g===1){
 let m=fly(at,.38),split=1-(1-m)**3,pre=fly(at-.26,.26),f=pre**3,ang=[-.68,0,.71,-.44,-.76][k],turn=[.35,.62,.32,.12,.8][k]
 let x=[-211,0,225,-171,-308][k]*(1-f),y=-178*(1-f)
 A(0,13*hit,0,1.34*p*(1-.085*hit),()=>{
 pair(d=>A((64+16*k)*split,split*(-9+(k===2?d*26:0))+24*m*m,turn*split,1,()=>{
 let edge='M0 -103L83 -78L73 25L43 72L0 105L'+(d*8)+' 62L'+(-d*7)+' 30L'+(d*6)+' -3L'+(-d*5)+' -41Z'
 path(edge,G('#453659db','#201a33d9'),lilac,3);line('M12 -81L63 -65L55 19L29 59',gold,2)
 if(k===1||k===4)line('M22 -65L46 -57L39 2L25 23',lav,2)
 }))
 fade(1-split,()=>{path('M-30 -37L0 -56L30 -37L0 30Z',ink,gold,3);line('M0 -53V29',gold,2)})
 })
 if(k===3)fade(1-e(.26,.15),()=>mallet(167*(1-e(.05,.18))+204*e(.24,.19),-167+148*kick(.08,.31),.72,1))
 if(k===4)fade(kick(at-.23,.29),()=>N(3,j=>line('M-334 '+(-183+j*17)+'L-42 '+(-30+j*13),gold,3)))
 fade(1-e(at,.18),()=>mallet(x+73*b,y-92*b,ang+(1-f)*[.48,.18,-.75,.3,-.31][k],1.14))
 sparks(0,0,at,gold,35);glow(0,0,122*hit+.01,lilac)
 if(k===2)fade(hit,()=>line('M-178 -160L157 151',ice,5))
}
function rage(x,y,s,r,h,v){A(x,y,r,s,()=>{
 glow(0,0,148,h);O(0,0,107,'#281524ed',h,5)
 pair(()=>{line('M16 -21L77 -49M22 -9Q52 18 68 -22',h,6);path('M27 -12L54 -23Q53 1 27 -12',iv)})
 A(0,47,0,1,()=>{c.scale(1,1+.6*v);path('M-52 14L-28 -16H28L52 14Z',iv,h,3);row(5,j=>line('M'+j*12+' -14v26',wine,2))})
})}
if(g===2){
 let heat=['#ff6852','#ffaf61','#ff5643','#f58682','#ff8847'][k],rattle=beat75()*S(86*t)
 if(k===0)N(9,(j,r)=>A(0,0,r,1,()=>{let f=fly(.14+j*.031,.44);line('M0 -132v'+(-55*f),heat,5)}))
 if(k===1)N(7,j=>{let f=fly(.12+j*.064,.46);fade(S(P*f),()=>trace(m=>[(j-3)*42+13*S(8*m+22*t),64-207*f*m],heat,5))})
 if(k===2)row(7,(d,j)=>card(51*d+210*b*S(j*4),81+7*d*d-392*b,.13*d+b*d,.94*u,heat))
 if(k===3)pair(()=>fade(1-b,()=>rage(210*(1-q),0,p*.73,.26,heat,0)))
 if(k===4){let fn=m=>[126*C(m*5-3.8),126*S(m*5-3.8)];fade(1-b,()=>{trace(fn,heat,4,e(.02,.43));spark(...fn(e(.02,.43)),2,iv)})}
 rage(6*rattle,(k===2?211*(1-b):0)+7*rattle,(k===2?b:p)*(1+.29*hit+.06*rattle),.12*w,heat,hit)
 sparks(0,0,at,heat)
}
function beat75(){return kick(.08,.82)}
function cell(x,y,r,s,f,h){
 A(x,y,r,s,()=>{path('M-47 -98H-22V-115H22V-98H47V98H-47Z','#121e30ed',ice,4)
 N(5,j=>{let m=cl(5*f-j);path('M-35 '+(83-j*35)+'h'+(70*m)+'v-26h'+(-70*m)+'Z',j===4?iv:h)})
 if(f>=.995)glow(0,-83,68,h)})
}
if(g===3){
 let f=e(.09,.58),h=[mint,sky,jade,lav,teal][k]
 pair(d=>{let j=d===1?1:0,l=e(.09+j*.09,.48),x=[91+239*(1-p),104,136,93+118*(1-p),104][k]
 A(x,k===3?61*(1-q)*d:0,k===1?.22*(1-b):0,u,()=>cell(0,0,0,1,k===2?(j?b:1-b*.38):l,h))
 if(k===0||k===4)fade(f,()=>line('M176 51L206 -7H183L213 -62',h,6))
 })
 if(k===2){trace(m=>[-82+164*m,14*S(14*m+t*33)],h,3,b);spark(-82+164*b,0,2,iv)}
 else if(k===1)N(3,j=>{let m=fly(.11+j*.16,.43);fade(S(P*m),()=>line('M-32 '+(130-207*m)+'l32 -30l32 30',h,7))})
 else A(0,86-117*f-39*hit,0,f,()=>path('M0 -58L39 -6H15V53H-15V-6H-39Z',h,iv))
 if(k===4||k===3)sparks(0,0,at,h)
}
if(g===4){
 let l=e(.05,.58),h=[steel,iv,red]
 if(k===0||k===2){N(3,j=>{let fn=m=>[550*m-275,(k===2?(j-1)*33:0)+(47-29*q)*S(11*m+T*j/3+t*5)];trace(fn,ink,12,l);trace(fn,h[j],7,l);spark(...fn(l),1.4,h[j])})}
 if(k===1){pair(()=>trace(m=>[86-116*C(T*m),68*S(T*m)+17*C(T*m)],gold,7,l));pair(()=>card(269-77*p,-106+107*b,.27,u))}
 if(k===3){N(3,(j,r)=>{let a=r+.7*q;card(183*C(a)*(1-b),149*S(a)*(1-b),a,p,h[j])});card(0,0,0,2.38*b,gold);sparks(0,0,at,gold)}
 if(k===4)N(3,j=>{let m=pop(.08+j*.18);card((j-1)*167,231*(1-m)-42*kick(.31+j*.18,.31),.13*(j-1),1.52*m,h[j]);pulse(.28+j*.18,(j-1)*167,0,h[j])})
 if(k===0||k===2)pair(()=>card(330-136*p,k===2?-72*b:0,.14*w,1.31*u))
}
c.restore()}

function ballad(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=179+(i<3?3:i<8?1:i+27),rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
switch(i){case 0:case 1:case 2: times(19,(j,p)=>{let t=.052+j*.09;wind(t,.14,2560,230,.37,p);string(t,112+j*12,.31,p,.28)});break
case 3:case 4:case 5:case 6:case 7: wind(.01,.8,230,2640,.41,0);hit(.82,225);times(31,(j,p)=>ring(.83+.65*rnd()**2,980+790*rnd(),p));break
case 8:
times(5,(j,p)=>{wind(.08+j*.085,.11,3700,620,.34,p);bell(.13+j*.085,420+j*100,.089,p,.13)});bend(.28,.75,218,1024,.067,0,2);hit(1.04,142);ring(1.04,807,0);break
case 9:
times(19,(j,p)=>wind(.34+j*.054,.082,1610,220,.36,p*.45));[659,988,1318,1108,880].forEach((f,j)=>{bend(.36+.22*j,.11,f,f*1.22,.098,j*.31-.67,1);string(.38+.22*j,f/2,.32,j*.31-.67,.6)});break
case 10:
times(3,(j,p)=>{let a=.38+j*.4;string(a,146.83*2**(j*.5),.79,j*.6-.6,.72);wind(a,.18,4420,360,.31,p);bell(a+.07,880+j*220,.113,p,.58)});break
case 11:
wind(.14,.33,180,3900,.36,-.64);times(3,j=>{let a=.44+j*.3;hit(a,178-j*27,j*.69-.69);times(9,(k,p)=>wind(a+k*.013,.034,4400,423,.44,p));bend(a,.42,990-j*175,360,.085,j*.6-.6)});break
case 12:
times(12,(j,p)=>{let a=.17+j*.09;bell(a,381+j*26,.14,p,.12,[1,2.65]);wind(a,.067,3800,540,.31,p)});bend(.22,1.06,96,336,.15,0,2);hit(1.3,163);ring(1.3,494,0);break
case 13:
hit(.1,216,-.6);wind(.19,1.06,420,2000,.36,x=>x-.54);ring(1.21,425,.42);times(21,j=>wind(1.22+j*.014,.071,4600,680,.29,.4));bend(1.71,.24,198,62,.49,.51);break
case 14:
times(5,(j,p)=>{let a=.11+j*.16;times(4,k=>wind(a+k*.03,.055,4420,1340,.37,p));bend(a+.11,.16,244+j*37,64,.34,p);string(a+.51,[196,247,294,392,494][j],.3,p,.44)});break
case 15:
times(73,(j,p)=>wind(.01+j*.017,.028,2700+rnd()*1200,430,.26,C(j*.084)*.65));times(2,(j,p)=>{bend(.94+j*.27,.23,236,72,.46,p);bell(1.03+j*.27,392+j*195,.123,p,.35)});break
case 16:
times(4,(j,p)=>{wind(.09+j*.31,.41,3080,280,.53,x=>x*.45+j*.4-.8);string(.46+j*.236,[330,392,494,660][j],.38,p,.62)});wind(.47,1.27,234,2460,.31,x=>x-.5);break
case 17:
times(5,j=>{let a=.36+j*.22;times(9,k=>wind(a+k*.019,.034,4380,750,.24,j*.32-.64));bell(a+.13,[330,440,554,660,880][j],.13,j*.32-.64,.48,[1,2.71,4.14])});break
case 18:
[392,523,659,784,988,880,784].forEach((f,j)=>{let a=.2+j*.168;string(a,f,.53,j*.19-.56,.75);bell(a+.018,f*2,.078,.4-j*.15,.61,[1,2.71])});break
case 19:
[392,494,587,554].forEach((f,j)=>{let a=.69+j*.24;string(a,f,.79,j*.31-.5,.51);bend(a,.24,f,j===3?355:f,.1,.31)});wind(1.47,.19,3200,300,.4,.5);break
case 20:
[329.63,440,554,659,880].forEach((f,j)=>{let a=.08+j*.385;string(a,f,.61,j*.34-.71,.45);bend(a,.105,f*.57,f*1.6,.2,j*.34-.71);spray(a,.09,8,j*.32-.64)});break
case 21:
times(4,(j,p)=>{let f=[293.66,369.99,440,587.33][j];string(.32+j*.24,f,.5,p,.97);string(.38+j*.24,f*2,.28,-p,.87);bend(.44+j*.24,.64,f*.97,f,.071,p,1)});break
case 22:
[440,554,659,880,659,554,440,392,330,392,440,554].forEach((f,j)=>{string(.05+j*.136,f,.44,C(j*.81)*.75,.49);wind(.06+j*.136,.089,2510,590,.17,0)});break
case 23:
times(4,(j,p)=>{bell(.17+j*.153,290+j*34,.18,p,.24,[1,1.48,2.44]);wind(.17+j*.153,.09,2800,430,.27,p)});wind(.84,.49,460,2650,.58,.4);ring(1.34,523,.3);brass(1.34,261,.56,-.2);break
case 24:
times(6,(j,p)=>{let a=.11+j*.285;bell(a,225,.3,p,.22,[1,1.85,3.1]);bell(a+.093,339,.24,-p,.17,[1,2.26]);wind(a,.12,2250,320,.24,p)});break
case 25:
wind(.03,1.92,278,1320,.31,x=>x-.5);times(4,(j,p)=>{spray(.14+j*.42,.22,11,p);brass(.22+j*.33,[196,294,247,392][j],.43,p);string(.24+j*.33,196,.29,p,.38)});break
case 26:
times(2,(j,p)=>{wind(.37+j*.12,.58,280,3360,.55,p);bell(1+j*.063,242+j*102,.43,p,.29,[1,1.72,3.52]);brass(1.13+j*.18,220+j*110,.63,p)});break
case 27:
times(9,(j,p)=>{let a=.05+j*.045;bell(a,320+j*32,.19,p,.14,[1,2.4]);bell(1.05+j*.068,354-j*24,.29,p,.26,[1,1.77,3.6]);wind(1.07+j*.068,.1,2040,440,.35,p)});hit(1.1,198);break
}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function custom(i,ac){if(i===-1)return ballad(21,ac);
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=84269+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
const seq=(n,t,d,fn)=>times(n,j=>fn(t+j*d,j,(j/(n-1)-.5)*1.22))
function voice(t,f,d,p,v=.12){layer(t,d,p,(x,y)=>v*S(Math.PI*y)**.6*(S(tau*f*x+.24*S(34*x)+.13*S(2*tau*f*x))+.19*S(3*tau*f*x)))}
function wood(t,p,f){bell(t,f,.25,p,.23,[1,1.84,3.22]);wind(t,.05,3960,515,.42,p)}
function flakes(t,p){times(18,()=>{let b=t+.51*rnd()**2;bell(b,1070+1380*rnd()**2,.073,p+.43*rnd(),.22,[1,1.45,3.1])})}
const ratchet=(n,a,d,f)=>seq(n,a,d,(x,j,p)=>{wood(x,p,f+j%2*140);wind(x,.042,6400,830,.3,p)}),roll=(x,p,f)=>{wood(x,p,f);wood(x+.047,p,f*1.24);bend(x,.18,147,49,.24,p)},harp=(x,d,notes)=>seq(notes.length,x,d,(a,j,p)=>{string(a,notes[j],.51,p,.65);bell(a+.012,notes[j]*2,.11,p,.49)})

const g=Math.floor(i/5),k=i%5,a=2*[.34,.52,.38,.47,.55,.53,.42,.51,.56,.48,.52,.49,.36,.61,.46,.64,.48,.55,.68,.45,.53,.48,.47,.56,.62][i]
if(g===0){
 let f=[294,220,247,330,262][k]
 wind(.04,a,390,2870,.46,p=>p*1.4-.7)
 times(4,(j,p)=>{let z=f*[1,1.5,2,2.5][j];bell(a+.052*j,z,.124,p,.81);bend(.09+j*.117,1.41,z*.985,z,.092,p,1.3)})
 if(k===2||k===4){hit(a,157);wind(a,.083,2660,480,.67,0)}
 else times(8,(j,p)=>string(.12+.074*j,f*2**(j/7),.27,p,.41))
}
if(g===1){
 wind(a-.49,.52,174,3660,.69,p=>p*1.8-.9)
 hit(a,178);bend(a,.54,143,31,.47);wind(a,.19,7200,81,.9,0)
 modal(a,[235,315,505,201,146][k],.32,0,.84,[1,1.43,2.75,4.17])
 times(17,(n,p)=>{let x=a+.018*n+.001*n*n;wind(x,.054,4780,690,.43,p);bend(x,.073,957+717*rnd(),203,.081,p)})
 if(k===3){hit(.47,157);bell(.47,415,.17)}
}
if(g===2){
 bend(.06,a,39,157,.26,0,1);wind(.07,a,210,1910,.43,0)
 times(4+k,(j,p)=>bend(.12+j*.093,.097,96+16*j,42,.14,p))
 hit(a,112);wind(a,.39,2300,97,.77,0)
 times(3,(j,p)=>bend(a+j*.036,.74,[221,161,137,189,321][k]*(1+.05*j),53,.18,p))
 if(k===2)times(7,(j,p)=>wind(a+.029*j,.16,5600,321,.61,p))
}
if(g===3){
 let f=[262,330,392,294,440][k]
 times(5,(j,p)=>{let x=.24+j*.184,z=f*2**(j/5);bend(x,.16,z,z*1.51,.17,p);bell(x+.055,z*2,.085,-p,.21)})
 bend(.08,1.18,61,198,.135,0,1);wind(a-.15,.31,620,5200,.32,0)
 bell(a+.021,f*2,.16);bell(a+.121,f*3,.11)
}
if(g===4){
 let f=[247,220,330,262,294][k]
 times(6,(j,p)=>{let x=.12+j*.178;string(x,f*[1,1.25,1.5,2,1.5,2.5][j],.78,p,.75);wind(x,.132,3900,470,.23,p)})
 hit(a,123);bell(a,f*2,.12);bell(a+.064,f*3,.09)
}
seq(4,1.62,.24,(a,j,p)=>bell(a,[784,659,494,392][j],.12,p,.72));wind(1.63,1.27,1500,450,.21,0);let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

src["bh14"]={custom,soundIndex:1,draw(c,t){ctx=c;try{draw(1,t)}finally{ctx=null}}};
})();

// SeventyOne
;(()=>{let ctx,variant=0;
function draw(i,t){
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13

c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(1.367,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
const frost='#a4efff', dusk='#635398', sand='#f1bd65',sea='#438eb0'
function band(fn,h,l=0,b=1){let d=new Path2D();for(let i=0;i<=50;i++){let [x,y]=fn(i/50);i?d.lineTo(x,y):d.moveTo(x,y)}for(let i=50;i>=0;i--){let [x,y]=fn(i/50,true);d.lineTo(x,y)}d.closePath();path(d,h,l,b)}

const group=Math.floor(i/5),exit=e(.81,.19),hitAt=[.43,.56,.38,.4,.53,.41,.58,.34,.5,.44,.49,.36,.4,.46,.59,.51,.46,.38,.62,.48,.38,.52,.44,.45,.57][i],impact=kick(hitAt,.17),b=out(hitAt,.43),inward=jet(.02,.31)
const dark='#1b1327',enamel=G('#ffc597','#e04e4f','#671931'),bronz=G(iv,'#ffba55','#7d3927'),iron=G('#edf8f8','#788a94','#21283d'),seafoam='#b2fff3'
function debris(x,y,h,n=22,range=240){
 if(!b)return;fade(1-b,()=>N(n,(j,r)=>{let d=b*range*(.56+.44*C(j*12.1)**2);A(x+d*C(r),y+d*S(r)*.71+60*b*b,r+b*j,.6+j%3*.4,()=>path('M-9 0L5 -4L11 2L2 3Z',j%3?h:iv))}))
}
function bell(x,y,r,s){A(x,y,r,s,()=>{O(0,0,14,bronz,dark,2);O(0,4,3,dark);line('M0 4V14',dark,2);line('M-9 -5Q-6 -10 1 -10',iv,2)})}
function jester(f){
 path('M-66 -10Q-52 78 0 92Q50 76 66 -10Z',G(iv,'#ffdaaa','#ae6667'),dark,4)
 pair(d=>{path('M9 17Q31 -4 49 4Q38 24 9 17',dark);path('M27 20L35 33L41 17',wine)})
 path('M-35 37Q0 55 35 34Q2 96 -35 37',dark);path('M-26 43Q0 54 26 41Q0 67 -26 43',iv)
 pair(d=>A(0,-18,d*.16*S(f),1,()=>{path('M-8 7C11 -84 114 -119 128 5Q89 -55 52 18Z',d>0?enamel:G('#c4a1ff','#754699','#392553'),dark,4);line('M37 -39Q91 -92 119 -14',gold,2);bell(128,9,.6*S(f),1)}))
 path('M-33 -16Q-21 -122 40 -129Q6 -90 32 -16Z',G('#65dcd7','#245174'),dark,3);bell(42,-130,f*.1,.85)
 path('M-69 -30Q0 -48 69 -30L63 -7Q0 -23 -63 -7Z',bronz,dark,3);row(5,j=>A(j*24,-25+j*j,0,.7,()=>path('M0 -9L8 0L0 10L-8 0Z',wine)))
}
function card(x,y,r,s){A(x,y,r,s,()=>{path('M-55 -79H55V79H-55Z',G('#a24451','#301a39'),gold,3);line('M-47 -71H47V71H-47Z',iv,1);path('M0 -44L29 0L0 44L-29 0Z',bronz);O(0,0,15,wine)})}
if(group===0){
 let f=t*17,slide=1-inward
 if(k===0){pair(()=>card(365*slide+87+295*b,42-127*b,.36+3*b,inward));A(0,12+exit*264,3.14*(1-e(.2,.27)),pop(.16)*1.29,()=>{c.scale(.05+.95*Math.abs(C(P*fly(.2,.27))),1);jester(f)});debris(0,0,gold)}
 if(k===1){N(3,(j,r)=>{let a=r+t*6;bell(218*C(a)*inward,-112*Math.abs(S(a))+45-195*b,a,1.85*inward)});A(0,64+slide*200-75*b,.25*S(f),.95+.35*b,()=>jester(f));debris(0,-107,lav)}
 if(k===2){A(0,14,.21*S(8*t),1.26*pop(.24),()=>jester(f));pair(()=>A(25+242*e(.25,.19),0,0,inward,()=>{path('M-29 -168H176L151 160Q115 189 91 146Q69 174 41 143Q9 168 -29 139Z',G('#ee8269','#932045','#320f2b'),gold);row(4,j=>line('M'+(59+44*j)+' -165q-36 155 0 304','#501839',8));line('M-28 -152H174',gold,4)}))}
 if(k===3){let l=pop(.3);trace(z=>[35*S(z*48),96-139*z*l],gold,6);A(0,86-109*l,-.28*S(11*t),l,()=>jester(f));A(0,110+slide*190,0,1,()=>{path('M-87 -25H87L78 54H-78Z',enamel,gold,4);row(5,j=>bell(j*31,10,j,.7))});debris(0,60,gold)}
 if(k===4){pair(d=>A(274*slide+85-85*b,-39+75*b,d*(.37-.9*b),inward*(1-.47*b),()=>{c.beginPath();c.rect(0,-160,170,300);c.clip();jester(f)}));A(0,2,-.19+.25*b,pop(.5)*1.3,()=>jester(f));debris(0,0,rose)}
}
function palm(x,y,r,s){A(x,y,r,s,()=>{path('M-9 5Q23 -55 1 -96Q33 -72 7 5Z','#8a472f',dark);N(7,(j,r)=>A(3,-92,r+.08*S(t*16+j),.9,()=>path('M0 0Q24 -40 68 1L49 -5L51 1L31 -7L34 -1Z',j%2?'#67ac76':'#24574d',dark,1)))})}
function island(){
 pair(d=>A(0,0,0,1,()=>{c.beginPath();c.rect(0,-198,220,340);c.clip();path('M-165 21Q-106 -18 -52 -20L-7 -98L45 -43L80 -57L113 0L164 21L93 69L-88 65Z',G('#79ab77','#33654c','#293346'),dark,3);path('M-7 -98L25 -32L10 -39L-4 3L-42 -9Z','#acc684');path('M-166 20Q-60 6 0 22T163 20L135 39Q30 65 -138 40Z',G(iv,gold),dark);if(k!==4)palm(86,13,d*.25,.84)}))
}
function wave(r,y,spin,h){A(0,y,spin,1,()=>{c.scale(1,.34);N(3,(j,a)=>{let fn=x=>[r*(1-.44*x)*C(a+x*1.91),r*(1-.44*x)*S(a+x*1.91)];trace(fn,'#196589',24);trace(fn,h,5);N(8,n=>{let [x,y]=fn(n/8);O(x,y-13-7*S(n+t*21),3+n%4,ice)})})})}
if(group===1){
 let spin=t*(k===1?13:5),sink=k===1?e(.36,.48):b,off=1-inward
 A(0,0,0,inward,()=>{
 for(let n=0;n<3;n++)wave(266-49*n,48,0,'#4a9fb8')
 if(k===0)pair(()=>A(97*b,68*b,b*3.8,.98*(1-.96*e(.54,.32)),()=>{c.beginPath();c.rect(0,-220,230,400);c.clip();island()}))
 else A(k===3?-70*b:0,98*sink+impact*7,k===1?b*4:k===4?-b*1.4:.09*S(t*63)*impact,1-.94*sink,island)
 if(k===2){fade(kick(.26,.54),()=>{glow(0,-75,146,'#ff6321');N(25,(j,r)=>trace(x=>[(j-12)*x*15,-60-141*x+125*x*x*S(j)],j%2?gold:red,3,b))})}
 if(k===3)A(327-685*e(.26,.48),7,.1,1,()=>{path('M177 94Q72 -242 -101 -111Q-146 -68 -95 -40Q-46 -128 2 91Z',G(seafoam,blue,'#0b3455'),ice,5);line('M-100 -61Q-34 -166 112 49',seafoam,6)})
 if(k===4)A(48-98*b,19+66*b,-b*4,1.35*(1-e(.47,.4)),()=>palm(0,0,-.27,1))
 N(4,(n)=>{c.save();c.translate(0,54+n*9);c.scale(1,.33);c.rotate(spin-n*.77);let r=262-n*48+impact*17;trace(x=>[(r-49*x)*C(5*x),(r-49*x)*S(5*x)],n%2?seafoam:'#4494b8',9);c.restore()})
 debris(0,0,k===2?gold:seafoam,38,290)
 })
}
function blade(){
 path('M-116 -12H67L172 0L90 18H-116Z',iron,dark,3);path('M-116 4L172 0L90 18H-116Z','#a8c1ca');line('M-95 -5H60L129 0',iv,2)
 path('M-120 -36H-101V36H-120Z',bronz,dark);path('M-210 -12H-120V12H-210Z',G('#702f2e','#211d2c'),dark)
 row(7,j=>A(-165+j*12,0,0,1,()=>line('M-5 -10L5 10','#ac7860',3)))
}
function bullet(){path('M-61 -14H22L32 -9Q65 -9 86 0Q65 9 32 9L22 14H-61Z',bronz,dark,3);line('M-52 -13V13M27 -9V9',dark,4);line('M-40 -6H19',iv,3)}
if(group===2){
 if(k===0)A(0,0,t*.3+e(.21,.17)*T/6+b*T/6,pop(.04)*(1-.2*impact),()=>{O(0,0,139,iron,dark,6);O(0,0,126,'#27263a',iv);N(6,(j,r)=>A(81*C(r),81*S(r),r,1,()=>{O(0,0,35,dark,steel);O(0,0,31,bronz);O(0,0,20,'#945039',iv);O(0,0,11,bronz)}));O(0,0,31,iron,dark);O(0,0,14,dark);glow(41,-70,104*impact+.01,gold)})
 if(k===1){pair(()=>{trace(x=>[330*x+b*174,5*S(48*x)+b*133*(1-x)],steel,4);row(5,j=>A(172+j*57+174*b,4+52*b,0,1,()=>line('M-8 -11L8 11M-8 11L8 -11',steel,3)))});A(-360+820*e(.18,.41),-200+463*e(.18,.41),.55,1.22,blade);debris(0,0,gold)}
 if(k===2)row(3,(d,j)=>{let m=fly(.05+j*.19,.47),x=m*892-446;A(x,d*93-44*S(m*P),-.15*C(m*P),1.18,()=>{path('M-60 -9L-318 0L-60 9Z','#fc923a74');line('M-58 0H-205',gold,3);bullet()});pulse(.28+j*.19,0,d*93-44,gold)})
 if(k===3){pair(()=>A(369*(1-e(.18,.29))+85+86*b,38*b,-2.47+.57*b,1.19,blade));debris(0,-60,gold);glow(0,-60,132*impact+.01,gold)}
 if(k===4){let x=143*S(t*14)*(1-e(.21,.32));A(x,21*C(t*19)*(1-b),0,inward*(1-.18*b),()=>{O(0,0,132,'#25363e69',steel,4);O(0,0,112,null,red);N(32,(j,r)=>A(0,0,r,1,()=>line(j%8?'M114 0H121':'M42 0H165',iv,j%8?1:3)));O(0,0,6,red)});A(-420+832*e(.47,.26),0,0,1.37,bullet);debris(0,0,steel)}
}
function sheet(){
 path('M-70 -89H44L70 -62V89H-70Z',G(iv,'#eccc95'),dark,3);path('M44 -89V-62H70Z','#c78e61',dark);line('M-53 -56H24M-53 -48H12',wine,4)
 row(7,j=>line('M-51 '+(j*12+8)+'h'+(95-17*C(j*3)**2),'#905e4a',1.7));O(33,58,18,wine,gold);O(33,58,12,null,gold)
}
function laurel(m){pair(()=>{trace(x=>[148*S(2.68*x),135*C(2.68*x)],gold,3,m);N(13,j=>{let r=j*.201+.11;A(148*S(r),135*C(r),-r,cl((m*14-j)/2),()=>path('M0 0Q11 39 44 26Q26 0 0 0Q14 -35 41 -19Q28 4 0 0',bronz,dark,1))})})}
if(group===3){
 if(k===0){A(0,0,-.12,1.51*inward,sheet);let m=e(.28,.29),fn=x=>[-73+162*x,-13+66*S(x*P)-39*x];trace(fn,wine,12,m);A(...fn(m),-.85+exit,1-exit,()=>{path('M0 0L23 -11H186V11H23Z',red,dark,3);line('M27 -5H170',paper,3);path('M0 0L23 -11V11Z',paper,dark)})}
 if(k===1){row(5,(d,j)=>{let l=jet(.03+j*.074,.38);A(d*95*l,319*(1-l)+d*d*14-26,d*.15+(1-l)*2,.97,sheet)});A(0,19,-.2,pop(.48),()=>{path('M-55 21L-81 130L-40 105L-15 132L0 31L37 130L52 97L88 112L50 15Z',wine,gold);O(0,0,64,bronz,dark);O(0,0,51,wine,iv);line('M-29 1L-8 21L31 -25',gold,9)})}
 if(k===2){pair(()=>A(112*b,-14*impact,.12*b,pop(.05)*1.32,sheet));pair(()=>A(111*b,0,0,pop(.41),()=>line('M-42 0L-19 28L40 -48',wine,11)));debris(0,0,gold)}
 if(k===3){A(0,7,.05*S(t*9),inward*1.34,()=>{pair(()=>path('M0 -71Q70 -111 151 -81V96Q60 70 0 104Z',G('#b57142','#64354a'),gold,4));pair(()=>A(70,3,0,1,sheet));N(9,j=>{c.save();c.scale(C(P*e(.07+j*.065,.26)),1);c.translate(70,3);sheet();c.restore()})});laurel(b)}
 if(k===4){laurel(e(.04,.53));A(0,-5,-.13+.19*e(.63,.69),pop(.23)*1.12,sheet);debris(0,0,gold);A(0,-54-32*kick(.7,.49),.22*kick(.7,.49),pop(.44),()=>{path('M-73 0Q0 47 73 0V45Q0 83 -73 45Z',dark,gold);path('M-121 -6L0 -54L121 -6L0 32Z','#372940',gold,3);line('M0 -6L89 13V71',gold,4);bell(89+12*S(t*15),74,0,.62)})}
}
function bloom(s){
 N(2,(l)=>N(13,(j,r)=>A(0,0,r+l*.24,.98-l*.21,()=>{path('M-6 -14C-52 -69 -15 -91 1 -105Q42 -82 9 -17Z',G(l?'#ffe87c':'#e8a020','#b26513','#241821'),'#241820',2);line('M0 -29Q-8 -61 1 -94',l?'#ffcb30':'#ffc556',3)})))
 O(0,0,39,'#19151d','#f9ae28',3);N(67,j=>O(4*C(j*2.4)*Math.sqrt(j),4*S(j*2.4)*Math.sqrt(j),1.8,j%4?'#745124':gold))
}
if(group===4){
 let sun=(x,y,r,s)=>A(x,y,r,s,bloom)
 if(k===0){sun(0,0,-1.6*(1-inward)+.32*t,pop(.09)*1.56);debris(0,0,gold,36,320)}
 if(k===1){pair(()=>{let fn=x=>[x*245,97-167*x+58*S(7*x)];trace(fn,'#beb04c',7,e(.04,.54));N(4,j=>sun(...fn(.22+j*.25),t+j,(.35+j*.12)*pop(.08+j*.14)))});sun(0,57,-t,.84*pop(.5))}
 if(k===2){row(5,(d,j)=>sun(d*85,51+9*d*d,.3*d+t*.25,pop(.05+.09*Math.abs(d))*(1.02-.18*Math.abs(d))));A(0,-45-208*(1-e(.19,.25))-13*impact,-.14,1.25,()=>{path('M-91 16L-113 -61L-50 -24L0 -93L50 -24L113 -61L91 16Z',G('#343037','#161418'),gold,5);line('M-90 5H90',gold,5);row(3,d=>bell(d*111,d?-62:-93,0,.69));path('M0 -59L19 -28L0 -8L-19 -28Z',gold)})}
 if(k===3){N(39,(j,r)=>{let m=e(j%9*.032,.47);A(295*C(r)*(1-m)+b*C(r)*292,(-260-j%5*32)*(1-m)+b*S(r)*182,j+5*t,1,()=>path('M0 0Q-21 -27 0 -43Q21 -30 0 0',j%2?gold:dark,gold,1))});sun(0,0,.54*t,pop(.36)*1.34)}
 if(k===4){row(7,(d,j)=>{let l=pop(.04+j*.083),x=d*86,y=116-204*l+15*d*d;trace(m=>[x+25*S(P*m+t*4)*m,210+(y-210)*m],'#b79f41',5);sun(x+25*S(P+t*4),y,t*.57+d,l*(.81-.09*Math.abs(d)))})}
}
c.restore()}

function ballad(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=179+(i<3?3:i<8?1:i+27),rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
switch(i){case 0:case 1:case 2: times(19,(j,p)=>{let t=.052+j*.09;wind(t,.14,2560,230,.37,p);string(t,112+j*12,.31,p,.28)});break
case 3:case 4:case 5:case 6:case 7: wind(.01,.8,230,2640,.41,0);hit(.82,225);times(31,(j,p)=>ring(.83+.65*rnd()**2,980+790*rnd(),p));break
case 8:
times(5,(j,p)=>{wind(.08+j*.085,.11,3700,620,.34,p);bell(.13+j*.085,420+j*100,.089,p,.13)});bend(.28,.75,218,1024,.067,0,2);hit(1.04,142);ring(1.04,807,0);break
case 9:
times(19,(j,p)=>wind(.34+j*.054,.082,1610,220,.36,p*.45));[659,988,1318,1108,880].forEach((f,j)=>{bend(.36+.22*j,.11,f,f*1.22,.098,j*.31-.67,1);string(.38+.22*j,f/2,.32,j*.31-.67,.6)});break
case 10:
times(3,(j,p)=>{let a=.38+j*.4;string(a,146.83*2**(j*.5),.79,j*.6-.6,.72);wind(a,.18,4420,360,.31,p);bell(a+.07,880+j*220,.113,p,.58)});break
case 11:
wind(.14,.33,180,3900,.36,-.64);times(3,j=>{let a=.44+j*.3;hit(a,178-j*27,j*.69-.69);times(9,(k,p)=>wind(a+k*.013,.034,4400,423,.44,p));bend(a,.42,990-j*175,360,.085,j*.6-.6)});break
case 12:
times(12,(j,p)=>{let a=.17+j*.09;bell(a,381+j*26,.14,p,.12,[1,2.65]);wind(a,.067,3800,540,.31,p)});bend(.22,1.06,96,336,.15,0,2);hit(1.3,163);ring(1.3,494,0);break
case 13:
hit(.1,216,-.6);wind(.19,1.06,420,2000,.36,x=>x-.54);ring(1.21,425,.42);times(21,j=>wind(1.22+j*.014,.071,4600,680,.29,.4));bend(1.71,.24,198,62,.49,.51);break
case 14:
times(5,(j,p)=>{let a=.11+j*.16;times(4,k=>wind(a+k*.03,.055,4420,1340,.37,p));bend(a+.11,.16,244+j*37,64,.34,p);string(a+.51,[196,247,294,392,494][j],.3,p,.44)});break
case 15:
times(73,(j,p)=>wind(.01+j*.017,.028,2700+rnd()*1200,430,.26,C(j*.084)*.65));times(2,(j,p)=>{bend(.94+j*.27,.23,236,72,.46,p);bell(1.03+j*.27,392+j*195,.123,p,.35)});break
case 16:
times(4,(j,p)=>{wind(.09+j*.31,.41,3080,280,.53,x=>x*.45+j*.4-.8);string(.46+j*.236,[330,392,494,660][j],.38,p,.62)});wind(.47,1.27,234,2460,.31,x=>x-.5);break
case 17:
times(5,j=>{let a=.36+j*.22;times(9,k=>wind(a+k*.019,.034,4380,750,.24,j*.32-.64));bell(a+.13,[330,440,554,660,880][j],.13,j*.32-.64,.48,[1,2.71,4.14])});break
case 18:
[392,523,659,784,988,880,784].forEach((f,j)=>{let a=.2+j*.168;string(a,f,.53,j*.19-.56,.75);bell(a+.018,f*2,.078,.4-j*.15,.61,[1,2.71])});break
case 19:
[392,494,587,554].forEach((f,j)=>{let a=.69+j*.24;string(a,f,.79,j*.31-.5,.51);bend(a,.24,f,j===3?355:f,.1,.31)});wind(1.47,.19,3200,300,.4,.5);break
case 20:
[329.63,440,554,659,880].forEach((f,j)=>{let a=.08+j*.385;string(a,f,.61,j*.34-.71,.45);bend(a,.105,f*.57,f*1.6,.2,j*.34-.71);spray(a,.09,8,j*.32-.64)});break
case 21:
times(4,(j,p)=>{let f=[293.66,369.99,440,587.33][j];string(.32+j*.24,f,.5,p,.97);string(.38+j*.24,f*2,.28,-p,.87);bend(.44+j*.24,.64,f*.97,f,.071,p,1)});break
case 22:
[440,554,659,880,659,554,440,392,330,392,440,554].forEach((f,j)=>{string(.05+j*.136,f,.44,C(j*.81)*.75,.49);wind(.06+j*.136,.089,2510,590,.17,0)});break
case 23:
times(4,(j,p)=>{bell(.17+j*.153,290+j*34,.18,p,.24,[1,1.48,2.44]);wind(.17+j*.153,.09,2800,430,.27,p)});wind(.84,.49,460,2650,.58,.4);ring(1.34,523,.3);brass(1.34,261,.56,-.2);break
case 24:
times(6,(j,p)=>{let a=.11+j*.285;bell(a,225,.3,p,.22,[1,1.85,3.1]);bell(a+.093,339,.24,-p,.17,[1,2.26]);wind(a,.12,2250,320,.24,p)});break
case 25:
wind(.03,1.92,278,1320,.31,x=>x-.5);times(4,(j,p)=>{spray(.14+j*.42,.22,11,p);brass(.22+j*.33,[196,294,247,392][j],.43,p);string(.24+j*.33,196,.29,p,.38)});break
case 26:
times(2,(j,p)=>{wind(.37+j*.12,.58,280,3360,.55,p);bell(1+j*.063,242+j*102,.43,p,.29,[1,1.72,3.52]);brass(1.13+j*.18,220+j*110,.63,p)});break
case 27:
times(9,(j,p)=>{let a=.05+j*.045;bell(a,320+j*32,.19,p,.14,[1,2.4]);bell(1.05+j*.068,354-j*24,.29,p,.26,[1,1.77,3.6]);wind(1.07+j*.068,.1,2040,440,.35,p)});hit(1.1,198);break
}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function custom(i,ac){if(i===-1)return ballad(21,ac);
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=84269+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
const seq=(n,t,d,fn)=>times(n,j=>fn(t+j*d,j,(j/(n-1)-.5)*1.22))
function voice(t,f,d,p,v=.12){layer(t,d,p,(x,y)=>v*S(Math.PI*y)**.6*(S(tau*f*x+.24*S(34*x)+.13*S(2*tau*f*x))+.19*S(3*tau*f*x)))}
function wood(t,p,f){bell(t,f,.25,p,.23,[1,1.84,3.22]);wind(t,.05,3960,515,.42,p)}
function flakes(t,p){times(18,()=>{let b=t+.51*rnd()**2;bell(b,1070+1380*rnd()**2,.073,p+.43*rnd(),.22,[1,1.45,3.1])})}
const ratchet=(n,a,d,f)=>seq(n,a,d,(x,j,p)=>{wood(x,p,f+j%2*140);wind(x,.042,6400,830,.3,p)}),roll=(x,p,f)=>{wood(x,p,f);wood(x+.047,p,f*1.24);bend(x,.18,147,49,.24,p)},harp=(x,d,notes)=>seq(notes.length,x,d,(a,j,p)=>{string(a,notes[j],.51,p,.65);bell(a+.012,notes[j]*2,.11,p,.49)})

const group=Math.floor(i/5),k=i%5,a=[.86,1.12,.76,.8,1.06,.82,1.16,.68,1,.88,.98,.72,.8,.92,1.18,1.02,.92,.76,1.24,.96,.76,1.04,.88,.9,1.14][i]
const steps71=(n,t,d,fn)=>times(n,(j,p)=>fn(t+j*d,j,p))
if(group===0){
 const notes=[[523,784,622,1046],[988,740,1175,880,1318,1480],[330,392,415,494],[247,370,494,740],[659,622,880,830,988]][k]
 steps71(notes.length,.12,[.238,.18,.207,.155,.213][k],(x,j,p)=>{bell(x,notes[j],.13,p,.43,[1,2.73,4.14]);bend(x,.14,notes[j]/3,notes[j]*.21,.13,p)})
 wind(a-.31,.36,350,3400,.33,0);hit(a,148)
 if(k===3)bend(a,.58,110,850,.26,0,.8)
 else steps71(3,a,.13,(x,j,p)=>string(x,notes[j]*.5,.61,p,.41))
}
if(group===1){
 wind(.02,1.89,320,70,.85,p=>S(p*6)*.62);wind(.36,1.61,540,2900,.32,p=>1-2*p)
 bend(.06,1.74,115-k*9,30,.19,0,1.3)
 steps71(10,a-.14,.042,(x,j,p)=>{hit(x,68+120*rnd()**2,p);wind(x,.19,2500,133,.3,p)})
 if(k===1||k===4)steps71(12,.42,.099,(x,j,p)=>bend(x,.16,340+150*j,780+j*130,.07,p))
 if(k===3)wind(.44,.9,4000,230,.94,p=>1-2*p)
 if(k===2)steps71(23,.53,.041,(x,j,p)=>wind(x,.051,5600,460,.52,p))
}
if(group===2){
 const metal=(t,p)=>modal(t,434,.17,p,.35,[1,2.43,4.14,7.3])
 if(k===0)steps71(6,.23,.154,(x,j,p)=>{metal(x,p);wind(x,.06,4800,200,.76,p)})
 if(k===1)steps71(3,.68,.053,(x,j,p)=>string(x,330+j*163,.92,p,.62))
 if(k===2)steps71(3,.41,.38,(x,j,p)=>{hit(x,215,p);wind(x,.21,5700,89,.91,p);bend(x,.33,1580,210,.106,s=>2*s-1)})
 else {wind(a-.36,.42,240,4120,.73,p=>2*p-1);hit(a,170);metal(a,0)}
 if(k===3)modal(a,681,.32,0,1,[1,1.52,2.67,4.1])
 if(k===4)steps71(3,.21,.28,(x,j)=>bell(x,740+220*j,.12,0,.15))
}
if(group===3){
 steps71([2,5,2,9,7][k],.13,[.44,.15,.58,.13,.114][k],(x,j,p)=>{wind(x,.21,4200,1360,.48,p);bend(x,.09,332,101,.14,p)})
 if(k===0)wind(.52,.63,5900,3600,.37,0)
 hit(a,113);steps71(4,a,.087,(x,j,p)=>bell(x,[523,659,784,1046][j]*[1,.75,1.12,.67,.89][k],.13,p,.69))
}
if(group===4){
 let notes=[[196,294,392,587],[294,440,554,660,880,1108],[220,277,330,440,660],[494,440,370,330,247],[262,330,392,494,523,659,784]][k]
 steps71(notes.length,.09,[.19,.17,.12,.15,.165][k],(x,j,p)=>string(x,notes[j],.78,p,.84))
 wind(.1,1.52,240,2350,.28,p=>S(p*6));bell(a,notes.at(-1),.2);bend(a,.55,163,65,.2)
 steps71(12,a,.031,(x,j,p)=>bell(x,1150+rnd()*460,.04,p,.18))
}

wind(1.48,.71,570,3410,.52,-.32);bell(2.38,880,.19,.24,.71);bell(2.44,1320,.086,.34,.53);let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

src["bh11"]={custom,soundIndex:19,draw(c,t){ctx=c;try{draw(19,t)}finally{ctx=null}}};
})();

// SeventyThree
;(()=>{let ctx,variant=0;
function draw(i,t){
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13

c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(1.367,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
const frost='#a4efff', dusk='#635398', sand='#f1bd65',sea='#438eb0'
function band(fn,h,l=0,b=1){let d=new Path2D();for(let i=0;i<=50;i++){let [x,y]=fn(i/50);i?d.lineTo(x,y):d.moveTo(x,y)}for(let i=50;i>=0;i--){let [x,y]=fn(i/50,true);d.lineTo(x,y)}d.closePath();path(d,h,l,b)}
function arc51(R,a,b,h,width=3){let p=new Path2D;p.arc(0,0,R,a,b);path(p,null,h,width)}
function grin58(x,y,r,s,b,n){A(x,y,r,s,()=>{
let h=[gold,rose,lilac,mint,iv][n];O(0,0,109,'#22192dd9',h,4);arc51(98,.32,1.91,h,1.4)
A(-39,-24,-.19,1,()=>line('M-21 0H18',h,6));line('M17 -24Q39 -46 60 -24',h,6)
let d=new Path2D;d.moveTo(-57,19);d.quadraticCurveTo(5,42-22*b,59,3);d.quadraticCurveTo(7,42+91*b,-57,19);path(d,wine,h,4)
fade(b,()=>line('M-31 28Q12 40 39 19',iv,5));pair(()=>line('M61 0l-5 9M71 -2l-5 9',rose,3))
})}
const honey='#ffd540',black='#121123'
function flower(x,y,r,s,inv=false){
 A(x,y,r,s,()=>{
 let h=inv?honey:black
 N(5,(n,a)=>A(0,0,a,1,()=>{
 path('M0 4C-6 -8 -47 -21 -34 -57C-25 -80 26 -81 34 -54Q47 -21 0 4Z',h,inv?ink:honey,2)
 line('M0 -11Q-7 -29 -5 -47',inv?'#eaa12a':'#393049',2)
 }))
 O(0,0,21,inv?black:honey,black,2);N(8,(n,a)=>O(13*C(a),13*S(a),2,inv?gold:'#ce8c1c'))
 })}
function coin(x,y,r,s){A(x,y,0,s,()=>{c.scale(.11+.89*Math.abs(C(r)),1);O(0,0,55,metal(),ink,4);O(0,0,44,null,'#974725',4);path('M0 -34L24 0L0 34L-24 0Z','#9a5322',iv,3);line('M-30 -25L-19 -34',ice,3)})}
function stock(x,y,r,s){A(x,y,r,s,()=>{path('M-58 -83H58V83H-58Z',G('#598676',ink),gold,4);path('M-48 -73H48V73H-48Z',null,iv);coin(0,0,0,.59)})}
function globe(x,y,r,s){
 A(x,y,r,s,()=>{
 O(0,0,84,G('#60b3e5','#18335c'),ice,3)
 path('M-64 -46L-31 -68L-4 -43L-25 -18L-33 -2L-50 -14ZM-32 0L1 12L-22 57L-33 32ZM4 -28L40 -55L74 -22L53 -1L24 -8L43 21L14 54L3 17Z',ice)
 for(let j of [-1,1]){oval(0,j*35,75,9,sky);oval(0,0,33+13*j,83,sky)}
 line('M-83 0H83',iv)
 })}
let group=Math.floor(i/5),end=e(.81,.19),p=jet(.04,.38),b=pop(.36),beat=kick(.28,.58),laugh=beat*(.75+.25*S(54*t)),shake=beat*S(43*t)
function flash(x,y,a,h){let f=fly(a,.31);if(f>0&&f<1)fade(1-f,()=>N(13,(j,r)=>A(x+C(r)*f*169,y+S(r)*f*139,r,1,()=>path('M0 0L36 -3L45 0L32 3Z',j%3?h:iv))))}
const glove=G('#fff6ce','#efad79','#b35b53'),edge='#44253c';
function hand(mode){
 path('M-37 112L-38 63Q-77 19 -55 -29L41 -31Q68 -12 48 31L32 66L34 115Z',glove,edge,4)
 for(let j=3;j>=0;j--){
 let len=[103,120,105,80][j],open=mode===3||j===0||mode===1&&j===1
 let tilt=mode===3?(j-1.45)*.23:mode===1?(j-.5)*.38:mode===2?-.8*(1-e(.31,.07)):0
 A(-42+j*28,-21+j*3,tilt,1,()=>{
 if(open){c.scale(1,len/100);path('M-15 11L-13 -84C-13 -106 13 -106 14 -84L15 8',glove,edge,3.6);line('M-7 -53Q-1 -57 6 -54','#b06550',2);line('M-8 -80L-8 -69',iv,3)}
 else path('M-14 -10Q-13 -31 12 -22Q23 -13 11 15Q4 26 -12 14Z',glove,edge,3)
 })
 }
 path('M-47 42Q-85 4 -50 -12L-6 -6Q11 3 -4 14L-31 16Q-12 23 -12 42',glove,edge,3.5)
 line('M-10 52Q7 35 24 29','#974850',2)
 path('M-45 78L43 73L50 112L-46 118Z',G(iv,'#c6a49e'),edge,4)
 path('M-53 103L54 98L73 187L-77 187Z',G('#67273b','#30213a','#18182b'),edge,4)
 line('M-51 111L54 106M-53 118L55 113',gold,2);O(30,88,6,gold,edge)
}
function hammer(x,y,r,s){A(x,y,r,s,()=>{
path('M-12 -17L-9 160H10L13 -17Z',G('#bd6936','#633128','#2c2022'),ink,4);line('M-6 24L-3 143',brass,2);N(6,n=>line('M-10 '+(98+n*10)+'l21 4','#a54a30',6))
path('M-92 -30L-71 -55H95V23L73 47H-92Z',G('#dad0b9','#74767c','#34313a'),ink,5)
path('M-92 -30L-71 -55H95L73 -30Z','#eee0bf');path('M73 -30L95 -55V23L73 47Z','#392f32')
for(let j of [-64,41]){path('M'+j+' -20h24v54h-24Z',ink,'#ae9987',3)}
N(25,n=>O(-32+(n*43%66),-20+n*37%55,1+n%2,'#25253299'));line('M-88 42H68',gold,2)
})}
function block(x,y,r,s){A(x,y,r,s,()=>{path('M-58 -26L-44 -40H57V20L42 34H-58Z',G('#ecb091','#7a402d'),ink,3);path('M-58 -26L-44 -40H57L42 -26Z',paper);path('M42 -26L57 -40V20L42 34Z','#48242c')})}
const peace=(x,y,r,s)=>A(x,y,r,s,()=>hand(1)),gig=.68+.32*S(t*43)
if(group===0){
 if(k===0){let f=pop(.24);grin58(-51*f,15*shake,-.14*f+.06*shake,1.32*u,laugh,0);peace(280-146*f,244-205*f,.34+.15*w,.91*f);pair(()=>N(3,j=>A(165,0,.35*(j-1),kick(.36,.38),()=>line('M20 -97L52 -122',gold,4))))}
 if(k===1){let f=e(.05,.51);grin58(-300+335*f,-80*S(P*f)+15*shake,T*f+.16,1.21*u,laugh,3);A(-117,245-200*b,-.37+.17*shake,.93*b,()=>{c.scale(-1,1);hand(1)});flash(-105,-71,.49,mint)}
 if(k===2){grin58(0,-28+shake*13,.1*shake,1.15*u,gig*b,2);pair(d=>{let f=pop(.18+.07*d);peace(310-156*f,197-142*f,.55-.29*f+.08*shake,.86*f)})}
 if(k===3){A(0,236*(1-p),-.21+.12*p,p,()=>{path('M-215 -157H215V180H-215Z','#f7e9ca',ink,4);path('M-200 -142H200V134H-200Z',G('#543349',ink));grin58(-41,1+9*shake,-.18,1.08,gig,1);c.save();c.beginPath();c.rect(-200,-142,400,276);c.clip();peace(111,235-201*pop(.21),.21,.91);c.restore();fade(kick(.52,.105),()=>path('M-200 -142H200V134H-200Z',iv))})}
 if(k===4){let f=e(.3,.24);grin58(0,-15+10*shake,.07*shake,1.35*u,laugh,0);A(-10+147*f,55-13*f,.28*f,1.17*u,()=>{c.translate(24,0);hand(1)});N(3,j=>spark(178+j*39,-118+j*32,kick(.45+.05*j,.33)*1.5))}
}
if(group===1){
 if(k===0){flower(0,0,-.88*p,2.18*u);let f=e(.24,.43);A(430*(1-f),-95*S(P*f),T*f,2.18*u,()=>{glow(0,0,130*kick(.49,.31)+1,honey);flower(0,0,-.88,1,true)});flash(0,0,.63,gold)}
 if(k===1){pair(()=>{let fn=x=>[246*S(2.48*x),133*C(2.48*x)];trace(fn,honey,3,e(.04,.59));N(5,n=>flower(...fn(.12+n*.208),n*.41+t*.48,pop(.055+n*.1)*(.51+n*.062),n%2))});flower(0,-24,-.41+q,1.53*pop(.36),true)}
 if(k===2){let f=e(.06,.74);N(5,(j,r)=>{let a=r+T*f+1.26*e(.78,.65),d=220-174*kick(.19,.47)+51*kick(.83,.53);flower(d*C(a),.55*d*S(a),-a,.78*u,j%2)});flower(0,0,-.46*t,1.52*pop(.53),true)}
 if(k===3){flower(0,0,-.55*t,2.17*u);N(5,(j,r)=>{let f=jet(.12+j*.077,.39);A(0,0,r+.31*(1-f)-.55*t,2.17*f,()=>{path('M0 4C-6 -8 -47 -21 -34 -57C-25 -80 26 -81 34 -54Q47 -21 0 4Z',honey,ink,2);line('M0 -11Q-7 -29 -5 -47','#eaa12a',2)})});O(0,0,45*pop(.48),black);N(8,(j,r)=>O(28*C(r),28*S(r),4*pop(.54),gold))}
 if(k===4){pair(()=>row(3,(j,n)=>flower(147+55*n,6+j*74,j+t*.3,.73*pop(.09+n*.081),n===1)));flower(0,35,-.31*t,1.71*u);flower(0,35,-.31*t,1.71*pop(.29),true);A(0,-92-169*(1-e(.32,.54-.32)),0,1,()=>{path('M-74 13L-93 -58L-36 -25L0 -85L36 -25L93 -58L74 13Z',black,honey,4);line('M-70 0H70',honey,4);O(0,-26,10,honey)})}
}
if(group===2){
 fade(.32*u,()=>row(5,j=>line('M-269 '+j*61+'h538',sky,1)))
 row(11,(d,j)=>{let f=pop(.014+j*.059),y=95-j*20+36*S(j*2),h=j%3===2?red:mint;A(d*49,y,0,f,()=>{line('M0 -49V49',h,3);path('M-13 -29H13V29H-13Z',ink,h,4)})})
 let f=e(.17,.65),fn=x=>{let m=x*5,d=Math.floor(m),r=m-d;return[-274+550*x, [166-38*(d+cl((r-.75)*4)),164-204*x*x-28*S(x*6),168-177*x-135*Math.max(0,x-.71),169-174*x+18*S(10*P*x)-43*Math.exp(-((x-.65)**2)*1900),172-224*x**1.66][k]]}
 let col=[gold,ice,jade,rose,honey][k], [x,y]=fn(f),[xx,yy]=fn(Math.max(0,f-.012))
 fade(f*7,()=>{trace(fn,ink,10,f);trace(fn,col,k===1?7:4,f)
 if(k===1)trace(m=>[fn(m)[0],fn(m)[1]+9*S(P*m)],teal,3,f)
 if(k===0)N(5,n=>{if(f>n*.2)O(...fn(n*.2),5,gold,ink)})
 if(k===3){glow(x,y,38,col);O(x,y,6,ice)}
 else A(x,y,Math.atan2(y-yy,x-xx),k===2?1.4:.88,()=>path('M22 0L-13 -15L-9 0L-13 15Z',col,ink,2))
 if(k===4)N(16,j=>{let [l,z]=fn(Math.max(0,f-j*.012));spark(l,z+S(t*33+j)*j,1-j/16,gold)})})
}
if(group===3){
 if(k===0){globe(0,0,.21*w,u*1.1);pair(()=>A(319-150*q,0,.19-.33*q,u,()=>{path('M-75 7Q-70 -85 0 -84Q70 -82 75 7L96 26H-96Z',G(ice,blue),sky,4);line('M-72 5H74',ink,5);O(0,-28,24,blue,iv);globe(0,-28,0,.24)}))}
 if(k===1){row(3,(j,n)=>{let z=pop(.06+n*.148);A(164*j,242*(1-z),j*.13,.8,()=>{path('M-92 -137H92V137H-92Z',paper,gold,4);row(6,d=>line('M-64 '+(d*17-50)+'h124','#836957',2));globe(0,63,0,.62*pop(.32+n*.14))})})}
 if(k===2){let f=e(.07,.42);path('M-181 '+(-133*f)+'h362v'+266*f+'h-362Z',paper,brass);pair(()=>row(4,j=>line('M94 '+(j*32*f)+'h59','#996854',2)));globe(0,0,.58*(1-f),1.03*f);N(2,j=>A(0,(j?1:-1)*133*f,0,1,()=>{path('M-191 -13H191V13H-191Z',G(gold,paper),brass);pair(()=>O(192,0,12,brass))}))}
 if(k===3){N(12,(j,r)=>{let l=pop(.04+j*.038),a=r+q*1.5;A(244*C(a),128*S(a),a+P/2,l,()=>{path('M-28 -31H28V33H-28Z',j%2?blue:sky,ice);line('M-15 0H15M-15 9H10',iv,3)})});globe(0,0,-q,1.14*b)}
 if(k===4){N(7,n=>{let f=jet(.02+.062*n,.34);A(-171+57*n,380*(1-f)+16*S(n+t*7),0,1,()=>path('M-29 -122H29V122H-29Z',G(sky,blue),blue,1))});globe(0,0,.25*w,1.02*pop(.46))}
}
if(group===4){
 let a=[.41,.44,.55,.46,.39][k],f=e(a,.39),l=kick(a,.15)
 function smash(y){flash(0,y,a,brass);N(26,(n,r)=>A((165+9*n)*f*C(r),y+235*f*f-245*f*Math.abs(S(r)),r+n*f,Math.sin(P*Math.sqrt(f)),()=>path('M-15 1L0 -12L14 4L-4 9Z',n%2?brass:wine,ink)))}
 if(k===0){row(3,(d,j)=>row(3,(m,n)=>block(80+d*97+f*(178+89*j),m*62-140*S(P*f)+143*f*f,f*(n+3),.89*u)));let angle=-1.38+2.33*e(.04,.75);A(-45,-285,-angle,1,()=>{N(12,j=>O(0,20*j,10,null,steel,5));A(0,283,0,1,()=>O(0,0,80,iron73(),steel,3));line('M-51 269Q-43 235 -11 230',iv,5)});smash(0)}
 if(k===1){N(4,n=>block(0,126-n*54+44*f*n,0,u));hammer(0,-315+229*e(.12,.32)+126*f-35*l,0,1.28);smash(-31)}
 if(k===2){row(5,d=>block(d*106,101-210*S(P*f)+228*f*f,d*3*f,.89*u));hammer(-443+443*e(.04,.51),-116*S(q*P)+52*q,4*P*e(.04,.5)-.27*f,1.17);smash(75)}
 if(k===3){row(3,d=>block(d*95*(1-f),32-241*f*f,3*d*f,.89*u));pair(()=>hammer(390-331*e(.1,.36)+61*l,32,-P/2,1.12));smash(32)}
 if(k===4){row(5,d=>{let z=fly(.39+.085*Math.abs(d),.41);block(105*d,94-167*S(P*z),z*T,.89*u);pulse(.39+.085*Math.abs(d),105*d,87,gold)});hammer(0,-300+331*e(.12,.27)-175*f,-.3+.3*p,1.18);smash(64)}
}
function iron73(){return G(steel,'#545263','#20212d')}
c.restore()}

function ballad(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=179+(i<3?3:i<8?1:i+27),rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
switch(i){case 0:case 1:case 2: times(19,(j,p)=>{let t=.052+j*.09;wind(t,.14,2560,230,.37,p);string(t,112+j*12,.31,p,.28)});break
case 3:case 4:case 5:case 6:case 7: wind(.01,.8,230,2640,.41,0);hit(.82,225);times(31,(j,p)=>ring(.83+.65*rnd()**2,980+790*rnd(),p));break
case 8:
times(5,(j,p)=>{wind(.08+j*.085,.11,3700,620,.34,p);bell(.13+j*.085,420+j*100,.089,p,.13)});bend(.28,.75,218,1024,.067,0,2);hit(1.04,142);ring(1.04,807,0);break
case 9:
times(19,(j,p)=>wind(.34+j*.054,.082,1610,220,.36,p*.45));[659,988,1318,1108,880].forEach((f,j)=>{bend(.36+.22*j,.11,f,f*1.22,.098,j*.31-.67,1);string(.38+.22*j,f/2,.32,j*.31-.67,.6)});break
case 10:
times(3,(j,p)=>{let a=.38+j*.4;string(a,146.83*2**(j*.5),.79,j*.6-.6,.72);wind(a,.18,4420,360,.31,p);bell(a+.07,880+j*220,.113,p,.58)});break
case 11:
wind(.14,.33,180,3900,.36,-.64);times(3,j=>{let a=.44+j*.3;hit(a,178-j*27,j*.69-.69);times(9,(k,p)=>wind(a+k*.013,.034,4400,423,.44,p));bend(a,.42,990-j*175,360,.085,j*.6-.6)});break
case 12:
times(12,(j,p)=>{let a=.17+j*.09;bell(a,381+j*26,.14,p,.12,[1,2.65]);wind(a,.067,3800,540,.31,p)});bend(.22,1.06,96,336,.15,0,2);hit(1.3,163);ring(1.3,494,0);break
case 13:
hit(.1,216,-.6);wind(.19,1.06,420,2000,.36,x=>x-.54);ring(1.21,425,.42);times(21,j=>wind(1.22+j*.014,.071,4600,680,.29,.4));bend(1.71,.24,198,62,.49,.51);break
case 14:
times(5,(j,p)=>{let a=.11+j*.16;times(4,k=>wind(a+k*.03,.055,4420,1340,.37,p));bend(a+.11,.16,244+j*37,64,.34,p);string(a+.51,[196,247,294,392,494][j],.3,p,.44)});break
case 15:
times(73,(j,p)=>wind(.01+j*.017,.028,2700+rnd()*1200,430,.26,C(j*.084)*.65));times(2,(j,p)=>{bend(.94+j*.27,.23,236,72,.46,p);bell(1.03+j*.27,392+j*195,.123,p,.35)});break
case 16:
times(4,(j,p)=>{wind(.09+j*.31,.41,3080,280,.53,x=>x*.45+j*.4-.8);string(.46+j*.236,[330,392,494,660][j],.38,p,.62)});wind(.47,1.27,234,2460,.31,x=>x-.5);break
case 17:
times(5,j=>{let a=.36+j*.22;times(9,k=>wind(a+k*.019,.034,4380,750,.24,j*.32-.64));bell(a+.13,[330,440,554,660,880][j],.13,j*.32-.64,.48,[1,2.71,4.14])});break
case 18:
[392,523,659,784,988,880,784].forEach((f,j)=>{let a=.2+j*.168;string(a,f,.53,j*.19-.56,.75);bell(a+.018,f*2,.078,.4-j*.15,.61,[1,2.71])});break
case 19:
[392,494,587,554].forEach((f,j)=>{let a=.69+j*.24;string(a,f,.79,j*.31-.5,.51);bend(a,.24,f,j===3?355:f,.1,.31)});wind(1.47,.19,3200,300,.4,.5);break
case 20:
[329.63,440,554,659,880].forEach((f,j)=>{let a=.08+j*.385;string(a,f,.61,j*.34-.71,.45);bend(a,.105,f*.57,f*1.6,.2,j*.34-.71);spray(a,.09,8,j*.32-.64)});break
case 21:
times(4,(j,p)=>{let f=[293.66,369.99,440,587.33][j];string(.32+j*.24,f,.5,p,.97);string(.38+j*.24,f*2,.28,-p,.87);bend(.44+j*.24,.64,f*.97,f,.071,p,1)});break
case 22:
[440,554,659,880,659,554,440,392,330,392,440,554].forEach((f,j)=>{string(.05+j*.136,f,.44,C(j*.81)*.75,.49);wind(.06+j*.136,.089,2510,590,.17,0)});break
case 23:
times(4,(j,p)=>{bell(.17+j*.153,290+j*34,.18,p,.24,[1,1.48,2.44]);wind(.17+j*.153,.09,2800,430,.27,p)});wind(.84,.49,460,2650,.58,.4);ring(1.34,523,.3);brass(1.34,261,.56,-.2);break
case 24:
times(6,(j,p)=>{let a=.11+j*.285;bell(a,225,.3,p,.22,[1,1.85,3.1]);bell(a+.093,339,.24,-p,.17,[1,2.26]);wind(a,.12,2250,320,.24,p)});break
case 25:
wind(.03,1.92,278,1320,.31,x=>x-.5);times(4,(j,p)=>{spray(.14+j*.42,.22,11,p);brass(.22+j*.33,[196,294,247,392][j],.43,p);string(.24+j*.33,196,.29,p,.38)});break
case 26:
times(2,(j,p)=>{wind(.37+j*.12,.58,280,3360,.55,p);bell(1+j*.063,242+j*102,.43,p,.29,[1,1.72,3.52]);brass(1.13+j*.18,220+j*110,.63,p)});break
case 27:
times(9,(j,p)=>{let a=.05+j*.045;bell(a,320+j*32,.19,p,.14,[1,2.4]);bell(1.05+j*.068,354-j*24,.29,p,.26,[1,1.77,3.6]);wind(1.07+j*.068,.1,2040,440,.35,p)});hit(1.1,198);break
}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function custom(i,ac){if(i===-1)return ballad(21,ac);
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=84269+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
const seq=(n,t,d,fn)=>times(n,j=>fn(t+j*d,j,(j/(n-1)-.5)*1.22))
function voice(t,f,d,p,v=.12){layer(t,d,p,(x,y)=>v*S(Math.PI*y)**.6*(S(tau*f*x+.24*S(34*x)+.13*S(2*tau*f*x))+.19*S(3*tau*f*x)))}
function wood(t,p,f){bell(t,f,.25,p,.23,[1,1.84,3.22]);wind(t,.05,3960,515,.42,p)}
function flakes(t,p){times(18,()=>{let b=t+.51*rnd()**2;bell(b,1070+1380*rnd()**2,.073,p+.43*rnd(),.22,[1,1.45,3.1])})}
const ratchet=(n,a,d,f)=>seq(n,a,d,(x,j,p)=>{wood(x,p,f+j%2*140);wind(x,.042,6400,830,.3,p)}),roll=(x,p,f)=>{wood(x,p,f);wood(x+.047,p,f*1.24);bend(x,.18,147,49,.24,p)},harp=(x,d,notes)=>seq(notes.length,x,d,(a,j,p)=>{string(a,notes[j],.51,p,.65);bell(a+.012,notes[j]*2,.11,p,.49)})

let g=Math.floor(i/5),k=i%5,a=[.54,1.07,.62,1.04,.85,1.26,.72,1.06,1.19,1.08,.54,.65,.73,.81,.96,.86,.67,.92,1.11,1,.82,.88,1.1,.92,.78][i]
if(g===0){
 let f=[430,354,530,486,393][k]
 wind(.07,.43,420,2100,.35,p=>p-.5)
 times(3+k%2,(j,p)=>{let x=a+.134*j;let z=f*(1-.052*j);bend(x,.128,z,z*.61,.18,p*.5);bend(x,.132,z*2.02,z*1.41,.072,p);wind(x,.087,1360,412,.33,p)})
 if(k===3){wind(.99,.058,4800,1310,1,0);wind(1.12,.049,5240,2200,.89,.14);hit(1.04,211)}
 else times(2,(j,p)=>bell(a-.07+j*.068,f*(2+j),.12,p))
}
if(g===1){
 let f=[247,294,220,330,262][k]
 wind(.02,1.46,330,3100,.25,p=>S(6*p))
 times(5+k,(j,p)=>{let x=.13+j*[.17,.19,.126,.1,.135][k],z=f*[1,1.25,1.5,2,2.5,3,2.5,2,1.5][j];string(x,z,.64,p,.81);bell(x+.041,z*2,.047,-p)})
 bend(a,.64,168,61,.2,0);modal(a,f,.17,0,.75,[1,2.01,3,5.01])
}
if(g===2){
 times(11,(j,p)=>{let x=.09+j*.118;let z=249*2**((j+1+(j%3===2?-3:0))/12);modal(x,z,.123,p,.19,[1,2.7,4.1]);wind(x,.041,3000,712,.45,p)})
 if(!k)times(5,(j,p)=>bell(.62+j*.214,422+143*j,.094,p,.27))
 if(k===1)bend(.38,1.31,247,992,.095,0,1.3)
 if(k===2){wind(1,.54,211,4810,.49,p=>p*2-1);hit(1.53,126)}
 if(k===3)times(6,(j,p)=>bend(.51+j*.18,.092,887,1201,.086,p))
 if(k===4)times(13,(j,p)=>bell(.56+.076*j,560*2**(j/10),.073,p,.24))
 bell(1.57,1047,.165);bell(1.62,1568,.09)
}
if(g===3){
 let f=[196,277,220,294,247][k];times(4,(j,p)=>{let z=f*[1,1.5,2,2.5][j];bend(.1+.129*j,1.36,z,z*1.004,.115,p,1);bell(a+j*.065,z,.087,-p)})
 if(k===1)times(3,j=>hit(.66+j*.28,162));else wind(.06,a,2600,470,.47,p=>p-.5)
 if(k===2)times(14,j=>wind(.15+.044*j,.032,2400,342,.44,0))
}
if(g===4){
 wind(a-.52,.56,280,2900,.68,p=>2*p-1)
 if(k===0||k===2)times(6,(j,p)=>modal(.1+j*.111,411+j*39,.079,p,.19,[1,2.38,4.91]))
 hit(a,155);bend(a,.65,94,28,.41);wind(a,.28,5860,88,.96,0)
 times(19,(j,p)=>{let x=a+j*.033;wind(x,.081,1734+rnd()*850,88,.54,p);bend(x,.11,147+86*rnd(),46,.11,p)})
 if(k===4)times(2,(j,p)=>hit(a+.17*(j+1),99,p))
 else modal(a,[132,189,266,326][k],.15,0,.77,[1,2.74,4.21])
}
seq(5,1.65,.174,(a,j,p)=>string(a,[494,587,740,659,494][j],.13,p,.58));let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

src["bh12"]={custom,soundIndex:7,draw(c,t){ctx=c;try{draw(7,t)}finally{ctx=null}}};
})();

// SeventyFour
;(()=>{let ctx,variant=0;
function draw(i,t){
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13

c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(1.367,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
const frost='#a4efff', dusk='#635398', sand='#f1bd65',sea='#438eb0'
function band(fn,h,l=0,b=1){let d=new Path2D();for(let i=0;i<=50;i++){let [x,y]=fn(i/50);i?d.lineTo(x,y):d.moveTo(x,y)}for(let i=50;i>=0;i--){let [x,y]=fn(i/50,true);d.lineTo(x,y)}d.closePath();path(d,h,l,b)}
function arc51(R,a,b,h,width=3){let p=new Path2D;p.arc(0,0,R,a,b);path(p,null,h,width)}
function grin58(x,y,r,s,b,n){A(x,y,r,s,()=>{
let h=[gold,rose,lilac,mint,iv][n];O(0,0,109,'#22192dd9',h,4);arc51(98,.32,1.91,h,1.4)
A(-39,-24,-.19,1,()=>line('M-21 0H18',h,6));line('M17 -24Q39 -46 60 -24',h,6)
let d=new Path2D;d.moveTo(-57,19);d.quadraticCurveTo(5,42-22*b,59,3);d.quadraticCurveTo(7,42+91*b,-57,19);path(d,wine,h,4)
fade(b,()=>line('M-31 28Q12 40 39 19',iv,5));pair(()=>line('M61 0l-5 9M71 -2l-5 9',rose,3))
})}
const honey='#ffd540',black='#121123'
function flower(x,y,r,s,inv=false){
 A(x,y,r,s,()=>{
 let h=inv?honey:black
 N(5,(n,a)=>A(0,0,a,1,()=>{
 path('M0 4C-6 -8 -47 -21 -34 -57C-25 -80 26 -81 34 -54Q47 -21 0 4Z',h,inv?ink:honey,2)
 line('M0 -11Q-7 -29 -5 -47',inv?'#eaa12a':'#393049',2)
 }))
 O(0,0,21,inv?black:honey,black,2);N(8,(n,a)=>O(13*C(a),13*S(a),2,inv?gold:'#ce8c1c'))
 })}
function coin(x,y,r,s){A(x,y,0,s,()=>{c.scale(.11+.89*Math.abs(C(r)),1);O(0,0,55,metal(),ink,4);O(0,0,44,null,'#974725',4);path('M0 -34L24 0L0 34L-24 0Z','#9a5322',iv,3);line('M-30 -25L-19 -34',ice,3)})}
function stock(x,y,r,s){A(x,y,r,s,()=>{path('M-58 -83H58V83H-58Z',G('#598676',ink),gold,4);path('M-48 -73H48V73H-48Z',null,iv);coin(0,0,0,.59)})}
function globe(x,y,r,s){
 A(x,y,r,s,()=>{
 O(0,0,84,G('#60b3e5','#18335c'),ice,3)
 path('M-64 -46L-31 -68L-4 -43L-25 -18L-33 -2L-50 -14ZM-32 0L1 12L-22 57L-33 32ZM4 -28L40 -55L74 -22L53 -1L24 -8L43 21L14 54L3 17Z',ice)
 for(let j of [-1,1]){oval(0,j*35,75,9,sky);oval(0,0,33+13*j,83,sky)}
 line('M-83 0H83',iv)
 })}
let group=Math.floor(i/5),end=e(.81,.19),p=jet(.04,.38),b=pop(.36),beat=kick(.28,.58),laugh=beat*(.75+.25*S(54*t)),shake=beat*S(43*t)
function flash(x,y,a,h){let f=fly(a,.31);if(f>0&&f<1)fade(1-f,()=>N(13,(j,r)=>A(x+C(r)*f*169,y+S(r)*f*139,r,1,()=>path('M0 0L36 -3L45 0L32 3Z',j%3?h:iv))))}
const glove=G('#fff6ce','#efad79','#b35b53'),edge='#44253c';
function hand(mode){
 path('M-37 112L-38 63Q-77 19 -55 -29L41 -31Q68 -12 48 31L32 66L34 115Z',glove,edge,4)
 for(let j=3;j>=0;j--){
 let len=[103,120,105,80][j],open=mode===3||j===0||mode===1&&j===1
 let tilt=mode===3?(j-1.45)*.23:mode===1?(j-.5)*.38:mode===2?-.8*(1-e(.31,.07)):0
 A(-42+j*28,-21+j*3,tilt,1,()=>{
 if(open){c.scale(1,len/100);path('M-15 11L-13 -84C-13 -106 13 -106 14 -84L15 8',glove,edge,3.6);line('M-7 -53Q-1 -57 6 -54','#b06550',2);line('M-8 -80L-8 -69',iv,3)}
 else path('M-14 -10Q-13 -31 12 -22Q23 -13 11 15Q4 26 -12 14Z',glove,edge,3)
 })
 }
 path('M-47 42Q-85 4 -50 -12L-6 -6Q11 3 -4 14L-31 16Q-12 23 -12 42',glove,edge,3.5)
 line('M-10 52Q7 35 24 29','#974850',2)
 path('M-45 78L43 73L50 112L-46 118Z',G(iv,'#c6a49e'),edge,4)
 path('M-53 103L54 98L73 187L-77 187Z',G('#67273b','#30213a','#18182b'),edge,4)
 line('M-51 111L54 106M-53 118L55 113',gold,2);O(30,88,6,gold,edge)
}
function hammer(x,y,r,s){A(x,y,r,s,()=>{
path('M-12 -17L-9 160H10L13 -17Z',G('#bd6936','#633128','#2c2022'),ink,4);line('M-6 24L-3 143',brass,2);N(6,n=>line('M-10 '+(98+n*10)+'l21 4','#a54a30',6))
path('M-92 -30L-71 -55H95V23L73 47H-92Z',G('#dad0b9','#74767c','#34313a'),ink,5)
path('M-92 -30L-71 -55H95L73 -30Z','#eee0bf');path('M73 -30L95 -55V23L73 47Z','#392f32')
for(let j of [-64,41]){path('M'+j+' -20h24v54h-24Z',ink,'#ae9987',3)}
N(25,n=>O(-32+(n*43%66),-20+n*37%55,1+n%2,'#25253299'));line('M-88 42H68',gold,2)
})}
function block(x,y,r,s){A(x,y,r,s,()=>{path('M-58 -26L-44 -40H57V20L42 34H-58Z',G('#ecb091','#7a402d'),ink,3);path('M-58 -26L-44 -40H57L42 -26Z',paper);path('M42 -26L57 -40V20L42 34Z','#48242c')})}
function sign(x,y,r,s,h){
 A(x,y,r,s,()=>{
 let d='M-39 63Q-66 38 -56 0Q-54 -14 -41 -15L-66 -97C-72 -118 -49 -125 -41 -104L-9 -27L14 -115C20 -135 43 -129 39 -107L23 -29Q42 -34 46 -12Q62 -11 63 7Q64 56 22 71Q-14 84 -39 63Z'
 path(d,'#191527ea',h,4.5)
 line('M-41 -15Q-9 -15 5 -4Q16 8 2 15L-19 15Q-1 22 1 42M23 -29L13 3Q10 19 26 20Q37 19 46 -12M37 12Q36 31 56 25',h,4.2)
 })
}
if(group===0){
 let h=[lilac,gold,rose,mint,iv][k],l=e(.12,.43),g=shake*.085
 let size=[1.19,1.29,1.09,1.25,1.15][k]*u
 if(k===2)pair(()=>{let f=pop(.05);line('M'+(231*f)+' -100v-54h-47M'+231*f+' 100v54h-47',rose,3)})
 grin58(k===1?24*w:0,-24+13*shake+(k===4?150*(1-p):0),g+.12*w,size,laugh,[2,0,1,3,4][k])
 pair(d=>{
 let j=d>0?1:0,a=[.18,.09+j*.24,.23,.13,.1+j*.13][k],m=pop(a),wob=kick(a+.19,.26)+.73*kick(.8+j*.18,.31)
 let x=[148+133*(1-m),158-34*wob,138,170+42*S(P*l),159+16*S(22*t)][k]
 let y=[60+156*(1-m),230-184*m-28*wob,112-62*m,155*C(P*l)+139*l,210-170*m-62*Math.abs(S(11*t+j))*beat][k]
 sign(x,y,[.38+g,.43-.53*wob,.21+.66*(1-m),.11+T*l,.34+.18*S(t*22+j)][k],m*(k===2?.78:.89),h)
 if(k===0||k===4)N(3,n=>A(x+56,y-94,(n-1)*.61-.42,wob,()=>line('M10 0H37',h,4)))
 })
 if(k===2)fade(kick(.52,.09)*.73,()=>path('M-230 -154H230V154H-230Z',iv))
}
if(group===1){
 if(k===0){pair(()=>N(5,n=>{let m=pop(.045+n*.082);flower((62+n*52)*m,87*C(n*.87+t*4),t+n,.57*m,n%2)}));flower(0,0,-.67*q,1.69*b,true)}
 if(k===1){let l=e(.22,.54);flower(0,0,-.7*t,2.24*u,true);A(-417*(1-l),-94*S(l*P),-.7*t,2.24*u,()=>{O(0,0,77,black,honey);flower(0,0,0,1);flower(0,0,.6,.52*pop(.64),true)})}
 if(k===2){N(5,(n,r)=>{let m=jet(.05+n*.07,.38),a=r+2*(1-m)-1.57;flower((373-231*m)*C(a),(311-196*m)*S(a),r+4*m,.76*m,n%2)});flower(0,0,.31*t,1.17*pop(.46),true)}
 if(k===3){let f=e(.09,.69);pair(d=>{let a=P*f;flower(171*C(a),d*74*S(a),d*3*f,(1.38+.4*d*S(a))*u,d===1)});flash(0,0,.42,honey)}
 if(k===4){flower(0,0,-.47*t,2.12*u);N(5,(n,r)=>{let a=r+1.55*q,m=jet(.14+n*.059,.42);flower((354-354*m)*C(a),(310-310*m)*S(a),a,.65*m*(1-e(.54,.24)),true)});flower(0,0,.55*t,1.42*pop(.54),true)}
}
if(group===2){
 fade(.32*u,()=>row(5,j=>line('M-269 '+j*61+'h538',sky,1)))
 row(11,(d,j)=>{let f=pop(.014+j*.059),y=95-j*20-(j>7?38*e(.81+.041*(j-8),.32):0)+36*S(j*2),h=j%3===2?red:mint;A(d*49,y,0,f,()=>{line('M0 -49V49',h,3);path('M-13 -29H13V29H-13Z',ink,h,4)})})
 let f=.74*e(.16,.66)+.26*e(.81,.42),h=[jade,'#55c7ff','#c998ff','#ff857c',jade][k]
 let fn=x=>[-269+531*x,[167-189*x,161-207*x*x-12*S(x*T),165-185*x+12*S(4*P*x),159-180*x+13*S(19*x),165-230*x**1.74][k]]
 let [x,y]=fn(f),[l,z]=fn(Math.max(0,f-.01))
 fade(7*f,()=>{trace(fn,ink,11,f);trace(fn,h,k===2?6:4,f)
 if(k===1||k===4){glow(x,y,49,h);N(14,n=>{let [a,b]=fn(Math.max(0,f-.008*n));O(a,b+n*S(t*37+n),2.5-n*.14,h)})}
 if(k===3)N(5,j=>{if(f>j*.2)O(...fn(j*.2),5,ink,h,3)})
 A(x,y,Math.atan2(y-z,x-l),1+.28*kick(.65,.28),()=>path('M22 0L-13 -14L-9 0L-13 14Z',h,ink,2))})
}
function stamp(x,y,r,s){
 A(x,y,r,s,()=>{path('M-28 -66Q-38 -39 -19 -12L-54 6V24H54V6L19 -12Q38 -39 28 -66Z',G(ice,blue,ink),ice,3);oval(0,-65,28,9,ice,sky);line('M-52 10H52',ice,3);line('M-18 -42L-13 -22',sky,4)})
}
function emblem(s){
 A(0,0,0,s,()=>{O(0,0,20,null,ice);O(0,0,11,null,ice,1.2);line('M-20 0H20M0 -20V20M-14 -14L14 14M-14 14L14 -14',ice,1.2)
 pair(()=>N(6,j=>{let a=.25+j*.35;A(28*S(a),28*C(a),-a,1,()=>path('M0 0Q1 9 12 7Q8 0 0 0Q5 -7 11 -5Q7 1 0 0',ice))}))})
}
if(group===3){
 let fan=jet(.04,.36),strike=[.34,.41,.3,.44,.31][k],f=e(strike-.137,.137),release=e(strike,.15),start=-286+193*fan
 let order=[[1,0,0,1],[0,0,0,0],[0,1,2,3],[0,1,1,0],[0,1,2,3]][k]
 let loc=j=>{let d=j-1.5;return [d*(k===4?105:95)*fan,54+(k===1?0:19*d*d)]}
 if(k===3)N(3,(j,r)=>{let fn=x=>[224*C(r+6*x),110*S(r+6*x)+12];fade(1-release,()=>{trace(fn,sky,2,f);spark(...fn(f),1.25,ice)})})
 N(4,j=>{let [x,y]=loc(j),a=strike+order[j]*(k===4?.126:.083),l=pop(a)
 A(x,y+187*(1-fan)+12*kick(a,.12),k===1?0:(j-1.5)*.166*fan,u,()=>{
 c.scale(k===1?.05+.95*Math.abs(C(P*e(a-.05,.23))):1,1)
 path('M-41 -60H41V60H-41Z',G('#3b8cb9','#183452'),ice,3);line('M-34 -52H34V52H-34Z',sky,1)
 if(!l)line('M0 -18L17 13H-17Z',sky,2)
 else {emblem(l);line('M-12 39H12',ice,2)}
 })
 if(k!==4)fade(kick(a-.055,.23),()=>trace(m=>[x*m,-54+(y+54)*m-27*S(P*m)],ice,3,e(a-.06,.08)))
 })
 if(k===4){let l=fly(.31,.378),m=3*l;stamp(105*(m-1.5),-25-73*Math.abs(S(P*m))-198*(1-f)-176*e(.72,.19),.08*S(m*T),u*.85)}
 else stamp(k===2?-110+220*e(.23,.43):0,start+48*f-48*release,k===3?T*e(.02,.4):.13*(1-f),u*(1.16-.17*kick(strike,.13)))
 pair(()=>N(10,j=>{let a=.12+j*.15;A(225+50*S(a),133-24*j,-.9+.058*j,pop(.19+j*.048),()=>path('M0 0Q-11 -19 8 -27Q11 -8 0 0Q19 -16 31 -8Q19 4 0 0',sky))}))
}
if(group===4){
 let a=[.39,.24,.46,.38,.34][k],f=e(a,.42)
 function shatter(x,y,at){let m=fly(at,.43);if(!m||m===1)return;N(19,(n,r)=>A(x+231*m*C(r),y+201*m*m-262*m*Math.abs(S(r)),n*m,S(P*m),()=>path('M-13 0L1 -10L15 3L0 10Z',n%2?brass:paper,ink)))}
 if(k===0){row(4,(d,j)=>block(101*d+183*f,70-158*S(P*f)+211*f*f,d*4*f,u*.91));A(-141,-219,1.13-2.44*e(.06,.69),1,()=>{line('M0 0V259',steel,8);A(0,278,0,1,()=>{O(0,0,67,G(steel,'#484455',ink),ice,3);line('M-45 -16Q-32 -48 1 -48',ice,4)})});shatter(-112,50,a)}
 if(k===1){row(6,(d,j)=>{let m=e(a+j*.086,.17);A(d*88,85,m*1.35,u,()=>block(0,-58,P/2,.93));shatter(d*88,74,a+j*.086)});hammer(-449+187*e(.02,.22)-193*f,-24,P/2,u)}
 if(k===2){row(5,d=>block(d*(103+51*f),79-190*S(f*P)*Math.abs(d)/2+159*f*f,3*d*f,.95*u));hammer(0,-310+325*e(.2,.26)-89*kick(.46,.28),-1.5*(1-e(.12,.34)),1.22);shatter(0,51,a)}
 if(k===3){row(3,d=>row(3,j=>{let m=e(a+.047*(d+1),.4);block(102*d+367*m,62*j-150*S(P*m)+201*m*m,(j+d)*3*m,.92*u)}));hammer(-451+412*e(.06,.32)-179*f,-2,P/2,1.07);shatter(-70,0,a)}
 if(k===4)pair(d=>{let x=a+(d+1)*.125,m=e(x,.31);row(2,j=>block(112+j*104+125*m,90-189*S(P*m)+186*m*m,5*j*m,.91*u));hammer(115,-303+328*e(x-.22,.22)-130*m,.58*(1-m)-.66*e(x-.2,.2),1.01);shatter(115,67,x)})
}
c.restore()}

function ballad(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=179+(i<3?3:i<8?1:i+27),rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
switch(i){case 0:case 1:case 2: times(19,(j,p)=>{let t=.052+j*.09;wind(t,.14,2560,230,.37,p);string(t,112+j*12,.31,p,.28)});break
case 3:case 4:case 5:case 6:case 7: wind(.01,.8,230,2640,.41,0);hit(.82,225);times(31,(j,p)=>ring(.83+.65*rnd()**2,980+790*rnd(),p));break
case 8:
times(5,(j,p)=>{wind(.08+j*.085,.11,3700,620,.34,p);bell(.13+j*.085,420+j*100,.089,p,.13)});bend(.28,.75,218,1024,.067,0,2);hit(1.04,142);ring(1.04,807,0);break
case 9:
times(19,(j,p)=>wind(.34+j*.054,.082,1610,220,.36,p*.45));[659,988,1318,1108,880].forEach((f,j)=>{bend(.36+.22*j,.11,f,f*1.22,.098,j*.31-.67,1);string(.38+.22*j,f/2,.32,j*.31-.67,.6)});break
case 10:
times(3,(j,p)=>{let a=.38+j*.4;string(a,146.83*2**(j*.5),.79,j*.6-.6,.72);wind(a,.18,4420,360,.31,p);bell(a+.07,880+j*220,.113,p,.58)});break
case 11:
wind(.14,.33,180,3900,.36,-.64);times(3,j=>{let a=.44+j*.3;hit(a,178-j*27,j*.69-.69);times(9,(k,p)=>wind(a+k*.013,.034,4400,423,.44,p));bend(a,.42,990-j*175,360,.085,j*.6-.6)});break
case 12:
times(12,(j,p)=>{let a=.17+j*.09;bell(a,381+j*26,.14,p,.12,[1,2.65]);wind(a,.067,3800,540,.31,p)});bend(.22,1.06,96,336,.15,0,2);hit(1.3,163);ring(1.3,494,0);break
case 13:
hit(.1,216,-.6);wind(.19,1.06,420,2000,.36,x=>x-.54);ring(1.21,425,.42);times(21,j=>wind(1.22+j*.014,.071,4600,680,.29,.4));bend(1.71,.24,198,62,.49,.51);break
case 14:
times(5,(j,p)=>{let a=.11+j*.16;times(4,k=>wind(a+k*.03,.055,4420,1340,.37,p));bend(a+.11,.16,244+j*37,64,.34,p);string(a+.51,[196,247,294,392,494][j],.3,p,.44)});break
case 15:
times(73,(j,p)=>wind(.01+j*.017,.028,2700+rnd()*1200,430,.26,C(j*.084)*.65));times(2,(j,p)=>{bend(.94+j*.27,.23,236,72,.46,p);bell(1.03+j*.27,392+j*195,.123,p,.35)});break
case 16:
times(4,(j,p)=>{wind(.09+j*.31,.41,3080,280,.53,x=>x*.45+j*.4-.8);string(.46+j*.236,[330,392,494,660][j],.38,p,.62)});wind(.47,1.27,234,2460,.31,x=>x-.5);break
case 17:
times(5,j=>{let a=.36+j*.22;times(9,k=>wind(a+k*.019,.034,4380,750,.24,j*.32-.64));bell(a+.13,[330,440,554,660,880][j],.13,j*.32-.64,.48,[1,2.71,4.14])});break
case 18:
[392,523,659,784,988,880,784].forEach((f,j)=>{let a=.2+j*.168;string(a,f,.53,j*.19-.56,.75);bell(a+.018,f*2,.078,.4-j*.15,.61,[1,2.71])});break
case 19:
[392,494,587,554].forEach((f,j)=>{let a=.69+j*.24;string(a,f,.79,j*.31-.5,.51);bend(a,.24,f,j===3?355:f,.1,.31)});wind(1.47,.19,3200,300,.4,.5);break
case 20:
[329.63,440,554,659,880].forEach((f,j)=>{let a=.08+j*.385;string(a,f,.61,j*.34-.71,.45);bend(a,.105,f*.57,f*1.6,.2,j*.34-.71);spray(a,.09,8,j*.32-.64)});break
case 21:
times(4,(j,p)=>{let f=[293.66,369.99,440,587.33][j];string(.32+j*.24,f,.5,p,.97);string(.38+j*.24,f*2,.28,-p,.87);bend(.44+j*.24,.64,f*.97,f,.071,p,1)});break
case 22:
[440,554,659,880,659,554,440,392,330,392,440,554].forEach((f,j)=>{string(.05+j*.136,f,.44,C(j*.81)*.75,.49);wind(.06+j*.136,.089,2510,590,.17,0)});break
case 23:
times(4,(j,p)=>{bell(.17+j*.153,290+j*34,.18,p,.24,[1,1.48,2.44]);wind(.17+j*.153,.09,2800,430,.27,p)});wind(.84,.49,460,2650,.58,.4);ring(1.34,523,.3);brass(1.34,261,.56,-.2);break
case 24:
times(6,(j,p)=>{let a=.11+j*.285;bell(a,225,.3,p,.22,[1,1.85,3.1]);bell(a+.093,339,.24,-p,.17,[1,2.26]);wind(a,.12,2250,320,.24,p)});break
case 25:
wind(.03,1.92,278,1320,.31,x=>x-.5);times(4,(j,p)=>{spray(.14+j*.42,.22,11,p);brass(.22+j*.33,[196,294,247,392][j],.43,p);string(.24+j*.33,196,.29,p,.38)});break
case 26:
times(2,(j,p)=>{wind(.37+j*.12,.58,280,3360,.55,p);bell(1+j*.063,242+j*102,.43,p,.29,[1,1.72,3.52]);brass(1.13+j*.18,220+j*110,.63,p)});break
case 27:
times(9,(j,p)=>{let a=.05+j*.045;bell(a,320+j*32,.19,p,.14,[1,2.4]);bell(1.05+j*.068,354-j*24,.29,p,.26,[1,1.77,3.6]);wind(1.07+j*.068,.1,2040,440,.35,p)});hit(1.1,198);break
}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function custom(i,ac){if(i===-1)return ballad(21,ac);
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=84269+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
const seq=(n,t,d,fn)=>times(n,j=>fn(t+j*d,j,(j/(n-1)-.5)*1.22))
function voice(t,f,d,p,v=.12){layer(t,d,p,(x,y)=>v*S(Math.PI*y)**.6*(S(tau*f*x+.24*S(34*x)+.13*S(2*tau*f*x))+.19*S(3*tau*f*x)))}
function wood(t,p,f){bell(t,f,.25,p,.23,[1,1.84,3.22]);wind(t,.05,3960,515,.42,p)}
function flakes(t,p){times(18,()=>{let b=t+.51*rnd()**2;bell(b,1070+1380*rnd()**2,.073,p+.43*rnd(),.22,[1,1.45,3.1])})}
const ratchet=(n,a,d,f)=>seq(n,a,d,(x,j,p)=>{wood(x,p,f+j%2*140);wind(x,.042,6400,830,.3,p)}),roll=(x,p,f)=>{wood(x,p,f);wood(x+.047,p,f*1.24);bend(x,.18,147,49,.24,p)},harp=(x,d,notes)=>seq(notes.length,x,d,(a,j,p)=>{string(a,notes[j],.51,p,.65);bell(a+.012,notes[j]*2,.11,p,.49)})

let g=Math.floor(i/5),k=i%5,a=[.54,.78,1.04,.95,.73, .82,1.22,1.01,.84,1.13, .44,.66,.82,.96,1.27, .68,.82,.6,.88,.62, .78,.48,.92,.76,.68][i]
if(g===0){
 let f=[430,354,530,486,393][k]
 wind(.07,.43,420,2100,.35,p=>p-.5)
 times(3+k%2,(j,p)=>{let x=a+.134*j;let z=f*(1-.052*j);bend(x,.128,z,z*.61,.18,p*.5);bend(x,.132,z*2.02,z*1.41,.072,p);wind(x,.087,1360,412,.33,p)})
 if(k===2){wind(.99,.058,4800,1310,1,0);wind(1.12,.049,5240,2200,.89,.14);hit(1.04,211)}
 else times(2,(j,p)=>bell(a-.07+j*.068,f*(2+j),.12,p))
}
if(g===1){
 let f=[247,294,220,330,262][k]
 wind(.02,1.46,330,3100,.25,p=>S(6*p))
 times(5+k,(j,p)=>{let x=.13+j*[.17,.19,.126,.1,.135][k],z=f*[1,1.25,1.5,2,2.5,3,2.5,2,1.5][j];string(x,z,.64,p,.81);bell(x+.041,z*2,.047,-p)})
 bend(a,.64,168,61,.2,0);modal(a,f,.17,0,.75,[1,2.01,3,5.01])
}
if(g===2){
 times(11,(j,p)=>{let x=.09+j*.118;let z=249*2**((j+1+(j%3===2?-3:0))/12);modal(x,z,.123,p,.19,[1,2.7,4.1]);wind(x,.041,3000,712,.45,p)})
 if(!k)times(5,(j,p)=>bell(.62+j*.214,422+143*j,.094,p,.27))
 if(k===1)bend(.38,1.31,247,992,.095,0,1.3)
 if(k===2){wind(1,.54,211,4810,.49,p=>p*2-1);hit(1.53,126)}
 if(k===3)times(6,(j,p)=>bend(.51+j*.18,.092,887,1201,.086,p))
 if(k===4)times(13,(j,p)=>bell(.56+.076*j,560*2**(j/10),.073,p,.24))
 bell(1.57,880+k*47,.165);bell(1.62,1568,.09)
}
if(g===3){
 let f=[196,277,220,294,247][k];times(4,(j,p)=>{let z=f*[1,1.5,2,2.5][j];bend(.1+.129*j,1.36,z,z*1.004,.115,p,1);bell(a+j*.065,z,.087,-p)})
 if(k===4||k===2)times(4,j=>{hit(a+j*(k===4?.252:.166),162);wind(a+j*(k===4?.252:.166),.072,2860,580,.49,0)});else wind(.06,a,2600,470,.47,p=>p-.5)
 if(k===2)times(14,j=>wind(.15+.044*j,.032,2400,342,.44,0))
}
if(g===4){
 wind(a-.52,.56,280,2900,.68,p=>2*p-1)
 if(k===0||k===2)times(6,(j,p)=>modal(.1+j*.111,411+j*39,.079,p,.19,[1,2.38,4.91]))
 hit(a,155);bend(a,.65,94,28,.41);wind(a,.28,5860,88,.96,0)
 times(19,(j,p)=>{let x=a+j*.033;wind(x,.081,1734+rnd()*850,88,.54,p);bend(x,.11,147+86*rnd(),46,.11,p)})
 if(k===4)hit(a+.5,166,.5)
 if(k===1)times(6,j=>hit(.48+j*.172,142));else modal(a,[132,189,266,326,220][k],.15,0,.77,[1,2.74,4.21])
}
if(i===1){seq(2,1.91,.36,(a,j,p)=>{bend(a,.146,410+84*j,982,.11,p);bell(a+.12,658+126*j,.09,p,.44)})}else{seq(5,1.73,.154,(a,j,p)=>bell(a,[494,554,659,740,988][j],.118,p,.59))};let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

src["bh08"]={custom,soundIndex:1,draw(c,t){ctx=c;try{draw(1,t)}finally{ctx=null}}};
src["bh13"]={custom,soundIndex:10,draw(c,t){ctx=c;try{draw(10,t)}finally{ctx=null}}};
})();

// SeventySix
;(()=>{let ctx,variant=0;
function draw(i,t){
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13

c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(1.367,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
const frost='#a4efff', dusk='#635398', sand='#f1bd65',sea='#438eb0'
function band(fn,h,l=0,b=1){let d=new Path2D();for(let i=0;i<=50;i++){let [x,y]=fn(i/50);i?d.lineTo(x,y):d.moveTo(x,y)}for(let i=50;i>=0;i--){let [x,y]=fn(i/50,true);d.lineTo(x,y)}d.closePath();path(d,h,l,b)}
function stamp(x,y,r,s){
 A(x,y,r,s,()=>{path('M-28 -66Q-38 -39 -19 -12L-54 6V24H54V6L19 -12Q38 -39 28 -66Z',G(ice,blue,ink),ice,3);oval(0,-65,28,9,ice,sky);line('M-52 10H52',ice,3);line('M-18 -42L-13 -22',sky,4)})
}
const g=Math.floor(i/5),p=jet(.04,.38),exit=e(.83,.17),at=[.47,.56,.4,.52,.44,.43,.5,.45,.54,.59,.37,.45,.49,.54,.47,.49,.49,.49,.49,.49,.49,.46,.48,.51,.55][i],hit=kick(at,.16),b=jet(at,.42)
function sparks(x,y,a,h,n=24){let m=fly(a,.39);if(m<=0||m>=1)return;N(n,(j,r)=>{let d=(105+146*S(j*23)**2)*jet(a,.38);A(x+d*C(r),y+d*S(r)*.69+68*m*m,r,(1-m)*(.6+j%3*.39),()=>path('M-19 0L1 -2L13 0L1 2Z',j%3?h:iv))})}
function card(x,y,r,s,h=sky){A(x,y,r,s,()=>{path('M-39 -55H39V55H-39Z',G('#233952',ink),h,3);line('M-32 -47H32V47H-32Z',h,1.4);path('M0 -24L19 0L0 24L-19 0Z',h)})}
function emblem(size,spin,leaf,grid){
 A(0,0,0,size,()=>{
 O(0,0,103,'#0b274cc9',ice,3)
 A(0,0,spin,1,()=>{
 N(3,n=>O(0,0,25*(n+1)*grid,null,ice,1.7))
 N(8,(n,r)=>A(0,0,r,grid,()=>line('M0 0V-102',ice,1.9)))
 fade(grid,()=>{path('M-79 -33L-56 -69L-26 -72L-8 -47L-27 -21L-42 -19L-37 7L-51 -4L-65 -28ZM-37 2L-6 16L-19 39L-16 68L-33 52L-46 21ZM5 -40L45 -75L80 -40L65 -13L48 -15L41 6L25 -22L16 -9L34 18L14 54L-3 30L-9 0L12 -9Z M50 47L74 33L70 61L54 63Z','#d7f5ffbf')})
 })
 pair(()=>{trace(m=>[144*S(m*2.49-.12),142*C(m*2.49-.12)],ice,3,leaf)
 N(12,j=>{let r=.08+j*.189;A(144*S(r),142*C(r),-r,cl(leaf*15-j),()=>path('M0 0Q8 25 35 22Q24 2 0 0Q5 -23 28 -21Q21 -4 0 0',ice))})})
 })
}
function mallet(x,y,r,s){A(x,y,r,s,()=>{
 path('M-15 -148H15V-18H-15Z',G('#664535','#432638'),gold,3);N(5,n=>line('M-14 '+(-133+n*13)+'l28 6',gold,2))
 path('M-59 -37H59V18H-59Z',G('#876ba2','#2b213e'),lilac,4);line('M-48 -33V15M48 -33V15',gold,3);path('M0 -27L18 -9L0 8L-18 -9Z',gold)
})}
function rage(x,y,s,r,h,v){A(x,y,r,s,()=>{
 glow(0,0,148,h);O(0,0,107,'#281524ed',h,5)
 pair(()=>{line('M16 -21L77 -49M22 -9Q52 18 68 -22',h,6);path('M27 -12L54 -23Q53 1 27 -12',iv)})
 A(0,47,0,1,()=>{c.scale(1,1+.6*v);path('M-52 14L-28 -16H28L52 14Z',iv,h,3);row(5,j=>line('M'+j*12+' -14v26',wine,2))})
})}
function cell(x,y,r,s,f,h){
 A(x,y,r,s,()=>{path('M-47 -98H-22V-115H22V-98H47V98H-47Z','#121e30ed',ice,4)
 N(5,j=>{let m=cl(5*f-j);path('M-35 '+(83-j*35)+'h'+(70*m)+'v-26h'+(-70*m)+'Z',j===4?iv:h)})
 if(f>=.995)glow(0,-83,68,h)})
}
const brassLight='#ffe2a3',vio='#ceb4ff',rush=kick(at-.14,.28)
function sweep(fn,f,color,width=3){if(f<=0||f>=1)return;let tail=Math.max(0,f-.27);trace(m=>fn(tail+(f-tail)*m),color,width);spark(...fn(f),1.6,color)}
if(g===0){
 let a=e(.06,.57),l=e(.11,.49),spin=1-l
 function branch(f){let fn=m=>[144*S(m*2.49-.12),142*C(m*2.49-.12)];sweep(fn,f,ice,4);fade(S(P*f),()=>glow(...fn(f),62,sky))}
 if(k===0){emblem(1.06*pop(.07),-.52*spin,a,l);pair(()=>branch(a));fade(1-b,()=>trace(m=>[103*C(m*T),103*S(m*T)],ice,4,l))}
 if(k===1){let d=jet(.09,.51);pair(()=>{A(193*(1-d),0,0,1,()=>{c.beginPath();c.rect(-.5,-200,260,400);c.clip();emblem(u,0,a,p)});branch(a)});fade(hit,()=>line('M0 -111V111',ice,4))}
 if(k===2){A(0,0,0,1,()=>{c.scale(.08+.92*Math.abs(C(l*P)),1);emblem(1.05*p,-.23*spin,0,p)});pair(()=>{let f=e(.22,.4);trace(m=>[145*S(m*2.49-.12),142*C(m*2.49-.12)],ice,3,f);N(12,j=>{let r=.08+j*.189;A(145*S(r),142*C(r),-r,cl(f*15-j),()=>path('M0 0Q8 25 35 22Q24 2 0 0Q5 -23 28 -21Q21 -4 0 0',ice))});branch(f)})}
 if(k===3){let f=e(.04,.52);A(0,0,(f-1)*1.43,1,()=>{emblem(u,1.43*(1-f),f,l);pair(()=>branch(f))});sweep(m=>[190*C(T*m),64*S(T*m)],f,sky)}
 if(k===4){emblem(1.09*jet(.18,.36),.24*spin,e(.07,.35),l);pair(()=>{branch(e(.18,.4));N(9,n=>{let f=fly(.03+n*.032,.35);fade(S(P*f),()=>A(317-172*f,137-28*n-55*S(P*f),P*f-n*.18,1,()=>path('M-21 0Q0 -15 21 0Q0 15 -21 0',ice)))})})}
}
if(g===1){
 let travel=fly(at-.24,.24),z=travel**3,m=fly(at,.4),split=1-(1-m)**4+.29*e(.73,.58),shock=kick(at,.24)*S(143*t)
 let angle=[-.19,1.07,-.84,0,.58][k],sx=[-65,358,-283,0,192][k],sy=[-238,-106,-215,-254,-224][k]
 let x=sx*(1-z),y=sy*(1-z),r=angle+(1-z)*[.23,.79,-.81,-.15,.74][k]
 A(9*shock,15*hit+5*shock,0,1.39*jet(.02,.24),()=>{
 pair(d=>{let dx=[97,108+34*d,111,95,119][k]*split,dy=[-36,-8+24*d,26*d,-41,-25][k]*split+32*m*m
 A(dx,dy,[.62,-.54,.49*d,.83,.72][k]*split,1-.27*split,()=>{
 const seam='L'+(8*d)+' 62L'+(-7*d)+' 30L'+(6*d)+' -3L'+(-5*d)+' -41L0 -103'
 path('M0 -103L83 -78L73 25L43 72L0 105'+seam,G('#59487c','#2b2244','#130f29'),vio,3)
 path('M4 -96L76 -74L63 -62L11 -80Z','#b7a0e979')
 line('M12 -81L63 -65L55 19L29 59',gold,2.5)
 line('M0 105'+seam,hit>.1?ice:lav,2+4*hit)
 if(k===3||k===4)line('M20 -62L48 -51L43 0L21 33',lav,1.5)
 })})
 fade(1-split,()=>{path('M-30 -37L0 -56L30 -37L0 30Z',ink,gold,3);line('M0 -53V29',gold,2)})
 })
 if(k===4){let a=fly(.12,.17);fade(1-e(.29,.11),()=>mallet(-205*(1-a*a),-157*(1-a*a)-115*e(.29,.11),-.69,1));sparks(0,0,.29,lav,14)}
 if(travel>0&&travel<1)N(3,j=>fade(.12+.07*j,()=>mallet(sx*(1-z*(.46+j*.16)),sy*(1-z*(.46+j*.16)),r,1.17)))
 fade(1-e(at+.035,.16),()=>mallet(x-66*b*S(angle),y-106*b,r-.71*b,1.26))
 if(k===2)fade(hit,()=>line('M-216 -168L212 164',ice,7))
 if(k===3)fade(hit,()=>oval(0,5,1+286*b,1+85*b,vio))
 glow(0,0,156*hit+.01,vio);sparks(0,0,at,gold,42)
 if(m>0&&m<1)N(13,(j,a)=>A((173+j*13)*split*C(a),114*split*S(a)+147*m*m,j+9*m,S(P*Math.sqrt(m)),()=>path('M-14 -7L20 -3L-6 11Z',j%2?vio:gold,ink)))
}
if(g===2){
 let h='#ff5643',v=kick(at-.14,.59)*S(86*t),r=1.11+.29*hit+.24*kick(.88,.33)
 const face=(x,y,z)=>rage(x+6*v,y+7*v,z,.12*w,h,hit)
 if(k===0){row(7,d=>card(d*(52+85*b),55+7*d*d-408*b,.14*d+d*b,.96*u,h));face(0,221*(1-b),r*b)}
 if(k===1){pair(()=>row(3,(d,n)=>{let f=jet(.03+.045*n,.35);card(321-216*f+257*b+46*d,83*d-75*b,d*.23+1.5*b,u,h)}));face(0,0,p*(1-.56*e(.22,.2)+.61*b+.21*hit))}
 if(k===2){N(6,(j,a)=>{let z=a+5*q+2*b+2*e(.69,.64),l=1-.77*q+1.44*b;card(257*l*C(z),145*l*S(z),z+1.56,u*.77,h)});face(0,0,r*b)}
 if(k===3){row(5,(d,j)=>{let m=jet(.1+j*.075,.26);card(96*d*(1-m)+318*(1-m)*S(j),153*(1-m)-385*b,.21*d+m*d*.18+d*b,u,h)});face(0,-197*(1-b),r*b)}
 if(k===4){face(0,0,u*r);pair(()=>row(3,(d,j)=>{let a=jet(.05+j*.05,.29);card(357-227*a+302*b,d*91+45*d*b,-.17*d+2*b,.86*u,h)}))}
 sparks(0,0,at,h,26);fade(hit,()=>O(0,0,126+124*b,null,rose,3))
}
if(g===3){
 const l=e(.085,.11),m=e(.205,.11),power=e(.49,.095),f=e(.075,.415)
 pair(d=>{let a=d===-1?l:m,n=d===1?1:0,z=fly(.08+n*.057,.405-n*.057)
 let x=[99+263*(1-a),112,102,103+119*(1-p),116-17*power][k],y=[-21*hit,282*(1-a),21*S(P*z)*d,45*d*(1-f),0][k]
 let rot=[0,.22*(1-a),-.28*(1-power),.13*w*(1-f),.63*(1-a)][k]
 if(k===3)sweep(r=>[x+97*C(T*r),y+123*S(T*r)],z,mint)
 A(x,y,rot,1.07*(k===0?1:p),()=>cell(0,0,0,1+.05*hit+.09*kick(.87+n*.19,.22),k===2?cl(z*1.16):z,k===4?jade:mint))
 fade(f,()=>{let d=184+11*hit;line('M'+d+' 53l28 -61h-20l27 -57',mint,5)})
 if(k===1||k===4)fade(hit,()=>{N(3,j=>A(x,-117,j*.62-.62,1,()=>line('M0 -9V-46',iv,3)))})
 })
 if(k===2){N(3,j=>{let d=fly(.13+j*.102,.181);fade(S(P*d),()=>line('M-26 '+(72-124*d)+'l26 -26l26 26',ice,6))})}
 A(0,69-98*f-42*hit-27*kick(.69,.39)-18*kick(1.08,.28),0,f*(k===2?power:1),()=>path('M0 -58L37 -6H15V53H-15V-6H-37Z',mint,iv,2))
 glow(0,-54,(hit+kick(.76,.53))*96+.1,mint)
}
function spear(x,y,r,s){A(x,y,r,s,()=>{path('M-134 -4H12V4H-134Z','#92593a',gold,2);path('M-8 -19L62 0L-8 19L6 0Z',iv,ink,2);path('M6 0H60L-8 19Z',steel);line('M-12 -7V7M-20 -7V7',gold,4);path('M-21 3Q-46 28 -71 9L-57 28Q-33 33 -21 3',wine,rose,1)})}
if(g===4){
 let f=e(.06,.56),a=jet(at-.26,.26)
 N(4,(n,r)=>{let z=r+P/4+.34*f,d=234-42*f+386*b;card(d*C(z),d*.68*S(z),z+2*b,.79*u,rose)})
 A(0,0,.13*w,1.15*u*(1-.13*hit),()=>{path('M-78 -94H78L70 48L0 118L-70 48Z',G('#413948','#381e2b'),gold,4);line('M-60 -78H60L54 36L0 95L-54 36Z',jade,3);path('M0 -65L32 -6L0 49L-32 -6Z',gold);line('M0 -51V29',wine,5)})
 if(k===0){let fn=m=>[181*C(T*m-1.5),128*S(T*m-1.5)];sweep(fn,f,rose,6);spear(...fn(f),f*T,1.18*u)}
 if(k===1)spear(-421+438*a+437*b,-83+82*a+88*b,.19,1.42)
 if(k===2)pair(()=>spear(377-340*a+73*b,-163+208*a+.1*b,2.54+.31*b,1.1))
 if(k===3){let r=2.5+T*a;spear(173*C(r),131*S(r),r+1.59,1.2*u);sweep(m=>[173*C(2.5+T*m),131*S(2.5+T*m)],a,iv)}
 if(k===4)pair(()=>spear(119,-263+310*a-62*b,1.22,1.27))
 sparks(0,0,at,gold)
}
c.restore()}


function ballad(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=179+(i<3?3:i<8?1:i+27),rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
switch(i){case 0:case 1:case 2: times(19,(j,p)=>{let t=.052+j*.09;wind(t,.14,2560,230,.37,p);string(t,112+j*12,.31,p,.28)});break
case 3:case 4:case 5:case 6:case 7: wind(.01,.8,230,2640,.41,0);hit(.82,225);times(31,(j,p)=>ring(.83+.65*rnd()**2,980+790*rnd(),p));break
case 8:
times(5,(j,p)=>{wind(.08+j*.085,.11,3700,620,.34,p);bell(.13+j*.085,420+j*100,.089,p,.13)});bend(.28,.75,218,1024,.067,0,2);hit(1.04,142);ring(1.04,807,0);break
case 9:
times(19,(j,p)=>wind(.34+j*.054,.082,1610,220,.36,p*.45));[659,988,1318,1108,880].forEach((f,j)=>{bend(.36+.22*j,.11,f,f*1.22,.098,j*.31-.67,1);string(.38+.22*j,f/2,.32,j*.31-.67,.6)});break
case 10:
times(3,(j,p)=>{let a=.38+j*.4;string(a,146.83*2**(j*.5),.79,j*.6-.6,.72);wind(a,.18,4420,360,.31,p);bell(a+.07,880+j*220,.113,p,.58)});break
case 11:
wind(.14,.33,180,3900,.36,-.64);times(3,j=>{let a=.44+j*.3;hit(a,178-j*27,j*.69-.69);times(9,(k,p)=>wind(a+k*.013,.034,4400,423,.44,p));bend(a,.42,990-j*175,360,.085,j*.6-.6)});break
case 12:
times(12,(j,p)=>{let a=.17+j*.09;bell(a,381+j*26,.14,p,.12,[1,2.65]);wind(a,.067,3800,540,.31,p)});bend(.22,1.06,96,336,.15,0,2);hit(1.3,163);ring(1.3,494,0);break
case 13:
hit(.1,216,-.6);wind(.19,1.06,420,2000,.36,x=>x-.54);ring(1.21,425,.42);times(21,j=>wind(1.22+j*.014,.071,4600,680,.29,.4));bend(1.71,.24,198,62,.49,.51);break
case 14:
times(5,(j,p)=>{let a=.11+j*.16;times(4,k=>wind(a+k*.03,.055,4420,1340,.37,p));bend(a+.11,.16,244+j*37,64,.34,p);string(a+.51,[196,247,294,392,494][j],.3,p,.44)});break
case 15:
times(73,(j,p)=>wind(.01+j*.017,.028,2700+rnd()*1200,430,.26,C(j*.084)*.65));times(2,(j,p)=>{bend(.94+j*.27,.23,236,72,.46,p);bell(1.03+j*.27,392+j*195,.123,p,.35)});break
case 16:
times(4,(j,p)=>{wind(.09+j*.31,.41,3080,280,.53,x=>x*.45+j*.4-.8);string(.46+j*.236,[330,392,494,660][j],.38,p,.62)});wind(.47,1.27,234,2460,.31,x=>x-.5);break
case 17:
times(5,j=>{let a=.36+j*.22;times(9,k=>wind(a+k*.019,.034,4380,750,.24,j*.32-.64));bell(a+.13,[330,440,554,660,880][j],.13,j*.32-.64,.48,[1,2.71,4.14])});break
case 18:
[392,523,659,784,988,880,784].forEach((f,j)=>{let a=.2+j*.168;string(a,f,.53,j*.19-.56,.75);bell(a+.018,f*2,.078,.4-j*.15,.61,[1,2.71])});break
case 19:
[392,494,587,554].forEach((f,j)=>{let a=.69+j*.24;string(a,f,.79,j*.31-.5,.51);bend(a,.24,f,j===3?355:f,.1,.31)});wind(1.47,.19,3200,300,.4,.5);break
case 20:
[329.63,440,554,659,880].forEach((f,j)=>{let a=.08+j*.385;string(a,f,.61,j*.34-.71,.45);bend(a,.105,f*.57,f*1.6,.2,j*.34-.71);spray(a,.09,8,j*.32-.64)});break
case 21:
times(4,(j,p)=>{let f=[293.66,369.99,440,587.33][j];string(.32+j*.24,f,.5,p,.97);string(.38+j*.24,f*2,.28,-p,.87);bend(.44+j*.24,.64,f*.97,f,.071,p,1)});break
case 22:
[440,554,659,880,659,554,440,392,330,392,440,554].forEach((f,j)=>{string(.05+j*.136,f,.44,C(j*.81)*.75,.49);wind(.06+j*.136,.089,2510,590,.17,0)});break
case 23:
times(4,(j,p)=>{bell(.17+j*.153,290+j*34,.18,p,.24,[1,1.48,2.44]);wind(.17+j*.153,.09,2800,430,.27,p)});wind(.84,.49,460,2650,.58,.4);ring(1.34,523,.3);brass(1.34,261,.56,-.2);break
case 24:
times(6,(j,p)=>{let a=.11+j*.285;bell(a,225,.3,p,.22,[1,1.85,3.1]);bell(a+.093,339,.24,-p,.17,[1,2.26]);wind(a,.12,2250,320,.24,p)});break
case 25:
wind(.03,1.92,278,1320,.31,x=>x-.5);times(4,(j,p)=>{spray(.14+j*.42,.22,11,p);brass(.22+j*.33,[196,294,247,392][j],.43,p);string(.24+j*.33,196,.29,p,.38)});break
case 26:
times(2,(j,p)=>{wind(.37+j*.12,.58,280,3360,.55,p);bell(1+j*.063,242+j*102,.43,p,.29,[1,1.72,3.52]);brass(1.13+j*.18,220+j*110,.63,p)});break
case 27:
times(9,(j,p)=>{let a=.05+j*.045;bell(a,320+j*32,.19,p,.14,[1,2.4]);bell(1.05+j*.068,354-j*24,.29,p,.26,[1,1.77,3.6]);wind(1.07+j*.068,.1,2040,440,.35,p)});hit(1.1,198);break
}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function custom(i,ac){if(i===-1)return ballad(21,ac);
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=84269+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
const seq=(n,t,d,fn)=>times(n,j=>fn(t+j*d,j,(j/(n-1)-.5)*1.22))
function voice(t,f,d,p,v=.12){layer(t,d,p,(x,y)=>v*S(Math.PI*y)**.6*(S(tau*f*x+.24*S(34*x)+.13*S(2*tau*f*x))+.19*S(3*tau*f*x)))}
function wood(t,p,f){bell(t,f,.25,p,.23,[1,1.84,3.22]);wind(t,.05,3960,515,.42,p)}
function flakes(t,p){times(18,()=>{let b=t+.51*rnd()**2;bell(b,1070+1380*rnd()**2,.073,p+.43*rnd(),.22,[1,1.45,3.1])})}
const ratchet=(n,a,d,f)=>seq(n,a,d,(x,j,p)=>{wood(x,p,f+j%2*140);wind(x,.042,6400,830,.3,p)}),roll=(x,p,f)=>{wood(x,p,f);wood(x+.047,p,f*1.24);bend(x,.18,147,49,.24,p)},harp=(x,d,notes)=>seq(notes.length,x,d,(a,j,p)=>{string(a,notes[j],.51,p,.65);bell(a+.012,notes[j]*2,.11,p,.49)})

const g=Math.floor(i/5),k=i%5,a=2*[.47,.56,.4,.52,.44,.43,.5,.45,.54,.59,.37,.45,.49,.54,.47,.49,.49,.49,.49,.49,.49,.46,.48,.51,.55][i]
if(g===0){
 let f=[262,294,220,330,247][k]
 wind(.06,a,363,2830,.4,p=>.71*S(p*6))
 times(6,(j,p)=>{let x=.12+j*(a-.1)/6;string(x,f*[1,1.25,1.5,2,2.5,3][j],.42,p,.41)})
 times(4,(j,p)=>{let z=f*[1,1.5,2,2.5][j];bell(a+.043*j,z,.129,p,.85);bend(.14+j*.11,1.52,z*.99,z,.083,p,1.5)})
 if(k===2)wind(.17,.72,4200,170,.59,0)
 if(k===3)bell(a-.32,1320,.095,.6)
}
if(g===1){
 wind(a-.43,.47,187,4400,.92,p=>(p-.5)*(k===1?-1.7:1.7))
 hit(a,212);bend(a,.67,177,27,.69);wind(a,.24,7270,98,1.07,0)
 let base=[185,229,460,133,270][k]
 modal(a,base,.38,0,.8,[1,1.43,2.75,4.17])
 times(22,(n,p)=>{let x=a+.013*n+.001*n*n;wind(x,.058,4780,690,.46,p);bend(x,.084,947+710*rnd(),211,.1,p)})
 if(k===4){hit(.58,177);modal(.58,330,.29,0,.51,[1,1.54,3.77])}
 if(k===3)wind(a-.63,.66,80,390,.76,0)
 if(k===2)bend(a,.64,1600,100,.108,.48)
}
if(g===2){
 bend(.06,a,39,142,.28,0,1);wind(.09,a,210,1910,.46,0)
 times(5,(j,p)=>wind(.1+j*.094,.12,2900,384,.53,p))
 if(k===2)wind(.12,.86,600,2980,.59,p=>C(6*p))
 if(k===3)times(5,(j,p)=>hit(.29+j*.148,150,p))
 hit(a,135);wind(a,.41,2730,79,.85,0)
 times(3,(j,p)=>bend(a+j*.036,.77,[221,161,137,189,321][k]*(1+.05*j),55,.18,p))
 times(7,(j,p)=>wind(a+.036*j,.17,5500,291,.57,p))
}
if(g===4){
 let f=[277,196,330,220,247][k]
 wind(a-.49,.55,211,4330,.72,p=>p*1.8-.9)
 if(k===0||k===3)wind(.21,1.01,790,3370,.41,p=>C(p*6))
 if(k===2||k===4)modal(a+.09,f*1.5,.19,.5,.61,[1,2.7,4.08])
 modal(a,f,.23,-.3,.85,[1,1.52,3.09,4.18]);hit(a,118)
 times(5,(j,p)=>wind(a+.06*j,.21,3900,170,.48,p))
}
if(i===6){wind(1.61,.83,1650,197,.55,0);seq(3,2.02,.19,(a,j,p)=>wood(a,p,280-j*51));bell(2.39,193,.113,0,.6)}if(i===12){bend(1.65,.68,66,185,.19,0,1);hit(2.12,117);wind(2.08,.88,2300,151,.57,0)};let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

src["bh17"]={custom,soundIndex:6,draw(c,t){ctx=c;try{draw(6,t)}finally{ctx=null}}};
src["bh18"]={custom,soundIndex:12,draw(c,t){ctx=c;try{draw(12,t)}finally{ctx=null}}};
src["bh19"]={custom,soundIndex:15,draw(c,t){ctx=c;try{draw(15,t)}finally{ctx=null}}};
})();

// EightyOne
;(()=>{let ctx,variant=0;
const encore77=(()=>{let ctx,take;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**3;
function line(p,c=gold,w=1.8,fill=false){
 ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=w;ctx.strokeStyle=c;if(fill){ctx.fillStyle=c;ctx.fill()}else ctx.stroke()
}
function oval(x,y,w,h,c,fill=false,r=0){ctx.beginPath();ctx.ellipse(x,y,Math.abs(w),Math.abs(h),r,0,T);ctx.lineWidth=1.8;ctx.strokeStyle=c;ctx.fillStyle=c;fill?ctx.fill():ctx.stroke()}
function local(x,y,r,s,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);fn();ctx.restore()}
function burst(x,y,q,c,n=18,R=70){
 if(q<=0||q>=1)return;
 ctx.save();ctx.globalAlpha*=1-q*q;for(let i=0;i<n;i++)local(x,y,i*2.4,1,()=>{const d=R*(.4+i%7*.1)*ease(q);line([[d*q,0],[d,0]],i%2?c:gold,i%3?1.6:3)});ctx.restore()
}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1.5-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;

const n=Math.floor(v/5),a='#ff8797 #ff8797 #ff8797 #ff8797 #ff9874 #ff9874 #ff9874 #ff9874 #bf99ff #bf99ff #bf99ff #bf99ff #ffaad6'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
c.shadowColor=a;
const L=(p,k=a,w=2)=>line(p,k,w),O=(x,y,r,k=a)=>oval(x,y,r,r,k),each=(N,f)=>{for(let i=0;i<N;i++)f(i,i*T/N)},at=local;
function path(s,k=a,fill='#111328'){let P=new Path2D(s);if(fill){c.fillStyle=fill;c.fill(P)}c.strokeStyle=k;c.lineWidth=2;c.stroke(P)}
function star(x,y,r,k=gold,d=0){at(x,y,d,r/12,()=>path('M0 -14 Q1 -1 11 0 Q1 1 0 14 Q-1 1 -11 0 Q-1 -1 0 -14Z',k,k))}
function card(x,y,r=0,s=1,k=a){at(x,y,r,s,()=>{path('M-30 -44H30V44H-30Z',k);L([[-24,28],[-24,-37],[24,-37],[24,28]],k,1);star(0,-3,13,k);L([[-15,34],[15,34]],gold)})}
function ring(r,N=12,k=a){each(N,(i,d)=>at(0,0,d+u*.22,1,()=>L([[r,0],[r+(i%3?5:14),0]],k)));O(0,0,r-5,k)}
function wing(x,y,r,s){at(x,y,r,Math.abs(s),()=>{c.scale(Math.sign(s),1);each(6,i=>at(0,0,i*.175,1-i*.045,()=>path('M0 0 Q50 -27 126 -75 Q100 -8 0 0Z',i%2?a:gold)))})}
function heart(x,y,s,k=b){at(x,y,0,s,()=>path('M0 34 C-86 -22 -22 -60 0 -25 C22 -60 86 -22 0 34Z',k))}
function flag(x,y,s){at(x,y,0,s,()=>{L([[0,81],[0,-84]],gold,3);O(0,-89,4,gold);let w=S(u*3+x)*15;path('M2 -78 q40 -20 78 '+w+' t78 0 v74 q-38 20 -78 0 t-78 '+(-w)+'Z',a);star(70,-43+w,17,b)})}
function shield(x,y,s){at(x,y,0,s,()=>{path('M0 -65L55 -47Q60 36 0 68Q-60 36 -55 -47Z',a);O(0,-5,31,b);oval(0,-5,14,31,b);L([[-30,-5],[30,-5]],b);L([[0,-35],[0,25]],b)})}
each(33,(i,d)=>{let r=65+(i*67%231);c.save();c.globalAlpha*=.35*z;star(r*C(d+u*.1),r*.57*S(d+u*.1),1+i%3,a);c.restore()})

const J=v%2,D=[-1,1],step=(start,d=.25)=>ease((t-start)/d),fade=(k,f)=>{c.save();c.globalAlpha*=clamp(k);f();c.restore()},trace=(N,fn,k=a,w=1.6)=>L(Array.from({length:N},(_,i)=>fn(i/(N-1))),k,w);
function plume(x,y,r,s){at(x,y,r,s,()=>{path('M0 39 Q-25 1 0 -44 Q27 -6 0 39Z',a);L([[0,53],[0,-32]],gold);each(5,i=>L([[0,i*10-8],[11,i*10-20]],b,1))})}
function eagle(x,y,r,s,f){at(x,y,r,s,()=>{D.forEach(j=>{c.save();c.scale(j,1);at(12,-4,.53*S(f),1,()=>{each(8,i=>at(0,0,.122*i+.09*S(f-i*.3),1-i*.05,()=>path('M0 0 Q61 -45 138 -66 Q129 -36 81 -23 L88 -21 Q50 6 0 16Z',i%2?a:gold)));path('M0 -9Q46 -48 96 -45Q64 -9 13 17Z')});c.restore()});path('M-12 -28Q-7 -46 19 -36L29 -26L14 -26L9 18L26 53L0 45L-26 53L-10 15Z');O(9,-33,2,b);L([[-7,-8],[0,7],[8,-8]],gold)})}
function page(x,y,r,s){at(x,y,r,s,()=>{path('M-50 -65H29L50 -44V65H-50Z');L([[29,-65],[29,-44],[50,-44]],gold);each(5,i=>L([[-33,i*12-31],[i===4?4:29,i*12-31]],b,1));O(24,41,14,gold);star(24,41,8)})}
function snow(x,y,r,s){at(x,y,r,s,()=>each(6,(_,d)=>at(0,0,d,1,()=>{L([[0,0],[30,0]],a);L([[25,-7],[17,0],[25,7]],b)})))}
function comet(x,y,r,s){at(x,y,r,s,()=>{each(3,i=>L([[-110-i*19,10*i-10],[0,0]],i===1?gold:a,1));star(0,0,14,b)})}
function flutter(N){each(N,i=>plume((i%2?1:-1)*(68+i*15)+25*S(u+i),-181+((t*294+i*61)%355),i+u,.24+i%3*.1))}

function ribbon(x,y,r,s,k=a){at(x,y,r,s,()=>{each(2,i=>{let pts=[];for(let j=0;j<=48;j++)pts.push([j*3,13*S(j*.14-2*u)+i*24]);for(let j=48;j>=0;j--)pts.push([j*3,13*S(j*.14-2*u)+(i+1)*24]);line(pts,i?b:k,1,true)});L([[0,-10],[0,114]],gold,3);star(0,-13,6)})}
function flower(x,y,r,s,k=a){at(x,y,r,s,()=>{each(8,(i,d)=>at(0,0,d,1,()=>path('M0 0 Q-14 -21 0 -35 Q14 -21 0 0Z',i%2?k:b)));oval(0,0,6,6,gold,true)})}
function moon(x,y,s){at(x,y,0,s,()=>path('M19 -54 A57 57 0 1 0 55 18 Q-23 38 19 -54Z',gold))}
function ship(x,y,r,s){at(x,y,r,s,()=>{path('M-88 0Q0 21 88 0L54 28H-57Z');L([[0,-111],[0,6]],gold);path('M-7 -93 Q-25 -49 -69 -9H-7Z',b);path('M6 -94Q63 -50 65 -9H6Z');each(5,i=>O(i*20-40,17,2,gold));star(28,-33,10);ribbon(0,-112,0,.22)})}
function water(y){each(4,i=>trace(70,k=>[k*522-261,y+i*12+6*S(k*26+u*2+i)+4*C(k*38-u)],i%2?a:b,1.4))}
function cat(x,y,r,s){at(x,y,r,s,()=>{trace(30,k=>[20+53*k,40-60*k+22*S(k*6+u)],a,4);oval(0,19,35,39,a);path('M-40 -30L-43 -67L-14 -48Q0 -52 15 -48L44 -66L39 -26Q42 12 0 10Q-45 10 -40 -30Z');D.forEach(j=>{oval(j*16,-21,4,1+6*Math.abs(C(u)),gold,true);each(3,i=>L([[j*22,-10+i*4],[j*54,-17+i*10]],b,1));oval(j*16,51,12,8,a)});L([[-5,-12],[0,-8],[5,-12]],gold);star(0,20,8,b)})}
function stamp(x,y,p){at(x,y,0,p,()=>{O(0,0,24,b);O(0,0,19,gold);star(0,0,13);D.forEach(j=>path('M0 21L'+j*12+' 43L'+j*19+' 18Z',b))})}
const trails=(x,y,k=a)=>each(4,i=>L([[x-115-i*12,y+9*i],[x-54,y+5*i]],k,1));

let sec=t*2;
const beat=(time,d=.15)=>Math.exp(-(((sec-time)/d)**2)),pulse=(x,y,time,k=a)=>burst(x,y,(sec-time)/.43,k,17,77);
function bell(x,y,r,s){at(x,y,r,s,()=>{O(0,-43,7);path('M-38 21Q-23 7 -24 -13A24 24 0 0 1 24 -13Q23 7 38 21Z',gold);O(8*S(u*4),30,7,b);L([[-29,13],[29,13]],a)})}
function tower(x,y,s){at(x,y,0,s,()=>{path('M-27 57V-37L0 -96L27 -37V57Z');L([[-27,-37],[27,-37]],gold);each(3,i=>L([[i*16-16,-17],[i*16-16,11]],gold,4));star(0,-96,7)})}
function butterfly(x,y,d,s){at(x,y,d,s,()=>{D.forEach(j=>{c.save();c.scale(j*(.52+.44*S(u*6+x*.01)),1);path('M0 0C35 -73 82 -36 27 4C54 39 13 53 0 0Z',j===1?a:b);O(24,-14,6,gold);L([[0,0],[11,-24]],gold);c.restore()})})}
function fish(x,y,d,s){at(x,y,d,s,()=>{path('M-31 0Q1 -33 44 0Q1 33 -31 0Z');O(24,-3,3,gold);at(-31,0,S(u*4)*.5,1,()=>path('M0 0L-23 -18Q-16 0 -23 18Z',b));L([[-5,0],[7,6]],b)})}
function noteMark(x,y,r,s){at(x,y,r,s,()=>{oval(0,0,12,8,gold,true);L([[9,0],[9,-49],[28,-37]],a,3)})}
function gear(x,y,r,s){at(x,y,r,s,()=>{each(12,(_,d)=>at(0,0,d,1,()=>L([[-10,-44],[-8,-56],[8,-56],[10,-44]],a)));O(0,0,44);O(0,0,31,gold);each(6,(_,d)=>at(0,0,d,1,()=>L([[0,10],[0,31]],b,3)));O(0,0,10)})}
function leaf(x,y,r,s){at(x,y,r,s,()=>{path('M0 0Q-23 -25 7 -54Q29 -24 0 0Z');L([[0,0],[6,-40]],gold,1)})}
function ripple(x,y,d){fade(1-d,()=>oval(x,y,86*d,16*d,a))}
function sparkles(x,y,i){each(6,k=>star(x+36*C(k+i+u),y+34*S(k+i+u),2+2*S(k+u),gold))}

function five(x,y,r,k=gold,angle=0){at(x,y,angle,r/100,()=>{let pts=[];each(11,i=>{let d=i*T/10,R=i%2?40:100;pts.push([R*S(d),-R*C(d)])});line(pts,k,2,true)})}
function crown(x,y,s){at(x,y,0,s,()=>{path('M-67 -30L-33 -6L0 -56L33 -6L67 -30L52 32H-52Z',gold,'#83162c');L([[-54,17],[54,17]],gold,4);each(3,i=>star(i*38-38,6,7,a));O(0,-65,6,gold)})}
function book(x,y,s){at(x,y,0,s,()=>{D.forEach(j=>{c.save();c.scale(j,1);path('M0 6Q58 -14 113 4V-75Q54 -94 0 -71Z',a);each(4,i=>trace(20,k=>[12+87*k,-55+12*i-8*S(k*3)],gold,1));c.restore()});each(4,i=>{let r=clamp((t-i*.11)*3);at(0,0,-.12*S(r*3),1,()=>{c.scale(C(r*Math.PI),1);path('M0 0Q68 -22 109 -5V-80Q53 -100 0 -73Z',b)})})})}
function yarn(x,y,r,s){at(x,y,r,s,()=>{oval(0,0,39,39,'#201429',true);O(0,0,39);each(6,i=>oval(0,0,39,9+i%3*7,i%2?a:b,false,i*.58))})}
function skyline(y){each(9,i=>tower((i-4)*50,y+180*(1-step(i*.04)),.4+.33*Math.abs(S(i*2))));water(y+46)}
function redflag(x,y,r,s){at(x,y,r,s,()=>{L([[0,-9],[0,178]],gold,4);five(0,-16,9);each(32,i=>{let k=i/32,w=12*S(k*7-u*2)*k;L([[5*k*32+3,w],[5*k*32+3,w+89]],'#c32632',5.5)});trace(40,k=>[160*k,88+12*S(k*7-u*2)*k],gold);five(43,38+3*S(2-u*2),23)})}
function hammer(x,y,r,s){at(x,y,r,s,()=>{path('M-56 57L28 -35L39 -22L-43 70Z',gold,gold);path('M-7 -51L19 -68L61 -25L39 -5Z',gold,gold);path('M-45 -72C-91 28 7 81 65 4C32 113 -120 38 -45 -72Z',gold,gold)})}
function trail(k,x,y,d){each(14,i=>fade(1-i/14,()=>star(x-i*10*C(d),y-i*10*S(d),7-i*.46,k)))}

function halo(x,y,r,k){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k+'88');g.addColorStop(1,k+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function spark(x,y,d,k){let p=clamp((sec-d)/.68);fade(1-p,()=>each(18,(i,w)=>{let r=(64+i%7*13)*ease(p);L([[x+r*C(w),y+r*S(w)+68*p*p],[x+(r-10)*C(w),y+(r-10)*S(w)+68*p*p]],i%2?k:gold,1.6)}))}
function crest(x,y,s){at(x,y,0,s,()=>{path('M-50 -59H50L43 18Q40 43 0 68Q-40 43 -43 18Z',gold);path('M-40 -48H40L33 16Q30 33 0 55Q-30 33 -33 16Z',a);star(0,-5,23)})}
function spear(x,y,d,s){at(x,y,d,s,()=>{L([[0,-56],[0,66]],gold,4);path('M0 -94L-14 -49L0 -56L14 -49Z',a);L([[0,-91],[0,-56]],b);each(5,i=>L([[-4,36+5*i],[4,39+5*i]],a));trace(24,k=>[42*k,-45+9*S(k*6-u*3)*k],a,5)})}
function mill(scale){at(0,0,0,scale,()=>each(9,i=>{let x=(i-4)*50;at(x,78+155*(1-step(.026*i,.36)),0,1,()=>{path('M-25 39V-19L25 -42V39Z',gold,'#431923');if(i===1||i===7){path('M-14 -27L-9 -104H4L9 -37Z',a,'#411623');each(8,k=>{let p=(k/8+t*1.3)%1;fade(.49*(1-p),()=>O(-2+35*p,-112-p*69,4+12*p,b))})}each(3,k=>L([[-15+15*k,0],[-15+15*k,11]],gold,4))})}))}
function badge(x,y,s){at(x,y,0,s,()=>{oval(0,0,84,84,'#a51923',true);O(0,0,84,gold);O(0,0,78,gold);hammer(0,0,0,.79);five(0,-106,15)})}
function atom(x,y,s,d){at(x,y,d,s,()=>{each(3,(i,w)=>at(0,0,i*Math.PI/3,1,()=>{let r=133*step(.02,.38)+12*beat(.94),phi=u*2+w;oval(0,0,r,r*.34,i===1?b:a);each(19,k=>{let f=phi-k*.039;fade(1-k/19,()=>oval(r*C(f),.34*r*S(f),6-.27*k,6-.27*k,a,true))});halo(r*C(phi),r*.34*S(phi),24,a);pulse(r*C(phi),r*.34*S(phi),.34+i*.24)}));halo(0,0,44+51*beat(.94),b);each(7,(i,w)=>{let r=(i?11:0)*(1+beat(.94));oval(r*C(w+u),r*S(w+u),7,7,i%2?a:b,true)})})}
function rose(x,y,r,s){at(x,y,r,s,()=>{each(7,(i,w)=>at(0,0,w,1,()=>path('M0 0C-39 -14 -18 -53 0 -36C18 -53 39 -14 0 0Z',i%2?a:b)));star(0,0,12)})}
const R=(N,f)=>each(N,(i,d)=>at(0,0,d+u*.17,1,()=>f(i,d))),pop=(i=0)=>step(.08+i*.065,.23)+.13*beat(.58+i*.13),X=(i,N,w)=>(i-(N-1)/2)*w;
function sun(y,r){halo(0,y,r*1.7,gold);O(0,y,r,gold);each(32,(i,d)=>L([[r*C(d),y+r*S(d)],[(r+15+9*S(u*3+i))*C(d),y+(r+15+9*S(u*3+i))*S(d)]],gold))}
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(2.56,.42)**2;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function tail(fn,d=.19,k=a){each(15,i=>fade(.8-i*.052,()=>L([fn(sec-i*d/15),fn(sec-(i+1)*d/15)],k,4-i*.23)))}
function buttonDisc(x,y,r,s){at(x,y,r,s,()=>{oval(0,0,28,'#38223e',true);O(0,0,28);O(0,0,23,b);D.forEach(j=>D.forEach(k=>O(j*7,k*7,3,gold)));L([[-7,-7],[7,7]],b);L([[7,-7],[-7,7]],b)})}
function kitten(x,y,r,s,p){at(x,y,r,s,()=>{c.scale(1+.16*p,1-.16*p);cat(0,0,0,1);D.forEach(j=>at(j*21,19,-j*p*1.4,1,()=>{path('M-7 0V-25Q0 -39 7 -25V0Z');oval(0,-24,4,4,b,true)}))})}
function lantern(x,y,r,s){at(x,y,r,s,()=>{halo(0,0,68,gold);oval(0,0,26,36,'#852f35',true);O(0,0,18,gold);D.forEach(j=>{oval(0,0,12,36,gold);L([[-16,j*32],[16,j*32]],gold,6)});trace(10,k=>[k*9*S(u*3),36+20*k],a,3)})}
function scroll(x,y,r,s,p){at(x,y,r,s,()=>{let w=97*p;line([[-w,-61],[w,-61],[w,61],[-w,61]],'#242039',1,true);D.forEach(j=>{L([[w*j,-66],[w*j,66]],gold,9);L([[-w,61*j],[w,61*j]])});each(6,i=>L([[-w*.78,i*14-39],[w*(i===5?.21:.76),i*14-39]],b))})}
function crate(x,y,r,s){at(x,y,r,s,()=>{path('M-27 -27H27V27H-27Z');L([[-22,-22],[22,22]],gold,4);L([[22,-22],[-22,22]],gold,4)})}
function twinkle(x,y,s){halo(x,y,28+27*beat(s),gold);star(x,y,8+13*beat(s),gold,u)}
function liquid(y){water(y);each(8,i=>{let x=X(i,8,53);fade(.46,()=>L([[x,y+56+7*S(i+u*3)],[x+24,y+56+7*S(i+u*3)]],b))})}
function tent(x,s,j){let p=B(s,1.37)**.6;trace(60,k=>[x+j*(k*62*S(k*7-u)+k*26),78-p*k*210],a,12);each(14,i=>{let k=i/14;O(x+j*(k*62*S(k*7-u)+k*26)+6,78-p*k*210,2,gold)})}
if(v===60){c.scale(1.44,1.44);{let x=-154+308*E(.28,.19)-253*E(.79,.2)+299*E(1.3,.18);kitten(-162+302*E(.41,.32)-250*E(.94,.31)+520*A(1.45,.5),28-82*(B(.41,.32)+B(.94,.31)+B(1.45,.5)),.15*S(3*u),1,B(.28,.46)+B(.8,.46));halo(x,70,30,'#ff273f');oval(x,70,5,5,'#ff4955',true); }}
else if(v<20){
let k=v,dir=k%2?-1:1,tempo=[6,7,8,5,9,6,8,5,7,6,6,7,8,5,7,5,7,6,5,6][k],ph=sec*tempo*P/1.6,foot=Math.abs(S(ph)),end=E(1.22,.46),turn=dir*T*[1,.5,1,.5,1,.5,2,.5,1,1,1,1,1.5,1,1,.5,1,.5,1,.5][k]*(t-.056*S(2*u)),wide=[107,126,119,149,104,115,95,168,137,136,141,103,115,115,114,109,125,109,127,118][k],col=['#ff8797','#fff4de','#80dfaf'];
each(3,i=>{let f=d=>{let w=d*dir*4+i*.064,r=223+i*15;switch(k){case 10:return[r*C(w),126*S(w*2)];case 11:return[r*C(w),113*S(w)+24*S(w*6+i*2.09)];case 12:return[r*C(w),127*S(w)-41*C(w*.5)];case 13:return[r*C(w),105+29*S(w*3+i)];case 14:return[149*C(w),145*S(w*.5)];default:return[r*C(w), (118+i*14)*S(w)+14*S(3*w+k)]}};trace(116,p=>f(sec-.017-i*.016-p*1.31*m),col[i],2.3);star(...f(sec),9,col[i],u)});
let pair=D.map(j=>{let d=turn+(j>0?P:0),x=wide*C(d),y=32*S(d),tw=0,lean=.11*S(d),jump=11*foot,kick=.36*S(ph)*j,arm=.33*C(ph);
switch(k){case 0:kick*=2;break;case 1:x+=43*S(u*2);kick=-.54*S(ph);break;case 2:jump=46*foot;break;case 3:x+=69*S(u);jump=0;break;case 4:kick=.91*S(ph);y+=14*C(ph);break;case 5:arm=-1.48*Math.abs(z);tw=j<0?u*2:0;break;case 6:tw=u*2;break;case 7:x*=.53+.6*Math.abs(z);arm=-.66;break;case 8:x=167*C(d);tw=1.5*S(u);break;case 9:tw=j*u;lean=.31*S(d);break;case 10:y*=C(d)*2;break;case 11:arm=-.72*S(d);break;case 12:jump+=47*Math.abs(z);break;case 13:tw=u;break;case 14:arm=-1.26;break;case 15:lean+=j<0?.98*end:-.26*end;y+=j<0?48*end:0;break;case 16:kick+=j*1.23*B(1.14,.61);break;case 17:y+=36*end;lean+=.39*j*end;break;case 18:jump+=66*B(1.06,.68);kick+=.8*j*B(1.06,.68);break;case 19:x*=1-.62*end;lean-=.19*j*end;arm=-.61*end}
return {x,y,j,tw,lean,jump,kick,arm}}).sort((l,r)=>l.y-r.y);
for(let {x,y,j,tw,lean,jump,kick,arm} of pair){
let dress=j<0,ink=dress?col[0]:col[2],scale=(1.26+y*.003)*(.81+.19*m);
fade(.49,()=>oval(x,y+111,49-jump*.28,6,ink));at(x,y-jump,lean,scale,()=>{
c.scale(.64+.36*Math.abs(C(tw)),1);
D.forEach(l=>at(l*8,9,l*kick,1,()=>{L([[0,0],[l*4,31],[l*3,61]],ink,10);L([[l*3,58],[l*3,67],[l*15,67]],gold,5)}));
path('M-21 -44Q0 -51 21 -44L13 7H-13Z',ink,dress?'#742a44':'#124337');
if(dress){at(0,2,.08*S(ph),1+.12*foot,()=>{path('M-12 -6Q-31 23 -55 39Q0 69 55 39Q31 23 12 -6Z',ink,'#6e2139');each(3,i=>trace(31,p=>[X(p*92,93,1),35+11*S(P*p)+i*4],col[i],2));each(7,i=>star(X(i,7,11),24+5*C(i),3,gold))})}
else each(4,i=>L([[-9,-35+9*i],[9,-35+9*i]],gold,2));
oval(0,-64,14,16,'#201628',true);oval(0,-64,14,16,col[1]);if(dress){flower(-13,-74,u,.29);trace(23,p=>[-14-32*p,-69+43*p+6*S(7*p+u*3)],ink,4)}else{path('M-15 -73L-12 -88H13L15 -73Z',ink);L([[-24,-73],[24,-73]],gold,4)}
D.forEach(l=>at(l*17,-38,l*arm,1,()=>{L([[0,0],[l*24,16],[l*43,-9+11*S(u*2)]],col[1],5);oval(l*43,-9+11*S(u*2),4,4,gold,true)}))
})}
each(tempo,i=>{let s=.14+i*1.6/tempo,p=A(s,.47);fade(B(s,.47),()=>noteMark((i%2?1:-1)*(212+49*p),-20-109*p,.19*S(i+u),.76))})
}else if(take>=0){
const k=take,impact=[1.03,.94,1.1,.55,1.24][k],push=E(impact,.68),strike=beat(impact,.13),iv='#fff1cd',jade='#bce0a7'
function guard(){
 at(0,8+strike*11,.06*S(u),m*(1.2+.12*strike),()=>{
 path('M-65 -70H65L58 14Q53 51 0 81Q-53 51 -58 14Z',gold,'#48412c')
 path('M-53 -58H53L47 11Q39 47 0 68Q-39 47 -47 11Z',jade,'#22252a')
 D.forEach(j=>each(4,i=>O(j*(46-i*2),-47+21*i,2,gold)))
 path('M0 -39L25 0L0 38L-25 0Z',jade,'#473145');path('M0 -27L10 0L0 27L-10 0Z',gold,gold)
 })
}
function merc(x,y,r,scale){at(x,y,r,scale,()=>{
 L([[0,-56],[0,66]],gold,4)
 path('M0 -94L-13 -51L0 -57Q24 -39 25 -70Q15 -53 9 -69Z',iv,'#283035')
 L([[0,-91],[0,-57]],jade,2)
 each(5,i=>L([[-4,36+5*i],[4,39+5*i]],jade,2))
 trace(24,l=>[54*l,-46+11*S(l*6-u*3)*l],gold,6)
 trace(20,l=>[37*l,-42+6*S(l*6-u*3)*l+7*l],jade,2)
})}
const smooth=x=>x*x*(3-2*x),F=(a,d)=>smooth(A(a,d))
function foe(x,y,r,o,scale=1){fade(o,()=>at(x,y,r,scale*m,()=>{card(0,0,0,.99,iv);L([[-19,20],[19,20]],jade);each(3,i=>O(X(i,3,10),-27,1.8,jade))}))}
function blow(x,y,start){spray(x,y,start,iv,.79);pulse(x,y,start)}
const beats=[[.39,.49,.93,1.03,1.94,2.04],[.42,.42,.94,.94],[.32,.58,.84,1.10],[.55,.63,.78,.86],[.36,.63,.92,1.24]][k];
const punch=beats.reduce((v,s)=>Math.max(v,B(s,.133)),0)
function jab(fn,scale=1.18){
 for(let n=3;n>=0;n--){
 let [x,y,r]=fn(Math.max(0,sec-.019*n))
 fade(n?.22/n:1,()=>merc(x,y,r,scale*m))
 }}
function knock(j,x,y,dx,dy,tilt=0){
 let s=beats[j],p=E(s,.36),f=1-E(.02,.23)
 foe(x*(1+.53*f)+dx*p,y*(1+.58*f)+dy*p-49*B(s,.34),tilt+p*(dx<0?-1:1)*(3.7+j*.37),1-p**4,1+.14*B(s,.11))
 blow(x,y,s)
 fade(B(s,.25),()=>L([[x,y],[x+dx*p*.7,y+dy*p*.7]],j%2?jade:iv,2))
}
const step=(d,a,len)=>smooth(clamp((d-a)/len))
function buckler(x,y,r=0){at(x+8*punch*S(108*sec),y+6*punch*C(sec*92),r,1+.09*punch,guard)}
if(k===0){
 each(6,j=>{let h=j<2||j>=4?1:-1;if(j>=4){let f=F(1.19,.37);if(f>0)fade(f,()=>knock(j,118+95*(j%2),-52+45*(j%2)-211*(1-f),232,(j%2?1:-1)*145,.16));return;}knock(j,h*(118+95*(j%2)),h*(j%2?12:-32),h*244,(j%2?1:-1)*153,h*.15)})
 let x=-55+125*F(.24,.22)-173*F(.78,.23)+72*F(1.16,.36)+158*F(1.77,.25)-123*F(2.18,.54)
 buckler(x,4,.24*B(.26,.31)-.29*B(.77,.33)+.31*B(1.76,.38))
 jab(d=>{let r=step(d,.56,.2),l=step(d,.24,.27),f=step(d,.78,.26),z=step(d,1.15,.44),strike=step(d,1.78,.27),back=step(d,2.12,.55)
 return[-352+507*l-358*f+110*z+227*strike-133*back,46-55*l+84*S(P*r)+9*f+51*S(P*z)-28*strike+46*back,P/2-P*r+P*z-.35*back]})
}
if(k===1){
 D.forEach(h=>{let j=h<0?0:1;knock(j,h*146,-88,h*219,-119,.32*h);knock(j+2,h*146,89,h*210,173,-.32*h)})
 const f=F(.5,.33);buckler(0,65-117*f+52*F(1.05,.32),.19*S(f*T))
 D.forEach(h=>jab(d=>{let l=step(d,.19,.25),r=step(d,.48,.36),p=step(d,.84,.19),z=step(d,1.05,.37)
 return[h*(329-260*l+127*S(P*r)+65*z),-203+184*l+105*r-38*z,h*(-.71+1.53*l+1.52*r+.64*p-2.57*z)]},1.12))
}
if(k===2){
 each(4,j=>{let a=j*P/2-P*.75;knock(j,202*C(a),145*S(a),301*C(a),204*S(a),a+.3)})
 let ang=d=>-.25*P+P*.5*[.43,.69,.95].reduce((n,s)=>n+step(d,s,.14),0)+.82*step(d,1.22,.33)
 let fn=d=>{let r=ang(d),v=beats.reduce((n,s)=>n+S(P*clamp((d-s+.09)/.18)),0);return[(63+29*v)*S(r),-(36+18*v)*C(r),r]}
 buckler(0,0,.15*S(18*sec))
 jab(fn,1.13)
}
if(k===3){
 each(4,j=>{let h=j%2?1:-1;knock(j,h*(j<2?54:171),101,h*254,j<2?-296:-217,.08*h)})
 let rise=F(.01,.29),slam=F(.37,.18)
 buckler(-177*(1-rise),-82*rise+100*slam-26*B(.56,.32),-.81*(1-slam))
 jab(d=>[94-104*step(d,.38,.17)+138*step(d,.68,.41),-302+302*step(d,.33,.22)-44*step(d,.63,.32),P*(.56+.44*step(d,.17,.22))+.42*step(d,.66,.4)],1.33)
 fade(B(.55,.56),()=>oval(0,106,310*E(.55,.41),56*E(.55,.41),jade,false))
 each(12,j=>{let p=A(.55+j*.006,.48);fade(S(P*p),()=>star((j-5.5)*53*p,108-147*S(P*p)*(j%3+1)/3,5,gold,j+p*T))})
}
if(k===4){
 each(4,j=>{let h=j%2?-1:1;knock(j,h*168,j<2?-89:88,h*239,j<2?-123:178,h*.28)})
 let fn=d=>{let r=step(d,.39,.25),l=step(d,.68,.25),v=step(d,.97,.28),z=step(d,1.29,.34)
 return[86-172*r+172*l-172*v+225*z,-257+203*step(d,.08,.28)+112*l-61*z,1.1-2.2*r+3.22*l-4.24*v+2.48*z]}
 buckler(-23*S(11*sec)*(1-E(1.24,.32)),8,.19*S(12*sec))
 jab(fn,1.23)
}
}else if(v<40){
let k=v-20,s=.59+.065*(k%5),p=A(.03,s-.03),f=E(s,.74),hit=beat(s,.1),ink='#ff937c',ice='#fff1cd',r=1.25+.21*hit;
function shaft(d){let l=clamp((d-.03)/(s-.03)),x=0,y=-356*(1-l*l),rot=P;
if(k===1||k===12){x=-304*(1-l*l);rot=2.47}
if(k===2){y=-y;rot=0}
if(k===4||k===10||k===18){x=247*S(l*T)*(1-l);rot+=T*l}
if(k===3||k===9){x=139*(1-l);rot=3.56}
if(k===19)y+=132*B(1.05,.39);
return[x,y,rot]}
function panel(x,y,d){at(x,y,d,1,()=>{card(0,0,0,.99,ice);L([[-20,21],[20,21]],ink);each(3,i=>O(X(i,3,10),-27,1.8,ink))})}
each(4,(i,d)=>{let delay=s+(k===12?i*.138:0),a1=A(delay,.72),w=d+P/4,spin=k===10?2.5*a1:k===13?u*(1-f):k===14?1.4*B(delay,.69):k===4?.62*f:0;
let rad=145+(k===11?128*(1-p):0)+(k===14?-36*B(delay,.27):0)+(k===5?83*E(s,.22)+105*E(s+.47,.4):198*ease(a1));let x=rad*C(w+spin),y=.69*rad*S(w+spin);
if(k===17){each(9,j=>{let l=j/9;fade(1-f,()=>oval(x*l,y*l,8,4,ice,false,w+j*1.57))})}
if(k===8)trace(28,l=>[(x+30)*l+7*S(l*45+i),y*l+8*S(l*33)],ink,2*f+.1);
if(k===7||k===16||k===0||k===2)at(x*.78,y*.78,Math.atan2(y,x),f,()=>{L([[-74,0],[0,0]],ink,4);path('M0 0L-24 -12L-17 0L-24 12Z',gold,gold)});
if(k===6||k===10||k===14)trace(35,l=>[x*(1-l*f*.67)+23*S(l*4)*f,y*(1-l*f*.67)],ink,4);
fade(1-exit,()=>panel(x,y,w+(i%2?-1:1)*a1*3.5));pulse(104*C(w),77*S(w),delay)});
each(k===9?5:k===5?2:1,i=>{let b=s+i*(k===5?.47:.16),o=E(b,.73);fade(B(b,.76),()=>oval(0,11,294*o,166*o,i%2?ice:ink,false,k===16?.56:0))});
if(k===15)D.forEach(j=>wing(j*47,-14,-.56*f,j*1.54*f));
if(k===18)ribbon(5,-112,.1,1.28*f,ink);
if(k===16)each(6,(i,w)=>fade(B(s,1.13),()=>at(0,0,w+f,1,()=>path('M0 -80L-24 -124L0 -151L24 -124Z',ice))));
at(0,11+hit*19,0,r*m,()=>{path('M-65 -70H65L58 14Q53 51 0 81Q-53 51 -58 14Z',gold,'#381e36');path('M-53 -58H53L47 11Q39 47 0 68Q-39 47 -47 11Z',ink,'#21172c');D.forEach(j=>each(4,i=>O(j*(46-i*2),-47+21*i,2,gold)));star(0,1,28,ice,u*.16)});
tail(shaft,.21,ice);let [x,y,d]=shaft(sec);at(x,y+14,d+.11*hit,1.26,()=>spear(0,91,0,1));spray(0,11,s,ice,1.22);halo(0,11,1+103*hit,gold);if(k===19)spray(0,11,1.44,ink,1.42);
}else{
let k=v-40,s=.38+.07*(k%5),p=A(s,.83),hop=S(P*p),lift=hop*(k===1?122:171),x=-29+34*S(u),y=59+9*S(2*u),vio='#bd97ff',peach='#ffbe7e',a1=(k===1?.45*S(4*P*p):-.32*S(T*p)),sw=u*1.32;
function planet(x,y,r,d,j){at(x,y,d,r,()=>{let color=j%2?gold:vio;halo(0,0,51,color);oval(0,0,17,17,'#31254e',true);O(0,0,17,color);oval(0,0,31,7,peach,false,-.21);star(-6,-7,6,ice2)})}
const ice2='#fffde9';
each(44,i=>{let d=i*2.4+u*.08,r=1+2*S(u+i)**2;fade(.62,()=>star(287*C(d)*(i%5+5)/9,161*S(d),r,i%2?gold:vio))});
at(x,y,a1,m,()=>{if(k===19)c.translate(-345*exit,0);L([[132,0],[278,-48]],gold,12);L([[155,-7],[266,-43]],vio,4);path('M-156 0Q-133 113 0 108Q133 113 156 0Z',vio,'#271c45');oval(0,0,156,67,'#15132e',true);oval(0,0,156,67,gold);each(5,i=>{trace(71,l=>{let w=l*9+i*1.257-sw;return[142*l*C(w),59*l*S(w)]},i%2?gold:vio,1.7)});halo(0,0,69,vio);
if(k===15){let q=E(s,.49);at(0,0,.05,q,()=>{path('M-92 5C-132 -29 -37 -45 3 -28C75 -56 120 8 74 22C42 61 -59 48 -92 5Z',ice2,'#fff0cf');oval(0,0,34,24,'#ff9433',true);star(-13,-8,9,ice2)})}
if(k===16)each(3,i=>{let b=s+i*.23;oval(0,-14*i-185*(1-A(b,.36)**2),87,33,peach,true);oval(0,-14*i-185*(1-A(b,.36)**2),87,33,gold);pulse(0,-14*i,b+.36)});
if(k===17){let d=99*C(3*u),e=42*S(3*u);L([[d,e],[d+90,e-178]],gold,11);oval(d,e,29,14,peach);pulse(d,e,.88)}
});
each(3,i=>fade(.57,()=>trace(65,l=>[x+X(i,3,58)+S(l*10-u*2+i)*((k===10?53:13)+l*9),y-36-176*l*m],i===1?gold:vio,k===11?6:1.75)));
if(k===11||k===12||k===13||k===14||k===18)each(22,i=>{let h=(t*1.37+i*.618)%1,d=i*2.4+u*1.21,r=53+161*h,xx=x+r*C(d),yy=y-213*h;fade(S(P*h),()=>{
if(k===13)oval(x,yy,103*h,29*h,i%2?gold:vio);
else if(k===11)trace(51,l=>[x+(i-11)*9+38*S(l*8+u+i*.1),y-l*206*h],i%2?peach:vio,1);
else if(k===12)flower(xx,yy,u+i,.56*h);
else if(k===14)star(xx,y-219*S(P*h),11*h,gold,d);
else star(x+243*p*C(d),y-37+139*p*S(d),12*(1-p),ice2,d)})});
each(k===6?6:k===9?10:2,i=>{let d=sw+i*P,b=s+i*.082,l=A(b,.71),px=x+151*C(d),py=y-105+53*S(d),r=1;
switch(k){
case 0:px=x+100*(i?1:-1)*C(P*p);py=y-lift;break;
case 1:py=y-154*Math.abs(S(T*p));px=x+103*C(2*T*p+i*P);break;
case 2:px=x+191*C(d);py=y-64+93*S(d);r=1.56;break;
case 3:px=x+((p+.15*i)%1)*269;py=y-96*S(P*p)+66*p;break;
case 4:px=x+(i?1:-1)*264*(1-p);py=-181+231*p*p-92*B(s+.83,.46);break;
case 5:r=1.52;px=x+147*C(d)*(1-.65*hop);break;
case 6:d=sw+i*T/6;px=x+199*C(d);py=y-108+60*S(d);r=.74;break;
case 7:px=x+157*C(i*P+P*t);py=y-128;r=1.78;break;
case 8:px=x+217*C(2*d+i*P);py=y-96+79*S(d);break;
case 9:px=x+184-248*l+64*C(i);py=-198+245*l*l;r=.46*(1-l);pulse(px,44,b+.71);break;
case 19:px-=345*exit;break}
if(k===8||k===5||k===9)L([[px,py],[px+43*S(d),py-32]],vio,3);
planet(px,py,r*m,d*.32,i)});
if(k===18||k===7)halo(x,y-107,1+137*beat(k===7?1:s+.43),ice2);
if(k<5)spray(x,y,s+.83,gold,.86)
}c.restore()}
return {draw(c,index,t){ctx=c;take=index;let v=36;try{draw(v,t)}finally{ctx=null}}}})();


function draw(i,t){encore77.draw(ctx,i,t)}
function ballad(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=179+(i<3?3:i<8?1:i+27),rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
switch(i){case 0:case 1:case 2: times(19,(j,p)=>{let t=.052+j*.09;wind(t,.14,2560,230,.37,p);string(t,112+j*12,.31,p,.28)});break
case 3:case 4:case 5:case 6:case 7: wind(.01,.8,230,2640,.41,0);hit(.82,225);times(31,(j,p)=>ring(.83+.65*rnd()**2,980+790*rnd(),p));break
case 8:
times(5,(j,p)=>{wind(.08+j*.085,.11,3700,620,.34,p);bell(.13+j*.085,420+j*100,.089,p,.13)});bend(.28,.75,218,1024,.067,0,2);hit(1.04,142);ring(1.04,807,0);break
case 9:
times(19,(j,p)=>wind(.34+j*.054,.082,1610,220,.36,p*.45));[659,988,1318,1108,880].forEach((f,j)=>{bend(.36+.22*j,.11,f,f*1.22,.098,j*.31-.67,1);string(.38+.22*j,f/2,.32,j*.31-.67,.6)});break
case 10:
times(3,(j,p)=>{let a=.38+j*.4;string(a,146.83*2**(j*.5),.79,j*.6-.6,.72);wind(a,.18,4420,360,.31,p);bell(a+.07,880+j*220,.113,p,.58)});break
case 11:
wind(.14,.33,180,3900,.36,-.64);times(3,j=>{let a=.44+j*.3;hit(a,178-j*27,j*.69-.69);times(9,(k,p)=>wind(a+k*.013,.034,4400,423,.44,p));bend(a,.42,990-j*175,360,.085,j*.6-.6)});break
case 12:
times(12,(j,p)=>{let a=.17+j*.09;bell(a,381+j*26,.14,p,.12,[1,2.65]);wind(a,.067,3800,540,.31,p)});bend(.22,1.06,96,336,.15,0,2);hit(1.3,163);ring(1.3,494,0);break
case 13:
hit(.1,216,-.6);wind(.19,1.06,420,2000,.36,x=>x-.54);ring(1.21,425,.42);times(21,j=>wind(1.22+j*.014,.071,4600,680,.29,.4));bend(1.71,.24,198,62,.49,.51);break
case 14:
times(5,(j,p)=>{let a=.11+j*.16;times(4,k=>wind(a+k*.03,.055,4420,1340,.37,p));bend(a+.11,.16,244+j*37,64,.34,p);string(a+.51,[196,247,294,392,494][j],.3,p,.44)});break
case 15:
times(73,(j,p)=>wind(.01+j*.017,.028,2700+rnd()*1200,430,.26,C(j*.084)*.65));times(2,(j,p)=>{bend(.94+j*.27,.23,236,72,.46,p);bell(1.03+j*.27,392+j*195,.123,p,.35)});break
case 16:
times(4,(j,p)=>{wind(.09+j*.31,.41,3080,280,.53,x=>x*.45+j*.4-.8);string(.46+j*.236,[330,392,494,660][j],.38,p,.62)});wind(.47,1.27,234,2460,.31,x=>x-.5);break
case 17:
times(5,j=>{let a=.36+j*.22;times(9,k=>wind(a+k*.019,.034,4380,750,.24,j*.32-.64));bell(a+.13,[330,440,554,660,880][j],.13,j*.32-.64,.48,[1,2.71,4.14])});break
case 18:
[392,523,659,784,988,880,784].forEach((f,j)=>{let a=.2+j*.168;string(a,f,.53,j*.19-.56,.75);bell(a+.018,f*2,.078,.4-j*.15,.61,[1,2.71])});break
case 19:
[392,494,587,554].forEach((f,j)=>{let a=.69+j*.24;string(a,f,.79,j*.31-.5,.51);bend(a,.24,f,j===3?355:f,.1,.31)});wind(1.47,.19,3200,300,.4,.5);break
case 20:
[329.63,440,554,659,880].forEach((f,j)=>{let a=.08+j*.385;string(a,f,.61,j*.34-.71,.45);bend(a,.105,f*.57,f*1.6,.2,j*.34-.71);spray(a,.09,8,j*.32-.64)});break
case 21:
times(4,(j,p)=>{let f=[293.66,369.99,440,587.33][j];string(.32+j*.24,f,.5,p,.97);string(.38+j*.24,f*2,.28,-p,.87);bend(.44+j*.24,.64,f*.97,f,.071,p,1)});break
case 22:
[440,554,659,880,659,554,440,392,330,392,440,554].forEach((f,j)=>{string(.05+j*.136,f,.44,C(j*.81)*.75,.49);wind(.06+j*.136,.089,2510,590,.17,0)});break
case 23:
times(4,(j,p)=>{bell(.17+j*.153,290+j*34,.18,p,.24,[1,1.48,2.44]);wind(.17+j*.153,.09,2800,430,.27,p)});wind(.84,.49,460,2650,.58,.4);ring(1.34,523,.3);brass(1.34,261,.56,-.2);break
case 24:
times(6,(j,p)=>{let a=.11+j*.285;bell(a,225,.3,p,.22,[1,1.85,3.1]);bell(a+.093,339,.24,-p,.17,[1,2.26]);wind(a,.12,2250,320,.24,p)});break
case 25:
wind(.03,1.92,278,1320,.31,x=>x-.5);times(4,(j,p)=>{spray(.14+j*.42,.22,11,p);brass(.22+j*.33,[196,294,247,392][j],.43,p);string(.24+j*.33,196,.29,p,.38)});break
case 26:
times(2,(j,p)=>{wind(.37+j*.12,.58,280,3360,.55,p);bell(1+j*.063,242+j*102,.43,p,.29,[1,1.72,3.52]);brass(1.13+j*.18,220+j*110,.63,p)});break
case 27:
times(9,(j,p)=>{let a=.05+j*.045;bell(a,320+j*32,.19,p,.14,[1,2.4]);bell(1.05+j*.068,354-j*24,.29,p,.26,[1,1.77,3.6]);wind(1.07+j*.068,.1,2040,440,.35,p)});hit(1.1,198);break
}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function custom(i,ac){if(i===-1)return ballad(21,ac);
const sr=ac.sampleRate,buf=ac.createBuffer(2,3.35*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=84269+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function layer(at,d,pan,fn){
let offset=Math.round(at*sr),n=Math.min(Math.round(d*sr),left.length-offset)
for(let j=0;j<n;j++){
let x=j/sr,p=j/n,y=fn(x,p)*Math.min(1,j/16,(n-j)/110),a=(1+(typeof pan==='function'?pan(p):pan))*Math.PI/4
left[offset+j]+=y*C(a);right[offset+j]+=y*S(a)
}}
function modal(t,f,v,pan,d,ratios){
ratios.forEach((r,j)=>layer(t,d,pan,(x,p)=>v*S(tau*f*r*x)*Math.exp(-(5+j*2)*p)/(1+j*.82)))
}
function wind(t,d,a,b,v,pan){
let l=0,h=0
layer(t,d,pan,(x,p)=>{let f=a*(b/a)**p;l+=Math.min(1,7*f/sr)*(rnd()-l);h+=2*f/sr*(l-h);return v*(l-h)*S(p*Math.PI)**2})
}
const bell=(t,f,v=.18,p=0,d=.7,r=[1,2.01,3.99])=>modal(t,f,v,p,d,r)
function bend(t,d,a,b,v,pan=0,attack=0){let phi=0;layer(t,d,pan,(x,p)=>{phi+=tau*a*(b/a)**p/sr;return v*S(phi+.24*S(2*phi))* (attack?S(Math.PI*p)**attack:Math.exp(-6*p))})}
function string(t,f,v,p,d){let ring=Float32Array.from({length:Math.round(sr/f)},rnd),k=0;layer(t,d,p,(x,y)=>{let j=k;k=(k+1)%ring.length;return v*(ring[j]=.498*(ring[j]+ring[k]))*(1-y)})}
const times=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j%2?.57:-.57))
function spray(t,d,n,p){times(n,()=>{let f=550+1100*rnd()**2;bend(t+d*(1+rnd())/2,.043,f,f*2,.055,p+.22*rnd())})}
const hit=(t,f,p=0)=>{bend(t,.38,f,36,.44,p);wind(t,.073,4200,422,.52,p)}
function brass(t,f,d,p){layer(t,d,p,(x,y)=>.13*S(Math.PI*y)**.66*Math.tanh(2*S(tau*f*x+.15*S(32*x))+S(2*tau*f*x)))}
function ring(t,f,p){bell(t,f,.2,p,.68,[1,1.51,2.94,4.21]);wind(t,.052,6390,1600,.36,p)}
const seq=(n,t,d,fn)=>times(n,j=>fn(t+j*d,j,(j/(n-1)-.5)*1.22))
function voice(t,f,d,p,v=.12){layer(t,d,p,(x,y)=>v*S(Math.PI*y)**.6*(S(tau*f*x+.24*S(34*x)+.13*S(2*tau*f*x))+.19*S(3*tau*f*x)))}
function wood(t,p,f){bell(t,f,.25,p,.23,[1,1.84,3.22]);wind(t,.05,3960,515,.42,p)}
function flakes(t,p){times(18,()=>{let b=t+.51*rnd()**2;bell(b,1070+1380*rnd()**2,.073,p+.43*rnd(),.22,[1,1.45,3.1])})}
const ratchet=(n,a,d,f)=>seq(n,a,d,(x,j,p)=>{wood(x,p,f+j%2*140);wind(x,.042,6400,830,.3,p)}),roll=(x,p,f)=>{wood(x,p,f);wood(x+.047,p,f*1.24);bend(x,.18,147,49,.24,p)},harp=(x,d,notes)=>seq(notes.length,x,d,(a,j,p)=>{string(a,notes[j],.51,p,.65);bell(a+.012,notes[j]*2,.11,p,.49)})

const beats=[[.39,.49,.93,1.03,1.94,2.04],[.42,.42,.94,.94],[.32,.58,.84,1.10],[.55,.63,.78,.86],[.36,.63,.92,1.24]][i];
beats.forEach((a,j)=>{
 let pan=i===0?(j<2||j>=4?.52:-.52):i===2?[-.54,.54,.54,-.54][j]:(j%2?-.51:.51)
 if(i!==1||j%2===0)wind(a-.21,.24,295,5200,.88,p=>pan*(2*p-1))
 let f=[216,360,474,132,294][i]*[1,1.27,.84,1.5,1.12,.78][j]
 hit(a,167-18*j,pan);modal(a,f,.24,pan,.51,[1,1.58,2.86,4.4])
 wind(a,.138,5810,191,.68,pan)
 times(4,n=>bend(a+.026*n,.065,1200+440*rnd(),162,.069,pan))
})
if(i===0)wind(.49,.33,2760,114,.73,p=>1-2*p)
if(i===1){bell(.51,493,.14);bell(1,659,.19)}
if(i===2)wind(.26,1.02,580,3200,.39,p=>S(6.28*p))
if(i===3){bend(.53,.71,196,28,.68);wind(.56,.77,1340,78,.89,0)}
if(i===4)times(3,n=>bend(.39+.29*n,.18,1460,270,.091,n%2?.46:-.46))
bend(beats[3],.48,118,35,.31)
wind(1.19,.44,3210,240,.54,.34);wind(1.71,.29,231,4650,.84,p=>p-.5);bell(2.08,432,.14,0,.89,[1,2.62,4.3]);wind(2.22,.48,1300,168,.26,.24);let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

src["bh09"]={custom,soundIndex:0,draw(c,t){ctx=c;try{draw(0,t)}finally{ctx=null}}};
})();

const originalSound=new Set(['bh16','bh19','100','82']);
function schedule(ac,out,id){
 const entry=src[id];
 if(!entry||originalSound.has(id))return prev.schedule(ac,out,id);
 if(entry.sound)return entry.sound(ac,out,entry.i,ac.currentTime);
 if(!mixes.has(id))mixes.set(id,entry.custom(entry.soundIndex,ac));
 const b=ac.createBufferSource();b.buffer=mixes.get(id);b.connect(out);b.start();
}
function play(id){
 const ac=getAudioCtx(),out=ac.createGain();
 out.gain.value=.72*(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:1);
 out.connect(getSfxBus(ac).input);
 try{schedule(ac,out,id)}catch(e){out.disconnect();throw e}
 const timer=setTimeout(()=>out.disconnect(),3000);
 return {stop(){clearTimeout(timer);out.disconnect()},finish(){}}
}
window.FateReviewedTakes={schedule,ids:[...new Set([...prev.ids,...Object.keys(src)])],handles:id=>!!src[id]||prev.handles(id),newSound:id=>!originalSound.has(id)&&(!!src[id]||prev.newSound(id)),play:id=>src[id]&&!originalSound.has(id)?play(id):prev.play(id),draw(c,id,t){if(!src[id])return prev.draw(c,id,t);c.save();try{src[id].draw(c,t)}finally{c.restore()}}}
})();
(function(){'use strict';
// Approved two-second designs, copied exactly from the reviewed samples.
const names=[["01","Felicyta Janowicz","The eagle claims the crown","#fff0ef"],["bh07","Agent-K","The core goes live","#b5c8f2"],["bh11","Felicyta Janowicz (University)","The sealed accord","#f3e7e4"],["45","Chingachlook","Sunset over the mountains","#c6baaa"],["22","Isaac Perez","Excited nucleus","#77b8ff"],["02","Anicka Konvicka","The starlit orbit","#a9d8f4"],["86","Boleslaw Kopewicz","Cascading fireworks","#eab2ec"],["bh04","Anicka Konvicka (Selva Island)","Eye of the maelstrom","#8fd9ed"],["bh20","Makenna (Bird Cult)","Three birds in flight","#acd9ed"],["bh19","Abed","Double charge","#b9dfa1"],["bh01","Anicka Konvicka (Voyager)","A voyage at sunrise","#a4dede"],["14","Alondra Hopkins","Clear the perimeter","#eea697"],["bh09","Alondra Hopkins (Mercenary)","Spear orbit","#eea697"],["66","Mark Menz","The seal of allegiance","#beb5ef"],["87","Květka Svoboda (Ukulele)","The written melody","#c7dfa1"],["67","Mr. Secules","You just said nothing","#efa899"],["bh21","Oktai","The high desert sun","#e9b77a"],["38","Jake","The perfect stack","#edbd82"],["bh22","Jaime","The healing crescent","#a1d7ee"],["56","Lydia","Sever the spell","#ef6571"],["bh05","Taylor","The unfolding double","#b6a9ec"],["bh13","Hugh Roberts","The gilded portfolio","#b7dfa7"],["61","Maria Song","Precise Shot","#ff929b"],["13","Johnathan Kirby","Signed Christmas Charter","#ecd09a"],["43","Mark Kemper","An impossible elephant","#f1c68d"],["51","Rivera","The binding promise","#7ed6c0"],["81","Wojciech","Fold, crimp, scatter","#f3cc8b"],["83","Sebastyen Janowicz","Pillars of Visegrad","#efa7ae"],["90","Wojciech (Fisherman)","The constellation net","#80d9d4"],["21","Henry Dong","Break the chain","#ee847c"],["29","Dylan Kirby","Liberty torch","#89bfff"],["30","Santiago","The piercing tide","#fa8e83"],["84","Květka Svoboda (Youth)","Winter butterfly garden","#c6e9a0"],["99","Rozsi and Zsofia (Youth)","The accusation scales","#d4acfa"],["07","Maja Kaminska","Tank advance","#b6d9de"],["82","Felicyta Janowicz (Youth)","Winter in glass","#a6dfff"],["bh06","Achille Laurent","Three adaptive tokens","#a9c9ef"],["bh16","Li-Hua (Battle-Ready)","Blade-driven tearing sweeps","#82cfff"],["bh10","Francisek","A passenger from the catalog","#b4dddf"],["bh14","Chloe Kirk","One declaration, many cards","#a3c8f4"],["10","Post-Modernist Dylan","Six fragments collapse","#c99ae9"],["19","Květka Svoboda","The bridge over the Vltava","#a0d5bc"],["bh12","Louis LeJeune","The seven-petal coronation","#b5d790"],["35","Alexander the Magnificient","The shield and growing laurels","#e2af79"],["88","Rozsi Szocs (Youth)","A Carpathian winter tale","#a9c8e9"],["11","Anne Stone","Three treaties fall into place","#99d5d0"],["46","Phil","The crowned empire rises","#c0a5e4"],["41","Jimmy","The fractured reflection","#d393a7"],["89","Zsofia Szocs (Youth)","The frost-set tiara","#d1b0e4"],["55","Bobby Jones","The four-arm spiral galaxy","#a5bde9"],["85","Felicyta Janowicz (Specters)","Three ghosts rise","#b0d6dc"],["36","Marie L’amboure","Three shields lock together","#afc7be"],["bh02","Joie","Instagram comes into focus","#dc9bbb"],["bh08","Maja Kaminska (University)","The smirk breaks into laughter","#e2b68d"],["57","Jeremiah Jones","The alpine clockwork","#b5c0e3"],["12","Makenna","The winged military insignia","#b3c59d"],["23","Cathy","The geometric fan unfolds","#d9aac9"],["15","Zsofia Szocs","The embroidered rosette blooms","#daa6ba"],["34","Rozsi Szocs","The Hungarian dancing silhouettes","#d88b94"],["bh17","Jakob Eltzholtz","The sundered shield","#bfaddf"],["77","Duncan Heyward","Canyon river","#cbb6a3"],["100","Felicyta and Květka (Youth)","Snowfall in the mountain pines","#add7e6"],["bh18","Jimmy (Post-Cynthia Hug)","Rage","#f0a083"]];
const cardPalettes={"13":["#edb052","#ffdf9b"],"14":["#d68c9d","#ead1c0"],"17":["#b9d675","#f3e8b8"],"21":["#db6871","#ead4bb"],"22":["#e4c659","#a7d9f1"],"29":["#8cacd2","#ecbfc3"],"30":["#cedee4","#e5a48f"],"38":["#ed9e60","#eccc8e"],"39":["#dbc477","#92cbbd"],"40":["#bfc575","#e6a367"],"43":["#81b5df","#d2e6f5"],"45":["#d7b196","#edbe7d"],"48":["#ae99dc","#a2d2e6"],"51":["#88d19d","#d8edac"],"56":["#719ce8","#eed075"],"66":["#cbd170","#eece9c"],"67":["#b89de2","#d7e4fc"],"81":["#b5cd8a","#efd4a1"],"82":["#8bb8df","#e1efff"],"83":["#a8c878","#dfddb0"],"87":["#cf9dcd","#e8c58e"],"90":["#78acd1","#bae0db"],"99":["#e1a581","#f0d29e"],"01":["#fff1ee","#e25b65"],"bh11":["#f2ede8","#c74858"],"bh07":["#b4c4f0","#80d2db"],"02":["#77d6e3","#d9f1f2"],"03":["#e1ac56","#e7d1b3"],"04":["#b594ed","#e5c9ff"],"07":["#799feb","#d3e3f6"],"08":["#edce61","#a9d3f0"],"bh04":["#8faec9","#dcb184"],"bh05":["#d296ad","#e0bea5"],"bh06":["#8faeee","#dca6a2"],"bh09":["#b8d48e","#e6d9a6"],"bh10":["#8abea1","#ccd4b1"],"bh13":["#d2ad7a","#eed6a3"],"bh14":["#8caaeb","#bddff1"],"bh16":["#82cfff","#b2bff5"],"bh20":["#c2dbea","#e8ce9e"],"bh22":["#b8a1ec","#92cde9"]};
const clamp=x=>Math.max(0,Math.min(1,x)),seg=(t,a,b)=>clamp((t-a)/(b-a)),ease=x=>1-(1-clamp(x))**3,PI=Math.PI,TAU=PI*2;
  function drawHseiLing(ctx,t,w=700,h=430){
    const variant='wave-cross';
    const clamp=x=>Math.max(0,Math.min(1,x)),seg=(a,b)=>clamp((t-a)/(b-a)),ease=x=>1-(1-clamp(x))**3;
    const a=ease(seg(0,.13))*(1-ease(seg(.83,1))),q=ease(seg(.08,.65));
    const jade='#a8c9b4',gold='#efd29a',ice='#d2e8e0',TAU=Math.PI*2;
    ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w/2,h/2);ctx.scale(Math.min(w/460,h/300),Math.min(w/460,h/300));
    function line(points,color=jade,alpha=a,width=1.4){
      ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.shadowColor=color;ctx.shadowBlur=7;ctx.beginPath();
      points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=alpha*.7;ctx.lineWidth=.65;ctx.stroke();ctx.restore();
    }
    function curve(fn,u=1,color=jade,alpha=a,width=1.4){line(Array.from({length:61},(_,i)=>fn(i/60*u)),color,alpha,width);}
    function ring(x,y,rx,ry,color=jade,alpha=a){curve(v=>[x+Math.cos(v*TAU)*rx,y+Math.sin(v*TAU)*ry],1,color,alpha);}
    function star(x,y,r=4,alpha=a){line([[x-r,y],[x+r,y]],gold,alpha);line([[x,y-r],[x,y+r]],gold,alpha);}
    function arrow(x,y,angle,alpha=a){ctx.save();ctx.translate(x,y);ctx.rotate(angle);line([[-10,-6],[0,0],[-10,6]],gold,alpha,2);ctx.restore();}
    function sparks(x,y,p){for(let j=0;j<12;j++){const z=j*2.4,r=68*ease(p);star(x+Math.cos(z)*r,y+Math.sin(z)*r,2,a*Math.sin(p*Math.PI));}}
    if(['wave-sides','wave-rows','wave-cross'].includes(variant)){
      // Symmetric lanes terminate outside the central frame; icons never overlap.
      const box=(x,y,hw,hh,c=jade,alpha=a)=>line([[x-hw,y-hh],[x+hw,y-hh],[x+hw,y+hh],[x-hw,y+hh],[x-hw,y-hh]],c,alpha,1.7);
      box(0,0,29,43,gold);box(0,0,22,35,jade,a*.55);
      const boost=ease(seg(.58,.8));
      line([[-12,1],[0,-10],[12,1]],ice,a,2);
      line([[-12,16-5*boost],[0,5-5*boost],[12,16-5*boost]],gold,a*boost,2);
      let lanes;
      if(variant==='wave-sides')lanes=[[-1,-26,0],[-1,26,0],[1,-26,1],[1,26,1]].map(([side,y,wave])=>({sx:side*128,sy:y,ex:side*52,ey:y,wave}));
      else if(variant==='wave-rows')lanes=[[-16,-1,0],[16,-1,0],[-16,1,1],[16,1,1]].map(([x,side,wave])=>({sx:x,sy:side*111,ex:x,ey:side*66,wave}));
      else lanes=[{sx:-130,sy:0,ex:-52,ey:0,wave:0},{sx:130,sy:0,ex:52,ey:0,wave:0},{sx:0,sy:-112,ex:0,ey:-66,wave:1},{sx:0,sy:112,ex:0,ey:66,wave:1}];
      for(const lane of lanes){
        const begin=.08+lane.wave*.27,p=Math.max(0,Math.min(1,(t-begin)/.36)),move=ease(p);
        const alpha=a*(1-ease(Math.max(0,(p-.72)/.28)));
        const x=lane.sx+(lane.ex-lane.sx)*move,y=lane.sy+(lane.ey-lane.sy)*move;
        line([[lane.sx,lane.sy],[lane.ex,lane.ey]],jade,a*.18);
        box(x,y,10,14,jade,alpha);
        // Identical centered rank marks keep every reserve card upright.
        line([[x-5,y+2],[x,y-3],[x+5,y+2]],gold,alpha,1.4);
        const hit=Math.max(0,Math.min(1,(t-(begin+.26))/.2));
        const edgeX=lane.ex===0?0:Math.sign(lane.ex)*29,edgeY=lane.ey===0?0:Math.sign(lane.ey)*43;
        if(variant==='wave-sides')line([[Math.sign(lane.ex)*29,lane.ey-8],[Math.sign(lane.ex)*29,lane.ey+8]],gold,a*Math.sin(hit*Math.PI),2.5);
        else if(variant==='wave-rows')line([[lane.ex-7,Math.sign(lane.ey)*43],[lane.ex+7,Math.sign(lane.ey)*43]],gold,a*Math.sin(hit*Math.PI),2.5);
        else if(lane.ex)line([[edgeX,-9],[edgeX,9]],gold,a*Math.sin(hit*Math.PI),2.5);
        else line([[-9,edgeY],[9,edgeY]],gold,a*Math.sin(hit*Math.PI),2.5);
      }
      const finish=seg(.68,.96);box(0,0,33+9*finish,47+9*finish,gold,a*Math.sin(finish*Math.PI)*.4);
    }
    ctx.restore();
  }


// Approved October 101-103 artwork; timing and geometry retained from reviewed previews.
function drawOctoberCards(c,id,t,w,h){
const k=id==='102'?0:1,TAU=Math.PI*2,col=id==='101'?'#b7dfa7':id==='102'?'#d393a7':'#ee847c',gold='#efd29a';
const a=ease(seg(t,0,.12))*(1-ease(seg(t,.86,1))),u=ease(seg(t,.04,.3));
c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);
function line(p,color=col,alpha=a,w=1.6){c.save();c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.strokeStyle=color;c.globalAlpha=clamp(alpha*.32);c.lineWidth=w+4;c.shadowBlur=7;c.shadowColor=color;c.stroke();c.globalAlpha=clamp(alpha*1.2);c.lineWidth=w;c.shadowBlur=0;c.stroke();c.restore()}
function curve(fn,color=col,alpha=a,q=1,w=1.6){line(Array.from({length:65},(_,j)=>fn(j/64*q)),color,alpha,w)}
function ellipse(x,y,rx,ry,color=gold,alpha=a){curve(z=>[x+Math.cos(z*TAU)*rx,y+Math.sin(z*TAU)*ry],color,alpha)}
function at(x,y,angle,fn){c.save();c.translate(x,y);c.rotate(angle);fn();c.restore()}
function spark(x,y,q,color=gold,n=22,radius=100){if(q<=0||q>=1)return;for(let j=0;j<n;j++){const z=j*2.39996,r=(.35+j%7/10)*radius*ease(q),l=9*(1-q);line([[x+Math.cos(z)*r,y+Math.sin(z)*r],[x+Math.cos(z)*(r-l),y+Math.sin(z)*(r-l)]],color,a*(1-q),j%5?1.2:2)}}

if(id==='101'){
const rise=ease(seg(t,.08,.52));
c.save();c.beginPath();c.rect(-180,-150,360,212);c.clip();
at(0,64*(1-rise),0,()=>{
 const rays=ease(seg(t,.35,.7));for(let j=0;j<13;j++){let z=Math.PI+j*Math.PI/12;line([[Math.cos(z)*83,12+Math.sin(z)*83],[Math.cos(z)*(83+36*rays),12+Math.sin(z)*(83+36*rays)]],gold,a*rays,1.8)}
 c.save();c.beginPath();c.ellipse(0,12,37,48,0,0,TAU);c.clip();for(let j=-5;j<=5;j++){line([[-50,j*18-45],[50,j*18+45]],gold,a*rise*.8);line([[50,j*18-45],[-50,j*18+45]],gold,a*rise*.8)}c.restore();
 curve(z=>[Math.sin(z*TAU)*37,12+Math.cos(z*TAU)*48],gold,a,rise);
 for(let j=-2;j<=2;j++){let spread=ease(seg(t,.17,.47));line([[0,-31],[j*18*spread,-37-46*rise],[j*7,-33]],col,a*rise,1.8)}
});c.restore();for(let j=0;j<3;j++)curve(z=>[-150+300*z,69+j*12+Math.sin(z*11-t*4)*4],col,a*.65,u);
}else{if(k===0){
const burn=seg(t,.12,.59),blast=seg(t,.6,.95),q=ease(blast),body=a*(1-seg(t,.6,.65));
at(0,15,0,()=>{
c.save();c.globalAlpha=body;c.fillStyle='#10121a';c.beginPath();c.arc(0,0,55,0,TAU);c.fill();c.restore();
ellipse(0,0,55,55,'#c6b7ce',body);
curve(z=>[-18+Math.cos(Math.PI+z*.9)*29,-8+Math.sin(Math.PI+z*.9)*29],gold,body*.6);
at(23,-48,.4,()=>{line([[-11,0],[-11,-17],[11,-17],[11,0]],gold,body,2);ellipse(0,-17,11,3,gold,body)});
const fuse=z=>[30+46*z,-63-35*Math.sin(z*Math.PI*.72)];
curve(z=>fuse(z*(1-burn)),gold,body,1,2.4);
if(t<.6&&burn>0){const p=fuse(1-burn);for(let j=0;j<9;j++){let z=j*TAU/9+t*20,r=7+(j%3)*3;line([[p[0]+Math.cos(z)*3,p[1]+Math.sin(z)*3],[p[0]+Math.cos(z)*r,p[1]+Math.sin(z)*r]],j%2?gold:'#f1a675',a,1.7)}}
});
if(blast>0){
for(let j=0;j<10;j++){let z=j*TAU/10,r=22+91*q;at(Math.cos(z)*r,15+Math.sin(z)*r,z+q*1.2,()=>line([[-9,-8],[7,-11],[13,6],[-9,-8]],j%3?'#b9a8c4':gold,a*(1-blast),2))}
for(let j=0;j<7;j++){let z=j*2.39996,r=60*q;ellipse(Math.cos(z)*r,15+Math.sin(z)*r,12+30*q,12+27*q,'#bcaabe',a*Math.sin(blast*Math.PI)*.45)}
ellipse(0,15,20+130*q,20+100*q,gold,a*(1-blast)*.55);
spark(0,15,blast,gold,42,160);
}
}else{
const enter=ease(seg(t,.03,.24)),red='#d94b62';
// Single-edged knife, handle high right and tip low left.
at(0,-14-18*(1-enter),.48,()=>{
line([[-12,-96],[13,-96],[13,-41],[-12,-41],[-12,-96]],gold,a,2);
for(let j=0;j<4;j++)line([[-10,-85+j*11],[11,-80+j*11]],'#caa788',a*.8,2);
line([[-23,-39],[25,-39]],gold,a,3);
line([[-12,-35],[-12,65],[0,84],[16,48],[17,-35],[-12,-35]],'#c5cbd6',a,2.3);
line([[10,-30],[9,44],[0,76]],'#e8dfd1',a*.55,1);
curve(z=>[14-14*z,44+40*z],red,a*ease(seg(t,.2,.39)),1,3.5);
});
// Gravity stays vertical after the knife rotates.
const tipX=-Math.sin(.48)*84,tipY=-14+Math.cos(.48)*84;
for(let j=0;j<3;j++){
const start=.3+j*.16,grow=seg(t,start,start+.07),fall=seg(t,start+.07,start+.25);
if(t<start||fall>=1)continue;
const x=tipX,y=tipY+fall*fall*66,size=(4+j*.5)*grow;
c.save();c.globalAlpha=a*(1-seg(fall,.85,1));c.fillStyle=red;c.shadowColor=red;c.shadowBlur=8;c.beginPath();c.moveTo(x,y-size*1.8);c.bezierCurveTo(x-size*.25,y-size*.4,x-size*1.25,y+size*.2,x-size*.7,y+size);c.bezierCurveTo(x,y+size*1.8,x+size*1.3,y+size*.6,x+size*.7,y);c.bezierCurveTo(x+size*.4,y-size*.5,x,y-size,x,y-size*1.8);c.fill();c.restore();
}
for(let j=0;j<3;j++){let splash=seg(t,.55+j*.16,.69+j*.16);if(splash>0&&splash<1){ellipse(tipX,tipY+66,3+23*ease(splash),1+4*ease(splash),red,a*(1-splash));for(let n=0;n<5;n++){let z=Math.PI+n*Math.PI/4;line([[tipX+Math.cos(z)*21*splash,tipY+66+Math.sin(z)*14*Math.sin(splash*Math.PI)],[tipX+Math.cos(z)*24*splash,tipY+66+Math.sin(z)*17*Math.sin(splash*Math.PI)]],red,a*(1-splash))}}}
}
}
c.restore();
}


// User-selected banner companions: Sea Breeze, Single Resolve, Sands of Patience.
function drawCaribbea104(c,t,w=700,h=430){const r=0,v=2;
 const cl=x=>Math.max(0,Math.min(1,x)),seg=(a,b)=>cl((t-a)/(b-a)),ease=x=>1-(1-cl(x))**3,TAU=Math.PI*2;
 const a=ease(seg(0,.18))*(1-ease(seg(.8,1))),u=ease(seg(.08,.62)),col=['#8fc9dd','#d4b47b','#baa7d9'][r],gold='#efd29a';
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.scale(Math.min(w/460,h/300),Math.min(w/460,h/300));
 function line(p,color=col,alpha=a,width=1.5){c.save();c.beginPath();p.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.globalAlpha=cl(alpha*.34);c.lineWidth=width+4;c.shadowColor=color;c.shadowBlur=7;c.stroke();c.globalAlpha=cl(alpha*1.2);c.lineWidth=width;c.shadowBlur=0;c.stroke();c.restore()}
 function curve(fn,q=1,color=col,alpha=a,width=1.5){line(Array.from({length:61},(_,i)=>fn(q*i/60)),color,alpha,width)}
 function ring(x,y,rx,ry=rx,color=col,alpha=a){curve(z=>[x+Math.cos(z*TAU)*rx,y+Math.sin(z*TAU)*ry],1,color,alpha)}
 function star(x,y,s=5,alpha=a){line([[x-s,y],[x+s,y]],gold,alpha);line([[x,y-s],[x,y+s]],gold,alpha)}
 function box(x,y,alpha=a){line([[x-15,y-22],[x+15,y-22],[x+15,y+22],[x-15,y+22],[x-15,y-22]],col,alpha);star(x,y,5,alpha)}
 function burst(x,y,p){for(let i=0;i<16;i++){const z=i*2.4,d=70*ease(p);line([[x+Math.cos(z)*d,y+Math.sin(z)*d],[x+Math.cos(z)*(d+5),y+Math.sin(z)*(d+5)]],gold,a*Math.sin(p*Math.PI))}}
 function sun(x,y,rad){ring(x,y,rad,rad,gold);for(let i=0;i<12;i++){const z=i*TAU/12;line([[x+Math.cos(z)*(rad+9),y+Math.sin(z)*(rad+9)],[x+Math.cos(z)*(rad+20),y+Math.sin(z)*(rad+20)]],col)}}
 function flag(x,y,q,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);line([[0,65],[0,65-145*q]],gold);const yy=65-145*q;if(q>.01){curve(z=>[z*67,yy+Math.sin(z*6-t*8)*5],1);curve(z=>[z*67,yy+41+Math.sin(z*6-t*8)*5],1);line([[67,yy+Math.sin(6-t*8)*5],[67,yy+41+Math.sin(6-t*8)*5]])}c.restore()}
 function palmTree(side,baseX,baseY,height,lean,delay){
  const q=ease(seg(.05+delay,.47+delay)),leaf=ease(seg(.25+delay,.66+delay));
  const tx=side*(baseX-lean),ty=baseY-height;
  curve(z=>[side*(baseX-lean*z*z),baseY-height*z],q,gold,a,1.7);
  for(const dir of [-1,1])for(let j=0;j<3;j++){
   const width=43-j*6,dy=-19+j*16;
   curve(z=>[tx+dir*width*z*leaf,ty+(dy*z+26*z*z)*leaf],1,col,a*leaf);
  }
  for(let j=0;j<2;j++)ring(tx+(j?4:-4),ty+6,3,4,gold,a*leaf);
 }
 function sea(y,span){for(let j=0;j<3;j++)curve(z=>[-span+2*span*z,y+j*11+Math.sin(z*TAU*2-t*4+j*.5)*2.4],1,col,a*(.7-j*.18))}
 if(v===2){
  // Fronds sway in a sea breeze as a half-sun emerges over the horizon.
  const sway=Math.sin(t*TAU)*2.6;
  c.save();c.translate(sway,0);palmTree(-1,82,58,118,19,0);c.restore();
  c.save();c.translate(sway*.7,0);palmTree(1,83,58,103,10,.08);c.restore();
  const q=ease(seg(.2,.68)),rad=32*q;
  curve(z=>[Math.cos(Math.PI+z*Math.PI)*rad,22+Math.sin(Math.PI+z*Math.PI)*rad],1,gold);
  line([[-49,22],[49,22]],gold,a*.8);
  for(let j=0;j<7;j++){const z=Math.PI+j*Math.PI/6;line([[Math.cos(z)*(rad+8),22+Math.sin(z)*(rad+8)],[Math.cos(z)*(rad+18),22+Math.sin(z)*(rad+18)]],col,a*q)}
  for(let j=0;j<3;j++)line([[-(21-j*6),33+j*8],[(21-j*6),33+j*8]],gold,a*q*.6);
  sea(70,111);
 }
c.restore();
}
function drawCaribbea105(c,t,w=700,h=430){const r=1,v=0;
 const cl=x=>Math.max(0,Math.min(1,x)),seg=(a,b)=>cl((t-a)/(b-a)),ease=x=>1-(1-cl(x))**3,TAU=Math.PI*2;
 const a=ease(seg(0,.18))*(1-ease(seg(.8,1))),u=ease(seg(.08,.62)),col=['#8fc9dd','#d4b47b','#baa7d9'][r],gold='#efd29a';
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.scale(Math.min(w/460,h/300),Math.min(w/460,h/300));
 function line(p,color=col,alpha=a,width=1.5){c.save();c.beginPath();p.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.globalAlpha=cl(alpha*.34);c.lineWidth=width+4;c.shadowColor=color;c.shadowBlur=7;c.stroke();c.globalAlpha=cl(alpha*1.2);c.lineWidth=width;c.shadowBlur=0;c.stroke();c.restore()}
 function curve(fn,q=1,color=col,alpha=a,width=1.5){line(Array.from({length:61},(_,i)=>fn(q*i/60)),color,alpha,width)}
 function ring(x,y,rx,ry=rx,color=col,alpha=a){curve(z=>[x+Math.cos(z*TAU)*rx,y+Math.sin(z*TAU)*ry],1,color,alpha)}
 function star(x,y,s=5,alpha=a){line([[x-s,y],[x+s,y]],gold,alpha);line([[x,y-s],[x,y+s]],gold,alpha)}
 function box(x,y,alpha=a){line([[x-15,y-22],[x+15,y-22],[x+15,y+22],[x-15,y+22],[x-15,y-22]],col,alpha);star(x,y,5,alpha)}
 function burst(x,y,p){for(let i=0;i<16;i++){const z=i*2.4,d=70*ease(p);line([[x+Math.cos(z)*d,y+Math.sin(z)*d],[x+Math.cos(z)*(d+5),y+Math.sin(z)*(d+5)]],gold,a*Math.sin(p*Math.PI))}}
 function sun(x,y,rad){ring(x,y,rad,rad,gold);for(let i=0;i<12;i++){const z=i*TAU/12;line([[x+Math.cos(z)*(rad+9),y+Math.sin(z)*(rad+9)],[x+Math.cos(z)*(rad+20),y+Math.sin(z)*(rad+20)]],col)}}
 function flag(x,y,q,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);line([[0,65],[0,65-145*q]],gold);const yy=65-145*q;if(q>.01){curve(z=>[z*67,yy+Math.sin(z*6-t*8)*5],1);curve(z=>[z*67,yy+41+Math.sin(z*6-t*8)*5],1);line([[67,yy+Math.sin(6-t*8)*5],[67,yy+41+Math.sin(6-t*8)*5]])}c.restore()}
 function palm(x,y,scale,q){c.save();c.translate(x,y);c.scale(scale,scale);curve(z=>[13*Math.sin(z*1.7),-104*z],q,gold);const top=13*Math.sin(1.7);for(const s of [-1,1])for(let j=0;j<3;j++){const p=ease(seg(.15+j*.05,.62+j*.04));curve(z=>[top+s*(52-j*8)*z*p,-104+(j*18-21)*z+31*z*z],1,col,a*q)}c.restore()}
 function waves(y,span=110){for(let j=0;j<3;j++)curve(z=>[-span+span*2*z,y+j*13+Math.sin(z*TAU*2-t*5+j*.6)*3],1,col,a*(.8-j*.2))}
 function fist(x,y,scale,q){c.save();c.translate(x,y+45*(1-q));c.scale(scale,scale);
  line([[-27,78],[-27,23],[-48,4],[-48,-19],[-38,-27],[-20,-11]],col,a,2);
  line([[-20,-11],[-24,-45],[-18,-54],[-6,-54],[0,-46],[0,-20]],gold,a,2);
  line([[0,-46],[5,-62],[18,-62],[24,-54],[24,-20]],gold,a,2);
  line([[24,-54],[31,-54],[40,-47],[40,-15]],gold,a,2);
  line([[40,-42],[48,-39],[52,-30],[52,2],[31,25],[31,78]],col,a,2);
  line([[-27,63],[31,63]],gold);line([[-20,-10],[9,-14],[23,-3],[12,13],[-4,10]],col);c.restore();
 }
 if(r===1&&v===0){
  // One decisive lift, followed by a tight radial impact.
  const q=ease(seg(.07,.5));fist(0,0,1,q);
  for(let i=0;i<9;i++){const z=Math.PI*.85+i*Math.PI*1.3/8,p=ease(seg(.38,.68));line([[Math.cos(z)*88,Math.sin(z)*88],[Math.cos(z)*(88+23*p),Math.sin(z)*(88+23*p)]],gold,a*p)}
  burst(0,-10,seg(.43,.85));
 }
c.restore();
}
function drawCaribbea106(c,t,w=700,h=430){const r=2,v=0;
 const cl=x=>Math.max(0,Math.min(1,x)),seg=(a,b)=>cl((t-a)/(b-a)),ease=x=>1-(1-cl(x))**3,TAU=Math.PI*2;
 const a=ease(seg(0,.18))*(1-ease(seg(.8,1))),u=ease(seg(.08,.62)),col=['#8fc9dd','#d4b47b','#baa7d9'][r],gold='#efd29a';
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.scale(Math.min(w/460,h/300),Math.min(w/460,h/300));
 function line(p,color=col,alpha=a,width=1.5){c.save();c.beginPath();p.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.globalAlpha=cl(alpha*.34);c.lineWidth=width+4;c.shadowColor=color;c.shadowBlur=7;c.stroke();c.globalAlpha=cl(alpha*1.2);c.lineWidth=width;c.shadowBlur=0;c.stroke();c.restore()}
 function curve(fn,q=1,color=col,alpha=a,width=1.5){line(Array.from({length:61},(_,i)=>fn(q*i/60)),color,alpha,width)}
 function ring(x,y,rx,ry=rx,color=col,alpha=a){curve(z=>[x+Math.cos(z*TAU)*rx,y+Math.sin(z*TAU)*ry],1,color,alpha)}
 function star(x,y,s=5,alpha=a){line([[x-s,y],[x+s,y]],gold,alpha);line([[x,y-s],[x,y+s]],gold,alpha)}
 function box(x,y,alpha=a){line([[x-15,y-22],[x+15,y-22],[x+15,y+22],[x-15,y+22],[x-15,y-22]],col,alpha);star(x,y,5,alpha)}
 function burst(x,y,p){for(let i=0;i<16;i++){const z=i*2.4,d=70*ease(p);line([[x+Math.cos(z)*d,y+Math.sin(z)*d],[x+Math.cos(z)*(d+5),y+Math.sin(z)*(d+5)]],gold,a*Math.sin(p*Math.PI))}}
 function sun(x,y,rad){ring(x,y,rad,rad,gold);for(let i=0;i<12;i++){const z=i*TAU/12;line([[x+Math.cos(z)*(rad+9),y+Math.sin(z)*(rad+9)],[x+Math.cos(z)*(rad+20),y+Math.sin(z)*(rad+20)]],col)}}
 function flag(x,y,q,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);line([[0,65],[0,65-145*q]],gold);const yy=65-145*q;if(q>.01){curve(z=>[z*67,yy+Math.sin(z*6-t*8)*5],1);curve(z=>[z*67,yy+41+Math.sin(z*6-t*8)*5],1);line([[67,yy+Math.sin(6-t*8)*5],[67,yy+41+Math.sin(6-t*8)*5]])}c.restore()}
 if(r===2&&v===0){
  // Sand drains into a patient hourglass; the lower chamber fills.
  line([[-43,-70],[43,-70]],gold,a,2);line([[-43,70],[43,70]],gold,a,2);
  for(const s of [-1,1])curve(z=>[s*(35*Math.abs(2*z-1)**.7+2),-62+124*z],1,col);
  const q=ease(seg(.08,.75));line([[-25*(1-q),-42+32*q],[25*(1-q),-42+32*q]],gold);
  for(let i=0;i<6;i++){const y=58-i*5,hw=(27-i*4)*q;line([[-hw,y],[hw,y]],gold,a*q)}
  for(let i=0;i<7;i++){const y=((t*130+i*9)%57);star(0,y,1.1,a*(1-seg(.7,.85)))}
  burst(0,45,seg(.68,.96));
 }
c.restore();
}

function drawHenryForged(c,t,w=700,h=430){const v=0;const seg=(x,y)=>clamp((t-x)/(y-x)),a=ease(seg(0,.16))*(1-ease(seg(.83,1))),gold='#efd29a',red='#ed777b';c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.scale(Math.min(w/460,h/300),Math.min(w/460,h/300));
function line(pts,color=gold,alpha=a,width=1.6){c.save();c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.lineJoin='round';c.lineCap='round';c.strokeStyle=color;c.shadowColor=color;c.shadowBlur=7;c.globalAlpha=alpha*.28;c.lineWidth=width+3;c.stroke();c.shadowBlur=0;c.globalAlpha=alpha;c.lineWidth=width;c.stroke();c.restore()}
function curve(fn,q=1,color=gold,alpha=a,width=1.6){line(Array.from({length:65},(_,i)=>fn(q*i/64)),color,alpha,width)}
function star(x,y,r,alpha=a){line(Array.from({length:11},(_,i)=>{const z=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.43:r;return[x+Math.cos(z)*rad,y+Math.sin(z)*rad]}),red,alpha,1.8)}
function hammer(q){c.save();c.translate(-55*(1-q),-45*(1-q));c.rotate(-.55*(1-q));
 // Build a conventional T-shaped hammer, then tilt the whole tool. The head
 // stays perpendicular to the shaft rather than extending along it.
 c.translate(-23,-31);c.rotate(-Math.PI/4);
 line([[-6,10],[-6,98],[6,98],[6,10]],gold,a,2.2);
 line([[-29,-12],[29,-12],[29,10],[-29,10],[-29,-12]],gold,a,2.2);
 line([[-20,-11],[-20,9]],gold,a*.55,1);
 line([[20,-11],[20,9]],gold,a*.55,1);
 c.restore()}
function sickle(q){c.save();c.translate(62*(1-q),22*(1-q));c.rotate(.7*(1-q));
 const outer=z=>{const ang=-2.15+z*4.1;return[7+Math.cos(ang)*53,-10+Math.sin(ang)*53]};
 const inner=z=>{const ang=1.95-z*3.35;return[5+Math.cos(ang)*38,-15+Math.sin(ang)*38]};
 curve(outer,1,gold,a,2);const end=outer(1);line([end,[-46,72],[-56,63],[-24,29]],gold,a,2);curve(inner,1,gold,a,2);line([inner(1),outer(0)],gold,a,2);c.restore()}
function emblem(q,scale=1){c.save();c.scale(scale,scale);sickle(q);hammer(q);c.restore()}
function sparks(p){for(let j=0;j<20;j++){const z=j*2.4,r=20+95*ease(p);line([[Math.cos(z)*r,Math.sin(z)*r],[Math.cos(z)*(r+7*(1-p)),Math.sin(z)*(r+7*(1-p))]],j%3?gold:red,a*Math.sin(p*Math.PI),1)}}
if(v===0){const q=ease(seg(.08,.52));emblem(q);sparks(seg(.48,.87));const p=seg(.52,.87);curve(z=>[Math.cos(z*TAU)*(65+53*p),Math.sin(z*TAU)*(65+53*p)],1,red,a*(1-p)*.5);star(0,-99,15,a*ease(seg(.48,.7)))}
if(v===1){const q=ease(seg(.06,.54));c.save();c.translate(0,45*(1-q));line([[-112,110],[-112,-104]],gold);curve(z=>[-112+229*z,-87+Math.sin(z*TAU-t*5)*9],q,red,a,2);curve(z=>[-112+229*z,73+Math.sin(z*TAU-t*5)*9],q,red,a,2);if(q>.99)line([[117,-87+Math.sin(TAU-t*5)*9],[106,-5],[117,73+Math.sin(TAU-t*5)*9]],red);c.save();c.translate(-3,-3);emblem(ease(seg(.17,.63)),.72);c.restore();star(-83,-61,11,a*q);c.restore()}
if(v===2){const q=ease(seg(.08,.58));emblem(q,.8);for(const s of [-1,1]){curve(z=>[s*(20+70*Math.sin(z*1.55)),94-164*z],q,red);for(let j=0;j<8;j++){const p=ease(seg(.13+j*.05,.38+j*.05)),z=(j+.4)/8,x=s*(20+70*Math.sin(z*1.55)),y=94-164*z;line([[x,y],[x-s*19*p,y-21*p],[x-s*19*p,y-7*p],[x,y]],gold,a*p);line([[x,y],[x+s*14*p,y-20*p],[x+s*17*p,y-5*p],[x,y]],gold,a*p)}}star(0,-103,18,a*ease(seg(.46,.7)));const p=ease(seg(.5,.77));line([[-57*p,100],[0,89],[57*p,100]],red,a*p,2)}
c.restore()}
function drawAnneKnightsGambit(c,t,w=700,h=430){
 const clamp=x=>Math.max(0,Math.min(1,x)),seg=(a,b)=>clamp((t-a)/(b-a)),ease=x=>1-(1-clamp(x))**3;
 const a=ease(seg(0,.14))*(1-ease(seg(.82,1))),jade='#99d5ba',gold='#efd29a';
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);let scale=Math.min(w/350,h/255);c.scale(scale,scale);
 function line(p,col=jade,alpha=a,width=1.5){c.save();c.beginPath();p.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.lineJoin='round';c.lineCap='round';c.strokeStyle=col;c.globalAlpha=clamp(alpha*.3);c.lineWidth=width+4;c.shadowColor=col;c.shadowBlur=8;c.stroke();c.globalAlpha=clamp(alpha);c.lineWidth=width;c.shadowBlur=0;c.stroke();c.restore()}
 function curve(fn,q=1,col=jade,alpha=a){line(Array.from({length:65},(_,i)=>fn(q*i/64)),col,alpha)}
 function burst(x,y,p){for(let i=0;i<12;i++){let z=i*2.4,d=15+55*ease(p);line([[x+Math.cos(z)*d,y+Math.sin(z)*d],[x+Math.cos(z)*(d+4),y+Math.sin(z)*(d+4)]],gold,a*Math.sin(p*Math.PI))}}
 // Approved Knight's Gambit: a planned L-route, knight leap, and landing sparks.
 const board=(x,y)=>[(x-2.5)*(32+5*y),-2+19*y];
 const boardAlpha=a*ease(seg(.01,.2));
 for(let n=0;n<=5;n++){
  line([board(n,0),board(n,5)],jade,boardAlpha*.3,1);
  line([board(0,n),board(5,n)],jade,boardAlpha*.3,1);
 }
 function tile(x,y,alpha=a){line([board(x-.5,y-.5),board(x+.5,y-.5),board(x+.5,y+.5),board(x-.5,y+.5),board(x-.5,y-.5)],gold,alpha,1.5)}
 function knight(x,y,size=1,alpha=a){c.save();c.translate(x,y);c.scale(size,size);line([[-21,0],[24,0],[20,-10],[-18,-10],[-21,0]],gold,alpha);line([[-16,-11],[-13,-28],[0,-41],[-16,-37],[-22,-44],[-8,-59],[-7,-69],[2,-64],[11,-61],[19,-46],[21,-27],[16,-11]],gold,alpha);line([[-8,-51],[-4,-51]],jade,alpha,2);c.restore()}
 {
  // The L-shaped route is drawn before the knight leaps to its destination.
  const start=board(1.5,3.5),corner=board(1.5,1.5),end=board(3.5,1.5),q=ease(seg(.31,.7));
  const plan=ease(seg(.08,.37));
  if(plan<.5)line([start,[start[0]+(corner[0]-start[0])*plan*2,start[1]+(corner[1]-start[1])*plan*2]],jade,a*.7);
  else line([start,corner,[corner[0]+(end[0]-corner[0])*(plan-.5)*2,corner[1]+(end[1]-corner[1])*(plan-.5)*2]],jade,a*.7);
  tile(3.5,1.5,a*ease(seg(.2,.4)));
  const x=start[0]+(end[0]-start[0])*q,y=start[1]+(end[1]-start[1])*q-44*Math.sin(q*Math.PI);
  knight(x,y,.9);burst(end[0],end[1]-22,seg(.69,.97));
 }


 c.restore();
}
function drawJakobShield(c,t,w,h){const gold='#efd29a',violet='#bfaddf';function line(c,pts,col=gold,a=1,w=2,fill=false){c.save();c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.shadowColor=col;c.shadowBlur=7;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));if(fill){c.closePath();}c.stroke();c.restore()}
function ring(c,x,y,rx,ry,col=gold,a=1){const p=Array.from({length:81},(_,i)=>[x+Math.cos(i/80*Math.PI*2)*rx,y+Math.sin(i/80*Math.PI*2)*ry]);line(c,p,col,a,1.3)}
function sparks(c,p){for(let i=0;i<12;i++){let z=i*2.4,r=90+ease(p)*85,x=Math.cos(z)*r,y=Math.sin(z)*r;line(c,[[x-3,y],[x+3,y]],gold,Math.sin(p*Math.PI),1.3);line(c,[[x,y-3],[x,y+3]],gold,Math.sin(p*Math.PI),1.3)}}
function shieldHalf(c,side,q){c.save();c.translate(side*q*64,q*19);c.rotate(side*q*.2);line(c,[[0,-103],[side*83,-78],[side*73,25],[side*43,72],[0,105],[side*8,62],[-side*7,30],[side*6,-3],[-side*5,-41],[0,-103]],violet,1,2,true);line(c,[[side*13,-79],[side*62,-63],[side*54,18],[side*30,57]],gold,.7,1.5);c.restore()}
function laurel(c,side,a){for(let i=0;i<6;i++){let y=65-i*24,x=side*(90+Math.sin(i/6*Math.PI)*28);line(c,[[x,y+13],[x+side*18,y],[x+side*10,y-15],[x,y+13]],gold,a,1.2);}}
function gauntlet(c,t){const grip=ease(seg(t,.24,.64)),breaks=ease(seg(t,.63,.84));c.save();c.scale(.67,.67);shieldHalf(c,-1,breaks*.7);shieldHalf(c,1,breaks*.7);c.restore();for(let side of [-1,1]){c.save();c.translate(side*(130-grip*60),18);c.scale(side,1);line(c,[[90,110],[20,100],[8,45],[-17,15],[-22,-34],[-10,-57],[7,-48],[16,-8],[38,5],[23,-30],[27,-67],[43,-77],[56,-64],[57,-20],[69,-4],[68,-57],[80,-70],[94,-55],[100,20],[88,54],[90,110]],violet,1,2,true);line(c,[[20,80],[88,88]],gold,1,2);line(c,[[32,45],[66,53],[83,34]],gold,.8,1.5);line(c,[[28,-43],[49,-40]],gold,.7,1.2);c.restore()}sparks(c,seg(t,.63,.93))}
function crown(c,t){let pressure=ease(seg(t,.2,.57)),q=ease(seg(t,.57,.87));for(let side of [-1,1]){c.save();c.translate(side*q*55,q*30);c.rotate(side*q*.24);c.scale(side,1-pressure*.13);line(c,[[0,-83],[32,-24],[92,-64],[76,42],[0,42],[7,17],[-4,-8],[6,-38],[0,-83]],gold,1,2.6,true);line(c,[[9,24],[78,24]],violet,1,2);line(c,[[21,5],[29,-6],[37,5],[29,14],[21,5]],violet,1,1.7);ring(c,92,-65,5,5,gold);c.restore()}for(let side of [-1,1]){let x=side*(145-pressure*48);line(c,[[x,-73],[x,-25],[x-side*10,0],[x,25],[x,65]],violet,1-q,2)}laurel(c,-1,.45*(1-q));laurel(c,1,.45*(1-q));sparks(c,seg(t,.57,.91))}
function shield(c,t){let q=ease(seg(t,.53,.83));shieldHalf(c,-1,q);shieldHalf(c,1,q);if(t<.55){c.save();c.globalAlpha=1-ease(seg(t,.46,.55));line(c,[[-30,-37],[0,-56],[30,-37],[0,30],[-30,-37]],gold,1,2);line(c,[[0,-53],[0,29]],gold,1,1.2);c.restore()}let strike=seg(t,.27,.54);if(strike>0&&strike<1){c.save();c.translate(-160+160*ease(strike),-145+145*ease(strike));c.rotate(-.6);line(c,[[-16,-66],[16,-66],[16,25],[-16,25],[-16,-66]],gold,1,2,true);line(c,[[-43,25],[43,25],[43,65],[-43,65],[-43,25]],violet,1,2.5,true);c.restore()}sparks(c,seg(t,.53,.88))}

c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);const scale=Math.min(w/460,h/300);c.scale(scale,scale);c.globalAlpha=ease(seg(t,0,.13))*(1-ease(seg(t,.9,1)));shield(c,t);c.restore();}
function drawDylanLibertyTorch(c,t,w,h){const gold='#efd29a',fade=ease(seg(t,0,.13))*(1-ease(seg(t,1.33,1.5)));function line(c,pts,col=gold,a=1,w=2,fill=false){c.save();c.globalAlpha=a*fade;c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.shadowColor=col;c.shadowBlur=7;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));if(fill){c.closePath();}c.stroke();c.restore()}
function torch(c,t){const blue='#89bfff',p=ease(seg(t,.03,.36));c.save();c.translate(0,45*(1-p));line(c,[[-17,93],[-30,-15],[30,-15],[17,93],[-17,93]],gold,p,2,true);line(c,[[-40,-15],[-47,-36],[47,-36],[40,-15],[-40,-15]],blue,p,2,true);for(let j=0;j<4;j++)line(c,[[-25+j*17,-10],[-13+j*9,86]],blue,p*.65,1.2);const fire=ease(seg(t,.24,.63));line(c,[[-32,-41],[-46,-69],[-28,-96],[-20,-75],[-8,-123],[14,-157],[12,-106],[36,-121],[44,-82],[30,-42]],gold,fire,2.3,true);line(c,[[-10,-42],[-16,-70],[0,-105],[7,-79],[21,-63],[10,-42]],blue,fire,1.7);c.restore();for(let j=0;j<7;j++){let q=ease(seg(t,.51+j*.025,.74+j*.025)),z=-Math.PI+j*Math.PI/6;line(c,[[Math.cos(z)*88,Math.sin(z)*88-30],[Math.cos(z)*(88+35*q),Math.sin(z)*(88+35*q)-30]],gold,q,1.4)}}
c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2+12);const scale=Math.min(w/460,h/350);c.scale(scale,scale);torch(c,t);c.restore();}
function drawZoeCarolynConcept(c,id,t,w,h){
 const k=String(id)==='04'?0:3, main=k===0?'#c4a5f0':'#bdd886',gold='#efd29a';
 const fade=ease(seg(t,0,.13))*(1-ease(seg(t,1.33,1.5)));
 // Carolyn fills the cinematic; Zoe gets a more moderate enlargement.
 const cinematicScale=k===0?1.4:1.6;
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);const scale=Math.min(w/700,h/400)*cinematicScale;c.scale(scale,scale);
  function line(points,color=main,a=1,width=2,close=false){c.save();c.globalAlpha=fade*a;c.strokeStyle=color;c.shadowColor=color;c.shadowBlur=8;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));if(close)c.closePath();c.stroke();c.restore();}
 function curve(fn,color=main,a=1,width=2){line(Array.from({length:81},(_,i)=>fn(i/80)),color,a,width);}
 function ring(x,y,rx,ry=rx,color=gold,a=1,rot=0){curve(v=>{const z=v*Math.PI*2,u=Math.cos(z)*rx,w=Math.sin(z)*ry;return[x+u*Math.cos(rot)-w*Math.sin(rot),y+u*Math.sin(rot)+w*Math.cos(rot)];},color,a);}
 function square(r,a=1){line([[-r,-r],[r,-r],[r,r],[-r,r]],gold,a,2,true);}
 function eye(y,size,open){curve(v=>[(v-.5)*size, y-Math.sin(v*Math.PI)*size*.25*open]);curve(v=>[(v-.5)*size,y+Math.sin(v*Math.PI)*size*.25*open]);ring(0,y,size*.12,size*.12*open,gold,open);}

 if(k===0){
  const open=ease(seg(t,.05,.38)),lock=ease(seg(t,.36,.66));eye(-30,200,open);
  ring(0,-30,9,9,gold,open);line([[0,0],[0,70]],gold,lock);
  c.save();c.translate(0,85);square(28,lock);for(const side of [-1,1])line([[side*(100-50*lock),-20],[side*45,-20],[side*45,20],[side*(100-50*lock),20]],main,lock);c.restore();
  for(let j=0;j<6;j++){const x=(j-2.5)*35;line([[x,-108],[x,-88]],gold,open*.35);}
}else{  const dissolve=ease(seg(t,.18,.63)),seal=ease(seg(t,.63,.84));
  square(47,1-dissolve);for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++){
   const a=(x*5+y)*2.399+t*3,dist=90+((x+y+8)%4)*12;
   const px=x*18*(1-dissolve)+Math.cos(a)*dist*dissolve*(1-seal),py=y*18*(1-dissolve)+Math.sin(a)*dist*.7*dissolve*(1-seal);
   ring(px,py,2.3,2.3,(x+y)%2?main:gold,1-seal);
  }
  square(52,seal);line([[-30,30],[30,-30]],main,seal,3);ring(0,0,78,78,main,seal*.5);}
 c.restore();
}
function drawRecentSignature(ctx,id,t,w=700,h=430){
  const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3),seg=(a,b)=>ease((t-a)/(b-a));
  const fade=seg(0,.13)*(1-seg(.84,1)),gold='#f4e0ad';
  ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w/2,h/2);ctx.scale(Math.min(w/700,h/430),Math.min(w/700,h/430));
  function ink(color,alpha,width,draw){if(alpha<=0)return;ctx.save();ctx.beginPath();draw();ctx.strokeStyle=color;ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=alpha*.3;ctx.lineWidth=width+4;ctx.shadowColor=color;ctx.shadowBlur=7;ctx.stroke();ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.shadowBlur=0;ctx.stroke();ctx.restore();}
  function circle(x,y,r,color,alpha,width=1.7){if(r>0)ink(color,alpha,width,()=>ctx.arc(x,y,r,0,Math.PI*2));}
  function poly(points,color,alpha,width=1.7,close=false){ink(color,alpha,width,()=>{points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));if(close)ctx.closePath();});}
  if(id==='121'){
    const seal=seg(.04,.48),flame=seg(.29,.63),rise=seg(.32,.70);
    circle(0,0,105*seal,'#efa970',fade*seal,2.5);
    circle(0,0,83*seal,'#f9d19b',fade*seal*.64,1.7);
    for(let i=0;i<8;i++){
      const z=i*Math.PI/4+t*Math.PI*1.2,show=seg(.1+i*.023,.43+i*.023);
      poly([[Math.cos(z)*93,Math.sin(z)*93-5],[Math.cos(z)*93+5,Math.sin(z)*93],[Math.cos(z)*93,Math.sin(z)*93+5],[Math.cos(z)*93-5,Math.sin(z)*93]],'#ffd8a7',fade*show,1.7,true);
    }
    ctx.save();ctx.translate(0,34*(1-rise));ctx.scale(1.13,1.13);
    ink('#f4a46b',fade*flame,2.8,()=>{ctx.moveTo(0,50);ctx.bezierCurveTo(-30,34,-35,9,-19,-15);ctx.bezierCurveTo(-19,5,-8,5,-10,-14);ctx.bezierCurveTo(-12,-31,-2,-39,4,-54);ctx.bezierCurveTo(5,-31,17,-22,17,-7);ctx.bezierCurveTo(25,-15,24,-25,22,-35);ctx.bezierCurveTo(44,2,36,30,0,50);ctx.closePath();});
    ink('#ffe0a4',fade*flame*.85,2,()=>{ctx.moveTo(0,35);ctx.bezierCurveTo(-13,20,-12,7,1,-10);ctx.bezierCurveTo(4,5,16,11,12,26);ctx.quadraticCurveTo(6,36,0,35);ctx.closePath();});ctx.restore();
    circle(0,0,56*seg(.56,.86),'#ffd19b',fade*(1-t)*.6);
  }else if(id==='122'){
    const outer=seg(.04,.43),spirit=seg(.39,.68);
    circle(0,0,116*outer,'#d4dcf1',fade*outer,2);
    ink('#e8d9b5',fade*outer,1.7,()=>{for(let i=0;i<6;i++){const z=i*Math.PI/3;ctx.moveTo(Math.cos(z)*113,Math.sin(z)*113);ctx.lineTo(Math.cos(z+Math.PI*2/3)*113,Math.sin(z+Math.PI*2/3)*113);}});
    ctx.save();ctx.translate(0,49*(1-spirit));ctx.scale(.88,.88);
    ink('#e8f2ff',fade*spirit,2.5,()=>{ctx.moveTo(-29,43);ctx.lineTo(-29,-8);ctx.bezierCurveTo(-29,-42,-14,-56,0,-56);ctx.bezierCurveTo(14,-56,29,-42,29,-8);ctx.lineTo(29,43);ctx.lineTo(17,31);ctx.lineTo(6,45);ctx.lineTo(-6,31);ctx.lineTo(-18,45);ctx.closePath();});
    circle(-10,-10,2.5,'#e8f2ff',fade*spirit,2);circle(10,-10,2.5,'#e8f2ff',fade*spirit,2);ctx.restore();
  }else if(id==='124'){
    const appear=seg(.03,.25),open=seg(.34,.75),col='#e8d990';
    ctx.save();ctx.translate(0,-89*open);ctx.rotate(-.08*open);
    ink(col,fade*appear,2.3,()=>{ctx.moveTo(0,-130);ctx.bezierCurveTo(-57,-129,-91,-68,-89,11);ctx.lineTo(-63,2);ctx.lineTo(-44,21);ctx.lineTo(-23,2);ctx.lineTo(-2,19);ctx.lineTo(21,1);ctx.lineTo(43,20);ctx.lineTo(65,-1);ctx.lineTo(89,11);ctx.bezierCurveTo(91,-68,57,-129,0,-130);ctx.closePath();});ctx.restore();
    ctx.save();ctx.translate(0,23*open);ink('#fff0c5',fade*appear,2.3,()=>{ctx.moveTo(-89,11);ctx.lineTo(-63,2);ctx.lineTo(-44,21);ctx.lineTo(-23,2);ctx.lineTo(-2,19);ctx.lineTo(21,1);ctx.lineTo(43,20);ctx.lineTo(65,-1);ctx.lineTo(89,11);ctx.bezierCurveTo(87,82,53,137,0,140);ctx.bezierCurveTo(-53,137,-87,82,-89,11);ctx.closePath();});ctx.restore();
  }else if(id==='125'){
    const col='#dbca92',papers=[[-185,-111,112,95],[54,-117,114,98],[-85,27,125,91],[134,32,106,80]],centers=papers.map(([x,y,w,h])=>[x+w/2,y+h/2]);
    const connect=seg(.61,.82);[[0,1],[1,2],[2,3],[3,0]].forEach(([a,b],i)=>{const p=centers[a],q=centers[b];poly([p,[p[0]+(q[0]-p[0])*connect,p[1]+(q[1]-p[1])*connect]],gold,fade*connect,1.6);});
    papers.forEach(([x,y,w,h],i)=>{const show=seg(.36+i*.055,.58+i*.055);ctx.save();ctx.translate(0,30*(1-show));const alpha=fade*show;ink(col,alpha,1.9,()=>ctx.rect(x,y,w,h));for(let j=0;j<3;j++)poly([[x+13,y+22+j*12],[x+w-(j%2?25:15),y+22+j*12]],gold,alpha*.58,1.25);circle(x+w/2,y+9,4,gold,alpha,1.4);ctx.restore();});
    const lens=seg(.04,.22)*(1-seg(.43,.66));ctx.save();ctx.translate(-82*(1-seg(.04,.35)),0);circle(0,-13,74,gold,fade*lens,2.2);circle(0,-13,63,col,fade*lens*.65,1.3);poly([[53,40],[128,115],[137,107],[65,37]],gold,fade*lens,2.1,true);ctx.restore();
  }else if(id==='126'){
    const col='#e78763',blue='#d9faff',seal=seg(.04,.38),fire=seg(.23,.57),bolt=seg(.44,.73);
    circle(0,0,126*seal,gold,fade*seal);circle(0,0,110*seal,col,fade*seal*.55);poly([[0,-105],[0,105]],gold,fade*seal*.75,1.7);
    if(fire>0){
      const flame=new Path2D();flame.moveTo(-67,54);flame.quadraticCurveTo(-95,32,-73,-4);
      flame.quadraticCurveTo(-73,17,-61,20);flame.quadraticCurveTo(-63,-8,-40,-36);
      flame.quadraticCurveTo(-43,-6,-28,11);flame.quadraticCurveTo(-18,-3,-15,-14);
      flame.quadraticCurveTo(-3,31,-29,54);flame.closePath();
      ctx.save();ctx.strokeStyle=col;ctx.lineWidth=2.25;ctx.lineCap='round';ctx.lineJoin='round';
      ctx.globalAlpha=fade*fire;ctx.setLineDash([490,490]);ctx.lineDashOffset=490*(1-fire);
      ctx.shadowColor=col;ctx.shadowBlur=7;ctx.stroke(flame);ctx.restore();
    }
    poly([[52,-47],[23,6],[48,6],[19,66],[80,-5],[54,-5],[78,-47]],blue,fade*bolt,2.25,true);
    circle(0,0,8+39*seg(.7,.9),gold,fade*(1-seg(.78,.95))*.55,1.4);
  }else if(id==='127'){
    const col='#91d2dc',dial=seg(.04,.36),rewind=seg(.19,.66),angle=(1-rewind)*Math.PI*5/3;
    circle(0,0,122*dial,col,fade*dial);circle(0,0,107*dial,gold,fade*dial*.65);
    for(let i=0;i<12;i++){const z=i*Math.PI/6,r0=i%3===0?96:103,r1=115;poly([[Math.cos(z)*r0,Math.sin(z)*r0],[Math.cos(z)*r1,Math.sin(z)*r1]],gold,fade*dial,1.6);}
    ctx.save();ctx.rotate(angle);poly([[0,0],[0,-79]],col,fade*dial,2.5);poly([[0,0],[52,31]],gold,fade*dial,2.2);ctx.restore();circle(0,0,7,gold,fade*dial,1.8);
    const echo=seg(.67,.9);circle(0,0,20+88*echo,col,fade*echo*(1-echo)*.65,1.5);
  }
  ctx.restore();
}
function drawNytressSunward(ctx,t,w=700,h=430){
  const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3),seg=(a,b)=>ease((t-a)/(b-a));
  const fade=1-seg(.84,1),leftJoin=seg(0,.36),rightJoin=seg(.06,.42),center=seg(.39,.665),rays=seg(.51,.835),spark=seg(.645,.92);
  const warm='#e4ad83',cool='#9dcdda',gold='#f4e0ad';
  ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w/2,h/2);const scale=Math.min(w/300,h/180);ctx.scale(scale,scale);
  function stroke(color,alpha,width,draw){if(alpha<=0)return;ctx.save();ctx.beginPath();draw();ctx.strokeStyle=color;ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=alpha*.33;ctx.lineWidth=width+4;ctx.shadowColor=color;ctx.shadowBlur=7;ctx.stroke();ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.shadowBlur=0;ctx.stroke();ctx.restore();}
  function half(radius,left,color){const join=left?leftJoin:rightJoin,shift=(left?-1:1)*54*(1-join),size=radius*(.7+.3*join),start=left?Math.PI/2:-Math.PI/2,end=left?Math.PI*1.5:Math.PI/2;stroke(color,fade*join,1.55,()=>ctx.arc(shift,0,size,start,end));}
  half(61,true,warm);half(61,false,cool);half(45,true,warm);half(45,false,cool);
  const coreSize=.2+.8*center;
  stroke(gold,fade*center,1.55,()=>ctx.arc(0,0,16*coreSize,0,Math.PI*2));
  stroke(gold,fade*center,1.55,()=>ctx.arc(0,0,8*coreSize,0,Math.PI*2));
  for(let i=0;i<8;i++){const z=i*Math.PI/4,inner=24,outer=inner+12*rays;stroke('#efd2a0',fade*rays,1.5,()=>{ctx.moveTo(Math.cos(z)*inner,Math.sin(z)*inner);ctx.lineTo(Math.cos(z)*outer,Math.sin(z)*outer);});}
  stroke('#f9efcb',fade*(1-spark)*spark,1.5,()=>ctx.arc(0,0,10*(.3+1.1*spark),0,Math.PI*2));
  ctx.restore();
}
function drawKotohaMoonbound(ctx,t,w=700,h=430){
 const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>1-Math.pow(1-clamp(v),3);
 const fade=ease(t/.15)*(1-ease((t-.8)/.2));
 ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w/2,h/2);const scale=Math.min(w/400,h/320);ctx.scale(scale,scale);
 function path(d,color,alpha=1,width=2,trace=1){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=fade*alpha;ctx.shadowColor=color;ctx.shadowBlur=4;if(trace<1){ctx.setLineDash([900]);ctx.lineDashOffset=900*(1-trace);}ctx.stroke(new Path2D(d));ctx.restore();}
 path('M-33-104A110 110 0 1 0 90 64A103 103 0 0 1-33-104Z','#e3d2a7',1,2,ease((t-.04)/.52));
 ctx.save();const settle=ease(t/.45);ctx.rotate((1-settle)*-.26);ctx.scale(.69*(1.3-.3*settle),.69*(1.3-.3*settle));
 path('M-80-16L-96-100-42-63Q0-83 42-63L96-100 80-16 64 43 22 79 0 91-22 79-64 43Z M-77-68L-70-29-49-49 M77-68L70-29 49-49 M-56 20L-25 30-13 53 M56 20L25 30 13 53 M-13 53L0 61 13 53 M0 61V78 M-22 79L0 73 22 79','#b2e5e7',settle);
 path('M-67-14Q-43-27-16-8Q-40 10-67-14Z M67-14Q43-27 16-8Q40 10 67-14Z M-42-17V0 M42-17V0','#cab2f2',ease((t-.35)/.2));
 path('M-17-40L0-55 17-40 0-29Z M-73 2L-60 8 M73 2L60 8','#ec8999',settle);ctx.restore();
 const halo=ease((t-.45)/.25);for(let j=0;j<12;j++){ctx.save();ctx.rotate(j*Math.PI/6);ctx.translate(0,-131*(.7+.3*halo));path('M0-4V4M-4 0H4','#e3d2a7',halo*.8,1.4);ctx.restore();}ctx.restore();
}
function draw(ctx,id,t,w=700,h=430,options={}){
function drawEncoreChoice(ctx,id,t,w,h,j=0){
ctx.save();try{ctx.clearRect(0,0,w,h);ctx.translate(w/2,h/2);let scale=Math.min(w/700,h/430);ctx.scale(scale,scale);
const c=ctx,clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>1-(1-clamp(x))**3,T=Math.PI*2,P=Math.PI,S=Math.sin,C=Math.cos,u=t*T,m=ease(t*3),h1=ease((t-.35)*4),sec=t*2,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),D=[-1,1],fade=(z,f)=>{c.save();c.globalAlpha*=clamp(z);f();c.restore()},trace=(N,f,k,w=1.6)=>L(Array.from({length:N},(_,i)=>f(i/(N-1))),k,w),a=id==='10'?'#daabff':'#ffb382',b='#ffe586',gold='#ffe19b',white='#fff3db';
ctx.globalAlpha*=clamp(10*t)*clamp(8*(1.5-t));ctx.lineJoin=ctx.lineCap='round';ctx.shadowColor=a;ctx.shadowBlur=6;
function line(p,c=gold,w=1.8,fill=false){
 ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=w;ctx.strokeStyle=c;if(fill){ctx.fillStyle=c;ctx.fill()}else ctx.stroke()
}
function oval(x,y,w,h,c,fill=false,r=0){ctx.beginPath();ctx.ellipse(x,y,Math.abs(w),Math.abs(h),r,0,T);ctx.lineWidth=1.8;ctx.strokeStyle=c;ctx.fillStyle=c;fill?ctx.fill():ctx.stroke()}
function local(x,y,r,s,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);fn();ctx.restore()}
function burst(x,y,q,c,n=18,R=70){
 if(q<=0||q>=1)return;
 ctx.save();ctx.globalAlpha*=1-q*q;for(let i=0;i<n;i++)local(x,y,i*2.4,1,()=>{const d=R*(.4+i%7*.1)*ease(q);line([[d*q,0],[d,0]],i%2?c:gold,i%3?1.6:3)});ctx.restore()
}
const L=(p,k=a,w=2)=>line(p,k,w),O=(x,y,r,k=a)=>oval(x,y,r,r,k),each=(N,f)=>{for(let i=0;i<N;i++)f(i,i*T/N)},at=local;
function path(s,k=a,fill='#111328'){let P=new Path2D(s);if(fill){c.fillStyle=fill;c.fill(P)}c.strokeStyle=k;c.lineWidth=2;c.stroke(P)}
function star(x,y,r,k=gold,d=0){at(x,y,d,r/12,()=>path('M0 -14 Q1 -1 11 0 Q1 1 0 14 Q-1 1 -11 0 Q-1 -1 0 -14Z',k,k))}
function halo(x,y,r,k){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k+'88');g.addColorStop(1,k+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function dust(N=65){each(N,i=>fade(.46+.37*S(i+u*2),()=>star(291*C(i*31),170*S(i*23),1+i%4,i%3?a:gold,u)))}
function lens(x,y,r,tilt){at(x,y,tilt,r,()=>{halo(0,0,176,a);each(9,i=>{let rr=232-13*i;fade(.45+.37*S(i+u),()=>oval(0,0,rr,43-i*2,i%3?a:gold))});oval(0,0,76,76,'#050515',true);O(0,0,76,white);O(0,0,82,a);each(4,i=>trace(70,l=>[246*l-123,-(93+i*3)*S(P*l)**3],i%2?b:a,1.6));trace(72,l=>[231*C(l*P),36*S(l*P)],white,3);each(5,i=>{let d=i*1.256+u*1.7;if(S(d)>0||Math.abs(C(d))>.39)star(202*C(d),36*S(d),9,gold,d)})})}
if(id==='81'){const j=0,W=white,a='#ffcd90',exit=A(2.56,.42)**2,beat=(s,d)=>Math.exp(-(((sec-s)/d)**2)),sm=(s,d)=>(1-C(P*A(s,d)))/2;c.shadowColor=a;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function shell(x,y,r,size,k=a){at(x,y,r,size,()=>{path('M-53 7Q-45 -30 0 -32Q46 -30 53 7Q16 26 -53 7Z',gold,'#433043');trace(32,p=>[88*p-44,5-28*S(P*p)],k);each(9,i=>{let d=(i+.5)*P/9;L([[45*C(d),4-27*S(d)],[51*C(d),5-36*S(d)]],gold,3)});L([[-17,2],[-3,-1],[8,0]],k,1.5)})}
function steam(x,y,l){each(3,i=>{let p=(t*2+i*.33)%1;fade(l*S(p*P),()=>trace(16,q=>[x+(i-1)*31+9*S(7*q+u*3+i),y-49*p-55*q],W,1.6))})}

const landings=[
[[-246,-86],[185,-123],[-158,114],[251,55],[-33,-122]],
[[-235,82],[234,89],[-175,-95],[172,-99],[0,-140]],
[[-242,-112],[-144,67],[30,-105],[230,-54],[170,135]],
[[246,-118],[-247,108],[184,64],[-179,-71],[4,-136]],
[[-248,31],[249,-25],[-120,-125],[117,-124],[0,118]]
][j],lid=E(.28,.82),boil=1-E(1.84,.7);
steam(0,-15,m*boil)
at(0,38+54*exit,.026*S(9*u)*boil,1.26*m,()=>{
D.forEach(d=>oval(d*115,7,22,12,gold));path('M-118 -18H118L89 94H-89Z',a,'#302037')
trace(57,k=>[200*k-100,66+12*S(P*k)],gold,2)
oval(0,-18,120,16,'#673d3b',true);oval(0,-18,120,16,gold)
each(10,i=>{let r=(t*4+.382*i)%1;fade(boil*S(P*r),()=>O(90*S(i*7),-15-r*48,2+6*r,white))})
fade(1-E(.56,.58),()=>at(181*lid,-34-94*B(.28,1.13),4.6*lid,1,()=>{path('M-117 0Q-88 -41 0 -41Q85 -41 117 0Z',a,'#35233b');oval(0,0,118,10,gold);O(0,-51,11,gold)}))
})
each(5,i=>{let start=.29+.14*i+.99*(i/4)**2,p=A(start,.86),[x,y]=landings[i],land=beat(start+.86,.065),f=sm(start,.86)
if(!p)return
let xx=x*f+S(P*p)*[24*C(i*3),0,90*C(i*2),-56*S(i+2),49*C(i)][j],yy=16+(y-16)*f-(y<0?64:153)*S(P*p)
spray(0,16,start,gold,.42)
at(xx,yy,(i%2?1:-1)*((j===1?P:2*P)*(p-1)+.28*S(i+2)),.4+f*(j===4?1.12:.94),()=>{c.scale(1+.18*land,1-.24*land);halo(0,0,60*land,gold);shell(0,0,0,1)})
})

}else if(id==='67'){const k=0;
let p=E(.6,.86),close=E(1.4,.44),x=-207+414*p;at(0,0,0,m*(1-close),()=>{
path('M-219 -118H219V73H39L-39 139V73H-219Z',gold,k===1?'#163a3d':'#2c243a');L([[-206,52],[-206,-105],[206,-105],[206,52]],a,1.3);
each(3,i=>{let y=-67+45*i,end=161-31*i;each(4,j=>{let l=-168+(end+168)*j/4,r=l+(end+168)/4-8;if(r>x)L([[Math.max(x,l),y],[r,y]],i===1?a:white,6)})});
if(k===2)fade(1-p,()=>path('M168 -117L218 -67H168Z',a));if(k===3)D.forEach(j=>arc(256*j,-19,28,68,j>0?-1.57:1.57,a));
at(x,-18,-.17,1,()=>{path('M-29 -89H29V89H-29Z',gold,k===1?'#95684f':'#723938');L([[-28,42],[28,42]],white,5);each(4,i=>L([[-15,-61+i*9],[15,-61+i*9]],a,1))});
if(k===1||k===4)each(43,i=>{let q=(i*.618+t*4)%1;fade(S(P*q)*S(P*p),()=>oval(x-22-q*83,121*q*q-86+69*S(i),2,2,silver,true))})
});if(k===4)pulse(0,0,1.56)}

else{
const p=E(.18,.78),size=1.32,twist=[-.43,.32,-.14,-.53,.08][j];dust(39);
D.forEach(d=>{const f=1-p,angle=u*(j===1?2:1),X=[149*f,164*f*C(angle),158*f,180*f*f,147*f*C(angle*.6)][j],Y=[71*S(u)*f,117*f*S(angle),94*f*C(angle),82*f*S(angle*2),109*f*S(angle*.6)][j];lens(d*X,d*Y,.66*m,d*angle)});
const impact=Math.exp(-(((sec-.93)/.13)**2));let tilt=twist+.85*E(1.42,1.52)+(j===1?.66*(1-h1):j===2?.25*S(u*2):j===4?1.17*(1-h1):0)
lens(0,0,(size+.06*impact)*h1,tilt);burst(0,0,A(.93,.8),gold,39,287);if(sec>1.73)burst(0,0,A(1.73,1.17),a,32,212);halo(0,0,1+74*impact,white);
if(j===2||j===4)fade(B(.93,.86),()=>oval(0,0,303*E(.93,.86),163*E(.93,.86),a,false,tilt))
if(j===3)fade(B(.91,.64),()=>at(0,0,tilt,1,()=>L([[-322,0],[322,0]],white,4)))
}
}finally{ctx.restore()}}
if(['10','67','81'].includes(String(id)))return drawEncoreChoice(ctx,String(id),t,w,h);
if(String(id)==='123')return drawKotohaMoonbound(ctx,t,w,h);
if(['121','122','124','125','126','127'].includes(String(id)))return drawRecentSignature(ctx,String(id),t,w,h);
if(String(id)==='130')return drawNytressSunward(ctx,t,w,h);
if(['04','17'].includes(String(id)))return drawZoeCarolynConcept(ctx,id,t,w,h);
if(String(id)==='29')return drawDylanLibertyTorch(ctx,t,w,h);
if(String(id)==='bh17')return drawJakobShield(ctx,t,w,h);
if(window.FateCaribbeaActivationArt?.handles(id))return window.FateCaribbeaActivationArt.draw(ctx,id,t,w,h,window.FateCaribbeaActivationArt.selected[id]);
if(String(id)==='107')return drawAnneKnightsGambit(ctx,t,w,h);
if(String(id)==='21')return drawHenryForged(ctx,t,w,h);
if(String(id)==='104')return drawCaribbea104(ctx,t,w,h);
if(String(id)==='105')return drawCaribbea105(ctx,t,w,h);
if(String(id)==='106')return drawCaribbea106(ctx,t,w,h);
if(['101','102','103'].includes(String(id)))return drawOctoberCards(ctx,String(id),t,w,h);
if(String(id)==='bh15')return drawHseiLing(ctx,t,w,h);
ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w/2,h/2);ctx.scale(Math.min(w/460,h/300),Math.min(w/460,h/300));
const color=cardPalettes[id]?.[0]||names.find(n=>n[0]===id)[3],gold=cardPalettes[id]?.[1]||'#efd29a',a=ease(seg(t,0,.13))*(id==='bh22' ? (1-Math.pow(seg(t,.64,.98),2)*(3-2*seg(t,.64,.98))) : (1-ease(seg(t,1.33,1.5)))),q=ease(seg(t,.1,.65));
function line(pts,c=color,alpha=a,width=1.4,close=false){ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=c;ctx.lineWidth=width;ctx.shadowColor=c;ctx.shadowBlur=7;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));if(close)ctx.closePath();ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=alpha*.7;ctx.lineWidth=.65;ctx.stroke();ctx.restore();}
function curve(fn,u=1,c=color,alpha=a,width=1.4){line(Array.from({length:61},(_,i)=>fn(i/60*u)),c,alpha,width);}
function oval(x,y,rx,ry,c=color,alpha=a,rot=0){curve(v=>{let z=v*TAU,xx=Math.cos(z)*rx,yy=Math.sin(z)*ry;return[x+xx*Math.cos(rot)-yy*Math.sin(rot),y+xx*Math.sin(rot)+yy*Math.cos(rot)]},1,c,alpha);}
function box(x,y,w,h,c=color,alpha=a){line([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,alpha,1.4,true);}
function star(x,y,r=4,c=gold,alpha=a){line([[x-r,y],[x+r,y]],c,alpha);line([[x,y-r],[x,y+r]],c,alpha);}
function at(x,y,rot,fn){ctx.save();ctx.translate(x,y);ctx.rotate(rot);fn();ctx.restore();}
function card(x,y,rot=0,alpha=a){at(x,y,rot,()=>{box(-12,-18,24,36,gold,alpha);line([[-7,0],[0,-9],[7,0],[0,9]],color,alpha,1,true);});}
function cross(x,y,r,alpha=a){const b=r*.32;line([[x-b,y-r],[x+b,y-r],[x+b,y-b],[x+r,y-b],[x+r,y+b],[x+b,y+b],[x+b,y+r],[x-b,y+r],[x-b,y+b],[x-r,y+b],[x-r,y-b],[x-b,y-b],[x-b,y-r]],'#a8f0cc',alpha,2.4);}
function note(x,y,rot,alpha=a){at(x,y,rot,()=>{oval(-5,10,6,4,color,alpha,-.3);line([[1,10],[1,-16],[12,-9],[12,-2]],gold,alpha,2);});}
function burger(spread=0,bite=0){
 curve(v=>[-62+124*v,-10-32*spread-Math.sin(v*PI)*39],1,gold,a,2.6);line([[-62,-10-32*spread],[62,-10-32*spread]],gold,a,2.2);
 for(let j=0;j<7;j++){const xx=(j-3)*13,yy=-27-32*spread-(1-Math.abs(j-3)/4)*10;line([[xx-2,yy-2],[xx+2,yy+1]],'#fff0bc',a,1.5);}
 curve(v=>[-61+122*v,3-9*spread+Math.sin(v*PI*9)*4],1,'#b5d58c',a,2.4);
 line([[-57,13],[57,13],[42,28],[11,18],[-15,27],[-57,13]],'#ffd17e',a,2.2);
 oval(0,33+10*spread,59,9,'#e8a089',a);curve(v=>[-60+120*v,47+25*spread+Math.sin(v*PI)*16],1,gold,a,2.8);line([[-60,47+25*spread],[60,47+25*spread]],gold,a,2);
 if(bite){ctx.save();ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.arc(61,-17,26*bite,0,TAU);ctx.fill();ctx.restore();}
}
function spear(x,y,rot,alpha=a){at(x,y,rot,()=>{line([[0,48],[0,-26]],gold,alpha,3);line([[0,-51],[-9,-23],[0,-29],[9,-23],[0,-51]],color,alpha,2.3);line([[-4,31],[4,31],[-4,37],[4,37]],color,alpha,1.4);});}
function bird(x,y,s,flap=1){at(x,y,0,()=>{curve(v=>[-s+s*v,-Math.sin(v*PI)*s*.55*flap],1,color,a,2.2);curve(v=>[s*v,-Math.sin(v*PI)*s*.55*flap],1,color,a,2.2);line([[-s*.16,0],[0,s*.22],[s*.16,0]],gold,a,1.8);});}
function eagle(x,y,scale,phase){at(x,y,Math.sin(t*TAU*2+phase)*.055,()=>{ctx.scale(scale,scale);const flap=.25+.75*(.5+.5*Math.cos(t*TAU*3+phase));for(const side of [-1,1]){line([[0,-29],[side*23,-12],[side*119,-66*flap],[side*88,-8],[side*31,25],[0,41]],color,a,2.4);for(let j=0;j<4;j++)line([[side*(35+j*17),3-j*9],[side*(51+j*17),-28*flap-j*5]],gold,a,1.5);}line([[0,-29],[12,-40],[28,-35],[13,-27],[0,-29]],gold,a,2);for(const side of [-1,1])line([[side*8,34],[side*24,70],[0,52]],gold,a,2);});}
function burst(cx,cy,r,p,c=color){for(let j=0;j<12;j++){const z=j*TAU/12;line([[cx+Math.cos(z)*r*p,cy+Math.sin(z)*r*p],[cx+Math.cos(z)*(r*p+9),cy+Math.sin(z)*(r*p+9)]],c,a*Math.sin(p*PI),2);}}
function moteBurst(x,y,r,u){for(let j=0;j<14;j++){const z=j*2.39996,rr=r*ease(u);star(x+Math.cos(z)*rr,y+Math.sin(z)*rr*.7,2,j%2?gold:color,a*Math.sin(u*PI));}}
function music(x,y,rot=0,alpha=a){at(x,y,rot,()=>{oval(-5,9,6,4,color,alpha,-.3);line([[1,9],[1,-18],[12,-13],[12,-6]],gold,alpha,1.7);});}
function approvedSparks(x,y,r,p){for(let j=0;j<12;j++){const z=j*2.4;star(x+Math.cos(z)*r*p,y+Math.sin(z)*r*p,2,j%2?color:gold,a*Math.sin(p*PI));}}
function snowfall(strength=1){for(let j=0;j<28;j++){const x=-130+(j*47%260)+Math.sin(t*6+j)*9,y=-113+((j*31+t*(68+j%3*15))%218);if(j%5===0){for(let k=0;k<3;k++){const z=k*PI/3;line([[x-Math.cos(z)*3,y-Math.sin(z)*3],[x+Math.cos(z)*3,y+Math.sin(z)*3]],'#d9f2ff',a*.65*strength);}}else oval(x,y,1,1,'#d9f2ff',a*.55*strength);}}
function laurel(side,p){curve(v=>[side*(52+24*Math.sin(v*PI)),68-132*v],p,gold,a);for(let j=0;j<6;j++){const v=(j+.3)/6;if(v>p)continue;at(side*(52+24*Math.sin(v*PI)),68-132*v,side*(-.8+v*.6),()=>{oval(side*6,-4,5,12,color,a);});}}
function winterFlakes(level=.7){for(let j=0;j<25;j++){const x=-126+(j*47%252)+Math.sin(t*5+j)*7,y=-115+(j*31+t*89)%223;if(j%4===0)star(x,y,2.3,'#d9f3ff',a*level);else oval(x,y,1,1,'#d9f3ff',a*level*.7);}}
if(id==='77'){const previewId='77b';
 const variant=previewId==='77'?0:previewId==='77b'?1:2,reveal=ease(seg(t,.04,.65)),sunY=-69+19*reveal,sunX=variant===1?-8:5;
 oval(sunX,sunY,variant===2?32:25,variant===2?32:25,'#f2c77f',a*.95);
 for(let j=0;j<7;j++){const z=.22+j*PI/8,rr=33+4*Math.sin(t*8+j);line([[sunX+Math.cos(z)*rr,sunY+Math.sin(z)*rr],[sunX+Math.cos(z)*(rr+25+12*reveal),sunY+Math.sin(z)*(rr+25+12*reveal)]],'#e8c78e',a*.24);}
 for(const side of [-1,1])at(side*14*(1-reveal),0,0,()=>{
 const pts=variant===0?[[137,105],[119,49],[105,8],[108,-71],[76,-88],[61,-68],[62,-14],[43,10],[37,62],[23,103]]:variant===1?[[140,105],[131,47],[106,35],[99,-43],[81,-60],[63,-48],[60,-13],[47,18],[42,56],[22,101]]:[[143,106],[123,47],[118,-30],[101,-77],[78,-92],[58,-73],[51,-30],[44,1],[33,56],[19,102]];
 line(pts.map(([x,y])=>[x*side,y]),side<0?color:'#dfb697',a,2.2);
 for(let j=0;j<4;j++)line([[side*(107+j*4),-39+j*33],[side*(85+j*2),-44+j*33],[side*(61-j*7),-31+j*34]],j%2?'#d9bb9c':color,a*.55);
 
 });
 if(variant===0)for(let j=0;j<2;j++)curve(v=>[-18+36*v,104-9*Math.sin(v*PI)+j*5],1,'#dbba8c',a*.6);
 if(variant===1)for(let j=0;j<3;j++)curve(v=>[Math.sin(v*PI*1.8+t*.6)*14+(j-1)*(2+7*v),27+81*v],1,'#8dd5db',a*.8);
 if(variant===2){for(let j=0;j<10;j++){const p=(t*.7+j/10)%1;star(-16+32*p,24+80*((j*.31+t*.32)%1),1.2,j%2?'#efcc91':'#cdb7e7',a*.65);}line([[-17,102],[0,93],[18,103]],'#e1bf8c',a*.6);}
 }
else if(id==='100'){const previewId='100';function snow(){for(let j=0;j<25;j++){const x=-127+(j*47%254)+5*Math.sin(t*5+j),y=-113+(j*31+t*78)%221;star(x,y,j%4?1:2.6,'#e0f4ff',a*.7);}}

 const reveal=ease(seg(t,.04,.65));
 at(0,10*(1-reveal),0,()=>{
 line([[-138,49],[-77,-69],[-31,-10]],'#b9c9ec',a,2);
 line([[-66,48],[18,-91],[93,26]],'#b9c9ec',a,2);
 line([[93,26],[133,-29],[153,42]],'#b9c9ec',a,2);
 line([[-101,-22],[-77,-69],[-49,-33],[-63,-40],[-76,-28],[-87,-38],[-101,-22]],'#edf5ff',a,1.8);
 line([[-8,-48],[18,-91],[47,-45],[27,-53],[15,-41],[5,-51],[-8,-48]],'#e9f6ff',a,1.8);
 line([[119,-10],[133,-29],[143,-9],[136,-13],[130,-5],[126,-13],[119,-10]],'#eaf5ff',a,1.8);
 });
 for(let j=0;j<5;j++){const x=[-111,-70,83,119,48][j],y=[78,90,84,96,101][j],s=[.73,.47,.7,.48,.35][j];at(x,y,Math.sin(t*5+j)*.025,()=>{ctx.scale(s,s);line([[0,9],[0,-91]],'#d7bd9c',a,2);for(let k=0;k<4;k++){const yy=-83+k*23,w=14+k*11;line([[-w,yy+25],[0,yy],[w,yy+25]],'#9bd5c6',a,2);line([[-w+3,yy+20],[0,yy+1],[w-3,yy+20]],'#e6f4fc',a*.9,1.6);}});}
 for(let j=0;j<2;j++)curve(u=>[-146+292*u,101+j*8+Math.sin(u*PI*3+j)*5],1,'#d0e7f3',a*.55);
 snow();
}
else if(id==='bh18'){const previewId='bh18b';
 const v=previewId==='bh18'?0:previewId==='bh18b'?1:2,p=ease(seg(t,.07,.64)),heat=['#ed827f','#f5bb76','#d39abc'];
 if(v===0){at(Math.sin(t*88)*2*p,8-17*p,0,()=>{line([[-48,34],[-55,0],[-53,-40],[-35,-49],[-22,-42],[-5,-49],[11,-42],[28,-46],[44,-34],[48,8],[32,43],[22,62],[-30,62],[-48,34]],color,a,2.4);for(let j=0;j<3;j++)line([[-29+j*23,-39],[-27+j*23,-12]],'#efbb8b',a,2);line([[-52,0],[-25,-5],[-4,14],[-19,33],[-41,24]],'#f1c591',a,2);});}
 if(v===1){at(Math.sin(t*75)*2,0,0,()=>{oval(0,9,68,68,color,a,2.2);line([[-56,-20],[-22,-7],[-9,-12]],color,a,3);line([[56,-20],[22,-7],[9,-12]],color,a,3);line([[-46,-4],[-21,4],[-14,-3]],'#f6c685',a,2);line([[46,-4],[21,4],[14,-3]],'#f6c685',a,2);line([[-32,43],[-17,30],[17,30],[32,43],[-32,43]],'#e9aa99',a,2);for(let j=0;j<4;j++)line([[-19+j*13,31],[-19+j*13,41]],color,a);});}
 if(v===2){for(let j=0;j<5;j++){const q=ease(seg(t,.1+j*.06,.58+j*.05)),x=(j-2)*29;curve(u=>[x+14*Math.sin(u*6+t*7+j),69-146*u*q],1,heat[j%3],a,2.5);}line([[-56,75],[-25,86],[4,76],[37,89],[62,73]],'#f5bd7c',a,2);}
 for(let j=0;j<11;j++){const z=j*TAU/11,q=seg(t,.28+j%3*.1,.83+j%3*.05),r=72+36*q;line([[Math.cos(z)*r,Math.sin(z)*r*.8],[Math.cos(z)*(r+14+12*p),Math.sin(z)*(r+14+12*p)*.8]],heat[j%3],a*Math.sin(q*PI),2);}
}
else if(id==='bh16'){const previewId='bh16b';
 const ice='#bdeeff',blue='#75bfdc',violet='#b6a6ed';
 function blade(x,y,z,s,alpha,c){at(x,y,z,()=>{ctx.scale(s,s);line([[0,-74],[-8,-48],[-5,29],[0,38],[5,29],[8,-48],[0,-74]],c,alpha,2);line([[0,-62],[0,29]],ice,alpha*.55);line([[-20,31],[-12,26],[12,26],[20,31]],violet,alpha,2.5);line([[0,34],[0,58]],c,alpha,4);oval(0,61,4,4,ice,alpha);});}
 function slash(z,p,c,width=4){at(0,0,z,()=>{const vis=Math.sin(p*PI);curve(v=>[-145+290*v,-23+46*v-34*Math.sin(v*PI)],ease(seg(p,0,.55)),c,a*vis,width);curve(v=>[-145+290*v,-17+46*v-34*Math.sin(v*PI)],ease(seg(p,.04,.6)),ice,a*vis*.4,1);});}

 if(previewId==='bh16'){
 // Three descending swords make a staggered fan of cuts, then a broad finishing sweep.
 for(let j=0;j<3;j++){const q=seg(t,.03+j*.16,.47+j*.16),x=(j-1)*62;blade(x,-98+173*ease(q),(j-1)*-.23,.82,a*Math.sin(q*PI),[ice,violet,blue][j]);curve(v=>[x+(j-1)*18*v,-112+204*v],ease(seg(q,.12,.7)),[blue,violet,ice][j],a*Math.sin(q*PI),3.2);}
 const q=seg(t,.57,.97);at(0,40,0,()=>{curve(v=>[-140+280*v,-15+41*Math.sin(v*PI)],ease(seg(q,0,.6)),ice,a*Math.sin(q*PI),4);});
 }else if(previewId==='bh16b'){
 const colors=[blue,violet,ice];
 // Each ribbon is the swept area between two points on the moving blade.
 function pose(j,q){const side=j===1?-1:1;return {x:side*(-83+166*q),y:(j-1)*22+30*Math.sin(q*PI),z:side*(-1.35+3.5*q)+(j===2?1.1:0)};}
 function point(p,d){return [p.x-Math.sin(p.z)*d,p.y+Math.cos(p.z)*d];}
 for(let j=0;j<3;j++){
 const q=seg(t,.07+j*.19,.48+j*.2),opacity=Math.sin(q*PI);if(opacity<=0)continue;
 const now=pose(j,q),tail=Math.max(0,q-.28),outer=[],inner=[];
 for(let k=0;k<=20;k++){const u=tail+(q-tail)*k/20,poseAt=pose(j,u);outer.push(point(poseAt,-69));inner.push(point(poseAt,-25-(k%3)*3));}
 ctx.save();ctx.beginPath();outer.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y));inner.reverse().forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fillStyle=colors[j];ctx.globalAlpha=a*opacity*.4;ctx.shadowColor=colors[j];ctx.shadowBlur=15;ctx.fill();ctx.restore();
 line(outer,ice,a*opacity*.7,1.5);
 blade(now.x,now.y,now.z,1,a*opacity,colors[j]);
 // Sparks leave the cutting edge and retain the direction of the strike.
 for(let k=0;k<8;k++){const lag=(k+1)*.018,u=Math.max(0,q-lag),past=pose(j,u),edge=point(past,-63),age=q-u,dir=past.z+(j===1?-1:1)*PI/2;const x=edge[0]+Math.cos(dir)*age*240,y=edge[1]+Math.sin(dir)*age*240;line([[x,y],[x+Math.cos(dir)*5,y+Math.sin(dir)*5]],k%2?ice:colors[j],a*opacity*.65,1.2);}
 }
 }else{
 // Three blades rise in a crown, pivot together, and sweep down like a breaking wave.
 const rise=ease(seg(t,.03,.29)),sweep=ease(seg(t,.3,.78));
 for(let j=0;j<3;j++){const z=(j-1)*.46+sweep*2.2,x=(j-1)*57+Math.sin(sweep*PI)*34,y=67-85*rise+sweep*39;blade(x,y,z,.83,a*(1-ease(seg(t,.8,.99))),[violet,ice,blue][j]);const q=seg(t,.3+j*.06,.9+j*.02);curve(v=>{const zz=-2.5+3.5*q*v;return[(j-1)*35+Math.cos(zz)*88,Math.sin(zz)*79+12]},1,[violet,ice,blue][j],a*Math.sin(q*PI),3);}
 }
}else if(id==='bh17'){function burst(x,y,r,p){for(let j=0;j<14;j++){const z=j*2.4;star(x+Math.cos(z)*r*p,y+Math.sin(z)*r*p,2,j%2?gold:color,a*Math.sin(p*PI));}}
 const ram=ease(seg(t,.08,.67));at(-88+120*ram,1,0,()=>{line([[-62,-16],[32,-16],[54,0],[32,16],[-62,16],[-62,-16]],color,a,2);for(let j=0;j<4;j++)line([[-47+j*20,-16],[-47+j*20,16]],gold,a*.55);line([[-45,18],[-45,51],[28,51],[28,18]],gold,a,2);oval(-39,58,10,10,color,a);oval(24,58,10,10,color,a);});const hit=ease(seg(t,.54,.78));for(let j=0;j<4;j++)at(102+hit*j*5,(j-1.5)*38,hit*(j%2?.2:-.2),()=>box(-11,-16,22,32,color,a));burst(95,0,56,seg(t,.56,.96));
}else if(['15','34'].includes(id)){
function glints(r,p){for(let j=0;j<12;j++){const z=j*2.4;star(Math.cos(z)*r*p,Math.sin(z)*r*p,2,j%2?gold:color,a*Math.sin(p*PI));}}
function note(x,y,alpha=a){oval(x-5,y+8,6,4,color,alpha,-.3);line([[x+1,y+8],[x+1,y-19],[x+13,y-12]],gold,alpha,1.7);}
if(id==='15'){
 const bloom=ease(seg(t,.08,.65));for(let j=0;j<6;j++){const z=j*PI/3;at(0,0,z+t*.08,()=>{curve(v=>[Math.sin(v*PI)*18,-17-75*v*bloom],1,j%2?'#e8dfcb':'#d88b99',a,2);curve(v=>[-Math.sin(v*PI)*18,-17-75*v*bloom],1,j%2?'#e8dfcb':'#d88b99',a,2);line([[0,-23],[0,-84*bloom]],'#a4cda4',a*.7);});}oval(0,0,14,14,gold,a);for(const side of [-1,1]){curve(v=>[side*(26+68*Math.sin(v*PI)),107-56*v],1,'#9fc6a3',a);for(let j=0;j<3;j++)at(side*(45+j*19),83-j*8,side*.65,()=>oval(0,0,7,14,'#9fc6a3',a));}glints(116,seg(t,.64,.98));
}
else if(id==='34'){
 const turn=ease(seg(t,.08,.77))+.69*ease(seg(t,.62,1.42));for(let j=0;j<2;j++){const color=j===0?'#da8b95':'#9bc9a6',gold='#f3ebdf';const z=turn*TAU*.7+j*PI,x=Math.cos(z)*42,y=Math.sin(z)*20;at(x,y,Math.sin(z)*.16,()=>{oval(0,-53,9,10,gold,a);if(j===0){line([[-5,-41],[-27,24],[-37,53],[37,53],[27,24],[5,-41]],color,a,2);curve(v=>[-37+74*v,53+13*Math.sin(v*PI)],1,gold,a);}else{line([[-12,-39],[-17,4],[-10,53],[0,24],[12,53],[16,4],[12,-39]],color,a,2);}line([[-10,-26],[-32,-8],[9,-2],[27,-26]],gold,a);});}for(let j=0;j<3;j++)curve(v=>{const z=v*TAU*.85+t*.7;return[Math.cos(z)*(91+j*12),Math.sin(z)*(59+j*9)]},turn,['#da8b95','#f3ebdf','#9bc9a6'][j],a*.55);note(-102,-82,a);note(103,-62,a);
}
}else if(["55","85","36","bh02","bh08","57","12","23"].includes(id)){
function dust(x,y,r,p){for(let j=0;j<16;j++){const z=j*2.4;star(x+Math.cos(z)*r*p,y+Math.sin(z)*r*p,2,j%2?gold:color,a*Math.sin(p*PI));}}
function snow(){for(let j=0;j<24;j++){const x=-127+(j*47%254)+7*Math.sin(t*5+j),y=-105+(j*29+t*87)%212;star(x,y,j%4?1:2.5,'#dff4ff',a*.5);}}
function ghost(x,y,size,phase){at(x,y+Math.sin(t*7+phase)*7,Math.sin(t*4+phase)*.08,()=>{ctx.scale(size,size);curve(v=>[-31+62*v,32-77*Math.sin(v*PI)],1,color,a,2);curve(v=>[-31+62*v,32+Math.sin(v*PI*5+t*7+phase)*7],1,gold,a,1.7);oval(-10,-10,3,6,gold,a);oval(10,-10,3,6,gold,a);oval(0,10,4,6,color,a);});}
function shield(x,y,size,rotation=0){at(x,y,rotation,()=>{ctx.scale(size,size);line([[-53,-61],[0,-78],[53,-61],[46,20],[24,57],[0,78],[-24,57],[-46,20],[-53,-61]],color,a,2.3);line([[-42,-52],[0,-66],[42,-52],[35,17],[18,45],[0,63],[-18,45],[-35,17],[-42,-52]],gold,a*.6);});}
function gear(x,y,r,teeth,rot){at(x,y,rot,()=>{const pts=[];for(let j=0;j<=teeth*4;j++){const z=j*TAU/(teeth*4),rr=j%4===0||j%4===3?r*.82:r;pts.push([Math.cos(z)*rr,Math.sin(z)*rr]);}line(pts,color,a,2);oval(0,0,r*.56,r*.56,gold,a);oval(0,0,r*.2,r*.2,color,a);for(let j=0;j<4;j++){const z=j*PI/2;line([[Math.cos(z)*r*.2,Math.sin(z)*r*.2],[Math.cos(z)*r*.55,Math.sin(z)*r*.55]],gold,a*.7);}});}
function instagram(size,rotation=0){at(0,0,rotation,()=>{const r=size*.25;curve(v=>{const z=v*TAU;return[Math.sign(Math.cos(z))*Math.pow(Math.abs(Math.cos(z)),.28)*size,Math.sign(Math.sin(z))*Math.pow(Math.abs(Math.sin(z)),.28)*size]},1,color,a,2.5);oval(0,0,size*.48,size*.48,gold,a);oval(size*.51,-size*.51,size*.12,size*.12,'#edaceb',a);});}
function eagle(x,y,s,phase){at(x,y,Math.sin(t*5+phase)*.04,()=>{ctx.scale(s,s);const flap=.6+.4*Math.sin(t*11+phase);for(const side of [-1,1]){line([[0,-14],[side*23,-5],[side*91,-47*flap],[side*66,5],[side*20,24],[0,13]],color,a,2);for(let j=0;j<4;j++)line([[side*(25+j*14),-4-j*3],[side*(31+j*14),12-j*6]],gold,a*.75);}line([[0,-14],[9,-25],[22,-19],[10,-13]],gold,a);line([[-8,15],[-17,44],[0,32],[17,44],[8,15]],gold,a);});}
if(id==='55'){
 const form=ease(seg(t,.06,.61));at(0,0,-.15+t*.6,()=>{for(let j=0;j<4;j++){const offset=j*PI/2;curve(v=>{const z=offset+v*TAU*1.15,rr=9+105*v*form;return[Math.cos(z)*rr,Math.sin(z)*rr*.75]},1,j%2?gold:color,a*.85,1.8);for(let k=0;k<13;k++){const v=(k+.4)/13,z=offset+v*TAU*1.15,rr=9+105*v*form;star(Math.cos(z)*rr,Math.sin(z)*rr*.75,1.4,j%2?color:gold,a*.65);}}oval(0,0,10+5*Math.sin(t*7),8,gold,a);});for(let j=0;j<12;j++)star(Math.sin(j*32)*128,Math.cos(j*19)*105,1.5,color,a*.5);

for(let j=0;j<23;j++){const x=-126+(j*43%252),y=-112+(j*19%55);star(x+Math.sin(t*2+j)*2,y,1.2+j%4*.45,j%2?gold:color,a*(.45+.35*Math.sin(t*5+j)**2));}
}
else if(id==='85'){
 const rise=ease(seg(t,.07,.67));for(let j=0;j<3;j++)ghost((j-1)*79,47-76*rise+(j===1?-13:12),j===1?1.05:.74,j*2);snow();
}
else if(id==='36'){
 const join=ease(seg(t,.08,.6));for(let j=0;j<3;j++)shield((j-1)*(110-50*join),(j===1?-12:13),j===1?.85:.62,(j-1)*.12*(1-join));dust(0,0,123,seg(t,.64,.98));
}
else if(id==='bh02'){
 const focus=ease(seg(t,.08,.57));at(0,0,.3*(1-focus),()=>{ctx.scale(.65+.35*focus,.65+.35*focus);instagram(64);});for(let j=0;j<3;j++){const p=seg(t,.4+j*.11,.76+j*.08);oval(0,0,70+48*p,70+48*p,['#d0a0ee','#f2a594','#eac27c'][j],a*Math.sin(p*PI)*.55);}
}
else if(id==='bh08'){
 const laugh=ease(seg(t,.36,.7)),bounce=Math.sin(t*22)*3*laugh;at(0,bounce,Math.sin(t*13)*.045*laugh,()=>{oval(0,0,72,75,color,a);line([[-41,-24],[-16,-30]],gold,a,2);curve(v=>[17+27*v,-23-8*Math.sin(v*PI)],1,gold,a,2);curve(v=>[-38+79*v,16+Math.sin(v*PI)*(10+20*laugh)-v*13],1,gold,a,2.5);if(laugh>.05)curve(v=>[-38+79*v,16+Math.sin(v*PI)*(7+43*laugh)-v*13],1,color,a,2);line([[-41,10],[-49,17]],color,a);line([[39,0],[49,6]],color,a);});for(const side of [-1,1])for(let j=0;j<2;j++)curve(v=>[side*(89+j*14+5*Math.sin(v*PI)), -30+62*v],1,gold,a*laugh*.6);
}
else if(id==='57'){
 line([[-129,93],[-65,1],[-27,48],[21,-14],[126,93]],color,a,2);line([[-84,28],[-65,1],[-44,29],[-58,22],[-69,31],[-84,28]],'#e3f5ff',a);line([[1,20],[21,-14],[48,25],[30,13],[16,21],[1,20]],'#dff4ff',a);
 if(false){gear(-38,-65,34,10,t*1.5);gear(24,-56,30,9,-t*1.67);gear(68,-89,23,7,t*2.14);}else{gear(0,-69,45,12,t*1.5);gear(-70,-44,28,8,-t*2.25);gear(69,-45,28,8,-t*2.25);}
 snow();
}
else if(id==='12'){
 const salute=ease(seg(t,.1,.61));eagle(0,-33,1,0);for(let j=0;j<3;j++)line([[-39,35+j*15],[0,54+j*15],[39,35+j*15]],gold,a*salute,2);for(const side of [-1,1])line([[side*69,83],[side*103,8],[side*69,-79]],color,a*.55);oval(0,-28,15,18,gold,a*.55);
}
else if(id==='23'){
 const unfold=ease(seg(t,.07,.66));for(let j=0;j<5;j++){const z=-PI/2+(j-2)*.47*unfold;at(0,61,z+PI/2,()=>{line([[0,0],[-19,-48],[0,-127],[19,-48],[0,0]],j%2?gold:color,a,2);line([[0,-13],[0,-107]],color,a*.55);});}oval(0,61,12,12,gold,a);dust(0,0,127,seg(t,.63,.98));
}
}else if(id==='41'){
 const fracture=ease(seg(t,.22,.68));for(let j=0;j<6;j++){const z=j*PI/3;at(Math.cos(z)*17*fracture,Math.sin(z)*17*fracture,0,()=>{line([[0,0],[Math.cos(z)*76,Math.sin(z)*91],[Math.cos(z+PI/3)*76,Math.sin(z+PI/3)*91],[0,0]],j%2?gold:color,a,2);});}curve(v=>[-32+64*v,-4-15*Math.sin(v*PI)],1,gold,a,2);curve(v=>[-32+64*v,-4+15*Math.sin(v*PI)],1,color,a,2);oval(0,-4,6,11,gold,a);approvedSparks(0,0,120,seg(t,.62,.97));
}else if(id==='89'){
 const open=ease(seg(t,.08,.6));oval(0,39,81,19,color,a);line([[-79,36],[-94,-34*open],[-47,-5],[-33,-62*open],[0,-21], [33,-62*open],[47,-5],[94,-34*open],[79,36]],gold,a,2);for(let j=0;j<5;j++){const x=(j-2)*32,y=j%2?-40:-11;at(x,y,0,()=>{line([[0,-9],[-6,0],[0,9],[6,0],[0,-9]],color,a);});}for(let j=0;j<3;j++){const p=seg(t,.29+j*.15,.68+j*.09);star((j-1)*63,-91,5,'#e0f5ff',a*Math.sin(p*PI));}winterFlakes(.75);
}else if(id==='35'){
 const lock=ease(seg(t,.07,.5)),wreath=ease(seg(t,.29,.8));for(const side of [-1,1])at(side*(110-58*lock),8,side*(.7-.48*lock),()=>{line([[0,92],[0,-80]],gold,a,2);line([[0,-103],[-8,-80],[0,-71],[8,-80],[0,-103]],color,a,2);});
 at(0,25*(1-lock),id==='35b'?Math.sin(t*6)*.08:0,()=>{oval(0,0,47,59,color,a);oval(0,0,39,51,gold,a*.55);oval(0,0,13,16,gold,a);for(let j=0;j<8;j++){const z=j*TAU/8;line([[Math.cos(z)*22,Math.sin(z)*27],[Math.cos(z)*33,Math.sin(z)*42]],color,a*lock,1.5);}});
 if(id==='35'){for(const side of [-1,1])laurel(side,wreath);}else{const strike=ease(seg(t,.35,.71));at(-92+176*strike,-68+106*strike,-.85,()=>{line([[0,-55],[0,39]],gold,a,3);line([[0,-79],[-8,-56],[8,-56],[0,-79]],color,a,2);});curve(v=>[-111+222*v,79-Math.sin(v*PI)*24],strike,color,a,2);approvedSparks(0,0,116,seg(t,.59,.94));}
}else if(id==='88'){
 const draw=ease(seg(t,.1,.59));line([[-105,63],[-18,82],[0,68],[18,82],[105,63],[94,35],[17,49],[0,39],[-17,49],[-94,35],[-105,63]],color,a,2);line([[0,39],[0,68]],gold,a);for(const side of [-1,1])for(let j=0;j<3;j++)line([[side*19,57+j*6],[side*88,45+j*6]],gold,a*.45);
 // Snow settles on the page edges while the wooden sword lifts free.
 for(const side of [-1,1])curve(v=>[side*(18+76*v),48-13*v-3*Math.sin(v*PI*4)],1,'#dff5ff',a*.9,2);
 at(0,31-63*draw,.15*(1-draw),()=>{line([[0,-89],[-10,-67],[-8,5],[8,5],[10,-67],[0,-89]],color,a,2);line([[-28,9],[28,9]],gold,a,4);box(-5,12,10,28,gold,a);oval(0,45,8,6,color,a);line([[-25,6],[-12,4],[0,6],[12,3],[25,6]],'#dff5ff',a);});
 if(id==='88'){for(const side of [-1,1])line([[side*42,31],[side*71,-29],[side*108,27]],'#93c8e8',a*.55);for(const side of [-1,1])line([[side*60,-6],[side*71,-29],[side*86,-3],[side*76,-9],[side*69,-2],[side*60,-6]],'#e5f6ff',a*.65);}
 snowfall();
}else if(id==='11'){
 const align=ease(seg(t,.08,.57));for(let j=0;j<3;j++)at((j-1)*65,20+(j%2?35:-35)*(1-align),(j-1)*.25*(1-align),()=>{line([[-24,-52],[24,-52],[24,41],[-24,41],[-24,-52]],color,a);for(let k=0;k<4;k++)line([[-14,-35+k*13],[14,-35+k*13]],gold,a*.5);oval(0,23,10,10,gold,a);line([[-6,32],[-10,49],[0,43],[10,49],[6,32]],color,a);});}else if(id==='46'){
 const rise=ease(seg(t,.08,.53));for(let j=0;j<3;j++){const x=(j-1)*76,h=(j===1?109:71)*rise;box(x-17,71-h,34,h,color,a);line([[x-25,71-h],[x+25,71-h]],gold,a,3);for(let k=0;k<3;k++)line([[x-10+k*10,80-h],[x-10+k*10,65]],gold,a*.35);}line([[-118,83],[118,83]],color,a,2);at(0,-55*rise,0,()=>{line([[-43,0],[-56,-37],[-17,-20],[0,-51],[17,-20],[56,-37],[43,0],[-43,0]],gold,a,2);});approvedSparks(0,-49,83,seg(t,.55,.93));
}else if(id==='10'){
 const pull=ease(seg(t,.2,.72)),r=77*(1-pull*.85);for(let j=0;j<6;j++){const z=j*PI/3+t*.7;at(Math.cos(z)*r,Math.sin(z)*r,z,()=>{line([[-22,-29],[19,-22],[28,15],[-14,28],[-22,-29]],j%2?gold:color,a,1.8);line([[-22,-29],[3,0],[28,15]],color,a*.6);});}oval(0,0,18+20*Math.sin(pull*PI),18+20*Math.sin(pull*PI),gold,a);for(let j=0;j<3;j++)curve(v=>{const z=v*TAU*.85+j*TAU/3+t*2;const rr=110*(1-v)+12;return[Math.cos(z)*rr,Math.sin(z)*rr]},pull,color,a*.35);approvedSparks(0,0,132,seg(t,.67,.97));
}else if(id==='19'){
 const build=ease(seg(t,.06,.49));line([[-126,2],[126,2]],gold,a,2);line([[-126,-10],[126,-10]],color,a);for(let j=0;j<3;j++){const x=(j-1)*78;curve(v=>[x-32+64*v,57-48*Math.sin(v*PI)*build],1,color,a,2);line([[x-38,2],[x-38,60]],gold,a);}for(let j=0;j<11;j++)line([[-120+j*24,-10],[-120+j*24,-28]],color,a*build);line([[-125,-29],[125,-29]],gold,a*build);for(let j=0;j<3;j++)curve(v=>[-132+264*v,75+j*10+5*Math.sin(v*TAU*2-t*8+j)],1,j%2?gold:color,a*.65);for(let j=0;j<3;j++)star(-95+((t*150+j*76)%210),65+j*9,2,gold,a);
}else if(id==='bh12'){
 const bloom=ease(seg(t,.08,.65));line([[0,96],[0,-33]],color,a,2);for(const side of [-1,1])curve(v=>[side*Math.sin(v*PI)*25,64-35*v],1,color,a);at(0,-47,0,()=>{for(let j=0;j<7;j++){const z=j*TAU/7-PI/2;at(0,0,z,()=>{curve(v=>[Math.sin(v*PI)*13*bloom,-7-43*v*bloom],1,j%2?gold:color,a,2);curve(v=>[-Math.sin(v*PI)*13*bloom,-7-43*v*bloom],1,j%2?gold:color,a,2);});}oval(0,0,9,9,gold,a);});approvedSparks(0,-47,64,seg(t,.59,.96));
}else if(id==='01'){

 const open=ease(seg(t,.06,.57)),land=ease(seg(t,.44,.77));
 at(0,-18+18*land,0,()=>{for(const side of [-1,1]){line([[0,5],[side*25,-8],[side*(42+67*open),-45-20*open],[side*87,9],[side*39,18],[side*12,33]],color,a,2);for(let k=0;k<4;k++)line([[side*(48+k*13),-16-k*7*open],[side*(42+k*12),17-k*3]],gold,a*open,1.3);}line([[-8,5],[-8,-21],[2,-29],[17,-24],[6,-17],[7,6],[0,19],[-8,5]],gold,a,1.7);});
 line([[-42,72],[-48,43],[-22,54],[0,35],[22,54],[48,43],[42,72],[-42,72]],gold,a*land,2);for(let j=0;j<3;j++)star((j-1)*28,62,3,color,a*land);moteBurst(0,-20,108,seg(t,.57,.95));
}else if(id==='bh07'){

 const assemble=ease(seg(t,.07,.53));at(0,0,PI/4,()=>{box(-39,-39,78,78,color,a);box(-23,-23,46,46,gold,a);for(let j=0;j<5;j++)for(const side of [-1,1]){const xx=-28+j*14;line([[xx,side*39],[xx,side*(39+20*assemble)]],color,a,2);line([[side*39,xx],[side*(39+20*assemble),xx]],color,a,2);}});
 for(let j=0;j<4;j++){const z=j*PI/2,rr=105-47*ease(seg(t,.13+j*.07,.55+j*.07));at(Math.cos(z)*rr,Math.sin(z)*rr,z,()=>{line([[-8,-8],[0,0],[-8,8]],gold,a,2);});}for(let j=0;j<3;j++){const p=seg(t,.45+j*.07,.78+j*.05);oval(0,0,24+102*p,24+102*p,color,a*Math.sin(p*PI)*.3);}
}else if(id==='bh11'){

 const unfurl=ease(seg(t,.06,.53)),seal=ease(seg(t,.48,.76));
 box(-80,-62,160*unfurl,121,color,a);for(const side of [-1,1]){oval(side*80*unfurl,-62,9,6,gold,a);line([[side*80*unfurl,-62],[side*80*unfurl,53]],gold,a,2);}
 for(let j=0;j<4;j++)line([[-59,-37+j*17],[-59+(j===3?70:117)*ease(seg(t,.14+j*.07,.45+j*.07)),-37+j*17]],gold,a*.65);
 at(35,33-45*(1-seal),-.15*(1-seal),()=>{oval(0,0,22,22,gold,a*seal);line([[-9,21],[-15,47],[0,38],[14,47],[9,21]],color,a*seal);star(0,0,9,color,a*seal);});moteBurst(35,33,58,seg(t,.62,.94));
}else if(id==='45'){
const reveal=ease(seg(t,.03,.38)),settle=ease(seg(t,.15,.84)),sunY=-72+34*settle;
// The sun sinks behind the horizon; the cliffs remain in the foreground.
ctx.save();ctx.beginPath();ctx.rect(-160,-150,320,171);ctx.clip();
oval(0,sunY,43*reveal,43*reveal,'#f4bc7f',a,0);
for(let j=0;j<5;j++){const yy=sunY+13+j*6,half=Math.sqrt(Math.max(0,43*43-(yy-sunY)**2))*reveal;line([[-half,yy],[half,yy]],j%2?'#ed9d8d':'#efd29a',a*.5,1.2);}
for(let j=0;j<9;j++){const wave=.5+.5*Math.sin(t*TAU*2.2-j*.65),fan=ease(seg(t,.03+j*.025,.22+j*.025)),z=PI+j*PI/8+Math.sin(t*TAU*1.6-j*.4)*.065,inner=49+5*wave,outer=inner+(11+19*wave)*fan,c=j%2?gold:'#f4bc7f';line([[Math.cos(z)*inner,sunY+Math.sin(z)*inner],[Math.cos(z)*outer,sunY+Math.sin(z)*outer]],c,a*fan*(.65+.35*wave),1.6+1.2*wave);const glint=seg(t,.2+j*.025,.63+j*.025),rr=inner+(outer-inner)*glint;star(Math.cos(z)*rr,sunY+Math.sin(z)*rr,2.5,c,a*Math.sin(glint*PI)*.65);}
ctx.restore();
const back=[[-143,70],[-105,15],[-76,45],[-30,1],[3,39],[46,-7],[87,42],[109,17],[143,70]];
line(back,'#bcabb8',a*reveal*.5,1.4);
const ridge=[[-143,85],[-85,-5],[-35,57],[34,16],[76,-17],[143,85]];

line(ridge,color,a*reveal,2);
line([[-85,-5],[-73,29],[-86,46],[-61,80]],gold,a*reveal*.5,1.25);
line([[76,-17],[62,23],[76,42],[60,80]],gold,a*reveal*.5,1.25);
line([[-103,22],[-91,18],[-84,27],[-77,19],[-66,20]],'#efcfab',a*reveal*.7,1.2);
line([[59,6],[68,10],[77,2],[85,11],[95,9]],'#efcfab',a*reveal*.7,1.2);
line([[-129,88],[130,88]],gold,a*reveal*.25,1);
}else if(id==='22'){
const mode=1,isIsaac=true,bloom=ease(seg(t,.04,.42)),pulse=Math.sin(PI*seg(t,.36,.82));
const blue=isIsaac?'#9bdfff':'#d2ebc1',accent=isIsaac?'#557cff':'#edcb91';
function glow(x,y,r,c,alpha){ctx.save();ctx.globalAlpha=alpha;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();}
function atom(cx,cy,size,turn,alpha){at(cx,cy,turn,()=>{for(let j=0;j<3;j++){const rot=j*PI/3+(mode===2&&isIsaac?t*.3:0),rx=size*bloom,ry=size*.34*bloom;oval(0,0,rx,ry,j===1?accent:color,alpha*.8,rot);const z=t*(isIsaac?11:7)+j*TAU/3,xx=Math.cos(z)*rx,yy=Math.sin(z)*ry,x=xx*Math.cos(rot)-yy*Math.sin(rot),y=xx*Math.sin(rot)+yy*Math.cos(rot);glow(x,y,9,blue,alpha*.5);oval(x,y,3.5,3.5,blue,alpha);}
 glow(0,0,23,accent,alpha*.4);for(let k=0;k<3;k++){const z=k*TAU/3+t*1.5;oval(Math.cos(z)*5,Math.sin(z)*5,5,5,k%2?blue:accent,alpha);} });}
if(isIsaac&&mode===1){
 atom(0,0,88+13*pulse,0,a);const p=seg(t,.45,.86);for(let j=0;j<3;j++){const z=j*TAU/3-PI/2,r=18+107*ease(p);line([[Math.cos(z)*(r-17),Math.sin(z)*(r-17)],[Math.cos(z)*r,Math.sin(z)*r]],blue,a*Math.sin(p*PI),2);glow(Math.cos(z)*r,Math.sin(z)*r,7,blue,a*Math.sin(p*PI)*.6);}oval(0,0,18+91*ease(p),18+91*ease(p),accent,a*Math.sin(p*PI)*.23);
}
}else if(id==='02'){
 const mode=1,sets=[[],[[-91,46],[-57,-30],[-3,-83],[52,-32],[27,18],[83,51]],[[-111,40],[-69,-23],[-17,-70],[31,-26],[77,-62],[118,-12]],[[-104,58],[-75,-7],[-30,-55],[17,-22],[56,38],[108,4]]],pts=sets[mode];
 for(let j=1;j<pts.length;j++){const p=ease(seg(t,.05+j*.065,.28+j*.065)),[x,y]=pts[j-1],[xx,yy]=pts[j];line([[x,y],[x+(xx-x)*p,y+(yy-y)*p]],j%2?gold:color,a*.85,1.8);}
 pts.forEach(([x,y],j)=>{const p=ease(seg(t,.06+j*.06,.23+j*.06)),glint=.8+.2*Math.sin(t*18-j);star(x,y,(j%3===0?8:5)*p*glint,j%2?gold:color,a*p);oval(x,y,11*p,11*p,color,a*p*.22);});
 const sweep=seg(t,.3,.83),idx=Math.min(pts.length-2,Math.floor(sweep*(pts.length-1))),u=sweep*(pts.length-1)-idx,from=pts[idx],to=pts[idx+1];star(from[0]+(to[0]-from[0])*u,from[1]+(to[1]-from[1])*u,7,gold,a*Math.sin(sweep*PI));
 if(mode===1)curve(v=>{const z=-PI*.9+v*TAU;return[Math.cos(z)*121,Math.sin(z)*107]},ease(seg(t,.17,.65)),gold,a*.3,1.1);
 if(mode===2){for(let j=0;j<2;j++){const p=seg(t,.5+j*.12,.8+j*.1);curve(v=>[-124+227*v,81-j*12-25*Math.sin(v*PI)],p,j?color:gold,a*Math.sin(p*PI)*.65,1.7);}}
 if(mode===3){for(let j=1;j<5;j++){const [x,y]=pts[j],p=ease(seg(t,.38+j*.05,.61+j*.05)),side=j%2?1:-1;line([[x,y],[x+side*15*p,y-29*p]],color,a*p*.6,1.2);star(x+side*15*p,y-29*p,3,gold,a*p);}}
}else if(id==='86'){

 const mode=3,count=mode===1?3:mode===2?5:3;
 for(let j=0;j<count;j++){
 const start=.035+j*(mode===2?.075:.12),launch=seg(t,start,start+.23),p=seg(t,start+.19,start+.62),xx=mode===2?(j-2)*51:(j-1)*83,yy=mode===2?-67+Math.abs(j-2)*31:(j===1?-51:-5),c=j%2?gold:color;
 if(launch<1){const y=91+(yy-91)*ease(launch);line([[xx,y+24*(1-launch)],[xx,y]],gold,a*Math.sin(launch*PI),2.4);star(xx,y,3,c,a*Math.sin(launch*PI));}
 if(p>0&&p<1){const r=(mode===3?62:48)*ease(p),fade=a*Math.sin(p*PI),n=mode===3?16:12;for(let k=0;k<n;k++){const z=k*TAU/n,fall=mode===3?39*p*p:12*p*p;line([[xx+Math.cos(z)*r*.8,yy+Math.sin(z)*r*.8+fall],[xx+Math.cos(z)*r,yy+Math.sin(z)*r+fall]],k%3?c:gold,fade,2);if(mode===3)curve(v=>[xx+Math.cos(z)*r*(.55+.45*v),yy+Math.sin(z)*r*(.55+.45*v)+fall*v*v],1,c,fade*.5,1);if(mode===2&&k%3===0)star(xx+Math.cos(z)*r,yy+Math.sin(z)*r+fall,3,gold,fade);}}
 }
 if(mode===1){const p=seg(t,.58,.94);for(let j=0;j<9;j++){const z=j*TAU/9;star(Math.cos(z)*123*ease(p),Math.sin(z)*78*ease(p),3,gold,a*Math.sin(p*PI));}}
}else if(id==='bh04'){
 const mode=2,power=ease(seg(t,.16,.72));
 if(mode===1){for(let j=0;j<4;j++)curve(v=>{const z=-PI+v*PI*1.8,r=100-j*16-51*v;return[-75+149*power+Math.cos(z)*r,14+Math.sin(z)*r]},q,j%2?'#c4ebfa':color,a*(1-j*.14),3-j*.4);for(let j=0;j<11;j++){const p=seg(t,.38+j*.025,.7+j*.02);line([[6+92*p,Math.sin(j*3)*45+22*p],[13+92*p,Math.sin(j*3)*45+25*p]],gold,a*Math.sin(p*PI),1.6);}}
 if(mode===2){for(let j=0;j<4;j++){const angle=j*TAU/4;at(0,0,angle,()=>curve(v=>{const z=v*PI*1.6;return[Math.cos(z)*(103-74*v)*power,Math.sin(z)*(103-74*v)*power]},q,j%2?gold:color,a,2.4));}oval(0,0,17+13*power,17+13*power,'#d6f0ff',a);burst(0,0,115,seg(t,.56,.9));}
 if(mode===3){for(let j=0;j<5;j++){const p=ease(seg(t,.07+j*.085,.45+j*.085)),xx=-118+j*56;curve(v=>[xx+Math.sin(v*PI)*22,101-211*v*p],q,j%2?gold:color,a,2.5);curve(v=>[xx+9+Math.sin(v*PI)*22,101-193*v*p],q,'#ccefff',a*.45,1.2);}for(let j=0;j<3;j++)oval(0,74,34+88*power,8+j*9,color,a*power*.5);}
 if(mode===4){const snap=ease(seg(t,.43,.81));for(const side of [-1,1])at(side*32*snap,0,side*.25*snap,()=>{curve(v=>{const z=(side===1?-PI/2:PI/2)+v*PI;return[Math.cos(z)*77,Math.sin(z)*88]},q,color,a,2.8);line([[0,-88],[side*15,-42],[-side*8,0],[side*15,42],[0,88]],gold,a,2.4);});for(let j=0;j<24;j++){const z=j*2.39996,rr=30+95*snap;line([[Math.cos(z)*rr,Math.sin(z)*rr*.7],[Math.cos(z)*(rr+7),Math.sin(z)*(rr+7)*.7]],j%2?gold:color,a*snap,1.7);}}
}else if(id==='43'){
 // A flat paper strip folds into an elephant, then stamps a new floor tile.
 const fold=ease(seg(t,.08,.56)),yy=35*(1-fold);at(0,yy,(1-fold)*-.4,()=>{const pts=[[-65,25],[-65,-23],[-34,-45],[32,-39],[56,-20],[68,-3],[70,38],[56,45],[49,34],[55,16],[41,4],[30,21],[24,52],[10,52],[9,20],[-30,20],[-35,52],[-49,52],[-47,17]];line(pts.map(([x,y])=>[x,y*fold]),gold,a,1.8,true);line([[19,-33],[0,-12],[21,8],[38,-12],[19,-33]],color,a*fold);star(44,-12,2,color);line([[-65,-16],[-80,-3],[-82,8]],gold,a);});
 const stamp=ease(seg(t,.57,.8));line([[-90,70],[-30,50],[90,70],[30,93]],color,a*stamp,2,true);for(let j=0;j<3;j++)line([[-90-j*12,70+j*4],[-30,50-j*4],[90+j*12,70+j*4]],gold,a*stamp*(.4-j*.1));
}else if(id==='51'){
 let weave=ease(seg(t,.07,.74));for(let j=0;j<3;j++){curve(v=>[-120+v*240,Math.sin(v*TAU*1.5+t*1.5+j*TAU/3)*(28*(1-weave)+12)+j*4],weave,j===1?gold:color,a,2);}
 for(let side of [-1,1])at(side*(95-55*q),0,side*.25,()=>{line([[-16,-25],[16,-25],[16,25],[-16,25]],gold,a,1.5,true);line([[-16,-9],[16,9]],color,a);});
 for(let j=0;j<2;j++)oval((j?1:-1)*12,0,25,16,gold,a*seg(t,.35,.7),(j?1:-1)*.6);for(let side of [-1,1])card(side*90,-55,.15*side,a*seg(t,.56,.8));
}else if(id==='81'){
 const fold=ease(seg(t,.12,.48)),scatter=ease(seg(t,.58,.92));for(let j=0;j<5;j++){const z=-PI*.85+j*PI*.17,xx=Math.cos(z)*130*scatter,yy=20+Math.sin(z)*110*scatter;at(xx,yy,(j-2)*scatter*.5,()=>{const rx=32*(j===2?1:.65);curve(v=>[Math.cos(v*PI)*rx,Math.sin(v*PI)*rx*.62],1,gold,a);curve(v=>[Math.cos(v*PI)*rx,-Math.sin(v*PI)*rx*.62*(1-fold)],1,color,a);for(let k=1;k<8;k++){let r=k*PI/8;line([[Math.cos(r)*rx*.9,Math.sin(r)*rx*.55],[Math.cos(r)*rx*1.04,Math.sin(r)*rx*.69]],gold,a*fold);}});}
 for(let j=0;j<3;j++)curve(v=>[(j-1)*22+Math.sin(v*8+t*4)*5,10-v*65],q,color,a*(1-scatter)*.45);
}else if(id==='83'){
 const mode=3,unite=ease(seg(t,.19,.72));
 if(mode===1){
 for(let j=0;j<4;j++){const xx=(j-1.5)*47,yy=30-20*ease(seg(t,.1+j*.08,.5+j*.07));line([[xx-18,48],[xx-18,yy-47],[xx-10,yy-47],[xx-10,yy-59],[xx+10,yy-59],[xx+10,yy-47],[xx+18,yy-47],[xx+18,48]],j%2?gold:color,a,2);line([[xx,yy-19],[xx,yy-2]],gold,a,2);}
 line([[-109,58],[109,58]],gold,a*unite,2.5);curve(v=>[-105+210*v,82-Math.sin(v*PI)*12],q,color,a*unite,2);
 }else if(mode===2){
 for(let j=0;j<4;j++){const z=j*PI/2+PI/4,rr=40*(1-unite)+51;at(Math.cos(z)*rr,Math.sin(z)*rr,z-PI/4,()=>{line([[-19,-29],[19,-29],[17,7],[0,28],[-17,7],[-19,-29]],j%2?color:gold,a,2.3);line([[-7,-10],[7,-10]],gold,a,2);});}
 oval(0,0,70,70,gold,a*unite*.7);for(const side of [-1,1])line([[side*8,-10],[side*8,10]],'#ffd6cd',a*unite,3);
 }else{
 line([[-104,60],[104,60],[-104,60],[-104,44],[104,44],[104,60]],gold,a,2);
 for(let j=0;j<4;j++){const xx=(j-1.5)*49,rise=ease(seg(t,.08+j*.1,.48+j*.08));box(xx-11,44-89*rise,22,89*rise,color,a);line([[xx-17,40-89*rise],[xx+17,40-89*rise]],gold,a,2.5);}
 line([[-115,-56],[0,-94*unite-56*(1-unite)],[115,-56],[-115,-56]],gold,a*unite,2.4);
 }
}else if(id==='90'){
 const net=ease(seg(t,.07,.55)),haul=ease(seg(t,.5,.86));for(let j=0;j<7;j++){let xx=(j-3)*24;curve(v=>[xx*(1-haul*.5)+Math.sin(v*PI)*xx*.2,-55+v*105*net-haul*18],1,color,a*.65);curve(v=>[-90+v*180,-50+j*16*net+Math.sin(v*PI)*20*net-haul*18],1,gold,a*.4);}
 for(let j=0;j<2;j++){let xx=(j?1:-1)*(45-15*haul),yy=j*28-12-haul*20;curve(v=>[xx+Math.cos(v*TAU)*22,yy+Math.sin(v*TAU)*10],1,gold,a);line([[xx+21,yy],[xx+34,yy-12],[xx+34,yy+12],[xx+21,yy]],color,a,1.5,true);star(xx-10,yy-2,2,gold);}
 for(let j=0;j<7;j++)star((j-3)*24*(1-haul*.5),-55-haul*18,3,color,a);
}else if(id==='21'){
 const rise=ease(seg(t,.05,.48)),breakage=ease(seg(t,.44,.79));
 for(const side of [-1,1])for(let j=0;j<4;j++){const xx=side*(18+j*25+breakage*38),yy=10+breakage*j*j*3;oval(xx,yy,17,8,j%2?gold:color,a,side*breakage*.9);}
 at(0,50*(1-rise),0,()=>{line([[-26,50],[-26,9],[-36,-4],[-36,-20],[-25,-22],[-25,-43],[-13,-47],[-5,-44],[7,-48],[18,-43],[29,-44],[37,-33],[35,-7],[24,15],[24,50]],gold,a,2,true);line([[-25,-22],[-11,-22],[-1,-11],[-1,2]],color,a);for(let j=0;j<3;j++)line([[-12+j*13,-43],[-12+j*13,-24]],color,a);});
 for(let j=0;j<8;j++){const z=j*TAU/8,d=35+breakage*38;line([[Math.cos(z)*d,Math.sin(z)*d],[Math.cos(z)*(d+9),Math.sin(z)*(d+9)]],color,a*Math.sin(breakage*PI));}
}else if(id==='29'){
 const open=ease(seg(t,.08,.55)),lift=seg(t,.5,.88);at(0,-lift*18,0,()=>{
 line([[0,-24],[10,-37],[24,-32],[11,-26],[14,-5],[8,17],[0,32],[-8,17],[-14,-5],[-10,-23],[0,-24]],gold,a,2);
 for(const side of [-1,1])for(let j=0;j<7;j++){let span=(43+j*11)*open,yy=-20+j*5;curve(v=>[side*(10+v*span),yy-Math.sin(v*PI)*25*open-v*(35-j*6)*open],1,j%2?color:gold,a,1.8);}
 for(let j=-1;j<=1;j++)line([[j*5,15],[j*13,44],[0,32]],color,a);});
 for(let j=0;j<5;j++)star((j-2)*31,67-Math.abs(j-2)*8,3+open*2,color,a*seg(t,.35,.7));
}else if(id==='30'){
 const thrust=ease(seg(t,.14,.57)),split=ease(seg(t,.5,.8));
 for(const side of [-1,1])at(side*split*45,-side*split*15,side*split*.3,()=>line([[0,-49],[side*30,-49],[side*30,49],[0,49],[side*8,26],[-side*5,7],[side*8,-12],[0,-49]],color,a,1.7,true));
 at(-100+175*thrust,52-92*thrust,-.5,()=>{line([[-100,0],[17,0]],gold,a,3);line([[17,0],[-3,-13],[3,0],[-3,13],[17,0]],gold,a,2,true);for(let j=0;j<3;j++)line([[-85-j*7,-5],[-85-j*7,5]],color,a);});
 for(let j=0;j<4;j++)curve(v=>[-115+v*225,55+j*9-Math.sin(v*PI)*split*28],thrust,color,a*.4);
}else if(id==='84'){const color='#9bcfe9',gold='#bdc4f2';

 // A butterfly emerges from folded petals and visits three blossoms.
 const fly=ease(seg(t,.16,.8)),xx=-90+180*fly,yy=-30-Math.sin(fly*PI)*35;
 for(let j=0;j<3;j++){let px=(j-1)*75,flower=ease(seg(t,.14+j*.18,.38+j*.18));line([[px,65],[px,30]],gold,a);for(let k=0;k<5;k++){let z=k*TAU/5;oval(px+Math.cos(z)*8*flower,26+Math.sin(z)*8*flower,7*flower,4*flower,color,a,z);}star(px,26,2,gold);}
 at(xx,yy,.15*Math.sin(t*10),()=>{let wing=.25+.75*Math.abs(Math.sin(t*18));for(const side of [-1,1]){curve(v=>[side*Math.sin(v*PI)*30*wing,-Math.sin(v*TAU)*20],1,color,a,2);curve(v=>[side*Math.sin(v*PI)*19*wing,10-Math.sin(v*TAU)*12],1,gold,a);}line([[0,-10],[0,18]],gold,a,2);line([[-7,-19],[0,-10],[7,-19]],color,a);});

for(let j=0;j<25;j++){const x=-118+(j*47%236)+4*Math.sin(t*5+j),y=-94+(j*29+t*77)%185;star(x,y,j%4?1:2,'#e3f5ff',a*.65);}
for(let j=0;j<3;j++)curve(v=>[(j-1)*75-12+24*v,21-3*Math.sin(v*PI)],1,'#e7f6ff',a*.7,1.4);}else if(id==='99'){
 // Toy scales pass a heavy accusation back and forth, then tip together.
 const swing=Math.sin(seg(t,.12,.87)*TAU)*.36;line([[0,-54],[0,65],[-23,76],[23,76],[0,65]],gold,a,2);at(0,-28,swing,()=>{line([[-87,0],[87,0]],gold,a,2);for(const side of [-1,1]){const xx=side*73;line([[xx,0],[xx-24,48],[xx+24,48],[xx,0]],color,a,1.4);curve(v=>[xx-24+48*v,48+Math.sin(v*PI)*13],1,gold,a,2);}});
 const p=ease(seg(t,.28,.7)),xx=-70+140*p,yy=5-Math.sin(p*PI)*75;at(xx,yy,t*3,()=>{box(-11,-11,22,22,color,a);line([[-6,0],[6,0]],gold,a);});oval(0,-28,7,7,color,a);}else if(id==='07'){
 // Three mechanized units advance on the same oblique command.
 for(let j=0;j<3;j++){const p=ease(seg(t,.06+j*.11,.53+j*.1)),xx=(j-1)*76,yy=-(j-1)*27;at(xx-65*(1-p),yy,0,()=>{
 line([[-29,8],[-23,-10],[13,-10],[30,4],[30,16],[-29,16]],color,a*p,1.8,true);line([[-14,-10],[-8,-22],[9,-22],[16,-10]],gold,a*p,1.6,true);line([[8,-19],[38,-27]],gold,a*p,2.5);
 oval(0,21,29,8,gold,a*p);for(let k=0;k<5;k++)oval(-21+k*10,21,3.5,3.5,color,a*p);line([[-25,-3],[14,-3]],gold,a*p*.5);
 });}
 for(let j=0;j<3;j++)line([[(j-1)*76-21,-57-(j-1)*27],[(j-1)*76,-78-(j-1)*27],[(j-1)*76+21,-57-(j-1)*27]],gold,a*q,2.2);
}else if(id==='82'){
 // A glass snow globe, with parallax flakes, a warm cottage and cut-glass base.
 const grow=ease(seg(t,.02,.25)),swirl=1-ease(seg(t,.37,.86));at(0,-12,Math.sin(t*10)*.025*swirl,()=>{
 ctx.save();ctx.beginPath();ctx.arc(0,0,76*grow,0,TAU);ctx.clip();
 for(let j=0;j<3;j++)curve(v=>[-84+v*168,44+j*7+Math.sin(v*6+j)*5],1,color,a*(.2+j*.14));
 line([[-33,34],[-33,0],[-3,-25],[26,0],[26,34]],gold,a,1.6);line([[-41,3],[-3,-32],[34,3]],color,a,2);box(-20,7,11,13,gold,a);box(4,7,11,13,gold,a);box(-5,20,10,14,gold,a);line([[10,-22],[10,-36],[20,-36],[20,-13]],gold,a*.7);
 for(const side of [-1,1]){const xx=side*51;line([[xx,40],[xx,-12],[xx-13,12],[xx-7,12],[xx-18,30],[xx+18,30],[xx+7,12],[xx+13,12],[xx,-12]],color,a*.7,1.2);}
 for(let j=0;j<62;j++){const phase=j*2.39996+t*(1+swirl*5),radius=18+(j%9)*7,xx=Math.cos(phase)*radius,yy=((j*23+t*50)%144)-72;const drift=xx*(.4+.6*swirl)+Math.sin(j*6)*35*(1-swirl);if(drift*drift+yy*yy<5200){if(j%8===0)star(drift,yy,2,'#e8f6ff',a*.85);else oval(drift,yy,1.1,1.1,'#d6efff',a*.7);}}
 ctx.restore();oval(0,0,76*grow,76*grow,color,a);
 });oval(0,59,46,8,gold,a);line([[-46,59],[-53,76],[53,76],[46,59]],gold,a,2);oval(0,77,53,8,gold,a);for(let j=-3;j<=3;j++)line([[j*12-4,64],[j*12,72],[j*12+4,64]],color,a*.5);
}else if(id==='bh06'){
 // Three adaptive tokens each morph through circle, triangle, square and star.
 const deal=ease(seg(t,.09,.52));for(let j=0;j<3;j++){const xx=(j-1)*77*deal,yy=-Math.sin(deal*PI)*j*9;at(xx,yy,(j-1)*(1-deal)*.4,()=>{box(-26,-40,52,80,gold,a);for(let k=0;k<4;k++)line([[-17+k*11,29],[-12+k*11,29]],color,a*.5);const phase=seg(t,.24+j*.05,.78+j*.035)*3,index=Math.min(2,Math.floor(phase)),blend=phase-index;const point=(kind,v)=>{if(kind===0)return[Math.cos(v*TAU)*16,Math.sin(v*TAU)*16];const count=kind===1?3:kind===2?4:10,part=v*count,corner=Math.floor(part)%count,f=part-Math.floor(part);const p=k=>{let rr=kind===3&&k%2?8:18;return[Math.cos(k*TAU/count-PI/2)*rr,Math.sin(k*TAU/count-PI/2)*rr];};let aa=p(corner),bb=p((corner+1)%count);return[aa[0]+(bb[0]-aa[0])*f,aa[1]+(bb[1]-aa[1])*f];};curve(v=>{const aa=point(index,v),bb=point(index+1,v);return[aa[0]+(bb[0]-aa[0])*blend,aa[1]+(bb[1]-aa[1])*blend];},1,color,a,2);});}

 // Each adaptive card carries two rank chevrons through its entrance.
 for(let cardIndex=0;cardIndex<3;cardIndex++){
   const xx=(cardIndex-1)*77*deal,yy=-Math.sin(deal*PI)*cardIndex*9;
   at(xx,yy,(cardIndex-1)*(1-deal)*.4,()=>{
     for(let j=0;j<2;j++){const settle=ease(seg(t,.15+j*.12,.48+j*.12)),y=-91+j*17-15*(1-settle);line([[-23,y],[0,y+13],[23,y]],j?'#abcbd2':'#dfc596',a*settle,2.4);}
   });
 }
}else if(id==='bh16'){
 // A spiral of blades tightens into a coordinated downward storm.
 const gather=ease(seg(t,.06,.45)),strike=ease(seg(t,.48,.86));for(let j=0;j<12;j++){const z=j*TAU/12+t*1.3*(1-strike),r=(94-28*gather)*(1-strike*.6),xx=Math.cos(z)*r,yy=Math.sin(z)*r*.65+strike*38;at(xx,yy,z+PI/2+(PI-z-PI/2)*strike,()=>{line([[0,-25],[5,-12],[3,19],[0,26],[-3,19],[-5,-12]],['#82cfff','#aaa5f3','#77ddd8','#cee9ff'][j%4],a,1.3,true);line([[-9,-12],[9,-12]],'#d3d7ff',a);line([[0,-12],[0,-31]],'#d3d7ff',a,2);});}
 for(let j=0;j<3;j++)curve(v=>[-100+v*200,78+j*7+Math.sin(v*PI*3)*9*strike],1,['#7c8ce8','#82dadd','#b9c7f5'][j],a*strike*.6);for(let j=0;j<9;j++)line([[(j-4)*18,26],[(j-4)*18,26+48*strike]],'#d3d7ff',a*strike*(1-strike)*2,1);}else if(id==='bh10'){
 // The chauffeur collects a chosen passenger from the catalog.
 const arrive=ease(seg(t,.03,.4)),pick=ease(seg(t,.3,.7)),depart=ease(seg(t,.7,.98));
 for(let j=0;j<3;j++){const xx=(j-1)*39,yy=-48;card(xx,yy,0,a*(j===1?1:.35)*(1-depart));}
 at(-80+80*arrive+depart*75,27,0,()=>{line([[-53,7],[-49,-8],[-28,-12],[-12,-29],[21,-29],[38,-10],[56,-3],[59,12],[43,12]],gold,a,1.7);line([[-35,12],[28,12]],gold,a,1.7);line([[-12,-24],[-24,-10],[34,-10],[19,-24],[-12,-24]],color,a,1.4,true);line([[6,-24],[6,-10]],gold,a*.6);oval(-35,12,9,9,gold,a);oval(36,12,9,9,gold,a);for(let side of [-1,1])oval(side*35,12,4,4,color,a);line([[53,0],[58,0]],color,a,3);});
 if(pick>0&&depart<.5){const yy=-48+68*pick;box(-10,yy-15,20,30,color,a*Math.sin(pick*PI));}
 for(let j=0;j<3;j++)line([[-120,45+j*8],[-70+depart*45,45+j*8]],color,a*depart*.45);
}else if(id==='bh14'){
 // A declared type seal is impressed on a selected fan of hand cards.
 const fan=ease(seg(t,.08,.4)),stamp=ease(seg(t,.3,.65));
 for(let j=0;j<4;j++){const xx=(j-1.5)*48*fan;at(xx,34,(j-1.5)*.13,()=>{box(-19,-27,38,54,gold,a);if(stamp>.2){const r=11*stamp;line([[0,-r],[r,r],[-r,r],[0,-r]],color,a*stamp,1.7,true);}});}
 at(0,-65+30*stamp,0,()=>{line([[-13,-16],[13,-16],[9,3],[27,13],[27,21],[-27,21],[-27,13],[-9,3],[-13,-16]],gold,a,1.8,true);oval(0,-17,13,5,color,a);});
 for(let j=0;j<4;j++)curve(v=>[(j-1.5)*48*v,-14+v*48],stamp,color,a*stamp*.45);
 for(const side of [-1,1])for(let j=0;j<5;j++)oval(side*(93+Math.sin(j*.45)*6),27-j*16,9,3,color,a*.55,side*-.65);
}else if(id==='61'){
 // A symbolic shot into field center; no hand or field card geometry required.
 const shot=ease(seg(t,.04,.27)),main=ease(seg(t,.22,.43)),split=ease(seg(t,.42,.7));
 function target(xx,yy,r,alpha,width=1.6){
   oval(xx,yy,r,r,color,alpha);
   oval(xx,yy,r*.72,r*.72,gold,alpha*.4);
   for(const side of [-1,1]){
     line([[xx+side*(r+7),yy],[xx+side*(r-6),yy]],gold,alpha,width);
     line([[xx,yy+side*(r+7)],[xx,yy+side*(r-6)]],gold,alpha,width);
   }
 }
 if(shot>0)line([[-135,76],[-135+135*shot,76-76*shot]],'#fff0d2',a*(1-seg(t,.3,.5)),2.8);
 if(main>0)target(0,0,34*main,a*main,2.1);
 const ends=[[0,-91],[-109,57],[109,57]];
 for(let j=0;j<ends.length;j++){
   const [xx,yy]=ends[j],distance=Math.hypot(xx,yy),ux=xx/distance,uy=yy/distance;
   const grow=ease(seg(t,.42+j*.045,.66+j*.045));
   const start=40,end=distance-17;
   if(grow>0){const rr=start+(end-start)*grow;line([[ux*start,uy*start],[ux*rr,uy*rr]],color,a*split,1.15);}
   const lock=ease(seg(t,.61+j*.035,.76+j*.035));
   if(lock>0)target(xx,yy,16*lock,a*lock,1.15);
 }
 if(main>0&&main<1)oval(0,0,8+main*41,8+main*41,gold,a*(1-main));
}else if(id==='13'){
 // A charter is signed by a luminous pen stroke; two folded orders peel away.
 const sign=ease(seg(t,.06,.4)),fold=ease(seg(t,.37,.79));
 at(0,0,-.08,()=>{box(-45,-66,90,123,gold,a);line([[-34,-51],[26,-51]],color,a*.6);for(let j=0;j<4;j++)line([[-31,-34+j*12],[33,-34+j*12]],gold,a*.35);curve(v=>[-29+v*58,25+Math.sin(v*PI*5)*8],sign,color,a,2);});
 for(const side of [-1,1])at(side*90*fold,-24*fold,side*fold*.12,()=>{line([[-21,-18],[21,-18],[21,18],[-21,18]],gold,a*fold,1.5,true);line([[-21,-18],[0,1],[21,-18]],color,a*fold);line([[-21,18],[0,1],[21,18]],gold,a*fold*.5);});
}else if(id==='56'){
 // A blade cuts a spell sigil across its center; both halves recoil.
 const cut=ease(seg(t,.24,.62));
 for(const side of [-1,1])at(side*24*cut,side*12*cut,side*.2*cut,()=>{curve(v=>{const z=(side===1?-PI/2:PI/2)+v*PI;return[Math.cos(z)*54,Math.sin(z)*54]},1,color,a,2.4);line([[0,-54],[side*37,-19],[side*37,19],[0,54]],gold,a*.8,1.8);});
 at(-112+224*cut,-88+176*cut,-.68,()=>{line([[0,44],[-6,-41],[6,-41],[0,44]],'#d5e5ff',a*(1-seg(t,.65,.85)),2.7);line([[-21,-37],[21,-37]],gold,a,2.5);line([[0,-37],[0,-62]],color,a,3);});
 for(let j=0;j<6;j++){const z=j*TAU/6,rr=65+cut*26;line([[Math.cos(z)*rr,Math.sin(z)*rr],[Math.cos(z)*(rr+10),Math.sin(z)*(rr+10)]],gold,a*cut*(1-cut)*4,2);}
}else if(id==='bh05'){
 // A paper silhouette unfolds into a pair of matching identities.
 const unfold=ease(seg(t,.17,.73));
 for(const side of [-1,1])at(side*62*unfold,0,side*.09*unfold,()=>{line([[-29,-46],[29,-46],[29,46],[-29,46],[-29,-46]],gold,a,2.2);oval(0,-13,11,13,color,a);curve(v=>[-19+38*v,27-Math.sin(v*PI)*19],q,color,a,2.4);line([[-20,35],[20,35]],gold,a*.6);});
 line([[0,-62],[0,62]],color,a*(1-unfold),2.5);
}else if(id==='bh13'){
 // Three investments return as gold-edged cards in a closing portfolio.
 const deposit=ease(seg(t,.2,.75));
 line([[-74,17],[-74,68],[74,68],[74,17],[-74,17]],gold,a,2.4);line([[-24,17],[-24,3],[24,3],[24,17]],color,a,2);
 for(let j=0;j<3;j++){const p=ease(seg(t,.06+j*.11,.49+j*.12)),xx=(j-1)*78*(1-p),yy=-68+107*p;at(xx,yy,(j-1)*.2*(1-p),()=>{box(-18,-26,36,52,gold,a*(1-p));line([[-8,-9],[9,-9],[-2,11]],color,a*(1-p),2.6);});}
 line([[-74,17],[-48,44],[48,44],[74,17]],color,a*deposit,2);box(-9,38,18,14,gold,a*deposit);
 for(let j=0;j<3;j++)star((j-1)*49,-20,6,color,a*deposit);
}else if(id==='bh21'){
 const mode=2,rise=ease(seg(t,.05,.6)),sunX=mode===1?45:mode===2?-45:0,sunY=-24-39*rise;
 oval(sunX,sunY,mode===3?31:25,mode===3?31:25,'#ffd18c',a);
 if(mode===2)for(let j=0;j<10;j++){const z=j*TAU/10;line([[sunX+Math.cos(z)*34,sunY+Math.sin(z)*34],[sunX+Math.cos(z)*41,sunY+Math.sin(z)*41]],gold,a*rise,1.6);}
 const levels=mode===1?3:4;
 for(let j=0;j<levels;j++){
 const sweep=ease(seg(t,.04+j*.08,.5+j*.08));
 curve(v=>[-139+278*v,28+j*19-Math.sin(v*PI+(j%2)*.95)*29+Math.sin(v*TAU+j+mode)*8],sweep,j%2?color:gold,a,2.1);
 if(mode===3)curve(v=>[-130+260*v,34+j*19-Math.sin(v*PI+(j%2)*.95)*29+Math.sin(v*TAU+j+mode)*8],sweep,color,a*.35,1);
 }
}else if(id==='38'){
 const mode=1,build=ease(seg(t,.13,.62));
 at(0,-4,0,()=>{
 if(mode===1)burger((1-build)*1.5);
 if(mode===2){burger(0,ease(seg(t,.45,.76)));for(let j=0;j<6;j++){const p=seg(t,.45,.8);const xx=75+Math.sin(j*3)*p*27,yy=-25+j*8+p*21;line([[xx,yy],[xx+4,yy+3]],gold,a*Math.sin(p*PI),2);}}
 if(mode===3){const open=ease(seg(t,.13,.56));line([[-71,68],[-100*open,17],[0,56],[100*open,17],[71,68],[-71,68]],'#c8dbe8',a,2);ctx.save();ctx.translate(0,42*(1-build));ctx.scale(.82,.82);burger(0);ctx.restore();}
 });
 if(mode!==2)for(let j=0;j<4;j++){const z=PI*1.12+j*.25;line([[Math.cos(z)*90,Math.sin(z)*100],[Math.cos(z)*103,Math.sin(z)*113]],gold,a*build,2);}
}else if(id==='bh22'){
 const mode=1,heal=ease(seg(t,.28,.7));
 if(mode===1){
   curve(v=>[Math.cos(v*PI)*67,-9+Math.sin(v*PI)*62],q,color,a,2.5);curve(v=>[Math.cos(v*PI)*67,-9+Math.sin(v*PI)*43],q,gold,a,1.8);cross(0,-30,46*heal);
 }else if(mode===2){
   curve(v=>{const z=v*TAU;return[Math.pow(Math.sin(z),3)*64,-5-(13*Math.cos(z)-5*Math.cos(2*z)-2*Math.cos(3*z)-Math.cos(4*z))*4]},q,color,a,2.2);cross(0,-5,20*heal);
 }else{
   line([[-51,-56],[51,-56],[47,22],[0,64],[-47,22],[-51,-56]],color,a,2.3);cross(0,-7,26*heal);oval(0,-7,38,38,gold,a*heal*.5);
 }
 for(let j=0;j<3;j++)curve(v=>[-124+248*v,82+j*7+Math.sin(v*TAU-t*2)*4],q,j%2?gold:color,a*.55,1.6);
 for(let j=0;j<3;j++){const p=seg(t,.4+j*.07,.74+j*.07);line([[(j-1)*60,58-40*p],[(j-1)*60,48-40*p]],'#b7efd5',a*Math.sin(p*PI),2);}
}else if(id==='87'){
 // Only a five-line staff and notes; the phrase writes from left to right.
 const write=ease(seg(t,.05,.55));
 for(let j=0;j<5;j++)line([[-138,(j-2)*15],[-138+276*write,(j-2)*15]],gold,a*.8,1.7);
 for(let j=0;j<7;j++){const p=ease(seg(t,.15+j*.065,.36+j*.06)),xx=-109+j*35,yy=[15,0,-15,0,15,-15,-30][j],bounce=seg(t,.36+j*.035,.78+j*.012),lift=bounce<.67?Math.sin(bounce/.67*PI)*38:Math.sin((bounce-.67)/.33*PI)*13;
 at(xx,yy-lift,Math.sin(bounce*TAU)*.1,()=>{oval(-5,0,7*p,5*p,j%2?color:gold,a*p,-.3);line([[2,0],[2,-35*p]],color,a*p,2.2);if(j%3!==1)line([[2,-35*p],[14,-28*p],[13,-18*p]],gold,a*p,2);});}
}else if(id==='67'){
 // A rebuttal erases the incoming statement, leaving no words to resolve.
 const erase=ease(seg(t,.3,.73)),collapse=ease(seg(t,.7,.92));
 at(0,0,0,()=>{line([[-100,-56],[100,-56],[100,37],[15,37],[-15,65],[-15,37],[-100,37],[-100,-56]],gold,a*(1-collapse),2.2);
 for(let j=0;j<3;j++){const start=-72+erase*150,end=72-j*15;if(start<end)line([[start,-30+j*20],[end,-30+j*20]],color,a*(1-collapse),2.7);}
 });
 at(-96+190*erase,-8,-.2,()=>{box(-15,-48,30,82,color,a*(1-collapse));line([[-15,17],[15,17]],gold,a,2);});
 for(let j=0;j<12;j++){const p=seg(t,.3+j*.025,.64+j*.02);line([[-75+j*13,-4+Math.sin(j*4)*28+23*p],[-72+j*13,-1+Math.sin(j*4)*28+23*p]],color,a*Math.sin(p*PI),1.5);}
 line([[-57,10],[57,10]],'#ffd3c5',a*collapse,2.7);
}else if(id==='14'){
 const mode=3,repel=ease(seg(t,.25,.72));
 line([[-29,-41],[29,-41],[26,18],[0,47],[-26,18],[-29,-41]],gold,a,2.5);
 for(let j=0;j<4;j++){const z=j*PI/2+PI/4,rr=68+42*repel;at(Math.cos(z)*rr,Math.sin(z)*rr*.65,z,()=>box(-11,-16,22,32,color,a*(1-repel*.8)));}
 if(mode===1){curve(v=>{const z=-PI*.8+v*TAU*repel;return[Math.cos(z)*74,Math.sin(z)*58]},1,'#ffc4ad',a,2.5);const z=-PI*.8+TAU*repel;spear(Math.cos(z)*74,Math.sin(z)*58,z);}
 if(mode===2){for(const side of [-1,1]){curve(v=>{const z=-PI/2+side*v*PI*repel;return[Math.cos(z)*77,Math.sin(z)*63]},1,color,a,2.5);const z=-PI/2+side*PI*repel;spear(Math.cos(z)*77,Math.sin(z)*63,z+(side===1?0:PI));}}
 if(mode===3){spear(0,-82+106*repel,0);oval(0,20,20+91*repel,12+57*repel,color,a*repel*(1-repel)*3);for(let j=0;j<4;j++){const z=j*PI/2+PI/4;line([[Math.cos(z)*49,20+Math.sin(z)*35],[Math.cos(z)*(49+55*repel),20+Math.sin(z)*(35+35*repel)]],color,a*repel,2.3);const ex=Math.cos(z)*(49+55*repel),ey=20+Math.sin(z)*(35+35*repel);at(ex,ey,z+PI/2,()=>line([[0,-10],[-5,3],[0,0],[5,3],[0,-10]],gold,a*repel,1.8));}}
}else if(id==='bh09'){
 const mode=1,repel=ease(seg(t,.25,.72));
 line([[-29,-41],[29,-41],[26,18],[0,47],[-26,18],[-29,-41]],gold,a,2.5);
 for(let j=0;j<4;j++){const z=j*PI/2+PI/4,rr=68+42*repel;at(Math.cos(z)*rr,Math.sin(z)*rr*.65,z,()=>box(-11,-16,22,32,color,a*(1-repel*.8)));}
 if(mode===1){curve(v=>{const z=-PI*.8+v*TAU*repel;return[Math.cos(z)*74,Math.sin(z)*58]},1,'#ffc4ad',a,2.5);const z=-PI*.8+TAU*repel;spear(Math.cos(z)*74,Math.sin(z)*58,z);}
 if(mode===2){for(const side of [-1,1]){curve(v=>{const z=-PI/2+side*v*PI*repel;return[Math.cos(z)*77,Math.sin(z)*63]},1,color,a,2.5);const z=-PI/2+side*PI*repel;spear(Math.cos(z)*77,Math.sin(z)*63,z+(side===1?0:PI));}}
 if(mode===3){spear(0,-82+106*repel,0);oval(0,20,20+91*repel,12+57*repel,color,a*repel*(1-repel)*3);for(let j=0;j<4;j++){const z=j*PI/2+PI/4;line([[Math.cos(z)*49,20+Math.sin(z)*35],[Math.cos(z)*(49+55*repel),20+Math.sin(z)*(35+35*repel)]],color,a*repel,2.3);}}
}else if(id==='66'){
 const seal=ease(seg(t,.17,.65));
 for(let j=0;j<3;j++){const xx=(j-1)*76,p=ease(seg(t,.25+j*.1,.52+j*.1));at(xx,26,0,()=>{box(-24,-32,48,64,gold,a);oval(0,0,15,15,color,a*p);line([[-8,0],[0,-9],[8,0],[0,9],[-8,0]],color,a*p,2);});}
 at(-78+156*seal,-60+18*Math.sin(seal*PI),0,()=>{box(-21,0,42,13,gold,a);line([[-8,0],[-8,-22],[8,-22],[8,0]],color,a,2);oval(0,-28,13,8,gold,a);});
}else if(id==='bh19'){
 const fill=ease(seg(t,.13,.68));
 for(const side of [-1,1]){box(side*46-25,-49,50,99,gold,a);box(side*46-11,-59,22,10,color,a);for(let j=0;j<5;j++){const p=ease(seg(t,.14+j*.07,.42+j*.07));line([[side*46-16,35-j*17],[side*46-16+32*p,35-j*17]],color,a*p,6);}}
 line([[-14,-9],[0,-23],[14,-9],[0,-9],[0,30]],gold,a*fill,3);
 for(const side of [-1,1])line([[side*88,24],[side*101,0],[side*91,0],[side*105,-24]],color,a*fill,2.5);
}else if(id==='bh01'){
 const travel=ease(seg(t,.13,.77)),xx=-55+110*travel,yy=21-Math.sin(travel*PI)*12;
 at(xx,yy,Math.sin(t*9)*.05,()=>{line([[-44,3],[44,3],[28,26],[-28,26],[-44,3]],gold,a,2.5);line([[0,3],[0,-84]],gold,a,2.4);line([[6,-76],[39,-5],[6,-5],[6,-76]],color,a,2.3);line([[-7,-62],[-32,-6],[-7,-6]],gold,a,1.8);});
 for(let j=0;j<3;j++)curve(v=>[-138+276*v,68+j*9+Math.sin(v*TAU-t*3+j)*5],q,color,a*.6,1.6);
 const sunY=-69-8*Math.sin(t*PI),radius=23+1.5*Math.sin(t*TAU);
 oval(-101,sunY,radius,radius,gold,a);oval(-101,sunY,radius+6,radius+6,gold,a*.2*(.6+.4*Math.sin(t*PI)));
 for(let j=0;j<3;j++){const bx=52+j*32+6*Math.sin(t*PI),by=-108+j%2*10+2*Math.sin(t*TAU+j),flap=.4+.35*Math.sin(t*TAU*2+j*.7);curve(v=>[bx-10+10*v,by-Math.sin(v*PI)*6*flap],1,color,a,1.6);curve(v=>[bx+10*v,by-Math.sin(v*PI)*6*flap],1,color,a,1.6);}
}else if(id==='bh20'){
 const enter=ease(seg(t,.06,.38)),lift=ease(seg(t,.4,.8));
 eagle(0,13-21*lift+Math.sin(t*TAU*2)*6,.72,0);
 for(const side of [-1,1])eagle(side*(142-18*enter),-27-21*lift+Math.sin(t*TAU*2+side)*9,.32,side*.7);
}
ctx.restore();
}
window.FateApprovedActivationArt={handles:id=>['123','04','17','101','102','103','104','105','106','107','108','109','110','121','122','124','125','126','127','130'].includes(String(id))||String(id)==='bh15'||names.some(n=>n[0]===String(id)),draw};
})();


function danceSound(a,out,v,start){ function note(t,f,end,d,amp,type='sine'){
 const g=a.createGain(),s=type==='air'?a.createBufferSource():a.createOscillator(),b=start+t;
 let p;
 if(type==='air'){let h=a.createBiquadFilter();h.type='bandpass';h.Q.value=.8;s.buffer=a.createBuffer(1,Math.ceil(d*a.sampleRate),a.sampleRate);let data=s.buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;s.connect(h);h.connect(g);p=h.frequency}
 else{s.type=type;s.connect(g);p=s.frequency}
 p.setValueAtTime(f,b);p.exponentialRampToValueAtTime(end,b+d);
 g.gain.setValueAtTime(0,b);g.gain.linearRampToValueAtTime(amp,b+(type==='air'?d*.35:.006));g.gain.exponentialRampToValueAtTime(.0001,b+d);g.connect(out);s.start(b);s.stop(b+d)}
 const chirp=(t,f)=>{note(t,f,f*1.65,.105,.095);note(t+.084,f*1.53,f*.86,.115,.076)};
 const hit=(t,f)=>{note(t,f,f*.34,.096,.26,'triangle');note(t,3800,640,.083,.28,'air');note(t+.02,f*1.6,f*1.52,.19,.084)};







let k=v-35,step=[.267,.32,.229,.178,.267][k],count=[6,5,7,9,6][k],n=[10,9,12,16,10][k];
if(k>=5){let j=k-5,tempo=[6,7,8,5,9,6,8,5,7,6,6,7,8,5,7,5,7,6,5,6][j];step=1.6/tempo;count=tempo;n=Math.ceil(tempo*1.56);k=[0,1,2,0,3,2,1,0,4,1,4,2,1,0,4,1,3,4,2,0][j]}
for(let i=0;i<n;i++){
 let t=.14+i*step,d=Math.min(.55,3-t),pitch=i<count?[0,2,4,7,9,12,14,16,19][i]:[14,12,9,7,4,0].slice(-(n-count))[i-count],f=220*2**((pitch+[0,3,5,7,2][k])/12),vol=.145/Math.sqrt(1+i*.14);
 if(k===3)hit(t,157+(i<count?i:16-i)*21);
 else for(let j of [1,2,3.01,4.23])note(t,f*j,f*j,d/j**.35,vol/j)
}}
function petals(ctx,t){const PI=Math.PI,TAU=PI*2,clamp=x=>Math.max(0,Math.min(1,x)),seg=(t,a,b)=>clamp((t-a)/(b-a)),ease=t=>1-Math.pow(1-clamp(t),3); function ring(x,y,rx,ry,col,a=1,rot=0,start=0,end=TAU){ctx.save();ctx.strokeStyle=col;ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot,start,end);ctx.globalAlpha=clamp(a*.32);ctx.lineWidth=5.5;ctx.shadowColor=col;ctx.shadowBlur=7;ctx.stroke();ctx.globalAlpha=clamp(Math.min(1,a*1.2));ctx.lineWidth=1.6;ctx.shadowBlur=0;ctx.stroke();ctx.restore();}
function glow(x,y,r,col,a){if(r<=0||a<=0)return;ctx.save();ctx.globalAlpha=clamp(a);const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.16,col+'99');g.addColorStop(1,col+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();}
 const pink='#ffb9d2',gold='#ffe19b',a=seg(t,0,.1)*(1-seg(t,1.33,1.5));
 function bloom(x,y,r,n,q,c=pink){
 if(!q)return;
 ctx.save();ctx.translate(x,y);ctx.rotate((1-q)*.48);
 for(let i=0;i<n;i++){
  ctx.rotate(TAU/n);
  const h=r*ease(q)*(1+.085*Math.sin(15*t+x*.03)),w=h*Math.sin(PI/n)*.55;
  ring(0,-h*.62,w,h*.39,c,a);
 }
 ring(0,0,r*.2*q,r*.2*q,gold,a);glow(0,0,r*.5,gold,a*.26);ctx.restore()
}

 glow(350,215,170,pink,a*.11);
 for(let j=0;j<42;j++){
 const u=seg(t,j*.012+(j>22?.019*(j-22):0),.65+j*.012+(j>22?.019*(j-22):0)),s=Math.sin(u*PI),x=60+585*u,y=225+94*Math.sin(6*u+j*.44)*(1-u)+47*Math.cos(j*5);
 ring(x,y,13*s,5*s,j%2?pink:gold,a*s,u*8+j)
 }
 for(let i=0;i<5;i++){const x=142+i*104,y=235+45*Math.cos(i*PI/2);bloom(x,y,i===2?63:37,7,seg(t,.11+i*.092,.38+i*.092),i%2?gold:pink)}

}
function score(buf,id,b){
 const r=buf.sampleRate,L=new Float32Array(r*4),R=new Float32Array(L.length),tau=2*Math.PI,S=Math.sin;
 let seed=parseInt(id.replace('r','3').replace('bh','1'))+4321;
 function event(t,d,v,pan,fn){
  let k=Math.round(t*r),n=Math.round(d*r);
  for(let i=0;i<n;i++){
   let p=i/n,x=i/r,y=v*fn(x,p)*Math.min(1,i/90,(n-i)/450),q=(pan+1)*.785398;
   L[k+i]+=y*Math.cos(q);R[k+i]+=y*S(q)
  }
 }
 function note(t,f,d,v,p=0,metal=2.01){
  event(t,d,v,p,(x,h)=>Math.exp(-4*h)*(S(tau*f*x)+.37*S(tau*f*metal*x)*Math.exp(-5*h)+.16*S(tau*f*3.97*x)))
 }
 function air(t,d,f,v,p=0){
  let a=0,b=0;
  event(t,d,v,p,(x,h)=>{
   let w=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1;
   a+=(w-a)*Math.min(.95,f/r*(2+4*h));b+=(a-b)*f/r;
   return (a-b)*S(Math.PI*h)**1.4
  })
 }
 function bend(t,d,f,g,v,p=0){event(t,d,v,p,(x,h)=>S(tau*x*(f+(g-f)*h/2))*S(Math.PI*h)**1.4)}
 function strike(t,f,p){air(t,.08,5400,.38,p);note(t,f,.65,.22,p,2.71);note(t,f*.49,.31,.14,p)}
 function frost(t,f,p){note(t,f,.69,.109,p,2.76);note(t+.037,f*1.503,.48,.05,p)}

 switch(id){
 case '10':air(1.47,1.54,550,.71);bend(1.64,1.18,162,32,.18);note(1.78,111,.97,.18);note(2.24,333,.82,.1);break

 case '81':[1.26,1.68,2.14,2.69].forEach((t,j)=>{air(t-.14,.23,1700,.21,.48*Math.sin(j));bend(t,.17,284,71,.14);air(t,.16,3100,.23)});break


 case 'bh19':for(let j=0;j<2;j++){bend(1.68+j*.38,.4,93,528,.14,j?.48:-.48);note(1.97+j*.38,440+j*220,.62,.12)}break
 default:return buf
 }
 for(let c=0;c<2;c++){const dst=buf.getChannelData(c),src=c?R:L;for(let i=0;i<src.length;i++)dst[i]+=src[i]*Math.min(1,(1-Math.abs(dst[i]))*3)}
 return buf
}
const art=window.FateReviewedTakes;
return {ids:["10","12","34","48","81","86","136","138","bh06","bh07","bh08","bh09","bh11","bh12","bh13","bh14","bh15","bh16","bh17","bh18","bh19","bh20","bh21","bh22"],draw(c,id,t){if(id==='34')window.dance.draw(c,37,t);else if(id==='136')petals(c,t);else if(art.handles(id))art.draw(c,id,t);else window.FateApprovedActivationArt.draw(c,id,t,700,430)},sound(ac,out,id){
 if(id==='34')return danceSound(ac,out,42,ac.currentTime);
 if(['10','81','bh19'].includes(id)){
  const source=ac.createBufferSource();
  source.buffer=score(ac.createBuffer(2,4*ac.sampleRate,ac.sampleRate),id,true);
  source.connect(out);source.start();
 }
 if(id==='bh16')return globalThis.FateApprovedActivationSfx.schedule(ac,out,id,1,true);if(id==='136'){let cardId=id,now=ac.currentTime;const dest=out;{let out=ac.createGain();out.gain.value=.09;out.connect(dest);const tone=(type,f0,f1,at,dur,level=.7)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,now+at);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),now+at+dur);g.gain.setValueAtTime(.0001,now+at);g.gain.exponentialRampToValueAtTime(level,now+at+.025);g.gain.exponentialRampToValueAtTime(.0001,now+at+dur);o.connect(g);g.connect(out);o.start(now+at);o.stop(now+at+dur+.03)};const chime=(freq,at)=>{tone('sine',freq,freq*1.012,at,.42,.42);tone('triangle',freq*2,freq*2.02,at+.015,.3,.13)};
 const motionDuration=2;
 const breath=(at,dur,frequency,level)=>{
   const buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*dur),ac.sampleRate),data=buffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
   source.buffer=buffer;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.7;
   gain.gain.setValueAtTime(.0001,now+at);gain.gain.exponentialRampToValueAtTime(level,now+at+Math.min(.23,dur*.2));gain.gain.exponentialRampToValueAtTime(.0001,now+at+dur);
   source.connect(filter);filter.connect(gain);gain.connect(out);source.start(now+at);source.stop(now+at+dur+.01);
 };
 if(cardId==='136'){
   breath(1.37,1.52,2400,.085);breath(0,.64*motionDuration,1450,.22);
   breath(.30*motionDuration,.62*motionDuration,2600,.14);
   [523.25,659.25,784,988,1046.5,988,784,659.25,523.25].forEach((hz,i)=>{
     const at=(.155+i*.092)*motionDuration+.156*Math.max(0,i-4);
     chime(hz,at);
     tone('sine',hz*.49,hz*.5,at,.35,.26);
   });
}}return}if(art.newSound(id))art.schedule(ac,out,id);else globalThis.FateApprovedActivationSfx.schedule(ac,out,id)}}})();
