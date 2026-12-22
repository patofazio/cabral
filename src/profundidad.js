'use strict';
// Planos comunes a los siete escenarios. El dibujo usa su propia secuencia aleatoria.
const Profundidad=(()=>{
 const activa=()=>opciones.escenarios25&&!keys.has('KeyB');
 const azar=azarSimple(1931),ambar=soft('255,153,60'),azul=soft('80,147,211');
 const tiempo=()=>window.reducedMotion?0:stageTime;
 const recursos={azar,ambar,azul,tiempo,roturas:crearRoturas()};
 const estacion=crearEstacion(recursos);
 const reflejo=mk(240,256,g=>{
  for(let i=0;i<560;i++){
   const v=azar(0,1),x=120+azar(-1,1)*azar(0,100),w=azar(2,44);
   g.globalAlpha=azar(.08,.78)*(1-Math.abs(x-120)/105)*(1-v);
   g.fillStyle=i%4?'#ffae50':'#fff2c9';g.fillRect(x-w/2,v*256,w,azar(.5,2.7));
  }
 });
 const vetas=mk(1760,240,g=>{
  for(let i=0;i<7200;i++){
   const x=azar(0,1760),y=azar(0,240);
   g.fillStyle=i%6?'#04101c':'#cedfea';g.globalAlpha=azar(.025,.24);
   g.fillRect(x,y,azar(1,24),azar(.45,1.8));
  }
 });
 const gotas=Array.from({length:96},()=>[azar(-8,8),azar(5,20),azar(0,1),azar(.7,1.5)]);
 const lugares={constitucion:estacion,...crearEscenarios(recursos)};
 const lugar=()=>lugares[sc.img];
 const objetos=()=>lugar().objetos;
 // Los cambios de oleada no reconstruyen el escenario. La comparación con B
 // oculta los efectos y desactiva sus blancos, pero no borra el daño acumulado.
 const iniciar=()=>lugar().iniciar?.(round);
 const guardar=()=>lugar().guardar?.();
 const restaurar=datos=>lugar().restaurar?.(datos);
 const paso=dt=>lugar().paso?.(dt,activa());
 const impacto=(px,py)=>activa()&&lugar().impacto?.(px,py);
 const onda=(X,Y,Z,r)=>{if(activa())lugar().onda?.(X,Y,Z,r)};
 const fondo=()=>lugar().fondo(tiempo(),viewX-camX*(sc.base-sc.hor)/sc.camH);
 function frente(ox){if(!cine)lugar().frente(tiempo(),ox)}
 // Cada escenario tiene una fuente principal. Una explosión cercana puede desplazarla.
 function fuente(X,Z){
  let [origenX,origenZ,H]=lugar().luz,intensidad=0;
  for(const l of lights){
   if(l.Z<4)continue;
   const valor=(1-Math.hypot(l.X-X,l.Z-Z)/(l.r*.75))*l.life/l.max;
   if(valor<=intensidad)continue;
   intensidad=valor;origenX=l.X;origenZ=l.Z;H=3.2;
  }
  return {origenX,origenZ,H,intensidad};
 }
 function proyectar(X,Y,Z,luz){
  const k=clamp(Y/Math.max(1,luz.H-Y),0,.7);
  return proj(X+clamp((X-luz.origenX)*k,-2.4,2.4),0,Math.max(3.9,Z+clamp((Z-luz.origenZ)*k,-3.2,3.2)));
 }
 function sombra(X,Z,ancho,alto,alfa){
  const luz=fuente(X,Z),a=proj(X,0,Z),b=proyectar(X,alto,Z,luz);
  const w=a.s*ancho*.5,v=b.s*ancho*.56;
  c.beginPath();c.moveTo(a.x-w,a.y-2);c.lineTo(a.x+w,a.y-2);c.lineTo(b.x+v,b.y);c.lineTo(b.x-v,b.y);c.closePath();
  c.globalAlpha=alfa+.2*luz.intensidad;c.fillStyle='#020918';c.fill();c.globalAlpha=1;
 }
 function sombraSoldado(f){
  const luz=fuente(f.X,f.Z),p=f.pose;
  const punto=(x,y)=>proyectar(worldX(x,f.Z),worldY(y,f.Z),f.Z,luz);
  const cadera=punto(p.px,p.py),cuello=punto(p.nx,p.ny),cabeza=punto(p.hx,p.hy);
  c.save();c.lineCap='round';c.lineJoin='round';
  c.globalAlpha=(.32+.24*luz.intensidad)*f.vis;
  c.strokeStyle='#020819';c.lineWidth=p.r*.78;c.beginPath();
  for(const [,,kx,ky,tx,ty] of p.legs){
   const rodilla=punto(kx,ky),pie=punto(tx,ty);
   c.moveTo(cadera.x,cadera.y);c.lineTo(rodilla.x,rodilla.y);c.lineTo(pie.x,pie.y)
  }
  c.stroke();line(cadera.x,cadera.y,cuello.x,cuello.y,'#020819',p.r*1.95);
  line(cuello.x,cuello.y,cabeza.x,cabeza.y,'#020819',p.hr*1.75);c.restore();
 }
 function iluminarCobertura(v,im,b){
  if(!lights.length||v.hp<=0)return;
  const u=fuente(v.X,v.Z).intensidad;
  if(u<=0)return;
  // Reutiliza el recorte dañado: las aberturas siguen transparentes.
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=u*(window.reducedMotion?.25:.9);
  c.drawImage(im,b.x,b.y,b.w,b.h);c.restore();
 }
 function baldosas(y0,horizonte){
  c.beginPath();
  for(let i=-16;i<=16;i++){
   const a=proj(i*1.4,0,24),b=proj(i*1.4,0,4);c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)
  }
  for(let i=5;i<24;i+=1.25){const y=proj(0,0,i).y;c.moveTo(-40,y);c.lineTo(1640,y)}
  c.strokeStyle='#02092050';c.lineWidth=1.3;c.stroke();
  if(inside())return;
  for(let i=0;i<18;i++){
   const y=i*16,u=(viewX-camX*(y+horizonte)/sc.camH)%1760;
   const inicio=u>0?u-1760:u;
   c.drawImage(vetas,0,i*13,1760,14,inicio-50,y0+y,1760,17);
   c.drawImage(vetas,0,i*13,1760,14,inicio+1710,y0+y,1760,17);
  }
 }
 function piso(){
  const t=tiempo(),y0=sc.base+viewY,horizonte=sc.base-sc.hor,dx=viewX-camX*horizonte/sc.camH;
  const escena=lugar();
  c.save();c.beginPath();c.rect(-50,y0,1700,960-y0);c.clip();
  // Las dos plazas ya tienen baldosas propias. El balcón conserva su perspectiva aérea.
  c.fillStyle=escena.tono||'#07193235';c.fillRect(-50,y0,1700,960-y0);
  if(!sc.floor&&!heavy())baldosas(y0,horizonte);
  escena.piso?.(t,dx,y0);
  add(()=>{
   for(const x of escena.brillos){
    if(inside())spr(ambar,x+dx,y0+55,62,265,.29);
    else spr(reflejo,x+dx,y0+85,97,178,.34);
   }
   for(const l of lights){
    const p=proj(l.X,0,l.Z),v=l.life/l.max*(window.reducedMotion?.35:1),w=Math.min(600,l.r*p.s*.75);
    spr(ambar,p.x,p.y,w,w*.28,v*.8);
    if(!inside())spr(reflejo,p.x,p.y+w*.18,w*.66,w*.48,v);
   }
  });
  for(const v of covers)if(v.hp>0)sombra(v.X,v.Z,v.d.w,v.d.hide[1],.36);
  for(const b of drums)if(b.hp>0)sombra(b.X,b.Z,.52,.92,.48);
  for(const f of foes)if(f.pose&&!f.dead&&f.h>.3)sombraSoldado(f);
  if(!inside()&&!window.reducedMotion){
   c.lineWidth=1.1;
   for(const [X,Z,f,v] of gotas){
    const u=(t*v+f)%1;if(u>.48)continue;
    const p=proj(X,0,Z),r=(.02+u*.36)*p.s;
    c.strokeStyle='rgba(213,229,253,'+(.36-u*.75)+')';c.beginPath();c.ellipse(p.x,p.y,r,r*sc.camH/Z,0,0,TAU);c.stroke()
   }
  }
  c.restore();
 }
 return {escena:id=>lugares[id],activa,iniciar,guardar,restaurar,paso,impacto,onda,fondo,piso,frente,objetos,iluminarCobertura};
})();
