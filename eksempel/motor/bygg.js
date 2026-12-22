// Byggemotor: samler all geometri per rom og materiale. Store flater får plass i et lyskart, små får lys per punkt.
import * as THREE from 'three';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// planpiksler -> meter. skala(ox,oz,s): pikselen (ox,oz) er 0,0 og s piksler er 1 meter
let sx=0,sz=0,sk=1;export const skala=(ox,oz,s)=>{sx=ox;sz=oz;sk=s};
export const X=p=>(p-sx)/sk, Z=p=>(p-sz)/sk, pX=m=>m*sk+sx, pZ=m=>m*sk+sz;
export const inPoly=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

export class Bygg{
  constructor(){this.lm=new Map();this.vx=new Map();this.charts=[];this.lamper=[];this.m=new THREE.Matrix4();this.stakk=[];this.rom='stue';this.gruppe='mobel';this.kol=[]}
  // plassering: alt som bygges i fn flyttes til (x,y,z) og dreies ry
  paa(x,y,z,ry,fn){this.stakk.push(this.m.clone());this.m.multiply(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromAxisAngle(V(0,1,0),ry||0),V(1,1,1)));fn();this.m=this.stakk.pop()}
  vri(e,fn){this.stakk.push(this.m.clone());this.m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...e)));fn();this.m=this.stakk.pop()}
  _k(map,mat){const k=this.rom+'|'+mat+'|'+this.gruppe;let a=map.get(k);if(!a)map.set(k,a={rom:this.rom,mat,gruppe:this.gruppe,pos:[],nor:[],uv:[],lm:[]});return a}
  // geometri med lys per punkt
  geo(g,mat,mx){if(g.index)g=g.toNonIndexed();const M=mx?this.m.clone().multiply(mx):this.m,a=this._k(this.vx,mat),N=new THREE.Matrix3().getNormalMatrix(M),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,v=V(0,0,0);
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);a.pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(N).normalize();a.nor.push(v.x,v.y,v.z);u?a.uv.push(u.getX(i),u.getY(i)):a.uv.push(0,0)}return this}
  // plan flate med lyskart. o = hjørne, u og v = kanter (normal = u x v). biter = rektangler [u0,v0,u1,v1] i meter, tri = trekantliste [[u,v]..], gyldig = (u,v)=>bool
  flate(o,u,v,mat,{biter,tri,gyldig,texel=.05,uvo=[0,0],snu}={}){
    o=o.clone().applyMatrix4(this.m);u=u.clone().transformDirection(this.m).multiplyScalar(u.length());v=v.clone().transformDirection(this.m).multiplyScalar(v.length());
    const w=u.length(),h=v.length(),U=u.clone().divideScalar(w),W=v.clone().divideScalar(h),n=U.clone().cross(W);
    const c={o:o.toArray(),u:U.toArray(),v:W.toArray(),n:n.toArray(),w,h,pw:Math.max(2,Math.round(w/texel)+1),ph:Math.max(2,Math.round(h/texel)+1),gyldig,mat,rom:this.rom};this.charts.push(c);
    const a=this._k(this.lm,mat),pt=(s,t)=>{const p=o.clone().addScaledVector(U,s).addScaledVector(W,t);a.pos.push(p.x,p.y,p.z);a.nor.push(n.x,n.y,n.z);const uv=snu?[t+uvo[1],s+uvo[0]]:[s+uvo[0],t+uvo[1]];a.uv.push(uv[0],uv[1]);a.lm.push(this.charts.length-1,s/w,t/h)};
    if(tri)for(const p of tri)pt(p[0],p[1]);
    else for(const[a0,b0,a1,b1]of biter||[[0,0,w,h]]){pt(a0,b0);pt(a1,b0);pt(a1,b1);pt(a0,b0);pt(a1,b1);pt(a0,b1)}
    return this}
  // eske med avfasede kanter. Senter i x/z, bunn i y. Store sider får lyskart.
  boks(x,y,z,w,h,d,mat,{b=.003,uten='',snu,texel=.045,grense=.1}={}){
    b=Math.min(b,w/4,h/4,d/4);const x0=x-w/2,x1=x+w/2,y0=y,y1=y+h,z0=z-d/2,z1=z+d/2;
    const S=[['X',V(x1,y0+b,z1-b),V(0,0,-(d-2*b)),V(0,h-2*b,0)],['x',V(x0,y0+b,z0+b),V(0,0,d-2*b),V(0,h-2*b,0)],['Y',V(x0+b,y1,z1-b),V(w-2*b,0,0),V(0,0,-(d-2*b))],['y',V(x0+b,y0,z0+b),V(w-2*b,0,0),V(0,0,d-2*b)],['Z',V(x0+b,y0+b,z1),V(w-2*b,0,0),V(0,h-2*b,0)],['z',V(x1-b,y0+b,z0),V(-(w-2*b),0,0),V(0,h-2*b,0)]];
    for(const[k,o,u,v]of S){if(uten.includes(k))continue;const a=u.length(),c=v.length();
      const sn=snu?(a>c)===(snu==='opp'):a<c&&a>.02; // trefiber langs lengste side
      if(a*c>grense&&Math.min(a,c)>.12)this.flate(o,u,v,mat,{texel,uvo:[x+z,y],snu:sn});
      else{const n=u.clone().cross(v).normalize(),q=[o,o.clone().add(u),o.clone().add(u).add(v),o.clone().add(v)],L=Math.max(a,c),k=Math.min(12,Math.ceil(L/.25)),g=[],N=[],T=[];
        for(let i=0;i<k;i++){const f0=i/k,f1=(i+1)/k,A=a>=c?[q[0].clone().lerp(q[1],f0),q[0].clone().lerp(q[1],f1),q[3].clone().lerp(q[2],f1),q[3].clone().lerp(q[2],f0)]:[q[0].clone().lerp(q[3],f0),q[1].clone().lerp(q[2],f0),q[1].clone().lerp(q[2],f1),q[0].clone().lerp(q[3],f1)];
          const t=a>=c?[[f0*a,0],[f1*a,0],[f1*a,c],[f0*a,c]]:[[f0*c,0],[f0*c,a],[f1*c,a],[f1*c,0]];
          for(const j of[0,1,2,0,2,3]){g.push(...A[j].toArray());N.push(n.x,n.y,n.z);T.push(t[j][0]+x+y,t[j][1]+z)}}
        this._raa(g,N,T,mat)}}
    if(b>.0005){const E=[];const c=(sx,sy,sz)=>[x+sx*w/2,y+h/2+sy*h/2,z+sz*d/2];
      const kant=(ax,s,t)=>{const o=[0,1,2].filter(i=>i!==ax),dim=[w,h,d],n1=[0,0,0],n2=[0,0,0];n1[o[0]]=s;n2[o[1]]=t;const P=(end,av)=>{const sg=[0,0,0];sg[ax]=end;sg[o[0]]=s;sg[o[1]]=t;const p=c(...sg);p[ax]-=end*b;p[o[av?0:1]]-=(av?s:t)*b;return p};
        const a=P(-1,0),e=P(1,0),f=P(1,1),g=P(-1,1);const cr=V(...e).sub(V(...a)).cross(V(...f).sub(V(...a))).dot(V(n1[0]+n2[0],n1[1]+n2[1],n1[2]+n2[2]))>0;const Q=cr?[[a,n1],[e,n1],[f,n2],[a,n1],[f,n2],[g,n2]]:[[a,n1],[f,n2],[e,n1],[a,n1],[g,n2],[f,n2]];const G=[],N=[],T=[];for(const[p,n]of Q){G.push(...p);N.push(...n);T.push(p[0]+p[1],p[2])}this._raa(G,N,T,mat)};
      if(uten.length<3)for(const ax of[0,1,2])for(const s of[-1,1])for(const t of[-1,1])kant(ax,s,t);
      if(uten.length<3&&b>=.002){const G=[],N=[],T=[];for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1]){const p=c(sx,sy,sz),q=[0,1,2].map(i=>p.map((v,j)=>j===i?v:v-[sx,sy,sz][j]*b));if(sx*sy*sz<0)q.reverse();for(const e of q){G.push(...e);N.push(sx*.577,sy*.577,sz*.577);T.push(e[0]+e[1],e[2])}}this._raa(G,N,T,mat)}}
    return this}
  _raa(g,N,T,mat){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(g,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));return this.geo(G,mat)}
  // myk pute/polstring: superellipsoide-eske med kantradius r, buler ut med 'fyll'
  pute(x,y,z,w,h,d,mat,{r=.06,n=8,fyll=0,rx=0,ry=0,rz=0,knip=0}={}){
    const g=new THREE.BoxGeometry(1,1,1,n+4,n,n+4),p=g.attributes.position,uv=[];r=Math.min(r,w/2,h/2,d/2);const v=V(0,0,0),q=V(0,0,0),half=V(w/2,h/2,d/2);
    const s=t=>{const a=Math.abs(t)*2;return Math.sign(t)*(1-(1-a)**1.7)/2};
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const nx=v.x,ny=v.y,nz=v.z;v.set(s(nx)*w,s(ny)*h,s(nz)*d);q.copy(v).clamp(half.clone().multiplyScalar(-1).addScalar(r),half.clone().addScalar(-r));v.sub(q);if(v.lengthSq()>1e-9)v.setLength(r);v.add(q);
      const k=(1-4*nx*nx)*(1-4*nz*nz),m=(1-4*nx*nx)*(1-4*ny*ny);v.y+=Math.sign(ny)*fyll*k*Math.min(1,Math.abs(ny)*2);v.z+=Math.sign(nz)*fyll*m*(Math.abs(nz)>.49?.6:0);
      if(knip){const e=Math.abs(nx*2)**3*Math.abs(ny*2)**3;v.x*=1+knip*e;v.y*=1+knip*e;const f=Math.max(Math.abs(nx*2),Math.abs(ny*2));v.z*=1-.75*f**4}
      p.setXYZ(i,v.x,v.y,v.z);const ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz);uv.push(...(ay>=ax&&ay>=az?[v.x,v.z]:ax>=az?[v.z,v.y]:[v.x,v.y]))}
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    // glatte normaler på tvers av sidene
    g.computeVertexNormals();const M=new Map(),N=g.attributes.normal,key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(a=>Math.round(a*2e3)).join();for(let i=0;i<p.count;i++){const k=key(i),a=M.get(k)||M.set(k,V(0,0,0)).get(k);a.add(v.fromBufferAttribute(N,i))}for(let i=0;i<p.count;i++){const a=M.get(key(i)).clone().normalize();N.setXYZ(i,a.x,a.y,a.z)}
    return this.geo(g,mat,new THREE.Matrix4().compose(V(x,y+h/2,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(1,1,1)))}
  syl(x,y,z,r,h,mat,{r2=r,n=24,lukk=true,ax='y',hs=1}={}){const g=new THREE.CylinderGeometry(r2,r,h,n,Math.max(hs,Math.ceil(h/.3)),!lukk),m=new THREE.Matrix4().makeTranslation(x,y+(ax==='y'?h/2:0),z);if(ax==='x')m.multiply(new THREE.Matrix4().makeRotationZ(Math.PI/2));if(ax==='z')m.multiply(new THREE.Matrix4().makeRotationX(Math.PI/2));const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*6.28*r,p.getY(i));return this.geo(g,mat,m)}
  // dreid form: profil [[r,y],...]
  drei(x,y,z,prof,mat,{n=32,ribbe=0,ant=0,glatt=true,sk=[1,1]}={}){const pts=glatt?new THREE.SplineCurve(prof.map(p=>new THREE.Vector2(...p))).getPoints(prof.length*5):prof.map(p=>new THREE.Vector2(...p));for(const q of pts)q.x=Math.max(q.x,.0001);let vr=0;for(let i=1;i<pts.length;i++)vr+=(pts[i].x+pts[i-1].x)*(pts[i].y-pts[i-1].y);if(vr<-1e-6)pts.reverse();const g=new THREE.LatheGeometry(pts,ribbe?ant*4:n),p=g.attributes.position;
    if(ribbe){for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),r=Math.hypot(p.getX(i),p.getZ(i)),k=1+ribbe*Math.cos(a*ant)*(r>.01?1:0);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals()}
    const m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion(),V(sk[0],1,sk[1]));return this.geo(g,mat,m)}
  kule(x,y,z,r,mat,{s=[1,1,1],n=20,rot}={}){return this.geo(new THREE.SphereGeometry(r,n,Math.ceil(n*.6)),mat,new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot||[0,0,0]))),V(...s)))}
  ror(pts,r,mat,{n=8,lukket=false,seg,rett=false}={}){const P=pts.map(p=>V(...p));let c;if(rett){c=new THREE.CurvePath();for(let i=0;i<P.length-1;i++)c.add(new THREE.LineCurve3(P[i],P[i+1]));for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=a.distanceTo(b),g=new THREE.CylinderGeometry(r,r,L,n,Math.max(1,Math.ceil(L/.3)));this.geo(g,mat,new THREE.Matrix4().compose(a.clone().lerp(b,.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize()),V(1,1,1)));if(i)this.kule(a.x,a.y,a.z,r,mat,{n:8})}return this}
    c=new THREE.CatmullRomCurve3(P,lukket);return this.geo(new THREE.TubeGeometry(c,seg||pts.length*6,r,n,lukket),mat)}
  // pyntepute i sofa/seng: fire spisse hjørner, tynn søm og myk fylling. Bunnkant midt i (x,y,z), rx<0 lener bakover. kant = materiale på sømsnoren
  pyntepute(x,y,z,w,h,mat,{t=.21,rx=-.3,ry=0,rz=0,kant,f=x*7+z*3}={}){return this.paa(x,y,z,ry,()=>this.vri([rx,0,rz],()=>{
    const ut=(u,v)=>[u*w/2*(1-.05*(1-v*v)-.035*u*u*v*v),h/2+v*h/2*(1-.05*(1-u*u)-.035*u*u*v*v)-.02*(1-u*u)*(v+1)];
    for(const q of[1,-1])this.duk((a,b)=>{const u=(a*2-1)*q,v=b*2-1,d=((1-u**4)*(1-v**4))**.5,k=1-.2*v,hj=Math.abs(u*v),fold=.006*Math.sin((Math.abs(u)-Math.abs(v))*15+f)*hj**.8+.005*Math.sin(u*5+f*2+v*3)*(1-hj)-.012*Math.exp(-((u-.15*Math.sin(f))**2)*9)*Math.max(0,v);return[...ut(u,v),q*(.004+(t/2-.004)*d*k+fold*d)]},16,16,mat,{uvs:[w,h]});
    if(kant){const p=[];for(const[a0,a1,b0,b1]of[[-1,1,-1,-1],[1,1,-1,1],[1,-1,1,1],[-1,-1,1,-1]])for(let i=0;i<8;i++)p.push([...ut((a0+(a1-a0)*i/8)*.995,(b0+(b1-b0)*i/8)*.995),0]);this.ror(p,.005,kant,{lukket:true,seg:96,n:6})}})),this}
  // fri flate f(s,t) -> [x,y,z], s,t i 0..1. tykk=tykkelse gir bakside
  duk(f,nu,nv,mat,{uvs=[1,1],tykk=0}={}){const lag=(sgn)=>{const g=new THREE.PlaneGeometry(1,1,nu,nv),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const s=u.getX(i),t=u.getY(i);p.setXYZ(i,...f(s,t));u.setXY(i,s*uvs[0],t*uvs[1])}g.computeVertexNormals();return g};
    const g=lag();if(!tykk)return this.geo(g,mat);const n=g.attributes.normal,h=g.clone(),q=h.attributes.position;for(let i=0;i<q.count;i++)q.setXYZ(i,q.getX(i)-n.getX(i)*tykk,q.getY(i)-n.getY(i)*tykk,q.getZ(i)-n.getZ(i)*tykk);const ix=h.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}h.computeVertexNormals();this.geo(g,mat);this.geo(h,mat);
    // kantlist rundt
    const G=[],N=[],T=[],w=nu+1,id=(i,j)=>j*w+i,P=(a,k)=>V(0,0,0).fromBufferAttribute(a.attributes.position,k),rand=[];for(let i=0;i<nu;i++)rand.push([id(i,0),id(i+1,0)]);for(let j=0;j<nv;j++)rand.push([id(nu,j),id(nu,j+1)]);for(let i=nu;i>0;i--)rand.push([id(i,nv),id(i-1,nv)]);for(let j=nv;j>0;j--)rand.push([id(0,j),id(0,j-1)]);
    for(const[a,b]of rand){const A=P(g,a),B=P(g,b),C=P(h,b),D=P(h,a),nn=B.clone().sub(A).cross(D.clone().sub(A)).normalize();for(const v of[A,D,C,A,C,B]){G.push(v.x,v.y,v.z);N.push(-nn.x,-nn.y,-nn.z);T.push(v.x,v.y)}}return this._raa(G,N,T,mat)}
  form(pts,h,mat,mx,{hull=[],bev=0,seg=12}={}){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));for(const o of hull)s.holes.push(new THREE.Path(o.map(p=>new THREE.Vector2(...p))));return this.geo(new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:seg}),mat,mx)}
  lampe(x,y,z,E,{farge=[1,.82,.6],vinkel=0,ned=true}={}){const p=V(x,y,z).applyMatrix4(this.m);this.lamper.push({p:p.toArray(),E,farge,spot:vinkel})}
  hinder(x,z,w,d){const c=V(x,0,z).applyMatrix4(this.m),e=this.m.elements,s=Math.abs(e[0]),t=Math.abs(e[8]);this.kol.push([c.x-(w*s+d*t)/2,c.z-(w*t+d*s)/2,c.x+(w*s+d*t)/2,c.z+(w*t+d*s)/2])}
}
