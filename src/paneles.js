'use strict';
/* Paneles de opciones y medallas, más los botones de los menús. */
const panelAbierto=()=>!$('#panel').hidden;
let volverA=null;
function abrirPanel(tipo){
 volverA=document.activeElement;
 const [titulo,html]={medallas:['MEDALLAS',htmlMedallas],opciones:['OPCIONES',htmlOpciones],niveles:['ENTRENAMIENTO',htmlNiveles],nombre:['¿QUIÉN JUEGA?',Registro.htmlNombre],ranking:['RANKING',Registro.htmlRanking]}[tipo];
 $('#panelTitulo').textContent=titulo;$('#panelCuerpo').innerHTML=html();
 $('#panel').className=tipo;$('#panel').hidden=false;
 if(tipo==='opciones')conectarOpciones();
 if(tipo==='niveles'){
  const guia=$('#guia'),boton=$('[aria-controls="guia"]');
  boton.onclick=()=>{guia.hidden=!guia.hidden;boton.setAttribute('aria-expanded',String(!guia.hidden))};
  for(const b of document.querySelectorAll('#panelCuerpo [data-n],#panelCuerpo [data-instruccion]'))b.onclick=()=>{
   cerrarPanel();
   if(b.dataset.instruccion){jugarNivel(1);Instruccion.empezar()}else jugarNivel(+b.dataset.n,+b.dataset.o);
  };
 }
 $('#panelCerrar').focus();
 if(tipo==='nombre')Registro.conectarNombre();
 if(tipo==='ranking')Registro.conectarRanking();
}
function cerrarPanel(){$('#panel').hidden=true;$('#panelCuerpo').replaceChildren();Registro.cerrado();if(volverA?.isConnected)volverA.focus()}
const htmlMedallas=()=>'<ul>'+MEDALLAS.map(([id,n,d])=>'<li class="'+(ganadas.has(id)?'si':'')+'"><i aria-hidden="true">'+(ganadas.has(id)?'★':'')+'</i><div><b>'+n+'</b><small>'+d+(ganadas.has(id)?'':' <span class="oculto">Sin ganar.</span>')+'</small></div></li>').join('')+'</ul>';
const htmlNiveles=()=>'<p>Elegí una oleada para practicar con el arma del nivel, sin mejoras. Tu partida, récords y medallas quedan intactos.</p>'
 +'<div class="nivel"><span>INSTRUCCIÓN<small>Lo básico, paso a paso</small></span><button type="button" aria-controls="guia" aria-expanded="false">GUÍA DE COMBATE</button><button type="button" data-instruccion="1" aria-label="Instrucción básica en Constitución">EMPEZAR</button></div>'
 +'<dl id="guia" hidden>'+[
  ['Tirador','Cubrite antes de que su línea verde se vuelva blanca.'],
  ['Pesado','Apuntá a la cabeza para evitar el blindaje.'],
  ['Demoledor','Frená la carga o cambiá de tramo antes del pulso.'],
  ['Calor','Tirá en ráfagas cortas. Recargar enfría el arma más rápido.'],
  ['Furia','Con la barra llena, activala para tener balas infinitas y daño doble.'],
  ['Apoyo aéreo','Cuando esté listo, apuntá al objetivo y pedí el bombardeo.']
 ].map(([titulo,dato])=>'<dt>'+titulo+'</dt><dd>'+dato+'</dd>').join('')+'</dl>'
 +routeIds.map((id,i)=>'<div class="nivel"><span>'+ROMANOS[i]+' · '+SCENES[id].name+'<small>'+weapon(i+1).name+(OLEADAS_MISION[id]?' · '+PARTES[i][0].toUpperCase():'')+'</small></span>'
 +Array.from({length:roundsPerStage},(_,o)=>{const m=OLEADAS_MISION[id]?.[o],nombre='Nivel '+(i+1)+', oleada '+(o+1)+(m?': '+m:'');
  return '<button type="button" data-n="'+(i+1)+'" data-o="'+(o+1)+'" aria-label="'+nombre+'"'+(m?' title="'+m+'"':'')+'>OLEADA '+(o+1)+'</button>'}).join('')+'</div>').join('');
const DESLIZABLES=[['general','Volumen general'],['efectos','Efectos'],['musica','Música']];
const LLAVES=[
 ['escenarios25','Escenarios en 2.5D','Sombras, reflejos y profundidad. Mantené B en el teclado para ver la escena clásica.'],
 ['marcha','Marcha de San Lorenzo','Activa la banda sonora de CABRAL, incluidos los temas opcionales.'],
 ['combate','Música durante el combate','Crece con la pelea, los objetivos y cada jefe.'],
 ['musicaJefe','Música del comandante','Tema exclusivo durante el combate contra el Comandante.'],
 ['movimiento','Movimiento reducido','Menos sacudida, destellos y giros de cámara.'],
 ['sangre','Sangre','Salpicaduras, charcos y manchas.'],
 ['asistencia','Ayuda de puntería','Solo con mando o pantalla táctil.'],
 ['controles','Barra de controles','Se desvanece al jugar. Mové la mira al borde inferior o pausá para verla.']
];
const htmlOpciones=()=>DESLIZABLES.map(([k,n])=>'<label class="barra"><span>'+n+'</span><input type="range" min="0" max="100" step="5" data-k="'+k+'" value="'+opciones[k]+'"><output>'+opciones[k]+'</output></label>').join('')
 +LLAVES.map(([k,n,d])=>'<button type="button" role="switch" data-k="'+k+'" aria-checked="'+opciones[k]+'"><span>'+n+'<small>'+d+'</small></span><i></i></button>').join('');
function conectarOpciones(){
 for(const r of document.querySelectorAll('#panelCuerpo input'))r.oninput=()=>{opciones[r.dataset.k]=+r.value;r.nextElementSibling.textContent=r.value;aplicarOpciones();if(r.dataset.k!=='musica')SFX.pickup()};
 for(const b of document.querySelectorAll('#panelCuerpo [role=switch]'))b.onclick=()=>{
  const k=b.dataset.k;opciones[k]=!opciones[k];b.setAttribute('aria-checked',opciones[k]);
  aplicarOpciones();if(k==='marcha')musicStatus();if(k==='combate'||k==='musicaJefe')musica();
 };
}
// Lo que hace perder algo pide un segundo toque en el mismo botón.
function confirmar(b,fn){
 if(b.dataset.seguro){delete b.dataset.seguro;b.textContent=b.dataset.texto;fn();return}
 b.dataset.texto=b.textContent;b.dataset.seguro=1;b.textContent='¿SEGURO? TOCÁ OTRA VEZ';
 setTimeout(()=>{if(b.dataset.seguro){delete b.dataset.seguro;b.textContent=b.dataset.texto}},2600);
}
$('#panelCerrar').onclick=cerrarPanel;
$('#panel').onclick=e=>{if(e.target===$('#panel'))cerrarPanel()};
$('#panel').onkeydown=e=>{ // el foco no se escapa del panel
 if(e.key!=='Tab')return;const f=[...$('#panel').querySelectorAll('button,input')],i=f.indexOf(document.activeElement);
 e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus();
};
for(const id of['#opciones','#opcionesPausa'])$(id).onclick=()=>abrirPanel('opciones');
$('#medallas').onclick=()=>abrirPanel('medallas');
$('#niveles').onclick=()=>abrirPanel('niveles');
$('#inicio').onclick=inicio;
$('#nueva').onclick=e=>confirmar(e.currentTarget,()=>{borrarPartida();inicio()});
$('#homeButton').onclick=e=>confirmar(e.currentTarget,inicio);
// Con una campaña en curso la dificultad queda fija. Recién después de perder más de tres veces en el mismo nivel
// se ofrece bajarla, de a un paso y confirmando. No se puede subir: así los récords valen lo que dicen.
const campanaEnCurso=()=>campaign&&!practica&&['ready','lost'].includes(state)?partida():null;
const menorDificultad=p=>{const ids=Object.keys(DIFICULTAD);return p&&trabado(p)?ids[ids.indexOf(p.dificultad)-1]:undefined};
function pintarDificultad(){
 const b=$('#dificultad'),nota=$('#dificultadTexto'),enCurso=campanaEnCurso(),menor=menorDificultad(enCurso),d=enCurso?.dificultad||opciones.dificultad;
 b.hidden=challenge||state!=='ready'&&!(state==='lost'&&menor);b.disabled=!!enCurso&&!menor;delete b.dataset.seguro;
 b.textContent=menor?'BAJAR LA DIFICULTAD A '+DIFICULTAD[menor].name:'DIFICULTAD  ·  '+DIFICULTAD[d].name;
 nota.textContent=menor?'Te sacan menos vida y los enemigos son más flojos.':DIFICULTAD[d].texto;
 nota.hidden=b.hidden||!!enCurso&&state==='ready';
}
$('#dificultad').onclick=e=>{
 const enCurso=campanaEnCurso(),menor=menorDificultad(enCurso);
 if(enCurso){
  if(menor)confirmar(e.currentTarget,()=>{
   derrotas={nivel:0,n:0};store.set(PARTIDA,{...store.get(PARTIDA),dificultad:menor,derrotas});
   opciones.dificultad=menor;aplicarOpciones();pintarDificultad();
  });
  return;
 }
 const ids=Object.keys(DIFICULTAD);opciones.dificultad=ids[(ids.indexOf(opciones.dificultad)+1)%ids.length];
 aplicarOpciones();show('ready');
};
$('#version').textContent='v'+VERSION;$('#epilogo').textContent=EPILOGO;
aplicarOpciones();label();pintarSonido();
