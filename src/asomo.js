'use strict';
/* Tirar agachado. Con el gatillo apretado, Cabral levanta el torso y apoya el arma sobre los sacos; al soltarlo se vuelve a esconder.
   Asomado pierde parte del resguardo: las balas entran, pero con menos daño. Sin balas o recargando se queda abajo.
   asoma manda en las reglas (lineal, parejo a cualquier velocidad de cuadros); asomo es lo que se ve, con resorte. */
const ASOMA_TIRA=.95,ASOMA_DANO=.5;
const asomado=()=>cover>.55&&asoma>.45;
const bajoSacos=()=>agache*(1-.68*asomo); // cuánto tapan los sacos en primera persona
const postura=()=>clamp(agache,0,1.1)*asomo; // 1: agachado y con el arma afuera
function pasoAsomo(dt){
 const puede=cover>.2&&roll<=0&&reload<=0&&!transition&&!muerte&&(ammo>0&&!recalentada||furyT>0);
 // un respiro antes de bajar: con tiros sueltos no sube y baja a cada gatillazo
 sosten=puede&&keys.has('fire')?.24:roll>0||reload>0?0:Math.max(0,sosten-dt);
 asoma=clamp(asoma+dt*(sosten>0?7.5:-7),0,1);
 if(window.reducedMotion){asomo=asoma;asomoV=0;return}
 const n=Math.ceil(dt/.009);for(let i=0;i<n;i++){const h=dt/n;asomoV+=((asoma-asomo)*760-asomoV*36)*h;asomo+=asomoV*h}
}
// El fogonazo a ras de los sacos levanta tierra y los hace temblar.
function polvoDeSacos(){
 if(!sacos[tramo(x)])return;
 const px=fpv?boca[0]:x+50,Y=worldY(fpv?793-bajoSacos()*326+10:724,NEARZ),r=fpv?1:.55;
 for(const s of[-1,1])puff('dust',worldX(px+s*rand(20,110)*r,NEARZ),Y,NEARZ,{vx:s*rand(.25,.6)*r,vy:rand(.05,.2),r:.035*r,gr:.42*r,life:rand(.3,.5),a:.5});
 for(let i=0;i<3&&fx.length<460;i++)fx.push({k:'chip',X:worldX(px+rand(-90,90)*r,NEARZ),Y,Z:NEARZ,vx:rand(-.5,.5),vy:rand(.35,1.1),vz:0,r:rand(.002,.006),col:pick(ARENA),rot:0,vr:8,life:.45,max:.45});
 temblor=1;
}
