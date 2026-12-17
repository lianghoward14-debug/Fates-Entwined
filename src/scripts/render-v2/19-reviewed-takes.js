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
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*10)*clamp((1-t)*8);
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
 let q=ease(t*2.7),r=152-q*98;
 for(let j=0;j<4;j++)local(0,0,T*j/4+1.57*q,1,()=>{ctx.beginPath();ctx.arc(0,0,r,.14,1.42);ctx.strokeStyle=gold;ctx.stroke();line([[r-12,0],[r+17,0]])});
 oval(0,0,4,4,gold,true);
 for(let i=0;i<3;i++){const u=(t-.18-i*.155)/.34;if(u<0||u>1)continue;let d=1-Math.abs(2*u-1);local(0,0,[-.72,.75,0][i],1,()=>bird(-380+333*ease(d),0,.12,1.04,colors[i],t,1,d))}
 for(let i=0;i<3;i++)burst(0,0,(t-.35-i*.155)*3.7,colors[i],24,135)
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
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*10)*clamp((1-t)*8);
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
each(5,i=>{let k=[0,-1,1,-2,2][i],p=clamp((t-i*.055)/.65),x=-460+450*ease(p*1.6)+520*clamp((p-.61)*2.57)**2,y=k*53+S(p*9+i)*13,r=-.16*S(p*8),dir=1;
if(J===1){x=(i-2)*92;y=74-278*(1-step(i*.074,.36))-185*q;dir=i>2?-1:1;r=.15*S(u*2+i)}
if(J===2){x=181*C(u+i*T/5);y=91*S(u+i*T/5);dir=S(u+i*T/5)>0?-1:1;r=.23*C(u+i*T/5)}
if(!J)trails(x,y,pal[i]);bird(x,y,r,1.17-Math.abs(k)*.17,pal[i],t+i*.07,dir,J===1?Math.max(0,S(u*3+i)):0);burst(J?x:85,J?y+30:k*54,(t-.42-i*.055)*4,pal[i],12,61)});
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
sources.fifth=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;

const n=Math.floor(v/3),a=['#fff6df','#8eeaff','#ffbd73','#ffd677','#ff9073','#96dafa','#bce6ee','#ff4c41','#8de4ff','#ffa8cc','#76eddd','#92e0d7'][n],b=['#ff7377','#e1bcff','#89e3ff','#ffaad9','#fff4bb','#ffbe80','#dcecff','#ff99b6','#e4faff','#957fff','#efe0aa','#e4ffff'][n],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
switch(n){
case 0:if(!J){each(2,i=>{let P=[];each(100,j=>{let k=j/99;P.push([464*k*m-232,42*S(k*6-u)+i*42-21])});line(P,i?b:a,41)});crown(0,-57+21*S(u),h);pulse(0,-52,.97)}
if(J===1){each(12,(i,d)=>at(0,0,d+.11*S(u),step(i*.032),()=>{leaf(0,-68,.4,.92);flower(0,-127,u*.12,.71,i%2?gold:a)}));crown(0,14,h);each(6,(i,d)=>star(89*C(d+u),89*S(d+u),7))}
if(J===2){skyline(50);D.forEach(j=>at(j*142,-67,0,-j*.59,()=>ribbon(0,0,0,1)));crown(0,-90,step(.33));pulse(0,-98,1.15)}break;
case 1:{
let pts=[[[-218,-66],[-145,-54],[-98,-15],[-47,-14],[57,-32],[156,-55],[138,38],[38,48],[57,-32]],[[-123,-23],[-104,85],[-24,-3],[0,0],[27,5],[104,99],[113,-69],[27,5],[-123,-23],[-21,-124],[113,-69]],[[-208,-82],[-123,52],[-20,-40],[74,69],[204,-84]]][J];
each(94,i=>fade(.3+.27*S(i+u),()=>oval(279*C(i*13),156*S(i*31),1.35,1.35,a,true)));
if(J===1)at(0,0,0,m,()=>{O(0,0,156,a);each(60,(i,d)=>at(0,0,d+.15*u,1,()=>L([[146,0],[i%5?150:156,0]],b,1)))});
if(J===2)each(3,i=>trace(92,k=>[512*k-256,94+31*S(7*k+u+i*.4)+7*i],i===1?a:b,1));
at(0,0,.08*S(u),1,()=>{let len=pts.length-1;pts.forEach(([x,y],i)=>{let d=i/len*1.32,p=clamp((sec-d)*len/1.32),r=step(d/2,.06);
if(i<len){let X=x+(pts[i+1][0]-x)*p,Y=y+(pts[i+1][1]-y)*p;L([[x,y],[X,Y]],a,1.55);if(p>0&&p<1)star(X,Y,11,gold)}
pulse(x,y,d,b);star(x,y,r*(8+4*S(i+u*2)+7*beat(1.54)),i%3?a:gold);if(J===2&&r)O(x,y,23*r,b)})});break}
case 2:if(!J){book(0,72,m);each(5,i=>{let p=step(.22+i*.07);star((i-2)*53*p,29-134*p+11*S(i+u),15*p,b,u*.25);pulse((i-2)*53,-105,.67+i*.14)})}
if(J===1){D.forEach(j=>{card(93*j*h,0,j*.18,1.53*m);gear(93*j*h,-3,u*j,.46*m);pulse(93*j,0,1.11)});each(5,i=>star((i-2)*36,107,10*step(.47+.055*i)))}
if(J===2){each(2,i=>at((i?1:-1)*117*m,13,0,m,()=>{path('M-66 -91H66V82H-66Z');each(5,j=>L([[-47,j*17-53],[47,j*17-53]],a,1));stamp(22,47,step(.3+i*.16))}));at(0,-66+20*S(u),0,h,()=>{O(0,0,41);star(0,0,29);burst(0,0,(t-.43)*2,b,21,142)})}break;
case 3:if(!J){at(0,0,0,m,()=>{path('M-117 -97H117V48H-117Z');path('M-117 48H117L158 79H-158Z');each(5,i=>L([[i*40-90,60],[i*40-69,60]],b));heart(0,-23,h)});each(8,i=>heart(S(i*7)*176*step(i*.065),-148*step(.065*i),.22))}
if(J===1){cat(-87,17,.09*S(u*2),m);let x=219-203*t,y=66-103*Math.abs(S(u*1.5));yarn(x,y,-u,1);trace(45,k=>[-49+k*(x+49),39+18*S(10*k+u)+k*(y-39)],b);heart(-112,-90,.57*h)}
if(J===2){each(3,i=>{let p=step(i*.11);at((i-1)*142,194-194*p+18*S(u+i),0,.76,()=>{path('M-85 -48H85V47H-85Z');L([[-85,-48],[0,9],[85,-48]],gold);heart(0,7,.52);heart(0,-98*step(.35+i*.1),.4)})})}break;
case 4:if(!J){each(3,i=>{let p=clamp((t-.115*i)*2.8);at(0,0,(i-1)*.77,1,()=>{trail(a,590*p-285,0,0);pulse(0,0,.36+.23*i,b);fade(p,()=>trace(32,k=>[450*k-225,46*S(Math.PI*k)-46],gold,2))})})}
if(J===1){each(8,(i,d)=>at(0,0,d,1,()=>{let p=step(.045*i);L([[76,0],[278-188*p,0]],b,3);pulse(82,0,.46+.09*i)}));at(0,0,u*(1-h),m,()=>ring(67,28))}
if(J===2){each(5,i=>{let p=clamp(t*2-.183*i);at(0,0,-.34,1,()=>{trail(i%2?a:b,530*p-265,(i-2)*45,0);pulse(103,(i-2)*45,.7+.183*i)})});moon(0,0,m)}break;

case 5:water(94);
if(!J){each(3,i=>{let d=i*T/3+u;noteMark(149*C(d),64*S(d),.24*S(d),1+.24*S(d));ripple(149*C(d),96,(3*t+i/3)%1)});each(5,i=>trace(64,k=>[396*k-198,49*S(k*7+u)+i*9-18],a,1))}
if(J===1){D.forEach(j=>at(86*j*C(u),37*j*S(u),.35*j*S(u),1+.25*j*S(u),()=>{O(0,-44,17,gold);path('M-12 -23H12L53 59Q0 80 -53 59Z',j>0?a:b);L([[-42,-18],[0,-12],[43,-26]],gold)}));each(6,i=>noteMark(206*C(i+u),91*S(i+u),.16,.43))}
if(J===2){each(10,i=>{let d=i*.061;at((i-4.5)*39,25+16*S(u+i),0,step(d),()=>{path('M-18 -60H18V58H-18Z',a,beat(.15+2*d)>.52?'#86cde1':'#16223b');if(i%3)L([[-17,-56],[-17,0]],gold,8);noteMark(0,-98*step(d+.07),.12,.62)})})}break;
case 6:water(87);
if(!J){D.forEach(j=>tower(j*186,18,m));each(6,i=>at(-155+62*i,76,0,step(i*.062),()=>{trace(36,k=>[k*62-31,-54*S(k*3.14)],gold,3);L([[-31,-63],[31,-63]],a);star(-31,-73,6)}));moon(61,-77,m);each(6,i=>ripple(i*62-155,116,(t+i*.15)%1))}
if(J===1){skyline(15);each(3,i=>ship(-247+313*t+i*91,100+9*S(i+u),.08,.42));each(8,i=>star(-176+i*51,-104+14*C(i),7*step(i*.075)))}
if(J===2){book(0,131,m);each(4,j=>trace(62,k=>[179*S(6*k+u*.4)*(1-k),-129+190*k+j*7],j%2?a:b));each(4,i=>tower(83*i-132,-43+173*(1-step(.1*i)),.53))}break;
case 7:{
if(!J){each(3,i=>redflag((i-1)*163-64,148-229*step(.115*i,.35)+28*Math.abs(i-1),-.13,.86));each(3,i=>pulse((i-1)*163,-49,.58+.23*i,gold))}
if(J===1){each(24,(i,d)=>at(0,0,d+u*.09,1,()=>L([[98,0],[100+m*(i%2?56:28),0]],i%2?a:gold,i%2?3:1)));oval(0,0,92*m,92*m,'#a41725',true);O(0,0,92*m,gold);hammer(0,2,1.6*(1-h),.94*h);pulse(0,0,1.09,gold);five(0,-137,18*h)}
if(J===2){each(20,(i,d)=>at(0,67,-Math.PI*i/19,1,()=>L([[0,0],[243*m,0]],i%2?'#bc1b2a':'#ffb05c',i%2?6:1)));five(0,-66,72*h,'#fa3438');each(7,i=>at(i*61-183,88,0,step(i*.055),()=>{path('M-31 35V-21L31 -60V35Z',gold);if(i%3===0)path('M-20 -29V-102H-7V-36Z',a);each(3,j=>L([[j*16-20,0],[j*16-20,14]],gold,5))}));gear(0,68,-u,1.04*m)}break}
case 8:if(!J){D.forEach(j=>at(118*j,0,.48*j*(1-h),m,()=>{path('M-22 -95H22V-19L68 58Q78 81 55 81H-55Q-78 81 -68 58L-22 -19Z');trace(32,k=>[94*k-47,31+6*S(k*8+u*2)],a);each(7,i=>O(14*S(i+u),63-(i*17+t*150)%145,3+i%3,b))}));each(5,i=>{let p=clamp(2*t-.13*i);star(-112+224*p,-95-57*S(Math.PI*p),6)})}
if(J===1){each(5,i=>{let x=(i-2)*77;at(x,-68,0,m,()=>{let d=i===0?-.86*Math.max(0,C(u)):i===4?.86*Math.max(0,-C(u)):0;at(0,0,-d,1,()=>{L([[0,0],[0,107]],a);oval(0,142,37,37,'#162333',true);O(0,142,37,b);star(-11,127,7)})})});L([[-192,-68],[192,-68]],gold,3)}
if(J===2){each(2,i=>trace(100,k=>[420*k-210,(i?1:-1)*71*S(k*12+u)],i?a:b,3));each(19,i=>{let y=70*S(i/18*12+u),x=i*23-207;L([[x,-y],[x,y]],gold,1);O(x,y,4,b);O(x,-y,4,a)})}break;
case 9:if(!J){let x=-201+402*t;trace(84,k=>[-236+k*(236+x),66+26*S(k*16+u)],b,3);yarn(x,31-58*Math.abs(S(u*2)),-2*u,1.26);each(5,i=>heart(-162+i*77,-85,.41*step(.18*i)))}
if(J===1){D.forEach(j=>at(j*93,-14,j*(.71+.12*S(u*5)),1,()=>{L([[0,-117],[0,130]],gold,5);O(0,-122,7,b)}));each(6,i=>each(9,j=>{let y=29+i*13,x=j*19-76;if(t>.064*i+.02*j)L([[x-8,y],[x,y+10],[x+8,y]],i%2?a:b,3)}));yarn(166,78,u,.8)}
if(J===2){at(0,0,.08*S(u),m,()=>{path('M-39 -95L-112 -59L-161 54L-119 68L-69 -13V104H69V-13L119 68L161 54L112 -59L39 -95L0 -33Z');L([[0,-33],[0,101]],b,3);each(4,i=>{let p=step(.09*i);O(200*(1-p),i*29-12,9,gold);pulse(0,i*29-12,.45+i*.18)});heart(36,-26,.36*h)})}break;
}c.restore()}

return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}}}})();
sources.encore=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
switch(k){case 0:kick*=2;break;case 1:x+=43*S(u*2);kick=-.54*S(ph);break;case 2:jump=46*foot;break;case 3:x+=69*S(u);jump=0;break;case 4:kick=.91*S(ph);y+=14*C(ph);break;case 5:arm=-1.48*z;tw=j<0?u*2:0;break;case 6:tw=u*2;break;case 7:x*=.53+.6*z;arm=-.66;break;case 8:x=167*C(d);tw=1.5*S(u);break;case 9:tw=j*u;lean=.31*S(d);break;case 10:y*=C(d)*2;break;case 11:arm=-.72*S(d);break;case 12:jump+=47*z;break;case 13:tw=u;break;case 14:arm=-1.26;break;case 15:lean+=j<0?.98*end:-.26*end;y+=j<0?48*end:0;break;case 16:kick+=j*1.23*B(1.14,.61);break;case 17:y+=36*end;lean+=.39*j*end;break;case 18:jump+=66*B(1.06,.68);kick+=.8*j*B(1.06,.68);break;case 19:x*=1-.62*end;lean-=.19*j*end;arm=-.61*end}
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
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
let k=0,s=.38+.07*(k%5),p=A(s,.83),hop=S(P*p),lift=hop*(k===1?122:171),x=-29+34*S(u),y=59+9*S(2*u),vio='#bd97ff',peach='#ffbe7e',a1=(k===1?.45*S(4*P*p):-.32*S(T*p)),sw=u*1.32;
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
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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

k=1;let count=[3,3,6,4,9][k],gap=[.38,.415,.19,.26,.157][k];each(count,i=>{let s=.32+i*gap,p=A(s,.81),x=[-144+144*i,X(i,3,151),146*C(i*P/3),i%2?139:-139,199*S(i*4)][k],y=[-69+71*(i%2),-73-48*(i%2),83*S(i*P/3),-92+67*Math.floor(i/2),-33+73*C(i*5)][k],col=colors[i%5];
if(sec<s){let r=A(s-.31,.31);if(r>0){let x0=k===3?-x:x*.73;L([[x0+(x-x0)*r,y+(203-y)*(1-r)+33],[x0+(x-x0)*r,y+(203-y)*(1-r)]],gold,3)}return}
halo(x,y,88*beat(s),col);fade(1-p*p,()=>each(44,(j,d)=>{let r=(k===1?142:k===4?86:108)*(.61+.39*S(j*45)**2),f=l=>{let v=d+(k===2?l*2.9:0);return[x+r*C(v)*ease(l),y+r*S(v)*ease(l)+(k===1?214:72)*l*l]};trace(9,l=>f(Math.max(0,p-l*(k===1?.28:.11))),j%4?col:gold,2);star(...f(p),3+2*S(j+u),silk)}))});
}c.restore()}
return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}}}})();
sources.revisit=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;

const n=Math.floor(v/5),a='#93ebdf #92baff #79e7ff #99dec3 #85ccff #ffe69d #d78aff #ab95ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
let k=v%5,ice='#fff9de';
function dot(x,y){halo(x,y,42,'#ff2543');oval(x,y,8,8,'#ff2046',true);oval(x-2,y-2,3,3,ice,true)}
function paw(x,y,r,p){at(x,y,r,1,()=>{L([[0,0],[0,-p]],a,24);oval(0,-p,17,14,'#321a32',true);O(0,-p,17);each(3,i=>oval(X(i,3,8),-p-5,3,4,a,true))})}
function flecks(N){each(N,i=>{let p=(t+i*.618)%1;fade(S(P*p),()=>star(284*C(42*i)+21*t,166*S(i*31),2+i%4,i%2?gold:a,u))})}
if(v<5){const J=0;
if(k===0)D.forEach(j=>{for(let i=0;i<5;i++)trace(44,l=>[j*(169+11*i+37*S(l*P)),287*l-144+7*S(u+i)],b,1)});
if(k===1)each(6,i=>oval(0,0,158*(.1+.9*Math.abs(C(i*.52+u*.48))),158,a,false,-.35));
if(k===2){flecks(75);tail(d=>[246*S(5*d)*(1-ease(d/1.18)),-174+325*(1-ease(d/1.18))],.41);twinkle(28,-170,1.18)}
if(k===3)each(11,i=>trace(55,l=>[514*l-257,24*(i-5)+17*S(l*6+u+i*.13)],b,1))
if(k===4)each(48,i=>fade(.35,()=>{let x=X(i,48,11);L([[x,78*C(i*.14+u)],[x,-103+52*S(i*.17+u)]],i%2?'#94ffdf':a,4)}));

if(J===1)each(3,i=>trace(80,k=>[k*510-255,100+i*11+6*S(k*31+i+u*2)],a,1));
if(J===2)each(8,(i,d)=>at(0,0,d+u*.13,1,()=>{L([[0,-119],[0,-166*m]],a);star(0,-149*m,6,b)}));
at(0,J===1?-23:0,0,1.19*step(.04,.25)*(J===1?.83:1),()=>{O(0,0,125,gold);O(0,0,103);each(48,(i,d)=>at(0,0,d,1,()=>L([[0,-121],[0,i%4?-115:-104]],gold,i%4?1:3)));each(8,(i,d)=>at(0,0,d,1,()=>path('M-9 -17L0 '+(i%2?-56:-85)+'L9 -17Z',a)));
let r=[0,-.35,.19,-.12,0][k]+.33*S(24*sec)*beat(1.19,.14)+6*(1-clamp((sec-.08)/1.10))**1.55+.13*beat(.58,.09);at(0,0,r,1,()=>{path('M0 -89L13 0L0 79L-13 0Z',gold);path('M0 -89L13 0H-13Z',a,a);O(0,0,7,gold);star(0,-124,12*step(.59,.07),b);burst(0,-124,(t-.59)*3,gold,13,48)})});}else if(v<10){const J=2;
if(k===1||k===4)peaks(-13,m);
if(k===4)sun(-75,58*m);
if(k===2)each(5,i=>L([[-260,122+6*i],[260,122+6*i]],gold,1));

each(3,i=>{let j=i-1,contact=[.62,.91,1.45][i],w=clamp((sec-[0,.26,.61][i])/(contact-[0,.26,.61][i])),p=w*w*(3-2*w),kick=beat(contact,.055),x=j*(k===2?121:166)-((J===1?273:215)+j*57)*(1-p)+6*kick,y=-j*(k===2?77:57)+(k===1?39*S(p*4+i):k===3?22*Math.sin(p*12)*(1-p):0)+(J===1?33*S(w*3.14):0)-5*kick;
each(15,l=>{let q=(t*2+l*.065)%1;fade((1-q)*.7,()=>oval(x-52-122*q,y+39-32*q*Math.abs(S(l)),4+16*q,4+8*q,b))});if(k===3)spray(x-42,y+22,contact,b,.61);pulse(x-38,y+31,contact,gold);
each(9,k=>L([[x-78-k*18,y+38],[x-86-k*18,y+38]],b));
at(x,y+2*(1-p)*S(16*u+i),-.07*kick,1.64+(J===2?.19*j:0),()=>{
each(10,k=>fade(.65-k*.065,()=>O(-37-k*6,21-13*Math.abs(S(k+u*3)),2+k*.7,b)));
path('M-36 6L-28 -10H16L35 6V13H-36Z');path('M-17 -10L-9 -24H10L19 -10Z',gold);L([[10,-20],[42,-28+3*S(u+i)]],gold,3);path('M-32 12H32Q41 23 27 29H-26Q-40 23 -32 12Z');each(5,k=>at((k-2)*12,20,p*18,1,()=>{O(0,0,5,gold);L([[-4,0],[4,0]],a,1)}));star(-12,0,5);each(2,k=>L([[-12,-43-k*9],[0,-51-k*9],[12,-43-k*9]],gold))})});
if(J===1)trace(40,k=>[-271+542*k,67-184*(k-.5)+3*S(k*42)],gold,1);}else if(v<15){
let s=[.77,.93,1.04,.81,.52][k],kick=beat(s,.14);flecks(41);
if(k===1)D.forEach(j=>{let f=d=>[j*(314-314*ease(d/s)),77*S(d*12)*j*(1-ease(d/s))];tail(f,.42);twinkle(...f(sec),s)});
if(k===2)D.forEach(j=>atom(j*146*E(s,.57),24*j*S(u),m*(1-.38*E(s,.52)),u*j*.19));
else each(3,(i,d)=>{let q=k===4?s+i*.38:s,w=(i-1)*.91+u*(k===3?.55:.09),rx=(k===0?118+81*E(q,.44):174)+26*beat(q),ry=(k===3?104-74*B(.22,1.49):58)+14*S(u+i);at(0,0,w,m,()=>{oval(0,0,rx,ry,i===1?b:a);let f=x=>[rx*C(x*6+d+E(q,.43)),ry*S(x*6+d+E(q,.43))];tail(f,.23,i===1?gold:a);let [xx,yy]=f(sec);halo(xx,yy,51,gold);oval(xx,yy,9,9,ice,true);if(k===4)pulse(xx,yy,q)})});
if(k!==2){halo(0,0,69+76*kick,gold);each(10,(i,d)=>{let r=(i?19:0)*(1+kick);oval(r*C(d+u*2),r*S(d+u*2),10,10,i%2?gold:a,true)});pulse(0,0,s)}
}else if(v<20){
flecks(32);moon(76-153*t,-101,m*.8);liquid(92);
D.forEach(j=>tower(j*221,10,m*1.24));
each(7,i=>{let x=X(i,7,61),s=(k===0?Math.min(i,6-i)*.23:i*.14),p=E(s,.43);
function arch(){at(x,83,0,1,()=>{c.scale(1,p);trace(41,l=>[-31+62*l,-66*S(P*l)],gold,4);L([[-32,-81],[32,-81]],ice,4);each(8,j=>{let f=j/7;L([[-31+62*f,-66*S(f*P)],[-31+62*f,-74*S(f*P)]],a,3)});star(0,-72,7*E(s+.31,.14))})}arch();if(k===3)fade(.43,()=>at(0,200,0,1,()=>{c.scale(1,-1);arch()}));if(k===1)lantern(x,-29+4*S(u+i),.17*S(u+i),.49*E(.25+i*.17,.22));ripple(x,113,A(s+.31,.66))});
if(k===0){crate(0,-183+168*A(.55,.45)**2,0,.55);spray(0,0,1)}
if(k===2)ship(-258+511*t,105+5*S(u*3),.074*C(u*3),.74);
if(k===4){tower(0,-45,m);at(0,-68,0,.68*m,()=>{ring(39,12);L([[0,-24],[0,0],[21*S(u),21*C(u)]],gold,3)});bell(0,-3,.41*S(4*u),.4)}
}else if(v<25){
flecks(108);let pts=[[-123,-23],[-104,85],[-24,-3],[0,0],[27,5],[104,99],[113,-69],[27,5],[-123,-23],[-21,-124],[113,-69]];
if(k===2){ring(178*m,60);D.forEach(j=>at(j*173,0,u*j,.68,()=>gear(0,0,u,m)))}
if(k===3)each(3,i=>trace(80,l=>[584*l-292,86*S(6*l+u+i*.3)+37],i===1?b:a,1));
at(0,7,.14*S(u),k===2?1.04:1.31,()=>{
let f=i=>{let [x,y]=pts[i],p=E(.06+(i%7)*.103,.46);if(k===1)y-=264*(1-p);if(k===3)x+=23*S(u+i*.12);return[x,y]};
each(10,i=>{let j=k===0?(i+2)%10:i,s=.1+.117*i,p=E(s,.22),[x,y]=f(j),[xx,yy]=f(j+1),lx=x+(xx-x)*p,ly=y+(yy-y)*p;fade(p,()=>{L([[x,y],[lx,ly]],a,2);star(lx,ly,7+11*beat(s+.18),ice,u);halo(lx,ly,26,gold)})});
if(k===4){trace(40,l=>[144+39*S(l*P),-88+176*l],gold,3);L([[144,-88],[66+78*E(1.19,.17),0],[144,88]],b);let x=63+270*A(1.2,.49);L([[x,0],[x+84,0],[x+67,-12],[x+84,0],[x+67,12]],gold,4)}
});if(k===0)each(3,i=>pulse((i-1)*33,6,.31+i*.117))
}else if(v<30){
let s=[1.21,.78,.57,1.12,1.43][k];
each(3,i=>{let x=X(i,3,157),p=E(i*.147,.44),r=X(i,3,.08),delay=k===2?s+i*.37:s;
at(x,248*(1-p)+18*beat(delay,.074),r,1.36,()=>{page(0,0,0,1.01);if(k===3){L([[-51,32],[51,32]],'#cd4959',13);L([[-51,28],[51,28]],gold,2)}if(k===0||k===4)trace(60,l=>[-35+56*l*E(i*.28+.33,.32),23+5*S(l*19)*S(l*P)],ice,2);
stamp(13,34,E(delay,.2)+.25*beat(delay+.11))});pulse(x+16,48,delay)});
if(k===1||k===2)each(k===1?1:3,i=>{let q=s+i*.37,x=k===1?18:X(i,3,157)+17;at(x,-218+272*A(q-.36,.36)**2-305*E(q+.06,.27),0,1,()=>{path('M-33 0H33V-19H13Q5 -51 19 -72A25 25 0 1 0 -19 -72Q-5 -51 -13 -19H-33Z',gold,'#762534');L([[-28,-9],[28,-9]],a,3)})});
if(k===0||k===4){let p=A(.28,k===0?.91:1.13);plume(-174+382*p,26-54*S(P*p)-190*exit,.79+.16*S(u*7),1.48)}
if(k===3)D.forEach(j=>trace(64,l=>[j*269*l*m,47+51*S(l*8+u)*(1-h)],'#e55666',6));
}else if(v<35){
let blink=k===2?1-.96*beat(.69,.066)-.96*beat(1.22,.066):1-.88*beat(1.76,.08);
each(7,i=>{let p=(i/7+t*1.75)%1;fade(.75*S(P*p),()=>oval(0,0,112+193*p,68+119*p,i%2?a:b,false,k===3?i*.45+u*.38:0))});
function eye(x,y,r,dx){at(x,y,0,r,()=>{c.scale(1,Math.max(.02,blink*m));path('M-185 0Q0 -184 185 0Q0 184 -185 0Z',a,'#161125');c.clip();at(dx,0,0,1,()=>{O(0,0,83,ice);each(36,(i,d)=>at(0,0,d+u*.38,1,()=>L([[51,0],[79,0]],i%2?gold:b,2)));if(k===1)trace(188,l=>[79*l*C(l*22-u*3),79*l*S(l*22-u*3)],gold,5);if(k===3)each(8,(i,d)=>at(0,0,d-u*.41,1,()=>path('M0 -19L-16 -38L0 -66L16 -38Z',gold,'#913b80')));oval(0,0,26+12*beat(1.3),26+12*beat(1.3),'#09071c',true);star(-11,-14,12,ice)})})}
if(k===4)D.forEach(j=>fade(.49,()=>eye(j*176*z,54*S(u),.6,-j*29)));eye(0,0,1.08,k===0?62*S(u*1.6):42*S(u*2)*(1-h));
if(k===0)at(0,-197,.89*S(u*1.6),1,()=>{L([[0,0],[0,241]],gold,3);halo(0,241,52,gold);oval(0,241,20,20,'#4d2234',true);O(0,241,20,gold);star(0,241,15)})
}else{
flecks(65);let s=[1.2,1.35,1.05,.93,1.48][k],collapse=k===4?1-E(s,.31):1;
function hole(x,y,r,d){at(x,y,d,r,()=>{halo(0,0,140,a);each(6,i=>oval(0,0,241-i*12,38-i*3,i%2?a:b));oval(0,0,82,82,'#070417',true);O(0,0,83,ice);trace(90,l=>[229*l-114,24+25*S(l*P)],gold,3);if(k===0)trace(120,l=>[266*l-133,-102*S(P*l)**3],ice,3)})}
each(73,i=>{let p=(i*.618+t*1.42)%1,d=i+4*p,r=299-221*p;fade(S(P*p),()=>L([[r*C(d),r*.6*S(d)],[(r+21)*C(d-.14),(r+21)*.6*S(d-.14)]],k===3?'#ff7759':i%2?a:gold,2))});
if(k===1)each(4,i=>{let p=A(.08+i*.27,.68);card((i%2?-1:1)*272*(1-p),128*S(p*5+i),p*4,.92*(1-p))});
if(k===2)D.forEach(j=>hole(j*138*(1-E(.14,.92))*C(u),j*82*S(u)*(1-h),.61*m+.43*E(1,.46),j*.33*(1-h)));else hole(0,0,m*collapse,k===3?-.61+.86*t:-.29);
if(k===4){burst(0,0,A(1.62,.38),ice,46,271);halo(0,0,1+166*beat(1.74,.086),ice)}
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
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
let k=[0,7,11,4,17][v-35],dir=k%2?-1:1,tempo=[6,7,8,5,9,6,8,5,7,6,6,7,8,5,7,5,7,6,5,6][k],ph=sec*tempo*P/1.6,foot=Math.abs(S(ph)),end=E(1.22,.46),turn=dir*T*[1,.5,1,.5,1,.5,2,.5,1,1,1,1,1.5,1,1,.5,1,.5,1,.5][k]*(t-.056*S(2*u)),wide=[107,126,119,149,104,115,95,168,137,136,141,103,115,115,114,109,125,109,127,118][k],col=['#ff8797','#fff4de','#80dfaf'];
each(3,i=>{let f=d=>{let w=d*dir*4+i*.064,r=223+i*15;switch(k){case 10:return[r*C(w),126*S(w*2)];case 11:return[r*C(w),113*S(w)+24*S(w*6+i*2.09)];case 12:return[r*C(w),127*S(w)-41*C(w*.5)];case 13:return[r*C(w),105+29*S(w*3+i)];case 14:return[149*C(w),145*S(w*.5)];default:return[r*C(w), (118+i*14)*S(w)+14*S(3*w+k)]}};trace(116,p=>f(sec-.017-i*.016-p*1.31*m),col[i],2.3);star(...f(sec),9,col[i],u)});
let pair=D.map(j=>{let d=turn+(j>0?P:0),x=wide*C(d),y=32*S(d),tw=0,lean=.11*S(d),jump=11*foot,kick=.36*S(ph)*j,arm=.33*C(ph);
switch(k){case 0:kick*=2;break;case 1:x+=43*S(u*2);kick=-.54*S(ph);break;case 2:jump=46*foot;break;case 3:x+=69*S(u);jump=0;break;case 4:kick=.91*S(ph);y+=14*C(ph);break;case 5:arm=-1.48*z;tw=j<0?u*2:0;break;case 6:tw=u*2;break;case 7:x*=.53+.6*z;arm=-.66;break;case 8:x=167*C(d);tw=1.5*S(u);break;case 9:tw=j*u;lean=.31*S(d);break;case 10:y*=C(d)*2;break;case 11:arm=-.72*S(d);break;case 12:jump+=47*z;break;case 13:tw=u;break;case 14:arm=-1.26;break;case 15:lean+=j<0?.98*end:-.26*end;y+=j<0?48*end:0;break;case 16:kick+=j*1.23*B(1.14,.61);break;case 17:y+=36*end;lean+=.39*j*end;break;case 18:jump+=87*B(1.06,.68);kick+=.8*j*B(1.06,.68);break;case 19:x*=1-.62*end;lean-=.19*j*end;arm=-.61*end}
let phase=sec*P;
if(v===35){x+=54*S(phase);tw+=phase*2;lean+=.17*S(2*phase);jump+=19*B(.38,.63)}
if(v===36){x*=.57;arm=-1.11;tw+=phase;lean+=.23*j;D.forEach(i=>flower(i*198,57*S(u),phase,.49*m))}
if(v===37){trace(42,l=>[x-j*138*l,y+12+43*l*S(l*9-u*3)],j<0?col[0]:col[2],6);jump+=25*B(.6,.7)}
if(v===38){x*=.86;each(5,i=>spray(116*(i%2?-1:1),114,.16+i*.31,gold,.47));kick*=1.32}
if(v===39){x*=1-.37*end;lean=-j*.66*end;arm=-1.16*end;each(4,i=>rose(X(i,4,89),296-155*E(.96+i*.12,.37),u,.5))}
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
each(tempo,i=>{let s=.14+i*1.6/tempo,p=A(s,.47);fade(B(s,.47),()=>noteMark((i%2?1:-1)*(212+49*p),-20-109*p,.19*S(i+u),.76))})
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
sources.winter51=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;

const n=Math.floor(v/5),a='#9ee1ff #a1dfff #f8b586 #72ecf2 #aed8ff #e1beff #90ffc7 #ffb48f #ffc07d #ff7999 #91deff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
let k=v%5,white='#fff3db';
function dust(N=65){each(N,i=>fade(.46+.37*S(i+u*2),()=>star(291*C(i*31),170*S(i*23),1+i%4,i%3?a:gold,u)))}
function arc(x,y,w,h,d,col=a){trace(46,p=>[x+w*C(p*P+d),y+h*S(p*P+d)],col,2)}
function jet(x,y,s){each(21,i=>{let p=A(s+.007*i,.48);fade(S(P*p),()=>star(x+(i-10)*13*p,y-106*S(p*P)+37*p*S(i*8),6*(1-p),i%2?a:gold,i+p*4))})}
function lens(x,y,r,tilt){at(x,y,tilt,r,()=>{halo(0,0,176,a);each(9,i=>{let rr=232-13*i;fade(.45+.37*S(i+u),()=>oval(0,0,rr,43-i*2,i%3?a:gold))});oval(0,0,76,76,'#050515',true);O(0,0,76,white);O(0,0,82,a);each(4,i=>trace(70,l=>[246*l-123,-(93+i*3)*S(P*l)**3],i%2?b:a,1.6));trace(72,l=>[231*C(l*P),36*S(l*P)],white,3);each(5,i=>{let d=i*1.256+u*1.7;if(S(d)>0||Math.abs(C(d))>.39)star(202*C(d),36*S(d),9,gold,d)})})}
function treble(x,y,s){at(x,y,-.14,s,()=>{path('M0 62C-67 58 -37 -10 4 1C44 13 23 56 -4 39C14 43 23 10 2 9C-29 9 -33 53 0 54C61 54 -30 -72 9 -94C42 -44 -57 -29 -39 25C-52 -48 29 -56 9 -83C-18 -34 62 53 0 62Z',gold,gold);L([[3,57],[4,78]],gold,4);oval(-3,78,9,7,gold,true)})}
function swan(x,y,j,s){at(x,y,.06*S(u*2),s,()=>{c.scale(j,1);path('M-78 -24Q-29 -1 17 -12C56 -20 -11 -82 41 -100Q63 -104 67 -87Q37 -97 39 -71C90 22 -27 41 -78 -24Z',white,'#383e67');path('M63 -91L89 -80L57 -83Z',gold,gold);O(53,-92,2,gold);each(5,i=>at(0,0,.18*i+.18*S(u*2),1,()=>path('M14 -6Q-35 8 -72 -32Q-10 -24 14 -6Z',a)))})}

function pine(x,y,s){at(x,y,0,s,()=>{L([[0,0],[0,-84]],gold,3);each(3,i=>at(0,-14-20*i,0,1-.18*i,()=>{path('M-31 0L0 -46L31 0Z',a,'#132e40');L([[-21,-14],[0,-46],[21,-14]],white,3)}))})}
function frost(x,y,d,s){at(x,y,d,s,()=>{each(6,(i,w)=>at(0,0,w,1,()=>{L([[0,0],[0,-48]],white);each(3,j=>L([[-6-j*3,-42+8*j],[0,-35+8*j],[6+j*3,-42+8*j]],a))}));O(0,0,8,gold)})}
function flakes(N){each(N,i=>{let p=(i*.618+t*(.58+i%4*.09))%1;fade(S(P*p),()=>snow(263*C(i*7)+23*S(i+u),374*p-187,u+i,.12+.06*(i%4)))})}
function cottage(x,y,s){at(x,y,0,s,()=>{path('M19 -64V-114H34V-51Z',gold);path('M-57 0V-72L0 -114L57 -72V0Z',gold,'#38263a');L([[-69,-59],[0,-119],[69,-59]],white,7);path('M-11 0V-37Q0 -49 11 -37V0Z');O(6,-19,2,gold);D.forEach(j=>{let p=E(.36+(1+j)*.14,.18);halo(32*j,-39,44*p,gold);c.fillStyle=p>.2?gold:'#192436';c.fillRect(j*32-12,-54,24,29);L([[j*32,-54],[j*32,-25]],'#623729');L([[j*32-12,-40],[j*32+12,-40]],'#623729')});O(0,-75,10,gold);each(9,i=>{let p=(i/9+t*1.33)%1;fade((1-p)*.65,()=>O(27+32*p+9*S(9*p+u),-117-67*p,2+10*p,white))})})}
function moth(x,y,r,s){at(x,y,r,s,()=>{D.forEach(j=>{c.save();c.scale(j*(.18+.82*Math.abs(S(u*4.5))),1);path('M0 0C18 -59 99 -85 79 -27Q64 0 30 2C86 18 34 83 0 16Z',white,'#263868');each(3,i=>trace(19,l=>[7+61*l,-5-l*(17+11*i)-15*S(l*P)],i%2?gold:a,1.4));oval(34,25,11,16,b,false,-.53);star(57,-32,8,gold);L([[0,-9],[14,-34]],white);c.restore()});oval(0,1,5,21,gold,true)})}
function blossom(x,y,s,lean){at(x,y,lean,s,()=>{trace(34,l=>[8*S(l*4),97*l],b,4);leaf(4,80,-1,.83);leaf(4,60,.93,.65);each(5,(i,d)=>at(0,0,d,1,()=>{path('M0 0C-43 -40 -3 -54 0 -35C5 -53 39 -37 0 0Z',i%2?a:white,'#443660');L([[0,-4],[0,-29]],gold,1)}));star(0,0,14)})}
function column(x,y,s){at(x,y,0,s,()=>{path('M-25 0L-20 -131H20L25 0Z');each(5,i=>L([[X(i,5,8),-8],[X(i,5,7),-122]],gold));D.forEach(j=>O(j*25,-138,8));L([[-34,-150],[34,-150]],gold,7);L([[-33,0],[33,0]],gold,8)})}
if(v<5){
at(0,-19,.054*S(3*u)*B(0,1.44),m,()=>{
c.save();c.beginPath();c.arc(0,0,157,0,T);c.clip();let sky=c.createLinearGradient(0,-160,0,153);sky.addColorStop(0,'#101b44');sky.addColorStop(1,'#5d6080');c.fillStyle=sky;c.fillRect(-160,-160,320,320);
if(k===2)each(38,i=>{let x=X(i,38,8);fade(.36,()=>L([[x,-181],[x,-83+31*S(i*.18+u)]],i%2?'#89ffc8':'#86b7ff',6))});
if(k!==3)moon(-79+39*t,-83,.53);
each(3,i=>trace(60,l=>[342*l-171,56+i*24+13*S(6*l+u*.33+i)],white,3));
D.forEach(j=>{pine(j*111+5*S(u),78,1.34);pine(j*80+9*S(u),95,.71)});
cottage(0,69,k===3?.85:1.09);
if(k===1)lantern(-79+159*t,86+6*S(4*u),.23*S(3*u),.49);
if(k===3)bell(0,-88,.61*S(3*u),.81);
each(k===4?104:61,i=>{let p=(t*(.53+i%3*.29)+.618*i)%1,x=X(i%19,19,18)+S(p*8+i+u)*(k===4?92:32)*(1-.72*h),y=p*332-166;fade(.43+.18*(i%4),()=>oval(x,y,1+i%3,1+i%3,white,true))});
c.restore();O(0,0,158,white);O(0,0,165,a);trace(55,l=>[146*C(3.54+l*.96),146*S(3.54+l*.96)],white,5);trace(40,l=>[148*C(.07+l*.57),148*S(.07+l*.57)],white,2);
path('M-105 125H105L139 174H-139Z',gold,'#192638');each(9,i=>at(X(i,9,25),149,0,1,()=>path('M-11 0L0 -16L11 0L0 16Z',i%2?a:gold)));L([[-146,177],[146,177]],gold,5);if(k===4)frost(0,148,u,.5)})
}else if(v<10){
flakes(33);if(k===4)moon(126,-103,.96*m);let f=d=>{let p=clamp((d-.28)/1.28),y=29-(95+12*k)*Math.abs(S(p*T));return[-174+348*(p-.059*S(p*4*P)),y-154*clamp((d-1.58)/.48)**2]};
each(3,i=>{let x=X(i,3,174),s=.28+i*.64;blossom(x,72,E(s-.27,.36),.11*S(i+u)+.15*beat(s));if(k===3)frost(x,68,u,1-E(s-.12,.34));if(k===2)jet(x,58,s);if(k===1)each(5,j=>star(x+29*C(j),53-89*A(s,.51),9*B(s,.61),white))});
if(k===0)D.forEach(j=>at(-174,58,j*1.42*E(.08,.42),.98,()=>leaf(0,0,0,1.4)));
tail(f,.21,k===1?white:gold);moth(...f(sec),.26*S(3*u),1.04*E(.06,.28))
}else if(v<15){
if(k===3)water(106);if(k===4)sun(-65,67*m);
each(4,i=>{let x=X(i,4,121),s=.06+i*.19,p=E(s,.51);
if(k===0)column(x,98+282*(1-p),1.1);
if(k===1)tower(x,20+253*(1-p),1.45);
if(k===2){column(x,112,1);star(x,-67,22*p,gold,u)}
if(k===3){tower(x,48,p*.96);trace(33,l=>[x-61+122*l,94-73*p*S(l*P)],gold,4)}
if(k===4){column(x,125,p);ribbon(x,-44,.03*S(u),.61*p,[a,white,b,gold][i])}
pulse(x,96,s+.41)});
if(k===0)L([[-243,-79-187*(1-h)],[0,-143-187*(1-h)],[243,-79-187*(1-h)]],gold,7);
if(k===2)crown(0,-101+7*S(u*2),1.34*h);if(k===3)ship(-216+432*t,110,.07*S(u),.59)
}else if(v<20){
water(98);if(k===3)moon(161,-111,.76*m);
let net=(x,y,w,h)=>{each(9,i=>{let l=(i-4)/4;trace(30,p=>[x+l*w*(1-.79*p),y+h*p+14*S(P*p+l)],a,1.4);trace(30,p=>[x+w*(2*p-1)*(1-.79*i/8),y+h*i/8+14*S(P*i/8+(2*p-1))],gold,1.1);star(x+l*w,y,6)})};
if(k===0)net(0,-161+149*B(0,1.92),196*m,109);
if(k===1)net(134,-87,112*(1-.7*h),191);
if(k===2){let y=81-159*h;L([[0,-178],[0,y]],gold,3);fish(-212+195*m,y,.41-1.63*h,2.06*m);jet(0,98,.77)}
if(k===3){ship(161-298*t,70,.09*S(2*u),1.01);net(235-248*t,27,64,84)}
if(k!==2)each(6,i=>{let p=A(.13*i,.98),x=-249+482*p,y=88-(k===4?211:129)*S(P*p);if(k===0||k===1){x+=(X(i,6,31)+(k===1?139:0)-x)*h;y-=118*h}fish(x,y,-.62*C(P*p),.64);if(k===4)jet(244,87,.98+i*.13)})
}else if(v<25){
function uke(x,y,r,s){at(x,y,r,s,()=>{path('M-25 -47C4 -67 54 -55 36 -28Q26 0 36 28C54 55 4 67 -25 47C-60 30 -65 76 -112 59C-177 38 -165 -42 -112 -59C-65 -76 -60 -30 -25 -47Z',gold,'#693843');oval(-61,0,29,29,'#131525',true);O(-61,0,29,gold);path('M6 -13H172V13H6Z');path('M172 -13L219 -21V21L172 13Z',a,'#68353a');each(12,i=>L([[16+i*13,-13],[16+i*13,13]],a,1));each(4,i=>{let w=X(i,4,5),v=13*B(.19+i*.19,.38)*S(u*19);trace(47,l=>[-122+327*l,w+v*S(P*l)],white,1.2);O(182+i*9,i%2?23:-23,4,gold)});star(-64,-51+99*((t*3)%1),11)})}
if(k===2)D.forEach(j=>uke(j*59,j*82,.22*j,.83*m));else if(k===3)scroll(0,0,-.08,1.86,m);else uke(-32,24,-.26+.055*S(3*u),1.26*m);
if(k===4)each(5,i=>fade(B(.1+i*.24,.82),()=>O(-105,43,163*E(.1+i*.24,.82),gold)));
each(8,i=>{let s=.09+.167*i,p=A(s,.62);fade(S(P*p),()=>noteMark(k===1?X(i,8,62):-98+318*p,38-149*p+29*S(i),.31*S(i+u),1.11))})
}else if(v<30){
flakes(26);let y=-69+104*m;
if(k===1)D.forEach(j=>at(j*(69+206*m),0,0,1,()=>{path('M-81 -176H81L54 0L87 169H-87L-54 0Z',gold,'#762348');L([[-54,0],[54,0]],gold,9)}));
if(k===3)each(5,i=>tower(X(i,5,92),146-81*E(.11*i,.46),1.21-.21*Math.abs(i-2)));
if(k===4)frost(0,0,u*.33,3.24*m);
at(0,y,.07*S(u),m,()=>{arc(0,0,177,51,0,gold);arc(0,9,177,51,0,a);each(7,i=>{let x=X(i,7,54),h=136-33*Math.abs(i-3),p=E(.06+i*.092,.28),d=k===2?208*(1-p):0;L([[x-25,26],[x,-h*p],[x+25,26]],a,3);at(x,-h*p-d,u*.5,p,()=>path('M0 -21L16 0L0 21L-16 0Z',white,'#8f74e1'));star(x,-h*p-d,6+9*beat(.34+i*.092),gold)});if(k===0)frost(0,-58,u,1.01*h)});if(k===1||k===4)jet(0,62,.75)
}else if(v<35){
function pencil(x,y,r){at(x,y,r,1,()=>{path('M0 0L-9 -24V-136H9V-24Z',gold,'#85562a');L([[-8,-24],[8,-24]],white);L([[0,-33],[0,-126]],gold)})}
if(k===0){let f=d=>[163*S(2*d),-109*C(3*d)];trace(136,l=>f(l*P*E(.03,1.46)),a,3);pencil(...f(P*E(.03,1.46)),.73)}
if(k===1)each(5,i=>{let p=E(.15*i,.52);page(-377+(377+X(i,5,106))*p,54*S(i+u),.16*S(i+u),.89);pulse(X(i,5,106),0,.47+.15*i)});
if(k===2){scroll(0,0,.04,1.84,m);stamp(0,-286+286*A(.4,.48)**2+21*B(.88,.21),2.31*m);jet(0,6,.88)}
if(k===3){page(0,37,-.16,1.89*m);each(4,i=>butterfly(X(i,4,114)*h,27-127*E(.31+i*.21,.7),.32*S(i+u),E(.26+i*.21,.58)))}
if(k===4){plume(186-335*t,-51+31*S(2*u),.63,1.86);each(8,i=>{let p=E(.13+i*.183,.28);at(160-i*43,43+42*S(i),u*.12,p,()=>{oval(0,0,28,28,'#4b4169',true);each(8,(j,d)=>O(38*C(d),38*S(d),j%5+1,gold))})})}
}else if(v<40){
function speech(x,y,s,r){at(x,y,r,s,()=>path('M-121 -58H121Q149 -56 149 -24V31Q149 60 116 60H-33L-78 95L-70 60H-118Q-149 60 -149 30V-27Q-149 -58 -121 -58Z'))}
if(k===0){speech(0,-18,1.48*m,0);each(3,i=>{let p=E(.1+i*.13,.27)-E(.84+i*.18,.17);oval(X(i,3,72),-12-19*B(.08+i*.16,.48),16*p,16*p,gold,true);pulse(X(i,3,72),-12,.89+i*.18)})}
if(k===1){each(49,i=>{let x=X(i,49,11),h=3+94*Math.abs(S(i*.72+u*2)*C(i*4))*(1-E(.84,.19));L([[x,-h],[x,h]],i%3?a:gold,4)});jet(0,0,.91)}
if(k===2){at(0,0,0,m,()=>path('M-235 -104H235V104H-235Z',gold,'#15302f'));each(6,i=>L([[-188+373*E(.19+i*.06,.63),X(i,6,25)],[186,X(i,6,25)]],white,3));crate(-211+409*E(.34,.73),0,.12,1.72);jet(121,0,.89)}
if(k===3)each(5,i=>{let p=A(.176*i,.89);fade(S(P*p),()=>speech(X(i,5,72),X(i,5,24),1.52*p,.11*S(i)))});
if(k===4)at(0,-108+188*A(.19,.72)**2-69*B(.91,.38),.54+3.9*E(.19,.79),m,()=>{path('M-23 -44H23L12 86H-12Z');O(0,-62,44);each(7,i=>L([[-27,-83+7*i],[27,-83+7*i]],a))});if(k===4)jet(0,113,.91)
}else if(v<45){
book(0,133,1.73*m);if(k===0)each(3,i=>{let p=E(.22+i*.22,.52);at(X(i,3,121)*p,31-106*p,.14*(i-1),p,()=>{c.scale(.08+.92*p,1);page(0,0,0,.92);flower(0,-9,u,.69)})})
if(k===1){let f=d=>[-238+471*d,1-81*S(P*d)-49*S(4*P*d)];each(26,i=>{let p=E(.09+.026*(25-i),1.31);at(...f(p),.32*S(i+u),.44+.45*i/26,()=>path('M-21 0L0 -26L26 0L0 20Z',i%2?gold:a))});let [x,y]=f(E(.09,1.31));at(x,y,0,1,()=>{path('M-44 -42L0 -16L41 -38L27 0L66 25L-23 22Z');O(14,0,5,gold)})}
if(k===2){scroll(0,-51,0,1.68,E(.16,.48)-exit);fish(164*S(u),-51+29*S(2*u),.29*S(u),1.28*h)}
if(k===3)each(6,i=>{let d=i*T/6+u;page(206*C(d),-51+74*S(d),.19*S(d),m*(.71+.22*S(d)))})
if(k===4){moon(0,21-103*m,1.44*m);dust(62);D.forEach(j=>butterfly(j*161*m,17+71*C(u),.2*j,h))}
}else if(v<50){
let f=E(.69,.54);
if(k===0){ring(142*m,24);each(6,(i,d)=>at(0,0,d+u*.31,1,()=>{let r=126+181*f;L([[0,-r],[r*.866,-r*.5]],gold,3);star(0,-r,19,a,u)}))}
if(k===1){D.forEach(j=>trace(47,l=>[j*(256*l+217*f),48*S(l*7+u)+64*f],a,8));L([[-39,193-387*f],[39,126-387*f]],white,7)}
if(k===2)each(5,i=>{let p=E(.18+i*.23,.28);at(X(i,5,102),0,u*.05,1,()=>{c.scale(1-p,1);card(0,0,0,1.31)});jet(X(i,5,102),0,.35+i*.23)})
if(k===3){let d=6*t-11*f;each(6,(i,w)=>card(181*C(w+d),92*S(w+d),w+d,.89));star(0,0,46+37*beat(.69),gold,d)}
if(k===4)each(16,(i,d)=>at(197*f*C(d),153*f*S(d),d+f,1,()=>path('M0 0L-27 -134L27 -134Z',i%2?gold:a,'#52224a')));
if(k!==2){D.forEach(j=>{let p=E(.36,.37);L([[-93,-93*j],[-93+186*p,(-93+186*p)*j]],white,7)});pulse(0,0,.69)}
}else{k=1;

let wave=(x,i)=>66+11*i+23*S(.015*x-u)+9*C(x*.033+u);
each(5,i=>trace(98,l=>[548*l-274,wave(548*l-274,i)],i%2?a:b));
if(k===0){moon(-126,-86,m);each(7,i=>house(X(i,7,64),32,.59+.19*S(i*8),.08+.14*i));treble(-227,51,m)}
if(k===1){D.forEach(j=>{swan(134*j,48+9*S(u),-j,.95*m);ripple(j*132,99,t)});treble(0,-44,1.27*m)}
if(k===2)each(19,i=>at(X(i,19,25),-63+21*S(i*.29-u)+16*beat(.13+i*.083),.08*C(i),m,()=>{path('M-12 -53H12V46H-12Z',gold,'#b7d9e2');if(i%7!==2&&i%7!==6)path('M5 -53H19V7H5Z',a)}));
if(k===3){moon(121,-97,m);ship(-215+395*t,62,.08*S(u*2),.83);each(5,i=>trace(81,l=>[-243+468*l,32-150*l+11*i+22*S(l*7+u)],gold,1))}
if(k===4){D.forEach(j=>swan(j*(222-148*m+72*exit),43+9*S(2*u+j),-j,1.13*m));heart(0,-81,.66*B(.55,1.26))}
each(10,i=>{let s=.09+.153*i,x=X(i,10,48),y=wave(x,i%4),p=A(s,.61);y+=62+26*Math.exp(-((x/85)**2));if(k===3)y=32-(x+243)/468*150+11*(i%5)+22*S((x+243)/468*7+u);else y-=k===4?171*S(P*p):k===2?93*S(P*p):45*S(P*p);y=Math.min(189,y);fade(k===3?E(s,.26):B(s,.63),()=>{noteMark(x,y,.28*S(u+i),.83);halo(x,y,32,gold)});ripple(x,wave(x,2),p)})

}c.restore()}
return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}}}})();
sources.winterEncore=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;

const n=Math.floor(v/5),a='#a2e2ff #a6d8ff #ffcd90 #81e4de #accaff #cbadff #b8e3ff #ffb382 #e6beff #ff7086'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
let k=v%5,white='#fff3db';
function dust(N=65){each(N,i=>fade(.46+.37*S(i+u*2),()=>star(291*C(i*31),170*S(i*23),1+i%4,i%3?a:gold,u)))}
function arc(x,y,w,h,d,col=a){trace(46,p=>[x+w*C(p*P+d),y+h*S(p*P+d)],col,2)}
function jet(x,y,s){each(21,i=>{let p=A(s+.007*i,.48);fade(S(P*p),()=>star(x+(i-10)*13*p,y-106*S(p*P)+37*p*S(i*8),6*(1-p),i%2?a:gold,i+p*4))})}
function lens(x,y,r,tilt){at(x,y,tilt,r,()=>{halo(0,0,176,a);each(9,i=>{let rr=232-13*i;fade(.45+.37*S(i+u),()=>oval(0,0,rr,43-i*2,i%3?a:gold))});oval(0,0,76,76,'#050515',true);O(0,0,76,white);O(0,0,82,a);each(4,i=>trace(70,l=>[246*l-123,-(93+i*3)*S(P*l)**3],i%2?b:a,1.6));trace(72,l=>[231*C(l*P),36*S(l*P)],white,3);each(5,i=>{let d=i*1.256+u*1.7;if(S(d)>0||Math.abs(C(d))>.39)star(202*C(d),36*S(d),9,gold,d)})})}
function treble(x,y,s){at(x,y,-.14,s,()=>{path('M0 62C-67 58 -37 -10 4 1C44 13 23 56 -4 39C14 43 23 10 2 9C-29 9 -33 53 0 54C61 54 -30 -72 9 -94C42 -44 -57 -29 -39 25C-52 -48 29 -56 9 -83C-18 -34 62 53 0 62Z',gold,gold);L([[3,57],[4,78]],gold,4);oval(-3,78,9,7,gold,true)})}
function swan(x,y,j,s){at(x,y,.06*S(u*2),s,()=>{c.scale(j,1);path('M-78 -24Q-29 -1 17 -12C56 -20 -11 -82 41 -100Q63 -104 67 -87Q37 -97 39 -71C90 22 -27 41 -78 -24Z',white,'#383e67');path('M63 -91L89 -80L57 -83Z',gold,gold);O(53,-92,2,gold);each(5,i=>at(0,0,.18*i+.18*S(u*2),1,()=>path('M14 -6Q-35 8 -72 -32Q-10 -24 14 -6Z',a)))})}

function pine(x,y,s){at(x,y,0,s,()=>{L([[0,0],[0,-84]],gold,3);each(3,i=>at(0,-14-20*i,0,1-.18*i,()=>{path('M-31 0L0 -46L31 0Z',a,'#132e40');L([[-21,-14],[0,-46],[21,-14]],white,3)}))})}
function frost(x,y,d,s){at(x,y,d,s,()=>{each(6,(i,w)=>at(0,0,w,1,()=>{L([[0,0],[0,-48]],white);each(3,j=>L([[-6-j*3,-42+8*j],[0,-35+8*j],[6+j*3,-42+8*j]],a))}));O(0,0,8,gold)})}
function flakes(N){each(N,i=>{let p=(i*.618+t*(.58+i%4*.09))%1;fade(S(P*p),()=>snow(263*C(i*7)+23*S(i+u),374*p-187,u+i,.12+.06*(i%4)))})}
function cottage(x,y,s){at(x,y,0,s,()=>{path('M19 -64V-114H34V-51Z',gold);path('M-57 0V-72L0 -114L57 -72V0Z',gold,'#38263a');L([[-69,-59],[0,-119],[69,-59]],white,7);path('M-11 0V-37Q0 -49 11 -37V0Z');O(6,-19,2,gold);D.forEach(j=>{let p=E(.36+(1+j)*.14,.18);halo(32*j,-39,44*p,gold);c.fillStyle=p>.2?gold:'#192436';c.fillRect(j*32-12,-54,24,29);L([[j*32,-54],[j*32,-25]],'#623729');L([[j*32-12,-40],[j*32+12,-40]],'#623729')});O(0,-75,10,gold);each(9,i=>{let p=(i/9+t*1.33)%1;fade((1-p)*.65,()=>O(27+32*p+9*S(9*p+u),-117-67*p,2+10*p,white))})})}
function moth(x,y,r,s){at(x,y,r,s,()=>{D.forEach(j=>{c.save();c.scale(j*(.18+.82*Math.abs(S(u*4.5))),1);path('M0 0C18 -59 99 -85 79 -27Q64 0 30 2C86 18 34 83 0 16Z',white,'#263868');each(3,i=>trace(19,l=>[7+61*l,-5-l*(17+11*i)-15*S(l*P)],i%2?gold:a,1.4));oval(34,25,11,16,b,false,-.53);star(57,-32,8,gold);L([[0,-9],[14,-34]],white);c.restore()});oval(0,1,5,21,gold,true)})}
function blossom(x,y,s,lean){at(x,y,lean,s,()=>{trace(34,l=>[8*S(l*4),97*l],b,4);leaf(4,80,-1,.83);leaf(4,60,.93,.65);each(5,(i,d)=>at(0,0,d,1,()=>{path('M0 0C-43 -40 -3 -54 0 -35C5 -53 39 -37 0 0Z',i%2?a:white,'#443660');L([[0,-4],[0,-29]],gold,1)}));star(0,0,14)})}
function column(x,y,s){at(x,y,0,s,()=>{path('M-25 0L-20 -131H20L25 0Z');each(5,i=>L([[X(i,5,8),-8],[X(i,5,7),-122]],gold));D.forEach(j=>O(j*25,-138,8));L([[-34,-150],[34,-150]],gold,7);L([[-33,0],[33,0]],gold,8)})}

const silver='#ecf7ff',dark='#141931',bronze='#a76a37';
function jewel(x,y,s,d=0,color=a){at(x,y,d,s,()=>{path('M0 -24L15 -4L0 24L-15 -4Z',color,'#433065');L([[-15,-4],[15,-4],[0,-13],[-15,-4],[0,8],[15,-4]],white,1.2);L([[0,-13],[0,8]],gold,1);star(-5,-7,4+2*S(3*u+x),silver)})}
function grad(x,y,w,h,c1,c2){let g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);c.fillStyle=g;c.fillRect(x,y,w,h)}
function sweep(x,y,r){fade(.76,()=>trace(39,l=>[x+r*C(3.44+l*1.04),y+r*S(3.44+l*1.04)],silver,4))}
function glint(x,y,s){let p=beat(s,.082);halo(x,y,1+43*p,gold);star(x,y,22*p,white,u)}
if(v<5){
let rad=[151,141,143,136,148][k],shake=.083*S(3*u)*(1-E(.72,.94)),base=rad*.79;
at(0,-18,shake,m,()=>{
if(k===3){at(0,0,0,1,()=>{path('M-134 115C-294 -54 -133 -186 12 -181C-170 -113 -176 43 -59 126Z',gold,'#795639');each(15,i=>star(-170*S(i*.126)-19,-160+16*i,5,white))})}
if(k===1){path('M-57 -111L-39 -152H39L57 -111Z',gold);O(0,-162,15,gold);D.forEach(j=>trace(39,p=>[j*(174-67*S(p*P)),127-246*p],gold,4))}
if(k===2)D.forEach(j=>gear(j*152,63,j*u*.43,.93));
if(k===4){each(9,i=>at(X(i,9,33),-120+.0017*X(i,9,33)**2,0,1,()=>path('M-17 0L0 -37L17 0Q0 22 -17 0Z',gold,i%2?'#6c2137':'#32213c')))}
c.save();c.beginPath();c.arc(0,0,rad,0,T);c.clip();grad(-160,-160,0.01,320,'#090c29',['#32698a','#6a477d','#5b7fa1','#4b498c','#8a4b60'][k]);c.fillRect(-165,-165,330,330);
if(k===0)each(62,i=>{let x=X(i,62,5);fade(.36,()=>L([[x,-159],[x,-84+24*S(i*.169+u)+8*S(i*.41)]],i%3?'#71fad4':'#b998ff',5))});
else moon(-54+27*S(u*.42),-84,.61);
each(7,i=>pine(X(i,7,47)+9*S(u),47+8*C(i),.81+.33*S(i*7)));
each(3,i=>trace(78,l=>[-167+334*l,57+24*i+7*S(l*7+u*.35+i)],silver,3));
if(k===2)each(3,i=>cottage(X(i,3,85),62+11*C(i*3),i===1?.82:.58));else cottage(0,65,.98);
if(k===4)each(4,i=>{let d=u+i*P/2;lantern(115*C(d),75+19*S(d),.18*S(u+i),.34+.11*S(d))});
each(73,i=>{let p=(i*.618+t*(.4+i%4*.19))%1,x=151*C(i*12)+S(8*p+i+u)*(11+62*(1-h)),y=329*p-164;fade(.37+.17*(i%4),()=>oval(x,y,1+i%3,1+i%3,white,true))});
let vgn=c.createRadialGradient(-19,-24,71,0,0,rad);vgn.addColorStop(0,'#96eaff00');vgn.addColorStop(.89,'#aedaff12');vgn.addColorStop(1,'#c5efff77');c.fillStyle=vgn;c.fillRect(-160,-160,320,320);c.restore();
O(0,0,rad,silver);O(0,0,rad+5,gold);sweep(0,0,rad-11);trace(28,p=>[(rad-12)*C(.16+p*.65),(rad-12)*S(.16+p*.65)],white,2);glint(-101,-103,.64);
at(0,base,0,1,()=>{path('M-96 0H96L130 43H-130Z',gold,'#232140');each(9,i=>{let x=X(i,9,24);if(k===2)gear(x,21,(i%2?1:-1)*u,.217);else if(k===0||k===1)jewel(x,21,.77);else star(x,22,8,gold,u)});L([[-135,46],[135,46]],gold,5);glint(-114+228*E(.71,.88),42,1.12)})
})}
else if(v<10){
let fly=d=>ease((d-.32)/1.28),f=d=>[-187+374*fly(d),-39-69*S(P*fly(d))];
if(k===4){moon(101,-92,.94*m);dust(37)}
if(k===3)flakes(23);
each(3,i=>{let x=X(i,3,158),s=.28+i*.36,p=E(s,.48),when=[.38,.585,1.14][i];at(x,57,.07*S(u+i)+.08*beat(when),1,()=>{
trace(27,l=>[9*S(P*l),79*l],b,3);leaf(6,58,.94,.64*p);leaf(7,72,-.89,.7*p);
each(5,(j,d)=>at(0,0,d+.15*S(u+i),p,()=>{path(k===2?'M0 0Q-43 -14 -19 -52Q0 -32 19 -52Q43 -14 0 0Z':'M0 0C-45 -43 -5 -63 0 -39C7 -66 41 -37 0 0Z',j%2?white:a,['#39496e','#733c66','#393a89','#235677','#504587'][k]);L([[0,0],[0,-34]],gold,1.3)}));star(0,0,14*p);if(k===3)frost(0,0,u,1-p)});glint(x,58,s+.34)});
if(k===0)D.forEach(j=>at(-187,9,1.47*j*E(.17,.38),1,()=>leaf(0,0,0,1.13)));
if(k===1||k===4)each(20,i=>{let [x,y]=f(sec-.026*i);fade((1-i/20)*h,()=>star(x,y+13*S(i+u),5,gold))});
let [x,y]=f(sec);at(x,y,.15*S(5*u),1.21*E(.02,.35),()=>{D.forEach(j=>{c.save();c.scale(j*(.25+.75*Math.abs(S(9*sec))),1);path('M1 0C9 -46 77 -83 74 -40Q71 -4 28 3C76 4 40 65 10 31Z',silver,['#283f65','#813960','#3d458b','#25627d','#5c3e83'][k]);each(4,i=>trace(24,l=>[4+58*l,-3-(21+9*i)*l+8*S(P*l)],i%2?gold:a,1.25));oval(26,20,10,15,gold,false,-.65);each(5,i=>star(34+i*7,-18-i*6,3,white));L([[0,-5],[12,-30]],gold);c.restore()});oval(0,3,4,22,gold,true)})}
else if(v<15){
let roof=E(.42,.91);
if(k===3)sun(-48-29*m,93*m);if(k===1)water(138);
at(0,107,0,m,()=>{path('M-222 0H222L239 27H-239Z',gold,dark);L([[-229,14],[229,14]],a,3)});
each(4,i=>{let x=X(i,4,102),s=.16+.2*i,p=E(s,.67);at(x,106,0,1,()=>{c.scale(1,p);path('M-27 0L-21 -163H21L27 0Z',gold,'#382d37');each(5,j=>L([[X(j,5,9),-9],[X(j,5,7),-157]],j%2?a:gold,2));each(3,j=>L([[-31+j*2,-164+6*j],[31-j*2,-164+6*j]],white,3));D.forEach(j=>O(j*25,-151,6))});
if(k===1&&i<3)trace(44,l=>[x+102*l,86-126*p*S(P*l)],gold,4);
if(k===2)at(x,0,0,1,()=>{let y=62*E(s+.44,.53);line([[-27,-61],[27,-61],[27,y],[0,y+18],[-27,y]],['#783844','#235466','#97542b','#623d65'][i],1,true);jewel(0,-6,.76*p)});
if(k===4)each(4,j=>L([[x-27,101-j*37*p],[x+27,101-j*37*p]],a));glint(x,-58,s+.59)});
at(0,-58,0,roof,()=>{path('M-230 0L0 -99L230 0Z',gold,'#332231');L([[-186,-9],[0,-87],[186,-9],[-186,-9]],a);if(k===4)jewel(0,-36,1.26);else if(k===0)crown(0,-31,.54);else star(0,-36,26);L([[-237,2],[237,2]],gold,6)});if(k===1)ship(201-415*t,136,.05,.56)}
else if(v<20){
let net=E(.14,.96),haul=E(1,.72),w=181-85*haul,top=-82-45*haul;
if(k===1)moon(186,-115,.8*m);if(k===4)water(117);
let point=(l,p)=>[l*w*(1+.14*S(P*p))+8*S(u*2+p*5)*p,top+net*(178*p+31*C(l*1.57))+9*S(l*4+u)*p];
each(7,i=>{let l=(i-3)/3;trace(40,p=>point(l,p),a,1.9);trace(40,b=>point(2*b-1,i/6),gold,1.6);let [x,y]=point(l,0);if(k===3)oval(x,y,9,12,'#b25252',true);star(x,y,9+5*beat(.16+i*.115),white,u);if(k===2)each(6,j=>L([point(l,j/6),point(l+(i===6?-1:1)/3,(j+1)/6)],b,1))});
D.forEach(j=>{let x=j*(101-46*haul)+13*S(3*u+j),y=j*32-34*haul+8*S(2*u+j);at(x,y,.13*S(3*u+j),1.33*m,()=>{c.scale(-1,1);fish(0,0,0,1.17);each(4,i=>trace(9,l=>[X(i,4,10)+4*S(l*P),19*l-10],silver,1));star(29,-5,4,white)});each(5,i=>{let p=(i*.2+t*1.5)%1;fade(1-p,()=>O(x-45+9*S(i+u),y-91*p,3+p*4,a))})});if(k===0||k===4)D.forEach(j=>ripple(j*116,117,A(1,.71)));if(k===3)D.forEach(j=>L([point(j,0),[0,-191]],gold))}
else if(v<25){
let write=E(.1,1),Y=x=>k===3?26*S(x*.014-u):k===4?-.19*x:0;
each(5,i=>trace(90,l=>{let x=-258+516*l*write;return[x,X(i,5,29)+Y(x)]},i===2?white:gold,2));
if(k===4)each(5,i=>fade(.24,()=>trace(90,l=>[-258+516*l*write,122+X(i,5,13)-29*l],b)));
if(k===2)D.forEach(j=>L([[-216,125],[218,125+j*24*h]],a));
each(7,i=>{let x=X(i,7,68),s=.3+i*.13,p=E(s,.4),q=A(.72+i*.07,.84-.046*i),lift=q<.67?72*S(q/.67*P):24*S((q-.67)/.33*P),y=[30,0,-30,0,30,-30,-60][i]+Y(x)-lift;
at(x,y,.12*S(q*T),p,()=>{oval(-6,0,17,11,i%2?a:gold,true,-.32);L([[9,0],[9,-57]],white,4);if(i%3!==1)path('M8 -60Q36 -48 27 -27Q23 -41 8 -43Z',a,a);if(k===1)oval(-6,0,7,4,dark,true,-.32)});if(k===1&&i%3===0&&i<6)L([[x+9,y-55],[x+76,y-78]],gold,6);glint(x-6,y,s+.21);if(k===4)fade(.42,()=>noteMark(x,132-i*3,.1,.6*p))});if(k===0)star(-258+516*write,-58,15*(1-exit),white,u)}
else if(v<30){
let p=E(.16,1.04),w=191*m;at(0,37,.04*S(u),m,()=>{
let top=[[-178,51],[-211,-81*p],[-111,-17],[-71,-146*p],[0,-49*p],[71,-146*p],[111,-17],[211,-81*p],[178,51]];
let pts=top.concat(Array.from({length:50},(_,i)=>[178*C(i*P/49),51+37*S(i*P/49)]));line(pts,'#2c2446',1,true);L(top,gold,5);L(top.map(([x,y])=>[x*.93,y*.86+9]),a,2);oval(0,52,178,39,gold);arc(0,39,177,35,0,white);
each(5,i=>{let x=X(i,5,70),y=(i%2?-65:-7)*p,s=.29+i*.16;let q=E(s,.28);jewel(x,y-(k===0?167*(1-q):0),1.18*q,0,k===1?'#65bcff':a);glint(x,y,s+.27);if(k===3)frost(x,y+39,u*.14,.32*q)});
D.forEach(j=>{each(3,i=>{let x=j*[209,71,0][i],y=-[81,146,49][i]*p;star(x,y,11+8*beat(1.1+i*.14),white);if(k===4)jewel(x,y-9,.65*p)});trace(39,l=>[j*168*l,43-35*S(P*l)],gold,2)});
each(19,i=>{let x=X(i,19,18),y=51+37*Math.sqrt(1-(x/178)**2);oval(x,y-7,4,4,white,true);if(k===2){let len=18+13*C(i*1.04);L([[x,y],[x+4*S(i+u),y+len]],gold,1);jewel(x+4*S(i+u),y+len,.38)}})
});if(k===3)flakes(27)}
else if(v<35){
let pos=i=>X(i,3,158),a1=[.54, .94,1.34],stepper=sec<.54?-158:sec<.94?-158+158*E(.57,.33):158*E(.97,.33);
each(3,i=>{let d=a1[i],s=E(d,.17),x=pos(i),y=42+10*beat(d,.06);at(x,y,.04*S(i+u)*(1-s),E(.03+.11*i,.31),()=>{
path('M-63 -87H63V87H-63Z',gold,'#251b32');L([[-53,66],[-53,-76],[53,-76],[53,66]],a);each(3,j=>L([[-37,47+9*j],[37-9*j,47+9*j]],white,1.4));at(0,-12,0,s,()=>{O(0,0,37);O(0,0,31,gold);jewel(0,0,.89);if(k===2)each(15,(j,w)=>star(39*C(w),39*S(w),3));if(k===3)D.forEach(j=>path('M0 28L'+j*14+' 55L'+j*25+' 24Z',a))})});if(k===1)jet(x,y-12,d);else pulse(x,y-12,d)});
let hit=a1.reduce((r,d)=>r+B(d-.158,.316),0);at(stepper,-71+hit*95-183*exit,.12*S(u*3)*(1-hit),1,()=>{path('M-46 0H46V-23H18L12 -43C69 -113 -69 -113 -12 -43L-18 -23H-46Z',gold,k===4?'#702734':'#293749');L([[-46,-9],[46,-9]],a,4);O(0,-65,12,gold)});if(k===0)trace(49,p=>[-183+p*365,-106-27*S(p*P)],a,1)}
else if(v<40){
let p=E(.6,.86),close=E(1.4,.44),x=-207+414*p;at(0,0,0,m*(1-close),()=>{
path('M-219 -118H219V73H39L-39 139V73H-219Z',gold,k===1?'#163a3d':'#2c243a');L([[-206,52],[-206,-105],[206,-105],[206,52]],a,1.3);
each(3,i=>{let y=-67+45*i,end=161-31*i;each(4,j=>{let l=-168+(end+168)*j/4,r=l+(end+168)/4-8;if(r>x)L([[Math.max(x,l),y],[r,y]],i===1?a:white,6)})});
if(k===2)fade(1-p,()=>path('M168 -117L218 -67H168Z',a));if(k===3)D.forEach(j=>arc(256*j,-19,28,68,j>0?-1.57:1.57,a));
at(x,-18,-.17,1,()=>{path('M-29 -89H29V89H-29Z',gold,k===1?'#95684f':'#723938');L([[-28,42],[28,42]],white,5);each(4,i=>L([[-15,-61+i*9],[15,-61+i*9]],a,1))});
if(k===1||k===4)each(43,i=>{let q=(i*.618+t*4)%1;fade(S(P*q)*S(P*p),()=>oval(x-22-q*83,121*q*q-86+69*S(i),2,2,silver,true))})
});if(k===4)pulse(0,0,1.56)}
else if(v<45){
dust(55);let moonY=10-115*E(.08,.87);if(k===2)each(3,i=>fade(.55,()=>oval(0,-81,174+i*13,47+i*6,gold,false,i*.52+u*.18)));
if(k===4)D.forEach(j=>lantern(j*192,57-132*m+18*S(u+j),.14*S(u),.82*m));
halo(0,moonY,124,gold);moon(0,moonY,1.32*m);
function sheet(j,angle,front,index){let jSide=j;c.save();c.translate(0,127);c.scale(j,1);let co=C(angle),si=S(angle),width=191,fold=(x,y)=>[co*x+si*16*S(x/191*P),y-17*S(x/191*P)-si*93*x/191+7*x/191];
let outline=[];each(27,i=>outline.push(fold(191*i/26,-116)));each(27,i=>outline.push(fold(191-191*i/26,0)));outline.push(outline[0]);line(outline,front?'#473751':'#241f36',1,true);L(outline,front?white:gold,2);
if(Math.abs(co)>.032)each(7,i=>{let words=['The moon rose over the quiet lake.','Beyond the reeds a lantern shone.','A silver road ran out to sea.','At dusk the little boat set out.','The stars bent low above the sail.','One by one the hills grew still.','And dawn found them far from home.'];let str=words[(i+index)%7];c.fillStyle=i?white:gold;c.font='italic 10px Georgia';for(let j=0;j<str.length;j++){let x=14+157*(co*jSide<0?1-j/str.length:j/str.length);let [xx,yy]=fold(x,-95+i*13);c.save();c.translate(xx,yy);c.scale(co*jSide,1);c.fillText(str[j],0,0);c.restore()}});c.restore()}
each(4,i=>{let p=E(.17+i*.34,.34);if(k===3)star(-159+308*p,51-i*14,8*B(.17+i*.34,.34))});
D.forEach(j=>{each(3,i=>trace(35,l=>[j*l*197,143-i*5-14*S(l*P)],gold,2));sheet(j,0,false,j+2)});
each(k===1?3:4,i=>{let p=A(.12+i*(k===1?.48:.36),k===1?.58:.49);if(p>0&&p<1)sheet(1,(.5-.5*C(p*P))*P,true,i)});
if(k===0)D.forEach(j=>star(182*j,23,9,white));if(k===3)plume(152-268*t,17+12*S(u*3),.72,1.12)}
else{
let f=E(.64,.72),ang=[-.65,.08,.61,-.3,-.99][k];at(0,0,ang,m,()=>{
D.forEach(j=>at(0,j*(54*f+134*exit),j*.24*f,1,()=>{c.save();c.beginPath();c.rect(-240,j>0?0:-240,480,240);c.clip();
O(0,0,129,a);O(0,0,119,gold);each(12,(i,d)=>{star(109*C(d),109*S(d),i%3?4:9,white,d);if(k===1)oval(0,0,101,36,b,false,d*.5+u*.33)});
let points=[];each(7,i=>points.push([94*C(i*P/3),94*S(i*P/3)]));L(points,white,3);D.forEach(l=>L([[0,l*91],[-83,-l*44],[83,-l*44],[0,l*91]],a,2));if(k===4)ring(154,36);if(k===2)each(7,i=>L([[0,0],[128*C(i*2),128*S(i*2)]],gold,1));c.restore();L([[-129,0],[129,0]],white,2)}));
each(k===3?2:1,i=>{let q=A(.29+i*.15,.71),j=i?-1:1;fade(1-E(1.03,.21),()=>{let x=j*(538*q-269);L([[x-156*j,0],[x,0]],a,6);at(x,0,j*1.57,1.07,()=>{path('M0 -102L-12 2H12Z',silver,'#adc7ea');L([[-32,1],[32,1]],gold,6);L([[0,4],[0,51]],a,7);jewel(0,56,.42)})})})
});burst(0,0,A(.65,.59),gold,27,212);if(k===2)jet(0,0,.64)
}c.restore()} 
const clips={};
return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}}}})();
sources.fiveScenes=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
const clips={};function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;

const n=v,a='#8bd6d0 #79e7ff #ffbe86 #ccb6ff #b596ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
function nucleus(x,y,r){at(x,y,u*.66,r,()=>{halo(0,0,80,iceBlue);each(7,(i,d)=>{let R=i?16:0;oval(R*C(d),R*S(d),8,8,i%2?gold:a,true)})})}
const iceBlue='#cefbff'
function charge(f,s,k){let [x,y]=f(sec);tail(f,.27,k);halo(x,y,37,k);oval(x,y,7,7,iceBlue,true);pulse(x,y,s,k)}
function orbit(x,y,angle,rx,ry,phase,col){at(x,y,angle,1,()=>{oval(0,0,rx,ry,col);charge(d=>[rx*C(d*6+phase),ry*S(d*6+phase)],.94,col)})}
function catchNet(x,y,r,z){at(x,y,r,z,()=>{L([[0,55],[0,273]],gold,7);c.save();c.beginPath();c.ellipse(0,0,110,64,0,0,T);c.clip();fade(.6,()=>D.forEach(d=>each(14,i=>L([[X(i,14,23)-70*d,-70],[X(i,14,23)+70*d,70]],gold,1.25))));c.restore();oval(0,0,110,64,gold);oval(0,0,115,68,gold)})}
function swim(x,y,r,z,j=1){at(x,y,r,z,()=>{c.scale(j,1);fish(0,0,0,1);each(3,i=>{let p=(i/3+t*3)%1;fade(1-p,()=>O(-52-p*39,12*C(5*p+i),2+p*2,a))})})}
const U=sec,pk=(s,d=.5)=>E(s,d)+.14*B(s,d),pair=f=>D.forEach(f),dust=(n=22)=>each(n,i=>{let p=(t+i*.613)%1;fade(S(P*p),()=>star(274*C(i*31)+32*t,166*S(i*54)-32*p,2+i%4,i%2?gold:a,u))})
function streak(f,k=a,r=7){tail(f,.22,k);let [x,y]=f(U);halo(x,y,4*r,k);oval(x,y,r,r,k,true)}
function glass(x,y,r,s,inside){at(x,y,r,s,()=>{O(0,-16,139,gold);c.save();c.beginPath();c.arc(0,-16,137,0,T);c.clip();inside();each(43,i=>oval(135*S(i*71+u*.38),(i*61+291*t)%278-155,1+i%3,1+i%3,iceBlue,true));c.restore();path('M-78 99H78L109 140H-109Z',gold);L([[-94,127],[94,127]],gold,4);trace(16,p=>[124*C(3.4+p*.8),-16+124*S(3.4+p*.8)],iceBlue,4)})}
function paper(x,y,r,s,f=1,n=7){at(x,y,r,s,()=>{c.scale(f,1);path('M-53 -72Q0 -81 53 -66V72Q0 59 -53 72Z',gold,'#25213c');each(n,i=>trace(48,p=>[-41+p*(i===n-1?56:80),-48+i*14+2*S(p*51+i)+1.4*C(p*89+i)],iceBlue,1.4))})}
function novel(y,s){at(0,y,0,s,()=>{pair(d=>paper(53*d,0,d*.04,1,d));each(3,i=>{let p=A(.11+.43*i,.64);if(p>0&&p<1)paper(53*C(P*p),-41*S(P*p),-.25*S(T*p),1,C(P*p))})})}
function diamond(x,y,r,s){at(x,y,r,s,()=>{path('M0 -46L26 -9L0 45L-26 -9Z');L([[-26,-9],[0,-19],[26,-9],[0,12],[-26,-9]],gold);L([[0,-46],[0,45]],gold)})}
function blade(x,y,r,s){at(x,y,r,s,()=>{path('M-62 -12H87L133 0L87 12H-62Z');L([[-60,0],[115,0]],gold);L([[-66,-38],[-66,38]],gold,7);L([[-71,0],[-124,0]],a,11);diamond(-126,0,P/2,.32)})}
function portal(x,y,p){at(x,y,0,p,()=>{halo(0,0,138,a);oval(0,0,49,114,'#090b18',true);each(4,i=>oval(0,0,48+i*6,114+i*6,i%2?gold:a,false,.09*S(u*2+i)));each(10,(i,d)=>star(59*C(d+u),123*S(d+u),5,gold,u))})}
const W='#fff4d8',dark='#10172a',roseRed='#fe8793',cy='#92eeff',lime='#adf0b4',ease2=p=>.5-.5*C(clamp(p)*P),go=(s,d)=>ease2(A(s,d)),fall=(s,d)=>A(s,d)**2,up=(s,d)=>B(s,d),tween=(s,d,f)=>{let p=A(s,d);if(p>0&&p<1)f(p,S(P*p))},mirror=(d,f)=>{c.save();c.scale(d,1);f();c.restore()}, squash=(x,y,r,size,f,k)=>at(x,y,r,size,()=>{c.scale(1+k,1/(1+k));f()})
function shell(x,y,r,size,k=a){at(x,y,r,size,()=>{path('M-53 7Q-45 -30 0 -32Q46 -30 53 7Q16 26 -53 7Z',gold,'#433043');trace(32,p=>[88*p-44,5-28*S(P*p)],k);each(9,i=>{let d=(i+.5)*P/9;L([[45*C(d),4-27*S(d)],[51*C(d),5-36*S(d)]],gold,3)});L([[-17,2],[-3,-1],[8,0]],k,1.5)})}
function steam(x,y,l){each(3,i=>{let p=(t*2+i*.33)%1;fade(l*S(p*P),()=>trace(16,q=>[x+(i-1)*31+9*S(7*q+u*3+i),y-49*p-55*q],W,1.6))})}
function dish(x,y,r,s){at(x,y,r,s,()=>{path('M-151 0Q-121 64 0 62Q121 64 151 0Z',a,'#182838');oval(0,0,151,22,gold);trace(36,p=>[258*p-129,14+31*S(P*p)],a,3)})}
function puff(x,y,s,k=a){let p=A(s,.44);if(!p||p>=1)return;fade(1-p,()=>{halo(x,y,82,k);each(12,(i,d)=>{let r=(68+i%4*17)*ease(p);oval(x+r*C(d),y+.66*r*S(d),11-8*p,2.4,i%2?k:W,true,d)})})}
function marble(x,y,r,k=a){halo(x,y,1.78*r,k);oval(x,y,r,r,dark,true);O(x,y,r,k);trace(9,l=>[x+r*.74*C(3.54+l*.93),y+r*.74*S(3.54+l*.93)],W,2.4);oval(x+r*.39,y+r*.36,.15*r,.15*r,k,true)}
function zig(x,y,X1,Y1,p){trace(18,l=>[x+(X1-x)*l+S(l*P)*12*C(l*74+Math.floor(U*27)),y+(Y1-y)*l+S(l*P)*18*S(91*l+Math.floor(U*21))],p,2.5)}
function pine(x,y,s){at(x,y,0,s,()=>{L([[0,0],[0,-68]],gold,4);each(3,i=>at(0,-15-19*i,0,1-i*.19,()=>{path('M-31 0L0 -56L31 0L0 -11Z',a,'#152838');L([[-19,-20],[0,-55],[19,-20]],W,3)}))})}
function cottage(x,y,s){at(x,y,0,s,()=>{path('M-47 0V-62L0 -103L47 -62V0Z',gold);L([[-56,-54],[0,-104],[56,-54]],W,6);pair(d=>{halo(24*d,-32,24,gold);L([[24*d,-23],[24*d,-43]],gold,14)});steam(31,-84,.73)})}
function trout(x,y,r,z,d,phase){at(x,y,r,z,()=>mirror(d,()=>{let f=S(phase+7*u);at(-54,0,.55*f,1,()=>path('M0 -3Q-34 -33 -52 -32Q-33 0 -52 33Q-21 23 0 5Z',gold));path('M-42 -13L-13 -48L27 -21Z',gold);path('M-63 0Q-12 -59 72 -6L60 3L72 6Q9 57 -63 0Z',a,'#162f40');O(42,-10,7,gold);oval(44,-10,3,3,W,true);at(-7,2,.56*f,1,()=>path('M0 0L-29 22Q-36 -2 0 0Z',gold));trace(12,p=>[24-9*S(P*p),41*p-21],a);each(4,i=>O(i*11-34,-9+i%2*4,2.4,gold))}))}
function talk(x,y,r,z){at(x,y,r,z,()=>{path('M-79 -47Q-79 -62 -60 -62H60Q79 -62 79 -47V26Q79 42 56 42H-13L-41 70L-35 42H-65Q-79 42 -79 25Z',a);each(3,i=>oval(X(i,3,34),-8-12*beat(.4+i*.22),8,8,gold,true))})}
function ward(x,y,r,s){at(x,y,r,s,()=>{O(0,0,108);each(6,(i,d)=>at(0,0,d,1,()=>{path('M0 -97L31 -46L0 -13L-31 -46Z',i%2?gold:a);O(0,-63,8)}));star(0,0,19,W)})}
function fracture(x,y,s){each(13,(i,d)=>{let p=E(s+i*.009,.71);fade(1-p*p,()=>diamond(x+209*p*C(d),y+154*p*S(d)+44*p*p,5*p+i,.64*p))});puff(x,y,s,roseRed)}

let pal=['#9ae883','#ffe275','#82e9ff','#c1a3ff','#ff887a'],K=v%5;
if(v===0){
at(0,0,0,1.63,()=>{
let tug=go(.36,.38),snap=go(.74,.45),swing=go(1.12,.61),strain=tug-snap,lean=.21*strain-.44*snap+.13*go(1.32,.44),hip=-73-12*snap,hy=-6+6*strain
L([[-166,24],[-32,24],[-32,32],[-166,32]],gold,2.3)
each(6,i=>L([[-157+i*23,24],[-157+i*23,32]],gold))
for(let x of [-148,-53]){L([[x,32],[x,98],[x+7,98],[x+7,32]],gold);L([[x,39],[x+7,51]],gold)}
L([[hip-7,hy],[-89,9],[-88,23],[-78,23]],gold,3);L([[hip+7,hy],[-51+6*strain,6],[-58,22],[-46,22]],gold,3)
let hand=35-7*snap,H=-29+10*strain-8*snap,X=hip+hand*C(lean)-H*S(lean),Y=hy+hand*S(lean)+H*C(lean)
at(hip,hy,lean,1,()=>{
path('M-9 -35H10L15 1H-14Z',a);L([[-5,-34],[-4,0]],gold);at(0,-48,-.5*lean,1,()=>{oval(0,0,12,13,gold);L([[-17,-8],[18,-8]],gold,3);path('M-10 -9L-7 -17L7 -18L12 -9Z',gold);oval(7,0,1.6,2,W,true)})
L([[6,-29],[19,-14],[hand,H]],a,4);L([[-8,-28],[3,-10],[hand-6,H+8]],gold,2);O(hand-5,H+7,5);L([[hand-5,H+7],[hand-5+5*C(u*6),H+7+5*S(u*6)]],gold)})
let tx=106+23*strain-68*snap+8*B(1.14,.34),ty=-63+47*strain-48*snap-10*B(1.14,.38)
trace(50,p=>[X+(tx-X)*p+19*S(p*P)*snap,Y+(ty-Y)*p-(27+24*strain)*S(P*p)],gold,2.5)
let hx=112+17*strain-58*snap-65*swing+10*S(5*u)*snap,yy=77+7*beat(.51)-155*go(.79,.61)+26*go(1.42,.38)
trace(29,p=>[tx+(hx-tx)*p+11*S(p*P)*(1-tug),ty+(yy-ty)*p],iceBlue,1.2)
let R=-1.59+.31*S(u*5)*snap-.49*swing,sc=.49+.13*snap
c.save();c.beginPath();c.rect(-192,-170,384,268);c.clip();trout(hx-69*sc*C(R),yy-69*sc*S(R),R,sc,1,0);c.restore()
each(3,i=>trace(60,p=>[354*p-177,80+i*12+3*S(p*18-u*2+i)],a,1.3))
each(3,i=>{let p=A(.44+i*.24,.61);fade(1-p,()=>oval(116,81,9+53*p,3+7*p,a))});spray(112,79,.91,iceBlue,.63);each(6,i=>tween(1.1+i*.055,.44,(p,l)=>oval(hx+13*C(i),yy+60+89*p*p,1.7,3*l,a,true)))
})
}else if(v===1){
let kick=beat(.94,.082),p=go(.14,.8),q=E(.94,.43)
each(3,(i,d)=>{let s=.34+i*.24,k=[a,gold,'#e1c3ff'][i],r=211-140*p+90*q+29*beat(s),y=67-51*p+24*q
at(0,0,(i-1)*(.47+.66*q)+.34*S(u),1,()=>{
let f=h=>{let w=5*h+d+3*clamp((h-.57)/.42);return[r*C(w),y*S(w)]}
fade(.64,()=>oval(0,0,r,y,k));streak(f,k,8);tween(s-.27,.27,(l,h)=>{let [x,y]=f(U);let x1=x+(1-l)*201*C(d),y1=y+(1-l)*201*S(d);comet(x1,y1,d+P,.69)});let [x,y1]=f(s);pulse(x,y1,s,k)
})})
nucleus(0,0,m*(1.4-.62*B(.43,.51)+1.23*kick))
fade(1-q,()=>halo(0,0,18+54*p,gold))
each(2,i=>tween(.94+i*.11,.65,(l,h)=>fade(1-l,()=>oval(0,0,279*ease(l),172*ease(l),i?a:gold))))
spark(0,0,.94,iceBlue)
}else if(v===2){
let p=go(.23,.52),z=go(1.08,.57)
at(0,-24-42*B(.91,.7)+76*z,.15*S(u)*p,1.65*m*(1-.42*z),()=>{
fade(1-p,()=>{oval(0,0,82,56,gold);each(7,(i,d)=>oval(21*C(d),12*S(d),10,8,i%2?gold:a,true))})
c.save();c.scale(1,C(P*p));path('M-82 0C-78 74 78 74 82 0Q0 13 -82 0Z',gold,'#332338');c.restore()
trace(41,r=>[164*r-82,-56*S(P*r)],a,2)
each(13,i=>{let d=i*P/12,s=.61+i*.034;at(80*C(d),-55*S(d),P/2-d,pk(s,.13),()=>{oval(0,0,7,9,gold);L([[0,-5],[0,6]],a,1)});halo(80*C(d),-55*S(d),16*beat(s,.044)+.1,gold)})
})
pair(d=>each(2,i=>{let s=1.03+i*.14,p=go(s,.58);fade(p*4,()=>shell(d*(121+103*i)*p,51-132*B(s,.58),d*T*p,.95,i?a:gold));puff(d*(121+103*i),61,s+.56,gold)}))
dish(0,95+186*(1-E(1,.44)),0,1.78);steam(0,12,E(1.41,.42))
}else if(v===3){
let p=go(.36,.75)*(1-go(1.46,.37)),q=go(1.63,.35)
at(0,76,0,1.49*m,()=>{
pair(d=>{let f=go(.02,.42)*(1-q*.87);paper(53*d*f,-56*(1-f),d*.055,1,d*f)})
each(3,i=>{let l=A(.17+.41*i,.59);if(l>0&&l<1){let w=C(P*l);at(0,0,0,1,()=>{c.transform(1,-.68*S(P*l),0,1,0,0);paper(53*w,0,0,1,w)})}})
})
fade(p,()=>{moon(120-211*p,-87-42*B(.51,1.05),.91*p);each(15,i=>star(219*C(i*36),-88+65*S(i*7),2+2*beat(.49+i*.062),gold,u))})
at(0,1,0,1,()=>{c.scale(1,p*(1-q));path('M-122 0L-21 -130L17 -78L54 -104L141 0Z',iceBlue,'#1d2341');L([[-51,-91],[-23,-103],[-9,-85],[2,-99]],gold);L([[17,-78],[-41,0]],a);pair(d=>pine(d*139,8,.92))})
each(3,i=>{let l=A(.71+i*.16,.67);fade(S(P*l),()=>at(-156+296*l,-25-113*l+25*i,.17,.79,()=>{pair(d=>{let y=-42+32*S(3*u+i);path('M0 0L'+d*58+' '+y+'L'+d*28+' 11Z',gold)});path('M-40 -8L0 3L22 -18L36 -10L22 -11L7 13Z',iceBlue)}))})
}else{
let p=go(.13,.83),q=go(.97,.55)
each(6,(i,d)=>{let s=.27+i*.129,h=go(s,.51),e=d+.42*u;at((254-170*h)*C(e),(158-74*h)*S(e),e,1,()=>{let w=1-go(1.04,.48);c.scale(w,w);path('M-84 0L0 -49L0 49Z',i%2?gold:a,'#27193a');L([[-56,0],[-11,-26],[-11,26],[-56,0]],i%2?a:gold);star(-24,0,6,W,u)});pulse(92*C(e),92*S(e),s+.41)})
at(0,0,-.33,1,()=>{let r=14+78*q;halo(0,0,r*1.76,a);oval(0,0,r,r,'#06030f',true);O(0,0,r,gold)
each(5,i=>{let d=i*1.25+u*2;fade(q,()=>trace(41,l=>[(232-i*19)*C(d-l*1.97),34*S(d-l*1.97)],i%2?a:gold,2))})
fade(q,()=>oval(0,-25,63,42,'#06030f',true))})
fade(beat(1.21,.12),()=>star(0,0,53,W));spark(0,0,1.21,gold)
}
c.restore()}

function sound(a,out,v,start){ function note(t,f,end,d,amp,type='sine'){
 const g=a.createGain(),s=type==='air'?a.createBufferSource():a.createOscillator(),b=start+t;
 let p;
 if(type==='air'){let h=a.createBiquadFilter();h.type='bandpass';h.Q.value=.8;s.buffer=a.createBuffer(1,Math.ceil(d*a.sampleRate),a.sampleRate);let data=s.buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;s.connect(h);h.connect(g);p=h.frequency}
 else{s.type=type;s.connect(g);p=s.frequency}
 p.setValueAtTime(f,b);p.exponentialRampToValueAtTime(end,b+d);
 g.gain.setValueAtTime(0,b);g.gain.linearRampToValueAtTime(amp,b+(type==='air'?d*.35:.006));g.gain.exponentialRampToValueAtTime(.0001,b+d);g.connect(out);s.start(b);s.stop(b+d)}
 const chirp=(t,f)=>{note(t,f,f*1.65,.105,.095);note(t+.084,f*1.53,f*.86,.115,.076)};
 const hit=(t,f)=>{note(t,f,f*.34,.096,.26,'triangle');note(t,3800,640,.083,.28,'air');note(t+.02,f*1.6,f*1.52,.19,.084)};






if(v===1){let src=a.createBufferSource();src.buffer=clips['22'];src.connect(out);src.start(start);return}
if(!v){note(.19,180,380,.78,.18,'air');note(.48,239,719,.56,.05,'triangle');for(let j=0;j<8;j++)hit(.55+j*.046,310+j*25)}
if(v===4)note(.1,133,36,1.78,.17,'triangle')
const score=['r120a490k730a920g1230m1490','k0','r170k630/40/12w1070k1610k1750','r140r550r960m730/194/5','b50m680/129/6h1210w1250'][v];
for(let [,id,ms,dt,N] of score.matchAll(/([a-z])(\d+)(?:\/(\d+)\/(\d+))?/g))for(let i=0;i<+(N||1);i++){
let t=(+ms+i*(+dt||0))/1000,f=220*2**(([0,2,4,7,9,12,14,16,19,21,24,19][i]+[0,3,5,7,2][v%5])/12),d=Math.min(.55,1.985-t),vol=.145/Math.sqrt(1+i*.14);
switch(id){
case 'g':case 'm':for(let j of [1,2,3.01,4.23])note(t,f*j*(id==='g'?2:1),f*j*(id==='g'?2:1),d/j**.35,vol/j);break
case 'k':hit(t,157+i*21);break
case 'h':hit(t,239+v);note(t,161,42,Math.min(.31,d),.25);break
case 'w':note(t,290,2900,d,.45,'air');break
case 'b':note(t,99,41,d,.16,'triangle');note(t,430,116,d,.42,'air');break
case 'a':note(t,2400,228,Math.min(.39,d),.36,'air');for(let j=0;j<4;j++)note(t+j*.026,381+j*118,818+j*132,.077,.055);break
case 'r':for(let j=0;j<7;j++)note(t+j*.045,880+510*j,1060,.09,.19,'air');break
case 'c':note(t,495,958,.135,.13,'triangle');note(t+.113,950,422,.25,.11,'triangle');break
case 's':note(t,750,3333,.135,.24,'air');note(t,622,1310,.104,.062);break
case 'p':note(t,2.2*f,f,.154,vol);note(t,f,f*.99,.21,vol*.58,'triangle')
}}}

return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}},sound}})();
sources.motionFive=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
const clips={};function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;

const n=v,a='#8bd6d0 #79e7ff #ffbe86 #ccb6ff #b596ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
c.shadowColor=a;
const L=(p,k=a,w=2)=>line(p,k,w),O=(x,y,r,k=a)=>oval(x,y,r,r,k),each=(N,f)=>{for(let i=0;i<N;i++)f(i,i*T/N)},at=local;
function path(s,k=a,fill='#111328'){let P=new Path2D(s);if(fill){c.fillStyle=fill;c.fill(P)}c.strokeStyle=k;c.lineWidth=2;c.stroke(P)}
function star(x,y,r,k=gold,d=0){at(x,y,d,r/12,()=>path('M0 -14 Q1 -1 11 0 Q1 1 0 14 Q-1 1 -11 0 Q-1 -1 0 -14Z',k,k))}
const ink='#12172b',iv='#fff2cd',teal='#80edcf',pink='#ff96aa',sky='#94dbff',pi=Math.PI, E=(s,d)=>ease((t-s)/d),B=(s,d)=>clamp((t-s)/d),smooth=(s,d)=>(1-C(pi*B(s,d)))/2,thin=(d,k=a)=>path(d,k,null),dot=(x,y,r,k=iv)=>oval(x,y,r,r,k,true),dim=(alpha,f)=>{c.save();c.globalAlpha*=clamp(alpha);f();c.restore()},curve=(fn,N,k,w=2)=>L(Array.from({length:N+1},(_,i)=>fn(i/N)),k,w)
c.shadowBlur=5
if(v===0){
// yarn
const spring=smooth(.26,.34),land=S(spring*pi),dip=17*S(pi*B(.1,.17))+12*S(pi*B(.60,.11)),x=-145+230*spring,Y=44-117*land+dip,ball=161+245*B(.6,.42)**1.65
curve(f=>[-290+580*f,117+2*S(f*28)],60,gold,1)
thin('M-248 117Q-290 85 -229 88C-133 90 -169 154 -106 125S14 83 28 119S96 151 '+ball+' 113',pink)
at(ball,81-36*Math.abs(S(B(.6,.4)*T)),B(.6,.4)*7,1,()=>{oval(0,0,36,36,'#632942',true);O(0,0,36,pink);c.clip();each(8,i=>thin('M-42 '+(i*8-43)+'q42 32 84 6',pink));each(5,i=>thin('M'+(-36+i*8)+' 46q36 -25 23 -79',gold))})
at(x,Y,-.16*S(spring*T),1,()=>{
let end=-142+23*S(u*2)
let d='M-50 20 C-124 33 -94 '+(-84+50*land)+' '+end+' '+(-53+65*land)+' q-25 21 0 29'
c.lineWidth=16;c.strokeStyle=gold;c.stroke(new Path2D(d));c.lineWidth=11;c.strokeStyle='#633c34';c.stroke(new Path2D(d))
let foot=61-dip
for(let b of [-1,1]){let X=b<0?-55-36*land:55+47*land+6*spring
L([[b*38,14],[b*36,35],[X,foot-29*land]],gold,19);oval(X,foot-29*land,16,9,iv,true)}
path('M-72 24C-87 -48 49 -47 60 0Q79 57 -32 46Q-64 44 -72 24Z',gold,'#67402e')
each(3,i=>thin('M'+(-51+i*16)+' -15l9 23',gold))
at(44,-30+6*S(u),.13*C(u),1,()=>{
path('M-48 -47L-17 -28Q0 -33 17 -28L47 -47L43 -3Q61 46 0 46Q-60 46 -44 -5Z',gold,'#75452e')
for(let b of [-1,1]){dot(b*20,4,9,iv);dot(b*20+3,4,6,ink);dot(b*20+5,1,2);each(2,i=>L([[b*20,21],[b*63,14+17*i]],iv,1.5))}
path('M-6 15H6L0 20Z',pink,pink);thin('M-12 23Q-5 30 0 20Q6 30 12 23',iv);thin('M-13 44Q6 52 29 39',pink);dot(10,51,6,gold)
})})
burst(133,85,(t-.6)*4,gold,13,75)
}
if(v===1){
// shallows
let hop=S(pi*B(.25,.47)),lean=-.31*S(T*B(.25,.47)),X=-173+336*smooth(.06,.85),Y=42+9*S(u*3)-58*hop
dim(.68,()=>{oval(198,-81,57,57,gold);each(7,i=>L([[140+i*5,-54+i*5],[252-i*5,-54+i*5]],gold,1));each(12,i=>star(i*47-277,-144+41*S(i*31),2+2*S(u+i),iv))})
function sea(h,k,amp){let fn=f=>[f*660-330,h-(h===137?0:(h===84?38:47))*hop*Math.exp(-(((f*660-330-X)/155)**2))+amp*S(f*23+u*2)+6*C(f*44+u*3)]
curve(fn,120,k,3);each(11,i=>{let f=(i+.4)/11;curve(l=>{let [x,y]=fn(f+.04*l);return [x,y+11]},9,k,1)})}
sea(44,sky,12)
at(X,Y,lean,.96,()=>{
path('M-123 -5Q0 15 136 -17L95 27Q-66 60 -101 27Z',gold,'#332536')
thin('M-105 12Q0 34 116 3',iv)
each(7,i=>dot(i*26-78,24-6*(i/5)**2,3,gold))
L([[0,5],[0,-163]],gold,5)
path('M-9 -140Q-56 -59 -113 -22Q-59 -37 -9 -12Z',teal,'#194450')
path('M10 -133Q90 -91 101 -31Q47 -42 10 -18Z',iv,'#714339')
each(3,i=>thin('M11 '+(-112+i*26)+'Q42 '+(-97+i*19)+' '+(53+19*i)+' '+(-60+i*13),gold))
path('M0 -161Q-26 '+(-175+6*S(u*5))+' -62 -150L-35 -145L-46 -132L0 -144Z',pink,'#9e3947')
})
sea(84,teal,16);sea(137,sky,9)
each(27,i=>{let f=(t*3+i*.131)%1;dim(1-f,()=>dot(X-87-114*f,Y+25-57*S(pi*f)*(.5+.5*C(i)),3,teal))})
burst(X+98,64,(t-.708)*4,iv,23,107)
}
if(v===2){
// kitchen
let p=B(.24,.48),jump=S(pi*p),y=70+13*S(pi*B(.06,.16))-35*S(pi*B(.19,.14))+14*S(pi*B(.72,.12)),angle=-.16*S(p*T)
each(8,i=>{let x=-205+i*42,H=24+20*S(u*6+i)+56*E(.69,.12)
at(x,149,0,1,()=>path('M-18 0Q-28 -25 0 '+(-H)+'Q-1 -19 18 0Z',i%2?gold:pink,'#913933'))})
L([[-246,156],[139,156]],gold,4)
at(-44,y,angle,1,()=>{
L([[134,8],[296,-42]],gold,16);L([[144,5],[295,-42]],ink,10)
path('M-170 -8Q-4 12 171 -8Q154 49 79 47H-87Q-152 47 -170 -8Z',sky,'#1a2a44')
thin('M-146 10Q-52 26 144 11',iv)
})
at(-52+62*S(p*T),y-33-128*jump,T*p,1,()=>{
path('M-83 1Q-85 -36 -18 -33C17 -34 94 -32 84 1Q80 28 30 28H-55Q-84 26 -83 1Z',gold,'#853842')
oval(50,-6,17,10,iv);each(5,i=>L([[-67+i*18,-11],[-50+i*18,11]],gold,3));thin('M-75 12Q-2 24 77 12',pink)
})
each(18,i=>{let f=B(.24+i%4*.014,.5);dim(S(pi*f),()=>at(-48+(i%2?-1:1)*(65+S(i)*45+80*f),55-(105+70*C(i))*S(pi*f),u*i,1,()=>oval(0,0,3,8,i%3?teal:gold,true)))})
dim(E(.72,.12),()=>each(4,i=>curve(f=>[-127+i*53+12*S(f*7+u*5),34-135*f*E(.72,.31)],38,iv,1.5)))
}
if(v===3){
// midnight express
const drive=smooth(.01,.52),away=B(.68,.32)**2,x=-487+475*drive+532*away
each(3,i=>L([[-323,100+i*12],[323,100+i*12]],i?sky:iv,i?1:3))
each(5,i=>{let xx=((i*178-470*t+900)%890)-445
dim(.54,()=>at(xx,93,0,1,()=>{L([[0,0],[0,-200]],gold,3);thin('M0 -175Q10 -219 44 -190',gold);path('M31 -190H57L51 -161H37Z',gold,iv);dot(0,-202,5,gold)}))})
at(x,54,0,1,()=>{
dim(.24,()=>path('M147 -38L340 -86V19L147 -17Z',gold,gold))
at(0,0,.07*S(pi*B(.39,.2))-.095*away,1,()=>{
path('M-156 11L-161 -40L-102 -53L-73 -117Q-11 -129 55 -113L95 -58L143 -48L156 10Z',teal,'#143b43')
path('M-89 -55L-66 -105H-24V-55ZM-12 -105H44L78 -55H-12Z',iv,ink)
thin('M-142 -32H129M-21 -51V2H54V-52',gold)
each(5,i=>L([[89+i*8,-38],[89+i*8,-17]],teal,3))
L([[-165,11],[167,11]],gold,6);dot(152,-34,10);dot(-155,-26,6,pink)
L([[-12,-23],[4,-23]],iv,4)
})
for(let b of [-1,1])at(102*b,8,x/34,1,()=>{dot(0,0,38,ink);O(0,0,37,iv);O(0,0,26,teal);each(10,(i,d)=>L([[0,0],[26*C(d),26*S(d)]],gold));dot(0,0,8,iv)})
})
each(9,i=>{let f=B(.43+i*.038,.31);dim(S(pi*f)*.65,()=>O(x-162-126*f,71-54*f+12*S(i),4+23*f,iv))})
}
if(v===4){
// university
let fold=smooth(.04,.21)
at(-185,106,-.05,1,()=>{each(3,i=>{path('M-96 0Q-69 -31 0 -12Q69 -31 96 0V21H-96Z',i===2?gold:sky,ink);thin('M-91 8H-26M26 8H88',iv);c.translate(0,-10)})
thin('M-97 2Q-59 -49 0 -7Q41 -49 97 2M0 -7V19',iv)})
function flight(f){
if(f<.25)return [-182+60*smoothF(f*4),35-77*smoothF(f*4)]
if(f<.7){let r=(f-.25)/.45*T;return [-122+194*r/T+92*S(r),-42+90*(1-C(r))]}
let g=(f-.7)/.3;return [72+320*g,-42-98*g+24*S(g*pi)]}
function smoothF(f){return (1-C(pi*f))/2}
if(t>.25)each(3,i=>dim(.78,()=>curve(l=>{let [x,y]=flight(Math.max(.25,t-(1-l)*.49));return [x,y+(i-1)*7]},90,[gold,pink,sky][i],1.7)))
let [xx,yy]=flight(t),[nx,ny]=flight(t+.001)
at(xx,yy,t<.25?-.23:Math.atan2(ny-yy,nx-xx),1,()=>{
if(fold<1)dim(1-fold,()=>{path('M-70 -50H70V50H-70Z',gold,ink);each(5,i=>L([[-52,i*14-31],[40,i*14-31]],iv))})
dim(fold,()=>{path('M-70 -47L83 0L-24 8Z',iv,'#245375');path('M-24 8L-48 34L83 0Z',gold,ink);path('M-64 39L83 0L-13 0Z',sky,'#397299');thin('M-34 24L-9 8L48 3',iv)})
})
each(10,i=>{let f=B(.24+i*.052,.29),[x,y]=flight(.24+i*.052);star(x-31*f,y+44*f,6*S(f*pi),i%2?pink:gold,u)})
}
ctx.restore()}



function sound(a,out,v,start){ function note(t,f,end,d,amp,type='sine'){
 const g=a.createGain(),s=type==='air'?a.createBufferSource():a.createOscillator(),b=start+t;
 let p;
 if(type==='air'){let h=a.createBiquadFilter();h.type='bandpass';h.Q.value=.8;s.buffer=a.createBuffer(1,Math.ceil(d*a.sampleRate),a.sampleRate);let data=s.buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;s.connect(h);h.connect(g);p=h.frequency}
 else{s.type=type;s.connect(g);p=s.frequency}
 p.setValueAtTime(f,b);p.exponentialRampToValueAtTime(end,b+d);
 g.gain.setValueAtTime(0,b);g.gain.linearRampToValueAtTime(amp,b+(type==='air'?d*.35:.006));g.gain.exponentialRampToValueAtTime(.0001,b+d);g.connect(out);s.start(b);s.stop(b+d)}
 
function air(t,f,g,d,w=.25){note(t,f,g,d,w,'air')}
function tap(t,f){note(t,f,f*.39,.13,.27,'triangle');air(t,3100,450,.1)}
switch(v){
case 0:air(.12,1200,550,.32);air(.53,410,2400,.48);tap(1.2,191);note(1.2,1470,1450,.52,.12);note(1.31,2210,2216,.46,.08);for(let i=0;i<5;i++)tap(1.38+i*.093,144-i*10);break
case 1:air(0,180,870,1.78,.4);note(.18,280,210,.4,.05,'triangle');air(.53,433,2500,.57);air(1.41,530,3400,.52,.55);note(1.42,131,52,.43,.26);for(let i=0;i<13;i++)note(1.45+i*.026,482+74*i,910+i*108,.09,.05);break
case 2:for(let i=0;i<27;i++)air(i*.016,2210+i*120,4210,.045,.16);tap(.46,454);air(.47,1700,430,.54);tap(1.44,277);for(let f of [694,1035,1762])note(1.44,f,f*.998,.44,.075);air(1.45,5300,1800,.53,.37);break
case 3:for(let i=1;i<=4;i++){note(.02,131*i,56*i,.99,.19/i,'triangle');note(1.32,62*i,201*i,.66,.21/i,'triangle')}air(.73,940,3400,.31);for(let f of [369,466])note(1.08,f,f*.99,.21,.072,'triangle');air(1.4,340,1340,.56,.43);break
case 4:air(.05,5200,1100,.24);air(.29,1100,6400,.21);air(.48,800,3500,.52);air(1.02,3700,890,.43);air(1.43,850,4900,.53);[554,659,830,1108].forEach((f,i)=>note(.49+i*.3,f,f*1.01,.41,.077));break
}}

return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}},sound}})();
sources.partTwo=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;
const n=Math.floor(v/5),a='#95dcff #97e6d4 #ffa47a #e2a0ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
const white='#fff5da',blush='#ff849b',blue='#86eaff',ink='#161229',sm=(s,d)=>(1-C(P*A(s,d)))/2
function glint(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,u)}
function mirror(j,f){c.save();c.scale(j,1);f();c.restore()}

const j=v%5,W=white;
function peng(x,y,r,size,jump,feet=0){at(x,y,r,size,()=>{
D.forEach(d=>mirror(d,()=>{oval(20+5*d*feet,44-6*d*feet,20,8,gold,true);at(31,-5,-.42-jump*(1+.23*S(u*4+d)),1,()=>path('M-9 0Q-15 44 3 67Q20 35 9 0Z',a,'#214365'))}))
path('M-41 14Q-44 -57 0 -57Q44 -57 41 14Q37 46 0 43Q-37 46 -41 14Z',a,'#183056')
path('M0 -19C-32 -49 -38 -7 -25 0Q-43 39 0 37Q43 39 25 0C38 -7 32 -49 0 -19Z',white,white)
D.forEach(j=>oval(15*j,-9,5,7,ink,true));path('M-10 0H10L0 9Z',gold,gold)
at(0,16,.1*S(3*u),1,()=>path('M0 0L-14 -6V8L14 -6V8Z',blush,'#ad2537'))
})}
const Q=(x,y,r,k=white)=>oval(x,y,r,r,k,true),stroke=(d,k=a)=>path(d,k,null),mint='#89f7ca',red='#ff705e',lilac='#cd9fff'
function sweep(f,p,k,w=3){if(p>0)trace(98,l=>f(p*l),k,w)}
function gleam(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,.3*u)}
function lock(x,y,r,s){at(x,y,r,s,()=>{path('M-20 -6V-18A20 20 0 0 1 20 -18V-6',gold,null);path('M-31 -7H31V35H-31Z',gold,'#694225');Q(0,9,7,ink);L([[0,10],[0,21]],ink,5)})}
if(n===0){let flap=0,tilt=0;
let p=sm(.06,1.16),leap=sm(1.22,.54),x0=-67,y0=-20
// The drawing lives on a separate plane, so the teacher can stay planted.
at(x0,y0,0,1,()=>{
if(j===0){
path('M-221 -130H221V130H-221Z',gold,'#0b3d36bc')
L([[-234,139],[234,139]],gold,6);L([[-194,134],[-146,134]],white,5)
}else if(j===1){
D.forEach(d=>{L([[200*d,-130],[228*d,-130],[228*d,126],[200*d,126]],blue,4);L([[175*d,-130],[190*d,-130]],white)})
fade(.12,()=>each(11,i=>L([[-213,i*22-110],[213,i*22-110]],blue,1)))
}else if(j===2){
path('M-221 124V-59Q-221 -138 -137 -138H137Q221 -138 221 -59V124Z',gold,'#2a183cad')
D.forEach(d=>{L([[d*210,124],[d*210,181]],gold,6);Q(d*210,181,7,gold)})
}else if(j===3){
at(0,0,-.045,1,()=>{path('M-217 -140H217V135H-217Z',a,'#132648aa');fade(.16,()=>{each(15,i=>L([[i*29-203,-136],[i*29-203,131]],a,1));each(9,i=>L([[-211,30*i-120],[211,30*i-120]],a,1))})})
}else{
L([[-235,127],[235,127]],gold,4);each(3,i=>L([[124+i*28,122],[144+i*28,122]],[a,gold,blush][i],6))
D.forEach(d=>mirror(d,()=>{L([[224,-88],[224,-136],[168,-136]],gold,3);Q(224,127,6,white)}))
}
let f,k=[white,blue,gold,mint,blush][j]
if(j===0){
let pts=[[-155,-30],[145,-89],[-53,94],[-47,9],[145,-89],[-90,2],[-155,-30]]
f=l=>{let i=Math.min(5,Math.floor(l*6)),q=l*6-i;return pts[i].map((v,h)=>v+(pts[i+1][h]-v)*q)}
at(205*leap,-65*leap,-.31*leap,1-.54*leap,()=>{fade(leap,()=>path('M-155 -30L145 -89L-53 94L-47 9Z',white,'#206270'));each(6,i=>{if(p>i/6)L([pts[i],f(Math.min((i+1)/6,p))],k,3)})})
fade(leap,()=>each(3,i=>L([[-173,36+i*18],[38+31*i,-32+i*17]],i===1?gold:mint,2)))
}else if(j===1){
let stars=[[-176,-64],[-106,-15],[-85,72],[0,36],[70,65],[142,-23],[99,-96],[0,36],[-106,-15]]
f=l=>{let i=Math.min(7,Math.floor(l*8)),s=l*8-i;return stars[i].map((v,h)=>v+(stars[i+1][h]-v)*s)}
each(8,i=>{if(p>i/8)L([stars[i],f(Math.min((i+1)/8,p))],blue,2);let [x,y]=stars[i];gleam(x,y,p>i/8?6+5*beat(1.26+i*.055):2,white)})
if(leap){let g=d=>[380*d-190,74-165*S(P*d)];sweep(g,leap,gold,2);gleam(...g(leap),12,gold)}
}else if(j===2){
f=l=>[-153+306*l,50-139*S(P*l)]
sweep(f,p,gold);let ang=-1.04+2.08*p+leap*.45*S(u*3)
L([[0,-89],f(p)],white,2);gleam(...f(p),12,gold)
each(5,i=>{let h=sm(.95+i*.12,.32);at(i*58-116,67+51*(1-h),.2*S(i+u),h,()=>card(0,0,0,.59,gold))})
}else if(j===3){
f=l=>[352*l-176,62-147*S(P*l)]
sweep(f,p,mint);sweep(l=>[352*l-176,65],p,white)
each(9,i=>{let x=i*42-168;L([[x,65],[x,65-147*S(P*(x+176)/352)*E(.49+i*.091,.25)]],gold,2)})
at(-166+325*leap,48,0,E(1.08,.22),()=>{path('M-34 7V-16H16L35 6Z',blue,ink);D.forEach(d=>Q(18*d,9,6))})
}else{
f=l=>[181*C(T*l),82*S(2*T*l)]
sweep(f,p,k);each(2,i=>{let g=d=>f(d+i*.5);let l=leap*.42;fade(leap*3,()=>{trace(45,q=>g(l-q*.12),i?gold:blue,4);gleam(...g(l),13,i?gold:blue)})})
}
let [x,y]=f(p)
let angle=Math.atan2(70-y-y0,173-x-x0)
tilt=.095*S(u*2);flap=angle+tilt-.3692
let ax=221+1.55*(-31*C(tilt)+5*S(tilt))-x0,ay=78-1.55*(31*S(tilt)+5*C(tilt))-y0
if(p<1){let tip=[ax-95*C(angle),ay-95*S(angle)];L([[x,y],tip],gold,2.3);glint(...tip,4,white);gleam(x,y,8,k);at(x,y,.62,1,()=>{L([[0,0],[34,0]],k,8);L([[8,0],[26,0]],ink,3)})}
})

at(221,78,tilt,1.55,()=>{
D.forEach(d=>mirror(d,()=>{oval(20,44,20,8,gold,true);at(30,-4,d===-1?-1.94-flap:-.37,.94,()=>path('M-9 0Q-15 44 3 67Q20 35 9 0Z',a,'#214365'))}))
path('M-41 14Q-44 -57 0 -57Q44 -57 41 14Q37 46 0 43Q-37 46 -41 14Z',a,'#183056')
path('M0 -19C-32 -49 -38 -7 -25 0Q-43 39 0 37Q43 39 25 0C38 -7 32 -49 0 -19Z',white,white)
D.forEach(j=>oval(15*j,-9,5,7,ink,true));path('M-10 0H10L0 9Z',gold,gold)
at(0,16,.1*S(3*u),1,()=>path('M0 0L-14 -6V8L14 -6V8Z',blush,'#ad2537'))
path('M-52 -51L0 -69L52 -51L0 -38Z',gold,ink);L([[43,-50],[45+4*S(3*u),-25]],gold,2)
})
}
if(n===1){
function guard(x,y,d,big,k=mint){at(x,y,d,big,()=>{
path('M0 -87Q33 -66 74 -69L67 9Q59 64 0 94Q-59 64 -67 9L-74 -69Q-33 -66 0 -87Z',gold,'#183c41')
path('M0 -74L62 -58L56 10Q45 56 0 81Q-45 56 -56 10L-62 -58Z',k,'#112131')
path('M0 -72V78Q43 55 54 9L61 -57Z',k,'#265254')
each(3,i=>L([[-28,-33+i*18],[0,-16+i*18],[28,-33+i*18]],gold,5))
})}
if(j===0){
let p=sm(.12,.62),r=E(.74,.84)
D.forEach(d=>{let x=d*(265-152*p+143*r),y=d*(75-75*p-17*r);at(x,y,d*(.69-.69*p+2.72*r),1,()=>card(0,0,0,1.24,white));burst(103*d,0,A(.74,.48),gold,16,79)})
fade(B(.74,.82),()=>oval(0,0,292*r,145*r,mint));guard(0,-180*(1-p),0,1.29+.17*beat(.74))
}else if(j===1){
let pull=sm(.28,.74)
D.forEach(d=>mirror(d,()=>at(78+153*(1-pull),0,0,1,()=>{
path('M-77 119V-98L78 -132V119Z',mint,'#16333e');each(6,i=>L([[i*25-64,-90-i*5],[i*25-64,116]],a,4));L([[-77,74],[76,74]],gold,8)
})))
if(sec>.91)lock(0,-155+145*E(.91,.35),0,1.46*E(.9,.26));spark(0,0,1.24,gold)
}else if(j===2){
let recoil=beat(.55,.067)+beat(.89,.067)+beat(1.23,.067);guard(-61-16*recoil,0,-.13-.15*recoil,1.34);halo(12,0,94*recoil,mint)
each(3,i=>{let d=.55+i*.34,x=295-268*sm(d-.44,.44)+227*sm(d,.45),y=(i-1)*64-91*B(d,.77);at(x,y,3*sm(d,.55),1,()=>{L([[0,0],[86,0]],gold,3);path('M0 0L23 -9L21 9Z',white,white)});burst(22,(i-1)*64,A(d,.39),gold,12,84)})
}else if(j===3){
each(7,i=>{let p=E(.05+i*.094,.62),x=(i-3)*79;at(x,103,0,1,()=>{c.scale(1,p+.001);path('M-37 0V-126H-19V-111H19V-126H37V0Z',mint,'#173845');L([[0,-83],[0,-50]],gold,7)})})
guard(0,-2,0,E(.83,.55));D.forEach(d=>{let x=d*(243-221*sm(.91,.65));glint(x,103,9,white)})
}else{
let p=sm(.08,.71)
at(0,0,0,p,()=>{O(0,0,139,mint);each(16,(i,d)=>at(0,0,d,1,()=>L([[126,0],[139,0]],gold,3)))
each(4,(i,d)=>at(0,0,d,1,()=>{let l=E(.56+i*.17,.37);L([[226-112*l,0],[290-112*l,0]],gold,14);Q(226-112*l,0,10,white)}))
guard(0,0,.38*(1-p),.89);fade(B(1.32,.62),()=>O(0,0,138+60*E(1.32,.59),white))})
}}
if(n===2){
function iron(x,y,r,s){at(x,y,r,s,()=>{
path('M-122 -40H122L88 -1H51Q29 33 84 61V75H-84V61Q-28 32 -51 -1H-90Z',gold,'#483445')
L([[-114,-31],[114,-31]],white,4);L([[-83,62],[83,62]],a,5);thin('M-27 -12Q-15 24 -30 45',a)})}
function tool(x,y,d,s){at(x,y,d,s,()=>{L([[0,-19],[0,137]],gold,13);L([[0,68],[0,136]],'#b35230',7);path('M-59 -27H54L68 -13V24H-59Z',white,'#544053');L([[-44,-25],[-44,22]],a,5)})}
if(j===0){
let l=sm(.16,.61),p=E(.77,.85)
each(7,i=>{let d=P+i*P/6,r=57+137*E(.77+.03*i,.46);let x=r*C(d),y=57+r*S(d)
fade(E(.74,.14),()=>{L([[x*.67,57+(y-57)*.67],[x,y]],gold,2);gleam(x,y,14,white)})})
at(0,210-159*l,-.21*(1-l),1.4+.17*beat(.77),()=>card(0,0,0,1.37,gold));spark(0,38,.77,a)
D.forEach(d=>at(0,70,0,p,()=>mirror(d,()=>{L([[76,0],[244,0]],gold,5);path('M244 0L212 -17L224 0L212 17Z',a,a)})))
}else if(j===1){
let press=sm(.1,.58)-sm(.76,.56);at(0,-3,0,1-E(.79,.21),()=>{L([[-62,0],[62,0]],red,12);halo(0,0,56+50*press,red)})
D.forEach(d=>{L([[155*d,-145],[155*d,145]],a,13);L([[-183,d*145],[183,d*145]],gold,13)})
at(0,-154+128*press,0,1,()=>{path('M-104 -22H104V18H-104Z',white,'#463846');each(7,i=>L([[-95+28*i,13],[-78+28*i,-15]],gold,4))})
L([[-116,12],[116,12]],gold,21);spray(0,0,.68,a,.62)
at(0,0,0,E(.81,.47),()=>{halo(0,0,142,red);card(0,0,-.09,1.92,gold);star(0,0,28,white)})
}else if(j===2){
let load=sm(.32,.91),bend=beat(.54,.16)
at(0,90-173*load,0,1,()=>{L([[-216,0],[216,0]],white,8);D.forEach(d=>mirror(d,()=>each(3,i=>{let h=63-i*11;at(137+24*i,0,0,1,()=>path('M-9 '+(-h)+'H9V'+h+'H-9Z',i===1?gold:a,'#633138'))})))})
D.forEach(d=>{let y=90-173*load;L([[d*89,150],[d*67,118-53*load],[d*83,y]],a,16);Q(d*83,y,12,gold)});each(7,i=>{let f=E(.39+i*.121,.45);at((i-3)*36,137,0,1,()=>{L([[0,0],[0,-125*f]],a,17);Q(0,-125*f,8,gold)})})
gleam(0,-83,17*E(1.23,.35),gold)
}else if(j===3){
D.forEach(d=>mirror(d,()=>each(6,i=>{let shift=sm(.75,.82);at(27+47*i+168*shift,32*shift*S(i+u),.36*shift*i,1,()=>{oval(0,0,36,15+i%2*11,gold);oval(0,0,30,10+i%2*11,a)})})))
tool(-195+195*sm(.21,.54)-375*sm(.76,.58),-154+126*sm(.21,.54)-201*sm(.76,.53),-1.52+.61*(1-sm(.21,.54)),1)
spark(0,0,.75,white);at(0,0,-.18+.22*E(.75,.91),1.52*E(.75,.51),()=>crest(0,0,1))
}else{
let p=sm(.22,.65)
path('M-184 39H184L142 153H-142Z',a,'#423649');oval(0,39,184,21,blue,true)
at(0,-138+199*p-73*sm(1.08,.64),-.15+.27*p,1.34,()=>{halo(0,0,105,p<1?red:blue);card(0,0,0,1.45,p<1?a:blue)})
D.forEach(d=>spray(55*d,46,.77,blue,.81))
each(5,i=>fade(B(.77+i*.051,.92),()=>trace(48,f=>[78*(i-2)+22*S(f*6+u*3+i),41-198*f*E(.78,.82)],white,2)))
}}
if(n===3){
function gaze(x,y,s,r=0){at(x,y,r,s,()=>{let l=.09+.91*(1-beat(.44,.074)-beat(1.46,.074));c.scale(1,l)
path('M-108 0Q0 -102 108 0Q0 102 -108 0Z',a,'#35233c')
let px=23*S(u*1.4);halo(px,0,53,blush);O(px,0,36,gold);Q(px,0,17,ink);Q(px+7,-10,6,white)
})}
if(j===0){
let p=sm(.05,.91),r=E(.96,.71)
each(4,(i,d)=>{let f=l=>{let w=d+.92*l+P/4,b=244-221*l;return [b*C(w),.64*b*S(w)]};fade(1-r,()=>{sweep(f,p,i%2?a:gold,2);card(...f(p),d+u,1.2*(1-p))})})
halo(0,0,170*p,a);Q(0,0,122*p,'#09091c');O(0,0,122*p,a)
at(0,0,-.32,1,()=>fade(r,()=>oval(0,0,273*r,46*r,gold)))
gaze(0,0,1.1*r);burst(0,0,A(.96,.51),blush,20,178)
}else if(j===1){
let p=sm(.28,.77)
D.forEach(d=>mirror(d,()=>at(123*p,0,.17*(1-p),1,()=>{
path('M-84 -107Q0 -139 84 -107L67 23Q46 94 0 119Q-60 84 -79 22Z',a,d===1?'#392741':'#553143')
gaze(-24,-34,.39);gaze(46,-33,.24);trace(32,f=>[-39+81*f,48+d*23*S(f*P)],gold,5)
})))
each(8,i=>star(12*S(i),-127+36*i,7*B(.8+i*.08,.49),white))
}else if(j===2){
let p=sm(.18,.62)
each(3,i=>at((i-1)*192*p,0,(i-1)*.12,1,()=>{path('M-83 -123H83V123H-83Z',i===1?gold:a,'#1d2037');fade(.4,()=>L([[-68,6],[20,-102]],blue,6));gaze(0,0,.65);let q=E(.8+i*.21,.25);trace(12,f=>[26*S(f*23+i)*q,-121+239*f*q],white,2);burst(0,0,A(.8+i*.21,.45),a,13,89)}))
}else if(j===3){
let radius=142-89*B(.71,.74)
at(0,0,u*.41,1,()=>each(10,(i,d)=>at(0,0,d,1,()=>{path('M'+radius+' 0l59 -49l-6 81Z',i%2?a:gold,'#46274d')})))
gaze(0,0,radius/115);fade(B(1.07,.64),()=>{halo(0,0,182,white);L([[-305,0],[305,0]],white,3)})
}else{
gaze(0,-69,1.58);let p=A(.52,.68),y=-41+126*p*p
if(p<1)at(4,y,0,1,()=>path('M0 -21Q-24 15 0 18Q24 15 0 -21Z',blue,'#466288'))
each(4,i=>{let f=A(1.2+i*.083,.63);fade(S(P*f),()=>oval(4,88,303*f,62*f,blue))})
fade(.55,()=>each(10,i=>trace(40,f=>[(f-.5)*(280-i*13),78+i*8+S(f*23+i+u*3)*(2+12*E(1.2,.38))],i%2?blush:a,1.6)))
}}


ctx.restore()}

function sound(ac,out,i,start){
function tone(t,f,end,d,v=.12,type='sine',pan=0,attack=.008){
let o=type==='noise'?ac.createBufferSource():ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner(),s=start+t,h
if(type==='noise'){let b=ac.createBuffer(1,Math.ceil(d*ac.sampleRate),ac.sampleRate),q=b.getChannelData(0);for(let k=0;k<q.length;k++)q[k]=2*Math.random()-1;o.buffer=b;let filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.4;h=filter.frequency;o.connect(filter).connect(g)}
else{o.type=type;h=o.frequency;o.connect(g)}
h.setValueAtTime(f,s);h.exponentialRampToValueAtTime(end,s+d);p.pan.value=pan;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+attack);g.gain.exponentialRampToValueAtTime(.0001,s+d);g.connect(p).connect(out);o.start(s);o.stop(s+d)}
let noise=(t,f,e,d,v=.26,x=0)=>tone(t,f,e,d,v,'noise',x,d*.18),wood=(t,f,x=0)=>{tone(t,f,f*.65,.093,.21,'triangle',x);noise(t,2100,500,.051,.19,x)},bell=(t,f,d=.48,v=.14)=>[1,2.01,3.78].forEach((m,k)=>tone(t,f*m,f*m*.999,d/(1+k*.61),v/(1+k*2))),sea=(t,d)=>{noise(t,300,1150,d,.47);noise(t+.04,2400,530,d*.9,.26)},splash=t=>{noise(t,4600,310,.45,.52);for(let k=0;k<8;k++)tone(t+.03*k,214+k*41,473+k*79,.11,.065)}
let run=(a,f)=>a.forEach((t,k)=>f(t,k)),thump=t=>{tone(t,156,38,.53,.36);noise(t,1630,210,.19,.36)},clang=(t,f)=>{thump(t);bell(t,f,.62,.11);bell(t,f*1.43,.42,.073)},wind=(t,d)=>noise(t,340,2720,d,.31),chip=(t,f)=>tone(t,f,f*.89,.134,.105,'triangle')
if(i<5)for(let k=0;k<11;k++){let f=1570+400*Math.sin(k*i+k);noise(.12+k*.097,f,2700,.09,.135);tone(.117+k*.097,f*.63,f*.5,.046,.022)}
switch(i){
case 0:noise(1.14,4520,613,.14);wind(1.25,.6);tone(1.28,335,1060,.56,.09);break
case 1:run([.3,.42,.54,.67,.79,.88,1.02,1.16],(t,k)=>bell(t,[392,494,587,740][k%4],.26,.076));wind(1.22,.41);bell(1.57,1174);break
case 2:run([.24,.57,.94,1.32],(t,k)=>wood(t,k%2?388:541));for(let k=0;k<5;k++)noise(1+k*.12,3000,520,.19,.27);break
case 3:run([.51,.71,.92,1.1],(t,k)=>chip(t,260+90*k));tone(1.19,155,57,.68,.15,'triangle');noise(1.23,147,761,.61);break
case 4:for(let f of [294,441,588])tone(.21,f*.74,f,1.54,.072,'sine',0,.87);bell(1.3,880);break
case 5:wind(.06,.66);clang(.74,397);run([.82,.87],(t,k)=>noise(t,5600,712,.62,.22,k?1:-1));break
case 6:for(let k=0;k<11;k++)wood(.31+k*.065,126+k*16);thump(1.02);clang(1.26,680);break
case 7:run([.55,.89,1.23],(t,k)=>{wind(t-.35,.31);bell(t,690+k*230,.43);wood(t,181)});break
case 8:run([.33,.45,.57,.69,.81,.93,1.05],(t,k)=>{noise(t,300,92,.23,.39);wood(t,166-k*9)});tone(1.14,98,146,.72,.14,'triangle');break
case 9:run([.83,1,1.17,1.34],(t,k)=>{wood(t,394-k*49);noise(t,3300,372,.16)});clang(1.47,277);break
case 10:wind(.11,.63);thump(.77);for(let k=0;k<7;k++)bell(.8+k*.064,[294,370,440,554,660,880,1108][k],.47,.08);break
case 11:noise(.12,113,761,.57,.44);clang(.68,225);noise(.83,4477,1024,.53);bell(1.22,665);break
case 12:tone(.22,44,115,1.24,.21,'triangle',0,.64);run([.47,.61,.73,.87,1,1.1],(t,k)=>wood(t,218+17*k));clang(1.25,330);break
case 13:run([.1,.21,.37,.48],(t,k)=>bell(t,1433-k*214,.13,.069));wind(.42,.31);clang(.75,503);noise(.78,3600,114,.55,.34);break
case 14:bell(.05,321,.61);splash(.78);noise(.83,7500,2010,1,.31);bell(1.44,742);break
case 15:tone(0,210,36,1.05,.23,'triangle',0,.66);wind(.23,.64);thump(.96);tone(1,97,64,.92,.2);break
case 16:run([.18,.45,.78,1.21],(t,k)=>tone(t,359-k*43,566-k*75,.25,.104,'triangle',k%2?-.6:.6));noise(.83,350,3440,.61);break
case 17:run([.8,1.01,1.22],(t,k)=>{noise(t,7000,1424,.131,.52);bell(t,1234+k*251,.62,.1)});break
case 18:for(let k=0;k<9;k++)chip(.31+k*.085,182+k*62);thump(1.07);noise(1.11,3600,330,.54);break
case 19:tone(.55,1178,240,.65,.074);tone(1.2,231,713,.22,.27);for(let k=0;k<4;k++)bell(1.25+.099*k,433+k*111,.41,.048);break
}}

return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}},sound}})();
sources.howardThree=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;
const n=Math.floor(v/5),a='#95dcff #97e6d4 #ffa47a #e2a0ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
const white='#fff5da',blush='#ff849b',blue='#86eaff',ink='#161229',sm=(s,d)=>(1-C(P*A(s,d)))/2
function glint(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,u)}
function mirror(j,f){c.save();c.scale(j,1);f();c.restore()}

const j=v%5,W=white;
function peng(x,y,r,size,jump,feet=0){at(x,y,r,size,()=>{
D.forEach(d=>mirror(d,()=>{oval(20+5*d*feet,44-6*d*feet,20,8,gold,true);at(31,-5,-.42-jump*(1+.23*S(u*4+d)),1,()=>path('M-9 0Q-15 44 3 67Q20 35 9 0Z',a,'#214365'))}))
path('M-41 14Q-44 -57 0 -57Q44 -57 41 14Q37 46 0 43Q-37 46 -41 14Z',a,'#183056')
path('M0 -19C-32 -49 -38 -7 -25 0Q-43 39 0 37Q43 39 25 0C38 -7 32 -49 0 -19Z',white,white)
D.forEach(j=>oval(15*j,-9,5,7,ink,true));path('M-10 0H10L0 9Z',gold,gold)
at(0,16,.1*S(3*u),1,()=>path('M0 0L-14 -6V8L14 -6V8Z',blush,'#ad2537'))
})}
const Q=(x,y,r,k=white)=>oval(x,y,r,r,k,true),stroke=(d,k=a)=>path(d,k,null),mint='#89f7ca',red='#ff705e',lilac='#cd9fff'
function sweep(f,p,k,w=3){if(p>0)trace(98,l=>f(p*l),k,w)}
function gleam(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,.3*u)}
function lock(x,y,r,s){at(x,y,r,s,()=>{path('M-20 -6V-18A20 20 0 0 1 20 -18V-6',gold,null);path('M-31 -7H31V35H-31Z',gold,'#694225');Q(0,9,7,ink);L([[0,10],[0,21]],ink,5)})}
const poses=[
['M-75 49C-127 91 -110 26 -78 -7C-76 -133 76 -133 78 -7Q125 60 97 62L73 44C65 101 -63 101 -75 49L-78 -7','M-55 31C-77 -27 -41 -74 0 -43C48 -74 71 -19 54 25Q50 78 0 72Q-56 76 -55 31','M-28 -19a6 9 0 1 0 .1 0M29 -19a6 9 0 1 0 .1 0','M-12 -5Q0 -15 12 -5L0 5Z','M-27 17L0 27L27 17V40L0 27L-27 40Z'],
['M-57 56Q-114 61 -68 -11C-79 -98 52 -127 68 -37Q123 -98 110 -50Q93 -12 72 -4Q94 62 40 76Q-44 105 -57 56','M-47 24Q-70 -42 -15 -44Q-1 -44 6 -34Q62 -66 56 16Q78 62 19 69Q-41 78 -47 24','M-36 -8Q-29 -26 -16 -13M20 -17Q26 -34 41 -23','M-6 -10L15 -14Q10 12 -6 -10','M-29 28C-45 -4 2 -4 3 21C9 -4 53 -2 32 30L4 57Z'],
['M-76 15Q-101 -59 -36 -78Q30 -104 62 -41L82 7Q127 36 99 54L68 42Q32 100 -44 66L-61 53Q-115 83 -76 15','M-51 7Q-66 -49 -19 -48L-4 -36Q40 -72 55 -10Q79 42 21 57Q-47 71 -51 7','M-36 -21L-17 -13L-33 -7M17 -23a6 8 0 1 0 .1 0','M-12 -5L10 -8L1 3Z','M-73 16Q0 39 72 0L77 22Q4 63 -72 34ZM42 36L54 83L79 73L60 29']
][v]
const pct=clamp((sec-.04)/1.45),live=sm(1.49,.34),bright=[blue,white,white,gold,[blush,'#ff89ac',mint][v]]
let [x,y]=[0,0]
at(-67,-20,0,1,()=>{
at(0,0,-.045,1,()=>{path('M-217 -140H217V135H-217Z',a,'#132648aa');fade(.16,()=>{each(15,i=>L([[i*29-203,-136],[i*29-203,131]],a,1));each(9,i=>L([[-211,30*i-120],[211,30*i-120]],a,1))})})
at(0,0,-.045,1,()=>{
let knots=[0,.38,.66,.76,.82,1]
for(let i=0;i<5;i++){
let f=clamp((pct-knots[i])/(knots[i+1]-knots[i]))
let svg=document.createElementNS('http://www.w3.org/2000/svg','path');svg.setAttribute('d',poses[i])
let d=svg.getTotalLength(),pt=svg.getPointAtLength(f*d)
if(!i||f>0){x=pt.x;y=pt.y}
if(f<=0)continue
c.save();c.lineWidth=i===2?5:3.3;c.shadowColor=bright[i];c.strokeStyle=bright[i];c.setLineDash([d*f,d+2]);let p=new Path2D(poses[i]);c.stroke(p);c.restore()
if(live&&i!==2)fade(.83*live,()=>{c.fillStyle=['#123152','#ffeccc','#15203a','#f3a843',['#c73751','#e95576','#208a83'][v]][i];c.fill(p)})
}
if(live)fade(live,()=>{D.forEach(d=>{oval(36*d,86,20,8,gold,true);oval(39*d,7,10,5,blush,true)});if(v===0){Q(-28,-10,8,ink);Q(29,-10,8,ink);Q(-26,-13,3);Q(31,-13,3)}if(v===2)Q(17,-15,8,ink);if(v===1)each(3,i=>star(123+i*17,-61+19*i,8*B(1.48+i*.06,.38),gold))})
})})
let tipX=-67+x*C(.045)+y*S(.045),tipY=-20+y*C(.045)-x*S(.045)
let travel=sm(.03,1.46),stride=S(6*u),dx=[-272+531*travel,259-537*travel,-262+514*travel][v],dy=[111-26*S(P*travel),110-45*Math.abs(S(2*P*travel)),110-93*B(.17,.48)-67*B(1.13,.46)][v]-9*Math.abs(stride)
let side=dx<tipX?1:-1,sz=1.08,ax=dx+side*34,ay=dy-6,dist=Math.hypot(tipX-ax,tipY-ay),cos=(tipX-ax)/dist,sin=(tipY-ay)/dist
if(pct<1){L([[ax,ay],[tipX,tipY]],gold,3);L([[tipX-17*cos,tipY-17*sin],[tipX,tipY]],white,6);gleam(tipX,tipY,6,white)}
at(dx,dy,.075*stride,sz,()=>{
D.forEach(d=>{oval(21*d+stride*6,43-d*stride*8,19,8,gold,true);if(d!==side||pct===1)at(31*d,-6,-d*(.51+live*.7),1,()=>path('M-9 0Q-15 44 3 62Q20 35 9 0Z',a,'#214365'))})
path('M-41 14Q-44 -57 0 -57Q44 -57 41 14Q37 46 0 43Q-37 46 -41 14Z',a,'#183056')
path('M0 -19C-32 -49 -38 -7 -25 0Q-43 39 0 37Q43 39 25 0C38 -7 32 -49 0 -19Z',white,white)
D.forEach(j=>oval(15*j,-9,5,7,ink,true));path('M-10 0H10L0 9Z',gold,gold)
at(0,16,.1*S(3*u),1,()=>path('M0 0L-14 -6V8L14 -6V8Z',blush,'#ad2537'))
path('M-52 -51L0 -69L52 -51L0 -38Z',gold,ink);L([[43,-50],[45+4*S(3*u),-25]],gold,2)
})
if(pct<1)at(ax,ay,Math.atan2(sin,cos),Math.min(1,dist/74),()=>path('M-8 -10Q31 -18 59 0Q30 18 -8 10Z',a,'#214365'))
ctx.restore()}




function sound(ac,out,i,start){
function tone(t,f,end,d,v=.12,type='sine',pan=0,attack=.008){
let o=type==='noise'?ac.createBufferSource():ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner(),s=start+t,h
if(type==='noise'){let b=ac.createBuffer(1,Math.ceil(d*ac.sampleRate),ac.sampleRate),q=b.getChannelData(0);for(let k=0;k<q.length;k++)q[k]=2*Math.random()-1;o.buffer=b;let filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.4;h=filter.frequency;o.connect(filter).connect(g)}
else{o.type=type;h=o.frequency;o.connect(g)}
h.setValueAtTime(f,s);h.exponentialRampToValueAtTime(end,s+d);p.pan.value=pan;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+attack);g.gain.exponentialRampToValueAtTime(.0001,s+d);g.connect(p).connect(out);o.start(s);o.stop(s+d)}
let noise=(t,f,e,d,v=.26,x=0)=>tone(t,f,e,d,v,'noise',x,d*.18),wood=(t,f,x=0)=>{tone(t,f,f*.65,.093,.21,'triangle',x);noise(t,2100,500,.051,.19,x)},bell=(t,f,d=.48,v=.14)=>[1,2.01,3.78].forEach((m,k)=>tone(t,f*m,f*m*.999,d/(1+k*.61),v/(1+k*2))),sea=(t,d)=>{noise(t,300,1150,d,.47);noise(t+.04,2400,530,d*.9,.26)},splash=t=>{noise(t,4600,310,.45,.52);for(let k=0;k<8;k++)tone(t+.03*k,214+k*41,473+k*79,.11,.065)}

for(let l=0;l<14;l++){let f=825+164*Math.sin(l*4+i);noise(.06+l*.099,2*f,1.2*f,.114,.14);tone(.07+l*.099,f,f*(l%2?1.17:.84),.063,.021,'sine',(i===1?-1:1)*(-.57+l*.081))}
for(let l=0;l<8;l++)wood(.075+.176*l,117+l%2*23)
;[[523,659,784],[659,880,1319],[392,587,988]][i].forEach((f,k)=>bell(1.48+k*.093,f,.3,.103))}

return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}},sound}})();
sources.zoe=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*10)*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;

const n=Math.floor(v/3),a=['#fff6df','#8eeaff','#ffbd73','#c69afa','#ff9c99','#99edb3','#85bdff','#fff382','#8de4ff','#e79bff'][n],b=['#ff7377','#e1bcff','#89e3ff','#ffaad9','#fff4bb','#ffbe80','#dcecff','#ff99b6','#e4faff','#957fff'][n],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
switch(v){
case 0:case 2:{
let dive=v===2;at(dive?230*(1-h):0,dive?-130*(1-h):10*S(u),dive?-.55*(1-h):0,m*(1+.15*S(u*2)),()=>{
for(let j of [-1,1])wing(j*15,0,j*(.4*S(u*2)-.28),j);
path('M-6 -40 Q22 -51 30 -24 L13 -27 L17 7 L35 58 L0 46 L-35 58 L-16 6Z',a);O(7,-33,2,gold);if(!dive)path('M-24 -55L-31 -80L-10 -67L0 -90L10 -67L31 -80L24 -55Z',gold)});
if(dive)burst(0,10,(t-.51)*2.5,b,32,210);else each(4,i=>star((i-1.5)*36,99,10*ease((t-.3-i*.06)*6),b));break}
case 1:flag(-100,90*(1-m),1.3);for(let j of [-1,1])wing(0,64,j*.1,j*h);star(0,63,20,b);break;
case 3:each(28,i=>{let x=i*19-260,y=67*S(i*.27-u*.6);if(i<27*m){L([[x,y],[x+19,67*S((i+1)*.27-u*.6)]],a,1);star(x,y,3+i%5,b)}});star(513*m-260,67*S(27*m*.27-u*.6),21);break;
case 4:at(0,-25+16*S(u),.18*S(u),m,()=>{O(0,-65,23);path('M-46 -40L-23 -64H23L46 -40H32L25 43H-25L-32 -40Z');L([[-42,45],[42,45]]);star(0,0,21+6*S(3*u));burst(0,0,(t-.33)*1.6,a,24,174)});break;
case 5:each(8,i=>{let x=(i-3.5)*58,y=(i-3.5)**2*5;card(x,y+170*(1-ease((t-i*.055)*4)),(i-3.5)*.14,.79);star(x,y-60,10*h,b)});break;
case 6:for(let j of [-1,1])at(0,50,0,m,()=>{c.scale(j,1);each(4,i=>at(0,0,-i*.05-.34*S(u*2+i)*z,1,()=>path('M0 0 Q46 -26 115 -8V-92Q55 -110 0 -76Z')))});star(0,-95*h,26*h);break;
case 7:at(0,0,0,m,()=>{path('M-20 40 C-21 5 -57 5 -57 -42 A57 57 0 1 1 57 -42 C57 5 21 5 20 40Z');each(4,i=>L([[-21,51+i*8],[21-i*3,51+i*8]]));star(0,-39,29*h);burst(0,-39,(t-.36)*1.7,gold,18,143)});break;
case 8:for(let j of [-1,1])card(j*76*h,0,j*h*.18,1.6*m,j>0?a:b);each(5,i=>star((i-2)*40,104,12*ease((t-.47-i*.055)*8)));break;

case 9:case 11:at(0,0,0,m,()=>{if(v===11)each(5,i=>ring(76+(i*21+t*125)%110,16,b));c.scale(1,.12+.88*ease((t-.16)*6));path('M-150 0 Q0 -144 150 0 Q0 144 -150 0Z');at(43*S(u)* (1-h),0,0,1,()=>{O(0,0,60);each(28,(i,d)=>at(0,0,d+u,1,()=>L([[30,0],[53,0]],b,1)));O(0,0,26,gold);star(0,0,16)});each(9,i=>{let x=i*30-120,y=72*(1-x*x/22500);L([[x,-y],[x*1.12,-y-23]],a)})});break;
case 10:card(0,0,0,1.45);each(4,(i,d)=>at(0,0,d+u*(1-h),1,()=>{let r=182-108*h;L([[r-39,r],[r,r],[r,r-39]],b,4)}));burst(0,0,(t-.55)*3,a,16,139);break;
case 12:each(3,i=>flag((i-1)*129-52,205*(1-ease((t-i*.1)*4))+Math.abs(i-1)*31,i===1?1:.7));break;
case 13:each(3,i=>{let x=(i-1)*142,d=clamp((t-i*.14)*3);L([[x-48+48*d,130-210*d],[x,80-160*d]],gold);star(x,80-160*d,16);burst(x,-80,(t-.33-i*.14)*3,i===1?a:b,25,93)});break;
case 14:O(0,75-100*m,68,b);each(15,(i,d)=>at(0,75-100*m,d+u*.24,1,()=>L([[72,0],[95+i%4*9,0]],gold)));each(9,i=>flag(i*62-315+58*t,68+5*S(5*u+i),.4));break;
case 15:at(230*(t-.5),11*S(u*2),.07*S(u*2),m,()=>{path('M-106 15H106L70 52H-67Z');path('M-9 -111V3H-94Q-38 -42 -9 -111Z',b);path('M2 -94Q79 -48 84 3H2Z');star(31,-23,12)});each(3,j=>L(Array.from({length:81},(_,i)=>[i*7-280,62+14*j+5*S(i*.47+u*3+j)]),j===1?b:a));break;
case 16:ring(117*m,32);at(0,0,5*(1-h)+.42,1,()=>{path('M0 -99L23 0L0 99L-23 0Z',gold);star(0,-93,12,b);O(0,0,10)});each(4,(i,d)=>star(146*C(d),146*S(d),11*m));break;
case 17:each(7,i=>card((i-3)*57*m,42-112*h*(i===4),.08*(i-3),i===4?1.2:.86,i===4?gold:a));burst(57,-70,(t-.46)*2,b,18,96);break;
case 18:each(3,i=>{let d=ease((t-i*.12)*4);card((i-1)*106-350*(1-d),(1-i)*42,-.23,1.15);burst((i-1)*106,(1-i)*42,(t-.24-i*.12)*3,gold)});break;
case 19:each(9,i=>{L([[-194,i*29-116],[388*m-194,i*29-116]],a,.7);L([[i*48-192,-116],[i*48-192,232*m-116]],a,.7)});each(3,i=>{let x=96*(i-1),y=-58*(i-1);O(x,y,20*h,gold);star(x,y,11*h)});L([[-164,99],[328*h-164,99-198*h]],b,3);break;
case 20:each(3,i=>{let y=i*63-88;L([[-148*m,y+47],[0,y],[148*m,y+47]],a,4);card((i-1)*202*h,0,0,.85*m,b)});break;
case 21:for(let j of [-1,1]){L([[0,0],[j*245,65*S(u*2)]],a);heart(j*190*(1-h),65*S(u*2)*(1-h),m)}burst(0,0,(t-.52)*2,b,24,147);break;
case 22:at(0,35,0,m,()=>{path('M-102 -58L0 -140H102V58H-102Z');card(0,-105*h,0,1.2,b);path('M-102 -58L0 5L102 -58V58H-102Z');heart(0,6,.53);each(5,i=>heart((i-2)*88,30-189*clamp(t*1.45-i*.09),.3*h))});break;
case 23:at(0,0,0,m,()=>{oval(0,0,108,132,a);each(16,(i,d)=>star(108*C(d+u),132*S(d+u),6,b));card(0,0,u*(1-h),1.53*h);heart(0,0,.54*h)});break;
case 24:for(let j of [-1,1])shield(j*(248-187*m),0,1.1);burst(0,0,(t-.29)*2,gold,30,164);break;
case 25:each(13,i=>{let y=74-(42+i*37%96)*ease((t-i*.033)*5);at(i*37-222,y,0,1,()=>{path('M-17 0L0 -24L17 0V'+(76-y)+'H-17Z');each(3,j=>{if(y+j*15<49)L([[-6,j*15+9],[6,j*15+9]],gold)})})});L([[-255,78],[255,78]],b);star(192-380*t,-102,15);break;
case 26:at(0,121*(1-m),.4*(1-m),m,()=>{path('M-90 26 Q-179 -24 -73 -61 Q95 -111 126 -5 Q134 48 85 29 L74 49 H-83Z');L([[-83,29],[82,29]]);shield(49,-14,.49);each(2,i=>star(i*39-67,-4,14*h))});break;
case 27:each(56,(i,d)=>{let r=(i*83%285)*(1-t)+16;at(0,0,d+u*1.6,1,()=>L([[r,0],[r+26,10]],i%2?a:b,1.4))});oval(0,0,55*z,55*z,a,true);oval(0,0,52*z,52*z,'#060413',true);oval(0,0,132*z,21*z,b,false,-.34);break;
case 28:each(12,(i,d)=>at(0,0,d,1,()=>at(10+102*h-107*q,0,h*.66,m,()=>path('M0 0L67 -18L'+(80+i%3*18)+' 0L65 16Z',i%2?a:b))));star(0,0,32*z);break;
case 29:each(9,i=>at(0,0,.77*u+i*.15,((i/9+1-t)%1)**2,()=>L([[-170,-170],[170,-170],[170,170],[-170,170],[-170,-170]],i%2?a:b,3)));each(3,i=>card((i-1)*160*(1-t),0,u,.93*(1-t)));star(0,0,23*h);break}
c.restore();if(label){c.textAlign='center';c.fillStyle=gold;c.font='19px Georgia';c.fillText(roster[n][0]+'   /   '+roster[n][1],350,35);c.font='16px Georgia';c.fillText('ABC'[v%3]+'   '+names[v],350,407)}}


function sound(a,out,v,start){
 function note(t,f,end,d,amp,type='sine'){
 const g=a.createGain(),s=type==='air'?a.createBufferSource():a.createOscillator(),b=start+t;
 let p;
 if(type==='air'){let h=a.createBiquadFilter();h.type='bandpass';h.Q.value=.8;s.buffer=a.createBuffer(1,Math.ceil(d*a.sampleRate),a.sampleRate);let data=s.buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;s.connect(h);h.connect(g);p=h.frequency}
 else{s.type=type;s.connect(g);p=s.frequency}
 p.setValueAtTime(f,b);p.exponentialRampToValueAtTime(end,b+d);
 g.gain.setValueAtTime(0,b);g.gain.linearRampToValueAtTime(amp,b+(type==='air'?d*.35:.006));g.gain.exponentialRampToValueAtTime(.0001,b+d);g.connect(out);s.start(b);s.stop(b+d)}
 const chirp=(t,f)=>{note(t,f,f*1.65,.105,.095);note(t+.084,f*1.53,f*.86,.115,.076)};
 const hit=(t,f)=>{note(t,f,f*.34,.096,.26,'triangle');note(t,3800,640,.083,.28,'air');note(t+.02,f*1.6,f*1.52,.19,.084)};

let f=[392,523,330,247,294,440,370,494,262,165][Math.floor(v/3)],j=v%3;
note(.015,230+v*15,2900,.49,.24,'air');
let beats=[[.38,.72,1,1.3],[.23,.45,.72,1.1,1.4],[.36,.75,1.06,1.18,1.3]][j];
if(v===13)beats=[.66,.94,1.22];if(v===18)beats=[.48,.72,.96];
beats.forEach((t,i)=>{let k=f*[1,1.5,2,2.5,3][i];if(v>=27||v===11)k=f*3/(1+i*.45);
if([4,6,8].includes(Math.floor(v/3)))hit(t,k*.65);else note(t,k*1.04,k,.47,.135,j===1?'triangle':'sine');
note(t,k*2,k*2,.29,.042)});
if(v>=27||v===10||v===2)note(1.03,176,36,.78,.27,'triangle');
if(v===15||v===0||v===2)chirp(.26,1180);
note(1.38,2600,210,.65,.13,'air');note(1.47,f*1.5,f*1.5,.61,.08)}

return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}},sound}})();
sources.partThree=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;
const n=Math.floor(v/5),a='#ffb677 #ffda80 #7ce9df #f793ac'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
const white='#fff5da',blush='#ff849b',blue='#86eaff',ink='#161229',sm=(s,d)=>(1-C(P*A(s,d)))/2
function glint(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,u)}
function mirror(j,f){c.save();c.scale(j,1);f();c.restore()}

{
const vj=v%5,rose='#ff878f',pine='#76dac8',night='#172239',honey='#ffcd75',plum='#542e52',ice='#e6fcff'
function dot(x,y,r,k){oval(x,y,r,r,k,true)}
function lit(x,y,r,k=gold){halo(x,y,3*r,k);star(x,y,r,k,u)}
function peak(x,y,s,k){at(x,y,0,s,()=>{path('M-126 0L-48 -71L-29 -59L6 -130L62 -45L82 -52L119 0Z',k,'#20304c');path('M-23 -72L6 -130L36 -84L13 -96L5 -81L-4 -93Z',k,k);path('M6 -130L62 -45L81 -52L119 0H32L13 -58L25 -72Z',k,k+'36')})}
function fir(x,y,s){at(x,y,0,s,()=>path('M-6 0V-14H-29L-12 -40H-23L-9 -63H-17L0 -98L17 -63H9L23 -40H12L29 -14H6V0Z',pine,'#163a43'))}
function sun(x,y,r){halo(x,y,r*1.8,honey);dot(x,y,r,'#d0644f');O(x,y,r,honey);each(5,i=>{let yy=r*i*.17,xx=Math.sqrt(r*r-yy*yy);L([[x-xx,y+yy],[x+xx,y+yy]],gold,2)})}
function royal(x,y,s,r=0){at(x,y,r,s,()=>{path('M-82 -35L-40 -5L0 -65L40 -5L82 -35L60 41H-60Z',gold,'#bf7436');path('M-60 41L-43 0L-21 39L0 -54L21 39L43 0L60 41Z',gold,'#6b3646');path('M-62 24H62V45H-62Z',gold,'#edb95e');for(let i=-2;i<=2;i++)dot(23*i,34,5,i%2?plum:ice);D.forEach(d=>dot(82*d,-36,6,gold));lit(0,-64,13)})}
function boat(x,y,r,s){at(x,y,r,s,()=>{path('M-110 -23Q0 8 110 -23L78 12Q23 32 -72 14Z',gold,'#93412e');L([[-78,-5],[0,9],[80,-5]],gold);path('M0 -14V-130Q-14 -81 -78 -26Z',ice,pine);path('M9 -18V-109L71 -25Z',white,'#42768a');L([[0,-135],[0,-7]],gold,4)})}
function swell(y,p=1){each(3,i=>trace(90,l=>[(l-.5)*510*p,y+i*13+6*S(l*27-u*2+i)],i?pine:ice,3-i))}
function gem(x,y,r,k){at(x,y,0,r,()=>{path('M0 -45L36 0L0 45L-36 0Z',ice,k);path('M0 -45V45L-36 0Z',ice,night+'aa');lit(-7,-10,9)})}
function vine(x,y,d,f){at(x,y,0,f,()=>{c.scale(d,1);trace(50,l=>[151*S(2*l),-235*l],gold,3);each(9,i=>{let l=i*.095+.13;at(151*S(2*l),-235*l,.9-1.4*l,1,()=>{for(let g of D)mirror(g,()=>path('M0 0Q0 -26 29 -30Q29 -8 0 0Z',gold,i%2?'#98613c':'#d8964b'))})})})}
let rise=sm(.01,.71),jump=B(.47,.74),snap=beat(.96,.09),fall=sm(1.61,.39)
c.translate(0,exit*85);c.shadowBlur=5
switch(v){
case 0:
sun(0,72-151*rise,93*rise)
for(let d of D)peak(d*(226-113*rise),69,1.32,d<0?pine:honey)
each(11,i=>fir((i-5)*44,92,.43+.31*C(i*3)));swell(103,rise)
each(3,i=>at(-300+sec*270-i*40,-83-27*S(u)-i*17,.17,.8,()=>path('M-33 -14Q-9 -15 0 0Q6 -16 38 -14Q12 -10 0 6Z',ice,ice)));break
case 1:
at(0,0,-.13+.2*S(u),1.59*rise,()=>{path('M-106 62Q-39 -130 118 -78Q58 42 -106 62Z',pine,night);c.save();c.clip(new Path2D('M-106 62Q-39 -130 118 -78Q58 42 -106 62Z'));sun(28,-19-27*h,46);peak(-31,32,.66,honey);each(6,i=>fir(i*24-64,48,.48));c.restore();trace(55,k=>[-162+291*k*sm(.37,1),101-203*k*sm(.37,1)+13*S(k*sm(.37,1)*P)],gold,3)})
break
case 2:
each(4,i=>{let f=sm(i*.18,.6);at((i-1.5)*99,120-240*(1-f),.09*S(i+u),f,()=>{path('M-42 -218Q0 -245 42 -218V0Q0 18 -42 0Z',honey,night);c.save();c.clip(new Path2D('M-42 -218Q0 -245 42 -218V0Q0 18 -42 0Z'));c.translate((1.5-i)*99,-74);sun(26,-78+26*S(u),83);peak(-47,11,1.2,pine);peak(85,12,.8,white);swell(22);c.restore()})});break
case 3:
sun(61,-45,90*rise);each(2,i=>{for(let d of D)fir(d*(131+i*73)+42*S(u+i),94,.98+i*.65)});swell(94,rise)
at(-342+565*sm(0,1.92),69+7*S(2*u),.07*C(2*u),1,()=>{path('M-122 -34Q0 6 122 -34Q88 36 0 24Q-96 36 -122 -34Z',honey,'#853a37');at(0,-17,-.72*C(3*u),1,()=>{L([[0,-55],[0,50]],gold,6);oval(0,49,9,21,honey,true)})});break
case 4:
peak(0,89,1.6*rise,ice)
for(let d of D)vine(0,129,d,rise)
each(14,i=>{let f=sm(i*.04,1.14);at(310*C(i*8)*(1-f)+135*C(i*.21+.2)*f,190-339*f+70*f*S(i*.21),u+i,.55,()=>path('M0 19Q-31 4 0 -29Q27 -1 0 19Z',honey,i%2?rose:'#b54f33'))});break
case 5:
for(let d of D)vine(0,132,d,sm(.34,1.01))
royal(0,-220+220*rise-21*B(.72,.32),1.42+.12*jump,-.36*(1-rise));spray(0,48,.72,gold,1.6);break
case 6:
each(5,i=>{let f=sm(.13*i,.54);at((i-2)*75,93+204*(1-f),0,f,()=>{let H=100+45*(2-Math.abs(i-2));path('M-36 30V-'+H+'H36V30Z',honey,plum);for(let j=-1;j<=1;j++)L([[j*26,-H],[j*26,-H-22]],gold,19);path('M-16 30V-13A16 16 0 0 1 16 -13V30Z',gold,night);lit(0,23-H,8)})});royal(0,-133,.75*sm(.91,.37));break
case 7:
each(3,i=>{let f=sm(i*.21,.7);at((i-1)*143,-232+264*f-28*B(.7+i*.21,.32),.18*(i-1)*f,1,()=>{c.scale(Math.abs(C(T*f))+.01,1);dot(0,0,72,'#8d522e');O(0,0,72,gold);O(0,0,61,honey);royal(0,4,.53)});spray((i-1)*143,99,.7+i*.21,honey,.5)});break
case 8:
at(0,0,-.17*(1-h),rise,()=>{path('M-164 -102H164V102H-164Z',gold,'#e9cfa2');each(5,i=>L([[-121,-49+24*i],[80+31*C(i),-49+24*i]],'#926e53',3));D.forEach(d=>L([[154*d,-102],[154*d,102]],white,15));at(61,35,u*(1-h),sm(.66,.28),()=>{dot(0,0,73,'#a5354d');O(0,0,62,gold);royal(0,0,.54)})});spray(61,35,.94,rose);break
case 9:
for(let d of D)mirror(d,()=>{path('M0 120L56 -67L84 -89L188 128Z',gold,plum);each(4,i=>L([[68,-49],[89+i*28,122]],'#cf8065',2))})
at(0,0,0,1,()=>{for(let d of D)mirror(d,()=>{let f=sm(.21,.83);at(210*f,0,.13*f,1,()=>{path('M0 -170H235V172Q133 93 0 175Z',gold,'#76233b');each(6,i=>L([[i*41,-163],[i*41,129]],'#b34754',8))})})});royal(0,-99,1.09*sm(.5,.68));break
case 10:
swell(81,rise);boat(-366+480*sm(.02,1.79),64+9*S(2*u),.12*S(u*2),1.55);each(6,i=>{let p=A(i*.21,.6);if(p>0&&p<1)dot(-325+422*sm(i*.21,1.72)-77*p,80-45*S(P*p),4,ice)});break
case 11:
for(let d of D)mirror(d,()=>{at(291-261*rise,0,-.37*(1-rise),1,()=>{path('M0 -64Q97 -55 197 -97V95Q76 47 0 64Z',pine,'#194953');each(5,i=>L([[23+31*i,-61],[23+31*i,61]],pine,1));L([[62,-61],[62,61]],gold,8)})})
at(0,0,-1.8*(1-h),1.23*sm(.43,.54),()=>{dot(0,0,82,night);O(0,0,82,gold);D.forEach(d=>oval(21*d,0,40,20,d<0?pine:gold,false,d*.61));lit(0,0,13+snap*21)});spray(0,0,.96,pine,1.2);break
case 12:
swell(95,rise);for(let d of D)mirror(d,()=>{at(151,65,0,rise,()=>{path('M-32 23L-15 -120H15L32 23Z',ice,'#335262');dot(0,-126,14,gold);L([[0,-122],[0,-181]],gold,3);path('M0 -180Q29 -196 58 -161L0 -146Z',pine,pine)})})
each(15,i=>{let x=(i-7)*21,y=12-64*(x/152)**2;at(x,y+211*(1-sm(.052*i,.51)),0,1,()=>{L([[-10,0],[10,0]],gold,10);L([[0,-79],[0,-4]],pine,2);L([[-11,-79],[11,-79]],ice,3)})});break
case 13:
sun(0,-49,95*rise);swell(90,rise);for(let d of D)boat(d*(393-258*rise),66+9*S(2*u+d),.11*S(2*u+d),.93)
each(2,i=>{let p=sm(.44+i*.34,.75);at((i?1:-1)*(136-272*p),-52-85*S(p*P),.3*C(p*P),.76,()=>{path('M-37 -22H37V22H-37Z',gold,white);L([[-37,-22],[0,4],[37,-22]],night);dot(0,3,6,rose)})});break
case 14:
at(0,108,0,rise,()=>{path('M-53 -21H53L97 68H-97Z',gold,night);path('M-33 -21L-18 -202H18L33 -21Z',ice,'#317679');path('M-42 -202H42L0 -238Z',gold,plum);dot(0,-179,17,gold);for(let d of D)mirror(d,()=>{let y=99*C(u*1.5);path('M0 -179L285 '+(-218+y*d)+'L285 '+(-131+y*d)+'Z',gold+'77',gold+'42')})});swell(122,rise);break
case 15:
each(5,i=>{let p=sm(.27+.23*i,.55);at(94*(i-2),-35+19*C(i+u)+137*p,1.1*p,.98-.34*p,()=>{card(0,0,0,1.23,rose);L([[-28,0],[28,0]],ice,4)})})
at(-315+630*sm(0,1.37),-42+33*S(u),.63-u,1.2,()=>{path('M0 -96Q72 -81 14 0Q80 72 0 92Q-80 72 -14 0Q-72 -81 0 -96Z',rose,plum);dot(0,0,8,gold);L([[0,0],[0,-102]],white,5);L([[0,0],[0,102]],white,5);lit(0,-103,15);lit(0,103,15)});break
case 16:
at(0,0,0,rise,()=>{dot(0,0,124,plum);O(0,0,124,rose);O(0,0,99,gold);each(12,(i,d)=>at(0,0,d,1,()=>L([[0,-105],[0,-117]],gold,4)));let r=5*sm(0,.85)-8*sm(.88,.83);L([[76*C(r),76*S(r)],[0,0],[-53*S(r*.4),-53*C(r*.4)]],ice,7);gem(0,0,.48,rose)});D.forEach(d=>at(194*d*rise,91*S(u+d),u*d,.84,()=>card(0,0,0,1.28,rose)));break
case 17:
each(7,i=>{let p=sm(.09*i,.45),r=sm(.76+.07*i,.41);at((i-3)*66+170*r,214-239*p+65*C(i)*r,r*4,1-r,()=>{card(0,0,.08*(i-3),.94,rose);L([[0,-99],[0,-45]],gold)})});at(-311+622*sm(.53,1.06),-85,.46,1.25,()=>{D.forEach(d=>at(0,0,d*(.41+.24*S(7*u)),1,()=>{O(-44,0,16,rose);path('M-30 0L65 -4L3 7Z',white,ice)}));dot(0,0,5,gold)});break
case 18:
at(0,0,0,rise,()=>{path('M-150 -86H150V86H-150Z',rose,night);each(6,i=>L([[-120,-58+i*21],[82+20*S(i),-58+i*21]],plum,6));gem(0,0,1.3,rose)})
each(13,i=>{let f=sm(.36+.06*i,.41);at(-144+24*i,-213+213*f,.2*S(i),f,()=>{path('M-12 -109H12V92L0 106L-12 92Z',rose,i%2?plum:'#8c3958');L([[0,-84],[0,72]],gold,1)})});lit(-155+310*sm(.84,.62),6,21);break
case 19:
for(let d of D)mirror(d,()=>{at(79+182*fall,0,d*.06,rise,()=>{path('M-78 -111Q0 -148 126 -97V119Q0 80 -78 106Z',gold,'#f2d7ad');each(7,i=>L([[-51,-67+19*i],[87+15*S(i),-66+19*i]],'#875e59',3))})})
each(6,i=>{let p=sm(.14+i*.09,.83);at((i%2?118:-118)*(1-p),23-111*p,-u,1-p,()=>path('M-27 -12H27V12H-27Z',plum,plum))});at(0,-79,0,sm(.57,.49),()=>{dot(0,0,72,night);O(0,0,72,rose);L([[-30,-30],[30,30]],rose,14);L([[30,-30],[-30,30]],rose,14)});break
}
ctx.restore()}

}

function sound(ac,out,i,start){
function tone(t,f,end,d,v=.12,type='sine',pan=0,attack=.008){
let o=type==='noise'?ac.createBufferSource():ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner(),s=start+t,h
if(type==='noise'){let b=ac.createBuffer(1,Math.ceil(d*ac.sampleRate),ac.sampleRate),q=b.getChannelData(0);for(let k=0;k<q.length;k++)q[k]=2*Math.random()-1;o.buffer=b;let filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.4;h=filter.frequency;o.connect(filter).connect(g)}
else{o.type=type;h=o.frequency;o.connect(g)}
h.setValueAtTime(f,s);h.exponentialRampToValueAtTime(end,s+d);p.pan.value=pan;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+attack);g.gain.exponentialRampToValueAtTime(.0001,s+d);g.connect(p).connect(out);o.start(s);o.stop(s+d)}
let noise=(t,f,e,d,v=.26,x=0)=>tone(t,f,e,d,v,'noise',x,d*.18),wood=(t,f,x=0)=>{tone(t,f,f*.65,.093,.21,'triangle',x);noise(t,2100,500,.051,.19,x)},bell=(t,f,d=.48,v=.14)=>[1,2.01,3.78].forEach((m,k)=>tone(t,f*m,f*m*.999,d/(1+k*.61),v/(1+k*2))),sea=(t,d)=>{noise(t,300,1150,d,.47);noise(t+.04,2400,530,d*.9,.26)},splash=t=>{noise(t,4600,310,.45,.52);for(let k=0;k<8;k++)tone(t+.03*k,214+k*41,473+k*79,.11,.065)}

const run=(n,f)=>{for(let k=0;k<n;k++)f(k)},air=(t,d)=>noise(t,440,2070,d,.24),hit=t=>{tone(t,170,36,.38,.36);noise(t,1210,170,.22,.21)},horn=(t,f,d)=>{tone(t,f*.91,f,d,.115,'triangle',0,.09);tone(t,2*f,2*f,d,.053,'sine',0,.09)}
switch(i){
case 0:wood(.7,176);air(.03,1.7);run(3,k=>tone(.51+k*.19,1470,860+k*115,.24,.139));break
case 1:noise(.06,1170,540,.57);tone(.38,410,824,.67,.105);bell(1.34,1230);break
case 2:run(4,k=>{wood(.59+k*.18,195+43*k);tone(.61+k*.18,294*2**(k/4),294*2**(k/4),.61,.084)});break
case 3:sea(.04,1.91);run(3,k=>{wood(.14+k*.61,163);splash(.24+k*.61)});break
case 4:air(.13,1.44);run(14,k=>noise(.23+.09*k,4500,1270,.14,.16));bell(1.54,886);break
case 5:noise(.11,330,2010,.6);hit(.71);bell(.72,662,.94);bell(.75,994,.91);break
case 6:run(5,k=>wood(.6+.13*k,155+k*18));horn(1.08,196,.82);horn(1.21,294,.72);break
case 7:run(3,k=>{let t=.7+.21*k;bell(t,1356+295*k);wood(t+.26,355);bell(t+.29,2056,.19,.04)});break
case 8:noise(.11,3200,400,.48);hit(.94);wood(.98,235);noise(1.1,344,1070,.31);break
case 9:noise(.21,197,1200,.82);run(3,k=>horn(.56+k*.21,[262,330,392][k],1));break
case 10:sea(.01,1.93);splash(.56);tone(.81,877,422,.61,.07);break
case 11:run(2,k=>{wood(.67+.08*k,194+81*k);bell(.94+.08*k,493+248*k,.82)});hit(.95);break
case 12:run(15,k=>{wood(.51+.052*k,120+21*k);tone(.51+.052*k,222+41*k,210+41*k,.18,.046)});break
case 13:run(2,k=>{air(.44+.34*k,.43);bell(1.18+.34*k,587+293*k)});break
case 14:sea(0,2);horn(.17,164,.57);horn(.91,123,.85);break
case 15:run(5,k=>{noise(.09+.14*k,5200,620,.18);tone(.15+.14*k,932,120,.41,.11,'triangle')});break
case 16:run(12,k=>wood(.08+.131*k,k%2?416:270));tone(.89,143,960,.87,.076);break
case 17:run(7,k=>{let t=.79+k*.086;noise(t,7430,1300,.054,.33);tone(t,2430,800,.076,.058)});break
case 18:run(13,k=>wood(.77+k*.06,134+65*Math.sin(k)));noise(.77,980,328,.82);break
case 19:run(6,k=>noise(.14+.09*k,3450,317,.25));hit(1.06);tone(1.07,418,82,.77,.18,'triangle');break
}}

return {draw(c,v,t){ctx=c;try{draw(v,t)}finally{ctx=null}},sound}})();
const cache=new Map(),sr=48000;
function synth(id){
let seed=123+id*379,R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1),N=sr*2,l=new Float32Array(N),r=new Float32Array(N),tau=Math.PI*2,pi=Math.PI,s=Math.sin;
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
case 0:repeat(3,i=>{let t=.17+.13*i;tone(t,.074,685+i*210,685+i*210,.19,0,.004,2,1.25);let q=.7+.31*i;noise(q-.19,.21,440,3800,.38,p=>(i-1)*(1-p),.124,1.4);snap(q,0);tone(q,.23,216,50,.52)});tone(1.34,.41,1630,815,.127);break
case 1:repeat(5,i=>{let x=p=>Math.max(-1,Math.min(1,2*p-1)),t=i*.11;noise(t,1.31,530,1990,.082,x,.26,1.5);repeat(5,j=>wing(t+.22*j,-.78+j*.37));let f=1160+110*i;tone(t+.45,.082,f,f*1.74,.093,-.34);tone(t+.54,.108,f*1.45,f*.77,.089,.31)});break
case 2:[392,587,784,880,1175,987,739,659,988,1175].forEach((f,i)=>{let x=.64*s(i*2.4);ping(.12+i*.124,f,x);tone(.28+i*.124,.37,f*2,f*1.996,.061,-x)});tone(.05,1.83,146,147,.125,0,.62,1);break
case 3:repeat(6,i=>{body(.09+i*.11,259+i*22,.68*s(i),.45);noise(.095+i*.11,.136,3150,1360,.12)});noise(.65,.51,1130,4780,.29,0,.27,2.8);[196,294,392,494].forEach((f,i)=>horn(.82+i*.065,.86-i*.052,f,i*.28-.42));break
case 4:[.28,.79,1.3].forEach((t,i)=>{let j=i===1?-1:1;tone(t,.087,1480,621,.115,j*.63);noise(t+.105,.31,1300,470,.26,p=>j*(p*1.6-.8),.096,3);body(t+.45,129,j*.62,.44);body(t+.491,160,j*.63,.24)});paint(.035,.31,-.59,(u,p)=>.188*s(pi*p)*s(tau*(531+178*s(pi*p))*u+1.5*s(tau*567*u)));break
case 5:noise(.03,.66,320,4600,.43,0,.39,1.6);body(.655,129,0,1.41);tone(.66,.39,168,40,.65);repeat(8,i=>{let f=579+R()*152;ping(.673+i*.039,f*2.21,s(i*4)*.74);noise(.68+i*.039,.081,4300,720,.149,.74*s(i*4))});break
case 6:repeat(29,i=>noise(.03+i*.016,.048,4900+R()*1600,2143,.27,R()*.56,.003,4));tone(.38,.53,264,829,.21,p=>p*1.5-.75,.032,2,2.5);tone(.44,.78,688,151,.25,p=>.7-p*1.4,.26,1.4);body(1.21,272,0);[711,1187,1810,2898].forEach(f=>tone(1.21,.67,f,f*.997,.19));noise(1.22,.5,4100,2380,.29);break
case 7:repeat(3,i=>wing(.04+i*.39,0));horn(.14,.39,261,-.46);horn(.5,.37,392,.43);[261,329,392,523].forEach((f,i)=>horn(.89,.78,f,.36*i-.54));ping(1.05,1319,.11);break
case 8:repeat(14,i=>{let x=.71*s(i*.69);noise(.064+i*.102,.109,6400,870,.28,x,.018,3);body(.133+i*.102,445+R()*89,x,.29)});pluck(.67,330,-.33);pluck(1.22,494,.34);break
case 9:repeat(3,i=>{let t=.32+.415*i,x=i*.61-.61;tone(t-.311,.301,503,1559,.145,x,.089,1);noise(t,.42,352,99,.61,x,.003,4);tone(t,.39,121,39,.54,x);repeat(34,j=>noise(t+.016*j,.021,4500+R()*2000,1910,.21+.14*R(),x+.31*R(),.001,6))});break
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
"02":["fifth",4,2], // Orion
"13":["third",20,3], // United Accord
"08":["encore",60,4], // Red Dot XL
"14":["encore",36,5], // Prism Guard
"48":["next51",50,6], // Galactic Toss XL
"01":["next51",43,7], // Coronation
"23":["next51",4,8], // Embroidery Hoop
"86":["extras16",15,9], // Golden Willow III
"55":["extras16",5,10], // Ring Runner
"07":["revisit",5,11], // Dust Wake
"22":["revisit",13,12], // Magnetic Trap
"19":["revisit",18,13], // Mirror River
"43":["studio52",13,14], // Escape the Reel
"21":["studio52",29,15], // Workers’ Dawn
"38":["studio52",31,16], // Gravity Snack
"57":["studio52",50,17], // Summit Drive
"11":["studio52",51,18], // Triplicate
"15":["winter51",50,19], // Porcelain Waltz
"84":["winterEncore",8,20], // Frost Lace
"110":["fiveScenes",0,21], // The Big Catch
"bh10":["motionFive",3,22], // Midnight Pickup
"36":["partTwo",5,23], // Counterweight
"03":["howardThree",2,24], // Winter Scarf
"06":["third",30,25], // True North
"04":["zoe",11,26], // Hypnosis
"45":["partThree",0,27], // Last Light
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
  const b=ac.createBuffer(2,96000,48000);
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
window.FateReviewedTakes={draw,schedule,play,ids:Object.keys(takes),handles:id=>Object.hasOwn(takes,id),newSound:id=>Object.hasOwn(takes,id)&&!['06','07','14','22','84'].includes(id)};
})();
// Studio 23
(()=>{const prev=window.FateReviewedTakes,src={},mixes=new Map();
src["17"]=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
const clips={};function drawEncoreChoice(ctx,id,t,w,h,j=0){
ctx.save();try{ctx.clearRect(0,0,w,h);ctx.translate(w/2,h/2);let scale=Math.min(w/700,h/430);ctx.scale(scale,scale);
const c=ctx,clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>1-(1-clamp(x))**3,T=Math.PI*2,P=Math.PI,S=Math.sin,C=Math.cos,u=t*T,m=ease(t*3),h1=ease((t-.35)*4),sec=t*2,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),D=[-1,1],fade=(z,f)=>{c.save();c.globalAlpha*=clamp(z);f();c.restore()},trace=(N,f,k,w=1.6)=>L(Array.from({length:N},(_,i)=>f(i/(N-1))),k,w),a=id==='10'?'#daabff':'#ffb382',b='#ffe586',gold='#ffe19b',white='#fff3db';
ctx.globalAlpha*=clamp(10*t)*clamp(8*(1-t));ctx.lineJoin=ctx.lineCap='round';ctx.shadowColor=a;ctx.shadowBlur=6;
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
if(id==='81'){const j=0,W=white,a='#ffcd90',exit=A(1.56,.42)**2,beat=(s,d)=>Math.exp(-(((sec-s)/d)**2)),sm=(s,d)=>(1-C(P*A(s,d)))/2;c.shadowColor=a;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function shell(x,y,r,size,k=a){at(x,y,r,size,()=>{path('M-53 7Q-45 -30 0 -32Q46 -30 53 7Q16 26 -53 7Z',gold,'#433043');trace(32,p=>[88*p-44,5-28*S(P*p)],k);each(9,i=>{let d=(i+.5)*P/9;L([[45*C(d),4-27*S(d)],[51*C(d),5-36*S(d)]],gold,3)});L([[-17,2],[-3,-1],[8,0]],k,1.5)})}
function steam(x,y,l){each(3,i=>{let p=(t*2+i*.33)%1;fade(l*S(p*P),()=>trace(16,q=>[x+(i-1)*31+9*S(7*q+u*3+i),y-49*p-55*q],W,1.6))})}

const landings=[
[[-246,-86],[185,-123],[-158,114],[251,55],[-33,-122]],
[[-235,82],[234,89],[-175,-95],[172,-99],[0,-140]],
[[-242,-112],[-144,67],[30,-105],[230,-54],[170,135]],
[[246,-118],[-247,108],[184,64],[-179,-71],[4,-136]],
[[-248,31],[249,-25],[-120,-125],[117,-124],[0,118]]
][j],lid=E(.28,.82),boil=1-E(.92,.7);
steam(0,-15,m*boil)
at(0,38+54*exit,.026*S(9*u)*boil,1.26*m,()=>{
D.forEach(d=>oval(d*115,7,22,12,gold));path('M-118 -18H118L89 94H-89Z',a,'#302037')
trace(57,k=>[200*k-100,66+12*S(P*k)],gold,2)
oval(0,-18,120,16,'#673d3b',true);oval(0,-18,120,16,gold)
each(10,i=>{let r=(t*4+.382*i)%1;fade(boil*S(P*r),()=>O(90*S(i*7),-15-r*48,2+6*r,white))})
fade(1-E(.56,.58),()=>at(181*lid,-34-94*B(.28,1.13),4.6*lid,1,()=>{path('M-117 0Q-88 -41 0 -41Q85 -41 117 0Z',a,'#35233b');oval(0,0,118,10,gold);O(0,-51,11,gold)}))
})
each(5,i=>{let start=.29+.14*i,p=A(start,.86),[x,y]=landings[i],land=beat(start+.86,.065),f=sm(start,.86)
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
const impact=Math.exp(-(((sec-.93)/.13)**2));let tilt=twist+(j===1?.66*(1-h1):j===2?.25*S(u*2):j===4?1.17*(1-h1):0)
lens(0,0,(size+.06*impact)*h1,tilt);burst(0,0,A(.93,.8),gold,39,287);halo(0,0,1+74*impact,white);
if(j===2||j===4)fade(B(.93,.86),()=>oval(0,0,303*E(.93,.86),163*E(.93,.86),a,false,tilt))
if(j===3)fade(B(.91,.64),()=>at(0,0,tilt,1,()=>L([[-322,0],[322,0]],white,4)))
}
}finally{ctx.restore()}}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;
const n=Math.floor(v/5),a='#95dcff #97e6d4 #ffa47a #e2a0ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
const white='#fff5da',blush='#ff849b',blue='#86eaff',ink='#161229',sm=(s,d)=>(1-C(P*A(s,d)))/2
function glint(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,u)}
function mirror(j,f){c.save();c.scale(j,1);f();c.restore()}

{
const fog='#9df5e2',pale='#e5fbff',dark='#112338',coat='#245565',berry='#b94c64',pink='#ff9faf',sea='#59cfdb',amber='#ffcc76',lav='#b0a6ff'
const l=sm(.55,.68),rise=sm(.02,.64),drift=sm(.03,1.86),sink=sm(1.61,.39)
function dot(x,y,r,k){oval(x,y,r,r,k,true)}
function gleam(x,y,r,k=gold){halo(x,y,r*3,k);star(x,y,r,k,.32*u)}

const k=v%5,red='#e74f5f',black='#180f24',cream='#ffebba',jade='#57cda4',blue='#4c84bd',wine='#812639'

let pull=sm(.12,.92),clash=sm(.67,.36),kick=B(.83,.48)
const inkBlue='#30315c',vio='#aa86f8',minty='#74f7ce'
function cut(d,fill,stroke=gold,w=2){let p=new Path2D(d);c.fillStyle=fill;c.fill(p);c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}

function pair(f){for(let d of D)mirror(d,()=>f(d))}

const lime='#d3ff85',pine='#196255',night='#101c36',ice13='#94edff',bronze='#ac572f',coral='#ff805d',honey='#ffdc8c',iris='#7675cb'
let enter=sm(.04,.48),turn=sm(.41,.83),snap=sm(.82,.21),late=sm(1.1,.56),travel=sm(.03,1.91)
c.shadowBlur=2
function grad(y,h,...ks){let g=c.createLinearGradient(0,y,0,h);ks.forEach((k,i)=>g.addColorStop(i/(ks.length-1),k));return g}
function poly(pts,k,s=cream,w=1.6){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=k;c.fill();c.strokeStyle=s;c.lineWidth=w;c.stroke()}
function reward(x,y,r,s){at(x,y,r,s,()=>{cut('M-44 -64H44V64H-44Z',grad(-64,64,blue,night),cream,3);cut('M-36 -55H36V55H-36Z',night,amber,1);each(5,(i,a)=>at(0,0,a,1,()=>poly([[0,-34],[8,-10],[0,0],[-8,-10]],i%2?honey:cream,honey)));for(let d of D)L([[-27,44*d],[27,44*d]],red,4)})}
function shard(i,a,r,z){at(r*C(a),r*S(a),a+z*3,1,()=>{poly([[-24,-12],[22,-22],[12,12],[-11,19]],i%2?pine:jade,lime);poly([[-24,-12],[22,-22],[0,0]],fog,jade)})}
function spray13(x,y,start,k,sz=1){let r=A(start,.63);fade(1-r,()=>each(21,(i,a)=>{let X=x+sz*(62+i%5*31)*r*C(a),Y=y+sz*(r*r*149-r*(111+i%7*31));at(X,Y,a+r*4,sz*(1-r)*.87,()=>cut('M0 -14Q10 7 0 8Q-8 7 0 -14Z',k,pale,1))}))}
function sea13(y,sz=1){for(let i=0;i<3;i++)at(0,y+i*17,0,sz,()=>{let w=270-i*27;let points=Array.from({length:71},(_,j)=>[-w+j*w/35,8*S(j*.37-u*3+i)+4*C(j*.13+i)]);poly([...points,[w-25,14],[0,22],[25-w,14]],[coat,blue,night][i],coat);L(points,i===0?pale:sea,2.6)})}
function spark13(x,y,r,k){if(r>.2)gleam(x,y,r,k)}
function square13(x,y,s,r){at(x,y,r,s,()=>{cut('M-46 -46H46V46H-46Z',grad(-46,46,pine,night),lime,2.6);cut('M0 -34L34 0L0 34L-34 0Z',jade,fog);cut('M0 -34V34L34 0Z',coat,lime);})}

const mint='#85ffd3',leaf='#6dbe72',rust='#963432',sunny='#ffba48',stone='#a78c6a'
let open14=sm(.12,.61),fall=sm(.9,.72),go=sm(.04,1.83)

const sand='#ffe0a2',water15='#12b6bc',rose15='#fe6c76',purple15='#452858',bark='#75432f'
let bloom15=sm(.03,.63),after15=sm(1.28,.53)

function spark16(x,y,r,k){if(r>.2)gleam(x,y,r,k)}
function core(x,y,r,k=lime){if(r<.2)return;halo(x,y,r*3.7,k);dot(x,y,r,k);dot(x-r*.16,y-r*.16,r*.66,pale)}
function trail16(fn,q,k,w=7,len=.17){let [x,y]=fn(q);c.save();c.globalCompositeOperation='lighter';each(29,i=>{let [X,Y]=fn(q-i*len/29);fade(.69*(1-i/29),()=>dot(X,Y,w*(1-i/32),k))});core(x,y,w,k);c.restore()}
function burst16(x,y,start,k,n=25){let q=A(start,.69);fade(1-q,()=>each(n,(i,a)=>{let r=q*(79+117*(.5+.5*C(39*i)));L([[x+r*C(a),y+r*S(a)],[x+r*.88*C(a),y+r*.88*S(a)]],k,1+i%3);dot(x+r*C(a),y+r*S(a),2,k)}))}
function orbital(x,y,r,a,j){at(x,y,a,r,()=>{let fn=p=>[165*C(T*p),59*S(T*p)];fade(.32,()=>trace(88,fn,j?fog:lime,2));trail16(fn,t*2.1+j*.34,j===1?ice13:lime,9,.23)})}
function nucleus(r){at(0,0,u,Math.max(.001,r),()=>{halo(0,0,84,lime);each(7,(i,a)=>{let x=22*C(a),y=22*S(a);dot(x,y,13,i%2?pine:jade);O(x,y,13,fog);dot(x-3,y-4,5,cream)});core(0,0,16,lime)})}
function surge(x,y,r,s,col=sea){at(x,y,r,s,()=>{
cut('M-228 94Q-115 92 -42 -35C27 -165 172 -133 182 -26Q133 -78 95 -27Q44 54 196 94Q25 137 -228 94Z',grad(-112,112,col,coat,night),col,3)
each(5,i=>trace(40,b=>[-198+i*36+225*b,96-169*b*b+18*S(4*b+i*.22)+9*i],i===0?pale:col,2))
each(17,i=>{let a=i*.137;dot(80+92*C(a),-34-76*S(a)+4*S(u*4+i),7+7*S(a),pale)})
each(15,i=>{let q=(t*2+i*.129)%1;fade(1-q,()=>dot(144+94*q,-68+93*q*q+19*C(i),2+i%4,pale))})})}
function pierce(x,y,r,s){at(x,y,r,s,()=>{
cut('M-260 -5L-46 -7L-46 7L-260 5Z',bronze,honey)
cut('M-78 0L-32 -22L53 0L-32 22Z',cream,amber);poly([[-78,0],[53,0],[-32,22]],coral,honey)
each(5,i=>L([[-231+i*9,-8],[-235+i*9,8]],coral,5));spark13(48,0,12,honey)})}
function wreath(z,s=1,k=honey){pair(()=>at(0,0,0,s,()=>{
function pt(b){return [12+161*S(b*2.76),143-293*b]}
trace(55,b=>pt(b*z),k,4)
each(11,i=>{let a=(i+.2)/11,[x,y]=pt(a),f=Math.atan2(-293,445*C(a*2.76))
for(let d of D)at(x,y,f+d*.58,Math.max(0,Math.min(1,(z-a)*10)),()=>{cut('M0 0Q9 -27 57 0Q20 22 0 0Z',d>0?k:bronze,cream,1.3);L([[0,0],[42,0]],bark,1)})})}))}
function shield(s,r,kind=0){at(0,0,r,s,()=>{c.scale(.82,1)
let metal=grad(-130,131,cream,amber,bronze,honey)
dot(0,0,130,metal);O(0,0,130,cream);dot(0,0,108,kind===1?inkBlue:wine);O(0,0,109,bark);O(0,0,101,amber)
each(30,(i,a)=>dot(119*C(a),119*S(a),3.6,bark))
each(kind===2?16:8,(i,a)=>at(0,0,a,1,()=>{poly([[20,0],[44,-12],[i%2&&kind===2?64:93,0],[44,12]],metal,honey);L([[38,0],[72,0]],bronze,2)}))
dot(0,0,32,metal);O(0,0,33,cream);dot(-8,-10,8,cream)
c.save();c.beginPath();c.arc(0,0,130,0,T);c.clip();at(-250+500*sm(.57,.83),0,.43,1,()=>{c.fillStyle='#fff9ca55';c.fillRect(-19,-199,38,398);c.fillRect(26,-199,8,398)});c.restore()})}
let z16=sm(.48,.97),kick16=B(.81,.54)

const copper='#bd653a',scarlet='#dc303b',sun17='#ffad39',chalk='#fff5c6'
let j17=v%5,sec17=2*t
function clamp17(x){return Math.max(0,Math.min(1,x))}
function ease17(x){return 1-(1-clamp17(x))**3}
function glow17(x,y,r,k){if(r>.1){halo(x,y,r*2,k);dot(x,y,r,k);dot(x,y,r*.67,cream)}}

const clock21=2*t,hit21=[1.48,1.44,1.52][v],seal21=sm(hit21-.05,.24)
function pose21(i,time){
let a=i*T/3,p=clamp17(time/hit21),x,y,z,r,tilt
let fold=clamp17((time-hit21+.28)/.28)

if(v===0){
let h=a+4*time+time*time*3.8
let pulse=1-.68*Math.exp(-(((time-.74)/.125)**2))
x=222*C(h)*pulse;y=(86*S(h*2)+33*S(h-1))*pulse
r=-.74*h+1.15*S(8*time+i);z=C(h);tilt=C(h*1.3)
}else if(v===1){
let b=(time+.105*i)/.305,j=Math.floor(b),m=b-j
let g=m<.66?1-(1-m/.66)**3:1
let pos=n=>[[-210,-86],[186,105],[185,-106],[-209,92],[0,-116],[207,65],[-180,64]][((n+i*2)%7+7)%7]
let A=pos(j),B=pos(j+1)
x=A[0]+(B[0]-A[0])*g;y=A[1]+(B[1]-A[1])*g-36*S(P*g)
r=(j+g)*P/2+.16*S(i+j)+.34*S(P*g);z=S(a+time*6);tilt=C(P*g)
}else{
let h=a+time*3.3+7*time*time
let width=1-.44*p+.17*S(9*time),b=.58*S(4.1*time)
let X=216*width*C(h),Y=88*width*S(h)
x=X*C(b)-Y*S(b);y=X*S(b)+Y*C(b);z=S(h);tilt=C(h+.4)
r=-h*.61+.37*S(7*time+i)
}
let f=1-fold*fold
return [x*f,y*f,r*f+Math.round(r/(P/2))*P*.5*(1-f),(.27+.73*Math.abs(tilt))*(1.13+.27*z),z]
}
for(let i of [0,1,2].sort((a,b)=>pose21(a,clock21)[4]-pose21(b,clock21)[4])){
let col=[mint,lime,amber][i],p=pose21(i,clock21)
if(clock21<hit21+.04){
for(let n=6;n>0;n--){let [x,y,r,w]=pose21(i,clock21-.013*n)
fade(.125*(1-n/7)*(1-seal21),()=>at(x,y,r,1,()=>{c.scale(w,1.13);cut('M-46 -46H46V46H-46Z',pine,col,3)}))}
}
if(seal21<1)fade(1-seal21,()=>at(p[0],p[1],p[2],1-.35*seal21,()=>{
c.scale(p[3],1.14+.24*p[4]);cut('M-49 -49H49V49H-49Z',grad(-49,49,pine,night),col,3)
poly([[0,-37],[37,0],[0,37],[-37,0]],jade,fog);poly([[0,-37],[37,0],[0,37]],coat,col)
}))
}
function finish22(q){if(!q)return
let s=1.72,spin=0
fade(q,()=>at(0,0,spin,s*(.72+.28*q+(.14*S(P*q))),()=>{
cut('M-93 -93H93V93H-93Z',grad(-93,93,pine,night,black),honey,4)
pair(()=>{each(2,i=>at(0,0,i*P,1,()=>L([[55,-80],[80,-80],[80,-55]],mint,4)))})
O(0,0,61,lime);L([[-46,46],[46,-46]],lime,9);L([[-46,46],[46,-46]],pale,2)
pair(()=>L([[-93,0],[-80,0]],amber,4))
}))}
finish22(seal21)
}
ctx.restore()}
function sound(ac,out,i,start){
if(i===20){let src=ac.createBufferSource();src.buffer=clips[4];src.connect(out);src.start(start);return}
function tone(t,f,end,d,v=.12,type='sine',pan=0,attack=.008){
let o=type==='noise'?ac.createBufferSource():ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner(),s=start+t,h
if(type==='noise'){let b=ac.createBuffer(1,Math.ceil(d*ac.sampleRate),ac.sampleRate),q=b.getChannelData(0);for(let k=0;k<q.length;k++)q[k]=2*Math.random()-1;o.buffer=b;let filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.4;h=filter.frequency;o.connect(filter).connect(g)}
else{o.type=type;h=o.frequency;o.connect(g)}
h.setValueAtTime(f,s);h.exponentialRampToValueAtTime(end,s+d);p.pan.value=pan;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+attack);g.gain.exponentialRampToValueAtTime(.0001,s+d);g.connect(p).connect(out);o.start(s);o.stop(s+d)}
let noise=(t,f,e,d,v=.26,x=0)=>tone(t,f,e,d,v,'noise',x,d*.18),wood=(t,f,x=0)=>{tone(t,f,f*.65,.093,.21,'triangle',x);noise(t,2100,500,.051,.19,x)},bell=(t,f,d=.48,v=.14)=>[1,2.01,3.78].forEach((m,k)=>tone(t,f*m,f*m*.999,d/(1+k*.61),v/(1+k*2))),sea=(t,d)=>{noise(t,300,1150,d,.47);noise(t+.04,2400,530,d*.9,.26)},splash=t=>{noise(t,4600,310,.45,.52);for(let k=0;k<8;k++)tone(t+.03*k,214+k*41,473+k*79,.11,.065)}
const run=(n,f)=>{for(let k=0;k<n;k++)f(k)},air=(t,d)=>noise(t,440,2070,d,.24),hit=t=>{tone(t,170,36,.38,.36);noise(t,1210,170,.22,.21)},horn=(t,f,d)=>{tone(t,f*.91,f,d,.115,'triangle',0,.09);tone(t,2*f,2*f,d,.053,'sine',0,.09)}
switch(i){
default:{
const sr=ac.sampleRate,buf=ac.createBuffer(2,2*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=179+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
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
if(i===0){
const scale=[659.25,987.77,1318.5,1661.22,1975.54,1318.5,987.77,830.61,659.25]
scale.forEach((f,j)=>{
let t=.06+.2*j-.006*j*j
modal(t,f,.14,Math.cos(j*2)*.84,.51,[1,2.713,4.08,5.38])
wind(t,.045,6300,1800,.11,0)})
wind(.08,.7,300,2490,.5,p=>1.6*p-.8)
wind(.73,.61,3600,228,.48,p=>.8-1.6*p)
layer(.67,.34,0,(x,p)=>.16*S(tau*(110*x+238*x*x))*S(p*Math.PI))
modal(1.48,329.63,.37,0,.48,[1,2.001,3,5.017])
modal(1.51,493.88,.19,-.4,.42,[1,2.72])
}else if(i===1){
for(let j=0;j<3;j++)for(let n=1;n<6;n++){
let t=n*.305-j*.105;if(t>1.23)continue
let pan=[-.7,.05,.7][j]
wind(t,.135,240,3440,.36,pan)
modal(t+.133,370+j*118,.19,pan,.06,[1,1.49,3.17])
wind(t+.132,.034,7400,1920,.61,pan)
modal(t+.165,145+j*22,.24,pan,.093,[1,2.43])
}
for(let j=0;j<8;j++){let t=1.22+.026*j;modal(t,431-j*29,.13,0,.038,[1,1.84,3.6])}
wind(1.43,.07,5900,327,.84,0)
layer(1.44,.31,0,(x,p)=>.55*Math.exp(-p*6)*S(tau*(55*x+2.7*(1-Math.exp(-x*81)))))
modal(1.49,181,.29,0,.38,[1,2.71,4.11])
}else{
;[110,164.81,220,261.63,329.63].forEach((f,j)=>{
for(let d of [-1,1]){
let phase=j*1.23+d
layer(.025*j,1.52-.025*j,d*.58,(x,p)=>{
let a=tau*f*(x+.002*d*x-.013*(1-Math.exp(-10*x)))+.041*S(33*x+phase)+phase
return .072*(S(a)+.39*S(2*a)+.32*S(3*a)+.17*S(5*a))*p**.7*Math.min(1,(1-p)*41)
})}})
wind(.02,1.49,134,1720,.38,p=>.85*S(p*tau*2))
for(let j=0;j<5;j++)wind(.05+j*.29,.26,2250,291,.31,j%2?.66:-.66)
layer(1.52,.48,0,(x,p)=>.49*S(tau*(45*x+.83*(1-Math.exp(-22*x))))*Math.exp(-5*p))
modal(1.527,220,.26,0,.46,[1,1.5,2,2.995])
}
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=Math.tanh(ch[j]*2.2)*.78
let src=ac.createBufferSource();src.buffer=buf;src.connect(out);src.start(start);break}

}}


return {k:-3,draw(c,t){ctx=c;try{draw(1,t)}finally{ctx=null}},sound}})();
src["27"]=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
const clips={};function drawEncoreChoice(ctx,id,t,w,h,j=0){
ctx.save();try{ctx.clearRect(0,0,w,h);ctx.translate(w/2,h/2);let scale=Math.min(w/700,h/430);ctx.scale(scale,scale);
const c=ctx,clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>1-(1-clamp(x))**3,T=Math.PI*2,P=Math.PI,S=Math.sin,C=Math.cos,u=t*T,m=ease(t*3),h1=ease((t-.35)*4),sec=t*2,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),D=[-1,1],fade=(z,f)=>{c.save();c.globalAlpha*=clamp(z);f();c.restore()},trace=(N,f,k,w=1.6)=>L(Array.from({length:N},(_,i)=>f(i/(N-1))),k,w),a=id==='10'?'#daabff':'#ffb382',b='#ffe586',gold='#ffe19b',white='#fff3db';
ctx.globalAlpha*=clamp(10*t)*clamp(8*(1-t));ctx.lineJoin=ctx.lineCap='round';ctx.shadowColor=a;ctx.shadowBlur=6;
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
if(id==='81'){const j=0,W=white,a='#ffcd90',exit=A(1.56,.42)**2,beat=(s,d)=>Math.exp(-(((sec-s)/d)**2)),sm=(s,d)=>(1-C(P*A(s,d)))/2;c.shadowColor=a;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function shell(x,y,r,size,k=a){at(x,y,r,size,()=>{path('M-53 7Q-45 -30 0 -32Q46 -30 53 7Q16 26 -53 7Z',gold,'#433043');trace(32,p=>[88*p-44,5-28*S(P*p)],k);each(9,i=>{let d=(i+.5)*P/9;L([[45*C(d),4-27*S(d)],[51*C(d),5-36*S(d)]],gold,3)});L([[-17,2],[-3,-1],[8,0]],k,1.5)})}
function steam(x,y,l){each(3,i=>{let p=(t*2+i*.33)%1;fade(l*S(p*P),()=>trace(16,q=>[x+(i-1)*31+9*S(7*q+u*3+i),y-49*p-55*q],W,1.6))})}

const landings=[
[[-246,-86],[185,-123],[-158,114],[251,55],[-33,-122]],
[[-235,82],[234,89],[-175,-95],[172,-99],[0,-140]],
[[-242,-112],[-144,67],[30,-105],[230,-54],[170,135]],
[[246,-118],[-247,108],[184,64],[-179,-71],[4,-136]],
[[-248,31],[249,-25],[-120,-125],[117,-124],[0,118]]
][j],lid=E(.28,.82),boil=1-E(.92,.7);
steam(0,-15,m*boil)
at(0,38+54*exit,.026*S(9*u)*boil,1.26*m,()=>{
D.forEach(d=>oval(d*115,7,22,12,gold));path('M-118 -18H118L89 94H-89Z',a,'#302037')
trace(57,k=>[200*k-100,66+12*S(P*k)],gold,2)
oval(0,-18,120,16,'#673d3b',true);oval(0,-18,120,16,gold)
each(10,i=>{let r=(t*4+.382*i)%1;fade(boil*S(P*r),()=>O(90*S(i*7),-15-r*48,2+6*r,white))})
fade(1-E(.56,.58),()=>at(181*lid,-34-94*B(.28,1.13),4.6*lid,1,()=>{path('M-117 0Q-88 -41 0 -41Q85 -41 117 0Z',a,'#35233b');oval(0,0,118,10,gold);O(0,-51,11,gold)}))
})
each(5,i=>{let start=.29+.14*i,p=A(start,.86),[x,y]=landings[i],land=beat(start+.86,.065),f=sm(start,.86)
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
const impact=Math.exp(-(((sec-.93)/.13)**2));let tilt=twist+(j===1?.66*(1-h1):j===2?.25*S(u*2):j===4?1.17*(1-h1):0)
lens(0,0,(size+.06*impact)*h1,tilt);burst(0,0,A(.93,.8),gold,39,287);halo(0,0,1+74*impact,white);
if(j===2||j===4)fade(B(.93,.86),()=>oval(0,0,303*E(.93,.86),163*E(.93,.86),a,false,tilt))
if(j===3)fade(B(.91,.64),()=>at(0,0,tilt,1,()=>L([[-322,0],[322,0]],white,4)))
}
}finally{ctx.restore()}}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;
const n=Math.floor(v/5),a='#95dcff #97e6d4 #ffa47a #e2a0ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
const white='#fff5da',blush='#ff849b',blue='#86eaff',ink='#161229',sm=(s,d)=>(1-C(P*A(s,d)))/2
function glint(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,u)}
function mirror(j,f){c.save();c.scale(j,1);f();c.restore()}

{
const fog='#9df5e2',pale='#e5fbff',dark='#112338',coat='#245565',berry='#b94c64',pink='#ff9faf',sea='#59cfdb',amber='#ffcc76',lav='#b0a6ff'
const l=sm(.55,.68),rise=sm(.02,.64),drift=sm(.03,1.86),sink=sm(1.61,.39)
function dot(x,y,r,k){oval(x,y,r,r,k,true)}
function gleam(x,y,r,k=gold){halo(x,y,r*3,k);star(x,y,r,k,.32*u)}
function fish(x,y,r,s,k){at(x,y,r,s,()=>{let wag=.5*S(5*u+x*.01);at(-43,0,wag,1,()=>path('M6 0L-33 -24L-28 0L-33 24Z',pale,k));path('M-27 -17Q-3 -46 14 -19Z',pale,k);path('M-49 0Q-4 -52 57 -2Q10 44 -49 0Z',pale,k);path('M-44 1Q4 9 52 1Q5 40 -44 1Z',pale,pale);dot(33,-7,5,dark);dot(34,-9,1.7,pale);each(3,i=>L([[-23+i*11,-10],[-16+i*11,-3],[-21+i*11,3]],dark,1.2))})}
function waterline(y){each(3,i=>trace(70,l=>[530*l-265,y+13*i+5*S(28*l-u*2+i)],i?sea:pale,2))}
const k=v%5,plum='#543457',leaf='#3e9b73',ivory='#fff2cc',scarlet='#fe5360'
let yell=0
function drops(x,y,t0,r){let p=A(t0,.48);fade(1-p,()=>each(13,i=>{let h=r*(.6+.4*S(i*73));oval(x+p*r*C(43*i),y-h*3.4*p*(1-p),2,6,sea,true,C(i)*p)}))}
function mesh(x,y,w,h,r,belly){at(x,y,r,1,()=>{
let pt=(a,b)=>[a*w*(1-belly*b*b),b*h+(1-a*a)*23+3*S(2*u+a)]
for(let d of D){trace(38,p=>pt(d,p*2-1),gold,3);trace(38,p=>pt(p*2-1,d),gold,3)}
fade(.53,()=>{each(13,i=>trace(25,p=>pt(i/6-1,p*2-1),pale,1.4));each(8,i=>trace(32,p=>pt(p*2-1,i/3.5-1),pale,1.4))})
each(9,i=>{let [x,y]=pt(i/4-1,-1);oval(x,y,7,5,i%2?berry:ivory,true)})})}

if(v===0){
let off=draw.original??=document.createElement('canvas')
if(!off.width||off.width!==1120){off.width=1120;off.height=688}
FateApprovedActivationArt.draw(off.getContext('2d'),'90',t,1120,688)
c.shadowBlur=0;c.globalAlpha=1;c.drawImage(off,-350,-215,700,430)
}else if(v<5){
const cast=sm(.04,.71),lift=sm(.93,.78),netY=53-117*lift
let colors=[sea,amber,'#96bfff','#f78f73',fog]
function shoal(i,x,y,r,s,d=1){at(x,y,r,s,()=>{c.scale(d,1);fish(0,0,.11*S(5*u+i*9),1,colors[i%5])})}
c.shadowBlur=2
if(k===1){
waterline(116)
each(4,i=>{let j=i%2,row=i/2|0,d=row===1?-1:1,p=sm(.03+.057*(d===1?1-j:j),.69)
shoal(i,(j-.5)*(173-55*lift)-d*457*(1-p),netY+12+(row-.5)*68+6*S(i+u*3),.14*C(i+u*2),.93-.19*lift,d)})
mesh(0,-159+212*cast-117*lift,41+192*cast-71*lift,84,.04*S(u),.21)
D.forEach(d=>drops(d*173,111,.74,64))
}else if(k===2){
waterline(126)
each(5,i=>{let j=i,row=i%2,d=j%2?1:-1,p=sm(.06+.14*i,.74),x=(j-2)*66
shoal(i,x+d*104*(1-p),144*(1-p)+(netY+6+(row-.5)*69)*p-209*S(P*p),d*.97*C(P*p),.71,-d)
if(row===0)drops(x+d*104,115,.09+.048*i,62)})
mesh(0,222-132*cast-135*lift,207,84,0,.22)
}else if(k===3){
let r=2.44*(1-sm(.08,1.47))
each(3,j=>fade(.5,()=>oval(0,0,226+j*19,144+j*12,sea)))
at(0,0,r,1,()=>{
for(let j=1;j<2;j++)each(6,(i,d)=>{let z=d+.65*(1-lift),rx=(j?145:73)+168*(1-cast),ry=j?84:39;shoal(i+j,rx*C(z),ry*S(z),Math.atan2(ry*C(z),-rx*S(z)),.84)})
mesh(0,-10,249-60*lift,129,.025,.77)})
}else{
let x=234-242*cast,y=61-115*lift
waterline(124)
at(x,y,-.19,1,()=>{
L([[164,0],[325,-87]],gold,11)
oval(0,0,183,104,'#19415cad',true)
each(5,i=>{let row=i%2,j=i,p=sm(.08+j*.087,.63)
shoal(i,(j-2)*62-518*(1-p),67*(row-.5)+4*C(u*2+i),.19*C(i*3+u),.78)})
c.save();let el=new Path2D();el.ellipse(0,0,183,104,0,0,T);c.clip(el);fade(.48,()=>D.forEach(d=>each(24,i=>L([[i*25-310,-110],[i*25-310+d*147,110]],pale,1.4))));c.restore();oval(0,0,183,104,gold);oval(0,0,189,110,amber)})
drops(88,114,.79,81)}
each(15,i=>{let p=A(1.11+i*.033,.39);if(p>0&&p<1)oval(128*S(i*4),37+143*p*p,2,6*(1-p),pale,true)})
}else if(v<10){
function fruit(x,y,r,s){at(x,y,r,s,()=>{
for(let j=-2;j<=2;j++)at(0,-49,.39*j,1-.09*Math.abs(j),()=>path('M0 7Q-30 -36 0 -97Q31 -42 0 7Z',fog,j%2?leaf:'#1d715c'))
let outline=new Path2D('M0 -71Q68 -71 65 19Q64 96 0 96Q-64 96 -65 19Q-68 -71 0 -71Z')
c.fillStyle='#d98432';c.fill(outline);c.save();c.clip(outline);for(let d of D)each(13,i=>L([[-76,30*i-258],[76,30*i-258+149*d]],gold,3));c.restore();c.strokeStyle=ivory;c.stroke(outline)
each(5,i=>each(3,j=>dot((j-1)*30+15*(i%2),-42+i*28,3,ivory)))})}
function heart(x,y,s){at(x,y,0,s,()=>path('M0 32C-95 -21 -20 -62 0 -23C20 -62 95 -21 0 32Z',ivory,berry))}
function wave(y){each(3,i=>trace(70,q=>[530*q-265,y+i*15+7*S(q*24+u*2+i)],i?sea:pale,3))}

function palms(j,scale){for(let d of D)each(5,i=>{let p=sm(.08*i,.72);at(0,112,d*(.53+.268*i)*p,scale*p,()=>{path('M0 0Q-51 -141 0 -232Q48 -108 0 0Z',fog,leaf);L([[0,0],[0,-192]],'#a4eeb3',1.4)})})}
function dawn(r,n,rot){halo(0,0,r*.97,amber);each(n,(i,d)=>at(0,0,d+rot,1,()=>{let length=(r-(i%2?29:0))*sm(i%4*.04,.69);if(length>21)path('M-4 -21L0 -'+length+'L4 -21Z',amber,amber)}))}
switch(k){
case 0:dawn(186,22,u*.11);palms(0,1);fruit(0,27,0,1.04*sm(.21,.84));spray(0,-54,.97,gold);break
case 1:at(0,114-147*rise,0,1,()=>{dot(0,0,76,amber);dawn(144,21,-u*.05)});palms(0,.88);fruit(0,216-184*l,0,.91);wave(112);break
case 2:dawn(173,26,-u*.15);palms(0,.89);fruit(0,24,.16*S(2*u),.84*rise);for(let d of D)heart(d*166,108-158*l,.95*B(.54,1.36));break
case 3:at(0,0,0,rise,()=>{dawn(185,18,u*.27);O(0,0,141,gold);O(0,0,132,fog);palms(0,.63);fruit(0,19,-T*(1-l),.85)});break
case 4:at(0,-12,0,.8,()=>{dawn(197,24,.1*u);palms(0,1.24)});wave(107);at(0,85+6*S(u*2),.06*C(u*2),rise,()=>{fruit(0,-62,.07,.83);path('M-133 -28Q0 1 133 -28L92 28H-89Z',gold,'#873a39');each(5,i=>dot(38*(i-2),9,6,amber))});break}
}else if(v<15){
function rosebud(x,y,r,s){at(x,y,r,s,()=>{for(let j=0;j<3;j++)each(6,(i,d)=>at(0,0,d+.54*j,(1-j*.27)*sm(j*.1,.44),()=>{path('M0 13C-14 -3 -67 -49 -25 -77Q0 -65 24 -76C55 -44 22 2 0 13Z',j===1?pink:'#da6586',j===1?'#391930':'#170f23');L([[-23,-61],[-4,-49],[7,-32]],plum,2)}));dot(0,0,8,pink)})}
function thorn(d,f){at(0,108,0,f,()=>{c.scale(d,1);trace(61,l=>[172*S(2*l),-227*l],fog,4);each(7,i=>{let j=(i+1)/8;at(172*S(2*j),-227*j,1.1-2*j,1,()=>path('M0 0Q3 -34 33 -39Q33 -6 0 0Z',fog,'#18423f'))})})}

switch(k){
case 0:each(3,i=>{let p=sm(.16*i,.52);at((i-1)*159,0,0,p,()=>{path('M-66 -70H66V70H-66Z',pink,dark);c.scale(.02+Math.abs(C(P*sm(.52+i*.19,.44))),1);if(sec<.74+i*.19)card(0,0,0,1.15,pink);else rosebud(0,0,-u*.22,.69)})});break
case 1:for(let d of D)thorn(d,rise);at(0,0,0,rise,()=>{path('M-81 -11V-74A81 81 0 0 1 81 -74V-11H55V-74A55 55 0 0 0 -55 -74V-11Z',gold,plum);path('M-111 -45H111V127H-111Z',pink,dark);rosebud(0,41,.9*l,l)});break
case 2:each(3,i=>{let p=sm(i*.23,.55);at(167*(i-1),0,0,p,()=>{dot(0,0,77,'#9e3045');O(0,0,68,amber);rosebud(0,0,.25*i,.71);fade(B(i*.23+.42,.46),()=>O(0,0,66+57*A(i*.23+.42,.46),pink))})});break
case 3:for(let d of D)mirror(d,()=>{at(201*l,0,0,1,()=>{path('M0 -137Q55 -173 113 -132V134H0Z',gold,plum);each(4,i=>L([[i*27+13,-132],[i*27+13,129]],gold,3));rosebud(57,0,.26,.52)})});rosebud(0,0,u*.26,1.41*l);break
case 4:at(0,0,.15,1,()=>{path('M-138 -86H138V86H-138Z',gold,ivory);each(6,i=>L([[-110,i*23-62],[87+23*C(i),i*23-62]],plum,2));L([[-55,-85],[-55,85]],berry,25)});each(15,i=>{let p=sm(i*.032,.85),d=2.39*i;at(311*C(d)*(1-p),212*S(d)*(1-p),u+i,1-p,()=>path('M-29 4Q-24 -37 0 -19Q33 -41 21 7L0 32Z',pink,dark))});rosebud(0,0,.31*u,1.14*l);break}
}else{
function paper(x,y,d,w,h,r){at(x,y,r,1,()=>{c.scale(d,1);path('M0 0Q58 -29 174 -7L180 175Q73 151 0 174Z',amber,'#ffe4b8');c.scale(1,1);each(9,i=>trace(50,q=>[15+q*(i%4===3?93:135),19+i*15-10*S(q*P)+2*S(51*q+i)+1.6*C(q*37+i*2)],'#66475d',1.9))})}
function volume(x,y,s,angle,N){at(x,y,angle,s,()=>{path('M-196 87L-187 -91H187L196 87L0 106Z',lav,'#402651');for(let d of D)paper(0,-85,d);each(N,i=>{let f=A(.1+i*1.19/N,.49);if(f<=0||f>=1)return;c.save();c.transform(C(P*f),-.43*S(P*f),0,1,0,0);paper(0,-85,1);c.restore()});L([[0,-82],[0,89]],'#946d5f',3)})}
function cres(x,y,s){at(x,y,0,s,()=>{halo(0,0,104,lav);path('M22 -69A73 73 0 1 0 66 31A67 67 0 0 1 22 -69Z',gold,ivory)})}
switch(k){
case 0:cres(-243+456*drift,-84,.92);volume(0,77-22*l,1.05*rise,.04*S(u),7);break
case 1:each(3,i=>at(170*(i-1),-36-53*S(u+i),.25*(i-1),sm(i*.13,.63)*.52,()=>paper(-87,-85,1)));volume(0,76,.81,0,5);break
case 2:each(5,i=>{let d=.4*u+i*T/5;at(215*C(d),119*S(d),.51*C(d),.46*rise,()=>paper(-87,-85,1))});cres(0,0,1.24*rise);break
case 3:volume(0,0,1.17*rise,-.11+drift*.22,11);at(122,-208+205*l,.09,1,()=>path('M-14 -85H14V101L0 78L-14 101Z',gold,berry));break
case 4:cres(-243+456*drift,-84,.92);volume(0,65,.95,0,6);each(8,i=>{let p=sm(.15*i,.51);at(224*C(i)*p,35-196*p,.36*S(u+i),.32*B(.15*i,.51),()=>paper(-86,-86,1))});break}
}}
ctx.restore()}



return {k:6,draw(c,t){ctx=c;try{draw(15,t)}finally{ctx=null}}}})();
src["30"]=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
const clips={};function drawEncoreChoice(ctx,id,t,w,h,j=0){
ctx.save();try{ctx.clearRect(0,0,w,h);ctx.translate(w/2,h/2);let scale=Math.min(w/700,h/430);ctx.scale(scale,scale);
const c=ctx,clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>1-(1-clamp(x))**3,T=Math.PI*2,P=Math.PI,S=Math.sin,C=Math.cos,u=t*T,m=ease(t*3),h1=ease((t-.35)*4),sec=t*2,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),D=[-1,1],fade=(z,f)=>{c.save();c.globalAlpha*=clamp(z);f();c.restore()},trace=(N,f,k,w=1.6)=>L(Array.from({length:N},(_,i)=>f(i/(N-1))),k,w),a=id==='10'?'#daabff':'#ffb382',b='#ffe586',gold='#ffe19b',white='#fff3db';
ctx.globalAlpha*=clamp(10*t)*clamp(8*(1-t));ctx.lineJoin=ctx.lineCap='round';ctx.shadowColor=a;ctx.shadowBlur=6;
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
if(id==='81'){const j=0,W=white,a='#ffcd90',exit=A(1.56,.42)**2,beat=(s,d)=>Math.exp(-(((sec-s)/d)**2)),sm=(s,d)=>(1-C(P*A(s,d)))/2;c.shadowColor=a;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function shell(x,y,r,size,k=a){at(x,y,r,size,()=>{path('M-53 7Q-45 -30 0 -32Q46 -30 53 7Q16 26 -53 7Z',gold,'#433043');trace(32,p=>[88*p-44,5-28*S(P*p)],k);each(9,i=>{let d=(i+.5)*P/9;L([[45*C(d),4-27*S(d)],[51*C(d),5-36*S(d)]],gold,3)});L([[-17,2],[-3,-1],[8,0]],k,1.5)})}
function steam(x,y,l){each(3,i=>{let p=(t*2+i*.33)%1;fade(l*S(p*P),()=>trace(16,q=>[x+(i-1)*31+9*S(7*q+u*3+i),y-49*p-55*q],W,1.6))})}

const landings=[
[[-246,-86],[185,-123],[-158,114],[251,55],[-33,-122]],
[[-235,82],[234,89],[-175,-95],[172,-99],[0,-140]],
[[-242,-112],[-144,67],[30,-105],[230,-54],[170,135]],
[[246,-118],[-247,108],[184,64],[-179,-71],[4,-136]],
[[-248,31],[249,-25],[-120,-125],[117,-124],[0,118]]
][j],lid=E(.28,.82),boil=1-E(.92,.7);
steam(0,-15,m*boil)
at(0,38+54*exit,.026*S(9*u)*boil,1.26*m,()=>{
D.forEach(d=>oval(d*115,7,22,12,gold));path('M-118 -18H118L89 94H-89Z',a,'#302037')
trace(57,k=>[200*k-100,66+12*S(P*k)],gold,2)
oval(0,-18,120,16,'#673d3b',true);oval(0,-18,120,16,gold)
each(10,i=>{let r=(t*4+.382*i)%1;fade(boil*S(P*r),()=>O(90*S(i*7),-15-r*48,2+6*r,white))})
fade(1-E(.56,.58),()=>at(181*lid,-34-94*B(.28,1.13),4.6*lid,1,()=>{path('M-117 0Q-88 -41 0 -41Q85 -41 117 0Z',a,'#35233b');oval(0,0,118,10,gold);O(0,-51,11,gold)}))
})
each(5,i=>{let start=.29+.14*i,p=A(start,.86),[x,y]=landings[i],land=beat(start+.86,.065),f=sm(start,.86)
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
const impact=Math.exp(-(((sec-.93)/.13)**2));let tilt=twist+(j===1?.66*(1-h1):j===2?.25*S(u*2):j===4?1.17*(1-h1):0)
lens(0,0,(size+.06*impact)*h1,tilt);burst(0,0,A(.93,.8),gold,39,287);halo(0,0,1+74*impact,white);
if(j===2||j===4)fade(B(.93,.86),()=>oval(0,0,303*E(.93,.86),163*E(.93,.86),a,false,tilt))
if(j===3)fade(B(.91,.64),()=>at(0,0,tilt,1,()=>L([[-322,0],[322,0]],white,4)))
}
}finally{ctx.restore()}}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;
const n=Math.floor(v/5),a='#95dcff #97e6d4 #ffa47a #e2a0ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
const white='#fff5da',blush='#ff849b',blue='#86eaff',ink='#161229',sm=(s,d)=>(1-C(P*A(s,d)))/2
function glint(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,u)}
function mirror(j,f){c.save();c.scale(j,1);f();c.restore()}

{
const fog='#9df5e2',pale='#e5fbff',dark='#112338',coat='#245565',berry='#b94c64',pink='#ff9faf',sea='#59cfdb',amber='#ffcc76',lav='#b0a6ff'
const l=sm(.55,.68),rise=sm(.02,.64),drift=sm(.03,1.86),sink=sm(1.61,.39)
function dot(x,y,r,k){oval(x,y,r,r,k,true)}
function gleam(x,y,r,k=gold){halo(x,y,r*3,k);star(x,y,r,k,.32*u)}

const k=v%5,red='#e74f5f',black='#180f24',cream='#ffebba',jade='#57cda4',blue='#4c84bd',wine='#812639'

let pull=sm(.12,.92),clash=sm(.67,.36),kick=B(.83,.48)
const inkBlue='#30315c',vio='#aa86f8',minty='#74f7ce'
function cut(d,fill,stroke=gold,w=2){let p=new Path2D(d);c.fillStyle=fill;c.fill(p);c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}

function pair(f){for(let d of D)mirror(d,()=>f(d))}

const lime='#d3ff85',pine='#196255',night='#101c36',ice13='#94edff',bronze='#ac572f',coral='#ff805d',honey='#ffdc8c',iris='#7675cb'
let enter=sm(.04,.48),turn=sm(.41,.83),snap=sm(.82,.21),late=sm(1.1,.56),travel=sm(.03,1.91)
c.shadowBlur=2
function grad(y,h,...ks){let g=c.createLinearGradient(0,y,0,h);ks.forEach((k,i)=>g.addColorStop(i/(ks.length-1),k));return g}
function poly(pts,k,s=cream,w=1.6){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=k;c.fill();c.strokeStyle=s;c.lineWidth=w;c.stroke()}
function reward(x,y,r,s){at(x,y,r,s,()=>{cut('M-44 -64H44V64H-44Z',grad(-64,64,blue,night),cream,3);cut('M-36 -55H36V55H-36Z',night,amber,1);each(5,(i,a)=>at(0,0,a,1,()=>poly([[0,-34],[8,-10],[0,0],[-8,-10]],i%2?honey:cream,honey)));for(let d of D)L([[-27,44*d],[27,44*d]],red,4)})}
function shard(i,a,r,z){at(r*C(a),r*S(a),a+z*3,1,()=>{poly([[-24,-12],[22,-22],[12,12],[-11,19]],i%2?pine:jade,lime);poly([[-24,-12],[22,-22],[0,0]],fog,jade)})}
function spray13(x,y,start,k,sz=1){let r=A(start,.63);fade(1-r,()=>each(21,(i,a)=>{let X=x+sz*(62+i%5*31)*r*C(a),Y=y+sz*(r*r*149-r*(111+i%7*31));at(X,Y,a+r*4,sz*(1-r)*.87,()=>cut('M0 -14Q10 7 0 8Q-8 7 0 -14Z',k,pale,1))}))}
function sea13(y,sz=1){for(let i=0;i<3;i++)at(0,y+i*17,0,sz,()=>{let w=270-i*27;let points=Array.from({length:71},(_,j)=>[-w+j*w/35,8*S(j*.37-u*3+i)+4*C(j*.13+i)]);poly([...points,[w-25,14],[0,22],[25-w,14]],[coat,blue,night][i],coat);L(points,i===0?pale:sea,2.6)})}
function spark13(x,y,r,k){if(r>.2)gleam(x,y,r,k)}
function square13(x,y,s,r){at(x,y,r,s,()=>{cut('M-46 -46H46V46H-46Z',grad(-46,46,pine,night),lime,2.6);cut('M0 -34L34 0L0 34L-34 0Z',jade,fog);cut('M0 -34V34L34 0Z',coat,lime);dot(0,0,6,cream)})}

const mint='#85ffd3',leaf='#6dbe72',rust='#963432',sunny='#ffba48',stone='#a78c6a'
let open14=sm(.12,.61),fall=sm(.9,.72),go=sm(.04,1.83)

const sand='#ffe0a2',water15='#12b6bc',rose15='#fe6c76',purple15='#452858',bark='#75432f'
let bloom15=sm(.03,.63),after15=sm(1.28,.53)

function spark16(x,y,r,k){if(r>.2)gleam(x,y,r,k)}
function core(x,y,r,k=lime){if(r<.2)return;halo(x,y,r*3.7,k);dot(x,y,r,k);dot(x-r*.16,y-r*.16,r*.66,pale)}
function trail16(fn,q,k,w=7,len=.17){let [x,y]=fn(q);c.save();c.globalCompositeOperation='lighter';each(29,i=>{let [X,Y]=fn(q-i*len/29);fade(.69*(1-i/29),()=>dot(X,Y,w*(1-i/32),k))});core(x,y,w,k);c.restore()}
function burst16(x,y,start,k,n=25){let q=A(start,.69);fade(1-q,()=>each(n,(i,a)=>{let r=q*(79+117*(.5+.5*C(39*i)));L([[x+r*C(a),y+r*S(a)],[x+r*.88*C(a),y+r*.88*S(a)]],k,1+i%3);dot(x+r*C(a),y+r*S(a),2,k)}))}
function orbital(x,y,r,a,j){at(x,y,a,r,()=>{let fn=p=>[165*C(T*p),59*S(T*p)];fade(.32,()=>trace(88,fn,j?fog:lime,2));trail16(fn,t*2.1+j*.34,j===1?ice13:lime,9,.23)})}
function nucleus(r){at(0,0,u,Math.max(.001,r),()=>{halo(0,0,84,lime);each(7,(i,a)=>{let x=22*C(a),y=22*S(a);dot(x,y,13,i%2?pine:jade);O(x,y,13,fog);dot(x-3,y-4,5,cream)});core(0,0,16,lime)})}
function surge(x,y,r,s,col=sea){at(x,y,r,s,()=>{
cut('M-228 94Q-115 92 -42 -35C27 -165 172 -133 182 -26Q133 -78 95 -27Q44 54 196 94Q25 137 -228 94Z',grad(-112,112,col,coat,night),col,3)
each(5,i=>trace(40,b=>[-198+i*36+225*b,96-169*b*b+18*S(4*b+i*.22)+9*i],i===0?pale:col,2))
each(17,i=>{let a=i*.137;dot(80+92*C(a),-34-76*S(a)+4*S(u*4+i),7+7*S(a),pale)})
each(15,i=>{let q=(t*2+i*.129)%1;fade(1-q,()=>dot(144+94*q,-68+93*q*q+19*C(i),2+i%4,pale))})})}
function pierce(x,y,r,s){at(x,y,r,s,()=>{
cut('M-260 -5L-46 -7L-46 7L-260 5Z',bronze,honey)
cut('M-78 0L-32 -22L53 0L-32 22Z',cream,amber);poly([[-78,0],[53,0],[-32,22]],coral,honey)
each(5,i=>L([[-231+i*9,-8],[-235+i*9,8]],coral,5));spark13(48,0,12,honey)})}
function wreath(z,s=1,k=honey){pair(()=>at(0,0,0,s,()=>{
function pt(b){return [12+161*S(b*2.76),143-293*b]}
trace(55,b=>pt(b*z),k,4)
each(11,i=>{let a=(i+.2)/11,[x,y]=pt(a),f=Math.atan2(-293,445*C(a*2.76))
for(let d of D)at(x,y,f+d*.58,Math.max(0,Math.min(1,(z-a)*10)),()=>{cut('M0 0Q9 -27 57 0Q20 22 0 0Z',d>0?k:bronze,cream,1.3);L([[0,0],[42,0]],bark,1)})})}))}
function shield(s,r,kind=0){at(0,0,r,s,()=>{c.scale(.82,1)
let metal=grad(-130,131,cream,amber,bronze,honey)
dot(0,0,130,metal);O(0,0,130,cream);dot(0,0,108,kind===1?inkBlue:wine);O(0,0,109,bark);O(0,0,101,amber)
each(30,(i,a)=>dot(119*C(a),119*S(a),3.6,bark))
each(kind===2?16:8,(i,a)=>at(0,0,a,1,()=>{poly([[20,0],[44,-12],[i%2&&kind===2?64:93,0],[44,12]],metal,honey);L([[38,0],[72,0]],bronze,2)}))
dot(0,0,32,metal);O(0,0,33,cream);dot(-8,-10,8,cream)
c.save();c.beginPath();c.arc(0,0,130,0,T);c.clip();at(-250+500*sm(.57,.83),0,.43,1,()=>{c.fillStyle='#fff9ca55';c.fillRect(-19,-199,38,398);c.fillRect(26,-199,8,398)});c.restore()})}
let z16=sm(.48,.97),kick16=B(.81,.54)

const copper='#bd653a',scarlet='#dc303b',sun17='#ffad39',chalk='#fff5c6'
let j17=v%5,sec17=2*t
function clamp17(x){return Math.max(0,Math.min(1,x))}
function ease17(x){return 1-(1-clamp17(x))**3}
function glow17(x,y,r,k){if(r>.1){halo(x,y,r*2,k);dot(x,y,r,k);dot(x,y,r*.67,cream)}}
function blocked(q){if(!q)return
fade(q,()=>at(0,0,0,.84+.16*q,()=>{
cut('M-93 -93H93V93H-93Z',grad(-93,93,pine,night,black),honey,4)
pair(()=>{each(2,i=>at(0,0,i*P,1,()=>L([[55,-80],[80,-80],[80,-55]],mint,4)))})
O(0,0,61,lime);L([[-46,46],[46,-46]],lime,9);L([[-46,46],[46,-46]],pale,2)
fade(1-q,()=>O(0,0,106+76*q,fog))
}))}
function pieces(j){
let z=sm(.32,.86),seal=sm(1.22,.43)
fade(1-z,()=>{cut('M-86 -86H86V86H-86Z','#142a2b',amber,3);each(4,i=>pair(d=>at(0,0,d===1?0:P/2,1,()=>L([[-51+i*34,-86],[-51+i*34,86]],pine,1.6))))})
function pos(i,b){
let x=(i%5)-2,y=(i>=20?i-16:i/5|0)-2,a=(x*5+y)*2.399+b*3,r=167+((x+y+8)%4)*23
let p=ease17((b-.18)/.45),q=1-ease17((b-.63)/.21)
let X=r*C(a),Y=.69*r*S(a)
if(j===1){p=clamp17((b-.12-x*.04)/.44);X=x*96+49*C(2*a);Y=106*S(x*.8+7*b)+y*28}
if(j===2){X=(i%2?1:-1)*(142+82*C(a*1.7));Y=102*S(a*1.7)+33*C(i)}
if(j===3){a=i*2.4+9*b;r=50+9*i;X=r*C(a);Y=.65*r*S(a);q=1-ease17((b-.54-.004*i)/.25)}
if(j===4){X=r*C(a*2.3);Y=132*S(2*a);p=ease17((b-.14-.016*y)/.35)}
return [x*34*(1-p)+X*p*q,y*34*(1-p)+Y*p*q]}
fade(1-seal,()=>each(25,i=>{
let col=i%2?lime:honey,fn=b=>pos(i,b)
let [x,y]=fn(t)
fade(.45,()=>trace(14,q=>fn(Math.max(0,t-.053*q)),col,2))
glow17(x,y,5+1.8*S(i+u*2),col)
}))
if(j===1||j===2)fade(B(.35,1.17),()=>pair(()=>{let X=j===1?0:142;at(X,0,j===1?.5*u:.32,1,()=>{oval(0,0,j===1?179:108,56,mint);trail16(w=>[(j===1?179:108)*C(w),56*S(w)],2*u,ice13,6,1)})}))
if(j===3)fade(B(.16,1.33),()=>{dot(0,0,43*z,black);O(0,0,43*z,lime);oval(0,0,95*z,26*z,amber,false,-.28)})
if(j===4)fade(B(.25,1.2),()=>{each(3,i=>orbital(0,0,.85,i*P/3+u*.29,i));nucleus(.66*z)})
blocked(seal);burst16(0,0,1.39,j%2?lime:honey,17)
}
function target17(split,k){
pair(d=>{let y=-d*split*(k===2?77:32)
at(split*(k===1?156:109),y,split*.32*d,enter,()=>{
let shape='M0 -103H68V103H0L'+18*d+' 55L'+(-11*d)+' 14L'+18*d+' -25Z'
cut(shape,grad(-103,103,k===1?sea:coral,k===1?coat:wine,night),k===1?mint:honey,3)
c.save();c.clip(new Path2D(shape));L([[0,-91],[56,-91],[56,91],[0,91]],honey,2)
if(k===3){each(6,i=>poly([[26,-83+29*i],[47,-71+29*i],[26,-59+29*i]],amber,cream))}
else{O(0,0,42,honey);each(8,(i,a)=>at(0,0,a,1,()=>poly([[0,-6],[33,0],[0,6]],amber,cream)))}
c.restore()
})})
}
function tide17(k){
let q=sm(.26,.89),b=sm(.94,.66)
if(k===0)q=ease17((t-.14)/.43)
let X=-221+396*q,Y=117-207*q
if(k===1){X=-254+490*q;Y=90-167*q}
if(k===2){X=-132+270*q;Y=190-332*q}
if(k===3){X=-246+420*q;Y=143-250*q}
if(k===4){X=-242+448*q;Y=86-160*q}
let angle=[-.49,-.33,-.92,-.54,-.34][k]
let zz=k===0?ease17((t-.5)/.3):b
if(k===1||k===4)pair(()=>at(151+98*b,91-41*b,.17*b,.48+.21*b,()=>mirror(-1,()=>surge(0,0,0,1))))
each(4,i=>{let fn=w=>{let x=w*sm(.2,.96);return [-258+x*516,110+i*17-S(P*x)*(45+24*zz)+S(x*13+i+u*2)*(k===0?4:10)]}
trace(71,fn,[ice13,sea,coat,blue][i],i===0?4:3)})
target17(zz,k)
if(k===3)fade(1-b,()=>{for(let d of D)trace(47,w=>[X-184*w,Y+103*w+d*28*S(w*P)],honey,5)})
pierce(X,Y,angle,k===2?1.11:1.23)
if(k===4)at(-X,-Y,angle+P,1.02,()=>pierce(0,0,0,1))
if(k!==0){spray13(0,46,.76,sea,.86);burst16(0,0,.83,honey,13)}
else burst16(0,0,.98,honey,12)
}

function standard(k){
let z=sm(.12,.77),q=sm(.06,.66)
pair(()=>at(25,32,0,open14,()=>{let pts=Array.from({length:31},(_,i)=>[i*8,15*S(i*.26-u*2)-48*i/30]);poly(pts.concat(pts.slice().reverse().map(([x,y])=>[x,y+56])),wine,amber)}))
wreath(z,1.05,honey)
at(0,0,0,1,()=>{c.scale(.1+.9*Math.abs(C(P*q)),1);shield(enter*(.97+.07*B(.56,.37)),-1.8+1.8*q,2)})
pair(d=>{
let start=.91+(k===1&&d===1?.235:0),b=sm(start,k===1?.43:.59)
if(!b)return
function pose(x){
let h=1-x,X=162,Y=-104,r=-.855
if(k===0){X+=140*h;Y+=248*h;r+=1.91*h}
if(k===1){X-=304*h;Y+=340*h;r-=.33*S(P*x)}
if(k===2){X+=64*h;Y+=106*h;r+=T*h}
if(k===3){Y-=285*h;X+=70*h;r-=.73*h}
if(k===4){r-=1.53*h;X-=172*h;Y+=74*h}
return [X,Y,r]}
fade(clamp17(b*6),()=>{
let [x,y,r]=pose(b)
for(let i=5;i>0;i--){let [X,Y,R]=pose(Math.max(0,b-i*.039));fade(.14*(1-b),()=>L([[X+51*C(R),Y+51*S(R)],[X-188*C(R),Y-188*S(R)]],honey,6))}
at(x,y,r,1,()=>{pierce(0,0,0,1.04);cut('M-68 -9L-111 -21L-104 -8L-128 -1L-90 9L-65 4Z',red,honey)})
})
spark16(194,-144,21*B(start+.42,.46),cream)
})
}
function science(k){
let z=sm(.17,.83),b=sm(1.16,.49)
if(k===0){
each(16,(i,a)=>{let w=i%2?1:-1,l=1.6+(i%5)*.76,r=186-17*(i%7)
let fn=p=>[r*(C(a+w*l*p)-C(a))*.89,r*(S(a+w*l*p)-S(a))*.57]
fade(1-b,()=>{trace(56,q=>fn(q*z),i%2?jade:blue,1.6);trail16(fn,z,i%3?lime:pale,5,.067)})})
core(0,0,29*(1-z),cream)
}
if(k===1){
each(2,i=>{let x=(i?1:-1)*112
each(6,j=>{let p=(j/6+t*1.6)%1;fade((1-b)*S(P*p),()=>{O(x,0,185*p,i?lime:ice13);each(12,(j,a)=>dot(x+185*p*C(a),185*p*S(a),3,i?cream:fog))})});core(x,0,14*(1-b),cream)})
}
if(k===2){
at(0,0,.24*S(u),enter*(1-b),()=>{
halo(0,0,151,jade);dot(0,0,86,black);O(0,0,86,lime)
each(9,i=>{let r=101+i*18;let fn=p=>[r*C(p),.31*r*S(p)];trace(57,a=>fn(a*4+u*(3-i*.15)+i),i%2?jade:sea,3);trail16(fn,4+u*(3-i*.15)+i,honey,6,.7)})
cut('M-82 -24A86 86 0 0 1 82 -24Q0 -73 -82 -24Z',black,lime)})
}
if(k===3){
pair(()=>{at(224,0,0,enter,()=>{each(6,i=>{oval(i*10-28,0,29,106,coat,true);oval(i*10-28,0,29,106,i%2?mint:lime)})})
each(4,i=>{let f=p=>[206*(1-p),S(p*14+i+Math.floor(t*23))*13*S(P*p)+(i-1.5)*42*(1-p)]
fade(1-b,()=>trace(27,q=>f(q*z),i%2?mint:pale,i===1?4:2))})})
nucleus(z*(1-b)*1.36)}
if(k===4){
each(3,i=>{let a=i*2.094+u
at(153*(1-z)*C(a),112*(1-z)*S(a),a+.67,1-b,()=>{c.scale(.26+.74*Math.abs(C(u+i)),1);square13(0,0,1.8,0)})})
each(26,(i,a)=>{let r=217*B(.05,1.52);dot(r*C(a+u),.7*r*S(a+u),4,i%2?mint:honey)})}
blocked(b);burst16(0,0,1.28,lime,20)}
function embers18(x,y,start){each(43,i=>{let p=A(start+i%7*.013,.49+(i%4)*.115),a=i*21.33
let f=q=>[x+q*294*C(a),y-q*(146+150*Math.abs(S(a)))+270*q*q]
fade(1-p,()=>{L([f(p),f(p*.91)],coral,3);dot(...f(p),2,cream)})})}
function hills(){each(2,j=>{let a=Array.from({length:31},(_,i)=>[i*19-285,42+j*53-43*C(i*.56+j)-11*S(i*18)])
poly(a.concat([[264,144],[-267,144]]),j?night:bark,j?copper:amber)})}
function hammer18(x,y,r){at(x,y,r,1,()=>{cut('M-212 -5H17V9H-212Z',bronze,honey);cut('M-46 -53H40L52 -41V49H-36L-49 32Z',grad(-51,49,cream,stone,night),honey,3);L([[-37,36],[42,36]],cream,5)})}
function eye18(x,y,r,s,b,k=pink){at(x,y,r,s,()=>{
c.scale(1,Math.max(.01,b));let shape='M-134 0Q0 -126 134 0Q0 126 -134 0Z'
cut(shape,grad(-68,63,wine,black,purple15),k,4)
c.save();c.clip(new Path2D(shape));at(34*S(u*1.5),0,.34*u,1,()=>{
dot(0,0,57,k);each(25,(i,a)=>L([[22*C(a),22*S(a)],[52*C(a),52*S(a)]],berry,3));dot(0,0,31,black);dot(-15,-19,10,pale);dot(5,-13,4,cream)});c.restore()})}
if(v<5)science(v)
else if(v<10)standard(v-5)
else switch(v){
case 10:{
at(0,38,0,enter,()=>{cut('M-190 0H179Q158 44 66 48L52 88L105 117H-101L-56 84L-73 43Z',grad(0,118,stone,night,bark),honey,3)
L([[-145,9],[141,9]],cream,4)})
let f=sm(.21,.53)-.71*sm(.74,.31)+.71*sm(1.07,.27)-.66*sm(1.36,.46)
hammer18(19,-129+109*f,-.83+.83*f)
L([[-87,32],[104,32]],coral,12)
embers18(0,29,.74);embers18(0,29,1.34);break}
case 11:{
at(0,0,0,enter,()=>{halo(0,6,197,coral);dot(0,10,129,coral);each(6,i=>L([[-118+7*i,38+i*14],[118-7*i,38+i*14]],wine,4));hills()})
at(-69,112-173*turn,0,1,()=>{pair(()=>{L([[41,28],[70,198]],bronze,13);L([[42,43],[-52,156]],honey,4)})
cut('M-84 -28L0 -81L84 -28H64V39H-64V-28Z',night,honey)
cut('M-52 -19H52V9H-52Z',amber,cream)
fade(.44,()=>poly([[51,-14],[284,-50+98*S(u)],[284,10+98*S(u)]],honey,amber))});break}
case 12:{
reward(0,99-97*enter,.16*(1-z16),1.58*enter)
each(7,i=>{let b=sm(.18+i*.13,.52),x=(i-3)*74;at(x*(1-b),-141+137*b-37*S(b*P),u,1,()=>{glow17(0,0,13,honey);star(0,0,23*(1-b),amber,0)})})
burst16(0,0,1.44,amber);spark16(0,0,53*B(1.29,.6),cream);break}
case 13:{
at(0,0,0,enter,()=>{dot(97,-62,83,cream);hills()
each(7,i=>{let x=-213+68*i;at(x,102+16*S(i),.22*S(u*2+i),.72,()=>{dot(0,-36,18,black);cut('M-27 41L-21 -14L-41 -42L-32 -52L1 -23L29 -71L39 -62L21 -13L32 41Z',black,bark)})})})
pair(()=>at(328-239*turn,0,0,1,()=>{O(0,0,119,amber);O(0,0,111,cream);L([[-64,0],[64,0]],coral,2);L([[0,-54],[0,54]],coral,2)}));break}
case 14:{
hills();each(5,i=>at((i-2)*92,283-238*sm(.04+i*.115,.39),i%2?.18:-.15,1,()=>{cut('M-39 -106H39V112H-39Z',grad(-109,116,bronze,bark,night),amber);each(4,j=>L([[-26+j*16,-92],[-29+j*16,86]],bark,2))}))
pair(d=>at(d*362*(1-sm(.58,.54)),0,.34,1,()=>{cut('M-251 -22H251V22H-251Z',bark,honey);each(5,i=>dot(-181+i*90,0,6,cream))}))
embers18(0,0,1.09);break}

case 15:{
each(7,i=>{let p=(i/7+t*.88)%1;fade(S(P*p),()=>at(0,0,(p-.5)*.9,p*2.25,()=>cut('M-133 0Q0 -112 133 0Q0 112 -133 0Z',black,berry,2)))})
eye18(0,0,0,1.39,sm(.34,.53)-.89*B(1.32,.21));break}
case 16:{
each(10,(i,a)=>{let q=sm(.81,.76),b=168+18*S(i*3)
at(q*89*C(a),q*61*S(a),.25*q*C(4*i),enter,()=>{
let pts=[[0,0],[b*C(a),b*S(a)],[b*C(a+.628),b*S(a+.628)]]
poly(pts,i%2?purple15:night,lav);c.save();c.clip();eye18(0,0,0,1.05,turn);c.restore()})})
burst16(0,0,.94,pink);break}
case 17:{
let q=sm(.07,.94)
pair(()=>at(343-229*q,0,0,enter,()=>{cut('M0 -143H54V143H0Z',grad(-146,144,red,wine,black),pink);each(7,i=>poly([[0,-126+i*37],[-31,-109+i*37],[0,-92+i*37]],cream,coral))}))
eye18(0,0,0,1.47-.88*q+.62*late,enter,coral);pair(()=>burst16(102,0,1.07,red,11));break}
case 18:{
let q=sm(.11,.79)
pair(()=>at(286-170*q,0,-.27,enter,()=>{
cut('M-83 -104L57 -151L116 -35L66 96L-82 139L-109 0Z',grad(-154,142,lav,purple15,night),pink,3)
eye18(0,0,.09,.69,sm(.73,.41),coral)
each(4,i=>poly([[-60+i*31,61],[-43+i*31,91],[-29+i*31,51]],cream,rose15))}));break}
case 19:{
each(10,(i,a)=>eye18(222*C(a),134*S(a),.22*C(i),.43,sm(.046*i,.32)*(1-sm(1.27,.49)),i%2?pink:lav))
eye18(0,0,0,1.07+.7*late,sm(.6,.51),red);break}
case 21:tide17(0);break
}}
ctx.restore()}



return {k:3,draw(c,t){ctx=c;try{draw(21,t)}finally{ctx=null}}}})();
src["35"]=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
const clips={};function drawEncoreChoice(ctx,id,t,w,h,j=0){
ctx.save();try{ctx.clearRect(0,0,w,h);ctx.translate(w/2,h/2);let scale=Math.min(w/700,h/430);ctx.scale(scale,scale);
const c=ctx,clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>1-(1-clamp(x))**3,T=Math.PI*2,P=Math.PI,S=Math.sin,C=Math.cos,u=t*T,m=ease(t*3),h1=ease((t-.35)*4),sec=t*2,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),D=[-1,1],fade=(z,f)=>{c.save();c.globalAlpha*=clamp(z);f();c.restore()},trace=(N,f,k,w=1.6)=>L(Array.from({length:N},(_,i)=>f(i/(N-1))),k,w),a=id==='10'?'#daabff':'#ffb382',b='#ffe586',gold='#ffe19b',white='#fff3db';
ctx.globalAlpha*=clamp(10*t)*clamp(8*(1-t));ctx.lineJoin=ctx.lineCap='round';ctx.shadowColor=a;ctx.shadowBlur=6;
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
if(id==='81'){const j=0,W=white,a='#ffcd90',exit=A(1.56,.42)**2,beat=(s,d)=>Math.exp(-(((sec-s)/d)**2)),sm=(s,d)=>(1-C(P*A(s,d)))/2;c.shadowColor=a;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function shell(x,y,r,size,k=a){at(x,y,r,size,()=>{path('M-53 7Q-45 -30 0 -32Q46 -30 53 7Q16 26 -53 7Z',gold,'#433043');trace(32,p=>[88*p-44,5-28*S(P*p)],k);each(9,i=>{let d=(i+.5)*P/9;L([[45*C(d),4-27*S(d)],[51*C(d),5-36*S(d)]],gold,3)});L([[-17,2],[-3,-1],[8,0]],k,1.5)})}
function steam(x,y,l){each(3,i=>{let p=(t*2+i*.33)%1;fade(l*S(p*P),()=>trace(16,q=>[x+(i-1)*31+9*S(7*q+u*3+i),y-49*p-55*q],W,1.6))})}

const landings=[
[[-246,-86],[185,-123],[-158,114],[251,55],[-33,-122]],
[[-235,82],[234,89],[-175,-95],[172,-99],[0,-140]],
[[-242,-112],[-144,67],[30,-105],[230,-54],[170,135]],
[[246,-118],[-247,108],[184,64],[-179,-71],[4,-136]],
[[-248,31],[249,-25],[-120,-125],[117,-124],[0,118]]
][j],lid=E(.28,.82),boil=1-E(.92,.7);
steam(0,-15,m*boil)
at(0,38+54*exit,.026*S(9*u)*boil,1.26*m,()=>{
D.forEach(d=>oval(d*115,7,22,12,gold));path('M-118 -18H118L89 94H-89Z',a,'#302037')
trace(57,k=>[200*k-100,66+12*S(P*k)],gold,2)
oval(0,-18,120,16,'#673d3b',true);oval(0,-18,120,16,gold)
each(10,i=>{let r=(t*4+.382*i)%1;fade(boil*S(P*r),()=>O(90*S(i*7),-15-r*48,2+6*r,white))})
fade(1-E(.56,.58),()=>at(181*lid,-34-94*B(.28,1.13),4.6*lid,1,()=>{path('M-117 0Q-88 -41 0 -41Q85 -41 117 0Z',a,'#35233b');oval(0,0,118,10,gold);O(0,-51,11,gold)}))
})
each(5,i=>{let start=.29+.14*i,p=A(start,.86),[x,y]=landings[i],land=beat(start+.86,.065),f=sm(start,.86)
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
const impact=Math.exp(-(((sec-.93)/.13)**2));let tilt=twist+(j===1?.66*(1-h1):j===2?.25*S(u*2):j===4?1.17*(1-h1):0)
lens(0,0,(size+.06*impact)*h1,tilt);burst(0,0,A(.93,.8),gold,39,287);halo(0,0,1+74*impact,white);
if(j===2||j===4)fade(B(.93,.86),()=>oval(0,0,303*E(.93,.86),163*E(.93,.86),a,false,tilt))
if(j===3)fade(B(.91,.64),()=>at(0,0,tilt,1,()=>L([[-322,0],[322,0]],white,4)))
}
}finally{ctx.restore()}}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;
const n=Math.floor(v/5),a='#95dcff #97e6d4 #ffa47a #e2a0ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
const white='#fff5da',blush='#ff849b',blue='#86eaff',ink='#161229',sm=(s,d)=>(1-C(P*A(s,d)))/2
function glint(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,u)}
function mirror(j,f){c.save();c.scale(j,1);f();c.restore()}

{
const fog='#9df5e2',pale='#e5fbff',dark='#112338',coat='#245565',berry='#b94c64',pink='#ff9faf',sea='#59cfdb',amber='#ffcc76',lav='#b0a6ff'
const l=sm(.55,.68),rise=sm(.02,.64),drift=sm(.03,1.86),sink=sm(1.61,.39)
function dot(x,y,r,k){oval(x,y,r,r,k,true)}
function gleam(x,y,r,k=gold){halo(x,y,r*3,k);star(x,y,r,k,.32*u)}

const k=v%5,red='#e74f5f',black='#180f24',cream='#ffebba',jade='#57cda4',blue='#4c84bd',wine='#812639'

let pull=sm(.12,.92),clash=sm(.67,.36),kick=B(.83,.48)
const inkBlue='#30315c',vio='#aa86f8',minty='#74f7ce'
function cut(d,fill,stroke=gold,w=2){let p=new Path2D(d);c.fillStyle=fill;c.fill(p);c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}

function pair(f){for(let d of D)mirror(d,()=>f(d))}

const lime='#d3ff85',pine='#196255',night='#101c36',ice13='#94edff',bronze='#ac572f',coral='#ff805d',honey='#ffdc8c',iris='#7675cb'
let enter=sm(.04,.48),turn=sm(.41,.83),snap=sm(.82,.21),late=sm(1.1,.56),travel=sm(.03,1.91)
c.shadowBlur=2
function grad(y,h,...ks){let g=c.createLinearGradient(0,y,0,h);ks.forEach((k,i)=>g.addColorStop(i/(ks.length-1),k));return g}
function poly(pts,k,s=cream,w=1.6){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=k;c.fill();c.strokeStyle=s;c.lineWidth=w;c.stroke()}
function reward(x,y,r,s){at(x,y,r,s,()=>{cut('M-44 -64H44V64H-44Z',grad(-64,64,blue,night),cream,3);cut('M-36 -55H36V55H-36Z',night,amber,1);each(5,(i,a)=>at(0,0,a,1,()=>poly([[0,-34],[8,-10],[0,0],[-8,-10]],i%2?honey:cream,honey)));for(let d of D)L([[-27,44*d],[27,44*d]],red,4)})}
function shard(i,a,r,z){at(r*C(a),r*S(a),a+z*3,1,()=>{poly([[-24,-12],[22,-22],[12,12],[-11,19]],i%2?pine:jade,lime);poly([[-24,-12],[22,-22],[0,0]],fog,jade)})}
function spray13(x,y,start,k,sz=1){let r=A(start,.63);fade(1-r,()=>each(21,(i,a)=>{let X=x+sz*(62+i%5*31)*r*C(a),Y=y+sz*(r*r*149-r*(111+i%7*31));at(X,Y,a+r*4,sz*(1-r)*.87,()=>cut('M0 -14Q10 7 0 8Q-8 7 0 -14Z',k,pale,1))}))}
function sea13(y,sz=1){for(let i=0;i<3;i++)at(0,y+i*17,0,sz,()=>{let w=270-i*27;let points=Array.from({length:71},(_,j)=>[-w+j*w/35,8*S(j*.37-u*3+i)+4*C(j*.13+i)]);poly([...points,[w-25,14],[0,22],[25-w,14]],[coat,blue,night][i],coat);L(points,i===0?pale:sea,2.6)})}
function spark13(x,y,r,k){if(r>.2)gleam(x,y,r,k)}
function square13(x,y,s,r){at(x,y,r,s,()=>{cut('M-46 -46H46V46H-46Z',grad(-46,46,pine,night),lime,2.6);cut('M0 -34L34 0L0 34L-34 0Z',jade,fog);cut('M0 -34V34L34 0Z',coat,lime);dot(0,0,6,cream)})}

const mint='#85ffd3',leaf='#6dbe72',rust='#963432',sunny='#ffba48',stone='#a78c6a'
let open14=sm(.12,.61),fall=sm(.9,.72),go=sm(.04,1.83)

const sand='#ffe0a2',water15='#12b6bc',rose15='#fe6c76',purple15='#452858',bark='#75432f'
let bloom15=sm(.03,.63),after15=sm(1.28,.53)

function spark16(x,y,r,k){if(r>.2)gleam(x,y,r,k)}
function core(x,y,r,k=lime){if(r<.2)return;halo(x,y,r*3.7,k);dot(x,y,r,k);dot(x-r*.16,y-r*.16,r*.66,pale)}
function trail16(fn,q,k,w=7,len=.17){let [x,y]=fn(q);c.save();c.globalCompositeOperation='lighter';each(29,i=>{let [X,Y]=fn(q-i*len/29);fade(.69*(1-i/29),()=>dot(X,Y,w*(1-i/32),k))});core(x,y,w,k);c.restore()}
function burst16(x,y,start,k,n=25){let q=A(start,.69);fade(1-q,()=>each(n,(i,a)=>{let r=q*(79+117*(.5+.5*C(39*i)));L([[x+r*C(a),y+r*S(a)],[x+r*.88*C(a),y+r*.88*S(a)]],k,1+i%3);dot(x+r*C(a),y+r*S(a),2,k)}))}
function orbital(x,y,r,a,j){at(x,y,a,r,()=>{let fn=p=>[165*C(T*p),59*S(T*p)];fade(.32,()=>trace(88,fn,j?fog:lime,2));trail16(fn,t*2.1+j*.34,j===1?ice13:lime,9,.23)})}
function nucleus(r){at(0,0,u,Math.max(.001,r),()=>{halo(0,0,84,lime);each(7,(i,a)=>{let x=22*C(a),y=22*S(a);dot(x,y,13,i%2?pine:jade);O(x,y,13,fog);dot(x-3,y-4,5,cream)});core(0,0,16,lime)})}
function surge(x,y,r,s,col=sea){at(x,y,r,s,()=>{
cut('M-228 94Q-115 92 -42 -35C27 -165 172 -133 182 -26Q133 -78 95 -27Q44 54 196 94Q25 137 -228 94Z',grad(-112,112,col,coat,night),col,3)
each(5,i=>trace(40,b=>[-198+i*36+225*b,96-169*b*b+18*S(4*b+i*.22)+9*i],i===0?pale:col,2))
each(17,i=>{let a=i*.137;dot(80+92*C(a),-34-76*S(a)+4*S(u*4+i),7+7*S(a),pale)})
each(15,i=>{let q=(t*2+i*.129)%1;fade(1-q,()=>dot(144+94*q,-68+93*q*q+19*C(i),2+i%4,pale))})})}
function pierce(x,y,r,s){at(x,y,r,s,()=>{
cut('M-260 -5L-46 -7L-46 7L-260 5Z',bronze,honey)
cut('M-78 0L-32 -22L53 0L-32 22Z',cream,amber);poly([[-78,0],[53,0],[-32,22]],coral,honey)
each(5,i=>L([[-231+i*9,-8],[-235+i*9,8]],coral,5));spark13(48,0,12,honey)})}
function wreath(z,s=1,k=honey){pair(()=>at(0,0,0,s,()=>{
function pt(b){return [12+161*S(b*2.76),143-293*b]}
trace(55,b=>pt(b*z),k,4)
each(11,i=>{let a=(i+.2)/11,[x,y]=pt(a),f=Math.atan2(-293,445*C(a*2.76))
for(let d of D)at(x,y,f+d*.58,Math.max(0,Math.min(1,(z-a)*10)),()=>{cut('M0 0Q9 -27 57 0Q20 22 0 0Z',d>0?k:bronze,cream,1.3);L([[0,0],[42,0]],bark,1)})})}))}
function shield(s,r,kind=0){at(0,0,r,s,()=>{c.scale(.82,1)
let metal=grad(-130,131,cream,amber,bronze,honey)
dot(0,0,130,metal);O(0,0,130,cream);dot(0,0,108,kind===1?inkBlue:wine);O(0,0,109,bark);O(0,0,101,amber)
each(30,(i,a)=>dot(119*C(a),119*S(a),3.6,bark))
each(kind===2?16:8,(i,a)=>at(0,0,a,1,()=>{poly([[20,0],[44,-12],[i%2&&kind===2?64:93,0],[44,12]],metal,honey);L([[38,0],[72,0]],bronze,2)}))
dot(0,0,32,metal);O(0,0,33,cream);dot(-8,-10,8,cream)
c.save();c.beginPath();c.arc(0,0,130,0,T);c.clip();at(-250+500*sm(.57,.83),0,.43,1,()=>{c.fillStyle='#fff9ca55';c.fillRect(-19,-199,38,398);c.fillRect(26,-199,8,398)});c.restore()})}
let z16=sm(.48,.97),kick16=B(.81,.54)

const copper='#bd653a',scarlet='#dc303b',sun17='#ffad39',chalk='#fff5c6'
let j17=v%5,sec17=2*t
function clamp17(x){return Math.max(0,Math.min(1,x))}
function ease17(x){return 1-(1-clamp17(x))**3}
function glow17(x,y,r,k){if(r>.1){halo(x,y,r*2,k);dot(x,y,r,k);dot(x,y,r*.67,cream)}}
function blocked(q){if(!q)return
fade(q,()=>at(0,0,0,.84+.16*q,()=>{
cut('M-93 -93H93V93H-93Z',grad(-93,93,pine,night,black),honey,4)
pair(()=>{each(2,i=>at(0,0,i*P,1,()=>L([[55,-80],[80,-80],[80,-55]],mint,4)))})
O(0,0,61,lime);L([[-46,46],[46,-46]],lime,9);L([[-46,46],[46,-46]],pale,2)
fade(1-q,()=>O(0,0,106+76*q,fog))
}))}
function pieces(j){
let z=sm(.32,.86),seal=sm(1.22,.43)
fade(1-z,()=>{cut('M-86 -86H86V86H-86Z','#142a2b',amber,3);each(4,i=>pair(d=>at(0,0,d===1?0:P/2,1,()=>L([[-51+i*34,-86],[-51+i*34,86]],pine,1.6))))})
function pos(i,b){
let x=(i%5)-2,y=(i>=20?i-16:i/5|0)-2,a=(x*5+y)*2.399+b*3,r=167+((x+y+8)%4)*23
let p=ease17((b-.18)/.45),q=1-ease17((b-.63)/.21)
let X=r*C(a),Y=.69*r*S(a)
if(j===1){p=clamp17((b-.12-x*.04)/.44);X=x*96+49*C(2*a);Y=106*S(x*.8+7*b)+y*28}
if(j===2){X=(i%2?1:-1)*(142+82*C(a*1.7));Y=102*S(a*1.7)+33*C(i)}
if(j===3){a=i*2.4+9*b;r=50+9*i;X=r*C(a);Y=.65*r*S(a);q=1-ease17((b-.54-.004*i)/.25)}
if(j===4){X=r*C(a*2.3);Y=132*S(2*a);p=ease17((b-.14-.016*y)/.35)}
return [x*34*(1-p)+X*p*q,y*34*(1-p)+Y*p*q]}
fade(1-seal,()=>each(25,i=>{
let col=i%2?lime:honey,fn=b=>pos(i,b)
let [x,y]=fn(t)
fade(.45,()=>trace(14,q=>fn(Math.max(0,t-.053*q)),col,2))
glow17(x,y,5+1.8*S(i+u*2),col)
}))
if(j===1||j===2)fade(B(.35,1.17),()=>pair(()=>{let X=j===1?0:142;at(X,0,j===1?.5*u:.32,1,()=>{oval(0,0,j===1?179:108,56,mint);trail16(w=>[(j===1?179:108)*C(w),56*S(w)],2*u,ice13,6,1)})}))
if(j===3)fade(B(.16,1.33),()=>{dot(0,0,43*z,black);O(0,0,43*z,lime);oval(0,0,95*z,26*z,amber,false,-.28)})
if(j===4)fade(B(.25,1.2),()=>{each(3,i=>orbital(0,0,.85,i*P/3+u*.29,i));nucleus(.66*z)})
blocked(seal);burst16(0,0,1.39,j%2?lime:honey,17)
}
function target17(split,k){
pair(d=>{let y=-d*split*(k===2?77:32)
at(split*(k===1?156:109),y,split*.32*d,enter,()=>{
let shape='M0 -103H68V103H0L'+18*d+' 55L'+(-11*d)+' 14L'+18*d+' -25Z'
cut(shape,grad(-103,103,k===1?sea:coral,k===1?coat:wine,night),k===1?mint:honey,3)
c.save();c.clip(new Path2D(shape));L([[0,-91],[56,-91],[56,91],[0,91]],honey,2)
if(k===3){each(6,i=>poly([[26,-83+29*i],[47,-71+29*i],[26,-59+29*i]],amber,cream))}
else{O(0,0,42,honey);each(8,(i,a)=>at(0,0,a,1,()=>poly([[0,-6],[33,0],[0,6]],amber,cream)))}
c.restore()
})})
}
function tide17(k){
let q=sm(.26,.89),b=sm(.94,.66)
if(k===0)q=ease17((t-.14)/.43)
let X=-221+396*q,Y=117-207*q
if(k===1){X=-254+490*q;Y=90-167*q}
if(k===2){X=-132+270*q;Y=190-332*q}
if(k===3){X=-246+420*q;Y=143-250*q}
if(k===4){X=-242+448*q;Y=86-160*q}
let angle=[-.49,-.33,-.92,-.54,-.34][k]
let zz=k===0?ease17((t-.5)/.3):b
if(k===1||k===4)pair(()=>at(151+98*b,91-41*b,.17*b,.48+.21*b,()=>mirror(-1,()=>surge(0,0,0,1))))
each(4,i=>{let fn=w=>{let x=w*sm(.2,.96);return [-258+x*516,110+i*17-S(P*x)*(45+24*zz)+S(x*13+i+u*2)*(k===0?4:10)]}
trace(71,fn,[ice13,sea,coat,blue][i],i===0?4:3)})
target17(zz,k)
if(k===3)fade(1-b,()=>{for(let d of D)trace(47,w=>[X-184*w,Y+103*w+d*28*S(w*P)],honey,5)})
pierce(X,Y,angle,k===2?1.11:1.23)
if(k===4)at(-X,-Y,angle+P,1.02,()=>pierce(0,0,0,1))
if(k!==0){spray13(0,46,.76,sea,.86);burst16(0,0,.83,honey,13)}
else burst16(0,0,.98,honey,12)
}

function standard(k){
let z=sm(.12,.77),q=sm(.06,.66)
pair(()=>at(25,32,0,open14,()=>{let pts=Array.from({length:31},(_,i)=>[i*8,15*S(i*.26-u*2)-48*i/30]);poly(pts.concat(pts.slice().reverse().map(([x,y])=>[x,y+56])),wine,amber)}))
wreath(z,1.05,honey)
at(0,0,0,1,()=>{c.scale(.1+.9*Math.abs(C(P*q)),1);shield(enter*(.97+.07*B(.56,.37)),-1.8+1.8*q,2)})
pair(d=>{
let start=.91+(k===1&&d===1?.235:0),b=sm(start,k===1?.43:.59)
if(!b)return
function pose(x){
let h=1-x,X=162,Y=-104,r=-.855
if(k===0){X+=140*h;Y+=248*h;r+=1.91*h}
if(k===1){X-=304*h;Y+=340*h;r-=.33*S(P*x)}
if(k===2){X+=64*h;Y+=106*h;r+=T*h}
if(k===3){Y-=285*h;X+=70*h;r-=.73*h}
if(k===4){r-=1.53*h;X-=172*h;Y+=74*h}
return [X,Y,r]}
fade(clamp17(b*6),()=>{
let [x,y,r]=pose(b)
for(let i=5;i>0;i--){let [X,Y,R]=pose(Math.max(0,b-i*.039));fade(.14*(1-b),()=>L([[X+51*C(R),Y+51*S(R)],[X-188*C(R),Y-188*S(R)]],honey,6))}
at(x,y,r,1,()=>{pierce(0,0,0,1.04);cut('M-68 -9L-111 -21L-104 -8L-128 -1L-90 9L-65 4Z',red,honey)})
})
spark16(194,-144,21*B(start+.42,.46),cream)
})
}
function science(k){
let z=sm(.17,.83),b=sm(1.16,.49)
if(k===0){
each(16,(i,a)=>{let w=i%2?1:-1,l=1.6+(i%5)*.76,r=186-17*(i%7)
let fn=p=>[r*(C(a+w*l*p)-C(a))*.89,r*(S(a+w*l*p)-S(a))*.57]
fade(1-b,()=>{trace(56,q=>fn(q*z),i%2?jade:blue,1.6);trail16(fn,z,i%3?lime:pale,5,.067)})})
core(0,0,29*(1-z),cream)
}
if(k===1){
each(2,i=>{let x=(i?1:-1)*112
each(6,j=>{let p=(j/6+t*1.6)%1;fade((1-b)*S(P*p),()=>{O(x,0,185*p,i?lime:ice13);each(12,(j,a)=>dot(x+185*p*C(a),185*p*S(a),3,i?cream:fog))})});core(x,0,14*(1-b),cream)})
}
if(k===2){
at(0,0,.24*S(u),enter*(1-b),()=>{
halo(0,0,151,jade);dot(0,0,86,black);O(0,0,86,lime)
each(9,i=>{let r=101+i*18;let fn=p=>[r*C(p),.31*r*S(p)];trace(57,a=>fn(a*4+u*(3-i*.15)+i),i%2?jade:sea,3);trail16(fn,4+u*(3-i*.15)+i,honey,6,.7)})
cut('M-82 -24A86 86 0 0 1 82 -24Q0 -73 -82 -24Z',black,lime)})
}
if(k===3){
pair(()=>{at(224,0,0,enter,()=>{each(6,i=>{oval(i*10-28,0,29,106,coat,true);oval(i*10-28,0,29,106,i%2?mint:lime)})})
each(4,i=>{let f=p=>[206*(1-p),S(p*14+i+Math.floor(t*23))*13*S(P*p)+(i-1.5)*42*(1-p)]
fade(1-b,()=>trace(27,q=>f(q*z),i%2?mint:pale,i===1?4:2))})})
nucleus(z*(1-b)*1.36)}
if(k===4){
each(3,i=>{let a=i*2.094+u
at(153*(1-z)*C(a),112*(1-z)*S(a),a+.67,1-b,()=>{c.scale(.26+.74*Math.abs(C(u+i)),1);square13(0,0,1.8,0)})})
each(26,(i,a)=>{let r=217*B(.05,1.52);dot(r*C(a+u),.7*r*S(a+u),4,i%2?mint:honey)})}
blocked(b);burst16(0,0,1.28,lime,20)}
function embers18(x,y,start){each(43,i=>{let p=A(start+i%7*.013,.49+(i%4)*.115),a=i*21.33
let f=q=>[x+q*294*C(a),y-q*(146+150*Math.abs(S(a)))+270*q*q]
fade(1-p,()=>{L([f(p),f(p*.91)],coral,3);dot(...f(p),2,cream)})})}
function hills(){each(2,j=>{let a=Array.from({length:31},(_,i)=>[i*19-285,42+j*53-43*C(i*.56+j)-11*S(i*18)])
poly(a.concat([[264,144],[-267,144]]),j?night:bark,j?copper:amber)})}
function hammer18(x,y,r){at(x,y,r,1,()=>{cut('M-212 -5H17V9H-212Z',bronze,honey);cut('M-46 -53H40L52 -41V49H-36L-49 32Z',grad(-51,49,cream,stone,night),honey,3);L([[-37,36],[42,36]],cream,5)})}
function eye18(x,y,r,s,b,k=pink){at(x,y,r,s,()=>{
c.scale(1,Math.max(.01,b));let shape='M-134 0Q0 -126 134 0Q0 126 -134 0Z'
cut(shape,grad(-68,63,wine,black,purple15),k,4)
c.save();c.clip(new Path2D(shape));at(34*S(u*1.5),0,.34*u,1,()=>{
dot(0,0,57,k);each(25,(i,a)=>L([[22*C(a),22*S(a)],[52*C(a),52*S(a)]],berry,3));dot(0,0,31,black);dot(-15,-19,10,pale);dot(5,-13,4,cream)});c.restore()})}
if(v<5)science(v)
else if(v<10)standard(v-5)
else switch(v){
case 10:{
at(0,38,0,enter,()=>{cut('M-190 0H179Q158 44 66 48L52 88L105 117H-101L-56 84L-73 43Z',grad(0,118,stone,night,bark),honey,3)
L([[-145,9],[141,9]],cream,4)})
let f=sm(.21,.53)-.71*sm(.74,.31)+.71*sm(1.07,.27)-.66*sm(1.36,.46)
hammer18(19,-129+109*f,-.83+.83*f)
L([[-87,32],[104,32]],coral,12)
embers18(0,29,.74);embers18(0,29,1.34);break}
case 11:{
at(0,0,0,enter,()=>{halo(0,6,197,coral);dot(0,10,129,coral);each(6,i=>L([[-118+7*i,38+i*14],[118-7*i,38+i*14]],wine,4));hills()})
at(-69,112-173*turn,0,1,()=>{pair(()=>{L([[41,28],[70,198]],bronze,13);L([[42,43],[-52,156]],honey,4)})
cut('M-84 -28L0 -81L84 -28H64V39H-64V-28Z',night,honey)
cut('M-52 -19H52V9H-52Z',amber,cream)
fade(.44,()=>poly([[51,-14],[284,-50+98*S(u)],[284,10+98*S(u)]],honey,amber))});break}
case 12:{
reward(0,99-97*enter,.16*(1-z16),1.58*enter)
each(7,i=>{let b=sm(.18+i*.13,.52),x=(i-3)*74;at(x*(1-b),-141+137*b-37*S(b*P),u,1,()=>{glow17(0,0,13,honey);star(0,0,23*(1-b),amber,0)})})
burst16(0,0,1.44,amber);spark16(0,0,53*B(1.29,.6),cream);break}
case 13:{
at(0,0,0,enter,()=>{dot(97,-62,83,cream);hills()
each(7,i=>{let x=-213+68*i;at(x,102+16*S(i),.22*S(u*2+i),.72,()=>{dot(0,-36,18,black);cut('M-27 41L-21 -14L-41 -42L-32 -52L1 -23L29 -71L39 -62L21 -13L32 41Z',black,bark)})})})
pair(()=>at(328-239*turn,0,0,1,()=>{O(0,0,119,amber);O(0,0,111,cream);L([[-64,0],[64,0]],coral,2);L([[0,-54],[0,54]],coral,2)}));break}
case 14:{
hills();each(5,i=>at((i-2)*92,283-238*sm(.04+i*.115,.39),i%2?.18:-.15,1,()=>{cut('M-39 -106H39V112H-39Z',grad(-109,116,bronze,bark,night),amber);each(4,j=>L([[-26+j*16,-92],[-29+j*16,86]],bark,2))}))
pair(d=>at(d*362*(1-sm(.58,.54)),0,.34,1,()=>{cut('M-251 -22H251V22H-251Z',bark,honey);each(5,i=>dot(-181+i*90,0,6,cream))}))
embers18(0,0,1.09);break}

case 15:{
each(7,i=>{let p=(i/7+t*.88)%1;fade(S(P*p),()=>at(0,0,(p-.5)*.9,p*2.25,()=>cut('M-133 0Q0 -112 133 0Q0 112 -133 0Z',black,berry,2)))})
eye18(0,0,0,1.39,sm(.34,.53)-.89*B(1.32,.21));break}
case 16:{
each(10,(i,a)=>{let q=sm(.81,.76),b=168+18*S(i*3)
at(q*89*C(a),q*61*S(a),.25*q*C(4*i),enter,()=>{
let pts=[[0,0],[b*C(a),b*S(a)],[b*C(a+.628),b*S(a+.628)]]
poly(pts,i%2?purple15:night,lav);c.save();c.clip();eye18(0,0,0,1.05,turn);c.restore()})})
burst16(0,0,.94,pink);break}
case 17:{
let q=sm(.07,.94)
pair(()=>at(343-229*q,0,0,enter,()=>{cut('M0 -143H54V143H0Z',grad(-146,144,red,wine,black),pink);each(7,i=>poly([[0,-126+i*37],[-31,-109+i*37],[0,-92+i*37]],cream,coral))}))
eye18(0,0,0,1.47-.88*q+.62*late,enter,coral);pair(()=>burst16(102,0,1.07,red,11));break}
case 18:{
let q=sm(.11,.79)
pair(()=>at(286-170*q,0,-.27,enter,()=>{
cut('M-83 -104L57 -151L116 -35L66 96L-82 139L-109 0Z',grad(-154,142,lav,purple15,night),pink,3)
eye18(0,0,.09,.69,sm(.73,.41),coral)
each(4,i=>poly([[-60+i*31,61],[-43+i*31,91],[-29+i*31,51]],cream,rose15))}));break}
case 19:{
each(10,(i,a)=>eye18(222*C(a),134*S(a),.22*C(i),.43,sm(.046*i,.32)*(1-sm(1.27,.49)),i%2?pink:lav))
eye18(0,0,0,1.07+.7*late,sm(.6,.51),red);break}
case 21:tide17(0);break
}}
ctx.restore()}



return {k:2,draw(c,t){ctx=c;try{draw(9,t)}finally{ctx=null}}}})();
src["39"]=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
const clips={};function drawEncoreChoice(ctx,id,t,w,h,j=0){
ctx.save();try{ctx.clearRect(0,0,w,h);ctx.translate(w/2,h/2);let scale=Math.min(w/700,h/430);ctx.scale(scale,scale);
const c=ctx,clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>1-(1-clamp(x))**3,T=Math.PI*2,P=Math.PI,S=Math.sin,C=Math.cos,u=t*T,m=ease(t*3),h1=ease((t-.35)*4),sec=t*2,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),D=[-1,1],fade=(z,f)=>{c.save();c.globalAlpha*=clamp(z);f();c.restore()},trace=(N,f,k,w=1.6)=>L(Array.from({length:N},(_,i)=>f(i/(N-1))),k,w),a=id==='10'?'#daabff':'#ffb382',b='#ffe586',gold='#ffe19b',white='#fff3db';
ctx.globalAlpha*=clamp(10*t)*clamp(8*(1-t));ctx.lineJoin=ctx.lineCap='round';ctx.shadowColor=a;ctx.shadowBlur=6;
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
if(id==='81'){const j=0,W=white,a='#ffcd90',exit=A(1.56,.42)**2,beat=(s,d)=>Math.exp(-(((sec-s)/d)**2)),sm=(s,d)=>(1-C(P*A(s,d)))/2;c.shadowColor=a;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function shell(x,y,r,size,k=a){at(x,y,r,size,()=>{path('M-53 7Q-45 -30 0 -32Q46 -30 53 7Q16 26 -53 7Z',gold,'#433043');trace(32,p=>[88*p-44,5-28*S(P*p)],k);each(9,i=>{let d=(i+.5)*P/9;L([[45*C(d),4-27*S(d)],[51*C(d),5-36*S(d)]],gold,3)});L([[-17,2],[-3,-1],[8,0]],k,1.5)})}
function steam(x,y,l){each(3,i=>{let p=(t*2+i*.33)%1;fade(l*S(p*P),()=>trace(16,q=>[x+(i-1)*31+9*S(7*q+u*3+i),y-49*p-55*q],W,1.6))})}

const landings=[
[[-246,-86],[185,-123],[-158,114],[251,55],[-33,-122]],
[[-235,82],[234,89],[-175,-95],[172,-99],[0,-140]],
[[-242,-112],[-144,67],[30,-105],[230,-54],[170,135]],
[[246,-118],[-247,108],[184,64],[-179,-71],[4,-136]],
[[-248,31],[249,-25],[-120,-125],[117,-124],[0,118]]
][j],lid=E(.28,.82),boil=1-E(.92,.7);
steam(0,-15,m*boil)
at(0,38+54*exit,.026*S(9*u)*boil,1.26*m,()=>{
D.forEach(d=>oval(d*115,7,22,12,gold));path('M-118 -18H118L89 94H-89Z',a,'#302037')
trace(57,k=>[200*k-100,66+12*S(P*k)],gold,2)
oval(0,-18,120,16,'#673d3b',true);oval(0,-18,120,16,gold)
each(10,i=>{let r=(t*4+.382*i)%1;fade(boil*S(P*r),()=>O(90*S(i*7),-15-r*48,2+6*r,white))})
fade(1-E(.56,.58),()=>at(181*lid,-34-94*B(.28,1.13),4.6*lid,1,()=>{path('M-117 0Q-88 -41 0 -41Q85 -41 117 0Z',a,'#35233b');oval(0,0,118,10,gold);O(0,-51,11,gold)}))
})
each(5,i=>{let start=.29+.14*i,p=A(start,.86),[x,y]=landings[i],land=beat(start+.86,.065),f=sm(start,.86)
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
const impact=Math.exp(-(((sec-.93)/.13)**2));let tilt=twist+(j===1?.66*(1-h1):j===2?.25*S(u*2):j===4?1.17*(1-h1):0)
lens(0,0,(size+.06*impact)*h1,tilt);burst(0,0,A(.93,.8),gold,39,287);halo(0,0,1+74*impact,white);
if(j===2||j===4)fade(B(.93,.86),()=>oval(0,0,303*E(.93,.86),163*E(.93,.86),a,false,tilt))
if(j===3)fade(B(.91,.64),()=>at(0,0,tilt,1,()=>L([[-322,0],[322,0]],white,4)))
}
}finally{ctx.restore()}}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;
const n=Math.floor(v/5),a='#95dcff #97e6d4 #ffa47a #e2a0ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
const white='#fff5da',blush='#ff849b',blue='#86eaff',ink='#161229',sm=(s,d)=>(1-C(P*A(s,d)))/2
function glint(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,u)}
function mirror(j,f){c.save();c.scale(j,1);f();c.restore()}

{
const fog='#9df5e2',pale='#e5fbff',dark='#112338',coat='#245565',berry='#b94c64',pink='#ff9faf',sea='#59cfdb',amber='#ffcc76',lav='#b0a6ff'
const l=sm(.55,.68),rise=sm(.02,.64),drift=sm(.03,1.86),sink=sm(1.61,.39)
function dot(x,y,r,k){oval(x,y,r,r,k,true)}
function gleam(x,y,r,k=gold){halo(x,y,r*3,k);star(x,y,r,k,.32*u)}

const k=v%5,red='#e74f5f',black='#180f24',cream='#ffebba',jade='#57cda4',blue='#4c84bd',wine='#812639'

let pull=sm(.12,.92),clash=sm(.67,.36),kick=B(.83,.48)
const inkBlue='#30315c',vio='#aa86f8',minty='#74f7ce'
function cut(d,fill,stroke=gold,w=2){let p=new Path2D(d);c.fillStyle=fill;c.fill(p);c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}

function pair(f){for(let d of D)mirror(d,()=>f(d))}

const lime='#d3ff85',pine='#196255',night='#101c36',ice13='#94edff',bronze='#ac572f',coral='#ff805d',honey='#ffdc8c',iris='#7675cb'
let enter=sm(.04,.48),turn=sm(.41,.83),snap=sm(.82,.21),late=sm(1.1,.56),travel=sm(.03,1.91)
c.shadowBlur=2
function grad(y,h,...ks){let g=c.createLinearGradient(0,y,0,h);ks.forEach((k,i)=>g.addColorStop(i/(ks.length-1),k));return g}
function poly(pts,k,s=cream,w=1.6){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=k;c.fill();c.strokeStyle=s;c.lineWidth=w;c.stroke()}
function reward(x,y,r,s){at(x,y,r,s,()=>{cut('M-44 -64H44V64H-44Z',grad(-64,64,blue,night),cream,3);cut('M-36 -55H36V55H-36Z',night,amber,1);each(5,(i,a)=>at(0,0,a,1,()=>poly([[0,-34],[8,-10],[0,0],[-8,-10]],i%2?honey:cream,honey)));for(let d of D)L([[-27,44*d],[27,44*d]],red,4)})}
function shard(i,a,r,z){at(r*C(a),r*S(a),a+z*3,1,()=>{poly([[-24,-12],[22,-22],[12,12],[-11,19]],i%2?pine:jade,lime);poly([[-24,-12],[22,-22],[0,0]],fog,jade)})}
function spray13(x,y,start,k,sz=1){let r=A(start,.63);fade(1-r,()=>each(21,(i,a)=>{let X=x+sz*(62+i%5*31)*r*C(a),Y=y+sz*(r*r*149-r*(111+i%7*31));at(X,Y,a+r*4,sz*(1-r)*.87,()=>cut('M0 -14Q10 7 0 8Q-8 7 0 -14Z',k,pale,1))}))}
function sea13(y,sz=1){for(let i=0;i<3;i++)at(0,y+i*17,0,sz,()=>{let w=270-i*27;let points=Array.from({length:71},(_,j)=>[-w+j*w/35,8*S(j*.37-u*3+i)+4*C(j*.13+i)]);poly([...points,[w-25,14],[0,22],[25-w,14]],[coat,blue,night][i],coat);L(points,i===0?pale:sea,2.6)})}
function spark13(x,y,r,k){if(r>.2)gleam(x,y,r,k)}
function square13(x,y,s,r){at(x,y,r,s,()=>{cut('M-46 -46H46V46H-46Z',grad(-46,46,pine,night),lime,2.6);cut('M0 -34L34 0L0 34L-34 0Z',jade,fog);cut('M0 -34V34L34 0Z',coat,lime);dot(0,0,6,cream)})}

const mint='#85ffd3',leaf='#6dbe72',rust='#963432',sunny='#ffba48',stone='#a78c6a'
let open14=sm(.12,.61),fall=sm(.9,.72),go=sm(.04,1.83)

const sand='#ffe0a2',water15='#12b6bc',rose15='#fe6c76',purple15='#452858',bark='#75432f'
let bloom15=sm(.03,.63),after15=sm(1.28,.53)

function spark16(x,y,r,k){if(r>.2)gleam(x,y,r,k)}
function core(x,y,r,k=lime){if(r<.2)return;halo(x,y,r*3.7,k);dot(x,y,r,k);dot(x-r*.16,y-r*.16,r*.66,pale)}
function trail16(fn,q,k,w=7,len=.17){let [x,y]=fn(q);c.save();c.globalCompositeOperation='lighter';each(29,i=>{let [X,Y]=fn(q-i*len/29);fade(.69*(1-i/29),()=>dot(X,Y,w*(1-i/32),k))});core(x,y,w,k);c.restore()}
function burst16(x,y,start,k,n=25){let q=A(start,.69);fade(1-q,()=>each(n,(i,a)=>{let r=q*(79+117*(.5+.5*C(39*i)));L([[x+r*C(a),y+r*S(a)],[x+r*.88*C(a),y+r*.88*S(a)]],k,1+i%3);dot(x+r*C(a),y+r*S(a),2,k)}))}
function orbital(x,y,r,a,j){at(x,y,a,r,()=>{let fn=p=>[165*C(T*p),59*S(T*p)];fade(.32,()=>trace(88,fn,j?fog:lime,2));trail16(fn,t*2.1+j*.34,j===1?ice13:lime,9,.23)})}
function nucleus(r){at(0,0,u,Math.max(.001,r),()=>{halo(0,0,84,lime);each(7,(i,a)=>{let x=22*C(a),y=22*S(a);dot(x,y,13,i%2?pine:jade);O(x,y,13,fog);dot(x-3,y-4,5,cream)});core(0,0,16,lime)})}
function surge(x,y,r,s,col=sea){at(x,y,r,s,()=>{
cut('M-228 94Q-115 92 -42 -35C27 -165 172 -133 182 -26Q133 -78 95 -27Q44 54 196 94Q25 137 -228 94Z',grad(-112,112,col,coat,night),col,3)
each(5,i=>trace(40,b=>[-198+i*36+225*b,96-169*b*b+18*S(4*b+i*.22)+9*i],i===0?pale:col,2))
each(17,i=>{let a=i*.137;dot(80+92*C(a),-34-76*S(a)+4*S(u*4+i),7+7*S(a),pale)})
each(15,i=>{let q=(t*2+i*.129)%1;fade(1-q,()=>dot(144+94*q,-68+93*q*q+19*C(i),2+i%4,pale))})})}
function pierce(x,y,r,s){at(x,y,r,s,()=>{
cut('M-260 -5L-46 -7L-46 7L-260 5Z',bronze,honey)
cut('M-78 0L-32 -22L53 0L-32 22Z',cream,amber);poly([[-78,0],[53,0],[-32,22]],coral,honey)
each(5,i=>L([[-231+i*9,-8],[-235+i*9,8]],coral,5));spark13(48,0,12,honey)})}
function wreath(z,s=1,k=honey){pair(()=>at(0,0,0,s,()=>{
function pt(b){return [12+161*S(b*2.76),143-293*b]}
trace(55,b=>pt(b*z),k,4)
each(11,i=>{let a=(i+.2)/11,[x,y]=pt(a),f=Math.atan2(-293,445*C(a*2.76))
for(let d of D)at(x,y,f+d*.58,Math.max(0,Math.min(1,(z-a)*10)),()=>{cut('M0 0Q9 -27 57 0Q20 22 0 0Z',d>0?k:bronze,cream,1.3);L([[0,0],[42,0]],bark,1)})})}))}
function shield(s,r,kind=0){at(0,0,r,s,()=>{c.scale(.82,1)
let metal=grad(-130,131,cream,amber,bronze,honey)
dot(0,0,130,metal);O(0,0,130,cream);dot(0,0,108,kind===1?inkBlue:wine);O(0,0,109,bark);O(0,0,101,amber)
each(30,(i,a)=>dot(119*C(a),119*S(a),3.6,bark))
each(kind===2?16:8,(i,a)=>at(0,0,a,1,()=>{poly([[20,0],[44,-12],[i%2&&kind===2?64:93,0],[44,12]],metal,honey);L([[38,0],[72,0]],bronze,2)}))
dot(0,0,32,metal);O(0,0,33,cream);dot(-8,-10,8,cream)
c.save();c.beginPath();c.arc(0,0,130,0,T);c.clip();at(-250+500*sm(.57,.83),0,.43,1,()=>{c.fillStyle='#fff9ca55';c.fillRect(-19,-199,38,398);c.fillRect(26,-199,8,398)});c.restore()})}
let z16=sm(.48,.97),kick16=B(.81,.54)

const copper='#bd653a',scarlet='#dc303b',sun17='#ffad39',chalk='#fff5c6'
let j17=v%5,sec17=2*t
function clamp17(x){return Math.max(0,Math.min(1,x))}
function ease17(x){return 1-(1-clamp17(x))**3}
function glow17(x,y,r,k){if(r>.1){halo(x,y,r*2,k);dot(x,y,r,k);dot(x,y,r*.67,cream)}}
function blocked(q){if(!q)return
fade(q,()=>at(0,0,0,.84+.16*q,()=>{
cut('M-93 -93H93V93H-93Z',grad(-93,93,pine,night,black),honey,4)
pair(()=>{each(2,i=>at(0,0,i*P,1,()=>L([[55,-80],[80,-80],[80,-55]],mint,4)))})
O(0,0,61,lime);L([[-46,46],[46,-46]],lime,9);L([[-46,46],[46,-46]],pale,2)
fade(1-q,()=>O(0,0,106+76*q,fog))
}))}
function pieces(j){
let z=sm(.32,.86),seal=sm(1.22,.43)
fade(1-z,()=>{cut('M-86 -86H86V86H-86Z','#142a2b',amber,3);each(4,i=>pair(d=>at(0,0,d===1?0:P/2,1,()=>L([[-51+i*34,-86],[-51+i*34,86]],pine,1.6))))})
function pos(i,b){
let x=(i%5)-2,y=(i/5|0)-2,a=(x*5+y)*2.399+b*3,r=167+((x+y+8)%4)*23
let p=ease17((b-.18)/.45),q=1-ease17((b-.63)/.21)
let X=r*C(a),Y=.69*r*S(a)
if(j===1){p=clamp17((b-.12-x*.04)/.44);X=x*96+49*C(2*a);Y=106*S(x*.8+7*b)+y*28}
if(j===2){X=(i%2?1:-1)*(142+82*C(a*1.7));Y=102*S(a*1.7)+33*C(i)}
if(j===3){a=i*2.4+9*b;r=50+9*i;X=r*C(a);Y=.65*r*S(a);q=1-ease17((b-.54-.004*i)/.25)}
if(j===4){X=r*C(a*2.3);Y=132*S(2*a);p=ease17((b-.14-.016*y)/.35)}
return [x*34*(1-p)+X*p*q,y*34*(1-p)+Y*p*q]}
fade(1-seal,()=>each(25,i=>{
let col=i%2?lime:honey,fn=b=>pos(i,b)
let [x,y]=fn(t)
fade(.45,()=>trace(14,q=>fn(Math.max(0,t-.053*q)),col,2))
glow17(x,y,5+1.8*S(i+u*2),col)
}))
if(j===1||j===2)fade(B(.35,1.17),()=>pair(()=>{let X=j===1?0:142;at(X,0,j===1?.5*u:.32,1,()=>{oval(0,0,j===1?179:108,56,mint);trail16(w=>[(j===1?179:108)*C(w),56*S(w)],2*u,ice13,6,1)})}))
if(j===3)fade(B(.16,1.33),()=>{dot(0,0,43*z,black);O(0,0,43*z,lime);oval(0,0,95*z,26*z,amber,false,-.28)})
if(j===4)fade(B(.25,1.2),()=>{each(3,i=>orbital(0,0,.85,i*P/3+u*.29,i));nucleus(.66*z)})
blocked(seal);burst16(0,0,1.39,j%2?lime:honey,17)
}
function target17(split,k){
pair(d=>{let y=-d*split*(k===2?77:32)
at(split*(k===1?156:109),y,split*.32*d,enter,()=>{
let shape='M0 -103H68V103H0L'+18*d+' 55L'+(-11*d)+' 14L'+18*d+' -25Z'
cut(shape,grad(-103,103,k===1?sea:coral,k===1?coat:wine,night),k===1?mint:honey,3)
c.save();c.clip(new Path2D(shape));L([[0,-91],[56,-91],[56,91],[0,91]],honey,2)
if(k===3){each(6,i=>poly([[26,-83+29*i],[47,-71+29*i],[26,-59+29*i]],amber,cream))}
else{O(0,0,42,honey);each(8,(i,a)=>at(0,0,a,1,()=>poly([[0,-6],[33,0],[0,6]],amber,cream)))}
c.restore()
})})
}
function tide17(k){
let q=sm(.26,.89),b=sm(.94,.66)
if(k===0)q=ease17((t-.14)/.43)
let X=-221+396*q,Y=117-207*q
if(k===1){X=-254+490*q;Y=90-167*q}
if(k===2){X=-132+270*q;Y=190-332*q}
if(k===3){X=-246+420*q;Y=143-250*q}
if(k===4){X=-242+448*q;Y=86-160*q}
let angle=[-.49,-.33,-.92,-.54,-.34][k]
let zz=k===0?ease17((t-.5)/.3):b
if(k===1||k===4)pair(()=>at(151+98*b,91-41*b,.17*b,.48+.21*b,()=>mirror(-1,()=>surge(0,0,0,1))))
each(4,i=>{let fn=w=>{let x=w*sm(.2,.96);return [-258+x*516,110+i*17-S(P*x)*(45+24*zz)+S(x*13+i+u*2)*(k===0?4:10)]}
trace(71,fn,[ice13,sea,coat,blue][i],i===0?4:3)})
target17(zz,k)
if(k===3)fade(1-b,()=>{for(let d of D)trace(47,w=>[X-184*w,Y+103*w+d*28*S(w*P)],honey,5)})
pierce(X,Y,angle,k===2?1.11:1.23)
if(k===4)at(-X,-Y,angle+P,1.02,()=>pierce(0,0,0,1))
if(k!==0){spray13(0,46,.76,sea,.86);burst16(0,0,.83,honey,13)}
else burst16(0,0,.98,honey,12)
}
function guard17(k){
let q=sm(.29,.81),z=sm(.61,1.09),roll=-1.8+1.8*q,sc=enter*(.97+.13*kick16)
if(k===1){let b=sm(.16,.75);at(0,0,.21*u,b,()=>each(16,(i,a)=>at(0,0,a,1,()=>poly([[107,-6],[151+25*(i%2),0],[107,6]],amber,cream))))}
if(k===2){pair(()=>at(25,32,0,open14,()=>{let pts=Array.from({length:31},(_,i)=>[i*8,15*S(i*.26-u*2)-48*i/30]);poly(pts.concat(pts.slice().reverse().map(([x,y])=>[x,y+56])),wine,amber)}))}
pair(d=>{let a=k===2?.43+.44*q:k===4?1.16-.52*q:.73
let b=k===3?sm(.06+(d===1?.38:0),.63):q
pierce(274-(k===1?83:100)*b,-152+42*b,-a,.97)})
if(k===4){roll=.36*(1-q);sc=.42*enter+.61*q;z=sm(.16,1.25)}
wreath(z,k===2?1.05:1,k===4?mint:honey)
at(0,k===3?(-235+235*enter):0,0,1,()=>{
if(k===2)c.scale(.1+.9*Math.abs(C(P*q)),1)
shield(sc,roll,2)})
burst16(0,0,k===3?.65:1.01,honey,19)
if(k===3)burst16(0,0,1.06,cream,15)
if(k!==0)pair(()=>spark16(159,-121,15*B(1.11,.64),cream))
}

function fist17(x,y,rot,s,k){at(x,y,rot,s,()=>{
cut('M-54 228L-49 45L-84 -21L-80 -90L-54 -97L-47 -123L42 -130L79 -104L83 -24L44 53L63 228Z',grad(-125,173,honey,bronze,bark),cream,3)
cut('M-46 221L-38 88L-17 66L-28 221Z',copper,bark,1)
each(4,i=>at(-65+i*37,-90-18*S(i*.87),0,1,()=>{
cut('M-16 -16Q-15 -33 18 -20V37Q13 57 -16 37Z',grad(-22,44,cream,amber,copper),bark,3)
L([[-7,6],[8,7]],copper,2)}))
cut('M-77 -48L-28 -68Q-12 -70 42 -39Q39 -10 1 -19L-29 -24L-13 8L-38 30Z',grad(-66,22,cream,honey,bronze),bark,4)
L([[-25,-21],[-5,-9],[34,-8]],bark,3)
cut('M-64 51L55 34L64 90L-60 104Z',grad(34,104,scarlet,wine),coral,3)
if(k===2){each(3,i=>L([[-53,64+i*12],[52,49+i*12]],i===1?scarlet:pale,7))}
else{L([[-56,90],[54,65]],red,5);star(3,67,10,cream,0)}
at(-44,76,.17*S(3*u),k===3&&s===1?.34:1,()=>{
let f=29*S(2*u)
cut('M0 0Q-106 '+(-51+f)+' -202 17L-151 21L-183 64Q-94 '+(-6+f)+' 0 31Z',grad(-27,50,scarlet,wine),coral)
L([[-10,14],[-87,6+f*.42],[-139,16]],pink,2)})})}
function dawn17(y,z,k){
at(0,y,0,z,()=>{
halo(0,0,199,sun17)
each(k===1?24:16,(i,a)=>at(0,0,a+.12*u,1,()=>{
let r=i%2?161:193
poly([[77,-9],[r+9*S(u+i),0],[77,9]],i%2?coral:honey,sun17,1)}))
dot(0,0,115,grad(-112,108,cream,sun17,scarlet));O(0,0,116,cream)
})}
function uprising17(k){
let z=sm(.06,.76),b=sm(.43,.84),y=258-247*z-11*B(.71,.35)
if(k===1){z=sm(.22,.53);y=247-239*z;dawn17(99-119*b,b,k);pair(()=>burst16(76,8,.72,honey,16))}
if(k===0)dawn17(134-149*b,b,k)
if(k===2){
at(0,0,-.13,1,()=>each(5,i=>{
let points=Array.from({length:48},(_,j)=>[-266+532*j/47,38*S(j*.16-u*2)+i*43-109])
let sz=[33,33,63,33,33][i],offset=[0,-10,-20,0,-10][i]
points=points.map(([x,y])=>[x*b,y+offset]);poly(points.concat(points.slice().reverse().map(([x,y])=>[x,y+sz])),[blue,cream,wine,cream,blue][i],night,1)
}));halo(0,-40,147,honey)}
if(k===3){dawn17(3,b*.91,k);pair(d=>{let a=sm(.55+(d+1)*.12,.51);at(204,263-213*a,.14,.66,()=>{c.save();c.scale(-1,1);fist17(0,0,0,1,3);c.restore()})})}
if(k===4){let r=sm(.66,.67)
pair(()=>each(4,i=>{let x=59+62*i+61*r,y=33+r*92*C(i*.68)
at(x,y,r*(i+.35),1,()=>{let h=i%2?10:23;for(let w of [14,7,2]){c.beginPath();c.ellipse(0,0,41,h,0,0,T);c.strokeStyle=w===14?bark:w===7?amber:cream;c.lineWidth=w;c.stroke()}})}))
dawn17(-11,r*.83,k);burst16(0,14,.69,honey,24)}
fist17(0,y,-.18+.21*z,k===3?.91:1,k)
}
if(v<5)pieces(j17);else if(v<10)tide17(j17);else if(v<15)guard17(j17);else uprising17(j17)
}
ctx.restore()}



return {k:4,draw(c,t){ctx=c;try{draw(18,t)}finally{ctx=null}}}})();
src["40"]=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
const clips={};function drawEncoreChoice(ctx,id,t,w,h,j=0){
ctx.save();try{ctx.clearRect(0,0,w,h);ctx.translate(w/2,h/2);let scale=Math.min(w/700,h/430);ctx.scale(scale,scale);
const c=ctx,clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>1-(1-clamp(x))**3,T=Math.PI*2,P=Math.PI,S=Math.sin,C=Math.cos,u=t*T,m=ease(t*3),h1=ease((t-.35)*4),sec=t*2,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),D=[-1,1],fade=(z,f)=>{c.save();c.globalAlpha*=clamp(z);f();c.restore()},trace=(N,f,k,w=1.6)=>L(Array.from({length:N},(_,i)=>f(i/(N-1))),k,w),a=id==='10'?'#daabff':'#ffb382',b='#ffe586',gold='#ffe19b',white='#fff3db';
ctx.globalAlpha*=clamp(10*t)*clamp(8*(1-t));ctx.lineJoin=ctx.lineCap='round';ctx.shadowColor=a;ctx.shadowBlur=6;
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
if(id==='81'){const j=0,W=white,a='#ffcd90',exit=A(1.56,.42)**2,beat=(s,d)=>Math.exp(-(((sec-s)/d)**2)),sm=(s,d)=>(1-C(P*A(s,d)))/2;c.shadowColor=a;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function shell(x,y,r,size,k=a){at(x,y,r,size,()=>{path('M-53 7Q-45 -30 0 -32Q46 -30 53 7Q16 26 -53 7Z',gold,'#433043');trace(32,p=>[88*p-44,5-28*S(P*p)],k);each(9,i=>{let d=(i+.5)*P/9;L([[45*C(d),4-27*S(d)],[51*C(d),5-36*S(d)]],gold,3)});L([[-17,2],[-3,-1],[8,0]],k,1.5)})}
function steam(x,y,l){each(3,i=>{let p=(t*2+i*.33)%1;fade(l*S(p*P),()=>trace(16,q=>[x+(i-1)*31+9*S(7*q+u*3+i),y-49*p-55*q],W,1.6))})}

const landings=[
[[-246,-86],[185,-123],[-158,114],[251,55],[-33,-122]],
[[-235,82],[234,89],[-175,-95],[172,-99],[0,-140]],
[[-242,-112],[-144,67],[30,-105],[230,-54],[170,135]],
[[246,-118],[-247,108],[184,64],[-179,-71],[4,-136]],
[[-248,31],[249,-25],[-120,-125],[117,-124],[0,118]]
][j],lid=E(.28,.82),boil=1-E(.92,.7);
steam(0,-15,m*boil)
at(0,38+54*exit,.026*S(9*u)*boil,1.26*m,()=>{
D.forEach(d=>oval(d*115,7,22,12,gold));path('M-118 -18H118L89 94H-89Z',a,'#302037')
trace(57,k=>[200*k-100,66+12*S(P*k)],gold,2)
oval(0,-18,120,16,'#673d3b',true);oval(0,-18,120,16,gold)
each(10,i=>{let r=(t*4+.382*i)%1;fade(boil*S(P*r),()=>O(90*S(i*7),-15-r*48,2+6*r,white))})
fade(1-E(.56,.58),()=>at(181*lid,-34-94*B(.28,1.13),4.6*lid,1,()=>{path('M-117 0Q-88 -41 0 -41Q85 -41 117 0Z',a,'#35233b');oval(0,0,118,10,gold);O(0,-51,11,gold)}))
})
each(5,i=>{let start=.29+.14*i,p=A(start,.86),[x,y]=landings[i],land=beat(start+.86,.065),f=sm(start,.86)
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
const impact=Math.exp(-(((sec-.93)/.13)**2));let tilt=twist+(j===1?.66*(1-h1):j===2?.25*S(u*2):j===4?1.17*(1-h1):0)
lens(0,0,(size+.06*impact)*h1,tilt);burst(0,0,A(.93,.8),gold,39,287);halo(0,0,1+74*impact,white);
if(j===2||j===4)fade(B(.93,.86),()=>oval(0,0,303*E(.93,.86),163*E(.93,.86),a,false,tilt))
if(j===3)fade(B(.91,.64),()=>at(0,0,tilt,1,()=>L([[-322,0],[322,0]],white,4)))
}
}finally{ctx.restore()}}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;
const n=Math.floor(v/5),a='#95dcff #97e6d4 #ffa47a #e2a0ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
const white='#fff5da',blush='#ff849b',blue='#86eaff',ink='#161229',sm=(s,d)=>(1-C(P*A(s,d)))/2
function glint(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,u)}
function mirror(j,f){c.save();c.scale(j,1);f();c.restore()}

{
const fog='#9df5e2',pale='#e5fbff',dark='#112338',coat='#245565',berry='#b94c64',pink='#ff9faf',sea='#59cfdb',amber='#ffcc76',lav='#b0a6ff'
const l=sm(.55,.68),rise=sm(.02,.64),drift=sm(.03,1.86),sink=sm(1.61,.39)
function dot(x,y,r,k){oval(x,y,r,r,k,true)}
function gleam(x,y,r,k=gold){halo(x,y,r*3,k);star(x,y,r,k,.32*u)}

const k=v%5,red='#e74f5f',black='#180f24',cream='#ffebba',jade='#57cda4',blue='#4c84bd',wine='#812639'

let pull=sm(.12,.92),clash=sm(.67,.36),kick=B(.83,.48)
const inkBlue='#30315c',vio='#aa86f8',minty='#74f7ce'
function cut(d,fill,stroke=gold,w=2){let p=new Path2D(d);c.fillStyle=fill;c.fill(p);c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}

function pair(f){for(let d of D)mirror(d,()=>f(d))}

const lime='#d3ff85',pine='#196255',night='#101c36',ice13='#94edff',bronze='#ac572f',coral='#ff805d',honey='#ffdc8c',iris='#7675cb'
let enter=sm(.04,.48),turn=sm(.41,.83),snap=sm(.82,.21),late=sm(1.1,.56),travel=sm(.03,1.91)
c.shadowBlur=2
function grad(y,h,...ks){let g=c.createLinearGradient(0,y,0,h);ks.forEach((k,i)=>g.addColorStop(i/(ks.length-1),k));return g}
function poly(pts,k,s=cream,w=1.6){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=k;c.fill();c.strokeStyle=s;c.lineWidth=w;c.stroke()}
function reward(x,y,r,s){at(x,y,r,s,()=>{cut('M-44 -64H44V64H-44Z',grad(-64,64,blue,night),cream,3);cut('M-36 -55H36V55H-36Z',night,amber,1);each(5,(i,a)=>at(0,0,a,1,()=>poly([[0,-34],[8,-10],[0,0],[-8,-10]],i%2?honey:cream,honey)));for(let d of D)L([[-27,44*d],[27,44*d]],red,4)})}
function shard(i,a,r,z){at(r*C(a),r*S(a),a+z*3,1,()=>{poly([[-24,-12],[22,-22],[12,12],[-11,19]],i%2?pine:jade,lime);poly([[-24,-12],[22,-22],[0,0]],fog,jade)})}
function spray13(x,y,start,k,sz=1){let r=A(start,.63);fade(1-r,()=>each(21,(i,a)=>{let X=x+sz*(62+i%5*31)*r*C(a),Y=y+sz*(r*r*149-r*(111+i%7*31));at(X,Y,a+r*4,sz*(1-r)*.87,()=>cut('M0 -14Q10 7 0 8Q-8 7 0 -14Z',k,pale,1))}))}
function sea13(y,sz=1){for(let i=0;i<3;i++)at(0,y+i*17,0,sz,()=>{let w=270-i*27;let points=Array.from({length:71},(_,j)=>[-w+j*w/35,8*S(j*.37-u*3+i)+4*C(j*.13+i)]);poly([...points,[w-25,14],[0,22],[25-w,14]],[coat,blue,night][i],coat);L(points,i===0?pale:sea,2.6)})}
function spark13(x,y,r,k){if(r>.2)gleam(x,y,r,k)}
function square13(x,y,s,r){at(x,y,r,s,()=>{cut('M-46 -46H46V46H-46Z',grad(-46,46,pine,night),lime,2.6);cut('M0 -34L34 0L0 34L-34 0Z',jade,fog);cut('M0 -34V34L34 0Z',coat,lime);})}

const mint='#85ffd3',leaf='#6dbe72',rust='#963432',sunny='#ffba48',stone='#a78c6a'
let open14=sm(.12,.61),fall=sm(.9,.72),go=sm(.04,1.83)

const sand='#ffe0a2',water15='#12b6bc',rose15='#fe6c76',purple15='#452858',bark='#75432f'
let bloom15=sm(.03,.63),after15=sm(1.28,.53)

function spark16(x,y,r,k){if(r>.2)gleam(x,y,r,k)}
function core(x,y,r,k=lime){if(r<.2)return;halo(x,y,r*3.7,k);dot(x,y,r,k);dot(x-r*.16,y-r*.16,r*.66,pale)}
function trail16(fn,q,k,w=7,len=.17){let [x,y]=fn(q);c.save();c.globalCompositeOperation='lighter';each(29,i=>{let [X,Y]=fn(q-i*len/29);fade(.69*(1-i/29),()=>dot(X,Y,w*(1-i/32),k))});core(x,y,w,k);c.restore()}
function burst16(x,y,start,k,n=25){let q=A(start,.69);fade(1-q,()=>each(n,(i,a)=>{let r=q*(79+117*(.5+.5*C(39*i)));L([[x+r*C(a),y+r*S(a)],[x+r*.88*C(a),y+r*.88*S(a)]],k,1+i%3);dot(x+r*C(a),y+r*S(a),2,k)}))}
function orbital(x,y,r,a,j){at(x,y,a,r,()=>{let fn=p=>[165*C(T*p),59*S(T*p)];fade(.32,()=>trace(88,fn,j?fog:lime,2));trail16(fn,t*2.1+j*.34,j===1?ice13:lime,9,.23)})}
function nucleus(r){at(0,0,u,Math.max(.001,r),()=>{halo(0,0,84,lime);each(7,(i,a)=>{let x=22*C(a),y=22*S(a);dot(x,y,13,i%2?pine:jade);O(x,y,13,fog);dot(x-3,y-4,5,cream)});core(0,0,16,lime)})}
function surge(x,y,r,s,col=sea){at(x,y,r,s,()=>{
cut('M-228 94Q-115 92 -42 -35C27 -165 172 -133 182 -26Q133 -78 95 -27Q44 54 196 94Q25 137 -228 94Z',grad(-112,112,col,coat,night),col,3)
each(5,i=>trace(40,b=>[-198+i*36+225*b,96-169*b*b+18*S(4*b+i*.22)+9*i],i===0?pale:col,2))
each(17,i=>{let a=i*.137;dot(80+92*C(a),-34-76*S(a)+4*S(u*4+i),7+7*S(a),pale)})
each(15,i=>{let q=(t*2+i*.129)%1;fade(1-q,()=>dot(144+94*q,-68+93*q*q+19*C(i),2+i%4,pale))})})}
function pierce(x,y,r,s){at(x,y,r,s,()=>{
cut('M-260 -5L-46 -7L-46 7L-260 5Z',bronze,honey)
cut('M-78 0L-32 -22L53 0L-32 22Z',cream,amber);poly([[-78,0],[53,0],[-32,22]],coral,honey)
each(5,i=>L([[-231+i*9,-8],[-235+i*9,8]],coral,5));spark13(48,0,12,honey)})}
function wreath(z,s=1,k=honey){pair(()=>at(0,0,0,s,()=>{
function pt(b){return [12+161*S(b*2.76),143-293*b]}
trace(55,b=>pt(b*z),k,4)
each(11,i=>{let a=(i+.2)/11,[x,y]=pt(a),f=Math.atan2(-293,445*C(a*2.76))
for(let d of D)at(x,y,f+d*.58,Math.max(0,Math.min(1,(z-a)*10)),()=>{cut('M0 0Q9 -27 57 0Q20 22 0 0Z',d>0?k:bronze,cream,1.3);L([[0,0],[42,0]],bark,1)})})}))}
function shield(s,r,kind=0){at(0,0,r,s,()=>{c.scale(.82,1)
let metal=grad(-130,131,cream,amber,bronze,honey)
dot(0,0,130,metal);O(0,0,130,cream);dot(0,0,108,kind===1?inkBlue:wine);O(0,0,109,bark);O(0,0,101,amber)
each(30,(i,a)=>dot(119*C(a),119*S(a),3.6,bark))
each(kind===2?16:8,(i,a)=>at(0,0,a,1,()=>{poly([[20,0],[44,-12],[i%2&&kind===2?64:93,0],[44,12]],metal,honey);L([[38,0],[72,0]],bronze,2)}))
dot(0,0,32,metal);O(0,0,33,cream);dot(-8,-10,8,cream)
c.save();c.beginPath();c.arc(0,0,130,0,T);c.clip();at(-250+500*sm(.57,.83),0,.43,1,()=>{c.fillStyle='#fff9ca55';c.fillRect(-19,-199,38,398);c.fillRect(26,-199,8,398)});c.restore()})}
let z16=sm(.48,.97),kick16=B(.81,.54)

const copper='#bd653a',scarlet='#dc303b',sun17='#ffad39',chalk='#fff5c6'
let j17=v%5,sec17=2*t
function clamp17(x){return Math.max(0,Math.min(1,x))}
function ease17(x){return 1-(1-clamp17(x))**3}
function glow17(x,y,r,k){if(r>.1){halo(x,y,r*2,k);dot(x,y,r,k);dot(x,y,r*.67,cream)}}
function blocked(q){if(!q)return
let s=[1.39,1.58,1.72][v],spin=v===1?.68*(1-q):0
fade(q,()=>at(0,0,spin,s*(.72+.28*q+(v===2?.14*S(P*q):0)),()=>{
cut('M-93 -93H93V93H-93Z',grad(-93,93,pine,night,black),honey,4)
pair(()=>{each(2,i=>at(0,0,i*P,1,()=>L([[55,-80],[80,-80],[80,-55]],mint,4)))})
O(0,0,61,lime);L([[-46,46],[46,-46]],lime,9);L([[-46,46],[46,-46]],pale,2)
if(v===1)O(0,0,68,fog);if(v===2)pair(()=>L([[-93,0],[-80,0]],amber,4))
}))}
const time19=2*t
function squares19(k){
let hit=[1.34,1.43,1.51][k],lock=sm(hit,.21)
function motion(i,w){
let phase=i*T/3,sw=clamp17((w-hit+.29)/.29),r=1-sw*sw
let a=phase+w*4,x,y,rot,depth
if(k===0){
a+=2.2*S(w*4.6)+w*2.6
let spread=1-.89*Math.exp(-((w-.52)**2)/.012)
x=226*C(a)*spread;y=109*S(a)*spread+21*S(w*13+i)
rot=a+phase+w*2.5;depth=C(a)
}else if(k===1){
function bounce(n){return Math.asin(S(n))*2/P}
x=236*bounce(w*(5.4+i*.9)+phase);y=121*bounce(w*(8.7-i*.73)+phase+.6)
rot=phase+(i===1?-1:1)*(w*7+1.2*S(7*w));depth=S(w*6+phase)
}else{
a=phase+w*5.6+w*w*2.9+(v===1?.65*S(w*7):v===2?-.48*S(w*9):0)
let z=1-.59*Math.exp(-((w-.89)**2)/.014)
x=219*C(a)*z;y=84*S(2*a)*z+36*S(a-1);depth=C(a);rot=-a*.79+1.25*S(w*8+i)
}
return [x*r,y*r,rot*(1-sw)+sw*Math.round(rot/(P/2))*P/2,(1.17+.34*depth)*(.26+.74*Math.abs(C(a*1.36+i))),depth]
}
for(let i of [0,1,2].sort((a,b)=>motion(a,time19)[4]-motion(b,time19)[4])){
let col=[mint,lime,amber][i],p=motion(i,time19)
for(let n=6;n>0;n--){let [x,y,r,w]=motion(i,time19-.014*n)
fade(.12*(1-n/7)*(1-lock),()=>at(x,y,r,1,()=>{c.scale(w,1.13);cut('M-46 -46H46V46H-46Z',pine,col,3)}))}
at(p[0],p[1],p[2],1-lock,()=>{
c.scale(p[3],1.18+.28*p[4]);cut('M-49 -49H49V49H-49Z',grad(-49,49,pine,night),col,3)
poly([[0,-37],[37,0],[0,37],[-37,0]],jade,fog);poly([[0,-37],[37,0],[0,37]],coat,col)
})
}
each(26,i=>{let r=sm(.04,.41)*(1-sm(hit-.23,.25)),a=i*2.4+u*(i%2?1:-1)
dot(r*(251+i%4*15)*C(a),r*168*S(a),1+i%3,i%2?mint:honey)})
if(!k)burst16(0,0,.52,ice13,14)
if(k===1)for(let i=0;i<3;i++){let [x,y]=motion(i,time19);if(Math.abs(x)>215||Math.abs(y)>111)core(x,y,16,amber)}
burst16(0,0,hit,honey,34);blocked(lock)
}
function forge19(k){
let beats=[[.72,1.39],[.51,.94,1.48],[.39,.71,1.02,1.53]][k]
let kicks=0,progress=0
for(let h of beats){let p=time19-h;if(p>=0){kicks+=Math.exp(-p*18)*S(54*p);progress++}}
at(3*kicks,14*kicks,0,1,()=>{
at(0,46,0,sm(0,.21),()=>{
if(v===3){
cut('M-222 0H191Q170 57 77 57L54 92L114 124H-116L-61 89L-87 51Z',grad(0,131,stone,night,bark),honey,3)
L([[-188,12],[168,12]],cream,3)
}else if(v===4){
cut('M-201 0H176V31H121Q62 31 62 82L106 108V121H-103V108L-64 82Q-64 36 -124 36Z',grad(0,122,stone,night,coat),honey,3)
L([[-157,9],[165,9]],sand,3)
}else{
cut('M-209 0H189Q165 46 96 46Q36 81 115 111V122H-111V111Q-39 79 -102 46Z',grad(0,119,stone,night,bark),honey,3)
}
})
let w=77+progress*16
halo(0,34,82+24*progress,coral)
poly([[-w,44],[-w,24],[w-24,24],[w,36],[w-17,44]],grad(24,45,cream,sun17,scarlet),amber,2)
L([[-w+9,30],[w-29,30]],cream,4)
function mallet(d,beats,x,size){
let next=beats.find(h=>h>time19)
function pose(time){
let h=beats.find(h=>h>time),prev=beats.filter(h=>h<=time).pop()
let lift=h?clamp17((h-time)/(prev?(h-prev)*.52:.35)):1
let rebound=prev?ease17((time-prev-.046)/.19):1
let f=(1-(1-lift)**3)*rebound,tilt=f*(.65+.32*S(time*3.9+.4)+.21*(k===2))
return [x-100*(1-C(tilt)),24-54*size-97*f,-tilt]}
mirror(d,()=>{
if(next&&next-time19<.17)for(let j=5;j>0;j--){let p=pose(time19-.013*j);fade(.085,()=>at(...p,size,()=>cut('M-52 -43H52V54H-52Z',amber,cream)))}
at(...pose(time19),size,()=>{
cut('M-247 -13H12V12H-247Z',bark,amber,3)
each(8,i=>L([[-231+12*i,-11],[-237+12*i,11]],bronze,7))
cut('M-59 -41L-44 -57H43L59 -41V44L49 54H-49L-59 44Z',grad(-57,49,cream,stone,night,bronze),honey,3)
cut('M-42 -35H43V29H-42Z',grad(-35,29,coat,night),stone)
L([[-46,44],[46,44]],cream,5);poly([[0,-26],[22,-3],[0,20],[-22,-3]],bronze,honey);dot(0,-3,6,cream)
})})}
if(k===1){mallet(1,[.51,1.48],-58,.88);mallet(-1,[.94],-58,.88)}
else mallet(1,beats,11,k===2?1:1.05)
beats.forEach((h,j)=>{let q=A(h,.51),x=k===1?(j%2?55:-55):11
if(time19<h||q===1)return
let mag=j===beats.length-1?1.22:.87
fade(1-q,()=>{oval(x,27,268*ease17(q),37*q,amber);spark16(x,22,36*(1-q),cream)
each(46,i=>{let a=i*2.41
function path(p){return [x+mag*p*(301*C(a)+53*S(i)),21-mag*(111+267*Math.abs(S(a)))*p+329*p*p]}
L([path(q),path(Math.max(0,q-.09))],i%2?coral:sun17,2+i%3)
dot(...path(q),3,cream)})})})
})}
if(v<3)squares19(2);else forge19(2)
}
ctx.restore()}



return {k:0,draw(c,t){ctx=c;try{draw(5,t)}finally{ctx=null}}}})();
src["45"]={k:12};
src["77"]=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
const clips={};function drawEncoreChoice(ctx,id,t,w,h,j=0){
ctx.save();try{ctx.clearRect(0,0,w,h);ctx.translate(w/2,h/2);let scale=Math.min(w/700,h/430);ctx.scale(scale,scale);
const c=ctx,clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>1-(1-clamp(x))**3,T=Math.PI*2,P=Math.PI,S=Math.sin,C=Math.cos,u=t*T,m=ease(t*3),h1=ease((t-.35)*4),sec=t*2,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),D=[-1,1],fade=(z,f)=>{c.save();c.globalAlpha*=clamp(z);f();c.restore()},trace=(N,f,k,w=1.6)=>L(Array.from({length:N},(_,i)=>f(i/(N-1))),k,w),a=id==='10'?'#daabff':'#ffb382',b='#ffe586',gold='#ffe19b',white='#fff3db';
ctx.globalAlpha*=clamp(10*t)*clamp(8*(1-t));ctx.lineJoin=ctx.lineCap='round';ctx.shadowColor=a;ctx.shadowBlur=6;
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
if(id==='81'){const j=0,W=white,a='#ffcd90',exit=A(1.56,.42)**2,beat=(s,d)=>Math.exp(-(((sec-s)/d)**2)),sm=(s,d)=>(1-C(P*A(s,d)))/2;c.shadowColor=a;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function shell(x,y,r,size,k=a){at(x,y,r,size,()=>{path('M-53 7Q-45 -30 0 -32Q46 -30 53 7Q16 26 -53 7Z',gold,'#433043');trace(32,p=>[88*p-44,5-28*S(P*p)],k);each(9,i=>{let d=(i+.5)*P/9;L([[45*C(d),4-27*S(d)],[51*C(d),5-36*S(d)]],gold,3)});L([[-17,2],[-3,-1],[8,0]],k,1.5)})}
function steam(x,y,l){each(3,i=>{let p=(t*2+i*.33)%1;fade(l*S(p*P),()=>trace(16,q=>[x+(i-1)*31+9*S(7*q+u*3+i),y-49*p-55*q],W,1.6))})}

const landings=[
[[-246,-86],[185,-123],[-158,114],[251,55],[-33,-122]],
[[-235,82],[234,89],[-175,-95],[172,-99],[0,-140]],
[[-242,-112],[-144,67],[30,-105],[230,-54],[170,135]],
[[246,-118],[-247,108],[184,64],[-179,-71],[4,-136]],
[[-248,31],[249,-25],[-120,-125],[117,-124],[0,118]]
][j],lid=E(.28,.82),boil=1-E(.92,.7);
steam(0,-15,m*boil)
at(0,38+54*exit,.026*S(9*u)*boil,1.26*m,()=>{
D.forEach(d=>oval(d*115,7,22,12,gold));path('M-118 -18H118L89 94H-89Z',a,'#302037')
trace(57,k=>[200*k-100,66+12*S(P*k)],gold,2)
oval(0,-18,120,16,'#673d3b',true);oval(0,-18,120,16,gold)
each(10,i=>{let r=(t*4+.382*i)%1;fade(boil*S(P*r),()=>O(90*S(i*7),-15-r*48,2+6*r,white))})
fade(1-E(.56,.58),()=>at(181*lid,-34-94*B(.28,1.13),4.6*lid,1,()=>{path('M-117 0Q-88 -41 0 -41Q85 -41 117 0Z',a,'#35233b');oval(0,0,118,10,gold);O(0,-51,11,gold)}))
})
each(5,i=>{let start=.29+.14*i,p=A(start,.86),[x,y]=landings[i],land=beat(start+.86,.065),f=sm(start,.86)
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
const impact=Math.exp(-(((sec-.93)/.13)**2));let tilt=twist+(j===1?.66*(1-h1):j===2?.25*S(u*2):j===4?1.17*(1-h1):0)
lens(0,0,(size+.06*impact)*h1,tilt);burst(0,0,A(.93,.8),gold,39,287);halo(0,0,1+74*impact,white);
if(j===2||j===4)fade(B(.93,.86),()=>oval(0,0,303*E(.93,.86),163*E(.93,.86),a,false,tilt))
if(j===3)fade(B(.91,.64),()=>at(0,0,tilt,1,()=>L([[-322,0],[322,0]],white,4)))
}
}finally{ctx.restore()}}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;
const n=Math.floor(v/5),a='#95dcff #97e6d4 #ffa47a #e2a0ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
const white='#fff5da',blush='#ff849b',blue='#86eaff',ink='#161229',sm=(s,d)=>(1-C(P*A(s,d)))/2
function glint(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,u)}
function mirror(j,f){c.save();c.scale(j,1);f();c.restore()}

{
const ice='#c3eaff',plum='#68416c',snow='#ebfaff',sea='#70e1de',rust='#da7350',deep='#13233f',amber='#ffce73',pink='#ff8d99',sk='#80bbff'
let k=v%5,arr=sm(0,.57),out=sm(1.67,.33)
function shine(x,y,r,col=gold){halo(x,y,3*r,col);star(x,y,r,col,u)}
function fill(x,y,r,col){oval(x,y,r,r,col,true)}
function gull(x,y,r,s,f){at(x,y,r,s,()=>{
let flap=S(f),dy=flap*51
function feather(sign){at(-3,1,0,1,()=>{c.scale(1,sign);path('M-14 3 Q-8 '+(dy-35)+' -72 '+(dy-39)+' Q-47 '+(dy-12)+' -41 '+(dy-6)+' Q-26 '+(dy+7)+' 9 6Z',snow,sign===1?snow:'#95b8d4');path('M-72 '+(dy-39)+'L-51 '+(dy-35)+'L-49 '+(dy-18)+'Z',deep,deep)})}
feather(-.65);path('M-55 12L-36 0Q-13 -8 12 -7Q26 -29 39 -9Q45 10 16 13Q-5 19 -33 9Z',snow,snow);path('M38 -10L55 -4L38 -3Z',amber,amber);fill(29,-10,3,deep);feather(1)})}
function surf(y){each(4,j=>trace(70,l=>[520*l-260,y+j*12+6*S(21*l-2*u+j)],j?sea:snow,2))}
function pine(x,y,s){at(x,y,0,s,()=>{L([[0,0],[0,-60]],gold,3);each(3,i=>at(0,-10-18*i,0,1-.19*i,()=>{path('M-24 0L0 -39L24 0Z',sea,'#194450');path('M-17 -9L0 -39L17 -9L0 -15Z',snow,snow)}))})}
function cabin(x,y,s){at(x,y,0,s,()=>{path('M-34 0V-33L0 -66L34 -33V0Z',gold,'#864357');path('M-43 -33L0 -75L43 -33L40 -26L0 -62L-40 -26Z',snow,snow);for(let d of D){let x=20*d;halo(x,-20,22,amber);L([[x,-26],[x,-15]],amber,10)}L([[0,0],[0,-22]],deep,12);shine(0,-42,6)})}
function globe(x,y,s,j){at(x,y,.09*B(.06,.83)*S(3*u),s,()=>{
let circle=new Path2D();circle.arc(0,0,137,0,T);c.save();c.clip(circle);c.fillStyle='#142844';c.fill(circle)
let g=c.createLinearGradient(0,-132,0,83);g.addColorStop(0,'#192d50');g.addColorStop(1,['#724882','#5469a4','#408595','#d28374','#68438c'][j]);c.fillStyle=g;c.fillRect(-140,-140,280,280)
if(j===0)each(18,i=>trace(44,l=>[l*280-140,-92+20*S(7*l+u)+i*2+15*C(12*l-u*.5)],'#8affe340',3))
if(j===1){fill(47,-66,34,amber);fill(32,-74,33,'#263754')}
if(j===2)each(9,(i,d)=>star(90*C(d+u*.25),90*S(d+u*.25),7,snow,d))
if(j===3){fill(0,-34,69,'#fcad77');path('M-157 30L-60 -77L-12 -29L36 -65L152 22Z',snow,'#555987')}
if(j===4){each(8,i=>shine(102*C(i*3),-75+30*S(i*4),4+2*S(i+u)));at(211-410*sm(.26,1.3),-69-33*S(P*t),-.21,.53,()=>{L([[-82,6],[97,6]],snow,5);each(4,i=>{L([[-76+i*39,-12],[-76+i*39,4]],rust,32);L([[-74+i*39,-13],[-74+i*39,-7]],gold,12)})})}
oval(0,110,171,84,snow,true)
let shift=20*S(u*.71+j)
if(j===0){
for(let [xx,yy,sz] of [[-70,21,.96],[65,32,1.14],[-5,16,1.27]])at(xx,yy,0,sz,()=>{
path('M-96 10L-49 -51L-34 -43L-4 -101L27 -62L40 -67L91 11Z',snow,'#5d779f')
path('M-4 -101L27 -62L40 -67L91 11L32 0L2 -52L13 -55Z',ice,'#283954')
path('M-32 -46L-4 -101L27 -62L9 -69L3 -58L-8 -73Z',snow,snow)
})}
if(j===1){for(let d of D)pine(d*81,51,1.1);pine(0,59,1.65);shine(0,-70,14);each(11,i=>fill(33*S(i*2)*i/11,-49+i*8,3,i%2?pink:gold))}
else if(j===2){at(0,42,0,sm(.15,.66),()=>{path('M-28 0V-61H28V0Z',gold,'#773c5a');path('M-41 -58L0 -144L41 -58Z',snow,'#36557a');fill(0,-32,18,amber);for(let d of D)L([[0,-32],[13*C(u*d),-32+13*S(u*d)]],deep,2)});for(let d of D)cabin(d*64,51,.74)}
else {each(5,i=>{let x=(i-2)*52+9,y=110-84*Math.sqrt(1-(x/171)**2)+9;oval(x,y-3,14,3,'#b2cde1',true);pine(x,y,.84+.31*C(i));oval(x,y,9,2,snow,true)});each(3,i=>cabin((i-1)*72+shift*.46,66+7*S(i),i===1?1.17:.74))}
each(66,i=>{let h=(i*67+sec*(44+i%5*14))%291-145;fill(131*S(i*83)+13*C(i+u)+27*B(.14,.91)*S(u+i),h,1+i%3*.6,snow)})
c.restore();O(0,0,137,ice);trace(23,l=>[122*C(3.48+l*.77),122*S(3.48+l*.77)],snow,6);shine(137*C(5+t),137*S(5+t),10);path('M-88 113H88L112 149H-112Z',gold,'#593747');L([[-105,140],[105,140]],amber,4);star(0,126,8,gold)
})}

if(v===1)globe(0,-6,1.32*arr*(1+.026*S(u*2)),0)
else {
{
const vj=v%5,rose='#ff878f',pine='#76dac8',night='#172239',honey='#ffcd75',plum='#542e52',ice='#e6fcff'
function dot(x,y,r,k){oval(x,y,r,r,k,true)}
function lit(x,y,r,k=gold){halo(x,y,3*r,k);star(x,y,r,k,u)}
function peak(x,y,s,k){at(x,y,0,s,()=>{path('M-126 0L-48 -71L-29 -59L6 -130L62 -45L82 -52L119 0Z',k,'#20304c');path('M-23 -72L6 -130L36 -84L13 -96L5 -81L-4 -93Z',k,k);path('M6 -130L62 -45L81 -52L119 0H32L13 -58L25 -72Z',k,k+'36')})}
function cedar(x,y,s){at(x,y,0,s,()=>path('M-6 0V-14H-29L-12 -40H-23L-9 -63H-17L0 -98L17 -63H9L23 -40H12L29 -14H6V0Z',pine,'#163a43'))}
function sun(x,y,r){halo(x,y,r*1.8,honey);dot(x,y,r,'#d0644f');O(x,y,r,honey);each(5,i=>{let yy=r*i*.17,xx=Math.sqrt(r*r-yy*yy);L([[x-xx,y+yy],[x+xx,y+yy]],gold,2)})}

let drift=sm(0,1.92),open=sm(.04,1.09)
c.translate(0,10-20*drift);c.scale(.93+.11*drift,.93+.11*drift)
halo(54,-64,145,honey);dot(54,-64,58,'#ffab61');O(54,-64,58,gold)
each(3,i=>{let x=114-178*i-55*drift;L([[x,-94+i*26],[x+70,-94+i*26]],'#ffdbab98',3)})
function mesa(x,y,s,d,k){at(x,y,0,s,()=>{c.scale(d,1)
path('M-119 0L-95 -28L-78 -34L-66 -102L-55 -115L-52 -145L14 -145L22 -110L53 -107L67 -39L91 -29L114 0Z',honey,k)
path('M-52 -145L-26 -142L-35 -95L-13 -84L-36 -33L-22 0H-119L-95 -28L-78 -34L-66 -102L-55 -115Z',k,'#572f42')
each(4,i=>L([[-19,-100+19*i],[43+3*i,-100+19*i]],'#ffce8677',3))
})}
each(4,i=>mesa(-158+i*112-26*drift,39,.46+.25*C(i*2),1,'#824253'))
function bank(p,d){return [25+55*S(6*p+4+.32*drift)-35*drift*p+d*(7+76*p*p),38+124*p]}
let river=Array.from({length:61},(_,i)=>bank(i/60,1)).concat(Array.from({length:61},(_,i)=>bank(1-i/60,-1)))
L(river,sea,2,true);for(let d of D)trace(60,p=>bank(p,d),honey,3)
each(11,i=>{let t=(i*.173+sec*.59)%1;trace(14,p=>bank(t+p*.067,.65*C(8*i)),white,1.9)})
for(let d of D){let x=d*(112+77*open)-30*drift,sz=d<0?1.35:.87
mesa(x,86,sz,d,d<0?'#cc6144':'#a64639')
each(3,i=>cedar(x+d*(i*28-36),88,.36+.2*C(i)))}
let p=sm(.28,1.4)
at(-240+535*p,-95+82*S(P*p),-.34*C(T*p),.56+.65*S(P*p),()=>{
path('M-85 -30Q-32 -28 -8 -4L0 -12L14 -10L9 -4Q44 -28 86 -25L48 -7L11 5L-13 17L-8 4L-46 -5Z',gold,'#432635')})
}
}
}
ctx.restore()}


return {k:10,draw(c,t){ctx=c;try{draw(0,t)}finally{ctx=null}}}})();
src["83"]=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
const clips={};function drawEncoreChoice(ctx,id,t,w,h,j=0){
ctx.save();try{ctx.clearRect(0,0,w,h);ctx.translate(w/2,h/2);let scale=Math.min(w/700,h/430);ctx.scale(scale,scale);
const c=ctx,clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>1-(1-clamp(x))**3,T=Math.PI*2,P=Math.PI,S=Math.sin,C=Math.cos,u=t*T,m=ease(t*3),h1=ease((t-.35)*4),sec=t*2,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),D=[-1,1],fade=(z,f)=>{c.save();c.globalAlpha*=clamp(z);f();c.restore()},trace=(N,f,k,w=1.6)=>L(Array.from({length:N},(_,i)=>f(i/(N-1))),k,w),a=id==='10'?'#daabff':'#ffb382',b='#ffe586',gold='#ffe19b',white='#fff3db';
ctx.globalAlpha*=clamp(10*t)*clamp(8*(1-t));ctx.lineJoin=ctx.lineCap='round';ctx.shadowColor=a;ctx.shadowBlur=6;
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
if(id==='81'){const j=0,W=white,a='#ffcd90',exit=A(1.56,.42)**2,beat=(s,d)=>Math.exp(-(((sec-s)/d)**2)),sm=(s,d)=>(1-C(P*A(s,d)))/2;c.shadowColor=a;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function shell(x,y,r,size,k=a){at(x,y,r,size,()=>{path('M-53 7Q-45 -30 0 -32Q46 -30 53 7Q16 26 -53 7Z',gold,'#433043');trace(32,p=>[88*p-44,5-28*S(P*p)],k);each(9,i=>{let d=(i+.5)*P/9;L([[45*C(d),4-27*S(d)],[51*C(d),5-36*S(d)]],gold,3)});L([[-17,2],[-3,-1],[8,0]],k,1.5)})}
function steam(x,y,l){each(3,i=>{let p=(t*2+i*.33)%1;fade(l*S(p*P),()=>trace(16,q=>[x+(i-1)*31+9*S(7*q+u*3+i),y-49*p-55*q],W,1.6))})}

const landings=[
[[-246,-86],[185,-123],[-158,114],[251,55],[-33,-122]],
[[-235,82],[234,89],[-175,-95],[172,-99],[0,-140]],
[[-242,-112],[-144,67],[30,-105],[230,-54],[170,135]],
[[246,-118],[-247,108],[184,64],[-179,-71],[4,-136]],
[[-248,31],[249,-25],[-120,-125],[117,-124],[0,118]]
][j],lid=E(.28,.82),boil=1-E(.92,.7);
steam(0,-15,m*boil)
at(0,38+54*exit,.026*S(9*u)*boil,1.26*m,()=>{
D.forEach(d=>oval(d*115,7,22,12,gold));path('M-118 -18H118L89 94H-89Z',a,'#302037')
trace(57,k=>[200*k-100,66+12*S(P*k)],gold,2)
oval(0,-18,120,16,'#673d3b',true);oval(0,-18,120,16,gold)
each(10,i=>{let r=(t*4+.382*i)%1;fade(boil*S(P*r),()=>O(90*S(i*7),-15-r*48,2+6*r,white))})
fade(1-E(.56,.58),()=>at(181*lid,-34-94*B(.28,1.13),4.6*lid,1,()=>{path('M-117 0Q-88 -41 0 -41Q85 -41 117 0Z',a,'#35233b');oval(0,0,118,10,gold);O(0,-51,11,gold)}))
})
each(5,i=>{let start=.29+.14*i,p=A(start,.86),[x,y]=landings[i],land=beat(start+.86,.065),f=sm(start,.86)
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
const impact=Math.exp(-(((sec-.93)/.13)**2));let tilt=twist+(j===1?.66*(1-h1):j===2?.25*S(u*2):j===4?1.17*(1-h1):0)
lens(0,0,(size+.06*impact)*h1,tilt);burst(0,0,A(.93,.8),gold,39,287);halo(0,0,1+74*impact,white);
if(j===2||j===4)fade(B(.93,.86),()=>oval(0,0,303*E(.93,.86),163*E(.93,.86),a,false,tilt))
if(j===3)fade(B(.91,.64),()=>at(0,0,tilt,1,()=>L([[-322,0],[322,0]],white,4)))
}
}finally{ctx.restore()}}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;
const n=Math.floor(v/5),a='#ffb677 #ffda80 #7ce9df #f793ac'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
const white='#fff5da',blush='#ff849b',blue='#86eaff',ink='#161229',sm=(s,d)=>(1-C(P*A(s,d)))/2
function glint(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,u)}
function mirror(j,f){c.save();c.scale(j,1);f();c.restore()}

{
const ice='#c3eaff',plum='#68416c',snow='#ebfaff',sea='#70e1de',rust='#da7350',deep='#13233f',amber='#ffce73',pink='#ff8d99',sk='#80bbff'
let k=v%5,arr=sm(0,.57),out=sm(1.67,.33)
function shine(x,y,r,col=gold){halo(x,y,3*r,col);star(x,y,r,col,u)}
function fill(x,y,r,col){oval(x,y,r,r,col,true)}
function gull(x,y,r,s,f){at(x,y,r,s,()=>{
let flap=S(f),dy=flap*51
function feather(sign){at(-3,1,0,1,()=>{c.scale(1,sign);path('M-14 3 Q-8 '+(dy-35)+' -72 '+(dy-39)+' Q-47 '+(dy-12)+' -41 '+(dy-6)+' Q-26 '+(dy+7)+' 9 6Z',snow,sign===1?snow:'#95b8d4');path('M-72 '+(dy-39)+'L-51 '+(dy-35)+'L-49 '+(dy-18)+'Z',deep,deep)})}
feather(-.65);path('M-55 12L-36 0Q-13 -8 12 -7Q26 -29 39 -9Q45 10 16 13Q-5 19 -33 9Z',snow,snow);path('M38 -10L55 -4L38 -3Z',amber,amber);fill(29,-10,3,deep);feather(1)})}
function surf(y){each(4,j=>trace(70,l=>[520*l-260,y+j*12+6*S(21*l-2*u+j)],j?sea:snow,2))}
function pine(x,y,s){at(x,y,0,s,()=>{L([[0,0],[0,-60]],gold,3);each(3,i=>at(0,-10-18*i,0,1-.19*i,()=>{path('M-24 0L0 -39L24 0Z',sea,'#194450');path('M-17 -9L0 -39L17 -9L0 -15Z',snow,snow)}))})}
function cabin(x,y,s){at(x,y,0,s,()=>{path('M-34 0V-33L0 -66L34 -33V0Z',gold,'#864357');path('M-43 -33L0 -75L43 -33L40 -26L0 -62L-40 -26Z',snow,snow);for(let d of D){let x=20*d;halo(x,-20,22,amber);L([[x,-26],[x,-15]],amber,10)}L([[0,0],[0,-22]],deep,12);shine(0,-42,6)})}
function globe(x,y,s,j){at(x,y,.09*B(.06,.83)*S(3*u),s,()=>{
let circle=new Path2D();circle.arc(0,0,137,0,T);c.save();c.clip(circle);c.fillStyle='#142844';c.fill(circle)
let g=c.createLinearGradient(0,-132,0,83);g.addColorStop(0,'#192d50');g.addColorStop(1,['#724882','#5469a4','#408595','#d28374','#68438c'][j]);c.fillStyle=g;c.fillRect(-140,-140,280,280)
if(j===0)each(18,i=>trace(44,l=>[l*280-140,-92+20*S(7*l+u)+i*2+15*C(12*l-u*.5)],'#8affe340',3))
if(j===1){fill(47,-66,34,amber);fill(32,-74,33,'#263754')}
if(j===2)each(9,(i,d)=>star(90*C(d+u*.25),90*S(d+u*.25),7,snow,d))
if(j===3){fill(0,-34,69,'#fcad77');path('M-157 30L-60 -77L-12 -29L36 -65L152 22Z',snow,'#555987')}
if(j===4){each(8,i=>shine(102*C(i*3),-75+30*S(i*4),4+2*S(i+u)));at(211-410*sm(.26,1.3),-69-33*S(P*t),-.21,.53,()=>{L([[-82,6],[97,6]],snow,5);each(4,i=>{L([[-76+i*39,-12],[-76+i*39,4]],rust,32);L([[-74+i*39,-13],[-74+i*39,-7]],gold,12)})})}
oval(0,110,171,84,snow,true)
let shift=20*S(u*.71+j)
if(j===1){for(let d of D)pine(d*81,51,1.1);pine(0,59,1.65);shine(0,-70,14);each(11,i=>fill(33*S(i*2)*i/11,-49+i*8,3,i%2?pink:gold))}
else if(j===2){at(0,42,0,sm(.15,.66),()=>{path('M-28 0V-61H28V0Z',gold,'#773c5a');path('M-41 -58L0 -144L41 -58Z',snow,'#36557a');fill(0,-32,18,amber);for(let d of D)L([[0,-32],[13*C(u*d),-32+13*S(u*d)]],deep,2)});for(let d of D)cabin(d*64,51,.74)}
else {each(5,i=>pine((i-2)*54+shift,42,.84+.31*C(i)));each(3,i=>cabin((i-1)*72+shift*.46,64+7*S(i),i===1?1.17:.74))}
each(66,i=>{let h=(i*67+sec*(44+i%5*14))%291-145;fill(131*S(i*83)+13*C(i+u)+27*B(.14,.91)*S(u+i),h,1+i%3*.6,snow)})
c.restore();O(0,0,137,ice);trace(23,l=>[122*C(3.48+l*.77),122*S(3.48+l*.77)],snow,6);shine(137*C(5+t),137*S(5+t),10);path('M-88 113H88L112 149H-112Z',gold,'#593747');L([[-105,140],[105,140]],amber,4);star(0,126,8,gold)
})}
function tower(x,y,s,col){at(x,y,0,s,()=>{path('M-33 0L-25 -100H25L33 0Z',gold,col);path('M0 -100H25L33 0H0Z',gold,'#1a19364f');path('M-34 -97V-124H-20V-111H-7V-124H7V-111H20V-124H34V-97Z',gold,col);path('M-10 0V-26Q0 -43 10 -26V0Z',gold,deep);L([[0,-80],[0,-59]],amber,7)})}
function flag(x,y,h,d,col){at(x,y,0,h,()=>{c.scale(d,1);L([[0,0],[0,-148]],gold,4);path('M0 -140Q38 '+(-164+10*S(u*3))+' 81 -137L62 -111L81 -86Q34 '+(-119+11*S(u*3))+' 0 -87Z',gold,col);star(32,-116,12,white);fill(0,-150,5,gold)})}
c.translate(0,-out*75)
switch(v){
case 0:surf(104);each(5,i=>{let p=sm(.08*i,1.6);gull(-370+807*p,61-146*S(P*p)+i*32,-.42*C(p*P),.62+.19*i,u*2+i)});break
case 1:at(0,0,-.12,arr,()=>{path('M-199 -121H199V121H-199Z',gold,'#315978');for(let d of D)gull(83*d,0,.15,.71,u+d);L([[-170,88],[170,88]],sea,2)});gull(4+203*exit,12-67*jumpMove(),-.27,sm(.32,.72)*2.43,u*2);break
case 2:surf(98);each(3,i=>{let p=sm(i*.19,1.51);gull(-287+580*p,-104+181*S(p*P)-i*32,.82*C(P*p),1.18-i*.16,3*u+i);spray(0,96,.75+i*.19,sea,.68)});break
case 3:at(0,0,0,arr,()=>{fill(0,0,127,'#fe9b70');each(6,i=>L([[-126+i*7,21+15*i],[126-i*7,21+i*15]],deep,6))});each(4,i=>{let d=i*P/2+u*.78;at(205*C(d),87*S(d),.31*C(d),1+.3*S(d),()=>{c.scale(-Math.sign(S(d))||1,1);gull(0,0,0,.93,u*2+i)})});break
case 4:each(3,i=>{let f=sm(.13*i,.83);at((i-1)*143,211-194*f,.16*(i-1),f,()=>{card(0,0,0,1.84,sea);gull(0,-5,0,.74,3*u+i)})});gull(-512+1024*sm(.52,1.28),-73+67*S(u),-.28,1.56,u*2);break
case 5:fill(0,-47,90*arr,amber);for(let d of D)mirror(d,()=>{at(250-104*arr,0,0,1,()=>{path('M-57 -48L-27 -115L83 -126L139 98H-101L-57 22Z',amber,'#83443c');each(6,i=>L([[-27,-73+i*28],[84,-93+i*28]],rust,4))})});trace(70,l=>[52*S(7*l-u*.36)*l,24+125*l],sea,14);gull(238-467*t,-84+41*C(u),.07,.8,2*u);break
case 6:each(6,i=>{let f=sm(.1*i,.54);at((i-2.5)*83,321-246*f,0,f,()=>{flag(0,0,1.14,1,i%2?rust:'#216167');fill(0,0,16,deep);O(0,0,16,gold);L([[0,16],[0,72]],ice,5)})});each(6,i=>shine((i-2.5)*83,-95,17*B(.57+.1*i,.43)));break
case 7:each(5,i=>{let f=sm(.09*i,.68);at((i-2)*93,135-135*f,(i-2)*.21,f,()=>{card(0,0,0,1.46,rust);flag(-18,32,.52,1,sea)})});at(0,-51*B(.45,1.13),u*.24,sm(.56,.48),()=>{fill(0,0,75,deep);O(0,0,75,gold);star(0,0,62,amber)});spray(0,0,1.04,amber);break
case 8:for(let d of D)mirror(d,()=>{peakSide(d);each(9,i=>{let f=sm(.071*i,.67);L([[i*23,50+89*(1-f)],[i*23+19,50+89*(1-f)]],amber,9);L([[i*23,49+89*(1-f)],[i*23,12+89*(1-f)]],rust,3)})});flag(0,44,sm(.54,.71),1,rust);break
case 9:each(5,i=>{let x=(i-2)*108,y=63+18*C(i*3);pine(x,y+47,1);let f=sm(.18*i,.56);halo(x,y-27,76*f,amber);each(4,j=>oval(x+11*C(j),y-22-5*j,10*f,(23+10*S(u*4+i+j))*f,j%2?gold:rust,true))});each(27,i=>{let f=A(.04*i,.83);fill(217*S(i*3)+32*f,53-182*f,3*S(P*f),gold)});break
case 10:globe(0,-9,arr*(1+.055*S(u*2)),0);break
case 11:globe(-351+351*sm(.02,.86),-11-48*B(.25,.66),.97,1);spray(0,134,.89,snow,1.1);break
case 12:globe(0,-5,sm(.04,.48),2);for(let d of D)each(4,i=>star(d*(170+22*i),49*S(i+u),12*B(.66+i*.12,.74),gold,u));break
case 13:each(3,i=>{let r=u*.54+i*T/3;at(193*C(r),16*S(r),0,arr*(.54+.15*S(r)),()=>globe(0,0,1,i+1))});break
case 14:at(0,-13,-.24+.24*sm(.22,.61),arr,()=>globe(0,0,1,4));each(9,i=>star(210*C(i*2),159*S(i*2),10*B(i*.09,1.17),ice,u));break
case 15:each(5,i=>{let f=sm(.15*Math.abs(i-2),.65);tower((i-2)*89,93+222*(1-f),1.61-.32*Math.abs(i-2),i%2?'#794558':'#564460')});flag(0,-105,sm(.6,.49)*.55,1,rust);break
case 16:each(4,i=>{let f=sm(.17*i,.65);at(222*C(i*P/2+u)*(1-f)+(i-1.5)*114,134*S(i*P/2+u)*(1-f),0,f,()=>{path('M-49 -81H49V28Q47 68 0 94Q-47 68 -49 28Z',gold,[rust,'#366879','#516347',plum][i]);tower(0,43,.76,deep);shine(0,-61,11)})});break
case 17:each(11,i=>{let d=P+i*P/10,f=sm(.085*i,.56);at(161*C(d),91+161*S(d)-283*(1-f),d+P/2,1,()=>path('M-18 36L-31 -37H31L18 36Z',gold,i===5?rust:'#64526a'))});flag(0,-97,.58*sm(.92,.45),1,rust);break
case 18:surf(117);each(3,i=>{let f=sm(i*.18,.63);tower((i-1)*101,103,1.17*f,'#624865');flag((i-1)*101,98-142*f,.68*f,1,i===1?sea:rust)});D.forEach(d=>at(56*d,104,d*1.48*(1-sm(.67,.69)),1,()=>L([[0,0],[-55*d,0]],gold,10)));break
case 19:for(let d of D)mirror(d,()=>{at(144*sm(.23,.89),0,0,1,()=>{path('M0 -132H116V129H0Z',gold,'#6d3545');each(5,i=>L([[10+i*23,-126],[10+i*23,122]],rust,6));flag(39,88,1,-1,deep)})});tower(0,102,1.52*sm(.46,.74),'#72455c');shine(0,-110,28*B(.92,.74));break
}
function peakSide(){path('M185 -23L262 -57L283 130H180Z',rust,'#673442')}
function jumpMove(){return B(.26,1.34)}
}
ctx.restore()}



return {k:11,draw(c,t){ctx=c;try{draw(16,t)}finally{ctx=null}}}})();
src["99"]=(()=>{let ctx;const T=Math.PI*2,S=Math.sin,C=Math.cos,gold='#ffe19b',colors=['#93e7f5','#ffb2d3','#ffe586','#b4f5a8','#ccb6ff'];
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
const clips={};function drawEncoreChoice(ctx,id,t,w,h,j=0){
ctx.save();try{ctx.clearRect(0,0,w,h);ctx.translate(w/2,h/2);let scale=Math.min(w/700,h/430);ctx.scale(scale,scale);
const c=ctx,clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>1-(1-clamp(x))**3,T=Math.PI*2,P=Math.PI,S=Math.sin,C=Math.cos,u=t*T,m=ease(t*3),h1=ease((t-.35)*4),sec=t*2,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),D=[-1,1],fade=(z,f)=>{c.save();c.globalAlpha*=clamp(z);f();c.restore()},trace=(N,f,k,w=1.6)=>L(Array.from({length:N},(_,i)=>f(i/(N-1))),k,w),a=id==='10'?'#daabff':'#ffb382',b='#ffe586',gold='#ffe19b',white='#fff3db';
ctx.globalAlpha*=clamp(10*t)*clamp(8*(1-t));ctx.lineJoin=ctx.lineCap='round';ctx.shadowColor=a;ctx.shadowBlur=6;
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
if(id==='81'){const j=0,W=white,a='#ffcd90',exit=A(1.56,.42)**2,beat=(s,d)=>Math.exp(-(((sec-s)/d)**2)),sm=(s,d)=>(1-C(P*A(s,d)))/2;c.shadowColor=a;
function spray(x,y,s,k=a,size=1){let p=A(s,.54);if(!p||p>=1)return;fade(1-p*p,()=>each(19,i=>{let dx=C(i*17)*(45+i*6)*size,dy=-(50+130*S(i*8)**2)*size;L([[x+dx*p,y+dy*p+149*p*p],[x+dx*(p-.057),y+dy*(p-.057)+149*(p-.057)**2]],i%3?k:gold,1+i%3)}))}
function shell(x,y,r,size,k=a){at(x,y,r,size,()=>{path('M-53 7Q-45 -30 0 -32Q46 -30 53 7Q16 26 -53 7Z',gold,'#433043');trace(32,p=>[88*p-44,5-28*S(P*p)],k);each(9,i=>{let d=(i+.5)*P/9;L([[45*C(d),4-27*S(d)],[51*C(d),5-36*S(d)]],gold,3)});L([[-17,2],[-3,-1],[8,0]],k,1.5)})}
function steam(x,y,l){each(3,i=>{let p=(t*2+i*.33)%1;fade(l*S(p*P),()=>trace(16,q=>[x+(i-1)*31+9*S(7*q+u*3+i),y-49*p-55*q],W,1.6))})}

const landings=[
[[-246,-86],[185,-123],[-158,114],[251,55],[-33,-122]],
[[-235,82],[234,89],[-175,-95],[172,-99],[0,-140]],
[[-242,-112],[-144,67],[30,-105],[230,-54],[170,135]],
[[246,-118],[-247,108],[184,64],[-179,-71],[4,-136]],
[[-248,31],[249,-25],[-120,-125],[117,-124],[0,118]]
][j],lid=E(.28,.82),boil=1-E(.92,.7);
steam(0,-15,m*boil)
at(0,38+54*exit,.026*S(9*u)*boil,1.26*m,()=>{
D.forEach(d=>oval(d*115,7,22,12,gold));path('M-118 -18H118L89 94H-89Z',a,'#302037')
trace(57,k=>[200*k-100,66+12*S(P*k)],gold,2)
oval(0,-18,120,16,'#673d3b',true);oval(0,-18,120,16,gold)
each(10,i=>{let r=(t*4+.382*i)%1;fade(boil*S(P*r),()=>O(90*S(i*7),-15-r*48,2+6*r,white))})
fade(1-E(.56,.58),()=>at(181*lid,-34-94*B(.28,1.13),4.6*lid,1,()=>{path('M-117 0Q-88 -41 0 -41Q85 -41 117 0Z',a,'#35233b');oval(0,0,118,10,gold);O(0,-51,11,gold)}))
})
each(5,i=>{let start=.29+.14*i,p=A(start,.86),[x,y]=landings[i],land=beat(start+.86,.065),f=sm(start,.86)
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
const impact=Math.exp(-(((sec-.93)/.13)**2));let tilt=twist+(j===1?.66*(1-h1):j===2?.25*S(u*2):j===4?1.17*(1-h1):0)
lens(0,0,(size+.06*impact)*h1,tilt);burst(0,0,A(.93,.8),gold,39,287);halo(0,0,1+74*impact,white);
if(j===2||j===4)fade(B(.93,.86),()=>oval(0,0,303*E(.93,.86),163*E(.93,.86),a,false,tilt))
if(j===3)fade(B(.91,.64),()=>at(0,0,tilt,1,()=>L([[-322,0],[322,0]],white,4)))
}
}finally{ctx.restore()}}
function draw(v,t,label=false){
 ctx.save();ctx.translate(350,215);ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=clamp(t*(v>=9&&v<12?40:10))*clamp((1-t)*8);
 let g=ctx.createRadialGradient(0,0,0,0,0,207);g.addColorStop(0,'#7bddac27');g.addColorStop(1,'#6aaa9900');ctx.fillStyle=g;ctx.fillRect(-220,-215,440,430);
 ctx.shadowBlur=6;ctx.shadowColor=gold;
const n=Math.floor(v/5),a='#95dcff #97e6d4 #ffa47a #e2a0ff'.split(' ')[n],b=colors[(n+2)%5],u=t*T,m=ease(t*3),h=ease((t-.35)*4),q=clamp((t-.72)*4),z=S(t*Math.PI),c=ctx;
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
const P=Math.PI,A=(s,d)=>clamp((sec-s)/d),E=(s,d)=>ease(A(s,d)),B=(s,d)=>S(P*A(s,d)),exit=A(1.56,.42)**2;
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
const white='#fff5da',blush='#ff849b',blue='#86eaff',ink='#161229',sm=(s,d)=>(1-C(P*A(s,d)))/2
function glint(x,y,r,k){halo(x,y,4*r,k);star(x,y,r,k,u)}
function mirror(j,f){c.save();c.scale(j,1);f();c.restore()}

{
const fog='#9df5e2',pale='#e5fbff',dark='#112338',coat='#245565',berry='#b94c64',pink='#ff9faf',sea='#59cfdb',amber='#ffcc76',lav='#b0a6ff'
const l=sm(.55,.68),rise=sm(.02,.64),drift=sm(.03,1.86),sink=sm(1.61,.39)
function dot(x,y,r,k){oval(x,y,r,r,k,true)}
function gleam(x,y,r,k=gold){halo(x,y,r*3,k);star(x,y,r,k,.32*u)}
function fish(x,y,r,s,k){at(x,y,r,s,()=>{let wag=.5*S(5*u+x*.01);at(-43,0,wag,1,()=>path('M6 0L-33 -24L-28 0L-33 24Z',pale,k));path('M-27 -17Q-3 -46 14 -19Z',pale,k);path('M-49 0Q-4 -52 57 -2Q10 44 -49 0Z',pale,k);path('M-44 1Q4 9 52 1Q5 40 -44 1Z',pale,pale);dot(33,-7,5,dark);dot(34,-9,1.7,pale);each(3,i=>L([[-23+i*11,-10],[-16+i*11,-3],[-21+i*11,3]],dark,1.2))})}
function waterline(y){each(3,i=>trace(70,l=>[530*l-265,y+13*i+5*S(28*l-u*2+i)],i?sea:pale,2))}
function face(x,y,d,s){at(x,y,-d*.14*S(u*2),s,()=>{let k=d===1?pink:lav;dot(0,0,50,d===1?berry:'#745691');oval(0,9,42,39,'#ffdfb6',true);path('M-44 0Q-40 -57 0 -47Q44 -48 45 4Q21 -4 12 -25Q1 -8 -44 0Z',amber,d===1?'#91472c':'#653947');for(let side of D){oval(17*side+6*d,9,5,8,dark,true);oval(26*side,21,7,3,pink,true)}L([[-25,-6],[-6,1]],dark,4);L([[25,-6],[6,1]],dark,4);oval(d*6,27,6+10*yell,3+9*yell,dark,true)
if(d===1)path('M0 -41Q-45 -91 -35 -38L0 -46Q46 -90 35 -36Z',gold,berry);else path('M-27 -41L-34 -68L-13 -55L0 -79L13 -55L34 -68L27 -41Z',gold,k)
path('M-41 43Q0 58 41 43L48 71H-48Z',pale,k)})}
function arrow(x,y,d,s){at(x,y,0,s,()=>{c.scale(d,1);path('M-66 -10H26V-30L67 0L26 30V10H-66Z',pale,d>0?berry:'#8351b8')})}

const k=v%5,plum='#543457',leaf='#3e9b73',ivory='#fff2cc',scarlet='#fe5360'
let yell=0
function drops(x,y,t0,r){let p=A(t0,.48);fade(1-p,()=>each(13,i=>{let h=r*(.6+.4*S(i*73));oval(x+p*r*C(43*i),y-h*3.4*p*(1-p),2,6,sea,true,C(i)*p)}))}
function mesh(x,y,w,h,r,belly){at(x,y,r,1,()=>{
let pt=(a,b)=>[a*w*(1-belly*b*b),b*h+(1-a*a)*23+3*S(2*u+a)]
for(let d of D){trace(38,p=>pt(d,p*2-1),gold,3);trace(38,p=>pt(p*2-1,d),gold,3)}
fade(.53,()=>{each(13,i=>trace(25,p=>pt(i/6-1,p*2-1),pale,1.4));each(8,i=>trace(32,p=>pt(p*2-1,i/3.5-1),pale,1.4))})
each(9,i=>{let [x,y]=pt(i/4-1,-1);oval(x,y,7,5,i%2?berry:ivory,true)})})}
if(v<5){
let cast=sm(.04,.69),pull=sm(.94,.68),drawIn=sm(.31,.68)
if(k!==3)waterline(104)
switch(k){
case 0:{
let y=-134+176*cast-103*pull
D.forEach(d=>{fish(d*(324-219*drawIn-46*pull),38+23*d+10*S(3*u+d)-78*pull,.31*d*S(3*u),1.07,d===1?amber:sea);drops(170*d,104,.7,88)})
mesh(0,y,23+197*cast-97*pull,22+75*cast,.13*S(u),.24+.39*pull);break}
case 1:{
let x=-374+419*cast-49*pull,y=46-111*pull
D.forEach(d=>at(x+92*d,44+32*d-99*pull,.31*d+S(2*u)*.12,1,()=>{c.scale(-1,1);fish(0,0,0,1, d>0?sea:amber)}))
mesh(x,y,163,94,.33*(1-cast)-.25*pull,.37)
L([[x-121,y-116],[-284,-164]],amber,6);drops(78,99,1.03,97);break}
case 2:
for(let d of D){let p=sm(.06+(d+1)*.17,1.02);at(d*(250-173*p),98-188*S(p*P)-81*pull,-d*(-.86*C(P*p)),1,()=>{c.scale(-d,1);fish(0,0,0,1.02,d>0?sea:amber)});drops(d*226,102,.08+(d+1)*.17,75)}
mesh(0,182-98*cast-67*pull,177,76,.08*S(3*u),.48);break
case 3:{
let p=sm(.09,1.42);each(4,i=>fade(.34,()=>oval(0,0,212+i*18+6*S(u),117+i*11,sea)))
at(0,-25*pull,2.55*(1-p),1,()=>{D.forEach(d=>{at(d*(198-112*p),27*d,0,1,()=>{c.scale(-d,1);fish(0,0,0,1,d>0?sea:amber)})});mesh(0,0,211-62*pull,116-24*pull,0,.83)});break}
case 4:{
let p=sm(.08,.82),x=254-245*p,y=45-105*pull
at(x,y,0,1,()=>{L([[141,-24],[288,-135]],amber,13);oval(0,0,157,92,'#133650bb',true)
D.forEach(d=>fish(d*65*(2-p),d*28,.19*S(4*u+d),1,d>0?amber:sea))
c.save();let el=new Path2D();el.ellipse(0,0,155,90,0,0,T);c.clip(el);fade(.58,()=>D.forEach(d=>each(21,i=>L([[i*22-270,-93],[i*22-270+116*d,93]],pale,1.5))));c.restore();oval(0,0,157,92,gold);oval(0,0,162,97,amber)})
drops(0,104,.97,111);break}}
each(12,i=>{let p=A(1.11+i*.031,.42);if(p>0&&p<1)oval(109*S(i*4),45+125*p*p,2,6*(1-p),pale,true)})
}else if(v<10){
const times=[[.15,.6,1.05,1.42],[.12,.46,.81,1.16,1.5],[.14,.61,1.16,1.16],[.1,.53,.91,1.36],[.12,.52,.91,1.31,1.31]][k],speed=[.29,.22,.32,.28,.285][k]
function speech(x,y,d,size,r,j){
at(x,y,r,size,()=>{c.scale(d,1)
let ink=d===1?berry:'#6641ae'
path(k===1||k===4?'M-62 -10L-88 -44L-29 -35L-11 -61L19 -37L66 -52L58 -20L91 0L54 17L65 51L11 36L-22 57L-38 31L-93 45L-59 12Z':'M-57 21Q-95 -6 -52 -35Q0 -58 54 -33Q100 8 46 31Q12 47 -23 35L-84 53Z',d===1?pink:lav,ivory)
if(k===3){trace(39,p=>[p*91-49,16*S(p*29+j)],ink,6)}
else{path('M-40 -8H9V-22L45 0L9 22V9H-40Z',ink,ink)}
})}
for(let d of D){let hit=0,launch=0,wind=0,who=d===1?0:1
times.forEach((s,i)=>{if(i%2===who){launch+=B(s-.045,.20);wind+=B(s-.145,.114)}else hit+=B(s+speed-.033,.23)})
let x=d*(-193+44*launch-26*wind-52*hit+((k===4||k===1)?35*t:0)),y=31-25*launch+14*hit+((k===3)?d*45*C(u):0)
yell=launch
at(x,y,d*(.28*launch-.31*hit-.17*wind),1.11+.13*launch,()=>{
c.scale(1+.16*hit,1-.16*hit)
face(0,0,d,1)
at(32*d,54,-.24*d,1,()=>{L([[0,0],[d*(16+44*launch),-12-18*launch]],d===1?pink:lav,19);dot(d*(16+44*launch),-12-18*launch,11,'#ffdbaf')})})
if(hit>.02)each(3,i=>L([[x-d*59,y-49+i*21],[x-d*(59+hit*28),y-62+i*28]],gold,4))}
times.forEach((s,i)=>{let d=i%2?-1:1,isClash=(k===2||k===4)&&i>=times.length-2,p=A(s,speed)
if(p<=0||p>=1)return
let x=d*(-116+(isClash?91:237)*p),y=(k===1?-41:3)-[77,21,67,0,98][k]*S(P*p)+(k===3?d*57*C(2*u):0)
let size=(.56+.32*p+.11*i)*(1-.42*sm(s+speed-.045,.045))
each(3,l=>L([[x-69*d,y+12*l],[x-(88+31*S(p*P))*d,y+12*l]],d===1?pink:lav,2))
speech(x,y,d,size,d*.31*(p-.5),i)})
if(k===2||k===4){let p=B(times.at(-1)+speed-.04,.34);if(p>0){at(0,-26,.22,1.53*p,()=>path('M0 -71L17 -26L63 -39L38 -3L76 30L21 27L-6 74L-22 30L-69 46L-40 0L-75 -36L-21 -22Z',gold,ivory));spray(0,0,times.at(-1)+speed,gold)}}
}else if(v<15){
function fruit(x,y,r,s){at(x,y,r,s,()=>{
for(let j=-2;j<=2;j++)at(0,-49,.39*j,1-.09*Math.abs(j),()=>path('M0 7Q-30 -36 0 -97Q31 -42 0 7Z',fog,j%2?leaf:'#1d715c'))
let outline=new Path2D('M0 -71Q68 -71 65 19Q64 96 0 96Q-64 96 -65 19Q-68 -71 0 -71Z')
c.fillStyle='#d98432';c.fill(outline);c.save();c.clip(outline);for(let d of D)each(13,i=>L([[-76,30*i-258],[76,30*i-258+149*d]],gold,3));c.restore();c.strokeStyle=ivory;c.stroke(outline)
each(5,i=>each(3,j=>dot((j-1)*30+15*(i%2),-42+i*28,3,ivory)))})}
function heart(x,y,s){at(x,y,0,s,()=>path('M0 32C-95 -21 -20 -62 0 -23C20 -62 95 -21 0 32Z',ivory,berry))}
function wave(y){each(3,i=>trace(70,q=>[530*q-265,y+i*15+7*S(q*24+u*2+i)],i?sea:pale,3))}
switch(k){
case 0:halo(0,12,198*rise,amber);each(16,(i,d)=>at(0,0,d+u*.11,1,()=>L([[0,79],[0,79+97*rise]],amber,3)));fruit(0,211-183*rise,.1*S(u),1.08);wave(106);break
case 1:for(let d of D){heart(-d*205,36-78*B(.08,1.49),1.03*rise);each(4,i=>{let p=sm(.11+i*.26,.58);heart(d*(192-164*p),-94*S(P*p),.32*S(P*p))})}fruit(0,12,.12*S(3*u),.56+.51*rise+.13*S(4*u));break
case 2:wave(103);at(-372+629*drift,65+9*S(2*u),.11*S(2*u),1,()=>{fruit(0,-61,.06,.79);path('M-143 -27Q0 2 143 -27L93 28H-99Z',gold,'#873a39');L([[-111,0],[106,0]],ivory,4);each(5,i=>dot(38*(i-2),12,6,amber))});break
case 3:for(let d of D)each(5,i=>{let p=sm(.079*i,.77);at(0,117,d*(.58+.27*i)*p,p,()=>path('M0 0Q-51 -141 0 -232Q48 -108 0 0Z',fog,leaf))});fruit(0,25,0,1.03*sm(.21,.84));spray(0,-54,.97,gold);break
case 4:each(3,i=>{let p=sm(.17*i,.64);at((i-1)*164,160-141*p-42*B(.64+.17*i,.48),T*(1-p),p*.82,()=>fruit(0,0,0,1));heart((i-1)*164,-107-41*sm(.6+i*.17,.59),.61*B(.61+i*.17,1))});break}
}else{
function rosebud(x,y,r,s){at(x,y,r,s,()=>{for(let j=0;j<3;j++)each(6,(i,d)=>at(0,0,d+.54*j,(1-j*.27)*sm(j*.1,.44),()=>{path('M0 13C-14 -3 -67 -49 -25 -77Q0 -65 24 -76C55 -44 22 2 0 13Z',j===1?pink:'#da6586',j===1?'#391930':'#170f23');L([[-23,-61],[-4,-49],[7,-32]],plum,2)}));dot(0,0,8,pink)})}
function thorn(d,f){at(0,108,0,f,()=>{c.scale(d,1);trace(61,l=>[172*S(2*l),-227*l],fog,4);each(7,i=>{let j=(i+1)/8;at(172*S(2*j),-227*j,1.1-2*j,1,()=>path('M0 0Q3 -34 33 -39Q33 -6 0 0Z',fog,'#18423f'))})})}
switch(k){
case 0:for(let d of D)thorn(d,rise);rosebud(0,0,u*.11,1.41*sm(.25,.75));break
case 1:each(3,i=>{let p=sm(.22*i,.5);at(163*(i-1),155-148*p,.12*(i-1),p,()=>{path('M-66 -68H66V68H-66Z',pink,dark);rosebud(0,0,.23*u,.71*sm(.42+.22*i,.32))})});break
case 2:each(21,i=>{let p=sm(i*.027,.94),d=i*2.4+4*p;at(288*C(d)*(1-p),182*S(d)*(1-p),d,1-p,()=>path('M-22 0Q-11 -49 22 -14Q31 11 0 21Z',pink,plum))});rosebud(0,0,u*.38,1.55*sm(.36,.84));break
case 3:at(0,0,-.11,rise,()=>{path('M-181 -97H181V97H-181Z',gold,'#ebcaa5');path('M-181 -97L0 46L181 -97Z',plum,'#ffcfa8');dot(0,21,64,berry);rosebud(0,21,.3,.69)});D.forEach(d=>rosebud(193*d,54*S(u+d),d*u*.31,.64*l));break
case 4:each(5,i=>{let p=sm(.15*i,.62),x=(i-2)*108;trace(31,l=>[x+16*S(P*l),135-197*p*l],fog,3);rosebud(x,135-197*p,.18*u+i,p*(i===2?.99:.67))});break
}}
}
ctx.restore()}



return {k:8,draw(c,t){ctx=c;try{draw(9,t)}finally{ctx=null}}}})();
src["03"]={k:13};
function custom(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,2*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=179+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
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
switch(i){
case 0:
[.39,.71,1.02,1.53].forEach((t,j)=>{
wind(t-.21,.21,300,2600,.72,.4-j*.24);wind(t,.055,6800,440,.91,0)
bend(t,.32,205,34,.7);bell(t,385-j*16,.26,.15,j===3?.85:.39,[1,1.48,2.84,4.13,5.77])
times(6,(k,p)=>bell(t+.038+k*.023,1900+730*rnd(),.054,p,.09,[1,1.43]))});break

case 2:
[196,293.66,392,494,587,784,988].forEach((f,k)=>string(.05+.115*k,f,.46,.7-k*.22,.65))
times(2,(j,p)=>{let t=.88+j*.25;wind(t,.31,380,4400,.76,x=>p*(1-2*x));bend(t,.32,1550,260,.11,-p,3)})
bell(1.46,293.66,.29,0,.7,[1,2,3,4.97,7.1]);bend(1.46,.51,122,44,.35);break
case 3:
wind(0,.93,230,2300,.59,x=>x-.5);bend(.27,.34,240,1440,.12,0,2)
times(4,(j,p)=>{let t=.96+.16*j;wind(t,.45,3960,230,.7,p);spray(t,.19,20,p);bend(t,.24,155-j*16,38,.3,p)})
wind(.973,.06,5500,720,.95,0);break
case 4:
times(6,(j,p)=>{let t=.03+.121*j;wind(t,.088,2700,640,.35,p);bell(t,139,.13,p,.13,[1,1.55,2.18])})
times(3,(j,p)=>{let t=.79+.25*j;bend(t,.46,132,48,.63,p);times(8,k=>wind(t+k*.005,.065,2350,580,.31,p*rnd()));times(5,k=>{let f=[110,165,220][j]+rnd()*3;layer(t,.67,rnd()*.77,(x,y)=>.056*Math.tanh(2.4*S(tau*f*x+.7*S(21*x)))*S(Math.PI*y)**2)})});break

case 6:
[440,659,880,1046.5,988,659,523.25,880].forEach((f,k)=>{bell(.04+.21*k,f,.14,.64*C(k),.84,[1,2.76,5.41]);string(.042+.21*k,f/2,.16,-.6*C(k),.54)})
times(4,(j,p)=>{wind(.18+.39*j,.21,990,4500,.21,x=>x-.5);wind(.33+.39*j,.087,3500,600,.25,p)})
bend(.28,1.65,219,221,.06,0,1);break

case 8:
times(4,(j,p)=>{let t=.11+j*.398;let f=j%2?302:184;times(j+2,k=>{let a=t+k*.28/(j+2);bend(a,.102,f+k*28,f*(k===j+1?.63:1.46),.26,p,1);bend(a,.08,3*f,2*f,.065,p,2)});wind(t+.1,.22,460,3120,.43,x=>p*(1-2*x));string(t+.29,f,.62,-p,.205)});break

case 10:
wind(0,1.96,240,1070,.59,x=>x*1.6-.8)
times(3,(j,p)=>{let t=.26+j*.49;string(t,[146,220,293][j],.48,p,.89);string(t+.126,[146,220,293][j],.17,-p,.53)})
bend(.42,.16,790,1560,.08,-.36,1);bend(.53,.67,1560,812,.087,x=>x-.4,1);bend(.78,.72,1450,752,.034,.7,1);break
case 11:
times(17,(j,p)=>{let t=.04+j*.052;bell(t,403+j*19,.065,p,.07,[1,2.63]);wind(t,.045,2410,610,.23,p)})
times(4,(j,p)=>{let t=.65+j*.17;bell(t,[196,246.94,293.66,392][j],.28,p,.72,[1,2,3,5.03]);bend(t,.23,177,67,.32);wind(t-.1,.13,710,3700,.36,p);bell(t+.034,1280,.075,-p,.13,[1,1.57])});break
case 12:
[293.66,330,440,392,293.66].forEach((f,k)=>{let t=[.04,.39,.61,1.09,1.32][k];layer(t,[.39,.27,.55,.27,.68][k],-.22,(x,y)=>.155*S(Math.PI*y)**.62*(S(tau*f*x+.11*S(x*33))+.19*S(tau*f*2*x)));wind(t,.27,1090,410,.18,-.22)})
times(4,j=>bend(.19+j*.34,.16,1730+j*93,2410,.038,.65,2));wind(.01,1.97,370,830,.28,.45);break
case 13:
times(7,(j,p)=>{let t=.07+j*.195;times(10,k=>wind(t+.013*k,.022,3210+rnd()*650,1080,.28,p*.58));bend(t,.125,1260+j*48,968,.031,p,2);bell(t,480,.065,p,.081,[1,2.36])})
;[698,880,1396].forEach((f,k)=>bell(1.42+k*.11,f,.16,0,.37,[1,2.65,5.4]));break

}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function schedule(ac,out,id){
 const entry=src[id]
 if(!entry)return prev.schedule(ac,out,id)
 if(entry.k===-3)return entry.sound(ac,out,1,ac.currentTime)
 if(!mixes.has(id))mixes.set(id,custom(entry.k,ac))
 const b=ac.createBufferSource();b.buffer=mixes.get(id);b.connect(out);b.start()
}
function play(id){
 const ac=getAudioCtx(),out=ac.createGain();
 out.gain.value=.72*(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:1);
 out.connect(getSfxBus(ac).input);
 try{schedule(ac,out,id)}catch(e){out.disconnect();throw e}
 const timer=setTimeout(()=>out.disconnect(),3000);
 return {stop(){clearTimeout(timer);out.disconnect()},finish(){}}
}

window.FateReviewedTakes={schedule,ids:[...new Set([...prev.ids,...Object.keys(src)])],handles:id=>Object.hasOwn(src,id)||prev.handles(id),newSound:id=>Object.hasOwn(src,id)||prev.newSound(id),play:id=>src[id]?play(id):prev.play(id),draw(c,id,t){if(!src[id]?.draw)return prev.draw(c,id,t);c.save();try{src[id].draw(c,t)}finally{c.restore()}}}
})();
// Royal Fork, Anne Stone (Revolutionary)
;(()=>{const prev=window.FateReviewedTakes,src={107:{k:22,draw}},mixes=new Map();
function draw(ctx,t){const i=22;
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13
c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(.867,.133))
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
switch(i){case 22:{pair(()=>toss(129,0,.46,1,wine,0));let z=fly(.08,.38);knight(-221+221*z,52-108*S(P*z)-49*z,-0+1.21*u,1.06*(z-1));chessHit(.46,0,70);pair(()=>tile(126,93,.92*v,gold));break}}
c.restore()}
function custom(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,2*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=20261+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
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
switch(i){case 22:roll(.16,-.65,173);roll(.34,-.44,217);rush(.36,.56,.55);slam(.92,103,0);times(2,(j,p)=>ring(1.03,350+175*j,p));break}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function schedule(ac,out,id){
 const entry=src[id]
 if(!entry)return prev.schedule(ac,out,id)
 if(entry.k===-3)return entry.sound(ac,out,1,ac.currentTime)
 if(!mixes.has(id))mixes.set(id,custom(entry.k,ac))
 const b=ac.createBufferSource();b.buffer=mixes.get(id);b.connect(out);b.start()
}
function play(id){
 const ac=getAudioCtx(),out=ac.createGain();
 out.gain.value=.72*(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:1);
 out.connect(getSfxBus(ac).input);
 try{schedule(ac,out,id)}catch(e){out.disconnect();throw e}
 const timer=setTimeout(()=>out.disconnect(),3000);
 return {stop(){clearTimeout(timer);out.disconnect()},finish(){}}
}

window.FateReviewedTakes={schedule,ids:[...new Set([...prev.ids,...Object.keys(src)])],handles:id=>Object.hasOwn(src,id)||prev.handles(id),newSound:id=>Object.hasOwn(src,id)||prev.newSound(id),play:id=>src[id]?play(id):prev.play(id),draw(c,id,t){if(!src[id]?.draw)return prev.draw(c,id,t);c.save();try{src[id].draw(c,t)}finally{c.restore()}}}
})();
// Whiplash and Rising Tide
;(()=>{const prev=window.FateReviewedTakes,src={87:{k:5,draw:(c,t)=>draw(c,t,5)},105:{k:16,draw:(c,t)=>draw(c,t,16)}},mixes=new Map();
function draw(ctx,t,i){
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13
c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(.867,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
function sea42(){row(4,j=>trace(p=>[-254+508*p,104+14*j+8*S(26*p+j*.65+t*11)],j%2?mint:steel,2,u))}
function birds(x,y,s){A(x,y,0,s,()=>{pair(()=>line('M0 0Q8 '+(-32*C(t*26))+' 35 '+(-14*C(t*26)),iv,4))})}
function song(x,y,r,s,h){A(x,y,r,s,()=>{line('M-19 23V-31L26 -43V11',h,6);line('M-18 -23L24 -34',h,5);for(let j of [0,1])A(-31+j*45,23-j*12,-.36,1,()=>oval(0,0,13,8,h,h))})}
function sun43(x,y,s){A(x,y,0,s,()=>{glow(0,0,176,gold);O(0,0,55,metal(),iv);N(14,(j,r)=>A(0,0,r+.3*t,1,()=>path('M-6 -61L0 '+(j%2?-90:-127)+'L6 -61Z','#ffbd5577',gold)))})}
function quartet(n){let colors=[mint,rose,gold,lilac],beats=[[0,1,2,3],[0,3,1,2],[3,2,1,0],[1,2,0,3],[0,2,3,1]][n];A(0,0,[-.12,.12*w,.18*w,0,-.23+.38*q][n],u,()=>{pair(()=>{line('M248 -128V128',brass,7);row(4,j=>O(248,j*61,8,ink,gold,3))});row(4,(j,k)=>{let a=.145+.136*beats[k],p=fly(a,.36),z=kick(a,.36),h=colors[k],x=[119*j,(109+49*Math.abs(j))*Math.sign(j),-106*j,119*j,117*j][n],y=j*61,F=l=>{let m=S(P*l);return [-248+496*l,y+m*(z*56*C(15*p)*S(P*l*(n+1))+(n===2?-2*y*q:n===4?32*S(8*l+11*t):0))]};trace(F,h+'36',10);trace(F,h,2.7);let [xx,yy]=F(.5+x/496);if(t<a)return;glow(xx,yy,77*z,h);let g=jet(a,.31),X=[xx,(1-g)*xx+g*x,xx,x,xx][n],Y=yy;switch(n){case 0:Y-=Math.sign(j)*47*z;break;case 1:X=x*(2*g-1);Y+=55*w*(1-g);break;case 2:Y-=24*S(P*g);break;case 3:Y-=141*(1-g);break;case 4:X*=g;Y*=g;break}song(X,Y,[.6*z,T*g,-.5*z,-.31*z,-T*g][n],(1.04+.57*z)*pop(a),h);if(p<.55)shine(xx,yy,h)})})}
if(i===5)quartet(0);else{sea42();let f=jet(.11,.56);sun43(0,91-137*f,1.17*u);row(3,(j,n)=>birds(209-326*q+70*j,-61+37*j,.77*pop(.16+.09*n)));}c.restore()}
function custom(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,2*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=23579+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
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
switch(i){case 5:case 6:case 7:case 8:case 9:{let n=i-5;seq(4,.29,.272,(a,j,p)=>{let f=[[196,294,440,587],[392,659,330,523],[784,587,440,294],[262,330,196,392],[220,330,494,659]][n][j];string(a,f,.73,p,.81);if(n===0)wind(a,.16,3700,430,.65,p);if(n===1)bell(a+.13,2*f,.13,-p,.41);if(n===2)voice(a,f/2,.63,-p,.089);if(n===3)roll(a,p,f*.66);if(n===4)string(a+.086,f*1.5,.48,-p,.59)});if(n===4)harp(1.45,.032,[220,330,440,659]);break}
case 16:wind(.04,1.91,241,1207,.43,0);voice(.22,294,1.57,.24);chirp(.74,1340,-.36);break}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function schedule(ac,out,id){
 const entry=src[id]
 if(!entry)return prev.schedule(ac,out,id)
 if(entry.k===-3)return entry.sound(ac,out,1,ac.currentTime)
 if(!mixes.has(id))mixes.set(id,custom(entry.k,ac))
 const b=ac.createBufferSource();b.buffer=mixes.get(id);b.connect(out);b.start()
}
function play(id){
 const ac=getAudioCtx(),out=ac.createGain();
 out.gain.value=.72*(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:1);
 out.connect(getSfxBus(ac).input);
 try{schedule(ac,out,id)}catch(e){out.disconnect();throw e}
 const timer=setTimeout(()=>out.disconnect(),3000);
 return {stop(){clearTimeout(timer);out.disconnect()},finish(){}}
}

window.FateReviewedTakes={schedule,ids:[...new Set([...prev.ids,...Object.keys(src)])],handles:id=>Object.hasOwn(src,id)||prev.handles(id),newSound:id=>Object.hasOwn(src,id)||prev.newSound(id),play:id=>src[id]?play(id):prev.play(id),draw(c,id,t){if(!src[id]?.draw)return prev.draw(c,id,t);c.save();try{src[id].draw(c,t)}finally{c.restore()}}}
})();
// Sangre, studio 46
;(()=>{const prev=window.FateReviewedTakes,src={103:{k:10,draw:(c,t)=>draw(c,t,10)}},mixes=new Map();
function draw(ctx,t,i){
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13
c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(.867,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
function blade(x,y,r,s,a){A(x,y,r,s,()=>{path('M-19 -140H19L14 -53H-14Z',G('#863541','#291929'),gold,3);row(5,j=>line('M-15 '+(-98+j*14)+'l30 7',brass,4));path('M-24 -148H24L19 -133H-19ZM-39 -60Q0 -52 39 -60L31 -45H-31Z',metal(),iv);path('M-19 -44H23Q31 77 -13 132L-19 81Z',G('#e4f9ff','#6892ac','#22233e'),iv,3);path('M12 -43Q19 56 -13 132Q31 77 23 -43Z',paper);line('M-10 -31L-9 78',steel,2);trace(p=>[20-33*p*p,37+95*p],'#e1354d',7,e(a,.14));let z=fly(a,.22);if(z>0&&z<1)shine(7,-38+135*z,iv)});N(3,j=>{let b=a+.14+j*.137,f=fly(b,.18);if(t>b)fade(1-f**5,()=>A(x-s*(13*C(r)+132*S(r)),y+s*(132*C(r)-13*S(r))+86*f*f,0,pop(b)*1.28,()=>path('M0 -15Q-17 9 0 12Q17 9 0 -15','#be193c',rose)))})}
blade(81*(1-u),-20-46*(1-u),.48+.21*kick(.12,.22),1.13*u,.21);c.restore()}
function custom(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,2*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=23579+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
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
switch(i){case 10:case 11:case 12:case 13:case 14:{let n=i-10,a=[.42,.64,.56,.52,.68][n];if(n===0)wind(.04,.39,4830,420,.62,0);if(n===1)rush(.03,.72,-.88);if(n===2)times(2,(j,p)=>rush(.21,.7,p));if(n===3)wind(0,1.93,171,981,.35,.34);if(n===4)slam(.72,176,-.26);ring(n===2?.94:a,[733,470,944,523,361][n],0);seq(3,a+.56,.274,(b,j,p)=>{bend(b,.083,390+n*58,981-j*69,.18,p*.47);bell(b,245+n*37,.086,p,.22)});break}}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function schedule(ac,out,id){
 const entry=src[id]
 if(!entry)return prev.schedule(ac,out,id)
 if(entry.k===-3)return entry.sound(ac,out,1,ac.currentTime)
 if(!mixes.has(id))mixes.set(id,custom(entry.k,ac))
 const b=ac.createBufferSource();b.buffer=mixes.get(id);b.connect(out);b.start()
}
function play(id){
 const ac=getAudioCtx(),out=ac.createGain();
 out.gain.value=.72*(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:1);
 out.connect(getSfxBus(ac).input);
 try{schedule(ac,out,id)}catch(e){out.disconnect();throw e}
 const timer=setTimeout(()=>out.disconnect(),3000);
 return {stop(){clearTimeout(timer);out.disconnect()},finish(){}}
}

window.FateReviewedTakes={schedule,ids:[...new Set([...prev.ids,...Object.keys(src)])],handles:id=>Object.hasOwn(src,id)||prev.handles(id),newSound:id=>Object.hasOwn(src,id)||prev.newSound(id),play:id=>src[id]?play(id):prev.play(id),draw(c,id,t){if(!src[id]?.draw)return prev.draw(c,id,t);c.save();try{src[id].draw(c,t)}finally{c.restore()}}}
})();
// Pale Visitor and Bump and Break
;(()=>{const prev=window.FateReviewedTakes,src={122:{k:10,draw:(c,t)=>draw(c,t,10)},124:{k:3,draw:(c,t)=>draw(c,t,3)}},mixes=new Map();
function draw(ctx,t,i){
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13
c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(.867,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
const spring=(a,d)=>{let z=fly(a,d);return 1-(1-z)**3*C(z*8.7)},smear=(x,y,r,s,h)=>A(x,y,r,s,()=>path('M0 -12Q-126 -12 -238 0Q-119 -1 0 11Z',h+'5a')),sweep44=(a,x,y,h)=>{let p=fly(a,.34);if(p>0&&p<1)fade(1-p,()=>{glow(x,y,149,h);oval(x,y,206*out(a,.28),45*out(a,.28),h)})}
function egg(x,y,r,s,b,chick=false){A(x,y,r,s,()=>{let edge='M-83 0L-54 -21L-31 4L0 -23L26 0L54 -25L83 0';A(0,46-97*b,.11*w,b,()=>{if(chick){O(0,0,61,'#efc13e',iv,3);path('M-19 3Q0 -15 19 3L0 12Z','#d3701e',wine)}else{pair(()=>path('M29 -46Q83 -144 64 -24Z','#bf8135',ink,3));oval(0,0,67,72,ink,'#b77a31');oval(0,33,59,34,ink,'#edd893');pair(()=>O(14,25,3,ink));path('M-56 -48Q-47 -96 33 -67L12 -39L0 -52L-13 -36L-25 -52Z','#78401e',ink)}pair(()=>{O(28,-14,7,ink);O(26,-16,2,iv);O(45,1,9,rose)})});path(edge+'C93 128 -93 128 -83 0Z',G('#fffdf3','#e9dcbf','#8c92ae'),iv,3);A(chick?0:77*b,-(chick?67:125)*b,(chick?.15:.97)*b,chick?1-.22*b:1-b,()=>path(edge+'C53 -159 -53 -159 -83 0Z',paper,iv,3))})}
function cut(a,x,y,h){let m=fly(a,.31);if(m<=0||m>=1)return;fade(1-m,()=>{glow(x,y,165,h);N(18,(j,r)=>A(x,y,r,1,()=>{let d=out(a,.27)*(68+31*(j%5));path('M-4 '+d+'l4 -'+(37*(1-m))+'l4 39Z',h)}))});burst(a,x,y,h)}
function hop(n,h){let chick=h>0,a=[.03,.025,.02,.045,.02][n]+(chick?[0,.116,.039,0,.066][n]:0),f=fly(a,[.55,.55,.59,.47,.59][n]),b=[.59,.58,.62,.52,.63][n]+(chick?.072:0),p=pop(b),steps=[2,3,2,2,3][n],z=f*steps%1,H=4*z*(1-z),x=h*(391-264*f),y=67-H*(133-48*f),tilt=-h*.33*C(f*P*steps)*(1-f)
if(n===1)x=-397+(chick?274:519)*f
if(n===2){x=h*(377-507*e(.12,.45));y=chick?89-54*H:66-162*kick(.1,.49)}
if(n===3){x=h*(398-323*f+62*jet(.515,.18));y-=57*kick(.515,.17)}
if(n===4){x=(chick?-1:1)*(393-263*f);y=72-H*(chick?96:167)*(1-f*.54)}
let squash=.154*(1-Math.min(1,H*4))*(1-p);fade(.42,()=>oval(x,151,77-H*31,8,ink,ink));A(x,y,tilt+.08*h*kick(b,.18),1,()=>{c.scale(1+squash,1-squash);egg(0,0,.07*h,n===2?.80:.91,p,chick)})}
function seal48(r,a,n,h){if(r<1)return;A(0,0,a,r/140,()=>{O(0,0,140,h+'10',h,3);O(0,0,130,null,h,1);N(n,(j,z)=>A(0,0,z,1,()=>{if(n===6)line('M0 -127L110 63',paper,1.6);else line('M-39 -107Q0 -88 39 -107',brass,2);path('M0 -151L9 -136L0 -118L-9 -136Z',j%2?h:iv,h);glow(0,-136,24,h)}))})}
function soul(x,y,s,r){A(x,y,r,s,()=>{glow(0,0,137,lilac);let d='M-52 62V-18C-52 -104 52 -104 52 -18V62';N(6,j=>d+='L'+(52-(j+1)*104/6)+' '+(j%2?62:36+8*S(25*t+j)));path(d+'Z',G('#efffff','#b3cefa','#7f72c6'),iv,3);pair(()=>{oval(19,-15,6,12,ink,ink);O(20,-19,2,iv);oval(34,6,8,3,lilac,lilac)})})}
if(i===3){hop(i,-1);hop(i,1);cut(.515,0,46,gold)}else{seal48(148*u,.67*t,6,lilac);soul(0,106-117*spring(.28,.46)+8*w,1.12*pop(.28),.11*w);}c.restore()}
function custom(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,2*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=31371+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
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
switch(i){case 0:case 1:case 2:case 3:case 4:times(2,j=>{let n=[2,3,2,2,3][i],a=.02+j*[0,.116,.039,0,.066][i],d=[.55,.55,.59,.47,.59][i];times(n,k=>{let x=2*(a+d*(k+1)/n),p=(j?1:-1)*(.71-.14*k);wood(x,p,(j?582:236)+k*36);bend(x,.17,94+21*i,228+89*j,.22,p,1)});let b=[1.18,1.16,1.24,1.04,1.26][i]+j*.144;wind(b,.11,6100,1400,.72,.32);if(j)chirp(b+.058,1260+108*i,.4);else string(b,247+46*i,.54,-.42,.51)});if(i===3)hit(1.03,144);break
case 10:wind(.13,1.58,611,145,.56,0);hoot(.54,262,0);ring(1.11,524,0);break}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function schedule(ac,out,id){
 const entry=src[id]
 if(!entry)return prev.schedule(ac,out,id)
 if(entry.k===-3)return entry.sound(ac,out,1,ac.currentTime)
 if(!mixes.has(id))mixes.set(id,custom(entry.k,ac))
 const b=ac.createBufferSource();b.buffer=mixes.get(id);b.connect(out);b.start()
}
function play(id){
 const ac=getAudioCtx(),out=ac.createGain();
 out.gain.value=.72*(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:1);
 out.connect(getSfxBus(ac).input);
 try{schedule(ac,out,id)}catch(e){out.disconnect();throw e}
 const timer=setTimeout(()=>out.disconnect(),3000);
 return {stop(){clearTimeout(timer);out.disconnect()},finish(){}}
}

window.FateReviewedTakes={schedule,ids:[...new Set([...prev.ids,...Object.keys(src)])],handles:id=>Object.hasOwn(src,id)||prev.handles(id),newSound:id=>Object.hasOwn(src,id)||prev.newSound(id),play:id=>src[id]?play(id):prev.play(id),draw(c,id,t){if(!src[id]?.draw)return prev.draw(c,id,t);c.save();try{src[id].draw(c,t)}finally{c.restore()}}}
})();
// Spirit Trace, Connect the Dots and Reverse Gear
;(()=>{const prev=window.FateReviewedTakes,src={123:{k:6,draw:(c,t)=>draw(c,t,6)},125:{k:13,draw:(c,t)=>draw(c,t,13)},127:{k:23,draw:(c,t)=>draw(c,t,23)}},mixes=new Map();
function draw(ctx,t,i){
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13
c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(.867,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
const spring=(a,d)=>{let z=fly(a,d);return 1-(1-z)**3*C(z*8.7)},smear=(x,y,r,s,h)=>A(x,y,r,s,()=>path('M0 -12Q-126 -12 -238 0Q-119 -1 0 11Z',h+'5a')),sweep44=(a,x,y,h)=>{let p=fly(a,.34);if(p>0&&p<1)fade(1-p,()=>{glow(x,y,149,h);oval(x,y,206*out(a,.28),45*out(a,.28),h)})}
function wolf(x,y,s,r,inkIn,eyes){A(x,y,r,s,()=>{let stroke=(d,h,z,width=2.6)=>{if(z<=0)return;c.save();c.shadowBlur=6;c.shadowColor=h;c.setLineDash([820,820]);c.lineDashOffset=820*(1-cl(z));line(d,h,width);c.restore()}
pair(()=>{stroke('M0 96L-24 82L-65 42L-82 -14L-97 -101L-43 -64Q-23 -75 0 -73','#ace2e9',inkIn*.47);stroke('M-76 -69L-70 -31L-49 -50M-58 19L-26 31L-13 52L0 61V76L-21 82',sky,e(.24,.28));A(0,-12,0,1,()=>{c.scale(1,.04+.96*eyes);stroke('M-67 -3Q-43 -17 -16 4Q-39 22 -67 -3ZM-42 -6V12',lilac,eyes,3.2)});stroke('M-73 3L-59 10M0 -55L-17 -40L0 -28',rose,e(.27,.18))})
})}
function cres(x,y,s,r){A(x,y,r,s,()=>{c.shadowBlur=9;c.shadowColor=gold;c.setLineDash([1020,1020]);c.lineDashOffset=1020*(1-e(.04,.43));line('M-42 -136A142 142 0 1 0 117 81A134 134 0 0 1-42 -136Z',paper,2.5);c.setLineDash([]);N(12,(j,a)=>A(169*C(a),169*S(a),a+.7*t,pop(.41+j*.026),()=>line('M-6 0H6M0 -6V6',gold,2)))})}
function proof(x,y,r,s){A(x,y,r,s,()=>{path('M-68 -14V-51H68V51H-68Z','#292435ea',gold,2.4);line('M-51 -19H51M-51 -4H35M-51 11H48M-51 26H13',brass,2);O(0,-38,6,rose,paper,2)})}
function casework(n){
let layouts=[[[-179,-71],[86,-83],[-49,98],[188,77]],[[-173,-74],[-179,78],[164,84],[176,-66]],[[-193,-70],[-35,81],[46,-89],[206,63]],[[-178,79],[-102,-78],[115,88],[191,-74]],[[-199,-48],[-44,-99],[169,-43],[35,92]]],pts=layouts[n]
let a=[.32,.23,.13,.22,.28][n],f=e(.04,.36)
function glass(x,y,b){A(x,y,-.76,b,()=>{O(0,0,75,'#86cfde19',gold,4);O(0,0,65,null,paper);line('M-51 -17Q-40 -49 -6 -54',iv,3);path('M-7 76H7V165H-7Z',brass,iv)})}
pts.forEach(([x,y],j)=>{let z=spring(a+.071*j,.29),b=1-z;proof(x+[0,-x,150,-x,135*S(j*3)][n]*b,y+[61,-y,-151,-y,-143][n]*b,(j%2?.09:-.11)+[0,1,.4,-1.5,.25][n]*b,z)})
pts.forEach(([x,y],j)=>{let [X,Y]=pts[(j+1)%4],z=e(a+.21+j*.068,.142);if(z){trace(p=>[x+(X-x)*p,y-38+(Y-y)*p+20*S(p*P)*(1-z)],n%2?rose:gold,2.6,z);if(z<1)shine(x+(X-x)*z,y-38+(Y-y)*z,gold)}})
let h=e(.34,.21);if(n===1)glass(-194+210*f,39-70*S(P*f),u*(1-.27*h));else glass(-173+189*f,-36+41*w,u*(1-h))}
function bolt(a,x,y,z,h){let f=fly(a,.31);if(!f||f===1)return;fade(S(P*f)**.48,()=>{let d=new Path2D();N(17,j=>{let b=j/16;d.lineTo(x+(j===0||j===16?0:(17*S(j*17.97+Math.floor(t*23))+11*C(j*1.34)+16*S(j*.47))),y+(z-y)*b)});c.shadowBlur=15;c.shadowColor=h;N(3,j=>{let H=y+(z-y)*(.22+.24*j),d=j%2?-1:1;trace(q=>[x+d*(56*q+9*S(17*q)),H+67*q],h,1.6) });path(d,null,h,7);path(d,null,iv,2)})}
function dial(x,y,s,r){A(x,y,0,s,()=>{O(0,0,128,'#10192699',mint,3);O(0,0,112,null,gold);N(48,(j,a)=>A(0,0,a,1,()=>line(j%4?'M0 -109V-104':'M0 -109V-88',j%4?steel:gold,j%4?1:4)));A(0,0,r,1,()=>path('M-4 9L0 -87L4 9Z',mint,iv));A(0,0,r*.19+1.68,1,()=>line('M0 6V-68',gold,6));O(0,0,9,ink,iv)})}
switch(i){
case 6:cres(-26*(1-q),0,1,.14*w);wolf(23,-9,.89,0,e(.19,.46),pop(.52));break
case 10:case 11:case 12:case 13:case 14:casework(i-10);break
case 23:N(2,(j)=>{let h=j?1:-1;A(h*115,0,h*4*q,u,()=>{N(16,(l,a)=>A(0,0,a,1,()=>path('M-10 -119H10V-93H-10Z',brass)));dial(0,0,.77,-h*12*q)})});break}
c.restore()}
function custom(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,2*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=33913+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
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
switch(i){
case 6:wind(.19,1.14,457,3110,.35,-.32);seq(6,.42,.142,(a,j,p)=>bell(a,[440,659,880,784,659,988][j],.13,p,.71));break
case 10:case 11:case 12:case 13:case 14:{let n=i-10,x=[.64,.46,.26,.44,.56][n];ring(.19,994+n*74,-.3);seq(4,x,.142,(a,j,p)=>{wind(a,.2,4180,510,.52,p);wood(a+.095,p,217+n*41+21*j)});seq(4,x+.42,.136,(a,j,p)=>{string(a,[294,392,494,587][j]*[1,.84,1.25,.75,1.12][n],.41,p,.43);if(n===2||n===4)wood(a,p,771-j*71)});break}
case 23:ratchet(14,.27,.071,276);hit(1.32,111);ring(1.39,522,0);break}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function schedule(ac,out,id){
 const entry=src[id]
 if(!entry)return prev.schedule(ac,out,id)
 if(entry.k===-3)return entry.sound(ac,out,1,ac.currentTime)
 if(!mixes.has(id))mixes.set(id,custom(entry.k,ac))
 const b=ac.createBufferSource();b.buffer=mixes.get(id);b.connect(out);b.start()
}
function play(id){
 const ac=getAudioCtx(),out=ac.createGain();
 out.gain.value=.72*(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:1);
 out.connect(getSfxBus(ac).input);
 try{schedule(ac,out,id)}catch(e){out.disconnect();throw e}
 const timer=setTimeout(()=>out.disconnect(),3000);
 return {stop(){clearTimeout(timer);out.disconnect()},finish(){}}
}

window.FateReviewedTakes={schedule,ids:[...new Set([...prev.ids,...Object.keys(src)])],handles:id=>Object.hasOwn(src,id)||prev.handles(id),newSound:id=>Object.hasOwn(src,id)||prev.newSound(id),play:id=>src[id]?play(id):prev.play(id),draw(c,id,t){if(!src[id]?.draw)return prev.draw(c,id,t);c.save();try{src[id].draw(c,t)}finally{c.restore()}}}
})();
// Crown of Cinders and Sunward
;(()=>{const prev=window.FateReviewedTakes,src={121:{k:1,draw:(c,t)=>draw(c,t,1)},130:{k:15,draw:(c,t)=>draw(c,t,15)}},mixes=new Map();
function draw(ctx,t,i){
const c=ctx,P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,k=i%5,cl=x=>Math.max(0,Math.min(1,x)),e=(a,b)=>{let p=cl((t-a)/b);return p*p*(3-2*p)},pop=a=>1-(1-cl((t-a)/.28))**3+S(P*cl((t-a)/.28))*.13
c.save();c.translate(350,215);c.lineJoin='round';c.lineCap='round';c.globalAlpha=e(0,.08)*(1-e(.867,.133))
const A=(x,y,r,s,f)=>{if(!s)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()},N=(n,f)=>{for(let j=0;j<n;j++)f(j,T*j/n)},pair=f=>{for(let h of [-1,1]){c.save();c.scale(h,1);f(h);c.restore()}},path=(d,f,l,w=2)=>{let p=typeof d==='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}},O=(x,y,r,f,l,w=2)=>{let d=new Path2D();d.arc(x,y,r,0,T);path(d,f,l,w)},G=(...a)=>{let g=c.createLinearGradient(0,-90,0,90);a.forEach((v,j)=>g.addColorStop(j/(a.length-1),v));return g},glow=(x,y,r,h)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,h+'77');g.addColorStop(1,h+'00');O(x,y,r,g)},gold='#ffcf77',iv='#fff2c3',ink='#11152f',red='#ff6163',teal='#66e6d4',ice='#e8ffff',blue='#2966a1',lav='#c59aff',wine='#822343',metal=()=>G(iv,gold,'#a95129'),spark=(x,y,s,h=iv)=>A(x,y,0,s,()=>path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',h)),burst=(a,x,y,h,n=14)=>{let q=cl((t-a)/.27);if(q>0&&q<1)N(n,(j,r)=>A(x,y,r,1,()=>spark(0,(1-(1-q)**3)*(70+j%5*21),S(P*q),h)))}
let q=e(.19,.5),u=pop(.09),v=pop(.43),w=S(T*t)
const rose='#ff9693',mint='#a1f3dc',paper='#ffe9c6',sky='#a1caff',shade='#18142bb3',line=(d,h=iv,b=1.8)=>path(d,null,h,b),fade=(p,f)=>{c.save();c.globalAlpha*=cl(p);f();c.restore()},trace=(f,h,b=2,m=1)=>{let d=new Path2D();for(let j=0;j<=80;j++){let a=f(m*j/80);if(j)d.lineTo(...a);else d.moveTo(...a)}path(d,null,h,b)},oval=(x,y,a,b,l,f)=>A(x,y,0,1,()=>{c.scale(1,b/a);O(0,0,a,f,l,2*a/b)}),shine=(x,y,h)=>{glow(x,y,68,h);spark(x,y,1.6,h)},pulse=(a,x,y,h)=>{let b=cl((t-a)/.28);fade(1-b,()=>{O(x,y,90*b,null,h);glow(x,y,85*b,h)})}
const fly=(a,d)=>cl((t-a)/d),snap35=(a,d)=>fly(a,d)**3, streak=(a,d,fn,h)=>{let m=fly(a,d),l=fly(a+d*.39,d);if(m>l){trace(x=>fn(l+x*(m-l)),h,3);shine(...fn(m),h)}},run=(n,fn)=>N(n,j=>fn(j-(n-1)/2,j));
const kick=(a,d)=>S(P*cl((t-a)/d)),out=(a,d)=>1-(1-cl((t-a)/d))**3,jet=(a,d)=>1-(1-cl((t-a)/d))**4;const row=(n,f)=>N(n,j=>f(j-(n-1)/2,j)),brass='#efb771',steel='#98c6de',lilac='#e0baff',jade='#72debd'
const spring=(a,d)=>{let z=fly(a,d);return 1-(1-z)**3*C(z*8.7)},smear=(x,y,r,s,h)=>A(x,y,r,s,()=>path('M0 -12Q-126 -12 -238 0Q-119 -1 0 11Z',h+'5a')),sweep44=(a,x,y,h)=>{let p=fly(a,.34);if(p>0&&p<1)fade(1-p,()=>{glow(x,y,149,h);oval(x,y,206*out(a,.28),45*out(a,.28),h)})}
const heat44="#ffa43b"
function blaze(x,y,s,n,r=0){A(x,y,r,s,()=>{
let z=25*t+n*3,h=12*S(z*.7),b=11*C(z),a=9*S(z*1.4)
glow(0,0,131,heat44)
function tongue(X,Y,R,K,p,col){A(X,Y,R,K,()=>{let L=96+14*S(z+p),w=19*S(z*.72+p);let d=new Path2D();d.moveTo(0,50);d.bezierCurveTo(-70,18,-20+w,-29,-34,-52);d.quadraticCurveTo(-8,-33,-17,-3);d.bezierCurveTo(10,-36,-26+w,-51,w,-L);d.bezierCurveTo(w-8,-53,37,-28,23,-10);d.quadraticCurveTo(41,-20,35,-49);d.bezierCurveTo(69,22,20,48,0,50);path(d,col,n===2?iv:brass,1.7)})}
if(n===1||n===3)pair(()=>tongue(30,16+b*.5,.46,.69,z*.3,G('#ffb538','#dd3c22')))
tongue(0,13,.08*S(z),1,0,n===2?'#ff8f283d':G('#ffd575','#f57521','#ac2236'))
A(0,27,-.06*w,.57,()=>{path('M0 57Q-56 34 -24 -28Q-24 2 -11 4Q10 -24 '+h+' '+(-89+a)+'Q53 1 31 8L46 -12Q61 31 0 57',n===2?'#ffbf593d':G(iv,'#ffb633'),iv,2)})
N(8,j=>{let f=(t*1.75+j*.618)%1;A(51*S(4*j)+12*S(z*.33+j),24-147*f,.38*C(j+f*9),S(P*f),()=>path('M0 -7L2 0L0 5L-2 0Z',gold))})})}
function arc51(R,a,b,h,width=3){let p=new Path2D;p.arc(0,0,R,a,b);path(p,null,h,width)}
function furnace(n){let count=[3,6,3,4,8][n],spin=[-3.5*q,1.05*q,-4.19*q,-1.57*q,.785*q][n],s=kick(.24,.38)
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
 });blaze(0,9,1.16*spring(.19,.52),1)}
function sunward(n){let z=e(.09,.34),lift=kick(.43,.22),spin=[0,1.58*(1-z),-1.58*(1-z),0,0][n];pair(h=>{let f=jet(h>0?.1:.04,.39),H=h>0?sky:'#ffad69'
 A((1-f)*[135,124,152,110,139][n],n===3?h*89*(1-f):0,h*spin,.71+.29*f,()=>{fade(f,()=>{arc51(145,-1.57,1.57,H,4);arc51(107,-1.57,1.57,H,2.6)
 if(n===0)row(5,j=>A(0,0,j*.64,1,()=>{path('M116 0L127 -7L137 0L127 7Z',H,iv);glow(127,0,28,H)}))
 if(n===1)row(3,j=>arc51(127,j*1.04-.4,j*1.04+.4,H,11))
 if(n===2)row(17,j=>A(0,0,j*.181,1,()=>line(j%4?'M133 0H140':'M114 0H139',H,3)))
 if(n===3)row(2,j=>trace(p=>{let a=P*(p-.5),r=126+26*j*S(6*a+10*t);return [r*C(a),r*S(a)]},H,3))
 if(n===4)row(7,j=>A(0,0,j*.44,1,()=>path('M107 0Q128 -24 145 0Q128 24 107 0',H+'49',H)))})})})
 A(0,0,n===2?-3*q:0,pop(.36),()=>{glow(0,0,121,gold);O(0,0,38+14*lift,null,iv,4);O(0,0,18,null,gold,3);N(8,(j,r)=>A(0,0,r,pop(.46+.011*j),()=>line('M56 0H88',paper,4)))})}
if(i===1)furnace(1);else sunward(0);c.restore()}
function custom(i,ac){
const sr=ac.sampleRate,buf=ac.createBuffer(2,2*sr,sr),left=buf.getChannelData(0),right=buf.getChannelData(1),tau=Math.PI*2,S=Math.sin,C=Math.cos
let seed=42361+i,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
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
switch(i){
case 1:brass(.07,147,.87,0);seq(6,.28,.092,(a,j,p)=>wood(a,p,422+j*60));fireSound(.49,1.43,0);break
case 15:times(2,(j,p)=>{wind(.08,.68,310,1942,.46,p);bell(.74,440+j*220,.16,p,1)});voice(.86,330,.98,0);break}
let energy=0
for(let j=0;j<left.length;j++){if(j>3984){left[j]+=.158*right[j-3984];right[j]+=.17*left[j-3353]}energy+=left[j]**2+right[j]**2}
let gain=.115/Math.sqrt(energy/(2*left.length))
for(let ch of [left,right])for(let j=0;j<ch.length;j++)ch[j]=.89*Math.tanh(ch[j]*gain)*Math.min(1,(ch.length-j)/3100)
return buf}

function schedule(ac,out,id){
 const entry=src[id]
 if(!entry)return prev.schedule(ac,out,id)
 if(entry.k===-3)return entry.sound(ac,out,1,ac.currentTime)
 if(!mixes.has(id))mixes.set(id,custom(entry.k,ac))
 const b=ac.createBufferSource();b.buffer=mixes.get(id);b.connect(out);b.start()
}
function play(id){
 const ac=getAudioCtx(),out=ac.createGain();
 out.gain.value=.72*(typeof _masterVol==='number'?_masterVol:1)*(typeof _sfxVol==='number'?_sfxVol:1);
 out.connect(getSfxBus(ac).input);
 try{schedule(ac,out,id)}catch(e){out.disconnect();throw e}
 const timer=setTimeout(()=>out.disconnect(),3000);
 return {stop(){clearTimeout(timer);out.disconnect()},finish(){}}
}

window.FateReviewedTakes={schedule,ids:[...new Set([...prev.ids,...Object.keys(src)])],handles:id=>Object.hasOwn(src,id)||prev.handles(id),newSound:id=>Object.hasOwn(src,id)||prev.newSound(id),play:id=>src[id]?play(id):prev.play(id),draw(c,id,t){if(!src[id]?.draw)return prev.draw(c,id,t);c.save();try{src[id].draw(c,t)}finally{c.restore()}}}
})();