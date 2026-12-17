'use strict';
/* Nuestra barricada. El dibujo original repite 8 sacos y en cada sector de 320 px caen dos arriba y dos abajo:
   el daño se arma saco por saco sobre esa imagen y se vuelve a componer solo cuando cambia. */
const BA={x:767,y:721,w:769,h:197,ancho:714,paso:683,mundo:-240,aire:44};
const BK=BA.w/BA.ancho; // px del dibujo por px del mundo
// Contorno de cada saco dentro del dibujo. Los primeros cuatro son la fila de arriba.
const CONTORNOS=[
 '0,110 7,81 6,69 28,39 63,19 123,10 188,5 213,10 227,21 208,39 193,64 191,77 177,95 168,98 123,104 58,111 25,101 20,116',
 '227,21 253,14 303,13 340,25 355,41 352,54 360,66 370,84 353,88 318,98 273,108 223,106 193,99 177,103 175,95 191,77 193,64 208,39',
 '337,27 355,18 373,8 423,3 473,10 523,4 558,9 573,21 575,44 577,65 568,71 533,86 473,96 433,93 398,86 370,81 360,65 351,55 355,41',
 '567,15 593,2 643,4 703,14 733,34 750,53 764,56 762,69 758,99 745,100 723,99 648,95 593,100 562,100 562,90 575,71 577,44 573,21',
 '0,189 10,161 8,151 15,129 38,108 63,110 123,104 170,98 178,103 208,105 243,110 258,124 259,144 253,164 243,179 245,191 0,194',
 '242,181 253,164 259,144 257,126 278,108 318,98 363,86 398,86 435,95 455,110 465,129 473,144 483,169 478,178 458,181 443,191 243,192',
 '455,110 458,99 473,96 533,90 563,93 583,104 593,124 597,144 593,154 591,184 573,189 453,190 460,179 478,178 483,169 473,144 465,129',
 '587,108 593,100 648,95 723,99 745,124 753,154 768,177 768,190 591,190 593,154 597,144 593,124'
].map(t=>t.split(' ').map(p=>p.split(',').map(Number)));
const trazar=(g,ps)=>{g.beginPath();for(const [x,y] of ps)g.lineTo(x,y);g.closePath()};
const PIEZAS=[];
function pieza(n){
 if(PIEZAS[n])return PIEZAS[n];
 const ps=CONTORNOS[n],xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]),x0=Math.min(...xs)-2,y0=Math.min(...ys)-2,w=Math.max(...xs)+3-x0,h=Math.max(...ys)+3-y0;
 return PIEZAS[n]={x:x0,y:y0,w,h,im:mk(w,h,g=>{g.translate(-x0,-y0);trazar(g,ps);g.clip();g.drawImage(IMG.sprites,BA.x,BA.y,BA.w,BA.h,0,0,BA.w,BA.h)})};
}
// Los 24 sacos que caen dentro del balcón, con su sector.
const SACOS=[-1,0,1].flatMap(t=>CONTORNOS.map((ps,n)=>{
 const xs=ps.map(p=>p[0]),centro=800+t*BA.paso-BA.ancho/2+(Math.min(...xs)+Math.max(...xs))/2/BK;
 return{n,arriba:n<4,ox:(t+1)*BA.paso*BK,oy:BA.aire+(t?3:0),centro,sector:centro<0||centro>1640?-1:tramo(centro)};
}));
const azar=n=>{n=n*7919%2147483646+1;return(a=0,b=1)=>a+(n=n*16807%2147483647)/2147483647*(b-a)}; // el mismo sector se rompe igual al recomponer

// Saco vencido: cada columna baja según cuánta arena perdió ahí.
function desinflar(g,s,r,hundido,giro,baja){
 const p=pieza(s.n),m=r(.35,.65),a=r(.2,.3),f=r(0,9);
 g.save();g.translate(s.ox+p.x+p.w/2,s.oy+p.y+p.h+baja);g.rotate(giro);
 for(let i=0;i<p.w;i+=2){
  const u=i/p.w,k=1-hundido*(.74+.26*Math.exp(-(((u-m)/a)**2))+.3*Math.abs(2*u-1)**5)-.022*Math.sin(u*11+f)-.009*Math.sin(u*29+f);
  g.drawImage(p.im,i,0,2,p.h,i-p.w/2,-p.h*k,2.4,p.h*k);
 }
 g.restore();
 return[s.ox+p.x+p.w*m,s.oy+p.y+p.h+baja-p.h*(1-hundido)];
}
const ARENA=['#c39a6c','#8b6645','#e2c294','#553a25','#a87f57'];
function monton(g,r,x0,x1,base,alto){ // arena suelta: silueta irregular, luz desde arriba y grano
 const w=x1-x0,n=64,lomas=[[r(.22,.34),.62,.2],[r(.46,.58),1,.24],[r(.72,.84),.7,.17]],im=mk(w,alto+60,q=>{
  q.beginPath();q.moveTo(0,alto+60);
  for(let i=0;i<=n;i++){const u=i/n;let y=0;for(const [m,a,k] of lomas)y=Math.max(y,a*Math.exp(-(((u-m)/k)**2)*1.2));q.lineTo(u*w,alto+8-alto*y*smooth(Math.min(u,1-u)*9)+55*(1-smooth(Math.min(u,1-u)*8))+r(-1.5,1.5))}
  q.lineTo(w,alto+60);q.closePath();
  const luz=q.createLinearGradient(0,0,0,alto+40);luz.addColorStop(0,'#cfa879');luz.addColorStop(.35,'#966f4c');luz.addColorStop(1,'#38291a');q.fillStyle=luz;q.fill();
  q.globalCompositeOperation='source-atop';
  for(let i=0;i<w*9;i++){q.globalAlpha=r(.3,.9);q.fillStyle=ARENA[r(0,5)|0];const t=r(.8,2.6);q.fillRect(r(0,w),r(0,alto+60),t,t)}
  for(let i=0;i<9;i++){q.globalAlpha=r(.12,.3);q.fillStyle='#2a1c0f';q.beginPath();q.ellipse(r(0,w),r(alto*.4,alto+40),r(6,17),r(1.5,4),r(-.4,.4),0,TAU);q.fill()}
 });
 g.drawImage(im,x0,base-alto-8);
}
function rasgon(g,r,x,y,w,h,giro){ // tela abierta: hueco oscuro, arena adentro e hilos sueltos
 const borde=k=>{g.beginPath();for(let i=0;i<18;i++){const a=i/18*TAU,d=k*(i%2?.78:1.08);g.lineTo(Math.cos(a)*w*d,Math.sin(a)*h*d*(1-.3*Math.cos(a)**2))}g.closePath()};
 g.save();g.translate(x,y);g.rotate(giro);
 g.fillStyle='#c9a774';borde(1.12);g.fill();g.fillStyle='#1c120a';borde(1);g.fill();
 g.save();borde(.96);g.clip();g.fillStyle='#8a6a42';g.beginPath();g.ellipse(0,h*.75,w*.95,h*.85,0,0,TAU);g.fill();
 for(let i=0;i<60;i++){g.globalAlpha=r(.3,.8);g.fillStyle=ARENA[r(0,5)|0];g.fillRect(r(-w,w),r(-h*.1,h),r(.8,2),r(.8,2))}g.restore();
 g.lineCap='round';
 for(let i=0;i<13;i++){const a=r(0,TAU),l=r(4,11),px=Math.cos(a)*w,py=Math.sin(a)*h*.85;g.strokeStyle=i%3?'#c8a878':'#6d5031';g.lineWidth=r(.7,1.5);g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+Math.cos(a)*l*.6,py+Math.sin(a)*l*.6,px+Math.cos(a)*l+r(-3,3),py+Math.sin(a)*l*.5+l*.5);g.stroke()}
 g.restore();
}
function derrame(g,r,x,y,largo,ancho){ // hilo de arena que cae por el frente y se abre abajo
 for(let i=0;i<largo*ancho*.5;i++){
  const v=Math.sqrt(r()),u=(r()+r()+r())/1.5-1;
  g.globalAlpha=r(.35,.95);g.fillStyle=ARENA[r(0,5)|0];const t=r(.8,2.2);g.fillRect(x+u*ancho*(.22+.78*v)+3*Math.sin(v*5),y+v*largo,t,t*1.2);
 }
 g.globalAlpha=1;
}
function jiron(g,r,x,y,w,h,giro){ // trozo de arpillera, recortado del mismo saco
 const p=pieza(2);
 g.save();g.translate(x,y);g.rotate(giro);g.beginPath();
 for(let i=0;i<=8;i++)g.lineTo(-w/2+w*i/8,-h/2+r(-2,2));for(let i=8;i>=0;i--)g.lineTo(-w/2+w*i/8+r(-2,2),h/2*(i%2?1:.45)+r(-2,2));
 g.closePath();g.shadowColor='#000b';g.shadowBlur=5;g.shadowOffsetY=2;g.fillStyle='#5a4329';g.fill();g.shadowColor='transparent';
 g.clip();g.drawImage(p.im,40,16,w*1.2,h*1.2,-w*.6,-h*.6,w*1.2,h*1.2);
 g.globalAlpha=.35;g.fillStyle='#1a0f06';g.fillRect(-w,h*.05,w*2,h);g.restore();
}

let barricada=null,claveBarricada='';
function componer(){
 const clave=sacos.join();if(clave===claveBarricada)return barricada;claveBarricada=clave;
 barricada||=mk(Math.ceil((2*BA.paso+BA.ancho)*BK),BA.aire+BA.h+3,()=>{});
 const g=barricada.getContext('2d'),W=barricada.width,H=barricada.height;g.clearRect(0,0,W,H);
 for(const t of[0,1,2])g.drawImage(IMG.sprites,BA.x,BA.y,BA.w,BA.h,t*BA.paso*BK,BA.aire+(t===1?0:3),BA.w,BA.h);
 const roto=s=>s.sector>=0&&sacos[s.sector]<(s.arriba?2:1),entero=s=>{const p=pieza(s.n);g.drawImage(p.im,s.ox+p.x,s.oy+p.y)};
 const cerca=s=>sacos.some((v,i)=>v<2&&Math.abs(s.centro-i*320-160)<330);
 g.save();g.globalCompositeOperation='destination-out';g.lineWidth=9;g.lineJoin='round';
 for(const s of SACOS)if(roto(s)){g.save();g.translate(s.ox,s.oy);trazar(g,CONTORNOS[s.n]);g.fill();g.stroke();g.restore()}
 g.restore();
 const danados=sacos.map((v,i)=>({i,v,r:azar(i*31+v*7+wave*3+1),x:(i*320-BA.mundo)*BK})).filter(d=>d.v<2),ancho=320*BK;
 for(const d of danados)monton(g,d.r,d.x-4,d.x+ancho+4,BA.aire+(d.v?98:150),d.v?40:74);
 for(const s of SACOS)if(!s.arriba&&!roto(s)&&cerca(s))entero(s);
 for(const d of danados)if(!d.v)SACOS.filter(s=>s.sector===d.i&&!s.arriba).forEach((s,j)=>{
  d.bocas=[...(d.bocas||[]),desinflar(g,s,d.r,d.r(.17,.27),(j?1:-1)*d.r(.03,.08),7)];
 });
 for(const s of SACOS)if(s.arriba&&!roto(s)&&cerca(s))entero(s);
 for(const d of danados){
  const {r,x}=d,medio=x+ancho/2;
  if(d.v){
   const fl=r()<.5?0:1; // uno queda muy vencido y el otro apenas
   d.bocas=SACOS.filter(s=>s.sector===d.i&&s.arriba).map((s,j)=>desinflar(g,s,r,j===fl?r(.4,.48):r(.14,.2),(j?1:-1)*r(.03,.07),5));
   const [bx,by]=d.bocas[fl],[ox,oy]=d.bocas[1-fl];
   derrame(g,r,bx,by+27,H-by,40);rasgon(g,r,bx,by+27,25,9,r(-.2,.2));
   derrame(g,r,ox+18,oy+34,70,15);rasgon(g,r,ox+18,oy+32,9,6,r(-.6,.6));
   jiron(g,r,bx+r(-36,-28),by+27,28,16,r(-.7,-.3));
  }else{
   for(const [bx,by] of d.bocas){derrame(g,r,bx,by+24,H-by,46);rasgon(g,r,bx,by+25,r(22,32),r(8,11),r(-.2,.2))}
   for(let j=0;j<4;j++)jiron(g,r,x+ancho*(.14+j*.24)+r(-12,12),BA.aire+r(88,118)+26*Math.abs(j-1.5),r(30,52),r(15,24),r(-.5,.5));
  }
  // hollín sobre lo que quedó y sobre el borde de los vecinos
  g.save();g.globalCompositeOperation='source-atop';const cy=BA.aire+(d.v?58:104),R=d.v?165:225,q=g.createRadialGradient(medio,cy,12,medio,cy,R);
  q.addColorStop(0,d.v?'#0d070380':'#0a050278');q.addColorStop(.55,'#0d070340');q.addColorStop(1,'#0d070300');g.fillStyle=q;g.fillRect(medio-R,0,R*2,H);
  for(let j=0;j<16;j++){g.globalAlpha=r(.3,.75);g.fillStyle='#120a05';g.beginPath();g.ellipse(medio+r(-185,185),BA.aire+r(18,150),r(1.5,4.5),r(1.2,3),r(0,3),0,TAU);g.fill()}
  g.restore();
 }
 return barricada;
}
function parapet(){
 const at=IMG.sprites,lit=flashT>0&&state==='play',top=(fpv?793-bajoSacos()*326-tuck()*150+viewY*1.6:722)+temblor*4*(window.reducedMotion?.3:1),h=185+Math.max(0,agache)*110+tuck()*60;
 const ox=fpv?800-x+lookX*2:0,n=Math.round(-ox/BA.paso),sana=sacos.every(v=>v===2);
 const cuerpo=()=>{
  for(let i=n-2;i<=n+2;i++)if(sana||Math.abs(i)>1)c.drawImage(at,BA.x,BA.y,BA.w,BA.h,800+ox+i*BA.paso-357,top-12*Math.cos(i*7),BA.ancho,h);
  if(!sana){const im=componer(),k=h/BA.h;c.drawImage(im,BA.mundo+ox,top-12-BA.aire*k,im.width/BK,im.height*k)}
 };
 cuerpo();if(lit)add(()=>{c.globalAlpha=.2;cuerpo();c.globalAlpha=1});
 if(fpv&&(agache>.3||roll>0))for(let i=n-2;i<=n+2;i++)c.drawImage(at,BA.x,BA.y,BA.w,BA.h,800+ox+i*BA.paso-400,top-12*Math.cos(i*7)+208,BA.ancho,235);
}

// El golpe: vuelan pedazos de saco, jirones y arena; después el hueco sigue soltando arena un rato.
function reventarSacos(i,antes){
 if(!antes)return;
 const queda=sacos[i],base=fpv?790-bajoSacos()*326:735,Y=worldY(base,NEARZ),q=F/NEARZ*BK,gx=()=>nearX(i*320+rand(30,290));
 const trozo=(p,sx,sy,sw,sh,X,fuerza)=>{if(fx.length<460)fx.push({k:'shard',im:p.im,sx,sy,sw,sh,q,X,Y:Y+rand(-.06,.06),Z:NEARZ,vx:rand(-1.3,1.3),vy:rand(1.3,2.9)*fuerza,vz:0,rot:rand(-.4,.4),vr:rand(-7,7),life:rand(.8,1.2),max:1.2})};
 if(!queda)for(const s of SACOS)if(s.sector===i&&s.arriba){ // se parte en tres
  const p=pieza(s.n);for(let j=0;j<3;j++)trozo(p,p.w*j/3,0,p.w/3,p.h,nearX(s.centro+(j-1)*p.w/3/BK),1);
 }
 const p=pieza(2);
 for(let j=0;j<(queda?7:12);j++){const w=rand(14,38);trozo(p,rand(20,p.w-60),rand(15,45),w,w*rand(.4,.8),gx(),1.25)}
 for(let j=0;j<(queda?30:55)&&fx.length<460;j++)fx.push({k:'chip',X:gx(),Y:Y+rand(-.1,.05),Z:NEARZ,vx:rand(-1.5,1.5),vy:rand(.4,3.3),vz:0,r:rand(.003,.012),col:pick(ARENA),rot:rand(0,3),vr:rand(-9,9),life:rand(.6,1.1),max:1.1});
 for(let j=0;j<(queda?5:9);j++)puff('dust',gx(),Y+rand(-.1,.1),NEARZ,{vx:rand(-.5,.5),vy:rand(.1,.6),r:rand(.1,.2),gr:.5,life:rand(.7,1.5),a:.5});
 for(let j=0;j<14;j++)late.push({t:.15+j*.11,fn:()=>{
  const X=gx(),y=worldY(fpv?815-bajoSacos()*326:775,NEARZ);
  for(let n=0;n<3&&fx.length<460;n++)fx.push({k:'chip',X:X+rand(-.03,.03),Y:y,Z:NEARZ,vx:rand(-.1,.1),vy:rand(-.2,.1),vz:0,r:rand(.002,.006),col:pick(ARENA),rot:0,vr:4,life:.4,max:.4});
 }});
}
