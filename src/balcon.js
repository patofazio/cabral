'use strict';
function crearBalcon({entonar,azul,rosa,trazo,metal,placa,luces,tiempo,roturas,cerca,cristal}){
 // Balcón del Cabildo. Banderolas de gala sobre las columnas y reflectores en la plaza.
 const pano=mk(430,260,g=>{
  for(const [y,colores] of [[90,['#0c1c35','#3d739d','#102a44']],[45,['#53667a','#e4d9c4','#596576']],[0,['#113051','#5288aa','#122943']]]){
   g.save();g.translate(0,y-65);
   const tela=g.createLinearGradient(0,0,398,80);
   for(let i=0;i<=12;i++)tela.addColorStop(i/12,colores[i%3]);
   trazo(g,'M0 25Q225 224 425 -145L426 -48Q247 308 0 90Z','#101726',2,tela);
   trazo(g,'M0 75Q220 287 425 -72','#fbd8ab40',4);
   if(y===90)trazo(g,'M0 90Q247 308 426 -48','#c48b42',5);
   g.restore();
  }
 });
 // Cada haz sale de un reflector de la plaza. El trípode apoya en el
 // piso del mundo y la cabeza sigue el punto iluminado, incluso en FPV.
 const focos=[-1,1].map(lado=>({lado,X:lado*8.23,Y:1.27,Z:12.7,danos:0}));
 const carcasa=entonar(mk(180,152,g=>{
  g.translate(89,76);g.scale(2,2);
  const acero=metal(g,-25,50,['#a09978','#5b625d','#252e32','#0c121a','#403a2d']);
  trazo(g,'M-30 -12L-13 -24H18V24H-13L-30 12Z','#0b0e15',2,acero);
  placa(g,-34,-11,8,22,2,'#30373a','#0b1018',2);
  for(const x of [-22,-16,-10,-4]){
   placa(g,x,-10,3,18,1,'#0a1118');
   placa(g,x,-10,1,18,0,'#909585');
  }
  placa(g,-12,11,16,5,.5,'#bc8531');
  trazo(g,'M-14 -23L-10 -30H7L10 -23','#191d21',4);
  trazo(g,'M-14 -24L-10 -31H7L10 -24','#8a8777',1.3);
  for(const [x,w,h,color] of [[13,19,29,'#090e18'],[15,19,28,acero],[18,18,27,'#a29978'],[19,17,26,'#171d23'],[20,14,23,'#090d12']]){
   g.fillStyle=color;g.beginPath();g.ellipse(x,0,w,h,0,0,TAU);g.fill();
  }
  for(let j=0;j<10;j++){
   const a=j*TAU/10;
   placa(g,18+15*Math.cos(a),24*Math.sin(a),1.8,1.8,.8,'#bfbdae');
  }
 }),{luz:.88,color:.72,frio:.42,calido:.3,suave:.8,grano:40});
 const base=entonar(mk(164,218,g=>{
  g.translate(82,10);g.scale(2,2);
  for(const [x,y] of [[4,80],[-32,86],[28,93]]){
   const barra='M0 29L'+x+' '+y;
   trazo(g,barra,'#0a1014',9);trazo(g,barra,'#6c6655',4);trazo(g,barra,'#24272d',2);
   placa(g,x-7,y-2,14,6,2,'#111620','#050912',1);
  }
  trazo(g,'M-17 59L17 63','#17161b',4);
  placa(g,-8,16,16,30,3,metal(g,16,30,['#616357','#202328','#aa762b','#201c1a']),'#0b0f13',2);
  trazo(g,'M-18 1V17Q-17 28 2 26H17V8','#0b1117',9);
  trazo(g,'M-18 1V17Q-17 28 2 26H17V8','#786f56',3);
 }),{luz:.85,color:.7,frio:.4,calido:.3,suave:.8,grano:30});
 const posicion=f=>proj(f.X,f.Y,f.Z);
 function golpear(f){
  if(f.danos===2)return false;
  f.danos++;f.desde=stageTime;
  if(f.danos===1)roturas.romper(f.X,f.Y,f.Z,true,true);
  else{
   SFX.impact('metal',panOf(f.X));
   if(!window.reducedMotion)hitFx('metal',f.X,f.Y,f.Z);
  }
  return true;
 }
 function barrido(f,t){
  // Los haces convergen en la última oleada y se cruzan durante el duelo.
  const z=9.95+1.65*Math.cos(t*.53+f.lado),amplitud=round===3||boss?5.2:3.4;
  return proj(f.lado*(3.9+amplitud*Math.sin(t*.47+f.lado)),0,z);
 }
 function dibujarFoco(f,t){
  const a=posicion(f),p=barrido(f,t),edad=stageTime-f.desde;
  const tam=a.s/71,dir=-f.lado;
  const giro=f.danos===2?1.25*(window.reducedMotion?1:smooth(edad/.32)):
   f.danos===1?.55:Math.atan2(p.y-a.y,Math.max(55,dir*(p.x-a.x)));
  spr(GLOW.negro,a.x,a.y+90*tam,134*tam,46*tam,.92);
  c.save();c.translate(a.x,a.y);c.scale(dir*tam,tam);
  c.drawImage(base,-41,-5,82,109);
  c.rotate(giro);
  c.drawImage(carcasa,-44.5,-38,90,76);
  c.translate(20,0);
  if(!f.danos){
   c.fillStyle='#ceeaff';c.beginPath();c.ellipse(0,0,13,22,0,0,TAU);c.fill();
   add(()=>{spr(GLOW.azul,0,0,64,86,.86);spr(azul,0,0,156,144,.42)});
  }else{
   c.beginPath();c.ellipse(0,0,13,22,0,0,TAU);c.clip();spr(roturas.grieta,0,0,43,63);
  }
  c.restore();
  if(f.danos&&!window.reducedMotion&&edad<2)spr(PUFF.smoke[1],a.x+edad*17,a.y-edad*43,67,80,.64*(1-edad/2),edad);
 }
 const alto={
  objetos:focos.map(f=>[f.Z,()=>dibujarFoco(f,tiempo()),f]),
  guardar:()=>focos.map(f=>f.danos),
  restaurar(danos){
   if(Array.isArray(danos))focos.forEach((f,i)=>{f.danos=[1,2].includes(danos[i])?danos[i]:0;f.desde=stageTime-3});
  },
  iniciar(n){if(n===1)for(const f of focos)f.danos=0},
  impacto(px,py){
   for(const f of focos){
    const p=posicion(f);
    if(Math.hypot(px-p.x,py-p.y)<p.s*.48)return golpear(f);
   }
   return false;
  },
  onda(X,Y,Z,r){
   for(const f of focos)if(cerca(posicion(f),X,Y,Z,r))golpear(f);
  },
  luz:[-9,27,11],tono:'#11173126',brillos:[280,626,900,1340],
  fondo(t,dx){
   luces(dx,[[800,203,250,245,.32],[800,106,1130,268,.22,rosa]]);
  },
  piso(t){
   add(()=>{
    for(const f of focos){
     if(f.danos)continue;
     const a=posicion(f),p=barrido(f,t),largo=Math.hypot(a.x-p.x,p.y-a.y);
     c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(a.x-p.x,p.y-a.y));
     spr(cristal,0,largo*.64,226,largo*1.32,.43);c.restore();
     spr(azul,p.x,p.y,4*p.s,2*p.s,.56);
     spr(azul,a.x,a.y+113,76,153,.41);
    }
   });
  },
  frente(t,ox){
   for(const lado of [-1,1]){
    c.save();c.translate(800+lado*882+ox,-49+viewY*1.7);c.scale(-lado,1+.024*Math.sin(1.7*t+lado));
    c.drawImage(pano,0,0);c.restore();
   }
  }
 };
 return {alto};
}
