'use strict';
/* La Legión pelea en grupo: uno cubre al que avanza, el Capitán da órdenes distintas y, si caen varios juntos,
   los demás se agachan. Todo se anuncia con un grito en un globito y deja tiempo para responder. */
const Escuadra=(()=>{
 const DURA=1.5,PAUSA_REPLIEGUE=9;
 let gritos=[],caidas=[],repliegueT=0;
 function limpiar(){gritos=[];caidas=[];repliegueT=0}
 function gritar(f,texto,jefe=false){
  gritos=gritos.filter(g=>g.f!==f).slice(-2);gritos.push({f,texto,t:0,jefe});
  if(!jefe)SFX.grito(panOf(f.X));
 }
 const libre=f=>!f.dead&&!f.k.big&&!f.tarea&&f.st==='hide'&&f.cv?.hp>0;
 // El que avanza pide ayuda: un compañero tira largo y con mala puntería para que agaches la cabeza.
 function cubrir(f){
  if(Math.random()>1/dif().reaccion)return; // en Recluta se olvidan más seguido
  const o=foes.filter(o=>o!==f&&o.kind==='soldado'&&libre(o)).sort((a,b)=>Math.abs(b.X-f.X)-Math.abs(a.X-f.X))[0];
  if(!o||!take(o))return;
  gritar(f,'¡CUBRIME!');f.espera=.6;asomarse(o);o.cubre=true;o.burst=9;o.tm=.35*dif().reaccion;
 }
 // Órdenes del Capitán. Se eligen al levantar el brazo, para que el grito llegue antes que el ataque.
 const ORDENES={fuego:'¡FUEGO A DISCRECIÓN!',granadas:'¡GRANADAS!',avancen:'¡AVANCEN!'};
 function elegir(f){
  const quietos=foes.filter(libre),opciones=['fuego'];
  if(quietos.some(o=>o.kind==='granadero')||escondido>1)opciones.push('granadas');
  if(quietos.length>1&&freeCovers().length)opciones.push('avancen');
  const otras=opciones.filter(o=>o!==f.orden);f.orden=pick(otras.length?otras:opciones);gritar(f,ORDENES[f.orden],true);
 }
 function ordenar(f){
  const quietos=foes.filter(o=>o!==f&&libre(o));SFX.silbato(panOf(f.X));
  if(f.orden==='granadas'){
   ordenT=1.2;
   quietos.sort((a,b)=>(b.kind==='granadero')-(a.kind==='granadero')).slice(0,2).forEach((o,i)=>{o.nadeCd=0;o.tm=.05+i*.55}); // de a una, para poder rodar o devolverla
  }else if(f.orden==='avancen'){
   ordenT=2;let n=0;
   for(const o of quietos){if(n<2&&o.kind==='soldado'&&relocate(o,true)){o.apuro=1.6;n++}else o.tm=Math.min(o.tm,rand(.1,.6))}
  }else ordenDeAtaque(f);
 }
 // Tres bajas casi seguidas: los que quedan se cubren y te dan un respiro.
 function baja(f){
  if(f.kind==='capitan'){const o=foes.find(o=>o!==f&&!o.dead&&!o.k.big);if(o)gritar(o,'¡CAYÓ EL CAPITÁN!');return}
  caidas=caidas.filter(t=>time-t<2.4);caidas.push(time);
  if(caidas.length<3||repliegueT>0||boss)return;
  const vivos=foes.filter(o=>o!==f&&!o.dead&&!o.k.big&&!o.tarea&&o.cv?.hp>0&&['hide','peek'].includes(o.st));
  if(!vivos.length)return;
  repliegueT=PAUSA_REPLIEGUE;caidas=[];gritar(vivos[0],'¡A CUBIERTO!');
  for(const o of vivos){release(o);o.st='hide';o.burst=0;o.lock=0;o.cubre=false;o.tm=rand(1.5,2.5)*dif().descanso}
 }
 function paso(dt){
  repliegueT=Math.max(0,repliegueT-dt);
  for(const g of gritos)g.t+=dt;
  gritos=gritos.filter(g=>g.t<DURA&&!g.f.dead);
 }
 function dibujar(){
  if(!gritos.length)return;
  c.save();c.textAlign='center';c.lineJoin='round';
  for(const g of gritos){
   const p=g.f.pose;if(!p||p.hx<20||p.hx>1580)continue;
   const u=window.reducedMotion?1:smooth(g.t/.12),a=Math.min(1,(DURA-g.t)/.25);
   c.font='italic '+(g.jefe?23:18)+"px Impact,'Arial Narrow',sans-serif";
   const w=c.measureText(g.texto).width+22,h=g.jefe?34:28,x=clamp(p.hx,w/2+12,1588-w/2),y=Math.max(150,p.hy-p.hr*1.9-h);
   c.save();c.globalAlpha=a;c.translate(x,y);c.scale(lerp(.6,1,u),lerp(.6,1,u));
   c.beginPath();c.moveTo(-w/2,-h/2);c.lineTo(w/2+4,-h/2-3);c.lineTo(w/2,h/2);c.lineTo(8,h/2);c.lineTo(clamp(p.hx-x,-w/2+6,w/2-6),h/2+12);c.lineTo(-8,h/2);c.lineTo(-w/2-4,h/2+2);c.closePath();
   c.lineWidth=5;c.strokeStyle='#0b1018';c.stroke();c.fillStyle=g.jefe?'#ffcc56':'#fff1d3';c.fill();
   c.fillStyle=g.jefe?'#7d1a0d':'#14202d';c.fillText(g.texto,0,g.jefe?8:7);c.restore();
  }
  c.restore();
 }
 return {limpiar,gritar,cubrir,elegir,ordenar,baja,paso,dibujar,get gritos(){return gritos.map(g=>g.texto)}};
})();
