"use strict";
/* ===== Explorer Canvas Engine: parallax scenes, procedural rigged characters, voice-to-action ===== */
const G=(()=>{
const W=800,H=500,TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const sfx=(n,...a)=>{try{window.SFX&&SFX[n]&&SFX[n](...a)}catch(e){}};
let uiS=1,cv=null,ctx=null,raf=0,last=0,T=0,U=0,MI=0,sc=null,dpr=1,frame=0;
let parts=[],shots=[],rings=[],shake=0,hold=0,flash=0,state="idle",stT=0,power=0,pSum=0,pN=0,lowT=0,bub=null,ringT=0;
const mouse={x:-999,y:-999};
const api={bolt:[],boss:null,gear:[],av:{skin:"#f1c27d",hair:"#2b1b0e",suit:"#ff9f1c",style:0},powerFn:()=>0,danger:false,avg:.5};

/* ---------- helpers ---------- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)}
function fillRR(x,y,w,h,r,c){rr(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()}
function disc(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=c;ctx.fill()}
function lg(x0,y0,x1,y1,st){const g=ctx.createLinearGradient(x0,y0,x1,y1);st.forEach(s=>g.addColorStop(s[0],s[1]));return g}
function sky(st){ctx.fillStyle=lg(0,0,0,H,st);ctx.fillRect(-30,-30,W+60,H+60)}
function glow(x,y,r,c,a=1){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
function limb(x0,y0,x1,y1,c,w=6){ctx.lineCap="round";ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()}
function spark(x,y,n,col,sp=160,life=.7,size=3,g=200){for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(.2,1)*sp;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:life*rnd(.6,1),m:life,s:size*rnd(.6,1.3),c:col,g})}}
function confetti(n=140){const cols=["#ffcc00","#27e1ff","#3dff9a","#ff4d9e","#fff"];for(let i=0;i<n;i++)parts.push({x:rnd(0,W),y:rnd(-120,0),vx:rnd(-40,40),vy:rnd(60,170),l:3.6,m:3.6,s:rnd(4,8),c:cols[i%5],g:25,sq:1,rot:rnd(0,TAU),vr:rnd(-8,8)})}
function ring(x,y,c="#fff",v=180){rings.push({x,y,r:6,v,c,w:3})}
function gearShape(x,y,r,n,rot,fill,stroke){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU,rad=i%2?r*.82:r;ctx.lineTo(Math.cos(a)*rad,Math.sin(a)*rad)}ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}ctx.globalCompositeOperation="destination-out";ctx.beginPath();ctx.arc(0,0,r*.28,0,TAU);ctx.fill();ctx.restore()}

/* ---------- procedural rigged explorer (breathing, blinking, listening, celebrating, gear) ---------- */
function explorer(x,y,s=1,o={}){
 const a=api.av,g=api.gear,t=T+(o.ph||0);
 const listen=o.listen??(state==="listen"),happy=o.happy??(state==="win");
 const br=Math.sin(t*2.2);
 const jump=o.jump??(happy?Math.abs(Math.sin(stT*7))*20*Math.max(0,1-stT/3):0);
 ctx.save();ctx.translate(x,y-jump);ctx.scale(s*(o.flip||1),s);
 let hy=-78+br*.6;
 if(o.bust){hy=-30;fillRR(-24,hy+14,48,30,12,a.suit);if(g[7])fillRR(-20,hy+12,40,7,3,"#dfe6ee")}
 else{
  if(g[3]||o.jet){fillRR(-28,-64,13,36,5,"#7d8799");fillRR(15,-64,13,36,5,"#7d8799");fillRR(-26,-60,9,6,2,"#cfd6e4");fillRR(17,-60,9,6,2,"#cfd6e4");
   const fl=(o.flame||0)+(listen?power*.9:0)+(happy?.8:0)+.15;
   for(const fx of[-21,21]){const gr=ctx.createLinearGradient(0,-28,0,-28+34*fl+8);gr.addColorStop(0,"#fff6a0");gr.addColorStop(.5,"#ff9a1c");gr.addColorStop(1,"rgba(255,60,0,0)");ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(fx-6,-28);ctx.lineTo(fx+6,-28);ctx.lineTo(fx,-28+34*fl+8+Math.sin(T*40)*4);ctx.fill()}}
  fillRR(-12,-28,10,26,4,"#2b3a67");fillRR(2,-28,10,26,4,"#2b3a67");fillRR(-14,-5,14,7,3,"#222");fillRR(0,-5,14,7,3,"#222");
  const th=36+br*.8;fillRR(-16,-28-th,32,th+2,8,a.suit);
  ctx.fillStyle="rgba(255,255,255,.28)";ctx.fillRect(-16,-47,32,4);disc(0,-40,3,listen?"#27e1ff":"#fff");if(listen)glow(0,-40,18,"#27e1ff",.8);
  if(g[1]){fillRR(-17,-34,34,6,2,"#6b4423");fillRR(-3,-35,6,8,1,"#d9b44a");fillRR(8,-34,5,14,2,"#9aa5b8");disc(-10,-28,3,"#9aa5b8")}
  if(g[2]){ctx.fillStyle="#e23b3b";ctx.beginPath();ctx.moveTo(-11,-62);ctx.lineTo(11,-62);ctx.lineTo(0,-49);ctx.fill()}
  const arm=(sx,sy,a1,a2)=>{const ex=sx+Math.cos(a1)*15,ey=sy+Math.sin(a1)*15,hx=ex+Math.cos(a2)*14,hy2=ey+Math.sin(a2)*14;limb(sx,sy,ex,ey,a.suit,7);limb(ex,ey,hx,hy2,a.suit,7);disc(hx,hy2,4,a.skin);return[hx,hy2]};
  let r1,r2,l1,l2;
  if(happy){const w=Math.sin(t*10)*.35;r1=-1.2+w;r2=-1.3+w;l1=-1.94-w;l2=-1.84-w}
  else if(listen){r1=-1.25;r2=-1.5;l1=2.1;l2=1.5}
  else{const sw=Math.sin(t*1.8)*.06;r1=1.45+sw;r2=1.6+sw;l1=1.7-sw;l2=1.55-sw}
  if(o.armL!==undefined){l1=o.armL;l2=o.armL}
  arm(-16,-58,l1,l2);const hr=arm(16,-58,r1,r2);
  ctx.save();ctx.translate(hr[0],hr[1]);fillRR(-4,-11,8,15,2,"#1b2540");disc(0,-7,2,listen?"#27e1ff":"#3dff9a");ctx.restore();
  if(listen)glow(hr[0],hr[1]-9,20+power*34,"#27e1ff",.75);
 }
 if(a.style===1)fillRR(-17,hy-8,34,40,12,a.hair);
 if(a.style===3){disc(-16,hy+2,8,a.hair);disc(-21,hy+11,6,a.hair)}
 disc(0,hy,16,a.skin);
 ctx.fillStyle=a.hair;ctx.beginPath();ctx.arc(0,hy-1,17,Math.PI,TAU);ctx.fill();
 if(a.style===2){for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*7-4,hy-14);ctx.lineTo(i*7,hy-26-Math.abs(i)*-2);ctx.lineTo(i*7+4,hy-14);ctx.fill()}}
 const bl=(t%4)<.12;
 if(happy){ctx.strokeStyle="#222";ctx.lineWidth=2;for(const ex of[-6,6]){ctx.beginPath();ctx.arc(ex,hy+2,3,Math.PI,TAU);ctx.stroke()}}
 else if(bl){ctx.strokeStyle="#222";ctx.lineWidth=2;for(const ex of[-6,6]){ctx.beginPath();ctx.moveTo(ex-3,hy+1);ctx.lineTo(ex+3,hy+1);ctx.stroke()}}
 else{for(const ex of[-6,6]){if(listen){glow(ex,hy+1,12,"#27e1ff",.9);disc(ex,hy+1,3.2,"#bff6ff")}else{disc(ex,hy+1,3.2,"#fff");disc(ex+.5,hy+1.5,1.8,"#222")}}}
 ctx.fillStyle="#7a2a2a";ctx.strokeStyle="#7a2a2a";ctx.lineWidth=2;
 if(happy){ctx.beginPath();ctx.arc(0,hy+6,5,0,Math.PI);ctx.fill()}else if(listen){ctx.beginPath();ctx.ellipse(0,hy+8,2.5,3,0,0,TAU);ctx.fill()}else{ctx.beginPath();ctx.moveTo(-4,hy+8);ctx.quadraticCurveTo(0,hy+10,4,hy+8);ctx.stroke()}
 if(g[0]){ctx.strokeStyle="#333";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-17,hy-8);ctx.lineTo(17,hy-8);ctx.stroke();for(const ex of[-6,6]){disc(ex,hy-9,5.5,"rgba(39,225,255,.65)");ctx.strokeStyle="#222";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(ex,hy-9,5.5,0,TAU);ctx.stroke()}}
 if(g[4]){ctx.fillStyle="#ffcc00";ctx.beginPath();ctx.ellipse(0,hy-8,18,12,0,Math.PI,TAU);ctx.fill();fillRR(-21,hy-9,42,4,2,"#e0a800");fillRR(-2,hy-20,4,8,1,"#fff")}
 if(g[5]){fillRR(-1,hy-5,16,9,3,"rgba(61,255,154,.45)");ctx.strokeStyle="#3dff9a";ctx.lineWidth=1.5;ctx.strokeRect(0,hy-4,14,7);limb(14,hy-1,20,hy-1,"#3dff9a",2)}
 if(g[6]){ctx.strokeStyle="#222";ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,hy,19,Math.PI*1.02,TAU*.99);ctx.stroke();fillRR(-23,hy-4,8,13,3,"#222");fillRR(15,hy-4,8,13,3,"#222");disc(-19,hy+2,2,"#27e1ff");disc(19,hy+2,2,"#27e1ff")}
 if(g[7]){disc(0,hy,23,"rgba(180,230,255,.16)");ctx.strokeStyle="rgba(255,255,255,.65)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,hy,23,0,TAU);ctx.stroke();ctx.beginPath();ctx.arc(0,hy,18,Math.PI*1.1,Math.PI*1.45);ctx.stroke()}
 ctx.restore();
}

/* ---------- generic person for NPCs ---------- */
function kid(x,y,o){const t=T+(o.ph||0),b=Math.sin(t*2.4)*1.5,j=o.jump||0;ctx.save();ctx.translate(x,y-j);
 fillRR(-10,-26,8,26,3,"#33405a");fillRR(2,-26,8,26,3,"#33405a");fillRR(-12,-3,12,6,3,"#222");fillRR(0,-3,12,6,3,"#222");
 fillRR(-15,-62+b,30,38,8,o.col);const hy=-74+b;
 disc(0,hy,14,o.skin||"#e8b98a");ctx.fillStyle=o.hair;ctx.beginPath();ctx.arc(0,hy-1,15,Math.PI,TAU);ctx.fill();
 if(o.long)fillRR(-15,hy-6,30,30,10,o.hair),disc(0,hy,14,o.skin||"#e8b98a"),(ctx.fillStyle=o.hair,ctx.beginPath(),ctx.arc(0,hy-1,15,Math.PI,TAU),ctx.fill());
 const sad=o.sad;
 if((t%3.7)<.12){limb(-8,hy+1,-3,hy+1,"#222",2);limb(3,hy+1,8,hy+1,"#222",2)}else{disc(-5,hy+1,2.4,"#fff");disc(5,hy+1,2.4,"#fff");disc(-5+(o.look||0),hy+1.5,1.4,"#222");disc(5+(o.look||0),hy+1.5,1.4,"#222")}
 ctx.strokeStyle="#7a2a2a";ctx.lineWidth=2;ctx.beginPath();if(sad){ctx.arc(0,hy+11,4,Math.PI*1.1,Math.PI*1.9)}else{ctx.arc(0,hy+5,4,.2,Math.PI-.2)}ctx.stroke();
 o.draw&&o.draw(t,b,hy);ctx.restore()}
function bone(x,y,r,s=1){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);fillRR(-16,-3,32,6,3,"#f4f0e2");disc(-16,-4,4,"#f4f0e2");disc(-16,4,4,"#f4f0e2");disc(16,-4,4,"#f4f0e2");disc(16,4,4,"#f4f0e2");ctx.restore()}
function controller(x,y,r){ctx.save();ctx.translate(x,y);ctx.rotate(r||0);fillRR(-15,-8,30,16,8,"#39404f");disc(-7,0,3.5,"#111");disc(7,3,3.5,"#111");disc(9,-3,1.8,"#ff4d5e");disc(12,0,1.8,"#3dff9a");ctx.restore()}

function osa(a,b){const m=a.length,n=b.length,d=[];for(let i=0;i<=m;i++)d[i]=[i];for(let j=1;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[m][n]}
/* ---------- scenes ---------- */
const SC=[];

/* U1 — DEEP SEA */
SC[0]=m=>{
 const sub={x:200,y:270,sh:0,pr:0},deb=[],oil={r:m===0?85:0},tu={x:610,y:345,free:m!==1};
 let net=-1,dol=[],murk=m===2?.42:0,won=false;
 const n=m===0?2:m===1?3:5;
 for(let i=0;i<n;i++)deb.push({x:430+(i%3)*70+rnd(-8,8),y:130+((i*71)%210),r:rnd(0,TAU),t:i%3,ph:rnd(0,6),dead:false});
 const bub=Array.from({length:45},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(1.5,5),v:rnd(18,60),ph:rnd(0,6)}));
 const fish=Array.from({length:7},()=>({x:rnd(0,W),y:rnd(40,200),s:rnd(.5,1),v:rnd(10,30)}));
 const subY=()=>sub.y+Math.sin(T*1.6)*6,alive=()=>deb.filter(d=>!d.dead);
 function plastic(d){const yy=d.y+Math.sin(T+d.ph)*6;ctx.save();ctx.translate(d.x,yy);ctx.rotate(d.r+Math.sin(T*.8+d.ph)*.3);
  if(d.t===0){ctx.fillStyle="rgba(235,245,255,.88)";ctx.beginPath();ctx.ellipse(0,0,16,20,0,0,TAU);ctx.fill();ctx.strokeStyle="rgba(255,255,255,.9)";ctx.lineWidth=3;ctx.beginPath();ctx.arc(-6,-20,6,Math.PI,TAU);ctx.arc(6,-20,6,Math.PI,TAU);ctx.stroke()}
  else if(d.t===1){fillRR(-8,-18,16,36,5,"rgba(120,220,255,.85)");fillRR(-4,-26,8,9,2,"#ff4d5e")}
  else{fillRR(-10,-14,20,28,3,"#c8cfd8");fillRR(-10,-6,20,8,0,"#e24b4b")}
  ctx.restore();glow(d.x,yy,30,"#ff4d5e",.2+.1*Math.sin(T*4))}
 function dolphin(x,y,a,s){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);ctx.fillStyle="#6fb7e8";ctx.beginPath();ctx.moveTo(-40,0);ctx.quadraticCurveTo(-5,-22,38,-6);ctx.lineTo(56,-9);ctx.quadraticCurveTo(42,2,38,6);ctx.quadraticCurveTo(0,20,-40,0);ctx.fill();
  ctx.beginPath();ctx.moveTo(-40,0);ctx.lineTo(-60,-15+Math.sin(T*8)*4);ctx.lineTo(-53,0);ctx.lineTo(-60,15-Math.sin(T*8)*4);ctx.fill();
  ctx.beginPath();ctx.moveTo(-5,-17);ctx.lineTo(-15,-33);ctx.lineTo(12,-14);ctx.fill();ctx.fillStyle="#d9f1ff";ctx.beginPath();ctx.ellipse(8,6,28,6,.1,0,TAU);ctx.fill();disc(30,-6,2,"#123");ctx.restore()}
 return{
  get ear(){return{x:sub.x+50,y:subY()-6}},
  target(k){if(m===0&&k===1)return{x:610,y:95};const a=alive();if(a.length){const d=a[k%a.length];return{x:d.x,y:d.y,ref:d}}return{x:tu.x,y:tu.y}},
  impact(k,p){if(m===0&&k===1){oil.r*=.5;return}const d=p.ref;if(d&&!d.dead){d.dead=true;spark(d.x,d.y,30,"#fff",170,.8,3);ring(d.x,d.y)}if(m===1&&alive().length<=1)tu.free=true},
  win(){won=true;net=0},
  lose(){sub.sh=.6;deb.forEach(d=>{d.x+=rnd(-12,12);d.y+=rnd(-10,10)})},
  update(dt){sub.pr+=dt*14;sub.sh=Math.max(0,sub.sh-dt);
   bub.forEach(b=>{b.y-=b.v*dt;if(b.y<-10){b.y=H+10;b.x=rnd(0,W)}});fish.forEach(f=>{f.x+=f.v*dt;if(f.x>W+40)f.x=-40});
   if(won){if(net>=0&&net<1){net+=dt/1.4;alive().forEach(d=>{d.x=lerp(d.x,sub.x+70,Math.min(1,dt*3*net+.01));d.y=lerp(d.y,subY(),Math.min(1,dt*3*net+.01))});
     if(net>=1){alive().forEach(d=>{d.dead=true;spark(d.x,d.y,14,"#8ff",100,.6)});for(let i=0;i<3;i++)dol.push({ph:i*2.1,y:140+i*80,x:-80-i*150});sfx("whoosh");tu.free=true}}
    oil.r*=Math.pow(.2,dt);murk=Math.max(0,murk-dt*.2);
    dol.forEach(d=>{d.x=((d.x+dt*175+120)%(W+300))-120})}},
  draw(l){
   if(l===0){sky([[0,"#1486b8"],[.5,"#0a4f84"],[1,"#031a38"]]);
    for(let i=0;i<5;i++){const x=80+i*170+Math.sin(T*.4+i)*40;ctx.fillStyle="rgba(180,240,255,.07)";ctx.beginPath();ctx.moveTo(x-12,0);ctx.lineTo(x+12,0);ctx.lineTo(x+90+Math.sin(T*.5+i)*20,H);ctx.lineTo(x-60,H);ctx.fill()}
    fish.forEach(f=>{ctx.fillStyle="rgba(5,30,60,.45)";ctx.beginPath();ctx.ellipse(f.x,f.y,16*f.s,6*f.s,0,0,TAU);ctx.fill();ctx.beginPath();ctx.moveTo(f.x-14*f.s,f.y);ctx.lineTo(f.x-26*f.s,f.y-6*f.s);ctx.lineTo(f.x-26*f.s,f.y+6*f.s);ctx.fill()})}
   if(l===1){[[.04,"#0b3d63",420,28],[.1,"#0d2f4f",455,36]].forEach(([sp,c,base,amp],j)=>{const off=T*sp*60;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-30,H+30);for(let x=-30;x<=W+30;x+=20)ctx.lineTo(x,base+Math.sin((x+off)*.012+j*2)*amp+Math.sin((x+off)*.03)*8);ctx.lineTo(W+30,H+30);ctx.fill()});
    for(let i=0;i<9;i++){const x=(((i*110-T*10)%(W+140))+W+140)%(W+140)-60,c=["#ff6b9a","#ffb86b","#b36bff"][i%3];ctx.strokeStyle=c;ctx.lineWidth=5;ctx.lineCap="round";for(let k=-1;k<=1;k++){ctx.beginPath();ctx.moveTo(x,462);ctx.quadraticCurveTo(x+k*12+Math.sin(T+i)*4,440,x+k*20+Math.sin(T+i+k)*5,420-Math.abs(k)*-8)}ctx.stroke()}}
   if(l===2){
    if(m===0){ctx.save();ctx.translate(610,52);fillRR(-80,-4,160,26,6,"#222c3d");fillRR(10,-26,36,24,3,"#c9d3e3");fillRR(-70,-16,40,14,2,"#8a96ab");ctx.restore()}
    if(oil.r>3){ctx.fillStyle="rgba(8,8,10,.93)";ctx.beginPath();ctx.ellipse(610,78,oil.r*1.5,oil.r*.38,0,0,TAU);ctx.fill();for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(540+i*40,88+Math.sin(T*2+i)*4,10,oil.r*.35+8,0,0,TAU);ctx.fill()}ctx.fillStyle=lg(520,70,700,90,[[0,"rgba(255,0,120,.25)"],[.5,"rgba(0,255,200,.25)"],[1,"rgba(255,200,0,.25)"]]);ctx.beginPath();ctx.ellipse(610,76,oil.r*1.4,oil.r*.3,0,0,TAU);ctx.fill()}
    // turtle
    ctx.save();ctx.translate(tu.x,tu.y+Math.sin(T*1.3)*5);const fl=Math.sin(T*3)*.35;
    ctx.fillStyle="#4aa36b";for(const s of[-1,1]){ctx.save();ctx.translate(18*s,12);ctx.rotate(s*(.6+fl));ctx.beginPath();ctx.ellipse(10*s,0,20,7,0,0,TAU);ctx.fill();ctx.restore();ctx.save();ctx.translate(-22*s,14);ctx.rotate(-s*(.4+fl));ctx.beginPath();ctx.ellipse(-8*s,0,14,6,0,0,TAU);ctx.fill();ctx.restore()}
    ctx.fillStyle="#6cc58a";ctx.beginPath();ctx.ellipse(36,-4,13,10,0,0,TAU);ctx.fill();disc(40,-6,2,"#123");
    ctx.fillStyle="#8a6a3a";ctx.beginPath();ctx.ellipse(0,0,38,28,0,0,TAU);ctx.fill();ctx.strokeStyle="#5d4524";ctx.lineWidth=2;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*14,-26);ctx.lineTo(i*14,26);ctx.stroke()}ctx.beginPath();ctx.moveTo(-34,0);ctx.lineTo(34,0);ctx.stroke();
    if(!tu.free){ctx.strokeStyle="rgba(255,255,255,.7)";ctx.lineWidth=1.5;for(let i=-4;i<=4;i++){ctx.beginPath();ctx.moveTo(i*11,-46);ctx.lineTo(i*11+6,46);ctx.stroke();ctx.beginPath();ctx.moveTo(-50,i*10);ctx.lineTo(50,i*10+4);ctx.stroke()}}
    ctx.restore();
    alive().forEach(plastic);
    if(net>=0&&net<1){const cx=lerp(sub.x+90,520,net),R=10+net*130;ctx.strokeStyle="rgba(120,255,240,.9)";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,subY(),R*.6,R,0,0,TAU);ctx.stroke();for(let i=0;i<8;i++){const a=i/8*TAU;limb(cx,subY(),cx+Math.cos(a)*R*.6,subY()+Math.sin(a)*R,"rgba(120,255,240,.5)",1.5)}ctx.beginPath();ctx.ellipse(cx,subY(),R*.3,R*.5,0,0,TAU);ctx.stroke();glow(cx,subY(),R,"#27e1ff",.25)}
    // submarine
    ctx.save();ctx.translate(sub.x+(sub.sh>0?Math.sin(T*60)*4:0),subY());
    ctx.fillStyle="rgba(255,250,200,.12)";ctx.beginPath();ctx.moveTo(86,-6);ctx.lineTo(300,-60);ctx.lineTo(300,70);ctx.lineTo(86,10);ctx.fill();
    fillRR(-12,-52,44,22,5,"#e8b800");fillRR(14,-66,5,16,2,"#aaa");fillRR(14,-68,18,5,2,"#aaa");
    ctx.fillStyle="#ffcc00";ctx.beginPath();ctx.ellipse(0,0,80,34,0,0,TAU);ctx.fill();ctx.fillStyle="rgba(255,255,255,.3)";ctx.beginPath();ctx.ellipse(-4,-14,60,8,0,0,TAU);ctx.fill();
    ctx.save();ctx.translate(-82,0);ctx.scale(.4,Math.cos(sub.pr));disc(0,0,22,"#9aa5b8");ctx.restore();
    ctx.save();ctx.beginPath();ctx.arc(30,-2,18,0,TAU);ctx.clip();disc(30,-2,18,"#0d3b66");explorer(30,16,.55,{bust:true});ctx.restore();ctx.strokeStyle="#7b5d00";ctx.lineWidth=4;ctx.beginPath();ctx.arc(30,-2,18,0,TAU);ctx.stroke();
    disc(-30,-2,8,"#0d3b66");disc(-52,-2,8,"#0d3b66");disc(82,-4,5,"#fffbd0");glow(82,-4,30,"#fff8b0",.5);ctx.restore();
    dol.forEach((d,i)=>{const yy=d.y+Math.sin(T*2+d.ph)*50;dolphin(d.x,yy,Math.atan2(Math.cos(T*2+d.ph)*100,175),.9)})}
   if(l===3){ctx.strokeStyle="rgba(255,255,255,.5)";ctx.lineWidth=1.5;bub.forEach(b=>{ctx.beginPath();ctx.arc(b.x+Math.sin(T*2+b.ph)*6,b.y,b.r,0,TAU);ctx.stroke()});
    if(murk>0){ctx.fillStyle=`rgba(40,50,20,${murk})`;ctx.fillRect(-30,-30,W+60,H+60)}}},
  clicks(){return[{x:tu.x,y:tu.y,r:50,text:tu.free?"Thank you! I'm free! 🐢":"Help! I'm a sea turtle! Plastic is trapping me!"},...alive().map(d=>({x:d.x,y:d.y,r:30,text:"Plastic garbage! It pollutes the ocean."}))]}
 }};

/* U2 — WORKSHOP: BOLT obeys exactly what the kid says (and fails in funny ways). m===3 = free-play sandbox */
SC[1]=m=>{
 const sand=m===3;
 const B={x:0,xt:0,yb:0,yo:0,rot:0,sx:1,eyeRed:0,say:"",sayT:0};
 const L=108,rest0={x:545,y:245};
 const slots=[{x:332,y:388},{x:362,y:312},{x:412,y:338},{x:442,y:376}];
 const bench=[{x:575,y:392},{x:615,y:392},{x:655,y:392},{x:600,y:352}];
 const P=bench.map((b,i)=>({k:i,x:b.x,y:b.y,att:false,head:false}));
 const base=()=>({x:505+B.x,y:305+B.y}),restP=()=>({x:rest0.x+B.x,y:rest0.y+B.y}),headP=()=>({x:512+B.x,y:238+B.y});
 let hand={...rest0},acts=[],ca=null,from=null,holding=null,on=false,wr={k:-1,t:0},jit=0,doneCb=null,fellF=0;
 const talk=(t,s=2.2,tts)=>{B.say=t;B.sayT=s;if(tts&&window.say)try{window.say(t,.6,.9)}catch(e){}};
 const IK=(tx,ty)=>{const b=base(),dx=tx-b.x,dy=ty-b.y,d=Math.min(Math.hypot(dx,dy),L*2-1),a=Math.atan2(dy,dx),c=Math.acos(clamp(d/(2*L),-1,1));
  const e1=Math.sin(a-c)<Math.sin(a+c)?a-c:a+c;return{ex:b.x+Math.cos(e1)*L,ey:b.y+Math.sin(e1)*L,hx:b.x+Math.cos(a)*d,hy:b.y+Math.sin(a)*d}};
 const dropHeld=()=>{if(holding!==null){const p=P[holding];p.x=bench[holding].x;p.y=bench[holding].y;p.head=false;holding=null}};
 function poseU(n,e){const b=base(),r=restP();
  if(n==="dance"){B.rot=Math.sin(T*9)*.1;B.yo=-Math.abs(Math.sin(T*7))*8;hand.x=r.x+Math.cos(T*7)*55;hand.y=r.y-Math.abs(Math.sin(T*7))*40;if(Math.random()<.2)parts.push({x:b.x,y:b.y-60,vx:rnd(-40,40),vy:-80,l:.6,m:.6,s:3,c:"#ff2d95",g:0})}
  if(n==="jump"){B.yo=-Math.sin(e*Math.PI)*70;hand.x=r.x;hand.y=r.y-50}
  if(n==="spin"){B.sx=Math.cos(e*Math.PI*6);hand.x=r.x;hand.y=r.y-20}
  if(n==="wave"){hand.x=b.x+70;hand.y=b.y-95+Math.sin(T*16)*22}
  if(n==="sing"){B.rot=Math.sin(T*5)*.05;hand.x=r.x;hand.y=r.y+10;if(Math.random()<.15)parts.push({x:b.x+10,y:b.y-70,vx:rnd(10,50),vy:-70,l:.9,m:.9,s:4,c:"#27e1ff",g:0})}
  if(n==="fall"){B.rot=e<.3?1.45*ease(e/.3):e>.7?1.45*(1-ease((e-.7)/.3)):1.45;if(e>.28&&!fellF){fellF=1;spark(b.x,390,26,"#ccc",140,.6,3);shake+=8;sfx("clunk")}if(e<.1)fellF=0}
 }
 const A_={
  grab:k=>({dur:.5,s(){if(holding!==null&&holding!==k)dropHeld();from={...hand}},u(e){const p=P[k],tg=p.att?slots[k]:p.head?headP():p;hand.x=lerp(from.x,tg.x,e);hand.y=lerp(from.y,tg.y,e)},d(){const p=P[k];p.att=false;p.head=false;holding=k;sfx("pop")}}),
  place:(k,to)=>({dur:.6,s(){from={...hand}},u(e){const tg=to==="slot"?slots[k]:to==="head"?headP():bench[k];hand.x=lerp(from.x,tg.x,e);hand.y=lerp(from.y,tg.y,e)-Math.sin(e*Math.PI)*30;const p=P[k];p.x=hand.x;p.y=hand.y},
   d(){const p=P[k];holding=null;if(to==="slot"){p.att=true;p.x=slots[k].x;p.y=slots[k].y;spark(p.x,p.y,45,"#ffd34d",230,.6,2.5,500);spark(p.x,p.y,15,"#fff",120,.3,2);glow(p.x,p.y,50,"#8ff",.8);shake+=6;hold=.06;sfx("clunk");wr={k,t:.6}}
    else if(to==="head"){p.head=true;spark(headP().x,headP().y-20,24,"#ffcc00",160,.6,2.5);sfx("pop")}else{p.x=bench[k].x;p.y=bench[k].y;sfx("pop")}}}),
  pose:(name,dur,txt,tts)=>({dur,s(){from={...hand};txt&&talk(txt,dur+.6,tts)},u(e){poseU(name,e)},d(){B.rot=0;B.sx=1;B.yo=0}}),
  err:t=>({dur:1.5,s(){B.eyeRed=1.5;talk("ERROR: "+t,2.2,1);spark(hand.x,hand.y,24,"#ff4d5e",140,.6,2.5,200);sfx("fail")},u(){jit=.2}}),
  say:t=>({dur:.9,s(){talk(t,1.2,1)}}),
  drop:()=>({dur:.05,d(){dropHeld()}}),
  use:()=>({dur:1.2,s(){if(P.some(p=>p.att)){on=true;flash=.35;sfx("whoosh");spark(375,230,50,"#b98cff",260,1,3,0);talk("POWER ON!",1.5)}else{B.eyeRed=1;talk("ERROR: NO PARTS!",1.6,1)}}}),
  move:to=>({dur:.9,s(){B.xt=to==="T"?150:0;B.yb=to==="T"?10:0;talk(to==="T"?"Up I go!":"Back down!",1)}})
 };
 const V={lift:"grab",pick:"grab",grab:"grab",take:"grab",hold:"grab",put:"place",place:"place",set:"place",turn:"turn",twist:"turn",rotate:"turn",use:"use",start:"use",activate:"use",dance:"dance",jump:"jump",spin:"spin",wave:"wave",sing:"sing",hello:"wave",hi:"wave",move:"move",walk:"move"};
 const NOUN={wheel:0,tire:0,plate:1,panel:1,gear:2,key:3,machine:"M",invention:"M",head:"H",table:"T",bench:"T",desk:"T",it:"it"};
 const ART=["the","this","that","a","an","my","your","his","its"],PREP=["on","onto","in","into","to","at","over","near"];
 const fz=(tbl,w)=>{if(tbl[w]!==undefined)return tbl[w];if(w.length>=4)for(const k in tbl)if(k.length>=4&&osa(w,k)<=1)return tbl[k]};
 function interpret(text,minW){
  const w=text.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(x=>x&&!["bolt","please","hey","okay","ok"].includes(x));
  const out=[],cl=[];let cur=null,unknown=null;
  for(const x of w){const v=fz(V,x);if(v){cur={v,w:[]};cl.push(cur)}else if(cur)cur.w.push(x);else if(!unknown)unknown=x}
  if(w.length<minW)return{ok:false,acts:[A_.err("TOO SHORT! SAY MORE WORDS!")]};
  if(!cl.length)return{ok:false,acts:[A_.err(unknown?'WHAT IS "'+unknown.toUpperCase()+'"?':"NO COMMAND!")]};
  let ok=true,h=holding;
  if(unknown){out.push(A_.say('"'+unknown+'"? Hmm...'));ok=false}
  const fall=()=>{out.push(A_.pose("fall",1.5,'OOF! Don\'t forget "the"!',0),A_.drop());h=null;ok=false};
  for(const c of cl){const ws=c.w;let obj=null,dest=null,art=true;
   for(let i=0;i<ws.length;i++){const x=ws[i];
    if(PREP.includes(x)){const n=ws.slice(i+1).map(y=>fz(NOUN,y)).find(y=>y!==undefined&&y!=="it");dest=n===undefined?"?":n;break}
    const nn=fz(NOUN,x);if(nn!==undefined&&obj===null){obj=nn;if(nn!=="it"&&!ART.includes(ws[i-1]))art=false}}
   const k=typeof obj==="number"?obj:null;
   if(c.v==="grab"){if(k===null){out.push(A_.err("LIFT WHAT?"));ok=false;continue}out.push(A_.grab(k));h=k;if(!art)fall()}
   else if(c.v==="place"){const kk=k!==null?k:h;if(kk===null){out.push(A_.err("PUT WHAT?"));ok=false;continue}
    if(h!==kk)out.push(A_.grab(kk));let to=dest==="M"?"slot":dest==="H"?"head":dest==="T"?"bench":null;
    if(to===null){if(k!==null){out.push(A_.say("PUT WHERE?... HEAD!"));to="head";ok=false}else{out.push(A_.err("PUT WHERE?"));ok=false;h=kk;continue}}
    out.push(A_.place(kk,to));h=null;if(!art)fall()}
   else if(c.v==="turn"){const kk=k!==null?k:3;out.push(A_.grab(kk),A_.place(kk,"slot"),A_.say("Click!"));h=null;if(!art)fall()}
   else if(c.v==="use"){out.push(A_.use())}
   else if(c.v==="move"){out.push(A_.move(dest==="T"?"T":"F"))}
   else{if(dest==="T")out.push(A_.move("T"));out.push(A_.pose(c.v,c.v==="jump"?1:1.8,{dance:"Disco time!",jump:"Boing!",spin:"Wheee!",wave:"Hello, explorer!",sing:"La la la~"}[c.v],0))}
  }
  return{ok,acts:out}}
 function drawPart(p,x,y,rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot);
  if(p.k===0){disc(0,0,22,"#222");disc(0,0,15,"#8893a8");for(let i=0;i<6;i++){ctx.rotate(TAU/6);limb(0,0,13,0,"#222",3)}disc(0,0,4,"#ffcc00")}
  else if(p.k===1){fillRR(-24,-14,48,28,4,"#a9bbcf");for(const[a,b]of[[-17,-8],[17,-8],[-17,8],[17,8]])disc(a,b,2.5,"#555")}
  else if(p.k===2){gearShape(0,0,20,9,on?T*2:0,"#e0a21a","#7a5600")}
  else{disc(-10,0,9,"#ffd34d");fillRR(-2,-3,28,6,2,"#ffd34d");fillRR(18,-3,4,12,1,"#ffd34d");fillRR(10,-3,4,10,1,"#ffd34d")}
  ctx.restore()}
 function drawBolt(){const bp=api.bolt||[],red=B.eyeRed>0,ec=red?"#ff4d5e":"#27e1ff";
  ctx.save();ctx.translate(505+B.x,390+B.y+B.yo);ctx.rotate(B.rot);ctx.scale(B.sx,1);ctx.translate(-505,-390);
  if(bp[7]){ctx.fillStyle="#d8323c";ctx.beginPath();ctx.moveTo(480,300);ctx.lineTo(540,300);ctx.lineTo(550+Math.sin(T*5)*8,390);ctx.lineTo(470+Math.sin(T*5+1)*8,390);ctx.fill()}
  if(bp[8]){ctx.fillStyle="rgba(255,255,255,.92)";for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(505+s*34,312);ctx.quadraticCurveTo(505+s*92,268+Math.sin(T*8)*10,505+s*70,344);ctx.fill()}}
  const bodyC=bp[9]?lg(470,310,540,380,[[0,"#ff4d5e"],[.25,"#ffcc00"],[.5,"#3dff9a"],[.75,"#27e1ff"],[1,"#b98cff"]]):bp[3]?"#e0b030":"#8aa0b6";
  const headC=bp[9]?lg(492,262,532,298,[[0,"#ff9ad0"],[.5,"#9affd0"],[1,"#9ad0ff"]]):bp[3]?"#f4d060":"#aebfd0";
  fillRR(462,372,86,18,9,"#2b343d");for(let i=0;i<4;i++)disc(478+i*20,381,7,"#555");
  if(bp[4]){for(const fx of[490,520]){const f=10+(B.yo<-5?26:0)+Math.sin(T*40)*3;const g=ctx.createLinearGradient(0,392,0,392+f);g.addColorStop(0,"#fff6a0");g.addColorStop(1,"rgba(255,80,0,0)");ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(fx-6,390);ctx.lineTo(fx+6,390);ctx.lineTo(fx,392+f);ctx.fill()}}
  fillRR(470,310,70,70,10,bodyC);fillRR(478,322,54,24,4,"#1b2a38");for(let i=0;i<3;i++)disc(490+i*14,334,4,ec);
  if(bp[11]){const hs=1+.12*Math.sin(T*6);ctx.save();ctx.translate(505,362);ctx.scale(hs,hs);ctx.fillStyle="#ff4d9e";ctx.beginPath();ctx.moveTo(0,8);ctx.bezierCurveTo(-16,-4,-8,-14,0,-6);ctx.bezierCurveTo(8,-14,16,-4,0,8);ctx.fill();ctx.restore();glow(505,362,26,"#ff4d9e",.6)}
  if(bp[6]){ctx.fillStyle="#e23b3b";ctx.beginPath();ctx.moveTo(505,300);ctx.lineTo(485,292);ctx.lineTo(485,310);ctx.fill();ctx.beginPath();ctx.moveTo(505,300);ctx.lineTo(525,292);ctx.lineTo(525,310);ctx.fill();disc(505,300,4,"#a01f2a")}
  fillRR(492,262,40,36,8,headC);
  if((T%3.5)<.12&&!red){limb(500,278,524,278,"#123",3)}else{disc(504,278,6,ec);disc(522,278,6,ec);glow(513,278,24,ec,.5)}
  if(bp[0]){fillRR(496,271,34,12,4,"#111");limb(500,274,506,274,"rgba(255,255,255,.7)",2)}
  limb(512,262,512,246,"#8a9bb0",3);if(bp[1]){disc(512,242,8,"#ff4d9e");glow(512,242,26,"#ff4d9e",.6)}else disc(512,243,4,"#ffcc00");
  if(bp[5]){fillRR(498,254,28,10,5,"#e23b3b");ctx.save();ctx.translate(512,252);ctx.scale(Math.cos(T*30),1);limb(-24,0,24,0,"#fff",4);ctx.restore();disc(512,252,3,"#ffcc00")}
  if(bp[2]){fillRR(484,258,56,6,3,"#111");fillRR(496,226,32,34,3,"#111");fillRR(496,248,32,6,0,"#e23b3b")}
  if(bp[10]){ctx.fillStyle="#ffcc00";ctx.beginPath();ctx.moveTo(494,262);ctx.lineTo(494,244);ctx.lineTo(503,254);ctx.lineTo(512,240);ctx.lineTo(521,254);ctx.lineTo(530,244);ctx.lineTo(530,262);ctx.fill();disc(512,252,3,"#e23b3b")}
  ctx.restore()}
 return{
  loseT:2.8,
  get ear(){return{x:150,y:360}},
  target(k){const s=slots[k%4];return{x:s.x,y:s.y}},
  impact(k,p){glow(p.x,p.y,50,"#8ff",.8)},
  win(){P.forEach(p=>{if(!p.att){acts.push(A_.grab(p.k),A_.place(p.k,"slot"))}});acts.push(A_.use())},
  lose(){jit=.9;B.eyeRed=1.2;spark(hand.x,hand.y,30,"#ff4d5e",160,.6,2.5,300)},
  runText(text,cb,minW){const r=interpret(text,minW||0);acts.length=0;ca=null;acts.push(...r.acts);doneCb=()=>cb(r)},
  update(dt){const sp=1+power*.5;jit=Math.max(0,jit-dt);wr.t=Math.max(0,wr.t-dt);B.sayT=Math.max(0,B.sayT-dt);B.eyeRed=Math.max(0,B.eyeRed-dt);
   B.x=lerp(B.x,B.xt,Math.min(1,dt*3));B.y=B.yb+B.yo;
   if(!ca&&acts.length){ca=acts.shift();ca.el=0;ca.s&&ca.s()}
   if(ca){ca.el+=dt*sp;const e=clamp(ca.el/ca.dur,0,1);ca.u&&ca.u(ease(e),e);if(ca.el>=ca.dur){ca.d&&ca.d();ca=null;if(!acts.length&&doneCb){const f=doneCb;doneCb=null;setTimeout(f,450)}}}
   else{const r=restP();hand.x=lerp(hand.x,r.x+Math.sin(T)*8,dt*4);hand.y=lerp(hand.y,r.y+Math.sin(T*1.3)*5,dt*4);B.yo=lerp(B.yo,0,dt*8)}},
  draw(l){
   if(l===0){sky([[0,"#16303d"],[1,"#0b1620"]]);gearShape(120,100,90,14,T*.2,"#1d3646","#2e5266");gearShape(250,60,52,10,-T*.4,"#1d3646","#2e5266");gearShape(660,110,80,12,T*.15,"#1d3646","#2e5266");gearShape(560,40,40,8,-T*.5,"#1d3646","#2e5266");
    const lx=400+Math.sin(T*1.2)*14;limb(400,-10,lx,70,"#444",2);disc(lx,76,9,"#ffe28a");glow(lx,76,110,"#ffcf6b",.55)}
   if(l===1){ctx.fillStyle="#12222d";ctx.fillRect(0,140,160,10);ctx.fillRect(0,210,160,10);for(let i=0;i<4;i++){fillRR(10+i*36,108,28,32,3,["#2b4a60","#4a3a2a","#2a4a3a","#4a2a3a"][i]);fillRR(14+i*36,178,24,32,3,["#4a3a2a","#2b4a60","#4a2a3a","#2a4a3a"][i])}
    limb(0,26,W,26,"#2a3d4d",14);if(parts.length<400&&Math.random()<.05)parts.push({x:rnd(0,W),y:36,vx:rnd(-6,6),vy:-rnd(20,40),l:1.5,m:1.5,s:5,c:"rgba(220,230,240,.5)",g:-10});
    ctx.fillStyle="#1a2c38";ctx.fillRect(-30,428,W+60,80);ctx.setLineDash([16,16]);ctx.lineDashOffset=-T*30;ctx.strokeStyle="#ffcc00";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,440);ctx.lineTo(W,440);ctx.stroke();ctx.setLineDash([])}
   if(l===2){
    fillRR(540,402,230,14,3,"#3d4a57");fillRR(550,416,12,40,2,"#2b343d");fillRR(748,416,12,40,2,"#2b343d");
    fillRR(300,290,150,100,10,on?"#3a5f86":"#37506b");ctx.strokeStyle="#6a8bab";ctx.lineWidth=3;ctx.stroke();
    fillRR(318,300,60,30,4,"#0b1620");for(let i=0;i<4;i++)disc(332+i*14,315,4,on?"#3dff9a":(P[i].att?"#27e1ff":"#555"));
    fillRR(380,298,56,14,3,"#223");limb(375,290,375,262,"#8a9bb0",4);disc(375,258,5,on?"#3dff9a":"#ff4d5e");
    if(!sand)slots.forEach((s,i)=>{if(!P[i].att){ctx.setLineDash([4,4]);ctx.strokeStyle="rgba(39,225,255,.8)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.x,s.y,15,0,TAU);ctx.stroke();ctx.setLineDash([])}});
    if(on){for(let i=0;i<4;i++){ctx.strokeStyle=`rgba(${150+i*25},120,255,${.8-i*.15})`;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(375,200,50-i*8,60-i*10,T*(2+i),0,TAU*.75);ctx.stroke()}glow(375,200,90,"#b98cff",.5+.2*Math.sin(T*6))}
    if(wr.t>0&&slots[wr.k]){const s=slots[wr.k];ctx.save();ctx.translate(s.x+14,s.y-20);ctx.rotate(Math.sin(wr.t*30)*.6);limb(0,0,0,-34,"#c9d3e3",6);ctx.beginPath();ctx.arc(0,-36,8,0,TAU);ctx.strokeStyle="#c9d3e3";ctx.lineWidth=5;ctx.stroke();ctx.restore()}
    P.forEach(p=>{if(p.att)drawPart(p,slots[p.k].x,slots[p.k].y);else if(holding!==p.k&&!p.head)drawPart(p,p.x,p.y+Math.sin(T*2+p.k)*1.5)});
    drawBolt();
    if(Math.abs(B.rot)<.3){const h2=jit>0?{x:hand.x+Math.sin(T*70)*5,y:hand.y+Math.cos(T*60)*5}:hand,ik=IK(h2.x,h2.y),b=base();
     limb(b.x,b.y+B.yo,ik.ex,ik.ey+B.yo,"#a9bbcf",13);limb(ik.ex,ik.ey+B.yo,ik.hx,ik.hy+B.yo,"#a9bbcf",11);disc(b.x,b.y+B.yo,9,"#52606f");disc(ik.ex,ik.ey+B.yo,8,"#52606f");
     limb(ik.hx,ik.hy+B.yo,ik.hx-9,ik.hy-8+B.yo,"#52606f",5);limb(ik.hx,ik.hy+B.yo,ik.hx+9,ik.hy-8+B.yo,"#52606f",5)}
    P.forEach(p=>{if(holding===p.k)drawPart(p,hand.x,hand.y+B.yo);else if(p.head){const hp=headP();drawPart(p,hp.x+Math.sin(T*3)*2,hp.y-22+B.yo,Math.sin(T*3)*.15)}});
    if(B.sayT>0){const hp=headP(),t=B.say;ctx.font="bold 14px 'Segoe UI',sans-serif";const w=ctx.measureText(t).width+22,bx=clamp(hp.x-w/2,8,W-w-8),by=hp.y-84+B.yo,err=t.startsWith("ERROR");ctx.globalAlpha=Math.min(1,B.sayT*3);fillRR(bx,by,w,28,12,err?"rgba(60,10,16,.95)":"rgba(255,255,255,.96)");ctx.fillStyle=err?"#ff6b7a":"#12233f";ctx.fillText(t,bx+11,by+19);ctx.globalAlpha=1}
    explorer(130,424,1.05,{})}},
  clicks(){return[{x:512+B.x,y:330+B.y,r:55,text:sand?"Robot BOLT: Tell me what to do! Try: BOLT, dance on the table!":"Robot BOLT: Tell me what to do! Say it in the right order!"},...P.filter(p=>!p.att&&!p.head).map(p=>({x:p.x,y:p.y,r:24,text:["A wheel! Lift the wheel!","A metal plate. Put it on!","A gear. Use it!","A key. Turn the key!"][p.k]}))]}
 }};

/* U3 — CAMP */
SC[2]=m=>{
 const tc=m,chars=[{x:250,k:0,col:"#d9534f",hair:"#4a3320",txt:"He is collecting dinosaur fossils!"},{x:400,k:1,col:"#5b8def",hair:"#222",long:1,txt:"She enjoys playing video games!"},{x:550,k:2,col:"#3aa86b",hair:"#8a5a20",txt:"He takes photos of bugs!"},{x:690,k:3,col:"#b06ad8",hair:"#6b2a1a",long:1,txt:"She is reading a comic book!"}];
 const crate={x:78,y:420};let fl=null,jumpT=-1,delivered=false,glowT=0,shakeC=-1,tick=0;
 const fires=[];
 const draw=(c,i)=>{const miss=!delivered&&i===tc&&m<2;
  kid(c.x,415,{col:c.col,hair:c.hair,long:c.long,ph:i*1.3,jump:(i===tc&&jumpT>=0?Math.abs(Math.sin(jumpT*8))*28*Math.max(0,1-jumpT/1.6):0)+(i===(tc+1)%4&&shakeC>=0?0:0),look:i===(tc+1)%4&&shakeC>=0?Math.sin(T*20)*2:0,sad:miss,
   draw:(t,b,hy)=>{
    if(c.k===0){limb(-15,-56+b,-24,-44+b,c.col,6);limb(15,-56+b,27,-50+b+Math.sin(t*3)*3,c.col,6);if(!miss)bone(30,-56+b+Math.sin(t*3)*3,-.5+Math.sin(t*2)*.1)}
    if(c.k===1){limb(-15,-56+b,-6,-42+b,c.col,6);limb(15,-56+b,6,-42+b,c.col,6);if(!miss)controller(0,-40+b+Math.sin(t*6)*1,Math.sin(t*5)*.05)}
    if(c.k===2){limb(-15,-56+b,-26,-44+b,c.col,6);disc(-28,-40+b,7,"rgba(200,240,255,.6)");disc(-28,-40+b,2.5,"#3a3");limb(15,-56+b,10,-72+b,c.col,6);fillRR(2,-84+b,20,12,3,"#222");disc(12,-78+b,4,"#79b");if((t%3)<.1){glow(12,-78+b,40,"#fff",1)}}
    if(c.k===3){limb(-15,-56+b,-8,-48+b,c.col,6);limb(15,-56+b,8,-48+b,c.col,6);fillRR(-14,-72+b,28,28,2,"#ffcc00");fillRR(-12,-70+b,24,24,1,"#ff5a5a");ctx.fillStyle="#fff";ctx.fillRect(-8,-66+b,16,5)}
    if(i===tc&&delivered&&m===2){ctx.save();ctx.translate(0,-104+Math.sin(T*3)*3);ctx.rotate(-.1);fillRR(-18,-9,36,18,3,"#ffcc00");ctx.fillStyle="#222";ctx.font="bold 9px sans-serif";ctx.fillText("TEAM",-12,3);ctx.restore()}
    if(miss){ctx.fillStyle="#fff";ctx.font="bold 18px sans-serif";ctx.fillText("?",-5,hy-24+Math.sin(T*4)*3)}
    if(i===tc&&glowT>0){glow(0,-50,60,"#ffe36b",Math.min(1,glowT));ctx.fillStyle="#ffcc00";ctx.beginPath();ctx.moveTo(-8,-108+Math.sin(T*8)*4);ctx.lineTo(8,-108+Math.sin(T*8)*4);ctx.lineTo(0,-96+Math.sin(T*8)*4);ctx.fill()}}})};
 const itemDraw=(x,y,r)=>{if(m===0)bone(x,y,r,1.3);else if(m===1)controller(x,y,r);else{ctx.save();ctx.translate(x,y);ctx.rotate(r);fillRR(-18,-9,36,18,3,"#ffcc00");ctx.fillStyle="#222";ctx.font="bold 9px sans-serif";ctx.fillText("TEAM",-12,3);ctx.restore()}glow(x,y,26,"#fff3a0",.6)};
 return{
  loseT:2.9,
  get ear(){return{x:128,y:360}},
  target(k){const c=chars[tc];return{x:c.x,y:350}},
  impact(k,p){glowT=1.2;ring(p.x,p.y,"#ffe36b")},
  win(){fl={t:0,tgt:tc,wrong:false};},
  lose(){fl={t:0,tgt:(tc+1)%4,wrong:true}},
  update(dt){glowT=Math.max(0,glowT-dt*.5);
   if(fl){fl.t+=dt/(fl.wrong?2.6:1.3);const c=chars[fl.tgt];
    if(!fl.wrong&&fl.t>=1){fl=null;delivered=true;jumpT=0;spark(c.x,360,50,"#ffe36b",220,.9,3,300);sfx("pop");sfx("success")}
    else if(fl&&fl.wrong&&fl.t>=1&&!fl.hit){fl.hit=true;shakeC=0;sfx("fail");spark(c.x,360,16,"#ff4d5e",120,.5,2)}
    else if(fl&&fl.wrong&&fl.t>=2){fl=null;shakeC=-1}}
   if(jumpT>=0)jumpT+=dt;if(shakeC>=0)shakeC+=dt;
   if(Math.random()<.4)fires.push({x:rnd(-8,8),y:0,l:.8,m:.8})},
  draw(l){
   if(l===0){sky([[0,"#ff9a5a"],[.45,"#ffcf8a"],[1,"#7aa7d9"]]);disc(620,150,50,"#fff2b0");glow(620,150,120,"#ffd88a",.7);
    [[.02,"#7a6aa8",300,70],[.05,"#5a4a88",340,55]].forEach(([sp,c,b,a],j)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-30,H);for(let x=-30;x<=W+30;x+=10){const o=x+T*sp*80;ctx.lineTo(x,b-Math.abs(Math.sin(o*.011+j))*a-Math.sin(o*.03)*8)}ctx.lineTo(W+30,H);ctx.fill()});
    [100,300,520].forEach((x,i)=>{const cx=((x+T*6*(i+1))%(W+200))-100;ctx.fillStyle="rgba(255,255,255,.7)";ctx.beginPath();ctx.ellipse(cx,70+i*25,50,14,0,0,TAU);ctx.ellipse(cx+25,62+i*25,30,14,0,0,TAU);ctx.fill()})}
   if(l===1){ctx.fillStyle="#3c6b3a";ctx.fillRect(-30,380,W+60,130);
    for(let i=0;i<6;i++){const x=40+i*150;ctx.fillStyle="#244f2c";ctx.beginPath();ctx.moveTo(x,260);ctx.lineTo(x-34,370);ctx.lineTo(x+34,370);ctx.fill();ctx.beginPath();ctx.moveTo(x,220);ctx.lineTo(x-26,300);ctx.lineTo(x+26,300);ctx.fill();fillRR(x-4,370,8,16,1,"#4a3320")}
    [[330,"#e86a5a"],[650,"#5a9be8"]].forEach(([x,c])=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,300);ctx.lineTo(x-70,386);ctx.lineTo(x+70,386);ctx.fill();ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.moveTo(x,330);ctx.lineTo(x-20,386);ctx.lineTo(x+20,386);ctx.fill()})}
   if(l===2){fillRR(crate.x-42,crate.y-34,84,44,4,"#8a6a3a");ctx.strokeStyle="#5d4524";ctx.lineWidth=3;ctx.strokeRect(crate.x-42,crate.y-34,84,44);ctx.fillStyle="#fff";ctx.font="bold 10px sans-serif";ctx.fillText("LOST & FOUND",crate.x-36,crate.y-12);
    if(!fl&&!delivered){itemDraw(crate.x,crate.y-42+Math.sin(T*3)*3,Math.sin(T)*.2)}
    // campfire
    ctx.save();ctx.translate(400,452);limb(-16,4,16,-4,"#4a3320",6);limb(-16,-4,16,4,"#4a3320",6);glow(0,-10,70,"#ff8a2a",.6);for(let i=fires.length-1;i>=0;i--){const f=fires[i];f.l-=.016;f.y-=1.8;f.x+=Math.sin(f.y*.2)*.3;if(f.l<=0){fires.splice(i,1);continue}ctx.fillStyle=`rgba(255,${120+f.l*130|0},30,${f.l})`;ctx.beginPath();ctx.arc(f.x,f.y,8*f.l/f.m+2,0,TAU);ctx.fill()}ctx.restore();
    chars.forEach((c,i)=>draw(c,i));explorer(128,418,1.05);
    if(fl){const c=chars[fl.tgt];let t=fl.t,x,y;if(fl.wrong){const u=t<1?t:2-t;x=lerp(crate.x,c.x-10,u);y=lerp(crate.y-42,360,u)-Math.sin(u*Math.PI)*170}else{x=lerp(crate.x,c.x+22,t);y=lerp(crate.y-42,372,t)-Math.sin(t*Math.PI)*180}itemDraw(x,y,t*14);parts.push({x,y,vx:rnd(-20,20),vy:rnd(-20,20),l:.4,m:.4,s:4,c:"#ffe36b",g:0})}}
   if(l===3){for(let i=0;i<14;i++){const x=(i*61+Math.sin(T*.5+i)*30)%W,y=330+Math.sin(T*.8+i*2)*60;glow(x,y,10,"#e8ff7a",.5+.5*Math.sin(T*3+i))}
    ctx.strokeStyle="#2f5a2c";ctx.lineWidth=3;for(let i=0;i<60;i++){const x=i*14,h=18+(i*7%14);ctx.beginPath();ctx.moveTo(x,H+4);ctx.quadraticCurveTo(x+Math.sin(T*2+i)*5,H-h/2,x+Math.sin(T*2+i)*9,H-h);ctx.stroke()}}},
  clicks(){return chars.map(c=>({x:c.x,y:370,r:46,text:c.txt}))}
 }};

/* U4 — PHYSICS PARK (real gravity & velocity) */
SC[3]=m=>{
 const hy=x=>x<120?140:x<400?140+(x-120)*.8:x<480?364:x>=650?364:900;
 const sk={x:95,y:140,vx:0,vy:0,air:false,rot:0,mode:"wait",boost:0,wob:0,t:0};
 const slope=Math.atan(.8);
 return{
  loseT:2.9,
  get ear(){return{x:sk.x,y:sk.y-58}},
  target(){return{x:sk.x+10,y:sk.y-14}},
  impact(k,p){sk.boost++;spark(p.x,p.y,26,"#ffb347",170,.6,3);glow(p.x,p.y,50,"#ff9a1c",.8)},
  win(pw){sk.mode="go";sk.vx=320+sk.boost*20+(pw||0)*40;sk.t=0;sfx("whoosh")},
  lose(){sk.mode="wobble";sk.vx=40;sk.wob=1.6;sk.t=0},
  update(dt){
   if(sk.mode==="wait"){sk.rot=lerp(sk.rot,0,dt*6);sk.y=140;if(sk.boost||state==="listen")parts.push({x:sk.x-34,y:sk.y-4,vx:rnd(-80,-40),vy:rnd(-10,10),l:.35,m:.35,s:3+sk.boost+power*5,c:"#ff9a1c",g:0})}
   else{
    sk.wob=Math.max(0,sk.wob-dt*.5);
    if(!sk.air){
     const onRamp=sk.x>=120&&sk.x<400,w=sk.mode==="wobble";
     const ax=onRamp?(w?60:170):(w?-220:(sk.x>=650?-120:-40));
     sk.vx=Math.max(w?15:0,sk.vx+ax*dt);if(w)sk.vx=Math.min(sk.vx,140);
     sk.x+=sk.vx*dt;if(w)sk.x=Math.min(sk.x,462);
     if(sk.x>=480&&sk.x<650&&!w){sk.air=true;sk.vy=-200;sk.y=364;sfx("whoosh")}
     else{sk.y=hy(sk.x);if(sk.y>800){sk.y=364}}
     if(sk.x>760){sk.x=760;sk.vx=0}
    }else{
     sk.vy+=900*dt;sk.y+=sk.vy*dt;sk.x+=sk.vx*dt;
     if(sk.x>=650&&sk.y>=364){sk.air=false;sk.y=364;spark(sk.x,364,40,"#ffd34d",200,.8,3);spark(sk.x,364,20,"#fff",120,.5,2);shake+=8;hold=.06;sfx("clunk");sk.vx*=.92}
     if(sk.y>H+80){sk.mode="wait";sk.x=95;sk.y=140;sk.air=false}
    }
    const tr=sk.air?clamp(sk.vy/500,-.5,.6):(sk.x>=120&&sk.x<400?slope:0);
    sk.rot=lerp(sk.rot,tr,dt*10)+(sk.mode==="wobble"?Math.sin(T*14)*.3*Math.min(1,sk.wob)*dt*20:0);
    if(sk.mode==="go"&&sk.boost>=0){for(let i=0;i<3;i++)parts.push({x:sk.x-34*Math.cos(sk.rot),y:sk.y-4-34*Math.sin(sk.rot),vx:rnd(-160,-60),vy:rnd(-30,30),l:.5,m:.5,s:rnd(3,7),c:["#ff9a1c","#ffd34d","#ff4d2a"][i],g:-30})}
   }},
  draw(l){
   if(l===0){sky([[0,"#5ec6ff"],[.6,"#bfe9ff"],[1,"#fff1c9"]]);disc(90,80,36,"#fff7b0");glow(90,80,100,"#fff2a0",.6);
    [60,260,480,660].forEach((x,i)=>{const cx=((x+T*(8+i*3))%(W+240))-120;ctx.fillStyle="rgba(255,255,255,.9)";ctx.beginPath();ctx.ellipse(cx,70+i*22,54,16,0,0,TAU);ctx.ellipse(cx+28,60+i*22,34,16,0,0,TAU);ctx.fill()})}
   if(l===1){[[.03,"#b79a7a",380,100],[.07,"#9c7a58",420,80]].forEach(([sp,c,b,a],j)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-30,H+30);for(let x=-30;x<=W+30;x+=10){const o=x+T*sp*30;ctx.lineTo(x,b-Math.abs(Math.sin(o*.008+j*3))*a)}ctx.lineTo(W+30,H+30);ctx.fill()});
    ctx.fillStyle=lg(0,380,0,H,[[0,"#3a2a2a"],[1,"#120a14"]]);ctx.fillRect(480,364,170,H);
    for(let i=0;i<10;i++){const y=420+(i*17)%80;glow(560+Math.sin(T*2+i)*50,y,40,"#ff6a1c",.12)}
    if(m===0){const ay=((T%2.6)/2.6);const yy=-20+ay*ay*380;disc(300,yy,10,"#e23b3b");limb(300,yy-10,302,yy-16,"#3a8a3a",3);ctx.fillStyle="rgba(255,255,255,.7)";ctx.font="bold 14px sans-serif";ctx.fillText("gravity ↓ pulls toward the ground",230,40)}}
   if(l===2){
    const surf=()=>{ctx.beginPath();ctx.moveTo(-30,140);ctx.lineTo(120,140);ctx.lineTo(400,364);ctx.lineTo(480,364);ctx.lineTo(480,H+30);ctx.lineTo(-30,H+30);ctx.closePath()};
    surf();ctx.fillStyle=lg(0,140,0,H,[[0,"#8a6a48"],[1,"#4a3320"]]);ctx.fill();ctx.strokeStyle="#33333f";ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(-30,140);ctx.lineTo(120,140);ctx.lineTo(400,364);ctx.lineTo(480,364);ctx.stroke();
    ctx.strokeStyle="#ffcc00";ctx.lineWidth=2;ctx.setLineDash([10,10]);ctx.beginPath();ctx.moveTo(120,134);ctx.lineTo(400,358);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=lg(0,364,0,H,[[0,"#8a6a48"],[1,"#4a3320"]]);ctx.fillRect(650,364,W,H);ctx.strokeStyle="#33333f";ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(650,364);ctx.lineTo(W+30,364);ctx.stroke();
    for(const x of[470,650]){ctx.fillStyle="#ffcc00";for(let i=0;i<4;i++)ctx.fillRect(x-4,330+i*8,8,4)}
    fillRR(700,310,8,54,2,"#555");fillRR(690,300,50,24,4,"#3dff9a");ctx.fillStyle="#012";ctx.font="bold 12px sans-serif";ctx.fillText("GOAL",698,317);
    ctx.save();ctx.translate(sk.x,sk.y);ctx.rotate(sk.rot);
    fillRR(-32,-9,64,8,4,"#27e1ff");disc(-20,2,6,"#222");disc(20,2,6,"#222");fillRR(-42,-14,14,12,3,"#555");
    explorer(0,-8,.85,{jet:true,flame:sk.mode==="go"?1.1:sk.boost*.25,listen:state==="listen",happy:state==="win"&&sk.vx<30,jump:0});
    ctx.restore()}
   if(l===3){const v=Math.abs(sk.vx);if(v>200){ctx.strokeStyle="rgba(255,255,255,.4)";ctx.lineWidth=2;for(let i=0;i<16;i++){const y=(i*37+T*400)%H,x=(i*91)%W;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-v*.12,y)}ctx.stroke()}
    ctx.fillStyle="#2f5a2c";ctx.fillRect(-30,H-10,W+60,20)}},
  clicks(){return[{x:sk.x,y:sk.y-40,r:50,text:"Gravity is a force which pulls everything toward the ground!"},{x:260,y:260,r:60,text:"The more you push forward, the faster you go!"}]}
 }};

/* U5 — STORM */
SC[4]=m=>{
 let wind=1,strength=1,shield=0,heli=-1,won=false,lt=rnd(2,3.5),bolt=null,flick=0;
 const rain=Array.from({length:170},()=>({x:rnd(0,W),y:rnd(-H,H),v:rnd(420,620),l:rnd(8,16)}));
 const houses=[{x:80,w:60,h:46},{x:170,w:70,h:56},{x:270,w:56,h:40},{x:360,w:66,h:52}];
 const trees=[40,230,320,455,520,760].map((x,i)=>({x,ph:i}));
 const ppl=[0,1,2,3].map(i=>({x:150+i*45,tx:null}));
 const shelter={x:640},tor={x:190},crates=[{x:200,on:false},{x:260,on:false},{x:320,on:false}],pad={x:730,y:392};
 const domeIn=(x,y)=>y<392&&(((x-400)/340)**2+((y-392)/300)**2)<1;
 return{
  get ear(){return{x:92,y:392}},
  target(k){if(m===0)return{x:tor.x,y:320};if(m===1)return{x:crates[k%3].x,y:380,ref:k%3};return{x:200,y:130}},
  impact(k,p){strength*=.82;if(m===1)crates[p.ref].on=true;spark(p.x,p.y,28,"#fff3a0",180,.7,3);ring(p.x,p.y,"#ffe36b",200)},
  win(){won=true;heli=0;sfx("whoosh")},
  lose(){lt=0;flick=1.4;strength=Math.min(1.2,strength+.2)},
  loseT:1.9,
  update(dt){flick=Math.max(0,flick-dt);wind=lerp(wind,won?.2:(flick>0?2.2:1),dt*2);tor.x=190+Math.sin(T*.7)*60;
   if(won){strength*=Math.pow(.5,dt);heli=Math.min(1,heli+dt/3);if(heli>=1)shield=Math.min(1,shield+dt*1.2);ppl.forEach(p=>{p.tx=m===2?pad.x:shelter.x;p.x+=Math.sign(p.tx-p.x)*Math.min(Math.abs(p.tx-p.x),dt*(heli>=.6?70:0))})}
   lt-=dt;if(lt<=0){lt=rnd(3.5,6.5);bolt={x:rnd(80,720),t:.25,pts:[]};let x=bolt.x,y=70;while(y<390){bolt.pts.push([x,y]);x+=rnd(-22,22);y+=rnd(18,34)}bolt.pts.push([x,392]);flash=.7;shake+=10;sfx("thunder")}
   if(bolt){bolt.t-=dt;if(bolt.t<=0)bolt=null}
   rain.forEach(r=>{r.x-=wind*120*dt;r.y+=r.v*dt;if(shield>.5&&domeIn(r.x,r.y)){if(Math.random()<.2)parts.push({x:r.x,y:r.y,vx:rnd(-40,40),vy:rnd(-40,0),l:.3,m:.3,s:2,c:"#8ff",g:100});r.y=-10;r.x=rnd(0,W+100)}else if(r.y>H-30||r.x<-20){r.y=rnd(-60,-10);r.x=rnd(0,W+120)}})},
  draw(l){
   if(l===0){sky([[0,"#12182a"],[.6,"#2e3a58"],[1,"#4a5878"]]);if(flash>.1){ctx.fillStyle=`rgba(255,255,255,${flash*.3})`;ctx.fillRect(-30,-30,W+60,H+60)}
    for(let i=0;i<9;i++){const x=((i*110+T*14*(1+i%3*.3))%(W+240))-120;ctx.fillStyle=`rgba(${30+flash*80|0},${34+flash*80|0},${50+flash*80|0},.9)`;ctx.beginPath();ctx.ellipse(x,50+(i%3)*22,90,34,0,0,TAU);ctx.fill()}
    if(m===2){const cx=200,cy=130,s=strength;ctx.save();ctx.translate(cx,cy);ctx.scale(s,s);disc(0,0,100,"rgba(40,46,64,.85)");for(let a=0;a<5;a++){ctx.strokeStyle="rgba(190,200,220,.55)";ctx.lineWidth=14;ctx.beginPath();for(let i=0;i<45;i++){const ang=i*.15+T*1.5+a*TAU/5,r=18+i*2.2;ctx.lineTo(Math.cos(ang)*r,Math.sin(ang)*r*.9)}ctx.stroke()}disc(0,0,16,"#0a0e18");ctx.restore()}
    if(bolt){ctx.strokeStyle="#fff";ctx.lineWidth=4;ctx.shadowColor="#9cf";ctx.shadowBlur=18;ctx.beginPath();bolt.pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();ctx.shadowBlur=0}}
   if(l===1){ctx.fillStyle="#1c2a2a";ctx.beginPath();ctx.moveTo(-30,H);for(let x=-30;x<=W+30;x+=20)ctx.lineTo(x,350-Math.sin(x*.01+T*.05)*20-Math.sin(x*.03)*10);ctx.lineTo(W+30,H);ctx.fill();
    ctx.fillStyle="#233323";ctx.fillRect(-30,392,W+60,120);
    houses.forEach((h,i)=>{const on=!(flick>0&&Math.sin(T*40+i)>0);fillRR(h.x-h.w/2,392-h.h,h.w,h.h,2,"#3a4256");ctx.fillStyle="#552d2d";ctx.beginPath();ctx.moveTo(h.x-h.w/2-6,392-h.h);ctx.lineTo(h.x,392-h.h-22);ctx.lineTo(h.x+h.w/2+6,392-h.h);ctx.fill();fillRR(h.x-8,392-h.h+14,16,14,2,on?"#ffd96a":"#222");if(on)glow(h.x,392-h.h+20,26,"#ffd96a",.5)});
    fillRR(shelter.x-60,342,120,50,6,"#4a5a70");fillRR(shelter.x-18,356,36,36,4,"#1b2430");ctx.fillStyle="#3dff9a";ctx.font="bold 13px sans-serif";ctx.fillText("SHELTER",shelter.x-30,336);glow(shelter.x,332,40,"#3dff9a",.35);
    trees.forEach(t=>{const lean=wind*(Math.sin(T*3+t.ph)*8+10);ctx.strokeStyle="#4a3320";ctx.lineWidth=6;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(t.x,392);ctx.quadraticCurveTo(t.x+lean*.3,360,t.x+lean,325);ctx.stroke();disc(t.x+lean,315,24,"#2c6a38");disc(t.x+lean-14,326,16,"#2c6a38");disc(t.x+lean+14,326,16,"#2c6a38")})}
   if(l===2){
    if(m===0&&strength>.05){const s=strength;for(let i=0;i<26;i++){const t=i/25,y=392-t*330,w=(8+t*56)*s,x=tor.x+Math.sin(T*5+i*.4)*(8+t*16);ctx.fillStyle=`rgba(${80+i*3},${86+i*3},${100+i*3},.55)`;ctx.beginPath();ctx.ellipse(x,y,w,9,0,0,TAU);ctx.fill()}for(let i=0;i<10;i++){const a=T*4+i,r=(20+i*6)*s;ctx.fillStyle="#6a5a3a";ctx.fillRect(tor.x+Math.cos(a)*r,330-i*20+Math.sin(a)*6,5,5)}}
    if(m===1){crates.forEach((c,i)=>{fillRR(c.x-24,380,48,30,3,i===1?"#e8e8e8":"#8a6a3a");if(i===1){fillRR(c.x-4,386,8,18,1,"#e23b3b");fillRR(c.x-10,392,20,6,1,"#e23b3b")}else if(i===0){fillRR(c.x-18,372,36,8,3,"#222");disc(c.x+18,376,5,"#ffd96a")}else{fillRR(c.x-14,388,28,10,2,"#3aa86b")}if(c.on){glow(c.x,376,50,"#3dff9a",.6);ctx.fillStyle="#3dff9a";ctx.font="bold 16px sans-serif";ctx.fillText("✔",c.x-6,366)}if(i===0&&c.on){ctx.fillStyle="rgba(255,240,150,.25)";ctx.beginPath();ctx.moveTo(c.x+20,376);ctx.lineTo(c.x+120,340);ctx.lineTo(c.x+120,410);ctx.fill()}})}
    ppl.forEach((p,i)=>{if(heli>=1&&Math.abs(p.x-(p.tx||0))<4)return;const b=Math.sin(T*8+i)*1.5;ctx.strokeStyle="#ddd";ctx.lineWidth=2.5;ctx.lineCap="round";disc(p.x,382+b,5,"#e8b98a");limb(p.x,387,p.x,402,"#e86a2a",5);limb(p.x,402,p.x-4,412,"#333",3);limb(p.x,402,p.x+4,412,"#333",3)});
    fillRR(60,408,70,20,3,"#3a4256");explorer(92,410,.95);
    if(heli>=0){const t=ease(heli),hx=lerp(W+90,pad.x,t),hy=lerp(40,pad.y-34,t);ctx.save();ctx.translate(hx,hy);ctx.fillStyle="#c8342e";ctx.beginPath();ctx.ellipse(0,0,44,20,0,0,TAU);ctx.fill();fillRR(40,-6,48,8,3,"#c8342e");fillRR(84,-16,6,22,2,"#c8342e");ctx.fillStyle="rgba(180,230,255,.8)";ctx.beginPath();ctx.ellipse(-16,-4,16,11,0,0,TAU);ctx.fill();limb(-40,22,40,22,"#222",3);limb(-24,18,-24,22,"#222",3);limb(24,18,24,22,"#222",3);limb(0,-20,0,-26,"#222",4);ctx.strokeStyle="rgba(255,255,255,.6)";ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,-27,70*Math.abs(Math.cos(T*40)),3,0,0,TAU);ctx.stroke();ctx.restore();if(heli<1)glow(hx,hy+60,60,"#fff",.1)}
    if(shield>0){ctx.save();ctx.globalAlpha=shield;ctx.beginPath();ctx.ellipse(400,392,340,300,0,Math.PI,TAU);ctx.fillStyle="rgba(39,225,255,.10)";ctx.fill();ctx.strokeStyle="rgba(120,240,255,.8)";ctx.lineWidth=3;ctx.shadowColor="#27e1ff";ctx.shadowBlur=14;ctx.stroke();ctx.shadowBlur=0;ctx.lineWidth=1;ctx.strokeStyle="rgba(120,240,255,.25)";for(let i=1;i<5;i++){ctx.beginPath();ctx.ellipse(400,392,340*i/5,300,0,Math.PI,TAU);ctx.stroke()}ctx.restore()}}
   if(l===3){ctx.strokeStyle="rgba(190,210,255,.5)";ctx.lineWidth=1.3;ctx.beginPath();rain.forEach(r=>{ctx.moveTo(r.x,r.y);ctx.lineTo(r.x+wind*r.l*.35,r.y-r.l)});ctx.stroke()}},
  clicks(){return[{x:shelter.x,y:365,r:60,text:"The shelter! If a tornado happens, go to the shelter."},{x:92,y:380,r:40,text:"Commander Gale: Stay calm! We have a plan."}]}
 }};

/* U6 — CAMOUFLAGE FOREST (scanner / X-ray) */
SC[5]=m=>{
 const cr={x:480,y:335},info=[["LEAF INSECT",.15,"Camouflage: 95%"],["RED-STRIPE SNAKE",.9,"POISONOUS!"],["SHADOW PREDATOR",1,"Hunting speed: 80 km/h"]][m];
 let pulse=0,scan=-1,fail=0,xr=0,won=false;
 const bushes=[[400,350,62],[455,305,56],[530,335,66],[490,375,60],[430,370,50],[565,300,46],[380,315,40]];
 const leaves=Array.from({length:26},()=>({x:rnd(0,W),y:rnd(0,H),v:rnd(20,50),ph:rnd(0,6),c:["#5aa83a","#d8a028","#3a8a3a"][Math.floor(rnd(0,3))]}));
 let X=false;
 const P=(col,fn)=>{ctx.beginPath();fn();if(X){ctx.stroke()}else{ctx.fillStyle=col;ctx.fill()}};
 function creature(){ctx.save();ctx.translate(cr.x,cr.y);
  if(X){ctx.strokeStyle="#27e1ff";ctx.lineWidth=2;ctx.shadowColor="#27e1ff";ctx.shadowBlur=8}
  if(m===0){const w=Math.sin(T*3)*.05;
   P("#6bbf3a",()=>ctx.ellipse(-40,0,10,9,0,0,TAU));P("#7cd044",()=>ctx.ellipse(-16,0,16,11,0,0,TAU));P("#5aa83a",()=>ctx.ellipse(22,0,28,13,0,0,TAU));
   for(let i=0;i<3;i++){ctx.save();ctx.translate(-14+i*12,-8);ctx.rotate(-.6+w);P("#9be86a",()=>ctx.ellipse(0,-10,5,16,0,0,TAU));ctx.restore()}
   ctx.lineWidth=2;ctx.strokeStyle=X?"#27e1ff":"#3a7a2a";for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-18+i*14,8);ctx.lineTo(-24+i*16,22);ctx.lineTo(-18+i*18,28);ctx.stroke()}
   ctx.beginPath();ctx.moveTo(-46,-6);ctx.quadraticCurveTo(-60,-24,-70,-22);ctx.moveTo(-44,-8);ctx.quadraticCurveTo(-52,-30,-62,-34);ctx.stroke();
   if(X){ctx.beginPath();ctx.moveTo(-48,0);ctx.lineTo(50,0);ctx.stroke();for(let i=-40;i<50;i+=12)disc(i,0,2,"#fff")}else{disc(-44,-3,2,"#111")}}
  if(m===1){const pts=[];for(let i=0;i<=24;i++)pts.push([-120+i*10,Math.sin(i*.45+T*2)*14+(i>20?-(i-20)*3:0)]);
   if(X){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.lineWidth=18;ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle="#fff";ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();ctx.strokeStyle="#27e1ff";ctx.lineWidth=1.5;pts.forEach((p,i)=>{if(i%2===0){ctx.beginPath();ctx.moveTo(p[0],p[1]-7);ctx.lineTo(p[0],p[1]+7);ctx.stroke()}})}
   else{ctx.lineCap="round";ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.lineWidth=18;ctx.strokeStyle="#4f8a2f";ctx.stroke();pts.forEach((p,i)=>{if(i%3===1){limb(p[0],p[1]-8,p[0],p[1]+8,"#e23b3b",5)}})}
   const hp=pts[24];P("#4f8a2f",()=>ctx.ellipse(hp[0]+8,hp[1]-3,14,10,-.3,0,TAU));if(!X){disc(hp[0]+11,hp[1]-6,2.5,"#ffd34d");limb(hp[0]+20,hp[1]-3,hp[0]+32,hp[1]-3,"#e23b3b",2)}}
  if(m===2){
   for(const lx of[-40,-20,24,44])P("#2a2e24",()=>{ctx.rect(lx-5,10,10,28)});
   P("#33392b",()=>ctx.ellipse(0,0,62,26,0,0,TAU));P("#33392b",()=>ctx.arc(-70,-10,20,0,TAU));P("#2a2e24",()=>{ctx.moveTo(-82,-26);ctx.lineTo(-76,-42);ctx.lineTo(-68,-26)});P("#2a2e24",()=>{ctx.moveTo(-70,-26);ctx.lineTo(-62,-42);ctx.lineTo(-56,-24)});
   ctx.lineWidth=7;ctx.strokeStyle=X?"#27e1ff":"#33392b";ctx.beginPath();ctx.moveTo(60,-4);ctx.quadraticCurveTo(100,-20+Math.sin(T*2)*10,92,-50);ctx.stroke();ctx.lineWidth=2;
   if(X){for(let i=-4;i<=4;i++){ctx.beginPath();ctx.arc(i*10,0,16,Math.PI*.15,Math.PI*.85);ctx.stroke()}ctx.beginPath();ctx.moveTo(-60,-2);ctx.lineTo(60,-2);ctx.stroke();ctx.beginPath();ctx.arc(-70,-10,10,0,TAU);ctx.stroke()}
   else{glow(-76,-14,14,"#ffd34d",.9);glow(-64,-14,14,"#ffd34d",.9);disc(-76,-14,3,"#ffec80");disc(-64,-14,3,"#ffec80")}}
  ctx.restore();ctx.shadowBlur=0}
 return{
  get ear(){return{x:100,y:380}},
  target(){return{x:cr.x,y:cr.y}},
  impact(k,p){pulse=1;spark(p.x,p.y,28,"#3dff9a",170,.7,3);ring(p.x,p.y,"#3dff9a",220)},
  win(){won=true;scan=0;sfx("whoosh")},
  lose(){fail=1.4;sfx("fail")},
  loseT:1.6,
  update(dt){pulse=Math.max(0,pulse-dt*.8);fail=Math.max(0,fail-dt);if(scan>=0&&scan<1)scan+=dt/1.4;if(scan>=1)xr=Math.min(1,xr+dt*2);leaves.forEach(l=>{l.y+=l.v*dt;l.x+=Math.sin(T+l.ph)*20*dt;if(l.y>H+10){l.y=-10;l.x=rnd(0,W)}})},
  draw(lay){
   if(lay===0){sky([[0,"#2a6a3a"],[.5,"#17472a"],[1,"#0a2416"]]);for(let i=0;i<8;i++){const x=((i*120-T*5)%(W+160)+W+160)%(W+160)-80;fillRR(x-9,60,18,330,3,"#0e3320");disc(x,70,56,"#145a30");disc(x-30,100,40,"#145a30")}glow(250,40,160,"#d8ff9a",.25)}
   if(lay===1){for(let i=0;i<6;i++){const x=((i*170-T*10)%(W+200)+W+200)%(W+200)-100;fillRR(x-14,150,28,300,4,"#1d3b20");disc(x,160,70,"#1f7a38");disc(x+40,190,50,"#238a3e");disc(x-40,200,48,"#1b6a32")}ctx.fillStyle="#1a3c1e";ctx.fillRect(-30,410,W+60,100)}
   if(lay===2){
    const d=Math.hypot(mouse.x-cr.x,mouse.y-cr.y),lens=mouse.x>-900?clamp(1-(d-45)/110,0,1):0,rev=Math.max(lens,pulse,won?1:0);
    ctx.save();ctx.globalAlpha=won?1:.1+.9*rev;
    if(scan<0||xr>=1){X=xr>=1;creature();X=false}
    else{const ly=cr.y-60+scan*120;ctx.save();ctx.beginPath();ctx.rect(cr.x-200,cr.y-140,400,ly-(cr.y-140));ctx.clip();X=true;creature();X=false;ctx.restore();ctx.save();ctx.beginPath();ctx.rect(cr.x-200,ly,400,200);ctx.clip();creature();ctx.restore();ctx.globalAlpha=1;ctx.fillStyle="#3dff9a";ctx.shadowColor="#3dff9a";ctx.shadowBlur=14;ctx.fillRect(cr.x-150,ly-1.5,300,3);ctx.shadowBlur=0}
    ctx.restore();
    bushes.forEach(([x,y,r],i)=>{ctx.save();ctx.globalAlpha=won?.12:1-.62*rev*Math.max(0,1-Math.hypot(mouse.x-x,mouse.y-y)/200)-(pulse*.5);const sw=Math.sin(T*1.5+i)*3;disc(x+sw,y,r,"#1f6a30");disc(x+sw-r*.4,y+r*.2,r*.7,"#2a8a3c");disc(x+sw+r*.4,y-r*.2,r*.6,"#18562a");ctx.restore()});
    if(xr>=1){const px=cr.x+60,py=cr.y-150;fillRR(px,py,200,92,8,"rgba(5,20,40,.85)");ctx.strokeStyle="#27e1ff";ctx.lineWidth=2;ctx.strokeRect(px,py,200,92);ctx.fillStyle="#27e1ff";ctx.font="bold 12px monospace";ctx.fillText("BIO-SCAN COMPLETE",px+10,py+18);ctx.fillStyle="#fff";ctx.font="bold 13px monospace";ctx.fillText(info[0],px+10,py+38);ctx.fillStyle="#8aa";ctx.font="11px monospace";ctx.fillText("DANGER",px+10,py+56);fillRR(px+62,py+48,120,10,3,"#133");fillRR(px+62,py+48,120*info[1],10,3,info[1]>.6?"#ff4d5e":"#3dff9a");ctx.fillStyle="#ffcc00";ctx.font="bold 12px monospace";ctx.fillText(info[2],px+10,py+80)}
    explorer(100,418,1.05,{});
    if(mouse.x>-900){ctx.save();ctx.strokeStyle="#3dff9a";ctx.lineWidth=3;ctx.shadowColor="#3dff9a";ctx.shadowBlur=10;ctx.beginPath();ctx.arc(mouse.x,mouse.y,46,0,TAU);ctx.stroke();ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(mouse.x-56,mouse.y);ctx.lineTo(mouse.x+56,mouse.y);ctx.moveTo(mouse.x,mouse.y-56);ctx.lineTo(mouse.x,mouse.y+56);ctx.stroke();ctx.fillStyle="rgba(61,255,154,.08)";ctx.beginPath();ctx.arc(mouse.x,mouse.y,46,0,TAU);ctx.fill();ctx.restore()}
    if(fail>0){ctx.fillStyle=`rgba(255,40,60,${Math.min(.35,fail*.3)})`;ctx.fillRect(-30,-30,W+60,H+60);for(let i=0;i<8;i++){ctx.fillStyle="rgba(255,255,255,.3)";ctx.fillRect(rnd(0,W),rnd(0,H),rnd(40,200),2)}ctx.fillStyle="#fff";ctx.font="bold 22px monospace";ctx.fillText("SCAN FAILED",320,60)}}
   if(lay===3){leaves.forEach(l=>{ctx.save();ctx.translate(l.x,l.y);ctx.rotate(T+l.ph);ctx.fillStyle=l.c;ctx.beginPath();ctx.ellipse(0,0,9,4,0,0,TAU);ctx.fill();ctx.restore()});ctx.strokeStyle="#1f5a2a";ctx.lineWidth=4;for(let i=0;i<7;i++){const x=i*130+20;ctx.beginPath();ctx.moveTo(x,-5);ctx.quadraticCurveTo(x+Math.sin(T+i)*10,60,x+Math.sin(T*.8+i)*14,110);ctx.stroke()}}},
  clicks(){return[{x:cr.x,y:cr.y,r:60,text:["Something is hiding on a leaf… as green as a leaf!","A snake with red stripes… is it poisonous?","Eyes in the dark! A predator… we must hide!"][m]}]}
 }};

/* U7 — MUSIC STAGE */
SC[6]=m=>{
 const mus=[{x:230,y:398,k:"gt",col:"#ff4d5e",hair:"#222",name:"VOCAL"},{x:340,y:398,k:"sg",col:"#ffcc00",hair:"#8a5a20",name:"GUITAR"},{x:470,y:372,k:"dr",col:"#27e1ff",hair:"#4a2a1a",name:"DRUMS"},{x:590,y:398,k:"sx",col:"#3dff9a",hair:"#111",name:"BAND"}];
 const score=[3,3,3,3],solo=[0,0,0,0];let dim=0,won=false,lastB=0;
 mus[0].k="sg";mus[1].k="vo";
 const beat=()=>(T*2)%1,pulse=()=>Math.pow(1-beat(),3);
 function guitar(x,y,r){ctx.save();ctx.translate(x,y);ctx.rotate(r);fillRR(-8,-14,34,28,12,"#c8342e");fillRR(24,-3,44,6,2,"#6b4423");disc(8,0,4,"#222");ctx.restore()}
 return{
  loseT:1.8,
  get ear(){return{x:110,y:440}},
  target(k){const c=mus[k%4];return{x:c.x,y:c.y-60,ref:k%4}},
  impact(k,p){const i=p.ref;solo[i]=1;score[i]=Math.min(10,score[i]+2);spark(p.x,p.y,34,"#ffcc00",200,.8,3);ring(p.x,p.y,"#ffcc00");shake+=3},
  win(){won=true;for(let i=0;i<4;i++)score[i]=10;sfx("whoosh")},
  lose(){dim=1.5},
  update(dt){dim=Math.max(0,dim-dt);for(let i=0;i<4;i++)solo[i]=Math.max(0,solo[i]-dt*.7);
   if(won){const b=Math.floor(T*2);if(b!==lastB){lastB=b;sfx("beat")}}},
  draw(l){
   const dm=dim>0?.15:1,pl=pulse();
   if(l===0){sky([[0,"#0a0618"],[1,"#2a0a3a"]]);
    const cols=["#ff2d95","#27e1ff","#ffe600","#3dff9a"];ctx.save();ctx.globalCompositeOperation="lighter";
    for(let i=0;i<8;i++){const ox=60+i*98,a=Math.sin(T*(1.2+i*.15)+i)*.7;ctx.strokeStyle=cols[i%4];ctx.globalAlpha=(won?.9:.5)*dm;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ox,-5);ctx.lineTo(ox+Math.sin(a)*420,H);ctx.stroke();ctx.globalAlpha=.08*dm;ctx.lineWidth=26;ctx.stroke()}ctx.restore();
    if(won&&Math.sin(T*16)>.7){ctx.fillStyle="rgba(255,255,255,.15)";ctx.fillRect(-30,-30,W+60,H+60)}}
   if(l===1){
    for(const sx of[60,740]){fillRR(sx-36,320,72,150,6,"#15131c");for(const sy of[354,418]){disc(sx,sy,26*(1+pl*.14*dm),"#222");disc(sx,sy,14*(1+pl*.2*dm),"#444");disc(sx,sy,5,"#666")}}
    fillRR(150,408,500,26,4,"#2a2434");ctx.fillStyle="#3a3046";ctx.fillRect(150,408,500,5);for(let i=0;i<10;i++)disc(170+i*48,421,3,["#ff2d95","#27e1ff","#ffe600"][i%3]);
    fillRR(420,376,110,34,4,"#2a2434")}
   if(l===2){
    mus.forEach((c,i)=>{const s=solo[i],bounce=dm>.5?pl*4:0;
     if(c.k==="dr"){ctx.save();ctx.translate(c.x,c.y);for(const[dx,dy,r]of[[-34,0,18],[34,0,18],[0,8,22]]){disc(dx,dy+bounce*.3,r,"#c8342e");disc(dx,dy+bounce*.3,r-4,"#eee")}disc(-52,-24,16,"#e0a21a");disc(52,-24,16,"#e0a21a");ctx.restore()}
     kid(c.x,c.y,{col:c.col,hair:c.hair,ph:i*.9,jump:s*14+bounce*(c.k==="dr"?0:1),draw:(t,b,hy)=>{
      const bt=dm>.5?Math.sin(T*Math.PI*4+i):0;
      if(c.k==="sg"){limb(-15,-56+b,-20,-44+b,c.col,6);limb(15,-56+b,6+bt*8,-44+b,c.col,6);ctx.save();ctx.translate(0,-38+b);guitar(0,0,-.35);ctx.restore()}
      if(c.k==="vo"){limb(-15,-56+b,-34,-72+b,c.col,6);limb(15,-56+b,10,-76+b,c.col,6);fillRR(4,-90+b,6,12,2,"#222");disc(7,-92+b,4,"#aaa");fillRR(-4,-26,0,0,0,"#000")}
      if(c.k==="dr"){limb(-15,-56+b,-30+bt*14,-40+b-Math.abs(bt)*10,c.col,6);limb(15,-56+b,30-bt*14,-40+b-Math.abs(bt)*10,c.col,6);limb(-30+bt*14,-40+b,-30+bt*14,-52+b,"#d9b44a",3);limb(30-bt*14,-40+b,30-bt*14,-52+b,"#d9b44a",3)}
      if(c.k==="sx"){limb(-15,-56+b,-6,-48+b,c.col,6);limb(15,-56+b,8,-46+b,c.col,6);ctx.strokeStyle="#e0a21a";ctx.lineWidth=7;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(10,-76+b);ctx.quadraticCurveTo(24,-50+b,18,-30+b);ctx.stroke();disc(18,-28+b,9,"#e0a21a");if(dm>.5){ctx.fillStyle="#ffe36b";ctx.font="14px sans-serif";ctx.fillText("♪",24+Math.sin(T*3)*3,-90-((T*30)%30))}}
      if(s>0)glow(0,-50,70,"#ffcc00",s)}})});
    // judges board
    fillRR(240,14,320,62,8,"rgba(5,10,30,.8)");ctx.strokeStyle="#27e1ff";ctx.lineWidth=2;ctx.strokeRect(240,14,320,62);
    ctx.font="bold 10px monospace";mus.forEach((c,i)=>{const bx=254+i*76;ctx.fillStyle="#8aa";ctx.fillText(c.name,bx,28);fillRR(bx,34,64,12,3,"#133");fillRR(bx,34,64*score[i]/10,12,3,score[i]>=10?"#3dff9a":"#27e1ff");ctx.fillStyle="#fff";ctx.fillText(score[i]*10+"",bx+22,64)});
    explorer(110,462,1,{})}
   if(l===3){for(let i=0;i<22;i++){const x=i*38+10,by=Math.sin(T*4+i)*5*dm;disc(x,498+by,20,"#06040e");if(i%3===0){limb(x,490+by,x+Math.sin(T*5+i)*8,468+by,"#06040e",5);if(won)glow(x+Math.sin(T*5+i)*8,468+by,14,["#27e1ff","#ff2d95","#3dff9a"][i%3],.9)}}}},
  clicks(){return[{x:340,y:350,r:42,text:"The lead singer! Have you ever sung rock?"},{x:230,y:350,r:42,text:"The guitarist plays faster and faster!"},{x:470,y:320,r:50,text:"The drummer keeps the beat!"},{x:590,y:350,r:42,text:"Saxophone, jazz! Have you ever played one?"}]}
 }};

/* U8 — SPACE */
SC[7]=m=>{
 const stars=[0,1,2].map(l=>Array.from({length:[60,40,22][l]},()=>({x:rnd(0,W),y:rnd(0,H),s:[1,1.8,2.8][l],v:[.2,.5,1][l]})));
 const pl=[{a:150,b:55,w:.55,r:14,c:"#ff8a55",ph:0,ping:0},{a:225,b:90,w:.34,r:21,c:"#5aa9ff",ph:2,ping:0},{a:295,b:125,w:.2,r:12,c:"#c9a0ff",ph:4,ping:0}];
 const sun={x:600,y:250};let ship={x:170,y:260},warp=0,won=false,revealed=false,comet=null,cT=3,radT=0,rads=[];
 const pp=p=>({x:sun.x+Math.cos(T*p.w+p.ph)*p.a,y:sun.y+Math.sin(T*p.w+p.ph)*p.b});
 return{
  get ear(){return{x:ship.x+30,y:ship.y+Math.sin(T*1.5)*6}},
  target(k){const p=pp(pl[k%3]);return{x:p.x,y:p.y,ref:k%3}},
  impact(k,p){pl[p.ref].ping=1;spark(p.x,p.y,28,"#8ff",170,.8,3);ring(p.x,p.y,"#27e1ff",150)},
  win(pw){won=true;warp=1;flash=.7;sfx("whoosh");shake+=8},
  lose(){shake+=4},
  loseT:1.3,
  update(dt){const spd=40+power*300+(warp>0?1800*warp:0);
   stars.forEach((layer,li)=>layer.forEach(s=>{s.x-=spd*s.v*dt;if(s.x<-80){s.x=W+rnd(0,40);s.y=rnd(0,H)}}));
   if(won){warp=Math.max(0,warp-dt/2.4);if(warp<=0&&!revealed){revealed=true;flash=.4}}
   pl.forEach(p=>p.ping=Math.max(0,p.ping-dt*.7));
   if(state==="listen"){radT-=dt;if(radT<=0){radT=.7;rads.push({r:10})}}
   rads.forEach(r=>r.r+=dt*(200+power*200));rads=rads.filter(r=>r.r<520);
   cT-=dt;if(cT<=0&&!comet){comet={x:W+40,y:rnd(40,160)};cT=12}if(comet){comet.x-=dt*180;comet.y+=dt*40;if(comet.x<-120)comet=null}},
  draw(l){
   if(l===0){sky([[0,"#05030f"],[1,"#120a2a"]]);glow(300,120,260,"#3a1a6a",.35);glow(650,380,260,"#0a3a6a",.3);
    stars[0].forEach(s=>{ctx.fillStyle="rgba(255,255,255,.6)";ctx.fillRect(s.x,s.y,s.s*(1+warp*(8)),s.s)})}
   if(l===1){stars[1].forEach(s=>{ctx.fillStyle="#cfe";ctx.fillRect(s.x,s.y,s.s*(1+warp*14),s.s)});
    disc(sun.x,sun.y,38,"#ffcf5a");glow(sun.x,sun.y,130,"#ff9a2a",.6);
    pl.forEach(p=>{ctx.strokeStyle="rgba(150,200,255,.2)";ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(sun.x,sun.y,p.a,p.b,0,0,TAU);ctx.stroke()});
    pl.forEach((p,i)=>{const q=pp(p);disc(q.x,q.y,p.r,p.c);ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.arc(q.x,q.y,p.r,-1.2,1.9);ctx.lineTo(q.x,q.y);ctx.fill();if(i===1){ctx.strokeStyle="rgba(255,230,180,.6)";ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(q.x,q.y,p.r*1.7,p.r*.4,-.3,0,TAU);ctx.stroke()}
     if(p.ping>0){ctx.strokeStyle=`rgba(39,225,255,${p.ping})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(q.x,q.y,p.r+(1-p.ping)*50,0,TAU);ctx.stroke();glow(q.x,q.y,p.r*3,"#27e1ff",p.ping)}
     if(revealed&&i===1){const bb=Math.sin(T*4)*3;disc(q.x,q.y-p.r-20+bb,10,"#3dff9a");disc(q.x-3,q.y-p.r-22+bb,2,"#012");disc(q.x+3,q.y-p.r-22+bb,2,"#012");ctx.strokeStyle="#3dff9a";ctx.lineWidth=2;for(let k=1;k<=3;k++){ctx.beginPath();ctx.arc(q.x,q.y-p.r-20+bb,10+k*7,-2.2,-.9);ctx.stroke()}}});
    if(comet){const g=ctx.createLinearGradient(comet.x,comet.y,comet.x+160,comet.y-30);g.addColorStop(0,"rgba(200,240,255,.9)");g.addColorStop(1,"rgba(200,240,255,0)");ctx.strokeStyle=g;ctx.lineWidth=8;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(comet.x,comet.y);ctx.lineTo(comet.x+160,comet.y-30);ctx.stroke();disc(comet.x,comet.y,8,"#fff");glow(comet.x,comet.y,30,"#bff",.8)}}
   if(l===2){
    rads.forEach(r=>{ctx.strokeStyle=`rgba(39,225,255,${1-r.r/520})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(ship.x+30,ship.y,r.r,-.9,.9);ctx.stroke()});
    ctx.save();ctx.translate(ship.x+warp*40,ship.y+Math.sin(T*1.5)*6);
    const fl=18+power*60+warp*160;const g=ctx.createLinearGradient(-70,0,-70-fl,0);g.addColorStop(0,"#fff6a0");g.addColorStop(.4,"#27a9ff");g.addColorStop(1,"rgba(0,100,255,0)");ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-64,-10);ctx.lineTo(-70-fl-Math.sin(T*50)*6,0);ctx.lineTo(-64,10);ctx.fill();
    ctx.fillStyle="#dfe6f2";ctx.beginPath();ctx.moveTo(78,0);ctx.quadraticCurveTo(40,-30,-50,-24);ctx.lineTo(-64,-14);ctx.lineTo(-64,14);ctx.lineTo(-50,24);ctx.quadraticCurveTo(40,30,78,0);ctx.fill();
    ctx.fillStyle="#9fb0c8";ctx.beginPath();ctx.moveTo(-10,-22);ctx.lineTo(-50,-58);ctx.lineTo(-40,-22);ctx.fill();ctx.beginPath();ctx.moveTo(-10,22);ctx.lineTo(-50,58);ctx.lineTo(-40,22);ctx.fill();
    fillRR(-30,-8,12,16,3,"#e23b3b");
    ctx.save();ctx.beginPath();ctx.ellipse(32,-4,24,14,0,0,TAU);ctx.clip();ctx.fillStyle="#0d3b66";ctx.fillRect(0,-30,70,60);explorer(32,14,.5,{bust:true});ctx.restore();ctx.strokeStyle="#7da0d0";ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(32,-4,24,14,0,0,TAU);ctx.stroke();
    if(warp>0){ctx.strokeStyle=`rgba(150,220,255,${warp})`;ctx.lineWidth=3;for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(120+i*20,0,30+i*26*(1-warp)+i*8,-1.2,1.2);ctx.stroke()}}
    ctx.restore()}
   if(l===3){stars[2].forEach(s=>{ctx.fillStyle="rgba(255,255,255,.9)";ctx.fillRect(s.x,s.y,s.s*(1+warp*20),s.s)});
    if(warp>.2){ctx.strokeStyle=`rgba(180,220,255,${warp*.5})`;ctx.lineWidth=2;for(let i=0;i<24;i++){const y=(i*53)%H,x=(i*97+T*900)%W;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-120*warp,y);ctx.stroke()}}}},
  clicks(){const o=pl.map((p,i)=>{const q=pp(p);return{x:q.x,y:q.y,r:p.r+14,text:["A planet in orbit… might someone live here?","This planet may have rings. Search for signals!","An orbit, a planet… there might be life!"][i]}});if(comet)o.push({x:comet.x,y:comet.y,r:26,text:"A comet! It travels through the solar system."});return o}
 }};

/* ---------- engine core ---------- */
function fire(k){const p=sc.target(k),o=sc.ear,sz=6+power*12;shots.push({x0:o.x,y0:o.y,x:o.x,y:o.y,x1:p.x,y1:p.y,t:0,d:clamp(.55-power*.25,.25,.6),k,sz,cx:(o.x+p.x)/2,cy:Math.min(o.y,p.y)-60-rnd(0,40),p});sfx("zap")}
function onDown(e){if(!sc)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;mouse.x=x;mouse.y=y;
 const cl=sc.clicks?sc.clicks():[];for(const c of cl.reverse()){if(Math.hypot(c.x-x,c.y-y)<c.r){bub={text:c.text,x:c.x,y:c.y-c.r,t:4};sfx("pop");spark(c.x,c.y,10,"#fff",80,.4,2);return}}}
function onMove(e){if(!sc)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;mouse.x=x;mouse.y=y;const cl=sc.clicks?sc.clicks():[];cv.style.cursor=cl.some(c=>Math.hypot(c.x-x,c.y-y)<c.r)?"pointer":(U===5?"none":"default")}
function onLeave(){mouse.x=-999}
function fit(){if(!cv||!cv.parentElement)return;const p=cv.parentElement,s=Math.min((p.clientWidth-8)/W,(p.clientHeight-8)/H);if(s>0){cv.style.width=Math.max(120,W*s)+"px";cv.style.height=Math.max(75,H*s)+"px";uiS=Math.min(1.9,Math.max(1,.72/s))}}
function bubble(){if(!bub)return;bub.t-=.016;if(bub.t<=0){bub=null;return}ctx.font=`bold ${15*uiS}px 'Segoe UI',sans-serif`;const words=bub.text.split(" "),lines=[];let cur="";words.forEach(w=>{if(ctx.measureText(cur+" "+w).width>230*uiS){lines.push(cur);cur=w}else cur=cur?cur+" "+w:w});lines.push(cur);
 const bw=Math.max(...lines.map(l=>ctx.measureText(l).width))+24,bh=lines.length*20*uiS+16,bx=clamp(bub.x-bw/2,8,W-bw-8),by=Math.max(8,bub.y-bh-22);
 ctx.globalAlpha=Math.min(1,bub.t*3);fillRR(bx,by,bw,bh,14,"rgba(255,255,255,.96)");disc(bub.x,bub.y-10,5,"rgba(255,255,255,.96)");disc(bub.x,bub.y-1,3,"rgba(255,255,255,.96)");ctx.fillStyle="#12233f";lines.forEach((l,i)=>ctx.fillText(l,bx+12,by+(6+15)*uiS+i*20*uiS));ctx.globalAlpha=1}
function hud(){
 const mx=W-34,my=100,mh=300,segs=14,lit=Math.round(power*segs);
 ctx.fillStyle="rgba(5,12,30,.65)";ctx.fillRect(mx-12,my-30,24,mh+44);ctx.fillStyle="#27e1ff";ctx.font=`bold ${9*uiS}px monospace`;ctx.fillText("PWR",mx-11*uiS,my-14);
 for(let i=0;i<segs;i++){const on=i<lit,y=my+mh-(i+1)*(mh/segs);ctx.fillStyle=on?(i<5?"#ff4d5e":i<9?"#ffcc00":"#3dff9a"):"rgba(255,255,255,.1)";ctx.fillRect(mx-8,y+1,16,mh/segs-3)}
 if(state==="listen"){ctx.fillStyle=Math.sin(T*8)>0?"#ff4d5e":"rgba(255,77,94,.3)";disc(24,24,6,ctx.fillStyle);ctx.fillStyle="#fff";ctx.font=`bold ${12*uiS}px monospace`;ctx.fillText("LISTENING",38,28)}
 if(lowT>1.2){ctx.fillStyle="rgba(255,204,0,"+(.75+.25*Math.sin(T*8))+")";const t="🔊 Speak louder to power up the engine!";ctx.font=`bold ${17*uiS}px 'Segoe UI',sans-serif`;const w=ctx.measureText(t).width;fillRR(W/2-w/2-14,H-48*uiS,w+28,32*uiS,16,"rgba(20,16,0,.85)");ctx.fillStyle="#ffcc00";ctx.fillText(t,W/2-w/2,H-27*uiS-(uiS-1)*4)}
 if(api.danger){const g=ctx.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.85);g.addColorStop(0,"rgba(255,0,30,0)");g.addColorStop(1,`rgba(255,0,30,${.3+.2*Math.sin(T*9)})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 if(flash>0){ctx.fillStyle=`rgba(255,255,255,${Math.min(1,flash)})`;ctx.fillRect(0,0,W,H)}}
function bossHud(){const b=api.boss;if(!b||!b.on)return;
 const bx=130,bw=W-260;ctx.fillStyle="rgba(10,0,0,.78)";ctx.fillRect(bx-4,6,bw+8,30);ctx.fillStyle="#ff4d5e";ctx.font=`bold ${11*uiS}px monospace`;ctx.fillText("☠ BOSS: "+b.name,bx,16);
 const sw=bw/b.max;for(let i=0;i<b.max;i++){ctx.fillStyle=i<b.hp?"#e0243a":"#2a0a10";ctx.fillRect(bx+i*sw+1,20,sw-3,12)}
 if(b.done){ctx.save();ctx.textAlign="center";ctx.font="900 44px 'Segoe UI',sans-serif";ctx.fillStyle="#3dff9a";ctx.fillText("BOSS DEFEATED!",W/2,H/2);ctx.restore();return}
 const tl=Math.max(0,b.tLeft),urg=1-clamp(tl/b.total,0,1);
 for(const[px,dir]of[[34,1],[W-34,-1]]){ctx.save();ctx.translate(px,18);disc(0,0,10,Math.sin(T*8)>0?"#ff2d3d":"#5a0f16");glow(0,0,60,"#ff2d3d",.6+.4*Math.sin(T*8));ctx.rotate(T*6*dir);ctx.globalCompositeOperation="lighter";const g=ctx.createLinearGradient(0,0,220,0);g.addColorStop(0,"rgba(255,40,50,.5)");g.addColorStop(1,"rgba(255,40,50,0)");ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(220,-45);ctx.lineTo(220,45);ctx.fill();ctx.restore()}
 ctx.fillStyle=`rgba(255,0,30,${(.03+.08*urg)*(1+Math.sin(T*10))})`;ctx.fillRect(0,0,W,H);
 const n=Math.ceil(tl);ctx.save();ctx.textAlign="center";ctx.font="900 "+(110+(n<=10?24*Math.max(0,1-(tl%1)):0))+"px 'Segoe UI',sans-serif";ctx.fillStyle=n<=10?`rgba(255,60,70,${.4+.25*Math.sin(T*10)})`:"rgba(255,255,255,.2)";ctx.fillText(n,W/2,H/2+40);ctx.restore()}
function loop(ts){raf=requestAnimationFrame(loop);if(!sc||!ctx)return;let dt=Math.max(0,Math.min(.05,(ts-last)/1000||.016));last=ts;T+=dt;stT+=dt;frame++;if(frame%30===1)fit();
 if(hold>0){hold-=dt;dt=0}
 const tgt=state==="listen"?clamp(api.powerFn(),0,1):0;power=lerp(power,tgt,clamp(dt*12,0,1));
 if(state==="listen"){if(power>.05){pSum+=power;pN++}if(stT>1.2&&power<.1)lowT+=dt;else lowT=Math.max(0,lowT-dt*2);ringT-=dt;if(ringT<=0){ringT=.45;const e=sc.ear;rings.push({x:e.x,y:e.y,r:12,v:120+power*220,c:"#27e1ff",w:2+power*3})}sfx("chargeSet",clamp(stT/4*.6+power*.5,0,1))}else lowT=0;
 if(api.boss&&api.boss.on&&!api.boss.done&&state!=="win")shake=Math.max(shake,.8+(1-clamp(api.boss.tLeft/api.boss.total,0,1))*2.8);
 if(state==="lose"&&stT>(sc.loseT||1.5)){sc=SC[U](MI);state="idle";stT=0;if(api.boss)api.boss.hp=api.boss.max}
 sc.update(dt);
 for(const s of shots){s.t+=dt/s.d;const t=Math.min(1,s.t),u=1-t;s.x=u*u*s.x0+2*u*t*s.cx+t*t*s.x1;s.y=u*u*s.y0+2*u*t*s.cy+t*t*s.y1;parts.push({x:s.x,y:s.y,vx:rnd(-30,30),vy:rnd(-30,30),l:.3,m:.3,s:s.sz*.5,c:"#7ff",g:0});
  if(s.t>=1){sc.impact(s.k,s.p);spark(s.x1,s.y1,34,"#fff",230,.7,3);spark(s.x1,s.y1,20,"#27e1ff",170,.6,3);ring(s.x1,s.y1,"#27e1ff",220);shake+=3+power*5;hold=.05;sfx("hit");if(api.boss&&api.boss.on)api.boss.hp=Math.max(0,api.boss.hp-1)}}
 shots=shots.filter(s=>s.t<1);
 rings.forEach(r=>r.r+=r.v*dt);rings=rings.filter(r=>r.r<300);
 for(const p of parts){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;if(p.rot!==undefined)p.rot+=p.vr*dt}parts=parts.filter(p=>p.l>0);if(parts.length>700)parts.splice(0,parts.length-700);
 flash=Math.max(0,flash-dt*1.8);shake*=Math.pow(.0005,dt);
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();ctx.translate(rnd(-shake,shake),rnd(-shake,shake));
 sc.draw(0);sc.draw(1);sc.draw(2);
 for(const r of rings){ctx.globalAlpha=Math.max(0,1-r.r/300);ctx.strokeStyle=r.c;ctx.lineWidth=r.w||2;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,TAU);ctx.stroke()}ctx.globalAlpha=1;
 ctx.save();ctx.globalCompositeOperation="lighter";for(const p of parts){ctx.globalAlpha=Math.max(0,p.l/p.m);ctx.fillStyle=p.c;if(p.sq){ctx.save();ctx.globalCompositeOperation="source-over";ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);ctx.restore()}else{ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,TAU);ctx.fill()}}ctx.restore();ctx.globalAlpha=1;
 for(const s of shots){glow(s.x,s.y,s.sz*3.2,"#27e1ff",.9);disc(s.x,s.y,s.sz*.6,"#fff")}
 sc.draw(3);ctx.restore();
 hud();bossHud();bubble();
}
const A={
 av:api.av,
 get gear(){return api.gear},set gear(v){api.gear=v},
 set powerFn(f){api.powerFn=f},
 set danger(v){api.danger=v},
 mount(c,u,m){A.unmount();cv=c;ctx=c.getContext("2d");U=u;MI=m;sc=SC[u](m);parts=[];shots=[];rings=[];state="idle";stT=0;power=0;pSum=pN=0;bub=null;api.danger=false;api.boss=null;flash=0;shake=0;hold=0;
  dpr=Math.min(2,window.devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;fit();window.addEventListener("resize",fit);
  cv.addEventListener("pointerdown",onDown);cv.addEventListener("pointermove",onMove);cv.addEventListener("pointerleave",onLeave);
  last=performance.now();raf=requestAnimationFrame(loop)},
 unmount(){cancelAnimationFrame(raf);raf=0;if(cv){window.removeEventListener("resize",fit);cv.removeEventListener("pointerdown",onDown);cv.removeEventListener("pointermove",onMove);cv.removeEventListener("pointerleave",onLeave)}sfx("chargeStop");sc=null;cv=null},
 listen(on){if(!sc)return;if(on&&state!=="win"){if(state==="lose"){sc=SC[U](MI)}if(state!=="listen"){state="listen";stT=0;pSum=pN=0;sfx("chargeStart")}}else if(!on&&state==="listen"){state="idle";stT=0;sfx("chargeStop")}},
 word(k){if(!sc||state==="win")return;fire(k)},
 win(){if(!sc)return;state="win";stT=0;api.avg=pN?pSum/pN:.5;api.danger=false;sc.win(api.avg);if(api.boss){api.boss.hp=0;api.boss.done=true}confetti();flash=.8;sfx("chargeStop");sfx("fanfare")},
 lose(){if(!sc||state==="win")return;state="lose";stT=0;sc.lose();shake+=8;sfx("chargeStop")},
 /* avatar preview for the locker screen */
 preview(c,flip){const old=ctx;ctx=c.getContext("2d");ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle="#0b1a33";ctx.fillRect(0,0,c.width,c.height);const st=state;state="idle";explorer(c.width/2,c.height-30,2.4,{jump:0,listen:flip});state=st;ctx=old},
 tick(dt){T+=dt},
 set boltParts(v){api.bolt=v},
 boss(o){api.boss=o?{name:o.name,max:o.max,hp:o.max,tLeft:o.total,total:o.total,on:true,done:false}:null},
 bossTime(t){if(api.boss)api.boss.tLeft=t},
 bolt(text,minW){return new Promise(r=>{if(!sc||!sc.runText)return r({ok:true});sc.runText(text,r,minW)})},
 funny(t){if(!sc)return;const e=sc.ear;bub={text:t,x:e.x,y:e.y-40,t:2.6};for(let i=0;i<8;i++){const a=i/8*TAU;parts.push({x:e.x+Math.cos(a)*22,y:e.y-70+Math.sin(a)*8,vx:Math.cos(a)*30,vy:-20,l:1,m:1,s:4,c:"#ffe36b",g:0})}}
};
return A})();
