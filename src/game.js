'use strict';
/* CABRAL — simulación.
   El mundo está en metros: X lateral, Y altura, Z distancia a la cámara. Piso, coberturas, enemigos
   y hasta cada pie se proyectan con la misma cámara: por eso nada "flota". */
const $=s=>document.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),rand=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,pick=a=>a[Math.random()*a.length|0];
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},damp=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt);
const F=900,PXM=319; // focal en px; px por metro en el sprite del soldado

// covers/drums: [x en pantalla, px por metro (cuanto más, más cerca), tipo]
const SCENES={
 plaza:{id:'plaza',name:'PLAZA DEL CONGRESO',hor:483,camH:1.72,base:541,suelo:546,v:'l',img:'plaza',sky:'plaza_cielo',floor:'plaza_piso',
  fires:[[1462,470,60]],far:[-9,9,25],edge:true,
  covers:[[365,64,'auto'],[800,60,'barrera'],[1235,66,'columna'],[590,87,'bolsas'],[1035,90,'cajas'],[235,118,'tambores'],[1375,121,'barrera']],
  drums:[[735,78],[1180,104],[420,112]]},
 mayo:{id:'mayo',name:'PLAZA DE MAYO',hor:392,camH:2.02,base:497,suelo:494,v:'l',img:'mayo',sky:'mayo_cielo',floor:'mayo_piso',front:'mayo_frente',
  fires:[[78,385,60],[1555,390,60]],far:[-6,6,17.6],edge:true,
  covers:[[395,65,'columna'],[810,62,'bolsas'],[1225,68,'auto'],[575,94,'barrera'],[1070,96,'tambores'],[255,133,'bolsas'],[1370,135,'cajas']],
  drums:[[690,74],[945,104],[430,135]]},
 alto:{id:'alto',name:'BALCÓN DEL CABILDO',hor:108,camH:5.1,base:292,suelo:293,v:'h',img:'alto',objs:'alto_obj',front:'alto_frente',
  fires:[[135,265,55],[1530,370,60]],far:[-12,12,25],edge:false,
  covers:[[410,57,'auto'],[805,53,'barrera'],[1200,58,'columna'],[610,70,'cajas'],[1030,72,'bolsas'],[365,90,'barrera'],[1250,91,'tambores'],[815,81,'bolsas']],
  drums:[[705,62],[930,86],[480,83]]}
};
// hide/peek: [dx respecto del centro, altura que tapa, lado por el que se asoma]
const COVER={
 barrera:{hp:230,mat:'piedra',w:2.1,hide:[0,.95],peek:[[-.5,.95],[.5,.95],[-1.32,0,-1],[1.32,0,1]]},
 bolsas:{hp:150,mat:'arena',w:2.1,hide:[0,.97],peek:[[-.5,.97],[.5,.97],[-1.34,0,-1],[1.34,0,1]]},
 columna:{hp:250,mat:'piedra',w:2.6,hide:[-.1,.92],peek:[[-.6,.92],[.25,.92],[-1.62,0,-1]]},
 cajas:{hp:70,mat:'madera',w:2.1,hide:[-.35,1.08],peek:[[-.45,1.1],[-1.3,0,-1],[1.42,0,1]]},
 tambores:{hp:130,mat:'metal',w:1.9,hide:[0,.9],peek:[[-.62,.9],[.62,.9],[-1.2,0,-1],[1.2,0,1]]},
 auto:{hp:300,mat:'metal',w:4.1,hide:[-1.35,.88],peek:[[-1.5,.9],[1.65,.9],[.15,1.38]]}
};
const KIND={
 soldado:{row:0,hp:3,size:1,score:100,speed:4.3,eye:'#ff2410'},
 granadero:{row:1,hp:4,size:1.02,score:150,speed:3.9,eye:'#ffc01a'},
 tirador:{row:2,hp:2,size:.98,score:200,speed:4.4,eye:'#35ff5a'},
 pesado:{row:3,hp:26,size:1.2,score:400,speed:1.25,eye:'#c43bff',big:true},
 capitan:{row:3,hp:64,size:1.35,score:1200,speed:2.1,eye:'#c43bff',big:true},
 demoledor:{row:3,hp:19,size:1.33,score:550,speed:1.65,eye:'#ffaa22',big:true},
 jefe:{row:3,hp:351,size:1.58,score:2500,speed:1.05,eye:'#70eeff',big:true}
};
// El texto puede ser una función del nivel que se va a obtener (1 a 3).
const enTotal=n=>n>1?' en total':'';
const PERKS=[
 ['perfora','Munición perforante','Tus balas atraviesan las coberturas y pegan +20%.'],
 ['cargador','Cargador ampliado','+40% de munición por cargador.'],
 ['manos','Manos rápidas','Recargás un 35% más rápido.'],
 ['chaleco','Chaleco reforzado','Recibís 20% menos de daño.'],
 ['granadas','Bandolera','+2 granadas al iniciar cada nivel y +15% de radio.'],
 ['vida','Botiquín de campaña','+25 de vida máxima y te curás 50.'],
 ['sangre','Sangre fría','Recuperás hasta 4 de vida por baja a la cabeza.'],
 ['cadencia','Cerrojo aceitado','+18% de cadencia de fuego.'],
 ['furia','Furia prolongada','La furia dura hasta 3 s más y carga más rápido.'],
 ['combo','Instinto','La racha aguanta 1,5 s más.'],
 ['enlace','Enlace aéreo','El apoyo carga 30% más rápido y tira 2 bombas más.'],
 ['pulso','Pulso firme','Mucha menos dispersión al disparar.'],
 ['piernas','Piernas de granadero',n=>'Caminás y corrés un '+VALOR.piernas[n]+'% más rápido'+enTotal(n)+'.'],
 ['rodada','Rodada extra',n=>'Sumás una casilla de rodar. Quedás con '+(RODADAS+n)+'.'],
 ['recarga','Recarga rodando',n=>'Cada rodada repone el '+VALOR.recarga[n]+'% del cargador.'],
 ['trinchera','Paso de trinchera',n=>'A cubierto te movés al '+VALOR.trinchera[n]+'% de tu velocidad, no al '+VALOR.trinchera[n-1]+'%.'],
 ['aliento','Segundo aliento',n=>'Un golpe mortal te deja en pie con '+VALOR.aliento[n]+' de vida. Una vez '+(campaign?'por nivel':'cada '+roundsPerStage+' oleadas')+'.']
];
// Valores por nivel de la mejora; el 0 es sin la mejora.
const RODADAS=3,VALOR={piernas:[0,15,25,35],recarga:[0,15,25,35],trinchera:[35,50,65,80],aliento:[0,25,40,55]};
const topeMejora=id=>id==='rodada'?2:3; // rodando no te pegan las balas: con seis casillas sería demasiado
const casillas=()=>Array(RODADAS+pk.rodada).fill(0);
const velocidad=corre=>(corre?530:290)*(1+VALOR.piernas[pk.piernas]/100)*(1-cover*(1-VALOR.trinchera[pk.trinchera]/100));
const keys=new Set(),aim={x:800,y:460};
let challenge=false;
let state='ready',campaign=true,fpv=false,time=0;
// wave es el nivel en campaña y el contador global en modo infinito.
const roundsPerStage=3;
let round=1;
const hasNextRound=()=>campaign&&round<roundsPerStage;
const waveNumber=()=>campaign?(wave-1)*roundsPerStage+round:wave;
let wave,points,hp,maxHp,ammo,bombs,x=800,dir,roll,rest,cover=0,reload,reload0=1.45,reloadStep,fire,walking=0,calm;
let hit=0,marca='impacto',hurt=0,hurtDir=0,shake=0,slow=0,freeze=0,bloom=0,kick=0,kickV=0,flashT=0,heat=0,gunX=800,gunY=640;
let combo=0,comboT=0,bestCombo=0,fury=0,furyT=0,pk,stat,recent=[],announce=null,tokens=0,boss=null,transition=0,intro=0,spawn=0,queue=[];
let lightning=0,nextLight=6,heartT=0;
let sc=SCENES.plaza,covers=[],drums=[],foes=[],shots=[],nades=[],fx=[],drops=[],decals=[],tracers=[],casings=[];
let air=0,strike=null; // apoyo aéreo
let golpes=0,bombardeando=false,bajasAire=0; // para las medallas
let rolls=[0,0,0],rollNo=0;
let alientoUsado=0,gracia=0; // nivel en que se gastó el segundo aliento (0: disponible) · segundos sin daño al levantarse
// agache: lo que se ve de la cobertura. Sigue a cover con un resorte, así el cuerpo tiene peso; las reglas usan cover.
let agache=0,agacheV=0;
let asoma=0,asomo=0,asomoV=0,sosten=0,temblor=0,boca=[800,627]; // tirar agachado (asomo.js) y dónde quedó la boca del arma
let muerte=0,ladoMuerte=1,finEn=0; // segundos desde que cayó Cabral y hacia dónde
const BOTIN=9; // tiempo para agarrar premios con la oleada ya ganada; no corre mientras les estás tirando
// Respiro entre el último tiro y el cierre: la placa nunca entra en el mismo momento en que terminás de jugar.
const RESPIRO=[.9,2.2]; // entre oleadas · al cerrar el nivel
let respiro=0,esperaBotin=0;
let fondoPlaca=null; // la placa del nivel queda de fondo hasta el premio: no se vuelve a ver la partida
let botin=-1,reserva=0; // cuenta regresiva (-1: todavía no empezó) · granadas ganadas para el nivel que viene
let gatillado=false,gatillo=0; // último gatillazo en seco
let vistaPrevia=null,corte=0,corteMax=1,corteFuria=false; // cámara anterior a la furia y transición entre vistas
let camX=0,viewX=0,viewY=0,lookX=0,yaw=0,walk3=.0046;
const ROLL=.46,ROLL_CD=10, // cada rodada vuelve a los 10 s de usarla
 rollsLeft=()=>rolls.filter(t=>t<=0).length,rollSpeed=()=>fpv?1020:780,minX=()=>fpv?40:180,maxX=()=>fpv?1560:1420;
const total=()=>campaign?routeIds.length:Infinity;
const heavy=()=>sc===SCENES.alto;
const capacity=()=>Math.round(weapon().mag*(1+.4*pk.cargador));

// ───────── cámara ─────────
const sOf=Z=>F/Z;
function proj(X,Y,Z){const s=F/Z;return{x:800+(X-camX)*s+viewX,y:sc.hor+(sc.camH-Y)*s+viewY,s}}
const worldX=(px,Z)=>camX+(px-viewX-800)/sOf(Z),worldY=(py,Z)=>sc.camH-(py-viewY-sc.hor)/sOf(Z);
const panOf=X=>clamp((X-camX)/9,-1,1);
function camera(dt){
 // En FPV el cuerpo se desplaza de verdad: el parapeto corre 1:1 con la vista externa y el resto según su distancia.
 // Después la mirada se reacomoda de a poco hacia el centro, para no dejar enemigos fuera de cuadro.
 walk3=damp(walk3,fpv?.0046:.0008,12,dt);camX=(x-800)*walk3;
 yaw=damp(yaw,fpv?camX*lerp(18,62,Math.min(1,((x-800)/640)**2)):0,roll>0?.25:1.2,dt); // cerca del centro casi no corrige: lo que rodaste, queda
 lookX=damp(lookX,-(aim.x-800)*.02,9,dt);viewX=lookX+yaw;viewY=damp(viewY,-(aim.y-450)*.014,9,dt);
}

// ───────── partida ─────────
function reset(){
 Instruccion.cancelar();
 reserva=0;fpv=false;vistaPrevia=null;corte=0;walk3=.0008;camX=0;
 vistos.clear();wave=1;derrotas={nivel:0,n:0};points=alientoUsado=0;pk=Object.fromEntries(PERKS.map(p=>[p[0],0]));maxHp=hp=100;combo=bestCombo=fury=furyT=air=0;
 if(challenge){
  wave=32;for(const key in pk)pk[key]=3;
  for(const key of ['manos','combo','enlace','granadas','cargador'])pk[key]=2;
  // Estas se ganan jugando: si vinieran puestas, los récords anteriores no se podrían comparar.
  for(const key of ['piernas','rodada','recarga','trinchera','aliento'])pk[key]=0;
  hp=maxHp=175;
 }
 stat={shots:0,hits:0,heads:0,kills:0,shot:0,reintentos:0};nextWave();
}
function build(){
 sc=SCENES[sector()];setupStage();
 covers=sc.covers.map(([sx,s,type])=>{const d=COVER[type];return{type,d,e:ART.props[type+'_'+sc.v],X:(sx-800)/s,Z:F/s,hp:d.hp,max:d.hp,foe:null,jolt:0,img:null,box:null}});covers.forEach(v=>c.drawImage(tex(v),0,0));
 drums=sc.drums.slice(0,wave>1?3:2).map(([sx,s],indice)=>({indice,X:(sx-800)/s,Z:F/s,hp:3,e:ART.props['explosivo_'+sc.v],box:null}));
}
function nextWave(control){
 sacos.fill(2);reiniciarPostura();limpiarCombate();enfriarDeGolpe();apagarFuria();
 boca=fpv?[800,655]:[858,652];
 round=1;
 dir=1;cover=roll=rest=reload=fire=hit=hurt=shake=transition=walking=slow=freeze=bloom=kick=kickV=flashT=tokens=yaw=0;
 Rachas.comenzar(true,control?.mejorRacha);if(furyT>0)fury=Math.min(100,fury+100*furyT/furyDuration());furyT=0;soltarVista();x=800;agache=agacheV=asoma=asomo=asomoV=sosten=temblor=0;rolls=casillas();rollNo=gracia=0;if(campaign||wave-alientoUsado>=roundsPerStage)alientoUsado=0;calm=9;recent=[];boss=null;gunX=800;gunY=640;reloadStep=3;
 foes=[];shots=[];nades=[];fx=[];drops=[];decals=[];tracers=[];casings=[];late=[];flights=[];camion=null;charcos=[];lente=[];muerte=gatillo=0;clicSeco=false;strike=null;bombas=[];nextJet=rand(9,22);
 Jefes.limpiar();build();Misiones.nivel();if(automatica())c.drawImage(brasa(),0,0);ammo=capacity();bombs=3+2*pk.granadas+reserva;reserva=0;
 if(control){
  Profundidad.iniciar();restaurarEncuentro(control);cabeceraOleada();
 }else beginRound();
}
function reinforce(){
 round++;
 hp=Math.min(maxHp,hp+Math.round(10*dif().cura));bombs=Math.max(bombs,1+pk.granadas);
 Rachas.comenzar(false);fire=hit=slow=freeze=tokens=0;
 recent=[];boss=null;alarm=null;foes=[];shots=[];nades=[];drops=[];
 for(const v of covers)v.foe=null;
 limpiarCombate();beginRound();SFX.wave()
}
// La furia se juega siempre en primera persona; al terminar vuelve la cámara que tenías.
function cambiarVista(v,furia){
 if(fpv===v)return;fpv=v;x=clamp(x,minX(),maxX());corteFuria=!!furia;corte=corteMax=furia?.42:.2;
}
function soltarVista(){if(vistaPrevia===null)return;const v=vistaPrevia;vistaPrevia=null;cambiarVista(v,true)}
function beginRound(){
 Profundidad.iniciar();
 iniciarImpacto();Jefes.limpiar();
 golpes=0;const n=campaign?[6,8,10,12,14,15,16][wave-1]+(round-1)*(1+Math.ceil(wave/2)):Math.min(10+Math.round(wave*3.1),48);
 queue=[];
 for(let i=0;i<n;i++){
  const r=Math.random();
  queue.push(wave>=3&&r<Math.min(.21,.065+wave*.008)?'pesado':wave>=2&&r<Math.min(.39,.2+wave*.012)?'tirador':r<.40+Math.min(.12,wave*.02)?'granadero':'soldado')
 }
 for(let i=0;i<3;i++)queue[i]='soldado';queue[3]='granadero';
 if(campaign&&round===2)queue[1]=wave>=2?'tirador':'granadero';
 if(campaign&&round===3)queue[2]='granadero';
 if(wave>=2&&(!campaign||round===2||wave>=4&&round===3||wave>=6))queue.splice(4,0,'demoledor');
 if(!campaign&&wave>=8&&wave%5!==0)queue.splice(8,0,'capitan');
 if(campaign&&(wave===3||wave===6)&&!hasNextRound())queue.splice(5,0,'capitan');
 if(campaign?wave===total()&&!hasNextRound():wave%5===0)queue.splice(campaign?queue.length:6,0,'jefe');
 arrancarOleada();
}
// Pone en marcha una oleada con la cola ya armada. Un punto de control de misión la retoma desde acá.
function arrancarOleada(){
 baseOleada.total=queue.length;Misiones.oleada(round);
 spawn=0;intro=2.2;announce=null;botin=-1;pedirCamion();
 for(let i=0;i<3;i++)if(enlist(queue[0],round===1))queue.shift();
 cabeceraOleada();
}
function cabeceraOleada(){
 $('#place').innerHTML='<i class="flag"></i>'+(practica?'ENTRENAMIENTO · ':campaign?'NIVEL '+wave+'/'+total()+' · ':'')+sc.name;
 $('#wave').textContent=String(campaign?round:wave).padStart(2,'0');anunciarOleada();$('#total').textContent=campaign?' / 03':'  ∞';
 const bars=campaign?roundsPerStage:5;$('#bars').innerHTML='<i></i>'.repeat(bars);
 [...$('#bars').children].forEach((b,i)=>b.style.background=i<=((campaign?round:wave)-1)%bars?'#ffce4c':'');
 $('#gun').textContent=weapon().name;$('#air').hidden=inside();hud();
}
const maxAlive=()=>Math.max(3,Math.min(3+Math.ceil(wave*.6)+(round===3?1:0),7+Math.floor(pressure()))+dif().vivos);
const maxAttack=()=>Math.max(1,Math.min(2+Math.floor(wave/2.5),4+Math.floor(pressure()*.75))+dif().fichas+(ordenT>0?1:0));

// ───────── enemigos ─────────
// Hasta dónde llega el piso pintado: más lejos, los pies quedarían sobre la pared o los árboles del fondo.
const fondo=()=>sc.camH*F/(sc.suelo-sc.hor);
const freeCovers=()=>covers.filter(v=>v.hp>0&&!v.foe);
function enlist(kind,placed){
 const k=KIND[kind];let cv=null;
 if(!k.big){const fr=freeCovers();const vis=fr.filter(coberturaALaVista);if(fr.length)cv=pick(vis.length?vis:fr);else if(covers.filter(v=>v.hp>0).length>=3)return false} // sin coberturas en pie, avanzan a pecho descubierto
 const life=Math.round(k.hp*(1+.125*Math.min(wave-1,12)+.52*pressure()));
 const f={kind,k,cv,size:k.size,hp:life,max:life,X:0,Z:0,vx:0,vz:0,h:.85,lean:0,leanV:0,yaw:0,st:'run',tm:0,age:0,flash:0,muzzle:0,recoil:0,gun:.35,thr:-1,
  peeks:0,burst:0,next:0,stag:0,nadeCd:kind==='granadero'?rand(.2,1.2):rand(5,11),feet:[],ph:rand(0,9),dead:0,aimX:800,lock:0,tok:false,way:[],vis:0,bar:0,up:0};
 if(placed&&cv){f.X=cv.X+cv.d.hide[0];f.Z=cv.Z+.55;f.st='hide';f.tm=rand(.2,2.2);f.h=.05;f.vis=1}
 else{
  const tz=cv?cv.Z+.6:F/rand(64,80);
  if(sc.edge&&Math.random()<(Misiones.id==='plaza'?1:sc.lados??.55)){const sd=cv?(Math.sign(cv.X)||pick([-1,1])):pick([-1,1]);f.Z=Math.min(tz+rand(.4,2.4),fondo());f.X=sd*(1000/sOf(f.Z)+rand(.3,2.4));f.vis=1}
  else{f.Z=Math.min(sc.far[2]+rand(-1,1),fondo());f.X=rand(sc.far[0],sc.far[1]);if(cv)f.X=lerp(f.X,cv.X,.4)}
  if(cv)route(f,cv);else f.way=[[rand(-4,4),tz]];
 }
 if(kind==='demoledor'){f.tm=2.6;f.way=[[pick([-3,3]),13]]}
 if(cv)cv.foe=f;
 for(const i of[0,1])f.feet.push({X:f.X+(i?.17:-.17),Y:0,Z:f.Z,sx:0,sz:0,sw:0,on:true});
 if(kind==='jefe'||kind==='capitan'){boss=f;f.golpesInicio=golpes;if(kind==='jefe')iniciarDuelo(f);if(kind==='jefe'){announce=null;SFX.entrada()}else{SFX.wave()}}
 foes.push(f);presentar(f);return true;
}
function route(f,cv){
 const hx=cv.X+cv.d.hide[0],hz=cv.Z+.55;f.way=[];
 if(f.Z<cv.Z+1.2||Math.abs(f.X-hx)>1.5)f.way.push([hx+Math.sign(f.X-hx)*.8,cv.Z+1.15]);
 f.way.push([hx,hz]);
}
function leave(f){if(f.cv&&f.cv.foe===f)f.cv.foe=null;f.cv=null}
function relocate(f,avanzar){
 const fr=freeCovers().filter(v=>v!==f.cv);if(!fr.length)return false;
 const n=mejorCobertura(f,fr,avanzar);
 leave(f);f.cv=n;n.foe=f;f.st='run';f.peeks=0;f.thr=-1;f.lock=0;route(f,n);release(f);return true;
}
// fichas de ataque: nunca te tiran todos a la vez
const take=f=>{if(f.tok)return true;if(tokens>=maxAttack())return false;tokens++;return f.tok=true};
const release=f=>{if(f.tok){f.tok=false;tokens--}};
function go(f,tx,tz,sp,dt){
 const dx=tx-f.X,dz=tz-f.Z,d=Math.hypot(dx,dz),v=Math.min(sp,d*7);
 f.vx=damp(f.vx,d>.01?dx/d*v:0,9,dt);f.vz=damp(f.vz,d>.01?dz/d*v:0,9,dt);
 f.X+=f.vx*dt;f.Z+=f.vz*dt;return d;
}
function muzzleAt(f){const m=f.pose?.muzzle||proj(f.X,1.2,f.Z);return{X:worldX(m.x,f.Z),Y:worldY(m.y,f.Z),Z:f.Z-.3}}
function shootAt(f,target,dmg,speed=1.75){
 f.muzzle=.055;f.recoil=1;SFX.foe(panOf(f.X),f.k.big?f.Z*.6:f.Z);
 shots.push({...muzzleAt(f),target,t:0,dmg,speed,gy:rand(-30,60)});
}
const foeDmg=()=>Math.min(9,3.6+wave*.65+(round-1)*.35)+pressure()*1.7;
// solo se asoman por donde el jugador los puede ver
const peekFrom=(cv,ps)=>{const v=ps.filter(p=>{const q=proj(cv.X+p[0],1,cv.Z).x;return q>50&&q<1550});return porDondeAsomar(cv,v.length?v:ps)};
// Sale de la cobertura a tirar: por dónde, cuánto tarda en apuntar y cuántos tiros.
function asomarse(f){
 const cv=f.cv;f.cubre=false;
 f.st='peek';f.apunta=1.5*(dif().reaccion>1?dif().reaccion:1);f.pk=peekFrom(cv,cv.d.peek);f.up=0;f.next=0;f.after=.4;f.aimX=x;f.fe=rand(0,Math.min(.8,.1+wave*.09))*torpeza();
 f.tm=f.kind==='tirador'?f.apunta:(Math.max(.34,.68-wave*.035)+rand(0,.22))*dif().reaccion;
 f.burst=f.kind==='tirador'?1:Math.min(3+(Math.random()*3|0)+(wave>>2),8);
}
const waiting=()=>cine||intro>.9||muerte>0||state==='ready';
function think(f,dt){
 f.age+=dt;f.vis=Math.min(1,f.vis+dt*1.8);f.flash-=dt;f.muzzle-=dt;f.stag-=dt;f.nadeCd-=dt;f.bar-=dt;f.apuro=Math.max(0,(f.apuro||0)-dt);f.recoil=damp(f.recoil,0,16,dt);
 if(state==='play'&&!cine)vigilarCuadro(f,dt);
 const big=f.k.big;let H=.86,L=0,gun=.35;
 if(f.kind==='jefe')({H,L,gun}=thinkCommander(f,dt));
 else if(f.kind==='capitan')({H,L,gun}=pensarCapitan(f,dt));
 else if(f.kind==='demoledor'&&!f.tarea)({H,L,gun}=pensarDemoledor(f,dt));
 else if(f.tarea)({H,L,gun}=Misiones.pensar(f,dt));
 else{
 if(f.cv&&f.cv.hp<=0){release(f);leave(f);f.thr=-1;f.lock=0;if(!relocate(f)){f.st='open';f.tm=.5}}
 const cv=f.cv;
 if(f.st==='avance')({H,L,gun}=avanzarSoldado(f,dt));
 else if(f.st==='run'){
  const w=f.way[0];
  if(!w){f.st=big?'plant':cv?'hide':'open';f.tm=.5}
  else if(camionTapa(f)){go(f,f.X,f.Z,0,dt)}
  else{
   const d=go(f,w[0],w[1],f.k.speed*(1+.14*pressure())*(f.apuro>0?1.5:1),dt);H=big?.88:.82;L=clamp(f.vx*.05,-.24,.24);gun=big?.2:.5;
   if(d<(f.way.length>1?.45:.12)){f.way.shift();if(!f.way.length){if(big){f.st='plant';f.tm=.55}else{f.st=cv?'hide':'open';f.tm=rand(.35,1.1)}}}
  }
 }else if(f.st==='hide'){
  go(f,cv.X+cv.d.hide[0],cv.Z+.55,2,dt);H=Math.max(.03,cv.d.hide[1]-.90);gun=.6;f.tm-=dt;
  if(state==='ready'){const p=cv.d.peek[0],u=Math.sin(f.age*.7+f.ph);if(u>-.3){H=p[1]-.40;gun=0}}
  else if(f.tm<=0&&!waiting()){
   const most=1+(wave>3)+(wave>7);
   if(f.nadeCd<=0&&nades.filter(n=>n.foe).length<most&&(f.kind==='granadero'||wave>1)&&take(f)){
    f.st='throw';f.thr=0;f.did=0;f.up=0;f.nadeCd=f.kind==='granadero'?rand(4.5,7.5)/(1+.2*pressure()):rand(13,22)/(1+.28*pressure());f.pk=peekFrom(cv,cv.d.peek.filter(p=>!p[2]));
   }else if(intentarAvance(f)){/* sale a pie */}
   else if(f.peeks>=2&&Math.random()<.4&&relocate(f)){/* cambia de cobertura */}
   else if(take(f)){
    asomarse(f);
   }else f.tm=rand(.2,.6);
  }
 }else if(f.st==='peek'||f.st==='throw'){
  const p=f.pk,side=p[2]||0,tx=cv.X+p[0];go(f,tx,cv.Z+(side?.25:.5),2.8,dt);
  const there=Math.abs(tx-f.X)<(side?.45:.3);
  H=there?(side?.72:Math.min(1.0,Math.max(.5,p[1]-.40+(f.st==='throw'?.14:0)))):Math.max(.05,cv.d.hide[1]-.88);
  L=there?side*.13:0;gun=there?0:.5;if(there)f.up+=dt;
  if(f.st==='throw'){
   if(there&&f.up>.14){
    f.thr+=dt/.95;
    if(f.thr>.12&&!f.did){f.did=1;SFX.pin(panOf(f.X))}
    if(f.thr>.6&&f.did<2){f.did=2;lob(f)}
    if(f.thr>=1){f.thr=-1;f.st='hide';f.tm=rand(1.2,2.4);f.peeks++;release(f)}
   }
  }else if(f.up>.18&&f.stag<=0){
   if(f.kind==='tirador'){
    const was=f.tm;f.tm-=dt;if(f.tm>.36)f.aimX=damp(f.aimX,anticipar(.14,torpeza()),3.2,dt);f.lock=f.burst?1-clamp(f.tm/f.apunta,0,1)+.01:0;
    if(Math.floor(was*7)!==Math.floor(f.tm*7)&&f.tm>0)SFX.lock(f.lock);
    if(f.tm<=0&&f.burst){f.burst=0;f.lock=0;SFX.sniper(panOf(f.X));f.muzzle=.09;f.recoil=2;shots.push({...muzzleAt(f),target:f.aimX,t:.4,dmg:26+pressure()*5,speed:4.2,sn:true,gy:0})}
   }else{f.tm-=dt;if(f.tm<=0&&f.burst&&(f.next-=dt)<=0){f.next=.105;f.guia=anticipar(.57,f.fe);f.burst--;const sp=(135-Math.min(60,wave*9))*dif().punteria*(f.cubre?2.2:1);shootAt(f,f.guia+rand(-sp,sp),foeDmg())}}
   if(!f.burst&&(f.after-=dt)<=0){f.st='hide';f.tm=rand(1,2.3)*(f.kind==='tirador'?1.5:1)*Math.max(.6,1-wave*.04)*dif().descanso;f.peeks+=f.kind==='tirador'?2:1;release(f)}
  }
 }else if(f.st==='plant'){ // pesados: pie firme y ráfaga larga que te va barriendo
  go(f,f.X,f.Z,0,dt);H=.84;gun=0;f.tm-=dt;
  if(f.tm<=0&&!waiting()){
   if(!f.mode){f.mode='mg';f.burst=14;f.next=.25;f.aimX=x-Math.sign(velX||rand(-1,1))*rand(120,260)}
   f.aimX+=clamp(anticipar(.5,.6)-f.aimX,-1,1)*(180+wave*14)*dt;
   if((f.next-=dt)<=0){f.next=.1;f.burst--;shootAt(f,f.aimX+rand(-70,70)*dif().punteria,6+pressure()*1.7,1.7)}
   if(f.burst<=0&&f.thr<0){f.mode=null;f.st='run';f.way=[[clamp(escondido>0||quietud>1?worldX(nearPx(x),f.Z)+pick([-1,1])*rand(2,3.6):f.X+rand(-3.6,3.6),-4.4,4.4),F/rand(62,92)]]}
  }
 }else if(f.st==='open'){ // se quedó sin cobertura: rodilla en tierra
  go(f,f.X,f.Z,0,dt);H=.55;gun=0;f.tm-=dt;
  if(f.tm<=0&&!waiting()){shootAt(f,x+rand(-120,120)*dif().punteria,foeDmg());f.tm=rand(.12,.3);if(Math.random()<.2&&!relocate(f))f.tm=1.2}
 }
 }
 f.h=damp(f.h,H*(big?f.size:1),H>f.h?11:15,dt);f.gun=damp(f.gun,gun,13,dt);
 if(!cine)f.Z=Math.min(f.Z,fondo());
 f.leanV+=((L-f.lean)*130-f.leanV*15)*dt;f.lean+=f.leanV*dt;
 f.yaw=damp(f.yaw,clamp(Math.hypot(f.vx,f.vz)/3.5,0,1),8,dt);
 gait(f,dt,big);
}
// Pasos: el pie de apoyo queda clavado en el mundo; el otro vuela hasta donde va a estar el cuerpo.
function gait(f,dt,big){
 if(f.alto>.05){f.feet.forEach((o,i)=>{o.X=f.X+(i?.2:-.2)*f.size;o.Z=f.Z+(i?-.12:.12);o.Y=.06;o.on=true;o.sw=0});return}
 const v=Math.hypot(f.vx,f.vz),z=f.size,w=.15*z*lerp(1,.45,f.yaw*(v>.3?Math.abs(f.vx)/v:0));
 if(v>.45){
  const T=clamp(1.02-v*.11,.5,.95)*(big?1.12:1),sw=clamp(.42+v*.045,.42,.62);f.ph+=dt/T;
  f.feet.forEach((o,i)=>{
   const p=((f.ph+i*.5)%1+1)%1,ox=i?w:-w;
   if(p<sw){
    if(o.on){o.on=false;o.sx=o.X;o.sz=o.Z}
    const u=p/sw,e=smooth(u),rem=(1-u)*sw*T+(1-sw)*T*.5;
    o.X=lerp(o.sx,f.X+ox+f.vx*rem,e);o.Z=lerp(o.sz,f.Z+f.vz*rem,e);o.Y=Math.sin(Math.PI*u)*(big?.2:clamp(v*.085,.1,.34));o.sw=u;
   }else if(!o.on){
    o.on=true;o.Y=0;o.sw=0;splash(o.X,o.Z,big?9:4);
    if(big){SFX.step(panOf(f.X),true);shake=Math.max(shake,f.kind==='jefe'?.2:.08)}else if(Math.random()<.5)SFX.step(panOf(f.X));
   }
  });
 }else f.feet.forEach((o,i)=>{ // quieto: reacomoda de a un pie
  const st=f.h<.6?.27:.21,tx=f.X+(i?st:-st)*z,tz=f.Z+(i?-.06:.06);
  if(o.on){o.Y=0;if(Math.hypot(tx-o.X,tz-o.Z)>.13&&f.feet[1-i].on){o.on=false;o.sx=o.X;o.sz=o.Z;o.sw=0}}
  else{o.sw+=dt/.2;const e=smooth(o.sw);o.X=lerp(o.sx,tx,e);o.Z=lerp(o.sz,tz,e);o.Y=Math.sin(Math.PI*clamp(o.sw,0,1))*.09;if(o.sw>=1){o.on=true;o.Y=0;o.sw=0}}
 });
}
function die(f,from,head,golpe){
 if(from)f.reaccion=null;
 f.dead=.0001;f.arde=furyT>0;if(f.arde)SFX.incendio(panOf(f.X));release(f);leave(f);f.thr=-1;f.lock=0;f.h+=f.alto||0;f.alto=0;f.estela=[];
 if(f===boss){boss=null;ondas=[];cohetes=[];musica()}
 f.fall=Math.sign(f.leanV)||pick([-1,1]);f.vy=0;f.air=false;f.fv=0;
 if(from&&!f.k.big){
  const d=Math.hypot(f.X-from.X,f.Z-from.Z)||1;f.air=true;f.vx=(f.X-from.X)/d*rand(2,4.5);f.vz=(f.Z-from.Z)/d*2+.6;f.vy=rand(3.2,5.2);f.fall=Math.sign(f.vx)||1;f.spin=f.fall*rand(4,9);
 }else if(golpe&&!from){
  iniciarCaida(f,golpe);
 }else{
  f.vx=f.vx*.6+f.fall*rand(.2,.7);f.vz=f.vz*.4+rand(.3,1.1);
  if(head&&!f.k.big){f.leanV+=f.fall*rand(5,9);f.vz+=1.3;f.vx+=f.fall*.8} // latigazo hacia atrás
  else if(Math.random()<.6||f.k.big)f.rodillas=rand(.4,.75)*(f.k.big?1.5:1); // primero cae de rodillas
 }
}
const tendido=f=>{if(!f.ahogado)charco(f.X+Math.sign(Math.sin(f.lean))*.35,f.Z-.06,rand(1.5,2.2)*f.size,.5)}; // el charco crece bajo el cuerpo
function corpse(f,dt){
 quemar(f,dt);f.Z=Math.min(f.Z,fondo());f.dead+=dt;f.flash-=dt;f.muzzle-=dt;f.age+=dt;
 f.recoil=damp(f.recoil,0,16,dt);
 if(f.air){
  f.vy-=13*dt;f.h+=f.vy*dt;f.X+=f.vx*dt;f.Z+=f.vz*dt;f.lean+=f.spin*dt;
  if(f.h<.16&&f.vy<0){
   f.h=.16;f.air=false;f.down=1;tendido(f);f.leanV=0;f.to=Math.round((f.lean-Math.PI/2)/Math.PI)*Math.PI+Math.PI/2;splash(f.X,f.Z,14);
   f.feet.forEach((o,i)=>{o.X=f.X-Math.sin(f.to)*.62+(i?.12:-.05);o.Z=f.Z-.1;o.Y=.03});
  }
 }else{
  f.vx=damp(f.vx,0,4,dt);f.vz=damp(f.vz,0,4,dt);f.X+=f.vx*dt;f.Z+=f.vz*dt;
  if(f.rodillas>0){
   f.rodillas-=dt;const piso=.44*(f.k.big?f.size:1);if(f.h>piso){f.fv+=6*dt;f.h=Math.max(piso,f.h-f.fv*dt);if(f.h===piso){splash(f.X,f.Z,8);SFX.step(panOf(f.X),f.k.big)}}
   const a=f.fall*.2+Math.sin(f.dead*9)*.07;f.leanV+=((a-f.lean)*60-f.leanV*9)*dt;f.lean+=f.leanV*dt;f.gun=damp(f.gun,1.1,4,dt);if(f.rodillas<=0)f.fv=0;return;
  }
  f.fv+=9.5*dt;if(f.h>.16)f.h=Math.max(.16,f.h-f.fv*dt);else if(!f.down){f.down=1;splash(f.X,f.Z,12);tendido(f);if(f.k.big)shake=Math.max(shake,.4)}
  const to=f.to??f.fall*1.48;f.leanV+=((to-f.lean)*34-f.leanV*7)*dt;f.lean+=f.leanV*dt;f.gun=damp(f.gun,1.1,5,dt);
  if(f.down)reposarPiernas(f,dt);
  else for(const o of f.feet)o.Y=damp(o.Y,0,9,dt);
 }
}
function damage(f,n,head,from,golpe){
 if(f.dead||f.hp<=0||cine)return;
 if(f.escudo>0){golpeEscudo(f,n*(from?2.4:1));return} // las explosiones lo castigan más
 if(from&&f.paves&&!f.paves.caido){soltarPaves(f,false,from);n*=.45} // la onda le arranca el pavés
 if(f.kind==='jefe'){if(f.exhausted)n*=NUCLEO_EXPUESTO;f.recibido+=n;if(f.aguante>0&&(f.aguante-=n)<=0)aturdir(f)}
 const big=f.k.big;f.hp-=n;f.flash=.07;f.bar=2.2;if(!from)stat.hits++;hit=.14;marca=head?'cabeza':'impacto';
 if(from)f.leanV+=rand(-1,1)*(big?.5:3.4);
 if(!big)f.stag=Math.max(f.stag,.2);
 if(f.hp>0){head?SFX.head():big?SFX.armor():SFX.hit();return}
 if(f.kind==='jefe'&&f.phase<4){retorno(f);return}
 f.ahogado=f.agua;desangrar(f,head);die(f,from,head,golpe);kill(f,head,from);
}
function kill(f,head,from){
 stat.kills++;hit=.25;Escuadra.baja(f);marca=head?'cabeza':'baja';Rachas.baja(f,head);
 if(combo>=15)medalla('racha');if(f.kind==='capitan')medalla('capitan');if(f.kind==='jefe')medalla('comandante');if(bombardeando&&++bajasAire>=5)medalla('bombardeo');
 charge((head?9:6)*(f.k.big?3:1));if(!from)support((2.2+escalaApoyo()*.9)*(head?1.3:1)*(f.k.big?2:1)); // las bombas no recargan el apoyo
 if(head){
  stat.heads++;SFX.head();if(stat.heads>=25)medalla('ojo');freeze=window.reducedMotion?.045:.06;
  if(healDelay<=0&&hp<maxHp&&pk.sangre){hp=Math.min(maxHp,hp+4*pk.sangre*sustain());healDelay=.65*pressure()}
 }
 recent=recent.filter(t=>time-t<1.1);recent.push(time);
 const r=recent.length;if(r>=4)medalla('masacre');
 if(r>=2)points+=r*100;
 if(!f.altura&&Math.random()<(f.k.big?1:.13)&&drops.length<2)
  drops.push({X:clamp(f.X,-5,5),Z:Math.max(6.6,f.Z-1.1),y:2.4,v:0,t:9.5,type:hp<45?'botiquin':pick(['botiquin','municion','granadas']),box:null});
 const clave=f.ficha||esJefe(f.kind)&&f.kind;if(clave)Jefes.remate(clave,{X:f.X,Y:(f.h??1)+.4,Z:f.Z});
 if(f.kind==='jefe'){shake=1;for(let i=0;i<3;i++)late.push({t:.12+i*.2,fn:()=>explode(f.X+rand(-.6,.6),rand(.5,1.5),f.Z,1)})}
}
let late=[];
function charge(n){if(furyT<=0){const was=fury;fury=Math.min(100,fury+n*(1+.3*pk.furia)/(1+pressure()*.47));if(was<100&&fury>=100){say('Furia lista');SFX.perk()}}}
function support(n){if(!strike){const was=air;air=Math.min(100,air+n*(1+.3*pk.enlace)/(1+pressure()*.51));if(was<100&&air>=100){say('Apoyo disponible');SFX.perk()}}}
function say(t){announce={t,life:1.2}}

// ───────── granadas ─────────
const NEARZ=2.6; // plano de nuestro parapeto
const restY=()=>worldY(764+viewY,NEARZ);
const nearPx=gx=>fpv?800+(gx-x):gx;
const nearX=gx=>worldX(nearPx(gx),NEARZ);
function lob(f,off){
 const h=f.pose?.hand||proj(f.X,1.6,f.Z);
 nades.push({foe:true,lanzador:f,X0:worldX(h.x,f.Z),Y0:worldY(h.y,f.Z),Z0:f.Z-.2,gx:clamp(x+(off??rand(-50,50))+direction()*60,minX()+20,maxX()-20),t:0,T:1.75,rot:rand(0,12),fuse:Math.max(.7,1.15-pressure()*.13),st:'fly',trail:0});
 SFX.toss();
}
function aimWorld(){ // punto del mundo bajo la mira
 const o=[...foes.filter(f=>!f.dead&&f.pose&&Math.abs(aim.x-f.pose.px)<f.pose.r*1.5&&aim.y>f.pose.hy-f.pose.hr&&aim.y<f.pose.gy),
  ...covers.filter(v=>v.hp>0&&inCover(v,aim.x,aim.y)),...Misiones.blancos().filter(b=>b.contiene?.(aim.x,aim.y))].sort((a,b)=>a.Z-b.Z)[0];
 if(o)return{X:worldX(aim.x,o.Z),Z:o.Z+(o.d?.45:0)};
 const Z=F/clamp((aim.y-viewY-sc.hor)/sc.camH,40,160);return{X:worldX(aim.x,Z),Z};
}
const returnable=()=>nades.find(n=>n.foe&&n.st==='land'&&Math.abs(n.gx-x)<230);
function confirmarGranada(){hit=.32;marca='granada';SFX.despeje()}
function throwNade(){
 const back=returnable(),p=aimWorld();
 if(back){Object.assign(back,{foe:false,st:'fly',t:0,T:.72,X0:nearX(back.gx),Y0:restY(),Z0:NEARZ,X1:p.X,Z1:p.Z});points+=150;charge(15);confirmarGranada();medalla('devuelta');SFX.toss();return}
 if(!bombs){SFX.empty();return}
 bombs--;nades.push({foe:false,X0:nearX(fpv?x-70:x),Y0:restY()-.1,Z0:NEARZ,X1:p.X,Z1:p.Z,t:0,T:.8,rot:rand(0,12),st:'fly',trail:0});SFX.pin(0);SFX.toss();
}
function updateNade(n,dt){
 if(n.st==='fly'){
  n.rot+=dt*17;n.t+=dt/n.T;const t=Math.min(1,n.t),X1=n.foe?nearX(n.gx):n.X1,Z1=n.foe?NEARZ:n.Z1,Y1=n.foe?restY():.1;
  n.X=lerp(n.X0,X1,t);n.Z=lerp(n.Z0,Z1,t);n.Y=lerp(n.Y0,Y1,t)+4*(n.foe?(heavy()?1.5:2):1.7)*t*(1-t);
  if((n.trail-=dt)<=0){n.trail=.03;puff('smoke',n.X,n.Y,n.Z,{vy:.15,r:.07,gr:.22,life:.55,a:n.foe?.5:.3})}
  if(n.t>=1){
   if(!n.foe){if(n.practica){boomFx(n.X,.2,n.Z,.55);SFX.boom(panOf(n.X),.5)}else explode(n.X,.2,n.Z,1+.15*pk.granadas,n.lanzador);n.dead=true} // la de práctica no rompe nada
   else{n.st='land';n.t=0;n.spin=9;n.hop=0;SFX.clink(clamp((n.gx-x)/500,-1,1))}
  }
 }else{
  n.t+=dt;n.rot+=dt*n.spin;n.spin=damp(n.spin,0,3.5,dt);const was=n.fuse;n.fuse-=dt;
  if(n.hop===0&&n.t>.26){n.hop=1;SFX.clink(clamp((n.gx-x)/500,-1,1))}
  const r=was>.5?7:14;if(Math.floor(was*r)!==Math.floor(n.fuse*r))SFX.beep(1-n.fuse);
  if(n.fuse<=0){n.dead=true;blastPlayer(n)}
 }
}
function blastPlayer(n){
 const d=Math.abs(n.gx-x);nearBoom(nearPx(n.gx),752);SFX.boom(clamp((n.gx-x)/500,-1,1),1.25);shake=1;
 if(d<225)wound((d<110?40:24)*(protegido()?.45:1)*(roll>0?.5:1),n.gx-x);
 else points+=50;
}
function explode(X,Y,Z,size=1,lanzador){
 const R0=3.1*size;SFX.boom(panOf(X),1);shake=Math.max(shake,clamp(9/Z,.35,.9));boomFx(X,Y,Z,size);decals.push({X,Z,r:1.5*size,t:14});
 if(Instruccion.activa()){Instruccion.onda(X,Z,R0);return} // en la instrucción no se rompe nada
 Profundidad.onda(X,Y,Z,R0);
 Misiones.onda(X,Y,Z,R0);
 const antes=stat.kills,devuelta=lanzador&&!lanzador.dead;
 for(const f of foes)if(!f.dead){const d=Math.hypot(f.X-X,(f.Z-Z)*.75);if(d<R0)damage(f,f.k.big?15:14*(1.35-d/R0),false,{X,Z})}
 if(stat.kills-antes>=4)Rachas.especial('MASACRE',3);
 if(devuelta&&lanzador.dead)Rachas.especial('DEVOLUCIÓN AL REMITENTE',4);
 for(const v of covers)if(v.hp>0){const d=Math.hypot(Math.max(0,Math.abs(v.X-X)-v.d.w/2),(v.Z-Z)*.8);if(d<R0*.8)hurtCover(v,110*size*(1-d/R0))}
 for(const b of drums)if(b.hp>0&&Math.hypot(b.X-X,b.Z-Z)<R0*.85){b.hp=0;b.boom=.13}
 for(const o of nades)if(o.foe&&o.st==='fly'&&!o.dead&&Math.hypot(o.X-X,o.Y-Y,o.Z-Z)<R0*.7){o.dead=true;points+=200}
}

// ───────── coberturas ─────────
function inCover(v,px,py){ // la máscara de alfa permite tirar a través de las ventanillas del auto
 const b=v.box;if(!b)return false;const u=(px-b.x)/b.w,w=(py-b.y)/b.h;if(u<0||w<0||u>=1||w>=1||enHueco(v,u,w))return false;
 const col=u*48|0;return (parseInt(v.e.mask[w*24|0][col>>2],16)>>(3-(col&3))&1)===1;
}
function hurtCover(v,n){
 if(v.hp<=0||Instruccion.activa())return;const era=v.hp/v.max;v.hp-=n;v.jolt=Math.min(1,v.jolt+n*.06);const va=v.hp/v.max;
 if(va>0)for(const m of[.7,.42,.2])if(era>m&&va<=m){morder(v);break}
 if(v.hp<=0){
  v.hp=0;scar(v.X,v.Z);wreck(v);SFX.boom(panOf(v.X),.4);points+=50;
  if(v.type==='auto')late.push({t:.05,fn:()=>explode(v.X,.7,v.Z,1.15)});
 }
}

// ───────── disparo del jugador ─────────
// Con el cargador vacío, el primer gatillazo solo hace clic: es el costo de no haber contado las balas.
// El siguiente vale como la R: recarga y, en el verde, es perfecta. Mantenerlo apretado no recarga. Los clics seguidos no gastan el intento de recarga perfecta, ni lo regalan.
let ultimoGatillo=-9,clicSeco=false; // clicSeco: ya hizo clic con este cargador
function recargarConGatillo(){
 const seguido=time-ultimoGatillo<.3;ultimoGatillo=time;
 if(ammo>0||furyT>0)return;
 if(reload<=0&&!clicSeco){gatillado=false;gatilloSeco();return}
 if(reload<=0||!seguido)startReload();
}
function gatilloSeco(){ // sin balas, con el disparo todavía apretado: clic
 if(gatillado)return; // un clic por gatillazo: hay que soltar y volver a apretar
 gatillado=clicSeco=true;gatillo=.25;kickV+=45;SFX.gatillo(timbre());
}
const timbre=()=>Math.min(wave,arsenal.length)-1;
function shoot(){
 const fast=1+.18*pk.cadencia+(furyT>0?.35:0);fire+=weapon().interval/fast*pesadez();stat.shots++;
 if(furyT<=0)ammo=Math.max(0,ammo-1);
 clicSeco=false;
 SFX.gun(timbre(),automatica()&&furyT<=0?heat:0);if(!ammo&&furyT<=0)SFX.finCarga();flashT=.045;
 kickV+=ARMAS_WEB[timbre()].retroceso;
 calentar();shake=Math.max(shake,.12);if(asomado())polvoDeSacos();
 expulsarVaina();
 const sp=(3+bloom*25)/(1+.8*pk.pulso),a=rand(0,6.283),q=Math.sqrt(Math.random())*sp,[ax,ay]=asistir(),px=ax+Math.cos(a)*q,py=ay+Math.sin(a)*q;
 bloom=Math.min(1,bloom+.13);tracers.push({x:px,y:py,life:.05});
 const dm=poderBala();
 for(const n of nades)if(n.foe&&n.st==='fly'&&!n.dead&&n.sr&&Math.hypot(px-n.sx,py-n.sy)<Math.max(30,n.sr*1.5)){
  n.dead=true;const v=250*mult();points+=v;charge(18);stat.shot++;stat.hits++;if(stat.shot>=3)medalla('aire');freeze=.05;
  explode(n.X,n.Y,n.Z,n.Z>6?.95:.6);Rachas.especial('REFLEJOS',1);confirmarGranada();return;
 }
 if(cohetes.length&&derribarCohete(px,py))return;
 if(Instruccion.impacto(px,py))return; // blancos de cartón de la instrucción
 if(botin>0){ // sin enemigos nada tapa los premios, y alcanza con tirar cerca
  const d=drops.find(d=>d.box&&px>d.box.x-26&&px<d.box.x+d.box.w+26&&py>d.box.y-26&&py<d.box.y+d.box.h+26);if(d){collect(d);stat.hits++;return}
 }
 const list=[...foes.filter(f=>!f.dead&&f.pose),...covers.filter(v=>v.hp>0),...drums.filter(b=>b.hp>0),...drops,...(camion?[{Z:CALLE,camion:true}]:[]),...Misiones.blancos()].sort((p,q)=>p.Z-q.Z);
 let power=1;
 for(const o of list){
  const X=worldX(px,o.Z),Y=worldY(py,o.Z);
  if(o.blanco){if(o.blanco(px,py))return;continue}
  if(o.camion){if(!balaEnCamion(X,Y))continue;hitFx('metal',X,Y,o.Z-1);SFX.impact('metal',panOf(X));return}
  if(o.d){ // cobertura
   if(!inCover(o,px,py))continue;
   o.golpe=(px-o.box.x)/o.box.w;bulletHole(o,px,py);impactoFurioso(X,Y,o.Z-.4);hitFx(o.d.mat,X,Y,o.Z-.4);SFX.impact(o.d.mat,panOf(X));if(Math.random()<.09)SFX.ricochet(panOf(X));hurtCover(o,2.4*dm);
   if(o.foe&&o.foe.st==='hide')o.foe.tm=Math.min(Math.max(o.foe.tm,0)+.1,1.6); // fuego de supresión
   if(pk.perfora&&power===1){power=.6;continue}return;
  }
  if(o.k){ // soldado
   if(o.paves&&!o.paves.caido){power=balaEnPaves(o,px,py,dm,power);if(!power)return}
   const z=o.pose,head=Math.hypot((px-z.hx)/z.hr,(py-z.hy)/(z.hr*1.2))<1,body=seg(px,py,z.nx,z.ny,z.px,z.py)<z.r;
   const pierna=!head&&!body&&z.legsM.find(({pts:l})=>seg(px,py,l[0],l[1],l[2],l[3])<z.r*.5||seg(px,py,l[2],l[3],l[4],l[5])<z.r*.42);
   const leg=!!pierna;
   if(!head&&!body&&!leg)continue;
   if(o.escudo>0){golpeEscudo(o,dm*power,X,Y);stat.hits++;return}
   if(o.accion==='retorno'){hitFx('metal',X,Y,o.Z-.2);SFX.armor();return}
   const golpe=sacudir(o,px,leg,head,leg?(pierna.r.n==='L'?-1:1):0);
   impactoFurioso(X,Y,o.Z-.25);bloodFx(X,Y,o.Z-.2,head,o.k.big);damage(o,(head?(o.k.big?2.5:4):leg?.7:1)*dm*power,head,undefined,golpe);return;
  }
  const b=o.box;if(!b)continue;
  if(o.e&&o.hp!==undefined){ // barril explosivo
   if(px<b.x||px>b.x+b.w||py<b.y||py>b.y+b.h)continue;
   if(!Instruccion.activa())o.hp-=dm;stat.hits++;hit=.1;marca='impacto';SFX.impact('metal',panOf(X));hitFx('metal',X,Y,o.Z-.3);if(o.hp<=0)o.boom=.05;return;
  }
  if(px>b.x-12&&px<b.x+b.w+12&&py>b.y-12&&py<b.y+b.h+12){collect(o);stat.hits++;return}
 }
 // El decorado sólo recibe tiros que no alcanzaron un blanco de juego.
 if(Profundidad.impacto(px,py))return;
 if(py>sc.base+viewY+4){const Z=F*sc.camH/(py-viewY-sc.hor),X=worldX(px,Z);splash(X,Z,7);hitFx('piso',X,.02,Z);if(Math.random()<.06)SFX.ricochet(panOf(X))}
 else hitFx('lejos',worldX(px,30),worldY(py,30),30);
}
function seg(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(px-ax-dx*t,py-ay-dy*t)}
function collect(o){
 o.t=-1;SFX.pickup();let t;
 if(o.type==='botiquin'){const gain=Math.round(35*sustain());hp=Math.min(maxHp,hp+gain);t='+'+gain+' VIDA'}else if(o.type==='municion'){ammo=capacity();reload=0;charge(25);t='MUNICIÓN + FURIA'}else{bombs+=2;if(botin>0&&!hasNextRound())reserva+=2;t='+2 GRANADAS'}
 if(botin>0)botin=Math.max(botin,4);
 say(t);
}
// Rodar mete balas en el cargador. Si con eso se llena, corta la recarga en curso.
function recargaRodando(){
 if(!pk.recarga||furyT>0||ammo>=capacity())return;
 const antes=ammo;ammo=Math.min(capacity(),ammo+Math.ceil(capacity()*VALOR.recarga[pk.recarga]/100));
 if(ammo>=capacity())reload=0;
 SFX.reload(1,timbre(),reload0);say('+'+(ammo-antes)+(ammo-antes===1?' BALA':' BALAS'));
}
function segundoAliento(){
 alientoUsado=wave;hp=VALOR.aliento[pk.aliento];gracia=1.2;slow=.8;shake=1;
 announce={t:'¡SEGUNDO ALIENTO!',life:2.2};SFX.heart();SFX.perk();vibrar(.8,260);
}
function wound(n,from){
 if(muerte>0||gracia>0)return;
 const furioso=furyT>0;if(cine||Instruccion.activa())return;
 golpes++;n=Math.max(1,Math.round(n*(furioso?FURIA_DANO:1)*dif().dano*Math.pow(.8,pk.chaleco)));hp=Math.max(0,hp-n);hurt=furioso?.16:Math.min(.7,.26+n*.018);hurtDir=from||0;calm=0;shake=Math.max(shake,.35+n*.012);
 if(hp<=0&&pk.aliento&&!alientoUsado)segundoAliento();
 if(furioso){latido=1;SFX.armor();return} // el golpe rebota en el fuego
 SFX.hurt();
 if(n>15)Rachas.golpeFuerte();
 salpicarLente(n>15?3:Math.random()<.6?1:0);if(!fpv&&opciones.sangre){const X=worldX(x,NEARZ),Y=worldY(690,NEARZ);puff('blood',X,Y,NEARZ,{r:.04,gr:.4,life:.4,a:.8,vy:.1});gotas(X,Y,NEARZ,8,.8)}
}

// ───────── interfaz ─────────
function hud(){
 const q=(s,v)=>{const e=$(s);if(e.textContent!==v)e.textContent=v};
 q('#view',(fpv?'FPV':'3ª PERSONA')+'  /  '+(roll>0?'RODANDO':!sacos[tramo(x)]?'SIN COBERTURA':protegido()?asomado()?'ASOMADO':'A CUBIERTO':'EN POSICIÓN'));
 q('#hp',String(Math.ceil(hp)));$('#health').style.clipPath='inset(0 '+(100-hp/maxHp*100)+'% 0 0)';$('#hp').style.color=hp<30?'#ff5546':'';
 q('#score',String(points).padStart(6,'0'));q('#count',furyT>0?'∞':String(Math.max(0,ammo)).padStart(3,'0'));q('#gren','×'+bombs);
 [...$('#ammo').children].forEach((e,i)=>e.style.opacity=furyT>0||i<ammo/capacity()*15?1:.2);
 medidorCalor();
 $('#fury i').style.width=(furyT>0?furyT/furyDuration()*100:fury)+'%';$('#fury').className=furyT>0?'on':fury>=100?'full':'';
 const casillero=$('#rolls');casillero.style.setProperty('--n',rolls.length);
 while(casillero.children.length<=rolls.length)casillero.insertAdjacentHTML('beforeend','<div><i></i></div>');
 while(casillero.children.length>rolls.length+1)casillero.lastChild.remove();
 $('#aliento').setAttribute('class',pk.aliento?alientoUsado?'usado':'listo':'');
 const rs=[...rolls].sort((a,b)=>a-b);[...$('#rolls').children].slice(1).forEach((e,i)=>{e.className=rs[i]<=0?'ok':'';e.firstChild.style.width=(1-rs[i]/ROLL_CD)*100+'%'});$('#rolls').className=rollNo>0?'no':'';
 document.body.classList.toggle('furia',furyT>0);$('#air i').style.width=air+'%';$('#air').className=air>=100?'full':'';
 const quedan=queue.length+foes.filter(f=>!f.dead).length;
 q('#left',objetivoOleada(quedan));Misiones.hud();
 Jefes.hud();
}
$('#ammo').innerHTML='<i></i>'.repeat(15);
const MENUS=['ready','prize','perk','parte','win','lost']; // pantallas con música
const musica=()=>{
 const activo=state==='play'&&!muerte,duelo=activo&&boss?.kind==='jefe'&&opciones.musicaJefe;
 if(!activo)SFX.murmullo(0); // el andén se calla en los menús y al caer
 SFX.scene(activo,inside());
 SFX.music(MENUS.includes(state)||activo&&(opciones.combate||duelo),duelo?'duelo':activo?'batalla':state,duelo?boss.phase:0);
};
function show(s){
 if(!['prize','perk','win'].includes(s))fondoPlaca=null;
 state=s;keys.clear();document.activeElement?.blur?.();document.body.dataset.state=s;
 const fin=s==='lost'||s==='win',guardada=campaign&&(practica?{wave}:partida());
 $('section').hidden=s==='play';$('#mode').hidden=s!=='ready';$('#cards').hidden=s!=='perk';$('#action').hidden=s==='perk';$('#stats').hidden=!fin;$('#puesto').hidden=true;
 const old=store.get(recordKey());
 $('#message').hidden=s==='ready'||s==='prize'||s==='parte';$('#message').textContent={pause:'PAUSA',perk:'ELEGÍ UNA MEJORA',win:'REPÚBLICA DEFENDIDA',lost:'CAÍSTE EN COMBATE'}[s]||'';
 $('#epilogo').hidden=s!=='win'||practica;
 if(practica&&fin)$('#message').textContent=s==='win'?'OLEADA SUPERADA':'INTENTALO DE NUEVO';
 if(s==='lost'&&Misiones.motivo())$('#message').textContent=Misiones.motivo();
 $('#modoTexto').hidden=s!=='ready';$('#best').hidden=s!=='ready'||!old;$('#best').textContent=old?'RÉCORD  '+old.p+' PTS  ·  OLEADA '+old.w:'';
 if(fin){
  const rec=!practica&&points>(old?.p||0);if(rec)store.set(recordKey(),{p:points,w:waveNumber()});
  const ac=stat.shots?Math.round(Math.min(1,stat.hits/stat.shots)*100):0,u=(v,l)=>'<u>'+v+'<small>'+l+'</small></u>';
  const titulo=practica?'ENTRENAMIENTO  ·  '+sc.name+'  /  OLEADA '+round:'GRADO  <em>'+grado(s==='win')+'</em>  ·  '+(rec?'<em>★ NUEVO RÉCORD ★</em>':'RÉCORD '+(old?.p||0));
  $('#stats').innerHTML='<p>'+titulo+'</p><div>'+u(points,'PUNTOS')+u(stat.kills,'BAJAS')+u(stat.heads,'CABEZAS')+u(ac+'%','PUNTERÍA')+u(bestCombo,'MEJOR RACHA')+u(stat.shot,'GRANADAS DERRIBADAS')+'</div>';
  Registro.fin(s);
 }
 $('#action').textContent='▶  '+({ready:guardada?'CONTINUAR · NIVEL '+guardada.wave:'INICIAR MISIÓN',prize:'EQUIPAR',parte:'A LA CARGA',pause:'CONTINUAR',win:'VOLVER A JUGAR',lost:guardada?'REINTENTAR NIVEL '+guardada.wave:'REVANCHA'}[s]||'');
 pintarDificultad();
 if(practica&&fin)$('#action').textContent='▶  REPETIR OLEADA '+round;
 $('#action').classList.toggle('control',!!guardada?.control);
 if(guardada?.control&&(s==='ready'||s==='lost')){
  const nombre=!esJefe(guardada.control.pendientes[0])?[null,'PARTIDA DEL TREN','EL VIGÍA','BLINDADO DEL CAPITÁN','ÚLTIMA DEFENSA','RESTABLECER LA LUZ','HELICÓPTERO DE LA LEGIÓN'][guardada.wave]:guardada.control.pendientes[0]==='jefe'?'COMANDANTE':'CAPITÁN';
  $('#action').textContent='▶  '+(s==='lost'?'REINTENTAR':'CONTINUAR')+' · '+nombre;
  if(s==='ready')$('#best').hidden=false,$('#best').textContent='PUNTO DE CONTROL · NIVEL '+guardada.wave+' · OLEADA '+guardada.control.round;
 }
 $('#nueva').hidden=s!=='ready'||!guardada;$('#inicio').hidden=!fin;$('#extras').hidden=s!=='ready';
 $('#niveles').hidden=s!=='ready'&&!(practica&&fin);
 $('#niveles').textContent=s==='ready'?'ENTRENAMIENTO':'ELEGIR OTRA OLEADA';
 $('#medallas').textContent='MEDALLAS  '+ganadas.size+'/'+MEDALLAS.length;
 $('#pause').disabled=s!=='play'&&s!=='pause';musica();
 mostrarAviso();
}
function start(){
 if($('#action').disabled||state==='play'||state==='perk')return;
 SFX.resume();
 if(state==='prize')return offer();
 if(state==='pause'){ayudaT=4;return show('play')}
 if(state==='parte'){SFX.wave();show('play');return}
 if(practica)return jugarNivel(wave,round);
 if(state==='ready'&&Registro.antesDeJugar(start))return;
 const guardada=campaign&&state!=='win'&&cargarPartida(state==='lost');
 if(!guardada){reset();guardarPartida()}
 Visitas.evento(guardada?'partida_retomada':'partida_empezada');
 if(guardada?.control){show('play');if(esJefe(guardada.control.pendientes[0]))entrarJefe();else arrancarOleada();hud();return}
 entrar();
}
function entrar(){if(campaign)presentarParte();else{show('play');SFX.wave()}}
// Entra directo a una oleada de un nivel, con el arma que corresponde y sin mejoras.
function jugarNivel(n,oleada=1){
 practica=campaign=true;challenge=false;label();SFX.resume();
 reset();wave=n;nextWave();
 if(oleada>1){round=oleada-1;reinforce()}else SFX.wave();
 show('play');
}
function inicio(){Registro.dejo();practica=false;reset();show('ready')}
// Entre niveles se elige una mejora entre todas las que todavía pueden subir.
const mejorable=id=>pk[id]<topeMejora(id);
function offer(){
 if(!PERKS.some(([id])=>mejorable(id))){state='perk';return advance()}
 mostrarMejoras();
 const destino=campaign?SCENES[routeIds[wave]].name:'BALCÓN  ·  OLEADA '+(wave+1);
 const ganancia=Math.min(maxHp-Math.ceil(hp),recovery());
 $('#reward').innerHTML='<span>'+(ganancia?'+'+ganancia+' VIDA':'VIDA COMPLETA')+'</span> '+(campaign?'PRÓXIMO DESTINO · ':'')+destino;
 show('perk');
 moverMejora(0,0); // la primera disponible queda señalada
}
function choose(id){
 if(state!=='perk'||!Object.hasOwn(pk,id)||!mejorable(id))return;
 pk[id]++;SFX.perk();if(id==='vida'){maxHp+=25;hp+=50}advance();
}
function advance(){
 const quedan=!campaign&&weapon(wave)===weapon(wave+1)?ammo:null; // solo un arma nueva viene llena
 hp=Math.min(maxHp,hp+recovery());Visitas.evento('nivel_superado');wave++;nextWave();if(quedan!==null)ammo=Math.min(quedan,capacity());guardarPartida();entrar()}
function pause(){if(state==='play')show('pause');else if(state==='pause')start()}
const direction=()=>Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
function press(k){
 if(keys.has(k))return;
 if(muerte>0&&state==='play'&&k!=='Escape'){if(muerte>.9&&['Enter','Space','fire'].includes(k))muerte=9;return} // saltear la caída
 if(panelAbierto()){if(k==='Escape')cerrarPanel();return}
 if(Misiones.enCine()&&state==='play'&&!['Escape','KeyP','KeyM','KeyN'].includes(k)){if(['Enter','Space','fire'].includes(k))Misiones.saltarCine(false,k==='Enter'?.4:1.3);return} // si venías tirando, la placa no se va sola
 if(cine&&state==='play'&&!['Escape','KeyP','KeyM','KeyN'].includes(k)){keys.add(k);if(cine.t>(k==='fire'?1.2:.3)&&['Enter','Space','fire'].includes(k))terminarCine();return}
 if(k==='KeyN')$('#music').click();
 if(k==='KeyM')$('#sound').click();
 if(k==='Escape'||k==='KeyP')return pause();if(k==='Enter'){if(state==='play'&&Instruccion.saltear())return;if(state==='play'&&botin>0&&drops.length){botin=.01;esperaBotin=99;return}return start()}
 if(state==='ready'&&['ArrowLeft','ArrowRight'].includes(k)){
  $('#mode').click();if(k==='ArrowLeft')$('#mode').click();return;
 }
 if(state==='perk'){
  const f={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[k];
  if(f)moverMejora(...f);return;
 }
 if(state!=='play')return;
 keys.add(k);
 if(k==='KeyV'){if(furyT>0)SFX.empty();else{cambiarVista(!fpv);hud()}}
 if(k==='Space'&&rest<=0&&rollsLeft()){dir=direction()||dir;if(x+dir*100<minX()||x+dir*100>maxX())dir=-dir;roll=ROLL;rest=.6;rolls[rolls.findIndex(t=>t<=0)]=ROLL_CD;SFX.roll()}
 else if(k==='Space'&&!rollsLeft()){rollNo=.45;SFX.empty()}
 if(k==='KeyS'||k==='ArrowDown')SFX.cover();
 if(k==='KeyR')startReload();
 if(k==='fire')recargarConGatillo();
 if(k==='KeyG'&&roll<=0&&!transition)throwNade();
 if(k==='KeyE')callStrike();
 if(k==='KeyQ'&&!transition&&fury>=100&&furyT<=0){furyT=furyDuration();vistaPrevia=fpv;cambiarVista(true,true);fury=0;reload=0;ammo=capacity();slow=.35;encenderFuria();SFX.fury();announce=null}
}
$('#action').onclick=start;$('#pause').onclick=pause;
const MODOS={
 campana:['CAMPAÑA','Siete niveles con historia y un jefe en cada uno. El progreso se guarda solo.'],
 infinito:['MODO INFINITO','Sobreviví a las oleadas, cada vez más difíciles. No terminan nunca.'],
 desafio:['DESAFÍO','Directo a la oleada 32, con la mejor arma y casi todas las mejoras. ¿Cuánto aguantás?']
};
const label=()=>{const [nombre,texto]=MODOS[challenge?'desafio':campaign?'campana':'infinito'];$('#mode').textContent='‹  '+nombre+'  ›';$('#modoTexto').textContent=texto};
$('#mode').onclick=e=>{const index=campaign?0:challenge?2:1;
 const next=(index+(e.detail&&e.offsetX<e.currentTarget.clientWidth*.28?2:1))%3;campaign=next===0;challenge=next===2;label();inicio()};
const pintarSonido=()=>$('#audioIcon').setAttribute('d',opciones.mudo?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8M18 5q7 7 0 14');
$('#sound').onclick=()=>{opciones.mudo=!opciones.mudo;aplicarOpciones();pintarSonido()};
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
window.onkeydown=e=>{
 if(state==='perk'&&e.repeat&&['Enter','Space'].includes(e.code)){e.preventDefault();return} // Enter sostenido desde el arma ganada no elige
 if(state!=='play'&&['Enter','Space'].includes(e.code)&&e.target.closest?.('button,input'))return; // el botón con foco responde solo
 if(e.altKey&&(e.code==='Enter'||e.code==='KeyF')){e.preventDefault();if(!e.repeat)$('#full').click();return} // lejos de la G, para no salir de pantalla completa sin querer
 if(!e.repeat){entrada='teclado';press(e.code)}if(!panelAbierto()&&['Space','Enter','ArrowDown','ArrowUp'].includes(e.code))e.preventDefault()};
window.onkeyup=e=>keys.delete(e.code);
window.onblur=()=>{if(state==='play')pause()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()});
document.addEventListener('click',e=>{if(e.detail)e.target.closest('button')?.blur()}); // tras un clic, Enter vuelve a ser «jugar»
window.oncontextmenu=e=>e.preventDefault();
function point(e){const r=canvas.getBoundingClientRect();aim.x=(e.clientX-r.x)*1600/r.width;aim.y=(e.clientY-r.y)*900/r.height}
canvas.onpointermove=e=>{if(e.pointerType==='mouse')entrada='teclado';point(e); // con el mouse, los botones extra llegan como pointermove
 if(e.pointerType==='mouse'){if(e.buttons&1)press('fire');else keys.delete('fire');if(e.buttons&2)press('KeyS');else if(rightDown){keys.delete('KeyS');}rightDown=!!(e.buttons&2)}};
let rightDown=false;
// con qué se está jugando: cambia los carteles y habilita la ayuda de puntería
let entrada=window.matchMedia?.('(pointer:coarse)').matches?'tactil':'teclado';
window.addEventListener('pointerdown',e=>{entrada=e.pointerType==='mouse'?'teclado':'tactil'},true);
canvas.onpointerdown=e=>{point(e);try{canvas.setPointerCapture(e.pointerId)}catch{}
 if(e.button===1){e.preventDefault();press('KeyG');keys.delete('KeyG')}else if(e.button===2){rightDown=true;press('KeyS')}else press('fire')};
canvas.onlostpointercapture=()=>{keys.delete('fire');if(rightDown){keys.delete('KeyS');rightDown=false}};
for(const [k,l] of Object.entries({KeyA:'◀',KeyD:'▶',KeyS:'Cubrir',Space:'Rodar',KeyG:'Granada',KeyR:'Recarga',KeyQ:'Furia',KeyE:'Aviones',KeyV:'Vista'})){
 const b=document.createElement('button');b.textContent=l;$('#touch').append(b);
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(k);if(k==='KeyA'||k==='KeyD')keys.add('ShiftLeft')};
 b.onlostpointercapture=()=>{keys.delete(k);if(!direction())keys.delete('ShiftLeft')};
}
$('nav').innerHTML=['A D|Mover','Shift|Correr','S|Cubrirse','Espacio|Rodar','Clic|Disparar','G|Granada / devolver','R|Recargar','Q|Furia','E|Apoyo aéreo','V|Cámara','Esc|Pausa'].map(s=>{const [k,l]=s.split('|');return '<span><kbd>'+k+'</kbd> '+l+'</span>'}).join('');

// ───────── bucle ─────────
function tick(rdt){
 if(state!=='play'&&state!=='win')return;Ambiente.paso(rdt);
 if((nextLight-=rdt)<=0){nextLight=boss?.phase>=3?rand(2.3,4):weatherEvent==='TORMENTA ELÉCTRICA'?rand(2.8,5.8):rand(5,11);lightning=1;thunderbolt();setTimeout(()=>SFX.thunder(),rand(250,900))}
 lightning=Math.max(0,lightning-rdt*2.6);if(state!=='pause')tickSky(rdt);
 if(state==='win'){time+=rdt;camera(rdt);tickJets(rdt);stepFx(rdt);return}
 if(state!=='play')return;
 if(cine){pasoCine(rdt);return}
 if(Misiones.enCine()){Misiones.pasoCine(rdt);return}
 pasoImpacto(rdt);Jefes.paso(rdt);
 freeze-=rdt;slow-=rdt;const dt=rdt*(freeze>0?.04:slow>0||muerte>0?.32:1);time+=dt;
 Instruccion.paso(dt);advanceStage(dt);Misiones.paso(dt,rdt);camera(rdt);pasoFuria(rdt);pasoRadio(rdt);intro=Math.max(0,intro-dt);if(announce&&(announce.life-=rdt)<=0)announce=null;
 // jugador
 const terminoRodada=roll>0&&roll<=dt;
 if(roll>0&&roll<=dt&&fpv){shake=Math.max(shake,.3);kickV+=260}roll-=dt;rest-=dt;rollNo-=rdt;gracia-=dt;if(terminoRodada)recargaRodando();rolls=rolls.map(t=>{const n=Math.max(0,t-dt);if(t>0&&!n)SFX.ready();return n});fire-=dt;gatillo-=rdt;if(!keys.has('fire'))gatillado=false;hit-=rdt;hurt-=rdt;flashT-=rdt;calm+=dt;
 shake=damp(shake,0,7,rdt);bloom=damp(bloom,0,keys.has('fire')?1.2:7,dt);pasoCalor(dt);
 const move=direction(),running=keys.has('ShiftLeft')||keys.has('ShiftRight');if(move&&roll<=0)dir=move;
 const down=keys.has('KeyS')||keys.has('ArrowDown');cover=clamp(cover+dt*(down&&roll<=0?7:-8),0,1);
 if(window.reducedMotion){agache=cover;agacheV=0}
 else{
  const era=agache,n=Math.ceil(dt/.009);for(let i=0;i<n;i++){const h=dt/n;agacheV+=((cover-agache)*850-agacheV*43)*h;agache+=agacheV*h}
  if(era<.86&&agache>=.86&&!fpv)for(const s of[-1,1])puff('dust',worldX(x+s*70,NEARZ),worldY(838,NEARZ),NEARZ,{vx:s*.35,vy:.12,r:.05,gr:.35,life:.45,a:.35});
 }
 pasoAsomo(dt);temblor=damp(temblor,0,11,rdt);
 const xAntes=x;
 x=clamp(x+dt*(roll>0?dir*rollSpeed():move*velocidad(running)),minX(),maxX());
 pasoPostura(dt,x-xAntes,terminoRodada);
 gunX=damp(gunX,800+(aim.x-800)*.31,18,rdt);gunY=damp(gunY,612+(aim.y-450)*.2,18,rdt);
 pasoRetroceso(rdt);
 if(reload>0){
  const p=1-reload/reload0;[.08,.5,.82].forEach((a,i)=>{if(reloadStep===i&&p>a){SFX.reload(i,timbre(),reload0);reloadStep++}});
  if((reload-=dt)<=0)ammo=capacity();
 }
 if(furyT>0){if((furyT-=dt)<=0)SFX.furiaFin()}else if(roll<=0)soltarVista();
 corte=Math.max(0,corte-rdt);
 Rachas.paso(dt,rdt);
 const regen=Math.round(40*sustain()*dif().cura);
 if(calm>4.5&&hp<regen&&!muerte)hp=Math.min(regen,hp+7*dt*sustain());
 if(hp<30&&!muerte&&(heartT-=rdt)<0){heartT=.85;SFX.heart()}
 const seco=(ammo<=0||recalentada)&&furyT<=0; // en seco no hace falta asomarse
 if(keys.has('fire')&&roll<=0&&(cover<.3&&!down||asoma>ASOMA_TIRA||seco)&&reload<=0&&!transition){
  if(fire<=0)furyT>0||ammo>0&&!recalentada?shoot():recalentada&&ammo>0?gatilloTrabado():gatilloSeco();
 }else fire=Math.max(fire,0);
 // enemigos
 pasoTactica(dt);
 for(const f of foes){if(f.dead)corpse(f,dt);else think(f,dt);poseFoe(f)}
 foes=foes.filter(f=>!f.dead||f.dead<5);
 for(const v of covers)v.jolt=damp(v.jolt,0,9,dt);
 for(const b of drums)if(b.boom!==undefined&&(b.boom-=dt)<=0){b.gone=true;b.hp=0;delete b.boom;explode(b.X,.5,b.Z,1.2);points+=50}
 drums=drums.filter(b=>!b.gone);
 for(const l of late)if((l.t-=dt)<=0&&!l.done){l.done=true;l.fn()}late=late.filter(l=>!l.done);
 const alive=foes.filter(f=>!f.dead).length;
 // Los enemigos con una tarea de misión (asaltantes) no le quitan lugar a la oleada regular.
 const regulares=foes.filter(f=>!f.dead&&!f.tarea).length;
 if(antesDelJefe()){
  if(!alive&&Misiones.cumplida()&&entradaSegura()){guardarEncuentro();entrarJefe();hud()}
 }else if(queue.length&&!Instruccion.activa()&&regulares<maxAlive()&&intro<=1.2&&(spawn-=dt)<=0){
  const group=Math.min(queue.length,maxAlive()-regulares,1+Math.floor(pressure()));
  for(let i=0;i<group;i++){
   if(enlist(queue[0]))queue.shift();
   else {const b=queue.findIndex(k=>KIND[k].big);if(b<0||campaign&&esJefe(queue[b])||!enlist(queue[b]))break;queue.splice(b,1)}
  }
  spawn=group*Math.max(.29,1.1-(round-1)*.115-Math.min(wave,9)*.075-pressure()*.044);
 }
 if(cine)return; // el primer cuadro de la presentación también congela los proyectiles
 // proyectiles
 for(const s of shots){
  s.t+=dt*s.speed;const off=s.target-x;
  if(!s.cruzo&&cruzoCalle(s)){ // los camiones frenan los tiros que vienen de atrás
   s.cruzo=true;const g=camionFrena(s.X,s.Y,s.Z,s.target);
   if(g){s.frenado=true;hitFx('metal',g.X,g.Y,CALLE+.6);SFX.impact('metal',panOf(g.X));continue}
  }
  if(s.t>.72&&!s.wz){s.wz=true;if(Math.abs(off)<360&&Math.abs(off)>=66)SFX.whiz(clamp(off/300,-1,1))}
  if(s.t<1)continue;
  if((!protegido()||asomado())&&roll<=0&&Math.abs(off)<(s.sn?85:66))wound(s.dmg*(protegido()?ASOMA_DANO:1),off);
  else if(Math.abs(off)<700){sandFx(nearPx(s.target));if(protegido())SFX.impact('arena',clamp(off/600,-1,1))}
  if(s.perforante){
   const i=tramo(s.target),antes=sacos[i];
   if(antes){sacos[i]--;reventarSacos(i,antes)}
  }
 }
 shots=shots.filter(s=>s.t<1&&!s.frenado);
 for(const n of nades)updateNade(n,dt);nades=nades.filter(n=>!n.dead);
 for(const d of drops){d.t-=dt;if(d.y>0){d.v-=12*dt;d.y+=d.v*dt;if(d.y<=0){splash(d.X,d.Z,6);if(d.v<-2.2){d.v*=-.35;d.y=.01}else d.y=0}}}
 drops=drops.filter(d=>d.t>0);
 stepFx(dt);pasoPaves(dt);tickJets(dt);tickCamion(dt);pasoManiobras(dt);pasoRocas(dt);pasoCornisas(dt);
 hud();
 if(hp<=0){
  if(!muerte)caer();
  if((muerte+=rdt)>2.15)perder();
 }
 else if(Misiones.perdida())perder(); // la misión se perdió aunque Cabral siga en pie
 else if(!transition&&!queue.length&&!foes.some(f=>!f.dead)&&!shots.length&&!nades.some(n=>n.foe)&&!late.length&&!strike&&!cornisas.length&&!Jefes.festeja&&Misiones.cumplida()){
  const won=wave>=total()&&!hasNextRound();
  if(botin<0){botin=drops.length?BOTIN:0;respiro=esperaBotin=0}
  if(botin>0&&drops.length){
   esperaBotin+=rdt;if(!keys.has('fire')||esperaBotin>20)botin=Math.max(0,botin-rdt);
   respiro=0;for(const d of drops)d.t=botin<.7?botin+.1:3;return; // titilan justo antes de irse
  }
  if((respiro+=rdt)<RESPIRO[hasNextRound()?0:1])return;
  botin=0;drops=[];transition=2.3;announce=null;points+=wave*250;SFX.win();medallasDeOleada(won);Misiones.cierre(round);if(won){flights=[];launch(heavy()?'alto':'cruce',3,true);nextJet=3.5}
 }else if(transition>0&&(transition-=rdt)<=0)pasarDeOleada();
}
// Lo que viene después de cerrar una oleada. Las placas de misión lo llaman al terminar,
// así la placa final y el arma desbloqueada van una atrás de la otra, sin volver al juego.
function pasarDeOleada(){
 transition=0;
 if(practica)show('win');
 else if(hasNextRound())reinforce();
 else if(wave>=total())Epilogo.empezar(()=>{borrarPartida();show('win')}); // la partida se borra al terminar, por si se cierra antes
 else if(wave<arsenal.length)presentPrize();
 else offer();
}
function perder(){finEn=performance.now();anotarDerrota();show('lost')}
function caer(){
 muerte=.0001;musica();ladoMuerte=hurtDir?-Math.sign(hurtDir):pick([-1,1]);keys.clear();reload=roll=furyT=corte=0;vistaPrevia=null;announce=null;alarm=null;
 SFX.lose();shake=.8;salpicarLente(5);vibrar(1,500);late.push({t:.27,fn:()=>{SFX.step(0,true);shake=Math.max(shake,.45)}}); // el golpe contra el piso
}
function medallasDeOleada(gano){
 if(!golpes)medalla('intacto');
 if(campaign&&wave===1&&!hasNextRound())medalla('bautismo');
 if(challenge)medalla('desafio');else if(!campaign&&wave>=10)medalla('balcon');
 if(gano){medalla('republica');if(!stat.reintentos)medalla('desaque');if(opciones.dificultad==='heroico')medalla('heroico')}
}
