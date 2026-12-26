'use strict';
/* CIUDAD: cuadrícula de calles, Támesis, puentes, parques, monumentos y el pintor del mapa.
   Todo esto es fijo: se calcula una vez y se pinta en mosaicos que se reutilizan. */
const C=100, GW=44, GH=30, W=GW*C, H=GH*C, B=74, G=13;
const rnd=(x,y,s=0)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,982451653)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- DATOS DE CADA CIUDAD ----------
   water: primero el río por donde pasa el barco. s = curva suave, p = canal recto de esquinas redondas, w = medio ancho.
   Cada ciudad es un formato del juego (fmt): lo nuevo se estrena en una ciudad nueva y las demás no cambian.
   vmax: furgonetas por ruta. gad: aparato propio. open: tostadurías al empezar. fine: barrios de tasting rooms.
   ask: calidad que pide cada tipo de café. rise: cuánto sube al mes. sack: tazas por costal según la clase del grano. cash: dinero al empezar, pay: lo que paga una taza según el tipo de café, base y heat: ritmo del tueste. need: [ciudad, tazas] para abrirla. first: celda del primer café. */
const CITIES={
lon:{id:'lon',n:'London',lv:1,fmt:'Classic',txt:'The original game: routes, blends and the monthly boat. Lose three cafés and Titan takes the city.',vmax:99,gad:'',need:null,first:[22,12],see:[21,13],poster:{bg:'#dbe5e6',street:'#e8efee',park:'#a9c6a0',water:'#4c86a6',ink:['#cf4a38','#2e2823'],lines:[[[21,10],[17,10,1],[17,13],[19,13],[19,17,1],[23,17,1]],[[21,10],[24,10,1],[24,7,1]]]},hard:1,start:2,
 col:{WATER:'#8eb4c6',LITE:'#98bccd',GREEN:'#c5d5b2'},
 water:[{w:58,s:[[-6,21],[-2,21.8],[2,22.5],[6,22],[10,22.1],[13.4,20.6],[15.4,17.6],[17,15.4],[20.5,14.5],[25,15],[28.6,15.3],[30.4,17.4],[30.9,21],[32.4,23.4],[34.8,22.6],[35.4,19],[36.5,15.8],[39.4,14.7],[43,15.6],[46,16.2],[50,17]]}],
 parks:[{r:[[5,10,6,3],[7,9,4,1]],pond:[840,1170,130,26]},{r:[[13,2,4,4]],pond:[1480,470,70,30]},{r:[[11,15,3,1]],pond:[1250,1553,80,14]},{r:[[33,6,4,2]],pond:[3560,705,60,24]},{r:[[36,23,4,3]]},{r:[[6,24,3,2]],pond:[760,2520,50,24]},{r:[[22,22,3,2]]},{r:[[25,3,2,1]]},{r:[[3,3,2,2]]},{r:[[17,25,2,2]]}],
 lm:[
 {k:'paul',r:[23,11,2,1]},{k:'museum',r:[17,7,2,1]},{k:'parl',r:[13,17,1,2]},{k:'palace',r:[10,16,2,1]},{k:'shard',r:[26,17,1,1]},{k:'gherkin',r:[27,12,1,1]},
 {k:'dome',r:[37,17,2,2]},{k:'power',r:[10,24,2,1]},{k:'stadium',r:[22,1,2,2]},{k:'station',r:[18,4,2,1],n:"King's Cross"},{k:'station',r:[18,17,2,1],n:'Waterloo'},{k:'station',r:[7,6,2,1],n:'Paddington'},{k:'station',r:[28,9,2,1],n:'Liverpool Street'},{k:'station',r:[37,5,2,1],n:'Stratford'},{k:'station',r:[27,20,2,1],n:'London Bridge'},
 {k:'tower',r:[32,19,1,1]},{k:'tower',r:[33,18,1,1]},{k:'tower',r:[33,20,1,1]}],
 homes:[[21,10],[17,21],[34,10],[8,14],[30,25]],
 areas:[['Soho',19,11,0],['Camden',16,1,1],['Notting Hill',4,9,2],['Paddington',7,6,3],['Mayfair',12,11,4],['Westminster',12,18,3],['Chelsea',6,19,1],['Battersea',8,26,2],['Brixton',17,27,4],['Southwark',22,18,1],['The City',26,12,3],['Shoreditch',28,7,2],['Hackney',32,3,4],['Stratford',39,4,0],['Canary Wharf',33,19,3],['Greenwich',37,26,1],['Deptford',29,24,2],['Islington',22,4,0],['Bermondsey',27,19,0],['Poplar',36,11,1],['Bloomsbury',18,7,4]],
 extra(){cell[ci(17,16)]='lm'},
 bridges(){bridge(1,4,22,'Putney Bridge');bridge(1,8,21,'Chelsea Bridge');bridge(1,11,21,'Vauxhall Bridge');bridge(0,18,14,'Westminster Bridge');bridge(1,19,14,'Waterloo Bridge');bridge(1,22,14,'Blackfriars Bridge');bridge(1,25,14,'London Bridge');bridge(1,28,15,'Tower Bridge');bridge(0,20,30,'Rotherhithe Bridge');bridge(0,21,34,'Blackwall Bridge');bridge(1,40,14,'Woolwich Bridge');}},
ams:{id:'ams',n:'Amsterdam',lv:2,fmt:'Bike hubs',txt:'Narrow streets: two vans per route at most. Bike hubs supply the cafés around them.',vmax:2,gad:'hub',need:null,first:[20,9],see:[23.5,12],poster:{bg:'#f4e2cb',street:'#f9ebd9',park:'#a9c48e',water:'#3f8f8a',ink:['#dd7a3b','#2e2823'],lines:[[[23,8],[20,8,1],[20,13,1],[22,13],[22,16,1]],[[23,8],[26,8],[26,13,1],[27,13],[27,16,1]]]},hard:1,start:3,rows:1,
 col:{WATER:'#86aeab',LITE:'#93b8b4',GREEN:'#bfd3a6'},
 water:[{w:74,s:[[-10,2.3],[-6,2.3],[0,2],[6,2.3],[12,2.1],[18,1.8],[24,2],[30,2.3],[36,2],[42,1.7],[48,2],[52,2]]},
  {w:26,p:[[17.5,2],[17.5,9.5],[19.5,11.5],[26.5,11.5],[28.5,9.5],[28.5,2]]},
  {w:26,p:[[14.5,2],[14.5,11.5],[17.5,14.5],[28.5,14.5],[31.5,11.5],[31.5,2]]},
  {w:26,p:[[11.5,2],[11.5,13.5],[15.5,17.5],[30.5,17.5],[34.5,13.5],[34.5,2]]},
  {w:30,p:[[6.5,2],[6.5,17.5],[11.5,22.5],[34.5,22.5],[39.5,17.5],[39.5,2]]},
  {w:36,p:[[23.5,31],[23.5,11.5]]}],
 parks:[{r:[[9,24,6,2]],pond:[1180,2500,110,22]},{r:[[31,25,4,2]],pond:[3290,2600,60,22]},{r:[[19,25,2,2]]},{r:[[2,8,3,2]]},{r:[[36,11,2,3]]},{r:[[37,24,3,2]]}],
 lm:[{k:'station',r:[22,4,2,1],n:'Centraal'},{k:'station',r:[15,27,2,1],n:'Zuid'},{k:'station',r:[28,27,2,1],n:'Amstel'},{k:'station',r:[40,17,2,1],n:'Muiderpoort'},{k:'station',r:[2,13,2,1],n:'Sloterdijk'},{k:'palace',r:[21,7,1,1]},{k:'museum',r:[16,20,2,1]}],
 homes:[[24,8],[8,13],[29,20],[37,8],[17,24],[18,19]],
 areas:[['Dam',22,7,0],['Nieuwmarkt',26,9,1],['Jordaan',9,11,2],['Negen Straatjes',13,8,3],['Westerpark',4,8,1],['Oud-West',5,19,0],['Leidseplein',14,19,4],['Museumplein',16,23,2],['De Pijp',20,26,3],['Rembrandtplein',25,16,1],['Weesperzijde',28,20,0],['Plantage',37,9,2],['Kattenburg',33,7,4],['Oost',37,21,3],['Rivierenbuurt',27,27,1],['Zeeburg',41,8,0],['Watergraafsmeer',40,27,2],['Zuid',13,27,4]],
 bridges(){autoBridges(.46,['Magere Brug','Torensluis','Blauwbrug','Hogesluis','Nieuwe Amstelbrug','Berlagebrug','Leidsebrug','Halvemaansbrug','Staalmeestersbrug','Papiermolensluis'])}},
ist:{id:'ist',n:'Istanbul',lv:3,fmt:'Limited beans',txt:'Fine beans come in sacks, and they run out. Save your best blend for the tasting rooms.',vmax:99,gad:'sacks',ask:[22,32,53],rise:1.3,sack:[0,0,0,55,40,30],need:null,first:[21,10],see:[26.7,11.5],open:2,fine:['Galata','Beyoğlu','Karaköy','Cihangir','Nişantaşı','Beşiktaş','Şişli','Ortaköy'],poster:{bg:'#f0dcd3',street:'#f7e9e2',park:'#adc39a',water:'#3c7d9c',ink:['#7d5a94','#d98a2b'],lines:[[[23.6,10],[23.6,6.5,1],[26,6.5,1]],[[31,7.5,1],[31,12,1]]]},hard:1,start:3,
 col:{WATER:'#86b3c4',LITE:'#91bccc',GREEN:'#c6d3aa'},
 water:[{w:135,s:[[33,-12],[32,-5],[30.8,2],[28.6,7],[28.8,12],[27,17],[26.4,22],[27.4,27],[28,33],[28,40]]},
  {w:78,s:[[-10,4],[-5,4.6],[1,5.6],[7,8.2],[12,11.8],[17,13.6],[22,13.8],[27.5,14.5],[32,15]]},
  {w:150,s:[[-12,30],[-5,29.8],[5,29.4],[14,29.8],[22,29.3],[31,29.8],[40,29.4],[48,29.8],[56,30]]}],
 parks:[{r:[[22,2,3,3]],pond:[2350,350,60,24]},{r:[[21,16,3,2]]},{r:[[5,13,3,2]],pond:[650,1400,60,20]},{r:[[37,5,4,3]],pond:[3900,660,70,26]},{r:[[35,20,3,3]]},{r:[[8,22,3,2]]},{r:[[13,4,2,2]]},{r:[[32,3,2,1]]}],
 lm:[{k:'station',r:[21,19,2,1],n:'Sirkeci'},{k:'station',r:[17,4,2,1],n:'Taksim'},{k:'station',r:[14,23,2,1],n:'Yenikapı'},{k:'station',r:[31,20,2,1],n:'Haydarpaşa'},{k:'station',r:[34,10,2,1],n:'Üsküdar'},{k:'station',r:[4,18,2,1],n:'Topkapı'},{k:'palace',r:[24,18,1,2]},{k:'museum',r:[16,17,2,2]}],
 homes:[[23,9],[33,14],[12,18],[37,24],[8,4],[18,25]],
 areas:[['Galata',19,11,0],['Beyoğlu',16,8,1],['Karaköy',23,11,2],['Cihangir',24,7,3],['Nişantaşı',20,4,4],['Beşiktaş',26,3,0],['Şişli',11,4,1],['Eyüp',4,3,2],['Balat',8,13,3],['Fatih',12,16,4],['Sultanahmet',23,21,0],['Grand Bazaar',18,20,1],['Aksaray',12,21,2],['Yedikule',5,25,3],['Kumkapı',19,25,4],['Üsküdar',32,11,0],['Kuzguncuk',33,6,1],['Çamlıca',39,8,2],['Kadıköy',32,22,3],['Moda',31,26,4],['Ataşehir',40,17,0],['Fenerbahçe',37,26,1],['Göztepe',41,24,2]],
 bridges(){for(const b of[[1,8,'Haliç Bridge'],[1,13,'Unkapanı Bridge'],[1,18,'Atatürk Bridge'],[1,22,'Galata Bridge'],[0,4,'Fatih Bridge'],[0,9,'Bosphorus Bridge'],[0,21,'Eurasia Crossing']])bridge(b[0],b[1],wetAt(b[0],b[1]),b[2])}},
nyc:{id:'nyc',n:'New York',lv:4,fmt:'Cash and upgrades',txt:'Every cup pays. Spend it whenever you like, and watch the heat: the roasteries never stop.',vmax:99,gad:'cash',need:null,first:[20,15],see:[19.5,14.5],
 cash:120,base:.3,heat:[.4,1,1.9],pay:[3,4,6],poster:{bg:'#ece3cf',street:'#f6efdf',park:'#9fc095',water:'#4a7fa0',ink:['#cf4a38','#35607f'],lines:[[[18,13],[16,13],[16,18,1],[19,18,1]],[[18,13],[21,13],[21,16,1],[24,16,1]]]},hard:1,start:2,
 col:{WATER:'#88b0c6',LITE:'#93b9cd',GREEN:'#bfd3a8'},
 water:[{w:120,s:[[10.2,-10],[10.5,-4],[10.8,2],[11,8],[11.3,14],[12,19],[13.6,24],[16,29],[17.5,35],[18,40]]},
  {w:92,s:[[31,-10],[30.5,-4],[29.4,1],[27.6,5],[26.6,10],[27,14],[26.2,18.4],[23.2,22],[19.6,25],[16.6,29],[15,34],[14,38]]}],
 parks:[{r:[[19,4,4,6]],pond:[2100,620,90,46]},{r:[[33,23,3,3]],pond:[3480,2490,60,26]},{r:[[37,8,4,3]],pond:[3920,960,70,24]},{r:[[17,19,2,1]]},{r:[[6,22,3,2]]},{r:[[4,6,2,3]]},{r:[[31,14,2,2]]}],
 lm:[{k:'station',r:[21,12,2,1],n:'Grand Central'},{k:'station',r:[14,14,2,1],n:'Penn Station'},{k:'station',r:[20,18,2,1],n:'Union Square'},{k:'station',r:[29,20,2,1],n:'Atlantic Terminal'},{k:'station',r:[8,16,2,1],n:'Hoboken'},{k:'station',r:[38,16,2,1],n:'Jamaica'},{k:'station',r:[24,3,2,1],n:'Harlem'},{k:'tower',r:[19,16,1,1]},{k:'museum',r:[23,7,1,2]}],
 homes:[[18,13],[28,22],[7,13],[31,9],[16,4],[36,18]],
 areas:[['Midtown',18,12,0],['Chelsea',14,16,1],['The Village',17,18,2],['SoHo',18,21,3],['East Village',23,18,4],['Tribeca',16,23,1],['Murray Hill',23,14,2],['Upper West Side',15,8,3],['Upper East Side',25,7,4],['Harlem',20,2,1],['Hoboken',7,16,0],['Jersey City',7,21,2],['Union City',5,9,3],['Astoria',32,5,0],['Long Island City',31,12,1],['Flushing',40,6,2],['Jackson Heights',37,13,3],['Williamsburg',30,17,4],['Bushwick',35,19,0],['Brooklyn Heights',27,23,1],['Park Slope',30,26,2],['Flatbush',36,27,3],['Red Hook',23,27,4]],
 bridges(){for(const b of[[0,4,10,'Washington Bridge'],[0,11,11,'Lincoln Crossing'],[0,18,12,'Holland Crossing'],[0,3,28,'Triborough Bridge'],[0,11,26,'Queensboro Bridge'],[0,16,27,'Williamsburg Bridge'],[1,24,21,'Manhattan Bridge'],[1,22,23,'Brooklyn Bridge']])bridge(b[0],b[1],wetBy(b[0],b[1],b[2]),b[3])}}
};
let CT=null;

/* --- agua: cada cauce es una lista densa de puntos --- */
let WW=[],RX=[],RY=[],RN=0;
function course(w){const X=[],Y=[];if(w.s){const P=w.s;for(let k=1;k<P.length-2;k++)for(let q=0;q<26;q++){const t=q/26,[a,b,c,d]=[P[k-1],P[k],P[k+1],P[k+2]],f=i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t);X.push(f(0)*C);Y.push(f(1)*C)}}
  else{const P=w.p,add=(x,y)=>{X.push(x*C);Y.push(y*C)},line=(a,b)=>{const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])*5));for(let i=0;i<n;i++)add(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)};let o=P[0];
    for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],c=P[k+1];if(!c){line(o,b);add(...b);break}const to=(p,q,r)=>{const m=Math.hypot(q[0]-p[0],q[1]-p[1]);return[p[0]+(q[0]-p[0])*r/m,p[1]+(q[1]-p[1])*r/m]},e=to(b,a,.7),f=to(b,c,.7);line(o,e);for(let i=0;i<8;i++){const t=i/8,u=1-t;add(u*u*e[0]+2*u*t*b[0]+t*t*f[0],u*u*e[1]+2*u*t*b[1]+t*t*f[1])}o=f}}
  return{X,Y,n:X.length,w:w.w}}
/* distancia a la orilla más cercana (negativa = dentro del agua) */
function bank(x,y){let r=1e9;for(const w of WW){let m=1e12;for(let i=0;i<w.n;i++){const a=w.X[i]-x,b=w.Y[i]-y,d=a*a+b*b;if(d<m)m=d}r=Math.min(r,Math.sqrt(m)-w.w)}return r}
let PARKS=[],LM=[],HOMES=[],STATIONS=[],AREAS=[];
function area(x,y){let m=1e9,r;for(const a of AREAS){const d=(a[1]-x)**2+(a[2]-y)**2;if(d<m){m=d;r=a}}return r}

/* --- tren: un viaducto recto de una estación a la orilla de la ciudad. Solo se dibuja: las calles no cambian --- */
let RAIL=null;const onRail=(x,y)=>!!RAIL&&x==RAIL.c&&y>=RAIL.a&&y<=RAIL.b;
function findRail(){RAIL=null;let m=1e9;for(const l of LM)if(l.k=='station')for(let c=l.r[0];c<l.r[0]+l.r[2];c++)for(const up of[0,1]){const a=up?0:l.r[1]+1,b=up?l.r[1]-1:GH-1;let bad=b-a<5;for(let y=a;y<=b&&!bad;y++){const t=cell[ci(c,y)];if('water park home first lm edge'.includes(t||'-')||c==CT.first[0]&&Math.abs(y-CT.first[1])<2)bad=true}
    const v=Math.hypot(c-HOMES[0][0],l.r[1]-HOMES[0][1]);if(!bad&&v<m){m=v;RAIL={c,a,b,up,x:c*C+50,y:(l.r[1]+.5)*C,n:l.n}}}}
/* --- celdas --- */
const ci=(x,y)=>y*GW+x, cell=new Array(GW*GH).fill(null);     // tipo por celda
const inR=(r,x,y)=>x>=r[0]&&x<r[0]+r[2]&&y>=r[1]&&y<r[1]+r[3];
const hOpen=new Uint8Array(GW*(GH+1)).fill(1), vOpen=new Uint8Array((GW+1)*GH).fill(1); // tramos de calle
const hI=(i,j)=>j*GW+i, vI=(i,j)=>j*(GW+1)+i;
const builds=[], trees=[];
function closeIn(x,y,w,h){for(let j=y+1;j<y+h;j++)for(let i=x;i<x+w;i++)hOpen[hI(i,j)]=0;for(let j=y;j<y+h;j++)for(let i=x+1;i<x+w;i++)vOpen[vI(i,j)]=0}
function buildCells(){cell.fill(null);hOpen.fill(1);vOpen.fill(1);builds.length=trees.length=0;
for(const p of PARKS){for(const r of p.r){closeIn(...r);for(let y=r[1];y<r[1]+r[3];y++)for(let x=r[0];x<r[0]+r[2];x++)cell[ci(x,y)]='park'}}
if(CT.id=='lon')for(let i=7;i<11;i++)hOpen[hI(i,10)]=0;
else if(cell[ci(...CT.first)]===null)cell[ci(...CT.first)]='first';
for(const l of LM){closeIn(...l.r);const r=l.r;for(let y=r[1];y<r[1]+r[3];y++)for(let x=r[0];x<r[0]+r[2];x++)cell[ci(x,y)]='lm'}
if(CT.extra)CT.extra();
for(const h of HOMES)cell[ci(...h)]='home';
for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){let n=0;if(bank(x*C+50,y*C+50)<62)for(let a=0;a<5;a++)for(let b=0;b<5;b++)if(bank(x*C+G+a*18.5,y*C+G+b*18.5)<7)n++;
  if(n&&cell[ci(x,y)]!='lm'&&cell[ci(x,y)]!='home'&&cell[ci(x,y)]!='first')cell[ci(x,y)]=n>5?'water':'edge'}
const free=(x,y)=>x<GW&&y<GH&&cell[ci(x,y)]===null;
for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const t=cell[ci(x,y)];
  if(t=='edge'){builds.push({x,y,w:1,h:1,k:'flat'});continue}
  if(t=='home'||t=='first'){builds.push({x,y,w:1,h:1,k:'flat'});continue}
  if(t)continue;
  const r=rnd(x,y,1),k=rnd(x,y,2);let w=1,h=1;
  if(r<.05&&free(x+1,y)&&free(x,y+1)&&free(x+1,y+1))w=h=2;else if(r<.19&&free(x+1,y))w=2;else if(r<.31&&free(x,y+1))h=2;
  closeIn(x,y,w,h);for(let b=0;b<h;b++)for(let a=0;a<w;a++)cell[ci(x+a,y+b)]=w*h>1?'big':'lot';
  const kind=w*h==1&&k>=.72&&k<.8?'diag':'flat';
  if(kind=='diag')cell[ci(x,y)]='diag';
  builds.push({x,y,w,h,k:kind});
}
for(const l of LM)builds.push({x:l.r[0],y:l.r[1],w:l.r[2],h:l.r[3],k:l.k=='station'?'station':'flat'});
for(const b of builds){b.X=b.x*C+G;b.Y=b.y*C+G;b.W=b.w*C-2*G;b.Hh=b.h*C-2*G}}

/* --- red de calles --- */
const NI=(GW+1)*(GH+1), NH=GW*(GH+1), NN=NI+NH+(GW+1)*GH;
const nx=new Float32Array(NN), ny=new Float32Array(NN), adj=Array.from({length:NN},()=>[]), shut=new Uint8Array(NN);
const nI=(i,j)=>j*(GW+1)+i, nH=(i,j)=>NI+hI(i,j), nV=(i,j)=>NI+NH+vI(i,j);
for(let j=0;j<=GH;j++)for(let i=0;i<=GW;i++){nx[nI(i,j)]=i*C;ny[nI(i,j)]=j*C;if(i<GW){nx[nH(i,j)]=i*C+50;ny[nH(i,j)]=j*C}if(j<GH){nx[nV(i,j)]=i*C;ny[nV(i,j)]=j*C+50}}
const wet=(x,y)=>bank(x,y)<10;
const hWet=new Uint8Array(hOpen.length), vWet=new Uint8Array(vOpen.length);
const bridges=[];
function bridge(v,line,at,name){let a=at,b=at;const W_=v?j=>vWet[vI(line,j)]:i=>hWet[hI(i,line)];while(W_(a-1))a--;while(W_(b+1))b++;
  const mids=[];for(let q=a;q<=b;q++){if(v)vOpen[vI(line,q)]=2;else hOpen[hI(q,line)]=2;mids.push(v?nV(line,q):nH(q,line))}
  let e0=a*C,e1=(b+1)*C;const D_=q=>v?bank(line*C,q):bank(q,line*C);while(D_(e0)>16)e0+=2;while(D_(e1)>16)e1-=2;
  bridges.push({v,name,mids,e0,e1,x0:v?line*C:a*C,y0:v?a*C:line*C,x1:v?line*C:(b+1)*C,y1:v?(b+1)*C:line*C})}
/* primera casilla de agua de una calle, para no escribirla a mano; en Istanbul el mar del sur no cuenta */
const wetAt=(v,l)=>{const n=v?GH-4:GW;for(let q=0;q<n;q++)if(v?vWet[vI(l,q)]:q>24&&hWet[hI(q,l)])return q;return 0};
/* la casilla de agua más cercana a un punto de la calle */
const wetBy=(v,l,a)=>{for(let d=0;d<8;d++)for(const q of[a-d,a+d])if(q>0&&(v?vWet[vI(l,q)]:hWet[hI(q,l)]))return q;return a};
/* puentes chicos: cada calle que cruza un canal limpio puede tener uno; solo los que llevan nombre se cierran */
function autoBridges(p,names){const c=[];
  for(let i=4;i<GW-3;i++)for(let j=5;j<GH-1;j++)if(vWet[vI(i,j)]&&!vWet[vI(i,j-1)]){let e=j;while(e<GH-1&&vWet[vI(i,e)])e++;if(e-j<3&&e<GH-1)c.push([1,i,j]);j=e}
  for(let j=5;j<GH-2;j++)for(let i=3;i<GW-2;i++)if(hWet[hI(i,j)]&&!hWet[hI(i-1,j)]){let e=i;while(e<GW-1&&hWet[hI(e,j)])e++;if(e-i<3&&e<GW-1)c.push([0,j,i]);i=e}
  const l=c.filter(b=>rnd(b[1],b[2],50+b[0])<p),st=Math.max(1,Math.floor(l.length/names.length));l.forEach((b,i)=>bridge(...b,i%st==0?names[i/st]||'':''))}
const link=(a,b)=>{const d=Math.hypot(nx[a]-nx[b],ny[a]-ny[b]);adj[a].push([b,d]);adj[b].push([a,d])};
function buildNet(){for(const a of adj)a.length=0;shut.fill(0);bridges.length=0;
for(let j=0;j<=GH;j++)for(let i=0;i<GW;i++)hWet[hI(i,j)]=bank(i*C+50,j*C)<62&&[0,25,50,75,100].some(d=>wet(i*C+d,j*C));
for(let j=0;j<GH;j++)for(let i=0;i<=GW;i++)vWet[vI(i,j)]=bank(i*C,j*C+50)<62&&[0,25,50,75,100].some(d=>wet(i*C,j*C+d));
CT.bridges();
for(let j=0;j<=GH;j++)for(let i=0;i<GW;i++)if(hOpen[hI(i,j)]==2||hOpen[hI(i,j)]&&!hWet[hI(i,j)]){link(nI(i,j),nH(i,j));link(nH(i,j),nI(i+1,j))}
for(let j=0;j<GH;j++)for(let i=0;i<=GW;i++)if(vOpen[vI(i,j)]==2||vOpen[vI(i,j)]&&!vWet[vI(i,j)]){link(nI(i,j),nV(i,j));link(nV(i,j),nI(i,j+1))}
for(const b of builds)if(b.k=='diag')link(nI(b.x,b.y+1),nI(b.x+1,b.y));}
/* puerta de una celda: la calle de abajo si existe, si no otra */
function doorOf(x,y){for(const n of[nH(x,y+1),nV(x+1,y),nV(x,y),nH(x,y)])if(adj[n].length==2)return n;return -1}
/* A* con castigo por vuelta para que las rutas salgan limpias */
const DIRX=(a,b)=>(Math.sign(nx[b]-nx[a])+1)*3+Math.sign(ny[b]-ny[a])+1;
let pcache=new Map();const gs=new Float32Array(NN*9),gen=new Int32Array(NN*9),from=new Int32Array(NN*9);let gn=0;
function path(a,b){const key=a*8192+b;if(pcache.has(key))return pcache.get(key);
  gn++;const hp=[],hv=[];const push=(f,s)=>{let i=hp.length;hp.push(f);hv.push(s);while(i){const p=i-1>>1;if(hp[p]<=f)break;hp[i]=hp[p];hv[i]=hv[p];i=p}hp[i]=f;hv[i]=s};
  const pop=()=>{const r=hv[0],f=hp.pop(),s=hv.pop(),n=hp.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&hp[c+1]<hp[c])c++;if(hp[c]>=f)break;hp[i]=hp[c];hv[i]=hv[c];i=c}hp[i]=f;hv[i]=s}return r};
  const hh=n=>Math.hypot(nx[n]-nx[b],ny[n]-ny[b]);let s0=a*9+4,end=-1;gs[s0]=0;gen[s0]=gn;from[s0]=-1;push(hh(a),s0);const done=new Set();
  while(hp.length){const s=pop();if(done.has(s))continue;done.add(s);const n=s/9|0,d=s%9;if(n==b){end=s;break}
    for(const[m,l]of adj[n]){if(shut[m]&&m!=b)continue;const e=DIRX(n,m),t=m*9+e,c=gs[s]+l+(d!=4&&d!=e?22:0);if(gen[t]!=gn||c<gs[t]){gen[t]=gn;gs[t]=c;from[t]=s;push(c+hh(m),t)}}}
  let r=null;if(end>=0){r=[];for(let s=end;s>=0;s=from[s])r.push(s/9|0);r.reverse();r.len=0;for(let i=1;i<r.length;i++)r.len+=Math.hypot(nx[r[i]]-nx[r[i-1]],ny[r[i]]-ny[r[i-1]])}
  pcache.set(key,r);return r}
const flushPaths=()=>{pcache=new Map()};
function nearNode(x,y){const i=clamp(Math.floor(x/C),0,GW-1),j=clamp(Math.floor(y/C),0,GH-1);let m=1e9,r=-1;const t=n=>{if(adj[n].length){const d=Math.hypot(nx[n]-x,ny[n]-y);if(d<m){m=d;r=n}}};
  for(let b=j-1;b<=j+2;b++)for(let a=i-1;a<=i+2;a++){if(a<0||b<0||a>GW||b>GH)continue;t(nI(a,b));if(a<GW)t(nH(a,b));if(b<GH)t(nV(a,b))}return r}

/* --- árboles --- */
function buildTrees(){
for(const p of PARKS)for(const r of p.r){const n=r[2]*r[3]*1.7;for(let q=0;q<n;q++){const x=(r[0]+.24+rnd(q,r[0],5)*(r[2]-.48))*C,y=(r[1]+.24+rnd(q,r[1],6+r[0])*(r[3]-.48))*C,o=p.pond;if(o&&((x-o[0])/(o[2]+16))**2+((y-o[1])/(o[3]+16))**2<1)continue;if(bank(x,y)<18)continue;trees.push([x,y,7+rnd(q,r[0],8)*7])}}
for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(cell[ci(x,y)]=='water')for(let q=0;q<1;q++){const X=(x+.2+rnd(x,y,20+q)*.6)*C,Y=(y+.2+rnd(x,y,30+q)*.6)*C,d=bank(X,Y);if(d>20&&d<75)trees.push([X,Y,5+rnd(x,y,q)*4])}
if(CT.rows)for(const w of WW.slice(1))for(let i=4;i<w.n-4;i+=5)for(const q of[-1,1]){const dx=w.X[i+1]-w.X[i-1],dy=w.Y[i+1]-w.Y[i-1],m=Math.hypot(dx,dy)||1,x=w.X[i]-dy/m*q*(w.w+13),y=w.Y[i]+dx/m*q*(w.w+13);if(y<360||bank(x,y)<8||bridges.some(b=>Math.abs(x-(b.v?b.x0:(b.x0+b.x1)/2))<(b.v?26:60)&&Math.abs(y-(b.v?(b.y0+b.y1)/2:b.y0))<(b.v?60:26))||rnd(i,q,w.X[0]|0)<.35)continue;trees.push([x,y,6+rnd(i,q,3)*3])}
trees.sort((a,b)=>a[1]-b[1]);}

/* ---------- PINTOR: todo liso, un tono por cosa ---------- */
const INK='#2e2823',STREET='#e3ddcf',BLOCK='#f6f2e8',SHADE='#d5cebd';
function buildWater(){WW=CT.water.map(course);RX=WW[0].X;RY=WW[0].Y;RN=WW[0].n;
  WW.forEach((w,k)=>{const p=w.river=new Path2D(),f=w.flow=new Path2D();w.X.forEach((x,i)=>i?p.lineTo(x,w.Y[i]):p.moveTo(x,w.Y[i]));
    for(let q=0;q<(k?w.n/16|0:70);q++){const s=rnd(q,1+k,40)*(w.n-40)|0,o=(rnd(q,2+k,41)-.5)*2*(w.w-14),l=10+rnd(q,3+k,42)*(k?14:26)|0;if(s<0)continue;for(let i=0;i<l;i++){const a=s+i,dx=w.X[a+1]-w.X[a],dy=w.Y[a+1]-w.Y[a],m=Math.hypot(dx,dy)||1,x=w.X[a]-dy/m*o,y=w.Y[a]+dx/m*o;i?f.lineTo(x,y):f.moveTo(x,y)}}})}
function loadCity(id){if(CT&&CT.id==id)return false;CT=CITIES[id];PARKS=CT.parks;LM=CT.lm;HOMES=CT.homes;AREAS=CT.areas;STATIONS=LM.filter(l=>l.k=='station').map(l=>({n:l.n,x:(l.r[0]+l.r[2]/2)*C,y:(l.r[1]+.5)*C}));
  buildWater();buildCells();buildNet();findRail();buildTrees();flushPaths();return true}
const poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const rr=(g,x,y,w,h,r,c)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}};
const disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
/* triángulo de esquinas redondas para las manzanas cortadas en diagonal */
function tri(g,a,b,c,d,e,f){g.moveTo((a+c)/2,(b+d)/2);g.arcTo(c,d,e,f,8);g.arcTo(e,f,a,b,8);g.arcTo(a,b,c,d,8);g.closePath()}
function shape(g,b,dx,dy,c){const x=b.X+dx,y=b.Y+dy,w=b.W,h=b.Hh;g.fillStyle=c;g.beginPath();
  if(b.k=='diag'){const q=19;tri(g,x,y,x+w-q,y,x,y+h-q);tri(g,x+w,y+q,x+w,y+h,x+q,y+h)}else if(CT.rows&&b.k=='flat'&&b.w*b.h==1&&!'home first'.includes(cell[ci(b.x,b.y)])&&rnd(b.x,b.y,60)<.6){const u=(w-8)/3;for(let i=0;i<3;i++)g.roundRect(x+i*(u+4),y+(i==1?0:3),u,h-(i==1?0:6),5)}else g.roundRect(x,y,w,h,10);g.fill()}
/* techos: relieve muy suave para que la ciudad no se vea plana */
function roof_(g,b){if(b.k!='flat'||b.X===undefined||CT.rows&&b.w*b.h==1||'home first lm'.includes(cell[ci(b.x,b.y)]))return;const r=rnd(b.x,b.y,71),x=b.X,y=b.Y,w=b.W,h=b.Hh,D='#ebe4d4',L='#fdfbf5',M='#f1ebdd';
  g.save();g.beginPath();g.roundRect(x,y,w,h,10);g.clip();
  if(r<.26){const v=h>w;v?(rect(g,x+w/2,y,w/2,h,D),rect(g,x+w/2-1.2,y,2.4,h,L)):(rect(g,x,y+h/2,w,h/2,D),rect(g,x,y+h/2-1.2,w,2.4,L))}
  else if(r<.44){const q=Math.min(w,h)*.42;poly(g,D,x+w,y,x+w,y+h,x+w-q,y+h-q,x+w-q,y+q);poly(g,'#e3dbc8',x,y+h,x+w,y+h,x+w-q,y+h-q,x+q,y+h-q);poly(g,M,x,y,x+q,y+q,x+q,y+h-q,x,y+h);rect(g,x+q,y+q,Math.max(2,w-2*q),Math.max(2,h-2*q),L)}
  else if(r<.6){const v=w>=h,n=Math.round((v?w:h)/15);for(let i=0;i<n;i++)v?rect(g,x+i*w/n+w/n*.55,y,w/n*.45,h,D):rect(g,x,y+i*h/n+h/n*.55,w,h/n*.45,D)}
  else if(r<.82){g.strokeStyle=D;g.lineWidth=4;g.beginPath();g.roundRect(x+10,y+10,w-20,h-20,5);g.stroke();rr(g,x+w-32,y+18,13,13,2,D)}
  else{rr(g,x+w*.3,y+h*.3,w*.4,h*.4,5,'#ddd5c3');rr(g,x+w*.3+4,y+h*.3+4,w*.4-4,h*.4-4,4,'#cfdabb')}
  g.restore()}
function railPaint(g,hit){if(!RAIL)return;const x=RAIL.x,y0=RAIL.up?0:RAIL.y,y1=RAIL.up?RAIL.y:H;if(!hit(x-24,y0,48,y1-y0,10))return;rect(g,x-19,y0,30,y1-y0,'rgba(90,75,50,.16)');rect(g,x-14,y0,28,y1-y0,'#e9e2d2');g.strokeStyle='#b7ab95';g.lineWidth=3;g.beginPath();for(let y=y0+6;y<y1;y+=14){g.moveTo(x-9,y);g.lineTo(x+9,y)}g.stroke();rect(g,x-7.5,y0,2.4,y1-y0,'#7d7364');rect(g,x+5.100,y0,2.4,y1-y0,'#7d7364')}
function parkPath(g,r,m){g.beginPath();for(const a of r)g.roundRect(a[0]*C+m,a[1]*C+m,a[2]*C-2*m,a[3]*C-2*m,38)}
function paint(g,x0,y0,x1,y1){
  const{WATER,LITE,GREEN}=CT.col,hit=(x,y,w,h,m=0)=>x+w+m>x0&&x-m<x1&&y+h+m>y0&&y-m<y1;
  rect(g,x0,y0,x1-x0,y1-y0,STREET);
  for(const p of PARKS){if(!p.r.some(r=>hit(r[0]*C,r[1]*C,r[2]*C,r[3]*C,20)))continue;g.fillStyle=GREEN;parkPath(g,p.r,14);g.fill();
    if(p.pond){const o=p.pond;g.fillStyle=WATER;g.beginPath();g.ellipse(o[0],o[1],o[2]*.8,o[3]*.8,-.12,0,7);g.fill()}}
  const vis=builds.filter(b=>hit(b.X,b.Y,b.W,b.Hh,16)),edge=b=>cell[ci(b.x,b.y)]=='edge';
  for(const b of vis)shape(g,b,-5,6,SHADE);
  for(const b of vis)if(edge(b))shape(g,b,0,0,BLOCK);
  g.lineCap='butt';g.lineJoin='round';const st=(p,w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.stroke(p)};
  for(const w of WW)st(w.river,2*w.w+7,'#d3cbb8');for(const w of WW)st(w.river,2*w.w,WATER);for(const w of WW)st(w.river,2*w.w-(w.w>50?34:22),LITE);g.lineCap='round';for(const w of WW)st(w.flow,1.6,'rgba(255,255,255,.3)');
  for(const b of vis)if(!edge(b)){shape(g,b,0,0,BLOCK);roof_(g,b);
    if(b.k=='station'){const x=b.X+16,y=b.Y+18,w=b.W-32,h=b.Hh-36;g.strokeStyle='#8a8171';g.lineWidth=2.4;g.beginPath();g.roundRect(x,y,w,h,5);for(let i=1;i<3;i++){g.moveTo(x+10,y+h*i/3);g.lineTo(x+w-10,y+h*i/3)}g.stroke()}}
  railPaint(g,hit);
  for(const b of builds)if(RAIL&&b.k=='station'&&b.Y<RAIL.y&&b.Y+b.Hh>RAIL.y&&b.X<RAIL.x&&b.X+b.W>RAIL.x&&hit(b.X,b.Y,b.W,b.Hh)){rr(g,b.X,b.Y,b.W,b.Hh,10,'#3a312a');for(let i=0;i<4;i++)rr(g,b.X+12,b.Y+11+i*14,b.W-24,8,3,'#cbbfa8')}
  for(const b of bridges){if(!hit(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0,60))continue;const v=b.v,w=26,L=b.e1-b.e0;v?rect(g,b.x0-w/2,b.e0,w,L,STREET):rect(g,b.e0,b.y0-w/2,L,w,STREET);
    g.strokeStyle='#a08f78';g.lineWidth=2.6;g.lineCap='round';g.beginPath();for(const s of[-1,1])v?(g.moveTo(b.x0+s*w/2,b.e0),g.lineTo(b.x0+s*w/2,b.e1)):(g.moveTo(b.e0,b.y0+s*w/2),g.lineTo(b.e1,b.y0+s*w/2));g.stroke()}
  for(const t of trees)if(hit(t[0],t[1],0,0,20)){disc(g,t[0]-2,t[1]+3,t[2]*.8,'rgba(90,110,80,.22)');disc(g,t[0],t[1],t[2]*.8,'#9dba8c')}
  /* los bordes de la ciudad se desvanecen */
  const F=300,fade=(a,b,c,d,x,y,w,h)=>{if(!hit(x,y,w,h))return;const q=g.createLinearGradient(a,b,c,d);q.addColorStop(0,STREET);q.addColorStop(1,'rgba(227,221,207,0)');g.fillStyle=q;g.fillRect(x,y,w,h)};
  fade(0,0,F,0,0,0,F,H);fade(W,0,W-F,0,W-F,0,F,H);fade(0,0,0,F,0,0,W,F);fade(0,H,0,H-F,0,H-F,W,F);
}
loadCity('lon');
