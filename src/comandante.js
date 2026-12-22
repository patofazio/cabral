'use strict';
/* El comandante. No sigue una secuencia: mira qué estás haciendo, puntúa sus ataques y elige el que más te complica,
   sin repetir los dos últimos. Cada maniobra se anuncia, tiene una respuesta y termina. Si lo agotás o lo aturdís,
   el núcleo queda expuesto y recibe un 50 % más de daño. Los proyectiles y las zonas están en maniobras.js. */
const DURACION_RETORNO=1.6,NUCLEO_EXPUESTO=1.5;
const enElAire=f=>['salto','retirada'].includes(f.accion);
const comprometido=f=>['agazapa','salto','cae','embiste','embestida','retirada','cargaLaser','barrido'].includes(f.accion);
const leerJugador=()=>({cubierto:protegido(),sacos:sacos[tramo(x)]>0,recarga:reload>.35||(ammo<=0||recalentada)&&furyT<=0,quieto:quietud>1.1,furia:furyT>1});
// f: fase en que lo aprende · v: cuánto conviene según lo que hacés · si: condición · ir: cómo empieza
const ATAQUES={
 rafaga:{f:1,v:j=>j.cubierto?1.5:2.8,ir:f=>{orden(f,'aviso',.92-f.phase*.12);SFX.lock(.4)}},
 pulso:{f:1,v:(j,f)=>j.sacos?(j.cubierto?3.4:1.5):f.phase===4?1.6:0,ir:f=>cargarPulso(f)},
 salto:{f:1,v:j=>j.quieto?3:1.9,ir:f=>{f.lado=f.X>0?-1:1;saltar(f,[clamp(f.lado*rand(1.5,4.4),-4.6,4.6),rand(9.5,12.5)])}},
 arco:{f:2,v:j=>j.cubierto?3:1.7,ir:f=>{orden(f,'arco',1);SFX.pin(panOf(f.X))}},
 cohetes:{f:2,v:j=>j.quieto?3.1:2.1,ir:f=>{orden(f,'cohetes',1.15);f.did=0}},
 escudo:{f:2,v:(j,f)=>(j.furia?6:1)+(f.recibido>f.max*.07?2.4:0),si:f=>f.escudoCd<=0,ir:f=>alzarEscudo(f)},
 mando:{f:2,v:()=>2.2,si:f=>ordenT<=0&&foes.filter(o=>!o.dead&&o!==f).length>1,ir:f=>{orden(f,'mando',1.1);f.did=0}},
 barrido:{f:3,v:j=>j.cubierto?1.4:3,ir:f=>{f.desde=x>800?1:-1;f.toco=false;orden(f,'cargaLaser',f.phase===4?.8:.95);SFX.cargaLaser(panOf(f.X),f.tm)}},
 embestida:{f:3,v:j=>j.recarga?4.6:j.cubierto?1.8:2.8,ir:f=>{f.sector=tramo(x);f.aguante=f.max*.075;orden(f,'embiste',f.phase===4?.8:.95);SFX.propulsor(panOf(f.X))}}
};
function retorno(f){
 // La baja, el puntaje y la medalla se otorgan al final de la segunda vida.
 leave(f);release(f);f.h+=f.alto||0;f.alto=0;
 f.hp=0;f.phase=4;f.ciclo=0;f.escape=0;f.foco=0;f.escudo=0;f.escudoCd=5;f.haz=null;
 f.burst=f.muzzle=f.flash=0;ondas=[];cohetes=[];
 orden(f,'retorno',DURACION_RETORNO);
 nextLight=.12;SFX.reactor(panOf(f.X));musica();
}
function cargaNucleo(f){
 return smooth(clamp((1-f.tm/DURACION_RETORNO-.28)/.67,0,1));
}
function reactivar(f){
 f.max=f.hp=Math.ceil(f.max*.65);
 queue.unshift('pesado','tirador','granadero','demoledor','soldado');spawn=0;
 nextLight=.04;shake=Math.max(shake,.52);SFX.entrada();ondaVisual(f,'#ff6631');
 desplazar(f,true);
}
function orden(f,accion,tiempo){
 f.accion=accion;f.tm=tiempo;f.thr=-1;f.senal=false;f.exhausted=accion==='descanso'||accion==='aturdido';
 f.st=accion==='aviso'?'plant':'duelo';
 if(f.exhausted)SFX.respiro(panOf(f.X));
}
function iniciarDuelo(f){
 Object.assign(f,{phase:1,ciclo:0,escape:0,foco:0,destino:[0,15],lado:pick([-1,1]),previos:[],uso:{},turno:0,escudo:0,escudoCd:0,recibido:0,aguante:0,alto:0,estela:[],encendido:1});
 orden(f,'entrada',4);nextLight=.22;musica();
}
function aturdir(f,tiempo=2.4){
 f.aguante=f.escudo=0;f.escudoCd=Math.max(f.escudoCd,7);orden(f,'aturdido',tiempo);say('Núcleo expuesto');shake=Math.max(shake,.5);
 for(let i=0;i<22;i++)spark(f.X+rand(-.4,.4),rand(1,2.2),f.Z-.2,5,pick(['#9ff4ff','#fff','#ffb04a']),.7);
 f.leanV+=pick([-1,1])*3;
}
function desplazar(f,evade=false){
 leave(f);
 f.lado=Math.abs(f.X)>1?-Math.sign(f.X):-f.lado;
 if(!evade&&f.phase===2&&f.ciclo%2===0){
  const v=freeCovers().find(v=>v.Z>9&&v.Z<17&&Math.abs(v.X)<6&&Math.abs(f.X-v.X)>2);
  if(v){v.foe=f;f.cv=v;f.destino=[v.X+v.d.hide[0],v.Z+.55]}
 }
 if(!f.cv)f.destino=[clamp(f.X+f.lado*(evade?rand(2.6,3.6):rand(4,7)),-5,5),evade?clamp(f.Z,9,15.5):rand(12,15.5)-(f.phase>=3?1.6:0)];
 orden(f,evade?'esquiva':'flanco',evade?.6:2.1);
 if(evade&&f.phase>=3)for(let i=0;i<9;i++) // cortina de humo
  puff('smoke',f.X+rand(-.6,.6),rand(.2,1.9),f.Z-.15,{vx:rand(-.8,.8),vy:rand(.1,.6),r:rand(.3,.55),gr:1.2,life:rand(.7,1.5),a:.65});
}
function saltar(f,destino){f.sal=[f.X,f.Z,...destino];orden(f,'agazapa',f.phase===4?.36:.5);SFX.propulsor(panOf(f.X))}
function preparar(f){
 const j=leerJugador(),t=[];f.aimX=x;
 for(const [id,a] of Object.entries(ATAQUES)){
  if(f.phase<a.f||a.si&&!a.si(f))continue;
  const i=f.previos.indexOf(id),ganas=Math.min(6,.35*(f.turno-(f.uso[id]??-3))),v=(a.v(j,f)+ganas+rand(0,2))*(i<0?1:i?.55:.06);
  if(a.v(j,f)>0)t.push([v,id]);
 }
 const id=t.sort((a,b)=>b[0]-a[0])[0][1];
 f.uso[id]=f.turno++; // lo que hace rato no usa le va tentando más
 f.previos=[id,...f.previos].slice(0,2);ATAQUES[id].ir(f);
}
// Lo que lo saca de donde está: que lo tengas en la mira, una granada o, desde la tercera fase, la marca de los aviones.
function presentir(f,dt){
 f.foco=estaApuntado(f)?f.foco+dt:Math.max(0,f.foco-dt*.5);
 if(f.escape>0||f.phase<2||!['aviso','flanco','entrada','resguardo'].includes(f.accion))return;
 if(f.phase>=3&&strike&&strike.t>.6+DEMORA_RADIO&&Math.abs(strike.X-f.X)<3.6){
  f.escape=8;leave(f);saltar(f,[clamp(strike.X>0?strike.X-6:strike.X+6,-5,5),rand(11,14)]);return;
 }
 const granada=nades.some(n=>!n.foe&&n.st==='fly'&&n.t>.22&&Math.hypot(n.X1-f.X,n.Z1-f.Z)<3);
 if(granada||f.accion==='aviso'&&f.foco>(f.phase===4?.34:.5)){
  f.foco=0;f.escape=(f.phase===4?3.2:4.6)/torpeza();desplazar(f,true);SFX.propulsor(panOf(f.X));
 }
}
function thinkCommander(f,dt){
 f.estela=f.estela.filter(e=>(e.l-=dt*3.6)>0);
 if(f.accion==='retorno'){
  f.tm-=dt;go(f,f.X,f.Z,0,dt);
  const u=cargaNucleo(f);
  if(f.tm<=0)reactivar(f);
  return {H:.33+.59*u,L:.32*(1-u),gun:.96*(1-u)};
 }
 const vida=f.hp/f.max;
 f.escudoCd-=dt;f.escape-=dt;f.tm-=dt;f.recibido=damp(f.recibido,0,.8,dt);
 if(!enElAire(f)&&f.accion!=='embestida'&&f.alto>0)f.alto=Math.max(0,f.alto-15*dt);
 if(f.cv&&f.cv.hp<=0)leave(f);
 if(!f.exhausted&&!comprometido(f)&&f.phase<(vida<=.3?3:vida<=.65?2:1)){
  leave(f);f.phase++;f.ciclo=0;f.escudo=0;f.previos=[];
  if(f.phase===2)queue.unshift('soldado','tirador','granadero','pesado');
  else queue.unshift('demoledor','soldado','tirador');
  spawn=0;
  orden(f,f.phase===2?'relevo':'furia',.75);ondaVisual(f,f.phase===2?'#67edff':'#ff8a3c');
  if(f.phase===2)say('Refuerzos');Jefes.fase();
  drops.push({X:clamp(f.X,-4,4),Z:Math.max(8,f.Z-1.4),y:2.4,v:0,t:12,type:'botiquin',box:null}); // un respiro por fase
  nextLight=.08;SFX.radio();musica();
 }
 presentir(f,dt);
 let H=.87,L=0,gun=.18;
 const a=f.accion,ira=f.phase===4;
 if(['entrada','flanco','esquiva'].includes(a)){
  const rush=a==='esquiva',d=go(f,...f.destino,rush?8.5:3.4+f.phase*.8,dt);
  L=clamp(f.vx*.048,-.32,.32);H=rush?.48:.78;if(rush)dejarEstela(f);
  if(d<.22||f.tm<=0){
   if(waiting())f.tm=.1;
   else if(f.cv)orden(f,'resguardo',.85);
   else preparar(f);
  }
 }else if(enElAire(f)){
  const salto=a==='salto',u=clamp(1-f.tm/(salto?.85:.95),0,1),[x0,z0,x1,z1]=f.sal;
  f.X=lerp(x0,x1,u);f.Z=lerp(z0,z1,u);f.alto=(salto?3.1:2.3)*4*u*(1-u)+(salto?0:f.desdeAlto*(1-u*u));f.vx=(x1-x0)*.3;f.vz=0;
  H=u<.75?.95:.6;L=clamp((x1-x0)*.035,-.25,.25)*(1-u);gun=.45;dejarEstela(f);
  if(u<.5&&Math.random()<dt*50)puff('fire',f.X+rand(-.2,.2),f.alto+.35,f.Z+.1,{vy:-1.6,r:.16,gr:.6,life:.3,a:.8});
  if(f.tm<=0){
   f.alto=f.vx=0;f.h=.6*f.size;
   if(salto){golpeDeSuelo(f);orden(f,'cae',.42)}
   else{aterrizar(f,.5);f.ciclo=0;orden(f,'descanso',ira?1.1:1.7)} // después de embestir siempre paga
  }
 }else if(a==='embestida'){
  const X=worldX(nearPx(f.sector*320+160),4.8);
  H=.66;L=clamp((X-f.X)*.1,-.3,.3);gun=.7;dejarEstela(f);go(f,X,4.8,13.5,dt);if(f.alto<.4)arrasar(f);
  if(heavy()&&f.accion==='embestida')f.alto=2.45*smooth((9.4-f.Z)/3.6); // trepa al balcón
  if(f.accion==='embestida'&&(f.Z<5.5||f.tm<=0)){
   chocar(f);f.desdeAlto=f.alto;f.sal=[f.X,f.Z,clamp(f.X*.6+rand(-2,2),-4.4,4.4),rand(12.5,14.5)];orden(f,'retirada',.95);
  }
 }else{
  if(ira&&a==='rafaga'){
   go(f,clamp(f.X+f.lado*1.6,-5,5),f.Z,3.6,dt);L=f.vx*.05;
  }else if(a==='escudo'){ // avanza despacio y te sigue
   go(f,clamp(worldX(nearPx(x),f.Z),-4.5,4.5),Math.max(9,f.Z-1),1.7,dt);L=f.vx*.03;
  }else go(f,f.X,f.Z,0,dt);
  if(a==='pulso'){
   gun=0;
   if(f.tm<=0){resolverPulso(f);terminarAtaque(f)}
  }else if(a==='resguardo'){
   H=.22;
   if(!f.cv||f.tm<=0){leave(f);desplazar(f,true)}
  }else if(a==='aviso'){
   gun=0;
   if(f.tm<=0&&!waiting()){
    if(ira)f.lado=f.X>0?-1:1;
    f.aimX=anticipar(.57,(.25+f.phase*.16)*torpeza());
    f.burst=5+f.phase;f.next=0;orden(f,'rafaga',1.2);
   }
  }else if(a==='rafaga'){
   gun=0;
   if((f.next-=dt)<=0){
    f.next=.128-f.phase*.01;
    shootAt(f,f.aimX+f.lado*(f.burst-(6+f.phase)/2)*42,5+pressure(),1.75);
    if(!--f.burst)terminarAtaque(f);
   }
  }else if(a==='arco'){
   const t=1-f.tm;if(f.thr<.63&&t>=.63){lob(f,0);if(f.phase>=3)lob(f,pick([-1,1])*320)}
   f.thr=t;if(f.tm<=0)terminarAtaque(f);
  }else if(a==='agazapa'){
   H=.42;gun=.5;
   if(f.tm<=0){f.sal[0]=f.X;f.sal[1]=f.Z;orden(f,'salto',.85);splash(f.X,f.Z,20);shake=Math.max(shake,.25)}
  }else if(a==='cae'){
   H=.5;gun=.6;if(f.tm<=0)terminarAtaque(f);
  }else if(a==='cohetes'){
   H=.7;gun=.8;L=.06*Math.sin(f.age*30);
   const n=2+Math.min(3,f.phase),t=1.15-f.tm;
   while(f.did<n&&t>.4+f.did*.13)lanzarCohete(f,f.did++);
   if(f.tm<=0)terminarAtaque(f);
  }else if(a==='mando'){
   const t=1.1-f.tm;f.senal=true;f.thr=Math.min(.55,t*1.4);gun=0;
   if(t>.45&&!f.did){f.did=1;ordenDeAtaque(f)}
   if(f.tm<=0)terminarAtaque(f);
  }else if(a==='escudo'){
   H=.8;gun=.1;
   if(f.tm<=0){f.escudo=0;f.escudoCd=9;f.previos=['pulso','escudo'];cargarPulso(f)} // si no se lo rompés, contraataca
  }else if(a==='cargaLaser'){
   H=.9;gun=.9;L=-f.desde*.1*(1-f.tm);
   if(f.tm<=0){f.T=ira?1.25:1.55;f.haz=null;orden(f,'barrido',f.T);SFX.laser(-f.desde,f.T)}
  }else if(a==='barrido'){
   H=.92;gun=.9;L=-f.desde*.1*(2*f.tm/f.T-1);barrer(f,1-f.tm/f.T);
   if(f.tm<=0){f.haz=null;terminarAtaque(f)}
  }else if(a==='embiste'){
   H=.6+.05*Math.sin(f.age*26);gun=.8;if(f.tm>.35)f.sector=tramo(x); // te sigue hasta último momento y ahí se juega
   if(Math.random()<dt*30)puff('dust',f.X+rand(-.4,.4),.1,f.Z,{vx:rand(-.8,.8),vy:rand(.1,.6),r:.15,gr:.9,life:.6,a:.5});
   if(f.tm<=0){orden(f,'embestida',1.7);SFX.propulsor(panOf(f.X));shake=Math.max(shake,.3)}
  }else{
   if(f.exhausted){
    const k=a==='aturdido';H=(k?.5:.57)+.045*Math.sin(f.age*7);gun=.75;L=k?.16*Math.sin(f.age*5):.12;
    if(k&&Math.random()<dt*24)spark(f.X+rand(-.4,.4),rand(1.1,2),f.Z-.2,3,'#9ff4ff',.35);
   }
   if(f.tm<=0)desplazar(f);
  }
 }
 return {H,L,gun};
}
function terminarAtaque(f){
 f.ciclo++;
 const ira=f.phase===4;
 if(f.ciclo%(ira?3:2)===0)orden(f,'descanso',ira?1.15:f.phase===3?1.85:1.45);
 else if(ira&&Math.random()<.45)preparar(f); // encadena sin reacomodarse
 else desplazar(f);
}
