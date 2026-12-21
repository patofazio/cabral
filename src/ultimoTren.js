'use strict';
/* Misión especial de Constitución: «Último tren».
   Oleada 1 · Recuperar los accesos: despejar las entradas al andén.
   Oleada 2 · Cubrir la evacuación: el embarque avanza mientras los accesos oeste y este estén libres.
             Escuderos con pavés corren a plantarse frente a un arco y lo cortan hasta que caen.
             Llegan en escuadras seguidas, sin pausas largas, hasta que sube el último pasajero.
   Oleada 3 · Proteger la partida: el tren arranca y la Legión manda saboteadores a poner cargas
             frente a los arcos, a veces cubiertos por un escudero. Cada carga que explota con el tren
             detrás le baja la integridad. Se gana cuando la formación sale de la estación; se pierde
             si cae Cabral o si el tren queda destruido. Antes de la salida hay punto de control. */
const UltimoTren=(()=>{
 const ACCESOS=[{nombre:'OESTE',arco:0},{nombre:'ESTE',arco:2}];
 const DURACION={recluta:40,soldado:45,heroico:50};
 // La presión es constante pero nunca infinita: como mucho cuatro asaltantes en pie, una escuadra
 // cada 3 s y ninguna después del último pasajero. El total queda atado a la duración del embarque.
 const MAX_ESCUADRAS=16,MAX_ASALTO=4,PAUSA=3;
 let o2=null;
 const duracion=()=>DURACION[opciones.dificultad]||45;
 // Punto frente al arco, en la última franja de piso antes de la fachada.
 function puntoAcceso(i,desvio=0){return puntoVisible(ACCESOS[i].arco,desvio)}
 // Lugar frente a un arco desde donde se los ve: si una cobertura en pie tapa el centro del arco
 // desde la barricada, se corren hacia un costado. Nadie trabaja escondido detrás de los tambores.
 function puntoVisible(arco,desvio=0,dz=0){
  const Z=Math.min(20.4,fondo()-.4)+dz,[cx]=ARCOS_ANDEN[arco],X0=(cx-800)*Z/F;
  // Tapa si la cobertura queda delante en pantalla y su borde superior pasa el pecho de alguien arrodillado.
  const tapa=X=>covers.some(v=>{
   if(v.hp<=0||v.Z>=Z)return false;
   const a=proj(v.X-v.d.w/2,0,v.Z).x,b=proj(v.X+v.d.w/2,0,v.Z).x,p=proj(X,.85,Z);
   return p.x>a-18&&p.x<b+18&&(!v.box||v.box.y<p.y);
  });
  // Los arcos laterales prueban primero hacia afuera, para no amontonarse frente al central.
  const s=Math.sign(cx-800)||1;
  for(const d of [0,.8,1.4,2.1,2.8,-.8,-1.4,-2.1,-2.8].map(d=>d*s))if(!tapa(X0+d))return [X0+d+desvio,Z];
  return [X0+desvio,Z];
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
   const [cx,r]=ARCOS_ANDEN[a.arco],y=410,corte=cortado(i),riesgo=!corte&&amenazado(i);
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
 // ───────── oleada 3 · la partida ─────────
 const ARCOS=['OESTE','CENTRAL','ESTE'];
 // La dificultad define cuánto tarda la carga, cuánto daño hace y cuántos saboteadores trabajan a la vez.
 const SABOTAJE={recluta:{T:6.2,dano:.2,a_la_vez:1},soldado:{T:5,dano:.25,a_la_vez:2},heroico:{T:4.2,dano:.34,a_la_vez:2}};
 const sab=()=>SABOTAJE[opciones.dificultad]||SABOTAJE.soldado;
 let o3=null;
 const saboteadores=()=>foes.filter(f=>!f.dead&&f.tarea?.sabotaje);
 const arcosConTren=()=>[0,1,2].filter(i=>Ferrocarril.cubre(i)>.35);
 function preparar3(){
  o3={t:0,olas:0,desde:0,limpio:0,pendientes:[],ultimo:false,mitad:false,fin:false,perdido:0};
  // Todos arriba: puertas cerradas, coches llenos y el guarda hace la seña con el farol.
  Evacuacion.restaurar({subidos:Evacuacion.subidos,avance:1});Ferrocarril.ocupacion=Math.max(Ferrocarril.ocupacion,.94);
  Ferrocarril.abrir(false);Evacuacion.despedir();
  // Punto de control antes de la salida: si el tren cae o cae Cabral, se reintenta desde acá.
  if(campaign&&!practica)guardarEncuentro();
 }
 function entrarDesdeCostado(f,lado){
  leave(f);release(f);
  const Z=Math.min(rand(15.5,18.5),fondo()-.6);
  f.Z=Z;f.X=lado*(1000/sOf(Z)+rand(.4,1.6));f.vis=1;f.st='run';f.thr=-1;f.lock=0;
  for(const [i,o] of f.feet.entries()){o.X=f.X+(i?.17:-.17);o.Z=f.Z}
 }
 // Una ola de sabotaje: un saboteador por arco elegido y, desde la segunda, un escudero delante que lo tapa.
 function llamarSabotaje(final){
  const n=o3.olas++,tomados=new Set(saboteadores().map(f=>f.tarea.arco)),libres=arcosConTren().filter(i=>!tomados.has(i));
  if(!libres.length)return;
  const arcos=final?libres.slice(-2):[libres[Math.random()*libres.length|0]];
  for(const arco of arcos){o3.pendientes.push({tipo:'saboteador',arco});if(n>0)o3.pendientes.push({tipo:'escolta',arco})}
  if(n===2||final)o3.pendientes.push({tipo:'granadero'});
  if(final)Misiones.hablar('¡Último ataque! ¡Que no toquen el tren!','CENTRAL',true);
  else if(n===0)Misiones.hablar('¡Van a poner cargas en las vías! Bajalos antes de que exploten.','CENTRAL',true);
  else Misiones.hablar('¡Carga en el arco '+ARCOS[arcos[0]].toLowerCase()+'!','CENTRAL',true);
  o3.desde=0;
 }
 function relevar3(){
  const p=o3.pendientes[0];if(!p)return;
  if(p.tipo==='granadero'){queue.unshift('granadero');baseOleada.total++;o3.pendientes.shift();return}
  const antes=foes.length;if(!enlist('soldado')||foes.length===antes)return;
  const f=foes.at(-1);o3.pendientes.shift();
  entrarDesdeCostado(f,ARCOS_ANDEN[p.arco][0]<800?-1:1);
  if(p.tipo==='saboteador'){
   const [X,Z]=puntoVisible(p.arco,rand(-.3,.3));
   f.tarea={sabotaje:true,arco:p.arco,X,Z,t:0,planta:false,dibujo:dibujarCarga};f.way=[[X,Z]];
  }else{
   // La escolta se para delante del saboteador con el pavés: tapa la carga desde la barricada.
   const sabo=foes.find(o=>!o.dead&&o.tarea?.sabotaje&&o.tarea.arco===p.arco),[X,Z]=sabo?[sabo.tarea.X+rand(-.12,.12),sabo.tarea.Z-.95]:puntoVisible(p.arco,rand(-.12,.12),-.95);
   f.tarea={escolta:true,X,Z,en:false,rafaga:0};f.way=[[X,Z]];f.tm=rand(.8,1.4);darPaves(f);
  }
 }
 function detonar(f){
  const t=f.tarea,[cx]=ARCOS_ANDEN[t.arco],pega=Ferrocarril.cubre(t.arco)>.2;
  boomFx(f.X,.4,f.Z+.3,1.15);SFX.boom(panOf(f.X),1.1);shake=Math.max(shake,.45);vibrar(.6,180);
  if(pega){
   Ferrocarril.golpe(sab().dano,cx);
   const queda=Ferrocarril.integridad;
   if(queda>0)Misiones.hablar(queda<.35?'¡El tren no aguanta otra carga!':'¡Le dieron al tren! Sigue andando, pero no aguanta muchas.','CENTRAL',true);
  }else Misiones.hablar('Explotó en la vía vacía. El tren ya había pasado.','CENTRAL',true);
  retirar(f);
 }
 // Sin nada más que hacer en la plaza, se van por el costado más cercano y desaparecen.
 function retirar(f){
  leave(f);release(f);
  const lado=Math.sign(f.X)||1;f.tarea={retira:true,X:lado*(1000/sOf(f.Z)+2.5),Z:f.Z};f.way=[[f.tarea.X,f.Z]];f.paves&&(f.paves.caido||soltarPaves(f,false));
 }
 function paso3(dt){
  // Los que ya se fueron de la plaza dejan de existir: no cuentan como bajas.
  if(foes.some(f=>f.fuera)){for(const f of foes)if(f.fuera){release(f);leave(f)}foes=foes.filter(f=>!f.fuera)}
  if(Ferrocarril.integridad<=0){
   if(!o3.perdido){
    for(let i=0;i<3;i++)late.push({t:i*.25,fn:()=>{const [cx]=ARCOS_ANDEN[i];boomFx((cx-800)*21/F,.8,21,1.4);SFX.boom(0,1.2)}});
    shake=1;Misiones.hablar('¡Perdimos el tren!','CENTRAL',true,true);
   }
   o3.perdido+=dt;return;
  }
  if(intro>1.2||muerte)return;
  o3.t+=dt;o3.desde+=dt;o3.limpio=saboteadores().length+o3.pendientes.length?0:o3.limpio+dt;
  if(o3.t>1.6)Ferrocarril.partir();
  const p=Ferrocarril.progreso();
  if(p>=1){
   if(!o3.fin){
    o3.fin=true;queue=[];o3.pendientes=[];
    for(const f of foes)if(!f.dead&&!f.k.big)retirar(f);
    Misiones.hablar('El tren salió, Cabral. Lo conseguimos. Ahora vamos por la avenida.','CENTRAL',true,true);
   }
   return;
  }
  if(!o3.mitad&&p>=.5){o3.mitad=true;Misiones.hablar('La formación ya va por la mitad del andén.')}
  if(!o3.ultimo&&p>=.72){o3.ultimo=true;llamarSabotaje(true)}
  else if(o3.t>4.5){
   const activos=saboteadores().length+o3.pendientes.filter(q=>q.tipo==='saboteador').length;
   if(o3.olas===0||activos===0&&o3.limpio>1.5&&o3.desde>4||o3.desde>11&&activos<sab().a_la_vez)llamarSabotaje(false);
  }
  relevar3();
 }
 function pensarSaboteador(f,dt){
  const t=f.tarea;let H=.84,L=0,gun=.5;
  if(f.cv)leave(f);
  if(f.way.length){
   const w=f.way[0],d=go(f,w[0],w[1],f.k.speed*(f.apuro>0?1.5:1.2),dt);
   H=.8;L=clamp(f.vx*.05,-.24,.24);f.st='run';t.planta=false;
   if(d<.25)f.way.shift();
   return{H,L,gun};
  }
  if(Math.hypot(t.X-f.X,t.Z-f.Z)>.35){f.way=[[t.X,t.Z]];return{H,L,gun}}
  // Rodilla en tierra, trabajando con la carga. Pitido cada vez más rápido.
  go(f,f.X,f.Z,0,dt);f.st='sabotaje';t.planta=true;H=.5;gun=1.05;
  if(!waiting()){
   const antes=t.t,T=sab().T;t.t+=dt;
   const ritmo=t.t/T>.7?4:2;if(Math.floor(antes*ritmo)!==Math.floor(t.t*ritmo))SFX.beep(t.t/T);
   if(t.t>=T)detonar(f);
  }
  return{H,L,gun};
 }
 function pensarRetirada(f,dt){
  const t=f.tarea,d=go(f,t.X,t.Z,f.k.speed*1.25,dt);f.st='run';
  if(d<.4)f.fuera=true;
  return{H:.82,L:clamp(f.vx*.05,-.24,.24),gun:.5};
 }
 // Carga a los pies del saboteador y reloj sobre la cabeza: se lee sin sonido y en las dos cámaras.
 function dibujarCarga(f,alfa){
  const t=f.tarea,p=f.pose;if(!t.planta||!p)return;
  const u=clamp(t.t/sab().T,0,1),s=p.s,g=proj(f.X+.28,0,f.Z-.1);
  c.save();c.globalAlpha=alfa;
  c.fillStyle='#1d1a16';c.fillRect(g.x-s*.16,g.y-s*.16,s*.32,s*.16);c.fillStyle='#4a3b26';c.fillRect(g.x-s*.16,g.y-s*.16,s*.32,s*.035);
  const prende=window.reducedMotion?u>.7:Math.sin(time*(8+u*30))>0;
  if(prende)add(()=>spr(GLOW.rojo,g.x+s*.08,g.y-s*.12,s*.35,s*.35,.95));
  const rx=p.hx,ry=p.hy-p.hr*3.4,r=Math.max(9,s*.24);
  c.lineWidth=Math.max(3,r*.32);c.strokeStyle='#050b13cc';c.beginPath();c.arc(rx,ry,r,0,TAU);c.stroke();
  c.strokeStyle=u>.7?'#ff5546':'#ffbf57';c.beginPath();c.arc(rx,ry,r,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();
  c.fillStyle=c.strokeStyle;c.font='bold '+Math.round(r*1.2)+'px Consolas,monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('!',rx,ry+1);
  c.restore();
 }
 // Cartel sobre cada arco con un saboteador: ámbar mientras corre, rojo con la carga puesta.
 function marcas3(){
  const quieto=window.reducedMotion,pulso=quieto?1:.55+.45*Math.sin(time*9);
  for(const f of saboteadores()){
   const [cx]=ARCOS_ANDEN[f.tarea.arco],y=410,planta=f.tarea.planta,u=planta?clamp(f.tarea.t/sab().T,0,1):0;
   const color=planta?'#ff5546':'#ffbf57';
   if(planta)add(()=>spr(GLOW.rojo,cx,535,140,110,.28*pulso));
   c.save();c.globalAlpha=.95;c.fillStyle='#050b13d8';c.fillRect(cx-40,y-12,80,18);
   c.fillStyle=color;c.fillRect(cx-40,y-12,3,18);if(planta)c.fillRect(cx-37,y+3,74*u,3);
   c.font="bold 12px Consolas,monospace";c.textAlign='center';c.fillText(planta?'CARGA':'SABOTAJE',cx+2,y+1);
   c.globalAlpha=pulso;const v=y-22-(quieto?0:3*Math.sin(time*6));
   c.beginPath();c.moveTo(cx-8,v-8);c.lineTo(cx+8,v-8);c.lineTo(cx,v);c.closePath();c.fill();
   c.restore();
  }
 }
 const def={
  nivel(){Ferrocarril.preparar();Evacuacion.preparar();o2=o3=null},
  oleada(n){
   Evacuacion.configurar(n);Ferrocarril.abrir(n<3);o2=o3=null;
   if(n===1)Misiones.hablar('Cabral, el último tren sigue en el andén. Nos toca mantener abierta la estación.');
   else if(n===2){preparar2();Misiones.hablar('¡Están entrando por el acceso oeste! ¡Cubran la evacuación!')}
   else{preparar3();Misiones.hablar('¡Todos a bordo! ¡Protejan la formación hasta que salga!')}
  },
  paso(dt){Ferrocarril.paso(dt);Evacuacion.paso(dt);if(round===2&&o2)paso2(dt);if(round===3&&o3)paso3(dt)},
  pensar(f,dt){return f.tarea.retira?pensarRetirada(f,dt):f.tarea.sabotaje?pensarSaboteador(f,dt):pensar(f,dt)},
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
   if(round===3&&o3){
    if(Ferrocarril.integridad<=0)return 'TREN DESTRUIDO';
    return o3.fin?'EL TREN SALIÓ':'PROTEGÉ EL TREN · '+Math.floor(Ferrocarril.progreso()*100)+' %';
   }
   return null;
  },
  progreso(){
   if(round===2&&o2)return Evacuacion.avance;
   if(round===3&&o3)return Ferrocarril.progreso();
   if(round!==1||!baseOleada.total)return null;
   return 1-(queue.length+foes.filter(f=>!f.dead).length)/baseOleada.total;
  },
  // La segunda oleada termina con la gente arriba y sin asaltantes por llegar.
  cumplida:()=>round===2&&o2?o2.completa&&!o2.pendientes.length:round===3&&o3?o3.fin:true,
  resistencia:()=>round===3&&o3?Ferrocarril.integridad:null,
  perdida:()=>round===3&&o3&&o3.perdido>1.8?'EL TREN NO SALIÓ':null,
  cierre(n){if(n===1)Misiones.hablar('Accesos despejados. Que siga subiendo la gente.')},
  fondo(){
   // Mismo desplazamiento que la fachada: el tren y la gente quedan detrás de las rejas.
   c.save();c.translate(viewX-camX*(sc.base-sc.hor)/sc.camH,viewY);
   c.save();c.clip(VANO_ANDEN);
   Ferrocarril.dibujar();Ferrocarril.anden();Evacuacion.dibujar();rejasAnden();
   c.restore();
   if(round===2&&o2&&!o2.completa&&!transition)marcas();
   if(round===3&&o3&&!o3.fin&&!transition)marcas3();
   c.restore();
  },
  piso(){Ferrocarril.reflejos(viewX-camX*(sc.base-sc.hor)/sc.camH,sc.base+viewY)},
  guardar(){return {tren:Ferrocarril.guardar(),evacuacion:Evacuacion.guardar()}},
  restaurar(d){Ferrocarril.restaurar(d.tren);Evacuacion.restaurar(d.evacuacion)}
 };
 Misiones.registrar('constitucion',def);
 return {ACCESOS,puntoAcceso,puntoVisible,cortado,amenazado,get estado(){return o2},duracion};
})();
