'use strict';
OLEADAS_MISION.interior=['El vestíbulo','Apagón','Restablecer la luz'];
const PasosPerdidos=(()=>{
 const duracion=7;
 let t,base,ataque,pausa,vida,reparado,circuitos,espera,rescates,refuerzos;
 // La técnica trabaja detrás de nuestras bolsas, abajo a la izquierda. Nunca asoma sobre el parapeto,
 // así que no tapa la acción ni queda en la línea de tiro de Cabral. PUESTO usa la escala del balcón (0 a 1600).
 const PUESTO=585,CERCA=2.5;
 let tec,bala,chispa;
 const alturaParapeto=()=>fpv?30-bajoSacos()*326-tuck()*150+viewY*1.6:0;
 const posicion=()=>({x:nearPx(PUESTO),y:949+alturaParapeto(),q:1.06});
 const cabeza=()=>{const p=posicion();return {x:p.x-73*p.q,y:p.y-(cuadro()===3?128:172)*p.q}};
 const llego=()=>tec.st==='trabaja';
 function nivel(){
  base={kills:stat.kills,shots:stat.shots,hits:stat.hits};
  t=0;circuitos=0;sombra=null;corte=0;ataque=bala=null;tec={gx:-190,st:'afuera',paso:0,palanca:0,susto:0,tarea:0};
 }
 function oleada(n){
  t=pausa=reparado=circuitos=rescates=refuerzos=0;
  sombra=null;corte=0;ataque=bala=null;espera=1.2;vida=4;chispa=0;
  tec={gx:-190,st:n===3?'entra':'afuera',paso:0,palanca:0,susto:0,tarea:0};
  queue=queue.slice(0,[0,12,14,7][n]);baseOleada.total=queue.length;
  Misiones.callar();
  if(n===1)Misiones.hablar('Cabral, las luces están fallando. Te mando una técnica para el tablero.','RÍOS');
  if(n===3){
   guardarEncuentro();
   Misiones.hablar('La técnica llega por tu izquierda. Va a trabajar al reparo de tus bolsas. Bajá a los que le apunten.','RÍOS');
  }
 }
 const oscuro=()=>round===2||round===3&&circuitos<3;
 // ───────── La Sombra ─────────
 // Corta la línea en el último circuito. Cruza el salón casi invisible: la delatan los ojos y el láser.
 // Le tira por turnos a la técnica y a Cabral. Después de cada tiro, o si la tocan mientras apunta, queda a la vista.
 const GUARIDAS=[[-5.6,12.5],[-3.1,15.2],[-.6,11.4],[1.8,14.8],[4.2,11.9],[6.2,14.2]];
 let sombra=null,corte=0;
 const acecha=()=>!!sombra&&!sombra.dead&&foes.includes(sombra);
 function traerSombra(){
  if(!enlist('tirador',false))return;
  const f=sombra=foes.at(-1);corte=1;vida=Math.max(vida,3); // la pelea no empieza ya perdida
  leave(f);release(f);
  f.k={...f.k,big:true,score:1500};f.size=1.1;f.hp=f.max=64;f.ojos=GLOW.verde;f.X=-1.2;f.Z=15.5;f.way=[];f.lock=0;
  for(const [i,o] of f.feet.entries()){o.X=f.X+(i?.18:-.18);o.Z=f.Z;o.Y=0;o.on=true}
  f.tarea={sombra:true,fase:'acecha',t:.6,turno:0,lugar:2,alfa:1,tercio:3,dano:0};
  ataque=null;SFX.furiaFin();SFX.crujido(0);
  Misiones.hablar('…apagá todo. En lo oscuro es mía…','LEGIÓN · INTERCEPTADA',true);
  presentarSoldado('sombra',f,{X:.4,Z:13.2,paso(dt,t,en){f.gun=.3;if(en(1.5))SFX.lock(0)},fin(){Misiones.hablar('¡Cortó la línea! No puedo reparar con ella ahí. Buscá los ojos verdes.','TÉCNICA')}});
 }
 function esfumarse(f,t){
  t.fase='acecha';t.t=rand(1.3,2.1);f.lock=0;
  const lejos=GUARIDAS.map((g,i)=>[i,Math.abs(g[0]-f.X)]).filter(([i,d])=>i!==t.lugar&&d>2.2);t.lugar=pick(lejos)[0];
  for(let i=0;i<9;i++)puff('smoke',f.X+rand(-.5,.5),rand(.2,1.6),f.Z-.2,{vx:rand(-.8,.8),vy:rand(.2,.8),r:rand(.35,.6),gr:1.3,life:rand(.7,1.4),a:.7});
 }
 function pensarSombra(f,dt){
  const t=f.tarea,vida=f.hp/f.max;let H=.86,gun=.4;
  if(f.cv)leave(f);
  if(t.vida===undefined)t.vida=f.hp;
  const golpe=t.vida-f.hp;t.vida=f.hp;
  const tercio=Math.ceil(vida*3);
  if(tercio<t.tercio){
   t.tercio=tercio;esfumarse(f,t);t.t=.5;
   Jefes.fase(tercio===2?'…me rozó. Traigan gente al salón…':'…no me ves. Nadie me ve…');
   const gente=tercio===2?['soldado','soldado']:['soldado','granadero'];queue.push(...gente);baseOleada.total+=gente.length;
  }
  if(t.fase==='acecha'){
   const [X,Z]=GUARIDAS[t.lugar],d=go(f,X,Z,5.4,dt);t.t-=dt;H=.66;gun=.5;f.st='run';f.lock=0;
   t.alfa=damp(t.alfa,.1,5,dt);
   if(d<.35&&t.t<=0&&!waiting()){t.fase='apunta';t.T=t.t=(vida<.34?1.55:2.05)*dif().reaccion;t.dano=0;t.blanco=t.turno++%2?'cabral':'tecnica';f.aimX=x;SFX.lock(panOf(f.X))}
  }else if(t.fase==='apunta'){
   go(f,f.X,f.Z,0,dt);gun=0;H=.72;f.st='mira';t.alfa=damp(t.alfa,.55,4,dt);t.dano+=golpe;
   const antes=t.t;t.t-=dt;f.lock=clamp(1-t.t/t.T,.01,1);f.tm=t.t;
   if(t.t>.36)f.aimX=damp(f.aimX,x,3.4,dt);
   if(Math.floor(antes*7)!==Math.floor(t.t*7)&&t.t>0)SFX.lock(f.lock);
   if(t.dano>=7){t.fase='expuesta';t.t=1.9;f.lock=0;SFX.head();Misiones.hablar('¡Le diste! La salvaste.','TÉCNICA',true)}
   else if(t.t<=0){
    f.lock=0;f.muzzle=.1;f.recoil=2;SFX.sniper(panOf(f.X));t.fase='expuesta';t.t=1.5;
    if(t.blanco==='cabral')shots.push({...muzzleAt(f),target:f.aimX,t:.4,dmg:22,speed:4.2,sn:true,gy:0});
    else{
     const m=f.pose?.muzzle||proj(f.X,1.3,f.Z),k=cabeza();vida_menos();bala={x:m.x,y:m.y,t:0};tec.susto=1;chispear(k.x+60,k.y+10,14);SFX.impact('metal',-.3);
    }
   }
  }else{
   go(f,f.X,f.Z,0,dt);gun=.75;H=.58;f.st='mira';t.alfa=damp(t.alfa,1,12,dt);
   if((t.t-=dt)<=0)esfumarse(f,t);
  }
  f.vis=t.alfa;
  return{H,L:clamp(f.vx*.05,-.24,.24),gun};
 }
 const vida_menos=()=>{vida=Math.max(0,vida-1);if(vida===1)Misiones.hablar('¡No aguanto otro tiro!','TÉCNICA',true)};
 // Ojos y láser van por encima de la oscuridad: son la pista para encontrarla.
 function rastro(){
  const f=sombra,t=f.tarea,p=f.pose;if(!p||cine)return;
  const parpadeo=window.reducedMotion?1:Math.sin(time*2.3)>-.93?1:.1,r=Math.max(9,p.s*.13);
  add(()=>{for(const e of [p.e1,p.e2]){spr(GLOW.verde,e.x,e.y,r*2.2,r*2.2,.95*parpadeo);spr(GLOW.verde,e.x,e.y,r*6,r*5,.22*parpadeo)}});
  if(t.fase!=='apunta')return;
  const u=1-t.t/t.T,a=p.muzzle,b=t.blanco==='tecnica'?cabeza():{x:nearPx(f.aimX),y:fpv?720:690};
  c.save();c.globalAlpha=.35+.55*u;line(a.x,a.y,b.x,b.y,t.t<.36?'#eaffef':'#46ff82',1.4+2*u);c.restore();
  add(()=>spr(GLOW.verde,b.x,b.y,50+50*u,50+50*u,.6));
  const y=p.hy-p.hr*1.5-34;
  c.save();c.strokeStyle='#06140bcc';c.lineWidth=6;c.beginPath();c.arc(p.hx,y,11,0,TAU);c.stroke();
  c.strokeStyle='#5dff92';c.lineWidth=4;c.beginPath();c.arc(p.hx,y,11,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();c.restore();
 }
 function paso(dt){
  if(muerte||transition||intro>1||!vida)return;
  t+=dt;
  if(round!==3)return;
  moverTecnica(dt);
  if(circuitos===3||!llego())return;
  // Con el último circuito por la mitad aparece La Sombra. Hasta que caiga no se repara más.
  if(!sombra&&circuitos===2&&reparado>=2.55*duracion&&!pausa){traerSombra();return}
  if(acecha()){if(alarm&&!alarm.span)alarm.wait=Math.max(alarm.wait,2);return} // sin derrumbes: el aviso taparía los ojos
  if(corte){if(Jefes.festeja)return;corte=0;pausa=0;SFX.perk();Misiones.hito('LÍNEA RECUPERADA');Misiones.hablar('¡Ya está! Vuelvo a la caja. Dame unos segundos.','TÉCNICA',true)}
  if(pausa>0){pausa=Math.max(0,pausa-dt);return}
  if(ataque){
   const f=ataque.f;
   if(f.dead||Math.abs(proj(f.X,0,f.Z).x-800)>770){
    if(f.dead)rescates++;
    ataque=null;espera=1.25;
   }else if((ataque.t-=dt)<=0){
    if(f.st==='hide'){ataque=null;espera=.4;return}
    vida--;pausa=1.65;espera=1.2;ataque=null;
    const m=f.pose?.muzzle||proj(f.X,1.3,f.Z);
    f.muzzle=.1;f.recoil=1;SFX.foe(panOf(f.X),f.Z);
    bala={x:m.x,y:m.y,t:0};tec.susto=1;
    const k=cabeza();chispear(k.x+60,k.y+10,14);SFX.impact('metal',-.3);return;
   }
  }else if((espera-=dt)<=0){
   const f=foes.find(f=>!f.dead&&f.st!=='hide'&&f.vis>.5&&Math.abs(proj(f.X,0,f.Z).x-800)<720);
   if(f){const T=3.4*dif().reaccion;ataque={f,t:T,T};SFX.lock(-.3)}
  }
  reparado+=dt;
  if(refuerzos<3&&reparado>4+refuerzos*6){
   const grupo=[['soldado','granadero'],['pesado','soldado'],['demoledor','tirador']][refuerzos++];
   queue.push(...grupo);baseOleada.total+=grupo.length;
  }
  if(reparado>=(circuitos+1)*duracion){
   circuitos++;SFX.perk();Misiones.hito('CIRCUITO '+circuitos+' DE 3');tec.palanca=.85;
   {const b=puntoTrabajo();chispear(b.x,b.y,18)}
   if(circuitos===3){
    ataque=null;
    Misiones.hablar('¡Volvió la luz! Te escucho, Cabral. Sosa te espera en Plaza de Mayo.','RÍOS',true,true);
   }
  }
 }
 const chispear=(x,y,n)=>{for(let i=0;i<n;i++)spark(worldX(x,CERCA),worldY(y,CERCA),CERCA,.75,'#ffd98a',.4,3)};
 function moverTecnica(dt){
  tec.palanca=Math.max(0,tec.palanca-dt);tec.susto=Math.max(0,tec.susto-dt*1.4);
  if(bala&&(bala.t+=dt/.12)>=1)bala=null;
  if(tec.st==='entra'){
   const falta=PUESTO-120-tec.gx,v=Math.min(520,Math.abs(falta)*6+40);
   tec.gx+=Math.min(Math.abs(falta),v*dt);tec.paso+=v*dt/125;
   if(Math.abs(falta)<3)tec.st='trabaja';
   return;
  }
  if(tec.st!=='trabaja'||pausa||acecha()||circuitos===3)return;
  tec.tarea+=dt;
  if((chispa-=dt)<=0){
   chispa=rand(.15,.6);const p=puntoTrabajo();chispear(p.x,p.y,4);
   if(Math.random()<.3)SFX.impact('metal',-.35);
  }
 }
 // Cuadros de la hoja: 0 caja sola, 1 destornillador, 2 cables, 3 a cubierto, 4 llave, 5 palanca, 6 lista, 7 caja encendida.
 function cuadro(){
  if(round===1)return 7;
  if(round===2||!llego())return 0;
  if(tec.palanca)return 5;
  if(circuitos===3)return 6;
  if(pausa||acecha()||ataque&&ataque.t<.45)return 3;
  const u=tec.tarea%7.6;return u<3?1:u<5.4?2:4;
 }
 function puntoTrabajo(){
  const p=posicion(),f=cuadro();return puntoHoja('taller',[1,2,4,5].includes(f)?f:1,p.x,p.y,p.q);
 }
 function objetivo(quedan){
  if(round===1)return 'DESPEJÁ EL SALÓN · '+quedan;
  if(round===2)return 'APAGÓN · QUEDAN '+quedan;
  if(circuitos===3)return 'LUZ RESTAURADA · '+quedan;
  if(!llego())return 'CUBRÍ A LA TÉCNICA';
  if(acecha())return sombra.tarea.fase==='expuesta'?'¡AHORA! ESTÁ A LA VISTA':sombra.tarea.fase==='apunta'?(sombra.tarea.blanco==='tecnica'?'LE APUNTA A LA TÉCNICA':'TE APUNTA A VOS'):'BUSCÁ LOS OJOS VERDES';
  return (pausa?'TÉCNICA A CUBIERTO':ataque?'PROTEGÉ A LA TÉCNICA':'CIRCUITOS')+' · '+circuitos+'/3';
 }
 // Focos de la caja, respecto de la esquina en la que apoya.
 const FOCOS=[-57,-26,5];
 function dibujarTaller(){
  const p=posicion(),f=cuadro(),quieto=window.reducedMotion;
  if(p.x<-260||p.x>1800)return;
  spr(GLOW.negro,p.x-70*p.q,p.y-6,330*p.q,70*p.q,.9);
  const tiembla=quieto?0:Math.sin(t*61)*tec.susto*2.5,late=quieto||f<1||f>5?0:Math.sin(t*7)*.8;
  cuadroHoja('taller',f,p.x+tiembla,p.y+late,p.q);
  if(tec.st==='entra'){ // llega corriendo agachada, con la caja de herramientas
   const k=quieto?0:Math.floor(tec.paso)%2;
   cuadroHoja('cuadrilla',k,nearPx(tec.gx),p.y+14-(quieto?0:Math.abs(Math.sin(tec.paso*Math.PI))*7),p.q*.84);
  }
  add(()=>{
   const falla=round===1&&queue.length<4&&!quieto&&Math.sin(t*23)+Math.sin(t*37)>.6;
   FOCOS.forEach((u,i)=>{
    const x=p.x+u*p.q,y=p.y-190*p.q,prende=f>5||round===3&&!corte&&i<circuitos;
    if(prende)spr(GLOW.oro,x,y,falla?16:62,falla?16:62,falla?.3:1);
    else spr(GLOW.rojo,x,y,22,22,.4+(quieto?0:.15*Math.sin(t*3+i)));
   });
   if([1,2,4].includes(f)&&!quieto){
    const b=puntoTrabajo(),u=Math.max(0,Math.sin(t*19)+Math.sin(t*31)-1.1);
    if(u){spr(GLOW.oro,b.x,b.y,70,58,u);spr(GLOW.azul,b.x,b.y,170,130,u*.5)}
   }
  });
 }
 // La amenaza se marca en el tirador, con el mismo reloj de la Plaza, y con una línea fina hasta ella.
 function frente(){
  c.save();dibujarTaller();
  if(round===3&&circuitos<3&&llego()){
   const k=cabeza();
   if(ataque&&!ataque.f.dead&&ataque.f.st!=='hide'){
    const f=ataque.f,h=f.pose,b=h?.muzzle||proj(f.X,1.3,f.Z),u=1-ataque.t/ataque.T;
    c.globalAlpha=.22+.5*u;line(b.x,b.y,k.x,k.y,'#ff393a',1+1.4*u);c.globalAlpha=1;
    add(()=>spr(GLOW.rojo,b.x,b.y,35+55*u,35+55*u,.86));
    if(h){
     const y=h.hy-h.hr*1.5-34;
     c.strokeStyle='#140b0bcc';c.lineWidth=6;c.beginPath();c.arc(h.hx,y,11,0,TAU);c.stroke();
     c.strokeStyle=u>.72?'#ffd36a':'#ff5a3c';c.lineWidth=4;c.beginPath();c.arc(h.hx,y,11,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();
    }
   }
   if(acecha())rastro();
   if(bala){
    const a=Math.max(0,bala.t-.45);
    line(lerp(bala.x,k.x,a),lerp(bala.y,k.y,a),lerp(bala.x,k.x,bala.t),lerp(bala.y,k.y,bala.t),'#ffd889',4);
   }
  }
  c.restore();
 }
 let mascara;
 function iluminacion(){
  if(round===1&&queue.length>1)return;
  const p=posicion();
  c.save();
  if(oscuro()||round===1){
   mascara??=mk(820,470,()=>{});
   const g=mascara.getContext('2d');
   g.globalCompositeOperation='source-over';g.clearRect(0,0,820,470);
   g.fillStyle='#010615';g.fillRect(0,0,820,470);
   g.globalCompositeOperation='destination-out';
   const luz=(x,y,r,f)=>{
    const a=(x+20)/2,b=(y+20)/2;
    const grad=g.createRadialGradient(a,b,0,a,b,r/2);
    grad.addColorStop(0,'rgba(0,0,0,'+f+')');grad.addColorStop(.5,'rgba(0,0,0,'+f*.72+')');grad.addColorStop(1,'transparent');
    g.fillStyle=grad;g.fillRect(a-r/2,b-r/2,r,r);
   };
   luz(aim.x,aim.y,284,.98);
   for(const lado of [-1,1])luz(800+lado*645,540,185,.52);
   for(const f of foes)if(!f.dead&&f.pose){
    const b=f.pose.muzzle;
    if(b&&f.muzzle>0)luz(b.x,b.y,245,1);
    else if(f===sombra)luz(f.pose.hx,f.pose.hy+20,f.tarea?.fase==='expuesta'?210:70,f.tarea?.fase==='expuesta'?.85:.3);
    else if(f.st!=='hide')luz(f.pose.hx,f.pose.hy,77,.35);
   }
   if(round===3){
    luz(p.x-40,p.y-230,360,circuitos?.55:.4);
    if(cine?.clave==='sombra'&&sombra?.pose)luz(sombra.pose.hx,sombra.pose.hy+30,520,.97);
    for(let i=0;i<(corte?0:circuitos);i++)luz(300+i*500,375,585,.96);
   }
   if(flashT>0&&!window.reducedMotion)luz(800,715,660,.69);
   c.globalAlpha=round===1?.32:Math.min(.88,.52+t*.22);
   c.drawImage(mascara,-20,-20,1640,940);c.globalAlpha=1;
  }
  c.restore();
 }
 function cierre(n){
  if(n!==3)return;
  const bono=Math.round((vida*400+rescates*150)*dif().puntos);points+=bono;
  const precision=Math.min(100,Math.round(100*(stat.hits-base.hits)/Math.max(1,stat.shots-base.shots)));
  const filas=[['CIRCUITOS ACTIVOS','3 / 3'],['ATAQUES FRENADOS',rescates],['BAJAS',stat.kills-base.kills],['PRECISIÓN',precision+' %'],['BONIFICACIÓN','+'+bono]];
  SFX.cruceLibre();
  Misiones.cine({T:6,dibujar:t=>Misiones.placa(t,filas,'PASOS PERDIDOS','CAPÍTULO V  /  SALÓN DEL CONGRESO','SEÑAL RECUPERADA',
   ['«Te recibo fuerte y claro, Cabral. Salí por el','lateral. Nos vemos en Plaza de Mayo.»  — Ríos'],(t,quieto)=>{
    const w=800+(quieto?0:t*5);c.drawImage(IMG.enlace,385-w/2,-5,w,w*.75);
   }),fin(){pasarDeOleada()}});
 }
 Misiones.registrar('interior',{nivel,oleada,paso,objetivo,iluminacion,frente,cierre,pensar:pensarSombra,
  jefe:()=>acecha()?{clave:'sombra',vida:sombra.hp/sombra.max,cortes:[.667,.333],abierto:sombra.tarea.fase==='expuesta'}:null,
  protege:'TÉCNICA',resistencia:()=>round===3&&circuitos<3?vida/4:null,
  progreso:()=>acecha()?null:round===3?reparado/(3*duracion):1-(queue.length+foes.filter(f=>!f.dead).length)/baseOleada.total,
  cumplida:()=>round!==3||circuitos===3,
  perdida:()=>round===3&&!vida?'La técnica cayó antes de restablecer la energía.':null,
  guardar:()=>({id:'interior',base:{...base}}),
  restaurar(d){for(const k in base)if(Number.isSafeInteger(d.base?.[k]))base[k]=clamp(d.base[k],0,stat[k])}
 });
 return {get techo(){const p=posicion();return p.y-215*p.q},get tecnica(){return tec},get circuitos(){return circuitos},get sombra(){return sombra},get vida(){return vida}};
})();
