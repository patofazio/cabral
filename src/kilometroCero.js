'use strict';
// La 9 de Julio. Los tiradores comparten la proyección de la fachada.
// Sus tiros cruzan la calle como los demás y la infantería conserva su IA.
OLEADAS_MISION.obelisco=['Cruzar la avenida','Cacería de francotiradores','Los ojos de la Legión'];
const KilometroCero=(()=>{
 const profundidad=()=>F*sc.camH/(sc.base-sc.hor);
 const VIDA=56; // tres fases, cada una con su táctica
 let caida=null; // el Vigía que cae de la ventana
 let puestos,base,equipo,total,bajas,demora,ultimo,turno,avisar,elite,limpias;
 function nivel(){
  Ventanas.usar();Ventanas.reiniciar();
  puestos=Ventanas.sitios.map((_,i)=>({i,estado:'vacio',u:0,roto:false}));
  base={kills:stat.kills,shots:stat.shots,hits:stat.hits};limpias=0;equipo=[];caida=null;
 }
 function oleada(n){
  elite=n===3;total=[0,2,8,1][n];bajas=turno=0;demora=n===1?2.4:.85;ultimo=-1;avisar=0;
  for(const p of puestos){p.estado='vacio';p.u=0;p.elite=false}
  equipo=[];caida=null;
  // La amenaza de precisión ahora viene de los pisos altos. Espaciar las patrullas.
  queue=queue.map(k=>k==='tirador'?'soldado':k).slice(0,[0,7,9,6][n]);
  baseOleada.total=queue.length;
  if(n===1)Misiones.hablar('Sosa espera con el convoy. Abrile paso por la 9 de Julio, Cabral.','RÍOS');
  if(n===2)Misiones.hablar('Ocho tiradores. Si perdés uno de vista, buscá el reflejo en otro piso.','ACOSTA');
  if(elite){
   guardarEncuentro();
   Misiones.hablar('El Vigía tira a los sacos. Después del disparo queda expuesto.','ACOSTA');
   Misiones.hablar('Cuidado con los señuelos. Solo el verdadero lleva láser.','RÍOS');
  }
 }
 const visible=p=>p.estado==='apuntar'||p.estado==='expuesto';
 function fase(p,estado,duracion){p.estado=estado;p.u=0;p.duracion=duracion}
 function elegir(anterior){
  const libres=puestos.filter(p=>{
   const q=Ventanas.pos(p.i);
   return p.estado==='vacio'&&p.i!==anterior&&q.x>70&&q.x<1530;
  });
  const nuevos=libres.filter(p=>!p.roto);
  return pick(nuevos.length?nuevos:libres);
 }
 function abrir(tirador){
  const p=elegir(tirador.anterior);
  if(!p)return;
  tirador.p=p;tirador.anterior=ultimo=p.i;
  Object.assign(p,{elite,hp:tirador.hp,max:tirador.max,objetivo:x});
  fase(p,'abrir',.5);
  if(elite){
   tirador.tiros=tirador.fase===2?2:1;
   for(let i=0;i<tirador.fase;i++){
    const falso=elegir(p.i);
    if(falso){falso.elite=false;fase(falso,'senuelo',2.2)}
   }
   if(!vistos.has('vigia'))presentarMision('vigia',{vale:()=>equipo[0]?.p===p,punto:()=>({...Ventanas.pos(p.i),z:4.2}),
    paso(dt,t,en){
     if(p.estado==='abrir'){if((p.u=Math.min(1,p.u+dt/.8))>=1)fase(p,'apuntar',3)}
     else{p.objetivo=x;p.u=Math.min(.72,p.u+dt*.42)}
     if(en(1.3))SFX.lock(0);
    },fin(){fase(p,'apuntar',2.6*dif().reaccion)}});
  }
  if(avisar<=0&&round!==3){
   const lado=Ventanas.pos(p.i).x<800?'izquierda':'derecha';
   Misiones.hablar('Ventana a la '+lado+', '+(Ventanas.pos(p.i).y<315?'piso alto.':'piso bajo.'),'ACOSTA',true);
   avisar=6;
  }
 }
 function tirar(p){
  const Z=profundidad(),q=Ventanas.pos(p.i),X=worldX(q.x,Z),Y=worldY(q.y,Z);
  shots.push({X,Y,Z,target:p.objetivo,t:0,speed:3.8,dmg:elite?25:15,sn:true,perforante:elite,gy:0});
  SFX.sniper(panOf(X));const t=equipo.find(t=>t.p===p);
  fase(p,'expuesto',!elite?.85:t.fase===2&&t.tiros>1?.4:t.fase===3?t.salto?1.9:.35:1.55);
  if(elite&&t.fase===3)t.salto=!t.salto;
 }
 function mover(t,dt){
  if(!t.p){if((t.espera-=dt)<=0)abrir(t);return}
  const p=t.p,antes=p.u;
  const px=Ventanas.pos(p.i).x;
  if((px<30||px>1570)&&p.estado!=='ocultar')fase(p,'ocultar',.25);
  p.u=Math.min(1,p.u+dt/p.duracion);
  if(p.estado==='apuntar'){
   if(p.u<.8)p.objetivo=x;
   if(antes<.8&&p.u>=.8)SFX.lock(p.i<4?-.6:.6);
  }
  if(p.u<1)return;
  switch(p.estado){
   case 'abrir':fase(p,'apuntar',(elite?[2.3,2,1.35][t.fase-1]:round===1?3.5:2.8)*dif().reaccion);break;
   case 'apuntar':tirar(p);break;
   case 'expuesto':
    // Segunda fase: dos tiros seguidos desde la misma ventana. Tercera: cambia de ventana y vuelve a tirar.
    if(elite&&--t.tiros>0){fase(p,'apuntar',.95*dif().reaccion);break}
    fase(p,'ocultar',.28);break;
   case 'ocultar':p.estado='vacio';t.p=null;t.espera=elite&&t.fase===3&&t.salto?.12:.75;break;
  }
 }
 function paso(dt){
  if(caida)caer(dt);
  if(transition||muerte||intro>1.2||bajas===total)return;
  avisar-=dt;demora-=dt;
  for(const p of puestos)if(p.estado==='senuelo'&&(p.u+=dt/p.duracion)>=1)p.estado='vacio';
  if(turno<total&&equipo.length<(round===2?2:1)&&demora<=0){
   const hp=elite?VIDA:4;equipo.push({hp,max:hp,fase:1,tiros:1,salto:false,p:null,anterior:ultimo,espera:0});
   turno++;demora=round===2?2.7:3;
  }
  for(const t of equipo)mover(t,dt);
 }
 function caer(dt){
  const q=caida,piso=sc.base+8;q.t+=dt;q.vy+=900*dt;q.y+=q.vy*dt;q.rot+=q.vr*dt;
  if(q.y<piso)return;
  const Z=profundidad(),X=worldX(q.x+viewX,Z);splash(X,Z,14);SFX.step(panOf(X),true);
  for(let i=0;i<6;i++)puff('dust',X+rand(-.6,.6),.2,Z-.2,{vx:rand(-1,1),vy:.4,r:.4,gr:1.2,life:1,a:.45});
  caida=null;
 }
 function dibujarCaida(){
  if(!caida)return;
  const im=Ventanas.silueta('vigia'),w=36,h=w*im.height/im.width;
  c.save();c.translate(caida.x+viewX,caida.y+viewY);c.rotate(caida.rot);c.drawImage(im,-w/2,-h/2,w,h);c.restore();
 }
 function impacto(t,px,py){
  const p=t.p;if(!p||!visible(p))return false;
  const Z=profundidad(),{x:hx,y:hy,r}=Ventanas.pos(p.i),dx=px-hx,dy=py-hy;
  const cabeza=Math.hypot(dx,dy)<=r;
  if(!cabeza&&(Math.abs(dx)>1.48*r||dy<-.9*r||dy>2.15*r))return false;
  if(!p.roto){p.roto=true;Ventanas.romper(p.i);SFX.vidrio(p.i<4?-.5:.5,.8)}
  stat.hits++;hit=.14;marca=cabeza?'cabeza':'impacto';
  const fuerza=weapon().power*(1+.2*pk.perfora)*(furyT>0?2:1);
  t.hp=Math.max(0,t.hp-fuerza*(cabeza?2:1));p.hp=t.hp;
  if(t.hp>0){
   cabeza?SFX.head():SFX.hit();
   // Al perder cada tercio se repliega, cambia de táctica y pide gente.
   const f=!elite||t.hp>t.max*.66?1:t.hp>t.max*.33?2:3;
   if(f>t.fase){
    t.fase=f;t.salto=false;fase(p,'ocultar',.25);
    Jefes.fase(f===2?'…me encontró. Más señuelos en las ventanas y dos tiros por turno…':'…no puede seguirme si no paro. ¡Cúbranme!…');
    const gente=f===2?['soldado','soldado']:['soldado','granadero'];queue.push(...gente);baseOleada.total+=gente.length;
   }
   return true;
  }
  bajas++;equipo=equipo.filter(q=>q!==t);p.estado='vacio';
  if(cabeza)limpias++;
  // Patrullas finitas, ligadas al avance de la cacería.
  if(round===2&&[2,4,6].includes(bajas))queue.push('soldado',bajas===4?'granadero':'soldado');
  if(elite)caida={x:hx-viewX,y:hy-viewY,vy:-60,rot:0,vr:hx<800?-1.7:1.7,t:0};
  if(!elite)Misiones.hito(round===1?(bajas===total?'ESQUINA TOMADA':'UN TIRADOR MENOS'):'TIRADORES '+bajas+' DE '+total);
  kill({kind:elite?'vigia':'tirador',ficha:elite&&'vigia',h:worldY(hy,Z)-.4,k:elite?{big:true,score:1400}:KIND.tirador,altura:true,
   X:worldX(hx,Z),Z,pose:{hx,hy,hr:r}},cabeza);
  if(elite){
   for(const q of puestos)q.estado='vacio';
   Misiones.hablar('¡Cayó el Vigía! El convoy ya está cruzando.','SOSA',true,true);
  }else if(bajas===total)Misiones.hablar(round===1?'Tenemos la esquina. Cubrinos el cruce.':'Los techos están limpios. Queda el jefe.','SOSA',true,true);
  return true;
 }
 function objetivo(quedan){
  if(bajas===total)return quedan?'DESPEJÁ LA AVENIDA · '+quedan:'AVENIDA LIBRE';
  if(round===1)return 'CRUZÁ LA AVENIDA · '+(baseOleada.total-quedan+bajas)+'/'+(baseOleada.total+total);
  if(round===2)return (Misiones.solos?'BUSCÁ EN LAS VENTANAS · TIRADORES ':'TIRADORES ABATIDOS · ')+bajas+'/'+total;
  return equipo[0]?.p?.estado==='expuesto'?'¡AHORA! ESTÁ EXPUESTO':'BUSCÁ EL LÁSER DEL VIGÍA';
 }
 function progreso(){
  if(round===1)return 1-(queue.length+foes.filter(f=>!f.dead).length+total-bajas)/(baseOleada.total+total);
  return elite&&bajas===0?null:bajas/total;
 }
 function cierre(n){
  if(n!==3)return;
  const tiros=stat.shots-base.shots;
  const bono=Math.round((1200+limpias*150)*dif().puntos);
  points+=bono;
  const filas=[['BAJAS',stat.kills-base.kills],['TIROS LETALES A LA CABEZA EN ALTURA',limpias],
   ['PRECISIÓN',Math.min(100,Math.round(100*(stat.hits-base.hits)/Math.max(1,tiros)))+' %'],
   ['MEJOR RACHA',Rachas.mejor],['BONIFICACIÓN','+'+bono]];
  SFX.cruceLibre();
  Misiones.cine({T:5.8,dibujar:t=>vineta(t,filas),fin(){pasarDeOleada()}});
 }
 // Viñeta jugable sin recursos externos. Se ilumina la avenida y cruza el convoy.
 let trama;
 function vineta(t,filas){
  Misiones.placa(t,filas,'KILÓMETRO CERO','CAPÍTULO II  /  9 DE JULIO','AVENIDA LIBRE',
   ['«Ya cruzamos, Cabral. Seguí por Avenida de Mayo.','Hay blindados de la Legión en camino.»  — Sosa'],cruce);
 }
 function cruce(t,quieto){
  const s=quieto?1:smooth(t/2);
  c.drawImage(IMG.obelisco_cielo,-198,0,1166,656);
  c.drawImage(IMG.obelisco,-198,0,1166,656);
  add(()=>{
   spr(GLOW.oro,385,223,180,490,.52*s);
   spr(GLOW.oro,385,72,90,88,s);
   for(const lado of [-1,1])spr(GLOW.calor,385+lado*202,296,330,290,s*.36);
  });
  const dx=quieto?0:65*Math.min(t,5)-160;
  for(const [tipo,cx,y,w] of [['hidrante',646,400,264],['blindado',280,469,425]]){
   const k=CAMION[tipo],h=w*(k.y1-k.y0)/1254;
   spr(GLOW.negro,cx-dx,y-7,w*1.25,h*.35,.94);
   c.drawImage(IMG.camiones,0,k.y0*ESC,752,(k.y1-k.y0)*ESC,cx-dx-w/2,y-h,w,h);
   add(()=>spr(GLOW.oro,cx-dx-w*.42,y-h*.4,100,63,.7));
  }
  trama??=mk(6,6,g=>{g.fillStyle='#07132366';g.fillRect(1,1,2,2)});
  c.fillStyle=c.createPattern(trama,'repeat');c.fillRect(0,0,770,600);
 }
 function guardar(){return {id:'obelisco',rotas:puestos.map(p=>p.roto),limpias,base:{...base}}}
 function restaurar(d){
  puestos.forEach(p=>p.roto=d.rotas[p.i]===true);
  limpias=Number.isInteger(d.limpias)?clamp(d.limpias,0,10):0;
  for(const k in base)if(Number.isSafeInteger(d.base?.[k]))base[k]=clamp(d.base[k],0,stat[k]);
 }
 Misiones.registrar('obelisco',{
  marcas:()=>!elite&&bajas<total?{nombre:'TIRADOR',frase:'En la calle no queda nadie. Faltan los tiradores: buscalos en las ventanas.',
   lista:equipo.filter(t=>t.p&&visible(t.p)).map(t=>({...Ventanas.pos(t.p.i),vida:t.hp/t.max}))}:null,
  nivel,oleada,paso,objetivo,progreso,cierre,guardar,restaurar,
  cumplida:()=>bajas===total,
  jefe:()=>elite&&bajas===0&&equipo[0]&&equipo[0].max===VIDA?{clave:'vigia',vida:equipo[0].hp/VIDA,cortes:[.66,.33],abierto:equipo[0].p?.estado==='expuesto'}:null,
  fondo(){Ventanas.dibujar(puestos);dibujarCaida()},
  blancos:()=>equipo.filter(t=>t.p&&visible(t.p)).map(t=>({Z:profundidad(),centro:Ventanas.pos(t.p.i),blanco:(x,y)=>impacto(t,x,y)}))
 });
 return {get puestos(){return puestos},get bajas(){return bajas}};
})();
