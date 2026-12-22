'use strict';
// Letras dibujadas a mano sobre una grilla de 100 unidades.
const logoCABRAL=`<svg viewBox="0 0 522 140" role="img" aria-label="CABRAL">
 <defs>
  <path id="letraA" fill-rule="evenodd" d="M0 100 20 0H62L81 100H52L50 82H31L29 100ZM34 63H47L41 20Z"/>
  <g id="letras" fill-rule="evenodd">
   <path d="M76 0H17L0 15V86L15 100H61L76 86V59H46V76H30V23H46V41H76Z"/>
   <use href="#letraA" x="78"/>
   <path d="M165 0H226L240 12V39L228 49L241 59V87L227 100H165ZM194 21V41H210V21ZM194 59V79H211V59Z"/>
   <path d="M248 100V0H310L324 13V47L310 58L328 100H296L282 64H277V100ZM277 21V44H294V21Z"/>
   <use href="#letraA" x="329"/>
   <path d="M416 0H446V76H483V100H416Z"/>
  </g>
  <linearGradient id="papel" x2="0" y2="1"><stop stop-color="#fff6d4"/><stop offset=".58" stop-color="#ffe6ad"/><stop offset="1" stop-color="#ffbd59"/></linearGradient>
  <filter id="tinta" x="0%" y="0%" width="100%" height="100%"><feTurbulence baseFrequency=".48" numOctaves="3" seed="73"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="2.2" intercept="-.87"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in"/></filter>
 </defs>
 <g transform="translate(29 5) skewX(-12) rotate(-2 245 52)" stroke-linejoin="round">
  <use href="#letras" transform="translate(4 13)" stroke="#070e18" stroke-width="9" fill="#07172b"/>
  <use href="#letras" transform="translate(3 10)" stroke="#e34924" stroke-width="4" fill="#b62c19"/>
  <use href="#letras" fill="url(#papel)" stroke="#07101c" stroke-width="4" paint-order="stroke"/>
  <use href="#letras" filter="url(#tinta)" opacity=".49"/>
  <path d="M1 126L484 118 462 127 131 132Z" fill="#6fb6ce" stroke="none"/>
 </g></svg>`;
$('#mast').innerHTML=logoCABRAL;
$('#brand').innerHTML='<svg viewBox="0 0 522 140" aria-label="CABRAL"><use href="#letras" transform="translate(28 6) skewX(-10)" stroke="#b13117" stroke-width="9" paint-order="stroke" fill="#ffe7b4"/></svg>';
$('#cover').src='assets/cabral.webp';
function musicStatus(){
 const marcha=opciones.marcha;SFX.soundtrack(marcha);
 $('#music').setAttribute('aria-pressed',String(marcha));
 $('#music').title='Marcha de San Lorenzo · '+(marcha?'Silenciar':'Activar')+' (N)';
 $('#track').textContent=marcha?(document.body.dataset.playing?'MARCHA DE SAN LORENZO':'▶  MARCHA DE SAN LORENZO'):'MÚSICA DESACTIVADA';
}
function toggleTrack(){
 opciones.marcha=!opciones.marcha;aplicarOpciones();musicStatus()
}
musicStatus();
$('#music').onclick=toggleTrack;
$('#record').onclick=()=>{
 if(!document.body.dataset.playing){
  if(!opciones.marcha)toggleTrack();
  if(opciones.mudo)$('#sound').click();
  unlock()
 }else toggleTrack()
};
function unlock(){
 SFX.resume();document.body.dataset.playing='true';musicStatus()
}
window.addEventListener('pointerdown',e=>{if(!e.target.closest('#record'))unlock()},{once:true});
window.addEventListener('keydown',unlock,{once:true});

// Cartela de historieta al empezar cada oleada: nombre, objetivo en una línea y nada más.
// Tiene reloj propio y no frena el combate; arriba, para dejar libre la plaza.
const OBJETIVOS_MISION={
 constitucion:['Bajá a todos los que cortan los accesos al andén','Mantené libres los dos accesos hasta que suba la gente','Que ninguna bomba llegue al tren'],
 obelisco:['Despejá la esquina y bajá a los dos tiradores','Buscá el reflejo en las ventanas: son ocho','El que tiene láser es el verdadero'],
 avenida:['Frená los dos transportes antes de que descarguen','Motor, rueda o torreta: detené cuatro blindados','Rompé el blindado de mando y vencé al Capitán'],
 plaza:['Bajá primero a los que le tiran al Congreso','Tirales a los cuatro observadores de las ventanas','Aguantá los tres asaltos y silenciá los cohetes'],
 interior:['Limpiá el vestíbulo y buscá la caja de luz','Resistí a oscuras hasta que lleguen los nuestros','Cubrí a la técnica mientras repara la línea'],
 mayo:['Aguantá el cerco por los dos costados','Prendé las tres balizas para guiar a Sosa','Derribá el helicóptero y vencé al Capitán'],
 alto:['Apagá los dos reflectores','Protegé la bandera hasta que llegue al mástil','Terminá con el Comandante']
};
let capituloT=0;
const CAPITULO=3.4;
function anunciarOleada(){capituloT=CAPITULO}
function chapter(){
 const mision=!practicaBasica()&&Misiones.activa(),nombre=mision?OLEADAS_MISION[sc.id]?.[round-1]:null,meta=mision?OBJETIVOS_MISION[sc.id]?.[round-1]:null;
 const quieto=window.reducedMotion,t=CAPITULO-capituloT,a=smooth(capituloT/.35),entry=quieto?1:smooth(t*4.2);
 const tag=(practica?'ENTRENAMIENTO  /  ':'')+(campaign?(nombre?sc.name+'  /  ':'CAP. 0'+wave+'  /  ')+'OLEADA '+round+' DE '+roundsPerStage:'BALCÓN  /  OLEADA '+wave);
 c.save();c.globalAlpha=a*entry;c.translate(800-(1-entry)*190,232);
 c.rotate(-.032);c.scale(.8,.8);
 const strip=(w,y,h,color)=>{
  c.fillStyle=color;c.beginPath();c.moveTo(-w/2-11,y);c.lineTo(w/2+14,y-3);
  c.lineTo(w/2-7,y+h);c.lineTo(-w/2-24,y+h+3);c.fill()
 };
 c.font='italic 62px Impact, sans-serif';c.textAlign='center';
 const titulo=(nombre||sc.name).toUpperCase(),width=Math.max(490,Math.ceil(c.measureText(titulo).width)+78);
 strip(width+18,-50,98,'#050d18');strip(width+7,-47,89,'#b42f18');strip(width,-48,81,'#ffdf9f');
 c.fillStyle='#101b2a';c.fillText(titulo,0,16);
 c.font='bold 22px Consolas,monospace';strip(c.measureText(tag).width+52,-88,40,'#09121c');c.fillStyle='#96daf4';c.fillText(tag,0,-61);
 const pie=meta||weatherEvent,u=quieto?1:smooth((t-.45)*4);
 if(pie&&u>0){
  c.globalAlpha=a*u;c.font=meta?'600 27px system-ui,sans-serif':'bold 23px Consolas,monospace';
  strip(c.measureText(pie).width+66,47,46,'#09121cee');c.fillStyle='#ffedce';c.fillText(pie,-4,79);
 }
 c.restore()
}
const practicaBasica=()=>Instruccion.activa();
