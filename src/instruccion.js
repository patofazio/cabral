'use strict';
/* Instrucción. Antes de la primera oleada, el sargento enseña por radio lo básico en el andén de
   Constitución, una cosa por vez: cada paso avanza cuando el jugador lo hace. Lo avanzado (furia, apoyo,
   recalentamiento, tiradores) se explica la primera vez que aparece en combate.
   Todo se nombra con el control que se está usando y se recuerda entre partidas. */
const Instruccion=(()=>{
 const CLAVE='cabral-aprendido';
 const aprendido=Object.assign({},store.get(CLAVE));
 const guardar=()=>store.set(CLAVE,aprendido);
 // Los textos pueden depender del estado: nombran el control en uso y lo que falta.
 const quedan=()=>{const n=blancos.filter(b=>!b.tumbado).length;return n===1?'Queda uno.':'Quedan '+n+'.'};
 const PASOS=[
  {id:'tirar',titulo:'DISPARÁ A LOS BLANCOS',chips:[['apuntar','Apuntar'],['disparar','Disparar']],
   texto:()=>'Poné la mira sobre cada blanco de cartón marcado con la flecha y disparale hasta voltearlo. '+quedan()},
  {id:'cubrir',titulo:'CUBRITE',chips:[['cubrir','Cubrirse']],
   texto:()=>'Mantené apretado '+boton('cubrir')+' y Cabral se agacha detrás de los sacos. Ahí las balas no te alcanzan.'},
  {id:'asomar',titulo:'DISPARÁ DESDE LA COBERTURA',chips:[['cubrir','Mantener'],['disparar','Disparar']],
   texto:()=>'Mantené '+boton('cubrir')+' apretado y, sin soltarlo, apuntá al blanco marcado y disparale. Cabral se asoma, tira y vuelve a bajar solo.'},
  {id:'recargar',titulo:'RECARGÁ',chips:[['recargar','Recargar']],
   texto:()=>'Apretá '+boton('recargar')+' para recargar. Si lo volvés a apretar justo cuando la aguja cruza la franja verde, la recarga es inmediata.'},
  {id:'correr',titulo:'MOVETE Y CORRÉ',chips:[['mover','Moverse'],['correr','Correr']],
   texto:()=>entrada==='tactil'?'Con '+boton('mover')+' Cabral corre por detrás de los sacos. Corriendo cambiás de cobertura rápido, pero quedás expuesto.'
    :'Movete con '+boton('mover')+'. Si además mantenés '+boton('correr')+', corrés de una cobertura a otra más rápido, pero quedás expuesto. Corré un tramo.'},
  {id:'rodar',titulo:'RODÁ',chips:[['mover','Dirección'],['rodar','Rodar']],
   texto:()=>'Con '+boton('rodar')+' Cabral rueda hacia donde te movés y esquiva las balas. Tenés tres cargas que se recuperan solas.'},
  {id:'granada',titulo:'DEVOLVÉ LA GRANADA',chips:[['granada','Devolver']],
   texto:()=>'¡Te cayó una granada de práctica! Antes de que explote, apretá '+boton('granada')+' y Cabral la devuelve hacia donde apuntes.'},
  {id:'barril',titulo:'BARRILES EXPLOSIVOS',chips:[['apuntar','Apuntar'],['disparar','Disparar']],
   texto:()=>barril?'Los barriles con franjas amarillas explotan después de unos tiros y voltean todo lo que tienen cerca. Disparale al barril marcado.'
    :'¡Así! Usalos cuando los enemigos se cubran al lado de uno.'},
  {id:'furia',titulo:()=>furyT>0?'¡FURIA!':'FURIA',chips:[['furia','Furia']],
   texto:()=>furyT>0?'Balas infinitas y el doble de daño. Volteá los blancos antes de que se apague.'
    :'La barra de FURIA se llena con cada baja. Cuando está llena, apretá '+boton('furia')+': por unos segundos pasás a primera persona, con balas infinitas, el doble de daño y casi sin recibir golpes. Ya la tenés llena: probala.'},
  {id:'apoyo',titulo:'APOYO AÉREO',chips:[['apuntar','Apuntar'],['apoyo','Pedir apoyo']],
   texto:()=>strike?'«Recibido, Cabral.» Los F-16 bombardean donde apuntaste.'
    :'La barra de APOYO se llena con tus aciertos. Cuando está llena, apuntá a los blancos marcados y apretá '+boton('apoyo')+': los F-16 bombardean donde apuntaste.'},
  {id:'camara',titulo:()=>fpv?'VOLVÉ A TERCERA PERSONA':'CAMBIÁ LA CÁMARA',chips:[['camara','Cámara']],
   texto:()=>fpv?'Así se ve en primera persona. Apretá '+boton('camara')+' otra vez para volver a tercera: es la vista principal, la que mejor muestra las coberturas.'
    :'Podés pelear en tercera o en primera persona. Apretá '+boton('camara')+' para probar la primera persona.'},
  {id:'fin',titulo:'LISTO, SOLDADO',chips:[],texto:'La Legión viene por las vías. Cubrite, devolvé sus granadas y guardá la furia para cuando te rodeen. ¡A la carga!'}
 ];
 const LECCIONES={
  furia:{titulo:'FURIA LISTA',texto:'Primera persona, balas infinitas y el doble de daño. Mientras dura, casi no te lastiman.',chips:[['furia','Furia']]},
  apoyo:{titulo:'APOYO AÉREO',texto:'Apuntá donde querés el bombardeo y pedilo por radio: los F-16 bombardean donde apuntaste.',chips:[['apoyo','Apoyo aéreo']]},
  calor:{titulo:'ARMA RECALENTADA',texto:'Las automáticas se traban si no soltás el gatillo. Tirá en ráfagas cortas: recargar la enfría más rápido.',chips:[['recargar','Recargar']]},
  tirador:{titulo:'TIRADOR',texto:'La línea verde es su puntería. Cuando se pone blanca, dispara: cubrite antes.',chips:[['cubrir','Cubrirse']]}
 };
 // Blancos de cartón: posición en metros sobre el andén.
 const LUGARES={tirar:[[-5.2,14],[3.7,10.5],[8,14.5]],asomar:[[1.9,9.6]],barril:[[-5.4,12.6],[-2.6,11]],furia:[[-5.2,14],[-2.6,11],[3.7,10.5],[8,14.5]],apoyo:[[-1.8,13],[1.6,13.5]]};
 let paso=-1,t=0,espera=0,visto=false,barril=null,blancos=[],cubierto=0,perfecta=false,recargas=0,recargaAntes=0,granada=null,vista=null,guardado=null,leccion=null,boton$=null;

 // ───────── blanco de cartón ─────────
 let carton;
 const dibujoBlanco=()=>carton??=mk(150,320,g=>{
  // Estaca de madera y silueta de cartón corrugado, con la pintura de las prácticas anteriores.
  const madera=g.createLinearGradient(66,0,84,0);madera.addColorStop(0,'#2a1c12');madera.addColorStop(.4,'#6a4a2e');madera.addColorStop(1,'#1c120c');
  g.fillStyle=madera;g.fillRect(68,200,14,120);
  g.fillStyle='#120c08';g.fillRect(56,236,38,7);
  const silueta=new Path2D('M75 8C93 8 102 22 101 38C100 52 94 60 88 64L124 78C138 84 142 98 142 112V214H8V112C8 98 12 84 26 78L62 64C56 60 50 52 49 38C48 22 57 8 75 8Z');
  const kraft=g.createLinearGradient(0,0,150,220);
  ['#8d7656','#6e5a40','#4e3f2c','#6a4e34'].forEach((k,i)=>kraft.addColorStop(i/3,k));
  g.fillStyle=kraft;g.fill(silueta);
  g.save();g.clip(silueta);
  for(let y=0;y<220;y+=5){g.fillStyle=y%10?'#00000014':'#ffffff0c';g.fillRect(0,y,150,2)}
  // Figura pintada y anillos gastados.
  g.fillStyle='#1d1a1a';g.globalAlpha=.85;
  g.beginPath();g.arc(75,38,21,0,TAU);g.fill();
  g.beginPath();g.moveTo(32,90);g.quadraticCurveTo(75,62,118,90);g.lineTo(122,214);g.lineTo(28,214);g.closePath();g.fill();
  g.globalAlpha=.55;g.strokeStyle='#d8c8a6';g.lineWidth=2;
  for(const r of [14,30,46]){g.beginPath();g.arc(75,140,r,0,TAU);g.stroke()}
  g.beginPath();g.arc(75,38,9,0,TAU);g.stroke();
  g.globalAlpha=1;
  // Agujeros de otras prácticas, cinta y luz del andén desde abajo.
  for(const [x,y] of [[63,128],[90,150],[81,40],[44,180],[104,104]]){g.fillStyle='#0a0705';g.beginPath();g.arc(x,y,2.2,0,TAU);g.fill()}
  g.fillStyle='#b8ab8a80';g.fillRect(64,196,22,8);
  const luz=g.createLinearGradient(0,0,0,220);luz.addColorStop(0,'#6a90b030');luz.addColorStop(.6,'#00000000');luz.addColorStop(1,'#d2783a40');
  g.fillStyle=luz;g.fillRect(0,0,150,220);
  g.restore();
  g.strokeStyle='#120c08';g.lineWidth=2;g.stroke(silueta);
 });
 function ponerBlancos(id){blancos=(LUGARES[id]||[]).map(([X,Z])=>({X,Z,cae:0,tumbado:false,golpe:-9}))}
 const caja=b=>{const p=proj(b.X,0,b.Z),w=.78*p.s,h=1.68*p.s;return {p,w,h}};
 function dibujarBlanco(b){
  const {p,w,h}=caja(b),u=b.tumbado?Math.min(1,(stageTime-b.cae)/.32):0;
  const giro=b.tumbado?(window.reducedMotion?1:u*u):0,tiembla=Math.max(0,.25-(stageTime-b.golpe))*Math.sin(stageTime*70)*.12;
  spr(GLOW.negro,p.x,p.y,w*1.4,p.s*.22,.8);
  c.save();c.translate(p.x,p.y);c.rotate(tiembla);c.scale(1,Math.cos(giro*Math.PI/2)*.94+.06);
  c.globalAlpha=1-giro*.25;c.drawImage(dibujoBlanco(),-w/2,-h,w,h);c.restore();
 }
 function tumbar(b,px,py){
  b.tumbado=true;b.cae=stageTime;
  const z=b.Z,X=worldX(px,z),Y=worldY(py,z);
  hitFx('madera',X,Y,z-.1);SFX.impact('madera',panOf(X));hit=.1;marca='impacto';
 }

 // ───────── pasos ─────────
 const actual=()=>PASOS[paso];
 function ir(n){
  paso=n;t=0;const id=actual().id;ponerBlancos(id);
  cubierto=0;espera=0;recargaAntes=0;visto=false;
  if(id==='recargar'){perfecta=false;recargas=0;reload=0;ammo=Math.max(1,Math.floor(capacity()/3))}
  if(id==='rodar')rolls=[0,0,0];
  if(id==='granada')lanzarGranada();
  barril=id==='barril'?{X:-3.9,Z:12,hp:3,e:ART.props['explosivo_'+sc.v],box:null}:null;
  if(id==='furia'){fury=100;aprendido.furia=true;guardar()}
  if(id==='apoyo'){air=100;aprendido.apoyo=true;guardar()}
  SFX.radio();
 }
 function lanzarGranada(){
  lob({X:2.6,Z:13},rand(-40,40));
  granada=nades[nades.length-1];granada.fuse=3.6;granada.practica=true;
 }
 function siguiente(){if(paso+1<PASOS.length)ir(paso+1);else terminar()}
 function empezar(){
  if(state!=='play')return;
  guardado={points,stat:{...stat},bombs};
  // Los enemigos que ya estaban en posición esperan detrás de las vías.
  const quietos=foes.filter(f=>!f.dead);
  for(const f of quietos){leave(f);release(f)}
  queue.unshift(...quietos.map(f=>f.kind));foes=[];shots=[];tokens=0;boss=null;
  aprendido.instruccion=true;guardar();mostrarBoton(true);ir(0);
 }
 function terminar(){
  if(paso<0)return;
  paso=-1;blancos=[];granada=null;barril=null;mostrarBoton(false);
  for(const n of nades)if(n.practica)n.dead=true;
  if(guardado){points=guardado.points;stat=guardado.stat;bombs=guardado.bombs;guardado=null}
  hp=maxHp;ammo=capacity();reload=0;rolls=[0,0,0];fury=air=0;strike=null;bombas=[];
  if(furyT>0){furyT=0;apagarFuria();soltarVista()}
  if(state!=='play')return;
  intro=2.2;spawn=0;for(let i=0;i<3&&queue.length;i++)if(enlist(queue[0],true))queue.shift();
  SFX.wave();
 }
 const saltear=()=>{if(paso>=0){terminar();return true}return false};
 function cancelar(){if(paso>=0){paso=-1;blancos=[];granada=null;barril=null;guardado=null;mostrarBoton(false)}leccion=null}
 const activa=()=>paso>=0;

 function impacto(px,py){
  if(paso<0)return false;
  const q=barril&&boxOf(barril.e,proj(barril.X,0,barril.Z));
  if(barril&&barril.hp>0&&px>q.x&&px<q.x+q.w&&py>q.y&&py<q.y+q.h){
   // Como los barriles del juego: unos tiros, brilla y explota.
   const X=worldX(px,barril.Z),Y=worldY(py,barril.Z);
   barril.hp--;hitFx('metal',X,Y,barril.Z-.3);SFX.impact('metal',panOf(X));hit=.1;marca='impacto';
   if(!barril.hp)barril.boom=.1;
   return true;
  }
  for(const b of blancos){
   if(b.tumbado)continue;
   const {p,w,h}=caja(b);
   if(px<p.x-w*.47||px>p.x+w*.47||py<p.y-h||py>p.y-h*.33)continue;
   if(actual().id==='barril'){b.golpe=stageTime;SFX.impact('madera',panOf(b.X));say('Al barril');return true}
   if(actual().id==='asomar'&&!(keys.has('KeyS')||keys.has('ArrowDown'))){
    b.golpe=stageTime;SFX.impact('madera',panOf(b.X));say('Desde la cobertura');return true;
   }
   tumbar(b,px,py);return true;
  }
  return false;
 }
 // Las explosiones de la instrucción sólo voltean blancos.
 function onda(X,Z,r){if(paso<0)return;for(const b of blancos)if(!b.tumbado&&Math.hypot(b.X-X,b.Z-Z)<r){b.tumbado=true;b.cae=stageTime}}
 function evento(nombre){if(paso>=0&&nombre==='perfecta'&&actual().id==='recargar')perfecta=true}

 function pasoInstruccion(dt){
  if(state!=='play'||muerte)return;
  if(sc.img!=='constitucion'){cancelar();return}
  hp=maxHp;ayudaT=Math.max(ayudaT,1);
  if(intro>0)return; // primero se presenta el lugar
  t+=dt;
  const id=actual().id;
  if(id!=='recargar'&&reload<=0&&ammo<capacity()/3)ammo=capacity(); // fuera del paso de recarga no se queda sin balas
  if(id==='tirar'||id==='asomar'){if(blancos.every(b=>b.tumbado&&stageTime-b.cae>.6))siguiente();return}
  if(id==='cubrir'){if(protegido())cubierto+=dt;if(cubierto>=1.2)siguiente();return}
  if(id==='recargar'){
   // Con la recarga perfecta se avanza. Si no sale en tres intentos, se sigue igual.
   if(perfecta){siguiente();return}
   if(recargaAntes>0&&reload<=0){recargas++;ammo=Math.max(1,Math.floor(capacity()/3))}
   recargaAntes=reload;
   if(recargas>=3){say('Ya le vas a agarrar la mano');siguiente()}
   return;
  }
  if(id==='correr'){if(direction()&&(entrada==='tactil'||keys.has('ShiftLeft')||keys.has('ShiftRight')))cubierto+=dt;if(cubierto>=.8)siguiente();return}
  if(id==='rodar'){if(roll>0)cubierto=1;if(cubierto&&roll<=0)siguiente();return}
  if(id==='barril'){
   if(barril?.boom!==undefined&&(barril.boom-=dt)<=0){const {X,Z}=barril;barril=null;explode(X,.5,Z,1.2)}
   if(!barril){espera+=dt;if(espera>1.6)siguiente()}
   return;
  }
  if(id==='furia'){
   if(furyT>0)visto=true;
   if(visto&&furyT<=0){espera+=dt;if(espera>.8)siguiente()}
   return;
  }
  if(id==='apoyo'){
   if(strike)visto=true;
   if(visto&&!strike&&!bombas.length){espera+=dt;if(espera>1)siguiente()}
   return;
  }
  if(id==='granada'){
   // Devuelta, se espera a verla explotar lejos. Si explota acá, se tira otra.
   if(granada&&!granada.foe){granada=null;espera=1.1}
   else if(granada&&granada.dead){granada=null;espera=-.9;say('Otra vez: apenas caiga')}
   if(!granada&&espera>0&&(espera-=dt)<=0)siguiente();
   if(!granada&&espera<0&&(espera+=dt)>=0)lanzarGranada();
   return;
  }
  if(id==='camara'){if(fpv)visto=true;if(visto&&!fpv&&t>.6)siguiente();return}
  if(id==='fin'&&t>3.6)terminar();
 }

 // ───────── lecciones en combate ─────────
 function enseñar(id){
  if(aprendido[id]||leccion)return;
  aprendido[id]=true;guardar();leccion={id,t:0};
 }
 function vigilar(dt){
  if(leccion&&(leccion.t+=dt)>6)leccion=null;
  if(paso>=0||state!=='play'||cine||transition||muerte)return;
  if(fury>=100&&furyT<=0)enseñar('furia');
  else if(air>=100&&!inside()&&!strike)enseñar('apoyo');
  else if(recalentada)enseñar('calor');
  else if(foes.some(f=>!f.dead&&f.kind==='tirador'&&f.pose&&f.st!=='run'))enseñar('tirador');
 }

 // ───────── carteles ─────────
 function partir(texto,ancho){
  const palabras=texto.split(' '),lineas=[];let l='';
  for(const p of palabras){const n=l?l+' '+p:p;if(c.measureText(n).width>ancho&&l){lineas.push(l);l=p}else l=n}
  if(l)lineas.push(l);return lineas;
 }
 function cartel({titulo,texto,chips},cabeza,x,y,ancho,alfa,pie,avance){
  if(typeof titulo==='function')titulo=titulo();if(typeof texto==='function')texto=texto();
  c.save();c.globalAlpha=alfa;c.translate(x,y);c.rotate(-.012);
  c.font='600 24px system-ui,sans-serif';const lineas=partir(texto,ancho-64);
  const alto=118+lineas.length*31+(chips.length?54:0);
  c.fillStyle='#070e19';c.fillRect(-ancho/2+8,8,ancho,alto);
  c.fillStyle='#0d1826f2';c.fillRect(-ancho/2,0,ancho,alto);
  c.strokeStyle='#ffdf9f55';c.lineWidth=1.5;c.strokeRect(-ancho/2+.5,.5,ancho-1,alto-1);
  // Cabecera de radio como en los partes.
  c.font="34px Impact,'Arial Narrow',sans-serif";const franja=Math.min(ancho*.62,c.measureText(titulo).width+44);
  c.fillStyle='#b62f19';c.fillRect(-ancho/2-6,-14,franja,50);
  c.fillStyle='#ffdf9f';c.fillRect(-ancho/2-10,-18,franja,46);
  c.fillStyle='#121b29';c.textAlign='left';
  c.fillText(titulo,-ancho/2+10,18,franja-24);
  c.fillStyle='#9bdaf0';c.font='bold 15px Consolas,monospace';c.textAlign='right';c.fillText(cabeza,ancho/2-22,22);
  c.textAlign='left';c.fillStyle='#edf4fa';c.font='600 24px system-ui,sans-serif';
  lineas.forEach((l,i)=>c.fillText(l,-ancho/2+32,74+i*31));
  let cx=-ancho/2+32,cy=74+lineas.length*31+12;
  for(const [accion,nombre] of chips){
   const k=boton(accion);c.font='bold 19px Consolas,monospace';const w=c.measureText(k).width+22;
   c.fillStyle='#ffdf9f';c.fillRect(cx,cy-24,w,34);c.fillStyle='#121b29';c.fillText(k,cx+11,cy);
   c.fillStyle='#d1dae2';c.font='600 20px system-ui,sans-serif';c.fillText(nombre,cx+w+10,cy);
   cx+=w+28+c.measureText(nombre).width;
  }
  if(avance!==undefined){c.fillStyle='#ffffff22';c.fillRect(-ancho/2,alto-6,ancho,6);c.fillStyle='#57efb3';c.fillRect(-ancho/2,alto-6,ancho*avance,6)}
  if(pie){c.fillStyle='#8fa3b4';c.font='bold 14px Consolas,monospace';c.textAlign='right';c.fillText(pie,ancho/2-22,alto-16)}
  c.restore();
 }
 function dibujar(){
  if(state!=='play'||muerte)return;
  if(paso>=0){
   if(intro>0)return;
   flechas();
   const p=actual(),u=Math.min(1,t/.35),avance=p.id==='cubrir'?Math.min(1,cubierto/1.2):p.id==='tirar'||p.id==='asomar'?blancos.filter(b=>b.tumbado).length/blancos.length:undefined;
   const pie=p.id==='fin'?'':boton('saltear')+' · SALTEAR';
   cartel(p,'RADIO · SARGENTO  '+(paso+1)+'/'+PASOS.length,800,150-(window.reducedMotion?0:14*(1-u)),720,smooth(u),pie,avance);
  }else if(leccion){
   const u=leccion.t,a=smooth(u/.3)*smooth((6-u)/.5);
   cartel(LECCIONES[leccion.id],'NUEVO',800,150,640,a);
  }
 }
 // Flecha de historieta sobre cada blanco pendiente. Va por encima de todo para que nada la tape.
 function flechas(){
  const sube=window.reducedMotion?0:Math.abs(Math.sin(stageTime*4.2))*14;
  const marcas=barril?[{X:barril.X,Z:barril.Z,alto:1.05}]:blancos.filter(b=>!b.tumbado).map(b=>({X:b.X,Z:b.Z,alto:1.68}));
  for(const b of marcas){
   const q=proj(b.X,b.alto,b.Z),k=clamp(q.s/60,.7,1.25),y=q.y-22*k-sube;
   c.save();c.translate(q.x,y);c.scale(k,k);
   const punta=new Path2D('M0 0L-19 -24H-8V-50H8V-24H19Z');
   c.translate(4,4);c.fillStyle='#070e19';c.fill(punta);c.translate(-4,-4);
   c.fillStyle='#b62f19';c.translate(2,2);c.fill(punta);c.translate(-2,-2);
   c.fillStyle='#ffdf9f';c.fill(punta);c.strokeStyle='#121b29';c.lineWidth=2.5;c.stroke(punta);
   c.restore();
  }
 }
 const objetos=()=>paso<0?[]:[...blancos.map(b=>[b.Z,dibujarBlanco,b]),...(barril?[[barril.Z,drawDrum,barril]]:[])];

 // Botón para saltear con el mouse o la pantalla táctil.
 function mostrarBoton(si){
  if(!boton$){
   boton$=document.createElement('button');boton$.id='saltear';boton$.type='button';boton$.textContent='SALTEAR INSTRUCCIÓN  ›';
   boton$.onclick=()=>saltear();document.querySelector('main')?.append(boton$);
  }
  boton$.hidden=!si;
 }
 return {empezar,saltear,cancelar,activa,impacto,onda,evento,objetos,dibujar,
  paso(dt){if(paso>=0)pasoInstruccion(dt);vigilar(dt)},
  etapa:()=>paso>=0?PASOS[paso].id:null,leccion:()=>leccion?.id||null,
  hecha:()=>!!aprendido.instruccion,aprendido};
})();
