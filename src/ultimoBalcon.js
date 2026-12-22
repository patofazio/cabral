'use strict';
/* El último balcón. Cabral resiste en el balcón del Cabildo, frente a la Casa Rosada.
   1 · los reflectores de la plaza suben el haz hasta el balcón y la guardia de élite tira desde las ventanas pintadas
   2 · la última guardia sale a arriar las dos banderas de la fachada; Ríos se despide por radio
   3 · duelo con el Comandante: cada fase cambia el balcón (reflectores, incendio, columna partida) y al final amanece
   Los reflectores y las banderolas viven en src/balcon.js. */
OLEADAS_MISION.alto=['Bajo los reflectores','La bandera','El último balcón'];
const UltimoBalcon=(()=>{
 // Vanos de la planta baja y del primer piso de la Rosada, medidos sobre la ilustración del fondo (1672 × 941).
 const K=1760/1672,KY=990/941;
 const ventanas=[[505,240,22,23],[566,240,18,23],[625,238,17,25],[723,243,20,26],[723,190,20,30],[772,200,13,22],
  [905,202,15,24],[948,193,19,30],[943,247,20,26],[1013,245,19,26],[1102,246,20,26],[1158,247,24,26]]
  .map(([u,v,w,h])=>[-80+u*K,-45+v*KY,w*K,h*KY]);
 // Mástiles de la fachada: tope y pie, en la misma ilustración. Los parches quitan la bandera pintada.
 const MASTILES=[{tope:[552,165],pie:[567,290],parche:[532,148],lado:-1},{tope:[1171,173],pie:[1147,307],parche:[1147,158],lado:1}];
 const FONDO=19,GUARDIA=4,ABANDERADOS=6;
 const pantalla=([u,v])=>({x:-80+u*K+Ventanas.vano([0,0,0,0]).x,y:-45+v*KY+viewY});
 let t,base,focos,puestos,tiradores,caidos,demora,marcado,brillo,vistos;
 let banderas,proximo,enviados,frenados,despedida,arriadas;
 let fase,colapso,amanecer,trozos,ardiendo,vencido;
 const poder=()=>weapon().power*(1+.2*pk.perfora)*(furyT>0?2:1);
 const balcon=()=>Profundidad.escena('alto');
 function nivel(){
  Ventanas.usar(ventanas);Ventanas.reiniciar();
  puestos=ventanas.map((_,i)=>({i,estado:'vacio',u:0,roto:false,elite:true}));
  base={kills:stat.kills,shots:stat.shots,hits:stat.hits};
  focos=balcon().focos;
  t=0;tiradores=[];caidos=demora=marcado=brillo=vistos=0;
  banderas=MASTILES.map(m=>({...m,u:1,estado:'arriba',guardia:null,legion:0,hp:0}));
  proximo=enviados=frenados=despedida=arriadas=0;
  fase=1;colapso=amanecer=0;trozos=[];ardiendo=0;vencido=false;
 }
 function prenderFocos(blindaje){
  vistoApagados=0;
  for(const f of focos){f.danos=0;f.caza=0;f.blindaje=f.grietas=blindaje;f.estado='barre';f.espera=rand(3,5)+(f.lado>0?3.5:0);f.mira=x;f.luz=0}
 }
 function oleada(n){
  t=0;tiradores=[];caidos=0;demora=3;marcado=brillo=0;
  for(const p of puestos)p.estado='vacio';
  if(n===1){
   prenderFocos(2);queue=queue.slice(0,10).map(k=>k==='tirador'?'soldado':k);
   Misiones.hablar('Te buscan con los reflectores. Si te iluminan, la guardia de la Rosada no falla. Rompeles el vidrio.','ACOSTA');
  }else for(const f of focos)f.caza=0;
  if(n===2){
   queue=queue.slice(0,12).map(k=>k==='tirador'?'soldado':k);proximo=5;enviados=0;despedida=0;
   Misiones.hablar('Van a arriar las banderas de la Rosada. Que no toquen ninguna, Cabral.','RÍOS');
  }
  if(n===3){
   queue=[...queue.filter(k=>!esJefe(k)).slice(0,4),'jefe'];
   fase=1;colapso=0;amanecer=0;vencido=false;
   Misiones.hablar('El Comandante en persona. Está todo en tus manos, Cabral.','SOSA');
  }
  baseOleada.total=queue.length;
 }
 // ───────── reflectores que cazan ─────────
 const expuesto=()=>roll<=0&&(!protegido()||asomado());
 let vistoApagados=0;
 function cazar(dt){
  let ilumina=false;
  const n=apagados();if(n>vistoApagados)Misiones.hito(n===2?'SIN REFLECTORES':'UN REFLECTOR MENOS');vistoApagados=n;
  for(const f of focos){
   f.luz=damp(f.luz||0,f.danos?0:1,6,dt);
   if(f.danos){f.caza=Math.max(0,f.caza-dt*2);f.estado='barre';continue}
   f.espera-=dt;
   if(f.estado==='barre'&&f.espera<=0&&!focos.some(o=>o!==f&&o.estado!=='barre')){f.estado='sube';f.mira=clamp(x+f.lado*-260,minX(),maxX());SFX.lock(f.lado*.6)}
   if(f.estado==='sube'){f.caza=Math.min(1,f.caza+dt/1.1);if(f.caza>=1){f.estado='fija';f.espera=4.2}}
   if(f.estado==='fija'){
    // Sigue a Cabral con retraso: rodar o moverse rápido lo deja atrás.
    const v=300*(fase>=2?1.25:1);f.mira+=clamp(x-f.mira,-v*dt,v*dt);
    if(Math.abs(f.mira-x)<95&&expuesto()){f.toca=(f.toca||0)+dt;if(f.toca>.55)ilumina=true}else f.toca=0;
    if(f.espera<=0){f.estado='baja';f.toca=0}
   }
   if(f.estado==='baja'){f.caza=Math.max(0,f.caza-dt/1);if(f.caza<=0){f.estado='barre';f.espera=rand(5.5,8.5)}}
  }
  if(ilumina){
   if(marcado<=0){SFX.alertaDerrumbe();if(!vistos++)Misiones.hablar('¡Te marcaron! Cubrite o rodá.','ACOSTA',true)}
   marcado=2.6;
  }
  marcado=Math.max(0,marcado-dt);brillo=damp(brillo,marcado>0?1:0,8,dt);
  // Marcado: los tiros vienen con la mira de la guardia.
  if(marcado>0)for(const s of shots)if(!s.marca){s.marca=true;s.sn=true;s.dmg*=1.25}
 }
 const apagados=()=>focos.filter(f=>f.danos).length;
 // ───────── guardia de élite en las ventanas ─────────
 function abrir(q){
  const libres=puestos.filter(p=>p.estado==='vacio'&&p.i!==q.anterior),nuevos=libres.filter(p=>!p.roto);
  const p=pick(nuevos.length?nuevos:libres);if(!p)return;
  q.p=p;q.anterior=p.i;p.objetivo=x;p.estado='abrir';p.u=0;p.duracion=.5;
 }
 function pasoTirador(q,dt){
  if(!q.p){if((q.espera-=dt)<=0)abrir(q);return}
  const p=q.p,antes=p.u;
  // Con Cabral marcado, apuntan en un segundo.
  if(p.estado==='apuntar'&&marcado>0&&p.duracion>1){p.u=p.u*p.duracion/1;p.duracion=1}
  p.u=Math.min(1,p.u+dt/p.duracion);
  if(p.estado==='apuntar'){
   if(p.u<.8)p.objetivo=x;
   if(antes<.8&&p.u>=.8)SFX.lock(Ventanas.pos(p.i).x<800?-.5:.5);
  }
  if(p.u<1)return;
  const pasar=(e,d)=>{p.estado=e;p.u=0;p.duracion=d};
  if(p.estado==='abrir')pasar('apuntar',(marcado>0?1:3.4)*dif().reaccion);
  else if(p.estado==='apuntar'){
   const v=Ventanas.pos(p.i),X=worldX(v.x,FONDO),Y=worldY(v.y,FONDO);
   shots.push({X,Y,Z:FONDO,target:p.objetivo,t:0,speed:3.8,dmg:18,sn:true,gy:0,marca:true});SFX.sniper(panOf(X));pasar('expuesto',.9);
  }else if(p.estado==='expuesto')pasar('ocultar',.28);
  else{p.estado='vacio';q.p=null;q.espera=1.2}
 }
 function impactoTirador(q,px,py){
  const p=q.p;if(!p||p.estado!=='apuntar'&&p.estado!=='expuesto')return false;
  const v=Ventanas.pos(p.i),dx=px-v.x,dy=py-v.y,cabeza=Math.hypot(dx,dy)<10;
  if(!cabeza&&(Math.abs(dx)>19||dy<-14||dy>27))return false;
  if(!p.roto){p.roto=true;Ventanas.romper(p.i);SFX.vidrio(v.x<800?-.4:.4,.8)}
  stat.hits++;hit=.14;marca=cabeza?'cabeza':'impacto';
  q.hp-=poder()*(cabeza?2:1);
  if(q.hp>0){SFX.hit();return true}
  caidos++;tiradores=tiradores.filter(o=>o!==q);p.estado='vacio';
  kill({kind:'tirador',k:KIND.tirador,altura:true,X:worldX(v.x,FONDO),Z:FONDO,pose:{hx:v.x,hy:v.y,hr:v.r}},cabeza);
  if(caidos===GUARDIA)Misiones.hito('GUARDIA ELIMINADA');
  if(caidos===GUARDIA)Misiones.hablar('La guardia de las ventanas cayó.','ACOSTA',true);
  return true;
 }
 // ───────── banderas ─────────
 const izadas=()=>banderas.filter(b=>b.estado==='arriba').length;
 // Punto del mástil a la altura u (0: pie, 1: tope).
 function enMastil(b,u){const a=pantalla(b.pie),c0=pantalla(b.tope);return {x:lerp(a.x,c0.x,u),y:lerp(a.y,c0.y,u)}}
 const ALTO_MIN=.32;
 const escala=()=>.082,FIGURA=560; // la hoja mide unas 580 unidades de alto: unos 46 px
 function sitioMastil(b){const p=enMastil(b,0);return {x:p.x+b.lado*6,y:p.y-2}}
 // La guardia no aparece en el mástil: sale por el arco central de la Rosada, baja al patio
 // detrás de la reja y corre hasta el pie del mástil. Después de arriar vuelve por el mismo camino.
 // Medido sobre la ilustración: umbral del arco y el patio frente a él.
 const UMBRAL=[842,272],PATIO=[842,283],CARRERA=95; // px de pantalla por segundo
 const ADENTRO=['sale','corre','tira'],DE_VUELTA=['vuelve','entra'];
 const largoCarrera=b=>{const a=pantalla(PATIO),m=sitioMastil(b);return Math.hypot(m.x-a.x,m.y-a.y)};
 function sitioGuardia(b){
  const g=b.guardia,m=sitioMastil(b);if(!g)return m;
  const a=pantalla(PATIO),u=pantalla(UMBRAL);
  if(g.k>0)return {x:lerp(a.x,m.x,g.k),y:lerp(a.y,m.y,g.k)};
  return {x:lerp(u.x,a.x,g.s),y:lerp(u.y,a.y,g.s)};
 }
 function mandarAbanderado(){
  const libres=banderas.filter(b=>b.estado==='arriba'&&!b.guardia);if(!libres.length)return false;
  const b=libres.length>1?libres[enviados%2]:libres[0];enviados++;
  b.guardia={st:'sale',t:0,s:0,k:0,hp:Math.round(5*(1+.3*pressure())),paso:0,flash:0};
  Misiones.hablar(b.lado<0?'¡Sale uno por la puerta de la Rosada! Va al mástil izquierdo.':'¡Otro por la puerta! Va por la bandera de la derecha.','RÍOS',true);
  return true;
 }
 function pasoBandera(b,dt){
  b.legion=b.estado==='legion'?Math.min(1,b.legion+dt/2.6):b.legion;
  const g=b.guardia;if(!g)return;
  g.t+=dt;g.flash-=dt;
  const pasar=st=>{g.st=st;g.t=0};
  if(g.st==='sale'){g.s=Math.min(1,g.s+dt/.55);g.paso+=dt;if(g.s>=1)pasar('corre')}
  else if(g.st==='corre'){g.k=Math.min(1,g.k+dt*CARRERA/largoCarrera(b));g.paso+=dt;if(g.k>=1){pasar('tira');g.paso=0}}
  else if(g.st==='tira'){
   g.paso+=dt;b.u=Math.max(ALTO_MIN,b.u-dt/((7.5-pressure()*.5)*dif().reaccion)*(1-ALTO_MIN));
   if(b.u<=ALTO_MIN+.001){
    b.estado='legion';b.legion=0;arriadas++;pasar('vuelve');SFX.alertaDerrumbe();
    Misiones.hablar(izadas()?'Arriaron una. ¡Que no toquen la otra!':'¡Arriaron las dos banderas!','RÍOS',true,true);
   }
  }
  else if(g.st==='vuelve'){g.k=Math.max(0,g.k-dt*CARRERA/largoCarrera(b));g.paso+=dt;if(g.k<=0)pasar('entra')}
  else if(g.st==='entra'){g.s=Math.max(0,g.s-dt/.55);g.paso+=dt;if(g.s<=0)b.guardia=null}
  else if(g.st==='cae'&&g.t>1.3)b.guardia=null;
 }
 const blancoGuardia=g=>ADENTRO.includes(g.st)&&(g.st!=='sale'||g.s>.4)||g.st==='vuelve';
 function impactoGuardia(b,px,py){
  const g=b.guardia;if(!g||!blancoGuardia(g))return false;
  const s=sitioGuardia(b),q=escala(),alto=FIGURA*q;
  const cabeza=Math.hypot(px-s.x,py-(s.y-alto*.86))<6;
  if(!cabeza&&(Math.abs(px-s.x)>11||py<s.y-alto-4||py>s.y+3))return false;
  stat.hits++;hit=.13;marca=cabeza?'cabeza':'impacto';g.flash=.07;
  g.hp-=poder()*(cabeza?3:1);
  if(g.hp>0){SFX.hit();return true}
  // El que ya arrió y vuelve cuenta como baja, no como bandera salvada.
  if(g.st!=='vuelve'){frenados++;Misiones.hito('BANDERA A SALVO')}
  g.st='cae';g.t=0;
  kill({kind:'tirador',k:KIND.tirador,altura:true,X:worldX(s.x,FONDO),Z:FONDO,pose:{hx:s.x,hy:s.y-alto*.86,hr:4}},cabeza);
  return true;
 }
 function banderasPaso(dt){
  for(const b of banderas)pasoBandera(b,dt);
  const ocupadas=banderas.some(b=>b.guardia&&ADENTRO.includes(b.guardia.st));
  if(enviados<ABANDERADOS&&izadas()&&!ocupadas&&(proximo-=dt)<=0){mandarAbanderado();proximo=rand(3.5,6)}
  if(!queue.length&&enviados<ABANDERADOS&&foes.filter(f=>!f.dead).length<2){queue.push('soldado','granadero');baseOleada.total+=2}
  // La despedida de Ríos sale cuando la guardia ya no puede volver a intentarlo.
  const resuelta=enviados>=ABANDERADOS&&!banderas.some(b=>b.guardia)||!izadas();
  if(resuelta&&!despedida){
   despedida=.001;
   Misiones.hablar(izadas()?'Cabral, acá Ríos. Las banderas siguen arriba.':'Cabral, acá Ríos. Perdimos las banderas, no el balcón.','RÍOS',false,true);
   Misiones.hablar('Me quedo sin batería. Fue un honor pelear con vos. Terminá esto.','RÍOS');
  }
  if(despedida)despedida+=dt;
 }
 // ───────── duelo ─────────
 function duelo(dt){
  const jefe=boss?.kind==='jefe'?boss:null;
  if(jefe&&!jefe.dead&&jefe.phase>fase){
   fase=jefe.phase;
   if(fase===2){prenderFocos(1);Misiones.hablar('¡Prendieron los reflectores otra vez!','ACOSTA',true)}
   if(fase===3){ardiendo=1;Misiones.hablar('¡Se prende fuego el balcón! Aguantá, Cabral.','SOSA',true)}
   if(fase===4)partir();
  }
  if(fase>=2&&!jefe?.dead)cazar(dt);else for(const f of focos){f.caza=Math.max(0,f.caza-dt*2)}
  const b=balcon();
  if(ardiendo)b.incendio=Math.min(1,b.incendio+dt/9);
  // Brasas que caen sobre los sacos.
  if(b.incendio>.2&&!window.reducedMotion&&Math.random()<dt*10*b.incendio)
   puff('fire',nearX(pick([rand(80,330),rand(1270,1520)])),worldY(rand(560,700),NEARZ),NEARZ,{vy:-.6,r:.02,gr:.2,life:.7,a:.8});
  if(colapso>0&&colapso<1)colapso=Math.min(1,colapso+dt/.5);
  for(const k of trozos){k.t+=dt;k.vy+=1600*dt;k.x+=k.vx*dt;k.y+=k.vy*dt;k.r+=k.vr*dt}
  trozos=trozos.filter(k=>k.y<1100);
  // Cae el Comandante: no entran más refuerzos y, con el balcón despejado, amanece.
  if(fase===4&&!vencido&&(!jefe||jefe.dead)){vencido=true;queue=[];Misiones.hablar('¡Cayó el Comandante! Limpiá lo que queda.','SOSA',true,true)}
  if(vencido&&!foes.some(f=>!f.dead))amanecer=Math.min(1,amanecer+dt/5);
 }
 // La columna derecha recibe el cohete: trozos de la pintura caen frente a la cámara y el techo se viene abajo.
 function partir(){
  colapso=.001;shake=1;SFX.derrumbe(.8);SFX.boom(.8,1);vibrar(.9,400);
  for(let i=0;i<14;i++)trozos.push({sx:1540+(i%3)*42,sy:220+(i/3|0)*52,w:42,h:52,x:1520+(i%3)*45+rand(-10,10),y:220+(i/3|0)*56,vx:rand(-260,-40),vy:rand(-260,40),r:0,vr:rand(-4,4),t:0});
  alarm={wait:.6,span:0};
  Misiones.hablar('¡Se viene abajo la columna! ¡Corré!','SOSA',true,true);
 }
 // ───────── ciclo ─────────
 function paso(dt){
  if(muerte||transition||intro>1)return;
  t+=dt;
  if(round===1){
   cazar(dt);demora-=dt;
   if(caidos+tiradores.length<GUARDIA&&tiradores.length<2&&demora<=0){tiradores.push({hp:6,p:null,anterior:-1,espera:0});demora=4}
   for(const q of [...tiradores])pasoTirador(q,dt);
  }else if(round===2)banderasPaso(dt);
  else duelo(dt);
 }
 function blancos(){
  const l=[];
  if(round===1)for(const q of tiradores)if(q.p&&(q.p.estado==='apuntar'||q.p.estado==='expuesto'))
   l.push({Z:FONDO,centro:Ventanas.pos(q.p.i),blanco:(px,py)=>impactoTirador(q,px,py)});
  if(round===2)for(const b of banderas)if(b.guardia&&blancoGuardia(b.guardia)){
   const s=sitioGuardia(b);
   l.push({Z:FONDO,centro:{x:s.x,y:s.y-15},blanco:(px,py)=>impactoGuardia(b,px,py)});
  }
  return l;
 }
 function objetivo(quedan){
  if(round===1){
   const f=apagados()<2?'REFLECTORES '+apagados()+'/2':'',g=caidos<GUARDIA?'GUARDIA '+caidos+'/'+GUARDIA:'';
   return f||g?[f,g].filter(Boolean).join(' · '):'DESPEJÁ LA PLAZA · '+quedan;
  }
  if(round===2){
   if(!despedida)return 'BANDERAS '+izadas()+'/2 · GUARDIA '+frenados+'/'+ABANDERADOS;
   return 'DESPEJÁ LA PLAZA · '+quedan;
  }
  if(amanecer>0)return 'AMANECE';
  if(boss?.kind==='jefe'&&!boss.dead)return 'VENCÉ AL COMANDANTE · FASE '+Math.min(4,boss.phase);
  return 'DESPEJÁ EL BALCÓN · '+quedan;
 }
 function progreso(){
  if(round===1)return (apagados()+caidos)/(2+GUARDIA);
  if(round===2)return Math.min(1,(frenados+arriadas)/ABANDERADOS);
  return null;
 }
 // ───────── dibujo ─────────
 // Paño que flamea: tiras verticales desplazadas por una onda que nace en el mástil.
 const TELA_AR=mk(66,42,g=>{
  g.fillStyle='#7fc4ec';g.fillRect(0,0,66,42);g.fillStyle='#f4f1e6';g.fillRect(0,14,66,14);
  const s=g.createRadialGradient(33,21,0,33,21,6);s.addColorStop(0,'#ffd75a');s.addColorStop(1,'#d99420');
  g.fillStyle=s;g.beginPath();g.arc(33,21,4.6,0,TAU);g.fill();
 });
 const TELA_LEGION=mk(66,42,g=>{
  g.fillStyle='#0c0f14';g.fillRect(0,0,66,42);g.fillStyle='#8a1d17';g.fillRect(0,0,66,4);g.fillRect(0,38,66,4);
  g.strokeStyle='#4fe3ff';g.lineWidth=4;g.beginPath();g.moveTo(22,13);g.lineTo(33,26);g.lineTo(44,13);g.stroke();
  g.strokeStyle='#e8fbff';g.lineWidth=1.4;g.stroke();
 });
 function tela(im,p,ancho,alto,lado,fase0,luz=1){
  const n=12,w=ancho/n,quieto=window.reducedMotion;
  c.save();
  for(let i=0;i<n;i++){
   const u=i/n,ola=quieto?0:Math.sin(t*5.5+fase0-u*5)*4.2*(.25+u),caida=u*u*alto*.18,sombra=quieto?0:Math.cos(t*5.5+fase0-u*5)*u;
   c.globalAlpha=luz;
   c.drawImage(im,i*im.width/n,0,im.width/n+.6,im.height,p.x+lado*i*w-(lado<0?w:0),p.y+ola+caida,w+.6,alto);
   if(sombra>.2){c.globalAlpha=.25*sombra*luz;c.fillStyle='#061026';c.fillRect(p.x+lado*i*w-(lado<0?w:0),p.y+ola+caida,w+.6,alto)}
  }
  c.restore();
 }
 function dibujarMastil(b,i){
  const k=pantalla(b.parche);
  c.drawImage(IMG.mastiles,i*80,0,80,80,k.x,k.y,80*K,80*KY);
  const quieto=window.reducedMotion;
  // Driza: del tope al pie.
  const tope=enMastil(b,1),pie=enMastil(b,.06);
  c.strokeStyle='#d8d2c055';c.lineWidth=.8;c.beginPath();c.moveTo(tope.x+1.5,tope.y);c.lineTo(pie.x+1.5,pie.y);c.stroke();
  const ondea=b.lado<0?1:1;
  if(b.estado==='arriba'||b.legion<.35){const p=enMastil(b,b.u);tela(TELA_AR,{x:p.x+1,y:p.y},34,22,ondea,i*2,b.estado==='arriba'?1:1-b.legion/.35)}
  if(b.estado==='legion'){const p=enMastil(b,lerp(ALTO_MIN,1,smooth(b.legion)));tela(TELA_LEGION,{x:p.x+1,y:p.y},34,22,ondea,i*2+1)}
  const g=b.guardia;if(!g)return;
  const s=sitioGuardia(b),q=escala(),alto=FIGURA*q;
  const corre=g.st!=='tira'&&g.st!=='cae',mira=b.lado<0?1:-1;
  // Corriendo mira hacia donde va: al mástil o, de vuelta, a la puerta.
  const d=corre?(g.st==='vuelve'||g.st==='entra'?-1:1)*Math.sign(sitioMastil(b).x-pantalla(PATIO).x):mira;
  // Corriendo mide un poco menos que tirando de la driza: allá los brazos en alto le suman altura.
  const hoja=corre?'abanderado_corre':'abanderado',qh=corre?q*1.12:q;
  const cuadro=g.st==='cae'?2:quieto?0:corre?Math.floor(g.paso/.11)%4:g.st==='tira'?Math.floor(g.paso/.42)%2:0;
  const yf=s.y;
  c.save();
  // Del arco sale y entra en penumbra; caído se apaga.
  if(g.st==='sale'||g.st==='entra')c.globalAlpha=smooth(g.s);
  if(g.st==='cae')c.globalAlpha=clamp(1.3-g.t,0,1);
  const vivo=ADENTRO.includes(g.st),pulso=quieto?1:.55+.45*Math.sin(t*9);
  // Contraluz: la fachada iluminada lo recorta, así la silueta oscura se lee contra el rosa.
  if(g.st!=='cae')add(()=>spr(GLOW.oro,s.x,s.y-alto*.5,46,alto*1.25,.5*(g.s??1)));
  spr(GLOW.negro,s.x,s.y,22,6,.8*c.globalAlpha);
  if(g.st!=='cae')contorno(hoja,cuadro,s.x,yf,qh,d);
  dibujarHoja(hoja,cuadro,s.x,yf,qh,d);
  if(g.flash>0){c.globalAlpha=.5;c.globalCompositeOperation='lighter';dibujarHoja(hoja,cuadro,s.x,yf,qh,d)}
  c.restore();
  if(g.st==='cae')return;
  // El visor celeste lo delata, también cuando corre.
  const visor=corre?puntoHoja(hoja,cuadro,s.x,yf,qh,d):{x:s.x+d*2,y:yf-alto*.86};
  add(()=>spr(GLOW.azul,visor.x,visor.y,corre?14:18,corre?10:13,.9*(g.st==='sale'||g.st==='entra'?smooth(g.s):1)));
  if(!vivo)return;
  // La driza que tira se tensa y brilla de sus manos a la bandera: se ve qué la hace bajar.
  if(g.st==='tira'){
   const p=enMastil(b,b.u),mano={x:s.x+d*3,y:s.y-alto*.55};
   c.save();c.strokeStyle='#ffcf6a';c.globalAlpha=.55+.4*pulso;c.lineWidth=1.6;
   c.beginPath();c.moveTo(mano.x,mano.y);c.lineTo(p.x+1.5,p.y+2);c.stroke();c.restore();
  }
  // Marca como la de los zapadores, en la vereda bajo sus pies (arriba está la bandera):
  // cartel con lo que le falta para arriarla y un triángulo que lo señala.
  const u=clamp((1-b.u)/(1-ALTO_MIN),0,1),y=s.y+26,color=g.st==='tira'?'#ff5546':'#ffbf57';
  c.save();c.globalAlpha=.95;c.fillStyle='#050b13d8';c.fillRect(s.x-30,y-12,60,17);
  c.fillStyle=color;c.fillRect(s.x-30,y-12,3,17);c.fillRect(s.x-27,y+2,57*u,3);
  c.font="bold 11px Consolas,monospace";c.textAlign='center';c.fillText('ARRÍA',s.x+2,y+1);
  c.globalAlpha=pulso;const v=y-15+(quieto?0:2*Math.sin(t*6));
  c.beginPath();c.moveTo(s.x-6,v);c.lineTo(s.x+6,v);c.lineTo(s.x,v-7);c.closePath();c.fill();
  c.restore();
 }
 // Las dos hojas del guardia: corre (abanderado_corre) y tira de la driza o cae (abanderado).
 function dibujarHoja(n,i,x,y,q,d,im=IMG[n]){
  const o=HOJAS[n],f=o.c[i],e=q/o.k;
  c.save();c.translate(x,y);c.scale(d,1);c.drawImage(im,f[0],f[1],f[2],f[3],-f[4]*e,-f[5]*e,f[2]*e,f[3]*e);c.restore();
 }
 // Contorno claro del guardia: la fachada iluminada lo recorta y se distingue de la reja.
 const siluetas={};
 function contorno(n,cuadro,x,y,q,d){
  const im=IMG[n];
  const s=siluetas[n]??=mk(im.width,im.height,g=>{g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#ffd8c4';g.fillRect(0,0,im.width,im.height)});
  c.save();c.globalAlpha*=.75;
  for(const [dx,dy] of [[-1.3,0],[1.3,0],[0,-1.3],[0,1.1]])dibujarHoja(n,cuadro,x+dx,y+dy,q,d,s);
  c.restore();
 }
 function fondo(){
  Ventanas.dibujar(puestos);
  banderas.forEach(dibujarMastil);
 }
 const frenteX=()=>lookX*1.9-(fpv?(x-800)*.085:camX*150);
 // Encandilado: el haz que fija a Cabral se abre en la lente de la cámara.
 function deslumbrar(){
  if(brillo<.01&&!focos.some(f=>f.caza>.5&&!f.danos))return;
  const quieto=window.reducedMotion;
  for(const f of focos){
   if(f.danos||f.caza<.05)continue;
   // Haz de luz desde la lente: angosto en el reflector, ancho al llegar al balcón.
   const a=proj(f.X,f.Y,f.Z),u=smooth(f.caza)*f.luz,ax=a.x-f.lado*a.s*.3,ay=a.y-a.s*.08;
   const bx=lerp(ax,nearPx(f.mira),u),by=lerp(ay,700+viewY,u),ang=Math.atan2(by-ay,bx-ax),largo=Math.hypot(bx-ax,by-ay);
   const fija=f.estado==='fija',late=quieto?1:.9+.1*Math.sin(t*23+f.lado);
   add(()=>{
    c.save();c.translate(ax,ay);c.rotate(ang);
    const g=c.createLinearGradient(0,0,largo,0);g.addColorStop(0,'rgba(210,236,255,'+.55*u*late+')');g.addColorStop(1,'rgba(120,190,255,'+.16*u*late+')');
    c.fillStyle=g;c.beginPath();c.moveTo(0,-6);c.lineTo(largo,-70-40*u);c.lineTo(largo,70+40*u);c.lineTo(0,6);c.closePath();c.fill();
    c.fillStyle='rgba(235,248,255,'+.35*u*late+')';c.beginPath();c.moveTo(0,-2);c.lineTo(largo,-18);c.lineTo(largo,18);c.lineTo(0,2);c.closePath();c.fill();
    c.restore();
    spr(GLOW.azul,ax,ay,300*u,240*u,.6*u);
    spr(GLOW.azul,bx,by,420*u,190*u,(fija?.55:.3)*u*late);
   });
   // El círculo de luz sobre los sacos avisa dónde está mirando.
   if(fija){c.save();c.globalAlpha=.55*u;c.strokeStyle='#dff3ff';c.lineWidth=2;c.setLineDash([10,8]);c.lineDashOffset=quieto?0:-t*40;
    c.beginPath();c.ellipse(bx,by+20,95,30,0,0,TAU);c.stroke();c.restore()}
  }
  if(brillo>.01){c.save();c.globalAlpha=.32*brillo;c.fillStyle='#dcefff';c.fillRect(0,0,1600,900);c.restore()}
 }
 function sobreFrente(){
  if(colapso<=0)return;
  const ox=frenteX();
  c.save();c.globalAlpha=smooth(colapso);c.drawImage(IMG.alto_frente_roto,BX-18+ox,BY-10+viewY*1.7,BW+36,BH+20);c.restore();
  const k=(BW+36)/1672;
  for(const p of trozos){
   c.save();c.translate(p.x+ox,p.y+viewY*1.7);c.rotate(p.r);
   c.drawImage(IMG.alto_frente,p.sx,p.sy,p.w,p.h,-p.w*k/2,-p.h*k/2,p.w*k,p.h*k);c.restore();
  }
 }
 function frente(){
  if(round===1||round===3&&fase>=2)deslumbrar();

 }
 // El amanecer entra desde el río: dorado arriba, el azul de la noche se retira.
 // Fuego en las columnas del balcón: sube desde la base, del lado de adentro.
 const LLAMAS=[[-1,175,700],[-1,150,610],[-1,125,520],[-1,105,430],[1,1455,700],[1,1490,610],[1,1515,520],[1,1540,430]];
 function incendio(){
  const fuego=balcon().incendio;if(fuego<=0)return;
  const ox=frenteX(),quieto=window.reducedMotion,k=(BW+36)/1672;
  // Hollín que trepa por la piedra.
  c.save();c.globalAlpha=.55*smooth(fuego);
  for(const [lado,u,v] of LLAMAS){const x=BX-18+u*k+ox,y=BY-10+v*k+viewY*1.7;spr(GLOW.negro,x,y-40,170,240,.7)}
  c.restore();
  add(()=>LLAMAS.forEach(([lado,u,v],i)=>{
   const alcance=clamp(fuego*4-(i%4)*.7,0,1);if(alcance<=0)return;
   const x=BX-18+u*k+ox,y=BY-10+v*k+viewY*1.7,late=quieto?1:.82+.25*Math.sin(t*11+i*1.9),h=(120+40*(i%2))*alcance*late;
   spr(GLOW.calor,x,y-h*.3,h*1.6,h*1.4,.55*alcance);
   spr(PUFF.fire[i%4],x,y-h*.42,h*.7,h,.9*alcance);
   spr(PUFF.fire[(i+2)%4],x-lado*18,y-h*.25,h*.45,h*.7,.7*alcance);
  }));
  if(!quieto&&Math.random()<.35*fuego){const [lado,u,v]=pick(LLAMAS);puff('smoke',worldX(BX-18+u*k+ox,NEARZ+1),worldY(BY-10+v*k-120,NEARZ+1),NEARZ+1,{vy:1.2,vx:-lado*.3,r:.5,gr:1.2,life:2.2,a:.4})}
 }
 function iluminacion(){
  sobreFrente();incendio();
  if(amanecer<=0)return;
  const u=smooth(amanecer);
  c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.75*u;
  const g=c.createLinearGradient(0,0,0,900);g.addColorStop(0,'#ffb35a');g.addColorStop(.45,'#ff9b54');g.addColorStop(1,'#6a5a7a');
  c.fillStyle=g;c.fillRect(0,0,1600,900);
  c.globalCompositeOperation='lighter';c.globalAlpha=.22*u;
  const s=c.createRadialGradient(800,40,0,800,40,900);s.addColorStop(0,'#ffd28a');s.addColorStop(1,'transparent');
  c.fillStyle=s;c.fillRect(0,0,1600,900);c.restore();
 }
 // ───────── guardado y cierre ─────────
 const guardar=()=>({id:'alto',rotas:puestos.map(p=>p.roto),banderas:banderas.map(b=>b.estado==='arriba'),frenados,caidos,base:{...base}});
 function restaurar(d){
  if(d.id!=='alto')return;
  puestos.forEach(p=>p.roto=Array.isArray(d.rotas)&&d.rotas[p.i]===true);
  if(Array.isArray(d.banderas))banderas.forEach((b,i)=>{if(d.banderas[i]===false){b.estado='legion';b.legion=1;b.u=ALTO_MIN;arriadas++}});
  frenados=clamp(d.frenados|0,0,ABANDERADOS);caidos=clamp(d.caidos|0,0,GUARDIA);
  for(const k in base)if(Number.isSafeInteger(d.base?.[k]))base[k]=clamp(d.base[k],0,stat[k]);
 }
 function cierre(n){
  if(n!==3)return;
  const bono=Math.round((2500+izadas()*750+frenados*150+caidos*100)*dif().puntos);points+=bono;SFX.cruceLibre();
  const precision=Math.min(100,Math.round(100*(stat.hits-base.hits)/Math.max(1,stat.shots-base.shots)));
  const filas=[['BANDERAS EN PIE',izadas()+' / 2'],['GUARDIA DE ÉLITE',(caidos+frenados)+' / '+(GUARDIA+ABANDERADOS)],['BAJAS',stat.kills-base.kills],['PRECISIÓN',precision+' %'],['BONIFICACIÓN','+'+bono]];
  Festejo.empezar(()=>Misiones.cine({T:7,dibujar:t=>Misiones.placa(t,filas,'EL ÚLTIMO BALCÓN','CAPÍTULO VII  /  CABILDO','AMANECER',
   ['«Se terminó, Cabral. Mirá el río: está saliendo','el sol. Bajá, que te estamos esperando.»  — Sosa'],(t,quieto)=>{
    const w=830+(quieto?0:t*6);c.drawImage(IMG.amanecer,370-w/2,-30,w,w*.75);
   }),fin(){pasarDeOleada()}}),
   dt=>{t+=dt;marcado=0;brillo=damp(brillo,0,6,dt);for(const f of focos){f.caza=Math.max(0,f.caza-dt*2);f.luz=damp(f.luz||0,0,4,dt)}});
 }
 Misiones.registrar('alto',{nivel,oleada,paso,objetivo,progreso,blancos,fondo,frente,iluminacion,guardar,restaurar,cierre,
  resistencia:()=>round===2?banderas.reduce((s,b)=>s+(b.estado==='arriba'?.5*(b.u-ALTO_MIN)/(1-ALTO_MIN):0),0):null,
  protege:'BANDERAS',
  perdida:()=>round===2&&!izadas()&&banderas.every(b=>b.legion>=1)?'Arriaron las dos banderas de la Rosada.':null,
  cumplida:()=>round===1?apagados()===2&&caidos===GUARDIA:round===2?despedida>7:queue[0]==='jefe'||amanecer>=1
 });
 return {get banderas(){return banderas},get focos(){return focos},get marcado(){return marcado},get fase(){return fase},
  get amanecer(){return amanecer},get colapso(){return colapso},get puestos(){return puestos},get tiradores(){return tiradores},get despedida(){return despedida}};
})();
