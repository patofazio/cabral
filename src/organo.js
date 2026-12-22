'use strict';
/* El Órgano: camión lanzacohetes que cierra la defensa del Congreso.
   Se planta en la plaza y repite un ciclo que se puede leer: calienta los tubos, tira la salva y recarga.
   Mientras calienta, los tubos reciben más daño; si lo castigan lo suficiente la salva se traba y queda
   abierto. Con dos tercios de vida también le apunta a Cabral. En el último tercio cambia de lugar.
   Las medidas salen de la hoja de 860 × 420, con el ancla en el piso y la trompa hacia la izquierda. */
const Organo=(()=>{
 const LARGO=8.6,VIDA=150,Z=17.4,LUGARES=[2.6,-3.4,5.4,-.4];
 const BOCAS=[[372,18],[362,48],[350,80]],TUBOS=[[385,58],[812,168]],MARCO=[430,417];
 let o=null,restos=null,pedido=null;
 function quitar(){o=restos=pedido=null}
 function entrar(hacer){
  pedido=hacer;restos=null;
  o={X:19,Z,meta:LUGARES[0],lugar:0,v:0,st:'entra',t:0,T:1,vida:VIDA,max:VIDA,fase:1,ciclo:0,blanco:'congreso',castigo:0,
   umbral:22,salva:0,flash:0,golpe:0,cab:0,cabV:0,abierto:0,trabas:0,marcas:[]};
 }
 const vivo=()=>!!o;
 const medida=(a=o)=>{const p=proj(a.X,0,a.Z);return {x:p.x,y:p.y,s:p.s,q:p.s*LARGO/860}};
 // De la hoja a la pantalla, con el cabeceo de la suspensión.
 function punto([u,w]){
  const p=medida(),dx=(u-MARCO[0])*p.q,dy=(w-MARCO[1])*p.q,co=Math.cos(o.cab),si=Math.sin(o.cab);
  return {x:p.x+dx*co-dy*si,y:p.y+dy*co+dx*si};
 }
 const enMundo=(p,z=o.Z-.4)=>({X:worldX(p.x,z),Y:worldY(p.y,z),Z:z});
 const apuro=()=>[1,.92,.76][o.fase-1]*dif().reaccion;
 function calentar(){
  o.st='apunta';o.T=o.t=3.5*apuro();o.castigo=0;o.umbral=[21,24,27][o.fase-1];
  // Desde la segunda fase, una de cada dos salvas viene para Cabral.
  o.blanco=o.fase>1&&o.ciclo%2===1?'cabral':'congreso';o.ciclo++;
  SFX.cargaLaser(panOf(o.X),o.T*.9);
  if(o.blanco==='cabral')Misiones.hablar('¡Esa salva es para vos! Trabala o salí de ahí.','ACOSTA',true);
  else if(o.ciclo===1)Misiones.hablar('Carga los tubos. Pegale ahí antes de que tire y se traba.','ACOSTA',true);
 }
 function trabar(){
  o.st='trabado';o.t=2.9;o.abierto=2.9;o.trabas++;
  const p=enMundo(punto([560,95]));
  boomFx(p.X,p.Y,p.Z,1.15);SFX.boom(panOf(p.X),.9);shake=Math.max(shake,.4);o.cabV+=1.4;
  for(let i=0;i<14;i++)spark(p.X+rand(-1,1),p.Y,p.Z,5,'#ffc56a',.7);
  points+=Math.round(300*dif().puntos);Rachas.especial('SALVA TRABADA',3);
  herir(8);
  if(o&&o.trabas===1)Misiones.hablar('¡Se trabó! Está abierto, dale con todo.','SOSA',true);
 }
 function lanzar(){
  const b=punto(BOCAS[o.salva%3]),m=enMundo(b);o.salva--;o.flash=.12;o.cabV-=.55;
  SFX.cohete(panOf(o.X));SFX.boom(panOf(o.X),.32);shake=Math.max(shake,.16);
  const cola=enMundo(punto([842,175]));
  for(let i=0;i<9;i++)puff(i<3?'fire':'smoke',cola.X+rand(0,.6),cola.Y,cola.Z,{vx:rand(2,5),vy:rand(-.4,.9),r:.24,gr:1.5,life:rand(.5,1.2),a:.6});
  if(o.blanco==='congreso')pedido(m,o.salva);
  else Helicoptero.cohete(b.x,b.y,clamp(x+[-250,250,0,rand(-90,90)][o.salva%4]+velX*.3,minX(),maxX()),1.5,panOf(o.X));
 }
 function cambiarDeLugar(){o.lugar=(o.lugar+1)%LUGARES.length;o.meta=LUGARES[o.lugar]}
 function mover(dt){
  const falta=o.meta-o.X,antes=o.v;
  o.v=damp(o.v,clamp(falta*1.5,-6.4,4.2),3,dt);if(Math.abs(falta)<.05&&Math.abs(o.v)<.1)o.v=0;
  o.X+=o.v*dt;
  // Resorte de la caja: frenadas, retroceso de los cohetes y explosiones.
  o.cabV+=(-o.cab*90-o.cabV*7+clamp((o.v-antes)/Math.max(dt,.001),-14,14)*.03)*dt;
  o.cab=window.reducedMotion?0:clamp(o.cab+o.cabV*dt,-.07,.07);
  if(Math.abs(o.v)>1&&!window.reducedMotion&&Math.random()<dt*14)splash(o.X+rand(-2.8,2.8),o.Z-.3,5);
  return Math.abs(falta)<.25;
 }
 function humear(dt){
  const dano=1-o.vida/o.max;
  if(dano>.3&&Math.random()<dt*(4+15*dano)){
   const p=enMundo(punto(pick([[620,110],[250,190],[560,90]])));
   puff('smoke',p.X,p.Y,p.Z,{vx:rand(.1,.7),vy:rand(1.1,2),r:rand(.25,.45),gr:1.2,life:rand(1.2,2),a:.6});
   if(dano>.6)puff('fire',p.X,p.Y,p.Z,{vy:1.4,r:.28,gr:.8,life:.5,a:.7});
  }
 }
 function paso(dt){
  if(restos){
   restos.edad+=dt;
   if(Math.random()<dt*(restos.edad<6?16:4))puff('smoke',restos.X+rand(-2.6,2.6),rand(1.2,2.6),restos.Z-.1,{vy:rand(1.6,2.8),vx:rand(.2,.7),r:rand(.45,.75),gr:1.2,life:rand(1.8,2.8),a:.75});
   if(restos.edad<9&&Math.random()<dt*9)puff('fire',restos.X+rand(-2.3,2.3),rand(.9,2),restos.Z-.2,{vy:rand(1.2,2.2),r:rand(.35,.6),gr:.9,life:.6,a:.65});
  }
  if(!o)return;
  o.flash-=dt;o.golpe=Math.max(0,o.golpe-dt*4);o.abierto=Math.max(0,o.abierto-dt);
  const quieto=mover(dt);humear(dt);
  if(o.st==='entra'){if(quieto)calentar();return}
  if((o.t-=dt)>0)return;
  switch(o.st){
   case 'apunta':o.st='salva';o.salva=4;o.t=0;SFX.alertaDerrumbe();break;
   case 'salva':
    if(o.salva>0){lanzar();o.t=.3;break}
    o.st='recarga';o.t=1.5*apuro();if(o.fase===3)cambiarDeLugar();break;
   case 'trabado':o.st='recarga';o.t=.7*apuro();if(o.fase===3)cambiarDeLugar();break;
   case 'recarga':if(quieto)calentar();break;
  }
 }
 function herir(n){
  if(!o)return;
  o.vida=Math.max(0,o.vida-n);o.golpe=.14;
  if(o.vida<=0){caer();return}
  const f=o.vida>o.max*.66?1:o.vida>o.max*.33?2:3;
  if(f>o.fase){
   o.fase=f;const p=enMundo(punto([300,200]));boomFx(p.X,p.Y,p.Z,.9);SFX.boom(panOf(p.X),.6);
   Jefes.fase(f===2?'…el del parapeto. Bajen los tubos y tírenle a él…':'…cambien de posición y sigan tirando. ¡No paren!…');
   const escolta=f===2?['soldado','granadero']:['soldado','soldado','granadero'];queue.push(...escolta);baseOleada.total+=escolta.length;
  }
 }
 function caer(){
  const {X}=o;restos={X,Z:o.Z,edad:0};o=null;
  points+=Math.round(1600*dif().puntos);charge(25);stat.kills++;
  Jefes.remate('organo',{X,Y:1.8,Z:Z-.5});
  Columna.explotar({X,Z,d:1,tipo:2});
  for(const [t,dx,m] of [[.2,2.4,1.3],[.45,-2.6,1.2],[.75,1,1.7],[1.1,3,1.1]])late.push({t,fn(){boomFx(X+dx,rand(1.4,2.6),Z-.3,m);SFX.boom(panOf(X+dx),.8);shake=Math.max(shake,.5)}});
  Misiones.hablar('¡Volaron los cohetes con el camión y todo!','SOSA',true,true);
 }
 function zona(px,py){
  if(!o)return null;
  const a=punto(TUBOS[0]),b=punto(TUBOS[1]),q=medida().q;
  if(seg(px,py,a.x,a.y,b.x,b.y)<62*q+3)return 'tubos';
  const p=medida(),u=(px-p.x)/q+MARCO[0],w=(py-p.y)/q+MARCO[1];
  return u>25&&u<372&&w>105&&w<417||u>=372&&u<825&&w>215&&w<417?'casco':null;
 }
 function impacto(px,py){
  const z=zona(px,py);if(!z)return false;
  const p=enMundo({x:px,y:py}),poder=weapon().power*(1+.2*pk.perfora)*(furyT>0?2:1);
  hitFx('metal',p.X,p.Y,p.Z);SFX.impact('metal',panOf(p.X));stat.hits++;hit=.12;marca='impacto';
  const n=poder*(o.abierto>0?1.6:1)*(z==='tubos'?o.st==='apunta'?1.35:1:.65);
  if(z==='tubos'&&o.st==='apunta')o.castigo+=n;
  herir(n);
  if(o?.st==='apunta'&&o.castigo>=o.umbral)trabar();
  return true;
 }
 function onda(X,Y,zz,r){
  if(!o)return;
  const d=Math.hypot(Math.max(0,Math.abs(o.X-X)-3.6),(o.Z-zz)*.6);
  if(d>=r)return;
  const n=(bombardeando?8:15)*(1-.5*d/r);
  if(o.st==='apunta')o.castigo+=n;
  herir(n);if(o?.st==='apunta'&&o.castigo>=o.umbral)trabar();
 }
 const blancos=()=>o?[{Z:o.Z,organo:true,centro:punto([600,112]),blanco:impacto,contiene:(px,py)=>!!zona(px,py)}]:[];
 // ───────── dibujo ─────────
 function base(a,f){
  const p=medida(a),hoja=i=>cuadroHoja('organo',i,0,0,p.q);
  spr(GLOW.negro,p.x,p.y,p.s*LARGO*1.12,p.s*1.25,.95);
  c.save();c.globalAlpha=.15;c.translate(p.x,p.y);c.scale(1,-.45);hoja(f);c.restore();
  return {p,hoja};
 }
 function dibujar(){
  const f=o.vida<o.max*.5?1:0,{p,hoja}=base(o,f),quieto=window.reducedMotion,q=p.q;
  const tiembla=quieto?0:o.st==='apunta'?Math.sin(time*70)*1.1*(1-o.t/o.T):Math.abs(o.v)>.6?Math.sin(time*31)*.8:0;
  c.save();c.translate(p.x,p.y+tiembla);c.rotate(o.cab);hoja(f);
  if(o.golpe>0)add(()=>{c.globalAlpha=o.golpe*2.2;hoja(f);c.globalAlpha=1});
  c.restore();
  const u=o.st==='apunta'?1-o.t/o.T:0,late=quieto?.85:.75+.25*Math.sin(time*(9+22*u));
  add(()=>{
   // Faros y luz de los tubos: el rojo crece a lo largo del tubo mientras calienta.
   const faro=punto([62,250]);spr(GLOW.oro,faro.x,faro.y,95*q*2,60*q*2,.85);spr(GLOW.calor,faro.x-90*q,faro.y+22*q,330*q,110*q,.35);
   if(u>0||o.abierto>0)for(let i=0;i<5;i++){
    const v=i/4,a=punto([lerp(TUBOS[0][0],TUBOS[1][0],v),lerp(TUBOS[0][1],TUBOS[1][1],v)]),k=o.abierto>0?.95:clamp(u*1.7-v*.7,0,1);
    spr(o.abierto>0?GLOW.naranja:GLOW.rojo,a.x,a.y,190*q,150*q,.62*k*late);
   }
   if(u>.1)for(const b of BOCAS){const a=punto(b);spr(GLOW.rojo,a.x,a.y,(40+70*u)*q*2,(40+70*u)*q*2,.9*u)}
   if(o.flash>0){const a=punto(BOCAS[1]);spr(pick(FLASH),a.x,a.y,260*q,260*q,1,rand(0,TAU));spr(GLOW.calor,a.x,a.y,620*q,460*q,.7)}
   if(o.vida<o.max*.5){const a=punto([640,118]);spr(GLOW.calor,a.x,a.y,210*q,150*q,.7*late);spr(PUFF.fire[(time*8|0)%4],a.x,a.y-26*q,90*q,130*q,.7)}
  });
  if(o.st==='apunta')reloj(u,q);
 }
 // Cuánto falta para la salva y, adentro, cuánto falta para trabarla.
 function reloj(u,q){
  const a=punto([590,-26]),r=Math.max(13,34*q),k=clamp(o.castigo/o.umbral,0,1);
  c.save();c.fillStyle='#0a0d14d8';c.beginPath();c.arc(a.x,a.y,r+5,0,TAU);c.fill();
  c.fillStyle='#ffce4c';c.beginPath();c.moveTo(a.x,a.y);c.arc(a.x,a.y,r-4,-Math.PI/2,-Math.PI/2+TAU*k);c.fill();
  c.lineWidth=4.5;c.strokeStyle=o.blanco==='cabral'?'#ff4a3a':'#ff8a4c';c.beginPath();c.arc(a.x,a.y,r+1,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();c.restore();
 }
 function dibujarRestos(r){
  const {p,hoja}=base(r,2),q=p.q;
  c.save();c.translate(p.x,p.y);hoja(2);c.restore();
  const arde=clamp(1.15-r.edad/20,.3,1);
  add(()=>{for(const [i,u,w] of [[0,560,85],[1,250,150],[2,700,240]]){
   const X=p.x+(u-MARCO[0])*q,Y=p.y+(w-MARCO[1])*q,late=window.reducedMotion?1:1+.17*Math.sin(time*13+i*2);
   spr(GLOW.calor,X,Y,330*q,260*q,.55*arde);spr(PUFF.fire[i],X,Y-50*q,130*q,190*q*late,.8*arde);
  }});
 }
 return {entrar,quitar,paso,onda,blancos,punto,objetos:()=>[...(o?[[o.Z,dibujar]]:[]),...(restos?[[restos.Z,dibujarRestos,restos]]:[])],
  get estado(){return o},get vivo(){return vivo()},get vida(){return o?o.vida/o.max:0},get restos(){return restos}};
})();
