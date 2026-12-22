// Prosedyreteksturer tegnet i nettleseren. f(x,y) i 0..1 -> [r,g,b,høyde] (0..1), sømløse.
import * as THREE from 'three';
const H=new Uint32Array(65536);{let s=7;for(let i=0;i<65536;i++){s=Math.imul(s^s>>>15,2246822519)+i|0;H[i]=(s^s>>>13)>>>0}}
const h2=(x,y)=>H[(x*374+y*6682+x*y*13&65535)]/4294967296;
const mod=(a,n)=>((a%n)+n)%n;
export function stoy(x,y,px,py){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=mod(xi,px),b=mod(xi+1,px),c=mod(yi,py),d=mod(yi+1,py);return(h2(a,c)*(1-u)+h2(b,c)*u)*(1-v)+(h2(a,d)*(1-u)+h2(b,d)*u)*v}
export const fbm=(x,y,px,py,o=4)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*stoy(x*px,y*py,px,py);t+=a;px*=2;py*=2;a*=.5}return s/t};
export const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);export const mx=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];export const cl=(t,a=0,b=1)=>Math.min(b,Math.max(a,t));
export const tre=(m,l,n,{py=1}={})=>(x,y)=>{ // åring langs x
  const v=fbm(x,y,2,5,3),r=y*7+v*5.5,k=Math.abs((r%1)-.5)*2,por=stoy(x*24,y*420,24,420),f=stoy(x*7,y*160,7,160);const t=cl(.25+.45*k**2.2+.25*f+.18*(por>.72?1:0));return[...mx(hex(l),hex(m),t),.6-.25*t-(por>.78?.3:0)]};
export const bord=(farger,rader,kast)=>{const F=farger.map(hex);return(x,y)=>{const ry=y*rader,j=Math.floor(ry),fy=ry-j,off=h2(j,91),xx=mod(x*kast+off*3,kast),i=Math.floor(xx),fx=xx-i,id=h2(i+j*7,j*3+i),c=F[Math.floor(id*F.length)],lys=.94+.12*h2(j+13,i+57);
  // flammet åring: forvrengte ellipser rundt midten av bordet
  const cy=(fy-.5)*2+(h2(i,j+5)-.5)*.9,ax=(fx-.5)*2+(id-.5),v=fbm(x,y,6,24,3)-.5,d=Math.abs(cy)*5+Math.abs(ax)**1.6*(h2(j,i+9)>.45?3.2:.35)+v*3.6,k=Math.abs((d*1.5%1)-.5)*2;const f=stoy(x*30,y*900,30,900),por=stoy(x*90,y*700,90,700);
  const g=.9+.13*k-.1*(1-k)**4-.07*f-(por>.8?.07:0);const ex=.0019*rader,ey=.0011*rader*2,sk=fy<ey||fy>1-ey||fx<.0011*kast*.7;const m=sk?.8:1;return[c[0]*lys*g*m,c[1]*lys*g*m,c[2]*lys*g*m,sk?0:.75+.1*k-(por>.8?.12:0)]}};
export const vev=(l,d,n,st=.5)=>(x,y)=>{const a=Math.floor(x*n),b=Math.floor(y*n),fx=x*n-a,fy=y*n-b,o=(a+b)%2;const h=o?Math.sin(fx*Math.PI):Math.sin(fy*Math.PI),r=h2(o?b:a+300,o?a>>3:b>>3),t=cl((1-h)*.45+r*st);return[...mx(hex(l),hex(d),t),h*.7+r*.3]};
export const garn=(l,d,n)=>(x,y)=>{let b=9,id=0;const X=x*n,Y=y*n,xi=Math.floor(X),yi=Math.floor(Y);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=mod(xi+i,n),c=mod(yi+j,n),px=xi+i+.2+.6*h2(a,c),py=yi+j+.2+.6*h2(c+77,a+31),dx=X-px,dy=Y-py,an=h2(a+5,c+9)*3.14,u=dx*Math.cos(an)+dy*Math.sin(an),v=-dx*Math.sin(an)+dy*Math.cos(an),q=u*u*.6+v*v*2;if(q<b){b=q;id=h2(a+11,c+3)}}const h=cl(1-b*1.6);return[...mx(hex(d),hex(l),h*.75+id*.25),h]};
export const flis=(nx,ny,fuge,fl,fu,{var:va=.06,off=0,kant=.0}={})=>{const L=hex(fl),U=hex(fu);return(x,y)=>{const j=Math.floor(y*ny),X=x*nx+(j%2)*off,i=Math.floor(X),fx=X-i,fy=y*ny-j,ex=fuge*nx,ey=fuge*ny,d=Math.min(fx/ex,(1-fx)/ex,fy/ey,(1-fy)/ey);if(d<1)return[...U,.15];const l=1-va/2+va*h2(mod(i,nx)+3,j+9);return[L[0]*l,L[1]*l,L[2]*l,cl(.6+Math.min(1,(d-1)*.4)*.4)]}};
export const mosaikk=(baand)=>{const g=flis(8,76,.0012*4,'#eeeeec','#b9bab8',{var:.07});const B=hex(baand);return(x,y)=>{const rad=Math.floor(y*76),X=x*8,i=Math.floor(X),fx=X-i,fy=y*76-rad,e=.045;const f=fx<e||fx>1-e||fy<e||fy>1-e;const b=(rad>=8&&rad<=9)||(rad>=65&&rad<=66);if(f)return[.7,.705,.7,.2];const l=.95+.06*h2(i+3,rad+9);return b?[B[0]*l*(.9+.2*h2(i,rad)),B[1]*l*(.9+.2*h2(i,rad)),B[2]*l*(.9+.2*h2(i,rad)),.8]:[.935*l,.935*l,.928*l,.8]}};
export const T={
 parkett:[2048,1024,bord(['#a57d54','#ab835a','#9d754d','#a68058','#ae885f','#a17a51'],8,1.35)],
 tre:[512,256,tre('#8d5d2e','#b98646')],trelys:[512,256,tre('#b07c43','#d5a970')],furu:[512,256,tre('#84502a','#b87c4a')],teak:[512,256,tre('#86603a','#b88f5f')],valnott:[512,256,tre('#2c1510','#5f3826')],mahogni:[512,256,tre('#5b2b17','#965332')],svarttre:[512,256,tre('#1b1a1b','#373637')],graatre:[512,128,tre('#4d453d','#8d8174')],
 skifer:[1024,1024,(()=>{const g=flis(2,4,.0021,'#ffffff','#ffffff',{off:.5});return(x,y)=>{const q=g(x,y),j=Math.floor(y*4),i=Math.floor(x*2+(j%2)*.5);if(q[3]===.15)return[.13,.13,.135,.1];const n=fbm(x,y,6,6,5),k=.19+.075*(n-.5)*2+.03*(h2(mod(i,2)+2,j)-.5),kl=stoy(x*40,y*40+n*6,40,40);return[k*1.0,k*1.01,k*1.06,.55+.35*n+.08*kl]}})()],
 heller:[1024,1024,(()=>{const g=flis(4,8,.0026,'#fff','#fff',{off:.5});return(x,y)=>{const q=g(x,y),j=Math.floor(y*8),i=mod(Math.floor(x*4+(j%2)*.5),4),n=fbm(x,y,5,5,5),gr=stoy(x*220,y*220,220,220);if(q[3]===.15){const m=stoy(x*30,y*30,30,30);return m>.5?[.22,.235,.1,.25]:[.1,.095,.085,.1]}const k=.21+.15*(n-.5)+.06*(gr-.5)+.055*(h2(i+4,j)-.5);return[k*1.06,k*1.02,k*.99,.6+.3*gr+.2*n]}})()],
 travertin:[768,768,(()=>{const g=flis(2,4,.0018,'#fff','#fff',{off:.5});return(x,y)=>{const q=g(x,y),j=Math.floor(y*4),i=mod(Math.floor(x*2+(j%2)*.5),2);if(q[3]===.15)return[.62,.55,.47,.2];const s=fbm(x,y,3,40,4),l=.95+.08*h2(i+2,j+3);const c=mx([.7,.61,.5],[.87,.8,.71],s);return[c[0]*l,c[1]*l,c[2]*l,.8]}})()],
 flis2:[768,768,(x,y)=>{const n=4,a=mod((x+y)*n,n*2),b=mod((x-y)*n,n*2),fa=a%1,fb=b%1,e=.02;if(fa<e||fa>1-e||fb<e||fb>1-e)return[.33,.33,.34,.2];const l=.97+.04*h2(Math.floor(a),Math.floor(b));return[.93*l,.93*l,.92*l,.85]}],
 mosaikk1:[128,1216,mosaikk('#a3a5a6')],mosaikk2:[128,1216,mosaikk('#34486b')],
 tegl:[1024,768,(()=>{const nx=4.0,ny=8,F=['#b98f5b','#a97e4c','#c29a68','#b58450','#9c7244','#bd9660'].map(hex);return(x,y)=>{const j=Math.floor(y*ny),X=x*nx+(j%2)*.5,i=Math.floor(X),fx=X-i,fy=y*ny-j,n=fbm(x,y,14,10,4),ex=.022+.01*(n-.5),ey=.075+.03*(n-.5);if(fx<ex||fx>1-ex||fy<ey||fy>1-ey){const k=.62+.1*n;return[k,k*.94,k*.84,.15+.1*n]}const c=F[Math.floor(h2(mod(i,4)+j*5,j)*6)],l=.82+.36*n;return[c[0]*l,c[1]*l,c[2]*l,.7+.3*n]}})()],
 granitt:[512,512,(x,y)=>{const a=stoy(x*170,y*170,170,170),b=stoy(x*90,y*90,90,90),k=.1+.05*a+(a>.86?.09:0)+(b>.85?.05:0);return[k,k,k*1.03,.5]}],
 marmor:[512,512,(x,y)=>{const n=fbm(x,y,4,4,5),v=Math.abs(n-.5)*14,k=.93-.2*cl(1-v);return[k,k*.985,k*.96,.5]}],
 sink:[512,256,(x,y)=>{const s=x<.006?.3:1,n=fbm(x,y,3,5,4),k=(.47+.1*(n-.5))*(.75+.25*s);return[k,k*1.03,k*1.05,s]}],
 borstet:[256,256,(x,y)=>{const k=.6+.08*stoy(x*200,y*3,200,3)+.03*stoy(x*60,y*6,60,6);return[k,k*.975,k*.93,.5]}],
 singel:[768,768,(()=>{const n=26;return(x,y)=>{let b=9,id=0,b2=9;const X=x*n,Y=y*n,xi=Math.floor(X),yi=Math.floor(Y);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=mod(xi+i,n),c=mod(yi+j,n),dx=X-(xi+i+.15+.7*h2(a,c)),dy=Y-(yi+j+.15+.7*h2(c+50,a+20)),d=Math.hypot(dx,dy);if(d<b){b2=b;b=d;id=h2(a+9,c+4)}else if(d<b2)b2=d}const e=cl((b2-b)*3),k=(.3+.42*id)*(.35+.65*e);return[k*1.02,k*.98,k*.92,e]}})()],
 spile:[512,384,(()=>{const w=tre('#7d4517','#bd7a3c');return(x,y)=>{const n=8,j=Math.floor(y*n),f=y*n-j;if(f<.17)return[.07,.04,.02,0];const q=w(mod(x+h2(j,3),1),y),l=.85+.3*h2(j+2,8);return[q[0]*l,q[1]*l,q[2]*l,.9]}})()],
 teppe:[256,256,garn('#dcd6cc','#aaa398',34)],rye:[512,512,garn('#ffffff','#8d8379',40)],boucle:[256,256,garn('#ffffff','#a89c88',24)],vev:[256,256,vev('#ffffff','#b5b0a8',28)],vevgraa:[256,256,vev('#d8d8d6','#6b6a69',20,.7)],lin:[512,512,vev('#ffffff','#bdb5a8',90,.55)],boms:[256,256,(x,y)=>{const n=fbm(x,y,3,4,4),f=stoy(x*120,y*120,120,120),k=.9+.12*n+.03*f;return[k,k,k,n]}],
 viskose:[512,512,(x,y)=>{const n=fbm(x,y,5,5,5),f=stoy(x*200,y*60,200,60),k=.74+.42*(n-.35)+.05*f;return[k,k,k*1.01,f]}],
 kord:[256,256,(x,y)=>{const a=Math.abs(Math.sin(x*Math.PI*14)),k=.72+.3*a**.6;return[k,k,k,a]}],floyel:[256,256,(x,y)=>{const n=fbm(x,y,4,4,4),k=.75+.45*(n-.2);return[k,k,k,n]}],
 pleddstripe:[256,256,(x,y)=>{const s=Math.abs(y-.5)<.035,n=vev('#ffffff','#b5b0a8',40,.6)(x,y);return s?[.86,.82,.76,1]:[.48*n[0],.4*n[1],.36*n[2],n[3]*.8]}],
 putestripe:[128,128,(x,y)=>{const s=x<.22;return s?[.62,.54,.42,.5]:[.9,.87,.81,.6]}],
 stein2:[512,512,(x,y)=>{const n=fbm(x,y,6,6,5),g=stoy(x*70,y*70,70,70),k=.8+.3*(n-.3)+.08*(g-.5);return[k,k,k,n*.7+g*.3]}],
 dekor:[512,512,(()=>{const B=[];for(let i=0;i<8;i++){const x=(i+.5)/8,o=i%2?1:-1;for(const[y0,k]of[[.25,1],[.75,-1]]){B.push([x,y0+o*k*.055,.030,.011,o*k*.9],[x+.035,y0+o*k*.075,.022,.009,-o*k*.7],[x-.04,y0-o*k*.05,.026,.010,o*k*2.2]);B.push([x+.01,y0+o*k*.10,.013,.013,0])}}return(x,y)=>{let p=false;for(const y0 of[.25,.75])if(Math.abs(y-y0-.022*Math.sin(x*8*Math.PI))<.0045)p=true;if(!p)for(const[a,b,l,w,r]of B){let dx=x-a;if(dx>.5)dx-=1;if(dx<-.5)dx+=1;const dy=y-b,u=dx*Math.cos(r)+dy*Math.sin(r),v=-dx*Math.sin(r)+dy*Math.cos(r);if((u/l)**2+(v/w)**2<1){p=true;break}}return p?[.22,.31,.5,.5]:[.945,.95,.955,.5]}})()],
 maleri_beige:[256,512,(x,y)=>{const n=fbm(x,y,3,3,5),b=(x>.18&&x<.8&&y>.2&&y<.72)?.9:1;return[.84*b*(.9+.2*n),.77*b*(.9+.2*n),.64*b*(.9+.2*n),n]}],
 magasin:[256,256,(x,y)=>y>.45?mx([.35,.22,.13],[.85,.75,.62],stoy(x*5,y*7,5,7)).concat(.5):(mod(y*30,1)<.45&&x>.1&&x<.9?[.55,.54,.52,.5]:[.93,.92,.89,.5])],
 gress:[512,512,(x,y)=>{const n=fbm(x,y,5,5,4),f=stoy(x*150,y*150,150,150),g=stoy(x*60,y*60,60,60),k=.62+.4*n+.25*(f-.5)+.14*(g-.5),b=stoy(x*45,y*45,45,45)>.93&&f>.45;return b?[.62,.42,.14,1]:[.36*k,.43*k,.16*k,f]}],
 mark:[512,512,(x,y)=>{const n=fbm(x,y,6,6,6),k=.6+.75*n;return[.38*k,.41*k,.17*k,n]}],
 hekk:[512,512,(x,y)=>{const n=stoy(x*42,y*42,42,42),m=stoy(x*95,y*95,95,95),b=fbm(x,y,6,6,3),k=.18+.75*n*m+.3*b;return[.5*k,.62*k,.2*k,n*m]}],
 asfalt:[256,256,(x,y)=>{const n=stoy(x*120,y*120,120,120),b=fbm(x,y,4,4,3),k=.46+.13*(n-.5)+.12*(b-.5);return[k,k,k*1.02,n]}],
 panel:[256,256,(()=>{return(x,y)=>{const n=8,j=Math.floor(y*n),f=y*n-j,s=f<.09?.55:f>.93?.8:1,k=s*(.93+.07*h2(j,5))*(.97+.05*stoy(x*8,y*90,8,90));return[k,k,k,f]}})()],
 puss:[256,256,(x,y)=>{const n=fbm(x,y,3,3,5),k=.9+.14*(n-.5)+.03*(stoy(x*90,y*90,90,90)-.5);return[k,k,k,.5]}],
 teglvegg:[512,512,(x,y)=>{const j=Math.floor(y*14),X=x*4+(j%2)*.5,i=Math.floor(X),fx=X-i,fy=y*14-j;if(fx<.035||fx>.965||fy<.1||fy>.9)return[1.05,1.02,.96,.1];const k=.8+.36*h2(mod(i,4)+3,j+9);return[k,k*(.96+.06*h2(j,i+5)),k*.96,.8]}],
 takstein:[512,512,(()=>{const nx=8,ny=6;return(x,y)=>{const j=Math.floor(y*ny),fy=y*ny-j,X=x*nx,i=Math.floor(X),fx=X-i,b=Math.sin(fx*Math.PI)**.6,k=(.55+.45*b)*(fy<.12?.5:.8+.2*fy)*(.86+.28*h2(i+3,j+7));return[k,k,k,b*(1-fy*.4)]}})()],
 falset:[256,64,(x,y)=>{const f=x*2%1,k=f<.05?1.25:f<.1?.5:.86+.06*stoy(x*6,y*3,6,3);return[k*.75,k*.75,k*.76,f<.05?1:0]}],
};
const LAGER={};
export function tegnTex(navn){const[w,h,f]=T[navn],a=new Uint8ClampedArray(w*h*4),b=new Uint8ClampedArray(w*h*4);let i=0,s=[0,0,0];for(let y=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const q=f((x+.5)/w,1-(y+.5)/h);a[i]=q[0]*255;a[i+1]=q[1]*255;a[i+2]=q[2]*255;a[i+3]=255;b[i]=b[i+1]=b[i+2]=q[3]*255;b[i+3]=255;for(let c=0;c<3;c++)s[c]+=(a[i+c]/255)**2.2}return{w,h,a,b,snitt:s.map(v=>v/(w*h))}}
// FERDIG: teksturer pakk.mjs har tegnet på forhånd {navn:{w,h,snitt,bilde}}, farge øverst og høyde nederst i bildet. Uten pakke tegnes de her.
export const FERDIG={};
export function lagTex(navn){const k=navn;if(LAGER[k])return LAGER[k];const F=FERDIG[navn],{w,h,a,b,snitt}=F||tegnTex(navn);
  const t=(d,cs)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');F?g.drawImage(F.bilde,0,cs?0:-h):g.putImageData(new ImageData(d,w,h),0,0);const q=new THREE.CanvasTexture(c);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.anisotropy=8;if(cs)q.colorSpace=THREE.SRGBColorSpace;return q};
  return LAGER[k]={map:t(a,1),bump:t(b),snitt}}
