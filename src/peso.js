'use strict';
// Parámetros visuales por arma, en el orden del arsenal. No modifican la balística.
const ARMAS_WEB=[
 {retroceso:350,impulso:1,   rebote:.38,humo:.22},
 {retroceso:385,impulso:1.16,rebote:.36,humo:.26},
 {retroceso:205,impulso:.79, rebote:.34,humo:.13},
 {retroceso:285,impulso:1.22,rebote:.32,humo:.21},
 {retroceso:250,impulso:1.09,rebote:.30,humo:.17},
 {retroceso:326,impulso:1.39,rebote:.27,humo:.24}
];

// Los resortes se actualizan con la simulación. Dibujar de nuevo (o para
// el segundo ojo) nunca adelanta una animación.
let zancada=0,inclinacion=0,bajaArma=0,apoyoSacos=1,aterrizaje=0,poseCarga=0;
function reiniciarPostura(){
 zancada=inclinacion=bajaArma=aterrizaje=poseCarga=0;
 apoyoSacos=1;
}
function pasoPostura(dt,dx,terminoRodada){
 const avance=roll>0||terminoRodada||!dt?0:dx;
 const velocidad=avance/(dt||1)/530; // 1: corriendo sin mejoras
 walking+=avance*.029;
 zancada=damp(zancada,Math.min(1,Math.abs(velocidad)),18,dt); // con más piernas da más pasos, no más largos
 inclinacion=damp(inclinacion,clamp(velocidad,-1,1),13,dt);
 bajaArma=damp(bajaArma,recalentada?1:0,7,dt);
 apoyoSacos=damp(apoyoSacos,sacos[tramo(x)]/2,20,dt);
 // El brazo queda libre en el acto para tirar, usar la radio o rodar.
 // El arma termina el trayecto a la postura normal sin saltar un cuadro.
 poseCarga=window.reducedMotion?0:damp(poseCarga,gestoRecarga(),32,dt);
 aterrizaje=terminoRodada?.19:Math.max(0,aterrizaje-dt);
}
const flexionRodada=()=>window.reducedMotion?0:Math.sin(Math.PI*aterrizaje/.19);

// El retroceso usa la solución del resorte amortiguado. Un disparo da
// el mismo recorrido a 30 y 120 Hz, aun cuando coinciden varios impulsos.
function pasoRetroceso(dt){
 const w=Math.sqrt(520-13*13),d=Math.exp(-13*dt),a=Math.cos(w*dt),b=Math.sin(w*dt)/w;
 const previo=kick;
 kick=d*((a+13*b)*previo+b*kickV);
 kickV=d*((a-13*b)*kickV-520*b*previo);
}

// Posición de la empuñadura. Evitar que asome el borde recto del recorte
// al apuntar a las esquinas altas con el arma inclinada.
function encuadreArma(y,giro){
 const largo=wave>=6?350:wave===1?380:410;
 const ancho=wave>=6?322:350;
 const angulo=clamp(giro,-.6,.6);
 const fondo=largo*Math.cos(angulo)-ancho*Math.abs(Math.sin(angulo));
 return Math.max(y,906-fondo);
}

// Solo el impacto de bala que produjo la baja decide la caída. La onda
// expansiva conserva su propio vuelo aunque antes haya habido un tropiezo.
function iniciarCaida(f,{lado,zona,impulso}){
 const masa=f.k.big?.45:1,empuje=impulso*masa;
 f.fall=lado;
 f.vx=f.vx*.52+lado*empuje*(zona==='pierna'?.28:.92);
 f.vz=f.vz*.35+empuje*(zona==='cabeza'?2.1:.75);
 f.leanV=lado*empuje*(zona==='cabeza'?7.5:zona==='torso'?3.2:1);
 if(zona==='pierna'||f.k.big){
  f.rodillas=(zona==='pierna'?.56:.38)*f.size;
  f.fv=1.2;
 }else f.fv=zona==='torso'?.8:0;
}

function gestoImpacto(f){
 const g=f.reaccion;
 if(!g||window.reducedMotion||f.air)return 0;
 const t=f.age-g.inicio;
 if(t>.52)return 0;
 return g.impulso*(f.k.big?.45:1)*smooth(t/.065)*smooth((.52-t)/.39);
}

// Cuando la cadera toca el piso, el impulso arrastra las botas. Una
// rodilla queda doblada si esa pierna cedió. Las botas no atraviesan el suelo.
function reposarPiernas(f,dt){
 const lado=Math.sign(Math.sin(f.to??f.fall));
 f.asentado=Math.min(1,(f.asentado||0)+dt/.31);
 for(let i=0;i<2;i++){
  const pie=f.feet[i],s=i?1:-1;
  const doblada=f.reaccion?.zona==='pierna'&&s===f.reaccion.lado;
  const largo=doblada?.43:s===lado?.72:.61;
  pie.X=damp(pie.X,f.X-lado*largo*f.size,12,dt);
  pie.Z=damp(pie.Z,f.Z+s*.12*f.size,12,dt);
  pie.Y=damp(pie.Y,0,14,dt);
 }
}

// La expulsión se ve a distinta escala en cada cámara. El piso queda
// debajo de la barricada, dentro del encuadre. Se oye solo el primer toque.
const VIDA_VAINA=1.32,GRAVEDAD_VAINA=1900;
function expulsarVaina(){
 const q={tier:timbre(),x:boca[0]+(fpv?70:-11),y:boca[1]+(fpv?105:-6),vx:rand(240,430),vy:rand(-520,-330),r:rand(0,6),vr:rand(-22,22),
  primera:fpv,rebotes:0,life:VIDA_VAINA};
 if(!fpv){q.vx*=.67;q.vy*=.76}
 q.origen=boca.slice();
 q.piso=838+Math.abs(q.vr)*1.7;
 casings.push(q);
}
function pasoVaina(q,dt){
 q.life-=dt;
 if(q.rebotes===2){
  q.vx=damp(q.vx,0,12,dt);q.x+=q.vx*dt;
  q.r=damp(q.r,q.plana,17,dt);
  return;
 }
 q.vy+=GRAVEDAD_VAINA*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.vr*dt;
 if(q.y<q.piso||q.vy<0)return;
 q.y=q.piso;
 if(!q.rebotes)SFX.caseDrop(clamp((q.x-800)/800,-1,1),q.tier);
 q.rebotes++;
 if(window.reducedMotion){q.life=0;return}
 q.vy*=-ARMAS_WEB[q.tier].rebote;q.vx*=.56;q.vr*=-.58;
 if(q.rebotes===2)q.plana=(Math.round(q.r/Math.PI-.5)+.5)*Math.PI;
}

function humoDeBoca(){
 if(window.reducedMotion||furyT>0||heat>.38)return;
 // Las vainas comparten el reloj de la simulación con el humo, incluso en cámara lenta.
 for(const q of casings){
  if(q.primera!==fpv)continue;
  const t=VIDA_VAINA-q.life;
  if(t>.38)continue;
  const u=t/.38,k=fpv?1:.55,r=(33+112*u)*k;
  spr(PUFF.smoke[q.tier%4],q.origen[0]+30*u*k,q.origen[1]-85*u*k,r,r*1.3,
   ARMAS_WEB[q.tier].humo*(1-u)*smooth(u/.16),q.tier+u);
 }
}
