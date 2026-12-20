'use strict';
/* Misión especial de Constitución: «Último tren».
   Oleada 1 · Recuperar los accesos: despejar las entradas al andén.
   Oleada 2 · Cubrir la evacuación: el embarque avanza mientras los accesos oeste y este estén libres.
             Escuderos con pavés corren a plantarse frente a un arco y lo cortan hasta que caen.
             Llegan en escuadras seguidas, sin pausas largas, hasta que sube el último pasajero.
   Oleada 3 · Proteger la partida (Alpha 3). Por ahora conserva el despeje clásico. */
const UltimoTren=(()=>{
 const ACCESOS=[{nombre:'OESTE',arco:0},{nombre:'ESTE',arco:2}];
 const DURACION={recluta:40,soldado:45,heroico:50};
 // La presión es constante pero nunca infinita: como mucho cuatro asaltantes en pie, una escuadra
 // cada 3 s y ninguna después del último pasajero. El total queda atado a la duración del embarque.
 const MAX_ESCUADRAS=16,MAX_ASALTO=4,PAUSA=3;
 let o2=null;
 const duracion=()=>DURACION[opciones.dificultad]||45;
 // Punto frente al arco, en la última franja de piso antes de la fachada.
 function puntoAcceso(i,desvio=0){
  const Z=Math.min(20.4,fondo()-.4),[cx]=ARCOS_ANDEN[ACCESOS[i].arco];
  return [(cx-800)*Z/F+desvio,Z];
 }
 const asaltantes=i=>foes.filter(f=>!f.dead&&f.tarea&&(i===undefined||f.tarea.acceso===i));
 const cortado=i=>asaltantes(i).some(f=>f.tarea.en);
 const amenazado=i=>asaltantes(i).length>0||!!o2?.pendientes.some(p=>p.acceso===i);
 function preparar2(){
  o2={t:0,escuadras:0,desde:0,pendientes:[],cortes:[false,false],completa:false,mitad:false,escudos:false,pista:0,limpio:0};
 }
 function convertir(f,acceso){
  leave(f);release(f);
  const sd=acceso===0?-1:1,Z=Math.min(rand(15.5,18.5),fondo()-.6);
  f.Z=Z;f.X=sd*(1000/sOf(Z)+rand(.4,1.6));f.vis=1;f.st='run';f.thr=-1;f.lock=0;
  for(const [i,o] of f.feet.entries()){o.X=f.X+(i?.17:-.17);o.Z=f.Z}
  // Se reparten frente al arco para no taparse entre ellos.
  const n=asaltantes(acceso).filter(o=>o!==f).length,[X,Zf]=puntoAcceso(acceso,[-.75,.75,0][n%3]+rand(-.15,.15));
  f.tarea={acceso,X,Z:Zf,en:false,rafaga:0};f.way=[[X,Zf]];f.tm=rand(.6,1.2);
  darPaves(f);
 }
 // La escuadra siguiente sale apenas cae la anterior. Con el embarque avanzado atacan los dos lados.
 function llamarEscuadra(){
  // Van por el acceso que sigue libre; si los dos están libres, alternan.
  const n=o2.escuadras++,libre=[0,1].filter(i=>!amenazado(i));
  const ambos=libre.length===2&&Evacuacion.avance>=.5&&n%2===0,lado=n===0?0:libre.length===1?libre[0]:n%2?1:0;
  const lados=ambos?[0,1]:[lado,lado];
  for(const acceso of lados)o2.pendientes.push({tipo:'soldado',acceso});
  if(n===1||n===4)o2.pendientes.push({tipo:'granadero'});
  if(n>0)Misiones.hablar(ambos?'¡Vienen por los dos lados!':'¡Escudos por el acceso '+ACCESOS[lado].nombre.toLowerCase()+'!','CENTRAL',true);
  o2.desde=0;
 }
 function relevar(){
  // Un asaltante por cuadro: si no hay lugar, espera al siguiente.
  const p=o2.pendientes[0];if(!p)return;
  if(p.tipo!=='soldado'){queue.unshift(p.tipo);baseOleada.total++;o2.pendientes.shift();return}
  if(asaltantes().length>=MAX_ASALTO)return;
  const antes=foes.length;
  if(enlist('soldado')&&foes.length>antes){convertir(foes.at(-1),p.acceso);o2.pendientes.shift()}
 }
 function paso2(dt){
  if(intro>1.2||muerte)return;
  o2.t+=dt;o2.desde+=dt;o2.limpio=asaltantes().length+o2.pendientes.length?0:o2.limpio+dt;
  if(!o2.completa&&o2.escuadras<MAX_ESCUADRAS&&o2.t>2.2){
   const activos=asaltantes().length+o2.pendientes.length;
   // Apenas cae una escuadra llega la siguiente. Si la anterior sigue plantada, a los 13 s
   // llega otra por el acceso libre: sin respuesta, el embarque se detiene en vez de completarse solo.
   if(o2.escuadras===0||activos===0&&o2.limpio>1.2&&o2.desde>PAUSA||o2.desde>13&&activos+2<=MAX_ASALTO)llamarEscuadra();
  }
  relevar();
  if(!o2.escudos&&asaltantes().some(f=>f.tarea.en)){
   o2.escudos=true;o2.pista=o2.t;Misiones.hablar('Traen escudos. Tirales a la cabeza cuando se asoman, o una granada.','CENTRAL',true);
  }
  for(const i of[0,1]){
   const ahora=cortado(i);Evacuacion.cortar(i,ahora);
   if(ahora!==o2.cortes[i]&&!o2.completa){
    o2.cortes[i]=ahora;
    // Mientras se lee la pista de los escudos no se la pisa con el aviso de corte.
    if(ahora&&o2.t-o2.pista>4.5)Misiones.hablar(o2.cortes[1-i]?'¡Cortaron los dos accesos! ¡No sube nadie!':'¡Cortaron el acceso '+ACCESOS[i].nombre.toLowerCase()+'!','CENTRAL',true);
    else if(!ahora&&!o2.completa)Misiones.hablar('Acceso '+ACCESOS[i].nombre.toLowerCase()+' libre.','CENTRAL',true);
   }
  }
  if(o2.completa)return;
  const avance=Evacuacion.embarcar(dt,duracion());
  Ferrocarril.ocupacion=Math.max(Ferrocarril.ocupacion,.3+.64*avance);
  if(!o2.mitad&&avance>=.5){o2.mitad=true;Misiones.hablar('La mitad de la gente ya está arriba. Aguanten.')}
  if(avance>=1){
   o2.completa=true;o2.pendientes=[];Evacuacion.configurar(0);Ferrocarril.abrir(false);
   Misiones.hablar(quedan2()?'Subió el último pasajero. Limpien la plaza.':'Subió el último pasajero.','CENTRAL',true,true);
  }
 }
 const quedan2=()=>queue.length+foes.filter(f=>!f.dead).length+o2.pendientes.length;
 // Escudero: corre con el pavés en alto, se planta frente al arco, se agacha detrás y se asoma
 // por encima para tirar. El destello del arma avisa antes de cada ráfaga. Sin pavés, rodilla en tierra.
 function pensar(f,dt){
  const t=f.tarea,escudo=f.paves&&!f.paves.caido;let H=.86,L=0,gun=.35;
  if(f.cv)leave(f);
  if(f.way.length){
   const w=f.way[0],d=go(f,w[0],w[1],f.k.speed*(f.apuro>0?1.5:escudo?.95:1.08),dt);
   H=escudo?.78:.82;L=clamp(f.vx*.05,-.24,.24);gun=.5;t.en=false;f.st='run';
   if(d<.25)f.way.shift();
   return{H,L,gun};
  }
  if(Math.hypot(t.X-f.X,t.Z-f.Z)>.35){f.way=[[t.X,t.Z]];return{H,L,gun}}
  go(f,f.X,f.Z,0,dt);t.en=true;
  if(t.rafaga>0){
   // Ventana de aviso con la pose de apuntar de los pesados: el destello en la boca del arma.
   f.st=f.next>.12?'plant':'bloqueo';gun=0;H=escudo?.74:.6;
   if((f.next-=dt)<=0&&!waiting()){f.next=.15;t.rafaga--;shootAt(f,anticipar(.57,f.fe)+rand(-110,110),foeDmg()*.85);if(!t.rafaga){release(f);f.tm=rand(1.5,2.4)*dif().reaccion}}
  }else{
   f.st='bloqueo';H=escudo?.36:.58;gun=escudo?.7:.25;f.tm-=dt;
   if(f.tm<=0&&!waiting()){if(take(f)){t.rafaga=escudo?4:3;f.next=.6;f.fe=rand(0,.5)*torpeza()}else f.tm=rand(.3,.6)}
  }
  return{H,L,gun};
 }
 // Cartel sobre cada arco: libre, amenazado o cortado. Sin animación con movimiento reducido.
 function marcas(){
  const quieto=window.reducedMotion,pulso=quieto?1:.55+.45*Math.sin(time*9);
  for(const [i,a] of ACCESOS.entries()){
   const [cx,r]=ARCOS_ANDEN[a.arco],y=459,corte=cortado(i),riesgo=!corte&&amenazado(i);
   const color=corte?'#ff5546':riesgo?'#ffbf57':'#9fe3ff';
   if(corte)add(()=>spr(GLOW.rojo,cx,535,r*2.6,120,.32*pulso));
   c.save();c.globalAlpha=corte||riesgo?.95:.6;
   c.fillStyle='#050b13d8';c.fillRect(cx-36,y-12,72,18);
   c.fillStyle=color;c.fillRect(cx-36,y-12,3,18);
   c.font="bold 12px Consolas,monospace";c.textAlign='center';c.fillText(corte?a.nombre+' ✕':a.nombre,cx+2,y+2);
   if(corte||riesgo){
    c.globalAlpha=pulso;const v=y-22-(quieto?0:3*Math.sin(time*6));
    c.beginPath();c.moveTo(cx-8,v-8);c.lineTo(cx+8,v-8);c.lineTo(cx,v);c.closePath();c.fill();
   }
   c.restore();
  }
 }
 const def={
  nivel(){Ferrocarril.preparar();Evacuacion.preparar();o2=null},
  oleada(n){
   Evacuacion.configurar(n);Ferrocarril.abrir(n<3);o2=null;
   if(n===1)Misiones.hablar('Cabral, el último tren sigue en el andén. Nos toca mantener abierta la estación.');
   else if(n===2){preparar2();Misiones.hablar('¡Están entrando por el acceso oeste! ¡Cubran la evacuación!')}
   else Misiones.hablar('¡Todos a bordo! ¡Protejan la formación hasta que salga!');
  },
  paso(dt){Ferrocarril.paso(dt);Evacuacion.paso(dt);if(round===2&&o2)paso2(dt)},
  pensar,
  objetivo(quedan){
   if(boss)return null;
   if(round===1){
    const total=baseOleada.total,hechos=Math.max(0,total-quedan);
    return quedan?'DESPEJÁ LOS ACCESOS · '+hechos+'/'+total:'ACCESOS DESPEJADOS';
   }
   if(round===2&&o2){
    if(!o2.completa){
     const [oeste,este]=Evacuacion.cortados;
     return 'EVACUACIÓN · '+Math.floor(Evacuacion.avance*100)+' %'+(oeste&&este?' · ACCESOS CORTADOS':oeste?' · OESTE CORTADO':este?' · ESTE CORTADO':'');
    }
    const n=quedan2();return n?'TREN LLENO · QUEDAN '+n:'EVACUACIÓN COMPLETA';
   }
   return null;
  },
  progreso(){
   if(round===2&&o2)return Evacuacion.avance;
   if(round!==1||!baseOleada.total)return null;
   return 1-(queue.length+foes.filter(f=>!f.dead).length)/baseOleada.total;
  },
  // La segunda oleada termina con la gente arriba y sin asaltantes por llegar.
  cumplida:()=>round!==2||!o2||o2.completa&&!o2.pendientes.length,
  cierre(n){if(n===1)Misiones.hablar('Accesos despejados. Que siga subiendo la gente.')},
  fondo(){
   // Mismo desplazamiento que la fachada: el tren y la gente quedan detrás de las rejas.
   c.save();c.translate(viewX-camX*(sc.base-sc.hor)/sc.camH,viewY);
   c.save();c.clip(VANO_ANDEN);
   Ferrocarril.dibujar();Ferrocarril.anden();Evacuacion.dibujar();rejasAnden();
   c.restore();
   if(round===2&&o2&&!o2.completa&&!transition)marcas();
   c.restore();
  },
  piso(){Ferrocarril.reflejos(viewX-camX*(sc.base-sc.hor)/sc.camH,sc.base+viewY)},
  guardar(){return {tren:Ferrocarril.guardar(),evacuacion:Evacuacion.guardar()}},
  restaurar(d){Ferrocarril.restaurar(d.tren);Evacuacion.restaurar(d.evacuacion)}
 };
 Misiones.registrar('constitucion',def);
 return {ACCESOS,puntoAcceso,cortado,amenazado,get estado(){return o2},duracion};
})();
