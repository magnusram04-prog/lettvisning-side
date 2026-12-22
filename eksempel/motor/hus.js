// Hus: rom, åpninger, vegger, dekker, glassfelt, dører, gardiner og downlights. Boligen melder inn planen sin med settHus.
import * as THREE from 'three';
import {V,X,Z,inPoly} from './bygg.js';
const PX=p=>p.map(q=>new THREE.Vector2(X(q[0]),-Z(q[1])));
// mørk kappe over veggene, synes bare i oversikten. poly = ytterkanten av leiligheten i planpiksler
export let KANT=null;
export function kappe(B,poly){KANT=poly;const g=B.gruppe;B.gruppe='kapp';const s=new THREE.Shape(PX(poly));for(const id in ROM)s.holes.push(new THREE.Path(PX(ROM[id].p)));B.geo(new THREE.ShapeGeometry(s),'kapp',new THREE.Matrix4().makeRotationX(-Math.PI/2).setPosition(0,TAK-.01,0));B.gruppe=g}
export let TAK=2.4,AAPN=[],ROM={};export const settHus=h=>{TAK=h.TAK;AAPN=h.AAPN;ROM=h.ROM};
export const O=(x0,y0,x1,y1,s,t,o={})=>({x0:X(x0),z0:Z(y0),x1:X(x1),z1:Z(y1),s,t,...o});
const areal=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[i],r=p[(i+1)%p.length];a+=q[0]*r[1]-r[0]*q[1]}return a/2};
export function vegger(B,poly,mat,y0,y1,{ut=false,list,texel=.05,aapn=AAPN,hopp}={}){
  let p=poly.map(q=>[X(q[0]),Z(q[1])]);if((areal(p)>0)!==ut)p=p.slice().reverse();
  // med positivt areal (x høyre, z ned) ligger rommet til høyre for kanten; u snus så normalen peker inn
  for(let i=0;i<p.length;i++){const b=p[i],a=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.02)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;if(hopp&&hopp(a,b))continue;
    const H=[];for(const o of aapn){let s0,s1;
      if(Math.abs(ux)>.99&&a[1]>=o.z0-.01&&a[1]<=o.z1+.01){s0=(ux>0?o.x0-a[0]:a[0]-o.x1);s1=(ux>0?o.x1-a[0]:a[0]-o.x0)}
      else if(Math.abs(uz)>.99&&a[0]>=o.x0-.01&&a[0]<=o.x1+.01){s0=(uz>0?o.z0-a[1]:a[1]-o.z1);s1=(uz>0?o.z1-a[1]:a[1]-o.z0)}else continue;
      const tynn=Math.abs(ux)>.99?o.z1-o.z0<o.x1-o.x0:o.x1-o.x0<o.z1-o.z0;if(!tynn)continue;
      s0=Math.max(0,s0);s1=Math.min(L,s1);if(s1-s0>.05&&o.t>y0&&o.s<y1)H.push([s0,s1,Math.max(y0,o.s),Math.min(y1,o.t)])}
    H.sort((a,b)=>a[0]-b[0]);const bi=[],li=[];let s=0;for(const[h0,h1,a0,a1]of H){if(h0>s+.001){bi.push([s,0,h0,y1-y0]);li.push([s,h0])}if(a0>y0+.005)bi.push([h0,0,h1,a0-y0]);if(a0>.1)li.push([h0,h1]);if(a1<y1-.005)bi.push([h0,a1-y0,h1,y1-y0]);s=Math.max(s,h1)}
    if(s<L-.001){bi.push([s,0,L,y1-y0]);li.push([s,L])}
    if(!bi.length)continue;
    B.flate(V(a[0],y0,a[1]),V(ux*L,0,uz*L),V(0,y1-y0,0),mat,{biter:bi,texel,uvo:[Math.abs(ux)>.5?a[0]*Math.sign(ux):a[1]*Math.sign(uz),y0],gyldig:(u,v)=>bi.some(r=>u>=r[0]-.001&&u<=r[2]+.001&&v>=r[1]-.001&&v<=r[3]+.001)});
    if(list)for(const[l0,l1]of li){const nx=-uz,nz=ux,m=(l0+l1)/2,W=l1-l0;const c=V(a[0]+ux*m+nx*.007,0,a[1]+uz*m+nz*.007);B.paa(c.x,y0,c.z,Math.atan2(-uz,ux),()=>B.boks(0,0,0,W-.002,Array.isArray(list)?list[1]:list==='hvitlakk'?.07:list==='skifer'?.085:.075,.014,Array.isArray(list)?list[0]:list,{b:.002,uten:'y'}))}
  }}
// taklist (stukk) langs alle vegger: trappet profil, g = høyde/dybde i meter
export function taklist(B,poly,h,mat='maling',g=.09){let p=poly.map(q=>[X(q[0]),Z(q[1])]);if(areal(p)<0)p=p.slice().reverse();for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;B.paa((a[0]+b[0])/2,0,(a[1]+b[1])/2,Math.atan2(-(b[1]-a[1]),b[0]-a[0]),()=>{B.duk((s,t)=>{const v=t*Math.PI/2,d=g*(1-Math.cos(v))+.004,y=h-.002-g+g*Math.sin(v)*.98,k=L/2;return[(s-.5)*2*k,y,d]},Math.ceil(L/.4),8,mat,{uvs:[L,g]})})}}
// vannrett polygon. opp=true: normalen peker opp
export function dekke(B,poly,y,mat,opp,{texel=.05,m=false}={}){const p=m?poly:poly.map(q=>[X(q[0]),Z(q[1])]);const x0=Math.min(...p.map(q=>q[0])),x1=Math.max(...p.map(q=>q[0])),z0=Math.min(...p.map(q=>q[1])),z1=Math.max(...p.map(q=>q[1])),w=x1-x0,h=z1-z0;
  // opp: u=+x, v=-z ; ned: u=+x, v=+z
  const q=p.map(a=>new THREE.Vector2(a[0]-x0,opp?z1-a[1]:a[1]-z0));if(THREE.ShapeUtils.area(q)<0)q.reverse();const tri=THREE.ShapeUtils.triangulateShape(q,[]).flat().map(i=>[q[i].x,q[i].y]);const pg=q.map(a=>[a.x,a.y]);
  B.flate(V(x0,y,opp?z1:z0),V(w,0,0),V(0,0,opp?-h:h),mat,{tri,texel,snu:mat==='parkett'||mat==='spile',uvo:[x0,opp?-z1:z0],gyldig:(u,v)=>inPoly(u,v,pg)})}
// glassvegg langs en linje (px). ute=+1 når utsiden er lokal +z. felt = delingspunkter 0..1
export function glass(B,x0,y0,x1,y1,b,t,{felt=[],ute=1,ramme=.05,dyp=.11,tverr={},inn='hvitlakk',utm='furu',glassmat='glass'}={}){
  const ax=X(x0),az=Z(y0),bx=X(x1),bz=Z(y1),L=Math.hypot(bx-ax,bz-az),H=t-b;
  B.paa((ax+bx)/2,b,(az+bz)/2,Math.atan2(-(bz-az),bx-ax),()=>{
    const bit=(x,y,w,h)=>{B.boks(x,y,-ute*dyp*.25,w,h,dyp*.5,inn,{b:.004,grense:9});B.boks(x,y,ute*dyp*.25,w,h,dyp*.5,utm,{b:.004,grense:9})};
    bit(0,0,L,ramme);bit(0,H-ramme,L,ramme);const P=[0,...felt,1].map(f=>-L/2+f*L);
    P.forEach((x,i)=>{const w=i&&i<P.length-1?ramme*1.3:ramme,c=i===0?x+w/2:i===P.length-1?x-w/2:x;bit(c,ramme,w,H-2*ramme)});
    for(const k in tverr)for(const y of tverr[k])bit((P[+k]+P[+k+1])/2,y-b,P[+k+1]-P[+k]-.04,.055);
    const gr=B.gruppe;B.gruppe='glass';for(let i=0;i<P.length-1;i++){const w=P[i+1]-P[i];B.geo(new THREE.PlaneGeometry(w-.03,H-.06),glassmat,new THREE.Matrix4().makeTranslation((P[i]+P[i+1])/2,H/2,0))}B.gruppe=gr})}
// innerdør: hvit fylling i blad, messinghåndtak. Hengsel i (hx,hy) px, bredde w m, vinkel grader
export function dor(B,hx,hy,w,vinkel,{h=2.03,mat='hvitlakk',tykk=.04,vrider=true}={}){B.paa(X(hx),.008,Z(hy),THREE.MathUtils.degToRad(vinkel),()=>{B.boks(w/2,0,0,w,h,tykk,mat,{b:.003});if(vrider)for(const s of[1,-1]){B.syl(w-.06,1.03,s*(tykk/2+.004),.026,.008,'messing',{ax:'z',n:20});B.syl(w-.06,.93,s*(tykk/2+.003),.022,.006,'messing',{ax:'z',n:16});B.ror([[w-.06,1.03,s*(tykk/2)],[w-.06,1.03,s*(tykk/2+.05)],[w-.1,1.03,s*(tykk/2+.055)],[w-.18,1.028,s*(tykk/2+.05)]],.009,'messing',{seg:12})}})}
export function downlight(B,x,y,{E=1.1,h=TAK,ramme='hvitlakk',firk=false}={}){const g=B.gruppe;B.gruppe='tak';const cx=X(x),cz=Z(y);if(firk)B.boks(cx,h-.006,cz,.11,.006,.11,'krom',{b:.001,uten:'Y'});else B.drei(cx,h-.008,cz,[[.034,.008],[.036,.001],[.044,0],[.048,.008]],ramme,{n:20,glatt:false});B.geo(new THREE.CircleGeometry(.034,16),'lys',new THREE.Matrix4().compose(V(cx,h-(firk?.008:.004),cz),new THREE.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI/2),V(1,1,1)));B.gruppe=g;B.lampe(cx,h-.03,cz,E,{vinkel:1})}
export function gardin(B,x0,y0,x1,y1,mat,{b=.015,t=2.33,fold=.105,amp=.035,slep=0,fro=1}={}){const ax=X(x0),az=Z(y0),bx=X(x1),bz=Z(y1),L=Math.hypot(bx-ax,bz-az),nx=-(bz-az)/L,nz=(bx-ax)/L,ut=B.rom;const g=B.gruppe;B.gruppe='mobel';
  B.duk((s,v)=>{const y=b+(t-b)*v,k=.55+.45*(1-v),ph=s*L/fold*6.283+fro,w=Math.sin(ph)*amp*k+Math.sin(ph*.5+fro*2+v*1.2)*amp*.35*(1-v),e=slep*(1-v)**6,d=s*L+Math.cos(ph)*.012*k;return[ax+(bx-ax)*d/L+nx*(w+e),y,az+(bz-az)*d/L+nz*(w+e)]},Math.ceil(L/.014),14,mat,{uvs:[L*1.6,t-b]});B.gruppe=g}

// rommene: vegger, gulv, himling, lister, og smyg i alle åpninger
export function romskall(B){
  B.gruppe='skall';
  for(const id in ROM){const r=ROM[id];B.rom=id;const y0=r.bunn||0,h=r.tak||TAK;
    vegger(B,r.p,r.vegg,y0,h,{list:r.list});
    if(r.gulv)dekke(B,r.p,0,r.gulv,true);
    B.gruppe='tak';if(!r.utenTak)dekke(B,r.p,h-.0015,r.himling||'maling',false,{texel:.06});if(r.taklist)taklist(B,r.p,h,'maling',r.taklist);B.gruppe='skall'}
  // smyg i alle åpninger
  const romVed=o=>{const c=[(o.x0+o.x1)/2,(o.z0+o.z1)/2];for(const id in ROM){const p=ROM[id].p.map(q=>[X(q[0]),Z(q[1])]);for(const[dx,dz]of[[-.3,0],[.3,0],[0,-.3],[0,.3]])if(inPoly(c[0]+dx,c[1]+dz,p))return id}return'stue'};
  for(const o of AAPN){B.rom=romVed(o);const w=o.x1-o.x0,d=o.z1-o.z0,h=o.t-o.s,langsX=w>d;
    if(langsX){B.flate(V(o.x0,o.s,o.z1),V(0,0,-d),V(0,h,0),o.r);B.flate(V(o.x1,o.s,o.z0),V(0,0,d),V(0,h,0),o.r)}
    else{B.flate(V(o.x0,o.s,o.z0),V(w,0,0),V(0,h,0),o.r);B.flate(V(o.x1,o.s,o.z1),V(-w,0,0),V(0,h,0),o.r)}
    B.flate(V(o.x0,o.t,o.z0),V(w,0,0),V(0,0,d),o.r);B.flate(V(o.x0,o.s+.001,o.z1),V(w,0,0),V(0,0,-d),o.g,{snu:!langsX})}
}
