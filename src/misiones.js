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
 const oleada=n=>{enfasis=soloT=0;solos=avisado=false;presenta=7;radio=[];hitoT=0;$('#hito').hidden=true;motivoDerrota=null;llamar('oleada',n)};
 function paso(dt,real=dt){
  if(!activa())return;
  actual.paso?.(dt);pasoMarcas(dt);
  if(hitoT>0&&(hitoT-=real)<=0)$('#hito').hidden=true;
  if(enAire&&(enAire.t-=real)<=0){enAire=null;if(!radio.length)SFX.radioFin()}
  if(!enAire&&radio.length&&!cine){enAire=radio.shift();const p=Personajes.quien(enAire.quien);SFX.radioVoz(p?.tono,p?.legion)}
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
 function saltarCine(fin,minimo=.4){
  if(!escena||!fin&&escena.t<Math.max(minimo,escena.minimo||0))return;
  const e=escena;escena=null;if(!cine)delete document.body.dataset.cine;
  if(!e.festejo&&!e.sigue)fondoPlaca=mk(120,68,g=>{g.imageSmoothingQuality='high';g.drawImage(canvas,0,0,120,68)}); // chica: al ampliarla queda desenfocada
  e.fin?.();
 }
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
 /* Rivales que se confunden con el decorado, como los de las ventanas. marcas() → {nombre, frase, otros, siempre, lista:[{x,y,vida}]}.
    Con siempre, llevan una flecha chica mientras hay pelea. Cuando son lo único que falta, una mira grande y el nombre. */
 let enfasis=0,soloT=0,solos=false,avisado=false,presenta=0;
 function pasoMarcas(dt){
  const m=llamar('marcas');
  if(!m){solos=false;enfasis=0;return}
  if(intro<=0)presenta-=dt;
  const quedan=m.otros||queue.length&&!esJefe(queue[0])||foes.some(f=>!f.dead);
  soloT=quedan?0:soloT+dt;solos=soloT>.6;
  enfasis=damp(enfasis,solos||m.siempre&&presenta>0?1:0,5,dt);
  if(solos&&!avisado){avisado=true;hablar(m.frase,'ACOSTA',true)}
 }
 function dibujarMarcas(){
  const m=state==='play'&&!muerte&&!cine&&!escena&&!transition&&llamar('marcas');if(!m)return;
  const quieto=window.reducedMotion,u=enfasis,late=quieto?.5:.5+.5*Math.sin(time*5);
  c.save();c.lineCap='round';c.lineJoin='round';
  for(const o of m.lista){
   if(o.x<24||o.x>1576){ // en primera persona puede quedar fuera de cuadro
    if(u<.5)continue;
    const d=o.x<800?-1:1,x=d<0?34:1566;c.globalAlpha=.6+.4*late;c.fillStyle='#ffca38';c.strokeStyle='#140d0b';c.lineWidth=3;
    c.beginPath();c.moveTo(x+d*16,o.y);c.lineTo(x-d*8,o.y-17);c.lineTo(x-d*8,o.y+17);c.closePath();c.fill();c.stroke();c.globalAlpha=1;continue;
   }
   if(!m.siempre&&u<.05)continue;
   // Dos ventanas pegadas: las miras se achican y comparten el cartel.
   const cerca=m.lista.filter(q=>q!==o&&Math.abs(q.y-o.y)<44&&Math.abs(q.x-o.x)<100);
   const r=Math.min(19+17*u+4*late*u,...cerca.map(q=>Math.max(17,Math.abs(q.x-o.x)/2-3)));
   if(u>.05){
    c.globalAlpha=u;
    for(const [ancho,color] of [[7,'#140d0bd0'],[3.4,'#ffca38']]){
     c.lineWidth=ancho;c.strokeStyle=color;c.beginPath();
     for(const sx of [-1,1])for(const sy of [-1,1]){c.moveTo(o.x+sx*r,o.y+sy*(r-13));c.lineTo(o.x+sx*r,o.y+sy*r);c.lineTo(o.x+sx*(r-13),o.y+sy*r)}
     c.stroke();
    }
   }
   const g=8+6*u,y=o.y-r-8-(quieto?0:late*8*u);
   c.globalAlpha=m.siempre?.85+.15*u:u;c.fillStyle='#ffca38';c.strokeStyle='#140d0b';c.lineWidth=2.5;
   c.beginPath();c.moveTo(o.x-g,y-g);c.lineTo(o.x+g,y-g);c.lineTo(o.x,y+2);c.closePath();c.fill();c.stroke();
   if(u>.05&&!cerca.some(q=>m.lista.indexOf(q)<m.lista.indexOf(o))){
    c.globalAlpha=u;c.font='bold 17px Consolas,monospace';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#0b0f17e6';
    c.strokeText(m.nombre,o.x,o.y+r+22);c.fillStyle='#ffe08a';c.fillText(m.nombre,o.x,o.y+r+22);
   }
   c.globalAlpha=1;
   if(o.vida<1){c.fillStyle='#000c';c.fillRect(o.x-21,o.y+r+(u>.5?29:6),42,7);c.fillStyle='#ff5447';c.fillRect(o.x-20,o.y+r+(u>.5?30:7),40*Math.max(0,o.vida),5)}
  }
  c.restore();
 }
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
 return {get solos(){return solos},dibujarMarcas,registrar,placa,activa,nivel,oleada,paso,onda,iluminacion,frente,aviso,hablar,callar,objetivo,progreso,cumplida,pensar,cierre,perdida,motivo,resistencia,protege,jefe,hito,blancos,cine:iniciarCine,enCine,pasoCine,saltarCine,dibujarCine,fondo,piso,objetos,guardar,restaurar,hud,
  get radio(){return enAire?.texto||''},get id(){return activa()?sc.id:null}};
})();
