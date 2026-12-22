'use strict';
/* Plaza del Congreso: la Legión tira contra el edificio y hay que defenderlo.
   Los atacantes nos dan la espalda. El daño revela, zona por zona, una segunda pintura del mismo
   Congreso ya bombardeado, así que cada boquete cae sobre la arquitectura real. */
OLEADAS_MISION.plaza=['Fuego sobre el Congreso','Fuego de mortero','Última defensa'];
const BajoCupula=(()=>{
 // Los observadores usan cuatro ventanas pintadas del Congreso, dos por ala.
 const balcones=[[461,424,14,30],[535,329,14,17],[1089,330,13,16],[1244,418,14,32]];
 const desplazar=()=>viewX-camX*(sc.base-sc.hor)/sc.camH;
 const balcon=o=>Ventanas.cabeza(Ventanas.vano(balcones[o.i]));
 // Zonas con daño en la segunda pintura: centro y radios en la ilustración de 1600 × 900. f: dónde queda ardiendo.
 const zonas=[
  {c:[372,428],r:[46,46]},{c:[392,335],r:[40,34],f:[396,342]},{c:[512,352],r:[50,30],f:[520,350]},{c:[592,385],r:[48,62],f:[598,352]},
  {c:[490,432],r:[44,42],f:[491,440]},{c:[712,395],r:[40,62]},{c:[800,390],r:[48,66]},{c:[872,325],r:[58,52]},
  {c:[965,372],r:[44,56],f:[963,350]},{c:[1062,362],r:[50,46],f:[1057,350]},{c:[1112,422],r:[44,44],f:[1100,440]},
  {c:[1206,308],r:[38,40],f:[1206,305]},{c:[1213,415],r:[42,46]},{c:[705,480],r:[76,24]},{c:[885,476],r:[70,26]}];
 const PUERTA=6;
 const enPantalla=([u,v])=>({x:BX+u*BW/1600+desplazar(),y:BY+v*BH/900+viewY});
 const FONDO=26;
 const enMundo=p=>({X:worldX(p.x,FONDO),Y:worldY(p.y,FONDO),Z:FONDO});
 // Línea de tiro, en los huecos entre coberturas, y puntos de entrada fuera de cuadro.
 const LINEA=12.4,ENTRADA=15.2,lugares=[-4.45,1.05,5.95,-1.45,-7.4];
 const ORDEN=[[],['cohete','fusil','fusil','cohete','fusil'],['fusil','cohete','bomba','fusil'],
  ['cohete','fusil','bomba','fusil','cohete','bomba','fusil','cohete']];
 const VIDA={fusil:3,cohete:4,bomba:5},DANO={cohete:7,fusil:.32,bomba:15};
 const refuerzos=[['soldado','pesado','soldado'],['granadero','tirador','soldado'],['demoledor','pesado','soldado']];
 let integridad,heridas,lienzo,base,observadores,atacantes,misiles,trazos,lista,mortero,tiempo,oleadas,turno,proximo,proyectil;
 let jefeFinal=0; // 0 falta · 1 en la plaza · 2 destruido
 let escombros,abatidos,salvados,brecha,cuenta,creditos,avisado;
 const vivos=()=>atacantes.filter(a=>a.st!=='cae').length;
 const porEntrar=()=>lista.length+vivos();
 function nivel(){
  Organo.quitar();Helicoptero.quitar();jefeFinal=0;integridad=100;heridas=[];avisado=100;lienzo=null;escombros=[];abatidos=salvados=0;
  base={kills:stat.kills,shots:stat.shots,hits:stat.hits};
  Ventanas.reiniciar();
  observadores=[];atacantes=[];misiles=[];trazos=[];lista=[];mortero=null;brecha=0;
 }
 function oleada(n){
  jefeFinal=0;Organo.quitar();Helicoptero.quitar();
  mortero=null;atacantes=[];misiles=[];trazos=[];lista=[...ORDEN[n]];tiempo=oleadas=turno=brecha=0;
  proximo=1.2;proyectil=3.4;cuenta=0;creditos=0;
  observadores=n===2?balcones.map((_,i)=>({i,hp:7,impacto:0})): [];
  queue=queue.slice(0,[0,12,10,8][n]);baseOleada.total=queue.length;
  if(n===1)Misiones.hablar('¡Le tiran al Congreso! Bajá a los que nos dan la espalda, esos apuntan al edificio.','RÍOS');
  if(n===2)Misiones.hablar('Hay cuatro observadores en las ventanas del Congreso. Te los marco: sin ellos no hay más mortero.','ACOSTA');
  if(n===3){
   guardarEncuentro();
   Misiones.hablar('Traen bombas para volar la puerta. No dejes que lleguen a la escalinata.','RÍOS');
  }
 }
 // ───────── daño del edificio ─────────
 // Una mancha irregular descubre la pintura dañada. Se acumula en un lienzo del tamaño de la ilustración.
 function revelar([u,v],[rx,ry],semilla){
  const im=IMG.congreso_roto,q=im.width/1600;
  lienzo??=mk(im.width,im.height,()=>{});
  const w=Math.ceil(rx*2.7*q),h=Math.ceil(ry*2.7*q),x0=Math.round(u*q-w/2),y0=Math.round(v*q-h/2);
  const mancha=mk(w,h,g=>{
   let s=semilla*7919+13;const azar=()=>(s=s*16807%2147483647)/2147483647;
   for(let i=0;i<11;i++){
    const a=i*2.4+azar(),d=i?.62*Math.sqrt(azar()):0,x=w/2+Math.cos(a)*d*rx*q,y=h/2+Math.sin(a)*d*ry*q,r=(i?.3+azar()*.3:.62)*Math.min(rx,ry)*q;
    const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,'#000');l.addColorStop(.72,'#000');l.addColorStop(1,'#0000');
    g.fillStyle=l;g.fillRect(0,0,w,h);
   }
   g.globalCompositeOperation='source-in';g.drawImage(im,x0,y0,w,h,0,0,w,h);
  });
  lienzo.getContext('2d').drawImage(mancha,x0,y0);
 }
 function abrir(i){
  if(heridas.includes(i))return;
  heridas.push(i);revelar(zonas[i].c,zonas[i].r.map(r=>r*1.4),i+3);
 }
 function lastimar(n){
  if(brecha)return;
  integridad=Math.max(0,integridad-n);
  for(const [t,m] of [[70,'La fachada está cediendo. ¡Sacalos de la plaza!'],[45,'El Congreso arde. No aguanta mucho más.'],[20,'¡Se viene abajo, Cabral!']])
   if(integridad<=t&&avisado>t){avisado=t;Misiones.hablar(m,'SOSA',true);break}
 }
 // Boquete en la fachada: explosión, mampostería que cae y una zona más al descubierto.
 function boquete(i,fuerza){
  const p=enMundo(enPantalla(zonas[i].c));
  boomFx(p.X,p.Y,FONDO-.4,fuerza);SFX.boom(panOf(p.X),.8*fuerza);SFX.derrumbe(panOf(p.X),.55);shake=Math.max(shake,.22*fuerza);
  for(let j=0;j<16;j++)fx.push({k:'chip',X:p.X+rand(-.8,.8),Y:p.Y+rand(-.4,.6),Z:FONDO-.5,vx:rand(-2.6,2.6),vy:rand(.5,4.5),vz:rand(-1.4,0),r:rand(.05,.15),col:pick(['#cdbf9e','#9c8f76','#7a4632','#544c40']),rot:0,vr:rand(-14,14),life:1.8,max:1.8});
  for(let j=0;j<7;j++)puff('dust',p.X+rand(-1,1),p.Y+rand(-.6,.8),FONDO-.6,{vx:rand(-.7,.7),vy:rand(.2,1.6),r:rand(.5,.9),gr:1.5,life:rand(1,2),a:.5});
  abrir(i);
 }
 function humear(dt){
  for(const i of heridas)if(Math.random()<dt*2.1){
   const z=zonas[i],p=enMundo(enPantalla(z.f||[z.c[0],z.c[1]-z.r[1]*.4]));
   puff('smoke',p.X+rand(-.5,.5),p.Y+.3,FONDO-.2,{vy:rand(1,1.9),vx:rand(.1,.45),r:rand(.35,.6),gr:.9,life:rand(1.8,2.8),a:.5});
  }
 }
 // ───────── atacantes ─────────
 function elegirZona(a){
  const libres=zonas.map((_,i)=>i).filter(i=>i!==PUERTA&&i<13&&!heridas.includes(i)&&!atacantes.some(o=>o!==a&&o.zona===i));
  const todas=libres.length?libres:zonas.map((_,i)=>i).slice(0,13);
  const px=proj(a.meta,0,LINEA).x;
  // Cerca de su lado, para que el tubo apunte adonde sale el tiro.
  return todas.sort((i,j)=>Math.abs(enPantalla(zonas[i].c).x-px)-Math.abs(enPantalla(zonas[j].c).x-px))[Math.min(todas.length-1,Math.random()*3|0)];
 }
 function apuntarZona(a){
  a.zona=elegirZona(a);
  a.d=enPantalla(zonas[a.zona].c).x<proj(a.X,0,LINEA).x?-1:1;
 }
 function entrar(){
  const usados=atacantes.filter(a=>a.st!=='cae').map(a=>a.lugar);
  const libres=lugares.map((_,i)=>i).filter(i=>!usados.includes(i));
  const tipo=lista.shift(),lugar=libres[turno++%libres.length],meta=tipo==='bomba'?pick([-1.6,1.6]):lugares[lugar];
  const lado=Math.sign(meta),vida=Math.round(VIDA[tipo]*(1+.4*pressure()));
  atacantes.push({tipo,lugar:tipo==='bomba'?-1:lugar,X:lado*ENTRADA,Y:0,Z:LINEA,meta,d:-lado,st:'corre',t:0,paso:0,hp:vida,max:vida,flash:0,rafaga:0,tiro:0,zona:-1});
  if(tipo==='bomba')Misiones.hablar('¡Uno con una bomba! Va derecho a la puerta.','ACOSTA',true);
 }
 const espera=a=>(a.tipo==='cohete'?(round===3?2.9:3.6):a.tipo==='fusil'?1.3:3.4)*dif().reaccion;
 // La escalinata sube desde el borde de la plaza hasta la puerta.
 const alturaEscalera=Z=>2.35*clamp((Z-24.6)/3.2,0,1);
 function boca(a){
  const p=sitio(a);
  return puntoHoja(a.tipo==='cohete'?'asaltante':'atacante',cuadro(a),p.x,p.y,p.q,espejo(a));
 }
 function pasoAtacante(a,dt){
  a.flash-=dt;
  if(a.st==='cae'){a.t+=dt;return}
  if(a.st==='corre'){
   const falta=a.meta-a.X,v=Math.min(4.7,Math.abs(falta)*6+.6);
   a.d=Math.sign(falta)||a.d;a.X+=a.d*Math.min(Math.abs(falta),v*dt);a.paso+=v*dt;
   if(Math.abs(falta)>=.04)return;
   if(a.tipo==='bomba'){a.st='sube';return}
   a.st='apunta';a.T=a.t=espera(a);apuntarZona(a);if(a.tipo==='cohete')SFX.lock(panOf(a.X));
   return;
  }
  if(a.st==='sube'){ // cruza la plaza de espaldas y trepa hasta la puerta
   const v=a.Z>24.6?2.4:3.7;
   a.Z+=v*dt;a.paso+=v*dt;a.X=damp(a.X,0,a.Z>18?.9:.15,dt);a.Y=alturaEscalera(a.Z);
   if(a.Z>=27.6){a.st='planta';a.T=a.t=espera(a);SFX.alertaDerrumbe()}
   return;
  }
  if(a.st==='rafaga'){
   if((a.t-=dt)>0)return;
   a.t=.095;
   const b=boca(a),z=zonas[a.zona],o=enPantalla([z.c[0]+rand(-1,1)*z.r[0]*.7,z.c[1]+rand(-1,1)*z.r[1]*.7]);
   trazos.push({x:b.x,y:b.y,u:o.x,v:o.y,t:0});a.tiro=tiempo+.05;SFX.foe(panOf(a.X),17);
   const p=enMundo(o);late.push({t:.12,fn(){hitFx('piedra',p.X,p.Y,FONDO-.3);puff('dust',p.X,p.Y,FONDO-.4,{r:.22,gr:1,life:.7,a:.5,vy:.4})}});
   lastimar(DANO.fusil);
   if(--a.rafaga)return;
   // Cada ráfaga deja la pared picada donde pegó.
   revelar([(o.x-desplazar()-BX)*1600/BW,(o.y-viewY-BY)*900/BH],[24,20],tiempo*60|0);
   a.st='apunta';a.T=a.t=rand(1.5,2.2)*dif().reaccion;if(Math.random()<.4)apuntarZona(a);
   return;
  }
  if((a.t-=dt)>0)return;
  if(a.st==='recarga'){a.st='apunta';a.T=a.t=espera(a);apuntarZona(a);SFX.lock(panOf(a.X));return}
  if(a.st==='planta'){a.st='cae';a.t=6;boquete(PUERTA,1.7);lastimar(DANO.bomba);shake=Math.max(shake,.6);return}
  if(a.tipo==='fusil'){a.st='rafaga';a.rafaga=6;a.t=0;return}
  const p=enMundo(enPantalla(zonas[a.zona].c));
  misiles.push({i:a.zona,X0:a.X+a.d*.55,Y0:1.4,Z0:LINEA+.2,X1:p.X,Y1:p.Y,Z1:FONDO-.4,t:0,T:.8,humo:0});
  SFX.boom(panOf(a.X),.38);
  for(let j=0;j<9;j++)puff('smoke',a.X-a.d*(.5+j*.13),1.3,LINEA-.2,{vx:-a.d*rand(1.5,4),vy:rand(-.1,.6),r:.16,gr:1.1,life:rand(.5,1),a:.55});
  a.st='recarga';a.t=2.8*dif().reaccion;a.tiro=tiempo+.09;
 }
 function asaltar(dt){
  if((proximo-=dt)<=0&&lista.length&&vivos()<(round===3?3:2)){entrar();proximo=round===3?2:2.6}
  for(const a of [...atacantes])pasoAtacante(a,dt);
  atacantes=atacantes.filter(a=>a.st!=='cae'||a.t<6);
  for(const k of misiles){
   k.t+=dt/k.T;
   const u=Math.min(1,k.t);k.X=lerp(k.X0,k.X1,u);k.Y=lerp(k.Y0,k.Y1,u)+(k.arco||.35)*4*u*(1-u);k.Z=lerp(k.Z0,k.Z1,u);
   if((k.humo-=dt)<=0){k.humo=.016;puff('smoke',k.X,k.Y,k.Z,{r:.13,gr:.85,life:.95,a:.6,vy:.15})}
   if(k.t>=1){k.fin=true;boquete(k.i,1.15);lastimar(k.dano??DANO.cohete)}
  }
  misiles=misiles.filter(k=>!k.fin);
  for(const k of trazos)k.t+=dt/.13;
  trazos=trazos.filter(k=>k.t<1);
 }
 function bombardear(dt){
  if(mortero){
   if((mortero.t-=dt)>0)return;
   const {gx}=mortero,i=tramo(gx);
   const cubierto=escombros.includes(tramo(x))&&protegido()&&!asomado();
   if(Math.abs(gx-x)<165&&roll<=0&&!cubierto)wound(24,gx-x);
   nearBoom(nearPx(gx),730);SFX.derrumbe(clamp((gx-800)/650,-1,1),.72);shake=Math.max(shake,.46);
   // La mampostería refuerza este tramo y permite aguantar el siguiente impacto agachado.
   if(!escombros.includes(i)){
    escombros.push(i);
    if(escombros.length===1)Misiones.hablar('La piedra aguanta el mortero. Agachate detrás de los bloques.','SOSA',true);
   }
   sacos[i]=2;mortero=null;
   proyectil=round===2?3:5.2;
  }else if((round===2&&abatidos<4||round===3&&oleadas<3)&&(proyectil-=dt)<=0){
   const T=2.25*dif().reaccion;
   mortero={gx:x,t:T,T};SFX.alertaDerrumbe();
  }
 }
 function paso(dt){
  if(muerte||transition||intro>1||integridad<=0)return;
  tiempo+=dt;
  asaltar(dt);humear(dt);
  if(round>1)bombardear(dt);
  Columna.pasoTrozos(dt);Organo.paso(dt);Helicoptero.paso(dt);
  if(round!==3)return;
  if(oleadas<3){
   if(tiempo<6+oleadas*7&&(queue.length||foes.some(f=>!f.dead)))return;
   const grupo=refuerzos[oleadas++];queue.push(...grupo);baseOleada.total+=grupo.length;
   if(oleadas===3)Misiones.hablar('¡Último grupo! Aguantá, que ya se quiebran.','RÍOS',true);
   return;
  }
  if(!brecha&&!jefeFinal&&!queue.length&&foes.filter(f=>!f.dead).length<2&&!mortero&&!porEntrar()&&!misiles.length){jefeFinal=1;traerOrgano();return}
  if(jefeFinal===1&&!Organo.vivo)jefeFinal=2;
  if(!brecha&&jefeFinal===2&&!Jefes.festeja&&!queue.length&&!foes.some(f=>!f.dead)&&!mortero&&!porEntrar()&&!misiles.length){
   brecha=1;SFX.crujido(0);
   for(let i=-2;i<=2;i++)desprender(Math.abs(i)*.18,{X:i*1.6,Z:16});
  }
  if(brecha===1&&(cuenta+=dt)>1.67){
   brecha=2;boquete(PUERTA,1.9);shake=.65;
   Misiones.hablar('¡Volaron la puerta desde adentro! Se metieron al Salón.','RÍOS',true,true);
  }
 }
 // La salva entra por la fachada de a un cohete. Cada uno abre una zona distinta.
 function traerOrgano(){
  Organo.entrar(m=>{
   const i=elegirZona({meta:m.X,lugar:-1});
   const p=enMundo(enPantalla(zonas[i].c));
   misiles.push({i,X0:m.X,Y0:m.Y,Z0:m.Z,X1:p.X,Y1:p.Y,Z1:FONDO-.4,t:0,T:1,humo:0,dano:4,arco:1.6});
  });
  Misiones.hablar('…traigan el Órgano. Quiero ese edificio en el piso…','LEGIÓN · INTERCEPTADA',true);
  presentarMision('organo',{vale:()=>Organo.vivo,
   punto(){const p=Organo.punto([430,200]);return {...p,z:2.1}},
   paso(dt,t,en){Organo.paso(dt);if(en(.1))SFX.motor(1,4);if(en(1.9)){SFX.crujido(.2);shake=Math.max(shake,.3)}}
  });
 }
 function impacto(o,x,y){
  if(o.hp<=0)return false;
  const p=balcon(o),dx=x-p.x,dy=y-p.y;
  const cabeza=Math.hypot(dx,dy)<9;
  if(!cabeza&&(Math.abs(dx)>19||dy<-19||dy>26))return false;
  o.hp=Math.max(0,o.hp-weapon().power*(1+.2*pk.perfora)*(furyT>0?2:1)*(cabeza?2:1));
  o.impacto=tiempo+.1;stat.hits++;hit=.13;marca=cabeza?'cabeza':'impacto';
  if(o.hp){SFX.hit();return true}
  Ventanas.estallar('c'+o.i);
  abatidos++;SFX.vidrio(clamp((p.x-800)/700,-1,1),.8);
  kill({kind:'tirador',k:KIND.tirador,altura:true},cabeza);
  Misiones.hito('OBSERVADORES '+abatidos+' DE 4');
  if(abatidos===4)Misiones.hablar('Ventanas despejadas. Se quedaron sin ojos.','ACOSTA',true);
  return true;
 }
 // ───────── dibujo y blancos de los atacantes ─────────
 function cuadro(a){
  if(a.st==='cae')return 5;
  const quieto=window.reducedMotion,zancada=quieto?0:Math.floor(a.paso/.62);
  if(a.tipo==='cohete')return a.st==='apunta'?3:a.st==='recarga'?4:[0,2,1,2][zancada%4];
  if(a.tipo==='bomba')return a.st==='planta'?6:4+zancada%2;
  return a.st==='corre'?zancada%2:3;
 }
 // En la hoja de los fusileros, los que apuntan miran a la izquierda.
 const espejo=a=>a.tipo==='fusil'&&(a.st==='apunta'||a.st==='rafaga')?-a.d:a.st==='sube'||a.st==='planta'?1:a.d;
 const CABEZA={asaltante:[[17,-252],[5,-254],[32,-252],[0,-240],[10,-233]],atacante:[[5,-248],[7,-248],[21,-207],[3,-206],[5,-262],[3,-260],[25,-190]]};
 const hoja=a=>a.tipo==='cohete'?'asaltante':'atacante';
 function sitio(a){
  const p=proj(a.X,a.Y,a.Z);
  return {x:p.x,y:p.y,q:p.s/138,s:p.s};
 }
 function herir(a,n,cabeza,estalla=true){
  a.hp-=n;a.flash=.07;
  if(a.hp>0)return false;
  const antes=a.st;
  a.previo=antes;a.st='cae';a.t=0;salvados++;proximo=Math.max(proximo,.8);
  const {x:px,y,q}=sitio(a);
  kill({kind:'granadero',k:KIND.granadero,altura:a.tipo==='bomba',X:a.X,Z:a.Z,pose:{hx:px,hy:y-240*q,hr:20*q}},cabeza);
  if(a.tipo==='bomba'&&estalla){ // la carga le explota encima
   a.t=6;Rachas.especial('BOMBA INTERCEPTADA',3);late.push({t:.05,fn(){explode(a.X,a.Y+.5,a.Z,.9)}});
  }
  return true;
 }
 function impactoAtacante(a,px,py){
  if(a.st==='cae')return false;
  const p=sitio(a),[hx,hy]=CABEZA[hoja(a)][cuadro(a)],m=Math.max(0,7-38*p.q)/p.q; // de lejos hay un margen mínimo
  const dx=(px-p.x)/p.q*espejo(a),dy=(py-p.y)/p.q;
  const cabeza=Math.hypot(dx-hx,dy-hy)<26+m*.5;
  if(!cabeza&&(Math.abs(dx-4)>52+m||dy<-228-m||dy>6+m))return false;
  stat.hits++;hit=.13;marca=cabeza?'cabeza':'impacto';
  bloodFx(worldX(px,a.Z),worldY(py,a.Z),a.Z-.2,cabeza,false);
  if(!herir(a,weapon().power*(1+.2*pk.perfora)*(furyT>0?2:1)*(cabeza?4:1),cabeza))SFX.hit();
  return true;
 }
 function onda(X,Y,Z,r){
  Organo.onda(X,Y,Z,r);
  for(const a of atacantes)if(a.st!=='cae'){
   const d=Math.hypot(a.X-X,(a.Z-Z)*.75);
   if(d<r)herir(a,14*(1.35-d/r),false);
  }
 }
 function blancos(){
  const tropa=atacantes.filter(a=>a.st!=='cae').map(a=>{
   const p=sitio(a);
   return {asaltante:true,centro:{x:p.x,y:p.y-130*p.q},Z:a.Z,blanco:(x,y)=>impactoAtacante(a,x,y),
    contiene:(x,y)=>Math.abs(x-p.x)<52*p.q&&y>p.y-275*p.q&&y<p.y};
  });
  return [...tropa,...Organo.blancos(),...observadores.filter(o=>o.hp>0).map(o=>({centro:balcon(o),Z:FONDO,blanco:(x,y)=>impacto(o,x,y)}))];
 }
 function dibujarAtacante(a){
  const p=sitio(a),f=cuadro(a),n=hoja(a),d=espejo(a),quieto=window.reducedMotion;
  if(a.st==='cae'){
   if(a.t>=6)return;
   const u=quieto?1:clamp(a.t/.42,0,1),fin=clamp(6-a.t,0,1),e=proj(a.X,0,a.Z);
   c.save();c.globalAlpha=fin;spr(GLOW.negro,e.x,e.y,p.s*1.9,p.s*.4,.9*fin);c.globalAlpha=fin;
   if(u<1)cuadroHoja(n,a.tipo==='cohete'?3:2,p.x,p.y,p.q,a.d*(a.tipo==='cohete'?1:-1),u*u*(a.tipo==='cohete'?1.15:-1.15));
   else cuadroHoja('asaltante',5,p.x+a.d*.35*p.s,p.y+p.s*.06,p.q,a.d);
   c.restore();return;
  }
  spr(GLOW.negro,p.x,p.y,p.s*1.35,p.s*.32,.95);
  if(!a.Y){c.save();c.globalAlpha=.14;c.translate(0,p.y*1.6);c.scale(1,-.6);cuadroHoja(n,f,p.x,p.y,p.q,d);c.restore()}
  const golpe=a.tiro>tiempo&&!quieto?4:0,corre=a.st==='corre'||a.st==='sube';
  const y=p.y+(quieto?0:corre?-Math.abs(Math.sin(a.paso/.62*Math.PI/2))*5*p.s/72:Math.sin(tiempo*2.4)*.9);
  cuadroHoja(n,f,p.x-a.d*golpe,y,p.q,d);
  if(a.flash>0)add(()=>{c.globalAlpha=.35;cuadroHoja(n,f,p.x,y,p.q,d);c.globalAlpha=1});
  const [hx,hy]=CABEZA[n][f],cx=p.x+d*hx*p.q,cy=p.y+(hy-42)*p.q-2;
  if(a.tipo==='fusil'&&a.tiro>tiempo){const b=boca(a);add(()=>{spr(pick(FLASH),b.x,b.y,p.s*.8,p.s*.8,1,rand(0,TAU));spr(GLOW.calor,b.x,b.y,p.s*1.8,p.s*1.4,.5)})}
  if(a.tipo==='bomba'){
   const b=puntoHoja(n,f,p.x,y,p.q,d),late=quieto?.8:.55+.45*Math.sin(tiempo*(a.st==='planta'?10+24*(1-a.t/a.T):9));
   add(()=>spr(GLOW.rojo,b.x,b.y,Math.max(16,p.s*.8)*late,Math.max(16,p.s*.8)*late,1));
  }
  // El reloj solo sale en lo que más daño hace: un cohete por salir o una bomba plantada.
  if(a.tipo==='cohete'&&a.st==='apunta'||a.st==='planta'){
   const u=1-a.t/a.T;
   if(a.tipo==='cohete'){const b=boca(a);add(()=>spr(GLOW.rojo,b.x,b.y,20+34*u,20+34*u,.8))}
   c.strokeStyle='#140b0bcc';c.lineWidth=6;c.beginPath();c.arc(cx,cy-6,10,0,TAU);c.stroke();
   c.strokeStyle=u>.72?'#ffd36a':'#ff5a3c';c.lineWidth=3.5;c.beginPath();c.arc(cx,cy-6,10,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();
  }else{
   c.fillStyle=a.tipo==='bomba'?'#ffca38':'#ff5a3c';c.strokeStyle='#140d0b';c.lineWidth=2;c.beginPath();c.moveTo(cx-8,cy-8);c.lineTo(cx+8,cy-8);c.lineTo(cx,cy);c.closePath();c.fill();c.stroke();
  }
  if(a.hp<a.max){c.fillStyle='#000c';c.fillRect(cx-23,cy+3,46,6);c.fillStyle='#ff5447';c.fillRect(cx-22,cy+4,44*Math.max(0,a.hp)/a.max,4)}
 }
 function dibujarCohete(k){
  if(k.X===undefined)return;
  const p=proj(k.X,k.Y,k.Z),u=Math.max(0,k.t-.07),q=proj(lerp(k.X0,k.X1,u),lerp(k.Y0,k.Y1,u)+(k.arco||.35)*4*u*(1-u),lerp(k.Z0,k.Z1,u));
  line(q.x,q.y,p.x,p.y,'#2b2624',Math.max(2.5,p.s*.13));
  add(()=>{spr(GLOW.oro,q.x,q.y,p.s*1.1,p.s*1.1,1);spr(GLOW.calor,q.x,q.y,p.s*2.6,p.s*2.6,.8)});
 }
 const objetos=()=>[...atacantes.map(a=>[a.Z,dibujarAtacante,a]),...misiles.map(k=>[k.Z??LINEA,dibujarCohete,k]),...Organo.objetos()];
 function fondo(){
  c.save();
  if(lienzo)c.drawImage(lienzo,BX+desplazar(),BY+viewY,BW,BW*lienzo.height/lienzo.width);
  // El fuego pintado en cada zona dañada late y se levanta un poco.
  add(()=>{
   for(const i of heridas){
    const z=zonas[i],p=enPantalla(z.f||[z.c[0],z.c[1]+z.r[1]*.3]),l=window.reducedMotion?.8:.72+.16*Math.sin(tiempo*9+i*2)+.12*Math.sin(tiempo*17+i);
    spr(GLOW.calor,p.x,p.y,150,110,.6*l);
    if(z.f){for(let j=0;j<2;j++){const s=(j?30:44)+8*Math.sin(tiempo*12+i*3+j*2);spr(PUFF.fire[(i+j)%4],p.x+(j?13:-4),p.y-12,s*.8,s*1.15,.85*l)}}
   }
   if(brecha===2){const p=enPantalla([800,440]);spr(GLOW.calor,p.x,p.y,170,140,.9);spr(GLOW.oro,p.x,p.y+8,52,62,.8)}
  });
  for(const o of observadores){
   const v=Ventanas.vano(balcones[o.i]),p=Ventanas.cabeza(v),clave='c'+o.i,quieto=window.reducedMotion;
   if(!o.hp){Ventanas.rota(v,o.i+1);Ventanas.astillas(clave,v);continue}
   const asoma=quieto?1:1-.05*(1+Math.sin(tiempo*1.1+o.i*2.1));
   Ventanas.habitar(v,{luz:.42,sube:asoma,parteluz:false,d:o.i<2?1:-1,figura:Ventanas.silueta('puestos',[640,652,510,480])});
   // El reflejo de los binoculares late cuando está marcando un mortero.
   const marca=mortero?1:.55,late=quieto?.8:.75+.25*Math.sin(tiempo*6+o.i*2);
   add(()=>{
    for(const s of [-1,1])spr(GLOW.rojo,p.x+s*2.6,p.y+1,9+5*marca,9+5*marca,marca*late);
    spr(GLOW.rojo,p.x,p.y+1,26+16*marca,13+6*marca,.5*marca*late);
   });
   if(tiempo<o.impacto)spr(GLOW.oro,p.x,p.y,30,30,.9);
  }
  c.restore();
 }
 function ilustrar(u,v,w,h,x,y,ancho,alto){
  c.drawImage(IMG.defensa,u*2,v*2,w*2,h*2,x-ancho/2,y-alto,ancho,alto);
 }
 function frente(){
  Helicoptero.frente();
  c.save();
  for(const k of trazos){
   const a=Math.max(0,k.t-.4);
   line(lerp(k.x,k.u,a),lerp(k.y,k.v,a),lerp(k.x,k.u,k.t),lerp(k.y,k.v,k.t),'#ffd27a',2.4-1.2*k.t);
  }
  for(const i of escombros){
   const px=nearPx(i*320+160);
   if(px< -190||px>1790)continue;
   const y=fpv?928-bajoSacos()*326-tuck()*150:862;
   ilustrar(2,360,296,176,px,y,340,192);
  }
  if(mortero){
   const u=1-mortero.t/mortero.T,px=nearPx(mortero.gx),y=-35+765*u*u;
   zonaPeligro(mortero.gx,165,u);
   if(!window.reducedMotion){
    line(px,y-70,px,y,'#ffac55',4);spr(GLOW.oro,px,y,32,66,.88);
   }
  }
  c.restore();
 }
 function aviso(){
  const cohetes=Helicoptero.aviso();if(cohetes)return cohetes;
  if(!mortero||Math.abs(x-mortero.gx)>=165)return;
  if(escombros.includes(tramo(x)))return protegido()&&!asomado()?'MORTERO · A RESGUARDO':'MORTERO · CUBRITE';
  return 'MORTERO · '+boton('rodar')+' · RODÁ';
 }
 function objetivo(quedan){
  if(brecha)return brecha===1?'CEDE LA FACHADA':'ENTRADA ABIERTA';
  if(atacantes.some(a=>a.st==='sube'||a.st==='planta'))return 'BOMBA HACIA LA PUERTA';
  if(Organo.vivo)return Organo.estado.st==='apunta'?'CARGA LA SALVA · A LOS TUBOS':Organo.estado.abierto>0?'¡SE TRABÓ! DALE CON TODO':'DESTRUÍ EL ÓRGANO';
  if(round===2&&abatidos<4)return Misiones.solos?(abatidos===3?'FALTA UN OBSERVADOR · TIRALE A LA VENTANA':'FALTAN '+(4-abatidos)+' OBSERVADORES · TIRALES A LAS VENTANAS'):'OBSERVADORES EN LAS VENTANAS · '+abatidos+'/4';
  if(round===3&&oleadas<3)return 'RESISTÍ · ASALTO '+(oleadas+1)+'/3';
  return 'DEFENDÉ EL CONGRESO · '+(quedan+porEntrar());
 }
 function progreso(){
  if(Organo.vivo)return null;
  if(round===2&&abatidos<4)return abatidos/4;
  const pendientes=queue.length+foes.filter(f=>!f.dead).length+porEntrar();
  const faltan=round===3?(3-oleadas)*3:0;
  return 1-(pendientes+faltan)/(baseOleada.total+faltan+ORDEN[round].length);
 }
 function guardar(){return {id:'plaza',integridad:Math.max(1,Math.round(integridad)),heridas:[...heridas],escombros:[...escombros],abatidos,salvados,base:{...base}}}
 function restaurar(d){
  if(d.id!=='plaza')return;
  // Los controles de la primera Beta 4 guardaban tres puestos de cuatro impactos.
  integridad=clamp(d.integridad??Math.round(100*d.linea.reduce((a,h)=>a+h,0)/12),1,100);avisado=integridad;
  heridas=[];lienzo=null;
  for(const i of Array.isArray(d.heridas)?d.heridas:[])if(zonas[i])abrir(i);
  abatidos=clamp(d.abatidos|0,0,4);salvados=clamp(d.salvados|0,0,50);
  escombros=[0,1,2,3,4].filter(i=>Array.isArray(d.escombros)&&d.escombros.includes(i));
  for(const k in base)if(Number.isSafeInteger(d.base?.[k]))base[k]=clamp(d.base[k],0,stat[k]);
 }
 function cierre(n){
  if(n!==3)return;
  creditos=Math.round((18*integridad+125*salvados+100*abatidos)*dif().puntos);
  points+=creditos;SFX.cruceLibre();
  const precision=Math.min(100,Math.round(100*(stat.hits-base.hits)/Math.max(1,stat.shots-base.shots)));
  const filas=[['CONGRESO EN PIE',Math.ceil(integridad)+' %'],['ATACANTES FRENADOS',salvados],['OBSERVADORES ABATIDOS',abatidos],
    ['PRECISIÓN',precision+' %'],['BONIFICACIÓN','+'+creditos]];
  Misiones.cine({T:6,dibujar:t=>Misiones.placa(t,filas,'BAJO LA CÚPULA','CAPÍTULO IV  /  PLAZA DEL CONGRESO','BRECHA ABIERTA',
   ['«El Congreso aguantó, pero un grupo se metió','por la brecha. Seguilos hasta el salón.»  — Ríos'],(t,quieto)=>{
    const w=800+(quieto?0:Math.min(6,t)*6);
    c.drawImage(IMG.brecha,385-w/2,-8,w,w*.75);
   }),fin(){pasarDeOleada()}});
 }
 Misiones.registrar('plaza',{
  marcas:()=>round===2&&abatidos<4?{nombre:'OBSERVADOR',siempre:true,otros:porEntrar(),
   frase:'La plaza está limpia, pero faltan los observadores. Tirales a las ventanas que te marco.',
   lista:observadores.filter(o=>o.hp>0).map(o=>({...balcon(o),vida:o.hp/7}))}:null,
  nivel,oleada,paso,objetivo,progreso,blancos,guardar,restaurar,cierre,fondo,objetos,onda,frente,aviso,
  protege:'CONGRESO',resistencia:()=>integridad/100,
  jefe:()=>Organo.vivo?{clave:'organo',vida:Organo.vida,cortes:[.66,.33],abierto:Organo.estado.abierto>0}:null,
  perdida:()=>integridad<=0?'El Congreso no resistió el ataque.':null,
  cumplida:()=>integridad>0&&!Helicoptero.activo&&!mortero&&!misiles.length&&!porEntrar()&&(round===1||round===2&&abatidos===4||round===3&&brecha===2)
 });
 return {get atacantes(){return atacantes},get misiles(){return misiles},get integridad(){return integridad},get heridas(){return heridas}};
})();
