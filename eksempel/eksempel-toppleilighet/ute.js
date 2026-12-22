// Omgivelsene: eget bygg under og ved siden av leiligheten, takterrassens rekkverk, nabohusene, fjorden med øyer, trær og båter.
import * as THREE from 'three';
import {V,rng} from '../motor/bygg.js';
import {dekke} from '../motor/hus.js';
import {omgivelser} from '../motor/omgivelser.js';
import {UTE} from '../motor/mat.js';
import {T} from '../motor/tex.js';
import {TERRASSE} from './skall.js';
Object.assign(UTE,{u_sandtegl:['#b3a28d','langtegl',1.4],u_dushvit:['#c9c8c1','panel',1.2],u_dusgul:['#b7a37c','panel',1.2],u_dusgra:['#8f938f','panel',1.2],u_skog:['#45552f','mark',60],u_dusrust:['#96604c','panel',1.2],u_duslin:['#d3c6ab','panel',1.2],u_dusblaa:['#8397a3','panel',1.2],u_dussalvie:['#98a48b','panel',1.2],
 u_blokklys:['#cbc6ba','blokkvindu',3.1],u_blokksand:['#c0ab8d','blokkvindu',3.1],u_blokkgra:['#afb1ad','blokkvindu',3.1]});
// ett vindu per 3,1 m i bredde og etasje: blokker langt unna får ikke vinduer av motoren
T.blokkvindu=[128,128,(x,y)=>x>.24&&x<.76&&y>.3&&y<.76?(Math.abs(x-.5)<.02?[.8,.79,.76,.5]:[.24,.29,.34,.4]):[.86,.85,.82,.5]];
export function ute(B,geo){
 const G=geo[0],HAV=G.hav,spes={},R=rng(77);
 for(const b of G.bygg){let A=0;b.p.forEach((p,i)=>{const q=b.p[(i+1)%b.p.length];A+=p[0]*q[1]-q[0]*p[1]});const r=(+b.i*7.31)%1||.3;const naer=Math.hypot(b.p[0][0],b.p[0][1])<130;if(Math.abs(A)/2>300&&!naer)spes[b.i]={t:'flat',v:Math.hypot(b.p[0][0],b.p[0][1])>380?['u_blokklys','u_blokksand','u_blokkgra'][Math.floor(r*3)]:['u_pushvit','u_pusbeige','u_pusgra'][Math.floor(r*3)]};else if(b.h>4)spes[b.i]={v:['u_dushvit','u_duslin','u_dusgul','u_hvit','u_dusblaa','u_dusrust','u_hvit','u_dussalvie','u_duslin','u_dusgra'][Math.floor(r*10)],t:['u_svarttegl','u_rodtegl','u_bruntegl','u_svarttegl','u_rodtegl'][Math.floor(r*37%5)]}}
  // tomta faller også av mot sør og øst: soverommene skal se ned på trekroner og tak, slik terrassen gjør
 if(!G.senket){G.senket=1;for(const t of[G.fin,G.mid])for(let j=0;j<t.nz;j++)for(let i=0;i<t.nx;i++){const x=t.x0+i*t.st-7,z=t.z0+j*t.st-12,d=Math.hypot(x,z),a=Math.atan2(x,z),k=Math.max(0,Math.min(1,a>0?(2.75-a)/.5:(1.3+a)/.45)),w=k*k*(3-2*k)*Math.max(0,Math.min(1,(460-d)/200)),tak=G.moh-10.5-.085*Math.min(d,150)+.13*Math.max(0,d-150),q=j*t.nx+i;if(t.h[q]>tak)t.h[q]+=(tak-t.h[q])*w}}
 const{H,kvad,fasade,eget,hel,kant,hekk,tre,ferdig}=omgivelser(B,geo,{midt:[6,4],spes,utelat:G.bygg.filter(b=>String(b.i)==='374').map(b=>b.i),ledigSone:[-14,-14,24,26],nNaer:420,nMid:1500,nFjern:900});
 // ---- eget bygg ----
 const X0=-.35,X1=13.25,Z0=-10,Z1=13.95,fv={etg:3,vb:1.7,vh:1.75,bryst:.6,avst:3.1,sprosse:'to',omr:'langtegl',karm:'u_karmmork',sokkel:0,gesims:0};
 eget([[X0,Z0],[X1,Z0],[X1,-.36],[X0,-.36]],3.1,'langtegl',{etgH:3,skip:[2],...fv});
 hel([[X0,-.36],[X1,-.36],[X1,Z1],[X0,Z1]],-17,-.09,'langtegl',true,'sedum');
 for(const[a,b]of[[[X1,-.36],[X1,Z1]],[[X1,Z1],[X0,Z1]],[[X0,Z1],[X0,-.36]]])fasade(a,b,-12,12,fv);
 // ---- takterrassen ----
 B.rom='terrasse';B.gruppe='skall';dekke(B,TERRASSE,-.03,'terrassebord',true);B.gruppe='mobel'; // eget romnavn og vanlige grupper: terrassen skal synes i oversikten
 B.boks(3.4,-.10,11.86,7.4,.045,3.5,'bronse',{b:0});B.rom='ute';B.gruppe='ute';kant([[X0+.09,10.16],[X0+.09,13.86],[X1-.09,13.86],[X1-.09,11.97]],-.12,.24,.2,'bronse');B.rom='terrasse';B.gruppe='mobel';
 const rekk=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.5));B.paa((x0+x1)/2,0,(z0+z1)/2,Math.atan2(-(z1-z0),x1-x0),()=>{B.boks(0,1.06,0,L+.05,.03,.055,'bronse',{b:.004,grense:9});B.boks(0,.1,0,L,.05,.05,'bronse',{b:.003,grense:9});for(let k=0;k<=n;k++)B.boks(-L/2+k*L/n,.0,0,.03,1.05,.04,'bronse',{b:.002,grense:9});const g=B.gruppe;B.gruppe='glass';B.geo(new THREE.PlaneGeometry(L-.04,.9),'rekkglass',new THREE.Matrix4().makeTranslation(0,.6,0));B.gruppe=g})};
 rekk(-.22,10.2,-.22,13.6);rekk(-.22,13.6,7.0,13.6);rekk(7.0,13.6,7.0,11.98);B.rom='ute';B.gruppe='ute';
 // ---- fjorden: finere terreng på øyene og landet over vannet ----
 const GR0=[.05,.15,.66,.76,.03,.17],F=G.fjord,h0=(i,j)=>{const v=F.h[Math.max(0,Math.min(F.nz-1,j))*F.nx+Math.max(0,Math.min(F.nx-1,i))];return v<=0?HAV-7:v+HAV},hoyde=(x,z)=>{const u=(x-F.x0)/F.st,v=(z-F.z0)/F.st,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;if(i<0||j<0||i>=F.nx-1||j>=F.nz-1)return-999;return(h0(i,j)*(1-a)+h0(i+1,j)*a)*(1-b)+(h0(i,j+1)*(1-a)+h0(i+1,j+1)*a)*b};
 {const g=[],N=[],T=[];const pt=(i,j)=>[F.x0+i*F.st,h0(i,j),F.z0+j*F.st],nn=(i,j)=>V(h0(i-1,j)-h0(i+1,j),2*F.st,h0(i,j-1)-h0(i,j+1)).normalize();for(let j=0;j<F.nz-1;j++)for(let i=0;i<F.nx-1;i++){const q=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]];if(q.every(a=>h0(...a)<HAV))continue;for(const k of[0,1,2,0,2,3]){const p=pt(...q[k]),m=nn(...q[k]);g.push(...p);N.push(m.x,m.y,m.z);T.push(p[0]/60,p[2]/60)}}B._raa(g,N,T,'u_skog')}
 // hytter og villaer på øyene, fra kartet
 {const inne=G.hus.filter((p,i)=>hoyde(...p)>HAV+1.5&&(Math.hypot(...p)<1900||i%3===0));for(const[x,z]of inne){const y=hoyde(x,z)-1,w=4+R()*3,d=3.4+R()*1.6,h=5+R()*2,m=['u_hvit','u_dushvit','u_hvit','u_dusgul','u_brun','u_dusgra'][Math.floor(R()*6)],t=['u_rodtegl','u_svarttegl','u_bruntegl'][Math.floor(R()*3)],s=R()*.6-.3,c=Math.cos(s),q=Math.sin(s),P=(a,yy,b)=>[x+a*c-b*q,yy,z+a*q+b*c];
  for(const[a0,b0,a1,b1]of[[-w,-d,-w,d],[-w,d,w,d],[w,d,w,-d]]){const Q=[P(a0,y,b0),P(a1,y,b1),P(a1,y+h,b1),P(a0,y+h,b0)];kvad(Q,m)}
  kvad([P(-w-.5,y+h,d+.5),P(w+.5,y+h,d+.5),P(w+.5,y+h+3,0),P(-w-.5,y+h+3,0)],t);kvad([P(w+.5,y+h,-d-.5),P(-w-.5,y+h,-d-.5),P(-w-.5,y+h+3,0),P(w+.5,y+h+3,0)],t)}}
 // seilbåter og en ferge
 const seil=(x,z,s,a)=>B.paa(x,HAV,z,a,()=>{B.kule(0,.3*s,0,s,'u_hvit',{s:[.5,.32,2.1],n:10});for(const[z0,z1,h]of[[-1.5,.25,5.4],[.35,1.9,4.6]])for(const k of[1,-1])B.duk((p,t)=>[k*.02+Math.sin(p*3.1)*.22*s*(1-t),.9*s+t*h*s,((k>0?p:1-p)*(z1-z0)*(1-t)+z0+(z0<0?(z1-z0)*t:0))*s],3,4,'u_hvit')});
 for(const[x,z,s,a]of[[-900,60,1.7,.5],[-1250,380,1.9,.9],[-1500,-60,1.8,.3],[-1050,620,1.6,-.5],[-1900,300,2.2,.7],[-2300,700,2.3,.2],[-2600,-250,2.4,1.1],[-1650,1000,2,.4],[-3000,450,2.6,.8]])seil(x,z,s,a);
 B.paa(-2100,HAV,60,.25,()=>{B.boks(0,0,0,9,4,48,'u_hvit',{b:1,grense:1e9});B.boks(0,4,-2,8,3,34,'u_hvit',{b:.6,grense:1e9});B.boks(0,4.9,-2,8.2,1.1,32,'u_rute',{b:.1,grense:1e9});B.boks(0,7,6,6,2.4,8,'u_hvit',{b:.4,grense:1e9})});
 // ---- hage rundt bygget ----
 hekk([[-9,-13],[-8.4,17]],1.2,1.6);hekk([[-8.4,17],[14,19]],1.2,1.5);
 for(const[t,x,z,h,k]of[['lauv',21.5,-4.2,8.2,.1],['lauv',27,3.2,8.6,.17],['furu',33,-6,13,.4],['lauv',36,9,10.5,.06],['busk',17.2,.6,2.4,.05],['busk',18.5,7.6,2.8,.1],['lauv',26,-13,9.5,.03],['furu',41,2,14,.6],['naer',20.5,20,13,.06],['lauv',13,27,9.5,.12],['lauv',27,24,10,.05]])tre(t,x,z,h,k);const faste=11;
 // trekroner nede i skråningen mot vannet, så utsikten har en forgrunn
 for(let i=0;i<70;i++){const x=-88-R()*125,z=-110+R()*230;tre(R()<.35?'furu':'lauv',x,z,13+R()*5.5,GR0[i%6])}
 const r=ferdig(),GR=[.05,.15,.66,.76,.03,.17];
 // sommergrønt, og ingenting som bryter utsikten: trærne mot fjorden holder seg under siktlinja
 const maks=(x,y,z)=>x<4?(-2.2-.052*Math.hypot(x,z)-6*((x*7.3+z*3.1)%1+1)%1)-y:99;
 r.trar=r.trar.filter((t,i)=>{if(t[0]==='lauv')t[5]=GR[i%6];if(i<faste)return true;const[,x,y,z,h]=t,m=maks(x,y,z);if(h>m){if(m<3.2)return false;t[4]=+m.toFixed(1)}return true});
 r.fjern=r.fjern.filter((t,i)=>{t[4]=i%3?[.52,.53,.58,.59][i%4]:.2+(i%7)*.04;const m=-2.2-.052*Math.hypot(t[0],t[2])-t[1];if(t[0]<0&&t[3]>m){if(m<3)return false;t[3]=+m.toFixed(1)}return true});
 // skog på øyene og landet bortenfor
 for(let i=0,n=0;i<30000&&n<4200;i++){const a=R(),x=-640-Math.pow(a,1.25)*5600,z=-4600+R()*9200,y=hoyde(x,z);if(y<HAV+2.5||Math.hypot(x,z)>6400)continue;const d=Math.hypot(x,z);if(R()<d/9000)continue;n++;r.fjern.push([Math.round(x),+y.toFixed(1),Math.round(z),+(9+R()*7+d*.0022).toFixed(1),+(n%3?[.52,.53,.58,.59][n%4]:.2+(n%7)*.04).toFixed(3)])}
 return r}
