'use strict';
/* REGLAS: todo el estado vive en S (JSON puro, se guarda y se carga tal cual).
   Aquí no se dibuja nada; cambiar un brew es escribir un número en S.machines. */
const BREWS=[{n:'Espresso',c:'#7a4524'},{n:'Filtro',c:'#d9922b'},{n:'Prensa',c:'#a8485a'},{n:'Frío',c:'#3c7f9c'}];
const RCOL=['#d8432f','#2f8f5b','#31579e','#e07b1f','#8a4aa0','#1fa0a0','#c43f7e'];
const RNAME=['roja','verde','azul','naranja','morada','turquesa','rosa'];
const LANE=[0,4.2,-4.2,8.4,-8.4,12,-12];
const MESES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const NAMES=['El Gato Pardo','La Esquina','Dos Azúcares','Niebla','Tinta','La Cuchara','Migas','El Paraguas','Buenos Días','Canela','La Tetera Rota','Franela','Vapor','El Andén','Sobremesa','Pan y Nata','Garabato','La Postal','Media Luna','Ruido Blanco','La Bufanda','Cerillo','El Reloj','Trébol','Hollín','La Llave','Domingo','Mirlo','Nube Baja','Corcho','Brújula','El Farol','Mantequilla','Tranvía','Primer Turno','La Gotera','Avellana','Piso Dos','El Zaguán','Lluvia Fina','Barrio Sur','Tostado','La Jarra','Cinco y Diez','Almanaque','El Muelle','Terrón','La Ventana','Remolino','Azotea'];
const MONTH=36, UNLOCK=[0,2,5,9], MAXSHOPS=70;
let S=null, geo=[];
const emit=(k,a)=>{if(typeof onSim=='function')onSim(k,a)};
const pick=a=>a[Math.random()*a.length|0];

function newGame(){S={v:1,t:0,mt:0,month:0,cups:0,lost:0,over:false,homes:[{x:HOMES[0][0],y:HOMES[0][1],d:doorOf(...HOMES[0])}],machines:[0],stock:[6,0,0,0],
  shops:[],routes:RCOL.map(()=>({on:false,home:0,stops:[]})),routeMax:2,vans:[],vanMax:3,up:{fast:0,cap:0,speed:0,cold:0,shelf:0},spawnT:9,evT:20,ev:null,cards:null,close:null,first:0};
  shut.fill(0);flushPaths();geo=[];placeShop(21,12,[0]);placeShop(22,8,[0]);return S}

/* --- valores que dependen del avance --- */
const vanCap=()=>6+2*S.up.cap, vanSpeed=()=>118*(1+.13*S.up.speed)*(S.ev&&S.ev.k=='rain'?.72:1), peak=()=>15+8*S.up.cold, shopCap=()=>8+3*S.up.shelf;
const roastRate=()=>.6*(1+.28*S.up.fast), stockCap=()=>24+4*S.homes.length;
const patience=()=>Math.max(14,46-S.month*1.6);
const spawnGap=()=>Math.max(8,21-S.month*.6);
const dayMul=()=>{const p=S.mt/MONTH;return p<.28?1.3:p<.68?1:.62};
const night=()=>{const p=S.mt/MONTH;return p<.06?1-p/.06*1:p<.66?0:p<.8?(p-.66)/.14:1};
const unlocked=()=>UNLOCK.filter(m=>S.month>=m).length;
const demand=s=>s.r*(1+.05*S.month+.0032*S.month*S.month)*dayMul()*(S.ev&&S.ev.k=='rush'&&Math.hypot(s.x-S.ev.x,s.y-S.ev.y)<S.ev.r?2.3:1);
const fresh=a=>{const p=peak();return a<=p?1:Math.max(.4,1-(a-p)/45)};
const freeVans=()=>S.vanMax-S.vans.length, freeRoutes=()=>S.routeMax-S.routes.filter(r=>r.on).length;
const alive=i=>S.shops[i]&&!S.shops[i].lost;

/* --- cafés --- */
function placeShop(x,y,brews){const d=doorOf(x,y);if(d<0)return -1;
  S.shops.push({c:ci(x,y),cx:x,cy:y,x:x*C+50,y:y*C+50,d,n:NAMES[S.shops.length%NAMES.length],s:brews.map(b=>({b,n:4})),r:(.062+Math.random()*.026)/Math.sqrt(brews.length),a:0,lost:false,t:S.t,f:1});
  emit('shop',S.shops.length-1);return S.shops.length-1}
function spawn(){if(S.shops.filter(s=>!s.lost).length>=MAXSHOPS)return;
  const R=3.6+S.month*1.25,h=S.homes,u=unlocked();let best=null,bv=-1e9;
  for(let q=0;q<60;q++){const o=pick(h),a=Math.random()*6.283,r=1.8+Math.random()*R,x=Math.round(o.x+Math.cos(a)*r*1.25),y=Math.round(o.y+Math.sin(a)*r);
    if(x<2||y<2||x>GW-3||y>GH-3||cell[ci(x,y)]!='lot')continue;const d=doorOf(x,y);if(d<0)continue;
    let m=99;for(const s of S.shops)m=Math.min(m,Math.hypot(s.cx-x,s.cy-y));for(const k of h)m=Math.min(m,Math.hypot(k.x-x,k.y-y));if(m<1.9)continue;
    const p=path(h[0].d,d);if(!p)continue;let l=1e9;for(const k of h){const w=path(k.d,d);if(w)l=Math.min(l,w.len)}if(l>(R+2.5)*140)continue;
    const v=-Math.abs(m-2.9)+Math.random()*3;if(v>bv){bv=v;best=[x,y]}}
  if(!best)return;
  const cnt=[0,0,0,0];for(const s of S.shops)if(!s.lost)for(const k of s.s)cnt[k.b]++;
  let b=0,m=1e9;for(let i=0;i<u;i++){const w=cnt[i]*(i?1.25:1)+Math.random()*5;if(w<m){m=w;b=i}}
  const br=[b];if(S.month>=7&&u>1&&Math.random()<.16+S.month*.012){let k;do k=Math.random()*u|0;while(k==b);br.push(k)}
  placeShop(...best,br)}
function loseShop(i){const s=S.shops[i];s.lost=true;s.a=1;S.lost++;for(let r=0;r<S.routes.length;r++)if(S.routes[r].on&&S.routes[r].stops.includes(i))setStops(r,S.routes[r].stops.filter(k=>k!=i));
  emit('lost',i);if(S.lost>=3){S.over=true;emit('over')}}

/* --- rutas --- */
function buildGeo(r){const R=S.routes[r];if(!R.on){geo[r]=null;return}
  const doors=[S.homes[R.home].d,...R.stops.map(i=>S.shops[i].d)];const N=[doors[0]],at=[0];
  for(let i=1;i<doors.length;i++){const p=path(doors[i-1],doors[i])||(()=>{const k=shut.slice();shut.fill(0);flushPaths();const q=path(doors[i-1],doors[i]);shut.set(k);flushPaths();return q})()||[doors[i-1],doors[i]];for(let q=1;q<p.length;q++)N.push(p[q]);at.push(N.length-1)}
  geo[r]=lay(N,at,LANE[r])}
/* corre la línea a su carril para que varias rutas quepan en una calle */
function lay(N,at,o){const n=N.length,X=new Float32Array(n),Y=new Float32Array(n),L=new Float32Array(n);
  const nor=i=>{let dx=nx[N[i+1]]-nx[N[i]],dy=ny[N[i+1]]-ny[N[i]];const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;if(dx<-.01||(Math.abs(dx)<=.01&&dy<0)){dx=-dx;dy=-dy}return[-dy,dx]};
  for(let i=0;i<n;i++){const x=nx[N[i]],y=ny[N[i]];if(n<2){X[i]=x;Y[i]=y;continue}const a=nor(Math.max(0,i-1)),b=nor(Math.min(n-2,i));const k=1+a[0]*b[0]+a[1]*b[1];const f=k>.15?o/k:0;const ax=k>.15?(a[0]+b[0])*f:a[0]*o,ay=k>.15?(a[1]+b[1])*f:a[1]*o;X[i]=x+ax;Y[i]=y+ay}
  for(let i=1;i<n;i++)L[i]=L[i-1]+Math.hypot(X[i]-X[i-1],Y[i]-Y[i-1]);
  return{N,X,Y,L,at,ss:at.map(i=>L[i]),len:L[n-1]}}
function posAt(g,s){let a=0,b=g.L.length-1;while(b-a>1){const m=a+b>>1;g.L[m]<=s?a=m:b=m}const l=g.L[b]-g.L[a]||1,f=clamp((s-g.L[a])/l,0,1);return[g.X[a]+(g.X[b]-g.X[a])*f,g.Y[a]+(g.Y[b]-g.Y[a])*f,Math.atan2(g.Y[b]-g.Y[a],g.X[b]-g.X[a])]}
function nearS(g,x,y){let m=1e18,s=0;for(let i=1;i<g.X.length;i++){const ax=g.X[i-1],ay=g.Y[i-1],dx=g.X[i]-ax,dy=g.Y[i]-ay,q=dx*dx+dy*dy||1,f=clamp(((x-ax)*dx+(y-ay)*dy)/q,0,1),d=(ax+dx*f-x)**2+(ay+dy*f-y)**2;if(d<m){m=d;s=g.L[i-1]+f*Math.sqrt(q)}}return[s,Math.sqrt(m)]}
function regeo(r){const old=geo[r];const vs=S.vans.filter(v=>v.r==r),ps=vs.map(v=>old?posAt(old,v.s):null);buildGeo(r);const g=geo[r];if(!g)return;
  vs.forEach((v,i)=>{if(!ps[i])return;const p=ps[i];if(v.load){v.s=0;v.n=0;return}v.s=nearS(g,p[0],p[1])[0];const q=posAt(g,v.s);v.jx=(v.jx||0)+p[0]-q[0];v.jy=(v.jy||0)+p[1]-q[1];
    if(v.dir>0){v.n=g.ss.findIndex(k=>k>=v.s-.01);if(v.n<=0)v.n=Math.min(1,g.ss.length-1)}else{v.n=0;for(let k=0;k<g.ss.length;k++)if(g.ss[k]<=v.s+.01)v.n=k}});emit('geo',r)}
function setStops(r,stops){const R=S.routes[r];stops=stops.filter((s,i)=>alive(s)&&stops.indexOf(s)==i);if(!stops.length)return delRoute(r);R.stops=stops;regeo(r)}
function addRoute(home,stops){if(freeRoutes()<1||!stops.length)return -1;const r=S.routes.findIndex(q=>!q.on);S.routes[r]={on:true,home,stops:stops.slice()};buildGeo(r);if(freeVans()>0)addVan(r);emit('geo',r);return r}
function delRoute(r){S.routes[r]={on:false,home:0,stops:[]};S.vans=S.vans.filter(v=>v.r!=r);geo[r]=null;emit('geo',r)}
function addVan(r){if(freeVans()<1||!S.routes[r].on)return false;S.vans.push({r,s:0,n:0,dir:1,wait:0,load:1,lt:0,g:[0,0,0,0],age:0,jx:0,jy:0});emit('vans');return true}
function rmVan(r){for(let i=S.vans.length-1;i>=0;i--)if(S.vans[i].r==r){S.vans.splice(i,1);emit('vans');return}}
const cargo=v=>v.g[0]+v.g[1]+v.g[2]+v.g[3];

/* --- furgonetas --- */
function loading(v,dt){for(const o of S.vans)if(o.r==v.r&&o.load){if(o!=v)return;break}
  v.lt+=dt;if(v.lt<.13)return;const R=S.routes[v.r],need=[0,0,0,0],cap=shopCap(),n=cargo(v);
  for(const i of R.stops)if(alive(i))for(const k of S.shops[i].s)need[k.b]+=cap-k.n;
  for(const o of S.vans)if(o.r==v.r&&!(o.load&&o!=v))for(let b=0;b<4;b++)need[b]-=o.g[b];
  let b=-1,m=.8;for(let i=0;i<4;i++)if(S.stock[i]>=1&&need[i]>m){m=need[i];b=i}
  if(n<vanCap()&&b>=0){v.g[b]++;S.stock[b]--;v.lt=0;return}
  if(n>=vanCap()||(n>0&&v.lt>1.4)){v.load=0;v.dir=1;v.n=1;v.age=0;v.lt=0}}
function arrive(v){const R=S.routes[v.r];if(v.n==0){for(let b=0;b<4;b++)S.stock[b]=Math.min(stockCap(),S.stock[b]+(fresh(v.age)>.8?v.g[b]:0));v.g=[0,0,0,0];v.load=1;v.lt=0;v.dir=1;v.wait=.3;return}
  const i=R.stops[v.n-1],s=S.shops[i],cap=shopCap(),f=fresh(v.age);let got=0;
  if(s&&!s.lost)for(const k of s.s){if(v.g[k.b]<=0)continue;let others=1;if(v.dir>0)for(let q=v.n;q<R.stops.length;q++){const o=S.shops[R.stops[q]];if(!o.lost&&o.s.some(z=>z.b==k.b&&z.n<cap-1))others++}
    const q=Math.min(v.g[k.b],Math.ceil(v.g[k.b]/others),Math.floor(cap-k.n+.6));if(q>0){v.g[k.b]-=q;k.n=Math.min(cap,k.n+q*f);got+=q}}
  if(got){s.f=f;v.wait=.35+.07*got;emit('drop',{i,got,f,r:v.r});if(!S.first)S.first=1}
  if(v.dir>0&&(v.n>=R.stops.length||cargo(v)==0))v.dir=-1;v.n+=v.dir}
function vanStep(v,dt){const g=geo[v.r];if(!g)return;const e=Math.exp(-dt*5);v.jx*=e;v.jy*=e;if(!v.load&&cargo(v)>0)v.age+=dt;if(v.wait>0){v.wait-=dt;return}
  if(v.load){loading(v,dt);return}const T=g.ss[v.n],d=T-v.s,q=vanSpeed()*dt;if(Math.abs(d)<=q){v.s=T;arrive(v)}else v.s+=Math.sign(d)*q}

/* --- sucesos --- */
function startEvent(){const u=unlocked(),o=[];const live=S.shops.filter(s=>!s.lost);
  const st=STATIONS.filter(q=>live.filter(s=>Math.hypot(s.x-q.x,s.y-q.y)<480).length>=2);if(st.length)o.push(()=>{const q=pick(st);return{k:'rush',x:q.x,y:q.y,r:480,d:15,m:`Hora pico en ${q.n}: los cafés cercanos venden al doble`}});
  if(S.month>=4)o.push(()=>({k:'rain',d:20,m:'Llueve: las furgonetas van más lento'}));
  if(u>1)o.push(()=>{const b=Math.random()*u|0;return{k:'frost',b,d:20,m:`Helada en el origen: ${BREWS[b].n.toLowerCase()} se prepara a la mitad`}});
  const used=bridges.map((b,i)=>i).filter(i=>geo.some(g=>g&&g.N.includes(bridges[i].mids[1])));
  if(S.month>=5&&used.length)o.push(()=>({k:'bridge',b:pick(used),d:26,m:''}));
  if(!o.length)return;const e=pick(o)();e.end=S.t+e.d;
  if(e.k=='bridge'){const b=bridges[e.b];e.m=`El puente ${b.name} se cerró: las rutas rodean`;setShut(e.b,1)}
  S.ev=e;emit('event',e)}
function setShut(i,v){for(const m of bridges[i].mids)shut[m]=v;flushPaths();for(let r=0;r<S.routes.length;r++)if(S.routes[r].on)regeo(r);emit('bridge')}
function endEvent(){const e=S.ev;S.ev=null;if(e.k=='bridge')setShut(e.b,0);S.evT=Math.max(9,27-S.month)+Math.random()*8}

/* --- cartas del mes --- */
const CARDS={
 van:{n:'Dos furgonetas',d:'Se suman a las que tienes libres.',c:'#d8432f',w:4,ok:()=>1,go(){S.vanMax+=2}},
 route:{n:'Ruta nueva',d:'Un color más para dibujar, con una furgoneta incluida.',c:'#31579e',w:3.5,ok:()=>S.routeMax<7,go(){S.routeMax++;S.vanMax++}},
 machine:{n:'Otra barra',d:'Prepara un brew más al mismo tiempo.',c:'#7a4524',w:3.5,ok:()=>S.machines.length<6,go(){const u=unlocked(),c=S.machines;let b=0;for(let i=0;i<u;i++)if(!c.includes(i))b=i;S.machines.push(b)}},
 fast:{n:'Molino rápido',d:'Todas las barras preparan 28 % más rápido.',c:'#d9922b',w:2.4,ok:()=>S.up.fast<4&&S.month>1,go(){S.up.fast++}},
 cap:{n:'Caja más grande',d:'Cada furgoneta lleva 2 tazas más.',c:'#2f8f5b',w:2.4,ok:()=>S.up.cap<4,go(){S.up.cap++}},
 speed:{n:'Motor afinado',d:'Las furgonetas van 13 % más rápido.',c:'#1f8d8d',w:2.2,ok:()=>S.up.speed<4,go(){S.up.speed++}},
 cold:{n:'Termo doble',d:'El café aguanta fresco 8 segundos más.',c:'#3c7f9c',w:1.6,ok:()=>S.up.cold<3&&S.month>2,go(){S.up.cold++}},
 shelf:{n:'Repisas hondas',d:'Cada café guarda 3 tazas más.',c:'#8a4aa0',w:1.8,ok:()=>S.up.shelf<3&&S.month>1,go(){S.up.shelf++}},
 home:{n:'Segunda tostaduría',d:'Abre en otra zona de la ciudad y comparte tus barras.',c:'#9a3b2b',w:3,ok:()=>S.homes.length<4&&S.month>=4,go(){let bv=-1,bh;for(const h of HOMES){if(S.homes.some(k=>k.x==h[0]&&k.y==h[1]))continue;let v=0;for(const s of S.shops)if(!s.lost){const d=Math.hypot(s.cx-h[0],s.cy-h[1]);if(d<Math.min(...S.homes.map(k=>Math.hypot(s.cx-k.x,s.cy-k.y))))v++}if(v>bv){bv=v;bh=h}}S.homes.push({x:bh[0],y:bh[1],d:doorOf(...bh)});S.vanMax++;emit('home',S.homes.length-1)}},
 back:{n:'Recuperar un café',d:'Titán suelta uno de los que te quitó.',c:'#6b5a94',w:2.6,ok:()=>S.lost>0,go(){const s=S.shops.filter(s=>s.lost).pop();s.lost=false;s.a=0;for(const k of s.s)k.n=5;S.lost--;emit('shop',S.shops.indexOf(s))}}};
/* si las barras ya no alcanzan, el mes siempre ofrece cómo producir más */
const shortage=()=>S.shops.reduce((a,s)=>a+(s.lost?0:demand(s)/dayMul()*s.s.length),0)>S.machines.length*roastRate()*.9;
function deal(){const o=Object.keys(CARDS).filter(k=>CARDS[k].ok()),r=[];const base=['van','route'].filter(k=>o.includes(k));
  const take=l=>{let t=l.reduce((a,k)=>a+CARDS[k].w,0)*Math.random();for(const k of l){t-=CARDS[k].w;if(t<=0)return k}return l[0]};
  if((S.month==2||S.month==5)&&o.includes('machine'))r.push('machine');else if(shortage()&&(o.includes('machine')||o.includes('fast')))r.push(o.includes('machine')?'machine':'fast');else if(Math.random()<.6)r.push(take(base));
  while(r.length<2)r.push(take(o.filter(k=>!r.includes(k))));if(Math.random()<.5)r.reverse();return r}
function choose(k){CARDS[k].go();S.cards=null;emit('vans')}
function newMonth(){const u=unlocked();S.month++;S.vanMax++;S.cards=deal();if(unlocked()>u)emit('unlock',unlocked()-1);emit('month')}

/* --- reloj --- */
function step(dt){if(S.over||S.cards)return;S.t+=dt;S.mt+=dt;
  const per=S.machines,cap=stockCap(),rr_=roastRate();for(let i=0;i<per.length;i++){const b=per[i];S.stock[b]=Math.min(cap,S.stock[b]+rr_*dt*(S.ev&&S.ev.k=='frost'&&S.ev.b==b?.5:1))}
  const pt=patience(),grace=S.first?1:0;
  for(let i=0;i<S.shops.length;i++){const s=S.shops[i];if(s.lost)continue;const d=demand(s)*dt*grace;let dry=0;
    for(const k of s.s){if(k.n>0){k.n-=d;s.q=(s.q||0)+d;if(s.q>=1){s.q--;S.cups++;emit('cup',i)}}if(k.n<=0){k.n=0;dry++}}
    if(dry&&grace){s.a+=dt/pt*(dry/s.s.length);if(s.a>=1){loseShop(i);if(S.over)return}}else if(s.a>0)s.a=Math.max(0,s.a-dt/(pt*.5))}
  for(const v of S.vans)vanStep(v,dt);
  if(S.first){S.spawnT-=dt;if(S.spawnT<=0){spawn();S.spawnT=spawnGap()*(.8+Math.random()*.4)}
    if(S.ev){if(S.t>=S.ev.end)endEvent()}else if(S.month>=3){S.evT-=dt;if(S.evT<=0)startEvent()}}else{S.mt=Math.min(S.mt,5)}
  if(S.mt>=MONTH){S.mt-=MONTH;newMonth()}}
function restore(o){S=o;shut.fill(0);flushPaths();if(S.ev&&S.ev.k=='bridge')for(const m of bridges[S.ev.b].mids)shut[m]=1;geo=[];for(let r=0;r<S.routes.length;r++)buildGeo(r)}
