'use strict';
{
const $=i=>document.getElementById(i), cv=$('c'), g=cv.getContext('2d',{alpha:false});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cw=0,ch=0,dpr=1,cam={x:2150,y:1240,z:1},pickC='lon',goal=null,auto=true,speed=0,playing=false,T=0,minZ=.3,bench=-1;
/* el prefijo es el de la v1 para conservar récord y sonido */
const store={get(k){try{return localStorage.getItem('ultima-taza-'+k)}catch{return null}},set(k,v){try{localStorage.setItem('ultima-taza-'+k,v)}catch{}},del(k){try{localStorage.removeItem('ultima-taza-'+k)}catch{}}};
const RED='#cf4a38', FONT='"Avenir Next",Avenir,system-ui,sans-serif';

/* récord y partida por ciudad; London usa las llaves de siempre */
const key=(k,id)=>k+(id=='lon'?'':'-'+id), bestOf=id=>+store.get(key('best',id))||0, openC=id=>{const n=CITIES[id].need;return!n||bestOf(n[0])>=n[1]};
/* ---------- MAPA EN MOSAICOS: se pinta una vez por zona y solo se copia en cada cuadro ---------- */
const TS=512,LV=[.5,1,2,3.4],tiles=new Map(),pool=[];let baseC=null,tick=0,bakes=0;
/* cambiar de ciudad: se repinta el mapa y se tira lo que era de la otra */
function useCity(id){if(!loadCity(id))return;tiles.clear();bikeG.clear();rpath.length=0;hint.g=hint.p=null;for(const p of PPL)p.a=-1;bakeBase();document.querySelector('#top h1').textContent=CT.n.toUpperCase();document.querySelector('#top h1').className=CT.n.length>7?'long':'';cv.setAttribute('aria-label','Map of '+CT.n)}
const shopOn=()=>$('shop').className.includes('on');
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* el mapa tiene dos juegos de mosaicos: día y noche. Solo en el atardecer se pintan los dos, uno sobre otro */
let baseN=null;
function bakeOne(c,n){c=c||mk(W*.5,H*.5);const q=c.getContext('2d',{alpha:false});q.setTransform(.5,0,0,.5,0,0);paint(q,0,0,W,H,n);return c}
function bakeBase(){baseC=bakeOne(baseC,0);baseN=bakeOne(baseN,1)}
function tile(l,x,y,ok,nt){const k=nt*1e8+l*1e6+y*1e3+x;let t=tiles.get(k);if(t){t.u=tick;return t.c}if(!ok())return null;
  const c=pool.pop()||mk(TS,TS),q=c.getContext('2d',{alpha:false}),s=LV[l],n=TS/s;q.setTransform(s,0,0,s,-x*TS,-y*TS);paint(q,x*n,y*n,(x+1)*n,(y+1)*n,nt);bakes++;tiles.set(k,{c,u:tick});
  if(tiles.size>(cw*ch>4e6?120:64)){let o=null,m=1e12;for(const[a,b]of tiles)if(b.u<m){m=b.u;o=a}pool.push(tiles.get(o).c);tiles.delete(o)}return c}
function drawMap(nt){const s=cam.z*dpr,ox=cw/2-cam.x*s,oy=ch/2-cam.y*s,l=s<=.62?0:s<=1.35?1:s<=2.6?2:3;tick++;
  const t0=performance.now();let made=0;const ok=()=>made++==0||performance.now()-t0<5;
  const lay_=(B,d)=>{if(!l){g.drawImage(B,ox,oy,W*s,H*s);return}
  const n=TS/LV[l],x0=Math.max(0,Math.floor(-ox/s/n)),y0=Math.max(0,Math.floor(-oy/s/n)),x1=Math.min(Math.ceil(W/n)-1,Math.floor((cw-ox)/s/n)),y1=Math.min(Math.ceil(H/n)-1,Math.floor((ch-oy)/s/n));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const a=Math.floor(ox+x*n*s),b=Math.floor(oy+y*n*s),w=Math.floor(ox+(x+1)*n*s)-a,h=Math.floor(oy+(y+1)*n*s)-b,c=tile(l,x,y,ok,d);
    if(c)g.drawImage(c,a,b,w,h);else g.drawImage(B,x*n*.5,y*n*.5,n*.5,n*.5,a,b,w,h)}};
  if(nt<1)lay_(baseC,0);if(nt>0){g.globalAlpha=nt;lay_(baseN,1);g.globalAlpha=1}}

/* ---------- SPRITES ---------- */
const SP={},SS=4;
function sprite(k,w,h,f){if(SP[k])return SP[k];const c=mk(w*SS,h*SS),q=c.getContext('2d');q.scale(SS,SS);q.translate(w/2,h/2);f(q);c.w=w;c.h=h;return SP[k]=c}
const put=(c,x,y,k=1)=>g.drawImage(c,x-c.w*k/2,y-c.h*k/2,c.w*k,c.h*k);
/* símbolo de cada tipo: rombo = kiosk, círculo = café, hexágono = tasting room */
function sym(q,k,r){q.beginPath();if(k==1)q.arc(0,0,r,0,7);else if(!k){const a=r*1.18;q.moveTo(0,-a);q.lineTo(a,0);q.lineTo(0,a);q.lineTo(-a,0);q.closePath()}else{const a=r*1.12;for(let i=0;i<6;i++){const t=i*1.0472+.5236;q.lineTo(a*Math.cos(t),a*Math.sin(t))}q.closePath()}}
/* un café es su taza vista desde arriba: el platito con la forma de su tipo, el borde del color de su ruta y el café que se va acabando */
const saucer=(k,n)=>sprite('p'+k+(n?'n':''),64,64,q=>{q.lineJoin='round';q.save();q.translate(2.5,3.5);sym(q,k,22);q.fillStyle=n?'rgba(0,0,0,.35)':'rgba(110,84,50,.24)';q.fill();q.restore();sym(q,k,22);q.fillStyle=n?'#efe3cc':'#fffdf6';q.fill()});
const cupSpr=(k,c)=>sprite('t'+k+c,64,64,q=>{q.lineJoin='round';q.lineCap='round';q.strokeStyle=c;q.lineWidth=3.4;q.beginPath();q.arc(13.5,-13.5,5.2,-2.5,1);q.stroke();sym(q,k,15.6);q.fillStyle='#ece0ca';q.fill();q.lineWidth=3;q.stroke()});
const CUP='#43291b',shopSprite=k=>sprite('k'+k,64,64,q=>{q.drawImage(saucer(k),-32,-32,64,64);q.drawImage(cupSpr(k,INK),-32,-32,64,64);sym(q,k,11.5);q.fillStyle=CUP;q.fill()});
/* el lote de un café, limpio de techos; las mesitas en las esquinas dicen cuánto ha crecido */
const plot=(z,n)=>sprite('l'+z+(n?'n':''),104,104,q=>{const P=n?DARK:DAY;rr(q,-34,-33,74,74,10,P.cast);rr(q,-37,-37,74,74,10,P.D);rr(q,-37,-37,74,73,10,P.L);rr(q,-35.500,-35,71,70,9,P.block);for(let i=0;i<z*2;i++){const x=i%2?28:-28,y=i<2?-27:16;rr(q,x-7.500,y-2,3.200,4,1.200,n?'#8d8071':'#b39c79');rr(q,x+4.300,y-2,3.200,4,1.200,n?'#8d8071':'#b39c79');disc(q,x,y,3.600,n?'#d8c7a8':'#fff');q.strokeStyle=n?'#8d8071':'#b39c79';q.lineWidth=1.200;q.beginPath();q.arc(x,y,3.600,0,7);q.stroke()}});
/* mesas de un café que ya creció: una por lado y luego otra pareja */
const bikeSpr=()=>sprite('bike',30,20,q=>{rr(q,-10,-5,20,10,5,'#fff');disc(q,-5.5,0,3.4,INK);disc(q,5.5,0,3.4,INK);disc(q,-5.5,0,1.7,'#fff');disc(q,5.5,0,1.7,'#fff');rr(q,-3,-1.3,6,2.6,1,'#3f8a63')});
const bikeG=new Map(),bikeGeo=b=>{const k=b.a*1000+b.b;let G=bikeG.get(k);if(!G){const p=path(S.shops[b.a].d,S.shops[b.b].d);if(!p)return null;bikeG.set(k,G=lay(p,[0,p.length-1],0))}return G};
const reach=i=>S.shops.map((s,j)=>j).filter(j=>inHub(i,j));
const waitSprite=k=>sprite('w'+k,64,64,q=>{q.lineJoin='round';sym(q,k,19);q.fillStyle='#fffdf6';q.fill();q.strokeStyle='#8a7a66';q.lineWidth=2.2;q.setLineDash([4.5,3.8]);q.stroke()});
const lostSprite=()=>sprite('lost',64,64,q=>{rr(q,-16,-16,32,32,7,'#8a849c');q.fillStyle='#fff';q.fillRect(-8,-8,16,3.6);q.fillRect(-1.8,-8,3.6,17)});
const beanSprite=c=>sprite('b'+c,20,24,q=>{q.rotate(.5);q.fillStyle='#fff';q.beginPath();q.ellipse(0,0,6.8,9.2,0,0,7);q.fill();q.fillStyle=c;q.beginPath();q.ellipse(0,0,5.2,7.6,0,0,7);q.fill();q.strokeStyle='rgba(255,255,255,.85)';q.lineWidth=1.3;q.beginPath();q.moveTo(.5,-7);q.bezierCurveTo(-3,-2,3,2,-.5,7);q.stroke()});
/* la tostaduría es la única pieza con detalle; comparte trazos con las ilustraciones (art.js) */
const COF='#6b4226';
const millSprite=()=>sprite('mill',120,120,q=>{q.save();q.translate(-3,4);q.fillStyle='rgba(70,58,40,.2)';for(const i of[0,1,2,4])q.fill(new Path2D(MILL[i][0]));q.restore();for(const[d,c]of MILL){if(c){q.fillStyle=c;q.fill(new Path2D(d))}else{q.strokeStyle='rgba(255,255,255,.45)';q.lineWidth=2.6;q.lineCap='round';q.stroke(new Path2D(d))}}});
const cartSpr=f=>sprite('cart'+f,40,24,q=>{rr(q,-16,-8,32,16,4.500,'#fff');rr(q,-14.500,-6.500,21,13,2.500,'#5b7a83');rr(q,8,-6,6.500,12,2.500,INK);if(f)for(const[x,y]of[[-10,-2.600],[-4,2.600],[1.500,-2.600]])disc(q,x,y,3,'#a9c07f')});
const cartG=[];const cartGeo=i=>{const h=S.homes[i],w=path(S.mill[2],h.d);if(!w)return null;const c=cartG[i];return c&&c.w==w?c.G:(cartG[i]={w,G:lay(w,[0,w.length-1],0)}).G};
const homeSprite=n=>sprite('home'+(n?'n':''),124,124,q=>{q.save();q.translate(4,5);q.fillStyle=n?'rgba(0,0,0,.4)':'rgba(110,84,50,.26)';for(const i of[1,3,4])q.fill(new Path2D(HOUSE[i][0]));q.restore();for(const[d,c]of HOUSE){q.fillStyle=n&&c==INK?'#15100e':c;q.fill(new Path2D(d))}for(const x of DOORS)rr(q,x-9,33,18,12,[2,2,0,0],n?'#f0c777':CREAM);
  for(const s of[-1,1])rr(q,s*TUBE.x-TUBE.w/2-2.200,TUBE.y-2.200,TUBE.w+4.400,TUBE.h+4.400,TUBE.w/2+2,CREAM);disc(q,...DRUM,17.500,CREAM)});
/* la camioneta desde arriba: cabina, parabrisas y una caja abierta donde se ven los granos */
const vanBody=(q,c)=>{rr(q,-14,-7.500,29,17,4.500,'rgba(60,40,20,.22)');for(const x of[-9.500,5.500])for(const y of[-8.600,6.600])rr(q,x,y,5.500,2.200,1,INK);rr(q,-15.500,-8,31,16,4.500,'#fffdf6');rr(q,-14.200,-6.700,28.400,13.400,3.500,c);rr(q,4.200,-5,4.300,10,1.500,'#fffdf6');rr(q,-12.400,-4.900,14.400,9.800,1.800,'#fff3dd')};
const vanSprite=r=>sprite('v'+r,38,24,q=>vanBody(q,RCOL[r]));
const vanInk=()=>sprite('vi',38,24,q=>vanBody(q,INK));
/* lo que lleva: un montón de granos que crece desde la cabina hacia atrás */
const cargo=(f,z)=>{if(f<=0)return;const w=12.400*Math.min(1,f);rr(g,1-w,-3.900,w,7.800,1.200,'#6b4226');if(z>.8){g.fillStyle='#a5714a';for(let i=0;i<w/3.400;i++)for(const y of[-1.900,1.900]){g.beginPath();g.ellipse(-.800-i*3.400,y,1.300,.900,.5,0,7);g.fill()}}};
const beam=()=>sprite('beam',90,50,q=>{const a=q.createLinearGradient(-45,0,45,0);a.addColorStop(0,'rgba(255,220,150,.55)');a.addColorStop(1,'rgba(255,220,150,0)');q.fillStyle=a;q.beginPath();q.moveTo(-45,-5);q.lineTo(45,-22);q.lineTo(45,22);q.lineTo(-45,5);q.closePath();q.fill()});
/* lo que dice una entrega: estrella = calidad, hoja = frescura. Se llenan según lo que llegó */
const STAR=new Path2D('M0-9.500l2.800 6 6.500.8-4.800 4.500 1.300 6.500L0 5.100-5.800 8.300l1.300-6.500L-9.300-2.700l6.500-.8z'),LEAF=new Path2D('M8.500-8.500C-3-9.500-9-4-8 3.500c.4 2.600 2 4.500 4 5C5 9 10 2 8.500-8.500z');
const gem=(x,p,f,c)=>{g.save();g.translate(x,0);g.lineJoin='round';g.strokeStyle='#fffdf6';g.lineWidth=5.500;g.stroke(p);g.fillStyle='#eadfc9';g.fill(p);g.save();g.clip(p);g.fillStyle=c;g.fillRect(-11,10-20*f,22,21);g.restore();g.strokeStyle=INK;g.lineWidth=1.500;g.stroke(p);g.restore()};
/* de día el color de la ruta; de noche, el mismo más claro para que brille */
const RNITE=['#ff8a66','#6fb0e0','#7fce90','#ffc154','#bd9add','#62cfcd','#f291b9'],rc=(r,nt)=>nt>.5?RNITE[r]:RCOL[r];
/* lo que se ve se acerca poco a poco a lo que es: nada brinca */
const near_=new Map(),ez=(k,v,dt)=>{let a=near_.get(k);if(a==null||calm||Math.abs(v-a)<.002)a=v;else a+=(v-a)*(1-Math.exp(-dt*7));near_.set(k,a);return a};
/* calles a la vista mientras se dibuja */
let netK='',netP=null;const net=()=>{const k=CT.id+shut.join('').length+(S.ev&&S.ev.k=='bridge'?S.ev.b:'');if(k!=netK){netK=k;netP=new Path2D();for(let a=0;a<NN;a++)if(!shut[a])for(const[b]of adj[a])if(b>a&&!shut[b]){netP.moveTo(nx[a],ny[a]);netP.lineTo(nx[b],ny[b])}}return netP};
const glow=()=>sprite('glow',120,120,q=>{const a=q.createRadialGradient(0,0,2,0,0,60);a.addColorStop(0,'rgba(255,205,120,.8)');a.addColorStop(.35,'rgba(255,180,90,.25)');a.addColorStop(1,'rgba(255,160,60,0)');q.fillStyle=a;q.fillRect(-60,-60,120,120)});
const boatSpr=()=>sprite('boat',70,30,q=>{q.fillStyle=INK;q.beginPath();q.moveTo(-28,-8);q.lineTo(14,-8);q.quadraticCurveTo(28,-4,31,0);q.quadraticCurveTo(28,4,14,8);q.lineTo(-28,8);q.closePath();q.fill();rr(q,-24,-5,11,10,2,'#fff');for(let i=0;i<3;i++)rr(q,-9+i*8,-4.5,6.4,9,2,i&1?'#c9ad82':'#dcc39b')});

/* ---------- CÁMARA: se abre sola con la ciudad hasta que mueves el mapa ---------- */
function resize(){dpr=Math.min(2,devicePixelRatio||1);const w=innerWidth,h=innerHeight;cw=cv.width=Math.round(w*dpr);ch=cv.height=Math.round(h*dpr);minZ=Math.max(w/W,h/H);fix()}
function fix(){cam.z=clamp(cam.z,minZ,2);const a=cw/dpr/2/cam.z,b=ch/dpr/2/cam.z;cam.x=clamp(cam.x,a,W-a);cam.y=clamp(cam.y,b,H-b)}
const toW=(x,y)=>[cam.x+(x-cw/dpr/2)/cam.z,cam.y+(y-ch/dpr/2)/cam.z], toS=(x,y)=>[(x-cam.x)*cam.z+cw/dpr/2,(y-cam.y)*cam.z+ch/dpr/2];
function zoomAt(x,y,f){const[a,b]=toW(x,y);cam.z=clamp(cam.z*f,minZ,2);cam.x=a-(x-cw/dpr/2)/cam.z;cam.y=b-(y-ch/dpr/2)/cam.z;goal=null;fix()}
const fly=(x,y,z)=>{goal={x,y,z:z||cam.z}};
const startZ=()=>innerWidth<640?.6:clamp(Math.min(innerWidth/1300,innerHeight/640),.55,1.1);
const mark=()=>clamp(.6/cam.z,1,1.75);
function frameCity(){let a=1e9,b=1e9,c=-1e9,d=-1e9;const p=(x,y)=>{a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)};for(const h of S.homes)p(h.x*C+50,h.y*C+50);for(const s of S.shops)if(!s.lost)p(s.x,s.y);if(S.mill&&!(CASH()&&S.homes.length>1))p(S.mill[0]*C+50,S.mill[1]*C+50);
  const w=innerWidth,h=innerHeight,z=clamp(Math.min((w-(CT.open?120:70))/(c-a+1),(h-150)/(d-b+1)),Math.max(minZ,.3),startZ());goal={x:(a+c)/2,y:(b+d)/2-28/z,z,slow:1}}

/* ---------- SONIDO ---------- */
let ac=null,mute=store.get('mute')=='1',lastN=0;
function note(f,v=.05,d=.35,ty='triangle'){if(mute||!ac||ac.state!='running')return;const t=ac.currentTime;if(t-lastN<.05)return;lastN=t;const o=ac.createOscillator(),a=ac.createGain();o.type=ty;o.frequency.value=f;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}
const wake=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!='running')ac.resume()}catch{}};
const PENTA=[261.6,293.7,329.6,392,440,523.3,587.3,659.3];

/* ---------- AVISOS DE LA SIMULACIÓN ---------- */
const GREEN='#3f8a63',fx=[],rpath=[];let noteT=0,dirtyUI=1;
function say(m,bad,at=-1){const n=$('note');n.textContent=m;const go=at!=-1;n.className='on'+(bad?' bad':'')+(go?' go':'');n.at=at;noteT=T+(go?6.5:4.2)}
/* el aviso de Titan y los puntos rojos llevan al café perdido */
const visit=i=>{if(!playing||S.over||S.place||!S.shops[i]||!S.shops[i].lost)return;$('note').className='';openSheet('shop',i)};
$('note').onclick=()=>{const n=$('note');if(!n.className.includes('go'))return;if(n.at=='home'){if(playing&&!S.over)openSheet('home',n.bl)}else if(n.at!='mill')visit(n.at);else if(playing&&!S.over&&!S.place)openBench(n.bl)};
$('lives').onclick=()=>{const l=S.shops.map((s,i)=>i).filter(i=>S.shops[i].lost),q=sheet&&sheet.k=='shop'?l.indexOf(sheet.i):-1;if(l.length)visit(l[(q+1)%l.length])};
/* encuadra el café de Titan y a sus vecinos en el espacio que deja libre el panel */
function frameTitan(i){const o=S.shops[i],l=[o,...nearOf(i).map(j=>S.shops[j])],r=$('sheet').getBoundingClientRect(),side=innerHeight<500,X0=36,X1=(side?r.left:innerWidth)-36,Y0=safeT+22,Y1=(side?innerHeight:r.top)-36;
  if(l.every(s=>{const[x,y]=toS(s.x,s.y);return x>X0&&x<X1&&y>Y0&&y<Y1}))return;const xs=l.map(s=>s.x),ys=l.map(s=>s.y),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
  const z=clamp(Math.min(cam.z,(X1-X0)/(b-a+1),(Y1-Y0)/(d-c+1)),minZ,2),w=innerWidth/2/z,h=innerHeight/2/z;auto=false;goal={x:clamp((a+b)/2-((X0+X1)/2-innerWidth/2)/z,w,W-w),y:clamp((c+d)/2-((Y0+Y1)/2-innerHeight/2)/z,h,H-h),z}}
let tags=[];
window.onSim=(k,a)=>{
  if(a&&a.r==-1)a.c='#3f8a63';
  if(k=='load'){const h=S.homes[S.routes[a.r].home],l=inDock(S.routes[a.r].home),m=mark(),d=dockAt(h,l.indexOf(a),l.length,m);bit(h.x*C+50+TUBE.x*m,h.y*C+50+14*m,d[0],d[1],'#7a4a2a');return}
  if(k=='green'){const i=S.homes.indexOf(a),G=cartGeo(i);if(G){const p=posAt(G,G.len);backs.push({i,s:G.len});for(let q=0;q<6;q++)bit(p[0],p[1],a.x*C+50-TUBE.x*mark(),a.y*C+50,'#8fb35f',q*.09)}return}
  if(k=='drop'){const s=S.shops[a.i];tags[a.i]={t:T,q:s.q100,f:a.f,bad:s.q100<ask(s)};if(a.r>=0){const G=geo[a.r],q=G&&S.routes[a.r].stops.indexOf(a.i)+1;if(q)for(let n=0;n<Math.min(5,a.got);n++)bit(G.X[G.at[q]],G.Y[G.at[q]],s.x,s.y,'#7a4a2a',n*.08)}if(a.first){fx.push({x:s.x,y:s.y,t:T,c:a.c||RCOL[a.r],big:1});[0,1,2].forEach(i=>setTimeout(()=>note(PENTA[(a.i+i*2)%8],.05,.5),i*80))}else{fx.push({x:s.x,y:s.y,t:T,c:a.c||RCOL[a.r]});note(PENTA[(a.i*3+a.got)%8],.035)}}
  else if(k=='batch'){a.puff=T}
  else if(k=='shop'&&playing){note(523,.045,.6);const s=S.shops[a];fx.push({x:s.x,y:s.y,t:T,c:RED,big:1});if(auto)frameCity();if(s.k==2&&S.shops.filter(q=>q.k==2).length==1)say(picky(s)?`A tasting room. It only takes quality ${ask(s)} or more.`:`A tasting room. It asks for quality ${ask(s)}.`)}
  else if(k=='lost'){say(S.lost<3?`Titan took ${S.shops[a].n}. Tap to win it back.`:`Titan took ${S.shops[a].n}.`,1,S.lost<3?a:-1);note(130,.12,1,'sawtooth');dirtyUI=1;if(sheet&&sheet.k=='shop'&&sheet.i==a)closeSheet()}
  else if(k=='back'){const s=S.shops[a],m=onRoute(a)?`${s.n} is yours again.`:`${s.n} is yours again. Draw a route to it.`;fx.push({x:s.x,y:s.y,t:T,c:GREEN,big:1});[0,2,4,7].forEach((q,i)=>setTimeout(()=>note(PENTA[q],.05,.5),i*90));dirtyUI=1;if(S.cards||shopOn())pend=m;else{say(m);save()}if(sheet&&sheet.k=='shop'&&sheet.i==a)openSheet('shop',a)}
  /* Istanbul: se acabó un grano, o un tasting room regresó el café */
  else if(k=='dry'){const i=S.blends.findIndex((B,j)=>B.mix.some(m=>m[0]==a)&&S.homes.some(h=>h.bl==j));if(i>=0){say(`No ${BEANS[a].n} left. Cerrado fills in. Tap to change the blend.`,1,'mill');$('note').bl=i;note(196,.07,.6)}}
  else if(k=='sent'){const s=S.shops[a];if(!(s.st>S.t)){s.st=S.t+40;say(`${s.n} sent back coffee of ${s.q100}. It takes ${ask(s)} or more.`,1);note(196,.07,.6)}}
  else if(k=='over_'){if(!(a.told>S.t)&&!a.auto){a.told=S.t+90;say(a.heat==2?`${a.n} is burning its coffee. Tap to lower the heat.`:`${a.n} is past the line. Coffee goes stale.`,1,'home');$('note').bl=S.homes.indexOf(a);note(196,.06,.5)}}
  else if(k=='grow'){const s=S.shops[a];fx.push({x:s.x,y:s.y,t:T,c:'#3f8a63',big:1});note(784,.045,.6);if(!S.grew){S.grew=1;say(`${s.n} is growing. It will sell more cups.`)}}
  else if(k=='geo'){rpath[a]=null;dirtyUI=1;if(sheet&&sheet.k=='route'&&!S.routes[sheet.i].on)closeSheet()}
  else if(k=='hub'){const s=S.shops[a];fx.push({x:s.x,y:s.y,t:T,c:'#3f8a63',big:1});[0,2,4].forEach((q,i)=>setTimeout(()=>note(PENTA[q],.05,.4),i*90));say(`${s.n} now has bikes. Keep it well stocked.`);save()}
  else if(k=='bridge')bikeG.clear();
  else if(k=='event')say(a.m,a.k!='rush');
  else if(k=='home'){const h=S.homes[a];spots=null;backs=[];say(`${h.n} Roastery is open. Drag a route from it.`);[0,2,4].forEach((q,i)=>setTimeout(()=>note(PENTA[q],.05,.5),i*90));fx.push({x:h.x*C+50,y:h.y*C+50,t:T,c:GREEN,big:1});dirtyUI=1;if(auto)frameCity();save()}
  else if(k=='beans')pend=CT.gad=='sacks'?'New sacks are at the Blend House.':'New beans at the Blend House. Trucks are taking them to your roasteries.';
  else if(k=='month'){save();if(CASH()){say(`${MONTHS[(S.month+11)%12]}: you made ${usd(S.was)}.`);note(660,.05,.5);dirtyUI=1}else boatIn()}
  else if(k=='over')gameOver()};
let pend='';

/* ---------- LA CIUDAD VIVA: gente, tren, barcos y camiones. Todo es ambiente menos los camiones, que salen de la simulación ---------- */
let TT=0,gotOff=0,wasIn=false,dockW=null,dockI=0,dockS=1,backs=[],bits=[];
/* la gente camina a los cafés que tienen café; la que baja del tren también */
const PPL=Array.from({length:96},()=>({a:-1,f:0,l:1,P:null,v:11+Math.random()*9,o:(Math.random()<.5?-1:1)*(9+Math.random()*4),c:['#8a7a66','#a5795c','#6f7a88','#7d6a72','#9a6a4e'][Math.random()*5|0]}));
const seg=(p,x,y,X,Y)=>{p.x0=x;p.y0=y;p.x1=X;p.y1=Y;p.l=Math.hypot(X-x,Y-y)||1};
function born(p,x0,y0,x1,y1,live){p.P=null;let n=-1;if(gotOff>0&&RAIL){gotOff--;n=nearNode(RAIL.x+(Math.random()-.5)*160,RAIL.y+(Math.random()-.5)*120)}
  if(live.length&&(n>=0||Math.random()<.7)&&budget-->0){const s=pick(live);if(n<0)n=nearNode(s.x+(Math.random()-.5)*760,s.y+(Math.random()-.5)*760);const w=n<0?null:path(n,s.d);if(w&&w.length>1&&w.len<1500){p.P=w;p.s=s;p.i=1;p.a=w[0];seg(p,nx[w[0]],ny[w[0]],nx[w[1]],ny[w[1]]);p.f=0;return}}
  if(n<0)n=nearNode(x0+Math.random()*(x1-x0),y0+Math.random()*(y1-y0));if(n<0||!adj[n].length){p.a=-1;return}const m=pick(adj[n])[0];p.a=n;p.b=m;seg(p,nx[n],ny[n],nx[m],ny[m]);p.f=Math.random()}
let budget=0;
function people(dt,x0,y0,x1,y1){budget=2;if(pcache.size>5000)flushPaths();const live=S?S.shops.filter(s=>s.open&&!s.lost&&s.num>0&&s.x>x0-200&&s.x<x1+200&&s.y>y0-200&&s.y<y1+200):[],r=Math.max(2.3,1.55/cam.z);
  for(const p of PPL){if(p.a<0){born(p,x0,y0,x1,y1,live);continue}p.f+=p.v*(p.P?1.5:1)*dt/p.l;
    if(p.f>=1){p.f=0;if(p.P){const w=p.P,s=p.s;if(p.i<w.length-1){seg(p,nx[w[p.i]],ny[w[p.i]],nx[w[p.i+1]],ny[w[p.i+1]]);p.i++}else if(p.i<w.length&&s.open&&s.num>0&&!s.lost){p.i=w.length;seg(p,p.x1,p.y1,s.x,s.y)}else{p.a=-1;continue}}
      else{const o=p.a;p.a=p.b;const n=adj[p.a];if(!n.length){p.a=-1;continue}let m=n[Math.random()*n.length|0][0];if(m==o&&n.length>1)m=n.find(q=>q[0]!=o)[0];p.b=m;seg(p,nx[p.a],ny[p.a],nx[m],ny[m])}}
    const in_=p.P&&p.i==p.P.length,o=in_?p.o*(1-p.f):p.o,X=p.x0+(p.x1-p.x0)*p.f-(p.y1-p.y0)/p.l*o,Y=p.y0+(p.y1-p.y0)*p.f+(p.x1-p.x0)/p.l*o;if(X<x0-60||X>x1+60||Y<y0-60||Y>y1+60){if(!p.P||Math.random()<.01)p.a=-1;continue}
    g.fillStyle=p.c;g.beginPath();g.arc(X,Y,r,0,7);g.fill()}}
/* el tren entra, espera, baja gente y se va */
const carS=()=>sprite('car',26,60,q=>{rr(q,-9,-27,18,54,5,'#fbf9f4');rr(q,-7.500,-25.500,15,51,4,INK);for(let i=0;i<3;i++)rr(q,-5,-20+i*14,10,10,2,'#e2b04a')});
function train(vis){if(!RAIL)return;const u=(TT%30)/30,d=RAIL.up?-1:1,L=Math.abs(RAIL.y-(RAIL.up?0:H))+260;let s=-1;if(u<.3)s=L*(1-u/.3)**2;else if(u<.5)s=0;else if(u<.8)s=L*((u-.5)/.3)**2;const here=u>=.3&&u<.5;if(here&&!wasIn)gotOff=14;wasIn=here;if(s<0)return;
  for(let i=0;i<4;i++){const y=RAIL.y+d*(30+s+i*57);if(vis(RAIL.x,y,60))put(carS(),RAIL.x,y)}}
/* el muelle de la Blend House: el punto del agua más cercano */
function findDock(){let m=1e12;dockW=null;if(!S.mill)return;const x=S.mill[0]*C+50,y=S.mill[1]*C+50;for(const w of WW)for(let i=3;i<w.n-3;i++){const d=(w.X[i]-x)**2+(w.Y[i]-y)**2;if(d<m){m=d;dockW=w;dockI=i}}const w=dockW,i=dockI;dockS=Math.sign((w.X[i+1]-w.X[i-1])*(y-w.Y[i])-(w.Y[i+1]-w.Y[i-1])*(x-w.X[i]))||1}
function onWater(w,q,off,rev){const i=clamp(q|0,1,w.n-3),f=clamp(q-i,0,1),dx=w.X[i+1]-w.X[i-1],dy=w.Y[i+1]-w.Y[i-1],m=Math.hypot(dx,dy)||1;return[w.X[i]+(w.X[i+1]-w.X[i])*f-dy/m*off,w.Y[i]+(w.Y[i+1]-w.Y[i])*f+dx/m*off,Math.atan2(dy,dx)+(rev?Math.PI:0)]}
const skiff=c=>sprite('sk'+c,44,22,q=>{q.fillStyle='#fbf9f4';q.beginPath();q.moveTo(-16,-6);q.lineTo(8,-6);q.quadraticCurveTo(18,-3,19,0);q.quadraticCurveTo(18,3,8,6);q.lineTo(-16,6);q.closePath();q.fill();rr(q,-11,-3.500,14,7,2,c)});
const floatAt=(p,sp,k)=>{const h=[];g.save();g.translate(p[0],p[1]);g.rotate(p[2]);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.6;g.lineCap='round';g.beginPath();const w=sp.w*k*.42;g.moveTo(-w,-3*k);g.lineTo(-w-16*k,-9*k);g.moveTo(-w,3*k);g.lineTo(-w-16*k,9*k);if(speed)g.stroke();put(sp,0,0,k);g.restore()};
function boats(vis,k){WW.forEach((w,j)=>{const big=w.w>50;for(let i=0;i<(big?2:1);i++){const L=w.L||(w.L=(()=>{let t=0;for(let q=1;q<w.n;q++)t+=Math.hypot(w.X[q]-w.X[q-1],w.Y[q]-w.Y[q-1]);return t})()),rev=(i+j)&1;let q=(TT*(34+i*11)/L+i*.53+j*.31+.2)%1;const a=Math.min(1,q*14,(1-q)*14);if(rev)q=1-q;const p=onWater(w,q*(w.n-4)+1,(rev?-1:1)*w.w*(big?.45:.3),rev);if(!vis(p[0],p[1]))continue;g.globalAlpha=a;floatAt(p,skiff(['#cf4a38','#35607f','#d98a2b'][(i+j)%3]),big?1.05:.8);g.globalAlpha=1}});
  /* el barco de los granos: descarga en la Blend House tres veces al mes */
  if(!S||!playing||!dockW)return;const w=dockW,u=S.mt/(MONTH/3)%1,I=dockI,n=w.n-3,near=w.w*.62*dockS;let q=I,o=1;if(u>=.18&&u<.55){const e=((u-.18)/.37)**2;q=I+(n-I)*e;o=Math.max(0,1-e*14)}else if(u>=.6){const e=1-(1-(u-.6)/.4)**2;q=1+(I-1)*e;o=Math.max(0,1-(1-e)*14)}else if(u>=.55)return;
  const p=onWater(w,q,near*o,false);if(vis(p[0],p[1])){g.save();if(u<.18){g.translate(p[0],p[1]);g.rotate(p[2]);put(boatSpr(),0,0,clamp(w.w/62,.6,1.1)*Math.min(k,1.25))}else{g.restore();g.save();floatAt(p,boatSpr(),clamp(w.w/62,.6,1.1)*Math.min(k,1.25))}g.restore()}
  if(u<.16&&!calm){const X=S.mill[0]*C+50,Y=S.mill[1]*C+50;for(let i=0;i<4;i++){const f=(TT*.7+i/4)%1;disc(g,p[0]+(X-p[0])*f,p[1]+(Y-p[1])*f-Math.sin(f*3.14)*16,5.500*k,'#fbf9f4');disc(g,p[0]+(X-p[0])*f,p[1]+(Y-p[1])*f-Math.sin(f*3.14)*16,4*k,'#7fa05a')}}}
/* los puentes van encima de los barcos */
function decks(vis,nt){PAL=nt>.5?DARK:DAY;for(const b of bridges){const x=(b.x0+b.x1)/2,y=(b.y0+b.y1)/2;if(!vis(x,y,200)||x<320||y<320||x>W-320||y>H-320)continue;deckPaint(g,b)}PAL=DAY}
/* granitos que se ven pasar: de la tostaduría a la camioneta, de la camioneta al café, del camión a la tostaduría */
const bit=(x,y,X,Y,c,w=0)=>{if(bits.length<90&&!calm)bits.push({x,y,X,Y,c,t:T+w})};
function drawBits(k){for(let i=bits.length-1;i>=0;i--){const b=bits[i],f=(T-b.t)/.34;if(f<0)continue;if(f>=1){bits.splice(i,1);continue}const x=b.x+(b.X-b.x)*f,y=b.y+(b.Y-b.y)*f-Math.sin(f*3.14)*14*k;g.save();g.translate(x,y);g.rotate(b.t*9+f*4);g.scale(k,k);g.fillStyle='#fffdf6';g.beginPath();g.ellipse(0,0,6,4.600,0,0,7);g.fill();g.fillStyle=b.c;g.beginPath();g.ellipse(0,0,4.700,3.300,0,0,7);g.fill();g.restore()}}
/* andén: cada camioneta se mete de reversa a una puerta; si ya hay tres, las demás esperan a los lados */
const DX=[0,1,-1,2,-2,3,-3],dockAt=(h,i,n,k)=>[h.x*C+50+DX[Math.min(i,6)]*28*k,h.y*C+50+58*k];
const inDock=hi=>S.vans.filter(v=>v.load&&S.routes[v.r].home==hi);

/* ---------- DIBUJO DE CADA CUADRO ---------- */
function linePath(G){const p=new Path2D(),n=G.X.length;p.moveTo(G.X[0],G.Y[0]);for(let i=1;i<n-1;i++)p.arcTo(G.X[i],G.Y[i],G.X[i+1],G.Y[i+1],17);p.lineTo(G.X[n-1],G.Y[n-1]);return p}
let sel=-1,alerts=[],hits=[];
function ring(x,y,r,f,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,-1.5708,-1.5708+6.2832*f);g.stroke()}
/* la tostaduría se lee sola: tubo izquierdo lo verde, tubo derecho lo tostado con su línea, y el tambor con la tanda que va */
const AMBER='#d98a2b',burning=h=>CASH()&&h.heat==2&&h.stock>freshMark(h)+.5;
const FLAME=new Path2D('M0-8c1 3 5.500 5 5.500 9.500a5.500 5 0 0 1-11 0C-5.500-1-3.500-2-3-4.500-1.800-3.500-1.300-2.500-1-1.500 0-4 .4-5.500 0-8z');
function tube(s,f,c,m,over){const{x,y,w,h}=TUBE,X=s*x-w/2;g.save();g.beginPath();g.roundRect(X,y,w,h,w/2);g.clip();g.fillStyle='#d9ccb4';g.fillRect(X,y,w,h);g.fillStyle=c;g.fillRect(X,y+h*(1-f),w,h*f);if(m!=null&&f>m){g.fillStyle=over;g.fillRect(X,y+h*(1-f),w,h*(f-m))}g.fillStyle='rgba(255,255,255,.22)';g.fillRect(X+2,y,2.600,h);g.restore();
  if(m!=null){const Y=y+h*(1-m);g.fillStyle='#fffdf6';g.fillRect(X-4.500,Y-2,w+9,4);g.fillStyle=INK;g.fillRect(X-3.500,Y-1,w+7,2)}}
function gaugeH(h,hi,dt){const cap=stockCap(h),m=freshMark(h)/cap,hot=burning(h);tube(-1,ez('g'+hi,clamp(h.green/greenCap(h),0,1),dt),h.green<1?RED:'#8fb35f');tube(1,ez('r'+hi,clamp(h.stock/cap,0,1),dt),'#6b4226',m,hot?RED:AMBER);
  const run=!resting(h)&&h.green>=1,p=CASH()?S.t*homeRate(h)/batch(h)%1:h.prog,c=beanMix(p,mixOf(h).roast);
  disc(g,...DRUM,14.500,'#e4d8c2');if(run){g.lineCap='butt';ring(DRUM[0],DRUM[1],14.700,Math.max(.02,p),h.heat==2?RED:AMBER,3.600)}disc(g,...DRUM,11.600,run?c:'#cbbda4');
  g.save();g.translate(...DRUM);if(run&&!calm)g.rotate(S.t*(.9+.6*h.heat)+hi);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.900;g.lineCap='round';g.beginPath();for(let i=0;i<3;i++){const t=i*2.094;g.moveTo(3*Math.cos(t),3*Math.sin(t));g.lineTo(8.500*Math.cos(t+.5),8.500*Math.sin(t+.5))}g.stroke();g.restore();
  /* el fuego: una, dos o tres flamas en la chimenea del techo */
  for(let i=0;i<=h.heat;i++){g.save();g.translate(-7*h.heat+i*14-1,-17.500);g.scale(.62,.62);g.fillStyle=h.heat==2?'#ff7a4d':'#f0b23c';g.fill(FLAME);g.restore()}}
/* un grano pasa de verde a su tueste conforme avanza la tanda */
const hexM=(a,b,f)=>'rgb('+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f)).join()+')',beanMix=(p,r)=>hexM('#b9c27a',ROAST[r],Math.min(1,p*1.15));
/* vista de calidad: cada café enseña la calidad y la frescura de lo que recibió; cada ruta se pinta según cómo llega el café */
let qv=store.get('qv')=='1';const QG='#2f7350',QA='#b8690f',QR='#c03c2b';
const qCol=(q,a)=>q>=a?QG:q>=a-10?QA:QR, fCol=f=>f>=.8?QG:f>=.6?QA:QR;
function plate(q,f,a){const T_=(t,y)=>{g.fillStyle='#fff';g.fillText(t,0,y)};g.textAlign='center';g.font=`700 21px ${FONT}`;
  rr(g,-32,-29,64,58,13,'#fbf9f4');g.beginPath();g.roundRect(-29,-26,58,26,[10,10,0,0]);g.fillStyle=qCol(q,a);g.fill();g.beginPath();g.roundRect(-29,1,58,25,[0,0,10,10]);g.fillStyle=fCol(f);g.fill();T_(q,-5.5);g.font=`700 18px ${FONT}`;T_(Math.round(f*100)+'%',20)}
/* hasta dónde llega fresco (80 %) y pasable (60 %) lo que sale ahora de su tostaduría */
function freshLine(r,p,lw){const h=S.homes[S.routes[r].home],c=brewOf(h).peak-h.old,v=vanSpeed();g.lineCap='butt';g.lineWidth=lw+2;for(const[col,m]of[[QR,0],[QA,18],[QG,9]]){const l=m?(c+m)*v:1e6;if(l<=0)continue;g.strokeStyle=col;g.setLineDash([l,1e6]);g.stroke(p)}g.setLineDash([]);g.lineCap='round'}
const wants=s=>!s.open||s.m<.7;
function draw(dt){const nt=playing&&S?night():0;
  g.setTransform(1,0,0,1,0,0);drawMap(nt);const s=cam.z*dpr;g.setTransform(s,0,0,s,cw/2-cam.x*s,ch/2-cam.y*s);
  const vw=cw/s/2,vh=ch/s/2,x0=cam.x-vw,y0=cam.y-vh,x1=cam.x+vw,y1=cam.y+vh,vis=(x,y,m=80)=>x>x0-m&&x<x1+m&&y>y0-m&&y<y1+m,k=mark(),dk=nt>.5;
  if(playing&&S){const e=dt*Math.min(2,speed);TT+=e;boats(vis,k);decks(vis,nt);train(vis);if(cam.z>.33)people(e,x0,y0,x1,y1)}
  if(nt>0&&cam.z>.34){g.globalCompositeOperation='lighter';g.globalAlpha=.55*nt;const q=glow(),i0=Math.max(3,Math.ceil(x0/C)),i1=Math.min(GW-3,Math.floor(x1/C)),j0=Math.max(3,Math.ceil(y0/C)),j1=Math.min(GH-3,Math.floor(y1/C));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if((i+j&1)&&adj[nI(i,j)].length>2)put(q,i*C,j*C,.5);g.globalCompositeOperation='source-over';g.globalAlpha=1}
  if(!S||!playing)return;
  const ev=S.ev;
  if(ev&&ev.k=='rush'){g.fillStyle='rgba(207,74,56,.07)';g.beginPath();g.arc(ev.x,ev.y,ev.r,0,7);g.fill();ring(ev.x,ev.y,ev.r-4*Math.sin(T*4),1,'rgba(207,74,56,.4)',2*k)}
  if(ev&&ev.k=='bridge'){const b=bridges[ev.b],x=(b.x0+b.x1)/2,y=(b.y0+b.y1)/2;disc(g,x,y,14*k,'#fff');disc(g,x,y,11.5*k,RED);rr(g,x-7*k,y-2*k,14*k,4*k,1,'#fff')}
  /* rutas: el tramo final entra hasta cada café */
  g.lineCap='round';g.lineJoin='round';const lw=8.5*clamp(.62/cam.z,1,1.45);
  if((draft||arm>1&&armK=='route')){g.strokeStyle=dk?'rgba(255,225,170,.2)':'rgba(255,255,255,.75)';g.lineWidth=4;g.stroke(net())}
  for(const o of S.shops)if(!o.lost&&vis(o.x,o.y,60)){const z=o.open?o.z||0:0;if(nt<1)put(plot(z),o.x,o.y);if(nt>0){g.globalAlpha=nt;put(plot(z,1),o.x,o.y);g.globalAlpha=1}}
  const stub=(x,y,X,Y,c)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()};
  for(let r=0;r<S.routes.length;r++){const G=geo[r],R=S.routes[r];if(!G||!R.on)continue;const p=rpath[r]||(rpath[r]=linePath(G));g.globalAlpha=draft&&draft.r==r?.25:sel>=0&&sel!=r?.4:1;
    if(sel==r){g.strokeStyle='#fffdf6';g.lineWidth=lw+7;g.stroke(p)}else if(!dk){g.strokeStyle='rgba(120,92,56,.2)';g.lineWidth=lw+3;g.stroke(p)}
    g.strokeStyle=rc(r,nt);g.lineWidth=lw;if(!vansOn(r))g.setLineDash([lw*1.6,lw*1.9]);if(qv&&vansOn(r))freshLine(r,p,lw);else g.stroke(p);g.setLineDash([]);const h=S.homes[R.home],sc=qv&&vansOn(r)?'#8a8171':rc(r,nt);stub(G.X[0],G.Y[0],h.x*C+50,h.y*C+50,sc);R.stops.forEach((i,q)=>{const a=G.at[q+1],o=S.shops[i];stub(G.X[a],G.Y[a],o.x,o.y,sc)})}g.globalAlpha=1;
  if(draft)drawDraft(lw);
  if(arm>1&&armK=='route'){const i=shopAt(arX,arY,1.4);if(i>=0&&!S.shops[i].lost){const o=S.shops[i];ring(o.x,o.y,34*k,1,routeOf(i)<0?GREEN:RED,4*k)}const c=RCOL[Math.max(0,S.routes.findIndex(q=>!q.on))],y=arY-30/cam.z;g.strokeStyle=c;g.lineWidth=7/cam.z;g.beginPath();g.moveTo(arX-18/cam.z,y+8/cam.z);g.lineTo(arX,y+8/cam.z);g.lineTo(arX,y-8/cam.z);g.lineTo(arX+18/cam.z,y-8/cam.z);g.stroke()}
  else if(arm>1){const r=vanAt(arX,arY);if(r>=0&&!full(r)){g.strokeStyle='#fff';g.lineWidth=lw+9;g.stroke(rpath[r]);g.strokeStyle=RCOL[r];g.lineWidth=lw+3;g.stroke(rpath[r])}g.save();g.translate(arX,arY-34/cam.z);g.scale(1.5/cam.z,1.5/cam.z);put(r>=0?vanSprite(r):vanInk(),0,0);g.restore()}
  /* furgonetas */
  const docks=S.homes.map((h,i)=>inDock(i)),later=[];
  const van1=v=>{const G=geo[v.r];if(!G)return;const p=posAt(G,v.s);let x=p[0]+v.jx,y=p[1]+v.jy;const hi=S.routes[v.r].home,l=docks[hi],h=S.homes[hi];if(v.k==null)v.k=v.load?1:0;v.k+=((v.load?1:0)-v.k)*Math.min(1,dt*7*Math.max(1,speed));if(v.k>.01){const d=dockAt(h,v.load?v.q=Math.max(0,l.indexOf(v)):v.q||0,l.length||1,k);x+=(d[0]-x)*v.k;y+=(d[1]-y)*v.k}if(!vis(x,y,40))return;const a=v.load?Math.PI/2:p[2]+(v.dir<0?Math.PI:0);if(v.a==null||calm)v.a=a;let d=a-v.a;d=Math.atan2(Math.sin(d),Math.cos(d));v.a+=d*Math.min(1,dt*(6+6*speed));
    g.save();g.translate(x,y);g.rotate(v.a);g.scale(k*1.08,k*1.08);if(dk&&!v.load){g.globalCompositeOperation='lighter';put(beam(),56,0);g.globalCompositeOperation='source-over'}put(vanSprite(v.r),0,0);cargo(v.g/vanCap(),cam.z*k);g.restore()};
  for(const v of S.vans)if(v.load||v.k>.3)later.push(v);else van1(v);
  /* hubs: hasta dónde llegan y las bicis en camino */
  if(CT.gad=='hub'){const f=target>=0&&S.shops[target].hub?target:sheet&&sheet.k=='shop'&&S.shops[sheet.i].hub?sheet.i:-1;
    S.shops.forEach((h,i)=>{if(h.lost||!(h.hub||S.place&&h.open))return;if(S.place&&!h.hub){ring(h.x,h.y,(30+4*Math.sin(T*5))*k,1,'#3f8a63',3*k);return}
      g.strokeStyle=f==i?'#3f8a63':'rgba(63,138,99,.55)';g.lineWidth=(f==i?3.5:2.2)*k;g.lineCap='round';g.setLineDash([1,8*k]);g.beginPath();for(const j of reach(i)){const o=S.shops[j];g.moveTo(h.x,h.y);g.lineTo(o.x,o.y)}g.stroke();g.setLineDash([])});
    for(const b of S.bikes){const G=bikeGeo(b);if(!G)continue;const p=posAt(G,b.s);if(!vis(p[0],p[1],30))continue;g.save();g.translate(p[0],p[1]);g.rotate(p[2]);put(bikeSpr(),0,0,.9*k);g.restore()}}
  /* el café de Titan que se está viendo: una línea a cada vecino, verde si ayuda */
  if(sheet&&sheet.k=='shop'&&S.shops[sheet.i].lost){const o=S.shops[sheet.i];g.lineCap='round';g.lineWidth=4*k;g.setLineDash([1,9*k]);for(const j of nearOf(sheet.i)){const s=S.shops[j],c=stocked(j)?GREEN:RED;g.strokeStyle=c;g.beginPath();g.moveTo(s.x,s.y);g.lineTo(o.x,o.y);g.stroke()}g.setLineDash([]);for(const j of nearOf(sheet.i)){const s=S.shops[j];ring(s.x,s.y,31*k,1,stocked(j)?GREEN:RED,3*k)}}
  /* Blend House y sus carritos de grano verde */
  if(S.mill){const[mx,my]=S.mill,x=mx*C+50,y=my*C+50;const truck=(i,s,full)=>{const G=cartGeo(i);if(!G)return;const p=posAt(G,clamp(s,0,G.len));if(!vis(p[0],p[1],30))return;g.save();g.translate(p[0],p[1]);g.rotate(p[2]+(full?0:Math.PI));put(cartSpr(full),0,0,k);g.restore()};S.homes.forEach((h,i)=>{if(h.cart!=null)truck(i,h.cart,1)});
    for(let i=backs.length-1;i>=0;i--){const b=backs[i];b.s-=230*dt*speed;if(b.s<=0||!S.homes[b.i])backs.splice(i,1);else truck(b.i,b.s,0)}
    if(vis(x,y,120)){if(nt){g.globalCompositeOperation='lighter';g.globalAlpha=nt*.6;put(glow(),x,y,1.6*k);g.globalCompositeOperation='source-over';g.globalAlpha=1}g.save();g.translate(x,y);g.scale(k,k);put(millSprite(),0,0,.92);if(S.fresh){const b=calm?0:Math.sin(T*3)*2.5;put(beanSprite('#7fa05a'),0,-52+b,1.3)}
      if(cam.z>.84){g.font=`600 ${Math.max(9.5,11/cam.z)/k}px ${FONT}`;g.textAlign='center';g.fillStyle=nt>.5?'#fff':'#6d6357';g.fillText('Blend House',0,54)}g.restore()}}
  /* tostadurías: el tambor gira con el color del tueste y el aro muestra las tazas listas */
  S.homes.forEach((h,hi)=>{const x=h.x*C+50,y=h.y*C+50;if(!vis(x,y,120))return;if(nt){g.globalCompositeOperation='lighter';g.globalAlpha=nt*.7;put(glow(),x,y,1.8*k);g.globalCompositeOperation='source-over';g.globalAlpha=1}
    g.save();g.translate(x,y);g.scale(k,k);g.scale(1.08,1.08);put(homeSprite(dk),0,0);gaugeH(h,hi,dt);
    if(!calm&&!resting(h))for(let i=0;i<=h.heat;i++){const q=(S.t*.3+i/(h.heat+1))%1;g.globalAlpha=(1-q)*.5;disc(g,25+q*13+Math.sin(q*6+i)*2,-50-q*26,3.5+q*7,burning(h)?'#4a4039':dk?'#a89a8c':'#9b8f80')}g.globalAlpha=1;
    if(qv){const c=cup(h);g.save();g.translate(0,4);plate(c.q,fresh(h.old,c.p),40);g.restore()}
    g.restore()});
  for(const v of later)if(!v.load||(v.q||0)<7)van1(v);drawBits(k);
  /* cafés */
  alerts=[];const pt=.5+.5*Math.sin(T*6),names=cam.z>.84;
  for(let i=0;i<S.shops.length;i++){const o=S.shops[i];if(!o.lost&&(!o.open||o.a>.2)&&(!vis(o.x,o.y,0)||(o.y-y0)*cam.z<safeT-34))alerts.push([o,i]);if(!vis(o.x,o.y,60))continue;const age=S.t-o.t,pop=age<.4&&!calm?.4+.6*Math.sin(Math.min(1,age/.4)*1.9)/.946:1;
    if(nt&&o.open&&!o.lost&&o.num>0){g.globalCompositeOperation='lighter';g.globalAlpha=nt*.6;put(glow(),o.x,o.y,1.1*k);g.globalCompositeOperation='source-over';g.globalAlpha=1}
    g.save();g.translate(o.x,o.y);const on=target==i||sheet&&sheet.k=='shop'&&sheet.i==i;g.scale(pop*k*(on?1.18:1),pop*k*(on?1.18:1));
    if(qv&&o.open&&!o.lost&&o.q100)plate(o.q100,o.f,ask(o));else if(o.lost){put(lostSprite(),0,0);if(o.tb>.01){g.lineCap='round';ring(0,0,25,1,'rgba(255,255,255,.8)',4);ring(0,0,25,o.tb,GREEN,4)}}else if(!o.open){put(waitSprite(o.k),0,0);if(o.a>.02){g.lineCap='round';ring(0,0,24,1,'rgba(207,74,56,.2)',4);ring(0,0,24,Math.min(1,o.a),RED,4)}}
    else{const r=routeOf(i),f=ez('c'+i,clamp(o.num/shopCap(o),0,1),dt),low=o.num/shopCap(o)<.25;put(saucer(o.k,dk),0,0);put(cupSpr(o.k,r<0?INK:RCOL[r]),0,0);
      if(low){g.globalAlpha=.35+.45*pt;sym(g,o.k,14);g.fillStyle='#f0a08c';g.fill();g.globalAlpha=1}
      if(f>.01){sym(g,o.k,13.6*(.18+.82*f));g.fillStyle=CUP;g.fill();g.fillStyle='rgba(255,255,255,.13)';g.beginPath();g.ellipse(-4*f,-5*f,4.500*f,2.400*f,-.6,0,7);g.fill()}
      if(o.a>.02){sym(g,o.k,14*Math.sqrt(Math.min(1,o.a)));g.fillStyle=RED;g.fill()}
      /* recién servido: la crema se dibuja y se deshace */
      const tg=tags[i],u=tg?T-tg.t:9;if(u<1.8&&f>.3){g.globalAlpha=Math.min(1,(1.8-u)*1.6);g.strokeStyle='#f3e2c4';g.lineWidth=2.200;g.lineCap='round';g.beginPath();const n=Math.min(1,u/.5)*26;for(let q=0;q<=n;q++){const w=q*.38,m=1+q*.32*f;q?g.lineTo(m*Math.cos(w),m*Math.sin(w)):g.moveTo(1,0)}g.stroke();g.globalAlpha=1}}
    if(!o.lost&&!(qv&&o.open&&o.q100)){
      if(o.hub){rr(g,8,8,25,17,8.5,'#3f8a63');put(bikeSpr(),20.500,16.500,.72)}
      if(!o.open)put(beanSprite(COF),0,calm?0:Math.sin(T*3+i)*1.8,1.05);const tg=tags[i],u=tg?T-tg.t:9;if(u<2.6&&o.open){g.save();g.globalAlpha=Math.min(1,u*6,(2.6-u)*2.5);g.translate(0,-31-9*(1-Math.exp(-u*7)));const w=Math.min(1,u/.55);gem(-11,STAR,tg.q/100*w,tg.bad?RED:'#e2a32e');gem(12,LEAF,tg.f*w,tg.f<.6?RED:'#5f9e4a');g.restore()}else if(o.open&&o.m<.7){g.save();g.translate(0,-36+(calm?0:Math.sin(T*3+i)*1.8));gem(0,STAR,(o.q100||0)/100,RED);g.restore()}}
    if(names&&!o.lost){g.font=`600 ${Math.max(9.5,11/cam.z)/k}px ${FONT}`;g.textAlign='center';g.fillStyle=nt>.5?'#fff':'#6d6357';g.lineJoin='round';g.lineWidth=4;g.strokeStyle=dk?DARK.block:DAY.block;g.strokeText(o.n,0,32.500);g.fillText(o.n,0,32.500)}
    g.restore()}
  for(let i=fx.length-1;i>=0;i--){const f=fx[i],q=(T-f.t)/(f.big?.9:.5);if(q>=1||q<0){fx.splice(i,1);continue}g.globalAlpha=(1-q)*(f.big?.9:.6);ring(f.x,f.y,(20+q*(f.big?46:14))*k,1,f.c,(f.big?4:3)*k*(1-q*.6));g.globalAlpha=1}
  if(!S.first&&S.shops.length&&!draft&&!S.routes[0].on)hint(k);
  if(S.place=='home'){if(!spots){spots=[];for(let y=3;y<GH-3;y++)for(let x=3;x<GW-3;x++)if(canBuild(x,y))spots.push([x,y]);best=bestHome()}g.fillStyle='rgba(63,138,99,.5)';for(const[x,y]of spots)if(vis(x*C+50,y*C+50,60)){g.beginPath();g.roundRect(x*C+20,y*C+20,60,60,12);g.fill()}
    if(best){const x=best[0]*C+50,y=best[1]*C+50;g.globalAlpha=.55+.25*Math.sin(T*4);put(homeSprite(dk),x,y,.86*k);g.globalAlpha=1;ring(x,y,(56+4*Math.sin(T*4))*k,1,GREEN,4*k)}}
  /* capa de pantalla */
  g.setTransform(dpr,0,0,dpr,0,0);const w=cw/dpr,h=ch/dpr;
  if(ev&&ev.k=='rain'){g.fillStyle='rgba(70,100,130,.05)';g.fillRect(0,0,w,h);if(!calm){g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1.1;g.beginPath();for(let i=0;i<60;i++){const x=(i*137.5+T*-160)%(w+60),y=(i*71.3+T*900)%(h+40),X=x<0?x+w+60:x;g.moveTo(X,y-18);g.lineTo(X-4,y)}g.stroke()}}
  /* el mapa se apaga detrás del título para que siempre se lea */
  {const c=nt>.01?`${229-nt*195|0},${217-nt*189|0},${193-nt*168|0}`:DAY.clear,H=safeT-6,q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,`rgba(${c},.94)`);q.addColorStop(.5,`rgba(${c},.74)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(0,0,w,H)}
  hits=[];for(const[o,i]of alerts){const[x,y]=toS(o.x,o.y),m=26,X=clamp(x,m,w-m),Y=clamp(y,safeT,h-safeB),a=Math.atan2(y-Y,x-X);if(hits.some(q=>Math.hypot(q.x-X,q.y-Y)<30))continue;hits.push({x:X,y:Y,i});g.save();g.translate(X,Y);g.save();g.rotate(a);poly(g,RED,17,-5,24,0,17,5);g.restore();g.scale(.62,.62);put(o.open?shopSprite(o.k):waitSprite(o.k),0,0);g.lineCap='round';ring(0,0,27,1,'#fffdf6',8);ring(0,0,27,Math.max(.02,o.a),RED,5);g.restore()}
}
let safeT=110,safeB=40,spots=null,best=null;
function hint(k){const h=S.homes[0],s=S.shops[0],p=path(h.d,s.d);if(!p)return;const G=hint.g||(hint.g=lay(p,[0,p.length-1],0)),q=calm?1:(T*.4)%1.4;if(!hint.p){hint.p=linePath(G)}
  const A=[h.x*C+50,h.y*C+50];g.setLineDash([1,13]);g.strokeStyle=RCOL[0];g.lineWidth=5*k;g.lineCap='round';g.beginPath();g.moveTo(...A);g.lineTo(G.X[0],G.Y[0]);g.stroke();g.stroke(hint.p);g.beginPath();g.moveTo(G.X.at(-1),G.Y.at(-1));g.lineTo(s.x,s.y);g.stroke();g.setLineDash([]);
  const L=G.len+100,d=Math.min(1,q)*L,e=d<50?[A[0]+(G.X[0]-A[0])*d/50,A[1]+(G.Y[0]-A[1])*d/50]:d>L-50?[G.X.at(-1)+(s.x-G.X.at(-1))*(d-L+50)/50,G.Y.at(-1)+(s.y-G.Y.at(-1))*(d-L+50)/50]:posAt(G,d-50);disc(g,e[0],e[1],17*k,'rgba(207,74,56,.22)');disc(g,e[0],e[1],8*k,RCOL[0])}

/* ---------- DIBUJAR RUTAS CON EL DEDO ---------- */
let draft=null,target=-1;
/* draft: {r: ruta existente o -1, home, stops, mode:'end'|'mid'|'join', at, x, y} */
function shopAt(x,y,f=1){let m=(f*Math.max(26,25/cam.z))**2,b=-1;S.shops.forEach((s,i)=>{if(s.lost&&f!=1.01)return;const d=(s.x-x)**2+(s.y-y)**2;if(d<m){m=d;b=i}});return b}
function millAt(x,y){const m=S.mill;return!!m&&Math.hypot(m[0]*C+50-x,m[1]*C+50-y)<Math.max(42,32/cam.z)}
function homeAt(x,y){const m=Math.max(56,32/cam.z);return S.homes.findIndex(h=>Math.hypot(h.x*C+50-x,h.y*C+50-y)<m)}
function lineAt(x,y,k=1){let b=null,m=k*Math.max(9,13/cam.z);for(let r=0;r<geo.length;r++)if(geo[r]){const[s,d]=nearS(geo[r],x,y);if(d<m){m=d;let q=0;while(q<geo[r].ss.length-2&&geo[r].ss[q+1]<s)q++;b={r,q}}}return b}
/* arrastrar una línea solo sirve si queda un café sin ruta; si no, el dedo mueve el mapa */
const loose=()=>S.shops.some((s,i)=>!s.lost&&routeOf(i)<0);
function begin(h){
  if(h.k=='home'){if(freeRoutes()<1){say('No routes left. Extend one from its last café.');return null}return{r:-1,home:h.i,stops:[],mode:'end'}}
  if(h.k=='shop'){const rs=S.routes.map((r,i)=>i).filter(i=>S.routes[i].on&&S.routes[i].stops.at(-1)==h.i),r=rs.includes(sel)?sel:rs.at(-1);if(r!=null)return{r,home:S.routes[r].home,stops:S.routes[r].stops.slice(),mode:'end'};
    if(!S.routes.some(q=>q.on&&q.stops.includes(h.i)))return{r:-1,home:0,stops:[h.i],mode:'join'};
    if(!loose())return null;const q=S.routes.findIndex(q=>q.on&&q.stops.includes(h.i));return{r:q,home:S.routes[q].home,stops:S.routes[q].stops.slice(),mode:'mid',at:S.routes[q].stops.indexOf(h.i)+1}}
  if(h.k=='line'&&loose())return{r:h.r,home:S.routes[h.r].home,stops:S.routes[h.r].stops.slice(),mode:'mid',at:h.q};return null}
function drag(x,y){const d=draft;d.x=x;d.y=y;let i=shopAt(x,y,.95);target=-1;d.no=-1;if(i>=0&&d.mode!='join'&&!d.stops.includes(i)&&routeOf(i,d.r)>=0){d.no=i;i=-1}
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
  g.lineCap='round';g.lineJoin='round';if(d.pa){g.strokeStyle='#fff';g.lineWidth=lw+5;g.stroke(d.pa);g.strokeStyle=c;g.lineWidth=lw+1;g.stroke(d.pa)}if(d.pb){g.globalAlpha=.65;g.setLineDash([10,9]);g.strokeStyle=c;g.lineWidth=lw+1;g.stroke(d.pb);g.setLineDash([]);g.globalAlpha=1}
  disc(g,d.x,d.y,10/cam.z,c);disc(g,d.x,d.y,4/cam.z,'#fff')}
function drop(){edit(drop_)}
function drop_(){const d=draft;draft=null;const t=target;target=-1;if(!d)return;if(d.no>=0)say(`${S.shops[d.no].n} is already on the ${RNAME[routeOf(d.no,d.r)]} route.`);
  if(d.mode=='end'){if(d.r<0){if(d.stops.length){const r=addRoute(d.home,d.stops);if(r>=0&&!vansOn(r))say('No van ready for this route. Take one off another.',1)}}else if(d.stops.join()!=S.routes[d.r].stops.join())setStops(d.r,d.stops)}
  else if(d.mode=='mid'){if(t>=0){d.stops.splice(d.at,0,t);setStops(d.r,d.stops)}}
  else if(d.toHome>=0){if(freeRoutes()>0)addRoute(d.toHome,d.stops);else say('No routes left. Extend one from its last café.')}
  else if(t>=0){const r=S.routes.findIndex(q=>q.on&&q.stops.includes(t)),q=S.routes[r].stops.slice();q.splice(q.indexOf(t)+1,0,d.stops[0]);setStops(r,q)}
  dirtyUI=1;save()}

/* ---------- CAMIONETAS LIBRES: se arrastran a una ruta, o se toca el botón y luego la ruta ---------- */
let arm=0,arX=0,arY=0,arP=null; // 0 nada, 1 esperando un toque, 2 arrastrando
/* la ruta bajo el dedo: su línea o uno de sus cafés */
function vanAt(x,y){const l=lineAt(x,y,2);if(l)return l.r;const i=shopAt(x,y);return i<0?-1:routeOf(i)}
function giveVan(r){if(r<0)return false;let ok=0;edit(()=>ok=addVan(r));if(!ok){say(full(r)?`Narrow streets. ${vmaxOf(r)} vans at most here.`:'No vans ready.');return false}
  note(PENTA[2+r%5],.055,.3);const n=freeVans();say(`Van added to the ${RNAME[r]} route.${n?` ${n} more ready.`:''}`);if(!n)arm=0;dirtyUI=1;save();return true}
/* una ruta de la bandeja se suelta en un café y sale de la tostaduría más cercana */
function giveRoute(i){if(i<0)return false;const o=S.shops[i],q=routeOf(i);if(o.lost)return false;if(q>=0){say(`${o.n} is already on the ${RNAME[q]} route.`);return true}let h=0,m=1e9;S.homes.forEach((k,j)=>{const w=path(k.d,o.d);if(w&&w.len<m){m=w.len;h=j}});let r=-1;edit(()=>r=addRoute(h,[i]));if(r<0)return false;arm=0;note(PENTA[r%8],.055,.3);say(vansOn(r)?`${RNAME[r]} route drawn. Drag its line to add cafés.`:'This route needs a van.',!vansOn(r));dirtyUI=1;save();return true}
let armK='van';const tok=(id,kind,tapped,dropped)=>{const e=$(id);e.onpointerdown=q=>{wake();if(!playing||S.place)return;arP=[q.clientX,q.clientY];armK=kind;e.setPointerCapture(q.pointerId)};
  e.onpointermove=q=>{if(!arP)return;if(arm<2&&Math.hypot(q.clientX-arP[0],q.clientY-arP[1])>8){arm=2;closeSheet();$('note').className=''}if(arm>1)[arX,arY]=toW(q.clientX,q.clientY)};
  e.onpointerup=()=>{if(!arP)return;arP=null;if(arm>1){arm=0;dropped()}else tapped()};e.onpointercancel=()=>{arP=null;arm=0};e.onclick=q=>{if(!q.detail){armK=kind;tapped()}}};
const tapTok=(kind,t)=>{const same=arm&&armOn==kind;arm=same?0:1;armOn=kind;closeSheet();if(same)$('note').className='';else say(t())};let armOn='';
tok('vanP','van',()=>tapTok('van',()=>S.routes.some(r=>r.on)?'Tap a route to give it a van.':'Draw a route first.'),()=>{if(!giveVan(vanAt(arX,arY))&&!$('note').className)say('Drop the van on a route.')});
tok('rouP','route',()=>tapTok('route',()=>'Tap a café to run a route there.'),()=>{if(!giveRoute(shopAt(arX,arY,1.4)))say('Drop the route on a café.')});
/* deshacer lo último que se movió */
let U=null,uT=0;function edit(f){const a=snapR();f();const b=snapR();if(a.r!=b.r||a.v.join()!=b.v.join()){U=a;uT=T+18;dirtyUI=1}}
$('unB').onclick=()=>{if(!U)return;closeSheet();undoR(U);U=null;note(330,.05,.25);dirtyUI=1;save()};

/* ---------- ENTRADA ---------- */
const ptr=new Map();let press=null,pinch=null,glide=null; // glide: el impulso que lleva el mapa al soltarlo
cv.addEventListener('pointerdown',e=>{glide=null;wake();if(!playing||bench>=0||e.button>0)return;if(e.isPrimary){ptr.clear();pinch=press=draft=null;target=-1}try{cv.setPointerCapture(e.pointerId)}catch{}ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size==2){draft=null;target=-1;press=null;const[a,b]=[...ptr.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2};return}if(ptr.size>2)return;
  const[x,y]=toW(e.clientX,e.clientY);let h=null;const al=hits.find(q=>Math.hypot(q.x-e.clientX,q.y-e.clientY)<28),hm=homeAt(x,y),sh=shopAt(x,y,1.01);
  if(al)h={k:'alert',i:al.i};else if(sh>=0&&(hm<0||Math.hypot(S.shops[sh].x-x,S.shops[sh].y-y)<Math.hypot(S.homes[hm].x*C+50-x,S.homes[hm].y*C+50-y)))h={k:'shop',i:sh};else if(hm>=0)h={k:'home',i:hm};else if(millAt(x,y))h={k:'mill'};else{const l=lineAt(x,y);if(l)h={k:'line',...l}}
  press={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,h,mv:false}});
cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&ptr.size>=2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;auto=false;cam.x-=(x-pinch.x)/cam.z;cam.y-=(y-pinch.y)/cam.z;zoomAt(x,y,d/(pinch.d||1));pinch={d,x,y};return}
  if(!press)return;if(!press.mv&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>7){press.mv=true;const h=press.h;if(h&&!S.place&&h.k!='alert'&&h.k!='mill'&&!(h.k=='shop'&&S.shops[h.i].lost))draft=begin(h)}
  if(press.mv){if(draft)drag(...toW(e.clientX,e.clientY));else{auto=false;goal=null;cam.x-=(e.clientX-press.lx)/cam.z;cam.y-=(e.clientY-press.ly)/cam.z;fix();const q=Math.max(4,e.timeStamp-(press.vt||e.timeStamp-16))/1000,w=press.vt?.4:0;press.vx=(press.vx||0)*w+(e.clientX-press.lx)/q*(1-w);press.vy=(press.vy||0)*w+(e.clientY-press.ly)/q*(1-w);press.vt=e.timeStamp}}press.lx=e.clientX;press.ly=e.clientY});
function up(e,cancel){if(!ptr.delete(e.pointerId))return;if(pinch){const[a,b]=[...ptr.values()];if(b)pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2};else{pinch=null;press=a?{x:a[0],y:a[1],lx:a[0],ly:a[1],h:null,mv:true}:null}return}const p=press;press=null;if(!p)return;if(cancel){draft=null;target=-1;return}
  tapAt=[p.x,p.y];if(p.mv){if(draft)drop();else if(p.vt&&e.timeStamp-p.vt<60&&!calm&&Math.hypot(p.vx,p.vy)>120)glide=[p.vx,p.vy];return}const h=p.h;if(S.place=='home'){const[x,y]=toW(p.x,p.y);if(!placeHome(x/C|0,y/C|0)){say('Tap one of the green blocks.');note(150,.05,.2)}dirtyUI=1;return}if(S.place){if(!(h&&h.k=='shop'&&setHub(h.i)))say('Tap an open café to give it bikes.');dirtyUI=1;return}if(arm){const q=toW(p.x,p.y),r=armK=='route'?shopAt(...q):vanAt(...q);if(r<0){arm=0;$('note').className=''}else if(armK=='route')giveRoute(r);else giveVan(r);return}if(!h){sel=-1;closeSheet();return}
  if(h.k=='alert'){const s=S.shops[h.i];auto=false;fly(s.x,s.y);openSheet('shop',h.i)}else if(h.k=='home')openSheet('home',h.i);else if(h.k=='mill')openBench(S.homes[0].bl);else if(h.k=='shop')openSheet('shop',h.i);else openSheet('route',h.r)}
cv.addEventListener('pointerup',e=>up(e));cv.addEventListener('pointercancel',e=>up(e,1));
addEventListener('wheel',e=>{if(e.target.closest&&e.target.closest('.ov,#sheet,#bench,#tray'))return;e.preventDefault();if(!playing)return;auto=false;const mouse=!e.ctrlKey&&(e.deltaMode==1||(!e.deltaX&&Math.abs(e.deltaY)>=100));if(e.ctrlKey||mouse)zoomAt(e.clientX,e.clientY,Math.exp(-clamp(e.deltaMode==1?e.deltaY*30:e.deltaY,-140,140)*(e.ctrlKey?.011:.0022)));else{goal=null;cam.x+=e.deltaX/cam.z;cam.y+=e.deltaY/cam.z;fix()}},{passive:false});
for(const t of['gesturestart','gesturechange','contextmenu'])addEventListener(t,e=>e.preventDefault());
addEventListener('keydown',e=>{if(!playing||e.metaKey||e.ctrlKey||document.querySelector('.ov.on,#bench.on'))return;const k=e.key;if(k==' '){e.preventDefault();setSpeed(speed?0:1)}else if(k=='1')setSpeed(1);else if(k=='2'||k=='3')setSpeed(2.5);else if(k=='q')setQ(!qv);else if(k=='b')openBench(S.homes[0].bl);else if(k=='Escape'){arm=0;closeSheet();draft=null;press=null}else if(k=='+'||k=='=')zoomAt(innerWidth/2,innerHeight/2,1.25);else if(k=='-')zoomAt(innerWidth/2,innerHeight/2,.8)});

/* ---------- PANELES CHICOS: una ruta o un café ---------- */
let sheet=null;
function closeSheet(){sheet=null;sel=-1;$('sheet').className='';$('sheet').innerHTML='';dirtyUI=1}
const X_='<button class="x" data-a="close" aria-label="Close">×</button>';
const flame=n=>`<svg viewBox="0 0 14 18" aria-hidden="true"><path d="M7 1c1 4 6 6 6 11a6 5.500 0 0 1-12 0C1 9 3 8 3.500 5.500 5 6.500 5.500 7.500 6 8.500 7 6 7.500 4 7 1z" fill="${['#e2b04a','#d98a2b','#cf4a38'][n]}"/></svg>`;
const meter=(i,n)=>`<div id="${i}"><span>${n}</span><span class="meter"><i></i><u></u></span><b></b></div>`;
/* v = lleno de 0 a 1, m = marca (o null), t = texto, c = clase de color */
const gauge=(id,v,m,t,c)=>{const e=$(id),q=e.children[1];q.firstChild.style.width=clamp(v,0,1)*100+'%';q.lastChild.style.display=m==null?'none':'';if(m!=null)q.lastChild.style.left=clamp(m,0,1)*100+'%';if(e.lastChild.textContent!=t)e.lastChild.textContent=t;if(e.className!=c)e.className=c};
const cap1=s=>s[0].toUpperCase()+s.slice(1);
const eff={plain:()=>'No effect',quick:p=>`+${Math.round(45*p)}% speed`,lasting:p=>`+${Math.round(12*p)} s fresh`,rich:p=>`+${Math.round(30*p)}% cups`,hardy:p=>`+${Math.round(60*p)}% patience`,bright:p=>`+${Math.round(80*p)}% growth`};
/* lo que logra un blend completo, efecto por efecto */
const effs=b=>{const l=Object.keys(b.t).filter(t=>t!='plain'&&b.t[t]>.04).sort((x,y)=>b.t[y]-b.t[x]).slice(0,2);return l.length?l.map(t=>`<span>${trait(t)}${eff[t](b.t[t])}</span>`).join(''):`<span>No effects yet</span>`};
const ringT=(e,q,bad)=>{e.style.setProperty('--v',q);e.classList.toggle('bad',!!bad);if(e.firstElementChild.textContent!=q)e.firstElementChild.textContent=q};
/* la misma taza del mapa, para las tarjetas: su nivel se mueve con el juego */
const shp=(k,r)=>k==1?`<circle r="${r}"/>`:`<path d="${k?'M'+[0,1,2,3,4,5].map(i=>(r*1.12*Math.cos(i*1.0472+.5236)).toFixed(1)+' '+(r*1.12*Math.sin(i*1.0472+.5236)).toFixed(1)).join('L')+'z':`M0-${r*1.18}L${r*1.18} 0 0 ${r*1.18}-${r*1.18} 0z`}"/>`;
const cupI=(s,c)=>`<svg viewBox="-24 -24 48 48" class="cp" aria-hidden="true"><g fill="none" stroke="${c}" stroke-width="3.400" stroke-linecap="round"><path d="M9.500-16.800a5.200 5.200 0 1 1 7 7"/></g><g fill="#ece0ca" stroke="${c}" stroke-width="3" stroke-linejoin="round">${shp(s.k,15.6)}</g><g class="lv_" fill="${CUP}">${shp(s.k,13.6)}</g></svg>`;
const cupL=(e,s)=>{const f=clamp(s.num/shopCap(s),0,1),l=e.querySelector('.lv_');l.style.transform=`scale(${s.open?f>.01?.18+.82*f:0:0})`;e.classList.toggle('low',f<.25)};
const vanT=r=>`<svg viewBox="-17 -10 34 20" aria-hidden="true"><rect x="-15.500" y="-8" width="31" height="16" rx="4.500" fill="${RCOL[r]}"/><rect x="4.500" y="-5" width="4.300" height="10" rx="1.500" fill="#fffdf6"/><rect x="-12.400" y="-4.900" width="14.400" height="9.800" rx="1.800" fill="#fff3dd"/><rect class="cg" x="-12.400" y="-4.900" width="14.400" height="9.800" rx="1.800" fill="#6b4226"/></svg>`;
function liveHome(h){const b=brewOf(h),B=mixOf(h),dr=dry(B),ls=lasts(B),mk=freshMark(h),cap=stockCap(h),old=h.stock>mk+.5,q=cup(h).q,key=S.blends.map(q=>JSON.stringify(q)).join()+h.bl;
  if(sheet.pb!=key){sheet.pb=key;$('hB').textContent=brewName(B);$('hE').innerHTML=effs(blendOf(B));const x=$('pb').scrollLeft;$('pb').style.display=S.blends.length>1?'':'none';$('sheet').classList.toggle('many',S.blends.length>1);$('pb').innerHTML=S.blends.map((q,j)=>`<button data-a="bl" data-b="${j}" class="${j==h.bl?'on':''}" aria-pressed="${j==h.bl}">${jarI(q)}${brewName(q)}<b>${blendOf(q).q}</b></button>`).join('');$('pb').scrollLeft=x}
  {const a=Math.round(h.green/greenCap(h)*20),c=Math.round(h.stock/cap*20),k=a+'|'+c+'|'+B.roast;if(sheet.ic!=k){sheet.ic=k;$('hI').innerHTML=houseI(B.roast,'',a/20,c/20)}}
  $('mR').style.setProperty('--m',Math.min(100,mk/Math.max(h.stock,.1)*100)+'%');ringT($('mQ'),q,h.burn>.05);gauge('mR',h.stock/cap,mk/cap,(h.stock|0)+' / '+cap,burning(h)?'bad':old?'warn':'');gauge('mG',h.green/greenCap(h),null,(h.green|0)+' / '+greenCap(h),'plain');
  for(const e of $('sheet').querySelectorAll('[data-a=heat]')){const now=+e.dataset.h==h.heat,on=now&&h.auto!=1;e.className=on?'on':now?'now':'';e.setAttribute('aria-pressed',on)}
  const need=drinks(h),mr=homeRate(h);set('hS',$('hS'),h.green<1?'Waiting for green beans':resting(h)?'Resting. The tube is full':need?`Roasts ${perMin(mr)}, cafés drink ${perMin(need)}`:`Roasts ${perMin(mr)} a minute`);
  if(CASH())return liveCash(h,need,mr);
  set('sub',$('sub'),dr.length?`No ${names_(dr)} left. Cerrado fills in.`:old?'Past the mark, coffee gets old. Lower the heat.':need>mr*1.05?h.heat<2?'Its cafés drink more. Raise the heat.':'Its cafés drink more than it roasts.':ls<1/0?`Fine beans for ${ls} more cups.`:'');$('sub').className=old||dr.length||need>mr*1.05?'bad':''}
const perMin=v=>Math.round(v*60);
/* New York: cuánto tuesta contra cuánto le piden, que es lo que decide el fuego */
function liveCash(h,need,mk){const f=h.stock/freshMark(h);
  const a=$('sheet').querySelector('[data-a=auto]');if(a){a.className=h.auto==1?'on':'';a.setAttribute('aria-pressed',h.auto==1)}
  const bad=f>1;set('sub',$('sub'),bad?(h.heat==2?'Past the line on High. It is burning.':`Past the line. It is going stale${h.heat?'':', so draw more cafés to it'}.`):h.burn>.05?'Burnt coffee is still in the mix. It clears as you sell.':f<.3&&need>mk?'Running low. More heat roasts faster.':'');$('sub').className=bad||h.burn>.05?'bad':''}
const names_=l=>l.map(b=>BEANS[b].n).join(' or ');
const TITAN='<svg class="tt" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#8a849c"/><path d="M8 9.800h16M16 9.800V25" stroke="#fff" stroke-width="3.600"/></svg>';
const TRASH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7M10.500 10.500v5.500M13.500 10.500v5.500"/></svg>';
/* la tarjeta nace de lo que se tocó, y si lo tapa, el mapa se recorre lo justo una sola vez */
function rise(x,y){const e=$('sheet'),r=e.getBoundingClientRect();e.style.transformOrigin=`${clamp(x-r.left,0,r.width)}px ${clamp(y-r.top,0,r.height)}px`}
function uncover(x,y){const r=$('sheet').getBoundingClientRect(),[X,Y]=toS(x,y),side=innerHeight<500,m=46;if(X>r.left-m&&X<r.right+m&&Y>r.top-m){auto=false;if(side)fly(cam.x+(X-(r.left-m-30))/cam.z,cam.y);else fly(cam.x,cam.y+(Y-(r.top-m-30))/cam.z)}}
function openSheet(k,i){const was=$('sheet').className;sheet={k,i};let h='';if(k=='route'){sel=i;const R=S.routes[i],c=RCOL[i];h=`<header><div class="hh"><svg class="rg" viewBox="0 0 34 30" aria-hidden="true"><path d="M6 24h9q4 0 4-4V11q0-4 4-4h5" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="6" cy="24" r="5" fill="${INK}"/><circle cx="28" cy="7" r="4" fill="#fffdf6" stroke="${INK}" stroke-width="2.500"/></svg><div><h2>${RNAME[i]} route</h2><p id="rv"></p></div></div><button class="x ic" data-a="del" aria-label="Remove route">${TRASH}</button>${X_}</header>
    <div class="stops" style="--c:${c}"><button data-a="go" data-k="home" data-i="${R.home}" aria-label="${S.homes[R.home].n} Roastery">${houseI(mixOf(S.homes[R.home]).roast)}</button>${R.stops.map(j=>`<button data-a="go" data-k="shop" data-i="${j}" aria-label="${S.shops[j].n}">${cupI(S.shops[j],c)}</button>`).join('')}</div>
    <div class="one">${meter('rC','Vans carry')}</div><p id="sub"></p>
    <div class="fleet"><button data-a="vm" aria-label="Take a van off">−</button><div class="vans" id="rvs"></div><button data-a="vp" aria-label="Add a van">+</button></div>`}
  else if(k=='home'){sel=-1;const h_=S.homes[i];h=`<header><div class="hh"><span id="hI"></span><div><h2>${h_.n} Roastery</h2><p id="hS"></p></div></div>${X_}</header>
    <div class="now"><div class="ring" id="mQ" aria-label="Quality"><b></b></div><div><h3 id="hB"></h3><div class="chips" id="hE"></div></div><button class="btn p" data-a="mill">Edit</button></div><div class="pickb" id="pb"></div>
    <div class="tri two_">${meter('mG','Green beans')}${meter('mR','Roasted')}</div>
    <div class="heat" role="group" aria-label="Heat">${HEAT.map((q,j)=>`<button data-a="heat" data-h="${j}">${flame(j)}${q.n}<small>${['+4 quality','Balanced','−8 quality'][j]}</small></button>`).join('')}${h_.auto?'<button data-a="auto">Auto<small>Set for you</small></button>':''}</div><p id="sub"></p>`}
  else{sel=-1;const s=S.shops[i];const r=routeOf(i);h=`<header><div class="hh">${s.lost?TITAN:`<span id="cI">${cupI(s,r<0?INK:RCOL[r])}</span>`}<div><h2>${s.n}</h2><p id="cS">${s.lost?'Titan runs it now':''}</p></div></div>${X_}</header>`;
    if(!s.lost)h+=`<div class="tri">${meter('mS','In the cup')}${meter('mQ','Quality')}${meter('mF','Fresh')}</div><p id="mA"></p><p id="sub"></p>`+(r<0?'':`<div class="row"><button class="btn" data-a="go" data-k="route" data-i="${r}"><i class="dot" style="background:${RCOL[r]}"></i>${RNAME[r]} route</button><button class="btn q" data-a="rm" data-r="${r}">Take off</button></div>`)
    else h+='<div class="tk"><span class="meter"><i id="tb"></i></span><p id="sub"></p></div><div class="near" id="near"></div>'}
  $('sheet').innerHTML=h;$('sheet').className='on';$('sheet').style.animation=was?'none':'';liveSheet();
  const o=k=='shop'?S.shops[i]:k=='home'?{x:S.homes[i].x*C+50,y:S.homes[i].y*C+50}:null,q=o?toS(o.x,o.y):tapAt;rise(...q);if(k=='shop'&&S.shops[i].lost)frameTitan(i);else if(o&&!goal)uncover(o.x,o.y)}
let tapAt=[0,0];
function liveSheet(){if(!sheet)return;const el=$('sheet');if(sheet.k=='route'&&S.routes[sheet.i].on&&sheet.st!=S.routes[sheet.i].stops.join()){const st=S.routes[sheet.i].stops.join();if(sheet.st!=null){openSheet('route',sheet.i);sheet.st=st;return}sheet.st=st}
  if(sheet.k=='route'){const r=sheet.i;if(!geo[r])return;const n=vansOn(r),R=S.routes[r],late=geo[r].len/vanSpeed()>brewOf(S.homes[R.home]).peak,c=Math.round(carries(r)),d=Math.round(sells(r)),m=Math.max(c,d,1),few=n>0&&c<d,fr=freeVans();const vs=S.vans.filter(q=>q.r==r),L=[...document.querySelectorAll('.stops .cp')];R.stops.forEach((j,q)=>L[q]&&cupL(L[q],S.shops[j]));
    set('rv',$('rv'),n+(n==1?' van':' vans')+(fr?`, ${fr} more ready`:''));
    if(memo.rvs!=n+'|'+r||!$('rvs').firstChild&&n){memo.rvs=n+'|'+r;$('rvs').innerHTML=vs.map(()=>vanT(r)).join('')}
    [...$('rvs').children].forEach((e,q)=>{const w=vs[q]?vs[q].g/vanCap():0,b=e.lastChild;b.style.transform=`scaleX(${w})`;e.classList.toggle('ld',!!(vs[q]&&vs[q].load))});
    gauge('rC',d?c/d:1,null,`${c} of ${d} cups a minute`,few||!n?'bad':'');
    set('sub',$('sub'),!n?fr?'No van here. Add one of the free ones.':'No van here. Take one off another route.':few?full(r)?'Not enough vans, and no room for more. Shorten it.':fr?'Not enough. Add a van.':'Not enough. Shorten it or bring a van.':late?'The last stop gets stale coffee. Shorten it.':'');$('sub').className=!n||few||late?'bad':'';
    el.querySelector('[data-a=vm]').disabled=n<1;el.querySelector('[data-a=vp]').disabled=fr<1||full(r);return}
  if(sheet.k=='home')return liveHome(S.homes[sheet.i]);
  const s=S.shops[sheet.i];if(s.lost)return liveTitan(s);const on=onRoute(sheet.i)||CT.gad=='hub'&&hubOf(sheet.i)>=0;let t='',bad=1;const a=ask(s),cp=shopCap(s);
  if(!s.open){t=picky(s)&&s.q100&&s.q100<a?'It sent that coffee back.':on?'Opens with its first delivery.':'Draw a route here to open it.';bad=0}else if(!on)t='Draw a route here to keep it stocked.';else if(s.num<=0)t='Out of coffee.';else if(picky(s)&&s.q100&&s.q100<a)t=`It sent that coffee back.`;else if(s.q100&&s.q100<a-3)t=`Better coffee would last longer here.`;else if(s.f<.8)t='Coffee arrives stale.';
  else{bad=0;if(s.hub){const n=reach(sheet.i).length;t=n?`Its bikes reach ${n} café${n>1?'s':''}.`:'No cafés within reach of its bikes yet.'}}
  set('sub',$('sub'),t);$('sub').className=bad?'bad':'';set('cS',$('cS'),`${KIND[s.k].n} in ${area(s.cx,s.cy)[0]}${CASH()&&s.open?`, pays $${pays(s).toFixed(2)}`:''}`);cupL($('cI'),s);set('mA',$('mA'),picky(s)?`Only takes quality ${a} or more`:`Asks for quality ${a}`);gauge('mQ',(s.q100||0)/100,a/100,s.q100||'–',s.q100>=a?'':s.q100>=a-10?'warn':'bad');gauge('mF',s.q100?s.f:0,null,s.q100?Math.round(s.f*100)+'%':'–',s.f>=.8?'':s.f>=.6?'warn':'bad');gauge('mS',s.num/cp,null,Math.ceil(s.num)+' / '+cp,s.num<cp*.25?'bad':'cof')}
function liveTitan(s){const l=nearOf(sheet.i),n=l.filter(stocked).length,key=l.join();if(sheet.near!=key){sheet.near=key;$('near').innerHTML=l.map(j=>{const o=S.shops[j];return`<div>${cupI(o,COF)}<b>${o.n}</b><span class="meter"><i></i></span></div>`}).join('')}
  l.forEach((j,q)=>{const o=S.shops[j],e=$('near').children[q],i=e.querySelector('.meter i');i.style.width=clamp(o.num/shopCap(o),0,1)*100+'%';e.className=stocked(j)?'ok':'bad';cupL(e,o)});
  $('tb').style.width=clamp(s.tb||0,0,1)*100+'%';
  set('sub',$('sub'),!l.length?'Open a café nearby to begin.':n==l.length?'Customers are coming back to you.':n?'Stock all of these to go faster.':'Titan is gaining. Stock these cafés.');$('sub').className=n?'':'bad'}
$('sheet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!sheet)return;const d=b.dataset;
  if(d.a=='close')closeSheet();else if(d.a=='go'){note(PENTA[3],.03,.15);openSheet(d.k,+d.i)}else if(d.a=='auto'){S.homes[sheet.i].auto=1;note(PENTA[4],.045,.2);liveSheet();save()}else if(d.a=='heat'){const h=S.homes[sheet.i];h.heat=+d.h;if(h.auto)h.auto=2;note(PENTA[1+2*h.heat],.045,.2);liveSheet();save()}else if(d.a=='bl'){S.homes[sheet.i].bl=+d.b;note(PENTA[d.b%8],.045,.2);liveSheet();save()}else if(d.a=='mill')openBench(S.homes[sheet.i].bl,sheet.i);else if(d.a=='vp'){let ok=0;edit(()=>ok=addVan(sheet.i));if(!ok)say(full(sheet.i)?`Narrow streets. ${vmaxOf(sheet.i)} vans at most here.`:'No vans ready. Take one off another route first.');liveSheet()}else if(d.a=='vm'){edit(()=>lessVans(sheet.i));liveSheet()}else if(d.a=='del'){const r=sheet.i;closeSheet();edit(()=>delRoute(r))}
  else if(d.a=='rm'){const i=sheet.i;edit(()=>setStops(+d.r,S.routes[+d.r].stops.filter(q=>q!=i)));openSheet('shop',i)}});

/* ---------- LA TOSTADURÍA: pantalla completa, el reloj se detiene mientras mezclas ---------- */
const dots=n=>`<b class="sc" aria-label="Quality ${n} of 100">${n}</b>`;
const tip=t=>{$('bplace').textContent=t||whoUses(bench);$('bplace').className=t&&!t.startsWith('Change')?'bad':''};
const TIME=['Dawn','Morning','Golden','Midday','Dusk','Evening','Midnight'],MOOD={plain:'Harbour',hardy:'Hearth',rich:'Velvet',quick:'Sprint',lasting:'Lantern',bright:'Garden'};
/* el nombre sale del grano que más pesa; donde los finos se acaban, del más fino */
const plain=h=>TIME[h.roast]+' '+MOOD[BEANS[h.mix.slice().sort((a,b)=>CT.gad=='sacks'?BEANS[b[0]].s-BEANS[a[0]].s:b[1]-a[1])[0][0]].t];
/* dos blends parecidos se distinguen con un número */
const brewName=h=>{const n=plain(h),k=S.blends.slice(0,Math.max(0,S.blends.indexOf(h))).filter(q=>plain(q)==n).length;return k?n+' '+(k+1):n};
const whoUses=i=>{const l=S.homes.filter(h=>h.bl==i).map(h=>h.n);return l.length?'Roasting at '+(l.length>2?l.length+' roasteries':l.join(' and ')):'No roastery uses it yet'};
const mine=hi=>S.shops.filter((s,i)=>!s.lost&&S.routes.some(r=>r.on&&r.home==hi&&r.stops.includes(i)));
let backTo=-1;
function openBench(i,from=-1){closeSheet();draft=null;press=null;bench=i;backTo=from;S.fresh=0;$('note').className='';memo.wish=null;
  const spare=!S.homes.some(h=>h.bl==i)&&S.blends.length>1;
  $('tabs').innerHTML=S.blends.map((h,j)=>`<button data-h="${j}" class="${j==i?'on':''}">${jarI(h)}<span>${brewName(h)}</span></button>${j==i&&spare?'<button class="cut" data-cut="1">Remove</button>':''}`).join('')+(S.blends.length<MAXB?'<button data-new="1">+ New blend</button>':'');
  $('roast').innerHTML=ROAST.map((c,j)=>`<button data-r="${j}" aria-label="${RN_[j]} roast">${beanI(c)}</button>`).join('');
  $('beans').innerHTML=S.beans.slice().sort((a,b)=>BEANS[b].s-BEANS[a].s).map(b=>{const q=BEANS[b];return`<button data-b="${b}" aria-label="${q.n}, quality ${q.s} of 100, up to ${CAP[q.q]}%, ${TRAIT[q.t].n}">${bag(b)}<span>${q.n}</span><small>${q.s} · max ${CAP[q.q]}%</small><small class="te">${trait(q.t)}${TRAIT[q.t].n}</small>${CT.gad=='sacks'?`<small class="lf${out(b)?' no':''}">${limited(b)?(left(b)|0)+' cups':'no limit'}</small>`:''}</button>`}).join('');
  $('bench').className='on';benchLayers();benchLive();$('tabs').querySelector('.on')?.scrollIntoView({block:'nearest',inline:'center'})}
function benchLayers(){const h=S.blends[bench];$('jar').innerHTML=h.mix.map((m,i)=>`<div class="lay" data-b="${m[0]}" data-l="${i}" style="background-color:${BEANS[m[0]].k};--d:${(h.mix.length-1-i)*.09}s"><i></i></div>`).join('')+h.mix.slice(1).map((m,i)=>`<button class="grip" data-g="${i}" aria-label="Drag to change the blend"></button>`).join('');
  $('labs').innerHTML=h.mix.map(m=>`<div><b>${BEANS[m[0]].n}</b><small>${trait(BEANS[m[0]].t)}<span></span></small><em></em></div>`).join('');
  for(const b of $('beans').children){const on=h.mix.some(m=>m[0]==+b.dataset.b);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}}
function benchLive(){const h=S.blends[bench],b=blendOf(h),l=S.shops.filter(s=>!s.lost),n=l.filter(s=>b.q>=ask(s)).length;let y=0;$('jar').style.setProperty('--r',ROAST[h.roast]);
  $('bname').textContent=brewName(h);
  h.mix.forEach((m,i)=>{const e=$('jar').querySelector(`[data-l="${i}"]`);e.style.top=y+'%';e.style.height=m[1]+'%';y+=m[1];const q=$('jar').querySelector(`[data-g="${i}"]`);if(q)q.style.top=y+'%'});
  {const tb=$('tabs').querySelector('.on');if(tb){const k=JSON.stringify(h);if(memo.tb!=k+bench){memo.tb=k+bench;tb.innerHTML=jarI(h)+`<span>${brewName(h)}</span>`}}}
  for(const e of $('roast').children){const on=+e.dataset.r==h.roast;e.classList.toggle('on',on);e.setAttribute('aria-pressed',on)}
  const d=h.roast-b.ideal,loss=Math.round(b.raw)-b.q;$('rname').textContent=RN_[h.roast]+' roast';$('happy').textContent=loss<2?'Best for these beans':`${d<0?'Too light':'Too dark'}: ${loss} less quality`;
  if(memo.wish!=b.ideal){memo.wish=b.ideal;$('wish').innerHTML=ROAST.map((c,j)=>`<span>${j==b.ideal?'best':''}</span>`).join('')}
  ringT($('score'),b.q);$('sF').textContent=Math.round(b.peak)+' seconds';if(CT.gad=='sacks'){const n=lasts(h),o=dry(h);$('sVt').textContent='beans for';$('sV').textContent=o.length?'0 cups':n<1/0?n+' cups':'No limit';$('sV').className=o.length?'bad':''}else{$('sVt').textContent='roasts';$('sV').className='';$('sV').textContent=perMin((CT.base||.68)*b.pace)+' a minute'}$('sR').textContent=l.length?`${n} of ${l.length}`:'None yet';tip('');
  /* cada etiqueta sigue a su capa sin encimarse con las demás */
  {const H=$('labs').clientHeight,n=h.mix.length,gap=Math.min(52,H/n);let a=0;const c=h.mix.map(m=>{const v=(a+m[1]/2)/100*H;a+=m[1];return v});for(let i=0;i<n;i++)c[i]=Math.max(c[i],i?c[i-1]+gap:gap/2);for(let i=n-1;i>=0;i--)c[i]=Math.min(c[i],i<n-1?c[i+1]-gap:H-gap/2);
    h.mix.forEach((m,i)=>{const e=$('labs').children[i];e.style.top=c[i]+'px';e.lastChild.textContent=m[1]+'%';e.querySelector('span').textContent=eff[BEANS[m[0]].t](m[1]/100)})}}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.new){const i=newBlend(bench);if(i>=0){openBench(i,backTo);tip('Change it, then pick it at a roastery')}}else if(b.dataset.cut){if(cutBlend(bench))openBench(Math.max(0,bench-1),backTo)}else openBench(+b.dataset.h,backTo)};
$('beans').onclick=e=>{const b=e.target.closest('button');if(!b)return;const h=S.blends[bench],i=+b.dataset.b,had=h.mix.some(m=>m[0]==i);
  if(!(had?dropBean:addBean)(h,i))tip(had?(h.mix.length<2?'A blend needs at least one bean':'The other beans cannot fill the jar'):'Four beans at most');else{if(!had)h.mix.unshift(h.mix.splice(h.mix.findIndex(m=>m[0]==i),1)[0]);refill(h,had?-1:i);note(PENTA[i%8],.045,.25)}};
/* el frasco se reacomoda desde donde estaba; un grano nuevo cae por la boca y empuja a los demás */
let mvT=0;function refill(h,b){const J=$('jar'),was={};[...J.querySelectorAll('.lay')].forEach(e=>was[e.dataset.b]=[e.offsetTop,e.offsetHeight]);J.classList.remove('mv');benchLayers();benchLive();if(calm)return;
  const L=[...J.querySelectorAll('.lay')],to=L.map(e=>[e.style.top,e.style.height]),nu=b<0?null:L[0];L.forEach(e=>{const o=was[e.dataset.b];if(!o||e==nu)return;e.style.top=o[0]+'px';e.style.height=o[1]+'px'});J.offsetHeight;J.classList.add('mv');L.forEach((e,i)=>{e.style.top=to[i][0];e.style.height=to[i][1]});
  clearTimeout(mvT);mvT=setTimeout(()=>J.classList.remove('mv'),nu?760:300);if(!nu)return;
  const H=J.clientHeight*h.mix[0][1]/100,N=14;nu.animate([{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:420,delay:300,easing:'linear',fill:'backwards'});
  for(let k=0;k<N;k++){const e=document.createElement('div'),a=k*83%180-90;e.className='fall';e.innerHTML=beanI(ROAST[h.roast]);e.style.left=10+k*37%70+'%';J.append(e);e.animate([{transform:`translateY(0) rotate(${a}deg)`},{transform:`translateY(${34+H*(1-k/N)-8}px) rotate(${a+110}deg)`}],{duration:210,delay:120+k*30,easing:'cubic-bezier(.5,0,.9,.7)',fill:'both'}).onfinish=()=>e.remove()}}
/* al cambiar el tueste los granos dan un brinco corto */
const hop=()=>{if(calm)return;for(const e of $('jar').querySelectorAll('.lay i')){e.getAnimations().forEach(a=>a.transitionProperty||a.cancel());e.animate([{transform:'none'},{transform:'translateY(-6px)'},{transform:'translateY(2px)'},{transform:'none'}],{duration:320,easing:'ease-out'})}};
/* tueste y frontera de la mezcla: el dedo puede deslizar */
let rd=false,gd=-1;const roastAt=x=>{const r=$('roast').getBoundingClientRect(),v=clamp(Math.floor((x-r.left)/r.width*7),0,6),h=S.blends[bench];if(v!=h.roast){h.roast=v;benchLive();hop();note(PENTA[v],.045,.2)}};
$('roast').onpointerdown=e=>{rd=true;$('roast').setPointerCapture?.(e.pointerId);roastAt(e.clientX)};$('roast').onpointermove=e=>{if(rd)roastAt(e.clientX)};$('roast').onpointerup=$('roast').onpointercancel=()=>rd=false;
$('roast').onclick=e=>{const b=e.target.closest('button');if(b&&e.detail==0){S.blends[bench].roast=+b.dataset.r;benchLive();hop()}};
$('jar').onpointerdown=e=>{const m=S.blends[bench].mix;if(m.length<2)return;$('jar').classList.remove('mv');const r=$('jar').getBoundingClientRect(),v=(e.clientY-r.top)/r.height*100;let y=0,b=1e9;m.slice(0,-1).forEach((q,i)=>{y+=q[1];if(Math.abs(y-v)<b){b=Math.abs(y-v);gd=i}});$('jar').setPointerCapture(e.pointerId)};
$('jar').onpointermove=e=>{if(gd<0)return;const h=S.blends[bench],r=$('jar').getBoundingClientRect(),v=(e.clientY-r.top)/r.height*100-h.mix.slice(0,gd).reduce((a,m)=>a+m[1],0),o=h.mix[gd][1];slide(h,gd,v);if(h.mix[gd][1]!=o)benchLive()};
$('jar').onpointerup=$('jar').onpointercancel=()=>gd=-1;
$('done').onclick=()=>{const bk=backTo;bench=-1;gd=-1;rd=false;$('bench').className='';/* lo ya entregado no cambia; el globo se quita si el nuevo brew sí gusta */
  S.homes.forEach((h,i)=>{const c=cup(h);for(const s of mine(i))if(s.open&&fit(c,s)>=.7)s.m=Math.max(s.m,.7)});save();if(bk>=0)openSheet('home',bk);if(pend){say(pend);pend=''}};

/* ---------- HUD: solo toca el DOM cuando el dato cambió ---------- */
const memo={};const set=(id,el,v)=>{if(el&&(memo[id]!==v||el.textContent!==v)){memo[id]=v;el.textContent=v}};
function setSpeed(v){speed=v;if(v)store.set('spd',v);for(const b of $('spd').children){const on=+b.dataset.s==v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}}
$('spd').onclick=e=>{const b=e.target.closest('button');if(b)setSpeed(+b.dataset.s)};
function setQ(v){qv=v;store.set('qv',v?1:0);$('qB').classList.toggle('on',v);$('qB').setAttribute('aria-pressed',v);$('leg').classList.toggle('on',v)}
$('qB').onclick=()=>{setQ(!qv);note(PENTA[qv?5:2],.045,.2)};setQ(qv);
$('zh').onclick=()=>{auto=true;frameCity();dirtyUI=1};
const usd=v=>'$'+Math.floor(v).toLocaleString('en-GB');
function hud(){if(CASH())set('cash',$('cashN'),usd(S.cash));set('cup',$('cups'),S.cups.toLocaleString('en-GB')+(S.cups==1?' cup':' cups'));const y=S.month/12|0;set('when',$('when'),MONTHS[S.month%12]+(y?`, year ${y+1}`:''));liveSheet();if(T>noteT&&$('note').className)$('note').className='';if(S.place&&!$('note').className)say(S.place=='home'?'Tap a green block for your new roastery.':'Tap a café to give it bikes.');
  {const n=S.over?0:freeVans(),r=S.over?0:freeRoutes();set('van',$('vanN'),n+(n==1?' van':' vans'));set('rou',$('rouN'),r+(r==1?' route':' routes'));const c=RCOL[Math.max(0,S.routes.findIndex(q=>!q.on))];if(memo.rc!=c){memo.rc=c;$('rouP').style.setProperty('--c',c)}
   for(const[e,q,kd]of[['vanP',n,'van'],['rouP',r,'route']]){$(e).classList.toggle('has',q>0);$(e).classList.toggle('arm',arm>0&&armK==kd);if(!q&&arm==1&&armK==kd)arm=0}
   if(U&&T>uT)U=null;document.body.classList.toggle('put',!!S.place);$('unB').classList.toggle('has',!!U)}
  $('zh').classList.toggle('on',!auto);document.body.classList.toggle('night',night()>.5);
  if(!dirtyUI)return;dirtyUI=0;$('lives').innerHTML=S.lost?[0,1,2].map(i=>`<i class="${i<S.lost?'gone':''}"></i>`).join(''):'';$('lives').setAttribute('aria-label',`Cafés lost: ${S.lost} of 3. Tap to win one back.`);safeT=$('top').getBoundingClientRect().bottom+26}

/* ---------- PANTALLAS ---------- */
const show=(i,v)=>$(i).classList.toggle('on',v);let took=[];
function boatIn(){$('note').className='';draft=null;press=null;closeSheet();dirtyUI=1;const m=MONTHS[S.month%12];
  if(S.market){took=[];$('markT').textContent=CT.gad=='sacks'?`The bazaar in ${m}`:`Beans for ${m}`;$('markP').textContent=CT.gad=='sacks'?'Take two sacks. When the beans run out, Cerrado fills in.':'Two stay, one goes back on the boat.';$('mark').innerHTML=S.market.map(b=>{const q=BEANS[b];return`<button data-b="${b}" aria-pressed="false">${bag(b)}<div><span class="k">${q.c}</span><h3>${q.n}</h3><p>${cap1(q.d)}. Best ${RN_[q.i].toLowerCase()}.</p><span class="ef">${trait(q.t)}${TRAIT[q.t].n}, ${eff[q.t](CAP[q.q]/100)}</span></div><div class="mq"><b>${q.s}</b>max ${CAP[q.q]}%${CT.gad=='sacks'?`<br><span class="lf">+${sackOf(b)} cups</span>`:''}</div></button>`}).join('');marketBtn();show('market',true)}
  else if(S.cards){$('dealT').textContent=`${m} boat`;$('cards').innerHTML=S.cards.map(k=>`<button data-k="${k}" style="--a:${TINT[k]||'#e4dccb'}">${cardArt(k)}<h3>${CARDS[k].n}</h3><p>${CARDS[k].d}</p>${getsH(k)}</button>`).join('');show('deal',true)}}
/* lo que trae la carta, dibujado igual que en la bandeja */
const TINT={van:'#c9d8df',route:'#cfe0cd',home:'#efc9b4',drum:'#ecd3a4',cap:'#e8d6bb',speed:'#c9d8df',cold:'#cfdfe6',shelf:'#e8d6bb',store:'#ecd3a4',hub:'#cfe0cd',sack:'#cfe0cd',back:'#dad5e2'};
const getsH=k=>{const q=gains(k);return`<div class="gets">${q.route?'<span><svg viewBox="0 0 20 13"><path d="M2 11h7V2h9" fill="none" stroke="#cf4a38" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>1 route</span>':''}${q.van?`<span><svg viewBox="0 0 20 13"><rect y="1" width="20" height="11" rx="3.500" fill="#2e2823"/><rect x="13" y="3" width="3" height="7" rx="1" fill="#fbf9f4"/></svg>${q.van} van${q.van>1?'s':''}</span>`:''}</div>`};
/* la carta elegida vuela a la bandeja: así se ve de dónde salió cada cosa */
function flyCard(b,k){if(calm)return;const r=b.getBoundingClientRect(),c=b.cloneNode(true);c.className='flyc';c.removeAttribute('data-k');Object.assign(c.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px'});c.style.setProperty('--a',b.style.getPropertyValue('--a'));document.body.append(c);const X=innerWidth/2-r.left-r.width/2,Y=(k=='home'?innerHeight/2:innerHeight-50)-r.top-r.height*.3;c.animate([{transform:'none',opacity:1},{transform:`translate(${X}px,${Y}px) scale(.22) rotate(4deg)`,opacity:.9}],{duration:520,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).onfinish=()=>c.remove()}
function marketBtn(){const b=$('takeB');b.disabled=took.length!=2;b.textContent=took.length==2?'Take these two':took.length?'Pick one more':'Pick two';for(const q of $('mark').children){const on=took.includes(+q.dataset.b);q.classList.toggle('on',on);q.classList.toggle('off',took.length==2&&!on);q.setAttribute('aria-pressed',on)}}
$('mark').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.b;if(took.includes(i))took=took.filter(q=>q!=i);else{if(took.length>1)took.shift();took.push(i)}note(PENTA[i%8],.04,.2);marketBtn()};
/* ---------- LA TIENDA DE NEW YORK: el reloj se detiene mientras compras ---------- */
let tab='up',was2=1;const UPS=['van','route','drum','home','auto','store','shelf','cap','speed','cold'];
const upInfo=k=>k=='van'?['One more van','Put it on the route you choose.']:k=='drum'?['Another drum',S.homes.some(h=>h.drums<4)?`${S.homes[busiest()].n} roasts more coffee.`:'Every roastery is full.']:k=='auto'?['Head roaster',(h=>h?`Sets the heat at ${h.n} for you.`:'Every roastery has one.')(S.homes.find(h=>!h.auto))]:[CARDS[k].n,CARDS[k].d];
const tag=(p,ok,done)=>`<span class="pr${done?' dn':ok?'':' no'}">${done||usd(p)}</span>`;
function drawShop(){$('shopC').textContent=usd(S.cash);for(const b of $('shopT').children){const on=b.dataset.t==tab;b.className=on?'on':'';b.setAttribute('aria-pressed',on)}
  $('shopL').className=tab;$('shopL').innerHTML=tab=='up'?[...(S.lost?['back']:[]),...UPS].map(k=>{const[n,d]=upInfo(k),can=canUp(k),p=price(k),ok=can&&S.cash>=p;return`<button data-k="${k}" ${ok?'':'aria-disabled="true"'}>${cardArt(k)}<div><h3>${n}</h3><p>${d}</p></div>${tag(p,ok,can?'':'Max')}</button>`}).join('')
    :BEANS.map((q,b)=>b).filter(b=>b).sort((a,b)=>BEANP[BEANS[a].q]-BEANP[BEANS[b].q]||BEANS[a].s-BEANS[b].s).map(b=>{const q=BEANS[b],have=S.beans.includes(b),p=BEANP[q.q],ok=S.cash>=p;return`<button data-b="${b}" ${ok&&!have?'':'aria-disabled="true"'}>${bag(b)}<div><h3>${q.n}</h3><p>Quality ${q.s}, up to ${CAP[q.q]}%</p></div>${tag(p,ok,have?'Yours':'')}</button>`}).join('')}
function openShop(){if(!CASH()||S.over||S.place)return;closeSheet();draft=null;press=null;was2=speed;setSpeed(0);$('note').className='';drawShop();show('shop',true);$('shopL').scrollTop=0}
function closeShop(){show('shop',false);setSpeed(was2);dirtyUI=1;if(pend){say(pend);pend=''}save()}
$('cash').onclick=openShop;$('shopX').onclick=closeShop;$('shop').addEventListener('click',e=>{if(e.target==$('shop'))closeShop()});
$('shopT').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.t!=tab){tab=b.dataset.t;drawShop();$('shopL').scrollTop=0}};
$('shopL').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;if(!(k?buyUp(k):buyBean(+b.dataset.b))){note(150,.06,.2);return}
  if(k=='home'){placeSay();closeShop();return}if(k=='route')pend='A new route and a van are ready below.';if(!k)pend=`${BEANS[+b.dataset.b].n} is at the Blend House.`;note(784,.06,.4);const y=$('shopL').scrollTop;drawShop();$('shopL').scrollTop=y;save()};
const placeSay=()=>{if(S.place=='home'){pend='Tap a green block for your new roastery.';spots=null;const b=bestHome();auto=false;if(b)fly(b[0]*C+50,b[1]*C+50,Math.min(cam.z,.6))}else if(S.place)pend='A bike hub for you. Tap a café to give it bikes.'};
const after=()=>{dirtyUI=1;note(660,.06,.5);if(pend&&!S.cards){say(pend);pend=''}save()};
$('takeB').onclick=()=>{if(took.length!=2||!S.market)return;buy(took);show('market',false);placeSay();after()};
$('cards').onclick=e=>{const b=e.target.closest('button');if(!b||!S.cards)return;const k=b.dataset.k,q=gains(k);flyCard(b,k);choose(k);show('deal',false);if(!S.place)pend=q.route&&q.van?`${q.van} vans and a route are ready below.`:q.van?`${q.van} van${q.van>1?'s are':' is'} ready below.`:'';placeSay();after()};
function gameOver(){const was_=CIDS.filter(openC).length,b=Math.max(S.cups,bestOf(CT.id)),rec=S.cups>=b&&S.cups>0;store.set(key('best',CT.id),b);store.del(key('save',CT.id));const nw=CIDS.filter(openC).length>was_&&CIDS.find(i=>CITIES[i].need&&CITIES[i].need[0]==CT.id);$('overT').textContent=`Titan took ${CT.n}`;$('overP').textContent=nw?`${CITIES[nw].n} is open. It plays by its own rules.`:rec?'Your best run so far.':'Best run: '+b.toLocaleString('en-GB')+' cups.';$('oC').textContent=S.cups.toLocaleString('en-GB');$('oM').textContent=S.month;closeSheet();draft=null;show('over',true);note(110,.12,1.5,'sawtooth')}
const save=()=>{if(playing&&S&&!S.over)store.set(key('save',CT.id),JSON.stringify(S))};
const CIDS=Object.keys(CITIES);
function enter(o){useCity(o?o.city||'lon':pickC);if(o)restore(o);else newGame();bikeG.clear();rpath.length=0;fx.length=0;bits=[];tags=[];near_.clear();backs=[];spots=null;U=null;findDock();hint.g=hint.p=null;draft=null;arm=0;arP=null;bench=-1;$('bench').className='';for(const i of['start','over','menu','deal','market','shop'])show(i,false);document.body.className='';$('cash').style.display=CASH()?'':'none';document.documentElement.classList.toggle('cash',CASH());$('note').className='';playing=true;dirtyUI=1;pend='';closeSheet();auto=true;if(o&&o._z){cam={...o._z};auto=false}else frameCity();setSpeed(+store.get('spd')||1);store.set('city',CT.id);if(S.cards||S.market)boatIn();if(!S.first)say('Someone nearby wants to open a café.')}
const saved=id=>{try{const o=JSON.parse(store.get(key('save',id)));return o&&o.v==2&&!o.over?o:null}catch{return null}};
$('goNew').onclick=()=>{wake();enter()};$('goOn').onclick=()=>{wake();enter(saved(pickC))};$('again').onclick=()=>{pickC=CT.id;enter()};
/* pantalla de inicio: un póster por ciudad; el que queda al centro es el elegido */
const beansN=n=>`<span class="lv" role="img" aria-label="Difficulty ${n} of 5">${[1,2,3,4,5].map(q=>`<i class="${q<=n?'f':''}"></i>`).join('')}</span>`;
function drawCars(){$('car').innerHTML=CIDS.map(id=>{const c=CITIES[id],ok=openC(id),b=bestOf(id);return`<button class="city${ok?'':' lk'}" data-c="${id}"><div class="pst">${poster(id)}${ok?'':'<svg class="pad" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.500"/><path d="M8 11V7.500a4 4 0 0 1 8 0V11"/></svg>'}</div><div class="cap"><h3>${c.fmt}</h3><h2>${c.n}</h2><p>${beansN(c.lv)}<span>${b?`Best ${b.toLocaleString('en-GB')} cups`:ok?'New':'Locked'}</span></p></div></button>`}).join('');$('pg').innerHTML=CIDS.map(()=>'<i></i>').join('')}
function foot(id){pickC=id;const c=CITIES[id],ok=openC(id),go=ok&&!!saved(id);for(const e of $('car').children)e.classList.toggle('on',e.dataset.c==id);[...$('pg').children].forEach((e,i)=>e.classList.toggle('on',CIDS[i]==id));
  $('cT').textContent=c.txt;$('goNew').style.display=ok?'':'none';$('goNew').textContent=go?'New game':'Play';$('goNew').classList.toggle('p',!go);$('goOn').style.display=go?'':'none';
  if(ok)$('lock').textContent='';else{const h=Math.min(bestOf(c.need[0]),c.need[1]);$('lock').innerHTML=`<span>Best run in ${CITIES[c.need[0]].n}<b>${h} of ${c.need[1]} cups</b></span><i style="--p:${h/c.need[1]*100}%"></i>`}}
const slideTo=(id,soft)=>{const e=$('car').children[CIDS.indexOf(id)];$('car').scrollTo({left:e.offsetLeft-($('car').clientWidth-e.offsetWidth)/2,behavior:soft&&!calm?'smooth':'instant'})};
function pick_(id){drawCars();foot(id);slideTo(id)}
$('car').addEventListener('scroll',()=>{const m=$('car').scrollLeft+$('car').clientWidth/2;let b=null,d=1e9;for(const e of $('car').children){const v=Math.abs(e.offsetLeft+e.offsetWidth/2-m);if(v<d){d=v;b=e}}if(b&&b.dataset.c!=pickC){foot(b.dataset.c);note(PENTA[CIDS.indexOf(pickC)*2%8],.035,.2)}},{passive:true});
$('car').onclick=e=>{const b=e.target.closest('.city');if(!b)return;wake();if(b.dataset.c!=pickC)slideTo(b.dataset.c,1);else if(openC(pickC))enter(saved(pickC))};
function cities(){save();playing=false;speed=0;auto=true;closeSheet();$('note').className='';for(const i of['over','menu'])show(i,false);document.body.className='idle';show('start',true);pick_(CT.id)}
$('mCit').onclick=$('oCit').onclick=cities;
let was=1,sure=false;const menuT=()=>{$('mSnd').setAttribute('aria-checked',!mute);$('mNt').textContent=sure?'Tap again to lose this game':'Start over';$('mS_').textContent=playing?`${CT.n}, ${MONTHS[S.month%12]}. ${S.cups.toLocaleString('en-GB')} cups in ${S.shops.filter(s=>s.open&&!s.lost).length} cafés.`:'';$('mT').textContent=playing?'Paused':'Settings';$('mGo').textContent=playing?'Resume':'Done';for(const l of document.querySelectorAll('.ing'))l.style.display=playing?'':'none'};
const openMenu=()=>{was=speed||1;sure=false;if(playing)setSpeed(0);menuT();show('menu',true)};$('menuB').onclick=$('gear').onclick=openMenu;$('mGo').onclick=()=>{show('menu',false);if(playing)setSpeed(was)};
$('mSnd').onclick=()=>{mute=!mute;store.set('mute',mute?1:0);wake();menuT();note(660,.05,.3)};$('mNew').onclick=()=>{if(sure)enter();else{sure=true;menuT()}};
/* guía de café: seis efectos y todos los granos; tocar un efecto deja solo los suyos */
let gF='',gB=false;function drawGuide(){$('fxG').innerHTML=Object.keys(TRAIT).map(t=>`<button data-t="${t}" class="${gF==t?'on':''}" aria-pressed="${gF==t}"><h3><i>${trait(t)}</i>${TRAIT[t].n}</h3><p>${TRAIT[t].d}</p></button>`).join('');$('bkT').textContent=gF?TRAIT[gF].n+' beans':'All beans';
  $('bkG').innerHTML=BEANS.map((q,b)=>b).filter(b=>!gF||BEANS[b].t==gF).sort((a,b)=>BEANS[b].s-BEANS[a].s).map(b=>{const q=BEANS[b];return`<div>${bag(b)}<div><h3>${q.n}${S&&playing&&S.beans.includes(b)?'<em>Yours</em>':''}</h3><p>${q.c}. ${cap1(q.d)}. Best ${RN_[q.i].toLowerCase()}.</p><p class="ef">${trait(q.t)}${TRAIT[q.t].n}, up to ${eff[q.t](CAP[q.q]/100)}</p></div><div class="mq"><b>${q.s}</b>max ${CAP[q.q]}%</div></div>`}).join('').replaceAll('up to No effect','no effect')}
$('fxG').onclick=e=>{const b=e.target.closest('button');if(!b)return;gF=gF==b.dataset.t?'':b.dataset.t;drawGuide();note(PENTA[3],.035,.2)};
const openGuide=b=>{gB=b;gF='';drawGuide();show('menu',false);show('bk',true);$('bkS').scrollTop=0};$('mBk').onclick=()=>openGuide(false);$('gdB').onclick=()=>openGuide(true);$('bkX').onclick=()=>$('bk').querySelector('[data-back]').click();
const sub_=id=>{show('menu',false);show(id,true)};$('mHow').onclick=()=>sub_('how');
$('mRec').onclick=()=>{$('recL').innerHTML=CIDS.map(i=>`<li><div>${CITIES[i].n}<span>${bestOf(i)?bestOf(i).toLocaleString('en-GB')+' cups':openC(i)?'Not played yet':'Locked'}</span></div></li>`).join('');sub_('rec')};
for(const b of document.querySelectorAll('[data-back]'))b.onclick=()=>{show('how',false);show('rec',false);show('bk',false);if(gB){gB=false;return}menuT();show('menu',true)};
/* tocar fuera del panel lo cierra, igual que en una app */
$('menu').addEventListener('click',e=>{if(e.target==$('menu'))$('mGo').click()});for(const i of['how','rec','bk'])$(i).addEventListener('click',e=>{if(e.target==$(i))$(i).querySelector('[data-back]').click()});
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});

/* ---------- BUCLE ---------- */
let last=0,hudT=0,saveT=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;T+=dt;
  if(bench>=0||!playing)return; // la tostaduría tapa el mapa: no hay nada que mover ni pintar
  if(playing&&speed&&!S.over){let left=dt*speed;while(left>1e-6){const q=Math.min(.05,left);step(q);left-=q}}
  if(glide){if(goal||press||pinch)glide=null;else{const m=2600/Math.max(2600,Math.hypot(...glide)),e=Math.exp(-dt*4.2);cam.x-=glide[0]*m*dt/cam.z;cam.y-=glide[1]*m*dt/cam.z;glide=[glide[0]*m*e,glide[1]*m*e];const a=cam.x,b=cam.y;fix();if(a!=cam.x)glide[0]=0;if(b!=cam.y)glide[1]=0;if(Math.hypot(...glide)<14)glide=null}}
  if(goal&&!draft&&!press&&!pinch){goal.z=clamp(goal.z,minZ,2);const a=cw/dpr/2/goal.z,b=ch/dpr/2/goal.z;goal.x=clamp(goal.x,a,W-a);goal.y=clamp(goal.y,b,H-b);const f=calm?1:1-Math.exp(-dt*(goal.slow?1.8:5));cam.x+=(goal.x-cam.x)*f;cam.y+=(goal.y-cam.y)*f;cam.z+=(goal.z-cam.z)*f;if(Math.hypot(goal.x-cam.x,goal.y-cam.y)<1&&Math.abs(goal.z-cam.z)<.002)goal=null;fix()}
  if(draft&&press){const m=40,x=press.lx,y=press.ly,w=innerWidth,h=innerHeight,a=x<m?x-m:x>w-m?x-w+m:0,b=y<m?y-m:y>h-m?y-h+m:0;if(a||b){auto=false;goal=null;cam.x+=a*dt*9/cam.z;cam.y+=b*dt*9/cam.z;fix();drag(...toW(x,y))}}
  draw(dt);if(playing&&now-hudT>120){hudT=now;hud()}if(playing&&now-saveT>12000){saveT=now;save()}}
function boot(){resize();addEventListener('resize',()=>{resize();if(playing&&auto)frameCity();if(!playing)slideTo(pickC);if(bench>=0)benchLive();dirtyUI=1});bakeBase();show('start',true);const lc=store.get('city');pick_(CIDS.includes(lc)&&openC(lc)?lc:'lon');requestAnimationFrame(frame)}
boot();
/* guarda el juego completo en el aparato para abrirlo sin internet */
if('serviceWorker'in navigator&&(location.protocol=='https:'||location.hostname=='localhost')){/* si llegó una versión nueva y aún no se juega, entra de una vez */const had=navigator.serviceWorker.controller;let re=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!playing&&!re){re=true;location.reload()}});navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('off').textContent='Saved on this device. Works offline.'}).catch(()=>{})}
window.ultimaTaza={zoomTo:(x,y,z)=>{auto=false;fly(x,y,z)},openShop,closeShop,pick:pick_,cities,enter,get cam(){return cam},toS,setSpeed,openSheet,openBench,get draft(){return draft},get auto(){return auto}};
}
