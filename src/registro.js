'use strict';
/* Quién juega, qué puntaje hizo y el ranking. El servidor está en servidor/registro.js.
   Solo se conecta desde la web publicada: con doble clic o en localhost no manda nada.
   Si el servidor no responde, el juego sigue igual y el puntaje se manda la próxima vez. */
const Registro=(()=>{
 const publicada=location.protocol==='https:'&&!['localhost','127.0.0.1'].includes(location.hostname);
 let url=publicada?SERVICIOS.registro.replace(/\/+$/,''):'';
 const CLAVE='cabral-jugador',COLA='cabral-por-mandar',LARGO=16;
 const guardado=store.get(CLAVE)||{};
 const yo={id:typeof guardado.id==='string'?guardado.id:'',nombre:typeof guardado.nombre==='string'?guardado.nombre:'',omitido:!!guardado.omitido};
 const activo=()=>!!url,conNombre=()=>activo()&&!!yo.nombre;
 const recordar=()=>store.set(CLAVE,yo);
 const limpio=t=>t.normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trim();
 const texto=t=>t.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const num=n=>Number(n).toLocaleString('es-AR');

 // Va como texto simple para que el navegador no haga una consulta previa por cada envío.
 async function pedir(ruta,datos){
  const r=await fetch(url+'/'+ruta,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(datos),signal:AbortSignal.timeout(8000)});
  const j=await r.json();
  if(!j.ok)throw Object.assign(Error(j.error),{estado:r.status});
  return j;
 }
 const entrar=()=>{if(conNombre())pedir('entrada',{id:yo.id,nombre:yo.nombre}).catch(()=>{})};

 // ───────── partidas ─────────
 const cola=()=>{const c=store.get(COLA);return Array.isArray(c)?c:[]};
 let ultimo=null,mandado=-1,estado='';
 const foto=fin=>({partida:crypto.randomUUID(),modo:campaign?'campana':challenge?'desafio':'infinito',dificultad:challenge?'soldado':opciones.dificultad,
  puntos:points,oleada:waveNumber(),bajas:stat.kills,cabezas:stat.heads,punteria:stat.shots?Math.round(Math.min(1,stat.hits/stat.shots)*100):0,racha:bestCombo,fin,version:VERSION});
 const firmar=p=>({...p,id:yo.id,nombre:yo.nombre});
 const rechazada=e=>e.estado>=400&&e.estado<500&&e.estado!==429; // reintentar no la arregla
 const encolar=p=>store.set(COLA,[...cola().filter(q=>q.partida!==p.partida),p].slice(-10));
 const sacar=p=>store.set(COLA,cola().filter(q=>q.partida!==p.partida));
 async function mandar(p){
  p=p.id?p:firmar(p);encolar(p); // primero se guarda acá: si se corta la conexión no se pierde
  try{const r=await pedir('partida',p);sacar(p);return r}
  catch(e){if(rechazada(e))sacar(p);throw e}
 }
 async function vaciarCola(){
  if(!conNombre())return;
  for(const p of cola())try{await mandar(p)}catch(e){if(!rechazada(e))return}
 }
 function pintar(t){
  estado=t;const b=$('#puesto');b.textContent=t;b.hidden=!t||!['lost','win'].includes(state)||practica;
 }
 async function enviarUltimo(){
  const p=ultimo;if(!p)return;
  if(!conNombre()){pintar('PONÉ TU NOMBRE Y ENTRÁ AL RANKING');return}
  pintar('GUARDANDO TU PUNTAJE…');
  try{const {yo:r}=await mandar(p);if(p===ultimo)pintar(r?.puesto?'PUESTO '+num(r.puesto)+' · VER RANKING':'VER RANKING')}
  catch(e){if(p===ultimo)pintar(rechazada(e)?'VER RANKING':'SIN CONEXIÓN · SE GUARDA LA PRÓXIMA VEZ')}
 }
 function fin(s){
  Visitas.evento('partida_terminada',{resultado:s==='win'?'gano':'perdio'});
  if(!activo()||practica||points<=0){ultimo=null;pintar('');return}
  ultimo=foto(s==='win'?'gano':'perdio');mandado=points;enviarUltimo();
 }
 // Se fue en medio de una partida: también cuenta. El aviso sale aunque la pestaña se esté cerrando.
 function dejo(cerrando){
  if(!conNombre()||practica||points<=0||points===mandado||!['play','pause','prize','perk','parte'].includes(state))return;
  mandado=points;const p=firmar(foto('dejo'));
  if(cerrando){encolar(p);navigator.sendBeacon(url+'/partida',JSON.stringify(p))}else mandar(p).catch(()=>{});
 }
 window.addEventListener('pagehide',()=>dejo(true));

 // ───────── nombre ─────────
 let despues=null,alJugar=false;
 const htmlNombre=()=>'<form id="formNombre"><p>Aparece en el ranking con tus puntajes. Puede ser un apodo.</p>'
  +'<input id="nombre" type="text" maxlength="'+LARGO+'" autocomplete="nickname" spellcheck="false" aria-label="Tu nombre" aria-describedby="nombreAviso" value="'+texto(yo.nombre)+'">'
  +'<p id="nombreAviso" role="alert"></p><button class="fuerte" type="submit">'+(alJugar?'JUGAR':'GUARDAR')+'</button>'
  +(alJugar?'<button id="sinNombre" type="button">JUGAR SIN NOMBRE</button>':yo.nombre?'<button id="otraPersona" type="button">SOY OTRA PERSONA</button>':'')
  +'<small>Guardamos el nombre, tus partidas y cuándo entraste. Lo podés borrar desde el ranking.</small></form>';
 function conectarNombre(){
  let otra=false; // juega alguien más en la misma computadora: empieza de cero, sin tocar los puntajes del anterior
  const campo=$('#nombre'),seguir=()=>{const f=despues;despues=null;cerrarPanel();f?.()};
  $('#formNombre').onsubmit=e=>{
   e.preventDefault();const n=limpio(campo.value);
   if([...n].length<2){$('#nombreAviso').textContent='Escribí al menos dos letras o números.';campo.focus();return}
   const boton=e.target.querySelector('.fuerte'),nuevo=otra||!yo.id,id=nuevo?crypto.randomUUID():yo.id;
   const listo=()=>{Object.assign(yo,{id,nombre:n,omitido:false});recordar();if($('#formNombre'))seguir()};
   boton.disabled=true;
   // Si el servidor no contesta se juega igual; solo frena un nombre que no acepta.
   pedir('entrada',{id,nombre:n,cambio:!nuevo}).then(listo,err=>{
    if(err.estado!==400)return listo();
    if(!$('#formNombre'))return;
    boton.disabled=false;$('#nombreAviso').textContent=err.message+'.';campo.focus();
   });
  };
  if($('#sinNombre'))$('#sinNombre').onclick=()=>{yo.omitido=true;recordar();seguir()};
  if($('#otraPersona'))$('#otraPersona').onclick=e=>{otra=true;e.currentTarget.remove();campo.value='';campo.focus()};
  campo.focus();campo.select();
 }
 const pedirNombre=(f,jugar=false)=>{despues=f;alJugar=jugar;abrirPanel('nombre')};
 // La primera vez, antes de jugar. Devuelve true si hay que esperar la respuesta.
 function antesDeJugar(f){
  if(!activo()||yo.nombre||yo.omitido)return false;
  pedirNombre(f,true);return true;
 }

 // ───────── ranking ─────────
 const NOMBRE_MODO={campana:'CAMPAÑA',infinito:'INFINITO',desafio:'DESAFÍO'};
 let ver=null;
 const htmlRanking=()=>'<div id="filtros"></div><div id="tabla" aria-live="polite"></div>'
  +'<div id="miCuenta">'+(yo.nombre?'<button id="cambiarNombre" type="button">JUGÁS COMO '+texto(yo.nombre.toUpperCase())+' · CAMBIAR</button><button id="olvidar" type="button">BORRAR MIS DATOS</button>'
   :'<button id="cambiarNombre" type="button">PONER MI NOMBRE</button>')+'</div>';
 function conectarRanking(){
  ver={modo:campaign?'campana':challenge?'desafio':'infinito',dificultad:opciones.dificultad};
  $('#cambiarNombre').onclick=()=>pedirNombre(()=>{if(['lost','win'].includes(state)&&ultimo)enviarUltimo();abrirPanel('ranking')});
  if($('#olvidar'))$('#olvidar').onclick=e=>confirmar(e.currentTarget,async()=>{
   try{await pedir('olvidar',{id:yo.id})}catch{$('#olvidar').textContent='NO SE PUDO · PROBÁ DE NUEVO';return}
   Object.assign(yo,{id:'',nombre:'',omitido:true});recordar();store.del(COLA);ultimo=null;pintar('');if(ver)abrirPanel('ranking');
  });
  pintarRanking();
 }
 async function pintarRanking(){
  const grupo=(k,lista)=>'<div role="group" aria-label="'+(k==='modo'?'Modo':'Dificultad')+'">'+lista.map(([id,n])=>'<button type="button" data-'+k+'="'+id+'" aria-pressed="'+(ver[k]===id)+'">'+n+'</button>').join('')+'</div>';
  $('#filtros').innerHTML=grupo('modo',Object.entries(NOMBRE_MODO))+(ver.modo==='desafio'?'':grupo('dificultad',Object.entries(DIFICULTAD).map(([k,d])=>[k,d.name])));
  for(const b of document.querySelectorAll('#filtros button'))b.onclick=()=>{
   const k=b.dataset.modo?'modo':'dificultad',v=b.dataset[k];ver={...ver,[k]:v};pintarRanking();$('#filtros [data-'+k+'="'+v+'"]').focus();
  };
  const este=ver,t=$('#tabla');t.innerHTML='<p>Buscando los puntajes…</p>';
  let html;
  try{
   const r=await pedir('ranking',{...este,...(yo.id?{id:yo.id}:{})});
   const fila=(p,n,pts,o,mia)=>'<tr'+(mia?' class="yo"':'')+'><td>'+p+'</td><th scope="row">'+texto(n)+'</th><td>'+num(pts)+'</td><td>'+num(o)+'</td></tr>';
   html=!r.mejores.length?'<p>Todavía no hay puntajes acá. El primer puesto está libre.</p>':'<table><thead><tr><th scope="col">PUESTO</th><th scope="col">NOMBRE</th><th scope="col">PUNTOS</th><th scope="col">OLEADA</th></tr></thead><tbody>'
    +r.mejores.map((m,i)=>fila(i+1,m.nombre,m.puntos,m.oleada,m.yo)).join('')
    +(r.yo&&!r.mejores.some(m=>m.yo)?fila(r.yo.puesto??'+1000',yo.nombre,r.yo.puntos,r.yo.oleada,true):'')+'</tbody></table>';
  }catch{html='<p>No se pudo cargar el ranking. Revisá la conexión y probá de nuevo.</p>'}
  if(ver===este&&t.isConnected)t.innerHTML=html;
 }
 $('#puesto').onclick=()=>{
  if(!conNombre())return pedirNombre(()=>{enviarUltimo()});
  abrirPanel('ranking');
 };
 $('#ranking').onclick=()=>abrirPanel('ranking');
 function conectar(u){ // también la usan las pruebas, con un servidor propio
  url=u;$('#ranking').hidden=!activo();entrar();vaciarCola();
 }
 conectar(url);
 return{fin,dejo,antesDeJugar,conectar,htmlNombre,conectarNombre,htmlRanking,conectarRanking,cerrado(){ver=null;despues=null},get jugador(){return{...yo}},get pendientes(){return cola().length},get estado(){return estado}};
})();
