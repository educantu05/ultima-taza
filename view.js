'use strict';
{
const $=i=>document.getElementById(i), cv=$('c'), g=cv.getContext('2d',{alpha:false});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cw=0,ch=0,dpr=1,cam={x:2150,y:1240,z:1},goal=null,speed=0,playing=false,T=0,minZ=.3;
const store={get(k){try{return localStorage.getItem('ultima-taza-'+k)}catch{return null}},set(k,v){try{localStorage.setItem('ultima-taza-'+k,v)}catch{}},del(k){try{localStorage.removeItem('ultima-taza-'+k)}catch{}}};

/* ---------- MAPA EN MOSAICOS: se pinta una vez por zona y solo se copia en cada cuadro ---------- */
const TS=512,LV=[.5,1,2,3.4],tiles=new Map(),pool=[];let baseC=null,tick=0,bakes=0;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function bakeBase(){baseC=mk(W*.5,H*.5);const q=baseC.getContext('2d',{alpha:false});q.scale(.5,.5);paint(q,0,0,W,H)}
function tile(l,x,y,ok){const k=l*1e6+y*1e3+x;let t=tiles.get(k);if(t){t.u=tick;return t.c}if(!ok())return null;
  const c=pool.pop()||mk(TS,TS),q=c.getContext('2d',{alpha:false}),s=LV[l],n=TS/s;q.setTransform(s,0,0,s,-x*TS,-y*TS);paint(q,x*n,y*n,(x+1)*n,(y+1)*n);bakes++;tiles.set(k,{c,u:tick});
  if(tiles.size>(cw*ch>4e6?120:64)){let o=null,m=1e12;for(const[a,b]of tiles)if(b.u<m){m=b.u;o=a}pool.push(tiles.get(o).c);tiles.delete(o)}return c}
function drawMap(){const s=cam.z*dpr,ox=cw/2-cam.x*s,oy=ch/2-cam.y*s,l=s<=.62?0:s<=1.35?1:s<=2.6?2:3;tick++;
  const t0=performance.now();let made=0;const ok=()=>made++==0||performance.now()-t0<5;
  if(!l){g.drawImage(baseC,ox,oy,W*s,H*s);return}
  const n=TS/LV[l],x0=Math.max(0,Math.floor(-ox/s/n)),y0=Math.max(0,Math.floor(-oy/s/n)),x1=Math.min(Math.ceil(W/n)-1,Math.floor((cw-ox)/s/n)),y1=Math.min(Math.ceil(H/n)-1,Math.floor((ch-oy)/s/n));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const a=Math.floor(ox+x*n*s),b=Math.floor(oy+y*n*s),w=Math.floor(ox+(x+1)*n*s)-a,h=Math.floor(oy+(y+1)*n*s)-b,c=tile(l,x,y,ok);
    if(c)g.drawImage(c,a,b,w,h);else g.drawImage(baseC,x*n*.5,y*n*.5,n*.5,n*.5,a,b,w,h)}}

/* ---------- ICONOS (los mismos en el mapa y en la interfaz) ---------- */
const IC=['M3 7h13v2h2.500a3.500 3.500 0 0 1 0 7H15.200A5.500 5.500 0 0 1 11 18H8a5 5 0 0 1-5-5zM16 11v3h2.300a1.500 1.500 0 0 0 0-3zM4 20h11v1.800H4z',
 'M3 3h15l-1 2h3.500a1.500 1.500 0 0 1 1.500 1.500v2A3.500 3.500 0 0 1 18.500 12H14l-1 2h-5zM4.500 15h12v2h-12zM10.500 18c1.300 1.700 2 2.600 2 3.500a2 2 0 0 1-4 0c0-.9.700-1.800 2-3.500zM16.200 7l-1.400 3h3.700a1.500 1.500 0 0 0 1.500-1.500V7z','M11 1.500h2V5h4.500v2H6.500V5H11zM6.500 8.500h11V13h-11zM6.500 14.500h11v7h-11zM19 9.500h3v9h-3v-2h1.200v-5H19z',
 'M5 5.500h7L13.500 1l2 .6-1.300 3.900H19L17.500 22h-11zM8 10l.4 3.600 3.600-.4-.4-3.600zM12.600 14.200l-.5 3.600 3.600.5.5-3.600z'];
const ICP=IC.map(d=>new Path2D(d)), ico=(b,s=24)=>`<svg class="i" viewBox="0 0 24 24" style="width:${s}px;height:${s}px"><path fill-rule="evenodd" d="${IC[b]}"/></svg>`;
const CI={van:'M2 7h12v10H2zM15.500 9H19l3 4v4h-6.500zM6 15.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM18 15.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',route:'M4 15h5v5H4zM18 3a4 4 0 1 1-1 7.900L11.500 17H10v-2.500h.5l4.500-5A4 4 0 0 1 18 3z',machine:'M4 3h16v6H4zM6 10h4v3H6zM14 10h4v3h-4zM4 19h16v2.500H4zM6.500 14h3v4h-3zM14.500 14h3v4h-3z',fast:'M13 1L4 14h6l-1 9 9-13h-6z',cap:'M3 8l9-5 9 5v9l-9 5-9-5zM12 5.300L6.500 8.300 12 11.400l5.500-3.100z',speed:'M12 4a10 10 0 0 0-10 10c0 2 .6 4 1.700 5.500h16.600A10 10 0 0 0 12 4zM11 15L16.500 8.500 14 16.500z',cold:'M8 2h8v3H8zM7 6h10v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM9.500 10v3h5v-3z',shelf:'M2 9h20v2H2zM2 19h20v2H2zM4 4h4v4H4zM10 3h4v5h-4zM16 5h4v3h-4zM5 13h4v5H5zM12 14h7v4h-7z',home:'M2 21V10l6 3.500V10l6 3.500V4h5v17zM6 16v2.500h3V16zM12 16v2.500h3V16z',back:'M12 21C2 14 2 9 4.500 6.500S11 5.500 12 8c1-2.500 5-4 7.500-1.500S22 14 12 21z'};
const cico=k=>`<svg class="i" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="${CI[k]}"/></svg>`;
function icon(q,b,x,y,s,c){q.save();q.translate(x-s/2,y-s/2);q.scale(s/24,s/24);q.fillStyle=c;q.fill(ICP[b],'evenodd');q.restore()}

/* ---------- SPRITES ---------- */
const SP={},SS=4;
function sprite(k,w,h,f){if(SP[k])return SP[k];const c=mk(w*SS,h*SS),q=c.getContext('2d');q.scale(SS,SS);q.translate(w/2,h/2);f(q);c.w=w;c.h=h;return SP[k]=c}
const put=(c,x,y,k=1)=>g.drawImage(c,x-c.w*k/2,y-c.h*k/2,c.w*k,c.h*k);
function shopSprite(s){if(s.lost)return sprite('lost',112,112,q=>{q.fillStyle='rgba(60,45,30,.28)';q.beginPath();shadow(q,-38,-38,76,76,14);q.fill();rr(q,-38,-38,76,76,7,'#3c3354');hip(q,-34,-34,68,68,'#6b5a94',9);rr(q,-25,-25,50,50,4,'#7d6ba8');for(let i=0;i<6;i++)rect(q,-38+i*12.700,24,12.700,14,i&1?'#4b4069':'#cfc5e6');q.fillStyle='#fff';q.fillRect(-14,-18,28,8);q.fillRect(-4,-18,8,34)});
  return sprite('s'+s.s.map(k=>k.b),112,112,q=>{const a=BREWS[s.s[0].b].c,b=BREWS[(s.s[1]||s.s[0]).b].c;q.fillStyle='rgba(60,45,30,.28)';q.beginPath();shadow(q,-38,-38,76,76,14);q.fill();rr(q,-38,-38,76,76,7,'#33291f');
    q.save();rr(q,-38,-38,76,76,7);q.clip();hip(q,-38,-38,76,64,a,8);if(a!=b){q.save();q.beginPath();q.rect(0,-38,38,64);q.clip();hip(q,-38,-38,76,64,b,8);q.restore()}
    rect(q,-38,23,76,3,'rgba(30,20,12,.45)');for(let i=0;i<8;i++){rect(q,-38+i*9.500,25,9.500,9,i&1?'#fffaf0':(i<4?a:b));disc(q,-38+i*9.500+4.750,33,4.750,i&1?'#fffaf0':(i<4?a:b))}q.restore();
    if(s.s.length==1){disc(q,-1.500,-4,25,'rgba(40,25,12,.35)');disc(q,0,-6,24,'#fffaf0');icon(q,s.s[0].b,0,-6,27,a)}else s.s.forEach((k,i)=>{const x=i?18:-18;disc(q,x-1,-5,18,'rgba(40,25,12,.35)');disc(q,x,-6,17,'#fffaf0');icon(q,k.b,x,-6,20,BREWS[k.b].c)})})}
const homeSprite=()=>sprite('home',140,140,q=>{q.fillStyle='rgba(60,45,30,.3)';q.beginPath();shadow(q,-44,-44,88,88,20);q.fill();rr(q,-44,-44,88,88,6,'#33291f');q.save();rr(q,-44,-44,88,88,6);q.clip();
  for(let i=0;i<4;i++){rect(q,-44+i*22,-44,11,66,'#8d3324');rect(q,-33+i*22,-44,11,66,'#b84a35');rect(q,-34+i*22,-44,1.500,66,'#d97a60')}rect(q,-44,21,88,3,'#1f1711');q.restore();
  disc(q,-3,-9,29,'rgba(30,18,10,.4)');disc(q,0,-12,28,'#33291f');disc(q,0,-12,24,'#fffaf0');disc(q,-31,-33,9,'#33291f');disc(q,-31,-33,5.500,'#120c08');disc(q,32,-33,7,'#33291f');disc(q,32,-33,4,'#d8a24a')});
const bean=()=>sprite('bean',34,34,q=>{q.rotate(.6);q.fillStyle='#4a2c18';q.beginPath();q.ellipse(0,0,9.500,14,0,0,7);q.fill();q.strokeStyle='#fffaf0';q.lineWidth=2.600;q.lineCap='round';q.beginPath();q.moveTo(1,-13);q.bezierCurveTo(-6,-4,6,4,-1,13);q.stroke()});
const vanSprite=r=>sprite('v'+r,34,24,q=>{rr(q,-14,-5,27,13,3.500,'rgba(50,35,20,.3)');rr(q,-13,-6.500,26,13,3.800,'#2b211a');rr(q,-12,-5.500,17,11,2.500,'#fffaf0');rr(q,-10.500,-4,14,8,1.500,RCOL[r]);rr(q,5.500,-5.500,6.500,11,2.500,RCOL[r]);rr(q,6,-4.300,3.200,8.600,1.200,'#bfe0ea');disc(q,12.200,-4,1.200,'#ffe9a8');disc(q,12.200,4,1.200,'#ffe9a8')});
const glow=()=>sprite('glow',120,120,q=>{const a=q.createRadialGradient(0,0,4,0,0,60);a.addColorStop(0,'rgba(255,196,96,.75)');a.addColorStop(.4,'rgba(255,170,70,.28)');a.addColorStop(1,'rgba(255,150,50,0)');q.fillStyle=a;q.fillRect(-60,-60,120,120)});
const boatSpr=()=>sprite('boat',90,40,q=>{q.fillStyle='rgba(20,55,80,.3)';q.beginPath();q.ellipse(-4,6,40,13,0,0,7);q.fill();q.fillStyle='#33291f';q.beginPath();q.moveTo(-36,-11);q.lineTo(20,-11);q.quadraticCurveTo(36,-6,40,0);q.quadraticCurveTo(36,6,20,11);q.lineTo(-36,11);q.closePath();q.fill();q.fillStyle='#d9b98a';q.beginPath();q.moveTo(-33,-8);q.lineTo(19,-8);q.quadraticCurveTo(31,-5,35,0);q.quadraticCurveTo(31,5,19,8);q.lineTo(-33,8);q.closePath();q.fill();rr(q,-31,-7,16,14,2,'#fffaf0');rr(q,-28,-4,9,8,1,'#d8432f');for(let i=0;i<6;i++){const x=-9+(i%3)*10,y=i<3?-6.500:.5;rr(q,x,y,8,6,1.500,['#7a4524','#d9922b','#a8485a','#3c7f9c','#7a4524','#d9922b'][i])}});

/* ---------- CÁMARA ---------- */
function resize(){dpr=Math.min(2,devicePixelRatio||1);const w=innerWidth,h=innerHeight;cw=cv.width=Math.round(w*dpr);ch=cv.height=Math.round(h*dpr);minZ=Math.max(w/W,h/H);fix()}
function fix(){cam.z=clamp(cam.z,minZ,2);const a=cw/dpr/2/cam.z,b=ch/dpr/2/cam.z;cam.x=clamp(cam.x,a,W-a);cam.y=clamp(cam.y,b,H-b)}
const toW=(x,y)=>[cam.x+(x-cw/dpr/2)/cam.z,cam.y+(y-ch/dpr/2)/cam.z], toS=(x,y)=>[(x-cam.x)*cam.z+cw/dpr/2,(y-cam.y)*cam.z+ch/dpr/2];
function zoomAt(x,y,f){const[a,b]=toW(x,y);cam.z=clamp(cam.z*f,minZ,2);cam.x=a-(x-cw/dpr/2)/cam.z;cam.y=b-(y-ch/dpr/2)/cam.z;goal=null;fix()}
const fly=(x,y,z)=>{goal={x,y,z:z||cam.z}};
const startZ=()=>innerWidth<640?.72:clamp(Math.min(innerWidth/1250,innerHeight/560),.6,1.3);
const mark=()=>clamp(.62/cam.z,1,1.9); // los símbolos no se encogen de más al alejar

/* ---------- SONIDO ---------- */
let ac=null,mute=store.get('mute')=='1',lastN=0;
function note(f,v=.05,d=.35,ty='triangle'){if(mute||!ac||ac.state!='running')return;const t=ac.currentTime;if(t-lastN<.05)return;lastN=t;const o=ac.createOscillator(),a=ac.createGain();o.type=ty;o.frequency.value=f;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}
const wake=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!='running')ac.resume()}catch{}};
const PENTA=[261.6,293.7,329.6,392,440,523.3,587.3,659.3];

/* ---------- AVISOS DE LA SIMULACIÓN ---------- */
const fx=[],rpath=[];let noteT=0;
function say(m,bad){const n=$('note');n.textContent=m;n.className='on'+(bad?' bad':'');noteT=T+4.6}
window.onSim=(k,a)=>{
  if(k=='drop'){const s=S.shops[a.i];fx.push({x:s.x+22,y:s.y-34,t:T,m:'+'+a.got,c:a.f<.75?'#8c7f70':RCOL[a.r]});note(PENTA[(a.i*3+a.got)%8],.045)}
  else if(k=='shop'&&playing){note(523,.05,.6);const s=S.shops[a];fx.push({x:s.x,y:s.y,t:T,ring:1});dirtyUI=1}
  else if(k=='lost'){say(`Titán se quedó con ${S.shops[a].n}. Llevas ${S.lost} de 3.`,1);note(130,.12,1,'sawtooth');dirtyUI=1;if(sheet&&sheet.k=='shop'&&sheet.i==a)closeSheet()}
  else if(k=='geo'){rpath[a]=null;dirtyUI=1;if(sheet&&sheet.k=='route'&&!S.routes[sheet.i].on)closeSheet()}
  else if(k=='event')say(a.m,a.k!='rush');
  else if(k=='unlock'){pend=`Los cafés ya piden ${BREWS[a].n.toLowerCase()}. Toca “Cambiar brew” para prepararlo.`;if(sheet&&sheet.k=='brew')openSheet('brew')}
  else if(k=='vans'||k=='bridge')dirtyUI=1;
  else if(k=='home'){const h=S.homes[a];fly(h.x*C+50,h.y*C+50);dirtyUI=1}
  else if(k=='month'){save();showDeal()}
  else if(k=='over')gameOver()};
let pend='',dirtyUI=1;

/* ---------- PEATONES (solo ambiente, siempre dentro de lo visible) ---------- */
const PPL=Array.from({length:110},()=>({a:-1,b:0,f:0,v:7+Math.random()*7,o:(Math.random()<.5?-1:1)*(8+Math.random()*3),c:['#6b5b4b','#8c6f57','#a88','#556','#b06a4a'][Math.random()*5|0]}));
function people(dt,x0,y0,x1,y1){for(const p of PPL){let ok=p.a>=0;if(ok){p.f+=p.v*dt/p.l;if(p.f>=1){const o=p.a;p.a=p.b;const n=adj[p.a];let m=n[Math.random()*n.length|0];if(m[0]==o&&n.length>1)m=n.find(q=>q[0]!=o);p.b=m[0];p.l=m[1];p.f=0}const x=nx[p.a]+(nx[p.b]-nx[p.a])*p.f,y=ny[p.a]+(ny[p.b]-ny[p.a])*p.f;ok=x>x0-40&&x<x1+40&&y>y0-40&&y<y1+40;p.x=x;p.y=y}
    if(!ok){const n=nearNode(x0+Math.random()*(x1-x0),y0+Math.random()*(y1-y0));if(n<0||!adj[n].length)continue;const m=pick(adj[n]);p.a=n;p.b=m[0];p.l=m[1];p.f=Math.random();continue}
    const dx=(nx[p.b]-nx[p.a])/p.l,dy=(ny[p.b]-ny[p.a])/p.l,X=p.x-dy*p.o,Y=p.y+dx*p.o;g.fillStyle='rgba(60,45,30,.18)';g.fillRect(X-3.500,Y,3.500,2);g.fillStyle=p.c;g.beginPath();g.arc(X,Y,1.900,0,7);g.fill()}}

/* ---------- DIBUJO DE CADA CUADRO ---------- */
function linePath(G){const p=new Path2D(),n=G.X.length;p.moveTo(G.X[0],G.Y[0]);for(let i=1;i<n-1;i++){const a=G.X[i],b=G.Y[i];p.arcTo(a,b,G.X[i+1],G.Y[i+1],7)}p.lineTo(G.X[n-1],G.Y[n-1]);return p}
let sel=-1,alerts=[];
function ring(x,y,r,f,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,-1.5708,-1.5708+6.2832*f);g.stroke()}
function draw(dt){
  g.setTransform(1,0,0,1,0,0);drawMap();const s=cam.z*dpr;g.setTransform(s,0,0,s,cw/2-cam.x*s,ch/2-cam.y*s);
  const vw=cw/s/2,vh=ch/s/2,x0=cam.x-vw,y0=cam.y-vh,x1=cam.x+vw,y1=cam.y+vh,vis=(x,y,m=80)=>x>x0-m&&x<x1+m&&y>y0-m&&y<y1+m,k=mark(),nt=playing?night():0;
  if(cam.z>.5)people(speed||!playing?dt*(speed||1):0,x0,y0,x1,y1);
  /* barco: llega cuando cambia el mes */
  {const p=playing?S.mt/MONTH:(T%60)/60,q=clamp(p<.12?.52+p/.12*.48:p>.6?(p-.6)/.4*.52:0,0,.999);if(q>0){const i=clamp(q*(RN-2)|0,0,RN-3),f=q*(RN-2)-i,x=RX[i]+(RX[i+1]-RX[i])*f,y=RY[i]+(RY[i+1]-RY[i])*f;if(vis(x,y)){g.save();g.translate(x,y);g.rotate(Math.atan2(RY[i+2]-RY[i],RX[i+2]-RX[i]));put(boatSpr(),0,0,k);g.restore()}}}
  if(nt>0){g.fillStyle=`rgba(26,28,68,${.47*nt})`;g.fillRect(x0,y0,x1-x0,y1-y0);
    if(cam.z>.55){g.globalCompositeOperation='lighter';g.globalAlpha=.5*nt;const q=glow(),i0=Math.max(0,Math.ceil(x0/C)),i1=Math.min(GW,Math.floor(x1/C)),j0=Math.max(0,Math.ceil(y0/C)),j1=Math.min(GH,Math.floor(y1/C));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(adj[nI(i,j)].length>2)put(q,i*C,j*C,.55);g.globalCompositeOperation='source-over';g.globalAlpha=1}}
  if(!S)return;
  const ev=S.ev;
  if(ev&&ev.k=='rush'){const a=.5+.5*Math.sin(T*4);g.fillStyle='rgba(216,67,47,.08)';g.beginPath();g.arc(ev.x,ev.y,ev.r,0,7);g.fill();ring(ev.x,ev.y,ev.r-a*8,1,'rgba(216,67,47,.55)',3*k)}
  if(ev&&ev.k=='bridge'){const b=bridges[ev.b],x=(b.x0+b.x1)/2,y=(b.y0+b.y1)/2;disc(g,x,y,17*k,'#fffaf0');disc(g,x,y,14*k,'#d8432f');rr(g,x-9*k,y-2.500*k,18*k,5*k,1,'#fffaf0')}
  /* rutas */
  g.lineCap='round';g.lineJoin='round';const lw=4.800*clamp(.75/cam.z,1,1.75);
  for(const pass of[0,1])for(let r=0;r<S.routes.length;r++){const G=geo[r];if(!G||!S.routes[r].on)continue;const p=rpath[r]||(rpath[r]=linePath(G)),hid=draft&&draft.r==r;g.globalAlpha=hid?.3:1;if(!pass){g.strokeStyle=sel==r?'#fff':'rgba(255,250,238,.9)';g.lineWidth=lw+(sel==r?6:2.200);g.stroke(p)}else{g.strokeStyle=RCOL[r];g.lineWidth=lw;g.stroke(p)}}g.globalAlpha=1;
  const stop=(x,y,X,Y,c)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(x,y);const d=Math.hypot(X-x,Y-y)||1;g.lineTo(x+(X-x)/d*20,y+(Y-y)/d*20);g.stroke();disc(g,x,y,6*Math.sqrt(k),c);disc(g,x,y,3.200*Math.sqrt(k),'#fffaf0')};
  for(let r=0;r<S.routes.length;r++){const G=geo[r],R=S.routes[r];if(!G||!R.on)continue;const h=S.homes[R.home];stop(G.X[0],G.Y[0],h.x*C+50,h.y*C+50,RCOL[r]);R.stops.forEach((i,q)=>{const a=G.at[q+1],o=S.shops[i];stop(G.X[a],G.Y[a],o.x,o.y,RCOL[r])})}
  if(draft)drawDraft(lw,stop);
  /* furgonetas */
  for(const v of S.vans){const G=geo[v.r];if(!G||v.load&&v.s<1&&cargo(v)==0&&S.vans.find(o=>o.r==v.r&&o.load)!=v)continue;const p=posAt(G,v.s),x=p[0]+v.jx,y=p[1]+v.jy;if(!vis(x,y,30))continue;let a=p[2]+(v.dir<0?Math.PI:0);if(v.a==null||calm)v.a=a;let d=a-v.a;d=Math.atan2(Math.sin(d),Math.cos(d));v.a+=d*Math.min(1,dt*(6+6*speed));
    g.save();g.translate(x,y);g.rotate(v.a);g.scale(k,k);put(vanSprite(v.r),0,-1.500);const n=cargo(v);if(n){g.fillStyle=fresh(v.age)>.8?'#fffaf0':'#bdb2a3';const q=n/vanCap();g.fillRect(-9.500,-2.700,12*q,2.400)}g.restore()}
  /* tostadurías */
  for(const h of S.homes){const x=h.x*C+50,y=h.y*C+50;if(!vis(x,y,120))continue;if(nt){g.globalCompositeOperation='lighter';g.globalAlpha=nt*.8;put(glow(),x,y,2*k);g.globalCompositeOperation='source-over';g.globalAlpha=1}
    g.save();g.translate(x,y);g.scale(k,k);put(homeSprite(),0,0);const n=S.machines.length,w=Math.min(15,80/n);S.machines.forEach((b,i)=>{rr(g,(i-n/2)*w+1,26,w-2,15,2.500,BREWS[b].c);icon(g,b,(i-n/2+.5)*w,33.500,Math.min(11,w-3),'#fffaf0')});
    g.save();g.translate(0,-12);if(!calm)g.rotate(S.t*1.3);put(bean(),0,0);g.restore();
    if(!calm)for(let i=0;i<3;i++){const q=(S.t*.35+i/3)%1;g.globalAlpha=(1-q)*.55;disc(g,-31-q*16+Math.sin(q*7+i)*3,-36-q*34,4+q*8,'#fffdf6')}g.globalAlpha=1;g.restore()}
  /* cafés */
  alerts=[];const pt=.5+.5*Math.sin(T*7);
  for(let i=0;i<S.shops.length;i++){const o=S.shops[i];if(!o.lost&&o.a>.06&&!vis(o.x,o.y,-20))alerts.push([o,i]);if(!vis(o.x,o.y,90))continue;const age=S.t-o.t,pop=age<.45&&!calm?Math.min(1.1,age/.3)*(age<.3?1:1.1-(age-.3)*.66):1;
    const dry=!o.lost&&o.s.some(q=>q.n<=0);if(nt&&!o.lost&&!dry){g.globalCompositeOperation='lighter';g.globalAlpha=nt*.75;put(glow(),o.x,o.y,1.500*k);g.globalCompositeOperation='source-over';g.globalAlpha=1}
    g.save();g.translate(o.x,o.y);const z=Math.max(.01,pop)*k;g.scale(z,z);const on=target==i||sheet&&sheet.k=='shop'&&sheet.i==i;if(on)rr(g,-43,-43,86,86,11,'#fffaf0');put(shopSprite(o),0,0);
    if(!o.lost){const cap=shopCap(),one=o.s.length==1;g.lineCap='butt';o.s.forEach((q,j)=>{const X=one?0:j?18:-18,r=one?21:14.800,f=clamp(q.n/cap,0,1);ring(X,-6,r,1,'#e6d9bd',one?4.200:3.400);if(f>.01)ring(X,-6,r,f,f<.25?'#d8432f':'#3f9a5b',one?4.200:3.400)});
      if(o.a>.01){const r=15+pt*o.a*3;disc(g,30,-32,r+2.500,'#fffaf0');disc(g,30,-32,r,'#f0c9bd');g.fillStyle='#d8432f';g.beginPath();g.moveTo(30,-32);g.arc(30,-32,r,-1.5708,-1.5708+6.2832*Math.min(1,o.a));g.closePath();g.fill();g.fillStyle='#33160f';g.fillRect(28.300,-41,3.400,11);g.fillRect(28.300,-27.500,3.400,3.400)}
      if(dry)for(let q=0;q<4;q++)disc(g,-26-q*6.500,46+(q&1)*2,2.800,PPL[q+i&63].c)}
    g.restore()}
  /* efectos */
  for(let i=fx.length-1;i>=0;i--){const f=fx[i],q=(T-f.t)/(f.ring?1.100:1);if(q>=1||q<0){fx.splice(i,1);continue}g.globalAlpha=1-q*q;if(f.ring)ring(f.x,f.y,(30+q*70)*k,1,'#fffaf0',5*k);else{g.font=`700 ${18*k}px "Avenir Next",system-ui,sans-serif`;g.textAlign='center';g.lineWidth=5*k;g.strokeStyle='#fffaf0';g.lineJoin='round';g.strokeText(f.m,f.x,f.y-q*26*k);g.fillStyle=f.c;g.fillText(f.m,f.x,f.y-q*26*k)}g.globalAlpha=1}
  if(playing&&!S.first&&!draft)hint(k);
  /* capa de pantalla */
  g.setTransform(dpr,0,0,dpr,0,0);const w=cw/dpr,h=ch/dpr;
  if(ev&&ev.k=='rain'){g.fillStyle='rgba(60,85,110,.14)';g.fillRect(0,0,w,h);if(!calm){g.strokeStyle='rgba(235,245,250,.5)';g.lineWidth=1.200;g.beginPath();for(let i=0;i<90;i++){const x=(i*137.500+T*-160)%(w+60),y=(i*71.300+T*900)%(h+40);const X=x<0?x+w+60:x;g.moveTo(X,y-20);g.lineTo(X-5,y)}g.stroke()}}
  hits=[];if(playing)for(const[o,i]of alerts){let[x,y]=toS(o.x,o.y);const m=34,X=clamp(x,m,w-m),Y=clamp(y,safeT,h-safeB),a=Math.atan2(y-Y,x-X);if(hits.some(q=>Math.hypot(q.x-X,q.y-Y)<30))continue;hits.push({x:X,y:Y,i});g.save();g.translate(X,Y);g.rotate(a);poly(g,'#d8432f',19,-10,32,0,19,10);g.restore();disc(g,X,Y,22,'#fffaf0');ring(X,Y,19,1,'#f0c9bd',5);ring(X,Y,19,o.a,'#d8432f',5);icon(g,(o.s.find(q=>q.n<=0)||o.s[0]).b,X,Y,20,'#33291f')}
}
let hits=[],safeT=104,safeB=150;
function hint(k){const h=S.homes[0],s=S.shops[0],p=path(h.d,s.d);if(!p)return;const G=hint.g||(hint.g=lay(p,[0,p.length-1],0)),q=calm?1:(T*.42)%1.35,a=[h.x*C+50,h.y*C+50];g.setLineDash([2,11]);g.strokeStyle='#d8432f';g.lineWidth=5*k;g.lineCap='round';g.stroke(hint.p||(hint.p=linePath(G)));g.setLineDash([]);const e=posAt(G,Math.min(1,q)*G.len);disc(g,e[0],e[1],14*k,'rgba(216,67,47,.3)');disc(g,e[0],e[1],8*k,'#d8432f');disc(g,e[0],e[1],3.500*k,'#fff')}

/* ---------- DIBUJAR RUTAS CON EL DEDO ---------- */
let draft=null,target=-1;
/* draft: {r: ruta existente o -1, home, stops, mode:'end'|'mid'|'join', at, x, y} */
function shopAt(x,y,f=1){let m=(f*Math.max(48,27/cam.z))**2,b=-1;S.shops.forEach((s,i)=>{if(s.lost&&f!=1.01)return;const d=(s.x-x)**2+(s.y-y)**2;if(d<m){m=d;b=i}});return b}
function homeAt(x,y){const m=Math.max(52,32/cam.z);return S.homes.findIndex(h=>Math.hypot(h.x*C+50-x,h.y*C+50-y)<m)}
function lineAt(x,y){let b=null,m=Math.max(9,13/cam.z);for(let r=0;r<geo.length;r++)if(geo[r]){const[s,d]=nearS(geo[r],x,y);if(d<m){m=d;let q=0;while(q<geo[r].ss.length-2&&geo[r].ss[q+1]<s)q++;b={r,q}}}return b}
function begin(h){
  if(h.k=='home'){if(freeRoutes()<1){say('No te quedan rutas. Alarga una desde su último café.');return null}return{r:-1,home:h.i,stops:[],mode:'end'}}
  if(h.k=='shop'){const rs=S.routes.map((r,i)=>i).filter(i=>S.routes[i].on&&S.routes[i].stops.at(-1)==h.i),r=rs.includes(sel)?sel:rs.at(-1);if(r!=null)return{r,home:S.routes[r].home,stops:S.routes[r].stops.slice(),mode:'end'};
    if(!S.routes.some(q=>q.on&&q.stops.includes(h.i)))return{r:-1,home:0,stops:[h.i],mode:'join'};
    const q=S.routes.findIndex(q=>q.on&&q.stops.includes(h.i));return{r:q,home:S.routes[q].home,stops:S.routes[q].stops.slice(),mode:'mid',at:S.routes[q].stops.indexOf(h.i)+1}}
  if(h.k=='line')return{r:h.r,home:S.routes[h.r].home,stops:S.routes[h.r].stops.slice(),mode:'mid',at:h.q};return null}
function drag(x,y){const d=draft;d.x=x;d.y=y;const i=shopAt(x,y,.95);target=-1;
  if(d.mode=='end'){if(i>=0&&i!=d.stops.at(-1)){if(i==d.stops.at(-2)&&d.left){d.stops.pop();d.left=false;note(330,.03,.15)}else if(!d.stops.includes(i)){d.stops.push(i);d.left=false;note(PENTA[d.stops.length%8],.05,.25)}}
    if(i<0)d.left=true;if(i<0&&d.stops.length==1&&homeAt(x,y)>=0)d.stops=[];if(i>=0)target=i}
  else if(d.mode=='mid'){if(i>=0&&!d.stops.includes(i))target=i}
  else{target=i>=0&&i!=d.stops[0]&&S.routes.some(q=>q.on&&q.stops.includes(i))?i:-1;d.toHome=homeAt(x,y)}
  const n=nearNode(x,y);if(n!=d.n){d.n=n;d.g=null}}
function drawDraft(lw,stop){const d=draft,c=RCOL[d.r>=0?d.r:Math.max(0,S.routes.findIndex(q=>!q.on))],key=d.stops.join()+'|'+target+'|'+d.n+'|'+d.toHome;
  if(d.key!=key){d.key=key;const hd=S.homes[d.home].d;let a=[],b=[];const sd=i=>S.shops[i].d;
    if(d.mode=='end'){a=[hd,...d.stops.map(sd)];if(target<0&&d.n>=0)b=[a.at(-1),d.n]}
    else if(d.mode=='mid'){a=[hd,...d.stops.map(sd)];const m=target>=0?sd(target):d.n;a.splice(d.at+1,0,m)}
    else b=[sd(d.stops[0]),d.toHome>=0?S.homes[d.toHome].d:target>=0?sd(target):d.n];
    const mk=l=>{const N=[];for(let i=1;i<l.length;i++){const p=path(l[i-1],l[i]);if(p)for(const q of p)if(N.at(-1)!=q)N.push(q)}return N.length>1?linePath(lay(N,[0,N.length-1],LANE[Math.max(0,d.r>=0?d.r:S.routes.findIndex(q=>!q.on))])):null};d.pa=mk(a);d.pb=mk(b)}
  g.lineCap='round';g.lineJoin='round';if(d.pa){g.strokeStyle='#fffaf0';g.lineWidth=lw+5;g.stroke(d.pa);g.strokeStyle=c;g.lineWidth=lw+1;g.stroke(d.pa)}if(d.pb){g.globalAlpha=.65;g.setLineDash([10,9]);g.strokeStyle=c;g.lineWidth=lw+1;g.stroke(d.pb);g.setLineDash([]);g.globalAlpha=1}
  disc(g,d.x,d.y,11/cam.z,c);disc(g,d.x,d.y,5/cam.z,'#fffaf0')}
function drop(){const d=draft;draft=null;const t=target;target=-1;if(!d)return;
  if(d.mode=='end'){if(d.r<0){if(d.stops.length){const r=addRoute(d.home,d.stops);sel=r;if(r>=0&&!S.vans.some(v=>v.r==r))say('Ruta lista, pero sin furgoneta. Pásale una de otra ruta.',1)}}else if(d.stops.join()!=S.routes[d.r].stops.join())setStops(d.r,d.stops)}
  else if(d.mode=='mid'){if(t>=0){d.stops.splice(d.at,0,t);setStops(d.r,d.stops)}}
  else if(d.toHome>=0){if(freeRoutes()>0)sel=addRoute(d.toHome,d.stops);else say('No te quedan rutas. Alarga una desde su último café.')}
  else if(t>=0){const r=S.routes.findIndex(q=>q.on&&q.stops.includes(t)),q=S.routes[r].stops.slice();q.splice(q.indexOf(t)+1,0,d.stops[0]);setStops(r,q)}
  dirtyUI=1;save()}

/* ---------- ENTRADA ---------- */
const ptr=new Map();let press=null,pinch=null;
cv.addEventListener('pointerdown',e=>{wake();if(!playing||e.button>0)return;try{cv.setPointerCapture(e.pointerId)}catch{}ptr.set(e.pointerId,[e.clientX,e.clientY]);goal=null;
  if(ptr.size==2){draft=null;target=-1;press=null;const[a,b]=[...ptr.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2};return}if(ptr.size>2)return;
  const[x,y]=toW(e.clientX,e.clientY);let h=null;const al=hits.find(q=>Math.hypot(q.x-e.clientX,q.y-e.clientY)<28),hm=homeAt(x,y),sh=shopAt(x,y,1.01);
  if(al)h={k:'alert',i:al.i};else if(sh>=0&&(hm<0||Math.hypot(S.shops[sh].x-x,S.shops[sh].y-y)<Math.hypot(S.homes[hm].x*C+50-x,S.homes[hm].y*C+50-y)))h={k:'shop',i:sh};else if(hm>=0)h={k:'home',i:hm};else{const l=lineAt(x,y);if(l)h={k:'line',...l}}
  press={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,h,mv:false}});
cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&ptr.size>=2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;cam.x-=(x-pinch.x)/cam.z;cam.y-=(y-pinch.y)/cam.z;zoomAt(x,y,d/(pinch.d||1));pinch={d,x,y};return}
  if(!press)return;if(!press.mv&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>7){press.mv=true;const h=press.h;if(h&&h.k!='alert'&&!(h.k=='shop'&&S.shops[h.i].lost)){draft=begin(h);if(!draft)press.dead=true}}
  if(press.mv){if(draft)drag(...toW(e.clientX,e.clientY));else if(!press.dead){cam.x-=(e.clientX-press.lx)/cam.z;cam.y-=(e.clientY-press.ly)/cam.z;fix()}}press.lx=e.clientX;press.ly=e.clientY});
function up(e,cancel){if(!ptr.delete(e.pointerId))return;if(pinch){if(ptr.size<2){pinch=null;press=null}return}const p=press;press=null;if(!p)return;if(cancel){draft=null;target=-1;return}
  if(p.mv){if(draft)drop();return}const h=p.h;if(!h){sel=-1;closeSheet();return}
  if(h.k=='alert'){const s=S.shops[h.i];fly(s.x,s.y);openSheet('shop',h.i)}else if(h.k=='home')openSheet('brew');else if(h.k=='shop')openSheet('shop',h.i);else openSheet('route',h.r)}
cv.addEventListener('pointerup',e=>up(e));cv.addEventListener('pointercancel',e=>up(e,1));
addEventListener('wheel',e=>{if(e.target.closest&&e.target.closest('.ov,#sheet'))return;e.preventDefault();if(!playing)return;const mouse=!e.ctrlKey&&(e.deltaMode==1||(!e.deltaX&&Math.abs(e.deltaY)>=100));if(e.ctrlKey||mouse)zoomAt(e.clientX,e.clientY,Math.exp(-clamp(e.deltaMode==1?e.deltaY*30:e.deltaY,-140,140)*(e.ctrlKey?.011:.0022)));else{goal=null;cam.x+=e.deltaX/cam.z;cam.y+=e.deltaY/cam.z;fix()}},{passive:false});
for(const t of['gesturestart','gesturechange','contextmenu'])addEventListener(t,e=>e.preventDefault());
addEventListener('keydown',e=>{if(!playing||e.metaKey||e.ctrlKey||document.querySelector('.ov.on'))return;const k=e.key;if(k==' '){e.preventDefault();setSpeed(speed?0:1)}else if(k=='1')setSpeed(1);else if(k=='2'||k=='3')setSpeed(2.5);else if(k=='b')sheet&&sheet.k=='brew'?closeSheet():openSheet('brew');else if(k=='Escape'){closeSheet();draft=null;press=null}else if(k=='+'||k=='=')zoomAt(innerWidth/2,innerHeight/2,1.25);else if(k=='-')zoomAt(innerWidth/2,innerHeight/2,.8)});

/* ---------- PANELES ---------- */
let sheet=null;
function closeSheet(){sheet=null;document.body.classList.remove('sh');$('sheet').className='';$('sheet').innerHTML=''}
const head=t=>`<header><h2>${t}</h2><button class="x" data-a="close" aria-label="Cerrar">×</button></header>`;
function openSheet(k,i){sheet={k,i};const el=$('sheet');let h='';if(k=='route')sel=i;
  if(k=='brew'){const u=unlocked(),n=S.machines.length;h=head('Tostaduría')+`<div id="grid" style="grid-template-columns:auto repeat(${u},minmax(0,1fr))"><span></span>`+BREWS.slice(0,u).map((b,j)=>`<div class="hd" style="color:${b.c}">${ico(j,26)}${b.n}<div class="mt"><i data-st="${j}"></i></div><small data-n="${j}"></small></div>`).join('')+
      S.machines.map((b,m)=>`<span class="lb">Barra ${m+1}</span>`+BREWS.slice(0,u).map((q,j)=>`<button data-m="${m}" data-b="${j}" class="${b==j?'on':''}" style="--c:${q.c}" aria-label="Barra ${m+1}: ${q.n}" aria-pressed="${b==j}">${ico(j)}</button>`).join('')).join('')+'</div>'}
  else if(k=='route'){h=head(`<span class="row"><i class="dot" style="background:${RCOL[i]};width:20px;height:20px"></i>Ruta ${RNAME[i]}</span>`)+`<p id="rinfo"></p><div class="row"><div class="step"><button data-a="vm" aria-label="Quitar furgoneta">−</button><b id="rv"></b><button data-a="vp" aria-label="Agregar furgoneta">+</button></div><button class="btn" data-a="del">Borrar ruta</button></div>`}
  else{const s=S.shops[i];h=head(s.n);if(s.lost)h+='<p>Ahora es una sucursal de Titán.</p>';else{const rs=S.routes.map((r,j)=>j).filter(j=>S.routes[j].on&&S.routes[j].stops.includes(i));h+=`<p id="sinfo"></p><div class="row">`+(rs.map(r=>`<button class="btn" data-a="rm" data-r="${r}"><i class="dot" style="background:${RCOL[r]}"></i>Quitar de la ruta ${RNAME[r]}</button>`).join('')||'<span>Sin ruta. Arrástralo hasta la tostaduría o hasta otro café.</span>')+'</div>'}}
  el.innerHTML=h;el.className='on';document.body.classList.add('sh');liveSheet()}
function liveSheet(){if(!sheet)return;const el=$('sheet');
  if(sheet.k=='brew'){const c=[0,0,0,0];for(const s of S.shops)if(!s.lost)for(const q of s.s)c[q.b]++;for(const i of el.querySelectorAll('[data-st]'))i.style.transform=`scaleX(${(S.stock[+i.dataset.st]/stockCap()).toFixed(3)})`;for(const i of el.querySelectorAll('[data-n]')){const n=c[+i.dataset.n],t=n+(n==1?' café':' cafés');if(i.textContent!=t)i.textContent=t}}
  else if(sheet.k=='route'&&geo[sheet.i]){const n=S.vans.filter(v=>v.r==sheet.i).length,G=geo[sheet.i],a=G.len/vanSpeed();$('rv').textContent=n+(n==1?' furgoneta':' furgonetas');$('rinfo').textContent=`${S.routes[sheet.i].stops.length} paradas. El último café recibe ${a<=peak()?'tazas frescas':'tazas pasadas: acorta la ruta'}.`;el.querySelector('[data-a=vp]').disabled=freeVans()<1;el.querySelector('[data-a=vm]').disabled=!n}
  else if(sheet.k=='shop'&&$('sinfo')){const s=S.shops[sheet.i];$('sinfo').textContent=s.s.map(q=>`${BREWS[q.b].n}: ${Math.ceil(q.n)} de ${shopCap()} tazas`).join(' · ')+(s.a>.05?`. Cierra en ${Math.ceil((1-s.a)*patience())} s.`:s.f<.8?'. Le llega pasado: dale una ruta más corta.':'.')}}
$('sheet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!sheet)return;const d=b.dataset;
  if(d.m){S.machines[+d.m]=+d.b;for(const q of $('sheet').querySelectorAll(`[data-m="${d.m}"]`)){const on=q==b;q.classList.toggle('on',on);q.setAttribute('aria-pressed',on)}dirtyUI=1;note(PENTA[+d.b+2],.05,.2)}
  else if(d.a=='close')closeSheet();else if(d.a=='vp'){addVan(sheet.i);liveSheet()}else if(d.a=='vm'){rmVan(sheet.i);liveSheet()}else if(d.a=='del'){const r=sheet.i;closeSheet();sel=-1;delRoute(r)}
  else if(d.a=='rm'){const i=sheet.i;setStops(+d.r,S.routes[+d.r].stops.filter(q=>q!=i));openSheet('shop',i)}});
$('brewB').onclick=()=>sheet&&sheet.k=='brew'?closeSheet():openSheet('brew');
$('routeB').onclick=()=>say(freeRoutes()>0?'Arrastra desde la tostaduría hasta un café para abrir una ruta.':'Todas tus rutas están en uso. Alárgalas o espera una carta.');
$('vanB').onclick=()=>{if(freeVans()<1)return say('No hay furgonetas libres. Llega una cada mes.');if(sel>=0&&S.routes[sel].on){addVan(sel);if(sheet)liveSheet();return}
  /* sin ruta elegida: va a la que más la necesita */let b=-1,m=-1;S.routes.forEach((r,i)=>{if(!r.on)return;const q=r.stops.reduce((a,s)=>a+S.shops[s].r*(1+4*S.shops[s].a),0)*(geo[i].len+300)/(S.vans.filter(v=>v.r==i).length||.1);if(q>m){m=q;b=i}});if(b<0)return say('Primero dibuja una ruta.');addVan(b);say(`Furgoneta a la ruta ${RNAME[b]}.`)};
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=+b.dataset.r;if(sheet&&sheet.k=='route'&&sheet.i==r){closeSheet();sel=-1}else openSheet('route',r);dirtyUI=1};
$('zi').onclick=()=>zoomAt(innerWidth/2,innerHeight/2,1.3);$('zo').onclick=()=>zoomAt(innerWidth/2,innerHeight/2,.77);let zhi=0;$('zh').onclick=()=>{const h=S.homes[zhi++%S.homes.length];fly(h.x*C+50,h.y*C+50,startZ())};
function setSpeed(v){speed=v;for(const b of $('spd').children)b.classList.toggle('on',+b.dataset.s==v)}
$('spd').onclick=e=>{const b=e.target.closest('button');if(b)setSpeed(+b.dataset.s)};

/* ---------- HUD: solo toca el DOM cuando el dato cambió ---------- */
const memo={};const set=(id,el,v)=>{if(memo[id]!==v){memo[id]=v;el.textContent=v}};
const cupB=$('cups').firstElementChild,barI=$('bar').firstElementChild,LIFE='<svg viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="'+IC[0]+'"/></svg>';
function hud(){set('cup',cupB,S.cups.toLocaleString('es-MX'));const a=area(cam.x/C-.5,cam.y/C-.5)[0],y=S.month/12|0;set('when',$('when'),`${MESES[S.month%12]}${y?', año '+(y+1):''}${innerWidth>640?' · '+a:''}`);barI.style.transform=`scaleX(${(S.mt/MONTH).toFixed(3)})`;liveSheet();if(T>noteT&&$('note').className)$('note').className='';
  if(!dirtyUI)return;dirtyUI=0;
  $('lives').innerHTML=[0,1,2].map(i=>LIFE.replace('<svg',`<svg class="${i<S.lost?'x':''}"`)).join('');$('lives').setAttribute('aria-label',`Cafés perdidos: ${S.lost} de 3`);
  $('chips').innerHTML=S.routes.map((r,i)=>r.on?`<button data-r="${i}" class="${sheet&&sheet.k=='route'&&sheet.i==i?'on':''}" style="background:${RCOL[i]}" aria-label="Ruta ${RNAME[i]}">${S.vans.filter(v=>v.r==i).length}</button>`:'').join('');
  $('brewB').firstElementChild.innerHTML=S.machines.map(b=>`<svg class="i" viewBox="0 0 24 24" style="width:22px;height:22px;color:${BREWS[b].c}"><path fill-rule="evenodd" d="${IC[b]}"/></svg>`).join('');
  const fr=freeRoutes(),fv=freeVans();$('routeB').firstElementChild.innerHTML=cico('route')+fr;$('routeB').classList.toggle('z',fr<1);$('vanB').firstElementChild.innerHTML=cico('van')+fv;$('vanB').classList.toggle('z',fv<1);safeT=$('rt').getBoundingClientRect().bottom+34;safeB=innerHeight-$('dock').getBoundingClientRect().top+34}

/* ---------- PANTALLAS ---------- */
const show=(i,v)=>$(i).classList.toggle('on',v);
function showDeal(){if(!S.cards)return;draft=null;press=null;closeSheet();$('dealT').textContent=`Llegó el barco de ${MESES[S.month%12].toLowerCase()}`;$('dealP').textContent='Trae una furgoneta para ti y dos cartas. Quédate con una.';
  $('cards').innerHTML=S.cards.map(k=>`<button data-k="${k}"><div style="background:${CARDS[k].c}">${cico(k)}</div><h3>${CARDS[k].n}</h3><p>${CARDS[k].d}</p></button>`).join('');show('deal',true);dirtyUI=1}
$('cards').onclick=e=>{const b=e.target.closest('button');if(!b||!S.cards)return;choose(b.dataset.k);show('deal',false);dirtyUI=1;note(660,.06,.5);if(pend){say(pend);pend=''}else if(S.month==12)say('Un año completo. Ahora la ciudad va en serio.');save()};
function gameOver(){const b=Math.max(S.cups,+store.get('best')||0);store.set('best',b);store.del('save');$('overP').textContent=S.month>=12?'Aguantaste más de un año. Pocas tostadurías lo logran.':S.month>=6?'Buen negocio mientras duró. Rutas más cortas y más parejas te llevan al año.':'Perdiste tres cafés. Reparte las furgonetas y atiende primero los avisos rojos.';$('oC').textContent=S.cups;$('oM').textContent=S.month;$('oB').textContent=b;closeSheet();draft=null;show('over',true);note(110,.12,1.500,'sawtooth')}
const save=()=>{if(playing&&S&&!S.over)store.set('save',JSON.stringify(S))};
function enter(o){if(o)restore(o);else newGame();rpath.length=0;fx.length=0;hint.g=hint.p=null;sel=-1;draft=null;for(const i of['start','over','menu','deal'])show(i,false);document.body.className='';playing=true;dirtyUI=1;pend='';closeSheet();const h=S.homes[0];if(o&&o._z)cam={...o._z};else fly(h.x*C+50,h.y*C+75,startZ());setSpeed(1);if(S.cards)showDeal();if(!S.first)say('Arrastra desde la tostaduría hasta un café.')}
const saved=()=>{try{const o=JSON.parse(store.get('save'));return o&&o.v==1&&!o.over?o:null}catch{return null}};
$('goNew').onclick=()=>{wake();enter()};$('goOn').onclick=()=>{wake();const o=saved();enter(o)};$('again').onclick=()=>enter();
let was=1;$('menuB').onclick=()=>{was=speed||1;setSpeed(0);$('mSnd').textContent=mute?'Activar sonido':'Quitar sonido';show('menu',true)};$('mGo').onclick=()=>{show('menu',false);setSpeed(was)};$('mSnd').onclick=()=>{mute=!mute;store.set('mute',mute?1:0);$('mSnd').textContent=mute?'Activar sonido':'Quitar sonido'};$('mNew').onclick=()=>enter();
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});

/* ---------- BUCLE ---------- */
let last=0,hudT=0,saveT=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;T+=dt;
  if(playing&&speed&&!S.over){let left=dt*speed;while(left>1e-6){const q=Math.min(.05,left);step(q);left-=q}}
  if(goal){const f=calm?1:1-Math.exp(-dt*5);cam.x+=(goal.x-cam.x)*f;cam.y+=(goal.y-cam.y)*f;cam.z+=(goal.z-cam.z)*f;if(Math.hypot(goal.x-cam.x,goal.y-cam.y)<1&&Math.abs(goal.z-cam.z)<.003)goal=null;fix()}
  else if(!playing&&!calm){cam.x=2150+Math.sin(T*.05)*650;cam.y=1330+Math.sin(T*.07)*160;fix()}
  if(draft&&press){const m=46,x=press.lx,y=press.ly,w=innerWidth,h=innerHeight,a=x<m?x-m:x>w-m?x-w+m:0,b=y<m?y-m:y>h-m?y-h+m:0;if(a||b){cam.x+=a*dt*9/cam.z;cam.y+=b*dt*9/cam.z;fix();drag(...toW(x,y))}}
  draw(dt);if(playing&&now-hudT>120){hudT=now;hud()}if(playing&&now-saveT>12000){saveT=now;save()}}
function boot(d){resize();addEventListener('resize',resize);bakeBase();cam.z=startZ();fix();
  if(d&&d.v==1&&!d.over){enter(d);if(d._z)goal=null;setSpeed(0);say('En pausa. Dale a reproducir para seguir.')}else{$('goOn').style.display=saved()?'':'none';show('start',true)}requestAnimationFrame(frame)}
window.claude?.hot?.snapshot(()=>playing&&S&&!S.over?{...S,_z:cam}:null);
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data);
/* guarda el juego completo en el aparato para abrirlo sin internet */
if('serviceWorker'in navigator&&(location.protocol=='https:'||location.hostname=='localhost')&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('off').textContent='Guardado en este aparato: ya funciona sin internet.'}).catch(()=>{});
window.ultimaTaza={get cam(){return cam},toS,setSpeed,get bakes(){return bakes},openSheet,get draft(){return draft}};
}
