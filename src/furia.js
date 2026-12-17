'use strict';
/* La furia de Cabral. El mundo se apaga y se tiñe de brasa, los enemigos quedan al rojo aun detrás de sus coberturas,
   el arma arde y los golpes casi no lo tocan. `ardor` es lo que se ve: entra de golpe, late, titila al acabarse y se va de a poco. */
const FURIA_DANO=.12; // parte del daño que pasa mientras dura
let ardor=0,latido=0,proxLatido=0,onda=-1;
// Prehecho: un degradado nuevo en pleno combate obliga a la placa a compilar y traba el juego.
const ANILLO=mk(1024,1024,g=>{
 const q=g.createRadialGradient(512,512,230,512,512,512);
 for(const[p,v]of[[0,'255,60,10,0'],[.4,'255,90,20,.35'],[.62,'255,190,90,.8'],[.68,'255,255,255,1'],[.74,'255,170,70,.6'],[1,'255,60,10,0']])q.addColorStop(p,'rgba('+v+')');
 g.fillStyle=q;g.fillRect(0,0,1024,1024);
});
const calma=()=>window.reducedMotion?.35:1;
function encenderFuria(){onda=0;latido=1;proxLatido=.5;shake=Math.max(shake,.8)}
function apagarFuria(){ardor=latido=0;onda=-1}
function pasoFuria(dt){
 const viva=furyT>0,antes=ardor;
 ardor=damp(ardor,viva?furyT<1.5&&!window.reducedMotion?.5+.5*Math.abs(Math.sin(furyT*9)):1:0,viva?10:3.2,dt);
 if(antes>.004&&ardor<=.004)ardor=0;
 latido=Math.max(0,latido-dt*2.5);if(onda>=0&&(onda+=dt)>.9)onda=-1;
 if(viva&&(proxLatido-=dt)<=0){proxLatido=furyT<2?.34:.5;latido=1;SFX.latido(1-furyT/furyDuration())}
}
// Entre el fondo y los soldados: apaga la ciudad para que resalte lo que está vivo.
function mundoFurioso(){
 if(!ardor)return;
 c.globalCompositeOperation='multiply';c.globalAlpha=.74*ardor;c.fillStyle='#7d3a35';c.fillRect(-120,-120,1840,1140);
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 add(()=>{spr(GLOW.calor,800+viewX*.5,sc.base+viewY+10,2300,330,(.2+.12*latido*calma())*ardor);
  for(let i=0;i<6;i++){const u=(time*.16+i*.167)%1;spr(PUFF.fire[i%4],(i*431+90)%1760-80+Math.sin(time+i)*30,sc.base+viewY+10-u*150,180*(1-u*.4),230*(1-u*.4),.1*ardor*Math.sin(Math.PI*u),i+u)}});
}
// Encima de cada enemigo, y otra vez sobre las coberturas para los que están escondidos.
function alRojo(f,legs){
 if(!ardor||f.dead)return;const p=f.pose,a=ardor*f.vis;
 add(()=>{c.globalAlpha=(.34+.22*latido*calma())*a;body(f,legs);c.globalAlpha=1;spr(GLOW.calor,p.hx,(p.hy+p.py)/2,p.s*1.2*f.size,p.s*1.6*f.size,.24*a)});
}
function siluetasFuria(){
 if(ardor<.05)return;
 for(const f of foes)if(!f.dead&&f.pose&&f.cv&&f.h<.5){
  add(()=>{c.globalAlpha=.5*ardor*f.vis;body(f,false);c.globalAlpha=1;spr(GLOW.rojo,f.pose.hx,f.pose.hy,f.pose.s*1.2,f.pose.s*1.2,.55*ardor)});
 }
 for(const f of foes)if(!f.dead&&f.pose){ // dónde duele más
  const {hx,hy,hr}=f.pose,r=Math.max(11,hr*1.5)+3*latido;c.globalAlpha=.8*ardor*f.vis;c.strokeStyle='#ffd86b';c.lineWidth=2;
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;c.beginPath();c.arc(hx,hy,r,a-.32,a+.32);c.stroke()}c.globalAlpha=1;
 }
}
// En el sistema de coordenadas del arma en primera persona.
function armaArdiente(at){
 if(ardor<.03)return;const q=calma();
 add(()=>{
  c.globalAlpha=(.12+.2*latido*q)*ardor;drawEquipment(at);c.globalAlpha=1;
  spr(GLOW.calor,0,150,250,360,(.2+.12*latido*q)*ardor);
  for(let i=0;i<12;i++){ // lenguas que suben por el caño y por los brazos
   const u=(time*(1.25+i%3*.2)+i*.377)%1,brazo=i>5,l=i%2?1:-1,x0=brazo?l*(105+i*9):l*(10+i*5),y0=brazo?340-i*5:225-i*20;
   spr(PUFF.fire[i%4],x0+Math.sin(time*7+i)*7*q,y0-u*(brazo?80:60),(brazo?80:56)*(1-u*.5),(brazo?112:80)*(1-u*.45),.36*ardor*Math.sin(Math.PI*Math.min(1,u*1.2+.1)),i*.7);
  }
  spr(GLOW.oro,0,14,26+14*latido,26+14*latido,.5*ardor);
 });
}
// Último velo, sobre toda la pantalla.
function velosFuria(){
 if(!ardor&&onda<0)return;const q=calma();
 if(ardor>.05&&!window.reducedMotion){ // golpe de aumento con cada latido
  const z=1.018+.03*latido;c.save();c.globalAlpha=(.04+.13*latido)*ardor;c.translate(800,470);c.scale(z,z);c.drawImage(canvas,-800,-470);c.restore();c.globalAlpha=1;
 }
 tint(430-60*latido*q,'34,3,0',.6*ardor);
 add(()=>{
  tint(560,'255,66,10',(.13+.2*latido*q)*ardor);
  for(let i=0;i<30;i++){ // fuego que trepa por los bordes
   const u=(time*(.62+i%5*.09)*(q<1?.4:1)+i*.618)%1,lado=i%2?1:-1,m=(i>>1)/15,k=m**.7; // de las esquinas hacia el centro
   const px=800+lado*(850-k*470),alto=(1-k)**1.8*330+45,g=(1-u*.55)*(190-85*k); // el centro queda libre
   spr(PUFF.fire[i%4],px-lado*u*34+Math.sin(time*3+i*2)*12*q,925-u*alto,g,g*1.4,.5*ardor*Math.sin(Math.PI*Math.min(1,u*1.08+.04)),Math.sin(i)+u*lado*.8);
   spr(GLOW.calor,px-lado*u*30,960-u*alto*.8,g*1.2,g*1.4,.1*ardor*(1-u));
  }
  for(let i=0;i<18;i++){const u=(time*(.3+i%7*.07)+i*.271)%1,px=(i*547)%1600+Math.sin(time*2+i*3)*40;spr(GLOW.oro,px,940-u*980,5+i%4*3,5+i%4*3,ardor*(1-u)*.9)} // chispas
  if(onda>=0){ // estallido al encenderla
   const u=onda/.9,r=2100*(1-(1-u)**3)+40;
   const lado=r*2.7;spr(ANILLO,800,640,lado,lado*.72,(1-u)**1.3*(q<1?.4:1));
   c.globalAlpha=1;
   if(!window.reducedMotion)for(let i=0;i<26;i++){const a=i/26*TAU+Math.sin(i*9)*.2,r0=330+900*u+(i*97)%160;c.globalAlpha=(1-u)**2*.6;line(800+Math.cos(a)*r0,560+Math.sin(a)*r0*.8,800+Math.cos(a)*(r0+420*(1-u)),560+Math.sin(a)*(r0+420*(1-u))*.8,'#ffcf7a',3)}c.globalAlpha=1;
  }
 });
}
// Lo que cae en furia se prende fuego.
function quemar(f,dt){
 if(!f.arde||f.dead>2.6||f.ahogado)return;
 if(Math.random()<dt*15)puff('fire',f.X+rand(-.35,.35)*f.size,Math.max(.1,f.h*rand(.4,1.3)),f.Z-.12,{vx:rand(-.2,.2),vy:rand(.5,1.3),r:rand(.1,.2)*f.size,gr:.3,life:rand(.25,.55),a:.6*(1-f.dead/2.6)});
 if(Math.random()<dt*4)puff('smoke',f.X,f.h+.4,f.Z,{vy:.9,r:.2,gr:.7,life:1.1,a:.4});
}
function impactoFurioso(X,Y,Z){
 if(furyT<=0)return;
 puff('fire',X,Y,Z,{vx:rand(-.6,.6),vy:rand(.2,1),r:.07,gr:.8,life:rand(.12,.22),a:.5});
 for(let i=0;i<5;i++)spark(X,Y,Z,5,'#ffb04a',.4);
}
