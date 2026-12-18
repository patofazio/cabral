'use strict';
function crearCongreso({azar,entonar,ambar,azul,turquesa,violeta,plano,trazo,metal,placa,motas,luces,tiempo,roturas,cerca,local,cristal,sol}){
 // Plaza del Congreso. Ramas en escorzo y racimos de jacarandá.
 const gajos=[];
 const rama=mk(770,670,g=>{
  g.translate(90,70);
  g.lineCap='round';
  function ramita(x,y,ang,l,r,g){
   const dx=Math.cos(ang)*l,dy=Math.sin(ang)*l;
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.43,y+dy*.57+11,x+dx,y+dy);
   g.lineWidth=r;g.strokeStyle='#090912';g.stroke();
   g.lineWidth=r*.24;g.strokeStyle='#614458';g.stroke();
   if(r>2){
    for(const a of [-.62,.03,.56]){
     const dibujar=ctx=>ramita(x+dx,y+dy,ang+a+azar(-.21,.21),l*azar(.56,.72),r*.52,ctx);
     if(r<15)dibujar(g);
     else{
      // Cada bifurcación principal tiene su propia máscara. Las balas pasan entre las hojas.
      const im=mk(770,670,ctx=>{ctx.translate(90,70);ctx.lineCap='round';dibujar(ctx)});
      // Conservar sólo la zona ocupada por el gajo y su máscara de un bit.
      const pix=im.getContext('2d').getImageData(0,0,770,670).data;
      const alfa=new Uint8Array(Math.ceil(770*670/8));
      let x0=770,y0=670,x1=0,y1=0;
      for(let j=0;j<770*670;j++){
       const a=pix[j*4+3];if(!a)continue;
       if(a>32)alfa[j>>3]|=1<<(j&7);
       const u=j%770,v=Math.floor(j/770);
       x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v);
      }
      const recorte=mk(x1-x0+1,y1-y0+1,ctx=>ctx.drawImage(im,-x0,-y0));
      gajos.push({im:recorte,alfa,x0,y0,x:x+dx-650,y:y+dy-10,roto:false});
     }
    }
    return;
   }
   for(let j=0;j<26;j++){
    const u=azar(-1,1),v=azar(-1,1);
    g.fillStyle=['#09161b','#202233','#182527','#37304b'][j%4];
    g.beginPath();g.ellipse(x+dx+u*31,y+dy+v*19,azar(5,14),azar(1,4),ang+u+v,0,TAU);g.fill();
   }
   if(azar(0,1)<.38)return;
   for(let j=0;j<64;j++){
    const u=azar(-1,1),v=azar(-1,1),a=x+dx+u*(23-v*8),b=y+dy+v*24+14;
    g.fillStyle=['#1b1426','#2e2244','#463462','#5f4a84','#8a6eae'][Math.floor(azar(0,4.99))];
    g.beginPath();g.ellipse(a,b,azar(2,6),azar(1,3),1.5-u,0,TAU);g.fill();
   }
  }
  ramita(650,10,2.84,210,25,g);ramita(617,12,2.14,145,15,g);
 });
 // La copa queda en contraluz del cielo y recibe el resplandor del incendio por abajo.
 const tonoCopa={luz:.86,color:.8,frio:.38,calido:.3,suave:1.1};
 entonar(rama,tonoCopa);for(const gajo of gajos)entonar(gajo.im,tonoCopa);
 const origen=()=>plano(1735,-50,8.6);
 const viento=t=>.013*Math.sin(t*1.4)+.008*Math.sin(t*2.2);
 function desgajar(g,x,y){
  g.roto=true;g.desde=stageTime;g.ax=x;g.ay=y;
  SFX.impact('madera',.68);
  return true;
 }
 const plaza={
  iniciar(n){if(n===1)for(const g of gajos)g.roto=false},
  impacto(px,py){
   const q=local(origen(),px,py,viento(tiempo()));
   const x=Math.floor(q.x/.94+740),y=Math.floor(q.y/.78+80);
   if(x<0||x>=770||y<0||y>=670)return false;
   const bit=y*770+x;
   for(let j=gajos.length-1;j>=0;j--){
    const g=gajos[j];
    if(!g.roto&&(g.alfa[bit>>3]&(1<<(bit&7))))return desgajar(g,q.x,q.y);
   }
   return false;
  },
  onda(X,Y,Z,r){
   const p=origen();
   for(const g of gajos){
    const x=g.x*.94,y=g.y*.78;
    if(!g.roto&&cerca({...p,x:p.x+x,y:p.y+y},X,Y,Z,r))desgajar(g,x,y);
   }
  },
  luz:[-1,26,8],tono:'#15132b30',brillos:[260,440,646,960,1190,1300],
  fondo(t,dx){
   luces(dx,[[800,120,470,265,.29,turquesa],[800,385,610,260,.17],[1420,284,376,282,.24,violeta],
    [646,416,130,130,.39],[960,416,130,130,.39]]);
   for(const [a,b,k,d] of motas){
    const u=(a+t*(.063+.09*d))%1,p=plano(1640-b*640-u*680,105+u*475,7+15*k);
    c.save();c.translate(p.x+51*Math.sin(11*u+a),p.y+19*Math.sin(u*15+b));c.rotate(u*16+k*9);
    c.globalAlpha=.9*Math.sin(u*Math.PI);c.fillStyle=d>.45?'#9a7ec0':'#64508c';
    c.beginPath();c.ellipse(0,0,2+6*(1-k),.7+2*Math.abs(Math.sin(u*21)),0,0,TAU);c.fill();c.restore();
   }
  },
  piso(){
   const cantidad=round*13+gajos.filter(g=>g.roto).length*5;
   c.save();c.globalAlpha=.75;
   for(let i=0;i<cantidad;i++){
    const [a,b,k]=motas[i],p=proj(a*12-4,0,6+15*b);
    c.fillStyle=k>.5?'#9e82c2':'#6c5490';c.beginPath();
    c.ellipse(p.x,p.y,.045*p.s,.014*p.s,k-.5,0,TAU);c.fill();
   }
   c.restore();
  },
  frente(t){
   const p=origen();
   c.save();c.translate(p.x,p.y);c.rotate(viento(t));
   c.drawImage(rama,-740*.94,-80*.78,770*.94,670*.78);
   for(const g of gajos){
    const x=(g.x0-740)*.94,y=(g.y0-80)*.78,w=g.im.width*.94,h=g.im.height*.78;
    if(!g.roto){c.drawImage(g.im,x,y,w,h);continue}
    const edad=stageTime-g.desde;if(window.reducedMotion||edad>1.9)continue;
    c.save();
    if(edad<.56){
     c.globalAlpha=1-smooth(edad/.56);
     c.translate(g.ax-42*edad,g.ay+530*edad*edad);c.rotate(-edad*.67);
     c.drawImage(g.im,x-g.ax,y-g.ay,w,h);
    }
    for(const [a,b,k] of motas.slice(0,36)){
     const u=edad/(1.1+.8*k);if(u>=1)continue;
     c.globalAlpha=.95*(1-u*u);c.fillStyle=k>.5?'#9e82c2':'#6c5490';
     c.beginPath();c.ellipse(g.ax+(a-.65)*340*u,g.ay+(b-.7)*181*u+420*u*u,6,2,a*9+u*12,0,TAU);c.fill();
    }
    c.restore();
   }
   c.restore();
  }
 };

 // Salón. Arañas de bronce con caireles y haces de luz filtrada por los vitrales.
 // Bronce dorado con caireles de cristal. Las cuentas toman el color de las velas
 // de un lado y el azul de los vitrales del otro.
 const crearArana=encendida=>mk(460,540,g=>{
  g.scale(2,2);g.translate(115,0);g.lineCap='round';g.lineJoin='round';
  const oro=metal(g,40,210,['#6a4020','#2a1408','#b88a48','#3e220e','#a87e40','#2a170c']);
  const sombra='#140b08';
  function prisma(x,y,l,a=0){
   g.save();g.translate(x,y);g.rotate(a);
   const p=new Path2D('M0 0L'+(l*.22)+' '+(l*.32)+'L0 '+l+'L'+(-l*.22)+' '+(l*.32)+'Z');
   const d=g.createLinearGradient(-l*.22,0,l*.22,l);
   d.addColorStop(0,'#ffffff');d.addColorStop(.35,encendida?'#ffe2a6':'#9fb4c8');d.addColorStop(.7,'#6e8eb4');d.addColorStop(1,'#fff4d8');
   g.fillStyle=d;g.fill(p);g.strokeStyle='#2a1c14a0';g.lineWidth=.5;g.stroke(p);g.restore();
  }
  function cuentas(x0,y0,x1,y1,caida,n){
   for(let k=0;k<=n;k++){
    const u=k/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u+Math.sin(u*Math.PI)*caida;
    g.fillStyle='#2a1c14';g.beginPath();g.arc(x,y,1.5,0,TAU);g.fill();
    g.fillStyle=k%3?(encendida?'#ffe0a0':'#b8c8d8'):'#a6c4ec';g.beginPath();g.arc(x-.3,y-.3,1.05,0,TAU);g.fill();
   }
  }
  // Cadena, florón y vástago torneado.
  trazo(g,'M0 0V60',sombra,5);trazo(g,'M0 0V60','#8a6a40',2);
  for(let y=6;y<60;y+=7){g.strokeStyle='#c99a52';g.lineWidth=1;g.beginPath();g.ellipse(0,y,1.8,3.2,0,0,TAU);g.stroke()}
  const vastago='M-3 60H3L6 74Q12 84 6 94L4 110Q14 122 5 136L4 150Q16 164 6 180L5 192H-5L-6 180Q-16 164 -4 150L-5 136Q-14 122 -4 110L-6 94Q-12 84 -6 74Z';
  const torneado=g.createLinearGradient(-16,0,16,0);
  ['#2a1608','#6a4220','#f2d08a','#a8722e','#3a2010','#1a0c06','#7a5228'].forEach((k,i)=>torneado.addColorStop(i/6,k));
  trazo(g,vastago,sombra,3,torneado);
  // Corona de caireles bajo el florón.
  trazo(g,'M-26 70Q0 60 26 70L22 76Q0 68 -22 76Z',sombra,1.5,oro);
  for(let i=0;i<9;i++){const x=-22+i*5.5;prisma(x,74+Math.abs(x)*-.05,11+(i%2)*4)}
  for(const lado of [-1,1]){
   g.save();g.scale(lado,1);
   for(const r of [92,57,25]){
    const h=138+(92-r)*.51;
    const brazo='M0 194C'+r+' 219 '+(r+9)+' '+(h+50)+' '+r+' '+(h+9);
    trazo(g,brazo,sombra,8);trazo(g,brazo,oro,4.5);
    g.save();g.translate(-.6,-1.2);trazo(g,brazo,'#f6dc9cb0',1.1);g.restore();
    // Voluta bajo cada brazo.
    trazo(g,'M'+(r*.55)+' '+(h+38)+'q-8 8 -2 14q6 3 6 -3',sombra,3);trazo(g,'M'+(r*.55)+' '+(h+38)+'q-8 8 -2 14q6 3 6 -3','#c99a52',1.2);
    // Guirnalda desde la corona hasta el platillo.
    cuentas(lado>0?6:6,78,r,h+4,22+r*.12,Math.round(8+r*.12));
    g.save();g.translate(r,h);
    trazo(g,'M-13 0H13Q12 6 5 10H-5Q-12 6 -13 0Z',sombra,1.6,oro);
    prisma(-9,8,9);prisma(0,10,12);prisma(9,8,9);
    const vela=g.createLinearGradient(-3,0,3,0);
    vela.addColorStop(0,'#c8b48c');vela.addColorStop(.4,'#fbf1da');vela.addColorStop(1,'#9c8a68');
    placa(g,-3.2,-19,6.4,19,1,vela,'#2a1c14',.6);
    if(encendida){
     const llama=g.createLinearGradient(0,-38,0,-19);llama.addColorStop(0,'#ffb04c');llama.addColorStop(.6,'#fff3c8');llama.addColorStop(1,'#ffe6a0');
     trazo(g,'M0 -19Q-6 -24 .6 -37Q6 -24 0 -19Z','#c86a1c',.6,llama);
    }else{g.fillStyle='#1a1410';g.fillRect(-.6,-23,1.2,4)}
    g.restore();
   }
   // Cuentas entre brazos vecinos.
   cuentas(25,155,57,145,10,6);cuentas(57,149,92,142,12,7);
   g.restore();
  }
  // Copa de cristal y pendiente final.
  const copa=new Path2D('M-30 192H30Q28 216 6 226L0 236L-6 226Q-28 216 -30 192Z');
  const vidrio=g.createLinearGradient(-30,192,30,236);
  vidrio.addColorStop(0,'#fff6e0d0');vidrio.addColorStop(.3,encendida?'#e6b06690':'#6c86a890');vidrio.addColorStop(.6,'#3a4a6890');vidrio.addColorStop(1,'#f6dcaac0');
  g.fillStyle=vidrio;g.fill(copa);g.strokeStyle=sombra;g.lineWidth=1.4;g.stroke(copa);
  trazo(g,'M-31 192H31',sombra,4);trazo(g,'M-31 192H31',oro,2.2);
  for(let i=0;i<11;i++){const x=-25+i*5;prisma(x,195+Math.abs(x)*-.1,10+((i+1)%2)*5)}
  prisma(0,234,22);
 });
 const tonoArana={luz:.95,color:.85,frio:.28,calido:.22,suave:.8};
 const arana=entonar(crearArana(true),tonoArana),apagada=entonar(crearArana(false),tonoArana);
 const lamparas=[{lado:-1,n:0},{lado:1,n:0}];
 const suspension=a=>plano(800+a.lado*650,73,7);
 function giro(a,t){
  const edad=stageTime-a.desde;
  return .011*Math.sin(t*1.32+a.lado)+(a.n===1&&!window.reducedMotion?a.lado*.18*Math.sin(10*edad)*Math.exp(-edad*2):0);
 }
 function golpear(a,p){
  a.n++;a.desde=stageTime;
  const x=worldX(p.x,7),y=worldY(p.y+140,7);
  roturas.romper(x,y,7,a.n===2);
  SFX.impact('metal',panOf(x));
  if(a.n===2&&!window.reducedMotion)puff('dust',x,.12,7,{r:.35,gr:1.6,life:.78,a:.4,vy:.6,espera:.83});
  return true;
 }
 const interior={
  iniciar(n){if(n===1)for(const a of lamparas)a.n=0},
  impacto(px,py){
   for(const a of lamparas){
    if(a.n===2)continue;
    const p=suspension(a),{x,y}=local(p,px,py,giro(a,tiempo()));
    if((Math.abs(x)<13&&y>14&&y<221)||(Math.abs(x)<92&&y>111-Math.abs(x)*.32&&y<203-Math.abs(x)*.42))return golpear(a,p);
   }
   return false;
  },
  onda(X,Y,Z,r){
   for(const a of lamparas){
    const p=suspension(a);
    if(a.n<2&&cerca({...p,y:p.y+140},X,Y,Z,r))golpear(a,p);
   }
  },
  luz:[0,26,10],tono:'#29142220',brillos:[413,521,694,908,1080,1185],
  fondo(t,dx){
   luces(dx,[[800,244,521,296,.46,azul],[800,245,193,174,.55],[515,432,145,133,.49],[1085,432,145,133,.49]]);
   c.save();c.translate(800+dx,viewY+236);
   add(()=>{
    for(const x of [-161,-61,0,61,161]){
     c.save();c.translate(x,0);c.rotate(.42+x*.0006-(round-1)*.15);
     spr(x?cristal:sol,0,206,x?172:120,432,x?.32+.055*round:.44-.07*round);c.restore();
    }
   });c.restore();
   for(const [a,b,k,d] of motas){
    const u=(t*.05*d+b)%1,p=plano(371+704*a+30*Math.sin(t*.7+d*7),535-345*u,8+15*k);
    c.globalAlpha=.72*Math.sin(Math.PI*u);c.fillStyle='#ffebc0';c.fillRect(p.x,p.y,3-k*2,3-k*2);
   }
   c.globalAlpha=1;
  },
  frente(t){
   for(const a of lamparas){
    const p=suspension(a),edad=stageTime-a.desde;
    if(a.n===2&&(window.reducedMotion||edad>.86))continue;
    c.save();c.translate(p.x,p.y);
    if(a.n===2){
     c.translate(a.lado*edad*62,630*edad*edad+140);c.rotate(a.lado*edad*2);c.translate(0,-140);
     c.globalAlpha=1-smooth((edad-.46)/.4);
    }else{
     c.rotate(giro(a,t));
     line(0,-115,0,28,'#281e17',7);line(-2,-115,-2,28,'#c08f59',2);
    }
    c.drawImage(a.n?apagada:arana,-101,0,202,237);
    if(!a.n)add(()=>{
     spr(ambar,0,126,410,310,.48);
     for(const x of [-81,-50,-22,22,50,81])spr(ambar,x,139-.51*Math.abs(x),88,100,.69+.08*Math.cos(t*8+x));
    });
    c.restore();
   }
  }
 };

 return {plaza,interior};
}
