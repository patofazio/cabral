'use strict';
/* Lo que comparten todos los jefes, sean un enemigo a pie, una ventana, un vehículo o el helicóptero:
   la barra con sus fases, los avisos de cambio de fase y el remate con su sello.
   Una misión declara el suyo con jefe() → {clave, vida 0..1, cortes, abierto} mientras esté en pie. */
const Jefes=(()=>{
 const SELLO=2.3;
 let caida=null,vista=null;
 function actual(){
  if(boss){
   const ira=boss.phase===4;
   return {clave:boss.kind,vida:boss.accion==='retorno'?cargaNucleo(boss):boss.hp/boss.max,abierto:!!boss.exhausted,ira,cortes:boss.kind==='jefe'&&!ira?[.65,.3]:[]};
  }
  return Misiones.jefe();
 }
 function hud(){
  const el=$('#boss'),j=actual();
  if(el.hidden!==!j)el.hidden=!j;
  if(!j){vista=null;return}
  const k=FICHAS[j.clave];
  if(vista!==j.clave){
   vista=j.clave;$('#bossName').textContent=k.nombre.replace(/^(EL|LA) (?=COMANDANTE|CAPITÁN)/,'');
   el.style.setProperty('--filete',k.luz);el.classList.toggle('commander',j.clave==='jefe');
   const marcas=el.querySelectorAll('.phase');
   marcas.forEach((m,i)=>{const c=j.cortes?.[i];m.hidden=c===undefined;if(c!==undefined)m.style.left=c*100+'%'});
   el.classList.remove('entra');void el.offsetWidth;el.classList.add('entra');
  }
  el.classList.toggle('ira',!!j.ira);el.classList.toggle('abierto',!!j.abierto);
  const w=(clamp(j.vida,0,1)*100).toFixed(1)+'%';
  if($('#boss i').style.width!==w){$('#boss i').style.width=w;$('#boss u').style.width=w}
 }
 // Cambio de fase: la barra salta, un destello y una frase del jefe por la radio interceptada.
 function fase(frase,quien='LEGIÓN · INTERCEPTADA'){
  const el=$('#boss');el.classList.remove('salta');void el.offsetWidth;el.classList.add('salta');
  SFX.fase();shake=Math.max(shake,.4);if(!window.reducedMotion)lightning=Math.max(lightning,.7);
  if(frase)Misiones.hablar(frase,quien,true);
 }
 // El remate: cámara lenta, onda y sello con el nombre. La oleada espera a que termine para cerrarse.
 function remate(clave,{X=0,Y=1,Z=14}={}){
  if(caida)return;
  caida={clave,t:0,golpe:false};
  shake=Math.max(shake,.7);if(!window.reducedMotion)slow=Math.max(slow,clave==='jefe'?1.5:.95);
  lights.push({X,Y,Z,r:16,life:.6,max:.6});fx.push({k:'ring',X,Y,Z,r:.4,gr:22,life:.45,max:.45});
  for(let i=0;i<26;i++)spark(X,Y,Z-.3,6.5,pick(['#fff',FICHAS[clave].luz,'#ffcf7a']),.9);
  SFX.remate();vibrar(.8,260);
  if(clave==='capitan')for(const f of foes)if(!f.dead){f.stag=1.1;release(f)} // sin la voz de mando quedan desorientados
  // El Comandante no se apaga de golpe: el núcleo descarga rayos y recién después revienta.
  if(clave==='jefe')for(let i=0;i<7;i++)late.push({t:.08+i*.12,fn(){
   SFX.lock(rand(-.4,.4));lights.push({X,Y:1.4,Z,r:9,life:.12,max:.12});
   for(let n=0;n<9;n++)spark(X+rand(-.5,.5),rand(.5,2),Z-.3,7,pick(['#fff','#7befff']),.5);
  }});
  if(clave==='jefe')for(const [t,q] of [[.95,1.1],[1.25,1.4],[1.6,1.9]])late.push({t,fn(){
   boomFx(X+rand(-.7,.7),rand(.6,1.8),Z-.2,q);SFX.boom(0,q*.7);shake=1;lightning=window.reducedMotion?0:1;
   for(let i=0;i<8;i++)puff('smoke',X+rand(-1,1),rand(.3,1.6),Z,{vy:rand(1,3),r:rand(.5,.9),gr:1.8,life:rand(1.4,2.4),a:.7});
  }});
 }
 function paso(dt){
  if(!caida)return;
  caida.t+=dt;
  if(!caida.golpe&&caida.t>.5){caida.golpe=true;SFX.sello()}
  if(caida.t>=SELLO)caida=null;
 }
 const limpiar=()=>{caida=null;vista=null};
 // Tira de imprenta con el nombre y un sello rojo que cae encima. Arriba, lejos de la mira.
 function dibujar(){
  if(!caida)return;
  const quieto=window.reducedMotion,t=caida.t,k=FICHAS[caida.clave],a=smooth((t-.12)/.2)*smooth((SELLO-t)/.25);
  if(a<=0)return;
  c.save();c.globalAlpha=a;c.translate(800-(quieto?0:(1-smooth((t-.12)/.24))*260),222);c.rotate(-.03);
  c.font="italic 74px Impact,'Arial Narrow',sans-serif";c.textAlign='center';
  const w=Math.max(420,c.measureText(k.nombre).width+96),tira=(m,y,h,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(-w/2-m-10,y);c.lineTo(w/2+m+14,y-4);c.lineTo(w/2+m-10,y+h);c.lineTo(-w/2-m-26,y+h+3);c.fill()};
  tira(10,-60,112,'#050d18');tira(3,-55,101,k.luz);tira(0,-54,92,'#0b1523');
  c.fillStyle='#fff1d3';c.fillText(k.nombre,-4,20);
  const s=clamp((t-.42)/.12,0,1);
  if(s>0){
   const z=quieto?1:lerp(2.4,1,s*s);
   c.translate(w/2-120,54);c.rotate(-.07);c.scale(z,z);c.globalAlpha=a*s;
   c.font="34px Impact,'Arial Narrow',sans-serif";const q=c.measureText('FUERA DE COMBATE').width/2+20;
   c.fillStyle='#b42f18';c.fillRect(-q,-27,q*2,54);c.strokeStyle='#ffdf9f';c.lineWidth=3;c.strokeRect(-q+5,-22,q*2-10,44);
   c.fillStyle='#ffdf9f';c.fillText('FUERA DE COMBATE',0,13);
  }
  c.restore();
 }
 return {actual,hud,fase,remate,paso,limpiar,dibujar,get festeja(){return !!caida}};
})();
