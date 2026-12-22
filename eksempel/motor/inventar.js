// Inventar som går igjen i mange boliger. Lokalt: front mot +z, bunn i y=0. Bruk: const{P,bilde,...}=inventar(B,R)
import * as THREE from 'three';
import {V,X,Z} from './bygg.js';
import {TAK} from './hus.js';
const PI=Math.PI,M4=THREE.Matrix4;
export const rot=(x,y,z,rx=0,ry=0,rz=0)=>new M4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(1,1,1));
export function inventar(B,R){
const P=(px,py,ry,fn,k)=>{if(k)B.paa(X(px),0,Z(py),ry,()=>B.hinder(0,0,...k));B.paa(X(px),0,Z(py),ry,fn)};
const bilde=(w,h,motiv,ramme,{pp=.0,rb=.018,d=.022}={})=>{B.boks(0,h/2-rb,d/2,w,rb,d,ramme,{b:.002,grense:9});B.boks(0,-h/2,d/2,w,rb,d,ramme,{b:.002,grense:9});for(const s of[-1,1])B.boks(s*(w/2-rb/2),-h/2+rb,d/2,rb,h-2*rb,d,ramme,{b:.002,grense:9});
  if(pp){B.geo(new THREE.PlaneGeometry(w-2*rb,h-2*rb,8,8),'papir',rot(0,0,.008));}const g=new THREE.PlaneGeometry(w-2*rb-2*pp,h-2*rb-2*pp,10,10);B.geo(g,motiv,rot(0,0,.0095))};
const vegg=(px,py,y,ry,fn)=>B.paa(X(px),y,Z(py),ry,fn);
const stikk=(px,py,ry,y=.3,n=2)=>vegg(px,py,y,ry,()=>{B.boks(0,0,.005,.082,.08*n,.01,'plast',{b:.003});for(let i=0;i<n;i++)B.syl(0,.04+i*.08,.0105,.02,.001,'rist',{ax:'z',n:16}),[-1,1].map(s=>B.syl(s*.0095,.04+i*.08,.0112,.0025,.001,'skygge',{ax:'z',n:8}))});
const bryter=(px,py,ry,y=1.0)=>vegg(px,py,y,ry,()=>{B.boks(0,0,.005,.082,.082,.01,'plast',{b:.003});B.boks(0,.014,.011,.052,.054,.006,'plast',{b:.002})});
const lys=(x,y,z,h=.2,r=.011)=>{B.syl(x,y,z,r,h,'stearin',{n:12});B.syl(x,y+h,z,.0012,.012,'skygge',{n:6});B.kule(x,y+h+.022,z,.006,'flamme',{s:[1,2.2,1],n:8})};
const bok=(x,y,z,w,h,d,m,ry=0)=>B.paa(x,y,z,ry,()=>{B.boks(0,.002,0,w-.006,h-.004,d-.004,'papir',{b:0});B.boks(0,0,0,w,.003,d,m,{b:0});B.boks(0,h-.003,0,w,.003,d,m,{b:0});B.boks(-w/2+.001,0,0,.003,h,d,m,{b:0})});
const flaske=(x,y,z,r,h,m,t='svartmatt')=>{B.drei(x,y,z,[[.001,0],[r,.002],[r,h*.6],[r*.85,h*.7],[r*.35,h*.78],[r*.35,h*.86]],m,{n:18,glatt:false});B.syl(x,y+h*.86,z,r*.4,h*.14,t,{n:14})};
const panelovn=(px,py,ry,w,y=.12)=>vegg(px,py,y,ry,()=>{B.boks(0,0,.05,w,.34,.05,'hvitlakk',{b:.008});for(let i=0;i<Math.floor(w/.035)-1;i++)B.boks(-w/2+.03+i*.035,.341,.05,.018,.002,.03,'skygge',{b:0});B.boks(-w*.3,.05,.012,.05,.2,.025,'hvitlakk',{b:0});B.boks(w*.3,.05,.012,.05,.2,.025,'hvitlakk',{b:0})});
const ventil=(px,py,ry,y=2.02)=>vegg(px,py,y,ry,()=>B.boks(0,0,.04,.17,.17,.08,'hvitlakk',{b:.012}));
const varsler=(px,py)=>{const g=B.gruppe;B.gruppe='tak';B.drei(X(px),TAK-.045,Z(py),[[.001,.0],[.03,.002],[.045,.02],[.05,.045]],'hvitlakk',{n:20});B.gruppe=g};
const spotklynge=(px,py)=>{const g=B.gruppe;B.gruppe='tak';B.syl(X(px),TAK-.02,Z(py),.045,.02,'krom',{n:20});for(const a of[0,2.1,4.2])B.syl(X(px)+Math.cos(a)*.04,TAK-.075,Z(py)+Math.sin(a)*.04,.022,.055,'krom',{n:14});B.gruppe=g;B.lampe(X(px),TAK-.08,Z(py),.8,{vinkel:1})};
const blad=(p,d,len,w,m,krum=.35,n=5)=>{const o=V(...p),D=V(...d).normalize(),S=D.clone().cross(V(0,1,0)).normalize();if(S.lengthSq()<.1)S.set(1,0,0);const N=S.clone().cross(D);
  B.duk((s,t)=>{const k=Math.sin(PI*Math.min(1,t*.96+.03))**.8*w*(s-.5),q=o.clone().addScaledVector(D,len*t).addScaledVector(S,k).addScaledVector(N,-krum*len*t*t+Math.abs(s-.5)*w*.35);return[q.x,q.y,q.z]},2,n,m)};
const allium=(x,y,z,r,m='allium')=>{B.kule(x,y,z,r*.55,m,{n:10});const g=new THREE.TetrahedronGeometry(r*.11);const pts=[];const n=170;for(let i=0;i<n;i++){const t=Math.acos(1-2*(i+.5)/n),f=i*2.39996,k=r*(.86+R()*.18),d=[Math.sin(t)*Math.cos(f),Math.cos(t),Math.sin(t)*Math.sin(f)];B.geo(g,m,rot(x+d[0]*k,y+d[1]*k,z+d[2]*k,R()*3,R()*3,0))}};
const hortensia=(x,y,z,r,m)=>{B.kule(x,y,z,r*.7,m,{n:10,s:[1,.8,1]});const g=new THREE.CircleGeometry(r*.2,4);for(let i=0;i<150;i++){const t=Math.acos(1-1.6*(i+.5)/150),f=i*2.39996,k=r*(.85+R()*.25);B.geo(g,m,rot(x+Math.sin(t)*Math.cos(f)*k,y+Math.cos(t)*k*.8,z+Math.sin(t)*Math.sin(f)*k,-PI/2+t*Math.sin(f)*.9+R()*.6,t*Math.cos(f)*.9,R()*3))}};
const skap=(x,y,z,w,h,d,m)=>B.boks(x,y,z,w,h,d,m,{b:.002});
const front=(x,y,z,w,h,m='kjfront',{hank='v',hx=0,hy=0,hl=.16,t=.02}={})=>{B.boks(x,y,z+t/2,w-.004,h-.004,t,m,{b:.0025,grense:.05});if(hank){const g=.035,Z0=z+t;if(hank==='v'){B.boks(x+hx,y+hy,Z0+g,.012,hl,.012,'staal',{b:.002});for(const s of[.012,hl-.024])B.boks(x+hx,y+hy+s,Z0+g/2,.01,.012,g,'staal',{b:0})}else if(hank==='h'){B.boks(x+hx,y+hy,Z0+g,hl,.014,.012,'staal',{b:.002});for(const s of[-hl/2+.012,hl/2-.012])B.boks(x+hx+s,y+hy,Z0+g/2,.012,.012,g,'staal',{b:0})}else if(hank==='k')B.drei(x+hx,y+hy,Z0,[[0,0],[.004,0],[.004,.012],[.012,.018],[.012,.024],[0,.028]].map(q=>[q[0],q[1]]),'krom',{n:12,glatt:false})}};
const knott=(x,y,z,m='messing',r=.013)=>{B.syl(x,y,z+.008,r*.45,.016,m,{ax:'z',n:10});B.kule(x,y,z+.02,r,m,{n:12,s:[1,1,.75]})};
const teppe=(px0,py0,px1,py1,mat,h=.012,frynser)=>{const x0=X(px0),x1=X(px1),z0=Z(py0),z1=Z(py1);B.boks((x0+x1)/2,0,(z0+z1)/2,x1-x0,h,z1-z0,mat,{b:h*.4,uten:'y',snu:'nei'});if(frynser){const lx=x1-x0>z1-z0;for(let i=0;i<(lx?z1-z0:x1-x0)/.022;i++)for(const s of[0,1]){const a=lx?[s?x1:x0,z0+i*.022+.01]:[x0+i*.022+.01,s?z1:z0],o=(s?1:-1)*(.05+R()*.02),j=(R()-.5)*.02;B.ror([[a[0],.006,a[1]],[a[0]+(lx?o:j),.003,a[1]+(lx?j:o)]],.004,mat,{n:4,rett:true})}}};

const torker=(px,py,ry,h,w,y=.5)=>vegg(px,py,y,ry,()=>{for(const s of[-1,1]){B.syl(s*w/2,0,.07,.018,h,'krom',{n:16});B.syl(s*w/2,.08,.035,.008,.07,'krom',{ax:'z',n:8});B.syl(s*w/2,h-.08,.035,.008,.07,'krom',{ax:'z',n:8})}for(let i=0;i<17;i++)if(i%6!==5)B.syl(0,.05+i*(h-.1)/16,.075,.009,w,'krom',{ax:'x',n:10})});
const wc=(vegghengt)=>{const m='porselen';if(vegghengt){B.drei(0,.12,.28,[[.001,0],[.09,.01],[.13,.1],[.17,.2],[.18,.27],[.001,.28]],m,{n:36,sk:[1,1.42]});B.boks(0,.16,.07,.3,.23,.14,m,{b:.05,grense:9})}else{B.drei(0,0,.3,[[.001,0],[.12,.001],[.11,.08],[.1,.18],[.16,.3],[.18,.38],[.001,.39]],m,{n:36,sk:[1,1.38]});B.boks(0,.38,.09,.37,.36,.17,m,{b:.03});B.syl(0,.74,.09,.022,.012,'krom',{n:18})}
 B.drei(0,.395,.29,[[.001,.03],[.15,.028],[.18,.014],[.182,0]],'hvitplast',{n:40,sk:[1,1.4]})};
return{P,bilde,vegg,stikk,bryter,lys,bok,flaske,panelovn,ventil,varsler,spotklynge,blad,allium,hortensia,skap,front,knott,teppe,torker,wc}}
