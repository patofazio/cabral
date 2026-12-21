'use strict';
OLEADAS_MISION.plaza=['Las escalinatas','Fuego de mortero','Última defensa'];
const BajoCupula=(()=>{
 const nombres=['IZQUIERDA','CENTRO','DERECHA'];
 // Los observadores usan cuatro ventanas pintadas del Congreso, dos por ala.
 const balcones=[[461,424,14,30],[535,329,14,17],[1089,330,13,16],[1244,418,14,32]];
 const desplazar=()=>viewX-camX*(sc.base-sc.hor)/sc.camH;
 // Los puestos escalonan la escalinata, por encima de las cabezas de los que pelean en la plaza. m agranda apenas las figuras para que se lean.
 const sitios=[{X:-3.05,Y:1.12,Z:25.4,m:1.3},{X:0,Y:2.2,Z:27,m:1.35},{X:3.05,Y:1.12,Z:25.4,m:1.3}];
 const puesto=i=>{const o=sitios[i],p=proj(o.X,o.Y,o.Z);return {x:p.x,y:p.y,s:p.s*o.m}};
 // Desde dónde ataca cada lanzacohetes: huecos entre coberturas, para que el tiro se vea entero.
 const LINEA=12.4,ENTRADA=15.2;
 const lugares=[{X:-4.45,d:1},{X:1.05,d:-1},{X:5.95,d:-1}];
 // Cabeza de cada cuadro respecto de los pies, en unidades de la hoja.
 const CABEZA=[[17,-252],[5,-254],[32,-252],[0,-240],[10,-233]];
 const balcon=o=>Ventanas.cabeza(Ventanas.vano(balcones[o.i]));
 const refuerzos=[['soldado','pesado','soldado'],['granadero','tirador','soldado'],['demoledor','pesado','soldado']];
 let defensores;
 let linea,base,observadores,asaltantes,misiles,cupo,mortero,tiempo,oleadas,turno,proximo,proyectil,apoyo,rafaga;
 let escombros,abatidos,salvados,brecha,cuenta,creditos;
 const vivos=()=>linea.filter(Boolean).length;
 function nivel(){
  defensores=sitios.map((_,i)=>[0,1].map(j=>({mg:i===1&&!j,lado:j?1:-1,d:1,frente:true,baja:.5,patada:0,ph:i*2.3+j*1.1})));
  linea=[4,4,4];escombros=[];abatidos=salvados=0;
  base={kills:stat.kills,shots:stat.shots,hits:stat.hits};
  // La barrera del centro pondría enemigos delante de los puestos: va al costado derecho.
  // No se quita, porque los puntos de control guardan las siete coberturas.
  const centro=covers.find(v=>Math.abs(v.X)<1);if(centro){centro.X=10.9;centro.Z=14.5}
  Ventanas.reiniciar();
  observadores=[];asaltantes=[];misiles=[];mortero=rafaga=null;brecha=0;
 }
 function oleada(n){
  mortero=rafaga=null;asaltantes=[];misiles=[];cupo=[0,5,4,7][n];tiempo=oleadas=turno=brecha=0;
  proximo=1.5;proyectil=3.4;apoyo=2.4;cuenta=0;creditos=0;
  observadores=n===2?balcones.map((_,i)=>({i,hp:7,impacto:0})): [];
  queue=queue.slice(0,[0,12,10,8][n]);baseOleada.total=queue.length;
  if(n===1)Misiones.hablar('Tres puestos nuestros en las escalinatas. Bajá a los lanzacohetes antes de que tiren.','RÍOS');
  if(n===2)Misiones.hablar('Veo cuatro observadores con binoculares en las ventanas. Marcan los morteros.','ACOSTA');
  if(n===3){
   guardarEncuentro();
   Misiones.hablar('Nos falta abrir la puerta. Que resista al menos un puesto.','RÍOS');
  }
 }
 // Cada baja del puesto se lleva a un hombre recién con la última fila de bolsas.
 const dotacion=i=>linea[i]>1?2:linea[i];
 function bocaAliada(i,j){
  const d=defensores[i][j],p=puesto(i),q=p.s/285,f=d.mg?(d.frente?3:4):d.frente?0:1;
  const lado=d.mg||d.frente?d.d:-d.d;
  return {f,lado,q,...puntoHoja('guardia',f,p.x+d.lado*.62*p.s,p.y-(.93-d.baja)*p.s,q,lado)};
 }
 function defender(dt){
  const fuerzas=foes.filter(f=>!f.dead&&f.vis>.3&&Math.abs(proj(f.X,0,f.Z).x-800)<725);
  const puestos=[0,1,2].filter(i=>linea[i]);
  // Fuego aliado de supresión. El jugador conserva la oportunidad de rematar y encadenar bajas.
  if(rafaga&&((rafaga.t-=dt)<=0||rafaga.f.dead||!linea[rafaga.i]))rafaga=null;
  if((apoyo-=dt)<=0&&fuerzas.length&&puestos.length){
   const libres=puestos.filter(i=>!asaltantes.some(a=>a.i===i&&a.st==='apunta'&&a.t<1.1));
   if(libres.length){
    const f=pick(fuerzas),i=pick(libres);
    rafaga={f,i,t:1.5,T:1.5,sigue:.38,j:0};
    apoyo=2.6+(3-puestos.length)*.5;
   }
  }
  for(const i of puestos)for(const [j,d] of defensores[i].entries()){
   if(j>=dotacion(i))continue;
   const amenaza=asaltantes.find(a=>a.i===i&&a.st==='apunta'),tira=rafaga?.i===i;
   const agachado=misiles.some(k=>k.i===i)||amenaza&&amenaza.t<.75;
   const espera=.17+.13*Math.sin(tiempo*1.3+d.ph);
   d.baja=damp(d.baja,window.reducedMotion?(agachado?.5:0):agachado?.74:tira?0:amenaza?.05:espera,agachado?14:7,dt);
   d.patada=Math.max(0,d.patada-dt*9);d.agachado=agachado;
   const q=tira?proj(rafaga.f.X,1,rafaga.f.Z):amenaza?proj(amenaza.X,1,LINEA):null;
   if(q){const dx=q.x-(puesto(i).x+d.lado*.6*puesto(i).s);d.d=dx<0?-1:1;d.frente=Math.abs(dx)<70}
  }
  if(rafaga&&(rafaga.sigue-=dt)<=0){
   const {i,f}=rafaga,j=rafaga.j++%dotacion(i),d=defensores[i][j];
   rafaga.sigue=defensores[i][0].mg?.085:.14;
   if(!d.agachado&&rafaga.t>.25){
    const b=bocaAliada(i,j),q=proj(f.X,Math.max(.7,f.h*1.4),f.Z);
    d.patada=1;d.fuego=tiempo+.05;
    trazos.push({x:b.x,y:b.y,u:q.x+rand(-14,14),v:q.y+rand(-12,12),t:0});
    if(rafaga.j%2)SFX.foe((i-1)*.5,26);
    if(rafaga.j===3){blancoTocado(f)}
   }
  }
  for(const k of trazos)k.t+=dt/.11;
  trazos=trazos.filter(k=>k.t<1);
 }
 let trazos=[];
 function blancoTocado(f){
  f.hp=Math.max(Math.min(1,f.hp),f.hp-1);f.stag=Math.max(f.stag,.22);f.flash=.065;
 }
 function entrar(){
  const libres=[0,1,2].filter(i=>linea[i]&&!asaltantes.some(a=>a.i===i&&a.st!=='cae'));
  if(!libres.length)return false;
  const i=libres[turno++%libres.length],l=lugares[i],lado=i===1?pick([-1,1]):Math.sign(l.X);
  const vida=Math.round(4*(1+.4*pressure()));
  asaltantes.push({i,X:lado*ENTRADA,meta:l.X,d:-lado,st:'corre',t:0,paso:0,hp:vida,max:vida,flash:0});
  cupo--;
  return true;
 }
 const plazoTiro=()=>(round===3?2.9:3.7)*dif().reaccion;
 function asaltar(dt){
  const hay=queue.length||foes.some(f=>!f.dead);
  const activos=asaltantes.filter(a=>a.st!=='cae').length;
  if((proximo-=dt)<=0&&hay&&cupo>0&&activos<(round===3&&oleadas>1?2:1)&&entrar())proximo=round===3?2.2:3;
  for(const a of asaltantes){
   a.flash-=dt;
   if(a.st==='cae'){a.t+=dt;continue}
   if(!linea[a.i]){ // ese puesto ya cayó: busca otro
    const i=[0,1,2].find(i=>linea[i]&&!asaltantes.some(o=>o!==a&&o.st!=='cae'&&o.i===i));
    if(i===undefined)continue;
    a.i=i;a.meta=lugares[i].X;a.st='corre';
   }
   if(a.st==='corre'){
    const falta=a.meta-a.X,v=Math.min(4.7,Math.abs(falta)*6+.6);
    a.d=Math.sign(falta)||a.d;a.X+=a.d*Math.min(Math.abs(falta),v*dt);a.paso+=v*dt;
    if(Math.abs(falta)<.04){a.st='apunta';a.T=a.t=plazoTiro();a.d=lugares[a.i].d;SFX.lock(panOf(a.X))}
    continue;
   }
   if((a.t-=dt)>0)continue;
   if(a.st==='recarga'){a.st='apunta';a.T=a.t=plazoTiro();SFX.lock(panOf(a.X));continue}
   // El cohete sale del tubo que se ve y viaja hasta las bolsas.
   const o=sitios[a.i],X=a.X+a.d*.55;
   misiles.push({i:a.i,X0:X,X1:o.X+rand(-.4,.4),Y0:1.4,Y1:o.Y+.75,Z0:LINEA+.2,Z1:o.Z-.5,t:0,T:.62,humo:0});
   SFX.boom(panOf(a.X),.38);
   for(let j=0;j<9;j++)puff('smoke',a.X-a.d*(.5+j*.13),1.3,LINEA-.2,{vx:-a.d*rand(1.5,4),vy:rand(-.1,.6),r:.16,gr:1.1,life:rand(.5,1),a:.55});
   a.st='recarga';a.t=2.6*dif().reaccion;a.tiro=tiempo+.09;
  }
  asaltantes=asaltantes.filter(a=>a.st!=='cae'||a.t<6);
  for(const k of misiles){
   k.t+=dt/k.T;
   const u=Math.min(1,k.t);k.X=lerp(k.X0,k.X1,u);k.Y=lerp(k.Y0,k.Y1,u)+.5*4*u*(1-u);k.Z=lerp(k.Z0,k.Z1,u);
   if((k.humo-=dt)<=0){k.humo=.018;puff('smoke',k.X,k.Y,k.Z,{r:.12,gr:.75,life:.75,a:.55,vy:.15})}
   if(k.t<1)continue;
   k.fin=true;
   const o=sitios[k.i];
   boomFx(k.X,o.Y+.7,o.Z-.4,.8);SFX.boom((k.i-1)*.6,.62);shake=Math.max(shake,.2);
   for(let j=0;j<10;j++)fx.push({k:'chip',X:k.X,Y:o.Y+.8,Z:o.Z-.5,vx:rand(-3.5,3.5),vy:rand(1.5,5),vz:rand(-1.5,0),r:rand(.03,.08),col:pick(['#a5885d','#6e6a45','#3b3426']),rot:0,vr:rand(-20,20),life:1.1,max:1.1});
   if(linea[k.i]&&!--linea[k.i])Misiones.hablar('Perdimos el puesto de '+nombres[k.i].toLowerCase()+'.','SOSA',true);
  }
  misiles=misiles.filter(k=>!k.fin);
 }
 function humear(dt){
  for(const i of [0,1,2])if(linea[i]<3&&Math.random()<dt*(5-linea[i]*1.6)){
   const o=sitios[i];
   puff('smoke',o.X+rand(-.9,.9),o.Y+.9,o.Z,{vy:rand(.7,1.3),vx:.25,r:.22,gr:.6,life:1.9,a:.42});
  }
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
  if(muerte||transition||intro>1||!vivos())return;
  tiempo+=dt;
  defender(dt);asaltar(dt);humear(dt);
  if(round>1)bombardear(dt);
  if(round!==3)return;
  if(oleadas<3){
   if(tiempo<6+oleadas*7&&(queue.length||foes.some(f=>!f.dead)))return;
   const grupo=refuerzos[oleadas++];queue.push(...grupo);baseOleada.total+=grupo.length;
   if(oleadas===3)Misiones.hablar('¡Último grupo! Ya casi estamos adentro.','RÍOS',true);
   return;
  }
  if(!brecha&&!queue.length&&!foes.some(f=>!f.dead)&&!mortero&&!asaltantes.some(a=>a.st!=='cae')&&!misiles.length){
   brecha=1;SFX.crujido(0);
   for(let i=-2;i<=2;i++)desprender(Math.abs(i)*.18,{X:i*1.6,Z:16});
  }
  if(brecha===1&&(cuenta+=dt)>1.67){
   brecha=2;boomFx(0,3,25,1.4);SFX.derrumbe(0,1);shake=.65;
   Misiones.hablar('¡La entrada está abierta! Todo el mundo adentro.','RÍOS',true,true);
  }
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
  if(abatidos===4)Misiones.hablar('Ventanas despejadas. Se quedaron sin ojos.','ACOSTA',true);
  return true;
 }
 const cuadroAsaltante=a=>a.st==='cae'?5:a.st==='apunta'?3:a.st==='recarga'?4:window.reducedMotion?0:[0,2,1,2][Math.floor(a.paso/.62)%4];
 function sitioAsaltante(a){
  const p=proj(a.X,0,LINEA);
  return {x:p.x,y:p.y,q:p.s/138,s:p.s};
 }
 function herir(a,n,cabeza){
  a.hp-=n;a.flash=.07;
  if(a.hp>0)return false;
  a.st='cae';a.t=0;salvados++;proximo=Math.max(proximo,.9);
  const {x:px,y,q}=sitioAsaltante(a);
  kill({kind:'granadero',k:KIND.granadero,X:a.X,Z:LINEA,pose:{hx:px,hy:y-240*q,hr:20*q}},cabeza);
  return true;
 }
 function impactoAsaltante(a,px,py){
  if(a.st==='cae')return false;
  const p=sitioAsaltante(a),[hx,hy]=CABEZA[cuadroAsaltante(a)],dx=(px-p.x)/p.q*a.d,dy=(py-p.y)/p.q;
  const cabeza=Math.hypot(dx-hx,dy-hy)<27;
  if(!cabeza&&(Math.abs(dx-6)>52||dy<-228||dy>6))return false;
  stat.hits++;hit=.13;marca=cabeza?'cabeza':'impacto';
  bloodFx(worldX(px,LINEA),worldY(py,LINEA),LINEA-.2,cabeza,false);
  if(!herir(a,weapon().power*(1+.2*pk.perfora)*(furyT>0?2:1)*(cabeza?4:1),cabeza))SFX.hit();
  return true;
 }
 function onda(X,Y,Z,r){
  for(const a of asaltantes)if(a.st!=='cae'){
   const d=Math.hypot(a.X-X,(LINEA-Z)*.75);
   if(d<r)herir(a,14*(1.35-d/r),false);
  }
 }
 function blancos(){
  const tropa=asaltantes.filter(a=>a.st!=='cae').map(a=>{
   const p=sitioAsaltante(a);
   return {asaltante:true,centro:{x:p.x,y:p.y-150*p.q},Z:LINEA,blanco:(x,y)=>impactoAsaltante(a,x,y),
    contiene:(x,y)=>Math.abs(x-p.x)<52*p.q&&y>p.y-275*p.q&&y<p.y};
  });
  return [...tropa,...observadores.filter(o=>o.hp>0).map(o=>({centro:balcon(o),Z:26,blanco:(x,y)=>impacto(o,x,y)}))];
 }
 function objetivo(quedan){
  if(round===2&&abatidos<4)return 'OBSERVADORES · '+abatidos+'/4';
  if(brecha)return brecha===1?'CEDE LA FACHADA':'ENTRADA ABIERTA';
  const a=asaltantes.find(a=>a.st==='apunta');
  if(a)return 'LANZACOHETES · '+nombres[a.i]+' · PUESTOS '+vivos()+'/3';
  if(round===3&&oleadas<3)return 'RESISTÍ · ASALTO '+(oleadas+1)+'/4';
  return 'PUESTOS '+vivos()+'/3 · QUEDAN '+quedan;
 }
 function progreso(){
  if(round===2)return abatidos/4;
  const pendientes=queue.length+foes.filter(f=>!f.dead).length;
  const faltan=round===3?(3-oleadas)*3:0;
  return 1-(pendientes+faltan)/(baseOleada.total+faltan);
 }
 function guardar(){return {id:'plaza',linea:[...linea],escombros:[...escombros],abatidos,salvados,base:{...base}}}
 function restaurar(d){
  if(d.id!=='plaza')return;
  linea=d.linea.slice();abatidos=clamp(d.abatidos|0,0,4);salvados=clamp(d.salvados|0,0,50);
  escombros=[0,1,2,3,4].filter(i=>Array.isArray(d.escombros)&&d.escombros.includes(i));
  for(const k in base)if(Number.isSafeInteger(d.base?.[k]))base[k]=clamp(d.base[k],0,stat[k]);
 }
 function cierre(n){
  if(n!==3)return;
  creditos=Math.round((600*vivos()+125*salvados+100*abatidos)*dif().puntos);
  points+=creditos;SFX.cruceLibre();
  const precision=Math.min(100,Math.round(100*(stat.hits-base.hits)/Math.max(1,stat.shots-base.shots)));
  const filas=[['PUESTOS EN PIE',vivos()+' / 3'],['ATAQUES FRENADOS',salvados],['OBSERVADORES ABATIDOS',abatidos],
    ['PRECISIÓN',precision+' %'],['BONIFICACIÓN','+'+creditos]];
  Misiones.cine({T:6,dibujar:t=>Misiones.placa(t,filas,'BAJO LA CÚPULA','CAPÍTULO IV  /  PLAZA DEL CONGRESO','BRECHA ABIERTA',
   ['«Entrá por la brecha, Cabral. Si perdemos la','radio, seguí hasta el salón.»  — Ríos'],(t,quieto)=>{
    const w=800+(quieto?0:Math.min(6,t)*6);
    c.drawImage(IMG.brecha,385-w/2,-8,w,w*.75);
   }),fin(){transition=.4}});
 }
 function ilustrar(u,v,w,h,x,y,ancho,alto){
  c.drawImage(IMG.defensa,u*2,v*2,w*2,h*2,x-ancho/2,y-alto,ancho,alto);
 }
 function fondo(){
  c.save();
  if(brecha===2){
   // El boquete arde sobre la puerta pintada, entre las columnas del centro.
   const px=800+desplazar(),py=448+viewY;
   spr(GLOW.negro,px,py-24,74,86,1);
   add(()=>{spr(GLOW.calor,px,py-20,150,130,.95);spr(GLOW.oro,px,py-10,46,60,.8)});
  }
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
 const etapa=h=>[3,2,1,1,0][h];
 function dibujarPuesto(i){
  const p=puesto(i),h=linea[i],q=p.s/144;
  spr(GLOW.negro,p.x,p.y,p.s*3.7,p.s*.62,.98);
  for(let j=0;j<dotacion(i);j++){
   const d=defensores[i][j],X=p.x+d.lado*.62*p.s,Y=p.y-(.93-d.baja)*p.s,k=p.s/285;
   if(d.agachado&&d.baja>.3){cuadroHoja('guardia',5,X,Y,k,d.lado);continue}
   const b=bocaAliada(i,j),golpe=window.reducedMotion?0:d.patada;
   cuadroHoja('guardia',b.f,X-d.d*golpe*(d.frente?0:3)*p.s/50,Y+golpe*(d.frente?2.2:.8)*p.s/50,k,b.lado);
   if(d.fuego>tiempo)add(()=>{spr(pick(FLASH),b.x,b.y,p.s*.85,p.s*.85,1,rand(0,TAU));spr(GLOW.calor,b.x,b.y,p.s*2,p.s*1.5,.55)});
  }
  cuadroHoja('trinchera',etapa(h),p.x,p.y+p.s*.05,q);
  if(h<3)add(()=>spr(GLOW.calor,p.x,p.y-p.s*.5,p.s*2.2,p.s*1.2,(.2+.12*(3-h))*(window.reducedMotion?1:.8+.2*Math.sin(tiempo*11+i))));
  const peligro=asaltantes.some(a=>a.i===i&&a.st==='apunta');
  if(!h||!peligro&&h===4)return;
  const w=p.s*2.1,ancho=w/4,alto=p.y-p.s*2.05;
  c.fillStyle='#071320dd';c.fillRect(p.x-w/2-2,alto,w+4,8);
  c.fillStyle=peligro?'#ff6743':'#76e0ff';
  for(let j=0;j<h;j++)c.fillRect(p.x-w/2+j*ancho+1,alto+2,ancho-2,4);
 }
 function dibujarAsaltante(a){
  const p=sitioAsaltante(a),f=cuadroAsaltante(a),quieto=window.reducedMotion;
  if(a.st==='cae'){
   // Cae de rodillas hacia adelante y queda en el piso.
   const u=quieto?1:clamp(a.t/.42,0,1),fin=clamp(6-a.t,0,1);
   c.save();c.globalAlpha=fin;spr(GLOW.negro,p.x,p.y,p.s*1.9,p.s*.4,.9*fin);c.globalAlpha=fin;
   if(u<1)cuadroHoja('asaltante',3,p.x,p.y,p.q,a.d,u*u*1.15);
   else cuadroHoja('asaltante',5,p.x+a.d*.35*p.s,p.y+p.s*.06,p.q,a.d);
   c.restore();return;
  }
  spr(GLOW.negro,p.x,p.y,p.s*1.35,p.s*.32,.95);
  c.save();c.globalAlpha=.14;c.translate(0,p.y*1.6);c.scale(1,-.6);cuadroHoja('asaltante',f,p.x,p.y,p.q,a.d);c.restore();
  const golpe=a.tiro>tiempo&&!quieto?5:0;
  const salto=a.st==='corre'&&!quieto?-Math.abs(Math.sin(a.paso/.62*Math.PI/2))*5*p.s/72:!quieto?Math.sin(tiempo*2.4)*.9:0;
  cuadroHoja('asaltante',f,p.x-a.d*golpe,p.y+salto,p.q,a.d);
  if(a.flash>0)add(()=>{c.globalAlpha=.35;cuadroHoja('asaltante',f,p.x,p.y+salto,p.q,a.d);c.globalAlpha=1});
  const [hx,hy]=CABEZA[f],cx=p.x+a.d*hx*p.q,cy=p.y+(hy-42)*p.q;
  if(a.st==='apunta'){
   const b=puntoHoja('asaltante',3,p.x,p.y,p.q,a.d),m=puesto(a.i),u=1-a.t/a.T;
   if(a.tiro>tiempo)spr(GLOW.oro,b.x,b.y,120,90,1);
   const ty=m.y-.75*m.s;
   c.globalAlpha=.3+.6*u;line(b.x,b.y,m.x,ty,'#ff3a28',1.2+1.6*u);c.globalAlpha=1;
   add(()=>{spr(GLOW.rojo,b.x,b.y,26+40*u,26+40*u,.85);spr(GLOW.rojo,m.x,ty,30+30*u,30+30*u,.55+.4*u)});
   // Reloj del disparo: se cierra cuando el cohete está por salir.
   c.strokeStyle='#140b0bcc';c.lineWidth=6;c.beginPath();c.arc(cx,cy-6,10,0,TAU);c.stroke();
   c.strokeStyle=u>.72?'#ffd36a':'#ff5a3c';c.lineWidth=3.5;c.beginPath();c.arc(cx,cy-6,10,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();
  }else{
   c.fillStyle='#ff5a3c';c.strokeStyle='#140d0b';c.lineWidth=2;c.beginPath();c.moveTo(cx-8,cy-8);c.lineTo(cx+8,cy-8);c.lineTo(cx,cy);c.closePath();c.fill();c.stroke();
  }
  if(a.hp<a.max){c.fillStyle='#000c';c.fillRect(cx-23,cy+8,46,6);c.fillStyle='#ff5447';c.fillRect(cx-22,cy+9,44*Math.max(0,a.hp)/a.max,4)}
 }
 function dibujarCohete(k){
  if(k.X===undefined)return;
  const p=proj(k.X,k.Y,k.Z),u=Math.max(0,k.t-.08),q=proj(lerp(k.X0,k.X1,u),lerp(k.Y0,k.Y1,u)+2*u*(1-u),lerp(k.Z0,k.Z1,u));
  line(q.x,q.y,p.x,p.y,'#2b2624',p.s*.13);
  add(()=>{spr(GLOW.oro,q.x,q.y,p.s*1.1,p.s*1.1,1);spr(GLOW.calor,q.x,q.y,p.s*2.6,p.s*2.6,.8)});
 }
 const objetos=()=>[...sitios.map((o,i)=>[o.Z,dibujarPuesto,i]),...asaltantes.map(a=>[LINEA,dibujarAsaltante,a]),...misiles.map(k=>[k.Z??LINEA,dibujarCohete,k])];
 function frente(){
  c.save();
  for(const i of escombros){
   const px=nearPx(i*320+160);
   if(px< -190||px>1790)continue;
   const y=fpv?928-bajoSacos()*326-tuck()*150:862;
   ilustrar(2,360,296,176,px,y,340,192);
  }
  for(const k of trazos){
   const a=Math.max(0,k.t-.4);
   line(lerp(k.x,k.u,a),lerp(k.y,k.v,a),lerp(k.x,k.u,k.t),lerp(k.y,k.v,k.t),'#bdf1ff',2);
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
  if(!mortero||Math.abs(x-mortero.gx)>=165)return;
  if(escombros.includes(tramo(x)))return protegido()&&!asomado()?'MORTERO · A RESGUARDO':'MORTERO · CUBRITE';
  return 'MORTERO · '+boton('rodar')+' · RODÁ';
 }
 Misiones.registrar('plaza',{nivel,oleada,paso,objetivo,progreso,blancos,guardar,restaurar,cierre,fondo,objetos,onda,frente,aviso,
  perdida:()=>!vivos()?'Cayeron los tres puestos de las escalinatas.':null,
  cumplida:()=>vivos()>0&&!mortero&&!misiles.length&&!asaltantes.some(a=>a.st!=='cae')&&(round===1||round===2&&abatidos===4||round===3&&brecha===2)
 });
 return {get asaltantes(){return asaltantes},get misiles(){return misiles},get defensores(){return defensores}};
})();
