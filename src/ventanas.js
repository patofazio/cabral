'use strict';
/* Tiradores en las ventanas pintadas del decorado. Cada sitio es el vano exacto de la ilustración:
   x, y, ancho y alto en el encuadre de 1600 × 900. No se agrega ningún marco: la luz se enciende
   adentro, la figura queda recortada por el vano y los parteluces originales pasan por delante. */
const Ventanas=(()=>{
 const OBELISCO=[[62,343,21,39],[148,343,19,40],[149,272,22,38],[202,279,11,38],
  [1500,253,21,32],[1502,307,19,31],[1462,312,11,31],[1458,378,15,32]];
 let sitios=OBELISCO;
 const usar=(lista=OBELISCO)=>{sitios=lista};
 const corrido=()=>viewX-camX*(sc.base-sc.hor)/sc.camH;
 const vano=([x,y,w,h])=>({x:x+corrido(),y:y+viewY,w,h});
 // Centro de la cabeza. El radio es algo mayor que el dibujo: las ventanas son chicas.
 const cabeza=o=>({x:o.x+o.w/2,y:o.y+Math.min(o.h*.42,o.w*.8),r:15});
 const pos=i=>cabeza(vano(sitios[i]));
 const siluetas={};
 // Solo vanos limpios: en una pared derrumbada la luz se leería como un recuadro agregado.
 // La misma ilustración, llevada a la oscuridad del interior y con un filo cálido.
 function silueta(id,[u,v,w,h]=[0,0,IMG[id].width,IMG[id].height]){
  return siluetas[id]??=mk(96,Math.round(96*h/w),g=>{
   const H=Math.round(96*h/w);
   g.drawImage(IMG[id],u,v,w,h,0,0,96,H);
   g.globalCompositeOperation='source-atop';g.fillStyle='#080910b8';g.fillRect(0,0,96,H);
   const l=g.createLinearGradient(0,0,96,0);l.addColorStop(0,'#ff9b4a55');l.addColorStop(.35,'#ff9b4a00');l.addColorStop(1,'#6d8fc030');
   g.fillStyle=l;g.fillRect(0,0,96,H);
  });
 }
 /* o: vano en pantalla · luz: 0..1 · figura: lienzo o null · sube: 0..1 cuánto asoma
    parteluz: vuelve a pasar la pintura por encima de la figura (solo en vidrios oscuros) */
 function habitar(o,{luz=0,figura=null,sube=1,parteluz=true,d=1}){
  c.save();c.beginPath();c.rect(o.x+.6,o.y+.6,o.w-1.2,o.h-1.2);c.clip();
  if(luz>0){
   c.globalCompositeOperation='lighter';c.globalAlpha=luz;
   const g=c.createLinearGradient(0,o.y,0,o.y+o.h);
   g.addColorStop(0,'#3a1c0c');g.addColorStop(.55,'#8a4a1c');g.addColorStop(1,'#c07028');
   c.fillStyle=g;c.fillRect(o.x,o.y,o.w,o.h);
   c.globalCompositeOperation='source-over';c.globalAlpha=1;
  }
  if(figura&&sube>0){
   const w=Math.max(21,o.w*1.35),h=w*figura.height/figura.width,k=cabeza(o);
   c.save();c.translate(k.x,k.y-h*.3+(1-sube)*(o.h*.8));c.scale(d,1);c.drawImage(figura,-w/2,0,w,h);
   c.fillStyle='#0a0a10';c.fillRect(-w*.36,h-1,w*.72,o.h);c.restore();
   if(parteluz){
    const im=IMG[sc.img],q=im.width/BW;
    c.globalCompositeOperation='lighten';c.globalAlpha=.75;
    c.drawImage(im,(o.x-corrido()-BX)*q,(o.y-viewY-BY)*q,o.w*q,o.h*q,o.x,o.y,o.w,o.h);
   }
  }
  c.restore();
  // Apenas de reflejo en el borde del vano, para que la luz pertenezca al edificio.
  if(luz>0)add(()=>spr(GLOW.calor,o.x+o.w/2,o.y+o.h*.7,o.w*3.2,o.h*2,.2*luz));
 }
 // Vidrio roto: el vano queda negro, con puntas claras en las esquinas.
 function rota(o,semilla){
  c.save();c.beginPath();c.rect(o.x,o.y,o.w,o.h);c.clip();
  c.fillStyle='#04050acc';c.fillRect(o.x,o.y,o.w,o.h);
  c.fillStyle='#93a7bd66';
  for(let j=0;j<6;j++){
   const u=((semilla*37+j*53)%100)/100,arriba=j%2,x=o.x+u*o.w,l=o.h*(.1+((semilla*17+j*29)%20)/100);
   c.beginPath();c.moveTo(x-2.5,arriba?o.y:o.y+o.h);c.lineTo(x+2.5,arriba?o.y:o.y+o.h);c.lineTo(x+(j%3-1),arriba?o.y+l:o.y+o.h-l);c.fill();
  }
  c.restore();
 }
 const golpes=new Map();
 function estallar(clave){golpes.set(clave,stageTime)}
 function astillas(clave,o){
  if(!golpes.has(clave))return;
  const t=stageTime-golpes.get(clave);
  if(t<0||t>.75||window.reducedMotion){golpes.delete(clave);return}
  c.save();c.translate(o.x+o.w/2,o.y+o.h*.4);c.globalAlpha=Math.min(1,(.75-t)*3);
  for(let j=0;j<18;j++){
   const a=j*2.4,d=(40+j%5*17)*t;
   c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d*.6+320*t*t);c.rotate(a+9*t);
   c.fillStyle=j%3?'#c8e6f8d0':'#ffd9a0d0';c.beginPath();c.moveTo(-1.3,-2.6);c.lineTo(1.6,0);c.lineTo(0,3);c.fill();c.restore();
  }
  c.restore();
 }
 function mira(p,q){
  const falso=p.estado==='senuelo',u=p.u,blanco=u>=.8,quieto=window.reducedMotion;
  const color=falso?'#ffc36c':blanco?'#ffffff':'#50ff8a',x=q.x+2,y=q.y+2;
  c.save();
  if(!falso){
   const fin=nearPx(p.objetivo),largo=quieto?1:.25+.75*Math.min(1,u/.8),X=x+(fin-x)*largo,Y=y+(744-y)*largo;
   c.globalAlpha=.1;line(x,y,X,Y,color,5+3*u);c.globalAlpha=.4+.5*u;line(x,y,X,Y,color,1+1.4*u);
  }
  c.globalCompositeOperation='lighter';
  const r=falso?9+2*Math.sin(time*7):quieto?15:10+13*u,halo=c.createRadialGradient(x,y,0,x,y,r);
  halo.addColorStop(0,color);halo.addColorStop(1,'transparent');
  c.globalAlpha=falso?.6:.7;c.fillStyle=halo;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  c.globalAlpha=.8;line(x-r*.9,y,x+r*.9,y,color,1);
  c.fillStyle='#fff';c.beginPath();c.arc(x,y,falso?1.2:1.8,0,TAU);c.fill();c.restore();
 }
 function dibujar(puestos){
  puestos.forEach((p,i)=>{
   const o=vano(sitios[i]),e=p.estado,abierta=e!=='vacio';
   if(p.roto)rota(o,i+3);
   if(abierta){
    const u=e==='abrir'?smooth(p.u):e==='ocultar'?1-smooth(p.u):1,quieto=window.reducedMotion;
    habitar(o,{luz:u*(.62+(quieto?0:.06*Math.sin(time*5+i))),sube:quieto?1:u,d:o.x<800?1:-1,parteluz:!p.roto,
     figura:e==='senuelo'?null:silueta(p.elite?'vigia':'tirador')});
    if(e==='apuntar'||e==='senuelo')mira(p,cabeza(o));
   }
   astillas(i,o);
  });
 }
 return {get sitios(){return sitios},usar,pos,vano,cabeza,silueta,habitar,rota,estallar,astillas,dibujar,romper:estallar,reiniciar:()=>golpes.clear()};
})();
