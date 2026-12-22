'use strict';
/* Misiones especiales de la 2.0. Cada escenario puede registrar una definición con sus
   propias reglas para las tres oleadas. Los niveles sin misión siguen con el despeje clásico.

   Una definición puede implementar, todas opcionales:
    nivel()            el escenario se acaba de armar (comienzo de nivel o reintento)
    oleada(n)          empieza la oleada n
    paso(dt)           simulación, solo durante el combate
    objetivo(quedan)   texto del HUD bajo el número de oleada
    progreso()         0..1 para la barra compacta, o null
    cumplida()         la oleada ya puede cerrarse (por defecto, al despejar)
    cierre(n)          la oleada n terminó con victoria
    perdida()          texto de derrota propio de la misión (por ejemplo, el tren destruido), o null
    resistencia()      0..1 de lo que hay que proteger, para su barra, o null
    protege            nombre de esa barra (por defecto, TREN)
    fondo() piso()     capas gráficas, en la vista 2.5D y en la clásica
    objetos()          [[Z,dibujar,dato]] que se ordenan por distancia con coberturas y enemigos
    jefe()             jefe de misión en pie: {clave de FICHAS, vida 0..1, cortes, abierto}, o null
    guardar() restaurar(datos)   estado para los puntos de control */
const Misiones=(()=>{
 const definiciones={};
 let actual=null,radio=[],enAire=null;
 const registrar=(id,def)=>{definiciones[id]=def};
 // Entrenamiento también juega la misión. La instrucción guiada y los modos
 // de supervivencia conservan sus reglas.
 const activa=()=>!!actual&&!Instruccion.activa();
 const llamar=(fn,...a)=>activa()?actual[fn]?.(...a):undefined;
 function nivel(){
  actual=campaign&&!challenge?definiciones[sc.id]||null:null;motivoDerrota=null;if(escena&&!cine)delete document.body.dataset.cine;escena=null;
  callar();hitoT=0;$('#hito').hidden=true;
  if(actual)actual.nivel?.();
 }
 // Lo que no llegó a salir al aire pertenece a la oleada anterior y se descarta.
 const oleada=n=>{radio=[];hitoT=0;$('#hito').hidden=true;motivoDerrota=null;llamar('oleada',n)};
 function paso(dt,real=dt){
  if(!activa())return;
  actual.paso?.(dt);
  if(hitoT>0&&(hitoT-=real)<=0)$('#hito').hidden=true;
  if(enAire&&(enAire.t-=real)<=0)enAire=null;
  if(!enAire&&radio.length&&!cine){enAire=radio.shift();SFX.radio()}
 }
 // Comunicaciones breves. Nunca detienen el combate ni tapan la mira.
 // urgente: descarta lo que todavía no salió, para que la radio no llegue tarde a lo que pasa.
// ahora: corta lo que esté en el aire sin esperar, para los hitos que cierran la oleada.
 function hablar(texto,quien='CENTRAL',urgente=false,ahora=false){
  if(!activa())return;
  const t=clamp(1.6+texto.length*.055,3,5.2);
  // Lo urgente corta el mensaje en el aire si ya se alcanzó a leer el comienzo.
  if(urgente||ahora){radio=[];if(enAire&&(ahora||enAire.total-enAire.t>1.4))enAire.t=Math.min(enAire.t,.35)}
  radio.push({texto,quien,t,total:t});
 }
 function callar(){radio=[];enAire=null}
 const objetivo=quedan=>llamar('objetivo',quedan)??null;
 const progreso=()=>llamar('progreso')??null;
 const cumplida=()=>!activa()||actual.cumplida?.()!==false;
 let motivoDerrota=null;
 const perdida=()=>{const m=llamar('perdida')||null;if(m)motivoDerrota=m;return m};
 const motivo=()=>state==='lost'||state==='play'?motivoDerrota:null;
 const resistencia=()=>llamar('resistencia')??null;
 const protege=()=>activa()&&actual.protege||'TREN';
 // Cinemáticas de misión: congelan la simulación desde el primer cuadro y se saltean con Enter,
 // Espacio, clic o el mando. {T, dibujar(t), fin()}.
 let escena=null;
 const enCine=()=>!!escena;
 function iniciarCine(e){escena={t:0,...e};callar();document.body.dataset.cine='1'}
 function pasoCine(dt){if(!escena)return;escena.t+=dt;escena.paso?.(escena.t,dt);if(escena.t>=escena.T)saltarCine(true)}
 function saltarCine(fin){if(!escena||!fin&&escena.t<.4)return;const e=escena;escena=null;if(!cine)delete document.body.dataset.cine;e.fin?.()}
 const dibujarCine=()=>escena?.dibujar(escena.t);
 // Marco compartido de las viñetas de campaña. La ilustración se recorta a 770 × 600.
 function placa(t,filas,titulo,capitulo,resultado,dialogo,ilustrar){
  const quieto=window.reducedMotion;
  c.save();c.fillStyle='#030711da';c.fillRect(0,0,1600,900);
  c.translate(174,153);c.rotate(-.012);
  c.fillStyle='#bc301e';c.fillRect(10,12,1262,616);
  c.fillStyle='#fff0ce';c.fillRect(-8,-8,1262,616);
  c.fillStyle='#091422';c.fillRect(0,0,1246,600);
  c.save();c.beginPath();c.rect(0,0,770,600);c.clip();
  ilustrar(t,quieto);
  c.fillStyle='#ffdf9f';c.fillRect(26,490,718,84);
  c.fillStyle='#0c1825';c.font='italic bold 23px Georgia,serif';c.textAlign='left';
  c.fillText(dialogo[0],48,524,670);
  c.fillText(dialogo[1],48,554,670);
  c.restore();
  c.textAlign='left';c.fillStyle='#ffcc56';c.fillRect(22,-36,652,82);
  c.fillStyle='#091422';c.font='italic 52px Impact,sans-serif';c.fillText(titulo,50,22,596);
  c.fillStyle='#a3dbf8';c.font='bold 20px Consolas,monospace';c.fillText(capitulo,810,56,396);
  c.fillStyle='#ffcd55';c.font='italic 48px Impact,sans-serif';c.fillText(resultado,807,116,396);
  filas.forEach(([l,v],i)=>{
   c.globalAlpha=quieto?1:smooth((t-.35-i*.18)/.24);
   c.fillStyle='#b6d4e8';c.font='bold 17px Consolas,monospace';c.fillText(l,812,167+i*76,392);
   c.fillStyle=i===4?'#ffce55':'#fff1d3';c.font='italic 34px Impact,sans-serif';c.fillText(String(v),811,203+i*76,394);
  });
  c.globalAlpha=1;c.fillStyle='#afc4d1';c.font='bold 16px Consolas,monospace';
  c.fillText('▶ '+boton('saltear')+' · CONTINUAR',811,568,394);c.restore();
 }

 // Blancos propios de la misión para el disparo: [{Z,blanco(px,py)→true si lo alcanzó}].
 const blancos=()=>llamar('blancos')||[];
 // Enemigos con una tarea de la misión: la definición decide cómo se mueven y disparan.
 const pensar=(f,dt)=>actual?.pensar?.(f,dt)??{H:.86,L:0,gun:.35};
 const jefe=()=>llamar('jefe')||null;
 // Hito cumplido: un sello verde bajo el objetivo, sin frenar nada.
 function hito(texto){
  if(!activa()||muerte)return;
  const el=$('#hito');el.querySelector('span').textContent=texto;el.hidden=false;hitoT=2.6;
  el.classList.remove('entra');void el.offsetWidth;el.classList.add('entra');SFX.hito();
 }
 let hitoT=0;
 const cierre=n=>llamar('cierre',n);
 const fondo=()=>llamar('fondo');
 const piso=()=>llamar('piso');
 const objetos=()=>llamar('objetos')||[];
 const iluminacion=()=>llamar('iluminacion');
 const frente=()=>llamar('frente');
 const aviso=()=>llamar('aviso');
 const onda=(X,Y,Z,r)=>llamar('onda',X,Y,Z,r);
 const guardar=()=>activa()?actual.guardar?.()??null:null;
 const restaurar=datos=>{if(datos)llamar('restaurar',datos)};
 function hud(){
  const p=progreso(),barra=$('#progresoMision');
  if(barra.hidden!==(p===null))barra.hidden=p===null;
  if(p!==null){const w=(clamp(p,0,1)*100).toFixed(1)+'%';if(barra.firstChild.style.width!==w)barra.firstChild.style.width=w}
  const r=resistencia(),vida=$('#resistenciaMision');
  if(vida.hidden!==(r===null))vida.hidden=r===null;
  if(r!==null){
   const cartel=vida.querySelector('small');if(cartel.textContent!==protege())cartel.textContent=protege();
   const w=(clamp(r,0,1)*100).toFixed(1)+'%',i=vida.querySelector('i');if(i.style.width!==w)i.style.width=w;
   vida.classList.toggle('critica',r<.35);
  }
  const el=$('#radioMision'),en=activa()&&state==='play'&&!muerte&&!cine&&!escena&&enAire;
  const voz=enAire?.quien||'',cambia=el.dataset.voz!==voz;
  if(cambia)el.dataset.voz=voz;
  if(!en){if(!el.hidden)el.hidden=true;return}
  if(el.hidden||cambia||el.dataset.t!==enAire.texto){
   el.dataset.t=enAire.texto;el.querySelector('small').textContent='RADIO · '+enAire.quien;
   el.querySelector('span').textContent=enAire.texto;
   Personajes.radio(el,enAire.quien);el.hidden=false;
   el.classList.remove('entra');void el.offsetWidth;el.classList.add('entra');
  }
  el.classList.toggle('sale',enAire.t<.35);
 }
 return {registrar,placa,activa,nivel,oleada,paso,onda,iluminacion,frente,aviso,hablar,callar,objetivo,progreso,cumplida,pensar,cierre,perdida,motivo,resistencia,protege,jefe,hito,blancos,cine:iniciarCine,enCine,pasoCine,saltarCine,dibujarCine,fondo,piso,objetos,guardar,restaurar,hud,
  get radio(){return enAire?.texto||''},get id(){return activa()?sc.id:null}};
})();
