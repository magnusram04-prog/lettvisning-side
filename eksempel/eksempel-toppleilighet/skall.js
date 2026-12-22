// Skallet til den oppdiktede eksempelboligen: rom, åpninger, hjørnevindu, peisvegg, tak og fasade. Alle mål i meter (1 planenhet = 1 m).
// x = plan høyre (bakover mot åsen), z = plan ned. Stua ligger mot −x (fjorden) og +z (takterrassen).
import * as THREE from 'three';
import {V,skala} from '../motor/bygg.js';
import {O,settHus,romskall,vegger,dekke,glass,dor,kappe} from '../motor/hus.js';
import {MAT} from '../motor/mat.js';
import {T,fbm,stoy,mx,cl,hex} from '../motor/tex.js';
skala(0,0,1);
export const TAK=2.7;
const M=(a,n)=>((a%n)+n)%n,hh=(a,b)=>{const s=Math.sin(a*91.7+b*213.3)*43758.5453;return s-Math.floor(s)};
// ---- overflater ----
// fiskebensparkett: staver 9 x 54 cm i 45 grader, én gjentakelse er 3,055 m
T.fiskeben=[2048,2048,(()=>{const F=['#b48f66','#bc986f','#ac875f','#b8936a','#c09d75','#a98560'].map(hex),n=6,N=24;return(x,y)=>{const a=(x+y)*N,b=(x-y)*N+N,i=Math.floor(a),j=Math.floor(b),k=M(i-j,2*n);let u,v,id;if(k<n){u=k+a-i;v=b-j;id=hh(M(i-k,N)+1,M(j,N)+40)}else{const q=2*n-1-k;u=q+b-j;v=a-i;id=hh(M(i,N)+80,M(j-q,N)+7)}
  const c=F[Math.floor(id*6)],e=Math.min(u,n-u,v,1-v),g=stoy(u*2.2+id*90,v*26+id*50,997,997),h=stoy(u*7+id*31,v*70+id*70,997,997),bue=Math.abs(((v-.5)*(4+3*id)+(u/n-.5)**2*5*(id>.5?1:-1)+g*1.1)%1-.5)*2,l=(.93+.13*id)*(.9+.1*bue+.07*(g-.5)-.05*h);if(e<.016)return[c[0]*.55,c[1]*.5,c[2]*.45,.1];return[c[0]*l,c[1]*l,c[2]*l,.72+.12*bue]}})()];
// mørk skiferaktig stein i store plater, med tynne lyse årer
T.morkstein=[1024,1024,(x,y)=>{const n=fbm(x,y,4,4,6),w=fbm(x,y,3,5,4),a=Math.abs(fbm(x+w*.12,y+n*.1,3,2,5)-.5),v=cl(1-a*70)**2*(.25+.75*stoy(x*5,y*5,5,5)),b=cl(1-Math.abs(n-.47)*60)*.12,k=.165+.10*(n-.5)+.02*(stoy(x*180,y*180,180,180)-.5);return[k*1.0+v*.36+b*.25,k*1.0+v*.34+b*.24,k*.985+v*.30+b*.2,.6]}];
// lys kalkstein på bad: plater 60 x 120, 2 mm fuge
const plater=(nx,ny,fx,fy,off,fuge,f)=>(x,y)=>{const Y=y*ny,j=Math.floor(Y),X=x*nx+(j%2)*off,i=Math.floor(X),u=X-i,v=Y-j;if(u<fx||u>1-fx||v<fy||v>1-fy)return[...fuge,.1];return f(x,y,M(i,nx),M(j,ny),u,v)};
T.kalk=[1024,1024,plater(2,4,.0011,.0021,.5,[.70,.665,.61],(x,y,i,j)=>{const s=fbm(x,y,4,26,4),n=fbm(x,y,7,7,5),l=.965+.05*hh(i+2,j+3),p=stoy(x*160,y*200,160,200)>.9?-.03:0,c=mx([.80,.755,.685],[.885,.85,.79],cl(s*.7+n*.3));return[c[0]*l+p,c[1]*l+p,c[2]*l+p,.8]})];
T.kalkgulv=[1024,1024,plater(2,2,.0013,.0013,0,[.60,.565,.51],(x,y,i,j)=>{const n=fbm(x,y,6,6,5),m=fbm(x,y,18,14,3),l=.96+.05*hh(i+5,j+2);const c=mx([.70,.65,.575],[.82,.775,.70],cl(n*.75+m*.3));return[c[0]*l,c[1]*l,c[2]*l,.8]})];
// stående glaserte fliser 6 x 24: dyp grønn i dusjen, hvite på det lille badet
const stab=(a,b,fuge)=>[768,768,plater(16,4,.022,.0055,0,fuge,(x,y,i,j,u,v)=>{const r=hh(i+1,j*7+3),n=fbm(x,y,9,5,4),k=.82+.3*r*.6+.34*(n-.5),c=mx(a,b,cl(r*.6+n*.5));const e=Math.min(u/.08,(1-u)/.08,v/.03,(1-v)/.03,1);return[c[0]*k*(.86+.14*e),c[1]*k*(.86+.14*e),c[2]*k*(.86+.14*e),.4+.5*e]})];
T.stabgronn=stab([.085,.185,.145],[.17,.30,.235],[.52,.52,.47]);
T.stabhvit=[768,768,plater(16,4,.02,.005,0,[.66,.655,.63],(x,y,i,j,u,v)=>{const r=hh(i+1,j*7+3),n=fbm(x,y,9,5,3),k=.9+.05*r+.06*(n-.5),e=Math.min(u/.08,(1-u)/.08,v/.03,(1-v)/.03,1);return[k*(.94+.06*e),k*.995*(.94+.06*e),k*.975*(.94+.06*e),.4+.5*e]})];
// små sekskanter i svart og hvitt på gulvet i det lille badet
T.sekskant=[768,768,(x,y)=>{const n=12,X=x*n,Y=y*n*8/7,s=[[X,Y,0],[X-.5,Y-.8660*0-1/1,1]];let b=9,B=9,id=0;for(let r=-1;r<3;r++)for(let q=-1;q<3;q++){const j=Math.floor(Y)+r-1,cx=Math.floor(X)+q-1+(M(j,2)?.5:0)+.5,cy=j+.5,d=Math.hypot(X-cx,(Y-cy)*.875);if(d<b){B=b;b=d;id=M(Math.floor(cx),n)+M(j,16)*31+(M(j,4)===1&&M(Math.floor(cx),4)===1?1e4:0)}else if(d<B)B=d}if(B-b<.07)return[.55,.54,.51,.1];const l=.95+.05*hh(id%999,3);return id>9e3?[.12,.125,.125,.8]:[.90*l,.89*l,.865*l,.8]}];
// lang, slank tegl i lyse sandtoner
T.langtegl=[1024,768,(x,y)=>{const ny=16,j=Math.floor(y*ny),X=x*4+hh(j,3)*1,i=Math.floor(X),u=X-i,v=y*ny-j,n=fbm(x,y,16,24,3);if(u<.012||u>.988||v<.1||v>.9)return[.60+.05*n,.57+.05*n,.52+.05*n,.15];const r=hh(M(i,4)+j*5,j),c=mx([.60,.52,.43],[.80,.735,.64],r),l=.86+.28*n;return[c[0]*l,c[1]*l,c[2]*l,.7+.3*n]}];
T.eikplank=[1024,512,(x,y)=>{const v=fbm(x,y,2,14,4),r=y*9+v*3.4,k=Math.abs(M(r,1)-.5)*2,f=stoy(x*9,y*260,9,260),p=stoy(x*40,y*420,40,420),t=cl(.2+.42*k**1.8+.22*f+(p>.78?.12:0));return[...mx([.80,.655,.475],[.625,.475,.315],t),.6-.2*t]}];
T.eikstaa=[512,1024,(x,y)=>T.eikplank[2](y,x)]; // samme eik med stående fiber, til dørkarmene
T.terrassebord=[512,512,(x,y)=>{const n=4,j=Math.floor(y*n),v=y*n-j;if(v<.035||v>.965)return[.07,.06,.05,0];const g=stoy(x*5+hh(j,2)*40,y*190,997,190),q=fbm(x,y,3,9,3),k=(.86+.2*hh(j,5))*(.8+.18*g+.24*(q-.4));return[.62*k,.54*k,.45*k,.8]}];
T.marmorben=[1024,1024,(x,y)=>{const w=fbm(x,y,3,3,5),a=Math.abs(fbm(x+.2*w,y+.15*w,2,3,5)-.5),b=Math.abs(fbm(x-.1*w,y+.3*w,5,4,4)-.47),v=cl(1-a*16)**2*.17+cl(1-b*34)**3*.10,k=.925+.03*(w-.5);return[k-v*.95,k*.99-v,k*.965-v*1.08,.6]}];
// snittfargen til en tekstur, slik at materialet får nøyaktig fargene som er tegnet
export const snitt=n=>{const f=T[n][2],s=[0,0,0],N=72;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=f((i+.37)/N,(j+.61)/N);for(let c=0;c<3;c++)s[c]+=Math.max(0,Math.min(1,q[c]))**2.2}return'#'+s.map(v=>Math.round((v/N/N)**(1/2.2)*255).toString(16).padStart(2,'0')).join('')};
Object.assign(MAT,{
 veggvarm:['#e9e4da',.92,0],veggleire:['#d3c5b3',.92,0],vegglys:['#e6e2d8',.92,0],veggsalvie:['#a9b3a0',.92,0],hallvegg:['#e4ddd0',.92,0],himlingvarm:['#f1eee8',.95,0],listhvit:['#f3efe6',.5,0],dorhvit:['#efe9de',.45,0],
 fiskeben:[snitt('fiskeben'),.36,0,{tex:'fiskeben',m:[3.055,3.055],bump:.35}],morkstein:[snitt('morkstein'),.3,0,{tex:'morkstein',m:[2.4,2.4],bump:.25}],morksteinm:['#2c2c2b',.45,0,{tex:'morkstein',m:[1.4,1.4]}],
 flis_kalk:[snitt('kalk'),.3,0,{tex:'kalk',m:[2.4,2.4],bump:.5}],kalkgulv:[snitt('kalkgulv'),.34,0,{tex:'kalkgulv',m:[1.2,1.2],bump:.5}],stabgronn:[snitt('stabgronn'),.1,0,{tex:'stabgronn',m:[.96,.96],bump:1.1}],flis_stab:[snitt('stabhvit'),.12,0,{tex:'stabhvit',m:[.96,.96],bump:.9}],sekskant:[snitt('sekskant'),.3,0,{tex:'sekskant',m:[.6,.6],bump:.6}],
 langtegl:[snitt('langtegl'),.92,0,{tex:'langtegl',m:[1.6,1.0],bump:2.4}],eikstaa:[snitt('eikplank'),.5,0,{tex:'eikstaa',m:[.8,1.6],bump:.3}],eikplank:[snitt('eikplank'),.5,0,{tex:'eikplank',m:[1.6,.8],bump:.3}],eikmork:['#7d5c3e',.5,0,{tex:'eikplank',m:[1.6,.8],bump:.3}],terrassebord:[snitt('terrassebord'),.8,0,{tex:'terrassebord',m:[1.2,.56],bump:2}],marmorben:[snitt('marmorben'),.16,0,{tex:'marmorben',m:[1.9,1.9]}],
 bronse:['#3b332b',.42,.55],bronsemork:['#2a2724',.5,.3],messingb:['#b9924f',.27,1],messingm:['#a8864b',.42,.95],sotsvart:['#161514',.95,0],dorgronn:['#2f4639',.38,0],takpapp:['#4b4c4d',.95,0],sedum:['#75794f',1,0,{tex:'singel',m:[1.1,1.1],bump:3}]});
// ---- plan ----
const e='eikplank',v='veggvarm';
export const AAPN=[
 // hjørnevinduet: glasset står i ytterlivet, så hjørnet bare er 7 cm bredt
 O(-.36,6.85,-.29,10.1,0,TAK,{r:'bronse',g:e}),O(-.3,10.09,2.6,10.16,0,TAK,{r:'bronse',g:e}),
 O(2.95,9.79,6.75,10.16,0,2.5,{r:v,g:e}),                 // skyvedør mot takterrassen
 O(-.36,2.1,.01,4.75,.44,2.5,{r:v,g:e}),                  // spisestuevinduet
 O(5.3,4.47,6.95,4.61,0,2.4,{r:'eikstaa',g:'fiskeben'}),          // entré–stue
 O(5.55,-.36,6.55,.01,0,2.12,{r:v,g:e}),                  // ytterdør
 O(7.95,3.07,8.75,3.21,0,2.1,{r:'eikstaa',g:e}),O(9.6,3.07,10.45,3.21,0,2.1,{r:'eikstaa',g:e}),O(10.89,3.42,11.03,4.24,0,2.1,{r:'eikstaa',g:e}),O(7.95,4.47,8.8,4.61,0,2.1,{r:'eikstaa',g:e}),
 O(7.95,7.49,8.8,7.63,0,2.1,{r:'eikstaa',g:e}),O(9.75,7.49,10.6,7.63,0,2.1,{r:'eikstaa',g:e}),   // garderobe–soverom, bad–soverom
 O(7.01,10.28,7.38,11.38,0,2.4,{r:v,g:e}),                // soverom–terrasse
 O(8.6,11.59,11.5,11.96,.42,2.4,{r:v,g:e}),O(12.89,.75,13.26,2.45,.8,2.35,{r:v,g:e}),O(12.89,6.0,13.26,7.0,1.3,2.3,{r:'flis_kalk',g:'flis_kalk'}),O(12.89,3.85,13.26,4.65,1.25,2.3,{r:v,g:v}),
];
export const ROM={
 stue:{n:'Stue, spisestue og kjøkken',p:[[0,0],[5,0],[5,4.6],[7.2,4.6],[7.2,9.8],[2.6,9.8],[2.6,10.1],[-.3,10.1],[-.3,6.85],[0,6.85]],gulv:'fiskeben',vegg:v,list:['listhvit',.07],himling:'himlingvarm'},
 hall:{n:'Entré og gang',p:[[5.12,0],[7.25,0],[7.25,3.2],[10.9,3.2],[10.9,4.48],[5.12,4.48]],gulv:'fiskeben',vegg:'hallvegg',list:['listhvit',.07],himling:'himlingvarm'},
 bad2:{n:'Bad 2',p:[[7.37,0],[9.2,0],[9.2,3.08],[7.37,3.08]],gulv:'sekskant',vegg:'flis_stab',himling:'himlingvarm',tak:2.45},
 sov2:{n:'Soverom 2',p:[[9.32,0],[12.9,0],[12.9,3.08],[9.32,3.08]],gulv:'fiskeben',vegg:'vegglys',list:['listhvit',.07],himling:'himlingvarm'},
 vask:{n:'Vaskerom',p:[[11.02,3.2],[12.9,3.2],[12.9,5.3],[11.02,5.3]],gulv:'kalkgulv',vegg:'vegglys',himling:'himlingvarm',tak:2.45},
 gard:{n:'Garderobe',p:[[7.37,4.6],[9.3,4.6],[9.3,7.5],[7.37,7.5]],gulv:'fiskeben',vegg:'veggleire',himling:'himlingvarm'},
 bad1:{n:'Hovedbad',p:[[9.42,4.6],[10.9,4.6],[10.9,5.42],[12.9,5.42],[12.9,7.5],[9.42,7.5]],gulv:'kalkgulv',vegg:'flis_kalk',himling:'himlingvarm',tak:2.45},
 sov1:{n:'Hovedsoverom',p:[[7.37,7.62],[12.9,7.62],[12.9,11.6],[7.37,11.6]],gulv:'fiskeben',vegg:'veggleire',list:['veggleire',.07],himling:'himlingvarm'},
};
export const TERRASSE=[[-.2,10.17],[7.0,10.17],[7.0,13.55],[-.2,13.55]];
export const UT=[[-.35,-.35],[13.25,-.35],[13.25,11.95],[7.02,11.95],[7.02,10.15],[-.35,10.15]];
settHus({TAK,AAPN,ROM});
export function skall(B){
 romskall(B);
 const tak=fn=>{const g=B.gruppe;B.gruppe='tak';fn();B.gruppe=g},bk=(x0,y0,z0,x1,y1,z1,m,o={})=>B.boks((x0+x1)/2,y0,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m,o);
 // vinduer: mørk bronse ute og inne
 const br={inn:'bronse',utm:'bronse'};B.rom='stue';
 glass(B,-.325,6.85,-.325,10.13,0,TAK,{felt:[.5],ute:1,ramme:.045,dyp:.07,...br});glass(B,-.325,10.125,2.6,10.125,0,TAK,{felt:[.5],ute:1,ramme:.045,dyp:.07,...br});
 glass(B,2.95,10.03,6.75,10.03,0,2.5,{felt:[.333,.667],ute:1,ramme:.06,dyp:.12,...br});B.boks(5.4,.95,9.955,.022,.34,.03,'messingm',{b:.004});
 glass(B,-.24,2.1,-.24,4.75,.44,2.5,{felt:[.5],ute:1,ramme:.055,dyp:.1,...br});bk(-.17,.425,2.06,.05,.455,4.79,'eikplank',{b:.004});
 B.rom='sov1';glass(B,7.13,10.28,7.13,11.38,0,2.4,{ute:1,ramme:.07,dyp:.11,...br});B.boks(7.2,.95,11.3,.03,.3,.022,'messingm',{b:.004});glass(B,8.6,11.84,11.5,11.84,.42,2.4,{felt:[.33,.67],ute:1,ramme:.055,dyp:.1,...br});bk(8.56,.405,11.57,11.54,.435,11.78,'eikplank',{b:.004});
 B.rom='sov2';glass(B,13.14,.75,13.14,2.45,.8,2.35,{felt:[.5],ute:-1,ramme:.055,dyp:.1,...br});bk(12.87,.785,.71,13.08,.815,2.49,'listhvit',{b:.004});
 B.rom='bad1';glass(B,13.14,6,13.14,7,1.3,2.3,{ute:-1,ramme:.055,dyp:.1,...br});B.rom='vask';glass(B,13.14,3.85,13.14,4.65,1.25,2.3,{ute:-1,ramme:.055,dyp:.1,...br});
 // karmer i eik rundt innerdøråpningene
 const karm=(x0,z0,x1,z1,h,rom,rom2)=>{const lx=x1-x0>z1-z0,b=.055,t=.012;for(const s of[0,1]){B.rom=s?rom2:rom;if(lx){const z=s?z1:z0,a=s?z:z-t,c=s?z+t:z;bk(x0-b,0,a,x0,h+b,c,'eikplank',{b:.002,grense:9});bk(x1,0,a,x1+b,h+b,c,'eikplank',{b:.002,grense:9});bk(x0,h,a,x1,h+b,c,'eikplank',{b:.002,grense:9})}else{const x=s?x1:x0,a=s?x:x-t,c=s?x+t:x;bk(a,0,z0-b,c,h+b,z0,'eikplank',{b:.002,grense:9});bk(a,0,z1,c,h+b,z1+b,'eikplank',{b:.002,grense:9});bk(a,h,z0,c,h+b,z1,'eikplank',{b:.002,grense:9})}}};
 karm(5.3,4.48,6.95,4.6,2.4,'hall','stue');karm(7.95,3.08,8.75,3.2,2.1,'bad2','hall');karm(9.6,3.08,10.45,3.2,2.1,'sov2','hall');karm(10.9,3.42,11.02,4.24,2.1,'hall','vask');karm(7.95,4.48,8.8,4.6,2.1,'hall','gard');karm(7.95,7.5,8.8,7.62,2.1,'gard','sov1');karm(9.75,7.5,10.6,7.62,2.1,'bad1','sov1');
 // ytterdør i dyp grønn med messing
 B.rom='hall';bk(5.55,0,-.16,5.61,2.12,-.02,'listhvit');bk(6.49,0,-.16,6.55,2.12,-.02,'listhvit');bk(5.61,2.06,-.16,6.49,2.12,-.02,'listhvit');dor(B,5.615,-.085,.87,0,{h:2.045,mat:'dorgronn',tykk:.055,vrider:false});
 B.paa(0,0,-.057,0,()=>{for(const[x0,y0,x1,y1]of[[5.72,.16,6.38,.86],[5.72,1.0,6.38,1.93]]){for(const y of[y0,y1])B.boks((x0+x1)/2,y,.004,x1-x0,.018,.012,'dorgronn',{b:.003,grense:9});for(const x of[x0,x1])B.boks(x,y0,.004,.018,y1-y0+.018,.012,'dorgronn',{b:.003,grense:9})}B.boks(6.43,.93,.004,.045,.24,.008,'messingm',{b:.003});B.ror([[6.43,1.06,.01],[6.43,1.06,.055],[6.40,1.06,.062],[6.30,1.06,.062]],.0095,'messingm',{seg:16});B.syl(6.43,.975,.008,.013,.012,'messingb',{ax:'z',n:18});B.syl(6.05,1.5,.008,.009,.008,'messingb',{ax:'z',n:14})});
 // peisveggen: mørk stein fra gulv til tak, åpent ildsted og en lang steinbenk
 B.rom='stue';B.gruppe='skall';{const z0=5.12,z1=6.72,d=.36,a=.3,b=1.3,y0=.5,y1=1.12,W=z1-z0,s='morkstein';
  // front i to plater med skyggefuge mellom
  B.flate(V(d,0,z1),V(0,0,-W),V(0,TAK,0),s,{biter:[[0,0,a,TAK],[b,0,W,TAK],[a,0,b,y0],[a,y1,b,TAK]],uvo:[.3,.1],gyldig:(u,q)=>!(u>a&&u<b&&q>y0&&q<y1)});
  B.flate(V(0,0,z1),V(d,0,0),V(0,TAK,0),s,{uvo:[1.9,.1]});B.flate(V(d,0,z0),V(-d,0,0),V(0,TAK,0),s,{uvo:[2.1,.1]});for(const y of[1.12+.003,1.95])B.boks(d+.0006,y,(z0+z1)/2,.002,.004,W,'sotsvart',{b:0});
  const F0=z1-b,F1=z1-a,q=.33;for(const[o,u,w]of[[V(d-q,y0,F1),V(0,0,F0-F1),V(0,y1-y0,0)],[V(d-q,y0,F0),V(q,0,0),V(0,y1-y0,0)],[V(d,y0,F1),V(-q,0,0),V(0,y1-y0,0)],[V(d-q,y0,F1),V(q,0,0),V(0,0,F0-F1)],[V(d-q,y1,F0),V(q,0,0),V(0,0,F1-F0)]])B.flate(o,u,w,'sotsvart');
  for(const[y,h]of[[y0,.014],[y1-.014,.014]])B.boks(d+.002,y,(F0+F1)/2,.02,h,F1-F0,'bronsemork',{b:.002});for(const z of[F0+.007,F1-.007])B.boks(d+.002,y0,z,.02,y1-y0,.014,'bronsemork',{b:.002});
  // benken går fra spisestuevinduet til hjørnevinduet
  bk(0.001,.3,4.95,.56,.38,6.83,'morksteinm',{b:.006});bk(.02,.0,5.0,.44,.3,6.78,'sotsvart',{b:0});
  // ved og flammer
  B.paa(d-.17,y0,(F0+F1)/2,PI2,()=>{B.boks(0,.012,0,.62,.012,.2,'bronsemork');for(let i=0;i<4;i++)B.syl(-.05+i*.035,.03+(i>1?.075:0),-.06+(i%2)*.09,.036,.5-.05*i,'vedkubbe',{ax:'x',n:12});// myke tunger: uv.y styrer gjennomsiktigheten i motoren, så den økes også mot sidekantene
   for(let i=0;i<13;i++){const x=-.23+i*.038+.012*Math.sin(i*5),h=(.17+.24*hh(i,4))*(1-(Math.abs(i-6)/8)**2),w=.12+.07*hh(i,9),z=-.075+(i%4)*.035,g=new THREE.PlaneGeometry(1,1,16,14),q=g.attributes.position,u=g.attributes.uv;
    for(let k=0;k<q.count;k++){const a=u.getX(k)*2-1,t=u.getY(k),b=w*(.55+.75*t-1.18*t**2.2);q.setXYZ(k,x+a*Math.max(.004,b)+.03*t*Math.sin(t*4.2+i*1.9),.05+t*h,z+.01*a*a);u.setY(k,1-(1-t)**1.7*(1-a*a)**2.4*.95)}g.computeVertexNormals();B.geo(g,'flammestor')}
   for(let i=0;i<16;i++)B.kule(-.24+i*.032,.03+.012*hh(i,2),-.05+.09*hh(i,7),.012+.008*hh(i,5),i%3?'vedkubbe':'flamme',{s:[1.3,.6,1],n:7})});B.lampe(d+.05,y0+.2,(F0+F1)/2,.28,{farge:[1,.5,.2]})}
 // spilevegg i eik på vestsiden av entréen (østveggen i stua): ekte spiler på mørk filt
 B.flate(V(7.196,.0,4.62),V(0,0,5.16),V(0,TAK,0),'sotsvart',{texel:.12});B.boks(7.177,0,7.2,.012,.076,5.18,'sotsvart',{b:0});for(let i=0;i<108;i++)B.boks(7.183,.004,4.645+i*.0477,.026,TAK-.008,.027,'eikplank',{b:0,uten:'XYy',grense:9});
 // baderomshimlingene er senket; vegg over dem synes bare i oversikten
 for(const id of['bad1','bad2','vask']){B.rom=id;vegger(B,ROM[id].p,'vegglys',ROM[id].tak,TAK,{aapn:[]})}
 // ---- fasade ----
 B.rom='ute';B.gruppe='ute';vegger(B,UT,'langtegl',0,TAK,{ut:true,texel:.12});
 // tak med utheng og eikespiler over terrassedøra
 B.gruppe='uttak';const TK=[[-.75,-.36],[13.6,-.36],[13.6,12.3],[6.7,12.3],[6.7,11.05],[-.75,11.05]];vegger(B,TK,'bronse',TAK+.1,3.12,{ut:true,texel:.2,aapn:[]});dekke(B,TK,TAK+.1,'eikmork',false,{texel:.12});dekke(B,TK,3.1,'sedum',true,{texel:.3});vegger(B,UT,'langtegl',TAK,TAK+.1,{ut:true,texel:.2,aapn:[]});
 for(let z=10.2;z<11.0;z+=.075)B.boks(3,TAK+.07,z,7.4,.03,.045,'eikmork',{b:0,uten:'YxX',grense:9});for(const x of[1.2,3.9,5.8]){B.drei(x,TAK+.055,10.6,[[.03,.012],[.034,0],[.046,0],[.048,.014]],'bronse',{n:18,glatt:false})}
 B.boks(9.6,3.1,3,2.2,.5,1.4,'bronse',{b:.01});
 B.gruppe='skall';kappe(B,UT);
 ROM.terrasse={n:'Takterrasse',p:TERRASSE,tak:6,vegg:'ute'}; // først etter at veggene er bygd: gir terrassen egen eksponering og navn i planen
}
const PI2=Math.PI/2;
