'use strict';
/* REGLAS: todo el estado vive en S (JSON puro, se guarda y se carga tal cual).
   Aquí no se dibuja nada. Los blends (S.blends) se crean en la Blend House, junto al río;
   cada tostaduría (S.homes) elige uno, su fuego, y guarda grano verde y café tostado. Cambiar un blend es
   escribir unos números, por eso no puede trabar el mapa. La calidad va siempre de 0 a 100. */
const ROAST=['#e2bb7c','#cf9a50','#b2773a','#8a5530','#694024','#4a2d1c','#2d1d14'], RN_=['Blonde','Light','Golden','Medium','Deep','Dark','Black'];
/* granos: q = clase (1 a 5, decide cuánto puede ocupar), s = calidad de 0 a 100, i = su tueste ideal */
const CAP=[0,100,100,70,45,30];
const BEANS=[
 {n:'Cerrado',c:'Brazil',q:2,s:48,i:3,t:'plain',k:'#c08a3e',d:'cocoa, toast'},
 {n:'Dak Lak',c:'Vietnam',q:1,s:32,i:5,t:'rich',k:'#7d5a3c',d:'walnut, molasses'},
 {n:'Chiapas',c:'Mexico',q:3,s:61,i:2,t:'quick',k:'#b5533c',d:'almond, apple'},
 {n:'Coorg',c:'India',q:3,s:63,i:4,t:'lasting',k:'#5f7f5a',d:'clove, cedar'},
 {n:'Mandheling',c:'Sumatra',q:3,s:65,i:5,t:'rich',k:'#4c5f58',d:'earth, dark cocoa'},
 {n:'Marcala',c:'Honduras',q:3,s:60,i:3,t:'hardy',k:'#c9a13b',d:'honey, pear'},
 {n:'Nariño',c:'Colombia',q:4,s:77,i:3,t:'hardy',k:'#8c4a5e',d:'panela, cherry'},
 {n:'Huehuetenango',c:'Guatemala',q:4,s:79,i:2,t:'lasting',k:'#3f7486',d:'orange, toffee'},
 {n:'Coatepec',c:'Mexico',q:4,s:75,i:4,t:'rich',k:'#94643a',d:'chocolate, plum'},
 {n:'Mbeya',c:'Tanzania',q:4,s:76,i:2,t:'quick',k:'#d07b3f',d:'blackcurrant, lime'},
 {n:'Tarrazú',c:'Costa Rica',q:4,s:81,i:2,t:'bright',k:'#6d8f4e',d:'mandarin, honey'},
 {n:'Sidama',c:'Ethiopia',q:5,s:91,i:1,t:'bright',k:'#b6728f',d:'jasmine, peach'},
 {n:'Nyeri',c:'Kenya',q:5,s:93,i:1,t:'quick',k:'#a63d3d',d:'grapefruit, blackberry'},
 {n:'Boquete',c:'Panama',q:5,s:96,i:1,t:'lasting',k:'#7a74a8',d:'bergamot, papaya'}];
const TRAIT={plain:{n:'Plain',d:'No effect. Always available.'},hardy:{n:'Loyal',d:'Cafés wait up to 60% longer for a refill.'},quick:{n:'Quick',d:'Roasts up to 45% faster.'},lasting:{n:'Lasting',d:'Stays fresh up to 12 seconds longer.'},rich:{n:'Rich',d:'Each crate serves up to 30% more cups.'},bright:{n:'Inviting',d:'Cafés grow up to 80% sooner.'}};
const KIND=[{n:'Kiosk',d:.7,cap:-2,ask:30,t:'A window on the street. Quick cups for people in a hurry.'},{n:'Café',d:1,cap:0,ask:40,t:'Tables and regulars. They notice when the coffee drops.'},{n:'Tasting room',d:1.1,cap:2,ask:56,t:'People come for the coffee itself. Only fine blends will do.'}];
/* fuego de la tostaduría: q = puntos de calidad, r = ritmo. En Low se detiene en la marca de frescura */
const HEAT=[{n:'Low',q:4,r:.7},{n:'Medium',q:0,r:1},{n:'High',q:-8,r:1.45}];
/* segundos de frescura según el tueste: lo muy tostado se hace viejo antes */
const KEEP=[5,4,2,0,-2,-4,-6];
const RCOL=['#cf4a38','#35607f','#3f8a63','#d98a2b','#7d5a94','#2f9a9a','#b9507a'];
const RNAME=['Red','Blue','Green','Amber','Violet','Teal','Pink'];
const LANE=[0,9,-9,17,-17,22,-22];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const NAMES=['The Grey Cat','Two Sugars','Corner Room','Fogbound','Inkwell','Little Spoon','Crumbs','The Umbrella','Good Morning','Cinnamon','Broken Teapot','Flannel','Steam','Platform One','Second Cup','Bread & Cream','Doodle','The Postcard','Half Moon','White Noise','The Scarf','Matchbox','Slow Clock','Clover','Soot','The Latchkey','Sunday','Blackbird','Low Cloud','Corkboard','Compass','The Lantern','Butterfly','Tramline','First Shift','Leaky Roof','Hazel','Second Floor','The Hallway','Thin Rain','South Side','Toasted','The Jug','Five & Ten','Almanac','The Jetty','Sugar Lump','Window Seat','Whirl','Rooftop'];
const MONTH=160, MAXSHOPS=70;
let S=null, geo=[];
const emit=(k,a)=>{if(typeof onSim=='function')onSim(k,a)};
const pick=a=>a[Math.random()*a.length|0];

/* --- tostadurías --- */
const homeName=n=>{const k=((S&&S.homes)||[]).filter(h=>h.n.replace(/ \d$/,'')==n).length;return k?n+' '+(k+1):n};
const mkHome=([x,y])=>({x,y,d:doorOf(x,y),n:homeName(area(x,y)[0]),bl:0,heat:1,green:48,stock:6,prog:0,old:0,drums:1});
function newGame(id){loadCity(id||CT.id);S=null;S={v:2,city:CT.id,bikes:[],place:null,t:0,mt:0,month:0,cups:0,lost:0,over:false,homes:HOMES.slice(0,CT.open||1).map(mkHome),blends:[{mix:[[0,100]],roast:3}],mill:null,fresh:0,beans:[0],sacks:{},
  shops:[],routes:RCOL.map(()=>({on:false,home:0,stops:[]})),routeMax:CT.start,vans:[],vanMax:CT.start,up:{cap:0,speed:0,cold:0,shelf:0,store:0,sack:0},
  taste:[0,1,2].map(()=>Math.random()),spawnT:.3,evT:60,ev:null,cards:null,market:null,first:0};
  if(CASH())Object.assign(S,{cash:CT.cash,earn:0,got:{}});
  shut.fill(0);flushPaths();geo=[];S.mill=millSpot();
  if(CT.gad=='sacks'){addSacks(7,70);S.blends.push({mix:[[0,55],[7,45]],roast:3});S.homes[0].bl=1}return S}
/* la Blend House: la cuadra libre a la orilla del agua más cercana a la primera tostaduría */
function millSpot(){const h=HOMES[0];let b=null,m=1e9;for(let y=3;y<GH-3;y++)for(let x=3;x<GW-3;x++){if(cell[ci(x,y)]!='lot'||onRail(x,y)||bank(x*C+50,y*C+50)>125)continue;const d=Math.hypot(x-h[0],y-h[1]);
    if(d>=m||Math.hypot(x-CT.first[0],y-CT.first[1])<2.9||HOMES.some(k=>Math.hypot(k[0]-x,k[1]-y)<2)||S.shops.some(s=>Math.hypot(s.cx-x,s.cy-y)<1.9))continue;const o=doorOf(x,y);if(o<0||!path(o,S.homes[0].d))continue;m=d;b=[x,y,o]}return b}
/* --- Istanbul: los granos finos llegan en costales y se acaban. S.sacks[b] = tazas que quedan de ese grano.
   Lo que falte en un blend lo cubre el Cerrado, que nunca se acaba: la calidad baja sola, nada se detiene. --- */
const limited=b=>CT.gad=='sacks'&&BEANS[b].q>2, left=b=>limited(b)?S.sacks[b]||0:1/0, out=b=>left(b)<1;
const sackOf=b=>Math.round(CT.sack[BEANS[b].q]*(1+.12*S.month)*(1+.4*(S.up.sack||0))/5)*5;
function addSacks(b,n){if(!S.beans.includes(b))S.beans.push(b);if(limited(b))S.sacks[b]=(S.sacks[b]||0)+n}
function inJar(B){if(!B.mix.some(m=>out(m[0])))return B.mix;const o=B.mix.filter(m=>!out(m[0])).map(m=>m.slice()),n=100-o.reduce((a,m)=>a+m[1],0),c=o.find(m=>!m[0]);if(c)c[1]+=n;else o.push([0,n]);return o}
const dry=B=>B.mix.map(m=>m[0]).filter(out);
/* tazas que aún salen de un blend antes de que se le acabe un grano */
const lasts=B=>Math.floor(Math.min(...B.mix.map(m=>left(m[0])*100/m[1])));
function useBeans(B,n){for(const[b,p]of B.mix)if(limited(b)&&!out(b)){S.sacks[b]=Math.max(0,S.sacks[b]-n*p/100);if(out(b)){S.sacks[b]=0;emit('dry',b)}}}
/* lo que da un blend por sí solo: calidad, tueste ideal, frescura y ritmo */
function blendOf(B){let s=0,i=0;const t={plain:0,hardy:0,quick:0,lasting:0,rich:0,bright:0};for(const[b,p]of inJar(B)){s+=BEANS[b].s*p/100;i+=BEANS[b].i*p/100;t[BEANS[b].t]+=p/100}
  const off=Math.max(0,Math.abs(B.roast-i)-.5);return{t,raw:s,ideal:Math.round(i),q:clamp(Math.round(s-4*off**1.4),1,100),peak:14+8*S.up.cold+12*t.lasting+KEEP[B.roast],pace:(1+.45*t.quick)*(1-.006*(s-48)),rich:1+.3*t.rich}}
const mixOf=h=>S.blends[h.bl];
/* lo que sale de una tostaduría: su blend con su fuego */
function brewOf(h){const b=blendOf(mixOf(h)),f=HEAT[h.heat];return{...b,q:clamp(b.q+f.q,1,100),rate:(CT.base||.68)*h.drums*b.pace*(CT.heat?CT.heat[h.heat]:f.r)}}
const batch=h=>6*h.drums, BURN=45; // puntos que pierde lo del todo quemado
const cup=h=>{const b=brewOf(h);return{r:mixOf(h).roast,q:clamp(Math.round(b.q-BURN*(h.burn||0)),1,100),p:b.peak,v:b.rich,w:b.t.hardy,g:b.t.bright}}; // lo que se lleva cada furgoneta
/* calidad que pide un café: según su tipo, su barrio y el avance del año */
const ask=s=>Math.min(86,Math.round((CT.ask||KIND.map(k=>k.ask))[s.k]+s.w*6+S.month*(CT.rise||1.6)));
/* cuánto rinde un café en cada lugar. En Istanbul los tasting rooms regresan lo que no llega a su marca */
const picky=s=>CT.gad=='sacks'&&s.k==2, fit=(c,s)=>picky(s)&&c.q<ask(s)?0:clamp(1-(ask(s)-c.q)*.025,.35,1);
/* blends guardados: hasta cinco; uno en uso no se borra */
const MAXB=5;
function newBlend(from){if(S.blends.length>=MAXB)return -1;const b=S.blends[from]||S.blends[0];S.blends.push({mix:b.mix.map(m=>m.slice()),roast:b.roast});return S.blends.length-1}
function cutBlend(i){if(S.blends.length<2||S.homes.some(h=>h.bl==i))return false;S.blends.splice(i,1);for(const h of S.homes)if(h.bl>i)h.bl--;return true}
/* cambia la parte de un grano y reparte el resto respetando los topes */
function addBean(h,b){if(h.mix.length>=4||h.mix.some(m=>m[0]==b))return false;const w=Math.min(25,CAP[BEANS[b].q]);let left=w;
  while(left>0){const m=h.mix.filter(m=>m[1]>5).sort((a,b)=>b[1]-a[1])[0];if(!m)break;m[1]-=5;left-=5}h.mix.push([b,w-left]);return true}
function dropBean(h,b){const o=h.mix.filter(m=>m[0]!=b);if(!o.length||o.reduce((a,m)=>a+CAP[BEANS[m[0]].q],0)<100)return false;
  let left=100-o.reduce((a,m)=>a+m[1],0);while(left>0){const m=o.filter(m=>m[1]<CAP[BEANS[m[0]].q]).sort((a,b)=>b[1]-a[1])[0];m[1]+=5;left-=5}h.mix=o;return true}
/* mueve la frontera entre la capa i y la i+1 */
function slide(h,i,v){const a=h.mix[i],b=h.mix[i+1],s=a[1]+b[1],lo=Math.max(5,s-CAP[BEANS[b[0]].q]),hi=Math.min(s-5,CAP[BEANS[a[0]].q]);a[1]=clamp(Math.round(v/5)*5,lo,hi);b[1]=s-a[1]}

/* --- valores que dependen del avance --- */
const vanCap=()=>6+2*S.up.cap, vanSpeed=()=>126*(1+.13*S.up.speed)*(S.ev&&S.ev.k=='rain'?.72:1), shopCap=s=>8+KIND[s.k].cap+3*S.up.shelf+3*(s.z||0)+(s.hub?14:0);
const stockCap=h=>16+10*h.drums+12*(S.up.store||0), freshMark=h=>Math.floor(stockCap(h)*.65), greenCap=h=>48*h.drums;
const patience=s=>s&&!s.open?Math.max(45,100-S.month*3):Math.max(24,88-S.month*3)*(1+.6*(s&&s.b&&s.b.w||0));
const spawnGap=()=>Math.max(40,82-S.month*2.6);
/* un café bien surtido crece: más mesas y más tazas. Hasta dos veces */
const GROW=[MONTH*1.1,MONTH*2.6];
const dayMul=()=>{const p=S.mt/MONTH;return p<.28?1.3:p<.68?1:.62};
const night=()=>{const p=S.mt/MONTH;return p<.04&&S.month?1-p/.04:p<.68?0:p<.75?(p-.68)/.07:1};
const demand=s=>CT.hard*s.r*(1+.2*(s.z||0))*(1+.03*S.month+.002*S.month*S.month)*dayMul()*(S.ev&&S.ev.k=='rush'&&Math.hypot(s.x-S.ev.x,s.y-S.ev.y)<S.ev.r?2:1);
const fresh=(a,p)=>a<=p?1:Math.max(.4,1-(a-p)/45);
const freeRoutes=()=>S.routeMax-S.routes.filter(r=>r.on).length, freeVans=()=>S.vanMax-S.vans.length;
const alive=i=>S.shops[i]&&!S.shops[i].lost;
const homeRate=h=>brewOf(h).rate*(S.ev&&S.ev.k=='frost'?1-mixOf(h).mix.reduce((a,m)=>a+(m[0]==S.ev.b?m[1]/100:0),0)*.8:1);

/* --- cafés: aparecen cerrados y abren con su primera entrega --- */
function placeShop(x,y,k,w){const d=doorOf(x,y);if(d<0)return -1;
  S.shops.push({c:ci(x,y),cx:x,cy:y,x:x*C+50,y:y*C+50,d,n:NAMES[S.shops.length%NAMES.length],k,w,num:0,r:(.066+Math.random()*.024)*KIND[k].d,a:0,open:false,lost:false,t:S.t,f:1,m:1});
  emit('shop',S.shops.length-1);return S.shops.length-1}
/* cada barrio tiene un gusto dominante: así conviene un brew por tostaduría */
function tasteFor(x,y){const u=S.month<2?1:S.month<5?2:3,o=[1,S.taste[0]<.5?2:0,S.taste[0]<.5?0:2].slice(0,u),a=area(x,y);
  if(Math.random()<.68)return o[Math.floor((rnd(a[1],a[2],7)*97+S.taste[1]*3))%o.length];return pick(o)}
function spawn(){if(S.shops.filter(s=>!s.lost).length>=MAXSHOPS)return;
  const n=S.shops.length;if(!n)return placeShop(...CT.first,1,1);
  const R=2.2+Math.min(n,6)*.2+S.month*1.2,hs=S.homes;let best=null,bv=-1e9;
  for(let q=0;q<60;q++){const o=pick(hs),a=Math.random()*6.283,r=1.8+Math.random()*R,x=Math.round(o.x+Math.cos(a)*r*1.15),y=Math.round(o.y+Math.sin(a)*r*1.05);
    if(x<3||y<3||x>GW-4||y>GH-4||cell[ci(x,y)]!='lot'||onRail(x,y))continue;const d=doorOf(x,y);if(d<0)continue;
    let m=99;for(const s of S.shops)m=Math.min(m,Math.hypot(s.cx-x,s.cy-y));for(const k of hs)m=Math.min(m,Math.hypot(k.x-x,k.y-y));if(S.mill)m=Math.min(m,Math.hypot(S.mill[0]-x,S.mill[1]-y));if(m<1.9)continue;
    let l=1e9;for(const k of hs){const w=path(k.d,d);if(w)l=Math.min(l,w.len)}if(l>(R+2.5)*140)continue;
    const v=-Math.abs(m-2.9)+Math.random()*3;if(v>bv){bv=v;best=[x,y]}}
  if(!best)return;const z=Math.random(),k=CT.fine&&n?CT.fine.includes(area(...best)[0])?(z<(n<4?1:.55)?2:1):z<.5?0:1:n<3?1:S.month>=3&&z<.12+Math.min(.16,S.month*.012)?2:z>.7?0:1;placeShop(...best,k,tasteFor(...best))}
function loseShop(i){const s=S.shops[i];s.lost=true;s.a=1;s.tb=0;s.near=[];S.lost++;for(let r=0;r<S.routes.length;r++)if(S.routes[r].on&&S.routes[r].stops.includes(i))setStops(r,S.routes[r].stops.filter(k=>k!=i));
  emit('lost',i);if(S.lost>=3){S.over=true;emit('over')}}

/* --- ganarle un café a Titan: cada uno de sus tres vecinos más cercanos que siga bien surtido
   trae de vuelta a parte de la clientela. Con los tres surtidos va al triple que con uno; si todos están vacíos, retrocede. */
const BACK=.2;let backTime=()=>MONTH*.55*(1+.5*(S.won||0));
const stocked=j=>S.shops[j].num>=shopCap(S.shops[j])*BACK;
/* los vecinos se quedan fijos; solo se reemplaza al que se pierde */
function nearOf(i){const s=S.shops[i],l=(s.near||[]).filter(alive);if(l.length<3){const o=S.shops.map((q,j)=>j).filter(j=>alive(j)&&S.shops[j].open&&!l.includes(j)).sort((a,b)=>Math.hypot(S.shops[a].x-s.x,S.shops[a].y-s.y)-Math.hypot(S.shops[b].x-s.x,S.shops[b].y-s.y));while(l.length<3&&o.length)l.push(o.shift())}return s.near=l}
function winBack(i){const s=S.shops[i];s.lost=false;s.near=[];s.tb=0;s.a=0;s.open=true;s.f=s.m=1;s.q100=0;s.num=shopCap(s);S.lost--;S.won=(S.won||0)+1;emit('back',i)}
function backStep(i,dt){const s=S.shops[i],l=nearOf(i);s.tb=clamp((s.tb||0)+dt*(l.filter(stocked).length/3||-.3)/backTime(),0,1);if(s.tb>=1)winBack(i)}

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
/* un café es de una sola ruta: si ya tiene otra, no se puede sumar a esta */
const routeOf=(i,not=-1)=>S.routes.findIndex((r,j)=>j!=not&&r.on&&r.stops.includes(i));
function setStops(r,stops){const R=S.routes[r];stops=stops.filter((s,i)=>alive(s)&&stops.indexOf(s)==i&&routeOf(s,r)<0);if(!stops.length)return delRoute(r);R.stops=stops;regeo(r)}
function addRoute(home,stops){stops=stops.filter(s=>routeOf(s)<0);if(freeRoutes()<1||!stops.length)return -1;const r=S.routes.findIndex(q=>!q.on);S.routes[r]={on:true,home,stops:stops.slice()};buildGeo(r);addVan(r);emit('geo',r);return r}
function delRoute(r){S.routes[r]={on:false,home:0,stops:[]};S.vans=S.vans.filter(v=>v.r!=r);geo[r]=null;emit('geo',r)}

/* --- furgonetas: las acomoda el jugador. Las libres (freeVans) esperan en la página; ninguna ruta le quita a otra.
   Solo una ruta recién dibujada toma sola una libre, si hay --- */
const vansOn=r=>S.vans.reduce((n,v)=>n+(v.r==r),0);
const vmaxOf=r=>CT.vmax+S.routes[r].stops.reduce((n,i)=>n+(S.shops[i].hub?1:0),0), full=r=>vansOn(r)>=vmaxOf(r), vanRoom=()=>CT.vmax*S.routeMax+S.shops.filter(s=>s.hub&&!s.lost).length;
function addVan(r){if(freeVans()<1||!S.routes[r].on||full(r))return false;S.vans.push({r,s:0,n:0,dir:1,wait:0,load:1,lt:0,g:0,b:null,age:0,jx:0,jy:0});emit('vans');return true}
function popVan(r){let k=-1;S.vans.forEach((v,i)=>{if(v.r==r&&(k<0||v.g<S.vans[k].g))k=i});if(k<0)return false;S.vans.splice(k,1);emit('vans');return true}
/* cuentas para decidir, en tazas por minuto y sin contar la hora del día: lo que piden los cafés de una ruta y lo que alcanza a llevar */
const sells=r=>S.routes[r].stops.reduce((t,i)=>t+pull(i)*demand(S.shops[i])/S.shops[i].r,0)*60/dayMul();
const carries=r=>{const g=geo[r],R=S.routes[r];if(!g)return 0;const b=brewOf(S.homes[R.home]),trip=2*g.len/vanSpeed()+vanCap()*(FILL+.06)+.5+R.stops.length*.6;return vansOn(r)*vanCap()*b.rich*60/trip};
/* deshacer: rutas y cuántas camionetas tenía cada una */
const snapR=()=>({r:JSON.stringify(S.routes),v:S.routes.map((q,i)=>vansOn(i))});
function undoR(o){const old=JSON.parse(o.r);for(let r=0;r<old.length;r++){const q=old[r];q.stops=q.stops.filter(alive);if(!q.stops.length)q.on=false;if(JSON.stringify(q)==JSON.stringify(S.routes[r]))continue;S.vans=S.vans.filter(v=>v.r!=r);S.routes[r]=q;buildGeo(r);emit('geo',r)}
  for(let r=0;r<old.length;r++)while(vansOn(r)>o.v[r])popVan(r);for(let r=0;r<old.length;r++)while(vansOn(r)<o.v[r]&&addVan(r));}
/* --- hub de bicicletas: un café reparte de lo suyo a los que tiene cerca --- */
const HUBR=430,HUBL=900;
const onRoute=i=>S.routes.some(r=>r.on&&r.stops.includes(i));
const inHub=(a,b)=>{const p=S.shops[a],q=S.shops[b];if(a==b||p.lost||q.lost||q.hub||Math.hypot(p.x-q.x,p.y-q.y)>HUBR)return false;const w=path(p.d,q.d);return!!w&&w.len<=HUBL};
const hubOf=i=>S.shops.findIndex((h,j)=>h.hub&&!h.lost&&inHub(j,i));
/* lo que jala un café de su ruta: si es hub, también lo de sus vecinos sin ruta */
const pull=i=>S.shops[i].r+(S.shops[i].hub?S.shops.reduce((t,s,j)=>t+(inHub(i,j)&&!onRoute(j)?s.r:0),0):0);
function setHub(i){const s=S.shops[i];if(!s||s.lost||!s.open||s.hub)return false;s.hub=1;s.bt=0;S.place=null;S.vanMax++;emit('hub',i);return true}
function bikesStep(dt){for(let i=0;i<S.shops.length;i++){const h=S.shops[i];if(!h.hub||h.lost||!h.b||(h.bt-=dt)>0)continue;h.bt=.5;if(h.num<5)continue;let b=-1,m=9;
    for(let j=0;j<S.shops.length;j++){const o=S.shops[j];if(S.bikes.some(k=>k.b==j)||!inHub(i,j))continue;const q=o.num/shopCap(o);if(q>(onRoute(j)?.2:.62))continue;const v=q-(o.open?0:1)-o.a;if(v<m){m=v;b=j}}
    if(b<0)continue;const g=Math.min(3,h.num-3);h.num-=g;h.bt=.8;S.bikes.push({a:i,b,g,s:0,len:path(h.d,S.shops[b].d).len})}
  for(let k=S.bikes.length-1;k>=0;k--){const c=S.bikes[k];c.s+=170*dt;if(c.s<c.len)continue;S.bikes.splice(k,1);const h=S.shops[c.a],o=S.shops[c.b];if(!o||o.lost)continue;
    o.num=Math.min(shopCap(o),o.num+c.g*fit(h.b,o)/Math.max(.35,fit(h.b,h)));o.f=h.f;o.b=h.b;o.m=h.f*fit(h.b,o);o.q100=h.b.q;const was=o.open;if(!was){o.open=true;o.a=0}emit('drop',{i:c.b,got:Math.round(c.g),f:h.f,r:-1,first:!was})}}
const lessVans=r=>popVan(r);

const FILL=.18; // segundos por taza al cargar
function loading(v,dt){for(const o of S.vans)if(o.r==v.r&&o.load){if(o!=v)return;break}
  v.lt+=dt;if(v.lt<FILL)return;const R=S.routes[v.r],h=S.homes[R.home];let want=0;
  for(const i of R.stops)if(alive(i))want+=shopCap(S.shops[i])-S.shops[i].num;
  for(const o of S.vans)if(o.r==v.r&&!(o.load&&o!=v))want-=o.g;
  if(v.g<vanCap()&&h.stock>=1&&want>.8){if(!v.g)v.b=cup(h);v.g++;h.stock--;v.lt=0;emit('load',v);return}
  if(v.g>=vanCap()||(v.g>0&&v.lt>1.2)){v.load=0;v.dir=1;v.n=1;v.age=h.old;v.lt=0}}
function arrive(v){const R=S.routes[v.r];if(v.n==0){const h=S.homes[R.home];if(v.g&&v.b&&fresh(v.age,v.b.p)>.8)h.stock=Math.min(stockCap(h),h.stock+v.g);v.g=0;v.load=1;v.lt=0;v.dir=1;v.wait=.3;return}
  const i=R.stops[v.n-1],s=S.shops[i];
  if(s&&!s.lost&&v.g>0&&!fit(v.b,s)){s.m=0;s.q100=v.b.q;v.wait=.5;emit('sent',i)}
  else if(s&&!s.lost&&v.g>0){const cap=shopCap(s),f=fresh(v.age,v.b.p),m=fit(v.b,s),val=f*m*v.b.v;let others=1;if(v.dir>0)for(let q=v.n;q<R.stops.length;q++){const o=S.shops[R.stops[q]];if(!o.lost&&o.num<shopCap(o)-1)others++}
    const q=Math.min(v.g,Math.ceil(v.g/others),Math.floor((cap-s.num)/Math.max(val,.7)+.6));if(q>0){v.g-=q;s.num=Math.min(cap,s.num+q*val);s.f=f;s.m=m;s.q100=v.b.q;s.b=v.b;v.wait=.3+.06*q;
      const was=s.open;if(!s.open){s.open=true;s.a=0}emit('drop',{i,got:q,f,r:v.r,first:!was});if(!S.first){S.first=1;S.spawnT=14;S.mk=CASH()?0:6}}}
  if(v.dir>0&&(v.n>=R.stops.length||v.g==0))v.dir=-1;v.n+=v.dir}
function vanStep(v,dt){const g=geo[v.r];if(!g)return;const e=Math.exp(-dt*5);v.jx*=e;v.jy*=e;if(!v.load&&v.g>0)v.age+=dt;if(v.wait>0){v.wait-=dt;return}
  if(v.load){loading(v,dt);return}const T=g.ss[v.n],d=T-v.s,q=vanSpeed()*dt;if(Math.abs(d)<=q){v.s=T;arrive(v)}else v.s+=Math.sign(d)*q}

/* --- sucesos --- */
function startEvent(){const o=[];const live=S.shops.filter(s=>!s.lost&&s.open);
  const st=STATIONS.filter(q=>live.filter(s=>Math.hypot(s.x-q.x,s.y-q.y)<480).length>=2);if(st.length)o.push(()=>{const q=pick(st);return{k:'rush',x:q.x,y:q.y,r:480,d:24,m:`Rush hour at ${q.n}. Cafés nearby sell double.`}});
  if(S.month>=4)o.push(()=>({k:'rain',d:32,m:'Rain. Vans slow down.'}));
  const fr=[...new Set(S.homes.flatMap(h=>mixOf(h).mix.map(m=>m[0])))].filter(b=>b);
  if(fr.length)o.push(()=>{const b=pick(fr);return{k:'frost',b,d:34,m:`Frost in ${BEANS[b].c}. Blends with ${BEANS[b].n} roast slower.`}});
  const used=bridges.map((b,i)=>i).filter(i=>bridges[i].name&&geo.some(g=>g&&bridges[i].mids.some(m=>g.N.includes(m))));
  if(S.month>=5&&used.length)o.push(()=>({k:'bridge',b:pick(used),d:36,m:''}));
  if(!o.length)return;const e=pick(o)();e.end=S.t+e.d;
  if(e.k=='bridge'){const b=bridges[e.b];e.m=`${b.name} is closed. Routes go around.`;setShut(e.b,1)}
  S.ev=e;emit('event',e)}
function setShut(i,v){for(const m of bridges[i].mids)shut[m]=v;flushPaths();for(let r=0;r<S.routes.length;r++)if(S.routes[r].on)regeo(r);emit('bridge')}
function endEvent(){const e=S.ev;S.ev=null;if(e.k=='bridge')setShut(e.b,0);S.evT=Math.max(26,74-S.month*3)+Math.random()*24}

/* --- el barco del mes: a veces trae mejoras, a veces granos --- */
/* la tostaduría a la que más se le pide por cada tambor */
const busiest=()=>{const d=S.homes.map(()=>0);S.routes.forEach(r=>{if(r.on)for(const i of r.stops)d[r.home]+=demand(S.shops[i])});let b=0,m=-1;S.homes.forEach((h,i)=>{const v=h.drums>3?-1:d[i]/brewOf(h).rate;if(v>m){m=v;b=i}});return b};
const CARDS={
 van:{n:'More vans',d:'Put them on the routes you choose.',w:4,ok:()=>S.vanMax<vanRoom(),go(){S.vanMax+=Math.min(2,vanRoom()-S.vanMax)}},
 route:{n:'New route',d:'One more line to draw, with vans to run it.',w:3.4,ok:()=>S.routeMax<7,go(){S.routeMax++;S.vanMax++}},
 drum:{n:'Another drum',d:'Your busiest roastery makes more coffee.',w:3.4,ok:()=>S.homes.some(h=>h.drums<4),go(){S.homes[busiest()].drums++}},
 cap:{n:'Bigger crates',d:'Every van carries two more crates.',w:2.4,ok:()=>S.up.cap<4,go(){S.up.cap++}},
 speed:{n:'Tuned engines',d:'Vans drive 13% faster.',w:2.2,ok:()=>S.up.speed<4,go(){S.up.speed++}},
 cold:{n:'Cold boxes',d:'Coffee stays fresh 8 seconds longer.',w:1.6,ok:()=>S.up.cold<3&&S.month>2,go(){S.up.cold++}},
 shelf:{n:'Café storage',d:'Every café has room for three more cups.',w:1.8,ok:()=>S.up.shelf<3&&S.month>1,go(){S.up.shelf++}},
 store:{n:'Roastery storage',d:'Every roastery keeps more roasted coffee fresh.',w:1.8,ok:()=>(S.up.store||0)<3&&S.month>1,go(){S.up.store=(S.up.store||0)+1}},
 home:{n:'New roastery',d:'You choose the block. It brings its own route.',w:3,ok:()=>S.homes.length<5&&S.month>=3,go(){S.place='home'}},
 sack:{n:'Bigger sacks',d:'Every sack from now on holds 40% more beans.',w:2.6,ok:()=>CT.gad=='sacks'&&(S.up.sack||0)<2,go(){S.up.sack=(S.up.sack||0)+1}},
 auto:{n:'Head roaster',d:'',w:0,ok:()=>false,go(){const h=S.homes.find(h=>!h.auto);if(h)h.auto=1}},
 hub:{n:'Bike hub',d:'Pick a café. Its bikes supply its neighbours, and its route can run one more van.',w:4,ok:()=>CT.gad=='hub'&&S.shops.filter(s=>s.hub&&!s.lost).length<6&&S.shops.some(s=>s.open&&!s.lost&&!s.hub),go(){S.place='hub'}},
 back:{n:'Win one back',d:'Titan gives up one of your cafés.',w:2.6,ok:()=>S.lost>0,go(){winBack(S.shops.map((s,i)=>i).filter(i=>S.shops[i].lost).sort((a,b)=>(S.shops[b].tb||0)-(S.shops[a].tb||0))[0])}}};
/* la tostaduría nueva la pone el jugador en una cuadra libre, lejos de las otras */
const canBuild=(x,y)=>{if(x<3||y<3||x>GW-4||y>GH-4||cell[ci(x,y)]!='lot'||onRail(x,y))return false;const d=doorOf(x,y);return d>=0&&S.homes.every(h=>Math.hypot(h.x-x,h.y-y)>=3)&&S.shops.every(s=>Math.hypot(s.cx-x,s.cy-y)>=1.4)&&(!S.mill||Math.hypot(S.mill[0]-x,S.mill[1]-y)>=1.9&&!!path(S.mill[2],d))};
function placeHome(x,y){if(S.place!='home'||!canBuild(x,y))return false;S.homes.push(mkHome([x,y]));S.routeMax=Math.min(7,S.routeMax+1);S.vanMax++;S.place=null;gift();emit('home',S.homes.length-1);return true}
/* una buena cuadra: donde quedan más cafés más cerca que de las tostadurías de hoy */
function bestHome(){const v=(x,y)=>S.shops.reduce((t,s)=>{if(s.lost)return t;const d=Math.hypot(s.cx-x,s.cy-y);return t+Math.max(0,Math.min(...S.homes.map(k=>Math.hypot(s.cx-k.x,s.cy-k.y)))-d)},0);let l=HOMES.filter(h=>canBuild(...h));if(!l.length)for(let y=3;y<GH-3;y++)for(let x=3;x<GW-3;x++)if(canBuild(x,y))l.push([x,y]);return l.map(h=>[v(...h),h]).sort((a,b)=>b[0]-a[0])[0]?.[1]}
/* lo que trae cada carta a la bandeja. Las camionetas y rutas solo llegan así: nada aparece solo */
const BASEV={van:2,route:1,home:1,hub:1};
function gains(k){const room=Math.max(0,vanRoom()-S.vanMax),b=BASEV[k]||0;return{route:(k=='route'||k=='home')&&S.routeMax<7?1:0,van:k=='van'?Math.min(3,room):b?b+1:Math.min(1,room)}}
/* si a alguna tostaduría ya no le alcanza, el barco siempre ofrece otro tambor */
const shortage=()=>S.homes.some((h,i)=>h.drums<4&&S.routes.reduce((a,r)=>a+(r.on&&r.home==i?r.stops.reduce((t,k)=>t+pull(k)*demand(S.shops[k])/S.shops[k].r/dayMul(),0):0),0)>brewOf(h).rate*.72);
function deal(){const o=Object.keys(CARDS).filter(k=>CARDS[k].ok()),r=[];
  const take=l=>{let t=l.reduce((a,k)=>a+CARDS[k].w,0)*Math.random();for(const k of l){t-=CARDS[k].w;if(t<=0)return k}return l[0]};
  if([3,6,9,14].includes(S.month)&&o.includes('home'))r.push('home');if(r.length<2&&shortage()&&o.includes('drum'))r.push('drum');const vr=['van','route'].filter(k=>o.includes(k));if(!r.length&&vr.length&&Math.random()<.6)r.push(take(vr));
  while(r.length<2&&r.length<o.length)r.push(take(o.filter(k=>!r.includes(k))));if(Math.random()<.5)r.reverse();return r}
/* Amsterdam regala un hub cada cuatro meses; se coloca al cerrar el barco */
const gift=()=>{if(S.place)return;if(S.gift&&CARDS.hub.ok()){S.place='hub'}S.gift=0};
function choose(k){const v=S.vanMax+gains(k).van-(k=='home'?1:0);CARDS[k].go();S.vanMax=Math.max(S.vanMax,v);S.cards=null;gift();emit('vans')}
function market(){if(CT.gad=='sacks'){const l=BEANS.map((b,i)=>i).filter(i=>limited(i)&&(BEANS[i].q<5||S.month>1)),r=[];while(r.length<3)r.push(l.splice(Math.random()*l.length|0,1)[0]);return r}
  const o=BEANS.map((b,i)=>i).filter(i=>!S.beans.includes(i)),max=S.month<3?4:5,l=o.filter(i=>BEANS[i].q<=max),r=[];while(r.length<3&&l.length)r.push(l.splice(Math.random()*l.length|0,1)[0]);return r.length==3?r:null}
/* lo nuevo sale en camión de la Blend House a cada tostaduría */
const sendNew=()=>{for(const h of S.homes)if(h.cart==null)h.cart=0};
function buy(l){for(const b of l)addSacks(b,limited(b)?sackOf(b):0);sendNew();S.market=null;gift();S.fresh=1;emit('beans');if(S.then){S.then=0;S.cards=deal();emit('month')}}
function newMonth(){S.month++;if(CASH()){S.was=Math.round(S.earn);S.earn=0;emit('month');return}if(CT.gad=='hub'&&S.month%4==1)S.gift=1;if(CT.gad=='sacks'||S.month%3==1&&S.month>1)S.market=market();if(S.market)S.then=1;else S.cards=deal();emit('month')}

/* --- New York: cada taza paga y la tienda está siempre abierta --- */
const CASH=()=>CT.gad=='cash';
/* paga más si supera lo que el café pide, y menos si llega viejo */
const pays=s=>CT.pay[s.k]*clamp((s.q100||1)/ask(s),.4,1.5)*(.3+.7*(s.f||0));
/* [precio, cuánto sube cada vez] */
const PRICE={van:[80,1.2],route:[140,1.5],drum:[130,1.35],home:[450,1.5],auto:[320,1.4],store:[110,1.7],shelf:[140,1.7],cap:[120,1.6],speed:[130,1.6],cold:[100,1.6],back:[300,1.6]};
const BEANP=[0,30,40,90,220,480];
const price=k=>Math.round(PRICE[k][0]*PRICE[k][1]**(S.got[k]||0)/5)*5;
const canUp=k=>({van:S.vanMax<vanRoom(),route:S.routeMax<7,drum:S.homes.some(h=>h.drums<4),home:S.homes.length<5&&!S.place,auto:S.homes.some(h=>!h.auto),store:(S.up.store||0)<3,shelf:S.up.shelf<3,cap:S.up.cap<4,speed:S.up.speed<4,cold:S.up.cold<3,back:S.lost>0}[k]);
function buyUp(k){const p=price(k);if(!CASH()||S.cash<p||!canUp(k))return false;S.cash-=p;S.got[k]=(S.got[k]||0)+1;if(k=='van')S.vanMax++;else CARDS[k].go();emit('vans');return true}
function buyBean(b){const p=BEANP[BEANS[b].q];if(!CASH()||S.cash<p||S.beans.includes(b))return false;S.cash-=p;S.beans.push(b);S.fresh=1;sendNew();return true}

/* --- tostar por lotes: el grano verde llega en carrito desde la Blend House; pasada la marca, lo tostado se hace viejo --- */
const cartLen=h=>{const w=path(S.mill[2],h.d);return w?w.len:2000};
const roof=h=>h.heat?stockCap(h):freshMark(h);
const resting=h=>CASH()?!S.first&&h.stock>=freshMark(h):h.stock>=roof(h)-.5;
/* New York: la tostaduría nunca se detiene. Pasada la línea, en High se quema (pierde calidad) y en Low o Medium
   se hace viejo (pierde frescura). Lo que ya no cabe se tira. El café nuevo diluye lo malo cuando baja de la línea.
   Antes de la primera entrega se espera en la línea, para que nadie empiece con café echado a perder. */
function alwaysStep(h,dt){const cap=stockCap(h),mk=freshMark(h);
  if(h.cart!=null){h.cart+=230*dt;if(h.cart>=cartLen(h)){h.cart=null;h.green=greenCap(h);emit('green',h)}}else if(h.green<greenCap(h)*.6)h.cart=0;
  if(!S.first&&h.stock>=mk)return;if(h.auto==1)autoHeat(h);
  const n=Math.min(h.green,homeRate(h)*dt),k=h.stock/(h.stock+n||1);h.burn=(h.burn||0)*k;h.old*=k;h.green-=n;h.stock=Math.min(S.first?cap:mk,h.stock+n);
  const o=(h.stock-mk)/(cap-mk);if(o<=0){h.over=0;return}if(!h.over){h.over=1;emit('over_',h)}
  if(h.heat==2)h.burn=Math.min(1,h.burn+dt*(.02+.06*o));else h.old=Math.min(45,h.old+dt*(.6+1.8*o))}
/* el jefe de tueste cuida la línea solo. h.auto: 0 no hay, 1 trabaja, 2 lo apagó el jugador */
function autoHeat(h){const f=h.stock/freshMark(h);if(f>.85)h.heat=0;else if(f<.3)h.heat=2;else if(h.heat==0&&f<.6||h.heat==2&&f>.55)h.heat=1}
/* tazas por segundo que le piden a una tostaduría sus cafés */
const drinks=h=>{const l=new Set(),i=S.homes.indexOf(h);for(const r of S.routes)if(r.on&&r.home==i)for(const s of r.stops)l.add(s);let t=0;for(const s of l)if(alive(s))t+=demand(S.shops[s]);return t};
function roastStep(h,dt){if(CASH())return alwaysStep(h,dt);const cap=stockCap(h),mk=freshMark(h);
  if(h.cart!=null){h.cart+=230*dt;if(h.cart>=cartLen(h)){h.cart=null;h.green=greenCap(h);emit('green',h)}}else if(h.green<greenCap(h)*.6)h.cart=0;
  if(!resting(h)&&h.green>=1&&(h.prog+=homeRate(h)*dt/batch(h))>=1){h.prog=0;const n=Math.max(0,Math.min(batch(h),h.green,Math.ceil(roof(h)-h.stock)));h.old*=h.stock/(h.stock+n||1);h.stock+=n;h.green-=n;useBeans(mixOf(h),n);emit('batch',h)}
  if(h.stock>mk)h.old=Math.min(16,h.old+dt*(.3+.7*(h.stock-mk)/(cap-mk)))}

/* --- reloj --- */
function step(dt){if(S.over||S.cards||S.market||S.place)return;S.t+=dt;S.mt+=dt;
  for(const h of S.homes)roastStep(h,dt);
  for(let i=0;i<S.shops.length;i++){const s=S.shops[i];if(s.lost){backStep(i,dt);continue}
    if(!s.open){if(S.first){s.a+=dt/patience(s);if(s.a>=1){loseShop(i);if(S.over)return}}continue}
    const pt=patience(s),d=demand(s)*dt;if(s.num>0){s.num-=d;s.q=(s.q||0)+d;if(s.q>=1){s.q--;S.cups++;if(CASH()){const p=pays(s);S.cash+=p;S.earn+=p}emit('cup',i)}
      if((s.z||0)<2&&(s.g=(s.g||0)+dt*(1+.8*(s.b&&s.b.g||0)))>=GROW[s.z||0]){s.z=(s.z||0)+1;emit('grow',i)}}
    if(s.num<=0){s.num=0;s.a+=dt/pt;if(s.a>=1){loseShop(i);if(S.over)return}}else if(s.a>0)s.a=Math.max(0,s.a-dt/(pt*.5))}
  for(const v of S.vans)vanStep(v,dt);
  if(CT.gad=='hub')bikesStep(dt);
  if(S.first||!S.shops.length){S.spawnT-=dt;if(S.spawnT<=0){spawn();const n=S.shops.length;S.spawnT=(n<4?20+n*9:spawnGap())*(.8+Math.random()*.4)}}
  if(S.mk>0&&(S.mk-=dt)<=0){S.mk=0;S.market=market();if(S.market){emit('month');return}}
  if(S.first){if(S.ev){if(S.t>=S.ev.end)endEvent()}else if(S.month>=3){S.evT-=dt;if(S.evT<=0)startEvent()}}else S.mt=Math.min(S.mt,3);
  if(S.mt>=MONTH){S.mt-=MONTH;newMonth()}}
function restore(o){loadCity(o.city||'lon');S=o;S.city=CT.id;S.bikes=S.bikes||[];shut.fill(0);flushPaths();modern();if(S.ev&&S.ev.k=='bridge')for(const m of bridges[S.ev.b].mids)shut[m]=1;unshare();geo=[];for(let r=0;r<S.routes.length;r++)buildGeo(r);}
/* una partida anterior podía tener un café en dos rutas: se queda en la más corta */
function unshare(){const seen=new Set();for(const r of S.routes.map((q,i)=>i).filter(i=>S.routes[i].on).sort((a,b)=>S.routes[a].stops.length-S.routes[b].stops.length)){const R=S.routes[r],l=R.stops.filter(i=>!seen.has(i));l.forEach(i=>seen.add(i));if(l.length==R.stops.length)continue;R.stops=l;
    if(!l.length){R.on=false;S.vans=S.vans.filter(v=>v.r!=r)}else for(const v of S.vans)if(v.r==r)Object.assign(v,{s:0,n:0,dir:1,wait:0,load:1,lt:0,g:0,b:null,jx:0,jy:0})}}

/* una partida anterior: cada tostaduría traía su propia mezcla y la calidad iba de 1 a 5 */
function modern(){if(!S.blends){S.blends=[];for(const h of S.homes){const k=JSON.stringify([h.mix,h.roast]);let i=S.blends.findIndex(b=>JSON.stringify([b.mix,b.roast])==k);if(i<0)i=S.blends.push({mix:h.mix,roast:h.roast})-1;h.bl=i;delete h.mix;delete h.roast;h.heat=1;h.green=greenCap(h);h.prog=h.old=0}
    S.fresh=0;for(const o of[...S.vans,...S.shops])if(o.b)o.b={r:o.b.r,q:Math.round(14+17*o.b.q),p:o.b.p,v:o.b.v}}
  if(!S.mill)S.mill=millSpot()}
