'use strict';
// El cierre usa tiempo real para que la cámara no se frene a sí misma.
let cierre=null,baseOleada,ayudaT=0,intento=false;
function iniciarImpacto(){
 cierre=null;
 baseOleada={bajas:stat.kills,puntos:points};
 if(round===1)ayudaT=wave===1?9:4;
 else if(practica)ayudaT=4;
}
function pasoImpacto(dt){
 if(cierre&&(cierre.t+=dt)>=cierre.duracion)cierre=null;
 ayudaT=Math.max(0,ayudaT-dt);
 $('nav').classList.toggle('oculta',!ayudaT&&aim.y<846);
}

// Una oportunidad por cargador. Errar deja correr el tiempo original.
const VERDE_INICIO=.52,VERDE_FIN=.72;
const enVerde=()=>1-reload/reload0>=VERDE_INICIO&&1-reload/reload0<=VERDE_FIN;
function startReload(){
 if(reload<=0){
  if(ammo>=capacity()||furyT>0)return;
  reload=reload0=1.45/(1+.35*pk.manos);reloadStep=0;intento=false;
 }else if(!intento){
  intento=true;
  if(!enVerde())return;
  reload=0;ammo=capacity();enfriarDeGolpe();
  SFX.reload(2,timbre(),reload0);SFX.ready();vibrar(.35,65);say('¡Recarga perfecta!');
 }
}
function arcoRecarga(){
 const t=1-reload/reload0,ang=u=>TAU*(u-.25);
 const arco=(a,b,r,w,color)=>{
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(0,0,r,ang(a),ang(b));c.stroke();
 };
 arco(0,1,38,12,'#06111dee');
 arco(0,t,38,4,'#ffcf62');
 if(!intento)arco(VERDE_INICIO,VERDE_FIN,38,9,'#57efb3');
 arco(t-.009,t+.009,38,16,'#fff');
}

// El golpe se aplica al esqueleto. El torso y la cabeza se mueven junto con sus zonas de impacto.
function sacudir(f,px,pierna,cabeza){
 const lado=Math.sign(px-f.pose.px)||1;
 const fuerza=(f.k.big?.33:1)*(cabeza?1.25:pierna?.65:1);
 f.leanV=clamp(f.leanV+lado*fuerza*5.6,-8,8);
 f.h=Math.max(.04,f.h-fuerza*(pierna?.32:.09));
 f.gun+=fuerza*.34;
 if(!f.k.big)f.stag=Math.max(f.stag,pierna?.35:.2);
}

function ultimaBaja(f){
 slow=Math.max(slow,.85);
 // Si queda algo que esquivar o derribar, conservamos el encuadre y la mira.
 if(window.reducedMotion||shots.length||nades.some(n=>n.foe&&!n.dead)||alarm?.span||cornisas.length||cohetes.length||ondas.length||roll>0)return;
 const p=proj(f.X,f.h,f.Z);
 if(p.x<0||p.x>1600)return;
 cierre={x:p.x,y:clamp(p.y,180,680),t:0,duracion:f.kind==='jefe'?1.15:.78};
}
function acercarCierre(){
 if(!cierre||window.reducedMotion)return;
 const {x,y,t,duracion}=cierre,u=t/duracion;
 const z=1+.26*smooth(u/.36)*smooth((1-u)/.42);
 c.translate(x,y);c.scale(z,z);c.translate(-x,-y);
}
function cartelCierre(){
 const u=2.3-transition;
 const titulo=practica?'FIN DEL EJERCICIO':hasNextRound()?'OLEADA SUPERADA':wave>=total()?'REPÚBLICA DEFENDIDA':'SECTOR ASEGURADO';
 const bajas=stat.kills-baseOleada.bajas;
 const detalle=bajas+(bajas===1?' BAJA':' BAJAS')+'   /   +'+(points-baseOleada.puntos)+' PTS'+(!golpes?'   /   SIN DAÑO':'');
 const a=smooth(u/.22)*smooth(transition/.28);
 c.save();c.globalAlpha=a;c.translate(800,280);c.rotate(-.032);
 if(!window.reducedMotion)c.translate(-145*(1-a),0);
 c.transform(1,0,-.15,1,0,0);
 c.fillStyle='#070e19';c.fillRect(-365,-62,730,133);
 c.fillStyle='#b62f19';c.fillRect(-371,-69,730,94);
 c.fillStyle='#ffdf9f';c.fillRect(-377,-76,730,92);
 c.fillStyle='#121b29';c.textAlign='center';c.font="66px Impact,'Arial Narrow',sans-serif";
 c.fillText(titulo,-12,-3,686);
 c.fillStyle='#9bdaf0';c.font='bold 23px Consolas,monospace';c.fillText(detalle,0,56,676);
 c.restore();
}
