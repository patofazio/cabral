'use strict';
/* Camiones propios en los niveles de calle.
   hidrante: entra por detrás de los enemigos, frena y saca a dos, como mucho, de sus coberturas a chorro de agua.
   blindado: cruza la calle sin frenar y se lleva puesto al que encuentre.
   Los puntos del dibujo están en píxeles del original de 1254 px (arte/convoy.webp), que mira a la izquierda. */
const CALLE=16.2,ESC=752/1254,PXC=133; // profundidad del carril · escala del atlas · px por metro
const CAMION={
 hidrante:{y0:0,y1:660,cx:622,piso:628,vel:9,boca:[200,35],
  ruedas:[[530,532,60,75],[1060,517,42,64]],focos:[[282,442],[64,440]],balizas:[[262,134],[320,122]]},
 blindado:{y0:700,y1:1254,cx:628,piso:1215,vel:10.5,
  ruedas:[[520,1113,58,82],[735,1093,54,77],[945,1073,49,73],[1117,1055,44,67]],focos:[[262,957],[40,948]],balizas:[]}
};
let camion=null,pedido=null;
const hayCalle=()=>!inside()&&!heavy();
function pedirCamion(){ // al empezar cada oleada
 pedido=null;if(!hayCalle()||Misiones.id==='avenida'||Misiones.id==='plaza'||Misiones.id==='mayo')return;
 if(round===2)pedido={tipo:'hidrante',en:rand(3,6)};
 else if(round===3||wave>=4)pedido={tipo:'blindado',en:rand(5,9)};
}
function entrarCamion(tipo,d=pick([-1,1])){
 const k=CAMION[tipo];
 camion={tipo,k,d,X:-d*21,v:k.vel,fase:'entra',t:0,giro:0,blanco:null,ax:d*3,az:10,cambio:0,golpe:0,mojados:new Set()};
 SFX.radio();SFX.motor(-d,tipo==='hidrante'?9:5);
}
const camionTapa=f=>camion&&f.Z>CALLE&&f.Z<CALLE+1.5&&Math.abs(f.X-camion.X)<5.2; // los que vienen de atrás esperan a que pase
const bocaAgua=()=>({X:camion.X+camion.d*(camion.k.cx-200)/PXC,Y:(camion.k.piso-35)/PXC,Z:CALLE-.6});
function tickCamion(dt){
 if(!camion){if(pedido&&!transition&&intro<=0&&foes.some(f=>!f.dead)&&(pedido.en-=dt)<=0){entrarCamion(pedido.tipo);pedido=null}return}
 const m=camion,k=m.k;m.t+=dt;
 if(m.tipo==='hidrante'&&m.fase==='entra'){
  const falta=(-m.d*4.2-m.X)*m.d;m.v=Math.min(k.vel,Math.sqrt(Math.max(0,falta)*11)+.15);
  if(falta<=.06){m.fase='riega';m.t=0;m.v=0;SFX.agua(4.6)}
 }else if(m.fase==='riega'){
  regar(m,dt);if(m.t>4.6||(m.t>1.2&&!foes.some(f=>!f.dead))){m.fase='sale';m.t=0}
 }else if(m.fase==='sale')m.v=Math.min(k.vel,m.v+7*dt);
 m.X+=m.d*m.v*dt;m.giro+=m.v*dt/.62;
 if(m.v>1.5){
  if(Math.random()<dt*26)splash(m.X+m.d*rand(-4,4),CALLE-.5,5);
  for(const f of foes)if(!f.dead&&!f.atropello&&Math.abs(f.Z-CALLE)<1&&Math.abs(f.X-m.X-m.d*1.5)<3.4){
   f.atropello=true;SFX.impact('metal',panOf(f.X));shake=Math.max(shake,.3);damage(f,f.k.big?14:99,false,{X:f.X-m.d*2,Z:f.Z+.6});
  }
 }
 if(m.X*m.d>21)camion=null;
}
function regar(m,dt){
 const b=bocaAgua(),vivos=foes.filter(f=>!f.dead&&f.Z<CALLE-.8);
 if((m.cambio-=dt)<=0||m.blanco?.dead){ // va de uno en uno, primero los que tiene por delante del cañón
  const pocos=m.mojados.size<2?vivos:vivos.filter(f=>m.mojados.has(f)),ante=pocos.filter(f=>(f.X-b.X)*m.d>-1.5&&f!==m.blanco);m.blanco=pick(ante.length?ante:pocos)||null;if(m.blanco)m.mojados.add(m.blanco);m.cambio=rand(1.5,2.1);
 }
 const q=m.blanco;m.ax=damp(m.ax,(q?q.X:m.d*3+Math.sin(m.t*2)*4)+Math.sin(m.t*9)*.25,4.5,dt);m.az=damp(m.az,q?q.Z:10,4.5,dt);
 if(Math.random()<dt*40){puff('water',m.ax+rand(-.4,.4),rand(.4,1.3),m.az-.1,{vx:rand(-1.6,1.6),vy:rand(.4,2),r:rand(.2,.4),gr:1.5,life:rand(.3,.6),a:.42});splash(m.ax+rand(-.7,.7),m.az+rand(-.3,.3),6)}
 if((m.golpe-=dt)>0)return;m.golpe=.2;
 for(const f of vivos)if(m.mojados.has(f)&&Math.hypot(f.X-m.ax,(f.Z-m.az)*.6)<1.35){
  if(f.st==='peek'||f.st==='throw'){f.st='hide';f.tm=rand(.7,1.3);f.thr=-1;f.lock=0;release(f)} // no puede apuntar empapado
  f.agua=true;f.leanV+=m.d*(f.k.big?1:4);damage(f,f.k.big?.6:.35,false,{X:b.X,Z:b.Z});f.agua=false;
 }
}
function balaEnCamion(X,Y){return Math.abs(X-camion.X)<4.5&&Y>.45&&Y<3.3}
// Tiro enemigo desde (X,Y,Z) hacia el punto `target` del parapeto: ¿la recta choca con la carrocería?
// Devuelve el punto del choque, o null si pasa por delante, por arriba o por un costado.
function camionFrena(X,Y,Z,target){
 if(!camion||Z+.3<=CALLE)return null; // la boca del arma sale 30 cm por delante del soldado
 const t=clamp((Z-CALLE)/(Z-NEARZ),0,1),cx=lerp(X,nearX(target),t),cy=lerp(Y,restY(),t);
 return balaEnCamion(cx,cy)?{X:cx,Y:cy,t}:null;
}
// Avance en pantalla de un proyectil enemigo (0 en el arma, 1 en el parapeto) y si ya cruzó el carril.
const avanceTiro=t=>{t=clamp(t,0,1);return t*(.35+.65*t)};
const cruzoCalle=s=>avanceTiro(s.t)>=(1/CALLE-1/s.Z)/(1/NEARZ-1/s.Z);
function drawCamion(m){
 const k=m.k,P=proj(m.X,0,CALLE),q=P.s/PXC,salto=m.v>1?Math.sin(m.t*31)*.7+Math.sin(m.t*17)*.6:Math.sin(m.t*40)*.3,h=k.y1-k.y0;
 spr(GLOW.negro,P.x,P.y+2,P.s*11.5,P.s*1.5,1);spr(GLOW.negro,P.x,P.y,P.s*9.5,P.s*.8,.9);
 const dibujo=()=>c.drawImage(IMG.camiones,0,k.y0*ESC,752,h*ESC,-k.cx,k.y0-k.piso,1254,h);
 c.save();c.translate(P.x,P.y);c.scale(-m.d*q,q);
 c.save();c.globalAlpha=.16;c.scale(1,-.5);dibujo();c.restore();
 c.translate(0,salto);dibujo();
 for(const[x0,y0,rx,ry]of k.ruedas){ // las llantas giran: se recortan, se aplanan y se rotan
  c.save();c.translate(x0-k.cx,y0-k.piso);c.beginPath();c.ellipse(0,0,rx,ry,0,0,TAU);c.clip();c.scale(rx/ry,1);c.rotate(-m.giro);c.scale(ry/rx,1);
  c.translate(k.cx-x0,k.piso-y0);dibujo();c.restore();
 }
 add(()=>{
  for(const[x0,y0]of k.focos){spr(GLOW.oro,x0-k.cx,y0-k.piso,190,150,.75);spr(GLOW.calor,x0-k.cx-60,y0-k.piso+50,520,260,.28)}
  k.balizas.forEach(([x0,y0],i)=>{if((m.t*5+i*.5)%1<.5){spr(GLOW.azul,x0-k.cx,y0-k.piso,330,260,window.reducedMotion?.4:1)}});
 });
 c.restore();
}
function drawChorro(m){ // arco de agua del cañón al blanco
 const b=bocaAgua(),n=22,p=[],largo=clamp(m.t*3.2,0,1);
 for(let i=0;i<=n;i++){const t=i/n*largo;p.push(proj(lerp(b.X,m.ax,t)+Math.sin(time*22-t*9)*.05*t,lerp(b.Y,.7,t)+.35*4*t*(1-t),lerp(b.Z,m.az-.2,t)))}
 c.lineCap='round';
 for(const[w,col]of[[.62,'rgba(150,185,220,.20)'],[.34,'rgba(190,215,240,.42)'],[.13,'rgba(245,250,255,.85)']])
  for(let i=1;i<=n;i++)line(p[i-1].x,p[i-1].y,p[i].x,p[i].y,col,Math.max(1.5,p[i].s*w*(.35+.8*i/n)));
 for(let i=2;i<=n;i++){const j=p[i],r=j.s*.16;for(let g=0;g<2;g++)spr(PUFF.water[(i+g)%4],j.x+rand(-r,r),j.y+rand(-r,r*1.6),j.s*.5,j.s*.4,.28,i)}
 c.lineCap='butt';const f=p[n];if(largo===1)for(let i=0;i<3;i++)spr(PUFF.water[i],f.x+rand(-12,12),f.y+rand(-14,8),f.s*rand(1.1,1.8),f.s*rand(.9,1.4),.4,rand(0,6));
}
