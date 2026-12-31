// Juega el juego de verdad en Chrome y comprueba que nada se rompió. Uso: npm test
// Corre dos veces: sobre el código (index.html) y sobre el archivo final (dist/CABRAL.html).
import assert from 'node:assert/strict';
import {open} from './cdp.mjs';
const NIVELES=['constitucion','obelisco','avenida','plaza','interior','mayo','alto'];
const igual=assert.deepEqual;

const pruebas={
 'portada limpia en la primera partida':async b=>{
  igual(await b.ev(`[$('#action').textContent,$('#nueva').hidden,$('#dificultad').hidden,document.title.startsWith('CABRAL')]`),['▶  INICIAR MISIÓN',true,false,true]);
 },
 'la portada no muestra avisos del combate, ni al cargar ni al volver de una partida':async b=>{
  const aviso=`(async()=>{for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r));return $('aside').textContent})()`;
  igual(await b.ev(aviso),'');await b.ev(`reset();show('play');intro=0;ammo=0`);assert.ok((await b.ev(aviso)).startsWith('SIN BALAS'));
  await b.ev('inicio()');igual(await b.ev(aviso),'');
 },
 'los récords viejos se conservan':async b=>{
  await b.ev(`localStorage.setItem('ug4-camp','{"p":4321,"w":9}')`);await b.send('Page.reload');await b.sleep(400);await b.listo();
  igual(await b.ev(`store.get('cabral-record-campana')`),{p:4321,w:9});
 },
 'el parte de misión abre el nivel y Enter lo arranca':async b=>{
  await b.clic('#action');igual(await b.ev(`[state,$('#parteTitulo').textContent]`),['parte','Último tren']);
  await b.tecla('Enter');igual(await b.ev(`[state,fpv]`),['play',false]);
 },
 'cámara, pausa y opciones':async b=>{
  await b.tecla('KeyV');await b.tecla('Escape');igual(await b.ev(`[state,fpv]`),['pause',true]);
  await b.clic('#opcionesPausa');await b.clic('[data-k=movimiento]');
  igual(await b.ev(`[panelAbierto(),reducedMotion,store.get('cabral-opciones').movimiento]`),[true,true,true]);
  await b.tecla('Escape');igual(await b.ev(`[panelAbierto(),state]`),[false,'pause']);
  await b.clic('#action');igual(await b.ev('state'),'play');
 },
 'la cadencia no depende de los cuadros por segundo':async b=>{
  const r=await b.ev(`(()=>{SFX.mute(true);const r=[];for(const fps of[30,50,60,75,90,120,144]){const fila=[];for(const nivel of[0,1]){reset();wave=6;nextWave();show('play');pk.cadencia=nivel;aim.x=700;aim.y=80;keys.add('fire');
   for(let i=0;i<fps*3;i++){hp=100;enfriarDeGolpe();tick(1/fps)}fila.push(stat.shots)}r.push(fila)}return r})()`);
  for(const par of r)igual(par,[37,44]);
 },
 'campaña completa: 7 niveles, 21 oleadas, premios y final':async b=>{
  const r=await b.ev(`(()=>{
   borrarPartida();inicio();start();const ruta=[],premios=[],controles=[];
   if(partida()?.wave!==1)throw Error('Falta el guardado inicial');
   for(let n=1;n<=7;n++){
    if(state!=='parte'||$('#parteTitulo').textContent!==PARTES[n-1][0])throw Error('Falta el parte del nivel '+n);
    if(n>1&&partida().wave!==n)throw Error('No guardó el nivel '+n);
    start();const tipos=new Set(),vistas=new Set();
    for(let i=0;i<9000&&state==='play';i++){
     if(!vistas.has(round)){vistas.add(round);if(round===1)covers[0].hp=11;else if(covers[0].hp>11)throw Error('Se restauró una cobertura entre oleadas')}
     hp=maxHp;tick(1/30);
     if((n===2||n===3||n===4||n===6||n===7)&&!Misiones.enCine()){
      if(!cine)for(const b of Misiones.blancos())b.blanco(b.centro.x,b.centro.y);
      // El Cabildo: los reflectores son parte del decorado y se rompen con el tiro real.
      if(n===7)for(const f of UltimoBalcon.focos)if(!f.danos){const p=proj(f.X,f.Y,f.Z);Profundidad.impacto(p.x,p.y)}
      if(n===2&&round===3&&partida()?.control?.mision?.id!=='obelisco')throw Error('Falta el punto del Vigía');
     }
     if(boss&&!controles.includes(n)){
      const cp=partida()?.control;
      if(!cp||cp.pendientes[0]!==boss.kind||foes.some(f=>!f.dead&&f!==boss))throw Error('Falta el punto antes del jefe '+n);
      controles.push(n);
     }
     for(const f of foes)if(!f.dead){tipos.add(f.kind);if(f.age>.65)damage(f,1000,true)}if(i%90===0)draw();
    }
    ruta.push([sc.img,weapon().name,state,[...tipos],[...vistas]]);
    if(state==='prize'){premios.push($('#prizeTitle').textContent);start()}
    if(state==='perk'){choose(PERKS.find(p=>mejorable(p[0]))[0]);if(combo||comboT||round!==1)throw Error('Estado heredado')}
   }
   return{ruta,premios,controles,guardada:partida(),medallas:[...ganadas],grado:$('#stats em').textContent,epilogo:$('#epilogo').hidden}})()`);
  igual(r.controles,[3,6,7]);
  igual(r.ruta.map(x=>x[0]),NIVELES);for(const x of r.ruta)igual(x[4],[1,2,3]);
  igual(r.premios,r.ruta.slice(1,6).map(x=>x[1]));
  assert.ok(r.ruta[2][3].includes('capitan')&&r.ruta[5][3].includes('capitan'));assert.ok(r.ruta[6][3].includes('jefe'));
  igual([r.ruta[6][2],r.guardada,r.epilogo],['win',null,false]);
  for(const m of['bautismo','intacto','capitan','comandante','republica','desaque'])assert.ok(r.medallas.includes(m),'falta la medalla '+m);
 },
 'el objetivo se lee en ambas cámaras con vista clásica, sin sonido y con movimiento reducido':async b=>{
  const r=await b.ev(`(()=>{
   const antes=opciones.escenarios25,reducido=window.reducedMotion,o=[];
   try{
    opciones.escenarios25=false;window.reducedMotion=true;SFX.mute(true);
    for(const vista of [false,true]){
     jugarNivel(1);intro=0;fpv=vista;draw();
     const ver=()=>{const el=$('#left');if(!el.offsetWidth||!el.offsetHeight)throw Error('Objetivo oculto');o.push(el.textContent)};
     ver();damage(foes[0],1000,false);tick(.02);draw();ver();
     for(let i=0;i<900&&!transition;i++){for(const f of foes)if(!f.dead)damage(f,1000,false);tick(1/30)}
     tick(.02);draw();ver();
    }
   }finally{opciones.escenarios25=antes;window.reducedMotion=reducido;SFX.mute(opciones.mudo);inicio()}
   return o;
  })()`);
  igual(r,Array(2).fill(['DESPEJÁ LOS ACCESOS · 0/6','DESPEJÁ LOS ACCESOS · 1/6','ACCESOS DESPEJADOS']).flat());
 },
 'último tren: la evacuación se frena con los accesos cortados, nunca retrocede y termina con la gente arriba':async b=>{
  const r=await b.ev(`(()=>{
   SFX.mute(true);const o={},radios=new Set();
   // Sin responder: los asaltantes cortan los accesos y el embarque se detiene, sin bajar.
   jugarNivel(1,2);let max=0,bajo=false;
   for(let i=0;i<30*75;i++){hp=100;camion=null;tick(1/30);if(Evacuacion.avance<max)bajo=true;max=Math.max(max,Evacuacion.avance)}
   hud();o.quieto=[bajo,Evacuacion.cortados.join(),max<.6,$('#left').textContent.includes('CORTADO'),state,transition];
   // Matando a todos apenas aparecen, la oleada no termina antes de que suba la gente.
   jugarNivel(1,2);let antes=null;
   // Sin tiempos muertos: aun matando a todos al instante, mientras no sube el último pasajero llega alguien en menos de 4 s.
   let hueco=0,maxHueco=0;
   for(let i=0;i<30*80&&!transition;i++){hp=100;tick(1/30);for(const f of foes)if(!f.dead&&f.age>.3)damage(f,1000,true);if(Misiones.radio)radios.add(Misiones.radio);if(!antes&&!queue.length&&!foes.some(f=>!f.dead))antes=Evacuacion.avance;
    if(Evacuacion.avance<1&&!foes.some(f=>!f.dead)){hueco+=1/30;maxHueco=Math.max(maxHueco,hueco)}else hueco=0}
   for(let i=0;i<60;i++){tick(1/30);if(Misiones.radio)radios.add(Misiones.radio)}
   hud();o.rapido=[antes<1,Evacuacion.avance,!!transition,$('#left').textContent,Ferrocarril.estado.objetivo,stat.kills<=80,maxHueco<4];
   o.radios=[...radios].some(t=>t.includes('último pasajero'));
   inicio();return o;
  })()`);
  igual(r.quieto,[false,'true,true',true,true,'play',0]);
  igual(r.rapido,[true,1,true,'EVACUACIÓN COMPLETA',0,true,true]);
  assert.ok(r.radios,'falta el aviso de radio al completar la evacuación');
 },
 'último tren: el pavés frena las balas de frente, la cabeza asomada se puede bajar y una granada se lo arranca':async b=>{
  const r=await b.ev(`(()=>{
   SFX.mute(true);entrada='teclado';jugarNivel(1,2);const o={};let f=null;
   for(let i=0;i<30*20&&!f;i++){hp=100;camion=null;tick(1/30);for(const g of foes)if(!g.dead&&!g.tarea)damage(g,1000,true);f=foes.find(g=>!g.dead&&g.tarea?.en)}
   if(!f)throw Error('No se plantó ningún escudero');
   const solo=()=>{for(const g of foes)if(g!==f&&!g.dead)damage(g,1000,true)}; // nadie más en la línea de tiro
   f.tm=99;f.tarea.rafaga=0;for(let i=0;i<20;i++){hp=100;tick(1/30);solo()}draw();
   const tirarA=(x,y)=>{aim.x=x;aim.y=y;bloom=0;fire=0;shoot()};
   const b=cajaPaves(f),vida=f.hp;
   for(let i=0;i<4;i++)tirarA(b.x+b.w/2,b.y+b.h*.2); // arriba: el centro puede quedar detrás de una barrera de la plaza
   o.frena=[f.hp===vida,f.paves.hp<f.paves.max,!f.paves.caido,!!foes.find(g=>g===f&&!g.dead)];
   // Se asoma a tirar: la cabeza queda por encima del pavés.
   f.tarea.rafaga=4;f.next=9;for(let i=0;i<12;i++){hp=100;tick(1/30)}draw();
   o.asoma=f.pose.hy+f.pose.hr*.3<cajaPaves(f).y;
   tirarA(f.pose.hx,f.pose.hy);o.cabeza=!!f.dead;
   // Otro escudero: la onda de una granada le arranca el pavés.
   jugarNivel(1,2);f=null;
   for(let i=0;i<30*20&&!f;i++){hp=100;camion=null;tick(1/30);f=foes.find(g=>!g.dead&&g.tarea?.en)}
   f.hp=f.max=999;explode(f.X,.3,f.Z+.4,1);o.granada=[f.paves.caido,!f.dead];
   // A tiros se parte en dos, y el escudero no se queda parado: deja el arco y busca otra cobertura.
   jugarNivel(1,2);f=null;
   for(let i=0;i<30*20&&!f;i++){hp=100;camion=null;tick(1/30);f=foes.find(g=>!g.dead&&g.tarea?.en)}
   f.tm=99;f.tarea.rafaga=0;for(let i=0;i<10;i++){hp=100;tick(1/30);solo()}
   // Cuenta solo los tiros que pegaron en el escudo: a veces se cruza otro soldado.
   let tiros=0,intentos=0;while(!f.paves.caido&&intentos++<40){draw();const c2=cajaPaves(f),antes=f.paves.hp;tirarA(c2.x+c2.w/2,c2.y+c2.h*.2);if(f.paves.hp<antes||f.paves.caido)tiros++}
   const xAntes=f.X;for(let i=0;i<45;i++){hp=100;tick(1/30)}
   o.rompe=[f.paves.partido,tiros<=Math.ceil(PAVES.hp/weapon().power)?true:'tiros '+tiros,!f.tarea,Math.abs(f.X-xAntes)>.3||!!f.cv];
   // El zapador: pegarle a la bomba que tiene en las manos la hace estallar y lo mata.
   jugarNivel(1,3);let z=null;
   for(let i=0;i<30*30&&!z;i++){hp=100;camion=null;tick(1/30);for(const g of foes)if(!g.dead&&!g.tarea)damage(g,1000,true);z=foes.find(g=>!g.dead&&g.tarea?.sabotaje&&g.tarea.fase==='arma')}
   draw();const bomba=z.tarea.bomba,integra=Ferrocarril.integridad;tirarA(bomba.x+bomba.w/2,bomba.y+bomba.h/2);
   for(let i=0;i<60;i++){hp=100;tick(1/30)}
   o.bomba=[!!z.dead,z.tarea.solto,Ferrocarril.integridad===integra];
   inicio();return o;
  })()`);
  igual(r.frena,[true,true,true,true]);
  igual([r.asoma,r.cabeza],[true,true]);
  igual(r.granada,[true,true]);
  igual(r.rompe,[true,true,true,true]);
  igual(r.bomba,[true,true,true]);
 },
 'último tren: el tren sale con los saboteadores a raya y las cargas lo destruyen si nadie responde':async b=>{
  const r=await b.ev(`(()=>{
   SFX.mute(true);const o={};
   // Sin responder a los saboteadores: cada carga le baja la integridad hasta destruirlo.
   jugarNivel(1,3);let bajo=0;
   for(let i=0;i<30*100&&state==='play';i++){hp=100;tick(1/30);hud();if(Ferrocarril.integridad<1&&!bajo)bajo=$('#resistenciaMision i').style.width}
   o.pierde=[state,$('#message').textContent,parseFloat(bajo)<100,Ferrocarril.progreso()<1];
   // Respondiendo: el tren sale, los que quedan se repliegan sin contar como bajas y la oleada se gana.
   jugarNivel(1,3);const radios=new Set();let integra=1,fuera=0,vineta=0,antesVineta=0;
   for(let i=0;i<30*130&&!Misiones.enCine();i++){hp=100;tick(1/30);if(Misiones.radio)radios.add(Misiones.radio);
    if(i===300){aim.x=808;aim.y=540;for(let k=0;k<8;k++){bloom=0;fire=0;shoot()}integra=Ferrocarril.integridad}
    for(const f of foes){const t=f.tarea;if(f.dead||t?.retira)continue;if(t?.sabotaje?t.fase==='arma'&&t.t>1.5:f.age>3)damage(f,1000,true)}}
   vineta=+Misiones.enCine();draw();hud();o.gana=[!!transition,Ferrocarril.progreso(),Ferrocarril.integridad,integra,$('#left').textContent,foes.filter(f=>!f.dead).length];
   o.radio=[...radios].some(t=>t.startsWith('¡Salió!'));o.vineta=[vineta];
   // La placa final pasa directo al arma desbloqueada, sin volver al juego en el medio.
   for(let i=0;i<30*10&&Misiones.enCine();i++)Misiones.pasoCine(1/30);o.vineta.push(state,transition);
   inicio();return o;
  })()`);
  igual(r.pierde,['lost','EL TREN NO SALIÓ',true,true]);
  igual(r.gana,[true,1,1,1,'EL TREN SALIÓ',0]);
  assert.ok(r.radio,'falta la radio de la victoria');
  igual(r.vineta,[1,'win',0]); // en Entrenamiento después de la placa va el resultado
 },
 'último tren: hay punto de control antes de la salida y el reintento vuelve al tren detenido':async b=>{
  igual(await b.ev(`(()=>{
   SFX.mute(true);borrarPartida();inicio();reset();wave=1;nextWave();guardarPartida();show('play');round=2;reinforce();
   for(let i=0;i<30*90&&round===2;i++){hp=maxHp;tick(1/30);for(const f of foes)if(!f.dead&&f.age>.3)damage(f,1000,true)}
   const c=partida()?.control;return [round,!!c?.mision,c?.round,c?.mision?.tren?.integridad];
  })()`),[3,true,3,1]);
  const puntos=await b.ev('partida().points');
  await b.send('Page.reload');await b.sleep(400);await b.listo();
  igual(await b.ev("$('#action').textContent"),'▶  CONTINUAR · PARTIDA DEL TREN');
  igual(await b.ev(`(()=>{SFX.mute(true);start();tick(1/30);hud();
   const r=[state,wave,round,points,Ferrocarril.integridad,Ferrocarril.progreso(),$('#left').textContent];
   for(let i=0;i<30*100&&state==='play';i++){hp=maxHp;tick(1/30)}
   r.push(state,$('#action').textContent);start();tick(1/30);r.push(state,round,stat.reintentos,Ferrocarril.integridad);
   borrarPartida();inicio();return r})()`),['play',1,3,puntos,1,0,'PROTEGÉ EL TREN · 0 %','lost','▶  REINTENTAR · PARTIDA DEL TREN','play',3,1,1]);
 },
 'último tren: Constitución juega su misión sin tocar los otros niveles ni la instrucción':async b=>{
  const r=await b.ev(`(()=>{
   SFX.mute(true);const o={};
   jugarNivel(1);intro=0;tick(1/30);hud();
   const radio=$('#radioMision'),barra=$('#progresoMision');
   o.inicio=[Misiones.id,Misiones.radio.startsWith('Cabral, el último tren'),radio.hidden,barra.hidden,$('#left').textContent,Ferrocarril.puertas().length];
   const puntos=points;
   for(let i=0;i<450;i++){hp=100;tick(1/30);if(i%60===0)for(const v of[false,true]){fpv=v;draw()}}
   o.evacuacion=[Evacuacion.subidos>0,Ferrocarril.ocupacion>.3,points===puntos,radio.hidden];
   const vivo=foes.find(f=>!f.dead);damage(vivo,1000,false);tick(1/30);hud();
   o.avance=[$('#left').textContent,+barra.firstChild.style.width.replace('%','')>0];
   jugarNivel(1,2);tick(1/30);hud();
   o.oleada2=[Misiones.radio.includes('acceso oeste'),$('#left').textContent,barra.hidden];
   jugarNivel(7);tick(1/30);hud();
   o.otro=[Misiones.id,Misiones.radio.startsWith('Te buscan con los reflectores'),$('#left').textContent.startsWith('REFLECTORES 0/2')];
   jugarNivel(1);Instruccion.empezar();tick(1/30);hud();
   o.instruccion=[Misiones.id,radio.hidden,$('#left').textContent];
   Instruccion.cancelar();campaign=false;practica=false;reset();show('play');tick(1/30);hud();
   o.balcon=[Misiones.id,barra.hidden];
   campaign=true;label();inicio();return o;
  })()`);
  igual(r.inicio,['constitucion',true,false,false,'DESPEJÁ LOS ACCESOS · 0/6',1]);
  igual(r.evacuacion,[true,true,true,true]);
  igual(r.avance,['DESPEJÁ LOS ACCESOS · 1/6',true]);
  igual(r.oleada2,[true,'EVACUACIÓN · 0 %',false]);
  igual(r.otro,['alto',true,true]);
  igual(r.instruccion,[null,true,'INSTRUCCIÓN']);
  igual(r.balcon,[null,true]);
 },
 'morir vuelve al comienzo del nivel, no de la campaña':async b=>{
  const r=await b.ev(`(()=>{reset();wave=4;points=9000;pk.manos=2;nextWave();guardarPartida();show('play');points=15000;stat.kills=40;wound(9999,0);tick(1/60);const cae=state==='play'&&muerte>0;for(let i=0;i<200;i++)tick(1/60);if(!cae)throw Error('No hubo animación de muerte');
   const perdio=[state,$('#action').textContent];start();return[perdio,state,wave,points,pk.manos,stat.kills,stat.reintentos]})()`);
  igual(r,[['lost','▶  REINTENTAR NIVEL 4'],'parte',4,9000,2,0,1]);
 },
 'Kilómetro cero: señuelo, tiro de altura, reintento y cierre salteable':async b=>{
  const r=await b.ev(`(()=>{
   const anterior=store.get(PARTIDA),o=[],mov=window.reducedMotion,capas=opciones.escenarios25;
   try{
    inicio();campaign=true;reset();wave=2;nextWave();round=2;show('play');points=2300;reinforce();
    const cp=partida();o.push(cp.control.mision.id,cp.wave,cp.control.round);
    inicio();o.push($('#action').textContent);start();intro=0;
    for(let i=0;i<90&&!Misiones.blancos().length;i++)tick(1/30);
    if(cine)terminarCine();
    o.push(KilometroCero.puestos.some(p=>p.estado==='senuelo'),Misiones.blancos().length);
    const blanco=Misiones.blancos()[0].centro;
    aim.x=blanco.x;aim.y=blanco.y;draw();shoot();o.push(stat.hits>0,KilometroCero.puestos.some(p=>p.roto));
    wound(9999,0);for(let i=0;i<100&&state==='play';i++)tick(1/30);
    start();o.push(wave,round,points,KilometroCero.puestos.some(p=>p.roto));
    fpv=true;window.reducedMotion=true;opciones.escenarios25=false;
    for(let i=0;i<2400&&state==='play'&&!Misiones.enCine();i++){
     hp=100;tick(1/30);for(const f of foes)if(!f.dead)damage(f,999,true);
     for(const b of Misiones.blancos())b.blanco(b.centro.x,b.centro.y);
    }
    const p=points;tick(.5);draw();o.push(Misiones.enCine(),KilometroCero.bajas,points===p);
    press('Enter');keys.clear();for(let i=0;i<25;i++)tick(1/30);o.push(state);
    return o;
   }finally{window.reducedMotion=mov;opciones.escenarios25=capas;store.set(PARTIDA,anterior);inicio()}
  })()`);
  igual(r,['obelisco',2,3,'▶  CONTINUAR · EL VIGÍA',true,1,true,true,2,3,2300,false,true,1,true,'prize']);
 },
 'Luces en la avenida: desembarco, torreta, convoy aliado, controles y viñeta':async b=>{
  const r=await b.ev(`(()=>{
   const anterior=store.get(PARTIDA),o=[],avance=()=>{hp=maxHp;if(cine?.m)terminarCine();tick(1/30)};
   try{
    jugarNivel(3);intro=0;
    for(let i=0;i<210;i++)avance();
    o.push(LucesAvenida.vehiculo.descargo,baseOleada.total);
    for(const n of [1,2,3]){
     jugarNivel(3,n);intro=0;let ataco=false;
     for(let i=0;i<160;i++){avance();ataco||=shots.some(s=>s.vehiculo)}
     if(!ataco)throw Error('No abrió fuego el vehículo de la oleada '+n);
     const b=Misiones.blancos()[0];
     for(let i=0;i<15;i++)b.blanco(b.centro.x,b.centro.y);
     if(!Misiones.blancos().length)throw Error('Blindaje insuficiente');
     for(let i=0;i<120&&Misiones.blancos().length;i++){
      const p=Misiones.blancos()[0].centro;b.blanco(p.x,p.y);
     }
     for(let i=0;i<60;i++)avance();
     if(Misiones.guardar().chatarra.length!==1)throw Error('Faltan restos en la calzada');
     draw();
    }
    jugarNivel(3,2);intro=0;
    for(let i=0;i<600&&!camion;i++){
     avance();const v=LucesAvenida.vehiculo;
     if(!v||v.fin||Math.abs(v.X)>6)continue;
     const p=Columna.centro(v,v.pinchada<0?[v.k.ruedas[0],v.k.eje]:v.k.torre);
     Misiones.blancos()[0].blanco(p.x,p.y);
    }
    o.push(camion?.tipo,Misiones.guardar().silenciadas,Misiones.blancos().length);
    inicio();campaign=true;reset();wave=3;pk.manos=2;nextWave();round=2;show('play');reinforce();
    o.push(partida().control.mision.id);inicio();start();o.push(round,pk.manos);
    for(let i=0;i<1200&&!Misiones.enCine();i++){
     avance();if(cine)terminarCine();
     for(const f of foes)if(!f.dead)damage(f,999,true);
     for(const b of Misiones.blancos())b.blanco(b.centro.x,b.centro.y);
    }
    const antes=points;tick(1.5);draw();
    o.push(partida().control.pendientes[0],Misiones.enCine(),points===antes);
    press('Enter');keys.clear();for(let i=0;i<20;i++)avance();o.push(state);
    return o;
   }finally{store.set(PARTIDA,anterior);inicio()}
  })()`);
  igual(r,[true,8,'blindado',2,0,'avenida',3,2,'capitan',true,true,'prize']);
 },
 'Bajo la cúpula: atacan el Congreso, se los frena, bomba en la puerta, pérdida y control':async b=>{
  const r=await b.ev(`(()=>{
   const anterior=store.get(PARTIDA),o=[];
   const avanzar=n=>{for(let i=0;i<n;i++)Misiones.paso(1/30)};
   try{
    // El lanzacohetes entra, apunta de espaldas hacia su blanco y cae sin llegar a tirar.
    jugarNivel(4,1);intro=0;avanzar(130);
    const a=BajoCupula.atacantes[0],t=Misiones.blancos().find(b=>b.asaltante);
    o.push(a.tipo,a.st);
    for(let i=0;i<9;i++)t.blanco(t.centro.x,t.centro.y);
    o.push(a.st,Misiones.guardar().salvados,BajoCupula.integridad===100);
    // Sin respuesta, el cohete llega, abre un boquete y baja la integridad hasta perder.
    jugarNivel(4,1);intro=0;
    for(let i=0;i<400&&!BajoCupula.misiles.length;i++)avanzar(1);
    o.push(BajoCupula.misiles.length,BajoCupula.heridas.length);
    avanzar(30);o.push(BajoCupula.heridas.length,BajoCupula.integridad<=93);draw();
    avanzar(9000);o.push(Misiones.perdida());
    // Morteros, bloques y observadores.
    jugarNivel(4,2);intro=0;avanzar(220);
    o.push(hp<maxHp,Misiones.guardar().escombros.includes(2));
    hp=maxHp;cover=1;asoma=0;avanzar(220);o.push(hp===maxHp);
    for(let i=0;i<5;i++)for(const b of Misiones.blancos())b.blanco(b.centro.x,b.centro.y);
    o.push(Misiones.guardar().abatidos,Misiones.blancos().filter(b=>!b.asaltante).length);
    // La bomba sube la escalinata. Interceptada no daña; plantada, sí.
    for(const frenar of [true,false]){
     jugarNivel(4,2);intro=0;let z=null;
     for(let i=0;i<1500&&!z;i++){avanzar(1);for(const a of BajoCupula.atacantes)if(a.tipo!=='bomba'&&a.st!=='cae')a.hp=0,a.st='cae',a.t=9;z=BajoCupula.atacantes.find(a=>a.st==='planta')}
     const antes=BajoCupula.integridad;draw();
     if(frenar){const b=Misiones.blancos().find(b=>b.Z===z.Z);for(let i=0;i<9;i++)b.blanco(b.centro.x,b.centro.y)}
     avanzar(110);o.push(z.Y>2,frenar?BajoCupula.integridad===antes:BajoCupula.integridad<antes&&BajoCupula.heridas.includes(6));
    }
    inicio();campaign=true;reset();wave=4;pk.manos=2;nextWave();show('play');intro=0;
    avanzar(400);const antes=Misiones.guardar();
    round=2;reinforce();o.push(partida().control.mision.id,antes.integridad<100);
    inicio();start();o.push(round,pk.manos,Misiones.guardar().integridad===antes.integridad&&BajoCupula.heridas.length>=antes.heridas.length);
    hud();o.push($('#resistenciaMision small').textContent);
    // Los controles de tres puestos siguen sirviendo.
    const viejo=partida();const m=viejo.control.mision;delete m.integridad;delete m.heridas;m.linea=[4,2,0];store.set(PARTIDA,viejo);
    inicio();start();o.push(round,BajoCupula.integridad);
    return o;
   }finally{store.set(PARTIDA,anterior);inicio()}
  })()`);
  igual(r,['cohete','apunta','cae',1,true,1,0,1,true,'El Congreso no resistió el ataque.',true,true,true,4,0,true,true,true,true,'plaza',true,3,2,true,'CONGRESO',3,50]);
 },
 'Pasos perdidos: la técnica entra, repara, se cubre, se pierde y se cierra con viñeta':async b=>{
  const r=await b.ev(`(()=>{
   const anterior=store.get(PARTIDA),o=[],limpiar=()=>{for(const f of foes)if(!f.dead)damage(f,999,true)};
   try{
    jugarNivel(5,3);intro=0;o.push(PasosPerdidos.tecnica.st,Misiones.objetivo(1));
    for(let i=0;i<150;i++){hp=maxHp;limpiar();tick(1/30)}
    o.push(PasosPerdidos.tecnica.st);
    // Trabaja por debajo del borde de las bolsas (722): el campo de tiro queda libre.
    o.push(PasosPerdidos.techo>=718);
    // Sin cubrirla, los tiros la alcanzan. El azar puede cortar algún ataque, así que hay tres intentos.
    for(let k=0;k<3&&state!=='lost';k++){jugarNivel(5,3);intro=0;
    for(let i=0;i<4000&&state==='play';i++){hp=maxHp;foes=foes.filter(f=>!f.k.big||f.ficha);for(const f of foes)if(!f.dead&&!f.ficha){leave(f);f.st='open';f.tm=9;f.way=[];f.vis=1;f.Z=Math.min(f.Z,14);f.X=clamp(f.X,-4,1.5)}tick(1/30)}}
    o.push(state,PasosPerdidos.vida);
    inicio();campaign=true;reset();wave=5;nextWave();round=2;show('play');points=1500;reinforce();
    o.push(partida().control.mision.id);
    inicio();start();intro=0;o.push(wave,round,points);
    for(let i=0;i<2400&&state==='play'&&!Misiones.enCine();i++){hp=maxHp;limpiar();tick(1/30)}
    draw();o.push(PasosPerdidos.circuitos,Misiones.enCine());
    tick(.5);press('Enter');keys.clear();for(let i=0;i<25;i++)tick(1/30);o.push(state);
    return o;
   }finally{store.set(PARTIDA,anterior);inicio()}
  })()`);
  igual(r,['entra','CUBRÍ A LA TÉCNICA','trabaja',true,'lost',0,'interior',5,3,1500,3,true,'prize']);
 },
 'el jefe del blindado se asoma, se lo puede bajar y una granada por la escotilla arranca la torreta':async b=>{
  const r=await b.ev(`(()=>{
   const o=[],esperar=()=>{jugarNivel(3,2);intro=0;for(let i=0;i<600;i++){hp=maxHp;tick(1/30);const v=LucesAvenida.vehiculo;if(v?.jefe.st==='fuera'&&v.jefe.sale===1)return v}};
   let v=esperar();const motor=v.motor;
   // Se mete herido al perder cada tramo: ni una ráfaga perfecta a la cabeza lo baja en la primera asomada.
   const tirarle=()=>{const e=Columna.escotilla(v);for(let i=0;i<40&&v.jefe.st==='fuera';i++)Misiones.blancos()[0].blanco(e.x,e.y-e.s*.6)};
   tirarle();o.push(v.jefe.st,v.jefe.hp===v.jefe.max/2);
   for(let i=0;i<400&&!(v.jefe.st==='fuera'&&v.jefe.sale===1);i++){hp=maxHp;tick(1/30)}draw();
   tirarle();o.push(v.jefe.st,v.torre===v.vidaTorre,v.motor===motor);
   o.push(Columna.crear(2,1).jefe.max/Columna.crear(2,1).jefe.tramo);
   v=esperar();explode(worldX(Columna.escotilla(v).x,v.Z),.5,v.Z-.5,1);
   o.push(v.torre,v.motor<v.vidaMotor);
   for(let i=0;i<60;i++){hp=maxHp;tick(1/30)}draw();
   inicio();return o})()`);
  igual(r,['dentro',true,'muerto',true,true,3,0,true]);
 },
 'los tiradores y observadores usan solo las ventanas pintadas':async b=>{
  const r=await b.ev(`(()=>{
   const o=[];
   // Vanos medidos sobre la ilustración: el centro es más oscuro o más claro que la pared, nunca cielo.
   jugarNivel(2,2);intro=0;const vistos=new Set();
   for(let i=0;i<900;i++){hp=maxHp;tick(1/30);for(const t of Misiones.blancos())vistos.add(Ventanas.sitios.some((s,k)=>{const p=Ventanas.pos(k);return Math.abs(p.x-t.centro.x)<1&&Math.abs(p.y-t.centro.y)<1}))}
   o.push(vistos.size===1&&vistos.has(true));
inicio();return o})()`);
  igual(r,[true]);
 },
 'La plaza de todos: ventanas, balizas, zapadores, helicóptero, aguante y viñeta':async b=>{
  const r=await b.ev(`(()=>{
   const anterior=store.get(PARTIDA),o=[],limpiar=()=>{for(const f of foes)if(!f.dead)damage(f,999,true)};
   const tirar=q=>{for(const b of Misiones.blancos())if(!q||b[q])for(let i=0;i<4;i++)b.blanco(b.centro.x,b.centro.y)};
   try{
    jugarNivel(6,1);intro=0;
    for(let i=0;i<2400&&!Misiones.cumplida();i++){hp=maxHp;tick(1/30);tirar()}
    o.push(Misiones.cumplida(),Misiones.guardar().enAltura);draw();
    // Las balizas se encienden de un tiro. Sin defenderlas, los zapadores las vuelan y se pueden volver a encender.
    jugarNivel(6,2);intro=0;tirar('baliza');o.push(LaPlaza.balizas.every(b=>b.estado==='prendida'));
    for(let i=0;i<900&&!LaPlaza.balizas.some(b=>b.estado==='rota');i++){hp=maxHp;tick(1/30)}
    draw();o.push(LaPlaza.balizas.filter(b=>b.estado==='rota').length,LaPlaza.senal>0&&LaPlaza.senal<1);
    for(let i=0;i<2400&&!Misiones.cumplida();i++){hp=maxHp;tick(1/30);tirar()}
    o.push(Misiones.cumplida(),Misiones.guardar().frenados>0);
    // El faro fija a quien se queda quieto y dispara. Los motores al rojo reciben más.
    jugarNivel(6,3);intro=0;let tiros=0;
    for(let i=0;i<400&&!tiros;i++){if(cine)terminarCine();hp=maxHp;x=800;tick(1/30);tiros=shots.filter(s=>s.vehiculo).length}
    o.push(tiros>0);
    for(let i=0;i<200&&!Helicoptero.recalentado;i++){hp=maxHp;tick(1/30)}
    const m=Helicoptero.punto(.2,.36,-.3),v=Helicoptero.vida;Misiones.blancos().find(b=>b.heli).blanco(m.x,m.y);
    o.push(Math.abs((v-Helicoptero.vida)*130-weapon().power*1.5)<.01);
    // Campaña: controles, caída, Capitán, cuenta y cierre.
    inicio();campaign=true;reset();wave=6;nextWave();round=2;show('play');points=3000;reinforce();
    o.push(partida().control.mision.id);inicio();start();intro=0;o.push(wave,round,points,Helicoptero.vivo);
    for(let i=0;i<900&&!boss;i++){if(cine)terminarCine();hp=maxHp;tick(1/30);limpiar();tirar()}
    o.push(partida().control.pendientes[0],!!LaPlaza.restos);
    inicio();start();o.push(boss?.kind,!!LaPlaza.restos,Helicoptero.activo);
    let cuenta=false;
    for(let i=0;i<2600&&!Misiones.enCine();i++){if(cine)terminarCine();hp=maxHp;tick(1/30);cuenta||=LaPlaza.llegada===1;limpiar()}
    draw();o.push(cuenta,LaPlaza.llegada,Misiones.enCine());
    tick(.5);press('Enter');keys.clear();for(let i=0;i<25;i++)tick(1/30);o.push(state);
    return o;
   }finally{store.set(PARTIDA,anterior);inicio()}
  })()`);
  igual(r,[true,6,true,1,true,true,true,true,true,'mayo',6,3,3000,true,'capitan',true,'capitan',true,false,true,2,true,'perk']);
 },
 'El último balcón: reflectores que marcan, guardia, banderas, despedida, duelo por fases y amanecer':async b=>{
  const r=await b.ev(`(()=>{
   const anterior=store.get(PARTIDA),o=[],limpiar=()=>{for(const f of foes)if(!f.dead&&f.kind!=='jefe')damage(f,999,true)};
   const tirar=()=>{for(const b of Misiones.blancos())for(let i=0;i<4;i++)b.blanco(b.centro.x,b.centro.y)};
   const foco=f=>{const p=proj(f.X,f.Y,f.Z);return Profundidad.impacto(p.x,p.y)};
   try{
    // Quieto y sin cubrirse, el haz lo encuentra y los tiros vienen marcados.
    jugarNivel(7,1);intro=0;let marcado=false;
    for(let i=0;i<600&&!marcado;i++){hp=maxHp;x=800;cover=0;tick(1/30);marcado=UltimoBalcon.marcado>0}
    o.push(marcado);
    // El vidrio blindado aguanta dos tiros: el tercero apaga el reflector.
    const f=UltimoBalcon.focos[0];foco(f);foco(f);o.push(f.danos);foco(f);o.push(f.danos);
    for(let i=0;i<2400&&!Misiones.cumplida();i++){hp=maxHp;tick(1/30);tirar();for(const g of UltimoBalcon.focos)if(!g.danos)foco(g)}
    o.push(Misiones.cumplida(),Misiones.guardar().caidos);
    // Sin respuesta, la guardia arría las dos banderas y la misión se pierde.
    jugarNivel(7,2);intro=0;
    for(let i=0;i<2400&&state==='play';i++){hp=maxHp;tick(1/30)}
    o.push(UltimoBalcon.banderas.map(b=>b.estado).join(),state,Misiones.motivo());
    // Defendidas, siguen arriba y Ríos se despide antes de cerrar.
    jugarNivel(7,2);intro=0;
    for(let i=0;i<3000&&!Misiones.cumplida();i++){hp=maxHp;tick(1/30);tirar()}
    o.push(Misiones.cumplida(),UltimoBalcon.banderas.every(b=>b.estado==='arriba'),Misiones.guardar().frenados);
    // Duelo: cada fase cambia el balcón. Al caer el Comandante no entran más refuerzos y amanece.
    jugarNivel(7,3);intro=0;const fases=[];
    for(let i=0;i<5000&&!Misiones.enCine();i++){
     if(cine)terminarCine();hp=maxHp;tick(1/30);limpiar();
     if(boss?.kind==='jefe'&&!boss.dead&&i%4===0)damage(boss,boss.exhausted?80:25,false);
     const ph=UltimoBalcon.fase;if(!fases.includes(ph))fases.push(ph);
     if(ph===2&&!o.relit)o.relit=UltimoBalcon.focos.every(g=>!g.danos);
    }
    o.push(fases.join(),!!o.relit,Profundidad.escena('alto').incendio>0,UltimoBalcon.colapso,UltimoBalcon.amanecer,Misiones.enCine());
    delete o.relit;draw();
    return o;
   }finally{store.set(PARTIDA,anterior);inicio()}
  })()`);
  igual(r,[true,0,1,true,4,'legion,legion','lost','Arriaron las dos banderas de la Rosada.',true,true,6,'1,2,3,4',true,true,1,1,true]);
 },
 'las torretas giran hacia Cabral antes de tirar y la bala sale de la boca dibujada':async b=>{
  const r=await b.ev(`(()=>{
   const o=[];
   for(const lado of [300,1300]){
    jugarNivel(3,2);intro=0;x=lado;let mal=0,tiros=0;
    for(let i=0;i<260;i++){
     hp=maxHp;x=lado;const antes=new Set(shots);tick(1/30);
     const v=LucesAvenida.vehiculo;if(!v||v.fin||!v.torre)continue;
     for(const s of shots)if(s.vehiculo&&!antes.has(s)){
      tiros++;const q=proj(s.X,s.Y,s.Z),X=v.X-v.d*(v.k.torre[0]-250)/v.k.escala;
      if(Math.abs(Math.atan2(nearX(s.target)-X,v.Z-NEARZ)-v.angulo)>.06)mal++;
      const c=Columna.centro(v,v.k.torre);if(Math.hypot(q.x-c.x,q.y-c.y)>220)mal++;
     }
    }
    o.push(tiros>2,mal);
   }
   inicio();return o})()`);
  igual(r,[true,0,true,0]);
 },
 'entrenamiento permite repetir una oleada sin tocar el progreso':async b=>{
  const foto=`JSON.stringify([partida(),store.get('cabral-record-campana'),[...ganadas]])`,antes=await b.ev(foto);
  await b.ev('inicio()');await b.clic('#niveles');await b.clic('[data-n="3"][data-o="2"]');
  igual(await b.ev(`[panelAbierto(),state,wave,round,sc.img,weapon().name]`),[false,'play',3,2,'avenida','SUBFUSIL']);
  const r=await b.ev(`(()=>{const o=[];for(let n=1;n<=7;n++)for(let k=1;k<=3;k++){jugarNivel(n,k);if(state!=='play'||wave!==n||round!==k||sc.img!==routeIds[n-1])o.push([n,k,state,wave,round]);for(let i=0;i<20;i++)tick(1/30);draw()}
   points=999999;wound(9999,0);for(let i=0;i<200;i++)tick(1/60);o.push(state,$('#action').textContent);start();o.push(state,wave,round);
   for(let i=0;i<9000&&state==='play';i++){hp=maxHp;tick(1/30);for(const f of foes)if(!f.dead&&f.age>.65)damage(f,1000,true)}o.push(state);return o})()`);
  igual(r,['lost','▶  REPETIR OLEADA 3','play',7,3,'win']);
  igual(await b.ev("[$('#epilogo').hidden,$('#niveles').hidden,$('#action').textContent]"),[true,false,'▶  REPETIR OLEADA 3']);
  await b.clic('#niveles');await b.clic('[data-n="1"][data-o="1"]');
  igual(await b.ev(`(()=>{for(let i=0;i<900&&state==='play';i++){hp=100;tick(1/30);for(const f of foes)if(!f.dead)damage(f,999,true)}
   const r=[state,wave,round];start();return [...r,state,wave,round]})()`),['win',1,1,'play',1,1]);
  igual(await b.ev(foto),antes);await b.ev('inicio()');igual(await b.ev('[practica,$("#action").textContent]'),[false,'▶  CONTINUAR · NIVEL 4']);
 },
 'la partida sobrevive a cerrar el juego':async b=>{
  await b.send('Page.reload');await b.sleep(400);await b.listo();
  igual(await b.ev(`$('#action').textContent`),'▶  CONTINUAR · NIVEL 4');
  await b.clic('#action');igual(await b.ev(`[state,wave,points,pk.manos,sc.img]`),['parte',4,9000,2,'plaza']);
  await b.ev('inicio()');await b.clic('#nueva');assert.ok(await b.ev('!!partida()'),'borró sin confirmar');
  await b.clic('#nueva');igual(await b.ev(`[partida(),$('#action').textContent]`),[null,'▶  INICIAR MISIÓN']);
 },
 'el formato anterior conserva dificultad, estadísticas y mejoras al cargar':async b=>{
  igual(await b.ev(`(()=>{
   const anterior={v:1,wave:5,hp:96,maxHp:125,points:13540,fury:39,air:48,bestCombo:7,dificultad:'heroico',
    pk:{manos:2,vida:1},stat:{shots:41,hits:30,heads:2,kills:14,shot:1,reintentos:2}};
   store.set(PARTIDA,anterior);inicio();start();
   const o=[state,wave,round,points,hp,maxHp,fury,air,bestCombo,pk.manos,pk.vida,stat.kills,stat.reintentos,opciones.dificultad,partida().v];
   borrarPartida();opciones.dificultad='soldado';inicio();return o;
  })()`),['parte',5,1,13540,96,125,39,48,7,2,1,14,2,'heroico',2]);
 },
 'los tres controles sobreviven al cierre y a dos derrotas sin repetir premios':async b=>{
  for(const n of [3,6,7]){
   const jefe=n===7?'jefe':'capitan',titulo=n===7?'COMANDANTE':'CAPITÁN';
   const previo=await b.ev(`(()=>{
    campaign=true;challenge=false;inicio();reset();wave=${n};pk.manos=2;pk.granadas=1;nextWave();guardarPartida();
    show('play');round=2;reinforce();intro=0;
    if(wave===3||wave===6){
     for(let i=0;i<900&&!Misiones.cumplida();i++){
      Misiones.paso(1/30);if(cine)terminarCine();
      for(const b of Misiones.blancos())b.blanco(b.centro.x,b.centro.y);
     }
     if(!Misiones.cumplida())throw Error('No cayó el blindado');
    }
    queue=queue.slice(queue.indexOf('${jefe}'));foes=[];tokens=0;pedido=null;
    for(const v of covers)v.foe=null;
    for(let j=0;j<5;j++)Rachas.baja({k:KIND.soldado},true);
    points=12750;stat.kills=23;golpes=2;sacos[0]=0;covers[1].hp=7;drums.splice(1,1);hp=19;bombs=0;
    fpv=true;fury=37;air=58;
    const decorado=wave===3?{golpes:2,bombitas:Array(14).fill(true)}:wave===6?[5,null]:[2,1];
    Profundidad.restaurar(decorado);
    shots=[{X:2,Y:1,Z:9,target:50,t:.8,speed:1,dmg:3,gy:0}];tick(1/60);
    if(boss||partida().control?.pendientes[0]==='${jefe}')throw Error('Guardó con disparos pendientes');
    for(let i=0;i<260&&!boss;i++)tick(1/60); // el Capitán espera a que baje el sello del jefe anterior
    const c=partida().control;if(!cine||!c)throw Error('Sin encuentro');
    const foto=localStorage.getItem(PARTIDA);jugarNivel(1);tick(.02);inicio();
    for(const reto of [false,true]){campaign=false;challenge=reto;reset();show('play');guardarPartida();tick(.02)}
    if(localStorage.getItem(PARTIDA)!==foto)throw Error('Otro modo alteró el control');
    return [c.pendientes.slice(1),c.decorado];
   })()`);
   await b.send('Page.reload');await b.sleep(400);await b.listo();
   igual(await b.ev("$('#action').textContent"),'▶  CONTINUAR · '+titulo);
   for(let intento=0;intento<=2;intento++){
    const r=await b.ev(`(()=>{
     start();draw();
     if(Rachas.mejor!==5||combo||Rachas.precision)throw Error('El control debe guardar el máximo sin reactivar la racha');
     const datos=[wave,round,boss?.kind,!!cine,fpv,points,stat.kills,stat.reintentos,pk.manos,air,fury,golpes,hp>=60,bombs,ammo===capacity(),sacos[0],covers[1].hp,drums.map(b=>b.indice),[...queue],Profundidad.guardar()];
     terminarCine();points+=5000;stat.kills++;sacos[0]=2;pk.manos=3;wound(9999,0);
     for(let i=0;i<100&&state==='play';i++)tick(1/30);
     return [datos,state,$('#action').textContent];
    })()`);
    igual(r,[[n,3,jefe,true,true,12750,23,intento,2,58,37,2,true,2,true,0,7,[0,2],...previo],'lost','▶  REINTENTAR · '+titulo]);
   }
   await b.ev('borrarPartida();inicio()');
  }
 },
 'una partida guardada rota no traba el juego':async b=>{
  for(const mala of['{"v":1,"wave":99}','{{{','{"v":1,"wave":3,"dificultad":"x"}'])igual(await b.ev(`localStorage.setItem('cabral-partida',${JSON.stringify(mala)});partida()`),null);
  await b.ev('borrarPartida();inicio()');
 },
 'la dificultad cambia el daño y separa los récords':async b=>{
  const r=await b.ev(`(()=>{const o=[];for(const d of['recluta','soldado','heroico']){opciones.dificultad=d;reset();show('play');wound(20,0);o.push([100-hp,recordKey()])}opciones.dificultad='soldado';reset();show('ready');return o})()`);
  igual(r,[[10,'cabral-record-campana-recluta'],[20,'cabral-record-campana'],[28,'cabral-record-campana-heroico']]);
 },
 'con mouse la bala va a la mira; con táctil ayuda':async b=>{
  const r=await b.ev(`(()=>{reset();show('play');for(let i=0;i<60;i++)tick(1/30);const f=foes[0];foes=[f];f.st='peek';aim.x=f.pose.hx+30;aim.y=f.pose.hy;
   entrada='teclado';const m=asistir()[0]===aim.x;entrada='tactil';const t=Math.abs(asistir()[0]-aim.x)>3;entrada='teclado';show('ready');return[m,t]})()`);
  igual(r,[true,true]);
 },
 'la furia pasa a primera persona y después devuelve la cámara':async b=>{
  const r=await b.ev(`(()=>{const o=[];for(const antes of[false,true]){reset();show('play');fpv=antes;fury=100;press('KeyQ');const dentro=fpv;press('KeyV');const fija=fpv;for(let i=0;i<600&&(furyT>0||roll>0);i++){hp=100;tick(1/30)}tick(1/30);o.push([dentro,fija,fpv])}
   reset();show('play');fury=100;press('KeyQ');nextWave();o.push(fpv);reset();show('play');fury=100;press('KeyQ');reset();o.push(fpv,vistaPrevia);inicio();return o})()`);
  igual(r,[[true,true,false],[true,true,true],false,false,null]);
 },
 'agacharse llega a la pose sin pasarse y vuelve':async b=>{
  for(const fps of[30,60,144]){const r=await b.ev(`(()=>{reset();show('play');let max=0,min=1;keys.add('KeyS');for(let i=0;i<${fps};i++){tick(1/${fps});max=Math.max(max,agache)}const abajo=agache;keys.delete('KeyS');for(let i=0;i<${fps};i++){tick(1/${fps});min=Math.min(min,agache)}const o=[abajo,max,agache,min];inicio();return o})()`);
   assert.ok(Math.abs(r[0]-1)<.02&&r[1]<1.12&&Math.abs(r[2])<.02&&r[3]>-.12,fps+' fps: '+r)}
 },
 'agachado dispara asomándose, y al soltar vuelve a cubrirse':async b=>{
  for(const fps of[30,60,144])for(const vista of[false,true]){
   const r=await b.ev(`(()=>{reset();wave=1;nextWave();show('play');intro=0;queue=[];foes=[];fpv=${vista};
    const pasa=s=>{for(let i=0;i<${fps}*s;i++){hp=100;tick(1/${fps})}},bala=()=>{hp=100;calm=0;shots=[{X:0,Y:1,Z:10,target:x,t:.999,speed:1,dmg:20,gy:0}];tick(1/${fps});return 100-Math.round(hp)};
    spawn=99;queue=['soldado'];keys.add('KeyS');pasa(.5);const o=[stat.shots,protegido()&&!asomado(),bala()];
    keys.add('fire');pasa(.5);draw();o.push(stat.shots>0,agache>.9&&asomo>.9,asomado(),bala());
    keys.delete('fire');pasa(.6);const n=stat.shots;o.push(asomo<.05,asomado(),bala());pasa(.2);o.push(stat.shots===n);
    ammo=0;keys.add('fire');pasa(.5);o.push(asoma,stat.shots===n);keys.delete('fire');
    ammo=5;keys.add('fire');pasa(.4);startReload();pasa(.3);o.push(reload>0&&!asomado());
    keys.clear();pasa(.5);o.push(bala());inicio();return o})()`);
   igual(r,[0,true,0,true,true,true,10,true,false,0,true,0,true,true,20],fps+' fps, '+(vista?'primera':'tercera')+' persona');
  }
 },
 'tirar parado o agachado no regala balas al pasar de una postura a la otra':async b=>{
  const r=await b.ev(`(()=>{const o=[];for(const alterna of[false,true]){reset();wave=1;nextWave();show('play');intro=0;queue=['soldado'];foes=[];spawn=99;keys.add('fire');
   for(let i=0;i<240;i++){hp=100;ammo=9;if(alterna&&i%20===0)keys.has('KeyS')?keys.delete('KeyS'):keys.add('KeyS');tick(1/60)}o.push(stat.shots)}inicio();return o})()`);
  assert.ok(r[1]>0&&r[1]<=r[0],'tiros: '+r);
 },
 'sin balas gatilla en seco y no recarga sola':async b=>{
  const r=await b.ev(`(()=>{let clics=0;const g=SFX.gatillo;SFX.gatillo=()=>{clics++};reset();show('play');intro=0;ammo=2;keys.add('fire');for(let i=0;i<120;i++){hp=100;tick(1/60)}draw();
   const uno=clics;keys.delete('fire');tick(1/60);keys.add('fire');tick(1/60);const o=[ammo,stat.shots,reload>0,uno===1&&clics===2,$('aside').textContent.startsWith('SIN BALAS')];keys.delete('fire');press('KeyR');for(let i=0;i<120;i++){hp=100;tick(1/60)}o.push(ammo===capacity());SFX.gatillo=g;inicio();return o})()`);
  igual(r,[0,2,false,true,true,true]);
 },
 'sin balas, el primer disparo hace clic y el siguiente recarga como la R, también la perfecta':async b=>{
  for(const fps of[30,60,144])igual(await b.ev(`(()=>{
   let clics=0;const g=SFX.gatillo;SFX.gatillo=()=>{clics++};
   const o=[],pasar=s=>{for(let i=0;i<Math.round(s*${fps});i++){hp=100;foes=[];shots=[];tick(1/${fps})}},clic=()=>{press('fire');pasar(.05);keys.delete('fire');pasar(1/${fps})};
   const empezar=n=>{reset();show('play');Instruccion.cancelar();intro=0;queue=['soldado'];spawn=99;ammo=n;reload=0;clics=0;pasar(.5)};
   const seco=()=>{empezar(0);clic();pasar(.4)};
   empezar(1);press('fire');pasar(1);o.push(ammo===0&&reload<=0&&clics===1);keys.delete('fire');pasar(.1); // mantener no recarga: hace clic
   draw();o.push($('aside').textContent.includes(boton('disparar')+' o '));
   clic();o.push(reload>0);pasar(1.6);o.push(ammo===capacity());
   empezar(0);draw();o.push(!$('aside').textContent.includes(boton('disparar')));clic();o.push(clics===1&&reload<=0);clic();o.push(clics===1&&reload>0); // clic y recarga
   empezar(1);clic();o.push(ammo===0);pasar(.5);press('fire');keys.delete('fire');o.push(clics===1&&reload<=0);press('fire');keys.delete('fire');o.push(clics===1&&reload>0); // toques más cortos que un cuadro
   seco();clic();pasar(reload-reload0*.4);clic();o.push(reload<=0&&ammo>=capacity()-1); // perfecta
   seco();clic();pasar(.32);clic();o.push(intento&&reload>0);pasar(reload-reload0*.4);clic();o.push(reload>0); // errada: un solo intento
   empezar(0);for(let i=0;i<6;i++){clic();pasar(.1)}o.push(reload>0&&!intento); // clics seguidos
   empezar(5);press('KeyR');keys.clear();pasar(.4);clic();o.push(!intento&&reload>0&&!clics); // con balas, solo la R
   empezar(0);furyT=3;clic();clic();o.push(reload<=0&&!clics);
   furyT=0;SFX.gatillo=g;inicio();return o})()`),Array(16).fill(true),fps+' cuadros/s');
 },
 'recarga perfecta con los tres controles, un intento y sin penalización':async b=>{
  for(const fps of [30,60,144])igual(await b.ev(`(()=>{
   reset();show('play');const o=[];
   for(const e of ['teclado','mando','tactil']){
    entrada=e;pk.manos=o.length/3;ammo=2;startReload();const t=reload0;
    for(let i=0;i<Math.round(t*.6*${fps});i++)tick(1/${fps});
    draw();o.push($('aside').textContent.startsWith(boton('recargar')),enVerde());
    startReload();o.push(reload===0&&ammo===capacity());
   }
   entrada='teclado';ammo=0;startReload();startReload();reload=reload0*.4;startReload();
   o.push(ammo===0&&reload===reload0*.4);
   for(let i=0;i<${fps};i++)tick(1/${fps});o.push(ammo===capacity());inicio();return o
  })()`),Array(11).fill(true));
 },
 'la última baja mantiene el encuadre y habilita el botín de inmediato':async b=>{
  igual(await b.ev(`(()=>{
   const previo=window.reducedMotion;window.reducedMotion=false;
   reset();show('play');intro=0;queue=[];const f=foes[0];foes=[f];f.X=1;
   const o=[],fondoOriginal=backdrop;
   backdrop=()=>{o.push(c.getTransform().isIdentity);fondoOriginal()};
   try{
    damage(f,999,true);drops=[{type:'municion',X:1,Z:8,v:0,y:0,t:9}];
    tick(.02);draw();o.push(slow>0&&botin>8.9);for(let i=0;i<18;i++)tick(1/60);
    draw();o.push(botin>8.6&&botin<8.8);
   }finally{backdrop=fondoOriginal}
   ayudaT=.01;aim.y=400;pasoImpacto(.1);o.push($('nav').classList.contains('oculta'));
   aim.y=860;pasoImpacto(.1);o.push(!$('nav').classList.contains('oculta'));aim.y=450;
   window.reducedMotion=previo;inicio();return o
  })()`),Array(6).fill(true));
 },
 'los siete escenarios 2.5D respetan blancos y coberturas en ambas cámaras':async b=>{
  const mal=await b.ev(`(()=>{
   const mal=[],previo=window.reducedMotion;
   const blancos=()=>JSON.stringify([covers.map(v=>v.box),drums.map(v=>v.box),foes.map(f=>f.pose)]);
   for(let n=1;n<=7;n++){
    jugarNivel(n,2);intro=0;tick(.016);
    for(const vista of [false,true])for(const pos of [190,800,1410])for(const reducida of [false,true]){
     fpv=vista;x=pos;window.reducedMotion=reducida;camera(1);for(const f of foes)poseFoe(f);
     press('KeyB');if(Profundidad.activa())mal.push(['comparar',n]);
     draw();const original=blancos();keys.delete('KeyB');
     boomFx(-3,.2,9,1);draw();
     if(!Profundidad.activa()||original!==blancos()||!c.getTransform().isIdentity)mal.push([n,vista,pos,reducida]);
     lights=[];fx=[];
    }
   }
   window.reducedMotion=previo;pause();abrirPanel('opciones');
   const boton=document.querySelector('[data-k="escenarios25"]');boton.click();
   if(Profundidad.activa()||store.get('cabral-opciones').escenarios25!==false)mal.push('interruptor');
   boton.click();cerrarPanel();
   if(!Profundidad.activa())mal.push('reactivar');
   inicio();return mal
  })()`);
  igual(mal,[]);
 },
 'Constitución conserva daños entre oleadas, respeta la cámara y se restaura al reintentar':async b=>{
  const errores=await b.ev(`(()=>{
   const mal=[],prev=window.reducedMotion,entradaPrevia=entrada;
   const golpear=(px,py)=>!!Profundidad.impacto(px,py);
   try{
    window.reducedMotion=false;entrada='teclado';jugarNivel(1);
    aim.x=800;aim.y=450;camera(1);draw();
    const p=proj(-4.38,3.75,5.65);
    press('KeyB');if(golpear(p.x,p.y))mal.push('blanco oculto');keys.delete('KeyB');
    aim.x=p.x;aim.y=p.y;bloom=0;shoot();draw();
    if(!fx.some(v=>v.k==='shard')||golpear(p.x,p.y)||stat.hits||points)mal.push('farol');
    const vidrio=(x,y)=>golpear(x+viewX-camX*(sc.base-sc.hor)/sc.camH,y+viewY);
    if(!vidrio(807,303)||!vidrio(667,309)||vidrio(600,195))mal.push('reloj o arco');
    reinforce();fpv=true;x=1300;camera(1);draw();
    if(vidrio(807,303)||vidrio(667,309)||!vidrio(884,252))mal.push('persistencia FPV');
    advanceStage(2.5);draw();
    if(vidrio(307,412))mal.push('ala izquierda');
    reinforce();advanceStage(2.5);draw();
    if(vidrio(1305,409)||vidrio(307,412)||vidrio(807,303))mal.push('tercera oleada');
    jugarNivel(1);window.reducedMotion=true;camera(1);
    if(!vidrio(667,309)||!vidrio(807,303)||vidrio(307,412)||fx.length)mal.push('reinicio o movimiento reducido');
    const f=proj(5.35,4.15,6.6);
    explode(5.35,3.8,6.6);if(golpear(f.x,f.y))mal.push('onda expansiva');
    jugarNivel(2);if(golpear(807,303))mal.push('otro escenario');
   }finally{keys.delete('KeyB');entrada=entradaPrevia;window.reducedMotion=prev;inicio()}
   return mal
  })()`);
  igual(errores,[]);
 },
 'el tren de la misión respeta la pausa, toca la bocina solo al partir y la fachada no genera cortocircuitos':async b=>{
  igual(await b.ev(`(()=>{
   const tren=SFX.tren,corto=SFX.corto;let bocinas=0,cortes=0;
   try{
    SFX.tren=(p,b)=>{if(b)bocinas++};SFX.corto=()=>cortes++;
    jugarNivel(1);pause();for(let i=0;i<90;i++)tick(1/30);const quieto=stageTime===0&&bocinas===0&&Ferrocarril.estado.t===0&&!Evacuacion.gente.length;pause();
    for(let n=1;n<=3;n++){
     if(n>1)reinforce();
     for(let i=0;i<95;i++){hp=100;tick(1/30)}
     draw();
    }
    return [quieto,bocinas,cortes]
   }finally{SFX.tren=tren;SFX.corto=corto;inicio()}
  })()`),[true,1,0]);
 },
 'los seis decorados reaccionan al tiro real y conservan el daño al cambiar de cámara':async b=>{
  const fallas=await b.ev(`(()=>{
   const fallas=[],prev=window.reducedMotion,control=entrada;
   const casos=[
    // nivel, centro del blanco en la vista inicial, distancia, impactos necesarios
    [2,134,201,6.1,1],[2,1446,179,7.2,1],[3,126,250,6.3,2],[3,1254,154,7.5,1],
    [5,150,213,7,2],[5,1450,213,7,2],[6,74,618,6.25,1],[6,1526,618,6.25,1],
    [7,217,379,12.7,2],[7,1383,379,12.7,2]
   ];
   const camara=(v,px)=>{fpv=v;x=px;aim.x=800;aim.y=450;camera(1);draw()};
   try{
    entrada='teclado';
    for(const reducida of [false,true])for(const [n,sx,sy,z,veces] of casos){
     window.reducedMotion=reducida;jugarNivel(n);
     // La misión del Cabildo blinda el vidrio de los reflectores. Acá se prueba el decorado solo.
     if(n===7)for(const f of Profundidad.escena('alto').focos)delete f.blindaje;
     // Aislar el decorado. El disparo sigue el mismo recorrido que con el mouse.
     foes=[];covers=[];drums=[];intro=0;camara(reducida,800);
     const pantalla=()=>[sx+viewX-camX*F/z,sy+viewY];
     const golpear=()=>!!Profundidad.impacto(...pantalla());
     keys.add('KeyB');if(golpear())fallas.push(['clásico',n,sx]);keys.delete('KeyB');
     [aim.x,aim.y]=pantalla();bloom=0;shoot();draw();
     if(veces===2&&!golpear())fallas.push(['segundo',n,sx]);
     if(golpear()||stat.hits||points)fallas.push(['agotado',n,sx]);
     if(reducida&&fx.length)fallas.push(['movimiento',n,sx]);
     advanceStage(.45);draw();reinforce();camara(!reducida,sx<800?390:1210);
     if(golpear())fallas.push(['persistencia',n,sx]);
     jugarNivel(n);camara(true,sx<800?390:1210);if(!golpear())fallas.push(['reinicio',n,sx]);
    }
    // La copa tiene huecos y gajos superpuestos. Barrer sólo píxeles de la rama real.
    window.reducedMotion=true;jugarNivel(4);camara(false,800);
    const recorrer=()=>{let k=0;for(let i=1200;i<1600;i+=8)for(let j=90;j<270;j+=8)if(Profundidad.impacto(i,j))k++;return k};
    const gajos=recorrer();reinforce();draw();
    if(!gajos||gajos>6||recorrer())fallas.push(['jacarandá',gajos]);
    jugarNivel(4);camara(false,800);if(recorrer()!==gajos)fallas.push(['rama al reiniciar']);
   }finally{keys.delete('KeyB');entrada=control;window.reducedMotion=prev;inicio()}
   return fallas
  })()`);
  igual(fallas,[]);
 },
 'las explosiones afectan sólo objetos cercanos y la vista clásica desactiva las roturas':async b=>{
  igual(await b.ev(`(()=>{
   const previo=window.reducedMotion;window.reducedMotion=true;
   try{
    jugarNivel(6);camera(1);const a=proj(-5.04,.45,6.25),d=proj(5.04,.45,6.25);
    keys.add('KeyB');Profundidad.onda(5.04,.45,6.25,2);keys.delete('KeyB');
    explode(-5.04,.45,6.25,.6);draw();
    return [Profundidad.impacto(a.x,a.y),Profundidad.impacto(d.x,d.y)];
   }finally{window.reducedMotion=previo;keys.delete('KeyB');inicio()}
  })()`),[false,true]);
 },
 'al frenar contra el borde se detienen los pasos y la rodada tiene una sola recuperación':async b=>{
  igual(await b.ev(`(()=>{
   const previo=window.reducedMotion;window.reducedMotion=false;
   try{
    jugarNivel(1);keys.add('KeyD');keys.add('ShiftLeft');
    const avanzar=n=>{for(let i=0;i<n;i++)tick(1/60)};
    avanzar(15);const o=[zancada>.9];x=maxX();const paso=walking;avanzar(35);
    o.push(walking===paso,zancada<.001);keys.clear();press('Space');
    avanzar(Math.ceil(ROLL*60)+4);o.push(roll<=0,flexionRodada()>.5);
    window.reducedMotion=true;o.push(flexionRodada()===0);
    avanzar(18);o.push(aterrizaje===0);return o;
   }finally{keys.clear();window.reducedMotion=previo;inicio()}
  })()`),Array(7).fill(true));
 },
 'retroceso y descenso por calor coinciden a 30, 60 y 120 Hz y al redibujar':async b=>{
  const r=await b.ev(`(()=>{
   const resultado=[];
   for(const fps of [30,60,120]){
    jugarNivel(6);fpv=true;recalentada=true;kickV=ARMAS_WEB[timbre()].retroceso;
    for(let i=0;i<fps/10;i++){pasoRetroceso(1/fps);pasoPostura(1/fps,0,false)}
    const antes=bajaArma;player();player();
    resultado.push([kick,kickV,bajaArma].map(q=>Math.round(q*1e6)));
    if(antes!==bajaArma||!antes||kick<=0)throw Error('Movimiento dependiente del dibujo');
   }
   inicio();return resultado;
  })()`);
  igual(r[0],r[1]);igual(r[0],r[2]);
 },
 'las seis armas recargan en cobertura y al cruzarse con radio y rodada':async b=>{
  igual(await b.ev(`(()=>{
   const previo=window.reducedMotion;let completas=0;
   try{
    for(const reducida of [false,true])for(let n=1;n<=6;n++){
     window.reducedMotion=reducida;jugarNivel(n);fpv=true;ammo=0;keys.add('KeyS');
     for(let j=0;j<18;j++)tick(1/60);
     startReload();
     for(let j=0;j<92;j++){
      if(j===16){
       if(!protegido()||(!reducida&&poseCarga<.65))throw Error('No recarga bajo cobertura');
       if(n%2)usarRadio();else press('Space');
      }
      tick(1/60);if(j%10===0)player();
      if((roll>0||radio||reducida)&&gestoRecarga())throw Error('Mano duplicada');
     }
     if(ammo===capacity()&&reload<=0)completas++;keys.clear();
    }
    return completas;
   }finally{keys.clear();window.reducedMotion=previo;inicio()}
  })()`),12);
 },
 'el último impacto decide la caída y una explosión conserva su trayectoria':async b=>{
  const r=await b.ev(`(()=>{
   const previo=window.reducedMotion;window.reducedMotion=false;
   try{
    jugarNivel(1);const o=[];
    for(const [i,zona] of ['pierna','torso','cabeza'].entries()){
     const f=foes[i];leave(f);f.h=.85;poseFoe(f);
     const g=sacudir(f,f.pose.px+(i===1?-8:8),i===0,i===2);
     damage(f,100,i===2,undefined,g);
     o.push([g.zona,f.fall,!!f.rodillas]);
     for(let j=0;j<90;j++){corpse(f,1/60);poseFoe(f)}
     if(!f.down||!f.pose.legs.flat().every(Number.isFinite))throw Error('Caída inválida en '+zona);
     if(f.asentado!==1||f.feet.some(pie=>(pie.X-f.X)*f.fall>0||pie.Y>.01))throw Error('Quedó una pierna suspendida');
    }
    enlist('soldado');const f=foes.at(-1);poseFoe(f);
    sacudir(f,f.pose.px-1,true,false);damage(f,100,false,{X:f.X-1,Z:f.Z});
    o.push(f.air&&f.vx>0);return o;
   }finally{window.reducedMotion=previo;inicio()}
  })()`);
  igual(r,[['pierna',1,true],['torso',-1,false],['cabeza',1,false],true]);
 },
 'cada vaina suena una vez al tocar el piso y desaparece a 30, 60 y 120 Hz':async b=>{
  igual(await b.ev(`(()=>{
   const previo=window.reducedMotion,sonido=SFX.caseDrop;let total=0;
   try{
    SFX.caseDrop=()=>total++;window.reducedMotion=false;
    for(const fps of [30,60,120]){
     jugarNivel(3);shoot();const q=casings[0],antes=total;
     for(let i=0;i<fps*1.5;i++){
      stepFx(1/fps);
      if(!q.rebotes&&total!==antes||q.y>q.piso)throw Error('Contacto fuera de tiempo');
     }
     if(q.rebotes!==2||casings.length||total!==antes+1)throw Error('Rebote a '+fps);
    }
    return total;
   }finally{SFX.caseDrop=sonido;window.reducedMotion=previo;inicio()}
  })()`),3);
 },
 'recarga visible en las seis armas, sin duplicar la mano de la radio':async b=>{
  igual(await b.ev(`(()=>{
   const previo=window.reducedMotion,original=drawGlove;let manos=0;
   try{
    window.reducedMotion=false;drawGlove=p=>{manos++;original(p)};
    for(let n=1;n<=6;n++){
     jugarNivel(n);fpv=true;ammo=0;pk.manos=2;startReload();
     for(const p of [.14,.4,.8]){reload=reload0*(1-p);player()}
     usarRadio();player();radio=null;roll=.25;player();roll=0;
     window.reducedMotion=true;player();window.reducedMotion=false;
     reload=.4*reload0;startReload();player();
     if(ammo!==capacity()||reload||gestoRecarga())throw Error('Recarga incompleta');
    }
    return manos;
   }finally{drawGlove=original;window.reducedMotion=previo;inicio()}
  })()`),18);
 },
 'el soldado se acerca, tira tres veces y regresa sin retener el turno':async b=>{
  igual(await b.ev(`(()=>{
   reset();show('play');intro=0;const f=foes[0];f.peeks=1;
   const o=[!intentarAvance(f)];round=2;covers=[f.cv];f.cv.X=2;f.cv.Z=10;f.X=2;f.Z=10.5;
   o.push(intentarAvance(f),!intentarAvance(foes[1]));for(const g of foes.slice(1))release(g);let cerca=20; // acá solo se mueve el que avanza
   for(let i=0;i<360&&f.st!=='hide';i++){think(f,1/60);poseFoe(f);cerca=Math.min(cerca,f.Z)}
   o.push(cerca<6.3,shots.length===3,f.st==='hide'&&!f.tok&&!tokens);
   const h=f.h;sacudir(f,f.pose.px-3,true,false);o.push(f.h<h&&f.stag>0&&f.leanV<0);
   inicio();return o
  })()`),Array(7).fill(true));
 },
 'los siete hitos multiplican desde la baja justa, sin acelerar el apoyo aéreo':async b=>{
  const r=await b.ev(`(()=>{
   const sonido=SFX.kill,hitos=[],valores=[];
   try{
    jugarNivel(1);opciones.dificultad='soldado';intro=0;
    SFX.kill=(n,hito)=>{if(hito)hitos.push(n)};
    for(let i=1;i<=24;i++){
     time+=1.2;const antes=points;
     kill(foes[0],false);valores.push(points-antes);
     if(i===8&&Math.abs(air-32.9)>.001)throw Error('Cambió el ritmo del apoyo '+air);
    }
    return [hitos,valores,combo,bestCombo,Rachas.mejor];
   }finally{SFX.kill=sonido;inicio()}
  })()`);
  igual(r,[[2,3,5,8,12,15,20],[1,2,3,3,4,4,4,5,5,5,5,6,6,6,7,7,7,7,7,8,8,8,8,8].map(x=>x*100),24,24,24]);
 },
 'la precisión cuenta bajas a la cabeza por separado y el reloj respeta Instinto y pausa':async b=>{
  const r=await b.ev(`(()=>{
   const o=[];
   for(const fps of [30,60,120]){
    jugarNivel(1);intro=0;pk.combo=1;const f=foes[0];
    damage(f,.1,true);if(Rachas.precision||combo)throw Error('Un impacto se contó como baja');
    damage(f,999,true);damage(foes[1],999,true);
    const t=comboT;pause();tick(1);pause();if(comboT!==t)throw Error('Se agotó el tiempo en pausa');
    for(let i=0;i<4.8*fps;i++)Rachas.paso(1/fps,1/fps);
    const antes=[combo,Rachas.precision];Rachas.paso(.11,.11);
    o.push([...antes,combo,mult(),Rachas.precision]);
    damage(foes[2],999,false);if(Rachas.precision||combo!==1)throw Error('La baja común no cortó la precisión');
    reinforce();if(combo||Rachas.mejor!==2)throw Error('Se perdió la mejor racha del nivel');
    nextWave();if(Rachas.mejor||bestCombo!==2)throw Error('Se mezclaron nivel y partida');
   }
   inicio();return o
  })()`);
  igual(r,Array(3).fill([2,2,0,1,2]));
 },
 'doble cruz, puntaje y racha se leen sin audio y sin avanzar al redibujar':async b=>{
  const r=await b.ev(`(()=>{
   const reducido=window.reducedMotion,txt=c.fillText,trazo=line,o=[];
   try{
    SFX.mute(true);window.reducedMotion=true;
    for(const vista of [false,true]){
     jugarNivel(1);fpv=vista;intro=0;aim.x=40;aim.y=800;
     for(const f of foes){poseFoe(f);damage(f,999,true)}
     const textos=[];let rojas=0,blancas=0;
     c.fillText=function(t,...args){textos.push(t);return txt.call(c,t,...args)};
     line=(x,y,u,v,color,w)=>{if(color==='#ff2543'&&w===5)rojas++;if(color==='#fff1cf'&&w===4)blancas++;trazo(x,y,u,v,color,w)};
     const t=comboT;draw();draw();o.push([rojas,blancas,comboT===t,...['+450','×3','¡FRANCOTIRADOR!','3 A LA CABEZA'].map(s=>textos.includes(s))]);
     textos.length=0;draw(true);if(textos.includes('×3'))throw Error('El contador de muñeca se duplicó en la escena');
     transition=1;cartelCierre();if(!textos.some(t=>t.includes('MEJOR RACHA 3')))throw Error('Falta la mejor racha');
     c.fillText=txt;line=trazo;
    }
    return o;
   }finally{c.fillText=txt;line=trazo;window.reducedMotion=reducido;SFX.mute(opciones.mudo);inicio()}
  })()`);
  igual(r,Array(2).fill([8,8,true,true,true,true,true]));
 },
 'la mira distingue la cabeza y la granada tiene prioridad sobre los premios':async b=>{
  const r=await b.ev(`(()=>{
   reset();show('play');intro=0;const f=foes[0];damage(f,999,true);draw();
   const o=[marca,points>0];say('Premio');nades=[{foe:true,st:'land',gx:x}];avisoCentral(true);
   o.push($('aside').textContent.includes('Devolver'),!$('aside').textContent.includes('Premio'));
   throwNade();o.push(marca);nades=[];avisoCentral(true);o.push($('aside').textContent);
   inicio();return o
  })()`);igual(r,['cabeza',true,true,true,'granada','Premio']);
 },
 'el Demoledor abre huecos persistentes y el pulso del comandante rompe un sector':async b=>{
  const r=await b.ev(`(()=>{
   reset();wave=2;nextWave();reinforce();show('play');intro=0;
   const r=[queue.includes('demoledor')];enlist('demoledor');const f=foes.at(-1);
   x=800;cover=1;cargarPulso(f);x=400;const antes=hp;think(f,2.1);
   r.push(hp===antes,sacos[2],protegido());x=800;cargarPulso(f);think(f,2.1);
   r.push(sacos[2],protegido());reinforce();r.push(sacos[2]);nextWave();r.push(sacos[2]);
   enlist('jefe');terminarCine();cargarPulso(boss);roll=.2;const vida=hp;think(boss,1.3);
   r.push(hp===vida,sacos[2],KIND.jefe.hp===351&&KIND.capitan.hp===64);fpv=true;draw();fpv=false;draw();inicio();return r
  })()`);igual(r,[true,true,1,true,0,false,0,2,true,0,true]);
 },
 'la barricada se rompe saco por saco y vuelve entera en el nivel siguiente':async b=>{
  const r=await b.ev(`(()=>{
   reset();wave=2;nextWave();show('play');const o=[SACOS.filter(s=>s.sector>=0).length,[0,1,2,3,4].every(i=>SACOS.filter(s=>s.sector===i&&s.arriba).length===2&&SACOS.filter(s=>s.sector===i&&!s.arriba).length===2)];
   // cuánto tapa la fila de arriba en el medio de cada sector
   const tapa=()=>[0,1,2,3,4].map(i=>{const d=componer().getContext('2d').getImageData((i*320+100-BA.mundo)*BK|0,BA.aire,120,80).data;let n=0;for(let k=3;k<d.length;k+=4)n+=d[k]>128;return n/(120*80)});
   const antes=tapa();sacos[1]=1;sacos[3]=0;const roto=tapa();
   o.push(antes[1]>roto[1]&&roto[1]>roto[3]&&roto[3]<.35,[0,2,4].every(i=>Math.abs(antes[i]-roto[i])<.06));
   fx=[];reventarSacos(3,1);o.push(fx.some(p=>p.k==='shard'));for(const v of[false,true]){fpv=v;draw()}fpv=false;
   nextWave();o.push(sacos.every(v=>v===2));draw();inicio();return o})()`);
  igual(r,[20,true,true,true,true,true]);
 },
 'al comandante se le ven los brazos y el arma delante de la coraza, y la carga no deja restos del ensayo':async b=>{
  const r=await b.ev(`(()=>{
   const o=[$('#boss').hidden,$('#boss').style.opacity,$('aside').style.visibility,boss,sacos.join()];
   reset();wave=7;nextWave();show('play');enlist('jefe');poseFoe(boss);
   const orden=[],p=piece,k=coraza;piece=(n,m,t)=>{orden.push(n);p(n,m,t)};coraza=f=>{orden.push('coraza');k(f)};
   for(const t of[-1,.5]){boss.thr=t;poseFoe(boss);orden.length=0;body(boss,false);o.push(['upL','foreL','gun'].every(n=>orden.indexOf(n)>orden.indexOf('coraza')))}
   piece=p;coraza=k;inicio();return o})()`);
  igual(r,[true,'','',null,'2,2,2,2,2',true,true]);
 },
 'el comandante cambia de fase, descansa y deja de sonar al caer':async b=>{
  const r=await b.ev(`(()=>{
   reset();wave=7;nextWave();show('play');intro=0;queue=[];foes=[];for(const v of covers)v.foe=null;
   const original=SFX.music,prev=opciones.musicaJefe;let pista;
   SFX.music=(play,id,phase)=>{pista=play?id+phase:'silencio';original(play,id,phase)};
   opciones.musicaJefe=false;enlist('jefe');const f=boss,r=[pista,f.phase];draw();terminarCine();
   opciones.musicaJefe=true;musica();r.push(pista);
   f.hp=f.max*.64;think(f,.02);r.push(f.phase,queue.length,pista);f.hp=f.max*.29;think(f,.02);r.push(f.phase,pista);
   const acciones=new Set();
   const todas=['rafaga','pulso','salto','arco','cohetes','escudo','barrido','embestida','retirada','descanso','flanco'];
   for(let i=0;i<9000&&!todas.every(k=>acciones.has(k));i++){hp=100;cover=i%600<240?1:0;sacos.fill(2);f.recibido=f.max*.1;think(f,1/30);poseFoe(f);pasoManiobras(1/30);acciones.add(f.accion);if(i%40===0)draw()}
   r.push(todas.filter(k=>!acciones.has(k)),queue.length);f.escudo=0;cover=0;hp=100;
   const vida=f.max,bajas=stat.kills,puntos=points;
   damage(f,999,false);damage(f,999,false);hud();draw();
   r.push(pista,f.accion,boss===f,stat.kills===bajas,points===puntos,!document.querySelector('#bossStatus'));
   for(let i=0;i<30;i++)think(f,1/30);
   hud();const ancho=parseFloat($('#boss i').style.width);
   r.push(ancho>0&&ancho<100,$('#boss').classList.contains('ira'));
   for(let i=0;i<20;i++)think(f,1/30);
   r.push(f.hp===Math.ceil(vida*.65),queue.slice(0,3));
   let movil=false,descanso=false;
   for(let i=0;i<6000&&!(movil&&descanso);i++){
    const previo=f.X;hp=100;think(f,1/30);poseFoe(f);
    if(f.accion==='rafaga'&&Math.abs(previo-f.X)>.02)movil=true;
    if(f.exhausted)descanso=true;
   }
   r.push(movil,descanso);f.escudo=0;damage(f,9999,false);
   r.push(stat.kills-bajas,boss===null,pista);SFX.music=original;opciones.musicaJefe=prev;inicio();return r
  })()`);
  igual(r,['silencio',1,'duelo1',2,4,'duelo2',3,'duelo3',[],7,'duelo4','retorno',true,true,true,true,true,true,true,['pesado','tirador','granadero'],true,true,1,true,'silencio']);
 },
 'el comandante responde a lo que hacés: se cubre de la furia, castiga la recarga y te saca de la cobertura':async b=>{
  const r=await b.ev(`(()=>{
   const elige=(fase,antes)=>{const n={};for(let i=0;i<120;i++){reset();wave=7;nextWave();show('play');intro=0;queue=[];foes=[];enlist('jefe');terminarCine();boss.phase=fase;antes();preparar(boss);n[boss.previos[0]]=(n[boss.previos[0]]||0)+1}return n},mas=n=>Object.entries(n).sort((a,b)=>b[1]-a[1])[0][0];
   const o=[mas(elige(3,()=>{furyT=5})),mas(elige(3,()=>{reload=1})),Object.keys(elige(1,()=>{})).every(k=>ATAQUES[k].f===1)];
   const c=elige(1,()=>{cover=1});o.push(mas(c));
   // sin repetir: en 60 elecciones seguidas casi nunca sale dos veces el mismo
   reset();wave=7;nextWave();show('play');enlist('jefe');terminarCine();boss.phase=3;let rep=0,ult='';for(let i=0;i<60;i++){boss.escudoCd=0;preparar(boss);if(boss.previos[0]===ult)rep++;ult=boss.previos[0]}o.push(rep<3);
   inicio();return o})()`);
  igual(r,['escudo','embestida',true,'pulso',true]);
 },
 'cada maniobra del comandante tiene su respuesta':async b=>{
  const r=await b.ev(`(()=>{
   const armar=(fase=3)=>{reset();wave=7;nextWave();show('play');intro=0;queue=[];spawn=99;foes=[];drums=[];covers.forEach(v=>{v.hp=0;v.foe=null});enlist('jefe');terminarCine();boss.phase=fase;boss.hp=boss.max*.29;hp=100;nextLight=99;alarm={wait:99};pedido=null},o=[];
   const pasar=(fin,cada=()=>{})=>{for(let i=0;i<400&&!fin();i++){cada();think(boss,1/60);poseFoe(boss);pasoManiobras(1/60)}return 100-hp};
   const prueba=(id,cada,fin)=>{armar();ATAQUES[id].ir(boss);return pasar(fin,cada)};
   const barrido=()=>boss.accion!=='cargaLaser'&&boss.accion!=='barrido';
   o.push(prueba('barrido',()=>{},barrido)>0,prueba('barrido',()=>{cover=1},barrido),prueba('barrido',()=>{roll=.2},barrido));roll=0;
   const choque=()=>boss.accion==='retirada';o.push(prueba('embestida',()=>{},choque)>0,sacos[2],prueba('embestida',()=>{if(boss.accion==='embestida')x=1300},choque));
   const salto=()=>boss.accion!=='agazapa'&&boss.accion!=='salto'&&boss.accion!=='cae'&&!ondas.length;o.push(prueba('salto',()=>{},salto)>0,prueba('salto',()=>{if(ondas.length)x=ondas[0].gx>800?300:1300},salto));
   const caen=()=>boss.accion!=='cohetes'&&!cohetes.length;o.push(prueba('cohetes',()=>{},caen)>0);
   armar();ATAQUES.cohetes.ir(boss);pasar(()=>cohetes.length>0&&puntoCohete(cohetes[0])?.[1]<200);const n=cohetes.length,[a,b_]=puntoCohete(cohetes[0]);o.push(derribarCohete(a,b_)&&cohetes.length===n-1);
   // dispararle mientras toma carrera lo frena; romper el escudo, también
   armar();ATAQUES.embestida.ir(boss);damage(boss,boss.max*.08,false);o.push(boss.accion,boss.exhausted);
   armar();ATAQUES.escudo.ir(boss);const vida=boss.hp;damage(boss,5,false);o.push(boss.hp===vida);damage(boss,9999,false);o.push(boss.hp===vida,boss.accion);
   damage(boss,10,false);o.push(Math.round(vida-boss.hp));
   inicio();return o})()`);
  igual(r,[true,0,0,true,1,0,true,0,true,true,'aturdido',true,true,true,'aturdido',15]);
 },
 'los enemigos grandes se presentan, se puede saltear y nadie te lastima mientras tanto':async b=>{
  const r=await b.ev(`(()=>{const o=[];
   reset();wave=7;nextWave();show('play');intro=0;queue=[];foes=[];enlist('jefe');o.push(!!cine,document.body.dataset.cine);
   shots=[{X:0,Y:1,Z:10,target:x,t:.9,speed:1,dmg:50,gy:0}];hp=100;for(let i=0;i<30;i++){tick(1/30);draw()}o.push(hp,shots.length);
   press('Space');keys.clear();o.push(cine,boss.accion,boss.alto,document.body.dataset.cine===undefined,roll);
   reset();wave=3;nextWave();show('play');intro=0;queue=[];foes=[];enlist('capitan');let t=0;while(cine&&t++<400){tick(1/30);if(t%9===0)draw()}o.push(t>60&&t<120,ordenT>0);
   foes=[];enlist('capitan');o.push(cine);enlist('pesado');enlist('demoledor');enlist('pesado');o.push(cine,vistos.has('pesado')||vistos.has('demoledor'));draw();
   inicio();o.push(cine,vistos.size);return o})()`);
  igual(r,[true,'1',100,1,null,'entrada',0,true,0,true,true,null,null,false,null,0]);
 },
 'en furia los golpes casi no sacan vida':async b=>{
  const r=await b.ev(`(()=>{reset();show('play');wound(50,0);const normal=100-hp;hp=100;fury=100;press('KeyQ');wound(50,0);const furia=100-hp;for(let i=0;i<40;i++){tick(1/60);draw()}const arde=ardor>.9;nextWave();const o=[normal,furia,arde,ardor];inicio();return o})()`);
  igual(r,[50,6,true,0]);
 },
 'Sosa cruza con un blindado persiguiéndola en su mismo sentido, y se la puede salvar':async b=>{
  const r=await b.ev(`(()=>{
   const o=[],limpiar=()=>{for(const f of foes)if(!f.dead)damage(f,999,true)};
   for(const ayuda of [true,false]){
    jugarNivel(3,2);intro=0;let mal=0,cruzo=0,hitos=new Set();
    for(let i=0;i<3000&&(!LucesAvenida.cruce||!LucesAvenida.vehiculo);i++){hp=maxHp;tick(1/30);limpiar();if(!LucesAvenida.cruce)for(const q of Misiones.blancos())q.blanco(q.centro.x,q.centro.y)}
    const v=LucesAvenida.vehiculo;if(v.d!==camion.d||!v.caza)mal++;
    for(let i=0;i<900&&LucesAvenida.cruce;i++){
     hp=maxHp;tick(1/30);limpiar();if(i%15===0){draw();hud()}cruzo++;
     if(camion&&(camion.X-v.X)*v.d<8)mal++; // nunca se le pone adelante ni encima
     if(ayuda&&v.caza&&Math.abs(v.X)<11)Misiones.blancos()[0].blanco(...Object.values(Columna.centro(v,v.k.motor)).slice(0,2));
    }
    hud();o.push([mal,cruzo>60,v.caza,Misiones.guardar().sosa]);
   }
   inicio();return o})()`);
  igual(r[0],[0,true,false,3]);igual(r[1].slice(0,3),[0,true,false]);assert.ok(r[1][3]<3,'sin ayuda el perseguidor no la lastima');
 },
 'ningún vehículo de la avenida queda parado sin pelear y sigue llegando tropa':async b=>{
  const r=await b.ev(`(()=>{
   const o=[];
   // Sin torreta la tripulación salta y el blindado se incendia solo.
   jugarNivel(3,2);intro=0;let v;const paso=n=>{for(let i=0;i<n;i++){hp=maxHp;if(cine)terminarCine();tick(1/30);if(i%20===0)draw()}};
   for(let i=0;i<600&&!((v=LucesAvenida.vehiculo)&&Math.abs(v.X)<5);i++)paso(1);
   for(let i=0;i<60&&v.torre;i++){const p=Columna.centro(v,v.k.torre);Misiones.blancos()[0].blanco(p.x,p.y)}
   const antes=baseOleada.total;o.push(v.torre,v.motor>0,v.abandono>0,antes>9);paso(90);o.push(v.fin!==0,Misiones.guardar().chatarra.length);
   // Insistir en la chapa marca la rejilla.
   for(let i=0;i<900&&!((v=LucesAvenida.vehiculo)&&!v.fin&&Math.abs(v.X)<5);i++)paso(1);
   const total=baseOleada.total;for(let i=0;i<7;i++){const p=Columna.centro(v,[250,v.k.motor[1]+4]);Misiones.blancos()[0].blanco(p.x,p.y)}
   o.push(v.senala>0,v.papel);
   // Con la cola vacía siguen llegando mientras quede un vehículo.
   queue=[];for(const f of foes)if(!f.dead)damage(f,999,true);paso(240);o.push(baseOleada.total>total,foes.some(f=>!f.dead));
   // El Yunque sin torreta tira por las troneras.
   jugarNivel(3,3);intro=0;for(let i=0;i<900&&!((v=LucesAvenida.vehiculo)&&Math.abs(v.X)<3);i++)paso(1);
   for(let i=0;i<120&&v.torre;i++){const p=Columna.centro(v,v.k.torre);Misiones.blancos()[0].blanco(p.x,p.y)}
   shots=[];let tiros=0,xs=[];for(let i=0;i<200;i++){const a=new Set(shots);paso(1);tiros+=shots.filter(s=>s.vehiculo&&!a.has(s)).length;xs.push(v.X)}
   o.push(tiros>=8,Math.max(...xs)-Math.min(...xs)>3);
   inicio();return o})()`);
  igual(r,[0,true,true,true,true,1,true,'tropa',true,true,true,true]);
 },
 'los de las ventanas se marcan cuando son lo único que falta':async b=>{
  const r=await b.ev(`(()=>{
   const o=[],limpiar=()=>{for(const f of foes)if(!f.dead)damage(f,999,true);for(const q of Misiones.blancos())if(q.asaltante)q.blanco(q.centro.x,q.centro.y)};
   jugarNivel(4,2);intro=0;for(let i=0;i<30;i++){hp=maxHp;tick(1/30)}hud();draw();o.push(Misiones.solos,$('#left').textContent);
   const radios=new Set();for(let i=0;i<1200&&!Misiones.solos;i++){hp=maxHp;tick(1/30);limpiar()}
   for(let i=0;i<90;i++){hp=maxHp;tick(1/30);radios.add(Misiones.radio);if(i%10===0)draw()}hud();
   o.push(Misiones.solos,$('#left').textContent,[...radios].some(t=>t.includes('faltan los observadores')));
   for(let i=0;i<40;i++)for(const q of Misiones.blancos().slice(0,1))q.blanco(q.centro.x,q.centro.y);
   tick(1/30);o.push(Misiones.solos,Misiones.guardar().abatidos);
   for(const [n,oleada] of [[2,2],[6,1]]){jugarNivel(n,oleada);intro=0;for(let i=0;i<1500&&!Misiones.solos;i++){hp=maxHp;tick(1/30);limpiar()}hud();draw();o.push($('#left').textContent.startsWith('BUSCÁ EN LAS VENTANAS'))}
   inicio();return o})()`);
  igual(r,[false,'OBSERVADORES EN LAS VENTANAS · 0/4',true,'FALTAN 4 OBSERVADORES · TIRALES A LAS VENTANAS',true,false,4,true,true]);
 },
 'la placa espera a que termines de jugar y pasa derecho al premio, sin volver a la partida':async b=>{
  const r=await b.ev(`(()=>{
   const o=[],anterior=store.get(PARTIDA),cumplida=Misiones.cumplida;
   const preparar=n=>{
    campaign=true;challenge=practica=false;inicio();reset();wave=n;nextWave();show('play');round=2;reinforce();intro=0;Misiones.cumplida=()=>true;vaciar();drops=[];
   },vaciar=()=>{foes=[];queue=[];shots=[];nades=[];late=[];cornisas=[];alarm=null;boss=null;strike=null;for(const k in FICHAS)vistos.add(k)};
   const correr=(s,fin)=>{let i=0;for(;i<s*60&&!fin?.();i++){hp=maxHp;vaciar();if(cine)terminarCine();tick(1/60)}return i/60};
   try{
    for(let n=1;n<=7;n++){
     // Sin premios: igual hay un respiro.
     preparar(n);const seco=correr(9,()=>Misiones.enCine());
     // Con un premio: mientras le tirás no corre el tiempo, y al levantarlo vuelve el respiro.
     preparar(n);drops=[{type:'municion',X:0,Z:9,y:0,v:0,t:30}];keys.add('fire');ammo=0;reload=9;
     correr(11);const espera=!Misiones.enCine()&&drops.length===1;hud();const cartel=$('#left').textContent.startsWith('TIRALE AL BOTÍN');
     collect(drops[0]);keys.delete('fire');const despues=correr(9,()=>Misiones.enCine());
     if(n===7){correr(3);draw();o.push(['festejo',Festejo.activo,fpv]);correr(9,()=>!Festejo.activo)}
     // Un clic al entrar la placa no se la lleva puesta.
     correr(.5);press('fire');keys.delete('fire');const sigue=Misiones.enCine();
     draw();correr(12,()=>!Misiones.enCine()||n===7&&!fondoPlaca&&document.body.dataset.epilogo);const fin=state,fondo=!!fondoPlaca;draw();
     if(n===7){ // la página del final y los créditos, cada uno salteable
      o.push(['epílogo',fin,!fondo]);correr(1.2);Misiones.saltarCine();draw();correr(.5);Misiones.saltarCine();const creditos=Misiones.enCine();correr(1);Misiones.saltarCine();draw();
      o.push([n,seco>=2.2&&seco<3.2,espera,cartel,despues>=2.1&&despues<3.2,sigue,creditos&&state,!!fondoPlaca]);continue;
     }
     o.push([n,seco>=2.2&&seco<3.2,espera,cartel,despues>=2.1&&despues<3.2,sigue,fin,fondo]);
     if(n===1){start();const perk=state+!!fondoPlaca;choose('manos');o.push([perk,state,!!fondoPlaca])}
    }
    // Entre oleadas el respiro es corto, y Enter saltea la espera del botín.
    preparar(3);round=1;drops=[{type:'municion',X:0,Z:9,y:0,v:0,t:30}];correr(1);press('Enter');keys.clear();const t=correr(6,()=>transition>0);o.push(t>=.85&&t<1.6);
    // Salir en medio del festejo no lo deja prendido.
    preparar(7);correr(9,()=>Festejo.activo);inicio();o.push(Festejo.activo);
   }finally{Misiones.cumplida=cumplida;store.set(PARTIDA,anterior);inicio()}
   return o})()`);
  const bien=(n,fin)=>[n,true,true,true,true,true,fin,true];
  igual(r,[bien(1,'prize'),['perktrue','parte',false],bien(2,'prize'),bien(3,'prize'),bien(4,'prize'),bien(5,'prize'),bien(6,'perk'),['festejo',true,false],['epílogo','play',true],bien(7,'win'),true,false]);
 },
 'cada voz de la radio llega con su retrato, su nombre y estática':async b=>{
  const r=await b.ev(`(()=>{
   const vieja=[SFX.radioVoz,SFX.radioFin],son=[],o={},el=$('#radioMision');
   SFX.radioVoz=(tono,legion)=>son.push([tono,!!legion]);SFX.radioFin=()=>son.push('fin');
   jugarNivel(3,2);intro=0;Misiones.callar();son.length=0;
   const pinta=()=>{const l=el.querySelector('.cara canvas'),d=l.getContext('2d').getImageData(0,0,192,192).data;let s=0;for(let i=0;i<d.length;i+=4096)s=(s*31+d[i]+d[i+1]*3+d[i+2]*7)%1e9;return s};
   const huellas=new Set();
   for(const q of ['CENTRAL','RÍOS','ACOSTA','SOSA','TÉCNICA','GUARDA','MAQUINISTA','LEGIÓN · INTERCEPTADA']){
    Misiones.callar();Misiones.hablar('Prueba',q);Misiones.paso(.01);Misiones.hud();
    o[q]=[el.hidden,el.querySelectorAll('.cara').length,el.querySelector('small').textContent];huellas.add(pinta());
   }
   const voces=son.length,tonos=new Set(son.map(s=>s[0])).size,enemiga=son.at(-1)[1];
   for(let i=0;i<200;i++)Misiones.paso(.05);
   const cierra=son.at(-1);
   [SFX.radioVoz,SFX.radioFin]=vieja;inicio();
   return {o,caras:huellas.size,voces,tonos,enemiga,cierra}})()`);
  for(const [q,[oculto,caras]] of Object.entries(r.o))assert.ok(!oculto&&caras===1,'sin retrato: '+q);
  igual(r.o.ACOSTA[2],'Cabo Bruno Acosta · Observador');
  igual([r.caras,r.voces,r.tonos,r.enemiga,r.cierra],[7,8,7,true,'fin']); // Central y Ríos son la misma persona
 },
 'el apoyo aéreo se pide por radio, y adentro del Congreso solo hay estática':async b=>{
  const r=await b.ev(`(()=>{const o=[];
   for(const v of[false,true]){reset();wave=4;nextWave();show('play');intro=0;pedido=null;fpv=v;air=100;keys.clear();press('KeyE');o.push(!!radio,!radio.sin,air);let max=0,avion=0;for(let i=0;i<60*6;i++){hp=100;tick(1/60);max=Math.max(max,alzaRadio());if(!avion&&strike?.jet)avion=i/60;if(i%15===0)draw()}o.push(max===1,avion>1.1&&avion<1.4,radio,strike)}
   reset();wave=5;nextWave();show('play');intro=0;air=100;keys.clear();press('KeyE');o.push(radio.sin,air,strike);draw();inicio();return o})()`);
  igual(r,[true,true,0,true,true,null,null,true,true,0,true,true,null,null,true,100,null]);
 },
 'los derrumbes avisan, pegan solo en su zona y aplastan a los de la calle':async b=>{
  const r=await b.ev(`(()=>{const o=[];
   for(const huye of[false,true]){reset();wave=4;nextWave();show('play');intro=0;foes=[];alarm={wait:.001};pasoAlarma(.01);const aviso=alarm.t;cornisas=[];if(huye)x=1400;hp=100;let i=0;while(alarm.span&&i++<400){pasoAlarma(1/60);pasoRocas(1/60);if(i%12===0)draw()}o.push(aviso>2,hp<100,rocas.length>0)}
   reset();wave=4;nextWave();show('play');intro=0;const f=foes[0];f.hp=f.max=20;desprender(0,f);const k=cornisas[0];k.X=f.X;k.Z=f.Z;k.t=0;for(let i=0;i<70;i++){pasoCornisas(1/60);if(i%12===0)draw()}o.push(f.dead>0,cornisas.length,restos.length);
   inicio();return o})()`);
  igual(r,[true,true,true,true,false,true,true,0,3]);
 },
 'las coberturas pierden pedazos, y por el hueco se puede tirar':async b=>{
  const r=await b.ev(`(()=>{reset();wave=4;nextWave();show('play');draw();const v=covers.find(v=>v.type==='bolsas'),o=[!v.huecos];
   hurtCover(v,v.max*.35);o.push(v.huecos.length);const h=v.huecos[0],px=v.box.x+h.x/v.e.w*v.box.w,py=v.box.y+(h.y+h.r*.4)/v.e.h*v.box.h;o.push(inCover(v,px,py));v.huecos=null;o.push(inCover(v,px,py));
   hurtCover(v,9999);draw();o.push(v.hp,fx.filter(p=>p.k==='shard').length>=40);nextWave();o.push(covers.every(v=>!v.huecos));inicio();return o})()`);
  igual(r,[true,1,false,true,0,true,true]);
 },
 'los seis perfiles de disparo, recarga y clic suenan desde el banco local':async b=>{
  const r=await b.ev(`(async()=>{
   const a=new OfflineAudioContext(2,32000*16,32000);
   const banco=grabaciones(a,pan=>{const p=a.createStereoPanner();p.pan.value=pan;p.connect(a.destination);return p});
   const tiempos=[];
   for(let i=0;i<6;i++){
    const t=i*2.5;banco.gun(i,t);banco.dry(i,t+.8);tiempos.push(t,t+.8);
    for(let j=0;j<3;j++){const inicio=t+1.1+j*.42;banco.reload(j,i,1.45,inicio);tiempos.push(inicio)}
   }
   banco.foe(-.8,12,false,15);
   const audio=await a.startRendering(),l=audio.getChannelData(0),r=audio.getChannelData(1);
   const pico=(x,t,d)=>x.slice(Math.round(t*32000),Math.round((t+d)*32000)).reduce((m,v)=>Math.max(m,Math.abs(v)),0);
   return [tiempos.every(t=>pico(l,t,.08)>.02),arsenal.every((_,i)=>pico(l,i*2.5,.006)>.05),
    pico(l,15,.1)>pico(r,15,.1),l.every(Number.isFinite),Object.keys(BancoFx).length];
  })()`);igual(r,[true,true,true,true,34]);
 },
 'el banco orquestal genera sonido estéreo sin descargas':async b=>{
  const r=await b.ev(`(async()=>{
   const a=new OfflineAudioContext(2,44100,44100),ir=a.createBuffer(2,4410,44100);
   const nota=orquesta(a,a.destination,ir);
   Object.entries(Muestras).forEach(([id,[raiz]],i)=>nota(id,raiz,i*.15,.12,.6));
   const audio=await a.startRendering(),L=audio.getChannelData(0),R=audio.getChannelData(1);
   return Object.keys(Muestras).map((_,i)=>L.slice(i*6615,i*6615+5292).some((v,j)=>Math.abs(v)>.01&&Math.abs(R[i*6615+j])>.01))
  })()`);igual(r,[true,true,true,true,true,true]);
 },
 'los metales y el bajo entran a tiempo incluso al transponer':async b=>{
  const tiempos=await b.ev(`(async()=>{
   const a=new OfflineAudioContext(2,44100,44100),nota=orquesta(a,a.destination,a.createBuffer(2,4410,44100));
   const notas=[['corno',59],['trompeta',71],['cello',38],['corno',71],['trompeta',83],['cello',59]];
   notas.forEach(([id,n],i)=>nota(id,n,i*.15,.1,1));
   const canal=(await a.startRendering()).getChannelData(0);
   return notas.map((_,i)=>canal.slice(i*6615,i*6615+2205).findIndex(x=>Math.abs(x)>.13)/44.1);
  })()`);
  assert.ok(tiempos.every(t=>t>=0&&t<20),JSON.stringify(tiempos));
 },
 'los camiones entran en los niveles de calle, ayudan y se van':async b=>{
  const r=await b.ev(`(()=>{const o=[];let bajas=0;for(const [n,tipo] of[[1,'hidrante'],[6,'hidrante'],[4,'blindado']]){reset();wave=n;nextWave();show('play');for(let i=0;i<150;i++){hp=100;tick(1/30)}pedido=null;entrarCamion(tipo);let t=0;
    // Asegurar un cruce real en el carril, aunque el resto quede refugiado.
    if(tipo==='blindado'){const f=foes.find(f=>!f.dead&&f.kind==='soldado');f.X=camion.X+camion.d*2;f.Z=CALLE;f.hp=1;tickCamion(.02);if(!f.atropello||!f.dead)throw Error('El blindado pasó de largo')}
    while(camion&&t++<900){hp=100;tick(1/30);if(t%10===0)draw()}bajas+=stat.kills;o.push([tipo,camion===null&&t<900])}o.push(bajas>0);
   for(const n of[5,7]){reset();wave=n;nextWave();round=2;pedirCamion();o.push(pedido)}
   reset();wave=1;nextWave();round=2;pedirCamion();o.push(pedido.tipo);inicio();return o})()`);
  igual(r,[['hidrante',true],['hidrante',true],['blindado',true],true,null,null,'hidrante']);
 },
 'los camiones frenan los tiros enemigos que vienen de atrás, y solo esos':async b=>{
  const r=await b.ev(`(()=>{SFX.mute(true);const o=[];
   const tiro=(tipo,cx,X,Z,extra={})=>{jugarNivel(1,2);intro=0;queue=[];foes=[];shots=[];spawn=99;pedido=null;camion=null;hp=100;
    if(tipo){entrarCamion(tipo);camion.X=cx;camion.v=0;camion.fase='riega';camion.t=0}
    shots=[{X,Y:1.2,Z,target:x,t:0,dmg:5,speed:1.75,gy:0,...extra}];
    for(let i=0;i<30&&shots.length;i++){shots[0].target=x;draw();if(tipo)camion.X=cx;tick(1/30)}return hp<100};
   for(const tipo of['hidrante','blindado'])o.push(tiro(tipo,0,0,19),tiro(tipo,0,0,19,{sn:true,t:.4,speed:4.2}),tiro(tipo,0,0,12),tiro(tipo,14,0,19));
   o.push(tiro(null,0,0,19));
   // Un escudero de verdad, plantado frente a su arco, con el camión delante y después sin él.
   for(const tapa of[true,false]){jugarNivel(1,2);let f=null;
    for(let i=0;i<600&&!f;i++){hp=100;camion=null;pedido=null;tick(1/30);f=foes.find(g=>!g.dead&&g.tarea?.en)}
    if(!f)throw Error('No se plantó ningún escudero');
    foes=[f];queue=[];tokens=0;f.tok=false;shots=[];nades=[];let tiros=0,pasaron=0;
    for(let i=0;i<300;i++){hp=100;foes=[f];f.hp=f.max;f.tarea.rafaga||=4;
     if(tapa){if(!camion){entrarCamion('hidrante');camion.fase='riega';camion.v=0}camion.X=f.X;camion.t=0;camion.cambio=9;camion.blanco=null}else{camion=null;pedido=null}
     tick(1/30);tiros+=shots.filter(s=>!s.visto&&(s.visto=true)).length;pasaron+=shots.filter(s=>s.t>.6).length}
    o.push([f.Z>CALLE,tiros>0,pasaron>0])}
   inicio();SFX.mute(opciones.mudo);return o})()`);
  igual(r,[false,false,true,true,false,false,true,true,true,[true,true,false],[true,true,true]]);
 },
 'el hidrante moja a dos como mucho y no limpia la calle':async b=>{
  const r=await b.ev(`(()=>{const max=[],bajas=[];for(let k=0;k<12;k++){reset();wave=3;nextWave();show('play');intro=0;pedido=null;queue=[];for(let i=0;i<4;i++)enlist('soldado');foes.forEach(f=>{f.hp=f.max=30;f.X=f.cv?f.cv.X:f.X;f.Z=f.cv?f.cv.Z+.5:12});const n=foes.length;alarm={wait:99};entrarCamion('hidrante');const m=camion;let t=0;while(camion&&t++<900){hp=100;tick(1/30)}
   max.push(m.mojados.size);bajas.push(stat.kills)}inicio();return[Math.max(...max)<=2,Math.max(...max)>0,Math.max(...bajas)]})()`);
  igual(r.slice(0,2),[true,true]);assert.ok(r[2]<=2,'bajas: '+r[2]);
 },
 'sin coberturas, los enemigos siempre pisan el suelo pintado':async b=>{
  const r=await b.ev(`(()=>{const mal=[];for(let n=1;n<=7;n++)for(let k=0;k<4;k++){reset();wave=n;nextWave();show('play');reinforce();intro=0;pedido=null;vistos.add('capitan');alarm={wait:99};covers.forEach(v=>{v.hp=0;v.foe=null});
   for(let i=0;i<240;i++){hp=100;alarm={wait:99};tick(1/30);for(const f of foes)if(!f.alto&&f.Z>fondo()+.01)mal.push([n,f.kind,f.Z])}}inicio();return mal.slice(0,5)})()`);
  igual(r,[]);
 },
 'el arma no se recarga sola entre oleadas, y un arma nueva viene llena':async b=>{
  const r=await b.ev(`(()=>{const o=[];reset();wave=3;nextWave();show('play');ammo=7;reinforce();o.push(ammo);startReload();const va=reload>0;reinforce();o.push(va&&reload>0);advance();o.push(ammo===capacity());
   campaign=false;reset();wave=8;nextWave();ammo=11;advance();o.push(ammo);wave=3;nextWave();ammo=5;advance();o.push(ammo===capacity());campaign=true;inicio();return o})()`);
  igual(r,[7,true,true,11,true]);
 },
 'las automáticas se recalientan igual a cualquier velocidad, se traban, se enfrían y vuelven a tirar':async b=>{
  for(const fps of[30,60,144]){const r=await b.ev(`(()=>{const o=[];
   const armar=n=>{reset();wave=n;nextWave();show('play');intro=0;queue=['soldado'];spawn=1e9;foes=[];aim.y=60;keys.clear();keys.add('fire')},A=()=>{hp=100;alarm={wait:99};ammo=99;nextJet=99;pedido=null;spawn=1e9};
   const hasta=(fin,max,cada=()=>{})=>{let i=0;for(;i<max*${fps}&&!fin();i++){A();cada(i/${fps});tick(1/${fps})}return i/${fps}};
   armar(2);hasta(()=>recalentada,12);o.push(recalentada);
   armar(6);const t=hasta(()=>recalentada,12);o.push(t>7&&t<9.5);draw();const n=stat.shots;hasta(()=>false,.8);o.push(stat.shots===n,$('#calor').className,$('aside').textContent.startsWith('ARMA RECALENTADA')||(draw(),$('aside').textContent.startsWith('ARMA RECALENTADA')));
   const e=hasta(()=>!recalentada,5);o.push(e>.8&&e<1.8);hasta(()=>false,.5);o.push(stat.shots>n);
   armar(6);hasta(()=>recalentada,25,s=>{s%1.4<.9?keys.add('fire'):keys.delete('fire')});o.push(recalentada);
   const ritmo=h=>{armar(6);heat=h;const n=stat.shots;for(let i=0;i<${fps};i++){A();heat=h;tick(1/${fps})}return stat.shots-n},frio=ritmo(0),tibio=ritmo(.7),caliente=ritmo(.97);o.push(frio>tibio&&tibio>caliente&&caliente<frio*.65);
   armar(6);furyT=20;fpv=true;hasta(()=>recalentada,9);o.push(heat);
   armar(6);cover=1;keys.add('KeyS');hasta(()=>recalentada,12);hasta(()=>false,.4);o.push(asomado());inicio();return o})()`);
   igual(r,[false,true,true,'trabada',true,true,true,false,true,0,false],fps+' fps');}
 },
 'la sangre se puede apagar':async b=>{
  const r=await b.ev(`(()=>{const o=[];for(const s of[true,false]){opciones.sangre=s;reset();show('play');for(let i=0;i<90;i++){hp=100;tick(1/30)}charcos=[];lente=[];fx=[];const f=foes.find(f=>!f.dead);bloodFx(f.X,1,f.Z,true);damage(f,99,true);wound(20,0);let mancha=false;for(let i=0;i<60;i++){hp=100;tick(1/30);mancha||=lente.length>0}o.push(charcos.length>0,mancha)}opciones.sangre=true;inicio();return o})()`);
  igual(r,[true,true,false,false]);
 },
 'al ganar la oleada se pueden agarrar los premios':async b=>{
  const r=await b.ev(`(()=>{const o=[];const armar=(n,tipos)=>{reset();show('play');round=n;intro=0;queue=[];foes=[];pedido=null;drops=tipos.map((type,i)=>({X:i*2-1,Z:9,y:0,v:0,t:3,type,box:null}));tick(1/60);draw()};
   armar(1,['granadas']);o.push(botin>8.9,transition);aim.x=drops[0].box.x+drops[0].box.w/2;aim.y=drops[0].box.y+drops[0].box.h/2;const antes=bombs;keys.add('fire');for(let i=0;i<40&&drops.length;i++)tick(1/60);keys.clear();tick(1/60);const ya=transition>0;for(let i=0;i<60;i++)tick(1/60);o.push(bombs-antes,drops.length,!ya&&transition>0);
   armar(1,['botiquin']);let t=0;while(!transition&&t<900){tick(1/60);t++}o.push(t>560&&t<640&&!drops.length);
   armar(1,[]);for(let i=0;i<60;i++)tick(1/60);o.push(transition>0);
   armar(3,['granadas']);collect(drops[0]);nextWave();o.push(bombs);nextWave();o.push(bombs);inicio();return o})()`);
  igual(r,[true,0,2,0,true,true,true,5,3]);
 },
 'las medallas de combate se ganan cuando corresponde':async b=>{
  const r=await b.ev(`(()=>{ganadas.clear();reset();show('play');for(let i=0;i<30;i++)tick(1/30);const o=[];
   combo=13;kill(foes[0],false);o.push(ganadas.has('racha'));kill(foes[0],false);o.push(ganadas.has('racha'));
   bajasAire=0;bombardeando=true;for(let i=0;i<4;i++)kill(foes[0],false,{});o.push(ganadas.has('bombardeo'));kill(foes[0],false,{});bombardeando=false;o.push(ganadas.has('bombardeo'));
   inicio();return o})()`);
  igual(r,[false,true,false,true]);
 },
 'los consejos nombran el control que se está usando':async b=>{
  const r=await b.ev(`(()=>{const o=[];for(const e of['teclado','mando','tactil']){entrada=e;reset();presentarParte();o.push($('#parteDato').textContent.split(',')[0])}entrada='teclado';inicio();return o})()`);
  igual(r,['Cubrite con S','Cubrite con LT','Cubrite con CUBRIR']);
 },
 'se juega con mando':async b=>{
  const r=await b.ev(`(()=>{const p={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   navigator.getGamepads=()=>[p];const pulso=i=>{p.buttons[i].pressed=true;leerMando(.016);p.buttons[i].pressed=false;leerMando(.016)},o=[];
   inicio();pulso(0);o.push(state);pulso(0);o.push(state);
   const x0=x,a0=aim.x;p.axes=[1,0,1,0];for(let i=0;i<20;i++){leerMando(.016);tick(.016)}o.push(x>x0,aim.x>a0);
   p.axes=[0,0,0,0];p.buttons[7]={pressed:true,value:1};leerMando(.016);o.push(keys.has('fire'));p.buttons[7]={pressed:false,value:0};leerMando(.016);o.push(keys.has('fire'),direction());
   pulso(9);o.push(state);pulso(1);o.push(state);navigator.getGamepads=()=>[];entrada='teclado';inicio();return o})()`);
  igual(r,['parte','play',true,true,true,false,0,'pause','play']);
 },
 'la portada nombra los tres modos y explica cada uno sin tapar nada':async b=>{
  const r=await b.ev(`(()=>{
   const o=[],previos=['campana','balcon','desafio32'].map(k=>['cabral-record-'+k,store.get('cabral-record-'+k)]),partidaPrevia=store.get(PARTIDA);
   for(const conRecord of [false,true]){
    for(const [k] of previos)store.set(k,conRecord?{p:123450,w:21}:null);
    store.set(PARTIDA,null);campaign=true;challenge=false;label();
    if(conRecord){inicio();reset();wave=3;nextWave();guardarPartida()}
    inicio();
    for(let i=0;i<3;i++){
     const txt=$('#modoTexto'),abajo=Math.max(...[...document.querySelectorAll('section>*')].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect().bottom));
     o.push([$('#mode').textContent.replace(/[‹›]/g,'').trim(),!txt.hidden&&txt.textContent.length>40&&txt.getBoundingClientRect().top>=$('#mode').getBoundingClientRect().bottom-1,$('#best').hidden,abajo<=$('#record').getBoundingClientRect().top+1]);
     $('#mode').click();
    }
   }
   for(const [k,v] of previos)store.set(k,v);store.set(PARTIDA,partidaPrevia);inicio();return o})()`);
  igual(r,[true,false].flatMap(sin=>['CAMPAÑA','MODO INFINITO','DESAFÍO'].map(n=>[n,true,sin,true])));
 },
 'desafío 32: arranca armado, se pierde y se reinicia':async b=>{
  await b.ev(`show('ready')`);await b.clic('#mode');await b.ev(`$('#mode').click()`);
  if(!await b.ev('challenge'))await b.ev(`while(!challenge)$('#mode').click()`);
  await b.clic('#action');
  const r=await b.ev(`(()=>{const i=[state,wave,hp,Object.values(pk).reduce((a,b)=>a+b),recordKey()];keys.add('KeyS');for(let n=0;n<3600&&state==='play';n++)tick(1/30);return[i,state]})()`);
  igual(r,[['play',32,175,31,'cabral-record-desafio32'],'lost']);
  await b.clic('#action');igual(await b.ev(`[state,wave,hp]`),['play',32,175]);await b.ev(`while(!campaign)$('#mode').click()`);
 },
 'entre niveles se ven las diecisiete mejoras, con lo que ya tenés y lo que suma cada una':async b=>{
  igual(await b.ev(`(()=>{reset();const mal=[],ids=GRUPOS_MEJORA.flatMap(f=>f[1]);
   if(ids.length!==17||new Set(ids).size!==17||PERKS.some(p=>!ids.includes(p[0])||!EFECTO[p[0]]))mal.push('faltan');
   for(const p of PERKS)for(let n=0;n<=topeMejora(p[0]);n++){
    pk[p[0]]=n;$('#cards').innerHTML=tarjetaMejora(p);const b=$('#cards button'),lleno=n===topeMejora(p[0]);
    if($('#cards .grado').textContent.trim()!==n+'/'+topeMejora(p[0])||$('#cards small').textContent==='Completa'!==lleno||b.disabled!==lleno||b.querySelectorAll('.previo').length!==n||b.querySelectorAll('.nuevo').length!==(lleno?0:1)||/undefined|NaN/.test(b.outerHTML))mal.push(p[0]+n);
   }return mal})()`),[]);
  for(const [width,height] of [[1600,900],[1280,720],[844,390],[640,360],[1024,768]]){
   await b.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<900});
   igual(await b.ev(`(()=>{
    const mal=[],m=$('main').getBoundingClientRect(),raiz=document.documentElement;raiz.classList.add('reduced-motion'); // sin la animación de entrada
    for(const n of [0,1,2]){
     reset();for(const [id] of PERKS)pk[id]=Math.min(n,topeMejora(id)-1);offer();
     const cajas=[...$('#cards').querySelectorAll('button')];
     if(cajas.length!==17)mal.push('cantidad');
     for(const e of cajas){
      const r=e.getBoundingClientRect(),dato=e.querySelector('.dato').getBoundingClientRect(),g=e.querySelector('.grado').getBoundingClientRect(),ancho=n=>{const q=document.createRange();q.selectNodeContents(n);return q.getBoundingClientRect()};
      verMejora(e);const d=$('#detalleMejora'),q=d.getBoundingClientRect(),tope=topeMejora(e.dataset.id);
      if([...e.querySelectorAll('b,small')].some(t=>ancho(t).right>g.left)||dato.top<r.top||dato.bottom>r.bottom||g.right>r.right||r.left<m.left||r.right>m.right||
        d.scrollWidth>d.clientWidth+1||ancho(d.querySelector('span')).height>q.height||q.bottom>m.bottom+1||q.top<r.bottom||!d.textContent.includes('TENÉS '+Math.min(n,tope-1)+' DE '+tope))mal.push(e.dataset.id+n);
     }
    }raiz.classList.remove('reduced-motion');return mal})()`),[],width+' px');
  }
  await b.send('Emulation.setDeviceMetricsOverride',{width:1600,height:900,deviceScaleFactor:1,mobile:false});await b.ev('borrarPartida();inicio()');
 },
 'la mejora se elige con clic, flechas, mando y dos toques, y ninguna pasa del tope':async b=>{
  const abrir='reset();wave=2;nextWave();offer();mejorasDesde=-1e9;';
  await b.ev(abrir);await b.sleep(500);await b.clic('#cards [data-id=trinchera]');igual(await b.ev(`[state,pk.trinchera,Object.values(pk).reduce((a,b)=>a+b)]`),['parte',1,1]);
  // El clic que cierra la pantalla anterior no elige; Enter sostenido tampoco.
  igual(await b.ev(`(()=>{reset();wave=2;nextWave();offer();$('#cards button').click();const o=[state];
   const e=new KeyboardEvent('keydown',{code:'Enter',repeat:true,cancelable:true,bubbles:true});$('#cards button').dispatchEvent(e);return[...o,e.defaultPrevented]})()`),['perk',true]);
  // Flechas: la primera ya viene señalada. A la derecha, abajo y Enter.
  await b.ev(abrir);await b.tecla('KeyD');await b.tecla('KeyS');igual(await b.ev(`[mejoraVista,document.activeElement.dataset.id,$('#detalleMejora b').textContent]`),['vida','vida','Botiquín de campaña']);
  await b.tecla('Enter');igual(await b.ev(`[state,pk.vida,maxHp]`),['parte',1,125]);
  // Con las flechas se llega a todas, y las completas se saltean.
  igual(await b.ev(`(()=>{${abrir}pk.cargador=3;offer();const vistas=new Set([mejoraVista]),cola=[mejoraVista];
   while(cola.length){const id=cola.shift();for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){verMejora($('#cards [data-id='+id+']'));moverMejora(...d);if(!vistas.has(mejoraVista)){vistas.add(mejoraVista);cola.push(mejoraVista)}}}
   return[vistas.size,vistas.has('cargador')]})()`),[16,false]);
  igual(await b.ev(`(()=>{${abrir}const o=[],bot=$('#cards [data-id=furia]'),tocar=()=>{bot.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',bubbles:true}));bot.onfocus();bot.click()};
   tocar();o.push(state,mejoraVista,$('#detalleMejora').textContent.includes('TOCÁ DE NUEVO'));tocar();o.push(state,pk.furia);
   ${abrir}const p={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[p];
   const pulso=i=>{p.buttons[i]={pressed:true,value:1};leerMando(.016);p.buttons[i]={pressed:false,value:0};leerMando(.016)};
   pulso(15);pulso(15);pulso(13);o.push(mejoraVista);pulso(0);o.push(state,pk.rodada);navigator.getGamepads=()=>[];entrada='teclado';document.body.classList.remove('con-mando');
   ${abrir}pk.rodada=2;choose('rodada');choose('nada');o.push(state,pk.rodada);
   for(const [id] of PERKS)pk[id]=topeMejora(id);offer();o.push(state,wave);borrarPartida();inicio();return o})()`),
   ['perk','furia',true,'parte',1,'rodada','parte',1,'perk',2,'parte',3]);
 },
 'las piernas y el paso de trinchera cambian la velocidad, de pie y a cubierto':async b=>{
  const r=await b.ev(`(()=>{
   const medir=(id,n,teclas)=>{jugarNivel(1);Instruccion.cancelar();intro=0;if(id)pk[id]=n;for(const k of teclas)keys.add(k);cover=teclas.includes('KeyS')?1:0;x=400;keys.add('KeyD');
    for(let i=0;i<30;i++){hp=maxHp;foes=[];shots=[];tick(1/60)}const d=(x-400)*2;keys.clear();return Math.round(d)};
   const o=[0,1,2,3].map(n=>[medir('piernas',n,[]),medir('piernas',n,['ShiftLeft']),medir('trinchera',n,['KeyS'])]);
   inicio();return o})()`);
  [[290,530,101.5],[333.5,609.5,145],[362.5,662.5,188.5],[391.5,715.5,232]].forEach((fila,n)=>fila.forEach((v,i)=>assert.ok(Math.abs(r[n][i]-v)<=1,'nivel '+n+': '+r[n][i]+' por '+v)));
 },
 'la rodada extra suma casillas que se usan, se ven y vuelven a cargarse':async b=>{
  const r=await b.ev(`(()=>{const o=[];
   for(const n of[0,1,2]){
    reset();pk.rodada=n;nextWave();show('play');Instruccion.cancelar();intro=0;let usadas=0;
    for(let i=0;i<9;i++){const antes=rollsLeft();press('Space');keys.clear();if(rollsLeft()<antes)usadas++;rest=roll=0}
    hud();const celdas=[...$('#rolls').querySelectorAll('div')],ancho=celdas.at(-1).getBoundingClientRect().right-celdas[0].getBoundingClientRect().left;
    const furia=$('#fury div').getBoundingClientRect().width;
    o.push([usadas,celdas.length,$('#rolls .ok')===null,Math.abs(ancho-furia)<3]);
    rolls=rolls.map(()=>.01);tick(1/30);o.push(rollsLeft());
   }
   pk.rodada=2;offer();if(!$('#cards [data-id=rodada]').disabled)throw Error('Ofreció una sexta casilla');
   inicio();return o})()`);
  igual(r,[[3,3,true,true],3,[4,4,true,true],4,[5,5,true,true],5]);
 },
 'la recarga rodando repone balas al caer y corta la recarga si llena el cargador':async b=>{
  const r=await b.ev(`(()=>{const o=[];
   const rodar=(n,balas,recargando)=>{reset();wave=6;pk.recarga=n;nextWave();show('play');intro=0;ammo=balas;if(recargando){startReload();reload=reload0=9}
    press('Space');keys.clear();const enAire=ammo;for(let i=0;i<40;i++){hp=maxHp;foes=[];shots=[];tick(1/60)}return[enAire,ammo,reload>0]};
   o.push(rodar(0,0),rodar(1,0),rodar(2,0),rodar(3,0),rodar(3,140),rodar(1,10,true),rodar(1,140,true));inicio();return o})()`);
  igual(r,[[0,0,false],[0,23,false],[0,38,false],[0,53,false],[140,150,false],[10,33,true],[140,150,false]]);
 },
 'el segundo aliento levanta una vez por nivel, da un respiro y se guarda con el punto de control':async b=>{
  const r=await b.ev(`(()=>{const o=[];
   for(const n of[0,1,2,3]){reset();pk.aliento=n;nextWave();show('play');Instruccion.cancelar();intro=0;hud();
    const marca=$('#aliento').getAttribute('class');wound(9999,0);const vida=hp;wound(9999,0);const cubierto=hp;hud();
    gracia=0;wound(9999,0);o.push([marca,vida,cubierto,$('#aliento').getAttribute('class'),hp])}
   round=1;reinforce();o.push(!!alientoUsado);wave=2;nextWave();o.push(!!alientoUsado);
   inicio();campaign=false;reset();pk.aliento=1;nextWave();wound(9999,0);
   for(let i=0;i<3;i++){wave++;nextWave();o.push(!!alientoUsado)}
   inicio();campaign=true;reset();wave=7;pk.aliento=2;pk.rodada=2;nextWave();show('play');round=3;queue=['jefe'];wound(9999,0);hp=maxHp;guardarEncuentro();
   inicio();start();o.push([pk.aliento,rolls.length,!!alientoUsado]);
   const p=store.get(PARTIDA);p.pk.rodada=3;store.set(PARTIDA,p);o.push(partida());
   borrarPartida();inicio();return o})()`);
  igual(r,[['',0,0,'',0],['listo',25,25,'usado',0],['listo',40,40,'usado',0],['listo',55,55,'usado',0],true,false,true,true,false,[2,5,true],null]);
 },
 'Recluta, Soldado y Heroico cambian daño, puntería, resistencia, ritmo y defensa':async b=>{
  const r=await b.ev(`(()=>{const o={},azar=Math.random;
   for(const d of ['recluta','soldado','heroico']){
    opciones.dificultad=d;reset();wave=5;nextWave();show('play');Instruccion.cancelar();intro=0;
    const f={hp:20};o[d]=[poderBala(),maxAlive(),maxAttack(),recovery(),dif().punteria,dif().descanso,dif().defensa,dif().dano];
   }
   opciones.dificultad='recluta';challenge=true;const parejo=dif().name;challenge=false;opciones.dificultad='soldado';inicio();return[o.recluta,o.soldado,o.heroico,parejo]})()`);
  const [a,s,h]=r;
  for(const i of [0,3])assert.ok(a[i]>s[i],'recluta '+i);for(const i of [1,2,6,7])assert.ok(a[i]<s[i]&&s[i]<h[i],'orden '+i);
  for(const i of [4,5])assert.ok(a[i]>s[i]&&s[i]>h[i],'ritmo '+i);assert.ok(h[0]<s[0]);
  igual([Math.round(s[0]*100),...s.slice(3)],[155,25,1,1,1,1]);igual(r[3],'SOLDADO');
 },
 'la dificultad se explica en la portada y en campaña solo se puede bajar tras más de tres derrotas en el nivel':async b=>{
  await b.ev(`borrarPartida();opciones.dificultad='soldado';inicio()`);
  igual(await b.ev(`(()=>{const o=[];for(let i=0;i<3;i++){$('#dificultad').click();o.push($('#dificultad').textContent,!$('#dificultadTexto').hidden&&$('#dificultadTexto').textContent===dif().texto)}return o})()`),
   ['DIFICULTAD  ·  HEROICO',true,'DIFICULTAD  ·  RECLUTA',true,'DIFICULTAD  ·  SOLDADO',true]);
  igual(await b.ev(`(()=>{const o=[],d=$('#dificultad'),nota=$('#dificultadTexto'),ver=()=>[d.hidden,d.disabled,d.textContent];
   const morir=()=>{start();if(state==='parte')start();intro=calm=hp=0;for(let i=0;i<200&&state==='play';i++)tick(1/30)};
   opciones.dificultad='heroico';reset();wave=3;nextWave();guardarPartida();inicio();o.push(ver());
   for(let i=0;i<3;i++){morir();o.push([state,d.hidden,nota.hidden])}
   inicio();o.push(ver()); // salir al inicio no borra la cuenta
   morir();o.push([...ver(),nota.textContent,d.title]);inicio();o.push(ver());
   start();show('play');show('lost');d.click();o.push(partida().dificultad,d.textContent);d.click();o.push(partida().dificultad,d.hidden,partida().wave);
   // Bajar arranca la cuenta de nuevo, y pasar de nivel también.
   for(let i=0;i<4;i++)morir();o.push(d.textContent);start();wave=4;nextWave();guardarPartida();show('lost');o.push(d.hidden);morir();o.push(d.hidden,partida().derrotas);
   opciones.dificultad='recluta';guardarPartida();for(let i=0;i<5;i++)morir();o.push(d.hidden,partida().dificultad);
   jugarNivel(2);const antes=JSON.stringify(partida());intro=calm=hp=0;for(let i=0;i<200&&state==='play';i++)tick(1/30);o.push(state,d.hidden,JSON.stringify(partida())===antes);
   store.set(PARTIDA,{...store.get(PARTIDA),derrotas:'x'});practica=false;inicio();o.push(ver());
   borrarPartida();opciones.dificultad='soldado';aplicarOpciones();inicio();return o})()`),
   [[false,true,'DIFICULTAD  ·  HEROICO'],['lost',true,true],['lost',true,true],['lost',true,true],[false,true,'DIFICULTAD  ·  HEROICO'],
    [false,false,'BAJAR LA DIFICULTAD A SOLDADO','Te sacan menos vida y los enemigos son más flojos.',''],[false,false,'BAJAR LA DIFICULTAD A SOLDADO'],
    'heroico','¿SEGURO? TOCÁ OTRA VEZ','soldado',true,3,'BAJAR LA DIFICULTAD A RECLUTA',true,true,{nivel:4,n:1},true,'recluta','lost',true,true,[false,true,'DIFICULTAD  ·  RECLUTA']]);
 },
 'la música de combate sigue la presión y respeta las opciones':async b=>{
  const r=await b.ev(`(()=>{const original=SFX.music,previo=opciones.combate,o=[];let pista;SFX.music=(play,id)=>{pista=play?id:'silencio'};
   for(const si of [false,true]){opciones.combate=si;jugarNivel(3,1);Instruccion.cancelar();musica();o.push(pista);show('pause');o.push(pista)}
   show('play');intro=2;o.push(tensionCombate());intro=0;foes.length=1;foes[0].dead=0;o.push(tensionCombate());hp=20;o.push(tensionCombate());hp=100;
   enlist('capitan',true);terminarCine();o.push(tensionCombate());
   SFX.music=original;opciones.combate=previo;inicio();return o})()`);
  igual(r,['silencio','silencio','batalla','silencio',0,1,2,3]);
 },
 'la Legión se cubre, obedece órdenes distintas y se repliega al perder gente':async b=>{
  const r=await b.ev(`(()=>{const o=[],azar=Math.random;opciones.dificultad='soldado';
   const armar=(...tipos)=>{jugarNivel(4,2);Instruccion.cancelar();intro=0;queue=[];spawn=99;camion=null;foes=[];nades=[];for(const v of covers)v.foe=null;for(const k of tipos)enlist(k,true);for(const f of foes){f.tm=9;f.nadeCd=9}tokens=0;time+=20;return foes};
   const correr=s=>{for(let i=0;i<s*60;i++){hp=maxHp;gracia=9;tick(1/60)}};
   // Fuego de cobertura: grito, espera y ráfaga larga del compañero antes de que el otro salga.
   Math.random=()=>.5;let [a,z]=armar('soldado','soldado');a.st='avance';a.way=[[a.X,a.Z]];a.tm=1;a.burst=3;Escuadra.cubrir(a);
   o.push(Escuadra.gritos.join(),z.st,z.cubre,z.burst,a.espera>.5);const zeta=a.Z;correr(.4);o.push(a.Z===zeta||Math.abs(a.Z-zeta)<.2);draw();Math.random=azar;
   // Capitán: la orden se grita antes de cumplirse y no se repite seguida.
   armar('soldado','soldado','granadero');enlist('capitan',true);terminarCine();const cap=boss,vistas=[];ordenT=0;
   for(let i=0;i<8;i++){Escuadra.elegir(cap);vistas.push(cap.orden)}o.push(new Set(vistas).size,vistas.every((v,i)=>!i||v!==vistas[i-1]));
   armar('granadero','soldado');foes.push({...cap,dead:0});cap.orden='granadas';Escuadra.ordenar(cap);o.push(foes.filter(f=>f.nadeCd===0).length);
   armar('soldado','soldado');cap.orden='avancen';Escuadra.ordenar(cap);o.push(foes.some(f=>f.st==='run'));
   cap.orden='fuego';ordenT=0;Escuadra.ordenar(cap);o.push(ordenT>3);
   // Tres bajas casi seguidas: repliegue, y no vuelve a pasar enseguida.
   armar('soldado','soldado');boss=null;asomarse(foes[0]);for(let i=0;i<3;i++)Escuadra.baja({kind:'soldado'});
   o.push(Escuadra.gritos.join(),foes.every(f=>f.st==='hide'&&f.tm>=1.5));asomarse(foes[0]);for(let i=0;i<3;i++)Escuadra.baja({kind:'soldado'});o.push(foes[0].st);
   correr(2);o.push(Escuadra.gritos.length);
   // En combate real, con avances, órdenes y bajas, ningún turno de ataque queda colgado.
   for(const n of [2,3,4,6]){jugarNivel(n,2);Instruccion.cancelar();intro=0;if(n>2)enlist('capitan',true);let mal=0;
    for(let i=0;i<30*60&&state==='play'&&!Misiones.enCine();i++){if(cine)terminarCine();hp=maxHp;tick(1/60);if(i%90===0){const f=foes.find(f=>!f.dead&&!f.k.big);if(f)damage(f,999,true)}if(foes.filter(f=>f.tok&&!f.dead).length!==tokens)mal++}
    o.push(mal)}
   inicio();return o})()`);
  igual(r,['¡CUBRIME!','peek',true,9,true,true,3,true,2,true,true,'¡A CUBIERTO!',true,'peek',0,0,0,0,0]);
 },
 'el plano marca lo recuperado, el sector actual y la marcha, sin tapar el parte':async b=>{
  for(const [width,height] of [[1600,900],[1024,768],[844,390]]){
   await b.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
   const r=await b.ev(`(()=>{const o=[];for(let n=1;n<=7;n++){
    reset();wave=n;nextWave();presentarParte();const m=$('#mapa'),q=m.getBoundingClientRect(),p=$('#parte').getBoundingClientRect(),v=$('main').getBoundingClientRect(),svg=m.querySelector('svg').getBoundingClientRect();
    const fuera=[...m.querySelectorAll('.nombre')].some(t=>{const r=t.getBoundingClientRect();return r.left<svg.left-6||r.right>svg.right+6});
    o.push([m.querySelectorAll('.lugar.libre').length===n-1,m.querySelector('.lugar.actual .numero').textContent===''+n,m.querySelectorAll('.marcha').length===(n>1?1:0),q.left>=p.right-8,q.right<=v.right&&q.bottom<=v.bottom&&q.top>=v.top,!fuera].every(Boolean))
   }show('play');o.push($('#mapa').offsetParent===null);inicio();return o})()`);
   igual(r,Array(8).fill(true),width+' px');
  }
  await b.send('Emulation.setDeviceMetricsOverride',{width:1600,height:900,deviceScaleFactor:1,mobile:false});
 },
 'el epílogo dibuja la página y los créditos completos, también con movimiento reducido':async b=>{
  const r=await b.ev(`(()=>{const o=[],texto=c.fillText;const antes=window.reducedMotion;
   for(const quieto of [false,true]){
    window.reducedMotion=quieto;const vistos=new Set();c.fillText=function(s,...a){if(c.globalAlpha>.5)vistos.add(s);return texto.call(c,s,...a)};
    reset();wave=7;nextWave();show('play');let fin=0;Epilogo.empezar(()=>{fin++;show('win')});
    for(let i=0;i<60*20&&state==='play';i++){Misiones.pasoCine(.05);if(i%4===0&&state==='play')draw()}
    o.push(fin,state,['El último tren llegó','y la bandera siguió arriba.','CABRAL','Tte. Vera Ríos','Cayetano Alberto Silva','Generadas con Nano Banana','GRACIAS POR JUGAR'].filter(s=>!vistos.has(s)));
   }
   c.fillText=texto;window.reducedMotion=antes;inicio();return o})()`);
  igual(r,[1,'win',[],1,'win',[]]);
 },
 'nadie ataca desde afuera de la pantalla, en ninguna de las dos cámaras':async b=>{
  igual(await b.ev(`(()=>{const o=[],correr=(s,fin)=>{let i=0;for(;i<s*60&&!fin?.();i++){hp=maxHp;tick(1/60)}return i/60};
   const armar=(n,vista,tipo)=>{jugarNivel(n,1);Instruccion.cancelar();intro=0;fpv=vista;queue=[];spawn=99;camion=null;foes=[];shots=[];tokens=0;for(const v of covers)v.foe=null;enlist(tipo,true);return foes[0]};
   // Sin cobertura y afuera: entra caminando antes de tirar.
   for(const lado of [-1,1]){const f=armar(6,false,'soldado');leave(f);f.X=lado*13;f.Z=12;f.st='open';f.tm=0;for(const v of covers)v.hp=0;correr(8,()=>shots.length>0);o.push(aLaVista(f),shots.length>0)}
   // En primera persona, corrido a una punta: el del otro costado corta el ataque y se muda.
   for(const [px,cual] of [[1520,5],[90,6]]){const f=armar(4,true,'soldado');x=800;leave(f);f.cv=covers[cual];f.cv.foe=f;f.X=f.cv.X;f.Z=f.cv.Z+.55;x=px;for(let i=0;i<90;i++)camera(1/60);poseFoe(f);
    asomarse(f);f.up=9;f.tm=0;f.pose.px=px>800?-40:1640;f.X=worldX(px>800?-90:1690,f.Z);poseFoe(f);const afuera=!aLaVista(f),antes=shots.length;think(f,1/60);o.push(afuera,f.st==='hide',shots.length===antes,!f.tok);
    correr(7,()=>f.st!=='run'&&aLaVista(f));o.push(aLaVista(f))}
   // Combate entero con coberturas que se rompen y el jugador de punta a punta.
   for(const [n,vista] of [[6,false],[6,true],[5,true],[3,true]]){jugarNivel(n,1);Instruccion.cancelar();intro=0;fpv=vista;let mal=0,meta=800;const tirar=shootAt;
    shootAt=(f,...a)=>{if(!(f.pose.px>20&&f.pose.px<1580))mal++;return tirar(f,...a)};
    try{for(let i=0;i<25*60&&state==='play'&&!Misiones.enCine();i++){if(cine)terminarCine();hp=maxHp;if(i%180===0)meta=[90,1510,800][i/180%3];x+=clamp(meta-x,-9,9);x=clamp(x,minX(),maxX());
     if(i%240===100){const v=covers.find(v=>v.hp>0);if(v)hurtCover(v,9999)}tick(1/60)}}finally{shootAt=tirar}
    o.push(mal)}
   inicio();return o})()`),[true,true,true,true,...Array(10).fill(true),0,0,0,0]);
 },
 'ningún menú se sale de la pantalla':async b=>{
  for(const [w,h] of[[1366,768],[1920,1080],[2560,1080],[1024,768],[844,390]]){
   await b.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
   const mal=await b.ev(`(()=>{const mal=[],ver=n=>{const m=$('main').getBoundingClientRect();for(const e of document.querySelectorAll((panelAbierto()?'#panelCerrar':'section button,#parte,#stats,#epilogo'))){if(!e.offsetParent)continue;const r=e.getBoundingClientRect();if(r.left<m.left-1||r.right>m.right+1||r.top<m.top-1||r.bottom>m.bottom+1)mal.push(n+' '+(e.id||e.textContent))}};
    inicio();ver('inicio');reset();wave=3;nextWave();guardarPartida();inicio();ver('inicio con partida');
    for(let n=1;n<=7;n++){reset();wave=n;nextWave();presentarParte();ver('parte '+n)}
    reset();show('play');show('pause');ver('pausa');presentPrize();ver('premio');offer();ver('mejoras');show('lost');ver('derrota');show('win');ver('final');
    for(const p of['opciones','medallas','niveles']){abrirPanel(p);ver(p);cerrarPanel()}borrarPartida();inicio();return mal})()`);
   igual(mal,[],w+'×'+h);
  }
  await b.send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});
 },
 'la instrucción enseña paso a paso, no rompe el decorado ni regala puntos o medallas':async b=>{
  const r=await b.ev(`(()=>{
   SFX.mute(true);const o=[],medallas=ganadas.size,anota=()=>o.push(Instruccion.etapa());
   const correr=n=>{for(let i=0;i<n;i++)tick(1/30)};
   const tirarA=(X,Z,agachado)=>{const p=proj(X,1.1,Z);aim.x=p.x;aim.y=p.y;if(agachado)keys.add('KeyS');
    for(let i=0;i<40;i++){if(i%6<3)keys.add('fire');else keys.delete('fire');tick(1/30)}keys.delete('fire');keys.delete('KeyS')};
   const tecla=k=>{press(k);keys.delete(k)};
   jugarNivel(1);Instruccion.empezar();correr(80);anota();
   if(foes.length)throw Error('Hay enemigos durante la instrucción');
   for(const [X,Z] of [[-5.2,14],[3.7,10.5],[8,14.5]])tirarA(X,Z);correr(30);anota();
   keys.add('KeyS');correr(50);keys.delete('KeyS');correr(15);anota();
   tirarA(1.9,9.6,false);const sinCubrir=Instruccion.etapa();tirarA(1.9,9.6,true);correr(30);anota();
   tecla('KeyR');for(let i=0;i<120;i++){tick(1/60);if(enVerde()){tecla('KeyR');break}}correr(5);anota();
   keys.add('ShiftLeft');keys.add('KeyD');correr(30);keys.delete('ShiftLeft');keys.delete('KeyD');correr(5);anota();
   tecla('Space');correr(110);anota();
   const barriles=drums.length,sacos=covers.map(v=>v.hp).join();
   hp=1;tecla('KeyG');correr(70);anota();
   tirarA(-2.6,11);const blancoSolo=Instruccion.etapa();for(let i=0;i<300&&Instruccion.etapa()==='barril';i++){const q=proj(-3.9,.55,12);aim.x=q.x;aim.y=q.y;if(i%6<3)keys.add('fire');else keys.delete('fire');tick(1/30)}keys.delete('fire');anota();
   tecla('KeyQ');correr(10);for(const [X,Z] of [[-5.2,14],[-2.6,11],[3.7,10.5],[8,14.5]])tirarA(X,Z);correr(400);anota();
   const tras=fpv;const p=proj(0,0,15);aim.x=p.x;aim.y=p.y;tecla('KeyE');correr(180);anota();
   if(drums.length!==barriles||covers.map(v=>v.hp).join()!==sacos)throw Error('La instrucción rompió el decorado');
   tecla('KeyV');correr(20);const primera=[fpv,Instruccion.etapa()];tecla('KeyV');correr(30);anota();correr(140);
   return [o,sinCubrir,blancoSolo,tras,primera,fpv,Instruccion.activa(),foes.length>0,points,hp===maxHp,ganadas.size===medallas];
  })()`);
  igual(r,[['tirar','cubrir','asomar','recargar','correr','rodar','granada','barril','furia','apoyo','camara','fin'],'asomar','barril',false,[true,'camara'],false,false,true,0,true,true]);
 },
 'solo Entrenamiento abre la guía y la instrucción':async b=>{
  igual(await b.ev(`(()=>{
   borrarPartida();campaign=true;challenge=false;inicio();start();start();Instruccion.empezar();
   const o=[state,Instruccion.activa(),foes.length>0];inicio();abrirPanel('niveles');
   const guia=$('#guia');o.push(guia.hidden);$('[aria-controls="guia"]').click();
   o.push(!guia.hidden&&guia.textContent.includes('Tirador'));
   $('[data-instruccion]').click();o.push(Instruccion.etapa(),foes.length);
   press('Enter');keys.delete('Enter');o.push(Instruccion.activa(),foes.length>0);
   inicio();borrarPartida();return o;
  })()`),['play',false,true,true,true,'tirar',0,false,true]);
 },
 'ni la primera aparición de enemigos ni las habilidades abren mensajes durante el combate':async b=>{
  igual(await b.ev(`(()=>{
   const texto=c.fillText,carteles=[];store.del('cabral-aprendido');
   c.fillText=function(t,...resto){if(/NUEVO|TIRADOR|DEMOLEDOR|PESADO|FURIA LISTA|APOYO AÉREO|ARMA RECALENTADA|SARGENTO/.test(t))carteles.push(t);return texto.call(this,t,...resto)};
   try{
    for(const modo of ['campaña','práctica','infinito','desafío']){
     practica=modo==='práctica';campaign=practica||modo==='campaña';challenge=modo==='desafío';
     reset();wave=3;nextWave();show('play');intro=0;queue=[];foes=[];
     for(const k of ['tirador','pesado','demoledor'])enlist(k,true);
     for(let j=0;j<4;j++){
      fury=j===0?100:0;air=j===1?100:0;heat=j===2?1:0;recalentada=j===2;
      for(let i=0;i<18;i++){hp=100;tick(1/30)}
      for(const vista of [false,true]){fpv=vista;draw()}
      if(Instruccion.activa()||cine||panelAbierto()||$('#toast').offsetWidth)throw Error('Aviso en '+modo);
     }
    }
    return carteles;
   }finally{c.fillText=texto;campaign=true;challenge=false;inicio()}
  })()`),[]);
 },
 'en VR el tiro sale del control y pega donde se ve, también asomándose':async b=>{
  const r=await b.ev(`(async()=>{
   const cuadros=n=>new Promise(r=>{let i=0;const f=()=>++i>=n?r():requestAnimationFrame(f);requestAnimationFrame(f)});
   inicio();SFX.mute(true);const reducido=window.reducedMotion;window.reducedMotion=false;
   VR.entrar('prueba');await cuadros(3);VR.empezarYa();const o=[state,fpv];
   for(const [lean,lado] of[[0,0],[.25,0],[-.25,0],[0,1.2]]){
    VR.simular({fijo:true,lean,baja:0,fuego:false});
    intro=0;queue=[];foes=[];spawn=99;enlist('soldado');const f=foes[0];leave(f);Object.assign(f,{X:lean*3,Z:9,st:'open',tm:99,way:[],vis:1});
    await cuadros(20);const p=f.pose,X=worldX((p.nx+p.px)/2,f.Z)+lado,Y=worldY((p.ny+p.py)/2,f.Z);
    VR.apuntarA(X,Y,f.Z);await cuadros(2);fire=0;VR.simular({fuego:true});await cuadros(3);VR.simular({fuego:false});await cuadros(2);
    o.push(f.hp<f.max);
    if(!lado&&(!f.reaccion||!casings.some(q=>Number.isFinite(q.sala?.x)&&q.piso>q.y)))throw Error('Falta la reacción o la vaina en WebXR');
   }
   startReload();await cuadros(4);reload=.4*reload0;startReload();
   if(reload||ammo!==capacity())throw Error('Falló la recarga perfecta en WebXR');
   window.reducedMotion=reducido;
   VR.apuntarA();VR.simular({baja:.35});await cuadros(40);o.push(VR.estado().agachado,protegido());
   // el grip derecho agacha y se queda así hasta tocarlo otra vez
   VR.simular({baja:0});await cuadros(30);const toque=async()=>{VR.simular({derecho:true});await cuadros(2);VR.simular({derecho:false});await cuadros(40)};
   await toque();o.push(VR.estado().agacheBoton,VR.estado().bajada>.4,protegido());await toque();o.push(VR.estado().agacheBoton,protegido());
   // una granada que cae se agarra y se devuelve
   nades=[{foe:true,X0:0,Y0:1,Z0:10,gx:x,t:.6,T:1.75,rot:0,fuse:1.1,st:'land',trail:0,spin:0,hop:1}];
   VR.simular({agarra:true});await cuadros(4);o.push(VR.estado().enMano);VR.apuntarA(0,1,12);await cuadros(2);VR.simular({agarra:false});await cuadros(2);
   o.push(VR.estado().enMano,nades.filter(n=>!n.foe&&n.st==='fly').length);
   VR.simular({baja:0,fijo:false});VR.apuntarA();VR.salir();o.push(state,VR.estado().activo,!document.querySelector('#vrPrueba'),fpv);return o})()`);
  igual(r,['play',true,true,true,true,false,true,true,true,true,true,false,false,1,0,1,'ready',false,true,false]);
 },
 'cada nivel tiene su jefe: entrada con nombre, barra propia y remate':async b=>{
  const r=await b.ev(`(()=>{
   const o=[],limpiar=()=>{for(const f of foes)if(!f.dead&&!f.ficha&&!esJefe(f.kind))damage(f,999,true)};
   for(const [n,clave] of [[1,'dinamitero'],[2,'vigia'],[3,'blindado'],[4,'organo'],[5,'sombra'],[6,'helicoptero'],[7,'jefe']]){
    jugarNivel(n,3);intro=0;vistos.clear();
    for(let i=0;i<4200&&!cine;i++){hp=maxHp;tick(1/30);if(cine)break;limpiar();if(n===4)for(const b of Misiones.blancos())b.blanco(b.centro.x,b.centro.y)}
    if(!cine)throw Error('No se presentó el jefe del nivel '+n);
    const vio=cine.clave||cine.f.kind;for(let i=0;i<30;i++){tick(1/30);draw()}
    terminarCine();tick(1/30);hud();
    const barra=$('#boss'),nombre=$('#bossName').textContent,visible=!barra.hidden&&parseFloat($('#boss i').style.width)===100;
    for(let i=0;i<1500&&!Jefes.festeja;i++){
     hp=maxHp;const f=foes.find(f=>!f.dead&&(f.ficha===clave||f.kind===clave));
     if(f){f.escudo=0;damage(f,60,false)}
     else if(clave==='helicoptero')Helicoptero.danar(9);
     else for(const b of Misiones.blancos())for(let k=0;k<4;k++)b.blanco(b.centro.x,b.centro.y);
     tick(1/30);
    }
    draw();hud();
    o.push([vio===clave,nombre,visible,Jefes.festeja,Jefes.actual()?.clave!==clave]);
   }
   inicio();return o})()`);
  igual(r,['EL DINAMITERO','EL VIGÍA','EL YUNQUE','EL ÓRGANO','LA SOMBRA','EL CARANCHO','COMANDANTE'].map(n=>[true,n,true,true,true]));
 },
 'El Dinamitero: la mecha lo aturde y, si el tren se le escapa, va por Cabral':async b=>{
  const r=await b.ev(`(()=>{
   const o=[],limpiar=()=>{for(const f of foes)if(!f.dead&&!f.ficha)damage(f,999,true)};
   jugarNivel(1,3);intro=0;
   const jefe=()=>foes.find(f=>f.ficha==='dinamitero'),avanzar=(n,fin)=>{for(let i=0;i<n&&!fin?.();i++){if(cine)terminarCine();hp=maxHp;tick(1/30);limpiar();if(i%10===0)draw()}};
   avanzar(3000,jefe);const f=jefe();avanzar(900,()=>f.tarea?.fase==='arma'&&f.tarea.t>.6);draw();
   const c0=f.tarea.bomba,vida=f.hp;Misiones.blancos()[0].blanco(c0.x+c0.w/2,c0.y+c0.h/2);
   o.push(vida-f.hp>=13,f.tarea.aturdido>2,Misiones.jefe().abierto);
   avanzar(4000,()=>Ferrocarril.progreso()>=1&&!f.tarea);
   o.push(!!f.dead,f.tarea,Misiones.objetivo(1),Misiones.jefe()?.clave);
   damage(f,999,true);avanzar(800,()=>state!=='play'||Misiones.enCine());o.push(Misiones.enCine()||state!=='play');
   inicio();return o})()`);
  igual(r,[true,true,true,false,null,'VENCÉ AL DINAMITERO','dinamitero',true]);
 },
 'El Vigía cambia de táctica en cada fase y pide gente':async b=>{
  const r=await b.ev(`(()=>{
   jugarNivel(2,3);intro=0;const senuelos=[0,0,0,0],esperar=()=>{for(let i=0;i<300;i++){if(cine)terminarCine();hp=maxHp;tick(1/30);for(const f of foes)if(!f.dead)damage(f,999,true)}};
   const fases=[];
   for(let k=0;k<3;k++){
    let max=0;for(let i=0;i<260;i++){if(cine)terminarCine();hp=maxHp;tick(1/30);max=Math.max(max,KilometroCero.puestos.filter(p=>p.estado==='senuelo').length);for(const f of foes)if(!f.dead)damage(f,999,true)}
    fases.push(max);
    const antes=Misiones.jefe()?.vida;
    for(let i=0;i<900&&Misiones.jefe()&&Misiones.jefe().vida>[.65,.32,0][k];i++){hp=maxHp;tick(1/30);for(const b of Misiones.blancos())b.blanco(b.centro.x,b.centro.y)}
   }
   const f=[fases,KilometroCero.bajas,Jefes.festeja||Misiones.enCine()];inicio();return f})()`);
  assert.ok(r[0][0]<r[0][1]&&r[0][1]<=r[0][2],'señuelos por fase: '+r[0]);igual(r.slice(1),[1,true]);
 },
 'El Órgano: castigar los tubos traba la salva; si no, le pega al Congreso, y sin él no hay brecha':async b=>{
  const r=await b.ev(`(()=>{
   const o=[],limpiar=()=>{for(const f of foes)if(!f.dead)damage(f,999,true);for(const b of Misiones.blancos())if(!b.organo)b.blanco(b.centro.x,b.centro.y)};
   const avanzar=(n,fin)=>{for(let i=0;i<n&&!fin?.();i++){if(cine)terminarCine();hp=maxHp;tick(1/30);limpiar()}};
   jugarNivel(4,3);intro=0;avanzar(4000,()=>Organo.vivo);avanzar(400,()=>Organo.estado.st==='apunta');
   const tubo=()=>{const p=Organo.punto([600,112]);Organo.blancos()[0].blanco(p.x,p.y)};
   const sano=BajoCupula.integridad;for(let i=0;i<40&&Organo.estado.st==='apunta';i++)tubo();
   o.push(Organo.estado.st,Misiones.jefe().abierto,BajoCupula.integridad===sano);
   avanzar(900,()=>BajoCupula.integridad<=sano-16);o.push(BajoCupula.integridad===sano-16,Misiones.cumplida());
   for(let i=0;i<400&&Organo.vivo;i++)tubo();draw();
   o.push(!!Organo.restos,Jefes.festeja);avanzar(1500,()=>Misiones.cumplida());draw();o.push(Misiones.cumplida());
   inicio();return o})()`);
  igual(r,['trabado',true,true,true,false,true,true,true]);
 },
 'La Sombra: corta la línea, casi no se ve, un acierto la expone y al caer vuelve la reparación':async b=>{
  const r=await b.ev(`(()=>{
   const o=[],limpiar=()=>{for(const f of foes)if(!f.dead&&!f.ficha)damage(f,999,true)};
   const avanzar=(n,fin)=>{for(let i=0;i<n&&!fin?.();i++){if(cine)terminarCine();hp=maxHp;tick(1/30);limpiar();if(i%10===0)draw()}};
   jugarNivel(5,3);intro=0;avanzar(4000,()=>PasosPerdidos.sombra);const f=PasosPerdidos.sombra;
   avanzar(400,()=>f.tarea.fase==='acecha'&&f.vis<.2);o.push(f.vis<.2,PasosPerdidos.circuitos);
   avanzar(400,()=>f.tarea.fase==='apunta');damage(f,8,false,{X:f.X,Z:f.Z});avanzar(1);
   o.push(f.tarea.fase,Misiones.jefe().abierto);avanzar(12);o.push(f.vis>.9);
   avanzar(60);o.push(PasosPerdidos.circuitos);
   damage(f,999,true);avanzar(900,()=>PasosPerdidos.circuitos===3);o.push(PasosPerdidos.circuitos,Misiones.jefe());
   inicio();return o})()`);
  igual(r,[true,2,'expuesta',true,true,2,3,null]);
 },
 'el cartel de la oleada y los sellos de objetivo no frenan el combate':async b=>{
  const r=await b.ev(`(()=>{
   const o=[];jugarNivel(4,2);intro=0;tick(1/30);o.push(capituloT>3);
   const tiros=stat.shots;aim.x=800;aim.y=500;shoot();o.push(stat.shots>tiros);
   for(let i=0;i<120;i++){hp=maxHp;tick(1/30)}o.push(capituloT);
   const h=$('#hito');o.push(h.hidden);
   for(let i=0;i<9;i++)for(const b of Misiones.blancos())if(!b.asaltante&&Misiones.guardar().abatidos<1)b.blanco(b.centro.x,b.centro.y);
   o.push(h.hidden,h.textContent);for(let i=0;i<100;i++){hp=maxHp;tick(1/30);hud()}o.push(h.hidden);
   inicio();return o})()`);
  igual(r,[true,true,0,true,false,'✔OBSERVADORES 1 DE 4',true]);
 },
};

let fallas=0;
// node herramientas/probar.mjs [texto]: corre solo las pruebas cuyo nombre lo contiene, únicamente sobre el código.
// Con --solo=index o --solo=dist corre la suite completa sobre un único archivo, para lanzar las dos a la vez.
// Se puede sumar :1/2 y :2/2 para repartir la suite en partes simultáneas.
const [,solo,parte,partes]=process.argv[2]?.match(/^--solo=(index|dist)(?::(\d)\/(\d))?$/)||[];
const filtro=solo?undefined:process.argv[2],lista=Object.entries(pruebas);
const tanda=parte?lista.slice(Math.floor(lista.length*(parte-1)/partes),Math.floor(lista.length*parte/partes)):lista;
for(const archivo of filtro||solo==='index'?['index.html']:solo==='dist'?['dist/CABRAL.html']:['index.html','dist/CABRAL.html']){
 console.log('\n'+archivo);const b=await open(new URL('../'+archivo,import.meta.url).href,{w:1366,h:768});
 try{
  await b.listo();
  for(const[nombre,fn]of tanda){
   if(filtro&&!nombre.includes(filtro))continue;
   try{await fn(b);console.log('  ✓ '+nombre)}catch(e){fallas++;console.log('  ✗ '+nombre+'\n    '+e.message.split('\n').slice(0,12).join('\n    '))}
  }
  const errores=b.logs.filter(l=>/^(EXC|error)/.test(l));
  if(errores.length){fallas++;console.log('  ✗ errores en consola:\n    '+[...new Set(errores)].join('\n    '))}else console.log('  ✓ sin errores en consola');
 }catch(e){fallas++;console.log('  ✗ '+e.message)}finally{await b.close()}
}
console.log(fallas?`\n${fallas} falla(s)`:'\nTodo bien.');process.exitCode=fallas?1:0;
