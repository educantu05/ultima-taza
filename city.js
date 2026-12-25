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
const AREAS=[['Soho',19,11,0],['Camden',16,1,1],['Notting Hill',4,9,2],['Paddington',7,6,3],['Mayfair',12,11,4],['Westminster',12,18,3],['Chelsea',6,19,1],['Battersea',8,26,2],['Brixton',17,27,4],['Southwark',22,18,1],['La City',26,12,3],['Shoreditch',28,7,2],['Hackney',32,3,4],['Stratford',39,4,0],['Canary Wharf',33,19,3],['Greenwich',37,26,1],['Deptford',29,24,2],['Islington',22,4,0],['Bermondsey',27,19,0],['Poplar',36,11,1],['Bloomsbury',18,7,4]];
const TINT=['#f7eed8','#f3e6d6','#f6e4d0','#eee8da','#f8f1e2'];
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
  let kind;if(w*h==4)kind='court';else if(w*h==2)kind=k<.45?'ridge':k<.8?'stripe':'flat';else kind=k<.27?'hip':k<.42?'court':k<.58?'stripe':k<.72?'rows':k<.8?'diag':k<.92?'ridge':'flat';
  if(kind=='diag')cell[ci(x,y)]='diag';
  builds.push({x,y,w,h,k:kind});
}
for(const b of builds){b.c=TINT[area(b.x,b.y)[3]];b.s=rnd(b.x,b.y,3);b.X=b.x*C+G;b.Y=b.y*C+G;b.W=b.w*C-2*G;b.Hh=b.h*C-2*G;b.e=12+b.s*13}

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
bridge(1,4,22,'de Putney');bridge(1,8,21,'de Chelsea');bridge(1,11,21,'de Vauxhall');bridge(0,18,14,'de Westminster');bridge(1,19,14,'de Waterloo');bridge(1,22,14,'de Blackfriars');bridge(1,25,14,'de Londres');bridge(1,28,15,'de la Torre');bridge(0,20,30,'de Rotherhithe');bridge(0,21,34,'de Blackwall');bridge(1,40,14,'de Woolwich');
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
for(const p of PARKS)for(const r of p.r){const n=r[2]*r[3]*4.2;for(let q=0;q<n;q++){const x=(r[0]+.24+rnd(q,r[0],5)*(r[2]-.48))*C,y=(r[1]+.24+rnd(q,r[1],6+r[0])*(r[3]-.48))*C,o=p.pond;if(o&&((x-o[0])/(o[2]+16))**2+((y-o[1])/(o[3]+16))**2<1)continue;if(rdist(x,y)<RW+18)continue;trees.push([x,y,7+rnd(q,r[0],8)*7])}}
for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(cell[ci(x,y)]=='water')for(let q=0;q<5;q++){const X=(x+.2+rnd(x,y,20+q)*.6)*C,Y=(y+.2+rnd(x,y,30+q)*.6)*C,d=rdist(X,Y);if(d>RW+20&&d<RW+75)trees.push([X,Y,5+rnd(x,y,q)*4])}
trees.sort((a,b)=>a[1]-b[1]);

/* ---------- PINTOR ---------- */
const shcache={};
function shade(c,f){const k=c+f;if(shcache[k])return shcache[k];const n=parseInt(c.slice(1),16),q=s=>clamp(Math.round((n>>s&255)*f),0,255);return shcache[k]=`rgb(${q(16)},${q(8)},${q(0)})`}
const river=new Path2D();RX.forEach((x,i)=>i?river.lineTo(x,RY[i]):river.moveTo(x,RY[i]));
const flows=[new Path2D,new Path2D];
for(let q=0;q<230;q++){const s=rnd(q,1,40)*(RN-34)|0,o=(rnd(q,2,41)-.5)*2*(RW-9),l=6+rnd(q,3,42)*24|0,p=flows[q&1];for(let i=0;i<l;i++){const a=s+i,dx=RX[a+1]-RX[a],dy=RY[a+1]-RY[a],m=Math.hypot(dx,dy)||1,w=o+Math.sin(i*.4+q)*1.6,x=RX[a]-dy/m*w,y=RY[a]+dx/m*w;i?p.lineTo(x,y):p.moveTo(x,y)}}
const poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const rr=(g,x,y,w,h,r,c)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}};
const disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
function shadow(g,x,y,w,h,e){const d=e,f=e*.5;g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y+h);g.lineTo(x+w-d,y+h+f);g.lineTo(x-d,y+h+f);g.lineTo(x-d,y+f);g.closePath()}
function tree(g,x,y,r){g.fillStyle='rgba(60,70,40,.2)';g.beginPath();g.ellipse(x-r*.8,y+r*.5,r*1.1,r*.8,-.4,0,7);g.fill();disc(g,x,y,r,'#5f9560');disc(g,x+r*.18,y-r*.2,r*.72,'#74aa6c');disc(g,x+r*.32,y-r*.36,r*.36,'#93c184')}
/* luz de arriba a la derecha: arriba y derecha claras, abajo y sobre todo izquierda oscuras */
function hip(g,x,y,w,h,c,q){const m=q??Math.min(w,h)/2;poly(g,shade(c,.905),x,y,x+m,y+m,x+m,y+h-m,x,y+h);poly(g,shade(c,.95),x,y+h,x+m,y+h-m,x+w-m,y+h-m,x+w,y+h);poly(g,shade(c,1.035),x+w,y,x+w,y+h,x+w-m,y+h-m,x+w-m,y+m);poly(g,c,x,y,x+w,y,x+w-m,y+m,x+m,y+m)}
function garden(g,x,y,w,h){rect(g,x,y,w,h,'#ddd3b8');const a=(w-6)/2,b=(h-6)/2;for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){rect(g,x+i*(a+6),y+j*(b+6),a,b,'#adc795');tree(g,x+i*(a+6)+a/2,y+j*(b+6)+b/2,Math.min(a,b)*.24)}disc(g,x+w/2,y+h/2,8,'#e8dfc6');tree(g,x+w/2,y+h/2,6)}
function roof(g,b){const{X:x,Y:y,W:w,Hh:h,c,s}=b;
  if(b.k=='diag'){const q=17;poly(g,c,x,y,x+w-q,y,x,y+h-q);poly(g,shade(c,.93),x,y,x+(w-q)/2,y+(h-q)/2,x,y+h-q);poly(g,shade(c,1.03),x+w,y+q,x+w,y+h,x+q,y+h);poly(g,shade(c,.955),x+q,y+h,x+w,y+h,x+(w+q)/2,y+(h+q)/2);return}
  g.save();rr(g,x,y,w,h,5);g.clip();
  if(b.k=='hip')hip(g,x,y,w,h,c);
  else if(b.k=='court'){hip(g,x,y,w,h,c,w>80?26:17);const m=w>80?26:17;if(s>.35||w>80)garden(g,x+m,y+m,w-2*m,h-2*m);else{rect(g,x+m,y+m,w-2*m,h-2*m,shade(c,.86));rect(g,x+m,y+m+7,w-2*m-7,h-2*m-7,shade(c,.97))}}
  else if(b.k=='stripe'){const v=w>h||(w==h&&s>.5),n=Math.round((v?w:h)/(9+s*8))*2,t=(v?w:h)/n;for(let i=0;i<n;i++){const f=i&1?1.03:.94;v?rect(g,x+i*t,y,t+.5,h,shade(c,f)):rect(g,x,y+i*t,w,t+.5,shade(c,f==.94?.965:1.03))}}
  else if(b.k=='ridge'){const v=h>w||(w==h&&s>.5);if(v){rect(g,x,y,w/2,h,shade(c,.92));rect(g,x+w/2,y,w/2,h,shade(c,1.03))}else{rect(g,x,y,w,h/2,shade(c,1.02));rect(g,x,y+h/2,w,h/2,shade(c,.945))}if(s>.3)for(const q of[.24,.7]){const a=v?x+w*.22:x+w*q,d=v?y+h*q:y+h*.22;rect(g,a-4,d+2,8,8,shade(c,.8));rect(g,a,d,8,8,shade('#d9a48a',1))}}
  else if(b.k=='rows'){const m=11,q=(w-m)/2;rect(g,x,y,w,h,'#e6dcc2');for(const a of[x,x+q+m]){rect(g,a,y,q/2,h,shade(c,.91));rect(g,a+q/2,y,q/2,h,shade(c,1.03))}}
  else{rect(g,x,y,w,h,c);g.strokeStyle=shade(c,.93);g.lineWidth=5;g.strokeRect(x+2.5,y+2.5,w-5,h-5);if(b.k=='flat'&&w>=74){const a=x+13+s*18,d=y+13+s*14;poly(g,shade(c,.85),a,d,a-7,d+4,a-7,d+28,a+18,d+28,a+24,d+24);hip(g,a,d,24,24,c)}}
  g.restore();
  if(b.k=='rows'){poly(g,'#e6dcc2',x+w/2-5.500,y-1,x+w/2+5.500,y-1,x+w/2+5.500,y+h+1,x+w/2-5.500,y+h+1)}}
const LMH={paul:30,museum:14,parl:20,palace:13,shard:88,gherkin:46,dome:20,power:26,stadium:22,station:15,tower:58};
function landmark(g,l){const[a,b,c,d]=l.r,x=a*C+G,y=b*C+G,w=c*C-2*G,h=d*C-2*G,cx=x+w/2,cy=y+h/2;
  switch(l.k){
  case'paul':rr(g,x,y,w,h,5,'#e6e0d2');rr(g,x+8,cy-15,w-16,30,3,'#f8f4ea');rect(g,x+8,cy,w-16,15,'#ddd5c5');rr(g,cx-17,y+4,34,h-8,3,'#f3eee2');rect(g,cx-17,y+4,12,h-8,'#d9d1c0');for(const q of[-1,1])hip(g,x+4,cy+q*14-7,14,14,'#ece5d5');disc(g,cx-5,cy+3,27,'rgba(70,60,50,.25)');disc(g,cx,cy,26,'#8fa9ad');disc(g,cx+4,cy-4,20,'#a9c0c1');disc(g,cx+8,cy-8,11,'#c9d9d7');g.strokeStyle='rgba(60,80,85,.35)';g.lineWidth=1.2;for(let i=0;i<12;i++){g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+26*Math.cos(i*.5236),cy+26*Math.sin(i*.5236));g.stroke()}disc(g,cx,cy,6,'#f4e3b0');break;
  case'museum':hip(g,x,y,w,h,'#efe9dc',18);rect(g,x+18,y+18,w-36,h-36,'#a8c5cc');g.strokeStyle='#d8e7e8';g.lineWidth=1.2;for(let i=x+18;i<x+w-10;i+=11){g.beginPath();g.moveTo(i,y+18);g.lineTo(Math.min(i+22,x+w-18),y+h-18);g.moveTo(i+11,y+18);g.lineTo(Math.max(i-11,x+18),y+h-18);g.stroke()}disc(g,cx,cy,15,'#f6f1e4');disc(g,cx+2,cy-2,10,'#fffaf0');for(let i=0;i<9;i++)rect(g,cx-34+i*8,y+h-6,4,6,'#fffaf0');break;
  case'parl':rr(g,x+8,y,w-16,h,3,'#e8cf9e');rect(g,x+8,y,14,h,'#cdb07c');rect(g,x+w-20,y,12,h,'#f4e0b6');for(let i=0;i<13;i++){rect(g,x+22,y+6+i*13,w-42,2,'#c3a671');}rr(g,x+w-29,y-6,25,25,2,'#d9bb84');hip(g,x+w-26,y-3,19,19,'#6d7f6a');disc(g,x+w-16.500,y+6.500,3,'#f6d774');rr(g,x+2,y+h-30,32,32,2,'#d9bb84');hip(g,x+6,y+h-26,24,24,'#e8cf9e');break;
  case'palace':rr(g,x,y,w,h,4,'#e3d6bd');hip(g,x,y,w,44,'#f5efe0',12);rect(g,x+12,y+12,w-24,20,'#d9d0bd');for(let i=0;i<12;i++)rect(g,x+8+i*14,y+40,6,5,'#fffaf0');disc(g,cx,y+61,11,'#adc795');disc(g,cx,y+61,5,'#fbf5e6');for(const q of[-1,1])tree(g,cx+q*50,y+60,7);break;
  case'shard':rr(g,x,y,w,h,5,'#ddd8cc');poly(g,'#6f9db3',x+8,y+8,cx+4,cy-4,x+8,y+h-8);poly(g,'#86b2c4',x+8,y+h-8,cx+4,cy-4,x+w-8,y+h-8);poly(g,'#c3dde4',x+w-8,y+h-8,cx+4,cy-4,x+w-8,y+8);poly(g,'#a5cad6',x+8,y+8,cx+4,cy-4,x+w-8,y+8);break;
  case'gherkin':rr(g,x,y,w,h,5,'#e2dacb');disc(g,cx,cy,31,'#5f8f96');disc(g,cx+3,cy-3,26,'#79a9ab');disc(g,cx+7,cy-7,14,'#a2c8c5');g.strokeStyle='#35565c';g.lineWidth=2.4;for(let i=0;i<6;i++){g.beginPath();for(let q=0;q<=20;q++){const r=31*q/20,t=i*1.047+q*.09;q?g.lineTo(cx+r*Math.cos(t),cy+r*Math.sin(t)):g.moveTo(cx,cy)}g.stroke()}disc(g,cx,cy,5,'#e9f1ee');break;
  case'dome':disc(g,cx,cy,84,'#d8cfbd');disc(g,cx,cy,78,'#eeebe4');disc(g,cx+7,cy-7,68,'#f8f6f0');disc(g,cx+16,cy-16,44,'#fff');g.strokeStyle='rgba(120,110,95,.3)';g.lineWidth=1.5;for(let i=0;i<24;i++){const t=i*.2618;g.beginPath();g.moveTo(cx+14*Math.cos(t),cy+14*Math.sin(t));g.lineTo(cx+78*Math.cos(t),cy+78*Math.sin(t));g.stroke()}for(let i=0;i<12;i++){const t=i*.5236+.26,a=cx+52*Math.cos(t),b=cy+52*Math.sin(t);g.strokeStyle='rgba(70,60,50,.25)';g.lineWidth=3;g.beginPath();g.moveTo(a,b);g.lineTo(a-20,b+10);g.stroke();g.strokeStyle='#e8a92e';g.lineWidth=3.500;g.beginPath();g.moveTo(a,b);g.lineTo(a+7,b-9);g.stroke()}break;
  case'power':rr(g,x,y,w,h,3,'#a5654a');rect(g,x,y,w,h*.3,'#bb7757');rect(g,x+30,y+14,w-60,h-28,'#d9cdb9');rect(g,x+30,y+14,w-60,(h-28)/2,'#e9dfcc');for(const p of[[14,14],[w-14,14],[14,h-14],[w-14,h-14]]){poly(g,'rgba(70,50,40,.3)',x+p[0]-9,y+p[1]-6,x+p[0]+6,y+p[1]+9,x+p[0]-28,y+p[1]+24,x+p[0]-36,y+p[1]+12);disc(g,x+p[0],y+p[1],11,'#efe8da');disc(g,x+p[0]+1,y+p[1]-1,6.500,'#5d4b40')}break;
  case'stadium':g.fillStyle='#ddd4c3';g.beginPath();g.ellipse(cx,cy,86,72,0,0,7);g.fill();g.fillStyle='#f4f0e6';g.beginPath();g.ellipse(cx+3,cy-3,82,67,0,0,7);g.fill();g.fillStyle='#c9493b';g.beginPath();g.ellipse(cx,cy,62,48,0,0,7);g.fill();rr(g,cx-43,cy-28,86,56,3,'#8fba78');for(let i=0;i<4;i++)rect(g,cx-43+i*21.500,cy-28,10.750,56,'#9cc585');g.strokeStyle='#f6f8ee';g.lineWidth=1.500;g.strokeRect(cx-38,cy-23,76,46);g.beginPath();g.moveTo(cx,cy-23);g.lineTo(cx,cy+23);g.stroke();g.beginPath();g.arc(cx,cy,9,0,7);g.stroke();break;
  case'station':rr(g,x,y,w,h,5,'#c98e6b');rect(g,x,y,26,h,'#b67a59');rect(g,x+4,y+6,16,h-12,'#e2ab87');for(let i=0;i<2;i++){const t=y+5+i*33;rect(g,x+30,t,w-34,31,'#8fb0b6');rect(g,x+30,t,w-34,15,'#b9d2d3');for(let q=0;q<11;q++)rect(g,x+30+q*13,t,2,31,'#5f7f86')}disc(g,x+12,cy,8,'#fbf5e6');g.strokeStyle='#33291f';g.lineWidth=1.600;g.beginPath();g.moveTo(x+12,cy-5);g.lineTo(x+12,cy);g.lineTo(x+16,cy);g.stroke();break;
  case'tower':rr(g,x,y,w,h,5,'#d8d6cc');hip(g,x+10,y+8,w-20,h-20,'#9dbcc4',a==32?27:6);if(a!=32)for(let i=0;i<5;i++)rect(g,x+18,y+17+i*8,w-36,3,'#6f949f');break}}
function paint(g,x0,y0,x1,y1){
  const hit=(x,y,w,h,m=0)=>x+w+m>x0&&x-m<x1&&y+h+m>y0&&y-m<y1;
  rect(g,x0,y0,x1-x0,y1-y0,'#e9dfc7');
  for(const p of PARKS){let any=0;for(const r of p.r)if(hit(r[0]*C,r[1]*C,r[2]*C,r[3]*C,20))any=1;if(!any)continue;
    for(const r of p.r)rr(g,r[0]*C+8,r[1]*C+8,r[2]*C-16,r[3]*C-16,34,'#d3cfa8');for(const r of p.r)rr(g,r[0]*C+13,r[1]*C+13,r[2]*C-26,r[3]*C-26,30,'#bccf9b');
    g.strokeStyle='#e3dcbd';g.lineWidth=6;g.lineCap='round';for(const r of p.r){const X=r[0]*C,Y=r[1]*C,w=r[2]*C,h=r[3]*C;g.beginPath();g.moveTo(X+20,Y+h*.7);g.bezierCurveTo(X+w*.3,Y+h*.2,X+w*.6,Y+h*.95,X+w-20,Y+h*.3);g.stroke()}
    if(p.pond){const o=p.pond;g.fillStyle='#d9d2ae';g.beginPath();g.ellipse(o[0],o[1],o[2]+5,o[3]+5,-.12,0,7);g.fill();g.fillStyle='#7fb0c4';g.beginPath();g.ellipse(o[0],o[1],o[2],o[3],-.12,0,7);g.fill();g.fillStyle='#93bfcf';g.beginPath();g.ellipse(o[0]+o[2]*.15,o[1]-o[3]*.2,o[2]*.7,o[3]*.5,-.12,0,7);g.fill()}}
  g.beginPath();for(const b of builds)if(hit(b.X,b.Y,b.W,b.Hh,50))shadow(g,b.X,b.Y,b.W,b.Hh,b.e);
  for(const l of LM){const r=l.r;if(hit(r[0]*C,r[1]*C,r[2]*C,r[3]*C,100)&&l.k!='dome'&&l.k!='stadium')shadow(g,r[0]*C+G,r[1]*C+G,r[2]*C-26,r[3]*C-26,LMH[l.k])}
  g.fillStyle='#d9cdb2';g.fill();
  for(const b of builds)if(b.k=='diag'&&hit(b.X,b.Y,b.W,b.Hh,20)){g.strokeStyle='#e9dfc7';g.lineWidth=25;g.lineCap='butt';g.beginPath();g.moveTo(b.X-8,b.Y+b.Hh+8);g.lineTo(b.X+b.W+8,b.Y-8);g.stroke()}
  for(const b of builds)if(cell[ci(b.x,b.y)]=='edge'&&hit(b.X,b.Y,b.W,b.Hh))roof(g,b);
  g.lineCap='butt';g.lineJoin='round';const st=(p,w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.stroke(p)};
  st(river,2*RW+16,'#c9b9a2');st(river,2*RW+5,'#a99a88');st(river,2*RW,'#5d93b0');st(river,2*RW-18,'#699fba');st(river,60,'#75a9c1');st(river,26,'#7fb1c7');
  g.lineCap='round';st(flows[0],1.700,'rgba(235,246,248,.42)');st(flows[1],2.600,'rgba(62,116,148,.28)');g.lineCap='butt';
  for(const b of builds)if(cell[ci(b.x,b.y)]!='edge'&&hit(b.X,b.Y,b.W,b.Hh))roof(g,b);
  for(const b of bridges){if(!hit(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0,60))continue;const v=b.v,x=b.x0-(v?14:0),y=b.y0-(v?0:14),w=v?28:b.x1-b.x0,h=v?b.y1-b.y0:28;let p=v?[x,b.e0,w,b.e1-b.e0]:[b.e0,y,b.e1-b.e0,h];
    g.fillStyle='rgba(35,70,95,.3)';v?g.fillRect(p[0]-12,p[1]+12,12,p[3]-20):g.fillRect(p[0]+8,p[1]+h,p[2]-20,10);rect(g,...p,'#ebe1ca');g.setLineDash([9,9]);g.strokeStyle='#d3c6a9';g.lineWidth=1.600;g.beginPath();v?(g.moveTo(b.x0,p[1]),g.lineTo(b.x0,p[1]+p[3])):(g.moveTo(p[0],b.y0),g.lineTo(p[0]+p[2],b.y0));g.stroke();g.setLineDash([]);
    const T=b.name=='de la Torre',c=T?'#3f86b8':'#cf4a3a';for(const s of[0,1]){const q=v?[x+s*w,p[1],x+s*w,p[1]+p[3]]:[p[0],y+s*h,p[0]+p[2],y+s*h];g.strokeStyle=c;g.lineWidth=3.400;g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(q[2],q[3]);g.stroke();disc(g,q[0],q[1],4,c);disc(g,q[2],q[3],4,c)}
    if(T)for(const q of[.3,.7]){const cy=b.e0+(b.e1-b.e0)*q;rr(g,b.x0-24,cy-13,48,26,2,'#cdbf9f');for(const s of[-1,1]){hip(g,b.x0+s*18-9,cy-13,18,26,'#e9dcbc',8)}rect(g,b.x0-9,cy-13,18,26,'#ebe1ca')}}
  for(const l of LM){const r=l.r;if(hit(r[0]*C,r[1]*C,r[2]*C,r[3]*C,30))landmark(g,l)}
  /* noria junto al agua */
  if(hit(1690,1610,110,130,40)){const x=1735,y=1668;g.lineWidth=7;g.strokeStyle='rgba(60,50,40,.18)';g.beginPath();g.ellipse(x-26,y+16,26,44,.15,0,7);g.stroke();g.strokeStyle='#a9b9bd';g.lineWidth=1;for(let i=0;i<16;i++){const t=i*.3927;g.beginPath();g.moveTo(x,y);g.lineTo(x+27*Math.cos(t),y+45*Math.sin(t));g.stroke()}g.strokeStyle='#fbfaf5';g.lineWidth=4.500;g.beginPath();g.ellipse(x,y,27,45,0,0,7);g.stroke();for(let i=0;i<16;i++){const t=i*.3927;disc(g,x+30*Math.cos(t),y+49*Math.sin(t),3.600,'#d8432f')}disc(g,x,y,5,'#fbfaf5')}
  for(const t of trees)if(hit(t[0],t[1],0,0,26))tree(g,...t);
}
