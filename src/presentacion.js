'use strict';
/* Cómo entran en escena los jefes. La acción se detiene, la cámara los busca y los nombra
   (Enter, Espacio o clic lo saltean). Comandante y Capitán entran desde enlist(); los jefes de
   misión llaman a presentarMision() con el punto que mira la cámara y su propia animación.
 */
const FICHAS={
 dinamitero:{nombre:'EL DINAMITERO',alias:'JEFE DE ZAPADORES',dato:'Pegale a la bomba y le explota encima.',luz:'#ffb347',T:3.1,en:1.1,cara:0},
 vigia:{nombre:'EL VIGÍA',alias:'OJO DE LA LEGIÓN',dato:'Después de cada tiro queda expuesto.',luz:'#6dff9a',T:3.1,en:1,cara:1},
 blindado:{nombre:'EL YUNQUE',alias:'BLINDADO DE MANDO',dato:'Rompé el motor y la torreta.',luz:'#ff8a4c',T:3.1,en:1.2},
 capitan:{nombre:'EL CAPITÁN',alias:'VOZ DE MANDO',dato:'Con el silbato hace atacar a todos juntos.',luz:'#c98bff',T:3,en:1.2,cara:2},
 organo:{nombre:'EL ÓRGANO',alias:'LANZACOHETES DE LA LEGIÓN',dato:'Castigá los tubos mientras carga y la salva se traba.',luz:'#ff6a4c',T:3.3,en:1.4},
 sombra:{nombre:'LA SOMBRA',alias:'TIRADOR NOCTURNO',dato:'Cortó la luz. Buscá los ojos verdes.',luz:'#5dff92',T:3.2,en:1.1,cara:3},
 helicoptero:{nombre:'EL CARANCHO',alias:'HELICÓPTERO DE LA LEGIÓN',dato:'Después de atacar, los motores quedan al rojo.',luz:'#ff7a5c',T:3.3,en:1.3,cara:5},
 jefe:{nombre:'EL COMANDANTE',alias:'MANDO DE LA LEGIÓN',dato:'Cuando se agota, el núcleo queda expuesto.',luz:'#67edff',T:4.3,en:2.15,cara:4},
};
let cine=null,vistos=new Set();
const aceCine=()=>cine?smooth(Math.min(cine.t/.45,(cine.k.T-cine.t)/.35)):0;
function cortarCine(){cine=null;if(!Misiones.enCine())delete document.body.dataset.cine}
function presentar(f){
 const k=FICHAS[f.kind];if(!k||state!=='play'||muerte>0)return;
 if(f.kind!=='jefe'){if(vistos.has(f.kind))return;vistos.add(f.kind)}
 cine={f,k,t:0};document.body.dataset.cine='1';f.vis=1;f.senal=false;
 if(f.kind==='jefe'){ // cae del cielo frente a la Casa Rosada
  f.X=0;f.Z=13.4;f.alto=19;f.h=.8;f.encendido=0;f.vx=f.vz=0;
 }else{f.X=clamp(f.X,-2.6,2.6);f.Z=15.6;f.vx=f.vz=0;f.way=[[f.X,13]]}
 f.feet.forEach((o,i)=>{o.X=f.X+(i?.3:-.3);o.Z=f.Z;o.Y=0;o.on=true});
}
/* m: punto() → {x,y,z} en pantalla, con el acercamiento máximo z · paso(dt,t,en) anima la entrada,
   vale() dice si sigue en pie · en(s) avisa una sola vez al pasar por el segundo s · fin() cuando termina o se saltea.
   Si ya se vio en esta partida, o no hay partida en curso, pasa directo a fin(). */
function presentarMision(clave,m){
 const k=FICHAS[clave];
 if(state!=='play'||muerte>0||vistos.has(clave)){m.fin?.();return false}
 vistos.add(clave);cine={m,k,clave,t:0};document.body.dataset.cine='1';SFX.wave();return true;
}
// Un jefe a pie que pertenece a la misión: camina unos pasos hacia la cámara y se planta.
// Lugar despejado a esa distancia: el jefe no se presenta detrás de un tambor.
function lugarDespejado(Z,cerca=0){
 let mejor=cerca,nota=-1e9;
 for(let X=-4.4;X<=4.4;X+=.4){
  const a=proj(X,0,Z);let libre=2;
  for(const v of [...covers.filter(v=>v.hp>0),...drums.filter(b=>b.boom===undefined)]){
   if(v.Z>Z+.3)continue;
   const p=proj(v.X,0,v.Z);libre=Math.min(libre,(Math.abs(p.x-a.x)-(v.d?.w??1)*.5*p.s)/a.s);
  }
  const n=Math.min(libre,.75)*10-Math.abs(X-cerca)*.5;if(n>nota){nota=n;mejor=X}
 }
 return mejor;
}
function presentarSoldado(clave,f,{X=f.X,Z=f.Z,paso,fin}={}){
 f.ficha=clave;f.vis=1;
 if(state==='play'&&!vistos.has(clave)){X=lugarDespejado(Z,X);f.X=X+(X<0?-1.4:1.4);f.feet.forEach((o,i)=>{o.X=f.X+(i?.2:-.2);o.Z=f.Z})}
 return presentarMision(clave,{solo:f,vale:()=>!f.dead&&foes.includes(f),
  punto(){const p=proj(f.X,1.02*f.size,f.Z);return {x:p.x,y:p.y,z:clamp(470/(1.95*f.size*p.s),1.5,3.3)}},
  paso(dt,t,en){
   f.age+=dt;f.recoil=f.muzzle=f.flash=0;f.leanV=f.lean=0;f.yaw=0;
   if(t<1.3)go(f,X,Z,2.2,dt);else{f.vx=damp(f.vx,0,12,dt);f.vz=damp(f.vz,0,12,dt)}
   f.h=damp(f.h,.87*f.size,12,dt);f.gun=damp(f.gun,.5,8,dt);
   if(Math.random()<dt*22)puff('smoke',f.X+rand(-2.2,2.2),rand(.1,.9),f.Z+rand(.4,1.4),{vx:rand(-.5,.5),vy:rand(.1,.5),r:rand(.3,.7),gr:.9,life:rand(.8,1.6),a:.35});
   paso?.(dt,t,en);gait(f,dt,true);
  },fin
 });
}
// Si el presentado desaparece en plena entrada, la cámara lo suelta.
const sigueEnPie=q=>!q.m?.vale||!!q.m.vale();
function pasoCine(dt){
 const q=cine,f=q.f,era=q.t;q.t+=dt;time+=dt;const t=q.t,en=m=>era<m&&t>=m;
 camera(dt);shake=damp(shake,0,5,dt);
 if(q.m){
  if(!sigueEnPie(q)){terminarCine();return}
  q.m.paso?.(dt,t,en);for(const o of foes)poseFoe(o);stepFx(dt);
  if(t>=q.k.T)terminarCine();
  return;
 }
 f.age+=dt;f.recoil=f.muzzle=f.flash=0;
 if(f.kind==='jefe'){
  if(en(.02)){nextLight=.55;SFX.propulsor(0)}
  if(t<.95){
   f.alto=19*(1-(clamp(t-.3,0,.65)/.65)**2);f.h=.95;f.gun=.5;
   if(t>.35&&Math.random()<dt*60)puff('fire',f.X+rand(-.3,.3),f.alto+.6,f.Z+.1,{vy:2.4,r:.3,gr:.5,life:.3,a:.8});
  }
  if(en(.95)){
   f.alto=0;f.h=.5;shake=1.25;lightning=1;SFX.entrada();aterrizar(f,1.4);
   for(let i=0;i<22;i++){const a=i/22*TAU;puff('dust',f.X+Math.cos(a)*.5,rand(.05,.4),f.Z+Math.sin(a)*.4,{vx:Math.cos(a)*rand(2.4,4.4),vy:rand(.1,.9),vz:Math.sin(a)*1.4,r:rand(.3,.6),gr:rand(1,1.8),life:rand(.9,2),a:.6})}
  }
  if(t>=.95){ // rodilla en tierra; después se incorpora y se le encienden las luces
   const u=smooth((t-1.75)/.75);f.h=lerp(.64,.87*f.size,u);f.gun=lerp(1,.05,u);f.lean=.05*(1-u);f.encendido=smooth((t-1.95)/.35)*(t<2.3&&Math.sin(t*60)<0?.3:1);
   if(en(1.95))SFX.reactor(0);
   if(en(2.55)){lightning=.8;SFX.thunder();for(const s of[-1,1])for(let i=0;i<5;i++)puff('smoke',f.X+s*.6,1.5,f.Z,{vx:s*rand(.6,1.8),vy:rand(.2,.9),r:.14,gr:.8,life:1,a:.5})}
  }
 }else{
  if(t<1.15){go(f,...f.way[0],2.3,dt);f.h=damp(f.h,.87*f.size,12,dt);f.gun=.3}
  else{f.vx=damp(f.vx,0,12,dt);f.vz=damp(f.vz,0,12,dt);f.senal=true;f.thr=t<2.5?Math.min(.54,(t-1.15)*1.5):Math.min(.95,.54+(t-2.5)*1.1);f.gun=0}
  if(Math.random()<dt*26)puff('smoke',f.X+rand(-2.4,2.4),rand(.1,1),f.Z+rand(.4,1.4),{vx:rand(-.5,.5),vy:rand(.1,.5),r:rand(.3,.7),gr:.9,life:rand(.8,1.6),a:.4});
  if(en(.05))SFX.wave();if(en(1.55)){SFX.silbato(0);lightning=.55}
 }
 f.yaw=0;f.leanV=0;gait(f,dt,true);for(const o of foes)poseFoe(o);stepFx(dt);
 if(t>=q.k.T||f.dead)terminarCine();
}
function terminarCine(){
 const q=cine,f=q?.f;cortarCine();
 if(q?.m){q.m.fin?.();return}
 if(!f)return;
 f.alto=0;f.thr=-1;f.senal=false;f.encendido=1;f.lean=0;f.h=.87*f.size;
 if(f.kind==='jefe'){if(f.accion==='entrada')orden(f,'entrada',.5)}else{f.way=[[f.X,f.Z]];ordenDeAtaque(f)}
}
function camaraCine(){ // va dentro de la transformación del mundo
 if(!cine||window.reducedMotion||!sigueEnPie(cine))return;
 const f=cine.f,u=aceCine(),p=f?proj(f.X,1.02*f.size,f.Z):cine.m.punto();
 const z=lerp(1,(f?clamp(470/(1.95*f.size*p.s),1.5,3.3):p.z)*(1+.05*cine.t),u);
 // el fondo siempre llena la pantalla, aunque el enemigo esté contra un borde
 const tx=clamp(lerp(p.x,1060,u),1600-z*(1660-p.x),z*(p.x+60)),ty=clamp(lerp(p.y,455,u),900-z*(935-p.y),z*(p.y+35));
 c.translate(tx,ty);c.scale(z,z);c.translate(-p.x,-p.y);
}
// Retrato de historieta sobre el nombre. Cada cara es una celda de la hoja de 3 × 2.
let tramaCara;
function retratoCine(k,e,v){
 const quieto=window.reducedMotion,im=IMG.retratos,L=im.width/3,H=im.height/2;
 const corre=quieto?0:(1-e)*-560,w=388,h=356,x=84+corre,y=146,zoom=quieto?1:1.1-.02*cine.t;
 const marco=(m,dx=0,dy=0)=>{c.beginPath();c.moveTo(x+46-m+dx,y-m+dy);c.lineTo(x+w+m+dx,y-14-m+dy);c.lineTo(x+w-42+m+dx,y+h+m+dy);c.lineTo(x-14-m+dx,y+h+12+m+dy);c.closePath()};
 c.save();c.globalAlpha=v;
 c.fillStyle='#03060c';marco(9,13,15);c.fill();
 c.fillStyle=k.luz;marco(9,7,7);c.fill();
 c.fillStyle='#f4ead2';marco(7);c.fill();
 marco(0);c.clip();
 const s=(w+70)*zoom,m=L*.03;
 c.drawImage(im,k.cara%3*L+m,(k.cara/3|0)*H+m,L-2*m,H-2*m,x+w/2-s/2,y+h/2-s/2-4,s,s);
 tramaCara??=mk(7,7,g=>{g.fillStyle='#0008';g.beginPath();g.arc(3.5,3.5,1.2,0,TAU);g.fill()});
 c.globalAlpha=v*.3;c.fillStyle=c.createPattern(tramaCara,'repeat');c.fillRect(x-60,y-30,w+120,h+60);
 c.restore();
}
function drawCine(){
 if(!cine)return;const q=cine,k=q.k,u=aceCine(),h=92*u;
 tint(640,'2,4,10',.45*u);c.fillStyle='#03050a';c.fillRect(0,0,1600,h);c.fillRect(0,900-h,1600,h);
 const v=clamp((q.t-k.en)/.28,0,1)*clamp((k.T-q.t)/.25,0,1);if(v<=0)return;
 const e=1-(1-v)**3,px=96-(window.reducedMotion?0:(1-e)*420);
 if(k.cara!==undefined)retratoCine(k,e,Math.min(1,v*2));
 c.save();c.globalAlpha=.8*e;const g=c.createLinearGradient(0,0,860,0);g.addColorStop(0,'#050a14f2');g.addColorStop(.7,'#050a14b0');g.addColorStop(1,'#050a1400');c.fillStyle=g;
 c.beginPath();c.moveTo(0,536);c.lineTo(880*e,520);c.lineTo(820*e,742);c.lineTo(0,758);c.fill();
 c.globalAlpha=e;c.textAlign='left';c.fillStyle=k.luz;c.beginPath();c.moveTo(px-34,562);c.lineTo(px-20,562);c.lineTo(px-32,722);c.lineTo(px-46,722);c.fill();
 c.font='bold 21px Consolas,monospace';c.fillText(k.alias.split('').join(' '),px,569,560);
 c.font="italic 112px Impact,'Arial Narrow',sans-serif";c.lineJoin='round';c.lineWidth=16;c.strokeStyle='#03060cdd';c.strokeText(k.nombre,px-4,688,700);c.fillStyle='#fff6df';c.fillText(k.nombre,px-4,688,700);
 c.globalAlpha=e*clamp((q.t-k.en-.25)/.3,0,1);c.font='600 25px system-ui,sans-serif';c.fillStyle='#e6edf5';c.shadowColor='#000';c.shadowBlur=6;c.fillText(k.dato,px,728,700);c.restore();
 if(v<1&&q.t<k.en+.3&&!window.reducedMotion)add(()=>{c.globalAlpha=(1-v)*.5;c.fillStyle=k.luz;c.fillRect(0,600,1600*(1-v),64);c.globalAlpha=1});
}
