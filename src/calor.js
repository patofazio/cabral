'use strict';
/* Temperatura de las armas automáticas. Cada tiro calienta; soltar el gatillo enfría, y recargar enfría más rápido.
   Al llegar a 1 el arma se traba y no vuelve a tirar hasta bajar a CALOR_LISTA. Las pistolas no se recalientan y en furia no cuenta.
   heat es la temperatura (0 a 1) y vale para todo: reglas, sonido, color del caño, humo, mira y medidor. */
const CALOR_LISTA=.3,ENFRIA=.55,ENFRIA_TRABADA=.34,ESPERA_FRIO=.15; // en ráfagas cortas se puede tirar sin parar
const AGUANTE=[0,0,4.6,4.8,5.4,6.6]; // segundos de fuego continuo hasta trabarse, por arma
let recalentada=false,reposo=0,proxSiseo=0,avisoCalor=false;
const automatica=()=>wave>=3;
// Caliente, el mecanismo se pone pesado: al límite tira casi a la mitad de velocidad.
const pesadez=()=>automatica()&&furyT<=0?1+.85*smooth((heat-.3)/.7):1;
function enfriarDeGolpe(){heat=0;recalentada=avisoCalor=false}
function calentar(){ // un tiro
 reposo=ESPERA_FRIO+weapon().interval*pesadez();if(!automatica()||furyT>0)return;
 heat=Math.min(1,heat+weapon().interval/AGUANTE[Math.min(wave,6)-1]);
 if(heat>.72&&!avisoCalor){avisoCalor=true;SFX.calorAviso()}
 if(heat>=1&&!recalentada){
  recalentada=true;SFX.recalentar();vibrar(.8,260);shake=Math.max(shake,.3);kickV+=220;
  const [a,b]=boca;for(let i=0;i<12;i++)puff('water',worldX(a+rand(-12,12),NEARZ),worldY(b+rand(0,60),NEARZ),NEARZ,{vx:rand(-.35,.35),vy:rand(.3,.9),r:.04,gr:rand(.3,.6),life:rand(.5,1.1),a:.5});
 }
}
function pasoCalor(dt){
 reposo-=dt;proxSiseo-=dt;
 if(furyT>0)enfriarDeGolpe();
 else if(reposo<=0)heat=Math.max(0,heat-dt*(recalentada?ENFRIA_TRABADA:ENFRIA)*(reload>0?1.5:1));
 if(heat<.55)avisoCalor=false;
 if(recalentada&&heat<=CALOR_LISTA){recalentada=false;SFX.armaLista(timbre())}
 if(heat>.5&&proxSiseo<=0){proxSiseo=recalentada?rand(.09,.22):rand(.1,.16);if(recalentada||keys.has('fire'))SFX.siseo(heat,recalentada)}
 // humo: un hilo al principio, una columna cuando está trabada
 if(heat>.38&&Math.random()<dt*(recalentada?46:26*heat)){
  const [a,b]=boca,k=fpv?1:.45;
  puff(recalentada?'water':'smoke',worldX(a+rand(-9,9)*k,NEARZ),worldY(b+rand(0,fpv?90:8),NEARZ),NEARZ,{vx:rand(-.08,.08),vy:rand(.35,.7),r:.016*k,gr:(.12+.2*heat)*k,life:rand(.5,1.1),a:.16+.3*heat});
 }
}
function gatilloTrabado(){if(gatillado)return;gatillado=true;gatillo=.25;kickV+=40;SFX.trabada(timbre())}

// ───────── cómo se ve ─────────
const brasaDelCano=[]; // el dibujo del arma recortado al caño y teñido: blanco en la boca, rojo hacia el cajón
function brasa(n=Math.min(wave,6)){
 return brasaDelCano[n]??=mk(200,300,g=>{
  g.beginPath();for(const[a,b]of n>=6?[[84,0],[116,0],[132,60],[150,130],[150,205],[50,205],[50,130],[68,60]]:[[78,0],[122,0],[150,118],[166,215],[34,215],[50,118]])g.lineTo(a,b+20);g.closePath();
  g.save();g.clip();g.translate(100,20);if(n>=6)g.drawImage(IMG.sprites,0,609,765,415,-322,0,644,350);else g.drawImage(equipoCache[n]??=buildEquipment(n),-380,-18);g.restore();
  g.globalCompositeOperation='source-atop';const q=g.createLinearGradient(0,20,0,235);
  for(const[p,k]of n>=6?[[0,'#fff3c4'],[.16,'#ffc04a'],[.42,'#ff6a1c'],[.72,'#d3230aa0'],[1,'#7a0a0000']]:[[0,'#ffb347'],[.14,'#ff6a1c'],[.45,'#d8280c'],[1,'#7a0a0000']])q.addColorStop(p,k);
  g.globalAlpha=n>=6?.9:.62;g.fillStyle=q;g.fillRect(0,0,200,300);
  // se apaga hacia el cajón
  g.globalCompositeOperation='destination-in';g.globalAlpha=1;const r=g.createLinearGradient(0,120,0,232);r.addColorStop(0,'#000');r.addColorStop(1,'#0000');g.fillStyle=r;g.fillRect(0,0,200,300);
 });
}
function canoAlRojo(){ // en el sistema del arma en primera persona
 if(heat<.2||!automatica())return;
 const u=smooth((heat-.2)/.8),t=recalentada?.82+.18*Math.sin(time*17)*calma():1;
 add(()=>{c.globalAlpha=u*t;c.drawImage(brasa(),-100,-20);if(heat>.6&&wave>=6){c.globalAlpha=(heat-.6)*1.5*t;c.drawImage(brasa(),-100,-20)}c.globalAlpha=1;
  spr(GLOW.calor,0,56,120+130*u,210+90*u,.5*u*t)});
}
function canoAlRojoLejos(){ // tercera persona
 if(heat<.3||!automatica())return;
 const u=(heat-.3)/.7,[a,b]=boca;add(()=>{spr(GLOW.calor,a-6,b+3,52+26*u,40+20*u,.75*u);spr(GLOW.naranja,a-4,b+2,20+10*u,11+5*u,u*(recalentada?.7+.3*Math.sin(time*17):.8))});
}
function arcoDeCalor(){ // alrededor de la mira
 if(heat<.3||reload>0||!automatica())return;
 const a=clamp((heat-.3)*5,0,1),traba=recalentada,col=traba?(Math.sin(time*16)>-.2?'#ff3b22':'#ffb199'):heat>.72?'#ff6a2c':'#ffce4c',de=Math.PI*.75,largo=Math.PI*1.5;
 c.save();c.globalAlpha=a;c.lineCap='round';
 c.strokeStyle='#000a';c.lineWidth=8;c.beginPath();c.arc(0,0,44,de,de+largo);c.stroke();c.strokeStyle='#ffffff2e';c.lineWidth=4;c.stroke();
 c.strokeStyle=col;c.lineWidth=5;c.beginPath();c.arc(0,0,44,de,de+largo*heat);c.stroke();
 if(traba){const m=de+largo*CALOR_LISTA;c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(Math.cos(m)*37,Math.sin(m)*37);c.lineTo(Math.cos(m)*52,Math.sin(m)*52);c.stroke()} // hasta acá tiene que bajar
 c.restore();
}
function medidorCalor(){
 const e=$('#calor');e.hidden=!automatica();if(e.hidden)return;
 e.firstElementChild.style.width=heat*100+'%';e.className=recalentada?'trabada':heat>.72?'alto':'';
}
