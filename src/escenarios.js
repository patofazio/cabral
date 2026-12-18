'use strict';
// Coordenadas de composición en el encuadre central de 1600 × 900. Z en metros.
// Cada decorado entrega su fondo, primer plano, luces y, si hace falta, un pase de piso.
function crearEscenarios({azar,ambar,azul,tiempo,roturas}){
 const rosa=soft('244,87,121'),turquesa=soft('45,210,196'),violeta=soft('155,123,243');
 const plano=(x,y,z)=>proj((x-800)*z/F,sc.camH-(y-sc.hor)*z/F,z);
 // Deshacer exactamente el desplazamiento y el giro usados al dibujar el objeto.
 function local(p,px,py,angulo=0){
  const dx=px-p.x,dy=py-p.y,co=Math.cos(angulo),si=Math.sin(angulo);
  return {x:dx*co+dy*si,y:dy*co-dx*si};
 }
 function cerca(p,X,Y,Z,r){
  const z=F/p.s;
  return Math.hypot(worldX(p.x,z)-X,worldY(p.y,z)-Y,z-Z)<=r;
 }
 function trazo(g,d,color,grosor,relleno){
  const p=new Path2D(d);
  if(relleno){g.fillStyle=relleno;g.fill(p)}
  g.strokeStyle=color;g.lineWidth=grosor;g.stroke(p);
 }
 function metal(g,y,h,colores){
  const grad=g.createLinearGradient(0,y,0,y+h);
  colores.forEach((col,i)=>grad.addColorStop(i/(colores.length-1),col));return grad;
 }
 function placa(g,x,y,w,h,r,color,borde,grosor){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill();
  if(borde){g.strokeStyle=borde;g.lineWidth=grosor;g.stroke()}
 }
 function curva(x,y,u,v,a,b,color,w){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke();
 }
 // Integra un objeto dibujado a la pintura del nivel. Apaga los colores planos,
 // suma el borde frío del cielo y el rebote del fuego, y suaviza el recorte.
 // Las partes que emiten luz se dibujan aparte, sin entonar.
 function entonar(cv,{luz=.8,color=.62,frio=.5,calido=.45,suave=1,grano=0}={}){
  const w=cv.width,h=cv.height,copia=mk(w,h,g=>g.drawImage(cv,0,0)),g=cv.getContext('2d');
  g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
  g.filter='blur('+suave+'px) saturate('+color+') brightness('+luz+')';g.drawImage(copia,0,0);g.filter='none';
  g.globalCompositeOperation='multiply';
  const sombra=g.createLinearGradient(0,0,0,h);
  sombra.addColorStop(0,'#dfe6f0');sombra.addColorStop(.55,'#8d92a6');sombra.addColorStop(1,'#665660');
  g.fillStyle=sombra;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='screen';
  const rebote=g.createLinearGradient(0,0,w,h);
  rebote.addColorStop(0,'rgba(104,146,184,'+frio+')');rebote.addColorStop(.48,'rgba(0,0,0,0)');
  rebote.addColorStop(1,'rgba(220,116,50,'+calido+')');
  g.fillStyle=rebote;g.fillRect(0,0,w,h);
  // Gotas de lluvia sobre el metal, como en los faroles de Constitución.
  g.globalCompositeOperation='source-over';
  for(let i=0;i<grano;i++){
   g.fillStyle='rgba(212,234,255,'+azar(.1,.5)+')';g.fillRect(azar(0,w),azar(0,h),azar(.6,2.4),1);
  }
  g.globalCompositeOperation='destination-in';g.filter='blur('+suave*.6+'px)';g.drawImage(copia,0,0);
  g.restore();return cv;
 }
 const motas=Array.from({length:72},()=>[azar(0,1),azar(0,1),azar(0,1),azar(0,1)]);
 function luces(dx,lista){
  add(()=>{for(const [x,y,w,h,a,color=ambar] of lista)spr(color,x+dx,y+viewY,w,h,a)});
 }

 function cono(color){
  return mk(340,460,g=>{
   const grad=g.createLinearGradient(0,0,0,460);
   grad.addColorStop(0,color+'df');grad.addColorStop(.67,color+'48');grad.addColorStop(1,color+'00');
   g.filter='blur(11px)';g.fillStyle=grad;g.beginPath();g.moveTo(148,0);g.lineTo(192,0);g.lineTo(328,460);g.lineTo(12,460);g.fill();
  });
 }
 const recursos={azar,ambar,azul,rosa,turquesa,violeta,plano,trazo,metal,placa,curva,motas,luces,entonar,tiempo,roturas,cerca,local,cristal:cono('#71aeff'),sol:cono('#ffcf70')};
 return {...crearAvenidas(recursos),...crearCongreso(recursos),...crearPlazaMayo(recursos),...crearBalcon(recursos)};
}
