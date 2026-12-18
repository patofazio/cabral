'use strict';
function crearEstacion({azar,ambar,azul,tiempo}){
 const faroles=[{X:-4.38,Y:3.75,Z:5.65},{X:5.35,Y:4.15,Z:6.6}];
 const anden=crearAnden(ambar,azul),{grieta,carbon,romper}=crearRoturas();
 const brillos=[],alas=[{x:307,y:412},{x:1305,y:409}];
 const reloj={x:807,y:303};
 // Coordenadas locales del ventanal, medidas sobre la imagen de la estación.
 const arco=new Path2D('M564 430V408C564 86 1044 86 1044 408V430Z');
 const ventana=new Path2D('M-21 49V-8A21 21 0 0 1 21 -8V49Z');
 const marcas=[];
 // Pintar una sola vez cada grieta mantiene el coste por cuadro constante.
 const cristal=mk(496,288,g=>{g.translate(-556,-150);g.clip(arco)});
 const vidrio=cristal.getContext('2d');
 let inicioOleada=0,averia=false;
 const distancia=()=>F*sc.camH/(sc.base-sc.hor);
 const giro=i=>.031*Math.sin(tiempo()*1.8+i)*Math.min(1,tiempo());
 function actualizarReflejos(){
  brillos.length=0;
  for(const x of [350,452,711,903,1160,1271,1436]){
   if(x<600?alas[0].rota:x>1000?alas[1].rota:false)continue;
   brillos.push(x);
  }
 }
 function iniciar(n){
  inicioOleada=stageTime;averia=false;
  if(n===1){
   for(const o of [...faroles,...alas,reloj])o.rota=false;
   vidrio.clearRect(556,150,496,288);
   marcas.length=0;
  }
  // Entrenamiento permite saltar directamente a la tercera oleada.
  if(n===3&&!alas[0].rota)quemar(0,false);
  actualizarReflejos();
 }
 function quemar(i,visible){
  const a=alas[i];if(a.rota)return;
  a.rota=true;a.desde=visible?stageTime:-10;actualizarReflejos();
  if(!visible)return;
  const z=distancia();
  romper((a.x-800)*z/F,sc.camH+(sc.hor-a.y)*z/F,z,true,true);
 }
 function paso(dt,visible){
  if(round===1&&visible)anden.paso(dt);
  if(round>=2&&!averia&&stageTime-inicioOleada>=2.45){
   averia=true;quemar(round-2,visible);
  }
 }
 function apagar(f){
  f.rota=true;f.desde=stageTime;
  romper(f.X,f.Y,f.Z,true,true);
 }
 function onda(X,Y,Z,r){
  for(const f of faroles)if(!f.rota&&Math.hypot(f.X-X,f.Y-Y,f.Z-Z)<r*1.25)apagar(f);
  // La onda expansiva junto a la fachada también puede volar los ventanales laterales.
  const z=distancia();
  for(const [i,a] of alas.entries()){
   if(Math.hypot(X-(a.x-800)*z/F,Z-z,Y-sc.camH-(sc.hor-a.y)*z/F)<r*1.65)quemar(i,true);
  }
 }
 function impacto(px,py){
  for(const [i,f] of faroles.entries()){
   if(f.rota)continue;
   const p=proj(f.X,f.Y,f.Z),s=p.s/155,ang=giro(i);
   const dx=(px-p.x)*(i?1:-1)/s,dy=(py-p.y)/s+86;
   const x=dx*Math.cos(ang)+dy*Math.sin(ang),y=dy*Math.cos(ang)-dx*Math.sin(ang);
   if(y>38&&y<134&&Math.abs(x)<(y<82?14+(y-38)*.95:31)){apagar(f);return true}
  }
  const z=distancia(),x=px-viewX+camX*F/z,y=py-viewY;
  for(const [i,a] of alas.entries()){
   if(!a.rota&&Math.abs(x-a.x)<21&&Math.abs(y-a.y)<39){quemar(i,true);return true}
  }
  if(!vidrio.isPointInPath(arco,x-556,y-150))return false;
  const centro=Math.hypot(x-reloj.x,y-reloj.y)<37;
  if(centro){
   if(reloj.rota)return false;
   reloj.rota=true;
  }else{
   if(marcas.some(m=>Math.hypot(m.x-x,m.y-y)<10))return false;
   marcas.push({x,y});
   const tam=100+30*Math.sin(x);
   vidrio.save();vidrio.translate(x,y);vidrio.rotate(x*3.1+y);
   vidrio.drawImage(grieta,-tam/2,-tam/2,tam,tam);vidrio.restore();
  }
  romper(worldX(px,z),worldY(py,z),z,centro,centro);
  return true;
 }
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
 const fundido=mk(240,290,g=>{
  g.drawImage(farol,0,0,240,173,0,0,240,173);
  g.fillStyle='#0c111a';g.beginPath();g.ellipse(120,173,103,11,0,0,TAU);g.fill();
  g.strokeStyle='#725039';g.lineWidth=3;g.stroke();
  g.fillStyle='#82afc38f';g.strokeStyle='#e7f5ff';g.lineWidth=1;
  for(const x of [69,85,124,144,157]){
   g.beginPath();g.moveTo(x,175);g.lineTo(x+6,179+Math.abs(Math.sin(x))*27);g.lineTo(x+13,174);g.fill();g.stroke();
  }
  g.strokeStyle='#11111a';g.lineWidth=5;
  g.beginPath();g.moveTo(74,173);g.quadraticCurveTo(79,223,97,238);g.moveTo(161,173);g.quadraticCurveTo(165,201,151,215);g.stroke();
  g.strokeStyle='#644934';g.lineWidth=3;
  g.beginPath();g.moveTo(117,173);g.bezierCurveTo(128,211,99,194,111,226);g.stroke();
 });
 const haz=mk(280,390,g=>{
  const luz=g.createLinearGradient(0,0,0,390);
  luz.addColorStop(0,'#ffce80');luz.addColorStop(.36,'#fbab5460');luz.addColorStop(1,'#ffc87500');
  g.filter='blur(9px)';g.fillStyle=luz;g.beginPath();g.moveTo(119,0);g.lineTo(161,0);g.lineTo(278,380);g.lineTo(2,380);g.fill()
 });
 function dibujarRoturas(t){
  if(reloj.rota||marcas.length){
   c.save();c.clip(arco);
   if(marcas.length)c.drawImage(cristal,556,150);
   if(reloj.rota){
    c.fillStyle='#040e20cf';c.beginPath();c.arc(reloj.x,reloj.y,36,0,TAU);c.fill();
    spr(grieta,reloj.x,reloj.y,164,164);
   }
   c.restore();
  }
  for(const [i,a] of alas.entries()){
   if(!a.rota)continue;
   const edad=stageTime-a.desde,x=a.x,y=a.y,dir=i?-1:1;
   // Al cortarse el circuito se apagan también las luces pintadas sobre la fachada.
   spr(GLOW.negro,x,y,640,522,.86);
   spr(GLOW.negro,i?1160:451,490,148,190,.91);
   spr(GLOW.negro,i?1271:343,459,140,160,.97);
   spr(carbon,x,y,i?202:252,i?271:228,.97,i?-.21:.06);
   // El marco chamuscado queda a la vista por delante del fuego.
   c.save();c.translate(x,y);
   c.fillStyle='#0a0a11';c.fill(ventana);c.strokeStyle='#665144';c.lineWidth=4;c.stroke(ventana);
   c.restore();
   for(let j=0;j<8;j++){
    const u=(t*.125+j/8+i*.45)%1;
    spr(PUFF.smoke[j%4],x+u*92-20,y-233*u,85+u*195,110+u*238,.73*(1-u),u+j);
   }
   add(()=>{
    spr(ambar,x,y,251,190,.53+.07*Math.sin(7*t));
    for(let j=0;j<6;j++){
     const u=(t*.83+j*.31+i*.4)%1;
     spr(PUFF.fire[j%4],x-22+j*9+9*u,y+38-(i?102:81)*u,38,68+u*36,.94*(1-u),j*.3);
    }
    if(!window.reducedMotion&&edad<.45)spr(GLOW.azul,x,y,290,265,1-edad/.45);
   });
   line(x-19,y+2,x+18,y+2,'#141219',4);
   line(x-2,y-26,x+1,y+11,'#15121a',3);
   line(x+dir*13,y+49,x+dir*9,y+21,'#15121a',5);
   line(x-31,y+49,x+30,y+49,'#342925',7);
   // Un tramo de cable queda colgando desde la cornisa.
   const viento=9*Math.sin(t*1.6+i);
   const tx=x-dir*33+viento,ty=y+(i?95:74);
   c.beginPath();c.moveTo(x-54*dir,y-75);c.bezierCurveTo(x-53*dir,y+6,x+viento,y-58,tx,ty);
   c.strokeStyle='#0b0b10';c.lineWidth=3;c.stroke();
   line(tx,ty,tx-2,ty+5,'#dc9563',2);
   if(!window.reducedMotion){
    const pulso=(t+i*1.3)%3.7;
    if(pulso<.43){
     add(()=>{
      spr(azul,tx,ty,149,142,.68*(1-pulso/.43));
      for(let j=0;j<10;j++){
       const u=pulso*2.6-j*.038;if(u<0||u>1)continue;
       const vx=Math.cos(j*16)*51,vy=-Math.sin(j*13)*27;
       const px=tx+vx*u,py=ty+vy*u+92*u*u;
       line(px,py,px-vx*.07,py-(vy+184*u)*.07,j%3?'#89cfff':'#fffacf',1.6);
      }
     });
    }
   }
  }
 }
 function fondo(t,dx){
  // Vidriera y reloj. Estas luces siguen los puntos de fuga del edificio.
  c.save();c.translate(dx,viewY);
  add(()=>{
   spr(azul,790,298,720,420,.36);
   if(!reloj.rota)spr(ambar,807,304,195,180,.18);
   for(const x of brillos){
    const y=x===350||x===1271?461:492;
    spr(ambar,x,y,185,190,.38);spr(GLOW.oro,x,y,51,56,.18);
   }
   for(let i=0;i<5;i++){
    const u=(t*.13+i*.2)%1;
    spr(PUFF.smoke[i%4],121+u*114,473-254*u,160+130*u,176+175*u,.43*Math.sin(u*Math.PI),u*.9);
   }
   spr(ambar,98,510,425,305,.34+.06*Math.sin(t*9));
  });
  if(round===1)anden.fondo();
  dibujarRoturas(t);
  for(const f of faroles)if(f.rota){
   const p=proj(f.X,f.Y,f.Z);
   spr(GLOW.negro,p.x-dx,p.y-viewY+157,628,822,.78);
  }
  c.restore();
  // Vapor rasante entre la fachada y las primeras coberturas.
  for(let i=0;i<9;i++){
   const u=(t*.032+i*.39)%1,p=proj(-24+u*48,.4+.28*Math.sin(t*.4+i),18+i%4);
   spr(PUFF.water[i%4],p.x,p.y,470,94,.12*Math.sin(Math.PI*u));
  }
 }

 function piso(t,dx,y){
  if(round===1)anden.piso(dx,y);
  for(const f of faroles){
   const p=proj(f.X,0,f.Z);
   if(f.rota)spr(GLOW.negro,p.x,y+71,510,360,.65);
   else add(()=>spr(ambar,p.x,y+71,197,340,.26));
  }
  for(const a of alas)if(a.rota)add(()=>spr(ambar,a.x+dx,y+57,121,274,.29+.05*Math.cos(t*6)));
 }
 function frente(){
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
   const edad=stageTime-f.desde;
   const impulso=f.rota&&!window.reducedMotion?.26*Math.exp(-edad*2.6)*Math.sin(edad*10):0;
   c.rotate(giro(i)+impulso);
   if(f.rota){
    c.drawImage(fundido,-60,-3,120,145);
    if(edad<1.8&&!window.reducedMotion){
     spr(PUFF.smoke[i],edad*23,87-edad*48,56+edad*85,68+edad*92,.73*(1-edad/1.8),edad);
    }
    c.restore();continue;
   }
   c.drawImage(farol,-60,-3,120,145);
   const u=latido(i);
   add(()=>{
    spr(haz,0,277,280,369,.35*u);spr(ambar,0,103,380,350,.55*u);
    spr(GLOW.oro,0,102,105,88,.55*u);
   });
   c.restore();
  }
 }
 return {iniciar,paso,impacto,onda,fondo,frente,piso,luz:[0,24,6],brillos};
}
