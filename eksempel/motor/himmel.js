// Himmel og sol, samme tall i lysberegning og visning. Akser: planens (x høyre, z ned). Boligen setter solen med settSol(asimut, høyde, rot).
export const SOL=[0,1,0],SOLFARGE=[6.8,6.05,5.0];
export function settSol(azG,elG,r,farge){const az=azG*Math.PI/180,el=elG*Math.PI/180,x=Math.sin(az)*Math.cos(el),z=-Math.cos(az)*Math.cos(el),c=Math.cos(r),s=Math.sin(r);SOL[0]=x*c+z*s;SOL[1]=Math.sin(el);SOL[2]=-x*s+z*c;if(farge)for(let i=0;i<3;i++)SOLFARGE[i]=farge[i]}
export function himmel(d,ut=[0,0,0]){const y=Math.max(0,d[1]),h=(1-y)**5,m=Math.max(0,d[0]*SOL[0]+d[1]*SOL[1]+d[2]*SOL[2]),g=.5*m**6+1.2*m**40;
  ut[0]=.34+.62*h+g*1.0;ut[1]=.56+.52*h+g*.8;ut[2]=1.0+.18*h+g*.5;if(d[1]<0){ut[0]=.32;ut[1]=.3;ut[2]=.24}return ut}
