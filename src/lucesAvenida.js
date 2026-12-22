'use strict';
OLEADAS_MISION.avenida=['Cortar el paso','Columna blindada','El Capitán'];
const LucesAvenida=(()=>{
 let chatarra=[],tapas=[],pista,herido;
 // Los cuatro blindados de la segunda oleada no se comportan igual.
 const PAPELES=['patrulla','tropa','caza','humo'];
 let sosa,cruce,trazas=[],refuerzo;
 let v,total,fuera,espera,base,frenados,silenciadas,limpios;
 function nivel(){
  chatarra=[];tapas=[];trazas=[];pista=herido=false;sosa=cruce=null;v=null;total=fuera=frenados=silenciadas=limpios=0;
  base={kills:stat.kills,hits:stat.hits,shots:stat.shots};
 }
 function oleada(n){
  v=null;total=[0,2,4,1][n];fuera=0;espera=1.1;cruce=null;trazas=[];refuerzo={t:4,quedan:5};
  // El cuarto lugar reserva al Capitán. En el reintento se conserva la misma escolta.
  queue=n===3?[...queue.slice(0,3),'capitan','soldado','granadero']:queue.slice(0,n===1?6:9);
  baseOleada.total=queue.length;
  if(n===1)Misiones.hablar('Dos transportes con franjas rojas. Frenalos antes de que bajen las tropas.','SOSA');
  if(n===2)Misiones.hablar('Cuatro blindados. Buscá la rejilla naranja del motor o rompé rueda y torreta.','ACOSTA');
  if(n===3){
   guardarEncuentro();
   Misiones.hablar('El Capitán viene en el blindado rojo. Destruí el motor y la torreta.','RÍOS');
  }
 }
 function desembarcar(n,aviso){
  v.descargo=true;
  for(let i=0;i<n;i++){
   baseOleada.total++;
   if(!enlist('soldado')){queue.unshift('soldado');continue}
   const f=foes.at(-1);
   f.X=v.X-v.d*(3.3+i*.6);f.Z=v.Z-.4;f.vis=1;
   if(f.cv)route(f,f.cv);
   for(const pie of f.feet){pie.X=f.X;pie.Z=f.Z}
  }
  Misiones.hablar(aviso,'ACOSTA',true);
 }
 // Mientras quede un vehículo por frenar, siguen llegando de a pocos. Hay un tope por vehículo.
 function reforzar(dt){
  if(fuera>=total||queue.length&&!esJefe(queue[0])||refuerzo.quedan<=0)return;
  if(foes.filter(f=>!f.dead).length>=(round===1?2:3)||(refuerzo.t-=dt)>0)return;
  const tipo=round===2&&v?.papel==='humo'&&refuerzo.quedan===5?'pesado':pick(['soldado','soldado','granadero',round===1?'soldado':'tirador']);
  refuerzo.t=.8;
  if(!enlist(tipo))return;
  baseOleada.total++;refuerzo.quedan--;refuerzo.t=round===1?2.8:2.1;
 }
 // Sosa cruza despacio y el tercer blindado entra detrás de ella, en el mismo sentido.
 const VIDA_SOSA=3;
 function cruzarSosa(){
  entrarCamion('blindado',fuera%2?-1:1);cruce={vida:VIDA_SOSA};
  Misiones.hablar('Cruzo la avenida con un blindado pegado atrás. ¡Tirale, que me lo saco de encima!','SOSA',true);
 }
 function pasoCruce(dt){
  if(!cruce)return;
  if(camion){
   camion.v=Math.abs(camion.X)>12?8:3.3;
   if(cruce.vida<VIDA_SOSA&&Math.random()<dt*(VIDA_SOSA-cruce.vida)*7)puff('smoke',camion.X-camion.d*rand(1,3),2.2,CALLE-.2,{vy:rand(1,2),r:.32,gr:1.1,life:1.4,a:.7});
   return;
  }
  sosa=cruce.vida;cruce=null;if(v)v.caza=false;
  if(!sosa){Misiones.hablar('Pasamos, pero nos agujerearon todo. Seguimos, Cabral.','SOSA',true);return}
  const intacta=sosa===VIDA_SOSA;
  points+=Math.round((intacta?600:300)*dif().puntos);charge(intacta?20:10);
  Misiones.hito(intacta?'SOSA CRUZÓ SIN UN RASGUÑO':'SOSA CRUZÓ');
  Misiones.hablar(intacta?'¡Pasamos enteros! Te debo una, Cabral.':'¡Pasamos! Algún agujero, pero pasamos.','SOSA',true);
 }
 // El perseguidor le tira a Sosa hasta que lo obligás a ocuparse de vos.
 function tirarASosa(){
  const {X,Y,Z}=Columna.arma(v),X1=camion.X-camion.d*3.4+rand(-.5,.5),Y1=rand(1.1,2.1);
  trazas.push({X,Y,X1,Y1,Z,t:.07});hitFx('metal',X1,Y1,CALLE-.7);SFX.foe(panOf(X),7);SFX.impact('metal',panOf(X1));
  v.flash=.11;v.cabV+=v.d*.4;v.altV+=.4;
  if(++v.rafaga<4){v.recarga=.15;return}
  v.rafaga=0;v.recarga=1.35;cruce.vida=Math.max(0,cruce.vida-1);
  puff('fire',X1,Y1,CALLE-.7,{r:.4,gr:1.5,life:.4,a:.8});shake=Math.max(shake,.2);
  if(cruce.vida===VIDA_SOSA-1)Misiones.hablar('¡Nos están dando! ¡Cabral, tirale!','SOSA',true);
 }
 function dibujarTraza(t){
  const a=proj(t.X,t.Y,t.Z),b=proj(t.X1,t.Y1,CALLE-.6);
  add(()=>{line(a.x,a.y,b.x,b.y,'#ffd98a',3);spr(GLOW.oro,b.x,b.y,46,46,.9)});
 }
 // Cortina de humo: el último blindado se tapa y cambia de punta.
 function tirarHumo(){
  v.humo=2.6;v.rafaga=0;v.recarga=3.1;v.destino=v.X*v.d>0?-5:5;
  if(v.jefe.st!=='muerto')v.jefe.st='dentro';
  SFX.pin(panOf(v.X));SFX.toss();
  Misiones.hablar('Tiró humo para correrse de lugar. Seguilo, que sale por la otra punta.','ACOSTA',true);
 }
 // Sin nadie que lo maneje no queda como un mueble: se prende fuego y vuela solo.
 function abandonar(){
  v.abandono=2.4;v.recarga=9;
  if(round===2)desembarcar(v.papel==='tropa'&&!v.descargo?3:2,'¡Le volaste la torreta! La tripulación salta, que no se te cubran.');
 }
 // El Yunque sin torreta: va y viene tirando por las troneras, y cada tanto suelta una granada.
 function troneras(dt){
  v.flash=Math.max(0,v.flash-dt);
  if((v.vaiven=(v.vaiven??0)-dt)<=0){v.vaiven=rand(2.2,3);v.destino=v.X*v.d>0?rand(-5.5,-3):rand(3,5.5)}
  if((v.granada=(v.granada??3)-dt)<=0){
   v.granada=rand(5,6.5);const p=proj(v.X,2.4,v.Z);lob({pose:{hand:{x:p.x,y:p.y}},Z:v.Z},rand(-90,90));
  }
  if((v.recarga-=dt)>0)return;
  v.tronera=v.rafaga%3;
  const [u,w]=v.k.troneras[v.tronera],X=v.X-v.d*(u-250)/v.k.escala,Y=(v.k.piso-w)/v.k.escala,Z=v.Z-.6;
  if(!v.rafaga)v.objetivo=x;
  shots.push({X,Y,Z,target:v.objetivo+(v.rafaga-2)*34,t:0,dmg:6,speed:2.2,gy:rand(-20,20),vehiculo:true});
  SFX.foe(panOf(X),7);v.flash=.08;
  if(++v.rafaga<5)v.recarga=.13;else{v.rafaga=0;v.recarga=1.9*dif().reaccion}
 }
 function paso(dt){
  for(const p of tapas)Columna.pasoTapa(p,dt);
  Columna.pasoTrozos(dt);
  for(const r of chatarra){
   r.edad+=dt;
   if(r.edad<.7)r.X+=r.d*r.impulso*(1-r.edad/.7)*dt;
   // Columna de humo negro: espesa al principio, después un hilo que queda toda la oleada.
   // El humo se abre cuando pasa otro vehículo por delante, para no taparle la torreta.
   const tapado=v&&!v.fin&&Math.abs(v.X-r.X)<8||camion&&Math.abs(camion.X-r.X)<8,ritmo=tapado?0:r.edad<5?19:r.edad<14?9:2.5;
   if(Math.random()<dt*ritmo){
    const f=r.edad<5?1.5:1;
    puff('smoke',r.X+rand(-2.3,2.3),rand(1.3,2.1),r.Z-.1,{vy:rand(1.7,2.7)*f,vx:rand(.2,.8),r:rand(.4,.65)*f,gr:rand(.8,1.3)*f,life:rand(1.9,3),a:.82});
   }
   if(!tapado&&r.edad<7&&Math.random()<dt*9){
    puff('fire',r.X+rand(-2.2,2.2),rand(.8,1.7),r.Z-.15,{vy:rand(1,2.2),r:rand(.3,.55),gr:.8,life:rand(.4,.8),a:.6});
    spark(r.X+rand(-2,2),1.6,r.Z-.2,1.6,'#ffa650',1.5,-1.2);
   }
  }
  for(const t of trazas)t.t-=dt;trazas=trazas.filter(t=>t.t>0);
  if((!v&&fuera>=total)||intro>1||transition||muerte)return;
  pasoCruce(dt);reforzar(dt);
  if(!v){
   if(cruce?camion.X*camion.d<-7:camion||(espera-=dt)>0)return;
   v=Columna.crear(round-1,fuera%2?-1:1);SFX.motor(-v.d,6);refuerzo.quedan=5;
   if(round===2){
    v.papel=PAPELES[fuera];
    if(cruce){v.caza=true;v.apuro=0;v.recarga=1.1;v.angulo=v.d*1.5}
    if(v.papel==='tropa'){v.destino=1;Misiones.hablar('Este trae tropa. Pinchale una rueda antes de que llegue al centro.','ACOSTA',true)}
    if(v.papel==='humo')Misiones.hablar('Viene el último. Ojo, que este no se queda quieto.','ACOSTA',true);
   }
  }
  if(v.fin){
   if((v.fin-=dt)<=0){
    v=null;espera=1.3;
    if(round===2&&fuera===2)cruzarSosa();
   }
   return;
  }
  // El blindado de mando entra en escena con la cámara encima.
  if(round===3&&!vistos.has('blindado')&&v.X*v.d>-11){
   presentarMision('blindado',{vale:()=>v&&!v.fin,punto(){const p=Columna.centro(v,[250,600]);return {...p,z:2.4}},
    paso(dt,t,en){
     const vel=v.velocidad=damp(v.velocidad,clamp(-v.X*v.d*1.6,0,3.3),5,dt);
     v.X+=v.d*vel*dt;v.giro+=vel*dt/.71;v.objetivo=x;Columna.mecer(v,dt);Columna.arma(v,dt);
     if(en(.05))SFX.motor(-v.d*.4,3);if(en(1.4)){SFX.crujido(0);shake=Math.max(shake,.25)}
    }});
   return;
  }
  const k=v.k;
  v.senala=Math.max(0,(v.senala||0)-dt);
  if(v.abandono){
   v.motor=Math.max(.01,v.motor-v.vidaMotor/2.2*dt);v.velocidad=damp(v.velocidad,0,3,dt);v.X+=v.d*v.velocidad*dt;Columna.mecer(v,dt);
   if(Math.random()<dt*16)puff(Math.random()<.4?'fire':'smoke',v.X+rand(-1.6,1.6),rand(1.5,2.4),v.Z-.2,{vy:rand(1.5,3),r:rand(.3,.55),gr:1.2,life:rand(.5,1.2),a:.75});
   if((v.abandono-=dt)<=0)neutralizar();
   return;
  }
  if(v.humo>0){
   v.humo-=dt;
   for(let i=0;i<3;i++)if(Math.random()<dt*22)puff('smoke',v.X+rand(-4.6,4.6),rand(.2,2.8),v.Z-.7,{vx:rand(-.5,.5),vy:rand(.1,.6),r:rand(.9,1.4),gr:rand(.7,1.1),life:rand(1.6,2.4),a:.8});
  }
  // Entra en cuadro antes de detenerse, incluso si le acertaron apenas asomó.
  const avance=v.X*v.d;
  // Después de cada ráfaga cambia de lugar, hacia adelante o marcha atrás. Con una rueda rota queda clavado.
  v.destino??=round===3?0:round===1?5:rand(-2,4);
  if(v.caza&&camion)v.destino=Math.min(4,camion.X*v.d-11.5);
  const clavado=v.pinchada>=0||!v.motor||!v.tipo&&!v.cabina;
  const meta=clavado?Math.max(-5.5,Math.min(avance,v.destino)):v.destino,tope=v.humo>0?6.5:round===3&&!v.torre?5:round===1?3.8:v.caza?4.6:3.3;
  const quiere=clamp((meta-avance)*1.6,avance<-5.5?0:v.humo>0?-6.5:round===3&&!v.torre?-5:-2.2,clavado&&avance<-5.5?2:tope);
  v.velocidad=damp(v.velocidad,quiere,5,dt);
  const velocidad=v.velocidad;
  v.X+=v.d*velocidad*dt;v.giro+=velocidad*dt/.71;
  if(v.pinchada>=0&&Math.abs(velocidad)>.4&&Math.random()<dt*40)spark(v.X-v.d*(v.k.ruedas[v.pinchada]-250)/k.escala,.05,v.Z-.4,3,'#ffcf7a',.4);
  Columna.mecer(v,dt);asomar(dt);
  if(velocidad>1&&!window.reducedMotion&&Math.random()<dt*12)splash(v.X-v.d*2.8,v.Z,4);
  // El conductor caído frena el camión, pero la tropa termina bajando si no lo rematás.
  if(!v.tipo&&!v.cabina)v.varado=(v.varado||0)+dt;
  if(round===1&&!v.descargo&&(avance>=-1&&v.pinchada<0&&v.cabina||v.varado>4.5&&avance>-9))desembarcar(2,'¡Desembarcan por atrás del camión!');
  if(round===1&&v.descargo&&!v.cabina){abandonar();return}
  if(v.papel==='tropa'&&!v.descargo&&v.pinchada<0&&avance>=0)desembarcar(3,'¡Bajan tres del blindado!');
  if(v.papel==='humo'&&!v.tiroHumo&&v.motor&&v.torre&&v.pinchada<0&&avance>-6&&(v.motor<v.vidaMotor*.55||v.torre<v.vidaTorre*.55)){v.tiroHumo=true;tirarHumo()}
  if((!v.motor||v.pinchada>=0||k.torre&&!v.torre)&&Math.random()<dt*8){
   const [u,w]=!v.motor?k.motor:!v.torre&&k.torre?k.torre:[k.ruedas[v.pinchada],k.eje];
   puff('smoke',v.X-v.d*(u-250)/k.escala,(k.piso-w)/k.escala,v.Z,{vy:1.1,r:.26,life:1.2,a:.65});
  }
  if(round===3&&!v.torre&&v.motor){troneras(dt);return}
  if(!(v.torre||v.cabina)||avance<-14.5)return;
  v.flash=Math.max(0,v.flash-dt);
  if(!v.rafaga&&v.recarga>=1.2)v.objetivo=x;
  const {X,Y,Z}=Columna.arma(v,dt);
  if(v.recarga>=1.2&&v.recarga-dt<1.2)SFX.lock(panOf(v.X));
  if(v.humo>0)return;
  if(v.caza&&avance<-10.5)return; // no le tira a Sosa hasta que lo podés ver y pegarle
  if((v.recarga-=dt)>0)return;
  if(v.torre&&!Columna.alineada(v))return;
  if(v.caza){if(camion&&Math.abs(camion.X)<14)tirarASosa();return}
  const remate=v.tipo===2&&v.rafaga===3;
  shots.push({X,Y,Z,target:v.objetivo,t:0,dmg:remate?16:v.tipo?9:7,speed:2.65,gy:0,perforante:remate,vehiculo:true});
  SFX.foe(panOf(X),6);v.flash=.11;v.cabV-=Math.sin(v.angulo)*(v.tipo===2?.75:.5);v.altV+=.5;
  for(let i=0;i<3;i++)spark(X,Y,Z,3.5,'#ffd98a',.25);
  puff('smoke',X,Y,Z,{r:.19,vy:.48,life:.36,a:.48});
  if(++v.rafaga<2+v.tipo)v.recarga=.17;
  else{
   v.rafaga=0;v.recarga=(v.tipo===2?2.45:2.85)*dif().reaccion*(v.jefe?.st==='muerto'?1.55:1)*(v.herido?.72:1);
   if(v.tipo){v.destino=clamp(avance+pick([-1,1])*rand(2.5,4.5),-5,5);if(v.jefe.st==='dentro'){v.jefe.st='fuera';v.jefe.t=1.9}}
  }
 }
 // El jefe de carro sale a corregir el tiro entre ráfagas. Es el momento para bajarlo o meter una granada.
 function asomar(dt){
  const j=v.jefe;if(!j)return;
  j.sale=clamp(j.sale+(j.st==='dentro'?-dt*3.5:dt*3.5),0,1);
  if(j.st==='fuera'){
   if((j.t-=dt)<=0)j.st='dentro';
   if(!pista&&j.sale>.6){pista=true;Misiones.hablar('Se asoma el jefe del blindado. Tirale, o meté una granada por la escotilla.','ACOSTA',true)}
  }
 }
 function volarTorre(){
  tapas.push(Columna.soltarTapa(v));if(tapas.length>5)tapas.shift();
  v.jefe.st='dentro';v.jefe.sale=0;v.altV-=1.4;
 }
 function dano(parte,fuerza,rueda){
  v.golpe=Math.max(v.golpe,.13);v.altV+=Math.min(.3,fuerza*.03);
  if(v.abandono){v.abandono=Math.max(.05,v.abandono-fuerza*.06);return}
  // La chapa casi no siente las balas: después de insistir, se marca la rejilla.
  v.chapa=parte==='chapa'?(v.chapa||0)+1:0;if(v.chapa>=7){v.chapa=0;v.senala=2.6}
  if(v.caza&&(v.apuro+=parte==='chapa'?fuerza*.4:fuerza)>=9){
   v.caza=false;v.rafaga=0;v.recarga=1.5;v.destino=clamp(v.X*v.d,-5,3);
   Misiones.hito('AHORA VA POR VOS');Misiones.hablar('¡Lo distrajiste! Cubrite, que te apunta a vos.','SOSA',true);
  }
  if(parte==='cabina'&&v.cabina){
   v.cabina=Math.max(0,v.cabina-fuerza);
   if(!v.cabina)Misiones.hablar('Cabina en silencio. ¡Cortales el paso!','SOSA',true);
  }
  if(parte==='rueda'&&v.pinchada<0){
   v.neumaticos[rueda]-=fuerza;
   if(v.neumaticos[rueda]>0)return;
   v.pinchada=rueda;frenados++;SFX.impact('metal',panOf(v.X));
   if(round===1)Misiones.hablar('Rueda pinchada. Ahora la rejilla naranja.','ACOSTA',true);
   if(v.papel==='tropa'&&!v.descargo)Misiones.hablar('¡Quedó clavado! Esos no bajan. Ahora la torreta o el motor.','ACOSTA',true);
  }
  if(parte==='torre'&&v.torre){
   v.torre=Math.max(0,v.torre-fuerza);
   if(!v.torre){silenciadas++;volarTorre();boomFx(v.X,2.9,v.Z,1);SFX.boom(panOf(v.X),.7);shake=Math.max(shake,.35);
    for(let i=0;i<7;i++)puff(i<4?'fire':'smoke',v.X+rand(-.5,.5),2.8,v.Z-.2,{vy:rand(2,4.5),r:rand(.4,.75),gr:1.6,life:i<4?rand(.4,.8):rand(1.2,2),a:.7})}
  }
  if(parte==='motor'||parte==='chapa')v.motor=Math.max(0,v.motor-fuerza*(parte==='chapa'?.19:1));
  if(round===3&&!v.herido&&(!v.torre||!v.motor)&&(v.torre||v.motor)){
   v.herido=true;Jefes.fase(v.torre?'…sin motor. ¡Torreta, fuego a discreción!…':'…perdimos la torreta. ¡Tiren por las troneras y no se queden quietos!…');
  }
  if(round===3?!v.torre&&!v.motor:!v.motor)neutralizar();
  else if(round===2&&!v.torre)abandonar();
 }
 function neutralizar(){
  if(round===1&&!v.descargo||v.papel==='tropa'&&!v.descargo)limpios++;
  v.abandono=0;v.motor=0;v.caza=false;
  if(v.torre)volarTorre();
  fuera++;v.fin=1.45;v.torre=v.cabina=0;
  chatarra.push({tipo:v.tipo,d:v.d,X:v.X,Z:v.Z,edad:0,impulso:v.velocidad||0,k:v.k});
  points+=Math.round((round===3?850:350)*dif().puntos);charge(10);
  Columna.explotar(v);
  if(round<3)Misiones.hito(round===1?'TRANSPORTE '+fuera+' DE 2 DETENIDO':'BLINDADO '+fuera+' DE 4 DETENIDO');
  if(round===3)Jefes.remate('blindado',{X:v.X,Y:1.7,Z:v.Z-.4});
  if(round===3)Misiones.hablar('¡Cayó el blindado! Despejá la escolta del Capitán.','SOSA',true,true);
 }
 function impacto(px,py){
  if(!v||v.fin)return false;
  const z=Columna.zona(v,px,py);if(!z)return false;
  const X=worldX(px,v.Z),Y=worldY(py,v.Z);
  const poder=weapon().power*(1+.2*pk.perfora)*(furyT>0?2:1);
  if(z.parte==='jefe'){
   const j=v.jefe;stat.hits++;bloodFx(X,Y,v.Z-.6,z.cabeza,false);hit=.13;
   const piso=Math.max(0,(Math.ceil(j.hp/j.tramo-1e-6)-1)*j.tramo);j.hp=Math.max(piso,j.hp-poder*(z.cabeza?2:1));marca=z.cabeza?'cabeza':'impacto';
   if(j.hp<=0){
    j.st='muerto';points+=Math.round(150*dif().puntos);
    kill({kind:'pesado',k:{...KIND.soldado,score:250},altura:true,X,Z:v.Z,pose:{hx:px,hy:py,hr:10}},z.cabeza);
    Misiones.hablar('Sin jefe tiran más lento. Ahora el motor.','ACOSTA',true);
   }else if(j.hp<=piso+1e-6){ // herido: baja la escotilla y vuelve a salir después de la próxima ráfaga
    j.st='dentro';SFX.impact('metal',panOf(X));SFX.hit();
    if(!herido){herido=true;Misiones.hablar('Se metió herido. Va a volver a asomar: esperalo.','ACOSTA',true)}
   }else SFX.hit();
   return true;
  }
  hitFx('metal',X,Y,v.Z-.5);SFX.impact('metal',panOf(X));Columna.marcar(v,px,py);
  stat.hits++;hit=.12;marca='impacto';
  dano(z.parte,poder,z.rueda);
  return true;
 }
 function onda(X,Y,Z,r){
  if(!v||v.fin)return;
  const dist=Math.hypot(Math.max(0,Math.abs(v.X-X)-3.4),(v.Z-Z)*.75);
  if(dist>=r)return;
  const fuerza=17*(1-.6*dist/r);
  v.cabV+=Math.sign(X-v.X||1)*.9;v.altV-=.9;
  if(v.torre&&v.jefe?.st==='fuera'&&v.jefe.sale>.5&&Math.abs(X-worldX(Columna.escotilla(v).x,v.Z))<2.6){
   points+=Math.round(400*dif().puntos);Rachas.especial('GRANADA EN LA ESCOTILLA',4);
   if(round===2){silenciadas++;neutralizar();return} // la munición revienta adentro: nadie llega a saltar
   dano('torre',v.torre);if(!v.fin)dano('motor',fuerza*1.6);
   return;
  }
  if(v.torre)dano('torre',fuerza*.6);
  if(!v.fin)dano('motor',fuerza);
 }
 function blancos(){
  if(!v||v.fin)return [];
  return [{Z:v.Z,centro:Columna.centro(v,v.motor?v.k.motor:v.k.torre),blanco:impacto,
   contiene:(x,y)=>!!Columna.zona(v,x,y)}];
 }
 function objetivo(quedan){
  if(fuera===total){
   if(round===3&&boss&&!boss.dead)return 'VENCÉ AL CAPITÁN';
   return quedan?'DESPEJÁ LA AVENIDA · '+quedan:'PASO LIBRE';
  }
  if(round===3)return 'EL YUNQUE · '+(!v||v.motor&&v.torre?'MOTOR Y TORRETA':v.torre?'ROMPÉ LA TORRETA':'ROMPÉ EL MOTOR');
  if(cruce)return v?.caza===false?'SOSA ESTÁ CRUZANDO':'CUBRÍ A SOSA · FRENÁ AL QUE LA PERSIGUE';
  if(v?.papel==='tropa'&&!v.descargo&&v.pinchada<0&&!v.fin)return 'TRAE TROPA · PINCHALE UNA RUEDA';
  return (round===1?'TRANSPORTES':'BLINDADOS')+' DETENIDOS · '+fuera+'/'+total;
 }
 function progreso(){
  if(!total)return 1;
  if(round===3)return null;
  let avance=0;
  if(v&&!v.fin){
   avance=1-v.motor/v.vidaMotor;
   if(round===2)avance=Math.max(avance,1-v.torre/v.vidaTorre);
  }
  return (fuera+avance)/total;
 }
 function cierre(n){
  if(n!==3)return;
  const bono=Math.round((1000+limpios*300+silenciadas*100)*dif().puntos);
  points+=bono;SFX.cruceLibre();
  const precision=Math.min(100,Math.round(100*(stat.hits-base.hits)/Math.max(1,stat.shots-base.shots)));
  const filas=[['DESEMBARCOS EVITADOS',limpios],sosa===null?['RUEDAS PERFORADAS',frenados]:['CONVOY DE SOSA',['CON DAÑOS','TOCADO','CASI ENTERO','INTACTO'][sosa]],['TORRETAS ANULADAS',silenciadas],['PRECISIÓN',precision+' %'],['BONIFICACIÓN','+'+bono]];
  Misiones.cine({T:6,dibujar:t=>Misiones.placa(t,filas,'LUCES EN LA AVENIDA','CAPÍTULO III  /  AVENIDA DE MAYO','PASO LIBRE',
   ['«Veo la cúpula, Cabral. Nos necesitan en las','escalinatas. Seguí hasta la plaza.»  — Ríos'],(t,quieto)=>{
    const w=800+(quieto?0:Math.min(6,t)*5);
    c.drawImage(IMG.cupula,385-w/2,-16,w,w*.75);
   }),fin(){pasarDeOleada()}});
 }
 function guardar(){return {id:'avenida',base:{...base},frenados,silenciadas,limpios,sosa,
  chatarra:chatarra.map(({tipo,d,X})=>({tipo,d,X}))}}
 function restaurar(d){
  if(d.id!=='avenida')return;
  chatarra=(Array.isArray(d.chatarra)?d.chatarra:[]).slice(0,7)
   .filter(r=>[0,1,2].includes(r?.tipo)&&Math.abs(r.d)===1&&Number.isFinite(r.X))
   .map(r=>({...Columna.crear(r.tipo,r.d),X:r.X,edad:15}));
  for(const k in base)if(Number.isSafeInteger(d.base?.[k]))base[k]=clamp(d.base[k],0,stat[k]);
  frenados=clamp(d.frenados|0,0,7);silenciadas=clamp(d.silenciadas|0,0,5);limpios=clamp(d.limpios|0,0,3);sosa=[0,1,2,3].includes(d.sosa)?d.sosa:null;
 }
 Misiones.registrar('avenida',{nivel,oleada,paso,objetivo,progreso,blancos,onda,cierre,guardar,restaurar,
  protege:'SOSA',resistencia:()=>cruce?cruce.vida/VIDA_SOSA:null,
  jefe:()=>round===3&&v&&!v.fin&&Math.abs(v.X)<11.5?{clave:'blindado',vida:(v.motor+v.torre)/(v.vidaMotor+v.vidaTorre),cortes:[],abierto:v.jefe.st==='fuera'&&v.jefe.sale>.6}:null,
  objetos:()=>[...trazas.map(t=>[CALLE-1,dibujarTraza,t]),...chatarra.map(r=>[r.Z+.1,Columna.restos,r]),...tapas.map(p=>[p.Z,Columna.dibujarTapa,p]),...(v&&!v.fin?[[v.Z,Columna.dibujar,v]]:[])],cumplida:()=>fuera===total&&!v});
 return {get vehiculo(){return v},get cruce(){return cruce}};
})();
