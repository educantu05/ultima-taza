'use strict';
/* ILUSTRACIONES: todo es SVG hecho a mano aquí mismo, plano y de pocas piezas.
   Bolsas de cada origen, íconos de rasgos, granos, la tostaduría, las cartas del barco y los pósters de ciudad. */
const CREAM='#fbf6ea', DUSK='#3a302a';
const svg=(vb,x,c='')=>`<svg viewBox="${vb}" class="${c}" aria-hidden="true">${x}</svg>`;

/* --- un emblema por origen: paisaje o sabor, dentro de un círculo de 60 --- k = color del origen */
const peak=(x,y,w,h,f)=>`<path d="M${x-w} ${y}L${x} ${y-h}L${x+w} ${y}z" fill="${f}"/>`;
const EMB=[
 k=>`<circle cx="30" cy="34" r="13" fill="${k}"/><path d="M0 34h60v26H0z" fill="${CREAM}"/><path d="M0 36h60M6 43h48M13 50h34" stroke="${DUSK}" stroke-width="3" stroke-linecap="round"/>`,           // Cerrado: sol en la sabana
 k=>`<path d="M0 26q15-9 30 0t30 0v34H0z" fill="${k}" opacity=".45"/><path d="M0 36q15-9 30 0t30 0v24H0z" fill="${k}"/><path d="M0 47q15-9 30 0t30 0v13H0z" fill="${DUSK}"/>`,                               // Dak Lak: terrazas
 k=>`<circle cx="42" cy="18" r="6" fill="${DUSK}"/>${peak(20,60,26,36,k)}${peak(42,60,24,25,DUSK)}`,                                                                                                  // Chiapas: sierra
 k=>`<path d="M30 8c17 12 17 32 0 46C13 40 13 20 30 8z" fill="${k}"/><path d="M30 16v38M30 28l8-6M30 38l9-7M30 28l-8-6M30 38l-9-7" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`,  // Coorg: hoja
 k=>`${peak(30,38,24,24,DUSK)}<path d="M0 38h60v22H0z" fill="${k}"/><path d="M12 45h20M26 51h22" stroke="${CREAM}" stroke-width="2.6" stroke-linecap="round"/>`,                                               // Mandheling: volcán y lago
 k=>['30 14','19.6 32','40.400 32','30 50'].map((p,i)=>`<path transform="translate(${p})" d="M0-10.500l9.100 5.250v10.500L0 10.500l-9.100-5.250v-10.500z" fill="${i==1||i==3?DUSK:k}"/>`).join(''),                // Marcala: miel
 k=>`<path d="M6 60L24 22h12l18 38z" fill="${k}"/><path d="M24 22h12l5 10.500-6-3-5 5-5-5-6 3z" fill="${DUSK}"/><circle cx="31" cy="13" r="4" fill="${DUSK}"/><circle cx="38" cy="7" r="2.600" fill="${DUSK}"/>`,  // Nariño: volcán encendido
 k=>`<path d="M8 50h44v-9H8zM14 40h32v-9H14zM20 30h20v-9H20z" fill="${k}"/><path d="M25 50h10V21H25z" fill="${DUSK}"/><path d="M26 20h8v-6h-8z" fill="${k}"/>`,                                                    // Huehuetenango: pirámide
 k=>`<path d="M0 60V40Q15 14 30 34T60 26v34z" fill="${k}"/><path d="M4 49q7-7 14 0t14 0 14 0 14 0" stroke="${CREAM}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="17" cy="17" r="5.500" fill="${DUSK}"/>`, // Coatepec: cerro de la culebra
 k=>`<path d="M0 46h60v14H0z" fill="${k}"/><path d="M28 47V30l-8-7M31 47V31l8-8" stroke="${DUSK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M9 25q21-18 42 0z" fill="${DUSK}"/>`,                  // Mbeya: acacia
 k=>`<circle cx="30" cy="30" r="20" fill="${k}"/><g fill="${CREAM}">${[0,60,120,180,240,300].map(a=>`<path transform="rotate(${a} 30 30)" d="M30 27.500l-6.500-11.500q6.500-4.500 13 0z"/>`).join('')}</g>`,           // Tarrazú: mandarina
 k=>`<g fill="${k}">${[0,72,144,216,288].map(a=>`<ellipse transform="rotate(${a} 30 30)" cx="30" cy="17.500" rx="7" ry="10.500"/>`).join('')}</g><circle cx="30" cy="30" r="5" fill="${DUSK}"/>`,                     // Sidama: jazmín
 k=>`<path d="M0 60L18 32l7 8 8-24 8 15 5-5 14 34z" fill="${k}"/><path d="M33 16l8 15-5 5-4-5-5 4z" fill="${DUSK}"/>`,                                                                                              // Nyeri: monte Kenia
 k=>`<g fill="none" stroke-width="6"><path d="M8 47a22 22 0 0 1 44 0" stroke="${k}"/><path d="M16 47a14 14 0 0 1 28 0" stroke="${DUSK}"/><path d="M24 47a6 6 0 0 1 12 0" stroke="${k}"/></g>`                                                                                  // Boquete: arcoíris
];
const emblem=b=>svg('0 0 60 60',`<clipPath id="ec${b}"><circle cx="30" cy="30" r="30"/></clipPath><g clip-path="url(#ec${b})"><path d="M0 0h60v60H0z" fill="${CREAM}"/>${EMB[b](BEANS[b].k)}</g>`,'emb');
/* bolsa de papel con el borde doblado; el emblema es la etiqueta */
let bagN=0;
const bag=b=>{const k=BEANS[b].k,i='bg'+bagN++;return svg('0 0 100 124',`<path d="M12 20h76l4 92q0 10-10 10H18q-10 0-10-10z" fill="${k}"/><path d="M76 20h12l4 92q0 10-10 10h-9q6-50 3-102z" fill="#000" opacity=".1"/><path d="M15 2h70q4 0 4 4v17H11V6q0-4 4-4z" fill="${k}"/><path d="M15 2h70q4 0 4 4v17H11V6q0-4 4-4z" fill="#000" opacity=".2"/><path d="M11 23h78" stroke="#000" stroke-opacity=".16" stroke-width="2"/><clipPath id="${i}"><circle cx="30" cy="30" r="30"/></clipPath><g transform="translate(20 40)" clip-path="url(#${i})"><path d="M0 0h60v60H0z" fill="${CREAM}"/>${EMB[b](k)}</g>`,'bag')};

/* --- rasgos --- */
const TI={
 plain:'<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.600"/>',
 hardy:'<path d="M12 21C5 16 2.500 12.500 2.500 8.500a5 5 0 0 1 9.500-2.200A5 5 0 0 1 21.500 8.500C21.500 12.500 19 16 12 21z"/>',
 quick:'<path d="M12.500 2c.6 4.200 6 6.300 6 12a6.500 6.500 0 0 1-13 0c0-2.800 1.500-4.600 2.800-6 .3 1.500.9 2.300 1.700 2.800C9.800 7.500 10.500 4.200 12.500 2z"/>',
 lasting:'<path d="M6 2h12v3c0 3-2.500 5-4.300 7 1.800 2 4.300 4 4.300 7v3H6v-3c0-3 2.500-5 4.300-7C8.500 10 6 8 6 5z"/>',
 rich:'<path d="M12 2c3.500 5 6.500 8.300 6.500 12.500a6.500 6.500 0 0 1-13 0C5.500 10.300 8.500 7 12 2z"/>',
 bright:'<circle cx="12" cy="12" r="4.600"/><path d="M12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.600 4.600l2.100 2.100M17.300 17.300l2.100 2.100M4.600 19.400l2.100-2.100M17.300 6.700l2.100-2.100" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>'};
const trait=t=>svg('0 0 24 24',TI[t],'ti');
/* un grano grande: color del tueste con su línea */
const beanI=c=>svg('0 0 30 38',`<g transform="rotate(20 15 19)"><ellipse cx="15" cy="19" rx="11.500" ry="16" fill="${c}"/><path d="M16 4.500c-6 8 4.500 15-1.500 29" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/></g>`,'bean');
const symI=(k,c='none')=>svg('0 0 16 16',['<path d="M8 1l7 7-7 7-7-7z"/>','<circle cx="8" cy="8" r="6.500"/>','<path d="M8 .8l6.300 3.600v7.200L8 15.200 1.700 11.600V4.400z"/>'][k].replace('/>',` fill="${c}"/>`),'sy');

/* --- la tostaduría: techo de sierra, dos tubos de vidrio (verde y tostado), el tambor al centro y tres puertas de carga abajo --- */
const HOUSE=[['M19-47h11v24H19z','#2e2823'],['M-43-13h86v44h-86z','#b8623f'],['M31-13h12v44H31z','rgba(46,40,35,.13)'],['M-47-9v-22q0-3 2.600-1.500L-16-18v-13q0-3 2.600-1.500L15-18v-13q0-3 2.600-1.500L47-17v8z','#2e2823'],['M-47 29h94v9q0 6-6 6h-82q-6 0-6-6z','#2e2823']];
const DOORS=[-28,0,28],DRUM=[0,9],TUBE={x:30,y:-4,w:13,h:28}; // tubos a ±x del centro
const houseG=(roast,g=.7,r=.55)=>HOUSE.map(([d,f])=>`<path d="${d}" fill="${f}"/>`).join('')+DOORS.map(x=>`<rect x="${x-9}" y="33" width="18" height="11" rx="2" fill="${CREAM}"/>`).join('')
 +[[-1,g,'#8fb35f'],[1,r,ROAST[roast]]].map(([s,f,c])=>`<rect x="${s*TUBE.x-TUBE.w/2-2}" y="${TUBE.y-2}" width="${TUBE.w+4}" height="${TUBE.h+4}" rx="${TUBE.w/2+2}" fill="${CREAM}"/><rect x="${s*TUBE.x-TUBE.w/2}" y="${TUBE.y+TUBE.h*(1-f)}" width="${TUBE.w}" height="${TUBE.h*f}" rx="${Math.min(TUBE.w/2,TUBE.h*f/2)}" fill="${c}"/>`).join('')
 +`<circle cx="0" cy="9" r="17" fill="${CREAM}"/><circle cx="0" cy="9" r="12" fill="${ROAST[roast]}"/><path d="M-4 5a6 6 0 0 1 8-1M6 8a6 6 0 0 1-3 6M-2 15a6 6 0 0 1-4-5" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>`;
/* la Blend House: silos a la orilla del río; comparte trazos y colores con la tostaduría */
const MILL=[['M-40-30q0-7 13-7t13 7v64h-26z','#5b7a83'],['M-14-20q0-7 13-7t13 7v54h-26z','#6d8d96'],['M12-6h28v40h-28z','#cf9a50'],['M8-6l18-15 18 15z','#2e2823'],['M-44 34h88v7h-88z','#2e2823'],['M20 12h12v22h-12z','rgba(46,40,35,.75)'],['M-34-14h14M-34 2h14M-34 18h14M-8-4h14M-8 12h14','']];
const millI=()=>svg('-46 -50 92 96',MILL.map(([d,f])=>f?`<path d="${d}" fill="${f}"/>`:`<path d="${d}" stroke="#fff" stroke-opacity=".45" stroke-width="2.600" stroke-linecap="round"/>`).join(''),'house');
/* un blend en chiquito: el frasco con sus capas */
const jarI=B=>{let y=8;return svg('0 0 26 34',`<path d="M7 1h12v4H7z" fill="#2e2823"/>`+B.mix.map(([b,p])=>{const h=p*.24,r=`<rect x="3" y="${y}" width="20" height="${h+.3}" fill="${BEANS[b].k}"/>`;y+=h;return r}).join('')+'<rect x="2.500" y="7.500" width="21" height="25" rx="5" fill="none" stroke="#fbf9f4" stroke-width="3.500"/><rect x="3" y="7.500" width="20" height="25" rx="5" fill="none" stroke="#2e2823" stroke-width="2"/>','jr')};
const houseI=(roast,c='',g,r)=>svg('-48 -49 96 96',houseG(roast,g,r),'house '+c);

/* --- cartas del barco --- */
const vanI=(x,y,c,r=0,s=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-19" y="-10" width="38" height="20" rx="6" fill="${CREAM}"/><rect x="-17" y="-8" width="34" height="16" rx="4.500" fill="${c}"/><rect x="6" y="-6" width="5" height="12" rx="2" fill="${CREAM}"/><rect x="-13" y="-5" width="15" height="10" rx="2" fill="#fff" opacity=".3"/></g>`;
const crate=(x,y,c='#b9834f')=>`<g transform="translate(${x} ${y})"><rect width="24" height="20" rx="3" fill="${c}"/><path d="M0 7h24M0 13h24" stroke="#2e2823" stroke-opacity=".28" stroke-width="1.800"/></g>`;
const road='<path d="M-200 34h540M-200 62h540" stroke="#fbf9f4" stroke-width="17"/>';
const ART={
 van:road+vanI(48,34,'#cf4a38')+vanI(92,62,'#35607f',180),
 route:`<path d="M22 70h40q8 0 8-8V34q0-8 8-8h42" fill="none" stroke="#3f8a63" stroke-width="8" stroke-linecap="round"/><circle cx="70" cy="48" r="9" fill="${CREAM}" stroke="#2e2823" stroke-width="3"/><circle cx="118" cy="26" r="9" fill="${CREAM}" stroke="#2e2823" stroke-width="3"/><rect x="12" y="60" width="20" height="20" rx="5" fill="#2e2823"/>`,
 drum:`<circle cx="50" cy="48" r="29" fill="#2e2823"/><circle cx="50" cy="48" r="21" fill="#8a5530"/><circle cx="101" cy="54" r="23" fill="#2e2823"/><circle cx="101" cy="54" r="16" fill="#cf9a50"/><path d="M39 42a13 13 0 0 1 16-6M62 50a13 13 0 0 1-9 11M92 51a10 10 0 0 1 12-6M110 57a10 10 0 0 1-8 7" stroke="#fff" stroke-opacity=".65" stroke-width="3" fill="none" stroke-linecap="round"/>`,
 cap:crate(30,62)+crate(58,62,'#a06f41')+crate(86,62)+crate(44,40,'#c99a63')+crate(72,40,'#b9834f')+crate(58,18,'#a06f41'),
 speed:road+vanI(88,34,'#d98a2b')+'<path d="M22 27h30M34 34h22M16 41h38" stroke="#2e2823" stroke-width="3.500" stroke-linecap="round"/>',
 cold:`<rect x="38" y="22" width="64" height="56" rx="9" fill="#35607f"/><path d="M38 38h64" stroke="#2e2823" stroke-opacity=".35" stroke-width="3"/><g transform="translate(70 58)" stroke="${CREAM}" stroke-width="3" stroke-linecap="round">${[0,60,120].map(a=>`<path transform="rotate(${a})" d="M0-13v26M-4-9l4 4 4-4M-4 9l4-4 4 4" fill="none"/>`).join('')}</g>`,
 shelf:`<path d="M24 46h92M24 80h92" stroke="#2e2823" stroke-width="5" stroke-linecap="round"/>${crate(32,23)}${crate(60,23,'#c99a63')}${crate(46,57,'#a06f41')}${crate(74,57)}`,
 store:`<rect x="24" y="16" width="92" height="66" rx="9" fill="#b9694c"/><path d="M24 30h92" stroke="#2e2823" stroke-width="5"/>${crate(32,38,'#c99a63')}${crate(60,38)}${crate(88,38,'#a06f41')}<path d="M24 74h92" stroke="#2e2823" stroke-width="5" stroke-linecap="round"/>`,
 home:`<g transform="translate(70 49)">${houseG(3)}</g>`,
 back:`<rect x="26" y="30" width="34" height="34" rx="8" fill="#8a849c"/><path d="M34 40h18M43 40v15" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M68 47h12m-5-6l6 6-6 6" stroke="#2e2823" stroke-width="3.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="106" cy="47" r="17" fill="${CREAM}" stroke="#2e2823" stroke-width="4"/><circle cx="106" cy="47" r="9" fill="#8a5530"/>`,
 sack:`<g stroke="#2e2823" stroke-width="3.500" stroke-linejoin="round"><path d="M22 74q-5-24 10-36h22q15 12 10 36-2 6-8 6H30q-6 0-8-6z" fill="#dcc39b"/><path d="M34 38l-5-10h28l-5 10z" fill="#c9a66f"/><path d="M68 72q-7-36 14-50h32q21 14 14 50-2 8-10 8H78q-8 0-10-8z" fill="#c9a66f"/><path d="M84 22l-6-13h40l-6 13z" fill="#dcc39b"/></g><g transform="translate(98 53) rotate(20)"><ellipse rx="10" ry="14" fill="#6d8f4e"/><path d="M1-12c-6 7 4 13-2 24" stroke="#fff" stroke-opacity=".6" stroke-width="2.600" fill="none" stroke-linecap="round"/></g>`,
 hub:`<g fill="none" stroke="#2e2823" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"><circle cx="44" cy="60" r="17"/><circle cx="98" cy="60" r="17"/><path d="M44 60l16-26h26l12 26M60 34l12 26h-28M72 60l14-26M55 27h11M86 34l-3-11h9"/></g>${crate(20,19)}`};
ART.auto=`<circle cx="70" cy="52" r="33" fill="${CREAM}" stroke="#2e2823" stroke-width="4"/><path d="M47 66a27 27 0 0 1 4-34" stroke="#3f8a63" stroke-width="7" fill="none"/><path d="M59 27a27 27 0 0 1 27 4" stroke="#d98a2b" stroke-width="7" fill="none"/><path d="M92 39a27 27 0 0 1 1 27" stroke="#cf4a38" stroke-width="7" fill="none"/><path d="M70 54L61 36" stroke="#2e2823" stroke-width="5" stroke-linecap="round"/><circle cx="70" cy="54" r="6" fill="#2e2823"/>`;
const cardArt=k=>svg('0 0 140 96',ART[k],'art');

/* --- póster de ciudad: su agua y sus calles reales, reducidas a unos trazos --- */
function poster(id){const c=CITIES[id],P=c.poster,x0=(c.see[0]-7.5)*C,y0=(c.see[1]-7.5)*C;let q=`<path d="M0 0h1500v1500H0z" fill="${P.bg}"/>`;
  const gx=[],gy=[];for(let i=-1;i<17;i++){const a=(Math.ceil(x0/C)+i)*C-x0,b=(Math.ceil(y0/C)+i)*C-y0;gx.push(`M${a} 0V1500`);gy.push(`M0 ${b}H1500`)}
  q+=`<path d="${gx.join('')+gy.join('')}" stroke="${P.street}" stroke-width="17" fill="none"/>`;
  for(const p of c.parks)for(const r of p.r)q+=`<rect x="${r[0]*C-x0+12}" y="${r[1]*C-y0+12}" width="${r[2]*C-24}" height="${r[3]*C-24}" rx="40" fill="${P.park}"/>`;
  const line=w=>{const k=course(w);let d='';for(let i=0;i<k.n;i+=3)d+=(i?'L':'M')+(k.X[i]-x0|0)+' '+(k.Y[i]-y0|0);return d+`L${k.X[k.n-1]-x0|0} ${k.Y[k.n-1]-y0|0}`};
  const L=c.water.map(w=>[line(w),2*w.w*1.12]);for(const[d,w]of L)q+=`<path d="${d}" stroke="${P.bg}" stroke-width="${w+26}" fill="none" stroke-linejoin="round"/>`;for(const[d,w]of L)q+=`<path d="${d}" stroke="${P.water}" stroke-width="${w}" fill="none" stroke-linejoin="round"/>`;
  P.lines.forEach((l,i)=>{const d='M'+l.map(p=>(p[0]*C-x0)+' '+(p[1]*C-y0)).join('L');q+=`<path d="${d}" stroke="#fff" stroke-width="44" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="${P.ink[i]}" stroke-width="28" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`});
  P.lines.forEach(l=>l.forEach((p,j)=>{if(p[2])q+=`<circle cx="${p[0]*C-x0}" cy="${p[1]*C-y0}" r="37" fill="#fff" stroke="#2e2823" stroke-width="13"/><circle cx="${p[0]*C-x0}" cy="${p[1]*C-y0}" r="17" fill="#8a5530"/>`}));
  const h=P.lines[0][0];q+=`<g transform="translate(${h[0]*C-x0} ${h[1]*C-y0-10}) scale(2)">${houseG(3)}</g>`;
  return`<svg viewBox="0 0 1500 1500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${q}</svg>`}
