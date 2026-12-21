'use strict';
OLEADAS_MISION.avenida=['Cortar el paso','Columna blindada','El Capitán'];
const LucesAvenida=(()=>{
 let chatarra=[],tapas=[],trozos=[],pista;
 let v,total,fuera,espera,base,frenados,silenciadas,limpios;
 function nivel(){
  chatarra=[];tapas=[];trozos=[];pista=false;v=null;total=fuera=frenados=silenciadas=limpios=0;
  base={kills:stat.kills,hits:stat.hits,shots:stat.shots};
 }
 function oleada(n){
  v=null;total=[0,2,4,1][n];fuera=0;espera=1.1;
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
 function desembarcar(){
  v.descargo=true;v.cabina=0;
  for(let i=0;i<2;i++){
   baseOleada.total++;
   if(!enlist('soldado')){queue.unshift('soldado');continue}
   const f=foes.at(-1);
   f.X=v.X-v.d*(3.3+i*.6);f.Z=v.Z-.4;f.vis=1;
   if(f.cv)route(f,f.cv);
   for(const pie of f.feet){pie.X=f.X;pie.Z=f.Z}
  }
  Misiones.hablar('¡Desembarcan por atrás del camión!','ACOSTA',true);
 }
 function paso(dt){
  for(const p of tapas)Columna.pasoTapa(p,dt);
  for(const p of trozos){ // chapas encendidas que dejan estela
   p.vy-=11*dt;p.X+=p.vx*dt;p.Y+=p.vy*dt;p.Z+=p.vz*dt;p.t+=dt;
   if((p.estela-=dt)<=0){p.estela=.045;puff('fire',p.X,p.Y,p.Z,{r:.16,gr:.25,life:.35,a:.75});puff('smoke',p.X,p.Y,p.Z,{r:.16,gr:.7,life:1.1,a:.5})}
   if(p.Y<.1&&p.vy<0){p.fin=true;for(let i=0;i<5;i++)spark(p.X,.1,p.Z,3,'#ffb35a',.5)}
  }
  trozos=trozos.filter(p=>!p.fin);
  for(const r of chatarra){
   r.edad+=dt;
   if(r.edad<.7)r.X+=r.d*r.impulso*(1-r.edad/.7)*dt;
   // Columna de humo negro: espesa al principio, después un hilo que queda toda la oleada.
   // El humo se abre cuando pasa otro vehículo por delante, para no taparle la torreta.
   const tapado=v&&!v.fin&&Math.abs(v.X-r.X)<8,ritmo=tapado?0:r.edad<5?19:r.edad<14?9:2.5;
   if(Math.random()<dt*ritmo){
    const f=r.edad<5?1.5:1;
    puff('smoke',r.X+rand(-2.3,2.3),rand(1.3,2.1),r.Z-.1,{vy:rand(1.7,2.7)*f,vx:rand(.2,.8),r:rand(.4,.65)*f,gr:rand(.8,1.3)*f,life:rand(1.9,3),a:.82});
   }
   if(!tapado&&r.edad<7&&Math.random()<dt*9){
    puff('fire',r.X+rand(-2.2,2.2),rand(.8,1.7),r.Z-.15,{vy:rand(1,2.2),r:rand(.3,.55),gr:.8,life:rand(.4,.8),a:.6});
    spark(r.X+rand(-2,2),1.6,r.Z-.2,1.6,'#ffa650',1.5,-1.2);
   }
  }
  if((!v&&fuera>=total)||intro>1||transition||muerte)return;
  if(!v){
   if(camion||(espera-=dt)>0)return;
   v=Columna.crear(round-1,fuera%2?-1:1);SFX.motor(-v.d,6);
  }
  if(v.fin){
   if((v.fin-=dt)<=0){
    v=null;espera=1.3;
    if(round===2&&fuera===2){
     Misiones.hablar('¡El que cruza ahora es nuestro! Cubrinos el paso.','SOSA',true);
     entrarCamion('blindado');
    }
   }
   return;
  }
  const k=v.k;
  // Entra en cuadro antes de detenerse, incluso si le acertaron apenas asomó.
  const avance=v.X*v.d;
  // Después de cada ráfaga cambia de lugar, hacia adelante o marcha atrás. Con una rueda rota queda clavado.
  v.destino??=round===3?0:round===1?5:rand(-2,4);
  const clavado=v.pinchada>=0||!v.motor||!v.tipo&&!v.cabina;
  const meta=clavado?Math.max(-5.5,Math.min(avance,v.destino)):v.destino,tope=round===1?3.8:3.3;
  const quiere=clamp((meta-avance)*1.6,avance<-5.5?0:-2.2,clavado&&avance<-5.5?2:tope);
  v.velocidad=damp(v.velocidad,quiere,5,dt);
  const velocidad=v.velocidad;
  v.X+=v.d*velocidad*dt;v.giro+=velocidad*dt/.71;
  if(v.pinchada>=0&&Math.abs(velocidad)>.4&&Math.random()<dt*40)spark(v.X-v.d*(v.k.ruedas[v.pinchada]-250)/k.escala,.05,v.Z-.4,3,'#ffcf7a',.4);
  Columna.mecer(v,dt);asomar(dt);
  if(velocidad>1&&!window.reducedMotion&&Math.random()<dt*12)splash(v.X-v.d*2.8,v.Z,4);
  // El conductor caído frena el camión, pero la tropa termina bajando si no lo rematás.
  if(!v.tipo&&!v.cabina)v.varado=(v.varado||0)+dt;
  if(round===1&&!v.descargo&&(avance>=-1&&v.pinchada<0&&v.cabina||v.varado>4.5&&avance>-9))desembarcar();
  if((!v.motor||v.pinchada>=0||k.torre&&!v.torre)&&Math.random()<dt*8){
   const [u,w]=!v.motor?k.motor:!v.torre&&k.torre?k.torre:[k.ruedas[v.pinchada],k.eje];
   puff('smoke',v.X-v.d*(u-250)/k.escala,(k.piso-w)/k.escala,v.Z,{vy:1.1,r:.26,life:1.2,a:.65});
  }
  if(!(v.torre||v.cabina)||avance<-14.5)return;
  v.flash=Math.max(0,v.flash-dt);
  if(!v.rafaga&&v.recarga>=1.2)v.objetivo=x;
  const {X,Y,Z}=Columna.arma(v,dt);
  if(v.recarga>=1.2&&v.recarga-dt<1.2)SFX.lock(panOf(v.X));
  if((v.recarga-=dt)>0)return;
  if(v.torre&&!Columna.alineada(v))return;
  const remate=v.tipo===2&&v.rafaga===3;
  shots.push({X,Y,Z,target:v.objetivo,t:0,dmg:remate?16:v.tipo?9:7,speed:2.65,gy:0,perforante:remate,vehiculo:true});
  SFX.foe(panOf(X),6);v.flash=.11;v.cabV-=Math.sin(v.angulo)*(v.tipo===2?.75:.5);v.altV+=.5;
  for(let i=0;i<3;i++)spark(X,Y,Z,3.5,'#ffd98a',.25);
  puff('smoke',X,Y,Z,{r:.19,vy:.48,life:.36,a:.48});
  if(++v.rafaga<2+v.tipo)v.recarga=.17;
  else{
   v.rafaga=0;v.recarga=(v.tipo===2?2.45:2.85)*dif().reaccion*(v.jefe?.st==='muerto'?1.55:1);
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
 // Explosión en cadena: bola de fuego, detonaciones a lo largo del casco, chapas encendidas y hongo de humo.
 function explotar({X,Z,d,tipo}){
  const q=tipo===2?1.25:1;
  boomFx(X,1.3,Z-.2,1.75*q);SFX.boom(panOf(X),1.25);shake=Math.max(shake,.8);
  lights.push({X,Y:1.6,Z,r:20*q,life:.55,max:.55});
  for(let i=0;i<13;i++)puff('fire',X+rand(-1.8,1.8),rand(.8,2),Z-.25,{vx:rand(-1.6,1.6),vy:rand(1.6,4.6),r:rand(.6,1.15)*q,gr:rand(1.6,3)*q,life:rand(.55,1.05),a:.7,vr:rand(-2,2)});
  for(let i=0;i<6;i++)trozos.push({X:X+rand(-1.5,1.5),Y:1.8,Z:Z-.3,vx:rand(-6.5,6.5),vy:rand(5,9.5),vz:rand(-1.6,.4),t:0,estela:0});
  for(const [t,dx,m] of [[.15,-2.3,1],[.32,1.9,1.1],[.55,-.4,1.35]])late.push({t,fn(){
   boomFx(X+d*dx,1.5,Z-.2,m*q);SFX.boom(panOf(X+dx),.7);shake=Math.max(shake,.45);
   for(let i=0;i<4;i++)puff('fire',X+d*dx+rand(-.5,.5),1.8,Z-.25,{vy:rand(2,4),r:rand(.5,.9),gr:2,life:rand(.5,.8),a:.7});
  }});
  for(const t of [.1,.25,.4,.55,.7])late.push({t,fn(){
   for(let i=0;i<5;i++)puff('smoke',X+rand(-1.9,1.9),rand(1.5,3),Z-.1,{vx:rand(-.7,.9),vy:rand(2.2,4.4),r:rand(.7,1.2)*q,gr:rand(1.3,2.2)*q,life:rand(2,3.3),a:.88});
  }});
 }
 function volarTorre(){
  tapas.push(Columna.soltarTapa(v));if(tapas.length>5)tapas.shift();
  v.jefe.st='dentro';v.jefe.sale=0;v.altV-=1.4;
 }
 function dano(parte,fuerza,rueda){
  v.golpe=Math.max(v.golpe,.13);v.altV+=Math.min(.3,fuerza*.03);
  if(parte==='cabina'&&v.cabina){
   v.cabina=Math.max(0,v.cabina-fuerza);
   if(!v.cabina)Misiones.hablar('Cabina en silencio. ¡Cortales el paso!','SOSA',true);
  }
  if(parte==='rueda'&&v.pinchada<0){
   v.neumaticos[rueda]-=fuerza;
   if(v.neumaticos[rueda]>0)return;
   v.pinchada=rueda;frenados++;SFX.impact('metal',panOf(v.X));
   if(round===1)Misiones.hablar('Rueda pinchada. Ahora la rejilla naranja.','ACOSTA',true);
  }
  if(parte==='torre'&&v.torre){
   v.torre=Math.max(0,v.torre-fuerza);
   if(!v.torre){silenciadas++;volarTorre();boomFx(v.X,2.9,v.Z,1);SFX.boom(panOf(v.X),.7);shake=Math.max(shake,.35);
    for(let i=0;i<7;i++)puff(i<4?'fire':'smoke',v.X+rand(-.5,.5),2.8,v.Z-.2,{vy:rand(2,4.5),r:rand(.4,.75),gr:1.6,life:i<4?rand(.4,.8):rand(1.2,2),a:.7})}
  }
  if(parte==='motor'||parte==='chapa')v.motor=Math.max(0,v.motor-fuerza*(parte==='chapa'?.19:1));
  const neutralizado=round===3?!v.torre&&!v.motor:!v.motor||round===2&&v.pinchada>=0&&!v.torre;
  if(!neutralizado)return;
  if(round===1&&!v.descargo)limpios++;
  if(v.torre)volarTorre();
  fuera++;v.fin=1.45;v.torre=v.cabina=0;
  chatarra.push({tipo:v.tipo,d:v.d,X:v.X,Z:v.Z,edad:0,impulso:v.velocidad||0,k:v.k});
  points+=Math.round((round===3?850:350)*dif().puntos);charge(10);
  explotar(v);
  if(round===3)Misiones.hablar('¡Cayó el blindado! Despejá la escolta del Capitán.','SOSA',true,true);
 }
 function impacto(px,py){
  if(!v||v.fin)return false;
  const z=Columna.zona(v,px,py);if(!z)return false;
  const X=worldX(px,v.Z),Y=worldY(py,v.Z);
  const poder=weapon().power*(1+.2*pk.perfora)*(furyT>0?2:1);
  if(z.parte==='jefe'){
   const j=v.jefe;stat.hits++;bloodFx(X,Y,v.Z-.6,z.cabeza,false);j.hp-=poder*(z.cabeza?3:1);hit=.13;marca=z.cabeza?'cabeza':'impacto';
   if(j.hp<=0){
    j.st='muerto';points+=Math.round(150*dif().puntos);
    kill({kind:'pesado',k:{...KIND.soldado,score:250},altura:true,X,Z:v.Z,pose:{hx:px,hy:py,hr:10}},z.cabeza);
    Misiones.hablar('Sin jefe tiran más lento. Ahora el motor.','ACOSTA',true);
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
  if(round===3)return 'CAPITÁN · '+(!v||v.motor&&v.torre?'MOTOR Y TORRETA':v.torre?'ROMPÉ LA TORRETA':'ROMPÉ EL MOTOR');
  if(camion)return 'CONVOY ALIADO · CUBRÍ A SOSA';
  return (round===1?'TRANSPORTES':'BLINDADOS')+' DETENIDOS · '+fuera+'/'+total;
 }
 function progreso(){
  if(!total)return 1;
  let avance=0;
  if(v&&!v.fin){
   avance=1-v.motor/v.vidaMotor;
   if(round===2)avance=Math.max(avance,((v.pinchada>=0?1:0)+1-v.torre/v.vidaTorre)/2);
   if(round===3)avance=1-(v.motor+v.torre)/(v.vidaMotor+v.vidaTorre);
  }
  return (fuera+avance)/total;
 }
 function cierre(n){
  if(n!==3)return;
  const bono=Math.round((1000+limpios*300+silenciadas*100)*dif().puntos);
  points+=bono;SFX.cruceLibre();
  const precision=Math.min(100,Math.round(100*(stat.hits-base.hits)/Math.max(1,stat.shots-base.shots)));
  const filas=[['DESEMBARCOS EVITADOS',limpios],['RUEDAS PERFORADAS',frenados],['TORRETAS ANULADAS',silenciadas],['PRECISIÓN',precision+' %'],['BONIFICACIÓN','+'+bono]];
  Misiones.cine({T:6,dibujar:t=>Misiones.placa(t,filas,'LUCES EN LA AVENIDA','CAPÍTULO III  /  AVENIDA DE MAYO','PASO LIBRE',
   ['«Veo la cúpula, Cabral. Nos necesitan en las','escalinatas. Seguí hasta la plaza.»  — Ríos'],(t,quieto)=>{
    const w=800+(quieto?0:Math.min(6,t)*5);
    c.drawImage(IMG.cupula,385-w/2,-16,w,w*.75);
   }),fin(){transition=.4}});
 }
 function guardar(){return {id:'avenida',base:{...base},frenados,silenciadas,limpios,
  chatarra:chatarra.map(({tipo,d,X})=>({tipo,d,X}))}}
 function restaurar(d){
  if(d.id!=='avenida')return;
  chatarra=(Array.isArray(d.chatarra)?d.chatarra:[]).slice(0,7)
   .filter(r=>[0,1,2].includes(r?.tipo)&&Math.abs(r.d)===1&&Number.isFinite(r.X))
   .map(r=>({...Columna.crear(r.tipo,r.d),X:r.X,edad:15}));
  for(const k in base)if(Number.isSafeInteger(d.base?.[k]))base[k]=clamp(d.base[k],0,stat[k]);
  frenados=clamp(d.frenados|0,0,7);silenciadas=clamp(d.silenciadas|0,0,5);limpios=clamp(d.limpios|0,0,2);
 }
 Misiones.registrar('avenida',{nivel,oleada,paso,objetivo,progreso,blancos,onda,cierre,guardar,restaurar,
  objetos:()=>[...chatarra.map(r=>[r.Z+.1,Columna.restos,r]),...tapas.map(p=>[p.Z,Columna.dibujarTapa,p]),...(v&&!v.fin?[[v.Z,Columna.dibujar,v]]:[])],cumplida:()=>fuera===total&&!v});
 return {get vehiculo(){return v}};
})();
