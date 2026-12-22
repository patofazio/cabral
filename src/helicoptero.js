'use strict';
/* Helicóptero de la Legión. Nueve vistas exactas pintadas sobre una guía 3D (herramientas/render_torreta.mjs).
   Los puntos de interés (faro, motores, cañón) salen del mismo modelo, así que la luz, las balas y los
   impactos coinciden siempre con el dibujo. Las palas se dibujan acá. */
const Helicoptero=(()=>{
 const ALA=2.5,PASO=Math.PI/16; // metros por unidad del modelo · radianes entre vistas
 let h=null,cohes=[],alCaer=null;
 const quitar=()=>{h=null;cohes=[];alCaer=null};
 function entrar(fn){
  alCaer=fn;cohes=[];
  h={X:-25,Y:7.5,Z:18.5,vx:0,meta:-3,ang:1.2,giro:0,rotor:0,motor:130,max:130,faro:14,
   st:'entra',t:0,espera:1.2,foco:-300,fijo:0,larga:0,rafaga:0,ciclo:0,flash:0,golpe:0,ruido:0,abierto:0,fase:1,doble:false};
 }
 function pose(){
  const p=proj(h.X,h.Y,h.Z),a=clamp(Math.abs(h.ang),0,Math.PI/2),paso=a/PASO,i=Math.min(8,Math.floor(paso));
  return {x:p.x,y:p.y,s:p.s*ALA,a,d:h.ang<0?-1:1,i,f:paso-i,banca:window.reducedMotion?0:clamp(h.vx*.028,-.22,.22)};
 }
 // Punto del modelo llevado a la pantalla: x lateral, y alto, z hacia la nariz. La guía mira 0,17 rad desde abajo.
 function punto(X,Y,Z){
  const p=pose(),co=Math.cos(p.a),si=Math.sin(p.a),u=X*co+Z*si,w=Z*co-X*si;
  const dx=p.d*u*p.s,dy=(-Y*.985+w*.167)*p.s,cb=Math.cos(p.banca),sb=Math.sin(p.banca);
  return {x:p.x+dx*cb-dy*sb,y:p.y+dy*cb+dx*sb};
 }
 const lampara=()=>punto(-.13,-.30,.82),motores=()=>[punto(-.2,.36,-.3),punto(.2,.36,-.3)],canon=()=>punto(0,-.34,1.5);
 const atacable=()=>!!h&&h.st!=='cae';
 // ───────── vuelo y ataques ─────────
 function paso(dt){
  pasoCohetes(dt);
  if(!h)return;
  h.t+=dt;h.rotor+=dt*(h.st==='cae'?16:27);h.golpe=Math.max(0,h.golpe-dt*4);h.flash-=dt;h.abierto=Math.max(0,h.abierto-dt);h.espera-=dt;
  if((h.ruido-=dt)<=0){h.ruido=.098;SFX.helice(panOf(h.X),h.st==='cae'?.8:1)}
  if(h.st==='cae'){caer(dt);return}
  // Se desplaza de lado y el morro vuelve solo hacia Cabral.
  const falta=h.meta-h.X,lim=h.st==='pasada'?15:h.st==='entra'?13:5.5;
  h.vx=damp(h.vx,clamp(falta*1.5,-lim,lim),2,dt);h.X+=h.vx*dt;
  h.Y=damp(h.Y,(h.st==='pasada'?5.1:5.9)+(window.reducedMotion?0:.28*Math.sin(h.t*1.3)),1.6,dt);
  const apunta=h.st==='foco'||h.st==='rafaga',mira=Math.atan2(nearX(apunta?h.foco:x)-h.X,h.Z-NEARZ);
  const rumbo=Math.abs(h.vx)>4?clamp(h.vx/9,-1.35,1.35):mira;
  h.ang+=clamp(rumbo-h.ang,-dt*1.9,dt*1.9);
  const dano=1-h.motor/h.max;
  if(dano>.35&&Math.random()<dt*(6+18*dano)){
   const m=pick(motores());puff('smoke',worldX(m.x,h.Z),worldY(m.y,h.Z),h.Z-.2,{vx:-h.vx*.25,vy:1,r:.4,gr:1.1,life:1.7,a:.7});
  }
  switch(h.st){
   case 'entra':if(Math.abs(falta)<1.5){h.st='ronda';h.espera=.8}break;
   case 'ronda':
    if(h.espera>0||Math.abs(mira-h.ang)>.12)break;
    decidir(dano);break;
   case 'pasada':
    if(Math.abs(falta)<2){h.st='ronda';h.espera=1.4;h.meta=clamp(-h.X*.3,-5,5)}
    else if(h.espera<=0&&Math.abs(h.X)<11){h.espera=.36;lanzar(clamp(800+h.X*62,200,1400),1.15)}
    break;
   case 'foco':perseguir(dt,dano);break;
   case 'rafaga':
    h.foco+=clamp(x-h.foco,-190*dt,190*dt);
    if(h.espera>0)break;
    h.espera=.075;h.flash=.06;tirar();
    if(--h.rafaga<=0)descansar();
    break;
   case 'cohetes':
    if(h.espera>0)break;
    h.espera=.34;lanzar(clamp(x+(h.rafaga%2?1:-1)*rand(20,150)+velX*.35,minX(),maxX()),1.45);
    if(--h.rafaga<=0)descansar();
    break;
  }
 }
 function decidir(dano){
  const turno=h.ciclo++%3;
  if(turno===2&&dano>.3){h.st='pasada';h.meta=h.X>0?-14:14;h.espera=.5;SFX.alertaDerrumbe()}
  else if(turno===1){h.st='cohetes';h.rafaga=dano>.5?4:3;h.espera=.5;SFX.alertaDerrumbe()}
  else{h.st='foco';h.fijo=h.larga=0;h.foco=h.X<0?-100:1700}
 }
 // El faro persigue a Cabral y tarda en fijarlo. Rodar lo despega.
 function perseguir(dt,dano){
  const vel=(h.faro>0?640:360)*(1+.35*dano),encima=Math.abs(h.foco-x)<70&&roll<=0,antes=h.fijo;
  h.foco+=clamp(x-h.foco,-vel*dt,vel*dt);
  h.fijo=clamp(h.fijo+(encima?dt/(1.15*dif().reaccion):-dt*1.6),0,1);
  if(Math.floor(h.fijo*5)>Math.floor(antes*5))SFX.lock(panOf(h.X));
  if(h.fijo>=1){h.st='rafaga';h.rafaga=16;h.espera=.1}
  else if((h.larga+=dt)>6)descansar();
 }
 function tirar(){
  const b=canon(),Z=h.Z-3;
  shots.push({X:worldX(b.x,Z),Y:worldY(b.y,Z),Z,target:h.foco+rand(-1,1)*(h.faro>0?85:190),t:0,dmg:7,speed:2.6,gy:0,vehiculo:true});
  SFX.foe(panOf(h.X),7);
 }
 // Después de atacar, los motores recalentados quedan al rojo: es cuando más daño reciben.
 function descansar(){
  // En la última fase encadena dos ataques antes de quedar expuesto.
  if(h.fase===3&&!h.doble){h.doble=true;h.st='cohetes';h.rafaga=3;h.espera=.7;SFX.alertaDerrumbe();return}
  h.doble=false;
  h.st='ronda';h.abierto=2.6;h.espera=2.3*dif().reaccion;
  h.meta=clamp(h.X+pick([-1,1])*rand(3,6),-7.5,7.5);if(Math.abs(h.meta-h.X)<2)h.meta=-h.X;
 }
 function lanzar(gx,T){
  const b=punto(pick([-1,1])*.56,-.24,.35);
  cohes.push({gx,x0:b.x,y0:b.y,x:b.x,y:b.y,t:0,T,humo:0});SFX.cohete(panOf(h.X));h.flash=.05;
 }
 // Cohete suelto contra el parapeto, para otros lanzadores.
 function cohete(x0,y0,gx,T,pan){cohes.push({gx,x0,y0,x:x0,y:y0,t:0,T,humo:0});SFX.cohete(pan)}
 function pasoCohetes(dt){
  for(const k of cohes){
   k.t+=dt/k.T;const u=Math.min(1,k.t),px=nearPx(k.gx);
   k.x=lerp(k.x0,px,u*u*.4+u*.6);k.y=lerp(k.y0,738,u*u);
   if((k.humo-=dt)<=0){k.humo=.02;const Z=lerp(16,2.8,u);puff('smoke',worldX(k.x,Z),worldY(k.y,Z),Z,{r:.04+.017*Z,gr:.12*Z,life:.6,a:.5})}
   if(k.t<1)continue;
   k.fin=true;nearBoom(px,738);SFX.boom(clamp((k.gx-x)/500,-1,1),.8);shake=Math.max(shake,.5);
   if(Math.abs(k.gx-x)<125&&roll<=0)wound(20*(protegido()?.55:1),k.gx-x);
   const i=tramo(k.gx),antes=sacos[i];if(antes){sacos[i]--;reventarSacos(i,antes)}
  }
  cohes=cohes.filter(k=>!k.fin);
 }
 // ───────── daño y caída ─────────
 function danar(n){
  if(!atacable())return;
  h.motor=Math.max(0,h.motor-n);h.golpe=.14;
  if(h.motor>0){
   const f=h.motor>h.max*.66?1:h.motor>h.max*.33?2:3;
   if(f>h.fase){h.fase=f;Jefes.fase(f===2?'…me dieron en un motor. Voy a hacer una pasada…':'…pierdo aceite. ¡Descarguen todo lo que queda!…')}
   return;
  }
  const p=motores()[0];boomFx(worldX(p.x,h.Z),worldY(p.y,h.Z),h.Z-.4,1.6);
  h.st='cae';h.t=0;h.vy=1.2;h.vx=clamp(h.vx,-3,3)||pick([-1.5,1.5]);if(h.X*h.vx>12)h.vx*=-1;
  cohes=[];SFX.boom(panOf(h.X),1.1);shake=Math.max(shake,.55);
  points+=Math.round(1200*dif().puntos);charge(25);
  stat.kills++;Jefes.remate('helicoptero',{X:h.X,Y:h.Y,Z:h.Z});
  Misiones.hablar('¡Le diste! ¡Se cae! El Capitán saltó antes.','ACOSTA',true,true);
 }
 function caer(dt){
  h.giro+=dt*(2+h.t*5);h.ang=Math.asin(Math.sin(h.giro)); // gira como un trompo
  h.vy-=4.6*dt;h.Y+=h.vy*dt;h.X+=h.vx*dt;h.Z=damp(h.Z,18.6,1.5,dt);
  for(let i=0;i<2;i++)if(Math.random()<dt*32){
   puff('smoke',h.X+rand(-.8,.8),h.Y+.6,h.Z-.2,{vy:1.6,r:rand(.5,.8),gr:1.4,life:rand(1.4,2.3),a:.8});
   puff('fire',h.X+rand(-.6,.6),h.Y+.5,h.Z-.3,{vy:1.2,r:rand(.35,.6),gr:.9,life:.5,a:.7});
  }
  if(h.Y>.9)return;
  const r={X:h.X,Z:18.6,d:h.vx<0?-1:1,edad:0},fn=alCaer;h=null;
  Columna.explotar({X:r.X,Z:r.Z,d:r.d,tipo:2});shake=1;
  for(let i=0;i<10;i++)puff('dust',r.X+rand(-3,3),.4,r.Z-.5,{vx:rand(-3,3),vy:rand(.2,1),r:.7,gr:2,life:rand(1,2),a:.5});
  fn?.(r);
 }
 function zona(px,py){
  if(!atacable())return null;
  const p=pose();
  if(h.faro>0){const f=lampara();if(Math.hypot(px-f.x,py-f.y)<p.s*.15+7)return 'faro'}
  if(motores().some(m=>Math.hypot(px-m.x,(py-m.y)*1.3)<p.s*.36+6))return 'motor';
  const dx=(px-p.x)*p.d/p.s,dy=(py-p.y)/p.s,largo=Math.sin(p.a);
  return dx>-2.7*largo-.35&&dx<1.45*largo+.4&&Math.abs(dy)<.6?'chapa':null;
 }
 function impacto(px,py){
  const z=zona(px,py);if(!z)return false;
  const X=worldX(px,h.Z),Y=worldY(py,h.Z),poder=weapon().power*(1+.2*pk.perfora)*(furyT>0?2:1);
  hitFx('metal',X,Y,h.Z-.5);SFX.impact('metal',panOf(X));stat.hits++;hit=.12;marca='impacto';
  if(z!=='faro'){danar(poder*(z==='motor'?h.abierto>0?1.5:1:.35));return true}
  h.faro-=poder;
  if(h.faro<=0){boomFx(X,Y,h.Z-.4,.5);SFX.vidrio(panOf(X),1);Misiones.hablar('Le reventaste el faro. Ahora tira a ciegas.','ACOSTA',true)}
  return true;
 }
 // El apoyo aéreo también lo alcanza.
 const onda=X=>{if(h&&Math.abs(h.X-X)<4.5)danar(bombardeando?7:2)};
 const blancos=()=>atacable()?[{Z:h.Z,heli:true,centro:motores()[1],blanco:impacto,contiene:(px,py)=>!!zona(px,py)}]:[];
 // ───────── dibujo ─────────
 function palas(p){
  const m=punto(0,.83,-.18),R=p.s*2.35,k=.16;
  c.save();c.translate(m.x,m.y);c.rotate(p.banca);c.scale(1,k);
  const g=c.createRadialGradient(0,0,R*.1,0,0,R);
  g.addColorStop(0,'rgba(20,26,38,.05)');g.addColorStop(.8,'rgba(24,32,46,.34)');g.addColorStop(1,'rgba(150,175,205,.10)');
  c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,TAU);c.fill();
  c.strokeStyle='rgba(168,196,226,.28)';c.lineWidth=2.5;c.beginPath();c.arc(0,0,R*.985,0,TAU);c.stroke();
  // Dos palas insinuadas, con estela.
  for(let i=0;i<2;i++)for(let j=0;j<4;j++){
   const a=h.rotor+i*Math.PI-j*.09;
   c.strokeStyle='rgba(12,16,24,'+(.62-j*.15)+')';c.lineWidth=p.s*.2;
   c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*R,Math.sin(a)*R);c.stroke();
  }
  c.restore();
  const q=punto(.1,.58,-2.62);
  c.save();c.translate(q.x,q.y);c.scale(Math.max(.12,Math.sin(p.a)),1);c.fillStyle='rgba(24,32,46,.4)';c.beginPath();c.arc(0,0,p.s*.26,0,TAU);c.fill();c.restore();
 }
 function dibujar(){
  const p=pose(),q=p.s,f=smooth((p.f-.3)/.4),g=proj(h.X,0,h.Z),cuerpo=i=>cuadroHoja('heli',i,p.x,p.y,q,p.d,p.banca*p.d);
  spr(GLOW.negro,g.x,g.y,q*3.6,q*.5,.5);
  cuerpo(p.i);
  if(f>.04&&p.i<8){c.save();c.globalAlpha=f;cuerpo(p.i+1);c.restore()}
  if(h.golpe>0)add(()=>{c.globalAlpha=h.golpe*2.4;cuerpo(p.i);c.globalAlpha=1});
  palas(p);
  const dano=1-h.motor/h.max,late=window.reducedMotion?.9:.8+.2*Math.sin(h.t*13);
  add(()=>{
   for(const m of motores()){
    if(h.abierto>0){spr(GLOW.naranja,m.x,m.y,q*1.15*late,q*.75*late,.9);spr(GLOW.oro,m.x,m.y,q*.5,q*.34,.85)}
    else spr(GLOW.calor,m.x,m.y,q*.55,q*.4,.3+.3*dano);
    if(dano>.55)for(let i=0;i<2;i++)spr(PUFF.fire[i],m.x+rand(-3,3),m.y-q*.14,q*(.3+.35*dano),q*(.42+.4*dano)*late,.8);
   }
   if(h.flash>0){const b=h.st==='rafaga'?canon():punto(.56,-.24,.35);spr(pick(FLASH),b.x,b.y,q*.75,q*.75,1,rand(0,TAU));spr(GLOW.calor,b.x,b.y,q*1.8,q*1.4,.6)}
   if(h.t%1.1<.5){const r=punto(0,-.1,-2.6);spr(GLOW.rojo,r.x,r.y,20,20,.95)}
  });
 }
 // Haz del faro hasta el parapeto. Se cierra y se pone rojo al fijar el blanco.
 function haz(){
  if(h.st==='cae'||h.faro<=0)return;
  const f=lampara(),busca=h.st==='foco'||h.st==='rafaga',px=busca?nearPx(h.foco):f.x+h.ang*260,py=busca?742:560;
  const w=busca?lerp(150,82,h.st==='rafaga'?1:h.fijo):130,rojo=h.st==='rafaga'||h.st==='foco'&&h.fijo>.72;
  const col=rojo?'255,120,92':'255,238,196',a=busca?.34:.13;
  add(()=>{
   const g=c.createLinearGradient(f.x,f.y,px,py);
   g.addColorStop(0,'rgba('+col+','+a*1.7+')');g.addColorStop(.5,'rgba('+col+','+a*.6+')');g.addColorStop(1,'rgba('+col+','+a*.8+')');
   c.fillStyle=g;c.beginPath();c.moveTo(f.x-4,f.y);c.lineTo(f.x+4,f.y);c.lineTo(px+w,py);c.lineTo(px-w,py);c.fill();
   spr(GLOW.oro,f.x,f.y,busca?95:62,busca?80:54,.95);
   if(busca){c.fillStyle='rgba('+col+',.2)';c.beginPath();c.ellipse(px,py,w,w*.2,0,0,TAU);c.fill()}
  });
  if(h.st==='foco'&&h.fijo>0){c.strokeStyle=rojo?'#ff6a4c':'#ffe9b8';c.lineWidth=3.5;c.beginPath();c.ellipse(px,py,w,w*.2,0,-Math.PI/2,-Math.PI/2+TAU*h.fijo);c.stroke()}
 }
 function frente(){
  c.save();
  if(h)haz();
  for(const k of cohes){
   zonaPeligro(k.gx,125,k.t);
   const s=lerp(9,46,k.t*k.t),a=Math.atan2(738-k.y0,nearPx(k.gx)-k.x0);
   c.save();c.translate(k.x,k.y);c.rotate(a);c.fillStyle='#1b1f26';c.fillRect(-s,-s*.16,s*1.5,s*.32);
   c.fillStyle='#b5321f';c.beginPath();c.moveTo(s*.5,-s*.16);c.lineTo(s*.95,0);c.lineTo(s*.5,s*.16);c.fill();c.restore();
   add(()=>{const u=k.x-Math.cos(a)*s,v=k.y-Math.sin(a)*s;spr(GLOW.oro,u,v,s*2,s*2,1);spr(GLOW.calor,u,v,s*4.5,s*4.5,.7)});
  }
  c.restore();
 }
 function aviso(){
  if(cohes.some(k=>Math.abs(k.gx-x)<125))return 'COHETES · '+boton('rodar')+' · RODÁ';
  if(h?.st==='foco'&&h.fijo>.35)return 'EL FARO TE SIGUE · '+boton('rodar')+' · RODÁ';
 }
 return {cohete,entrar,quitar,paso,pose,onda,blancos,frente,aviso,danar,objetos:()=>h?[[h.Z,dibujar]]:[],punto,
  get estado(){return h},get vivo(){return atacable()},get activo(){return !!h||cohes.length>0},get vida(){return h?h.motor/h.max:0},get recalentado(){return !!h&&h.abierto>0}};
})();
