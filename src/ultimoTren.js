'use strict';
/* Misión especial de Constitución: «Último tren».
   Oleada 1 · Recuperar los accesos: despejar las entradas al andén.
   Oleada 2 · Cubrir la evacuación: el embarque avanza mientras los accesos oeste y este estén libres.
             Los asaltantes corren a pararse frente a un arco y lo cortan hasta que caen.
   Oleada 3 · Proteger la partida (Alpha 3). Por ahora conserva el despeje clásico. */
const UltimoTren=(()=>{
 const ACCESOS=[{nombre:'OESTE',arco:0},{nombre:'ESTE',arco:2}];
 // Escuadras de la segunda oleada. Llegan según el avance del embarque, nunca en bucle.
 const ESCUADRAS=[
  {en:0,acceso:0,tipos:['soldado','soldado']},
  {en:.34,acceso:1,tipos:['soldado','granadero'],radio:'¡Van por el acceso este!'},
  {en:.66,acceso:0,tipos:['soldado'],radio:'¡Atacan por los dos lados!'},
  {en:.66,acceso:1,tipos:['soldado','soldado']}
 ];
 const DURACION={recluta:40,soldado:46,heroico:54};
 let o2=null;
 const duracion=()=>DURACION[opciones.dificultad]||46;
 // Punto frente al arco, en la última franja de piso antes de la fachada.
 function puntoAcceso(i,desvio=0){
  const Z=Math.min(20.4,fondo()-.4),[cx]=ARCOS_ANDEN[ACCESOS[i].arco];
  return [(cx-800)*Z/F+desvio,Z];
 }
 const asaltantes=i=>foes.filter(f=>!f.dead&&f.tarea&&(i===undefined||f.tarea.acceso===i));
 const cortado=i=>asaltantes(i).some(f=>f.tarea.en);
 const amenazado=i=>asaltantes(i).length>0;
 function preparar2(){
  o2={t:0,escuadras:ESCUADRAS.map(e=>({...e,salio:false})),pendientes:[],cortes:[false,false],completa:false,mitad:false};
  // Menos defensores fijos: la presión la ponen los asaltantes.
  queue.length=Math.min(queue.length,5);baseOleada.total=queue.length;
 }
 function convertir(f,acceso){
  leave(f);release(f);
  const sd=acceso===0?-1:1,Z=Math.min(rand(15.5,18.5),fondo()-.6);
  f.Z=Z;f.X=sd*(1000/sOf(Z)+rand(.4,1.6));f.vis=1;f.st='run';f.thr=-1;f.lock=0;
  for(const [i,o] of f.feet.entries()){o.X=f.X+(i?.17:-.17);o.Z=f.Z}
  // Se reparten frente al arco para no taparse entre ellos.
  const n=asaltantes(acceso).filter(o=>o!==f).length,[X,Zf]=puntoAcceso(acceso,[-.75,.75,0][n%3]+rand(-.15,.15));
  f.tarea={acceso,X,Z:Zf,en:false,rafaga:0};f.way=[[X,Zf]];f.tm=rand(.6,1.2);
 }
 function relevar(){
  // Un asaltante por cuadro: si no hay lugar, espera al siguiente.
  const p=o2.pendientes[0];if(!p)return;
  if(p.tipo!=='soldado'){queue.unshift(p.tipo);o2.pendientes.shift();return}
  const antes=foes.length;
  if(enlist('soldado')&&foes.length>antes){convertir(foes.at(-1),p.acceso);o2.pendientes.shift()}
 }
 function paso2(dt){
  if(intro>1.2||muerte)return;
  o2.t+=dt;
  for(const e of o2.escuadras)if(!e.salio&&Evacuacion.avance>=e.en&&o2.t>2.5){
   e.salio=true;for(const tipo of e.tipos)o2.pendientes.push({tipo,acceso:e.acceso});
   if(e.radio)Misiones.hablar(e.radio,'CENTRAL',true);
  }
  relevar();
  for(const i of[0,1]){
   const ahora=cortado(i);Evacuacion.cortar(i,ahora);
   if(ahora!==o2.cortes[i]){
    o2.cortes[i]=ahora;
    if(ahora)Misiones.hablar(o2.cortes[1-i]?'¡Cortaron los dos accesos! ¡No sube nadie!':'¡Cortaron el acceso '+ACCESOS[i].nombre.toLowerCase()+'! ¡Se frena el embarque!','CENTRAL',true);
    else if(!o2.completa)Misiones.hablar('Acceso '+ACCESOS[i].nombre.toLowerCase()+' libre. Sigue el embarque.','CENTRAL',true);
   }
  }
  if(o2.completa)return;
  const avance=Evacuacion.embarcar(dt,duracion());
  Ferrocarril.ocupacion=Math.max(Ferrocarril.ocupacion,.3+.64*avance);
  if(!o2.mitad&&avance>=.5){o2.mitad=true;Misiones.hablar('La mitad de la gente ya está arriba. Aguanten.')}
  if(avance>=1){
   o2.completa=true;Evacuacion.configurar(0);Ferrocarril.abrir(false);
   Misiones.hablar(quedan2()?'Subió el último pasajero. Limpien la plaza.':'Subió el último pasajero.','CENTRAL',true);
  }
 }
 const quedan2=()=>queue.length+foes.filter(f=>!f.dead).length+o2.pendientes.length+o2.escuadras.filter(e=>!e.salio).reduce((n,e)=>n+e.tipos.length,0);
 // Asaltante: corre al arco, se planta y tira ráfagas cortas con aviso previo.
 function pensar(f,dt){
  const t=f.tarea;let H=.86,L=0,gun=.35;
  if(f.cv)leave(f);
  if(f.way.length){
   const w=f.way[0],d=go(f,w[0],w[1],f.k.speed*(f.apuro>0?1.5:1.08),dt);
   H=.82;L=clamp(f.vx*.05,-.24,.24);gun=.5;t.en=false;f.st='run';
   if(d<.25)f.way.shift();
   return{H,L,gun};
  }
  if(Math.hypot(t.X-f.X,t.Z-f.Z)>.35){f.way=[[t.X,t.Z]];return{H,L,gun}}
  go(f,f.X,f.Z,0,dt);t.en=true;
  if(t.rafaga>0){
   // La ventana de aviso usa la pose de apuntar de los pesados: el destello en la boca del arma.
   f.st=f.next>.12?'plant':'bloqueo';gun=0;
   if((f.next-=dt)<=0&&!waiting()){f.next=.13;t.rafaga--;shootAt(f,anticipar(.57,f.fe)+rand(-110,110),foeDmg()*.85);if(!t.rafaga){release(f);f.tm=rand(1.9,3.1)*dif().reaccion}}
  }else{
   f.st='bloqueo';f.tm-=dt;
   if(f.tm<=0&&!waiting()){if(take(f)){t.rafaga=3;f.next=.5;f.fe=rand(0,.5)*torpeza()}else f.tm=rand(.3,.6)}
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
  cumplida:()=>round!==2||!o2||o2.completa&&!o2.pendientes.length&&o2.escuadras.every(e=>e.salio),
  cierre(n){if(n===1)Misiones.hablar('Accesos despejados. Que siga subiendo la gente.')},
  fondo(){
   // Mismo desplazamiento que la fachada: el tren y la gente quedan detrás de las rejas.
   c.save();c.translate(viewX-camX*(sc.base-sc.hor)/sc.camH,viewY);
   c.save();c.clip(VANO_ANDEN);
   Ferrocarril.dibujar();Ferrocarril.anden();Evacuacion.dibujar();rejasAnden();
   c.restore();
   if(round===2&&o2&&!transition)marcas();
   c.restore();
  },
  piso(){Ferrocarril.reflejos(viewX-camX*(sc.base-sc.hor)/sc.camH,sc.base+viewY)},
  guardar(){return {tren:Ferrocarril.guardar(),evacuacion:Evacuacion.guardar()}},
  restaurar(d){Ferrocarril.restaurar(d.tren);Evacuacion.restaurar(d.evacuacion)}
 };
 Misiones.registrar('constitucion',def);
 return {ACCESOS,puntoAcceso,cortado,amenazado,get estado(){return o2},duracion};
})();
