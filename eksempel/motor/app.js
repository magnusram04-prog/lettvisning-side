// Visningen: laster modell og lys, lager materialer, tegner, og styrer gange, romvalg og oversikt.
import * as THREE from 'three';
import {lagModell} from './modell.js';import {MAT,UTE,klar} from './mat.js';import {lagTex,FERDIG} from './tex.js';import {SOL,SOLFARGE} from './himmel.js';import {ROM,AAPN,TAK,KANT} from './hus.js';import {X,Z,inPoly} from './bygg.js';import {lagTraer} from './traer.js';
// boligen: bolig.js melder inn plan, rom, startsteder og innhold
const ID=new URLSearchParams(location.search).get('b')||document.documentElement.dataset.bolig,ROT=new URL('../'+ID+'/',import.meta.url).href,H=(await import(ROT+'bolig.js')).default;
const UTEP=H.ute_flater||{},M_=p=>p.map(q=>[X(q[0]),Z(q[1])]),ALLE=[...Object.values(ROM).map(r=>r.p),...Object.values(UTEP)].flatMap(M_),GR={x0:Math.min(...ALLE.map(q=>q[0])),x1:Math.max(...ALLE.map(q=>q[0])),z0:Math.min(...ALLE.map(q=>q[1])),z1:Math.max(...ALLE.map(q=>q[1]))},MIDT=H.midt||[(GR.x0+GR.x1)/2,(GR.z0+GR.z1)/2],RAD=H.radius||Math.max(GR.x1-GR.x0,GR.z1-GR.z0)/2+3;
document.title=H.tittel||H.navn;for(const e of document.querySelectorAll('.navn'))e.textContent=H.navn;
const $=q=>document.querySelector(q),vent=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)});
const HAND=matchMedia('(pointer:coarse)').matches,laster=(t,f)=>{$('#lasttekst').textContent=t;$('#laststrek i').style.transform=`scaleX(${f})`};
const u={uInne:{value:(H.kontrast?4.8:5.75)*(H.lysstyrke||1)},uPot:{value:H.kontrast||.75},uSol:{value:.62},uUte:{value:2.05},uGlass:{value:.22},uUteInn:{value:1},uDis:{value:new THREE.Color('#b9cbe0')},uLys:{value:null},uTid:{value:0}};
// ---------- skyggelegging ----------
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping(vec3 c){c*=toneMappingExposure;float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.7)return c;float d=.3,n=1.-d*d/(p+d-.7);c*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(c,vec3(n),g);}`);
const PARS=`uniform float uInne,uPot,uSol,uUte,uGlass,uRom;uniform vec3 uDis;varying vec3 vVerd;
#ifdef MED_LU
uniform sampler2D uLys;varying vec2 vLu;
vec3 hentE(){return texture2D(uLys,vLu).rgb;}
#else
varying vec3 vIrr;vec3 hentE(){return vIrr;}
#endif
vec3 komp(vec3 e){float l=dot(e,vec3(.25,.6,.15));e=mix(e,vec3(l),.93);return e*uInne*uRom*pow(max(l,.012),uPot-1.);}
vec3 kompU(vec3 e){float l=dot(e,vec3(.25,.6,.15));return mix(e,vec3(l),.8)*uUte*pow(max(l,.05),-.42);}
vec3 dis(vec3 c,float k){float d=distance(vVerd,cameraPosition);return mix(uDis,c,exp(-d*k));}`;
const VP=`varying vec3 vVerd;
#ifdef MED_LU
attribute vec2 lu;varying vec2 vLu;
#else
attribute vec3 irr;varying vec3 vIrr;
#endif`,VM=`vVerd=(modelMatrix*vec4(transformed,1.)).xyz;
#ifdef MED_LU
vLu=lu;
#else
vIrr=irr;
#endif`;
function lapp(m,{lu,ute,boks,basis,styrke=1}){m.shadowSide=THREE.DoubleSide;m.defines={...(m.defines||{}),...(lu?{MED_LU:1}:{}),...(ute?{ER_UTE:1}:{}),...(boks?{MED_BOKS:1}:{})};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{uRom:{value:styrke}});if(boks){s.uniforms.bMin={value:boks.min};s.uniforms.bMax={value:boks.max};s.uniforms.bMid={value:boks.mid}}
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VP).replace('#include <project_vertex>','#include <project_vertex>\n'+VM);
    let f=s.fragmentShader.replace('#include <common>','#include <common>\n'+PARS+(boks?'\nuniform vec3 bMin,bMax,bMid;':''));
    if(basis)f=f.replace('#include <aomap_fragment>',`vec3 E=hentE();
#ifdef ER_UTE
E=kompU(E);
#else
E=komp(E);
#endif
reflectedLight.indirectDiffuse*=E*RECIPROCAL_PI;`);
    else{f=f.replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );',`
#ifdef MED_BOKS
vec3 a_=(bMax-vVerd)/reflectVec,b_=(bMin-vVerd)/reflectVec,t_=max(a_,b_);float k_=max(.0,min(t_.x,min(t_.y,t_.z)));reflectVec=vVerd+reflectVec*k_-bMid;
#endif
vec4 envMapColor=textureCubeUV(envMap,reflectVec,roughness);`))
      .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',`getDirectionalLightInfo( directionalLight, directLight );
#ifdef ER_UTE
directLight.color*=.62;
#else
directLight.color*=uSol;
#endif`))
      .replace('#include <lights_fragment_maps>',`vec3 E=hentE();
#ifdef ER_UTE
E=kompU(E);
#else
E=komp(E);
#endif
irradiance+=E;
#ifdef USE_ENVMAP
float okk=clamp(dot(E,vec3(.333))*.75,.12,1.);radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*okk;
#endif`)}
    f=f.replace('#include <opaque_fragment>',m.userData.glass?`float fr=min(.5,.04+.96*pow(1.-abs(dot(normalize(vViewPosition),normal)),5.));gl_FragColor=vec4(totalDiffuse*diffuseColor.a*uGlass+min(totalSpecular,vec3(fr*.8)),diffuseColor.a+(1.-diffuseColor.a)*fr);`
      :m.userData.ild?`float t_=vUvI.y;gl_FragColor=vec4(mix(vec3(2.6,1.5,.45),vec3(1.8,.42,.06),t_),(1.-t_)*.9);`
      :(basis&&ute?'outgoingLight=dis(outgoingLight,.00022);\n':'')+'#include <opaque_fragment>');
    s.fragmentShader=f};
  m.customProgramCacheKey=()=>[lu?1:0,ute?1:0,boks?1:0,basis?1:0,m.userData.glass?1:0].join('');return m}
const TX=new Map();const tx=(navn,mx,my)=>{const k=navn+mx+'_'+my;if(TX.has(k))return TX.get(k);const t=lagTex(navn),a=t.map.clone(),b=t.bump.clone();for(const q of[a,b]){q.repeat.set(1/mx,1/my);q.needsUpdate=true}const r={map:a,bump:b,snitt:t.snitt};TX.set(k,r);return r};
const farge=(hex,sn)=>{const c=new THREE.Color(hex);if(sn){c.r/=sn[0];c.g/=sn[1];c.b/=sn[2]}return c};
const BILDER={};const MATER=new Map();
function lagMat(navn,{lu,ute,sone,tak}){const k=navn+'|'+(lu?1:0)+(ute?1:0)+(tak?1:0)+sone.id,styrke=(tak?sone.tak:sone.vegg)||1;if(MATER.has(k))return MATER.get(k);let m;const boks=sone.boks;
  if(navn.startsWith('u_')){const[h,t,mm]=UTE[navn];if(navn.startsWith('u_rute')){m=new THREE.MeshStandardMaterial({color:h,roughness:.06,envMap:sone.env||null});lapp(m,{lu,ute:1})}
    else{const q=t&&tx(t,mm,mm);m=new THREE.MeshBasicMaterial({color:farge(h,q&&q.snitt),map:q?q.map:null});lapp(m,{lu,ute:1,basis:1})}}
  else{const[h,r,me,o={}]=MAT[navn];const side=o.dobbel?THREE.DoubleSide:THREE.FrontSide;
    if(o.ild)m=new THREE.ShaderMaterial({transparent:true,side,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float t=clamp(v.y,0.,1.);gl_FragColor=vec4(mix(vec3(1.5,.72,.2),vec3(1.1,.2,.02),t),(1.-t)*.75);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})
    else if(o.gjennom){const q=o.tex&&tx(o.tex,...o.m);m=new THREE.MeshBasicMaterial({color:farge(h,q&&q.snitt),map:q?q.map:null,side,transparent:!!o.alfa,opacity:o.alfa||1});lapp(m,{lu,ute,basis:1,styrke})}
    else if(o.klar){m=new THREE.MeshStandardMaterial({color:h,roughness:r,transparent:true,opacity:o.klar,envMap:sone.env||null,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});m.userData.glass=1;lapp(m,{lu,ute,boks,styrke})}
    else{const q=o.tex&&tx(o.tex,...(o.m||[1,1])),b=o.bilde&&BILDER[o.bilde];m=new THREE.MeshStandardMaterial({color:b?'#ffffff':farge(h,q&&q.snitt),map:b||(q?q.map:null),roughness:r,metalness:me,side,envMap:sone.env||null});if(q&&o.bump){m.bumpMap=q.bump;m.bumpScale=o.bump*.8}
      if(o.lys){m.emissive=new THREE.Color(h);m.emissiveIntensity=o.lys*(o.lys>1?1.2:1)}lapp(m,{lu,ute,boks,styrke})}}
  MATER.set(k,m);return m}
// ---------- oppstart ----------
const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.CustomToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const S=new THREE.Scene(),K=new THREE.PerspectiveCamera(68,1,.06,12000);K.rotation.order='YXZ';
const sol=new THREE.DirectionalLight(new THREE.Color(...SOLFARGE),1);sol.position.set(MIDT[0]+SOL[0]*60,1+SOL[1]*60,MIDT[1]+SOL[2]*60);sol.target.position.set(MIDT[0],1,MIDT[1]);sol.castShadow=true;Object.assign(sol.shadow.camera,{left:-RAD,right:RAD,top:RAD,bottom:-RAD,near:5,far:110});sol.shadow.mapSize.set(4096,4096);sol.shadow.bias=-.0002;sol.shadow.normalBias=.012;sol.shadow.radius=1.6;S.add(sol,sol.target);
const les16=async(f,w,h)=>{const b=await(await fetch(f)).blob(),i=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=w;c.height=h*2;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const d=g.getImageData(0,0,w,h*2).data,n=w*h,o=new Float32Array(n*3);for(let k=0;k<n;k++)for(let j=0;j<3;j++){const v=(d[k*4+j]*256+d[(k+n)*4+j])/65535;o[k*3+j]=v*v*16}return o};
const grupper={},speil=[];let M,rom='stue',oversikt=false;
async function start(){
  laster('Henter tegninger og lys',.05);
  const[geo,lys]=await Promise.all(['geo.json','lys.json'].map(f=>fetch(ROT+f).then(r=>r.json())));const L=lys[0];
  const kart=les16(ROT+'lys-kart.png',L.W,L.H),punkt=les16(ROT+'lys-punkt.png',L.vw,L.vh);
  await Promise.all((H.foto||[]).map(n=>new THREE.TextureLoader().loadAsync(ROT+'foto/'+n+'.jpg').then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;BILDER[n]=t})));
  // ferdige teksturer fra pakk.mjs, hentes mens modellen bygges
  const texer=document.documentElement.dataset.tex?fetch(ROT+'tex.json').then(r=>r.json()).then(t=>Promise.all(Object.entries(t).map(async([n,[w,h,snitt]])=>{const i=new Image();i.src=ROT+'tex/'+n+'.webp';await i.decode();FERDIG[n]={w,h,snitt,bilde:i}}))).catch(e=>console.warn('Tegner teksturene her i stedet',e)):0;
  laster('Bygger leiligheten',.2);await vent();M=lagModell(H,geo);if(M.nv!==L.nv||M.W!==L.W||M.H!==L.H)console.error('Lyset passer ikke til modellen, kjør motor/bake.mjs',M.nv,L.nv);
  const kd=await kart,pd=await punkt,n=L.W*L.H,hf=new Uint16Array(n*4),HF=THREE.DataUtils.toHalfFloat;for(let i=0;i<n;i++){for(let c=0;c<3;c++)hf[i*4+c]=HF(kd[i*3+c]);hf[i*4+3]=HF(1)}
  const lt=new THREE.DataTexture(hf,L.W,L.H,THREE.RGBAFormat,THREE.HalfFloatType);lt.minFilter=lt.magFilter=THREE.LinearFilter;lt.needsUpdate=true;u.uLys.value=lt;
  // teksturer først, med framdrift
  await texer;  const navn=[...new Set(M.deler.map(d=>d.mat.startsWith('u_')?UTE[d.mat][1]:MAT[d.mat][3]?.tex).filter(Boolean))];for(let i=0;i<navn.length;i++){laster('Lager materialer',.35+.5*i/navn.length);await vent();lagTex(navn[i])}
  const soner={};for(const id in ROM){const p=ROM[id].p.map(q=>[X(q[0]),Z(q[1])]),xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);soner[id]={id,boks:{min:new THREE.Vector3(Math.min(...xs),ROM[id].bunn||0,Math.min(...zs)),max:new THREE.Vector3(Math.max(...xs),ROM[id].tak||TAK,Math.max(...zs)),mid:new THREE.Vector3()}}}
  const MID=H.probe||{};for(const id in soner){const b=soner[id].boks;b.mid.set((b.min.x+b.max.x)/2,1.35,(b.min.z+b.max.z)/2);if(MID[id])b.mid.set(...MID[id])}soner.ute={id:'ute',boks:null};
  // eksponering per rom, slik en boligfotograf gjør: mørke rom løftes, lyse dempes, og himlingen holdes nesten hvit
  const snittlys=(id,ok)=>{const v=[];for(const c of M.charts)if(c.rom===id&&c.w*c.h>.4&&ok(c))for(let y=1;y<c.ph-1;y+=3)for(let x=1;x<c.pw-1;x+=3){const i=((c.y+y)*L.W+c.x+x)*3,l=kd[i]*.25+kd[i+1]*.6+kd[i+2]*.15;if(l>.004)v.push(u.uInne.value*Math.pow(Math.max(l,.012),u.uPot.value))}if(v.length<20)return 0;v.sort((a,b)=>a-b);return v[v.length>>1]};
  for(const id in ROM){const s=soner[id],v=snittlys(id,c=>Math.abs(c.n[1])<.1),t=snittlys(id,c=>c.n[1]<-.9);const flis=/flis|mosaikk|metro/.test(ROM[id].vegg);/* hvite fliser brenner ut med samme lysmål som malte vegger */s.vegg=v?Math.min(1.5,Math.max(.45,((flis?1.95:2.55)/v)**.85)):1;s.tak=t?Math.min(2,Math.max(.6,(2.75/t)**.85)):s.vegg;const e=H.eks?.[id]||1;s.vegg*=e;s.tak*=e;s.maalt=[v,t]}
  himmelOgSjo();
  const masker=[];
  for(const d of M.deler){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(d.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(d.nor,3));g.setAttribute('uv',new THREE.BufferAttribute(d.uv,2));if(d.lu)g.setAttribute('lu',new THREE.BufferAttribute(d.lu,2));else{g.setIndex(new THREE.BufferAttribute(d.index,1));g.setAttribute('irr',new THREE.BufferAttribute(pd.slice(d.start*3,(d.start+d.pos.length/3)*3),3))}
    masker.push([d,g])}
  const G=k=>grupper[k]||(S.add(grupper[k]=new THREE.Group()),grupper[k]);
  const lagMesh=(d,g)=>{const sone=soner[d.rom]||soner.ute,ute=d.rom==='ute',m=new THREE.Mesh(g,lagMat(d.mat,{lu:!!d.lu,ute,sone,tak:d.gruppe==='tak'})),o=MAT[d.mat]?.[3]||{};const stor=d.mat==='u_mark'||d.mat==='u_fjern';m.castShadow=!stor&&!o.klar&&!o.gjennom&&!o.ild&&d.gruppe!=='kapp';m.receiveShadow=!o.klar;if(o.klar)m.renderOrder=d.gruppe==='glass'?1:3;if(o.alfa)m.renderOrder=2;m.userData=d;G(d.gruppe).add(m);return m};
  laster('Setter lys',.88);await vent();
  // foreløpig ingen refleksjoner, så ett bilde per rom til speilinger
  for(const[d,g]of masker)if(d.mat==='speil')delSpeil(d,g,G,soner[d.rom]);else lagMesh(d,g);
  G('kapp').visible=false;lagTraer(M,G('traer'),m=>{const p=m.onBeforeCompile;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vVerd;').replace('#include <project_vertex>','#include <project_vertex>\nvVerd=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uUte;uniform vec3 uDis;varying vec3 vVerd;').replace('#include <opaque_fragment>','outgoingLight=mix(uDis,mix(outgoingLight,vec3(dot(outgoingLight,vec3(.3,.6,.1))),.22)*2.3,exp(-distance(vVerd,cameraPosition)*.00022));\n#include <opaque_fragment>')};return m});
  R.shadowMap.needsUpdate=true;
  const pm=new THREE.PMREMGenerator(R),tm=R.toneMapping;R.toneMapping=THREE.NoToneMapping;{const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType});R.setRenderTarget(rt);await R.compileAsync(S,K);R.setRenderTarget(null);rt.dispose()}// skyggeprogrammene bygges samtidig, i stedet for ett og ett ved første tegning
  const probe=(p,s)=>{const rt=new THREE.WebGLCubeRenderTarget(HAND?128:256,{type:THREE.HalfFloatType}),c=new THREE.CubeCamera(.05,9000,rt);c.position.copy(p);c.update(R,S);const e=pm.fromCubemap(rt.texture);rt.dispose();s.env=e.texture;s.rt&&s.rt.dispose();s.rt=e};
  probe(new THREE.Vector3(...(H.probeUte||[MIDT[0],1.8,GR.z0-3])),soner.ute);const sett=()=>S.traverse(o=>{if(o.isMesh&&o.userData.mat&&o.material.isMeshStandardMaterial){const s=soner[o.userData.rom]||soner.ute;if(o.material.envMap!==s.env){o.material.envMap=s.env;o.material.needsUpdate=true}}});
  for(const id in ROM)probe(soner[id].boks.mid,soner[id]);sett();R.toneMapping=tm;await R.compileAsync(S,K);
  gangnett();lagUI();storrelse();gaaTil(H.start||Object.keys(TITT)[0],true);laster('Klar',1);document.body.classList.add('klar');R.setAnimationLoop(ramme);meld();window.VIS={soner,H,bilde,TITT,M,S,K,R,u,til:(x,z,yaw,pitch=0,h=1.6,fov=68)=>{P.x=x;P.z=z;P.h=h;P.yaw=yaw;P.pitch=pitch;K.fov=fov;K.updateProjectionMatrix();sti=null},grupper,MATER,speil,P,oversikt:setOversikt,nett,gaaTil}}
// ---------- himmel og fjord ----------
const lysHimmel=!!H.lys_himmel;// overskyet eller overeksponert himmel som på mange annonsebilder
function himmelOgSjo(){const H=`vec3 himmel(vec3 d,vec3 s){float y=max(0.,d.y),h=pow(1.-y,4.);vec3 c=${lysHimmel?'mix(vec3(.5,.62,.78),vec3(.82,.87,.92),h)':'mix(vec3(.13,.29,.62),vec3(.56,.68,.82),h)'};float m=max(0.,dot(d,s));return c+vec3(1.,.78,.5)*(.16*pow(m,5.)+.4*pow(m,60.));}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*no(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 medSky(vec3 d,vec3 s){vec3 c=himmel(d,s);if(d.y>.015){vec2 p=d.xz/(d.y+.12)*1.15;float n=fb(p*vec2(.8,1.9)+3.),k=smoothstep(.5,.82,n)*smoothstep(.015,.2,d.y);float l=fb(p*vec2(.8,1.9)+3.+s.xz*.12);c=mix(c,vec3(.97,.95,.93)*(1.02-.35*smoothstep(.45,.9,l)),k*.72);}return c;}`;
  const un={sol:{value:new THREE.Vector3(...SOL)},uDis:u.uDis,uTid:u.uTid};
  const k=new THREE.Mesh(new THREE.SphereGeometry(9000,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:un,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:'varying vec3 d;uniform vec3 sol;'+H+'void main(){gl_FragColor=vec4(medSky(normalize(d),sol),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));k.frustumCulled=false;k.renderOrder=-10;S.add(k);
  const g=new THREE.CircleGeometry(11000,64);g.rotateX(-Math.PI/2);const s=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:un,vertexShader:'varying vec3 v;void main(){vec4 p=modelMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying vec3 v;uniform vec3 sol,uDis;uniform float uTid;'+H+`void main(){vec3 e=normalize(cameraPosition-v);float d=distance(cameraPosition,v),a=.05*exp(-d*.0015)+.006;vec2 p=v.xz*.22;vec3 n=normalize(vec3((fb(p+uTid*.05)-.48)*a*4.,1.,(fb(p*1.1-uTid*.04+9.)-.48)*a*4.));vec3 r=reflect(-e,n);r.y=abs(r.y);float f=.03+.97*pow(1.-max(0.,dot(e,n)),5.);vec3 c=mix(vec3(.022,.05,.07),himmel(r,sol),f)+vec3(1.,.8,.5)*pow(max(0.,dot(r,sol)),220.)*2.;c=mix(uDis,c,exp(-d*.00026));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));s.position.set(0,H.hav??-31,0);if(H.hav!==null)S.add(s)}
// innebygd på forsiden (?ren=1): sier fra når visningen er klar, og tar imot romvalg og fullskjerm fra siden rundt (samme nettsted)
function meld(){if(parent===window)return;const o=location.origin;parent.postMessage({lv:'klar',rom:Object.entries(TITT).map(([id,t])=>[id,t[0]])},o);addEventListener('message',e=>{if(e.origin!==o||e.source!==parent||!e.data)return;const d=e.data;if(d.rom&&TITT[d.rom])gaaTil(d.rom);if(d.oversikt!=null)setOversikt(!!d.oversikt);if(d.full!=null)document.documentElement.classList.toggle('ren',!d.full)})}
// ---------- speil: ekte planspeil for de tre nærmeste (ett på mobil), flere flater per rom ----------
const spRT=Array.from({length:HAND?1:3},()=>new THREE.WebGLRenderTarget(1024,1024,{type:THREE.HalfFloatType,samples:HAND?0:4})),spK=new THREE.PerspectiveCamera();
function delSpeil(d,g,G,sone){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,F=new Map();for(let i=0;i<p.count;i+=3){let N=new THREE.Vector3();for(let k=0;k<3;k++)N.add(new THREE.Vector3().fromBufferAttribute(n,i+k));N.normalize();const a=new THREE.Vector3().fromBufferAttribute(p,i),k=[N.x,N.y,N.z].map(v=>v.toFixed(2)).join()+'|'+N.dot(a).toFixed(2);if(!F.has(k))F.set(k,{N,a,t:[]});F.get(k).t.push(i,i+1,i+2)}
  const rest=[];for(const f of F.values()){const h=g.clone();h.setIndex(f.t);h.computeBoundingBox();h.computeBoundingSphere();const b=h.boundingBox.getSize(new THREE.Vector3());if(b.length()<.35||f.t.length<6){rest.push(...f.t);continue}
    const bx=new THREE.BufferGeometry();for(const a of['position','normal'])bx.setAttribute(a,g.attributes[a]);bx.setIndex(f.t);bx.boundingSphere=null;const sp=new THREE.Sphere();const pts=f.t.map(i=>new THREE.Vector3().fromBufferAttribute(p,i));sp.setFromPoints(pts);bx.boundingSphere=sp;bx.boundingBox=new THREE.Box3().setFromPoints(pts);
    const m=new THREE.Mesh(bx,new THREE.ShaderMaterial({uniforms:{t:{value:null},m:{value:new THREE.Matrix4()},paa:{value:0}},vertexShader:'uniform mat4 m;varying vec4 q;void main(){q=m*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;uniform float paa;varying vec4 q;void main(){gl_FragColor=vec4(mix(vec3(.45),texture2DProj(t,q).rgb*vec3(.93,.95,.945),paa),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
    m.castShadow=true;m.userData={rom:d.rom};G('mobel').add(m);speil.push({m,N:f.N,a:pts[0],c:sp.center,r:sp.radius})}
  if(rest.length){const h=g.clone();h.setIndex(rest);const m=new THREE.Mesh(h,lagMat('speil',{lu:!!d.lu,ute:false,sone}));m.userData=d;G('mobel').add(m)}}
const fr=new THREE.Frustum(),pv=new THREE.Matrix4(),kp=new THREE.Vector3();
function tegnSpeil(){const synlige=[];pv.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse);fr.setFromProjectionMatrix(pv);K.getWorldPosition(kp);for(const s of speil){s.m.material.uniforms.paa.value=0;const d=kp.clone().sub(s.a).dot(s.N);if(d<.02||!fr.intersectsSphere(s.m.geometry.boundingSphere))continue;const l=kp.distanceTo(s.c)/s.r;if(l>40)continue;synlige.push({s,l})}synlige.sort((a,b)=>a.l-b.l).slice(0,spRT.length).forEach(({s},i)=>tegnEttSpeil(s,spRT[i]))}
function tegnEttSpeil(s,rt){const N=s.N,un=s.m.material.uniforms,sp=v=>v.addScaledVector(N,-2*v.clone().sub(s.a).dot(N));const e=sp(kp.clone()),f=new THREE.Vector3(0,0,-1).applyQuaternion(K.quaternion),o=sp(kp.clone().add(f)),up=new THREE.Vector3(0,1,0).applyQuaternion(K.quaternion).reflect(N);spK.position.copy(e);spK.up.copy(up);spK.lookAt(o);spK.projectionMatrix.copy(K.projectionMatrix);spK.near=K.near;spK.far=K.far;spK.updateMatrixWorld();
  un.m.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(spK.projectionMatrix).multiply(spK.matrixWorldInverse);
  // skrått nærplan i speilflaten
  const pl=new THREE.Plane().setFromNormalAndCoplanarPoint(N,s.a).applyMatrix4(spK.matrixWorldInverse),c=new THREE.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),E=spK.projectionMatrix.elements,q=new THREE.Vector4((Math.sign(c.x)+E[8])/E[0],(Math.sign(c.y)+E[9])/E[5],-1,(1+E[10])/E[14]);c.multiplyScalar(2/c.dot(q));E[2]=c.x;E[6]=c.y;E[10]=c.z+1-.003;E[14]=c.w;spK.projectionMatrixInverse.copy(spK.projectionMatrix).invert();
  s.m.visible=false;const t=R.toneMapping;R.toneMapping=THREE.NoToneMapping;R.setRenderTarget(rt);R.clear();R.render(S,spK);R.setRenderTarget(null);R.toneMapping=t;s.m.visible=true;un.t.value=rt.texture;un.paa.value=1}
// ---------- gangnett: 5 cm ruter ----------
const C=.05,OX=H.nett?H.nett[0]:GR.x0-.5,OZ=H.nett?H.nett[1]:GR.z0-.5,NX=Math.ceil((GR.x1-OX+.5)/C),NY=Math.ceil((GR.z1-OZ+.5)/C),nett=new Uint8Array(NX*NY),frit=new Uint8Array(NX*NY);const ij=(x,z)=>[Math.round((x-OX)/C),Math.round((z-OZ)/C)];const fri=(x,z)=>{const[i,j]=ij(x,z);return i>=0&&j>=0&&i<NX&&j<NY&&nett[j*NX+i]===1};
function gangnett(){const P=[...Object.values(ROM).map(r=>r.p),...Object.values(UTEP)].map(p=>p.map(q=>[X(q[0]),Z(q[1])]));const A=H.ganger?H.ganger(AAPN):AAPN.filter(o=>o.s<=.16&&o.t>1.8&&!o.vindu);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=OX+i*C,z=OZ+j*C;let v=P.some(p=>inPoly(x,z,p))||A.some(o=>x>=o.x0-.06&&x<=o.x1+.06&&z>=o.z0-.06&&z<=o.z1+.06);if(v&&M.kol.some(k=>x>k[0]&&x<k[2]&&z>k[1]&&z<k[3]))v=false;frit[j*NX+i]=v?1:0}
  const r=.2/C|0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){let v=frit[j*NX+i];if(v)for(let b=-r;b<=r&&v;b++)for(let a=-r;a<=r;a++){if(a*a+b*b>r*r+1)continue;const q=i+a,w=j+b;if(q<0||w<0||q>=NX||w>=NY||!frit[w*NX+q]){v=0;break}}nett[j*NX+i]=v}}
const gulv=H.gulv||(()=>0),NIVAA=H.nivaa||[0];
function naermest(x,z,maks=40){const[i,j]=ij(x,z);for(let r=0;r<maks;r++)for(let a=-r;a<=r;a++)for(const[p,q]of[[a,-r],[a,r],[-r,a],[r,a]]){const u_=i+p,v=j+q;if(u_>=0&&v>=0&&u_<NX&&v<NY&&nett[v*NX+u_])return[u_,v]}return null}
function finnSti(x0,z0,x1,z1){const a=naermest(x0,z0),b=naermest(x1,z1);if(!a||!b)return null;const N=NX*NY,fra=new Int32Array(N).fill(-1),s=a[1]*NX+a[0],m=b[1]*NX+b[0];let k=[s];fra[s]=s;const D=[[1,0],[-1,0],[0,1],[0,-1]];while(k.length&&fra[m]<0){const n=[];for(const c of k){const i=c%NX,j=c/NX|0;for(const[p,q]of D){const e=(j+q)*NX+i+p;if(i+p<0||i+p>=NX||j+q<0||j+q>=NY||!nett[e]||fra[e]>=0)continue;fra[e]=c;n.push(e)}}k=n}if(fra[m]<0)return null;let v=[];for(let c=m;c!==s;c=fra[c])v.push(c);v.push(s);v.reverse();const pt=c=>[OX+(c%NX)*C,OZ+(c/NX|0)*C],sikt=(p,q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(L/.04);for(let i=1;i<n;i++)if(!fri(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n))return false;return true};v=v.map(pt);const ut=[v[0]];let i=0;while(i<v.length-1){let j=v.length-1;while(j>i+1&&!sikt(v[i],v[j]))j-=Math.max(1,(j-i)>>3);ut.push(v[j]);i=j}return ut.slice(1)}
// ---------- kamera ----------
const P={x:6,z:3,h:1.6,yaw:0,pitch:0,y:0},tast=new Set();let sti=null,vYaw=0,vPitch=0,overgang=null;
const TITT=H.titt;
function gaaTil(id,brått){const t=TITT[id];if(oversikt)setOversikt(false);sti=null;const q=naermest(t[1],t[2])||ij(t[1],t[2]),x=OX+q[0]*C,z=OZ+q[1]*C;const sett=()=>{P.x=x;P.z=z;P.yaw=t[3];P.pitch=Math.min(t[4]??-.09,innerWidth<innerHeight?-.13:0);P.y=gulv(x,z)};if(brått)return sett();$('#sladd').classList.add('paa');setTimeout(()=>{sett();$('#sladd').classList.remove('paa')},220)}
const O={yaw:.75,pitch:1.02,r:RAD*2.1+4,mx:MIDT[0],mz:MIDT[1],...H.oversikt};
// leilighet inne i et bygg: oversikten viser bare boligen, med tette yttervegger på nøytral bunn
function lagModellvisning(){const g=grupper.modell=new THREE.Group();S.add(g);const p=M_(KANT),pos=[],m=new THREE.MeshBasicMaterial({color:'#9a9c9b',side:THREE.DoubleSide,toneMapped:false}),bunn=(H.nivaa?Math.min(...H.nivaa):0)-.12;
  let ar=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];ar+=a[0]*b[1]-b[0]*a[1]}const f=[...p];if(ar<0)f.reverse();
  for(let i=0;i<f.length;i++){const a=f[i],b=f[(i+1)%f.length];pos.push(a[0],TAK-.012,a[1],a[0],bunn,a[1],b[0],bunn,b[1],a[0],TAK-.012,a[1],b[0],bunn,b[1],b[0],TAK-.012,b[1])}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const vm=m.clone();vm.side=THREE.BackSide;vm.color.set('#a9aaa7');g.add(new THREE.Mesh(q,vm));
  // åpningene i ytterveggen tegnes som karm og glass (smale åpninger fra gulvet: dørblad), ellers ser fasaden tett ut
  const felt={'#3d3c39':[],'#8fa3ad':[],'#77756f':[]},rute=(l,a,u,n,s0,s1,y0,y1,ut)=>{const q=(s,y)=>[a[0]+u[0]*s+n[0]*ut,y,a[1]+u[1]*s+n[1]*ut],A=q(s0,y1),B=q(s0,y0),C=q(s1,y0),D=q(s1,y1);l.push(...A,...B,...C,...A,...C,...D)};
  for(let i=0;i<f.length;i++){const a=f[i],b=f[(i+1)%f.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.3)continue;const u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[u[1],-u[0]];
    for(const o of AAPN){const cx=(o.x0+o.x1)/2-a[0],cz=(o.z0+o.z1)/2-a[1],av=cx*n[0]+cz*n[1],m=cx*u[0]+cz*u[1],w=Math.abs(u[0])*(o.x1-o.x0)+Math.abs(u[1])*(o.z1-o.z0),d=Math.abs(n[0])*(o.x1-o.x0)+Math.abs(n[1])*(o.z1-o.z0);if(Math.abs(av)>.5||w<d||m<0||m>l)continue;
      const s0=Math.max(0,m-w/2),s1=Math.min(l,m+w/2),y0=Math.max(o.s,0),y1=Math.min(o.t,TAK-.03),dor=o.dor??(o.s<.16&&w<1.1&&!o.vindu),k=.06;rute(felt['#3d3c39'],a,u,n,s0,s1,y0,y1,.02);const nr=Math.max(1,Math.round((s1-s0)/1.3)),st=(s1-s0-k)/nr;for(let j=0;j<nr;j++)rute(felt[dor?'#77756f':'#8fa3ad'],a,u,n,s0+k+st*j,s0+st*(j+1),y0+k,y1-k,.03)}}
  for(const h in felt)if(felt[h].length){const q=new THREE.BufferGeometry(),fm=vm.clone();q.setAttribute('position',new THREE.Float32BufferAttribute(felt[h],3));fm.color.set(h);g.add(new THREE.Mesh(q,fm))}
  const d=new THREE.Mesh(new THREE.CircleGeometry(6000,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#d3d0ca',toneMapped:false}));d.position.y=bunn;g.add(d)}
function setOversikt(v){oversikt=v;for(const g of['tak','uttak','traer'])if(grupper[g])grupper[g].visible=!v;grupper.kapp.visible=v;if(H.leilighet){if(!grupper.modell)lagModellvisning();grupper.modell.visible=v;if(grupper.ute)grupper.ute.visible=!v;for(const g in grupper)if(g!=='modell')for(const m of grupper[g].children)if(g==='kapp'?m.userData.mat!=='kapp':m.userData.rom==='ute')m.visible=!v}document.body.classList.toggle('oversikt',v);$('#oversikt').setAttribute('aria-pressed',v);K.near=v?1:.06;K.fov=v?38:68;storrelse()}
const klokke=new THREE.Clock();let bilder=0,tSum=0,pr=HAND?Math.min(devicePixelRatio,1.75):Math.min(Math.max(devicePixelRatio,1.5),2);
function ramme(){const dt=Math.min(.25,klokke.getDelta());u.uTid.value+=dt;
  if(oversikt){const r=O.r*1.12*Math.max(1,1.25/K.aspect);K.position.set(O.mx+Math.sin(O.yaw)*Math.cos(O.pitch)*r,Math.sin(O.pitch)*r,O.mz+Math.cos(O.yaw)*Math.cos(O.pitch)*r);K.lookAt(O.mx,0,O.mz)}
  else{let f=0,s=0;if(tast.has('w')||tast.has('arrowup'))f++;if(tast.has('s')||tast.has('arrowdown'))f--;if(tast.has('a'))s--;if(tast.has('d'))s++;f+=spak[1];s+=spak[0];if(tast.has('arrowleft'))P.yaw+=dt*1.7;if(tast.has('arrowright'))P.yaw-=dt*1.7;const fart=(tast.has('shift')?2.8:1.6)*dt;
    if(f||s){sti=null;/* små steg, så lik fart på trege maskiner ikke går gjennom vegger */const L=Math.max(1,Math.hypot(f,s)),n=Math.ceil(dt/.05),dx=(-Math.sin(P.yaw)*f+Math.cos(P.yaw)*s)/L*fart/n,dz=(-Math.cos(P.yaw)*f-Math.sin(P.yaw)*s)/L*fart/n;for(let i=0;i<n;i++)if(fri(P.x+dx,P.z+dz)){P.x+=dx;P.z+=dz}else if(fri(P.x+dx,P.z))P.x+=dx;else if(fri(P.x,P.z+dz))P.z+=dz;else break}
    else if(sti&&sti.length){const[a,b]=sti[0],dx=a-P.x,dz=b-P.z,L=Math.hypot(dx,dz),v=2.1*dt;if(L<=v){P.x=a;P.z=b;sti.shift()}else{P.x+=dx/L*v;P.z+=dz/L*v;if(L>.35&&!drar){let q=Math.atan2(-dx,-dz)-P.yaw;q=Math.atan2(Math.sin(q),Math.cos(q));P.yaw+=q*Math.min(1,dt*2.4)}}}
    if(!drar){P.yaw+=vYaw*dt;P.pitch+=vPitch*dt;const k=Math.exp(-dt*7);vYaw*=k;vPitch*=k}P.pitch=Math.max(-1.35,Math.min(1.3,P.pitch));const y=gulv(P.x,P.z);P.y+=(y-P.y)*Math.min(1,dt*9);K.position.set(P.x,P.y+P.h,P.z);K.rotation.set(P.pitch,P.yaw,0)}
  K.updateMatrixWorld();if(!oversikt)tegnSpeil();R.render(S,K);tegnKart();
  // senk oppløsningen hvis maskinen ikke holder følge
  tSum+=dt;if(++bilder===50){const f=bilder/tSum;if(f<32&&pr>.8&&!document.hidden){pr=Math.max(.8,pr*.82);storrelse()}bilder=0;tSum=0}}
function storrelse(){const w=innerWidth,h=innerHeight;R.setPixelRatio(pr);R.setSize(w,h,false);K.aspect=w/h;if(!oversikt)K.fov=w<h?82:68;K.updateProjectionMatrix();const s=Math.min(1536,Math.round(Math.min(w,1200)*pr));for(const t of spRT)t.setSize(s,Math.round(s*h/w))}
// ---------- betjening ----------
let drar=null;const peker=new Map();let klyp=0;const strale=new THREE.Raycaster();
// joystick: dra knotten dit du vil gå, lenger ut gir høyere fart
const spak=[0,0];function lagSpak(){const b=$('#spak'),k=b.firstElementChild;let id=null;const sett=(x,y)=>{const l=Math.hypot(x,y),m=Math.min(1,l),g=l?m/l:0;x*=g;y*=g;k.style.transform=`translate(${x*36}px,${y*36}px)`;const d=m<.15?0:1.25;spak[0]=x*d;spak[1]=-y*d},
  flytt=e=>{if(e.pointerId!==id)return;const q=b.getBoundingClientRect();sett((e.clientX-q.left-q.width/2)/36,(e.clientY-q.top-q.height/2)/36)},slipp=e=>{if(e&&e.pointerId!==id)return;id=null;sett(0,0)};
  b.addEventListener('pointerdown',e=>{if(id!==null)return;e.preventDefault();id=e.pointerId;b.setPointerCapture(id);vYaw=vPitch=0;document.body.classList.add('rort');flytt(e)});b.addEventListener('pointermove',flytt);for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,slipp);addEventListener('blur',()=>slipp());
  new ResizeObserver(()=>document.body.style.setProperty('--fot',$('footer').offsetHeight+'px')).observe($('footer'))}
function lagUI(){lagSpak();const c=$('#c');c.addEventListener('pointerdown',()=>document.body.classList.add('rort'),{once:true});
  c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);peker.set(e.pointerId,[e.clientX,e.clientY]);drar={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),lt:performance.now()};vYaw=vPitch=0;if(peker.size===2){const[a,b]=[...peker.values()];klyp=Math.hypot(a[0]-b[0],a[1]-b[1])}});
  c.addEventListener('pointermove',e=>{if(!drar||!peker.has(e.pointerId))return;peker.set(e.pointerId,[e.clientX,e.clientY]);if(peker.size===2){const[a,b]=[...peker.values()],q=Math.hypot(a[0]-b[0],a[1]-b[1]);if(oversikt)O.r=Math.max(9,Math.min(45,O.r*klyp/q));klyp=q;drar.x0=-999;return}const dx=e.clientX-drar.x,dy=e.clientY-drar.y;drar.x=e.clientX;drar.y=e.clientY;if(oversikt){O.yaw-=dx*.006;O.pitch=Math.max(.35,Math.min(1.55,O.pitch+dy*.005));return}const k=K.fov/innerHeight*Math.PI/180*1.15,n=performance.now(),d=Math.max(8,n-drar.lt)/1000;drar.lt=n;P.yaw+=dx*k;P.pitch+=dy*k;vYaw=dx*k/d*.5;vPitch=dy*k/d*.5});
  const slipp=e=>{peker.delete(e.pointerId);if(!drar)return;const d=drar;if(peker.size)return;drar=null;if(performance.now()-d.lt>60)vYaw=vPitch=0;if(e.type==='pointerup'&&Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<7&&performance.now()-d.t<450)trykk(e)};c.addEventListener('pointerup',slipp);c.addEventListener('pointercancel',slipp);
  c.addEventListener('wheel',e=>{e.preventDefault();if(oversikt)O.r=Math.max(9,Math.min(45,O.r*(1+e.deltaY*.001)));else{K.fov=Math.max(28,Math.min(80,K.fov+e.deltaY*.03));K.updateProjectionMatrix()}},{passive:false});
  addEventListener('keydown',e=>{if(e.target.closest('button')&&(e.key==='Enter'||e.key===' '))return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)&&!e.ctrlKey&&!e.metaKey){tast.add(k);e.preventDefault()}if(k==='shift')tast.add(k)});addEventListener('keyup',e=>tast.delete(e.key.toLowerCase()));addEventListener('blur',()=>tast.clear());addEventListener('resize',storrelse);
  const n=$('#rom');for(const id in TITT){const b=document.createElement('button');b.textContent=TITT[id][0];b.dataset.id=id;b.onclick=()=>gaaTil(id);n.append(b)}$('#oversikt').onclick=()=>setOversikt(!oversikt);lagKart()}
function trykk(e){strale.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),K);const o=strale.ray.origin,d=strale.ray.direction;if(d.y>-.02)return;for(const y of NIVAA){const t=(y-o.y)/d.y,x=o.x+d.x*t,z=o.z+d.z*t;if(Math.abs(gulv(x,z)-y)>.06)continue;const q=naermest(x,z,14);if(!q)continue;if(oversikt){setOversikt(false);P.x=OX+q[0]*C;P.z=OZ+q[1]*C;return}sti=finnSti(P.x,P.z,OX+q[0]*C,OZ+q[1]*C);return}}
// ---------- plankart ----------
const kc=$('#kart'),KB=GR.x1-GR.x0+1.2,KH=GR.z1-GR.z0+1.2,KS=Math.min(240/KB,190/KH);let kbg;const kp2=(x,z)=>[(x-GR.x0+.6)*KS,(z-GR.z0+.6)*KS];
function lagKart(){kc.width=KB*KS*2|0;kc.height=KH*KS*2|0;kc.style.aspectRatio=KB+'/'+KH;kbg=document.createElement('canvas');kbg.width=kc.width;kbg.height=kc.height;const g=kbg.getContext('2d');g.scale(2,2);const teg=(p,f)=>{g.fillStyle=f;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...kp2(X(q[0]),Z(q[1]))));g.closePath();g.fill()};for(const id in UTEP)teg(UTEP[id],'rgba(255,255,255,.22)');for(const id in ROM)teg(ROM[id].p,'rgba(255,255,255,.88)');g.fillStyle='rgba(255,255,255,.88)';for(const o of AAPN)if(o.s<=.001&&o.t<2.3){const a=kp2(o.x0,o.z0),b=kp2(o.x1,o.z1);g.fillRect(a[0]-.5,a[1]-.5,b[0]-a[0]+1,b[1]-a[1]+1)}
  kc.addEventListener('click',e=>{const r=kc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*kc.width/2/KS+GR.x0-.6,z=(e.clientY-r.top)/r.height*kc.height/2/KS+GR.z0-.6,q=naermest(x,z,16);if(q){if(oversikt)setOversikt(false);sti=null;P.x=OX+q[0]*C;P.z=OZ+q[1]*C}})}
let forrige='';function tegnKart(){const k=P.x.toFixed(2)+P.z.toFixed(2)+P.yaw.toFixed(2)+oversikt;if(k===forrige)return;forrige=k;const g=kc.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,kc.width,kc.height);g.drawImage(kbg,0,0);if(!oversikt){g.scale(2,2);const[x,y]=kp2(P.x,P.z),a=-Math.PI/2-P.yaw,h=K.fov*K.aspect/2*Math.PI/180*.8;g.fillStyle='rgba(217,140,42,.4)';g.beginPath();g.moveTo(x,y);g.arc(x,y,30,a-Math.min(.75,h),a+Math.min(.75,h));g.fill();g.fillStyle='#d98c2a';g.beginPath();g.arc(x,y,4.2,0,7);g.fill()}
  let id=null;for(const r in ROM)if(inPoly(P.x,P.z,M_(ROM[r].p)))id=r;for(const r in UTEP)if(!id&&inPoly(P.x,P.z,M_(UTEP[r])))id=r;if(H.delrom)id=H.delrom(id,P.x,P.z);if(id!==rom||oversikt!==lagUI.o){rom=id;lagUI.o=oversikt;for(const b of $('#rom').children){const v=!oversikt&&b.dataset.id===id;b.setAttribute('aria-current',v);if(v)$('#rom').scrollTo({left:b.offsetLeft-$('#rom').clientWidth/2+b.offsetWidth/2,behavior:'smooth'})}}}
// kontrollbilde uten knapper: [x,y,z,yaw,pitch,fov] -> data-URL (brukes av skudd.mjs)
async function bilde([x,y,z,yaw,pitch,fov],w=1200,h=800){R.setAnimationLoop(null);R.setPixelRatio(2);R.setSize(w,h,false);for(const t of spRT)t.setSize(w,h);const v=oversikt;if(v)setOversikt(false);K.aspect=w/h;K.near=.06;K.fov=fov||68;K.position.set(x,y,z);K.rotation.set(pitch||0,yaw,0);K.updateProjectionMatrix();K.updateMatrixWorld();tegnSpeil();R.render(S,K);const l=document.createElement('canvas');l.width=w;l.height=h;const g=l.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(R.domElement,0,0,w,h);const d=l.toDataURL('image/jpeg',.9);storrelse();R.setAnimationLoop(ramme);return d}
start().catch(e=>{console.error(e);$('#lasttekst').textContent='Kunne ikke starte 3D-visningen: '+e.message});
