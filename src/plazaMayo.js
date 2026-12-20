'use strict';
function crearPlazaMayo({azar,entonar,azul,rosa,plano,trazo,metal,placa,motas,luces,cerca}){
 // Plaza de Mayo. Hojas pinnadas a dos distancias y volantes arrastrados por el viento.
 const palma=mk(760,410,g=>{
  g.translate(160,48);
  trazo(g,'M-160 -46Q-92 30 8 49','#0b191e',22);
  trazo(g,'M-160 -53Q-92 23 8 42','#35403c',3);
  const eje=u=>[12+548*u,48-155*u+278*u*u];
  for(const lado of [1,-1])for(let i=0;i<47;i++){
   const u=(i+azar(0,.61))/48,[x,y]=eje(u),l=(1-u**2)*azar(145,219),a=.2+.38*u+lado*.18;
   const dx=l*a,dy=l*(lado>0?1:.45),w=azar(5,13)*(1-u*.67);
   g.fillStyle=lado>0?['#08151a','#112325','#091b21'][i%3]:['#182830','#122027','#1e3031'][i%3];
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.7+w,y+dy*.18,x+dx,y+dy);
   g.quadraticCurveTo(x+dx*.66-w,y+dy*.23,x,y);g.fill();
   g.lineWidth=.85;g.strokeStyle=i%4?'#36716e55':'#d4986066';g.stroke();
  }
  trazo(g,'M0 58Q290 -42 560 171Q300 -33 0 40Z','#28352f',2,'#0a1216');
 });
 // Bocas de incendio en la vereda. El dibujo usa centímetros desde el pie.
 // Por delante de los cajones y los sacos, incluso con la cámara en los extremos.
 const bocas=[-1,1].map(lado=>({X:lado*5.04,Z:6.25,lado,desde:null}));
 let golpe=-10,sentido=1;
 const rafaga=()=>window.reducedMotion?0:Math.sin(Math.min(1,(stageTime-golpe)/1.4)*Math.PI);
 // Fundición pintada de rojo hace décadas: pintura saltada, óxido y el brillo de la lluvia.
 const hierro=entonar(mk(180,210,g=>{
  g.scale(2,2);g.translate(45,196/2);
  const rojo=g.createLinearGradient(-23,0,23,0);
  ['#3a4450','#5a1f1a','#8a3424','#5e221b','#2a1214','#170c10','#6a3a26'].forEach((color,i)=>rojo.addColorStop(i/6,color));
  const aro=metal(g,-59,29,['#9a5a3c','#561c16','#2a1214','#120a0e']);
  const borde='#0a070b';
  placa(g,-19,-77,38,74,6,rojo,'#0a070b90',1.2);
  for(const x of [-12,-5,3,10])placa(g,x,-31,3,19,1,'#1a0a0c90');
  for(const [y,r] of [[-9,26],[-15,22],[-65,22],[-71,25]]){
   placa(g,-r,y,r*2,7,2,rojo,'#0a070b90',1);placa(g,-r+3,y,2*r-6,.8,0,'#c8d4dc50');
  }
  // Pintura saltada con el hierro gris debajo y chorreaduras de óxido.
  for(let i=0;i<22;i++){
   const x=azar(-17,17),y=azar(-74,-6);
   g.fillStyle=azar()<.5?'#2b2a2c':'#4a2a1e';g.beginPath();g.ellipse(x,y,azar(1,3.4),azar(.8,2.4),azar(0,3),0,TAU);g.fill();
  }
  for(let i=0;i<9;i++){
   const x=azar(-16,16),y=azar(-60,-20),l=azar(8,22),d=g.createLinearGradient(0,y,0,y+l);
   d.addColorStop(0,'#7a3a1aa0');d.addColorStop(1,'#7a3a1a00');g.fillStyle=d;g.fillRect(x,y,1.2,l);
  }
  trazo(g,'M-21 -72Q-20 -90 0 -90Q20 -90 21 -72Z','#0a070b90',1.2,rojo);
  placa(g,-6,-95,12,6,1,'#89584b',borde,1.5);
  placa(g,-39,-56,78,22,3,aro,'#0a070b90',1.2);
  for(const lado of [-1,1]){
   placa(g,lado*29-4,-59,8,28,2,aro,'#0a070b90',1.2);
   placa(g,lado*39-3,-50,6,10,1,'#754137','#0a070b90',1.2);
  }
  for(const [r,color] of [[19,borde],[17,'#9d4831'],[15,'#351c1b'],[11,'#060f18']]){
   g.fillStyle=color;g.beginPath();g.arc(0,-45,r,0,TAU);g.fill();
  }
  for(const [a,b,d] of motas){
   const x=a*34-17,y=-4-b*77;
   if(Math.hypot(x,y+45)>17)placa(g,x,y,1+d*3,.5+d,0,d>.56?'#c8d8e655':'#0e070ac0');
  }
 }),{luz:.95,color:.8,frio:.4,calido:.4,suave:1,grano:50});
 const tapa=entonar(mk(64,64,g=>{
  g.translate(32,32);
  g.fillStyle=metal(g,-30,60,['#a4644a','#5e2018','#2a1012']);g.beginPath();g.arc(0,0,29,0,TAU);g.fill();
  trazo(g,'M-15 0L-8 -14H8L15 0L8 14H-8Z','#1a0a0c',3,'#6a3a2e');
  trazo(g,'M-12 -2L-7 -11H6','#c8b4a0',1.6);
 }),{luz:.85,color:.7,frio:.4,calido:.3,suave:.6});
 function abrir(b){
  b.desde=stageTime;
  const pan=panOf(b.X);
  SFX.impact('metal',pan);SFX.fuga(pan);
 }
 function agua(b,t,suelo){
  // Boquilla a 45 cm, trayectoria en metros y aceleración de la gravedad.
  const edad=window.reducedMotion?6:stageTime-b.desde;
  const presion=Math.exp(-Math.max(0,edad-.88)*1.5),vx=.58+1.3*presion,vy=.32+3.15*presion;
  const fin=(vy+Math.sqrt(vy*vy+2*9.81*.45))/9.81;
  const punto=u=>proj(b.X-b.lado*vx*u,.45+vy*u-4.905*u*u,b.Z-.57*u);
  const pie=punto(fin),s=pie.s,radio=Math.min(1,edad*.47)*s;
  if(suelo){
   if(edad<fin)return;
   const charco=proj(b.X-b.lado*.57,0,b.Z-.21);
   spr(azul,charco.x,charco.y,radio*2.3,radio*.43,.5);
   for(let i=0;i<4;i++){
    const u=(t*1.13+i*.25)%1;
    c.beginPath();c.ellipse(pie.x,pie.y,u*radio*.64,u*radio*.15,0,0,TAU);
    c.strokeStyle='rgba(185,223,238,'+(.46*(1-u))+')';c.lineWidth=1.4;c.stroke();
   }
   return;
  }
  // El chorro se abre en abanico y pierde cohesión al alejarse de la boca.
  const tramo=Math.min(fin,edad);
  c.save();c.lineCap='round';
  for(let i=0;i<7;i++){
   const [a,d,k]=motas[i];
   c.beginPath();
   for(let j=0;j<=16;j++){
    const u=tramo*j/16,p=punto(u),amplitud=u*s*(.08+.22*presion);
    c.lineTo(p.x+amplitud*(a-.5+.09*Math.sin(t*25+j*2+i)),p.y+amplitud*(d-.5+.16*Math.sin(t*21+j+i)));
   }
   c.strokeStyle=i%2?'#c6e6f973':'#719dab70';c.lineWidth=s*(.008+.011*presion)*(1+2*k);c.stroke();
  }
  for(const [a,d,k,v] of motas){
   const u=((t*(1.1+.2*k)+a)%1)*tramo,p=punto(u),ancho=u*s*(.12+.38*presion);
   const x=p.x+(d-.5)*ancho,y=p.y+(k-.5)*ancho;
   line(x,y,x-b.lado*vx*2,y+(9.81*u-vy)*1.7,v>.5?'#dfedffb3':'#a9c6db8c',.6+v*1.65);
  }
  c.restore();
  if(!window.reducedMotion&&edad>=fin){
   spr(PUFF.water[1],pie.x,pie.y-7,s*(.27+presion*.56),s*(.12+presion*.28),.56);
   for(let j=0;j<17;j++){
    const [a,d,k]=motas[j],v=(t*(1.8+k)+a)%1;
    const h=(.05+.17*d)*(1+presion);
    const x=pie.x+s*(k-.5)*v*.58,y=pie.y-4*v*(1-v)*h*s;
    line(x,y,x+1,y+3,'#c3e8ffbd',1.4);
   }
  }
 }
 const mayo={
  guardar:()=>bocas.map(b=>b.desde===null?null:stageTime-b.desde),
  restaurar(edades){
   if(Array.isArray(edades))bocas.forEach((b,i)=>b.desde=cantidadValida(edades[i])?stageTime-edades[i]:null);
  },
  iniciar(n){if(n===1){golpe=-10;for(const b of bocas)b.desde=null}},
  impacto(px,py){
   for(const b of bocas){
    if(b.desde!==null)continue;
    const p=proj(b.X,.45,b.Z);
    if(Math.abs(px-p.x)<.39*p.s&&Math.abs(py-p.y)<.19*p.s){abrir(b);return true}
   }
   return false;
  },
  onda(X,Y,Z,r){
   golpe=stageTime;sentido=X>0?-1:1;
   for(const b of bocas)if(b.desde===null&&cerca(proj(b.X,.45,b.Z),X,Y,Z,r))abrir(b);
  },
  luz:[4,21,7],tono:'#32132c28',brillos:[179,431,655,919,1210,1440],
  fondo(t,dx){
   luces(dx,[[800,200,170,155,.39],[800,327,1110,252,.34,rosa],[452,304,352,300,.24,rosa],
    [1131,304,352,300,.24,rosa],[180,335,150,190,.41],[1440,309,166,187,.41]]);
  },
  piso(t,dx,y){
   add(()=>{for(const x of [534,800,1067])spr(rosa,x+dx,y+75,190,391,.23)});
   for(const b of bocas){
    const p=proj(b.X,0,b.Z);spr(GLOW.negro,p.x,p.y,p.s*1.2,p.s*.28,.88);
    if(b.desde!==null)agua(b,t,true);
   }
   const viento=rafaga();
   for(const [a,b,k] of motas.slice(0,12)){
    const u=(a+t*(.071+k*.04))%1,p=proj(u*28-14,0,6+10*b),v=Math.sin(23*u+4*k);
    if(p.x<0||p.x>1600)continue;
    spr(GLOW.negro,p.x,p.y,p.s*.48,p.s*.11,.36);
    c.save();c.translate(p.x+sentido*90*viento,p.y-(v*v*.28+viento*k*.67)*p.s);c.scale(p.s/100,p.s/100);c.rotate(v*.8+viento*4);
    c.scale(1,Math.cos(41*u));c.globalAlpha=.69;c.fillStyle='#cebca2';c.fillRect(-11,-7,22,14);
    c.fillStyle='#563536';c.fillRect(-9,-5,17,3);c.fillRect(-9,0,11,1);c.restore();
   }
  },
  frente(t){
   for(const b of bocas){
    const p=proj(b.X,0,b.Z);
    c.save();c.translate(p.x,p.y);c.scale(p.s/100,p.s/100);
    c.drawImage(hierro,-45,-98,90,105);
    if(b.desde===null)c.drawImage(tapa,-15,-60,30,30);
    else{
     const edad=stageTime-b.desde;
     if(!window.reducedMotion&&edad<.55){
      c.save();c.translate(-b.lado*100*edad,Math.min(-8,-45-105*edad+490*edad*edad));c.rotate(edad*16);c.drawImage(tapa,-14,-14,28,28);c.restore();
     }
    }
    c.restore();
    if(b.desde!==null)agua(b,t,false);
   }
   for(const lado of [-1,1]){
    for(const i of [0,1]){
     const p=plano(800+lado*(920+56*i),i?-43:-8,8.4+2*i);
     c.save();c.translate(p.x,p.y);c.scale(-lado*(i?.95:.71),i?.76:.91);
     c.rotate(.03*Math.sin(1.3*t+lado+i)+(i?-.17:.11)+rafaga()*.085*sentido*lado);c.drawImage(palma,-160,-48);c.restore();
    }
   }
  }
 };

 return {mayo};
}
