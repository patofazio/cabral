'use strict';
/* Mando (disposición estándar) y ayuda de puntería.
   Juego: stick izq. moverse · stick der. apuntar · RT disparar · LT cubrirse · A rodar · X recargar
          Y furia · RB granada · LB apoyo aéreo · B o R3 cámara · Start pausa
   Menús: cruceta o stick para elegir · A aceptar · B volver */
const PULSA={0:'Space',2:'KeyR',3:'KeyQ',5:'KeyG',4:'KeyE',1:'KeyV',11:'KeyV'};
const antes={},sostiene=new Set();
let mando=null,heridaAntes=0;
const sostener=(k,si)=>{if(si&&!sostiene.has(k)){sostiene.add(k);press(k)}else if(!si&&sostiene.has(k)){sostiene.delete(k);keys.delete(k)}};
const zona=v=>Math.abs(v)<.16?0:Math.sign(v)*(Math.abs(v)-.16)/.84;
function leerMando(dt){
 const p=mando=[...(navigator.getGamepads?.()||[])].find(g=>g&&g.connected&&g.mapping==='standard')||null;
 if(!p)return;
 const bt=i=>!!p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.35),lx=zona(p.axes[0]),ly=zona(p.axes[1]),rx=zona(p.axes[2]),ry=zona(p.axes[3]);
 const baja=i=>{const si=bt(i),flanco=si&&!antes[i];antes[i]=si;return flanco};
 const flancos={};for(let i=0;i<17;i++)flancos[i]=baja(i);
 if(lx||ly||rx||ry||p.buttons.some((_,i)=>bt(i))){entrada='mando';document.body.classList.add('con-mando')}
 if(entrada!=='mando'){for(const k of [...sostiene])sostener(k,false);return}
 if(flancos[8]&&state==='play'&&Instruccion.saltear())return;
 if(flancos[9]){if(state==='play'||state==='pause')pause();else if(!panelAbierto())start();return}
 if(state!=='play'||panelAbierto()){sostiene.clear();menuConMando(flancos,lx,ly);return}
 sostener('KeyA',lx<-.2||bt(14));sostener('KeyD',lx>.2||bt(15));
 sostener('ShiftLeft',Math.abs(lx)>.8);sostener('KeyS',bt(6));sostener('fire',bt(7));
 for(const i in PULSA)if(flancos[i]){press(PULSA[i]);keys.delete(PULSA[i])}
 // curva suave: preciso cerca del centro, rápido a fondo; y se frena al pasar sobre un enemigo
 const freno=opciones.asistencia&&blancoCerca(62)?.5:1,v=m=>Math.sign(m)*Math.abs(m)**1.7*1350*freno*dt;
 aim.x=clamp(aim.x+v(rx),0,1600);aim.y=clamp(aim.y+v(ry)*.8,0,900);
 if(hurt>heridaAntes+.1)vibrar(.7,160);heridaAntes=hurt;
}
let antesMenu=0;
function menuConMando(f,lx,ly){
 const raiz=panelAbierto()?$('#panel'):$('section'),lista=[...raiz.querySelectorAll('button,input')].filter(b=>b.offsetParent&&!b.disabled);
 if(!lista.length)return;
 const eje=Math.abs(lx)>.6?Math.sign(lx):0,ejeY=Math.abs(ly)>.6?Math.sign(ly):0,quieto=!eje&&!ejeY;
 const dx=f[14]?-1:f[15]?1:antesMenu?0:eje,dy=f[12]?-1:f[13]?1:antesMenu?0:ejeY;antesMenu=quieto?0:1;
 const i=lista.indexOf(document.activeElement),act=lista[i];
 if(dx&&act?.type==='range'){act.value=+act.value+dx*5;act.oninput();return}
 if((dx||dy)&&state==='perk'&&!panelAbierto()){moverMejora(dx,dx?0:dy);return}
 if(dx||dy){lista[i<0?0:(i+(dy||dx)+lista.length)%lista.length].focus();return}
 if(f[0]){if(act)act.click();else if(state==='perk'&&!panelAbierto())lista[0].focus();else if(!panelAbierto())start()}
 if(f[1]){if(panelAbierto())cerrarPanel();else if(state==='pause')start()}
}
function vibrar(fuerza,ms){
 if(entrada!=='mando'||opciones.movimiento)return;
 mando?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:fuerza,weakMagnitude:fuerza*.6})?.catch?.(()=>{});
}
window.addEventListener('gamepaddisconnected',()=>{document.body.classList.remove('con-mando');sostiene.clear();if(state==='play'&&entrada==='mando')pause()});

// ───────── ayuda de puntería ─────────
function blancoCerca(radio){ // el enemigo visible más cercano a la mira: pecho o cabeza, lo que esté más a mano
 let mejor=null,d0=radio;
 for(const b of Misiones.blancos()){
  if(!b.centro)continue;
  const {x,y}=b.centro,d=Math.hypot(x-aim.x,y-aim.y);
  if(d<d0){d0=d;mejor=[x,y]}
 }
 for(const f of foes){
  if(f.dead||!f.pose||f.st==='hide')continue;const z=f.pose;
  for(const [a,b] of [[(z.nx+z.px)/2,(z.ny+z.py)/2],[z.hx,z.hy]]){const d=Math.hypot(a-aim.x,b-aim.y);if(d<d0){d0=d;mejor=[a,b]}}
 }
 return mejor;
}
function asistir(){ // con mouse la bala va exactamente a la mira
 if(entrada==='teclado'||!opciones.asistencia)return[aim.x,aim.y];
 const b=blancoCerca(entrada==='tactil'?80:58);
 return b?[lerp(aim.x,b[0],.6),lerp(aim.y,b[1],.6)]:[aim.x,aim.y];
}
