'use strict';
// Puntos en la hoja de 500 × 750, antes de reflejarla en el sentido de marcha.
const Columna=(()=>{
 const tipos=[
  {y:6,piso:225,ruedas:[88,324,409],eje:187,motor:[81,115],faro:[36,141],boca:[175,75],escala:58},
  {y:236,piso:446,ruedas:[108,196,317,403],eje:407,motor:[148,348],faro:[39,344],torre:[319,281],boca:[150,282],escala:55},
  {y:463,piso:739,ruedas:[104,314,423],eje:690,motor:[126,612],faro:[33,647],torre:[310,516],boca:[82,519],troneras:[[232,612],[292,612],[352,612]],escala:51}
 ];
 let mascara;
 // Jefe de carro: aguanta un tramo de vida por asomada. Al perderlo se mete herido, así que no cae de una sola vez.
 const mando=tipo=>{const hp=[0,16,27][tipo];return {st:'dentro',sale:0,t:0,hp,max:hp,tramo:hp/(tipo+1),flash:0}};
 function crear(tipo,d){
  const k=tipos[tipo],motor=[25,44,68][tipo],torre=[0,28,39][tipo];
  return {tipo,d,k,X:-d*18,Z:16.25,giro:0,angulo:d*1.4,motor,torre,vidaMotor:motor,vidaTorre:torre,
   pinchada:-1,neumaticos:k.ruedas.map(()=>tipo===2?8:5),cabina:tipo===0?5:0,
   descargo:false,rafaga:0,recarga:1.5*dif().reaccion,flash:0,fin:0,objetivo:x,
   cab:0,cabV:0,alt:0,altV:0,golpe:0,marcas:[],velocidad:0,destino:null,
   jefe:tipo?mando(tipo):null};
 }
 function posicion(v){
  const p=proj(v.X,0,v.Z);
  return {...p,q:p.s/v.k.escala};
 }
 function centro(v,[u,y]){
  const p=posicion(v);
  return {x:p.x-v.d*(u-250)*p.q,y:p.y+(y-v.k.piso)*p.q};
 }
 // Dieciséis vistas exactas de la torreta, cada 6° (guía 3D pintada con Nano Banana). El pivote y la boca
 // salen del modelo, así que el giro es continuo: entre dos vistas se funde la siguiente.
 const PASO=Math.PI/30,ANCHO=[0,1.18,1.42],LARGO=2.98;
 function pose(v){
  const m=posicion(v),s=m.s*ANCHO[v.tipo],a=clamp(Math.abs(v.angulo),0,Math.PI/2),d=v.angulo<0?-1:1;
  const u=v.d*(v.k.torre[0]-250)*m.q,w=(v.k.torre[1]+27-v.k.piso)*m.q;
  // La torreta acompaña el cabeceo del casco.
  const co=Math.cos(v.cab),si=Math.sin(v.cab),golpe=window.reducedMotion?0:v.flash*1.7*s;
  const x=m.x-u*co-w*si-d*golpe*Math.sin(a),y=m.y+w*co-u*si+v.alt*m.s;
  const paso=a/PASO,i=Math.min(15,Math.floor(paso));
  return {x,y,s,a,d,i,f:paso-i,ang:v.cab,
   bx:x+d*s*LARGO*Math.sin(a),by:y-s*(.44-.15*Math.cos(a))+d*s*LARGO*Math.sin(a)*Math.sin(v.cab)};
 }
 // Mientras persigue a Sosa mira hacia adelante. Si no, le apunta a Cabral.
 const rumbo=v=>v.caza?v.d*1.5:Math.atan2(nearX(v.objetivo)-v.X+v.d*(v.k.torre[0]-250)/v.k.escala,v.Z-NEARZ);
 const alineada=v=>Math.abs(rumbo(v)-v.angulo)<.035;
 function apuntar(v,dt){
  const a=rumbo(v);
  v.angulo+=clamp(a-v.angulo,-dt*2.1,dt*2.1);
 }
 function arma(v,dt=0){
  const k=v.k;
  if(!k.torre){const [u,w]=k.boca;return {X:v.X-v.d*(u-250)/k.escala,Y:(k.piso-w)/k.escala,Z:v.Z}}
  if(dt)apuntar(v,dt);
  const t=pose(v),Z=v.Z-2.2*Math.cos(v.angulo);
  return {X:worldX(t.bx,Z),Y:worldY(t.by,Z),Z};
 }
 function giro(i,f,x,y,s,d,ang){
  cuadroHoja('giro',i,x,y,s,d,ang*d);
  f=smooth((f-.3)/.4); // la mezcla dura poco: en reposo se ve una sola vista nítida
  if(f>.04&&i<15){c.save();c.globalAlpha*=f;cuadroHoja('giro',i+1,x,y,s,d,ang*d);c.restore()}
 }
 function torre(v){
  if(!v.torre)return;
  const t=pose(v),s=t.s;
  giro(t.i,t.f,t.x,t.y,s,t.d,t.ang);
  jefe(v,t);
  add(()=>{
   // Sin láser: avisa la lente de la torreta, que se enciende y late cada vez más rápido.
   if(v.recarga<1.2){
    const u=1-Math.max(0,v.recarga)/1.2,late=window.reducedMotion?1:.7+.3*Math.sin(u*u*46);
    const lx=t.x+t.d*s*(.42*Math.cos(t.a)+.28*Math.sin(t.a)),ly=t.y-s*.95;
    spr(GLOW.rojo,lx,ly,s*(.4+.75*u)*late,s*(.4+.6*u)*late,.95);
   }
   if(v.flash>0){spr(pick(FLASH),t.bx,t.by,s*1.7,s*1.7,1,rand(0,TAU));spr(GLOW.oro,t.bx,t.by,s*3.4,s*2.4,.8)}
  });
 }
 // Escotilla del jefe de carro, sobre el techo de la torreta.
 function escotilla(v,t=pose(v)){
  const X=-.3,Z=-.28,co=Math.cos(t.a),si=Math.sin(t.a);
  return {x:t.x+t.d*t.s*(X*co+Z*si),y:t.y-t.s*.87,s:t.s};
 }
 function jefe(v,t){
  const j=v.jefe;if(!j||j.sale<=.02)return;
  const e=escotilla(v,t),q=e.s*.78/248,u=smooth(j.sale);
  c.save();c.translate(e.x,e.y);c.scale(1,u);
  cuadroHoja('escotilla',j.st==='muerto'?2:v.recarga<1&&j.sale>.8?1:0,0,j.st==='muerto'?0:Math.sin(time*3)*.8,q);c.restore();
  if(j.st==='fuera'&&j.sale>.7){
   const y=e.y-e.s*.95;
   c.fillStyle='#ffca38';c.strokeStyle='#140d0b';c.lineWidth=2;c.beginPath();c.moveTo(e.x-8,y-8);c.lineTo(e.x+8,y-8);c.lineTo(e.x,y);c.closePath();c.fill();c.stroke();
   if(j.hp<j.max){ // un segmento por cada vez que todavía se va a meter
    const w=52,n=Math.round(j.max/j.tramo);
    c.fillStyle='#000c';c.fillRect(e.x-w/2-1,y-20,w+2,7);c.fillStyle='#ff5447';c.fillRect(e.x-w/2,y-19,w*j.hp/j.max,5);
    c.fillStyle='#000';for(let i=1;i<n;i++)c.fillRect(e.x-w/2+w*i/n-1,y-20,2,7);
   }
  }
 }
 function zona(v,x,y){
  const p=posicion(v),k=v.k,u=250-v.d*(x-p.x)/p.q,w=k.piso+(y-p.y)/p.q;
  if(v.jefe?.st==='fuera'&&v.jefe.sale>.6){
   const e=escotilla(v),dx=x-e.x,dy=e.y-y;
   if(Math.abs(dx)<e.s*.34&&dy>-4&&dy<e.s*.8)return {parte:'jefe',cabeza:dy>e.s*.42};
  }
  if(k.torre&&w<k.torre[1]+24){
   if(!v.torre)return null;
   const t=pose(v),dx=x-t.x,dy=t.y-y,L=Math.hypot(t.bx-t.x,t.by-t.y+t.s*.44)||1;
   const tubo=seg(x,y,t.x,t.y-t.s*.44,t.bx,t.by)<t.s*.16&&L>t.s*.6;
   return Math.abs(dx)<t.s*1.02&&dy<t.s*1.05||tubo?{parte:'torre'}:null;
  }
  if(u<0||u>=500||w<k.y||w>k.piso)return null;
  if(!mascara){
   const hoja=mk(500,750,g=>g.drawImage(IMG.columna,0,0,500,750));
   mascara=hoja.getContext('2d').getImageData(0,0,500,750).data;
  }
  if(mascara[((w|0)*500+(u|0))*4+3]<64)return null;
  const rueda=k.ruedas.findIndex(a=>Math.hypot(u-a,w-k.eje)<k.piso-k.eje+5);
  if(rueda>=0)return {parte:'rueda',rueda};
  if(!v.tipo&&Math.abs(u-175)<28&&Math.abs(w-75)<23)return {parte:'cabina'};
  if(Math.abs(u-k.motor[0])<60&&Math.abs(w-k.motor[1])<37)return {parte:'motor'};
  return {parte:'chapa'};
 }
 function dibujar(v){
  const {x,y,q,s:m}=posicion(v),k=v.k,h=k.piso-k.y,quieto=window.reducedMotion;
  const techo=k.torre?k.torre[1]+24:k.y;
  const carro=()=>c.drawImage(IMG.columna,0,techo*2,1000,(k.piso-techo)*2,0,techo,500,k.piso-techo);
  c.save();c.translate(x,y);c.scale(-v.d*q,q);
  spr(GLOW.negro,0,0,590,84,.95);
  c.save();c.translate(-250,k.piso*.45);c.scale(1,-.45);c.globalAlpha=.14;carro();c.restore();
  // El casco cabecea sobre la suspensión. Las ruedas quedan en el piso y se dibujan después.
  c.save();c.translate(0,v.alt*m/q);c.rotate(-v.d*v.cab);c.translate(-250,-k.piso);carro();
  c.globalCompositeOperation='source-atop';c.globalCompositeOperation='source-over';
  for(const p of v.marcas){
   c.fillStyle='#07080c';c.beginPath();c.arc(p.u,p.w,p.r,0,TAU);c.fill();
   c.strokeStyle='#b9a58f88';c.lineWidth=.9;c.beginPath();c.arc(p.u,p.w,p.r+.8,2.6,5.6);c.stroke();
  }
  const [mx,my]=k.motor,dano=1-v.motor/v.vidaMotor;
  if(dano>.35){spr(GLOW.negro,mx,my,130*dano+30,90*dano+20,.85)}
  if(v.cabina===0&&!v.tipo){spr(GLOW.negro,...k.boca,56,40,.95)}
  add(()=>{
   if(v.motor){
    spr(GLOW.oro,...k.faro,87,62,.94);
    spr(GLOW.calor,k.faro[0]-65,k.faro[1]+12,245,87,.38);
    spr(GLOW.calor,mx,my,111,64,quieto?.62:.68+.17*Math.sin(time*5));
   }
   if(dano>.6)for(let i=0;i<3;i++){
    const alto=(60+70*dano)*(quieto?1:1+.22*Math.sin(time*14+i*2));
    spr(PUFF.fire[i],mx-26+i*26,my-alto*.35,alto*.8,alto,.85);spr(GLOW.calor,mx,my-20,190,150,.35);
   }
   if(v.cabina){
    spr(GLOW.rojo,...k.boca,v.recarga<1?68:32,35,.7);
    if(v.flash>0)spr(GLOW.oro,...k.boca,86,63,.95);
   }
   if(v.golpe>0){c.globalAlpha=v.golpe*2.2;carro();c.globalAlpha=1}
  });
  for(const [p,hp,max] of [[k.motor,v.motor,v.vidaMotor],[k.torre&&[k.torre[0],k.torre[1]-52],v.torre,v.vidaTorre]]){
   if(!p||!hp||hp>=max)continue;
   const [u,w]=p;c.fillStyle='#120c0c';c.fillRect(u-34,w-36,68,8);c.fillStyle='#ffd260';c.fillRect(u-32,w-34,64*hp/max,4);
  }
  if(k.torre&&!v.torre)spr(GLOW.negro,k.torre[0],techo+2,120,34,.95);
  c.restore();
  c.translate(-250,-k.piso);
  for(const [i,u] of k.ruedas.entries()){
   const r=k.piso-k.eje-5,chata=i===v.pinchada;
   c.save();c.translate(u,k.piso-4);if(chata)c.scale(1.07,.84);c.translate(0,-(k.piso-4-k.eje));
   c.beginPath();c.arc(0,0,r+2,0,TAU);c.clip();c.rotate(-v.giro);c.translate(-u,-k.eje);
   c.drawImage(IMG.columna,(u-r-4)*2,(k.eje-r-4)*2,(r+4)*4,(r+4)*4,u-r-4,k.eje-r-4,(r+4)*2,(r+4)*2);c.restore();
   if(chata){spr(GLOW.negro,u,k.piso-6,r*2.6,r*.9,.9);add(()=>spr(GLOW.calor,u,k.piso-5,r*2.2,r*.8,Math.min(.9,.15+Math.abs(v.velocidad||0)*.3)))}
  }
  // Troneras del Yunque sin torreta: se encienden antes de tirar.
  if(k.troneras&&!v.torre&&v.motor)add(()=>{
   for(const [i,[u,w]] of k.troneras.entries()){
    const aviso=v.recarga<.8?1-v.recarga/.8:0;
    spr(GLOW.rojo,u,w,34+46*aviso,26+30*aviso,.5+.45*aviso);
    if(v.flash>0&&v.tronera===i)spr(GLOW.oro,u,w,120,90,1);
   }
  });
  c.restore();
  if(k.torre)torre(v);
  // Punto débil: se marca cuando es lo único que queda o cuando venís pegándole a la chapa.
  if(v.motor&&!v.abandono&&(v.senala>0||v.tipo===2&&!v.torre)){
   const p=centro(v,k.motor),y=p.y-m*.95-(quieto?0:Math.abs(Math.sin(time*5))*7);
   c.fillStyle='#ffca38';c.strokeStyle='#140d0b';c.lineWidth=2.5;c.beginPath();c.moveTo(p.x-13,y-13);c.lineTo(p.x+13,y-13);c.lineTo(p.x,y+3);c.closePath();c.fill();c.stroke();
  }
 }
 // Resortes de la suspensión: frenadas, retroceso del cañón, impactos y goma en llanta.
 function mecer(v,dt){
  const e=v.pinchada>=0?v.d*Math.sign(v.k.ruedas[v.pinchada]-230)*-.022:0;
  const acel=clamp(((v.velocidad||0)-(v.velAntes||0))/Math.max(dt,.001),-14,14);v.velAntes=v.velocidad||0;
  v.cabV+=(-(v.cab-e)*95-v.cabV*7-v.d*acel*.055)*dt;v.cab=clamp(v.cab+v.cabV*dt,-.09,.09);
  v.altV+=(-(v.alt-(v.pinchada>=0?.05:0))*150-v.altV*9)*dt;v.alt=clamp(v.alt+v.altV*dt,-.14,.14);
  if(window.reducedMotion)v.cab=v.alt=0;
  v.golpe=Math.max(0,v.golpe-dt*4);
 }
 function marcar(v,x,y){
  const p=posicion(v),u=250-v.d*(x-p.x)/p.q,w=v.k.piso+(y-p.y)/p.q;
  if(v.marcas.length>34)v.marcas.shift();
  v.marcas.push({u,w,r:rand(1.8,3.4)});
 }
 // La torreta arrancada vuela, rebota y queda humeando en la calle.
 function dibujarTapa(t){
  const p=proj(t.X,t.Y,t.Z),g=proj(t.X,0,t.Z);
  spr(GLOW.negro,g.x,g.y,p.s*2.6,p.s*.5,.8);
  c.save();c.translate(p.x,p.y);c.rotate(t.rot);cuadroHoja('giro',t.i,0,p.s*t.m*.35,p.s*t.m,t.d);
  const a=t.i*PASO,m=p.s*t.m;spr(GLOW.negro,t.d*m*(.42*Math.cos(a)+.28*Math.sin(a)),m*.35-m*.95,m*.42,m*.42,1); // lente apagada
  c.globalAlpha=.5;spr(GLOW.negro,0,0,p.s*t.m*2.2,p.s*t.m*1.4,.75);c.restore();
  if(t.edad<9)add(()=>spr(GLOW.calor,p.x,p.y-p.s*.2,p.s*2.2,p.s*1.6,.7*(1-t.edad/9)));
 }
 function soltarTapa(v){
  const t=pose(v);
  return {X:worldX(t.x,v.Z),Y:worldY(t.y,v.Z),Z:v.Z-.3,vx:rand(1.2,2.4)*pick([-1,1]),vy:rand(6.5,8),rot:0,vr:rand(2.5,4.5)*pick([-1,1]),i:t.i,d:t.d,m:ANCHO[v.tipo],edad:0,bajo:false};
 }
 function pasoTapa(t,dt){
  t.edad+=dt;if(t.bajo)return;
  t.vy-=13*dt;t.X+=t.vx*dt;t.Y+=t.vy*dt;t.rot+=t.vr*dt;
  if(Math.random()<dt*30)puff('smoke',t.X,t.Y,t.Z,{r:.25,gr:.7,life:.9,a:.55});
  if(t.Y<=.35&&t.vy<0){
   t.Y=.35;SFX.impact('metal',panOf(t.X));shake=Math.max(shake,.22);
   for(let i=0;i<12;i++)spark(t.X,.2,t.Z-.2,4,'#ffc27a',.5);
   if(Math.abs(t.vy)<4){t.bajo=true;t.rot=Math.sign(t.vr)*.32}else{t.vy*=-.32;t.vr*=.4;t.vx*=.5}
  }
 }
 // Las bajas quedan en la calzada. El fogonazo tapa el cambio de carrocería.
 const cortes=[[36,233],[299,469],[506,729]];
 function restos(v){
  // Si la torreta salió volando, los restos van sin ella.
  const [u0,b]=cortes[v.tipo],u=u0+(v.tipo?(v.tipo===1?53:42):0),h=b-u,{x,y,q}=posicion(v);
  if(x<-340||x>1940)return;
  c.save();c.translate(x,y);c.scale(-v.d*q,q);
  spr(GLOW.negro,0,0,560,78,.9);
  const carro=()=>c.drawImage(IMG.chatarra,0,u*2,1000,h*2,-250,-h,500,h);
  c.save();c.scale(1,-.4);c.globalAlpha=.15;carro();c.restore();
  carro();
  const arde=clamp(1-v.edad/12,.12,1);
  add(()=>{
   // Llamas altas recién destruido, que bajan hasta quedar en brasas.
   const furia=1+1.5*Math.exp(-v.edad/3.5);
   for(const [i,pos] of [-159,-84,108,10,-205].entries()){
    if(i>2&&v.edad>9)continue;
    const alto=(95-i*13)*furia*(window.reducedMotion?1:1+.18*Math.sin(time*13+i*1.7));
    spr(GLOW.calor,pos,-h*.45,160,alto*1.8,arde*.65);
    spr(PUFF.fire[i%4],pos,-h*.3-alto*.28,alto*.85,alto,arde*.85);
   }
  });
  c.restore();
 }
 let trozos=[];
 function pasoTrozos(dt){
  for(const p of trozos){ // chapas encendidas que dejan estela
   p.vy-=11*dt;p.X+=p.vx*dt;p.Y+=p.vy*dt;p.Z+=p.vz*dt;p.t+=dt;
   if((p.estela-=dt)<=0){p.estela=.045;puff('fire',p.X,p.Y,p.Z,{r:.16,gr:.25,life:.35,a:.75});puff('smoke',p.X,p.Y,p.Z,{r:.16,gr:.7,life:1.1,a:.5})}
   if(p.Y<.1&&p.vy<0){p.fin=true;for(let i=0;i<5;i++)spark(p.X,.1,p.Z,3,'#ffb35a',.5)}
  }
  trozos=trozos.filter(p=>!p.fin);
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
 return {crear,explotar,pasoTrozos,alineada,mecer,marcar,escotilla,soltarTapa,pasoTapa,dibujarTapa,centro,zona,dibujar,restos,arma};
})();
