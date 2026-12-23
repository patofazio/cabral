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
// Nombres de las oleadas de misión, para Entrenamiento.
const OLEADAS_MISION={constitucion:['Recuperar los accesos','Cubrir la evacuación','Proteger la partida']};
const UltimoTren=(()=>{
 const ACCESOS=[{nombre:'OESTE',arco:0},{nombre:'ESTE',arco:2}];
 const DURACION={recluta:40,soldado:45,heroico:50};
 // La presión es constante pero nunca infinita: como mucho cuatro asaltantes en pie, una escuadra
 // cada 3 s y ninguna después del último pasajero. El total queda atado a la duración del embarque.
 const MAX_ESCUADRAS=16,MAX_ASALTO=4,PAUSA=3;
 let o2=null;
 let accesoLibre=false;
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
   // El borde superior sale del arte de la cobertura, así no depende de que ya se haya dibujado.
   const P=proj(v.X,0,v.Z),a=proj(v.X-v.d.w/2,0,v.Z).x,b=proj(v.X+v.d.w/2,0,v.Z).x,p=proj(X,.8,Z),arriba=P.y-v.e.oy*P.s/v.e.px;
   return p.x>a-18&&p.x<b+18&&arriba<p.y;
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
  darPaves(f);f.alPerderPaves=sinPaves;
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
 // Mientras dure el objetivo, la plaza nunca se queda sin soldados comunes: si quedan menos de tres
 // entre vivos y por entrar, llega uno más (a veces un granadero). Termina con el objetivo, no es infinito.
 let reponer=0;
 function refuerzos(dt){
  const comunes=foes.filter(f=>!f.dead&&!f.tarea).length+queue.length;
  if(comunes>=3){reponer=Math.max(reponer,.8);return}
  if((reponer-=dt)>0)return;
  queue.push(Math.random()<.3?'granadero':'soldado');baseOleada.total++;reponer=rand(1.2,2.2);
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
  if(!o2.completa&&o2.t>4)refuerzos(dt);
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
  if(!o2.mitad&&avance>=.5){o2.mitad=true;Misiones.hito('MITAD DE LA GENTE A BORDO');Misiones.hablar('La mitad de la gente ya está arriba. Aguanten.')}
  if(avance>=1){
   o2.completa=true;o2.pendientes=[];Misiones.hito('EVACUACIÓN COMPLETA');Evacuacion.configurar(0);Ferrocarril.abrir(false);
   Misiones.hablar(quedan2()?'Subió el último pasajero. Limpien la plaza.':'Subió el último pasajero.','CENTRAL',true,true);
  }
 }
 const quedan2=()=>queue.length+foes.filter(f=>!f.dead).length+o2.pendientes.length;
 // Escudero: corre con el pavés en alto, lo planta frente al arco y se mueve detrás de él.
 // Se corre de a pasos cortos con el escudo, se asoma por arriba o por un costado para tirar
 // (el destello del arma avisa antes) y, si lo castigan, tarda más en volver a asomarse.
 function pensar(f,dt){
  const t=f.tarea,escudo=f.paves&&!f.paves.caido;let H=.86,L=0,gun=.35;
  if(t.aturdido!==undefined)return aturdido(f,dt);
  if(f.cv)leave(f);
  if(f.way.length){
   const w=f.way[0],d=go(f,w[0],w[1],f.k.speed*(f.apuro>0?1.5:escudo?.95:1.08),dt);
   H=escudo?.78:.82;L=clamp(f.vx*.05,-.24,.24);gun=.5;t.en=false;f.st='run';if(escudo)f.paves.ancla=null;
   if(d<.25)f.way.shift();
   return{H,L,gun};
  }
  if(Math.hypot(t.X-f.X,t.Z-f.Z)>1.3){f.way=[[t.X,t.Z]];return{H,L,gun}}
  t.en=true;t.dx??=0;t.mueve??=rand(1.2,2.4);
  if(t.rafaga>0){
   // Por arriba queda la cabeza expuesta; por el costado, medio cuerpo fuera del escudo.
   const lado=t.lado||0,ancla=escudo?f.paves.ancla??f.X:f.X,X=ancla+(escudo?lado*.66:0),listo=Math.abs(f.X-X)<.12;
   go(f,X,t.Z,2.6,dt);gun=0;H=escudo?(lado?.8:.74):.6;L=lado*.12;
   f.st=f.next>.12||!listo?'plant':'bloqueo';
   if(listo&&(f.next-=dt)<=0&&!waiting()){f.next=.15;t.rafaga--;shootAt(f,anticipar(.57,f.fe)+rand(-110,110)*dif().punteria,foeDmg()*.85);if(!t.rafaga){release(f);t.lado=0;f.tm=rand(1.4,2.2)*dif().reaccion}}
  }else{
   if(escudo){
    // Pasos cortos con el escudo plantado: no se queda clavado en el mismo lugar.
    // Hasta 35 cm de cada lado: dos escuderos del mismo arco nunca se tapan entre sí.
    if((t.mueve-=dt)<=0){t.mueve=rand(1.8,3.2);t.dx=clamp(t.dx+pick([-1,1])*rand(.2,.35),-.35,.35)}
    const d=go(f,t.X+t.dx,t.Z,1.4,dt);f.paves.ancla=f.X;L=clamp(f.vx*.05,-.12,.12);if(d>.05)f.st='run';
   }else go(f,f.X,f.Z,0,dt);
   if(f.st!=='run')f.st='bloqueo';H=escudo?.36:.58;gun=escudo?.7:.25;f.tm-=dt;
   if(f.tm<=0&&!waiting()){if(take(f)){t.rafaga=escudo?4:3;t.lado=escudo&&Math.random()<.45?pick([-1,1]):0;f.next=.6;f.fe=rand(0,.5)*torpeza()}else f.tm=rand(.3,.6)}
  }
  return{H,L,gun};
 }
 // Sin escudo: trastabilla hacia atrás y corre a la cobertura libre más cercana, o se tira al piso a tirar.
 function sinPaves(f){if(!f.dead&&f.tarea&&!f.tarea.retira){release(f);f.tarea={aturdido:.55}}}
 function aturdido(f,dt){
  const t=f.tarea;t.aturdido-=dt;go(f,f.X,f.Z-.25,1.2,dt);f.st='run';
  if(t.aturdido<=0){f.tarea=null;f.apuro=1.4;if(!relocate(f)){f.st='open';f.tm=.35}}
  return{H:.62,L:Math.sin(t.aturdido*18)*.16,gun:.9};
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
 // ───────── sonido del andén ─────────
 // Altavoces cada tanto mientras hay embarque, murmullo según la gente y percusión que se acelera
 // con la partida. Todo pasa por el volumen de efectos; la música sigue con su opción propia.
 let sonido={altavoz:1.5,tambor:0,compas:0,murmullo:-1,guarda:-1};
 function ambiente(dt){
  const s=sonido,embarque=round===1||round===2&&o2&&!o2.completa;
  if(embarque&&(s.altavoz-=dt)<=0){s.altavoz=rand(20,28);SFX.altavoz()}
  if(s.guarda>0&&(s.guarda-=dt)<=0)Misiones.hablar('¡Suban por el primer coche, que hay lugar!','GUARDA');
  const nivel=round===1?.45:embarque?.6+.04*Evacuacion.gente.length:0;
  if(Math.abs(nivel-s.murmullo)>.03){s.murmullo=nivel;SFX.murmullo(nivel)}
  if(round===3&&o3&&Ferrocarril.estado.marcha&&!o3.fin&&Ferrocarril.integridad>0&&(s.tambor-=dt)<=0){
   s.tambor=lerp(.92,.36,Ferrocarril.progreso());SFX.tambor(s.compas++%4===0);
  }
 }
 // ───────── cierre · viñeta «Último tren» ─────────
 // Lo que se contabiliza para el resultado: desde el comienzo del nivel, también al retomar un control.
 let base={kills:0,shots:0,hits:0};
 function iniciarCierre(){
  o3.cine=true;
  const integridad=Ferrocarril.integridad,bono=Math.round((1500+3000*integridad)*dif().puntos/50)*50;
  points+=bono;
  const tiros=stat.shots-base.shots,aciertos=stat.hits-base.hits;
  const filas=[
   ['EVACUACIÓN',Evacuacion.avance>=1?'COMPLETA':Math.floor(Evacuacion.avance*100)+' %'],
   ['INTEGRIDAD DEL TREN',Math.round(integridad*100)+' %'],
   ['BAJAS',String(stat.kills-base.kills)],
   ['PRECISIÓN',(tiros?Math.round(Math.min(1,aciertos/tiros)*100):0)+' %'],
   ['MEJOR RACHA',String(Rachas.mejor)],
   ['BONIFICACIÓN POR EL TREN','+'+bono]
  ];
  SFX.bocinaLejana();
  Misiones.cine({T:6.2,filas,mostradas:0,
   paso(t){const n=Math.min(filas.length,Math.floor((t-1.1)/.3)+1);if(n>this.mostradas&&t>1.1){this.mostradas=n;n===filas.length?SFX.reward():SFX.pickup()}},
   dibujar(t){dibujarVineta(t,filas)},
   fin(){o3.cineHecho=true;pasarDeOleada()}});
 }
 let trama=null;
 const tramaComic=()=>trama??=mk(8,8,g=>{g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(4,4,1.3,0,TAU);g.fill()});
 function dibujarVineta(t,filas){
  const quieto=window.reducedMotion,e=quieto?clamp(t/.3,0,1):smooth(t/.45),a=e; // no se desvanece: de acá se pasa al premio
  c.save();c.globalAlpha=a*.82;c.fillStyle='#02050b';c.fillRect(0,0,1600,900);c.restore();
  const W=1180,H=590,X0=210,Y0=150+(quieto?0:(1-e)*40);
  c.save();c.globalAlpha=a;c.translate(800,Y0+H/2);c.rotate(-.014);c.translate(-800,-(Y0+H/2));
  // Marco de historieta.
  c.fillStyle='#b42f18';c.fillRect(X0+14,Y0+14,W,H);c.fillStyle='#f4ead2';c.fillRect(X0-8,Y0-8,W+16,H+16);c.fillStyle='#0b0f16';c.fillRect(X0,Y0,W,H);
  // Escena: la estación de fondo, la vía y el tren que se aleja hacia la noche.
  const SW=700;c.save();c.beginPath();c.rect(X0,Y0,SW,H);c.clip();
  // Placa de Nano Banana: Cabral mira salir al último tren. Se acerca despacio, centrada en el tren.
  const placa=IMG.vineta_ultimo_tren,s=Math.max(SW/placa.width,H/placa.height),z=quieto?1:1+.07*smooth(t/6);
  const pw=placa.width*s*z,ph=placa.height*s*z,foco=[.55,.52],px=X0+(SW-placa.width*s)/2+foco[0]*placa.width*s-foco[0]*pw,py=Y0+foco[1]*H-foco[1]*ph;
  const en=(u,v)=>[px+u*pw,py+v*ph];
  c.drawImage(placa,px,py,pw,ph);
  // Humo que sigue saliendo de la chimenea de la locomotora, sobre la columna que ya está pintada
  // (sale en .853,.53 y se abre hacia arriba a la izquierda), sin pasar del techo del andén.
  for(let j=0;j<5;j++){const u=quieto?j/5:((t*.22+j/5)%1),[hx,hy]=en(.853-u*.085,.53-u*.2),r=pw*(.018+u*.05);spr(IMG.humo_tren,hx,hy,r,r,.3*Math.sin(u*Math.PI)*a,u*2)}
  const pulso=quieto?1:.75+.25*Math.sin(t*5);
  add(()=>{for(const u of[.502,.603]){const [lx,ly]=en(u,.57);spr(GLOW.rojo,lx,ly,pw*.06,pw*.06,.9*pulso*a)}const [vx,vy]=en(.55,.5);spr(GLOW.oro,vx,vy,pw*.08,pw*.06,.35*a)});
  // Onomatopeya de la bocina.
  if(t>.25&&t<2.6){const v=clamp((t-.25)/.2,0,1)*clamp((2.6-t)/.4,0,1);c.save();c.globalAlpha=a*v;c.translate(X0+430,Y0+170);c.rotate(-.12);
   c.font="italic 78px Impact,'Arial Narrow',sans-serif";c.textAlign='center';c.lineJoin='round';c.lineWidth=12;c.strokeStyle='#0b0f16';c.strokeText('¡TUUUUT!',0,0);c.fillStyle='#ffd34d';c.fillText('¡TUUUUT!',0,0);c.restore()}
  c.globalAlpha=a*.5;c.fillStyle=c.createPattern(tramaComic(),'repeat');c.fillRect(X0,Y0,SW,H);c.globalAlpha=a;
  // Recuadro de texto de historieta.
  // A la derecha, sobre las vías, para no tapar a Cabral.
  const cx=X0+SW*.37,cw=SW*.63-14;
  c.fillStyle='#ffdf9f';c.fillRect(cx,Y0+H-96,cw,74);c.strokeStyle='#0b0f16';c.lineWidth=3;c.strokeRect(cx,Y0+H-96,cw,74);
  c.fillStyle='#121b29';c.font="italic 600 21px Georgia,serif";c.textAlign='left';c.fillText('El tren salió, Cabral. Lo conseguimos.',cx+16,Y0+H-64,cw-28);c.fillText('Ahora vamos por la avenida.',cx+16,Y0+H-36,cw-28);
  c.restore();
  c.fillStyle='#0b0f16';c.fillRect(X0+SW,Y0,6,H);
  // Resultados.
  const RX=X0+SW+40;c.textAlign='left';
  c.fillStyle='#9fe3ff';c.font='bold 18px Consolas,monospace';c.fillText('RESULTADO DE LA MISIÓN',RX,Y0+70);
  filas.forEach(([l,v],i)=>{
   const aparece=clamp((t-1.1-i*.3)/.25,0,1);if(!aparece)return;const y=Y0+130+i*66,ultima=i===filas.length-1;
   c.globalAlpha=a*aparece;c.fillStyle='#d3dce4';c.font='bold 16px Consolas,monospace';c.fillText(l,RX,y);
   const n=parseInt(v.replace(/\D/g,'')),cuenta=quieto||isNaN(n)?v:v.replace(/\d+/,String(Math.round(n*clamp((t-1.1-i*.3)/.45,0,1))));
   c.fillStyle=ultima?'#ffce4c':'#fff3da';c.font="italic 36px Impact,'Arial Narrow',sans-serif";c.fillText(cuenta,RX,y+38);
  });
  c.globalAlpha=a*clamp((t-1.2)/.3,0,1);c.fillStyle='#9aa4ad';c.font='bold 15px Consolas,monospace';c.fillText('▶ '+boton('saltear')+' · CONTINUAR',RX,Y0+H-24);
  c.globalAlpha=a;c.restore();
  // Título en la tira de la historieta.
  c.save();c.globalAlpha=a;c.translate(560,Y0-6);c.rotate(-.035);c.transform(1,0,-.15,1,0,0);
  c.fillStyle='#070e19';c.fillRect(-330,-46,660,82);c.fillStyle='#b62f19';c.fillRect(-336,-52,660,74);c.fillStyle='#ffdf9f';c.fillRect(-342,-58,660,72);
  c.fillStyle='#121b29';c.textAlign='center';c.font="54px Impact,'Arial Narrow',sans-serif";c.fillText('ÚLTIMO TREN · MISIÓN CUMPLIDA',-12,-4,620);
  c.restore();
 }
 // ───────── oleada 3 · la partida ─────────
 const ARCOS=['OESTE','CENTRAL','ESTE'];
 // La dificultad define cuánto tarda la carga, cuánto daño hace y cuántos saboteadores trabajan a la vez.
 const SABOTAJE={recluta:{T:6.2,dano:.2,a_la_vez:1},soldado:{T:5,dano:.25,a_la_vez:2},heroico:{T:4.2,dano:.34,a_la_vez:2}};
 const sab=()=>SABOTAJE[opciones.dificultad]||SABOTAJE.soldado;
 let o3=null;
 const dinamitero=()=>{const f=o3?.jefe;return f&&!f.dead&&foes.includes(f)?f:null};
 const saboteadores=()=>foes.filter(f=>!f.dead&&f.tarea?.sabotaje);
 const arcosConTren=()=>[0,1,2].filter(i=>Ferrocarril.cubre(i)>.35);
 function preparar3(){
  o3={t:0,olas:0,desde:0,limpio:0,pendientes:[],ultimo:false,mitad:false,fin:false,perdido:0,lanzadas:[],apagadas:0,jefe:null,jefeListo:false};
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
  else if(n===0){Misiones.hablar('¡Zapador con una bomba! Bajalo o pegale a la bomba antes de que la tire.','CENTRAL',true);Misiones.hablar('…zapadores a las vías. Vuelen esa formación…','LEGIÓN · INTERCEPTADA')}
  else Misiones.hablar('¡Zapador por el arco '+ARCOS[arcos[0]].toLowerCase()+'!','CENTRAL',true);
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
   f.tarea={sabotaje:true,arco:p.arco,X,Z,t:0,fase:'corre',nombre:1.8,dibujo:dibujarZapador};f.ojos=GLOW.naranja;
   // Zigzag: tres quiebres a los costados antes de llegar.
   f.way=[1,2,3].map(k=>{const u=k/4;return [lerp(f.X,X,u)+(k%2?1:-1)*rand(.9,1.5),lerp(f.Z,Z,u)]}).concat([[X,Z]]);
  }else{
   // La escolta se planta delante del zapador, un poco corrida: tapa medio cuerpo, no la bomba entera.
   const sabo=foes.find(o=>!o.dead&&o.tarea?.sabotaje&&o.tarea.arco===p.arco),lado=pick([-1,1]);
   const [X,Z]=sabo?[sabo.tarea.X+lado*.5,sabo.tarea.Z-.95]:puntoVisible(p.arco,lado*.5,-.95);
   f.tarea={escolta:true,X,Z,en:false,rafaga:0};f.way=[[X,Z]];f.tm=rand(.8,1.4);darPaves(f);f.alPerderPaves=sinPaves;
  }
 }
 function detonar(b){
  const [cx]=ARCOS_ANDEN[b.arco],pega=Ferrocarril.cubre(b.arco)>.2,X=(cx-800)*20.8/F;
  boomFx(X,.6,20.8,1.25);SFX.boom(panOf(X),1.1);shake=Math.max(shake,.45);vibrar(.6,180);
  if(pega){
   Ferrocarril.golpe(sab().dano,cx);
   const queda=Ferrocarril.integridad;
   if(queda>0)Misiones.hablar(queda<.35?'¡El tren no aguanta otra carga!':'¡Le dieron al tren! Sigue andando, pero no aguanta muchas.','CENTRAL',true);
  }else Misiones.hablar('Explotó en la vía vacía. El tren ya había pasado.','CENTRAL',true);
 }
 // Sin nada más que hacer en la plaza, se van por el costado más cercano y desaparecen.
 function retirar(f){
  leave(f);release(f);
  const lado=Math.sign(f.X)||1;f.tarea={retira:true,X:lado*(1000/sOf(f.Z)+2.5),Z:f.Z};f.way=[[f.tarea.X,f.Z]];f.paves&&(f.paves.caido||soltarPaves(f,false));
 }
 function paso3(dt){
  // Zapador abatido antes de tirarla: la bomba se apaga en el piso.
  for(const f of foes){const t=f.tarea;if(f.dead&&t?.sabotaje&&!t.jefe&&!t.solto&&!t.apagada){
   t.apagada=true;SFX.apaga(panOf(f.X));puff('smoke',f.X+.2,.3,f.Z-.2,{vy:.6,r:.2,gr:.8,life:1.2,a:.6});
   if(!o3.apagadas++)Misiones.hablar('Zapador abajo. La bomba no va a explotar.','CENTRAL',true);
  }}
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
  if(o3.t>1.6&&!Ferrocarril.estado.marcha){Ferrocarril.partir();Misiones.hablar('Maquinista a central: arrancamos. Cúbranme las vías.','MAQUINISTA')}
  pasoLanzadas(dt);
  const p=Ferrocarril.progreso();
  if(p>=1){
   if(!o3.fin){
    o3.fin=true;queue=[];o3.pendientes=[];
    for(const f of foes)if(!f.dead&&!f.k.big)retirar(f);
    Misiones.hito('EL TREN SALIÓ');
    const d=dinamitero();if(d)cazar(d);
    Misiones.hablar('¡Salió! ¡El tren salió!','CENTRAL',true,true);
   }
   // La viñeta de cierre llega por Misiones.cierre, cuando la plaza quedó vacía y se juntó el botín.
   return;
  }
  if(!o3.jefeListo&&p>=.52&&!o3.pendientes.length&&saboteadores().length<2){traerDinamitero();return}
  if(!o3.mitad&&p>=.5){o3.mitad=true;Misiones.hito('MEDIO TREN AFUERA');Misiones.hablar('La formación ya va por la mitad del andén.')}
  if(dinamitero()){/* mientras él trabaja no manda a nadie más */}
  else if(!o3.ultimo&&p>=.76){o3.ultimo=true;llamarSabotaje(true)}
  else if(o3.t>4.5){
   const activos=saboteadores().length+o3.pendientes.filter(q=>q.tipo==='saboteador').length;
   if(o3.olas===0||activos===0&&o3.limpio>1.5&&o3.desde>4||o3.desde>11&&activos<sab().a_la_vez)llamarSabotaje(false);
  }
  relevar3();
  if(o3.t>4)refuerzos(dt);
 }
 // ───────── El Dinamitero ─────────
 // Entra con el tren a medio salir y va de arco en arco con cargas más rápidas que las de su gente.
 // Pegarle a la bomba le explota encima y lo deja aturdido. Si el tren se le escapa, va por Cabral.
 function traerDinamitero(){
  o3.jefeListo=true;
  if(!enlist('demoledor'))return;
  const f=o3.jefe=foes.at(-1),lado=f.X<0?-1:1;
  f.hp=f.max=Math.round(62*(1+.12*(dif().dano>1?1:0)));f.k={...f.k,score:1300};
  f.X=lado*6.4;f.Z=16;f.way=[];f.accion=null;f.ojos=GLOW.naranja;
  for(const [i,o] of f.feet.entries()){o.X=f.X+(i?.2:-.2);o.Z=f.Z;o.Y=0;o.on=true}
  f.tarea={sabotaje:true,jefe:true,arco:1,X:0,Z:0,t:0,fase:'elige',nombre:0,rapidez:.86,aturdido:0,dibujo:dibujarZapador};
  Misiones.hablar('…si quieren algo bien hecho, voy yo. A ver ese tren…','LEGIÓN · INTERCEPTADA',true);
  presentarSoldado('dinamitero',f,{X:lado*3.2,Z:15,paso(dt,t,en){f.gun=.95;if(en(.05))SFX.wave();if(en(1.5))SFX.bomba(.8)}});
 }
 function cazar(f){ // sin tren, pelea como el demoledor que es
  f.tarea=null;f.accion=null;f.tm=2.2;f.way=[[f.X>0?2.6:-2.6,13]];f.thr=-1;
  Jefes.fase('…se me fue el tren. Me conformo con Cabral…');
 }
 function pensarDinamitero(f,dt){
  const t=f.tarea;let H=.86,L=0,gun=.95;
  if(!t.herido&&f.hp<f.max*.5){t.herido=true;t.rapidez=.68;Jefes.fase('…¡más mecha! ¡Esta no la apagan!…');queue.push('soldado','granadero');baseOleada.total+=2}
  if(t.aturdido>0){t.aturdido-=dt;go(f,f.X,f.Z,0,dt);f.st='run';if(t.aturdido<=0)t.fase='elige';return{H:.6,L:Math.sin(t.aturdido*15)*.1,gun:1.1}}
  if(t.fase==='elige'){
   const libres=arcosConTren().filter(i=>i!==t.arco),arco=pick(libres.length?libres:arcosConTren());
   if(arco===undefined){go(f,f.X,f.Z,0,dt);return{H,L,gun}}
   const [X,Z]=puntoVisible(arco,rand(-.3,.3),-1.2);
   Object.assign(t,{arco,X,Z,t:0,fase:'corre',solto:false});f.way=[[X,Z]];
  }
  if(t.fase==='corre'){
   const d=go(f,t.X,t.Z,2.9,dt);L=clamp(f.vx*.04,-.16,.16);f.st='run';
   if(d<.3){t.fase='arma';SFX.cover()}
   return{H:.82,L,gun};
  }
  go(f,f.X,f.Z,0,dt);
  if(t.fase==='arma'){
   f.st='sabotaje';
   if(!waiting()){
    const antes=t.t,T=sab().T*t.rapidez;t.t+=dt;const u=t.t/T,ritmo=u>.7?5:u>.4?3:2;t.u=u;
    if(Math.floor(antes*ritmo)!==Math.floor(t.t*ritmo))SFX.bomba(u);
    if(t.bomba&&Math.random()<dt*16)spark(worldX(t.bomba.x+t.bomba.w*.85,f.Z),worldY(t.bomba.y+t.bomba.h*.5,f.Z),f.Z-.3,2.5,'#ffd27a',.25);
    if(u>=1){t.fase='lanza';f.thr=0}
   }
   return{H:.62,L,gun:1.05};
  }
  f.st='throw';f.thr+=dt/.85;
  if(f.thr>.58&&!t.solto){t.solto=true;SFX.toss();o3.lanzadas.push({X0:f.X,Z0:f.Z,arco:t.arco,t:0})}
  if(f.thr>=1){f.thr=-1;t.fase='elige'}
  return{H:.86,L,gun:.6};
 }
 // Zapador: no se parece a nadie. Lleva una bomba con luz roja en las manos, tiene los ojos naranja
 // y un ícono de bomba arriba. Corre en zigzag, se arrodilla frente al arco a cebarla (reloj alrededor
 // de la bomba, chispas de la mecha, pitido que se acelera) y la tira contra la reja del tren.
 // Matarlo apaga la bomba. Pegarle a la bomba la hace estallar en sus manos y se lleva a los de al lado.
 function pensarZapador(f,dt){
  const t=f.tarea;let H=.84,L=0,gun=.95;
  if(f.cv)leave(f);
  t.nombre=Math.max(0,t.nombre-dt);
  if(t.fase==='corre'){
   if(f.way.length){
    const w=f.way[0],d=go(f,w[0],w[1],f.k.speed*(f.apuro>0?1.5:1.3),dt);
    H=.78;L=clamp(f.vx*.06,-.28,.28);f.st='run';
    if(d<.3)f.way.shift();
    return{H,L,gun};
   }
   if(Math.hypot(t.X-f.X,t.Z-f.Z)>.35){f.way=[[t.X,t.Z]];return{H,L,gun}}
   t.fase='arma';SFX.cover();
  }
  go(f,f.X,f.Z,0,dt);
  if(t.fase==='arma'){
   f.st='sabotaje';H=.48;gun=1.05;
   if(!waiting()){
    const antes=t.t,T=sab().T;t.t+=dt;const u=t.t/T,ritmo=u>.7?5:u>.4?3:2;
    if(Math.floor(antes*ritmo)!==Math.floor(t.t*ritmo))SFX.bomba(u);
    if(t.bomba&&Math.random()<dt*14)spark(worldX(t.bomba.x+t.bomba.w*.85,f.Z),worldY(t.bomba.y+t.bomba.h*.5,f.Z),f.Z-.3,2.5,'#ffd27a',.25);
    if(t.t>=T){t.fase='lanza';f.thr=0;f.did=0}
   }
   return{H,L,gun};
  }
  // La tira: el brazo hace el gesto del granadero y la bomba vuela hacia la reja.
  f.st='throw';H=.82;gun=.6;
  f.thr+=dt/.85;
  if(f.thr>.58&&!t.solto){t.solto=true;SFX.toss();o3.lanzadas.push({X0:f.X,Z0:f.Z,arco:t.arco,t:0})}
  if(f.thr>=1){f.thr=-1;retirar(f)}
  return{H,L,gun};
 }
 function pensarRetirada(f,dt){
  const t=f.tarea,d=go(f,t.X,t.Z,f.k.speed*1.25,dt);f.st='run';
  if(d<.4)f.fuera=true;
  return{H:.82,L:clamp(f.vx*.05,-.24,.24),gun:.5};
 }
 // Bomba de la Legión (arte de Nano Banana, 144 × 118), un poco apagada para la noche.
 let bombaTono=null;
 const BOMBA_PROP=118/144;
 const bomba=()=>bombaTono??=mk(IMG.bomba_zapador.width,IMG.bomba_zapador.height,g=>{g.filter='brightness(.85)';g.drawImage(IMG.bomba_zapador,0,0)});
 // Dónde está la bomba en pantalla: en las manos, a la altura del pecho al correr y de las rodillas al cebarla.
 function cajaBomba(f){
  const p=f.pose;if(!p)return null;const w=p.s*.5,h=w*BOMBA_PROP;
  return {x:p.hand.x-w*.35,y:p.hand.y-h*.65,w,h};
 }
 function dibujarZapador(f,alfa){
  const t=f.tarea,p=f.pose;if(!p)return;
  const conBomba=!t.solto,u=t.fase==='arma'?clamp(t.t/(sab().T*(t.rapidez||1)),0,1):0;
  if(conBomba){
   const b=t.bomba=cajaBomba(f);
   c.save();c.globalAlpha=alfa;c.drawImage(bomba(),b.x,b.y,b.w,b.h);c.restore();
   const prende=window.reducedMotion?true:Math.sin(time*(7+u*34))>-.1;
   if(prende)add(()=>spr(GLOW.rojo,b.x+b.w*.37,b.y+b.h*.53,b.w*1.4,b.w*1.4,.85));
   if(t.fase==='arma'){
    // Reloj alrededor de la bomba: ámbar y después rojo.
    const r=Math.max(12,b.w*.95),cx=b.x+b.w/2,cy=b.y+b.h/2;
    c.save();c.lineWidth=Math.max(3,r*.2);c.strokeStyle='#050b13cc';c.beginPath();c.arc(cx,cy,r,0,TAU);c.stroke();
    c.strokeStyle=u>.7?'#ff5546':'#ffbf57';c.beginPath();c.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();c.restore();
   }
  }
  if(cine)return;
  // Ícono de bomba sobre la cabeza, que se lee de lejos y en las dos cámaras.
  const ix=p.hx,iy=p.hy-p.hr*3.6-(window.reducedMotion?0:Math.sin(time*6)*3),r=Math.max(7,p.s*.13);
  c.save();c.globalAlpha=alfa;c.fillStyle='#ff5546';c.beginPath();c.arc(ix,iy,r+2.5,0,TAU);c.fill();
  c.fillStyle='#120809';c.beginPath();c.arc(ix,iy,r,0,TAU);c.fill();
  c.strokeStyle='#ffd27a';c.lineWidth=2;c.beginPath();c.moveTo(ix+r*.5,iy-r*.6);c.quadraticCurveTo(ix+r*1.1,iy-r*1.5,ix+r*1.5,iy-r*1.2);c.stroke();
  c.restore();
  add(()=>spr(GLOW.oro,ix+r*1.5,iy-r*1.2,r*2.2,r*2.2,.6+.4*Math.sin(time*30)));
  if(t.nombre>0)rotulo(ix,iy-r*2.4,'ZAPADOR','#ff7a4a',20,clamp(t.nombre*2,0,1));
 }
 // Bomba en el aire hacia la reja. Al llegar explota y, si el tren está detrás, lo golpea.
 function pasoLanzadas(dt){
  for(const b of o3.lanzadas){b.t+=dt/.55;if(b.t>=1&&!b.listo){b.listo=true;detonar(b)}}
  o3.lanzadas=o3.lanzadas.filter(b=>!b.listo);
 }
 function dibujarLanzadas(){
  for(const b of o3.lanzadas){
   const [cx]=ARCOS_ANDEN[b.arco],Z1=20.8,X1=(cx-800)*Z1/F,u=b.t,q=proj(lerp(b.X0,X1,u),1.2+2*u*(1-u),lerp(b.Z0,Z1,u)),w=q.s*.45;
   c.save();c.translate(q.x,q.y);c.rotate(u*9);c.drawImage(bomba(),-w/2,-w*BOMBA_PROP/2,w,w*BOMBA_PROP);c.restore();
   add(()=>spr(GLOW.rojo,q.x,q.y,w*1.8,w*1.8,.9));
  }
 }
 // Pegarle a la bomba en las manos: estalla ahí, sin tocar el tren.
 function reventar(f){
  const t=f.tarea;if(t.solto)return;t.solto=true;
  if(t.jefe){
   t.aturdido=2.6;f.thr=-1;points+=300;boomFx(f.X,1.1,f.Z-.3,1.1);SFX.boom(panOf(f.X),1);shake=Math.max(shake,.5);
   Rachas.especial('MECHA CORTA',3);Misiones.hablar('¡Le explotó encima! Está aturdido, tirale.','CENTRAL',true);
   damage(f,13,false,{X:f.X,Z:f.Z});return;
  }
  explode(f.X,.7,f.Z-.25,1.15);points+=200;
  Misiones.hablar('¡Le reventaste la bomba en las manos!','CENTRAL',true);
 }
 // Cartel sobre el arco amenazado: ZAPADOR mientras corre, BOMBA con su avance mientras la ceba.
 function marcas3(){
  const quieto=window.reducedMotion,pulso=quieto?1:.55+.45*Math.sin(time*9);
  for(const f of saboteadores()){
   const t=f.tarea;if(t.solto||t.jefe&&t.fase!=='arma')continue;
   const [cx]=ARCOS_ANDEN[t.arco],y=410,arma=t.fase==='arma',u=arma?clamp(t.t/(sab().T*(t.rapidez||1)),0,1):0;
   const color=arma?'#ff5546':'#ffbf57';
   if(arma)add(()=>spr(GLOW.rojo,cx,535,140,110,.28*pulso));
   c.save();c.globalAlpha=.95;c.fillStyle='#050b13d8';c.fillRect(cx-40,y-12,80,18);
   c.fillStyle=color;c.fillRect(cx-40,y-12,3,18);if(arma)c.fillRect(cx-37,y+3,74*u,3);
   c.font="bold 12px Consolas,monospace";c.textAlign='center';c.fillText(arma?'BOMBA':'ZAPADOR',cx+2,y+1);
   c.globalAlpha=pulso;const v=y-22-(quieto?0:3*Math.sin(time*6));
   c.beginPath();c.moveTo(cx-8,v-8);c.lineTo(cx+8,v-8);c.lineTo(cx,v);c.closePath();c.fill();
   c.restore();
  }
 }
 const def={
  nivel(){Ferrocarril.preparar();Evacuacion.preparar();o2=o3=null;base={kills:stat.kills,shots:stat.shots,hits:stat.hits}},
  oleada(n){
   Evacuacion.configurar(n);Ferrocarril.abrir(n<3);o2=o3=null;
   sonido={altavoz:1.5,tambor:0,compas:0,murmullo:-1,guarda:n===1?8:-1};
   accesoLibre=false;
   if(n===1)Misiones.hablar('Cabral, el último tren sigue en el andén. Nos toca mantener abierta la estación.');
   else if(n===2){preparar2();Misiones.hablar('¡Están entrando por el acceso oeste! ¡Cubran la evacuación!');Misiones.hablar('…cierren los accesos. Que no salga nadie de la estación…','LEGIÓN · INTERCEPTADA')}
   else{preparar3();Misiones.hablar('¡Todos a bordo! ¡Protejan la formación hasta que salga!')}
  },
  paso(dt){
   if(round===1&&!accesoLibre&&baseOleada.total&&!queue.length&&!foes.some(f=>!f.dead)){accesoLibre=true;Misiones.hito('ACCESOS LIBRES')}
   Ferrocarril.paso(dt);Evacuacion.paso(dt);if(round===2&&o2)paso2(dt);if(round===3&&o3)paso3(dt);ambiente(dt)},
  pensar(f,dt){return f.tarea.jefe?pensarDinamitero(f,dt):f.tarea.retira?pensarRetirada(f,dt):f.tarea.sabotaje?pensarZapador(f,dt):pensar(f,dt)},
  // La bomba en manos de un zapador es un blanco: un tiro la revienta.
  blancos:()=>round===3&&o3?saboteadores().filter(f=>!f.tarea.solto&&f.tarea.bomba).map(f=>({Z:f.Z-.3,blanco:(px,py)=>{const b=f.tarea.bomba;if(px<b.x-4||px>b.x+b.w+4||py<b.y-4||py>b.y+b.h+4)return false;stat.hits++;reventar(f);return true}})):[],
  jefe(){const f=dinamitero();return f?{clave:'dinamitero',vida:f.hp/f.max,cortes:[.5],abierto:f.tarea?.aturdido>0}:null},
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
    if(o3.fin&&dinamitero())return 'VENCÉ AL DINAMITERO';
    return o3.fin?'EL TREN SALIÓ':'PROTEGÉ EL TREN · '+Math.floor(Ferrocarril.progreso()*100)+' %';
   }
   return null;
  },
  progreso(){
   if(round===2&&o2)return Evacuacion.avance;
   if(round===3&&o3)return o3.fin?null:Ferrocarril.progreso();
   if(round!==1||!baseOleada.total)return null;
   return 1-(queue.length+foes.filter(f=>!f.dead).length)/baseOleada.total;
  },
  // La segunda oleada termina con la gente arriba y sin asaltantes por llegar.
  cumplida:()=>round===2&&o2?o2.completa&&!o2.pendientes.length:round===3&&o3?!!o3.fin:true,
  resistencia:()=>round===3&&o3?Ferrocarril.integridad:null,
  perdida:()=>round===3&&o3&&o3.perdido>1.8?'EL TREN NO SALIÓ':null,
  cierre(n){if(n===1)Misiones.hablar('Accesos despejados. Que siga subiendo la gente.');if(n===3)iniciarCierre()},
  fondo(){
   // Mismo desplazamiento que la fachada: el tren y la gente quedan detrás de las rejas.
   c.save();c.translate(viewX-camX*(sc.base-sc.hor)/sc.camH,viewY);
   c.save();c.clip(VANO_ANDEN);
   Ferrocarril.dibujar();Ferrocarril.anden();Evacuacion.dibujar();rejasAnden();
   c.restore();
   if(round===2&&o2&&!o2.completa&&!transition)marcas();
   if(round===3&&o3&&!o3.fin&&!transition)marcas3();
   if(round===3&&o3)dibujarLanzadas();
   c.restore();
  },
  piso(){Ferrocarril.reflejos(viewX-camX*(sc.base-sc.hor)/sc.camH,sc.base+viewY)},
  guardar(){return {tren:Ferrocarril.guardar(),evacuacion:Evacuacion.guardar(),base:{...base}}},
  restaurar(d){
   Ferrocarril.restaurar(d.tren);Evacuacion.restaurar(d.evacuacion);
   if(d.base&&['kills','shots','hits'].every(k=>Number.isSafeInteger(d.base[k])&&d.base[k]>=0))base={...d.base};
  }
 };
 Misiones.registrar('constitucion',def);
 return {ACCESOS,puntoAcceso,puntoVisible,cortado,amenazado,get estado(){return o2},duracion};
})();
