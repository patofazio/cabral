'use strict';
/* Pavés: escudo balístico que lleva un soldado de asalto. Frena de frente las balas que no pasan por
   encima, se abolla con cada impacto y se parte si recibe suficiente daño. Una explosión cercana
   se lo arranca de las manos. La munición perforante lo atraviesa como a una cobertura.
   Medidas en metros. Lo usan las misiones; cualquier soldado puede llevar uno. */
// Arte de Nano Banana (paves_legion, 104 × 200). El ancho sale de su proporción.
const PAVES={ancho:1.34*104/200,alto:1.34,hp:20};
let pavesTono=null;
// Un poco más oscuro que el arte, como el resto de la Legión bajo la lluvia.
const imagenPaves=()=>pavesTono??=mk(IMG.paves_legion.width,IMG.paves_legion.height,g=>{g.filter='brightness(.82) saturate(.9)';g.drawImage(IMG.paves_legion,0,0)});
function darPaves(f){f.paves={hp:PAVES.hp,max:PAVES.hp,caido:false,golpe:0,abolladuras:[]}}
// Rectángulo en el mundo: apoyado en el piso cuando el soldado se agacha, levantado al correr.
function marcoPaves(f){
 const p=f.paves;if(p.caido)return null;
 const y0=clamp(f.h-.78,.04,.16),X=f.X+.04,Z=f.Z-.34;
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
 p.hp-=dm*power;p.golpe=.16;if(p.abolladuras.length<10)p.abolladuras.push([(px-b.x)/b.w,(py-b.y)/b.h]);
 hitFx('metal',X,Y,b.Z-.1);SFX.impact('metal',panOf(X));if(Math.random()<.2)SFX.ricochet(panOf(X));
 chispasPaves(px,py);stat.hits++;hit=.1;marca='impacto';
 if(f.st==='bloqueo'||f.st==='plant')f.tm=Math.max(f.tm,.25); // fuego de supresión: tarda en volver a asomarse
 if(p.hp<=0)soltarPaves(f,true);
 return pk.perfora&&power===1?.6:0;
}
const chispasPaves=(px,py)=>{if(chispasEnAire.length<6)chispasEnAire.push({x:px,y:py,t:.16,rot:rand(-.6,.6)+(Math.random()<.5?Math.PI:0)})};
let chispasEnAire=[];
// Se cae: partido por los impactos o arrancado por una explosión.
function soltarPaves(f,partido,desde){
 const p=f.paves;if(!p||p.caido)return;
 p.caido=true;p.partido=partido;p.X=f.X+.04;p.Z=f.Z-.34;p.t=0;p.lado=desde?Math.sign(f.X-desde.X)||1:pick([-1,1]);
 SFX.impact('metal',panOf(f.X));SFX.armor();
 for(let i=0;i<6;i++)spark(p.X,.8,p.Z,4,'#ffe0a0',.35);
}
function dibujarPaves(f,alfa){
 const p=f.paves;
 if(p.caido){
  // Queda tirado en el piso, de canto, y se desvanece con el cuerpo.
  const u=window.reducedMotion?1:smooth(p.t*2.5),q=proj(p.X+p.lado*.35*u,0,p.Z),s=q.s;
  const a=f.dead>4.2?clamp((5-f.dead)/.8,0,1):1;
  c.save();c.globalAlpha=a*.95;c.translate(q.x,q.y);c.rotate(p.lado*u*1.45);
  const im=imagenPaves();
  if(p.partido)c.drawImage(im,0,0,im.width,im.height*.56,-PAVES.ancho*s/2,-PAVES.alto*s*.56,PAVES.ancho*s,PAVES.alto*s*.56);
  else c.drawImage(im,-PAVES.ancho*s/2,-PAVES.alto*s,PAVES.ancho*s,PAVES.alto*s);
  c.restore();return;
 }
 const b=cajaPaves(f),tiembla=p.golpe>0&&!window.reducedMotion?rand(-1,1)*p.golpe*14:0;
 spr(GLOW.negro,b.x+b.w/2,b.y+b.h,b.w*1.5,b.h*.16,.8*alfa);
 c.save();c.globalAlpha=alfa;c.drawImage(imagenPaves(),b.x+tiembla,b.y,b.w,b.h);
 // Abolladuras de esta pelea, y el rojo del daño cuando está por partirse.
 c.fillStyle='#d9e2ea';for(const [u,v] of p.abolladuras){c.globalAlpha=alfa*.7;c.fillRect(b.x+u*b.w-1,b.y+v*b.h-1,2,2)}
 if(p.hp<p.max*.35){c.globalAlpha=alfa*(.25+.15*Math.sin(time*12));c.strokeStyle='#ff5546';c.lineWidth=2;c.strokeRect(b.x+tiembla,b.y,b.w,b.h)}
 c.restore();
}
function pasoPaves(dt){
 for(const f of foes)if(f.paves){const p=f.paves;p.golpe=Math.max(0,p.golpe-dt);if(p.caido)p.t=Math.min(1,p.t+dt)}
 for(const ch of chispasEnAire)ch.t-=dt;
 if(chispasEnAire.length)chispasEnAire=chispasEnAire.filter(ch=>ch.t>0);
}
function dibujarChispasPaves(){
 if(chispasEnAire.length)add(()=>{for(const ch of chispasEnAire){const u=ch.t/.16;spr(IMG.chispas_rieles,ch.x,ch.y,70*(1.3-u*.3),22,u,ch.rot)}});
}
