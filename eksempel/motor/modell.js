// Setter sammen hele modellen til ferdige deler, likt i nettleseren og i lysberegningen.
import {Bygg} from './bygg.js';
export function lagModell(H,geo){
  const B=new Bygg();H.skall(B);H.mobler(B);const u=H.ute(B,geo);
  // pakk lyskartene i ett ark
  const A=B.charts.map((c,i)=>i).sort((a,b)=>B.charts[b].ph-B.charts[a].ph||B.charts[b].pw-B.charts[a].pw),W=1280;let x=1,y=1,rh=0;for(const i of A){const c=B.charts[i];if(x+c.pw+2>W){x=1;y+=rh+2;rh=0}c.x=x;c.y=y;x+=c.pw+2;rh=Math.max(rh,c.ph)}const Hh=Math.ceil((y+rh+2)/4)*4;
  const deler=[];let nv=0;
  for(const a of B.lm.values()){const n=a.pos.length/3,lu=new Float32Array(n*2);for(let i=0;i<n;i++){const c=B.charts[a.lm[i*3]];lu[i*2]=(c.x+.5+a.lm[i*3+1]*(c.pw-1))/W;lu[i*2+1]=(c.y+.5+a.lm[i*3+2]*(c.ph-1))/Hh}deler.push({rom:a.rom,mat:a.mat,gruppe:a.gruppe,pos:new Float32Array(a.pos),nor:new Float32Array(a.nor),uv:new Float32Array(a.uv),lu,index:null})}
  for(const a of B.vx.values()){ // slå sammen like punkter
    const n=a.pos.length/3,M=new Map(),ix=new Uint32Array(n),P=[],N=[],T=[];const p=a.pos,q=a.nor,t=a.uv;
    for(let i=0;i<n;i++){const k=Math.round(p[i*3]*4e3)+'_'+Math.round(p[i*3+1]*4e3)+'_'+Math.round(p[i*3+2]*4e3)+'_'+Math.round(q[i*3]*50)+'_'+Math.round(q[i*3+1]*50)+'_'+Math.round(q[i*3+2]*50)+'_'+Math.round(t[i*2]*500)+'_'+Math.round(t[i*2+1]*500);let j=M.get(k);if(j===undefined){j=P.length/3;M.set(k,j);P.push(p[i*3],p[i*3+1],p[i*3+2]);N.push(q[i*3],q[i*3+1],q[i*3+2]);T.push(t[i*2],t[i*2+1])}ix[i]=j}
    deler.push({rom:a.rom,mat:a.mat,gruppe:a.gruppe,pos:new Float32Array(P),nor:new Float32Array(N),uv:new Float32Array(T),index:ix,start:nv});nv+=P.length/3}
  return{deler,charts:B.charts,W,H:Hh,nv,lamper:B.lamper,kol:B.kol,...u}}
