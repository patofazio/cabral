'use strict';
/* Lo que el enemigo entiende de vos: si estás quieto, escondido, recargando o corriendo. Con eso eligen cobertura,
   por dónde asomarse, cuándo esquivar y a dónde apuntar. También está acá el capitán, que los coordina. */
let velX=0,quietud=0,escondido=0,xAntes=800,recargaba=false,ordenT=0;
let avanceDisponible=true;
function limpiarTactica(){Escuadra.limpiar();velX=quietud=escondido=ordenT=0;xAntes=x;recargaba=false;avanceDisponible=true}

// Un soldado por oleada, después de su primera ráfaga. Sale por un costado
// de su cobertura y se acerca a pie. Conserva su puesto para la retirada.
function intentarAvance(f){
 if(!avanceDisponible||wave===1&&round===1||boss||camion||f.kind!=='soldado'||!f.peeks)return false;
 const v=f.cv,lado=v.X>0?-1:1;
 const salida=v.X+lado*(v.d.w/2+.38),z=sc.img==='alto'?8.5:6;
 if(Math.abs(salida)>5.6||v.Z<z+.6)return false;
 // Con la cámara centrada queda entre los medidores de vida y munición.
 const destino=clamp(salida,-2.35,2.35);
 // Descartar recorridos cortados por otra barricada.
 if(covers.some(o=>{
  if(o===v||o.hp<=0||o.Z>v.Z||o.Z<z)return false;
  const paso=lerp(destino,salida,(o.Z-z)/(v.Z-z));
  return Math.abs(paso-o.X)<o.d.w/2+.2;
 }))return false;
 avanceDisponible=false;
 f.st='avance';f.way=[[salida,v.Z+.5],[salida,v.Z-.4],[destino,z]];
 f.vuelta=[[salida,v.Z-.4],[salida,v.Z+.5],[v.X+v.d.hide[0],v.Z+.55]];
 f.tm=.62*dif().reaccion;f.burst=3;f.next=0;f.espera=0;
 Escuadra.cubrir(f);
 return true;
}
function avanzarSoldado(f,dt){
 if(f.espera>0){f.espera-=dt;go(f,f.X,f.Z,0,dt);return{H:Math.max(.05,f.cv.d.hide[1]-.88),L:0,gun:.6}} // ya gritó: espera a que lo cubran
 const w=f.way[0];
 if(w){
  if(camionTapa(f))go(f,f.X,f.Z,0,dt);
  else if(go(f,...w,f.k.speed,dt)<.24)f.way.shift();
  return {H:.8,L:clamp(f.vx*.05,-.2,.2),gun:.42};
 }
 go(f,f.X,f.Z,0,dt);
 if(!waiting()&&f.stag<=0&&take(f)&&(f.tm-=dt)<=0&&(f.next-=dt)<=0){
  shootAt(f,x+rand(-95,95)*dif().punteria,foeDmg());f.next=.15;
  if(!--f.burst){release(f);f.peeks=0;f.st='run';f.way=f.vuelta}
 }
 return {H:.72,L:0,gun:0};
}
// ───────── nadie ataca desde donde no lo podés ver ─────────
// La pantalla va de 0 a 1600. En primera persona el cuadro se corre con vos, así que un costado puede quedar afuera.
const BORDE=48;
const enCuadro=(X,Z,margen=BORDE)=>{const px=proj(X,1,Z).x;return px>margen&&px<1600-margen};
const aLaVista=f=>f.pose?f.pose.px>BORDE&&f.pose.px<1600-BORDE:enCuadro(f.X,f.Z);
const coberturaALaVista=v=>v.d.peek.some(p=>enCuadro(v.X+p[0],v.Z,BORDE+22));
// Deja la cobertura y entra caminando hasta un lugar donde se le puede tirar.
function entrarEnCuadro(f){
 release(f);leave(f);f.thr=-1;f.lock=0;f.burst=0;f.cubre=false;f.st='run';f.ciego=0;f.apuro=1.2;
 f.way=[[worldX(clamp(proj(f.X,1,f.Z).x,rand(170,330),1600-rand(170,330)),f.Z),f.Z]];
}
function vigilarCuadro(f,dt){
 if(f.k.big||f.tarea||!['hide','peek','throw','open'].includes(f.st)||aLaVista(f)){f.ciego=0;return}
 f.ciego=(f.ciego||0)+dt;
 if(f.st==='open')return entrarEnCuadro(f);
 // La granada que ya salió de la mano sigue su curso; el resto del ataque se corta.
 if(f.st!=='hide'){release(f);f.thr=-1;f.lock=0;f.burst=0;f.st='hide'}
 f.tm=Math.max(f.tm,.3);
 if(f.ciego>1.2){
  if(freeCovers().some(v=>v!==f.cv&&coberturaALaVista(v))&&relocate(f)&&coberturaALaVista(f.cv))f.ciego=0;
  else entrarEnCuadro(f);
 }
}
const torpeza=()=>dif().reaccion>1?.5:1; // en Recluta piensan la mitad de rápido
const estaApuntado=f=>{const p=f.pose;return!!p&&keys.has('fire')&&Math.abs(aim.x-p.px)<p.r*1.25&&aim.y>p.hy-p.hr*1.4&&aim.y<p.gy};
// Adónde vas a estar cuando llegue la bala. Cada ráfaga adivina solo una parte del recorrido.
const anticipar=(tiempo=.57,fe=Math.random()*Math.min(.8,.1+wave*.09)*torpeza())=>clamp(x+clamp(velX,-560,560)*tiempo*fe,minX(),maxX());
function pasoTactica(dt){
 if(dt<=0)return;
 Escuadra.paso(dt);velX=damp(velX,(x-xAntes)/dt,9,dt);xAntes=x;ordenT=Math.max(0,ordenT-dt);
 quietud=Math.abs(velX)<45?quietud+dt:0;escondido=protegido()&&!asomado()?escondido+dt:0;
 const rec=reload>0||recalentada;
 if(rec&&!recargaba)for(const f of foes)if(!f.dead&&f.st==='hide'&&f.tm>.4&&Math.random()<Math.min(.65,.2+wave*.06)*torpeza())f.tm=rand(.12,.5); // escucharon el cargador, o el vapor
 recargaba=rec;
 if(escondido>2.7&&!waiting()){ // si no salís, te van a buscar
  escondido=.4;const quietos=foes.filter(f=>!f.dead&&f.cv&&f.st==='hide');
  const g=quietos.find(f=>f.kind==='granadero')||(wave>1?quietos.find(f=>f.kind==='soldado'):null);
  if(g){g.nadeCd=0;g.tm=Math.min(g.tm,rand(.1,.4))}
  const a=pick(quietos.filter(f=>f!==g));if(a&&wave>1)relocate(a,true);
 }
 for(const n of nades)if(!n.foe&&n.st==='fly'&&n.t>.2)alertar(n,n.X1,n.Z1,3,Math.min(.7,.14+wave*.075)*torpeza());
 for(const k of cornisas)if(k.t>-.6&&k.t<.35)alertar(k,k.X,k.Z,1.7,.3);
}
function alertar(amenaza,X,Z,alcance,chance){
 const vio=amenaza.vio??=new Set();
 for(const f of foes){
  if(f.dead||vio.has(f)||f.k.big||f.st==='run'||Math.hypot(f.X-X,f.Z-Z)>alcance)continue;vio.add(f);
  if(Math.random()>chance)continue;
  const cv=f.cv,s=Math.sign(f.X-X)||pick([-1,1]);release(f);f.thr=-1;f.lock=0;f.apuro=1.4;
  if(!relocate(f)){f.st='run';f.way=[[f.X+s*3,f.Z+.5]];if(cv)f.way.push([cv.X+cv.d.hide[0],cv.Z+.55])}
 }
}
// Cobertura nueva: cerca, lejos de tu mira, abriendo el ángulo respecto de los demás y sin un barril por explotar al lado.
function mejorCobertura(f,libres,avanzar){
 const herido=f.hp<f.max*.5,costo=v=>{
  let k=Math.hypot(v.X-f.X,v.Z-f.Z)*.34+rand(0,1.7)-v.hp/v.max*.9;
  for(const o of foes)if(o!==f&&!o.dead&&o.cv&&Math.sign(o.cv.X)===Math.sign(v.X))k+=.75;
  if(Math.abs(proj(v.X,1,v.Z).x-aim.x)<150)k+=1.5;
  if(drums.some(b=>b.hp<3&&Math.hypot(b.X-v.X,b.Z-v.Z)<2.6))k+=5;
  if(!coberturaALaVista(v))k+=9; // de nada sirve cubrirse donde el jugador no llega a ver
  return k+(avanzar?v.Z*.42:herido?-v.Z*.22:0);
 };
 return libres.map(v=>[costo(v),v]).sort((a,b)=>a[0]-b[0])[0][1];
}
function porDondeAsomar(cv,ps){ // del lado donde no estás apuntando
 if(ps.length<2||Math.random()<.25)return pick(ps);
 const d=p=>Math.abs(proj(cv.X+p[0],1,cv.Z).x-aim.x);
 return[...ps].sort((a,b)=>d(b)-d(a))[Math.random()<.8?0:1];
}

// ───────── capitán ─────────
function ordenDeAtaque(f){
 ordenT=3.4;SFX.silbato(panOf(f.X));let g=0;
 for(const o of foes)if(!o.dead&&o!==f){if(o.st==='hide')o.tm=Math.min(o.tm,rand(.05,.55));if(o.kind==='granadero'&&g++<2)o.nadeCd=0}
}
function pensarCapitan(f,dt){
 if(!f.accion){f.escape=2.5;f.mando=rand(2.5,4.5);f.foco=0;f.lado=f.X>0?-1:1;f.destino=f.way[0]||[f.X,F/70];orden(f,'marcha',3.4)}
 f.tm-=dt;f.escape-=dt;f.mando-=dt;f.foco=estaApuntado(f)?f.foco+dt:Math.max(0,f.foco-dt);
 const a=f.accion,tropa=foes.some(o=>!o.dead&&o!==f);let H=.87,L=0,gun=.2;
 const nade=nades.some(n=>!n.foe&&n.st==='fly'&&n.t>.25&&Math.hypot(n.X1-f.X,n.Z1-f.Z)<2.8);
 if(f.escape<=0&&(f.foco>.55||nade)&&['marcha','aviso','pausa'].includes(a)){
  f.escape=rand(3.6,5)/torpeza();f.foco=0;f.lado=Math.abs(f.X)>2.6?-Math.sign(f.X):pick([-1,1]);
  f.destino=[clamp(f.X+f.lado*3,-5,5),clamp(f.Z+rand(-.8,.8),8.5,16)];orden(f,'esquiva',.55);SFX.roll();
 }else if(a==='marcha'||a==='esquiva'){
  const r=a==='esquiva',d=go(f,...f.destino,r?7.5:f.k.speed*1.35,dt);L=clamp(f.vx*.05,-.3,.3);H=r?.52:.86;
  if(d<.3||f.tm<=0){
   if(waiting())f.tm=.2;
   else if(f.mando<=0&&tropa){f.mando=rand(7,9.5);f.did=0;orden(f,'mando',1.25);Escuadra.elegir(f)}
   else if((protegido()||quietud>2)&&Math.random()<.45){orden(f,'arco',1);SFX.pin(panOf(f.X))}
   else{orden(f,'aviso',.75*dif().reaccion);SFX.lock(.3)}
  }
 }else{
  go(f,f.X,f.Z,0,dt);
  if(a==='mando'){
   const t=1.25-f.tm;f.senal=true;f.thr=Math.min(.55,t*1.3);gun=0;
   if(t>.6&&!f.did){f.did=1;Escuadra.ordenar(f)}
   if(f.tm<=0)orden(f,'aviso',.6);
  }else if(a==='arco'){
   const t=1-f.tm;if(f.thr<.63&&t>=.63)lob(f,0);if(wave>=6&&f.thr<.8&&t>=.8)lob(f,pick([-1,1])*300);
   f.thr=t;if(f.tm<=0)orden(f,'pausa',.9);
  }else if(a==='aviso'){
   gun=0;if(f.tm<=0&&!waiting()){f.burst=11;f.next=0;f.aimX=anticipar(.57,.7*torpeza())-f.lado*170;orden(f,'rafaga',3)}
  }else if(a==='rafaga'){ // barre de un lado al otro y te sigue
   gun=0;f.aimX+=f.lado*306*dt+clamp(x-f.aimX,-1,1)*120*dt;
   if((f.next-=dt)<=0){f.next=.1;shootAt(f,f.aimX+rand(-34,34)*dif().punteria,6+pressure()*1.7,1.75);if(!--f.burst)orden(f,'pausa',rand(1,1.5))}
  }else{
   H=.8;gun=.5;
   if(f.tm<=0){f.lado=f.X>0?-1:1;f.destino=[clamp(f.X+f.lado*rand(2.6,5),-4.6,4.6),F/rand(60,90)];orden(f,'marcha',2.8)}
  }
 }
 return{H,L,gun};
}
