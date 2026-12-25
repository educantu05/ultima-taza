'use strict';
/* CIUDAD: cuadrícula de calles, Támesis, puentes, parques, monumentos y el pintor del mapa.
   Todo esto es fijo: se calcula una vez y se pinta en mosaicos que se reutilizan. */
const C=100, GW=44, GH=30, W=GW*C, H=GH*C, B=74, G=13, RW=58;
const rnd=(x,y,s=0)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,982451653)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* --- río --- */
const RP=[[-6,21],[-2,21.8],[2,22.5],[6,22],[10,22.1],[13.4,20.6],[15.4,17.6],[17,15.4],[20.5,14.5],[25,15],[28.6,15.3],[30.4,17.4],[30.9,21],[32.4,23.4],[34.8,22.6],[35.4,19],[36.5,15.8],[39.4,14.7],[43,15.6],[46,16.2],[50,17]];
const RX=[],RY=[];
for(let k=1;k<RP.length-2;k++)for(let q=0;q<26;q++){const t=q/26,[a,b,c,d]=[RP[k-1],RP[k],RP[k+1],RP[k+2]],f=i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t);RX.push(f(0)*C);RY.push(f(1)*C)}
const RN=RX.length;
function rdist(x,y){let m=1e12;for(let i=0;i<RN;i++){const a=RX[i]-x,b=RY[i]-y,d=a*a+b*b;if(d<m)m=d}return Math.sqrt(m)}

/* --- zonas --- */
const PARKS=[{r:[[5,10,6,3],[7,9,4,1]],pond:[840,1170,130,26]},{r:[[13,2,4,4]],pond:[1480,470,70,30]},{r:[[11,15,3,1]],pond:[1250,1553,80,14]},{r:[[33,6,4,2]],pond:[3560,705,60,24]},{r:[[36,23,4,3]]},{r:[[6,24,3,2]],pond:[760,2520,50,24]},{r:[[22,22,3,2]]},{r:[[25,3,2,1]]},{r:[[3,3,2,2]]},{r:[[17,25,2,2]]}];
const LM=[
 {k:'paul',r:[23,11,2,1]},{k:'museum',r:[17,7,2,1]},{k:'parl',r:[13,17,1,2]},{k:'palace',r:[10,16,2,1]},{k:'shard',r:[26,17,1,1]},{k:'gherkin',r:[27,12,1,1]},
 {k:'dome',r:[37,17,2,2]},{k:'power',r:[10,24,2,1]},{k:'stadium',r:[22,1,2,2]},{k:'station',r:[18,4,2,1],n:"King's Cross"},{k:'station',r:[18,17,2,1],n:'Waterloo'},{k:'station',r:[7,6,2,1],n:'Paddington'},{k:'station',r:[28,9,2,1],n:'Liverpool Street'},{k:'station',r:[37,5,2,1],n:'Stratford'},{k:'station',r:[27,20,2,1],n:'London Bridge'},
 {k:'tower',r:[32,19,1,1]},{k:'tower',r:[33,18,1,1]},{k:'tower',r:[33,20,1,1]}];
const HOMES=[[21,10],[17,21],[34,10],[8,14],[30,25]];
const STATIONS=LM.filter(l=>l.k=='station').map(l=>({n:l.n,x:(l.r[0]+l.r[2]/2)*C,y:(l.r[1]+.5)*C}));
const AREAS=[['Soho',19,11,0],['Camden',16,1,1],['Notting Hill',4,9,2],['Paddington',7,6,3],['Mayfair',12,11,4],['Westminster',12,18,3],['Chelsea',6,19,1],['Battersea',8,26,2],['Brixton',17,27,4],['Southwark',22,18,1],['The City',26,12,3],['Shoreditch',28,7,2],['Hackney',32,3,4],['Stratford',39,4,0],['Canary Wharf',33,19,3],['Greenwich',37,26,1],['Deptford',29,24,2],['Islington',22,4,0],['Bermondsey',27,19,0],['Poplar',36,11,1],['Bloomsbury',18,7,4]];
function area(x,y){let m=1e9,r;for(const a of AREAS){const d=(a[1]-x)**2+(a[2]-y)**2;if(d<m){m=d;r=a}}return r}

/* --- celdas --- */
const ci=(x,y)=>y*GW+x, cell=new Array(GW*GH).fill(null);     // tipo por celda
const inR=(r,x,y)=>x>=r[0]&&x<r[0]+r[2]&&y>=r[1]&&y<r[1]+r[3];
const hOpen=new Uint8Array(GW*(GH+1)).fill(1), vOpen=new Uint8Array((GW+1)*GH).fill(1); // tramos de calle
const hI=(i,j)=>j*GW+i, vI=(i,j)=>j*(GW+1)+i;
const builds=[], trees=[];
function closeIn(x,y,w,h){for(let j=y+1;j<y+h;j++)for(let i=x;i<x+w;i++)hOpen[hI(i,j)]=0;for(let j=y;j<y+h;j++)for(let i=x+1;i<x+w;i++)vOpen[vI(i,j)]=0}
for(const p of PARKS){for(const r of p.r){closeIn(...r);for(let y=r[1];y<r[1]+r[3];y++)for(let x=r[0];x<r[0]+r[2];x++)cell[ci(x,y)]='park'}}
{const r=PARKS[0].r;for(let i=7;i<11;i++)hOpen[hI(i,10)]=0}
for(const l of LM){closeIn(...l.r);const r=l.r;for(let y=r[1];y<r[1]+r[3];y++)for(let x=r[0];x<r[0]+r[2];x++)cell[ci(x,y)]='lm'}
cell[ci(17,16)]='lm';
for(const h of HOMES)cell[ci(...h)]='home';
for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){let n=0;for(let a=0;a<5;a++)for(let b=0;b<5;b++)if(rdist(x*C+G+a*18.5,y*C+G+b*18.5)<RW+7)n++;
  if(n&&cell[ci(x,y)]!='lm'&&cell[ci(x,y)]!='home')cell[ci(x,y)]=n>5?'water':'edge'}
const free=(x,y)=>x<GW&&y<GH&&cell[ci(x,y)]===null;
for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const t=cell[ci(x,y)];
  if(t=='edge'){builds.push({x,y,w:1,h:1,k:'flat'});continue}
  if(t=='home'){builds.push({x,y,w:1,h:1,k:'flat'});continue}
  if(t)continue;
  const r=rnd(x,y,1),k=rnd(x,y,2);let w=1,h=1;
  if(r<.05&&free(x+1,y)&&free(x,y+1)&&free(x+1,y+1))w=h=2;else if(r<.19&&free(x+1,y))w=2;else if(r<.31&&free(x,y+1))h=2;
  closeIn(x,y,w,h);for(let b=0;b<h;b++)for(let a=0;a<w;a++)cell[ci(x+a,y+b)]=w*h>1?'big':'lot';
  const kind=w*h==1&&k>=.72&&k<.8?'diag':'flat';
  if(kind=='diag')cell[ci(x,y)]='diag';
  builds.push({x,y,w,h,k:kind});
}
for(const l of LM)builds.push({x:l.r[0],y:l.r[1],w:l.r[2],h:l.r[3],k:l.k=='station'?'station':'flat'});
for(const b of builds){b.X=b.x*C+G;b.Y=b.y*C+G;b.W=b.w*C-2*G;b.Hh=b.h*C-2*G}

/* --- red de calles --- */
const NI=(GW+1)*(GH+1), NH=GW*(GH+1), NN=NI+NH+(GW+1)*GH;
const nx=new Float32Array(NN), ny=new Float32Array(NN), adj=Array.from({length:NN},()=>[]), shut=new Uint8Array(NN);
const nI=(i,j)=>j*(GW+1)+i, nH=(i,j)=>NI+hI(i,j), nV=(i,j)=>NI+NH+vI(i,j);
for(let j=0;j<=GH;j++)for(let i=0;i<=GW;i++){nx[nI(i,j)]=i*C;ny[nI(i,j)]=j*C;if(i<GW){nx[nH(i,j)]=i*C+50;ny[nH(i,j)]=j*C}if(j<GH){nx[nV(i,j)]=i*C;ny[nV(i,j)]=j*C+50}}
const wet=(x,y)=>rdist(x,y)<RW+10;
const hWet=new Uint8Array(hOpen.length), vWet=new Uint8Array(vOpen.length);
for(let j=0;j<=GH;j++)for(let i=0;i<GW;i++)hWet[hI(i,j)]=[0,25,50,75,100].some(d=>wet(i*C+d,j*C));
for(let j=0;j<GH;j++)for(let i=0;i<=GW;i++)vWet[vI(i,j)]=[0,25,50,75,100].some(d=>wet(i*C,j*C+d));
const bridges=[];
function bridge(v,line,at,name){let a=at,b=at;const W_=v?j=>vWet[vI(line,j)]:i=>hWet[hI(i,line)];while(W_(a-1))a--;while(W_(b+1))b++;
  const mids=[];for(let q=a;q<=b;q++){if(v)vOpen[vI(line,q)]=2;else hOpen[hI(q,line)]=2;mids.push(v?nV(line,q):nH(q,line))}
  let e0=a*C,e1=(b+1)*C;const D_=q=>v?rdist(line*C,q):rdist(q,line*C);while(D_(e0)>RW+16)e0+=2;while(D_(e1)>RW+16)e1-=2;
  bridges.push({v,name,mids,e0,e1,x0:v?line*C:a*C,y0:v?a*C:line*C,x1:v?line*C:(b+1)*C,y1:v?(b+1)*C:line*C})}
bridge(1,4,22,'Putney Bridge');bridge(1,8,21,'Chelsea Bridge');bridge(1,11,21,'Vauxhall Bridge');bridge(0,18,14,'Westminster Bridge');bridge(1,19,14,'Waterloo Bridge');bridge(1,22,14,'Blackfriars Bridge');bridge(1,25,14,'London Bridge');bridge(1,28,15,'Tower Bridge');bridge(0,20,30,'Rotherhithe Bridge');bridge(0,21,34,'Blackwall Bridge');bridge(1,40,14,'Woolwich Bridge');
const link=(a,b)=>{const d=Math.hypot(nx[a]-nx[b],ny[a]-ny[b]);adj[a].push([b,d]);adj[b].push([a,d])};
for(let j=0;j<=GH;j++)for(let i=0;i<GW;i++)if(hOpen[hI(i,j)]==2||hOpen[hI(i,j)]&&!hWet[hI(i,j)]){link(nI(i,j),nH(i,j));link(nH(i,j),nI(i+1,j))}
for(let j=0;j<GH;j++)for(let i=0;i<=GW;i++)if(vOpen[vI(i,j)]==2||vOpen[vI(i,j)]&&!vWet[vI(i,j)]){link(nI(i,j),nV(i,j));link(nV(i,j),nI(i,j+1))}
for(const b of builds)if(b.k=='diag')link(nI(b.x,b.y+1),nI(b.x+1,b.y));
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
for(const p of PARKS)for(const r of p.r){const n=r[2]*r[3]*1.7;for(let q=0;q<n;q++){const x=(r[0]+.24+rnd(q,r[0],5)*(r[2]-.48))*C,y=(r[1]+.24+rnd(q,r[1],6+r[0])*(r[3]-.48))*C,o=p.pond;if(o&&((x-o[0])/(o[2]+16))**2+((y-o[1])/(o[3]+16))**2<1)continue;if(rdist(x,y)<RW+18)continue;trees.push([x,y,7+rnd(q,r[0],8)*7])}}
for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(cell[ci(x,y)]=='water')for(let q=0;q<1;q++){const X=(x+.2+rnd(x,y,20+q)*.6)*C,Y=(y+.2+rnd(x,y,30+q)*.6)*C,d=rdist(X,Y);if(d>RW+20&&d<RW+75)trees.push([X,Y,5+rnd(x,y,q)*4])}
trees.sort((a,b)=>a[1]-b[1]);

/* ---------- PINTOR: todo liso, un tono por cosa ---------- */
const INK='#2e2823',STREET='#e3ddcf',BLOCK='#f6f2e8',SHADE='#d5cebd',GREEN='#c5d5b2',WATER='#8eb4c6';
const river=new Path2D();RX.forEach((x,i)=>i?river.lineTo(x,RY[i]):river.moveTo(x,RY[i]));
const flow=new Path2D();
for(let q=0;q<70;q++){const s=rnd(q,1,40)*(RN-40)|0,o=(rnd(q,2,41)-.5)*2*(RW-14),l=10+rnd(q,3,42)*26|0;for(let i=0;i<l;i++){const a=s+i,dx=RX[a+1]-RX[a],dy=RY[a+1]-RY[a],m=Math.hypot(dx,dy)||1,x=RX[a]-dy/m*o,y=RY[a]+dx/m*o;i?flow.lineTo(x,y):flow.moveTo(x,y)}}
const poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const rr=(g,x,y,w,h,r,c)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}};
const disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
/* triángulo de esquinas redondas para las manzanas cortadas en diagonal */
function tri(g,a,b,c,d,e,f){g.moveTo((a+c)/2,(b+d)/2);g.arcTo(c,d,e,f,8);g.arcTo(e,f,a,b,8);g.arcTo(a,b,c,d,8);g.closePath()}
function shape(g,b,dx,dy,c){const x=b.X+dx,y=b.Y+dy,w=b.W,h=b.Hh;g.fillStyle=c;g.beginPath();
  if(b.k=='diag'){const q=19;tri(g,x,y,x+w-q,y,x,y+h-q);tri(g,x+w,y+q,x+w,y+h,x+q,y+h)}else g.roundRect(x,y,w,h,10);g.fill()}
function parkPath(g,r,m){g.beginPath();for(const a of r)g.roundRect(a[0]*C+m,a[1]*C+m,a[2]*C-2*m,a[3]*C-2*m,38)}
function paint(g,x0,y0,x1,y1){
  const hit=(x,y,w,h,m=0)=>x+w+m>x0&&x-m<x1&&y+h+m>y0&&y-m<y1;
  rect(g,x0,y0,x1-x0,y1-y0,STREET);
  for(const p of PARKS){if(!p.r.some(r=>hit(r[0]*C,r[1]*C,r[2]*C,r[3]*C,20)))continue;g.fillStyle=GREEN;parkPath(g,p.r,14);g.fill();
    if(p.pond){const o=p.pond;g.fillStyle=WATER;g.beginPath();g.ellipse(o[0],o[1],o[2]*.8,o[3]*.8,-.12,0,7);g.fill()}}
  const vis=builds.filter(b=>hit(b.X,b.Y,b.W,b.Hh,16)),edge=b=>cell[ci(b.x,b.y)]=='edge';
  for(const b of vis)shape(g,b,-5,6,SHADE);
  for(const b of vis)if(edge(b))shape(g,b,0,0,BLOCK);
  g.lineCap='butt';g.lineJoin='round';const st=(p,w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.stroke(p)};
  st(river,2*RW+7,'#d3cbb8');st(river,2*RW,WATER);st(river,2*RW-34,'#98bccd');g.lineCap='round';st(flow,1.6,'rgba(255,255,255,.3)');
  for(const b of vis)if(!edge(b)){shape(g,b,0,0,BLOCK);
    if(b.k=='station'){const x=b.X+16,y=b.Y+18,w=b.W-32,h=b.Hh-36;g.strokeStyle='#8a8171';g.lineWidth=2.4;g.beginPath();g.roundRect(x,y,w,h,5);for(let i=1;i<3;i++){g.moveTo(x+10,y+h*i/3);g.lineTo(x+w-10,y+h*i/3)}g.stroke()}}
  for(const b of bridges){if(!hit(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0,60))continue;const v=b.v,w=26,L=b.e1-b.e0;v?rect(g,b.x0-w/2,b.e0,w,L,STREET):rect(g,b.e0,b.y0-w/2,L,w,STREET);
    g.strokeStyle='#a08f78';g.lineWidth=2.6;g.lineCap='round';g.beginPath();for(const s of[-1,1])v?(g.moveTo(b.x0+s*w/2,b.e0),g.lineTo(b.x0+s*w/2,b.e1)):(g.moveTo(b.e0,b.y0+s*w/2),g.lineTo(b.e1,b.y0+s*w/2));g.stroke()}
  for(const t of trees)if(hit(t[0],t[1],0,0,20)){disc(g,t[0]-2,t[1]+3,t[2]*.8,'rgba(90,110,80,.22)');disc(g,t[0],t[1],t[2]*.8,'#9dba8c')}
  /* los bordes de la ciudad se desvanecen */
  const F=300,fade=(a,b,c,d,x,y,w,h)=>{if(!hit(x,y,w,h))return;const q=g.createLinearGradient(a,b,c,d);q.addColorStop(0,STREET);q.addColorStop(1,'rgba(227,221,207,0)');g.fillStyle=q;g.fillRect(x,y,w,h)};
  fade(0,0,F,0,0,0,F,H);fade(W,0,W-F,0,W-F,0,F,H);fade(0,0,0,F,0,0,W,F);fade(0,H,0,H-F,0,H-F,W,F);
}
