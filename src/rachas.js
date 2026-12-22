'use strict';
// Puntaje por baja. La carga del apoyo aéreo sigue su propia escala.
const HITOS_RACHA=[
 {desde:1,color:'#fff2d7'},
 {desde:2,color:'#fff2d7',titulo:'DOBLE BAJA'},
 {desde:3,color:'#98e5ff',titulo:'TRIPLE BAJA'},
 {desde:5,color:'#ffdc67',titulo:'IMPARABLE'},
 {desde:8,color:'#ffbd46',titulo:'DEVASTADOR'},
 {desde:12,color:'#ff9751',titulo:'IMPLACABLE'},
 {desde:15,color:'#ff7258',titulo:'LEGENDARIO'},
 {desde:20,color:'#ff544c',titulo:'GLORIA ETERNA'}
];
function mult(){
 let i=HITOS_RACHA.length;
 while(i>1&&combo<HITOS_RACHA[i-1].desde)i--;
 return i;
}
const comboMax=()=>3.4+1.5*pk.combo;
const escalaApoyo=()=>Math.min(8,1+Math.floor(combo/3));

const Rachas=(()=>{
 let precision=0,mejor=0,pulso=0,rotulo=0,premio=null;
 let hazana=null,descanso=0;
 function especial(nombre,prioridad){
  if(Instruccion.activa()||hazana&&hazana.prioridad>prioridad)return;
  hazana={nombre,prioridad,t:1.35};rotulo=0;
 }
 function comenzar(nueva,anterior=0){
  hazana=null;descanso=0;
  combo=comboT=precision=pulso=rotulo=0;premio=null;
  if(nueva)mejor=anterior;
 }
 function baja(f,cabeza){
  combo++;comboT=comboMax();bestCombo=Math.max(bestCombo,combo);mejor=Math.max(mejor,combo);
  // Contamos bajas consecutivas a la cabeza, incluso si venció el reloj del combo.
  precision=cabeza?precision+1:0;
  const nivel=mult(),hito=combo>1&&combo===HITOS_RACHA[nivel-1].desde;
  pulso=.22;if(hito)rotulo=1.1;
  else if(nivel===3)rotulo=0; // La cuarta baja ya no es triple.
  const valor=Math.round(f.k.score*(cabeza?1.5:1)*nivel*dif().puntos);
  points+=valor;
  if(cabeza&&f.pose){
   const {hx,hy,hr}=f.pose;
   premio={X:worldX(hx,f.Z),Y:worldY(hy-hr,f.Z),Z:f.Z,valor,t:.6};
  }
  const jefe=esJefe(f.kind),triple=precision===3;
  if(triple)especial('FRANCOTIRADOR',2);
  if(jefe&&golpes===f.golpesInicio)especial('HÉROE DE LA PATRIA',5);
  const cierre=cabeza&&!queue.length&&!foes.some(o=>!o.dead)&&Misiones.cumplida();
  // Un solo efecto por remate. Los jefes y el cierre tienen prioridad.
  if(!window.reducedMotion&&(jefe||cierre||descanso<=0&&(triple||cabeza&&f.kind==='pesado'))){
   const duracion=f.kind==='jefe'?1.3:jefe?.7:cierre?.55:triple?.42:.32;
   slow=Math.max(slow,duracion);descanso=3;
  }
  SFX.kill(combo,hito);
 }
 function golpeFuerte(){combo=Math.floor(combo/2);pulso=rotulo=0}
 function paso(dt,real){
  if(comboT>0&&(comboT-=dt)<=0)combo=comboT=rotulo=0;
  descanso=Math.max(0,descanso-real);
  if(hazana&&(hazana.t-=real)<=0)hazana=null;
  pulso=Math.max(0,pulso-real);rotulo=Math.max(0,rotulo-real);
  if(premio&&(premio.t-=real)<=0)premio=null;
 }
 function puntosCabeza(){
  const {X,Y,Z,valor,t}=premio,p=proj(X,Y,Z);
  if(p.x<0||p.x>1600)return;
  const x=clamp(p.x,66,1534),y=Math.max(178,p.y-46-(window.reducedMotion?0:34*(1-t/.6)));
  if(Math.abs(aim.x-x)<87&&Math.abs(aim.y-y)<44||transition&&y<375)return;
  c.save();c.textAlign='center';c.lineJoin='round';
  c.globalAlpha=Math.min(1,t*5);
  c.font="italic 30px Impact,'Arial Narrow',sans-serif";
  c.strokeStyle='#101421';c.lineWidth=6;c.strokeText('+'+valor,x,y);
  c.fillStyle='#ffdb65';c.fillText('+'+valor,x,y);c.restore();
 }
 // En el margen, por debajo de la puntuación. Se aparta visualmente de la mira.
 function dibujar(){
  if(premio)puntosCabeza();
  if(combo<2&&precision<2&&!hazana)return;
  const h=HITOS_RACHA[mult()-1],color=h.color;
  const golpe=window.reducedMotion?0:Math.sin(Math.PI*pulso/.22);
  const borde=Misiones.id==='obelisco'?1100:1548;
  if(borde<1500&&Jefes.festeja)return; // el sello del jefe ocupa ese lugar
  c.save();c.translate(borde,160);c.rotate(-.035);
  if(aim.x>borde-303&&aim.x<borde+42&&aim.y>108&&aim.y<348)c.globalAlpha=.16;
  c.textAlign='right';c.lineJoin='round';
  const texto=(s,x,y,font,tinta,borde,ancho)=>{
   c.font=font;c.strokeStyle='#080f19';c.lineWidth=borde;
   if(borde)c.strokeText(s,x,y,ancho);
   c.fillStyle=tinta;c.fillText(s,x,y,ancho);
  };
  if(combo>=2){
   // Filete de tinta y dos cortes en el extremo de la banda.
   c.save();c.transform(1,0,-.16,1,0,0);
   const fondo=c.createLinearGradient(-256,0,0,0);
   fondo.addColorStop(0,'#07111c00');fondo.addColorStop(.36,'#07111ce8');
   c.fillStyle=fondo;c.fillRect(-256,-8,256,70);
   c.fillStyle=color;c.fillRect(0,-8,5,70);c.fillRect(-204,54,195*clamp(comboT/comboMax(),0,1),5);
   c.fillRect(-215,54,6,5);c.fillRect(-225,54,6,5);
   c.restore();
   texto(combo+' BAJAS',-94,37,"bold 21px Consolas,monospace",'#fff5da',3,118);
   c.save();c.translate(-14,45);c.scale(1+.11*golpe,1+.11*golpe);
   texto('×'+mult(),0,0,"italic 60px Impact,'Arial Narrow',sans-serif",color,7,73);
   c.restore();
  }
  if(hazana||rotulo>0){
   const ancho=hazana?282:210;
   c.save();c.globalAlpha*=Math.min(1,(hazana?.t??rotulo)*5);
   if(combo<2)c.translate(0,-65);
   c.transform(1,0,-.15,1,0,0);
   c.fillStyle='#080e18';c.fillRect(-ancho,68,ancho,38);
   c.fillStyle=hazana?'#ffcb58':color;c.fillRect(-ancho-2,65,ancho,37);
   c.textAlign='center';texto('¡'+(hazana?.nombre??h.titulo)+'!',-ancho/2-2,94,"26px Impact,'Arial Narrow',sans-serif",'#0c111c',0,ancho-20);
   c.restore();
  }
  if(precision>=2)texto(precision+' A LA CABEZA',-18,combo<2?(hazana?68:28):hazana||rotulo>0?132:91,
   "bold 20px Consolas,monospace",'#ffdb75',5,207);
  c.restore();
 }
 return {comenzar,baja,especial,get hazana(){return hazana?.nombre},paso,golpeFuerte,dibujar,get mejor(){return mejor},get precision(){return precision}};
})();
