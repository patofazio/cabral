'use strict';
/* La plaza de todos. La Legión rodea a Cabral frente a la Casa Rosada.
   1 · tiradores en las ventanas pintadas y grupos que entran por los dos costados
   2 · tres balizas que Cabral enciende a tiros para guiar a Sosa, y zapadores que las vuelan
   3 · helicóptero del segundo Capitán, duelo a pie y aguante hasta que llegan los refuerzos
   El helicóptero vive en src/helicoptero.js. */
OLEADAS_MISION.mayo=['Rodeados','Las balizas','El helicóptero'];
const LaPlaza=(()=>{
 // Vanos medidos sobre la ilustración de la Casa Rosada.
 const ventanas=[[549,320,17,28],[591,320,17,28],[634,320,17,28],[689,318,20,27],[764,246,15,26],[814,246,13,26],
  [898,318,20,27],[955,322,17,26],[997,322,18,26],[1039,322,17,26],[1094,322,13,25]];
 const FONDO=17,PLAZO=20;
 // Las balizas asoman por encima de las coberturas que tienen delante.
 const SITIOS=[[-7.4,13],[1.5,12.4],[9,13]];
 let t,base,tiradores,total,caidos,demora,puestos,grupos,enAltura;
 let balizas,senal,zapadores,proximo,avisado,restos,cuenta,llegada,frenados;
 const poder=()=>weapon().power*(1+.2*pk.perfora)*(furyT>0?2:1);
 function nivel(){
  Ventanas.usar(ventanas);Ventanas.reiniciar();
  puestos=ventanas.map((_,i)=>({i,estado:'vacio',u:0,roto:false}));
  base={kills:stat.kills,shots:stat.shots,hits:stat.hits};
  t=0;tiradores=[];total=caidos=demora=grupos=enAltura=frenados=0;
  balizas=SITIOS.map(([X,Z])=>({X,Z,estado:'apagada',u:0,luz:0}));
  senal=proximo=avisado=0;zapadores=[];restos=null;cuenta=llegada=0;
  Helicoptero.quitar();
 }
 function oleada(n){
  t=0;tiradores=[];caidos=grupos=0;total=n===1?6:0;demora=2.5;
  zapadores=[];proximo=6;cuenta=llegada=0;Helicoptero.quitar();
  for(const p of puestos)p.estado='vacio';
  if(n===3)queue=[...queue.filter(k=>!esJefe(k)).slice(0,3),'capitan','soldado','granadero'];
  else queue=queue.slice(0,[0,11,12][n]).map(k=>k==='tirador'?'soldado':k);
  baseOleada.total=queue.length;
  if(n===1)Misiones.hablar('Nos cerraron la plaza. Hay tiradores en las ventanas de la Rosada, y entran por los dos costados.','ACOSTA');
  if(n===2)Misiones.hablar('No te veo, Cabral. Tirale al botón rojo de las tres balizas y sigo la luz.','SOSA');
  if(n===3){
   Helicoptero.entrar(r=>{restos=r});guardarEncuentro();
   Misiones.hablar('¡Helicóptero! Trae al Capitán. Si te sigue el faro, rodá. Pegale a los motores.','RÍOS');
  }
 }
 // ───────── oleada 1: ventanas y costados ─────────
 function fase(p,estado,duracion){p.estado=estado;p.u=0;p.duracion=duracion}
 function abrir(q){
  const libres=puestos.filter(p=>p.estado==='vacio'&&p.i!==q.anterior),nuevos=libres.filter(p=>!p.roto);
  const p=pick(nuevos.length?nuevos:libres);if(!p)return;
  q.p=p;q.anterior=p.i;p.objetivo=x;fase(p,'abrir',.5);
 }
 function pasoTirador(q,dt){
  if(!q.p){if((q.espera-=dt)<=0)abrir(q);return}
  const p=q.p,antes=p.u;p.u=Math.min(1,p.u+dt/p.duracion);
  if(p.estado==='apuntar'){
   if(p.u<.8)p.objetivo=x;
   if(antes<.8&&p.u>=.8)SFX.lock(Ventanas.pos(p.i).x<800?-.5:.5);
  }
  if(p.u<1)return;
  if(p.estado==='abrir')fase(p,'apuntar',3*dif().reaccion);
  else if(p.estado==='apuntar'){
   const v=Ventanas.pos(p.i),X=worldX(v.x,FONDO),Y=worldY(v.y,FONDO);
   shots.push({X,Y,Z:FONDO,target:p.objetivo,t:0,speed:3.8,dmg:17,sn:true,gy:0});SFX.sniper(panOf(X));fase(p,'expuesto',.9);
  }else if(p.estado==='expuesto')fase(p,'ocultar',.28);
  else{p.estado='vacio';q.p=null;q.espera=.9}
 }
 function impactoTirador(q,px,py){
  const p=q.p;if(!p||p.estado!=='apuntar'&&p.estado!=='expuesto')return false;
  const v=Ventanas.pos(p.i),dx=px-v.x,dy=py-v.y,cabeza=Math.hypot(dx,dy)<10;
  if(!cabeza&&(Math.abs(dx)>19||dy<-14||dy>27))return false;
  if(!p.roto){p.roto=true;Ventanas.romper(p.i);SFX.vidrio(v.x<800?-.4:.4,.8)}
  stat.hits++;hit=.14;marca=cabeza?'cabeza':'impacto';
  q.hp-=poder()*(cabeza?2:1);
  if(q.hp>0){SFX.hit();return true}
  caidos++;enAltura++;tiradores=tiradores.filter(o=>o!==q);p.estado='vacio';
  kill({kind:'tirador',k:KIND.tirador,altura:true,X:worldX(v.x,FONDO),Z:FONDO,pose:{hx:v.x,hy:v.y,hr:v.r}},cabeza);
  if(caidos===total/2)Misiones.hito('TIRADORES 3 DE 6');
  if(caidos===total)Misiones.hito('VENTANAS LIMPIAS');
  if(caidos===total)Misiones.hablar('Ventanas limpias. Quedan los de la plaza.','ACOSTA',true);
  return true;
 }
 // Tres empujones por un costado. La radio avisa de qué lado vienen.
 function flanquear(){
  const lado=grupos%2?1:-1;grupos++;
  Misiones.hablar(lado<0?'¡Se te vienen por la izquierda!':'¡Por la derecha, Cabral!','RÍOS',true);
  for(let i=0;i<3;i++){
   baseOleada.total++;
   if(!enlist('soldado')){queue.unshift('soldado');continue}
   const f=foes.at(-1);
   f.X=lado*(1000/sOf(f.Z)+.4+i*.9);f.apuro=2.5;f.way=[];
   if(f.cv)route(f,f.cv);
   for(const pie of f.feet){pie.X=f.X;pie.Z=f.Z}
  }
 }
 // ───────── oleada 2: balizas ─────────
 const prendidas=()=>balizas.filter(b=>b.estado==='prendida').length;
 const medida=b=>{const p=proj(b.X,0,b.Z);return {x:p.x,y:p.y,s:p.s,q:p.s*1.2/520}};
 const disparador=b=>{const p=medida(b);return puntoHoja('baliza',0,p.x,p.y,p.q)};
 function impactoBaliza(b,px,py){
  if(b.estado!=='apagada')return false;
  const d=disparador(b);if(Math.hypot(px-d.x,py-d.y)>24)return false;
  b.estado='prendida';stat.hits++;hit=.13;marca='impacto';points+=100;SFX.perk();
  const X=worldX(d.x,b.Z),Y=worldY(d.y,b.Z);
  for(let i=0;i<12;i++)spark(X,Y,b.Z-.1,3,'#c5f2ff',.5);
  if(!b.vista&&!balizas.some(o=>o.vista))Misiones.hablar('¡Veo una luz! Necesito las tres para ubicarme.','SOSA',true);
  b.vista=true;Misiones.hito('BALIZA '+prendidas()+' DE 3');return true;
 }
 function volar(b){
  b.estado='rota';b.u=4.5;boomFx(b.X,.8,b.Z,.9);SFX.boom(panOf(b.X),.7);shake=Math.max(shake,.25);
 }
 function mandarZapador(){
  const libres=balizas.filter(b=>b.estado==='prendida'&&!zapadores.some(z=>z.b===b&&z.st!=='cae'));
  if(!libres.length)return false;
  const b=pick(libres),lado=b.X<-3?-1:b.X>4?1:pick([-1,1]),vida=Math.round(4*(1+.4*pressure()));
  zapadores.push({b,X:b.X+lado*(Math.abs(b.X)>4?6.5:13.5),Z:b.Z-.35,meta:b.X+lado*.75,d:-lado,st:'corre',t:0,paso:0,hp:vida,flash:0});
  return true;
 }
 function pasoZapador(z,dt){
  z.flash-=dt;
  if(z.st==='cae'){z.t+=dt;return}
  if(z.b.estado!=='prendida'&&z.st!=='huye'){z.st='huye';z.t=0}
  if(z.st==='huye'){z.X-=z.d*4.6*dt;z.paso+=4.6*dt;if((z.t+=dt)>5)z.fin=true;return}
  if(z.st==='corre'){
   const falta=z.meta-z.X,v=4.5;
   z.d=Math.sign(falta)||z.d;z.X+=z.d*Math.min(Math.abs(falta),v*dt);z.paso+=v*dt;
   if(Math.abs(falta)<.05){z.st='planta';z.T=z.t=2.8*dif().reaccion;SFX.alertaDerrumbe()}
   return;
  }
  if((z.t-=dt)<=0){volar(z.b);z.st='huye';z.t=0}
 }
 const sitioZapador=z=>{const p=proj(z.X,0,z.Z);return {x:p.x,y:p.y,s:p.s,q:p.s/138}};
 const cuadroZapador=z=>z.st==='planta'?6:window.reducedMotion?0:Math.floor(z.paso/.62)%2;
 const ladoZapador=z=>z.st==='huye'?-z.d:z.d;
 function impactoZapador(z,px,py){
  if(z.st==='cae')return false;
  const p=sitioZapador(z),planta=z.st==='planta',dx=(px-p.x)/p.q*ladoZapador(z),dy=(py-p.y)/p.q,alto=planta?190:250;
  const cabeza=Math.hypot(dx-(planta?25:6),dy+alto)<27;
  if(!cabeza&&(Math.abs(dx)>54||dy<15-alto||dy>6))return false;
  stat.hits++;hit=.13;marca=cabeza?'cabeza':'impacto';
  bloodFx(worldX(px,z.Z),worldY(py,z.Z),z.Z-.2,cabeza,false);
  z.hp-=poder()*(cabeza?4:1);z.flash=.07;
  if(z.hp>0)SFX.hit();else bajarZapador(z,cabeza);
  return true;
 }
 function bajarZapador(z,cabeza){
  const p=sitioZapador(z);z.st='cae';z.t=0;frenados++;
  kill({kind:'granadero',k:KIND.granadero,X:z.X,Z:z.Z,pose:{hx:p.x,hy:p.y-240*p.q,hr:20*p.q}},cabeza);
 }
 function senales(dt){
  for(const b of balizas){
   b.luz=damp(b.luz,b.estado==='prendida'?1:0,5,dt);
   if(b.estado==='rota'&&(b.u-=dt)<=0)b.estado='apagada';
  }
  senal=Math.min(1,senal+prendidas()*dt/62);
  for(const [k,m] of [[.34,'Ya veo la cúpula del Cabildo. ¡Mantenelas prendidas!'],[.7,'Falta poco. Estoy a seis cuadras.']])
   if(senal>=k&&avisado<k){avisado=k;Misiones.hablar(m,'SOSA',true)}
  if(senal>=1){if(avisado<1){avisado=1;Misiones.hito('SOSA TE ENCONTRÓ');Misiones.hablar('¡Te tengo! Voy con todo. Aguantá en la plaza.','SOSA',true,true)}return}
  if((proximo-=dt)<=0)proximo=mandarZapador()?rand(6,8):1;
  // Mientras falte señal, la plaza no se queda vacía.
  if(!queue.length&&foes.filter(f=>!f.dead).length<2){queue.push('soldado','granadero');baseOleada.total+=2}
 }
 // ───────── oleada 3: aguantar hasta que llegan ─────────
 const capitanPendiente=()=>queue.some(esJefe)||!!boss&&!boss.dead;
 function aguantar(dt){
  if(llegada===0){
   if(Helicoptero.vivo||!restos||capitanPendiente())return;
   llegada=1;cuenta=PLAZO;queue.push('soldado','pesado','granadero','soldado','soldado','granadero');baseOleada.total+=6;
   Misiones.hablar('Cayó el Capitán. Estoy a la vuelta: ¡aguantá veinte segundos!','SOSA',true,true);
   return;
  }
  if(llegada!==1)return;
  const antes=cuenta;cuenta-=dt;
  if(antes>4&&cuenta<=4){launch('cruce',3,true);SFX.bocinaLejana()}
  if(!queue.length&&cuenta>6&&foes.filter(f=>!f.dead).length<3){queue.push('soldado','granadero');baseOleada.total+=2}
  if(cuenta>0)return;
  // La aviación limpia la plaza de un costado al otro. Los blindados quedan para la viñeta.
  llegada=2;queue=[];Misiones.hito('LLEGARON LOS REFUERZOS');SFX.cruceLibre();
  const d=pick([-1,1]);launch('rasante',1,false,d);
  for(let i=0;i<7;i++)late.push({t:1+i*.13,fn(){
   const X=d*(i-3)*2.4;boomFx(X,.3,12+i%2*2.5,1.4);SFX.boom(panOf(X),.8);shake=.8;
   for(const f of foes)if(!f.dead&&Math.abs(f.X-X)<2.2)damage(f,999,false,{X,Z:14});
  }});
  late.push({t:2,fn(){for(const f of foes)if(!f.dead)damage(f,999,false,{X:f.X-d,Z:f.Z+1})}});
  Misiones.hablar('¡Cuerpo a tierra, Cabral! ¡Llegamos!','SOSA',true,true);
 }
 function humear(dt){
  if(!restos)return;
  const r=restos;r.edad+=dt;
  if(Math.random()<dt*(r.edad<8?14:4))puff('smoke',r.X+rand(-1.6,1.6),rand(.8,2),r.Z-.1,{vy:rand(1.6,2.8),vx:rand(.2,.7),r:rand(.5,.8),gr:1.2,life:rand(1.8,2.8),a:.72});
  if(r.edad<9&&Math.random()<dt*8)puff('fire',r.X+rand(-1.4,1.2),rand(.6,1.6),r.Z-.2,{vy:1.6,r:rand(.35,.6),gr:.9,life:.6,a:.6});
 }
 // ───────── ciclo ─────────
 function paso(dt){
  if(muerte||transition||intro>1)return;
  t+=dt;Columna.pasoTrozos(dt);
  if(round===1){
   demora-=dt;
   if(caidos+tiradores.length<total&&tiradores.length<2&&demora<=0){tiradores.push({hp:4,p:null,anterior:-1,espera:0});demora=3}
   for(const q of [...tiradores])pasoTirador(q,dt);
   if(grupos<3&&t>7+grupos*11)flanquear();
  }else if(round===2){
   senales(dt);
   for(const z of [...zapadores])pasoZapador(z,dt);
   zapadores=zapadores.filter(z=>!z.fin&&(z.st!=='cae'||z.t<6));
  }else{
   if(Helicoptero.vivo&&!vistos.has('helicoptero')){
    presentarMision('helicoptero',{vale:()=>Helicoptero.vivo,punto(){const p=Helicoptero.pose();return {x:p.x,y:p.y,z:2.1}},
     paso(dt){if(Helicoptero.estado.st==='entra')Helicoptero.paso(dt);else{Helicoptero.estado.espera=1;Helicoptero.paso(dt)}}});
    return;
   }
   Helicoptero.paso(dt);humear(dt);aguantar(dt)}
 }
 function onda(X,Y,Z,r){
  for(const z of zapadores)if(z.st!=='cae'){
   const d=Math.hypot(z.X-X,(z.Z-Z)*.75);
   if(d<r&&(z.hp-=14*(1.35-d/r))<=0)bajarZapador(z,false);
  }
  if(round===2)for(const b of balizas)if(b.estado==='prendida'&&Math.hypot(b.X-X,(b.Z-Z)*.75)<r*.6)volar(b);
  Helicoptero.onda(X);
 }
 function blancos(){
  const l=[...Helicoptero.blancos()];
  if(round===1)for(const q of tiradores)if(q.p&&(q.p.estado==='apuntar'||q.p.estado==='expuesto'))
   l.push({Z:FONDO,centro:Ventanas.pos(q.p.i),blanco:(x,y)=>impactoTirador(q,x,y)});
  if(round===2){
   for(const b of balizas)if(b.estado==='apagada'&&senal<1)l.push({Z:b.Z,baliza:true,centro:disparador(b),blanco:(x,y)=>impactoBaliza(b,x,y)});
   for(const z of zapadores)if(z.st!=='cae'){
    const p=sitioZapador(z);
    l.push({Z:z.Z,zapador:true,centro:{x:p.x,y:p.y-120*p.q},blanco:(x,y)=>impactoZapador(z,x,y),
     contiene:(x,y)=>Math.abs(x-p.x)<52*p.q&&y>p.y-270*p.q&&y<p.y});
   }
  }
  return l;
 }
 function objetivo(quedan){
  if(round===1)return caidos<total?(Misiones.solos?'BUSCÁ EN LAS VENTANAS · TIRADORES ':'TIRADORES EN LAS VENTANAS · ')+caidos+'/'+total:'DESPEJÁ LA PLAZA · '+quedan;
  if(round===2)return senal<1?'BALIZAS '+prendidas()+'/3 · SEÑAL '+Math.floor(senal*100)+' %':'SEÑAL RECIBIDA · '+quedan;
  if(Helicoptero.vivo)return 'HELICÓPTERO · '+(Helicoptero.recalentado?'¡MOTORES AL ROJO!':'PEGALE A LOS MOTORES');
  if(llegada===1)return 'SOSA LLEGA EN '+Math.max(0,Math.ceil(cuenta))+' s';
  if(llegada===2)return '¡LLEGARON LOS REFUERZOS!';
  return boss?'VENCÉ AL CAPITÁN':'DESPEJÁ LA ESCOLTA · '+quedan;
 }
 function progreso(){
  if(round===1){
   const faltan=(3-grupos)*3;
   return clamp(1-(queue.length+foes.filter(f=>!f.dead).length+total-caidos+faltan)/(baseOleada.total+total+faltan),0,1);
  }
  if(round===2)return senal;
  if(Helicoptero.vivo)return null;
  return llegada===1?1-cuenta/PLAZO:llegada===2?1:null;
 }
 // ───────── dibujo ─────────
 function dibujarBaliza(b){
  const p=medida(b),quieto=window.reducedMotion,on=b.estado==='prendida';
  spr(GLOW.negro,p.x,p.y,p.s*1.1,p.s*.26,.95);
  if(b.estado==='rota'){cuadroHoja('baliza',2,p.x,p.y+3,p.q);return}
  cuadroHoja('baliza',on?1:0,p.x,p.y,p.q);
  if(on||senal>=1)return;
  const d=disparador(b),l=quieto?.8:.55+.45*Math.sin(t*6);
  add(()=>spr(GLOW.rojo,d.x,d.y,20+20*l,20+20*l,1));
  c.save();c.strokeStyle='#ff6a4c';c.globalAlpha=.35+.5*l;c.lineWidth=2;c.beginPath();c.arc(d.x,d.y,15+3*l,0,TAU);c.stroke();c.restore();
 }
 // Haz hacia las nubes. Nace en la lente y se abre.
 function haces(){
  for(const b of balizas){
   if(b.luz<.02)continue;
   const p=medida(b),lente=puntoHoja('baliza',1,p.x,p.y,p.q),quieto=window.reducedMotion;
   const x0=lente.x+4*p.q,y0=lente.y-125*p.q,late=quieto?1:.92+.08*Math.sin(t*5+b.X),inc=(800-p.x)*.12+(quieto?0:14*Math.sin(t*.6+b.X)),w=p.s*.13;
   add(()=>{
    const g=c.createLinearGradient(0,y0,0,-20);
    g.addColorStop(0,'rgba(150,226,255,'+.62*b.luz*late+')');g.addColorStop(.35,'rgba(96,188,255,'+.26*b.luz*late+')');g.addColorStop(1,'rgba(80,160,255,0)');
    c.fillStyle=g;c.beginPath();c.moveTo(x0-w,y0);c.lineTo(x0+w,y0);c.lineTo(x0+inc+w*5.5,-20);c.lineTo(x0+inc-w*5.5,-20);c.fill();
    spr(GLOW.azul,x0,y0,p.s*1.5,p.s*1.2,b.luz*late);spr(GLOW.azul,x0+inc,26,260,90,.42*b.luz*late);
    const e=proj(b.X,0,b.Z-.6);spr(GLOW.azul,e.x,e.y,p.s*3.6,p.s*.7,.42*b.luz);
   });
  }
 }
 function dibujarZapador(z){
  const p=sitioZapador(z),f=cuadroZapador(z),d=ladoZapador(z),planta=z.st==='planta',quieto=window.reducedMotion;
  if(z.st==='cae'){
   const u=quieto?1:clamp(z.t/.42,0,1);
   c.save();c.globalAlpha=clamp(6-z.t,0,1);
   if(u<1)cuadroHoja('atacante',0,p.x,p.y,p.q,d,u*u*1.2);else cuadroHoja('asaltante',5,p.x+d*.3*p.s,p.y+p.s*.06,p.q,d);
   c.restore();return;
  }
  spr(GLOW.negro,p.x,p.y,p.s*1.35,p.s*.32,.95);
  const y=p.y-(planta||quieto?0:Math.abs(Math.sin(z.paso/.62*Math.PI/2))*5*p.s/72);
  cuadroHoja('atacante',f,p.x,y,p.q,d);
  if(z.flash>0)add(()=>{c.globalAlpha=.35;cuadroHoja('atacante',f,p.x,y,p.q,d);c.globalAlpha=1});
  const cx=p.x+d*(planta?25:6)*p.q,cy=y-(planta?236:295)*p.q;
  if(planta){
   const u=1-z.t/z.T,b=puntoHoja('atacante',6,p.x,y,p.q,d);
   add(()=>spr(GLOW.rojo,b.x,b.y,p.s*.8,p.s*.8,.5+.5*Math.sin(t*(10+22*u))));
   c.strokeStyle='#140b0bcc';c.lineWidth=6;c.beginPath();c.arc(cx,cy-6,10,0,TAU);c.stroke();
   c.strokeStyle=u>.72?'#ffd36a':'#ff5a3c';c.lineWidth=3.5;c.beginPath();c.arc(cx,cy-6,10,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();
  }else if(z.st==='corre'){
   c.fillStyle='#ffca38';c.strokeStyle='#140d0b';c.lineWidth=2;c.beginPath();c.moveTo(cx-8,cy-8);c.lineTo(cx+8,cy-8);c.lineTo(cx,cy);c.closePath();c.fill();c.stroke();
  }
 }
 function dibujarRestos(r){
  const p=proj(r.X,0,r.Z),q=p.s*10.5/900;
  spr(GLOW.negro,p.x,p.y,p.s*11,p.s*1.4,.95);
  c.save();c.globalAlpha=.16;c.translate(0,p.y*1.5);c.scale(1,-.5);cuadroHoja('heli_restos',0,p.x,p.y,q,r.d);c.restore();
  cuadroHoja('heli_restos',0,p.x,p.y+p.s*.1,q,r.d);
  const arde=clamp(1.15-r.edad/22,.3,1),late=window.reducedMotion?1:1+.16*Math.sin(t*13);
  add(()=>{for(const [i,u] of [-1.4,-.2,.9].entries()){
   spr(GLOW.calor,p.x+r.d*u*p.s,p.y-p.s*1.1,p.s*3.4,p.s*2.6,.5*arde);spr(PUFF.fire[i],p.x+r.d*u*p.s,p.y-p.s*1.25,p.s*1.2,p.s*1.6*late,.75*arde);
  }});
 }
 const objetos=()=>[...(round===2?balizas.map(b=>[b.Z,dibujarBaliza,b]):[]),...zapadores.map(z=>[z.Z-.05,dibujarZapador,z]),
  ...(restos?[[restos.Z,dibujarRestos,restos]]:[]),...Helicoptero.objetos()];
 function frente(){
  if(round===2)haces();
  Helicoptero.frente();
  if(llegada!==1)return;
  // Los faros de la columna asoman por los dos costados.
  const u=1-cuenta/PLAZO;
  add(()=>{for(const l of [-1,1]){spr(GLOW.oro,800+l*860,470,520*u,360*u,.75*u);spr(GLOW.azul,800+l*840,430,380*u,260*u,.4*u*(window.reducedMotion?1:.6+.4*Math.sin(t*9)))}});
 }
 // ───────── guardado y cierre ─────────
 const guardar=()=>({id:'mayo',rotas:puestos.map(p=>p.roto),enAltura,frenados,base:{...base},restos:restos&&{X:restos.X,d:restos.d}});
 function restaurar(d){
  if(d.id!=='mayo')return;
  puestos.forEach(p=>p.roto=Array.isArray(d.rotas)&&d.rotas[p.i]===true);
  enAltura=clamp(d.enAltura|0,0,6);frenados=clamp(d.frenados|0,0,60);
  if(d.restos&&Number.isFinite(d.restos.X))restos={X:clamp(d.restos.X,-12,12),Z:18.6,d:d.restos.d<0?-1:1,edad:15};
  for(const k in base)if(Number.isSafeInteger(d.base?.[k]))base[k]=clamp(d.base[k],0,stat[k]);
 }
 function cierre(n){
  if(n!==3)return;
  const bono=Math.round((1500+frenados*125+enAltura*100)*dif().puntos);points+=bono;SFX.cruceLibre();
  const precision=Math.min(100,Math.round(100*(stat.hits-base.hits)/Math.max(1,stat.shots-base.shots)));
  const filas=[['TIRADORES EN LA ROSADA',enAltura+' / 6'],['ZAPADORES FRENADOS',frenados],['BAJAS',stat.kills-base.kills],['PRECISIÓN',precision+' %'],['BONIFICACIÓN','+'+bono]];
  Misiones.cine({T:6.5,dibujar:t=>Misiones.placa(t,filas,'LA PLAZA DE TODOS','CAPÍTULO VI  /  PLAZA DE MAYO','LLEGARON',
   ['«Te dije que llegaba, Cabral. El Comandante se','atrincheró en el Cabildo. Queda ese balcón.»  — Sosa'],(t,quieto)=>{
    const w=830+(quieto?0:t*6);c.drawImage(IMG.refuerzos,370-w/2,-30,w,w*.75);
   }),fin(){pasarDeOleada()}});
 }
 Misiones.registrar('mayo',{
  marcas:()=>round===1&&caidos<total?{nombre:'TIRADOR',frase:'La plaza está limpia. Faltan los tiradores: buscalos en las ventanas de la Casa Rosada.',
   lista:tiradores.filter(q=>q.p&&(q.p.estado==='apuntar'||q.p.estado==='expuesto')).map(q=>({...Ventanas.pos(q.p.i),vida:1}))}:null,
  nivel,oleada,paso,objetivo,progreso,blancos,onda,objetos,frente,aviso:()=>Helicoptero.aviso(),
  jefe:()=>round===3&&Helicoptero.vivo?{clave:'helicoptero',vida:Helicoptero.vida,cortes:[.66,.33],abierto:Helicoptero.recalentado}:null,guardar,restaurar,cierre,
  fondo:()=>Ventanas.dibujar(puestos),
  // Los controles anteriores a la Beta 5 empiezan con el Capitán: sin restos no hay cuenta final.
  cumplida:()=>round===1?caidos===total&&grupos===3:round===2?senal>=1&&!zapadores.some(z=>z.st==='corre'||z.st==='planta'):
   !Helicoptero.activo&&(capitanPendiente()||llegada===2||!restos)
 });
 return {get balizas(){return balizas},get senal(){return senal},get llegada(){return llegada},get zapadores(){return zapadores},get restos(){return restos},get puestos(){return puestos}};
})();
