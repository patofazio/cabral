'use strict';
window.Ambiente=(()=>{
 let t=0,embers=[],ash=[],soot=0;
 const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function plaza(){return typeof sc!=='undefined'&&sc.img==='plaza'}
 function fondo(){if(typeof c==='undefined'||typeof sc==='undefined')return;
  const shift=viewX-camX*(sc.base-sc.hor)/sc.camH;
  c.save();
  if(plaza()){
   // Hollín va asentándose de forma gradual en la parte baja de la fachada.
   soot=Math.min(.24,stageTime*.001+damageSites.length*.02);
   const g=c.createLinearGradient(0,BY+80,0,BY+520);g.addColorStop(0,'rgba(12,12,14,0)');g.addColorStop(.55,'rgba(12,12,14,'+(soot*.22)+')');g.addColorStop(1,'rgba(10,10,12,'+(soot*.7)+')');
   c.fillStyle=g;c.fillRect(BX+shift,BY+70,BW,480);
   // Paños de bandera: recortes del cielo/plaza movidos por ráfagas, muy sutiles.
   const im=IMG.plaza, flap=Math.sin(t*2.4)*4+Math.sin(t*4.1)*1.5;
   for(const [x,y,w,h] of [[490,136,142,163],[1080,136,140,163]]){
    c.save();c.globalAlpha=.58;c.translate(BX+x*BW/1672+shift,BY+y*BH/941+viewY);c.scale(BW/1672,BH/941);
    c.beginPath();c.moveTo(6,7);c.lineTo(139,73);c.lineTo(136,160);c.lineTo(6,92);c.closePath();c.clip();
    for(let i=0;i<w;i+=4)c.drawImage(im,x+i,y,4,h,i,Math.sin(t*4-i*.052)*i*.035+flap*i/150,4.3,h);
    c.restore();
   }
   // Copa del jacarandá oscila con el viento.
   c.save();c.globalAlpha=.12;c.beginPath();c.rect(BX+1360*BW/1672+shift,BY+160*BH/941,310*BW/1672,165*BH/941);c.clip();c.translate(BX+1515*BW/1672+shift,BY+325*BH/941);c.rotate(Math.sin(t*1.6)*.012);c.drawImage(im,1360,160,310,165,-155*BW/1672,-165*BH/941,310*BW/1672,165*BH/941);c.restore();
  }
  // Columnas vivas en las ubicaciones de fuego ya definidas por escena.
  if(sc.fires&&typeof spr==='function'&&typeof GLOW!=='undefined')for(const [x,y,r] of sc.fires){const pulse=.75+.25*Math.sin(t*10+x);
   for(let i=0;i<5;i++){
    const u=(t*.21+i*.2)%1;
    spr(PUFF.smoke[i%4],x+shift+u*68,y+viewY-u*163,r*(1+u*2),r*(1+u*2),.45*(1-u),u+i);
   }spr(GLOW.calor,x+(Profundidad.activa()?shift:viewX),y+viewY,r*pulse*2,r*pulse*2,.16);}
  // humo y ascuas procedurales en espacio de pantalla, discretos y limitados.
  const desplazamiento=Profundidad.activa()?shift:0;
  for(const p of ash){c.globalAlpha=clamp(p.life/p.max,0,1)*p.a;c.fillStyle=p.fire?'#ff9b47':'#a7a4a0';c.beginPath();c.arc(p.x+desplazamiento,p.y,p.r,0,Math.PI*2);c.fill();}
  ash=ash.filter(p=>p.life>0);c.globalAlpha=1;
  // anillos de lluvia sobre el suelo, excluidos interiores.
  if(sc.id!=='interior'&&sc.sky)for(let i=0;i<5;i++){const x=(i*347+t*19)%1600,y=sc.base+viewY+8+i*5,u=(t*.45+i*.21)%1;c.globalAlpha=(1-u)*.12;c.strokeStyle='#d9e7f5';c.lineWidth=1;c.beginPath();c.ellipse(x,y,3+u*11,1+u*3,0,0,Math.PI*2);c.stroke();}
  c.restore();
 }
 function piso(){if(typeof c==='undefined'||typeof sc==='undefined')return;const y=sc.base+viewY;c.save();
  // sombras de hollín y reflejos tenues en charcos; no invaden el área central.
  c.globalAlpha=.09;c.fillStyle='#111';for(let i=0;i<5;i++){const x=(i*373+t*4)%1700;c.beginPath();c.ellipse(x,y+12+i*4,34+i*4,3,0,0,Math.PI*2);c.fill()}
  if(sc.id!=='interior'&&sc.sky){c.globalAlpha=.08;c.fillStyle='#9eb9dc';for(let i=0;i<4;i++){const x=(i*421+t*11)%1600;c.beginPath();c.ellipse(x,y+19+i*5,25,2,0,0,Math.PI*2);c.fill()}}
  c.restore();
 }
 function paso(dt){dt=Math.min(.05,Math.max(0,dt));t+=dt;if(typeof sc==='undefined')return;
  for(const p of ash){p.x+=p.vx*dt;p.y-=p.vy*dt;p.life-=dt}
  if(embers.length<48&&Math.random()<dt*14){const fire=sc.fires?.[Math.random()*sc.fires.length|0];if(fire)embers.push({x:fire[0]+rand(-fire[2],fire[2]),y:fire[1],vx:rand(-9,9),vy:rand(15,38),r:rand(1,2.5),life:rand(.7,1.7),max:1.7,a:rand(.12,.35),fire:true});}
  if(ash.length<30&&Math.random()<dt*7)ash.push({x:rand(0,1600),y:rand(sc.base,850),vx:rand(-5,5),vy:rand(5,16),r:rand(.7,1.8),life:rand(2,5),max:5,a:rand(.06,.17)});
  ash.push(...embers.splice(0));
 }
 return {fondo,piso,paso};
})();
