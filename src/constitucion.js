'use strict';
// Estación Constitución. Sólo dibujo: posiciones en metros, proyección compartida
// con los enemigos. Las texturas se preparan una vez y no consumen el azar del juego.
const Estacion=(()=>{
 const activa=()=>sc.id==='constitucion'&&opciones.constitucion25&&!keys.has('KeyB');
 const azar=azarSimple(1931),ambar=soft('255,153,60'),azul=soft('80,147,211');
 const faroles=[{X:-4.38,Y:3.75,Z:5.65},{X:5.35,Y:4.15,Z:6.6}];
 const tiempo=()=>window.reducedMotion?0:stageTime;
 const latido=i=>.95+.035*Math.sin(tiempo()*7.2+i)+.015*Math.sin(tiempo()*31.4);
 // El peso de cada lámpara curva los cables. La suspensión gira con el viento.
 const farol=mk(240,290,g=>{
  g.translate(120,182);
  function degradado(ancho,colores){
   const d=g.createLinearGradient(-ancho,0,ancho,0);
   colores.forEach((color,i)=>d.addColorStop(i/(colores.length-1),color));return d
  }
  const chapa=degradado(96,['#7593a2','#152438','#314151','#0c1623','#080e17','#473025','#c67d43']);
  const bronce=degradado(36,['#42261a','#d59a58','#4e321f','#171617','#935f35']);
  function forma(d,color,borde='#070e18',ancho=3){
   const p=new Path2D(d);g.fillStyle=color;g.fill(p);g.strokeStyle=borde;g.lineWidth=ancho;g.stroke(p)
  }
  forma('M-10 -177H10V-158H-10Z M-5 -160H5V-110H-5Z',bronce);
  forma('M-22 -94V-123L-12 -136H12L22 -123V-94Z',chapa);
  for(let j=0;j<4;j++)forma('M-25 '+(-120+j*7)+'h50v4h-50Z',bronce,'#08101a',2);
  forma('M-98 -17Q-72 -25 -53 -67Q-38 -101 0 -100Q38 -101 53 -67Q72 -25 98 -17Z',chapa);
  for(const s of [-1,1]){
   g.save();g.scale(s,1);
   forma('M15 -92Q35 -81 45 -52Q52 -33 67 -23L58 -26Q42 -52 37 -64Q28 -85 15 -92Z','#566277','#0b1219',1);
   g.restore();
  }
  forma('M-105 -17Q0 -35 105 -17V-6Q0 21 -105 -6Z',chapa);
  forma('M-100 -6Q0 -20 100 -6Q0 29 -100 -6Z','#ffbd63','#b06f37',3);
  const vidrio=g.createRadialGradient(-10,12,5,0,20,57);
  ['#ffffff','#fffade','#ffe69a','#ffad4d','#954321'].forEach((color,i)=>vidrio.addColorStop(i/4,color));
  forma('M-54 -5C-53 88 53 88 54 -5Z',vidrio,'#713818');
  for(const x of [-42,-19,19,42]){
   g.strokeStyle='#542e1e';g.lineWidth=3;g.beginPath();g.moveTo(x,-5);g.quadraticCurveTo(x,42,x*.29,59);g.stroke()
  }
  forma('M-52 26Q0 38 52 26L50 32Q0 46 -50 32Z',bronce,'#582c17',1);
  forma('M-22 55H22L13 68H5V77L0 82L-5 77V68H-13Z',bronce);
  for(let i=0;i<70;i++){
   const a=azar(-83,83),b=azar(-24,-14);
   g.fillStyle='rgba(212,234,255,'+azar(.12,.65)+')';g.fillRect(a,b,azar(.6,2.5),1);
  }
 });
 const haz=mk(280,390,g=>{
  const luz=g.createLinearGradient(0,0,0,390);
  luz.addColorStop(0,'#ffce80');luz.addColorStop(.36,'#fbab5460');luz.addColorStop(1,'#ffc87500');
  g.filter='blur(9px)';g.fillStyle=luz;g.beginPath();g.moveTo(119,0);g.lineTo(161,0);g.lineTo(278,380);g.lineTo(2,380);g.fill()
 });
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
 function fondo(){
  const t=tiempo(),dx=viewX-camX*(sc.base-sc.hor)/sc.camH;
  // Vidriera y reloj. Estas luces siguen los puntos de fuga del edificio.
  c.save();c.translate(dx,viewY);
  add(()=>{
   spr(azul,790,298,720,420,.36);
   spr(ambar,807,304,195,180,.18);
   for(const x of [343,451,710,904,1160,1271,1436]){
    const y=x===343||x===1271?461:492;
    spr(ambar,x,y,185,190,.38);spr(GLOW.oro,x,y,51,56,.18);
   }
   for(let i=0;i<5;i++){
    const u=(t*.13+i*.2)%1;
    spr(PUFF.smoke[i%4],121+u*114,473-254*u,160+130*u,176+175*u,.43*Math.sin(u*Math.PI),u*.9);
   }
   spr(ambar,98,510,425,305,.34+.06*Math.sin(t*9));
  });
  c.restore();
  // Vapor rasante entre la fachada y las primeras coberturas.
  for(let i=0;i<9;i++){
   const u=(t*.032+i*.39)%1,p=proj(-24+u*48,.4+.28*Math.sin(t*.4+i),18+i%4);
   spr(PUFF.water[i%4],p.x,p.y,470,94,.12*Math.sin(Math.PI*u));
  }
 }

 // Proyectar desde la marquesina o la explosión que más luz aporta al objeto.
 function fuente(X,Z){
  let origenX=0,origenZ=24,H=6,intensidad=0;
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
 function piso(){
  const t=tiempo(),y0=sc.base+viewY;
  c.save();c.beginPath();c.rect(-50,y0,1700,420);c.clip();
  // Baldosas en perspectiva. Los brillos verticales permanecen debajo de sus focos.
  c.fillStyle='#07193235';c.fillRect(-50,y0,1700,400);
  c.beginPath();
  for(let i=-16;i<=16;i++){
   const a=proj(i*1.4,0,24),b=proj(i*1.4,0,4);c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)
  }
  for(let i=5;i<24;i+=1.25){const y=proj(0,0,i).y;c.moveTo(-40,y);c.lineTo(1640,y)}
  c.strokeStyle='#02092050';c.lineWidth=1.3;c.stroke();
  for(let i=0;i<18;i++){
   const y=i*16,u=(viewX-camX*(y+65)/sc.camH)%1760;
   const inicio=u>0?u-1760:u;
   c.drawImage(vetas,0,i*13,1760,14,inicio-50,y0+y,1760,17);
   c.drawImage(vetas,0,i*13,1760,14,inicio+1710,y0+y,1760,17);
  }
  add(()=>{
   for(const x of [350,452,711,903,1160,1271,1436]){
    const px=x+viewX-camX*65/sc.camH;
    spr(reflejo,px,y0+85,97,178,.34);
   }
   for(const l of lights){
    const p=proj(l.X,0,l.Z),v=l.life/l.max*(window.reducedMotion?.35:1),w=Math.min(600,l.r*p.s*.75);
    spr(ambar,p.x,p.y,w,w*.28,v*.8);
    spr(reflejo,p.x,p.y+w*.18,w*.66,w*.48,v);
   }
  });
  for(const v of covers)if(v.hp>0)sombra(v.X,v.Z,v.d.w,v.d.hide[1],.36);
  for(const b of drums)if(b.hp>0)sombra(b.X,b.Z,.52,.92,.48);
  for(const f of foes)if(f.pose&&!f.dead&&f.h>.3)sombraSoldado(f);
  if(!window.reducedMotion){
   c.lineWidth=1.1;
   for(const [X,Z,f,v] of gotas){
    const u=(t*v+f)%1;if(u>.48)continue;
    const p=proj(X,0,Z),r=(.02+u*.36)*p.s;
    c.strokeStyle='rgba(213,229,253,'+(.36-u*.75)+')';c.beginPath();c.ellipse(p.x,p.y,r,r*sc.camH/Z,0,0,TAU);c.stroke()
   }
  }
  c.restore();
 }
 function frente(){
  const t=tiempo();
  for(const [i,f] of faroles.entries()){
   const p=proj(f.X,f.Y,f.Z),s=p.s/155,dir=i?1:-1;
   const ax=p.x,ay=p.y-86*s;
   // Dos tensores por farol, con la unión clavada en el mismo punto del mundo.
   c.save();c.translate(ax,ay);c.scale(dir*s,s);
   c.lineCap='round';
   for(const [ex,ey,b] of [[790,-260,103],[-570,-352,-8],[790,-190,42]]){
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(ex*.49,b,ex,ey);
    c.strokeStyle='#070d14';c.lineWidth=4.1;c.stroke();c.strokeStyle='#657c8e80';c.lineWidth=1;c.stroke();
   }
   c.rotate(.031*Math.sin(t*1.8+i)*Math.min(1,t));
   c.drawImage(farol,-60,-3,120,145);
   const u=latido(i);
   add(()=>{
    spr(haz,0,277,280,369,.35*u);spr(ambar,0,103,380,350,.55*u);
    spr(GLOW.oro,0,102,105,88,.55*u);
   });
   c.restore();
  }
 }
 return {activa,fondo,piso,frente,iluminarCobertura};
})();
