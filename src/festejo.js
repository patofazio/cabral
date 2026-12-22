'use strict';
/* El final: Cabral baja el arma, saca un asta de la mochila y alza la bandera mientras amanece.
   Tres poses de Nano Banana (arte/nano-banana/FESTEJO.md). El asta y el paño los dibuja el juego.
   El mundo sigue vivo: lluvia, aviones, papelitos y fuegos sobre la Rosada. Después entra la placa. */
const Festejo=(()=>{
 const T=8.4,SACA=1,ALZA=1.75,ALTO=350,PIE=884;
 let f=null;
 // vivo(dt): lo que el nivel quiere seguir moviendo mientras tanto.
 function empezar(fin,vivo){
  if(typeof VR!=='undefined'&&VR.estado?.().activo)return fin();
  const vista=vistaPrevia??fpv;furyT=0;vistaPrevia=null;fpv=false;corte=roll=hurt=slow=0;keys.clear();
  f={t:0,vivo,papeles:Array.from({length:190},(_,i)=>({x:rand(-60,1660),y:rand(-1100,-20),v:rand(110,215),a:rand(0,TAU),r:rand(8,16),col:['#8fd0f5','#f7f4ea','#8fd0f5','#f7f4ea','#ffd75a'][i%5]})),fuego:.5,hecho:0};
  Misiones.cine({T,festejo:true,minimo:1.6,paso,dibujar,fin(){f=null;fpv=vista;SFX.murmullo(0);fin()}});document.body.dataset.cine='festejo';
 }
 function paso(t,dt){
  f.t=t;f.vivo?.(dt);time+=dt;camera(dt);stepFx(dt);tickJets(dt);
  const en=s=>t>=s&&t-dt<s;
  if(en(.25))SFX.armor();
  if(en(SACA))SFX.toss();
  if(en(ALZA)){SFX.despeje();SFX.whiz(0);SFX.music(true,'win',0);shake=.25;vibrar(.7,300)}
  if(en(ALZA+.2))SFX.murmullo(1);
  shake=Math.max(0,shake-dt*1.4);
  if(t<ALZA||window.reducedMotion)return;
  for(const p of f.papeles){p.y+=p.v*dt;p.a+=dt*4;p.x+=Math.sin(p.a*.7)*34*dt}
  if((f.fuego-=dt)<=0&&t<T-1.2){ // fuegos sobre la Rosada
   f.fuego=rand(.55,.95);const lado=f.hecho++%2?1:-1,X=lado*rand(2.5,9),Y=rand(7.5,10.5),col=pick(['#9bdcff','#ffffff','#ffd75a']);
   lights.push({X,Y,Z:22,r:15,life:.35,max:.35});SFX.boom(lado*.5,.22);
   for(let i=0;i<46;i++){const a=i/46*TAU,v=rand(2.6,4.6);fx.push({k:'spark',X,Y,Z:22,vx:Math.cos(a)*v,vy:Math.sin(a)*v+1,vz:0,col:i%3?col:'#fff',life:rand(.8,1.5),max:1.5,g:2.6})}
  }
 }
 // El mundo se acerca apenas, anclado arriba para no perder la Rosada. Cabral, que está más cerca, crece más.
 function camara(){
  if(!f||window.reducedMotion)return;
  const z=1+.05*smooth(f.t/1.8)+.006*Math.max(0,f.t-1.8);
  c.translate(800,40);c.scale(z,z);c.translate(-800,-40);
 }
 function cerca(){
  const u=window.reducedMotion?1:smooth(f.t/1.8),z=1+.34*u,px=clamp(x,60,1540);
  c.translate(clamp(lerp(px,800,.45*u),330,1330),lerp(PIE,962,u));c.scale(z,z);c.translate(-px,-PIE);
 }
 const PANO=mk(480,300,g=>{
  g.fillStyle='#74b9e6';g.fillRect(0,0,480,300);g.fillStyle='#f6f3e9';g.fillRect(0,100,480,100);
  g.translate(240,150);g.fillStyle='#e8a92c';
  for(let i=0;i<32;i++){g.save();g.rotate(i*TAU/32);g.beginPath();
   if(i%2){g.moveTo(-3,-20);g.quadraticCurveTo(5,-29,-1,-34);g.quadraticCurveTo(-4,-39,1,-43);g.quadraticCurveTo(6,-35,4,-29);g.quadraticCurveTo(7,-24,3,-19)}
   else{g.moveTo(-4,-19);g.lineTo(0,-46);g.lineTo(4,-19)}
   g.fill();g.restore()}
  const s=g.createRadialGradient(-5,-6,2,0,0,23);s.addColorStop(0,'#ffe489');s.addColorStop(1,'#e59f22');
  g.fillStyle=s;g.beginPath();g.arc(0,0,22,0,TAU);g.fill();g.strokeStyle='#a86a12';g.lineWidth=1.6;g.stroke();
  g.fillStyle='#7d4c0c';for(const l of [-1,1]){g.beginPath();g.arc(l*7,-4,2,0,TAU);g.fill()}g.beginPath();g.moveTo(0,-2);g.lineTo(-2,5);g.lineTo(2,5);g.fill();g.fillRect(-6,10,12,1.8);
 });
 // El paño nace en el asta y la onda crece hacia la punta. Coordenadas del asta: y negativa hacia el tope.
 function pano(largo,ancho,alto,abre){
  const n=80,w=ancho*abre/n,quieto=window.reducedMotion,t=f.t;let px=0;
  const y0=-largo+12,onda=u=>quieto?Math.sin(2-u*5)*7*u:(Math.sin(t*7.2-u*6.4)*13+Math.sin(t*11.3-u*11)*3.5)*(.12+u);
  for(let i=0;i<n;i++){
   const u=i/n,y=onda(u)+u*u*alto*.2+(1-abre)*u*alto*.8,luz=quieto?0:Math.cos(t*7.2-u*6.4)*(.25+u*.75),h=alto*(1-.05*u);
   c.drawImage(PANO,i*480/n,0,480/n,300,px-w-.6,y0+y,w+1.2,h);
   c.fillStyle=luz>0?`rgba(8,20,48,${.42*luz})`:`rgba(255,240,205,${-.3*luz})`;c.fillRect(px-w-.6,y0+y,w+1.2,h);
   px-=w;
  }
 }
 function asta(largo){
  c.lineCap='round';c.strokeStyle='#1a0f08';c.lineWidth=8;c.beginPath();c.moveTo(0,8);c.lineTo(0,-largo);c.stroke();
  c.strokeStyle='#9a6a3c';c.lineWidth=4.6;c.stroke();c.strokeStyle='#e2b27a';c.lineWidth=1.4;c.beginPath();c.moveTo(-1.2,6);c.lineTo(-1.2,-largo);c.stroke();
  c.fillStyle='#f2c14a';c.strokeStyle='#3a2408';c.lineWidth=1.8;c.beginPath();c.moveTo(0,-largo-22);c.lineTo(5.5,-largo-8);c.lineTo(0,-largo+2);c.lineTo(-5.5,-largo-8);c.closePath();c.fill();c.stroke();
 }
 function jugador(){
  const t=f.t,quieto=window.reducedMotion,llega=smooth(t/.28);cerca();
  if(llega<1){c.save();c.globalAlpha=1-llega;player();c.restore()}
  const i=t<SACA?0:t<ALZA?1:2,desde=[0,SACA,ALZA][i],e=clamp((t-desde)/.16,0,1);
  const festeja=i===2&&!quieto?Math.abs(Math.sin((t-ALZA)*4.1))*7*smooth((t-ALZA-.5)/.4):0;
  const pose=(k,a)=>{
   if(a<=0)return;
   c.save();c.globalAlpha=a*llega;c.translate(x,PIE-(k===2?festeja:0));
   const s=ALTO/HOJAS.festejo.k,respira=quieto?1:1+.006*Math.sin(t*3.2);c.scale(1,respira);
   if(k===2){
    const q=HOJAS.festejo.c[2],b=quieto?1:1-Math.exp(-(t-ALZA)*7)*Math.cos((t-ALZA)*13);
    c.save();c.translate((q[6]-q[4])*s,(q[7]-q[5])*s);c.rotate(lerp(-1.15,.12+(quieto?0:.05*Math.sin(t*4.1)),b));
    pano(196,236,142,quieto?1:smooth((t-ALZA-.12)/.5));asta(196);c.restore();
   }
   cuadroHoja('festejo',k,0,0,ALTO);c.restore();
  };
  spr(GLOW.negro,x,PIE-4,230,40,.8*llega);
  if(i&&e<1)pose(i-1,1-e);
  pose(i,i?e:1);
  // Filo dorado del amanecer.
  if(i===2)add(()=>spr(GLOW.oro,x-30,PIE-ALTO-60,520,420,.16));
 }
 function dibujar(t){
  const quieto=window.reducedMotion;
  if(t>ALZA&&!quieto){
   c.save();
   for(const p of f.papeles){if(p.y<-12||p.y>912)continue;c.save();c.translate(p.x,p.y);c.rotate(p.a);c.scale(1,Math.cos(p.a*1.7));c.fillStyle=p.col;c.fillRect(-p.r/2,-p.r*.3,p.r,p.r*.6);c.restore()}
   c.restore();
  }
  const u=clamp((t-ALZA-.45)/.18,0,1);
  if(u>0){
   const z=quieto?1:lerp(1.9,1,smooth(u))*(1+.012*Math.sin(t*6));
   c.save();c.globalAlpha=u;c.translate(800,132);c.rotate(-.035);c.scale(z,z);c.textAlign='center';c.lineJoin='round';
   c.font="italic 112px Impact,'Arial Narrow',sans-serif";c.lineWidth=20;c.strokeStyle='#07101c';c.strokeText('¡VIVA LA PATRIA!',0,0);
   const g=c.createLinearGradient(0,-92,0,10);g.addColorStop(0,'#8fd4fb');g.addColorStop(.34,'#8fd4fb');g.addColorStop(.36,'#fffdf4');g.addColorStop(.68,'#fffdf4');g.addColorStop(.7,'#8fd4fb');g.addColorStop(1,'#8fd4fb');
   c.fillStyle=g;c.fillText('¡VIVA LA PATRIA!',0,0);c.restore();
  }
  if(t>2.6){c.save();c.globalAlpha=smooth((t-2.6)/.4)*.85;c.font='bold 16px Consolas,monospace';c.textAlign='right';c.lineWidth=4;c.strokeStyle='#07101c';const s='▶ '+boton('saltear')+' · CONTINUAR';c.strokeText(s,1548,800);c.fillStyle='#e6eef4';c.fillText(s,1548,800);c.restore()}
 }
 return {empezar,camara,jugador,get activo(){return !!f&&Misiones.enCine()}};
})();
