'use strict';
/* Pavés: escudo balístico que lleva un soldado de asalto. Frena de frente las balas que no pasan por
   encima ni por el costado. Cada impacto se ve (abolladura, grieta, barra de aguante) y con unos ocho
   tiros de pistola se parte en dos. Una explosión cercana se lo arranca de las manos.
   La munición perforante lo atraviesa como a una cobertura.
   Medidas en metros. Lo usan las misiones; cualquier soldado puede llevar uno.
   f.alPerderPaves(f), si existe, decide qué hace el soldado cuando se queda sin escudo. */
// Arte de Nano Banana (paves_legion, 104 × 200). El ancho sale de su proporción.
const PAVES={ancho:1.34*104/200,alto:1.34,hp:14};
let pavesTono=null;
// Un poco más oscuro que el arte, como el resto de la Legión bajo la lluvia.
const imagenPaves=()=>pavesTono??=mk(IMG.paves_legion.width,IMG.paves_legion.height,g=>{g.filter='brightness(.82) saturate(.9)';g.drawImage(IMG.paves_legion,0,0)});
// Grietas en coordenadas del escudo (0..1). La primera mitad aparece con 2/3 de aguante, el resto con 1/3.
function grietas(){
 return Array.from({length:7},()=>{
  let x=rand(.15,.85),y=rand(.2,.85);const p=[[x,y]];
  for(let i=0;i<4;i++){x=clamp(x+rand(-.16,.16),.04,.96);y=clamp(y+rand(-.14,.14),.04,.96);p.push([x,y])}
  return p;
 });
}
function darPaves(f){f.paves={hp:PAVES.hp,max:PAVES.hp,caido:false,golpe:0,visto:0,abolladuras:[],grietas:grietas(),ancla:null}}
// Rectángulo en el mundo: apoyado en el piso cuando el soldado se agacha, levantado al correr.
// Plantado, el escudo queda en su lugar (ancla) aunque el soldado se asome por un costado.
function marcoPaves(f){
 const p=f.paves;if(p.caido)return null;
 const y0=clamp(f.h-.78,.04,.16),X=(p.ancla??f.X)+.04,Z=f.Z-.34;
 return {X,Z,y0,y1:y0+PAVES.alto};
}
function cajaPaves(f){
 const m=marcoPaves(f);if(!m)return null;
 const a=proj(m.X-PAVES.ancho/2,m.y1,m.Z),b=proj(m.X+PAVES.ancho/2,m.y0,m.Z);
 return {x:a.x,y:a.y,w:b.x-a.x,h:b.y-a.y,Z:m.Z};
}
// Disparo del jugador contra un soldado con pavés. Devuelve el poder que sigue (0 si se frenó).
function balaEnPaves(f,px,py,dm,power){
 const b=cajaPaves(f);if(!b||px<b.x||px>b.x+b.w||py<b.y||py>b.y+b.h)return power;
 const p=f.paves,X=worldX(px,b.Z),Y=worldY(py,b.Z);
 p.hp-=dm*power;p.golpe=.16;p.visto=2.2;if(p.abolladuras.length<14)p.abolladuras.push([(px-b.x)/b.w,(py-b.y)/b.h]);
 hitFx('metal',X,Y,b.Z-.1);SFX.escudoGolpe(panOf(X));if(Math.random()<.25)SFX.ricochet(panOf(X));
 chispasPaves(px,py);stat.hits++;hit=.12;marca='escudo';
 if(f.st==='bloqueo')f.tm=Math.max(f.tm,.45); // fuego de supresión: tarda en volver a asomarse
 if(p.hp<=0)soltarPaves(f,true);
 return pk.perfora&&power===1?.6:0;
}
const chispasPaves=(px,py)=>{if(chispasEnAire.length<6)chispasEnAire.push({x:px,y:py,t:.16,rot:rand(-.6,.6)+(Math.random()<.5?Math.PI:0)})};
let chispasEnAire=[],pedazosPaves=[],avisosPaves=[];
// Se cae: partido por los impactos (vuelan las dos mitades) o arrancado por una explosión.
function soltarPaves(f,partido,desde){
 const p=f.paves;if(!p||p.caido)return;
 const m=marcoPaves(f);
 p.caido=true;p.partido=partido;p.X=m.X;p.Z=m.Z;p.t=0;p.lado=desde?Math.sign(f.X-desde.X)||1:pick([-1,1]);
 SFX.escudoRoto(panOf(f.X));
 for(let i=0;i<10;i++)spark(p.X,.8,p.Z,5,'#ffe0a0',.4);
 if(partido){
  for(const mitad of[0,1])pedazosPaves.push({X:p.X+(mitad?.12:-.12),Y:.9,Z:p.Z,vx:(mitad?1:-1)*rand(1.4,2.4),vy:rand(2.2,3.4),giro:(mitad?1:-1)*rand(4,8),rot:0,mitad,t:0});
  for(let i=0;i<8;i++)fx.push({k:'chip',X:p.X,Y:rand(.5,1.2),Z:p.Z,vx:rand(-2.5,2.5),vy:rand(1,4),vz:rand(-1,0),r:rand(.02,.05),col:'#59626b',rot:0,vr:rand(-20,20),life:1,max:1});
  avisosPaves.push({X:p.X,Z:p.Z,t:1.1});
 }
 f.alPerderPaves?.(f);
}
function dibujarPaves(f,alfa){
 const p=f.paves;
 if(p.caido){
  if(p.partido)return; // las mitades vuelan aparte
  // Arrancado: queda tirado en el piso, de canto, y se desvanece con el cuerpo.
  const u=window.reducedMotion?1:smooth(p.t*2.5),q=proj(p.X+p.lado*.35*u,0,p.Z),s=q.s;
  const a=f.dead>4.2?clamp((5-f.dead)/.8,0,1):1;
  c.save();c.globalAlpha=a*.95;c.translate(q.x,q.y);c.rotate(p.lado*u*1.45);
  c.drawImage(imagenPaves(),-PAVES.ancho*s/2,-PAVES.alto*s,PAVES.ancho*s,PAVES.alto*s);
  c.restore();return;
 }
 const b=cajaPaves(f),tiembla=p.golpe>0&&!window.reducedMotion?rand(-1,1)*p.golpe*14:0,x=b.x+tiembla,resta=p.hp/p.max;
 spr(GLOW.negro,b.x+b.w/2,b.y+b.h,b.w*1.5,b.h*.16,.8*alfa);
 c.save();c.globalAlpha=alfa;c.drawImage(imagenPaves(),x,b.y,b.w,b.h);
 // Abolladuras brillantes en cada impacto y grietas que crecen con el daño.
 c.fillStyle='#e6eef5';for(const [u,v] of p.abolladuras){c.globalAlpha=alfa*.8;c.fillRect(x+u*b.w-1,b.y+v*b.h-1,2,2)}
 const cuantas=resta<.34?p.grietas.length:resta<.67?3:0;
 if(cuantas){
  c.globalAlpha=alfa*.9;c.lineWidth=Math.max(1,b.w*.03);
  for(let i=0;i<cuantas;i++){
   c.strokeStyle=i%2?'#05070a':'#c7d2dc';c.beginPath();
   for(const [u,v] of p.grietas[i])c.lineTo(x+u*b.w,b.y+v*b.h);c.stroke();
  }
 }
 if(resta<.34){c.globalAlpha=alfa*(.35+.2*Math.sin(time*12));c.strokeStyle='#ff5546';c.lineWidth=2;c.strokeRect(x,b.y,b.w,b.h)}
 // Barra de aguante sobre el escudo mientras lo están castigando.
 if(p.visto>0){
  c.globalAlpha=alfa*clamp(p.visto*2,0,1);c.fillStyle='#050b13cc';c.fillRect(x-1,b.y-9,b.w+2,6);
  c.fillStyle=resta<.34?'#ff5546':resta<.67?'#ffbf57':'#e6eef5';c.fillRect(x,b.y-8,b.w*Math.max(0,resta),4);
 }
 c.restore();
}
function pasoPaves(dt){
 for(const f of foes)if(f.paves){const p=f.paves;p.golpe=Math.max(0,p.golpe-dt);p.visto=Math.max(0,p.visto-dt);if(p.caido)p.t=Math.min(1,p.t+dt)}
 for(const ch of chispasEnAire)ch.t-=dt;
 if(chispasEnAire.length)chispasEnAire=chispasEnAire.filter(ch=>ch.t>0);
 for(const m of pedazosPaves){m.t+=dt;if(m.Y>0){m.vy-=11*dt;m.X+=m.vx*dt;m.Y=Math.max(0,m.Y+m.vy*dt);m.rot+=m.giro*dt;if(m.Y===0){m.vx*=.3;m.giro=0;SFX.impact('metal',panOf(m.X))}}}
 if(pedazosPaves.length)pedazosPaves=pedazosPaves.filter(m=>m.t<4);
 for(const a of avisosPaves)a.t-=dt;
 if(avisosPaves.length)avisosPaves=avisosPaves.filter(a=>a.t>0);
}
function dibujarChispasPaves(){
 if(chispasEnAire.length)add(()=>{for(const ch of chispasEnAire){const u=ch.t/.16;spr(IMG.chispas_rieles,ch.x,ch.y,70*(1.3-u*.3),22,u,ch.rot)}});
 const im=pedazosPaves.length?imagenPaves():null;
 for(const m of pedazosPaves){
  const q=proj(m.X,m.Y,m.Z),s=q.s,w=PAVES.ancho*s/2,h=PAVES.alto*s,a=clamp(4-m.t,0,1);
  c.save();c.globalAlpha=a;c.translate(q.x,q.y);c.rotate(m.rot);
  c.drawImage(im,m.mitad*im.width/2,0,im.width/2,im.height,-w/2,-h/2,w,h);c.restore();
 }
 // «ESCUDO ROTO» sube un momento sobre donde se partió: se entiende sin sonido.
 for(const a of avisosPaves){
  const q=proj(a.X,1.7+(window.reducedMotion?0:(1.1-a.t)*.5),a.Z);
  rotulo(q.x,q.y,'ESCUDO ROTO','#ffbf57',22,clamp(a.t*3,0,1));
 }
}
