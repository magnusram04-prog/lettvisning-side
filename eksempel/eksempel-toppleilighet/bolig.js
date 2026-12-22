// Eksempelbolig: melder den oppdiktede boligen inn til motoren.
import {settSol} from '../motor/himmel.js';
import {skall,TERRASSE} from './skall.js';import {mobler} from './mobler.js';import {ute} from './ute.js';
settSol(203,31,-20*Math.PI/180); // tidlig ettermiddag på sensommeren
export default{navn:'Eksempelbolig',tittel:'Eksempelbolig i 3D',skall,mobler,ute,leilighet:1,lysstyrke:.88,eks:{gard:.68},start:'stue',midt:[6.4,6],radius:11,oversikt:{r:25.5,yaw:-.55,pitch:1.0,mx:6.4,mz:7.6},hav:-75.6,nett:[-1,-1],
 titt:{stue:['Stue',5.05,8.5,.97,-.14],spis:['Spisestue',4.3,5.35,1.05],kjokken:['Kjøkken',4.3,4.35,.72],terrasse:['Takterrasse',6.1,10.85,2.05],entre:['Entré',6.1,.5,3.04,-.07],sov1:['Hovedsoverom',8.3,8.05,-1.98],bad1:['Hovedbad',9.8,7.2,-.85],gard:['Garderobe',8.4,7.35,0],sov2:['Barnerom',9.75,2.8,-.95],bad2:['Bad',8.86,.8,2.76,-.3],vask:['Vaskerom',11.35,3.5,-2.78,-.27]},
 ute_flater:{terrasse:TERRASSE},delrom:(id,x,z)=>id==='stue'?(z<3?'kjokken':z<5.4&&x<5?'spis':id):id==='hall'?'entre':id,
 probe:{stue:[3.6,1.35,7.2],hall:[6,1.35,2.6]},probeUte:[2.5,2,16],
 gulv:(x,z)=>z>10.2&&x<7.2?-.03:0,nivaa:[0,-.03],
 ganger:A=>A.filter(o=>o.s<=.16&&o.t>1.8&&!(o.x0<0||o.z0<0)).map(o=>o.x0===2.95?{...o,x0:3.05,x1:6.65}:o)};
